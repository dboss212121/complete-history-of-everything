/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  PROCEDURAL SOUND ENGINE: src/utils/soundEngine.ts                       ║
 * ║  100% zero-dependency Web Audio synthesis. Muted by default so nobody    ║
 * ║  gets startled in a quiet library while reading about Atlantis.          ║
 * ║                                                                          ║
 * ║  Warning: `playUvHum(true)` produces a faint 120Hz ballast buzz that     ║
 * ║  suspiciously resembles a fluorescent tube in Sub-Basement 3.            ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

class ArchivalSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private uvOsc: OscillatorNode | null = null;
  private uvGain: GainNode | null = null;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stopUvHum();
    } else {
      this.ensureContext();
      this.playPaperFlip();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public playGeigerClick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1750 + Math.random() * 550, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.028);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  public playPaperFlip(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const duration = 0.095;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.25;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + duration);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
  }

  public playGlitchStatic(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const duration = 0.14;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      const stutter = i % 900 < 220 ? 1 : 0.2;
      data[i] = (Math.random() * 2 - 1) * stutter * 0.18;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 950;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
  }

  public playMysteryChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [392.0, 523.25, 698.46];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f + idx * 1.7, now + idx * 0.045);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.045);
      gain.gain.linearRampToValueAtTime(0.032, now + idx * 0.045 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.045 + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.7);
    });
  }

  public playCosmicStretch(intensity: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const clamped = Math.max(0.05, Math.min(1, intensity));
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(52 + clamped * 44, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.16);
    gain.gain.setValueAtTime(0.045 * clamped, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playUvHum(active: boolean): void {
    if (!active) {
      this.stopUvHum();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || this.uvOsc) return;
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 120;
    sub.type = 'sine';
    sub.frequency.value = 60;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 240;

    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.016, ctx.currentTime + 0.18);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    sub.start();
    this.uvOsc = osc;
    this.uvGain = gain;
    osc.onended = () => {
      try {
        sub.stop();
      } catch {
        // Silent teardown; never interrupt a flashlight inspection.
      }
    };
  }

  private stopUvHum(): void {
    if (this.uvOsc && this.uvGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.uvGain.gain.cancelScheduledValues(now);
      this.uvGain.gain.setValueAtTime(Math.max(this.uvGain.gain.value, 0.0001), now);
      this.uvGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      const oscToStop = this.uvOsc;
      window.setTimeout(() => {
        try {
          oscToStop.stop();
        } catch {
          // Already halted.
        }
      }, 150);
    }
    this.uvOsc = null;
    this.uvGain = null;
  }
}

export const soundEngine = new ArchivalSoundEngine();
