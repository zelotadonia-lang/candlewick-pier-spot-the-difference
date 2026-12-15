// Tiny synthesized sound effects. No audio files, nothing fetched.
// The context is created on the first user gesture, as browsers require.

let context = null;
let muted = false;

function ensureContext() {
  if (!context) {
    const Factory = window.AudioContext || window.webkitAudioContext;
    if (Factory) context = new Factory();
  }
  if (context && context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, start, length, type = 'sine', gain = 0.12) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const at = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  amp.gain.setValueAtTime(0, at);
  amp.gain.linearRampToValueAtTime(gain, at + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + length + 0.05);
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

export function soundFound(streak) {
  const base = 660 + Math.min(streak, 6) * 60;
  tone(base, 0, 0.18, 'sine', 0.14);
  tone(base * 1.5, 0.07, 0.22, 'sine', 0.11);
}

export function soundWrong() {
  tone(160, 0, 0.2, 'triangle', 0.13);
  tone(120, 0.05, 0.24, 'triangle', 0.1);
}

export function soundHint() {
  tone(880, 0, 0.14, 'sine', 0.09);
  tone(1174, 0.1, 0.18, 'sine', 0.08);
}

export function soundTick() {
  tone(1050, 0, 0.05, 'square', 0.035);
}

export function soundClear() {
  [523, 659, 784, 1046].forEach((freq, i) => tone(freq, i * 0.11, 0.3, 'sine', 0.12));
}

export function soundOver() {
  [392, 330, 262].forEach((freq, i) => tone(freq, i * 0.16, 0.34, 'triangle', 0.11));
}
