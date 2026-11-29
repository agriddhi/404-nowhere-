/**
 * Synthesised ambient audio (WebAudio only — no files, no licensing,
 * works offline). Created lazily on the visitor's explicit "Sound: on"
 * click. Master gain stays <= 0.25 with 400ms fades. No voices, no
 * screams, no sudden spikes.
 */

export type AudioEngine = {
  start: () => void;
  stop: () => void;
};

type Layer = { stop: () => void };

function noiseBuffer(ctx: AudioContext): AudioBuffer {
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

export function createEngine(): AudioEngine {
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let layers: Layer[] = [];
  const FADE = 0.4;

  const build = () => {
    if (!ctx || !master) return;

    // 1. low drone (the station's own frequency)
    const drone = ctx.createOscillator();
    drone.type = "sawtooth";
    drone.frequency.value = 55;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 180;
    const dg = ctx.createGain();
    dg.gain.value = 0.075;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 45;
    lfo.connect(lfoGain).connect(lp.frequency);
    drone.connect(lp).connect(dg).connect(master);
    drone.start();
    lfo.start();
    layers.push({
      stop: () => {
        drone.stop();
        lfo.stop();
      },
    });

    // 2. distant air / tape hiss
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer(ctx);
    noise.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 620;
    bp.Q.value = 0.6;
    const ng = ctx.createGain();
    ng.gain.value = 0.02;
    noise.connect(bp).connect(ng).connect(master);
    noise.start();
    layers.push({ stop: () => noise.stop() });

    // 3. slow rail rhythm — two soft filtered clicks, like a night train
    const rhythm = () => {
      if (!ctx || !master) return;
      const beat = () => {
        if (!ctx || !master) return;
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer(ctx);
        const f = ctx.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.value = 420;
        const g = ctx.createGain();
        const t = ctx.currentTime;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.06, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        src.connect(f).connect(g).connect(master);
        src.start(t);
        src.stop(t + 0.25);
      };
      beat();
      window.setTimeout(beat, 260);
    };
    const rhythmTimer = window.setInterval(rhythm, 2400);
    layers.push({
      stop: () => window.clearInterval(rhythmTimer),
    });

    // 4. rare wood creak (very quiet, random interval)
    let creakTimer = 0;
    const creak = () => {
      if (!ctx || !master) return;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer(ctx);
      const f = ctx.createBiquadFilter();
      f.type = "bandpass";
      const t = ctx.currentTime;
      f.frequency.setValueAtTime(240, t);
      f.frequency.linearRampToValueAtTime(90, t + 1.2);
      f.Q.value = 4;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.035, t + 0.4);
      g.gain.linearRampToValueAtTime(0.0001, t + 1.4);
      src.connect(f).connect(g).connect(master);
      src.start(t);
      src.stop(t + 1.6);
      creakTimer = window.setTimeout(creak, 9000 + Math.random() * 14000);
    };
    creakTimer = window.setTimeout(creak, 6000);
    layers.push({ stop: () => window.clearTimeout(creakTimer) });
  };

  return {
    start() {
      if (ctx) {
        void ctx.resume();
        return;
      }
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);
      build();
      master.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + FADE);
      // side quest 03 flourish: a short dial-up "scream" once, then ambient
      dialupScream(ctx, master, ctx.currentTime + FADE + 0.05);
    },
    stop() {
      if (!ctx || !master) return;
      const c = ctx;
      const m = master;
      m.gain.cancelScheduledValues(c.currentTime);
      m.gain.setValueAtTime(Math.max(m.gain.value, 0.0001), c.currentTime);
      m.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + FADE);
      const dying = layers;
      layers = [];
      window.setTimeout(() => {
        dying.forEach((l) => {
          try {
            l.stop();
          } catch {
            /* already stopped */
          }
        });
        void c.close();
      }, FADE * 1000 + 60);
      ctx = null;
      master = null;
    },
  };
}

/**
 * Synthesised dial-up "scream": a cluster of detuned saw/square voices
 * sweeping through the modem band plus a hiss burst. Short, modest
 * volume, no sudden spike. Plays once when sound is switched on.
 */
function dialupScream(ctx: AudioContext, dest: GainNode, at: number) {
  const t = at;
  const end = t + 1.1;
  const bus = ctx.createGain();
  bus.gain.setValueAtTime(0.0001, t);
  bus.gain.exponentialRampToValueAtTime(0.09, t + 0.05);
  bus.gain.setValueAtTime(0.09, end - 0.12);
  bus.gain.exponentialRampToValueAtTime(0.0001, end);
  bus.connect(dest);

  const voices = [
    { type: "square" as OscillatorType, f0: 180, f1: 1500, detune: 0 },
    { type: "sawtooth" as OscillatorType, f0: 320, f1: 1750, detune: 12 },
    { type: "sawtooth" as OscillatorType, f0: 300, f1: 980, detune: -14 },
  ];
  for (const v of voices) {
    const o = ctx.createOscillator();
    o.type = v.type;
    o.frequency.setValueAtTime(v.f0, t);
    o.frequency.linearRampToValueAtTime(v.f1, t + 0.55);
    o.frequency.linearRampToValueAtTime(v.f1 * 0.8, end - 0.2);
    o.detune.setValueAtTime(v.detune, t);
    const w = ctx.createOscillator();
    w.frequency.value = 11 + v.detune;
    const wg = ctx.createGain();
    wg.gain.value = 35;
    w.connect(wg).connect(o.frequency);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1500;
    bp.Q.value = 0.9;
    o.connect(bp).connect(bus);
    o.start(t);
    o.stop(end);
    w.start(t);
    w.stop(end);
  }

  const noise = ctx.createBufferSource();
  const len = Math.floor(ctx.sampleRate * 1.0);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.6;
  noise.buffer = buf;
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 1800;
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0.0001, t);
  ng.gain.linearRampToValueAtTime(0.05, t + 0.2);
  ng.gain.linearRampToValueAtTime(0.0001, end);
  noise.connect(hp).connect(ng).connect(bus);
  noise.start(t);
  noise.stop(end);
}
