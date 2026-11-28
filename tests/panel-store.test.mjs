import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs/promises';
import * as domain from '../panel/domain.mjs';import * as recovery from '../panel/recovery.mjs';
import * as financial from '../panel/financial-contract.mjs';

test('A04 la copia incluye todas las páginas de Marketing sin modificar el estado',async()=>{
 const calls=[];
 const h=await harness({backupFetch:async(url,options)=>{
  assert.equal(options.headers.Authorization,'Bearer fixture-token');assert.equal(options.cache,'no-store');
  const q=new URL(url,'https://example.invalid').searchParams,collection=q.get('collection'),page=q.get('page');
  calls.push([collection,page]);
  return Response.json({collection,rows:[{id:page?'second':'first',data:{fixture:true}}],next:collection==='marketingSubscribers'&&!page?'next':''});
 }});
 const before=JSON.stringify([...h.docs]);const backup=await h.store.exportBackup(false);
 assert.equal(JSON.stringify([...h.docs]),before);assert.equal(calls.length,8);
 assert.equal(backup.marketing.collections.marketingSubscribers.length,2);
 assert.equal(Object.keys(backup.marketing.collections).length,7);assert.equal(backup.includesFiles,false);
 assert.equal(backup.marketing.consistency,'sequential-read-not-transactional');
});
test('A04 una página fallida o repetida cancela la copia',async()=>{
 const failed=await harness({backupFetch:async()=>new Response('',{status:503})});
 await assert.rejects(failed.store.exportBackup(false),/completar la copia/);
 const repeated=await harness({backupFetch:async url=>Response.json({collection:new URL(url,'https://example.invalid').searchParams.get('collection'),rows:[],next:'same'})});
 await assert.rejects(repeated.store.exportBackup(false),/paginación/);
});
test('A04 cambiar de cuenta durante la exportación cancela la copia',async()=>{
 let h;h=await harness({backupFetch:async url=>{h.changeUser();return Response.json({collection:new URL(url,'https://example.invalid').searchParams.get('collection'),rows:[],next:''});}});
 await assert.rejects(h.store.exportBackup(false),/sesión cambió/);
});

test('A07 configura persistencia de sesión antes de ingresar y falla de forma cerrada',async()=>{
 const h=await harness();assert.deepEqual(h.authCalls,['SESSION']);
 await h.store.login('fixture@example.invalid','fixture-only');assert.deepEqual(h.authCalls,['SESSION','login']);
 await assert.rejects(harness({persistenceFails:true}),/PERSISTENCE_TEST/);
});

test('A15 el almacén real rechaza localhost y vistas previas antes de iniciar sesión',async()=>{
 for(const hostname of ['localhost','127.0.0.1','fixture.vercel.app','lifedecoart.com.example.invalid'])await assert.rejects(harness({hostname}),/entorno no puede conectarse/);
 const h=await harness({hostname:'www.lifedecoart.com'});assert.deepEqual(h.authCalls,['SESSION']);
});

test('A07 salir invalida inmediatamente el acceso local a los registros',async()=>{
 const h=await harness();await h.store.load();await h.store.logout();
 await assert.rejects(h.store.load(),/Inicia sesión/);
 await assert.rejects(h.store.commit({action:'save',kind:'clients',data:{name:'No guardar'}}),/Espera/);
 assert.equal([...h.docs.keys()].filter(path=>path.includes('/records/')).length,0);
});

test('imagen de correo usa la ruta de la cuenta y obtiene un enlace de lectura',async()=>{
 const h=await harness();await h.store.load();
 const image=await h.store.uploadEmailImage(new File(['image-fixture'],'mi-logo.png',{type:'image/png'}));
 assert.match(image.path,/^panel-private\/owner\//);
 assert.equal(image.fileName,'mi-logo.png');assert.match(image.url,/^https:\/\/example.invalid\/image\/panel-private\/owner\//);
 assert.equal(h.uploadMetadata.customMetadata.purpose,'email-public-image');
 await assert.rejects(h.store.uploadEmailImage(new File(['pdf'],'archivo.pdf',{type:'application/pdf'})),/imagen PNG/);
 await assert.rejects(h.store.uploadEmailImage({size:16*1024*1024,type:'image/png'}),/15 MB/);
 await assert.rejects(h.store.uploadEmailImage({size:15*1024*1024,type:'image/png'}),/menos de 15 MB/);
});

test('A02 los adjuntos ordinarios quedan identificados como privados y no devuelven URL pública',async()=>{
 const h=await harness();await h.store.load();
 const asset=await h.store.upload(new File(['fixture'],'ficticio.pdf',{type:'application/pdf'}));
 assert.equal(h.uploadMetadata.customMetadata.purpose,'hub-private');assert.equal(Object.hasOwn(asset,'url'),false);
 await assert.rejects(h.store.upload(new File(['fixture'],'ficticio.pdf',{type:'application/pdf'}),'other'),/Uso del archivo/);
});

test('imagen de correo no entrega el enlace si cambia la cuenta durante la subida',async()=>{
 const h=await harness({changeUserOnUpload:true});await h.store.load();
 await assert.rejects(h.store.uploadEmailImage(new File(['image-fixture'],'logo.png',{type:'image/png'})),/sesión cambió/);
});

async function harness({changeUserOnUpload=false,backupFetch=fetch,persistenceFails=false,hostname='lifedecoart.com',savedDocs,savedSession=new Map(),storageFails=false}={}){
 const authCalls=[];const docs=savedDocs||new Map([['panelAccess/owner',{enabled:true}]]);let fail=false,loseResponse=false,uploads=0,uploadMetadata;let listener;const user={uid:'owner',getIdToken:async()=>'fixture-token'};
 const snap=path=>({exists:()=>docs.has(path),data:()=>structuredClone(docs.get(path))});
 const firestore={getFirestore:()=>({}),doc:(_,...parts)=>parts.join('/'),collection:(_,...parts)=>parts.join('/'),getDoc:async path=>snap(path),getDocs:async path=>({docs:[...docs].filter(([p])=>p.startsWith(path+'/')).map(([p,v])=>({id:p.split('/').at(-1),data:()=>structuredClone(v)}))}),runTransaction:async(_db,fn)=>{const writes=[];const result=await fn({get:async path=>snap(path),set:(path,value)=>writes.push([path,structuredClone(value)]),delete:path=>writes.push([path,null])});if(fail)throw Error('NETWORK_TEST');for(const [p,v]of writes)if(v===null)docs.delete(p);else docs.set(p,v);if(loseResponse&&writes.some(([p])=>p.includes('/history/'))){loseResponse=false;throw Error('LOST_COMMIT_RESPONSE');}return result;}};
 const sessionStorage={getItem:key=>{if(storageFails)throw Error('BLOCKED');return savedSession.get(key)??null;},setItem:(key,value)=>{if(storageFails)throw Error('BLOCKED');savedSession.set(key,value);},removeItem:key=>savedSession.delete(key)};
 const ctx=vm.createContext({console,structuredClone,TextEncoder,crypto,navigator:{onLine:true},location:{hostname,protocol:'https:'},sessionStorage,Blob,File,fetch:backupFetch,URLSearchParams});
 const exports={app:{initializeApp:()=>({}),getApps:()=>[]},auth:{getAuth:()=>({}),setPersistence:async(_auth,p)=>{authCalls.push(p.type);if(persistenceFails)throw Error('PERSISTENCE_TEST');},browserSessionPersistence:{type:'SESSION'},signInWithEmailAndPassword:async()=>{authCalls.push('login');},signOut:async()=>listener(null),onAuthStateChanged:(_a,fn)=>{listener=fn;fn(user);return ()=>{};},sendPasswordResetEmail:async()=>{}},firestore,storage:{getStorage:()=>({}),ref:(_s,p)=>p,uploadBytes:async(_ref,_file,metadata)=>{uploadMetadata=metadata;uploads++;if(changeUserOnUpload)listener({uid:"other-owner"});},getDownloadURL:async path=>'https://example.invalid/image/'+path,getBlob:async()=>new Blob(['test'],{type:'image/png'})},domain,recovery,financial,config:{firebaseConfig:{}}};
 const source=await fs.readFile(new URL('../panel/store.mjs',import.meta.url),'utf8');const module=new vm.SourceTextModule(source,{context:ctx});
 await module.link(async spec=>{const group=spec.includes('firebase-app')?'app':spec.includes('firebase-auth')?'auth':spec.includes('firebase-firestore')?'firestore':spec.includes('firebase-storage')?'storage':spec.includes('domain.mjs')?'domain':spec.includes('recovery.mjs')?'recovery':spec.includes('financial-contract')?'financial':'config';const values=exports[group];return new vm.SyntheticModule(Object.keys(values),function(){for(const [k,v]of Object.entries(values))this.setExport(k,v);},{context:ctx});});await module.evaluate();module.namespace.observeAuth(()=>{});
 return {store:module.namespace,docs,savedSession,authCalls,get uploads(){return uploads;},get uploadMetadata(){return uploadMetadata;},changeUser:()=>listener({uid:'other-owner'}),set fail(value){fail=value;},set loseResponse(value){loseResponse=value;}};
}

test('A01 recargar tras perder la respuesta recupera el recibo sin duplicar el cobro',async()=>{
 const first=await harness();await first.store.load();
 const cmd={action:'finance-entry',data:{name:'Ingreso privado ficticio',category:'Prueba',direction:'income',amount:10,date:'2026-11-27',method:'Efectivo'}};
 first.loseResponse=true;await assert.rejects(first.store.commit(cmd),/LOST_COMMIT_RESPONSE/);
 assert.equal(first.savedSession.size,1);assert.doesNotMatch(JSON.stringify([...first.savedSession]),/Ingreso privado|Efectivo|amount/);
 const before=JSON.stringify([...first.docs]);
 const reloaded=await harness({savedDocs:first.docs,savedSession:first.savedSession});await reloaded.store.load();
 const result=await reloaded.store.commit(cmd);assert.equal(result.replayed,true);assert.equal(result.state.version,1);
 assert.equal(JSON.stringify([...first.docs]),before);assert.equal(first.savedSession.size,0);
 const legitimate=await reloaded.store.commit(cmd);assert.equal(legitimate.state.version,2);assert.notEqual(legitimate.result,result.result);
});

test('A01 almacenamiento de sesión bloqueado detiene el guardado antes de escribir',async()=>{
 const h=await harness({storageFails:true});await h.store.load();
 await assert.rejects(h.store.commit({action:'save',kind:'clients',data:{name:'Ficticio'}}),/almacenamiento de sesión/);
 assert.equal([...h.docs.keys()].filter(p=>p.startsWith('panelData/')).length,0);
});

test('A01 recuperación repetida sin cambios no escribe; numeración superior sí conserva evidencia',async()=>{
 const h=await harness();await h.store.load();
 const backup={format:'life-deco-art-panel',schema:1,owner:'owner',state:domain.emptyState(),files:[]};
 const before=JSON.stringify([...h.docs]);const noChange=await h.store.restoreBackup(backup);
 assert.equal(noChange.count,0);assert.equal(noChange.state.version,0);assert.equal(JSON.stringify([...h.docs]),before);
 backup.state.counters.invoices=42;
 const reserve=await h.store.restoreBackup(backup);assert.equal(reserve.count,0);assert.equal(reserve.state.counters.invoices,42);assert.equal(reserve.state.version,1);
 assert.equal([...h.docs.keys()].filter(p=>p.includes('/history/')).length,1);
 const saved=JSON.stringify([...h.docs]);await h.store.restoreBackup(backup);assert.equal(JSON.stringify([...h.docs]),saved);
});

test('A01 respuesta perdida después del commit conserva intención, resultado, versión y recibo únicos',async()=>{
 const h=await harness();await h.store.load();const cmd={action:'finance-entry',data:{name:'Ingreso ficticio',category:'Prueba',direction:'income',amount:10,date:'2026-11-27',method:'Efectivo'}};
 h.loseResponse=true;await assert.rejects(h.store.commit(cmd),/LOST_COMMIT_RESPONSE/);
 const before=JSON.stringify([...h.docs]),receipt=[...h.docs].find(([p])=>p.includes('/history/'))[1];
 const retried=await h.store.commit(cmd);assert.equal(retried.replayed,true);assert.equal(retried.result,receipt.result);
 assert.equal(JSON.stringify([...h.docs]),before);assert.equal(retried.state.version,1);
 assert.equal([...h.docs.values()].filter(r=>r.kind==='payments').length,1);
});
test('A01 reintento explícito se comprueba antes de validar de nuevo un saldo agotado',async()=>{
 const h=await harness();await h.store.load();
 const client=(await h.store.commit({action:'save',kind:'clients',data:{name:'Ficticio'}})).result;
 const order=(await h.store.commit({action:'save',kind:'orders',data:{name:'Pedido',clientId:client,lines:[{description:'Pieza',quantity:1,price:10}]}})).result;
 const cmd={action:'payment',target:order,amount:10,date:'2026-11-27',method:'Efectivo'};
 const first=await h.store.commit(cmd,{operationId:'stable-payment'}),before=JSON.stringify([...h.docs]);
 const second=await h.store.commit(cmd,{operationId:'stable-payment'});
 assert.equal(second.replayed,true);assert.equal(second.result,first.result);assert.equal(JSON.stringify([...h.docs]),before);
 await assert.rejects(h.store.commit({...cmd,amount:5},{operationId:'stable-payment'}),/otra intención/);
 assert.equal(JSON.stringify([...h.docs]),before);
});
test('A01 dos operaciones legítimas iguales tienen IDs distintos y no se confunden con un reintento',async()=>{
 const h=await harness();await h.store.load();const cmd={action:'save',kind:'clients',data:{name:'Ficticio'}};
 const a=await h.store.commit(cmd),b=await h.store.commit(cmd);assert.notEqual(a.result,b.result);assert.equal(b.state.version,2);
 assert.equal([...h.docs.keys()].filter(p=>p.includes('/history/')).length,2);
});
test('A01 el recibo repetido no retrocede una vista que ya tiene otra operación confirmada',async()=>{
 const h=await harness();await h.store.load();const cmd={action:'save',kind:'clients',data:{name:'Ficticio'}};
 await h.store.commit(cmd,{operationId:'first-intent'});await h.store.commit({...cmd,data:{name:'Otro ficticio'}});
 const replay=await h.store.commit(cmd,{operationId:'first-intent'});assert.equal(replay.state.version,2);
 assert.equal(Object.keys(replay.state.records).length,2);
 await assert.rejects(h.store.commit(cmd,{operationId:'../invalid'}),/no válido/);
});

test('recuperación demasiado grande se rechaza antes de subir adjuntos o guardar registros',async()=>{
 const h=await harness(),state=domain.emptyState();
 state.records=Object.fromEntries(Array.from({length:4},(_,i)=>['c'+i,{id:'c'+i,kind:'clients',name:'Prueba',notes:'x'.repeat(300000)}]));
 const path='panel-private/owner/previous';state.records.r={id:'r',kind:'resources',name:'Adjunto',path};
 const backup={format:'life-deco-art-panel',schema:1,owner:'owner',state,files:[{resourceId:'r',path,fileName:'prueba.png',data:'data:image/png;base64,AA=='}]};
 await assert.rejects(h.store.restoreBackup(backup),/tamaño de su historial/);
 assert.equal(h.uploads,0);assert.equal([...h.docs.keys()].filter(p=>p.startsWith('panelData/')).length,0);
});

test('recuperación de WOFF2 guarda el recurso en ruta nueva con su MIME y recibo',async()=>{
 const h=await harness(),state=domain.emptyState(),path='panel-private/owner/font-old';
 state.records.r={id:'r',kind:'resources',name:'Tipografía',path};
 const result=await h.store.restoreBackup({format:'life-deco-art-panel',schema:1,owner:'owner',state,files:[{resourceId:'r',path,fileName:'prueba.woff2',data:'data:font/woff2;base64,AA=='}]});
 assert.equal(result.count,1);assert.equal(h.uploads,1);assert.equal(result.state.records.r.mime,'font/woff2');
 assert.notEqual(result.state.records.r.path,path);assert.equal(result.state.records.r.size,1);
 const receipt=[...h.docs].find(([p])=>p.includes('/history/'))[1];
 assert.equal(receipt.after.r.path,result.state.records.r.path);assert.equal(receipt.version,1);
});
test('transacción conserva registro, secuencia e historial juntos',async()=>{const h=await harness();await h.store.load();await h.store.commit({action:'save',kind:'clients',data:{name:'Prueba'}});assert.equal(h.docs.get('panelData/owner/meta/state').version,1);assert.equal([...h.docs.keys()].filter(k=>k.includes('/records/')).length,1);assert.equal([...h.docs.keys()].filter(k=>k.includes('/history/')).length,1);});
test('fallo de transacción no guarda parcialmente ni adelanta la vista',async()=>{const h=await harness();await h.store.load();h.fail=true;await assert.rejects(h.store.commit({action:'save',kind:'clients',data:{name:'Prueba'}}),/NETWORK_TEST/);assert.equal(h.docs.size,1);h.fail=false;const r=await h.store.commit({action:'save',kind:'clients',data:{name:'Prueba'}});assert.equal(r.state.version,1);});
test('pestaña obsoleta no sobrescribe otra sesión',async()=>{const h=await harness();await h.store.load();h.docs.set('panelData/owner/meta/state',{...domain.emptyState(),version:5});await assert.rejects(h.store.commit({action:'save',kind:'clients',data:{name:'Prueba'}}),/otra ventana/);assert.equal(h.docs.get('panelData/owner/meta/state').version,5);});
test('usuario no habilitado no carga el panel',async()=>{const h=await harness();h.docs.set('panelAccess/owner',{enabled:false});await assert.rejects(h.store.load(),/PANEL_ACCESS_PENDING/);});

test('avance y espera del pedido se guardan juntos y un fallo no deja una etapa parcial',async()=>{
 const h=await harness();await h.store.load();const client=await h.store.commit({action:'save',kind:'clients',data:{name:'Cliente ficticio'}}),order=await h.store.commit({action:'save',kind:'orders',data:{name:'Pedido ficticio',clientId:client.result,due:'2026-11-05'}}),before=h.docs.get('panelData/owner/records/'+order.result),logs=[...h.docs.keys()].filter(p=>p.includes('/history/')).length;
 h.fail=true;await assert.rejects(h.store.commit({action:'order-progress',id:order.result,stage:'producción',waiting:true}),/NETWORK_TEST/);assert.deepEqual(h.docs.get('panelData/owner/records/'+order.result),before);
 h.fail=false;const result=await h.store.commit({action:'order-progress',id:order.result,stage:'producción',waiting:true});assert.equal(result.state.records[order.result].stage,'producción');assert.equal(result.state.records[order.result].condition,'esperando cliente');assert.equal([...h.docs.keys()].filter(p=>p.includes('/history/')).length,logs+1);
});

test('registro financiero y pago se guardan juntos o ninguno ante un fallo',async()=>{
 const h=await harness();await h.store.load();const cmd={action:'finance-entry',data:{name:'Ingreso atómico',direction:'income',category:'Prueba',amount:100,date:'2026-09-26',method:'Efectivo'}};
 h.fail=true;await assert.rejects(h.store.commit(cmd),/NETWORK_TEST/);assert.equal(h.docs.size,1);
 h.fail=false;const result=await h.store.commit(cmd);assert.equal(domain.list(result.state,'expenses').length,1);assert.equal(domain.list(result.state,'payments').length,1);assert.equal(domain.cashflow(result.state).entries.length,1);assert.equal([...h.docs.keys()].filter(k=>k.includes('/history/')).length,1);
});

test('cobro de suscripción se guarda completo y con autor, o no se guarda nada',async()=>{const h=await harness();await h.store.load();const created=await h.store.commit({action:'admin-subscription',data:{name:'Suscripción de prueba',cost:100,currency:'DOP',frequency:'mensual',status:'activo',renewal:'2026-10-28'}});const before=[...h.docs].length;h.fail=true;await assert.rejects(h.store.commit({action:'admin-charge',id:created.result,data:{mode:'new',period:'2026-10-28',date:'2026-10-28',amount:100,method:'Tarjeta'}}),/NETWORK_TEST/);assert.equal(h.docs.size,before);h.fail=false;const result=await h.store.commit({action:'admin-charge',id:created.result,data:{mode:'new',period:'2026-10-28',date:'2026-10-28',amount:100,method:'Tarjeta'}});assert.equal(domain.list(result.state,'payments').length,1);const logs=[...h.docs].filter(([p])=>p.includes('/history/')).map(([,v])=>v);assert.ok(logs.every(h=>h.actor.uid==='owner'));});

test('recuperación se detiene si cambia la cuenta durante una subida',async()=>{
 const h=await harness({changeUserOnUpload:true});
 const path='panel-private/owner/old-file';
 const state=domain.emptyState();
 state.records.r={id:'r',kind:'resources',name:'Adjunto ficticio',path};
 const backup={format:'life-deco-art-panel',schema:1,owner:'owner',state,files:[{resourceId:'r',path,fileName:'archivo.png',data:'data:image/png;base64,AA=='}]};
 await assert.rejects(h.store.restoreBackup(backup),/La sesión cambió/);
 assert.equal([...h.docs.keys()].filter(key=>key.startsWith('panelData/')).length,0);
});
