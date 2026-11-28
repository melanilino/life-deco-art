import test from 'node:test';import assert from 'node:assert/strict';
import {importMarketingRecovery} from '../marketing/recovery-import.cjs';
import {planMarketingRecovery} from '../marketing/recovery.cjs';
import {collections} from '../marketing/backup.cjs';
const owner='fixture-owner',at='2026-11-27T12:00:00Z',project='demo-lda-hub';
const snapshot=()=>({schema:1,owner,collections:Object.fromEntries(collections.map(name=>[name,[]]))});
const row=(snapshot,name,id,data)=>snapshot.collections[name].push({id,data});
function fixture({conflict=false,fail=false,lostResponse=false}={}){
 const backup=snapshot(),current=snapshot(),docs=new Map(),calls=[],readVersions=new Map();let serial=0;
 const seed=(path,data)=>docs.set(path,{name:`projects/${project}/databases/(default)/documents/${path}`,fields:{record:{stringValue:JSON.stringify(data)}},updateTime:'fixture-'+(++serial)});
 row(current,'marketingSubscribers','contact',{status:'cancelled',cancelledAt:'2026-11-26'});
 row(current,'marketingSettings','welcome',{enabled:false});
 row(backup,'marketingSubscribers','contact',{status:'active',email:'fixture@example.invalid'});
 row(backup,'marketingAutomations','flow',{status:'active',ownerUid:owner,published:{trigger:'subscription'}});
 row(backup,'marketingSequences','pending',{status:'queued',automationId:'flow',deliveries:[]});
 row(backup,'marketingHistory','old-receipt',{action:'fixture-old',afterHash:'fixture-hash'});
 for(const [name,rows]of Object.entries(current.collections))for(const item of rows)seed(`${name}/${item.id}`,item.data);
 const request=async(path,options)=>{
  const body=JSON.parse(options.body);calls.push({path,body});
  if(path===':beginTransaction')return Response.json({transaction:'fixture-transaction'});
  assert.equal(body.transaction,'fixture-transaction');
  if(path===':rollback')return Response.json({});
  if(path===':runQuery'){
   assert.equal(body.structuredQuery.limit,26);const collection=body.structuredQuery.from[0].collectionId;
   const cursor=body.structuredQuery.startAt?.values[0].referenceValue||'';
   return Response.json([...docs].filter(([path,document])=>path.startsWith(collection+'/')&&document.name>cursor).sort(([a],[b])=>a.localeCompare(b)).slice(0,26).map(([path,document])=>{readVersions.set(path,document.updateTime);return {document};}));
  }
  assert.equal(path,':commit');
  if(fail)return new Response('',{status:503});
  if(conflict)seed('marketingSubscribers/contact',{status:'cancelled',cancelledAt:'2026-11-27'});
  if([...readVersions].some(([path,version])=>docs.get(path)?.updateTime!==version))return new Response('',{status:409});
  for(const write of body.writes){const path=write.update.name.split('/documents/')[1],old=docs.get(path),pre=write.currentDocument;
   if(pre.exists===false&&old||pre.updateTime&&old?.updateTime!==pre.updateTime)return new Response('',{status:409});
  }
  for(const write of body.writes){const path=write.update.name.split('/documents/')[1];docs.set(path,{...write.update,updateTime:'fixture-'+(++serial)});}
  if(lostResponse)throw Error('Respuesta perdida');
  return Response.json({commitTime:at});
 };
 const context={actor:{kind:'owner',uid:owner},requestId:'fixture-recovery'};
 const apply=(plan=planMarketingRecovery(backup,current,{owner,at}))=>importMarketingRecovery(request,project,context,backup,plan);
 return {backup,current,docs,calls,context,apply,request,seed};
}

test('A04 importación atómica preserva baja e historial y pone flujo y trabajo recuperados a salvo',async()=>{
 const x=fixture(),result=await x.apply();const read=path=>JSON.parse(x.docs.get(path).fields.record.stringValue);
 assert.equal(read('marketingSubscribers/contact').status,'cancelled');assert.equal(read('marketingAutomations/flow').status,'paused');
 assert.equal(read('marketingSequences/pending').status,'review');assert.deepEqual(read('marketingHistory/old-receipt'),{action:'fixture-old',afterHash:'fixture-hash'});
 assert.equal(read('marketingSettings/'+result.manifestId).changes,result.applied);
 assert.equal(x.calls.filter(call=>call.path===':commit').length,1);
 assert.ok([...x.docs].filter(([path])=>path.startsWith('marketingHistory/')&&path!=='marketingHistory/old-receipt').every(([,doc])=>JSON.parse(doc.fields.record.stringValue).action==='recovery-import'));
});

test('A04 un conflicto o fallo de commit no deja una recuperación parcial',async()=>{
 for(const config of [{conflict:true},{fail:true}]){
  const x=fixture(config);await assert.rejects(x.apply(),/no se confirmó/);
  assert.equal(x.docs.has('marketingAutomations/flow'),false);assert.equal(x.docs.has('marketingHistory/old-receipt'),false);
  assert.equal(x.calls.at(-1).path,':rollback');
 }
});

test('A04 cambio de datos desde la revisión y manipulación del plan rechazan antes de escribir',async()=>{
 const x=fixture(),plan=planMarketingRecovery(x.backup,x.current,{owner,at});x.seed('marketingSubscribers/contact',{status:'cancelled',name:'Concurrente'});
 await assert.rejects(x.apply(plan),/cambió/);assert.equal(x.calls.some(call=>call.path===':commit'),false);
 const y=fixture(),modified=planMarketingRecovery(y.backup,y.current,{owner,at});modified.writes.find(write=>write.collection==='marketingAutomations').data.status='active';
 await assert.rejects(y.apply(modified),/cambió/);assert.equal(y.calls.some(call=>call.path===':commit'),false);
});

test('A04 exige propietaria, ventana pausada y límites; nunca divide un plan grande',async()=>{
 const x=fixture();x.context.actor={kind:'public'};await assert.rejects(x.apply(),/propietaria/);assert.equal(x.calls.length,0);
 const y=fixture();const plan=planMarketingRecovery(y.backup,y.current,{owner,at});plan.writes=Array.from({length:201},()=>plan.writes[0]);await assert.rejects(y.apply(plan),/200/);assert.equal(y.calls.length,0);
 const z=fixture();z.seed('marketingAutomations/current',{status:'active'});row(z.current,'marketingAutomations','current',{status:'active'});await assert.rejects(z.apply(),/Pausa/);assert.equal(z.calls.some(call=>call.path===':commit'),false);
});

test('A04 respuesta perdida conserva un identificador para verificar el manifiesto antes de reintentar',async()=>{
 const x=fixture({lostResponse:true});let manifest;
 await assert.rejects(x.apply(),error=>{manifest=error.manifestId;return error.message==='Respuesta perdida'&&/^recovery-/.test(manifest);});
 assert.ok(x.docs.has('marketingSettings/'+manifest));
});

test('A04 rechaza una secuencia corrupta y una lectura mayor del límite antes de guardar',async()=>{
 const x=fixture();x.backup.collections.marketingSequences[0].data.deliveries='corrupto';
 await assert.rejects(x.apply(),/secuencia inválida/);assert.equal(x.calls.some(call=>call.path===':commit'),false);
 const y=fixture();for(let i=0;i<1001;i++)y.seed('marketingRate/entry-'+i,{count:1});
 await assert.rejects(y.apply(),/límite de revisión/);assert.equal(y.calls.some(call=>call.path===':commit'),false);
});
