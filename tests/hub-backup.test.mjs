import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration,backup,digest,inventory} from '../scripts/hub-backup/backup.mjs';
import {storageTransport} from '../scripts/hub-backup/storage.mjs';

const cfg=()=>configuration({BACKUP_MODE:'emulator',BACKUP_EMULATOR_URL:'http://127.0.0.1:9199',GOOGLE_CLOUD_PROJECT:'demo-lda-backup',BACKUP_SOURCE_BUCKET:'demo-lda-source',BACKUP_DESTINATION_BUCKET:'demo-lda-destination',BACKUP_RUN_ID:'test-run'});
const now=new Date('2026-11-29T10:00:00Z'); // Sunday in Santo Domingo
function fixture(){
 const config=cfg(),source=[1,2,3].map(i=>({name:i===2?'carpeta/á ?# imagen.png':'archivo-'+i,generation:String(i),metageneration:'1',size:String(i*10),crc32c:'CRC'+i,md5Hash:'MD5'+i,contentType:'image/png',metadata:{originalName:'Archivo '+i,firebaseStorageDownloadTokens:'synthetic-token-'+i}}));
 const copies=new Map(),jsons=new Map(),calls=[];let generation=100;
 const api={
  list:async bucket=>{assert.equal(bucket,config.source);calls.push('list');return structuredClone(source);},
  json:async(bucket,key)=>{assert.equal(bucket,config.destination);return structuredClone(jsons.get(key)||null);},
  createJson:async(bucket,key,value)=>{assert.equal(bucket,config.destination);if(jsons.has(key))return false;jsons.set(key,structuredClone(value));return true;},
  metadata:async(bucket,key)=>{assert.equal(bucket,config.destination);return structuredClone(copies.get(key)||null);},
  rewrite:async(bucket,s,destination,key,body)=>{assert.equal(bucket,config.source);assert.equal(destination,config.destination);calls.push('copy');const actual=source.find(r=>r.name===s.name);assert.equal(actual.generation,s.generation);assert.equal(actual.metageneration,s.metageneration);if(copies.has(key))return structuredClone(copies.get(key));const out={name:key,size:s.size,crc32c:s.crc32c,md5Hash:s.md5Hash,generation:String(++generation),...structuredClone(body)};copies.set(key,out);return structuredClone(out);}
 };return {config,source,copies,jsons,calls,api};
}
test('respaldo deshabilitado por defecto y endpoints ajenos rechazados antes de conectar',()=>{
 assert.throws(()=>configuration({}),/BACKUP_DISABLED/);
 for(const endpoint of ['https://storage.googleapis.com','http://localhost:9199','http://127.0.0.1:9199/evil'])assert.throws(()=>configuration({BACKUP_MODE:'emulator',BACKUP_EMULATOR_URL:endpoint,GOOGLE_CLOUD_PROJECT:'demo-lda-backup'}),/LOCAL_DEMO_REQUIRED/);
 assert.throws(()=>configuration({BACKUP_MODE:'cloud'}),/CLOUD_JOB_REQUIRED/);
});
test('respaldo exige buckets separados, límites enteros y ejecución válida',()=>{
 const env={BACKUP_MODE:'emulator',BACKUP_EMULATOR_URL:'http://127.0.0.1:9199',GOOGLE_CLOUD_PROJECT:'demo-lda-backup',BACKUP_SOURCE_BUCKET:'demo-lda-source',BACKUP_DESTINATION_BUCKET:'demo-lda-source',BACKUP_RUN_ID:'test'};
 assert.throws(()=>configuration(env),/SEPARATE_BUCKETS_REQUIRED/);
 assert.throws(()=>configuration({...env,BACKUP_DESTINATION_BUCKET:'real-bucket'}),/LOCAL_BUCKETS_REQUIRED/);
 assert.throws(()=>configuration({...env,BACKUP_DESTINATION_BUCKET:'demo-lda-dest',BACKUP_RUN_ID:'../../escape'}),/INVALID_RUN_ID/);
 assert.throws(()=>configuration({...env,BACKUP_DESTINATION_BUCKET:'demo-lda-dest',BACKUP_MAX_BYTES:'1.5'}),/INVALID_LIMITS/);
});
test('respaldo del domingo copia ambas capas, metadatos y verifica originales intactos',async()=>{
 const f=fixture(),before=structuredClone(f.source),result=await backup(f.config,f.api,{now});
 assert.deepEqual(result.layers.map(l=>l.layer),['daily','weekly']);assert.equal(f.copies.size,6);assert.deepEqual(f.source,before);
 for(const r of f.copies.values())assert.equal(r.metadata.firebaseStorageDownloadTokens,undefined);
 const manifests=[...f.jsons.values()].filter(v=>v.objectsHash);assert.equal(manifests.length,2);
 for(const m of manifests){assert.equal(m.objects.length,3);assert.equal(m.objects.find(o=>o.original.name==='archivo-1').original.metadata.firebaseStorageDownloadTokens,'synthetic-token-1');assert.equal(m.objectsHash,digest(m.objects));}
});
test('respaldo reintentado no duplica ni sobrescribe objetos o manifiestos',async()=>{
 const f=fixture();await backup(f.config,f.api,{now});const before=structuredClone([...f.jsons]),copied=f.calls.filter(c=>c==='copy').length;
 const out=await backup(f.config,f.api,{now});assert.ok(out.layers.every(l=>l.replayed));assert.deepEqual([...f.jsons],before);assert.equal(f.calls.filter(c=>c==='copy').length,copied);
});
test('dos invocaciones concurrentes comparten el mismo plan y manifiestos sin duplicar objetos',async()=>{
 const f=fixture();const results=await Promise.all([backup(f.config,f.api,{now}),backup(f.config,f.api,{now})]);
 assert.equal(results.length,2);assert.equal(f.copies.size,6);assert.equal([...f.jsons.values()].filter(v=>v.objectsHash).length,2);
});
test('respaldo interrumpido no publica éxito y reanuda solo los objetos faltantes',async()=>{
 const f=fixture(),original=f.api.rewrite;let n=0;
 f.api.rewrite=async(...args)=>{if(++n===2)throw Error('NETWORK_LOST');return original(...args);};
 await assert.rejects(backup(f.config,f.api,{now}),/NETWORK_LOST/);assert.equal([...f.jsons.values()].filter(v=>v.objectsHash).length,0);assert.equal(f.copies.size,1);
 f.api.rewrite=original;await backup(f.config,f.api,{now});assert.equal(f.copies.size,6);
});
test('cambio de origen durante la copia impide publicar manifiesto completo',async()=>{
 const f=fixture(),original=f.api.rewrite;
 f.api.rewrite=async(...args)=>{const r=await original(...args);f.source[0].metadata.note='Cambio';return r;};
 await assert.rejects(backup(f.config,f.api,{now}),/SOURCE_CHANGED/);assert.equal([...f.jsons.values()].filter(v=>v.objectsHash).length,0);
});
test('checksum o token heredado en destino impiden dar la copia por válida',async()=>{
 for(const mutate of [r=>{r.crc32c='wrong';},r=>{r.metadata.firebaseStorageDownloadTokens='synthetic';}]){
  const f=fixture(),original=f.api.rewrite;f.api.rewrite=async(...args)=>{const r=await original(...args);mutate(r);return r;};
  await assert.rejects(backup(f.config,f.api,{now}),/COPY_VERIFICATION_FAILED/);assert.equal([...f.jsons.values()].filter(v=>v.objectsHash).length,0);
 }
});
test('destino perdido o sustituido después del respaldo se detecta al verificar',async()=>{
 const f=fixture();await backup(f.config,f.api,{now});[...f.copies.values()][0].generation='999';
 await assert.rejects(backup(f.config,f.api,{now}),/COPY_GENERATION_CHANGED/);
});
test('manifiesto alterado y plan inválido no se aceptan',async()=>{
 const f=fixture();await backup(f.config,f.api,{now});const m=[...f.jsons.values()].find(v=>v.objectsHash);m.objects[0].original.size='999';
 await assert.rejects(backup(f.config,f.api,{now}),/INVALID_COMPLETE_MANIFEST/);
 const other=fixture();await backup(other.config,other.api,{now});[...other.jsons.values()][0].hash='altered';await assert.rejects(backup(other.config,other.api,{now}),/INVALID_PLAN/);
});
test('inventario vacío, duplicado, demasiado grande o sin checksum falla sin copiar',async()=>{
 const f=fixture();for(const records of [[],[f.source[0],f.source[0]],[{...f.source[0],crc32c:''}]]){
  const api={...f.api,list:async()=>records};await assert.rejects(backup(f.config,api,{now}));assert.equal(f.copies.size,0);
 }
 assert.throws(()=>inventory(f.source,{...f.config,maxBytes:1}),/BYTE_LIMIT/);assert.throws(()=>inventory(f.source,{...f.config,maxObjects:1}),/OBJECT_LIMIT/);
});
test('fecha dominicana, no UTC, decide si hay copia semanal',async()=>{
 const f=fixture();const out=await backup(f.config,f.api,{now:new Date('2026-11-29T02:00:00Z')});assert.deepEqual(out.layers.map(r=>r.layer),['daily']);
});
test('JSON API pagina todo y rechaza un cursor repetido',async()=>{
 let n=0;const storage=storageTransport(cfg(),{fetcher:async()=>new Response(JSON.stringify(++n===1?{items:[{name:'one'}],nextPageToken:'next'}:{items:[{name:'two'}]}))});
 assert.deepEqual((await storage.list('demo-lda-source')).map(r=>r.name),['one','two']);
 const bad=storageTransport(cfg(),{fetcher:async()=>new Response(JSON.stringify({nextPageToken:'same'}))});await assert.rejects(bad.list('demo-lda-source'),/REPEATED_LIST_CURSOR/);
});
test('rewrite exige generación original y destino nuevo, sin operaciones de borrado',async()=>{
 const urls=[];let posts=0;const c=cfg(),s={name:'a/b?#',generation:'12',metageneration:'3'};
 const api=storageTransport(c,{fetcher:async(url,options)=>{urls.push({url:String(url),method:options.method||'GET'});if(options.method==='POST'){posts++;return new Response(JSON.stringify(posts===1?{done:false,rewriteToken:'continuation'}:{done:true}));}return new Response(JSON.stringify({name:'dest',generation:'4'}));}});
 await api.rewrite(c.source,s,c.destination,'dest',{metadata:{backupSchema:'1'}});
 const first=new URL(urls[0].url);assert.equal(first.searchParams.get('sourceGeneration'),'12');assert.equal(first.searchParams.get('ifSourceMetagenerationMatch'),'3');assert.equal(first.searchParams.get('ifGenerationMatch'),'0');assert.match(first.pathname,/a%2Fb%3F%23/);assert.ok(urls.every(u=>['POST','GET'].includes(u.method)));
});
test('errores HTTP no imprimen cuerpo del proveedor ni credenciales',async()=>{
 const api=storageTransport(cfg(),{fetcher:async()=>new Response('sensitive-token-and-file-name',{status:403})});await assert.rejects(api.list('demo-lda-source'),error=>error.message==='BACKUP_HTTP_403');
});
test('transporte rechaza cualquier escritura al origen y lectura de bucket ajeno',async()=>{
 let calls=0;const c=cfg(),api=storageTransport(c,{fetcher:async()=>{calls++;throw Error('Must not connect');}});
 await assert.rejects(api.createJson(c.source,'x',{}),/DESTINATION_WRITES_ONLY/);
 await assert.rejects(api.rewrite(c.source,{},c.source,'x',{}),/DESTINATION_WRITES_ONLY/);
 await assert.rejects(api.list('other-bucket'),/UNEXPECTED_READ_BUCKET/);assert.equal(calls,0);
});
test('modo cloud exige destino privado, retención y región sin configurar servicios',async()=>{
 const c=configuration({BACKUP_MODE:'cloud',GOOGLE_CLOUD_PROJECT:'lifedecoart-hub',CLOUD_RUN_JOB:'prepared-only',CLOUD_RUN_EXECUTION:'execution-test',BACKUP_SOURCE_BUCKET:'lifedecoart-hub.firebasestorage.app',BACKUP_DESTINATION_BUCKET:'lifedecoart-hub-backup-example'});
 assert.equal(c.runId,'scheduled');
 const valid={location:'US-EAST1',storageClass:'STANDARD',iamConfiguration:{publicAccessPrevention:'enforced',uniformBucketLevelAccess:{enabled:true}},softDeletePolicy:{retentionDurationSeconds:'604800'},lifecycle:{rule:[{action:{type:'Delete'},condition:{age:30,matchesPrefix:['daily/']}},{action:{type:'Delete'},condition:{age:84,matchesPrefix:['weekly/']}}]}};
 for(const mutate of [()=>{},d=>{d.iamConfiguration.publicAccessPrevention='inherited';},d=>{d.versioning={enabled:true};},d=>{d.lifecycle.rule[1].condition.age=7;},d=>{d.location='US-WEST1';}]){
  const destination=structuredClone(valid);mutate(destination);const calls=[];
  const api=storageTransport(c,{tokenProvider:async()=> 'synthetic',fetcher:async(url,options)=>{calls.push(options.method||'GET');return new Response(JSON.stringify(String(url).endsWith(c.source)?{location:'US-EAST1'}:destination));}});
  if(JSON.stringify(destination)===JSON.stringify(valid))assert.equal((await api.verifyEnvironment()).configurationVerified,true);else await assert.rejects(api.verifyEnvironment());
  assert.ok(calls.every(m=>m==='GET'));
 }
});
test('precondición fallida no sobrescribe destino ni publica un éxito falso',async()=>{
 const c=cfg(),requests=[];const api=storageTransport(c,{fetcher:async(url,options)=>{requests.push(options.method||'GET');return new Response('',{status:options.method==='POST'?412:404});}});
 await assert.rejects(api.rewrite(c.source,{name:'source',generation:'1',metageneration:'1'},c.destination,'dest',{}),/SOURCE_PRECONDITION_FAILED/);
 assert.deepEqual(requests,['POST','GET']);assert.equal(await api.createJson(c.destination,'existing',{}),false);
});
test('un manifiesto completo no admite recuento o fecha alterados',async()=>{
 for(const mutate of [m=>{m.bytes=999;},m=>{m.layer='weekly';},m=>{m.date='2020-01-01';}]){
  const f=fixture();await backup(f.config,f.api,{now});mutate([...f.jsons.values()].find(v=>v.objectsHash));await assert.rejects(backup(f.config,f.api,{now}),/INVALID_COMPLETE_MANIFEST/);
 }
});
