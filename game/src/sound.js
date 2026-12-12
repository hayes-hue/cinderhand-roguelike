// Tiny WebAudio sound kit: every effect is a generated tone, no files.
let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function tone(freq, dur = 0.12, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch { /* audio is decoration; never break the game */ }
}

export const sfx = {
  play: () => tone(520, 0.09, 'triangle', 0.06, 240),
  hit: () => tone(150, 0.16, 'sawtooth', 0.09, -90),
  block: () => tone(240, 0.12, 'square', 0.05, -60),
  hurt: () => tone(110, 0.22, 'sawtooth', 0.1, -50),
  draw: () => tone(700, 0.06, 'sine', 0.04, 180),
  coin: () => { tone(980, 0.08, 'sine', 0.06); setTimeout(() => tone(1320, 0.12, 'sine', 0.06), 70); },
  heal: () => tone(440, 0.25, 'sine', 0.06, 220),
  die: () => tone(300, 0.4, 'triangle', 0.09, -240),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.07), i * 120)),
  turn: () => tone(380, 0.1, 'triangle', 0.05, 120),
  select: () => tone(640, 0.06, 'sine', 0.04),
  error: () => tone(180, 0.14, 'square', 0.05, -40),
};
