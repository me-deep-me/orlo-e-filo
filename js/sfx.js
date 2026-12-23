// Orlo & Filo — effetti sonori e musica sintetizzati (nessun file audio da scaricare).
const KEY = 'orlofilo_mute', MKEY = 'orlofilo_music';
let ctx = null, on = true, musicOn = true;
try { on = localStorage.getItem(KEY) !== '1'; musicOn = localStorage.getItem(MKEY) !== '0'; } catch { /* senza memoria locale restano attivi */ }

function ac(force = false) {
  if (!on && !musicOn && !force) return null;
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { ctx = new C(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
function tone(f, at, dur, type = 'sine', vol = 0.08, dest = null, filt = 0) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node = o;
  if (filt) { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = filt; o.connect(lp); node = lp; }
  node.connect(g).connect(dest || c.destination); o.start(t); o.stop(t + dur + 0.05);
}
function noise(at, dur, vol = 0.05, hp = 2000, dest = null) {
  const c = ac(); if (!c) return;
  const n = Math.max(1, Math.floor(c.sampleRate * dur)), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + at;
  s.buffer = buf; f.type = 'highpass'; f.frequency.value = hp; g.gain.value = vol;
  s.connect(f).connect(g).connect(dest || c.destination); s.start(t);
}
const sfxOK = () => on;
const seq = (notes, step, dur, type, vol) => notes.forEach((f, i) => tone(f, i * step, dur, type, vol));

export const sfx = {
  tap: () => sfxOK() && tone(740, 0, 0.05, 'triangle', 0.04),
  wear: () => { if (!sfxOK()) return; noise(0, 0.13, 0.04, 1400); tone(988, 0.03, 0.09, 'sine', 0.035); },
  save: () => sfxOK() && seq([523, 659, 784], 0.07, 0.14, 'triangle', 0.055),
  coin: () => { if (!sfxOK()) return; tone(988, 0, 0.08, 'square', 0.03); tone(1319, 0.08, 0.2, 'square', 0.03); },
  score: () => sfxOK() && tone(1175, 0, 0.12, 'triangle', 0.055),
  flash: () => sfxOK() && noise(0, 0.05, 0.03, 4500),
  win: () => sfxOK() && seq([523, 659, 784, 1047, 1319], 0.11, 0.3, 'triangle', 0.065),
  lose: () => { if (!sfxOK()) return; tone(392, 0, 0.22, 'sine', 0.06); tone(311, 0.22, 0.4, 'sine', 0.06); },
  level: () => sfxOK() && seq([659, 784, 988, 1319, 1568, 1976], 0.08, 0.28, 'triangle', 0.06),
};
export const soundOn = () => on;
export function toggleSound() {
  on = !on;
  try { localStorage.setItem(KEY, on ? '0' : '1'); } catch { /* vale solo per questa sessione */ }
  if (on) sfx.tap();
  return on;
}

/* ---------- musica: due atmosfere generate al momento ---------- */
const midi = n => 440 * 2 ** ((n - 69) / 12);
const PROG = { lounge: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]], runway: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]] };
const BPM = { lounge: 84, runway: 118 };
let mode = null, timer = null, step = 0, nextT = 0, bus = null;
function stepLounge(t, s) {
  const bar = Math.floor(s / 16) % 4, s16 = s % 16, ch = PROG.lounge[bar], at = t - ctx.currentTime;
  if (s16 === 0) ch.forEach(n => tone(midi(n), at, 2.7, 'triangle', 0.016, bus, 900));
  if (s16 % 2 === 0) tone(midi(ch[(s16 / 2) % 4] + 12), at, 0.42, 'sine', 0.022, bus);
  if (s16 === 0 || s16 === 10) tone(midi(ch[0] - 12), at, 0.9, 'sine', 0.05, bus);
  if (s16 % 4 === 2) noise(at, 0.04, 0.008, 7000, bus);
}
function stepRunway(t, s) {
  const bar = Math.floor(s / 16) % 4, s16 = s % 16, ch = PROG.runway[bar], at = t - ctx.currentTime;
  if (s16 % 4 === 0) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.16); g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(g).connect(bus); o.start(t); o.stop(t + 0.25); }
  if (s16 % 4 === 2) noise(at, 0.05, 0.02, 7500, bus);
  if (s16 === 4 || s16 === 12) noise(at, 0.12, 0.03, 1600, bus);
  if ([0, 3, 6, 8, 11, 14].includes(s16)) tone(midi(ch[0] - 24), at, 0.2, 'square', 0.03, bus, 500);
  if (s16 === 0 || s16 === 7) ch.forEach(n => tone(midi(n), at, 0.3, 'triangle', 0.012, bus, 1800));
}
function schedule() {
  if (!ctx || !mode) return;
  const sixteenth = 60 / BPM[mode] / 4;
  if (nextT < ctx.currentTime) nextT = ctx.currentTime + 0.05;
  while (nextT < ctx.currentTime + 0.2) { (mode === 'runway' ? stepRunway : stepLounge)(nextT, step); nextT += sixteenth; step++; }
}
export const music = {
  on: () => musicOn,
  play(m) {
    if (!musicOn) { mode = m; return; }
    const c = ac(true); if (!c) return;
    if (!bus) { bus = c.createGain(); bus.gain.value = 0.9; bus.connect(c.destination); }
    if (mode === m && timer) return;
    mode = m; step = 0; nextT = c.currentTime + 0.08;
    clearInterval(timer); timer = setInterval(schedule, 60);
  },
  stop() { clearInterval(timer); timer = null; },
  toggle() {
    musicOn = !musicOn;
    try { localStorage.setItem(MKEY, musicOn ? '1' : '0'); } catch { /* vale solo per questa sessione */ }
    if (musicOn) { const m = mode || 'lounge'; mode = null; music.play(m); } else music.stop();
    return musicOn;
  },
};
// app in secondo piano: niente musica, così non consuma batteria
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { clearInterval(timer); timer = null; ctx?.suspend?.().catch(() => {}); }
  else if (musicOn && mode) { ctx?.resume?.().catch(() => {}); const m = mode; mode = null; music.play(m); }
});
