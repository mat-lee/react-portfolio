// Synthesized Web Audio SFX for crane/theme-toggle interactions — no audio
// files, so no licensing concerns. Ported from the origami-portfolio
// reference (src/audio.ts), types stripped.
export class AudioSystem {
  context = null;
  enabled = true;

  init() {
    if (!this.context) {
      this.context = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.context.state === "suspended") {
      this.context.resume();
    }
  }

  toggle(enabled) {
    this.enabled = enabled;
  }

  // `pitch` (default 1) scales the base frequencies — Crane3D passes each
  // crane its own fixed pitch (derived from its color) so different cranes
  // consistently sound a little different, not just the same fixed SFX
  // played back identically every time. On top of that, every call also
  // gets a small random jitter of its own, so even the SAME crane doesn't
  // sound exactly identical twice.
  // The 2nd arg lets callers override the synth recipe's constants — used
  // by the SFX lab page (pages/SfxLab.jsx) to audition variants live. Real
  // call sites never pass it, so defaults here must stay in lockstep with
  // the original hardcoded values.
  playShimmer(pitch = 1, { waveform = "sine", freqStart = 1200, freqEnd = 2400, duration = 0.2, peakGain = 0.02, jitter = true } = {}) {
    if (!this.enabled) return;
    this.init();
    if (!this.context) return;
    const p = pitch * (jitter ? 0.97 + Math.random() * 0.06 : 1);

    // High-pitched crystalline paper shimmer
    const ctx = this.context;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = waveform;
    osc.frequency.setValueAtTime(freqStart * p, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freqEnd * p, ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(peakGain, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  playTug(pitch = 1, { waveform = "sawtooth", freqStart = 100, freqEnd = 40, filterFreq = 500, duration = 0.15, peakGain = 0.05, jitter = true } = {}) {
    if (!this.enabled) return;
    this.init();
    if (!this.context) return;
    const p = pitch * (jitter ? 0.97 + Math.random() * 0.06 : 1);

    // String tension / paper creak
    const ctx = this.context;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = waveform;
    osc.frequency.setValueAtTime(freqStart * p, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freqEnd * p, ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(peakGain, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = filterFreq * p;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  playFly(pitch = 1, { freqStart = 800, freqEnd = 4000, filterQ = 0.5, duration = 0.5, peakGain = 0.15, jitter = true } = {}) {
    if (!this.enabled) return;
    this.init();
    if (!this.context) return;
    const p = pitch * (jitter ? 0.97 + Math.random() * 0.06 : 1);

    // Airy paper swoosh
    const ctx = this.context;
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(freqStart * p, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(freqEnd * p, ctx.currentTime + duration * 0.8);
    filter.Q.value = filterQ;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(peakGain, ctx.currentTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start();
  }

  playUnfold(pitch = 1, { bursts = 5, gap = 0.1, tapDuration = 0.05, peakGain = 0.05 } = {}) {
    if (!this.enabled) return;
    this.init();
    if (!this.context) return;

    // A quick burst of paper-crinkle taps for the kami transition's start.
    const ctx = this.context;
    for (let j = 0; j < bursts; j++) {
      const startTime = ctx.currentTime + j * gap;

      const bufferSize = ctx.sampleRate * tapDuration;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.value = (1000 + Math.random() * 1000) * pitch;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.01);
      gain.gain.linearRampToValueAtTime(0, startTime + tapDuration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noise.start(startTime);
    }
  }
}

export const audio = new AudioSystem();
