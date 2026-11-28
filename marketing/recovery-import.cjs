const {randomUUID,createHash}=require('node:crypto');
const {collections}=require('./backup.cjs');
const {planMarketingRecovery}=require('./recovery.cjs');
const {mutationReceipt}=require('./audit.cjs');
const {indexFields}=require('./query-index.cjs');
const {emailOf}=require('./core.cjs');
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const planHash=plan=>hash({...plan,writes:[...plan.writes].sort((a,b)=>`${a.collection}/${a.id}`.localeCompare(`${b.collection}/${b.id}`))});
function validateEntry({collection,data},owner){
 if(collection==='marketingSubscribers'&&(!emailOf(data.email)||!data.consents||typeof data.consents!=='object'||Array.isArray(data.consents)
  ||!data.welcome||typeof data.welcome!=='object'||!['active','cancelled'].includes(data.status)))throw Error('La copia contiene un contacto incompleto o inválido; requiere revisión.');
 if(collection==='marketingAutomations'&&(data.ownerUid!==owner||!['paused','deleted'].includes(data.status)))throw Error('La copia contiene una automatización incompatible.');
 if(collection==='marketingSequences'){
  if(['queued','retry','sending','scan-queued','scan-working'].includes(data.status))throw Error('El plan no puede reencolar trabajos.');
  if(data.deliveries!==undefined&&!Array.isArray(data.deliveries)||data.sequence!==undefined&&!Array.isArray(data.sequence))throw Error('La copia contiene una secuencia inválida.');
 }
}

// Herramienta administrativa, sin ruta HTTP ni acceso al buzón o Cloud Tasks.
// Una sola transacción; una copia mayor se rechaza, nunca se importa por partes.
async function importMarketingRecovery(request,project,context,backup,approvedPlan){
 const owner=context.actor?.kind==='owner'&&context.actor.uid;
 if(!owner||backup?.owner!==owner||approvedPlan?.owner!==owner||approvedPlan?.schema!==1||!Array.isArray(approvedPlan.writes))throw Error('La recuperación requiere la propietaria del plan.');
 if(approvedPlan.writes.length>200)throw Error('La recuperación supera 200 cambios; requiere un procedimiento administrativo separado.');
 const sourcePlan=planMarketingRecovery(backup,{schema:1,owner,collections:Object.fromEntries(collections.map(name=>[name,[]]))},{owner,at:approvedPlan.at});
 if(sourcePlan.sourceHash!==approvedPlan.sourceHash)throw Error('La copia cambió después de preparar el plan.');
 let transaction,manifestId;
 try{
  const begin=await request(':beginTransaction',{method:'POST',body:JSON.stringify({options:{readWrite:{}}})});
  if(!begin.ok)throw Error('No se pudo iniciar la recuperación.');
  transaction=(await begin.json()).transaction;if(!transaction)throw Error('No se pudo iniciar la recuperación.');
  const current={schema:1,owner,collections:{}},versions=new Map();let bytes=0,count=0;
  for(const collection of collections){
   const rows=[];let cursor='',more;
   do{
    const structuredQuery={from:[{collectionId:collection}],orderBy:[{field:{fieldPath:'__name__'},direction:'ASCENDING'}],limit:26,
     ...(cursor?{startAt:{values:[{referenceValue:cursor}],before:false}}:{})};
    const response=await request(':runQuery',{method:'POST',body:JSON.stringify({transaction,structuredQuery})});
    if(!response.ok)throw Error('No se pudo comprobar el estado actual.');
    const docs=(await response.json()).flatMap(row=>row.document?[row.document]:[]);more=docs.length>25;
    const page=docs.slice(0,25);count+=page.length;
    if(rows.length+page.length>1000||count>2000)throw Error('El estado actual supera el límite de revisión atómica; requiere un procedimiento administrativo separado.');
    for(const doc of page){
     const id=doc.name.split('/').at(-1),record=doc.fields?.record?.stringValue;
     if(!/^[-\w]{1,128}$/.test(id)||typeof record!=='string'||!doc.updateTime)throw Error('Registro actual no válido para recuperar.');
     bytes+=Buffer.byteLength(record);if(bytes>4000000)throw Error('El estado actual es demasiado grande para esta recuperación.');
     versions.set(`${collection}/${id}`,doc.updateTime);rows.push({id,data:JSON.parse(record)});
    }
    const next=page.at(-1)?.name||'';if(more&&(!next||next===cursor))throw Error('La revisión de recuperación no avanzó.');cursor=next;
   }while(more);
   current.collections[collection]=rows;
  }
  if(current.collections.marketingAutomations.some(row=>row.data.status==='active')
   ||current.collections.marketingSettings.some(row=>row.id==='welcome'&&row.data.enabled)
   ||current.collections.marketingSequences.some(row=>['sending','scan-working'].includes(row.data.status)||row.data.test&&['queued','retry'].includes(row.data.status))
   ||current.collections.marketingSubscribers.some(row=>row.data.welcome?.status==='sending'))throw Error('Pausa Marketing y termina o retén las pruebas y trabajos en ejecución antes de recuperar.');
  for(const row of backup.collections.marketingAutomations||[])if(row.data.ownerUid&&row.data.ownerUid!==owner)throw Error('La copia incluye una automatización de otra cuenta.');
  const plan=planMarketingRecovery(backup,current,{owner,at:approvedPlan.at});
  if(planHash(plan)!==planHash(approvedPlan))throw Error('El estado o el plan cambió. Prepara y revisa otro plan; no se aplicó nada.');
  for(const entry of plan.writes)validateEntry(entry,owner);
  const base=`projects/${project}/databases/(default)/documents`,writes=[];
  const add=(path,data,version)=>{
   if(Buffer.byteLength(JSON.stringify(data))>850000)throw Error('Un registro supera el margen de recuperación.');
   writes.push({update:{name:`${base}/${path}`,fields:{record:{stringValue:JSON.stringify(data)},...(data.welcome?{queueStatus:{stringValue:data.welcome.status}}:{}),...indexFields(path,data)}},currentDocument:version?{updateTime:version}:{exists:false}});
  };
  const audit={...context,action:'recovery-import'};
  for(const entry of plan.writes){
   const path=`${entry.collection}/${entry.id}`,version=versions.get(path);
   if(entry.collection==='marketingHistory'&&version)throw Error('No se sustituye un recibo existente.');
   add(path,entry.data,version);
   if(entry.collection!=='marketingHistory'){
    const previous=current.collections[entry.collection].find(row=>row.id===entry.id)?.data;
    const receipt=mutationReceipt(path,previous,entry.data,version,audit);
    add(`marketingHistory/${receipt.id}`,receipt);
   }
  }
  manifestId=`recovery-${randomUUID()}`;
  const manifest={owner,at:plan.at,sourceHash:plan.sourceHash,currentHash:plan.currentHash,planHash:planHash(plan),changes:plan.writes.length};
  add(`marketingSettings/${manifestId}`,manifest);
  const receipt=mutationReceipt(`marketingSettings/${manifestId}`,undefined,manifest,null,audit);add(`marketingHistory/${receipt.id}`,receipt);
  const body=JSON.stringify({transaction,writes});if(Buffer.byteLength(body)>8000000)throw Error('El lote de recuperación es demasiado grande.');
  const response=await request(':commit',{method:'POST',body});
  if(!response.ok)throw Error('La recuperación no se confirmó. Conserva el plan y comprueba el manifiesto antes de reintentar.');
  transaction=null;
  return {applied:plan.writes.length,manifestId};
 }catch(error){
  if(manifestId)error.manifestId=manifestId;
  throw error;
 }finally{
  if(transaction)await request(':rollback',{method:'POST',body:JSON.stringify({transaction})}).catch(()=>{});
 }
}
module.exports={importMarketingRecovery};
