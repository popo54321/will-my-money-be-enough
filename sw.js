// Offline support for the hosted page (GitHub Pages and the like); never used inside claude.ai.
// Network first: online you always get the newest version, offline you get the last one you saw.
// Bump VERSION to drop old caches. Money Tracking lives on the same site, so only touch this app's own caches (wmmbe-).
const VERSION = 'wmmbe-v22';
const CORE = ['./', 'index.html', 'css/styles.css', 'css/app.css', 'fonts/nunito.woff2', 'js/app.js', 'js/sim.js', 'js/places.js', 'js/icons.js', 'js/i18n/en.js', 'js/i18n/th.js', 'themes/th.js', 'fonts/noto-sans-thai-looped.woff2',
  'themes/themes.css', 'themes/loader.js', 'themes/lines.js', 'themes/fantasy.js', 'themes/dino.js', 'themes/queenbee.js', 'themes/space.js', 'themes/wildlife.js', 'themes/financial.js',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
const cached = req => caches.open(VERSION).then(c => c.match(req));

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.indexOf('wmmbe-') === 0 && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(fetch(req).then(res => {
    // keep a copy of the page, its files, the chart library and the font for offline use
    if (res && (res.ok || res.type === 'opaque')){ const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => cached(req).then(hit => hit || (req.mode === 'navigate' ? cached('index.html') : Response.error()))));
});
