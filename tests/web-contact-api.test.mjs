import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../api/contact.js',import.meta.url),'utf8');
const valid={name:'Prueba local',email:'test@example.invalid',type:'Otro',message:'Solo fixture; no se envía.'};
async function run(upstream={ok:true,json:async()=>({result:'success'})},request={}) {
  let calls=0,sent;
  const ctx={module:{exports:{}},AbortSignal,fetch:async(url,options)=>{
    calls++;assert.ok(url.startsWith('https://script.google.com/macros/s/'));sent=JSON.parse(options.body);
    if(upstream instanceof Error)throw upstream;return upstream;
  }};
  vm.runInNewContext(source,ctx);
  const result={headers:{},setHeader(k,v){this.headers[k]=v;},status(v){this.code=v;return this;},json(v){this.body=v;return this;}};
  await ctx.module.exports({method:'POST',headers:{origin:'https://lifedecoart.com'},body:valid,...request},result);
  return {result,calls,sent};
}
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
