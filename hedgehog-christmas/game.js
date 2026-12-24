// Hedgie's Christmas: catch falling presents, then use them to decorate Hedgie's own Christmas tree.
// (Hedgie is the girls' stuffed hedgehog. The folder and save key keep the old 'hedgehog' name so saves and links still work.)
// Opened from each girl's page as ?kid=marcella or ?kid=frankie, so each girl keeps her own presents, tree and album.
(function () {
'use strict';
const TAU = Math.PI * 2;
const $ = id => document.getElementById(id);
const KIDS = {
  marcella: { home: '../marcella/', label: "Marcella's games", pic: '../beauty-room/icon.png' },
  frankie: { home: '../frankie/', label: "Frankie's games", pic: '../frankie-beauty-room/icon.png' }
};
const kidId = (new URLSearchParams(location.search).get('kid') || '').toLowerCase();
const KID = KIDS[kidId] || { home: '../', label: 'all games', pic: '../apple-touch-icon.png' };
const home = $('homeLink');
home.href = KID.home; home.setAttribute('data-loading', 'Back to ' + KID.label + '…'); home.setAttribute('data-loading-pic', KID.pic);

// ---------- save (one per girl) ----------
const SKEY = 'hedgehogChristmas.' + (KIDS[kidId] ? kidId : 'guest') + '.v1';
const NEWTREE = () => ({ lights: 'l0', garland: 'g0', topper: 't0', decos: [] });
let save = { total: 0, best: 0, muted: false, tree: NEWTREE(), album: [] };
try { const s = JSON.parse(localStorage.getItem(SKEY)); if (s && typeof s === 'object') save = Object.assign(save, s); } catch (e) {}
if (!save.tree || !Array.isArray(save.tree.decos)) save.tree = NEWTREE();
if (!Array.isArray(save.album)) save.album = [];
const persist = () => { try { localStorage.setItem(SKEY, JSON.stringify(save)); } catch (e) {} };

// ---------- helpers ----------
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const f1 = n => +n.toFixed(1);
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

// ---------- the hedgehog ----------
// Drawn like the girls' stuffed hedgehog (and its beauty room pet): spiky grey-brown back, cream face, tummy, ears and feet,
// a big fuzzy brown nose and its red-and-yellow striped scarf. For Christmas it wears a Santa hat.
// pose 'basket' holds a basket for catching; pose 'wave' waves one paw. face 'ouch' squeezes its eyes shut.
function hogSVG(pose, face) {
  const r = rng(31), cx = 365, cy = 628, mir = s => `<g transform="translate(730 0) scale(-1 1)">${s}</g>`;
  let sp = '', tips = '';
  for (let i = 0; i <= 56; i++) { const a = Math.PI * (.72 + 1.56 * i / 56), R = (i % 2 ? 50 : 59) + r() * 4, x = cx + R * Math.cos(a), y = cy + R * 1.12 * Math.sin(a); sp += (i ? 'L' : 'M') + f1(x) + ' ' + f1(y); }
  sp += 'Q365 694 ' + f1(cx + 57 * Math.cos(Math.PI * .72)) + ' ' + f1(cy + 57 * 1.12 * Math.sin(Math.PI * .72)) + 'Z';
  for (let i = 0; i < 110; i++) { const a = Math.PI * (.75 + r() * 1.5), R = 24 + r() * 34, x = cx + R * Math.cos(a) * 1.02, y = cy + R * Math.sin(a) * 1.12, ang = a + (r() - .5) * .6, l = 6 + r() * 6;
    tips += `<path d="M${f1(x)} ${f1(y)}l${f1(Math.cos(ang) * l)} ${f1(Math.sin(ang) * l)}" stroke="${r() < .5 ? '#c9b4a6' : '#4a3a33'}" stroke-width="${f1(1.4 + r())}" stroke-linecap="round" opacity=".8"/>`; }
  for (let i = 0; i < 26; i++) { const y = 610 + r() * 62, side = r() < .5 ? -1 : 1, x = cx + side * (34 + r() * 14); tips += `<path d="M${f1(x)} ${f1(y)}l${f1(side * (5 + r() * 5))} ${f1(r() * 6 - 3)}" stroke="${r() < .5 ? '#c9b4a6' : '#4a3a33'}" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`; }
  const C = '#f4e4cf', C2 = '#e6cdb1';
  let s = `<path d="${sp}" fill="#6e5a50" stroke="#4a3a33" stroke-width="2" stroke-linejoin="round" stroke-opacity=".5"/>${tips}`;
  s += `<ellipse cx="352" cy="676" rx="12" ry="8" fill="${C}" stroke="${C2}" stroke-width="1.5"/><ellipse cx="378" cy="676" rx="12" ry="8" fill="${C}" stroke="${C2}" stroke-width="1.5"/>`;
  s += `<ellipse cx="365" cy="648" rx="27" ry="28" fill="${C}"/><path d="M356 664Q365 670 374 664" stroke="${C2}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  if (pose === 'wave') s += `<ellipse cx="396" cy="630" rx="7.5" ry="11" transform="rotate(25 396 630)" fill="${C}" stroke="${C2}" stroke-width="1.5"/>`;
  const ear = `<circle cx="343" cy="575" r="8.5" fill="${C}" stroke="${C2}" stroke-width="1.5"/><circle cx="343" cy="576" r="4.5" fill="${C2}"/>`;
  s += ear + mir(ear) + `<ellipse cx="365" cy="598" rx="27" ry="26" fill="${C}"/>`;
  if (face === 'ouch') s += '<path d="M350 589L358 593L350 597M380 589L372 593L380 597" stroke="#1d1512" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  else s += '<circle cx="355" cy="593" r="3.8" fill="#1d1512"/><circle cx="375" cy="593" r="3.8" fill="#1d1512"/><circle cx="356.3" cy="591.6" r="1.3" fill="#fff"/><circle cx="376.3" cy="591.6" r="1.3" fill="#fff"/>';
  s += '<circle cx="347" cy="606" r="4.5" fill="#ffb3cf" opacity=".55"/><circle cx="383" cy="606" r="4.5" fill="#ffb3cf" opacity=".55"/>';
  s += face === 'ouch' ? '<path d="M361 617Q365 614 369 617" stroke="#5a3a2a" stroke-width="1.6" fill="none" stroke-linecap="round"/>' : '<path d="M365 612V616M360 617Q365 621 370 617" stroke="#5a3a2a" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
  s += '<ellipse cx="365" cy="605" rx="8.5" ry="7" fill="#7b4a2c"/><ellipse cx="362.5" cy="602.5" rx="3" ry="2" fill="#a8704a"/>';
  const band = 'M339 619Q365 633 391 619', tail = 'M343 626Q330 640 322 662';
  s += `<path d="${band}" stroke="#e23d3a" stroke-width="10" fill="none" stroke-linecap="round"/><path d="${band}" stroke="#e2cc3c" stroke-width="10" fill="none" stroke-dasharray="5 6"/>`;
  s += `<path d="${tail}" stroke="#e23d3a" stroke-width="10" fill="none" stroke-linecap="round"/><path d="${tail}" stroke="#e2cc3c" stroke-width="10" fill="none" stroke-dasharray="5 6"/>`;
  if (pose === 'basket') {
    // a wicker basket held in front of the tummy, paws on the rim
    s += '<path d="M318 630L412 630L401 677Q365 686 329 677Z" fill="#c98b4e" stroke="#8a5a2c" stroke-width="2" stroke-linejoin="round"/>';
    s += '<path d="M322 645H408M326 660H404" stroke="#a8703a" stroke-width="3"/><path d="M341 632L345 681M365 632V684M389 632L385 681" stroke="#a8703a" stroke-width="2.4"/>';
    s += '<ellipse cx="365" cy="629" rx="50" ry="8" fill="#6b4424"/><path d="M313 629Q365 641 417 629" stroke="#b77a40" stroke-width="7" fill="none" stroke-linecap="round"/>';
    s += `<ellipse cx="322" cy="632" rx="9" ry="7.5" fill="${C}" stroke="${C2}" stroke-width="1.5"/><ellipse cx="408" cy="632" rx="9" ry="7.5" fill="${C}" stroke="${C2}" stroke-width="1.5"/>`;
  } else s += `<ellipse cx="336" cy="642" rx="7.5" ry="10" transform="rotate(-20 336 642)" fill="${C}" stroke="${C2}" stroke-width="1.5"/>`;
  // Santa hat, flopping to one side with a white pompom
  s += '<path d="M337 573C339 541 358 518 384 521C401 523 412 538 416 553L405 558C400 547 394 541 387 540C392 551 394 562 393 573Z" fill="#e23d3a" stroke="#b72a2a" stroke-width="1.5" stroke-linejoin="round"/>';
  s += '<path d="M352 545Q362 530 378 528" stroke="#ff7a74" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>';
  s += '<circle cx="411" cy="558" r="8.5" fill="#fff" stroke="#e5e0db" stroke-width="1.5"/><rect x="332" y="565" width="66" height="15" rx="7.5" fill="#fff" stroke="#e5e0db" stroke-width="1.5"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="720" viewBox="285 512 160 180">${s}</svg>`;
}
const HOGBOX = { x: 285, y: 512, w: 160, h: 180, footY: 684, cx: 365 };
// Safari redraws an SVG picture from scratch every time it is put on a canvas, which made every frame slow
// (and buttons slow to answer). So each pose is turned into a plain bitmap once, as soon as it loads.
function hogImg(pose, face) {
  const i = new Image(), h = { bmp: null };
  i.onload = () => { const b = document.createElement('canvas'); b.width = 640; b.height = 720; b.getContext('2d').drawImage(i, 0, 0, 640, 720); h.bmp = b; };
  i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(hogSVG(pose, face));
  return h;
}
const HOG = { happy: hogImg('basket'), ouch: hogImg('basket', 'ouch'), wave: hogImg('wave') };
// Draws the hedgehog with its feet at (x, y), k = size of one drawing unit.
function drawHog(c, img, x, y, k) {
  if (!img.bmp) return;
  c.drawImage(img.bmp, x + (HOGBOX.x - HOGBOX.cx) * k, y + (HOGBOX.y - HOGBOX.footY) * k, HOGBOX.w * k, HOGBOX.h * k);
}

// ---------- drawings: presents, treats and ornaments (centred on 0,0, about 16 units across the middle) ----------
const GIFTS = {
  red: ['#e8394f', '#ff6b7c', '#f2c14e'], green: ['#2f9a5e', '#4fc07f', '#e8394f'], blue: ['#3a78d8', '#6aa4f2', '#eef6ff'],
  purple: ['#8a4fc8', '#b07ef0', '#ffd6f0'], gold: ['#f2b33a', '#ffd76e', '#e8394f'], pink: ['#ff78b2', '#ffa6cf', '#fff']
};
function gift(c, w, h, kind, dots) {
  const [col, lid, rib] = GIFTS[kind];
  const top = -h / 2;
  c.fillStyle = col; rr(c, -w / 2, top + 8, w, h - 8, 5); c.fill();
  if (dots) { c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-w / 2 + 7 + (i % 3) * (w - 14) / 2, top + 16 + Math.floor(i / 3) * (h - 22) / 1.5, 3, 0, TAU); c.fill(); } }
  c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-w / 2, top + 8, w, 4);
  c.fillStyle = lid; rr(c, -w / 2 - 3, top, w + 6, 11, 4); c.fill();
  c.fillStyle = rib; c.fillRect(-4, top, 8, h); c.fillRect(-w / 2, top + 8 + (h - 8) * 0.45, w, 7);
  // bow
  c.save(); c.translate(0, top); c.fillStyle = rib; c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1.2;
  c.beginPath(); c.ellipse(-8, -4, 9, 5.5, -0.5, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(8, -4, 9, 5.5, 0.5, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.arc(0, -1, 3.6, 0, TAU); c.fill(); c.stroke(); c.restore();
}
function ball(c, col, dark, light) {
  const g = c.createRadialGradient(-5, -3, 2, 0, 2, 17); g.addColorStop(0, light); g.addColorStop(0.45, col); g.addColorStop(1, dark);
  c.fillStyle = g; c.beginPath(); c.arc(0, 3, 15, 0, TAU); c.fill();
  c.fillStyle = '#e0a93a'; rr(c, -5, -15, 10, 6, 2); c.fill();
  c.strokeStyle = '#c28d23'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -17.5, 3, 0, TAU); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-6, -3, 3, 5, 0.6, 0, TAU); c.fill();
}
function snowflakeShape(c, r, w) {
  c.beginPath();
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3, ca = Math.cos(a), sa = Math.sin(a);
    c.moveTo(0, 0); c.lineTo(ca * r, sa * r);
    const bx = ca * r * 0.55, by = sa * r * 0.55, b = r * 0.3;
    c.moveTo(bx, by); c.lineTo(bx + Math.cos(a + 0.8) * b, by + Math.sin(a + 0.8) * b);
    c.moveTo(bx, by); c.lineTo(bx + Math.cos(a - 0.8) * b, by + Math.sin(a - 0.8) * b);
  }
  c.lineCap = 'round'; c.strokeStyle = '#5fb2e8'; c.lineWidth = w + 2.4; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = w; c.stroke();
}
function candyCane(c) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  const p = () => { c.beginPath(); c.moveTo(4, 19); c.lineTo(4, -7); c.arc(-3, -7, 7, 0, Math.PI, true); c.lineTo(-10, -2); };
  p(); c.strokeStyle = '#c7303f'; c.lineWidth = 9; c.stroke();
  p(); c.strokeStyle = '#fff'; c.lineWidth = 6.5; c.stroke();
  p(); c.strokeStyle = '#e8394f'; c.setLineDash([4.5, 4.5]); c.stroke(); c.setLineDash([]);
}
function gingerbread(c) {
  const B = '#c47a3c', D = '#9a5a26';
  c.lineCap = 'round'; c.strokeStyle = D; c.lineWidth = 10;
  const limbs = () => { c.beginPath(); c.moveTo(-11, -1); c.lineTo(11, -1); c.moveTo(-1.5, 4); c.lineTo(-7, 15); c.moveTo(1.5, 4); c.lineTo(7, 15); c.stroke(); };
  limbs(); c.strokeStyle = B; c.lineWidth = 7.6; limbs();
  c.fillStyle = D; c.beginPath(); c.ellipse(0, 3, 8, 10, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(0, -10, 8, 0, TAU); c.fill();
  c.fillStyle = B; c.beginPath(); c.ellipse(0, 3, 6.8, 8.8, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(0, -10, 6.8, 0, TAU); c.fill();
  c.fillStyle = '#fff'; for (const [x, y] of [[-2.6, -11.5], [2.6, -11.5]]) { c.beginPath(); c.arc(x, y, 1.3, 0, TAU); c.fill(); }
  c.strokeStyle = '#fff'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, -9, 3, 0.4, Math.PI - 0.4); c.stroke();
  c.fillStyle = '#e8394f'; c.beginPath(); c.arc(0, 0, 1.7, 0, TAU); c.fill(); c.fillStyle = '#2f9a5e'; c.beginPath(); c.arc(0, 5, 1.7, 0, TAU); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-13, -3); c.lineTo(-10, 1); c.moveTo(13, -3); c.lineTo(10, 1); c.stroke();
}
function bell(c) {
  const g = c.createLinearGradient(-12, 0, 12, 0); g.addColorStop(0, '#d49a22'); g.addColorStop(0.4, '#ffe08a'); g.addColorStop(1, '#c98a1a');
  c.fillStyle = g; c.beginPath(); c.moveTo(-13, 12); c.quadraticCurveTo(-11, 9, -10, 0); c.quadraticCurveTo(-9, -11, 0, -12); c.quadraticCurveTo(9, -11, 10, 0); c.quadraticCurveTo(11, 9, 13, 12); c.closePath(); c.fill();
  c.fillStyle = '#b07a14'; c.beginPath(); c.arc(0, 14, 3.4, 0, TAU); c.fill();
  c.fillStyle = '#e8394f'; c.beginPath(); c.ellipse(-6, -14, 6, 3.6, -0.4, 0, TAU); c.fill(); c.beginPath(); c.ellipse(6, -14, 6, 3.6, 0.4, 0, TAU); c.fill(); c.beginPath(); c.arc(0, -13, 2.6, 0, TAU); c.fill();
}
function heartOrn(c, col = '#e8394f') {
  c.fillStyle = '#b0213a'; heartPath(c, 0, 1, 15); c.fill();
  c.fillStyle = col; heartPath(c, 0, 0.5, 13.4); c.fill();
  c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-6, -5, 3, 2, -0.5, 0, TAU); c.fill();
}
function icicle(c) {
  const g = c.createLinearGradient(-6, 0, 6, 0); g.addColorStop(0, '#9fdcf7'); g.addColorStop(0.5, '#f2fcff'); g.addColorStop(1, '#6fbfe8');
  c.fillStyle = g; c.strokeStyle = '#5fa8d8'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(-7, -12); c.quadraticCurveTo(-6, 6, 0, 22); c.quadraticCurveTo(6, 6, 7, -12); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#e0a93a'; rr(c, -5, -16, 10, 5, 2); c.fill();
}
function bowShape(c, col, dark) {
  c.fillStyle = col; c.strokeStyle = dark; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(-5, 18); c.lineTo(-1, 15); c.lineTo(2, 19); c.lineTo(3, 2); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(0, 0); c.lineTo(6, 17); c.lineTo(9, 13); c.lineTo(12, 16); c.lineTo(3, 0); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-8, -12, -20, -8, -16, 1); c.bezierCurveTo(-13, 7, -5, 4, 0, 0); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(8, -12, 20, -8, 16, 1); c.bezierCurveTo(13, 7, 5, 4, 0, 0); c.fill(); c.stroke();
  c.beginPath(); c.arc(0, 0, 4, 0, TAU); c.fill(); c.stroke();
}
function miniHog(c) {
  c.fillStyle = '#6e5a50'; starPath(c, 0, 2, 17, 11, 0.78); c.fill();
  c.fillStyle = '#f4e4cf'; c.beginPath(); c.ellipse(0, 3, 10, 10.5, 0, 0, TAU); c.fill();
  c.beginPath(); c.arc(-8, -8, 3.6, 0, TAU); c.arc(8, -8, 3.6, 0, TAU); c.fill();
  c.fillStyle = '#1d1512'; c.beginPath(); c.arc(-3.8, 0, 1.6, 0, TAU); c.arc(3.8, 0, 1.6, 0, TAU); c.fill();
  c.fillStyle = '#7b4a2c'; c.beginPath(); c.ellipse(0, 4.5, 3.2, 2.6, 0, 0, TAU); c.fill();
  c.strokeStyle = '#e23d3a'; c.lineWidth = 3.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8, 10); c.quadraticCurveTo(0, 14, 8, 10); c.stroke();
  c.strokeStyle = '#e2cc3c'; c.setLineDash([2, 3]); c.stroke(); c.setLineDash([]);
  c.strokeStyle = '#c28d23'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -17, 3, 0, TAU); c.stroke();
}
// Marcella's Deeters (fluffy cream unicorn, chunky pink horn) and Frankie's Baby Fox, as little head ornaments.
function deetersOrn(c) {
  const FUR = '#fdfaf1', LINE = '#d9cdb4';
  c.strokeStyle = '#c28d23'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -21, 3, 0, TAU); c.stroke();
  // ears
  for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.fillStyle = FUR; c.strokeStyle = LINE; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-8, -9); c.lineTo(-13, -19); c.lineTo(-3, -12); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f6a3c2'; c.beginPath(); c.moveTo(-8, -11); c.lineTo(-11, -16); c.lineTo(-5, -12); c.closePath(); c.fill(); c.restore(); }
  // fluffy head
  c.fillStyle = LINE; for (let i = 0; i < 12; i++) { const a = i * TAU / 12; c.beginPath(); c.arc(Math.cos(a) * 12, 2 + Math.sin(a) * 11.5, 5.2, 0, TAU); c.fill(); }
  c.fillStyle = FUR; for (let i = 0; i < 12; i++) { const a = i * TAU / 12; c.beginPath(); c.arc(Math.cos(a) * 12, 2 + Math.sin(a) * 11.5, 4.2, 0, TAU); c.fill(); }
  c.beginPath(); c.ellipse(0, 2, 13, 12.5, 0, 0, TAU); c.fill();
  // horn
  c.fillStyle = '#f2448c'; c.strokeStyle = '#c42a69'; c.lineWidth = 1; c.beginPath(); c.moveTo(-4.5, -9); c.lineTo(0, -22); c.lineTo(4.5, -9); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = '#ff9cc6'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-3.5, -12); c.lineTo(3, -14); c.moveTo(-2.2, -16); c.lineTo(2, -17.5); c.stroke();
  // eyes, muzzle, cheeks
  for (const x of [-5, 5]) { c.fillStyle = '#5a3220'; c.beginPath(); c.ellipse(x, 0, 2.6, 3, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 0.8, -1.2, 1, 0, TAU); c.fill(); }
  c.fillStyle = '#f1eadb'; c.strokeStyle = LINE; c.lineWidth = 0.8; c.beginPath(); c.ellipse(0, 7.5, 5.5, 3.8, 0, 0, TAU); c.fill(); c.stroke();
  c.strokeStyle = '#8a5a4a'; c.lineWidth = 1; c.beginPath(); c.arc(0, 7.8, 2.2, 0.3, Math.PI - 0.3); c.stroke();
  c.fillStyle = 'rgba(255,150,190,.6)'; c.beginPath(); c.ellipse(-9, 5, 2.4, 1.6, 0, 0, TAU); c.ellipse(9, 5, 2.4, 1.6, 0, 0, TAU); c.fill();
}
function foxOrn(c) {
  const O = '#f26b21', OD = '#d9561a', W = '#fffaf6';
  c.strokeStyle = '#c28d23'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -21, 3, 0, TAU); c.stroke();
  for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.fillStyle = O; c.strokeStyle = OD; c.lineWidth = 1; c.beginPath(); c.moveTo(-12, -4); c.lineTo(-13, -19); c.lineTo(-2, -10); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f8dcd8'; c.beginPath(); c.moveTo(-10.5, -6); c.lineTo(-11.5, -15); c.lineTo(-5, -10); c.closePath(); c.fill(); c.restore(); }
  c.fillStyle = O; c.beginPath(); c.ellipse(0, 1, 14, 13, 0, 0, TAU); c.fill();
  c.fillStyle = W; c.beginPath(); c.moveTo(-14, 2); c.quadraticCurveTo(-8, 15, 0, 14); c.quadraticCurveTo(8, 15, 14, 2); c.quadraticCurveTo(8, 6, 3, 4); c.lineTo(0, 7); c.lineTo(-3, 4); c.quadraticCurveTo(-8, 6, -14, 2); c.fill();
  for (const x of [-5.5, 5.5]) { c.fillStyle = '#1f1512'; c.beginPath(); c.arc(x, -1, 2.3, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 0.8, -1.9, 0.8, 0, TAU); c.fill(); }
  c.fillStyle = '#1f1512'; c.beginPath(); c.ellipse(0, 6.5, 2.6, 1.9, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,170,180,.6)'; c.beginPath(); c.ellipse(-9.5, 5, 2.3, 1.5, 0, 0, TAU); c.ellipse(9.5, 5, 2.3, 1.5, 0, 0, TAU); c.fill();
  // sage scarf bow
  c.fillStyle = '#a9b59a'; c.strokeStyle = '#909c82'; c.lineWidth = 1; rr(c, -11, 12.5, 22, 5, 2.5); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(0, 15); c.lineTo(-6, 11.5); c.lineTo(-6, 18.5); c.closePath(); c.moveTo(0, 15); c.lineTo(6, 11.5); c.lineTo(6, 18.5); c.closePath(); c.fill(); c.stroke();
}
function starShape(c, r, a, b, glow) {
  if (glow) { const g = c.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.7); g.addColorStop(0, glow); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 1.7, 0, TAU); c.fill(); }
  c.fillStyle = b; starPath(c, 0, 0, r + 2.5, 5, 0.47); c.fill();
  c.fillStyle = a; starPath(c, 0, 0, r, 5, 0.47); c.fill();
  c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-r * 0.18, -r * 0.28, r * 0.14, r * 0.24, 0.5, 0, TAU); c.fill();
}
function rainbowStar(c, r, t) {
  const g = c.createLinearGradient(-r, -r, r, r), cols = ['#ff5f7e', '#ffb03a', '#ffe14d', '#5fd38a', '#4fb3f2', '#a77bf3'];
  cols.forEach((k, i) => g.addColorStop(((i / cols.length) + (t || 0) * 0.15) % 1, k));
  const glow = c.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.8); glow.addColorStop(0, 'rgba(255,255,255,.75)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = glow; c.beginPath(); c.arc(0, 0, r * 1.8, 0, TAU); c.fill();
  c.fillStyle = '#fff'; starPath(c, 0, 0, r + 3, 5, 0.47); c.fill();
  c.fillStyle = g; starPath(c, 0, 0, r, 5, 0.47); c.fill();
}
function coal(c) {
  c.fillStyle = '#2a2730'; c.beginPath();
  const pts = [[-15, -4], [-9, -14], [3, -15], [14, -8], [16, 5], [8, 14], [-6, 15], [-16, 7]];
  pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill();
  c.fillStyle = '#4a4655'; c.beginPath(); c.moveTo(-9, -10); c.lineTo(2, -12); c.lineTo(-2, -3); c.lineTo(-11, -2); c.closePath(); c.fill();
  c.fillStyle = '#6b6678'; c.beginPath(); c.moveTo(5, -9); c.lineTo(11, -5); c.lineTo(7, 0); c.closePath(); c.fill();
  // grumpy little face so the girls know to avoid it
  c.strokeStyle = '#a9a3b8'; c.lineWidth = 1.8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-8, 1); c.lineTo(-3, 3); c.moveTo(8, 1); c.lineTo(3, 3); c.moveTo(-4, 9); c.quadraticCurveTo(0, 6, 4, 9); c.stroke();
}

// Everything the girls can put on or under the tree. need = presents caught (all rounds together) to unlock it.
// Ornaments and presents are placed by hand; lights, garlands and toppers are picked one at a time.
const ALL_ITEMS = [
  { id: 'o1', cat: 'orn', name: 'Red ball', need: 0, draw: c => ball(c, '#e8394f', '#9e1a2c', '#ffb3bd') },
  { id: 'o2', cat: 'orn', name: 'Gold ball', need: 0, draw: c => ball(c, '#f2b33a', '#b37a12', '#fff1b8') },
  { id: 'o3', cat: 'orn', name: 'Blue ball', need: 0, draw: c => ball(c, '#3a8be0', '#1a4c9e', '#cfe8ff') },
  { id: 'g1', cat: 'gift', name: 'Red present', need: 0, draw: c => gift(c, 46, 40, 'red') },
  { id: 'l1', cat: 'lights', name: 'Colorful lights', need: 5, cols: ['#ff4d5e', '#ffd23f', '#4fd17a', '#4fb3f2', '#ff8ad8'] },
  { id: 't1', cat: 'topper', name: 'Gold star', need: 10, draw: (c, t) => starShape(c, 26, '#ffd23f', '#e0a020', 'rgba(255,240,160,.9)') },
  { id: 'o4', cat: 'orn', name: 'Candy cane', need: 15, draw: candyCane },
  { id: 'g2', cat: 'gift', name: 'Green present', need: 20, draw: c => gift(c, 52, 36, 'green') },
  { id: 'r1', cat: 'garland', name: 'Gold tinsel', need: 25, cols: ['#ffd23f', '#f2b33a', '#fff3b0'] },
  { id: 'o5', cat: 'orn', name: 'Snowflake', need: 30, draw: c => snowflakeShape(c, 16, 3) },
  { id: 'o6', cat: 'orn', name: 'Gingerbread', need: 35, draw: gingerbread },
  { id: 'o7', cat: 'orn', name: 'Bell', need: 40, draw: bell },
  { id: 'l2', cat: 'lights', name: 'Warm lights', need: 45, cols: ['#fff2b0', '#ffe08a', '#fff7d6'] },
  { id: 'o8', cat: 'orn', name: 'Pink stripes', need: 50, draw: c => { ball(c, '#ff78b2', '#c2397a', '#ffd6ea'); c.save(); c.beginPath(); c.arc(0, 3, 15, 0, TAU); c.clip(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; for (const y of [-4, 4, 12]) { c.beginPath(); for (let x = -16; x <= 16; x += 4) c.lineTo(x, y + ((x / 4) % 2 ? 2.5 : -2.5)); c.stroke(); } c.restore(); } },
  { id: 'r2', cat: 'garland', name: 'Red beads', need: 55, cols: ['#e8394f', '#ff8a96'] },
  { id: 'g3', cat: 'gift', name: 'Blue present', need: 60, draw: c => gift(c, 38, 56, 'blue') },
  { id: 'o9', cat: 'orn', name: 'Heart', need: 65, draw: c => heartOrn(c) },
  { id: 't2', cat: 'topper', name: 'Snowflake top', need: 70, draw: c => { const g = c.createRadialGradient(0, 0, 4, 0, 0, 42); g.addColorStop(0, 'rgba(220,245,255,.9)'); g.addColorStop(1, 'rgba(220,245,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 42, 0, TAU); c.fill(); snowflakeShape(c, 28, 4.4); } },
  { id: 'o10', cat: 'orn', name: 'Icicle', need: 75, draw: icicle },
  { id: 'g4', cat: 'gift', name: 'Purple present', need: 80, draw: c => gift(c, 46, 44, 'purple', true) },
  { id: 'l3', cat: 'lights', name: 'Icy blue lights', need: 90, cols: ['#bfeaff', '#7cc9f0', '#ffffff'] },
  { id: 'o11', cat: 'orn', name: 'Silver star', need: 95, draw: c => starShape(c, 15, '#eef3f8', '#9fb0c2') },
  { id: 'r3', cat: 'garland', name: 'Popcorn', need: 100, cols: ['#fffbea', '#e8394f'] },
  { id: 'o12', cat: 'orn', name: 'Hedgie', need: 110, draw: miniHog },
  { id: 't3', cat: 'topper', name: 'Big red bow', need: 120, draw: c => { c.scale(1.7, 1.7); bowShape(c, '#e8394f', '#a81f33'); } },
  { id: 'o13', cat: 'orn', name: 'Red bow', need: 130, draw: c => bowShape(c, '#e8394f', '#a81f33') },
  { id: 'r4', cat: 'garland', name: 'Silver tinsel', need: 140, cols: ['#e6eef6', '#b9c8d8', '#ffffff'] },
  { id: 'g5', cat: 'gift', name: 'Gold present', need: 150, draw: c => gift(c, 60, 50, 'gold') },
  { id: 'g6', cat: 'gift', name: 'Pink present', need: 160, draw: c => gift(c, 40, 34, 'pink', true) },
  { id: 'o14', cat: 'orn', name: 'Deeters', need: 180, kid: 'marcella', draw: deetersOrn },
  { id: 'o15', cat: 'orn', name: 'Baby Fox', need: 180, kid: 'frankie', draw: foxOrn },
  { id: 'l4', cat: 'lights', name: 'Rainbow lights', need: 170, rainbow: true, cols: ['#ff5f7e', '#ffb03a', '#ffe14d', '#5fd38a', '#4fb3f2', '#a77bf3'] },
  { id: 't4', cat: 'topper', name: 'Rainbow star', need: 200, draw: (c, t) => rainbowStar(c, 27, t) }
];
const NONE = { lights: { id: 'l0', cat: 'lights', name: 'No lights', need: 0, none: 1 }, garland: { id: 'g0', cat: 'garland', name: 'No garland', need: 0, none: 1 }, topper: { id: 't0', cat: 'topper', name: 'No topper', need: 0, none: 1 } };
// Each girl's own pet ornament shows only in her game (Deeters for Marcella, Baby Fox for Frankie).
const ITEMS = ALL_ITEMS.filter(i => !i.kid || !KIDS[kidId] || i.kid === kidId);
const BYID = {}; ITEMS.concat(Object.values(NONE)).forEach(i => BYID[i.id] = i);
save.tree.decos = save.tree.decos.filter(d => BYID[d.id]);
const unlocked = it => save.total >= it.need;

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
const bellNote = (f, w, v) => { tone(f, w, 0.6, 'sine', v || 0.18); tone(f * 2.76, w, 0.25, 'sine', (v || 0.18) * 0.25); };
const SFX = {
  catch() { const f = pick([1047, 1175, 1319, 1397, 1568]); bellNote(f, 0); bellNote(f * 1.5, 0.07, 0.1); },
  star() { [1047, 1319, 1568, 2093].forEach((f, i) => bellNote(f, i * 0.07, 0.15)); },
  heart() { [784, 988, 1175].forEach((f, i) => bellNote(f, i * 0.08, 0.14)); },
  coal() { tone(160, 0, 0.35, 'triangle', 0.35, 60); tone(90, 0.02, 0.3, 'sine', 0.3, 50); },
  over() { [784, 659, 523, 392].forEach((f, i) => tone(f, i * 0.16, 0.35, 'triangle', 0.15)); },
  yay() { [523, 659, 784, 1047, 1319].forEach((f, i) => bellNote(f, i * 0.09, 0.15)); },
  place() { tone(660, 0, 0.12, 'sine', 0.18, 990); bellNote(1568, 0.04, 0.06); },
  poof() { tone(500, 0, 0.18, 'triangle', 0.14, 180); },
  tap() { tone(880, 0, 0.07, 'sine', 0.12); }
};
function setMuteIcon() {
  $('muteBtn').innerHTML = save.muted
    ? '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4Z" fill="#7a1f2e"/><path d="M17 9l5 6M22 9l-5 6" stroke="#7a1f2e" stroke-width="2.4" stroke-linecap="round"/></svg>'
    : '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4Z" fill="#7a1f2e"/><path d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.5 8.5 0 0 1 0 12" stroke="#7a1f2e" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
}
// Buttons over the game answer the moment a finger touches them, not when iOS gets round to a click.
function quickTap(el, fn) {
  let at = 0;
  el.addEventListener('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); at = Date.now(); fn(); });
  el.addEventListener('click', () => { if (Date.now() - at > 800) fn(); }); // keyboard, or a click with no touch before it
}
// Home goes the moment a finger touches it. A plain link waited for iOS to decide the touch was a click,
// which inside this no-scroll game was sometimes slow and sometimes never came.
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

// ---------- small canvas icons ----------
function paintIcon(cv, fn, scale) {
  const c = cv.getContext('2d'), w = cv.width, h = cv.height;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
  c.save(); c.translate(w / 2, h / 2); c.scale(w / 64 * (scale || 1), h / 64 * (scale || 1)); fn(c); c.restore();
}
const ICONS = {
  present: c => { c.scale(1.05, 1.05); gift(c, 40, 36, 'red'); },
  tree: c => { c.translate(0, 4); drawMiniTree(c); },
  heart: c => heartOrn(c),
  lock: c => { c.fillStyle = '#7a4a10'; rr(c, -12, -2, 24, 20, 4); c.fill(); c.strokeStyle = '#7a4a10'; c.lineWidth = 5; c.beginPath(); c.arc(0, -4, 8, Math.PI, 0); c.stroke(); },
  orn: c => { c.scale(1.4, 1.4); ball(c, '#e8394f', '#9e1a2c', '#ffb3bd'); },
  gift: c => { c.scale(1.1, 1.1); gift(c, 40, 36, 'green'); },
  lights: c => drawLightsIcon(c, BYID.l1),
  garland: c => drawGarlandIcon(c, BYID.r1),
  topper: c => { c.translate(0, 2); starShape(c, 22, '#ffd23f', '#e0a020'); }
};
function drawMiniTree(c) {
  c.fillStyle = '#8a5a3c'; c.fillRect(-4, 14, 8, 8);
  c.beginPath(); c.moveTo(0, -22); c.lineTo(20, 16); c.lineTo(-20, 16); c.closePath();
  c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#1a5c38'; c.fill();
  c.fillStyle = '#e8394f'; c.beginPath(); c.arc(-6, 6, 3, 0, TAU); c.arc(7, 10, 3, 0, TAU); c.fill(); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(3, -4, 3, 0, TAU); c.fill();
  starShape(c, 6, '#ffd23f', '#e0a020');
}
function drawLightsIcon(c, it, t) {
  c.strokeStyle = '#1f4a2c'; c.lineWidth = 2; c.beginPath(); c.moveTo(-26, -8); c.quadraticCurveTo(0, 22, 26, -8); c.stroke();
  for (let i = 0; i < 5; i++) { const u = (i + 0.5) / 5, x = -26 + 52 * u, y = -8 + 30 * 2 * u * (1 - u) * 1; bulb(c, x, y + 3, it.cols[i % it.cols.length], 1); }
}
function drawGarlandIcon(c, it) { swag(c, it, -28, -6, 28, -6, 18, 0); }

// ---------- the catching game ----------
const cv = $('cv'), cx = cv.getContext('2d');
const VH = 540, GY = 492, HOGK = 0.9, RIM = GY + (626 - HOGBOX.footY) * HOGK, R = 32;
let W = 0, H = 0, S = 1, VW = 960, DPR = 1, bg = null;
let state = 'menu'; // menu | play | pause | ending | over | tree
const hog = { x: 480, tx: 480, vx: 0, ouch: 0, hop: 0, blink: 0 };
let items = [], fx = [], flakes = [], score = 0, hearts = 3, t = 0, spawnT = 0, nextMilestone = 0, shake = 0, banner = null;
const MILESTONES = [10, 25, 50, 75, 100, 150, 200, 300];
function isPortraitTouch() { return matchMedia('(orientation:portrait) and (pointer:coarse)').matches; }
function resize() {
  if (scrollX || scrollY) scrollTo(0, 0); // iOS can leave the page nudged after a turn, so taps land off target
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = innerWidth; H = innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  S = H / VH; VW = W / S;
  hog.x = clamp(hog.x, 70, VW - 70); hog.tx = clamp(hog.tx, 70, VW - 70);
  if (state === 'menu') hog.x = hog.tx = VW / 2;
  bg = null;
  while (flakes.length < 70) flakes.push({ x: Math.random() * 2000, y: Math.random() * VH, r: rand(1.2, 3.6), v: rand(14, 40), w: rand(0, 6) });
  if (state === 'play' && isPortraitTouch()) pauseGame();
  sizeTree();
}
// The snowy night behind the game, painted once per screen size.
function paintBg() {
  const b = document.createElement('canvas'); b.width = cv.width; b.height = cv.height;
  const c = b.getContext('2d'); c.scale(DPR * S, DPR * S);
  const g = c.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#0a1440'); g.addColorStop(0.45, '#16306e'); g.addColorStop(0.85, '#3f86c4'); g.addColorStop(1, '#a9def5');
  c.fillStyle = g; c.fillRect(0, 0, VW, VH);
  const r = rng(11);
  c.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { c.globalAlpha = 0.3 + r() * 0.6; c.beginPath(); c.arc(r() * VW, r() * VH * 0.55, 0.6 + r() * 1.4, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  // moon
  const mx = VW * 0.82, my = 92; const mg = c.createRadialGradient(mx, my, 20, mx, my, 90); mg.addColorStop(0, 'rgba(255,250,220,.5)'); mg.addColorStop(1, 'rgba(255,250,220,0)');
  c.fillStyle = mg; c.beginPath(); c.arc(mx, my, 90, 0, TAU); c.fill(); c.fillStyle = '#fff8dc'; c.beginPath(); c.arc(mx, my, 34, 0, TAU); c.fill();
  // far snowy hills and pine trees
  const hill = (y, amp, col, seed) => { const q = rng(seed); c.fillStyle = col; c.beginPath(); c.moveTo(0, VH); for (let x = 0; x <= VW + 40; x += 40) c.lineTo(x, y + Math.sin(x / 160 + seed) * amp + q() * 6); c.lineTo(VW, VH); c.closePath(); c.fill(); };
  hill(360, 22, '#8fbfe3', 3);
  for (let i = 0, q = rng(5); i < VW / 70; i++) { const x = q() * VW, s = 0.6 + q() * 0.6; pine(c, x, 392 + q() * 20, s, '#2c5f84', '#dff3ff'); }
  hill(410, 16, '#c9e6f7', 7);
  // a little cottage with warm windows
  const hx = VW * 0.14, hy = 430;
  c.fillStyle = '#7a4a3a'; c.fillRect(hx - 40, hy - 40, 80, 46); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(hx - 52, hy - 36); c.lineTo(hx, hy - 78); c.lineTo(hx + 52, hy - 36); c.closePath(); c.fill();
  c.fillStyle = '#ffd36b'; rr(c, hx - 28, hy - 28, 18, 16, 3); c.fill(); rr(c, hx + 10, hy - 28, 18, 16, 3); c.fill();
  c.fillStyle = '#5a3328'; rr(c, hx - 8, hy - 22, 16, 28, 4); c.fill();
  for (let i = 0, q = rng(9); i < VW / 120; i++) { const x = q() * VW; if (Math.abs(x - hx) > 70) pine(c, x, 448 + q() * 14, 0.9 + q() * 0.5, '#1f6e52', '#f4fbff'); }
  // snowy ground
  c.fillStyle = '#eef8ff'; c.beginPath(); c.moveTo(0, GY - 6); for (let x = 0; x <= VW + 30; x += 30) c.lineTo(x, GY - 6 + Math.sin(x / 90) * 4); c.lineTo(VW, VH); c.lineTo(0, VH); c.closePath(); c.fill();
  c.fillStyle = '#d4ebf8'; c.fillRect(0, GY + 26, VW, VH);
  bg = b;
}
function pine(c, x, y, s, col, snow) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#4a3328'; c.fillRect(-4, -6, 8, 10);
  for (let i = 0; i < 3; i++) { const yy = -10 - i * 16, w = 26 - i * 6; c.fillStyle = col; c.beginPath(); c.moveTo(-w, yy); c.lineTo(0, yy - 26); c.lineTo(w, yy); c.closePath(); c.fill(); c.fillStyle = snow; c.beginPath(); c.moveTo(-w * 0.45, yy - 14); c.lineTo(0, yy - 26); c.lineTo(w * 0.45, yy - 14); c.quadraticCurveTo(0, yy - 10, -w * 0.45, yy - 14); c.fill(); }
  c.restore();
}

const KINDS = {
  gift: { pts: 1, draw: (c, it) => { c.scale(1.25, 1.25); gift(c, 42, 38, it.col, it.dots); } },
  cane: { pts: 1, draw: c => { c.scale(1.55, 1.55); candyCane(c); } },
  cookie: { pts: 1, draw: c => { c.scale(1.5, 1.5); gingerbread(c); } },
  star: { pts: 3, draw: (c, it) => { c.rotate(Math.sin(it.age * 3) * 0.2); starShape(c, 26, '#ffd23f', '#e0a020', 'rgba(255,240,160,.85)'); } },
  coal: { pts: 0, draw: c => { c.scale(1.45, 1.45); coal(c); } },
  heart: { pts: 0, draw: c => { c.scale(1.4, 1.4); heartOrn(c); } }
};
function spawn() {
  const coalW = Math.min(0.17 + t * 0.0022, 0.34);
  const r = Math.random(); let kind;
  if (hearts < 3 && Math.random() < 0.035) kind = 'heart';
  else if (r < coalW) kind = 'coal';
  else if (r < coalW + 0.06) kind = 'star';
  else kind = pick(['gift', 'gift', 'gift', 'cane', 'cookie']);
  const v = Math.min(150 + t * 4.2, 430) * rand(0.88, 1.12);
  items.push({ kind, x: rand(50, VW - 50), y: -40, py: -40, vy: v, rot: rand(-0.3, 0.3), spin: rand(-1, 1), age: 0, sway: rand(0, 6), col: pick(Object.keys(GIFTS)), dots: Math.random() < 0.3 });
}
function burst(x, y, cols, n, big) {
  for (let i = 0; i < n; i++) { const a = rand(0, TAU), s = rand(80, big ? 360 : 220); fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: rand(0.5, 0.9), age: 0, col: pick(cols), r: rand(3, 6), star: Math.random() < 0.4 }); }
}
function popText(x, y, txt, col) { fx.push({ x, y, txt, col, age: 0, life: 0.9, vy: -70 }); }
function updateHUD() {
  $('score').textContent = score;
  $('hearts').innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 32 30" class="${i < hearts ? '' : 'gone'}"><path d="M16 28C6 20 1 14 1 8.5 1 4.4 4.3 1.5 8 1.5c3.2 0 5.6 1.8 8 4.6 2.4-2.8 4.8-4.6 8-4.6 3.7 0 7 2.9 7 7 0 5.5-5 11.5-15 19.5z" fill="#ff5f7e" stroke="#c43c5a" stroke-width="2"/></svg>`).join('');
}
function show(id) { const keep = (id === 'album' || id === 'photo') ? 'tree' : ''; for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === id || s.id === keep); }
function startGame() {
  audio(); SFX.tap();
  items = []; fx = []; score = 0; hearts = 3; t = 0; spawnT = 0.6; nextMilestone = 0; banner = null; hog.ouch = 0;
  hog.x = hog.tx = VW / 2; state = 'play';
  document.body.classList.add('playing'); document.body.classList.remove('treeing');
  show(''); updateHUD();
}
function pauseGame() { if (state !== 'play') return; state = 'pause'; show('pause'); }
function resumeGame() { if (state !== 'pause') return; state = 'play'; show(''); last = 0; }
function endGame() {
  state = 'over'; items = []; document.body.classList.remove('playing');
  const before = save.total;
  save.total += score; const best = score > save.best; if (best) save.best = score; persist();
  $('oScore').textContent = score; $('oBest').textContent = save.best; $('oTotal').textContent = save.total;
  $('newBest').innerHTML = best && score > 0 ? '<span class="badge">New best!</span>' : '';
  const fresh = ITEMS.filter(it => it.need > before && it.need <= save.total);
  const u = $('unlocked');
  if (fresh.length) {
    u.innerHTML = `<p>New for the tree!</p><div class="list">${fresh.map(it => `<div class="new"><canvas width="128" height="128" data-item="${it.id}"></canvas>${it.name}</div>`).join('')}</div>`;
    u.querySelectorAll('canvas').forEach(cn => paintItem(cn, BYID[cn.dataset.item]));
    setTimeout(SFX.yay, 500);
  } else {
    const nx = nextUnlock();
    u.innerHTML = nx ? `<p style="color:var(--ink);font-weight:600">${nx.need - save.total} more to unlock the ${nx.name}</p>` : '';
  }
  show('over'); menuInfo();
}
function nextUnlock() { return ITEMS.filter(it => !unlocked(it)).sort((a, b) => a.need - b.need)[0]; }
function menuInfo() {
  const nx = nextUnlock(), el = $('menuInfo');
  el.innerHTML = save.total
    ? `<canvas class="ico" data-ico="present" width="64" height="64"></canvas>${save.total} presents caught` + (nx ? ` · Next for the tree: <canvas class="ico" width="64" height="64" data-item="${nx.id}"></canvas>${nx.name} at ${nx.need}` : ' · Everything is unlocked!')
    : 'Catch presents to unlock decorations for Hedgie\'s tree!';
  paintIcons(el);
}
function toMenu() { state = 'menu'; document.body.classList.remove('playing', 'treeing'); items = []; hog.tx = VW / 2; show('menu'); menuInfo(); }

let last = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
  if (state === 'tree') { drawTreeFrame(now / 1000); return; }
  if (!W) return;
  if (state === 'play' || state === 'ending') step(dt);
  else { hog.x += (hog.tx - hog.x) * Math.min(1, dt * 4); }
  for (const f of flakes) { f.y += f.v * dt; f.w += dt; f.x += Math.sin(f.w) * 10 * dt; if (f.y > VH) { f.y = -5; f.x = Math.random() * VW; } }
  for (const p of fx) { p.age += dt; if (p.txt) p.y += p.vy * dt; else { p.vy += 500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } }
  fx = fx.filter(p => p.age < p.life);
  hog.blink -= dt; if (hog.blink < -3) hog.blink = 0.15;
  draw(now / 1000, dt);
}
function step(dt) {
  t += dt;
  if (state === 'play') {
    spawnT -= dt;
    if (spawnT <= 0) { spawn(); spawnT = Math.max(0.42, 1.05 - t * 0.009) * rand(0.8, 1.2); }
  }
  // the hedgehog slides towards the finger
  const d = hog.tx - hog.x, maxV = 1500;
  hog.vx = clamp(d * 12, -maxV, maxV); hog.x = clamp(hog.x + hog.vx * dt, 60, VW - 60);
  hog.ouch = Math.max(0, hog.ouch - dt); hog.hop = Math.max(0, hog.hop - dt);
  shake = Math.max(0, shake - dt);
  if (banner) { banner.age += dt; if (banner.age > 1.8) banner = null; }
  for (const it of items) {
    it.age += dt; it.py = it.y; it.y += it.vy * dt; it.x += Math.sin(it.age * 2 + it.sway) * 18 * dt; it.rot += it.spin * dt;
    if (!it.done && state === 'play' && it.py < RIM && it.y >= RIM && Math.abs(it.x - hog.x) < 46 + R * 0.55) catchIt(it);
    if (!it.done && it.y > GY - 4) { it.done = true; if (it.kind !== 'coal') burst(it.x, GY, ['#ffffff', '#dff3ff'], 6); }
  }
  items = items.filter(it => !it.done);
}
function catchIt(it) {
  it.done = true;
  if (it.kind === 'coal') {
    hearts--; hog.ouch = 0.9; shake = 0.35; SFX.coal(); burst(it.x, RIM, ['#2a2730', '#4a4655', '#6b6678'], 14); updateHUD();
    if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {}
    if (hearts <= 0) { state = 'ending'; items.forEach(i => i.done = i.done || i.kind === 'coal'); SFX.over(); setTimeout(endGame, 1100); }
    return;
  }
  if (it.kind === 'heart') { hearts = Math.min(3, hearts + 1); SFX.heart(); burst(it.x, RIM, ['#ff5f7e', '#ffb3c0', '#fff'], 14); popText(it.x, RIM - 40, '+♥', '#ff5f7e'); updateHUD(); hog.hop = 0.3; return; }
  const pts = KINDS[it.kind].pts; score += pts; hog.hop = 0.3;
  if (it.kind === 'star') { SFX.star(); burst(it.x, RIM, ['#ffd23f', '#fff3b0', '#ffffff'], 20, true); } else { SFX.catch(); burst(it.x, RIM, ['#ffd23f', '#ffffff', '#ff8a96', '#7fe0a0'], 9); }
  popText(it.x, RIM - 46, '+' + pts, it.kind === 'star' ? '#ffd23f' : '#ffffff');
  updateHUD();
  if (score >= MILESTONES[nextMilestone]) { banner = { txt: pick(['Ho ho ho!', 'Wow!', 'Super catching!', 'Jingle jingle!']) + ' ' + MILESTONES[nextMilestone] + ' presents!', age: 0 }; nextMilestone++; burst(VW / 2, 150, ['#ffd23f', '#e8394f', '#2f9a5e', '#fff'], 40, true); SFX.yay(); }
}
function draw(time) {
  const c = cx;
  if (!bg) paintBg();
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0);
  c.setTransform(DPR * S, 0, 0, DPR * S, 0, 0);
  if (shake) c.translate(Math.sin(time * 70) * 6 * shake, 0);
  // falling snow
  c.fillStyle = '#fff';
  for (const f of flakes) { if (f.x > VW) continue; c.globalAlpha = 0.6; c.beginPath(); c.arc(f.x, f.y, f.r, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  // hedgehog
  const lean = clamp(hog.vx / 2500, -0.12, 0.12), hop = hog.hop ? Math.sin((0.3 - hog.hop) / 0.3 * Math.PI) * 10 : 0;
  c.fillStyle = 'rgba(30,60,100,.18)'; c.beginPath(); c.ellipse(hog.x, GY + 2, 62, 9, 0, 0, TAU); c.fill();
  c.save(); c.translate(hog.x, GY - hop); c.rotate(lean);
  if (state === 'menu' || state === 'over') c.translate(0, -Math.abs(Math.sin(time * 2.2)) * 5);
  drawHog(c, hog.ouch ? HOG.ouch : HOG.happy, 0, 0, HOGK); c.restore();
  // falling things
  for (const it of items) { c.save(); c.translate(it.x, it.y); c.rotate(it.kind === 'star' ? 0 : it.rot); KINDS[it.kind].draw(c, it); c.restore(); }
  // sparkles and +1s
  for (const p of fx) {
    const a = 1 - p.age / p.life; c.globalAlpha = Math.max(0, a);
    if (p.txt) { c.font = '700 34px Fredoka, sans-serif'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = 'rgba(40,10,20,.5)'; c.strokeText(p.txt, p.x, p.y); c.fillStyle = p.col; c.fillText(p.txt, p.x, p.y); }
    else if (p.star) { c.fillStyle = p.col; starPath(c, p.x, p.y, p.r * 1.6, 4, 0.4); c.fill(); }
    else { c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); }
  }
  c.globalAlpha = 1;
  if (banner) {
    const a = banner.age < 0.2 ? banner.age / 0.2 : banner.age > 1.5 ? (1.8 - banner.age) / 0.3 : 1, s = 0.8 + 0.2 * Math.min(1, banner.age / 0.2);
    c.save(); c.globalAlpha = a; c.translate(VW / 2, 150); c.scale(s, s);
    c.font = '700 44px Fredoka, sans-serif'; const w = c.measureText(banner.txt).width + 60;
    c.fillStyle = '#fff8ef'; rr(c, -w / 2, -38, w, 68, 34); c.fill();
    c.fillStyle = '#e8394f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(banner.txt, 0, -3); c.restore();
  }
}

// finger, mouse and keyboard
function pointTo(e) { if (state !== 'play') return; hog.tx = clamp(e.clientX / S, 60, VW - 60); }
cv.addEventListener('pointerdown', e => { audio(); pointTo(e); });
cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons || e.pressure > 0) pointTo(e); });
addEventListener('keydown', e => {
  if (state !== 'play') return;
  if (e.code === 'ArrowLeft') hog.tx = clamp(hog.x - 140, 60, VW - 60);
  if (e.code === 'ArrowRight') hog.tx = clamp(hog.x + 140, 60, VW - 60);
  if (e.code === 'Space' || e.code === 'Escape') pauseGame();
});
$('playBtn').addEventListener('click', startGame);
$('againBtn').addEventListener('click', startGame);
quickTap($('pauseBtn'), () => { SFX.tap(); pauseGame(); });
$('resumeBtn').addEventListener('click', () => { SFX.tap(); resumeGame(); });
$('quitBtn').addEventListener('click', () => { SFX.tap(); state = 'ending'; endGame(); });
$('overMenuBtn').addEventListener('click', () => { SFX.tap(); toMenu(); });
$('treeBtn').addEventListener('click', openTree);
$('overTreeBtn').addEventListener('click', openTree);
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('touchmove', e => { if (!e.target.closest('.items, .agrid, .card')) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { pauseGame(); if (AC) AC.suspend(); } else if (AC) AC.resume(); });
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 300));
document.addEventListener('touchstart', () => {}, { passive: true });

// ---------- the tree ----------
// The tree scene is drawn in its own 600 x 540 space, fitted into the middle of the screen.
const SW = 600, SH = 540, TX = 300;
const TIERS = [{ ay: 230, by: 425, hw: 185 }, { ay: 140, by: 312, hw: 140 }, { ay: 66, by: 204, hw: 92 }];
const GROUND = 440, GIFTY = [458, 508], GIFTX = [46, 470], HOGSPOT = { x: 530, y: 520, k: 0.62 };
const tcv = $('tcv'), tc = tcv.getContext('2d');
let treeStill = null, fitL = 0, fitR = 0, tW = 0, tH = 0, tS = 1, tOX = 0, tOY = 0, tDPR = 1, treeSnow = [], tab = 'orn', hist = [], hogHop = 0, tLast = 0;
// Snow on the tree screen falls over the whole screen, from its very top (x is a share of the width, y is in pixels).
for (let i = 0; i < 80; i++) treeSnow.push({ x: Math.random(), y: Math.random() * 900, r: rand(1, 2.6), v: rand(14, 36), w: rand(0, 6) });
// On a tall screen the tree grows taller to fill it (TV = how much taller), keeping the topper clear of the top edge.
// Decorations are saved in the normal-height tree's space; Y() moves a height from there onto the taller tree, Yi() back.
const BASE = 425, TOPR = 40;
let TV = 1;
const Y = y => y >= BASE ? y : BASE - (BASE - y) * TV, Yi = y => y >= BASE ? y : BASE - (BASE - y) / TV;
function halfWidthAt(y) { let w = -1; for (const T of TIERS) if (y >= T.ay && y <= T.by) w = Math.max(w, T.hw * (y - T.ay) / (T.by - T.ay)); return w; }
function inTree(x, y, m) { const w = halfWidthAt(y); return w > 0 && Math.abs(x - TX) <= w - (m || 0); }
function clampToTree(x, y) {
  y = clamp(y, 96, 412);
  let w = halfWidthAt(y); if (w < 20) { y = 110; w = halfWidthAt(y); }
  return [clamp(x, TX - w + 12, TX + w - 12), y];
}
function distToTree(x, y) { const [cx2, cy2] = clampToTree(x, y); return Math.hypot(x - cx2, y - cy2); }
function sizeTree() {
  if (!tcv.isConnected) return;
  const r = tcv.getBoundingClientRect(); if (!r.width || !r.height) return;
  tDPR = Math.min(2, window.devicePixelRatio || 1); tW = r.width; tH = r.height;
  tcv.width = Math.round(tW * tDPR); tcv.height = Math.round(tH * tDPR);
  const tr = document.querySelector('.tray').getBoundingClientRect(), sd = document.querySelector('.side').getBoundingClientRect();
  fitL = tr.right - r.left + 6; fitR = sd.left - r.left - 6;
  const aw = Math.max(100, fitR - fitL);
  tS = Math.min(aw / SW, tH / SH); tOX = fitL + (aw - SW * tS) / 2; tOY = (tH - SH * tS);
  // the biggest topper (with its glow) reaches TOPR above its centre; leave 10 screen pixels above it
  const top = -tOY / tS, gap = 10 / tS, tc0 = TIERS[2].ay - 8;
  TV = clamp((BASE - TOPR - gap - top) / (BASE - tc0), 0.85, 2.4);
  treeStill = null;
  const h = $('hint'); h.style.left = fitL + 'px'; h.style.right = (tW - fitR) + 'px';
}
if (window.ResizeObserver) new ResizeObserver(sizeTree).observe($('stage'));
function toScene(e) { const r = tcv.getBoundingClientRect(); return [(e.clientX - r.left - tOX) / tS, Yi((e.clientY - r.top - tOY) / tS)]; }
function overStage(e) { const r = tcv.getBoundingClientRect(); return e.clientX >= r.left + fitL && e.clientX <= r.left + fitR && e.clientY >= r.top && e.clientY <= r.bottom; }

function tierPath(c, T) {
  const ay = Y(T.ay), by = Y(T.by), mid = (ay + by) / 2, n = Math.max(4, Math.round(T.hw / 34));
  c.beginPath(); c.moveTo(TX, ay);
  c.quadraticCurveTo(TX - T.hw * 0.42, mid, TX - T.hw, by);
  for (let i = 0; i < n; i++) { const x0 = TX - T.hw + (2 * T.hw) * i / n, x1 = TX - T.hw + (2 * T.hw) * (i + 1) / n; c.quadraticCurveTo((x0 + x1) / 2, by + 14, x1, by); }
  c.quadraticCurveTo(TX + T.hw * 0.42, mid, TX, ay); c.closePath();
}
function drawTree(c) {
  c.fillStyle = '#6b4226'; rr(c, TX - 22, 400, 44, 50, 6); c.fill(); c.fillStyle = '#835233'; c.fillRect(TX - 10, 404, 8, 44);
  TIERS.forEach((T, i) => {
    const g = c.createLinearGradient(TX - T.hw, 0, TX + T.hw, 0); g.addColorStop(0, '#1f7a4a'); g.addColorStop(0.5, '#2f9a5e'); g.addColorStop(1, '#1a6a40');
    c.fillStyle = '#165c37'; c.save(); c.translate(0, 5); tierPath(c, T); c.fill(); c.restore();
    c.fillStyle = g; tierPath(c, T); c.fill();
    // needles
    c.strokeStyle = 'rgba(120,210,150,.35)'; c.lineWidth = 2; c.lineCap = 'round';
    const q = rng(40 + i); for (let k = 0; k < 26; k++) { const y = T.ay + 20 + q() * (T.by - T.ay - 24), w = T.hw * (y - T.ay) / (T.by - T.ay) - 8, x = TX + (q() * 2 - 1) * w, yy = Y(y); c.beginPath(); c.moveTo(x, yy); c.lineTo(x + (x < TX ? -7 : 7), yy + 6); c.stroke(); }
    // snow along the bottom edge
    c.fillStyle = '#f4fbff'; const n = Math.max(4, Math.round(T.hw / 34));
    for (let k = 0; k < n; k++) { const x0 = TX - T.hw + (2 * T.hw) * k / n, x1 = TX - T.hw + (2 * T.hw) * (k + 1) / n; c.beginPath(); c.ellipse((x0 + x1) / 2, Y(T.by) + 3, (x1 - x0) / 2.8, 3.6, 0, 0, TAU); c.fill(); }
  });
  const ta = Y(TIERS[2].ay);
  c.fillStyle = '#f4fbff'; c.beginPath(); c.moveTo(TX - 14, ta + 26); c.quadraticCurveTo(TX, ta - 4, TX + 14, ta + 26); c.quadraticCurveTo(TX, ta + 20, TX - 14, ta + 26); c.fill();
}
// rows of lights and garland swags follow the tiers
const ROWS = []; TIERS.slice().reverse().forEach(T => { for (const f of [0.5, 0.92]) ROWS.push({ y: T.ay + f * (T.by - T.ay), w: T.hw * f }); });
const BULBS = []; ROWS.forEach((r, ri) => { const n = Math.max(3, Math.round(r.w * 2 / 30)); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = TX - r.w + 2 * r.w * u; BULBS.push({ x, y: r.y + 16 * 4 * u * (1 - u) - 6, i: BULBS.length, row: ri, u }); } });
const GLOWS = {};
function glowSprite(col) {
  if (!GLOWS[col]) { const g = document.createElement('canvas'); g.width = g.height = 52; const x = g.getContext('2d'), gr = x.createRadialGradient(26, 26, 2, 26, 26, 26); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 52, 52); GLOWS[col] = g; }
  return GLOWS[col];
}
function bulb(c, x, y, col, on) {
  if (on > 0.4) { c.globalAlpha = 0.55 * on; c.drawImage(glowSprite(col), x - 13, y - 13, 26, 26); c.globalAlpha = 1; }
  c.fillStyle = '#2a4a32'; c.fillRect(x - 2, y - 7, 4, 4);
  c.fillStyle = col; c.globalAlpha = 0.55 + 0.45 * on; c.beginPath(); c.ellipse(x, y, 4, 5.5, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(x - 1.3, y - 1.8, 1.3, 0, TAU); c.fill();
}
function drawLights(c, it, time) {
  if (!it || it.none) return;
  c.strokeStyle = '#1f4a2c'; c.lineWidth = 1.6;
  ROWS.forEach(r => { const y = Y(r.y); c.beginPath(); c.moveTo(TX - r.w, y - 6); c.quadraticCurveTo(TX, y + 26 - 6, TX + r.w, y - 6); c.stroke(); });
  for (const b of BULBS) {
    const ph = time == null ? 1 : 0.6 + 0.4 * Math.sin(time * 3 + b.i * 1.7);
    const col = it.rainbow && time != null ? it.cols[(b.i + Math.floor(time * 2)) % it.cols.length] : it.cols[b.i % it.cols.length];
    bulb(c, b.x, Y(b.y), col, ph);
  }
}
function swag(c, it, x0, y0, x1, y1, sag, time) {
  const pt = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)];
  if (it.id === 'r2' || it.id === 'r3') {
    const n = Math.round(Math.hypot(x1 - x0, sag) / 7);
    for (let i = 0; i <= n; i++) { const [x, y] = pt(i / n), pop = it.id === 'r3' && i % 4 !== 3;
      c.fillStyle = it.id === 'r3' ? (pop ? '#fffbea' : '#e8394f') : it.cols[i % 2];
      c.beginPath(); c.arc(x, y, pop ? 3.8 : 3.4, 0, TAU); c.fill();
      if (pop) { c.strokeStyle = '#e8dcc0'; c.lineWidth = 0.8; c.stroke(); } }
    return;
  }
  // tinsel: a fluffy shiny rope
  c.lineCap = 'round';
  for (let k = 0; k < 3; k++) { c.strokeStyle = it.cols[k]; c.lineWidth = 7 - k * 2; c.setLineDash(k ? [2, 3 + k] : []); c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, y0 + sag * 2, x1, y1); c.stroke(); }
  c.setLineDash([]);
  const n = Math.round(Math.abs(x1 - x0) / 14);
  for (let i = 0; i <= n; i++) { const [x, y] = pt(i / n); const tw = time == null ? 0.6 : 0.5 + 0.5 * Math.sin(time * 4 + i); c.fillStyle = 'rgba(255,255,255,' + (0.5 * tw).toFixed(2) + ')'; starPath(c, x, y, 2.6, 4, 0.4); c.fill(); }
}
function drawGarland(c, it, time) {
  if (!it || it.none) return;
  TIERS.forEach(T => { const f = 0.7, y = Y(T.ay + f * (T.by - T.ay)), w = T.hw * f; swag(c, it, TX - w, y - 10, TX + w, y - 10, 20, time); });
}
function drawItemAt(c, it, x, y, time, k) { c.save(); c.translate(x, y); if (k) c.scale(k, k); it.draw(c, time); c.restore(); }
function sceneBg(c, w, h) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a1440'); g.addColorStop(0.5, '#16306e'); g.addColorStop(0.85, '#3f86c4'); g.addColorStop(1, '#a9def5');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}
// Draws the whole tree picture. time = null draws it still (for saved pictures).
function drawStill(c) {
  const q = rng(3); c.fillStyle = '#fff';
  for (let i = 0; i < 160; i++) { c.globalAlpha = 0.25 + q() * 0.5; c.beginPath(); c.arc(q() * SW * 2 - SW / 2, q() * 900 - 600, 0.6 + q() * 1.3, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  // snowy ground
  c.fillStyle = '#eef8ff'; c.beginPath(); c.moveTo(-3000, GROUND + 10); c.lineTo(-200, GROUND + 4); c.quadraticCurveTo(TX, GROUND - 26, SW + 200, GROUND + 4); c.lineTo(SW + 3000, GROUND + 10); c.lineTo(SW + 3000, SH + 400); c.lineTo(-3000, SH + 400); c.closePath(); c.fill();
  c.fillStyle = 'rgba(120,170,210,.25)'; c.beginPath(); c.ellipse(TX, 452, 200, 16, 0, 0, TAU); c.fill();
  drawTree(c);
}
function drawScene(c, st, time, opts) {
  opts = opts || {};
  if (!opts.still) drawStill(c);
  drawGarland(c, BYID[st.garland], time);
  drawLights(c, BYID[st.lights], time);
  const decos = st.decos.filter(d => BYID[d.id]);
  for (const d of decos) if (BYID[d.id].cat === 'orn' && d !== opts.lift) drawItemAt(c, BYID[d.id], d.x, Y(d.y), time);
  const top = BYID[st.topper]; if (top && !top.none) { c.save(); c.translate(TX, Y(TIERS[2].ay - 8)); if (time != null) c.rotate(Math.sin(time * 1.5) * 0.04); top.draw(c, time || 0); c.restore(); }
  const hk = HOGSPOT.k, hop = hogHop > 0 ? Math.sin((0.5 - hogHop) / 0.5 * Math.PI) * 18 : 0;
  if (!opts.noHog) {
    c.fillStyle = 'rgba(60,100,140,.18)'; c.beginPath(); c.ellipse(HOGSPOT.x, HOGSPOT.y + 2, 44, 7, 0, 0, TAU); c.fill();
    drawHog(c, HOG.wave, HOGSPOT.x, HOGSPOT.y - hop, hk);
  }
  decos.filter(d => BYID[d.id].cat === 'gift' && d !== opts.lift).sort((a, b) => a.y - b.y).forEach(d => drawItemAt(c, BYID[d.id], d.x, Y(d.y), time));
  if (opts.lift) drawItemAt(c, BYID[opts.lift.id], opts.lift.x, Y(opts.lift.y), time, 1.15);
}
function drawTreeFrame(time) {
  if (!tW) sizeTree(); if (!tW) return;
  const dt = tLast ? Math.min(0.05, time - tLast) : 0; tLast = time;
  hogHop = Math.max(0, hogHop - dt);
  for (const f of treeSnow) { f.y += f.v * dt; f.w += dt; f.x += Math.sin(f.w) * 6 * dt / tW; if (f.y > tH + 4) { f.y = -4; f.x = Math.random(); } }
  const c = tc; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, tcv.width, tcv.height);
  if (!treeStill || treeStill.width !== tcv.width || treeStill.height !== tcv.height) {
    treeStill = document.createElement('canvas'); treeStill.width = tcv.width; treeStill.height = tcv.height;
    const s2 = treeStill.getContext('2d'); s2.setTransform(tDPR * tS, 0, 0, tDPR * tS, tDPR * tOX, tDPR * tOY); drawStill(s2);
  }
  c.drawImage(treeStill, 0, 0);
  c.setTransform(tDPR * tS, 0, 0, tDPR * tS, tDPR * tOX, tDPR * tOY);
  drawScene(c, save.tree, time, { lift: moving && moving.d, still: true });
  for (const p of puffs) { p.age += dt; const a = 1 - p.age / 0.5; if (a <= 0) continue; c.globalAlpha = a; c.fillStyle = p.col; c.beginPath(); c.arc(p.x + p.vx * p.age, Y(p.y) + p.vy * p.age, p.r * (1 + p.age), 0, TAU); c.fill(); }
  c.globalAlpha = 1; puffs = puffs.filter(p => p.age < 0.5);
  c.setTransform(tDPR, 0, 0, tDPR, 0, 0); c.fillStyle = '#fff'; c.globalAlpha = 0.7;
  for (const f of treeSnow) { c.beginPath(); c.arc(f.x * tW, f.y, f.r, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
}
let puffs = [];
function puff(x, y, cols) { for (let i = 0; i < 12; i++) { const a = rand(0, TAU), s = rand(30, 120); puffs.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rand(2, 5), age: 0, col: pick(cols || ['#ffd23f', '#ffffff', '#ff8a96']) }); } }

// tray of things to add
const TABS = [{ id: 'orn', label: 'Ornaments' }, { id: 'gift', label: 'Presents' }, { id: 'lights', label: 'Lights' }, { id: 'garland', label: 'Garland' }, { id: 'topper', label: 'Toppers' }];
function paintItem(cn, it) {
  paintIcon(cn, c => {
    if (it.none) { c.strokeStyle = '#c9b8b0'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.moveTo(-13, 13); c.lineTo(13, -13); c.stroke(); return; }
    if (it.cat === 'lights') return drawLightsIcon(c, it, 0);
    if (it.cat === 'garland') return drawGarlandIcon(c, it);
    if (it.cat === 'topper') { c.scale(0.85, 0.85); return it.draw(c, 0); }
    if (it.cat === 'gift') { c.scale(0.9, 0.9); return it.draw(c); }
    c.scale(1.45, 1.45); it.draw(c);
  });
}
function paintIcons(root) {
  root.querySelectorAll('canvas[data-ico]').forEach(cn => paintIcon(cn, ICONS[cn.dataset.ico]));
  root.querySelectorAll('canvas[data-item]').forEach(cn => paintItem(cn, BYID[cn.dataset.item]));
}
function renderTabs() {
  $('tabs').innerHTML = TABS.map(tb => `<button class="tab${tb.id === tab ? ' on' : ''}" data-tab="${tb.id}"><canvas width="68" height="68" data-ico="${tb.id}"></canvas>${tb.label}</button>`).join('');
  paintIcons($('tabs'));
}
function renderItems() {
  const list = (NONE[tab] ? [NONE[tab]] : []).concat(ITEMS.filter(i => i.cat === tab));
  $('items').innerHTML = list.map(it => {
    const lock = !unlocked(it), on = NONE[tab] && save.tree[tab] === it.id;
    return `<button class="item${lock ? ' locked' : ''}${on ? ' on' : ''}" data-id="${it.id}" aria-label="${it.name}${lock ? ', locked' : ''}"><canvas width="128" height="128" data-item="${it.id}"></canvas><span>${it.name}</span>${lock ? `<b class="lock"><canvas width="32" height="32" data-ico="present"></canvas>${it.need}</b>` : ''}</button>`;
  }).join('');
  paintIcons($('items'));
}
$('tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; SFX.tap(); tab = b.dataset.tab; renderTabs(); renderItems(); $('items').scrollTop = 0; });

function remember() { hist.push(JSON.stringify(save.tree)); if (hist.length > 50) hist.shift(); $('tUndo').disabled = false; }
function changed() { persist(); hideHint(); }
function hideHint() { $('hint').classList.add('gone'); }
function freeSpot(cat) {
  let best = null, bestD = -1;
  for (let i = 0; i < 40; i++) {
    let x, y;
    if (cat === 'gift') { x = rand(GIFTX[0], GIFTX[1]); y = rand(GIFTY[0] + 6, GIFTY[1] - 4); }
    else { y = rand(100, 405); const w = halfWidthAt(y) - 16; if (w < 8) continue; x = TX + rand(-w, w); }
    let d = 1e9; for (const o of save.tree.decos) if (BYID[o.id] && BYID[o.id].cat === cat) d = Math.min(d, Math.hypot(o.x - x, o.y - y));
    if (d > bestD) { bestD = d; best = [x, y]; }
  }
  return best;
}
function place(id, x, y) {
  const it = BYID[id]; remember();
  if (it.cat === 'gift') { x = clamp(x, GIFTX[0], GIFTX[1]); y = clamp(y, GIFTY[0], GIFTY[1]); }
  else [x, y] = clampToTree(x, y);
  save.tree.decos.push({ id, x: Math.round(x), y: Math.round(y) });
  if (save.tree.decos.length > 120) save.tree.decos.shift();
  SFX.place(); puff(x, y); changed();
}
function pickOne(it) {
  remember(); save.tree[it.cat] = it.id; changed(); renderItems();
  if (it.none) SFX.poof(); else { SFX.yay(); if (it.cat === 'topper') { puff(TX, TIERS[2].ay - 8); puff(TX, TIERS[2].ay - 8); } else puff(TX, 260); }
}
function lockedMsg(it) { const n = it.need - save.total; toast(`Catch ${n} more present${n === 1 ? '' : 's'} to unlock the ${it.name}!`); SFX.tap(); }

// dragging from the tray: tap to add it anywhere, or drag it to the exact spot
const ghost = $('drag'), gcv = ghost.querySelector('canvas');
let tray = null;
$('items').addEventListener('pointerdown', e => {
  skipClick = false;
  const b = e.target.closest('.item'); if (!b) return; audio();
  tray = { b, it: BYID[b.dataset.id], x: e.clientX, y: e.clientY, id: e.pointerId, drag: false };
});
$('items').addEventListener('pointermove', e => {
  if (!tray || e.pointerId !== tray.id) return;
  const dx = e.clientX - tray.x, dy = e.clientY - tray.y;
  if (!tray.drag && Math.hypot(dx, dy) > 12 && Math.abs(dx) > Math.abs(dy) * 0.8 && unlocked(tray.it) && (tray.it.cat === 'orn' || tray.it.cat === 'gift')) {
    tray.drag = true; try { tray.b.setPointerCapture(e.pointerId); } catch (er) {}
    paintIcon(gcv, c => { c.scale(1.6, 1.6); tray.it.draw(c, 0); }); ghost.classList.add('on'); hideHint();
  }
  if (tray.drag) { ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; e.preventDefault(); }
});
let skipClick = false;
function trayEnd(e, cancelled) {
  if (!tray || e.pointerId !== tray.id) return;
  const tr = tray; tray = null; ghost.classList.remove('on');
  if (tr.drag) {
    skipClick = true; // the click that iOS sends at the end of a drag is not a tap
    if (!cancelled && overStage(e)) {
      const [x, y] = toScene(e);
      if (tr.it.cat === 'orn' && distToTree(x, y) > 70) { SFX.poof(); toast('Put it on the tree!'); return; }
      place(tr.it.id, x, y);
    }
  }
}
// A plain tap: iOS always delivers it as a click, even if the finger wobbled a little.
$('items').addEventListener('click', e => {
  const b = e.target.closest('.item'); if (!b || skipClick) return;
  audio(); const it = BYID[b.dataset.id];
  if (!unlocked(it)) return lockedMsg(it);
  if (it.cat === 'orn' || it.cat === 'gift') { const s = freeSpot(it.cat); if (s) place(it.id, s[0], s[1]); }
  else pickOne(it);
});
$('items').addEventListener('pointerup', e => trayEnd(e, false));
$('items').addEventListener('pointercancel', e => trayEnd(e, true));

// moving things already on the tree; drag them off the tree to take them away
let moving = null;
tcv.addEventListener('pointerdown', e => {
  audio(); const [x, y] = toScene(e);
  for (let i = save.tree.decos.length - 1; i >= 0; i--) {
    const d = save.tree.decos[i], it = BYID[d.id]; if (!it) continue;
    const hit = it.cat === 'gift' ? Math.abs(x - d.x) < 34 && Math.abs(y - d.y) < 32 : Math.hypot(x - d.x, Y(y) - Y(d.y)) < 24;
    if (hit) { const before = JSON.stringify(save.tree); save.tree.decos.splice(i, 1); save.tree.decos.push(d); moving = { d, ox: d.x - x, oy: d.y - y, before, moved: false, id: e.pointerId }; try { tcv.setPointerCapture(e.pointerId); } catch (er) {} SFX.tap(); hideHint(); return; }
  }
  if (Math.hypot(x - HOGSPOT.x, y - (HOGSPOT.y - 50)) < 50) { hogHop = 0.5; SFX.star(); puff(HOGSPOT.x, HOGSPOT.y - 90, ['#ffd23f', '#ffffff', '#e8394f']); }
});
tcv.addEventListener('pointermove', e => {
  if (!moving || e.pointerId !== moving.id) return;
  const [x, y] = toScene(e); moving.d.x = x + moving.ox; moving.d.y = y + moving.oy; moving.moved = true;
});
function moveEnd(e) {
  if (!moving || e.pointerId !== moving.id) return;
  const m = moving, d = m.d, it = BYID[d.id]; moving = null;
  if (!m.moved) return;
  hist.push(m.before); if (hist.length > 50) hist.shift(); $('tUndo').disabled = false;
  const off = !overStage(e) || d.x < -10 || d.x > SW + 10 || d.y < -10 || d.y > SH + 10;
  if (off || (it.cat === 'orn' && distToTree(d.x, d.y) > 70) || (it.cat === 'gift' && d.y < 330)) {
    save.tree.decos.splice(save.tree.decos.indexOf(d), 1); SFX.poof(); puff(clamp(d.x, 0, SW), clamp(d.y, 0, SH), ['#ffffff', '#dff3ff']);
  } else {
    if (it.cat === 'gift') { d.x = clamp(d.x, GIFTX[0], GIFTX[1]); d.y = clamp(d.y, GIFTY[0], GIFTY[1]); } else [d.x, d.y] = clampToTree(d.x, d.y);
    d.x = Math.round(d.x); d.y = Math.round(d.y); SFX.place();
  }
  changed();
}
tcv.addEventListener('pointerup', moveEnd);
tcv.addEventListener('pointercancel', moveEnd);

function openTree() {
  audio(); SFX.tap(); state = 'tree';
  document.body.classList.remove('playing'); document.body.classList.add('treeing');
  show('tree'); hist = []; $('tUndo').disabled = true; $('hint').classList.toggle('gone', save.tree.decos.length > 2);
  renderTabs(); renderItems(); tW = 0; requestAnimationFrame(sizeTree);
}
$('tBack').addEventListener('click', () => { SFX.tap(); toMenu(); });
$('tUndo').addEventListener('click', () => { if (!hist.length) return; save.tree = JSON.parse(hist.pop()); persist(); renderItems(); SFX.poof(); $('tUndo').disabled = !hist.length; });
// New tree takes two taps, like Start fresh in the beauty rooms: the first changes the label to "Tap again".
const clearBtn = $('tClear'), clearLabel = clearBtn.querySelector('span');
let clearT = 0;
function resetClear() { clearBtn.dataset.ok = ''; clearLabel.textContent = 'New tree'; clearBtn.classList.remove('armed'); }
clearBtn.addEventListener('click', () => {
  clearTimeout(clearT);
  if (!clearBtn.dataset.ok) { clearBtn.dataset.ok = '1'; clearLabel.textContent = 'Tap again'; clearBtn.classList.add('armed'); SFX.tap(); clearT = setTimeout(resetClear, 3000); return; }
  resetClear(); remember(); save.tree = NEWTREE(); persist(); renderItems(); SFX.poof(); puff(TX, 260, ['#ffffff', '#dff3ff']);
});

// pictures: save to the album, show a big copy to keep in Photos
function renderPicture(st, w) {
  const k = w / SW, cn = document.createElement('canvas'); cn.width = w; cn.height = Math.round(SH * k);
  const c = cn.getContext('2d'), tv = TV; TV = 1; sceneBg(c, cn.width, cn.height); c.scale(k, k); drawScene(c, st, null); TV = tv; return cn;
}
let photoBlob = null;
$('tSave').addEventListener('click', () => {
  const st = JSON.parse(JSON.stringify(save.tree));
  save.album.unshift({ st, t: Date.now() }); save.album = save.album.slice(0, 30); persist();
  showPhoto(st, 'Saved to My trees!'); SFX.yay();
});
function showPhoto(st, title) {
  const cn = renderPicture(st, 1200);
  $('photoTitle').textContent = title; $('photoImg').src = cn.toDataURL('image/jpeg', 0.9);
  photoBlob = null; $('shareBtn').hidden = true;
  if (navigator.canShare && cn.toBlob) cn.toBlob(b => { if (!b) return; const f = new File([b], 'christmas-tree.jpg', { type: 'image/jpeg' }); if (navigator.canShare({ files: [f] })) { photoBlob = f; $('shareBtn').hidden = false; } }, 'image/jpeg', 0.9);
  show('photo');
}
$('shareBtn').addEventListener('click', () => { if (photoBlob) navigator.share({ files: [photoBlob], title: "Hedgie's Christmas tree" }).catch(() => {}); });
$('photoDone').addEventListener('click', () => { SFX.tap(); show('tree'); });
$('tAlbum').addEventListener('click', () => { SFX.tap(); renderAlbum(); show('album'); });
$('albumDone').addEventListener('click', () => { SFX.tap(); show('tree'); });
// album thumbnails are made when the album opens and never saved
const THUMBS = new WeakMap();
let askDel = -1;
function renderAlbum() {
  const g = $('agrid');
  $('albumTip').textContent = save.album.length ? 'Tap a tree to decorate it again.' : '';
  g.innerHTML = save.album.length ? save.album.map((p, i) => `<div class="atile"><button class="pv" data-open="${i}" aria-label="Decorate this tree again"><img alt="" data-pic="${i}"></button><button class="del" data-del="${i}" aria-label="Take this tree out">×</button>${askDel === i ? `<div class="q">Take it out?<div><button class="y" data-yes="${i}">Take out</button><button data-no="1">Keep</button></div></div>` : ''}</div>`).join('')
    : '<div class="empty">No trees yet. Decorate the tree, then tap <b>Save</b> to keep it here.</div>';
  g.querySelectorAll('img[data-pic]').forEach(im => { const p = save.album[+im.dataset.pic]; if (!THUMBS.has(p)) THUMBS.set(p, renderPicture(p.st, 360).toDataURL('image/jpeg', 0.8)); im.src = THUMBS.get(p); });
}
$('agrid').addEventListener('click', e => {
  let b;
  if ((b = e.target.closest('[data-del]'))) { askDel = +b.dataset.del; SFX.tap(); return renderAlbum(); }
  if ((b = e.target.closest('[data-no]'))) { askDel = -1; SFX.tap(); return renderAlbum(); }
  if ((b = e.target.closest('[data-yes]'))) { save.album.splice(+b.dataset.yes, 1); askDel = -1; persist(); SFX.poof(); return renderAlbum(); }
  if ((b = e.target.closest('[data-open]'))) { remember(); save.tree = JSON.parse(JSON.stringify(save.album[+b.dataset.open].st)); persist(); renderItems(); SFX.yay(); show('tree'); }
});

let toastT;
function toast(msg) { const el = $('toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2200); }

// For making the home page picture (icon.png) in a browser.
window.HogArt = { drawScene, drawHog, HOG, sceneBg, gift, starShape, NEWTREE };

// ---------- start ----------
setMuteIcon(); updateHUD(); paintIcons(document); menuInfo(); resize();
requestAnimationFrame(loop);
try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('../sw.js', { scope: '../' }).catch(() => {}); } catch (e) {}
})();
