// audio-synth.js — every sound is synthesised with WebAudio; no audio
// files, no network. Card plays thock, clashes boom, wins arpeggiate.

let audioCtx = null;
let enabled = true;

export function setSoundEnabled(on) { enabled = on; }
export function soundEnabled() { return enabled; }

function tone(freq, dur = 0.14, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  if (!enabled) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audioCtx.currentTime + when;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch (e) { /* sound is optional, never break the duel for it */ }
}

export const sfx = {
  select: () => tone(880, 0.06, 'sine', 0.06),
  deal: () => tone(660, 0.07, 'triangle', 0.05, 0, 440),
  playCard: () => { tone(523, 0.12, 'triangle'); tone(784, 0.16, 'triangle', 0.1, 0.07); },
  combo: () => [784, 988, 1175].forEach((f, i) => tone(f, 0.18, 'triangle', 0.11, i * 0.08)),
  enemyCard: () => { tone(392, 0.12, 'triangle'); tone(311, 0.16, 'triangle', 0.1, 0.07); },
  clash: () => { tone(140, 0.3, 'sawtooth', 0.14, 0, 70); tone(98, 0.38, 'square', 0.08, 0.05); },
  hurt: () => tone(196, 0.25, 'sawtooth', 0.12, 0, 130),
  heal: () => { tone(659, 0.14); tone(880, 0.2, 'sine', 0.1, 0.09); },
  draft: () => [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, i * 0.1)),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.36, 'triangle', 0.13, i * 0.16)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.38, 'triangle', 0.13, i * 0.18)),
};
