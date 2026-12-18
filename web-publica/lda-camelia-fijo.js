/* Life Deco Art · ajustes definitivos de Camelia, palabra por palabra (2026-12-17)
   Base: tipografia.css (Camelia a 1,5 veces el texto de al lado y 0,06 em más abajo).
   Aquí van las correcciones a ojo que Chanel hizo con el panel "Ajustar Camelia".
   s = tamaño en %, y = vertical en em (negativo sube), x = horizontal en em. */
(function () {
  const FIX = {
    inicio: {
      'idea.': { s: 105, y: 0.03, x: 0.03 },
      'detalles.': { s: 105, y: 0.07, x: 0.02 },
      'ayudarte': { s: 105, y: 0.01, x: 0.02 },
      'garantías reales.': { s: 105, y: -0.06, x: 0.05 },
      'Carolina Reyes': { y: 0.09 },
      'aprendes': { s: 105 },
      'mente?': { s: 105, x: 0.09 },
      'propósito': { y: -0.12 }
    },
    'sobre-mi': {
      'detalles.': { s: 105, y: 0.04 },
      'mente': { s: 105, y: 0.03, x: 0.04 }
    },
    tienda: {
      'comprar': { y: -0.10 },
      'mente': { y: 0.01, x: 0.02 }
    },
    aprende: {
      'mente': { y: 0.03, x: 0.05 },
      'primera': { y: 0.02 },
      'salga bien': { y: -0.03, x: 0.02 },
      'practicar': { x: 0.07 },
      'clic': { s: 105, x: 0.12 },
      'bandeja': { y: 0.03, x: 0.08 }
    }
  };
  const PAGE = document.body.dataset.page || location.pathname.split('/').pop()
    .replace('.html', '').replace('encargo-personalizado', 'crear-encargo') || 'inicio';
  const fx = FIX[PAGE]; if (!fx) return;
  const isCam = (e) => /Camelia/i.test(getComputedStyle(e).fontFamily);
  const run = () => {
    document.querySelectorAll('body *').forEach(e => {
      if (e.dataset.lcamFix || !e.textContent.trim() || !isCam(e) || (e.parentElement && isCam(e.parentElement))) return;
      const a = fx[e.textContent.trim().replace(/\s+/g, ' ')]; if (!a) return;
      e.dataset.lcamFix = '1';
      /* en em para que el ajuste siga funcionando en móvil, donde el título cambia de tamaño */
      if (a.s) e.style.setProperty('font-size', e.classList.contains('script') ? (1.5 * a.s / 100).toFixed(4) + 'em' : (parseFloat(getComputedStyle(e).fontSize) * a.s / 100).toFixed(2) + 'px', 'important');
      if (a.x || a.y) {
        if (getComputedStyle(e).display === 'inline') e.style.display = 'inline-block';
        e.style.setProperty('transform', `translate(${a.x || 0}em, ${a.y || 0}em)`, 'important');
      }
    });
  };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(run, 150));
})();
