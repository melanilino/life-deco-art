import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const config=JSON.parse(await readFile(new URL('../vercel.json',import.meta.url),'utf8'));
const policy=path=>config.headers.filter(rule=>new RegExp(`^${rule.source}$`).test(path))
  .flatMap(rule=>rule.headers).filter(header=>header.key==='Content-Security-Policy').map(header=>header.value);
test('web permite vista propia pero impide enmarcado desde terceros',()=>{
  for(const path of ['/','/sobre-mi','/tienda','/tienda/producto','/aprende/curso','/blog','/contacto','/servicios/packaging','/politica-de-privacidad','/terminos-y-condiciones','/encargo-personalizado']) {
    assert.deepEqual(policy(path),["frame-ancestors 'self'"]);
  }
});
test('protección pública no debilita panel ni impone CSP a las API',()=>{
  assert.ok(policy('/panel').every(value=>value.includes("frame-ancestors 'none'")));
  assert.ok(policy('/panel.html').every(value=>value.includes("frame-ancestors 'none'")));
  assert.deepEqual(policy('/api/marketing'),[]);
});
