document.addEventListener('DOMContentLoaded', () => {
  const home = document.body.hasAttribute('data-editorial-home');
  if (home) {
    const updateNotebookHeader = () => {
      document.body.classList.toggle('notebook-header', window.scrollY <= 1);
    };
    updateNotebookHeader();
    window.addEventListener('scroll', updateNotebookHeader, { passive: true });
    const updateCurrent = () => {
      const orderActive = location.hash === '#encargo';
      document.querySelectorAll('header nav a, #mobile-menu a').forEach(link => {
        const target = link.getAttribute('href');
        if (orderActive ? target === '#encargo' : target === '/') {
          link.setAttribute('aria-current', orderActive ? 'location' : 'page');
        } else link.removeAttribute('aria-current');
      });
    };
    window.addEventListener('hashchange', updateCurrent);
    document.querySelectorAll('header a[href="#encargo"]').forEach(link => {
      link.addEventListener('click', event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const section = document.getElementById('encargo');
        if (!section) return;
        event.preventDefault();
        if (location.hash !== '#encargo') history.pushState(history.state, '', '#encargo');
        section.scrollIntoView({ behavior: 'instant', block: 'start' });
        updateCurrent();
      });
    });
    updateCurrent();
  }
  document.querySelectorAll('a[href="./crear-encargo.html"], a[href="crear-encargo.html"]').forEach(link => link.href='#encargo');
  if (!home) {
    document.querySelectorAll('a[href="#encargo"],a[href="./inicio.html#encargo"],a[href="inicio.html#encargo"]')
      .forEach(link => link.href = '/?encargo-directo#encargo');
  }
});

// Cards with a primary destination share the existing link across their surface.
// Delegate so cards added or replaced by the CMS work immediately.
(() => {
  const destinations = [
    ['#servicios article', 'h3 a[href]'],
    ['.svc > li', 'a[href]'],
    ['#grid article.item', 'h3 a[href], a.ph[href]'],
    ['.ess > li', 'a.view-essential[href]'],
    ['.courses > .course', '.row3 a[href]'],
    ['.ws > li', '.side-r a[href]'],
    ['.free > .res', '.acts2 a.line[href]'],
    ['.workshop-sheet', 'a.editorial-cta[href]'],
    ['.free-resource', 'a[href]'],
    ['.next', 'a.btn[href]'],
  ];
  const cards = destinations.map(([selector]) => selector).join(',');
  const interactive = 'a, button, input, select, textarea, label, summary, [role="button"], [role="link"], [contenteditable="true"], [tabindex]';
  function activateCard(event) {
    if (event.defaultPrevented || (event.button !== 0 && event.button !== 1)) return;
    if (!(event.target instanceof Element) || event.target.closest(interactive)) return;
    const card = event.target.closest(cards);
    if (!card || card.hidden || card.closest('[hidden]')) return;
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed) return;
    const [, targetSelector] = destinations.find(([selector]) => card.matches(selector));
    const link = card.querySelector(targetSelector);
    if (!link || link.getAttribute('aria-disabled') === 'true' || !link.getAttribute('href')) return;
    event.preventDefault();
    if (event.button === 1 || event.ctrlKey || event.metaKey || event.shiftKey) {
      window.open(link.href, '_blank', 'noopener,noreferrer');
    } else if (!event.altKey) {
      link.click();
    }
  }
  document.addEventListener('click', activateCard);
  document.addEventListener('auxclick', activateCard);
})();
