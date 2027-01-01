// Réseau d'abord (toujours la dernière version), copie gardée pour jouer sans connexion.
const CACHE = 'playzo-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  const cle = u.origin + u.pathname;   // sans ?j= ni jeton de connexion
  // Scripts et styles datés (?v=…) : la copie s'affiche tout de suite, les anciennes versions sont jetées.
  if (u.searchParams.has('v') && /\.(js|css)$/.test(u.pathname)) {
    const ranger = async () => {
      const r = await fetch(e.request);
      if (r.status === 200) { const c = await caches.open(CACHE), copie = r.clone(); await c.delete(cle, { ignoreSearch:true }); await c.put(u.href, copie); }
      return r;
    };
    const copie = caches.open(CACHE).then(c => c.match(u.href)), frais = copie.then(r => r ? ranger().catch(() => {}) : null);
    e.waitUntil(frais.catch(() => {}));
    e.respondWith(copie.then(async r => r || (await frais) || ranger()));
    return;
  }
  // Images, polices, icônes : la copie s'affiche tout de suite, la nouvelle version est rangée pour la fois suivante.
  if (/\/(img|polices|icones)\//.test(u.pathname)) {
    const frais = fetch(e.request).then(async r => { if (r.status === 200) await (await caches.open(CACHE)).put(cle, r.clone()); return r; });
    e.waitUntil(frais.catch(() => {}));
    e.respondWith(caches.open(CACHE).then(c => c.match(cle)).then(r => r || frais));
    return;
  }
  // Le reste : le réseau d'abord, mais s'il traîne plus de 3 secondes on sort la copie gardée.
  const reseau = fetch(e.request).then(async r => { if (r.status === 200) await (await caches.open(CACHE)).put(cle, r.clone()).catch(() => {}); return r; });
  e.waitUntil(reseau.catch(() => {}));
  e.respondWith((async () => {
    const garde = await (await caches.open(CACHE)).match(cle);
    if (!garde) return reseau;
    return Promise.race([reseau.catch(() => garde), new Promise(ok => setTimeout(ok, 3000, garde))]);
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
