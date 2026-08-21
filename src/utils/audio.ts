// Web Audio API procedural sound synthesizer
class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private bgmInterval: number | null = null;
  private harpInterval: number | null = null;
  private padInterval: number | null = null;
  private bgmGain: GainNode | null = null;
  private musicIntensity: 'gentle' | 'blooming' | 'celebration' = 'gentle';

  private initCtx() {
    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) {
        this.ctx = new AudioCtxClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  private getTargetVolume(): number {
    if (this.isMuted) return 0;
    switch (this.musicIntensity) {
      case 'blooming':
        return 0.22;
      case 'celebration':
        return 0.26;
      case 'gentle':
      default:
        return 0.12;
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.bgmGain && this.ctx) {
      const target = this.getTargetVolume();
      this.bgmGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.bgmGain.gain.setValueAtTime(this.bgmGain.gain.value, this.ctx.currentTime);
      this.bgmGain.gain.linearRampToValueAtTime(target, this.ctx.currentTime + 0.1);
    }
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  // Sound when pulling the bow
  public playBowPull(tensionRatio = 0.5) {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140 + tensionRatio * 160, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(180 + tensionRatio * 200, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.04 * tensionRatio, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch {
      // Audio not permitted or interrupted
    }
  }

  // Sound when releasing the arrow (twang / whoosh)
  public playArrowRelease() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(110, this.ctx.currentTime + 0.15);

      gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.18);

      // Add gentle whoosh noise
      const bufferSize = this.ctx.sampleRate * 0.2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(800, this.ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.2);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);

      whiteNoise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.ctx.destination);

      whiteNoise.start();
      whiteNoise.stop(this.ctx.currentTime + 0.2);
    } catch {
      // Ignore audio error
    }
  }

  // Sound when arrow hits the heart target (magical harp / sparkle chime)
  public playHeartHit() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51]; // C5, E5, G5, C6, E6
      notes.forEach((freq, index) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, this.ctx!.currentTime + index * 0.05);

        gain.gain.setValueAtTime(0, this.ctx!.currentTime + index * 0.05);
        gain.gain.linearRampToValueAtTime(0.12, this.ctx!.currentTime + index * 0.05 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + index * 0.05 + 0.9);

        osc.connect(gain);
        gain.connect(this.ctx!.destination);

        osc.start(this.ctx!.currentTime + index * 0.05);
        osc.stop(this.ctx!.currentTime + index * 0.05 + 0.9);
      });
    } catch {
      // Ignore
    }
  }

  // Sound during tree blooming
  public playBloomChime() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const freqs = [659.25, 880.00, 1174.66, 1318.51, 1567.98];
      const randomFreq = freqs[Math.floor(Math.random() * freqs.length)];
      
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(randomFreq, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.035, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.6);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.6);
    } catch {
      // Ignore
    }
  }

  // Sound for firework rocket launch whoosh
  public playFireworkLaunch() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(180, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(750, this.ctx.currentTime + 0.35);

      gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.35);
    } catch {
      // Ignore
    }
  }

  // Sound for celebratory firework burst / sparkle pop
  public playFireworkBurst(pitch = 1) {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      // Soft pop / thump
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140 * pitch, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.18);

      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.18);

      // Shimmering sparkle chime cascade
      const chimeFreqs = [784, 988, 1174, 1568].map(f => f * pitch);
      chimeFreqs.forEach((freq, idx) => {
        const chimeOsc = this.ctx!.createOscillator();
        const chimeGain = this.ctx!.createGain();

        chimeOsc.type = 'sine';
        chimeOsc.frequency.setValueAtTime(freq, this.ctx!.currentTime + 0.04 + idx * 0.03);

        chimeGain.gain.setValueAtTime(0, this.ctx!.currentTime + 0.04 + idx * 0.03);
        chimeGain.gain.linearRampToValueAtTime(0.05, this.ctx!.currentTime + 0.04 + idx * 0.03 + 0.02);
        chimeGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx!.currentTime + 0.04 + idx * 0.03 + 0.55);

        chimeOsc.connect(chimeGain);
        chimeGain.connect(this.ctx!.destination);

        chimeOsc.start(this.ctx!.currentTime + 0.04 + idx * 0.03);
        chimeOsc.stop(this.ctx!.currentTime + 0.04 + idx * 0.03 + 0.55);
      });
    } catch {
      // Ignore
    }
  }

  // Sound for celebratory confetti cannon pop & party streamer whistle
  public playConfettiPop() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      // Snappy energetic party pop
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(70, this.ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.12);

      // Festive high shimmer chimes
      [987, 1318, 1760, 2093].forEach((f, idx) => {
        const cOsc = this.ctx!.createOscillator();
        const cGain = this.ctx!.createGain();

        cOsc.type = 'sine';
        cOsc.frequency.setValueAtTime(f, this.ctx!.currentTime + 0.02 + idx * 0.025);

        cGain.gain.setValueAtTime(0.06, this.ctx!.currentTime + 0.02 + idx * 0.025);
        cGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx!.currentTime + 0.02 + idx * 0.025 + 0.45);

        cOsc.connect(cGain);
        cGain.connect(this.ctx!.destination);

        cOsc.start(this.ctx!.currentTime + 0.02 + idx * 0.025);
        cOsc.stop(this.ctx!.currentTime + 0.02 + idx * 0.025 + 0.45);
      });
    } catch {
      // Ignore
    }
  }

  // Soft romantic background piano/celesta melody with multi-track layering
  public startBackgroundMusic() {
    if (this.bgmInterval) return;
    this.initCtx();
    if (!this.ctx) return;

    this.musicIntensity = 'gentle';
    this.bgmGain = this.ctx.createGain();
    this.bgmGain.gain.setValueAtTime(this.isMuted ? 0 : 0.12, this.ctx.currentTime);
    this.bgmGain.connect(this.ctx.destination);

    // Warm chord progression (C - G/B - Am - F)
    const melody: { note: number; dur: number; delay: number }[] = [
      { note: 261.63, dur: 0.8, delay: 0 },    // C4
      { note: 329.63, dur: 0.8, delay: 0.6 },  // E4
      { note: 392.00, dur: 1.2, delay: 1.2 },  // G4
      { note: 523.25, dur: 1.4, delay: 2.2 },  // C5
      { note: 493.88, dur: 0.8, delay: 3.2 },  // B4
      { note: 392.00, dur: 1.0, delay: 3.8 },  // G4
      { note: 440.00, dur: 1.2, delay: 4.6 },  // A4
      { note: 349.23, dur: 1.4, delay: 5.6 },  // F4
      { note: 392.00, dur: 0.8, delay: 6.8 },  // G4
      { note: 329.63, dur: 1.6, delay: 7.4 },  // E4
    ];

    let noteIdx = 0;
    this.bgmInterval = window.setInterval(() => {
      if (this.isMuted || !this.ctx) return;
      const item = melody[noteIdx % melody.length];
      
      try {
        const osc = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(item.note, this.ctx.currentTime);

        const baseGain = this.musicIntensity === 'celebration' ? 0.055 : (this.musicIntensity === 'blooming' ? 0.048 : 0.04);
        noteGain.gain.setValueAtTime(baseGain, this.ctx.currentTime);
        noteGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + item.dur);

        osc.connect(noteGain);
        if (this.bgmGain) {
          noteGain.connect(this.bgmGain);
        }

        osc.start();
        osc.stop(this.ctx.currentTime + item.dur);
      } catch {
        // Ignore
      }

      noteIdx++;
    }, 850);
  }

  // Elevate soundtrack intensity when blooming and during final celebration
  public setMusicIntensity(intensity: 'gentle' | 'blooming' | 'celebration') {
    this.musicIntensity = intensity;
    this.initCtx();
    if (!this.ctx) return;

    // Smoothly swell the master BGM volume to build emotional excitement
    if (this.bgmGain) {
      const targetVol = this.getTargetVolume();
      this.bgmGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.bgmGain.gain.setValueAtTime(this.bgmGain.gain.value, this.ctx.currentTime);
      this.bgmGain.gain.linearRampToValueAtTime(targetVol, this.ctx.currentTime + 1.6);
    }

    if (intensity === 'blooming' || intensity === 'celebration') {
      this.startHarpTrack();
      this.startPadTrack();
    }
  }

  // Melodic Instrument Track 1: Glistening Acoustic Harp & Bell Glissando Arpeggios
  private startHarpTrack() {
    if (this.harpInterval || !this.ctx) return;

    const arpChords: number[][] = [
      [261.63, 329.63, 392.00, 523.25, 659.25, 783.99], // C Major
      [246.94, 293.66, 392.00, 493.88, 587.33, 783.99], // G/B Major
      [220.00, 261.63, 329.63, 440.00, 523.25, 659.25], // A Minor
      [174.61, 220.00, 261.63, 349.23, 440.00, 523.25], // F Major 7
    ];

    let chordIdx = 0;
    let noteInChord = 0;

    this.harpInterval = window.setInterval(() => {
      if (this.isMuted || !this.ctx || !this.bgmGain) return;

      const chord = arpChords[chordIdx % arpChords.length];
      const freq = chord[noteInChord % chord.length];

      try {
        const osc = this.ctx.createOscillator();
        const harpGain = this.ctx.createGain();

        // Warm crystal bell/harp timbre with delicate overtone
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        const harpVol = this.musicIntensity === 'celebration' ? 0.045 : 0.035;
        harpGain.gain.setValueAtTime(harpVol, this.ctx.currentTime);
        harpGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.55);

        osc.connect(harpGain);
        harpGain.connect(this.bgmGain);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.55);

        // High shimmer sparkle overtone on celebration
        if (this.musicIntensity === 'celebration' && noteInChord % 2 === 0) {
          const shimmerOsc = this.ctx.createOscillator();
          const shimmerGain = this.ctx.createGain();

          shimmerOsc.type = 'sine';
          shimmerOsc.frequency.setValueAtTime(freq * 2, this.ctx.currentTime);

          shimmerGain.gain.setValueAtTime(0.015, this.ctx.currentTime);
          shimmerGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.35);

          shimmerOsc.connect(shimmerGain);
          shimmerGain.connect(this.bgmGain);

          shimmerOsc.start();
          shimmerOsc.stop(this.ctx.currentTime + 0.35);
        }
      } catch {
        // Ignore
      }

      noteInChord++;
      if (noteInChord >= chord.length) {
        noteInChord = 0;
        chordIdx++;
      }
    }, 240);
  }

  // Melodic Instrument Track 2: Lush Warm String Ensemble Harmony Pad
  private startPadTrack() {
    if (this.padInterval || !this.ctx) return;

    const padChords: number[][] = [
      [130.81, 196.00, 261.63, 329.63], // C Maj Pad
      [123.47, 196.00, 246.94, 293.66], // G Maj Pad
      [110.00, 164.81, 220.00, 261.63], // A Min Pad
      [87.31, 130.81, 174.61, 220.00],  // F Maj Pad
    ];

    let padIdx = 0;

    const playNextPadChord = () => {
      if (this.isMuted || !this.ctx || !this.bgmGain) return;
      const notes = padChords[padIdx % padChords.length];

      notes.forEach((freq, idx) => {
        try {
          const osc1 = this.ctx!.createOscillator();
          const osc2 = this.ctx!.createOscillator();
          const padGain = this.ctx!.createGain();

          osc1.type = 'sine';
          osc2.type = 'triangle';

          // Warm subtle detune for rich choral spread
          osc1.frequency.setValueAtTime(freq, this.ctx!.currentTime);
          osc2.frequency.setValueAtTime(freq * 1.003, this.ctx!.currentTime);

          const vol = 0.022 / notes.length;
          padGain.gain.setValueAtTime(0, this.ctx!.currentTime);
          padGain.gain.linearRampToValueAtTime(vol, this.ctx!.currentTime + 0.9);
          padGain.gain.setValueAtTime(vol, this.ctx!.currentTime + 2.4);
          padGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx!.currentTime + 3.4);

          osc1.connect(padGain);
          osc2.connect(padGain);
          padGain.connect(this.bgmGain!);

          osc1.start(this.ctx!.currentTime);
          osc2.start(this.ctx!.currentTime);
          osc1.stop(this.ctx!.currentTime + 3.4);
          osc2.stop(this.ctx!.currentTime + 3.4);
        } catch {
          // Ignore
        }
      });

      padIdx++;
    };

    playNextPadChord();
    this.padInterval = window.setInterval(playNextPadChord, 3200);
  }

  public stopBackgroundMusic() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
    if (this.harpInterval) {
      clearInterval(this.harpInterval);
      this.harpInterval = null;
    }
    if (this.padInterval) {
      clearInterval(this.padInterval);
      this.padInterval = null;
    }
    this.musicIntensity = 'gentle';
  }
}

export const sound = new SoundEngine();
