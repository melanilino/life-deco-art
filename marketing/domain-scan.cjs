const {randomUUID}=require('node:crypto');
const core=require('./core.cjs');
const dayFormat=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santo_Domingo',year:'numeric',month:'2-digit',day:'2-digit'});
const epochOf=flow=>flow.acceptFrom||flow.activatedAt||'';

// Los cursores son referencias, no copias de clientes ni de su historial.
// Cada tarea procesa un cliente y, como máximo, veinte documentos relacionados.
function domainScanner(db,secret,now,scheduler,enroll){
 const timestamp=()=>now().toISOString();
 const path=id=>`marketingSequences/${id}`;
 async function schedule(id){
  if(!scheduler?.configured())return;
  const job=(await db.read(path(id)))?.data;
  if(job?.kind!=='domain-scan'||job.status!=='scan-queued')return;
  const key=`${job.index}:${job.dueAt}:${job.epoch}`;
  if(job.scheduleKey===key)return;
  const flow=(await db.read(`marketingAutomations/${job.flowId}`))?.data;
  if(flow?.status!=='active'||epochOf(flow)!==job.epoch)return;
  const result=await scheduler.schedule(id,job,job.epoch);
  await db.update(path(id),current=>current?.status==='scan-queued'&&current.index===job.index
   ? {...current,scheduleKey:key,scheduledFor:result.scheduleTime}:null);
 }
 async function start(flowId,flow,at=timestamp()){
  if(flow.status!=='active'||!['purchase','delivered','birthday','inactive'].includes(flow.published?.trigger)
   ||!/^[-\w]{1,128}$/.test(flow.ownerUid||''))return;
  if(!Number.isFinite(Date.parse(at)))throw Error('Fecha de barrido no válida.');
  const day=dayFormat.format(new Date(at)),epoch=epochOf(flow);
  const id=core.digest(secret,`domain-scan:${flowId}:${epoch}:${day}`);
  await db.update(path(id),previous=>previous?null:{kind:'domain-scan',flowId,ownerUid:flow.ownerUid,epoch,day,
   startedAt:at,status:'scan-queued',clientCursor:'',clientId:'',relatedCursor:'',lastPurchase:'',
   endAfterClient:false,index:0,dueAt:timestamp(),claim:'',scheduleKey:''});
  if(scheduler?.configured())await schedule(id);else await wake(id);
  return id;
 }
 async function wake(id){
  const initial=(await db.read(path(id)))?.data;
  if(initial?.kind!=='domain-scan'||!['scan-queued','scan-working'].includes(initial.status))return;
  const flow=(await db.read(`marketingAutomations/${initial.flowId}`))?.data;
  if(flow?.status!=='active'||flow.ownerUid!==initial.ownerUid||epochOf(flow)!==initial.epoch){
   await db.update(path(id),current=>current?.kind==='domain-scan'&&['scan-queued','scan-working'].includes(current.status)
    ? {...current,status:'scan-cancelled',claim:'',scheduleKey:''}:null);
   return;
  }
  const claim=randomUUID();
  const job=await db.update(path(id),current=>current?.kind==='domain-scan'&&
   (current.status==='scan-queued'||current.status==='scan-working'&&Date.parse(current.claimedAt)<now().getTime()-300000)
   ? {...current,status:'scan-working',claim,claimedAt:timestamp(),scheduleKey:''}:null);
  if(!job)return; // Otra tarea conserva el arrendamiento; no avanzar su cursor.
  try{
   const collection=`panelData/${job.ownerUid}/records`;
   let next={...job},client;
   if(job.clientId)client=await db.nativeRead(collection,job.clientId);
   else{
    const page=await db.nativePage(collection,'kind','clients',job.clientCursor,1);
    client=page.rows[0];
    next={...next,clientId:client?.id||'',clientCursor:page.next,endAfterClient:!page.next,relatedCursor:'',lastPurchase:''};
   }
   let finishedClient=true;
   const email=core.emailOf(client?.email),trigger=flow.published.trigger;
   if(client?.kind==='clients'&&!client.archived&&email){
    const subscriberId=core.digest(secret,`subscriber:${email}`);
    if(trigger==='birthday'){
     const birthday=String(client.dateOfBirth??client.birthday??'').match(/(?:^|\d{4}-)(\d{2}-\d{2})$/)?.[1];
     if(birthday===job.day.slice(5))await enroll(job.flowId,flow,subscriberId,`birthday:${job.day.slice(0,4)}`,job.startedAt);
    }else{
     const page=await db.nativePage(collection,'clientId',client.id,next.relatedCursor,20);
     for(const row of page.rows){
      const purchase=row.kind==='invoices'&&!['borrador','anulada'].includes(row.status)&&Number.isFinite(Date.parse(row.issuedAt));
      if(purchase&&(!next.lastPurchase||Date.parse(row.issuedAt)>Date.parse(next.lastPurchase)))next.lastPurchase=row.issuedAt;
      if(trigger==='purchase'&&purchase)await enroll(job.flowId,flow,subscriberId,`purchase:${row.id}`,row.issuedAt);
      if(trigger==='delivered'&&row.kind==='orders'&&row.stage==='entregado'&&Number.isFinite(Date.parse(row.deliveredAt)))
       await enroll(job.flowId,flow,subscriberId,`delivered:${row.id}`,row.deliveredAt);
     }
     if(page.next&&page.next===next.relatedCursor)throw Error('El historial del cliente no avanzó.');
     next.relatedCursor=page.next;finishedClient=!page.next;
     if(finishedClient&&trigger==='inactive'&&next.lastPurchase&&Date.parse(job.startedAt)-Date.parse(next.lastPurchase)>=flow.published.inactiveDays*86400000)
      await enroll(job.flowId,flow,subscriberId,`inactive:${next.lastPurchase}`,job.startedAt);
    }
   }
   const done=finishedClient&&next.endAfterClient;
   if(finishedClient)next={...next,clientId:'',relatedCursor:'',lastPurchase:''};
   const saved=await db.update(path(id),current=>current?.claim===claim?{...next,status:done?'scan-done':'scan-queued',claim:'',
    index:job.index+1,dueAt:timestamp(),scheduleKey:'',...(done?{completedAt:timestamp()}:{})}:null);
   if(saved)await schedule(id);
  }catch(error){
   // Un evento repetido usa el mismo ID de secuencia. No se reinician sus entregas.
   await db.update(path(id),current=>current?.claim===claim?{...current,status:'scan-queued',claim:'',scheduleKey:'',index:current.index+1}:null);
   throw error;
  }
 }
 return {start,wake,schedule};
}
module.exports={domainScanner};
