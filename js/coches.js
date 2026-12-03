/* =========================================================
   coches.js → galería ampliada FC-05b (lightbox)
   - Abre la foto al hacer clic en el mosaico (C-04)
   - Flechas, miniaturas, teclado (← → Esc) y deslizar en móvil
   - Bloquea el scroll de la página mientras está abierta
   ========================================================= */
(function () {
  'use strict';

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  const items = $$('.gal__item');
  const lb = $('#lightbox');
  if (!items.length || !lb) return;

  const img = $('#lbImg');
  const caption = $('#lbCaption');
  const idxEl = $('#lbIndex');
  const thumbsBox = $('#lbThumbs');
  $('#lbTotal').textContent = items.length;

  // Datos de cada foto (src + pie de foto) tomados del mosaico
  const photos = items.map((el) => ({ src: el.dataset.src, caption: el.dataset.caption }));
  let current = 0;
  let lastFocus = null;

  // Miniaturas
  const thumbs = photos.map((p, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Ver foto ' + (i + 1));
    b.innerHTML = '<img src="' + p.src + '" alt="" loading="lazy" />';
    b.addEventListener('click', () => show(i));
    thumbsBox.appendChild(b);
    return b;
  });

  /** Muestra la foto i; dir = 1 (siguiente) o -1 (anterior) para la animación */
  function show(i, dir) {
    const next = (i + photos.length) % photos.length;
    const update = () => {
      current = next;
      img.src = photos[current].src;
      img.alt = photos[current].caption;
      caption.textContent = photos[current].caption;
      idxEl.textContent = current + 1;
      thumbs.forEach((t, k) => t.classList.toggle('is-active', k === current));
      thumbs[current].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      img.classList.remove('is-out-left', 'is-out-right');
    };
    if (!dir || !lb.classList.contains('is-open')) return update();
    // Sale hacia un lado, cambia la imagen y entra
    img.classList.add(dir > 0 ? 'is-out-left' : 'is-out-right');
    setTimeout(update, 220);
  }

  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    $('.lightbox__x', lb).focus();
  }
  function close() {
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    if (lastFocus) lastFocus.focus();
  }

  items.forEach((el, i) => el.addEventListener('click', () => open(i)));
  $('[data-lb-close]', lb).addEventListener('click', close);
  $('[data-lb-prev]', lb).addEventListener('click', () => show(current - 1, -1));
  $('[data-lb-next]', lb).addEventListener('click', () => show(current + 1, 1));
  // Clic en el fondo oscuro (fuera de la foto) también cierra
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lightbox__stage')) close(); });

  // Teclado
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(current + 1, 1);
    if (e.key === 'ArrowLeft') show(current - 1, -1);
  });

  // Gesto de deslizar en móvil
  let x0 = null;
  lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    x0 = null;
  });
})();
