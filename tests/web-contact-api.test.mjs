import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../api/contact.js',import.meta.url),'utf8');
const valid={name:'Prueba local',email:'test@example.invalid',type:'Otro',message:'Solo fixture; no se envía.'};
function harness(upstream={ok:true,json:async()=>({result:'success'})}) {
  let calls=0,sent;
  let now=0;
  const ctx={module:{exports:{}},require:createRequire(import.meta.url),Date:{now:()=>now},AbortSignal,fetch:async(url,options)=>{
    calls++;assert.ok(url.startsWith('https://script.google.com/macros/s/'));sent=JSON.parse(options.body);
    if(upstream instanceof Error)throw upstream;return upstream;
  }};
  vm.runInNewContext(source,ctx);
  return { advance(ms){now+=ms;},async run(request={}){
    const result={headers:{},setHeader(k,v){this.headers[k]=v;},status(v){this.code=v;return this;},json(v){this.body=v;return this;}};
    await ctx.module.exports({method:'POST',headers:{origin:'https://lifedecoart.com'},body:valid,...request},result);
    return {result,calls,sent};
  }};
}
const run=(upstream,request)=>harness(upstream).run(request);
test('contacto confirma únicamente el resultado success del receptor verificado',async()=>{
  const {result,calls,sent}=await run(undefined,{body:{...valid,to:'otro@example.invalid'}});
  assert.equal(calls,1);assert.equal(result.code,202);assert.equal(result.body.ok,true);assert.deepEqual(sent,valid);assert.equal(result.headers['Cache-Control'],'no-store');
});
test('errores HTTP, HTML, falta de confirmación y timeout nunca se convierten en éxito',async()=>{
  for(const response of [{ok:false},{ok:true,json:async()=>({result:'error'})},{ok:true,json:async()=>{throw Error('HTML');}},new Error('Timeout')]) {
    const {result}=await run(response);assert.equal(result.code,502);assert.notEqual(result.body.ok,true);
  }
});
test('rechaza datos inválidos antes de contactar Apps Script',async()=>{
  for(const body of [null,[], '{', {...valid,email:'a\r\nb@example.invalid'},{...valid,message:''},{...valid,name:'x'.repeat(201)}]){
    const {result,calls}=await run(undefined,{body});assert.equal(result.code,400);assert.equal(calls,0);
  }
});
test('rechaza origen ajeno, método y exceso de tamaño sin enviar correos',async()=>{
  for(const [request,expected] of [[{method:'GET'},405],[{headers:{origin:'https://otro.example'}},403],[{headers:{origin:'https://lifedecoart.com','content-length':'70000'}},413]]){
    const {result,calls}=await run(undefined,request);assert.equal(result.code,expected);assert.equal(calls,0);
  }
});
test('el campo trampa vacío conserva el envío legítimo y el campo lleno no llega al receptor',async()=>{
  const accepted=await run(undefined,{body:{...valid,website:''}});
  assert.equal(accepted.result.code,202);assert.deepEqual(accepted.sent,valid);
  for(const website of ['https://example.invalid',[],123]){
    const rejected=await run(undefined,{body:{...valid,website}});
    assert.equal(rejected.result.code,400);assert.equal(rejected.calls,0);
  }
});
test('rechaza el patrón de texto aleatorio en ambos campos sin bloquear un nombre atípico',async()=>{
  const random={...valid,name:'qUHVWvuNKjdyTNDD',message:'sLumSdgBzhNqMwZbMUT'};
  const rejected=await run(undefined,{body:random});
  assert.equal(rejected.result.code,400);assert.equal(rejected.calls,0);
  const accepted=await run(undefined,{body:{...valid,name:random.name}});
  assert.equal(accepted.result.code,202);assert.equal(accepted.calls,1);
});
test('limita cinco intentos válidos por IP en diez minutos y permite otros visitantes',async()=>{
  const h=harness();
  const request=ip=>({headers:{origin:'https://lifedecoart.com','x-vercel-forwarded-for':ip}});
  for(let i=0;i<5;i++)assert.equal((await h.run(request('192.0.2.10'))).result.code,202);
  const blocked=await h.run(request('192.0.2.10'));
  assert.equal(blocked.result.code,429);assert.equal(blocked.result.headers['Retry-After'],'600');assert.equal(blocked.calls,5);
  assert.equal((await h.run(request('192.0.2.11'))).result.code,202);
  h.advance(600000);
  assert.equal((await h.run(request('192.0.2.10'))).result.code,202);
});
test('traduce el límite del receptor existente a una respuesta 429 útil',async()=>{
  const {result}=await run({ok:true,json:async()=>({result:'error',reason:'rate'})});
  assert.equal(result.code,429);assert.equal(result.headers['Retry-After'],'600');
});
