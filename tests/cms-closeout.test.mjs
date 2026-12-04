import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { clearEditorialCache, publicPageCacheKey } from '../cms-session-cache.mjs';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('CMS quita las referencias del editor sin borrar archivos ni publicar de inmediato', async () => {
  const template = await read('CMS.dc.html');
  assert.doesNotMatch(template, /deleteMediaUrl\(/);
  for (const name of ['removeConfigFavicon', 'removeItemImage', 'removeInicioPhoto',
    'removeHeroVideo', 'removeTiendaBanner', 'removeAprendeBanner', 'removeSobremiImage',
    'removeProductGallery', 'removeItemCollectionImage']) {
    const method = template.match(new RegExp(`^  async ${name}\\([^\\n]*\\n[\\s\\S]*?^  \\}`, 'm'))?.[0];
    assert.ok(method, name);
    assert.doesNotMatch(method, /savePageContent|saveShopContent/);
  }
});

test('ambas entradas del CMS bloquean el enmarcado', async () => {
  const config = JSON.parse(await read('vercel.json'));
  for (const route of ['/cms', '/CMS.dc.html']) {
    const headers = Object.fromEntries(config.headers
      .filter(entry => new RegExp(`^${entry.source}$`).test(route))
      .flatMap(entry => entry.headers.map(header => [header.key, header.value])));
    assert.equal(headers['X-Frame-Options'], 'DENY');
    assert.equal(headers['Content-Security-Policy'], "frame-ancestors 'none'");
  }
});

test('la limpieza elimina datos editoriales de dos sesiones y conserva caché pública', () => {
  const cache = new Map([
    ['lda:private:one:page:inicio', 'private'],
    ['lda:private:two:page:tienda', 'private'],
    ['lda:page:inicio', 'legacy'],
    [publicPageCacheKey('inicio'), 'public'],
    ['unrelated', 'keep'],
  ]);
  clearEditorialCache({
    get length() { return cache.size; },
    key: index => [...cache.keys()][index],
    removeItem: key => cache.delete(key),
  });
  assert.deepEqual([...cache], [[publicPageCacheKey('inicio'), 'public'], ['unrelated', 'keep']]);
});
