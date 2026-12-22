import { AdventureAudioSettings, Biome } from './types';

class AdventureAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private step = 0;
  private activeBiome: Biome = 'ocean';
  private started = false;
  private settings: AdventureAudioSettings = {
    muted: false,
    ambienceVolume: 0.45,
    musicEnabled: true,
    sfxEnabled: true,
  };

  private ensureContext(): boolean {
    if (typeof window === 'undefined') return false;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.settings.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return true;
  }

  public start(): void {
    if (this.started) return;
    if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
    this.started = true;

    // Gentle filtered wind/waves/cave airbed
    const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 3, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (last + 0.025 * white) / 1.025;
      last = data[i];
      data[i] *= 2.8;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = this.biomeFreq(this.activeBiome);

    this.ambienceGain = this.ctx.createGain();
    this.ambienceGain.gain.value = this.settings.ambienceVolume * 0.2;

    noise.connect(filter);
    filter.connect(this.ambienceGain);
    this.ambienceGain.connect(this.masterGain);
    noise.start();

    // Warm adventurous harp/marimba pentatonic background motif
    const scales: Record<Biome, number[]> = {
      ocean: [293.66, 329.63, 440, 493.88, 587.33, 440, 329.63, 392],
      forest: [329.63, 392, 493.88, 587.33, 659.25, 493.88, 392, 440],
      cave: [220, 261.63, 329.63, 392, 493.88, 329.63, 261.63, 293.66],
      temple: [261.63, 293.66, 392, 440, 523.25, 440, 392, 329.63],
      vault: [392, 493.88, 587.33, 739.99, 783.99, 587.33, 493.88, 440],
    };

    this.musicTimer = window.setInterval(() => {
      if (!this.settings.musicEnabled || this.settings.muted || !this.ctx || !this.masterGain) return;
      const seq = scales[this.activeBiome];
      const freq = seq[this.step % seq.length];
      this.step += 1;
      if (this.step % 4 === 0 && this.activeBiome !== 'vault') return; // breathable pauses
      this.playTone(freq, 1.5, 0.06, 'triangle');
      if (this.activeBiome === 'cave' && this.step % 7 === 0) {
        // Cave water drop echo
        this.playTone(1046, 0.25, 0.035, 'sine');
      }
    }, 900);
  }

  private biomeFreq(b: Biome): number {
    switch (b) {
      case 'ocean': return 460;
      case 'forest': return 680;
      case 'cave': return 260;
      case 'temple': return 520;
      case 'vault': return 780;
    }
  }

  public setBiome(biome: Biome): void {
    this.activeBiome = biome;
  }

  public applySettings(next: AdventureAudioSettings): void {
    this.settings = next;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(next.muted ? 0 : 0.72, this.ctx.currentTime, 0.08);
    }
    if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.setTargetAtTime(next.ambienceVolume * 0.2, this.ctx.currentTime, 0.08);
    }
  }

  private playTone(freq: number, dur: number, vol: number, type: OscillatorType = 'sine', delay = 0): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  public playPickup(): void {
    if (!this.settings.sfxEnabled || this.settings.muted || !this.ensureContext()) return;
    this.playTone(523.25, 0.28, 0.11, 'triangle', 0);
    this.playTone(659.25, 0.32, 0.11, 'triangle', 0.07);
    this.playTone(783.99, 0.45, 0.12, 'sine', 0.14);
  }

  public playStep(): void {
    if (!this.settings.sfxEnabled || this.settings.muted || !this.ensureContext()) return;
    this.playTone(115 + Math.random() * 25, 0.06, 0.025, 'triangle', 0);
  }

  public playPuzzleSolved(): void {
    if (!this.settings.sfxEnabled || this.settings.muted || !this.ensureContext()) return;
    [392, 493.88, 587.33, 783.99].forEach((f, i) => this.playTone(f, 0.6, 0.12, 'triangle', i * 0.1));
  }

  public playChestOpen(): void {
    if (!this.settings.sfxEnabled || this.settings.muted || !this.ensureContext()) return;
    [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      this.playTone(f, 1.1, 0.12, 'triangle', i * 0.095)
    );
  }
}

export const advAudio = new AdventureAudioEngine();
