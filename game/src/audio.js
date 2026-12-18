// Synthesized WebAudio sound effects: no audio files, works offline.
// A soft market murmur of plucks under card snaps, gongs and coin chimes.
"use strict";
window.SR = window.SR || {};

SR.Audio = (function makeAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    const t = ac.currentTime;
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain || 0.12, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noise(dur, gain, freq) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = freq || 1800;
    const amp = ac.createGain();
    amp.gain.value = gain || 0.1;
    src.connect(filter).connect(amp).connect(ac.destination);
    src.start();
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    deal() { noise(0.09, 0.06, 2600); },
    playCard() { noise(0.12, 0.12, 1500); tone(520, 0.12, "triangle", 0.08, 760); },
    hit() { tone(160, 0.18, "square", 0.1, 70); noise(0.14, 0.1, 700); },
    block() { tone(300, 0.14, "triangle", 0.1, 210); },
    heal() { tone(660, 0.22, "sine", 0.09, 990); },
    coin() { tone(1320, 0.09, "square", 0.05); setTimeout(() => tone(1760, 0.14, "square", 0.05), 60); },
    gong() { tone(196, 0.9, "sine", 0.16, 188); tone(294, 0.7, "sine", 0.08, 282); },
    combo() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.16, "triangle", 0.1), i * 70)); },
    win() { [392, 523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.34, "triangle", 0.12), i * 120)); },
    lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.36, "triangle", 0.11), i * 150)); },
  };
})();
