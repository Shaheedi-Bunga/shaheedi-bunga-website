/* Builds the inner pages: src/<name>.html → the live site, filling in the
   parts every page shares so they cannot drift apart.

     <!--@head title="…"-->               doctype, metas, kit.css, the before-paint mode script;
                                           media="https://…" lets this page alone play audio
                                           from that address (the radio's, on Cloudflare),
                                           and the head's comment says so;
                                           connect="https://…" lets this page alone send to
                                           that one address (the radio's Like and Report,
                                           to its Worker), and the comment says so too;
                                           app="/…/x.webmanifest" makes the page an app of its
                                           own (the radio's): that manifest instead of the site's,
                                           its 180px icon for iPhones, its short name under that
                                           icon and its theme colour
     <!--@mast current="classes" wa="…"-->  masthead; `current` marks the nav item,
                                           `wa` finishes "I'd like to ask about …"
     <!--@foot-->                          footer
     <!--@scripts-->                       GSAP, ScrollTrigger, SplitText, Lenis, kit.js

   Run: node Mockup/_Redesign_Inner/build.js     An unfilled directive stops the build.

   Two outputs from the one source:
     1. <name>.html beside this file: a local preview with relative links (noindex).
     2. The live pages at their real addresses (ROUTES below), with links and
        assets made absolute and the shared assets in /kit/. Each page carries
        its own search/share block from partials/meta/<name>.html.
   Both are generated - never edit them; _tools/check-generated.sh fails if
   they differ from what this produces. */
const fs = require('fs'), path = require('path');
const here = __dirname, SRC = path.join(here, 'src'), PART = path.join(here, 'partials');
const ROOT = path.resolve(here, '../..');
const part = n => fs.readFileSync(path.join(PART, n), 'utf8');
const attrs = s => Object.fromEntries([...s.matchAll(/(\w+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/* Every photograph gets its size and a WebP srcset from img-sizes.json, which
   _tools/make-webp.py writes. `sizes` is how wide the picture is drawn: the
   default suits a half-width figure; a page whose pictures are smaller says so
   below, and one <img data-sizes="…"> can say so for itself. */
const SIZES = JSON.parse(fs.readFileSync(path.join(here, 'img-sizes.json'), 'utf8'));
const PAGE_SIZES = { gallery:'(max-width:760px) 50vw, 25vw', events:'(max-width:480px) 100vw, (max-width:1100px) 40vw, 360px' };
const webp = (p, w) => p.replace(/([^/]+)\.(jpe?g|png)$/i, `webp/$1-${w}.webp`);
function responsive(h, name){
  return h.replace(/<img\b([^>]*?)\s*\/?>/g, (m, a) => {
    const src = (/\ssrc="([^"]+)"/.exec(a) || [])[1];
    if (!src || !/^(img\/|\/Assets\/).*\.(jpe?g|png)$/i.test(src)) return m;
    const z = SIZES[src];
    if (!z) throw new Error(`${name}: ${src} has no WebP copies; run python3 _tools/make-webp.py`);
    let out = a;
    if (!/\swidth=/.test(out)) out += ` width="${z.w}" height="${z.h}"`;
    if (!/\ssrcset=/.test(out)) {
      const own = (/\sdata-sizes="([^"]+)"/.exec(out) || [])[1];
      out = out.replace(/\sdata-sizes="[^"]*"/, '');
      /* a small picture has one copy at its own size: swap the format, no sizes.
         Otherwise the copies, then the original as the widest choice. */
      out += z.v.length === 1 && z.v[0] === z.w
        ? ` srcset="${webp(src, z.w)}"`
        : ` srcset="${[...z.v.map(w => `${webp(src, w)} ${w}w`), `${src} ${z.w}w`].join(', ')}" sizes="${own || PAGE_SIZES[name] || '(max-width:760px) 100vw, 50vw'}"`;
    }
    return `<img${out}>`;
  });
}

/* page name → its address on the site */
const ROUTES = { classes:'classes', santhiya:'santhiya', kirtan:'saaj/dilruba', archery:'akhara/archery',
  camps:'camps', about:'about', donate:'donate', contact:'contact', gallery:'gallery',
  resources:'resources', library:'library', safeguarding:'safeguarding', privacy:'privacy', events:'events',
  tabla:'tabla', katha:'katha', itihaas:'itihaas',   /* the three published 2026-10-29 */
  beyond:'beyond', press:'press',
  radio:'radio' };   /* a placeholder (2026-12-23): noindex, and in neither the nav nor the sitemap until it launches */

/* pages that live on the site but are not built here: the calendar is the
   calendar app's page, fitted by _tools/fit-calendar.py */
const ELSEWHERE = { calendar:'sikhi-calendar' };

/* Library sits next to Resources on purpose: Resources is what the vidyala
   reads from, the Library is what the vidhiarti made out of it. They are the
   same errand, so they are neighbours. */
/* The top row. 'vidyale' is the drop-down below; Library sits in the footer
   until it has items (2026-10-27). */
const NAV = [['vidyale', 'Vidyale'], ['events', 'Events'], ['calendar', 'Calendar'], ['gallery', 'Gallery'],
             ['resources', 'Resources'], ['press', 'Press'], ['beyond', 'Beyond the Vidyala'], ['about', 'About'], ['contact', 'Contact'], ['donate', 'Donate']];

/* Each vidyala has its own page (all six since 2026-10-29). Gurmukhi names as on the Classes page. */
const VIDYALE = [
  { href:'santhiya.html', gur:'ਸੰਥਿਆ ਵਿਦਿਆਲਾ', en:'Santhiya', note:'Reading sudh Gurbani' },
  { href:'kirtan.html', gur:'ਕੀਰਤਨ ਵਿਦਿਆਲਾ', en:'Kirtan', note:'Tanti Saaj and Raag' },
  { href:'archery.html', gur:'ਤੀਰ ਅੰਦਾਜ਼ੀ', en:'Archery Akhara', note:'Traditional archery' },
  { href:'tabla.html', gur:'ਤਬਲਾ ਤੇ ਜੋੜੀ', en:'Tabla & Jori', note:'Locally and online' },
  { href:'katha.html', gur:'ਕਥਾ ਵਿਦਿਆਲਾ', en:'Katha', note:'Explaining Gurbani to a Sangat' },
  { href:'itihaas.html', gur:'ਇਤਿਹਾਸ ਵਿਦਿਆਲਾ', en:'Itihaas', note:'Sikh history' } ];
const VIDYALE_PAGES = ['santhiya', 'kirtan', 'archery', 'tabla', 'katha', 'itihaas', 'classes', 'camps'];

function mast(a){
  const nav = NAV.map(([k, label]) => k !== 'vidyale'
    ? `<a href="${k}.html"${k === a.current ? ' aria-current="page"' : ''}>${label}</a>`
    : `<div class="vid${VIDYALE_PAGES.includes(a.current) ? ' is-current' : ''}">`
      + `<button class="vid-btn" type="button" aria-expanded="false" aria-controls="vid-panel">${label}<i aria-hidden="true"></i></button>`
      + `<div class="vid-panel" id="vid-panel"><div class="vid-grid">`
      + VIDYALE.map(v => `<a class="vid-item" href="${v.href}"${v.href === a.current + '.html' ? ' aria-current="page"' : ''}>`
          + `<span class="vid-gur" lang="pa">${v.gur}</span><b>${esc(v.en)}</b><small>${v.note}</small></a>`).join('')
      + `</div><div class="vid-foot"><a href="classes.html"${a.current === 'classes' ? ' aria-current="page"' : ''}>All classes →</a>`
      + `<a href="camps.html"${a.current === 'camps' ? ' aria-current="page"' : ''}>Camps →</a></div></div></div>`).join('');
  const text = encodeURIComponent(`Sat Sri Akal — I'd like to ask about ${a.wa || 'classes'}.`);
  return part('mast.html').replace('{{nav}}', nav).replace('{{wa}}', `https://wa.me/447394848407?text=${text}`);
}

/* THE LIBRARY. One list - library.json - renders the shelf on /library/ and
   generates a reader page per item at /library/read/<id>/. The reader is a
   real page rather than a modal, so the shelf can open it in a new tab and
   the pothi still works with no JavaScript. */
const LIB = JSON.parse(fs.readFileSync(path.join(here, 'library.json'), 'utf8')).items;
const human = n => n < 1048576 ? (n/1024).toFixed(0) + ' KB' : (n/1048576).toFixed(1) + ' MB';
function libFile(rel){                       // "/library/items/x.pdf" -> on disk
  const f = path.join(ROOT, rel.replace(/^\//, ''));
  if (!fs.existsSync(f)) throw new Error(`library.json: ${rel} does not exist`);
  return f;
}
(function checkLib(){
  const seen = new Set();
  for (const it of LIB) {
    for (const k of ['id','gur','title','by','pages','kind','file','thumb'])
      if (!it[k]) throw new Error(`library.json: item ${it.id || '?'} has no ${k}`);
    if (seen.has(it.id)) throw new Error(`library.json: two items share the id ${it.id}`);
    seen.add(it.id);
    libFile(it.file); libFile(it.thumb);
  }
})();

function shelf(){
  return LIB.map(it =>
`    <a class="item" href="/library/read/${it.id}/" target="_blank" rel="noopener"
       data-kind="${it.kind}" data-by="${esc(it.by)}" data-thumb="${it.thumb}">
      <span class="cover"><span class="kind">${it.kind.toUpperCase()}</span></span>
      <span class="meta">
        <h2><span class="gur" lang="pa">${it.gur}</span> ${esc(it.title)}</h2>
        <span class="by">${esc(it.by)} &middot; ${it.pages} pages</span>
      </span>
    </a>`).join('\n');
}

/* THE EVENTS. events.json -> the archive on /events/, newest first, grouped
   by year. Posters are the announcements as they were posted. */
const EV = JSON.parse(fs.readFileSync(path.join(here, 'events.json'), 'utf8')).items;
const html = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function events(){
  const year = e => (e.start || e.posted).slice(0, 4);
  const sorted = EV.slice().sort((a, b) => (b.start || b.posted).localeCompare(a.start || a.posted));
  const years = [...new Set(sorted.map(year))];
  return years.map(y => `  <section class="yr" data-year="${y}">
    <h2 class="yr-h">${y}</h2>
    <div class="evs">
${sorted.filter(e => year(e) === y).map(e => {
      const facts = [e.when, e.time, e.venue].filter(Boolean).map(html).join(' · ');
      /* an event known only from YouTube: no poster, a link out instead
         (a plain link - nothing is loaded from YouTube) */
      if (!e.img && !e.yt) throw new Error(`events.json: ${e.id} has neither a poster nor a video`);
      if (e.img && !fs.existsSync(path.join(here, e.img))) throw new Error(`events.json: ${e.img} does not exist`);
      const pic = e.img
        ? `<button class="ev-pic" type="button" data-full="${e.img}" aria-label="Open the ${e.alt ? 'photograph' : 'poster'} for ${html(e.title)}"><img src="${e.img}" alt="${e.alt ? html(e.alt) : `The poster for ${html(e.title)}.`}" loading="lazy"></button>`
        : `<a class="ev-pic ev-yt" href="https://www.youtube.com/watch?v=${encodeURIComponent(e.yt)}" target="_blank" rel="noopener"><span class="ev-yt-in"><i aria-hidden="true"></i><b>Watch on YouTube</b><small>${html(e.type)} · ${html((e.start || e.posted).slice(0, 4))}</small></span><span class="sr">${html(e.title)}, on YouTube</span></a>`;
      return `      <article class="ev" data-type="${html(e.type)}" data-fade>
        ${pic}
        <div class="ev-txt"><p class="ev-type">${html(e.type)}</p><h3>${html(e.title)}</h3>
          ${facts ? `<p class="ev-facts">${facts}</p>` : ''}<p class="ev-sum">${html(e.summary)}</p></div>
      </article>`; }).join('\n')}
    </div>
  </section>`).join('\n');
}

/* THE GALLERY. gallery.json -> /gallery/: every year stacked, newest first, each a
   row of thumbnails with "See all" to open the rest of that year (the user's pick,
   2026-11-05). Photographs with no year come last, as "Date not recorded". */
const GAL = JSON.parse(fs.readFileSync(path.join(here, 'gallery.json'), 'utf8'));
const photoWord = n => n + (n === 1 ? ' photograph' : ' photographs');
const GAL_SHOW = 12;   /* thumbnails a year shows before "See all" */
function galleryData(){
  const P = GAL.photos, seen = new Set();
  for (const p of P) {
    for (const k of ['img', 'alt']) if (!p[k]) throw new Error(`gallery.json: a photo has no ${k}: ${JSON.stringify(p)}`);
    if (seen.has(p.img)) throw new Error(`gallery.json: ${p.img} appears twice`);
    seen.add(p.img);
    const f = p.img.startsWith('/') ? path.join(ROOT, p.img) : path.join(here, p.img);
    if (!fs.existsSync(f)) throw new Error(`gallery.json: ${p.img} does not exist`);
  }
  const years = [...new Set(P.map(p => p.year).filter(Boolean))].sort((x, y) => y.localeCompare(x));
  const groups = years.map(y => ({ id:y, label:y, ph:P.filter(p => p.year === y) }));
  const none = P.filter(p => !p.year);
  if (none.length) groups.push({ id:'undated', label:'Date not recorded', ph:none });
  return { P, groups };
}
function galleryTile(p, hide){
  return `<figure class="tile"${p.event ? ` data-event="${html(p.event)}"` : ''}${hide ? ' hidden' : ''}>`
    + `<button type="button" class="open" data-full="${p.img}" aria-label="Open photograph: ${html(p.alt)}">`
    + `<img src="${p.img}" alt="${html(p.alt)}" data-sizes="(max-width:760px) 34vw, 16vw" loading="lazy" decoding="async"></button></figure>`;
}
function gallery(){
  const { groups } = galleryData();
  const jump = `<nav class="yjump" aria-label="Jump to a year">${groups.map(g => `<a href="#y-${g.id}">${html(g.label)}</a>`).join('')}</nav>`;
  return jump + '\n<div id="gal">\n' + groups.map(g => `  <section class="yr" id="y-${g.id}" aria-labelledby="h-${g.id}">
    <h2 class="yr-h" id="h-${g.id}">${html(g.label)}<span class="yr-n">${photoWord(g.ph.length)}</span></h2>
    <div class="ygrid">
${g.ph.map((p, i) => '      ' + galleryTile(p, i >= GAL_SHOW)).join('\n')}
    </div>${g.ph.length > GAL_SHOW ? `
    <button type="button" class="more-btn" aria-expanded="false">See all ${photoWord(g.ph.length)}</button>` : ''}
  </section>`).join('\n') + '\n</div>';
}
const galleryStats = () => { const g = galleryData(); return { photos: g.P.length, years: g.groups.filter(x => x.id !== 'undated').length }; };

/* Search engines read who the charity is (About, Contact) and what it runs
   (Events) from these blocks. Facts only from the pages themselves: the
   Charity Commission number, the registered address, the public contacts.
   An event is listed only when it has a day and a place that names its town
   (a venue in several towns, or one that names none, is left out). */
const SITE = 'https://www.shaheedibunga.com';
const ORG = { '@type':'NGO', '@id':SITE + '/#charity', name:'Shaheedi Bunga', url:SITE + '/',
  logo:SITE + '/Assets/Brand/gurmat-vidyala-512.png', email:'gurmat@shaheedibunga.com', telephone:'+447394848407',
  description:'A Sikh education charity in Leicester. Every class is free and taught by volunteers.',
  address:{ '@type':'PostalAddress', streetAddress:'22 Beckett Road', addressLocality:'Leicester', postalCode:'LE5 0HE', addressCountry:'GB' },
  identifier:{ '@type':'PropertyValue', propertyID:'Charity Commission for England and Wales', value:'1185103' },
  sameAs:['https://www.instagram.com/shaheedi_bunga_uk/', 'https://www.youtube.com/@shaheedibunga'] };
const TOWNS = ['Leicester', 'Hull', 'Sunderland', 'Smethwick', 'West Bromwich', 'Derby'];
const town = v => { const t = TOWNS.filter(n => v.includes(n)); return t.length === 1 && !/ then |;| and /.test(v) ? t[0] : null; };
const ld = o => `<script type="application/ld+json">${JSON.stringify({ '@context':'https://schema.org', ...o }).replace(/</g, '\\u003c')}</script>\n`;
function jsonld(name){
  if (name === 'about' || name === 'contact') return ld(ORG);
  if (name !== 'events') return '';
  const dated = EV.filter(e => e.venue && town(e.venue) && /^\d{4}-\d{2}-\d{2}$/.test(e.start) && /\b\d{1,2}(st|nd|rd|th)?\b/.test(e.when));
  return ld({ '@graph':[ORG, ...dated.map(e => ({ '@type':'Event', name:e.title, description:e.summary,
    startDate:e.start, ...(e.end ? { endDate:e.end } : {}),
    eventAttendanceMode:'https://schema.org/OfflineEventAttendanceMode', eventStatus:'https://schema.org/EventScheduled',
    location:{ '@type':'Place', name:e.venue, address:{ '@type':'PostalAddress', addressLocality:town(e.venue), addressCountry:'GB' } },
    ...(e.img ? { image:SITE + '/kit/' + e.img } : {}), organizer:{ '@id':SITE + '/#charity' }, isAccessibleForFree:true }))] });
}

/* one more place a page may play audio from: an https address and nothing else, so that
   the page's own text can never widen its Content-Security-Policy further */
function mediaFrom(f, m){
  if (!m) return '';
  if (!/^https:\/\/[a-z0-9.-]+(\/[A-Za-z0-9._\/-]*)?$/.test(m)) throw new Error(`${f}: media="${m}" is not an https address`);
  return ' ' + m;
}

/* one address a page may send to (the radio's Like and Report): an https address with a path, and
   nothing else, so that the page's own text can never widen connect-src further */
function connectFrom(f, c){
  if (!c) return '';
  if (!/^https:\/\/[a-z0-9.-]+\/[A-Za-z0-9._\/-]+$/.test(c)) throw new Error(`${f}: connect="${c}" is not an https address with a path`);
  return ' ' + c;
}

/* a page that is also an app of its own (the radio, added to a phone's home screen): a manifest
   in this repo and nothing else, with the fields an app needs and a 180px icon that exists */
function appFrom(f, a){
  if (!a) return null;
  if (!/^\/[a-z0-9-]+(\/[a-z0-9-]+)*\.webmanifest$/.test(a)) throw new Error(`${f}: app="${a}" is not a .webmanifest in this site`);
  let m;
  try { m = JSON.parse(fs.readFileSync(path.join(ROOT, a), 'utf8')); }
  catch (e) { throw new Error(`${f}: app="${a}" could not be read as a manifest (${e.message})`); }
  for (const k of ['name', 'short_name', 'start_url', 'scope'])
    if (typeof m[k] !== 'string' || !m[k].trim()) throw new Error(`${f}: ${a} has no ${k}`);
  const icon = (Array.isArray(m.icons) ? m.icons : []).find(i => i && i.sizes === '180x180');
  if (!icon || !/^\/[A-Za-z0-9._\/-]+\.png$/.test(icon.src || '') || icon.src.includes('..') || !fs.existsSync(path.join(ROOT, icon.src)))
    throw new Error(`${f}: ${a} needs a 180x180 PNG icon whose file exists`);
  if (typeof m.theme_color !== 'string' || !/^#[0-9A-Fa-f]{3}([0-9A-Fa-f]{3})?$/.test(m.theme_color))
    throw new Error(`${f}: ${a} needs a theme_color such as #0C1322`);
  return { href:a, icon:icon.src, title:m.short_name, theme:m.theme_color };
}
const SITE_MANIFEST = '<link rel="manifest" href="/site.webmanifest">';
const SITE_TOUCH_ICON = '<link rel="apple-touch-icon" href="/Assets/Brand/apple-touch-icon-180.png">';

function page(f, live){
  const name = f.replace(/\.html$/, '');
  const metaFile = path.join(PART, 'meta', name + '.html');
  let h = fs.readFileSync(path.join(SRC, f), 'utf8');
  const head = attrs((h.match(/<!--@head([^>]*)-->/) || [])[1] || '');
  const media = mediaFrom(f, head.media), connect = connectFrom(f, head.connect), app = appFrom(f, head.app);
  const appHead = app && {
    manifest:`<link rel="manifest" href="${esc(app.href)}">`,
    icon:`<link rel="apple-touch-icon" href="${esc(app.icon)}">\n<meta name="apple-mobile-web-app-title" content="${esc(app.title)}">\n<meta name="theme-color" content="${esc(app.theme)}">` };
  h = h.replace(/<!--@head([^>]*)-->/, (_, a) => part('head.html')
          .replace('{{title}}', esc(attrs(a).title || 'Shaheedi Bunga'))
          .replace("media-src 'self'", "media-src 'self'" + media)
          .replace("connect-src 'self'", "connect-src 'self'" + connect)
          .replace('(see /privacy/); this says so', m => media ? `(see /privacy/), except this page's sound, which comes from${media}${connect ? `, and its Like and Report, which go to${connect}` : ''}; this says so` : m)
          .replace(SITE_MANIFEST, m => app ? appHead.manifest : m)
          .replace(SITE_TOUCH_ICON, m => app ? appHead.icon : m)
          .replace('{{robots}}', live ? '' : '<meta name="robots" content="noindex">\n')
          .replace('{{meta}}', live && fs.existsSync(metaFile) ? fs.readFileSync(metaFile, 'utf8') + jsonld(name) : ''))
       .replace(/<!--@mast([^>]*)-->/, (_, a) => mast(attrs(a)))
       .replace(/<!--@foot-->/, () => part('foot.html'))
       .replace(/<!--@scripts-->/, () => part('scripts.html'))
       .replace(/<!--@shelf-->/, () => shelf())
       .replace(/<!--@events-->/, () => events())
       .replace(/<!--@gallery-->/, () => gallery())
       .replace(/\{\{gallery-photos\}\}/g, () => String(galleryStats().photos))
       .replace(/\{\{gallery-years\}\}/g, () => String(galleryStats().years));
  /* a page that asked for an audio address must get it: if partials/head.html ever stops
     saying media-src 'self', the replace above would drop it without a word */
  if (media && !h.includes("media-src 'self'" + media + ';'))
    throw new Error(`${f}: media="${media.trim()}" did not reach the page's Content-Security-Policy`);
  if (connect && !h.includes("connect-src 'self'" + connect + ';'))
    throw new Error(`${f}: connect="${connect.trim()}" did not reach the page's Content-Security-Policy`);
  if (connect && !media) throw new Error(`${f}: connect= is only for the radio, beside its media=`);
  if (media && !h.includes(`except this page's sound, which comes from${media}${connect ? `, and its Like and Report, which go to${connect}` : ''};`))
    throw new Error(`${f}: the comment above the Content-Security-Policy no longer says where this page's sound comes from`);
  /* and a page that asked to be an app must get all of it, never the site's manifest beside its own */
  if (app && (!h.includes(appHead.manifest) || !h.includes(appHead.icon) || h.includes(SITE_MANIFEST) || h.includes(SITE_TOUCH_ICON)))
    throw new Error(`${f}: app="${app.href}" did not reach the page's head (partials/head.html no longer has the site's manifest and icon lines?)`);
  const left = h.match(/<!--@\w+/);
  if (left) throw new Error(`${f}: ${left[0]} was not filled in`);
  h = responsive(h, name);
  /* draft markers (<!--draft:id-->) are for review in the sources only */
  h = h.replace(/<!--draft:[^>]*-->/g, '');
  if (!live) return h;

  return toLive(h, f);
}

/* live: page links to their addresses, shared assets to /kit/ */
function toLive(h, f){
  h = h.replace(/href="(\w+)\.html(#[^"]*)?"/g, (m, n, hash) => {
        if (n === 'index') return `href="/${hash || ''}"`;
        const route = ROUTES[n] || ELSEWHERE[n];
        if (!route) throw new Error(`${f}: links to ${n}.html, which has no address`);
        return `href="/${route}/${hash || ''}"`;
      })
       .replace(/(src|href|data-still|data-bow|data-thumb|poster|data-src|data-full)="(img|lib)\//g, '$1="/kit/$2/')
       .replace(/srcset="([^"]+)"/g, (m, v) => `srcset="${v.replace(/(^|, )img\//g, '$1/kit/img/')}"`)
       .replace(/href="kit\.css"/g, 'href="/kit/kit.css"')
       .replace(/src="kit\.js"/g, 'src="/kit/kit.js"');
  const stray = h.match(/\b(src|href|data-still|data-bow|data-thumb)="(?!\/|https?:|mailto:|tel:|#|data:)[^"]+"/);
  if (stray) throw new Error(`${f}: a relative path survived the rewrite: ${stray[0]}`);
  return h;
}

const srcs = fs.readdirSync(SRC).filter(f => f.endsWith('.html'));
for (const f of srcs) fs.writeFileSync(path.join(here, f), page(f, false));
console.log(`built ${srcs.length} preview pages`);

/* the shared assets, once, at /kit/ */
const KIT = path.join(ROOT, 'kit');
fs.rmSync(KIT, { recursive: true, force: true });
fs.mkdirSync(KIT, { recursive: true });
for (const f of ['kit.css', 'kit.js']) fs.copyFileSync(path.join(here, f), path.join(KIT, f));
for (const d of ['lib', 'img']) fs.cpSync(path.join(here, d), path.join(KIT, d), { recursive: true, filter: s => !s.endsWith('.DS_Store') });
fs.writeFileSync(path.join(KIT, 'README.md'),
  '# /kit/: shared assets of the inner pages\n\nGenerated by `Mockup/_Redesign_Inner/build.js`. Do not edit anything here.\n');

let live = 0;
for (const [name, route] of Object.entries(ROUTES)) {
  if (!srcs.includes(name + '.html')) throw new Error(`no src/${name}.html for /${route}/`);
  const dir = path.join(ROOT, route);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(name + '.html', true));
  live++;
}
/* GitHub Pages serves /404.html for any address it does not have, so it is
   built like the rest but written at the root, with every link absolute */
fs.writeFileSync(path.join(ROOT, '404.html'), page('404.html', true));
console.log(`published ${live} pages at their addresses and /404.html, assets in /kit/`);

/* the shell, for a page this build does not make: _tools/fit-calendar.py
   puts these into the calendar so it carries the same masthead, footer and
   light/dark switch as every other page */
const SHELL = path.join(KIT, 'shell');
fs.mkdirSync(SHELL, { recursive: true });
const head = part('head.html');
const mood = head.slice(head.indexOf('<!-- before paint'), head.indexOf('</script>', head.indexOf('<!-- before paint')) + 9);
if (!mood.startsWith('<!-- before paint')) throw new Error('head.html: the mood script was not found');
fs.writeFileSync(path.join(SHELL, 'mood.html'), mood + '\n');
fs.writeFileSync(path.join(SHELL, 'mast.html'), toLive(mast({ current:'calendar', wa:'the calendar' }), 'shell/mast') + '\n');
fs.writeFileSync(path.join(SHELL, 'foot.html'), toLive(part('foot.html') + part('scripts.html'), 'shell/foot') + '\n');

/* the reader pages: one per item, at /library/read/<id>/ */
const READ = path.join(ROOT, 'library', 'read');
fs.rmSync(READ, { recursive: true, force: true });
LIB.forEach((it, i) => {
  const prev = LIB[i - 1], next = LIB[i + 1];
  const btn = (to, label) => to
    ? `<a class="rd-btn" href="/library/read/${to.id}/">${label}</a>`
    : `<span class="rd-btn" aria-disabled="true">${label}</span>`;
  const meta = `<link rel="canonical" href="https://www.shaheedibunga.com/library/read/${it.id}/">\n`
    + `<meta name="robots" content="noindex">\n`          /* the Library is the page to find */
    + `<meta name="description" content="${esc(it.note || it.title)}">\n`;
  let h = part('reader.html')
    .replace('{{head}}', part('head.html')
       .replace('{{title}}', esc(it.title))
       .replace('{{robots}}', '')
       .replace('{{meta}}', meta)
       .replace('href="kit.css"', 'href="/kit/kit.css"'))
    .replace('{{scripts}}', part('scripts.html')
       .replace(/src="lib\//g, 'src="/kit/lib/')
       .replace('src="kit.js"', 'src="/kit/kit.js"'))
    .replace('{{prev}}', btn(prev, '&larr; Prev'))
    .replace('{{next}}', btn(next, 'Next &rarr;'))
    .replace(/\{\{size\}\}/g, human(fs.statSync(libFile(it.file)).size))
    .replace(/\{\{gur\}\}/g, it.gur)
    .replace(/\{\{title\}\}/g, esc(it.title))
    .replace(/\{\{by\}\}/g, esc(it.by))
    .replace(/\{\{pages\}\}/g, String(it.pages))
    .replace(/\{\{file\}\}/g, it.file)
    .replace(/\{\{thumb\}\}/g, it.thumb);
  const left = h.match(/\{\{\w+\}\}/);
  if (left) throw new Error(`reader ${it.id}: ${left[0]} was not filled in`);
  const dir = path.join(READ, it.id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), h);
});
console.log(`reader pages: ${LIB.length} at /library/read/`);

/* /new/ was the test address while the design was tried out; links to it
   were shared, so it now forwards to the real pages rather than vanishing */
const NEW = path.join(ROOT, 'new');
fs.rmSync(NEW, { recursive: true, force: true });
fs.mkdirSync(NEW, { recursive: true });
fs.writeFileSync(path.join(NEW, 'index.html'), `<!doctype html>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<title>Shaheedi Bunga</title>
<link rel="canonical" href="https://www.shaheedibunga.com/classes/">
<meta http-equiv="refresh" content="0; url=/classes/">
<p style="font:15px system-ui;padding:24px">The new design is now the site: <a href="/classes/">go to Classes</a>.</p>
`);
