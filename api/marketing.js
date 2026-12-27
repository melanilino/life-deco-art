const { project, forIdentity } = require('../marketing/firestore.cjs');
const gmail = require('../marketing/gmail.cjs');
const core = require('../marketing/core.cjs');
const { service, settingsPath, subscribers, subscriberSummary } = require('../marketing/service.cjs');
const { automations, validId } = require('../marketing/automations.cjs');
const { tasks } = require('../marketing/tasks.cjs');
const { backupPage } = require('../marketing/backup.cjs');
const {randomUUID}=require('node:crypto');
const {auditAction}=require('../marketing/audit.cjs');
const {reindexStep}=require('../marketing/query-index.cjs');
const signupGuard = require('../marketing/signup-guard.cjs');

const site = 'https://lifedecoart.com';
const unsubscribePattern = /^[a-f0-9]{64}\.[a-f0-9]{64}$/;
// Cuenta propietaria del Hub, la misma que delimita panel/storage.rules.
const marketingOwnerUid = 'HYMvz06CtsTK1ny44VJRNfLXV0K2';

async function owner(req, db) {
  const idToken = req.headers.authorization?.match(/^Bearer ([\w.-]+)$/)?.[1];
  if (!idToken || idToken.length > 5000) return false;
  let claims;
  try { claims = JSON.parse(Buffer.from(idToken.split('.')[1], 'base64url')); }
  catch { return false; }
  if (claims.aud !== project || claims.iss !== `https://securetoken.google.com/${project}` || claims.sub !== marketingOwnerUid) return false;
  const { firebaseConfig } = await import('../panel/firebase-config.mjs');
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseConfig.apiKey}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken }),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) return false;
  const account = (await response.json()).users?.[0];
  if (!account || account.disabled || account.localId !== claims.sub || account.localId !== marketingOwnerUid) return false;
  const access = await db.read(`panelAccess/${account.localId}`);
  if(access?.data.enabled?.booleanValue !== true)return false;
  db.setAuditActor({kind:'owner',uid:account.localId});
  return account;
}

function publicPage(res, title, body) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
  return res.end(`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title><style>body{background:#f5efe5;color:#1c1a17;font:16px system-ui;margin:0;padding:24px}main{max-width:480px;margin:10vh auto;background:white;padding:28px;border-radius:8px}button{background:#1c1a17;color:white;border:0;border-radius:6px;padding:12px 18px;cursor:pointer;font:inherit}</style></head><body><main><h1>${title}</h1>${body}</main></body></html>`);
}

function subscriberRow(id, data) {
  return {
    id, email: data.email, name: data.name, surname: data.surname, status: data.status,
    firstSource: data.firstSource, lastSource: data.lastSource, createdAt: data.createdAt,
    cancelledAt: data.cancelledAt, cancelledSource: data.cancelledSource, consents: Object.values(data.consents),
    welcome: { status: data.welcome.status, updatedAt: data.welcome.updatedAt, reason: data.welcome.reason },
  };
}

async function admin(req, res, url, action, marketing, db, sequences, scheduler) {
  const account = await owner(req, db);
  if (!account) return res.status(403).json({ error: 'Inicia sesión con una cuenta autorizada del Hub.' });
  if (req.method === 'GET' && action === 'backup') {
    try { return res.json(await backupPage(db,url.searchParams.get('collection'),url.searchParams.get('page')||'')); }
    catch { return res.status(503).json({error:'No se pudo completar la copia de Marketing. No se descargará una copia parcial.'}); }
  }
  if (req.method === 'GET' && action === 'automations') {
    if(url.searchParams.get('paged')!=='1')return res.status(426).json({error:'Actualiza el Hub para consultar el listado completo.'});
    return res.json({ ...await sequences.list(url.searchParams.get('page')||''), mailReady: gmail.configured(),
      sampleName: account.displayName || account.email.split('@')[0], scheduler: scheduler.configured() ? 'tasks' : 'daily' });
  }
  if (req.method === 'GET' && action === 'flow-wait-test-status') {
    return res.json(await sequences.testStatus(url.searchParams.get('id'),account.localId));
  }
  if (req.method === 'GET' && action === 'flow-metrics' && validId(url.searchParams.get('id'))) {
    if(url.searchParams.get('paged')!=='1')return res.status(426).json({error:'Actualiza el Hub para consultar las métricas completas.'});
    return res.json(await sequences.metrics(url.searchParams.get('id'),url.searchParams.get('page')||''));
  }
  if (req.method === 'GET' && ['subscriber-summary','automation-summary'].includes(action)) {
    if(url.searchParams.get('paged')!=='1')return res.status(426).json({error:'Actualiza el Hub para consultar el resumen completo.'});
    return res.json(await subscriberSummary(db,new Date(),action==='automation-summary',url.searchParams.get('page')||''));
  }
  if (req.method === 'GET' && action === 'subscribers') {
    const page = await db.list(subscribers, url.searchParams.get('page') || '');
    return res.json({ next: page.next, rows: page.rows.map(({ id, data }) => subscriberRow(id, data)) });
  }
  if (req.method === 'GET' && action === 'settings') {
    const settings = (await db.read(settingsPath))?.data;
    return res.json({ ...(settings || { enabled: false, draft: core.defaultDraft }), mailReady: gmail.configured() });
  }
  if (req.method === 'GET' && action === 'templates') {
    const page = await db.list('marketingTemplates', url.searchParams.get('page') || '');
    return res.json({ next: page.next, rows: page.rows.map(({ data }) => data) });
  }
  if (req.method !== 'POST') return res.status(405).end();
  if(action==='prepare-queries')return res.json(await reindexStep(db,{restart:req.body?.restart===true}));
  const { body } = req;
  if (action === 'flow-wait-test') {
    if (!validId(body?.id)) return res.status(400).json({error:'Selecciona una automatización válida.'});
    try {
      return res.json(await sequences.testWait(body.id,account.localId,body.version,body.template,
        {email:account.email,name:account.displayName || account.email.split('@')[0]}));
    } catch (error) { return res.status(409).json({error:error.message}); }
  }
  if (['flow-save','flow-activate','flow-pause','flow-delete'].includes(action)) {
    if (!validId(body?.id)) return res.status(400).json({ error: 'Selecciona una automatización válida.' });
    try {
      const row = action === 'flow-save' ? await sequences.save(body.id, body.flow, account.localId, body.version)
        : action === 'flow-activate' ? await sequences.activate(body.id, account.localId, body.version)
        : action === 'flow-delete' ? await sequences.remove(body.id, account.localId, body.version)
        : await sequences.pause(body.id, account.localId, body.version);
      return res.json({ row });
    } catch (error) { return res.status(409).json({ error: error.message }); }
  }
  if (action === 'flow-test' || action === 'flow-preview') {
    const draft = core.templateOf(body?.template);
    if (!draft) return res.status(400).json({ error: 'Completa el asunto, el contenido y los enlaces del correo.' });
    const person = { name: action==='flow-preview' && body?.previewWithoutName===true ? '' : account.displayName || account.email.split('@')[0] };
    const rendered = core.renderEmail(draft, person, site + '/api/marketing?action=test-unsubscribe');
    if (action === 'flow-preview') return res.json(rendered);
    if (!gmail.configured()) return res.status(503).json({ error: 'Configura el buzón para enviar una prueba.' });
    const result = await gmail.send({ to: account.email, subject: '[Prueba] ' + core.personalize(draft.subject, person), ...rendered });
    return result.status === 'sent' ? res.json({ ok: true }) : res.status(502).json({ error: 'Gmail no confirmó el envío de la prueba.' });
  }
  if (action === 'flow-process') {
    await sequences.drain();
    return res.json({ ok: true });
  }
  if (action === 'subscriber-profile' || action === 'subscriber-cancel') {
    if (typeof body?.id !== 'string' || !/^[a-f0-9]{64}$/.test(body.id)) {
      return res.status(400).json({ error: 'Selecciona un suscriptor válido.' });
    }
    const { id, name, surname } = body;
    if (action === 'subscriber-profile' && ![name, surname].every(value => typeof value === 'string' && value.trim().length <= 100)) {
      return res.status(400).json({ error: 'Nombre y apellido admiten hasta 100 caracteres cada uno.' });
    }
    const record = action === 'subscriber-profile' ? await marketing.editSubscriber(id, name.trim(), surname.trim())
      : await marketing.cancelSubscriber(id);
    return record ? res.json({ row: subscriberRow(id, record) })
      : res.status(404).json({ error: 'El suscriptor ya no está disponible.' });
  }
  if (['draft', 'publish', 'activate', 'preview', 'test', 'copy'].includes(action)) {
    const draft = core.templateOf(body?.template);
    if (!draft) return res.status(400).json({ error: 'Revisa el asunto, los bloques y los enlaces HTTPS.' });
    if (action === 'preview') return res.json(core.renderEmail(draft, body.withName ? { name: 'Ana' } : {}));
    if (action === 'copy') {
      const name = typeof body.name === 'string' ? body.name.trim().slice(0, 100) : '';
      if (!name) return res.status(400).json({ error: 'Escribe el nombre de la plantilla.' });
      const id = require('node:crypto').randomUUID();
      await db.update(`marketingTemplates/${id}`, () => ({ name, template: draft, createdAt: new Date().toISOString() }));
      return res.json({ ok: true });
    }
    if (action === 'test') {
      if (!gmail.configured()) return res.status(503).json({ error: 'El buzón corporativo todavía necesita configuración.' });
      const result = await gmail.send({ to: process.env.MARKETING_GMAIL_FROM, subject: `[Prueba] ${draft.subject}`,
        ...core.renderEmail(draft, body.withName ? { name: 'Ana' } : {}) });
      return result.status === 'sent' ? res.json({ ok: true })
        : res.status(502).json({ error: 'El buzón no confirmó el envío de prueba.' });
    }
    if (action === 'activate' && !gmail.configured()) return res.status(503).json({ error: 'Configura el buzón antes de activar.' });
    await db.update(settingsPath, previous => ({ enabled: false, ...previous, draft,
      ...(['publish', 'activate'].includes(action) ? { published: { ...draft, publishedAt: new Date().toISOString() } } : {}),
      ...(action === 'activate' ? { enabled: true } : {}) }));
    return res.json({ ok: true });
  }
  if (action === 'toggle' && typeof body?.enabled === 'boolean') {
    const settings = await db.update(settingsPath, previous => {
      if (body.enabled && (!previous?.published || !gmail.configured())) return null;
      return { draft: core.defaultDraft, ...previous, enabled: body.enabled };
    });
    return settings ? res.json({ ok: true }) : res.status(409).json({ error: 'Publica una plantilla y configura el buzón antes de activar.' });
  }
  if (action === 'retry') {
    await marketing.drain();
    return res.json({ ok: true });
  }
  return res.status(404).end();
}

module.exports = async function handler(req, res) {
  const requestId=randomUUID();
  res.setHeader('X-Request-Id',requestId);
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if(process.env.VERCEL_ENV!=='production')return res.status(503).json({error:'Marketing real no está disponible en este entorno de pruebas.'});
  try {
    const url = new URL(req.url, site);
    const action = url.searchParams.get('action');
    const secret = process.env.MARKETING_SECRET;
    if (!secret || secret.length < 32) return res.status(503).json({ error: 'Marketing todavía necesita configuración.' });
    const db = forIdentity(req.headers['x-vercel-oidc-token'],{requestId,action:auditAction(action),actor:{kind:'public'}});
    const scheduler = tasks(req.headers['x-vercel-oidc-token'],secret,site);
    const sequences = automations(db, gmail, secret, site,() => new Date(),scheduler);
    const marketing = service(db, gmail, secret, site, sequences);
    if (action === 'task-wake') {
      if (req.method !== 'POST' || !scheduler.validWake(req.body)) return res.status(403).end();
      db.setAuditActor({kind:'system',source:'cloud-tasks'});
      await sequences.wake(req.body.jobId);
      return res.json({ok:true});
    }
    if (action === 'open' && req.method === 'GET') {
      await sequences.open(url.searchParams.get('job') || '', url.searchParams.get('step') || '', url.searchParams.get('token') || '');
      res.setHeader('Content-Type', 'image/gif');
      return res.end(Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7','base64'));
    }
    if (action === 'test-unsubscribe') return publicPage(res, 'Correo de prueba', '<p>En los envíos reales, este enlace cancela la suscripción del destinatario.</p>');
    if (action === 'subscribe-challenge') {
      if (req.method !== 'POST' || req.headers.origin !== site) return res.status(403).end();
      const email = core.emailOf(req.body?.email);
      const ip = req.headers['x-forwarded-for']?.split(',')[0].trim();
      if (!email || !ip) return res.status(400).json({ error: 'Escribe un correo válido.' });
      return res.json(signupGuard.issue(secret, ip, email));
    }
    if (action === 'subscribe') {
      if (req.method !== 'POST') return res.status(405).end();
      if (req.headers.origin !== site) return res.status(403).end();
      const { body } = req;
      if (body?.website) return res.status(202).json({ ok: true });
      const signup = core.subscription(body || {});
      if (!signup) return res.status(400).json({ error: 'Escribe un correo válido y acepta recibir comunicaciones.' });
      const ip = req.headers['x-forwarded-for'];
      if (typeof ip !== 'string' || !ip.length) return res.status(503).end();
      const address = ip.split(',')[0].trim();
      const rateId = core.digest(secret, `rate:${address}`);
      const now = Date.now();
      const nonce = signupGuard.verify(secret, address, signup.email, body.token, body.answer, now);
      if (!nonce) return res.status(400).json({ error: 'Resuelve correctamente la verificación e inténtalo nuevamente.' });
      const rate = await db.update(`marketingRate/${rateId}`, entry => signupGuard.consume(entry, nonce, now));
      if (!rate) return res.status(429).json({ error: 'Espera un momento antes de volver a intentar.' });
      if (!await signupGuard.mailDomain(signup.email)) return res.status(400).json({ error: 'El dominio del correo no admite correo electrónico.' });
      const day = new Date(now).toISOString().slice(0, 10);
      const daily = await db.update('marketingRate/daily', entry => {
        if (!entry || entry.day !== day) return { day, count: 1 };
        return entry.count >= 100 ? null : { ...entry, count: entry.count + 1 };
      });
      if (!daily) return res.status(429).json({ error: 'El registro está temporalmente indisponible.' });
      await marketing.signUp(signup);
      return res.status(202).json({ ok: true });
    }
    if (action === 'unsubscribe') {
      const token = url.searchParams.get('token') || '';
      if (!unsubscribePattern.test(token)) return res.status(400).end();
      if (req.method === 'GET') return publicPage(res, 'Cancelar suscripción',
        '<p>Confirma que quieres dejar de recibir correos de la comunidad de Life Deco Art.</p><form method="post"><button>Cancelar suscripción</button></form>');
      if (req.method !== 'POST') return res.status(405).end();
      const removed = await marketing.unsubscribe(token);
      return removed ? publicPage(res, 'Suscripción cancelada', '<p>Tu solicitud quedó registrada.</p>')
        : publicPage(res.status(400), 'Enlace de baja no disponible', '<p>Usa el enlace del correo más reciente.</p>');
    }
    if (action === 'queue') {
      if (req.method !== 'GET' || !process.env.CRON_SECRET || req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) return res.status(403).end();
      db.setAuditActor({kind:'system',source:'cron'});
      await marketing.drain();
      await sequences.drain();
      return res.json({ ok: true });
    }
    return await admin(req, res, url, action, marketing, db, sequences, scheduler);
  } catch {
    console.error(JSON.stringify({event:'marketing-request-failed',requestId}));
    return res.status(503).json({ error: 'No pudimos completar la operación. Inténtalo nuevamente.',requestId });
  }
};
