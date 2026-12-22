/**
 * Sound effects, background music and weather ambience (Web Audio).
 */

const Sfx = (() => {
  let ctx = null;
  let master = null;
  let noiseBuf = null;
  let muted = store.get('barista_muted', '0') === '1';
  const VOL = 0.55;
  function init() {
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      return;
    }
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : VOL;
    master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = Math.random() * 2 - 1;
    }
  }
  const ok = () => ctx && ctx.state !== 'closed';
  function env(g, t, a, peak, dec) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
  }
  function tone(freq, type, t, a, peak, dec, endFreq) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (endFreq) {
      o.frequency.exponentialRampToValueAtTime(endFreq, t + a + dec);
    }
    const g = ctx.createGain();
    env(g, t, a, peak, dec);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + a + dec + 0.05);
  }
  function noiseSrc() {
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    s.loop = true;
    s.loopStart = Math.random();
    return s;
  }
  // continuous filtered noise; returns stop()
  function noiseLoop({
    type = 'bandpass',
    freq = 3000,
    q = 0.8,
    vol = 0.15,
    attack = 0.08,
    sweepTo = null,
    sweepTime = 3,
    lfo = 0,
    lfoDepth = 0,
  }) {
    if (!ok()) {
      return () => {};
    }
    const t = ctx.currentTime;
    const s = noiseSrc();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    f.Q.value = q;
    if (sweepTo) {
      f.frequency.linearRampToValueAtTime(sweepTo, t + sweepTime);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    s.connect(f);
    f.connect(g);
    g.connect(master);
    s.start(t);
    let lo = null;
    if (lfo) {
      lo = ctx.createOscillator();
      lo.type = 'square';
      lo.frequency.value = lfo;
      const lg = ctx.createGain();
      lg.gain.value = lfoDepth;
      lo.connect(lg);
      lg.connect(g.gain);
      lo.start(t);
    }
    let stopped = false;
    return () => {
      if (stopped) {
        return;
      }
      stopped = true;
      const n = ctx.currentTime;
      g.gain.cancelScheduledValues(n);
      g.gain.setValueAtTime(Math.max(g.gain.value, 0.0002), n);
      g.gain.exponentialRampToValueAtTime(0.0001, n + 0.25);
      s.stop(n + 0.3);
      if (lo) {
        lo.stop(n + 0.3);
      }
    };
  }
  return {
    init,
    get muted() {
      return muted;
    },
    toggle() {
      muted = !muted;
      store.set('barista_muted', muted ? '1' : '0');
      if (master) {
        master.gain.setTargetAtTime(muted ? 0 : VOL, ctx.currentTime, 0.03);
      }
      return muted;
    },
    clink() {
      if (!ok()) {
        return;
      }
      const t = ctx.currentTime;
      const b = 2300 + Math.random() * 300;
      tone(b, 'sine', t, 0.002, 0.22, 0.35);
      tone(b * 1.58, 'sine', t, 0.002, 0.1, 0.22);
      tone(b * 2.2, 'sine', t + 0.004, 0.002, 0.05, 0.12);
    },
    clunk() {
      if (!ok()) {
        return;
      }
      const t = ctx.currentTime;
      tone(180, 'triangle', t, 0.003, 0.3, 0.12, 90);
      tone(900, 'sine', t, 0.002, 0.05, 0.05);
    },
    chime() {
      if (!ok()) {
        return;
      }
      const t = ctx.currentTime;
      const s = noiseSrc();
      const f = ctx.createBiquadFilter();
      const g = ctx.createGain();
      f.type = 'highpass';
      f.frequency.value = 2500;
      env(g, t, 0.002, 0.25, 0.07);
      s.connect(f);
      f.connect(g);
      g.connect(master);
      s.start(t);
      s.stop(t + 0.12);
      tone(1318.5, 'triangle', t + 0.07, 0.004, 0.22, 0.5);
      tone(1760, 'triangle', t + 0.17, 0.004, 0.24, 0.9);
      tone(2637, 'sine', t + 0.17, 0.004, 0.06, 0.7);
    },
    coin() {
      if (!ok()) {
        return;
      }
      const t = ctx.currentTime;
      tone(1975, 'square', t, 0.002, 0.04, 0.08);
      tone(2637, 'square', t + 0.06, 0.002, 0.04, 0.18);
    },
    bell() {
      if (!ok()) {
        return;
      }
      const t = ctx.currentTime;
      tone(1568, 'sine', t, 0.004, 0.12, 0.9);
      tone(1175, 'sine', t + 0.2, 0.004, 0.12, 1.1);
      tone(3136, 'sine', t, 0.004, 0.03, 0.5);
    },
    ui() {
      if (!ok()) {
        return;
      }
      const t = ctx.currentTime;
      tone(620, 'sine', t, 0.003, 0.07, 0.07, 900);
    },
    err() {
      if (!ok()) {
        return;
      }
      const t = ctx.currentTime;
      tone(240, 'square', t, 0.003, 0.04, 0.12, 180);
    },
    good() {
      if (!ok()) {
        return;
      }
      const t = ctx.currentTime;
      [523, 659, 784].forEach((f, i) => tone(f, 'sine', t + i * 0.07, 0.005, 0.1, 0.25));
    },
    perfect() {
      if (!ok()) {
        return;
      }
      const t = ctx.currentTime;
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 'triangle', t + i * 0.06, 0.005, 0.11, 0.3));
    },
    bad() {
      if (!ok()) {
        return;
      }
      const t = ctx.currentTime;
      tone(300, 'sawtooth', t, 0.01, 0.06, 0.25, 200);
      tone(200, 'sawtooth', t + 0.2, 0.01, 0.06, 0.4, 120);
    },
    ice() {
      if (!ok()) {
        return;
      }
      const t = ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        tone(2800 + Math.random() * 1500, 'sine', t + i * 0.035 + Math.random() * 0.02, 0.001, 0.08, 0.06);
      }
    },
    hiss: (freq = 3000) =>
      noiseLoop({ type: 'bandpass', freq, q: 0.7, vol: 0.16, sweepTo: freq * 0.75, sweepTime: 4 }),
    brew: () => noiseLoop({ type: 'lowpass', freq: 520, q: 3, vol: 0.12, lfo: 9, lfoDepth: 0.04 }),
    pour: () => noiseLoop({ type: 'lowpass', freq: 900, q: 1.5, vol: 0.09, sweepTo: 600, sweepTime: 2.5 }),
    grind: () => noiseLoop({ type: 'lowpass', freq: 1400, q: 1.2, vol: 0.14, lfo: 42, lfoDepth: 0.07 }),
  };
})();

/* gentle music box + birdsong, generated live */
let VIBE = store.get('barista2d_vibe', 'cozy vibes');
let WEATHER = store.get('barista2d_weather', 'sunny');
if (!['sunny', 'rainy', 'winter', 'night'].includes(WEATHER)) {
  WEATHER = 'sunny';
}
const WEATHER_LINE = {
  sunny: 'A sunny day at the acorn!',
  rainy: 'Rainy day, cozy café!',
  winter: 'Snow outside, warm drinks inside!',
  night: 'The night shift begins!',
};
const Music = (() => {
  let ctx = null;
  let out = null;
  function init() {
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      return;
    }
    ctx = new AC();
    out = ctx.createGain();
    out.gain.value = 0.55;
    out.connect(ctx.destination);
    const CH = [
      [261.63, 329.63, 392],
      [174.61, 220, 261.63],
      [196, 246.94, 293.66],
      [220, 261.63, 329.63],
    ];
    const MEL = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    let i = 0;
    const note = (f, t, type, peak, dec) => {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
      o.connect(g);
      g.connect(out);
      o.start(t);
      o.stop(t + dec + 0.05);
    };
    setInterval(() => {
      if (Sfx.muted) {
        return;
      }
      const t = ctx.currentTime + 0.05;
      const ch = CH[i++ % CH.length];
      ch.forEach((f) => {
        const o = ctx.createOscillator();
        o.type = 'triangle';
        o.frequency.value = f / 2;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.016, t + 0.9);
        g.gain.linearRampToValueAtTime(0.0001, t + 3.7);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 900;
        o.connect(lp);
        lp.connect(g);
        g.connect(out);
        o.start(t);
        o.stop(t + 3.9);
      });
      for (let k = 0; k < 4; k++) {
        if (Math.random() < 0.6) {
          note(pick(MEL), t + k * rand(0.45, 0.95), 'sine', 0.022, 1.3);
        }
      }
      if (WEATHER === 'sunny' && Math.random() < 0.3) {
        const tt = t + rand(0, 2.5);
        const f = rand(2600, 3500);
        for (let k = 0; k < 4; k++) {
          const o = ctx.createOscillator();
          o.type = 'sine';
          o.frequency.setValueAtTime(f, tt + k * 0.09);
          o.frequency.exponentialRampToValueAtTime(f * 1.3, tt + k * 0.09 + 0.06);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, tt + k * 0.09);
          g.gain.exponentialRampToValueAtTime(0.01, tt + k * 0.09 + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, tt + k * 0.09 + 0.07);
          o.connect(g);
          g.connect(out);
          o.start(tt + k * 0.09);
          o.stop(tt + k * 0.09 + 0.1);
        }
      }
    }, 3600);
    // weather ambience: rain hiss, winter wind, night crickets
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const dd = nb.getChannelData(0);
    for (let j = 0; j < dd.length; j++) {
      dd[j] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = nb;
    src.loop = true;
    amb.f = ctx.createBiquadFilter();
    amb.g = ctx.createGain();
    amb.g.gain.value = 0;
    src.connect(amb.f);
    amb.f.connect(amb.g);
    amb.g.connect(out);
    src.start();
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lg = ctx.createGain();
    lg.gain.value = 0;
    lfo.connect(lg);
    lg.connect(amb.g.gain);
    lfo.start();
    amb.lg = lg;
    applyAmb();
    setInterval(() => {
      applyAmb();
      if (Sfx.muted) {
        return;
      }
      const t = ctx.currentTime;
      if (WEATHER === 'night' && Math.random() < 0.6) {
        const f = rand(4200, 4800);
        for (let k = 0; k < 3; k++) {
          note(f, t + k * 0.05, 'sine', 0.012, 0.035);
        }
      }
      if (WEATHER === 'rainy' && Math.random() < 0.35) {
        note(rand(1800, 2600), t, 'sine', 0.01, 0.05);
      }
    }, 420);
    birdsOK = true;
  }
  const amb = {};
  let birdsOK = false;
  function applyAmb() {
    if (!amb.g) {
      return;
    }
    const t = ctx.currentTime;
    const m = Sfx.muted;
    const v = m ? 0 : WEATHER === 'rainy' ? 0.07 : WEATHER === 'winter' ? 0.035 : 0;
    if (WEATHER === 'rainy') {
      amb.f.type = 'lowpass';
      amb.f.frequency.setTargetAtTime(1400, t, 0.1);
      amb.f.Q.value = 0.4;
      amb.lg.gain.setTargetAtTime(0, t, 0.1);
    } else if (WEATHER === 'winter') {
      amb.f.type = 'bandpass';
      amb.f.frequency.setTargetAtTime(420, t, 0.1);
      amb.f.Q.value = 0.8;
      amb.lg.gain.setTargetAtTime(m ? 0 : 0.025, t, 0.1);
    } else {
      amb.lg.gain.setTargetAtTime(0, t, 0.1);
    }
    amb.g.gain.setTargetAtTime(v, t, 0.3);
  }
  return {
    init,
    setWeather() {
      applyAmb();
    },
  };
})();
