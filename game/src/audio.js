// Sunpatch Garden — tiny WebAudio sounds, no audio files needed.

let audioContext = null;

function ensureContext() {
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

export function playTone(state, frequency, seconds = 0.09, type = 'sine', gainValue = 0.05) {
  if (state.muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(gainValue, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start();
  oscillator.stop(ctx.currentTime + seconds);
}

export function soundPlant(state) { playTone(state, 330, 0.08, 'triangle'); }
export function soundWater(state) { playTone(state, 520, 0.12, 'sine', 0.04); setTimeout(() => playTone(state, 660, 0.1, 'sine', 0.03), 60); }
export function soundHarvest(state) { playTone(state, 587, 0.09, 'triangle'); setTimeout(() => playTone(state, 880, 0.12, 'triangle'), 70); }
export function soundCoin(state) { playTone(state, 988, 0.08, 'square', 0.025); setTimeout(() => playTone(state, 1319, 0.12, 'square', 0.02), 60); }
export function soundError(state) { playTone(state, 180, 0.12, 'sawtooth', 0.03); }
export function soundDay(state) { playTone(state, 440, 0.14, 'sine'); setTimeout(() => playTone(state, 554, 0.16, 'sine'), 110); }
