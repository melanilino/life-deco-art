import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {collections,backupPage}=require('../marketing/backup.cjs');
const handler=require('../api/marketing.js');
const brandHandler=require('../api/brand-file.js');
const originalEnvironment=process.env.VERCEL_ENV;
before(()=>{process.env.VERCEL_ENV='production';}); // El transporte siempre es ficticio.
after(()=>{if(originalEnvironment===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=originalEnvironment;});

function configured(t){
 for(const [key,value]of Object.entries({MARKETING_SECRET:'fixture-only-'.repeat(4),MARKETING_FIREBASE_PROVIDER:'fixture-provider'})){
  const previous=process.env[key];process.env[key]=value;
  t.after(()=>{if(previous===undefined)delete process.env[key];else process.env[key]=previous;});
 }
}
function response(){return {code:200,setHeader(){},status(code){this.code=code;return this;},json(data){this.data=data;return this;},end(){return this;}};}

test('A15 las API reales no acceden a ningún servicio desde un despliegue preview',async t=>{
 const previous=process.env.VERCEL_ENV;process.env.VERCEL_ENV='preview';
 t.after(()=>{if(previous===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=previous;});
 let calls=0;t.mock.method(globalThis,'fetch',async()=>{calls++;throw Error('No se admite red');});
 for(const environment of ['preview','development',undefined]){
 if(environment===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=environment;
 for(const action of ['backup','flow-save','flow-activate','flow-test','queue','subscribe','unsubscribe']){
  const res=response();await handler({method:'POST',url:`/api/marketing?action=${action}`,headers:{},body:{}},res);assert.equal(res.code,503,action);
 }
 const res=response();await brandHandler({method:'GET',url:'/api/brand-file',headers:{}},res);assert.equal(res.code,503);
 }
 assert.equal(calls,0);
});

test('A04 la ruta de copia exige sesión antes de consultar Marketing',async t=>{
 configured(t);let calls=0;t.mock.method(globalThis,'fetch',async()=>{calls++;throw Error('No debe llamar a la red');});
 const res=response();await handler({method:'GET',url:'/api/marketing?action=backup&collection=marketingSubscribers',headers:{}},res);
 assert.equal(res.code,403);assert.equal(calls,0);
});
test('A04 una exportación autorizada solo lee y no contacta Gmail ni Tasks',async t=>{
 configured(t);const project='lifedecoart-hub',uid='HYMvz06CtsTK1ny44VJRNfLXV0K2';
 const claims=Buffer.from(JSON.stringify({aud:project,iss:`https://securetoken.google.com/${project}`,sub:uid})).toString('base64url');
 const token=`fixture.${claims}.fixture`;const calls=[];
 t.mock.method(globalThis,'fetch',async(url,options={})=>{
  const parsed=new URL(url);calls.push([parsed.hostname,parsed.pathname,options.method||'GET']);
  if(parsed.hostname==='identitytoolkit.googleapis.com')return Response.json({users:[{localId:uid,email:'fixture@example.invalid'}]});
  if(parsed.hostname==='sts.googleapis.com')return Response.json({access_token:'fixture-access',expires_in:3600});
  assert.equal(parsed.hostname,'firestore.googleapis.com');assert.equal(options.method||'GET','GET');
  if(parsed.pathname.endsWith('/panelAccess/'+uid))return Response.json({name:parsed.pathname,fields:{enabled:{booleanValue:true}}});
  assert.ok(parsed.pathname.endsWith('/marketingSubscribers'));assert.equal(parsed.searchParams.get('pageSize'),'1');
  return Response.json({documents:[{name:'fixture/subscriber-id',fields:{record:{stringValue:JSON.stringify({email:'fixture@example.invalid',consents:{fixture:true}})}}}],nextPageToken:'next'});
 });
 const res=response();await handler({method:'GET',url:'/api/marketing?action=backup&collection=marketingSubscribers',headers:{authorization:`Bearer ${token}`,'x-vercel-oidc-token':'fixture-identity'}},res);
 assert.equal(res.code,200,JSON.stringify({error:res.data?.error,calls}));assert.equal(res.data.next,'next');assert.equal(res.data.rows[0].data.consents.fixture,true);
 assert.equal(calls.filter(([host])=>host==='firestore.googleapis.com').length,2);
});

test('A06 otra cuenta no administra Marketing aunque tenga acceso al Hub',async t=>{
 configured(t);let calls=0;t.mock.method(globalThis,'fetch',async()=>{calls++;throw Error('No debe consultar datos');});
 const claims=Buffer.from(JSON.stringify({aud:'lifedecoart-hub',iss:'https://securetoken.google.com/lifedecoart-hub',sub:'other-enabled-fixture'})).toString('base64url');
 for(const [method,action]of [['GET','backup'],['GET','subscribers'],['GET','automations'],['GET','settings'],['POST','flow-save'],['POST','flow-activate'],['POST','prepare-queries'],['POST','send-test']]){
  const res=response();await handler({method,url:`/api/marketing?action=${action}&collection=marketingSubscribers`,headers:{authorization:`Bearer fixture.${claims}.fixture`},body:{}},res);
  assert.equal(res.code,403,action);
 }
 assert.equal(calls,0);
});

test('A06 UID propietario también requiere cuenta verificada y acceso no revocado',async t=>{
 configured(t);const uid='HYMvz06CtsTK1ny44VJRNfLXV0K2';
 const claims=Buffer.from(JSON.stringify({aud:'lifedecoart-hub',iss:'https://securetoken.google.com/lifedecoart-hub',sub:uid})).toString('base64url');
 for(const scenario of ['disabled','different-account','revoked']){
  t.mock.method(globalThis,'fetch',async url=>{
   const host=new URL(url).hostname;
   if(host==='identitytoolkit.googleapis.com')return Response.json({users:[{localId:scenario==='different-account'?'other-fixture':uid,disabled:scenario==='disabled',email:'fixture@example.invalid'}]});
   if(host==='sts.googleapis.com')return Response.json({access_token:'fixture-access',expires_in:3600});
   assert.equal(host,'firestore.googleapis.com');assert.ok(new URL(url).pathname.endsWith('/panelAccess/'+uid));
   return Response.json({name:`fixture/panelAccess/${uid}`,fields:{enabled:{booleanValue:false}}});
  });
  const res=response();await handler({method:'GET',url:'/api/marketing?action=settings',headers:{authorization:`Bearer fixture.${claims}.fixture`,'x-vercel-oidc-token':'fixture-identity'}},res);
  assert.equal(res.code,403,scenario);t.mock.restoreAll();
 }
});

test('A04 exporta páginas de todas las colecciones de Marketing sin escrituras',async()=>{
 const calls=[];const db={list:async(path,page,size)=>{calls.push({path,page,size});return {rows:[{id:'fixture',data:{fixture:true}}],next:'next-page'};}};
 for(const collection of collections){const page=await backupPage(db,collection);assert.equal(page.collection,collection);assert.equal(page.next,'next-page');assert.deepEqual(page.rows,[{id:'fixture',data:{fixture:true}}]);}
 await backupPage(db,'marketingSubscribers','next-page');
 assert.equal(calls.length,8);assert.deepEqual(calls.at(-1),{path:'marketingSubscribers',page:'next-page',size:1});
});
test('A04 rechaza rutas ajenas y falla si una página no se puede leer',async()=>{
 const db={list:async()=>{throw Error('READ_FAILURE');}};
 await assert.rejects(backupPage(db,'panelData/owner/records'),/colección/);
 await assert.rejects(backupPage(db,'marketingSettings','x'.repeat(8193)),/colección/);
 await assert.rejects(backupPage(db,'marketingSettings'),/READ_FAILURE/);
});
