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
