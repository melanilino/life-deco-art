import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const html=await readFile(new URL('../Productos.dc.html',import.meta.url),'utf8');
const logic=html.match(/<script type="text\/x-dc" data-dc-script>([\s\S]*?)<\/script>/)[1];
function component(product={id:'p1',name:'Producto fixture',price:'RD$123',colors:[{name:'Negro',hex:'#111111'},{name:'Blanco',hex:'#FFFFFF'}],sizes:['Mediana (25cm)','Grande (30cm)']}){
 const ctx={window:{innerWidth:1200,location:{search:'?id=p1'}},URLSearchParams,sessionStorage:{getItem:()=>null},DCLogic:class{setState(value){this.state={...this.state,...value};}}};
 vm.runInNewContext(logic+'\nthis.Component=Component',ctx);const c=new ctx.Component();c.state.product=product;c.state.productReady=true;return c;
}
const message=c=>new URL(c.renderVals().whatsappUrl).searchParams.get('text');
test('la frase y opciones elegidas llegan al mensaje correcto sin enviar ni alterar el precio',()=>{
 const c=component();let view=c.renderVals();view.onPhraseChange({target:{value:' Mi frase & símbolo + ñ '}});view.colors[1].onClick();view.sizes[1].onClick();
 const url=new URL(c.renderVals().whatsappUrl);assert.equal(url.hostname,'wa.me');assert.equal(url.pathname,'/18495390410');assert.match(message(c),/RD\$123/);assert.match(message(c),/Frase o texto: Mi frase & símbolo \+ ñ/);assert.match(message(c),/Color de base: Blanco/);assert.match(message(c),/Tamaño: Grande \(30cm\)/);assert.equal(c.state.product.price,'RD$123');
 assert.equal(c.renderVals().colors[1].selected,true);assert.equal(c.renderVals().sizes[1].selected,true);
});
test('sin opciones no se inventan selecciones; texto vacío no se añade al mensaje',()=>{
 const c=component({id:'p1',name:'Fixture',price:'RD$123',colors:[],sizes:[]});assert.doesNotMatch(message(c),/Color de base:|Tamaño:|Frase o texto:/);
});
test('un producto con opciones distintas selecciona únicamente sus opciones disponibles',()=>{
 const c=component({id:'p1',name:'Fixture',price:'RD$123',colors:[{name:'Azul',hex:'#0000FF'}],sizes:['Único']});
 assert.match(message(c),/Color de base: Azul/);assert.match(message(c),/Tamaño: Único/);assert.doesNotMatch(message(c),/Negro|Mediana/);
});
test('la frase es texto acotado y los controles son nativos para teclado',()=>{
 const c=component();c.renderVals().onPhraseChange({target:{value:'x'.repeat(600)}});assert.equal(c.state.phrase.length,500);
 assert.match(html,/<label for="product-phrase"/);assert.match(html,/<input id="product-phrase"[^>]+maxlength="500"/);assert.match(html,/<button type="button"[^>]+aria-label="Color de base:/);assert.match(html,/aria-pressed="{{ s.selected }}"/);
});
