(function (global) {
  'use strict';

  const AudioSynth = {
    ctx: null,
    masterGain: null,
    muted: false,
    currentZone: 'menu',
    musicStep: 0,
    musicTimer: 0,

    init(muted) {
      this.muted = !!muted;
    },

    unlock() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.42;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    },

    setMuted(val) {
      this.muted = !!val;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.42, this.ctx.currentTime, 0.02);
      }
    },

    setZone(zone) {
      this.currentZone = zone || 'menu';
    },

    tickMusic(dt) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const stepDur = this.currentZone === 'ddos' ? 0.21 : this.currentZone === 'loss' ? 0.25 : 0.28;
      this.musicTimer += dt;
      if (this.musicTimer < stepDur) return;
      this.musicTimer -= stepDur;

      const patterns = {
        menu: [110, 164.8, 130.8, 196, 110, 164.8, 146.8, 196],
        http: [98, 146.8, 116.5, 146.8, 98, 130.8, 116.5, 174.6],
        https: [130.8, 196, 246.9, 196, 146.8, 220, 261.6, 220],
        dns: [110, 164.8, 146.8, 220, 130.8, 196, 164.8, 246.9],
        vpn: [110, 146.8, 185, 220, 110, 164.8, 196, 246.9],
        loss: [92.5, 138.6, 110, 164.8, 92.5, 138.6, 123.5, 185],
        ping: [87.3, 130.8, 155.6, 130.8, 87.3, 116.5, 146.8, 130.8],
        ddos: [110, 220, 130.8, 261.6, 146.8, 220, 164.8, 293.7]
      };
      const seq = patterns[this.currentZone] || patterns.menu;
      const note = seq[this.musicStep % seq.length];
      const isBass = this.musicStep % 2 === 0;
      this.musicStep++;

      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = isBass ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(isBass ? note : note * 2, t);
      filter.type = 'lowpass';
      filter.frequency.value = isBass ? 420 : 1200;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(isBass ? 0.06 : 0.025, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + stepDur * 0.88);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + stepDur);
    },

    tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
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
      gain.connect(this.masterGain);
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
