// Shared by the learning games: the drawing stage, taps and drags, sounds, saved progress and the small drawings
// (pills, buttons, snowflakes) they have in common. Load it before the game's own game.js.
(function () {
'use strict';
const $ = id => document.getElementById(id);
const INK = '#123a78', stage = $('stage'), SVGNS = 'http://www.w3.org/2000/svg';
stage.setAttribute('viewBox', '0 0 1180 820'); stage.setAttribute('preserveAspectRatio', 'xMidYMid meet');

// ---------- drawing ----------
stage.innerHTML = `<defs>
<linearGradient id="ice" x2="0" y2="1"><stop stop-color="#f2fcff"/><stop offset=".45" stop-color="#bfeaff"/><stop offset="1" stop-color="#7cc9f0"/></linearGradient>
<linearGradient id="gold" x2="0" y2="1"><stop stop-color="#fff0b0"/><stop offset="1" stop-color="#f0b93a"/></linearGradient>
<linearGradient id="pan" x2="0" y2="1"><stop stop-color="#f6fdff"/><stop offset="1" stop-color="#d3effd"/></linearGradient>
<linearGradient id="brick" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#bfe9ff"/><stop offset="1" stop-color="#86cdf3"/></linearGradient>
<linearGradient id="cone" x2="1"><stop stop-color="#7db8ee"/><stop offset=".45" stop-color="#4b86d4"/><stop offset="1" stop-color="#2d5cab"/></linearGradient>
<radialGradient id="halo"><stop offset=".45" stop-color="#ffdf80" stop-opacity=".95"/><stop offset="1" stop-color="#ffdf80" stop-opacity="0"/></radialGradient>
<symbol id="fl" viewBox="-12 -12 24 24"><g fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round">${[0, 60, 120, 180, 240, 300].map(a => `<path transform="rotate(${a})" d="M0 0V-10M0 -5.5L-2.8 -8M0 -5.5L2.8 -8"/>`).join('')}</g></symbol>
</defs>`;
const layers = {};
// named layers, drawn in the order they are first asked for
function layer(name, html) {
  let g = layers[name];
  if (!g) { g = layers[name] = document.createElementNS(SVGNS, 'g'); stage.appendChild(g); }
  if (html !== undefined) g.innerHTML = html;
  return g;
}
const text = (x, y, size, t, fill, extra) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill || INK}" text-anchor="middle" ${extra || ''}>${t}</text>`;
const flake = (x, y, r, col) => `<use href="#fl" x="${x - r * 1.15}" y="${y - r * 1.15}" width="${r * 2.3}" height="${r * 2.3}" color="${col || '#fff'}"/>`;
const act = (a, inner, cls) => `<g data-a="${a}" role="button" class="${cls || ''}">${inner}</g>`;
function pill(x, y, w, h, t, size, o) {
  o = o || {};
  return `<rect x="${x - w / 2}" y="${y - h / 2 + 6}" width="${w}" height="${h}" rx="${h / 2}" fill="rgba(10,40,90,.35)"/><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${o.fill || 'url(#ice)'}" stroke="#fff" stroke-width="4"/>` + text(x + (o.dx || 0), y + size * .35, size, t, o.ink, o.cz ? 'class="cz"' : '');
}
const ICON = {
  back: '<path transform="translate(-14 -14) scale(1.17)" d="M10 5 3 11.5 10 18v-4c5 0 8.5 1.3 11 5-1-6.5-4.5-10-11-10.5Z" fill="#123a78"/>',
  sound: '<path d="M-12 -5h6l8 -7v24l-8 -7h-6Z" fill="#123a78"/><path d="M6 -5q4 5 0 10M10 -9q7 9 0 18" stroke="#123a78" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  mute: '<path d="M-12 -5h6l8 -7v24l-8 -7h-6Z" fill="#123a78"/><path d="M6 -4l8 8M14 -4l-8 8" stroke="#123a78" stroke-width="2.8" stroke-linecap="round"/>'
};
const round = (a, x, y, icon, label, k) => `<g data-a="${a}" role="button" aria-label="${label}" transform="translate(${x} ${y}) scale(${k || 1})"><circle r="42" fill="transparent"/><circle cy="4" r="30" fill="rgba(10,40,90,.3)"/><circle r="28.5" fill="url(#ice)" stroke="#fff" stroke-width="3"/>${ICON[icon]}</g>`;
const hud = () => round('back', 64, 56, 'back', 'Back') + round('mute', 1116, 56, muted ? 'mute' : 'sound', 'Sound on or off');
function confetti(n, x0, x1) {
  const C = ['#ffd36b', '#ff9cc0', '#9ff0d2', '#7cc9f0', '#c9b3ff', '#fff'];
  let s = ''; for (let i = 0; i < n; i++) s += `<rect class="fall" style="animation-delay:${(Math.random() * .7).toFixed(2)}s" x="${(x0 + Math.random() * (x1 - x0)).toFixed(0)}" y="${(60 + Math.random() * 160).toFixed(0)}" width="13" height="17" rx="3" fill="${C[i % 6]}"/>`;
  layer('confetti', s).style.pointerEvents = 'none'; later(2700, () => layer('confetti', ''));
}

// ---------- time: everything waiting is dropped when the screen changes ----------
let waits = new Set(), frames = new Set();
function later(ms, fn) { const t = setTimeout(() => { waits.delete(t); fn(); }, ms); waits.add(t); return t; }
function glide(ms, fn, done) { // fn gets 0..1, eased
  const o = { on: true }, t0 = performance.now(); frames.add(o);
  (function step(now) { if (!o.on) return; const t = Math.min(1, Math.max(0, (now - t0) / ms)); fn(t * t * (3 - 2 * t)); if (t < 1) requestAnimationFrame(step); else { frames.delete(o); if (done) done(); } })(t0);
}
function clearWaits() { waits.forEach(clearTimeout); waits.clear(); frames.forEach(o => { o.on = false; }); frames.clear(); layer('confetti', ''); }

// ---------- sound ----------
let muted = false; try { muted = localStorage.getItem('learning.muted') === '1'; } catch (e) {}
let AC = null, master = null, onMute = null;
function audio() {
  if (AC) { if (AC.state !== 'running') AC.resume(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = AC.createGain(); master.gain.value = muted ? 0 : .8; master.connect(AC.destination);
}
function tone(f, when, dur, type, vol, f2) {
  if (!AC || muted) return;
  const t = AC.currentTime + (when || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .2, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
}
const bell = (f, w, v) => { tone(f, w, .6, 'sine', v || .15); tone(f * 2.76, w, .25, 'sine', (v || .15) * .25); };
const SFX = {
  tap() { tone(880, 0, .07, 'sine', .12); },
  drop() { tone(520, 0, .12, 'sine', .14, 780); },
  count(i) { const s = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319, 1397, 1568]; bell(s[i % s.length], 0, .11); },
  right() { [784, 988, 1175, 1568].forEach((f, i) => bell(f, i * .08, .13)); },
  hmm() { tone(392, 0, .2, 'triangle', .14); tone(330, .16, .28, 'triangle', .12); },
  brick() { tone(260, 0, .09, 'triangle', .22, 170); bell(1568, .07, .07); },
  yay() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => bell(f, i * .1, .14)); },
  munch() { [0, .17, .34].forEach(w => tone(190, w, .08, 'triangle', .2, 120)); }
};
function toggleMute() { muted = !muted; try { localStorage.setItem('learning.muted', muted ? '1' : '0'); } catch (e) {} audio(); if (master) master.gain.value = muted ? 0 : .8; if (onMute) onMute(muted); }

// ---------- taps and drags ----------
// Buttons (data-a="name:value") answer the moment a finger touches them. A game can start a drag from any of them by
// returning {move(x, y), end(x, y, moved), cancel()} from its handler. Only one finger counts at a time.
let drag = null, pid = null, sx = 0, sy = 0, farthest = 0;
function point(e) { const m = stage.getScreenCTM(); return m ? { x: (e.clientX - m.e) / m.a, y: (e.clientY - m.f) / m.d } : { x: 0, y: 0 }; }
function listen(handler) {
  stage.addEventListener('pointerdown', e => {
    if (e.button > 0 || drag) return; e.preventDefault(); audio();
    const el = e.target.closest && e.target.closest('[data-a]'); if (!el) return;
    const p = point(e), a = el.getAttribute('data-a').split(':');
    if (a[0] === 'mute') { toggleMute(); SFX.tap(); return; }
    const d = handler(a[0], a[1], p.x, p.y, el);
    if (d && d.move) { drag = d; pid = e.pointerId; sx = p.x; sy = p.y; farthest = 0; d.move(p.x, p.y); }
  });
  addEventListener('pointermove', e => { if (!drag || e.pointerId !== pid) return; const p = point(e); farthest = Math.max(farthest, Math.hypot(p.x - sx, p.y - sy)); drag.move(p.x, p.y); });
  addEventListener('pointerup', e => { if (!drag || e.pointerId !== pid) return; const d = drag, p = point(e); drag = null; d.end(p.x, p.y, farthest > 14); });
  addEventListener('pointercancel', e => { if (!drag || e.pointerId !== pid) return; dropDrag(); });
}
function dropDrag() { if (drag) { const d = drag; drag = null; if (d.cancel) d.cancel(); } }
addEventListener('touchend', audio, { passive: true }); // iOS only lets sound start once a finger lifts
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
['resize', 'orientationchange'].forEach(ev => addEventListener(ev, () => { scrollTo(0, 0); setTimeout(() => scrollTo(0, 0), 300); }));

// ---------- leaving ----------
let leaving = false;
function go(href, msg) { if (leaving) return; leaving = true; if (window.ldShow) ldShow(msg); location.href = href; setTimeout(() => { leaving = false; }, 4000); }
addEventListener('pageshow', () => { leaving = false; });

// ---------- saved progress ----------
// Made so the three iPads can be synced later without losing anything. Everything in a save only ever grows, or carries
// the time it last changed (t), so two iPads' saves can be merged: keep the larger number, every finished item, and the
// newer of two records with a t. Settings like sound are kept apart because they belong to the iPad, not the girl.
// Opening a game with ?open=all unlocks everything for trying it out, in a separate save, so real progress is untouched.
const openAll = /[?&]open=all\b/.test(location.search);
function store(key, blank) {
  key += openAll ? '.test' : ''; let s = null;
  try { s = JSON.parse(localStorage.getItem(key)); } catch (e) {}
  const data = Object.assign({}, blank, s && typeof s === 'object' ? s : null);
  for (const k in blank) if (blank[k] && typeof blank[k] === 'object' && (!data[k] || typeof data[k] !== 'object')) data[k] = blank[k];
  return { data, save() { data.t = Date.now(); try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) {} } };
}
// remembers how each question goes: r right on the first try, w not yet
function mark(stats, key, ok) { const s = stats[key] || (stats[key] = { r: 0, w: 0, t: 0 }); s[ok ? 'r' : 'w']++; s.t = Date.now(); }

window.Learn = { $, INK, stage, layer, text, flake, act, pill, round, hud, confetti, later, glide, clearWaits, SFX, listen, dropDrag, go, store, mark, openAll,
  isMuted: () => muted, set onMute(f) { onMute = f; },
  shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } };
})();
