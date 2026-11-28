import test from 'node:test';import assert from 'node:assert/strict';import {marketingRequestError} from '../panel/marketing-error.mjs';
test('A14 el aviso conserva el mensaje y permite identificar un fallo con su UUID',()=>{
 const id='00000000-0000-4000-8000-000000000001';
 assert.equal(marketingRequestError({error:'No se pudo guardar.',requestId:id}).message,`No se pudo guardar. Referencia: ${id}.`);
 assert.equal(marketingRequestError({error:'Recarga el Hub.'},id).requestId,id);
});
test('A14 la referencia rechaza datos privados o valores que no sean UUID',()=>{
 const error=marketingRequestError({requestId:'private@example.invalid',token:'fixture-secret'});
 assert.equal(error.message,'No se pudo completar la operación.');assert.equal(error.requestId,undefined);
 assert.doesNotMatch(error.message,/private@example|fixture-secret/);
 assert.equal(marketingRequestError(null).message,'No se pudo completar la operación.');
});
