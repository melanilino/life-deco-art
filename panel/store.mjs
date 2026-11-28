import {initializeApp,getApps} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,setPersistence,browserSessionPersistence,signInWithEmailAndPassword,signOut,onAuthStateChanged,sendPasswordResetEmail} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,doc,collection,getDoc,getDocs,runTransaction} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import {getStorage,ref,uploadBytes,getBlob,getDownloadURL} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js';
import {emptyState,applyCommand} from './domain.mjs';
import {planRecovery,assertRecoverySize} from './recovery.mjs';
import {financialWriter,committedValue} from './financial-contract.mjs';
import {firebaseConfig} from './firebase-config.mjs';

// Las vistas previas usan el almacén ficticio; nunca la base real del Hub.
if(typeof location!=='undefined'&&(location.protocol!=='https:'||!['lifedecoart.com','www.lifedecoart.com'].includes(location.hostname)))throw Error('Este entorno no puede conectarse a los datos reales del Hub. Utiliza las pruebas locales con datos ficticios.');
const app=getApps().find(app=>app.name==='life-deco-art-hub')||initializeApp(firebaseConfig,'life-deco-art-hub'),db=getFirestore(app),auth=getAuth(app),storage=getStorage(app);
// También migra la sesión persistente anterior antes de observar o iniciar sesión.
await setPersistence(auth,browserSessionPersistence);
let user=null,current=null,session=0;
const pendingIntents=new Map();
export const observeAuth=callback=>onAuthStateChanged(auth,u=>{session++;pendingIntents.clear();user=u;current=null;callback(u);});
export const login=(email,password)=>signInWithEmailAndPassword(auth,email,password);
export const logout=()=>{session++;pendingIntents.clear();user=null;current=null;return signOut(auth);};
export const resetPassword=email=>sendPasswordResetEmail(auth,email);
function root(){if(!user)throw Error('Inicia sesión para continuar.');return `panelData/${user.uid}`;}
function writer(active=session,owner=user?.uid){
 return financialWriter({db,doc,getDoc,runTransaction,uid:owner,checkSession:()=>{if(active!==session||owner!==user?.uid)throw Error('La sesión cambió. Vuelve a iniciar sesión.');}});
}
async function recoverPreparation(finance,id){
 const p=await finance.read('financeOperations',id,'progress','state');
 if(['aborting','aborted'].includes(p?.phase)){await finance.cancel(id);return null;}
 return finance.finish(id);
}
export async function load(){
 const active=session,base=root(),uid=user.uid;
 const access=await getDoc(doc(db,'panelAccess',uid));
 if(active!==session)throw Error('La sesión cambió. Vuelve a iniciar sesión.');
 if(!access.exists()||access.data().enabled!==true)throw Error('PANEL_ACCESS_PENDING');
 // Meta is read before and after the records: reject torn snapshots across concurrent commits.
 for(let attempt=0;attempt<3;attempt++){
  const before=await getDoc(doc(db,base,'meta','state'));
  const records=await getDocs(collection(db,base,'records'));
  const after=await getDoc(doc(db,base,'meta','state'));
  if(active!==session)throw Error('La sesión cambió. Vuelve a iniciar sesión.');
  if((before.data()?.version||0)!==(after.data()?.version||0))continue;
  const h=after.data()||emptyState();
  current={...emptyState(),version:h.version,counters:h.counters,settings:h.settings,records:Object.fromEntries(records.docs.flatMap(d=>{const value=committedValue(d.data(),h.version);return value?[[d.id,value]]:[];}))};return current;
 }
 throw Error('Los datos están cambiando en otra ventana. Vuelve a actualizar.');
}
function intentText(cmd){
 return JSON.stringify(cmd,(_key,value)=>{
  if(value===undefined)throw Error('No se puede guardar un valor undefined.');
  if(value&&typeof value==='object'&&!Array.isArray(value))return Object.fromEntries(Object.keys(value).sort().map(key=>[key,value[key]]));
  return value;
 });
}
async function intentHash(cmd){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(intentText(cmd)));
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
function checkReceipt(receipt,id,intent,owner){
 if(receipt.id!==id||receipt.intent!==intent||receipt.actor?.uid!==owner||!Object.hasOwn(receipt,'result'))throw Error('Ese identificador ya pertenece a otra intención. No se volvió a aplicar la operación.');
}
// Session-only recovery survives a reload without storing commands, amounts or
// client details. Do not discard an uncertain intent before reading its receipt.
function intentStorageKey(owner,intent){return `lda-hub-pending-v1:${owner}:${intent}`;}
function savedIntent(owner,intent){
 try{
  const id=sessionStorage.getItem(intentStorageKey(owner,intent));
  if(id!==null&&!/^[a-zA-Z0-9-]{1,128}$/.test(id))throw Error('invalid');
  return id;
 }catch{throw Error('No se puede comprobar el guardado pendiente en esta pestaña. Habilita el almacenamiento de sesión antes de continuar.');}
}
function rememberIntent(owner,intent,id){
 try{sessionStorage.setItem(intentStorageKey(owner,intent),id);}
 catch{throw Error('No se puede conservar el identificador del guardado. Habilita el almacenamiento de sesión antes de continuar.');}
}
function forgetIntent(owner,intent){
 // Failure to remove an already-confirmed ID is safe: the next retry reads its
 // receipt. It must not turn a confirmed commit into an apparent failed write.
 try{sessionStorage.removeItem(intentStorageKey(owner,intent));}catch{}
}
export async function commit(cmd,{operationId}={}){
 if(!navigator.onLine)throw Error('No hay conexión. Conserva el formulario y vuelve a intentar cuando regrese internet.');
 if(!current)throw Error('Espera a que terminen de cargar tus datos.');
 cmd=structuredClone(cmd);
 if(operationId!==undefined&&(typeof operationId!=='string'||!/^[a-zA-Z0-9-]{1,128}$/.test(operationId)))throw Error('Identificador de intención no válido.');
 const active=session,base=root(),owner=user.uid,intent=await intentHash(cmd);
 const finance=writer(active,owner);
 const checkSession=()=>{if(active!==session||user?.uid!==owner)throw Error('La sesión cambió. Vuelve a iniciar sesión.');};
 checkSession();
 // An explicit retry must be checked before re-running domain validation: a
 // successful payment may have exhausted the balance since its first attempt.
 const persistedId=savedIntent(owner,intent),retryId=operationId||persistedId;
 if(operationId&&persistedId&&operationId!==persistedId)throw Error('Esta operación tiene un guardado pendiente. Comprueba su resultado antes de usar otro identificador.');
 if(retryId){
  const existing=await getDoc(doc(db,base,'history',retryId));checkSession();
  if(existing.exists()){
   const receipt=existing.data();checkReceipt(receipt,retryId,intent,owner);
   const state=await load();checkSession();forgetIntent(owner,intent);pendingIntents.delete(operationId||intent);
   return {state,changed:receipt.changed,result:receipt.result,history:receipt,replayed:true};
  }
  const operation=await finance.read('financeOperations',retryId);
  if(operation){
   checkReceipt(operation.receipt,retryId,intent,owner);
   const receipt=await recoverPreparation(finance,retryId),state=await load();checkSession();
   forgetIntent(owner,intent);pendingIntents.delete(operationId||intent);
   if(!receipt)throw Error('El guardado anterior se canceló sin modificar los datos. Vuelve a intentar para crear una operación nueva.');
   return {state,changed:receipt.changed,result:receipt.result,history:receipt,replayed:true};
  }
 }
 const head=await finance.read('meta','state');checkSession();
 if(head?.pendingId){
  await recoverPreparation(finance,head.pendingId);await load();
  throw Error('Se resolvió el guardado pendiente. Revisa los datos antes de volver a guardar.');
 }
 current=await finance.migrate(current);checkSession();
 const key=operationId||intent;
 let pending=pendingIntents.get(key);
 if(pending&&pending.intent!==intent)throw Error('Ese identificador ya pertenece a otra intención.');
 if(!pending){
  const id=retryId||crypto.randomUUID(),previous=current,change=applyCommand(previous,cmd,{id});
  const receipt={...change.history,actor:{uid:owner,email:user.email||''},version:change.state.version,intent,result:change.result};
  pending={id,intent,previous,change,receipt};
  pendingIntents.set(key,pending);
 }
 const {id,previous,change,receipt}=pending;
 if(new TextEncoder().encode(JSON.stringify(receipt)).length>850000){pendingIntents.delete(key);throw Error('Esta operación es demasiado grande para conservar su historial. Divídela en operaciones menores.');}
 if(change.changed.length>450){pendingIntents.delete(key);throw Error('Esta operación contiene demasiados registros. Divídela en operaciones menores.');}
 rememberIntent(owner,intent,id);
 let replayed=false;
 try{const confirmed=await finance.persist(previous,change.state,receipt);replayed=confirmed.replayed===true;}catch(error){
  // A lost network response can mean a committed transaction. Keep its stable
  // intention until the receipt can be checked, rather than minting a payment.
  if(['permission-denied','invalid-argument','failed-precondition','aborted'].some(code=>String(error.code||'').endsWith(code))||/Los datos cambiaron/.test(error.message||'')){
   try{if(await finance.read('financeOperations',id))await finance.cancel(id);pendingIntents.delete(key);forgetIntent(owner,intent);}catch{}
  }
  throw error;
 }
 checkSession();
 if(replayed)current=await load();else current=change.state;
 pendingIntents.delete(key);
 forgetIntent(owner,intent);
 return {...change,state:current,history:receipt,replayed};
}
export async function history(){const rows=await getDocs(collection(db,root(),'history'));return rows.docs.map(d=>d.data()).sort((a,b)=>b.at.localeCompare(a.at));}
export async function upload(file,purpose='hub-private'){
 if(!['hub-private','email-public-image'].includes(purpose))throw Error('Uso del archivo no válido.');
 if(!file||file.size>=15*1024*1024)throw Error('El archivo debe pesar menos de 15 MB.');
 if(!/^(image\/(png|jpeg|webp|gif)|video\/(mp4|webm)|application\/pdf|font\/(woff2?|otf|ttf))$/.test(file.type))throw Error('Selecciona una imagen, un video, un PDF o un archivo de tipografía válido.');
 const path=`panel-private/${user.uid}/${crypto.randomUUID()}`;
 await uploadBytes(ref(storage,path),file,{contentType:file.type,customMetadata:{originalName:file.name,purpose}});
 return {path,fileName:file.name,mime:file.type,size:file.size};
}
export const downloadFile=path=>{if(!path.startsWith(`panel-private/${user.uid}/`))throw Error('El archivo no pertenece a tu panel.');return getBlob(ref(storage,path),15*1024*1024);};
export async function uploadEmailImage(file){
 if(!/^image\/(png|jpeg|webp|gif)$/.test(file?.type||''))throw Error('Selecciona una imagen PNG, JPG, WebP o GIF.');
 const identity=user?.uid;
 if(!identity)throw Error('Inicia sesión para subir la imagen.');
 const asset=await upload(file,'email-public-image');
 if(user?.uid!==identity)throw Error('La sesión cambió durante la subida.');
 const url=await getDownloadURL(ref(storage,asset.path));
 if(user?.uid!==identity)throw Error('La sesión cambió durante la subida.');
 return {...asset,url};
}
export async function exportBackup(includeFiles=true){
 const active=session,owner=user?.uid;
 const checkSession=()=>{if(active!==session||owner!==user?.uid)throw Error('La sesión cambió. Repite la exportación.');};
 const state=await load(),logs=await history(),files=[];
 checkSession();
 const marketing={schema:1,owner,startedAt:new Date().toISOString(),consistency:'sequential-read-not-transactional',collections:{}};
 // Mantener esta lista en correspondencia con marketing/backup.cjs.
 for(const collection of ['marketingSubscribers','marketingSettings','marketingTemplates','marketingAutomations','marketingSequences','marketingRate','marketingHistory']){
  let page='';const seen=new Set(),ids=new Set(),rows=[];
  do{
   if(seen.has(page))throw Error('La paginación de Marketing no avanzó. Repite la copia.');
   seen.add(page);const token=await user.getIdToken();checkSession();
   const query=new URLSearchParams({action:'backup',collection,...(page?{page}:{})});
   const response=await fetch(`/api/marketing?${query}`,{headers:{Authorization:`Bearer ${token}`},cache:'no-store'});
   checkSession();
   if(!response.ok)throw Error('No se pudo completar la copia de Marketing. Repite la exportación.');
   const result=await response.json();checkSession();
   if(result.collection!==collection||!Array.isArray(result.rows)||typeof result.next!=='string')throw Error('La copia de Marketing recibió una página no válida.');
   for(const row of result.rows){
    if(typeof row.id!=='string'||!row.data||typeof row.data!=='object'||Array.isArray(row.data)||ids.has(row.id))throw Error('Marketing cambió durante la copia o devolvió un registro no válido. Repite la exportación.');
    ids.add(row.id);rows.push(row);
   }
   page=result.next;
  }while(page);
  marketing.collections[collection]=rows;
 }
 marketing.finishedAt=new Date().toISOString();
 if(includeFiles)for(const r of Object.values(state.records).filter(r=>r.path)){
  const blob=await downloadFile(r.path),data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=reject;reader.onload=()=>resolve(reader.result);reader.readAsDataURL(blob);});
  checkSession();
  files.push({resourceId:r.id,path:r.path,fileName:r.fileName,mime:r.mime,data});
 }
 const latest=await getDoc(doc(db,root(),'meta','state'));checkSession();
 if((latest.data()?.version||0)!==state.version)throw Error('Los datos del Hub cambiaron durante la copia. Repite la exportación.');
 return {format:'life-deco-art-panel',schema:1,owner,exportedAt:new Date().toISOString(),includesFiles:includeFiles,state,history:logs,files,marketing};
}
export async function restoreBackup(backup){
 // Restore missing records only: never overwrite current invoices or financial history.
 const base=root(),active=session,actor={uid:user.uid,email:user.email||''};
 const checkSession=()=>{if(active!==session)throw Error('La sesión cambió. Vuelve a iniciar la recuperación.');};
 const finance=writer(active,actor.uid),head=await finance.read('meta','state');
 if(head?.pendingId)await recoverPreparation(finance,head.pendingId);
 let state=await load();
 checkSession();
 state=await finance.migrate(state);
 const plan=planRecovery(state,backup,actor.uid),missing=plan.records;
 assertRecoverySize(plan,actor.uid,actor);
 if(!missing.length&&Object.keys(plan.counters).every(kind=>plan.counters[kind]===state.counters[kind]))return {count:0,state};
 // Each restored blob receives a new private path: current files are never overwritten.
 const restoredPaths=new Map();
 for(const f of plan.files){
  const blob=await(await fetch(f.data)).blob();
  checkSession();
  const uploaded=await upload(new File([blob],f.fileName||'archivo',{type:blob.type}));
  checkSession();
  Object.assign(missing.find(r=>r.id===f.resourceId),uploaded);
  restoredPaths.set(f.path,uploaded.path);
 }
 for(const r of missing)if(r.issuer?.logoPath&&restoredPaths.has(r.issuer.logoPath))r.issuer.logoPath=restoredPaths.get(r.issuer.logoPath);
 const id=crypto.randomUUID(),after={...state,counters:plan.counters,version:state.version+1,records:{...state.records,...Object.fromEntries(missing.map(r=>[r.id,r]))}};
 const receipt={id,at:new Date().toISOString(),action:'restore-missing',actor,target:'',changed:missing.map(r=>r.id),before:{},after:Object.fromEntries(missing.map(r=>[r.id,r])),version:after.version,
  intent:await intentHash({action:'restore-missing',records:missing,counters:plan.counters}),result:null};
 try{await finance.persist(state,after,receipt);}catch(error){
  if(['permission-denied','invalid-argument','failed-precondition','aborted'].some(code=>String(error.code||'').endsWith(code))){try{if(await finance.read('financeOperations',id))await finance.cancel(id);}catch{}}
  throw error;
 }
 checkSession();
 return {count:missing.length,state:await load()};
}
