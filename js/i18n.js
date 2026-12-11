/* =========================================================
   i18n.js → textos en inglés (ES | EN)
   - El español es el texto que ya está en el HTML; al iniciar
     se guarda como respaldo para poder volver a él.
   - Cada elemento traducible lleva data-i18n="clave".
   - En producción (Angular) estos textos vendrán del gestor,
     que guarda la versión ES y EN de cada campo.
   ========================================================= */
window.FCCA_I18N = (function () {
  'use strict';

  // Diccionario en inglés (las claves coinciden con data-i18n)
  const EN = {
    'cta.buy': 'Buy tickets',
    'cta.more': 'Learn more',
    'cta.read': 'Read more',

    'nav.home': 'Home',
    'nav.about': 'About us',
    'nav.travel': 'Travel by train',
    'nav.coaches': 'Our coaches',
    'nav.allcoaches': 'See all coaches',
    'nav.classic': 'Classic coaches<small>Tradition since 1950</small>',
    'nav.tourist': 'Tourist coaches<small>Panoramic windows</small>',
    'nav.corporate': 'Corporate services',
    'nav.news': 'News',
    'nav.contact': 'Contact us',

    'hero.1.eyebrow': 'Travel across the Andes',
    'hero.1.title': 'The highest train <em>in the Americas</em>',
    'hero.1.text': 'Lima – Huancayo – Lima: tunnels, bridges and zigzags above 4,700 m a.s.l.',
    'hero.1.btn2': 'Discover the route',
    'hero.2.eyebrow': 'Freight transport',
    'hero.2.title': '535 km <em>moving Peru</em>',
    'hero.2.text': 'Rail freight transport between Lima, Huancayo and Cerro de Pasco, with La Oroya as the metallurgical hub.',
    'hero.2.btn1': 'Corporate services',
    'hero.3.eyebrow': 'Enjoy!',
    'hero.3.title': 'Live and cross <em>the Andes</em>',
    'hero.3.text': 'Classic and tourist coaches, crew and on-board staff throughout the journey.',
    'hero.3.btn2': 'Our coaches',

    'intro.eyebrow': 'Ferrocarril Central Andino S.A.',
    'intro.title': 'High-altitude engineering, <em>over 150 years on track</em>',
    'intro.lead': 'We operate the <strong>Lima – Huancayo – Lima</strong> tourist route, the highest railway in the Americas and the second highest in the world. Our train includes a locomotive, tourist and classic coaches, driver, crew and on-board staff.',
    'intro.s1': 'years of history',
    'intro.s2': 'of railway track',
    'intro.s3': 'm a.s.l. at Galera',
    'intro.btn': 'More about us',

    'svc.eyebrow': 'What we do',
    'svc.title': 'FCCA services',
    'svc.lead': 'Freight, passengers and tourism on the same track that links the coast with the central highlands.',
    'svc.1.t': 'Freight transport',
    'svc.1.d': 'Rail logistics for mining and industry in central Peru, with La Oroya as the metallurgical hub.',
    'svc.2.t': 'Passengers and tourism',
    'svc.2.d': 'The Lima – Huancayo – Lima tourist route: a high-altitude journey across the central Andes.',
    'svc.3.t': 'Our coaches',
    'svc.3.d': 'Classic and tourist coaches to travel the route with the comfort every traveller looks for.',

    'route.eyebrow': 'The route',
    'route.title': 'Relax and <em>enjoy</em>',
    'route.lead': 'Designed by engineer Ernesto Malinowski (1808 – 1899), the route crosses the central Andes from sea level up to Galera, the highest point of the journey.',
    'route.c1': 'tunnels',
    'route.c2': 'bridges',
    'route.c3': 'zigzags',
    'route.f1': 'The longest tunnel',
    'route.f2': 'The longest bridge',
    'route.f3': 'The highest point',

    'feat.1.tag': 'Intranet',
    'feat.1.t': 'Intranet: private projects for guests',
    'feat.1.link': 'Sign in',
    'feat.2.tag': 'Our coaches',
    'feat.2.t': 'Two ways to travel: classic and tourist coaches',
    'feat.2.link': 'See coaches',

    'news.eyebrow': 'Latest',
    'news.title': 'FCCA news',
    'news.all': 'See all news',

    'partners.eyebrow': 'Partners and tour operators',

    'footer.text': 'We operate the Central Railway: rail freight transport and the Lima – Huancayo – Lima tourist route, the highest train in the Americas.',
    'footer.faq': 'FAQ',
    'footer.terms': 'Terms and conditions',
    'footer.claims': 'Complaints Book',
    // Libro de Reclamaciones (FC-15 a FC-17)
    'lb.title': 'Complaints <em>Book</em>',
    'lb.lead': 'File a claim or complaint, check its status with your code and review the registered claims. We answer within 15 business days.',
    'lb.t1': 'File a claim', 'lb.t2': 'Check my claim', 'lb.t3': 'Registered claims',
    'lb.sheet': 'Claim form',
    'lb.s1': 'Consumer identification', 'lb.s2': 'Contracted service', 'lb.s3': 'Claim detail and consumer request',
    'lb.clear': 'Clear', 'lb.send': 'Send claim', 'lb.query': 'Check',
    'footer.report': 'Whistleblower channel',
    'footer.intranet': 'Intranet (Claims Manager)',
    'footer.privacy': 'Privacy policy',
    'footer.follow': 'Follow us',
    'footer.pay': 'WE ACCEPT',
    'footer.rights': 'All rights reserved.',
    'footer.demo': 'Design proposal · review version',

    'wa.label': 'Need help?',
    'crumbs.here': 'You are here:',

    /* ---- Nosotros (FC-02) ---- */
    'about.hero': 'About us: <em>over 150 years on track</em>',
    'about.who.eyebrow': 'Who we are',
    'about.who.title': 'Who <em>we are</em>',
    'about.who.text': 'We are the concessionaire granted the administration of the railway lines of <strong>central Peru</strong>. We operate freight transport and the <em>Lima – Huancayo – Lima</em> tourist route, the highest train in the Americas.',
    'about.who.b1t': 'Over 150 years of presence',
    'about.who.b1': 'Operating in Peru since the early days of the Central Railway.',
    'about.who.b2t': '535 km of railway',
    'about.who.b2': 'Between Lima, Huancayo and Cerro de Pasco.',
    'about.who.b3t': 'Certified operation',
    'about.who.b3': 'United States Railroad Administration certification (name to be confirmed with the client).',
    'about.who.stat': 'of track across the central Andes',
    'about.mv.eyebrow': 'Where we are heading',
    'about.mv.title': 'Mission and vision',
    'about.mission.t': 'Mission',
    'about.mission': 'To provide quality freight and passenger transport services, using our resources efficiently, with high safety and quality standards, and respecting the environment of the communities where we operate.',
    'about.vision.t': 'Vision',
    'about.vision': 'To be a leading, recognized and innovative freight and passenger transport company that delivers excellent service, grows steadily in the freight market, protects the environment and contributes positively to society.',

    /* ---- Nuestros Coches (FC-04) y detalle (FC-05) ---- */
    'nav.classic.short': 'Classic coaches',
    'nav.tourist.short': 'Tourist coaches',
    'coaches.hero.eyebrow': 'Our fleet',
    'coaches.hero': 'Our <em>coaches</em>',
    'coaches.intro.eyebrow': 'Choose your experience',
    'coaches.intro.title': 'Two ways <em>to travel</em>',
    'coaches.intro.text': 'Our train combines classic coaches, which keep the original structure that travelled the route for decades, and tourist coaches built to enjoy the Andes with greater comfort.',
    'coaches.included': 'Included in both coaches',
    'coaches.inc1': 'Meals on board',
    'coaches.inc2': 'Drinks, tea, coffee and coca tea',
    'coaches.inc3': 'Travel insurance',
    'coaches.inc4': 'Medical assistance',
    'coaches.inc5': 'Oxygen',
    'coaches.inc6': 'Tourist information',
    'coaches.tag1': 'Tradition since 1950',
    'coaches.tag2': 'Built in 2006',
    'coaches.pax': 'passengers',
    'coaches.c1': 'Built in England (1950) and Romania (1982) for the Huancayo route: seats facing a central table, ideal for chatting or playing games.',
    'coaches.c2': 'Reclining pullman seats, mahogany finishes, panoramic views through the sides and roof, and a bar coach with a terrace.',
    'coaches.see': 'See coach',
    'coaches.capacity': 'Capacity',
    'coaches.features': 'Features',
    'coaches.gal.eyebrow': 'On board',
    'coaches.gal.title': 'Gallery',
    'coaches.gal.lead': 'Click a photo to see it full size.',
    'coaches.also': 'See also',

    /* ---- Servicios Corporativos (FC-06) ---- */
    'corp.hero.eyebrow': 'Freight and passengers',
    'corp.hero': 'Corporate <em>services</em>',
    'corp.what.eyebrow': 'What we do',
    'corp.what.title': 'We drive <em>rail freight transport</em> and <em>passenger service</em> in central Peru.',
    'corp.s2.eyebrow': 'Rail logistics',
    'corp.s2.title': 'Freight transport',
    'corp.s2.text': 'We cover <strong>Lima, Huancayo and Cerro de Pasco</strong>. Our hub is La Oroya, Peru’s metallurgical capital: a link between the coast, highlands and jungle, and home to the country’s largest mineral smelter.',
    'corp.hub.label': 'Operations hub',
    'corp.st1': 'wagons in the La Oroya marshalling yard',
    'corp.st2': 'of ore or concentrate per wagon',
    'corp.st3': 'destinations: Lima, Huancayo and Cerro de Pasco',
    'corp.btn': 'Request information',
    'corp.ext': 'extensions 232 and 216',
    'corp.freight': 'What we carry',
    'corp.p1': 'Zinc concentrate',
    'corp.p2': 'Copper concentrate',
    'corp.p3': 'Silver concentrate',
    'corp.p4': 'Lead concentrate',
    'corp.p5': 'Zinc bars',
    'corp.p6': 'Copper sheets',
    'corp.p7': 'Lead bars',
    'corp.p8': 'Sulfuric acid',
    'corp.p9': 'Cement',
    'corp.p10': 'Coal',
    'corp.s3.eyebrow': 'Tourist route',
    'corp.s3.title': 'Passenger service',
    'corp.s3.text': 'A journey to Huancayo through Andean landscapes, with safety, comfort and service quality. The Galera Tunnel is home to the second highest railway point in the world.',
    'corp.galera': 'm a.s.l. at Galera',
    'corp.s4.eyebrow': 'Our commitment',
    'corp.s4.title': 'Sustainability',
    'corp.s4.lead': 'We operate with standards that protect people, the environment and the communities along the railway.',
    'corp.su1.t': 'Health and safety',
    'corp.su1': 'We comply with safety rules, procedures and measures that protect employees, contractors, customers and the community, with good working conditions.',
    'corp.su2.t': 'Environment',
    'corp.su2': 'We manage environmental aspects: rational use of resources, pollution prevention and responsible waste management.',
    'corp.su3.t': 'Communities',
    'corp.su3': 'We are committed to the social progress and development of the areas where we operate.',

    /* ---- Proyectos y acceso de invitados (FC-11 a FC-13b) ---- */
    'nav.projects': 'Projects',
    'intra.back': 'Back to Intranet',
    'intra.lead': 'Private projects assigned to your guest access.',
    'intra.hero': 'FCCA <em>Intranet</em>',
    'intra.eyebrow': 'Guest access',
    'proj.lead': 'Public projects of Ferrocarril Central Andino.',
    'ent.more': 'more',
    'ent.all': 'See all',
    'ent.visit': 'Visit website',
    'ent.lead': 'Choose an entity to visit its website.',
    'ent.btn': 'Entities',
    'nav.abt3': 'Submenu 3 (to be defined)',
    'nav.abt2': 'Submenu 2 (to be defined)',
    'nav.abt1': 'Submenu 1 (to be defined)',
    'nav.ab3': 'Submenu 3<small>Name to be defined with FCCA</small>',
    'nav.ab2': 'Submenu 2<small>Name to be defined with FCCA</small>',
    'nav.ab1': 'Submenu 1<small>Name to be defined with FCCA</small>',
    'nav.aboutall': 'See About us',
    'nav.intranet': 'Intranet',
    'feat.1.note': 'Access with username and password',
    'guest.eyebrow': 'Restricted access',
    'guest.title': 'Intranet access',
    'guest.lead': 'Enter your guest username and password to view the private projects assigned to you.',
    'guest.user': 'Username',
    'guest.pass': 'Password',
    'guest.show': 'show',
    'guest.enter': 'Sign in',
    'guest.help': 'No access or forgot your password? Write to us at',
    'guest.back': 'Back to home',
    'guest.session': 'Guest session',
    'guest.perms': 'Permissions',
    'guest.logout': 'Sign out',
    'proj.eyebrow': 'Ferrocarril Central Andino',
    'proj.hero': 'FCCA <em>projects</em>',
    'proj.published': 'published projects',
    'proj.search': 'Search project…',
    'proj.state': 'Status',
    'proj.all': 'All',
    'proj.sort': 'Sort by',
    'proj.s1': 'Project no.',
    'proj.s2': 'Date (newest)',
    'proj.s3': 'Priority',
    'proj.s4': 'Status',
    'proj.s5': 'Title (A – Z)',
    'proj.summary': 'PDF summary',
    'proj.empty.t': 'No projects found',
    'proj.empty': 'Try another word or change the status.',
    'prj.toc': 'On this page',
    'prj.t1': 'Summary',
    'prj.t2': 'Scope',
    'prj.t3': 'What it includes',
    'prj.t4': 'Stages',
    'prj.t5': 'Images',
    'prj.t6': 'Documents',
    'prj.back': 'Back to Projects',
    'prj.who': 'Project scope',
    'prj.axes': 'Project areas',
    'prj.steps': 'What stage is it at?',
    'prj.docs': 'All project documents',
    'prj.upload': 'Upload documents',
    'prj.type': 'Type',
    'prj.drop': 'Drag your files here or click to choose them',
    'prj.formats': 'PDF, Word, Excel, JPG or PNG · max. 10 MB per file',
    'prj.send': 'Upload',
    'prj.download': 'Download',

    /* ---- Noticias (FC-07 / FC-08) ---- */
    'news.hero': 'FCCA <em>news</em>',
    'news.search': 'Search news…',
    'news.cat': 'Category',
    'news.year': 'Year',
    'news.all.f': 'All',
    'news.all.y': 'All',
    'news.empty.t': 'No news found',
    'news.empty': 'Try another word or clear the filters.',
    'news.reset': 'Clear filters',
    'art.share': 'Share:',
    'art.copy': 'Copy link',
    'art.others': 'Other news',
    'art.back': 'Back to news',

    /* ---- Contáctenos (FC-09) ---- */
    'contact.hero.eyebrow': 'We are here to help',
    'contact.hero': 'Contact us',
    'contact.eyebrow': 'Write to us',
    'contact.title': 'How can we <em>help you?</em>',
    'contact.lead': 'Leave us your details for enquiries or quotes. We will reply within 24 hours.',
    'contact.f1': 'First name',
    'contact.f2': 'Last name',
    'contact.f3': 'Email',
    'contact.f4': 'Phone',
    'contact.f5': 'Company',
    'contact.opt': '(optional)',
    'contact.f6': 'Type of enquiry',
    'contact.f7': 'Message',
    'contact.t1': 'Tickets and tourist trips',
    'contact.t2': 'Freight transport',
    'contact.t3': 'Corporate services',
    'contact.t4': 'Projects',
    'contact.t5': 'Other',
    'contact.cap': 'Anti-spam check:',
    'contact.priv': 'I accept the',
    'contact.send': 'Send message',
    'contact.ok.t': 'Message sent!',
    'contact.ok': 'Thank you',
    'contact.ok2': 'We received your enquiry and will reply within 24 hours.',
    'contact.again': 'Send another message',
    'contact.data': 'Contact details',
    'contact.d1': 'Head office',
    'contact.d2': 'Phone',
    'contact.d3': 'Email',
    'contact.d4': 'Opening hours',
    'contact.hours': 'Mon – Fri · 8:30 am to 5:30 pm',
    'contact.route': 'Get directions',

    /* ---- Viajar en Tren (FC-03) ---- */
    'travel.hero.eyebrow': 'Tourist route',
    'travel.hero': 'Travel by train <em>across the Andes</em>',
    'travel.intro.eyebrow': 'The experience',
    'travel.intro.text': 'A high-altitude journey aboard the highest railway in the Americas: from sea level to 4,781 m a.s.l. at Galera, crossing tunnels, bridges and zigzags through the central Andes to the Mantaro valley.',
    'travel.tip1.t': 'Season',
    'travel.tip1': 'Departures according to the published schedule.',
    'travel.tip2.t': 'Approximate duration',
    'travel.tip2': 'A full day per leg (approximate).',
    'travel.tip3.t': 'Altitude',
    'travel.tip3': 'Stay hydrated, eat light and take it easy at the highest point.',
    'travel.tip4.t': 'Warm clothing',
    'travel.tip4': 'It gets colder with altitude: bring warm clothes.',
    'travel.map.caption': 'Illustrative route map · not to scale',
    'travel.st.eyebrow': 'Stops along the way',
    'travel.st.title': 'Stations',
    'travel.st.lead': 'From the coast to the Mantaro valley: how the altitude changes at each stop.',
    'travel.col1': 'Station',
    'travel.col2': 'Altitude (m a.s.l.)',
    'travel.col4': 'Description',

    'popup.eyebrow': 'Notice',
    'popup.title': 'Important notice',
    'popup.p1': 'The <strong>2026 Tourist Train</strong> schedule is suspended due to weather conditions along the route.',
    'popup.p2': 'Trips will resume as soon as the weather allows; we will announce it through our official channels.',
    'popup.more': 'More information',
    'popup.close': 'Close'
  };

  // Respaldo del texto original en español (se llena en init)
  const ES = new Map();

  /** Guarda el HTML original de cada elemento traducible */
  function init() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      ES.set(el, el.innerHTML);
    });
  }

  /** Aplica el idioma: 'es' restaura el original, 'en' usa el diccionario */
  function apply(lang) {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      if (lang === 'en' && EN[key]) el.innerHTML = EN[key];
      else if (ES.has(el)) el.innerHTML = ES.get(el);
    });
    // Placeholders de campos (data-i18n-ph)
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      if (!el.dataset.phEs) el.dataset.phEs = el.placeholder;
      const key = el.getAttribute('data-i18n-ph');
      el.placeholder = lang === 'en' && EN[key] ? EN[key] : el.dataset.phEs;
    });
    document.documentElement.lang = lang;

    // Marca el botón activo en todos los selectores (barra superior y menú móvil)
    document.querySelectorAll('[data-lang]').forEach(function (btn) {
      const on = btn.dataset.lang === lang;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on);
    });
  }

  return { init: init, apply: apply };
})();
