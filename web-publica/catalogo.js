(() => {
  const active = item => !item.status || ['Publicado', 'Activo'].includes(item.status);
  function mergeProducts(page, entities) {
    const byId = new Map((page.products || []).map(product => [String(product.id), product]));
    for (const entity of entities) {
      const legacy = byId.get(String(entity.id));
      byId.set(String(entity.id), { ...legacy, ...entity, status: entity.status || legacy?.status });
    }
    return [...byId.values()].filter(active).map(product => ({
      ...product,
      id: String(product.id),
      name: String(product.name || ''),
      price: String(product.price ?? ''),
      desc: product.shortDescription || product.desc || product.description || '',
      colors: Array.isArray(product.colors) ? product.colors.filter(c => c && /^#[\da-f]{3,8}$/i.test(c.hex)) : [],
      sizes: Array.isArray(product.sizes) ? product.sizes : [],
      includes: Array.isArray(product.includes) ? product.includes : [],
      excludes: Array.isArray(product.excludes) ? product.excludes : [],
    }));
  }

  async function readCatalog() {
    const cms = await import('/cms.js');
    const options = { publicOnly: true, includeDrafts: true };
    const [shop, products, categories, global] = await Promise.all([
      cms.getPageContent('tienda'),
      cms.getEntities('products', options),
      cms.getEntities('categories', { publicOnly: true }),
      cms.getPageContent('global'),
    ]);
    return {
      products: mergeProducts(shop, products),
      categories: (Array.isArray(shop.categories) && shop.categories.length ? shop.categories : categories).filter(active),
      whatsapp: String(global.whatsappNumber || '18495390410').replace(/\D/g, ''),
    };
  }

  const productUrl = id => '/tienda/producto?id=' + encodeURIComponent(id);
  const create = (tag, className, content) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (content != null) element.textContent = content;
    return element;
  };
  function productCard(product) {
    const article = create('article', 'item');
    const photo = create('a', 'ph');
    photo.href = productUrl(product.id);
    for (const [url, className] of [[product.imageUrl, ''], [product.hoverImageUrl || product.image2Url, 'alt']]) {
      if (!/^https?:\/\//i.test(url || '')) continue;
      const image = create('img', className);
      image.src = url;
      image.alt = className ? '' : product.imageAlts?.imageUrl || product.name;
      image.loading = 'lazy';
      photo.append(image);
    }
    if (product.tag) photo.append(create('span', 'lbl', product.tag));
    const heading = create('h3');
    const link = create('a', '', product.name);
    link.href = photo.href;
    heading.append(link);
    const text = create('div');
    text.append(heading, create('p', '', product.desc));
    const detail = create('a', 'add', '+');
    detail.href = photo.href;
    detail.setAttribute('aria-label', 'Ver detalle de ' + product.name);
    const meta = create('div', 'meta');
    meta.append(text, detail);
    const foot = create('div', 'foot');
    const soon = !product.price || /próximamente/i.test(product.price);
    foot.append(create('div', soon ? 'price s' : 'price', product.price || 'Próximamente'), create('span', 'days', product.delivery));
    article.append(photo, meta, foot);
    return article;
  }

  async function renderShop() {
    const grid = document.querySelector('.cat #grid');
    if (!grid) return;
    const categoriesList = document.querySelector('.cat .side > ul');
    const sort = document.querySelector('#ord');
    const more = document.querySelector('#more');
    const toggle = document.querySelector('.category-toggle');
    const setOpen = open => toggle?.setAttribute('aria-expanded', String(open));
    toggle?.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    categoriesList.addEventListener('keydown', event => {
      if (event.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus({ preventScroll: true });
      }
    });
    // Keep the initial catalog visible while the published data is fetched.
    grid.setAttribute('aria-busy', 'true');
    try {
      const { products, categories } = await window.ldaCatalog;
      let filter = () => true;
      let limit = 9;
      const number = value => Number(String(value || '').match(/\d[\d,]*/)?.[0].replaceAll(',', '') ?? Infinity);
      const compare = [
        (a,b) => number(a.delivery) - number(b.delivery),
        (a,b) => number(a.price) - number(b.price),
        (a,b) => number(b.price) - number(a.price),
        (a,b) => Number(b.createdAt?.seconds || 0) - Number(a.createdAt?.seconds || 0),
        (a,b) => a.name.localeCompare(b.name, 'es'),
      ];
      function render() {
        const list = products.filter(filter).sort(compare[sort.selectedIndex] || compare[0]);
        grid.replaceChildren(...list.slice(0, limit).map(productCard));
        if (!list.length) grid.append(create('p', '', 'No hay productos en esta categoría.'));
        more.parentElement.hidden = list.length <= limit;
      }
      function choose(button, predicate, label = button.textContent.replace('›', '').trim()) {
        categoriesList.querySelectorAll('.on,[aria-current]').forEach(item => {
          item.classList.remove('on');
          item.removeAttribute('aria-current');
        });
        button.classList.add('on');
        button.setAttribute('aria-current', 'true');
        if (toggle) toggle.querySelector('.mobile-filter-value').textContent = label;
        if (matchMedia('(max-width:900px)').matches) {
          setOpen(false);
          toggle?.focus({ preventScroll: true });
        }
        filter = predicate;
        limit = 9;
        render();
      }
      const all = create('button', 'on', 'Todos');
      all.type = 'button';
      all.setAttribute('aria-current', 'true');
      all.addEventListener('click', () => choose(all, () => true));
      const first = create('li');
      first.append(all);
      categoriesList.replaceChildren(first);
      for (const category of categories) {
        const item = create('li');
        const button = create('button', '', category.name);
        button.type = 'button';
        item.append(button);
        const inCategory = product => product.category === category.name || String(product.categoryId) === String(category.id);
        const children = Array.isArray(category.subcategories) ? category.subcategories : [];
        if (children.length) {
          const arrow = create('i', 'editorial-arrow', '›');
          arrow.setAttribute('aria-hidden', 'true');
          button.append(arrow);
          const heading = create('div', 'mobile-category-heading');
          const viewAll = create('button', '', 'Ver todo');
          viewAll.type = 'button';
          viewAll.setAttribute('aria-label', 'Ver todo de ' + category.name);
          viewAll.addEventListener('click', () => choose(viewAll, inCategory, category.name));
          heading.append(create('strong', '', category.name), viewAll);
          item.append(heading);
          const list = create('ul', 'sub');
          for (const sub of children) {
            const name = typeof sub === 'string' ? sub : sub.name;
            const row = create('li');
            const link = create('a', '', name);
            link.href = '/tienda';
            link.addEventListener('click', event => {
              event.preventDefault();
              choose(link, product => inCategory(product) && (product.subcategory === name || (sub.id && String(product.subcategoryId) === String(sub.id))), name);
            });
            row.append(link);
            list.append(row);
          }
          item.append(list);
        }
        button.addEventListener('click', () => { item.classList.toggle('open'); choose(button, inCategory); });
        categoriesList.append(item);
      }
      more.addEventListener('click', () => { limit += 9; render(); });
      sort.addEventListener('change', render);
      render();
    } catch {
      grid.replaceChildren(create('p', '', 'No se pudo cargar el catálogo. Recarga la página para volver a intentarlo.'));
      more.parentElement.hidden = true;
    } finally {
      grid.removeAttribute('aria-busy');
    }
  }

  async function renderRecent() {
    const cards = [...document.querySelectorAll('#piezas-recientes a.item, .lda-home .shop a.item')];
    if (!cards.length) return;
    try {
      const [{ products }, home] = await Promise.all([window.ldaCatalog, window.ldaPageContent('inicio')]);
      const ids = Array.isArray(home.recentProductIds) ? home.recentProductIds : ['p1', 'p11', 'p9', 'p3'];
      const selected = ids.map(id => products.find(product => product.id === String(id))).filter(Boolean);
      cards.forEach((card, index) => {
        const product = selected[index];
        if (!product) { card.hidden = true; return; }
        card.href = productUrl(product.id);
        card.querySelector('h3').textContent = product.name;
        const image = card.querySelector('img');
        if (/^https?:\/\//i.test(product.imageUrl || '')) image.src = product.imageUrl;
        else image.removeAttribute('src');
        image.alt = product.imageAlts?.imageUrl || product.name;
        const price = card.querySelector('.price');
        price.textContent = product.price || 'Próximamente';
        price.classList.toggle('s', !product.price || /próximamente/i.test(product.price));
        let tag = card.querySelector('.lbl');
        if (product.tag && !tag) {
          tag = create('span', 'lbl');
          card.querySelector('.ph').append(tag);
        }
        if (tag) { tag.textContent = product.tag || ''; tag.hidden = !product.tag; }
      });
    } catch {
      cards.forEach(card => { card.href = '/tienda'; });
    }
  }
  window.ldaCatalog = readCatalog();
  window.ldaCatalog.catch(() => {});
  document.addEventListener('DOMContentLoaded', renderShop);
  document.addEventListener('DOMContentLoaded', renderRecent);
})();
