import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const html=await readFile(new URL('../Contacto.dc.html',import.meta.url),'utf8');
const logic=html.match(/<script type="text\/x-dc" data-dc-script>([\s\S]*?)<\/script>/)[1];
function component(fetch=()=>{throw Error('No debe enviar');}) {
  const ctx={fetch,DCLogic:class{setState(value){this.state={...this.state,...(typeof value==='function'?value(this.state):value)};}},window:{innerWidth:1200}};
  vm.runInNewContext(logic+'\nthis.Component=Component;',ctx);return new ctx.Component();
}
test('contacto mantiene formulario semántico y un solo punto de envío',()=>{
  assert.match(html,/<form onSubmit="{{ onSubmit }}" novalidate/);
  assert.match(html,/<button type="submit" disabled=/);
  assert.doesNotMatch(html,/onClick="{{ onSubmit }}"/);
  assert.equal((html.match(/<form\b/g)||[]).length,(html.match(/<\/form>/g)||[]).length);
});
test('Enter previene navegación y un formulario vacío no envía mensajes',async()=>{
  const c=component();let prevented=false;
  await c.renderVals().onSubmit({preventDefault(){prevented=true;}});
  assert.equal(prevented,true);assert.match(c.state.submitError,/Completa/);assert.equal(c.state.submitted,false);
});
test('correo inválido no envía y un envío en curso no se duplica',async()=>{
  const c=component();c.state.form={name:'Prueba',email:'incorrecto',message:'Mensaje'};
  await c.renderVals().onSubmit({preventDefault(){}});assert.match(c.state.submitError,/correo válido/);
  c.state.submitting=true;c.state.submitError='';
  await c.renderVals().onSubmit({preventDefault(){}});assert.equal(c.state.submitError,'');
});
