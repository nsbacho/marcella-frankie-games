// Keeps all the games playable offline. When online, it always loads the newest version
// of the games and saves a copy. If the network is offline or slow to answer (over 1 second, common
// right after the iPad wakes up), it shows the saved copy at once and still saves the new version for next time.
// After one slow answer it uses saved copies straight away for a short while, so a game's files
// don't each wait another second in turn.
const CACHE = 'family-games-v61';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './title/title.jpg', './title/cinzel-decorative-700.woff2', './who/marcella.png', './who/frankie.png', './home.css', './snow.js', './home.js', './marcella/', './marcella/index.html', './frankie/', './frankie/index.html',
  './beauty/engine.js', './beauty/beauty.css',
  './beauty-room/', './beauty-room/index.html', './beauty-room/theme.js', './beauty-room/icon.png',
  './frankie-beauty-room/', './frankie-beauty-room/index.html', './frankie-beauty-room/theme.js', './frankie-beauty-room/icon.png',
  './runner/engine.js', './runner/runner.css',
  './fox-runner/', './fox-runner/index.html', './fox-runner/theme.js', './fox-runner/icon.png',
  './deeters-runner/', './deeters-runner/index.html', './deeters-runner/theme.js', './deeters-runner/icon.png',
  './hedgehog-christmas/', './hedgehog-christmas/index.html', './hedgehog-christmas/game.js', './hedgehog-christmas/game.css', './hedgehog-christmas/icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
let slowUntil = 0;
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const sameOrigin = new URL(req.url).origin === self.location.origin;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    // Fonts, outside files and pictures rarely change: use the saved copy first.
    // (Bumping CACHE above downloads fresh pictures when one does change.)
    if (hit && (!sameOrigin || /\.(png|jpe?g|webp|svg)$/i.test(new URL(req.url).pathname))) return hit;
    const net = (sameOrigin ? fetch(req.url, { cache: 'no-cache' }) : fetch(req)).then(r => {
      if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone());
      return r;
    });
    if (!hit) return net;
    // Our own pages: newest version first, saved copy if offline or after 1 second with no answer,
    // so taps on links never feel stuck. The download keeps going and updates the saved copy.
    e.waitUntil(net.catch(() => {}));
    if (Date.now() < slowUntil) return hit;
    let timer;
    const useSaved = () => { clearTimeout(timer); slowUntil = Date.now() + 10000; return hit; };
    const slow = new Promise(res => { timer = setTimeout(() => res(useSaved()), 1000); });
    return Promise.race([net.then(r => { clearTimeout(timer); return r; }, useSaved), slow]);
  }));
});
