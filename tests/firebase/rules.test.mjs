import test,{before,after,beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,getDocs,collection,deleteDoc,writeBatch,runTransaction} from 'firebase/firestore';
import {ref,uploadBytes,getBytes,deleteObject} from 'firebase/storage';
import * as firestoreSDK from 'firebase/firestore';
import * as storageSDK from 'firebase/storage';
import * as domain from '../../panel/domain.mjs';
import * as recovery from '../../panel/recovery.mjs';
import {buildFinancialLedger} from '../../panel/financial-ledger.mjs';
import {mixedFinancialState} from '../fixtures/financial-state.mjs';
import * as financial from '../../panel/financial-contract.mjs';
import {forIdentity} from '../../marketing/firestore.cjs';
import {indexFields,reindexStep} from '../../marketing/query-index.cjs';
import {planMarketingRecovery} from '../../marketing/recovery.cjs';
import {collections as marketingCollections} from '../../marketing/backup.cjs';
import {automations} from '../../marketing/automations.cjs';
import {publicationStore} from '../../cms-publication.mjs';
import {draftMedia} from '../../cms-draft-media.mjs';

const target=process.env.LDA_RULES_TARGET;
if(!['hub','cms'].includes(target))throw Error('Ejecuta con run.mjs, solo en emuladores locales.');
for(const name of ['FIRESTORE_EMULATOR_HOST','FIREBASE_STORAGE_EMULATOR_HOST']){
 if(!/^127\.0\.0\.1:\d+$/.test(process.env[name]||''))throw Error(`Falta emulador local: ${name}`);
}
const owner=target==='hub'?'HYMvz06CtsTK1ny44VJRNfLXV0K2':'cms-owner-fixture';
const access=target==='hub'?'panelAccess':'cmsAccess';
let env;
before(async()=>{env=await initializeTestEnvironment({projectId:`demo-lda-${target}`,
 firestore:{host:'127.0.0.1',port:8080,rules:await readFile(new URL(target==='hub'?'../../panel/firestore.rules':'../../firestore.rules',import.meta.url),'utf8')},
 storage:{host:'127.0.0.1',port:9199,rules:await readFile(new URL(target==='hub'?'../../panel/storage.rules':'../../storage.rules',import.meta.url),'utf8')}});});
after(async()=>{await env?.cleanup();});
beforeEach(async()=>{
 await env.clearFirestore();await env.clearStorage();
 await env.withSecurityRulesDisabled(async ctx=>{await setDoc(doc(ctx.firestore(),access,owner),{enabled:true});if(target==='hub')await setDoc(doc(ctx.firestore(),`panelData/${owner}/migration/checkpoint`),{sourceVersion:0,recordIds:[],digest:'0'.repeat(64)});});
});
const own=()=>env.authenticatedContext(owner);
const alien=()=>env.authenticatedContext('other-fixture');
const anon=()=>env.unauthenticatedContext();
function recoveryTransport(t,patchCommit){
 const originalFetch=globalThis.fetch,previous=process.env.MARKETING_FIREBASE_PROVIDER;
 process.env.MARKETING_FIREBASE_PROVIDER='fixture-emulator';
 t.after(()=>{if(previous===undefined)delete process.env.MARKETING_FIREBASE_PROVIDER;else process.env.MARKETING_FIREBASE_PROVIDER=previous;});
 t.mock.method(globalThis,'fetch',async(url,options={})=>{
  const parsed=new URL(url);
  if(parsed.hostname==='sts.googleapis.com')return Response.json({access_token:'fixture-local',expires_in:3600});
  assert.equal(parsed.hostname,'firestore.googleapis.com');assert.ok(parsed.pathname.startsWith('/v1/projects/lifedecoart-hub/'));
  let body=options.body;
  if(parsed.pathname.endsWith(':commit')&&patchCommit){const data=JSON.parse(body);patchCommit(data);body=JSON.stringify(data);}
  return originalFetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}${parsed.pathname.replace('/projects/lifedecoart-hub/','/projects/demo-lda-hub/')}${parsed.search}`,
   {...options,headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},...(body?{body:body.replaceAll('projects/lifedecoart-hub/','projects/demo-lda-hub/')}: {})});
 });
 return forIdentity('fixture-recovery-'+crypto.randomUUID(),{requestId:'fixture-recovery',actor:{kind:'owner',uid:owner}});
}
async function realStore({backupFetch=()=>{throw Error('La prueba no admite llamadas externas');},savedSession=new Map(),loseResponse=false}={}){
 const ctx=own();
 const groups={app:{getApps:()=>[],initializeApp:()=>({})},auth:{getAuth:()=>({}),setPersistence:async()=>{},browserSessionPersistence:{type:'SESSION'},onAuthStateChanged:(_auth,fn)=>fn({uid:owner,email:'fixture@example.invalid',getIdToken:async()=>'fixture-local-token'}),signInWithEmailAndPassword(){},signOut(){},sendPasswordResetEmail(){}},
  firestore:{...firestoreSDK,getFirestore:()=>ctx.firestore(),
   // El SDK rechaza objetos de otro realm de VM; normalizar solo esa frontera de pruebas.
   runTransaction:async(db,fn)=>{let final=false;const out=await firestoreSDK.runTransaction(db,tx=>fn({get:path=>tx.get(path),delete:path=>tx.delete(path),set:(path,value)=>{if(path.path.includes('/history/'))final=true;return tx.set(path,structuredClone(value));}}));if(loseResponse&&final){loseResponse=false;throw Error('LOST_COMMIT_RESPONSE');}return out;}},
  // getBytes prueba Storage real; getBlob necesita APIs de navegador ausentes en Node.
  storage:{...storageSDK,getStorage:()=>ctx.storage(),getBlob:async reference=>new Blob([await getBytes(reference)],{type:(await storageSDK.getMetadata(reference)).contentType})},domain,recovery,financial,config:{firebaseConfig:{projectId:'demo-lda-hub'}}};
 class LocalFileReader{readAsDataURL(blob){blob.arrayBuffer().then(bytes=>{this.result=`data:${blob.type};base64,${Buffer.from(bytes).toString('base64')}`;this.onload();}).catch(()=>this.onerror());}}
 const sessionStorage={getItem:key=>savedSession.get(key)??null,setItem:(key,value)=>savedSession.set(key,value),removeItem:key=>savedSession.delete(key)};
 const context=vm.createContext({console,structuredClone,TextEncoder,crypto,navigator:{onLine:true},sessionStorage,Blob,File,FileReader:LocalFileReader,URLSearchParams,fetch:backupFetch});
 const source=await readFile(new URL('../../panel/store.mjs',import.meta.url),'utf8');
 const module=new vm.SourceTextModule(source,{context});
 await module.link(spec=>{
  const key=spec.includes('firebase-app')?'app':spec.includes('firebase-auth')?'auth':spec.includes('firebase-firestore')?'firestore':spec.includes('firebase-storage')?'storage':spec.includes('domain.mjs')?'domain':spec.includes('recovery.mjs')?'recovery':spec.includes('financial-contract')?'financial':'config';
  const values=groups[key];return new vm.SyntheticModule(Object.keys(values),function(){for(const [key,value]of Object.entries(values))this.setExport(key,value);},{context});
 });
 await module.evaluate();module.namespace.observeAuth(()=>{});return module.namespace;
}
// Contrato real de la escritura: registros, versión y recibo se guardan juntos.
async function operation(records,{version,omitHistory=false,omitMeta=false,actor=owner,beforeOverride,afterOverride,receiptPatch={}}={}){
 const db=own().firestore(),metaRef=doc(db,`panelData/${owner}/meta/state`),old=(await getDoc(metaRef)).data();
 const id=crypto.randomUUID(),next=version??((old?.version||0)+1);
 const head={settings:{name:'Fixture'},counters:{quotes:0,orders:0,invoices:0,purchases:0},...old,version:next,operationId:id};
 const before={};
 for(const record of records){const previous=await getDoc(doc(db,`panelData/${owner}/records/${record.id}`));if(previous.exists())before[record.id]=previous.data();}
 const batch=writeBatch(db);
 for(const record of records)batch.set(doc(db,`panelData/${owner}/records/${record.id}`),record);
 if(!omitMeta)batch.set(metaRef,head);
 if(!omitHistory)batch.set(doc(db,`panelData/${owner}/history/${id}`),{id,at:'2026-11-26T00:00:00Z',action:'fixture',target:records[0]?.id||'',
  changed:records.map(r=>r.id),before:beforeOverride??before,after:afterOverride??Object.fromEntries(records.map(r=>[r.id,r])),actor:{uid:actor,email:''},version:next,...receiptPatch});
 return batch.commit();
}
// Positive fixtures use the actual staged contract. operation() above remains
// an adversarial legacy write: the new Rules must never accept that bypass.
async function certified(records,{receiptPatch={}}={}){
 const store=await realStore(),before=structuredClone(await store.load()),id=crypto.randomUUID();
 const after={...before,version:before.version+1,records:{...before.records,...Object.fromEntries(records.map(r=>[r.id,r]))}};
 const receipt={id,at:'2026-11-27T12:00:00.000Z',action:'fixture',target:records[0]?.id||'',changed:records.map(r=>r.id),
  before:Object.fromEntries(records.filter(r=>before.records[r.id]).map(r=>[r.id,before.records[r.id]])),after:Object.fromEntries(records.map(r=>[r.id,r])),actor:{uid:owner,email:''},version:after.version,intent:'0'.repeat(64),result:null,...receiptPatch};
 return financial.financialWriter({db:own().firestore(),uid:owner,doc,getDoc,runTransaction}).persist(before,after,receipt);
}

test('la autorización no puede crearse ni modificarse desde ningún cliente',async()=>{
 for(const ctx of [own(),alien(),anon()]){
  await assertFails(setDoc(doc(ctx.firestore(),access,'other-fixture'),{enabled:true}));
  await assertFails(setDoc(doc(ctx.firestore(),access,owner),{enabled:true}));
 }
});

if(target==='cms'){
 test('CMS: propietaria administra contenido y catálogo; otra cuenta y anónimo no escriben',async()=>{
  for(const path of ['content/home','cmsEntities/products/items/product','publicContent/home','publicEntities/products/items/product','cmsHistory/snapshot']){
   await assertSucceeds(setDoc(doc(own().firestore(),path),{fixture:true}));
   for(const ctx of [alien(),anon()])await assertFails(setDoc(doc(ctx.firestore(),path),{fixture:false}));
  }
 });
 test('CMS: contenido publicado sigue siendo público; historial sigue privado',async()=>{
  for(const path of ['content/home','cmsEntities/products/items/product','publicContent/home','publicEntities/products/items/product','cmsHistory/snapshot'])await setDoc(doc(own().firestore(),path),{fixture:true});
  await assertSucceeds(getDoc(doc(anon().firestore(),'publicContent/home')));
  await assertSucceeds(getDoc(doc(anon().firestore(),'publicEntities/products/items/product')));
  for(const context of [anon(),alien()]){
    await assertFails(getDoc(doc(context.firestore(),'content/home')));
    await assertFails(getDoc(doc(context.firestore(),'cmsEntities/products/items/product')));
    await assertFails(getDocs(collection(context.firestore(),'cmsEntities','products','items')));
  }
  await assertFails(getDoc(doc(anon().firestore(),'cmsHistory/snapshot')));
  await assertFails(getDoc(doc(alien().firestore(),'cmsHistory/snapshot')));
 });
 test('CMS: publicación real preserva editorial privado, oculta borradores y retira una entidad',async()=>{
  const db=own().firestore(),store=publicationStore(db,firestoreSDK);
  await store.page('aprende',{blog:[{id:'b1',status:'Borrador',content:'Privado'},{id:'b2',status:'Publicado',content:'Visible'}]});
  const publicPage=(await getDoc(doc(anon().firestore(),'publicContent/aprende'))).data();
  assert.equal(publicPage.blog[0].content,undefined);assert.equal(publicPage.blog[1].content,'Visible');
  assert.equal((await getDoc(doc(db,'content/aprende'))).data().blog[0].content,'Privado');
  await store.entity('products','p1',{name:'Propio',status:'Publicado',price:0});
  await store.entity('products','p1',{status:'Borrador'});
  assert.deepEqual((await getDoc(doc(anon().firestore(),'publicEntities/products/items/p1'))).data(),{id:'p1',status:'Borrador'});
  assert.equal((await getDoc(doc(db,'cmsEntities/products/items/p1'))).data().name,'Propio');
  await store.entity('products','p1',{status:'Publicado'});
  assert.equal((await getDoc(doc(anon().firestore(),'publicEntities/products/items/p1'))).data().price,0);
  await store.remove('products','p1');
  assert.equal((await getDoc(doc(db,'cmsEntities/products/items/p1'))).exists(),false);
  assert.equal((await getDoc(doc(anon().firestore(),'publicEntities/products/items/p1'))).data().status,'Archivado');
 });
 test('CMS: Storage limita subida y borrado a la propietaria habilitada',async()=>{
  const path='fixtures/image.png';
  await assertSucceeds(uploadBytes(ref(own().storage(),path),new Uint8Array([1,2]),{contentType:'image/png'}));
  for(const ctx of [alien(),anon()]){
   await assertFails(uploadBytes(ref(ctx.storage(),'fixtures/other.png'),new Uint8Array([1]),{contentType:'image/png'}));
   await assertFails(deleteObject(ref(ctx.storage(),path)));
  }
  await assertSucceeds(getBytes(ref(anon().storage(),path)));
  await assertSucceeds(deleteObject(ref(own().storage(),path)));
 });
 test('CMS: solo la propietaria lee borradores y los archivos existentes conservan lectura pública',async()=>{
  const draft='cms-drafts/fixture/image.webp';
  const published='content-files/fixtures/image.webp';
  const bytes=new Uint8Array([1,2,3]);
  await env.withSecurityRulesDisabled(async ctx=>{
   await uploadBytes(ref(ctx.storage(),draft),bytes,{contentType:'image/webp'});
   await uploadBytes(ref(ctx.storage(),published),bytes,{contentType:'image/webp'});
  });
  await assertSucceeds(getBytes(ref(own().storage(),draft)));
  await assertFails(uploadBytes(ref(own().storage(),draft),bytes,{contentType:'image/webp'}));
  await assertFails(deleteObject(ref(own().storage(),draft)));
  for(const ctx of [anon(),alien()]){
   await assertFails(getBytes(ref(ctx.storage(),draft)));
   await assertSucceeds(getBytes(ref(ctx.storage(),published)));
  }
 });
 test('CMS: publicar una copia conserva el borrador privado y los enlaces compartidos',async()=>{
  const id='a3875580-e0d9-41cd-9139-123456789abc';
  const uid='cms-owner-fixture';
  const draft=`cms-drafts/${uid}/${id}`;
  const published=`content-files/cms-published/${id}`;
  const bytes=new Uint8Array([6,2,4]);
  await env.withSecurityRulesDisabled(ctx=>uploadBytes(ref(ctx.storage(),draft),bytes,{contentType:'image/webp'}));
  const ownerStorage=own().storage();
  const reader=anon().storage();
  const media=draftMedia({promote:async (path, key)=>{
   assert.equal(key,id);
   const file=await getBytes(ref(ownerStorage,path));
   await uploadBytes(ref(ownerStorage,published),file,{contentType:'image/webp'});
   return storageSDK.getDownloadURL(ref(ownerStorage,published));
  }});
  const db=own().firestore();
  const store=publicationStore(db,{doc,runTransaction,serverTimestamp:firestoreSDK.serverTimestamp});
  const item={id:'cms-promotion-fixture',status:'Borrador',imageUrl:`/__cms-draft__/${uid}/${id}`};
  await store.page('cms-promotion-fixture',{items:[await media.prepare(item)]});
  await assertFails(getBytes(ref(reader,draft)));
  await assert.rejects(getBytes(ref(reader,published)),{code:'storage/object-not-found'});
  const visible=await media.prepare({...item,status:'Activo'});
  await store.page('cms-promotion-fixture',{items:[visible],sharedImageUrl:visible.imageUrl});
  assert.deepEqual(new Uint8Array(await getBytes(ref(reader,visible.imageUrl))),bytes);
  await assertFails(getBytes(ref(reader,draft)));
  await store.page('cms-promotion-fixture',{items:[]});
  const result=await getDoc(doc(anon().firestore(),'publicContent/cms-promotion-fixture'));
  assert.equal(result.data().sharedImageUrl,visible.imageUrl);
  assert.deepEqual(new Uint8Array(await getBytes(ref(reader,visible.imageUrl))),bytes);
 });
 test('CMS: una cuenta revocada pierde escritura en Firestore y Storage',async()=>{
  await env.withSecurityRulesDisabled(ctx=>setDoc(doc(ctx.firestore(),access,owner),{enabled:false}));
  await assertFails(setDoc(doc(own().firestore(),'content/home'),{fixture:true}));
  await assertFails(uploadBytes(ref(own().storage(),'fixtures/revoked.png'),new Uint8Array([1]),{contentType:'image/png'}));
 });
}else{
 test('Hub A02: enlace emitido sobrevive a retirar acceso, revocar su token lo invalida sin borrar el archivo',async()=>{
  const path=`panel-private/${owner}/token-fixture`,bytes=new Uint8Array([1,2,3]);
  await uploadBytes(ref(own().storage(),path),bytes,{contentType:'image/png',customMetadata:{purpose:'hub-private'}});
  const address=new URL(await storageSDK.getDownloadURL(ref(own().storage(),path)));
  assert.equal(address.hostname,'127.0.0.1');assert.equal(address.port,process.env.FIREBASE_STORAGE_EMULATOR_HOST.split(':')[1]);
  assert.equal((await fetch(address)).status,200);
  await env.withSecurityRulesDisabled(ctx=>setDoc(doc(ctx.firestore(),access,owner),{enabled:false}));
  await assertFails(getBytes(ref(own().storage(),path)));
  assert.equal((await fetch(address)).status,200);
  const token=address.searchParams.get('token');assert.ok(token);
  const revoke=new URL(address);revoke.search='';revoke.searchParams.set('delete_token',token);
  const result=await fetch(revoke,{method:'POST',headers:{Authorization:'Bearer owner'}});assert.equal(result.status,200);
  assert.equal((await fetch(address)).status,403);
  await env.withSecurityRulesDisabled(ctx=>setDoc(doc(ctx.firestore(),access,owner),{enabled:true}));
  assert.deepEqual(new Uint8Array(await getBytes(ref(own().storage(),path))),bytes);
  assert.equal((await fetch(address)).status,403);
 });
 test('Hub A14: adaptador REST real une registro y recibo, conserva conflictos y no expone historial a clientes',async t=>{
  const originalFetch=globalThis.fetch,previousProvider=process.env.MARKETING_FIREBASE_PROVIDER;
  process.env.MARKETING_FIREBASE_PROVIDER='fixture-emulator';
  t.after(()=>{if(previousProvider===undefined)delete process.env.MARKETING_FIREBASE_PROVIDER;else process.env.MARKETING_FIREBASE_PROVIDER=previousProvider;});
  let fail=false,collision=false,collided=false;
  t.mock.method(globalThis,'fetch',async(url,options={})=>{
   const parsed=new URL(url);
   if(parsed.hostname==='sts.googleapis.com')return Response.json({access_token:'fixture-local',expires_in:3600});
   assert.equal(parsed.hostname,'firestore.googleapis.com');
   if(fail&&parsed.pathname.endsWith(':commit'))return new Response('',{status:503});
   if(collision&&!collided&&parsed.pathname.endsWith(':commit')){
    const entry=JSON.parse(options.body).writes[1].update.name.split('/').at(-1);
    await env.withSecurityRulesDisabled(ctx=>setDoc(doc(ctx.firestore(),'marketingHistory',entry),{record:JSON.stringify({fixture:'existing-receipt'})}));collided=true;
   }
   const address=`http://${process.env.FIRESTORE_EMULATOR_HOST}${parsed.pathname.replace('/projects/lifedecoart-hub/','/projects/demo-lda-hub/')}${parsed.search}`;
   return originalFetch(address,{...options,headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},...(options.body?{body:options.body.replaceAll('projects/lifedecoart-hub/','projects/demo-lda-hub/')}: {})});
  });
  const db=forIdentity('fixture-local-audit',{requestId:'fixture-request',action:'copy',actor:{kind:'owner',uid:owner}});
  await db.update('marketingTemplates/template',()=>({name:'Ficticia',version:1,email:'fixture@example.invalid'}));
  let logs;await env.withSecurityRulesDisabled(async ctx=>{logs=(await getDocs(collection(ctx.firestore(),'marketingHistory'))).docs.map(d=>({id:d.id,...JSON.parse(d.data().record)}));});
  assert.equal(logs.length,1);assert.equal(logs[0].actor.uid,owner);assert.equal(logs[0].recordVersion,1);
  assert.doesNotMatch(JSON.stringify(logs),/fixture@example/);
  await assertFails(getDoc(doc(own().firestore(),'marketingHistory',logs[0].id)));
  await assert.rejects(db.update('marketingHistory/'+logs[0].id,()=>({tampered:true})),/Ruta de escritura/);
  collision=true;await assert.rejects(db.update('marketingTemplates/template',old=>({...old,version:2})),/Concurrent marketing updates/);
  await env.withSecurityRulesDisabled(async ctx=>assert.equal(JSON.parse((await getDoc(doc(ctx.firestore(),'marketingTemplates/template'))).data().record).version,1));
  fail=true;await assert.rejects(db.update('marketingTemplates/template',old=>({...old,version:2})),/write failed/);
  await env.withSecurityRulesDisabled(async ctx=>{
   assert.equal(JSON.parse((await getDoc(doc(ctx.firestore(),'marketingTemplates/template'))).data().record).version,1);
   assert.equal((await getDocs(collection(ctx.firestore(),'marketingHistory'))).size,2);
  });
 });
 test('Hub A13: consultas REST por cursor y preparación reanudable con 6.001 trabajos',async t=>{
  const originalFetch=globalThis.fetch,previousProvider=process.env.MARKETING_FIREBASE_PROVIDER;
  process.env.MARKETING_FIREBASE_PROVIDER='fixture-emulator';
  t.after(()=>{if(previousProvider===undefined)delete process.env.MARKETING_FIREBASE_PROVIDER;else process.env.MARKETING_FIREBASE_PROVIDER=previousProvider;});
  t.mock.method(globalThis,'fetch',async(url,options={})=>{
   const parsed=new URL(url);if(parsed.hostname==='sts.googleapis.com')return Response.json({access_token:'fixture-local',expires_in:3600});
   assert.equal(parsed.hostname,'firestore.googleapis.com');
   return originalFetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}${parsed.pathname.replace('/projects/lifedecoart-hub/','/projects/demo-lda-hub/')}${parsed.search}`,{...options,headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},...(options.body?{body:options.body.replaceAll('projects/lifedecoart-hub/','projects/demo-lda-hub/')}: {})});
  });
  const db=forIdentity('fixture-local-index',{requestId:'fixture-index',action:'reindex',actor:{kind:'system'}});
  await assert.rejects(db.requireIndexes(),/Prepara/);
  await env.withSecurityRulesDisabled(ctx=>setDoc(doc(ctx.firestore(),'marketingSettings/query-index'),{record:JSON.stringify({schema:1,ready:true})}));
  await assert.rejects(db.requireIndexes(),/Prepara/); // La preparación anterior no certifica los campos nuevos.
  await env.withSecurityRulesDisabled(ctx=>setDoc(doc(ctx.firestore(),'marketingSequences/old'),{record:JSON.stringify({automationId:'flow',status:'done',version:3,deliveries:[]})}));
  let preparation;do{preparation=await reindexStep(db);}while(!preparation.done);
  await db.requireIndexes();assert.equal((await db.read('marketingSequences/old')).data.version,3);
  await env.withSecurityRulesDisabled(async ctx=>{
   for(let start=0;start<6001;start+=400){const batch=writeBatch(ctx.firestore());
    for(let i=start;i<Math.min(start+400,6001);i++){
     const id='done-'+String(i).padStart(5,'0'),data={automationId:'flow',status:'done',deliveries:[{stepId:'mail'}]};
     batch.set(doc(ctx.firestore(),'marketingSequences',id),{record:JSON.stringify(data),...Object.fromEntries(Object.entries(indexFields('marketingSequences/'+id,data)).map(([key,value])=>[key,value.stringValue]))});
    }await batch.commit();
   }
   const data={automationId:'flow',subscriberId:'contact',status:'queued',dueAt:'2026-11-26T11:00:00Z',deliveries:[]};
   await setDoc(doc(ctx.firestore(),'marketingSequences/queued'),{record:JSON.stringify(data),...Object.fromEntries(Object.entries(indexFields('marketingSequences/queued',data)).map(([key,value])=>[key,value.stringValue]))});
  });
  const api=automations(db,{configured:()=>false,send:()=>{throw Error('No se permite envío');}},'fixture-secret','https://fixture.invalid');
  let page='',sent=0;do{const result=await api.metrics('flow',page);sent+=result.sent;page=result.next;}while(page);
  assert.equal(sent,6001);
  const due=await db.queryPage('marketingSequences','automationDue',{min:'flow|queued|',max:'flow|queued|2026-11-26T12:00:00Z'},'',12);
  assert.deepEqual(due.rows.map(row=>row.id),['queued']);
  await env.withSecurityRulesDisabled(async ctx=>{
   for(const id of ['contact-1','contact-2']){const data={status:'active',welcome:{status:'sent'}};await setDoc(doc(ctx.firestore(),'marketingSubscribers',id),{record:JSON.stringify(data),...Object.fromEntries(Object.entries(indexFields('marketingSubscribers/'+id,data)).map(([key,value])=>[key,value.stringValue]))});}
  });
  const first=await db.queryPage('marketingSubscribers','__name__','','',1),second=await db.queryPage('marketingSubscribers','__name__','',first.next,1);
  assert.deepEqual([...first.rows,...second.rows].map(row=>row.id),['contact-1','contact-2']);assert.equal(second.next,'');
  await assert.rejects(db.queryPage('marketingSequences','automationKey','other',first.next),/Página/);
  const initialWelcome=await api.metrics('welcome');assert.equal(initialWelcome.next,'legacy:');
  const legacyWelcome=await api.metrics('welcome',initialWelcome.next);assert.equal(legacyWelcome.sent,2);assert.equal(legacyWelcome.next,'');
  await api.cancel('contact');assert.equal((await db.read('marketingSequences/queued')).data.status,'cancelled');
  assert.equal((await db.read('marketingSequences/done-06000')).data.status,'done');
  await env.withSecurityRulesDisabled(async ctx=>{
   const target=`panelData/${owner}/records`;
   await setDoc(doc(ctx.firestore(),target,'scan-client-a'),{kind:'clients',email:'fixture@example.invalid',dateOfBirth:'2000-11-27'});
   await setDoc(doc(ctx.firestore(),target,'scan-client-b'),{kind:'clients',email:'second@example.invalid'});
   await setDoc(doc(ctx.firestore(),target,'scan-invoice'),{kind:'invoices',clientId:'scan-client-a',status:'emitida',issuedAt:'2026-11-26T00:00:00Z',totalCents:125});
  });
  const target=`panelData/${owner}/records`;
  const clients=await db.nativePage(target,'kind','clients','',1),nextClient=await db.nativePage(target,'kind','clients',clients.next,1);
  assert.deepEqual([...clients.rows,...nextClient.rows].map(row=>row.id),['scan-client-a','scan-client-b']);assert.equal(nextClient.next,'');
  const invoices=await db.nativePage(target,'clientId','scan-client-a','',20);
  assert.equal(invoices.rows[0].totalCents,125);assert.equal((await db.nativeRead(target,'scan-client-a')).dateOfBirth,'2000-11-27');
  await assert.rejects(db.nativePage(`panelData/other/records`,'kind','clients',clients.next,1),/Página/);
  await assert.rejects(db.nativePage(target,'clientId','scan-client-a',clients.next,1),/Página/);
  await assert.rejects(db.nativePage(target,'kind','clients','',21),/Consulta/);
  await db.update('marketingSequences/internal-scan',()=>({kind:'domain-scan',status:'scan-queued',dueAt:'2026-11-26T00:00:00Z',flowId:'flow'}));
  const scans=await db.queryPage('marketingSequences','scanDue',{min:'queued|',max:'queued|2026-11-27T00:00:00Z'},'',10);
  assert.ok(scans.rows.some(row=>row.id==='internal-scan'));
  const afterScan=await api.metrics('flow');assert.equal(afterScan.sent,100); // No añade el barrido a los correos.
 });
 test('Hub A04: plan de recuperación de copia activa conserva bajas y entrega, y deja el motor sin envíos',async()=>{
  const snapshot=()=>({schema:1,owner,collections:Object.fromEntries(marketingCollections.map(name=>[name,[]]))});
  const backup=snapshot(),current=snapshot();
  backup.collections.marketingAutomations.push({id:'flow',data:{status:'active',ownerUid:owner,published:{trigger:'subscription',origins:['footer'],steps:[]}}});
  backup.collections.marketingSettings.push({id:'welcome',data:{enabled:true}});
  backup.collections.marketingSubscribers.push({id:'contact',data:{status:'active',email:'fixture@example.invalid',consents:{}}});
  current.collections.marketingSubscribers.push({id:'contact',data:{status:'cancelled',cancelledAt:'2026-11-25'}});
  for(const status of ['queued','sending','done'])backup.collections.marketingSequences.push({id:status,data:{automationId:'flow',subscriberId:'contact',status,deliveries:[{stepId:'mail'}],sequence:[]}});
  const plan=planMarketingRecovery(backup,current,{owner});
  await env.withSecurityRulesDisabled(async ctx=>{
   for(const [name,rows]of Object.entries(current.collections))for(const row of rows)await setDoc(doc(ctx.firestore(),name,row.id),{record:JSON.stringify(row.data)});
   for(const write of plan.writes)await setDoc(doc(ctx.firestore(),write.collection,write.id),{record:JSON.stringify(write.data)});
  });
  let mail=0,tasks=0;
  const db={read:async path=>{let data;await env.withSecurityRulesDisabled(async ctx=>{data=(await getDoc(doc(ctx.firestore(),path))).data();});return data?{data:JSON.parse(data.record)}:null;},
   list:async path=>{let rows;await env.withSecurityRulesDisabled(async ctx=>{rows=(await getDocs(collection(ctx.firestore(),path))).docs.map(d=>({id:d.id,data:JSON.parse(d.data().record)}));});return {rows,next:''};},
   update:()=>{throw Error('La copia recuperada no debe generar escrituras de envío');},nativeList:async()=>[]};
  const api=automations(db,{configured:()=>true,send:()=>{mail++;throw Error('No enviar');}},'fixture-secret','https://fixture.invalid',()=>new Date(),{configured:()=>true,schedule:()=>{tasks++;throw Error('No programar');}});
  await api.drain();assert.equal(mail,0);assert.equal(tasks,0);
  assert.equal((await db.read('marketingSubscribers/contact')).data.status,'cancelled');assert.equal((await db.read('marketingSequences/done')).data.deliveries.length,1);
 });
 test('Hub A04: importador REST aplica un plan completo en transacción, conserva baja y rechaza reejecutar el plan antiguo',async t=>{
  const originalFetch=globalThis.fetch,previousProvider=process.env.MARKETING_FIREBASE_PROVIDER;
  process.env.MARKETING_FIREBASE_PROVIDER='fixture-emulator';
  t.after(()=>{if(previousProvider===undefined)delete process.env.MARKETING_FIREBASE_PROVIDER;else process.env.MARKETING_FIREBASE_PROVIDER=previousProvider;});
  let commits=0;
  t.mock.method(globalThis,'fetch',async(url,options={})=>{
   const parsed=new URL(url);if(parsed.hostname==='sts.googleapis.com')return Response.json({access_token:'fixture-local',expires_in:3600});
   assert.equal(parsed.hostname,'firestore.googleapis.com');if(parsed.pathname.endsWith(':commit'))commits++;
   return originalFetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}${parsed.pathname.replace('/projects/lifedecoart-hub/','/projects/demo-lda-hub/')}${parsed.search}`,{...options,headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},...(options.body?{body:options.body.replaceAll('projects/lifedecoart-hub/','projects/demo-lda-hub/')}: {})});
  });
  const snapshot=()=>({schema:1,owner,collections:Object.fromEntries(marketingCollections.map(name=>[name,[]]))});
  const backup=snapshot(),current=snapshot();
  backup.collections.marketingAutomations.push({id:'restored-flow',data:{ownerUid:owner,status:'active',published:{trigger:'subscription',origins:['footer'],steps:[]}}});
  backup.collections.marketingSequences.push({id:'restored-job',data:{automationId:'restored-flow',subscriberId:'contact',status:'queued',deliveries:[]}});
  backup.collections.marketingSubscribers.push({id:'contact',data:{status:'active',email:'fixture@example.invalid'}});
  current.collections.marketingSubscribers.push({id:'contact',data:{status:'cancelled',cancelledAt:'2026-11-26'}});
  await env.withSecurityRulesDisabled(ctx=>setDoc(doc(ctx.firestore(),'marketingSubscribers/contact'),{record:JSON.stringify(current.collections.marketingSubscribers[0].data)}));
  const plan=planMarketingRecovery(backup,current,{owner});
  const db=forIdentity('fixture-local-recovery',{requestId:'fixture-recovery',actor:{kind:'owner',uid:owner}});
  const result=await db.importRecovery(backup,plan);assert.equal(commits,1);assert.equal(result.applied,2);
  assert.equal((await db.read('marketingAutomations/restored-flow')).data.status,'paused');
  assert.equal((await db.read('marketingSequences/restored-job')).data.status,'review');
  assert.equal((await db.read('marketingSubscribers/contact')).data.status,'cancelled');
  assert.equal((await db.read('marketingSettings/'+result.manifestId)).data.changes,2);
  await assert.rejects(db.importRecovery(backup,plan),/cambió/);assert.equal(commits,1);
  const unauth=forIdentity('fixture-local-recovery',{actor:{kind:'public'}});
  await assert.rejects(unauth.importRecovery(backup,plan),/propietaria/);assert.equal(commits,1);
 });
 test('Hub A04: frontera de 200 cambios se importa completa y 201 se rechaza sin escrituras',async t=>{
  const db=recoveryTransport(t),snapshot=()=>({schema:1,owner,collections:Object.fromEntries(marketingCollections.map(name=>[name,[]]))});
  const backup=snapshot(),current=snapshot();
  for(let i=0;i<200;i++)backup.collections.marketingSubscribers.push({id:'contact-'+String(i).padStart(3,'0'),data:{email:`fixture-${i}@example.invalid`,status:'active',consents:{},welcome:{status:'inactive'}}});
  const plan=planMarketingRecovery(backup,current,{owner});assert.equal(plan.writes.length,200);
  const result=await db.importRecovery(backup,plan);assert.equal(result.applied,200);
  await env.withSecurityRulesDisabled(async ctx=>{
   assert.equal((await getDocs(collection(ctx.firestore(),'marketingSubscribers'))).size,200);
   assert.equal((await getDocs(collection(ctx.firestore(),'marketingHistory'))).size,201);
  });
  const larger=snapshot();
  for(let i=0;i<201;i++)larger.collections.marketingSubscribers.push({id:'larger-'+i,data:{email:`larger-${i}@example.invalid`,status:'active',consents:{},welcome:{status:'inactive'}}});
  await assert.rejects(db.importRecovery(larger,planMarketingRecovery(larger,current,{owner})),/200 cambios/);
  assert.equal(await db.read('marketingSubscribers/larger-0'),null);
  assert.equal((await db.read('marketingSettings/'+result.manifestId)).data.changes,200);
 });
 test('Hub A04: precondición fallida en commit real no deja datos, recibos ni manifiesto parcial',async t=>{
  const db=recoveryTransport(t,body=>{body.writes.at(-1).currentDocument={updateTime:'2000-01-01T00:00:00Z'};});
  const snapshot=()=>({schema:1,owner,collections:Object.fromEntries(marketingCollections.map(name=>[name,[]]))});
  const backup=snapshot(),current=snapshot();backup.collections.marketingAutomations.push({id:'flow',data:{ownerUid:owner,status:'active'}});
  let manifestId;
  await assert.rejects(db.importRecovery(backup,planMarketingRecovery(backup,current,{owner})),error=>{manifestId=error.manifestId;return /no se confirmó/.test(error.message);});
  assert.equal(await db.read('marketingAutomations/flow'),null);assert.equal(await db.read('marketingSettings/'+manifestId),null);
  await env.withSecurityRulesDisabled(async ctx=>{assert.equal((await getDocs(collection(ctx.firestore(),'marketingHistory'))).size,0);});
 });
 test('Hub A05: puede crear/editar proveedor propio, no ajeno ni anónimo',async()=>{
  const path=`panelData/${owner}/records/supplier-fixture`;
  await assertSucceeds(certified([{id:'supplier-fixture',kind:'suppliers',name:'Proveedor ficticio'}]));
  await assertSucceeds(certified([{id:'supplier-fixture',kind:'suppliers',name:'Proveedor editado'}]));
  for(const ctx of [alien(),anon()]){
   await assertFails(getDoc(doc(ctx.firestore(),path)));
   await assertFails(setDoc(doc(ctx.firestore(),path),{id:'supplier-fixture',kind:'suppliers',name:'No autorizado'}));
  }
  await assertFails(setDoc(doc(own().firestore(),'panelData/other-fixture/records/s'),{id:'s',kind:'suppliers'}));
  await assertFails(deleteDoc(doc(own().firestore(),path)));
 });
 test('Hub A05: rechaza ID incongruente y tipo inexistente',async()=>{
  const db=own().firestore();
  await assertFails(setDoc(doc(db,`panelData/${owner}/records/test`),{id:'otro',kind:'suppliers'}));
  await assertFails(setDoc(doc(db,`panelData/${owner}/records/test`),{id:'test',kind:'unknown'}));
 });
 test('Hub A02: archivos propios habilitados; otros y sin sesión rechazados',async()=>{
  const path=`panel-private/${owner}/00000000-0000-4000-8000-000000000001`;
  await assertSucceeds(uploadBytes(ref(own().storage(),path),new Uint8Array([1,2]),{contentType:'image/png'}));
  await assertSucceeds(getBytes(ref(own().storage(),path)));
  for(const ctx of [alien(),anon()]){
   await assertFails(getBytes(ref(ctx.storage(),path)));
   await assertFails(uploadBytes(ref(ctx.storage(),path),new Uint8Array([1]),{contentType:'image/png'}));
  }
  await assertFails(uploadBytes(ref(own().storage(),'panel-private/other-fixture/file'),new Uint8Array([1]),{contentType:'image/png'}));
 });
 test('Hub A02: revocar panelAccess bloquea lectura y escritura de archivos',async()=>{
  const path=`panel-private/${owner}/00000000-0000-4000-8000-000000000001`;
  await assertSucceeds(uploadBytes(ref(own().storage(),path),new Uint8Array([1]),{contentType:'application/pdf'}));
  await env.withSecurityRulesDisabled(ctx=>setDoc(doc(ctx.firestore(),access,owner),{enabled:false}));
  await assertFails(getBytes(ref(own().storage(),path)));
  await assertFails(uploadBytes(ref(own().storage(),path),new Uint8Array([1]),{contentType:'application/pdf'}));
 });
 test('Hub A02: MIME no permitido y archivo de 15 MB se rechazan',async()=>{
  const storage=own().storage();const path=`panel-private/${owner}/bad-file`;
  await assertFails(uploadBytes(ref(storage,path),new Uint8Array([1]),{contentType:'text/html'}));
  await assertFails(uploadBytes(ref(storage,path),new Uint8Array(15*1024*1024),{contentType:'image/png'}));
 });
 test('Hub A01: tipos, nombre y campos de pagos se validan con recibo completo',async()=>{
  const payment={id:'pay',kind:'payments',name:'Pago ficticio',target:'invoice',type:'payment',direction:'income',amount:100,date:'2026-11-26',method:'Efectivo'};
  for(const patch of [{amount:-1},{amount:0},{amount:1.5},{amount:'100'},{amount:9007199254740992},{type:'unknown'},{direction:'unknown'},{target:''},{date:'invalid'},{extra:true}]){
   await assertFails(operation([{...payment,...patch}]));
  }
  // Even a well-shaped legacy payment is rejected; a real issued target and
  // the complete certified protocol are now mandatory.
  await assertFails(operation([payment]));
  const store=await realStore();await store.load();
  const client=(await store.commit({action:'save',kind:'clients',data:{name:'Ficticio'}})).result;
  const invoice=(await store.commit({action:'save',kind:'invoices',data:{name:'Ficticio',clientId:client,lines:[{description:'Ficticio',quantity:1,price:100}]}})).result;
  await store.commit({action:'issue',id:invoice});
  await assertSucceeds(store.commit({action:'payment',target:invoice,amount:1,date:'2026-11-27',method:'Efectivo'}));
  await assertFails(operation([{...payment,amount:200}]));
  await assertFails(operation([{id:'wrong-kind',kind:'invalid',name:'Prueba'}]));
  await assertFails(operation([{id:'wrong-name',kind:'clients',name:12}]));
 });
 test('Hub A01: inventario admite decimales y negativos; rechaza cero y tipos inválidos',async()=>{
  const movement={id:'movement',kind:'movements',name:'Movimiento ficticio',materialId:'material',sourceId:'',date:'2026-11-26',quantity:-0.25};
  await assertFails(operation([{...movement,quantity:0}]));
  await assertFails(operation([{...movement,quantity:'1'}]));
  await assertSucceeds(certified([movement]));
  await assertSucceeds(certified([{...movement,id:'movement-positive',quantity:0.5}]));
 });
 test('Hub A01: solo versión inicial 1 y avance exactamente de uno',async()=>{
  const r={id:'version-fixture',kind:'clients',name:'Prueba'};
  for(const version of [0,-1,2,1.5,'1'])await assertFails(operation([r],{version}));
  await assertSucceeds(certified([r]));
  for(const version of [1,0,3])await assertFails(operation([{...r,name:'Editado'}],{version}));
  await assertSucceeds(certified([{...r,name:'Editado'}]));
 });
 test('Hub A01: registro, metadatos e historial son inseparables y el actor no se suplanta',async()=>{
  const r={id:'receipt-fixture',kind:'clients',name:'Prueba'};
  await assertFails(operation([r],{omitHistory:true}));
  await assertFails(operation([r],{omitMeta:true}));
  await assertFails(operation([r],{actor:'other-fixture'}));
  await assertFails(operation([r],{afterOverride:{[r.id]:{...r,name:'Falso'}}}));
  await assertSucceeds(certified([r]));
  await assertFails(operation([{...r,name:'Editado'}],{beforeOverride:{}}));
  await assertFails(setDoc(doc(own().firestore(),`panelData/${owner}/history/orphan`),{id:'orphan',version:2}));
  await assertFails(setDoc(doc(own().firestore(),`panelData/${owner}/records/standalone`),{id:'standalone',kind:'clients',name:'Sin operación'}));
 });
 test('Hub A01: una recuperación de 400 registros conserva su capacidad atómica',async()=>{
  const records=Array.from({length:400},(_,i)=>({id:`recovered-${i}`,kind:'clients',name:`Ficticio ${i}`}));
  await assertSucceeds(certified(records));
  assert.equal(financial.committedValue((await getDoc(doc(own().firestore(),`panelData/${owner}/records/recovered-399`))).data(),1).name,'Ficticio 399');
 });
 test('Hub A01: recibo de reintento valida huella y resultado; cuentas ajenas no pueden consultarlo',async()=>{
  const record={id:'retry-record',kind:'clients',name:'Ficticio'};
  for(const receiptPatch of [{intent:'invalid'},{intent:12},{result:'not-written'},{result:{}},{intent:'A'.repeat(64)}])await assertFails(operation([record],{receiptPatch}));
  await assertSucceeds(certified([record],{receiptPatch:{intent:'a'.repeat(64),result:record.id}}));
  const logs=(await getDocs(collection(own().firestore(),`panelData/${owner}/history`))).docs;
  assert.equal(logs.length,1);
  for(const ctx of [alien(),anon()])await assertFails(getDoc(doc(ctx.firestore(),`panelData/${owner}/history/${logs[0].id}`)));
  assert.equal((await getDoc(doc(own().firestore(),`panelData/${owner}/meta/state`))).data().version,1);
 });
 test('Hub A01: adaptador real recupera respuesta perdida después de recargar sin duplicar registro, pago ni recibo',async()=>{
  const savedSession=new Map(),first=await realStore({savedSession,loseResponse:true});await first.load();
  const cmd={action:'finance-entry',data:{name:'Ingreso ficticio',category:'Prueba',direction:'income',amount:10,date:'2026-11-27',method:'Efectivo'}};
  await assert.rejects(first.commit(cmd),/LOST_COMMIT_RESPONSE/);assert.equal(savedSession.size,1);
  const reloaded=await realStore({savedSession});await reloaded.load();const repeated=await reloaded.commit(cmd);
  assert.equal(repeated.replayed,true);assert.equal(repeated.state.version,1);assert.equal(savedSession.size,0);
  assert.equal(Object.values(repeated.state.records).filter(r=>r.kind==='payments').length,1);assert.equal((await reloaded.history()).length,1);
  const deliberate=await reloaded.commit(cmd);assert.equal(deliberate.state.version,2);assert.notEqual(deliberate.result,repeated.result);
 });
 test('Hub A01: Marketing solo lee valores confirmados mientras se prepara un cambio de cliente',async t=>{
  const store=await realStore();await store.load();const run=async cmd=>(await store.commit(cmd)).result;
  const clientA=await run({action:'save',kind:'clients',data:{name:'Ficticio A'}}),clientB=await run({action:'save',kind:'clients',data:{name:'Ficticio B'}});
  const invoice=await run({action:'save',kind:'invoices',data:{name:'Factura original',clientId:clientA,lines:[{description:'Pieza',quantity:1,price:100}]}});
  const source=structuredClone(await store.load()),out=domain.applyCommand(source,{action:'save',kind:'invoices',id:invoice,data:{clientId:clientB,name:'Cambio pendiente'}},{id:'pending-client-change',at:'2026-11-27T12:00:00Z'});
  out.history={...out.history,actor:{uid:owner,email:''},version:out.state.version,intent:'a'.repeat(64),result:out.result};
  let interrupted=false;
  const actual=own().firestore(),writer=financial.financialWriter({db:actual,uid:owner,doc,getDoc,runTransaction:async(database,fn)=>{
   let stop=false;const result=await runTransaction(database,tx=>fn({get:r=>tx.get(r),delete:r=>tx.delete(r),set:(r,d)=>{if(!interrupted&&r.path.endsWith('/progress/state')&&d.phase==='records'&&d.records===1)stop=true;tx.set(r,d);}}));
   if(stop){interrupted=true;throw Error('PREPARATION_INTERRUPTED');}return result;
  }});
  await assert.rejects(writer.persist(source,out.state,out.history),/PREPARATION_INTERRUPTED/);
  const backend=recoveryTransport(t),collection=`panelData/${owner}/records`;
  assert.equal((await backend.nativeRead(collection,invoice)).clientId,clientA);
  assert.deepEqual((await backend.nativePage(collection,'clientId',clientA,'',20)).rows.map(r=>r.id),[invoice]);
  assert.equal((await backend.nativePage(collection,'clientId',clientB,'',20)).rows.length,0);
  await writer.finish(out.history.id);
  assert.equal((await backend.nativePage(collection,'clientId',clientA,'',20)).rows.length,0);
  assert.deepEqual((await backend.nativePage(collection,'clientId',clientB,'',20)).rows.map(r=>r.id),[invoice]);
 });
 test('Hub A01: recuperación real de 400 registros mixtos conserva saldos, números, vínculos y adjunto',async()=>{
  const {state:source,ids}=mixedFinancialState(),ledger=buildFinancialLedger(source),bytes=new Uint8Array([37,80,68,70,45,49,46,52,10]);
  const oldPath=`panel-private/${owner}/fixture-source`;
  Object.assign(source.records[ids.resource],{path:oldPath,fileName:'ficticio.pdf',mime:'application/pdf',size:bytes.length});
  const backup={format:'life-deco-art-panel',schema:1,owner,state:source,files:[{resourceId:ids.resource,path:oldPath,fileName:'ficticio.pdf',data:'data:application/pdf;base64,'+Buffer.from(bytes).toString('base64')}]};
  const store=await realStore({backupFetch:url=>{assert.match(String(url),/^data:/);return fetch(url);}});await store.load();
  // The last invalid row rejects the whole batch, including its receipt/head.
  const rows=Object.values(source.records),last=rows.at(-1);
  await assertFails(operation([...rows.slice(0,-1),{...last,kind:'invalid'}]));
  assert.equal((await getDocs(collection(own().firestore(),`panelData/${owner}/records`))).size,0);
  assert.equal((await getDocs(collection(own().firestore(),`panelData/${owner}/history`))).size,0);
  assert.equal((await getDoc(doc(own().firestore(),`panelData/${owner}/meta/state`))).exists(),false);
  const result=await store.restoreBackup(backup),actual=await store.load(),next=buildFinancialLedger(actual);
  assert.equal(result.count,400);assert.equal(next.recordCount,400);assert.deepEqual(actual.counters,source.counters);
  for(const key of ['groups','links','paymentBalances','legacyExpenses'])assert.deepEqual(next[key],ledger[key]);
  for(const r of Object.values(source.records))if(['orders','invoices','purchases'].includes(r.kind))assert.equal(actual.records[r.id].number,r.number);
  assert.equal(next.groups[ids.old].effectivePaidCents,6500);assert.equal(next.groups[ids.replacement].effectivePaidCents,1500);
  // Same-date entries have no contractual tie-breaker; Firestore reads by ID.
  // Compare every field and amount independently of insertion order.
  const cash=s=>{const value=domain.cashflow(s);return {...value,entries:value.entries.sort((a,b)=>a.id.localeCompare(b.id))};};
  assert.deepEqual(cash(actual),cash(source));assert.equal(domain.stock(actual,ids.material),domain.stock(source,ids.material));
  assert.deepEqual(actual.records[ids.account].charges,source.records[ids.account].charges);
  const file=actual.records[ids.resource];assert.notEqual(file.path,oldPath);
  assert.deepEqual(new Uint8Array(await getBytes(ref(own().storage(),file.path))),bytes);
  assert.equal((await store.history()).length,1);assert.equal(actual.version,1);
  const repeat=await store.restoreBackup(backup);assert.equal(repeat.count,0);assert.equal((await store.load()).version,1);
  // This preserves the existing contract; it does not certify staged schema-2
  // generations or prove financial authorization by the candidate Rules.
 });
 test('Hub: el adaptador real completa ventas, pagos, compras y recuperación con las reglas nuevas',async()=>{
  const store=await realStore();await store.load();
  await assert.rejects(store.commit({action:'save',kind:'clients',data:{name:'No persistir',notes:undefined}}),/undefined/);
  const run=async cmd=>(await store.commit(cmd)).result;
  const client=await run({action:'save',kind:'clients',data:{name:'Cliente ficticio'}});
  const quote=await run({action:'save',kind:'quotes',data:{name:'Encargo ficticio',clientId:client,date:'2026-11-26',lines:[{description:'Pieza',quantity:2,price:100}],discount:0,shipping:0}});
  await run({action:'issue',id:quote});await run({action:'approve',id:quote});
  const order=await run({action:'convert',id:quote,kind:'orders'});
  const invoice=await run({action:'convert',id:quote,kind:'invoices'});
  const converted=await store.load();assert.equal(converted.records[order].stage,'pendiente');assert.equal(Object.hasOwn(converted.records[invoice],'stage'),false);
  await run({action:'issue',id:invoice});
  const payment=await run({action:'payment',target:invoice,amount:50,date:'2026-11-26',method:'Efectivo'});
  await run({action:'payment',target:invoice,type:'refund',originalId:payment,amount:20,reason:'Ajuste ficticio',date:'2026-11-26'});
  const material=await run({action:'save',kind:'materials',data:{name:'Material ficticio',packageUnits:20,packageCost:100,track:true}});
  const purchase=await run({action:'save',kind:'purchases',data:{name:'Compra ficticia',materialId:material,quantity:20,total:100,date:'2026-11-26'}});
  await run({action:'purchase',id:purchase});
  await run({action:'payment',target:purchase,amount:100,date:'2026-11-26',method:'Efectivo'});
  await run({action:'finance-entry',data:{name:'Ingreso ficticio',direction:'income',category:'Prueba',amount:10,date:'2026-11-26',method:'Efectivo'}});
  await run({action:'admin-settings',group:'business',data:{name:'Negocio ficticio'}});
  const state=await store.load();assert.equal(domain.paid(state,invoice),3000);assert.equal(domain.stock(state,material),20);
  const restored=await store.restoreBackup({format:'life-deco-art-panel',schema:1,owner,state:{...domain.emptyState(),records:{recovered:{id:'recovered',kind:'clients',name:'Recuperado ficticio'}}},files:[]});
  assert.equal(restored.count,1);assert.equal(restored.state.records.recovered.name,'Recuperado ficticio');
  assert.ok((await store.history()).every(log=>log.actor.uid===owner&&Number.isInteger(log.version)));
 });
 test('Hub A04: copia y recuperación aislada conservan documentos, adjunto, bajas y entregas sin reencolar',async()=>{
  const marketing={
   marketingSubscribers:[{id:'cancelled-fixture',data:{email:'ficticio@example.invalid',status:'cancelled',consents:{footer:{source:'footer',acceptedAt:'2026-11-01T12:00:00Z'}},cancelledAt:'2026-11-02T12:00:00Z',welcome:{status:'sent'}}}],
   marketingSettings:[{id:'welcome',data:{enabled:false,draft:{subject:'Ficticio'}}}],
   marketingTemplates:[{id:'template-fixture',data:{name:'Plantilla ficticia',subject:'Ficticio'}}],
   marketingAutomations:[{id:'flow-fixture',data:{ownerUid:owner,status:'paused',version:3,draft:{name:'Flujo ficticio',steps:[]}}}],
   marketingSequences:[{id:'sent-fixture',data:{automationId:'flow-fixture',subscriberId:'cancelled-fixture',status:'done',deliveries:[{stepId:'mail',sentAt:'2026-11-01T12:00:00Z',messageId:'fixture-message'}]}}],
   marketingRate:[{id:'rate-fixture',data:{count:1,expiresAt:'2026-11-02T12:00:00Z'}}],
   marketingHistory:[{id:'audit-fixture',data:{action:'flow-pause',actor:{kind:'owner',uid:owner},target:'marketingAutomations/flow-fixture'}}],
  };
  await env.withSecurityRulesDisabled(async ctx=>{for(const [name,rows]of Object.entries(marketing))for(const row of rows)await setDoc(doc(ctx.firestore(),name,row.id),{record:JSON.stringify(row.data)});});
  let requests=0;
  const store=await realStore({backupFetch:async url=>{
   if(String(url).startsWith('data:'))return fetch(url); // URI local; nunca HTTP externo.
   const query=new URL(url,'https://fixture.invalid');assert.equal(query.pathname,'/api/marketing');assert.equal(query.searchParams.get('action'),'backup');
   const name=query.searchParams.get('collection');assert.ok(Object.hasOwn(marketing,name));requests++;
   let rows;await env.withSecurityRulesDisabled(async ctx=>{rows=(await getDocs(collection(ctx.firestore(),name))).docs.map(d=>({id:d.id,data:JSON.parse(d.data().record)}));});
   return Response.json({collection:name,next:'',rows});
  }});
  await store.load();const run=async cmd=>(await store.commit(cmd)).result;
  const client=await run({action:'save',kind:'clients',data:{name:'Cliente ficticio'}});
  const quote=await run({action:'save',kind:'quotes',data:{name:'Encargo ficticio',clientId:client,lines:[{description:'Pieza',quantity:1,price:100}]}});
  await run({action:'issue',id:quote});await run({action:'approve',id:quote});
  const invoice=await run({action:'convert',id:quote,kind:'invoices'});await run({action:'issue',id:invoice});
  await run({action:'payment',target:invoice,amount:40,date:'2026-11-26',method:'Efectivo'});
  const bytes=new Uint8Array([137,80,78,71,1,2,3]);
  const attachment=await store.upload(new File([bytes],'ficticio.png',{type:'image/png'}));
  const resource=await run({action:'save',kind:'resources',data:{...attachment,name:'Adjunto ficticio'}});
  await run({action:'attach',id:invoice,resourceId:resource});
  const backup=structuredClone(await store.exportBackup(true));
  assert.equal(requests,7);assert.deepEqual(backup.marketing.collections,marketing);assert.ok(backup.history.length>0);
  // Pérdida simulada: solo en demo local. El acceso se reconstruye aparte de la copia.
  await env.clearFirestore();await env.clearStorage();
  await env.withSecurityRulesDisabled(async ctx=>{await setDoc(doc(ctx.firestore(),access,owner),{enabled:true});await setDoc(doc(ctx.firestore(),`panelData/${owner}/migration/checkpoint`),{sourceVersion:0,recordIds:[],digest:'0'.repeat(64)});});
  const result=await store.restoreBackup(backup),state=await store.load();
  assert.equal(result.count,Object.keys(backup.state.records).length);
  assert.equal(domain.paid(state,invoice),4000);assert.equal(domain.balance(state,state.records[invoice]),6000);
  assert.deepEqual(state.counters,backup.state.counters);assert.deepEqual(state.records[invoice],backup.state.records[invoice]);
  assert.notEqual(state.records[resource].path,attachment.path);
  assert.deepEqual(new Uint8Array(await getBytes(ref(own().storage(),state.records[resource].path))),bytes);
  const receipt=await store.history();assert.equal(receipt.length,1);assert.equal(receipt[0].action,'restore-missing');
  // Ensayo administrativo, separado de restoreBackup: sin motor de Marketing ni tareas.
  await env.withSecurityRulesDisabled(async ctx=>{
   for(const [name,rows]of Object.entries(backup.marketing.collections))for(const row of rows)await setDoc(doc(ctx.firestore(),name,row.id),{record:JSON.stringify(row.data)});
   for(const [name,rows]of Object.entries(marketing))assert.deepEqual((await getDocs(collection(ctx.firestore(),name))).docs.map(d=>({id:d.id,data:JSON.parse(d.data().record)})),rows);
  });
  assert.equal(requests,7); // Recuperar no volvió a llamar a ninguna API.
 });
 test('Hub: metadatos anteriores sin operationId admiten el cliente compatible y el pago manual',async()=>{
  const seed=domain.emptyState();delete seed.records;seed.version=7;
  await env.withSecurityRulesDisabled(async ctx=>{await setDoc(doc(ctx.firestore(),`panelData/${owner}/meta/state`),seed);await setDoc(doc(ctx.firestore(),`panelData/${owner}/migration/checkpoint`),{sourceVersion:7,recordIds:[],digest:'0'.repeat(64)});});
  const store=await realStore();await store.load();const run=async cmd=>(await store.commit(cmd)).result;
  const client=await run({action:'save',kind:'clients',data:{name:'Cliente ficticio'}});
  const invoice=await run({action:'save',kind:'invoices',data:{name:'Factura manual ficticia',clientId:client,date:'2026-11-26',lines:[{description:'Pieza',quantity:1,price:100}]}});
  await run({action:'issue',id:invoice});await run({action:'payment',target:invoice,amount:50,date:'2026-11-26',method:'Efectivo'});
  const state=await store.load();assert.equal(domain.paid(state,invoice),5000);assert.equal(state.version,11);
 });
 test('Hub: compra e ingreso reales y recuperación aditiva usan el nuevo recibo',async()=>{
  const store=await realStore();await store.load();const run=async cmd=>(await store.commit(cmd)).result;
  const material=await run({action:'save',kind:'materials',data:{name:'Material ficticio',packageUnits:20,packageCost:100,track:true}});
  const purchase=await run({action:'save',kind:'purchases',data:{name:'Compra ficticia',materialId:material,quantity:20,total:100,date:'2026-11-26'}});
  await run({action:'purchase',id:purchase});await run({action:'payment',target:purchase,amount:100,date:'2026-11-26',method:'Efectivo'});
  await run({action:'finance-entry',data:{name:'Ingreso ficticio',direction:'income',category:'Prueba',amount:10,date:'2026-11-26',method:'Efectivo'}});
  await run({action:'admin-settings',group:'business',data:{name:'Negocio ficticio'}});
  const state=await store.load();assert.equal(domain.stock(state,material),20);assert.equal(domain.paid(state,purchase),10000);
  const restored=await store.restoreBackup({format:'life-deco-art-panel',schema:1,owner,state:{...domain.emptyState(),records:{recovered:{id:'recovered',kind:'clients',name:'Recuperado ficticio'}}},files:[]});
  assert.equal(restored.count,1);assert.equal(restored.state.records.recovered.name,'Recuperado ficticio');
 });
}
