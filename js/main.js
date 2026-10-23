/* =========================================================
   FCCA · Ferrocarril Central Andino — interacciones
   Cada bloque está comentado paso a paso.
   ========================================================= */
(() => {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Siempre empezar arriba: si el navegador restaura el scroll al recargar, las cards
  // quedarían a la vista y su animación se gastaría detrás de la pantalla de carga.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  /* ---------------------------------------------------------
     1. PANTALLA DE CARGA
     - Simula el avance 0→100 (suave) y lo sincroniza con:
       · el % en pantalla
       · la altitud (0 → 4,781 msnm)
       · la posición del tren sobre la vía
     - Espera a que la página termine de cargar (window.load).
     --------------------------------------------------------- */
  const loader    = $('#loader');
  const elPct     = $('#loaderPct');
  const elAlt     = $('#loaderAlt');
  const train     = $('#loaderTrain');
  const progress  = $('#trackProgress');
  const MAX_ALT   = 4781;
  const TRACK_LEN = 600;
  const MIN_TIME  = reduceMotion ? 300 : 3200;   // duración mínima en ms

  let pageLoaded = false;
  window.addEventListener('load', () => (pageLoaded = true));

  const easeInOut = t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  const startTime = performance.now();
  function tickLoader(now) {
    const t = Math.min((now - startTime) / MIN_TIME, 1);
    // Si la página aún no carga, nos quedamos en 96% para no mentir
    const p = pageLoaded ? easeInOut(t) : Math.min(easeInOut(t), .96);

    elPct.textContent = Math.round(p * 100);
    elAlt.textContent = Math.round(p * MAX_ALT).toLocaleString('en-US');
    train.setAttribute('transform', `translate(${p * (TRACK_LEN - 20) + 60} 0)`);
    progress.style.strokeDashoffset = TRACK_LEN - p * TRACK_LEN;

    if (p >= 1) return finishLoader();
    requestAnimationFrame(tickLoader);
  }
  requestAnimationFrame(tickLoader);

  // Carrusel del hero: 2 slides con video; avanza al terminar cada video
  const slides   = $$('.hero__slide');
  const dots     = $$('.hero__dot');
  const heroVideos = slides.map(s => s.querySelector('video')).filter(Boolean);
  let current = 0;
  let slideTimer = null;
  let userPaused = false;
  const FALLBACK_MS = 15000; // por si el video no carga o no dispara 'ended'

  if (reduceMotion) heroVideos.forEach(v => { v.removeAttribute('autoplay'); v.pause(); });

  function scheduleFallback() {
    clearTimeout(slideTimer);
    if (!userPaused && !reduceMotion) slideTimer = setTimeout(() => goTo(current + 1), FALLBACK_MS);
  }

  function goTo(index) {
    if (!slides.length) return;
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === current;
      slide.classList.toggle('is-active', active);
      const v = slide.querySelector('video');
      if (!v) return;
      if (active) {
        v.currentTime = 0;
        if (!userPaused && !reduceMotion) v.play().catch(() => {});
      } else {
        v.pause();
      }
    });
    dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
    scheduleFallback();
    syncToggle();
  }

  heroVideos.forEach(v => {
    v.loop = false; // necesario para que dispare 'ended'
    v.removeAttribute('loop');
    v.addEventListener('ended', () => { if (v.closest('.hero__slide').classList.contains('is-active')) goTo(current + 1); });
    ['play', 'pause'].forEach(ev => v.addEventListener(ev, () => syncToggle()));
  });

  $('#heroNext')?.addEventListener('click', e => { e.preventDefault(); goTo(current + 1); });
  $('#heroPrev')?.addEventListener('click', e => { e.preventDefault(); goTo(current - 1); });
  dots.forEach((d, i) => d.addEventListener('click', () => goTo(i)));

  // Botón pausa/reproducir (afecta al video del slide activo)
  const vToggle = $('#videoToggle');
  function syncToggle() {
    if (!vToggle) return;
    const v = heroVideos[current];
    const paused = !v || v.paused;
    vToggle.classList.toggle('is-paused', paused);
    vToggle.setAttribute('aria-label', paused ? 'Reproducir video' : 'Pausar video');
  }
  if (vToggle) {
    vToggle.addEventListener('click', () => {
      const v = heroVideos[current];
      if (!v) return;
      userPaused = !v.paused;
      if (v.paused) { v.play().catch(() => {}); scheduleFallback(); }
      else { v.pause(); clearTimeout(slideTimer); }
    });
    syncToggle();
  }

  function finishLoader() {
    if (!reduceMotion) { 
      goTo(0); 
    }
    loader.classList.add('is-done');                 // abre los paneles
    document.body.classList.remove('is-loading');    // libera el scroll
    setTimeout(() => { document.body.classList.add('is-ready'); startReveals(); }, 350); // dispara el hero
    setTimeout(() => loader.classList.add('is-gone'), 1700);
  }


  /* ---------------------------------------------------------
     2. TÍTULO PALABRA POR PALABRA (data-split)
     Envuelve cada palabra en <span> para animarla al entrar.
     --------------------------------------------------------- */
  $$('[data-split]').forEach(el => {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part.trim()) return frag.append(part);
            const w = document.createElement('span');
            w.className = 'word';
            w.innerHTML = `<span style="--i:${i++}">${part}</span>`;
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          walk(n);
        }
      });
    };
    walk(el);
  });

  /* ---------------------------------------------------------
     3. REVEAL AL HACER SCROLL (IntersectionObserver)
     --------------------------------------------------------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      if (e.target.classList.contains('hero__stats') || e.target.querySelector?.('[data-count]')) runCounters(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: .15, rootMargin: '0px 0px -6% 0px' });
  // Los reveals se observan solo cuando termina la carga (startReveals): así ninguna
  // animación ocurre "por detrás" del loader.
  function startReveals() { $$('.reveal:not(.is-in)').forEach(el => io.observe(el)); }

  /* ---------------------------------------------------------
     4. CONTADORES ANIMADOS (data-count)
     --------------------------------------------------------- */
  function runCounters(scope) {
    $$('[data-count]', scope).forEach(el => {
      if (el.dataset.done) return;
      el.dataset.done = '1';
      const end = +el.dataset.count;
      const sep = el.dataset.sep === ',';
      const dur = 1800;
      const t0 = performance.now();
      const step = now => {
        const p = Math.min((now - t0) / dur, 1);
        const v = Math.round(end * (1 - Math.pow(1 - p, 4)));   // ease-out
        el.textContent = sep ? v.toLocaleString('en-US') : v;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /* ---------------------------------------------------------
     5. NAVEGACIÓN: fondo al hacer scroll, enlace activo, menú móvil
     --------------------------------------------------------- */
  const nav = $('#nav');
  const links = $$('.nav__links a:not(.btn)');
  const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);

  function onScroll() {
    nav.classList.toggle('is-scrolled', window.scrollY > 40);

    // enlace activo según la sección visible
    const y = window.scrollY + window.innerHeight * .35;
    let current = sections[0];
    sections.forEach(s => { if (s.offsetTop <= y) current = s; });
    links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + current.id));

    // parallax suave en el fondo del hero
    if (!reduceMotion) {
      $$('[data-parallax]').forEach(el => {
        const speed = +el.dataset.parallax;
        if (window.scrollY < window.innerHeight * 1.2) el.style.transform = `translate3d(0, ${window.scrollY * speed}px, 0)`;
      });
      // parallax de la imagen de "Nosotros"
      const img = $('[data-parallax-img]');
      if (img) {
        const r = img.parentElement.getBoundingClientRect();
        const prog = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        img.style.transform = `translate3d(0, ${prog * -40 - 20}px, 0)`;
      }
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const toggle = $('#navToggle');
  const menu = $('#navLinks');
  const setMenu = open => {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ---------------------------------------------------------
     6. PERFIL DE ALTITUD: la línea se "dibuja" al entrar en pantalla
     --------------------------------------------------------- */
  const line = $('#profileLine');
  const profile = $('.profile');
  if (line) {
    const len = line.getTotalLength();
    line.style.strokeDasharray = len;
    line.style.strokeDashoffset = len;
    new IntersectionObserver((entries, obs) => {
      if (!entries[0].isIntersecting) return;
      profile.classList.add('is-in');
      line.style.transition = 'stroke-dashoffset 2.6s cubic-bezier(.22,1,.36,1)';
      line.style.strokeDashoffset = 0;
      obs.disconnect();
    }, { threshold: .4 }).observe(profile);
  }

  /* ---------------------------------------------------------
     7. COCHES: genera las ventanas del SVG según el tipo
     (clásico = ventanas pequeñas · turístico = ventanales)
     --------------------------------------------------------- */
  const NS = 'http://www.w3.org/2000/svg';
  $$('.coach-svg').forEach(svg => {
    const type = svg.dataset.windows;
    const tourist = type.startsWith('tourist');
    const g = document.createElementNS(NS, 'g');
    const count = tourist ? 6 : 9;
    const w = tourist ? 56 : 32;
    const h = tourist ? 34 : 26;
    const gap = (480 - count * w) / (count - 1);
    for (let i = 0; i < count; i++) {
      const r = document.createElementNS(NS, 'rect');
      r.setAttribute('x', 20 + i * (w + gap));
      r.setAttribute('y', 26);
      r.setAttribute('width', w);
      r.setAttribute('height', h);
      r.setAttribute('rx', tourist ? 8 : 5);
      r.setAttribute('fill', '#24323d');
      g.append(r);
      // reflejo diagonal en cada ventana
      const s = document.createElementNS(NS, 'path');
      s.setAttribute('d', `M${20 + i * (w + gap) + 6} ${26 + h - 4} l10 -${h - 10} h8 l-10 ${h - 10} z`);
      s.setAttribute('fill', 'rgba(255,255,255,.18)');
      g.append(s);
    }
    svg.append(g);
  });

  /* ---------------------------------------------------------
     8. PESTAÑAS de coches con "píldora" deslizante
     --------------------------------------------------------- */
  const tabs = $$('.tab');
  const pill = $('#tabsPill');
  function movePill(tab) {
    pill.style.left = tab.offsetLeft + 'px';
    pill.style.width = tab.offsetWidth + 'px';
  }
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(t => { t.classList.toggle('is-active', t === tab); t.setAttribute('aria-selected', t === tab); });
    $$('.panel').forEach(p => p.classList.toggle('is-active', p.id === 'panel-' + tab.dataset.tab));
    movePill(tab);
    requestAnimationFrame(() => { fitStrokes(); animateCoachCards(); });
  }));
  movePill($('.tab.is-active'));
  window.addEventListener('resize', () => movePill($('.tab.is-active')));
  document.fonts?.ready.then(() => movePill($('.tab.is-active')));

  /* ---------------------------------------------------------
     9. EFECTO TILT 3D en las tarjetas de coches (solo mouse)
     --------------------------------------------------------- */
  if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
    $$('.tilt').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => (card.style.transform = ''));
    });
  }

  /* ---------------------------------------------------------
     10. CARDS: borde SVG que se dibuja (se ajusta al tamaño real)
         + entrada con rebote de las cards de coches al abrir una pestaña
     --------------------------------------------------------- */
  /* Forma de la card: esquinas asimétricas (grande arriba-izquierda y abajo-derecha,
     casi recta en las otras dos). El borde SVG sigue exactamente esa forma. */
  function cardPath(w, h, tl, tr, br, bl) {
    const o = 1.25, x0 = o, y0 = o, x1 = w - o, y1 = h - o;
    return `M${x0 + tl} ${y0} H${x1 - tr} A${tr} ${tr} 0 0 1 ${x1} ${y0 + tr} V${y1 - br} A${br} ${br} 0 0 1 ${x1 - br} ${y1} ` +
           `H${x0 + bl} A${bl} ${bl} 0 0 1 ${x0} ${y1 - bl} V${y0 + tl} A${tl} ${tl} 0 0 1 ${x0 + tl} ${y0} Z`;
  }
  function fitStrokes() {
    $$('.qcard, .coach-card[data-stroke]').forEach(card => {
      const path = $('.qcard__stroke path', card);
      const w = card.offsetWidth, h = card.offsetHeight;
      if (!path || !w) return;               // oculta (otra pestaña): se ajusta al mostrarse
      const big = card.classList.contains('qcard');
      path.setAttribute('d', big ? cardPath(w, h, 46, 8, 54, 8) : cardPath(w, h, 40, 8, 48, 8));
    });
  }
  function animateCoachCards() {
    $$('.panel.is-active .coach-card').forEach((c, i) => {
      c.classList.remove('reveal-card'); void c.offsetWidth;   // reinicia la animación
      c.style.setProperty('--d', i * 0.12 + 's'); c.style.animationDelay = i * 0.12 + 's';
      c.classList.add('reveal-card');
    });
  }
  fitStrokes();
  addEventListener('resize', fitStrokes);
  document.fonts?.ready.then(fitStrokes);

  /* ---------------------------------------------------------
     11. CINTA DE RUTA: desplazamiento continuo con rAF.
         La velocidad sube y el sentido cambia según el scroll del usuario.
     --------------------------------------------------------- */
  (function marquee() {
    const wrap = $('.marquee'), track = $('#marqueeTrack');
    if (!wrap || !track || reduceMotion) return;     // sin movimiento si el usuario lo reduce
    wrap.classList.add('is-js');                     // desactiva el respaldo CSS
    const half = () => track.scrollWidth / 2;        // ancho de un grupo (hay dos idénticos)
    let x = 0, dir = -1, boost = 0, lastY = scrollY, last = performance.now(), visible = true;
    const BASE = 55;                                 // px por segundo en reposo

    addEventListener('scroll', () => {
      const dy = scrollY - lastY; lastY = scrollY;
      if (Math.abs(dy) > 1) { dir = dy > 0 ? -1 : 1; boost = Math.min(boost + Math.abs(dy) * 0.9, 900); }
    }, { passive: true });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(wrap);   // pausa fuera de pantalla
    let hover = false;
    wrap.addEventListener('mouseenter', () => hover = true);
    wrap.addEventListener('mouseleave', () => hover = false);

    (function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      if (visible) {
        boost *= Math.pow(0.04, dt);                 // el impulso se disipa suavemente
        const speed = (hover ? BASE * 0.25 : BASE) + boost;
        x += dir * speed * dt;
        const w = half();
        if (w) { if (x <= -w) x += w; if (x > 0) x -= w; }   // bucle sin saltos
        track.style.transform = `translate3d(${x}px,0,0)`;
      }
      requestAnimationFrame(frame);
    })(last);
  })();
})();
