const PROJECT = 'lifedecoart-cms';
const BASE = 'https://lifedecoart.com';

function decode(value) {
  if (!value || typeof value !== 'object') return value;
  if ('stringValue' in value) return value.stringValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return Number(value.doubleValue);
  if ('booleanValue' in value) return value.booleanValue;
  if ('nullValue' in value) return null;
  if (value.arrayValue) return (value.arrayValue.values || []).map(decode);
  if (value.mapValue) return Object.fromEntries(Object.entries(value.mapValue.fields || {}).map(([key, item]) => [key, decode(item)]));
  return value;
}

async function content(id) {
  try {
    const response = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/content/${id}`, { signal: AbortSignal.timeout(5000) });
    if (response.status === 404) return {};
    if (!response.ok) throw new Error('No se pudo leer el catálogo');
    const json = await response.json();
    return Object.fromEntries(Object.entries(json.fields || {}).map(([key, value]) => [key, decode(value)]));
  } catch (error) { throw error; }
}

async function entities(type) {
  const result = [];
  const seen = new Set();
  let token = '';
  do {
    const query = new URLSearchParams({pageSize: '300'});
    if (token) query.set('pageToken', token);
    const response = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/cmsEntities/${type}/items?${query}`, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error('No se pudo leer el catálogo');
    const body = await response.json();
    if (body.documents !== undefined && !Array.isArray(body.documents)) throw new TypeError('Respuesta de catálogo inválida');
    for (const document of body.documents || []) {
      const fields = Object.fromEntries(Object.entries(document.fields || {}).map(([key, value]) => [key, decode(value)]));
      result.push({id: document.name?.split('/').pop(), ...fields});
    }
    token = body.nextPageToken || '';
    if (token && seen.has(token)) throw new Error('Paginación de catálogo repetida');
    if (token) seen.add(token);
  } while (token);
  return result;
}

function published(items, overrides, prefix) {
  const merged = new Map(list(items).map((item, index) => [String(item?.id || `${prefix}${index + 1}`), item]));
  for (const item of overrides) {
    if (!item?.id) continue;
    const previous = merged.get(String(item.id)) || {};
    const useful = Object.fromEntries(Object.entries(item).filter(([, value]) => value !== '' && value !== null && value !== undefined));
    merged.set(String(item.id), {...previous, ...useful});
  }
  return [...merged].filter(([, item]) => item && (!item.status || ['Activo', 'Publicado'].includes(item.status))).map(([id]) => id);
}

function list(value) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new TypeError('El catálogo debe ser una lista');
  return value;
}

async function sitemap(req, res) {
  const [tienda, aprende] = await Promise.all([content('tienda'), content('aprende')]);
  const [products, courses, workshops, resources, posts] = await Promise.all(['products', 'courses', 'workshops', 'resources', 'posts'].map(entities));
  const urls = new Set(['/', '/sobre-mi', '/tienda', '/aprende', '/blog', '/encargo-personalizado', '/contacto', '/politica-de-privacidad', '/terminos-y-condiciones', '/servicios/rotulacion', '/servicios/personalizados', '/servicios/packaging', '/servicios/souvenirs']);
  published(tienda.products, products, 'p').forEach(id => urls.add(`/tienda/producto?id=${encodeURIComponent(id)}`));
  [['cursos','curso',courses,'cu'],['talleres','taller',workshops,'w'],['gratis','recurso',resources,'g']].forEach(([field, route, overrides, prefix]) => published(aprende[field], overrides, prefix).forEach(id => urls.add(`/aprende/${route}?id=${encodeURIComponent(id)}`)));
  published(aprende.blog, posts, 'b').forEach(id => urls.add(`/blog?id=${encodeURIComponent(id)}`));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...urls].map(path => `  <url><loc>${BASE}${path.replace(/&/g, '&amp;')}</loc></url>`).join('\n')}\n</urlset>`;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(xml);
};

module.exports = async function handler(req, res) {
  try { await sitemap(req, res); }
  catch (_) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(503).send('Mapa del sitio temporalmente no disponible');
  }
};
