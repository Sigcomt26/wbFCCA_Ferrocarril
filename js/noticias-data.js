/* =========================================================
   noticias-data.js → datos de las noticias (simulan el gestor A-12 / A-13)
   Solo se listan las noticias con estado "publicada".
   - slug: URL amigable (en Angular: /noticias/:slug)
   - featured: true = puede salir como "Destacada" (se usa la más reciente)
   - body: texto enriquecido (párrafos, negritas, citas, imágenes)
   Las fechas y textos marcados como referenciales deben validarse.
   ========================================================= */
window.FCCA_NEWS = [
  {
    slug: 'comunicado-programacion-tren-turistico-2026',
    title: 'Comunicado: programación del Tren Turístico 2026',
    date: '2026-05-15', // fecha referencial
    cat: 'Comunicados',
    img: 'assets/galeria/clasicos/2.png',
    featured: true,
    summary: 'La programación de viajes del Tren Turístico 2026 queda suspendida por factores climáticos en la ruta. Los viajes se reanudarán cuando las condiciones lo permitan.',
    body:
      '<p>Ferrocarril Central Andino S.A. informa a la opinión pública y a nuestros pasajeros que la <strong>programación de viajes del Tren Turístico 2026</strong> queda cancelada debido a factores climáticos en la ruta y a trabajos no autorizados ajenos a nuestra operación.</p>' +
      '<p>La seguridad de nuestros pasajeros y tripulación es nuestra prioridad. Los viajes se reanudarán cuando el clima lo permita, y la nueva programación se comunicará únicamente por nuestros <strong>canales oficiales</strong>.</p>' +
      '<blockquote>Agradecemos la comprensión de nuestros pasajeros y aliados turísticos.</blockquote>' +
      '<p>Para consultas sobre pasajes adquiridos, puedes escribirnos a <a href="mailto:informes@fcca.com.pe">informes@fcca.com.pe</a> o por WhatsApp al +51 989 016 789.</p>'
  },
  {
    slug: 'estudios-de-tunel-trasandino-culminaran-en-2021',
    title: 'Estudios de túnel trasandino del Ferrocarril Central culminarán en 2021',
    date: '2021-02-20',
    cat: 'FCCA',
    img: 'assets/locomotora-fcca.jpg',
    summary: 'Los estudios del túnel trasandino vinculado a la línea del Ferrocarril Central concluirían durante 2021.',
    body:
      '<p>Los estudios para el <strong>túnel trasandino</strong> vinculado a la línea del Ferrocarril Central concluirían durante 2021.</p>' +
      '<p><em>Texto referencial del diseño: el contenido completo se carga desde el gestor de noticias (A-13) con párrafos, negritas, cursivas, enlaces e imágenes intercaladas.</em></p>'
  },
  {
    slug: 'mtc-dialoga-con-ferrocarril-central-ingreso-puerto-callao',
    title: 'MTC dialoga con Ferrocarril Central su ingreso a puerto del Callao',
    date: '2021-02-20',
    cat: 'FCCA',
    img: 'assets/hero-poster.jpg',
    summary: 'El Ministerio de Transportes y Comunicaciones dialoga con FCCA sobre el ingreso del ferrocarril al puerto del Callao.',
    body:
      '<p>El <strong>Ministerio de Transportes y Comunicaciones (MTC)</strong> dialoga con Ferrocarril Central Andino sobre el ingreso del ferrocarril al puerto del Callao.</p>' +
      '<p><em>Texto referencial del diseño: el contenido completo se carga desde el gestor de noticias (A-13).</em></p>'
  },
  {
    slug: 'tren-turistico-anuncia-salida-a-huancayo-feriado-largo',
    title: 'Tren turístico anuncia su salida a Huancayo en feriado largo',
    date: '2021-02-20',
    cat: 'Turismo',
    img: 'assets/coche-turistico-2.jpg',
    summary: 'El tren turístico de FCCA anuncia su salida hacia Huancayo durante el feriado largo.',
    body:
      '<p>El tren turístico de FCCA anuncia su salida hacia <strong>Huancayo</strong> durante el feriado largo.</p>' +
      '<p><em>Texto referencial del diseño: el contenido completo se carga desde el gestor de noticias (A-13).</em></p>'
  },
  /* ---- Notas de ejemplo con información del propio sitio (fechas referenciales) ---- */
  {
    slug: 'proyecto-lima-chosica-nueva-ruta-urbana',
    title: 'Proyecto Lima – Chosica: así será la nueva ruta urbana',
    date: '2026-03-10',
    cat: 'Proyectos',
    img: 'assets/hero-poster.jpg',
    summary: 'Un servicio ferroviario de pasajeros de aproximadamente 40 km y 13 estaciones para la movilidad diaria de la capital.',
    body:
      '<p>El proyecto Lima – Chosica busca aprovechar el corredor del Ferrocarril Central para ofrecer un servicio de pasajeros de <strong>aproximadamente 40 km y 13 estaciones</strong>.</p>' +
      '<p>Será una alternativa más rápida, previsible y cómoda frente al tráfico de la Carretera Central.</p>' +
      '<p><em>Nota de ejemplo para el diseño.</em></p>'
  },
  {
    slug: 'coches-turisticos-hechos-en-el-peru',
    title: 'Coches turísticos: construidos en el Perú por nuestro equipo',
    date: '2025-11-20',
    cat: 'Turismo',
    img: 'assets/coche-turistico-1.jpg',
    summary: 'Construidos en 2006 en la Factoría de Guadalupe, Callao, con acabados en caoba y asientos pullman.',
    body:
      '<p>Nuestros coches turísticos fueron construidos en 2006 por trabajadores del Ferrocarril Central Andino en la <strong>Factoría de Guadalupe, Callao</strong>.</p>' +
      '<p>Tienen acabados en madera de caoba, asientos pullman reclinables y vistas panorámicas por los laterales y el techo.</p>' +
      '<p><em>Nota de ejemplo para el diseño.</em></p>'
  },
  {
    slug: 'galera-el-punto-mas-alto-del-recorrido',
    title: 'Galera: el punto más alto del recorrido a 4,781 m s. n. m.',
    date: '2025-08-05',
    cat: 'Turismo',
    img: 'assets/galeria/clasicos/1.png',
    summary: 'La estación Galera es el punto más alto de la ruta Lima – Huancayo y uno de los más altos del mundo para un ferrocarril.',
    body:
      '<p>La estación <strong>Galera</strong> es el punto más alto de la ruta turística Lima – Huancayo – Lima.</p>' +
      '<p>El recorrido cruza 69 túneles, 58 puentes y 6 zigzags por los Andes centrales.</p>' +
      '<p><em>Nota de ejemplo para el diseño.</em></p>'
  },
  {
    slug: 'transporte-de-carga-la-oroya',
    title: 'La Oroya, eje del transporte ferroviario de carga',
    date: '2025-06-18',
    cat: 'FCCA',
    img: 'assets/galeria/clasicos/4.png',
    summary: 'Su patio de maniobras alberga hasta 80 carros, cada uno con capacidad de hasta 70 toneladas.',
    body:
      '<p>La Oroya, capital metalúrgica del Perú, es el eje de nuestra operación de carga entre <strong>Lima, Huancayo y Cerro de Pasco</strong>.</p>' +
      '<p>Su patio de maniobras alberga hasta 80 carros, y cada carro transporta hasta 70 toneladas de mineral o concentrado.</p>' +
      '<p><em>Nota de ejemplo para el diseño.</em></p>'
  }
];

/* Utilidades compartidas por noticias.js y noticia.js */
window.FCCA_NEWS_UTIL = {
  // 2026-05-15 → 15/05/2026
  fmtDate: function (iso) {
    const p = iso.split('-');
    return p[2] + '/' + p[1] + '/' + p[0];
  },
  // Ordenadas por fecha de publicación descendente
  sorted: function () {
    return window.FCCA_NEWS.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
  }
};
