/* =========================================================
   libro.js → LIBRO DE RECLAMACIONES FCCA (INDECOPI)
   FC-15  Registrar reclamo (Hoja de Reclamación)
   FC-15b Constancia de registro
   FC-16  Consultar mi reclamo (código + N.º de documento) y envío de pruebas
   FC-17  Reclamos registrados (listado público enmascarado)
   - Libro independiente del de FVCA: su propia BD en la misma nube y las
     reglas de INDECOPI (respuesta en 15 días hábiles improrrogables).
   - Lo atiende el mismo equipo en el Gestor de Reclamaciones (libro FCCA),
     alojado en Ferrovías.
   DEMO (sin back): los reclamos se guardan en el navegador (localStorage).
   Angular: LibroReclamacionesComponent + mat-tab-group, formularios reactivos,
   ReclamosFccaService (API) y mat-table con mat-paginator.
   ========================================================= */
(function () {
  'use strict';

  const KEY = 'fcca-libro-v1', LOCK = 'fcca-libro-lock';
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SVG = (p) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
  const OK = SVG('<path d="m5 12 5 5 9-10"/>');
  const PDF = SVG('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M12 18v-6M9 15l3 3 3-3"/>');

  /* Estados del libro FCCA (fijos; se configuran solo los avisos) */
  const ESTADOS = { RCB: 'Recibido', EVA: 'En evaluación', RSL: 'Resuelto', CER: 'Cerrado', NUL: 'Anulado' };
  const FLUJO = ['RCB', 'EVA', 'RSL', 'CER'];
  const PLAZO = 15;   // días hábiles (INDECOPI)

  /* ---------- Fechas ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (d) => pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear();
  const fmtH = (d) => fmt(d) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  const parse = (s) => { const [d, m, y] = s.split(' ')[0].split('/').map(Number); return new Date(y, m - 1, d); };
  function addBiz(d, n) { const x = new Date(d); while (n > 0) { x.setDate(x.getDate() + 1); if (x.getDay() % 6) n--; } return x; }

  /* ---------- Reclamos de EJEMPLO (en producción: API del libro FCCA) ---------- */
  const SEED = [
    { cod: 'FCCA-2026-000118', doc: '45871236', nombre: 'María Fernanda Quispe Rojas', tipo: 'Reclamo', servicio: 'Tren Lima – Huancayo, salida 12/10/2026, coche turístico', monto: '180.00', estado: 'EVA', reg: '01/12/2026 09:42', visible: true,
      hist: [['01/12/2026 09:42', 'RCB', 'Reclamo registrado en la web.'], ['02/12/2026 11:05', 'EVA', 'El área de Atención al Cliente inició la evaluación del reclamo.']] },
    { cod: 'FCCA-2026-000117', doc: '70214598', nombre: 'Jorge Luis Huamán Torres', tipo: 'Queja', servicio: 'Atención en boletería, Estación Desamparados', monto: '', estado: 'RSL', reg: '18/11/2026 16:20', visible: true,
      hist: [['18/11/2026 16:20', 'RCB', 'Queja registrada en la web.'], ['19/11/2026 10:12', 'EVA', 'Se inició la evaluación.'], ['27/11/2026 17:40', 'RSL', 'Se envió la respuesta al correo del consumidor.', true]] },
    { cod: 'FCCA-2026-000116', doc: '10458721', nombre: 'Rosa Elena Mamani Chávez', tipo: 'Reclamo', servicio: 'Tren Huancayo – Lima, salida 04/11/2026, coche clásico', monto: '320.00', estado: 'CER', reg: '06/11/2026 08:15', visible: true,
      hist: [['06/11/2026 08:15', 'RCB', 'Reclamo registrado en la web.'], ['06/11/2026 15:02', 'EVA', 'Se inició la evaluación.'], ['20/11/2026 12:30', 'RSL', 'Se envió la respuesta: devolución parcial del pasaje.', true], ['24/11/2026 09:00', 'CER', 'Expediente cerrado.']] },
    { cod: 'FCCA-2026-000115', doc: '20601234567', nombre: 'Andes Tours S.A.C.', tipo: 'Reclamo', servicio: 'Servicio corporativo: coche privado, 21/10/2026', monto: '1450.00', estado: 'CER', reg: '23/10/2026 10:44', visible: true,
      hist: [['23/10/2026 10:44', 'RCB', 'Reclamo registrado en la web.'], ['24/10/2026 09:30', 'EVA', 'Se inició la evaluación.'], ['10/11/2026 16:15', 'RSL', 'Se envió la respuesta.', true], ['12/11/2026 10:00', 'CER', 'Expediente cerrado.']] },
    { cod: 'FCCA-2026-000114', doc: '41236587', nombre: 'Carlos Alberto Rivas Medina', tipo: 'Queja', servicio: 'Servicio de alimentos a bordo, 08/10/2026', monto: '', estado: 'CER', reg: '09/10/2026 19:02', visible: true,
      hist: [['09/10/2026 19:02', 'RCB', 'Queja registrada.'], ['10/10/2026 08:40', 'EVA', 'Se inició la evaluación.'], ['21/10/2026 11:20', 'RSL', 'Se envió la respuesta.', true], ['23/10/2026 09:00', 'CER', 'Expediente cerrado.']] },
    { cod: 'FCCA-2026-000113', doc: '00000000', nombre: 'Prueba Spam', tipo: 'Reclamo', servicio: '—', monto: '', estado: 'NUL', reg: '02/10/2026 03:11', visible: false,
      hist: [['02/10/2026 03:11', 'RCB', 'Registro en la web.'], ['02/10/2026 09:00', 'NUL', 'Anulado: no constituye reclamo (spam).']] },
    { cod: 'FCCA-2026-000112', doc: '46598712', nombre: 'Lucía Paredes Gonzales', tipo: 'Reclamo', servicio: 'Tren Lima – Huancayo, salida 24/09/2026, coche turístico', monto: '95.00', estado: 'CER', reg: '26/09/2026 12:30', visible: true,
      hist: [['26/09/2026 12:30', 'RCB', 'Reclamo registrado.'], ['28/09/2026 09:10', 'EVA', 'Se inició la evaluación.'], ['09/10/2026 15:00', 'RSL', 'Se envió la respuesta.', true], ['13/10/2026 10:00', 'CER', 'Expediente cerrado.']] },
    { cod: 'FCCA-2026-000111', doc: '72561438', nombre: 'Diego Armando Salazar Poma', tipo: 'Queja', servicio: 'Información de horarios en la web', monto: '', estado: 'CER', reg: '15/09/2026 08:05', visible: true,
      hist: [['15/09/2026 08:05', 'RCB', 'Queja registrada.'], ['15/09/2026 14:00', 'EVA', 'Se inició la evaluación.'], ['22/09/2026 11:45', 'RSL', 'Se envió la respuesta.', true], ['25/09/2026 09:00', 'CER', 'Expediente cerrado.']] },
    { cod: 'FCCA-2026-000110', doc: '43125896', nombre: 'Ana Sofía Ccanto Ruiz', tipo: 'Reclamo', servicio: 'Tren Huancayo – Lima, salida 30/08/2026, coche clásico', monto: '210.00', estado: 'CER', reg: '01/09/2026 17:25', visible: true,
      hist: [['01/09/2026 17:25', 'RCB', 'Reclamo registrado.'], ['02/09/2026 10:00', 'EVA', 'Se inició la evaluación.'], ['15/09/2026 16:30', 'RSL', 'Se envió la respuesta.', true], ['18/09/2026 09:00', 'CER', 'Expediente cerrado.']] },
    { cod: 'FCCA-2025-000097', doc: '40125874', nombre: 'Pedro Pablo Inga Soto', tipo: 'Reclamo', servicio: 'Tren Lima – Huancayo, salida 28/07/2025, coche turístico', monto: '150.00', estado: 'CER', reg: '30/07/2025 09:00', visible: true,
      hist: [['30/07/2025 09:00', 'RCB', 'Reclamo histórico migrado del formulario anterior.'], ['12/08/2025 12:00', 'RSL', 'Se envió la respuesta.', true], ['14/08/2025 09:00', 'CER', 'Expediente cerrado.']] },
    { cod: 'FCCA-2025-000096', doc: '47896521', nombre: 'Elena Victoria Ramos Lazo', tipo: 'Queja', servicio: 'Trato del personal a bordo', monto: '', estado: 'CER', reg: '14/07/2025 18:40', visible: true,
      hist: [['14/07/2025 18:40', 'RCB', 'Queja histórica migrada del formulario anterior.'], ['25/07/2025 10:00', 'RSL', 'Se envió la respuesta.', true], ['28/07/2025 09:00', 'CER', 'Expediente cerrado.']] }
  ];

  /* ---------- Almacenamiento (demo) ---------- */
  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin storage */ } };
  let DATA = read(KEY, null);
  if (!DATA) { DATA = SEED; write(KEY, DATA); }
  const save = () => write(KEY, DATA);

  /* ---------- Aviso flotante ---------- */
  const toastEl = document.createElement('div');
  toastEl.className = 'lb-toast'; toastEl.setAttribute('role', 'status');
  document.body.appendChild(toastEl);
  let tt = 0;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('is-on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('is-on'), 3800); }

  /* =========================================================
     PESTAÑAS (#registrar · #consultar · #registrados)
     ========================================================= */
  const tabs = $$('[data-lb-tab]');
  function show(k, focus) {
    if (!$('#lb-' + k)) k = 'registrar';
    tabs.forEach((b) => { const on = b.dataset.lbTab === k; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    $$('.lb__pan').forEach((p) => { p.hidden = p.id !== 'lb-' + k; });
    if (k === 'registrados') renderList();
    if (history.replaceState) history.replaceState(null, '', '#' + k);
  }
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => show(b.dataset.lbTab));
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; show(n.dataset.lbTab, true);
    });
  });
  document.addEventListener('click', (e) => { const g = e.target.closest('[data-lb-go]'); if (g) { e.preventDefault(); show(g.dataset.lbGo); window.scrollTo({ top: $('.lb').offsetTop - 90, behavior: 'smooth' }); } });

  /* =========================================================
     FC-15 · REGISTRAR RECLAMO
     ========================================================= */
  const form = $('#lbForm');
  $('#lbFecha').textContent = fmt(new Date());
  const minor = $('#lbMinor');
  form.menor.addEventListener('change', () => { minor.hidden = !form.menor.checked; });
  // Contadores de caracteres
  $$('[data-max]', form).forEach((el) => {
    const c = $('[data-count="' + el.name + '"]', form);
    const upd = () => { if (c) c.textContent = el.value.length + ' / ' + el.dataset.max; };
    el.addEventListener('input', upd); upd();
  });
  // Adjuntos: hasta 5 archivos PDF, JPG, PNG, Word o Excel de hasta 5 MB
  const EXT = ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'xls', 'xlsx'];
  const ext = (n) => (n.split('.').pop() || '').toLowerCase();
  function filesBox(input, list) {
    let files = [];
    const paint = () => { list.innerHTML = files.map((f, i) => '<li>' + esc(f.name) + ' <small>(' + Math.max(1, Math.round(f.size / 1024)) + ' KB)</small><button type="button" data-rm="' + i + '" aria-label="Quitar ' + esc(f.name) + '">×</button></li>').join(''); };
    input.addEventListener('change', () => {
      const add = Array.from(input.files); input.value = '';
      const bad = add.find((f) => EXT.indexOf(ext(f.name)) < 0 || f.size > 5 * 1048576);
      if (bad) { toast('«' + bad.name + '» no es un formato permitido o supera 5 MB.'); return; }
      if (files.length + add.length > 5) { toast('Puedes adjuntar como máximo 5 archivos.'); return; }
      files = files.concat(add); paint();
    });
    list.addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) { files.splice(+b.dataset.rm, 1); paint(); } });
    const drop = input.closest('.lb-drop');
    ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('is-over')));
    return { get: () => files, clear: () => { files = []; paint(); } };
  }
  const adj = filesBox($('#lbFiles'), $('#lbFileList'));

  const started = Date.now();
  const RULES = {
    nombre: (v) => v.trim().length >= 3 || 'Escribe tu nombre completo.',
    tipoDoc: (v) => !!v || 'Elige el tipo de documento.',
    doc: (v, f) => {
      v = v.trim();
      if (!v) return 'Escribe el número de documento.';
      if (f.tipoDoc.value === 'DNI' && !/^\d{8}$/.test(v)) return 'El DNI tiene 8 dígitos.';
      if (f.tipoDoc.value === 'RUC' && !/^\d{11}$/.test(v)) return 'El RUC tiene 11 dígitos.';
      return /^[A-Za-z0-9-]{4,20}$/.test(v) || 'Número de documento no válido.';
    },
    domicilio: (v) => v.trim().length >= 5 || 'Escribe tu domicilio.',
    telefono: (v) => /^[0-9 +()-]{6,20}$/.test(v.trim()) || 'Solo números, espacios, +, - o paréntesis.',
    correo: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Escribe un correo válido.',
    apNombre: (v, f) => !f.menor.checked || v.trim().length >= 3 || 'Escribe el nombre del padre, madre o apoderado.',
    apDoc: (v, f) => !f.menor.checked || v.trim().length >= 8 || 'Escribe el documento del padre, madre o apoderado.',
    servicio: (v) => v.trim().length >= 3 || 'Indica el servicio contratado.',
    monto: (v) => !v.trim() || /^\d{1,7}(\.\d{1,2})?$/.test(v.trim()) || 'Monto con hasta 2 decimales, por ejemplo 150.00.',
    detalle: (v) => v.trim().length >= 10 || 'Describe qué pasó, dónde y cuándo (mínimo 10 caracteres).',
    pedido: (v) => v.trim().length >= 5 || 'Indica qué solicitas a FCCA.'
  };
  function check(name) {
    const el = form[name], f = el.closest('.lb-f'), r = RULES[name](el.value, form), err = $('.lb-err', f);
    f.classList.toggle('is-bad', r !== true); if (err) err.textContent = r === true ? '' : r;
    return r === true;
  }
  Object.keys(RULES).forEach((n) => form[n].addEventListener('blur', () => { if (form[n].value) check(n); }));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = $('#lbMsg');
    let first = null;
    Object.keys(RULES).forEach((n) => { if (!check(n) && !first) first = form[n]; });
    const tipoOk = !!form.querySelector('[name=tipo]:checked');
    $('.lb-tipo', form).classList.toggle('is-bad', !tipoOk);
    const cap = form.robot.checked; $('.lb-captcha', form).classList.toggle('is-bad', !cap);
    const a1 = form.acepta1.checked, a2 = form.acepta2.checked;
    form.acepta1.closest('.lb-check').classList.toggle('is-bad', !a1);
    form.acepta2.closest('.lb-check').classList.toggle('is-bad', !a2);
    if (first || !tipoOk || !cap || !a1 || !a2) {
      msg.textContent = 'Revisa los campos marcados en rojo.';
      (first || form.querySelector('.is-bad input')).focus();
      return;
    }
    if (form.website.value) return;                                      // campo oculto anti-robot
    if (Date.now() - started < 4000) { msg.textContent = 'Espera unos segundos antes de enviar.'; return; }
    msg.textContent = '';
    // Registro con N.º correlativo
    const now = new Date(), year = now.getFullYear();
    const max = DATA.filter((r) => r.cod.indexOf('FCCA-' + year) === 0).reduce((m, r) => Math.max(m, +r.cod.slice(-6)), 0);
    const cod = 'FCCA-' + year + '-' + String(max + 1).padStart(6, '0');
    const files = adj.get().map((f) => f.name);
    const r = {
      cod: cod, doc: form.doc.value.trim(), nombre: form.nombre.value.trim(), tipo: form.querySelector('[name=tipo]:checked').value,
      servicio: form.servicio.value.trim(), monto: form.monto.value.trim(), estado: 'RCB', reg: fmtH(now), visible: true,
      correo: form.correo.value.trim(), detalle: form.detalle.value.trim(), pedido: form.pedido.value.trim(),
      hist: [[fmtH(now), 'RCB', (form.querySelector('[name=tipo]:checked').value === 'Queja' ? 'Queja' : 'Reclamo') + ' registrado en la web' + (files.length ? ' con ' + files.length + (files.length === 1 ? ' archivo adjunto.' : ' archivos adjuntos.') : '.')]]
    };
    DATA.unshift(r); save();
    constancia(r);
  });
  form.addEventListener('reset', () => {
    setTimeout(() => {
      $$('.is-bad', form).forEach((x) => x.classList.remove('is-bad')); $$('.lb-err', form).forEach((x) => { x.textContent = ''; });
      $$('[data-max]', form).forEach((el) => el.dispatchEvent(new Event('input'))); minor.hidden = true; adj.clear(); $('#lbMsg').textContent = '';
    });
  });

  /* ---------- FC-15b · Constancia ---------- */
  function constancia(r) {
    const vence = fmt(addBiz(parse(r.reg), PLAZO));
    $('#lb-registrar').innerHTML =
      '<div class="lb-card lb-done">' +
        '<span class="lb-done__ok">' + OK + '</span>' +
        '<h2 data-i18n="lb.done">Tu reclamo fue registrado</h2>' +
        '<span class="lb-code">' + esc(r.cod) + '</span>' +
        '<p>Enviamos la constancia con la hoja de reclamación a <b>' + esc(r.correo) + '</b>, con el enlace para confirmar la recepción (válido 30 días). ' +
          'FCCA te responderá en un plazo no mayor a <b>15 días hábiles</b>.</p>' +
        '<dl><div><dt>Tipo</dt><dd>' + esc(r.tipo) + '</dd></div><div><dt>Fecha de registro</dt><dd>' + esc(r.reg) + '</dd></div><div><dt>Respuesta hasta</dt><dd>' + vence + '</dd></div></dl>' +
        '<div class="lb-row"><button type="button" class="btn btn--outline" data-lb-print>' + PDF + 'Descargar constancia (PDF)</button>' +
          '<button type="button" class="btn btn--red" data-lb-consultar="' + esc(r.cod) + '|' + esc(r.doc) + '">Consultar mi reclamo</button></div>' +
        '<p class="lb-note" style="margin-top:18px">Guarda tu código y tu N.º de documento: con ellos consultas tu reclamo sin usuario ni contraseña.</p>' +
      '</div>' +
      '<p class="lb-note"><a href="libro-de-reclamaciones.html#registrar" data-lb-new style="color:var(--c-red);font-weight:600">Registrar otro reclamo</a></p>';
    window.scrollTo({ top: $('.lb').offsetTop - 90, behavior: 'smooth' });
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-lb-print]')) window.print();
    if (e.target.closest('[data-lb-new]')) { e.preventDefault(); location.reload(); }
    const c = e.target.closest('[data-lb-consultar]');
    if (c) { const [cod, doc] = c.dataset.lbConsultar.split('|'); show('consultar'); qf.cod.value = cod; qf.doc.value = doc; consulta(); }
  });

  /* =========================================================
     FC-16 · CONSULTAR MI RECLAMO
     ========================================================= */
  const qf = $('#lbQuery'), res = $('#lbResult');
  qf.addEventListener('submit', (e) => { e.preventDefault(); consulta(); });
  function consulta() {
    const lock = read(LOCK, { n: 0, until: 0 });
    if (lock.until > Date.now()) { toast('Consulta bloqueada por 5 intentos fallidos. Inténtalo en ' + Math.ceil((lock.until - Date.now()) / 60000) + ' minutos.'); return; }
    const cod = qf.cod.value.trim().toUpperCase(), doc = qf.doc.value.trim();
    if (!cod || !doc) { toast('Escribe el código de la hoja de reclamación y tu N.º de documento.'); return; }
    const r = DATA.find((x) => x.cod === cod && x.doc === doc);
    if (!r) {
      lock.n += 1; if (lock.n >= 5) { lock.n = 0; lock.until = Date.now() + 15 * 60000; }
      write(LOCK, lock); res.innerHTML = ''; res.hidden = true;
      toast(lock.until > Date.now() ? 'Consulta bloqueada 15 minutos por 5 intentos fallidos.' : 'No encontramos un reclamo con ese código y documento. Te quedan ' + (5 - lock.n) + ' intentos.');
      return;
    }
    write(LOCK, { n: 0, until: 0 });
    paintResult(r);
  }
  function paintResult(r) {
    const vence = fmt(addBiz(parse(r.reg), PLAZO));
    const reached = r.hist.map((h) => h[1]);
    const cur = FLUJO.indexOf(r.estado);
    const steps = FLUJO.map((k, i) => {
      const done = r.estado === 'NUL' ? reached.indexOf(k) > -1 : (i < cur || (r.estado === 'CER' && i <= cur));
      const on = k === r.estado && k !== 'CER';
      return '<li class="' + (done ? 'is-done' : '') + (on ? ' is-on' : '') + '"><i>' + (done ? OK : '') + '</i>' + ESTADOS[k] + '</li>';
    }).join('') + (r.estado === 'NUL' ? '<li class="is-null"><i>×</i>Anulado</li>' : '');
    const abierto = r.estado !== 'CER' && r.estado !== 'NUL';
    res.innerHTML =
      '<div class="lb-res__head"><div><h3>' + esc(r.cod) + '</h3><p>' + esc(r.tipo) + ' · ' + esc(r.servicio) + '</p></div><span class="lb-pill st-' + r.estado + '">' + ESTADOS[r.estado] + '</span></div>' +
      '<dl class="lb-sum"><div><dt>Estado</dt><dd>' + ESTADOS[r.estado] + '</dd></div><div><dt>Fecha de registro</dt><dd>' + esc(r.reg) + '</dd></div>' +
        '<div><dt>Plazo de respuesta</dt><dd>' + PLAZO + ' días hábiles</dd></div><div><dt>Respuesta hasta</dt><dd>' + vence + '</dd></div></dl>' +
      '<ol class="lb-steps">' + steps + '</ol>' +
      '<div class="lb-hist"><h4>Historial</h4><ol>' + r.hist.slice().reverse().map((h) => '<li><time>' + esc(h[0]) + ' · ' + ESTADOS[h[1]] + '</time><p>' + esc(h[2]) + '</p>' +
        (h[3] ? '<a href="assets/reclamos/respuesta-ejemplo.pdf" target="_blank" rel="noopener">' + PDF + 'Ver respuesta (PDF)</a>' : '') + '</li>').join('') + '</ol></div>' +
      (abierto
        ? '<form class="lb-up" id="lbUp" novalidate><h4>Enviar pruebas o documentos adicionales</h4><div class="lb-grid">' +
            '<label class="lb-f" style="--c:12"><span>Comentario <i>*</i></span><textarea name="com" maxlength="1000" rows="3" placeholder="Describe brevemente qué envías"></textarea></label>' +
            '<label class="lb-drop">' + SVG('<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>') + '<span><b>Adjuntar archivos</b><small>Hasta 5 archivos PDF, JPG, PNG, Word o Excel de hasta 5 MB cada uno.</small></span><input type="file" id="lbUpFiles" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx" /></label>' +
            '<ul class="lb-files" id="lbUpList"></ul></div>' +
            '<div class="lb-row" style="justify-content:flex-end;margin-top:16px"><button type="submit" class="btn btn--red">Enviar</button></div></form>'
        : '<p class="lb-up__closed">El reclamo está ' + ESTADOS[r.estado].toLowerCase() + ': ya no se pueden enviar pruebas.</p>');
    res.hidden = false;
    if (abierto) {
      const up = filesBox($('#lbUpFiles'), $('#lbUpList'));
      $('#lbUp').addEventListener('submit', (e) => {
        e.preventDefault();
        const com = e.target.com.value.trim(), fs = up.get();
        if (com.length < 3) { toast('Escribe un comentario (mínimo 3 caracteres).'); e.target.com.focus(); return; }
        if (!fs.length) { toast('Adjunta al menos un archivo.'); return; }
        r.hist.push([fmtH(new Date()), r.estado, 'Pruebas enviadas por el consumidor (' + fs.length + (fs.length === 1 ? ' archivo' : ' archivos') + '): ' + com]);
        save(); paintResult(r); toast('Recibimos tus pruebas: llegan a la ficha del reclamo en el Gestor de Reclamaciones.');
      });
    }
    res.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* =========================================================
     FC-17 · RECLAMOS REGISTRADOS (listado público)
     ========================================================= */
  const lf = $('#lbFilters'), tb = $('#lbRows'), pager = $('#lbPager'), cnt = $('#lbCount');
  const PER = 8; let page = 1;
  const years = Array.from(new Set(DATA.map((r) => r.reg.slice(6, 10)))).sort().reverse();
  lf.anio.innerHTML = '<option value="">Todos</option>' + years.map((y) => '<option>' + y + '</option>').join('');
  lf.addEventListener('change', () => { page = 1; renderList(); });
  // Consumidor enmascarado: solo iniciales
  const ini = (n) => n.split(/\s+/).filter(Boolean).map((w) => w[0].toUpperCase() + '.').slice(0, 3).join(' ');
  function renderList() {
    const rows = DATA.filter((r) => r.visible && r.estado !== 'NUL')
      .filter((r) => !lf.anio.value || r.reg.slice(6, 10) === lf.anio.value)
      .filter((r) => !lf.estado.value || r.estado === lf.estado.value)
      .filter((r) => !lf.tipo.value || r.tipo === lf.tipo.value);
    const pages = Math.max(1, Math.ceil(rows.length / PER)); page = Math.min(page, pages);
    cnt.textContent = rows.length + (rows.length === 1 ? ' reclamo' : ' reclamos');
    tb.innerHTML = rows.length ? rows.slice((page - 1) * PER, page * PER).map((r) =>
      '<tr><td class="mono" data-l="Código">' + esc(r.cod) + '</td><td data-l="Consumidor"><span class="lb-ini" title="Datos enmascarados">' + esc(ini(r.nombre)) + '</span></td>' +
      '<td data-l="Tipo">' + esc(r.tipo) + '</td><td data-l="Bien o servicio">' + esc(r.servicio) + '</td>' +
      '<td data-l="Estado"><span class="lb-pill st-' + r.estado + '">' + ESTADOS[r.estado] + '</span></td><td class="mono" data-l="Registro">' + esc(r.reg.slice(0, 10)) + '</td></tr>').join('')
      : '<tr><td colspan="6" class="lb-empty">No hay reclamos con esos filtros.</td></tr>';
    let h = '<button type="button" data-p="' + (page - 1) + '"' + (page === 1 ? ' disabled' : '') + ' aria-label="Anterior">‹</button>';
    for (let i = 1; i <= pages; i++) h += '<button type="button" data-p="' + i + '" class="' + (i === page ? 'is-on' : '') + '">' + i + '</button>';
    pager.innerHTML = h + '<button type="button" data-p="' + (page + 1) + '"' + (page === pages ? ' disabled' : '') + ' aria-label="Siguiente">›</button>';
  }
  pager.addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (b && !b.disabled) { page = +b.dataset.p; renderList(); } });

  show((location.hash || '#registrar').slice(1));
})();
