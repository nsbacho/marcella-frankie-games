// Feed Baby Fox (Frankie): Baby Fox sits in the high chair and asks for berries, and Frankie, standing between
// the high chair and the berry table, counts them from the bowl onto the high chair's tray, where Baby Fox eats them up. Five levels: 1 to 5, 6 to 10, add, take away, and 11 to 20.
// Everything is spoken (voice.js) and shown with berries, so she never has to read. Nothing is timed and nothing can be
// lost: a wrong answer is counted out together and she tries again, and it comes back later in the round.
// She decides when the tray is right and taps the green check; the game never stops her at the right number.
(function () {
'use strict';
const { INK, layer, text, flake, act, pill, hud, round, later, glide, clearWaits, SFX, shuffle } = Learn, say = Voice.say;
const S = Learn.store('feedBabyFox.frankie.v1', { v: 1, levels: {}, facts: {} }), D = S.data; // levels[n] = {n: rounds finished, t}
const LEVELS = [
  { name: '1 to 5', of: 10, cap: 8 }, { name: '6 to 10', of: 10, cap: 15 }, { name: 'Add', of: 10, cap: 15 },
  { name: 'Take away', of: 10, cap: 15 }, { name: '11 to 20', of: 6, cap: 24 }
];
const isDone = i => !!D.levels[i + 1], isOpen = i => Learn.openAll || i === 0 || isDone(i) || isDone(i - 1);
const current = () => { for (let i = 0; i < 5; i++) if (!isDone(i)) return i; return -1; };
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

// ---------- the berry, the same one as in Run, Baby Fox, Run! ----------
{
  const dots = [[-5.5, [-6, 0, 6]], [0, [-9, -3, 3, 9]], [5.5, [-6, 0, 6]], [10.5, [-3, 3]]].map(([y, xs]) => xs.map(x => `<circle cx="${x}" cy="${y}" r="3.9" fill="#e43a72" stroke="#a3184a" stroke-width="1.2"/><circle cx="${x - 1.4}" cy="${y - 1.4}" r="1.3" fill="#fff" opacity=".65"/>`).join('')).join('');
  Learn.stage.querySelector('defs').insertAdjacentHTML('beforeend', `<symbol id="berry" viewBox="-20 -20 40 40"><ellipse cy="2.5" rx="12.5" ry="13" fill="#a3184a"/>${dots}<g fill="#43a047"><ellipse cx="-5.5" cy="-10" rx="5.5" ry="2.2" transform="rotate(-20 -5.5 -10)"/><ellipse cx="5.5" cy="-10" rx="5.5" ry="2.2" transform="rotate(20 5.5 -10)"/><ellipse cy="-11.5" rx="2.2" ry="4.4"/></g><path d="M0 -12L1 -17" stroke="#2e7d32" stroke-width="2" stroke-linecap="round"/></symbol>`);
}
const berry = (x, y, k, o) => `<use href="#berry" x="${x - 20 * k}" y="${y - 20 * k}" width="${40 * k}" height="${40 * k}" ${o === undefined ? '' : `opacity="${o}"`}/>`;

// ---------- the dining room ----------
// Baby Fox is on the left, Frankie in the middle, and the small table with the bowl of berries on the right.
const FX = 300, FS = 2.7, FOX_AT = `translate(${FX - 365 * FS} ${500 - 622 * FS}) scale(${FS})`, MOUTH = [FX + 19, 488], DIP = 84, BOWL = [845, 536];
function room() {
  let s = ''; for (let i = -16; i < 36; i++) s += `<rect x="${i * 60}" y="-500" width="30" height="1020" fill="#fbe3cb"/>`;
  s += `<rect x="52" y="112" width="276" height="290" rx="14" fill="#fff" stroke="#e3cdb6" stroke-width="3"/><rect x="68" y="128" width="244" height="258" fill="#7db9ea"/><path d="M68 320Q150 285 220 312T312 300V386H68Z" fill="#eef8ff"/><path d="M95 322l20 -58 20 58ZM262 312l16 -48 16 48Z" fill="#4f8f86"/>${[[100, 170], [150, 230], [210, 160], [280, 220], [240, 262], [90, 250], [290, 150]].map(p => flake(p[0], p[1], 9)).join('')}<path d="M190 128V386M68 250H312" stroke="#fff" stroke-width="9"/>
  <path d="M40 104H122Q118 250 62 330L40 334ZM340 104H258Q262 250 318 330L340 334Z" fill="#b79be8"/><path d="M34 98H346V128Q320 142 294 128T242 128T190 128T138 128T86 128T34 128Z" fill="#9b7ad8"/>
  <rect x="950" y="326" width="120" height="104" rx="8" fill="#d9a441"/><rect x="962" y="338" width="96" height="80" fill="#fff8ef"/><path transform="translate(-64 184)" d="M1074 214C1030 184 1048 152 1074 172C1100 152 1118 184 1074 214Z" fill="#ff8fb1"/>
  <rect x="-900" y="470" width="3000" height="190" fill="#fff8ef"/><rect x="-900" y="462" width="3000" height="14" fill="#fff" stroke="#e8d6c2" stroke-width="2"/>`;
  for (let i = -8; i < 18; i++) s += `<rect x="${12 + i * 119}" y="496" width="95" height="134" rx="5" fill="none" stroke="#eedcc8" stroke-width="4"/>`;
  s += '<rect x="-900" y="652" width="3000" height="900" fill="#c98f5c"/><rect x="-900" y="646" width="3000" height="12" fill="#fff"/>';
  for (let i = 0; i < 20; i++) s += `<path d="M-900 ${690 + i * 36}H2100" stroke="#b67c4b" stroke-width="2.5"/>`;
  s += `<ellipse cx="560" cy="768" rx="520" ry="44" fill="#b9a5ea"/><ellipse cx="560" cy="768" rx="485" ry="35" fill="#d3c6f5"/>
  <g transform="translate(${FX - 500} 0)">
  <path d="M402 640L356 788M598 640L644 788" stroke="#e9eef5" stroke-width="19" stroke-linecap="round"/><path d="M382 712H618" stroke="#e9eef5" stroke-width="13"/><path d="M402 640L356 788M598 640L644 788" stroke="#b9c6d8" stroke-width="3" opacity=".6"/>
  <rect x="374" y="366" width="252" height="294" rx="62" fill="#fff" stroke="#c9d5e4" stroke-width="4"/><rect x="396" y="388" width="208" height="260" rx="48" fill="#8fd0c4"/>${[[412, 430], [588, 430], [412, 500], [588, 500]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="8" fill="#fff" opacity=".8"/>`).join('')}
  </g><g transform="${FOX_AT}">${FOX_BODY}</g><g transform="translate(${FX - 500} 0)">
  <rect x="290" y="548" width="420" height="112" rx="40" fill="#b9c6d8"/><rect x="290" y="532" width="420" height="114" rx="40" fill="#fff" stroke="#c9d5e4" stroke-width="4"/><rect x="308" y="546" width="384" height="88" rx="28" fill="#e9f5fb"/>
  ${[418, 582].map(x => `<rect x="${x - 18}" y="490" width="36" height="46" rx="18" fill="#f26b21"/><ellipse cx="${x}" cy="532" rx="23" ry="14" fill="#fffaf6" stroke="#ecdccf" stroke-width="2"/>`).join('')}</g>
  <g transform="translate(-80 0)"><path d="M812 650L794 786M1038 650L1056 786" stroke="#9a5f35" stroke-width="22" stroke-linecap="round"/><path d="M806 560H1044L1086 636H764Z" fill="#c78650"/><path d="M764 636H1086V650Q1086 662 1074 662H776Q764 662 764 650Z" fill="#a8693d"/></g>
  <g transform="translate(72 0)"><ellipse cx="773" cy="626" rx="70" ry="10" fill="rgba(80,40,10,.3)"/><ellipse cx="773" cy="552" rx="83" ry="16" fill="#5f4fb8"/>
  ${[[735, 540], [772, 532], [810, 540], [715, 552], [752, 550], [790, 550], [828, 552]].map(p => berry(p[0], p[1], 1.45)).join('')}
  <path d="M690 552H856Q850 622 808 626H738Q696 622 690 552Z" fill="#7d6bd6"/><path d="M690 552H856L854 566H692Z" fill="#9c8cea"/>${[720, 773, 826].map(x => flake(x, 594, 11)).join('')}</g>`;
  return s;
}
const GIRL = n => `<image href="frankie-${n}.png" x="560" y="312" width="146" height="460"/>`;
layer('room', room()); layer('frankie', '<g id="frBody">' + GIRL('body') + '</g><g id="arms"></g><g id="frHead">' + GIRL('head') + '</g>'); layer('bowl', act('bowl', '<rect x="748" y="490" width="196" height="160" rx="30" fill="transparent"/>')); layer('plate'); layer('snack').style.pointerEvents = 'none';
layer('head', `<g id="foxHead"><g transform="${FOX_AT}">${FOX_HEAD}</g></g>`).style.pointerEvents = 'none';
layer('ui'); layer('hud'); layer('drag').style.pointerEvents = 'none';
const { $ } = Learn;
// Frankie's arms are both the same length and never stretch: each bends at the elbow, and she steps a little to the side
// to reach. One hand rests on the tray and one on the bowl. A berry on the move is in her bowl hand until it is in front
// of her, then in her tray hand. Past her reach, her arm just points the way.
const BONE = 62, REST = [[518, 552], [760, 556]], now = { dx: 0, h: [REST[0].slice(), REST[1].slice()] };
let aim = { dx: 0, h: REST }, easing = false, eased = 0;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function drawArms() {
  $('frBody').setAttribute('transform', `translate(${now.dx.toFixed(1)} 0)`); $('frHead').setAttribute('transform', `translate(${now.dx.toFixed(1)} 0)`);
  $('arms').innerHTML = now.h.map(([hx, hy], i) => {
    const side = i ? 1 : -1, sx = 633 + now.dx + side * 31, sy = 504, far = Math.hypot(hx - sx, hy - sy) || 1, ux = (hx - sx) / far, uy = (hy - sy) / far, d = clamp(far, 24, BONE * 2 - 2);
    const up = Math.sqrt(BONE * BONE - d * d / 4), turn = -uy * side * .6 + ux >= 0 ? 1 : -1; // the elbow points down and out
    const ex = sx + ux * d / 2 - uy * up * turn, ey = sy + uy * d / 2 + ux * up * turn, x = sx + ux * d, y = sy + uy * d, f = v => v.toFixed(1), path = `M${f(sx)} ${f(sy)}L${f(ex)} ${f(ey)}L${f(x)} ${f(y)}`;
    return `<path d="${path}" stroke="#8c9ddd" stroke-width="23" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${path}" stroke="#a9b8ee" stroke-width="20" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${f(x)}" cy="${f(y)}" r="11" fill="#f8dcc8" stroke="#efc3a8" stroke-width="1.5"/>`;
  }).join('');
}
function arms(x, y) { // where the berry is, or nothing to rest
  if (x === undefined) aim = { dx: 0, h: REST };
  else {
    const dx = clamp((x - 633) * .35, -70, 30), rel = x - 633 - dx, mix = (a, t) => [a[0] + (x - a[0]) * t, a[1] + (y + 12 - a[1]) * t];
    aim = { dx, h: [mix(REST[0], clamp(1 - rel / 50, 0, 1)), mix(REST[1], clamp(1 + rel / 50, 0, 1))] };
  }
  if (!easing) { easing = true; eased = performance.now(); requestAnimationFrame(ease); }
}
function ease(t) {
  const k = 1 - Math.exp(-Math.min(60, Math.max(0, t - eased)) / (aim.h === REST ? 90 : 14)); eased = t; let left = Math.abs(aim.dx - now.dx);
  now.dx += (aim.dx - now.dx) * k;
  now.h.forEach((h, i) => { for (const c of [0, 1]) { left += Math.abs(aim.h[i][c] - h[c]); h[c] += (aim.h[i][c] - h[c]) * k; } });
  drawArms(); if (left > .3) requestAnimationFrame(ease); else easing = false;
}
drawArms();
// Baby Fox's head: down 0 (up) to 1 (at the tray), with the mouth open or closed
function head(down, open) { $('foxHead').setAttribute('transform', `translate(0 ${(down * DIP).toFixed(1)})`); $('foxOpen').style.display = open ? '' : 'none'; }

// ---------- the tray ----------
function spots(cap) { // where berries sit on the tray: one row, rows of five, or rows of twelve
  if (cap === 8) return Array.from({ length: 8 }, (_, i) => [FX - 154 + i * 44, 604, 1.35]);
  const per = cap === 15 ? 5 : 12, gap = cap === 15 ? 56 : 30, rows = cap / per, k = cap === 15 ? 1.15 : 1.08, dy = cap === 15 ? 30 : 42;
  return Array.from({ length: cap }, (_, i) => [FX + (i % per - (per - 1) / 2) * gap, 590 + (Math.floor(i / per) - (rows - 1) / 2) * dy, k]);
}
const tag = (x, y, n, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d63f6c" stroke="#fff" stroke-width="3"/>` + text(x, y + r * .42, r * 1.2, n, '#fff');
function drawPlate(o) {
  o = o || {}; const sp = spots(LEVELS[lv].cap); let s = '';
  if (o.slots) for (let i = Q.on; i < o.slots; i++) s += `<circle class="beat" cx="${sp[i][0]}" cy="${sp[i][1]}" r="${15 * sp[i][2]}" fill="#fff0b8" stroke="#f0b93a" stroke-width="3" stroke-dasharray="6 5"/>`;
  for (let i = 0; i < Q.on; i++) {
    const [x, y, k] = sp[i], extra = o.over && i >= Q.want;
    s += `<g data-a="off:${i}" class="${i === Q.on - 1 && o.just ? 'pop' : extra ? 'beat' : ''}"><circle cx="${x}" cy="${y}" r="${17 * k}" fill="${i >= Q.base && Q.base ? '#ffe28a' : 'transparent'}"/>${berry(x, y, k)}</g>`;
    if (o.count === undefined ? o.tags : i < o.count) s += LEVELS[lv].cap === 8 ? tag(x, 560, i + 1, 16) : text(x, y + 9 * k, 17 * k, i + 1, '#fff', 'stroke="#7d0f36" stroke-width="4" paint-order="stroke" stroke-linejoin="round"');
  }
  if (o.eaten) for (let i = Q.on; i < Q.on + o.eaten; i++) s += berry(sp[i][0], sp[i][1], sp[i][2], .25);
  layer('plate', s);
}

// ---------- the level screen ----------
let lv = 0, Q = null, queue = [], at = 0, idle = 0;
function menu() {
  clearWaits(); Learn.dropDrag(); layer('snack', ''); Voice.hush(); Q = null; head(0); arms(); layer('plate', ''); layer('drag', ''); const cur = current();
  let s = '<path d="M420 190H980" stroke="#fff" stroke-width="12" stroke-dasharray="2 24" stroke-linecap="round"/>';
  const DOTS = [[[-15, 8], [15, 8], [0, -14]], [[-17, -14], [17, -14], [-17, 15], [17, 15], [0, 1]], 0, 0, [[-20, -19], [0, -19], [20, -19], [-20, 3], [0, 3], [20, 3], [-10, 24], [10, 24]]];
  LEVELS.forEach((l, i) => {
    const x = 420 + i * 140, y = 190, open = isOpen(i);
    s += act('level:' + i, (i === cur ? `<circle cx="${x}" cy="${y}" r="74" fill="url(#halo)"/>` : '') + `<circle cx="${x}" cy="${y + 6}" r="49" fill="rgba(90,50,20,.25)"/><circle cx="${x}" cy="${y}" r="49" fill="${i === cur ? 'url(#gold)' : open ? 'url(#ice)' : '#e3e6ea'}" stroke="#fff" stroke-width="5"/>` +
      (DOTS[i] ? DOTS[i].map(p => berry(x + p[0], y + p[1], i === 4 ? .62 : .82, open ? 1 : .45)).join('') : text(x, y + 20, 60, i === 2 ? '+' : '−', open ? INK : '#7f93a5')) +
      `<rect x="${x - 54}" y="${y + 58}" width="108" height="32" rx="16" fill="#fff" stroke="#e3cdb6" stroke-width="2"/>` + text(x, y + 80, 19, l.name) +
      (isDone(i) ? `<circle cx="${x + 36}" cy="${y - 36}" r="18" fill="#17977f" stroke="#fff" stroke-width="3"/><path d="M${x + 28} ${y - 36}l6 7 11-13" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ''), i === cur ? 'beat' : '');
  });
  layer('ui', s); layer('hud', hud() + pill(590, 56, 500, 76, 'Feed Baby Fox', 38, { cz: 1 }));
}

// ---------- a round ----------
function makeQueue(i) {
  const qs = [], n = LEVELS[i].of; let last = '', guard = 0;
  while (qs.length < n) {
    const easy = qs.length < n / 2; let q;
    if (i === 0) q = { want: rnd(1, easy ? 4 : 5) }; else if (i === 1) q = { want: rnd(easy ? 5 : 7, easy ? 7 : 10) }; else if (i === 4) q = { want: rnd(easy ? 11 : 14, easy ? 14 : 20) };
    else if (i === 2) { const a = rnd(1, easy ? 3 : 6); q = { a, b: rnd(1, easy ? 2 : 4) }; } else { const a = rnd(easy ? 2 : 4, easy ? 5 : 9); q = { a, b: rnd(1, Math.min(a - 1, easy ? 2 : 4)) }; }
    if (i === 1 && q.want < 6) q.want = 6;
    q.key = i === 2 ? q.a + '+' + q.b : i === 3 ? q.a + '-' + q.b : 'count' + q.want;
    if (q.key !== last && (guard++ > 60 || !qs.slice(-3).some(p => p.key === q.key))) { qs.push(q); last = q.key; }
  }
  return qs;
}
function start(i) { lv = i; at = 0; queue = makeQueue(i); ask(); }
function caption(...ids) { Q.said = ids; say(...ids); nudge(); showCap(ids); }
function showCap(ids) {
  const t = Voice.words(...ids);
  const b = layer('hud').querySelector('#cap'); if (b) b.innerHTML = act('again', `<rect x="250" y="30" width="680" height="64" rx="32" fill="rgba(90,50,20,.25)"/><rect x="250" y="24" width="680" height="64" rx="32" fill="#fff" stroke="#bfeaff" stroke-width="4"/><g transform="translate(286 56) scale(.82)"><circle r="28.5" fill="url(#ice)" stroke="#7cc9f0" stroke-width="3"/><path d="M-12 -5h6l8 -7v24l-8 -7h-6Z" fill="#123a78"/><path d="M6 -5q4 5 0 10M10 -9q7 9 0 18" stroke="#123a78" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>` + text(608, 67, t.length > 34 ? 26 : 31, t));
}
// after a quiet while, say it once more
function nudge() { clearTimeout(idle); const q = Q; idle = setTimeout(() => { if (Q === q && q && !q.busy && !document.hidden) say(...q.said); }, 20000); }
function pips() {
  const n = queue.length, x0 = FX - (n - 1) * 19; let s = `<rect x="${x0 - 28}" y="768" width="${(n - 1) * 38 + 56}" height="38" rx="19" fill="rgba(255,255,255,.75)"/>`;
  for (let i = 0; i < n; i++) s += i < at ? berry(x0 + i * 38, 788, .72) : `<circle cx="${x0 + i * 38}" cy="787" r="8" fill="#cdbfae"/>`;
  return s;
}
const bubble = inner => `<path d="M468 120H780a36 36 0 0 1 36 36V262a36 36 0 0 1 -36 36H520L440 365L462 290a36 36 0 0 1 -30 -36V156a36 36 0 0 1 36 -36Z" fill="#fff" stroke="#bfeaff" stroke-width="5" stroke-linejoin="round"/>` + inner;
function cluster(cx, cy, n, k, gap) { let s = ''; const per = n > 5 ? 5 : n; for (let i = 0; i < n; i++) { const r = Math.floor(i / per), c = Math.min(per, n - r * per); s += berry(cx + (i % per - (c - 1) / 2) * gap, cy + r * gap * .95, k); } return s; }
function drawAsk() {
  let s;
  if (Q.kind === 'count') {
    const n = Q.want, per = n === 4 ? 2 : n <= 6 ? 3 : 5, rows = Math.ceil(n / per), gap = n <= 6 ? 52 : rows > 2 ? 30 : 40, k = n <= 6 ? 1.25 : rows > 2 ? .76 : .98; s = text(530, 252, n > 9 ? 104 : 120, n);
    for (let i = 0; i < n; i++) s += berry((n <= 6 ? 640 : rows > 2 ? 642 : 622) + (i % per) * gap, 212 + (Math.floor(i / per) - (rows - 1) / 2) * gap * 1.02, k);
  } else s = text(540, 222, 92, Q.a) + text(624, 219, 80, Q.kind === 'add' ? '+' : '−', '#d63f6c') + text(708, 222, 92, Q.b) + cluster(540, Q.a > 5 ? 248 : 260, Q.a, .66, 25) + cluster(708, 260, Q.b, .66, 25);
  layer('ui', `<g style="pointer-events:none" >${bubble(s)}</g>` + pips() + `<g id="ans"></g>`); layer('hud', hud() + '<g id="cap"></g>');
}
const CHECK = act('check', '<circle cx="1080" cy="735" r="62" fill="transparent"/><circle cx="1080" cy="742" r="48" fill="#0d5f4f"/><circle cx="1080" cy="735" r="48" fill="#17977f" stroke="#fff" stroke-width="5"/><path d="M1060 736l14 15 27 -31" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>');
const answers = html => { $('ans').innerHTML = html; };
function ask() {
  clearWaits(); Learn.dropDrag(); layer('drag', ''); head(0);
  const q = queue[at]; Q = { kind: lv === 2 ? 'add' : lv === 3 ? 'take' : 'count', a: q.a, b: q.b, key: q.key, want: q.want || (lv === 2 ? q.a + q.b : q.a - q.b), on: 0, base: 0, step: 'put', missed: false };
  drawAsk();
  if (Q.kind === 'count') { drawPlate(); answers(CHECK); caption('wants-' + Q.want); }
  else if (Q.kind === 'add') { Q.on = Q.base = Q.a; drawPlate(); answers(CHECK); caption('has-' + Q.a, 'give-' + Q.b); }
  else { // Baby Fox eats some first, then Frankie says how many are left
    Q.on = Q.a; Q.busy = true; drawPlate(); caption('had-' + Q.a, 'ate-' + Q.b, 'how-many-left');
    later(1900, () => eat(Q.b, () => { Q.busy = false; chooseNumber(Q.b); }));
  }
}
// Baby Fox eats n berries off the tray: each one rolls in front, and down goes the head for a bite.
// A big pile goes a few berries to a bite.
function eat(n, done, bite) {
  if (!n) { head(0, false); done(); return; }
  bite = bite || Math.ceil(n / 5); const m = Math.min(bite, n), sp = spots(LEVELS[lv].cap), from = []; for (let i = 0; i < m; i++) from.push(sp[--Q.on]);
  drawPlate(Q.kind === 'take' && Q.step === 'put' ? { eaten: Q.a - Q.on } : {});
  const d = layer('snack'), to = i => [MOUTH[0] + (i - (m - 1) / 2) * 20, MOUTH[1] + DIP + 12];
  glide(240, t => { d.innerHTML = from.map((p, i) => berry(p[0] + (to(i)[0] - p[0]) * t, p[1] + (to(i)[1] - p[1]) * t, p[2])).join(''); head(t * .35, true); }, () =>
    glide(200, t => head(.35 + t * .65, true), () => { d.innerHTML = ''; SFX.munch(); head(1, false);
      glide(260, t => head(1 - t * .8, false), () => eat(n - m, done, bite)); }));
}
// pick the number that matches the tray
function chooseNumber(eaten) {
  Q.step = 'pick'; Q.bad = []; Q.eaten = eaten; const w = Q.want, o = shuffle([w - 2, w - 1, w + 1, w + 2].filter(v => v > 0)); let two = o.slice(0, 2);
  if (two.every(v => Math.abs(v - w) === 2)) two[0] = w + 1; Q.opts = [w, ...two].sort((a, b) => a - b); drawChoices();
}
function drawChoices() {
  answers(Q.opts.map((n, i) => { const x = FX - 160 + i * 160, y = 712, bad = Q.bad.includes(n), good = Q.ok && n === Q.want;
    return act('pick:' + n, `<g ${good ? 'class="pop"' : ''} opacity="${bad ? .5 : 1}"><rect x="${x - 70}" y="${y - 46}" width="140" height="106" rx="26" fill="rgba(60,30,10,.35)"/><rect x="${x - 70}" y="${y - 52}" width="140" height="106" rx="26" fill="${good ? 'url(#gold)' : bad ? '#dfe3e8' : 'url(#ice)'}" stroke="#fff" stroke-width="5"/>${text(x, y + 6, 58, n, bad ? '#7f93a5' : INK)}${cluster(x, n > 5 ? y + 21 : y + 31, n, n > 5 ? .46 : .6, n > 5 ? 18 : 24)}</g>`); }).join(''));
}
function miss() { if (!Q.missed) { Q.missed = true; Learn.mark(D.facts, Q.key, false); S.save(); if (at + 2 < queue.length) queue[at + 2] = queue[at]; } SFX.hmm(); }
function check() {
  if (Q.busy || Q.step !== 'put') return;
  if (!Q.on) { caption('empty'); SFX.hmm(); return; }
  if (Q.on === Q.want) { if (Q.kind === 'add') { SFX.right(); drawPlate(); chooseNumber(); caption('how-many-now'); } else right(); return; }
  miss(); const d = Q.want - Q.on; drawPlate({ tags: true, slots: d > 0 ? Q.want : 0, over: d < 0 });
  caption('thats-' + Q.on, d > 0 ? 'needs-' + d : 'over-' + Math.min(15, -d));
}
function pick(n) {
  if (Q.busy || Q.step !== 'pick' || Q.ok || Q.bad.includes(n)) return;
  if (n === Q.want) { Q.ok = true; drawChoices(); right(); return; }
  miss(); Q.bad.push(n); drawChoices(); Q.busy = true; caption('count-them'); // count the tray together, then she tries again
  const one = i => { if (i > Q.on) { later(500, () => { Q.busy = false; caption('try-again'); }); return; } drawPlate({ count: i, eaten: Q.eaten }); SFX.count(i - 1); say('n-' + i); later(780, () => one(i + 1)); };
  later(1300, () => one(1));
}
// the tray is right: Baby Fox eats it all up
function right() {
  Q.busy = true; if (!Q.missed) Learn.mark(D.facts, Q.key, true); S.save(); SFX.right(); caption('yes-' + Q.want); at++;
  drawPlate({ tags: Q.kind === 'count', eaten: Q.eaten });
  later(1400, () => {
    if (Q.step === 'put') answers(''); Q.step = 'eat';
    eat(Q.on, () => { say('yum'); hearts(); later(1500, () => { if (at >= queue.length) finish(); else ask(); }); });
  });
}
function hearts() {
  layer('drag', [[440, 400], [468, 450], [150, 420], [172, 350], [440, 340]].map((p, i) => `<g class="pop"><path transform="translate(${p[0]} ${p[1]}) scale(${1.5 + i % 2 * .6})" d="M0 8C-14 -2 -9 -13 0 -6C9 -13 14 -2 0 8Z" fill="#ff6f9a"/></g>`).join(''));
}
function finish() {
  clearWaits(); head(0); layer('plate', ''); const l = D.levels[lv + 1] || (D.levels[lv + 1] = { n: 0 }); l.n++; l.t = Date.now(); S.save();
  hearts(); SFX.yay(); Learn.confetti(50, 120, 1060); Q = { said: ['full'], busy: true, over: true };
  const more = lv < 4;
  layer('ui', act('menu', `<circle cx="${more ? 740 : 840}" cy="250" r="66" fill="rgba(90,50,20,.25)"/><circle cx="${more ? 740 : 840}" cy="243" r="66" fill="url(#ice)" stroke="#fff" stroke-width="6"/><path transform="translate(${more ? 704 : 804} 205) scale(3)" d="M3 11L12 3l9 8v10h-6v-6H9v6H3Z" fill="${INK}"/>`) +
    (more ? act('go', `<circle cx="930" cy="250" r="66" fill="#0d5f4f"/><circle cx="930" cy="243" r="66" fill="#17977f" stroke="#fff" stroke-width="6"/><path d="M910 210L958 243L910 276Z" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>`, 'beat') : ''));
  layer('hud', hud() + '<g id="cap"></g>'); caption('full');
}

// ---------- taps and drags ----------
const canPut = () => Q && Q.step === 'put' && !Q.busy;
// once she changes the tray after a wrong check, the caption goes back to what Baby Fox asked for
function reask() { const ids = Q.kind === 'add' ? ['has-' + Q.a, 'give-' + Q.b] : ['wants-' + Q.want]; if (Q.said[0] !== ids[0]) { Q.said = ids; showCap(ids); } }
function put() {
  if (!canPut()) return; if (Q.on >= LEVELS[lv].cap) { SFX.hmm(); return; }
  Q.on++; reask(); SFX.drop(); drawPlate({ tags: true, just: true }); say('n-' + Q.on); nudge();
}
// a tap on the bowl: Frankie carries a berry over to the tray herself
let trip = null;
function land() { if (trip) { const t = trip; trip = null; t.stop = true; layer('drag', ''); arms(); put(); } }
function send() {
  land(); if (!canPut()) return; if (Q.on >= LEVELS[lv].cap) { SFX.hmm(); return; }
  const me = trip = {}, [x, y] = spots(LEVELS[lv].cap)[Q.on];
  glide(620, t => { if (!me.stop) hold(BOWL[0] + (x - BOWL[0]) * t, BOWL[1] + (y - BOWL[1]) * t - Math.sin(t * Math.PI) * 24); }, () => { if (!me.stop) land(); });
}
function hold(x, y) { layer('drag', berry(x, y, 1.6)); arms(x, y); }
function carry(from) { // a berry follows her finger, in Frankie's hand: from the bowl, or back off the tray
  const drop = () => { layer('drag', ''); arms(); };
  return { move(x, y) { hold(x, y - 30); }, cancel() { drop(); if (from === 'plate') put(); },
    end(x, y, moved) { drop(); const over = x > FX - 220 && x < FX + 220 && y > 470 && y < 700; if (from === 'bowl') { if (!moved) send(); else if (over) put(); } else if (moved && over) put(); } };
}
Learn.onMute = m => { const b = layer('hud').querySelector('[data-a=mute]'); if (b) b.outerHTML = round('mute', 1116, 56, m ? 'mute' : 'sound', 'Sound on or off'); if (m) Voice.hush(); else if (Q && Q.said && !Q.busy) say(...Q.said); };
Learn.listen((a, v) => {
  if (a === 'back' || a === 'menu') { if (trip) trip.stop = true; trip = null; } else land();
  if (a === 'back') { SFX.tap(); if (Q) menu(); else Learn.go('../learn/?kid=frankie', "Back to Frankie's learning…"); return; }
  if (a === 'level') { v = +v; if (isOpen(v)) { SFX.tap(); start(v); } else { SFX.hmm(); say('first'); } return; }
  if (!Q) return;
  if (a === 'again') { if (!Q.busy || Q.over) { SFX.tap(); say(...Q.said); nudge(); } return; }
  if (a === 'menu') { SFX.tap(); return menu(); }
  if (a === 'go') { SFX.tap(); return start(lv + 1); }
  if (a === 'bowl' && canPut()) { nudge(); return carry('bowl'); }
  if (a === 'off' && canPut()) { if (Q.on <= Q.base) return; Q.on--; reask(); SFX.drop(); drawPlate({ tags: true }); nudge(); return carry('plate'); }
  if (a === 'check') return check();
  if (a === 'pick') pick(+v);
});
menu();
if (window.ldHide) ldHide();
window.__fox = { get Q() { return Q; }, get at() { return at; }, get queue() { return queue; }, D };
})();
