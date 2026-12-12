// Keeps all the games playable offline. When online, it always loads the newest version
// of the games and saves a copy; when offline (or the network is very slow), it uses the saved copy.
const CACHE = 'family-games-v7';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './beauty-room/', './beauty-room/index.html', './beauty-room/icon.png',
  './fox-runner/', './fox-runner/index.html', './fox-runner/icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const sameOrigin = new URL(req.url).origin === self.location.origin;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    // Fonts and other outside files rarely change: use the saved copy first.
    if (!sameOrigin && hit) return hit;
    const net = (sameOrigin ? fetch(req.url, { cache: 'no-cache' }) : fetch(req)).then(r => {
      if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone());
      return r;
    });
    if (!hit) return net;
    // Our own pages: newest version first, saved copy if offline or after 4 seconds with no answer.
    const slow = new Promise(res => setTimeout(() => res(hit), 4000));
    return Promise.race([net.catch(() => hit), slow]);
  }));
});
