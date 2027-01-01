// Times Table Castle (Marcella): twelve ice towers, one for each times table, built in order from the 1s to the 12s.
// Each tower is 18 blocks, one for every question she gets right:
//   See it   (3): 3 x 2 is shown as 3 groups of 2 snowflakes, and she taps each group to count them up
//   Build it (3): she makes the groups herself
//   Know it (12): she picks the answer to each fact of the table, with the snowflake picture as a hint
// Nothing is timed and nothing can be lost. A fact she misses shows the picture, then comes back a little later, and each
// new tower mixes in a few facts from the finished ones. Progress is saved after every block.
(function () {
'use strict';
const { INK, layer, text, flake, act, pill, hud, later, clearWaits, SFX, stage, shuffle } = Learn;
const SEE = 3, BUILD = 3, FACTS = 12, BLOCKS = SEE + BUILD + FACTS;
const BLUE = '#3f9fe0', SUB = '#2f6fb5';

// ---------- progress: towers[t] = {s: See it and Build it steps done (0-6), k: {n: 1} facts known, d: when finished} ----------
const S = Learn.store('timesTable.marcella.v1', { v: 1, towers: {}, facts: {} }), D = S.data;
const tower = t => D.towers[t] || (D.towers[t] = { s: 0, k: {} });
const blocks = t => { const w = D.towers[t]; return w ? w.s + Object.keys(w.k).length : 0; };
const done = t => blocks(t) >= BLOCKS;
const current = () => { for (let t = 1; t <= 12; t++) if (!done(t)) return t; return 0; };
const isOpen = t => Learn.openAll || done(t) || t === current();

// ---------- words ----------
const groups = n => n === 1 ? '1 group' : n + ' groups';
const MX = 690; // middle of the white panel

// ---------- drawings ----------
function towerArt(cx, base, h, w, n, o) {
  o = o || {}; const rows = BLOCKS / 2, rh = h / rows, x = cx - w / 2, full = n >= BLOCKS; let s = '';
  if (!full) s += `<g opacity="${n ? .55 : .45}" stroke="#dff4ff" stroke-width="2.5" stroke-dasharray="7 7" stroke-linejoin="round"><rect x="${x}" y="${base - h}" width="${w}" height="${h}" fill="rgba(215,240,255,.28)"/><path d="M${x - 8} ${base - h}L${cx} ${base - h - w * 1.05}L${x + w + 8} ${base - h}Z" fill="rgba(215,240,255,.22)"/></g>`;
  for (let i = 0; i < n; i++) {
    const r = i >> 1, cut = r % 2 ? .38 : .6, l = i % 2, bx = x + (l ? cut * w : 0), bw = (l ? 1 - cut : cut) * w, y = base - (r + 1) * rh, hot = o.fresh && i === n - 1;
    s += `<g ${hot ? 'class="pop"' : ''}><rect x="${bx + 1}" y="${y + 1}" width="${bw - 2}" height="${rh - 2}" rx="5" fill="${hot ? '#fff3c4' : 'url(#brick)'}" stroke="${hot ? '#f0b93a' : '#6fb6e4'}" stroke-width="${hot ? 4 : 1.5}"/></g>`;
  }
  if (full) {
    const t = base - h, wy = t + h * .22;
    s += `<g ${o.roof ? 'class="pop"' : ''}><path d="M${x - 9} ${t}L${cx} ${t - w * 1.1}L${x + w + 9} ${t}Z" fill="url(#cone)" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><path d="M${cx - w * .2} ${t - w * .72}L${cx} ${t - w * 1.1}L${cx + w * .2} ${t - w * .72}q${-w * .1} ${w * .12} ${-w * .2} 0t${-w * .2} 0Z" fill="#fff"/><path d="M${x - 9} ${t}h${w + 18}v7q${-(w + 18) / 8} 11 ${-(w + 18) / 4} 0t${-(w + 18) / 4} 0t${-(w + 18) / 4} 0t${-(w + 18) / 4} 0Z" fill="#fff"/>${flake(cx, t - w * 1.1 - 13, 14)}</g>
    <path d="M${cx - 10} ${wy + 32}v-22a10 10 0 0 1 20 0v22Z" fill="#ffe08a" stroke="#fff" stroke-width="3"/>`;
  }
  return s;
}
const girl = (x, base, h) => `<image href="../big-house/stand-marcella.png" x="${x - h * 288 / 636 / 2}" y="${base - h}" width="${h * 288 / 636}" height="${h}"/>`;
layer('back', `<path d="M-900 690H0Q300 620 620 672T1180 650H2100V1400H-900Z" fill="#a9d2f1"/><path d="M-900 735H0Q350 685 700 725T1180 705H2100V1400H-900Z" fill="#e3f3fd"/><path d="M-900 775H0Q400 745 760 768T1180 755H2100V1400H-900Z" fill="#fafdff"/>`);
layer('side'); layer('main'); layer('hud'); layer('drag').style.pointerEvents = 'none';

// a group of t snowflakes on a plate
function grid(t) { const c = t <= 3 ? t : t === 4 ? 2 : t <= 6 ? 3 : t <= 8 ? 4 : t === 9 ? 3 : t === 10 ? 5 : 4; return [c, Math.ceil(t / c)]; }
function flakes(x, y, rx, ry, t, upTo, slots) {
  const [c, r] = grid(t), cell = Math.min(rx * 1.42 / c, ry * 1.34 / r, rx * .84), R = cell * .42; let s = '';
  for (let i = 0; i < t; i++) {
    const row = Math.floor(i / c), inRow = Math.min(c, t - row * c), fx = x + (i % c - (inRow - 1) / 2) * cell, fy = y + (row - (r - 1) / 2) * cell;
    s += i < upTo ? flake(fx, fy, R, BLUE) : slots ? `<circle cx="${fx}" cy="${fy}" r="${R * .85}" fill="none" stroke="#b9def3" stroke-width="3" stroke-dasharray="6 7"/>` : '';
  }
  return s;
}
function plate(x, y, rx, ry, t, o) {
  o = o || {}; const gold = o.on || o.next;
  return `<ellipse cx="${x}" cy="${y + 6}" rx="${rx}" ry="${ry}" fill="#8fc6ea" opacity=".6"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${o.on ? '#fff6d6' : '#fff'}" stroke="${gold ? '#f0b93a' : '#9bd4f5'}" stroke-width="${gold ? 5 : 4}" ${o.next || o.empty ? 'stroke-dasharray="12 10"' : ''}/>` + flakes(x, y, rx, ry, t, o.have === undefined ? t : o.have, o.slots);
}
function spread(n, cap, wide) { const gap = Math.min(cap * 2.4, (wide || 880) / n); return { rx: Math.min(cap, gap * .445), x: i => MX + (i - (n - 1) / 2) * gap }; }

const PANEL = '<rect x="232" y="118" width="916" height="672" rx="36" fill="rgba(10,40,90,.35)"/><rect x="232" y="110" width="916" height="672" rx="36" fill="url(#pan)" stroke="#fff" stroke-width="4"/>';
const big = (y, t, size) => text(MX, y, size || 92, t), sub = (y, t, size, col) => text(MX, y, size || 34, t, col || SUB);
const nextBtn = y => act('next', pill(MX, y || 706, 230, 72, 'Next', 34, { fill: '#d63f6c', ink: '#fff' }), 'beat');
function steps(on) {
  return ['See it', 'Build it', 'Know it'].map((t, i) => { const x = 430 + i * 160, a = i === on, d = i < on;
    return `<rect x="${x - 72}" y="30" width="144" height="52" rx="26" fill="${a ? 'url(#gold)' : d ? 'url(#ice)' : 'rgba(190,225,250,.28)'}" stroke="#fff" stroke-width="${a ? 4 : 2.5}"/>` + text(x, 64, 23, t, a || d ? INK : '#e8f6ff'); }).join('');
}
function drawSide(fresh) { layer('side', towerArt(84, 735, 420, 98, blocks(T), { fresh }) + girl(186, 792, 190)); }

// ---------- the castle ----------
const TALL = [215, 265, 240, 305, 280, 370, 370, 300, 330, 255, 290, 230];
let screen = 'map', T = 1, Q = null;
function map(news, msg) {
  clearWaits(); Learn.dropDrag(); screen = 'map'; Q = null; const cur = current(); let s = '';
  [5, 6, 3, 8, 1, 10, 4, 7, 0, 2, 9, 11].forEach(i => {
    const t = i + 1, x = 212 + i * 80, n = blocks(t), on = t === cur;
    s += act('tower:' + t, `<rect x="${x - 40}" y="${712 - TALL[i] - 85}" width="80" height="${TALL[i] + 105}" fill="transparent"/>` + towerArt(x, 712, TALL[i], 66, n, { roof: news === t }) +
      (on ? `<circle cx="${x}" cy="678" r="46" fill="url(#halo)"/>` : '') + `<circle cx="${x}" cy="678" r="25" fill="${on ? 'url(#gold)' : n || isOpen(t) ? 'url(#ice)' : '#5d93cb'}" stroke="#fff" stroke-width="3.5"/>` + text(x, 687, 26, t, n || isOpen(t) ? INK : '#e8f6ff'));
  });
  layer('side', ''); layer('drag', '');
  layer('main', s + girl(88, 770, 270) + (cur ? act('tower:' + cur, pill(590, 768, 340, 64, (blocks(cur) ? `Keep building the ${cur}s` : `Build the ${cur}s tower`), 27, { fill: '#d63f6c', ink: '#fff' }), 'beat') : pill(590, 768, 430, 64, 'You built the whole castle!', 27, { fill: 'url(#gold)' })));
  layer('hud', hud() + pill(590, 62, 640, 80, 'Times Table Castle', 40, { cz: 1 }) + `<g id="say">${msg ? pill(590, 140, 560, 54, msg, 25) : ''}</g>`);
}
let sayT = 0;
function say(msg) { const g = Learn.$('say'); if (!g) return; g.innerHTML = `<g class="pop">${pill(590, 140, 560, 54, msg, 25)}</g>`; clearTimeout(sayT); sayT = setTimeout(() => { if (g.isConnected) g.innerHTML = ''; }, 2600); }

// ---------- playing a tower ----------
let queue = [], practice = null, asked = 0;
function play(t) {
  clearWaits(); T = t; screen = 'play'; queue = []; practice = null; asked = 0;
  if (done(t)) { // a finished tower: ten practice questions, the ones she misses most first
    const miss = n => { const f = D.facts[n + 'x' + t]; return f ? f.w / (f.r + 1) : 0; };
    const ns = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).sort((a, b) => miss(b) - miss(a)).slice(0, 10);
    practice = { n: 0, of: 10 }; queue = shuffle(ns).map(n => ({ n, t }));
  } else if (tower(t).s >= SEE + BUILD) fillKnow();
  next();
}
// Know it: every fact of this table she doesn't know yet, easier ones first, with up to 3 older facts mixed in
function fillKnow() {
  const k = tower(T).k, want = a => shuffle(a.filter(n => !k[n]));
  queue = [...want([1, 2, 3]), ...want([4, 5, 10]), ...want([6, 7, 11]), ...want([8, 9, 12])].map(n => ({ n, t: T }));
  const old = []; for (let t = 1; t < T; t++) if (done(t)) for (let n = 2; n <= 12; n++) { const f = D.facts[n + 'x' + t]; old.push({ n, t, old: 1, z: (f ? f.w / (f.r + 1) : 0) + Math.random() * .6 + (t === 1 ? -.5 : 0) }); }
  old.sort((a, b) => b.z - a.z);
  const extra = Math.min(3, old.length, Math.floor(queue.length / 3)); for (let i = 0; i < extra; i++) queue.splice(3 + i * 4, 0, old[i]);
}
function next() {
  clearWaits(); Learn.dropDrag(); layer('drag', '');
  if (practice) { if (!queue.length) { SFX.yay(); map(0, 'Great practice!'); Learn.confetti(36, 150, 1100); return; } practice.n = Math.min(practice.of, practice.n + 1); return know(queue.shift()); }
  const s = tower(T).s;
  if (s < SEE) return see([2, 3, 4][s]);
  if (s < SEE + BUILD) return build([3, 2, 4][s - SEE]);
  if (!queue.length) fillKnow();
  know(queue.shift());
}
// a right answer: one more ice block
function block(fn) { fn(); S.save(); SFX.brick(); drawSide(true); }
function finished() {
  if (!done(T) || practice) return false;
  tower(T).d = Date.now(); S.save(); const t = T;
  later(900, () => { map(t, current() ? `You built the ${t}s tower!` : ''); SFX.yay(); Learn.confetti(60, 100, 1100); });
  return true;
}
const top = on => layer('hud', hud() + (practice ? pill(590, 56, 420, 56, `Practice: ${practice.n} of ${practice.of}`, 25) : steps(on)));

// See it
function see(n) {
  Q = { kind: 'see', n, t: T, hit: 0 }; drawSide(); top(0); drawSee();
}
function drawSee() {
  const { n, t, hit } = Q, sp = spread(n, 112), all = hit === n; let s = PANEL + big(222, `${n} × ${t}${all ? ' = ' + n * t : ''}`) + sub(276, `${groups(n)} of ${t}${all ? (n * t === 1 ? ' makes ' : ' make ') + n * t : ''}`);
  for (let i = 0; i < n; i++) {
    const x = sp.x(i), on = i < hit;
    s += act('group:' + i, `<g ${i === hit - 1 ? 'class="pop"' : ''}>${plate(x, 430, sp.rx, sp.rx * .86, t, { on, next: i === hit })}</g>`) + text(x, 606, 60, on ? (i + 1) * t : '?', on ? INK : '#9bb9d6');
    if (i) s += `<path d="M${sp.x(i - 1) + 48} 586H${x - 48}" stroke="#9bd4f5" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round"/>`;
  }
  layer('main', s + (all ? nextBtn() : sub(716, 'Tap each group to count the snowflakes.', 29)));
}

// Build it: up to 2 in a group she places every snowflake; for bigger tables she places whole groups
function build(n) {
  Q = { kind: 'build', n, t: T, one: T <= 2, have: T <= 2 ? Array(n).fill(0) : 0, msg: '' }; drawSide(); top(1); drawBuild();
}
const ROOM = 6; // the most groups the board can hold
function drawBuild() {
  const { n, t, one, have, ok, msg } = Q; let s = PANEL + big(222, `${n} × ${t}${ok ? ' = ' + n * t : ''}`) + sub(276, msg || (ok ? `${groups(n)} of ${t} make ${n * t}` : `Make ${groups(n)} of ${t}`), 34, msg ? '#b3325a' : SUB);
  if (one) { const sp = spread(n, 100); for (let i = 0; i < n; i++) s += plate(sp.x(i), 430, sp.rx, sp.rx * .86, t, { have: have[i], slots: 1, next: !ok && i === have.findIndex(h => h < t), empty: !have[i], on: ok }); }
  else {
    const sp = spread(ROOM, 100, 836);
    if (!ok) s += `<rect x="256" y="316" width="868" height="228" rx="40" fill="rgba(160,212,242,.22)" stroke="#8fcdf0" stroke-width="4" stroke-dasharray="14 12"/>`;
    const at = ok ? spread(n, 100) : sp;
    for (let i = 0; i < have; i++) s += act('undo', `<g ${i === have - 1 && Q.just ? 'class="pop"' : ''}>${plate(at.x(i), 430, at.rx, at.rx * .86, t, { on: ok })}</g>`);
  }
  if (ok) s += nextBtn();
  else {
    let tray = '<rect x="290" y="632" width="800" height="116" rx="34" fill="#bfe6fa" stroke="#8fcdf0" stroke-width="4"/>';
    if (one) for (let i = 0; i < 9; i++) tray += flake(440 + i * 62, 690, 24, BLUE); else for (let i = 0; i < 4; i++) tray += plate(400 + i * 130, 688, 54, 46, t);
    s += act('tray', tray);
    if (!one) s += act('check', `<circle cx="1020" cy="697" r="44" fill="#0d5f4f"/><circle cx="1020" cy="690" r="44" fill="#17977f" stroke="#fff" stroke-width="5"/><path d="M1001 691l13 14 26 -29" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  layer('main', s); Q.just = false;
}
function put(x) { // places one snowflake or group; x picks the nearest plate
  if (!Q || Q.kind !== 'build' || Q.ok) return;
  Q.msg = ''; Q.just = true;
  if (Q.one) {
    const sp = spread(Q.n, 100); let best = -1;
    Q.have.forEach((h, i) => { if (h < Q.t && (best < 0 || (x !== undefined && Math.abs(sp.x(i) - x) < Math.abs(sp.x(best) - x)))) best = i; });
    if (best < 0) return; Q.have[best]++; SFX.count(Q.have.reduce((a, b) => a + b, 0) - 1);
    if (Q.have.every(h => h === Q.t)) return built();
  } else { if (Q.have >= ROOM) { Q.msg = `That's plenty! You need ${Q.n}.`; SFX.hmm(); } else { Q.have++; SFX.count(Q.have - 1); } }
  drawBuild();
}
function built() { Q.ok = true; Q.msg = ''; drawBuild(); SFX.right(); block(() => { tower(T).s++; }); }
function trayDrag() {
  if (Q.ok) return;
  const art = Q.one ? flake(0, 0, 36, '#1f7fca') : plate(0, 0, 76, 65, Q.t), L = layer('drag', `<g>${art}</g>`), g = L.firstChild;
  return { move(x, y) { g.setAttribute('transform', `translate(${x} ${y - 34})`); }, cancel() { layer('drag', ''); },
    end(x, y, moved) { layer('drag', ''); if (!moved) put(); else if (y - 34 < 600) put(x); } };
}

// Know it
function know(f) {
  const a = f.n * f.t, near = shuffle([a + f.t, a - f.t, a + 1, a - 1, f.n + f.t, a + 2 * f.t].filter((v, i, l) => v > 0 && v !== a && (a <= 24 || Math.abs(v - a) > 1) && l.indexOf(v) === i));
  // mostly neighbours in the same table, so she has to know the fact and not just the pattern
  const same = near.filter(v => v % f.t === 0), picks = [same[0] || near[0]]; picks.push(near.find(v => !picks.includes(v)));
  Q = { kind: 'know', n: f.n, t: f.t, old: f.old, a, opts: [a, ...picks].sort((x, y) => x - y), bad: [], hint: false, missed: false, tapped: 0 };
  drawSide(); top(2); drawKnow();
}
function choice(x, y, v) {
  const bad = Q.bad.includes(v), good = Q.ok && v === Q.a;
  return act('pick:' + v, `<g ${good ? 'class="pop"' : ''} opacity="${bad ? .55 : 1}"><rect x="${x - 85}" y="${y - 54}" width="170" height="124" rx="30" fill="rgba(10,40,90,.35)"/><rect x="${x - 85}" y="${y - 62}" width="170" height="124" rx="30" fill="${bad ? '#dfe8ee' : good ? 'url(#gold)' : 'url(#ice)'}" stroke="${good ? '#f0b93a' : '#fff'}" stroke-width="5"/>${text(x, y + 25, 72, v, bad ? '#7f93a5' : INK)}</g>`);
}
function drawKnow() {
  const { n, t, a, ok, hint, opts, missed, tapped } = Q, eq = `${n} × ${t} = ${ok ? a : '?'}`; let s = PANEL;
  if (!hint) {
    s += (Q.old ? sub(190, 'Do you remember this one?', 30) : '') + big(330, eq, 124) + opts.map((v, i) => choice(470 + i * 220, 500, v)).join('');
    if (!ok) s += act('hint', pill(MX, 680, 340, 68, 'Show me a hint', 28, { dx: 18 }) + flake(MX - 128, 680, 18, '#1f7fca'));
  } else {
    s += big(200, eq, 76) + sub(252, ok ? `Yes! ${groups(n)} of ${t} make ${a}.` : missed ? `Not quite. Count ${groups(n)} of ${t}.` : `Tap the ${n === 1 ? 'group' : 'groups'} to count ${groups(n)} of ${t}.`, 31);
    const two = n > 6, per = two ? Math.ceil(n / 2) : n, sp = spread(per, two ? 74 : 96), ry = two ? 52 : Math.min(82, sp.rx * .86), upTo = missed || ok ? n : tapped;
    for (let i = 0; i < n; i++) {
      const x = sp.x(i % per), y = two ? (i < per ? 326 : 474) : 378;
      s += act('count:' + i, plate(x, y, sp.rx, ry, t, { on: i < upTo }) + (i < upTo ? text(x, y + ry + (two ? 32 : 40), two ? 27 : 34, (i + 1) * t, '#b26a00') : ''));
    }
    s += opts.map((v, i) => choice(470 + i * 220, 672, v)).join('');
  }
  layer('main', s);
}
function pick(v) {
  if (Q.ok || Q.bad.includes(v)) return;
  const key = Q.n + 'x' + Q.t;
  if (v !== Q.a) {
    if (!Q.missed) { Learn.mark(D.facts, key, false); S.save(); queue.splice(Math.min(2, queue.length), 0, { n: Q.n, t: Q.t, old: Q.old }); if (practice) practice.of++; }
    Q.missed = Q.hint = true; Q.bad.push(v); SFX.hmm(); drawKnow(); return;
  }
  Q.ok = true; SFX.right(); drawKnow();
  if (!Q.missed) {
    Learn.mark(D.facts, key, true);
    if (!practice && !Q.old && !tower(T).k[Q.n]) { block(() => { tower(T).k[Q.n] = 1; }); if (finished()) return; } else S.save();
  }
  later(Q.hint ? 2100 : 1250, next);
}

// ---------- taps ----------
Learn.onMute = () => { const b = layer('hud').querySelector('[data-a=mute]'); if (b) b.outerHTML = Learn.round('mute', 1116, 56, Learn.isMuted() ? 'mute' : 'sound', 'Sound on or off'); };
Learn.listen((a, v) => {
  if (a === 'back') { SFX.tap(); if (screen === 'map') Learn.go('../learn/?kid=marcella', "Back to Marcella's learning…"); else map(); return; }
  if (a === 'tower') { v = +v; if (isOpen(v)) { SFX.tap(); play(v); } else { SFX.hmm(); say(`Finish the ${current()}s tower first!`); } return; }
  if (!Q) return;
  if (a === 'next') { if (Q.ok || Q.hit === Q.n) { SFX.tap(); next(); } return; }
  if (a === 'group' && Q.kind === 'see' && Q.hit < Q.n && +v >= Q.hit) { SFX.count(Q.hit * 2); Q.hit++; drawSee(); if (Q.hit === Q.n) { later(250, SFX.right); block(() => { tower(T).s++; }); } return; }
  if (a === 'tray') return trayDrag();
  if (a === 'undo' && !Q.ok && !Q.one) { Q.have--; Q.msg = ''; SFX.drop(); drawBuild(); return; }
  if (a === 'check' && !Q.ok) { if (Q.have === Q.n) built(); else { Q.msg = `That's ${groups(Q.have)}. You need ${Q.n}.`; SFX.hmm(); drawBuild(); } return; }
  if (a === 'hint') { Q.hint = true; SFX.tap(); drawKnow(); return; }
  if (a === 'count' && !Q.missed && !Q.ok && Q.tapped < Q.n) { SFX.count(Q.tapped); Q.tapped++; drawKnow(); return; }
  if (a === 'pick') pick(+v);
});
map();
if (window.snowfall) snowfall(Learn.$('snow'), () => false);
if (window.ldHide) ldHide();
window.__tt = { get Q() { return Q; }, get T() { return T; }, D, blocks };
})();
