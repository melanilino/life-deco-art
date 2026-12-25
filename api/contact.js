// Keep the verified Apps Script recipient and delivery mechanism unchanged.
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbzOw5oScxeBcbshUQ5FtxO9EnuxmWGTGA-jx_ls8CW726W2w92_fkvFugwIkLUbrgZ9/exec';
const ORIGIN = 'https://lifedecoart.com';
const { isIP } = require('node:net');
const IP_WINDOW_MS = 10 * 60 * 1000;
const IP_LIMIT = 5;
const MAX_IP_BUCKETS = 10000;
// Temporary, per-instance defense. The receiver retains its independent limits.
const ipBuckets = new Map();

function reserveIp(req) {
  const ip = String(req.headers['x-vercel-forwarded-for'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  if (!isIP(ip)) return 0;
  const now = Date.now();
  for (const [key, bucket] of ipBuckets) {
    if (bucket.until <= now) ipBuckets.delete(key);
  }
  let bucket = ipBuckets.get(ip);
  if (!bucket) {
    if (ipBuckets.size >= MAX_IP_BUCKETS) ipBuckets.delete(ipBuckets.keys().next().value);
    bucket = { count: 0, until: now + IP_WINDOW_MS };
    ipBuckets.set(ip, bucket);
  }
  if (bucket.count >= IP_LIMIT) return Math.ceil((bucket.until - now) / 1000);
  bucket.count++;
  return 0;
}

// The reported bot sends two long, unbroken, randomly mixed-case tokens.
// Requiring this uncommon pattern in BOTH fields avoids rejecting short messages,
// accented names, ordinary acronyms or an unusual name on its own.
function looksRandom(value, transitions) {
  return /^[A-Za-z]{16,100}$/.test(value) &&
    (value.match(/[a-z][A-Z]/g) || []).length >= transitions &&
    (value.match(/[A-Z][a-z]/g) || []).length >= transitions;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido.' });
  }
  if (req.headers.origin !== ORIGIN) return res.status(403).json({ error: 'Origen no permitido.' });
  if (Number(req.headers['content-length'] || 0) > 65536) return res.status(413).json({ error: 'El mensaje es demasiado largo.' });
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (_) { return res.status(400).json({ error: 'Datos de contacto inválidos.' }); }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return res.status(400).json({ error: 'Datos de contacto inválidos.' });
  if (body.website !== undefined && (typeof body.website !== 'string' || body.website.trim() !== '')) {
    return res.status(400).json({ error: 'Revisa los datos del formulario.' });
  }
  const limits = { name: 200, email: 254, type: 200, message: 10000 };
  const data = {};
  for (const [key, limit] of Object.entries(limits)) {
    if (typeof body[key] !== 'string' || body[key].length > limit) return res.status(400).json({ error: 'Revisa los datos del formulario.' });
    data[key] = body[key].trim();
  }
  if (!data.name || !data.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return res.status(400).json({ error: 'Completa tu nombre, correo y mensaje.' });
  }
  if (looksRandom(data.name, 2) && looksRandom(data.message, 4)) {
    return res.status(400).json({ error: 'Revisa los datos del formulario.' });
  }
  const retryAfter = reserveIp(req);
  if (retryAfter) {
    res.setHeader('Retry-After', String(retryAfter));
    return res.status(429).json({ error: 'Has enviado varios mensajes. Espera unos minutos antes de intentarlo nuevamente.' });
  }
  try {
    const upstream = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(15000),
    });
    if (!upstream.ok) throw Error('El receptor rechazó la solicitud.');
    const result = await upstream.json();
    if (result?.reason === 'rate') {
      res.setHeader('Retry-After', '600');
      return res.status(429).json({ error: 'Hay demasiados envíos. Inténtalo más tarde.' });
    }
    if (result?.result !== 'success') throw Error('El receptor no confirmó la aceptación.');
    return res.status(202).json({ ok: true });
  } catch (_) {
    // Never log contact details or turn an opaque/HTML response into success.
    return res.status(502).json({ error: 'No pudimos confirmar el envío. Inténtalo nuevamente.' });
  }
};
