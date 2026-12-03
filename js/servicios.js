/* =========================================================
   servicios.js → Servicios Corporativos (FC-06)
   Dibuja el tren ilustrado de "Lo que transportamos":
   - Locomotora con colores FCCA y humo en la chimenea
   - Un vagón por producto según data-type y data-load
   - Ruedas con rayos que giran (CSS)
   El texto de cada vagón queda en el HTML (traducible ES/EN).
   ========================================================= */
(function () {
  'use strict';

  const train = document.getElementById('freightTrain');
  if (!train) return;

  /* ---------- Piezas comunes ---------- */
  // Rueda con rayos (gira con CSS: .wheel)
  const wheel = (cx) =>
    '<g class="wheel" style="transform-origin:' + cx + 'px 86px">' +
      '<circle cx="' + cx + '" cy="86" r="10" fill="#231a18"/>' +
      '<circle cx="' + cx + '" cy="86" r="6.5" fill="none" stroke="#8a7d78" stroke-width="1.5"/>' +
      '<path d="M' + (cx - 6) + ' 86h12M' + cx + ' 80v12" stroke="#8a7d78" stroke-width="1.5"/>' +
      '<circle cx="' + cx + '" cy="86" r="2" fill="#bdb7ad"/>' +
    '</g>';

  // Chasis + 2 bogies de 2 ruedas
  const chassis = (w) =>
    '<rect x="8" y="70" width="' + (w - 16) + '" height="7" rx="2" fill="#3a2d2a"/>' +
    wheel(34) + wheel(58) + wheel(w - 58) + wheel(w - 34);

  // Aclara/oscurece un color hex (para luces y sombras de la carga)
  function shade(hex, pct) {
    const n = parseInt(hex.slice(1), 16);
    const f = (c) => Math.max(0, Math.min(255, Math.round(c + (pct / 100) * 255)));
    const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /* ---------- Formas de vagón (viewBox 200 × 100) ---------- */
  const SHAPES = {
    // Tolva abierta con montículo de concentrado o carbón
    hopper: (c) =>
      '<path d="M16 34 Q100 2 184 34 Z" fill="' + c + '"/>' +
      '<path d="M40 30 Q100 8 150 26" fill="none" stroke="' + shade(c, 18) + '" stroke-width="3" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M10 32h180l-10 38H20z" fill="#7e1e18"/>' +
      '<path d="M10 32h180" stroke="#5c1511" stroke-width="3"/>' +
      '<path d="M50 34v34M100 34v34M150 34v34" stroke="#5c1511" stroke-width="2" opacity=".6"/>' +
      chassis(200),

    // Plataforma con lingotes / planchas apilados
    bars: (c) => {
      let ingots = '';
      const rows = [[60, 6], [50, 5], [40, 4]]; // [y, cantidad]
      rows.forEach(([y, n], r) => {
        const w = 26, gap = 3, total = n * w + (n - 1) * gap, x0 = 100 - total / 2;
        for (let i = 0; i < n; i++) {
          const x = x0 + i * (w + gap);
          ingots += '<path d="M' + (x + 2) + ' ' + y + 'h' + (w - 4) + 'l2 9H' + x + 'z" fill="' + shade(c, r * 6) + '" stroke="' + shade(c, -20) + '" stroke-width="1"/>';
        }
      });
      return ingots +
        '<rect x="12" y="62" width="176" height="8" rx="2" fill="#7e1e18"/>' +
        '<path d="M14 62V40M186 62V40" stroke="#5c1511" stroke-width="4" stroke-linecap="round"/>' +
        chassis(200);
    },

    // Tanque cilíndrico con rombo de mercancía peligrosa
    tank: (c) =>
      '<rect x="12" y="24" width="176" height="44" rx="22" fill="#e9e4da" stroke="#bdb7ad" stroke-width="2"/>' +
      '<rect x="12" y="40" width="176" height="8" fill="' + c + '"/>' +
      '<rect x="92" y="16" width="16" height="10" rx="2" fill="#bdb7ad"/>' +
      '<path d="M150 30l10 10-10 10-10-10z" fill="#fff" stroke="#231a18" stroke-width="1.5"/>' +
      '<path d="M150 35v6M150 44v1" stroke="#231a18" stroke-width="2" stroke-linecap="round"/>' +
      chassis(200),

    // Tolva cerrada (cemento) con escotillas en el techo
    cement: (c) =>
      '<path d="M14 70V36q0-14 14-14h144q14 0 14 14v34z" fill="' + c + '" stroke="' + shade(c, -18) + '" stroke-width="2"/>' +
      '<rect x="40" y="17" width="22" height="6" rx="2" fill="' + shade(c, -25) + '"/>' +
      '<rect x="89" y="17" width="22" height="6" rx="2" fill="' + shade(c, -25) + '"/>' +
      '<rect x="138" y="17" width="22" height="6" rx="2" fill="' + shade(c, -25) + '"/>' +
      '<path d="M66 26v42M134 26v42" stroke="' + shade(c, -15) + '" stroke-width="2"/>' +
      chassis(200),

    // Locomotora diésel con colores FCCA (viewBox 240 × 100).
    // Mira hacia la IZQUIERDA porque el tren avanza en esa dirección.
    loco: () =>
      // Humo: 3 bocanadas que suben en bucle
      '<g class="smoke"><circle cx="182" cy="8" r="6"/><circle cx="182" cy="8" r="6"/><circle cx="182" cy="8" r="6"/></g>' +
      '<rect x="176" y="10" width="12" height="10" rx="2" fill="#5b4f4b"/>' +
      // Carrocería plateada (frente redondeado a la izquierda)
      '<path d="M230 70V30q0-10-10-10H70v-8H26q-14 0-16 20v38z" fill="#d7dade" stroke="#a9aeb4" stroke-width="2"/>' +
      // Banda roja + franja dorada (librea FCCA)
      '<path d="M0 46h230v14H0z" fill="#bb2d24"/>' +
      '<path d="M0 60h230v4H0z" fill="#f4c400"/>' +
      // Cabina y ventanas
      '<path d="M58 24H22q-8 0-10 12h46z" fill="#2b2624"/>' +
      // Rejillas del motor
      '<path d="M200 28v14M190 28v14M180 28v14M170 28v14M160 28v14" stroke="#a9aeb4" stroke-width="2"/>' +
      '<text x="118" y="41" text-anchor="middle" font-family="Sora, sans-serif" font-weight="800" font-size="15" fill="#bb2d24" letter-spacing="1">FCCA</text>' +
      // Faro delantero
      '<circle cx="5" cy="40" r="3" fill="#ffe27a"/>' +
      '<rect x="6" y="70" width="226" height="7" rx="2" fill="#3a2d2a"/>' +
      wheel(36) + wheel(62) + wheel(178) + wheel(204)
  };

  /* ---------- Dibuja cada vagón ---------- */
  Array.from(train.children).forEach((li, i) => {
    const type = li.dataset.type;
    const draw = SHAPES[type];
    if (!draw) return;
    const w = type === 'loco' ? 240 : 200;
    const svg = '<svg class="freight__svg" viewBox="0 0 ' + w + ' 100" aria-hidden="true">' + draw(li.dataset.load || '#999') + '</svg>';
    li.insertAdjacentHTML('afterbegin', svg);
    // Balanceo desfasado: cada vagón rebota en un momento distinto
    li.style.setProperty('--bob', (i * 0.17).toFixed(2) + 's');
  });
})();
