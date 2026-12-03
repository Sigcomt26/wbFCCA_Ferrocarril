/* =========================================================
   invitados.js → acceso de invitados a la INTRANET (FC-11) · GLOBAL
   - Intranet es el ÚNICO menú con candado (V1.1). Proyectos es público.
   - Modal de usuario y contraseña: se abre al elegir "Intranet 🔒" (o la
     card Intranet de Inicio) sin sesión activa
   - Cada invitado ve SOLO los proyectos privados que tiene asignados
   - 5 intentos fallidos → bloqueo de 15 minutos
   - Sesión: hasta cerrar el navegador, "Cerrar sesión" o 30 min sin actividad
   - Permisos por invitado: Ver (siempre) · Descargar · Cargar
   - Barra de sesión (#guestBar) en las páginas de la Intranet
   - Páginas protegidas: <body data-acceso="requerido">

   OJO — MAQUETA: la validación corre en el navegador y las credenciales
   de demo se pueden leer aquí, así que NO protegen nada. En producción
   el login lo valida el servidor contra los invitados del Gestor (A-26)
   y las páginas de Proyectos se sirven solo con sesión válida.
   ========================================================= */
window.FCCA_GUEST = (function () {
  'use strict';

  /* ---------- Invitados de demostración (en producción: Gestor A-24 / A-25) ----------
     proyectos: N.º de los proyectos PRIVADOS asignados al invitado */
  const DEMO = [
    { usuario: 'invitado', clave: 'fcca2026', nombre: 'Juan Pérez', empresa: 'Minera Andes',
      permisos: { ver: true, descargar: true, cargar: true }, proyectos: ['01', '05'] },
    { usuario: 'consulta', clave: 'fcca2026', nombre: 'María Torres', empresa: 'Consultora Vial',
      permisos: { ver: true, descargar: false, cargar: false }, proyectos: ['01', '08'] }
  ];

  const KEY = 'fccaGuest';            // sesión (sessionStorage: se borra al cerrar el navegador)
  const LOCK_KEY = 'fccaGuestLock';   // intentos fallidos (localStorage: sobrevive a recargar)
  const MAX_FAILS = 5;
  const LOCK_MS = 15 * 60 * 1000;     // 15 minutos de bloqueo
  const IDLE_MS = 30 * 60 * 1000;     // 30 minutos de inactividad
  const DEFAULT_DEST = 'intranet.html';

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const root = document.documentElement;
  const protegida = document.body.dataset.acceso === 'requerido';

  // Almacenamiento con respaldo (modo privado puede fallar)
  const st = {
    get(t, k) { try { return JSON.parse(window[t].getItem(k)); } catch (e) { return null; } },
    set(t, k, v) { try { window[t].setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } },
    del(t, k) { try { window[t].removeItem(k); } catch (e) { /* sin almacenamiento */ } }
  };

  /* ---------- Sesión ---------- */
  function session() {
    const s = st.get('sessionStorage', KEY);
    if (!s) return null;
    if (Date.now() - s.last > IDLE_MS) { st.del('sessionStorage', KEY); return null; }
    return s;
  }
  function touch() {
    const s = session();
    if (s) { s.last = Date.now(); st.set('sessionStorage', KEY, s); }
  }
  function syncUI() {
    const s = session();
    root.classList.toggle('is-guest', !!s);
    $$('[data-guest-link]').forEach((a) => a.setAttribute('aria-label', s ? 'Intranet (sesión de invitado activa)' : 'Intranet (requiere usuario y contraseña de invitado)'));
    renderBar(s);
  }

  /* ---------- Bloqueo por intentos fallidos ---------- */
  const lockInfo = () => st.get('localStorage', LOCK_KEY) || { fails: 0, until: 0 };
  const lockedFor = () => Math.max(0, lockInfo().until - Date.now());

  /* ---------- Modal FC-11 ---------- */
  const LOCK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const EYE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';

  const modal = document.createElement('div');
  modal.className = 'gmodal' + (protegida ? ' gmodal--block' : '');
  modal.hidden = true;
  modal.innerHTML =
    '<div class="gmodal__shade" data-g-close></div>' +
    '<form class="gmodal__card" role="dialog" aria-modal="true" aria-labelledby="gTitle" novalidate>' +
      '<button type="button" class="gmodal__x" data-g-close aria-label="Cerrar">' +
        '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
      '<span class="gmodal__badge">' + LOCK_SVG + '</span>' +
      '<p class="eyebrow" data-i18n="guest.eyebrow">Acceso restringido</p>' +
      '<h2 id="gTitle" data-i18n="guest.title">Acceso a la Intranet</h2>' +
      '<p class="gmodal__lead" data-i18n="guest.lead">Ingresa tu usuario y contraseña de invitado para ver los proyectos privados asignados.</p>' +
      '<p class="gmodal__notice" id="gNotice" hidden></p>' +
      '<label class="gfield"><span><span data-i18n="guest.user">Usuario</span> *</span>' +
        '<input name="usuario" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" required /></label>' +
      '<label class="gfield"><span><span data-i18n="guest.pass">Contraseña</span> *</span>' +
        '<span class="gfield__pw"><input name="clave" type="password" autocomplete="new-password" required />' +
        '<button type="button" class="gfield__eye" aria-label="Mostrar contraseña" aria-pressed="false">' + EYE_SVG + '<span data-i18n="guest.show">ver</span></button></span></label>' +
      '<p class="gmodal__err" id="gErr" role="alert" hidden></p>' +
      '<button type="submit" class="btn btn--red gmodal__submit"><span data-i18n="guest.enter">Ingresar</span>' +
        '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>' +
      '<p class="gmodal__help"><span data-i18n="guest.help">¿No tienes acceso u olvidaste tu contraseña? Escríbenos a</span> <a href="mailto:informes@fcca.com.pe">informes@fcca.com.pe</a></p>' +
      (protegida ? '<a class="gmodal__back" href="index.html" data-i18n="guest.back">Volver al inicio</a>' : '') +
      // Ayuda SOLO para la demo (se elimina en producción)
      '<p class="gmodal__demo"><b>Demo</b> · <code>invitado</code> / <code>fcca2026</code> (ver, descargar y cargar) · <code>consulta</code> / <code>fcca2026</code> (solo ver)</p>' +
    '</form>';
  document.body.appendChild(modal);

  const form = $('form', modal);
  const inU = $('[name=usuario]', form), inP = $('[name=clave]', form);
  const err = $('#gErr', modal), notice = $('#gNotice', modal);
  const submit = $('.gmodal__submit', form), eye = $('.gfield__eye', form);
  let dest = DEFAULT_DEST, opener = null, lockTimer = null;

  function showErr(msg) {
    err.textContent = msg;
    err.hidden = false;
    form.classList.remove('is-shake'); void form.offsetWidth; form.classList.add('is-shake');
  }

  // Si está bloqueado, deshabilita el botón y muestra la cuenta regresiva
  function refreshLock() {
    clearInterval(lockTimer);
    const tick = () => {
      const ms = lockedFor();
      submit.disabled = ms > 0;
      if (ms > 0) {
        const m = Math.floor(ms / 60000), s = Math.floor((ms % 60000) / 1000);
        showErrStatic('Demasiados intentos fallidos. Vuelve a intentarlo en ' + m + ':' + String(s).padStart(2, '0') + ' min.');
      } else if (err.dataset.lock) { err.hidden = true; delete err.dataset.lock; clearInterval(lockTimer); }
    };
    tick();
    if (lockedFor() > 0) lockTimer = setInterval(tick, 1000);
  }
  function showErrStatic(msg) { err.textContent = msg; err.hidden = false; err.dataset.lock = '1'; }

  function open(href, from, msg) {
    dest = href || DEFAULT_DEST;
    opener = from || document.activeElement;
    form.reset();
    err.hidden = true;
    inP.type = 'password';
    eye.setAttribute('aria-pressed', 'false');
    notice.hidden = !msg;
    notice.textContent = msg || '';
    modal.hidden = false;
    document.body.classList.add('is-locked');
    requestAnimationFrame(() => { modal.classList.add('is-open'); inU.focus(); });
    refreshLock();
  }
  function close() {
    // En una página protegida, cerrar sin sesión vuelve al inicio
    if (protegida && !session()) { location.href = 'index.html'; return; }
    modal.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    setTimeout(() => { modal.hidden = true; }, 300);
    if (opener && opener.focus) opener.focus();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (lockedFor() > 0) return refreshLock();
    if (!inU.value.trim() || !inP.value) return showErr('Completa usuario y contraseña.');

    const g = DEMO.find((x) => x.usuario === inU.value.trim().toLowerCase() && x.clave === inP.value);
    if (!g) {
      // Cuenta el intento fallido; al 5.º se bloquea 15 minutos
      const li = lockInfo();
      li.fails += 1;
      if (li.fails >= MAX_FAILS) { li.until = Date.now() + LOCK_MS; li.fails = 0; }
      st.set('localStorage', LOCK_KEY, li);
      inP.value = '';
      inP.focus();
      if (lockedFor() > 0) return refreshLock();
      const left = MAX_FAILS - li.fails;
      return showErr('Usuario o contraseña incorrectos.' + (left <= 2 ? ' Te quedan ' + left + (left === 1 ? ' intento.' : ' intentos.') : ''));
    }

    // Ingreso correcto
    st.del('localStorage', LOCK_KEY);
    st.set('sessionStorage', KEY, { usuario: g.usuario, nombre: g.nombre, empresa: g.empresa, permisos: g.permisos, proyectos: g.proyectos, last: Date.now() });
    syncUI();
    submit.classList.add('is-ok');
    setTimeout(() => {
      submit.classList.remove('is-ok');
      if (protegida) {
        modal.classList.remove('is-open');
        document.body.classList.remove('is-locked');
        setTimeout(() => { modal.hidden = true; }, 300);
        document.dispatchEvent(new CustomEvent('fcca:guest'));   // la página pinta su contenido
      } else {
        close();
        location.href = dest;
      }
    }, 450);
  });

  eye.addEventListener('click', () => {
    const show = inP.type === 'password';
    inP.type = show ? 'text' : 'password';
    eye.setAttribute('aria-pressed', String(show));
    eye.setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
    inP.focus();
  });
  modal.addEventListener('click', (e) => { if (e.target.closest('[data-g-close]')) close(); });
  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {   // el foco se queda dentro del modal
      const f = $$('input, button, a[href]', form).filter((x) => !x.disabled && x.offsetParent !== null);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Enlaces que requieren sesión ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-guest-link]');
    if (!a || session()) return;
    e.preventDefault();
    e.stopImmediatePropagation();   // evita la cortina de transición mientras se pide el acceso
    // Si viene del menú móvil, primero se cierra el panel
    const drawer = document.getElementById('drawer');
    if (drawer && drawer.classList.contains('is-open')) $('[data-close-drawer]', drawer).click();
    open(a.getAttribute('href'), a);
  }, true);

  /* ---------- Barra de sesión de la Intranet (FC-12 / FC-13) ---------- */
  const PERMS = [['ver', 'Ver'], ['descargar', 'Descargar'], ['cargar', 'Cargar']];
  function renderBar(s) {
    const bar = $('#guestBar');
    if (!bar) return;
    bar.hidden = !s;
    if (!s) return;
    bar.innerHTML =
      '<div class="container guestbar__in">' +
        '<span class="guestbar__who"><i>' + s.nombre.split(' ').map((w) => w[0]).join('').slice(0, 2) + '</i>' +
          '<span><small data-i18n="guest.session">Sesión de invitado</small><b>' + s.nombre + ' · ' + s.empresa + '</b></span></span>' +
        '<span class="guestbar__perms"><small data-i18n="guest.perms">Permisos</small>' +
          PERMS.map(([k, t]) => '<em class="' + (s.permisos[k] ? 'is-on' : 'is-off') + '" title="' + (s.permisos[k] ? 'Permitido' : 'Sin permiso') + '">' + t + '</em>').join('') +
        '</span>' +
        '<button type="button" class="btn btn--outline btn--sm guestbar__out" data-g-logout>' +
          '<svg viewBox="0 0 24 24"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/></svg><span data-i18n="guest.logout">Cerrar sesión</span></button>' +
      '</div>';
  }
  document.addEventListener('click', (e) => { if (e.target.closest('[data-g-logout]')) logout(); });

  function logout(msg) {
    st.del('sessionStorage', KEY);
    syncUI();
    if (protegida) {
      // Se oculta el contenido y se vuelve a pedir el acceso
      document.dispatchEvent(new CustomEvent('fcca:guest-out'));
      open(location.pathname.split('/').pop() + location.search, null, msg);
    }
  }

  /* ---------- Inactividad: 30 minutos ---------- */
  let lastTouch = 0;
  ['click', 'keydown', 'scroll', 'mousemove', 'touchstart'].forEach((ev) =>
    window.addEventListener(ev, () => {
      if (Date.now() - lastTouch > 15000) { lastTouch = Date.now(); touch(); }   // máx. 1 escritura cada 15 s
    }, { passive: true }));
  setInterval(() => {
    const raw = st.get('sessionStorage', KEY);
    if (raw && Date.now() - raw.last > IDLE_MS) logout('Tu sesión se cerró por 30 minutos de inactividad. Vuelve a ingresar.');
  }, 30000);

  /* ---------- Arranque ---------- */
  syncUI();
  if (protegida && !session()) open(location.pathname.split('/').pop() + location.search);

  // API para las páginas de la Intranet
  return {
    get: session,
    can: (perm) => { const s = session(); return !!(s && s.permisos[perm]); },
    // ¿El proyecto privado está asignado al invitado? (si no: "No tienes acceso a este proyecto")
    asignado: (id) => { const s = session(); return !!(s && (s.proyectos || []).includes(id)); },
    open: open,
    logout: logout
  };
})();
