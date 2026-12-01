// audio.js — WebAudio oscillator synth for LUMEN HARVEST. Best-effort, never crashes.
// No audio files, no network: every sound is a generated tone/noise burst.
(function (global) {
  "use strict";
  let ctx = null, muted = false;
  function ac() {
    if (muted) return null;
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    } catch (e) { return null; }
  }
  function tone(freq, dur, type, vol, slideTo) {
    const c = ac(); if (!c) return;
    try {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type || "sine"; o.frequency.setValueAtTime(freq, c.currentTime);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
      g.gain.setValueAtTime(vol || 0.12, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      o.connect(g); g.connect(c.destination);
      o.start(); o.stop(c.currentTime + dur);
    } catch (e) { /* ignore */ }
  }
  function noise(dur, vol) {
    const c = ac(); if (!c) return;
    try {
      const len = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = c.createBufferSource(), g = c.createGain();
      src.buffer = buf; g.gain.value = vol || 0.15;
      src.connect(g); g.connect(c.destination); src.start();
    } catch (e) { /* ignore */ }
  }
  const S = {
    shoot: () => tone(880, 0.08, "square", 0.05, 320),
    orb: (n) => tone(520 + (n % 8) * 60, 0.14, "sine", 0.12, 940),
    hit: () => { noise(0.18, 0.2); tone(180, 0.2, "sawtooth", 0.12, 60); },
    boom: () => { noise(0.35, 0.25); tone(120, 0.35, "sawtooth", 0.15, 40); },
    hurt: () => { tone(220, 0.3, "sawtooth", 0.18, 55); noise(0.25, 0.2); },
    power: () => { tone(440, 0.12, "triangle", 0.14, 660); setTimeout(() => tone(660, 0.16, "triangle", 0.14, 990), 90); },
    wave: () => { tone(330, 0.12, "triangle", 0.12); setTimeout(() => tone(495, 0.18, "triangle", 0.12), 110); },
    over: () => { tone(392, 0.25, "triangle", 0.14, 370); setTimeout(() => tone(311, 0.3, "triangle", 0.14, 262), 220); setTimeout(() => tone(233, 0.5, "triangle", 0.14, 175), 480); },
  };
  global.LHAudio = {
    play: (name, arg) => { if (S[name]) S[name](arg); },
    toggleMute: () => { muted = !muted; return muted; },
    isMuted: () => muted,
  };
})(window);
