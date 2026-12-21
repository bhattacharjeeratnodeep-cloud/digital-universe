import type { CityLocationId } from '../components/city/types';

const SOUND_PROFILES: Record<CityLocationId, readonly number[]> = {
  'midnight-pub': [73.42, 110, 146.83],
  'neon-disco': [55, 110, 220],
  'royal-restaurant': [130.81, 196, 261.63],
  'grand-cinema': [65.41, 98, 146.83],
  'arcade-boulevard': [110, 164.81, 220],
  'secret-mystery-house': [58.27, 87.31, 130.81],
};

export class CitySoundscape {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];

  public start(location: CityLocationId): boolean {
    this.stop();

    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) return false;

    this.context ??= new AudioContextConstructor();
    const context = this.context;

    if (context.state === 'suspended') {
      void context.resume().catch((error: unknown) => {
        console.warn('Mystery City ambience could not resume.', error);
      });
    }

    const master = context.createGain();
    master.gain.setValueAtTime(0.035, context.currentTime);
    master.connect(context.destination);
    this.masterGain = master;

    for (const [index, frequency] of SOUND_PROFILES[location].entries()) {
      const oscillator = context.createOscillator();
      const voiceGain = context.createGain();
      oscillator.type = index === 1 ? 'triangle' : 'sine';
      oscillator.frequency.setValueAtTime(frequency, context.currentTime);
      voiceGain.gain.setValueAtTime(index === 0 ? 0.3 : 0.12, context.currentTime);
      oscillator.connect(voiceGain);
      voiceGain.connect(master);
      oscillator.start();
      this.oscillators.push(oscillator);
    }

    return true;
  }

  public playEffect(success = false): void {
    const context = this.context;
    const master = this.masterGain;
    if (!context || !master || context.state === 'closed') return;

    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const now = context.currentTime;
    oscillator.type = success ? 'triangle' : 'sine';
    oscillator.frequency.setValueAtTime(success ? 783.99 : 659.25, now);
    oscillator.frequency.exponentialRampToValueAtTime(success ? 1046.5 : 523.25, now + 0.12);
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.linearRampToValueAtTime(0.45, now + 0.015);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start(now);
    oscillator.stop(now + 0.19);
  }

  public stop(): void {
    for (const oscillator of this.oscillators) {
      oscillator.stop();
      oscillator.disconnect();
    }
    this.oscillators = [];
    this.masterGain?.disconnect();
    this.masterGain = null;
  }

  public destroy(): void {
    this.stop();
    const context = this.context;
    this.context = null;
    if (context && context.state !== 'closed') {
      void context.close().catch((error: unknown) => {
        console.warn('Mystery City audio context could not close cleanly.', error);
      });
    }
  }
}
