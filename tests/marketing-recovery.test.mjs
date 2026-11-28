import test from 'node:test';import assert from 'node:assert/strict';
import {collections} from '../marketing/backup.cjs';
import {planMarketingRecovery} from '../marketing/recovery.cjs';
const owner='fixture-owner',at='2026-11-26T12:00:00Z';
const snapshot=()=>({schema:1,owner,collections:Object.fromEntries(collections.map(name=>[name,[]]))});
const row=(s,name,id,data)=>s.collections[name].push({id,data});
test('A04 copia activa se prepara pausada, con trabajos inciertos retenidos y bajas conservadas',()=>{
 const backup=snapshot(),current=snapshot();
 row(backup,'marketingAutomations','flow',{status:'active',version:4,published:{steps:[]}});
 row(backup,'marketingSettings','welcome',{enabled:true});
 row(backup,'marketingSubscribers','contact',{status:'active',consents:{footer:{acceptedAt:'2026-01-01'}}});
 row(current,'marketingSubscribers','contact',{status:'cancelled',cancelledAt:'2026-11-25',consents:{footer:{acceptedAt:'2026-02-01'}}});
 for(const status of ['queued','retry','sending','done','review','failed'])row(backup,'marketingSequences',status,{status,claim:'previous',dueAt:'2026-11-01',deliveries:[{stepId:'mail',messageId:'fixture'}]});
 const original=structuredClone({backup,current}),plan=planMarketingRecovery(backup,current,{owner,at});
 assert.equal(plan.writes.find(w=>w.id==='flow').data.status,'paused');assert.equal(plan.writes.find(w=>w.id==='welcome').data.enabled,false);
 assert.equal(plan.writes.some(w=>w.id==='contact'),false);
 for(const status of ['queued','retry','sending']){
  const job=plan.writes.find(w=>w.id===status).data;
  assert.equal(job.status,'review');assert.equal(job.claim,'');assert.equal(job.recovery.previousStatus,status);assert.equal(job.deliveries.length,1);
 }
 assert.equal(plan.writes.find(w=>w.id==='done').data.status,'done');
 assert.deepEqual({backup,current},original);
});
test('A04 una baja en la copia tampoco puede convertirse en activa al recuperar',()=>{
 const backup=snapshot(),current=snapshot();
 row(backup,'marketingSubscribers','contact',{status:'cancelled',cancelledAt:'2026-11-20',welcome:{status:'queued'}});
 row(current,'marketingSubscribers','contact',{status:'active',name:'Actual',consents:{footer:{acceptedAt:'2026-11-21'}}});
 const change=planMarketingRecovery(backup,current,{owner,at}).writes[0];
 assert.equal(change.data.status,'cancelled');assert.equal(change.data.name,'Actual');assert.ok(change.expectedHash);
});
test('A04 plan rechaza propietaria ajena, colecciones faltantes y duplicados sin escribir nada',()=>{
 const backup=snapshot(),current=snapshot();
 assert.throws(()=>planMarketingRecovery(backup,current,{owner:'other'}),/misma propietaria/);
 delete backup.collections.marketingRate;assert.throws(()=>planMarketingRecovery(backup,current,{owner}),/incompleta/);
 backup.collections.marketingRate=[{id:'same',data:{}},{id:'same',data:{}}];assert.throws(()=>planMarketingRecovery(backup,current,{owner}),/repetido/);
});
test('A04 admite copia antigua, reinicia consultas derivadas y rechaza reemplazar un recibo distinto',()=>{
 const backup=snapshot(),current=snapshot();delete backup.collections.marketingHistory;
 row(backup,'marketingSettings','query-index',{schema:1,ready:true,phase:2,count:9000,cursor:'old'});
 const plan=planMarketingRecovery(backup,current,{owner,at});
 assert.deepEqual(plan.writes[0].data,{schema:2,ready:false,phase:0,cursor:'',count:0});
 backup.collections.marketingHistory=[{id:'receipt',data:{action:'before'}}];current.collections.marketingHistory=[{id:'receipt',data:{action:'after'}}];
 assert.throws(()=>planMarketingRecovery(backup,current,{owner,at}),/historial.*conflicto/);
});
