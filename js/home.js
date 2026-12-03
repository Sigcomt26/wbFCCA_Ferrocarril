/* =========================================================
   home.js → comportamiento exclusivo de Inicio (FC-01)
   1. Banner principal (slider I-01)
   2. Perfil de altitud con estaciones (I-04 / I-05)
   ========================================================= */
(function () {
  'use strict';

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------------------------------------------
     1. BANNER PRINCIPAL
     - Autoplay cada 7 s (configurable en el gestor).
     - Flechas, barras de progreso, pausa, teclado y gesto
       de deslizar en móvil.
     - Solo se reproduce el video del slide visible.
     ------------------------------------------------------- */
  const hero = $('#hero');
  const SLIDE_MS = 7000;

  function initHero() {
    if (!hero) return;
    const slides = $$('.hero__slide', hero);
    const barsBox = $('#heroBars');
    const current = $('#heroCurrent');
    $('#heroTotal').textContent = String(slides.length).padStart(2, '0');

    let index = 0;
    let timer = null;
    let paused = reduceMotion; // quien reduce movimiento empieza en pausa

    // Crea una barra (botón) por slide
    const bars = slides.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hero__bar';
      b.setAttribute('aria-label', 'Ir al slide ' + (i + 1));
      b.innerHTML = '<i></i>';
      b.style.setProperty('--dur', SLIDE_MS + 'ms');
      b.addEventListener('click', () => go(i));
      barsBox.appendChild(b);
      return b;
    });

    // Reproduce solo el video del slide activo
    function syncVideos() {
      slides.forEach((s, i) => {
        const v = $('video', s);
        if (!v) return;
        if (i === index && !paused) { v.play().catch(() => {}); }
        else if (i !== index) { v.pause(); }
      });
    }

    // Actualiza barras: anteriores llenas, activa animándose
    function syncBars() {
      bars.forEach((b, i) => {
        b.classList.remove('is-active', 'is-done');
        // Reinicia la animación CSS forzando un reflow
        void b.offsetWidth;
        if (i < index) b.classList.add('is-done');
        if (i === index) b.classList.add('is-active');
        b.setAttribute('aria-current', i === index);
      });
    }

    // Cambio de slide con “cortina” de colores de marca:
    // 1) las franjas rojo/dorado/rojo cubren el banner (≈ 0.55 s)
    // 2) debajo se cambia el slide
    // 3) las franjas salen por la derecha y aparece el nuevo contenido
    const WIPE_SWAP = reduceMotion ? 0 : 600; // ms: momento en que la cortina cubre todo
    let busy = false;

    function go(next) {
      next = (next + slides.length) % slides.length;
      if (next === index || busy) return;
      busy = true;
      clearTimeout(timer);

      const prev = slides[index];
      index = next;
      current.textContent = String(index + 1).padStart(2, '0');
      syncBars();

      // Reinicia la animación de la cortina
      hero.classList.remove('is-wiping');
      void hero.offsetWidth;
      hero.classList.add('is-wiping');
      // El texto del slide actual sale antes de que llegue la cortina
      prev.classList.add('is-out');

      setTimeout(() => {
        prev.classList.remove('is-active', 'is-out');
        slides[index].classList.add('is-active');
        syncVideos();
      }, WIPE_SWAP);

      setTimeout(() => {
        hero.classList.remove('is-wiping');
        busy = false;
        schedule();
      }, WIPE_SWAP * 2 + 150);
    }

    // Programa el siguiente cambio
    function schedule() {
      clearTimeout(timer);
      if (!paused) timer = setTimeout(() => go(index + 1), SLIDE_MS);
    }

    // Pausa / reanuda (también pausa el video)
    const pauseBtn = $('#heroPause');
    function setPaused(state) {
      paused = state;
      hero.classList.toggle('is-paused', paused);
      pauseBtn.setAttribute('aria-pressed', paused);
      pauseBtn.setAttribute('aria-label', paused ? 'Reanudar banner' : 'Pausar banner');
      const v = $('video', slides[index]);
      if (v) paused ? v.pause() : v.play().catch(() => {});
      // Al reanudar, la barra activa vuelve a empezar para que coincida con el temporizador
      if (!paused) syncBars();
      schedule();
    }
    pauseBtn.addEventListener('click', () => setPaused(!paused));

    $('#heroPrev').addEventListener('click', () => go(index - 1));
    $('#heroNext').addEventListener('click', () => go(index + 1));

    // Teclado: flechas cuando el foco está dentro del banner
    hero.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') go(index - 1);
      if (e.key === 'ArrowRight') go(index + 1);
    });

    // Gesto de deslizar en móvil
    let x0 = null;
    hero.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
      x0 = null;
    });

    // Si la pestaña no está visible, se detiene el autoplay
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearTimeout(timer);
      else schedule();
    });

    hero.classList.add('is-ready');
    if (paused) hero.classList.add('is-paused');
    syncBars();
    syncVideos();
    schedule();
  }

  /* -------------------------------------------------------
     2. PERFIL DE ALTITUD (I-04 / I-05)
     Lee la lista <ol id="stations"> (km y altitud de cada
     estación) y dibuja la curva, los puntos y las etiquetas.
     Así el gráfico se actualiza solo cuando el gestor cambie
     las estaciones.
     ------------------------------------------------------- */
  const SVG_W = 1200;
  const SVG_H = 340;
  const ALT_MAX = 5000;     // techo del gráfico (m s. n. m.)
  const PAD_X = 30;         // margen lateral dentro del SVG

  function initProfile() {
    const profile = $('#profile');
    const list = $('#stations');
    if (!profile || !list) return;

    // 2.1 Datos desde el HTML
    const stations = $$('li', list).map((li) => ({
      km: +li.dataset.km,
      alt: +li.dataset.alt,
      peak: li.dataset.peak === '1',
      name: $('b', li).textContent,
      note: ($('span', li) || {}).textContent || ''
    }));
    const maxKm = Math.max(...stations.map((s) => s.km));

    // Conversión km/altitud → coordenadas del SVG
    const toX = (km) => PAD_X + (km / maxKm) * (SVG_W - PAD_X * 2);
    const toY = (alt) => SVG_H - (alt / ALT_MAX) * (SVG_H - 20);
    const pts = stations.map((s) => [toX(s.km), toY(s.alt)]);

    // 2.2 Curva suave (Catmull-Rom → Bézier) que pasa por todas las estaciones
    let d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2] || p2;
      const k = 0.18; // tensión: más bajo = curva más recta
      const c1 = [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k];
      const c2 = [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
      d += ' C' + c1.join(' ') + ' ' + c2.join(' ') + ' ' + p2.join(' ');
    }
    $('#profileLine').setAttribute('d', d);
    $('#profileArea').setAttribute('d', d + ' V' + SVG_H + ' H' + pts[0][0] + ' Z');

    // 2.3 Líneas guía cada 1,000 m (las etiquetas van en HTML para no deformarse)
    const grid = $('#profileGrid');
    grid.setAttribute('class', 'profile__grid');
    const pins = $('#profilePins');
    [1000, 2000, 3000, 4000].forEach((alt) => {
      const y = toY(alt);
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', 0); line.setAttribute('x2', SVG_W);
      line.setAttribute('y1', y); line.setAttribute('y2', y);
      grid.appendChild(line);
      const lab = document.createElement('span');
      lab.className = 'ylab num';
      lab.style.top = (y / SVG_H * 100) + '%';
      lab.textContent = alt.toLocaleString('en-US') + ' m';
      pins.appendChild(lab);
    });

    // 2.4 Puntos y etiquetas de cada estación
    const card = { km: $('#pcKm'), name: $('#pcName'), alt: $('#pcAlt') };
    const pinEls = stations.map((s, i) => {
      const leftPct = toX(s.km) / SVG_W * 100;
      const topPct = toY(s.alt) / SVG_H * 100;
      const pin = document.createElement('div');
      pin.className = 'pin' + (s.peak ? ' pin--peak' : '');
      pin.style.left = leftPct + '%';
      pin.style.top = topPct + '%';
      // Aparecen en orden, siguiendo el trazo de la línea
      pin.style.setProperty('--d', (0.3 + leftPct / 100 * 1.8) + 's');
      // Etiquetas alternadas en 2 filas para que no se monten
      pin.dataset.row = i % 2;
      pin.innerHTML =
        '<button type="button" aria-label="' + s.name + ', ' + s.alt.toLocaleString('en-US') + ' metros"></button>' +
        '<span class="pin__label">' + s.name + '<small>' + s.alt.toLocaleString('en-US') + ' m</small></span>';
      pins.appendChild(pin);

      const select = () => {
        pinEls.forEach((p) => p.classList.remove('is-active'));
        pin.classList.add('is-active');
        card.km.textContent = 'km ' + s.km;
        card.name.textContent = s.name + (s.note ? ' – ' + s.note : '');
        card.alt.textContent = s.alt.toLocaleString('en-US') + ' m s. n. m.';
      };
      $('button', pin).addEventListener('click', select);
      $('button', pin).addEventListener('mouseenter', select);
      $('button', pin).addEventListener('focus', select);
      pin._select = select;
      return pin;
    });

    // 2.5 Largo de la línea vertical de cada pin hasta su etiqueta
    function layoutDrops() {
      const h = pins.clientHeight;
      pinEls.forEach((pin) => {
        const top = parseFloat(pin.style.top) / 100 * h;
        const extra = pin.dataset.row === '1' ? 44 : 6;
        pin.style.setProperty('--drop', (h - top + extra) + 'px');
      });
    }
    layoutDrops();
    window.addEventListener('resize', layoutDrops);

    // Estación destacada por defecto: el punto más alto
    const peak = pinEls[stations.findIndex((s) => s.peak)] || pinEls[0];
    peak._select();

    // La lista original se oculta visualmente (queda para lectores de pantalla)
    list.classList.add('is-hidden');

    // 2.6 Dibujo al entrar en pantalla
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      profile.classList.add('is-drawn');
      io.disconnect();
    }, { threshold: .35 });
    io.observe(profile);
  }

  // El perfil y la cinta se preparan de inmediato (quedan listos bajo el loader);
  // el slider arranca cuando termina la pantalla de carga.
  initProfile();
  document.addEventListener('fcca:ready', initHero, { once: true });
})();
