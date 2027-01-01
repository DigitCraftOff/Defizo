// Réseau d'abord (toujours la dernière version), copie gardée pour jouer sans connexion.
const CACHE = 'playzo-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  const cle = u.origin + u.pathname;   // sans ?j= ni jeton de connexion
  // Images, polices, icônes : la copie s'affiche tout de suite, la nouvelle version est rangée pour la fois suivante.
  if (/\/(img|polices|icones)\//.test(u.pathname)) {
    const frais = fetch(e.request).then(async r => { if (r.status === 200) await (await caches.open(CACHE)).put(cle, r.clone()); return r; });
    e.waitUntil(frais.catch(() => {}));
    e.respondWith(caches.open(CACHE).then(c => c.match(cle)).then(r => r || frais));
    return;
  }
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try { const r = await fetch(e.request); if (r.status === 200) c.put(cle, r.clone()); return r; }
    catch (x) { const r = await c.match(cle); if (r) return r; throw x; }
  })());
});

// Notifications envoyées par api/push.js, même quand Défizo est fermé.
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (x) {}
  self.navigator.setAppBadge?.(d.pastille || 1)?.catch(() => {});   // l’iPhone n’affiche rien sans chiffre
  e.waitUntil(self.registration.showNotification(d.titre || 'Défizo', { body:d.texte || '', tag:d.cle, renotify:!!d.cle, icon:'icones/192.png', data:{ lien:d.lien } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const l = String(e.notification.data?.lien || ''), url = new URL(/^[a-z]+\.html([?#].*)?$/.test(l) ? l : 'index.html', self.registration.scope).href;
  e.waitUntil((async () => {
    const f = (await self.clients.matchAll({ type:'window' })).find(c => c.url === url);
    return f ? f.focus() : self.clients.openWindow(url);
  })());
});
