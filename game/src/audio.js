// Twin Lanterns sound: tiny WebAudio chimes, synthesized live — no audio files,
// no network, and everything stays silent until the player's first interaction.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A found difference: a two-note lantern chime that climbs with the combo.
export function playFound(combo = 1) {
  const base = 660 * Math.pow(1.059, Math.min(combo - 1, 8));
  tone(base, 0, 0.28, "sine", 0.18);
  tone(base * 1.5, 0.09, 0.34, "sine", 0.16);
  tone(base * 2, 0.18, 0.3, "triangle", 0.08);
}

// A wrong click: one low, soft thud — a nudge, not a punishment buzzer.
export function playMiss() {
  tone(150, 0, 0.22, "triangle", 0.14);
  tone(112, 0.05, 0.26, "sine", 0.12);
}

// A hint: a shimmering arpeggio, like a lantern being raised.
export function playHint() {
  [880, 1108, 1318, 1760].forEach((f, i) => tone(f, i * 0.07, 0.3, "sine", 0.09));
}

// Level complete: a short major fanfare.
export function playWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.5, "triangle", 0.16));
  tone(1318, 0.55, 0.7, "sine", 0.14);
}

// Time out: two descending notes.
export function playLose() {
  tone(392, 0, 0.4, "triangle", 0.15);
  tone(294, 0.28, 0.6, "triangle", 0.15);
}

// UI click.
export function playClick() {
  tone(740, 0, 0.09, "sine", 0.07);
}
