export type GameSfxType = 'start' | 'catch' | 'miss' | 'pause' | 'resume' | 'click';

/**
 * Isolated Web Audio API sound & background synth engine for in-game audio.
 * Completely independent from the homepage <audio> BGM element and cleans up
 * all oscillators, timers, and AudioContext resources on destroy().
 */
export class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private volume = 0.7;
  private muted = false;
  private musicEnabled = true;
  private paused = false;
  private destroyed = false;

  private loopTimer: number | null = null;
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (this.destroyed) return null;
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const master = ctx.createGain();
      const music = ctx.createGain();
      const sfx = ctx.createGain();

      music.gain.value = this.musicEnabled ? 0.24 : 0;
      sfx.gain.value = 0.75;
      master.gain.value = this.muted ? 0 : this.volume;

      music.connect(master);
      sfx.connect(master);
      master.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = master;
      this.musicGain = music;
      this.sfxGain = sfx;
    }

    if (this.ctx.state === 'suspended' && !this.paused) {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  public setVolume(nextVolume: number): void {
    this.volume = Math.min(1, Math.max(0, nextVolume));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volume,
        this.ctx.currentTime,
        0.02
      );
    }
  }

  public setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volume,
        this.ctx.currentTime,
        0.02
      );
    }
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(
        enabled && !this.paused ? 0.24 : 0,
        this.ctx.currentTime,
        0.05
      );
    }
    if (enabled && !this.paused && !this.destroyed) {
      this.startMusicLoop();
    } else if (!enabled) {
      this.stopMusicLoop();
    }
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.stopMusicLoop();
      if (this.musicGain && this.ctx) {
        this.musicGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
      }
    } else {
      const ctx = this.ensureContext();
      if (ctx && this.musicGain) {
        this.musicGain.gain.setTargetAtTime(
          this.musicEnabled ? 0.24 : 0,
          ctx.currentTime,
          0.05
        );
      }
      if (this.musicEnabled) {
        this.startMusicLoop();
      }
    }
  }

  public startMusicLoop(): void {
    if (this.destroyed || this.paused || !this.musicEnabled) return;
    if (this.loopTimer !== null) return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    // Gentle pentatonic starlight arpeggio (D4, F#4, A4, C#5, E5, A4, F#4, E4)
    const notes = [293.66, 369.99, 440.0, 554.37, 659.25, 440.0, 369.99, 329.63];

    const playStep = () => {
      if (this.destroyed || this.paused || !this.musicEnabled) return;
      const activeCtx = this.ensureContext();
      if (!activeCtx || !this.musicGain) return;

      const freq = notes[this.stepIndex % notes.length];
      this.stepIndex += 1;

      const now = activeCtx.currentTime;
      const osc = activeCtx.createOscillator();
      const env = activeCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.16, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);

      osc.connect(env);
      env.connect(this.musicGain);

      osc.start(now);
      osc.stop(now + 0.6);
    };

    playStep();
    this.loopTimer = window.setInterval(playStep, 460);
  }

  public stopMusicLoop(): void {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  public playSfx(type: GameSfxType): void {
    if (this.destroyed) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    if (type === 'catch') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.28, now + 0.015);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.23);
      return;
    }

    if (type === 'miss') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(130, now + 0.18);
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.14, now + 0.01);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.21);
      return;
    }

    if (type === 'pause' || type === 'resume') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(type === 'pause' ? 440 : 523.25, now);
      osc.frequency.exponentialRampToValueAtTime(type === 'pause' ? 329.63 : 659.25, now + 0.12);
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.2, now + 0.015);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.17);
      return;
    }

    // 'start' or 'click'
    osc.type = 'sine';
    osc.frequency.setValueAtTime(type === 'start' ? 523.25 : 659.25, now);
    osc.frequency.exponentialRampToValueAtTime(type === 'start' ? 783.99 : 740, now + 0.1);
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.22, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.stopMusicLoop();
    try {
      this.masterGain?.disconnect();
      this.musicGain?.disconnect();
      this.sfxGain?.disconnect();
      if (this.ctx && this.ctx.state !== 'closed') {
        void this.ctx.close();
      }
    } catch {
      // Ignore cleanup errors if context already closed.
    }
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
  }
}
