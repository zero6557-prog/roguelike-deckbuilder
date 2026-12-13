// audio.js — tiny synthesized sound effects, no audio files needed.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain || 0.08, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch (err) {
    // Sound is decoration; never let it break the game.
  }
}

export function sfx(name) {
  if (name === 'card') tone(520, 0.09, 'triangle', 0.06, 760);
  else if (name === 'hit') tone(160, 0.16, 'sawtooth', 0.09, 70);
  else if (name === 'block') tone(300, 0.12, 'square', 0.05, 220);
  else if (name === 'burn') tone(900, 0.22, 'sawtooth', 0.04, 300);
  else if (name === 'heal') { tone(523, 0.18, 'sine', 0.07); setTimeout(() => tone(784, 0.22, 'sine', 0.07), 90); }
  else if (name === 'coin') { tone(988, 0.1, 'square', 0.05); setTimeout(() => tone(1319, 0.16, 'square', 0.05), 70); }
  else if (name === 'death') tone(220, 0.5, 'sawtooth', 0.08, 40);
  else if (name === 'win') [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.08), i * 130));
  else if (name === 'click') tone(700, 0.05, 'triangle', 0.04);
  else if (name === 'turn') tone(392, 0.12, 'triangle', 0.06, 330);
}
