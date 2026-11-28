import test from 'node:test';import assert from 'node:assert/strict';
import {forIdentity} from '../marketing/firestore.cjs';
import {mutationReceipt} from '../marketing/audit.cjs';
import handler from '../api/marketing.js';
const root='projects/lifedecoart-hub/databases/(default)/documents/';
function fixture(t,{conflict=false,fail=false}={}){
 const previous=process.env.MARKETING_FIREBASE_PROVIDER;process.env.MARKETING_FIREBASE_PROVIDER='fixture-provider';
 t.after(()=>{if(previous===undefined)delete process.env.MARKETING_FIREBASE_PROVIDER;else process.env.MARKETING_FIREBASE_PROVIDER=previous;});
 const docs=new Map(),commits=[];let version=0;
 const seed=(path,data)=>docs.set(root+path,{name:root+path,fields:{record:{stringValue:JSON.stringify(data)}},updateTime:`2026-11-26T12:00:${String(++version).padStart(2,'0')}Z`});
 t.mock.method(globalThis,'fetch',async(url,options={})=>{
  const u=new URL(url);if(u.hostname==='sts.googleapis.com')return Response.json({access_token:'fixture-only',expires_in:3600});
  if(u.hostname==='identitytoolkit.googleapis.com')return Response.json({users:[{localId:'HYMvz06CtsTK1ny44VJRNfLXV0K2',email:'owner@example.invalid'}]});
  assert.equal(u.hostname,'firestore.googleapis.com');
  if(u.pathname.endsWith('/panelAccess/HYMvz06CtsTK1ny44VJRNfLXV0K2'))return Response.json({name:root+'panelAccess/HYMvz06CtsTK1ny44VJRNfLXV0K2',fields:{enabled:{booleanValue:true}}});
  if(u.pathname.endsWith('/marketingSequences')||u.pathname.endsWith('/marketingSubscribers'))return Response.json({documents:[]});
  if((options.method||'GET')==='GET')return docs.has(u.pathname.slice(4))?Response.json(docs.get(u.pathname.slice(4))):new Response('',{status:404});
  assert.ok(u.pathname.endsWith('/documents:commit'));const {writes}=JSON.parse(options.body);commits.push(writes);
  assert.equal(writes.length,2);assert.ok(writes[1].update.name.startsWith(root+'marketingHistory/'));assert.deepEqual(writes[1].currentDocument,{exists:false});
  if(fail)return new Response('',{status:503});
  if(conflict&&commits.length===1)seed('marketingTemplates/template',{version:2,name:'Concurrente'});
  for(const write of writes){const old=docs.get(write.update.name),condition=write.currentDocument;
   if(condition.exists===false&&old||condition.updateTime&&condition.updateTime!==old?.updateTime)return new Response('',{status:409});
  }
  for(const write of writes)docs.set(write.update.name,{...write.update,updateTime:`2026-11-26T12:01:${String(++version).padStart(2,'0')}Z`});
  return Response.json({writeResults:writes.map(()=>({updateTime:'fixture'}))});
 });
 return {docs,seed,commits,db:forIdentity('fixture-identity',{requestId:'fixture-request',action:'copy',actor:{kind:'owner',uid:'fixture-owner'}})};
}
test('A14 documento y recibo se crean juntos; recibo minimiza datos y enlaza versiones',async t=>{
 const x=fixture(t);x.seed('marketingTemplates/template',{version:1,name:'Anterior'});
 await x.db.update('marketingTemplates/template',old=>({...old,version:old.version+1,name:'Nuevo',email:'private@example.invalid',body:'contenido privado'}));
 const log=JSON.parse([...x.docs].find(([path])=>path.includes('/marketingHistory/'))[1].fields.record.stringValue);
 assert.equal(log.actor.uid,'fixture-owner');assert.equal(log.recordVersion,2);assert.equal(log.requestId,'fixture-request');assert.ok(log.previousUpdateTime);
 assert.match(log.beforeHash,/^[a-f0-9]{64}$/);assert.match(log.afterHash,/^[a-f0-9]{64}$/);assert.notEqual(log.beforeHash,log.afterHash);
 assert.doesNotMatch(JSON.stringify(log),/private@example|contenido privado|fixture-identity/);
 await assert.rejects(x.db.update('marketingHistory/'+log.id,()=>({changed:true})),/Ruta de escritura/);
 assert.equal(x.commits.length,1);
});
test('A14 fallo de commit no deja documento ni recibo parcial',async t=>{
 const x=fixture(t,{fail:true});await assert.rejects(x.db.update('marketingTemplates/template',()=>({name:'No guardar'})),/write failed/);
 assert.equal(x.docs.size,0);
});
test('A14 conflicto reevalúa el cambio y produce un único recibo de la versión efectiva',async t=>{
 const x=fixture(t,{conflict:true});x.seed('marketingTemplates/template',{version:1});
 const saved=await x.db.update('marketingTemplates/template',old=>({...old,version:old.version+1}));
 assert.equal(saved.version,3);assert.equal(x.commits.length,2);
 assert.equal(x.commits[0][1].update.name,x.commits[1][1].update.name);
 assert.equal([...x.docs.keys()].filter(path=>path.includes('/marketingHistory/')).length,1);
 assert.equal(JSON.parse([...x.docs].find(([path])=>path.includes('/marketingHistory/'))[1].fields.record.stringValue).recordVersion,3);
});
test('A14 callback sin cambio no genera recibo; campos adicionales del actor no se copian',async t=>{
 const x=fixture(t);await x.db.update('marketingTemplates/template',()=>null);assert.equal(x.commits.length,0);
 const receipt=mutationReceipt('marketingTemplates/template',undefined,{name:'Fixture'},null,{requestId:'fixture',action:'no-incluir-datos',actor:{kind:'owner',uid:'fixture-owner',email:'private@example.invalid'}});
 assert.equal(receipt.action,'unknown');assert.deepEqual(receipt.actor,{kind:'owner',uid:'fixture-owner'});
});

test('A14 API atribuye la modificación a la identidad verificada y correlaciona fallos sin datos privados',async t=>{
 const oldEnv={VERCEL_ENV:process.env.VERCEL_ENV,MARKETING_SECRET:process.env.MARKETING_SECRET};
 process.env.VERCEL_ENV='production';process.env.MARKETING_SECRET='fixture-only-'.repeat(4);
 t.after(()=>{for(const [key,value]of Object.entries(oldEnv)){if(value===undefined)delete process.env[key];else process.env[key]=value;}});
 const x=fixture(t),id='a'.repeat(64),uid='HYMvz06CtsTK1ny44VJRNfLXV0K2';
 x.seed('marketingSubscribers/'+id,{email:'private@example.invalid',name:'Antes',status:'active',consents:{},welcome:{status:'sent'}});
 const claims=Buffer.from(JSON.stringify({aud:'lifedecoart-hub',iss:'https://securetoken.google.com/lifedecoart-hub',sub:uid})).toString('base64url');
 const res={headers:{},code:200,setHeader(key,value){this.headers[key]=value;},status(code){this.code=code;return this;},json(value){this.data=value;return this;},end(){}};
 await handler({method:'POST',url:'/api/marketing?action=subscriber-profile',headers:{authorization:`Bearer fixture.${claims}.fixture`,'x-vercel-oidc-token':'fixture-identity'},body:{id,name:'Después',surname:'',actorUid:'other'}},res);
 assert.equal(res.code,200);const log=JSON.parse([...x.docs].find(([path])=>path.includes('/marketingHistory/'))[1].fields.record.stringValue);
 assert.deepEqual(log.actor,{kind:'owner',uid});assert.equal(log.requestId,res.headers['X-Request-Id']);
 await handler({method:'POST',url:'/api/marketing?action=prepare-queries',headers:{authorization:`Bearer fixture.${claims}.fixture`,'x-vercel-oidc-token':'fixture-identity'},body:{}},res);
 assert.equal(res.code,200);assert.equal(res.data.done,false);
 const maintenance=JSON.parse([...x.docs].find(([path,doc])=>path.includes('/marketingHistory/')&&JSON.parse(doc.fields.record.stringValue).action==='prepare-queries')[1].fields.record.stringValue);
 assert.deepEqual(maintenance.actor,{kind:'owner',uid});assert.equal(maintenance.target,'marketingSettings/query-index');
 await handler({method:'GET',url:'/api/marketing?action=flow-metrics&id=flow',headers:{authorization:`Bearer fixture.${claims}.fixture`,'x-vercel-oidc-token':'fixture-identity'}},res);
 assert.equal(res.code,426);assert.match(res.data.error,/Actualiza/);
 for(const action of ['automations','subscriber-summary','automation-summary']){
  await handler({method:'GET',url:`/api/marketing?action=${action}`,headers:{authorization:`Bearer fixture.${claims}.fixture`,'x-vercel-oidc-token':'fixture-identity'}},res);
  assert.equal(res.code,426);assert.match(res.data.error,/Actualiza/);
 }
 const messages=[];t.mock.method(console,'error',value=>messages.push(value));
 t.mock.method(globalThis,'fetch',async()=>{throw Error('NO IMPRIMIR: private@example.invalid fixture-secret');});
 await handler({method:'GET',url:'/api/marketing?action=settings',headers:{authorization:`Bearer fixture.${claims}.fixture`}},res);
 assert.equal(res.code,503);assert.equal(res.data.requestId,res.headers['X-Request-Id']);
 assert.equal(JSON.parse(messages[0]).requestId,res.data.requestId);assert.doesNotMatch(messages.join(''),/private@example|fixture-secret|Bearer/);
});
