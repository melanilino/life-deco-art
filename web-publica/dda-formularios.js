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
      } catch {
        status.textContent = failure;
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
    if (!response.ok) throw new Error('Solicitud rechazada');
    return response;
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('footer .legal > span:first-child').forEach(element => {
      if (/^©\s*\d{4}$/.test(element.textContent.trim())) element.textContent = '© ' + new Date().getFullYear();
    });
    const contact = document.querySelector('.ct form');
    if (contact) {
      const name = contact.querySelector('#n');
      const email = contact.querySelector('#e');
      const type = contact.querySelector('#t');
      const message = contact.querySelector('#m');
      connect(contact, [name, email, message], async () => {
        const response = await post('/api/contact', {
          name: name.value, email: email.value, type: type.value, message: message.value,
        });
        if (!(await response.json()).ok) throw new Error('Mensaje sin confirmar');
      }, 'Tu mensaje fue enviado para procesamiento.', 'No pudimos enviar el mensaje. Inténtalo nuevamente.');
    }

    document.querySelectorAll('footer .news form, .com form').forEach(form => {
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
