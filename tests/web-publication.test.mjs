import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
async function component(file,search='?id=b1') {
  const html=await readFile(new URL(`../${file}`,import.meta.url),'utf8');
  const logic=html.match(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/)[1].replace(/await import\([^)]*\)/g,'this.testCms');
  const ctx={DCLogic:class{setState(value){this.state={...this.state,...(typeof value==='function'?value(this.state):value)};}},URLSearchParams,
    window:{innerWidth:1200,location:{search,pathname:'/blog'}},document:{querySelector:()=>null},console};
  vm.runInNewContext(logic+'\nthis.Component=Component;',ctx);return new ctx.Component();
}
test('un post archivado por entidad no revive desde su copia publicada heredada',async()=>{
  const c=await component('Blog Post.dc.html');
  c.testCms={getPageContent:async()=>({blog:[{id:'b1',title:'Texto antiguo',content:'<p>Anterior</p>',status:'Publicado'}]}),
    getEntities:async(type,options)=>{assert.equal(options.includeDrafts,true);return [{id:'b1',status:'Archivado'}];},sanitizeRichHtml:value=>value};
  await c.componentDidMount();
  assert.equal(c.renderVals().notFound,true);
});
test('un post publicado continúa disponible y un borrador no aparece',async()=>{
  for(const status of ['Publicado','Activo','Borrador','Archivado','Desconocido']){
    const c=await component('Blog Post.dc.html');c.setDocumentMeta=()=>{};
    c.testCms={getPageContent:async()=>({blog:[{id:'b1',title:'Artículo',content:'<p>Texto</p>',status}]}),getEntities:async()=>[],sanitizeRichHtml:value=>value};
    await c.componentDidMount();assert.equal(c.renderVals().notFound,!['Publicado','Activo'].includes(status));
  }
});
test('Aprende conserva el estado archivado de entidad sobre la copia de página',async()=>{
  const c=await component('Aprende.dc.html');
  c.testCms={getPageContent:async id=>id==='aprende'?{blog:[{id:'b1',status:'Publicado'}]}:{},
    getEntities:async(type,options)=>{assert.equal(options.includeDrafts,true);return type==='posts'?[{id:'b1',status:'Archivado'}]:[];}};
  await c.loadLive();assert.equal(c.state.aprendeLive.blog[0].status,'Archivado');
});
test('las plantillas afectadas mantienen lógica JavaScript válida',async()=>{
  for(const file of ['Aprende Detalle.dc.html','Recursos.dc.html','Inicio.dc.html'])assert.ok(await component(file));
});
