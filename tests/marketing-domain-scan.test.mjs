import test from 'node:test';
import assert from 'node:assert/strict';
import {domainScanner} from '../marketing/domain-scan.cjs';
import {indexFields} from '../marketing/query-index.cjs';
import {planMarketingRecovery} from '../marketing/recovery.cjs';
import {collections} from '../marketing/backup.cjs';
import {automations} from '../marketing/automations.cjs';
import core from '../marketing/core.cjs';
import {starter} from '../panel/automation-model.mjs';

function fixture(trigger='purchase'){
 const docs=new Map(),records=new Map(),scheduled=[],events=new Map(),calls=[];
 let time=new Date('2026-11-27T12:00:00Z'),fail=false,failProgress=false;
 const flow={ownerUid:'owner',status:'active',acceptFrom:'2026-01-01T00:00:00Z',published:{trigger,inactiveDays:30}};
 docs.set('marketingAutomations/flow',flow);
 const db={read:async path=>docs.has(path)?{data:structuredClone(docs.get(path))}:null,
  update:async(path,fn)=>{
   const next=fn(structuredClone(docs.get(path)));
   if(next&&failProgress&&next.index===1&&next.status==='scan-done'){failProgress=false;throw Error('Fallo al guardar avance');}
   if(next)docs.set(path,structuredClone(next));return next;
  },
  nativeRead:async(path,id)=>{assert.equal(path,'panelData/owner/records');return structuredClone(records.get(id));},
  nativePage:async(path,field,value,cursor='',size)=>{
   assert.equal(path,'panelData/owner/records');assert.ok(size<=20);calls.push({field,value,size});
   const rows=[...records.values()].filter(row=>row[field]===value&&row.id>cursor).sort((a,b)=>a.id.localeCompare(b.id));
   const page=rows.slice(0,size);return {rows:structuredClone(page),next:rows.length>size?page.at(-1).id:''};
  }};
 const scheduler={configured:()=>true,schedule:async(id,job)=>{
  if(fail){fail=false;throw Error('Cola temporalmente no disponible');}
  scheduled.push({id,index:job.index});return {scheduleTime:job.dueAt};
 }};
 const scanner=()=>domainScanner(db,'fixture-only-secret',()=>time,scheduler,async(id,flow,subscriber,key,at)=>{events.set(key,{id,subscriber,at});});
 records.set('client',{id:'client',kind:'clients',email:'fixture@example.invalid'});
 return {docs,records,scheduled,events,calls,db,flow,scanner,
  advance(ms){time=new Date(time.getTime()+ms);},failSchedule(){fail=true;},failProgress(){failProgress=true;}};
}

test('A13 eventos comerciales: 6.001 facturas, páginas acotadas y continuación tras reinicio',async()=>{
 const x=fixture();
 for(let i=0;i<6001;i++){const id='invoice-'+String(i).padStart(5,'0');x.records.set(id,{id,kind:'invoices',clientId:'client',status:'emitida',issuedAt:'2026-02-01T12:00:00Z'});}
 x.records.set('ignored-draft',{id:'ignored-draft',kind:'invoices',clientId:'client',status:'borrador',issuedAt:'2026-02-01T12:00:00Z'});
 const id=await x.scanner().start('flow',x.flow);
 for(let i=0;i<310&&x.docs.get('marketingSequences/'+id).status!=='scan-done';i++)await x.scanner().wake(id);
 assert.equal(x.events.size,6001);assert.equal(x.docs.get('marketingSequences/'+id).status,'scan-done');
 assert.ok(x.calls.every(call=>call.size<=20));assert.equal(x.calls.filter(call=>call.field==='clientId').length,301);
 const count=x.scheduled.length;await x.scanner().start('flow',x.flow);await x.scanner().wake(id);
 assert.equal(x.events.size,6001);assert.equal(x.scheduled.length,count);
 assert.deepEqual(indexFields('marketingSequences/'+id,x.docs.get('marketingSequences/'+id)),{scanDue:{stringValue:''}});
});

test('A13 inactividad espera el final del historial; la última factura evita un falso evento',async()=>{
 const x=fixture('inactive');
 for(let i=0;i<25;i++){const id='invoice-'+String(i).padStart(2,'0');x.records.set(id,{id,kind:'invoices',clientId:'client',status:'emitida',issuedAt:i===24?'2026-11-26T12:00:00Z':'2026-01-01T12:00:00Z'});}
 const id=await x.scanner().start('flow',x.flow);await x.scanner().wake(id);assert.equal(x.events.size,0);
 assert.equal(x.docs.get('marketingSequences/'+id).status,'scan-queued');await x.scanner().wake(id);assert.equal(x.events.size,0);
 const y=fixture('inactive');y.records.set('invoice',{id:'invoice',kind:'invoices',clientId:'client',status:'emitida',issuedAt:'2026-01-01T00:00:00Z'});
 const old=await y.scanner().start('flow',y.flow);await y.scanner().wake(old);assert.equal(y.events.size,1);
});

test('A13 cumpleaños conserva la fecha al continuar tras medianoche y respeta borrado y archivo',async()=>{
 const x=fixture('birthday');x.records.get('client').dateOfBirth='2000-11-27';
 const id=await x.scanner().start('flow',x.flow);x.advance(86400000);await x.scanner().wake(id);
 assert.ok(x.events.has('birthday:2026'));
 for(const change of [client=>{client.archived=true;},client=>{client.dateOfBirth='';client.birthday='2000-11-27';}]){
  const y=fixture('birthday');y.records.get('client').dateOfBirth='2000-11-27';change(y.records.get('client'));
  const job=await y.scanner().start('flow',y.flow);await y.scanner().wake(job);assert.equal(y.events.size,0);
 }
});

test('A13 pausa, eliminación y nueva activación impiden ejecutar barridos antiguos',async()=>{
 for(const patch of [{status:'paused'},{status:'deleted'},{acceptFrom:'2026-11-27T12:01:00Z'}]){
  const x=fixture('birthday');x.records.get('client').dateOfBirth='2000-11-27';
  const id=await x.scanner().start('flow',x.flow);Object.assign(x.flow,patch);await x.scanner().wake(id);
  assert.equal(x.events.size,0);assert.equal(x.docs.get('marketingSequences/'+id).status,'scan-cancelled');
 }
});

test('A13 fallo de programación conserva el trabajo; fallo de avance repite IDs sin reiniciar entregas',async()=>{
 const x=fixture('birthday');x.records.get('client').dateOfBirth='2000-11-27';x.failSchedule();
 await assert.rejects(x.scanner().start('flow',x.flow),/Cola/);
 const id=await x.scanner().start('flow',x.flow);x.failProgress();
 await assert.rejects(x.scanner().wake(id),/avance/);assert.equal(x.docs.get('marketingSequences/'+id).status,'scan-queued');
 await x.scanner().wake(id);assert.equal(x.events.size,1);assert.equal(x.docs.get('marketingSequences/'+id).status,'scan-done');
});

test('A13 dos tareas simultáneas no avanzan el mismo cursor; un arrendamiento vencido se recupera',async()=>{
 const x=fixture('birthday');x.records.get('client').dateOfBirth='2000-11-27';const id=await x.scanner().start('flow',x.flow);
 await Promise.all([x.scanner().wake(id),x.scanner().wake(id)]);assert.equal(x.events.size,1);
 const y=fixture('birthday');y.records.get('client').dateOfBirth='2000-11-27';const other=await y.scanner().start('flow',y.flow);
 Object.assign(y.docs.get('marketingSequences/'+other),{status:'scan-working',claim:'abandoned',claimedAt:'2026-11-27T11:50:00Z'});
 await y.scanner().wake(other);assert.equal(y.events.size,1);
});

test('A04 barridos recuperados quedan en cuarentena y no son índices de correos',()=>{
 const backup={schema:1,owner:'owner',collections:Object.fromEntries(collections.map(name=>[name,[]]))};
 for(const status of ['scan-queued','scan-working'])backup.collections.marketingSequences.push({id:status,data:{kind:'domain-scan',status,claim:'old',dueAt:'2026-11-27',flowId:'flow'}});
 const current=structuredClone(backup);current.collections.marketingSequences=[];
 const plan=planMarketingRecovery(backup,current,{owner:'owner'});
 assert.ok(plan.writes.every(write=>write.data.status==='review'&&write.data.claim===''));
 for(const write of plan.writes)assert.deepEqual(indexFields('marketingSequences/'+write.id,write.data),{scanDue:{stringValue:''}});
});

test('A13 tarea de barrido usa el motor real: reintentar no duplica entregas y una baja impide inscribir',async()=>{
 for(const cancelled of [false,true]){
  const x=fixture(),secret='fixture-only-secret',messages=[];
  x.flow.published={...starter('purchase','flow','mail-one'),trigger:'purchase'};
  x.records.set('invoice',{id:'invoice',kind:'invoices',clientId:'client',status:'emitida',issuedAt:'2026-11-27T11:00:00Z'});
  const subscriber=core.digest(secret,'subscriber:fixture@example.invalid');
  x.docs.set('marketingSubscribers/'+subscriber,{status:cancelled?'cancelled':'active',email:'fixture@example.invalid',name:'Fixture'});
  const id=await x.scanner().start('flow',x.flow);
  const engine=()=>automations(x.db,{configured:()=>true,send:async message=>{messages.push(message);return {status:'sent',messageId:'fixture'};}},secret,'https://fixture.invalid',()=>new Date('2026-11-27T12:00:00Z'));
  x.failProgress();await assert.rejects(engine().wake(id),/avance/);await engine().wake(id);
  assert.equal(messages.length,cancelled?0:1);
  const jobs=[...x.docs.values()].filter(row=>row.automationId==='flow');assert.equal(jobs.length,cancelled?0:1);
  if(!cancelled){assert.equal(jobs[0].status,'done');assert.equal(jobs[0].deliveries.length,1);}
 }
});
