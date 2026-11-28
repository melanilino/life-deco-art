const schema=2;
const paths=['marketingSequences','marketingSubscribers'];
function indexFields(path,data){
 const string=value=>({stringValue:typeof value==='string'?value:''});
 if(path.startsWith('marketingSequences/')&&['domain-scan','flow-work'].includes(data.kind))return {
  scanDue:string(data.status==='scan-queued'?`queued|${data.dueAt}`:data.status==='scan-working'?`working|${data.claimedAt}`:''),
 };
 if(path.startsWith('marketingSequences/'))return {
  sequenceStatus:string(data.status),automationKey:string(data.automationId),
  automationStatus:string(`${data.automationId}|${data.status}`),subscriberStatus:string(`${data.subscriberId}|${data.status}`),
  automationDue:string(`${data.automationId}|${data.status}|${data.dueAt||''}`),
  sequenceClaim:string(`${data.status}|${data.claimedAt||''}`),
  needsSchedule:string(['queued','retry'].includes(data.status)&&(!data.scheduleKey||data.schedulingError)?`${data.automationId}|${data.test?'test':'normal'}`:''),
  testPending:string(data.test&&['queued','retry'].includes(data.status)?`${data.automationId}|${data.ownerUid}`:''),
 };
 if(path.startsWith('marketingSubscribers/'))return {legacyWelcomeStatus:string(data.welcome?.status)};
 return {};
}
// Una página administrativa por llamada. Conserva el JSON y su versión de negocio.
async function reindexStep(db,{restart=false}={}){
 const path='marketingSettings/query-index';
 if(restart)await db.update(path,()=>({schema,ready:false,phase:0,cursor:'',count:0}));
 const state=(await db.read(path))?.data;
 if(state?.schema===schema&&state.ready)return {done:true,count:state.count};
 const progress=state?.schema===schema?state:{schema,ready:false,phase:0,cursor:'',count:0};
 const collection=paths[progress.phase];
 if(!collection)throw Error('Estado de preparación de consultas no válido.');
 const page=await db.list(collection,progress.cursor,50);
 for(const row of page.rows)await db.update(`${collection}/${row.id}`,current=>current?{...current}:null);
 const next={...progress,count:progress.count+page.rows.length,cursor:page.next||'',phase:page.next?progress.phase:progress.phase+1};
 if(next.phase===paths.length)next.ready=true;
 await db.update(path,previous=>{
  if(JSON.stringify(previous??null)!==JSON.stringify(state??null))throw Error('La preparación cambió en otro proceso. Repite la página.');
  return next;
 });
 return {done:next.ready,count:next.count};
}
module.exports={indexFields,reindexStep,schema};
