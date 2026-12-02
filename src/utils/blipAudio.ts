/**
 * Eerie, subtle Web Audio API dusting sound blending the Infinity War Blip
 * with an ominous Avengers: Doomsday atmosphere:
 * - Uses a shared persistent AudioContext primed on load & any early gesture
 *   so auto-triggered curtain transitions play whenever the browser allows autoplay.
 * - Soft, haunted detuned dark shimmer (subtle eerie chill, never loud)
 * - Hollow resonant breeze sweeping gently left-to-right
 * - Delicate dry-ash sifting grains fading into silence
 */

let sharedCtx: AudioContext | null = null;
let listenersBound = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedCtx || sharedCtx.state === 'closed') {
    sharedCtx = new AudioCtx();
  }
  return sharedCtx;
}

function tryResumeSharedContext(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {
        // Autoplay policy blocked without user gesture; will unlock on first interaction
      });
    }
  } catch {
    // Ignore on restricted environments
  }
}

/**
 * Call on intro mount or any early interaction to create and warm up the shared
 * AudioContext ahead of the automatic dusting transition.
 */
export function primeBlipAudio(): void {
  if (typeof window === 'undefined') return;
  tryResumeSharedContext();

  if (!listenersBound) {
    listenersBound = true;
    const unlock = () => {
      tryResumeSharedContext();
      if (sharedCtx && sharedCtx.state === 'running') {
        window.removeEventListener('pointerdown', unlock, true);
        window.removeEventListener('touchstart', unlock, true);
        window.removeEventListener('keydown', unlock, true);
        window.removeEventListener('click', unlock, true);
        listenersBound = false;
      }
    };
    window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    window.addEventListener('touchstart', unlock, { capture: true, passive: true });
    window.addEventListener('keydown', unlock, { capture: true, passive: true });
    window.addEventListener('click', unlock, { capture: true, passive: true });
  }
}

function scheduleBlipDust(ctx: AudioContext): void {
  const now = ctx.currentTime;
  const duration = 2.6;

  // Restrained master envelope — eerie and present, never loud
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.linearRampToValueAtTime(0.34, now + 0.28);
  master.gain.setValueAtTime(0.3, now + 0.85);
  master.gain.exponentialRampToValueAtTime(0.0004, now + duration);

  // Warm dark lowpass to keep the atmosphere ghostly and smooth
  const globalLp = ctx.createBiquadFilter();
  globalLp.type = 'lowpass';
  globalLp.frequency.setValueAtTime(2600, now);
  globalLp.frequency.exponentialRampToValueAtTime(720, now + duration);

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-18, now);
  compressor.knee.setValueAtTime(20, now);
  compressor.ratio.setValueAtTime(3, now);
  compressor.attack.setValueAtTime(0.02, now);
  compressor.release.setValueAtTime(0.25, now);

  master.connect(globalLp);
  globalLp.connect(compressor);
  compressor.connect(ctx.destination);

  // 1) Deep ominous void swell
  const subOsc = ctx.createOscillator();
  const subGain = ctx.createGain();
  subOsc.type = 'sine';
  subOsc.frequency.setValueAtTime(82, now);
  subOsc.frequency.exponentialRampToValueAtTime(48, now + 2.1);
  subGain.gain.setValueAtTime(0.0001, now);
  subGain.gain.linearRampToValueAtTime(0.2, now + 0.32);
  subGain.gain.exponentialRampToValueAtTime(0.0004, now + 2.35);
  subOsc.connect(subGain);
  subGain.connect(master);
  subOsc.start(now);
  subOsc.stop(now + 2.4);

  // 2) Eerie detuned ghost overtones (slow minor-second beating chill)
  const eerieFilter = ctx.createBiquadFilter();
  eerieFilter.type = 'bandpass';
  eerieFilter.frequency.setValueAtTime(420, now);
  eerieFilter.frequency.exponentialRampToValueAtTime(220, now + 2.3);
  eerieFilter.Q.setValueAtTime(2.6, now);

  const eerieGain = ctx.createGain();
  eerieGain.gain.setValueAtTime(0.0001, now);
  eerieGain.gain.linearRampToValueAtTime(0.12, now + 0.38);
  eerieGain.gain.exponentialRampToValueAtTime(0.0004, now + 2.45);
  eerieFilter.connect(eerieGain);
  eerieGain.connect(master);

  const ghostA = ctx.createOscillator();
  ghostA.type = 'triangle';
  ghostA.frequency.setValueAtTime(246, now);
  ghostA.frequency.exponentialRampToValueAtTime(204, now + 2.35);
  ghostA.connect(eerieFilter);
  ghostA.start(now);
  ghostA.stop(now + 2.45);

  const ghostB = ctx.createOscillator();
  ghostB.type = 'sine';
  ghostB.frequency.setValueAtTime(260, now);
  ghostB.frequency.exponentialRampToValueAtTime(213, now + 2.35);
  ghostB.connect(eerieFilter);
  ghostB.start(now);
  ghostB.stop(now + 2.45);

  const sampleRate = ctx.sampleRate;
  const bufLen = Math.floor(sampleRate * duration);

  // 3) Hollow, eerie sweeping breeze (narrower resonant bandpass)
  const windBuf = ctx.createBuffer(1, bufLen, sampleRate);
  const windData = windBuf.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < bufLen; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.028;
    b1 = 0.985 * b1 + white * 0.03;
    b2 = 0.95 * b2 + white * 0.042;
    windData[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.022) * 2.2));
  }

  const windSrc = ctx.createBufferSource();
  windSrc.buffer = windBuf;

  const windFilter = ctx.createBiquadFilter();
  windFilter.type = 'bandpass';
  windFilter.Q.setValueAtTime(2.3, now);
  windFilter.frequency.setValueAtTime(1080, now);
  windFilter.frequency.exponentialRampToValueAtTime(410, now + 1.3);
  windFilter.frequency.exponentialRampToValueAtTime(240, now + duration);

  const windGain = ctx.createGain();
  windGain.gain.setValueAtTime(0.0001, now);
  windGain.gain.linearRampToValueAtTime(0.46, now + 0.32);
  windGain.gain.exponentialRampToValueAtTime(0.0006, now + duration);

  windSrc.connect(windFilter);
  if (typeof ctx.createStereoPanner === 'function') {
    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(-0.38, now);
    panner.pan.linearRampToValueAtTime(0.44, now + duration * 0.85);
    windFilter.connect(panner);
    panner.connect(windGain);
  } else {
    windFilter.connect(windGain);
  }
  windGain.connect(master);
  windSrc.start(now);

  // 4) Delicate, soft dry-ash flaking grains
  const rustleBuf = ctx.createBuffer(1, bufLen, sampleRate);
  const rustleData = rustleBuf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    const tNorm = i / bufLen;
    const density = Math.max(0, 1 - tNorm * 1.15) * 0.011;
    if (Math.random() < density) {
      const amp = (0.18 + Math.random() * 0.3) * (1 - tNorm * 0.72);
      rustleData[i] = (Math.random() > 0.5 ? 1 : -1) * amp;
    }
  }

  const rustleSrc = ctx.createBufferSource();
  rustleSrc.buffer = rustleBuf;

  const rustleFilter = ctx.createBiquadFilter();
  rustleFilter.type = 'bandpass';
  rustleFilter.frequency.setValueAtTime(2100, now);
  rustleFilter.frequency.exponentialRampToValueAtTime(920, now + 1.85);
  rustleFilter.Q.setValueAtTime(1.3, now);

  const rustleGain = ctx.createGain();
  rustleGain.gain.setValueAtTime(0.0001, now);
  rustleGain.gain.linearRampToValueAtTime(0.24, now + 0.25);
  rustleGain.gain.exponentialRampToValueAtTime(0.0005, now + 2.05);

  rustleSrc.connect(rustleFilter);
  rustleFilter.connect(rustleGain);
  rustleGain.connect(master);
  rustleSrc.start(now);

  // Clean up disconnected graph nodes after tail finishes (keeps sharedCtx reusable)
  window.setTimeout(() => {
    try {
      master.disconnect();
      globalLp.disconnect();
      compressor.disconnect();
    } catch {
      // ignore
    }
  }, (duration + 0.4) * 1000);
}

export function playBlipDustSound(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === 'running') {
      scheduleBlipDust(ctx);
      return;
    }

    // Attempt immediate resume (succeeds if browser autoplay policy / MEI allows it)
    const triggeredAt = performance.now();
    void ctx
      .resume()
      .then(() => {
        // Guard against phantom delayed playback if resume resolves much later on an unrelated click
        if (ctx.state === 'running' && performance.now() - triggeredAt < 450) {
          scheduleBlipDust(ctx);
        }
      })
      .catch(() => {
        // Strictly blocked by browser autoplay policy without a user gesture
      });
  } catch {
    // Gracefully ignore audio errors on restricted devices
  }
}
