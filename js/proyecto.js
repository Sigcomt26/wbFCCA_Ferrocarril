/* =========================================================
   proyecto.js → detalle de proyecto (V1.1) · MISMA plantilla fija para:
     · Proyecto público   (FC-10, proyecto.html, data-modo="publico"):
       sin acceso · Ver y Descargar siempre · sin zona de carga
     · Proyecto privado   (FC-13, intranet-proyecto.html, data-modo="privado"):
       con sesión de invitado y el proyecto asignado; si no está asignado
       se muestra "No tienes acceso a este proyecto"
   - Lee ?p=01 y pinta cabecera y bloques P-01 a P-06
   - "En esta página": índice que resalta la sección visible
   - Documentos en la Intranet según permisos del invitado (A-25):
       Ver: siempre (abre el visor FC-13b)
       Descargar: botón solo con el permiso
       Cargar: zona "Subir documentos" solo con el permiso
   - Los subidos se marcan "Subido por ti" y solo los ve quien los subió

   OJO — MAQUETA: los archivos subidos se guardan SOLO en el navegador
   de quien los sube (IndexedDB). En producción van al servidor y llegan
   a "Documentos recibidos" del Gestor (A-24).
   ========================================================= */
(function () {
  'use strict';

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const G = window.FCCA_GUEST;
  const ALL = window.FCCA_PROJECTS || [];
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
  const fmt = (iso) => { const [y, m, d] = iso.slice(0, 10).split('-'); return +d + ' ' + MES[+m - 1] + ' ' + y; };
  const ddmmyyyy = (iso) => iso.slice(0, 10).split('-').reverse().join('/');
  const cls = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, '-');
  const size = (b) => b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const PRIV = document.body.dataset.modo === 'privado';
  const id = new URLSearchParams(location.search).get('p') || (PRIV ? '01' : '03');
  // Solo se abre un proyecto de la visibilidad de la página (un privado nunca se ve en Proyectos)
  const P = ALL.find((x) => x.id === id && x.visibilidad === (PRIV ? 'Privado' : 'Público'));
  const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  // Descargar: en Proyectos públicos siempre; en la Intranet según el permiso del invitado
  const canDl = () => !PRIV || G.can('descargar');

  /* =======================================================
     1. CABECERA Y BLOQUES P-01 a P-05
     ======================================================= */
  function renderStatic() {
    document.title = 'Proyecto ' + P.id + ' · ' + P.titulo + ' · FCCA';
    $('#prjTitle').textContent = P.titulo;
    $('#prjCrumb').textContent = 'Proyecto ' + P.id;
    $('#prjBg').src = P.imagenes[0].src;
    $('#prjMeta').innerHTML =
      '<span class="badge badge--' + cls(P.estado) + '">' + P.estado + '</span>' +
      '<span class="prio prio--' + cls(P.prioridad) + ' prio--light"><i></i><i></i><i></i>Prioridad ' + P.prioridad.toLowerCase() + '</span>' +
      '<span class="vis vis--light' + (PRIV ? ' vis--priv' : '') + '">' + (PRIV ? LOCK : '') + P.visibilidad + '</span>' +
      '<span class="prj-meta__txt num">' + fmt(P.fecha) + ' · Proyecto ' + P.id + '</span>';

    // P-01 Resumen + ficha
    $('#prjSub').textContent = P.subtitulo;
    $('#prjRes').textContent = P.resumen;
    const f = P.ficha;
    $('#prjFicha').innerHTML = [
      ['Entidad', f.entidad], ['Supervisión', f.supervision], ['Tipo', f.tipo], ['Visibilidad', f.visibilidad],
      ['Estado', '<span class="badge badge--' + cls(f.estado) + '">' + f.estado + '</span>'],
      ['Publicación', ddmmyyyy(f.publicacion)], ['Formato', f.formato]
    ].map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>').join('');

    // P-02 Alcance
    $('#prjScope').innerHTML = P.alcance.map((a) =>
      '<li><i><svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg></i>' + esc(a) + '</li>').join('');

    // P-03 Ejes
    $('#prjAxes').innerHTML = P.ejes.map((e, i) =>
      '<article class="axis" style="--d:' + (i * 0.08) + 's"><span class="axis__n num">' + String(i + 1).padStart(2, '0') + '</span>' +
      '<h3>' + esc(e.t) + '</h3><p>' + esc(e.d) + '</p></article>').join('');

    // P-04 Proceso: pasos anteriores completados, el actual "En curso"
    const now = P.proceso.actual;
    $('#prjSteps').style.setProperty('--progress', now / (P.proceso.pasos.length - 1));
    $('#prjSteps').innerHTML = P.proceso.pasos.map((s, i) => {
      const st = i < now ? 'done' : i === now ? 'now' : 'next';
      const label = st === 'done' ? 'Completado' : st === 'now' ? 'En curso' : 'Pendiente';
      return '<li class="step step--' + st + '"><span class="step__dot">' +
        (st === 'done' ? '<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>' : (i + 1)) +
        '</span><b>' + esc(s) + '</b><small>' + label + '</small></li>';
    }).join('');

    // P-05 Imágenes (clic → visor)
    $('#prjImgs').innerHTML = P.imagenes.map((im, i) =>
      '<button type="button" class="pimg" data-i="' + i + '" aria-label="Ampliar imagen: ' + esc(im.alt) + '">' +
      '<img src="' + im.src + '" alt="' + esc(im.alt) + '" loading="lazy" /><span>' + esc(im.alt) + '</span></button>').join('');
    $$('.pimg').forEach((b) => b.addEventListener('click', () => {
      const im = P.imagenes[+b.dataset.i];
      window.FCCA_VIEWER.open({ nombre: im.alt, ext: im.src.split('.').pop(), url: im.src });
    }));
  }

  /* =======================================================
     2. ALMACÉN DE DOCUMENTOS SUBIDOS (IndexedDB con respaldo en memoria)
     ======================================================= */
  const store = (() => {
    let db = null, mem = [];
    const ready = new Promise((res) => {
      try {
        const rq = indexedDB.open('fcca-proyectos', 1);
        rq.onupgradeneeded = () => rq.result.createObjectStore('docs', { keyPath: 'id' });
        rq.onsuccess = () => { db = rq.result; res(); };
        rq.onerror = rq.onblocked = () => res();
      } catch (e) { res(); }
    });
    const tx = (mode, fn) => new Promise((res, rej) => {
      const t = db.transaction('docs', mode), r = fn(t.objectStore('docs'));
      t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error);
    });
    return {
      ready,
      async list(user) {
        let rows = mem;
        if (db) { try { rows = (await tx('readonly', (s) => s.getAll())) || []; } catch (e) { rows = mem; } }
        return rows.filter((d) => d.proyecto === P.id && d.usuario === user);
      },
      async put(doc) {
        if (db) { try { await tx('readwrite', (s) => s.put(doc)); return; } catch (e) { /* respaldo */ } }
        mem.push(doc);
      }
    };
  })();

  /* =======================================================
     3. LISTA DE DOCUMENTOS (P-06)
     ======================================================= */
  const IC = {
    ver: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    bajar: 'M12 4v11M7 11l5 5 5-5M5 20h14'
  };
  const icon = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  let docs = [];

  async function renderDocs() {
    const g = PRIV ? G.get() : null;
    if (PRIV && !g) return;
    let seeded = [], mine = [];
    if (PRIV) {   // en la Intranet se suman los documentos que subió el invitado
      await store.ready;
      seeded = (window.FCCA_PROJECTS_SEED_UPLOADS || [])
        .filter((u) => u.proyecto === P.id && u.usuario === g.usuario)
        .map((u, i) => Object.assign({ id: 'seed-' + i, origen: 'subido' }, u));
      mine = (await store.list(g.usuario)).map((d) => Object.assign({ origen: 'subido' }, d));
    }
    docs = P.documentos.concat(seeded, mine).map((d) => Object.assign({ publico: !PRIV }, d));
    const dl = canDl();
    $('#docsList').innerHTML = docs.map((d, i) => {
      const ext = d.ext.toLowerCase();
      const meta = d.origen === 'oficial'
        ? 'Documento oficial · ' + ext.toUpperCase() + ' · ' + size(d.size) + ' · ' + ddmmyyyy(d.fecha)
        : '<em class="mine">Subido por ti</em> · ' + esc(d.tipo) + ' · ' + ext.toUpperCase() + ' · ' + size(d.size) + ' · ' + ddmmyyyy(d.fecha) +
          ' · <em class="recv">' + (d.estado || 'Recibido') + '</em>';
      return '<li class="doc' + (d.origen === 'subido' ? ' doc--mine' : '') + (d.isNew ? ' is-new' : '') + '">' +
        '<span class="doc__ico doc-ico--' + ext + '">' + ext.toUpperCase().slice(0, 4) + '</span>' +
        '<div class="doc__info"><b>' + esc(d.nombre) + '</b><span>' + meta + '</span></div>' +
        '<div class="doc__act">' +
          '<button type="button" class="btn btn--outline btn--sm" data-view="' + i + '">' + icon(IC.ver) + 'Ver</button>' +
          (dl ? '<button type="button" class="btn btn--red btn--sm" data-dl="' + i + '">' + icon(IC.bajar) + 'Descargar</button>' : '') +
        '</div></li>';
    }).join('');

    // Texto de ayuda según permisos
    const up = PRIV && G.can('cargar');   // la carga solo existe en la Intranet
    $('#docsLead').textContent =
      dl && up ? 'Consulta cada documento, descárgalo o sube los tuyos relacionados con este proyecto.' :
      dl ? 'Consulta cada documento o descárgalo.' :
      up ? 'Consulta cada documento o sube los tuyos relacionados con este proyecto.' :
      'Consulta cada documento en el visor.';

    if ($('#upload')) $('#upload').hidden = !up;
  }

  $('#docsList').addEventListener('click', (e) => {
    const v = e.target.closest('[data-view]'), d = e.target.closest('[data-dl]');
    if (v) window.FCCA_VIEWER.open(docs[+v.dataset.view]);
    if (d && canDl()) download(docs[+d.dataset.dl]);
  });

  function download(doc) {
    const a = document.createElement('a');
    a.href = doc.blob ? URL.createObjectURL(doc.blob) : doc.url;
    a.download = doc.nombre + '.' + doc.ext;
    document.body.appendChild(a); a.click(); a.remove();
    if (doc.blob) setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  /* =======================================================
     4. SUBIR DOCUMENTOS (solo con permiso Cargar)
     ======================================================= */
  if ($('#upload')) {   // la zona de carga solo existe en el detalle privado (Intranet)
  const OK_EXT = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'jpeg', 'png'];
  const MAX = 10 * 1024 * 1024;
  let queue = [];
  const upErr = $('#upErr'), upList = $('#upList'), upSend = $('#upSend'), drop = $('#drop');

  function addFiles(files) {
    const bad = [];
    Array.from(files).forEach((f) => {
      const ext = f.name.split('.').pop().toLowerCase();
      if (!OK_EXT.includes(ext)) bad.push(f.name + ': formato no permitido');
      else if (f.size > MAX) bad.push(f.name + ': supera los 10 MB');
      else if (!queue.some((q) => q.name === f.name && q.size === f.size)) queue.push(f);
    });
    upErr.hidden = !bad.length;
    upErr.innerHTML = bad.map(esc).join('<br>');
    paintQueue();
  }
  function paintQueue() {
    upList.innerHTML = queue.map((f, i) => {
      const ext = f.name.split('.').pop().toLowerCase();
      return '<li><span class="doc__ico doc-ico--' + ext + '">' + ext.toUpperCase().slice(0, 4) + '</span>' +
        '<span class="upfiles__n">' + esc(f.name) + '<small>' + size(f.size) + '</small></span>' +
        '<button type="button" data-rm="' + i + '" aria-label="Quitar ' + esc(f.name) + '">×</button>' +
        '<i class="upfiles__bar"><s></s></i></li>';
    }).join('');
    upSend.disabled = !queue.length;
  }
  upList.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rm]');
    if (b) { queue.splice(+b.dataset.rm, 1); paintQueue(); }
  });
  $('#upFiles').addEventListener('change', (e) => { addFiles(e.target.files); e.target.value = ''; });
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('is-over'); }));
  drop.addEventListener('drop', (e) => addFiles(e.dataTransfer.files));

  $('#upload').addEventListener('submit', async (e) => {
    e.preventDefault();
    const g = G.get();
    if (!g || !G.can('cargar') || !queue.length) return;
    upSend.disabled = true;
    upList.classList.add('is-uploading');   // barra de progreso simulada
    await new Promise((r) => setTimeout(r, 1100));
    const today = new Date().toISOString().slice(0, 10);
    for (const f of queue) {
      await store.put({
        id: 'u-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
        proyecto: P.id, usuario: g.usuario, nombre: f.name.replace(/\.[^.]+$/, ''),
        tipo: $('#upType').value, ext: f.name.split('.').pop().toLowerCase(),
        size: f.size, fecha: today, estado: 'Recibido', blob: f
      });
    }
    const n = queue.length;
    queue = [];
    upList.classList.remove('is-uploading');
    paintQueue();
    await renderDocs();
    // Resalta los recién subidos
    $$('#docsList .doc--mine').slice(-n).forEach((li) => li.classList.add('is-new'));
    toast(n === 1 ? 'Documento enviado a FCCA' : n + ' documentos enviados a FCCA');
  });

  }

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.classList.remove('is-on'), 2400);
  }

  /* =======================================================
     5. "EN ESTA PÁGINA": resalta la sección visible
     ======================================================= */
  const links = $$('.toc a[href^="#"]');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-35% 0px -60% 0px' });
  $$('.pblock').forEach((s) => io.observe(s));

  /* =======================================================
     ARRANQUE
     · Público: se pinta siempre
     · Privado: con sesión y con el proyecto asignado al invitado
     ======================================================= */
  function denied(title, text, href, label) {
    $('#prjContent').hidden = true;
    $('#prjHero').hidden = true;
    const d = $('#prjDenied');
    d.hidden = false;
    d.querySelector('h1').textContent = title;
    d.querySelector('p').textContent = text;
    const a = d.querySelector('a.btn'); a.href = href; a.querySelector('span').textContent = label;
  }
  let started = false;
  function init() {
    if (started) return;
    if (PRIV) {
      if (!G.get()) return;                                   // invitados.js pide el acceso
      if (!P || !G.asignado(P.id)) {
        started = true;
        return denied('No tienes acceso a este proyecto', 'Este proyecto privado no está asignado a tu acceso de invitado. Si necesitas verlo, escríbenos a informes@fcca.com.pe.', 'intranet.html', 'Regresar a Intranet');
      }
    } else if (!P) {
      started = true;
      return denied('Este proyecto no está disponible', 'El proyecto que buscas no existe o no es público.', 'proyectos.html', 'Regresar a Proyectos');
    }
    started = true;
    renderStatic();
    renderDocs();
  }
  document.addEventListener('fcca:guest', init);
  document.addEventListener('fcca:guest-out', () => { started = false; $('#prjContent').hidden = false; $('#prjHero').hidden = false; $('#prjDenied').hidden = true; $('#docsList').innerHTML = ''; if ($('#upload')) $('#upload').hidden = true; });
  init();
})();
