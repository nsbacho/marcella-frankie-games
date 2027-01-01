// Feed Baby Fox (Frankie): Baby Fox sits in his high chair and asks for berries, and Frankie, across the table, counts
// them from the bowl onto his plate. Five levels: 1 to 5, 6 to 10, add, take away, and 11 to 20.
// Everything is spoken (voice.js) and shown with berries, so she never has to read. Nothing is timed and nothing can be
// lost: a wrong answer is counted out together and she tries again, and it comes back later in the round.
// She decides when the plate is right and taps the green check; the game never stops her at the right number.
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
const ARM = (a, b, c) => { const d = `M${a}Q${b} ${c}`; return `<path d="${d}" stroke="#a9b8ee" stroke-width="21" fill="none" stroke-linecap="round"/><circle cx="${c[0] + 5}" cy="${c[1]}" r="12" fill="#f8dcc8"/>`; };
function room() {
  let s = ''; for (let i = -16; i < 36; i++) s += `<rect x="${i * 60}" y="-500" width="30" height="1020" fill="#fbe3cb"/>`;
  s += `<rect x="52" y="112" width="276" height="290" rx="14" fill="#fff" stroke="#e3cdb6" stroke-width="3"/><rect x="68" y="128" width="244" height="258" fill="#7db9ea"/><path d="M68 320Q150 285 220 312T312 300V386H68Z" fill="#eef8ff"/><path d="M95 322l20 -58 20 58ZM262 312l16 -48 16 48Z" fill="#4f8f86"/>${[[100, 170], [150, 230], [210, 160], [280, 220], [240, 262], [90, 250], [290, 150]].map(p => flake(p[0], p[1], 9)).join('')}<path d="M190 128V386M68 250H312" stroke="#fff" stroke-width="9"/>
  <path d="M40 104H122Q118 250 62 330L40 334ZM340 104H258Q262 250 318 330L340 334Z" fill="#b79be8"/><path d="M34 98H346V128Q320 142 294 128T242 128T190 128T138 128T86 128T34 128Z" fill="#9b7ad8"/>
  <rect x="1010" y="128" width="128" height="112" rx="8" fill="#d9a441"/><rect x="1022" y="140" width="104" height="88" fill="#fff8ef"/><path d="M1074 214C1030 184 1048 152 1074 172C1100 152 1118 184 1074 214Z" fill="#ff8fb1"/>
  <rect x="-900" y="470" width="3000" height="190" fill="#fff8ef"/><rect x="-900" y="462" width="3000" height="14" fill="#fff" stroke="#e8d6c2" stroke-width="2"/>`;
  for (let i = -8; i < 18; i++) s += `<rect x="${12 + i * 119}" y="496" width="95" height="134" rx="5" fill="none" stroke="#eedcc8" stroke-width="4"/>`;
  s += '<rect x="-900" y="652" width="3000" height="900" fill="#c98f5c"/><rect x="-900" y="646" width="3000" height="12" fill="#fff"/>';
  for (let i = 0; i < 20; i++) s += `<path d="M-900 ${690 + i * 36}H2100" stroke="#b67c4b" stroke-width="2.5"/>`;
  s += `<ellipse cx="600" cy="768" rx="500" ry="44" fill="#b9a5ea"/><ellipse cx="600" cy="768" rx="465" ry="35" fill="#d3c6f5"/>
  <path d="M1106 380Q1124 380 1124 400L1116 640H1090L1094 400Q1094 380 1106 380Z" fill="#a8693d"/><path d="M1100 640l14 140M960 640l-8 140" stroke="#a8693d" stroke-width="17" stroke-linecap="round"/><rect x="926" y="626" width="196" height="24" rx="12" fill="#bb7a49"/>
  <g id="frankie">${FRANKIE_SVG}<g id="armRest">${ARM([58, -178], [104, -120], [166, -112])}</g></g>
  <path d="M110 620L72 782M262 620L300 782" stroke="#e9eef5" stroke-width="17" stroke-linecap="round"/><path d="M92 700H280" stroke="#e9eef5" stroke-width="12"/><path d="M110 620L72 782M262 620L300 782" stroke="#b9c6d8" stroke-width="3" opacity=".6"/>
  <rect x="88" y="350" width="196" height="286" rx="54" fill="#fff" stroke="#c9d5e4" stroke-width="4"/><rect x="106" y="368" width="160" height="250" rx="42" fill="#8fd0c4"/>${[[130, 400], [240, 400], [130, 470], [240, 470], [130, 540], [240, 540]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="#fff" opacity=".8"/>`).join('')}
  <g id="fox" transform="translate(${186 - 365 * 2.35} ${292 - 548 * 2.35}) scale(2.35)">${FOX_SVG}</g>
  <path d="M372 650L352 786M840 650L860 786" stroke="#9a5f35" stroke-width="24" stroke-linecap="round"/><path d="M352 536H876L926 636H302Z" fill="#c78650"/><path d="M302 636H926V652Q926 664 914 664H314Q302 664 302 652Z" fill="#a8693d"/><path d="M372 556H858M350 600H884" stroke="#b97743" stroke-width="3" opacity=".6"/>
  <ellipse cx="502" cy="602" rx="166" ry="38" fill="rgba(80,40,10,.25)"/><ellipse cx="502" cy="592" rx="166" ry="42" fill="#7cc9f0"/><ellipse cx="502" cy="584" rx="166" ry="42" fill="#f6fdff" stroke="#bfeaff" stroke-width="4"/><ellipse cx="502" cy="584" rx="136" ry="30" fill="#dff3fd"/>
  <ellipse cx="773" cy="626" rx="70" ry="10" fill="rgba(80,40,10,.3)"/><ellipse cx="773" cy="552" rx="83" ry="16" fill="#5f4fb8"/>
  <rect x="66" y="540" width="240" height="34" rx="17" fill="#c9d5e4"/><rect x="66" y="532" width="240" height="32" rx="16" fill="#fff" stroke="#c9d5e4" stroke-width="3"/>${[138, 236].map(x => `<rect x="${x - 17}" y="496" width="34" height="44" rx="17" fill="#f26b21"/><ellipse cx="${x}" cy="537" rx="21" ry="14" fill="#fffaf6" stroke="#ecdccf" stroke-width="2"/>`).join('')}
  ${[[735, 540], [772, 532], [810, 540], [715, 552], [752, 550], [790, 550], [828, 552]].map(p => berry(p[0], p[1], 1.45)).join('')}
  <path d="M690 552H856Q850 622 808 626H738Q696 622 690 552Z" fill="#7d6bd6"/><path d="M690 552H856L854 566H692Z" fill="#9c8cea"/>${[720, 773, 826].map(x => flake(x, 594, 11)).join('')}`;
  return s;
}
layer('room', room()); layer('feed', `<g id="feedArm" style="display:none"><g transform="translate(1046 636) rotate(-9) scale(-1.12 1.12)">${ARM([58, -178], [130, -170], [228, -206])}</g><path d="M722 447Q620 395 506 404" stroke="#aeb9c8" stroke-width="10" fill="none" stroke-linecap="round"/><ellipse cx="478" cy="408" rx="34" ry="15" fill="#c9d3df" stroke="#9aa7b8" stroke-width="2"/></g>`).style.pointerEvents = 'none';
layer('bowl', act('bowl', '<rect x="676" y="490" width="196" height="160" rx="30" fill="transparent"/>')); layer('plate'); layer('ui'); layer('hud'); layer('drag').style.pointerEvents = 'none';
const { $ } = Learn;
// spoon: Frankie leans over and holds out a spoon; otherwise her hand rests by the bowl
function pose(spoon, open) {
  $('frankie').setAttribute('transform', `translate(1046 636) rotate(${spoon ? -9 : 0}) scale(-1.12 1.12)`);
  $('armRest').style.display = spoon ? 'none' : ''; $('feedArm').style.display = spoon ? '' : 'none'; $('foxOpen').style.display = open ? '' : 'none';
}
const MOUTH = [204, 462], SPOON = [478, 392];

// ---------- the plate ----------
function spots(cap) { // where berries sit on the plate: one row, rows of five, or rows of twelve
  if (cap === 8) return Array.from({ length: 8 }, (_, i) => [372 + i * 37, 580, 1.25]);
  const per = cap === 15 ? 5 : 12, gap = cap === 15 ? 46 : 24.5, rows = cap / per, k = cap === 15 ? 1.15 : .95;
  return Array.from({ length: cap }, (_, i) => [502 + (i % per - (per - 1) / 2) * gap, 580 + (Math.floor(i / per) - (rows - 1) / 2) * (cap === 15 ? 29 : 31) - 3, k]);
}
const tag = (x, y, n, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d63f6c" stroke="#fff" stroke-width="3"/>` + text(x, y + r * .42, r * 1.2, n, '#fff');
function drawPlate(o) {
  o = o || {}; const sp = spots(LEVELS[lv].cap); let s = '';
  if (o.slots) for (let i = Q.on; i < o.slots; i++) s += `<circle class="beat" cx="${sp[i][0]}" cy="${sp[i][1]}" r="${15 * sp[i][2]}" fill="#fff0b8" stroke="#f0b93a" stroke-width="3" stroke-dasharray="6 5"/>`;
  for (let i = 0; i < Q.on; i++) {
    const [x, y, k] = sp[i], extra = o.over && i >= Q.want;
    s += `<g data-a="off:${i}" class="${i === Q.on - 1 && o.just ? 'pop' : extra ? 'beat' : ''}"><circle cx="${x}" cy="${y}" r="${17 * k}" fill="${i >= Q.base && Q.base ? '#ffe28a' : 'transparent'}"/>${berry(x, y, k)}</g>`;
    if (o.count === undefined ? o.tags : i < o.count) s += LEVELS[lv].cap === 8 ? tag(x, 530, i + 1, 16) : text(x, y + 9 * k, 17 * k, i + 1, '#fff', 'stroke="#7d0f36" stroke-width="4" paint-order="stroke" stroke-linejoin="round"');
  }
  if (o.eaten) for (let i = Q.on; i < Q.on + o.eaten; i++) s += berry(sp[i][0], sp[i][1], sp[i][2], .25);
  layer('plate', s);
}

// ---------- the level screen ----------
let lv = 0, Q = null, queue = [], at = 0, idle = 0;
function menu() {
  clearWaits(); Learn.dropDrag(); Voice.hush(); Q = null; pose(); layer('plate', ''); layer('drag', ''); const cur = current();
  let s = '<path d="M400 205H864" stroke="#fff" stroke-width="12" stroke-dasharray="2 24" stroke-linecap="round"/>';
  const DOTS = [[[-15, 8], [15, 8], [0, -14]], [[-17, -14], [17, -14], [-17, 15], [17, 15], [0, 1]], 0, 0, [[-20, -19], [0, -19], [20, -19], [-20, 3], [0, 3], [20, 3], [-10, 24], [10, 24]]];
  LEVELS.forEach((l, i) => {
    const x = 400 + i * 116, y = 205, open = isOpen(i);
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
  const n = queue.length, x0 = 590 - (n - 1) * 19; let s = `<rect x="${x0 - 28}" y="768" width="${(n - 1) * 38 + 56}" height="38" rx="19" fill="rgba(255,255,255,.75)"/>`;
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
  layer('ui', `<g style="pointer-events:none">${bubble(s)}</g>` + pips() + `<g id="ans"></g>`); layer('hud', hud() + '<g id="cap"></g>');
}
const CHECK = act('check', '<circle cx="1080" cy="735" r="62" fill="transparent"/><circle cx="1080" cy="742" r="48" fill="#0d5f4f"/><circle cx="1080" cy="735" r="48" fill="#17977f" stroke="#fff" stroke-width="5"/><path d="M1060 736l14 15 27 -31" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>');
const answers = html => { $('ans').innerHTML = html; };
function ask() {
  clearWaits(); Learn.dropDrag(); layer('drag', ''); pose();
  const q = queue[at]; Q = { kind: lv === 2 ? 'add' : lv === 3 ? 'take' : 'count', a: q.a, b: q.b, key: q.key, want: q.want || (lv === 2 ? q.a + q.b : q.a - q.b), on: 0, base: 0, step: 'put', missed: false };
  drawAsk();
  if (Q.kind === 'count') { drawPlate(); answers(CHECK); caption('wants-' + Q.want); }
  else if (Q.kind === 'add') { Q.on = Q.base = Q.a; drawPlate(); answers(CHECK); caption('has-' + Q.a, 'give-' + Q.b); }
  else { // he eats some first, then she says how many are left
    Q.on = Q.a; Q.busy = true; drawPlate(); caption('had-' + Q.a, 'ate-' + Q.b, 'how-many-left');
    later(1900, () => eat(Q.b, () => { Q.busy = false; chooseNumber(Q.b); }));
  }
}
// berries fly one at a time from the plate to his mouth
function eat(n, done) {
  if (!n) { $('foxOpen').style.display = 'none'; done(); return; }
  const sp = spots(LEVELS[lv].cap), [x, y, k] = sp[Q.on - 1]; Q.on--; drawPlate(Q.kind === 'take' ? { eaten: Q.a - Q.on } : {}); $('foxOpen').style.display = '';
  const d = layer('drag'); glide(520, t => { d.innerHTML = berry(x + (MOUTH[0] - x) * t, y + (MOUTH[1] - y) * t - Math.sin(t * Math.PI) * 110, k * (1 - t * .45)); }, () => { d.innerHTML = ''; SFX.munch(); later(160, () => eat(n - 1, done)); });
}
// pick the number that matches the plate
function chooseNumber(eaten) {
  Q.step = 'pick'; Q.bad = []; Q.eaten = eaten; const w = Q.want, o = shuffle([w - 2, w - 1, w + 1, w + 2].filter(v => v > 0)); let two = o.slice(0, 2);
  if (two.every(v => Math.abs(v - w) === 2)) two[0] = w + 1; Q.opts = [w, ...two].sort((a, b) => a - b); drawChoices();
}
function drawChoices() {
  answers(Q.opts.map((n, i) => { const x = 430 + i * 160, y = 702, bad = Q.bad.includes(n), good = Q.ok && n === Q.want;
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
  miss(); Q.bad.push(n); drawChoices(); Q.busy = true; caption('count-them'); // count the plate together, then she tries again
  const one = i => { if (i > Q.on) { later(500, () => { Q.busy = false; caption('try-again'); }); return; } drawPlate({ count: i, eaten: Q.eaten }); SFX.count(i - 1); say('n-' + i); later(780, () => one(i + 1)); };
  later(1300, () => one(1));
}
// the plate is right: Frankie feeds him a berry by spoon, and he eats the rest himself
function right() {
  Q.busy = true; if (!Q.missed) Learn.mark(D.facts, Q.key, true); S.save(); SFX.right(); caption('yes-' + Q.want); at++;
  drawPlate({ tags: Q.kind === 'count', eaten: Q.eaten });
  later(1300, () => {
    if (Q.step === 'put') answers(''); Q.on--; Q.eaten = 0; drawPlate(); pose(true, true); const d = layer('drag'); d.innerHTML = berry(SPOON[0], SPOON[1], 1.5);
    later(450, () => glide(700, t => { d.innerHTML = berry(SPOON[0] + (MOUTH[0] - SPOON[0]) * t, SPOON[1] + (MOUTH[1] - SPOON[1]) * t - Math.sin(t * Math.PI) * 46, 1.5 - t * .6); }, () => {
      d.innerHTML = ''; pose(true, false); SFX.munch(); say('yum'); hearts(); Q.on = 0; layer('plate', '');
      later(1500, () => { if (at >= queue.length) finish(); else ask(); });
    }));
  });
}
function hearts() {
  layer('drag', [[330, 330], [400, 360], [90, 300], [60, 420], [415, 290]].map((p, i) => `<g class="pop"><path transform="translate(${p[0]} ${p[1]}) scale(${1.5 + i % 2 * .6})" d="M0 8C-14 -2 -9 -13 0 -6C9 -13 14 -2 0 8Z" fill="#ff6f9a"/></g>`).join(''));
}
function finish() {
  clearWaits(); pose(); layer('plate', ''); const l = D.levels[lv + 1] || (D.levels[lv + 1] = { n: 0 }); l.n++; l.t = Date.now(); S.save();
  hearts(); SFX.yay(); Learn.confetti(50, 120, 1060); Q = { said: ['full'], busy: true, over: true };
  const more = lv < 4;
  layer('ui', act('menu', `<circle cx="${more ? 500 : 590}" cy="250" r="66" fill="rgba(90,50,20,.25)"/><circle cx="${more ? 500 : 590}" cy="243" r="66" fill="url(#ice)" stroke="#fff" stroke-width="6"/><path transform="translate(${more ? 464 : 554} 205) scale(3)" d="M3 11L12 3l9 8v10h-6v-6H9v6H3Z" fill="${INK}"/>`) +
    (more ? act('go', `<circle cx="690" cy="250" r="66" fill="#0d5f4f"/><circle cx="690" cy="243" r="66" fill="#17977f" stroke="#fff" stroke-width="6"/><path d="M670 210L718 243L670 276Z" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>`, 'beat') : ''));
  layer('hud', hud() + '<g id="cap"></g>'); caption('full');
}

// ---------- taps and drags ----------
const canPut = () => Q && Q.step === 'put' && !Q.busy;
// once she changes the plate after a wrong check, the caption goes back to what Baby Fox asked for
function reask() { const ids = Q.kind === 'add' ? ['has-' + Q.a, 'give-' + Q.b] : ['wants-' + Q.want]; if (Q.said[0] !== ids[0]) { Q.said = ids; showCap(ids); } }
function put() {
  if (!canPut()) return; if (Q.on >= LEVELS[lv].cap) { SFX.hmm(); return; }
  Q.on++; reask(); SFX.drop(); drawPlate({ tags: true, just: true }); say('n-' + Q.on); nudge();
}
function carry(from) { // a berry follows her finger: from the bowl, or back off the plate
  const d = layer('drag', `<g>${berry(0, 0, 1.75)}</g>`), g = d.firstChild;
  return { move(x, y) { g.setAttribute('transform', `translate(${x} ${y - 30})`); }, cancel() { layer('drag', ''); if (from === 'plate') put(); },
    end(x, y, moved) { layer('drag', ''); const over = x > 300 && x < 682 && y > 420 && y < 690; if (from === 'bowl') { if (!moved || over) put(); } else if (moved && over) put(); } };
}
Learn.onMute = m => { const b = layer('hud').querySelector('[data-a=mute]'); if (b) b.outerHTML = round('mute', 1116, 56, m ? 'mute' : 'sound', 'Sound on or off'); if (m) Voice.hush(); else if (Q && Q.said && !Q.busy) say(...Q.said); };
Learn.listen((a, v) => {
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
