/**
 * Procedural tactile soundscape for the Exploded Silicon Processor.
 *
 * Zero assets — every voice is synthesized with the Web Audio API.
 * Opt-in — no AudioContext is created at import time or on module load;
 * the context is lazily created on the first user-triggered play call.
 * Every entry point is silent when:
 *   - running in a non-browser (SSR / headless) environment,
 *   - `AudioContext` is unavailable,
 *   - `prefers-reduced-motion: reduce` is active (checked live),
 *   - audio has been muted via `setAudioMuted`.
 */

type PendingHum = { explodeAmount: number; active: boolean };

const LAYER_COUNT = 5;

// Explosion-hum voice constants (62–118 Hz sub-harmonic band, max 0.018).
const HUM_MIN_HZ = 62;
const HUM_MAX_HZ = 118;
const HUM_MAX_GAIN = 0.018;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let muted = false;

// Explosion-hum voice (created lazily once the context exists).
let humOscA: OscillatorNode | null = null;
let humOscB: OscillatorNode | null = null;
let humFilter: BiquadFilterNode | null = null;
let humGain: GainNode | null = null;
// Desired hum state remembered before the context exists; applied on init.
let pendingHum: PendingHum | null = null;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/** Normalize a layer index (L0..L4) to 0..1, tolerating out-of-range input. */
function layer01(layerIndex: number): number {
  if (Number.isNaN(layerIndex)) return 0;
  return clamp01(layerIndex / (LAYER_COUNT - 1));
}

function getNoiseBuffer(ac: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer;
  const length = Math.floor(ac.sampleRate * 0.12);
  noiseBuffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return noiseBuffer;
}

/** Fast attack + exponential decay envelope on a gain node. */
function env(gain: GainNode, t0: number, peak: number, attack: number, decay: number): void {
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(peak, t0 + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + decay);
}

/** Create the shared AudioContext, master chain and noise buffer on demand. */
function ensureAudio(): AudioContext | null {
  if (muted || prefersReducedMotion()) return null;
  if (ctx) {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    return ctx;
  }
  if (typeof window === 'undefined') return null;

  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (typeof Ctor !== 'function') return null;

  try {
    const ac = new Ctor();
    const bus = ac.createGain();
    bus.gain.value = 1;
    // Gentle limiter keeps stacked voices far below clipping.
    const limiter = ac.createDynamicsCompressor();
    limiter.threshold.value = -18;
    limiter.knee.value = 12;
    limiter.ratio.value = 8;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.12;
    bus.connect(limiter);
    limiter.connect(ac.destination);

    ctx = ac;
    master = bus;
    getNoiseBuffer(ac);
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    if (pendingHum) {
      const pending = pendingHum;
      pendingHum = null;
      updateExplosionHum(pending.explodeAmount, pending.active);
    }
    return ac;
  } catch {
    ctx = null;
    master = null;
    return null;
  }
}

function ensureHum(): void {
  if (humGain || !ctx || !master) return;
  const ac = ctx;
  try {
    const gain = ac.createGain();
    gain.gain.value = 0;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 160;
    filter.Q.value = 0.8;

    const oscA = ac.createOscillator();
    oscA.type = 'sine';
    oscA.frequency.value = HUM_MIN_HZ;

    const oscB = ac.createOscillator();
    oscB.type = 'triangle';
    oscB.frequency.value = HUM_MIN_HZ * 0.5; // true sub-harmonic under the drone

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(gain);
    gain.connect(master);

    oscA.start();
    oscB.start();

    humOscA = oscA;
    humOscB = oscB;
    humFilter = filter;
    humGain = gain;
  } catch {
    humOscA = null;
    humOscB = null;
    humFilter = null;
    humGain = null;
  }
}

/**
 * Subtle short filtered metallic-silicon micro-click on wafer detent.
 * Bandpass noise burst + pitch-scaled triangle transient (260–680 Hz),
 * ~35 ms, peak gain <= 0.055.
 */
export function playWaferDetent(layerIndex: number): void {
  const ac = ensureAudio();
  if (!ac || !master) return;
  const n = layer01(layerIndex);
  const t0 = ac.currentTime + 0.001;

  try {
    // Bandpass noise burst — the "grain" of silicon seating into a detent.
    const src = ac.createBufferSource();
    src.buffer = getNoiseBuffer(ac);
    const bandpass = ac.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 1500 + n * 1800;
    bandpass.Q.value = 9;
    const noiseGain = ac.createGain();
    env(noiseGain, t0, 0.028, 0.001, 0.026);
    src.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(master);
    src.start(t0);
    src.stop(t0 + 0.04);

    // Pitch-scaled triangle transient 260–680 Hz with a quick settling bend.
    const osc = ac.createOscillator();
    osc.type = 'triangle';
    const base = 260 + n * 420;
    osc.frequency.setValueAtTime(base * 1.25, t0);
    osc.frequency.exponentialRampToValueAtTime(base, t0 + 0.012);
    const oscGain = ac.createGain();
    env(oscGain, t0, 0.022, 0.0008, 0.02);
    osc.connect(oscGain);
    oscGain.connect(master);
    osc.start(t0);
    osc.stop(t0 + 0.035);
  } catch {
    // Audio must never break interaction.
  }
}

/**
 * Subtle resonant piezo ping + low thump sweep on shockwave ripple.
 * ~120 ms, peak gain <= 0.06.
 */
export function playShockwaveRipple(layerIndex: number): void {
  const ac = ensureAudio();
  if (!ac || !master) return;
  const n = layer01(layerIndex);
  const t0 = ac.currentTime + 0.001;

  try {
    // Resonant piezo ping — high, glassy, fast-decaying.
    const ping = ac.createOscillator();
    ping.type = 'sine';
    ping.frequency.value = 2200 + n * 900;
    const pingGain = ac.createGain();
    env(pingGain, t0, 0.018, 0.001, 0.07);
    ping.connect(pingGain);
    pingGain.connect(master);
    ping.start(t0);
    ping.stop(t0 + 0.09);

    // Low thump sweep — 170 Hz falling to ~46 Hz, the physical wave.
    const thump = ac.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(170, t0);
    thump.frequency.exponentialRampToValueAtTime(46, t0 + 0.11);
    const thumpGain = ac.createGain();
    env(thumpGain, t0, 0.034, 0.004, 0.1);
    thump.connect(thumpGain);
    thumpGain.connect(master);
    thump.start(t0);
    thump.stop(t0 + 0.12);
  } catch {
    // Audio must never break interaction.
  }
}

/** Crisp precision rotary-switch detent tick. ~22 ms, peak gain <= 0.045. */
export function playPaletteTick(): void {
  const ac = ensureAudio();
  if (!ac || !master) return;
  const t0 = ac.currentTime + 0.001;

  try {
    // Very short high-passed noise snap — the mechanical edge of the detent.
    const src = ac.createBufferSource();
    src.buffer = getNoiseBuffer(ac);
    const highpass = ac.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 3200;
    highpass.Q.value = 0.9;
    const noiseGain = ac.createGain();
    env(noiseGain, t0, 0.03, 0.0006, 0.014);
    src.connect(highpass);
    highpass.connect(noiseGain);
    noiseGain.connect(master);
    src.start(t0);
    src.stop(t0 + 0.02);

    // Tiny triangle blip an octave-ish above for metallic definition.
    const osc = ac.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = 3800;
    const oscGain = ac.createGain();
    env(oscGain, t0, 0.012, 0.0005, 0.009);
    osc.connect(oscGain);
    oscGain.connect(master);
    osc.start(t0);
    osc.stop(t0 + 0.012);
  } catch {
    // Audio must never break interaction.
  }
}

/**
 * Warm clean two-note harmonic fifth chime (C5 -> G5, sine + triangle blend
 * with soft envelopes) for SolderPad completion. ~220 ms, peak gain <= 0.05.
 */
export function playCompletionChime(): void {
  const ac = ensureAudio();
  if (!ac || !master) return;
  const t0 = ac.currentTime + 0.001;

  try {
    // Shared gentle lowpass warms both notes.
    const warmth = ac.createBiquadFilter();
    warmth.type = 'lowpass';
    warmth.frequency.value = 4200;
    warmth.Q.value = 0.5;
    warmth.connect(master);

    const note = (
      freq: number,
      start: number,
      decay: number,
      sinePeak: number,
      triPeak: number,
    ): void => {
      const sine = ac.createOscillator();
      sine.type = 'sine';
      sine.frequency.value = freq;
      const sineGain = ac.createGain();
      env(sineGain, start, sinePeak, 0.012, decay);
      sine.connect(sineGain);
      sineGain.connect(warmth);
      sine.start(start);
      sine.stop(start + 0.012 + decay + 0.01);

      const tri = ac.createOscillator();
      tri.type = 'triangle';
      tri.frequency.value = freq;
      const triGain = ac.createGain();
      env(triGain, start, triPeak, 0.012, decay * 0.7);
      tri.connect(triGain);
      triGain.connect(warmth);
      tri.start(start);
      tri.stop(start + 0.012 + decay * 0.7 + 0.01);
    };

    // C5 (523.25 Hz) then G5 (784 Hz) — a harmonic fifth.
    note(523.25, t0, 0.16, 0.024, 0.007);
    note(784, t0 + 0.095, 0.115, 0.024, 0.006);
  } catch {
    // Audio must never break interaction.
  }
}

/**
 * Ultra-subtle smooth filtered sub-harmonic drone (62–118 Hz, max gain 0.018)
 * that glides with explosion depth. Fades smoothly to 0 when `active` is
 * false or audio is muted. Never creates the AudioContext itself: before the
 * first user-triggered play call the desired state is remembered and applied
 * once the context exists.
 */
export function updateExplosionHum(explodeAmount: number, active: boolean): void {
  const amount = clamp01(explodeAmount);
  if (!ctx || !master) {
    pendingHum = { explodeAmount: amount, active };
    return;
  }
  ensureHum();
  if (!humGain) return;
  const t = ctx.currentTime;
  const shouldRun =
    active && !muted && !prefersReducedMotion() && ctx.state !== 'closed';
  const target = shouldRun ? HUM_MAX_GAIN * (0.35 + 0.65 * amount) : 0;

  try {
    humGain.gain.setTargetAtTime(target, t, 0.12);
    if (humOscA && humOscB && humFilter) {
      const freq = HUM_MIN_HZ + (HUM_MAX_HZ - HUM_MIN_HZ) * amount;
      humOscA.frequency.setTargetAtTime(freq, t, 0.15);
      humOscB.frequency.setTargetAtTime(freq * 0.5, t, 0.15);
      humFilter.frequency.setTargetAtTime(140 + 120 * amount, t, 0.15);
    }
  } catch {
    // Audio must never break rendering.
  }
}

/** Mute or unmute the soundscape. Muting fades the hum smoothly to zero. */
export function setAudioMuted(nextMuted: boolean): void {
  muted = nextMuted;
  if (muted && ctx && humGain) {
    try {
      humGain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    } catch {
      // Audio must never break rendering.
    }
  }
}

/** Whether the soundscape is currently muted. */
export function isAudioMuted(): boolean {
  return muted;
}

/**
 * Cleanly stop all running voices (the hum oscillators) and close the
 * AudioContext. Safe to call at any time, including when nothing was
 * ever started.
 */
export function disposeAudio(): void {
  pendingHum = null;
  const oscillators = [humOscA, humOscB];
  humOscA = null;
  humOscB = null;
  humFilter = null;
  humGain = null;
  noiseBuffer = null;
  master = null;

  const ac = ctx;
  ctx = null;
  if (!ac) return;

  for (const osc of oscillators) {
    if (!osc) continue;
    try {
      osc.stop();
      osc.disconnect();
    } catch {
      // Already stopped or never started.
    }
  }
  try {
    if (ac.state !== 'closed') {
      void ac.close().catch(() => {});
    }
  } catch {
    // Closing must never throw.
  }
}
