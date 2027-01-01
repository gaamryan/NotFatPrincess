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
  private profanityEnabled = true;

  public setProfanityEnabled(val: boolean): void {
    this.profanityEnabled = val;
  }
  private musicStep = 0;
  private musicTimer: number | null = null;
  private intense = false;
  private transpose = 1.0;
  private lastSfxTime: Record<string, number> = {};
  private sampleBuffers = new Map<string, AudioBuffer>();
  private samplesLoaded = false;
  private battleMusicEl: HTMLAudioElement | null = null;

  private preloadSamples(): void {
    if (this.samplesLoaded || !this.ctx) return;
    this.samplesLoaded = true;
    const files: Record<string, string> = {
      sword: '/audio/sfx/sword-slash.mp3',
      chop: '/audio/sfx/wood-chop.mp3',
      mine: '/audio/sfx/ore-mine.mp3',
      catapult: '/audio/sfx/catapult-launch.mp3',
      dash: '/audio/sfx/dash-whoosh.mp3',
      cake: '/audio/sfx/cake-chomp.mp3',
      boing: '/audio/sfx/spring-boing.mp3',
      fanfare: '/audio/sfx/fanfare-win.mp3',
      scream1: '/audio/sfx/scream-1.mp3',
      screamFall: '/audio/sfx/scream-fall.mp3',
      cheer: '/audio/sfx/crowd-cheer.mp3',
      yell: '/audio/sfx/battle-yell.mp3',
      angry: '/audio/sfx/angry-shout.mp3',
      gasp: '/audio/sfx/princess-gasp.mp3',
      // 12 Real Spoken Death Voice Lines!
      vDie0: '/audio/voices/die-ohshit.mp3',
      vDie1: '/audio/voices/die-godhelp.mp3',
      vDie2: '/audio/voices/die-wtf.mp3',
      vDie3: '/audio/voices/die-spleen.mp3',
      vDie4: '/audio/voices/die-food.mp3',
      vDie5: '/audio/voices/die-uber.mp3',
      vDie6: '/audio/voices/die-movie.mp3',
      vDie7: '/audio/voices/die-history.mp3',
      vDie8: '/audio/voices/die-momcake.mp3',
      vDie9: '/audio/voices/die-lag.mp3',
      vDie10: '/audio/voices/die-scone.mp3',
      vDie11: '/audio/voices/die-save.mp3',
      // 6 Real Spoken Battle Yells!
      vYell0: '/audio/voices/yell-charge.mp3',
      vYell1: '/audio/voices/yell-bonk.mp3',
      vYell2: '/audio/voices/yell-way.mp3',
      vYell3: '/audio/voices/yell-turn.mp3',
      vYell4: '/audio/voices/yell-hammer.mp3',
      vYell5: '/audio/voices/yell-frosting.mp3',
      // 3 Real Spoken Thank-You Lines!
      vThanks0: '/audio/voices/thanks-hat.mp3',
      vThanks1: '/audio/voices/thanks-bacon.mp3',
      vThanks2: '/audio/voices/thanks-cake.mp3',
      // 2 Real Spoken Princess Lines!
      vPrinHelp: '/audio/voices/princess-help.mp3',
      vPrinCake: '/audio/voices/princess-cake.mp3',
    };
    const ctx = this.ctx;
    for (const [k, url] of Object.entries(files)) {
      fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((buf) => (buf ? ctx.decodeAudioData(buf) : null))
        .then((decoded) => {
          if (decoded) this.sampleBuffers.set(k, decoded);
        })
        .catch(() => { /* graceful fallback to procedural tone */ });
    }
  }

  private playSample(key: string, volume = 0.45, playbackRate = 1.0, maxDurationSec?: number): boolean {
    if (!this.ctx || !this.sfxGain || this.muted || this.ctx.state !== 'running') return false;
    const buf = this.sampleBuffers.get(key);
    if (!buf) return false;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = playbackRate;
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    src.connect(gain).connect(this.sfxGain);
    src.start(0, 0, maxDurationSec ? Math.min(maxDurationSec, buf.duration) : buf.duration);
    return true;
  }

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
    this.preloadSamples();
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.88, this.ctx.currentTime, 0.04);
    }
    if (this.battleMusicEl) {
      this.battleMusicEl.muted = mute;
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
    if (this.battleMusicEl) this.battleMusicEl.volume = Math.max(0, Math.min(1, master * music * 0.55));
  }

  public startMusic(): void {
    if (this.musicPlaying) return;
    this.unlock();
    this.musicPlaying = true;
    // Play Higgsfield ElevenLabs medieval battle soundtrack loop (falls back cleanly to procedural loop!)
    if (!this.battleMusicEl) {
      const el = new Audio('/audio/music/battle-theme.mp3');
      el.loop = true;
      el.volume = 0.18;
      el.muted = this.muted;
      this.battleMusicEl = el;
    }
    this.battleMusicEl.play().catch(() => {
      // Fallback procedural music tick if autoplay blocked or asset missing
      const tick = () => {
        if (!this.musicPlaying) return;
        if (this.ctx && this.ctx.state === 'running' && this.musicGain && !this.muted) {
          this.playMusicBeat(this.musicStep++);
        }
        const bpmMs = this.intense ? 175 : 210;
        this.musicTimer = window.setTimeout(tick, bpmMs);
      };
      tick();
    });
  }

  public stopMusic(): void {
    this.musicPlaying = false;
    if (this.battleMusicEl) {
      this.battleMusicEl.pause();
    }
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
    if (this.canPlay('swing', 90)) {
      this.playSample('sword', heavy ? 0.52 : 0.36, heavy ? 0.88 : 1.08 + Math.random() * 0.14, 0.45);
    }
    this.playTone(heavy ? 280 : 420, heavy ? 85 : 130, heavy ? 0.2 : 0.12, 'sawtooth', heavy ? 0.16 : 0.09, 'swing_t');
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
    if (!this.canPlay('bow', 110)) return;
    this.playTone(power ? 640 : 500, power ? 150 : 185, 0.14, 'triangle', power ? 0.3 : 0.22);
    this.playTone(190, 95, 0.08, 'sine', 0.16);
  }

  public arrowThunk(kind: 'body' | 'wood' = 'body'): void {
    if (!this.canPlay(`thunk_${kind}`, 95)) return;
    if (kind === 'wood') {
      this.playTone(320, 110, 0.08, 'square', 0.2);
      this.playTone(180, 70, 0.06, 'triangle', 0.18);
    } else {
      this.playTone(260, 78, 0.09, 'triangle', 0.24);
      this.playTone(420, 150, 0.05, 'sine', 0.14);
    }
  }

  public fireball(): void {
    if (!this.canPlay('fire', 140)) return;
    this.playTone(380, 68, 0.32, 'sawtooth', 0.28);
    this.playTone(140, 48, 0.36, 'square', 0.14);
  }

  public iceCast(): void {
    if (!this.canPlay('ice', 140)) return;
    this.playTone(1320, 660, 0.22, 'sine', 0.24);
    this.playTone(1980, 2640, 0.16, 'triangle', 0.16);
    setTimeout(() => this.playTone(2480, 1480, 0.14, 'sine', 0.12), 55);
  }

  public mountSound(kind: string, mounting = true): void {
    if (!this.canPlay('mount', 180)) return;
    if (kind === 'boar') {
      // Piggy oink / snort!
      this.playTone(mounting ? 210 : 165, mounting ? 340 : 120, 0.12, 'sawtooth', 0.24);
      setTimeout(() => this.playTone(mounting ? 280 : 140, mounting ? 420 : 95, 0.14, 'sawtooth', 0.2), 95);
    } else if (kind === 'pony') {
      // Playful whinny!
      this.playTone(mounting ? 620 : 520, mounting ? 980 : 380, 0.16, 'triangle', 0.22);
      setTimeout(() => this.playTone(880, 560, 0.18, 'triangle', 0.18), 110);
    } else if (kind === 'llama') {
      // Goofy llama bleat!
      this.playTone(mounting ? 440 : 380, mounting ? 540 : 280, 0.18, 'square', 0.14);
    } else {
      // Mecha/cart chirp-whir!
      this.playTone(mounting ? 320 : 580, mounting ? 780 : 240, 0.18, 'triangle', 0.2);
    }
  }

  public thankYouVoice(): void {
    if (!this.canPlay('thanks_v', 2200)) return;
    const idx = Math.floor(Math.random() * 3);
    this.playSample(`vThanks${idx}`, 0.88, 0.98 + Math.random() * 0.08, 2.2);
  }

  public princessVoice(mood: 'help' | 'cake' | 'full' | 'throne'): void {
    if (!this.canPlay(`princess_${mood}`, 1800)) return;
    if (mood === 'throne') {
      if (this.playSample('cheer', 0.76, 1.02, 2.2)) return;
    } else if (mood === 'help') {
      if (this.playSample('vPrinHelp', 0.92, 1.0, 2.4)) return;
      this.playSample('gasp', 0.72, 1.08, 1.1);
    } else if (mood === 'cake') {
      if (this.playSample('vPrinCake', 0.92, 1.0, 2.4)) return;
      this.playSample('gasp', 0.7, 0.96, 1.1);
    }
    if (mood === 'help') {
      this.playTone(820, 1180, 0.14, 'sine', 0.22);
      setTimeout(() => this.playTone(960, 1340, 0.18, 'triangle', 0.2), 110);
      setTimeout(() => this.playTone(1040, 740, 0.2, 'sine', 0.18), 240);
    } else if (mood === 'cake') {
      this.playTone(740, 980, 0.12, 'sine', 0.22);
      setTimeout(() => this.playTone(880, 1160, 0.14, 'triangle', 0.2), 100);
    } else if (mood === 'full') {
      // Funny stuffed royal burp/sigh!
      this.playTone(620, 340, 0.18, 'triangle', 0.22);
      setTimeout(() => this.playTone(300, 160, 0.28, 'sawtooth', 0.14), 120);
    } else {
      // Happy throne giggle/fanfare!
      [784, 988, 1175, 1568].forEach((f, i) => {
        setTimeout(() => this.playTone(f, f * 1.04, 0.14, 'sine', 0.18), i * 65);
      });
    }
  }

  public boom(): void {
    this.playTone(150, 28, 0.42, 'sawtooth', 0.34, 'boom');
    this.playTone(90, 22, 0.36, 'square', 0.2);
  }

  public heal(): void {
    // Warm, pleasant shimmering electric heal hum (harmonic chord + gentle wobble!)
    if (!this.canPlay('heal', 140)) return;
    if (!this.ctx || !this.sfxGain || this.muted || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const dur = 0.42;
    const freqs = [330, 495, 660];
    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const g = this.ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.linearRampToValueAtTime(f * 1.06, t + dur);
      lfo.frequency.value = 18 + idx * 6;
      lfoGain.gain.value = 5;
      lfo.connect(lfoGain).connect(osc.frequency);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.28 : 0.14, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g).connect(this.sfxGain);
      osc.start(t);
      lfo.start(t);
      osc.stop(t + dur + 0.03);
      lfo.stop(t + dur + 0.03);
    });
  }

  public drain(): void {
    // Dark crackling electric drain hum (buzzy sawtooth + sub-hum + jitter LFO!)
    if (!this.canPlay('drain', 140)) return;
    if (!this.ctx || !this.sfxGain || this.muted || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const dur = 0.42;
    const freqs = [110, 165, 224];
    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const g = this.ctx.createGain();
      osc.type = idx === 0 ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.linearRampToValueAtTime(f * 0.86, t + dur);
      lfo.frequency.value = 28 + idx * 14;
      lfoGain.gain.value = 14;
      lfo.connect(lfoGain).connect(osc.frequency);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.32 : 0.15, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g).connect(this.sfxGain);
      osc.start(t);
      lfo.start(t);
      osc.stop(t + dur + 0.03);
      lfo.stop(t + dur + 0.03);
    });
  }

  public deathScream(pitch = 1.0, isLocalPlayer = false): void {
    // Spoken death lines ONLY for local human players (P1-P4); screams for anybody!
    if (isLocalPlayer) {
      if (this.canPlay('death_line', 450)) {
        // Indices 0 ('Oh shit!') and 2 ('What the fuck?!') skipped when profanity is OFF!
        const pool = this.profanityEnabled
          ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
          : [1, 3, 4, 5, 6, 7, 8, 9, 10, 11];
        const idx = pool[Math.floor(Math.random() * pool.length)];
        if (this.playSample(`vDie${idx}`, 0.94, 0.97 + Math.random() * 0.08, 2.8)) return;
      }
    }
    if (!this.canPlay('death_scream', 420)) return;
    const key = Math.random() < 0.68 ? 'scream1' : 'screamFall';
    const played = this.playSample(key, 0.72, 0.92 + (pitch - 1) * 0.35 + Math.random() * 0.14, 1.35);
    if (played) return;
    // Fallback synth scream if sample still decoding
    if (!this.ctx || !this.sfxGain || this.muted || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const base = (520 + Math.random() * 240) * pitch;
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(base * 0.85, t);
    osc.frequency.exponentialRampToValueAtTime(base * 1.45, t + 0.08);
    osc.frequency.exponentialRampToValueAtTime(Math.max(110, base * 0.32), t + 0.36);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.38, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    osc.connect(g).connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.44);
  }

  public chopWood(): void {
    if (this.canPlay('chop', 120)) {
      this.playSample('chop', 0.48, 0.95 + Math.random() * 0.18, 0.55);
    }
    this.playTone(235, 88, 0.09, 'triangle', 0.16, 'chop_t');
  }

  public treeTimber(): void {
    this.playTone(540, 140, 0.36, 'triangle', 0.24, 'timber');
    setTimeout(() => this.playTone(110, 48, 0.18, 'square', 0.2), 260);
  }

  public mineOre(): void {
    if (this.canPlay('mine', 120)) {
      this.playSample('mine', 0.44, 1.0 + Math.random() * 0.2, 0.45);
    }
    this.playTone(1480, 980, 0.11, 'square', 0.12, 'mine_t');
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
    if (this.canPlay('nom', 180)) {
      this.playSample('cake', 0.55, 1.0 + Math.random() * 0.12, 0.8);
    }
    this.playTone(440, 660, 0.09, 'sine', 0.14, 'nom_t');
  }

  public upgradeFanfare(): void {
    this.playSample('cheer', 0.58, 1.04, 1.8);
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
    if (this.battleMusicEl) this.battleMusicEl.pause();
    const url = won ? '/audio/music/victory-fanfare.mp3' : '/audio/music/defeat-fanfare.mp3';
    if (!this.muted) {
      const a = new Audio(url);
      a.volume = 0.6;
      a.play().catch(() => { /* fallback below */ });
    }
    this.playSample('fanfare', won ? 0.35 : 0, 1.0, 2.0);
  }

  public hop(): void {
    if (this.canPlay('hop', 160)) {
      this.playSample('boing', 0.24, 1.05 + Math.random() * 0.16, 0.38);
    }
    this.playTone(280, 560, 0.1, 'sine', 0.1, 'hop_t');
  }

  public comboHit(combo: number): void {
    const semitones = Math.min(8, combo - 1);
    const freq = 440 * Math.pow(2, semitones / 12);
    this.playTone(freq, freq * 1.15, 0.11, 'triangle', 0.2, 'combo');
  }

  public warcry(): void {
    if (this.canPlay('warcry_v', 700)) {
      const idx = Math.floor(Math.random() * 6);
      if (this.playSample(`vYell${idx}`, 0.9, 0.98 + Math.random() * 0.08, 1.8)) return;
      this.playSample(Math.random() < 0.65 ? 'yell' : 'angry', 0.72, 0.95 + Math.random() * 0.16, 1.25);
    }
    this.playTone(220, 330, 0.28, 'sawtooth', 0.18, 'warcry');
  }

  public chickenCluck(): void {
    this.playTone(760, 1180, 0.08, 'square', 0.16, 'cluck');
    setTimeout(() => this.playTone(620, 940, 0.09, 'square', 0.14), 90);
    setTimeout(() => this.playTone(840, 520, 0.11, 'triangle', 0.14), 185);
  }

  public dashWhoosh(): void {
    if (this.canPlay('dash', 150)) {
      this.playSample('dash', 0.5, 1.05 + Math.random() * 0.14, 0.6);
    }
    this.playTone(320, 880, 0.16, 'triangle', 0.14, 'dash_t');
  }

  public chargeHum(ratio: number): void {
    if (!this.canPlay('charge_hum', 110)) return;
    const base = 210 + ratio * 520;
    this.playTone(base, base * 1.18, 0.11, ratio > 0.75 ? 'sawtooth' : 'triangle', 0.11 + ratio * 0.11);
  }

  public chargeReady(): void {
    if (!this.canPlay('charge_ready', 450)) return;
    this.playTone(880, 1320, 0.14, 'triangle', 0.24);
    setTimeout(() => this.playTone(1320, 1760, 0.18, 'sine', 0.2), 60);
  }

  public chargedRelease(): void {
    if (!this.canPlay('charge_rel', 160)) return;
    this.playTone(220, 65, 0.28, 'sawtooth', 0.3);
    this.playTone(640, 140, 0.22, 'triangle', 0.24);
    setTimeout(() => this.playTone(140, 48, 0.2, 'square', 0.22), 55);
  }

  public katanaSwing(): void {
    // Crisp high-pitched razor katana slice ("SHING!")
    if (!this.canPlay('katana', 95)) return;
    this.playTone(1650, 580, 0.14, 'sawtooth', 0.22);
    this.playTone(2400, 1100, 0.11, 'triangle', 0.18);
  }

  public shurikenThrow(): void {
    // Fast whistling Chinese throwing star zip!
    if (!this.canPlay('shuriken', 110)) return;
    this.playTone(1200, 2600, 0.08, 'sine', 0.18);
    setTimeout(() => this.playTone(1800, 920, 0.09, 'triangle', 0.16), 40);
  }

  public greatswordSwing(): void {
    // Deep, heavy two-handed longsword air whoosh!
    if (!this.canPlay('greatsword', 130)) return;
    this.playTone(165, 48, 0.28, 'sawtooth', 0.32);
    this.playTone(260, 72, 0.24, 'triangle', 0.24);
  }

  public greatswordHit(): void {
    // Heavy metallic clang + seismic thud on impact!
    if (!this.canPlay('gs_hit', 110)) return;
    this.playTone(140, 38, 0.24, 'square', 0.32);
    this.playTone(540, 180, 0.16, 'triangle', 0.22);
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
    if (this.canPlay('shout_v', 950)) {
      if (Math.random() < 0.75) {
        const idx = Math.floor(Math.random() * 6);
        if (this.playSample(`vYell${idx}`, 0.76, 0.96 + (pitch - 1) * 0.15, 1.6)) return;
      }
      this.playSample(Math.random() < 0.5 ? 'angry' : 'yell', 0.58, pitch, 0.85);
    }
    this.playTone(380 * pitch, 540 * pitch, 0.08, 'triangle', 0.1, 'shout');
  }

  public catapultFire(): void {
    if (this.canPlay('cata', 250)) {
      this.playSample('catapult', 0.62, 1.0, 1.3);
    }
    this.playTone(130, 390, 0.18, 'sawtooth', 0.18, 'cata_t');
  }
}
