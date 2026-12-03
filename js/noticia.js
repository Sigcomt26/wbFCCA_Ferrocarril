/* =========================================================
   noticia.js → detalle de noticia (FC-08)
   - Lee ?n=slug y pinta título, fecha, categoría, imagen y contenido
   - Actualiza <title>, descripción y metadatos para compartir
   - "Otras noticias": las 3 más recientes (sin la actual)
   - Compartir: Facebook, LinkedIn, WhatsApp y copiar enlace
   ========================================================= */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const U = window.FCCA_NEWS_UTIL;
  const all = U.sorted();

  // Noticia solicitada (si no existe, se muestra la más reciente)
  const slug = new URLSearchParams(location.search).get('n');
  const n = all.find((x) => x.slug === slug) || all[0];

  /* ---- Contenido ---- */
  $('#artTitle').textContent = n.title;
  $('#artCrumb').textContent = n.title;
  $('#artCat').textContent = n.cat;
  $('#artDate').textContent = U.fmtDate(n.date);
  $('#artDate').setAttribute('datetime', n.date);
  $('#artImg').src = n.img;
  $('#artImg').alt = n.title;
  $('#artBg').src = n.img;
  $('#artLead').textContent = n.summary;
  $('#artBody').innerHTML = n.body;

  // Tiempo de lectura aproximado (200 palabras por minuto)
  const words = (n.summary + ' ' + $('#artBody').textContent).trim().split(/\s+/).length;
  $('#artRead').textContent = Math.max(1, Math.round(words / 200)) + ' min de lectura';

  /* ---- Metadatos (título de pestaña, descripción y Open Graph) ---- */
  document.title = n.title + ' · Noticias FCCA';
  const meta = (attr, key, val) => {
    let m = document.querySelector('meta[' + attr + '="' + key + '"]');
    if (!m) { m = document.createElement('meta'); m.setAttribute(attr, key); document.head.appendChild(m); }
    m.setAttribute('content', val);
  };
  meta('name', 'description', n.summary);
  meta('property', 'og:title', n.title);
  meta('property', 'og:description', n.summary);
  meta('property', 'og:image', n.img);

  /* ---- Otras noticias ---- */
  $('#artOthers').innerHTML = all.filter((x) => x !== n).slice(0, 3).map((x) =>
    '<li><a href="noticia.html?n=' + encodeURIComponent(x.slug) + '">' +
      '<img src="' + x.img + '" alt="" loading="lazy" />' +
      '<span><b>' + x.title + '</b><time datetime="' + x.date + '">' + U.fmtDate(x.date) + '</time></span>' +
    '</a></li>').join('');

  /* ---- Compartir ---- */
  const pageUrl = encodeURIComponent(location.href);
  const text = encodeURIComponent(n.title);
  $('#shFb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + pageUrl;
  $('#shIn').href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + pageUrl;
  $('#shWa').href = 'https://wa.me/?text=' + text + '%20' + pageUrl;

  const toast = $('#toast');
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(showToast.t);
    showToast.t = setTimeout(() => toast.classList.remove('is-on'), 2200);
  }
  $('#shCopy').addEventListener('click', () => {
    const done = () => showToast('Enlace copiado');
    if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, done);
    else done();
  });
})();
