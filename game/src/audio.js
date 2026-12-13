/* audio.js — tiny WebAudio synth: pops, gusts, chimes and thuds, all made
   from oscillators and filtered noise. No audio files, mutable with M. */
'use strict';
window.BB = window.BB || {};
BB.Audio = (function () {
  let ctx = null, muted = false;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo, delay) {
    if (muted) return;
    const ac = ensure(); if (!ac) return;
    const t0 = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator(), gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol || 0.16, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  function noise(dur, vol, filterFreq, delay) {
    if (muted) return;
    const ac = ensure(); if (!ac) return;
    const t0 = ac.currentTime + (delay || 0);
    const len = Math.floor(ac.sampleRate * dur);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource(); src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass'; filter.frequency.value = filterFreq || 900; filter.Q.value = 0.8;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol || 0.2, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(t0);
  }
  return {
    get muted() { return muted; },
    toggleMute() { muted = !muted; return muted; },
    unlock() { ensure(); },
    play(name) {
      switch (name) {
        case 'card': noise(0.14, 0.12, 1800); tone(520, 0.1, 'triangle', 0.07, 760); break;
        case 'hit': noise(0.16, 0.3, 500); tone(160, 0.18, 'square', 0.12, 70); break;
        case 'pop': tone(920, 0.13, 'sine', 0.24, 170); noise(0.09, 0.22, 2600); break;
        case 'gust': noise(0.4, 0.16, 700); tone(300, 0.35, 'sine', 0.06, 620); break;
        case 'block': tone(340, 0.14, 'triangle', 0.16, 300); tone(510, 0.12, 'triangle', 0.1, 470, 0.05); break;
        case 'hurt': tone(220, 0.25, 'sawtooth', 0.14, 110); noise(0.2, 0.18, 400); break;
        case 'heal': [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'sine', 0.12, null, i * 0.09)); break;
        case 'coin': tone(988, 0.1, 'square', 0.07); tone(1319, 0.18, 'square', 0.07, null, 0.08); break;
        case 'relic': [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.26, 'triangle', 0.12, null, i * 0.1)); break;
        case 'thunder': noise(0.7, 0.34, 160); tone(70, 0.7, 'sawtooth', 0.16, 40); break;
        case 'win': [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.4, 'triangle', 0.14, null, i * 0.13)); break;
        case 'lose': [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'triangle', 0.13, null, i * 0.18)); break;
        case 'click': tone(700, 0.06, 'triangle', 0.08, 900); break;
        case 'turn': noise(0.22, 0.1, 1100); break;
      }
    }
  };
})();
