import assert from 'node:assert/strict';
import test from 'node:test';
import handler from '../api/cms-draft-upload.js';

test('CMS draft upload denies unsafe requests and creates only a private resumable session', async t => {
  const oldEnvironment = process.env;
  process.env = { ...oldEnvironment, VERCEL_ENV: 'production',
    CMS_DRAFT_STS_AUDIENCE: '//iam.googleapis.com/projects/123/locations/global/workloadIdentityPools/example/providers/vercel' };
  t.after(() => { process.env = oldEnvironment; });

  let enabled = false;
  let uploads = 0;
  t.mock.method(globalThis, 'fetch', async (input, options) => {
    const url = new URL(input);
    assert.equal(options.redirect, 'error');
    if (url.hostname === 'identitytoolkit.googleapis.com') {
      return Response.json({ users: [{ localId: 'owner-fixture' }] });
    }
    if (url.hostname === 'firestore.googleapis.com') {
      assert.match(url.pathname, /projects\/lifedecoart-cms\/.*\/cmsAccess\/owner-fixture$/);
      return Response.json({ fields: { enabled: { booleanValue: enabled } } });
    }
    if (url.hostname === 'sts.googleapis.com') return Response.json({ access_token: 'mock-access' });
    assert.equal(url.hostname, 'storage.googleapis.com');
    assert.equal(url.searchParams.get('uploadType'), 'resumable');
    assert.equal(url.searchParams.get('ifGenerationMatch'), '0');
    const metadata = JSON.parse(options.body);
    assert.match(metadata.name, /^cms-drafts\/owner-fixture\/[\w-]+$/);
    assert.equal(metadata.cacheControl, 'private, no-store');
    assert.equal(metadata.metadata, undefined);
    uploads++;
    return new Response(null, { headers: { Location: 'https://storage.googleapis.com/upload/session-fixture' } });
  });
  const request = { method: 'POST', headers: {
    origin: 'https://lifedecoart.com', authorization: 'Bearer fixture', 'x-vercel-oidc-token': 'mock-oidc',
  }, body: { type: 'application/pdf', size: 20, path: 'content-files/untrusted' } };
  const call = async overrides => {
    const res = { setHeader(){}, status(code){ this.code = code; return this; },
      end(){}, json(body){ this.body = body; } };
    await handler({ ...request, ...overrides }, res);
    return res;
  };
  assert.equal((await call({ method: 'GET' })).code, 405);
  assert.equal((await call({ headers: { origin: 'https://other.invalid' } })).code, 403);
  assert.equal((await call({ headers: { origin: request.headers.origin } })).code, 401);
  assert.equal((await call({ body: { type: 'text/html', size: 20 } })).code, 400);
  assert.equal((await call({ body: { type: 'application/pdf', size: 15*1024*1024 } })).code, 400);
  assert.equal((await call()).code, 403);
  assert.equal(uploads, 0);
  enabled = true;
  const result = await call();
  assert.equal(result.code, 200);
  assert.match(result.body.path, /^cms-drafts\/owner-fixture\//);
  assert.equal(uploads, 1);
});
