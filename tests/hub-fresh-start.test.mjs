import test from 'node:test';
import assert from 'node:assert/strict';
import {freshStartPlan,applyFreshStart,decodeFields} from '../scripts/hub-fresh-start.mjs';
const project='demo-lda-reset',database='(default)',uid='owner-fixture';
const prefix=`projects/${project}/databases/${database}/documents/`;
const str=s=>({stringValue:s}),map=fields=>({mapValue:{fields}});
function inventory(){
 const row=(path,fields)=>({name:prefix+path,fields,updateTime:'2026-11-28T12:00:00.000000Z'});
 return {project,database,uid,operationId:'reset-fixture',documents:[
  row(`panelData/${uid}/meta/state`,{version:{integerValue:'8'},counters:map(Object.fromEntries(['quotes','orders','invoices','purchases'].map(k=>[k,{integerValue:'9'}]))),settings:map({name:str('Marca ficticia'),logoId:str('brand')})}),
  row(`panelData/${uid}/records/customer`,{id:str('customer'),kind:str('clients'),name:str('Ficticio')}),
  row(`panelData/${uid}/records/brand`,{id:str('brand'),kind:str('resources'),path:str('private/brand')}),
  row(`panelData/${uid}/history/old`,{action:str('save')}),
  row('panelAccess/'+uid,{enabled:{booleanValue:true}}),
  row('marketingSubscribers/old',{record:str('{"status":"subscribed"}')}),
  row('marketingSettings/welcome',{record:str('{"enabled":false}')}),
 ]};
}
test('inicio limpio conserva marca/acceso/configuración y planifica un único commit con CAS',()=>{
 const source=inventory(),copy=structuredClone(source),p=freshStartPlan(source);
 assert.deepEqual(source,copy);assert.equal(p.summary.deletedDocuments,3);assert.equal(p.summary.preservedBrandResources,1);
 assert.ok(p.writes.filter(w=>w.delete).every(w=>w.currentDocument.updateTime));
 const head=decodeFields(p.writes.find(w=>w.update?.name.endsWith('/meta/state')).update.fields);
 assert.equal(head.version,9);assert.equal(head.financialContract,2);assert.equal(head.settings.logoId,'brand');assert.deepEqual(head.counters,{quotes:0,orders:0,invoices:0,purchases:0});
 const marker=JSON.parse(p.writes.at(-1).update.fields.record.stringValue);assert.equal(marker.schema,2);assert.equal(marker.ready,true);assert.equal(marker.phase,2);
});
test('inicio limpio rechaza CMS, otra cuenta, colección desconocida y guardado pendiente',()=>{
 const a=inventory();assert.throws(()=>freshStartPlan({...a,project:'lifedecoart-cms'}),/HUB_PROJECT/);
 a.documents.push({...a.documents[1],name:prefix+'panelData/foreign/records/x'});assert.throws(()=>freshStartPlan(a),/OTHER_PANEL_OWNER/);
 const b=inventory();b.documents.push({...b.documents[1],name:prefix+`panelData/${uid}/futureSettings/x`});assert.throws(()=>freshStartPlan(b),/UNKNOWN_PANEL_COLLECTION/);
 const c=inventory();c.documents[0].fields.pendingId=str('in-flight');assert.throws(()=>freshStartPlan(c),/HEAD_NOT_QUIET/);
});
test('inicio limpio admite el formato anterior sin contador de compras y crea los cuatro en cero',()=>{
 const a=inventory();delete a.documents[0].fields.counters.mapValue.fields.purchases;
 const p=freshStartPlan(a),h=decodeFields(p.writes.find(w=>w.update?.name.endsWith('/meta/state')).update.fields);
 assert.deepEqual(h.counters,{quotes:0,orders:0,invoices:0,purchases:0});assert.deepEqual(h.settings,decodeFields(a.documents[0].fields).settings);
});
test('inicio limpio no fragmenta una limpieza que exceda el límite atómico',()=>{
 const a=inventory();for(let i=0;i<450;i++)a.documents.push({...a.documents[1],name:prefix+`panelData/${uid}/records/x${i}`});
 assert.throws(()=>freshStartPlan(a),/ATOMIC_RESET_LIMIT/);
});
test('inicio limpio bloquea producción sin autorización y no obtiene credenciales ni conecta',async()=>{
 const a=inventory();a.project='lifedecoart-hub';a.documents.forEach(d=>d.name=d.name.replace(project,a.project));const p=freshStartPlan(a);let calls=0;
 await assert.rejects(applyFreshStart(a,{expectedDigest:p.digest,tokenProvider:()=>{calls++;return'not-a-token';},fetcher:()=>{calls++;}}),/RESET_AUTHORIZATION/);
 await assert.rejects(applyFreshStart(a,{expectedDigest:p.digest,authorization:'RESET_TEST_DATA_KEEP_STRUCTURE',tokenProvider:()=>{calls++;}}),/LIVE_RESET_LOCKED/);
 await assert.rejects(applyFreshStart(a,{expectedDigest:p.digest,authorization:'RESET_TEST_DATA_KEEP_STRUCTURE',allowLive:true,tokenProvider:()=>{calls++;}}),/NEW_BACKEND_REQUIRED/);
 assert.equal(calls,0);
});
test('inicio limpio rechaza huella divergente antes de cualquier llamada',async()=>{
 const a=inventory();let calls=0;await assert.rejects(applyFreshStart(a,{endpoint:'http://127.0.0.1:8085',expectedDigest:'bad',tokenProvider:()=>{calls++;}}),/SNAPSHOT_DIGEST/);assert.equal(calls,0);
});
test('inicio limpio envía solo un commit al emulador; un conflicto no se reintenta a ciegas',async()=>{
 const a=inventory(),p=freshStartPlan(a);let calls=0;
 await assert.rejects(applyFreshStart(a,{endpoint:'http://127.0.0.1:8085',expectedDigest:p.digest,tokenProvider:async()=>'owner',fetcher:async(url,options)=>{
  calls++;assert.match(url,/demo-lda-reset\/databases\/\(default\)\/documents:commit$/);const sent=JSON.parse(options.body);assert.equal(sent.writes.length,5);return{ok:false,status:409};
 }}),/ADMIN_HTTP_409/);assert.equal(calls,1);
});
