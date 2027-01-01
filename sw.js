// Keeps all the games playable offline, and makes them open at once.
// Every page, game and picture opens from the copy saved on the iPad, with no waiting on the network.
// New versions arrive through this file: when CACHE below changes, the iPad notices on its next open,
// downloads the whole new set in the background, and switches over once it has all of it.
// So EVERY change to the games must bump CACHE, or iPads keep the old copy.
const CACHE = 'family-games-v128';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './title/title.jpg', './title/cinzel-decorative-700.woff2', './who/marcella.png', './who/frankie.png', './home.css', './snow.js', './home.js', './marcella/', './marcella/index.html', './frankie/', './frankie/index.html',
  './beauty/engine.js', './beauty/beauty.css',
  './beauty-room/', './beauty-room/index.html', './beauty-room/theme.js', './beauty-room/icon.png',
  './frankie-beauty-room/', './frankie-beauty-room/index.html', './frankie-beauty-room/theme.js', './frankie-beauty-room/icon.png',
  './runner/engine.js', './runner/runner.css',
  './fox-runner/', './fox-runner/index.html', './fox-runner/theme.js', './fox-runner/icon.png',
  './deeters-runner/', './deeters-runner/index.html', './deeters-runner/theme.js', './deeters-runner/icon.png',
  './hedgehog-christmas/', './hedgehog-christmas/index.html', './hedgehog-christmas/game.js', './hedgehog-christmas/game.css', './hedgehog-christmas/icon.png',
  './big-house/', './big-house/index.html', './big-house/worlds.js', './big-house/game.js', './big-house/game.css',
  './big-house/carpet-elephant-marcella.png', './big-house/carpet-elephant-frankie.png', './big-house/carpet-elephant-empty.png', './big-house/carpet-sally-marcella.png', './big-house/carpet-sally-frankie.png', './big-house/carpet-sally-empty.png', './big-house/carpet-brownsally-marcella.png', './big-house/carpet-brownsally-frankie.png', './big-house/carpet-brownsally-empty.png', './big-house/carpet-snoopy-marcella.png', './big-house/carpet-snoopy-frankie.png', './big-house/carpet-snoopy-empty.png',
  './big-house/bighouse.png', './big-house/mima.png', './big-house/papa.png', './big-house/stand-marcella.png', './big-house/stand-frankie.png', './big-house/rider-marcella.png', './big-house/rider-frankie.png', './big-house/sister-marcella.png', './big-house/sister-frankie.png', './big-house/wave-marcella.png', './big-house/wave-frankie.png', './big-house/icon-marcella.png', './big-house/icon-frankie.png',
  './choose/', './choose/index.html', './choose/play-marcella.png', './choose/play-frankie.png', './choose/learn-marcella.png', './choose/learn-frankie.png', './learn/', './learn/index.html',
  './learning/core.js', './learning/learning.css', './times-table/', './times-table/index.html', './times-table/game.js', './times-table/icon.png',
  './feed-baby-fox/', './feed-baby-fox/index.html', './feed-baby-fox/characters.js', './feed-baby-fox/frankie-body.png', './feed-baby-fox/frankie-head.png', './feed-baby-fox/voice.js', './feed-baby-fox/game.js', './feed-baby-fox/icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c => {
    // Saved copy first, so every page and game opens at once, even on slow or sleepy Wi-Fi.
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    // Not saved yet (like the Google fonts on a first visit): download it and save it for next time.
    const sameOrigin = new URL(req.url).origin === self.location.origin;
    const r = await (sameOrigin ? fetch(req.url, { cache: 'no-cache' }) : fetch(req));
    if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone());
    return r;
  }));
});
