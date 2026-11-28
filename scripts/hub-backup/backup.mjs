import {createHash} from 'node:crypto';

export const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const fail=code=>{throw new Error(code);};
export function configuration(env){
 const mode=env.BACKUP_MODE||'disabled';
 const local=mode==='emulator';
 if(!local&&mode!=='cloud')fail('BACKUP_DISABLED');
 if(local){
  if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(env.BACKUP_EMULATOR_URL||'')||!/^demo-lda-/.test(env.GOOGLE_CLOUD_PROJECT||''))fail('LOCAL_DEMO_REQUIRED');
 }else if(!env.CLOUD_RUN_JOB||!env.CLOUD_RUN_EXECUTION||env.GOOGLE_CLOUD_PROJECT!=='lifedecoart-hub'||env.BACKUP_EMULATOR_URL)fail('CLOUD_JOB_REQUIRED');
 const source=env.BACKUP_SOURCE_BUCKET,destination=env.BACKUP_DESTINATION_BUCKET;
 if(!source||!destination||source===destination)fail('SEPARATE_BUCKETS_REQUIRED');
 if(![source,destination].every(b=>/^[a-z0-9][a-z0-9.-]{2,220}$/.test(b)))fail('INVALID_BUCKET');
 if(local&&!([source,destination].every(b=>b.startsWith('demo-lda-'))))fail('LOCAL_BUCKETS_REQUIRED');
 if(!local&&(source!=='lifedecoart-hub.firebasestorage.app'||!/^lifedecoart-hub-backup-[a-z0-9-]+$/.test(destination)))fail('HUB_BUCKETS_REQUIRED');
 // Cloud Scheduler and task retries can invoke the same day more than once.
 // Share the daily plan by default; an operator override is explicit, never random.
 const runId=env.BACKUP_RUN_ID||(local?undefined:'scheduled');
 if(!/^[a-z0-9][a-z0-9-]{0,127}$/.test(runId||''))fail('INVALID_RUN_ID');
 const maxObjects=Number(env.BACKUP_MAX_OBJECTS||10000),maxBytes=Number(env.BACKUP_MAX_BYTES||1073741824);
 if(!Number.isSafeInteger(maxObjects)||maxObjects<1||!Number.isSafeInteger(maxBytes)||maxBytes<1)fail('INVALID_LIMITS');
 return {mode,local,source,destination,runId,maxObjects,maxBytes,endpoint:local?env.BACKUP_EMULATOR_URL:'https://storage.googleapis.com'};
}
const metadataFields=['name','generation','metageneration','size','crc32c','md5Hash','contentType','metadata','cacheControl','contentDisposition','contentEncoding','contentLanguage','storageClass','kmsKeyName','customTime','temporaryHold','eventBasedHold','retention'];
function canonical(value){return Array.isArray(value)?value.map(canonical):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value;}
export function inventory(items,config){
 if(items.length>config.maxObjects)fail('OBJECT_LIMIT');
 let bytes=0;const names=new Set();
 const objects=items.map(item=>{
  if(typeof item.name!=='string'||!item.name||names.has(item.name)||!/^\d+$/.test(item.generation||'')||!/^\d+$/.test(item.metageneration||'')||!/^\d+$/.test(item.size||'')||!item.crc32c)fail('INVALID_SOURCE_METADATA');
  names.add(item.name);const size=Number(item.size);if(!Number.isSafeInteger(size)||size<0)fail('INVALID_SOURCE_SIZE');bytes+=size;
  if(!Number.isSafeInteger(bytes)||bytes>config.maxBytes)fail('BYTE_LIMIT');
  return canonical(Object.fromEntries(metadataFields.filter(k=>item[k]!==undefined).map(k=>[k,item[k]])));
 }).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0);
 return {objects,bytes,hash:digest(objects)};
}
function assertCopied(source,destination,key,proof){
 if(!destination||destination.name!==key||destination.size!==source.size||destination.crc32c!==source.crc32c||(source.md5Hash&&destination.md5Hash!==source.md5Hash)||destination.metadata?.backupProof!==proof||destination.metadata?.firebaseStorageDownloadTokens)fail('COPY_VERIFICATION_FAILED');
}
function samePlan(p,c){if(p.schema!==1||p.source!==c.source||p.destination!==c.destination||p.runId!==c.runId||!/^\d{4}-\d{2}-\d{2}$/.test(p.date)||!['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].includes(p.weekday)||p.hash!==inventory(p.objects,c).hash||p.bytes!==inventory(p.objects,c).bytes)fail('INVALID_PLAN');}
export async function backup(config,storage,{now=new Date()}={}){
 if(!Number.isFinite(now.getTime()))fail('INVALID_DATE');
 const date=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santo_Domingo',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
 const weekday=new Intl.DateTimeFormat('en-US',{timeZone:'America/Santo_Domingo',weekday:'short'}).format(now);
 // Immutable plan survives task retries. Source names and original private metadata
 // belong only in the private backup, never in stdout, logs or application routes.
 const root=`daily/${date}/${config.runId}`,planKey=root+'/plan.json';
 let plan=await storage.json(config.destination,planKey);
 if(!plan){
  const current=inventory(await storage.list(config.source),config);
  if(!current.objects.length)fail('EMPTY_SOURCE_REQUIRES_REVIEW');
  const candidate={schema:1,source:config.source,destination:config.destination,runId:config.runId,date,weekday,startedAt:now.toISOString(),...current};
  await storage.createJson(config.destination,planKey,candidate);
  plan=await storage.json(config.destination,planKey);
 }
 samePlan(plan,config);if(plan.date!==date)fail('RETRY_DATE_CHANGED');
 const layers=plan.weekday==='Sun'?['daily','weekly']:['daily'];const results=[];
 for(const layer of layers){
  const prefix=`${layer}/${date}/${config.runId}`,completeKey=prefix+'/complete.json';
  const existing=await storage.json(config.destination,completeKey);
  if(existing){
   if(existing.schema!==1||existing.source!==config.source||existing.destination!==config.destination||existing.runId!==config.runId||existing.layer!==layer||existing.date!==date||existing.bytes!==plan.bytes||existing.planHash!==plan.hash||existing.objectsHash!==digest(existing.objects)||existing.objects?.length!==plan.objects.length)fail('INVALID_COMPLETE_MANIFEST');
   for(let i=0;i<plan.objects.length;i++){
    const source=plan.objects[i],proof=digest([config.source,source]),key=prefix+'/objects/'+Buffer.from(source.name).toString('base64url')+'/'+source.generation;
    if(existing.objects[i].key!==key||digest(existing.objects[i].original)!==digest(source))fail('INVALID_COMPLETE_MANIFEST');
    const copy=await storage.metadata(config.destination,key);assertCopied(source,copy,key,proof);
    if(existing.objects[i].generation!==copy.generation)fail('COPY_GENERATION_CHANGED');
   }
   results.push({layer,replayed:true});continue;
  }
  const objects=[];
  for(const source of plan.objects){
   const key=prefix+'/objects/'+Buffer.from(source.name).toString('base64url')+'/'+source.generation,proof=digest([config.source,source]);
   let copy=await storage.metadata(config.destination,key);
   if(!copy){
    // Explicit custom metadata prevents inherited Firebase download tokens from
    // making backup payloads accessible through the original token mechanism.
    const safeMetadata={backupSchema:'1',backupProof:proof};
    copy=await storage.rewrite(config.source,source,config.destination,key,{metadata:safeMetadata,contentType:source.contentType||'application/octet-stream',cacheControl:'private,no-store'});
   }
   assertCopied(source,copy,key,proof);
   objects.push({key,generation:copy.generation,original:source});
  }
  if(inventory(await storage.list(config.source),config).hash!==plan.hash)fail('SOURCE_CHANGED_NO_COMPLETE_MANIFEST');
  const manifest={schema:1,source:config.source,destination:config.destination,runId:config.runId,layer,date,startedAt:plan.startedAt,finishedAt:new Date().toISOString(),planHash:plan.hash,objectsHash:digest(objects),objects,bytes:plan.bytes};
  await storage.createJson(config.destination,completeKey,manifest);
  const saved=await storage.json(config.destination,completeKey);
  const comparable=value=>{const {finishedAt,...rest}=value;return rest;};
  if(!saved||!Number.isFinite(Date.parse(saved.finishedAt))||digest(comparable(saved))!==digest(comparable(manifest)))fail('COMPLETE_MANIFEST_CONFLICT');
  results.push({layer,replayed:false});
 }
 return {schema:1,objects:plan.objects.length,bytes:plan.bytes,layers:results};
}
