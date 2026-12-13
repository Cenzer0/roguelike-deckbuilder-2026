// Synthesized sound only — Web Audio oscillators and filtered noise, no audio files.
// A low sea-pad hums under everything once the player first interacts.

let ctx = null;
let master = null;
let muted = false;
let padStarted = false;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return true;
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.5;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, dur, { type = 'sine', vol = 0.25, slide = 0, delay = 0 } = {}) {
  if (!ensure()) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t); osc.stop(t + dur + 0.05);
}

function noise(dur, { vol = 0.2, freq = 900, q = 0.8, delay = 0, sweep = 0 } = {}) {
  if (!ensure()) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.setValueAtTime(freq, t); filter.Q.value = q;
  if (sweep) filter.frequency.exponentialRampToValueAtTime(Math.max(60, freq + sweep), t + dur);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(gain).connect(master);
  src.start(t); src.stop(t + dur + 0.05);
}

export function startAmbience() {
  if (padStarted || !ensure()) return;
  padStarted = true;
  const padGain = ctx.createGain(); padGain.gain.value = 0.045; padGain.connect(master);
  for (const [freq, detune] of [[110, 0], [164.8, 4], [220, -3]]) {
    const osc = ctx.createOscillator();
    osc.type = 'triangle'; osc.frequency.value = freq; osc.detune.value = detune;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07 + freq / 4000;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.018;
    lfo.connect(lfoGain).connect(padGain.gain);
    osc.connect(padGain); osc.start(); lfo.start();
  }
  // Slow waves: looping filtered noise swelling in and out.
  const len = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; data[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
  const waveGain = ctx.createGain(); waveGain.gain.value = 0.05;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.11;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.035;
  lfo.connect(lfoGain).connect(waveGain.gain);
  src.connect(filter).connect(waveGain).connect(master);
  src.start(); lfo.start();
}

export function sfx(name) {
  switch (name) {
    case 'card': noise(0.14, { vol: 0.16, freq: 1600, sweep: -900 }); break;
    case 'draw': noise(0.09, { vol: 0.1, freq: 2200, sweep: -600 }); break;
    case 'hit': tone(150, 0.16, { type: 'square', vol: 0.16, slide: -80 }); noise(0.12, { vol: 0.2, freq: 500, sweep: -260 }); break;
    case 'bigHit': tone(90, 0.3, { type: 'square', vol: 0.22, slide: -45 }); noise(0.25, { vol: 0.28, freq: 380, sweep: -220 }); break;
    case 'block': tone(620, 0.14, { type: 'triangle', vol: 0.2 }); tone(930, 0.18, { type: 'triangle', vol: 0.12, delay: 0.03 }); break;
    case 'hurt': tone(240, 0.22, { type: 'sawtooth', vol: 0.14, slide: -130 }); break;
    case 'heal': [523, 659, 784].forEach((f, i) => tone(f, 0.32, { vol: 0.13, delay: i * 0.09 })); break;
    case 'coin': tone(1320, 0.1, { type: 'square', vol: 0.07 }); tone(1760, 0.22, { type: 'square', vol: 0.07, delay: 0.07 }); break;
    case 'power': tone(392, 0.4, { type: 'triangle', vol: 0.16 }); tone(587, 0.5, { type: 'triangle', vol: 0.14, delay: 0.12 }); break;
    case 'burn': noise(0.3, { vol: 0.14, freq: 700, sweep: 500 }); break;
    case 'bell': tone(196, 1.1, { vol: 0.24 }); tone(294, 0.9, { vol: 0.1, delay: 0.01 }); tone(392, 0.6, { vol: 0.05 }); break;
    case 'victory': [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.55, { type: 'triangle', vol: 0.16, delay: i * 0.13 })); break;
    case 'defeat': [330, 262, 196, 147].forEach((f, i) => tone(f, 0.7, { type: 'triangle', vol: 0.16, delay: i * 0.22 })); break;
    case 'click': tone(840, 0.06, { type: 'triangle', vol: 0.1 }); break;
    case 'turn': noise(0.18, { vol: 0.1, freq: 600, sweep: 700 }); break;
    case 'death': tone(320, 0.5, { type: 'sawtooth', vol: 0.12, slide: -240 }); noise(0.4, { vol: 0.16, freq: 900, sweep: -650 }); break;
    default: break;
  }
}
