/* =========================================================
   noticias.js → listado de noticias (FC-07)
   - Destacada: la marcada como featured más reciente
   - Búsqueda por texto, filtro por categoría y año
   - 6 noticias por página con paginación « 1 2 »
   - Estado de la búsqueda en la URL (?q=&cat=&y=&p=) para poder compartirla
   ========================================================= */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const U = window.FCCA_NEWS_UTIL;
  const PER_PAGE = 6;

  const all = U.sorted();
  const featured = all.find((n) => n.featured);

  const fSearch = $('#fSearch'), fCat = $('#fCat'), fYear = $('#fYear');
  const list = $('#newsList'), pager = $('#newsPager'), empty = $('#newsEmpty');
  const count = $('#newsCount'), featBox = $('#newsFeatured');

  // Opciones de los filtros a partir de los datos
  [...new Set(all.map((n) => n.cat))].sort().forEach((c) => fCat.add(new Option(c, c)));
  [...new Set(all.map((n) => n.date.slice(0, 4)))].forEach((y) => fYear.add(new Option(y, y)));

  // Estado inicial desde la URL
  const qs = new URLSearchParams(location.search);
  fSearch.value = qs.get('q') || '';
  fCat.value = qs.get('cat') || '';
  fYear.value = qs.get('y') || '';
  let page = Math.max(1, parseInt(qs.get('p'), 10) || 1);

  const ARROW = '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const url = (n) => 'noticia.html?n=' + encodeURIComponent(n.slug);

  // Quita tildes para que "proyecto" encuentre "Próyecto", etc.
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  /** Tarjeta de noticia (misma estructura que las de Inicio) */
  function card(n, i) {
    return '<article class="ncard is-new" style="--d:' + (i * 0.06) + 's">' +
      '<a href="' + url(n) + '">' +
        '<figure><img src="' + n.img + '" alt="" loading="lazy" /><span class="ncard__cat">' + n.cat + '</span></figure>' +
        '<div class="ncard__body">' +
          '<p class="ncard__meta"><time datetime="' + n.date + '">' + U.fmtDate(n.date) + '</time></p>' +
          '<h3>' + n.title + '</h3>' +
          '<p class="ncard__sum">' + n.summary + '</p>' +
          '<span class="link-arrow"><span>Leer más</span>' + ARROW + '</span>' +
        '</div>' +
      '</a></article>';
  }

  /** Noticia destacada grande */
  function renderFeatured(show) {
    featBox.hidden = !show || !featured;
    if (featBox.hidden) return;
    featBox.innerHTML =
      '<a href="' + url(featured) + '" class="featured__link">' +
        '<figure class="featured__img"><img src="' + featured.img + '" alt="" /></figure>' +
        '<div class="featured__body">' +
          '<p class="featured__meta"><span>Destacada</span><time datetime="' + featured.date + '">' + U.fmtDate(featured.date) + '</time></p>' +
          '<h2>' + featured.title + '</h2>' +
          '<p>' + featured.summary + '</p>' +
          '<span class="btn btn--red">Leer noticia ' + ARROW + '</span>' +
        '</div>' +
      '</a>';
  }

  function render(scroll) {
    const q = norm(fSearch.value.trim());
    const filtering = q || fCat.value || fYear.value;

    // Sin filtros, la destacada va arriba y no se repite en la grilla
    let items = all.filter((n) => filtering || n !== featured);
    if (q) items = items.filter((n) => norm(n.title + ' ' + n.summary).includes(q));
    if (fCat.value) items = items.filter((n) => n.cat === fCat.value);
    if (fYear.value) items = items.filter((n) => n.date.startsWith(fYear.value));

    const pages = Math.max(1, Math.ceil(items.length / PER_PAGE));
    page = Math.min(page, pages);
    const slice = items.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    renderFeatured(!filtering && page === 1);
    list.innerHTML = slice.map(card).join('');
    empty.hidden = items.length > 0;
    count.textContent = filtering ? items.length + (items.length === 1 ? ' resultado' : ' resultados') : '';

    // Paginación
    if (pages > 1) {
      let html = '<button type="button" data-p="' + (page - 1) + '" ' + (page === 1 ? 'disabled' : '') + ' aria-label="Página anterior">«</button>';
      for (let p = 1; p <= pages; p++) {
        html += '<button type="button" data-p="' + p + '"' + (p === page ? ' class="is-active" aria-current="page"' : '') + '>' + p + '</button>';
      }
      html += '<button type="button" data-p="' + (page + 1) + '" ' + (page === pages ? 'disabled' : '') + ' aria-label="Página siguiente">»</button>';
      pager.innerHTML = html;
    } else pager.innerHTML = '';

    // Guarda el estado en la URL sin recargar
    const p = new URLSearchParams();
    if (fSearch.value.trim()) p.set('q', fSearch.value.trim());
    if (fCat.value) p.set('cat', fCat.value);
    if (fYear.value) p.set('y', fYear.value);
    if (page > 1) p.set('p', page);
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));

    // Animación de entrada de las tarjetas
    requestAnimationFrame(() => list.querySelectorAll('.is-new').forEach((c) => c.classList.add('is-in')));
    if (scroll) $('.news-page').scrollIntoView({ behavior: 'smooth' });
  }

  // Búsqueda con pequeña espera mientras se escribe
  let t;
  fSearch.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { page = 1; render(); }, 250); });
  fCat.addEventListener('change', () => { page = 1; render(); });
  fYear.addEventListener('change', () => { page = 1; render(); });
  pager.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-p]');
    if (!b || b.disabled) return;
    page = +b.dataset.p;
    render(true);
  });
  $('#newsReset').addEventListener('click', () => {
    fSearch.value = ''; fCat.value = ''; fYear.value = ''; page = 1; render();
  });

  render();
})();
