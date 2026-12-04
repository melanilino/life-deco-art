const { randomUUID } = require('node:crypto');

const PROJECT = 'lifedecoart-cms';
const ORIGIN = 'https://lifedecoart.com';
const MAX_BYTES = 15 * 1024 * 1024;
const MEDIA_TYPE = /^(?:image\/(?:avif|gif|jpeg|png|webp|svg\+xml|x-icon|vnd\.microsoft\.icon)|video\/(?:mp4|webm)|application\/pdf)$/;
const AUTH_API = 'https://identitytoolkit.googleapis.com/v1';
const json = { 'Content-Type': 'application/json' };
const safeFetch = (url, options) => fetch(url, {
  ...options, redirect: 'error', signal: AbortSignal.timeout(8000),
});

async function authorizedCmsUser(token, config) {
  const lookup = await safeFetch(`${AUTH_API}/accounts:lookup?key=${encodeURIComponent(config.apiKey)}`, {
    method: 'POST', headers: json, body: JSON.stringify({ idToken: token }),
  });
  if (!lookup.ok) return null;
  const user = (await lookup.json()).users?.[0];
  if (user?.disabled || !/^[\w-]{1,128}$/.test(user?.localId || '')) return null;
  const access = await safeFetch(
    `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/cmsAccess/${user.localId}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!access.ok || (await access.json()).fields?.enabled?.booleanValue !== true) return null;
  return user.localId;
}

async function storageAccessToken(subjectToken) {
  const audience = process.env.CMS_DRAFT_STS_AUDIENCE;
  if (!/^\/\/iam\.googleapis\.com\/projects\/\d+\/locations\/global\/workloadIdentityPools\/[\w-]+\/providers\/[\w-]+$/.test(audience || '')) {
    throw new Error('Missing CMS draft workload identity');
  }
  const response = await safeFetch('https://sts.googleapis.com/v1/token', {
    method: 'POST', headers: json,
    body: JSON.stringify({
      audience, subjectToken, subjectTokenType: 'urn:ietf:params:oauth:token-type:jwt',
      grantType: 'urn:ietf:params:oauth:grant-type:token-exchange',
      requestedTokenType: 'urn:ietf:params:oauth:token-type:access_token',
      scope: 'https://www.googleapis.com/auth/devstorage.read_write',
    }),
  });
  if (!response.ok) throw new Error('CMS workload identity exchange failed');
  const token = (await response.json()).access_token;
  if (typeof token !== 'string' || !token) throw new Error('CMS workload access token unavailable');
  return token;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'POST') return res.status(405).end();
  if (req.headers.origin !== ORIGIN) return res.status(403).end();
  if (process.env.VERCEL_ENV !== 'production' || !process.env.CMS_DRAFT_STS_AUDIENCE) return res.status(503).end();
  const token = req.headers.authorization?.match(/^Bearer ([\w.-]{1,5000})$/)?.[1];
  if (!token) return res.status(401).end();
  const { type, size } = req.body || {};
  if (typeof type !== 'string' || !MEDIA_TYPE.test(type) ||
      !Number.isSafeInteger(size) || size < 1 || size >= MAX_BYTES) return res.status(400).end();
  try {
    const { firebaseConfig } = await import('../firebase-config.js');
    if (firebaseConfig.projectId !== PROJECT) throw new Error('Unexpected Firebase project');
    const uid = await authorizedCmsUser(token, firebaseConfig);
    if (!uid) return res.status(403).end();
    const subjectToken = req.headers['x-vercel-oidc-token'];
    if (typeof subjectToken !== 'string' || !subjectToken) return res.status(503).end();
    const accessToken = await storageAccessToken(subjectToken);
    const path = `cms-drafts/${uid}/${randomUUID()}`;
    const url = new URL(`https://storage.googleapis.com/upload/storage/v1/b/${encodeURIComponent(firebaseConfig.storageBucket)}/o`);
    url.search = new URLSearchParams({ uploadType: 'resumable', name: path, ifGenerationMatch: '0' });
    const response = await safeFetch(url, {
      method: 'POST', headers: {
        ...json, Authorization: `Bearer ${accessToken}`, Origin: ORIGIN,
        'X-Upload-Content-Type': type, 'X-Upload-Content-Length': String(size),
      },
      body: JSON.stringify({ name: path, contentType: type, cacheControl: 'private, no-store' }),
    });
    const location = response.headers.get('location');
    if (!response.ok || !location || new URL(location).origin !== 'https://storage.googleapis.com') {
      return res.status(502).end();
    }
    return res.status(200).json({ path, session: location });
  } catch {
    return res.status(502).end();
  }
};
