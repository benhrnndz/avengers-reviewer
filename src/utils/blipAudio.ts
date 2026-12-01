/**
 * Eerie, subtle Web Audio API dusting sound blending the Infinity War Blip
 * with an ominous Avengers: Doomsday atmosphere:
 * - Soft, haunted detuned dark shimmer (subtle eerie chill, never loud)
 * - Hollow resonant breeze sweeping gently left-to-right
 * - Delicate dry-ash sifting grains fading into silence
 */
export function playBlipDustSound(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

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

    window.setTimeout(() => {
      void ctx.close();
    }, (duration + 0.35) * 1000);
  } catch {
    // Gracefully ignore audio errors on restricted devices
  }
}
