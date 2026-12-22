// Journey to the Big House: fly the Elephant Blanket over the snowy hills to find Mima and Papa.
// Each level must be finished before the timer runs out and ends at a house. A friendly animal answers
// the door of each house with a clue, and only the last house, the big one with the round tower, has Mima and Papa.
// Opened from each girl's page as ?kid=marcella or ?kid=frankie, so each girl rides her own carpet and keeps her own progress.
(function () {
'use strict';
const TAU = Math.PI * 2;
const $ = id => document.getElementById(id);
const KIDS = {
  marcella: { home: '../marcella/', label: "Marcella's games", pic: 'icon-marcella.png' },
  frankie: { home: '../frankie/', label: "Frankie's games", pic: 'icon-frankie.png' }
};
const kidId = (new URLSearchParams(location.search).get('kid') || '').toLowerCase();
const KID = KIDS[kidId] || { home: '../', label: 'all games', pic: 'icon-marcella.png' };
const home = $('homeLink');
home.href = KID.home; home.setAttribute('data-loading', 'Back to ' + KID.label + '…'); home.setAttribute('data-loading-pic', '../apple-touch-icon.png');

// ---------- save (one per girl) ----------
const SKEY = 'bigHouse.' + (KIDS[kidId] ? kidId : 'guest') + '.v1';
// jar: stars saved up this trip for Mima and Papa; jarMax: how many stars the levels flown this trip had
let save = { open: 1, best: {}, found: 0, muted: false, jar: 0, jarMax: 0 };
try { const s = JSON.parse(localStorage.getItem(SKEY)); if (s && typeof s === 'object') save = Object.assign(save, s); } catch (e) {}
if (!save.best || typeof save.best !== 'object') save.best = {};
if (!(save.jar >= 0)) save.jar = 0; if (!(save.jarMax >= 0)) save.jarMax = 0;
const persist = () => { try { localStorage.setItem(SKEY, JSON.stringify(save)); } catch (e) {} };

// ---------- blankets ----------
// Each girl starts on her own blanket. Every star she catches (on a level she finishes) also adds to a lifetime
// total that is never spent; more blankets unlock at 100, 250 and 500 stars, her sister's blanket last.
const ME = kidId === 'frankie' ? 'frankie' : 'marcella';
const BLANKETS = { elephant: 'Elephant', sally: 'Yellow Sally', brownsally: 'Brown & Sally', snoopy: 'Snoopy' };
const ORDER = ME === 'frankie' ? ['elephant', 'brownsally', 'snoopy', 'sally'] : ['sally', 'brownsally', 'snoopy', 'elephant'];
const NEED = [0, 100, 250, 500];
const need = id => NEED[ORDER.indexOf(id)];
const unlocked = id => save.total >= need(id);
// saves from before blankets start from the best scores they already have
if (!(save.total >= 0)) save.total = Object.values(save.best).reduce((a, b) => a + (+b || 0), 0);
if (!BLANKETS[save.blanket] || !unlocked(save.blanket)) save.blanket = ORDER[0];

// ---------- helpers ----------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
function starPath(c, x, y, r, n = 5, inner = 0.45) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, d = i % 2 ? r * inner : r; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
  c.closePath();
}
function heartPath(c, x, y, s) {
  c.beginPath(); c.moveTo(x, y + s * 0.9);
  c.bezierCurveTo(x - s * 1.4, y, x - s * 0.9, y - s * 0.9, x, y - s * 0.35);
  c.bezierCurveTo(x + s * 0.9, y - s * 0.9, x + s * 1.4, y, x, y + s * 0.9); c.closePath();
}
function img(src) { const i = new Image(); i.src = src; return i; }
function setBlanket(id) {
  if (!unlocked(id)) return; save.blanket = id; persist();
  // keep drawing the old picture until the new one is ready, so the carpet never blinks
  const c2 = img('carpet-' + id + '-' + ME + '.png'), e2 = img('carpet-' + id + '-empty.png');
  const swap = () => { if (save.blanket === id) PIC.carpet = c2; }; if (c2.complete) swap(); else c2.onload = swap;
  const swapE = () => { if (save.blanket === id) PIC.empty = e2; }; if (e2.complete) swapE(); else e2.onload = swapE;
}

// ---------- pictures (made from the approved mockups; see the project's magic-carpet files) ----------
const PIC = {
  carpet: img('carpet-' + save.blanket + '-' + ME + '.png'),
  house: img('bighouse.png'),
  // the final screen: Mima and Papa as two pictures (so the girl can stand between them),
  // the girl standing up, and the blanket without her once she has hopped off
  mima: img('mima.png'), papa: img('papa.png'),
  stand: img('stand-' + (kidId === 'frankie' ? 'frankie' : 'marcella') + '.png'),
  empty: img('carpet-' + save.blanket + '-empty.png')
};
// The carpet picture covers 980 x 560 mockup units; its middle is at (481, 346) of those.
const CS = 0.4, CW = 980 * CS, CH = 560 * CS, CX = 481 * CS, CY = 346 * CS;
// Mima & Papa's house picture (drawn from the front) covers 680 x 785 units; drawn at HS.
// Its ground line is at y 780 and its front steps and door are centred at x 494.
const HS = 0.78, HW = 680 * HS, HH = 785 * HS, HDOOR = 494 * HS, HBASE = 780 * HS;
// Mima's and Papa's pictures each cover 260 x 310 units, centred on them, with their feet at y 300.
// They stand 72 units either side of the middle; for the family portrait they step 42 units further apart.
const GS = 0.78, GW = 260 * GS, GH = 310 * GS, GFEET = 300 * GS, GAP = 72, SPREAD = 42;
// The standing girl picture is 200 x 636 with her feet at y 632; drawn STAND_H units tall.
const STAND_H = 182, STAND_K = STAND_H / 632;

// ---------- the levels ----------
// Each adds one new thing to dodge or catch. Times are generous: an easy pace gets there with time to spare.
const LEVELS = [
  { name: 'Snowy Hills', len: 9000, time: 40, mix: { cloud: 7 }, house: { wall: '#7fb0de', roof: '#5d6f9e', trim: '#fff' }, pet: 'cat',
    who: 'A kitty', say: 'Meow! Mima and Papa? They don\'t live here. Their house has a round tower!' },
  { name: 'Pine Forest', len: 10500, time: 45, mix: { cloud: 4, pine: 7, clock: 1 }, house: { wall: '#f2a7c3', roof: '#8a4a6a', trim: '#fff' }, pet: 'puppy',
    who: 'A puppy', say: 'Woof woof! Not here! Look for a big house with a red brick chimney.' },
  { name: 'Bouncy Clouds', len: 11500, time: 50, mix: { cloud: 2, bob: 8, pine: 3, clock: 2 }, house: { wall: '#9fd6a8', roof: '#4e7a58', trim: '#fff' }, pet: 'owl',
    who: 'An owl', say: 'Hoo-hoo! Keep flying! Their big porch has a wreath on the door.' },
  { name: 'Snow Geese', len: 12500, time: 55, mix: { cloud: 3, goose: 9, pine: 3, clock: 2 }, house: { wall: '#f6d77a', roof: '#a0662f', trim: '#fff' }, pet: 'bunny',
    who: 'A bunny', say: 'You\'re so close! Follow the stars to the very big house!' },
  { name: "Mima & Papa's House", len: 14000, time: 65, mix: { cloud: 3, bob: 3, goose: 4, pine: 4, clock: 3 }, final: true }
];

// ---------- sound ----------
let AC = null, master;
function audio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = AC.createGain(); master.gain.value = save.muted ? 0 : 0.8; master.connect(AC.destination);
  const b = AC.createBuffer(1, 1, 22050), s = AC.createBufferSource(); s.buffer = b; s.connect(AC.destination); s.start(0);
}
function tone(f, when, dur, type, vol, f2) {
  if (!AC || save.muted) return;
  const t = AC.currentTime + (when || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
const bell = (f, w, v) => { tone(f, w, 0.6, 'sine', v || 0.16); tone(f * 2.76, w, 0.25, 'sine', (v || 0.16) * 0.25); };
let starNote = 0;
const SFX = {
  star() { const sc = [1047, 1175, 1319, 1568, 1760, 2093]; bell(sc[starNote++ % sc.length], 0, 0.13); },
  clock() { [880, 1320, 1760].forEach((f, i) => bell(f, i * 0.07, 0.14)); },
  bump() { tone(220, 0, 0.3, 'triangle', 0.3, 90); tone(130, 0.03, 0.25, 'sine', 0.25, 70); },
  knock() { [0, 0.22, 0.44].forEach(w => tone(150, w, 0.1, 'triangle', 0.4, 90)); },
  door() { [523, 659, 784].forEach((f, i) => bell(f, 0.6 + i * 0.1, 0.12)); },
  over() { [784, 659, 523, 392].forEach((f, i) => tone(f, i * 0.16, 0.35, 'triangle', 0.15)); },
  yay() { [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => bell(f, i * 0.1, 0.15)); },
  tick() { tone(1400, 0, 0.05, 'square', 0.04); },
  tap() { tone(880, 0, 0.07, 'sine', 0.12); },
  love() { [1319, 1568, 1760].forEach((f, i) => bell(f, i * 0.09, 0.1)); },
  step() { tone(520 + Math.random() * 60, 0, 0.06, 'sine', 0.06); },
  hop() { tone(440, 0, 0.18, 'sine', 0.12, 880); },
  note(b) { const tune = [784, 880, 1047, 880, 784, 659, 784, 523]; bell(tune[b % tune.length], 0, 0.06); },
  pop() { tone(180 + Math.random() * 80, 0, 0.25, 'triangle', 0.12, 60); },
  snap() { tone(2400, 0, 0.03, 'square', 0.05); tone(1200, 0.05, 0.04, 'square', 0.04); [523, 659, 784, 1047].forEach((f, i) => bell(f, 0.15 + i * 0.03, 0.12)); }
};
function setMuteIcon() {
  $('muteBtn').innerHTML = save.muted
    ? '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4Z" fill="#123a78"/><path d="M17 9l5 6M22 9l-5 6" stroke="#123a78" stroke-width="2.4" stroke-linecap="round"/></svg>'
    : '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4Z" fill="#123a78"/><path d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.5 8.5 0 0 1 0 12" stroke="#123a78" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
}
// Buttons over the game answer the moment a finger touches them, not when iOS gets round to a click.
function quickTap(el, fn) {
  let at = 0;
  el.addEventListener('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); e.stopPropagation(); at = Date.now(); fn(); });
  el.addEventListener('click', () => { if (Date.now() - at > 800) fn(); });
}
let leaving = false;
function goHome() {
  if (leaving) return; leaving = true;
  if (window.ldShow) ldShow(home.getAttribute('data-loading'), home.getAttribute('data-loading-pic'));
  location.href = home.href;
  setTimeout(() => { leaving = false; }, 4000);
}
home.addEventListener('click', e => e.preventDefault());
quickTap(home, goHome);
addEventListener('pageshow', () => { leaving = false; });
quickTap($('muteBtn'), () => { save.muted = !save.muted; persist(); setMuteIcon(); audio(); if (master) master.gain.value = save.muted ? 0 : 0.8; });
setMuteIcon();

// ---------- canvas and view ----------
// The world is 1000 units tall; the snow is at GY. The screen shows as much width as its shape allows.
const cv = $('cv'), c = cv.getContext('2d');
const GY = 900, TOP = 150;
let W = 0, H = 0, DPR = 1, K = 1, VW = 1333, skyBmp = null;
function resize() {
  const w = innerWidth, h = innerHeight;
  if (w === W && h === H) return;
  W = w; H = h; DPR = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  K = H / 1000; VW = W / K;
  skyBmp = makeSky();
  scrollTo(0, 0);
}
// The sky never moves, so it is painted once into a bitmap: gradient, glowing ribbons of northern lights, stars and the moon.
function makeSky() {
  const b = document.createElement('canvas'); b.width = cv.width; b.height = cv.height;
  const x = b.getContext('2d'); x.scale(DPR * K, DPR * K);
  const g = x.createLinearGradient(0, 0, 0, 1000);
  g.addColorStop(0, '#0a1440'); g.addColorStop(0.4, '#16306e'); g.addColorStop(0.78, '#3f86c4'); g.addColorStop(1, '#a9def5');
  x.fillStyle = g; x.fillRect(0, 0, VW, 1000);
  x.save(); x.filter = 'blur(26px)'; x.lineCap = 'round';
  x.strokeStyle = 'rgba(143,240,214,.16)'; x.lineWidth = 70; x.beginPath(); x.moveTo(-50, 190); x.bezierCurveTo(VW * .2, 90, VW * .35, 250, VW * .56, 150); x.bezierCurveTo(VW * .75, 60, VW * .9, 110, VW + 60, 170); x.stroke();
  x.strokeStyle = 'rgba(182,166,255,.14)'; x.lineWidth = 50; x.beginPath(); x.moveTo(-50, 250); x.bezierCurveTo(VW * .25, 170, VW * .4, 300, VW * .62, 210); x.bezierCurveTo(VW * .8, 140, VW * .9, 190, VW + 60, 240); x.stroke();
  x.restore();
  const r = rng(3);
  for (let i = 0; i < VW * 0.09; i++) { x.globalAlpha = 0.4 + r() * 0.6; x.fillStyle = '#fff'; x.beginPath(); x.arc(r() * VW, r() * 560, r() * 1.6 + 0.4, 0, TAU); x.fill(); }
  x.globalAlpha = 1;
  const mx = VW - 230, my = 190;
  const mg = x.createRadialGradient(mx, my, 50, mx, my, 170); mg.addColorStop(0, 'rgba(233,247,255,.35)'); mg.addColorStop(1, 'rgba(233,247,255,0)');
  x.fillStyle = mg; x.beginPath(); x.arc(mx, my, 170, 0, TAU); x.fill();
  x.fillStyle = '#f6fbff'; x.beginPath(); x.arc(mx, my, 60, 0, TAU); x.fill();
  x.fillStyle = '#dfeaf4'; x.beginPath(); x.arc(mx - 18, my - 10, 9, 0, TAU); x.fill(); x.beginPath(); x.arc(mx + 20, my + 22, 6, 0, TAU); x.fill();
  return b;
}
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));
resize();

// ---------- background layers (move slower than the ground, so the world has depth) ----------
const hillY = (x, seed, amp) => Math.sin(x * 0.0021 + seed) * amp + Math.sin(x * 0.0057 + seed * 2.3) * amp * 0.45;
function drawHills(cam) {
  // far ice-blue hills with little pine silhouettes
  const layers = [[0.15, 770, 40, '#9cc9ea', 1.3], [0.35, 820, 34, '#cfe9fa', 4.1]];
  for (const [p, base, amp, col, seed] of layers) {
    const off = cam * p;
    c.fillStyle = col; c.beginPath(); c.moveTo(0, 1000);
    for (let x = 0; x <= VW + 40; x += 40) c.lineTo(x, base + hillY(x + off, seed, amp));
    c.lineTo(VW + 40, 1000); c.closePath(); c.fill();
    // trees: one every 170 units of this layer, some skipped
    const step = 170, first = Math.floor(off / step) - 1;
    for (let i = first; i < first + VW / step + 3; i++) {
      const h = ((i * 7919) % 97) / 97; if (h < 0.35) continue;
      const tx = i * step - off + h * 60, ty = base + hillY(tx + off, seed, amp) + 6, th = (p < 0.2 ? 26 : 40) + h * 30;
      c.fillStyle = p < 0.2 ? 'rgba(90,140,190,.55)' : 'rgba(110,160,200,.6)';
      c.beginPath(); c.moveTo(tx, ty - th); c.lineTo(tx - th * 0.35, ty); c.lineTo(tx + th * 0.35, ty); c.fill();
      c.fillStyle = 'rgba(255,255,255,.8)';
      c.beginPath(); c.moveTo(tx, ty - th); c.lineTo(tx - th * 0.17, ty - th * 0.5); c.lineTo(tx + th * 0.17, ty - th * 0.5); c.fill();
    }
  }
}
function drawGround(cam) {
  c.fillStyle = '#eaf5fd'; c.beginPath(); c.moveTo(0, 1000);
  for (let x = 0; x <= VW + 40; x += 40) c.lineTo(x, GY - 10 + hillY(x + cam, 7.7, 10));
  c.lineTo(VW + 40, 1000); c.closePath(); c.fill();
  c.fillStyle = '#f7fcff'; c.beginPath(); c.moveTo(0, 1000);
  for (let x = 0; x <= VW + 40; x += 40) c.lineTo(x, GY + 40 + hillY(x * 1.3 + cam * 1.3, 2.2, 8));
  c.lineTo(VW + 40, 1000); c.closePath(); c.fill();
}
// falling snow, in screen space; it streams past faster while the carpet flies
const flakes = []; { const r = rng(21); for (let i = 0; i < 70; i++) flakes.push({ x: r() * 2400, y: r() * 1000, z: 0.3 + r() * 0.7, ph: r() * TAU }); }
function drawSnow(dt, push) {
  c.fillStyle = '#fff';
  for (const f of flakes) {
    f.y += (30 + f.z * 50) * dt; f.x -= (push * f.z * 0.9 + 10) * dt; f.ph += dt;
    if (f.y > 1010) { f.y = -10; f.x = Math.random() * VW; }
    if (f.x < -10) f.x += VW + 20; if (f.x > VW + 10) f.x -= VW + 20;
    c.globalAlpha = 0.35 + f.z * 0.55; c.beginPath(); c.arc(f.x + Math.sin(f.ph) * 6, f.y, 1.5 + f.z * 3, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
}

// ---------- things in the sky ----------
function drawStar(x, y, r, t) {
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 3 + x) * 0.15);
  const hg = c.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.7); hg.addColorStop(0, 'rgba(255,236,150,.55)'); hg.addColorStop(1, 'rgba(255,236,150,0)'); c.fillStyle = hg; c.beginPath(); c.arc(0, 0, r * 1.7, 0, TAU); c.fill();
  const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#fff2a8'); g.addColorStop(0.5, '#f6c443'); g.addColorStop(1, '#d8952a');
  starPath(c, 0, 0, r); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = '#c98a22'; c.stroke();
  c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-r * 0.25, -r * 0.35); c.lineTo(-r * 0.05, -r * 0.6); c.stroke();
  c.restore();
}
function drawClock(x, y, t) {
  c.save(); c.translate(x, y + Math.sin(t * 2.5) * 6);
  const hg = c.createRadialGradient(0, 0, 20, 0, 0, 52); hg.addColorStop(0, 'rgba(210,242,255,.6)'); hg.addColorStop(1, 'rgba(210,242,255,0)'); c.fillStyle = hg; c.beginPath(); c.arc(0, 0, 52, 0, TAU); c.fill();
  c.fillStyle = '#fff'; c.strokeStyle = '#2f7fd8'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 28, 0, TAU); c.fill(); c.stroke();
  c.strokeStyle = '#123a78'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -16); c.moveTo(0, 0); c.lineTo(11, 6); c.stroke();
  c.fillStyle = '#2f7fd8'; rr(c, -8, -42, 16, 9, 4); c.fill();
  c.fillStyle = '#fff'; c.font = '700 22px Fredoka,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = 5; c.strokeStyle = '#2f7fd8'; c.strokeText('+5', 0, 46); c.fillText('+5', 0, 46);
  c.restore();
}
function drawCloud(x, y, t, sleepy) {
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(233,246,255,.8)'; c.lineCap = 'round'; c.strokeStyle = 'rgba(233,246,255,.8)'; c.lineWidth = 5;
  for (let i = 0; i < 3; i++) { const ox = -30 + i * 30, oy = 36 + ((t * 60 + i * 13) % 30); c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox - 4, oy + 10); c.stroke(); }
  const puffs = [[0, 0, 80, 34, '#9fb3d1', 1], [-40, -18, 34, 0, '#b4c6e0'], [12, -32, 42, 0, '#c3d3ea'], [54, -8, 30, 0, '#b4c6e0']];
  for (const [px, py, rx, ry, col, ell] of puffs) { c.fillStyle = col; c.beginPath(); if (ell) c.ellipse(px, py, rx, ry, 0, 0, TAU); else c.arc(px, py, rx, 0, TAU); c.fill(); }
  // a sleepy little face, so clouds look like silly bumps, not scary ones
  c.strokeStyle = '#5a6f92'; c.lineWidth = 3.5;
  if (sleepy) { c.beginPath(); c.arc(-14, -6, 6, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke(); c.beginPath(); c.arc(16, -6, 6, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke(); }
  else { c.fillStyle = '#5a6f92'; c.beginPath(); c.arc(-14, -4, 4.5, 0, TAU); c.fill(); c.beginPath(); c.arc(16, -4, 4.5, 0, TAU); c.fill(); }
  c.beginPath(); c.arc(1, 10, 6, 1.1 * Math.PI, 1.9 * Math.PI, false); c.stroke();
  c.fillStyle = 'rgba(255,150,180,.45)'; c.beginPath(); c.arc(-28, 6, 6, 0, TAU); c.fill(); c.beginPath(); c.arc(30, 6, 6, 0, TAU); c.fill();
  c.restore();
}
function drawPine(x, h) {
  c.save(); c.translate(x, GY + 6);
  c.fillStyle = '#5a3f2e'; c.fillRect(-10, -h * 0.12, 20, h * 0.14);
  for (let i = 0; i < 4; i++) {
    const top = -h + i * h * 0.21, bot = top + h * 0.38, wd = h * (0.16 + i * 0.07);
    c.fillStyle = '#2f5a44'; c.beginPath(); c.moveTo(0, top); c.lineTo(-wd, bot); c.lineTo(wd, bot); c.fill();
    c.fillStyle = '#f3f9ff'; c.beginPath(); c.moveTo(0, top); c.lineTo(-wd * 0.6, top + h * 0.2); c.quadraticCurveTo(0, top + h * 0.16, wd * 0.6, top + h * 0.2); c.fill();
  }
  c.restore();
}
function drawGoose(x, y, t) {
  const fl = Math.sin(t * 9);
  c.save(); c.translate(x, y); c.lineJoin = 'round';
  c.fillStyle = '#dfe7ef'; c.beginPath(); c.moveTo(8, -2); c.quadraticCurveTo(30, -30 * fl - 4, 46, -46 * fl); c.quadraticCurveTo(30, -8, 20, 4); c.fill(); // far wing
  c.fillStyle = '#fff'; c.beginPath(); c.ellipse(10, 4, 34, 16, 0, 0, TAU); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-32, -6, -40, -14); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(-42, -16, 10, 0, TAU); c.fill();
  c.fillStyle = '#f39a3c'; c.beginPath(); c.moveTo(-50, -18); c.lineTo(-64, -13); c.lineTo(-50, -11); c.fill();
  c.fillStyle = '#1d1512'; c.beginPath(); c.arc(-44, -19, 2.4, 0, TAU); c.fill();
  c.fillStyle = '#f4f7fb'; c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(22, 30 * fl, 36, 40 * fl + 4); c.quadraticCurveTo(28, 6, 22, 2); c.fill(); // near wing
  c.fillStyle = '#c9d3de'; c.beginPath(); c.moveTo(42, 2); c.lineTo(54, -4); c.lineTo(52, 8); c.fill();
  c.restore();
}

// ---------- houses ----------
// The little houses at the end of levels 1 to 4. Each one is a cosy cottage in its own colour.
const COT = { w: 420, h: 420, door: 210 };
function drawCottage(x, L, open, t) {
  const s = L.house, y = GY + 4;
  c.save(); c.translate(x, y);
  const hg = c.createRadialGradient(210, -200, 60, 210, -200, 320); hg.addColorStop(0, 'rgba(255,217,138,.25)'); hg.addColorStop(1, 'rgba(255,217,138,0)'); c.fillStyle = hg; c.fillRect(-110, -520, 640, 640);
  // chimney with smoke
  c.fillStyle = '#a8483a'; c.fillRect(300, -400, 40, 90);
  c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 3; i++) { const p = (t * 0.4 + i / 3) % 1; c.beginPath(); c.arc(320 + p * 30, -410 - p * 90, 10 + p * 18, 0, TAU); c.globalAlpha = 0.6 * (1 - p); c.fill(); } c.globalAlpha = 1;
  c.fillStyle = '#f3f9ff'; rr(c, 294, -410, 52, 14, 7); c.fill();
  // walls
  c.fillStyle = s.wall; c.fillRect(30, -250, 360, 250);
  c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 2; for (let yy = -240; yy < 0; yy += 14) { c.beginPath(); c.moveTo(30, yy); c.lineTo(390, yy); c.stroke(); }
  // roof with deep snow
  c.fillStyle = s.roof; c.beginPath(); c.moveTo(0, -240); c.lineTo(210, -390); c.lineTo(420, -240); c.closePath(); c.fill();
  c.fillStyle = '#f3f9ff'; c.beginPath(); c.moveTo(-8, -236); c.lineTo(210, -398); c.lineTo(428, -236); c.quadraticCurveTo(400, -222, 380, -244); c.lineTo(210, -362); c.lineTo(40, -244); c.quadraticCurveTo(14, -222, -8, -236); c.fill();
  // round attic window
  c.fillStyle = s.trim; c.beginPath(); c.arc(210, -300, 30, 0, TAU); c.fill();
  c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(210, -300, 22, 0, TAU); c.fill();
  // windows
  for (const wx of [70, 290]) {
    c.fillStyle = s.trim; c.fillRect(wx - 6, -186, 72, 82);
    const g = c.createRadialGradient(wx + 30, -146, 5, wx + 30, -146, 50); g.addColorStop(0, '#fff1b8'); g.addColorStop(1, '#f0a948');
    c.fillStyle = g; c.fillRect(wx, -180, 60, 70);
    c.strokeStyle = s.trim; c.lineWidth = 5; c.beginPath(); c.moveTo(wx + 30, -180); c.lineTo(wx + 30, -110); c.moveTo(wx, -145); c.lineTo(wx + 60, -145); c.stroke();
    c.fillStyle = '#f3f9ff'; rr(c, wx - 10, -108, 80, 12, 6); c.fill();
  }
  // door (swings open to show warm light and whoever lives here)
  c.fillStyle = s.trim; c.fillRect(160, -176, 100, 176);
  c.fillStyle = '#ffe7a8'; c.fillRect(170, -166, 80, 166);
  if (open > 0) drawPet(L.pet, 210, -4, open, t);
  c.save(); c.translate(170, 0); c.scale(1 - open * 0.85, 1);
  c.fillStyle = '#7a3a2a'; c.fillRect(0, -166, 80, 166);
  c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 3; c.strokeRect(10, -150, 60, 60); c.strokeRect(10, -80, 60, 66);
  c.fillStyle = '#f2c14e'; c.beginPath(); c.arc(66, -80, 6, 0, TAU); c.fill();
  c.restore();
  // steps and snowy bushes
  c.fillStyle = '#c6beb2'; c.fillRect(150, -4, 120, 12); c.fillStyle = '#b8b0a4'; c.fillRect(140, 6, 140, 10);
  for (const bx of [80, 340]) { c.fillStyle = '#3c6a4a'; c.beginPath(); c.ellipse(bx, -14, 50, 26, 0, 0, TAU); c.fill(); c.fillStyle = '#f3f9ff'; c.beginPath(); c.ellipse(bx, -30, 42, 12, 0, 0, TAU); c.fill(); }
  c.restore();
}
// The friendly animals who answer the door, about 120 units tall, standing at (x, y).
function drawPet(kind, x, y, k, t) {
  c.save(); c.translate(x, y + (1 - k) * 30); c.scale(k, k);
  const bob = Math.sin(t * 4) * 3;
  const col = { cat: ['#9aa3ad', '#c9cfd6'], puppy: ['#c08a5a', '#f1dcc4'], owl: ['#9b7452', '#e8d2b4'], bunny: ['#f4f1ee', '#ffd9e4'] }[kind];
  // body
  c.fillStyle = col[0]; c.beginPath(); c.ellipse(0, -40, 34, 40, 0, 0, TAU); c.fill();
  c.fillStyle = col[1]; c.beginPath(); c.ellipse(0, -32, 20, 28, 0, 0, TAU); c.fill();
  // waving paw
  c.save(); c.translate(30, -60); c.rotate(-0.6 + Math.sin(t * 8) * 0.5); c.fillStyle = col[0]; rr(c, -8, -34, 16, 36, 8); c.fill(); c.restore();
  // head
  c.translate(0, -100 + bob);
  if (kind === 'cat') { c.fillStyle = col[0]; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 34, -14); c.lineTo(s * 30, -48); c.lineTo(s * 8, -30); c.fill(); } }
  if (kind === 'bunny') { for (const s of [-1, 1]) { c.save(); c.rotate(s * 0.18); c.fillStyle = col[0]; c.beginPath(); c.ellipse(s * 14, -56, 11, 34, 0, 0, TAU); c.fill(); c.fillStyle = col[1]; c.beginPath(); c.ellipse(s * 14, -56, 5, 24, 0, 0, TAU); c.fill(); c.restore(); } }
  if (kind === 'owl') { c.fillStyle = col[0]; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 34, -12); c.lineTo(s * 30, -40); c.lineTo(s * 14, -28); c.fill(); } }
  c.fillStyle = col[0]; c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.fill();
  if (kind === 'puppy') { c.fillStyle = '#8a5a34'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 36, 6, 12, 26, s * -0.3, 0, TAU); c.fill(); } }
  if (kind === 'owl') { c.fillStyle = col[1]; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 14, -2, 15, 0, TAU); c.fill(); } }
  c.fillStyle = col[1]; c.beginPath(); c.ellipse(0, 14, 18, 13, 0, 0, TAU); c.fill();
  c.fillStyle = '#1d1512'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 14, -2, kind === 'owl' ? 8 : 5.5, 0, TAU); c.fill(); }
  c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 14 + 2, -4, 2, 0, TAU); c.fill(); }
  if (kind === 'owl') { c.fillStyle = '#f2b33a'; c.beginPath(); c.moveTo(-6, 6); c.lineTo(6, 6); c.lineTo(0, 18); c.fill(); }
  else { c.fillStyle = kind === 'puppy' ? '#3a2418' : '#f08aa8'; c.beginPath(); c.ellipse(0, 9, 6, 4.5, 0, 0, TAU); c.fill();
    c.strokeStyle = '#5a3a2a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 13); c.quadraticCurveTo(-6, 20, -10, 16); c.moveTo(0, 13); c.quadraticCurveTo(6, 20, 10, 16); c.stroke(); }
  if (kind === 'cat') { c.strokeStyle = '#5d6670'; c.lineWidth = 1.6; for (const s of [-1, 1]) for (const d of [-4, 3]) { c.beginPath(); c.moveTo(s * 14, 12 + d / 2); c.lineTo(s * 36, 8 + d); c.stroke(); } }
  c.fillStyle = 'rgba(255,140,170,.45)'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 22, 10, 6, 0, TAU); c.fill(); }
  c.restore();
}
function drawBigHouse(x, t) {
  c.save();
  const g = c.createRadialGradient(x + HW / 2, GY - HH * 0.45, 40, x + HW / 2, GY - HH * 0.45, HW * 0.8);
  g.addColorStop(0, 'rgba(255,217,138,.22)'); g.addColorStop(1, 'rgba(255,217,138,0)');
  c.fillStyle = g; c.fillRect(x - HW * 0.3, GY - HH * 1.3, HW * 1.6, HH * 1.4);
  if (PIC.house.complete) c.drawImage(PIC.house, x, GY + 6 - HBASE, HW, HH);
  drawPine(x - 70, 300); drawPine(x + HW + 60, 360); drawPine(x + HW + 140, 260);
  c.restore();
}

// ---------- the carpet ----------
// Points on the carpet that bump into things (relative to its middle), and the girl sitting on it.
const BODY = [[-130, 4, 30], [-50, 4, 32], [30, 4, 32], [110, 4, 30], [-4, -64, 42]];
const car = { x: 300, y: 520, vx: 0, vy: 0, hurt: 0, tilt: 0, t: 0 };
const trail = [];
function drawCarpet(t, x, y, tilt, alpha, empty) {
  // sparkly trail of stars behind
  for (const p of trail) { c.globalAlpha = clamp(p.life, 0, 1) * 0.9; drawTwinkle(p.x - cam, p.y, p.r, p.col); }
  c.globalAlpha = alpha == null ? 1 : alpha;
  c.save(); c.translate(x, y); c.rotate(tilt);
  const pic = empty && PIC.empty.complete ? PIC.empty : PIC.carpet;
  if (pic.complete) c.drawImage(pic, -CX, -CY, CW, CH);
  c.restore(); c.globalAlpha = 1;
}
function drawTwinkle(x, y, r, col) { starPath(c, x, y, r, 4, 0.35); c.fillStyle = col; c.fill(); }

// ---------- game state ----------
let state = 'menu', lvl = 0, L = LEVELS[0], cam = 0, timeLeft = 0, got = 0, things = [], fx = [], tEnd = 0, lastTick = 0;
let levelStars = 0; // how many stars this level has
let touch = null; // how far the thumb pad's dot is pushed: x and y each from -1 to 1
function buildLevel(i) {
  L = LEVELS[i]; lvl = i;
  const r = rng(101 + i * 977);
  things = [];
  const bag = []; for (const k in L.mix) for (let n = 0; n < L.mix[k]; n++) bag.push(k);
  for (let n = bag.length - 1; n > 0; n--) { const j = Math.floor(r() * (n + 1)); [bag[n], bag[j]] = [bag[j], bag[n]]; }
  const start = 1500, end = L.len - 1300, step = (end - start) / bag.length;
  bag.forEach((k, n) => {
    const x = start + step * (n + 0.3 + r() * 0.4);
    if (k === 'cloud') things.push({ k, x, y: 260 + r() * 460, r: 70 });
    else if (k === 'bob') things.push({ k, x, y: 480, amp: 220, ph: r() * TAU, r: 70 });
    else if (k === 'pine') things.push({ k, x, h: 360 + r() * 160 });
    else if (k === 'goose') things.push({ k, x: x + 400, y: 260 + r() * 400, ph: r() * TAU, v: 160 + r() * 60, r: 40 });
    else if (k === 'clock') things.push({ k, x, y: 240 + r() * 300, r: 34 });
  });
  // stars: little arcs and lines between the obstacles, then a shape of stars before the house
  const pats = ['arc', 'line', 'wave', 'up', 'down'];
  for (let x = 900; x < L.len - 1500; x += 520 + r() * 260) {
    const p = pats[Math.floor(r() * pats.length)], y0 = 250 + r() * 450;
    for (let j = 0; j < 5; j++) {
      const sx = x + j * 70;
      const sy = p === 'arc' ? y0 - Math.sin(j / 4 * Math.PI) * 90 : p === 'wave' ? y0 + Math.sin(j * 1.3) * 60 : p === 'up' ? y0 + 60 - j * 30 : p === 'down' ? y0 - 60 + j * 30 : y0;
      if (blocked(sx, sy)) continue;
      things.push({ k: 'star', x: sx, y: clamp(sy, TOP + 30, GY - 90), r: 26 });
    }
  }
  // before a cottage: a rainbow arc of stars that comes down to blanket height, ready to land.
  // before Mima and Papa's house: a big heart of stars.
  if (L.final) {
    // stars spaced evenly along the heart's outline (the classic heart curve, sampled finely, then walked in equal steps)
    const cx = L.len - 880, cy = 470, k = 11, n = 16, pts = [];
    for (let j = 0; j <= 400; j++) { const t = j / 400 * TAU; pts.push([16 * Math.sin(t) ** 3, 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)]); }
    const acc = [0]; for (let j = 1; j < pts.length; j++) acc.push(acc[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]));
    for (let m = 0, j = 0; m < n; m++) { const want = acc[acc.length - 1] * m / n; while (acc[j] < want) j++; things.push({ k: 'star', x: cx + pts[j][0] * k, y: cy - pts[j][1] * k, r: 26 }); }
  } else {
    const x0 = L.len - 1200, x1 = L.len - 480, n = 9, top = 430 + (i % 2) * 60;
    for (let j = 0; j < n; j++) { const u = j / (n - 1); things.push({ k: 'star', x: lerp(x0, x1, u), y: lerp(640, 760, u) - Math.sin(u * Math.PI) * (lerp(640, 760, u) - top), r: 26 }); }
  }
  things.sort((a, b) => a.x - b.x);
  levelStars = things.filter(o => o.k === 'star').length;
}
function blocked(x, y) {
  for (const o of things) {
    if (o.k === 'pine') { if (Math.abs(x - o.x) < o.h * 0.4 && y > GY - o.h - 40) return true; }
    else if (o.k === 'bob') { if (Math.abs(x - o.x) < 160) return true; }
    else if (Math.hypot(x - o.x, y - o.y) < (o.r || 40) + 90) return true;
  }
  return false;
}
// Circles each obstacle bumps with, right now.
function shapes(o) {
  if (o.k === 'cloud' || o.k === 'bob') return [[o.x, o.y + 6, 46], [o.x - 44, o.y - 8, 30], [o.x + 48, o.y - 4, 28]];
  if (o.k === 'goose') return [[o.x, o.y, 34]];
  if (o.k === 'pine') { const a = []; for (let i = 0; i < 4; i++) a.push([o.x, GY - o.h * (0.86 - i * 0.2), o.h * (0.07 + i * 0.045)]); return a; }
  return [[o.x, o.y, o.r]];
}
function hits(o, extra) {
  for (const [bx, by, br] of BODY) for (const [sx, sy, sr] of shapes(o)) {
    if (Math.hypot(car.x + bx - sx, car.y + by - sy) < br + sr + (extra || 0)) return true;
  }
  return false;
}

// ---------- screens ----------
const screens = ['menu', 'pause', 'msg', 'blankets'];
function show(id) { screens.forEach(s => $(s).classList.toggle('on', s === id)); }
function fmt(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
let toastT = 0;
function toast(msg, secs) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); toastT = secs || 3; }
const STAR_SVG = '<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 16.9 5.9 20.4l1.5-6.8L2.2 9l6.9-.7Z" fill="#f6c443" stroke="#d8952a" stroke-width="1.2" stroke-linejoin="round"/></svg>';
const LOCK_SVG = '<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3" fill="#123a78"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="#123a78" stroke-width="2.6" fill="none"/></svg>';
const HOUSE_SVG = '<svg viewBox="0 0 24 24"><path d="M3 11L12 3l9 8v10h-6v-6H9v6H3Z" fill="#a8483a"/></svg>';
let pickLvl = 0;
function menu() {
  state = 'menu'; document.body.classList.remove('playing'); show('menu');
  pickLvl = Math.min(save.open, LEVELS.length) - 1;
  if (save.found && save.open > LEVELS.length) pickLvl = LEVELS.length - 1;
  drawLevels();
  $('menuSub').textContent = save.found ? 'You found Mima and Papa! Fly again any time.' : 'Fly to find Mima and Papa!';
  car.x = cam + VW * 0.32; car.y = 560; car.vx = car.vy = 0;
}
function drawLevels() {
  $('levels').innerHTML = LEVELS.map((l, i) => {
    const open = i < save.open, b = save.best[i];
    return `<button class="lv${open ? '' : ' locked'}${i === pickLvl ? ' sel' : ''}" data-i="${i}" aria-label="Level ${i + 1}: ${l.name}${open ? '' : ' (locked)'}">
      ${open ? (l.final ? HOUSE_SVG : `<b>${i + 1}</b>`) : LOCK_SVG}<span>${l.name}</span><i>${b != null ? STAR_SVG.replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-2px"') + ' ' + b : '&nbsp;'}</i></button>`;
  }).join('');
}
$('levels').addEventListener('click', e => {
  const b = e.target.closest('.lv'); if (!b) return; const i = +b.dataset.i;
  audio(); SFX.tap();
  if (i >= save.open) { toast('Finish level ' + i + ' first!', 2); return; }
  pickLvl = i; drawLevels(); start(i);
});
function start(i) {
  audio(); buildLevel(i);
  state = 'play'; document.body.classList.add('playing'); show(null);
  cam = 0; car.x = 330; car.y = 520; car.vx = car.vy = 0; car.hurt = 0; trail.length = 0; fx.length = 0;
  timeLeft = L.time; got = 0; lastTick = 0;
  if (i === 0) { save.jar = 0; save.jarMax = 0; persist(); } // a new trip starts with an empty jar
  $('levelName').textContent = (i + 1) + '. ' + L.name; $('stars').textContent = save.jar;
  toast(i === 0 ? 'Drag the blue dot to fly. Find the house before the clock runs out!' : L.final ? 'Mima and Papa\'s house is at the end!' : 'Level ' + (i + 1) + ': ' + L.name, 4);
}
quickTap($('flyBtn'), () => { SFX.tap(); start(pickLvl); });
// the blanket picker: her blankets, locked ones greyed with how many more stars they need
function drawBlankets() {
  $('blTotal').textContent = save.total === 1 ? 'You have caught 1 star.' : 'You have caught ' + save.total + ' stars.';
  $('blGrid').innerHTML = ORDER.map(id => {
    const open = unlocked(id), more = need(id) - save.total;
    return `<button class="bl${open ? '' : ' locked'}${id === save.blanket ? ' sel' : ''}" data-id="${id}" aria-label="${BLANKETS[id]}${open ? '' : ' (locked)'}">
      <img src="carpet-${id}-${ME}.png" alt=""><span>${BLANKETS[id]}</span><i>${open ? (id === save.blanket ? 'Flying it!' : '&nbsp;') : LOCK_SVG + ' ' + more + ' more ' + STAR_SVG.replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px"')}</i></button>`;
  }).join('');
}
$('blGrid').addEventListener('click', e => {
  const b = e.target.closest('.bl'); if (!b) return; const id = b.dataset.id;
  audio(); SFX.tap();
  if (!unlocked(id)) { const m = need(id) - save.total; toast('Catch ' + m + ' more star' + (m === 1 ? '' : 's') + ' to unlock it!', 2.5); return; }
  setBlanket(id); drawBlankets();
});
quickTap($('blanketBtn'), () => { SFX.tap(); drawBlankets(); show('blankets'); });
quickTap($('blDone'), () => { SFX.tap(); show('menu'); });
function pauseGame() { if (state !== 'play') return; state = 'pause'; document.body.classList.remove('playing'); show('pause'); touch = null; tid = null; padLights(); }
quickTap($('pauseBtn'), () => { SFX.tap(); pauseGame(); });
quickTap($('resumeBtn'), () => { SFX.tap(); state = 'play'; document.body.classList.add('playing'); show(null); });
quickTap($('quitBtn'), () => { SFX.tap(); menu(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
function message(title, text, stats, btns, top) {
  $('msg').classList.toggle('side', !!top);
  $('msgPic').hidden = true; $('msgNew').hidden = true; $('msg').querySelector('.card').classList.remove('hasnew');
  $('msgTitle').textContent = title; $('msgText').textContent = text;
  $('msgStats').innerHTML = stats.map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join('');
  const box = $('msgBtns'); box.innerHTML = '';
  for (const [label, cls, fn] of btns) { const b = document.createElement('button'); b.className = cls; b.textContent = label; quickTap(b, () => { SFX.tap(); fn(); }); box.appendChild(b); }
  show('msg');
}

// ---------- input: the thumb pad in the bottom right ----------
// She touches the pad and drags the way she wants to fly. touch = {x, y}, each from -1 to 1 (right and down are +).
// The pad is a plain circle; its dot follows her thumb, and up-and-right drags fly up and right together.
// It keeps steering if her thumb slides off the pad, until she lets go. Letting go makes the carpet hover.
const pad = $('pad'), padHit = $('padHit');
let tid = null;
function setTouch(e) {
  const r = pad.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width * 0.62;
  let x = (e.clientX - cx) / R, y = (e.clientY - cy) / R; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
  touch = { x, y }; padLights();
}
function padLights() {
  const t = touch || { x: 0, y: 0 };
  pad.classList.toggle('on', !!touch);
  pad.querySelector('.knob').style.transform = `translate(${(t.x * 80).toFixed(1)}%, ${(t.y * 80).toFixed(1)}%)`;
}
padHit.addEventListener('pointerdown', e => { audio(); e.preventDefault(); if (state !== 'play') return; tid = e.pointerId; try { padHit.setPointerCapture(tid); } catch (er) {} setTouch(e); });
padHit.addEventListener('pointermove', e => { if (e.pointerId === tid && state === 'play') setTouch(e); });
const up = e => { if (e.pointerId === tid) { touch = null; tid = null; padLights(); } };
padHit.addEventListener('pointerup', up); padHit.addEventListener('pointercancel', up); padHit.addEventListener('lostpointercapture', up);
cv.addEventListener('pointerdown', e => { audio(); easterTap(e.clientX / K + cam, e.clientY / K); });
// arrow keys too, for a keyboard
const keys = {};
addEventListener('keydown', e => { if (!/^Arrow/.test(e.key) || state !== 'play') return; keys[e.key] = 1; keyPad(); e.preventDefault(); });
addEventListener('keyup', e => { if (!/^Arrow/.test(e.key)) return; delete keys[e.key]; keyPad(); });
function keyPad() { if (tid != null) return; const x = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), y = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0); touch = x || y ? { x, y } : null; padLights(); }

// ---------- each frame ----------
const STOP = () => L.len - 340; // the carpet is steered down to the house from here
function update(dt, t) {
  car.t += dt;
  if (state === 'menu' || state === 'msg' && !tEnd) {
    cam += 90 * dt; car.x = cam + VW * 0.32; car.y = 720 + Math.sin(t * 1.3) * 22; car.tilt = Math.sin(t * 1.3 + 1) * 0.03;
    spawnTrail(dt, 1); return;
  }
  if (state === 'pause') return;
  if (state === 'play') {
    timeLeft -= dt;
    if (timeLeft <= 10 && Math.ceil(timeLeft) !== lastTick) { lastTick = Math.ceil(timeLeft); if (timeLeft > 0) SFX.tick(); }
    // steering: the further the pad's dot is pushed, the faster she flies that way; let go to slow down and hover
    let ax = 0, ay = 0;
    if (car.hurt > 0) car.hurt -= dt;
    if (touch && car.hurt < 0.5) {
      const wantVx = touch.x > 0 ? touch.x * 620 : touch.x * 280, wantVy = touch.y * 650;
      const k = Math.min(1, dt * 5); car.vx += (wantVx - car.vx) * k; car.vy += (wantVy - car.vy) * k;
    } else { const k = Math.exp(-dt * 2.2); car.vx *= k; car.vy *= k; ay = Math.sin(t * 2) * 30; }
    car.x += car.vx * dt; car.y += (car.vy + ay) * dt;
    car.x = clamp(car.x, Math.max(260, cam + 190), STOP()); car.y = clamp(car.y, TOP + 70, GY - 80);
    car.tilt = lerp(car.tilt, clamp(car.vy / 2600, -0.18, 0.18) + (car.hurt > 0 ? Math.sin(car.hurt * 30) * 0.12 : 0), Math.min(1, dt * 8));
    // things
    for (const o of things) {
      if (o.gone) continue;
      if (o.x < cam - 300 || o.x > cam + VW + 600) { if (o.k === 'goose' && o.x < cam + VW + 600 && o.x > cam) {} else continue; }
      if (o.k === 'bob') o.y = 470 + Math.sin(t * 1.4 + o.ph) * o.amp;
      if (o.k === 'goose' && o.x < cam + VW + 300) { o.x -= o.v * dt; o.y += Math.sin(t * 2 + o.ph) * 40 * dt; }
      if (o.k === 'star' || o.k === 'clock') {
        if (hits(o, 14)) {
          o.gone = true;
          if (o.k === 'star') { got++; $('stars').textContent = save.jar + got; SFX.star(); burst(o.x, o.y, '#ffe28a', 8); }
          else { timeLeft += 5; SFX.clock(); burst(o.x, o.y, '#bfeaff', 12); pop(o.x, o.y, '+5 seconds!'); }
        }
      } else if (car.hurt <= 0 && hits(o)) {
        car.hurt = 1.1; car.vx = -320; car.vy = (car.y < (o.y || GY - o.h / 2) ? -260 : 260); SFX.bump(); burst(car.x, car.y - 30, '#ffffff', 10);
      }
    }
    if (car.x >= STOP() - 1) arrive();
    else if (timeLeft <= 0) timeUp();
  }
  if (state === 'arrive') {
    tEnd += dt;
    // the carpet floats down in front of the house; then a knock, and the door opens
    // once the summary card shows on the right, everything slides left to make room for it
    const tx = L.len - (arriveFlags.card ? (L.final ? 60 : 170) : L.final ? 240 : 250), ty = GY - 90;
    car.x = lerp(car.x, tx, Math.min(1, dt * 2.4)); car.y = lerp(car.y, ty, Math.min(1, dt * 2.4)); car.tilt = lerp(car.tilt, 0, dt * 3);
    if (tEnd > 1.3 && !arriveFlags.knock) { arriveFlags.knock = 1; SFX.knock(); if (!L.final) SFX.door(); }
    if (L.final && tEnd > 1.9 && !arriveFlags.yay) { arriveFlags.yay = 1; SFX.yay(); }
    if (L.final && tEnd > 1.9 && !arriveFlags.boom) { arriveFlags.boom = 1; confettiBoom(); }
    if (L.final && tEnd > 1.9 && Math.random() < dt * 4) hearts();
    if (tEnd > (L.final ? 4.6 : 3.6) && !arriveFlags.card) { arriveFlags.card = 1; endCard(); }
    if (L.final) { easterUpdate(); jarUpdate(dt); }
  }
  // camera follows the carpet, and stops with the whole house in view
  const camMax = L.len - 470, want = state === 'arrive' ? (arriveFlags.card ? L.len - (L.final ? 250 : 300) : camMax) : clamp(car.x - VW * 0.3, 0, camMax);
  cam = lerp(cam, want, Math.min(1, dt * (state === 'arrive' ? 2 : 6)));
  spawnTrail(dt, Math.min(1, Math.abs(car.vx) / 400 + 0.2));
}
let arriveFlags = {}, newBlankets = [];
function arrive() {
  state = 'arrive'; tEnd = 0; arriveFlags = {}; touch = null; tid = null; padLights(); document.body.classList.remove('playing');
  const was = save.best[lvl]; save.best[lvl] = Math.max(was || 0, got);
  if (save.open < lvl + 2) save.open = lvl + 2;
  if (L.final) save.found = (save.found || 0) + 1;
  // the stars from this level go in the jar; at the big house the jar is given to Mima and Papa and starts again empty
  save.jar += got; save.jarMax += levelStars;
  const had = ORDER.filter(unlocked); save.total += got; newBlankets = ORDER.filter(id => unlocked(id) && !had.includes(id));
  if (L.final) { gift = { n: save.jar, max: Math.max(1, save.jarMax) }; gift.tier = giftTier(gift); save.jar = 0; save.jarMax = 0; }
  persist();
}
function endCard() {
  const left = Math.max(0, Math.ceil(timeLeft));
  endCardInner(left);
  // a blanket unlocked on this level: show it on the card, with a button to switch to it right away
  const nb = newBlankets[newBlankets.length - 1], pic = $('msgPic'), news = $('msgNew');
  if (nb) {
    news.textContent = 'New blanket: ' + BLANKETS[nb] + '!'; news.hidden = false; $('msg').querySelector('.card').classList.add('hasnew');
    pic.src = 'carpet-' + nb + '-' + ME + '.png'; pic.alt = BLANKETS[nb] + ' blanket'; pic.hidden = false;
    const b = document.createElement('button'); b.className = 'mid'; b.textContent = 'Use it!';
    quickTap(b, () => { SFX.tap(); setBlanket(nb); b.textContent = 'Using it!'; b.disabled = true; burst(car.x, car.y - 40, '#ffe28a', 16); });
    $('msgBtns').insertBefore(b, $('msgBtns').children[1] || null);
    SFX.clock(); burst(car.x, car.y - 80, '#ffffff', 20);
  }
}
function endCardInner(left) {
  if (L.final) {
    const g = gift, more = g.tier < 3 ? ' Fill the jar fuller next time for an even bigger surprise!' : '';
    const text = !g.n ? 'Big hugs at the big house! They were waiting for you the whole time. Catch stars on the way to fill a jar for them!'
      : 'You brought them a jar of ' + g.n + (g.n === 1 ? ' star! ' : ' stars! ') + SURPRISE[g.tier] + more;
    message('You found Mima and Papa!', text, [[g.n, 'stars in the jar'], [fmt(left), 'time to spare']],
      [['Fly again', 'big', () => start(0)], ['Menu', 'mid', menu]], true);
  } else {
    message(L.who + ' opened the door!', '“' + L.say + '”', [[got, 'stars caught'], [save.jar, 'in the jar'], [fmt(left), 'time to spare']],
      [['Next level', 'big', () => start(lvl + 1)], ['Menu', 'mid', menu]], true);
  }
}
function timeUp() {
  state = 'msg'; tEnd = 1; touch = null; tid = null; padLights(); document.body.classList.remove('playing'); SFX.over();
  const far = Math.round(clamp((car.x - 330) / (STOP() - 330), 0, 1) * 100);
  message('Oops, out of time!', far > 60 ? 'The house was so close! Fly fast and grab the clocks for extra time.' : 'Drag the blue dot all the way to the right to fly your fastest.',
    [[far + '%', 'of the way']], [['Try again', 'big', () => start(lvl)], ['Menu', 'mid', menu]]);
}

// ---------- sparkles ----------
let trailAcc = 0;
function spawnTrail(dt, amt) {
  trailAcc += dt * 26 * amt;
  while (trailAcc > 1) { trailAcc--; trail.push({ x: car.x - CW * 0.47 + Math.random() * 20, y: car.y - 20 + Math.random() * 50, r: 3 + Math.random() * 6, life: 1, col: ['#fff', '#ffe28a', '#bfeaff'][Math.floor(Math.random() * 3)], vx: -40 - Math.random() * 60 }); }
  for (const p of trail) { p.life -= dt * 1.2; p.x += p.vx * dt; }
  while (trail.length && trail[0].life <= 0) trail.shift();
}
function burst(x, y, col, n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = 120 + Math.random() * 200; fx.push({ k: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.6, col }); } }
function pop(x, y, text) { fx.push({ k: 'text', x, y, vx: 0, vy: -60, life: 1.4, text }); }
// One big confetti explosion from in front of Mima and Papa; it all fades away over five seconds.
const BOOM = 5;
function confettiBoom() {
  const cols = ['#ff78b2', '#ffd23f', '#6ad1ff', '#9b63e6', '#4fc07f', '#ff6b7c', '#ffffff'], x = L.len + HDOOR - 60, y = GY - 220;
  for (let i = 0; i < 320; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.5, s = 500 + Math.random() * 1100;
    fx.push({ k: 'conf', x: x + (Math.random() - 0.5) * 40, y: y + (Math.random() - 0.5) * 40, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: BOOM, col: cols[i % cols.length], rot: Math.random() * TAU, spin: (Math.random() - 0.5) * 16, w: 14 + Math.random() * 10 });
  }
}
function hearts() { const gx = L.len + HDOOR - 60; fx.push({ k: 'heart', x: gx + (Math.random() - 0.5) * 300, y: GY - 200, vx: (Math.random() - 0.5) * 30, vy: -70 - Math.random() * 40, life: 2.5 }); }
// ---------- the star jar ----------
// The stars she catches on the whole trip go in a jar. At the big house she gives it to Mima and Papa,
// and the fuller it is, the bigger the surprise: 1 Papa juggles stars, 2 a dance party, 3 a dance party and fireworks.
let gift = { n: 0, max: 1, tier: 0 };
const SURPRISE = ['', 'Papa juggles stars for you!', 'Mima and Papa throw a dance party!', 'A dance party AND fireworks over the big house!'];
function giftTier(g) { if (!g.n) return 0; const f = g.n / g.max; return f >= 0.6 ? 3 : f >= 0.3 ? 2 : 1; }
const PARTY_LEN = 12;
const JAR_T = 2.5, JAR_FLY = 0.9, PARTY_T = 3.6; // when the jar flies over, and when the surprise starts (seconds after arriving)
const jarSpot = () => ({ x: grandX() - 150, y: GY + 12 }); // on the snow just left of Mima
function jarNow() {
  if (!L.final || !gift.n || tEnd < JAR_T) return null;
  const u = clamp((tEnd - JAR_T) / JAR_FLY, 0, 1), to = jarSpot();
  const from = arriveFlags.jarFrom || (arriveFlags.jarFrom = { x: car.x + 10, y: car.y - 30 });
  const e = u * u * (3 - 2 * u);
  return { x: lerp(from.x, to.x, e), y: lerp(from.y, to.y, e) - Math.sin(u * Math.PI) * 140, landed: u >= 1, spin: (1 - u) * Math.sin(u * 9) * 0.3 };
}
function partyT() { return gift.n && tEnd > PARTY_T ? tEnd - PARTY_T : -1; }
function jarUpdate(dt) {
  if (!gift.n) return;
  const j = jarNow();
  if (j && j.landed && !arriveFlags.jarIn) { arriveFlags.jarIn = 1; SFX.clock(); burst(j.x, j.y - 40, '#ffe28a', 14); }
  const p = partyT(); if (p < 0) return;
  if (!arriveFlags.party) { arriveFlags.party = 1; SFX.yay(); }
  if (p > PARTY_LEN) return; // the music and fireworks play for a while, then it all settles down
  if (gift.tier >= 2) { // a little tune, over and over, with music notes floating up
    const beat = Math.floor(p / 0.3); if (beat !== arriveFlags.beat) { arriveFlags.beat = beat; SFX.note(beat); if (beat % 2 === 0) note(); }
  }
  if (gift.tier >= 3) { // fireworks over the house
    if (arriveFlags.fwAt == null || p > arriveFlags.fwAt) { arriveFlags.fwAt = p + 0.7 + Math.random() * 0.6; firework(); }
  }
}
function note() { const gx = grandX(); fx.push({ k: 'note', x: gx + (Math.random() - 0.5) * 360, y: GY - 260, vx: (Math.random() - 0.5) * 40, vy: -80 - Math.random() * 40, life: 2.2, col: ['#ff78b2', '#6ad1ff', '#ffd23f', '#9b63e6'][Math.floor(Math.random() * 4)], two: Math.random() < 0.5 }); }
function firework() {
  const x = L.len + 80 + Math.random() * 440, y = 160 + Math.random() * 220;
  fx.push({ k: 'rocket', x, y: GY - 300, vx: 0, vy: 0, life: 9, ty: y, t: 0 });
}
function fireworkPop(x, y) {
  const cols = ['#ff78b2', '#ffd23f', '#6ad1ff', '#9b63e6', '#4fc07f', '#ffffff'], col = cols[Math.floor(Math.random() * cols.length)];
  for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, s = 230 + Math.random() * 60; fx.push({ k: 'fw', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1.4, col }); }
  SFX.pop();
}
// a glass jar with a gold lid, filled with glowing stars; feet at (x, y)
function drawJar(x, y, fill, t, spin) {
  c.save(); c.translate(x, y); c.rotate(spin || 0); c.scale(1.3, 1.3);
  const w = 64, h = 80, top = -h;
  c.fillStyle = 'rgba(59,74,99,.2)'; c.beginPath(); c.ellipse(0, 2, 36, 7, 0, 0, TAU); c.fill();
  // glow
  const gl = c.createRadialGradient(0, -36, 4, 0, -36, 70); gl.addColorStop(0, 'rgba(255,226,138,' + (0.35 + 0.15 * Math.sin(t * 4)) + ')'); gl.addColorStop(1, 'rgba(255,226,138,0)');
  c.fillStyle = gl; c.fillRect(-80, -110, 160, 150);
  const body = () => { c.beginPath(); c.moveTo(-18, top + 12); c.lineTo(-18, top + 18); c.quadraticCurveTo(-w / 2, top + 22, -w / 2, top + 40); c.lineTo(-w / 2, -10); c.quadraticCurveTo(-w / 2, 0, -w / 2 + 10, 0); c.lineTo(w / 2 - 10, 0); c.quadraticCurveTo(w / 2, 0, w / 2, -10); c.lineTo(w / 2, top + 40); c.quadraticCurveTo(w / 2, top + 22, 18, top + 18); c.lineTo(18, top + 12); c.closePath(); };
  body(); c.fillStyle = 'rgba(225,244,255,.55)'; c.fill();
  // the stars inside, up to how full it is
  const lvl = -6 - (h - 24) * clamp(fill, 0.08, 1);
  c.save(); body(); c.clip();
  const g = c.createLinearGradient(0, lvl, 0, 0); g.addColorStop(0, '#ffe58f'); g.addColorStop(1, '#f2b632');
  c.fillStyle = g; c.fillRect(-w, lvl, 2 * w, -lvl + 2);
  const spots = [[-14, -14], [12, -20], [-4, -32], [16, -44], [-16, -48], [2, -58], [-10, -66]];
  for (let i = 0; i < spots.length; i++) { const [sx, sy] = spots[i]; if (sy < lvl + 4) continue; starPath(c, sx, sy, 6 + 1.5 * Math.sin(t * 3 + i), 5, 0.45); c.fillStyle = '#fffbe6'; c.fill(); }
  c.restore();
  body(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 4; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-w / 2 + 9, top + 42); c.lineTo(-w / 2 + 9, -16); c.stroke();
  c.fillStyle = '#e0b347'; rr(c, -22, top + 2, 44, 13, 4); c.fill(); c.fillStyle = '#c4952e'; c.fillRect(-22, top + 10, 44, 3);
  c.fillStyle = '#f6f1e8'; rr(c, -12, top - 6, 24, 9, 3); c.fill();
  c.restore();
}
// Papa juggling three stars over his head
function drawJuggle(p) {
  const h = grandHead(1), x = h.x - cam, y = h.y - 120;
  for (let i = 0; i < 3; i++) {
    const a = p * 4.2 + i * TAU / 3, sx = x + Math.cos(a) * 58, sy = y - Math.abs(Math.sin(a)) * 70 + 40;
    starPath(c, sx, sy, 20, 5, 0.45); c.fillStyle = '#ffd23f'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#d8952a'; c.stroke();
  }
}
// how Mima, Papa and the girl move to the music (who: -1 Mima, 1 Papa, 0 the girl)
function dance(who) {
  const p = partyT(); if (p < 0 || gift.tier < 2) return { y: 0, r: 0 };
  const k = Math.min(1, p / 0.5) * clamp(PARTY_LEN + 0.6 - p, 0, 1), b = p * Math.PI / 0.3; // one bounce a beat, until the music stops
  return { y: -Math.abs(Math.sin(b)) * 14 * k, r: Math.sin(b / 2 + who) * 0.08 * k };
}

// ---------- final screen easter eggs ----------
// Tap the girl: hearts float from her to Mima and Papa.
// Tap Mima or Papa: the girl hops off her blanket and walks over to stand between them, like a family portrait.
const grandX = () => L.len + HDOOR - 60; // the middle between Mima and Papa (world units)
function grandSpread() { const w = arriveFlags.walk; return w == null ? 0 : SPREAD * clamp((tEnd - w - 0.4) / 1.2, 0, 1); }
function grandHead(who) { return { x: grandX() + who * (GAP + grandSpread()) * GS, y: GY + 14 - 228 * GS }; }
// where the girl is now: on the blanket, or standing (feet on the ground) while she walks over
const HOP = 0.45, WALK_V = 230;
function girlNow() {
  const w = arriveFlags.walk;
  const seat = { x: car.x - 20, y: car.y + Math.sin(frameT * 2.2) * 5 + 8 };
  if (w == null) return { sitting: true, x: seat.x, y: seat.y };
  const t = tEnd - w, gx = grandX(), feet = GY + 12, startX = seat.x + 10;
  if (t < HOP) { const u = t / HOP; return { x: lerp(startX, startX + 40, u), y: lerp(seat.y + 10, feet, u) - Math.sin(u * Math.PI) * 70, hop: true }; }
  const dist = gx - (startX + 40), walkT = dist / WALK_V, u = clamp((t - HOP) / walkT, 0, 1);
  const x = lerp(startX + 40, gx, u), walking = u < 1;
  return { x, y: feet - (walking ? Math.abs(Math.sin((t - HOP) * 9)) * 12 : 0), walking, sway: walking ? Math.sin((t - HOP) * 9) * 0.06 : 0, there: !walking, tThere: t - HOP - walkT };
}
function sendLove() {
  const g = girlNow(), from = g.sitting ? { x: g.x + 10, y: g.y - 120 } : { x: g.x, y: g.y - STAND_H * 0.75 };
  for (let i = 0; i < 6; i++) {
    const to = grandHead(i % 2 ? 1 : -1);
    fx.push({ k: 'love', x: from.x, y: from.y, vx: 0, vy: 0, life: 9, t: -i * 0.12, dur: 1.1 + Math.random() * 0.3, x0: from.x, y0: from.y, tx: to.x + (Math.random() - 0.5) * 40, ty: to.y + (Math.random() - 0.5) * 30, arc: 90 + Math.random() * 120 });
  }
  SFX.love();
}
function easterTap(wx, wy) {
  // taps count as soon as Mima and Papa start coming out (they fade in from 1.4 s)
  if (!L.final || state !== 'arrive' || tEnd < 1.4) return;
  const g = girlNow(), gx = grandX();
  // the girl: on her blanket, the whole blanket counts too; standing, a box a bit bigger than her
  const onGirl = g.sitting ? Math.abs(wx - car.x) < CW / 2 + 10 && wy > car.y - 200 && wy < car.y + 80
    : Math.abs(wx - g.x) < 70 && wy > g.y - STAND_H - 40 && wy < g.y + 40;
  // Mima and Papa: their open arms and hands, hair and feet (and the jar at Mima's side)
  const half = (GAP + grandSpread() + 130) * GS;
  const onGrand = Math.abs(wx - gx) < half && wy > GY - 280 && wy < GY + 60;
  if (onGirl && !(onGrand && !g.sitting && Math.abs(wx - g.x) > 45)) { sendLove(); return; }
  if (!onGrand) return;
  if (arriveFlags.walk == null) { arriveFlags.walk = tEnd; SFX.hop(); }
  else { // she's already on her way or there: Mima and Papa send hearts back
    for (let i = 0; i < 4; i++) hearts();
    if (g.there) sendLove(); else SFX.love();
  }
}
function drawGrandparents() {
  const k = clamp((tEnd - 1.4) / 0.6, 0, 1); if (k <= 0) return;
  const gx = grandX() - cam, sp = grandSpread(), sc = 0.8 + 0.2 * k;
  c.save(); c.globalAlpha = k; c.translate(gx, GY + 14); c.scale(sc, sc);
  const g = girlNow(), hug = g.there ? Math.max(0, Math.sin(Math.min(1, g.tThere / 0.5) * Math.PI)) * 6 : 0;
  for (const [pic, who] of [[PIC.mima, -1], [PIC.papa, 1]]) {
    if (!pic.complete) continue;
    const d = dance(who);
    c.save(); c.translate(who * (GAP + sp) * GS, -hug + d.y / sc); c.rotate(-who * hug * 0.006 + d.r);
    c.drawImage(pic, -GW / 2, -GFEET, GW, GH); c.restore();
  }
  c.restore();
}
function drawStanding() {
  if (arriveFlags.walk == null || !PIC.stand.complete) return;
  const g = girlNow(), w = 200 * STAND_K, h = 636 * STAND_K;
  const d = g.there ? dance(0) : { y: 0, r: 0 };
  c.save(); c.translate(g.x - cam, g.y + d.y); c.rotate((g.sway || 0) + d.r);
  c.fillStyle = 'rgba(59,74,99,.2)'; c.beginPath(); c.ellipse(0, 2, 34, 7, 0, 0, TAU); c.fill();
  c.drawImage(PIC.stand, -w / 2, -632 * STAND_K, w, h); c.restore();
}
function easterUpdate() {
  const w = arriveFlags.walk; if (w == null) return;
  const g = girlNow();
  if (g.walking) { const n = Math.floor((tEnd - w - HOP) * 9 / Math.PI); if (n !== arriveFlags.steps) { arriveFlags.steps = n; SFX.step(); } }
  if (g.there && !arriveFlags.portrait) {
    arriveFlags.portrait = 1; arriveFlags.flash = 1; SFX.snap();
    burst(grandX(), GY - 120, '#ffe28a', 16); burst(grandX(), GY - 120, '#ffffff', 10);
    for (let i = 0; i < 8; i++) hearts();
  }
}
function drawFx(dt) {
  for (const p of fx) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
    const x = p.x - cam;
    if (p.k === 'spark') { c.globalAlpha = clamp(p.life / 0.6, 0, 1); drawTwinkle(x, p.y, 7, p.col); p.vx *= 0.94; p.vy *= 0.94; }
    else if (p.k === 'text') { c.globalAlpha = clamp(p.life, 0, 1); c.font = '700 34px Fredoka,sans-serif'; c.textAlign = 'center'; c.lineWidth = 7; c.strokeStyle = '#123a78'; c.strokeText(p.text, x, p.y); c.fillStyle = '#fff'; c.fillText(p.text, x, p.y); }
    else if (p.k === 'conf') {
      // burst outward, slow down in the air, flutter down, and fade to nothing by the fifth second
      const drag = Math.exp(-dt * 2.2); p.vx *= drag; p.vy = p.vy * drag + 160 * dt; p.vx += Math.sin(p.rot * 0.7) * 30 * dt; p.rot += dt * p.spin;
      c.globalAlpha = clamp(p.life / BOOM, 0, 1) ** 0.7; c.save(); c.translate(x, p.y); c.rotate(p.rot); c.scale(1, Math.cos(p.rot * 1.7)); c.fillStyle = p.col; c.fillRect(-p.w / 2, -5, p.w, 10); c.restore();
    }
    else if (p.k === 'love') {
      // a heart sailing in an arc from the girl to Mima or Papa, growing as it goes, then a little sparkle
      p.t += dt; if (p.t < 0) continue;
      const u = Math.min(1, p.t / p.dur); p.x = lerp(p.x0, p.tx, u); p.y = lerp(p.y0, p.ty, u) - Math.sin(u * Math.PI) * p.arc;
      if (u >= 1) { p.life = 0; burst(p.x, p.y, '#ff8fb3', 6); continue; }
      c.globalAlpha = 1; heartPath(c, p.x - cam, p.y, 12 + 12 * u); c.fillStyle = '#ff5a8a'; c.fill();
    }
    else if (p.k === 'note') { c.globalAlpha = clamp(p.life, 0, 1); drawNote(x, p.y, p.col, p.two); p.vx += Math.sin(p.life * 4) * 20 * dt; }
    else if (p.k === 'rocket') {
      p.t += dt; p.y = lerp(GY - 300, p.ty, Math.min(1, p.t / 0.6));
      if (p.t >= 0.6) { p.life = 0; fireworkPop(p.x, p.y); continue; }
      c.globalAlpha = 1; c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(x, p.y, 5, 0, TAU); c.fill();
      c.globalAlpha = 0.5; c.fillStyle = '#ffd27a'; c.fillRect(x - 2, p.y, 4, 30);
    }
    else if (p.k === 'fw') { const dr = Math.exp(-dt * 1.8); p.vx *= dr; p.vy = p.vy * dr + 90 * dt; c.globalAlpha = clamp(p.life / 1.4, 0, 1); c.fillStyle = p.col; c.beginPath(); c.arc(x, p.y, 4.5, 0, TAU); c.fill(); }
    else if (p.k === 'heart') { c.globalAlpha = clamp(p.life, 0, 1); heartPath(c, x, p.y, 16); c.fillStyle = '#ff5a8a'; c.fill(); }
  }
  c.globalAlpha = 1;
  for (let i = fx.length - 1; i >= 0; i--) if (fx[i].life <= 0 || fx[i].y > 1100) fx.splice(i, 1);
}
function drawNote(x, y, col, two) {
  c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 4;
  c.beginPath(); c.ellipse(x, y, 10, 7.5, -0.4, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x + 8, y - 3); c.lineTo(x + 8, y - 40); c.stroke();
  if (two) { c.beginPath(); c.ellipse(x + 28, y - 6, 10, 7.5, -0.4, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x + 36, y - 9); c.lineTo(x + 36, y - 46); c.stroke(); c.lineWidth = 7; c.beginPath(); c.moveTo(x + 8, y - 40); c.lineTo(x + 36, y - 46); c.stroke(); }
  else { c.beginPath(); c.moveTo(x + 8, y - 40); c.quadraticCurveTo(x + 22, y - 32, x + 18, y - 20); c.stroke(); }
}
// speech bubble over the friend at the door
function bubble(x, y, text, k) {
  c.save(); c.globalAlpha = k; c.font = '600 26px Fredoka,sans-serif';
  const words = text.split(' '), lines = []; let line = '';
  for (const w of words) { const tl = line ? line + ' ' + w : w; if (c.measureText(tl).width > 330 && line) { lines.push(line); line = w; } else line = tl; }
  lines.push(line);
  const bw = 370, bh = lines.length * 32 + 28, bx = clamp(x - bw / 2, 10, VW - bw - 10), by = y - bh;
  c.fillStyle = '#fff'; rr(c, bx, by, bw, bh, 24); c.fill();
  c.beginPath(); c.moveTo(x - 14, by + bh - 1); c.lineTo(x + 4, by + bh + 22); c.lineTo(x + 18, by + bh - 1); c.fill();
  c.fillStyle = '#123a78'; c.textAlign = 'center'; c.textBaseline = 'top';
  lines.forEach((l, i) => c.fillText(l, bx + bw / 2, by + 15 + i * 32));
  c.restore();
}
// how far along: a little carpet sliding toward a little house
function drawProgress() {
  const w = Math.min(520, VW * 0.4), x0 = (VW - w) / 2, y = 968;
  c.fillStyle = 'rgba(10,20,64,.35)'; rr(c, x0 - 16, y - 16, w + 60, 32, 16); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 5; c.lineCap = 'round'; c.setLineDash([2, 12]); c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + w, y); c.stroke(); c.setLineDash([]);
  const f = clamp((car.x - 330) / (STOP() - 330), 0, 1);
  c.strokeStyle = '#ffe28a'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + w * f, y); c.stroke();
  c.fillStyle = '#a8483a'; c.beginPath(); c.moveTo(x0 + w + 18, y - 18); c.lineTo(x0 + w + 36, y - 4); c.lineTo(x0 + w + 32, y - 4); c.lineTo(x0 + w + 32, y + 10); c.lineTo(x0 + w + 4, y + 10); c.lineTo(x0 + w + 4, y - 4); c.lineTo(x0 + w, y - 4); c.fill();
  c.fillStyle = '#ffd27a'; c.fillRect(x0 + w + 14, y + 1, 8, 9);
  c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x0 + w * f, y, 16, 7, 0, 0, TAU); c.fill();
}

let last = 0, frameT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now; frameT += dt;
  if (W !== innerWidth || H !== innerHeight) resize();
  update(dt, frameT);
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('on'); }
  const tEl = $('time'); const tl = fmt(timeLeft); if (tEl.textContent !== tl) tEl.textContent = tl;
  $('timePill').classList.toggle('low', state === 'play' && timeLeft <= 10);

  c.setTransform(1, 0, 0, 1, 0, 0);
  if (skyBmp) c.drawImage(skyBmp, 0, 0);
  c.setTransform(DPR * K, 0, 0, DPR * K, 0, 0);
  drawHills(cam);
  const inLevel = state !== 'menu' && !(state === 'msg' && !tEnd);
  if (inLevel) {
    // the house at the end of the level
    const hx = L.len - cam;
    if (hx < VW + 100) {
      if (L.final) drawBigHouse(hx, frameT);
      else { const open = state === 'arrive' || state === 'msg' ? clamp((tEnd - 1.6) / 0.5, 0, 1) : 0; drawCottage(hx, L, open, frameT); }
    }
  }
  drawGround(cam);
  if (inLevel) {
    for (const o of things) {
      if (o.gone) continue; const x = o.x - cam; if (x < -300 || x > VW + 300) continue;
      if (o.k === 'star') drawStar(x, o.y, o.r, frameT);
      else if (o.k === 'clock') drawClock(x, o.y, frameT);
      else if (o.k === 'cloud') drawCloud(x, o.y, frameT, true);
      else if (o.k === 'bob') drawCloud(x, o.y, frameT, false);
      else if (o.k === 'pine') drawPine(x, o.h);
      else if (o.k === 'goose') drawGoose(x, o.y, frameT + o.ph);
    }
  }
  const flicker = car.hurt > 0 && Math.floor(car.hurt * 12) % 2 ? 0.45 : 1;
  const finale = inLevel && L.final && (state === 'arrive' || state === 'msg');
  drawCarpet(frameT, car.x - cam, car.y + Math.sin(frameT * 2.2) * 5, car.tilt, flicker, finale && arriveFlags.walk != null);
  if (finale) {
    drawGrandparents(); drawStanding();
    const j = jarNow(); if (j) drawJar(j.x - cam, j.y, gift.n / gift.max, frameT, j.spin);
    const p = partyT(); if (p >= 0 && gift.tier === 1) drawJuggle(p);
    if (p >= 0 && gift.tier >= 2) { // coloured party lights on the snow
      const cols = ['255,120,178', '106,209,255', '255,210,63', '155,99,230'], k = Math.min(1, p / 0.8) * clamp(PARTY_LEN + 1 - p, 0, 1);
      for (let i = 0; i < 4; i++) { const x = grandX() - cam + Math.sin(p * 1.3 + i * 1.7) * 260; c.fillStyle = 'rgba(' + cols[i] + ',' + (0.22 * k) + ')'; c.beginPath(); c.ellipse(x, GY + 20, 90, 22, 0, 0, TAU); c.fill(); }
    }
  } // Mima and Papa come out to the bottom of the steps
  if (inLevel && !L.final && state === 'arrive' && tEnd > 2 && !arriveFlags.card) bubble(L.len + COT.door - cam, GY - 300, L.say, clamp((tEnd - 2) / 0.4, 0, 1));
  drawFx(dt);
  if (state === 'play' || state === 'pause') drawProgress();
  drawSnow(dt, inLevel ? Math.max(0, car.vx) : 90);
  if (arriveFlags.flash > 0) { c.fillStyle = 'rgba(255,255,255,' + (arriveFlags.flash * 0.7).toFixed(3) + ')'; c.fillRect(0, 0, VW, 1000); arriveFlags.flash = Math.max(0, arriveFlags.flash - dt * 2.5); }
}
// Start once the carpet picture is ready, so the first frame shows the girl.
let started = false;
function go() { if (started) return; started = true; menu(); requestAnimationFrame(frame); if (window.ldHide) requestAnimationFrame(() => ldHide()); }
if (PIC.carpet.complete) go(); else { PIC.carpet.onload = go; PIC.carpet.onerror = go; setTimeout(go, 3000); }

// test hook: lets the automated checks jump around the game
window.__bh = { start, get state() { return state; }, car, LEVELS, setTime: v => timeLeft = v, jump: x => { car.x = x; cam = x - VW * 0.3; }, things: () => things, girl: () => girlNow(), tap: (wx, wy) => easterTap(wx, wy), grand: who => grandHead(who), get tEnd() { return tEnd; }, setTotal: n => { save.total = n; }, newBlankets: () => newBlankets, fxCount: k => fx.filter(p => p.k === k).length, flags: () => arriveFlags, save: () => save, gift: () => gift, levelStars: () => levelStars, get cam() { return cam; }, get K() { return K; } };
})();
