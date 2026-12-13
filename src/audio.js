(function (global) {
  'use strict';

  // Classic 8-bit Adventure 32-step patterns (MIDI note numbers; 0 = rest)
  const ADVENTURE_TRACKS = {
    adventure: {
      stepDur: 0.138,
      lead: [
        69, 0, 72, 0, 76, 0, 74, 72,  71, 0, 72, 74, 76, 0, 69, 0,
        65, 0, 69, 0, 72, 0, 74, 0,   76, 0, 74, 72, 74, 0, 71, 0
      ],
      bass: [
        45, 57, 45, 57, 45, 57, 48, 52,  43, 55, 43, 55, 43, 55, 47, 50,
        41, 53, 41, 53, 41, 53, 43, 55,  48, 60, 48, 60, 43, 55, 47, 55
      ],
      arp: [
        0, 76, 0, 81, 0, 76, 0, 81,  0, 74, 0, 79, 0, 74, 0, 79,
        0, 72, 0, 77, 0, 72, 0, 77,  0, 76, 0, 79, 0, 74, 0, 79
      ]
    },
    quest: {
      stepDur: 0.132,
      lead: [
        64, 0, 67, 71, 74, 0, 72, 71,  69, 0, 71, 72, 74, 0, 76, 0,
        79, 0, 76, 74, 72, 0, 71, 69,  71, 0, 74, 72, 71, 0, 67, 0
      ],
      bass: [
        40, 52, 40, 52, 40, 52, 43, 47,  45, 57, 45, 57, 45, 57, 48, 52,
        48, 60, 48, 60, 45, 57, 45, 57,  43, 55, 43, 55, 47, 59, 43, 55
      ],
      arp: [
        0, 76, 0, 79, 0, 76, 0, 79,  0, 76, 0, 81, 0, 76, 0, 81,
        0, 79, 0, 84, 0, 76, 0, 81,  0, 74, 0, 79, 0, 74, 0, 79
      ]
    },
    boss: {
      stepDur: 0.118,
      lead: [
        69, 69, 72, 0, 76, 76, 77, 0,  76, 74, 72, 71, 72, 0, 69, 0,
        65, 65, 69, 0, 72, 74, 76, 0,  79, 77, 76, 74, 76, 0, 81, 0
      ],
      bass: [
        45, 45, 57, 45, 45, 57, 48, 52,  43, 43, 55, 43, 45, 57, 48, 52,
        41, 41, 53, 41, 43, 55, 48, 55,  45, 57, 43, 55, 40, 52, 47, 52
      ],
      arp: [
        0, 76, 0, 81, 0, 76, 0, 81,  0, 74, 0, 79, 0, 76, 0, 81,
        0, 72, 0, 77, 0, 74, 0, 79,  0, 76, 0, 81, 0, 79, 0, 83
      ]
    }
  };

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  const AudioSynth = {
    ctx: null,
    masterGain: null,
    sfxGain: null,
    musicGain: null,
    noiseBuf: null,
    muted: false,
    musicVolume: 0.45,
    currentZone: 'menu',
    musicStep: 0,
    musicTimer: 0,

    init(muted, musicVolume = 0.45) {
      this.muted = !!muted;
      this.musicVolume = typeof musicVolume === 'number' ? Math.max(0, Math.min(1, musicVolume)) : 0.45;
    },

    unlock() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 1;
        this.masterGain.connect(this.ctx.destination);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.46;
        this.sfxGain.connect(this.masterGain);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = this.musicVolume * 0.58;
        this.musicGain.connect(this.masterGain);

        // Precompute short noise buffer for crisp 8-bit hi-hats & snares
        const sr = this.ctx.sampleRate || 44100;
        const len = Math.floor(sr * 0.16);
        this.noiseBuf = this.ctx.createBuffer(1, len, sr);
        const ch = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    },

    setMuted(val) {
      this.muted = !!val;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, this.ctx.currentTime, 0.02);
      }
    },

    setMusicVolume(vol01) {
      this.musicVolume = Math.max(0, Math.min(1, Number(vol01) || 0));
      if (this.musicGain && this.ctx) {
        this.musicGain.gain.setTargetAtTime(this.musicVolume * 0.58, this.ctx.currentTime, 0.03);
      }
    },

    setZone(zone) {
      this.currentZone = zone || 'menu';
    },

    getTrack() {
      if (this.currentZone === 'ddos' || this.currentZone === 'loss' || this.currentZone === 'ping') {
        return ADVENTURE_TRACKS.boss;
      }
      if (this.currentZone === 'dns' || this.currentZone === 'vpn') {
        return ADVENTURE_TRACKS.quest;
      }
      return ADVENTURE_TRACKS.adventure;
    },

    playChipNote(midi, dur, type, vol, cutoffHz) {
      if (!midi || !this.ctx || !this.musicGain) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(midiToFreq(midi), t);
      filter.type = 'lowpass';
      filter.frequency.value = cutoffHz;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(t);
      osc.stop(t + dur + 0.015);
    },

    playChipDrum(kind) {
      if (!this.ctx || !this.musicGain) return;
      const t = this.ctx.currentTime;
      if (kind === 'kick') {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(155, t);
        osc.frequency.exponentialRampToValueAtTime(42, t + 0.07);
        g.gain.setValueAtTime(0.14, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
        osc.connect(g);
        g.connect(this.musicGain);
        osc.start(t);
        osc.stop(t + 0.085);
      } else if (this.noiseBuf) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = kind === 'snare' ? 2200 : 6200;
        const g = this.ctx.createGain();
        const dur = kind === 'snare' ? 0.055 : 0.025;
        g.gain.setValueAtTime(kind === 'snare' ? 0.055 : 0.022, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        src.connect(hp);
        hp.connect(g);
        g.connect(this.musicGain);
        src.start(t);
        src.stop(t + dur + 0.01);
      }
    },

    tickMusic(dt) {
      if (this.muted || this.musicVolume <= 0.005 || !this.ctx || this.ctx.state !== 'running') return;
      const track = this.getTrack();
      this.musicTimer += dt;
      if (this.musicTimer < track.stepDur) return;
      this.musicTimer -= track.stepDur;

      const idx = this.musicStep % track.lead.length;
      this.musicStep++;

      const lead = track.lead[idx];
      const bass = track.bass[idx];
      const arp = track.arp[idx];

      if (lead) this.playChipNote(lead, track.stepDur * 1.45, 'square', 0.068, 2500);
      if (bass) this.playChipNote(bass, track.stepDur * 0.92, 'triangle', 0.115, 760);
      if (arp) this.playChipNote(arp, track.stepDur * 0.72, 'square', 0.024, 3200);

      if (idx % 8 === 0) this.playChipDrum('kick');
      else if (idx % 8 === 4) this.playChipDrum('snare');
      else if (idx % 2 === 1) this.playChipDrum('hat');
    },

    tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running' || !this.sfxGain) return;
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(25, slideTo), t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    },

    playJump() { this.tone(240, 0.13, 'triangle', 0.22, 520); },
    playDash() { this.tone(480, 0.11, 'sawtooth', 0.14, 180); this.tone(720, 0.09, 'sine', 0.14, 980); },
    playPortal() { this.tone(330, 0.15, 'sine', 0.18, 880); this.tone(660, 0.16, 'triangle', 0.15, 1320, 0.05); },
    playLand() { this.tone(135, 0.06, 'sine', 0.12, 65); },
    playBit() { this.tone(784, 0.07, 'sine', 0.18, 1046); this.tone(1174, 0.11, 'triangle', 0.15, 1568, 0.045); },
    playLock() { this.tone(523, 0.08, 'triangle', 0.22, 659); this.tone(784, 0.16, 'sine', 0.22, 1046, 0.06); },
    playAlert() { this.tone(310, 0.12, 'sawtooth', 0.16, 175); this.tone(220, 0.18, 'sawtooth', 0.16, 130, 0.09); },
    playVpn(on) {
      this.tone(on ? 360 : 540, 0.12, 'sine', 0.2, on ? 720 : 270);
      if (on) this.tone(540, 0.12, 'triangle', 0.14, 820, 0.05);
    },
    playProto(isTcp) { this.tone(isTcp ? 440 : 587, 0.09, isTcp ? 'triangle' : 'sawtooth', 0.16, isTcp ? 540 : 880); },
    playCheckpoint() { this.tone(523, 0.07, 'sine', 0.16); this.tone(659, 0.12, 'sine', 0.18, null, 0.05); },
    playPacketPop() {
      this.tone(392, 0.09, 'triangle', 0.17, 196);
      this.tone(294, 0.13, 'sawtooth', 0.11, 196, 0.07);
      this.tone(220, 0.22, 'sawtooth', 0.11, 130, 0.17);
    },
    playStamp() { this.tone(150, 0.1, 'square', 0.24, 60); this.tone(660, 0.15, 'triangle', 0.2, 880, 0.04); },
    playWin() { [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => this.tone(f, 0.22, 'triangle', 0.2, null, idx * 0.075)); },
    playLose() { [320, 277, 233, 185].forEach((f, idx) => this.tone(f, 0.18, 'sawtooth', 0.13, f * 0.88, idx * 0.1)); },
    playSwitch() { this.tone(420, 0.07, 'sine', 0.16, 740); }
  };

  global.PacketAudio = AudioSynth;
})(window);
