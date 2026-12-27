// Journey to the Big House: fly your blanket across the world (20 places in 4 chapters) to find Mima and Papa.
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
// jar: stars caught so far this trip (levels 1 to 20); jarMax: how many stars the levels flown this trip had.
// (Named from the old star jar; the stars are no longer given away, but Mima and Papa's surprise still depends on them.)
let save = { open: 1, best: {}, found: 0, muted: false, jar: 0, jarMax: 0 };
let fresh = true;
try { const s = JSON.parse(localStorage.getItem(SKEY)); if (s && typeof s === 'object') { save = Object.assign(save, s); fresh = false; } } catch (e) {}
if (!save.best || typeof save.best !== 'object') save.best = {};
// Saves from the first version (5 levels) move to the 20-level journey: Bouncy Clouds is now level 16,
// Snow Geese is level 19 (Northern Lights) and the big house is level 20. Unlocked levels stay unlocked.
const OLD_BLANKET_NEED = [0, 100, 250, 500];
if (!save.v) {
  if (!fresh) {
    const b = save.best, nb = {}, MAP = { 0: 0, 1: 1, 2: 15, 3: 18, 4: 19 };
    for (const k in b) if (MAP[k] != null) nb[MAP[k]] = b[k];
    save.best = nb; save.open = Math.min(20, Math.max(1, save.open | 0));
    save.oldBlankets = 1; // blankets she already had stay hers (see below)
  }
  save.v = 2;
}
if (!(save.jar >= 0)) save.jar = 0; if (!(save.jarMax >= 0)) save.jarMax = 0;
// Easy, Medium and Hard (picked on the start screen each visit). Easy keeps the progress from before there were
// difficulties (open, best, found, jar at the top of the save); Medium and Hard each have their own in save.d.
// Hearts from every difficulty count toward blankets (save.total).
const DIFFS = ['Easy', 'Medium', 'Hard'];
let diff = 0;
if (!save.d || typeof save.d !== 'object') save.d = {};
function P() {
  if (!diff) return save;
  const d = save.d[diff] || (save.d[diff] = {});
  if (!(d.open >= 1)) d.open = 1; if (!d.best || typeof d.best !== 'object') d.best = {};
  if (!(d.found >= 0)) d.found = 0; if (!(d.jar >= 0)) d.jar = 0; if (!(d.jarMax >= 0)) d.jarMax = 0;
  return d;
}
const persist = () => { try { localStorage.setItem(SKEY, JSON.stringify(save)); } catch (e) {} };

// ---------- blankets ----------
// Each girl starts on her own blanket. Every star she catches (on a level she finishes) also adds to a lifetime
// total that is never spent; more blankets unlock at 100, 250 and 500 stars, her sister's blanket last.
const ME = kidId === 'frankie' ? 'frankie' : 'marcella';
const BLANKETS = { elephant: 'Elephant', sally: 'Yellow Sally', brownsally: 'Brown & Sally', snoopy: 'Snoopy' };
const ORDER = ME === 'frankie' ? ['elephant', 'brownsally', 'snoopy', 'sally'] : ['sally', 'brownsally', 'snoopy', 'elephant'];
// With 20 levels a whole trip has about 900 stars, so blankets cost more than in the 5-level game.
// A blanket she has unlocked is hers for good (save.owned), even when the amounts go up.
const NEED = [0, 250, 700, 1500];
const need = id => NEED[ORDER.indexOf(id)];
// saves from before blankets start from the best scores they already have
if (!(save.total >= 0)) save.total = Object.values(save.best).reduce((a, b) => a + (+b || 0), 0);
if (!Array.isArray(save.owned)) save.owned = [];
if (save.oldBlankets) { ORDER.forEach((id, i) => { if (save.total >= OLD_BLANKET_NEED[i] && !save.owned.includes(id)) save.owned.push(id); }); delete save.oldBlankets; }
const unlocked = id => save.owned.includes(id) || save.total >= need(id);
const own = () => { ORDER.forEach(id => { if (unlocked(id) && !save.owned.includes(id)) save.owned.push(id); }); };
own();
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

// ---------- flying with her sister ----------
// On the start screen her sister waves from a little cloud. Tap her and she hops on behind; tap her again and she
// hops back to her cloud. The choice carries into the levels, but each time the game opens she starts on her cloud.
// To fly together the game draws the empty blanket, then the girl (rider-<me>.png), then her sister in the seat
// behind her (sister-<sis>.png). Both pictures cover the same box as the blanket picture.
const SIS = ME === 'frankie' ? 'marcella' : 'frankie';
PIC.rider = img('rider-' + ME + '.png'); PIC.sister = img('sister-' + SIS + '.png');
PIC.wave = img('wave-' + SIS + '.png'); PIC.sisStand = img('stand-' + SIS + '.png');
// where the sister sits, from the blanket's middle; and the corner of her picture from where she sits
const SIS_SEAT = { x: -126, y: 23 }, SIS_PIC = { x: -66, y: -162 };
const SIS_BODY = [-100, -80, 36]; // her head, for bumping into things
const SIS_COLS = SIS === 'marcella' ? { sleeve: '#e3f5ff', skin: '#f8dcc8' } : { sleeve: '#e3f1ff', skin: '#f8dcc8' }; // sheer gown sleeve over her arm
let duoOn = false; delete save.duo; // (older versions saved the choice)
const duo = () => duoOn;
// Frankie is the little sister: she is always drawn a bit smaller than Marcella, solo or together (Nick)
const FRANKIE_K = 0.86, sizeOf = kid => kid === 'frankie' ? FRANKIE_K : 1;
const RIDER_SEAT = { x: -20, y: 4 }; // where the girl sits, from the blanket's middle
// draw a girl picture (same box as the blanket) scaled by k around her seat (sx, sy)
function atSeat(pic, sx, sy, k) { c.save(); c.translate(sx, sy); c.scale(k, k); c.drawImage(pic, -CX - sx, -CY - sy, CW, CH); c.restore(); }
const sis = { t: duo() ? 1 : 0 }; // 0: on her cloud; 1: on the blanket; in between: hopping across
// Mima & Papa's house picture (drawn from the front) covers 680 x 785 units; drawn at HS.
// Its ground line is at y 780 and its front steps and door are centred at x 494.
const HS = 0.78, HW = 680 * HS, HH = 785 * HS, HDOOR = 494 * HS, HBASE = 780 * HS;
// Mima's and Papa's pictures each cover 260 x 310 units, centred on them, with their feet at y 300.
// They stand 72 units either side of the middle; for the family portrait they step 42 units further apart.
const GS = 0.78, GW = 260 * GS, GH = 310 * GS, GFEET = 300 * GS, GAP = 72, SPREAD = 42;
// The standing girl picture is 200 x 636 with her feet at y 632; drawn STAND_H units tall.
const STAND_H = 182, STAND_K = STAND_H / 632;

// ---------- the levels ----------
// 20 places in 4 chapters; each chapter is a good place to stop for the day (progress is saved after every level).
// theme: the setting (see worlds.js). mix: how many of each thing to dodge: cloud (sleepy cloud), bob (bounces up and
// down), tall (stands on the ground), flyer (flies toward her), gap (a narrow gap between rocks), clock (+5 seconds).
// Later chapters are longer, a little tighter on time, more crowded, and their flyers are faster.
const CHAPTERS = ['Leaving home', 'Sea and sand', 'Wild places', 'Up in the sky and home'];
const LEVELS = [
  { name: 'Snowy Hills', theme: 'snowy', len: 9000, time: 40, mix: { cloud: 7 }, house: { wall: '#7fb0de', roof: '#5d6f9e', trim: '#fff' }, pet: 'cat',
    who: 'A kitty', say: 'Meow! Mima and Papa? They don\'t live here. Their house has a round tower!' },
  { name: 'Pine Forest', theme: 'forest', len: 10000, time: 45, mix: { cloud: 4, tall: 7, clock: 1 }, house: { wall: '#f2a7c3', roof: '#8a4a6a', trim: '#fff' }, pet: 'puppy',
    who: 'A puppy', say: 'Woof woof! Not here! Look for a big house with a red brick chimney.' },
  { name: 'Frozen Lake', theme: 'lake', len: 10500, time: 46, mix: { cloud: 4, tall: 3, flyer: 4, clock: 1 }, house: { wall: '#b9a6e8', roof: '#5a4a8e', trim: '#fff' }, pet: 'penguin',
    who: 'A penguin', say: 'Waddle waddle! Not here! Mima and Papa\'s house has a great big front porch.' },
  { name: 'Farm', theme: 'farm', len: 11000, time: 48, mix: { cloud: 3, bob: 4, tall: 4, clock: 2 }, house: { wall: '#e8d6a0', roof: '#c0392b', trim: '#fff' }, pet: 'cow',
    who: 'A cow', say: 'Moo! Not this farm! Look for a house with a round tower and a pointy roof.' },
  { name: 'City at Night', theme: 'city', len: 11500, time: 50, mix: { cloud: 3, tall: 6, flyer: 3, clock: 2 }, house: { wall: '#9ab0c8', roof: '#3a4a6a', trim: '#fff' }, pet: 'raccoon',
    who: 'A raccoon', say: 'Hello up there! Too many tall buildings here. Mima and Papa live somewhere quiet and snowy.' },
  { name: 'Beach', theme: 'beach', len: 11000, time: 47, mix: { cloud: 3, tall: 4, flyer: 4, bob: 3, clock: 2 }, house: { wall: '#7fd3d8', roof: '#e8735a', trim: '#fff' }, pet: 'seal',
    who: 'A seal', say: 'Arf arf! I love the beach, but Mima and Papa live far away, past the sea.' },
  { name: 'Ocean', theme: 'ocean', len: 12000, time: 51, mix: { cloud: 3, bob: 7, flyer: 4, tall: 2, clock: 2 }, house: { wall: '#f6e3a8', roof: '#3a7bd5', trim: '#fff' }, pet: 'otter',
    who: 'An otter', say: 'Splish splash! You flew over the whole ocean! Keep going. Their house has a red brick chimney.' },
  { name: 'Tropical Island', theme: 'island', len: 12000, time: 51, mix: { cloud: 4, tall: 5, flyer: 6, clock: 2 }, house: { wall: '#ffb07a', roof: '#2e8a5a', trim: '#fff' }, pet: 'parrot',
    who: 'A parrot', say: 'Squawk! Not here, not here! Look for a wreath on the front door!' },
  { name: 'Desert', theme: 'desert', len: 12500, time: 53, mix: { cloud: 5, tall: 7, flyer: 4, clock: 2 }, house: { wall: '#f2d6a2', roof: '#b0563a', trim: '#fff' }, pet: 'camel',
    who: 'A camel', say: 'Hello! It\'s so hot here. Mima and Papa\'s house has snow on the roof!' },
  { name: 'Pyramids', theme: 'pyramids', len: 13000, time: 55, mix: { cloud: 4, tall: 6, flyer: 6, clock: 3 }, house: { wall: '#e6c3e8', roof: '#6a3a7a', trim: '#fff' }, pet: 'fox',
    who: 'A fennec fox', say: 'Hi! Big ears, big news: you\'re halfway there! Their house has a round tower with a pointy top.' },
  { name: 'Jungle', theme: 'jungle', len: 12500, time: 52, mix: { cloud: 3, tall: 8, flyer: 6, clock: 2 }, house: { wall: '#f7e27a', roof: '#2f7a3a', trim: '#fff' }, pet: 'monkey',
    who: 'A monkey', say: 'Ooh ooh! Swing on by! Mima and Papa\'s porch has tall white posts.' },
  { name: 'Safari', theme: 'safari', len: 13000, time: 54, mix: { cloud: 4, tall: 7, flyer: 6, bob: 2, clock: 2 }, house: { wall: '#f0e0c0', roof: '#8a5a2a', trim: '#fff' }, pet: 'lion',
    who: 'A lion cub', say: 'Rawr! That was my biggest roar! Their house has stone steps up to the porch.' },
  { name: 'Canyon', theme: 'canyon', len: 13000, time: 54, mix: { gap: 8, flyer: 4, cloud: 2, clock: 3 }, house: { wall: '#a8d8f0', roof: '#7a3a2a', trim: '#fff' }, pet: 'goat',
    who: 'A mountain goat', say: 'Maa! Great flying through those narrow gaps! Their house has a little window up in the roof.' },
  { name: 'Cherry Blossom Valley', theme: 'blossom', len: 13500, time: 55, mix: { cloud: 4, tall: 7, flyer: 7, bob: 2, clock: 2 }, house: { wall: '#fff4f8', roof: '#c0507a', trim: '#f7a8c8' }, pet: 'panda',
    who: 'A panda', say: 'Hello! Have a petal! Mima and Papa\'s house is the very big one at the end of the trip.' },
  { name: 'High Mountains', theme: 'peaks', len: 14000, time: 57, mix: { cloud: 5, tall: 8, flyer: 6, clock: 3 }, house: { wall: '#c0392b', roof: '#5a2a2a', trim: '#fff' }, pet: 'yeti',
    who: 'A friendly yeti', say: 'Hi! Don\'t be scared, I give big snowy hugs! Next you\'ll fly up into the sky.' },
  { name: 'Bouncy Clouds', theme: 'clouds', len: 13500, time: 55, mix: { cloud: 3, bob: 9, tall: 4, flyer: 3, clock: 3 }, house: { wall: '#9fd6a8', roof: '#4e7a58', trim: '#fff' }, pet: 'owl',
    who: 'An owl', say: 'Hoo-hoo! Keep flying! Their big porch has a wreath on the door.' },
  { name: 'Rainbow Sky', theme: 'rainbow', len: 14000, time: 57, mix: { cloud: 8, bob: 4, flyer: 5, tall: 3, clock: 3 }, house: { wall: '#ffd6f0', roof: '#9b63e6', trim: '#fff' }, pet: 'unicorn',
    who: 'A unicorn', say: 'Neigh! You flew right through the storm! The rainbow points the way to Mima and Papa.' },
  { name: 'Moon and Stars', theme: 'moon', len: 14000, time: 57, mix: { cloud: 3, flyer: 8, tall: 5, bob: 3, clock: 3 }, house: { wall: '#c8d0f0', roof: '#3a3a6a', trim: '#ffd23f' }, pet: 'alien',
    who: 'A little alien', say: 'Beep boop! Hello, Earth friend! Mima and Papa\'s house is back down on Earth. Fly home!' },
  { name: 'Northern Lights', theme: 'aurora', len: 14500, time: 59, mix: { cloud: 3, flyer: 10, tall: 4, bob: 2, clock: 3 }, house: { wall: '#f6d77a', roof: '#a0662f', trim: '#fff' }, pet: 'bunny',
    who: 'A bunny', say: 'You\'re so close! Follow the hearts to the very big house!' },
  { name: 'The Big House', theme: 'home', len: 15000, time: 62, mix: { cloud: 4, bob: 3, flyer: 6, tall: 5, clock: 4 }, final: true }
];
LEVELS.forEach((l, i) => { l.ch = Math.floor(i / 5); });
const BHW = window.BHW, THEMES = BHW.THEMES;
let TH = THEMES.snowy, thKey = 'snowy';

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
  whoosh() { tone(700, 0, 0.5, 'sine', 0.12, 160); tone(420, 0.05, 0.6, 'triangle', 0.08, 110); },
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
let W = 0, H = 0, DPR = 1, K = 1, VW = 1333, skyBmp = null, skyKey = '';
function resize() {
  const w = innerWidth, h = innerHeight;
  if (w === W && h === H) return;
  W = w; H = h; DPR = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  K = H / 1000; VW = W / K;
  skyBmp = makeSky(); skyKey = thKey;
  scrollTo(0, 0);
}
// The sky never moves, so each setting's sky is painted once into a bitmap (see worlds.js).
function makeSky() {
  const b = document.createElement('canvas'); b.width = cv.width; b.height = cv.height;
  const x = b.getContext('2d'); x.scale(DPR * K, DPR * K);
  BHW.paintSky(x, VW, TH);
  return b;
}
// switch to the setting of level i (repaints the sky only when it changes)
function setTheme(i) {
  thKey = LEVELS[i].theme; TH = THEMES[thKey];
  if (skyKey !== thKey && cv.width) { skyBmp = makeSky(); skyKey = thKey; }
}
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));
resize();

// ---------- background ----------
// The far scenery, the ground and what drifts down all come from the setting (see worlds.js).
const hillY = (x, seed, amp) => Math.sin(x * 0.0021 + seed) * amp + Math.sin(x * 0.0057 + seed * 2.3) * amp * 0.45;

// ---------- things in the sky ----------
// ph: each star's own starting point in its gentle rock (from its place in the level, so it doesn't change
// as the screen scrolls: the rock stays the same speed however fast she flies)
// the golden hearts she collects (they used to be stars; the code still calls them stars)
function drawStar(x, y, r, t, ph) {
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 3 + (ph || 0)) * 0.15);
  const hg = c.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.7); hg.addColorStop(0, 'rgba(255,226,140,.6)'); hg.addColorStop(1, 'rgba(255,226,140,0)'); c.fillStyle = hg; c.beginPath(); c.arc(0, 0, r * 1.7, 0, TAU); c.fill();
  const s = r * 1.1, g = c.createLinearGradient(0, -s, 0, s); g.addColorStop(0, '#fff1a6'); g.addColorStop(0.5, '#f6c443'); g.addColorStop(1, '#d38a1f');
  heartPath(c, 0, -s * 0.08, s); c.fillStyle = g; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#b9761a'; c.stroke();
  c.strokeStyle = '#fff'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.arc(-s * 0.48, -s * 0.3, s * 0.26, Math.PI * 1.05, Math.PI * 1.55); c.stroke();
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
// a wind cloud: puffed pink cheeks and an O mouth, blowing a gust to its left (toward her)
function drawWind(x, y, t) {
  c.save(); c.translate(x, y);
  const g = c.createLinearGradient(-GUST, 0, -60, 0); g.addColorStop(0, 'rgba(220,240,255,0)'); g.addColorStop(1, 'rgba(220,240,255,.42)');
  c.fillStyle = g; c.beginPath(); c.moveTo(-60, -GUST_H * 0.55); c.quadraticCurveTo(-GUST * 0.55, -GUST_H * 1.2, -GUST, -GUST_H * 0.9);
  c.lineTo(-GUST, GUST_H); c.quadraticCurveTo(-GUST * 0.55, GUST_H * 1.25, -60, GUST_H * 0.4); c.closePath(); c.fill();
  c.lineCap = 'round'; c.setLineDash([90, 46]); c.lineDashOffset = t * 420; // the streaks rush left
  for (const [dy, len, w] of [[-50, 0.68, 6], [-14, 0.86, 7], [22, 0.74, 6], [56, 0.58, 5]]) {
    c.beginPath(); c.moveTo(-70, dy); const L2 = GUST * len;
    c.bezierCurveTo(-70 - L2 * 0.35, dy - 14, -70 - L2 * 0.7, dy + 14, -70 - L2, dy);
    c.strokeStyle = 'rgba(60,120,200,.3)'; c.lineWidth = w + 4; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = w; c.stroke();
  }
  c.setLineDash([]);
  const pal = BHW.CLOUD[TH.cloud || 'night'], puff = 1 + Math.sin(t * 6) * 0.04;
  for (const [px, py, rx, ry, col] of [[0, 0, 90, 40, pal[0]], [-46, -22, 38, 0, pal[1]], [14, -40, 48, 0, pal[2]], [62, -12, 36, 0, pal[1]], [-70, 8, 30, 0, pal[1]]]) {
    c.fillStyle = col; c.beginPath(); if (ry) c.ellipse(px, py, rx, ry, 0, 0, TAU); else c.arc(px, py, rx, 0, TAU); c.fill();
  }
  c.fillStyle = '#ffb8cc'; for (const dx of [-44, 4]) { c.beginPath(); c.arc(dx, 4, 15 * puff, 0, TAU); c.fill(); } // puffed cheeks
  c.strokeStyle = pal[3]; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-34, -22); c.lineTo(-22, -18); c.moveTo(-4, -22); c.lineTo(8, -18); c.stroke(); // squeezed-shut eyes
  c.fillStyle = pal[3]; c.beginPath(); c.ellipse(-64, 4, 10 * puff, 12 * puff, 0, 0, TAU); c.fill(); // the O mouth, blowing
  c.restore();
}
function drawCloud(x, y, t, sleepy) {
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(233,246,255,.8)'; c.lineCap = 'round'; c.strokeStyle = 'rgba(233,246,255,.8)'; c.lineWidth = 5;
  for (let i = 0; i < 3; i++) { const ox = -30 + i * 30, oy = 36 + ((t * 60 + i * 13) % 30); c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox - 4, oy + 10); c.stroke(); }
  const pal = BHW.CLOUD[TH.cloud || 'night'];
  const puffs = [[0, 0, 80, 34, pal[0], 1], [-40, -18, 34, 0, pal[1]], [12, -32, 42, 0, pal[2]], [54, -8, 30, 0, pal[1]]];
  for (const [px, py, rx, ry, col, ell] of puffs) { c.fillStyle = col; c.beginPath(); if (ell) c.ellipse(px, py, rx, ry, 0, 0, TAU); else c.arc(px, py, rx, 0, TAU); c.fill(); }
  // a sleepy little face, so clouds look like silly bumps, not scary ones
  c.strokeStyle = pal[3]; c.lineWidth = 3.5;
  if (sleepy) { c.beginPath(); c.arc(-14, -6, 6, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke(); c.beginPath(); c.arc(16, -6, 6, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke(); }
  else { c.fillStyle = pal[3]; c.beginPath(); c.arc(-14, -4, 4.5, 0, TAU); c.fill(); c.beginPath(); c.arc(16, -4, 4.5, 0, TAU); c.fill(); }
  c.beginPath(); c.arc(1, 10, 6, 1.1 * Math.PI, 1.9 * Math.PI, false); c.stroke();
  c.fillStyle = 'rgba(255,150,180,.45)'; c.beginPath(); c.arc(-28, 6, 6, 0, TAU); c.fill(); c.beginPath(); c.arc(30, 6, 6, 0, TAU); c.fill();
  c.restore();
}
// tall things on the ground, flying things and bouncing things look different in each setting
function drawTall(o, x) {
  const T = BHW.TALL[o.kind] || BHW.TALL.pine;
  c.save(); c.translate(x, GY + 6); T.draw(c, o.h, frameT, TH, o.seed || 0); c.restore();
}
function drawPine(x, h) { c.save(); c.translate(x, GY + 6); BHW.TALL.pine.draw(c, h, 0, THEMES.home, 0); c.restore(); }
// rock hanging down from the top of the canyon; its bottom is at y = b
function drawHang(x, b) {
  c.save(); c.translate(x, 0);
  c.fillStyle = '#a8502e'; c.beginPath(); c.moveTo(-130, -10); c.lineTo(-110, b - 160); c.lineTo(-60, b - 60); c.lineTo(-10, b); c.lineTo(40, b - 50); c.lineTo(90, b - 150); c.lineTo(130, -10); c.fill();
  c.fillStyle = 'rgba(255,200,160,.3)'; c.fillRect(-100, b - 200, 190, 10); c.fillRect(-70, b - 110, 120, 8);
  c.fillStyle = '#3e9a52'; for (const vx of [-80, 60]) { c.fillRect(vx, b - 150 - (vx > 0 ? 0 : 20), 5, 70); c.beginPath(); c.arc(vx + 2, b - 80 - (vx > 0 ? 0 : 20), 8, 0, TAU); c.fill(); }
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
  const snow = !!TH.snowy;
  if (snow) { c.fillStyle = '#f3f9ff'; rr(c, 294, -410, 52, 14, 7); c.fill(); }
  // walls
  c.fillStyle = s.wall; c.fillRect(30, -250, 360, 250);
  c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 2; for (let yy = -240; yy < 0; yy += 14) { c.beginPath(); c.moveTo(30, yy); c.lineTo(390, yy); c.stroke(); }
  // roof (with deep snow in the snowy places)
  c.fillStyle = s.roof; c.beginPath(); c.moveTo(0, -240); c.lineTo(210, -390); c.lineTo(420, -240); c.closePath(); c.fill();
  c.fillStyle = snow ? '#f3f9ff' : 'rgba(0,0,0,.18)'; c.beginPath(); c.moveTo(-8, -236); c.lineTo(210, -398); c.lineTo(428, -236); c.quadraticCurveTo(400, -222, 380, -244); c.lineTo(210, -362); c.lineTo(40, -244); c.quadraticCurveTo(14, -222, -8, -236); c.fill();
  // round attic window
  c.fillStyle = s.trim; c.beginPath(); c.arc(210, -300, 30, 0, TAU); c.fill();
  c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(210, -300, 22, 0, TAU); c.fill();
  // windows
  for (const wx of [70, 290]) {
    c.fillStyle = s.trim; c.fillRect(wx - 6, -186, 72, 82);
    const g = c.createRadialGradient(wx + 30, -146, 5, wx + 30, -146, 50); g.addColorStop(0, '#fff1b8'); g.addColorStop(1, '#f0a948');
    c.fillStyle = g; c.fillRect(wx, -180, 60, 70);
    c.strokeStyle = s.trim; c.lineWidth = 5; c.beginPath(); c.moveTo(wx + 30, -180); c.lineTo(wx + 30, -110); c.moveTo(wx, -145); c.lineTo(wx + 60, -145); c.stroke();
    c.fillStyle = snow ? '#f3f9ff' : s.trim; rr(c, wx - 10, -108, 80, 12, 6); c.fill();
  }
  // door (swings open to show warm light and whoever lives here)
  c.fillStyle = s.trim; c.fillRect(160, -176, 100, 176);
  c.fillStyle = '#ffe7a8'; c.fillRect(170, -166, 80, 166);
  if (open > 0) BHW.drawPet(c, L.pet, 210, -4, open, t);
  c.save(); c.translate(170, 0); c.scale(1 - open * 0.85, 1);
  c.fillStyle = '#7a3a2a'; c.fillRect(0, -166, 80, 166);
  c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 3; c.strokeRect(10, -150, 60, 60); c.strokeRect(10, -80, 60, 66);
  c.fillStyle = '#f2c14e'; c.beginPath(); c.arc(66, -80, 6, 0, TAU); c.fill();
  c.restore();
  // steps and bushes (snowy, or with flowers)
  c.fillStyle = '#c6beb2'; c.fillRect(150, -4, 120, 12); c.fillStyle = '#b8b0a4'; c.fillRect(140, 6, 140, 10);
  for (const bx of [80, 340]) {
    c.fillStyle = '#3c6a4a'; c.beginPath(); c.ellipse(bx, -14, 50, 26, 0, 0, TAU); c.fill();
    if (snow) { c.fillStyle = '#f3f9ff'; c.beginPath(); c.ellipse(bx, -30, 42, 12, 0, 0, TAU); c.fill(); }
    else { c.fillStyle = s.roof; for (const [fx2, fy] of [[-24, -22], [0, -32], [22, -20], [-8, -12], [14, -8]]) { c.beginPath(); c.arc(bx + fx2, fy, 6, 0, TAU); c.fill(); } }
  }
  c.restore();
}
// The friendly animals who answer the door are drawn in worlds.js (BHW.drawPet).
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
const car = { x: 300, y: 520, vx: 0, vy: 0, hurt: 0, tilt: 0, t: 0, s: 1 }; // s: how big she is drawn (smaller in the menu's corner)
const trail = [];
function drawCarpet(t, x, y, tilt, alpha, empty, sisOn) {
  // sparkly trail of stars behind
  for (const p of trail) { c.globalAlpha = clamp(p.life, 0, 1) * 0.9; drawTwinkle(p.x - cam, p.y, p.r, p.col); }
  c.globalAlpha = alpha == null ? 1 : alpha;
  c.save(); c.translate(x, y); c.rotate(tilt); if (car.s !== 1) c.scale(car.s, car.s);
  // layered (empty blanket + girl + sister) when her sister is aboard, and always for Frankie, who is drawn smaller
  if ((sisOn || ME === 'frankie') && PIC.empty.complete && PIC.rider.complete && (!sisOn || PIC.sister.complete)) {
    c.drawImage(PIC.empty, -CX, -CY, CW, CH);
    if (!empty) atSeat(PIC.rider, RIDER_SEAT.x, RIDER_SEAT.y, sizeOf(ME));
    if (sisOn) atSeat(PIC.sister, SIS_SEAT.x, SIS_SEAT.y, sizeOf(SIS));
  } else {
    const pic = empty && PIC.empty.complete ? PIC.empty : PIC.carpet;
    if (pic.complete) c.drawImage(pic, -CX, -CY, CW, CH);
  }
  c.restore(); c.globalAlpha = 1;
}
function drawTwinkle(x, y, r, col) { starPath(c, x, y, r, 4, 0.35); c.fillStyle = col; c.fill(); }

// ---------- game state ----------
let state = 'menu', lvl = 0, L = LEVELS[0], cam = 0, timeLeft = 0, got = 0, things = [], fx = [], tEnd = 0, lastTick = 0;
let levelStars = 0; // how many stars this level has
let touch = null; // arrow keys held: x and y each -1, 0 or 1
// Medium: a third more to dodge, half the sleepy clouds become wind clouds, faster birds, 10% less time (and one more clock).
// Hard: the same, on journeys half as long again (so twice as many things), with a little less time to spare.
function levelFor(i) {
  const b = LEVELS[i]; if (!diff) return b;
  const hard = diff > 1, more = hard ? 2 : 1.33, mix = {};
  for (const k in b.mix) mix[k] = k === 'clock' ? Math.round(b.mix[k] * (hard ? 1.5 : 1)) : Math.round(b.mix[k] * more);
  mix.clock = (mix.clock || 0) + 1; // one extra clock, since a gust costs a few seconds
  const c = mix.cloud || 0, w = Math.max(2, Math.ceil(c / 2)); mix.wind = w; mix.cloud = Math.max(0, c - w);
  return Object.assign({}, b, { len: Math.round(b.len * (hard ? 1.5 : 1)), time: Math.round(b.time * (hard ? 1.275 : 0.9)), mix });
}
const GUST = 460, GUST_H = 80; // a wind cloud's gust reaches this far to its left, and this far up and down
function buildLevel(i) {
  L = levelFor(i); lvl = i; setTheme(i);
  const r = rng(101 + i * 977 + diff * 31), fast = (1 + L.ch * 0.1) * (diff ? 1.25 : 1);
  things = [];
  const bag = []; for (const k in L.mix) for (let n = 0; n < L.mix[k]; n++) bag.push(k);
  for (let n = bag.length - 1; n > 0; n--) { const j = Math.floor(r() * (n + 1)); [bag[n], bag[j]] = [bag[j], bag[n]]; }
  const start = 1500, end = L.len - 1300, step = (end - start) / bag.length;
  bag.forEach((k, n) => {
    const x = start + step * (n + 0.3 + r() * 0.4);
    if (k === 'cloud') things.push({ k, x, y: 260 + r() * 460, r: 70 });
    else if (k === 'wind') things.push({ k, x, y: 300 + r() * 360, r: 70, cd: 0 });
    else if (k === 'bob') things.push({ k, x, y: 480, amp: 220, ph: r() * TAU, r: 70, sp: 1.4 * (1 + L.ch * 0.06) });
    else if (k === 'tall') things.push({ k, kind: TH.tall, x, h: 360 + r() * 160, seed: n });
    else if (k === 'flyer') things.push({ k, x: x + 400, y: 260 + r() * 400, ph: r() * TAU, v: (160 + r() * 60) * fast, r: 40 });
    else if (k === 'gap') { // a canyon spire with rock hanging over it: fly through the gap between them
      const h = 250 + r() * 90; things.push({ k: 'tall', kind: TH.tall, x, h, seed: n });
      things.push({ k: 'hang', x: x + (r() - 0.5) * 60, b: Math.min(GY - h - 300, 240 + r() * 70) }); }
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
    if (o.k === 'tall') { if (Math.abs(x - o.x) < o.h * 0.4 && y > GY - o.h - 40) return true; }
    else if (o.k === 'hang') { if (Math.abs(x - o.x) < 170 && y < o.b + 60) return true; }
    else if (o.k === 'bob') { if (Math.abs(x - o.x) < 160) return true; }
    else if (o.k === 'wind') { if (Math.hypot(x - o.x, y - o.y) < 160 || x > o.x - GUST - 60 && x < o.x && Math.abs(y - o.y) < GUST_H + 50) return true; }
    else if (Math.hypot(x - o.x, y - o.y) < (o.r || 40) + 90) return true;
  }
  return false;
}
// Circles each obstacle bumps with, right now.
function shapes(o) {
  if (o.k === 'cloud' || o.k === 'bob' || o.k === 'wind') return [[o.x, o.y + 6, 46], [o.x - 44, o.y - 8, 30], [o.x + 48, o.y - 4, 28]];
  if (o.k === 'flyer') return [[o.x, o.y, 34]];
  if (o.k === 'tall') { // four circles up its middle, sized to its shape (see TALL in worlds.js)
    const pr = (BHW.TALL[o.kind] || BHW.TALL.pine).prof, a = [];
    for (let i = 0; i < 4; i++) { const q = pr[i], rr2 = Array.isArray(q) ? q[0] : q, dx = Array.isArray(q) ? q[1] : 0; a.push([o.x + dx * o.h, GY - o.h * (0.86 - i * 0.2), o.h * rr2]); }
    return a; }
  if (o.k === 'hang') return [[o.x - 10, o.b - 40, 50], [o.x - 30, o.b - 140, 80], [o.x, o.b - 260, 110]];
  return [[o.x, o.y, o.r]];
}
function hits(o, extra) {
  for (const [bx, by, br] of duo() ? BODY.concat([SIS_BODY]) : BODY) for (const [sx, sy, sr] of shapes(o)) {
    if (Math.hypot(car.x + bx - sx, car.y + by - sy) < br + sr + (extra || 0)) return true;
  }
  return false;
}

// ---------- screens ----------
const screens = ['start', 'menu', 'pause', 'msg', 'blankets'];
let screenOn = 'start';
function show(id) { screenOn = id; screens.forEach(s => $(s).classList.toggle('on', s === id)); document.body.classList.toggle('onMenu', id === 'menu'); }
function fmt(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
let toastT = 0;
function toast(msg, secs) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); toastT = secs || 3; }
const STAR_SVG = '<svg viewBox="0 0 24 24"><path d="M12 21C5 16 2 12.5 2 8.5 2 5.4 4.4 3 7.3 3c1.9 0 3.6 1 4.7 2.6C13.1 4 14.8 3 16.7 3 19.6 3 22 5.4 22 8.5c0 4-3 7.5-10 12.5Z" fill="#f6c443" stroke="#b9761a" stroke-width="1.4" stroke-linejoin="round"/></svg>'; // a golden heart (was a star)
const LOCK_SVG = '<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3" fill="#123a78"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="#123a78" stroke-width="2.6" fill="none"/></svg>';
const HOUSE_SVG = '<svg viewBox="0 0 24 24"><path d="M3 11L12 3l9 8v10h-6v-6H9v6H3Z" fill="#a8483a"/></svg>';
let pickLvl = 0;
// the start screen (title and Easy, Medium, Hard) shows when the game opens; after that, Menu buttons go straight to the levels
function menu(toStart) {
  state = 'menu'; document.body.classList.remove('playing'); show(toStart === true ? 'start' : 'menu');
  if (toStart === true) { // far out in the endless scenery, so she can fly backward as far as she likes
    cam = 100000; glide = 0; car.x = cam + VW * 0.5; car.y = 620; car.vx = 90; car.s = 1; drag.ty = 620; flown = false; dragReset();
  }
  board();
  car.x = cam + VW * 0.32; car.y = 560; car.vx = car.vy = 0;
}
// the menu shows every level: one row per chapter, the chapter's name on the left, then its five levels
function board() {
  const pr = P();
  pickLvl = Math.min(pr.open, LEVELS.length) - 1;
  if (pr.found && pr.open > LEVELS.length) pickLvl = LEVELS.length - 1;
  setTheme(pickLvl);
  drawLevels();
}
// pick Easy, Medium or Hard: the level board takes that difficulty's colors and progress
function setDiff(d) {
  diff = d; document.body.classList.toggle('d1', d === 1); document.body.classList.toggle('d2', d === 2);
  $('dTag').innerHTML = FLAKE.repeat(d + 1) + DIFFS[d]; board();
}
const FLAKE = '<svg viewBox="0 0 24 24"><use href="#flake"/></svg>';
function drawLevels() {
  const pr = P();
  const star = STAR_SVG.replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px"');
  $('levels').innerHTML = CHAPTERS.map((name, ch) => {
    const chOpen = ch * 5 < pr.open;
    return `<div class="lvrow"><div class="chl${chOpen ? '' : ' locked'}"><span>${name}</span></div>` + LEVELS.map((l, i) => {
      if (l.ch !== ch) return '';
      const open = i < pr.open, b = pr.best[i];
      return `<button class="lv${open ? '' : ' locked'}${i === pickLvl ? ' sel' : ''}" data-i="${i}" aria-label="Level ${i + 1}: ${l.name}${open ? '' : ' (locked)'}">
        ${open ? (l.final ? HOUSE_SVG : `<b>${i + 1}</b>`) : LOCK_SVG}<div><span>${l.name}</span><i>${open && b != null ? star + ' ' + b : '&nbsp;'}</i></div></button>`;
    }).join('') + '</div>';
  }).join('');
}
$('levels').addEventListener('click', e => {
  const b = e.target.closest('.lv'); if (!b) return; const i = +b.dataset.i;
  audio(); SFX.tap();
  if (i >= P().open) { toast('Finish level ' + i + ' first!', 2); return; }
  pickLvl = i; drawLevels(); start(i);
});
document.querySelectorAll('#goRow .dif').forEach(b => quickTap(b, () => { audio(); SFX.tap(); setDiff(+b.dataset.d); show('menu'); }));
// back to the start screen (to bring her sister along, or leave her on her cloud). She glides from the corner
// back to the middle while the scenery keeps rolling, rather than the view jumping to her.
quickTap($('backBtn'), () => {
  audio(); SFX.tap(); dragReset(); flown = false;
  glide = car.x - cam - VW * 0.5; show('start');
});
function start(i) {
  audio(); buildLevel(i);
  state = 'play'; document.body.classList.add('playing'); show(null);
  cam = 0; car.x = VW * 0.5; car.y = 520; car.vx = car.vy = 0; car.s = 1; dragReset(); drag.u = U_START; drag.ty = 520; car.hurt = 0; trail.length = 0; fx.length = 0; sis.t = duo() ? 1 : 0;
  timeLeft = L.time; got = 0; lastTick = 0;
  if (i === 0) { P().jar = 0; P().jarMax = 0; persist(); } // a new trip starts counting from zero
  $('levelName').textContent = (i + 1) + '. ' + L.name; $('stars').textContent = 0;
  toast(i === 0 && diff ? 'Watch out for wind clouds! Their gusts blow you back, so fly over or under them.' : i === 0 ? 'Put a finger anywhere and slide it to fly. Slide right to go faster, or left to go back!' : L.final ? 'Mima and Papa\'s house is at the end!'
    : i % 5 === 0 ? 'Chapter ' + (L.ch + 1) + ': ' + CHAPTERS[L.ch] + '. Level ' + (i + 1) + ': ' + L.name : TH.wind ? 'Level ' + (i + 1) + ': ' + L.name + '. It\'s windy up here, hold on tight!' : 'Level ' + (i + 1) + ': ' + L.name, 4);
}
quickTap($('flyBtn'), () => { SFX.tap(); start(pickLvl); });
// the blanket picker: her blankets, locked ones greyed with how many more stars they need
function drawBlankets() {
  $('blTotal').textContent = save.total === 1 ? 'You have caught 1 heart.' : 'You have caught ' + save.total + ' hearts.';
  $('blGrid').innerHTML = ORDER.map(id => {
    const open = unlocked(id), more = need(id) - save.total;
    return `<button class="bl${open ? '' : ' locked'}${id === save.blanket ? ' sel' : ''}" data-id="${id}" aria-label="${BLANKETS[id]}${open ? '' : ' (locked)'}">
      <img src="carpet-${id}-${ME}.png" alt=""><span>${BLANKETS[id]}</span><i>${open ? (id === save.blanket ? 'Flying it!' : '&nbsp;') : LOCK_SVG + ' ' + more + ' more ' + STAR_SVG.replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px"')}</i></button>`;
  }).join('');
}
$('blGrid').addEventListener('click', e => {
  const b = e.target.closest('.bl'); if (!b) return; const id = b.dataset.id;
  audio(); SFX.tap();
  if (!unlocked(id)) { const m = need(id) - save.total; toast('Catch ' + m + ' more heart' + (m === 1 ? '' : 's') + ' to unlock it!', 2.5); return; }
  setBlanket(id); drawBlankets();
});
quickTap($('blanketBtn'), () => { SFX.tap(); drawBlankets(); show('blankets'); });
quickTap($('blDone'), () => { SFX.tap(); show('menu'); });
function pauseGame() { if (state !== 'play') return; state = 'pause'; document.body.classList.remove('playing'); show('pause'); dragReset(); }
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

// ---------- input: drag anywhere ----------
// She puts a finger down anywhere and the carpet copies its movement: slide up an inch and the carpet goes up an inch.
// The carpet always stays in the middle of the screen and the world scrolls past it, so left and right set the speed:
// when her finger goes down the carpet drifts gently forward; the further she slides right, the faster it flies;
// sliding left slows it, stops it, then flies it backward (to go back for a missed star). Each new touch starts
// gentle again. Lifting the finger makes the carpet slow down and hover.
// drag.u: the speed setting, 0 (fastest backward) to 1 (fastest forward); drag.ty: the height it is heading to.
const U_START = 0.44;
const drag = { on: false, id: null, px: 0, py: 0, u: U_START, ty: 520 };
const U_SPAN = () => VW * 0.4; // how far (in world units, after the 1.15 boost) a slide takes from slowest to fastest
function dragReset() { drag.on = false; drag.id = null; touch = null; }
// on the start screen she can fly about the same way as in a level (no timer, nothing to hit)
const freeFly = () => state === 'menu' && screenOn === 'start';
const canSteer = () => state === 'play' || freeFly();
let flown = false; // on the start screen she cruises along by herself until the first touch
let glide = 0; // after the back arrow: how far left of the middle she still is (shrinks to 0)
cv.addEventListener('pointerdown', e => {
  audio();
  if (freeFly() && drag.id == null && onCloud(e.clientX / K, e.clientY / K)) { e.preventDefault(); setDuo(!duo()); return; }
  if (canSteer()) {
    if (drag.id != null) return; // one finger steers; a second finger is ignored
    e.preventDefault(); drag.id = e.pointerId; drag.on = true; drag.px = e.clientX; drag.py = e.clientY; drag.u = U_START; flown = true; drag.x0 = e.clientX; drag.y0 = e.clientY; drag.t0 = performance.now(); drag.moved = 0;
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    return;
  }
  easterTap(e.clientX / K + cam, e.clientY / K);
});
cv.addEventListener('pointermove', e => {
  if (e.pointerId !== drag.id || !canSteer()) return;
  drag.moved = Math.max(drag.moved || 0, Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0));
  const dx = (e.clientX - drag.px) / K, dy = (e.clientY - drag.py) / K; drag.px = e.clientX; drag.py = e.clientY;
  drag.u = clamp(drag.u + dx * 1.15 / U_SPAN(), 0, 1);
  drag.ty = clamp(drag.ty + dy * 1.15, TOP + 70, GY - 80);
});
const up = e => {
  if (e.pointerId !== drag.id) return;
  // a quick tap (not a drag) on her sister on the blanket: she hops back to her cloud
  if (e.type === 'pointerup' && freeFly() && duo() && sis.t >= 1 && drag.moved < 14 && performance.now() - drag.t0 < 450 && onSisSeat(e.clientX / K, e.clientY / K)) setDuo(false);
  drag.on = false; drag.id = null;
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
// arrow keys too, for a keyboard
const keys = {};
addEventListener('keydown', e => { if (!/^Arrow/.test(e.key) || !canSteer()) return; keys[e.key] = 1; flown = true; keyPad(); e.preventDefault(); });
addEventListener('keyup', e => { if (!/^Arrow/.test(e.key)) return; delete keys[e.key]; keyPad(); });
function keyPad() { const x = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), y = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0); touch = x || y ? { x, y } : null; }

// ---------- each frame ----------
function speedFor(u) { return u < 0.1 ? -340 * (1 - u / 0.1) : u < 0.18 ? 0 : u < 0.35 ? 240 * (u - 0.18) / 0.17 : 240 + 440 * (u - 0.35) / 0.65; }
// the start screen: she stays in the middle of the screen and the scenery scrolls, steered just like in a level
function freeFlyUpdate(dt, t) {
  // she stays below the Easy, Medium and Hard buttons, so the title and buttons never hide her
  const top = clamp($('goRow').getBoundingClientRect().bottom / K + 150, TOP + 70, GY - 120);
  if (touch) { drag.u = clamp(drag.u + touch.x * 1.2 * dt, 0, 1); drag.ty += touch.y * 600 * dt; }
  drag.ty = clamp(drag.ty, top, GY - 80);
  car.s = lerp(car.s, 1, Math.min(1, dt * 3.5));
  if (!flown) { car.vx = 90; car.x += 90 * dt; car.y = lerp(car.y, 620 + Math.sin(t * 1.3) * 22, Math.min(1, dt * 3.5)); drag.ty = car.y; }
  else if (drag.on || touch) {
    car.vx += (speedFor(drag.u) - car.vx) * Math.min(1, dt * 4); car.x += car.vx * dt;
    const ny = lerp(car.y, drag.ty, Math.min(1, dt * 14)); car.vy = (ny - car.y) / Math.max(dt, 1e-3); car.y = ny;
  } else { const k = Math.exp(-dt * 2.2); car.vx *= k; car.x += car.vx * dt; car.vy = Math.sin(t * 2) * 30; car.y += car.vy * dt; drag.ty = car.y; }
  car.y = clamp(car.y, top, GY - 80);
  car.tilt = lerp(car.tilt, flown ? clamp(car.vy / 2600, -0.18, 0.18) : Math.sin(t * 1.3 + 1) * 0.03, Math.min(1, dt * 8));
  glide *= Math.exp(-dt * 3.5); if (Math.abs(glide) < 0.5) glide = 0;
  cam = car.x - VW * 0.5 - glide;
  sis.t = clamp(sis.t + (duo() ? 1 : -1) * dt / SIS_HOP, 0, 1);
  spawnTrail(dt, Math.min(1, Math.abs(car.vx) / 400 + 0.2));
}
// ---- her sister's cloud on the start screen ----
const SIS_HOP = 0.55; // seconds for a hop between the cloud and the blanket
// the cloud stays put on the screen (it doesn't scroll away), on the left, below the start buttons
function cloudSpot() { return { x: Math.max(170, Math.min(230, VW * 0.14)), y: 760 }; }
function seatSpot() { const b = Math.sin(frameT * 2.2) * 5; return { x: car.x - cam + SIS_SEAT.x * car.s, y: car.y + b + SIS_SEAT.y * car.s }; }
function setDuo(on) { if (duo() === on) return; duoOn = on; audio(); SFX.hop(); }
// a finger on the start screen at (x, y) in screen units: is it on her sister or her cloud?
function onCloud(x, y) { const p = cloudSpot(); return Math.abs(x - p.x) < 120 && y > p.y - 200 && y < p.y + 70; }
function onSisSeat(x, y) { const p = seatSpot(); return Math.abs(x - (p.x + 20)) < 70 && y > p.y - 175 && y < p.y + 15; }
function drawSisCloud() {
  const p = cloudSpot(), bob = Math.sin(frameT * 1.6) * 6;
  c.save(); c.translate(p.x, p.y + bob);
  // a soft, friendly white cloud (no face: this one is her sister's seat)
  c.fillStyle = 'rgba(255,255,255,.95)';
  for (const [px, py, r] of [[-58, 8, 34], [-22, -6, 44], [24, -10, 46], [62, 6, 32], [0, 18, 40], [-40, 22, 30], [40, 22, 30]]) { c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(200,225,250,.55)'; c.beginPath(); c.ellipse(0, 40, 88, 12, 0, 0, TAU); c.fill();
  c.restore();
  if (sis.t <= 0) drawWaving(p.x - 20, p.y - 30 + bob);
}
// her sister sitting on the cloud, waving one arm (the picture has no near arm; it is drawn here)
function drawWaving(x, y) {
  if (!PIC.wave.complete) return;
  c.save(); c.translate(x, y); const k = sizeOf(SIS); c.scale(k, k);
  c.drawImage(PIC.wave, SIS_PIC.x, SIS_PIC.y, CW, CH);
  const sx = 24, sy = -75, a = -2.2 + Math.sin(frameT * 7) * 0.45, hx = sx + Math.cos(a) * 44, hy = sy + Math.sin(a) * 44;
  c.lineCap = 'round'; c.strokeStyle = SIS_COLS.skin; c.lineWidth = 6; c.beginPath(); c.moveTo(sx, sy); c.lineTo(hx, hy); c.stroke();
  c.globalAlpha = 0.55; c.strokeStyle = SIS_COLS.sleeve; c.lineWidth = 9; c.beginPath(); c.moveTo(sx, sy); c.lineTo(hx, hy); c.stroke(); c.globalAlpha = 1;
  c.fillStyle = SIS_COLS.skin; c.beginPath(); c.arc(hx, hy, 5.5, 0, TAU); c.fill(); c.restore();
}
// while she hops between the cloud and the blanket, she is drawn on her own, sailing in an arc
function drawSisHop() {
  if (sis.t <= 0 || sis.t >= 1) return;
  const a = cloudSpot(), b = seatSpot(), u = sis.t * sis.t * (3 - 2 * sis.t), ax = a.x - 20, ay = a.y - 30;
  const x = lerp(ax, b.x, u), y = lerp(ay, b.y, u) - Math.sin(u * Math.PI) * 150, s = lerp(1, car.s, u) * sizeOf(SIS);
  if (!PIC.sister.complete) return;
  c.save(); c.translate(x, y); c.scale(s, s); c.drawImage(PIC.sister, SIS_PIC.x, SIS_PIC.y, CW, CH); c.restore();
}
const STOP = () => L.len - 340; // the carpet is steered down to the house from here
function update(dt, t) {
  car.t += dt;
  if (freeFly()) { freeFlyUpdate(dt, t); return; }
  if (state === 'menu' || state === 'msg' && !tEnd) {
    // on the start screen she floats in the middle; with the levels showing she glides down to the lower left corner,
    // a little smaller, so no button covers her
    const corner = state === 'menu' && (screenOn === 'menu' || screenOn === 'blankets');
    sis.t = duo() ? 1 : 0;
    const s = corner ? (innerWidth < 720 ? 0.68 : 0.8) : 1, tx = corner ? cam + 30 + CX * s : cam + VW * 0.32, ty = corner ? 1000 - (CH - CY) * s - 25 : 720 + Math.sin(t * 1.3) * 22;
    const k = Math.min(1, dt * 3.5);
    cam += 90 * dt; car.s = lerp(car.s, s, k); car.x = lerp(car.x - cam + 90 * dt, tx - cam, k) + cam; car.y = lerp(car.y, ty + (corner ? Math.sin(t * 1.3) * 8 : 0), k); car.tilt = Math.sin(t * 1.3 + 1) * 0.03;
    spawnTrail(dt, 1); return;
  }
  if (state === 'pause') return;
  if (state === 'play') {
    timeLeft -= dt;
    if (timeLeft <= 10 && Math.ceil(timeLeft) !== lastTick) { lastTick = Math.ceil(timeLeft); if (timeLeft > 0) SFX.tick(); }
    // steering (see "drag anywhere" above). Arrow keys act like a finger sliding steadily.
    if (touch) { drag.u = clamp(drag.u + touch.x * 1.2 * dt, 0, 1); drag.ty = clamp(drag.ty + touch.y * 600 * dt, TOP + 70, GY - 80); }
    const steering = drag.on || !!touch;
    if (car.hurt > 0) car.hurt -= dt;
    if (car.hurt <= 0.5) car.blow = false;
    const wind = TH.wind ? Math.sin(t * 0.8 + Math.sin(t * 0.31) * 2) * 130 * dt : 0; // strong mountain winds push her up and down
    if (car.hurt > 0.5) { // bumped: knocked back for a moment, then she steers again from wherever she ended up
      car.x += car.vx * dt; car.y += car.vy * dt; const k = Math.exp(-dt * (car.blow ? 2 : 3)); car.vx *= k; car.vy *= k; drag.ty = car.y;
    } else if (steering) {
      // u below 0.1: backward (fastest at 0); then a still spot; then forward, gently at first (where each touch starts)
      // and up to full speed at 1
      const want = speedFor(drag.u);
      car.vx += (want - car.vx) * Math.min(1, dt * 4); car.x += car.vx * dt;
      drag.ty = clamp(drag.ty + wind, TOP + 70, GY - 80);
      const ny = lerp(car.y, drag.ty, Math.min(1, dt * 14)); car.vy = (ny - car.y) / Math.max(dt, 1e-3); car.y = ny;
    } else { // finger lifted: slow down and hover
      const k = Math.exp(-dt * 2.2); car.vx *= k; car.x += car.vx * dt; car.vy = Math.sin(t * 2) * 30; car.y += car.vy * dt + wind; drag.ty = car.y;
    }
    car.x = clamp(car.x, VW * 0.5, STOP()); car.y = clamp(car.y, TOP + 70, GY - 80);
    car.tilt = lerp(car.tilt, clamp(car.vy / 2600, -0.18, 0.18) + (car.hurt > 0 ? Math.sin(car.hurt * 30) * 0.12 : 0), Math.min(1, dt * 8));
    // things
    for (const o of things) {
      if (o.gone) continue;
      if (o.x < cam - 300 || o.x > cam + VW + 600) { if (o.k === 'flyer' && o.x < cam + VW + 600 && o.x > cam) {} else continue; }
      if (o.k === 'bob') { const y0 = o.y; o.y = 470 + Math.sin(t * o.sp + o.ph) * o.amp; o.vy = (o.y - y0) / Math.max(dt, 1e-3); }
      if (o.k === 'flyer' && o.x < cam + VW + 300) { o.x -= o.v * dt; o.y += Math.sin(t * 2 + o.ph) * 40 * dt; }
      if (o.k === 'wind') { // flying into a gust (in front of the cloud) blows her about a screen back
        if (o.cd > 0) o.cd -= dt;
        if (o.cd <= 0 && car.hurt <= 0 && car.x + 90 > o.x - GUST && car.x < o.x - 40 && Math.abs(car.y - o.y) < GUST_H) {
          o.cd = 2.5; car.hurt = 1.7; car.blow = true; car.vx = -2200; car.vy = 0; dragReset();
          SFX.whoosh(); burst(car.x + 60, car.y - 20, '#eaf6ff', 14); pop(car.x, car.y - 90, 'Whoosh!'); continue;
        }
      }
      if (o.k === 'star' || o.k === 'clock') {
        if (hits(o, 14)) {
          o.gone = true;
          if (o.k === 'star') { got++; $('stars').textContent = got; SFX.star(); burst(o.x, o.y, '#ffe28a', 8); }
          else { timeLeft += 5; SFX.clock(); burst(o.x, o.y, '#bfeaff', 12); pop(o.x, o.y, '+5 seconds!'); }
        }
      } else if (car.hurt <= 0 && hits(o)) {
        car.hurt = 1.1; car.blow = false; car.vx = -320; car.vy = (car.y < (o.y || GY - o.h / 2) ? -260 : 260); SFX.bump(); burst(car.x, car.y - 30, '#ffffff', 10);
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
    if (L.final && tEnd > 1.9 && Math.random() < dt * 4) hearts();
    if (tEnd > (L.final ? 4.6 : 3.6) && !arriveFlags.card) { arriveFlags.card = 1; endCard(); }
    if (L.final) { easterUpdate(); surpriseUpdate(dt); }
  }
  // camera follows the carpet, and stops with the whole house in view
  // while flying, the carpet is fixed to the middle of the screen: the world moves with it, with no lag
  const camMax = L.len - 470;
  if (state === 'play') cam = clamp(car.x - VW * 0.5, 0, camMax);
  else { const want = state === 'arrive' ? (arriveFlags.card ? L.len - (L.final ? 250 : 300) : camMax) : clamp(car.x - VW * 0.3, 0, camMax); cam = lerp(cam, want, Math.min(1, dt * (state === 'arrive' ? 2 : 6))); }
  spawnTrail(dt, Math.min(1, Math.abs(car.vx) / 400 + 0.2));
}
let arriveFlags = {}, newBlankets = [];
function arrive() {
  state = 'arrive'; tEnd = 0; arriveFlags = {}; dragReset(); document.body.classList.remove('playing');
  const pr = P(), was = pr.best[lvl]; pr.best[lvl] = Math.max(was || 0, got);
  if (pr.open < lvl + 2) pr.open = lvl + 2;
  if (L.final) pr.found = (pr.found || 0) + 1;
  // count this level's stars toward the trip; at the big house the trip total picks Mima and Papa's surprise, then starts again
  pr.jar += got; pr.jarMax += levelStars;
  const had = ORDER.filter(unlocked); save.total += got; newBlankets = ORDER.filter(id => unlocked(id) && !had.includes(id)); own();
  if (L.final) { gift = { n: pr.jar, max: Math.max(1, pr.jarMax) }; gift.tier = giftTier(gift); pr.jar = 0; pr.jarMax = 0; }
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
    const g = gift, more = g.tier < 3 ? ' Catch even more hearts next time for a bigger surprise!' : '';
    const text = !g.n ? 'Big hugs at the big house! They were waiting for you the whole time. Catch hearts on the way for a surprise!'
      : 'You caught ' + g.n + (g.n === 1 ? ' heart' : ' hearts') + ' on the way! ' + SURPRISE[g.tier] + more;
    message('You found Mima and Papa!', text, [[g.n, 'hearts this trip'], [fmt(left), 'time to spare']],
      [['Fly again', 'big', () => start(0)], ['Menu', 'mid', menu]], true);
  } else {
    const chEnd = lvl % 5 === 4 ? ' Chapter ' + (L.ch + 1) + ' done! A good place to stop.' : '';
    message(L.who + ' opened the door!', '“' + L.say + '”' + chEnd, [[got, 'hearts caught'], [save.total, 'hearts in all'], [fmt(left), 'time to spare']],
      [['Next level', 'big', () => start(lvl + 1)], ['Menu', 'mid', menu]], true);
  }
}
function timeUp() {
  state = 'msg'; tEnd = 1; dragReset(); document.body.classList.remove('playing'); SFX.over();
  const far = Math.round(clamp((car.x - 330) / (STOP() - 330), 0, 1) * 100);
  message('Oops, out of time!', far > 60 ? 'The house was so close! Fly fast and grab the clocks for extra time.' : 'Slide your finger to the right to fly faster, and keep it down while you fly.',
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
function hearts() { const gx = L.len + HDOOR - 60; fx.push({ k: 'heart', x: gx + (Math.random() - 0.5) * 300, y: GY - 200, vx: (Math.random() - 0.5) * 30, vy: -70 - Math.random() * 40, life: 2.5 }); }
// ---------- Mima and Papa's surprise ----------
// The more of the trip's stars she caught, the bigger the surprise at the big house:
// 1 Papa juggles hearts, 2 a dance party, 3 a dance party and fireworks.
let gift = { n: 0, max: 1, tier: 0 };
const SURPRISE = ['', 'Papa juggles hearts for you!', 'Mima and Papa throw a dance party!', 'A dance party AND fireworks over the big house!'];
function giftTier(g) { if (!g.n) return 0; const f = g.n / g.max; return f >= 0.6 ? 3 : f >= 0.3 ? 2 : 1; }
const PARTY_LEN = 12;
const PARTY_T = 3.6; // when the surprise starts (seconds after arriving)
function partyT() { return gift.n && tEnd > PARTY_T ? tEnd - PARTY_T : -1; }
function surpriseUpdate(dt) {
  if (!gift.n) return;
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
// Papa juggling three golden hearts over his head
function drawJuggle(p) {
  const h = grandHead(1), x = h.x - cam, y = h.y - 120;
  for (let i = 0; i < 3; i++) {
    const a = p * 4.2 + i * TAU / 3, sx = x + Math.cos(a) * 58, sy = y - Math.abs(Math.sin(a)) * 70 + 40;
    heartPath(c, sx, sy, 20); c.fillStyle = '#f6c443'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#b9761a'; c.stroke();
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
function grandSpread() { const w = arriveFlags.walk; return w == null ? 0 : (duo() ? SPREAD_DUO : SPREAD) * clamp((tEnd - w - 0.4) / 1.2, 0, 1); }
const SPREAD_DUO = 112, SIS_DELAY = 0.3, DUO_GAP = 40; // with her sister: Mima and Papa step further apart, the sister hops off just after her
function grandHead(who) { return { x: grandX() + who * (GAP + grandSpread()) * GS, y: GY + 14 - 228 * GS }; }
// where the girl is now: on the blanket, or standing (feet on the ground) while she walks over
const HOP = 0.45, WALK_V = 230;
function girlNow() { return walkerNow(0, -20, 8, duo() ? DUO_GAP : 0); }
function sisNow() { return walkerNow(SIS_DELAY, SIS_SEAT.x, SIS_SEAT.y, -DUO_GAP); }
// delay: how long after the first hop she hops; (sx, sy): her seat on the blanket; dx: where she stands, from the middle
function walkerNow(delay, sx, sy, dx) {
  const w = arriveFlags.walk;
  const seat = { x: car.x + sx, y: car.y + Math.sin(frameT * 2.2) * 5 + sy };
  if (w == null || tEnd - w < delay) return { sitting: true, x: seat.x, y: seat.y };
  const t = tEnd - w - delay, gx = grandX() + dx, feet = GY + 12, startX = seat.x + 10;
  if (t < HOP) { const u = t / HOP; return { x: lerp(startX, startX + 40, u), y: lerp(seat.y + 10, feet, u) - Math.sin(u * Math.PI) * 70, hop: true }; }
  const dist = gx - (startX + 40), walkT = dist / WALK_V, u = clamp((t - HOP) / walkT, 0, 1);
  const x = lerp(startX + 40, gx, u), walking = u < 1;
  return { x, y: feet - (walking ? Math.abs(Math.sin((t - HOP) * 9)) * 12 : 0), walking, sway: walking ? Math.sin((t - HOP) * 9) * 0.06 : 0, there: !walking, tThere: t - HOP - walkT };
}
// hearts fly from the girl to Mima and Papa; when her sister came along, from both girls (the sister a moment later)
function sendLove() {
  const girls = [[girlNow(), sizeOf(ME), 0]]; if (duo()) girls.push([sisNow(), sizeOf(SIS), 0.18]);
  for (const [g, k, wait] of girls) {
    const from = g.sitting ? { x: g.x + 10, y: g.y - 120 * k } : { x: g.x, y: g.y - STAND_H * 0.75 * k };
    for (let i = 0; i < 6; i++) loveHeart(from, -wait - i * 0.12, i);
  }
  SFX.love();
}
function loveHeart(from, t0, i) {
  {
    const to = grandHead(i % 2 ? 1 : -1);
    fx.push({ k: 'love', x: from.x, y: from.y, vx: 0, vy: 0, life: 9, t: t0, dur: 1.1 + Math.random() * 0.3, x0: from.x, y0: from.y, tx: to.x + (Math.random() - 0.5) * 40, ty: to.y + (Math.random() - 0.5) * 30, arc: 90 + Math.random() * 120 });
  }
}
function easterTap(wx, wy) {
  // taps count as soon as Mima and Papa start coming out (they fade in from 1.4 s)
  if (!L.final || state !== 'arrive' || tEnd < 1.4) return;
  const g = girlNow(), gx = grandX();
  // the girl: on her blanket, the whole blanket counts too; standing, a box a bit bigger than her
  const onGirl = g.sitting ? Math.abs(wx - car.x) < CW / 2 + 10 && wy > car.y - 200 && wy < car.y + 80
    : Math.abs(wx - g.x) < 70 && wy > g.y - STAND_H - 40 && wy < g.y + 40
      // her sister, standing beside her, counts too (on the blanket she's inside the blanket's box already)
      || duo() && !sisNow().sitting && Math.abs(wx - sisNow().x) < 70 && wy > sisNow().y - STAND_H - 40 && wy < sisNow().y + 40;
  // Mima and Papa: their open arms and hands, hair and feet
  const half = (GAP + grandSpread() + 130) * GS;
  const onGrand = Math.abs(wx - gx) < half && wy > GY - 280 && wy < GY + 60;
  const nearGirl = Math.abs(wx - g.x) <= 45 || duo() && Math.abs(wx - sisNow().x) <= 45;
  if (onGirl && !(onGrand && !g.sitting && !nearGirl)) { sendLove(); return; }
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
  if (duo()) { const s = sisNow(); if (!s.sitting) drawStander(PIC.sisStand, s, sizeOf(SIS)); }
  if (arriveFlags.walk == null) return;
  drawStander(PIC.stand, girlNow(), sizeOf(ME));
}
function drawStander(pic, g, k) {
  if (!pic.complete) return;
  const w = (pic.naturalWidth || 200) * STAND_K, h = 636 * STAND_K; // the gowns' pictures are wider than 200
  const d = g.there ? dance(0) : { y: 0, r: 0 };
  c.save(); c.translate(g.x - cam, g.y + d.y); c.rotate((g.sway || 0) + d.r);
  c.fillStyle = 'rgba(59,74,99,.2)'; c.beginPath(); c.ellipse(0, 2, 34, 7, 0, 0, TAU); c.fill();
  if (k && k !== 1) c.scale(k, k);
  c.drawImage(pic, -w / 2, -632 * STAND_K, w, h); c.restore();
}
function easterUpdate() {
  const w = arriveFlags.walk; if (w == null) return;
  const g = girlNow();
  if (g.walking) { const n = Math.floor((tEnd - w - HOP) * 9 / Math.PI); if (n !== arriveFlags.steps) { arriveFlags.steps = n; SFX.step(); } }
  if (g.there && (!duo() || sisNow().there) && !arriveFlags.portrait) {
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
  const inLevel = state !== 'menu' && !(state === 'msg' && !tEnd);
  (BHW.FAR[TH.far] || BHW.FAR.hills)(c, VW, cam, TH, frameT);
  if (inLevel) {
    // the house at the end of the level
    const hx = L.len - cam;
    if (hx < VW + 100) {
      if (L.final) drawBigHouse(hx, frameT);
      else { const open = state === 'arrive' || state === 'msg' ? clamp((tEnd - 1.6) / 0.5, 0, 1) : 0; drawCottage(hx, L, open, frameT); }
    }
  }
  BHW.drawGround(c, VW, cam, TH, frameT, inLevel ? L.len : 1e9);
  if (inLevel) {
    for (const o of things) {
      if (o.gone) continue; const x = o.x - cam; if (x < -300 || x > VW + (o.k === 'wind' ? GUST + 300 : 300)) continue;
      if (o.k === 'star') drawStar(x, o.y, o.r, frameT, o.x);
      else if (o.k === 'clock') drawClock(x, o.y, frameT);
      else if (o.k === 'cloud') drawCloud(x, o.y, frameT, true);
      else if (o.k === 'wind') drawWind(x, o.y, frameT);
      else if (o.k === 'bob') { if (TH.bob === 'cloud') drawCloud(x, o.y, frameT, false); else BHW.drawBob(c, TH.bob, x, o.y, frameT, o.vy || 0); }
      else if (o.k === 'tall') drawTall(o, x);
      else if (o.k === 'hang') drawHang(x, o.b);
      else if (o.k === 'flyer') BHW.drawFlyer(c, TH.flyer, x, o.y, frameT + o.ph);
    }
  }
  const flicker = car.hurt > 0 && Math.floor(car.hurt * 12) % 2 ? 0.45 : 1;
  const finale = inLevel && L.final && (state === 'arrive' || state === 'msg');
  if (freeFly()) drawSisCloud();
  const sisOn = duo() && sis.t >= 1 && !(finale && !sisNow().sitting);
  drawCarpet(frameT, car.x - cam, car.y + Math.sin(frameT * 2.2) * 5, car.tilt, flicker, finale && arriveFlags.walk != null, sisOn);
  if (freeFly()) drawSisHop();
  if (finale) {
    drawGrandparents(); drawStanding();
    const p = partyT(); if (p >= 0 && gift.tier === 1) drawJuggle(p);
    if (p >= 0 && gift.tier >= 2) { // coloured party lights on the snow
      const cols = ['255,120,178', '106,209,255', '255,210,63', '155,99,230'], k = Math.min(1, p / 0.8) * clamp(PARTY_LEN + 1 - p, 0, 1);
      for (let i = 0; i < 4; i++) { const x = grandX() - cam + Math.sin(p * 1.3 + i * 1.7) * 260; c.fillStyle = 'rgba(' + cols[i] + ',' + (0.22 * k) + ')'; c.beginPath(); c.ellipse(x, GY + 20, 90, 22, 0, 0, TAU); c.fill(); }
    }
  } // Mima and Papa come out to the bottom of the steps
  if (inLevel && !L.final && state === 'arrive' && tEnd > 2 && !arriveFlags.card) bubble(L.len + COT.door - cam, GY - 300, L.say, clamp((tEnd - 2) / 0.4, 0, 1));
  drawFx(dt);
  if (state === 'play' || state === 'pause') drawProgress();
  if (canSteer() && drag.on) { // a soft ring under her finger, so she can see it is steering
    const fx2 = drag.px / K, fy2 = drag.py / K; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 6; c.beginPath(); c.arc(fx2, fy2, 52, 0, TAU); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(fx2, fy2, 52, 0, TAU); c.fill();
    // an arrow in the ring shows which way and how fast she is flying
    const v = clamp(car.vx / 680, -1, 1);
    if (Math.abs(v) > 0.04) { const d = Math.sign(v), len = 14 + Math.abs(v) * 26; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(fx2 - d * len, fy2); c.lineTo(fx2 + d * len, fy2); c.moveTo(fx2 + d * (len - 14), fy2 - 14); c.lineTo(fx2 + d * len, fy2); c.lineTo(fx2 + d * (len - 14), fy2 + 14); c.stroke(); } }
  BHW.drawFall(c, VW, dt, (inLevel || freeFly() ? Math.max(0, car.vx) : 90) + (TH.wind && inLevel ? 260 : 0), TH.fall);
  if (arriveFlags.flash > 0) { c.fillStyle = 'rgba(255,255,255,' + (arriveFlags.flash * 0.7).toFixed(3) + ')'; c.fillRect(0, 0, VW, 1000); arriveFlags.flash = Math.max(0, arriveFlags.flash - dt * 2.5); }
}
// Start once the carpet picture is ready, so the first frame shows the girl.
let started = false;
function go() { if (started) return; started = true; menu(true); requestAnimationFrame(frame); if (window.ldHide) requestAnimationFrame(() => ldHide()); }
if (PIC.carpet.complete) go(); else { PIC.carpet.onload = go; PIC.carpet.onerror = go; setTimeout(go, 3000); }

// test hook: lets the automated checks jump around the game
window.__bh = { start, sis: () => sisNow(), setDiff, get diff() { return diff; }, P: () => P(), levelFor, get state() { return state; }, car, LEVELS, setTime: v => timeLeft = v, jump: x => { car.x = x; cam = x - VW * 0.3; }, things: () => things, girl: () => girlNow(), tap: (wx, wy) => easterTap(wx, wy), grand: who => grandHead(who), get tEnd() { return tEnd; }, setTotal: n => { save.total = n; }, newBlankets: () => newBlankets, fxCount: k => fx.filter(p => p.k === k).length, flags: () => arriveFlags, save: () => save, gift: () => gift, levelStars: () => levelStars, get cam() { return cam; }, get K() { return K; }, menu, setOpen: n => { save.open = n; }, duo: () => duo(), setDuo };
})();
