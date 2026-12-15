// Tiny WebAudio chimes, synthesized on the spot — no audio files,
// no network. The context only starts after the player's first click.

let context = null;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

function tone(freq, start, length, type = "sine", volume = 0.16) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t0 = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

export function playFindSound(streak) {
  const base = 660 + Math.min(streak, 6) * 55;
  tone(base, 0, 0.22, "sine", 0.18);
  tone(base * 1.5, 0.07, 0.3, "sine", 0.16);
  tone(base * 2, 0.14, 0.34, "triangle", 0.1);
}

export function playMissSound() {
  tone(196, 0, 0.2, "triangle", 0.14);
  tone(147, 0.09, 0.28, "triangle", 0.12);
}

export function playHintSound() {
  tone(880, 0, 0.16, "sine", 0.1);
  tone(1175, 0.1, 0.22, "sine", 0.1);
}

export function playWinSound() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.42, "triangle", 0.15));
}

export function playLoseSound() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.4, "sine", 0.13));
}

export function playTickSound() {
  tone(1180, 0, 0.06, "square", 0.035);
}
