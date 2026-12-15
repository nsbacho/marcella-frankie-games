// Shared runner engine for the runner games (Run, Baby Fox, Run! and Run, Deeters, Run!).
// Each game folder has an index.html and a theme.js. The theme calls Runner.game(h => ({...}))
// with its name, colours, character drawing, collectible and wardrobe. Fixes made here reach every game.
window.Runner = { game(makeTheme) {
const TAU = Math.PI * 2;
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
function star(c, x, y, r, n = 5, inner = 0.45) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rad = i % 2 ? r * inner : r; c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  c.closePath();
}
const T = makeTheme({ TAU, rr, star });
const C = T.colors;
buildPage();
const $ = id => document.getElementById(id);
const cv = $('cv'), cx = cv.getContext('2d');
const VH = 540, GY = 452, G = 2400, PX_PER_M = 40, PHL = 450, MAXH = 5;
let W = 0, H = 0, S = 1, VW = 960, DPR = 1, FX = 200;

function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = innerWidth; H = innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  S = H / VH; VW = W / S; FX = Math.min(230, VW * 0.22);
  if (state === 'play' && isPortraitTouch()) pauseGame();
}
const isPortraitTouch = () => matchMedia('(orientation:portrait) and (pointer:coarse)').matches;

// ---------- save ----------
const SKEY = T.saveKey;
let save = Object.assign({ bank: 0, best: 0, muted: false }, JSON.parse(JSON.stringify(T.saveDefaults)));
try { const s = JSON.parse(localStorage.getItem(SKEY)); if (s) save = Object.assign(save, s); } catch (e) {}
const persist = () => { try { localStorage.setItem(SKEY, JSON.stringify(save)); } catch (e) {} };

const TABS = T.wardrobe.tabs;

// ---------- helpers ----------
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const hh = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const sm = t => t * t * (3 - 2 * t);
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function heartPath(c, x, y, s) {
  c.beginPath(); c.moveTo(x, y + s * 0.9);
  c.bezierCurveTo(x - s * 1.4, y, x - s * 0.9, y - s * 0.9, x, y - s * 0.35);
  c.bezierCurveTo(x + s * 0.9, y - s * 0.9, x + s * 1.4, y, x, y + s * 0.9); c.closePath();
}

// ---------- world phases ----------
const PH = T.phases || [
  { n: 'Misty Forest', skyT: '#9fc4f0', skyB: '#ffd9c2', sun: '#fff0b8', cloud: '#ffffff', hf: '#c3cdec', hn: '#9cc7b0', tree: '#5fa384', tree2: '#7fbf9c', trunk: '#8a6250', grass: '#86c776', grass2: '#6fb262', dirt: '#c9a07a', dirt2: '#b68b66', td: .95, fd: .25, sunY: 290, night: 0 },
  { n: 'Sunny Meadow', skyT: '#68bff2', skyB: '#d9f4ff', sun: '#fff3a6', cloud: '#ffffff', hf: '#b5e0b9', hn: '#8ccf78', tree: '#4fa761', tree2: '#79c47f', trunk: '#8a6250', grass: '#9bdc6c', grass2: '#83c95a', dirt: '#d6a874', dirt2: '#c29262', td: .28, fd: .8, sunY: 100, night: 0 },
  { n: 'Sunset Hills', skyT: '#8a74c8', skyB: '#ffb08a', sun: '#ffc27a', cloud: '#ffd0dc', hf: '#d39ab4', hn: '#a38ab8', tree: '#76659c', tree2: '#9a83b8', trunk: '#6a4a5a', grass: '#b0bf72', grass2: '#97a862', dirt: '#c08a72', dirt2: '#a87562', td: .55, fd: .45, sunY: 330, night: .12 },
  { n: 'Starry Night', skyT: '#18204a', skyB: '#47478a', sun: '#fff7d6', cloud: '#5a5f9a', hf: '#353f75', hn: '#2b3866', tree: '#263461', tree2: '#34467a', trunk: '#2a2440', grass: '#3f6f6e', grass2: '#335d5e', dirt: '#5a4a6e', dirt2: '#4a3c5e', td: .7, fd: .15, sunY: 620, night: 1 }];
for (const p of PH) for (const k in p) if (typeof p[k] === 'string' && p[k][0] === '#') p[k] = hex(p[k]);
let P = {}, phaseIdx = 0;
function computePalette(d) {
  const f0 = d / PHL, i = Math.floor(f0), f = f0 - i;
  const a = PH[i % 4], b = PH[(i + 1) % 4], t = f > 0.82 ? sm((f - 0.82) / 0.18) : 0;
  for (const k in a) {
    const va = a[k], vb = b[k];
    if (Array.isArray(va)) P[k] = `rgb(${va.map((v, j) => Math.round(v + (vb[j] - v) * t)).join(',')})`;
    else if (typeof va === 'number') P[k] = va + (vb - va) * t;
  }
  return t > 0.5 ? i + 1 : i;
}

// ---------- state ----------
let state = 'title', cam = 0, time = 0, speed = 0, dist = 0;
let trail = [], fox, ents = [], parts = [], nextX = 0, hearts = MAXH, berries = 0, banner = null, endT = 0, lastHUD = '';
function resetFox() { fox = { y: GY, vy: 0, ground: true, jumps: 0, buf: 0, inv: 0, slow: 1, dash: 0, ouch: 0, rp: 0, rb: 0, fly: 0, wf: 0, shield: false, mag: 0, duck: 0, duckHold: false }; trail = []; }
let mileNext = 1000;
resetFox();

// ---------- audio ----------
let AC = null, master, musicBus, sfxBus, nextNote = 0, step = 0, lastMel = 2;
function audioInit() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = AC.createGain(); master.gain.value = save.muted ? 0 : 0.9; master.connect(AC.destination);
  musicBus = AC.createGain(); musicBus.gain.value = 0.55; musicBus.connect(master);
  sfxBus = AC.createGain(); sfxBus.gain.value = 0.8; sfxBus.connect(master);
  const b = AC.createBuffer(1, 1, 22050), s = AC.createBufferSource(); s.buffer = b; s.connect(AC.destination); s.start(0);
  nextNote = AC.currentTime + 0.1;
  setInterval(scheduleMusic, 60);
}
const mf = m => 440 * Math.pow(2, (m - 69) / 12);
function tone(f, t0, dur, type, vol, dest, f2) {
  if (!AC) return;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(dest || sfxBus); o.start(t0); o.stop(t0 + dur + 0.05);
}
const CHORDS = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
const PENTA = [67, 69, 72, 74, 76, 79, 81, 84];
function scheduleMusic() {
  if (!AC || AC.state !== 'running') return;
  const stepDur = 60 / 100 / 2;
  if (nextNote < AC.currentTime - 0.5) nextNote = AC.currentTime + 0.05;
  while (nextNote < AC.currentTime + 0.25) {
    if (state !== 'pause') {
      const bar = Math.floor(step / 8) % 4, s = step % 8, ch = CHORDS[bar];
      if (s === 0 || s === 4) tone(mf(ch[0] - 12), nextNote, 0.55, 'sine', 0.16, musicBus);
      if (s === 2 || s === 6) tone(mf(ch[s === 2 ? 1 : 2]), nextNote, 0.3, 'sine', 0.05, musicBus);
      if (Math.random() < (s % 2 ? 0.45 : 0.8)) {
        lastMel = Math.max(0, Math.min(PENTA.length - 1, lastMel + pick([-2, -1, -1, 0, 1, 1, 2])));
        let n = PENTA[lastMel];
        if (s === 0) n = ch[2] + 12;
        tone(mf(n), nextNote, 0.32, 'triangle', 0.07, musicBus);
      }
      step++;
    }
    nextNote += stepDur;
  }
}
const sfx = {
  jump() { const t = AC && AC.currentTime; tone(480, t, 0.16, 'sine', 0.22, null, 900); },
  jump2() { const t = AC && AC.currentTime; tone(700, t, 0.18, 'sine', 0.2, null, 1400); tone(1050, t + 0.05, 0.12, 'triangle', 0.08); },
  berry() { const t = AC && AC.currentTime; tone(1175, t, 0.08, 'triangle', 0.14); tone(1568, t + 0.05, 0.14, 'triangle', 0.12); },
  hit() { const t = AC && AC.currentTime; tone(330, t, 0.35, 'sine', 0.35, null, 110); tone(220, t, 0.2, 'triangle', 0.12, null, 90); },
  acorn() { const t = AC && AC.currentTime; [72, 76, 79, 84, 88, 91].forEach((n, i) => tone(mf(n), t + i * 0.06, 0.25, 'triangle', 0.13)); },
  heart() { const t = AC && AC.currentTime; tone(mf(76), t, 0.15, 'sine', 0.2); tone(mf(84), t + 0.1, 0.3, 'sine', 0.2); },
  rainbow() { const t = AC && AC.currentTime; [67, 69, 72, 76, 79, 81, 84].forEach((n, i) => tone(mf(n), t + i * 0.05, 0.3, 'sine', 0.12)); },
  flap() { const t = AC && AC.currentTime; tone(340, t, 0.14, 'triangle', 0.13, null, 620); },
  wings() { const t = AC && AC.currentTime; [72, 79, 84, 79, 88, 91].forEach((n, i) => tone(mf(n), t + i * 0.07, 0.28, 'triangle', 0.12)); },
  boing() { const t = AC && AC.currentTime; tone(260, t, 0.28, 'sine', 0.3, null, 780); tone(520, t + 0.04, 0.2, 'triangle', 0.08, null, 1300); },
  boop() { const t = AC && AC.currentTime; tone(600, t, 0.18, 'square', 0.06, null, 1200); },
  mile() { const t = AC && AC.currentTime; [72, 76, 79, 84, 79, 84, 88].forEach((n, i) => tone(mf(n), t + i * 0.09, 0.3, 'triangle', 0.14)); },
  shield() { const t = AC && AC.currentTime; tone(520, t, 0.35, 'sine', 0.18, null, 1040); tone(780, t + 0.08, 0.3, 'sine', 0.1, null, 1560); },
  pop() { const t = AC && AC.currentTime; tone(900, t, 0.12, 'triangle', 0.2, null, 300); },
  duck() { const t = AC && AC.currentTime; tone(420, t, 0.12, 'sine', 0.14, null, 220); },
  over() { const t = AC && AC.currentTime; [79, 76, 72, 67].forEach((n, i) => tone(mf(n), t + i * 0.18, 0.4, 'sine', 0.18)); },
  buy() { const t = AC && AC.currentTime; [72, 79, 84].forEach((n, i) => tone(mf(n), t + i * 0.08, 0.3, 'triangle', 0.14)); },
  tap() { const t = AC && AC.currentTime; tone(880, t, 0.06, 'sine', 0.1); }
};
function playSfx(name) { if (AC && !save.muted) sfx[name](); }

const drawFox = T.drawHero;

// ---------- scenery ----------
const STARS = Array.from({ length: 70 }, (_, i) => [hh(i, 1), hh(i, 2) * 0.55, hh(i, 3)]);
function drawScene(c) {
  const g = c.createLinearGradient(0, 0, 0, GY);
  g.addColorStop(0, P.skyT); g.addColorStop(1, P.skyB);
  c.fillStyle = g; c.fillRect(0, 0, VW, VH);
  const nf = P.night;
  if (nf > 0.02) {
    c.fillStyle = '#fff';
    for (const [sx, sy, sp] of STARS) {
      c.globalAlpha = nf * (0.4 + 0.6 * Math.abs(Math.sin(time * (1 + sp * 2) + sp * 9)));
      const r = 1 + sp * 1.6; c.beginPath(); c.arc(sx * VW, sy * VH, r, 0, TAU); c.fill();
    }
    const mx = VW * 0.78, my = 95;
    c.save(); c.globalAlpha = Math.max(0, (nf - 0.3) / 0.7); c.fillStyle = '#fff7d6';
    c.beginPath(); c.arc(mx, my, 34, 0, TAU); c.clip();
    c.beginPath(); c.rect(mx - 40, my - 40, 80, 80); c.arc(mx + 15, my - 10, 30, 0, TAU); c.fill('evenodd');
    c.restore();
  }
  if (P.sunY < 560) {
    const sx = VW * 0.72, sy = P.sunY;
    c.globalAlpha = 0.35 * (1 - nf); c.fillStyle = P.sun; c.beginPath(); c.arc(sx, sy, 75, 0, TAU); c.fill();
    c.globalAlpha = 1 - nf; c.beginPath(); c.arc(sx, sy, 48, 0, TAU); c.fill(); c.globalAlpha = 1;
  }
  // clouds
  c.fillStyle = P.cloud; c.globalAlpha = 0.85 - nf * 0.45;
  const co = cam * 0.06 + time * 8, cs = 330;
  for (let i = Math.floor(co / cs) - 1; i < (co + VW) / cs + 1; i++) {
    if (hh(i, 4) < 0.35) continue;
    const x = i * cs - co + hh(i, 5) * 120, y = 50 + hh(i, 6) * 140, s = 0.7 + hh(i, 7) * 0.6;
    c.beginPath(); c.ellipse(x, y, 46 * s, 18 * s, 0, 0, TAU); c.ellipse(x - 26 * s, y + 4 * s, 26 * s, 14 * s, 0, 0, TAU);
    c.ellipse(x + 20 * s, y - 10 * s, 28 * s, 20 * s, 0, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
  hills(c, P.hf, 330, cam * 0.15, 0.004, 30, 0.011, 12);
  hills(c, P.hn, 385, cam * 0.3, 0.006, 26, 0.017, 9);
  // trees
  const to = cam * 0.5, ts = 92;
  for (let i = Math.floor(to / ts) - 2; i < (to + VW) / ts + 2; i++) {
    if (hh(i, 8) > P.td) continue;
    const x = i * ts - to + hh(i, 9) * 50, base = 430 + hh(i, 10) * 18, s = 0.75 + hh(i, 11) * 0.5;
    c.fillStyle = P.trunk; c.fillRect(x - 5 * s, base - 40 * s, 10 * s, 40 * s);
    if (hh(i, 12) < 0.45) {
      c.fillStyle = P.tree;
      for (let j = 0; j < 3; j++) { const ty = base - 30 * s - j * 26 * s, tw = (40 - j * 9) * s; c.beginPath(); c.moveTo(x - tw, ty); c.lineTo(x + tw, ty); c.lineTo(x, ty - 44 * s); c.closePath(); c.fill(); }
    } else {
      c.fillStyle = P.tree; c.beginPath();
      c.arc(x, base - 68 * s, 32 * s, 0, TAU); c.arc(x - 24 * s, base - 48 * s, 24 * s, 0, TAU); c.arc(x + 24 * s, base - 48 * s, 24 * s, 0, TAU); c.fill();
      c.fillStyle = P.tree2; c.beginPath(); c.arc(x - 8 * s, base - 78 * s, 14 * s, 0, TAU); c.fill();
    }
  }
  // ground
  c.fillStyle = P.dirt; c.fillRect(0, GY + 10, VW, VH - GY);
  c.fillStyle = P.dirt2;
  const po = cam, ps = 70;
  for (let i = Math.floor(po / ps) - 1; i < (po + VW) / ps + 1; i++) {
    const x = i * ps - po + hh(i, 16) * 40, y = GY + 34 + hh(i, 17) * 50;
    c.beginPath(); c.ellipse(x, y, 7 + hh(i, 18) * 6, 4, 0, 0, TAU); c.fill();
  }
  c.fillStyle = P.grass; c.fillRect(0, GY - 2, VW, 16);
  const go = cam % 28;
  c.beginPath(); for (let x = -go - 28; x < VW + 28; x += 28) { c.moveTo(x + 14, GY + 14); c.arc(x + 14, GY + 14, 14, 0, Math.PI); } c.fill();
  c.fillStyle = P.grass2;
  for (let i = Math.floor(po / 38) - 1; i < (po + VW) / 38 + 1; i++) {
    const x = i * 38 - po + hh(i, 19) * 20;
    c.beginPath(); c.moveTo(x - 5, GY); c.lineTo(x - 2, GY - 9); c.lineTo(x, GY); c.lineTo(x + 3, GY - 11); c.lineTo(x + 6, GY); c.fill();
  }
  // flowers
  const fcols = ['#ff8fb1', '#ffe156', '#ffffff', '#c59bff', '#ffb347'];
  for (let i = Math.floor(po / 46) - 1; i < (po + VW) / 46 + 1; i++) {
    if (hh(i, 20) > P.fd) continue;
    const x = i * 46 - po + hh(i, 21) * 24, y = GY + 4 + hh(i, 22) * 6;
    c.strokeStyle = P.grass2; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 12); c.stroke();
    c.fillStyle = fcols[Math.floor(hh(i, 23) * 5)];
    for (let p = 0; p < 5; p++) { const a = p * TAU / 5; c.beginPath(); c.arc(x + Math.cos(a) * 3.5, y - 13 + Math.sin(a) * 3.5, 3, 0, TAU); c.fill(); }
    c.fillStyle = '#ffb02e'; c.beginPath(); c.arc(x, y - 13, 2, 0, TAU); c.fill();
  }
  if (nf > 0.02) { c.fillStyle = `rgba(30,30,90,${nf * 0.18})`; c.fillRect(0, 0, VW, VH); }
  // fireflies
  if (nf > 0.05) {
    c.fillStyle = '#fff59a';
    for (let i = 0; i < 16; i++) {
      const x = ((hh(i, 13) * VW - time * 30 * (0.3 + hh(i, 14))) % VW + VW) % VW, y = 260 + hh(i, 15) * 170 + Math.sin(time * 1.3 + i) * 14;
      c.globalAlpha = nf * (0.4 + 0.6 * Math.abs(Math.sin(time * 2.4 + i)));
      c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill();
      c.globalAlpha *= 0.35; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
  }
}
function hills(c, col, base, off, f1, a1, f2, a2) {
  c.fillStyle = col; c.beginPath(); c.moveTo(0, VH);
  for (let x = 0; x <= VW + 20; x += 20) c.lineTo(x, base + Math.sin((x + off) * f1) * a1 + Math.sin((x + off) * f2 + 1.7) * a2);
  c.lineTo(VW, VH); c.closePath(); c.fill();
}

// ---------- obstacles & pickups ----------
const DIMS = { tall: [62, 178], ball: [54, 54], bird: [58, 34], branch: [132, 0], gap: [128, 0], log: [92, 38], mushroom: [58, 64], hedgehog: [78, 44], puddle: [118, 8], mush2: [104, 74], snail: [72, 44], turtle: [90, 42], frog: [58, 44], bunny: [60, 52], ducks: [118, 36] };
const MEET = { hedgehog: 'Look, a hedgehog!', snail: 'Look, a snail!', turtle: 'Look, a turtle!', frog: 'Look, a frog!', bunny: 'Look, a bunny!', ducks: 'Look, ducklings!' };
let met = {};
function zzz(c, x, y, seed) {
  c.fillStyle = '#ffffff'; const zt = (time * 0.8 + seed * 0.01) % 1, z2 = (zt + 0.5) % 1;
  // Drawn inside the mirrored animal, so flip each letter back to read the right way round.
  const z = (px, py) => { c.save(); c.translate(px, py); c.scale(-1, 1); c.fillText('z', 0, 0); c.restore(); };
  c.font = '700 20px Fredoka, sans-serif'; c.globalAlpha = 1 - zt; z(x + zt * 14, y - zt * 30);
  c.font = '700 15px Fredoka, sans-serif'; c.globalAlpha = 1 - z2; z(x - 2 + z2 * 14, y - z2 * 30);
  c.globalAlpha = 1;
}
const frogHop = e => { const p = (time * 0.75 + hh(Math.floor(e.x), 30)) % 1; return p < 0.4 ? Math.sin(p / 0.4 * Math.PI) * 60 : 0; };
function eyeDot(c, x, y, r) { c.fillStyle = '#2b1a14'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + r * 0.35, y - r * 0.35, r * 0.4, 0, TAU); c.fill(); }
function sleepyEye(c, x, y) { c.strokeStyle = '#2b1a14'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, 3.5, 0.3, Math.PI - 0.3); c.stroke(); }
function drawCreature(c, e, x) {
  const t = e.type;
  if (t === 'snail') {
    c.fillStyle = '#ffe3a3'; rr(c, x + 2, GY - 13, 66, 13, 6.5); c.fill();
    rr(c, x + 52, GY - 34, 15, 30, 7.5); c.fill();
    c.strokeStyle = '#e0bd70'; c.lineWidth = 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x + 56, GY - 32); c.lineTo(x + 53, GY - 46); c.moveTo(x + 63, GY - 32); c.lineTo(x + 66, GY - 46); c.stroke();
    c.fillStyle = '#2b1a14'; c.beginPath(); c.arc(x + 53, GY - 47, 3, 0, TAU); c.arc(x + 66, GY - 47, 3, 0, TAU); c.fill();
    c.strokeStyle = '#a07a3a'; c.lineWidth = 1.6; c.beginPath(); c.arc(x + 61, GY - 22, 3, 0.3, Math.PI - 0.3); c.stroke();
    c.fillStyle = '#f4a6c0'; c.beginPath(); c.arc(x + 30, GY - 24, 21, 0, TAU); c.fill();
    c.strokeStyle = '#d9789c'; c.lineWidth = 3; c.beginPath();
    for (let a = 0; a < 4.2 * Math.PI; a += 0.2) { const r = 3 + a * 1.25; c.lineTo(x + 30 + Math.cos(a) * r, GY - 24 + Math.sin(a) * r); }
    c.stroke();
  } else if (t === 'turtle') {
    c.fillStyle = '#a8d98a';
    for (const lx of [16, 58]) { rr(c, x + lx, GY - 12, 14, 12, 5); c.fill(); }
    c.beginPath(); c.arc(x + 80, GY - 18, 12, 0, TAU); c.fill();
    sleepyEye(c, x + 83, GY - 21);
    c.fillStyle = '#ffa5b5'; c.beginPath(); c.arc(x + 84, GY - 13, 2.5, 0, TAU); c.fill();
    c.fillStyle = '#6cbf6c'; c.beginPath(); c.ellipse(x + 40, GY - 10, 36, 30, 0, Math.PI, 0); c.closePath(); c.fill();
    c.fillStyle = '#4f9f52';
    for (const [hx, hy, r] of [[40, -26, 8], [22, -16, 6], [58, -16, 6]]) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; c.lineTo(x + hx + Math.cos(a) * r, GY + hy + Math.sin(a) * r); } c.fill(); }
    c.fillStyle = '#5aa85d'; rr(c, x + 2, GY - 12, 76, 6, 3); c.fill();
    if (!e.kn) zzz(c, x + 84, GY - 40, e.x);
  } else if (t === 'frog') {
    const yo = e.yo || 0, by = GY - yo;
    c.fillStyle = '#5fb84f'; c.beginPath(); c.ellipse(x + 12, by - 6, 12, 6, 0, 0, TAU); c.ellipse(x + 46, by - 6, 12, 6, 0, 0, TAU); c.fill();
    c.fillStyle = '#7ed36b'; c.beginPath(); c.ellipse(x + 29, by - 20, 26, 19, 0, 0, TAU); c.fill();
    c.beginPath(); c.arc(x + 18, by - 36, 9, 0, TAU); c.arc(x + 40, by - 36, 9, 0, TAU); c.fill();
    c.fillStyle = '#d8f5c4'; c.beginPath(); c.ellipse(x + 29, by - 12, 16, 9, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 18, by - 37, 6, 0, TAU); c.arc(x + 40, by - 37, 6, 0, TAU); c.fill();
    eyeDot(c, x + 19, by - 37, 3.4); eyeDot(c, x + 41, by - 37, 3.4);
    c.strokeStyle = '#2f7a2a'; c.lineWidth = 2; c.beginPath(); c.arc(x + 29, by - 24, 8, 0.3, Math.PI - 0.3); c.stroke();
    c.fillStyle = '#ffa5b5'; c.beginPath(); c.arc(x + 12, by - 24, 3, 0, TAU); c.arc(x + 46, by - 24, 3, 0, TAU); c.fill();
  } else if (t === 'bunny') {
    const ear = Math.sin(time * 3 + e.x) * 0.08;
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + 8, GY - 22, 8, 0, TAU); c.fill();
    c.fillStyle = '#efe4dc'; c.beginPath(); c.ellipse(x + 28, GY - 20, 22, 20, 0, 0, TAU); c.fill();
    for (const [ex, ea] of [[38, -0.15 + ear], [48, 0.15 - ear]]) {
      c.save(); c.translate(x + ex, GY - 52); c.rotate(ea);
      c.fillStyle = '#efe4dc'; c.beginPath(); c.ellipse(0, -16, 6, 17, 0, 0, TAU); c.fill();
      c.fillStyle = '#ffb6c6'; c.beginPath(); c.ellipse(0, -16, 3, 12, 0, 0, TAU); c.fill(); c.restore();
    }
    c.fillStyle = '#efe4dc'; c.beginPath(); c.arc(x + 44, GY - 42, 15, 0, TAU); c.fill();
    eyeDot(c, x + 49, GY - 45, 3);
    c.fillStyle = '#ff8fa3'; c.beginPath(); c.arc(x + 58, GY - 40, 2.6, 0, TAU); c.fill();
    c.fillStyle = '#ffa5b5'; c.globalAlpha = .6; c.beginPath(); c.arc(x + 44, GY - 36, 3.5, 0, TAU); c.fill(); c.globalAlpha = 1;
    c.fillStyle = '#e2d4ca'; c.beginPath(); c.ellipse(x + 40, GY - 3, 9, 4, 0, 0, TAU); c.fill();
  } else if (t === 'ducks') {
    for (let i = 0; i < 3; i++) {
      const bx = x + 16 + i * 40, bob = Math.abs(Math.sin(time * 8 + i * 1.3)) * 3, by = GY - bob;
      c.fillStyle = '#ffd84d'; c.beginPath(); c.ellipse(bx, by - 12, 15, 11, 0, 0, TAU); c.fill();
      c.beginPath(); c.arc(bx + 10, by - 27, 9, 0, TAU); c.fill();
      c.fillStyle = '#f2b830'; c.beginPath(); c.ellipse(bx - 4, by - 13, 7, 4, -0.3, 0, TAU); c.fill();
      c.fillStyle = '#ff9a3c'; c.beginPath(); c.moveTo(bx + 17, by - 29); c.lineTo(bx + 26, by - 26); c.lineTo(bx + 17, by - 23); c.closePath(); c.fill();
      eyeDot(c, bx + 12, by - 30, 2.2);
    }
  }
}
function mushroom(c, x, w, h, cap) {
  const cxm = x + w / 2;
  c.fillStyle = '#fff3e3'; rr(c, cxm - w * 0.18, GY - h * 0.6, w * 0.36, h * 0.6 + 2, 8); c.fill();
  c.fillStyle = '#2b1a14'; c.beginPath(); c.arc(cxm - 4, GY - h * 0.32, 1.8, 0, TAU); c.arc(cxm + 4, GY - h * 0.32, 1.8, 0, TAU); c.fill();
  c.fillStyle = cap; c.beginPath(); c.ellipse(cxm, GY - h * 0.55, w / 2, h * 0.45, 0, Math.PI, 0); c.closePath(); c.fill();
  c.fillStyle = '#fff';
  c.beginPath(); c.arc(cxm - w * 0.22, GY - h * 0.72, w * 0.08, 0, TAU); c.arc(cxm + w * 0.12, GY - h * 0.85, w * 0.1, 0, TAU); c.arc(cxm + w * 0.3, GY - h * 0.64, w * 0.06, 0, TAU); c.fill();
}
function drawOb(c, e) {
  const x = e.x - cam, [w, h] = [e.w, e.h];
  c.save();
  if (e.sq > 0) { const q = Math.sin(e.sq * Math.PI) * 0.3; c.translate(x + w / 2, GY); c.scale(1 + q * 0.6, 1 - q); c.translate(-(x + w / 2), -GY); }
  if (e.kn) { c.translate(x + w / 2, GY - h / 2 + e.ky); c.rotate(e.rot); c.translate(-(x + w / 2), -(GY - h / 2)); }
  // Animals are drawn facing right; mirror them so they face left, the way they walk toward the runner.
  if (MEET[e.type]) { c.translate(x + w / 2, 0); c.scale(-1, 1); c.translate(-(x + w / 2), 0); }
  if (e.type === 'log') {
    c.fillStyle = '#9a6440'; rr(c, x, GY - h, w, h, 16); c.fill();
    c.strokeStyle = '#7d4f31'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x + 14, GY - h + 12); c.lineTo(x + 46, GY - h + 12); c.moveTo(x + 22, GY - 12); c.lineTo(x + 58, GY - 12); c.stroke();
    c.fillStyle = '#e2b583'; c.beginPath(); c.ellipse(x + w - 12, GY - h / 2, 12, h / 2, 0, 0, TAU); c.fill();
    c.strokeStyle = '#b8845a'; c.lineWidth = 2; c.beginPath(); c.ellipse(x + w - 12, GY - h / 2, 6, h / 4, 0, 0, TAU); c.stroke();
    c.fillStyle = '#6cbf5a'; c.beginPath(); c.ellipse(x + 30, GY - h - 5, 8, 4, -0.5, 0, TAU); c.ellipse(x + 40, GY - h - 6, 8, 4, 0.5, 0, TAU); c.fill();
  } else if (e.type === 'mushroom') {
    mushroom(c, x, w, h, '#ef5b5b');
  } else if (e.type === 'mush2') {
    mushroom(c, x, 52, 54, '#c59bff');
    mushroom(c, x + 40, 64, h, '#ef5b5b');
  } else if (e.type === 'hedgehog') {
    c.fillStyle = '#8a5a3c'; c.beginPath(); c.moveTo(x + 4, GY);
    for (let i = 0; i <= 10; i++) { const a = Math.PI + i * Math.PI / 10, r = i % 2 ? 42 : 32; c.lineTo(x + 38 + Math.cos(a) * r, GY - 2 + Math.sin(a) * r); }
    c.closePath(); c.fill();
    c.fillStyle = '#a8734f'; c.beginPath(); c.ellipse(x + 36, GY - 10, 28, 20, 0, Math.PI, 0); c.fill();
    c.fillStyle = '#f2d2b0'; c.beginPath(); c.ellipse(x + 62, GY - 14, 16, 13, 0.2, 0, TAU); c.fill();
    c.fillStyle = '#2b1a14'; c.beginPath(); c.arc(x + 77, GY - 12, 3.4, 0, TAU); c.fill();
    c.strokeStyle = '#2b1a14'; c.lineWidth = 2; c.beginPath(); c.arc(x + 63, GY - 19, 3.5, 0.3, Math.PI - 0.3); c.stroke();
    c.fillStyle = '#ffa5b5'; c.beginPath(); c.arc(x + 62, GY - 9, 3, 0, TAU); c.fill();
    if (!e.kn) zzz(c, x + 58, GY - 46, e.x);
  } else if (DIMS[e.type] && MEET[e.type]) {
    drawCreature(c, e, x);
  } else if (e.type === 'tall') {
    // tall tree stump: too high for one jump
    c.fillStyle = '#8a5a3c'; rr(c, x, GY - h, w, h + 4, 10); c.fill();
    c.strokeStyle = '#6e4430'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const yy = GY - h + 26 + i * 30; c.beginPath(); c.moveTo(x + 10 + (i % 2) * 14, yy); c.lineTo(x + 26 + (i % 2) * 14, yy + 12); c.stroke(); }
    c.fillStyle = '#e2b583'; c.beginPath(); c.ellipse(x + w / 2, GY - h + 2, w / 2, 9, 0, 0, TAU); c.fill();
    c.strokeStyle = '#b8845a'; c.lineWidth = 2; c.beginPath(); c.ellipse(x + w / 2, GY - h + 2, w / 4, 4.5, 0, 0, TAU); c.stroke();
    c.fillStyle = '#6cbf5a'; c.beginPath(); c.ellipse(x + w / 2 - 6, GY - h - 8, 8, 4, -0.6, 0, TAU); c.ellipse(x + w / 2 + 6, GY - h - 9, 8, 4, 0.6, 0, TAU); c.fill();
    c.fillStyle = '#7fbf6a'; c.beginPath(); c.ellipse(x + 4, GY - 30, 7, 12, 0, 0, TAU); c.fill();
  } else if (e.type === 'ball') {
    // big rolling beach ball
    const cxb = x + w / 2, cyb = GY - h / 2, rb = h / 2;
    c.save(); c.translate(cxb, cyb); c.rotate(e.spin || 0);
    const bc = ['#ff6b6b', '#ffffff', '#5ab0ff', '#ffffff', '#ffe156', '#ffffff'];
    for (let i = 0; i < 6; i++) { c.fillStyle = bc[i]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, rb, i * TAU / 6, (i + 1) * TAU / 6); c.closePath(); c.fill(); }
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill();
    c.restore();
    c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(cxb - 9, cyb - 11, 7, 4, -0.6, 0, TAU); c.fill();
  } else if (e.type === 'bird') {
    // bluebird swooping toward the runner (faces left)
    const by = e.by || GY - 98, bx = x + w / 2, fl = Math.sin(time * 14 + e.ph);
    c.fillStyle = '#5aa6e8'; c.beginPath(); c.ellipse(bx, by, 22, 13, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffd7a8'; c.beginPath(); c.ellipse(bx - 4, by + 5, 12, 7, 0, 0, TAU); c.fill();
    c.fillStyle = '#5aa6e8'; c.beginPath(); c.arc(bx - 18, by - 6, 10, 0, TAU); c.fill();
    c.fillStyle = '#ffb02e'; c.beginPath(); c.moveTo(bx - 27, by - 8); c.lineTo(bx - 36, by - 4); c.lineTo(bx - 27, by - 1); c.closePath(); c.fill();
    c.fillStyle = '#2b1a14'; c.beginPath(); c.arc(bx - 21, by - 8, 2.4, 0, TAU); c.fill();
    c.fillStyle = '#3d86c9'; c.beginPath(); c.moveTo(bx + 16, by - 2); c.lineTo(bx + 30, by - 8); c.lineTo(bx + 28, by + 4); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(bx - 4, by - 4); c.quadraticCurveTo(bx + 8, by - 4 - 22 * fl, bx + 18, by - 6 - 18 * fl); c.quadraticCurveTo(bx + 8, by + 2, bx - 4, by - 4); c.fill();
  } else if (e.type === 'branch') {
    // low leafy branch hanging on vines: duck under it
    const by = GY - 62;
    c.strokeStyle = '#5c8f45'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(x + 16, 0); c.quadraticCurveTo(x + 22, by / 2, x + 16, by); c.moveTo(x + w - 16, 0); c.quadraticCurveTo(x + w - 10, by / 2, x + w - 16, by); c.stroke();
    c.fillStyle = '#7d5236'; rr(c, x, by - 9, w, 18, 9); c.fill();
    c.fillStyle = '#5fb35a';
    for (let i = 0; i < 6; i++) { const lx = x + 10 + i * (w - 20) / 5; c.beginPath(); c.ellipse(lx, by + 10, 10, 8, 0.4 * (i % 2 ? 1 : -1), 0, TAU); c.fill(); }
    c.fillStyle = '#7fcf6a';
    for (let i = 0; i < 5; i++) { const lx = x + 20 + i * (w - 40) / 4; c.beginPath(); c.ellipse(lx, by - 12, 9, 6, 0, 0, TAU); c.fill(); }
  } else if (e.type === 'gap') {
    // a hole in the ground
    c.fillStyle = '#3a2a24'; rr(c, x, GY - 2, w, VH - GY + 10, 6); c.fill();
    c.fillStyle = '#2a1d18'; c.fillRect(x + 8, GY + 20, w - 16, VH - GY);
    c.fillStyle = P.grass; c.beginPath(); c.ellipse(x, GY + 4, 10, 8, 0, 0, TAU); c.ellipse(x + w, GY + 4, 10, 8, 0, 0, TAU); c.fill();
  } else if (e.type === 'puddle') {
    c.fillStyle = '#6fbfea'; c.beginPath(); c.ellipse(x + w / 2, GY + 5, w / 2, 9, 0, 0, TAU); c.fill();
    c.fillStyle = '#a9ddf7'; c.beginPath(); c.ellipse(x + w / 2 - 14, GY + 3, w / 4, 3.5, 0, 0, TAU); c.fill();
    c.strokeStyle = '#ffffff'; c.globalAlpha = 0.6; c.lineWidth = 2; const rp = (time * 0.7 + e.x * 0.003) % 1;
    c.beginPath(); c.ellipse(x + w * 0.65, GY + 5, 6 + rp * 16, 2 + rp * 4, 0, 0, TAU); c.globalAlpha = 0.6 * (1 - rp); c.stroke(); c.globalAlpha = 1;
  }
  c.restore();
}
function drawWing(c, x, y, ang, k) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(k, k);
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-6, -28, -34, -42, -56, -36);
  c.quadraticCurveTo(-46, -27, -52, -20); c.quadraticCurveTo(-38, -16, -43, -8); c.quadraticCurveTo(-27, -6, -27, 2); c.quadraticCurveTo(-12, 6, 0, 0); c.closePath();
  c.fillStyle = '#ffffff'; c.fill(); c.strokeStyle = '#9fcff2'; c.lineWidth = 2.5; c.lineJoin = 'round'; c.stroke();
  c.strokeStyle = '#cfe7fa'; c.lineWidth = 2; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-8, -6); c.quadraticCurveTo(-26, -20, -44, -28); c.moveTo(-10, -2); c.quadraticCurveTo(-24, -10, -36, -12); c.stroke();
  c.restore();
}
function drawPickup(c, e) {
  const x = e.x - cam, y = e.y + Math.sin(time * 4 + e.x * 0.02) * 4;
  if (e.k === 'berry') {
    T.coin.draw(c, x, y, time);
  } else if (e.k === 'acorn') {
    c.save(); c.translate(x, y); c.rotate(Math.sin(time * 3) * 0.2);
    c.globalAlpha = 0.35 + 0.15 * Math.sin(time * 6); c.fillStyle = '#fff3a0'; c.beginPath(); c.arc(0, 0, 30, 0, TAU); c.fill(); c.globalAlpha = 1;
    T.golden.draw(c, time);
    for (let i = 0; i < 3; i++) { const a = time * 2 + i * TAU / 3; c.fillStyle = '#fff'; star(c, Math.cos(a) * 24, Math.sin(a) * 24, 4, 4, 0.3); c.fill(); }
    c.restore();
  } else if (e.k === 'wings') {
    c.globalAlpha = 0.3 + 0.12 * Math.sin(time * 6); c.fillStyle = '#e6f4ff'; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.fill(); c.globalAlpha = 1;
    const fl = Math.sin(time * 6) * 0.15;
    drawWing(c, x - 2, y + 14, 0.5 - fl, 0.6);
    c.save(); c.translate(x, 0); c.scale(-1, 1); drawWing(c, -2, y + 14, 0.5 - fl, 0.6); c.restore();
    c.fillStyle = "#ffcc33"; c.beginPath(); c.arc(x, y + 14, 4.5, 0, TAU); c.fill();
  } else if (e.k === 'rainbow') {
    c.save(); c.lineWidth = 3.6; c.lineCap = 'round';
    RAINBOW.forEach((col, i) => { c.strokeStyle = col; c.beginPath(); c.arc(x, y + 8, 22 - i * 3.4, Math.PI, 0); c.stroke(); });
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 18, y + 9, 6, 0, TAU); c.arc(x - 25, y + 11, 5, 0, TAU); c.arc(x + 18, y + 9, 6, 0, TAU); c.arc(x + 25, y + 11, 5, 0, TAU); c.fill();
    c.restore();
  } else if (e.k === 'shield') {
    c.fillStyle = 'rgba(150,215,255,.45)'; c.strokeStyle = '#8fd3ff'; c.lineWidth = 3;
    c.beginPath(); c.arc(x, y, 22, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; star(c, x, y + 1, 10); c.fill();
    c.globalAlpha = 0.8; c.beginPath(); c.ellipse(x - 9, y - 10, 6, 3.5, -0.6, 0, TAU); c.fill(); c.globalAlpha = 1;
  } else if (e.k === 'magnet') {
    c.save(); c.translate(x, y); c.rotate(Math.sin(time * 4) * 0.2);
    c.strokeStyle = '#e94b4b'; c.lineWidth = 10; c.lineCap = 'butt';
    c.beginPath(); c.arc(0, -2, 12, Math.PI, 0, true); c.stroke();
    c.fillStyle = '#e94b4b'; c.fillRect(-17, -4, 10, 10); c.fillRect(7, -4, 10, 10);
    c.fillStyle = '#d8dde3'; c.fillRect(-17, 6, 10, 7); c.fillRect(7, 6, 10, 7);
    c.restore();
  } else if (e.k === 'heart') {
    const s = 15 + Math.sin(time * 5) * 1.5;
    c.fillStyle = '#fff'; heartPath(c, x, y, s + 4); c.fill();
    c.fillStyle = '#ff5f7e'; heartPath(c, x, y, s); c.fill();
  }
}

// ---------- particles ----------
function burst(x, y, n, cols, spd, shape, life) {
  for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(spd * 0.4, spd); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - spd * 0.3, l: life || 0.7, m: life || 0.7, c: pick(cols), s: rand(3, 6), sh: shape || 'dot' }); }
}
function drawParts(c) {
  for (const p of parts) {
    c.globalAlpha = Math.max(0, p.l / p.m); c.fillStyle = p.c;
    if (p.sh === 'star') { star(c, p.x - cam, p.y, p.s * 1.4, 4, 0.35); c.fill(); }
    else if (p.sh === 'conf') { c.save(); c.translate(p.x - cam, p.y); c.rotate(p.r + time * 6); c.fillRect(-p.s, -p.s * 0.45, p.s * 2, p.s * 0.9); c.restore(); }
    else { c.beginPath(); c.arc(p.x - cam, p.y, p.s, 0, TAU); c.fill(); }
  }
  c.globalAlpha = 1;
}
const RAINBOW = ['#ff6b6b', '#ffb347', '#ffe156', '#6bd36b', '#5ab0ff', '#a685ff'];

// A banner message; it won't cover the 1000 m announcement while that is still showing.
function say(text, t) { if (banner && banner.big && banner.t > 0.8) return; banner = { text, t, m: t }; }

// ---------- getting harder every 1000 m ----------
// Each 1000 m mark brings one new thing, easiest first, announced with confetti.
// Past the last one, everything just keeps coming a little more often.
const LEVELS = [
  null,
  { tall: 0.12, say: 'New: tall stumps! Tap again in the air to jump higher' },
  { tall: 0.22, shield: true, say: 'More tall stumps, and shields that block one bump!' },
  { pairs: 0.28, say: 'New: obstacles in pairs! Land, then jump again' },
  { magnet: true, say: 'New: magnets that pull in the ' + T.coin.many + '!' },
  { gaps: 0.14, say: 'New: holes in the ground! Jump over them' },
  { movers: 0.16, say: 'New: rolling balls and swooping birds!' },
  { duck: 0.14, say: 'New: low branches! Swipe down to duck' }];
function level(d) {
  const n = Math.floor(d / 1000), o = { tall: 0, pairs: 0, gaps: 0, movers: 0, duck: 0, shield: false, magnet: false };
  for (let i = 1; i <= Math.min(n, LEVELS.length - 1); i++) for (const k in LEVELS[i]) if (k !== 'say') o[k] = LEVELS[i][k];
  const more = 1 + Math.min(0.8, Math.max(0, n - (LEVELS.length - 1)) * 0.1);
  for (const k of ['tall', 'pairs', 'gaps', 'movers', 'duck']) o[k] *= more;
  return o;
}
const MEDALS = [[5000, 'Gold', '#ffcc33', '#d99a14'], [3000, 'Silver', '#dfe6ee', '#9aa7b4'], [1000, 'Bronze', '#e8a36a', '#b06a34']];
const medalFor = d => MEDALS.find(m => d >= m[0]);
const medalSvg = m => `<svg viewBox="0 0 40 52" width="54" height="70" aria-hidden="true"><path d="M10 0h8l4 16-8 4zM30 0h-8l-4 16 8 4z" fill="${C.accent}"/><circle cx="20" cy="34" r="15" fill="${m[2]}" stroke="${m[3]}" stroke-width="3"/><path d="M20 25l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" fill="#fff" opacity=".85"/></svg>`;
function confetti() {
  const cols = RAINBOW.concat(['#ffffff', '#ff8fb1']);
  for (let i = 0; i < 90; i++) parts.push({ x: cam + rand(0, VW), y: rand(-60, 40), vx: speed + rand(-70, 70), vy: rand(20, 160), l: rand(1.8, 2.8), m: 2.8, c: pick(cols), s: rand(4, 7), sh: 'conf', r: rand(0, 6) });
}

// ---------- game flow ----------
function show(id) { for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === id); }
function targetSpeed(d) { return 300 + 480 * (1 - Math.exp(-d / 1400)); }
function startGame() {
  audioInit(); playSfx('tap');
  cam = 0; ents = []; parts = []; hearts = MAXH; berries = 0; dist = 0; resetFox();
  nextX = VW + 260; state = 'play'; document.body.classList.add('playing');
  met = {}; phaseIdx = 0; mileNext = 1000; banner = null; say(PH[0].n, 2.6);
  show(null); lastHUD = ''; updateHUD();
}
function pauseGame() { if (state !== 'play') return; state = 'pause'; show('pause'); }
function resumeGame() { if (state !== 'pause') return; if (isPortraitTouch()) return; state = 'play'; show(null); }
function goHome() { state = 'title'; document.body.classList.remove('playing'); ents = []; parts = []; resetFox(); show('title'); titleInfo(); }
function titleInfo() {
  const md = medalFor(save.best);
  $('titleInfo').textContent = save.best > 0 ? `Best run: ${save.best} m${md ? ' · ' + md[1] + ' medal' : ''} · ${T.coin.jar}: ${save.bank}` : T.text.firstInfo;
}
function gameOver() {
  state = 'over'; document.body.classList.remove('playing');
  const d = Math.floor(dist), isBest = d > save.best;
  save.bank += berries; if (isBest) save.best = d; persist();
  $('oDist').textContent = d + ' m'; $('oBerries').textContent = berries; $('oBest').textContent = save.best + ' m';
  $('newBest').innerHTML = isBest && d > 0 ? '<span class="badge">New best!</span>' : '';
  const md = medalFor(d), nx = MEDALS.slice().reverse().find(m => d < m[0]);
  $('medal').innerHTML = md ? `${medalSvg(md)}<span>${md[1]} medal!</span>` : '';
  $('medalNext').textContent = nx ? `${nx[0] - d} m more for a ${nx[1].toLowerCase()} medal` : 'You have the gold medal!';
  const oc = $('overFox').getContext('2d'); oc.clearRect(0, 0, 440, 240);
  oc.fillStyle = C.ground; oc.beginPath(); oc.ellipse(220, 212, 150, 18, 0, 0, TAU); oc.fill();
  drawFox(oc, 215, 208, 1.9, { face: 'sleep', sit: true, hat: save.hat, scarf: save.scarf, t: 0 });
  oc.fillStyle = C.deep; oc.font = '700 30px Fredoka, sans-serif'; oc.fillText('z', 300, 70); oc.font = '700 22px Fredoka, sans-serif'; oc.fillText('z', 322, 44);
  show('over'); playSfx('over');
}
function jump() {
  if (state !== 'play') return;
  fox.duck = 0; fox.duckHold = false;
  if (fox.fly > 0) { fox.vy = -640; fox.ground = false; fox.jumps = 1; fox.wf = 0.3; playSfx('flap'); burst(cam + FX - 20, fox.y - 30, 5, ['#fff', '#d6ecff'], 120, 'dot', 0.4); return; }
  if (fox.ground) { fox.vy = -880; fox.ground = false; fox.jumps = 1; playSfx('jump'); burst(cam + FX, fox.y, 6, ['#fff', '#e8d6c0'], 120); }
  else if (fox.jumps < 2) { fox.vy = -780; fox.jumps = 2; playSfx('jump2'); burst(cam + FX, fox.y - 10, 10, ['#fff', '#ffe9a8', '#ffd0dc'], 160, 'star', 0.5); }
  else fox.buf = 0.15;
}
// Swipe down (or the down arrow): duck under low branches. In the air it drops back down fast.
function duck() {
  if (state !== 'play') return;
  if (!fox.ground && fox.fly <= 0) fox.vy = Math.max(fox.vy, 1150);
  if (fox.duck <= 0) playSfx('duck');
  fox.duck = 0.55; fox.duckHold = true; fox.buf = 0;
}
function hurt(e) {
  const solid = e.type !== 'gap' && e.type !== 'branch';
  if (fox.dash > 0 && !solid) return;
  if (fox.shield && fox.inv <= 0) {
    fox.shield = false; fox.inv = 1.0; playSfx('pop');
    burst(cam + FX + 10, fox.y - 36, 16, ['#bfe9ff', '#ffffff', '#8fd3ff'], 240, 'star');
    if (solid) { e.kn = true; e.kvy = -620; e.ky = 0; e.rot = 0; }
    return;
  }
  if (fox.dash > 0) {
    e.kn = true; e.kvy = -620; e.ky = 0; e.rot = 0; playSfx('boop');
    burst(e.x + e.w / 2, GY - e.h / 2, 12, RAINBOW, 260, 'star'); return;
  }
  if (fox.inv > 0) return;
  hearts--; fox.inv = 1.8; fox.slow = 0.4; fox.ouch = 0.7; playSfx('hit');
  burst(cam + FX + 20, fox.y - 40, 12, ['#fff', '#ffe156', '#ffa5b5'], 220, 'star');
  if (e.type === 'puddle') burst(e.x + e.w / 2, GY, 16, ['#6fbfea', '#a9ddf7', '#fff'], 260);
  updateHUD();
  if (hearts <= 0) { state = 'ending'; endT = 1.1; fox.fly = 0; }
}
function spawnChunk() {
  const d = nextX / PX_PER_M;
  const types = ['puddle', 'log', 'mushroom'];
  if (d > 60) types.push('log', 'mushroom');
  if (d > 90) types.push('hedgehog', 'hedgehog');
  if (d > 380) types.push('mush2', 'mush2');
  if (d > 250) types.push('snail', 'snail');
  if (d > 450) types.push('turtle', 'turtle');
  if (d > 650) types.push('frog', 'frog');
  if (d > 900) types.push('bunny', 'bunny');
  if (d > 1200) types.push('ducks', 'ducks');
  const L = level(d), r0 = Math.random(), vt = targetSpeed(d);
  let type = pick(types), lim = 0;
  if (r0 < (lim += L.gaps)) type = 'gap';
  else if (r0 < (lim += L.duck)) type = 'branch';
  else if (r0 < (lim += L.movers)) type = pick(['ball', 'bird']);
  else if (r0 < (lim += L.tall)) type = 'tall';
  const [w, h] = DIMS[type], x = nextX;
  ents.push({ k: 'ob', type, x, w, h, ph: Math.random() * TAU });
  let extra = 0;
  // pairs: a second ground obstacle just far enough away to land and jump again
  if (L.pairs && DIMS[type] && !['gap', 'branch', 'ball', 'bird', 'tall', 'puddle'].includes(type) && Math.random() < L.pairs) {
    const t2 = pick(['log', 'mushroom', 'hedgehog', 'puddle']), [w2, h2] = DIMS[t2], sp = vt * rand(0.5, 0.62);
    ents.push({ k: 'ob', type: t2, x: x + w + sp, w: w2, h: h2 });
    extra = sp + w2;
  }
  const r = Math.random();
  if (type === 'branch') for (let i = 0; i < 4; i++) ents.push({ k: 'berry', x: x + 10 + i * 38, y: GY - 24 });
  else if (r < 0.45) for (let i = 0; i < 5; i++) { const tt = i / 4; ents.push({ k: 'berry', x: x + w / 2 - 100 + tt * 200, y: GY - 80 - Math.sin(tt * Math.PI) * (type === 'tall' ? 200 : type === 'mush2' ? 110 : 90) }); }
  else if (r < 0.8) { const n = 3 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) ents.push({ k: 'berry', x: x - 70 - (n - i) * 44, y: GY - 30 }); }
  const gm = d < 200 ? rand(1.5, 2.3) : d < 700 ? rand(1.15, 1.9) : rand(0.95, 1.6);
  const gap = w + extra + 150 + vt * gm * (type === 'tall' || type === 'branch' || type === 'gap' ? 1.25 : 1);
  if (d > 120 && fox.dash <= 0 && Math.random() < 0.07) ents.push({ k: 'acorn', x: x + w + gap * 0.45, y: GY - 150 });
  else if (d > 80 && fox.fly <= 0 && Math.random() < 0.06) ents.push({ k: 'wings', x: x + w + gap * 0.45, y: GY - 140 });
  else if (d > 50 && fox.rb <= 0 && Math.random() < 0.08) ents.push({ k: 'rainbow', x: x + w + gap * 0.45, y: GY - 135 });
  else if (hearts < MAXH && d > 150 && Math.random() < 0.07) ents.push({ k: 'heart', x: x + w + gap * 0.45, y: GY - 140 });
  else if (L.shield && !fox.shield && Math.random() < 0.06) ents.push({ k: 'shield', x: x + w + gap * 0.45, y: GY - 140 });
  else if (L.magnet && fox.mag <= 0 && Math.random() < 0.06) ents.push({ k: 'magnet', x: x + w + gap * 0.45, y: GY - 140 });
  nextX += gap;
}
function update(dt) {
  time += dt;
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.sh === 'conf' ? 90 : 600) * dt; if (p.sh === 'conf') p.vx = speed + Math.sin(time * 3 + p.r) * 60; p.l -= dt; }
  parts = parts.filter(p => p.l > 0);
  if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
  if (state === 'pause' || state === 'over') return;
  if (state === 'title') { cam += 170 * dt; fox.rp += dt * 170 / 22; computePalette(cam / PX_PER_M); return; }
  const ending = state === 'ending';
  if (ending) { endT -= dt; speed *= Math.pow(0.05, dt); if (endT <= 0) { gameOver(); return; } }
  else {
    fox.slow = Math.min(1, fox.slow + dt * 0.28);
    speed = targetSpeed(dist) * fox.slow * (fox.dash > 0 ? 1.5 : 1);
  }
  cam += speed * dt; dist = cam / PX_PER_M;
  const pi = computePalette(dist);
  if (pi !== phaseIdx && !ending) { phaseIdx = pi; say(PH[pi % 4].n, 2.6); }
  if (dist >= mileNext && !ending) {
    const n = mileNext / 1000, lvl = LEVELS[n];
    banner = { text: `${mileNext} m!`, sub: lvl ? lvl.say : pick(['Amazing running!', 'Keep going!', 'Wow, so far!']), t: 4, m: 4, big: true };
    confetti(); playSfx('mile'); mileNext += 1000;
  }
  // fox physics
  fox.rp += dt * speed / 22;
  if (fox.fly > 0) { fox.fly -= dt; fox.wf = Math.max(0, fox.wf - dt); if (fox.fly <= 0) { fox.jumps = 1; } }
  const flying = fox.fly > 0;
  fox.py = fox.y; fox.vy += (flying ? G * 0.5 : G) * dt; if (flying) fox.vy = Math.min(fox.vy, 420); fox.y += fox.vy * dt;
  if (fox.y < 120) { fox.y = 120; fox.vy = Math.max(fox.vy, 0); }
  let floor = GY;
  const fcx0 = cam + FX + 8;
  for (const e of ents) if (e.k === 'ob' && e.type === 'gap' && fcx0 > e.x + 16 && fcx0 < e.x + e.w - 16) floor = GY + 400;
  if (!ending) for (const e of ents) {
    if (e.k !== 'ob' || e.type !== 'log' || e.kn) continue;
    const top = GY - e.h + 2;
    if (cam + FX + 34 > e.x + 6 && cam + FX - 18 < e.x + e.w - 6 && fox.py <= top + 4) floor = Math.min(floor, top);
  }
  if (fox.y > GY + 46 && !ending) {
    // fell into a hole: lose a heart (unless protected) and pop back out
    const g = ents.find(e => e.k === 'ob' && e.type === 'gap' && fcx0 > e.x && fcx0 < e.x + e.w);
    if (g && !g.hit) { g.hit = true; hurt(g); }
    fox.y = GY + 46; fox.vy = -1050; fox.jumps = 1; fox.duck = 0;
    burst(cam + FX, GY, 10, ['#fff', '#e8d6c0'], 160);
  }
  if (fox.y < floor) fox.ground = false;
  else {
    if (!fox.ground && fox.vy > 300) burst(cam + FX, floor, 5, ['#fff', '#e8d6c0'], 90);
    fox.y = floor; fox.vy = 0; fox.ground = true; fox.jumps = 0;
    if (fox.buf > 0 && !ending) { fox.buf = 0; jump(); }
  }
  fox.buf = Math.max(0, fox.buf - dt); fox.inv = Math.max(0, fox.inv - dt); fox.ouch = Math.max(0, fox.ouch - dt);
  if (fox.duckHold && fox.ground) fox.duck = Math.max(fox.duck, 0.12); else fox.duck = Math.max(0, fox.duck - dt);
  fox.mag = Math.max(0, fox.mag - dt);
  if (fox.dash > 0) {
    fox.dash -= dt;
    parts.push({ x: cam + FX - 30 + rand(-8, 8), y: fox.y - rand(10, 60), vx: -rand(40, 120), vy: rand(-40, 20), l: 0.6, m: 0.6, c: pick(RAINBOW), s: rand(3, 6), sh: Math.random() < 0.4 ? 'star' : 'dot' });
  }
  if (fox.rb > 0) { fox.rb -= dt; trail.push({ x: cam + FX - 8, y: fox.y - 34, t: time }); }
  while (trail.length && time - trail[0].t > 0.55) trail.shift();
  if (!ending) while (nextX < cam + VW + 300) spawnChunk();
  // collisions
  const fl = cam + FX - 18, fr = cam + FX + 34, ft = fox.y - (fox.duck > 0 ? 30 : 52), fb = fox.y - 4, fcx = cam + FX + 10, fcy = fox.y - 34;
  for (const e of ents) {
    if (e.k === 'ob') {
      if (e.kn) { e.kvy += G * dt; e.ky += e.kvy * dt; e.rot += dt * 7; continue; }
      if (e.type === 'snail') e.x -= 22 * dt; else if (e.type === 'ducks') e.x -= 45 * dt;
      else if (e.type === 'ball') { e.x -= 170 * dt; e.spin = (e.spin || 0) - dt * 170 / 27; }
      else if (e.type === 'bird') { e.x -= 110 * dt; e.by = GY - 98 + Math.sin(time * 2.2 + e.ph) * 52; }
      if (e.type === 'frog') e.yo = frogHop(e);
      if (MEET[e.type] && !met[e.type] && e.x - cam < VW - 60 && !ending) { met[e.type] = 1; say(MEET[e.type], 2); }
      if (e.sq > 0) e.sq = Math.max(0, e.sq - dt * 3);
      if (ending) continue;
      if ((e.type === 'mushroom' || e.type === 'mush2') && fox.vy > 0 && fr > e.x + 4 && fl < e.x + e.w - 4) {
        const top = GY - e.h + 6;
        if (fox.py <= top + 4 && fox.y >= top) { fox.y = top; fox.vy = -1080; fox.ground = false; fox.jumps = 1; e.sq = 1; playSfx('boing'); burst(e.x + e.w / 2, top, 10, ['#fff', '#ffd0dc', '#ffe156'], 200, 'star', 0.6); continue; }
      }
      if (e.hit) continue;
      let hit = false;
      if (e.type === 'gap') continue;
      if (e.type === 'puddle') hit = fox.ground && fox.y >= GY - 1 && fr - 8 > e.x + 24 && fl + 8 < e.x + e.w - 24;
      else if (e.type === 'branch') hit = fr > e.x + 14 && fl < e.x + e.w - 14 && ft < GY - 44;
      else if (e.type === 'bird') hit = fr > e.x + 8 && fl < e.x + e.w - 8 && fb > e.by - 12 && ft < e.by + 12;
      else { const pad = e.type === 'log' ? 8 : 10; const yo = e.yo || 0; hit = fr > e.x + pad && fl < e.x + e.w - pad && fb > GY - e.h + 8 - yo && ft < GY - yo; }
      if (hit) { e.hit = true; hurt(e); }
    } else if (!e.got && !ending) {
      let dx = e.x - fcx, dy = e.y - fcy;
      if ((fox.dash > 0 || fox.mag > 0) && e.k === 'berry' && Math.abs(dx) < (fox.mag > 0 ? 340 : 280)) { e.x -= dx * Math.min(1, dt * 8); e.y -= dy * Math.min(1, dt * 8); dx = e.x - fcx; dy = e.y - fcy; }
      if (dx * dx + dy * dy < (e.k === 'berry' ? 46 : 54) ** 2) {
        e.got = true;
        if (e.k === 'berry') { berries++; playSfx('berry'); burst(e.x, e.y, 6, T.coin.burst, 140); }
        else if (e.k === 'acorn') { fox.dash = 5; fox.slow = 1; playSfx('acorn'); burst(e.x, e.y, 24, RAINBOW, 300, 'star', 0.9); say('Sparkle dash!', 1.6); }
        else if (e.k === 'wings') {
          fox.fly = 5; fox.wf = 0.3; fox.vy = -640; fox.ground = false; playSfx('wings'); burst(e.x, e.y, 18, ['#fff', '#d6ecff', '#ffe156'], 240, 'star', 0.8); say('Tap to flap!', 1.8);
          for (let i = 0; i < 12; i++) ents.push({ k: 'berry', x: cam + FX + 380 + i * 75, y: 210 + Math.sin(i * 0.7) * 70 });
        }
        else if (e.k === 'rainbow') { fox.rb = 6; playSfx('rainbow'); burst(e.x, e.y, 18, RAINBOW, 240, 'star', 0.8); say('Rainbow!', 1.6); }
        else if (e.k === 'shield') { fox.shield = true; playSfx('shield'); burst(e.x, e.y, 16, ['#bfe9ff', '#fff', '#8fd3ff'], 220, 'star', 0.8); say('Shield!', 1.6); }
        else if (e.k === 'magnet') { fox.mag = 8; playSfx('rainbow'); burst(e.x, e.y, 16, ['#ff5f5f', '#fff', '#d8dde3'], 220, 'star', 0.8); say('Magnet!', 1.6); }
        else if (e.k === 'heart') { hearts = Math.min(MAXH, hearts + 1); playSfx('heart'); burst(e.x, e.y, 14, ['#ff5f7e', '#fff', '#ffa5b5'], 200); }
        updateHUD();
      }
    }
  }
  ents = ents.filter(e => e.x > cam - 300 && !e.got && !(e.kn && e.ky > 600));
  updateHUD();
}
function updateHUD() {
  const key = hearts + '|' + berries + '|' + Math.floor(dist);
  if (key === lastHUD) return;
  const [h0] = lastHUD.split('|');
  if (h0 !== String(hearts)) {
    let s = ''; for (let i = 0; i < MAXH; i++) s += `<svg viewBox="0 0 32 30" class="${i < hearts ? '' : 'gone'}"><use href="#heartIcon"/></svg>`;
    $('hearts').innerHTML = s;
  }
  lastHUD = key;
  $('bc').textContent = berries; $('dist').textContent = Math.floor(dist) + ' m';
}

// ---------- render ----------
function render() {
  cx.setTransform(DPR * S, 0, 0, DPR * S, 0, 0);
  drawScene(cx);
  for (const e of ents) if (e.k === 'ob' && (e.type === 'puddle' || e.type === 'gap')) drawOb(cx, e);
  for (const e of ents) if (e.k === 'ob' && e.type !== 'puddle' && e.type !== 'gap') drawOb(cx, e);
  for (const e of ents) if (e.k !== 'ob') drawPickup(cx, e);
  if (state !== 'over' || true) {
    const fx = FX, fy = fox.y;
    if (trail.length > 1) {
      cx.save(); cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.lineWidth = 6.5; cx.globalAlpha = 0.85;
      RAINBOW.forEach((col, i) => {
        const off = (i - 2.5) * 6; cx.strokeStyle = col; cx.beginPath();
        trail.forEach((p, j) => j ? cx.lineTo(p.x - cam, p.y + off) : cx.moveTo(p.x - cam, p.y + off));
        cx.stroke();
      });
      cx.restore();
    }
    cx.fillStyle = C.shadow;
    const sh = Math.max(0.35, 1 - (GY - fy) / 260);
    cx.beginPath(); cx.ellipse(fx + 6, GY + 4, 36 * sh, 6 * sh, 0, 0, TAU); cx.fill();
    if (fox.dash > 0) {
      const gr = cx.createRadialGradient(fx + 8, fy - 36, 10, fx + 8, fy - 36, 80);
      gr.addColorStop(0, 'rgba(255,240,150,.7)'); gr.addColorStop(1, 'rgba(255,240,150,0)');
      cx.fillStyle = gr; cx.beginPath(); cx.arc(fx + 8, fy - 36, 80, 0, TAU); cx.fill();
    }
    const blinkOut = fox.inv > 0 && Math.floor(fox.inv * 10) % 2 === 0;
    if (fox.fly > 0 && !(fox.fly < 1.2 && Math.floor(fox.fly * 8) % 2 === 0)) {
      const wa = fox.wf > 0 ? -0.2 - Math.sin((0.3 - fox.wf) / 0.3 * TAU) * 0.9 : -0.3 + Math.sin(time * 5) * 0.25;
      drawWing(cx, fx + 4, fy - 52, wa - 0.25, 1.05);
      drawWing(cx, fx - 4, fy - 50, wa, 1.15);
    }
    cx.globalAlpha = blinkOut ? 0.4 : 1;
    const air = !fox.ground && state !== 'title';
    const ducking = fox.duck > 0 && fox.ground;
    cx.save(); if (ducking) { cx.translate(fx, fy); cx.scale(1.14, 0.6); cx.translate(-fx, -fy); }
    drawFox(cx, fx, fy, 1.2, { t: time, rp: fox.rp, air, face: (fox.ouch > 0 || state === 'ending') ? 'ouch' : 'happy', blink: (time % 3.7) < 0.12, hat: save.hat, scarf: save.scarf });
    cx.restore();
    cx.globalAlpha = 1;
    if (fox.shield) {
      const r = 50 + Math.sin(time * 5) * 2, sy = fy - (ducking ? 22 : 36);
      cx.fillStyle = 'rgba(150,215,255,.22)'; cx.strokeStyle = 'rgba(143,211,255,.9)'; cx.lineWidth = 3;
      cx.beginPath(); cx.arc(fx + 8, sy, r, 0, TAU); cx.fill(); cx.stroke();
      cx.fillStyle = 'rgba(255,255,255,.7)'; cx.beginPath(); cx.ellipse(fx - 14, sy - 26, 10, 5, -0.6, 0, TAU); cx.fill();
    }
    if (fox.mag > 0 && !(fox.mag < 1.5 && Math.floor(fox.mag * 8) % 2 === 0)) {
      cx.save(); cx.translate(fx + 36, fy - 82); cx.scale(0.7, 0.7);
      cx.strokeStyle = '#e94b4b'; cx.lineWidth = 10; cx.beginPath(); cx.arc(0, -2, 12, Math.PI, 0, true); cx.stroke();
      cx.fillStyle = '#d8dde3'; cx.fillRect(-17, -4, 10, 9); cx.fillRect(7, -4, 10, 9);
      cx.restore();
    }
  }
  drawParts(cx);
  if (banner && state !== 'title') {
    const a = Math.min(1, banner.t * 2, ((banner.m || 2.6) - banner.t) * 4 + 0.2);
    cx.globalAlpha = Math.max(0, Math.min(1, a));
    cx.textAlign = 'center';
    cx.font = `700 ${banner.big ? 50 : 38}px Fredoka, sans-serif`; let tw = cx.measureText(banner.text).width;
    let sub = banner.sub, sw = 0, sf = 26;
    if (sub) { cx.font = `600 ${sf}px Fredoka, sans-serif`; sw = cx.measureText(sub).width; if (sw > VW - 90) { sf = Math.floor(sf * (VW - 90) / sw); cx.font = `600 ${sf}px Fredoka, sans-serif`; sw = cx.measureText(sub).width; } }
    const bw = Math.max(tw, sw) + 56, bh = banner.big ? 76 : 62, th = sub ? bh + sf + 14 : bh;
    cx.fillStyle = 'rgba(255,248,238,.94)'; rr(cx, VW / 2 - bw / 2, 108, bw, th, 31); cx.fill();
    cx.fillStyle = C.deep; cx.font = `700 ${banner.big ? 50 : 38}px Fredoka, sans-serif`; cx.fillText(banner.text, VW / 2, 108 + (banner.big ? 56 : 48));
    if (sub) { cx.fillStyle = C.ink; cx.font = `600 ${sf}px Fredoka, sans-serif`; cx.fillText(sub, VW / 2, 108 + bh + sf - 4); }
    cx.textAlign = 'start';
    cx.globalAlpha = 1;
  }
}
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.034, (now - last) / 1000); last = now;
  update(dt); render();
  requestAnimationFrame(loop);
}

// ---------- wardrobe ----------
let wTab = TABS[0].slot;
const tabOf = () => TABS.find(t => t.slot === wTab);
function openWardrobe() { audioInit(); playSfx('tap'); wTab = TABS[0].slot; renderWardrobe(); show('wardrobe'); }
function renderWardrobe() {
  for (const t of document.querySelectorAll('.tab')) t.classList.toggle('on', t.dataset.tab === wTab);
  $('jar').textContent = save.bank;
  const tab = tabOf(), list = tab.items, worn = save[wTab];
  $('wGrid').innerHTML = list.map(it => {
    const own = save.owned.includes(it.id), can = save.bank >= it.cost;
    const cls = 'tile' + (it.id === worn ? ' worn' : '') + (own ? '' : ' locked' + (can ? ' can' : ''));
    const lab = it.id === worn ? `<span class="pr" style="color:${C.deep}">Wearing</span>` : own ? `<span class="pr" style="color:${C.ink}">Wear</span>` : `<span class="pr"><svg viewBox="0 0 24 24"><use href="#berryIcon"/></svg>${it.cost}</span>`;
    return `<button class="${cls}" data-id="${it.id}"><canvas width="220" height="160"></canvas><span class="nm">${it.name}</span>${lab}</button>`;
  }).join('');
  for (const b of $('wGrid').querySelectorAll('.tile')) {
    const c = b.querySelector('canvas').getContext('2d'), id = b.dataset.id, o = { t: 0.3, rp: 0.4 };
    for (const t of TABS) o[t.slot] = t.slot === wTab ? id : t.items[0].id;
    tab.tile(c, o);
  }
  const pc = $('wPreview').getContext('2d'); pc.setTransform(1, 0, 0, 1, 0, 0); pc.clearRect(0, 0, 440, 400);
  pc.fillStyle = C.ground; pc.beginPath(); pc.ellipse(220, 330, 170, 22, 0, 0, TAU); pc.fill();
  const po = { t: 0.3, rp: 0.4 }; for (const t of TABS) po[t.slot] = save[t.slot];
  drawFox(pc, 220, 330, T.wardrobe.previewScale || 2.6, po);
}
$('wGrid').addEventListener('click', e => {
  const b = e.target.closest('.tile'); if (!b) return;
  const id = b.dataset.id, it = tabOf().items.find(i => i.id === id);
  if (!save.owned.includes(id)) {
    if (save.bank < it.cost) { playSfx('boop'); return; }
    save.bank -= it.cost; save.owned.push(id); playSfx('buy');
  } else playSfx('tap');
  save[wTab] = id;
  persist(); renderWardrobe();
});
for (const t of document.querySelectorAll('.tab')) t.addEventListener('click', () => { wTab = t.dataset.tab; playSfx('tap'); renderWardrobe(); });
let wardFrom = 'title';
$('wardBtn').addEventListener('click', () => { wardFrom = 'title'; openWardrobe(); });
$('overWardBtn').addEventListener('click', () => { wardFrom = 'over'; openWardrobe(); });
$('wDone').addEventListener('click', () => { playSfx('tap'); if (wardFrom === 'over') goHome(); else { show('title'); titleInfo(); } });

// ---------- controls ----------
function setMuteIcon() {
  $('muteBtn').innerHTML = save.muted
    ? `<svg viewBox="0 0 24 24" fill="${C.ink}"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9l5 6M21 9l-5 6" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round"/></svg>`
    : `<svg viewBox="0 0 24 24" fill="${C.ink}"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/></svg>`;
}
$('muteBtn').addEventListener('click', () => {
  audioInit(); save.muted = !save.muted; persist(); setMuteIcon();
  if (master) master.gain.setTargetAtTime(save.muted ? 0 : 0.9, AC.currentTime, 0.05);
});
$('pauseBtn').addEventListener('click', pauseGame);
$('resumeBtn').addEventListener('click', () => { playSfx('tap'); resumeGame(); });
$('quitBtn').addEventListener('click', () => { playSfx('tap'); goHome(); });
$('playBtn').addEventListener('click', startGame);
$('againBtn').addEventListener('click', startGame);
$('homeBtn').addEventListener('click', () => { playSfx('tap'); goHome(); });
const fsEl = document.documentElement;
if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled)) $('fsBtn').style.display = 'none';
$('fsBtn').addEventListener('click', () => {
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else { const r = (fsEl.requestFullscreen || fsEl.webkitRequestFullscreen).call(fsEl); if (r && r.catch) r.catch(() => {}); }
  } catch (e) {}
});
let swipe = null;
$('game').addEventListener('pointerdown', e => {
  audioInit();
  if (e.target.closest('button, a, .card')) return;
  e.preventDefault();
  if (state === 'play') { jump(); swipe = { id: e.pointerId, y: e.clientY }; }
});
// Swipe down to duck: a finger that moves down after touching the screen.
$('game').addEventListener('pointermove', e => {
  if (!swipe || e.pointerId !== swipe.id) return;
  if (e.clientY - swipe.y > Math.max(26, innerHeight * 0.04)) { duck(); swipe.done = true; }
});
const swipeEnd = e => { if (swipe && e.pointerId === swipe.id) { swipe = null; fox.duckHold = false; } };
addEventListener('pointerup', swipeEnd); addEventListener('pointercancel', swipeEnd);
addEventListener('keydown', e => {
  if (e.code === 'Space' || e.code === 'ArrowUp') {
    e.preventDefault(); audioInit();
    if (state === 'play') jump(); else if (state === 'title' || state === 'over') startGame();
  } else if (e.code === 'ArrowDown') { e.preventDefault(); if (!e.repeat) duck(); }
  else if (e.code === 'Escape' || e.code === 'KeyP') { state === 'play' ? pauseGame() : resumeGame(); }
});
addEventListener('keyup', e => { if (e.code === 'ArrowDown') fox.duckHold = false; });
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('touchmove', e => { if (!e.target.closest('a, button')) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', e => e.preventDefault());
// The house button on the turn-sideways screen: go home on touchend too, so the tap always works
// right after the screen turns (iOS can drop the click then).
{
  const rh = document.querySelector('#rotate a.icon');
  if (rh) rh.addEventListener('touchend', e => {
    e.preventDefault();
    if (window.ldShow) ldShow(rh.getAttribute('data-loading') || 'Getting ready…', rh.getAttribute('data-loading-pic'));
    location.assign(rh.href);
  });
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { pauseGame(); if (AC) AC.suspend(); } else if (AC) AC.resume(); });
addEventListener('resize', resize);

resize(); setMuteIcon(); titleInfo(); computePalette(0); updateHUD();
requestAnimationFrame(loop);

// ---------- page ----------
// Builds the screens from the theme, so every runner game shares the same buttons and layout.
function buildPage() {
  const root = document.documentElement.style;
  for (const [k, v] of Object.entries({ ink: C.ink, accent: C.accent, deep: C.deep, cream: C.cream, berry: C.price, sky: C.sky, sh: C.sh, tab: C.tab, worn: C.worn })) root.setProperty('--' + k, v);
  // T.home is the kid's own page that the house buttons go back to.
  const HOME = `href="${T.home || '../'}" data-loading="Back to ${T.homeLabel || 'all games'}…" data-loading-pic="${T.homePic || '../apple-touch-icon.png'}"`;
  const home = `<svg viewBox="0 0 24 24"><path d="M3 11L12 3l9 8v10h-6v-6H9v6H3Z" fill="${C.ink}"/></svg>`;
  const W = T.wardrobe, tx = T.text;
  document.body.insertAdjacentHTML('afterbegin', `<div id="game">
  <canvas id="cv"></canvas>

  <div class="hud">
    <div class="stats">
      <div class="pill" id="hearts" aria-label="Hearts"></div>
      <div class="pill"><svg viewBox="0 0 24 24"><use href="#berryIcon"/></svg><span id="bc">0</span></div>
      <div class="pill" id="dist">0 m</div>
    </div>
    <div class="btns">
      <a class="icon" id="allGames" ${HOME} aria-label="Home">${home}</a>
      <button class="icon" id="fsBtn" aria-label="Full screen"><svg viewBox="0 0 24 24" fill="none" stroke="${C.ink}" stroke-width="2.6" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
      <button class="icon" id="muteBtn" aria-label="Sound on or off"></button>
      <button class="icon" id="pauseBtn" aria-label="Pause"><svg viewBox="0 0 24 24" fill="${C.ink}"><rect x="5" y="4" width="5" height="16" rx="2"/><rect x="14" y="4" width="5" height="16" rx="2"/></svg></button>
    </div>
  </div>

  <section class="screen on" id="title" style="justify-content:flex-start;padding-top:max(9vh,70px)">
    <h1>${tx.title}</h1>
    <div class="sub">Tap to jump. Tap again in the air to jump higher. Bounce on mushrooms!</div>
    <div class="row">
      <button class="big" id="playBtn">Play</button>
      <button class="mid" id="wardBtn">${W.button}</button>
    </div>
    <div class="tiny sub" id="titleInfo" style="margin-top:16px"></div>
  </section>

  <section class="screen dim" id="pause">
    <div class="card">
      <h2>Little rest</h2>
      <p class="tiny" style="margin:0 0 18px">${tx.waiting}</p>
      <div class="row">
        <button class="big" id="resumeBtn">Keep running</button>
        <button class="mid" id="quitBtn">Home</button>
      </div>
    </div>
  </section>

  <section class="screen dim" id="over">
    <div class="card">
      <canvas id="overFox" width="440" height="240"></canvas>
      <div id="newBest"></div>
      <div id="medal"></div>
      <h2>Great run!</h2>
      <p class="tiny" id="medalNext" style="margin:0 0 4px"></p>
      <div class="statline">
        <div class="stat"><b id="oDist">0 m</b><span>ran</span></div>
        <div class="stat"><b id="oBerries">0</b><span>${T.coin.many}</span></div>
        <div class="stat"><b id="oBest">0 m</b><span>best ever</span></div>
      </div>
      <div class="row">
        <button class="big" id="againBtn">Play again</button>
        <button class="mid" id="overWardBtn">${W.button}</button>
        <button class="mid" id="homeBtn">Home</button>
      </div>
    </div>
  </section>

  <section class="screen dim" id="wardrobe">
    <div class="card wcard">
      <div class="wleft">
        <h2 style="font-size:38px">Dress up</h2>
        <canvas id="wPreview" width="440" height="400"></canvas>
        <div class="jar"><svg viewBox="0 0 24 24"><use href="#berryIcon"/></svg><span id="jar">0</span> ${T.coin.many}</div>
        <button class="big" id="wDone" style="font-size:28px;padding:10px 36px">Done</button>
      </div>
      <div>
        <div class="tabs">${W.tabs.map((t, i) => `<button class="tab${i ? '' : ' on'}" data-tab="${t.slot}">${t.label}</button>`).join('')}</div>
        <div class="grid" id="wGrid"></div>
        <p class="tiny" style="margin-top:12px">Collect ${T.coin.many} while you run to buy more.</p>
      </div>
    </div>
  </section>

</div>

<!-- Outside #game: its touch-action:none can swallow taps on iPad/iPhone after the screen turns. -->
<div id="rotate">
    <a class="icon" ${HOME} aria-label="Home">${home}</a>
    <svg viewBox="0 0 100 100" fill="none" stroke="${C.deep}" stroke-width="6" stroke-linejoin="round"><rect x="28" y="12" width="44" height="76" rx="8" fill="${C.cream}"/><circle cx="50" cy="78" r="3" fill="${C.deep}"/></svg>
    <span>Turn the <span class="dev-pad">iPad</span><span class="dev-phone">iPhone</span> sideways to play</span>
  </div>

<svg width="0" height="0" style="position:absolute">
  <defs>
    <symbol id="berryIcon" viewBox="0 0 24 24">${T.coin.icon}</symbol>
    <symbol id="heartIcon" viewBox="0 0 32 30"><path d="M16 28C6 20 1 14 1 8.5 1 4.4 4.3 1.5 8 1.5c3.2 0 5.6 1.8 8 4.6 2.4-2.8 4.8-4.6 8-4.6 3.7 0 7 2.9 7 7 0 5.5-5 11.5-15 19.5z" fill="#ff5f7e" stroke="#c43c5a" stroke-width="2"/><ellipse cx="8.5" cy="8" rx="3" ry="2.2" fill="#fff" opacity=".6"/></symbol>
  </defs>
</svg>`);
}
} };
