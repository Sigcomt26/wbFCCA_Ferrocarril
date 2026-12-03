/* =========================================================
   main.js → comportamiento GLOBAL (todas las páginas)
   1. Utilidades             2. Pantalla de carga
   3. Cabecera, avance y ↑   4. Menú móvil
   5. Animaciones al scroll  6. Contadores
   7. WhatsApp flotante      8. Aviso emergente
   9. Idioma ES | EN        10. Modo revisión de bloques
  11. Cinta de aliados
   Al terminar la carga se emite el evento "fcca:ready"
   para que cada página (home.js, etc.) inicie lo suyo.
   ========================================================= */
(function () {
  'use strict';

  /* -------------------------------------------------------
     1. UTILIDADES
     ------------------------------------------------------- */
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // sessionStorage/localStorage pueden fallar (modo privado, iframes): se envuelven en try/catch
  const store = {
    get(type, key) { try { return window[type].getItem(key); } catch (e) { return null; } },
    set(type, key, val) { try { window[type].setItem(key, val); } catch (e) { /* sin almacenamiento */ } }
  };

  // Formatea números con separador de miles (4781 → 4,781)
  const fmt = (n) => n.toLocaleString('en-US');

  /* -------------------------------------------------------
     2. PANTALLA DE CARGA
     - 1ª visita de la sesión: animación completa (~2.4 s).
     - Siguientes páginas: versión corta (~0.6 s).
     ------------------------------------------------------- */
  const loader = $('#loader');

  // Estaciones que se muestran mientras sube la altitud
  const LOADER_STOPS = [
    { alt: 150, name: 'Lima' },
    { alt: 860, name: 'Chosica' },
    { alt: 2390, name: 'Matucana' },
    { alt: 3800, name: 'Ticlio' },
    { alt: 4781, name: 'Galera' }
  ];

  const root = document.documentElement;

  function runLoader() {
    // Visitas siguientes de la sesión: no hay pantalla de carga
    if (!loader || root.classList.contains('is-return')) {
      // Si venimos con la cortina cerrada, se retira tras un instante
      if (root.classList.contains('is-wipe-in')) {
        // Doble rAF: asegura que el navegador pinte la cortina cerrada antes de animarla
        requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('wipe-out')));
        setTimeout(() => root.classList.remove('is-wipe-in', 'wipe-out'), 800);
      }
      return finishLoader();
    }

    // Primera visita de la sesión: animación completa
    store.set('sessionStorage', 'fcca-loaded', '1');
    const duration = reduceMotion ? 200 : 2400;

    const line = $('#loaderLine');
    const dot = $('#loaderDot');
    const altEl = $('#loaderAlt');
    const pctEl = $('#loaderPct');
    const stEl = $('#loaderStation');
    const len = line.getTotalLength();

    // La línea se “dibuja” con stroke-dashoffset
    line.style.strokeDasharray = len;
    line.style.strokeDashoffset = len;

    const start = performance.now();

    function frame(now) {
      // t: progreso 0→1 con aceleración suave (easeInOutCubic)
      const raw = Math.min((now - start) / duration, 1);
      const t = raw < .5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;

      line.style.strokeDashoffset = len * (1 - t);
      const p = line.getPointAtLength(len * t);
      dot.setAttribute('cx', p.x);
      dot.setAttribute('cy', p.y);

      const alt = Math.round(150 + (4781 - 150) * t);
      altEl.textContent = fmt(alt);
      pctEl.textContent = Math.round(t * 100);
      // Nombre de la última estación superada
      const stop = LOADER_STOPS.filter((s) => alt >= s.alt).pop();
      if (stop) stEl.textContent = stop.name;

      if (raw < 1) requestAnimationFrame(frame);
      else setTimeout(finishLoader, 350);
    }
    requestAnimationFrame(frame);
  }

  function finishLoader() {
    document.body.classList.remove('is-loading');
    if (loader && !root.classList.contains('is-return')) {
      loader.classList.add('is-done');
      setTimeout(() => loader.classList.add('is-gone'), 1100);
    }
    // Aviso a los scripts de cada página
    document.dispatchEvent(new CustomEvent('fcca:ready'));
  }

  /* -------------------------------------------------------
     3. CABECERA Y MENÚ PRINCIPAL
     ------------------------------------------------------- */
  const header = $('#siteHeader');
  const navProgress = $('#navProgress');
  const toTop = $('#toTop');
  const toTopRing = $('#toTopRing');
  // Perímetro del anillo (r = 21) para dibujar el avance con stroke-dashoffset
  const RING = 2 * Math.PI * 21;
  if (toTopRing) { toTopRing.style.strokeDasharray = RING; toTopRing.style.strokeDashoffset = RING; }

  function onScroll() {
    const y = window.scrollY;
    // El menú nunca se oculta: al bajar 40px pasa a efecto vidrio y nos acompaña
    header.classList.toggle('is-scrolled', y > 40);

    // Avance de lectura de 0 a 1
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(y / max, 1) : 0;
    if (navProgress) navProgress.style.setProperty('--p', p);
    if (toTopRing) toTopRing.style.strokeDashoffset = RING * (1 - p);
    // La flecha aparece pasado el primer pantallazo
    if (toTop) toTop.classList.toggle('is-visible', y > window.innerHeight * .8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // Volver arriba con desplazamiento suave (instantáneo si se reduce el movimiento)
  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  // Marca la opción activa según data-page del <body>
  const page = document.body.dataset.page;
  $$('[data-nav="' + page + '"]').forEach((a) => {
    a.classList.add('is-active');
    a.setAttribute('aria-current', 'page');
  });

  // Pestañas de Proyectos (móvil): desplaza la fila hasta la opción actual
  const tab = $('.pubnav a.is-active');
  if (tab) { const row = tab.parentElement; row.scrollLeft = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2; }

  // Submenú “Nuestros Coches”: hover en escritorio + clic/teclado/táctil
  $$('.has-sub').forEach((li) => {
    const btn = $('.sub-toggle', li);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !li.classList.contains('is-open');
      li.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open);
    });
  });
  // Cierra el submenú al hacer clic fuera o con Escape
  function closeSubmenus() {
    $$('.has-sub.is-open').forEach((li) => {
      li.classList.remove('is-open');
      $('.sub-toggle', li).setAttribute('aria-expanded', 'false');
    });
  }
  document.addEventListener('click', closeSubmenus);

  /* -------------------------------------------------------
     4. MENÚ MÓVIL
     ------------------------------------------------------- */
  const drawer = $('#drawer');
  const burger = $('#burger');

  function setDrawer(open) {
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', !open);
    burger.setAttribute('aria-expanded', open);
    document.body.classList.toggle('is-locked', open);
    if (open) $('.drawer__close', drawer).focus();
    else burger.focus();
  }
  if (drawer && burger) {
    burger.addEventListener('click', () => setDrawer(true));
    $$('[data-close-drawer]', drawer).forEach((el) => el.addEventListener('click', () => setDrawer(false)));
    // Acordeón del submenú
    $$('.drawer__has-sub > button', drawer).forEach((btn) => {
      btn.addEventListener('click', () => {
        const li = btn.parentElement;
        const open = !li.classList.contains('is-open');
        li.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', open);
      });
    });
  }

  // Escape cierra cualquier capa abierta
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    closeSubmenus();
    if (drawer && drawer.classList.contains('is-open')) setDrawer(false);
    if (popup && popup.classList.contains('is-open')) closePopup();
  });

  /* -------------------------------------------------------
     5. ANIMACIONES DE ENTRADA AL HACER SCROLL
     ------------------------------------------------------- */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      revealIO.unobserve(entry.target);
    });
  }, { threshold: .15, rootMargin: '0px 0px -40px 0px' });

  function startReveals() { $$('.reveal').forEach((el) => revealIO.observe(el)); }

  /* -------------------------------------------------------
     6. CONTADORES (data-count="4781")
     ------------------------------------------------------- */
  function animateCount(el) {
    const target = parseInt(el.dataset.count, 10);
    const sep = el.dataset.sep === '1';
    const dur = reduceMotion ? 1 : 1600;
    const t0 = performance.now();
    function step(now) {
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4); // easeOutQuart
      const val = Math.round(target * eased);
      el.textContent = sep ? fmt(val) : val;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCount(entry.target);
      countIO.unobserve(entry.target);
    });
  }, { threshold: .6 });

  function startCounters() { $$('[data-count]').forEach((el) => countIO.observe(el)); }

  /* -------------------------------------------------------
     7. WHATSAPP FLOTANTE (aparece tras la carga)
     ------------------------------------------------------- */
  const wa = $('#waBtn');

  /* -------------------------------------------------------
     8. AVISO EMERGENTE (FC-01b)
     - Solo si la fecha actual está entre data-start y data-end.
     - Una vez por sesión.
     ------------------------------------------------------- */
  const popup = $('#popup');
  let popupReturnFocus = null;

  function openPopup() {
    popupReturnFocus = document.activeElement;
    popup.classList.add('is-open');
    document.body.classList.add('is-locked');
    $('.popup__x', popup).focus();
    store.set('sessionStorage', 'fcca-popup-seen', '1');
  }
  function closePopup() {
    popup.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    if (popupReturnFocus) popupReturnFocus.focus();
  }
  function maybeShowPopup() {
    if (!popup) return;
    $$('[data-close-popup]', popup).forEach((el) => el.addEventListener('click', closePopup));

    // ?aviso=1 fuerza el aviso (útil para la presentación)
    const force = new URLSearchParams(location.search).get('aviso') === '1';
    const today = new Date().toISOString().slice(0, 10);
    const inRange = today >= (popup.dataset.start || '0000') && today <= (popup.dataset.end || '9999');
    const seen = store.get('sessionStorage', 'fcca-popup-seen');

    if (force || (inRange && !seen)) setTimeout(openPopup, 1400);
  }

  /* -------------------------------------------------------
     9. IDIOMA ES | EN (preferencia recordada en el navegador)
     ------------------------------------------------------- */
  if (window.FCCA_I18N) {
    window.FCCA_I18N.init();
    const saved = store.get('localStorage', 'fcca-lang') || 'es';
    if (saved !== 'es') window.FCCA_I18N.apply(saved);
    $$('[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.FCCA_I18N.apply(btn.dataset.lang);
        store.set('localStorage', 'fcca-lang', btn.dataset.lang);
      });
    });
  }

  /* -------------------------------------------------------
     10. MODO REVISIÓN: ?bloques=1 muestra la etiqueta de cada
     bloque editable del gestor (I-01, I-02…)
     ------------------------------------------------------- */
  if (new URLSearchParams(location.search).get('bloques') === '1') {
    document.body.classList.add('show-blocks');
  }

  /* -------------------------------------------------------
     11. CINTA DE ALIADOS (Inicio I-08 / Nosotros N-05):
     duplica los logos para el desplazamiento infinito
     ------------------------------------------------------- */
  const partners = $('#partnersTrack');
  if (partners) {
    $$('li', partners).forEach((li) => {
      const clone = li.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      partners.appendChild(clone);
    });
  }

  /* -------------------------------------------------------
     12. CABECERA INTERNA (.page-hero)
     - Título palabra por palabra (data-split)
     - Parallax del fondo y desvanecido del texto al hacer scroll
     ------------------------------------------------------- */
  function splitWords(el) {
    let i = 0;
    // Recorre los nodos para respetar <em> (palabras en dorado)
    const walk = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span');
            w.className = 'w';
            w.innerHTML = '<i style="--i:' + (i++) + '"></i>';
            w.firstChild.textContent = part;
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  }
  $$('[data-split]').forEach(splitWords);

  const pageHero = $('.page-hero');
  if (pageHero && !reduceMotion) {
    const onHeroScroll = () => {
      const h = pageHero.offsetHeight;
      const y = Math.min(window.scrollY, h);
      pageHero.style.setProperty('--py', (y * .35) + 'px');
      pageHero.style.setProperty('--fade', (1 - y / h * 1.2).toFixed(3));
    };
    window.addEventListener('scroll', onHeroScroll, { passive: true });
    onHeroScroll();
  }

  /* -------------------------------------------------------
     13. TRANSICIÓN ENTRE PÁGINAS
     Al hacer clic en un enlace interno (.html) la cortina cubre
     la pantalla y luego se navega; la página nueva la retira.
     ------------------------------------------------------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || reduceMotion) return;
    const href = a.getAttribute('href');
    // Solo páginas del sitio: sin target, sin tecla Ctrl/Cmd, sin anclas (#), mailto, tel, wa.me
    if (a.target || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    if (!/\.html(#.*)?$/.test(href) || /^(https?:|mailto:|tel:)/.test(href)) return;
    e.preventDefault();
    store.set('sessionStorage', 'fcca-wipe', '1');
    root.classList.add('wipe-cover');
    setTimeout(() => { window.location.href = href; }, 480);
  });
  // Al volver con el botón “Atrás” (página en caché) se quita la cortina
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) root.classList.remove('wipe-cover', 'is-wipe-in', 'wipe-out');
  });

  // Año del copyright
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* -------------------------------------------------------
     ARRANQUE
     ------------------------------------------------------- */
  document.addEventListener('fcca:ready', () => {
    // Activa las animaciones de entrada de la cabecera interna (.page-hero)
    document.body.classList.add('is-ready-page');
    startReveals();
    startCounters();
    if (wa) setTimeout(() => wa.classList.add('is-visible'), 600);
    maybeShowPopup();
  });

  // Espera a que carguen fuentes e imágenes principales antes de terminar el loader
  if (document.readyState === 'complete') runLoader();
  else window.addEventListener('load', runLoader);
})();
