import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {safePublicHref,sanitizePageContent,sanitizeEntityContent} from '../web-rich-text.js';

test('enlaces públicos rechazan protocolos ejecutables y variantes que normaliza el navegador',()=>{
 for(const value of ['javascript:void(0)','java\tscript:void(0)','java\nscript:void(0)','data:text/html,test','vbscript:msgbox(1)','file:///etc/passwd','blob:https://lifedecoart.com/fixture','https://user:password@example.invalid/'])assert.equal(safePublicHref(value),'');
});
test('se conservan URLs legítimas, rutas relativas y placeholders sin reformatearlas',()=>{
 for(const value of ['#','/aprende?tab=Gratis','?id=g1','../guia.pdf','imagenes/portada.webp','https://example.invalid/guia.pdf?download=1','http://example.invalid/','mailto:hola@lifedecoart.com','tel:+18495390410'])assert.equal(safePublicHref(value),value);
});
test('listas heredadas, entidades y campos globales reciben la misma defensa sin mutar el origen',()=>{
 const page={cursos:[{id:'c1',imageUrl:'javascript:void(0)',description:'javascript: es texto aquí'}],gratis:[{fileUrl:'data:text/html,fixture'}],essentials:[{href:'java\tscript:void(0)'}]};
 const safe=sanitizePageContent('aprende',page);
 assert.equal(safe.cursos[0].imageUrl,'');assert.equal(safe.gratis[0].fileUrl,'');assert.equal(safe.essentials[0].href,'');assert.equal(safe.cursos[0].description,page.cursos[0].description);assert.equal(page.gratis[0].fileUrl,'data:text/html,fixture');
 assert.equal(sanitizePageContent('global',{instagramUrl:'javascript:void(0)'}).instagramUrl,'');
 assert.equal(sanitizeEntityContent('resources',{fileUrl:'javascript:void(0)'}).fileUrl,'');
});
test('un recurso saneado no entrega un protocolo ejecutable al render real del botón',async()=>{
 const html=await readFile(new URL('../Recursos.dc.html',import.meta.url),'utf8');
 const logic=html.match(/<script type="text\/x-dc" data-dc-script>([\s\S]*?)<\/script>/)[1];
 const ctx={window:{innerWidth:1200},DCLogic:class{}};vm.runInNewContext(logic+'\nthis.Component=Component',ctx);
 const c=new ctx.Component();c.state.resource=sanitizeEntityContent('resources',{id:'fixture',fileUrl:'javascript:void(0)'});
 assert.equal(c.renderVals().downloadUrl,'#');
 c.state.resource=sanitizeEntityContent('resources',{id:'fixture',fileUrl:'https://example.invalid/guia.pdf'});assert.equal(c.renderVals().downloadUrl,'https://example.invalid/guia.pdf');
});
test('contenido válido mantiene su identidad y saneamiento repetido es estable',()=>{
 const valid={name:'Producto',imageUrl:'https://example.invalid/portada.webp',gallery:[{url:'/imagen.webp'}]};
 assert.equal(sanitizeEntityContent('products',valid),valid);
 const safe=sanitizeEntityContent('products',{fileUrl:'javascript:void(0)'});assert.equal(sanitizeEntityContent('products',safe),safe);
});
