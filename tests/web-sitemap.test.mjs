import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
const source = await readFile(new URL('../api/sitemap.js', import.meta.url), 'utf8');
async function run(products, customFetch) {
  const context = {module:{exports:{}}, URLSearchParams, AbortSignal, fetch:customFetch || (async url => ({ok:true,json:async()=>({fields:url.endsWith('/tienda')?{products}: {}})}))};
  vm.runInNewContext(source,context);
  const result={headers:{},setHeader(k,v){this.headers[k]=v;},status(v){this.code=v;return this;},send(v){this.body=v;}};
  await context.module.exports({},result); return result;
}
test('sitemap rechaza listas mal formadas sin cachear ni lanzar una excepción',async()=>{
  for (const products of [{mapValue:{fields:{}}},{stringValue:'incorrecto'}]) {
    const result=await run(products); assert.equal(result.code,503);assert.equal(result.headers['Cache-Control'],'no-store');
  }
});
test('sitemap incluye entidades paginadas y un archivo prevalece sobre el legado',async()=>{
  const fields=id=>({id:{stringValue:id}});
  const result=await run(undefined,async url=>({ok:true,json:async()=>{
    if(url.endsWith('/tienda'))return {fields:{products:{arrayValue:{values:[{mapValue:{fields:fields('retirado')}}]}}}};
    if(url.includes('/publicEntities/products/'))return url.includes('pageToken=next')
      ? {documents:[{fields:fields('nuevo2')}]}
      : {documents:[{fields:fields('nuevo1')},{fields:{...fields('retirado'),status:{stringValue:'Archivado'}}}],nextPageToken:'next'};
    return {};
  }}));
  assert.equal(result.code,200);assert.match(result.body,/nuevo1/);assert.match(result.body,/nuevo2/);assert.doesNotMatch(result.body,/retirado/);
});
test('sitemap no cachea un catálogo parcial ante fallo de Firebase',async()=>{
  const result=await run(undefined,async()=>({ok:false,status:503}));
  assert.equal(result.code,503);assert.equal(result.headers['Cache-Control'],'no-store');
});
test('sitemap detecta paginación repetida sin quedarse en bucle',async()=>{
  const result=await run(undefined,async url=>({ok:true,json:async()=>url.includes('/publicEntities/')?{nextPageToken:'same'}:{}}));
  assert.equal(result.code,503);
});
test('sitemap admite campos ausentes y listas vacías',async()=>{
  for(const products of [undefined,{arrayValue:{values:[]}}])assert.equal((await run(products)).code,200);
});
test('sitemap mantiene enlaces y codifica identificadores',async()=>{
  const result=await run({arrayValue:{values:[{mapValue:{fields:{id:{stringValue:'p & 1'}}}}]}});
  assert.equal(result.code,200);assert.ok(result.body.includes('id=p%20%26%201'));
});
