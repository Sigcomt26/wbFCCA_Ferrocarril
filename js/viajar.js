/* =========================================================
   viajar.js → comportamiento exclusivo de Viajar en Tren (FC-03)
   1. Barras de altitud de la tabla de estaciones (V-02)
   2. Mapa ilustrado: paradas, trazo animado y tren en bucle (V-01)
   Ambos leen los datos de la tabla (data-km / data-alt), igual
   que en producción vendrán del mismo mantenedor de estaciones.
   ========================================================= */
(function () {
  'use strict';

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  // Datos de estaciones desde la tabla V-02
  const rows = $$('.st-row[data-km]');
  const stations = rows.map((r) => ({
    row: r,
    km: +r.dataset.km,
    alt: +r.dataset.alt,
    name: r.dataset.name,
    peak: r.dataset.peak === '1'
  }));
  const maxKm = Math.max(...stations.map((s) => s.km));
  const maxAlt = Math.max(...stations.map((s) => s.alt));

  /* -------------------------------------------------------
     1. BARRAS DE ALTITUD (ancho proporcional a la altitud)
     ------------------------------------------------------- */
  stations.forEach((s, i) => {
    const bar = $('.st-bar s', s.row);
    bar.style.setProperty('--w', (s.alt / maxAlt * 100) + '%');
    bar.style.setProperty('--d', (i * 0.08) + 's'); // se llenan en cascada
  });

  /* -------------------------------------------------------
     2. MAPA ILUSTRADO
     ------------------------------------------------------- */
  const map = $('#routeMap');
  const track = $('#mapTrackLive');
  const stopsLayer = $('#mapStops');
  const train = $('#mapTrain');
  if (!map || !track) return;

  /* 2.0 Trazo de la vía generado a partir de las estaciones:
     x según el km y y según la altitud, con un tramo en zigzag
     entre Matucana y Galera (subida a la cordillera). */
  const LEFT = 50, RIGHT = 550, BASE_Y = 400, ALT_SCALE = 300 / 5000;
  const toX = (km) => LEFT + (km / maxKm) * (RIGHT - LEFT);
  const toY = (alt) => BASE_Y - alt * ALT_SCALE;
  const pts = [];
  stations.forEach((s, i) => {
    pts.push([toX(s.km), toY(s.alt)]);
    const next = stations[i + 1];
    // Zigzag: puntos intermedios desplazados a izquierda/derecha antes de Galera
    if (next && next.peak) {
      const a = pts[pts.length - 1], b = [toX(next.km), toY(next.alt)];
      [.25, .5, .75].forEach((f, k) => {
        pts.push([a[0] + (b[0] - a[0]) * f + (k % 2 ? 18 : -18), a[1] + (b[1] - a[1]) * f]);
      });
    }
  });
  // Curva suave que pasa por todos los puntos (Catmull-Rom → Bézier)
  let d = 'M' + pts[0].join(' ');
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, k = .2;
    d += ' C' + (p1[0] + (p2[0] - p0[0]) * k) + ' ' + (p1[1] + (p2[1] - p0[1]) * k) + ' ' +
         (p2[0] - (p3[0] - p1[0]) * k) + ' ' + (p2[1] - (p3[1] - p1[1]) * k) + ' ' + p2.join(' ');
  }
  track.setAttribute('d', d);
  $('#mapTrack').setAttribute('d', d);

  const len = track.getTotalLength();
  // El tren arranca en Lima (inicio de la vía)
  const start = track.getPointAtLength(0);
  train.setAttribute('transform', 'translate(' + start.x + ' ' + start.y + ')');

  // 2.1 Trazo oculto al inicio (se dibuja al entrar en pantalla)
  track.style.strokeDasharray = len;
  track.style.strokeDashoffset = len;

  // 2.2 Una parada por estación, ubicada según su km sobre la vía
  const stopEls = stations.map((s, i) => {
    const p = { x: toX(s.km), y: toY(s.alt) };
    const g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('class', 'map__stop' + (s.peak ? ' is-peak' : ''));
    g.style.transitionDelay = (0.4 + (s.km / maxKm) * 1.6) + 's';
    // Etiquetas alternadas arriba/abajo para que no se monten (Chosica / San Bartolomé)
    const above = i % 2 === 1 || s.peak;
    let tx = p.x, ty = above ? p.y - 26 : p.y + 22, anchor = 'middle';
    // Estaciones muy juntas (Chosica / San Bartolomé): etiquetas a los costados
    const prev = stations[i - 1], next = stations[i + 1];
    if (next && toX(next.km) - p.x < 30) { tx = p.x - 12; ty = p.y + 2; anchor = 'end'; }
    else if (prev && p.x - toX(prev.km) < 30) { tx = p.x + 12; ty = p.y + 2; anchor = 'start'; }
    g.innerHTML =
      '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (s.peak ? 7 : 5.5) + '"></circle>' +
      '<text x="' + tx + '" y="' + ty + '" text-anchor="' + anchor + '">' + s.name + '</text>' +
      '<text class="alt" x="' + tx + '" y="' + (ty + 11) + '" text-anchor="' + anchor + '">' + s.alt.toLocaleString('en-US') + ' m</text>';
    stopsLayer.appendChild(g);

    // Pasar el mouse por la parada resalta la fila de la tabla (y viceversa)
    const on = () => highlight(i);
    g.addEventListener('mouseenter', on);
    s.row.addEventListener('mouseenter', on);
    return g;
  });

  function highlight(i) {
    stopEls.forEach((el, j) => el.classList.toggle('is-active', j === i));
  }

  // 2.3 Tren que recorre la vía ida y vuelta
  let t0 = null;
  const LOOP_MS = 9000;
  function runTrain(now) {
    if (t0 === null) t0 = now;
    // Va de 0 → 1 → 0 (ida y vuelta) con aceleración suave
    const phase = ((now - t0) % LOOP_MS) / LOOP_MS;
    const tri = phase < .5 ? phase * 2 : 2 - phase * 2;
    const eased = tri < .5 ? 2 * tri * tri : 1 - Math.pow(-2 * tri + 2, 2) / 2;
    const p = track.getPointAtLength(len * eased);
    train.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')');
    requestAnimationFrame(runTrain);
  }

  // 2.4 Al entrar en pantalla: se dibuja la vía, aparecen paradas y arranca el tren
  const io = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    map.classList.add('is-drawn');
    track.style.transition = reduceMotion ? 'none' : 'stroke-dashoffset 2.2s cubic-bezier(.65,0,.35,1)';
    track.style.strokeDashoffset = 0;
    // Galera (punto más alto) queda destacada por defecto
    highlight(Math.max(0, stations.findIndex((s) => s.peak)));
    if (!reduceMotion) setTimeout(() => requestAnimationFrame(runTrain), 2200);
    else {
      const p = track.getPointAtLength(len);
      train.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')');
    }
  }, { threshold: .35 });
  io.observe(map);
})();
