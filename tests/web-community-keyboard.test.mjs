import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const html=await readFile(new URL('../Aprende.dc.html',import.meta.url),'utf8');
const logic=html.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1];
function component(fetch=()=>{throw Error('No debe enviar');}){
 const ctx={fetch,console:{error(){}},URLSearchParams,window:{innerWidth:1200,location:{search:'?tab=Comunidad'}},DCLogic:class{setState(value){this.state={...this.state,...value};}}};
 vm.runInNewContext(logic+'\nthis.Component=Component',ctx);return new ctx.Component();
}
test('Aprende tiene envío semántico para Enter, sin disparador de clic duplicado',()=>{
 assert.match(html,/<form onSubmit="{{ onComunidadSubmit }}" novalidate/);assert.doesNotMatch(html,/onClick="{{ onComunidadSubmit }}"/);assert.equal((html.match(/<form\b/g)||[]).length,(html.match(/<\/form>/g)||[]).length);
});
test('un correo inválido previene navegación y no intenta suscribir',()=>{
 const c=component();c.state.comunidadEmail='incorrecto';let prevented=false;c.renderVals().onComunidadSubmit({preventDefault(){prevented=true;}});assert.equal(prevented,true);assert.match(c.state.comunidadError,/correo válido/);
});
test('un único envío conserva origen, consentimiento y nombres; bloquea repetición mientras espera',async()=>{
 let calls=0,resolve;
 const c=component((url,options)=>{calls++;assert.equal(url,'/api/marketing?action=subscribe');const body=JSON.parse(options.body);assert.equal(body.source,'community');assert.equal(body.name,'Fixture');assert.equal(body.consent,true);assert.equal(body.consentVersion,'community-email-v2');return new Promise(r=>{resolve=r;});});
 c.state.comunidadEmail='fixture@example.invalid';c.state.comunidadName='Fixture';const event={preventDefault(){}};c.renderVals().onComunidadSubmit(event);c.renderVals().onComunidadSubmit(event);assert.equal(calls,1);resolve({ok:true});await new Promise(setImmediate);assert.equal(c.state.comunidadSubscribed,true);assert.equal(c.state.comunidadSubscribing,false);
});
test('rechazo del servidor mantiene el formulario y permite reintentar',async()=>{
 const c=component(async()=>({ok:false}));c.state.comunidadEmail='fixture@example.invalid';c.renderVals().onComunidadSubmit({preventDefault(){}});await new Promise(setImmediate);assert.equal(c.state.comunidadSubscribed,false);assert.equal(c.state.comunidadSubscribing,false);assert.match(c.state.comunidadError,/Inténtalo nuevamente/);
});
