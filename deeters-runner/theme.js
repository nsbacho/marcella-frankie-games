// Theme for Run, Deeters, Run!: Deeters the fluffy stuffed unicorn, stars, the golden horseshoe,
// hats and scarves. The game itself lives in ../runner/engine.js, shared with the other runner games.
Runner.game(({ TAU, rr, star }) => {
const HATS = [
  { id: 'h0', name: 'No hat', cost: 0 }, { id: 'h1', name: 'Flower crown', cost: 15 },
  { id: 'h2', name: 'Pink bow', cost: 30 }, { id: 'h3', name: 'Butterfly clip', cost: 50 },
  { id: 'h4', name: 'Sparkle tiara', cost: 80 }, { id: 'h5', name: 'Heart glasses', cost: 150 },
  { id: 'h6', name: 'Golden crown', cost: 250 }];
const SCARVES = [
  { id: 's0', name: 'No scarf', cost: 0 }, { id: 's1', name: 'Pink scarf', cost: 10 },
  { id: 's2', name: 'Lilac stripes', cost: 35 }, { id: 's3', name: 'Mint hearts', cost: 60 },
  { id: 's4', name: 'Rainbow', cost: 120 }];

// ---------- Deeters ----------
// Drawn from the real toy: soft cream fluffy body, chunky quilted pink horn, pink inner ears,
// shaggy cream mane and tufted tail, big brown eyes with a blue glint, round chubby muzzle.
const FUR = '#fdfaf1', FUR_S = '#f1eadb', LINE = '#d9cdb4', CURL = '#e6dcc6';
const HORN = '#f2448c', HORN_D = '#c42a69', HORN_L = '#ff9cc6', EAR_IN = '#f6a3c2';
// A fluffy blob: an ellipse with little bumps all round its edge, drawn as one shape.
function blobPath(c, x, y, rx, ry, bump, n, grow) {
  c.beginPath(); c.ellipse(x, y, rx + grow, ry + grow, 0, 0, TAU);
  for (let i = 0; i < n; i++) {
    const a = i * TAU / n, bx = x + Math.cos(a) * rx, by = y + Math.sin(a) * ry, br = bump * (0.8 + 0.4 * ((i * 7) % 5) / 4) + grow;
    c.moveTo(bx + br, by); c.arc(bx, by, br, 0, TAU);
  }
}
function fluff(c, x, y, rx, ry, bump, n, col) {
  c.fillStyle = LINE; blobPath(c, x, y, rx, ry, bump, n, 1.6); c.fill();
  c.fillStyle = col || FUR; blobPath(c, x, y, rx, ry, bump, n, 0); c.fill();
}
// little loops in the fur, like the toy's curly terry cloth
function curls(c, pts) {
  c.strokeStyle = CURL; c.lineWidth = 1.1; c.lineCap = 'round'; c.globalAlpha = 0.8;
  c.beginPath(); for (const [x, y, a] of pts) { c.moveTo(x + Math.cos(a) * 2, y + Math.sin(a) * 2); c.arc(x, y, 2, a, a + 3.6); } c.stroke(); c.globalAlpha = 1;
}
function hoof(c, x, y, a, dark) {
  c.save(); c.translate(x, y); c.rotate(a);
  c.fillStyle = LINE; rr(c, -7.5, -3.5, 15, 21.5, 7.5); c.fill();
  c.fillStyle = dark ? FUR_S : FUR; rr(c, -6, -2, 12, 18.5, 6); c.fill();
  c.fillStyle = '#f7b9cf'; rr(c, -5, 12.5, 10, 4, 2); c.fill();
  c.restore();
}
function strand(c, x0, y0, x1, y1, w) {
  c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + w, (y0 + y1) / 2 - w, x1, y1);
}
function drawDeeters(c, x, y, k, o) {
  const t = o.t || 0, rp = o.rp || 0, air = o.air, face = o.face || 'happy';
  c.save(); c.translate(x, y); c.scale(k, k);
  if (o.sit) c.translate(0, 4);
  const bob = air || o.sit ? 0 : -Math.abs(Math.sin(rp)) * 4;
  c.translate(0, bob);
  c.lineJoin = 'round';
  // tufted tail
  c.save(); c.translate(-26, -36);
  c.rotate(-0.25 + Math.sin(t * 7) * 0.16 + (air ? -0.25 : 0) + (o.sit ? 0.55 : 0));
  fluff(c, -6, -1, 5, 4, 3.5, 7);
  fluff(c, -14, -8, 6, 6, 4, 8);
  fluff(c, -20, -17, 7.5, 8.5, 4, 10);
  fluff(c, -25, -26, 4.5, 5, 3.5, 8);
  curls(c, [[-20, -17, 1], [-24, -24, 4]]);
  c.restore();
  if (o.scarf && o.scarf !== 's0') scarfTail(c, o.scarf, t);
  // far legs
  const a = air ? 0 : Math.sin(rp) * 0.7;
  if (o.sit) { hoof(c, -12, -14, -1.3, 1); hoof(c, 18, -14, 0, 1); }
  else { hoof(c, -15, -18, air ? 0.9 : -a, 1); hoof(c, 15, -18, air ? -0.7 : a, 1); }
  // round chubby body
  fluff(c, 0, -31, 27, 19, 4.5, 22);
  c.fillStyle = FUR_S; c.globalAlpha = 0.6; c.beginPath(); c.ellipse(-4, -20, 20, 6, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
  curls(c, [[-14, -38, 0.3], [-3, -42, 2], [8, -34, 1], [-18, -27, 4], [2, -26, 5], [14, -24, 3]]);
  // near legs
  if (o.sit) { hoof(c, -5, -12, -1.4, 0); hoof(c, 24, -14, 0, 0); }
  else { hoof(c, -9, -16, air ? 1.0 : a, 0); hoof(c, 21, -16, air ? -0.8 : -a, 0); }
  // head
  c.save(); c.translate(25, -55); c.rotate(air ? -0.08 : Math.sin(rp * 2) * 0.03);
  // shaggy mane down the back of the head and neck (behind the head)
  const sw = Math.sin(t * 6) * 2;
  c.lineCap = 'round';
  for (const [w, col] of [[5.2, LINE], [3.2, FUR]]) {
    c.strokeStyle = col; c.lineWidth = w;
    for (let i = 0; i < 13; i++) {
      const ang = -1.45 - i * 0.2, r0 = 17, sx = Math.cos(ang) * r0, sy = Math.sin(ang) * r0;
      const len = 9 + (i % 3) * 3.5, ex = sx + Math.cos(ang - 0.35) * len + sw * (i % 2 ? 0.6 : -0.6), ey = sy + Math.sin(ang - 0.35) * len;
      strand(c, sx, sy, ex, ey, i % 2 ? 2.5 : -2.5); c.stroke();
    }
  }
  // ears: soft cream outside, pink inside
  const ear = (ax, ay, bx, by, cx2, cy2, far) => {
    const tri = g => { c.beginPath(); c.moveTo(ax - g, ay + g); c.quadraticCurveTo(bx - 3 - g, by + 6, bx, by - g); c.quadraticCurveTo(bx + 4 + g, by + 8, cx2 + g, cy2 + g); c.closePath(); };
    tri(1.6); c.fillStyle = LINE; c.fill();
    tri(0); c.fillStyle = far ? FUR_S : FUR; c.fill();
    c.fillStyle = far ? '#eba0bd' : EAR_IN; c.beginPath(); c.moveTo(ax + 3, ay - 2); c.quadraticCurveTo(bx - 1, by + 9, bx + 0.5, by + 5); c.quadraticCurveTo(bx + 3, by + 10, cx2 - 2.5, cy2 - 1); c.closePath(); c.fill();
  };
  // far ear
  ear(-15, -10, -19, -31, -6, -16, 1);
  // head with big round muzzle, as one fluffy shape
  c.fillStyle = LINE; blobPath(c, 0, 0, 20, 20, 3.5, 16, 1.6); c.fill(); blobPath(c, 15, 8, 14, 12, 3, 12, 1.6); c.fill();
  c.fillStyle = FUR; blobPath(c, 0, 0, 20, 20, 3.5, 16, 0); c.fill(); blobPath(c, 15, 8, 14, 12, 3, 12, 0); c.fill();
  curls(c, [[-10, 2, 1], [-4, 12, 3], [-12, -9, 5]]);
  // near ear, with pink inside
  ear(-7, -14, -6, -38, 5, -17, 0);
  // eye: big and brown, with a blue glint underneath and a white shine
  if (face === 'ouch') {
    c.strokeStyle = '#4a2418'; c.lineWidth = 2.6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(5, -8); c.lineTo(10, -4); c.lineTo(5, 0); c.stroke();
  } else if (face === 'sleep' || o.blink) {
    c.strokeStyle = '#4a2418'; c.lineWidth = 2.6; c.lineCap = 'round';
    c.beginPath(); c.arc(8, -4, 4.6, 0.2, Math.PI - 0.2); c.stroke();
  } else {
    c.fillStyle = '#8a4a30'; c.beginPath(); c.ellipse(8, -4, 5, 6.4, 0.1, 0, TAU); c.fill();
    c.fillStyle = '#4a2418'; c.beginPath(); c.ellipse(8.4, -4.6, 3.2, 4.4, 0.1, 0, TAU); c.fill();
    c.fillStyle = '#9fd0f5'; c.beginPath(); c.ellipse(6.2, 0.6, 2.4, 1.5, 0.4, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(9.8, -7.2, 1.9, 0, TAU); c.fill();
    c.beginPath(); c.arc(7, -2.4, 0.9, 0, TAU); c.fill();
    c.strokeStyle = '#a58a70'; c.lineWidth = 1.3; c.beginPath(); c.arc(8, -4, 7.4, -2.5, -1.1); c.stroke();
  }
  // pink cheek, stitched nostril and a little smile
  c.fillStyle = '#ffb3cb'; c.globalAlpha = 0.55; c.beginPath(); c.ellipse(4, 8, 5, 3.2, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
  c.strokeStyle = '#b3a58a'; c.lineWidth = 1.6; c.lineCap = 'round';
  c.beginPath(); c.arc(25, 5, 2.2, -1.2, 1.4); c.stroke();
  c.strokeStyle = '#9a7a62'; c.lineWidth = 1.8; c.beginPath();
  if (face === 'ouch') c.arc(20, 18, 3, Math.PI + 0.3, -0.3); else c.arc(19, 12, 3.8, 0.4, Math.PI - 0.7);
  c.stroke();
  if (o.hat && o.hat !== 'h0' && o.hat !== 'h5') drawHat(c, o.hat, t);
  // forelock tuft between ear and horn
  c.lineCap = 'round';
  for (const [w, col] of [[4.6, LINE], [2.8, FUR]]) { c.strokeStyle = col; c.lineWidth = w; for (let i = 0; i < 3; i++) { strand(c, -1 + i * 3, -16, 4 + i * 4, -22 - (i % 2) * 2, 2); c.stroke(); } }
  drawHorn(c);
  if (o.hat === 'h5') drawHat(c, o.hat, t);
  c.restore();
  if (o.scarf && o.scarf !== 's0') scarfBand(c, o.scarf);
  c.restore();
}
function drawHorn(c) {
  // chunky, rounded, quilted pink horn pointing up and a little forward
  c.save(); c.translate(7, -18); c.rotate(0.22);
  const hp = () => { c.beginPath(); c.moveTo(-9, 2); c.quadraticCurveTo(-8, -10, -4.5, -18); c.arc(0, -18, 4.5, Math.PI, 0); c.quadraticCurveTo(8, -10, 9, 2); c.quadraticCurveTo(0, 5, -9, 2); c.closePath(); };
  hp(); c.fillStyle = HORN; c.fill(); c.strokeStyle = HORN_D; c.lineWidth = 1.6; c.stroke();
  c.save(); hp(); c.clip();
  c.strokeStyle = HORN_D; c.lineWidth = 1.6;
  for (const yy of [-3, -9, -15]) { c.beginPath(); c.moveTo(-9, yy + 3); c.quadraticCurveTo(0, yy - 3, 9, yy - 1); c.stroke(); }
  c.fillStyle = HORN_L; c.globalAlpha = 0.75; c.beginPath(); c.ellipse(-3.5, -8, 2, 6.5, 0.15, 0, TAU); c.fill();
  c.restore();
  c.restore();
}
const SCARF_COLS = { s1: ['#ff7fb0', '#e85a95'], s2: ['#b89cff', '#ffffff'], s3: ['#7fdcc0', '#5cc4a6'], s4: ['#ff6b6b', '#ffb347', '#ffe156', '#6bd36b', '#5ab0ff', '#a685ff'] };
function stripes(c, id, x, y, w, h) {
  const cols = SCARF_COLS[id];
  if (id === 's1' || id === 's3') { c.fillStyle = cols[0]; c.fill(); return; }
  c.save(); c.clip(); const n = id === 's4' ? cols.length : 6, sw = w / n;
  for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; c.fillRect(x + i * sw, y, sw + 0.5, h); }
  c.restore();
}
function scarfTail(c, id, t) {
  c.save(); c.translate(8, -38);
  for (let j = 0; j < 2; j++) {
    const w1 = Math.sin(t * 12 + j) * 4, y0 = j * 7;
    c.beginPath(); c.moveTo(0, y0 - 4); c.quadraticCurveTo(-14, y0 - 6 + w1, -30, y0 - 2 - w1);
    c.lineTo(-30, y0 + 6 - w1); c.quadraticCurveTo(-14, y0 + 3 + w1, 0, y0 + 4); c.closePath();
    stripes(c, id, -32, y0 - 12, 34, 24);
  }
  c.restore();
}
function scarfBand(c, id) {
  c.save(); c.translate(17, -35); c.rotate(0.3);
  rr(c, -15, -7, 30, 14, 7); stripes(c, id, -15, -7, 30, 14);
  if (id === 's3') { c.fillStyle = '#ffffff'; heart(c, 6, -1, 3.2); c.fill(); heart(c, -6, 1, 3.2); c.fill(); }
  c.restore();
}
function heart(c, x, y, s) {
  c.beginPath(); c.moveTo(x, y + s * 0.9);
  c.bezierCurveTo(x - s * 1.4, y, x - s * 0.9, y - s * 0.9, x, y - s * 0.35);
  c.bezierCurveTo(x + s * 0.9, y - s * 0.9, x + s * 1.4, y, x, y + s * 0.9); c.closePath();
}
function drawHat(c, id, t) {
  // head-local coords: head radius about 20 centred at 0,0, horn at the top front, ears at the top back
  c.save();
  if (id === 'h1') {
    const cols = ['#ff8fb1', '#ffd23f', '#fff', '#c59bff', '#ff8fb1'];
    for (let i = 0; i < 5; i++) {
      const ang = -Math.PI + 0.35 + i * 0.5, fx = Math.cos(ang) * 19, fy = Math.sin(ang) * 19 - 1;
      c.fillStyle = '#6cbf5a'; c.beginPath(); c.ellipse(fx + 4, fy + 2, 4, 2, 0.5, 0, TAU); c.fill();
      c.fillStyle = cols[i];
      for (let p = 0; p < 5; p++) { const pa = p * TAU / 5; c.beginPath(); c.arc(fx + Math.cos(pa) * 3.6, fy + Math.sin(pa) * 3.6, 3, 0, TAU); c.fill(); }
      c.fillStyle = '#ffb02e'; c.beginPath(); c.arc(fx, fy, 2.4, 0, TAU); c.fill();
    }
  } else if (id === 'h2') {
    c.translate(-17, -8); c.rotate(-0.6);
    c.fillStyle = '#ff6f9a';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(-13, -9); c.lineTo(-13, 9); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(13, -9); c.lineTo(13, 9); c.closePath(); c.fill();
    c.fillStyle = '#e24c7c'; c.beginPath(); c.arc(0, 0, 4.5, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.globalAlpha = .6; c.beginPath(); c.arc(-8, -2, 2, 0, TAU); c.arc(8, -2, 2, 0, TAU); c.fill();
  } else if (id === 'h3') {
    c.translate(-16, -10); c.rotate(-0.3);
    const f = 0.75 + Math.abs(Math.sin(t * 5)) * 0.25;
    c.save(); c.scale(f, 1);
    c.fillStyle = '#8fd3ff'; c.beginPath(); c.ellipse(-7, -6, 8, 7, -0.5, 0, TAU); c.ellipse(7, -6, 8, 7, 0.5, 0, TAU); c.fill();
    c.fillStyle = '#c59bff'; c.beginPath(); c.ellipse(-5, 5, 5.5, 4.5, 0.4, 0, TAU); c.ellipse(5, 5, 5.5, 4.5, -0.4, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.globalAlpha = .7; c.beginPath(); c.arc(-8, -7, 2, 0, TAU); c.arc(8, -7, 2, 0, TAU); c.fill(); c.globalAlpha = 1;
    c.restore();
    c.fillStyle = '#6a4fc9'; rr(c, -1.8, -9, 3.6, 17, 1.8); c.fill();
  } else if (id === 'h4') {
    c.translate(-5, -17); c.rotate(-0.28);
    c.strokeStyle = '#e9a92a'; c.lineWidth = 3.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-15, 3); c.quadraticCurveTo(0, -4, 15, 3); c.stroke();
    c.fillStyle = '#ffd6ea'; c.strokeStyle = '#e0629d'; c.lineWidth = 1.4;
    for (const [px, h] of [[-10, 7], [-4, 10], [3, 13], [10, 9]]) { c.beginPath(); c.moveTo(px - 3.5, 1); c.lineTo(px, 1 - h); c.lineTo(px + 3.5, 1); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = '#ff5fa2'; c.beginPath(); c.arc(3, -5, 2.8, 0, TAU); c.fill();
    c.fillStyle = '#8fd3ff'; c.beginPath(); c.arc(-4, -3, 2, 0, TAU); c.arc(10, -3, 2, 0, TAU); c.fill();
    const tw = (Math.sin(t * 4) + 1) / 2; c.fillStyle = '#fff'; c.globalAlpha = tw; star(c, 6, -14, 4, 4, .3); c.fill();
  } else if (id === 'h5') {
    c.fillStyle = 'rgba(255,79,139,.92)'; c.strokeStyle = '#d6286c'; c.lineWidth = 1.6;
    heart(c, 8.5, -3.5, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-10, -6); c.lineTo(0, -5); c.stroke();
    c.fillStyle = '#fff'; c.globalAlpha = .7; c.beginPath(); c.ellipse(5.5, -5.5, 2, 1.3, -0.5, 0, TAU); c.fill();
  } else if (id === 'h6') {
    c.translate(-8, -17); c.rotate(-0.35);
    c.fillStyle = '#ffcc33'; c.strokeStyle = '#d99a14'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-13, 3); c.lineTo(-15, -14); c.lineTo(-7, -6); c.lineTo(0, -18); c.lineTo(7, -6); c.lineTo(15, -14); c.lineTo(13, 3); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ff5f7e'; c.beginPath(); c.arc(0, -3, 3, 0, TAU); c.fill();
    c.fillStyle = '#5ab0ff'; c.beginPath(); c.arc(-8, -1, 2.2, 0, TAU); c.arc(8, -1, 2.2, 0, TAU); c.fill();
    const tw = (Math.sin(t * 4) + 1) / 2; c.fillStyle = '#fff'; c.globalAlpha = tw; star(c, 11, -16, 4, 4, .3); c.fill();
  }
  c.restore();
}

// ---------- stars to collect, and the golden horseshoe ----------
function drawStar(c, x, y, t) {
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2 + x * 0.01) * 0.15);
  c.fillStyle = '#ffffff'; c.globalAlpha = 0.5; star(c, 0, 1, 19, 5, 0.52); c.fill(); c.globalAlpha = 1;
  c.fillStyle = '#ffd84d'; c.strokeStyle = '#f29a1f'; c.lineWidth = 2; c.lineJoin = 'round';
  star(c, 0, 1, 15, 5, 0.52); c.fill(); c.stroke();
  c.fillStyle = '#fff6b8'; star(c, -1.5, -0.5, 7, 5, 0.52); c.fill();
  c.fillStyle = '#ff8fb8'; c.beginPath(); c.arc(-4.5, 4, 1.8, 0, TAU); c.arc(4.5, 4, 1.8, 0, TAU); c.fill();
  c.restore();
}
function drawHorseshoe(c) {
  c.lineCap = 'round';
  c.strokeStyle = '#c98a1a'; c.lineWidth = 12; c.beginPath(); c.arc(0, -2, 12, -0.35, Math.PI + 0.35); c.stroke();
  c.strokeStyle = '#ffcc33'; c.lineWidth = 8.5; c.beginPath(); c.arc(0, -2, 12, -0.35, Math.PI + 0.35); c.stroke();
  c.fillStyle = '#c98a1a';
  for (const a of [0.15, 0.85, 1.57, 2.3, 3]) { c.beginPath(); c.arc(Math.cos(a) * 12, -2 + Math.sin(a) * 12, 1.4, 0, TAU); c.fill(); }
  c.strokeStyle = '#fff'; c.globalAlpha = 0.7; c.lineWidth = 2.4; c.beginPath(); c.arc(0, -2, 13.5, 2.2, 2.9); c.stroke(); c.globalAlpha = 1;
}

return {
  home: '../marcella/', homeLabel: "Marcella's games", homePic: '../beauty-room/icon.png',
  saveKey: 'runDeetersRun.v1',
  saveDefaults: { owned: ['h0', 's0'], hat: 'h0', scarf: 's0' },
  text: { title: 'Run, Deeters, Run!', waiting: 'Deeters is waiting for you.', firstInfo: 'Collect stars to dress up Deeters!' },
  colors: { ink: '#4b2a52', accent: '#ee5a9e', deep: '#b8326f', cream: '#fff7fb', price: '#c2387a', sky: '#ffe3f1', sh: '75,42,82', tab: '#f8dcea', worn: '#ffeef6', ground: '#9bdc6c', shadow: 'rgba(60,20,60,.16)' },
  phases: [
    { n: 'Rainbow Meadow', skyT: '#68bff2', skyB: '#d9f4ff', sun: '#fff3a6', cloud: '#ffffff', hf: '#b5e0b9', hn: '#8ccf78', tree: '#4fa761', tree2: '#79c47f', trunk: '#8a6250', grass: '#9bdc6c', grass2: '#83c95a', dirt: '#d6a874', dirt2: '#c29262', td: .32, fd: .85, sunY: 100, night: 0 },
    { n: 'Cotton Candy Hills', skyT: '#c7a6f2', skyB: '#ffd6ec', sun: '#fff0c8', cloud: '#ffffff', hf: '#f3bfdc', hn: '#d9a8e6', tree: '#f08cbc', tree2: '#ffb8d8', trunk: '#9a6a7a', grass: '#a6dc86', grass2: '#8cc970', dirt: '#e0b08c', dirt2: '#cc9a78', td: .6, fd: .7, sunY: 200, night: 0 },
    { n: 'Sparkle Sunset', skyT: '#8a74c8', skyB: '#ffb08a', sun: '#ffc27a', cloud: '#ffd0dc', hf: '#d39ab4', hn: '#a38ab8', tree: '#76659c', tree2: '#9a83b8', trunk: '#6a4a5a', grass: '#b0bf72', grass2: '#97a862', dirt: '#c08a72', dirt2: '#a87562', td: .55, fd: .45, sunY: 330, night: .12 },
    { n: 'Starry Night', skyT: '#18204a', skyB: '#47478a', sun: '#fff7d6', cloud: '#5a5f9a', hf: '#353f75', hn: '#2b3866', tree: '#263461', tree2: '#34467a', trunk: '#2a2440', grass: '#3f6f6e', grass2: '#335d5e', dirt: '#5a4a6e', dirt2: '#4a3c5e', td: .7, fd: .15, sunY: 620, night: 1 }],
  drawHero: drawDeeters,
  coin: {
    many: 'stars', jar: 'Star jar', burst: ['#ffe156', '#fff', '#ffd0dc'], draw: drawStar,
    icon: '<path d="M12 1.8l3 6.4 7 .8-5.2 4.8 1.4 6.9L12 17.3l-6.2 3.4 1.4-6.9L2 9l7-.8z" fill="#ffd84d" stroke="#f29a1f" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 6.5l1.4 3 3.3.4-2.4 2.2.6 3.2L12 13.7l-2.9 1.6.6-3.2-2.4-2.2 3.3-.4z" fill="#fff6b8"/>'
  },
  golden: { draw: drawHorseshoe },
  wardrobe: {
    button: 'Hats &amp; scarves',
    tabs: [
      { slot: 'hat', label: 'Hats', items: HATS, tile(c, o) { c.translate(-46, 52); drawDeeters(c, 110, 150, 2.0, o); } },
      { slot: 'scarf', label: 'Scarves', items: SCARVES, tile(c, o) { drawDeeters(c, 108, 146, 1.4, o); } }]
  }
};
});
