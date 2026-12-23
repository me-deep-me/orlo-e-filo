// Orlo & Filo — service worker: il gioco funziona anche senza rete.
const CACHE = 'orlofilo-v1';
const ASSETS = ['./', 'index.html', 'css/style.css', 'js/app.js', 'js/data.js', 'js/render.js', 'js/score.js', 'js/goals.js', 'js/sfx.js', 'js/clients.js', 'js/gifts.js', 'js/cloud.js', 'js/collections.js', 'js/sky.js', 'js/config.js', 'js/online.js', 'vendor/peerjs.min.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// rete prima, cache come riserva: gli aggiornamenti arrivano subito, offline si gioca lo stesso
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});

// promemoria: mostra la notifica e al tocco apre il gioco
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { title: 'Orlo & Filo', body: e.data?.text() || '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Orlo & Filo', { body: d.body || '', tag: d.tag || 'orlofilo', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => { const c = list.find(w => 'focus' in w); return c ? c.focus() : clients.openWindow(e.notification.data?.url || './'); }));
});
