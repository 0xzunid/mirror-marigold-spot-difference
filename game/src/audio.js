// Mirror & Marigold — synthesised WebAudio only. No files, no network.
// The context is created on the first user gesture, as browsers require.
let ctx = null;
let master = null;
let muted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
}
export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.5;
}

function tone(freq, at, dur, type = 'sine', vol = 0.22, slideTo = null) {
  if (!ctx) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

// A found difference chimes higher as the streak grows — the ear keeps score.
export function sFound(streak = 1) {
  const base = 523.25 * Math.pow(2, Math.min(streak - 1, 7) / 12);
  tone(base, 0, 0.35, 'sine', 0.24);
  tone(base * 1.5, 0.07, 0.4, 'sine', 0.2);
  tone(base * 2, 0.14, 0.5, 'triangle', 0.16);
}
export function sWrong() { tone(160, 0, 0.22, 'triangle', 0.2, 110); }
export function sAlready() { tone(392, 0, 0.15, 'sine', 0.12); }
export function sHint() {
  [880, 1174.66, 1567.98].forEach((f, i) => tone(f, i * 0.09, 0.5, 'sine', 0.13));
}
export function sClick() { tone(660, 0, 0.08, 'triangle', 0.1); }
export function sComplete() {
  [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((f, i) =>
    tone(f, i * 0.13, 0.65, 'triangle', 0.2));
}
export function sTimeup() {
  [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.22, 0.6, 'sine', 0.18));
}
