/**
 * Procedural Web Audio API sound effects & jaunty medieval-fantasy soundtrack!
 * Zero external audio files needed — instant snappy cartoony SFX + dynamic music loop.
 */

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private muted = false;
  private musicPlaying = false;
  private musicStep = 0;
  private musicTimer: number | null = null;
  private intense = false;
  private transpose = 1.0;
  private lastSfxTime: Record<string, number> = {};

  public unlock(): void {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.88;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.95;
      this.sfxGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.62;
      this.musicGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.88, this.ctx.currentTime, 0.04);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setIntense(val: boolean): void {
    this.intense = val;
  }

  public setTranspose(factor: number): void {
    this.transpose = factor;
  }

  public setVolumes(master: number, music: number, sfx: number): void {
    if (!this.ctx) return;
    if (this.masterGain && !this.muted) this.masterGain.gain.setTargetAtTime(master, this.ctx.currentTime, 0.04);
    if (this.musicGain) this.musicGain.gain.setTargetAtTime(music, this.ctx.currentTime, 0.04);
    if (this.sfxGain) this.sfxGain.gain.setTargetAtTime(sfx, this.ctx.currentTime, 0.04);
  }

  public startMusic(): void {
    if (this.musicPlaying) return;
    this.unlock();
    this.musicPlaying = true;
    const tick = () => {
      if (!this.musicPlaying) return;
      if (this.ctx && this.ctx.state === 'running' && this.musicGain && !this.muted) {
        this.playMusicBeat(this.musicStep++);
      }
      const bpmMs = this.intense ? 175 : 210;
      this.musicTimer = window.setTimeout(tick, bpmMs);
    };
    tick();
  }

  public stopMusic(): void {
    this.musicPlaying = false;
    if (this.musicTimer !== null) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playMusicBeat(step: number): void {
    if (!this.ctx || !this.musicGain) return;
    const t = this.ctx.currentTime;
    const s = step % 32;
    const tp = this.transpose;

    // 4-voice medieval castle-battle ensemble (Flute Lead + Harmony + Lute Bass + Frame Drum/Tambourine)
    const melodyA: Array<number | null> = [
      587.3, null, 659.3, 740.0, 880.0, null, 740.0, 659.3,
      587.3, 659.3, 740.0, null, 587.3, null, 440.0, null,
      659.3, null, 740.0, 880.0, 987.8, null, 880.0, 740.0,
      659.3, 587.3, 523.3, 587.3, 740.0, null, 587.3, null,
    ];
    const harmony: Array<number | null> = [
      440.0, null, 493.9, 587.3, 659.3, null, 587.3, 493.9,
      440.0, 493.9, 587.3, null, 440.0, null, 330.0, null,
      493.9, null, 587.3, 659.3, 740.0, null, 659.3, 587.3,
      493.9, 440.0, 392.0, 440.0, 587.3, null, 440.0, null,
    ];
    const bass: Array<number | null> = [
      146.8, null, 220.0, null, 220.0, null, 146.8, null,
      146.8, null, 220.0, null, 196.0, null, 220.0, null,
      164.8, null, 246.9, null, 246.9, null, 164.8, null,
      196.0, null, 220.0, null, 146.8, null, 220.0, null,
    ];

    const mFreq = melodyA[s];
    if (mFreq) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = this.intense ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(mFreq * tp, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
      osc.connect(gain).connect(this.musicGain);
      osc.start(t);
      osc.stop(t + 0.21);
    }

    const hFreq = harmony[s];
    if (hFreq && (this.intense || Math.floor(step / 32) % 2 === 1)) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(hFreq * tp, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain).connect(this.musicGain);
      osc.start(t);
      osc.stop(t + 0.2);
    }

    // Plucked lute chord arpeggio
    const bFreq = bass[s];
    if (bFreq) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(bFreq * tp, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.24, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain).connect(this.musicGain);
      osc.start(t);
      osc.stop(t + 0.25);
    }

    // Frame drum pulse & tambourine shake on off-beats
    if (s % 4 === 0 || (this.intense && s % 2 === 0)) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(s % 4 === 0 ? 118 : 175, t);
      osc.frequency.exponentialRampToValueAtTime(48, t + 0.085);
      gain.gain.setValueAtTime(s % 4 === 0 ? 0.25 : 0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
      osc.connect(gain).connect(this.musicGain);
      osc.start(t);
      osc.stop(t + 0.11);
    }
    if (s % 4 === 2) {
      this.playTone(3400, 1900, 0.045, 'square', 0.035);
    }
  }

  private canPlay(key: string, minGapMs = 65): boolean {
    if (!this.ctx || !this.sfxGain || this.muted || this.ctx.state !== 'running') return false;
    const now = performance.now();
    if (now - (this.lastSfxTime[key] ?? 0) < minGapMs) return false;
    this.lastSfxTime[key] = now;
    return true;
  }

  public playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.24,
    key?: string
  ): void {
    if (key && !this.canPlay(key)) return;
    if (!this.ctx || !this.sfxGain || this.muted || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + duration);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain).connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  public swordSwing(heavy = false): void {
    this.playTone(heavy ? 280 : 420, heavy ? 85 : 130, heavy ? 0.2 : 0.12, 'sawtooth', heavy ? 0.22 : 0.14, 'swing');
  }

  public hit(heavy = false): void {
    this.playTone(heavy ? 180 : 250, 52, heavy ? 0.16 : 0.1, 'square', heavy ? 0.26 : 0.18, 'hit');
    this.playTone(540, 190, 0.07, 'triangle', 0.12, 'hit_pop');
  }

  public shieldBlock(): void {
    this.playTone(980, 620, 0.14, 'triangle', 0.26, 'block');
    this.playTone(1480, 1180, 0.09, 'sine', 0.16);
  }

  public bowShoot(power = false): void {
    this.playTone(power ? 620 : 480, power ? 160 : 180, 0.13, 'triangle', power ? 0.26 : 0.18, 'bow');
  }

  public fireball(): void {
    this.playTone(340, 72, 0.26, 'sawtooth', 0.22, 'fire');
  }

  public iceCast(): void {
    this.playTone(1240, 680, 0.18, 'sine', 0.2, 'ice');
    this.playTone(1760, 2240, 0.12, 'triangle', 0.1);
  }

  public boom(): void {
    this.playTone(150, 28, 0.42, 'sawtooth', 0.34, 'boom');
    this.playTone(90, 22, 0.36, 'square', 0.2);
  }

  public heal(): void {
    this.playTone(523, 784, 0.18, 'sine', 0.16, 'heal');
    this.playTone(659, 1046, 0.22, 'sine', 0.12);
  }

  public drain(): void {
    this.playTone(340, 180, 0.16, 'sawtooth', 0.12, 'drain');
  }

  public chopWood(): void {
    this.playTone(235, 88, 0.09, 'triangle', 0.26, 'chop');
    setTimeout(() => this.playTone(170, 62, 0.08, 'square', 0.12), 45);
  }

  public treeTimber(): void {
    this.playTone(540, 140, 0.36, 'triangle', 0.24, 'timber');
    setTimeout(() => this.playTone(110, 48, 0.18, 'square', 0.2), 260);
  }

  public mineOre(): void {
    this.playTone(1480, 980, 0.11, 'square', 0.18, 'mine');
    setTimeout(() => this.playTone(2080, 1620, 0.09, 'sine', 0.14), 55);
  }

  public oreJackpot(): void {
    [1046.5, 1318.5, 1568.0, 2093.0].forEach((f, i) => {
      setTimeout(() => this.playTone(f, f * 1.04, 0.11, 'sine', 0.18), i * 48);
    });
  }

  public hatPop(): void {
    this.playTone(360, 960, 0.14, 'sine', 0.26, 'hat');
    setTimeout(() => this.playTone(620, 1280, 0.11, 'triangle', 0.18), 65);
  }

  public cakeNom(): void {
    this.playTone(440, 660, 0.09, 'sine', 0.22, 'nom');
    setTimeout(() => this.playTone(520, 790, 0.09, 'sine', 0.22), 95);
    setTimeout(() => this.playTone(640, 980, 0.14, 'triangle', 0.22), 190);
  }

  public upgradeFanfare(): void {
    [523.3, 659.3, 784.0, 1046.5].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, f * 1.03, 0.18, 'triangle', 0.22), idx * 75);
    });
  }

  public alarm(): void {
    this.playTone(660, 440, 0.22, 'sawtooth', 0.2, 'alarm');
    setTimeout(() => this.playTone(660, 440, 0.22, 'sawtooth', 0.18), 240);
  }

  public splatKO(): void {
    this.playTone(280, 65, 0.19, 'sawtooth', 0.22, 'ko');
    this.playTone(480, 140, 0.12, 'triangle', 0.16);
  }

  public victoryFanfare(won: boolean): void {
    const notes = won
      ? [523.3, 659.3, 784.0, 1046.5, 1318.5]
      : [392.0, 349.2, 311.1, 261.6];
    notes.forEach((f, i) => {
      setTimeout(() => this.playTone(f, f, 0.28, 'triangle', 0.26), i * 115);
    });
  }

  public hop(): void {
    this.playTone(280, 560, 0.1, 'sine', 0.15, 'hop');
  }

  public comboHit(combo: number): void {
    const semitones = Math.min(8, combo - 1);
    const freq = 440 * Math.pow(2, semitones / 12);
    this.playTone(freq, freq * 1.15, 0.11, 'triangle', 0.2, 'combo');
  }

  public warcry(): void {
    this.playTone(220, 330, 0.28, 'sawtooth', 0.26, 'warcry');
    setTimeout(() => this.playTone(330, 440, 0.26, 'sawtooth', 0.2), 90);
    setTimeout(() => this.playTone(165, 110, 0.24, 'square', 0.14), 160);
  }

  public chickenCluck(): void {
    this.playTone(760, 1180, 0.08, 'square', 0.16, 'cluck');
    setTimeout(() => this.playTone(620, 940, 0.09, 'square', 0.14), 90);
    setTimeout(() => this.playTone(840, 520, 0.11, 'triangle', 0.14), 185);
  }

  public dashWhoosh(): void {
    this.playTone(320, 880, 0.16, 'triangle', 0.22, 'dash');
  }

  public sanctuaryChime(): void {
    [523.3, 659.3, 784.0, 987.8, 1046.5].forEach((f, i) => {
      setTimeout(() => this.playTone(f, f * 1.02, 0.26, 'sine', 0.14), i * 55);
    });
  }

  public repairWave(): void {
    [440, 554.4, 659.3].forEach((f, i) => {
      setTimeout(() => this.playTone(f, f * 1.08, 0.14, 'triangle', 0.2), i * 65);
    });
  }

  public trapSnap(): void {
    this.playTone(900, 140, 0.14, 'square', 0.28, 'trap');
    this.playTone(320, 90, 0.22, 'sawtooth', 0.2);
  }

  public pickupPowerup(): void {
    [523.3, 659.3, 784.0, 1046.5, 1318.5].forEach((f, i) => {
      setTimeout(() => this.playTone(f, f * 1.06, 0.14, 'triangle', 0.2), i * 45);
    });
  }

  public summonHorn(): void {
    this.playTone(130.8, 130.8, 0.65, 'sawtooth', 0.28, 'horn');
    this.playTone(196.0, 196.0, 0.65, 'sawtooth', 0.22);
    setTimeout(() => this.playTone(261.6, 261.6, 0.5, 'triangle', 0.24), 220);
  }

  public ufoHum(): void {
    this.playTone(440, 880, 0.28, 'sine', 0.18, 'ufo');
    setTimeout(() => this.playTone(880, 330, 0.26, 'sine', 0.16), 180);
  }

  public playerShout(pitch = 1.0): void {
    this.playTone(380 * pitch, 540 * pitch, 0.08, 'triangle', 0.14, 'shout');
  }

  public catapultFire(): void {
    this.playTone(130, 390, 0.18, 'sawtooth', 0.25, 'cata');
    setTimeout(() => this.playTone(200, 65, 0.26, 'square', 0.2), 100);
  }
}
