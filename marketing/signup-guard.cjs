const { randomInt, randomUUID, timingSafeEqual } = require('node:crypto');
const { digest } = require('./core.cjs');
const dns = require('node:dns').promises;
const lifetime = 5 * 60 * 1000;

function issue(secret, ip, email, now = Date.now()) {
  const a = randomInt(2, 10), b = randomInt(2, 10);
  const nonce = randomUUID();
  const payload = `${now + lifetime}.${nonce}`;
  const signature = digest(secret, `signup:${ip}:${email}:${payload}:${a + b}`);
  return { question: `¿Cuánto es ${a} + ${b}?`, token: `${payload}.${signature}` };
}

function verify(secret, ip, email, token, answer, now = Date.now()) {
  if (typeof token !== 'string' || !/^\d{13}\.[a-f0-9-]{36}\.[a-f0-9]{64}$/.test(token) || !/^\d{1,2}$/.test(String(answer))) return null;
  const [expires, nonce, signature] = token.split('.');
  if (+expires <= now || +expires > now + lifetime) return null;
  const expected = digest(secret, `signup:${ip}:${email}:${expires}.${nonce}:${Number(answer)}`);
  return timingSafeEqual(Buffer.from(signature), Buffer.from(expected)) ? nonce : null;
}

function consume(entry, nonce, now) {
  if (!entry || entry.expiresAt <= now) return { count: 1, expiresAt: now + 3600000, nonces: [nonce] };
  if (entry.count >= 5 || entry.nonces?.includes(nonce)) return null;
  return { ...entry, count: entry.count + 1, nonces: [...(entry.nonces || []), nonce] };
}

async function mailDomain(email, resolver = dns) {
  const domain = email.split('@')[1];
  try {
    const records = await resolver.resolveMx(domain);
    if (records.length) return records.some(record => record.exchange && record.exchange !== '.');
  } catch (error) {
    if (error.code === 'ENOTFOUND') return false;
    if (error.code !== 'ENODATA') throw error;
  }
  // SMTP permits an implicit MX when the domain has an address record.
  const answers = await Promise.allSettled([resolver.resolve4(domain), resolver.resolve6(domain)]);
  if (answers.some(answer => answer.status === 'fulfilled' && answer.value.length)) return true;
  const transient = answers.find(answer => answer.status === 'rejected' && !['ENOTFOUND', 'ENODATA'].includes(answer.reason.code));
  if (transient) throw transient.reason;
  return false;
}
module.exports = { issue, verify, consume, mailDomain };
