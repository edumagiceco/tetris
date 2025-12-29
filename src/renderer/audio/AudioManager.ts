// Audio Manager for Tetris
// Uses Web Audio API for synthesized sound effects and background music

type SoundEffect = 'move' | 'rotate' | 'drop' | 'hardDrop' | 'lineClear' | 'tetris' | 'levelUp' | 'gameOver';

export class AudioManager {
  private audioContext: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private musicPlaying: boolean = false;
  private musicOscillators: OscillatorNode[] = [];
  private musicTimeouts: number[] = [];

  private musicVolume: number = 0.3;
  private sfxVolume: number = 0.5;
  private muted: boolean = false;

  constructor() {
    this.initAudioContext();
  }

  private initAudioContext(): void {
    try {
      this.audioContext = new AudioContext();

      // Create gain nodes for volume control
      this.masterGain = this.audioContext.createGain();
      this.masterGain.connect(this.audioContext.destination);
      this.masterGain.gain.value = 1.0;

      this.musicGain = this.audioContext.createGain();
      this.musicGain.connect(this.masterGain);
      this.musicGain.gain.value = this.musicVolume;

      this.sfxGain = this.audioContext.createGain();
      this.sfxGain.connect(this.masterGain);
      this.sfxGain.gain.value = this.sfxVolume;
    } catch (e) {
      console.warn('Web Audio API not supported:', e);
    }
  }

  private ensureContext(): void {
    if (this.audioContext?.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  // Play a synthesized sound effect
  playSFX(effect: SoundEffect): void {
    if (!this.audioContext || !this.sfxGain || this.muted) return;
    this.ensureContext();

    switch (effect) {
      case 'move':
        this.playTone(200, 0.05, 'square', 0.3);
        break;
      case 'rotate':
        this.playTone(300, 0.08, 'square', 0.3);
        this.playTone(400, 0.08, 'square', 0.3, 0.04);
        break;
      case 'drop':
        this.playTone(150, 0.1, 'triangle', 0.4);
        break;
      case 'hardDrop':
        this.playTone(100, 0.15, 'sawtooth', 0.5);
        this.playTone(80, 0.1, 'sawtooth', 0.4, 0.05);
        break;
      case 'lineClear':
        this.playArpeggio([523, 659, 784, 1047], 0.1, 'square', 0.4);
        break;
      case 'tetris':
        this.playArpeggio([523, 659, 784, 1047, 1319, 1568], 0.12, 'square', 0.5);
        this.playTone(100, 0.3, 'sawtooth', 0.3, 0.5);
        break;
      case 'levelUp':
        this.playArpeggio([440, 554, 659, 880], 0.15, 'triangle', 0.5);
        break;
      case 'gameOver':
        this.playDescendingTone(400, 100, 0.8);
        break;
    }
  }

  private playTone(
    frequency: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay: number = 0
  ): void {
    if (!this.audioContext || !this.sfxGain) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;
    oscillator.connect(gainNode);
    gainNode.connect(this.sfxGain);

    const startTime = this.audioContext.currentTime + delay;
    const endTime = startTime + duration;

    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(volume, startTime + 0.01);
    gainNode.gain.linearRampToValueAtTime(0, endTime);

    oscillator.start(startTime);
    oscillator.stop(endTime + 0.1);
  }

  private playArpeggio(
    frequencies: number[],
    noteDuration: number,
    type: OscillatorType,
    volume: number
  ): void {
    frequencies.forEach((freq, index) => {
      this.playTone(freq, noteDuration, type, volume, index * noteDuration * 0.8);
    });
  }

  private playDescendingTone(startFreq: number, endFreq: number, duration: number): void {
    if (!this.audioContext || !this.sfxGain) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(startFreq, this.audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(endFreq, this.audioContext.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(this.sfxGain);

    gainNode.gain.setValueAtTime(0.5, this.audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + duration);

    oscillator.start();
    oscillator.stop(this.audioContext.currentTime + duration + 0.1);
  }

  // Korobeiniki (Tetris Theme) melody using Web Audio API
  startMusic(): void {
    if (!this.audioContext || !this.musicGain || this.musicPlaying || this.muted) return;
    this.ensureContext();

    this.musicPlaying = true;
    this.playKorobeinikiLoop();
  }

  private playKorobeinikiLoop(): void {
    if (!this.musicPlaying) return;

    // Korobeiniki melody (simplified) - notes in Hz
    // E5 B4 C5 D5 C5 B4 A4 A4 C5 E5 D5 C5 B4 C5 D5 E5 C5 A4 A4
    const melody: [number, number][] = [
      [659, 0.4],  // E5
      [494, 0.2],  // B4
      [523, 0.2],  // C5
      [587, 0.4],  // D5
      [523, 0.2],  // C5
      [494, 0.2],  // B4
      [440, 0.4],  // A4
      [440, 0.2],  // A4
      [523, 0.2],  // C5
      [659, 0.4],  // E5
      [587, 0.2],  // D5
      [523, 0.2],  // C5
      [494, 0.4],  // B4
      [523, 0.2],  // C5
      [587, 0.4],  // D5
      [659, 0.4],  // E5
      [523, 0.4],  // C5
      [440, 0.4],  // A4
      [440, 0.4],  // A4
      [0, 0.2],    // Rest
      [587, 0.4],  // D5
      [698, 0.2],  // F5
      [880, 0.4],  // A5
      [784, 0.2],  // G5
      [698, 0.2],  // F5
      [659, 0.4],  // E5
      [523, 0.2],  // C5
      [659, 0.4],  // E5
      [587, 0.2],  // D5
      [523, 0.2],  // C5
      [494, 0.4],  // B4
      [523, 0.2],  // C5
      [587, 0.4],  // D5
      [659, 0.4],  // E5
      [523, 0.4],  // C5
      [440, 0.4],  // A4
      [440, 0.4],  // A4
      [0, 0.4],    // Rest
    ];

    let time = 0;
    const tempo = 0.25; // Speed multiplier

    melody.forEach(([freq, dur]) => {
      if (freq > 0) {
        const timeout = window.setTimeout(() => {
          if (this.musicPlaying) {
            this.playMusicNote(freq, dur * tempo * 0.9);
          }
        }, time * 1000);
        this.musicTimeouts.push(timeout);
      }
      time += dur * tempo;
    });

    // Loop the melody
    const loopTimeout = window.setTimeout(() => {
      if (this.musicPlaying) {
        this.playKorobeinikiLoop();
      }
    }, time * 1000);
    this.musicTimeouts.push(loopTimeout);
  }

  private playMusicNote(frequency: number, duration: number): void {
    if (!this.audioContext || !this.musicGain) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.type = 'square';
    oscillator.frequency.value = frequency;
    oscillator.connect(gainNode);
    gainNode.connect(this.musicGain);

    const now = this.audioContext.currentTime;
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.3, now + 0.02);
    gainNode.gain.setValueAtTime(0.3, now + duration * 0.7);
    gainNode.gain.linearRampToValueAtTime(0, now + duration);

    oscillator.start(now);
    oscillator.stop(now + duration + 0.1);

    this.musicOscillators.push(oscillator);
  }

  stopMusic(): void {
    this.musicPlaying = false;

    // Clear all scheduled timeouts
    this.musicTimeouts.forEach(timeout => window.clearTimeout(timeout));
    this.musicTimeouts = [];

    // Stop all oscillators
    this.musicOscillators.forEach(osc => {
      try {
        osc.stop();
      } catch (e) {
        // Oscillator might already be stopped
      }
    });
    this.musicOscillators = [];
  }

  pauseMusic(): void {
    if (this.musicGain) {
      this.musicGain.gain.value = 0;
    }
  }

  resumeMusic(): void {
    if (this.musicGain) {
      this.musicGain.gain.value = this.musicVolume;
    }
  }

  setMusicVolume(volume: number): void {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    if (this.musicGain) {
      this.musicGain.gain.value = this.musicVolume;
    }
  }

  setSFXVolume(volume: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
    if (this.sfxGain) {
      this.sfxGain.gain.value = this.sfxVolume;
    }
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.masterGain) {
      this.masterGain.gain.value = this.muted ? 0 : 1;
    }
    return this.muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  destroy(): void {
    this.stopMusic();
    if (this.audioContext) {
      this.audioContext.close();
    }
  }
}
