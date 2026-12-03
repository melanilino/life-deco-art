import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const html=await readFile(new URL('../Inicio.dc.html',import.meta.url),'utf8');
const logic=html.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1];
function component(reduce){let lookups=0;const ctx={window:{innerWidth:1200,matchMedia:()=>({matches:reduce}),removeEventListener(){}},document:{querySelector(){lookups++;return null;}},DCLogic:class{}};vm.runInNewContext(logic+'\nthis.Component=Component',ctx);return {c:new ctx.Component(),lookups:()=>lookups};}
test('movimiento reducido conserva el póster y no inicia la carga del video ni al tocar móvil',()=>{
 const {c,lookups}=component(true);c.startHeroVideo();c.startMobileHeroVideo();assert.equal(lookups(),0);
});
test('sin movimiento reducido permanece la ruta original del video',()=>{
 const {c,lookups}=component(false);c.startHeroVideo();assert.equal(lookups(),1);
});
