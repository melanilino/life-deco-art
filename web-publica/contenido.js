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

  async function updateHomeSpotlight(page) {
    const sheet = document.querySelector('#aprende .workshop-sheet');
    if (!sheet) return;
    const type = page.spotlightDestinationType || 'section';
    const target = page.spotlightDestinationId;
    const collections = { course: 'courses', workshop: 'workshops', free: 'resources', blog: 'posts' };
    const paths = { course: '/aprende/curso', workshop: '/aprende/taller', free: '/aprende/recurso', blog: '/blog' };
    const section = { course: 'cursos', workshop: 'talleres', free: 'gratis', blog: 'blog', community: 'comunidad' };
    const item = collections[type] && target ? (await window.ldaEntries(collections[type])).find(entry => String(entry.id) === String(target)) : null;
    const label = sheet.querySelector('.space-y-6 > p:first-child');
    const heading = sheet.querySelector('h2');
    const description = sheet.querySelector('h2 + p');
    const link = sheet.querySelector('.editorial-cta');
    const title = item?.name || item?.title || page.spotlightTitle;
    if (title && title.trim().toLowerCase() !== 'lettering desde cero') heading.textContent = title;
    if (page.spotlightEyebrow) label.textContent = page.spotlightEyebrow;
    if (item?.summary || item?.description || item?.desc || item?.excerpt || page.spotlightDescription) {
      description.textContent = item?.summary || item?.description || item?.desc || item?.excerpt || page.spotlightDescription;
    }
    if (item || target) {
      link.href = item && paths[type] ? paths[type] + '?id=' + encodeURIComponent(item.id) : '/aprende?tab=' + encodeURIComponent(section[type] || String(target || 'talleres').toLowerCase());
    }
    if (page.spotlightButtonLabel) link.textContent = page.spotlightButtonLabel;
    const image = sheet.querySelector('img');
    const url = item?.imageUrl || page.cursoSpotlightUrl;
    if (/^https?:\/\//i.test(url || '')) image.src = url;
    const fields = sheet.querySelectorAll('.border-t > div');
    const date = item?.date || page.spotlightDate;
    const modality = item?.modality || page.spotlightModality;
    if (date && fields[0]) {
      const parsed = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Intl.DateTimeFormat('es-DO', { dateStyle:'long', timeZone:'UTC' }).format(new Date(date + 'T12:00:00Z')) : date;
      fields[0].lastElementChild.textContent = parsed;
    }
    if (modality && fields[1]) fields[1].lastElementChild.textContent = modality;
  }
  function applyComparisonFraming(image, adjustment) {
    // Same 16:9 cover geometry and frame-relative offsets as the CMS image editor.
    const zoom = Math.min(3, Math.max(1, Number(adjustment?.zoom) / 100 || 1));
    const update = () => {
      if (!image.naturalWidth || !image.naturalHeight) return;
      const ratio = image.naturalWidth / image.naturalHeight;
      const frameRatio = 16 / 9;
      const width = Math.max(1, ratio / frameRatio) * zoom * 100;
      const height = Math.max(1, frameRatio / ratio) * zoom * 100;
      const clampOffset = (value, size) => {
        const limit = (size - 100) / 2;
        return Math.max(-limit, Math.min(limit, Number(value) || 0));
      };
      Object.assign(image.style, {
        position: 'absolute',
        width: `${width}%`,
        height: `${height}%`,
        maxWidth: 'none',
        left: `${50 + clampOffset(adjustment?.x, width)}%`,
        top: `${50 + clampOffset(adjustment?.y, height)}%`,
        transform: 'translate(-50%, -50%)',
      });
    };
    image.addEventListener('load', update);
    if (image.complete) update();
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const pictures = {
      '/': { '#sobre-mi img': 'melaniPhotoUrl', '#compare-before img': 'cwCompareBeforeUrl', '[aria-label="Pieza terminada"] img': 'cwCompareAfterUrl',
        '#servicios [aria-label="Personalizados"] img': 'servPersonalizadosUrl', '#servicios [aria-label="Rotulación"] img': 'servRotulacionUrl',
        '#servicios [aria-label="Packaging"] img': 'servPackagingUrl', '#servicios [aria-label="Souvenirs"] img': 'servSouvenirsUrl' },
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
        if (!image) continue;
        if (key === 'cwCompareBeforeUrl' || key === 'cwCompareAfterUrl') {
          applyComparisonFraming(image, page.imageAdjustments?.[key]);
        }
        if (!/^https?:\/\//i.test(page[key] || '')) continue;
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
      if (path === '/') await updateHomeSpotlight(page);
    } catch (error) {
      console.warn('No se pudo actualizar la configuración pública.', error);
    }
  });
})();
