// Journey to the Big House: the places she flies through. Each level has a setting (a "theme"): its sky,
// the far-away scenery, the ground, what falls from the sky, the tall things to fly around, the birds, and
// the friendly animal who opens the cottage door. game.js draws with these; everything is drawn with plain
// canvas paths (no pictures), in world units: the screen is 1000 units tall and the ground line is at y 900.
(function () {
'use strict';
const TAU = Math.PI * 2, GY = 900;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hillY = (x, seed, amp) => Math.sin(x * 0.0021 + seed) * amp + Math.sin(x * 0.0057 + seed * 2.3) * amp * 0.45;
const hash = i => ((i * 7919) % 97 + 97) % 97 / 97;
function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
function starPath(c, x, y, r, n = 5, inner = 0.45) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * inner : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }

const NIGHT = ['#0a1440', '#16306e', '#3f86c4', '#a9def5'];
const DAY = ['#3d8fe0', '#6fb2ee', '#a8d8f6', '#e4f5ff'];
// ---------- the settings ----------
// sky: four colours top to bottom; stars: how many (0 to 1); light: moon, sun or none; aurora: northern lights strength
// far: the far scenery; ground: [top colour, front colour, kind]; fall: what drifts down; tall / flyer / bob: obstacle looks
// cloud: colours for the sleepy clouds; snowy: snow on cottage roofs and bushes
const THEMES = {
  snowy:    { sky: NIGHT, stars: 1, light: 'moon', aurora: 1, far: 'hills', farCols: ['#9cc9ea', '#cfe9fa'], ground: ['#eaf5fd', '#f7fcff', 'snow'], fall: 'snow', tall: 'pine', flyer: 'goose', bob: 'cloud', snowy: true },
  forest:   { sky: ['#071233', '#122a5e', '#2c6aa6', '#8cc6e6'], stars: 1, light: 'moon', aurora: .5, far: 'forest', farCols: ['#3d6f8e', '#2f5a6e'], ground: ['#e4f1fb', '#f4faff', 'snow'], fall: 'snow', tall: 'pine', flyer: 'goose', bob: 'cloud', snowy: true },
  lake:     { sky: ['#2a1f5c', '#5a3f8e', '#c58fb8', '#f6d2c8'], stars: .5, light: 'moon', aurora: 0, far: 'lake', farCols: ['#8e86c0', '#b9c9ec'], ground: ['#dbeefc', '#f2f9ff', 'ice'], fall: 'snow', tall: 'pine', flyer: 'goose', bob: 'cloud', snowy: true },
  farm:     { sky: DAY, stars: 0, light: 'sun', far: 'farm', farCols: ['#9fd08a', '#7fbf6a'], ground: ['#6fb556', '#8fcf6e', 'grass'], fall: 'none', tall: 'tree', flyer: 'bluebird', bob: 'balloon', cloud: 'day' },
  city:     { sky: ['#060c26', '#14204e', '#2d3f7e', '#6a74b0'], stars: .3, light: 'moon', far: 'city', farCols: ['#232c58', '#2f3a6c'], ground: ['#5a6378', '#3f4659', 'street'], fall: 'snow', tall: 'tower', flyer: 'pigeon', bob: 'cloud', snowy: true },
  beach:    { sky: ['#4aa3ea', '#7cc4f2', '#b8e4fb', '#fff4d6'], stars: 0, light: 'sun', far: 'sea', farCols: ['#3d9ad6', '#62b8e6'], ground: ['#f3d99a', '#f8e7b8', 'sand'], fall: 'none', tall: 'palm', flyer: 'gull', bob: 'ball', cloud: 'day' },
  ocean:    { sky: ['#2f86da', '#5aa9ea', '#9fd3f6', '#d8f1ff'], stars: 0, light: 'sun', far: 'ocean', farCols: ['#2a7fc4', '#3b95d6'], ground: ['#2f8fd0', '#4fb0e4', 'water'], fall: 'none', tall: 'lighthouse', flyer: 'gull', bob: 'whale', cloud: 'day' },
  island:   { sky: ['#3b2a78', '#c4569a', '#ff9a6a', '#ffd58a'], stars: .2, light: 'sunset', far: 'island', farCols: ['#5a3a6e', '#7a4a6a'], ground: ['#f0c98a', '#f6dca8', 'sand'], fall: 'none', tall: 'palm', flyer: 'parrot', bob: 'cloud', cloud: 'sunset' },
  desert:   { sky: ['#5fb0e8', '#9ccdf0', '#f3dfae', '#ffe9b8'], stars: 0, light: 'bigsun', far: 'dunes', farCols: ['#e8bf78', '#f0cf8c'], ground: ['#efc982', '#f6dba0', 'sand'], fall: 'sand', tall: 'cactus', flyer: 'hawk', bob: 'cloud', cloud: 'sand' },
  pyramids: { sky: ['#1d2a6a', '#6a4a8e', '#e88a6a', '#ffc98a'], stars: .4, light: 'sunset', far: 'pyramids', farCols: ['#c9865a', '#dea06a'], ground: ['#e9bd7c', '#f2d29a', 'sand'], fall: 'none', tall: 'obelisk', flyer: 'hawk', bob: 'cloud', cloud: 'sunset' },
  jungle:   { sky: ['#4fa3c8', '#7fc4c8', '#bfe3c0', '#e6f6d2'], stars: 0, light: 'sun', far: 'canopy', farCols: ['#3f8a5a', '#2f7448'], ground: ['#3f8f4a', '#5aa85a', 'grass'], fall: 'leaves', tall: 'jungle', flyer: 'parrot', bob: 'cloud', cloud: 'day' },
  safari:   { sky: ['#f0a050', '#f7c06a', '#fbe0a0', '#fff1c8'], stars: 0, light: 'bigsun', far: 'savanna', farCols: ['#c8a050', '#b88a40'], ground: ['#d9b45e', '#e6c77a', 'grass'], fall: 'none', tall: 'giraffe', flyer: 'hawk', bob: 'cloud', cloud: 'sunset' },
  canyon:   { sky: ['#4f8fd8', '#86b6e6', '#f2c8a0', '#f8dcbc'], stars: 0, light: 'sun', far: 'mesas', farCols: ['#dc9a7c', '#d08a6a'], ground: ['#c77a52', '#d9926a', 'rock'], fall: 'none', tall: 'spire', flyer: 'hawk', bob: 'cloud', cloud: 'day' },
  blossom:  { sky: ['#8fb8f0', '#b8d4f6', '#f6d8ec', '#fff0f6'], stars: 0, light: 'sun', far: 'blossom', farCols: ['#a8c8a0', '#8fb88a'], ground: ['#8fcf7a', '#b4e09a', 'grass'], fall: 'petals', tall: 'cherry', flyer: 'bluebird', bob: 'cloud', cloud: 'day' },
  peaks:    { sky: ['#2e6fc8', '#5a96e0', '#a8cdf2', '#e6f3ff'], stars: 0, light: 'sun', far: 'peaks', farCols: ['#8aa6c8', '#aac4e0'], ground: ['#eef6fd', '#ffffff', 'snow'], fall: 'snow', tall: 'spire', flyer: 'hawk', bob: 'cloud', cloud: 'day', snowy: true, wind: true },
  clouds:   { sky: ['#6aa6f0', '#9cc6f6', '#d6e8fb', '#fdf2ff'], stars: 0, light: 'sun', far: 'cloudbank', farCols: ['#e6eefa', '#f6f9ff'], ground: ['#ffffff', '#f2f6fd', 'cloud'], fall: 'none', tall: 'pillar', flyer: 'bluebird', bob: 'cloud', cloud: 'day' },
  rainbow:  { sky: ['#4f8ad8', '#86b4ec', '#c8e0f8', '#f4f8ff'], stars: 0, light: 'sun', rainbow: true, far: 'cloudbank', farCols: ['#d8e2f2', '#eef3fb'], ground: ['#ffffff', '#f2f6fd', 'cloud'], fall: 'none', tall: 'pillar', flyer: 'bluebird', bob: 'cloud', cloud: 'storm' },
  moon:     { sky: ['#02030e', '#0a0a2a', '#1a1648', '#3a2a6a'], stars: 1.8, light: 'earth', far: 'craters', farCols: ['#5a5a78', '#76768e'], ground: ['#a8a8b8', '#c4c4d0', 'moon'], fall: 'sparkle', tall: 'moonrock', flyer: 'comet', bob: 'cloud', cloud: 'space' },
  aurora:   { sky: ['#050c2c', '#0e2458', '#2a5c96', '#7ab8dc'], stars: 1.2, light: 'moon', aurora: 2.2, far: 'hills', farCols: ['#6a9cc4', '#a8cfe8'], ground: ['#e6f2fb', '#f6fbff', 'snow'], fall: 'snow', tall: 'pine', flyer: 'goose', bob: 'cloud', snowy: true },
  home:     { sky: NIGHT, stars: 1, light: 'moon', aurora: 1, far: 'hills', farCols: ['#9cc9ea', '#cfe9fa'], ground: ['#eaf5fd', '#f7fcff', 'snow'], fall: 'snow', tall: 'pine', flyer: 'goose', bob: 'cloud', snowy: true }
};

// ---------- the sky (painted once per setting into a bitmap) ----------
function paintSky(x, VW, th) {
  const g = x.createLinearGradient(0, 0, 0, 1000), s = th.sky;
  g.addColorStop(0, s[0]); g.addColorStop(0.4, s[1]); g.addColorStop(0.78, s[2]); g.addColorStop(1, s[3]);
  x.fillStyle = g; x.fillRect(0, 0, VW, 1000);
  if (th.aurora) {
    const a = th.aurora;
    x.save(); x.filter = 'blur(26px)'; x.lineCap = 'round';
    x.strokeStyle = `rgba(143,240,214,${.16 * a})`; x.lineWidth = 70; x.beginPath(); x.moveTo(-50, 190); x.bezierCurveTo(VW * .2, 90, VW * .35, 250, VW * .56, 150); x.bezierCurveTo(VW * .75, 60, VW * .9, 110, VW + 60, 170); x.stroke();
    x.strokeStyle = `rgba(182,166,255,${.14 * a})`; x.lineWidth = 50; x.beginPath(); x.moveTo(-50, 250); x.bezierCurveTo(VW * .25, 170, VW * .4, 300, VW * .62, 210); x.bezierCurveTo(VW * .8, 140, VW * .9, 190, VW + 60, 240); x.stroke();
    if (a > 1.5) { x.strokeStyle = 'rgba(120,255,170,.22)'; x.lineWidth = 90; x.beginPath(); x.moveTo(-50, 330); x.bezierCurveTo(VW * .3, 230, VW * .5, 380, VW * .7, 280); x.bezierCurveTo(VW * .85, 220, VW * .95, 300, VW + 60, 330); x.stroke(); }
    x.restore();
  }
  if (th.rainbow) {
    x.save(); x.globalAlpha = .55; const cx = VW * .55, cy = 1000;
    ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'].forEach((col, i) => { x.strokeStyle = col; x.lineWidth = 26; x.beginPath(); x.arc(cx, cy, 760 - i * 26, Math.PI, TAU); x.stroke(); });
    x.restore();
  }
  if (th.stars) {
    const r = rng(3);
    for (let i = 0; i < VW * 0.09 * th.stars; i++) { x.globalAlpha = 0.4 + r() * 0.6; x.fillStyle = '#fff'; x.beginPath(); x.arc(r() * VW, r() * (th.stars > 1 ? 800 : 560), r() * 1.6 + 0.4, 0, TAU); x.fill(); }
    x.globalAlpha = 1;
  }
  const mx = VW - 230, my = 190;
  if (th.light === 'moon') {
    const mg = x.createRadialGradient(mx, my, 50, mx, my, 170); mg.addColorStop(0, 'rgba(233,247,255,.35)'); mg.addColorStop(1, 'rgba(233,247,255,0)');
    x.fillStyle = mg; x.beginPath(); x.arc(mx, my, 170, 0, TAU); x.fill();
    x.fillStyle = '#f6fbff'; x.beginPath(); x.arc(mx, my, 60, 0, TAU); x.fill();
    x.fillStyle = '#dfeaf4'; x.beginPath(); x.arc(mx - 18, my - 10, 9, 0, TAU); x.fill(); x.beginPath(); x.arc(mx + 20, my + 22, 6, 0, TAU); x.fill();
  } else if (th.light === 'sun' || th.light === 'bigsun') {
    const R = th.light === 'bigsun' ? 90 : 62;
    const sg = x.createRadialGradient(mx, my, R * .8, mx, my, R * 3); sg.addColorStop(0, 'rgba(255,240,170,.55)'); sg.addColorStop(1, 'rgba(255,240,170,0)');
    x.fillStyle = sg; x.beginPath(); x.arc(mx, my, R * 3, 0, TAU); x.fill();
    x.fillStyle = '#fff3b0'; x.beginPath(); x.arc(mx, my, R, 0, TAU); x.fill();
    x.fillStyle = '#ffe27a'; x.beginPath(); x.arc(mx, my, R * .82, 0, TAU); x.fill();
  } else if (th.light === 'sunset') {
    const sx = VW * .7, sy = 720;
    const sg = x.createRadialGradient(sx, sy, 60, sx, sy, 380); sg.addColorStop(0, 'rgba(255,220,150,.7)'); sg.addColorStop(1, 'rgba(255,200,140,0)');
    x.fillStyle = sg; x.beginPath(); x.arc(sx, sy, 380, 0, TAU); x.fill();
    x.fillStyle = '#ffd98a'; x.beginPath(); x.arc(sx, sy, 80, 0, TAU); x.fill();
  } else if (th.light === 'earth') {
    // the Earth, far away, from the Moon
    const ex = VW - 260, ey = 210;
    const eg = x.createRadialGradient(ex, ey, 60, ex, ey, 150); eg.addColorStop(0, 'rgba(120,180,255,.4)'); eg.addColorStop(1, 'rgba(120,180,255,0)');
    x.fillStyle = eg; x.beginPath(); x.arc(ex, ey, 150, 0, TAU); x.fill();
    x.fillStyle = '#3f7fd8'; x.beginPath(); x.arc(ex, ey, 78, 0, TAU); x.fill();
    x.save(); x.beginPath(); x.arc(ex, ey, 78, 0, TAU); x.clip();
    x.fillStyle = '#5fbf6a'; for (const [ox, oy, rx, ry] of [[-30, -20, 34, 22], [26, 18, 30, 26], [-10, 40, 22, 12]]) { x.beginPath(); x.ellipse(ex + ox, ey + oy, rx, ry, .4, 0, TAU); x.fill(); }
    x.fillStyle = 'rgba(255,255,255,.75)'; for (const [ox, oy] of [[-40, 10], [10, -40], [40, -6]]) { x.beginPath(); x.ellipse(ex + ox, ey + oy, 26, 7, -.3, 0, TAU); x.fill(); }
    x.fillStyle = 'rgba(0,0,30,.35)'; x.beginPath(); x.arc(ex + 40, ey + 20, 80, 0, TAU); x.fill();
    x.restore();
  }
}

// ---------- far scenery (slides slower than the ground) ----------
function layer(c, VW, cam, p, base, amp, col, seed, flat) {
  const off = cam * p;
  c.fillStyle = col; c.beginPath(); c.moveTo(0, 1000);
  for (let x = 0; x <= VW + 40; x += 40) c.lineTo(x, base + (flat ? hillY(x + off, seed, amp) * .25 : hillY(x + off, seed, amp)));
  c.lineTo(VW + 40, 1000); c.closePath(); c.fill();
  return off;
}
// calls fn(screenX, i, h) for things spaced every `step` units on a layer that moves at `p` of the camera speed
function every(cam, VW, p, step, fn, skip = .35) {
  const off = cam * p, first = Math.floor(off / step) - 1;
  for (let i = first; i < first + VW / step + 3; i++) { const h = hash(i); if (h < skip) continue; fn(i * step - off + h * step * .35, i, h, off); }
}
function pineSil(c, tx, ty, th, col, snow) {
  c.fillStyle = col; c.beginPath(); c.moveTo(tx, ty - th); c.lineTo(tx - th * 0.35, ty); c.lineTo(tx + th * 0.35, ty); c.fill();
  if (snow) { c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.moveTo(tx, ty - th); c.lineTo(tx - th * 0.17, ty - th * 0.5); c.lineTo(tx + th * 0.17, ty - th * 0.5); c.fill(); }
}
function puff(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x - r * .9, y, r * .7, 0, TAU); c.arc(x, y - r * .35, r, 0, TAU); c.arc(x + r * .95, y, r * .65, 0, TAU); c.fill(); c.fillRect(x - r * 1.5, y, r * 3, r * .6); }
const FAR = {
  hills(c, VW, cam, th) {
    const [a, b] = th.farCols;
    for (const [p, base, amp, col, seed] of [[0.15, 770, 40, a, 1.3], [0.35, 820, 34, b, 4.1]]) {
      layer(c, VW, cam, p, base, amp, col, seed);
      every(cam, VW, p, 170, (tx, i, h, off) => { const ty = base + hillY(tx + off, seed, amp) + 6; pineSil(c, tx, ty, (p < .2 ? 26 : 40) + h * 30, p < .2 ? 'rgba(90,140,190,.55)' : 'rgba(110,160,200,.6)', true); });
    }
  },
  forest(c, VW, cam, th) {
    const [a, b] = th.farCols;
    for (const [p, base, amp, col, seed, sz] of [[0.15, 760, 30, a, 1.3, 70], [0.35, 820, 24, b, 4.1, 110]]) {
      layer(c, VW, cam, p, base, amp, col, seed);
      every(cam, VW, p, 46, (tx, i, h, off) => { const ty = base + hillY(tx + off, seed, amp) + 10; pineSil(c, tx, ty, sz * (.7 + h * .6), col, true); }, .05);
    }
  },
  lake(c, VW, cam, th, t) {
    const [a, b] = th.farCols;
    layer(c, VW, cam, .12, 700, 50, a, 2.1);
    every(cam, VW, .12, 150, (tx, i, h, off) => pineSil(c, tx, 700 + hillY(tx + off, 2.1, 50) + 8, 30 + h * 30, 'rgba(70,60,120,.6)', true));
    // the frozen lake, with skaters gliding across it
    const ice = c.createLinearGradient(0, 760, 0, 860); ice.addColorStop(0, '#cfe2f6'); ice.addColorStop(1, '#a9c8ec');
    c.fillStyle = ice; c.fillRect(0, 770, VW, 120);
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; every(cam, VW, .3, 210, tx => { c.beginPath(); c.moveTo(tx, 800); c.lineTo(tx + 90, 795); c.stroke(); }, .2);
    for (let k = 0; k < 4; k++) {
      const span = VW + 400, sx = ((k * 431 + t * (40 + k * 12) - cam * .3) % span + span) % span - 200, sy = 790 + k * 16;
      const kick = Math.sin(t * 4 + k) * .35;
      c.save(); c.translate(sx, sy); c.fillStyle = ['#c0396b', '#3a7bd5', '#2f9e6a', '#e0882a'][k];
      c.beginPath(); c.ellipse(0, -22, 7, 13, .2, 0, TAU); c.fill();
      c.fillStyle = '#f3d0b8'; c.beginPath(); c.arc(3, -40, 6, 0, TAU); c.fill();
      c.strokeStyle = '#2a2a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -10); c.lineTo(-8 - kick * 10, 2); c.moveTo(0, -10); c.lineTo(8, 2); c.stroke();
      c.fillStyle = ['#ffd23f', '#fff', '#ff78b2', '#6ad1ff'][k]; c.beginPath(); c.arc(3, -46, 5, Math.PI, TAU); c.fill();
      c.restore();
    }
  },
  farm(c, VW, cam, th, t) {
    const [a, b] = th.farCols;
    layer(c, VW, cam, .15, 760, 46, a, 1.7);
    // red barns and windmills on the far hills
    every(cam, VW, .15, 420, (tx, i, h, off) => {
      const ty = 760 + hillY(tx + off, 1.7, 46) + 6;
      if (i % 2) { c.fillStyle = '#c0392b'; c.fillRect(tx - 34, ty - 46, 68, 46); c.fillStyle = '#8e2a20'; c.beginPath(); c.moveTo(tx - 42, ty - 44); c.lineTo(tx, ty - 76); c.lineTo(tx + 42, ty - 44); c.fill();
        c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(tx - 12, ty - 30, 24, 30); c.beginPath(); c.moveTo(tx - 12, ty - 30); c.lineTo(tx + 12, ty); c.moveTo(tx + 12, ty - 30); c.lineTo(tx - 12, ty); c.stroke(); }
      else { c.fillStyle = '#f1ece2'; c.beginPath(); c.moveTo(tx - 12, ty); c.lineTo(tx - 6, ty - 80); c.lineTo(tx + 6, ty - 80); c.lineTo(tx + 12, ty); c.fill();
        c.save(); c.translate(tx, ty - 80); c.rotate(t * 1.2 + i); c.fillStyle = '#f8f5ee'; for (let k = 0; k < 4; k++) { c.rotate(TAU / 4); c.fillRect(-4, 0, 8, 46); } c.restore(); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(tx, ty - 80, 5, 0, TAU); c.fill(); }
    }, .1);
    layer(c, VW, cam, .35, 830, 30, b, 3.3);
    // rows of crops
    every(cam, VW, .35, 90, (tx, i, h, off) => { const ty = 830 + hillY(tx + off, 3.3, 30) + 24; c.fillStyle = 'rgba(60,120,50,.35)'; c.beginPath(); c.ellipse(tx, ty, 30, 6, 0, 0, TAU); c.fill(); }, .1);
  },
  city(c, VW, cam, th) {
    const [a, b] = th.farCols;
    for (const [p, base, col, w, hmin, hv, win] of [[.15, 800, a, 90, 120, 160, 'rgba(255,214,120,.5)'], [.32, 860, b, 120, 70, 170, 'rgba(255,224,140,.8)']]) {
      const off = cam * p, first = Math.floor(off / w) - 1;
      for (let i = first; i < first + VW / w + 3; i++) {
        const h = hash(i + 7), bx = i * w - off, bh = hmin + h * hv, bw = w * (.7 + hash(i + 3) * .3);
        c.fillStyle = col; c.fillRect(bx, base - bh, bw, bh + 200);
        if (h > .7) { c.fillRect(bx + bw / 2 - 3, base - bh - 40, 6, 40); c.fillStyle = '#ff5a5a'; c.beginPath(); c.arc(bx + bw / 2, base - bh - 42, 4, 0, TAU); c.fill(); }
        c.fillStyle = win;
        for (let wy = base - bh + 16; wy < base - 10; wy += 28) for (let wx = bx + 10; wx < bx + bw - 12; wx += 22) if (hash(Math.floor(wx * 3 + wy)) > .45) c.fillRect(wx, wy, 10, 14);
      }
    }
  },
  sea(c, VW, cam, th, t) {
    const [a, b] = th.farCols;
    c.fillStyle = a; c.fillRect(0, 700, VW, 300);
    c.fillStyle = b; c.fillRect(0, 760, VW, 300);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3;
    every(cam, VW, .2, 130, tx => { c.beginPath(); c.moveTo(tx, 730); c.quadraticCurveTo(tx + 15, 724, tx + 30, 730); c.stroke(); }, .3);
    // sailboats on the horizon and kites in the sky
    every(cam, VW, .1, 520, (tx, i) => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(tx, 700); c.lineTo(tx, 640); c.lineTo(tx + 34, 698); c.fill(); c.fillStyle = ['#e74c3c', '#2f7fd8', '#ffd23f'][((i % 3) + 3) % 3]; c.beginPath(); c.moveTo(tx - 4, 700); c.lineTo(tx - 4, 656); c.lineTo(tx - 26, 698); c.fill(); c.fillStyle = '#6a4a3a'; c.fillRect(tx - 30, 700, 66, 9); }, .2);
    every(cam, VW, .25, 700, (tx, i) => {
      const ky = 300 + hash(i) * 160 + Math.sin(t * 1.5 + i) * 14, cols = ['#ff5a8a', '#ffb02e', '#6ad1ff', '#9b63e6'];
      c.save(); c.translate(tx, ky); c.rotate(Math.sin(t * 2 + i) * .15);
      c.fillStyle = cols[((i % 4) + 4) % 4]; c.beginPath(); c.moveTo(0, -36); c.lineTo(26, 0); c.lineTo(0, 44); c.lineTo(-26, 0); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -36); c.lineTo(0, 44); c.moveTo(-26, 0); c.lineTo(26, 0); c.stroke();
      c.strokeStyle = 'rgba(80,80,80,.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 44); c.quadraticCurveTo(-30, 200, 10, 420); c.stroke();
      for (let k = 0; k < 3; k++) { c.fillStyle = cols[(k + i + 8) % 4]; c.beginPath(); c.ellipse(-4 + Math.sin(t * 3 + k) * 6, 62 + k * 18, 6, 3, .6, 0, TAU); c.fill(); }
      c.restore();
    }, .3);
  },
  ocean(c, VW, cam, th, t) {
    const [a, b] = th.farCols;
    c.fillStyle = a; c.fillRect(0, 690, VW, 310);
    c.fillStyle = b; c.fillRect(0, 760, VW, 300);
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3;
    every(cam, VW, .2, 110, (tx, i) => { const yy = 712 + (i % 3) * 18; c.beginPath(); c.moveTo(tx, yy); c.quadraticCurveTo(tx + 15, yy - 6, tx + 30, yy); c.stroke(); }, .2);
    // a far-away ship and spouting whales
    every(cam, VW, .1, 900, (tx, i) => { c.fillStyle = '#e8eef5'; c.fillRect(tx, 672, 80, 18); c.fillStyle = '#c0392b'; c.fillRect(tx + 50, 652, 14, 22); c.fillStyle = '#34495e'; c.beginPath(); c.moveTo(tx - 10, 690); c.lineTo(tx + 96, 690); c.lineTo(tx + 86, 704); c.lineTo(tx, 704); c.fill(); }, .3);
    every(cam, VW, .22, 600, (tx, i) => { const k = (Math.sin(t * 1.2 + i) + 1) / 2; c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(tx, 735 - k * 40, 8, 18 * k + 2, 0, 0, TAU); c.fill(); c.fillStyle = '#2b5f9a'; c.beginPath(); c.ellipse(tx, 745, 40, 10, 0, Math.PI, TAU); c.fill(); }, .4);
  },
  island(c, VW, cam, th, t) {
    const [a, b] = th.farCols;
    c.fillStyle = '#7a5a9a'; c.fillRect(0, 760, VW, 300);
    // the volcano island, with smoke, and little islands with palms
    const off = cam * .1, span = 2400;
    for (let k = -1; k < VW / span + 2; k++) {
      const vx = k * span - (off % span) + 700;
      c.fillStyle = a; c.beginPath(); c.moveTo(vx - 420, 770); c.quadraticCurveTo(vx - 160, 700, vx - 70, 470); c.lineTo(vx + 70, 470); c.quadraticCurveTo(vx + 160, 700, vx + 420, 770); c.fill();
      c.fillStyle = '#ff7a3a'; c.beginPath(); c.moveTo(vx - 70, 470); c.lineTo(vx - 40, 520); c.lineTo(vx - 10, 480); c.lineTo(vx + 20, 530); c.lineTo(vx + 50, 476); c.lineTo(vx + 70, 470); c.fill();
      for (let s = 0; s < 4; s++) { const pp = (t * .15 + s / 4) % 1; c.globalAlpha = .45 * (1 - pp); c.fillStyle = '#d8c8d8'; c.beginPath(); c.arc(vx + pp * 120, 450 - pp * 260, 30 + pp * 60, 0, TAU); c.fill(); }
      c.globalAlpha = 1;
    }
    every(cam, VW, .25, 640, tx => { c.fillStyle = b; c.beginPath(); c.ellipse(tx, 780, 110, 26, 0, Math.PI, TAU); c.fill(); c.strokeStyle = b; c.lineWidth = 6; c.beginPath(); c.moveTo(tx, 760); c.quadraticCurveTo(tx + 8, 720, tx + 2, 690); c.stroke(); for (const a2 of [-2.6, -2, -1.2, -.5]) { c.beginPath(); c.moveTo(tx + 2, 690); c.quadraticCurveTo(tx + Math.cos(a2) * 30, 690 + Math.sin(a2) * 22, tx + Math.cos(a2) * 50, 700 + Math.sin(a2) * 6); c.stroke(); } }, .3);
    c.fillStyle = 'rgba(255,210,150,.5)'; every(cam, VW, .3, 90, tx => c.fillRect(tx, 800, 40, 3), .2);
  },
  dunes(c, VW, cam, th) {
    const [a, b] = th.farCols;
    layer(c, VW, cam, .12, 740, 60, a, 2.4);
    layer(c, VW, cam, .3, 810, 46, b, 5.2);
    every(cam, VW, .12, 800, (tx, i, h, off) => { const ty = 740 + hillY(tx + off, 2.4, 60); c.fillStyle = 'rgba(150,100,60,.4)'; for (let k = 0; k < 3; k++) { const cx = tx + k * 34; c.beginPath(); c.ellipse(cx, ty - 14, 14, 9, 0, 0, TAU); c.fill(); c.fillRect(cx - 10, ty - 10, 3, 14); c.fillRect(cx + 7, ty - 10, 3, 14); c.beginPath(); c.arc(cx - 16, ty - 22, 5, 0, TAU); c.fill(); } }, .4);
  },
  pyramids(c, VW, cam, th) {
    const [a, b] = th.farCols;
    layer(c, VW, cam, .08, 790, 20, '#b8784e', 1.1, true);
    every(cam, VW, .1, 520, (tx, i, h) => {
      const s = 160 + h * 120, by = 800;
      c.fillStyle = a; c.beginPath(); c.moveTo(tx - s, by); c.lineTo(tx, by - s * .95); c.lineTo(tx + s, by); c.fill();
      c.fillStyle = 'rgba(255,220,170,.35)'; c.beginPath(); c.moveTo(tx, by - s * .95); c.lineTo(tx + s, by); c.lineTo(tx + s * .25, by); c.fill();
      c.strokeStyle = 'rgba(120,70,40,.25)'; c.lineWidth = 2; for (let k = 1; k < 6; k++) { const yy = by - s * .95 * k / 6, hw = s * (1 - k / 6); c.beginPath(); c.moveTo(tx - hw, yy); c.lineTo(tx + hw, yy); c.stroke(); }
    }, .2);
    layer(c, VW, cam, .3, 830, 30, b, 4.4);
  },
  canopy(c, VW, cam, th, t) {
    const [a, b] = th.farCols;
    for (const [p, base, col, r] of [[.12, 700, '#5aa070', 70], [.3, 780, a, 90]]) {
      const off = cam * p;
      c.fillStyle = col; c.fillRect(0, base, VW, 1000 - base);
      for (let x = -((off) % (r * 1.2)) - r; x < VW + r * 2; x += r * 1.2) { const i = Math.round((x + off) / (r * 1.2)); c.beginPath(); c.arc(x, base - hash(i) * 40, r * (.8 + hash(i + 5) * .4), 0, TAU); c.fill(); }
    }
    // vines hanging from the top of the screen
    every(cam, VW, .6, 260, (tx, i, h) => {
      const len = 120 + h * 200, sw = Math.sin(t * 1.2 + i) * 8;
      c.strokeStyle = '#2f6a3a'; c.lineWidth = 5; c.beginPath(); c.moveTo(tx, 0); c.quadraticCurveTo(tx + sw, len / 2, tx + sw * 1.5, len); c.stroke();
      c.fillStyle = '#4caf50'; for (let k = 30; k < len; k += 34) { c.beginPath(); c.ellipse(tx + sw * k / len + (k % 68 ? 8 : -8), k, 9, 5, k % 68 ? .5 : -.5, 0, TAU); c.fill(); }
    }, .3);
  },
  savanna(c, VW, cam, th) {
    const [a, b] = th.farCols;
    layer(c, VW, cam, .12, 790, 16, a, 3.1, true);
    // flat-topped acacia trees and a herd far away
    every(cam, VW, .15, 380, (tx, i, h) => {
      const ty = 800, s = .8 + h * .6;
      c.strokeStyle = '#5a3a20'; c.lineWidth = 6 * s; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx - 4 * s, ty - 60 * s); c.moveTo(tx - 2 * s, ty - 40 * s); c.lineTo(tx + 26 * s, ty - 66 * s); c.stroke();
      c.fillStyle = '#5f7a32'; c.beginPath(); c.ellipse(tx + 6 * s, ty - 72 * s, 70 * s, 16 * s, 0, 0, TAU); c.fill();
    }, .25);
    every(cam, VW, .2, 900, tx => { c.fillStyle = 'rgba(90,60,30,.55)'; for (let k = 0; k < 4; k++) { const ex = tx + k * 46; c.beginPath(); c.ellipse(ex, 806, 22, 11, 0, 0, TAU); c.fill(); c.fillRect(ex - 16, 806, 4, 16); c.fillRect(ex + 12, 806, 4, 16); c.beginPath(); c.ellipse(ex + 24, 796, 8, 6, 0, 0, TAU); c.fill(); } }, .3);
    layer(c, VW, cam, .32, 840, 14, b, 6.1, true);
  },
  mesas(c, VW, cam, th) {
    const [a, b] = th.farCols;
    for (const [p, base, col, s0] of [[.1, 800, '#e8b49a', 130], [.25, 840, a, 170]]) {
      every(cam, VW, p, 560, (tx, i, h) => { const w = s0 * (.8 + h * .7), hh = s0 * (.8 + hash(i + 2) * .9); c.fillStyle = col; c.beginPath(); c.moveTo(tx - w * .6, base); c.lineTo(tx - w * .42, base - hh); c.lineTo(tx + w * .42, base - hh); c.lineTo(tx + w * .6, base); c.fill(); c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(tx - w * .42, base - hh + hh * .3, w * .84, 8); c.fillRect(tx - w * .5, base - hh + hh * .6, w, 8); }, .15);
      c.fillStyle = col; c.fillRect(0, base, VW, 200);
    }
    c.fillStyle = b; c.fillRect(0, 860, VW, 200);
  },
  blossom(c, VW, cam, th, t) {
    const [a, b] = th.farCols;
    // a snowy mountain far away, green hills with pink cherry trees
    const off = cam * .05, span = 2000;
    for (let k = -1; k < VW / span + 2; k++) { const mx = k * span - (off % span) + 900; c.fillStyle = '#b8c8e0'; c.beginPath(); c.moveTo(mx - 500, 760); c.lineTo(mx, 420); c.lineTo(mx + 500, 760); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(mx - 110, 495); c.lineTo(mx, 420); c.lineTo(mx + 110, 495); c.lineTo(mx + 50, 480); c.lineTo(mx, 500); c.lineTo(mx - 50, 482); c.fill(); }
    for (const [p, base, amp, col, seed] of [[.15, 770, 36, a, 1.9], [.35, 830, 28, b, 4.6]]) {
      layer(c, VW, cam, p, base, amp, col, seed);
      every(cam, VW, p, 150, (tx, i, h, off2) => { const ty = base + hillY(tx + off2, seed, amp) + 4, s = (p < .2 ? .6 : 1) * (.8 + h * .5); c.fillStyle = '#7a4a3a'; c.fillRect(tx - 3 * s, ty - 30 * s, 6 * s, 30 * s); c.fillStyle = p < .2 ? '#f4bcd2' : '#f7a8c8'; c.beginPath(); c.arc(tx - 14 * s, ty - 36 * s, 18 * s, 0, TAU); c.arc(tx + 12 * s, ty - 40 * s, 20 * s, 0, TAU); c.arc(tx, ty - 54 * s, 18 * s, 0, TAU); c.fill(); }, .3);
    }
  },
  peaks(c, VW, cam, th) {
    const [a, b] = th.farCols;
    for (const [p, base, col, s0] of [[.08, 780, a, 380], [.2, 830, b, 260]]) {
      every(cam, VW, p, s0 * 1.1, (tx, i, h) => {
        const hh = s0 * (.8 + h * .5), w = s0 * .9;
        c.fillStyle = col; c.beginPath(); c.moveTo(tx - w, base); c.lineTo(tx - w * .2, base - hh * .7); c.lineTo(tx, base - hh); c.lineTo(tx + w * .3, base - hh * .75); c.lineTo(tx + w, base); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(tx - w * .25, base - hh * .66); c.lineTo(tx, base - hh); c.lineTo(tx + w * .3, base - hh * .75); c.lineTo(tx + w * .12, base - hh * .64); c.lineTo(tx, base - hh * .72); c.lineTo(tx - w * .1, base - hh * .6); c.fill();
      }, .05);
      c.fillStyle = col; c.fillRect(0, base, VW, 200);
    }
  },
  cloudbank(c, VW, cam, th, t) {
    const [a, b] = th.farCols;
    every(cam, VW, .1, 340, (tx, i, h) => puff(c, tx, 640 + h * 120, 70 + h * 40, a), .1);
    c.fillStyle = a; c.fillRect(0, 720, VW, 300);
    every(cam, VW, .25, 260, (tx, i, h) => puff(c, tx, 760 + h * 60, 60 + h * 30, b), .05);
    c.fillStyle = b; c.fillRect(0, 800, VW, 300);
    // birds far away
    every(cam, VW, .3, 500, (tx, i) => { const yy = 300 + hash(i) * 200, f = Math.sin(t * 6 + i) * 6; c.strokeStyle = 'rgba(70,90,130,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(tx - 14, yy - f); c.quadraticCurveTo(tx - 6, yy - 6, tx, yy); c.quadraticCurveTo(tx + 6, yy - 6, tx + 14, yy - f); c.stroke(); }, .3);
  },
  craters(c, VW, cam, th, t) {
    const [a, b] = th.farCols;
    // a far-away planet with rings, and grey moon hills with craters
    const off = cam * .03, span = 2600;
    for (let k = -1; k < VW / span + 2; k++) { const px = k * span - (off % span) + 500, py = 330; c.fillStyle = '#e0a868'; c.beginPath(); c.arc(px, py, 50, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,220,170,.8)'; c.lineWidth = 6; c.beginPath(); c.ellipse(px, py, 92, 20, -.3, 0, TAU); c.stroke(); }
    for (const [p, base, amp, col, seed] of [[.12, 780, 40, a, 1.4], [.3, 840, 26, b, 3.9]]) {
      layer(c, VW, cam, p, base, amp, col, seed);
      every(cam, VW, p, 220, (tx, i, h, off2) => { const ty = base + hillY(tx + off2, seed, amp) + 26; c.fillStyle = 'rgba(0,0,30,.2)'; c.beginPath(); c.ellipse(tx, ty, 26 + h * 20, 7, 0, 0, TAU); c.fill(); }, .3);
    }
  }
};

// ---------- the ground ----------
function drawGround(c, VW, cam, th, t, endX) {
  const [top, front, kind] = th.ground;
  if (kind === 'water') {
    // the sea, with rolling waves; a sandy island for the cottage at the end of the level
    const g = c.createLinearGradient(0, GY - 30, 0, 1000); g.addColorStop(0, top); g.addColorStop(1, '#1f6aa8'); c.fillStyle = g;
    c.beginPath(); c.moveTo(0, 1000); for (let x = 0; x <= VW + 40; x += 20) c.lineTo(x, GY - 6 + Math.sin((x + cam) * .02 + t * 2) * 7); c.lineTo(VW + 40, 1000); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 4;
    for (let x = -((cam * 1.0) % 160); x < VW + 160; x += 160) { const yy = GY + 30 + Math.sin(x * .01 + t) * 4; c.beginPath(); c.moveTo(x, yy); c.quadraticCurveTo(x + 25, yy - 10 + Math.sin(t * 3 + x) * 3, x + 50, yy); c.stroke(); }
    const ix = endX - cam;
    if (ix < VW + 700) { c.fillStyle = '#f3d99a'; c.beginPath(); c.ellipse(ix + 210, GY + 30, 420, 70, 0, Math.PI, TAU); c.fill(); c.fillRect(ix - 210, GY + 28, 840, 200); c.fillStyle = '#f8e7b8'; c.beginPath(); c.ellipse(ix + 210, GY + 70, 400, 40, 0, Math.PI, TAU); c.fill(); }
    return;
  }
  c.fillStyle = top; c.beginPath(); c.moveTo(0, 1000);
  if (kind === 'cloud') { for (let x = -((cam) % 90) - 90; x <= VW + 90; x += 90) { c.moveTo(x + 50, GY + 10); c.arc(x + 45, GY + 10 + Math.sin(x * .05) * 4, 52, Math.PI, TAU); } c.fill(); c.fillRect(0, GY + 8, VW, 200); }
  else { for (let x = 0; x <= VW + 40; x += 40) c.lineTo(x, GY - 10 + hillY(x + cam, 7.7, kind === 'street' ? 0 : 10)); c.lineTo(VW + 40, 1000); c.closePath(); c.fill(); }
  c.fillStyle = front; c.beginPath(); c.moveTo(0, 1000);
  for (let x = 0; x <= VW + 40; x += 40) c.lineTo(x, GY + 40 + (kind === 'street' ? 0 : hillY(x * 1.3 + cam * 1.3, 2.2, 8)));
  c.lineTo(VW + 40, 1000); c.closePath(); c.fill();
  if (kind === 'grass') { c.strokeStyle = 'rgba(40,110,40,.45)'; c.lineWidth = 3; for (let x = -((cam) % 60); x < VW + 60; x += 60) { const y = GY + 6 + hillY(x + cam, 7.7, 10) * .3; c.beginPath(); c.moveTo(x, y + 8); c.lineTo(x - 4, y - 6); c.moveTo(x + 6, y + 8); c.lineTo(x + 8, y - 8); c.stroke(); } }
  if (kind === 'street') { c.fillStyle = 'rgba(255,214,90,.8)'; for (let x = -((cam) % 160); x < VW + 160; x += 160) c.fillRect(x, GY + 70, 70, 8); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(0, GY + 34, VW, 6); }
  if (kind === 'ice') { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; for (let x = -((cam) % 240); x < VW + 240; x += 240) { c.beginPath(); c.moveTo(x, GY + 60); c.lineTo(x + 100, GY + 52); c.stroke(); } }
  if (kind === 'sand') { c.fillStyle = 'rgba(190,140,80,.35)'; for (let x = -((cam) % 70); x < VW + 70; x += 70) { c.beginPath(); c.arc(x + hash(Math.round((x + cam) / 70)) * 40, GY + 50 + hash(Math.round((x + cam) / 70) + 1) * 40, 3, 0, TAU); c.fill(); } }
  if (kind === 'rock') { c.strokeStyle = 'rgba(120,60,30,.35)'; c.lineWidth = 4; for (let x = -((cam) % 120); x < VW + 120; x += 120) { c.beginPath(); c.moveTo(x, GY + 30); c.lineTo(x + 60, GY + 30); c.stroke(); } }
  if (kind === 'moon') { c.fillStyle = 'rgba(80,80,110,.3)'; for (let x = -((cam) % 180); x < VW + 180; x += 180) { const i = Math.round((x + cam) / 180); c.beginPath(); c.ellipse(x + hash(i) * 80, GY + 40 + hash(i + 1) * 40, 30 + hash(i + 2) * 26, 8, 0, 0, TAU); c.fill(); } }
}

// ---------- things drifting down (in screen space) ----------
const flakes = []; { const r = rng(21); for (let i = 0; i < 70; i++) flakes.push({ x: r() * 2400, y: r() * 1000, z: 0.3 + r() * 0.7, ph: r() * TAU }); }
function drawFall(c, VW, dt, push, kind) {
  if (kind === 'none') return;
  for (const f of flakes) {
    const sand = kind === 'sand', fall = sand ? 6 : kind === 'sparkle' ? 8 : 30 + f.z * 50;
    f.y += fall * dt; f.x -= (push * f.z * 0.9 + (sand ? 140 : 10)) * dt; f.ph += dt;
    if (f.y > 1010) { f.y = -10; f.x = Math.random() * VW; }
    if (f.x < -10) f.x += VW + 20; if (f.x > VW + 10) f.x -= VW + 20;
    const x = f.x + Math.sin(f.ph) * 6;
    if (kind === 'snow') { c.fillStyle = '#fff'; c.globalAlpha = 0.35 + f.z * 0.55; c.beginPath(); c.arc(x, f.y, 1.5 + f.z * 3, 0, TAU); c.fill(); }
    else if (kind === 'petals' || kind === 'leaves') { c.fillStyle = kind === 'petals' ? '#ffc0da' : '#6fbf5a'; c.globalAlpha = .5 + f.z * .5; c.save(); c.translate(x, f.y); c.rotate(f.ph * 2); c.beginPath(); c.ellipse(0, 0, 3 + f.z * 4, 2 + f.z * 2, 0, 0, TAU); c.fill(); c.restore(); }
    else if (kind === 'sand') { c.fillStyle = '#e8c88a'; c.globalAlpha = .25 + f.z * .35; c.fillRect(x, f.y, 6 + f.z * 10, 2); }
    else if (kind === 'sparkle') { c.fillStyle = '#fff'; c.globalAlpha = (.3 + .7 * Math.abs(Math.sin(f.ph * 2))) * f.z; starPath(c, x, f.y, 2 + f.z * 4, 4, .3); c.fill(); }
  }
  c.globalAlpha = 1;
}

// ---------- tall things on the ground ----------
// prof: how wide (as a share of its height) the bump circles are at 86%, 66%, 46% and 26% of the height,
// so each looks-different obstacle still bumps fairly. Drawn with the base at (x, GY + 6).
const TALL = {
  pine: { prof: [.07, .115, .16, .205], draw(c, h, t, th) {
    c.fillStyle = '#5a3f2e'; c.fillRect(-10, -h * 0.12, 20, h * 0.14);
    for (let i = 0; i < 4; i++) {
      const top = -h + i * h * 0.21, bot = top + h * 0.38, wd = h * (0.16 + i * 0.07);
      c.fillStyle = '#2f5a44'; c.beginPath(); c.moveTo(0, top); c.lineTo(-wd, bot); c.lineTo(wd, bot); c.fill();
      if (th.snowy) { c.fillStyle = '#f3f9ff'; c.beginPath(); c.moveTo(0, top); c.lineTo(-wd * 0.6, top + h * 0.2); c.quadraticCurveTo(0, top + h * 0.16, wd * 0.6, top + h * 0.2); c.fill(); }
    } } },
  tree: { prof: [.16, .2, .12, .05], draw(c, h) {
    c.fillStyle = '#7a5232'; c.beginPath(); c.moveTo(-14, 0); c.lineTo(-8, -h * .55); c.lineTo(8, -h * .55); c.lineTo(14, 0); c.fill();
    for (const [ox, oy, r, col] of [[-h * .12, -h * .62, h * .17, '#3f8f3a'], [h * .12, -h * .66, h * .17, '#3f8f3a'], [0, -h * .8, h * .2, '#4caf50'], [-h * .05, -h * .62, h * .15, '#55b84f']]) { c.fillStyle = col; c.beginPath(); c.arc(ox, oy, r, 0, TAU); c.fill(); }
    c.fillStyle = '#e53935'; for (const [ox, oy] of [[-h * .1, -h * .72], [h * .1, -h * .8], [h * .02, -h * .62], [-h * .16, -h * .58]]) { c.beginPath(); c.arc(ox, oy, 7, 0, TAU); c.fill(); }
  } },
  tower: { prof: [.13, .13, .13, .13], draw(c, h, t) {
    const w = h * .26;
    c.fillStyle = '#3c4a7a'; c.fillRect(-w / 2, -h, w, h);
    c.fillStyle = '#2c3866'; c.fillRect(w * .1, -h, w * .4, h);
    c.fillStyle = '#4a5a90'; c.fillRect(-w / 2 - 6, -h - 10, w + 12, 14);
    for (let y = -h + 24; y < -16; y += 30) for (let x = -w / 2 + 10; x < w / 2 - 14; x += 22) { c.fillStyle = hash(Math.round(x * 7 + y)) > .35 ? '#ffd877' : '#26325c'; c.fillRect(x, y, 12, 16); }
    c.fillStyle = '#ff5a5a'; c.globalAlpha = .5 + .5 * Math.sin(t * 3); c.beginPath(); c.arc(0, -h - 26, 6, 0, TAU); c.fill(); c.globalAlpha = 1; c.fillStyle = '#8a94b8'; c.fillRect(-2, -h - 26, 4, 18);
  } },
  palm: { prof: [.18, .06, .05, .05], draw(c, h, t) {
    c.strokeStyle = '#9a6a3a'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(h * .12, -h * .5, h * .02, -h * .86); c.stroke();
    c.strokeStyle = 'rgba(90,60,30,.4)'; c.lineWidth = 3; for (let k = 1; k < 9; k++) { const y = -h * .1 * k; c.beginPath(); c.moveTo(-9 + h * .06 * Math.sin(k / 3), y); c.lineTo(9 + h * .06 * Math.sin(k / 3), y + 6); c.stroke(); }
    c.save(); c.translate(h * .02, -h * .86); const sw = Math.sin(t * 1.5) * .06;
    c.fillStyle = '#2e9a4a'; for (const a of [-2.9, -2.3, -1.6, -.9, -.3, .3]) { c.save(); c.rotate(a + sw); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(h * .12, -h * .1, h * .26, h * .05); c.quadraticCurveTo(h * .12, -h * .02, 0, 6); c.fill(); c.restore(); }
    c.fillStyle = '#6a4a2a'; for (const [ox, oy] of [[-8, 10], [8, 12], [0, 18]]) { c.beginPath(); c.arc(ox, oy, 9, 0, TAU); c.fill(); }
    c.restore();
  } },
  cactus: { prof: [.06, .14, .14, .06], draw(c, h) {
    const w = h * .11;
    c.fillStyle = '#3e9a52'; rr(c, -w / 2, -h, w, h + 4, w / 2); c.fill();
    c.lineCap = 'round'; c.strokeStyle = '#3e9a52'; c.lineWidth = w * .8;
    c.beginPath(); c.moveTo(-w / 2, -h * .45); c.lineTo(-w * 1.6, -h * .45); c.lineTo(-w * 1.6, -h * .72); c.stroke();
    c.beginPath(); c.moveTo(w / 2, -h * .6); c.lineTo(w * 1.5, -h * .6); c.lineTo(w * 1.5, -h * .82); c.stroke();
    c.strokeStyle = 'rgba(30,90,50,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -h + 10); c.lineTo(0, -6); c.stroke();
    c.fillStyle = '#ff7aa8'; c.beginPath(); c.arc(0, -h - 4, 9, 0, TAU); c.fill();
  } },
  obelisk: { prof: [.05, .07, .09, .11], draw(c, h) {
    c.fillStyle = '#d9a86a'; c.beginPath(); c.moveTo(-h * .11, 0); c.lineTo(-h * .06, -h * .9); c.lineTo(0, -h); c.lineTo(h * .06, -h * .9); c.lineTo(h * .11, 0); c.fill();
    c.fillStyle = 'rgba(255,240,200,.4)'; c.beginPath(); c.moveTo(0, -h); c.lineTo(h * .06, -h * .9); c.lineTo(h * .11, 0); c.lineTo(h * .02, 0); c.fill();
    c.fillStyle = 'rgba(120,70,30,.45)'; for (let y = -h * .8; y < -20; y += 40) { c.fillRect(-8, y, 16, 6); c.beginPath(); c.arc(0, y + 20, 5, 0, TAU); c.fill(); }
    c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(0, -h); c.lineTo(-h * .03, -h * .95); c.lineTo(h * .03, -h * .95); c.fill();
  } },
  jungle: { prof: [.2, .06, .06, .06], draw(c, h, t, th, seed) {
    c.fillStyle = '#6a4a2a'; c.fillRect(-12, -h * .8, 24, h * .8);
    c.strokeStyle = '#2f6a3a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-10, -h * .78); c.quadraticCurveTo(-30, -h * .4, -14, -h * .2); c.stroke();
    for (const [ox, oy, r, col] of [[-h * .14, -h * .84, h * .13, '#2f7a3a'], [h * .14, -h * .84, h * .13, '#2f7a3a'], [0, -h * .92, h * .15, '#3a9446']]) { c.fillStyle = col; c.beginPath(); c.arc(ox, oy, r, 0, TAU); c.fill(); }
    if (seed % 2) { // a monkey hanging from a branch, swinging
      c.save(); c.translate(h * .14, -h * .76); c.rotate(Math.sin(t * 2) * .3);
      c.strokeStyle = '#7a4a2a'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 34); c.stroke();
      c.fillStyle = '#8a5a34'; c.beginPath(); c.ellipse(0, 50, 14, 18, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(0, 30, 13, 0, TAU); c.fill();
      c.fillStyle = '#f0d0a8'; c.beginPath(); c.ellipse(0, 33, 9, 7, 0, 0, TAU); c.fill();
      c.fillStyle = '#1d1512'; c.beginPath(); c.arc(-4, 28, 2, 0, TAU); c.arc(4, 28, 2, 0, TAU); c.fill();
      c.restore();
    }
  } },
  giraffe: { prof: [.08, .04, .1, .1], draw(c, h, t) {
    const nb = Math.sin(t * 1.5) * .04;
    c.fillStyle = '#e8b04a';
    for (const lx of [-h * .12, -h * .06, h * .08, h * .14]) c.fillRect(lx - 6, -h * .32, 12, h * .32);
    c.beginPath(); c.ellipse(0, -h * .36, h * .2, h * .09, 0, 0, TAU); c.fill();
    c.save(); c.translate(-h * .14, -h * .4); c.rotate(-.25 + nb);
    c.fillRect(-10, -h * .46, 20, h * .48);
    c.fillStyle = '#a0622a'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(0, -h * .1 * k - 20, 6, 0, TAU); c.fill(); }
    c.fillStyle = '#e8b04a'; c.beginPath(); c.ellipse(-8, -h * .48, 24, 14, -.3, 0, TAU); c.fill();
    c.fillStyle = '#a0622a'; c.fillRect(-2, -h * .56, 4, 16); c.fillRect(8, -h * .56, 4, 16);
    c.fillStyle = '#1d1512'; c.beginPath(); c.arc(-12, -h * .5, 3, 0, TAU); c.fill();
    c.restore();
    c.fillStyle = '#a0622a'; for (const [sx, sy] of [[-h * .1, -h * .38], [h * .02, -h * .4], [h * .12, -h * .36], [-h * .02, -h * .32]]) { c.beginPath(); c.arc(sx, sy, 9, 0, TAU); c.fill(); }
  } },
  spire: { prof: [.06, .1, .14, .18], draw(c, h, t, th) {
    c.fillStyle = th.snowy ? '#5f6b80' : '#8e3e22'; c.beginPath(); c.moveTo(-h * .22, 0); c.lineTo(-h * .12, -h * .5); c.lineTo(-h * .06, -h * .85); c.lineTo(0, -h); c.lineTo(h * .07, -h * .8); c.lineTo(h * .14, -h * .45); c.lineTo(h * .22, 0); c.fill();
    c.fillStyle = th.snowy ? 'rgba(255,255,255,.95)' : 'rgba(255,200,160,.35)';
    if (th.snowy) { c.beginPath(); c.moveTo(-h * .065, -h * .84); c.lineTo(0, -h); c.lineTo(h * .07, -h * .8); c.lineTo(h * .02, -h * .84); c.fill(); }
    else { c.fillRect(-h * .14, -h * .4, h * .3, 10); c.fillRect(-h * .09, -h * .7, h * .18, 8); }
  } },
  cherry: { prof: [.18, .2, .08, .05], draw(c, h) {
    c.fillStyle = '#6a3f30'; c.beginPath(); c.moveTo(-12, 0); c.lineTo(-6, -h * .5); c.lineTo(6, -h * .5); c.lineTo(12, 0); c.fill();
    c.strokeStyle = '#6a3f30'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, -h * .45); c.lineTo(-h * .14, -h * .62); c.moveTo(0, -h * .5); c.lineTo(h * .12, -h * .66); c.stroke();
    for (const [ox, oy, r] of [[-h * .15, -h * .66, h * .15], [h * .14, -h * .7, h * .15], [0, -h * .8, h * .18], [-h * .02, -h * .62, h * .13]]) { c.fillStyle = '#f7a8c8'; c.beginPath(); c.arc(ox, oy, r, 0, TAU); c.fill(); }
    c.fillStyle = '#ffd6e6'; for (const [ox, oy] of [[-h * .1, -h * .74], [h * .08, -h * .82], [h * .16, -h * .66], [-h * .18, -h * .6]]) { c.beginPath(); c.arc(ox, oy, 9, 0, TAU); c.fill(); }
  } },
  pillar: { prof: [.14, .16, .16, .16], draw(c, h, t) {
    // a tall stack of fluffy cloud
    for (let k = 0; k < 5; k++) { const y = -h * (.1 + k * .2), r = h * (.17 - k * .005); c.fillStyle = 'rgba(110,140,190,.35)'; c.beginPath(); c.arc(-r * .5, y + 6, r * .84, 0, TAU); c.arc(r * .5, y, r * .89, 0, TAU); c.fill(); c.fillStyle = k % 2 ? '#dfe8f8' : '#cfdcf2'; c.beginPath(); c.arc(-r * .5, y, r * .8, 0, TAU); c.arc(r * .5, y - 6, r * .85, 0, TAU); c.fill(); }
    c.fillStyle = '#9fb3d1'; c.beginPath(); c.arc(-14, -h * .86, 4, 0, TAU); c.arc(14, -h * .86, 4, 0, TAU); c.fill();
  } },
  lighthouse: { prof: [.07, .09, .1, .11], draw(c, h, t) {
    c.fillStyle = '#7a6a5a'; c.beginPath(); c.ellipse(0, 0, h * .2, 24, 0, Math.PI, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-h * .11, -10); c.lineTo(-h * .07, -h * .82); c.lineTo(h * .07, -h * .82); c.lineTo(h * .11, -10); c.fill();
    c.fillStyle = '#e53935'; for (let k = 0; k < 3; k++) { const y0 = -h * (.15 + k * .25); const w0 = h * (.1 - k * .012); c.fillRect(-w0, y0 - h * .1, w0 * 2, h * .1); }
    c.fillStyle = '#2c3e50'; c.fillRect(-h * .08, -h * .92, h * .16, h * .1);
    c.fillStyle = '#ffe680'; c.fillRect(-h * .055, -h * .9, h * .11, h * .07);
    c.fillStyle = '#e53935'; c.beginPath(); c.moveTo(-h * .1, -h * .92); c.lineTo(0, -h * 1.0); c.lineTo(h * .1, -h * .92); c.fill();
    c.save(); c.globalAlpha = .25 + .15 * Math.sin(t * 2); c.fillStyle = '#fff5b0'; c.beginPath(); c.moveTo(0, -h * .86); c.lineTo(-260, -h * .96); c.lineTo(-260, -h * .76); c.fill(); c.restore();
  } },
  moonrock: { prof: [.08, .12, .15, .18], draw(c, h) {
    c.fillStyle = '#8a8aa0'; c.beginPath(); c.moveTo(-h * .22, 0); c.quadraticCurveTo(-h * .2, -h * .6, -h * .04, -h); c.quadraticCurveTo(h * .1, -h * .7, h * .22, 0); c.fill();
    c.fillStyle = 'rgba(60,60,90,.35)'; for (const [ox, oy, r] of [[-h * .06, -h * .3, 14], [h * .05, -h * .55, 10], [-h * .02, -h * .78, 8]]) { c.beginPath(); c.arc(ox, oy, r, 0, TAU); c.fill(); }
    // a little flag at the top
    c.strokeStyle = '#ddd'; c.lineWidth = 4; c.beginPath(); c.moveTo(-h * .04, -h); c.lineTo(-h * .04, -h - 50); c.stroke();
    c.fillStyle = '#ff78b2'; c.beginPath(); c.moveTo(-h * .04, -h - 50); c.lineTo(-h * .04 + 36, -h - 40); c.lineTo(-h * .04, -h - 30); c.fill();
  } }
};

// ---------- flying things that come toward her ----------
const BIRDS = {
  goose: ['#fff', '#dfe7ef', '#f39a3c'], gull: ['#fff', '#cfd6de', '#f2b33a', '#3a3a3a'], pigeon: ['#9aa3b8', '#7d8699', '#e0a35a'],
  parrot: ['#e53935', '#2f7fd8', '#ffd23f', '#43a047'], hawk: ['#a0703a', '#7a5028', '#f2c14e'], bluebird: ['#4a90e2', '#3a78c8', '#f6a23c']
};
function drawFlyer(c, kind, x, y, t) {
  c.save(); c.translate(x, y);
  if (kind === 'comet') {
    const g = c.createLinearGradient(0, 0, 140, 0); g.addColorStop(0, 'rgba(255,240,180,.9)'); g.addColorStop(1, 'rgba(255,240,180,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(0, -22); c.lineTo(150, -6); c.lineTo(150, 6); c.lineTo(0, 22); c.fill();
    c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.fill(); c.fillStyle = '#ffd86a'; c.beginPath(); c.arc(-4, -3, 17, 0, TAU); c.fill();
    c.fillStyle = '#7a5a2a'; c.beginPath(); c.arc(-10, -4, 3, 0, TAU); c.arc(2, -4, 3, 0, TAU); c.fill();
    c.strokeStyle = '#7a5a2a'; c.lineWidth = 2.5; c.beginPath(); c.arc(-4, 4, 6, .2, Math.PI - .2); c.stroke();
    c.restore(); return;
  }
  const col = BIRDS[kind] || BIRDS.goose, fl = Math.sin(t * 9);
  c.lineJoin = 'round';
  c.fillStyle = col[1]; c.beginPath(); c.moveTo(8, -2); c.quadraticCurveTo(30, -30 * fl - 4, 46, -46 * fl); c.quadraticCurveTo(30, -8, 20, 4); c.fill();
  c.fillStyle = col[0]; c.beginPath(); c.ellipse(10, 4, 34, 16, 0, 0, TAU); c.fill();
  c.strokeStyle = col[0]; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-26, -6, kind === 'goose' ? -40 : -32, kind === 'goose' ? -14 : -8); c.stroke();
  const hx = kind === 'goose' ? -42 : -34, hy = kind === 'goose' ? -16 : -10;
  c.fillStyle = kind === 'parrot' ? col[2] : col[0]; c.beginPath(); c.arc(hx, hy, 11, 0, TAU); c.fill();
  c.fillStyle = col[2]; c.beginPath(); c.moveTo(hx - 8, hy - 2); c.lineTo(hx - 22, hy + 3); c.lineTo(hx - 8, hy + 5); c.fill();
  c.fillStyle = '#1d1512'; c.beginPath(); c.arc(hx - 2, hy - 3, 2.4, 0, TAU); c.fill();
  c.fillStyle = kind === 'parrot' ? col[3] : col[0]; c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(22, 30 * fl, 36, 40 * fl + 4); c.quadraticCurveTo(28, 6, 22, 2); c.fill();
  if (kind === 'gull') { c.fillStyle = col[3]; c.beginPath(); c.arc(36, 40 * fl + 4, 5, 0, TAU); c.fill(); }
  c.fillStyle = kind === 'parrot' ? col[1] : col[1]; c.beginPath(); c.moveTo(42, 2); c.lineTo(kind === 'parrot' ? 70 : 54, -4); c.lineTo(kind === 'parrot' ? 68 : 52, 8); c.fill();
  c.restore();
}
// things that bob up and down (instead of a bouncy cloud): a leaping whale, a beach ball, a hot-air balloon
function drawBob(c, kind, x, y, t, vy) {
  c.save(); c.translate(x, y);
  if (kind === 'whale') {
    c.rotate(Math.max(-.5, Math.min(.5, vy / 400)));
    c.fillStyle = '#3a6ea8'; c.beginPath(); c.ellipse(0, 0, 90, 46, 0, 0, TAU); c.fill();
    c.fillStyle = '#dbe8f4'; c.beginPath(); c.ellipse(-6, 20, 70, 24, 0, 0, Math.PI); c.fill();
    c.fillStyle = '#3a6ea8'; c.beginPath(); c.moveTo(80, -6); c.quadraticCurveTo(120, -40, 140, -36); c.quadraticCurveTo(118, -10, 140, 16); c.quadraticCurveTo(116, 10, 80, 8); c.fill();
    c.beginPath(); c.ellipse(10, 30, 26, 10, .5, 0, TAU); c.fill();
    c.fillStyle = '#1d1512'; c.beginPath(); c.arc(-56, -4, 5, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-54, -6, 1.8, 0, TAU); c.fill();
    c.strokeStyle = '#1d3a6a'; c.lineWidth = 3; c.beginPath(); c.arc(-62, 10, 12, .3, 1.4); c.stroke();
    c.fillStyle = 'rgba(255,140,170,.5)'; c.beginPath(); c.arc(-46, 12, 7, 0, TAU); c.fill();
    const sp = (t * 1.6) % 1; c.fillStyle = `rgba(220,240,255,${.8 * (1 - sp)})`; for (const dx of [-12, 0, 12]) { c.beginPath(); c.arc(-30 + dx * (1 + sp), -50 - sp * 50, 6, 0, TAU); c.fill(); }
  } else if (kind === 'ball') {
    c.rotate(t * 2);
    const cols = ['#e53935', '#fff', '#2f7fd8', '#fff', '#ffd23f', '#fff'];
    for (let i = 0; i < 6; i++) { c.fillStyle = cols[i]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 56, i * TAU / 6, (i + 1) * TAU / 6); c.fill(); }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fill();
  } else if (kind === 'balloon') {
    c.translate(0, -20);
    const cols = ['#e53935', '#ffd23f', '#2f7fd8', '#43a047'];
    c.save(); c.beginPath(); c.arc(0, 0, 62, 0, TAU); c.clip(); for (let i = 0; i < 6; i++) { c.fillStyle = cols[i % 4]; c.fillRect(-62 + i * 21, -62, 21, 124); } c.restore();
    c.strokeStyle = '#6a4a3a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-40, 46); c.lineTo(-14, 86); c.moveTo(40, 46); c.lineTo(14, 86); c.stroke();
    c.fillStyle = '#8a5a34'; rr(c, -18, 84, 36, 24, 5); c.fill();
  }
  c.restore();
}
const CLOUD = {
  night: ['#9fb3d1', '#b4c6e0', '#c3d3ea', '#5a6f92'], day: ['#e8f0fb', '#f4f8ff', '#ffffff', '#7a8aa8'], sunset: ['#d8a8c8', '#ecc0d4', '#f8d6e0', '#7a5a7a'],
  sand: ['#d8b47a', '#e4c48c', '#efd6a4', '#8a6a3a'], storm: ['#7d8699', '#8e97aa', '#a1a9ba', '#3f4659'], space: ['#5a5a8a', '#6e6e9e', '#8484b0', '#2a2a4a']
};

// ---------- the friendly animals who open the cottage doors ----------
// About 120 units tall, standing at (x, y); k grows from 0 to 1 as the door opens.
const PETS = {
  cat: ['#9aa3ad', '#c9cfd6'], puppy: ['#c08a5a', '#f1dcc4'], owl: ['#9b7452', '#e8d2b4'], bunny: ['#f4f1ee', '#ffd9e4'],
  penguin: ['#2c3440', '#ffffff'], cow: ['#ffffff', '#f6c6c6'], raccoon: ['#8a8f98', '#e6e6e6'], seal: ['#8c9aa8', '#c6d0da'], otter: ['#8a5a3a', '#e0c0a0'],
  parrot: ['#43a047', '#ffd23f'], camel: ['#d6a35a', '#f0d0a0'], fox: ['#f0a860', '#fff4e6'], monkey: ['#8a5a34', '#f0d0a8'], lion: ['#e8b04a', '#f6dca0'],
  goat: ['#e8e2d6', '#f6f2ea'], panda: ['#ffffff', '#ffffff'], yeti: ['#f4f8ff', '#cfe6ff'], unicorn: ['#ffffff', '#ffe0f0'], alien: ['#7ed957', '#c8f5b0']
};
function drawPet(c, kind, x, y, k, t) {
  const col = PETS[kind] || PETS.cat;
  c.save(); c.translate(x, y + (1 - k) * 30); c.scale(k, k);
  const bob = Math.sin(t * 4) * 3;
  // body
  c.fillStyle = col[0]; c.beginPath(); c.ellipse(0, -40, 34, 40, 0, 0, TAU); c.fill();
  c.fillStyle = col[1]; c.beginPath(); c.ellipse(0, -32, 20, 28, 0, 0, TAU); c.fill();
  if (kind === 'cow') { c.fillStyle = '#2a2a2a'; c.beginPath(); c.ellipse(-20, -56, 11, 9, .4, 0, TAU); c.ellipse(22, -30, 9, 12, 0, 0, TAU); c.fill(); }
  if (kind === 'panda') { c.fillStyle = '#2a2a2a'; c.beginPath(); c.ellipse(0, -58, 34, 12, 0, 0, TAU); c.fill(); }
  if (kind === 'penguin') { c.fillStyle = '#f2a23c'; c.beginPath(); c.ellipse(-12, -2, 12, 5, 0, 0, TAU); c.ellipse(12, -2, 12, 5, 0, 0, TAU); c.fill(); }
  // waving paw (a wing or flipper for some)
  c.save(); c.translate(30, -60); c.rotate(-0.6 + Math.sin(t * 8) * 0.5); c.fillStyle = kind === 'panda' ? '#2a2a2a' : kind === 'parrot' ? '#2f7fd8' : col[0]; rr(c, -8, -34, 16, 36, 8); c.fill(); c.restore();
  // head
  c.translate(0, -100 + bob);
  const H = col[0], E = (s, f) => { for (const q of [-1, 1]) { c.beginPath(); f(q); c.fill(); } };
  if (kind === 'cat' || kind === 'fox') { c.fillStyle = H; E(0, s => { c.moveTo(s * 34, -14); c.lineTo(s * (kind === 'fox' ? 40 : 30), kind === 'fox' ? -66 : -48); c.lineTo(s * 8, -30); }); if (kind === 'fox') { c.fillStyle = '#fff4e6'; E(0, s => { c.moveTo(s * 30, -20); c.lineTo(s * 34, -54); c.lineTo(s * 14, -30); }); } }
  if (kind === 'bunny') { for (const s of [-1, 1]) { c.save(); c.rotate(s * 0.18); c.fillStyle = col[0]; c.beginPath(); c.ellipse(s * 14, -56, 11, 34, 0, 0, TAU); c.fill(); c.fillStyle = col[1]; c.beginPath(); c.ellipse(s * 14, -56, 5, 24, 0, 0, TAU); c.fill(); c.restore(); } }
  if (kind === 'owl') { c.fillStyle = H; E(0, s => { c.moveTo(s * 34, -12); c.lineTo(s * 30, -40); c.lineTo(s * 14, -28); }); }
  if (kind === 'cow' || kind === 'goat') { c.fillStyle = kind === 'cow' ? '#f2e2c0' : '#b8a888'; E(0, s => { c.moveTo(s * 18, -28); c.quadraticCurveTo(s * 40, -50, s * 34, -62); c.quadraticCurveTo(s * 30, -44, s * 10, -32); }); c.fillStyle = H; E(0, s => c.ellipse(s * 40, -8, 14, 8, s * .4, 0, TAU)); }
  if (kind === 'raccoon' || kind === 'panda' || kind === 'lion' || kind === 'monkey' || kind === 'otter' || kind === 'seal' || kind === 'yeti') {
    if (kind === 'lion') { c.fillStyle = '#c0742a'; for (let a = 0; a < 12; a++) { c.beginPath(); c.arc(Math.cos(a / 12 * TAU) * 38, Math.sin(a / 12 * TAU) * 38, 16, 0, TAU); c.fill(); } }
    if (kind === 'yeti') { c.fillStyle = H; for (let a = 0; a < 10; a++) { c.beginPath(); c.arc(Math.cos(a / 10 * TAU) * 34, Math.sin(a / 10 * TAU) * 34 - 4, 12, 0, TAU); c.fill(); } }
    if (kind !== 'seal' && kind !== 'yeti' && kind !== 'lion') { c.fillStyle = kind === 'panda' ? '#2a2a2a' : kind === 'monkey' ? '#f0d0a8' : H; E(0, s => c.arc(s * 30, -26, kind === 'monkey' ? 0 : 12, 0, TAU)); }
    if (kind === 'monkey') { c.fillStyle = H; E(0, s => c.arc(s * 38, -2, 12, 0, TAU)); c.fillStyle = '#f0d0a8'; E(0, s => c.arc(s * 38, -2, 6, 0, TAU)); }
    if (kind === 'lion') { c.fillStyle = H; E(0, s => c.arc(s * 26, -28, 10, 0, TAU)); }
  }
  if (kind === 'camel') { c.fillStyle = H; E(0, s => c.ellipse(s * 26, -30, 7, 10, s * .3, 0, TAU)); }
  if (kind === 'unicorn') { c.fillStyle = H; E(0, s => { c.moveTo(s * 26, -22); c.lineTo(s * 30, -50); c.lineTo(s * 10, -32); });
    c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-7, -32); c.lineTo(0, -78); c.lineTo(7, -32); c.fill();
    const mane = ['#ff78b2', '#9b63e6', '#6ad1ff', '#ffd23f']; mane.forEach((m, i) => { c.fillStyle = m; c.beginPath(); c.arc(-22 - i * 6, -20 + i * 12, 12, 0, TAU); c.fill(); }); }
  if (kind === 'alien') { c.strokeStyle = H; c.lineWidth = 4; E(0, s => {}); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 12, -30); c.lineTo(s * 22, -62); c.stroke(); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(s * 22, -64, 7, 0, TAU); c.fill(); } }
  if (kind === 'parrot') { c.fillStyle = '#e53935'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(-6 + i * 6, -36 - i * 4, 5, 14, -.3 + i * .3, 0, TAU); c.fill(); } }
  c.fillStyle = kind === 'parrot' ? '#43a047' : H; c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.fill();
  if (kind === 'puppy') { c.fillStyle = '#8a5a34'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 36, 6, 12, 26, s * -0.3, 0, TAU); c.fill(); } }
  if (kind === 'owl') { c.fillStyle = col[1]; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 14, -2, 15, 0, TAU); c.fill(); } }
  if (kind === 'penguin') { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 6, 26, 26, 0, 0, TAU); c.fill(); }
  if (kind === 'raccoon') { c.fillStyle = '#3a3e46'; c.beginPath(); c.ellipse(0, -2, 34, 11, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 14, 16, 12, 0, 0, TAU); c.fill(); }
  if (kind === 'panda') { c.fillStyle = '#2a2a2a'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 14, -2, 11, 13, s * .5, 0, TAU); c.fill(); } }
  if (kind === 'monkey') { c.fillStyle = '#f0d0a8'; c.beginPath(); c.ellipse(-9, -4, 14, 16, 0, 0, TAU); c.ellipse(9, -4, 14, 16, 0, 0, TAU); c.ellipse(0, 14, 20, 14, 0, 0, TAU); c.fill(); }
  if (kind === 'yeti') { c.fillStyle = '#9ec8f0'; c.beginPath(); c.ellipse(0, 6, 24, 22, 0, 0, TAU); c.fill(); }
  if (kind === 'fox') { c.fillStyle = '#fff4e6'; c.beginPath(); c.moveTo(-34, 4); c.quadraticCurveTo(0, 40, 34, 4); c.quadraticCurveTo(0, 18, -34, 4); c.fill(); }
  // muzzle, eyes, nose or beak, cheeks
  const beak = kind === 'owl' || kind === 'parrot' || kind === 'penguin';
  if (!beak && kind !== 'alien' && kind !== 'monkey' && kind !== 'raccoon' && kind !== 'yeti') { c.fillStyle = kind === 'cow' ? '#f6c6c6' : kind === 'unicorn' ? '#ffe0f0' : col[1]; c.beginPath(); c.ellipse(0, 14, kind === 'cow' || kind === 'camel' ? 24 : 18, 13, 0, 0, TAU); c.fill(); }
  const big = kind === 'owl' || kind === 'alien';
  c.fillStyle = '#1d1512'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 14, -2, big ? 8 : 5.5, 0, TAU); c.fill(); }
  c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 14 + 2, -4, 2, 0, TAU); c.fill(); }
  if (beak) { c.fillStyle = kind === 'parrot' ? '#3a3a3a' : '#f2b33a'; c.beginPath(); c.moveTo(-7, 6); c.lineTo(7, 6); c.lineTo(0, 20); c.fill(); }
  else if (kind === 'alien') { c.strokeStyle = '#2a6a2a'; c.lineWidth = 3; c.beginPath(); c.arc(0, 12, 10, .2, Math.PI - .2); c.stroke(); }
  else {
    c.fillStyle = kind === 'puppy' || kind === 'raccoon' || kind === 'otter' || kind === 'seal' || kind === 'fox' ? '#3a2418' : kind === 'cow' ? '#d89a9a' : '#f08aa8';
    c.beginPath(); c.ellipse(0, 9, 6, 4.5, 0, 0, TAU); c.fill();
    c.strokeStyle = '#5a3a2a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 13); c.quadraticCurveTo(-6, 20, -10, 16); c.moveTo(0, 13); c.quadraticCurveTo(6, 20, 10, 16); c.stroke();
  }
  if (kind === 'cat' || kind === 'seal' || kind === 'otter' || kind === 'raccoon') { c.strokeStyle = 'rgba(60,60,70,.7)'; c.lineWidth = 1.6; for (const s of [-1, 1]) for (const d of [-4, 3]) { c.beginPath(); c.moveTo(s * 14, 12 + d / 2); c.lineTo(s * 36, 8 + d); c.stroke(); } }
  c.fillStyle = 'rgba(255,140,170,.45)'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 22, 10, 6, 0, TAU); c.fill(); }
  c.restore();
}

window.BHW = { THEMES, paintSky, FAR, drawGround, drawFall, TALL, drawFlyer, drawBob, CLOUD, PETS, drawPet };
})();
