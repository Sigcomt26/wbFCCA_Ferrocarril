/* =========================================================
   proyectos.js → listados de proyectos (V1.1) · misma plantilla para:
     · Proyectos  (FC-09, <body data-modo="publico">): proyectos Públicos, sin acceso
     · Intranet   (FC-12, <body data-modo="privado">): solo los proyectos Privados
       asignados al invitado; se pinta con sesión (si no, invitados.js pide acceso)
   - Buscador, filtro por Estado y Ordenar por (N.º, fecha, prioridad,
     estado, título)
   - 6 proyectos por página con paginador « 1 2 3 »
   - Resumen en PDF: abre el visor (FC-13b); en la Intranet, solo los asignados
   - Estado de la búsqueda en la URL (?q=&e=&o=&p=)
   ========================================================= */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const PRIV = document.body.dataset.modo === 'privado';
  const DETALLE = PRIV ? 'intranet-proyecto.html' : 'proyecto.html';
  // Proyectos visibles: públicos, o los privados asignados al invitado
  const visibles = () => (window.FCCA_PROJECTS || []).filter((p) =>
    PRIV ? p.visibilidad === 'Privado' && window.FCCA_GUEST.asignado(p.id) : p.visibilidad === 'Público');
  const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const PER_PAGE = 6;
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
  const fmt = (iso) => { const [y, m, d] = iso.split('-'); return +d + ' ' + MES[+m - 1] + ' ' + y; };
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  // Orden de prioridad y estado para "Ordenar por"
  const PRI = { Alta: 0, Media: 1, Baja: 2 };
  const EST = { 'En consulta': 0, Aprobado: 1, Archivado: 2 };
  const cls = (s) => norm(s).replace(/\s+/g, '-');   // "En consulta" → "en-consulta"

  const list = $('#projList'), pager = $('#projPager'), empty = $('#projEmpty'), count = $('#projCount');
  const fS = $('#pSearch'), fE = $('#pState'), fO = $('#pSort');

  // Estado inicial desde la URL
  const qs = new URLSearchParams(location.search);
  fS.value = qs.get('q') || '';
  fE.value = qs.get('e') || '';
  fO.value = qs.get('o') || 'num';
  let page = Math.max(1, parseInt(qs.get('p'), 10) || 1);

  // Documentos visibles: oficiales (+ en la Intranet, los que subió el invitado)
  function docCount(p) {
    const g = PRIV && window.FCCA_GUEST.get();
    const mine = (window.FCCA_PROJECTS_SEED_UPLOADS || []).filter((u) => u.proyecto === p.id && g && u.usuario === g.usuario).length;
    return p.documentos.length + mine;
  }

  /** Card de proyecto (N.º, estado, prioridad, [Privado], título, fecha, documentos) */
  function card(p, i) {
    const n = docCount(p);
    return '<article class="pcard pcard--' + cls(p.estado) + '" style="--d:' + (i * 0.06) + 's">' +
      '<a href="' + DETALLE + '?p=' + p.id + '">' +
        '<span class="pcard__num num" aria-hidden="true">' + p.id + '</span>' +
        '<div class="pcard__tags">' +
          '<span class="pcard__id">Proyecto ' + p.id + '</span>' +
          '<span class="badge badge--' + cls(p.estado) + '">' + p.estado + '</span>' +
          '<span class="prio prio--' + cls(p.prioridad) + '"><i></i><i></i><i></i>Prioridad ' + p.prioridad.toLowerCase() + '</span>' +
          (PRIV ? '<span class="vis vis--priv">' + LOCK + 'Privado</span>' : '') +
        '</div>' +
        '<h3>' + p.titulo + '</h3>' +
        '<p class="pcard__meta">Publicado: ' + fmt(p.fecha) + ' · ' + n + (n === 1 ? ' documento' : ' documentos') + '</p>' +
        '<span class="pcard__go">Ver proyecto <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>' +
      '</a></article>';
  }

  function render(scroll) {
    const q = norm(fS.value.trim());
    let items = visibles();
    if (q) items = items.filter((p) => norm(p.id + ' ' + p.titulo + ' ' + p.resumen).includes(q));
    if (fE.value) items = items.filter((p) => p.estado === fE.value);

    // Orden
    const by = {
      num: (a, b) => a.id.localeCompare(b.id),
      fecha: (a, b) => b.fecha.localeCompare(a.fecha),
      prioridad: (a, b) => PRI[a.prioridad] - PRI[b.prioridad] || a.id.localeCompare(b.id),
      estado: (a, b) => EST[a.estado] - EST[b.estado] || a.id.localeCompare(b.id),
      titulo: (a, b) => a.titulo.localeCompare(b.titulo, 'es')
    };
    items.sort(by[fO.value] || by.num);

    const pages = Math.max(1, Math.ceil(items.length / PER_PAGE));
    page = Math.min(page, pages);
    list.innerHTML = items.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(card).join('');
    empty.hidden = items.length > 0;
    count.innerHTML = '<b>' + items.length + '</b> ' + (items.length === 1 ? 'proyecto' : 'proyectos');

    // Paginador
    if (pages > 1) {
      let h = '<button type="button" data-p="' + (page - 1) + '"' + (page === 1 ? ' disabled' : '') + ' aria-label="Página anterior">«</button>';
      for (let i = 1; i <= pages; i++) h += '<button type="button" data-p="' + i + '"' + (i === page ? ' class="is-active" aria-current="page"' : '') + '>' + i + '</button>';
      h += '<button type="button" data-p="' + (page + 1) + '"' + (page === pages ? ' disabled' : '') + ' aria-label="Página siguiente">»</button>';
      pager.innerHTML = h;
    } else pager.innerHTML = '';

    // Estado en la URL
    const p = new URLSearchParams();
    if (fS.value.trim()) p.set('q', fS.value.trim());
    if (fE.value) p.set('e', fE.value);
    if (fO.value !== 'num') p.set('o', fO.value);
    if (page > 1) p.set('p', page);
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));

    // Entrada escalonada
    requestAnimationFrame(() => list.querySelectorAll('.pcard').forEach((c) => c.classList.add('is-in')));
    if (scroll) document.querySelector('.projects').scrollIntoView({ behavior: 'smooth' });
    // Intranet sin proyectos asignados
    if (PRIV && !visibles().length) { empty.querySelector('b').textContent = 'Aún no tienes proyectos asignados'; empty.querySelector('span').textContent = 'Escríbenos a informes@fcca.com.pe para solicitar acceso.'; }
  }

  let t;
  fS.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { page = 1; render(); }, 250); });
  fE.addEventListener('change', () => { page = 1; render(); });
  fO.addEventListener('change', () => { page = 1; render(); });
  pager.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-p]');
    if (!b || b.disabled) return;
    page = +b.dataset.p;
    render(true);
  });
  $('#projReset').addEventListener('click', () => { fS.value = ''; fE.value = ''; page = 1; render(); });

  // Resumen en PDF → visor
  $('#pSummary').addEventListener('click', () => {
    const g = window.FCCA_GUEST.get();
    window.FCCA_VIEWER.open(PRIV
      ? { nombre: 'Resumen de tus proyectos privados', ext: 'pdf', url: window.FCCA_INTRANET_SUMMARY(g.usuario), publico: false }
      : { nombre: 'Resumen de proyectos públicos', ext: 'pdf', url: window.FCCA_PROJECTS_SUMMARY, publico: true });
  });

  // Proyectos: se pinta siempre · Intranet: solo con sesión (al ingresar desde el modal también)
  const start = () => { if (!PRIV || window.FCCA_GUEST.get()) render(); };
  document.addEventListener('fcca:guest', start);
  document.addEventListener('fcca:guest-out', () => { list.innerHTML = ''; pager.innerHTML = ''; });
  start();
})();
