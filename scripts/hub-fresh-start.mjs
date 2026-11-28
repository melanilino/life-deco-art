// Administrative one-shot reset. No application endpoint, email or queue calls.
// Importing or running without --apply never connects to a service.
import {createHash,randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

const canonical=v=>JSON.stringify(v,(_k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
const hash=v=>createHash('sha256').update(canonical(v)).digest('hex');
const fail=code=>{throw Error(code);};
const marketing=new Set(['marketingSubscribers','marketingSequences','marketingAutomations','marketingTemplates','marketingHistory','marketingRate']);
const panel=new Set(['records','history','financeGroups','paymentBalances','financialNumbers','subscriptionPeriods','migration','financeOperations','financeHeads']);
function value(v){
 if('stringValue'in v)return v.stringValue;
 if('integerValue'in v)return Number(v.integerValue);
 if('doubleValue'in v)return v.doubleValue;
 if('booleanValue'in v)return v.booleanValue;
 if('nullValue'in v)return null;
 if('timestampValue'in v)return v.timestampValue;
 if('arrayValue'in v)return(v.arrayValue.values||[]).map(value);
 if('mapValue'in v)return Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,value(x)]));
 fail('UNSUPPORTED_VALUE');
}
export const decodeFields=fields=>Object.fromEntries(Object.entries(fields||{}).map(([k,v])=>[k,value(v)]));
export function freshStartPlan({project,database,uid,documents,operationId='reset-'+randomUUID()}){
 if(project!=='lifedecoart-hub'&&!/^demo-lda-/.test(project))fail('HUB_PROJECT_REQUIRED');
 if(database!=='(default)'&&!/^hub-audit-restore-[a-z0-9-]+$/.test(database))fail('DATABASE_NOT_ALLOWED');
 if(!/^[-\w]{1,128}$/.test(uid||'')||!/^reset-[-\w]{1,120}$/.test(operationId))fail('INVALID_IDENTITY');
 if(!Array.isArray(documents)||documents.length>10000)fail('INVALID_INVENTORY');
 const prefix=`projects/${project}/databases/${database}/documents/`,byPath=new Map();
 for(const d of documents){
  if(!d?.name?.startsWith(prefix)||byPath.has(d.name))fail('INVENTORY_SCOPE');
  const p=d.name.slice(prefix.length).split('/');if(p.length%2||p.some(s=>!s||s==='.'||s==='..'))fail('INVALID_PATH');
  byPath.set(d.name,d);
 }
 const headName=prefix+`panelData/${uid}/meta/state`,head=byPath.get(headName);
 if(!head?.updateTime)fail('EXISTING_HEAD_REQUIRED');
 const previous=decodeFields(head.fields);
 if(!Number.isSafeInteger(previous.version)||previous.version<0||!Number.isSafeInteger(previous.version+1)||previous.pendingId)fail('HEAD_NOT_QUIET');
 const counterKinds=['quotes','orders','invoices','purchases'];
 if(!previous.counters||typeof previous.counters!=='object'||Array.isArray(previous.counters)||Object.keys(previous.counters).some(k=>!counterKinds.includes(k))||!head.fields.settings?.mapValue)fail('INVALID_HEAD');
 // Preserve only resources actually referenced by settings, not business rows.
 const settingsText=canonical(previous.settings),preservedResources=[];
 for(const d of documents){
  if(!d.name.startsWith(prefix+`panelData/${uid}/records/`)||!d.fields)continue;
  const r=decodeFields(d.fields);
  if(r.kind==='resources'&&[r.id,r.path].some(s=>typeof s==='string'&&s&&settingsText.includes(JSON.stringify(s))))preservedResources.push(d.name);
 }
 const deletes=[],preserved=[];
 for(const d of documents){
  const p=d.name.slice(prefix.length).split('/');
  if(!d.updateTime){preserved.push(d.name);continue;} // Missing parent, not a real document.
  if(p[0]==='panelData'){
   if(p[1]!==uid)fail('OTHER_PANEL_OWNER');
   if(p[2]==='meta'){if(d.name!==headName)preserved.push(d.name);continue;}
   if(!panel.has(p[2]))fail('UNKNOWN_PANEL_COLLECTION');
   if(preservedResources.includes(d.name)){preserved.push(d.name);continue;}
   deletes.push(d);
  }else if(marketing.has(p[0]))deletes.push(d);
  else preserved.push(d.name); // Auth/access/settings/unknown root configuration untouched.
 }
 const markerName=prefix+'marketingSettings/query-index',marker=byPath.get(markerName);
 // This initializes a new empty dataset, not an index migration of old rows.
 // Live execution requires the new backend and drained old requests first:
 // every surviving concurrent signup must be indexed by the new writer.
 const markerData={schema:2,ready:true,phase:2,cursor:'',count:0};
 const fields={version:{integerValue:String(previous.version+1)},counters:{mapValue:{fields:Object.fromEntries(counterKinds.map(k=>[k,{integerValue:'0'}]))}},settings:head.fields.settings,
  operationId:{stringValue:operationId},financialContract:{integerValue:'2'},pendingId:{stringValue:''}};
 const writes=deletes.map(d=>({delete:d.name,currentDocument:{updateTime:d.updateTime}}));
 writes.push({update:{name:headName,fields},currentDocument:{updateTime:head.updateTime}});
 writes.push({update:{name:markerName,fields:{record:{stringValue:JSON.stringify(markerData)}}},currentDocument:marker?.updateTime?{updateTime:marker.updateTime}:{exists:false}});
 if(writes.length>450||Buffer.byteLength(JSON.stringify({writes}))>8000000)fail('ATOMIC_RESET_LIMIT');
 const digest=hash([...documents].sort((a,b)=>a.name.localeCompare(b.name)));
 return {project,database,uid,digest,sourceVersion:previous.version,targetVersion:previous.version+1,operationId,writes,
  summary:{deletedDocuments:deletes.length,preservedDocuments:preserved.length,preservedBrandResources:preservedResources.length,writes:writes.length,sourceVersion:previous.version,targetVersion:previous.version+1,digest}};
}

export async function applyFreshStart(input,{expectedDigest,backupName,tokenProvider,endpoint='https://firestore.googleapis.com',allowLive=false,backendReady=false,authorization,fetcher=fetch}={}){
 const plan=freshStartPlan(input),local=/^http:\/\/127\.0\.0\.1:\d+$/.test(endpoint)&&/^demo-lda-/.test(plan.project);
 if(!local&&endpoint!=='https://firestore.googleapis.com')fail('UNEXPECTED_ENDPOINT');
 if(!local&&/^demo-/.test(plan.project))fail('EMULATOR_REQUIRED');
 if(expectedDigest!==plan.digest)fail('SNAPSHOT_DIGEST_MISMATCH');
 if(!local&&authorization!=='RESET_TEST_DATA_KEEP_STRUCTURE')fail('RESET_AUTHORIZATION_REQUIRED');
 if(!local&&plan.database==='(default)'&&!allowLive)fail('LIVE_RESET_LOCKED');
 if(!local&&plan.database==='(default)'&&!backendReady)fail('NEW_BACKEND_REQUIRED');
 if(typeof tokenProvider!=='function')fail('EXPLICIT_IDENTITY_REQUIRED');
 const token=await tokenProvider();if(!token)fail('IDENTITY_UNAVAILABLE');
 async function request(path,options={}){
  const r=await fetcher(endpoint+'/v1/'+path,{...options,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},redirect:'error',signal:AbortSignal.timeout(60000)});
  if(!r.ok)fail('ADMIN_HTTP_'+r.status);return r.json();
 }
 if(!local){
  if(!/^projects\/lifedecoart-hub\/locations\/nam5\/backups\/[a-z0-9-]+$/.test(backupName||''))fail('VERIFIED_BACKUP_REQUIRED');
  const b=await request(backupName);
  if(b.state!=='READY'||b.database!=='projects/lifedecoart-hub/databases/(default)')fail('BACKUP_NOT_READY');
 }
 // CAS on every removal and on the head: changes abort the entire commit.
 await request(`projects/${plan.project}/databases/${plan.database}/documents:commit`,{method:'POST',body:JSON.stringify({writes:plan.writes})});
 return {...plan.summary,applied:true};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const args=process.argv.slice(2),get=name=>{const i=args.indexOf(name);return i<0?undefined:args[i+1];};
  if(!get('--snapshot')||!get('--uid'))fail('SNAPSHOT_AND_UID_REQUIRED');
  const input={project:get('--project'),database:get('--database'),uid:get('--uid'),documents:JSON.parse(readFileSync(get('--snapshot'),'utf8'))};
  const plan=freshStartPlan(input);
  if(!args.includes('--apply'))console.log(JSON.stringify({mode:'plan',...plan.summary}));
  else{
   if(process.env.CLOUD_SHELL!=='true')fail('CLOUD_SHELL_REQUIRED');
   const result=await applyFreshStart(input,{expectedDigest:get('--expected-digest'),backupName:get('--backup'),authorization:get('--authorization'),allowLive:args.includes('--allow-live-reset'),backendReady:args.includes('--backend-ready'),tokenProvider:async()=>{
    const r=spawnSync('gcloud',['auth','print-access-token','--account=hola@lifedecoart.com'],{encoding:'utf8',stdio:['ignore','pipe','pipe']});if(r.status!==0)fail('IDENTITY_UNAVAILABLE');return r.stdout.trim();
   }});console.log(JSON.stringify({mode:'applied',...result}));
  }
 }catch(error){console.error(JSON.stringify({status:'failed',code:/^[A-Z_0-9]+$/.test(error.message)?error.message:'FRESH_START_FAILED'}));process.exitCode=1;}
}
