// Web Audio API synthesizer for warm Día de Reyes music ("Vibes de Rosca de Reyes")
// and tactile slicing / reveal celebration sound effects.

type NoteEvent = {
  midi: number;
  beat: number;
  duration: number;
  velocity: number;
};

const midiToFreq = (midi: number): number => 440 * Math.pow(2, (midi - 69) / 12);

// Cozy 3/4 Mexican Noche de Reyes waltz loop in G Major (16 bars, 48 beats)
const TEMPO_BPM = 112;
const BEAT_SEC = 60 / TEMPO_BPM;
const LOOP_BEATS = 48;

// Bass / Marimba roots on beat 1 of each bar
const BASS_LINE: NoteEvent[] = [
  { midi: 43, beat: 0, duration: 2.5, velocity: 0.34 }, // G2
  { midi: 43, beat: 3, duration: 2.5, velocity: 0.30 }, // G2
  { midi: 40, beat: 6, duration: 2.5, velocity: 0.32 }, // E2
  { midi: 40, beat: 9, duration: 2.5, velocity: 0.28 }, // E2
  { midi: 48, beat: 12, duration: 2.5, velocity: 0.33 }, // C3
  { midi: 45, beat: 15, duration: 2.5, velocity: 0.30 }, // A2
  { midi: 38, beat: 18, duration: 2.5, velocity: 0.34 }, // D2
  { midi: 38, beat: 21, duration: 2.5, velocity: 0.32 }, // D2
  { midi: 43, beat: 24, duration: 2.5, velocity: 0.34 }, // G2
  { midi: 47, beat: 27, duration: 2.5, velocity: 0.30 }, // B2
  { midi: 40, beat: 30, duration: 2.5, velocity: 0.32 }, // E2
  { midi: 48, beat: 33, duration: 2.5, velocity: 0.32 }, // C3
  { midi: 45, beat: 36, duration: 2.5, velocity: 0.31 }, // A2
  { midi: 38, beat: 39, duration: 2.5, velocity: 0.33 }, // D2
  { midi: 43, beat: 42, duration: 2.5, velocity: 0.34 }, // G2
  { midi: 38, beat: 45, duration: 2.2, velocity: 0.30 }, // D2 pickup
];

// Plucked nylon guitar / harp chords in gentle waltz arpeggios
const CHORD_BARS: number[][] = [
  [55, 59, 62, 66], // Gmaj7
  [55, 59, 62, 67], // G
  [52, 55, 59, 62], // Em7
  [52, 55, 59, 64], // Em
  [55, 60, 64, 67], // C
  [52, 57, 60, 64], // Am7
  [54, 57, 60, 62], // D7
  [54, 57, 62, 66], // D
  [55, 59, 62, 67], // G
  [54, 59, 62, 66], // Bm7
  [52, 55, 59, 62], // Em7
  [55, 60, 64, 67], // C
  [52, 57, 60, 64], // Am7
  [54, 57, 60, 62], // D7
  [55, 59, 62, 66], // Gmaj7
  [54, 57, 60, 62], // D7
];

// Warm music-box / celesta melody with festive Noche de Reyes nostalgia
const MELODY_LINE: NoteEvent[] = [
  // Phrase A
  { midi: 74, beat: 0, duration: 1.8, velocity: 0.28 },
  { midi: 71, beat: 2, duration: 1.0, velocity: 0.22 },
  { midi: 74, beat: 3, duration: 1.5, velocity: 0.27 },
  { midi: 79, beat: 4.5, duration: 1.4, velocity: 0.30 },
  { midi: 76, beat: 6, duration: 1.8, velocity: 0.26 },
  { midi: 74, beat: 8, duration: 0.9, velocity: 0.21 },
  { midi: 71, beat: 9, duration: 2.5, velocity: 0.25 },
  // Phrase B
  { midi: 72, beat: 12, duration: 1.5, velocity: 0.27 },
  { midi: 76, beat: 13.5, duration: 1.4, velocity: 0.26 },
  { midi: 74, beat: 15, duration: 1.5, velocity: 0.26 },
  { midi: 72, beat: 16.5, duration: 1.4, velocity: 0.23 },
  { midi: 69, beat: 18, duration: 2.0, velocity: 0.26 },
  { midi: 71, beat: 20, duration: 0.9, velocity: 0.20 },
  { midi: 72, beat: 21, duration: 1.4, velocity: 0.23 },
  { midi: 74, beat: 22.5, duration: 1.4, velocity: 0.25 },
  // Phrase C
  { midi: 79, beat: 24, duration: 1.8, velocity: 0.30 },
  { midi: 78, beat: 26, duration: 0.9, velocity: 0.23 },
  { midi: 74, beat: 27, duration: 1.8, velocity: 0.27 },
  { midi: 76, beat: 29, duration: 0.9, velocity: 0.22 },
  { midi: 79, beat: 30, duration: 1.5, velocity: 0.28 },
  { midi: 76, beat: 31.5, duration: 1.4, velocity: 0.25 },
  { midi: 74, beat: 33, duration: 2.4, velocity: 0.26 },
  // Phrase D (warm cadence home)
  { midi: 76, beat: 36, duration: 1.0, velocity: 0.25 },
  { midi: 74, beat: 37, duration: 1.0, velocity: 0.23 },
  { midi: 72, beat: 38, duration: 1.0, velocity: 0.22 },
  { midi: 71, beat: 39, duration: 1.5, velocity: 0.25 },
  { midi: 69, beat: 40.5, duration: 1.4, velocity: 0.22 },
  { midi: 67, beat: 42, duration: 2.6, velocity: 0.27 },
  { midi: 71, beat: 45, duration: 1.4, velocity: 0.21 },
  { midi: 74, beat: 46.5, duration: 1.3, velocity: 0.23 },
];

class RoscaAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private isPlaying = false;
  private volume = 0.65;
  private schedulerTimer: number | null = null;
  private loopStartBeat = 0;
  private nextBeat = 0;
  private baseTime = 0;
  private noiseBuffer: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.55;

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.85;

      // Subtle warm delay/reverb send for candlelit room ambiance
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.29;
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.value = 0.28;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 2600;

      const delayOut = this.ctx.createGain();
      delayOut.gain.value = 0.24;

      this.musicGain.connect(this.masterGain);
      this.musicGain.connect(this.delayNode);
      this.sfxGain.connect(this.masterGain);
      this.sfxGain.connect(this.delayNode);

      this.delayNode.connect(delayFilter);
      delayFilter.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      delayFilter.connect(delayOut);
      delayOut.connect(this.masterGain);

      this.masterGain.connect(this.ctx.destination);

      // Build reusable soft noise buffer for sleigh bells, shakers, and bread crunch
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.5);
      this.noiseBuffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
    }
  }

  public toggleMusic(): boolean {
    if (this.isPlaying) {
      this.stopMusic();
      return false;
    } else {
      this.startMusic();
      return true;
    }
  }

  public startMusic(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isPlaying) return;

    this.isPlaying = true;
    this.baseTime = ctx.currentTime + 0.08;
    this.loopStartBeat = 0;
    this.nextBeat = 0;

    if (this.musicGain) {
      this.musicGain.gain.cancelScheduledValues(ctx.currentTime);
      this.musicGain.gain.setValueAtTime(0.01, ctx.currentTime);
      this.musicGain.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 0.65);
    }

    const scheduleAheadSec = 0.45;
    const tick = () => {
      if (!this.isPlaying || !this.ctx) return;
      const now = this.ctx.currentTime;
      while (this.baseTime + this.nextBeat * BEAT_SEC < now + scheduleAheadSec) {
        const beatInLoop = this.nextBeat % LOOP_BEATS;
        const when = this.baseTime + this.nextBeat * BEAT_SEC;
        this.scheduleBeat(beatInLoop, when);
        this.nextBeat += 0.5;
      }
      this.schedulerTimer = window.setTimeout(tick, 90);
    };

    tick();
  }

  public stopMusic(): void {
    this.isPlaying = false;
    if (this.schedulerTimer !== null) {
      window.clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.ctx && this.musicGain) {
      this.musicGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.musicGain.gain.setTargetAtTime(0.001, this.ctx.currentTime, 0.12);
    }
  }

  private scheduleBeat(beat: number, when: number): void {
    // 1. Marimba / warm bass
    for (const note of BASS_LINE) {
      if (Math.abs(note.beat - beat) < 0.01) {
        this.playWarmBass(note.midi, when, note.duration * BEAT_SEC, note.velocity);
      }
    }

    // 2. Harp / nylon guitar waltz arpeggios
    const barIndex = Math.floor(beat / 3) % CHORD_BARS.length;
    const beatInBar = beat % 3;
    const chord = CHORD_BARS[barIndex];

    if (beatInBar === 0) {
      this.playPluck(chord[0], when, 1.5, 0.15);
      this.playPluck(chord[1], when + 0.05, 1.4, 0.11);
    } else if (beatInBar === 1) {
      this.playPluck(chord[2], when, 1.1, 0.12);
      this.playPluck(chord[3], when + 0.03, 1.0, 0.10);
      this.playSleighBell(when, 0.045);
    } else if (beatInBar === 2) {
      this.playPluck(chord[1], when, 0.9, 0.10);
      this.playPluck(chord[2], when + 0.04, 0.9, 0.10);
      this.playSleighBell(when, 0.032);
    }

    // 3. Celesta / music-box melody
    for (const note of MELODY_LINE) {
      if (Math.abs(note.beat - beat) < 0.01) {
        this.playCelesta(note.midi, when, note.duration * BEAT_SEC, note.velocity);
      }
    }

    // 4. Occasional sparkling high bell on bar 1, 5, 9, 13
    if (beat % 12 === 0) {
      this.playCelesta(91, when, 2.2, 0.07);
    }
  }

  private playWarmBass(midi: number, when: number, dur: number, vel: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(midiToFreq(midi), when);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, when);

    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(vel, when + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(when);
    osc.stop(when + dur + 0.05);
  }

  private playPluck(midi: number, when: number, dur: number, vel: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain) return;

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    const freq = midiToFreq(midi);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, when);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, when);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.25;

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, when);
    filter.frequency.exponentialRampToValueAtTime(520, when + dur * 0.8);

    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(vel, when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);

    osc.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(when);
    osc2.start(when);
    osc.stop(when + dur + 0.04);
    osc2.stop(when + dur + 0.04);
  }

  private playCelesta(midi: number, when: number, dur: number, vel: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain) return;

    const freq = midiToFreq(midi);
    const carrier = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const overGain = ctx.createGain();
    const gain = ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(freq, when);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 3, when);
    overGain.gain.setValueAtTime(0.14, when);
    overGain.gain.exponentialRampToValueAtTime(0.001, when + Math.min(dur, 0.35));

    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(vel, when + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);

    carrier.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(this.musicGain);

    carrier.start(when);
    overtone.start(when);
    carrier.stop(when + dur + 0.05);
    overtone.stop(when + dur + 0.05);
  }

  private playSleighBell(when: number, vel: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain || !this.noiseBuffer) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(6800, when);
    filter.Q.value = 3.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(vel, when + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.14);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    src.start(when);
    src.stop(when + 0.16);
  }

  // Soft ceramic/wood click when hovering over a slice
  public playHoverTick(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  // Crisp knife slice + warm bread crust crunch
  public playSliceCut(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    // Bread crust crunch (filtered noise sweep)
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1600, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + 0.22);
      filter.Q.value = 1.4;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      src.start(now);
      src.stop(now + 0.27);
    }

    // Metallic silver-knife shimmer
    const chime = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chime.type = 'triangle';
    chime.frequency.setValueAtTime(1960, now);
    chime.frequency.exponentialRampToValueAtTime(2637, now + 0.14);

    chimeGain.gain.setValueAtTime(0.001, now);
    chimeGain.gain.linearRampToValueAtTime(0.08, now + 0.01);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    chime.connect(chimeGain);
    chimeGain.connect(this.sfxGain);
    chime.start(now);
    chime.stop(now + 0.24);
  }

  // Magical ascending harp glissando + festive celebration chord when a Wiplash member appears!
  public playRevealFanfare(isTamales: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    // Ascending golden sparkle arpeggio (G major pentatonic -> bright major 9th)
    const arpeggio = isTamales
      ? [67, 71, 74, 78, 79, 83, 86] // joyful dramatic reveal
      : [67, 71, 74, 79, 81, 83, 91]; // airy lucky shimmer

    arpeggio.forEach((midi, idx) => {
      const start = now + 0.04 + idx * 0.055;
      const osc = ctx.createOscillator();
      const over = ctx.createOscillator();
      const overGain = ctx.createGain();
      const gain = ctx.createGain();

      const freq = midiToFreq(midi);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      over.type = 'sine';
      over.frequency.setValueAtTime(freq * 2, start);
      overGain.gain.value = 0.25;

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.95);

      osc.connect(gain);
      over.connect(overGain);
      overGain.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(start);
      over.start(start);
      osc.stop(start + 1.0);
      over.stop(start + 1.0);
    });

    // Warm festive bell chord
    if (isTamales) {
      const bellStart = now + 0.42;
      [67, 71, 74, 79].forEach((m) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(midiToFreq(m), bellStart);
        g.gain.setValueAtTime(0.001, bellStart);
        g.gain.linearRampToValueAtTime(0.09, bellStart + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, bellStart + 1.3);
        o.connect(g);
        g.connect(this.sfxGain!);
        o.start(bellStart);
        o.stop(bellStart + 1.35);
      });
    }

    // Sparkle sleigh bell tail
    this.playSleighBell(now + 0.12, 0.14);
    this.playSleighBell(now + 0.34, 0.12);
  }

  // Soft warm chime when baking a fresh rosca
  public playBakeNew(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const notes = [62, 67, 71, 74];
    notes.forEach((m, i) => {
      const t = now + i * 0.07;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(midiToFreq(m), t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
      o.connect(g);
      g.connect(this.sfxGain!);
      o.start(t);
      o.stop(t + 0.85);
    });
  }
}

export const roscaAudio = new RoscaAudioEngine();
