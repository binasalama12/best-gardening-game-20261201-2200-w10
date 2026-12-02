// sound.js — tiny WebAudio beeps, no audio files. Lazily created on first use
// so the page stays silent (and autoplay-safe) until the player clicks something.

let ctx = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, ms, type, gain) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const vol = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  vol.gain.setValueAtTime(gain || 0.06, ac.currentTime);
  vol.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + ms / 1000);
  osc.connect(vol).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + ms / 1000);
}

export function beepPlant() { tone(420, 120, 'triangle'); }
export function beepWater() { tone(700, 90, 'sine'); setTimeout(() => tone(520, 110, 'sine'), 70); }
export function beepHarvest() { tone(660, 100, 'square', 0.04); setTimeout(() => tone(880, 140, 'square', 0.04), 90); }
export function beepCoin() { tone(990, 80, 'square', 0.04); setTimeout(() => tone(1320, 160, 'square', 0.04), 70); }
export function beepError() { tone(180, 160, 'sawtooth', 0.04); }
export function beepDay() { tone(523, 120, 'triangle'); setTimeout(() => tone(784, 180, 'triangle'), 110); }
