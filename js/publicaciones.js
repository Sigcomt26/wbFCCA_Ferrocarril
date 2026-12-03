/* =========================================================
   publicaciones.js → Contratos, Reglamentos aprobados, Tarifarios,
   Modificaciones y Convocatorias (submenú de Proyectos)
   - La categoría sale de data-subpage del <body>
   - Documento principal con adendas / anexos anidados
   - Buscador (también busca en adendas) y filtro Año
   - Convocatorias: filtro Estado (Vigentes · Cerradas · Todas) y etiqueta
     Vigente / Cerrada según la fecha de cierre
   - Ver: siempre (visor sin descarga) · Descargar: solo con el permiso
   ========================================================= */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const G = window.FCCA_GUEST;
  const cat = (window.FCCA_PUBS || {})[document.body.dataset.subpage];
  if (!cat) return;

  const list = $('#pubList'), empty = $('#pubEmpty'), count = $('#dCount');
  const fS = $('#dSearch'), fY = $('#dYear'), fE = $('#dState');
  const today = new Date().toISOString().slice(0, 10);
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const size = (b) => b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
  // Vigente / Cerrada según la fecha de cierre (Convocatorias)
  const estado = (d) => d.cierre ? (d.cierre >= today ? 'vigente' : 'cerrada') : '';

  // Años disponibles (de más reciente a más antiguo)
  [...new Set(cat.docs.map((d) => d.anio))].sort((a, b) => b - a).forEach((y) => fY.add(new Option(y, y)));

  const ICON = {
    ver: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    bajar: 'M12 4v11M7 11l5 5 5-5M5 20h14'
  };
  const svg = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  let index = {};   // id → documento (para Ver / Descargar)

  /** Una fila de documento (principal o adenda) */
  function row(d, child) {
    index[d.id] = d;
    const st = child ? '' : estado(d);
    return '<div class="prow' + (child ? ' prow--child' : '') + '">' +
      '<span class="doc__ico doc-ico--pdf' + (child ? ' doc__ico--sm' : '') + '">PDF</span>' +
      '<div class="prow__info"><b>' + esc(d.nombre) + '</b>' +
        '<span>' + esc(d.meta) + ' · ' + size(d.size) + '</span></div>' +
      (st ? '<span class="badge badge--' + (st === 'vigente' ? 'aprobado' : 'archivado') + '">' + (st === 'vigente' ? 'Vigente' : 'Cerrada') + '</span>' : '') +
      (d.vigente ? '<span class="badge badge--aprobado">Vigente</span>' : '') +
      '<div class="doc__act">' +
        '<button type="button" class="btn btn--outline btn--sm" data-view="' + d.id + '">' + svg(ICON.ver) + 'Ver</button>' +
        (G.can('descargar') ? '<button type="button" class="btn btn--red btn--sm" data-dl="' + d.id + '">' + svg(ICON.bajar) + 'Descargar</button>' : '') +
      '</div></div>';
  }

  function render() {
    index = {};
    const q = norm(fS.value.trim());
    let items = cat.docs.filter((d) => {
      if (fY.value && String(d.anio) !== fY.value) return false;
      if (fE && fE.value && estado(d) !== fE.value) return false;
      if (!q) return true;
      return norm(d.nombre + ' ' + d.meta + ' ' + d.hijos.map((h) => h.nombre).join(' ')).includes(q);
    });

    list.innerHTML = items.map((d, i) =>
      '<li class="pubtree__item" style="--d:' + (i * 0.07) + 's">' + row(d) +
        (d.hijos.length ? '<ul class="pubtree__children">' + d.hijos.map((h) => '<li>' + row(h, true) + '</li>').join('') + '</ul>' : '') +
      '</li>').join('');
    empty.hidden = items.length > 0;
    const n = items.reduce((s, d) => s + 1 + d.hijos.length, 0);
    count.innerHTML = '<b>' + n + '</b> ' + (n === 1 ? 'documento' : 'documentos');
    requestAnimationFrame(() => list.querySelectorAll('.pubtree__item').forEach((li) => li.classList.add('is-in')));
  }

  list.addEventListener('click', (e) => {
    const v = e.target.closest('[data-view]'), dl = e.target.closest('[data-dl]');
    if (v) window.FCCA_VIEWER.open(index[v.dataset.view]);
    if (dl && G.can('descargar')) {
      const d = index[dl.dataset.dl], a = document.createElement('a');
      a.href = d.url; a.download = d.nombre.replace(/[^\w\-. áéíóúñÁÉÍÓÚÑ]+/g, '') + '.pdf';
      document.body.appendChild(a); a.click(); a.remove();
    }
  });

  let t;
  fS.addEventListener('input', () => { clearTimeout(t); t = setTimeout(render, 250); });
  fY.addEventListener('change', render);
  if (fE) fE.addEventListener('change', render);
  $('#pubReset').addEventListener('click', () => { fS.value = ''; fY.value = ''; if (fE) fE.value = ''; render(); });

  // Solo con sesión de invitado
  const start = () => { if (G.get()) render(); };
  document.addEventListener('fcca:guest', start);
  document.addEventListener('fcca:guest-out', () => { list.innerHTML = ''; });
  start();
})();
