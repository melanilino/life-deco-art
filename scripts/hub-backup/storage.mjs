// Native fetch only. No Firebase Admin SDK, service-account key, mail or Tasks.
export function storageTransport(config,{fetcher=fetch,tokenProvider}={}){
 let token,expires=0;const counts={list:0,metadata:0,rewrite:0,jsonRead:0,jsonCreate:0};
 async function auth(){
  if(config.local)return 'owner';
  if(token&&Date.now()<expires)return token;
  if(tokenProvider){token=await tokenProvider();expires=Date.now()+300000;return token;}
  const response=await fetcher('http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token',{headers:{'Metadata-Flavor':'Google'},redirect:'error',signal:AbortSignal.timeout(10000)});
  if(!response.ok||response.headers.get('Metadata-Flavor')!=='Google')throw Error('METADATA_IDENTITY_UNAVAILABLE');
  const data=await response.json();if(!data.access_token||!Number.isFinite(data.expires_in))throw Error('INVALID_METADATA_IDENTITY');
  token=data.access_token;expires=Date.now()+Math.max(0,data.expires_in-60)*1000;return token;
 }
 const base=config.local?config.endpoint:config.endpoint+'/storage/v1',encode=encodeURIComponent;
 const canRead=bucket=>{if(![config.source,config.destination].includes(bucket))throw Error('UNEXPECTED_READ_BUCKET');};
 const canWrite=bucket=>{if(bucket!==config.destination||bucket===config.source)throw Error('DESTINATION_WRITES_ONLY');};
 async function request(url,options={}){
  let response;
  try{response=await fetcher(url,{...options,headers:{...options.headers,Authorization:'Bearer '+await auth()},redirect:'error',signal:AbortSignal.timeout(45000)});}catch{throw Error('BACKUP_TRANSPORT_FAILED');}
  if([404,412].includes(response.status))return {status:response.status};
  if(!response.ok)throw Error('BACKUP_HTTP_'+response.status);return {status:response.status,response};
 }
 async function metadata(bucket,key){canRead(bucket);counts.metadata++;const out=await request(`${base}/b/${encode(bucket)}/o/${encode(key)}`);if(out.status===404)return null;if(!out.response)throw Error('METADATA_PRECONDITION');return out.response.json();}
 async function json(bucket,key){canRead(bucket);counts.jsonRead++;const out=await request(`${base}/b/${encode(bucket)}/o/${encode(key)}?alt=media`);if(out.status===404)return null;if(!out.response)throw Error('JSON_PRECONDITION');const text=await out.response.text();if(Buffer.byteLength(text)>32000000)throw Error('MANIFEST_TOO_LARGE');try{return JSON.parse(text);}catch{throw Error('INVALID_BACKUP_JSON');}}
 async function createJson(bucket,key,value){canWrite(bucket);counts.jsonCreate++;const body=JSON.stringify(value);if(Buffer.byteLength(body)>32000000)throw Error('MANIFEST_TOO_LARGE');const url=`${config.endpoint}/upload/storage/v1/b/${encode(bucket)}/o?uploadType=media&name=${encode(key)}&ifGenerationMatch=0`;const out=await request(url,{method:'POST',headers:{'Content-Type':'application/json','Cache-Control':'private,no-store'},body});if(out.status===404)throw Error('DESTINATION_NOT_READY');return out.status!==412;}
 async function verifyEnvironment(){
  if(config.local)return {emulator:true,iamVerified:false};
  const bucket=async name=>{const out=await request(`${base}/b/${encode(name)}`);if(!out.response)throw Error('BUCKET_CONFIGURATION_UNAVAILABLE');return out.response.json();};
  const source=await bucket(config.source),destination=await bucket(config.destination);
  if(source.location?.toLowerCase()!=='us-east1'||destination.location?.toLowerCase()!=='us-east1'||!['STANDARD','REGIONAL'].includes(destination.storageClass))throw Error('BACKUP_LOCATION_OR_CLASS_MISMATCH');
  if(destination.iamConfiguration?.publicAccessPrevention!=='enforced'||destination.iamConfiguration?.uniformBucketLevelAccess?.enabled!==true)throw Error('PRIVATE_DESTINATION_REQUIRED');
  if(destination.versioning?.enabled||destination.retentionPolicy||destination.softDeletePolicy?.retentionDurationSeconds!=='604800')throw Error('BACKUP_RETENTION_MISMATCH');
  const rules=destination.lifecycle?.rule||[];
  if(rules.length!==2||!['daily/','weekly/'].every(prefix=>rules.some(r=>r.action?.type==='Delete'&&Object.keys(r.action).length===1&&r.condition?.age===(prefix==='daily/'?30:84)&&JSON.stringify(r.condition.matchesPrefix)==JSON.stringify([prefix])&&Object.keys(r.condition).sort().join(',')==='age,matchesPrefix')))throw Error('BACKUP_LIFECYCLE_MISMATCH');
  return {emulator:false,configurationVerified:true};
 }
 async function list(bucket){
  canRead(bucket);
  const items=[],seen=new Set();let cursor='';
  do{counts.list++;const url=new URL(`${base}/b/${encode(bucket)}/o`);url.searchParams.set('maxResults','1000');if(cursor)url.searchParams.set('pageToken',cursor);
   const out=await request(url.href);if(!out.response)throw Error('SOURCE_LIST_FAILED');const data=await out.response.json();if(data.items&&!Array.isArray(data.items))throw Error('INVALID_LIST');items.push(...(data.items||[]));if(items.length>config.maxObjects)throw Error('OBJECT_LIMIT');cursor=data.nextPageToken||'';if(cursor&&seen.has(cursor))throw Error('REPEATED_LIST_CURSOR');seen.add(cursor);
  }while(cursor);return items;
 }
 async function rewrite(sourceBucket,source,destinationBucket,key,body){
  canWrite(destinationBucket);if(sourceBucket!==config.source)throw Error('UNEXPECTED_SOURCE_BUCKET');
  let cursor='',seen=new Set();
  do{counts.rewrite++;const url=new URL(`${base}/b/${encode(sourceBucket)}/o/${encode(source.name)}/rewriteTo/b/${encode(destinationBucket)}/o/${encode(key)}`);
   for(const [k,v]of Object.entries({sourceGeneration:source.generation,ifSourceGenerationMatch:source.generation,ifSourceMetagenerationMatch:source.metageneration,ifGenerationMatch:'0',...(cursor?{rewriteToken:cursor}:{})}))url.searchParams.set(k,v);
   const out=await request(url.href,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
   if(out.status===412){const existing=await metadata(destinationBucket,key);if(existing)return existing;throw Error('SOURCE_PRECONDITION_FAILED');}
   if(!out.response)throw Error('SOURCE_GENERATION_UNAVAILABLE');const result=await out.response.json();if(result.done===true){const copy=await metadata(destinationBucket,key);if(!copy)throw Error('COPY_NOT_FOUND');return copy;}
   if(!result.rewriteToken||seen.has(result.rewriteToken))throw Error('INVALID_REWRITE_CURSOR');cursor=result.rewriteToken;seen.add(cursor);
  }while(cursor);
 }
 return {metadata,json,createJson,list,rewrite,verifyEnvironment,counts};
}
