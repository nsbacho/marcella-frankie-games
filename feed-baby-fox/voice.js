// Everything Feed Baby Fox says, one short clip at a time. Each line has an id and its words.
// For now the iPad's built-in voice reads them. To use a real recording instead, save it as voice/<id>.m4a
// (for example voice/wants-6.m4a), add its id to RECORDED below, and add the file to CORE in sw.js.
// Any line without a recording keeps the built-in voice, so recordings can be added a few at a time.
(function () {
'use strict';
const RECORDED = [];

const b = n => n === 1 ? '1 berry' : n + ' berries', L = {
  'level-1': 'Count to 5!', 'level-2': 'Count to 10!', 'level-3': "Let's add!", 'level-4': "Let's take away!", 'level-5': 'Count to 20!',
  'first': 'Finish this one first!', 'how-many-now': 'How many does she have now?', 'how-many-left': 'How many are left?',
  'count-them': "Let's count them!", 'try-again': 'Which number is it?', 'yum': 'Yum, yum!', 'full': 'Baby Fox is full! Great job, Frankie!', 'empty': 'Put some berries on her tray!'
};
for (let n = 1; n <= 24; n++) L['n-' + n] = n + '';                             // counting aloud
for (let n = 1; n <= 20; n++) { L['wants-' + n] = `Baby Fox wants ${b(n)}!`; L['yes-' + n] = `Yes! ${b(n)}!`; }
for (let n = 1; n <= 24; n++) L['thats-' + n] = `That's ${n}.`;
for (let n = 1; n <= 19; n++) L['needs-' + n] = `She needs ${n} more!`;
for (let n = 1; n <= 15; n++) L['over-' + n] = `Take ${n} off!`;
for (let n = 1; n <= 10; n++) { L['has-' + n] = `She has ${n}.`; L['give-' + n] = `Give her ${n} more!`; L['had-' + n] = `She had ${n}.`; L['ate-' + n] = `She ate ${n}.`; }

const synth = window.speechSynthesis; let best = null, ready = false, held = null, run = 0, clip = null, keep = [];
function choose() {
  if (!synth) return; const v = synth.getVoices().filter(x => /^en[-_]US/i.test(x.lang));
  best = v.find(x => /samantha.*(enhanced|premium)|(enhanced|premium).*samantha/i.test(x.name)) || v.find(x => /samantha/i.test(x.name)) || v.find(x => x.default) || v[0] || null;
}
if (synth) { choose(); if (synth.addEventListener) synth.addEventListener('voiceschanged', choose); }
function hush() { run++; if (synth) synth.cancel(); if (clip) { clip.pause(); clip = null; } keep = []; }
// say('has-3', 'give-2') says both lines in order and stops whatever was being said
function say(...ids) {
  if (!ready) { held = ids; return; } // the iPad allows sound only after the first tap
  hush(); held = null; if (Learn.isMuted()) return; const me = run;
  const parts = []; // neighbours without a recording are read together, so they flow
  ids.forEach(id => { if (RECORDED.includes(id)) parts.push({ id }); else { const p = parts[parts.length - 1]; if (p && p.words) p.words += ' ' + L[id]; else parts.push({ words: L[id] }); } });
  const next = () => {
    if (me !== run || !parts.length) return; const p = parts.shift();
    if (p.id) { clip = new Audio('voice/' + p.id + '.m4a'); clip.onended = clip.onerror = next; const r = clip.play(); if (r && r.catch) r.catch(() => {}); return; }
    if (!synth) return; const u = new SpeechSynthesisUtterance(p.words); u.lang = 'en-US'; if (best) u.voice = best; u.rate = .9; u.pitch = 1.1; u.onend = next; keep.push(u); synth.speak(u);
  };
  next();
}
function unlock() { if (ready) return; ready = true; if (held) say(...held); else if (synth) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } }
['touchend', 'click', 'keydown'].forEach(e => addEventListener(e, unlock, { passive: true }));
addEventListener('pagehide', hush); document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
window.Voice = { say, hush, words: (...ids) => ids.map(i => L[i]).join(' '), lines: L };
})();
