import test,{before} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {writeFile} from 'node:fs/promises';
import {configuration,backup} from '../../scripts/hub-backup/backup.mjs';
import {storageTransport} from '../../scripts/hub-backup/storage.mjs';

if(process.env.FIREBASE_STORAGE_EMULATOR_HOST!=='127.0.0.1:9199'||process.env.GCLOUD_PROJECT!=='demo-lda-backup')throw Error('LOCAL_BACKUP_EMULATOR_REQUIRED');
const endpoint='http://127.0.0.1:9199',env={BACKUP_MODE:'emulator',BACKUP_EMULATOR_URL:endpoint,GOOGLE_CLOUD_PROJECT:'demo-lda-backup',BACKUP_SOURCE_BUCKET:'demo-lda-source',BACKUP_DESTINATION_BUCKET:'demo-lda-destination',BACKUP_RUN_ID:'emulator-test'};
const config=configuration(env),storage=()=>storageTransport(config),now=new Date('2026-11-29T10:00:00Z'),files=new Map();
async function upload(bucket,name,data,metadata={}){
 const boundary='lda-backup-fixture',body=Buffer.concat([Buffer.from(`--${boundary}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify({name,contentType:'application/octet-stream',metadata})}\r\n--${boundary}\r\nContent-Type: application/octet-stream\r\n\r\n`),data,Buffer.from(`\r\n--${boundary}--\r\n`)]);
 const response=await fetch(`${endpoint}/upload/storage/v1/b/${bucket}/o?uploadType=multipart`,{method:'POST',headers:{Authorization:'Bearer owner','Content-Type':`multipart/related; boundary=${boundary}`},body});assert.equal(response.ok,true,'Carga solo en emulador');return response.json();
}
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
before(async()=>{
 for(let i=0;i<6;i++){
  const name=i===1?'panel-private/fixture-only/carpeta/imagen á ?#.png':`panel-private/fixture-only/file-${i}`,bytes=Buffer.alloc([401,17305,602,99200,91500,401][i],i+1);
  await upload(config.source,name,bytes,{originalName:'Archivo sintético '+i,firebaseStorageDownloadTokens:'synthetic-not-real-token-'+i,customField:'Campo conservado'});files.set(name,bytes);
 }
});
test('A04 automático: seis objetos y metadatos recuperables, sin alterar originales ni heredar tokens públicos',async()=>{
 const api=storage(),before=await api.list(config.source),initialCounts={...api.counts},started=performance.now(),result=await backup(config,api,{now});
 const measured={elapsedMs:Math.round(performance.now()-started),requests:Object.fromEntries(Object.entries(api.counts).map(([k,v])=>[k,v-initialCounts[k]]))};
 assert.deepEqual(await api.list(config.source),before);assert.equal(result.objects,6);assert.equal(result.bytes,209409);
 for(const layer of ['daily','weekly']){
  const manifest=await api.json(config.destination,`${layer}/2026-11-29/${config.runId}/complete.json`);assert.equal(manifest.objects.length,6);
  for(const item of manifest.objects){
   const copy=await api.metadata(config.destination,item.key);assert.equal(copy.metadata.firebaseStorageDownloadTokens,undefined);assert.equal(item.original.metadata.customField,'Campo conservado');
   const response=await fetch(`${endpoint}/b/${config.destination}/o/${encodeURIComponent(item.key)}?alt=media&generation=${item.generation}`,{headers:{Authorization:'Bearer owner'}});assert.equal(response.ok,true);
   assert.equal(hash(Buffer.from(await response.arrayBuffer())),hash(files.get(item.original.name)));
  }
 }
 const manifestSizes=[];
 for(const item of await api.list(config.destination))if(item.name.endsWith('.json'))manifestSizes.push({type:item.name.endsWith('/plan.json')?'plan':'complete',bytes:Number(item.size)});
 await writeFile(new URL('../../.tools/backup-measurements.json',import.meta.url),JSON.stringify({syntheticOnly:true,objects:result.objects,bytes:result.bytes,...measured,manifestSizes,metadataNote:'Only the backup operation is counted; local elapsed time is not Cloud Run duration or billing.'},null,2));
});
test('A04 automático: repetir intención completa verifica y no sobrescribe copias',async()=>{
 const api=storage(),before=await api.list(config.destination),out=await backup(config,api,{now});
 assert.ok(out.layers.every(l=>l.replayed));assert.equal(api.counts.rewrite,0);assert.equal(api.counts.jsonCreate,0);assert.deepEqual(await api.list(config.destination),before);
});
test('A04 automático: caída real entre escrituras deja copia incompleta y después reanuda',async()=>{
 const c={...config,runId:'interrupted'},api=storageTransport(c),original=api.rewrite;let n=0;
 api.rewrite=async(...args)=>{if(++n===3)throw Error('SIMULATED_NETWORK_LOSS');return original(...args);};
 await assert.rejects(backup(c,api,{now}),/SIMULATED_NETWORK_LOSS/);
 assert.equal(await api.json(c.destination,'daily/2026-11-29/interrupted/complete.json'),null);
 api.rewrite=original;const out=await backup(c,api,{now});assert.equal(out.objects,6);assert.equal(out.layers.length,2);
});
test('A04 automático: comando aislado usa solo el emulador y emite resumen sin secretos',async()=>{
 const child=spawnSync(process.execPath,['scripts/hub-backup/run.mjs'],{cwd:new URL('../..',import.meta.url),env:{PATH:process.env.PATH,...env,BACKUP_RUN_ID:'command-test'},encoding:'utf8',timeout:20000});
 assert.equal(child.status,0,child.stderr);const report=JSON.parse(child.stdout);assert.equal(report.objects,6);assert.ok(report.durationMs>=0);assert.doesNotMatch(child.stdout,/synthetic-not-real|originalName|fixture-only/);
});
