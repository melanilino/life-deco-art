const RICH_TEXT_ALLOWED_TAGS = new Set([
  'P', 'BR', 'STRONG', 'B', 'EM', 'I', 'H2', 'H3',
  'UL', 'OL', 'LI', 'A', 'BLOCKQUOTE'
]);
const RICH_TEXT_DROP_CONTENT_TAGS = new Set([
  'SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH'
]);

// Check the browser-parsed protocol, including embedded tabs/newlines. Keep
// approved relative links and placeholders; never allow executable URL schemes.
export function safePublicHref(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const parsed = new URL(value.trim(), 'https://lifedecoart.com/');
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol)
      && !parsed.username && !parsed.password ? value : '';
  } catch (_) { return ''; }
}

function sanitizeContentLinks(value) {
  if (!value || typeof value !== 'object') return value;
  let changed = false;
  if (Array.isArray(value)) {
    const next = value.map(item => { const safe = sanitizeContentLinks(item); if (safe !== item) changed = true; return safe; });
    return changed ? next : value;
  }
  const next = {};
  for (const [key, item] of Object.entries(value)) {
    const safe = typeof item === 'string' && /(?:url|href)$/i.test(key)
      ? safePublicHref(item) : sanitizeContentLinks(item);
    if (safe !== item) changed = true;
    next[key] = safe;
  }
  return changed ? next : value;
}

function isSafeRichTextUrl(value) {
  const url = String(value || '').trim();
  if (!url) return false;
  if (/^(https?:|mailto:|tel:)/i.test(url)) return true;
  return /^(\/|#|\?|\.\.?\/)/.test(url);
}

// Preserve the legal pages' branded title and section wrappers.
const LEGAL_TAGS = new Set([...RICH_TEXT_ALLOWED_TAGS, 'SPAN', 'DIV', 'SECTION', 'H1', 'H4']);
const LEGAL_CLASSES = new Set(['lda-script-hero', 'legal-section']);
const LEGAL_STYLES = new Set(['font-size', 'font-weight', 'font-family', 'font-style', 'line-height', 'color', 'margin', 'margin-bottom', 'padding-left', 'text-align', 'letter-spacing', 'position', 'top']);

export function sanitizeRichHtml(value, { legal = false } = {}) {
  const source = String(value || '');
  if (!source || typeof DOMParser === 'undefined') return '';

  const doc = new DOMParser().parseFromString(source, 'text/html');
  const root = doc.body;
  if (!root) return '';

  const cleanNode = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      return doc.createTextNode(node.textContent || '');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return null;

    const tag = node.tagName.toUpperCase();
    if (RICH_TEXT_DROP_CONTENT_TAGS.has(tag)) return null;

    const children = [...node.childNodes].map(cleanNode).filter(Boolean);
    if (!(legal ? LEGAL_TAGS : RICH_TEXT_ALLOWED_TAGS).has(tag)) {
      const fragment = doc.createDocumentFragment();
      children.forEach((child) => fragment.appendChild(child));
      return fragment;
    }

    const clean = doc.createElement(tag.toLowerCase());
    if (legal) {
      const classes = [...node.classList].filter(name => LEGAL_CLASSES.has(name));
      if (classes.length) clean.className = classes.join(' ');
      for (const property of LEGAL_STYLES) {
        const value = node.style.getPropertyValue(property);
        // Keep typography without URLs, custom properties or CSS functions.
        if (value && !/[()\\]|url|expression|@/i.test(value) &&
            (property !== 'position' || value === 'relative')) {
          clean.style.setProperty(property, value);
        }
      }
    }
    if (tag === 'A') {
      const href = node.getAttribute('href');
      if (isSafeRichTextUrl(href)) clean.setAttribute('href', href.trim());
      const title = node.getAttribute('title');
      if (title) clean.setAttribute('title', title.slice(0, 300));
      if (node.getAttribute('target') === '_blank') {
        clean.setAttribute('target', '_blank');
        clean.setAttribute('rel', 'noopener noreferrer');
      }
    }
    children.forEach((child) => clean.appendChild(child));
    return clean;
  };

  const output = doc.createElement('div');
  [...root.childNodes].map(cleanNode).filter(Boolean).forEach((node) => output.appendChild(node));
  return output.innerHTML;
}

export function sanitizePageContent(pageId, data) {
  if (!data || typeof data !== 'object') return {};
  data = sanitizeContentLinks(data);
  if (pageId === 'privacidad' || pageId === 'terminos') {
    const clean = { ...data };
    for (const field of ['title', 'body']) {
      if (typeof clean[field] === 'string') clean[field] = sanitizeRichHtml(clean[field], { legal: true });
    }
    return clean;
  }
  if (pageId !== 'aprende' || !Array.isArray(data.blog)) return data;
  return {
    ...data,
    blog: data.blog.map((item) => ({
      ...item,
      content: sanitizeRichHtml(item && item.content),
    })),
  };
}

export function sanitizeEntityContent(type, data) {
  data = sanitizeContentLinks(data);
  return type === 'posts' && data && typeof data.content === 'string'
    ? { ...data, content: sanitizeRichHtml(data.content) }
    : data;
}
