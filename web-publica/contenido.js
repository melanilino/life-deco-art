(() => {
  const cms = import('/cms.js');
  const names = {
    courses: ['cursos', 'cu'],
    workshops: ['talleres', 'w'],
    resources: ['gratis', 'g'],
    posts: ['blog', 'b'],
    essentials: ['esenciales', 'e'],
  };
  const options = { publicOnly: true, includeDrafts: true };
  const active = item => !item.status || ['Publicado', 'Activo'].includes(item.status);
  window.ldaPageContent = name => cms.then(api => api.getPageContent(name));
  window.ldaEntries = async type => {
    const api = await cms;
    const [key, prefix] = names[type] || [];
    const [page, entries] = await Promise.all([
      key ? api.getPageContent('aprende') : {},
      api.getEntities(type, options),
    ]);
    const legacy = Array.isArray(page[key]) ? page[key] : [];
    const merged = new Map(legacy.map((item, i) => [String(item.id || prefix + (i + 1)), item]));
    for (const entity of entries) {
      const id = String(entity.id);
      const base = merged.get(id);
      merged.set(id, { ...base, ...entity, status: entity.status || base?.status });
    }
    return [...merged.entries()].filter(([, item]) => active(item)).map(([id, item]) => ({ ...item, id }));
  };
  window.ldaRichText = async (html, options) => (await cms).sanitizeRichHtml(String(html || ''), options);
  document.addEventListener('DOMContentLoaded', async () => {
    const pictures = {
      '/': { '.about img': 'melaniPhotoUrl', '.cmp img:first-child': 'cwCompareBeforeUrl', '.cmp img.after': 'cwCompareAfterUrl',
        '.services .row:nth-of-type(1) img': 'servPersonalizadosUrl', '.services .row:nth-of-type(2) img': 'servRotulacionUrl',
        '.services .row:nth-of-type(3) img': 'servPackagingUrl', '.services .row:nth-of-type(4) img': 'servSouvenirsUrl' },
      '/sobre-mi': { '.story img': 'heroImageUrl', '.feat img': 'featuredImageUrl' },
      '/tienda': { '.feat img': 'bannerImageUrl' },
    };
    const path = location.pathname;
    const pageIds = { '/': 'inicio', '/sobre-mi': 'sobremi', '/tienda': 'tienda', '/aprende': 'aprende', '/contacto': 'contacto', '/encargo-personalizado': 'encargos' };
    try {
      const [page, global] = await Promise.all([
        pageIds[path] ? window.ldaPageContent(pageIds[path]) : {},
        window.ldaPageContent('global'),
      ]);
      for (const [selector, key] of Object.entries(pictures[path] || {})) {
        const image = document.querySelector(selector);
        if (!image || !/^https?:\/\//i.test(page[key] || '')) continue;
        image.src = page[key];
        if (page.imageAlts?.[key]) image.alt = page.imageAlts[key];
        if (page.imageMeta?.[key]?.srcset) image.srcset = page.imageMeta[key].srcset;
      }
      if (page.seoTitle) document.title = page.seoTitle;
      if (page.seoDescription) {
        let meta = document.querySelector('meta[name="description"]');
        if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.append(meta); }
        meta.content = page.seoDescription;
      }
      if (page.searchVisibility === 'No indexar') {
        let robots = document.querySelector('meta[name="robots"]');
        if (!robots) { robots = document.createElement('meta'); robots.name = 'robots'; document.head.append(robots); }
        robots.content = 'noindex, nofollow';
      }
      const whatsapp = String(global.whatsappNumber || '').replace(/\D/g, '');
      document.querySelectorAll('a.wa').forEach(link => {
        if (whatsapp) link.href = 'https://wa.me/' + whatsapp;
        if (global.whatsappFloatingVisible === false) link.hidden = true;
      });
    } catch (error) {
      console.warn('No se pudo actualizar la configuración pública.', error);
    }
  });
})();
