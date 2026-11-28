import test from 'node:test';import assert from 'node:assert/strict';
import {automations} from '../marketing/automations.cjs';
import {indexFields,reindexStep} from '../marketing/query-index.cjs';
const now=new Date('2026-11-26T12:00:00Z');
function fixture(){
 const docs=new Map(),queries=[];let updates=0,mailCalls=0;
 const db={read:async path=>docs.has(path)?{data:structuredClone(docs.get(path))}:null,
  update:async(path,change)=>{updates++;const next=change(structuredClone(docs.get(path)));if(next)docs.set(path,structuredClone(next));return next;},
  list:async path=>{assert.notEqual(path,'marketingSequences','No debe escanear el historial');return {rows:[...docs].filter(([key])=>key.startsWith(path+'/')).map(([key,data])=>({id:key.split('/').at(-1),data:structuredClone(data)})),next:''};},
  requireIndexes:async()=>{if(!docs.get('marketingSettings/query-index')?.ready){const error=Error('preparar índices');error.code='MARKETING_INDEX_NOT_READY';throw error;}},
  queryPage:async(collection,field,value,cursor='',size=100)=>{
   queries.push({collection,field,value,size});
   const range=value&&typeof value==='object';
   let rows=[...docs].filter(([path])=>path.startsWith(collection+'/')).map(([path,data])=>({id:path.split('/').at(-1),data:structuredClone(data),sort:indexFields(path,data)[field]?.stringValue||''}));
   rows=rows.filter(row=>field==='__name__'||(range?row.sort>=value.min&&row.sort<=value.max:row.sort===value)).sort((a,b)=>(range?a.sort.localeCompare(b.sort):0)||a.id.localeCompare(b.id));
   if(cursor){const last=JSON.parse(cursor);rows=rows.filter(row=>range?row.sort>last.sort||row.sort===last.sort&&row.id>last.id:row.id>last.id);}
   const selected=rows.slice(0,size),last=selected.at(-1);
   return {rows:selected.map(({id,data})=>({id,data})),next:rows.length>size?JSON.stringify({id:last.id,sort:last.sort}):''};
  },nativeList:async()=>[]};
 docs.set('marketingSettings/query-index',{schema:1,ready:true});
 const mail={configured:()=>false,send:async()=>{mailCalls++;throw Error('No debe enviar');}};
 const api=(scheduler=null)=>automations(db,mail,'fixture-secret','https://fixture.invalid',()=>now,scheduler);
 return {docs,db,queries,api,get updates(){return updates;},get mailCalls(){return mailCalls;}};
}
test('A13 métricas con 6.001 entregas recorren páginas acotadas sin leer todo el historial',async()=>{
 const x=fixture();for(let i=0;i<6001;i++)x.docs.set(`marketingSequences/job-${String(i).padStart(5,'0')}`,{automationId:'flow',status:'done',deliveries:[{stepId:'mail'}]});
 let page='',sent=0,count=0;do{const result=await x.api().metrics('flow',page);sent+=result.sent;page=result.next;count++;}while(page);
 assert.equal(sent,6001);assert.equal(count,61);assert.ok(x.queries.every(q=>q.size<=100));assert.equal(x.mailCalls,0);
});
test('A13 baja con 6.001 trabajos terminados consulta solo pendientes y conserva entregas',async()=>{
 const x=fixture();for(let i=0;i<6001;i++)x.docs.set(`marketingSequences/done-${i}`,{subscriberId:'contact',automationId:'flow',status:'done',deliveries:[{stepId:'mail'}]});
 for(const status of ['queued','retry','sending'])x.docs.set('marketingSequences/'+status,{subscriberId:'contact',automationId:'flow',status,deliveries:[]});
 await x.api().cancel('contact');assert.equal(x.updates,3);
 assert.equal(x.docs.get('marketingSequences/done-6000').status,'done');
 for(const status of ['queued','retry','sending'])assert.equal(x.docs.get('marketingSequences/'+status).status,'cancelled');
 assert.equal(x.mailCalls,0);
});
test('A13 cola no carga 6.001 terminados ni ejecuta flujos pausados',async()=>{
 const x=fixture();for(let i=0;i<6001;i++)x.docs.set(`marketingSequences/done-${i}`,{automationId:'flow',status:'done',deliveries:[]});
 x.docs.set('marketingAutomations/flow',{status:'paused'});
 await x.api().drain();assert.equal(x.mailCalls,0);assert.ok(x.queries.every(q=>q.field!=='automationKey'));
});
test('A13 no omite silenciosamente documentos anteriores sin preparar consultas',async()=>{
 const x=fixture();x.docs.delete('marketingSettings/query-index');await assert.rejects(x.api().metrics('flow'),/preparar índices/);
 await x.api().cancel('contact');assert.equal(x.updates,0); // La baja no falla por la preparación pendiente.
 await assert.rejects(x.api().activate('flow','owner',1),/preparar índices/);assert.equal(x.updates,0);
});
test('A13 cola indexada recupera una programación futura fallida sin duplicarla',async()=>{
 const x=fixture(),scheduled=[];
 const scheduler={configured:()=>true,schedule:async(id,job)=>{scheduled.push(id);return {scheduleTime:job.dueAt};}};
 x.docs.set('marketingAutomations/flow',{status:'active',acceptFrom:now.toISOString(),published:{trigger:'subscription',origins:['footer']}});
 x.docs.set('marketingSequences/future',{automationId:'flow',status:'queued',index:0,dueAt:'2027-01-01T00:00:00Z',deliveries:[],schedulingError:'Fixture failure'});
 await x.api(scheduler).drain();await x.api(scheduler).drain();
 assert.deepEqual(scheduled,['future']);assert.equal(x.mailCalls,0);assert.equal(x.docs.get('marketingSequences/future').schedulingError,'');
});
test('A13 una prueba pausada se programa; un envío real pausado permanece detenido',async()=>{
 const x=fixture(),scheduled=[];
 const scheduler={configured:()=>true,schedule:async(id,job)=>{scheduled.push(id);return {scheduleTime:job.dueAt};}};
 x.docs.set('marketingAutomations/flow',{status:'paused'});
 for(const test of [false,true])x.docs.set('marketingSequences/'+(test?'test':'real'),{automationId:'flow',status:'queued',test,index:0,dueAt:'2027-01-01T00:00:00Z',createdAt:now.toISOString(),deliveries:[]});
 await x.api(scheduler).drain();assert.deepEqual(scheduled,['test']);assert.equal(x.mailCalls,0);
 assert.equal(x.docs.get('marketingSequences/real').scheduleKey,undefined);
});
test('A13 preparación reanudable conserva el JSON anterior y limita cada paso a 50 registros',async()=>{
 const docs=new Map(Array.from({length:101},(_,i)=>['marketingSequences/job-'+i,{status:'done',deliveries:[],version:3}]));
 const originals=structuredClone([...docs]),sizes=[];
 const db={read:async path=>docs.has(path)?{data:structuredClone(docs.get(path))}:null,
  list:async(path,cursor,size)=>{sizes.push(size);const rows=[...docs].filter(([key])=>key.startsWith(path+'/')).slice(Number(cursor),Number(cursor)+size).map(([key,data])=>({id:key.split('/').at(-1),data}));return {rows,next:rows.length===size?String(Number(cursor)+size):''};},
  update:async(path,fn)=>{const next=fn(structuredClone(docs.get(path)));if(next)docs.set(path,next);return next;}};
 let result;do{result=await reindexStep(db);}while(!result.done);
 assert.equal(result.count,101);assert.ok(sizes.every(size=>size===50));for(const [path,data]of originals)assert.deepEqual(docs.get(path),data);
 assert.equal(docs.get('marketingSettings/query-index').ready,true);
});
