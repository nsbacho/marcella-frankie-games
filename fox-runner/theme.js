// Theme for Run, Baby Fox, Run!: the fox, berries, the golden acorn, hats and scarves.
// The game itself lives in ../runner/engine.js, shared with the other runner games.
Runner.game(({ TAU, rr, star }) => {
const HATS = [
  { id: 'h0', name: 'No hat', cost: 0 }, { id: 'h1', name: 'Flower crown', cost: 15 },
  { id: 'h2', name: 'Pink bow', cost: 30 }, { id: 'h3', name: 'Party hat', cost: 50 },
  { id: 'h4', name: 'Bobble hat', cost: 80 }, { id: 'h5', name: 'Star wizard', cost: 150 },
  { id: 'h6', name: 'Golden crown', cost: 250 }];
const SCARVES = [
  { id: 's0', name: 'Sage bow', cost: 0 }, { id: 'sn', name: 'No scarf', cost: 0 }, { id: 's1', name: 'Red scarf', cost: 10 },
  { id: 's2', name: 'Blue stripes', cost: 35 }, { id: 's3', name: 'Leafy green', cost: 60 },
  { id: 's4', name: 'Rainbow', cost: 120 }];

// ---------- fox drawing ----------
// Drawn to look like the real Baby Fox stuffed animal: bright orange plush, white muzzle, cheeks and chest,
// big ears with pale pink insides, small black eyes and nose, orange legs with white paws,
// a fluffy tail with a big white tip, and its own sage-green scarf tied in a bow.
const ORANGE = '#f26b21', ORANGE_D = '#d9561a', WHITE = '#fffaf6', PAW = '#f3ece6', EAR_IN = '#f8dcd8', INK = '#1f1512';
function leg(c, x, y, a, far) {
  c.save(); c.translate(x, y); c.rotate(a);
  c.fillStyle = far ? ORANGE_D : ORANGE; rr(c, -6, -4, 12, 21, 6); c.fill();
  c.fillStyle = far ? PAW : WHITE; c.beginPath(); c.ellipse(0, 15, 6.4, 4.6, 0, 0, TAU); c.fill();
  c.restore();
}
function drawFox(c, x, y, k, o) {
  const t = o.t || 0, rp = o.rp || 0, air = o.air, face = o.face || 'happy';
  c.save(); c.translate(x, y); c.scale(k, k);
  if (o.sit) c.translate(0, 4);
  const bob = air || o.sit ? 0 : -Math.abs(Math.sin(rp)) * 4;
  c.translate(0, bob);
  // tail: fluffy, with a big white tip
  c.save(); c.translate(-24, -30);
  c.rotate(-0.3 + Math.sin(t * 7) * 0.14 + (air ? -0.25 : 0) + (o.sit ? 0.5 : 0));
  c.fillStyle = ORANGE; c.beginPath();
  c.moveTo(4, -9); c.bezierCurveTo(-16, -24, -46, -22, -56, -6); c.bezierCurveTo(-48, 10, -14, 14, 4, 8); c.closePath(); c.fill();
  c.fillStyle = WHITE; c.beginPath();
  c.moveTo(-34, -19); c.bezierCurveTo(-46, -18, -58, -10, -56, -6); c.bezierCurveTo(-54, 2, -44, 8, -32, 8);
  c.bezierCurveTo(-38, 0, -38, -10, -34, -19); c.fill();
  c.restore();
  // scarf ends (behind the body) for the bought scarves
  if (o.scarf && o.scarf !== 's0' && o.scarf !== 'sn') scarfTail(c, o.scarf, t);
  // far legs
  const a = air ? 0 : Math.sin(rp) * 0.7;
  if (o.sit) { leg(c, -12, -14, -1.3, 1); leg(c, 16, -14, 0, 1); }
  else { leg(c, -16, -18, air ? 0.9 : -a, 1); leg(c, 14, -18, air ? -0.7 : a, 1); }
  // body
  c.fillStyle = ORANGE; c.beginPath(); c.ellipse(0, -30, 31, 20, 0, 0, TAU); c.fill();
  c.fillStyle = ORANGE_D; c.globalAlpha = 0.25; c.beginPath(); c.ellipse(-6, -43, 18, 5, 0.1, 0, TAU); c.fill(); c.globalAlpha = 1;
  // white chest
  c.fillStyle = WHITE; c.beginPath(); c.ellipse(17, -27, 11, 13, -0.3, 0, TAU); c.fill();
  // near legs
  if (o.sit) { leg(c, -6, -12, -1.4, 0); leg(c, 22, -14, 0, 0); }
  else { leg(c, -10, -16, air ? 1.0 : a, 0); leg(c, 20, -16, air ? -0.8 : -a, 0); }
  // head
  c.save(); c.translate(25, -54); c.rotate(air ? -0.08 : Math.sin(rp * 2) * 0.03); c.scale(1.1, 1.1);
  // big upright ears with pale pink insides
  const ear = (bx, tx, ty, w, rot) => {
    c.save(); c.translate(bx, -10); c.rotate(rot);
    c.fillStyle = ORANGE; c.beginPath(); c.moveTo(-w, 4); c.quadraticCurveTo(-w * 0.7, ty * 0.6, tx, ty); c.quadraticCurveTo(w * 0.9, ty * 0.55, w, 4); c.closePath(); c.fill();
    c.fillStyle = EAR_IN; c.beginPath(); c.moveTo(-w * 0.55, 2); c.quadraticCurveTo(-w * 0.4, ty * 0.55, tx * 0.8, ty * 0.78); c.quadraticCurveTo(w * 0.5, ty * 0.5, w * 0.55, 2); c.closePath(); c.fill();
    c.restore();
  };
  ear(-11, -2, -28, 9, -0.3);
  ear(5, 1, -30, 9.5, 0.12);
  c.fillStyle = ORANGE; c.beginPath(); c.arc(0, 0, 21, 0, TAU); c.fill();
  // white muzzle and cheek
  c.fillStyle = WHITE; c.beginPath();
  c.ellipse(6, 10, 16, 10, -0.05, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(18, 6, 12, 7.5, -0.08, 0, TAU); c.fill();
  // small black triangle nose
  c.fillStyle = INK; c.beginPath(); c.moveTo(25, 0.5); c.quadraticCurveTo(31, 0.5, 31, 3); c.quadraticCurveTo(30, 6.5, 27, 7); c.quadraticCurveTo(24.5, 4, 25, 0.5); c.fill();
  c.fillStyle = '#fff'; c.globalAlpha = 0.6; c.beginPath(); c.arc(27.5, 2.2, 0.9, 0, TAU); c.fill(); c.globalAlpha = 1;
  // small black eye
  c.strokeStyle = INK; c.fillStyle = INK; c.lineWidth = 2.2; c.lineCap = 'round';
  if (face === 'ouch') {
    c.beginPath(); c.moveTo(6, -8); c.lineTo(10, -5); c.lineTo(6, -2); c.stroke();
  } else if (face === 'sleep' || o.blink) {
    c.beginPath(); c.arc(9, -5, 3, 0.25, Math.PI - 0.25); c.stroke();
  } else {
    c.beginPath(); c.ellipse(9, -5, 2.7, 3.1, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(9.9, -6.2, 0.9, 0, TAU); c.fill();
  }
  // little mouth
  c.strokeStyle = '#6b4a3e'; c.lineWidth = 1.5; c.beginPath();
  if (face === 'ouch') c.arc(21, 13.5, 2.6, Math.PI + 0.3, -0.3);
  else { c.moveTo(27, 7); c.lineTo(27, 9.5); c.moveTo(23, 9.5); c.quadraticCurveTo(25, 11.5, 27, 9.5); c.quadraticCurveTo(29, 11.5, 30.5, 9.8); }
  c.stroke();
  if (o.hat && o.hat !== 'h0') drawHat(c, o.hat, t);
  c.restore();
  if (o.scarf === 's0' || o.scarf === undefined) sageBow(c);
  else if (o.scarf !== 'sn') scarfBand(c, o.scarf);
  c.restore();
}
// Baby Fox's own scarf: sage green, tied in a bow at the front of the neck.
function sageBow(c) {
  // collar: a soft band hugging the neck between head and body
  c.save(); c.lineCap = 'round';
  c.strokeStyle = '#a8b39a'; c.lineWidth = 6.5;
  c.beginPath(); c.moveTo(8, -40); c.quadraticCurveTo(17, -30, 31, -33); c.stroke();
  c.strokeStyle = '#909c82'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(9, -38); c.quadraticCurveTo(17, -29.5, 30.5, -31.4); c.stroke();
  c.restore();
  // small bow at the front
  c.save(); c.translate(28, -31); c.scale(0.75, 0.75);
  c.fillStyle = '#a8b39a';
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-9, -9, -11, -2); c.quadraticCurveTo(-9, 4, 0, 0); c.fill();
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(9, -8, 11, -1); c.quadraticCurveTo(9, 5, 0, 0); c.fill();
  c.beginPath(); c.moveTo(-1, 1); c.lineTo(-5, 11); c.lineTo(-1.5, 10); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(1, 1); c.lineTo(5, 10); c.lineTo(1.5, 10.5); c.closePath(); c.fill();
  c.fillStyle = '#909c82'; c.beginPath(); c.arc(0, 0.5, 2.6, 0, TAU); c.fill();
  c.restore();
}
const SCARF_COLS = { s1: ['#e94b4b', '#c93838'], s2: ['#4a90e2', '#ffffff'], s3: ['#4fb35a', '#3a9a46'], s4: ['#ff6b6b', '#ffb347', '#ffe156', '#6bd36b', '#5ab0ff', '#a685ff'] };
function stripes(c, id, x, y, w, h) {
  const cols = SCARF_COLS[id];
  if (id === 's1' || id === 's3') { c.fillStyle = cols[0]; c.fill(); return; }
  c.save(); c.clip(); const n = id === 's4' ? cols.length : 6, sw = w / n;
  for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; c.fillRect(x + i * sw, y, sw + 0.5, h); }
  c.restore();
}
function scarfTail(c, id, t) {
  c.save(); c.translate(14, -40);
  for (let j = 0; j < 2; j++) {
    const w1 = Math.sin(t * 12 + j) * 4, y0 = j * 7;
    c.beginPath(); c.moveTo(0, y0 - 4); c.quadraticCurveTo(-14, y0 - 6 + w1, -30, y0 - 2 - w1);
    c.lineTo(-30, y0 + 6 - w1); c.quadraticCurveTo(-14, y0 + 3 + w1, 0, y0 + 4); c.closePath();
    stripes(c, id, -32, y0 - 12, 34, 24);
  }
  c.restore();
}
function scarfBand(c, id) {
  c.save(); c.translate(17, -39); c.rotate(0.5);
  rr(c, -15, -7, 30, 14, 7); stripes(c, id, -15, -7, 30, 14);
  if (id === 's3') { c.fillStyle = '#8fdc7a'; c.beginPath(); c.ellipse(6, -2, 5, 2.6, 0.6, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-6, 2, 5, 2.6, -0.5, 0, TAU); c.fill(); }
  c.restore();
}
function drawHat(c, id, t) {
  // head-local coords, head radius 20 centered at 0,0
  c.save();
  if (id === 'h1') {
    const cols = ['#ff8fb1', '#ffd23f', '#fff', '#c59bff', '#ff8fb1'];
    for (let i = 0; i < 5; i++) {
      const ang = -Math.PI + 0.45 + i * 0.55, fx = Math.cos(ang) * 19, fy = Math.sin(ang) * 19 - 1;
      c.fillStyle = '#6cbf5a'; c.beginPath(); c.ellipse(fx + 4, fy + 2, 4, 2, 0.5, 0, TAU); c.fill();
      c.fillStyle = cols[i];
      for (let p = 0; p < 5; p++) { const pa = p * TAU / 5; c.beginPath(); c.arc(fx + Math.cos(pa) * 3.6, fy + Math.sin(pa) * 3.6, 3, 0, TAU); c.fill(); }
      c.fillStyle = '#ffb02e'; c.beginPath(); c.arc(fx, fy, 2.4, 0, TAU); c.fill();
    }
  } else if (id === 'h2') {
    c.translate(-12, -16); c.rotate(-0.4);
    c.fillStyle = '#ff6f9a';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(-13, -9); c.lineTo(-13, 9); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(13, -9); c.lineTo(13, 9); c.closePath(); c.fill();
    c.fillStyle = '#e24c7c'; c.beginPath(); c.arc(0, 0, 4.5, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.globalAlpha = .6; c.beginPath(); c.arc(-8, -2, 2, 0, TAU); c.arc(8, -2, 2, 0, TAU); c.fill();
  } else if (id === 'h3') {
    c.translate(-2, -16); c.rotate(-0.15);
    c.beginPath(); c.moveTo(-13, 2); c.lineTo(13, 2); c.lineTo(0, -34); c.closePath();
    c.save(); c.clip();
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#5ab0ff' : '#ffe156'; c.fillRect(-14, -36 + i * 7, 28, 7); }
    c.restore();
    c.fillStyle = '#ff6f9a'; c.beginPath(); c.arc(0, -35, 5, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-5, -8, 1.6, 0, TAU); c.arc(4, -16, 1.6, 0, TAU); c.fill();
  } else if (id === 'h4') {
    c.translate(-1, -3); c.rotate(-0.12);
    c.fillStyle = '#3fb8a8'; c.beginPath(); c.arc(0, -4, 21, Math.PI, 0); c.closePath(); c.fill();
    c.fillStyle = '#2a9488'; rr(c, -22, -9, 44, 9, 4); c.fill();
    c.fillStyle = '#ffffff'; c.globalAlpha = .5; for (let i = -16; i <= 16; i += 6) c.fillRect(i, -8, 2.5, 7); c.globalAlpha = 1;
    c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -27, 7, 0, TAU); c.fill();
  } else if (id === 'h5') {
    c.translate(-1, -14); c.rotate(-0.18);
    c.fillStyle = '#6a4fc9'; c.beginPath(); c.ellipse(0, 2, 26, 6, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-15, 1); c.quadraticCurveTo(-6, -24, 10, -46); c.quadraticCurveTo(6, -20, 15, 1); c.closePath(); c.fill();
    c.fillStyle = '#ffe156'; star(c, -2, -12, 5); c.fill(); star(c, 6, -26, 3.5); c.fill(); star(c, 10, -46, 4); c.fill();
  } else if (id === 'h6') {
    c.translate(-1, -17); c.rotate(-0.12);
    c.fillStyle = '#ffcc33'; c.strokeStyle = '#d99a14'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-15, 3); c.lineTo(-17, -16); c.lineTo(-8, -7); c.lineTo(0, -20); c.lineTo(8, -7); c.lineTo(17, -16); c.lineTo(15, 3); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ff5f7e'; c.beginPath(); c.arc(0, -3, 3.2, 0, TAU); c.fill();
    c.fillStyle = '#5ab0ff'; c.beginPath(); c.arc(-9, -1, 2.4, 0, TAU); c.arc(9, -1, 2.4, 0, TAU); c.fill();
    const tw = (Math.sin(t * 4) + 1) / 2; c.fillStyle = '#fff'; c.globalAlpha = tw; star(c, 12, -18, 4, 4, .3); c.fill();
  }
  c.restore();
}

const BERRY_ROWS = [[-5.5, [-6, 0, 6]], [0, [-9, -3, 3, 9]], [5.5, [-6, 0, 6]], [10.5, [-3, 3]]];
function drawBerry(c, x, y) {
  c.fillStyle = '#a3184a'; c.beginPath(); c.ellipse(x, y + 2.5, 12.5, 13, 0, 0, TAU); c.fill(); c.strokeStyle = '#a3184a'; c.lineWidth = 1.2;
  for (const [dy, xs] of BERRY_ROWS) for (const dx of xs) {
    c.fillStyle = '#e43a72'; c.beginPath(); c.arc(x + dx, y + dy, 3.9, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.arc(x + dx - 1.4, y + dy - 1.4, 1.3, 0, TAU); c.fill();
  }
  c.fillStyle = '#43a047';
  c.beginPath(); c.ellipse(x - 5.5, y - 10, 5.5, 2.2, -0.35, 0, TAU); c.ellipse(x + 5.5, y - 10, 5.5, 2.2, 0.35, 0, TAU); c.ellipse(x, y - 11.5, 2.2, 4.4, 0, 0, TAU); c.fill();
  c.strokeStyle = '#2e7d32'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x + 1, y - 17); c.stroke();
}
function drawAcorn(c) {
  c.fillStyle = '#ffcc33'; c.beginPath(); c.ellipse(0, 4, 13, 15, 0, 0, TAU); c.fill();
  c.fillStyle = '#c98a1a'; c.beginPath(); c.ellipse(0, -7, 16, 8, 0, Math.PI, 0); c.closePath(); c.fill(); rr(c, -1.5, -20, 3, 7, 1.5); c.fill();
  c.fillStyle = '#fff'; c.globalAlpha = 0.7; c.beginPath(); c.ellipse(-5, 3, 3, 6, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
}

return {
  home: '../frankie/', homeLabel: "Frankie's games", homePic: '../frankie-beauty-room/icon.png',
  saveKey: 'babyFoxRunner.v1',
  saveDefaults: { owned: ['h0', 's0', 'sn'], hat: 'h0', scarf: 's0' },
  text: { title: 'Run, Baby Fox, Run!', waiting: 'The fox is waiting for you.', firstInfo: 'Collect berries to dress up the fox!' },
  colors: { ink: '#4a2c1d', accent: '#f2873a', deep: '#c45e1c', cream: '#fff6ea', price: '#d92d63', sky: '#ffd9c2', sh: '74,44,29', tab: '#f3e2cf', worn: '#fff1e2', ground: '#9bdc6c', shadow: 'rgba(40,20,10,.18)' },
  drawHero: drawFox,
  coin: {
    many: 'berries', jar: 'Berry jar', burst: ['#ff6f9a', '#fff', '#ffd0dc'], draw: drawBerry,
    icon: '<ellipse cx="12" cy="14" rx="7.8" ry="8" fill="#a3184a"/><circle cx="8.4" cy="9" r="2.4" fill="#e43a72" stroke="#a3184a" stroke-width=".7"/><circle cx="7.6000000000000005" cy="8.2" r="0.75" fill="#fff" opacity=".7"/><circle cx="12" cy="9" r="2.4" fill="#e43a72" stroke="#a3184a" stroke-width=".7"/><circle cx="11.2" cy="8.2" r="0.75" fill="#fff" opacity=".7"/><circle cx="15.6" cy="9" r="2.4" fill="#e43a72" stroke="#a3184a" stroke-width=".7"/><circle cx="14.799999999999999" cy="8.2" r="0.75" fill="#fff" opacity=".7"/><circle cx="6.6" cy="12.4" r="2.4" fill="#e43a72" stroke="#a3184a" stroke-width=".7"/><circle cx="5.8" cy="11.6" r="0.75" fill="#fff" opacity=".7"/><circle cx="10.2" cy="12.4" r="2.4" fill="#e43a72" stroke="#a3184a" stroke-width=".7"/><circle cx="9.399999999999999" cy="11.6" r="0.75" fill="#fff" opacity=".7"/><circle cx="13.8" cy="12.4" r="2.4" fill="#e43a72" stroke="#a3184a" stroke-width=".7"/><circle cx="13.0" cy="11.6" r="0.75" fill="#fff" opacity=".7"/><circle cx="17.4" cy="12.4" r="2.4" fill="#e43a72" stroke="#a3184a" stroke-width=".7"/><circle cx="16.599999999999998" cy="11.6" r="0.75" fill="#fff" opacity=".7"/><circle cx="8.4" cy="15.8" r="2.4" fill="#e43a72" stroke="#a3184a" stroke-width=".7"/><circle cx="7.6000000000000005" cy="15.0" r="0.75" fill="#fff" opacity=".7"/><circle cx="12" cy="15.8" r="2.4" fill="#e43a72" stroke="#a3184a" stroke-width=".7"/><circle cx="11.2" cy="15.0" r="0.75" fill="#fff" opacity=".7"/><circle cx="15.6" cy="15.8" r="2.4" fill="#e43a72" stroke="#a3184a" stroke-width=".7"/><circle cx="14.799999999999999" cy="15.0" r="0.75" fill="#fff" opacity=".7"/><circle cx="10.2" cy="19" r="2.4" fill="#e43a72" stroke="#a3184a" stroke-width=".7"/><circle cx="9.399999999999999" cy="18.2" r="0.75" fill="#fff" opacity=".7"/><circle cx="13.8" cy="19" r="2.4" fill="#e43a72" stroke="#a3184a" stroke-width=".7"/><circle cx="13.0" cy="18.2" r="0.75" fill="#fff" opacity=".7"/><g fill="#43a047"><ellipse cx="8.8" cy="6.6" rx="3.2" ry="1.3" transform="rotate(-20 8.8 6.6)"/><ellipse cx="15.2" cy="6.6" rx="3.2" ry="1.3" transform="rotate(20 15.2 6.6)"/><ellipse cx="12" cy="5.8" rx="1.4" ry="2.4"/></g><path d="M12 5V2.2" stroke="#2e7d32" stroke-width="1.4" stroke-linecap="round"/>'
  },
  golden: { draw: drawAcorn },
  wardrobe: {
    button: 'Hats &amp; scarves',
    tabs: [
      { slot: 'hat', label: 'Hats', items: HATS, tile(c, o) { c.translate(-40, 40); drawFox(c, 110, 150, 2.1, o); } },
      { slot: 'scarf', label: 'Scarves', items: SCARVES, tile(c, o) { drawFox(c, 112, 140, 1.45, o); } }]
  }
};
});
