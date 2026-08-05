const VERSION = 'medkb-v21';
const SHELL = VERSION + '-shell';
const FONTS = VERSION + '-fonts';
const ASSETS = ['./','./index.html','./styles.css','./app.js','./manifest.webmanifest',
  './icon-192.png','./icon-512.png','./apple-touch-icon.png','./favicon.png','./data/index.json','./preop.html',
  './img/subj-anatomy.webp','./img/subj-autonomic.webp','./img/subj-cardiovascular.webp',
  './img/subj-clinical.webp','./img/subj-gastrointestinal.webp','./img/subj-microbiology.webp',
  './img/subj-pharmacology.webp','./img/subj-physiology.webp','./img/subj-preop.webp',
  './img/subj-respiratory.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL)
    .then(c => Promise.all(ASSETS.map(a => c.add(a).catch(() => {}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.map(k => (k !== SHELL && k !== FONTS) ? caches.delete(k) : null)))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(c => c.match(req).then(hit => hit ||
      fetch(req).then(r => { c.put(req, r.clone()); return r; }).catch(() => new Response('', { status: 504 })))));
    return;
  }
  if (url.origin !== self.location.origin) return;
  e.respondWith(fetch(req).then(r => {
    const copy = r.clone();
    caches.open(SHELL).then(c => c.put(req, copy));
    return r;
  }).catch(() => caches.match(req).then(hit => hit || caches.match('./index.html'))));
});
