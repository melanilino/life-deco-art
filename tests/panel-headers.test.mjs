import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const config=JSON.parse(await readFile(new URL('../vercel.json',import.meta.url),'utf8'));
test('A17 las dos entradas del Hub comparten cabeceras privadas y de enmarcado',()=>{
 const entry=config.headers.find(rule=>rule.source==='/panel(.html)?');assert.ok(entry);
 const headers=Object.fromEntries(entry.headers.map(h=>[h.key.toLowerCase(),h.value]));
 assert.equal(headers['cache-control'],'no-store');assert.equal(headers['x-robots-tag'],'noindex, nofollow');
 assert.equal(headers['x-frame-options'],'DENY');assert.match(headers['content-security-policy'],/frame-ancestors 'none'/);
 for(const path of ['/panel','/panel.html'])assert.ok(new RegExp('^'+entry.source+'$').test(path));
 assert.equal(new RegExp('^'+entry.source+'$').test('/cms'),false);
});
test('A08 la política de recursos queda en diagnóstico, sin bloquear las vistas previas existentes',()=>{
 for(const source of ['/panel(.html)?','/panel/:path*']){
  const headers=Object.fromEntries(config.headers.find(rule=>rule.source===source).headers.map(h=>[h.key,h.value]));
  assert.equal(headers['Content-Security-Policy'],"frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
  assert.match(headers['Content-Security-Policy-Report-Only'],/script-src 'self' https:\/\/www.gstatic.com\/firebasejs\/10.12.2\//);
  assert.match(headers['Content-Security-Policy-Report-Only'],/frame-src 'self' blob:/);
  assert.match(headers['Content-Security-Policy-Report-Only'],/https:\/\/firestore.googleapis.com/);
 }
});
