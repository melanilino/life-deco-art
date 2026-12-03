import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
async function load(id,legacy,entities){
  const html=await readFile(new URL('../Productos.dc.html',import.meta.url),'utf8');
  const code=html.match(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/)[1].replace(/await import\([^)]*\)/g,'this.testCms');
  let redirect=null;
  const ctx={DCLogic:class{setState(v){this.state={...this.state,...v};}},URLSearchParams,window:{innerWidth:1200,addEventListener(){},location:{search:`?id=${id}`,replace(url){redirect=url;}}},console};
  vm.runInNewContext(code+'\nthis.Component=Component;',ctx);
  const c=new ctx.Component();c.testCms={getPageContent:async page=>page==='tienda'?{products:legacy}:{},getEntities:async()=>entities};
  await c.componentDidMount();return {state:c.state,redirect};
}
test('la ficha resuelve un producto nuevo de entidad junto a productos heredados',async()=>{
  const result=await load('nuevo',[{id:'viejo',name:'Anterior'}],[{id:'nuevo',name:'Nuevo',price:12,status:'Publicado'}]);
  assert.equal(result.redirect,null);assert.equal(result.state.product.id,'nuevo');assert.equal(result.state.allProducts.length,2);
});
test('un producto archivado no revive desde la copia heredada',async()=>{
  const result=await load('viejo',[{id:'viejo',name:'Anterior',status:'Publicado'}],[{id:'viejo',status:'Archivado'}]);
  assert.equal(result.redirect,'/tienda');assert.equal(result.state.product,null);
});
test('se mantienen los ajustes visuales de la copia de página',async()=>{
  const result=await load('p1',[{id:'p1',name:'Propio',imageAdjustments:{imageUrl:{scale:1.2}}}],[{id:'p1',name:'Entidad',status:'Publicado'}]);
  assert.equal(result.state.product.name,'Propio');assert.equal(result.state.product.imageAdjustments.imageUrl.scale,1.2);
});
