// Réseau d'abord (toujours la dernière version), copie gardée pour jouer sans connexion.
const CACHE = 'playzo-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), cle = u.origin + u.pathname;   // sans ?j= ni jeton de connexion
    try { const r = await fetch(e.request); if (r.status === 200) c.put(cle, r.clone()); return r; }
    catch (x) { const r = await c.match(cle); if (r) return r; throw x; }
  })());
});
