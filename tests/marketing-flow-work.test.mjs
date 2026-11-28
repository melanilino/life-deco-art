import test from 'node:test';import assert from 'node:assert/strict';
import {automations} from '../marketing/automations.cjs';
import {indexFields} from '../marketing/query-index.cjs';
import core from '../marketing/core.cjs';
import {starter} from '../panel/automation-model.mjs';
import {service} from '../marketing/service.cjs';
const now=new Date('2026-11-27T12:00:00Z'),secret='fixture-work-only';
function fixture(){
 const docs=new Map(),queries=[],scheduled=[],mail=[];
 const db={read:async path=>docs.has(path)?{data:structuredClone(docs.get(path))}:null,
  update:async(path,change)=>{const next=change(structuredClone(docs.get(path)));if(next)docs.set(path,structuredClone(next));return next;},
  requireIndexes:async()=>{},list:async()=>{throw Error('No usar colecciones completas');},
  nativePage:async()=>({rows:[],next:''}),nativeRead:async()=>null,
  queryPage:async(collection,field,value,cursor='',size=100)=>{
   queries.push({collection,field,size});const range=value&&typeof value==='object';
   let rows=[];
   for(const [path,data]of docs){if(!path.startsWith(collection+'/'))continue;
    const sort=indexFields(path,data)[field]?.stringValue;
    if(field!=='__name__'&&(sort===undefined||(range?sort<value.min||sort>value.max:sort!==value)))continue;
    rows.push({id:path.split('/').at(-1),data,sort:sort||''});
   }
   rows.sort((a,b)=>(range?a.sort.localeCompare(b.sort):0)||a.id.localeCompare(b.id));
   if(cursor){const last=JSON.parse(cursor);rows=rows.filter(row=>range?row.sort>last.sort||row.sort===last.sort&&row.id>last.id:row.id>last.id);}
   const page=rows.slice(0,size),last=page.at(-1);
   return {rows:structuredClone(page.map(({id,data})=>({id,data}))),next:rows.length>size?JSON.stringify({id:last.id,sort:last.sort}):''};
  }};
 const scheduler={fail:false,configured:()=>true,schedule:async(id,job)=>{if(scheduler.fail)throw Error('Cola no disponible');scheduled.push({id,index:job.index});return {scheduleTime:job.dueAt};}};
 const engine=()=>automations(db,{configured:()=>true,send:async message=>{mail.push(message);return {status:'sent'};}},secret,'https://fixture.invalid',()=>now,scheduler);
 async function finish(id,max=5000){for(let i=0;i<max;i++){if(docs.get('marketingSequences/'+id)?.status==='scan-done')return;await engine().wake(id);}throw Error('No terminó el trabajo');}
 const find=type=>[...docs].find(([,row])=>row.kind==='flow-work'&&row.type===type)?.[0].split('/').at(-1);
 return {docs,queries,scheduled,mail,db,engine,finish,find,scheduler};
}
const flow=(trigger='subscription')=>({ownerUid:'owner',version:1,status:'active',acceptFrom:'2026-01-01T00:00:00Z',published:{trigger,origins:['footer'],steps:[]}});

test('A13 6.001 flujos se distribuyen por bloques independientes sin cargar una colección completa',async()=>{
 const x=fixture();for(let i=0;i<6001;i++)x.docs.set('marketingAutomations/flow-'+String(i).padStart(5,'0'),flow());
 await x.engine().drain();const root=x.find('enumerate');await x.finish(root);
 assert.equal([...x.docs.values()].filter(row=>row.kind==='flow-work'&&row.type==='flow').length,6001);
 assert.ok(x.queries.every(query=>query.size<=5));assert.equal(x.mail.length,0);
});

test('A13 6.001 esperas pendientes se reparan por páginas sin duplicar tareas ni mezclar métricas',async()=>{
 const x=fixture();x.docs.set('marketingAutomations/flow',flow());
 for(let i=0;i<6001;i++)x.docs.set('marketingSequences/job-'+String(i).padStart(5,'0'),{automationId:'flow',subscriberId:'contact',status:'queued',index:0,dueAt:'2027-01-01T00:00:00Z',deliveries:[],sequence:[]});
 await x.engine().drain();await x.finish(x.find('enumerate'));const id=x.find('flow');await x.finish(id);
 assert.equal(x.scheduled.filter(task=>task.id.startsWith('job-')).length,6001);
 await x.engine().wake(id);assert.equal(x.scheduled.filter(task=>task.id.startsWith('job-')).length,6001);
 assert.equal(x.docs.get('marketingSequences/job-06000').scheduleKey,'0:2027-01-01T00:00:00Z:2026-01-01T00:00:00Z');
 assert.equal(x.mail.length,0);assert.ok(x.queries.every(query=>query.size<=5));
});

test('A13 cancelar 6.001 pendientes es reanudable; la baja protege antes de terminar la limpieza',async()=>{
 const x=fixture();x.docs.set('marketingAutomations/flow',flow());
 x.docs.set('marketingSubscribers/contact',{status:'cancelled',cancelledAt:now.toISOString(),email:'fixture@example.invalid'});
 for(let i=0;i<6001;i++)x.docs.set('marketingSequences/job-'+String(i).padStart(5,'0'),{automationId:'flow',subscriberId:'contact',status:'queued',createdAt:'2026-11-01T00:00:00Z',dueAt:'2026-11-01T00:00:00Z',deliveries:[],sequence:[]});
 await x.engine().cancel('contact');await x.engine().wake('job-06000');assert.equal(x.mail.length,0);
 await x.finish(x.find('cancel'));assert.ok([...x.docs.values()].filter(row=>row.automationId==='flow').every(row=>row.status==='cancelled'));
});

test('A13 una nueva suscripción no revive trabajos anteriores ni usa una distribución antigua',async()=>{
 const x=fixture(),subscriber=core.digest(secret,'subscriber:fixture@example.invalid');
 x.docs.set('marketingAutomations/flow',flow());
 const old={email:'fixture@example.invalid',status:'active',activationId:'old',consents:{old:{source:'footer',acceptedAt:'2026-11-01T00:00:00Z'}}};
 x.docs.set('marketingSubscribers/'+subscriber,old);await x.engine().subscription({source:'footer'},subscriber);const previous=x.find('subscription');
 x.docs.set('marketingSubscribers/'+subscriber,{...old,activationId:'new',cancelledAt:'2026-11-26T00:00:00Z'});
 x.docs.set('marketingSequences/old-job',{automationId:'flow',subscriberId:subscriber,subscriberActivation:'old',createdAt:'2026-11-01T00:00:00Z',status:'queued',dueAt:'2026-11-01T00:00:00Z',deliveries:[],sequence:[]});
 await x.engine().wake(previous);await x.engine().wake('old-job');assert.equal(x.docs.get('marketingSequences/old-job').status,'cancelled');
 assert.equal([...x.docs.values()].filter(row=>row.automationId==='flow').length,1);assert.equal(x.mail.length,0);
});

test('A13 listado paginado atraviesa más de 5.000 flujos y no recrea bienvenida borrada',async()=>{
 const x=fixture();for(let i=0;i<6001;i++)x.docs.set('marketingAutomations/flow-'+String(i).padStart(5,'0'),flow());
 x.docs.set('marketingAutomations/welcome',{status:'deleted'});
 let cursor='',count=0;do{const page=await x.engine().list(cursor);count+=page.rows.length;assert.ok(page.rows.every(row=>row.id!=='welcome'));cursor=page.next;}while(cursor);
 assert.equal(count,6001);assert.ok(x.queries.every(query=>query.size<=100));
});

test('A13 prueba anterior se encuentra por índice aunque existan 6.001 trabajos normales pendientes',async()=>{
 const x=fixture();x.docs.set('marketingAutomations/flow',flow());
 for(let i=0;i<6001;i++)x.docs.set('marketingSequences/job-'+i,{automationId:'flow',status:'queued',deliveries:[]});
 const template=starter('welcome','flow','mail').steps[0].template;
 x.docs.set('marketingSequences/'+'a'.repeat(64),{automationId:'flow',ownerUid:'owner',test:true,testRecipient:{email:'fixture@example.invalid'},sequence:[{id:'wait',kind:'wait',duration:1,unit:'minutes'}],index:0,status:'queued',dueAt:now.toISOString(),createdAt:now.toISOString(),deliveries:[],attempts:0});
 const result=await x.engine().testWait('flow','owner',1,template,{email:'fixture@example.invalid'});
 assert.equal(result.test.id,'a'.repeat(64));assert.equal(x.queries.length,1);assert.equal(x.queries[0].field,'testPending');assert.equal(x.mail.length,0);
});

test('A13 una caída de Tasks no convierte una baja guardada en un error ni permite el envío',async()=>{
 const x=fixture(),subscriber=core.digest(secret,'subscriber:fixture@example.invalid');
 const contact={status:'active',email:'fixture@example.invalid',unsubscribeKey:'fixture-key',welcome:{status:'inactive'}};
 x.docs.set('marketingSubscribers/'+subscriber,contact);x.docs.set('marketingAutomations/flow',flow());
 x.docs.set('marketingSequences/pending',{automationId:'flow',subscriberId:subscriber,createdAt:'2026-11-01T00:00:00Z',status:'queued',dueAt:'2026-11-01T00:00:00Z',deliveries:[],sequence:[]});
 x.scheduler.fail=true;
 const legacy=service(x.db,{configured:()=>false},secret,'https://fixture.invalid',x.engine());
 assert.equal(await legacy.unsubscribe(core.unsubscribeToken(secret,subscriber,contact)),true);
 assert.equal(x.docs.get('marketingSubscribers/'+subscriber).status,'cancelled');
 await x.engine().wake('pending');assert.equal(x.docs.get('marketingSequences/pending').status,'cancelled');assert.equal(x.mail.length,0);
 assert.equal(x.docs.get('marketingSequences/'+x.find('cancel')).status,'scan-queued');
});
