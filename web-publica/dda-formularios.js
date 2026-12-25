(() => {
  function connect(form, fields, send, success, failure) {
    if (!form) return;
    form.removeAttribute('onsubmit');
    const submit = form.querySelector('button[type="submit"], button:not([type])');
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.hidden = true;
    form.insertAdjacentElement('afterend', status);
    for (const field of fields) field.required = true;

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (submit.disabled) return;
      for (const field of fields) field.value = field.value.trim();
      if (!form.reportValidity()) return;

      submit.disabled = true;
      form.setAttribute('aria-busy', 'true');
      status.hidden = false;
      status.textContent = 'Enviando…';
      try {
        await send();
        status.textContent = success;
        form.reset();
      } catch (error) {
        status.textContent = error?.status === 429 ? 'Has enviado varios mensajes. Espera unos minutos antes de intentarlo nuevamente.' : failure;
      } finally {
        submit.disabled = false;
        form.removeAttribute('aria-busy');
      }
    });
  }

  async function post(url, body) {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const error = new Error('Solicitud rechazada');
      error.status = response.status;
      throw error;
    }
    return response;
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('footer .legal > span:first-child, footer p').forEach(element => {
      if (/^©\s*\d{4}\b/.test(element.textContent.trim())) element.textContent = element.textContent.replace(/©\s*\d{4}/, '© ' + new Date().getFullYear());
    });
    const contact = document.querySelector('.ct form');
    if (contact) {
      const name = contact.querySelector('#n');
      const email = contact.querySelector('#e');
      const type = contact.querySelector('#t');
      const message = contact.querySelector('#m');
      const website = contact.querySelector('#contact-website');
      connect(contact, [name, email, message], async () => {
        const response = await post('/api/contact', {
          name: name.value, email: email.value, type: type.value, message: message.value, website: website?.value || '',
        });
        if (!(await response.json()).ok) throw new Error('Mensaje sin confirmar');
      }, 'Tu mensaje fue enviado para procesamiento.', 'No pudimos enviar el mensaje. Inténtalo nuevamente.');
    }

    document.querySelectorAll('footer .news form, #newsletter-form, .com form').forEach(form => {
      const email = form.querySelector('input[type="email"]');
      if (!email) return;
      const community = form.matches('.com form');
      connect(form, [email], () => post('/api/marketing?action=subscribe', {
        email: email.value,
        source: community ? 'community' : 'footer',
        ...(community ? {
          name: form.querySelector('#cn').value.trim(),
          surname: form.querySelector('#ca').value.trim(),
        } : {}),
        consent: true,
        consentVersion: 'community-email-v2',
      }), '¡Ya eres parte de la comunidad!', 'No pudimos enviar la solicitud. Inténtalo nuevamente.');
    });

    const inlineOrder = document.querySelector('#custom-order-form');
    if (inlineOrder) {
      const confirmation = document.querySelector('#order-confirmation');
      inlineOrder.addEventListener('submit', event => {
        event.preventDefault();
        if (!inlineOrder.reportValidity()) return;
        const values = new FormData(inlineOrder);
        const message = [
          'Hola, quisiera solicitar un encargo a medida.',
          'Nombre: ' + values.get('order-name'),
          'Contacto: ' + values.get('order-contact'),
          'Tipo: ' + values.get('order-type'),
          'Fecha estimada: ' + (values.get('order-date') || 'Por definir'),
          'Idea: ' + values.get('order-idea'),
        ].join('\n');
        const url = new URL(document.querySelector('a.wa')?.href || 'https://wa.me/18495390410');
        url.searchParams.set('text', message);
        window.open(url.href, '_blank', 'noopener,noreferrer');
        if (confirmation) {
          confirmation.textContent = 'Completa el envío de tu solicitud en WhatsApp.';
          confirmation.classList.remove('hidden');
        }
      });
    }

    const order = document.querySelector('.en form');
    const summary = document.querySelector('.en #msg');
    const send = document.querySelector('.en aside button');
    if (order && summary && send) {
      send.addEventListener('click', () => {
        if (!order.reportValidity()) return;
        const url = new URL('https://wa.me/18495390410');
        url.searchParams.set('text', summary.textContent);
        window.open(url.href, '_blank', 'noopener,noreferrer');
      });
    }
  });
})();
