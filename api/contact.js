// Keep the verified Apps Script recipient and delivery mechanism unchanged.
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbzOw5oScxeBcbshUQ5FtxO9EnuxmWGTGA-jx_ls8CW726W2w92_fkvFugwIkLUbrgZ9/exec';
const ORIGIN = 'https://lifedecoart.com';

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
  const limits = { name: 200, email: 254, type: 200, message: 10000 };
  const data = {};
  for (const [key, limit] of Object.entries(limits)) {
    if (typeof body[key] !== 'string' || body[key].length > limit) return res.status(400).json({ error: 'Revisa los datos del formulario.' });
    data[key] = body[key].trim();
  }
  if (!data.name || !data.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return res.status(400).json({ error: 'Completa tu nombre, correo y mensaje.' });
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
    if (result?.result !== 'success') throw Error('El receptor no confirmó la aceptación.');
    return res.status(202).json({ ok: true });
  } catch (_) {
    // Never log contact details or turn an opaque/HTML response into success.
    return res.status(502).json({ error: 'No pudimos confirmar el envío. Inténtalo nuevamente.' });
  }
};
