/* SIM-SDM — service worker.
   Berkas web: ambil dari jaringan dulu (pembaruan langsung terasa), simpan salinan untuk cadangan bila sinyal lemah.
   Data Supabase TIDAK pernah disimpan di sini. */
const CACHE = 'simsdm-v36';
const INTI = ['./', 'index.html', 'layar.html', 'rapat.css?v=20270102c', 'js/layar.js?v=20270102c', 'assets/huruf/cinzel-latin-wght-normal.woff2', 'manifest.webmanifest', 'assets/icon-192.png', 'assets/icon-512.png', 'assets/logo-putih.png', 'assets/logo-tibers.png', 'assets/logo-full.png', 'assets/rq-masjid.jpg', 'assets/kubah.svg', 'assets/rq-apel-halaman.jpg', 'assets/rq-apel-panggung.jpg', 'assets/huruf/public-sans-latin-wght-normal.woff2', 'assets/huruf/newsreader-latin-wght-normal.woff2', 'assets/huruf/amiri-arabic-400-normal.woff2', 'js/vendor/supabase.js?v=2.119.0'];
const LUAR_BOLEH = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(INTI)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sendiri = url.origin === self.location.origin;
  if (!sendiri && !LUAR_BOLEH.includes(url.hostname)) return; // Supabase & lainnya: lewat langsung
  if (sendiri && url.pathname.endsWith('/js/config.js')) return;
  if (!sendiri) { // huruf & pustaka: pakai salinan bila ada
    e.respondWith(caches.match(req).then(ada => ada || fetch(req).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(k => k.put(req, c)); } return r; })));
    return;
  }
  e.respondWith(fetch(req).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(req, c)); }
    return r;
  }).catch(() => caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then(ada => ada || (req.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
