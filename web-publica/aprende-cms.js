(() => {
  const setText = (card, selector, value) => {
    const element = card.querySelector(selector);
    if (element) element.textContent = value ?? '';
  };
  const setLink = (card, selector, href) => {
    const element = card.matches(selector) ? card : card.querySelector(selector);
    if (!element) return;
    if (href) {
      element.href = href;
      element.removeAttribute('aria-disabled');
      element.removeAttribute('title');
    } else {
      element.removeAttribute('href');
      element.setAttribute('aria-disabled','true');
    }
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
    // Replace the initial cards only when the published catalog is available.
    parent.setAttribute('aria-busy', 'true');
    try {
      const items = await window.ldaEntries(type);
      const cards = items.map(item => {
        const card = template.cloneNode(true);
        if (item.publishedAt || item.date || item.createdAt) {
          const date = item.publishedAt || item.date || item.createdAt;
          if (typeof date === 'string') card.dataset.date = date;
          else if (date?.seconds) card.dataset.date = new Date(date.seconds * 1000).toISOString();
        }
        update(card,item);
        return card;
      });
      if (cards.length) parent.replaceChildren(...cards);
      else {
        state.textContent = 'Aún no hay contenido disponible.';
        parent.replaceChildren(state);
      }
      document.dispatchEvent(new CustomEvent('lda:learn-catalog', { detail: { type, cards } }));
    } catch {
      state.textContent = 'No se pudo cargar este contenido. Recarga la página para volver a intentarlo.';
      parent.replaceChildren(state);
    } finally {
      parent.removeAttribute('aria-busy');
    }
  }

  catalog('courses', '.courses', (card, item) => {
    setText(card,'h3',item.name);
    setText(card,'.lab',[item.level,item.modality].filter(Boolean).join(' · '));
    setText(card,'p',description(item));
    const price = card.querySelector('.price-c');
    if (price) {
      const units = price.querySelector('small');
      price.replaceChildren(document.createTextNode(String(item.price ?? '').replace(/(?:\s*(?:\/\s*|por\s+)persona\s*)+$/i,'')));
      if (units) price.append(units);
    }
    setLink(card,'.row3 a',route('/aprende/curso',item));
    image(card,item);
  });
  catalog('workshops', '.ws', (card, item) => {
    setText(card,'h3',item.name);
    const date = String(item.date || item.dateLevel || '').split('·')[0].trim();
    const dateBox = card.querySelector('.date');
    if (dateBox) {
      const match = date.match(/^(.*?)(\d{1,2})\s*(.*)$/);
      dateBox.replaceChildren(document.createTextNode(match?.[2] || date));
      if (match) {
        const detail = document.createElement('small');
        detail.textContent = [match[1].trim(), match[3].trim()].filter(Boolean).join(' · ');
        dateBox.append(detail);
      }
    }
    setText(card,'.ws-mobile-date',date);
    setText(card,'.lab',[item.level,item.modality].filter(Boolean).join(' · '));
    setText(card,'.ws-mobile-meta:not(.ws-mobile-unit)',[item.modality,item.level].filter(Boolean).join(' · '));
    setText(card,'.place',item.location);
    setText(card,'.cupo',item.reservationStatus || item.badge);
    const price = card.querySelector('.price-c');
    if (price) {
      const units = price.querySelector('small');
      price.replaceChildren(document.createTextNode(String(item.price || '').replace(/(?:\s*(?:\/\s*|por\s+)persona\s*)+$/i,'')));
      if (units) price.append(units);
    }
    setLink(card,'.side-r a',route('/aprende/taller',item));
    const out = /agotado|lista de espera/i.test(item.reservationStatus || item.badge || '');
    card.classList.toggle('out', out);
    setText(card,'.side-r a',item.ctaLabel || (out ? 'Lista de espera' : 'Reservar'));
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
    const link = external(item.url || item.link || item.affiliateUrl);
    setLink(card,'.view-essential',link);
    const button = card.querySelector('.view-essential');
    if (button) {
      button.target = '_blank';
      button.rel = 'noopener noreferrer';
      button.setAttribute('aria-label','Ver producto: ' + item.name);
    }
  });
})();
