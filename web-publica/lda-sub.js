/* Life Deco Art · subpáginas del prototipo (2026-12-17)
   Textos copiados de lifedecoart.com tal como se ven el 2026-12-17. Donde la web actual muestra
   un título sin contenido, el prototipo pone un recuadro rayado "Sin contenido en la web actual". */
(function () {
const F = {
  inicio: '/', sobre: '/sobre-mi', tienda: '/tienda', aprende: '/aprende',
  contacto: '/contacto', encargo: '/?encargo-directo#encargo', producto: '/tienda/producto',
  curso: '/aprende/curso', taller: '/aprende/taller', recurso: '/aprende/recurso',
  blog: '/blog', articulo: '/blog'
};
const u = (key, id) => {
  if (key === 'servicio') return '/servicios/' + encodeURIComponent(id);
  if (key === 'legal') return id === 'terminos' ? '/terminos-y-condiciones' : '/politica-de-privacidad';
  return F[key] + (id ? '?id=' + encodeURIComponent(id) : '');
};
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const GAP = (t) => `<div class="gap">${t || ''}</div>`;

/* ---------- datos ---------- */
const GAL = {personalizados: ['https://firebasestorage.googleapis.com/v0/b/lifedecoart-cms.firebasestorage.app/o/content-images%2Fproducts%2F1794539953777_1.webp?alt=media&token=9c8b01e1-4f7f-42cd-9108-610ae0fe72e0', 'https://firebasestorage.googleapis.com/v0/b/lifedecoart-cms.firebasestorage.app/o/content-images%2Fproducts%2F1794540319584_2.webp?alt=media&token=f2cfe2c8-7c56-472c-9bf5-6f50c786c793', 'https://firebasestorage.googleapis.com/v0/b/lifedecoart-cms.firebasestorage.app/o/content-images%2Fproducts%2F1794540000608_11.webp?alt=media&token=c839ea71-b1fa-4ede-8f9a-0867620b5124'], souvenirs: ['https://firebasestorage.googleapis.com/v0/b/lifedecoart-cms.firebasestorage.app/o/content-images%2Fproducts%2F1794540080216_3.webp?alt=media&token=906f0c2e-d978-4638-a7bf-7aa4c2ae9fe9', 'https://firebasestorage.googleapis.com/v0/b/lifedecoart-cms.firebasestorage.app/o/content-images%2Fproducts%2F1794540037510_9.webp?alt=media&token=8d958845-e370-4c50-bbda-d866f5beacfe', 'https://firebasestorage.googleapis.com/v0/b/lifedecoart-cms.firebasestorage.app/o/content-images%2Fproducts%2F1794540365046_5.webp?alt=media&token=6fa5f5fa-40fe-4301-82de-6919a5650fcb'], rotulacion: ['https://firebasestorage.googleapis.com/v0/b/lifedecoart-cms.firebasestorage.app/o/content-images%2Fproducts%2F1794540349251_4.webp?alt=media&token=058da75d-7d9d-420b-9696-cdea89d9b791', 'https://firebasestorage.googleapis.com/v0/b/lifedecoart-cms.firebasestorage.app/o/content-images%2Fproducts%2F1794540408748_7.webp?alt=media&token=51589bcf-7248-4101-9ba4-7e2d56a6f55e', 'https://firebasestorage.googleapis.com/v0/b/lifedecoart-cms.firebasestorage.app/o/content-images%2Fproducts%2F1794540456718_10.webp?alt=media&token=eb6f70cb-bc56-458c-a82e-2230edf0a9d0'], packaging: ['https://firebasestorage.googleapis.com/v0/b/lifedecoart-cms.firebasestorage.app/o/content-images%2Fproducts%2F1794540080216_3.webp?alt=media&token=906f0c2e-d978-4638-a7bf-7aa4c2ae9fe9', 'https://firebasestorage.googleapis.com/v0/b/lifedecoart-cms.firebasestorage.app/o/content-images%2Fproducts%2F1794540037510_9.webp?alt=media&token=8d958845-e370-4c50-bbda-d866f5beacfe', 'https://firebasestorage.googleapis.com/v0/b/lifedecoart-cms.firebasestorage.app/o/content-images%2Fproducts%2F1794540385841_6.webp?alt=media&token=84eb0180-ffe9-4cac-96a8-d157f93c081e']};
const SERVICES = {
  rotulacion: { name: 'Rotulación', desc: 'Rótulos y letreros pintados a mano para fachadas, vidrieras, vehículos y espacios comerciales.', types: ['Fachadas', 'Vidrieras', 'Vehículos', 'Señalética interior'],
    img: 'https://firebasestorage.googleapis.com/v0/b/lifedecoart-cms.firebasestorage.app/o/content-files%2Finicio%2F1786503962208_ChatGPT-Image-31-jul-2026-21_45_27.webp?alt=media&token=5a00c0e3-3525-4bf0-9a15-3eb80565e93b' },
  personalizados: { name: 'Personalizados', desc: 'Piezas hechas a mano con nombres, frases y detalles a medida para regalar o conservar.', types: ['Cuadros', 'Bandejas', 'Cajas', 'Llaveros'],
    img: 'https://firebasestorage.googleapis.com/v0/b/lifedecoart-cms.firebasestorage.app/o/content-files%2Finicio%2F1786503918975_Dise-o-sin-t-tulo-2.webp?alt=media&token=5a594ef1-c02e-4fea-add9-4ddefb8d2a94' },
  packaging: { name: 'Packaging', desc: 'Diseño y rotulado de empaques para marcas y pequeños negocios que buscan una presentación distinta.', types: ['Cajas de producto', 'Etiquetas', 'Bolsas', 'Tarjetas de agradecimiento'],
    img: 'https://firebasestorage.googleapis.com/v0/b/lifedecoart-cms.firebasestorage.app/o/content-files%2Finicio%2F1786503939192_IMG_5613.webp?alt=media&token=fd70976b-3481-4f99-b56a-7936fddf92be' },
  souvenirs: { name: 'Souvenirs', desc: 'Detalles personalizados en cantidad para bodas, cumpleaños y eventos corporativos.', types: ['Bodas', 'Cumpleaños', 'Baby showers', 'Eventos corporativos'],
    img: 'https://firebasestorage.googleapis.com/v0/b/lifedecoart-cms.firebasestorage.app/o/content-files%2Finicio%2F1786503946781_ChatGPT-Image-2-ago-2026-08_05_14.webp?alt=media&token=5b9333d4-2b94-4d22-8a74-c641ecd6acc1' }
};
const LEGAL = {
  privacidad: { title: 'Política de privacidad', titleHtml: 'Política de <span class="script">privacidad</span>', path: '/politica-de-privacidad',
    dek: 'Tu privacidad es importante para nosotros. Esta política explica qué información recopilamos, cómo la usamos y qué derechos tienes sobre ella.',
    secs: [
      ['Suscripción a novedades', ['p', 'Cuando proporcionas tu correo en el formulario del pie de página o en Aprende → Comunidad y pulsas el botón para unirte, solicitas recibir las novedades de Life Deco Art por correo electrónico. Puedes cancelar tu suscripción desde el enlace incluido en esos correos.']],
      ['Qué información recopilamos', ['ul', ['Datos de contacto que nos proporcionas voluntariamente: nombre, correo electrónico, número de teléfono.', 'Detalles de personalización de tu pedido (nombres, fechas, frases) necesarios para elaborar tu pieza.', 'Información que compartes al escribirnos por WhatsApp, correo o formularios del sitio.']]],
      ['Cómo usamos tu información', ['ul', ['Para procesar y entregar tus pedidos o servicios contratados.', 'Para responder tus consultas y coordinar detalles de talleres o cursos.', 'Para enviarte novedades solo si te suscribes voluntariamente a nuestra comunidad o newsletter.']]],
      ['Con quién compartimos tu información', ['p', 'No vendemos ni compartimos tus datos personales con terceros para fines publicitarios. Solo compartimos la información estrictamente necesaria con servicios de envío para completar la entrega de tu pedido.']],
      ['Cómo protegemos tu información', ['p', 'Tomamos medidas razonables para proteger tus datos frente a accesos no autorizados. Sin embargo, ningún medio de transmisión por internet es 100% seguro.']],
      ['Tus derechos', ['p', 'Puedes solicitar en cualquier momento acceder, corregir o eliminar tus datos personales que tengamos almacenados, escribiéndonos directamente.']],
      ['Cambios a esta política', ['p', 'Podemos actualizar esta política ocasionalmente. La fecha de la última actualización se indica al final de esta página.']],
      ['Contacto', ['p', 'Para cualquier consulta sobre esta política, escríbenos a <a href="mailto:hola@lifedecoart.com">hola@lifedecoart.com</a>.']]
    ] },
  terminos: { title: 'Términos y condiciones', titleHtml: 'Términos y <span class="script">condiciones</span>', path: '/terminos-y-condiciones',
    dek: 'Al realizar un pedido o contratar un servicio con Life Deco Art, aceptas los siguientes términos. Si tienes dudas sobre alguno de ellos, escríbenos antes de confirmar tu compra.',
    secs: [
      ['Pedidos y personalización', ['p', 'Los productos personalizados se elaboran según la información que nos proporciones (nombres, fechas, frases, colores). Es tu responsabilidad verificar que estos datos sean correctos antes de aprobar el diseño final; una vez aprobado, se inicia la producción.']],
      ['Tiempos de entrega', ['p', 'Los tiempos indicados en cada producto son estimados y pueden variar según la temporada, la complejidad de la pieza o pedidos en volumen. Te avisaremos si un pedido requiere más tiempo del previsto.']],
      ['Pagos', ['p', 'Para iniciar la producción de un encargo personalizado se solicita un anticipo. El saldo restante se abona antes o al momento de la entrega, según lo acordado.']],
      ['Cambios y devoluciones', ['p', 'Por tratarse de piezas hechas a mano y, en muchos casos, personalizadas, no se aceptan devoluciones una vez iniciada o finalizada la producción, salvo defecto de fabricación. Si tu pieza llega dañada, contáctanos dentro de las primeras 48 horas con fotos del producto y el empaque.']],
      ['Propiedad de los diseños', ['p', 'Los diseños, ilustraciones y piezas de lettering creadas por Life Deco Art son propiedad intelectual del estudio. No está permitida su reproducción o reventa sin autorización previa.']],
      ['Cursos y talleres', ['p', 'El acceso a cursos digitales y la participación en talleres presenciales o virtuales es personal e intransferible, salvo que se indique lo contrario para talleres grupales o corporativos.']],
      ['Cambios en estos términos', ['p', 'Estos términos pueden actualizarse ocasionalmente. Te recomendamos revisarlos periódicamente. El uso continuo de nuestros servicios implica la aceptación de la versión vigente.']],
      ['Contacto', ['p', 'Para cualquier consulta sobre estos términos, escríbenos a <a href="mailto:hola@lifedecoart.com">hola@lifedecoart.com</a>.']]
    ] }
};

/* ---------- cabecera y pie ---------- */
function chrome(current) {
  const nav = [['inicio', 'Inicio'], ['sobre', 'Sobre mí'], ['tienda', 'Tienda'], ['aprende', 'Aprende'], ['contacto', 'Contacto']]
    .map(([k, t]) => `<a href="${u(k)}"${k === current ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  document.body.insertAdjacentHTML('afterbegin', `<header class="editorial-header"><div class="editorial-wrap"><a href="${u('inicio')}" class="editorial-logo">Life Deco Art</a><nav aria-label="Navegación principal">${nav}<a href="${u('encargo')}">Crear encargo</a></nav><details><summary aria-label="Menú"><span class="editorial-menu-icon" aria-hidden="true"></span></summary><nav aria-label="Navegación móvil">${nav}<a href="${u('encargo')}">Crear encargo</a></nav></details></div></header>`);
  document.body.insertAdjacentHTML('beforeend', `<footer><div class="wrap"><div class="top">
    <div class="brand"><p class="motto">Letras<br><b>BONITAS</b><br>y con<br><span class="camellia-motto">propósito</span><span class="motto-period">.</span></p></div>
    <div class="col nav"><h4>Explora</h4><ul><li><a href="${u('inicio')}">Inicio</a></li><li><a href="${u('sobre')}">Sobre mí</a></li><li><a href="${u('tienda')}">Tienda</a></li><li><a href="${u('aprende')}">Aprende</a></li><li><a href="${u('contacto')}">Contacto</a></li></ul></div>
    <div class="col soc"><h4>Sígueme</h4><div class="sq"><a href="https://web.facebook.com/lifedecoart/" aria-label="Facebook">FB</a><a href="https://www.instagram.com/lifedecoart" aria-label="Instagram">IG</a><a href="https://www.tiktok.com/@lifedecoart" aria-label="TikTok">TT</a><a href="https://www.pinterest.com/lifedecoart/" aria-label="Pinterest">PIN</a></div><ul><li><a href="mailto:hola@lifedecoart.com">hola@lifedecoart.com</a></li><li><a href="tel:+18495390410">+1 849-539-0410</a></li></ul></div>
    <div class="news"><h4>Comunidad</h4><form onsubmit="return false"><input type="email" placeholder="Tu correo" aria-label="Correo"><button>Unirme</button></form></div>
  </div><div class="legal"><span>© 2026</span><span class="lk"><a href="${u('legal', 'privacidad')}">Política de privacidad</a><a href="${u('legal', 'terminos')}">Términos y condiciones</a></span></div></div></footer>
  <a class="wa" href="https://wa.me/18495390410" aria-label="Escríbeme por WhatsApp"><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3C8.8 3 3 8.6 3 15.6c0 2.4.7 4.7 1.9 6.6L3.4 28.6l6.6-1.8c1.8 1 3.9 1.5 6 1.5 7.2 0 13-5.6 13-12.7S23.2 3 16 3z"/><path class="ph" transform="translate(5.8 5.4) scale(.85)" d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg></a>`);
}
const crumbs = (arr) => `<nav class="crumbs" aria-label="Ruta de navegación">${arr.map(([t, h], i) => (i ? '<i>›</i>' : '') + (h ? `<a href="${h}">${esc(t)}</a>` : `<span>${esc(t)}</span>`)).join('')}</nav>`;
const originalIds = {
  '/aprende/cursos/lettering-para-bodas': 'cu1',
  '/aprende/talleres/lettering-desde-cero': 'w1',
  '/aprende/gratis/plantilla-trazos-basicos': 'g1',
  '/politica-de-privacidad': 'privacidad',
  '/terminos-y-condiciones': 'terminos'
};
const id = () => new URLSearchParams(location.search).get('id') || originalIds[location.pathname] ||
  (location.pathname.startsWith('/servicios/') ? location.pathname.split('/').at(-1) : '');
const records = items => Object.fromEntries(items.map(item => [item.id, item]));
const publicUrl = value => /^https?:\/\//i.test(value || '') ? esc(value) : '';
function unavailable(label) {
  setTitle(label);
  main(`<section class="sec"><div class="wrap"><h1>${esc(label)}</h1><a class="line" href="${u('aprende')}">Volver a Aprende</a></div></section>`);
}
const main = (html) => { document.getElementById('app').innerHTML = html; };
const setTitle = (t) => { document.title = t + ' · Life Deco Art'; };

/* ---------- páginas ---------- */
const PAGES = {
  producto(catalog) {
    const P = catalog.products;
    const productId = id() || (location.pathname === '/tienda/bandeja-te-elijo-hoy' ? 'p1' : '');
    const p = P.find(x => x.id === productId);
    if (!p) {
      setTitle('Producto no disponible');
      main(`<section class="sec"><div class="wrap"><h1>Producto no disponible</h1><a class="line" href="${u('tienda')}">Ver tienda</a></div></section>`);
      return;
    }
    setTitle(p.name);
    const gallery = [
      { url: p.imageUrl, alt: p.imageAlts?.imageUrl || p.name },
      ...(Array.isArray(p.gallery) ? p.gallery.map(item => typeof item === 'string' ? { url: item } : item) : []),
    ].filter(item => item && publicUrl(item.url));
    const same = P.filter(x => x.id !== p.id && x.category === p.category), rest = P.filter(x => x.id !== p.id && x.category !== p.category);
    const rel = [...same, ...rest].slice(0, 4);
    const soon = !p.price || /pr[oó]ximamente/i.test(p.price);
    const card = x => `<a class="item rv" href="${u('producto', x.id)}"><span class="ph"><img src="${esc(x.imageUrl)}" alt="${esc(x.name)}" loading="lazy">${x.tag ? `<span class="lbl">${esc(x.tag)}</span>` : ''}</span><h3>${esc(x.name)}</h3><div class="price${!x.price || /pr[oó]x/i.test(x.price) ? ' s' : ''}">${esc(x.price || 'Próximamente')}</div></a>`;
    main(`<section class="pd"><div class="wrap">
      ${crumbs([['Tienda', u('tienda')], [p.category, u('tienda')], [p.subcategory, u('tienda')], [p.name]])}
      <div class="grid2">
        <div class="gal"><div class="main">${gallery.length ? `<img src="${publicUrl(gallery[0].url)}" alt="${esc(gallery[0].alt || p.name)}">` : GAP('Foto del producto')}${p.tag ? `<span class="lbl">${esc(p.tag)}</span>` : ''}</div>
          ${gallery.length > 1 ? `<div class="product-thumbnails">${gallery.map((item, index) => `<button type="button" aria-label="Ver foto ${index + 1}" aria-pressed="${index === 0}" data-photo="${index}"><img src="${publicUrl(item.url)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
        </div>
        <div class="info">
          <span class="lab">${esc(p.subcategory)}</span>
          <h1>${esc(p.name)}</h1>
          <div class="price${soon ? ' s' : ''}">${esc(p.price || 'Próximamente')}</div>
          <p class="desc">${esc(p.desc)}</p>
          <div class="opt">
            <label class="f"><span>Frase o texto</span><input type="text" placeholder="&quot;Te elijo hoy y siempre&quot; — o la frase que prefieras"></label>
            <div class="f"><span>Color de base</span><div class="sw">${p.colors.map((c, i) => `<button type="button" class="${i ? '' : 'on'}" style="background:${c.hex}" aria-label="Color de base: ${esc(c.name)}" data-n="${esc(c.name)}"></button>`).join('')}</div></div>
            <div class="f"><span>Tamaño</span><div class="chips">${p.sizes.map((s, i) => `<button type="button" class="${i ? '' : 'on'}">${esc(s)}</button>`).join('')}</div></div>
          </div>
          <div class="inc">
            <div><span class="lab">Incluye</span><ul>${p.includes.map(x => `<li><b>✓</b>${esc(x)}</li>`).join('')}</ul></div>
            <div class="no"><span class="lab">No incluye</span><ul>${p.excludes.map(x => `<li><b>✕</b>${esc(x)}</li>`).join('')}</ul></div>
          </div>
          <dl class="meta3"><div><dt>Elaboración</dt><dd>${esc(p.delivery)}</dd></div><div><dt>Envío</dt><dd>${esc(p.shipping)}</dd></div></dl>
          <div class="acts"><a class="btn" data-product-order href="https://wa.me/${catalog.whatsapp}">Pedir por WhatsApp</a><span class="btn off">Comprar — próximamente</span></div>
        </div>
      </div></div></section>
      <section class="related"><div class="wrap"><div class="top"><div><span class="lab" style="margin-bottom:22px">Sigue mirando</span><h2 class="h2">También te podría <span class="script">gustar</span></h2></div><a class="line shop-link-desktop" href="${u('tienda')}">Ver la tienda</a></div>
      <div class="items">${rel.map(card).join('')}</div><div class="shop-link-mobile"><a class="line" href="${u('tienda')}">Ver la tienda</a></div></div></section>
      <section class="sec"><div class="wrap"><div class="next shop-quote"><div><span class="lab">Encargo a medida</span><h2>¿Tienes otra idea en <span class="script">mente</span>?</h2><p>Hagamos una pieza 100% a medida, creada desde cero para ti.</p></div><a class="btn" href="/?encargo-directo#encargo">Crear encargo</a></div></div></section>`);
    document.querySelectorAll('.sw button').forEach(b => b.onclick = () => { document.querySelectorAll('.sw button').forEach(x => x.classList.remove('on')); b.classList.add('on'); });
    document.querySelectorAll('.chips button').forEach(b => b.onclick = () => { b.parentElement.querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on'); });
    const thumbnails = [...document.querySelectorAll('.product-thumbnails button')];
    thumbnails.forEach(button => button.addEventListener('click', () => {
      const selected = gallery[Number(button.dataset.photo)];
      const photo = document.querySelector('.pd .gal .main img');
      photo.src = selected.url;
      photo.alt = selected.alt || p.name;
      thumbnails.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    }));
    const order = document.querySelector('[data-product-order]');
    const updateOrder = () => {
      const text = document.querySelector('.pd .opt input').value.trim();
      const color = document.querySelector('.pd .sw .on')?.dataset.n;
      const size = document.querySelector('.pd .chips .on')?.textContent;
      const url = new URL('https://wa.me/' + catalog.whatsapp);
      url.searchParams.set('text', [
        'Hola, me interesa ' + p.name + '.',
        text && 'Texto: ' + text,
        color && 'Color: ' + color,
        size && 'Tamaño: ' + size,
      ].filter(Boolean).join('\n'));
      order.href = url.href;
    };
    document.querySelector('.pd .opt').addEventListener('click', updateOrder);
    document.querySelector('.pd .opt').addEventListener('input', updateOrder);
    updateOrder();
  },
  async servicio() {
    const k = id();
    const live = (await window.ldaEntries('services')).find(item => item.id === k || item.slug === k);
    if (!live && !SERVICES[k]) return unavailable('Servicio no disponible');
    const s = { ...SERVICES[k], ...live };
    setTitle(s.name);
    main(`<section class="intro"><div class="wrap">
      ${crumbs([['Servicios', u('inicio')], [s.name]])}
      <div class="svc-hero"><div><span class="lab">Servicio</span><h1 class="big">${esc(s.name)}</h1><p class="lead">${esc(s.desc)}</p></div>
      <div class="ph rv"><img src="${s.img}" alt="${esc(s.name)}"></div></div></div></section>
      <section class="sec"><div class="wrap svc-types"><div class="rv"><span class="lab">Qué hago</span><h2 class="h2">Tipos de trabajo <span class="script">incluidos</span></h2></div>
      <ul class="types rv">${s.types.map((t, i) => `<li><span class="n">${i + 1}</span><h3>${esc(t)}</h3></li>`).join('')}</ul></div></section>
      <section class="sec"><div class="wrap"><span class="lab">Proyectos</span><h2 class="h2" style="margin-bottom:50px">Galería de <span class="script">proyectos</span></h2>
      <div class="gal3 rv">${(GAL[k] || []).map(src => `<div class="gi"><img src="${src}" alt="${esc(s.name)}" loading="lazy"></div>`).join('')}</div></div></section>
      <section class="sec"><div class="wrap"><div class="next service-quote rv"><div><span class="lab">Cotización</span><h2>¿Cotizamos tu <span class="script">proyecto</span>?</h2><p>Cuéntame qué necesitas y te respondo con opciones y tiempos.</p></div><a class="btn" href="${u('encargo')}">Solicitar cotización</a></div></div></section>`);
  },
  async curso() { course(records(await window.ldaEntries('courses')), 'curso', 'Cursos', 'Curso'); },
  async taller() { course(records(await window.ldaEntries('workshops')), 'taller', 'Talleres', 'Taller'); },
  async recurso() {
    const r = (await window.ldaEntries('resources')).find(item => item.id === id());
    if (!r) return unavailable('Recurso no disponible');
    setTitle(r.title);
    main(`<section class="intro" style="padding-bottom:140px"><div class="wrap">
      ${crumbs([['Aprende', u('aprende')], ['Gratis', u('aprende') + '?tab=gratis'], [r.title]])}
      <div class="rs">
        <div class="shots"><div class="ph-box">Vista previa</div><div class="nav"><button type="button" aria-label="Anterior">‹</button><span>1 / 1</span><button type="button" aria-label="Siguiente">›</button></div></div>
        <div><span class="lab">Recurso gratuito</span><h1>${esc(r.title)}</h1><p class="desc">${esc(r.description)}</p><span class="fmt">${esc(r.format)}</span>
          <ul class="checks" style="margin-top:34px"><li class="lab" style="margin-bottom:10px;color:var(--gold)">Qué contiene</li>${(r.contains || []).map(x => `<li><b>✓</b>${esc(x)}</li>`).join('')}</ul>
          <div class="blk"><span class="lab">Para quién está pensado</span><p>${esc(r.audience)}</p></div>
          <div class="blk"><span class="lab">Cómo usarla</span><p>${esc(r.usage)}</p></div>
          ${publicUrl(r.fileUrl || r.downloadUrl || r.url) ? `<a class="btn" href="${publicUrl(r.fileUrl || r.downloadUrl || r.url)}" target="_blank" rel="noopener noreferrer">Descargar gratis</a>` : `<span class="btn off">Descargar gratis</span>`}
        </div>
      </div></div></section>
      <section class="sec"><div class="wrap"><div class="next rv"><div><span class="lab">Tu siguiente paso</span><h3>Explora los cursos y talleres</h3><p>Sigue aprendiendo con el contenido disponible en Aprende.</p></div><a class="btn" href="${u('aprende')}">Ir a Aprende</a></div></div></section>`);
  },
  async blog() {
    const POSTS = records(await window.ldaEntries('posts'));
    setTitle('Blog');
    const ks = Object.keys(POSTS);
    if (!ks.length) return unavailable('Blog');
    const card = (k, lead) => { const p = POSTS[k]; return `<a class="post rv${lead ? ' lead-p' : ''}" href="${u('articulo', k)}"><div class="ph-box">Foto</div><div><span class="lab">${esc(p.category || p.cat)}</span><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p><div class="ft"><span>${esc(p.meta)}</span><i>›</i></div></div></a>`; };
    main(`<section class="intro"><div class="wrap">${crumbs([['Aprende', u('aprende')], ['Blog']])}<span class="lab">Blog</span><h1 class="big">Ideas, técnica y <span class="script">materiales</span></h1></div></section>
      <section class="sec"><div class="wrap"><div class="posts">${card(ks[0], true)}${ks.slice(1).map(k => card(k)).join('')}</div></div></section>`);
  },
  async articulo() {
    const POSTS = records(await window.ldaEntries('posts'));
    const k = id(), p = POSTS[k];
    if (!p) return unavailable('Artículo no disponible');
    setTitle(p.title);
    const others = Object.keys(POSTS).filter(x => x !== k).slice(0, 2);
    const body = await window.ldaRichText(p.content);
    main(`<section class="intro"><div class="wrap"><article class="art">
      ${crumbs([['Aprende', u('aprende')], ['Blog', u('aprende') + '?tab=blog'], [p.title]])}
      <span class="lab" style="color:var(--cyan)">${esc(p.category || p.cat)}</span><h1>${esc(p.title)}</h1><span class="when">${esc(p.meta)}</span>
      <div class="ph-box cover">Foto</div>
      <p class="dek">${esc(p.summary || p.excerpt || p.dek)}</p><div class="body">${body}</div>
      <div class="by"><div class="who"><b>Melani Lino</b><span>Fundadora, Life Deco Art</span></div><div class="share"><span class="lab">Compartir</span><a href="#">FB</a><a href="#">X</a><a href="#">P</a><a href="#">WA</a></div></div>
    </article></div></section>
    <section class="sec"><div class="wrap"><div class="art" style="max-width:1000px"><span class="lab">Sigue leyendo</span><div class="more2">${others.map(o => `<a class="post rv" href="${u('articulo', o)}"><div class="ph-box">Foto</div><span class="lab">${esc(POSTS[o].cat)}</span><h3>${esc(POSTS[o].title)}</h3><div class="ft"><span>${esc(POSTS[o].meta)}</span><i>›</i></div></a>`).join('')}</div></div></div></section>`);
  },
  async legal() {
    const k = LEGAL[id()] ? id() : 'privacidad', L = LEGAL[k]; setTitle(L.title);
    const sec = ([h, [t, v]], i) => `<section id="s${i + 1}"><h2><small>${String(i + 1).padStart(2, '0')}</small>${esc(h)}</h2>${t === 'ul' ? `<ul>${v.map(x => `<li><b>·</b>${esc(x)}</li>`).join('')}</ul>` : `<p>${v}</p>`}</section>`;
    const content = await window.ldaPageContent(k);
    const publishedBody = content.body ? await window.ldaRichText(content.body, { legal: true }) : '';
    main(`<section class="intro"><div class="wrap"><span class="lab">${esc(content.updatedAtLabel || 'Legal · Última actualización: julio de 2026')}</span><h1 class="big">${L.titleHtml}</h1></div></section>
      <section class="sec"><div class="wrap legal-w"><aside class="toc"><span class="lab">En esta página</span><ol>${L.secs.map(([h], i) => `<li><a href="#s${i + 1}">${esc(h)}</a></li>`).join('')}</ol></aside>
      <div class="legal-b"><p class="dek">${esc(content.intro || L.dek)}</p>${publishedBody || L.secs.map(sec).join('')}</div></div></section>`);
    if (publishedBody) {
      const toc = document.querySelector('.toc ol');
      toc.replaceChildren();
      document.querySelectorAll('.legal-b h2').forEach((heading, index) => {
        if (!heading.id) heading.id = 'legal-section-' + (index + 1);
        const row = document.createElement('li');
        const link = document.createElement('a');
        link.href = '#' + heading.id;
        link.textContent = heading.textContent;
        row.append(link);
        toc.append(row);
      });
    }
  },

};
const priceWithoutUnit = value => String(value ?? '').replace(/(?:\s*(?:\/\s*|por\s+)persona\s*)+$/i, '');
function course(DB, key, group, lab) {
  const k = id(), c = DB[k];
  if (!c) return unavailable(lab + ' no disponible');
  setTitle(c.name);
  const isW = key === 'taller';
  const blocks = isW ? ['Qué aprenderás', 'Para quién es', 'Qué haremos en la sesión', 'Ubicación', 'Materiales', 'Política de cancelación', 'Talleres anteriores']
                     : ['Qué aprenderás', 'Para quién es', 'Temario', 'Materiales', 'Testimonios'];
  const dl = isW ? [['Fecha', c.date], ['Nivel', c.level], ['Modalidad', c.modality], ['Ubicación', c.location]] : [['Nivel', c.level], ['Modalidad', c.modality]];
  const nums = ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete'];
  const description = c.shortDescription || c.desc || c.description || '';
  const text = value => value ? `<p>${esc(value)}</p>` : '';
  const list = values => Array.isArray(values) && values.length
    ? `<ul>${values.map(item => `<li>${esc(typeof item === 'string' ? item : item.title || item.name || item.text)}</li>`).join('')}</ul>`
    : '';
  const sections = {
    'Qué aprenderás': text(description), 'Para quién es': text(c.audience),
    'Qué haremos en la sesión': list(c.modules), 'Temario': list(c.modules), 'Ubicación': text(c.locationDetail || c.location),
    'Materiales': text(c.materials), 'Política de cancelación': text(c.cancellationPolicy),
    'Talleres anteriores': list(c.pastGallery), 'Testimonios': list(c.testimonials)
  };
  const content = block => sections[block] || '';
  const cover = publicUrl(c.imageUrl);
  const others = Object.entries(DB).filter(([i]) => i !== k).slice(0, 3).map(([i, item]) => [key, i, item, lab]);
  main(`<section class="intro"><div class="wrap">
    ${crumbs([['Aprende', u('aprende')], [group, u('aprende') + '?tab=' + (isW ? 'talleres' : 'cursos')], [c.name]])}
    <span class="lab" style="color:var(--cyan)">${lab}</span><h1 class="big">${esc(c.name)}</h1>${c.desc ? `<p class="lead">${esc(c.desc)}</p>` : ''}</div></section>
    <section class="sec"><div class="wrap crs">
      <div>${cover ? `<img class="cover-img" src="${cover}" alt="${esc(c.name)}">` : '<div class="cover-img gap" aria-label="Espacio reservado para imagen"></div>'}<div class="blocks">${blocks.map((b, i) => `<details class="rv" name="crs-blk"${i ? '' : ' open'}><summary><h2><b>${i + 1}</b>${b}</h2><i aria-hidden="true"></i></summary><div class="bd">${content(b)}</div></details>`).join('')}</div></div>
      <aside class="card">${c.badge ? `<span class="cupo${c.out ? ' out' : ''}">${esc(c.badge)}</span>` : ''}<div class="price">${esc(priceWithoutUnit(c.price))}<small>/ persona</small></div>
        <dl>${dl.map(([t, v]) => `<div><dt>${t}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        ${c.out ? '<span class="btn off" style="width:100%">Agotado</span>' : '<a class="btn" href="https://wa.me/18495390410">Reservar plaza</a>'}</aside>
    </div></section>
    <section class="sec more-c"><div class="wrap"><div class="top rv"><div><span class="lab">Sigue aprendiendo</span><h2 class="h2">También te puede interesar</h2></div><a class="line" href="${u('aprende')}">Ver todo Aprende</a></div>
      <div class="cgrid">${others.map(([t, i, x, l]) => `<a class="ccard rv" href="${u(t, i)}"><span class="lab">${l}${x.date ? ' · ' + esc(x.date) : ''}</span><h3>${esc(x.name)}</h3><p>${esc(x.desc || [x.level, x.modality, x.location].filter(Boolean).join(' · '))}</p><div class="cfoot"><span class="price-c">${esc(priceWithoutUnit(x.price))}<small>/ persona</small></span><span class="go">Ver ›</span></div></a>`).join('')}</div></div></section>
    <section class="sec"><div class="wrap"><div class="next rv"><div><span class="lab">¿Tienes dudas?</span><h3>Escríbeme antes de reservar</h3><p>Te cuento si ${isW ? 'este taller' : 'este curso'} es para ti, qué nivel necesitas y cómo funcionan los pagos.</p></div><a class="btn" href="https://wa.me/18495390410">Escribir por WhatsApp</a></div></div></section>`);
}

/* ---------- arranque ---------- */
document.addEventListener('DOMContentLoaded', async () => {
  const page = document.body.dataset.page;
  const area = { producto: 'tienda', servicio: '', curso: 'aprende', taller: 'aprende', recurso: 'aprende', blog: 'aprende', articulo: 'aprende', legal: '', mapa: '' }[page];
  document.body.classList.add(area || 'neutro');
  const app = document.getElementById('app');
  app.setAttribute('aria-busy', 'true');
  app.innerHTML = '<div class="subpage-loading" role="status">Cargando contenido…</div>';
  chrome(area);
  if (page === 'producto') {
    try {
      PAGES.producto(await window.ldaCatalog);
    } catch {
      setTitle('Producto');
      main('<section class="sec"><div class="wrap"><h1>No se pudo cargar el producto</h1><p>Recarga la página para volver a intentarlo.</p></div></section>');
    }
  } else {
    try { await PAGES[page](); } catch { unavailable('No se pudo cargar el contenido'); }
  }
  app.removeAttribute('aria-busy');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));
});
})();
