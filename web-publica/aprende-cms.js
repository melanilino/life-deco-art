(() => {
  const setText = (card, selector, value) => {
    const element = card.querySelector(selector);
    if (element) element.textContent = value ?? '';
  };
  const setLink = (card, selector, href) => {
    const element = card.matches(selector) ? card : card.querySelector(selector);
    if (!element) return;
    if (href) element.href = href;
    else element.removeAttribute('href');
  };
  const external = url => /^https?:\/\//i.test(url || '') ? url : '';
  const description = item => item.shortDescription || item.desc || item.description;
  const route = (path, item) => path + '?id=' + encodeURIComponent(item.id);
  function image(card, item) {
    const box = card.querySelector('.ph-box');
    if (!box || !external(item.imageUrl)) return;
    const img = document.createElement('img');
    img.src = item.imageUrl;
    img.alt = item.imageAlts?.imageUrl || '';
    img.loading = 'lazy';
    img.style.cssText = 'width:100%;height:100%;object-fit:cover';
    box.replaceChildren(img);
  }

  async function catalog(type, selector, update) {
    const parent = document.querySelector(selector);
    if (!parent?.firstElementChild) return;
    const template = parent.firstElementChild.cloneNode(true);
    const state = document.createElement('p');
    state.setAttribute('role','status');
    state.textContent = 'Cargando contenido…';
    parent.replaceChildren(state);
    try {
      const items = await window.ldaEntries(type);
      const cards = items.map(item => {
        const card = template.cloneNode(true);
        update(card,item);
        return card;
      });
      if (cards.length) parent.replaceChildren(...cards);
      else state.textContent = 'Aún no hay contenido disponible.';
    } catch {
      state.textContent = 'No se pudo cargar este contenido. Recarga la página para volver a intentarlo.';
    }
  }

  catalog('courses', '.courses', (card, item) => {
    setText(card,'h3',item.name);
    setText(card,'.lab',item.level);
    setText(card,'p',description(item));
    setText(card,'.price-c',item.price);
    setLink(card,'.row3 a',route('/aprende/curso',item));
    image(card,item);
  });
  catalog('workshops', '.ws', (card, item) => {
    setText(card,'h3',item.name);
    setText(card,'.date',item.date || item.dateLevel);
    setText(card,'.lab',[item.level,item.modality].filter(Boolean).join(' · '));
    setText(card,'.place',item.location);
    setText(card,'.cupo',item.reservationStatus || item.badge);
    setText(card,'.price-c',item.price);
    setLink(card,'.side-r a',route('/aprende/taller',item));
    card.classList.toggle('out', /agotado/i.test(item.reservationStatus || item.badge || ''));
  });
  catalog('resources', '.free', (card, item) => {
    setText(card,'h3',item.title);
    setText(card,'.fmt',item.format);
    setLink(card,'.line',route('/aprende/recurso',item));
    setLink(card,'.go',external(item.fileUrl || item.downloadUrl || item.url));
  });
  catalog('posts', '.posts', (card, item) => {
    setText(card,'h3',item.title);
    setText(card,'.lab',item.category);
    setText(card,'p',item.excerpt || item.summary);
    setText(card,'.ft > span:first-child',[item.publishedAt,item.readingTime].filter(Boolean).join(' · ') || item.meta);
    setLink(card,'a',route('/blog',item));
    image(card,item);
  });
  catalog('essentials', '.ess', (card, item) => {
    setText(card,'h3',item.name);
    setText(card,'p',description(item));
    image(card,item);
    const button = card.querySelector('.copy-essential');
    const link = external(item.url || item.link || item.affiliateUrl);
    button.disabled = !link;
    button.setAttribute('aria-label','Copiar enlace de ' + item.name);
    button.addEventListener('click',async () => {
      const status = document.querySelector('.copy-status');
      try {
        await navigator.clipboard.writeText(link);
        button.querySelector('use').setAttribute('href','#essential-copied');
        status.textContent = 'Enlace copiado.';
      } catch {
        status.textContent = 'No se pudo copiar el enlace.';
      }
    });
  });
})();
