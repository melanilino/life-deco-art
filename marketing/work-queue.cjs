const {randomUUID}=require('node:crypto');
const {digest}=require('./core.cjs');

// Trabajo administrativo interno. Un despertar ejecuta un solo bloque y guarda
// su avance antes de programar otro. No representa un envío de correo.
function workQueue(db,secret,now,scheduler,step){
 const path=id=>`marketingSequences/${id}`,timestamp=()=>now().toISOString();
 async function schedule(id){
  if(!scheduler?.configured())return;
  const job=(await db.read(path(id)))?.data;
  if(job?.kind!=='flow-work'||job.status!=='scan-queued')return;
  const key=`${job.index}:${job.dueAt}:${job.createdAt}`;
  if(job.scheduleKey===key)return;
  const result=await scheduler.schedule(id,job,job.createdAt);
  await db.update(path(id),current=>current?.status==='scan-queued'&&current.index===job.index
   ?{...current,scheduleKey:key,scheduledFor:result.scheduleTime}:null);
 }
 async function start(type,payload,key){
  const id=digest(secret,`flow-work:${type}:${key}`);
  await db.update(path(id),previous=>previous?null:{kind:'flow-work',type,payload,status:'scan-queued',index:0,
   createdAt:timestamp(),dueAt:timestamp(),claim:'',scheduleKey:''});
  if(scheduler?.configured())await schedule(id);else await wake(id);
  return id;
 }
 async function wake(id){
  const claim=randomUUID();
  const job=await db.update(path(id),current=>current?.kind==='flow-work'&&
   (current.status==='scan-queued'||current.status==='scan-working'&&Date.parse(current.claimedAt)<now().getTime()-300000)
   ?{...current,status:'scan-working',claim,claimedAt:timestamp(),scheduleKey:''}:null);
  if(!job)return;
  try{
   const payload=await step(job.type,structuredClone(job.payload),job);
   if(payload&&JSON.stringify(payload)===JSON.stringify(job.payload))throw Error('El trabajo de Marketing no avanzó.');
   const saved=await db.update(path(id),current=>current?.claim===claim?{...current,payload:payload||job.payload,
    status:payload?'scan-queued':'scan-done',claim:'',index:current.index+1,dueAt:timestamp(),scheduleKey:''}:null);
   if(saved)await schedule(id);
  }catch(error){
   await db.update(path(id),current=>current?.claim===claim?{...current,status:'scan-queued',claim:'',scheduleKey:'',index:current.index+1}:null);
   throw error;
  }
 }
 return {start,wake,schedule};
}
module.exports={workQueue};
