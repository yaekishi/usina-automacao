const CACHE = 'usina-automacao-v15';
const ARQUIVOS = ['./', 'index.html', 'style.css?v=15', 'core.js?v=15',
  'app.js?v=15', 'cena3d.js?v=15', 'manifest.webmanifest'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c =>
    Promise.all(ARQUIVOS.map(u =>
      fetch(u, { cache: 'no-store' }).then(r => c.put(u, r)).catch(() => {})))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  /* no-store: nunca misturar arquivo velho do cache HTTP com novo
     (era a causa do HUD gigante/cena preta na v6) */
  e.respondWith(
    fetch(e.request, { cache: 'no-store' })
      .then(r => {
        if (r && r.ok && new URL(e.request.url).origin === self.location.origin) {
          const cp = r.clone();
          caches.open(CACHE).then(c => c.put(e.request, cp));
        }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
