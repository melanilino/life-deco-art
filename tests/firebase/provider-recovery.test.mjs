import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {initializeApp,deleteApp} from 'firebase/app';
import {getAuth,connectAuthEmulator,signInWithEmailAndPassword,signOut} from 'firebase/auth';
import {getFirestore,connectFirestoreEmulator,doc,getDoc,getDocs,collection,runTransaction} from 'firebase/firestore';
import {getStorage,connectStorageEmulator,ref,uploadBytes,getBytes,getMetadata} from 'firebase/storage';
import {applyCommand,emptyState,paid,balance} from '../../panel/domain.mjs';
import {collections} from '../../marketing/backup.cjs';
import {financialWriter,committedValue} from '../../panel/financial-contract.mjs';
import {createHash} from 'node:crypto';

// Mismo UID que exige la regla de Storage; la cuenta se crea solo en el proyecto demo.
const project='demo-lda-recovery',owner='HYMvz06CtsTK1ny44VJRNfLXV0K2';
const phase=process.env.LDA_RECOVERY_PHASE;
if(!['seed','verify'].includes(phase))throw Error('Ejecutar solo mediante recovery-run.mjs.');
for(const key of ['FIREBASE_AUTH_EMULATOR_HOST','FIRESTORE_EMULATOR_HOST','FIREBASE_STORAGE_EMULATOR_HOST'])
 if(!/^127\.0\.0\.1:\d+$/.test(process.env[key]||''))throw Error('Falta un emulador local obligatorio.');
const authBase=`http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com/v1`;
const dbBase=`http://${process.env.FIRESTORE_EMULATOR_HOST}/v1/projects/${project}/databases/(default)/documents`;
// Credencial sintética exclusiva del emulador, nunca una cuenta o contraseña real.
const password='Synthetic-Emulator-Only-47!';
const apps=[];
function client(name){
 const app=initializeApp({apiKey:'fixture-local-key',projectId:project,storageBucket:`${project}.appspot.com`},name);apps.push(app);
 const auth=getAuth(app);connectAuthEmulator(auth,`http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}`,{disableWarnings:true});
 const db=getFirestore(app),[dbHost,dbPort]=process.env.FIRESTORE_EMULATOR_HOST.split(':');connectFirestoreEmulator(db,dbHost,Number(dbPort));
 const storage=getStorage(app),[fileHost,filePort]=process.env.FIREBASE_STORAGE_EMULATOR_HOST.split(':');connectStorageEmulator(storage,fileHost,Number(filePort));
 return {auth,db,storage};
}
after(async()=>{await Promise.all(apps.map(deleteApp));});
const native=value=>value===null?{nullValue:null}:Array.isArray(value)?{arrayValue:{values:value.map(native)}}:
 typeof value==='object'?{mapValue:{fields:Object.fromEntries(Object.entries(value).map(([key,item])=>[key,native(item)]))}}:
 typeof value==='boolean'?{booleanValue:value}:typeof value==='number'?(Number.isInteger(value)?{integerValue:String(value)}:{doubleValue:value}):{stringValue:value};
async function admin(path,data){
 const response=await fetch(dbBase+'/'+path,{method:'PATCH',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:JSON.stringify({fields:Object.fromEntries(Object.entries(data).map(([key,value])=>[key,native(value)]))})});
 assert.equal(response.ok,true,'Escritura ficticia solo en Firestore local');
}
const names=['owner','other','disabled'];
const email=name=>`${name}.recovery@example.invalid`;
const filePath=id=>`panel-private/${owner}/${id}`;
const bytes={referenced:new Uint8Array([1,2,3,4]),orphan:new Uint8Array([5,6,7,8,9])};
const base=`panelData/${owner}`;
const writer=own=>financialWriter({db:own.db,uid:owner,doc,getDoc,runTransaction});
async function load(own){
 const head=(await getDoc(doc(own.db,base,'meta','state'))).data()||emptyState();
 const records=await getDocs(collection(own.db,base,'records'));
 return {...emptyState(),version:head.version,counters:head.counters,settings:head.settings,records:Object.fromEntries(records.docs.map(d=>[d.id,committedValue(d.data(),head.version)]).filter(([,r])=>r))};
}
function change(state,id,cmd){
 const out=applyCommand(state,cmd,{id,at:'2026-11-27T12:00:00Z'});
 out.history={...out.history,version:out.state.version,actor:{uid:owner,email:email('owner')},intent:createHash('sha256').update(JSON.stringify(cmd)).digest('hex'),result:out.result};return out;
}

if(phase==='seed')test('A04 proveedor local: prepara acceso, finanzas, Marketing y archivos referenciado y huérfano',async()=>{
 const response=await fetch(`${authBase}/projects/${project}/accounts:batchCreate`,{method:'POST',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:JSON.stringify({users:names.map(name=>({localId:name==='owner'?owner:`recovery-${name}-fixture`,email:email(name),rawPassword:password,disabled:name==='disabled'}))})});
 assert.equal(response.ok,true);assert.equal(((await response.json()).error||[]).length,0);
 await admin('panelAccess/'+owner,{enabled:true});
 await admin(`${base}/migration/checkpoint`,{sourceVersion:0,recordIds:[],digest:'0'.repeat(64)});
 const own=client('seed');await signInWithEmailAndPassword(own.auth,email('owner'),password);
 assert.equal(own.auth.currentUser.uid,owner);
 let state=emptyState();
 const run=async(id,cmd)=>{const out=change(state,id,cmd);await writer(own).persist(state,out.state,out.history);state=await load(own);return out.result;};
 const person=await run('client',{action:'save',kind:'clients',data:{name:'Cliente ficticio de recuperación'}});
 const quote=await run('quote',{action:'save',kind:'quotes',data:{name:'Cotización ficticia',clientId:person,date:'2026-11-27',lines:[{description:'Ficticio',quantity:1,price:100}],discount:0,shipping:0}});
 await run('issue-quote',{action:'issue',id:quote});await run('approve',{action:'approve',id:quote});
 const invoice=await run('invoice',{action:'convert',id:quote,kind:'invoices'});await run('issue-invoice',{action:'issue',id:invoice});
 await run('payment',{action:'payment',target:invoice,amount:25,date:'2026-11-27',method:'Ficticio'});
 await run('resource',{action:'save',kind:'resources',data:{name:'Archivo ficticio',path:filePath('referenced')}});
 const marketing={marketingSubscribers:{status:'cancelled',email:'contact.recovery@example.invalid',consents:{},welcome:{status:'sent'},cancelledAt:'2026-11-27'},
  marketingSettings:{enabled:false},marketingTemplates:{name:'Plantilla ficticia'},marketingAutomations:{status:'paused',ownerUid:owner},
  marketingSequences:{status:'done',deliveries:[{stepId:'fixture',messageId:'fixture-delivery'}]},marketingRate:{count:1},marketingHistory:{action:'fixture',target:'fixture'}};
 for(const collection of collections)await admin(`${collection}/fixture`,{record:JSON.stringify(marketing[collection])});
 for(const [id,data]of Object.entries(bytes))await uploadBytes(ref(own.storage,filePath(id)),data,{contentType:'application/pdf',customMetadata:{purpose:'hub-private',originalName:`${id}-fixture.pdf`}});
 assert.equal(paid(state,invoice),2500);assert.equal(balance(state,state.records[invoice]),7500);
 await signOut(own.auth);
});

if(phase==='verify'){
 test('A04 proveedor local: restaura el mismo UID, numeración, saldos, historial y las siete colecciones',async()=>{
  const own=client('restored-owner');await signInWithEmailAndPassword(own.auth,email('owner'),password);assert.equal(own.auth.currentUser.uid,owner);
  const meta=(await getDoc(doc(own.db,`panelData/${owner}/meta/state`))).data();assert.equal(meta.counters.invoices,1);assert.equal(meta.counters.quotes,1);
  assert.equal(meta.financialContract,2);assert.equal(meta.pendingId,'');assert.equal(meta.version,8);
  const state=await load(own);assert.equal(paid(state,'invoice'),2500);assert.equal(balance(state,state.records.invoice),7500);
  const group=committedValue((await getDoc(doc(own.db,base,'financeGroups','invoice'))).data(),meta.version);
  assert.equal(group.totalCents,10000);assert.equal(group.paidCents,2500);
  assert.equal((await getDocs(collection(own.db,base,'financialNumbers'))).size,2);
  assert.equal((await getDoc(doc(own.db,base,'financeOperations','payment','progress','state'))).data().phase,'ready');
  assert.equal((await getDoc(doc(own.db,`panelData/${owner}/history/payment`))).data().actor.uid,owner);
  for(const collection of collections){const response=await fetch(`${dbBase}/${collection}/fixture`,{headers:{Authorization:'Bearer owner'}});assert.equal(response.ok,true,collection);
   const data=JSON.parse((await response.json()).fields.record.stringValue);
   if(collection==='marketingSubscribers')assert.equal(data.status,'cancelled');
   if(collection==='marketingAutomations')assert.equal(data.status,'paused');
   if(collection==='marketingSettings')assert.equal(data.enabled,false);
   if(collection==='marketingSequences')assert.equal(data.deliveries.length,1);
  }
 });
 test('A04 proveedor local: restaura bytes y metadatos incluso del objeto que la copia del Hub no referencia',async()=>{
  const own=client('restored-files');await signInWithEmailAndPassword(own.auth,email('owner'),password);
  const resource=(await load(own)).records.resource;assert.equal(resource.path,filePath('referenced'));
  for(const [id,expected]of Object.entries(bytes)){
   assert.deepEqual(new Uint8Array(await getBytes(ref(own.storage,filePath(id)))),expected);
   const metadata=await getMetadata(ref(own.storage,filePath(id)));assert.equal(metadata.contentType,'application/pdf');assert.equal(metadata.customMetadata.purpose,'hub-private');assert.equal(metadata.customMetadata.originalName,`${id}-fixture.pdf`);
  }
 });
 test('A04 proveedor local: después de importar admite otro cobro y conserva límites y reintentos',async()=>{
  const own=client('restored-write');await signInWithEmailAndPassword(own.auth,email('owner'),password);
  const before=await load(own),out=change(before,'post-restore-payment',{action:'payment',target:'invoice',amount:10,date:'2026-11-27',method:'Ficticio'});
  await writer(own).persist(before,out.state,out.history);
  const repeated=await writer(own).persist(before,out.state,out.history);assert.equal(repeated.replayed,true);
  const state=await load(own);assert.equal(state.version,9);assert.equal(paid(state,'invoice'),3500);assert.equal(balance(state,state.records.invoice),6500);
  assert.equal((await getDocs(collection(own.db,base,'history'))).size,9);
  assert.throws(()=>change(state,'invalid-refund',{action:'payment',target:'invoice',type:'refund',originalId:'payment',amount:26,date:'2026-11-27',reason:'Ficticio'}));
  assert.equal((await load(own)).version,9);
 });
 test('A04 proveedor local: la cuenta ajena, anónima y deshabilitada siguen bloqueadas después de importar',async()=>{
  const other=client('restored-other');await signInWithEmailAndPassword(other.auth,email('other'),password);
  const anon=client('restored-anonymous');
  for(const actor of [other,anon]){
   await assert.rejects(getDoc(doc(actor.db,`panelData/${owner}/records/invoice`)),error=>error.code==='permission-denied');
   await assert.rejects(getBytes(ref(actor.storage,filePath('referenced'))),error=>error.code==='storage/unauthorized');
  }
  const disabled=client('restored-disabled');await assert.rejects(signInWithEmailAndPassword(disabled.auth,email('disabled'),password),error=>error.code==='auth/user-disabled');
 });
}
