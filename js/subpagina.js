/* =========================================================
   FCCA · comportamiento común de las páginas de Proyectos
   (el inicio usa main.js, que además tiene la pantalla de carga y el slider)
   1) Menú: fondo al hacer scroll y menú móvil
   2) Título que cae letra por letra (data-split="drop")
   3) Aparición al hacer scroll (.reveal)
   4) Borde de las cards que se dibuja al pasar el mouse
   ========================================================= */
(() => {
  'use strict';
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- 1. Menú ---------- */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const toggle = $('#navToggle'), menu = $('#navLinks');
  const setMenu = open => {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ---------- 2. Título letra por letra ---------- */
  $$('[data-split="drop"]').forEach(el => {
    let i = 0;
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part.trim()) return frag.append(part);
          const w = document.createElement('span');
          w.className = 'word word--drop';
          w.setAttribute('aria-hidden', 'true');
          w.innerHTML = [...part].map(ch => `<span class="char" style="--i:${i++}">${ch}</span>`).join('');
          frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el);
  });

  /* ---------- 3. Reveal ---------- */
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    io.unobserve(e.target);
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  const startReveals = () => $$('.reveal:not(.is-in)').forEach(el => io.observe(el));

  /* ---------- 4. Borde de las cards (sigue el radio de cada esquina) ---------- */
  function cardPath(w, h, tl, tr, br, bl) {
    const o = 1.25, x0 = o, y0 = o, x1 = w - o, y1 = h - o;
    return `M${x0 + tl} ${y0} H${x1 - tr} A${tr} ${tr} 0 0 1 ${x1} ${y0 + tr} V${y1 - br} A${br} ${br} 0 0 1 ${x1 - br} ${y1} ` +
           `H${x0 + bl} A${bl} ${bl} 0 0 1 ${x0} ${y1 - bl} V${y0 + tl} A${tl} ${tl} 0 0 1 ${x0 + tl} ${y0} Z`;
  }
  const fitStrokes = () => $$('.pcard').forEach(card => {
    const path = $('.pcard__stroke path', card);
    const w = card.offsetWidth, h = card.offsetHeight;
    if (!path || !w) return;
    const cs = getComputedStyle(card), r = p => parseFloat(cs[p]) || 0;
    path.setAttribute('d', cardPath(w, h, r('borderTopLeftRadius'), r('borderTopRightRadius'), r('borderBottomRightRadius'), r('borderBottomLeftRadius')));
  });
  window.FCCA = { fitStrokes, startReveals };   // lo usa proyectos.js tras pintar/ordenar las cards
  addEventListener('resize', fitStrokes);
  document.fonts?.ready.then(fitStrokes);

  // Sin pantalla de carga: la página queda lista de inmediato (dispara título, barra superior y reveals)
  // Se espera a que todo el HTML y los scripts de la página (que pintan cards) hayan corrido.
  const listo = () => requestAnimationFrame(() => { document.body.classList.add('is-ready'); startReveals(); fitStrokes(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', listo); else listo();
})();
