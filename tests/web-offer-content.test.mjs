import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const html=await readFile(new URL('../Aprende Detalle.dc.html',import.meta.url),'utf8');
function offer(type,liveItem) {
  const source=html.match(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/)[1];
  const ctx={DCLogic:class{},URLSearchParams,window:{innerWidth:1200,location:{pathname:`/aprende/${type}`,search:'?id=nuevo'}}};
  vm.runInNewContext(source+'\nthis.Component=Component;',ctx);
  const c=new ctx.Component();c.state.liveItem=liveItem;return c.renderVals();
}
test('una oferta real incompleta no hereda precio, políticas ni testimonios ajenos',()=>{
  for(const type of ['curso','taller']){
    const result=offer(type,{id:'nuevo',name:'Oferta propia'});
    for(const field of ['price','materials','paymentNote','cancelPolicy','nextTitle'])assert.ok(!result[field],field);
    assert.equal(result.faqs.length,0);assert.equal(result.modules.length,0);
    assert.equal((result.testimonials||[]).length,0);assert.equal(result.reservationStatus,'');
  }
});
test('una oferta real conserva exactamente sus datos comerciales',()=>{
  const result=offer('taller',{id:'nuevo',name:'Oferta propia',price:0,paymentNote:'Pago propio',cancellationPolicy:'Condición propia',testimonials:[]});
  assert.equal(result.title,'Oferta propia');assert.equal(result.price,0);assert.equal(result.paymentNote,'Pago propio');assert.equal(result.cancelPolicy,'Condición propia');assert.equal(result.testimonials.length,0);
});
test('los placeholders preparados siguen disponibles cuando se seleccionan explícitamente',()=>{
  const result=offer('curso',{id:'cu1',name:'Placeholder',_isPlaceholder:true});
  assert.ok(result.price);assert.ok(result.modules.length);assert.ok(result.testimonials.length);
});
test('durante una carga fallida o pendiente no se muestra el precio de otra oferta',()=>{
  assert.equal(offer('curso',null).price,'');
  assert.equal(offer('taller',null).cancelPolicy,'');
});
