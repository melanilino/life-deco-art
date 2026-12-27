import test from 'node:test';
import assert from 'node:assert/strict';
import guard from '../marketing/signup-guard.cjs';
import core from '../marketing/core.cjs';

test('la suscripción exige una verificación reciente, vinculada al correo y a la IP', () => {
  const secret = 'fixture-secret', ip = '192.0.2.1', email = 'ana@example.org', now = Date.now();
  const { question, token } = guard.issue(secret, ip, email, now);
  const answer = question.match(/\d+/g).map(Number).reduce((a, b) => a + b, 0);
  const nonce = guard.verify(secret, ip, email, token, answer, now);
  assert.ok(nonce);
  assert.equal(guard.verify(secret, ip, email, undefined, answer, now), null);
  assert.equal(guard.verify(secret, ip, email, token, answer + 1, now), null);
  assert.equal(guard.verify(secret, '192.0.2.2', email, token, answer, now), null);
  assert.equal(guard.verify(secret, ip, 'otra@example.org', token, answer, now), null);
  assert.equal(guard.verify(secret, ip, email, token, answer, now + 300001), null);
  let record = guard.consume(null, nonce, now);
  assert.equal(guard.consume(record, nonce, now), null);
  for (let i = 0; i < 4; i++) record = guard.consume(record, `nonce-${i}`, now);
  assert.equal(guard.consume(record, 'extra', now), null);
});

test('rechaza direcciones mal formadas y dominios sin correo', async () => {
  assert.equal(core.emailOf('nombre..apellido@gmail.com'), '');
  assert.equal(core.emailOf('ana@dominio..com'), '');
  assert.equal(core.emailOf('Ana+comunidad@example.org'), 'ana+comunidad@example.org');
  assert.equal(await guard.mailDomain('ana@example.org', { resolveMx: async () => [{ exchange: 'mx.example.org' }] }), true);
  assert.equal(await guard.mailDomain('ana@example.org', { resolveMx: async () => [{ exchange: '.' }] }), false);
  assert.equal(await guard.mailDomain('ana@example.org', { resolveMx: async () => { throw Object.assign(new Error(), { code: 'ENOTFOUND' }); } }), false);
});
