import assert from 'node:assert/strict';
import test from 'node:test';
import { draftMedia } from '../cms-draft-media.mjs';
import { publicProjection } from '../cms-publication.mjs';

const id = '12345678-1234-4234-8234-123456789abc';
const path = `cms-drafts/editor/${id}`;
const marker = `/__cms-draft__/editor/${id}`;
const legacy = 'https://example.invalid/legacy.webp';
const published = 'https://example.invalid/published.webp';

test('draft previews survive saving, are absent from public content, and promote once on publication', async () => {
  let downloads = 0;
  let promotions = 0;
  const media = draftMedia({
    upload: async () => path,
    preview: async source => {
      assert.equal(source, path);
      downloads++;
      return 'blob:http://localhost/preview';
    },
    promote: async (source, _, original) => {
      assert.equal(source, path);
      assert.equal(await original.text(), 'fixture');
      promotions++;
      return published;
    },
  });
  const fresh = await media.upload(new Blob(['fixture'], { type: 'image/webp' }));
  const draft = await media.prepare({ status: 'Borrador', gallery: [{ url: fresh }], legacy });
  assert.equal(draft.gallery[0].url, marker);
  assert.deepEqual(publicProjection(draft), { status: 'Borrador' });
  assert.equal((await media.preview(draft)).gallery[0].url, fresh);
  assert.equal(downloads, 0);
  const visible = await media.prepare({
    ...draft, status: 'Activo', srcset: `${fresh} 640w, ${legacy} 320w`,
  });
  assert.equal(visible.gallery[0].url, published);
  assert.equal(visible.srcset, `${published} 640w, ${legacy} 320w`);
  assert.equal(visible.legacy, legacy);
  assert.equal(promotions, 1);
  assert.deepEqual(publicProjection(visible), visible);
  URL.revokeObjectURL(fresh);
});

test('a failed copy blocks preparation, and private references cannot reach a visible projection', async () => {
  let calls = 0;
  const media = draftMedia({
    promote: async () => { if (++calls === 1) throw new Error('copy failed'); return published; },
  });
  await assert.rejects(media.prepare({ imageUrl: marker }), /copy failed/);
  assert.throws(() => publicProjection({ imageUrl: marker }), /private media/);
  assert.deepEqual(await media.prepare({ imageUrl: marker }), { imageUrl: published });
});
