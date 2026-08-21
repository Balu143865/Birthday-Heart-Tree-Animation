// Web Audio API procedural sound synthesizer
class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private bgmInterval: number | null = null;
  private bgmGain: GainNode | null = null;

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

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setValueAtTime(this.isMuted ? 0 : 0.15, this.ctx.currentTime);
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

  // Soft romantic background piano/celesta melody
  public startBackgroundMusic() {
    if (this.bgmInterval) return;
    this.initCtx();
    if (!this.ctx) return;

    this.bgmGain = this.ctx.createGain();
    this.bgmGain.gain.setValueAtTime(this.isMuted ? 0 : 0.12, this.ctx.currentTime);
    this.bgmGain.connect(this.ctx.destination);

    // Warm chord progression (I Think They Call This Love style: C - G/B - Am - F)
    // Melody notes representing a sweet lyrical theme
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

        noteGain.gain.setValueAtTime(0.04, this.ctx.currentTime);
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

  public stopBackgroundMusic() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }
}

export const sound = new SoundEngine();
