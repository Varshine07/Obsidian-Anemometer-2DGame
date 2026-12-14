(function (root) {
  'use strict';

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.windGain = null;
      this.muted = false;
      this.volume = 0.7;
      this.musicStarted = false;
      this.musicTimer = null;
      this.lastTickTime = 0;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();
        this.windGain = this.ctx.createGain();

        this.sfxGain.connect(this.masterGain);
        this.musicGain.connect(this.masterGain);
        this.windGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        this.sfxGain.gain.value = 0.85;
        this.musicGain.gain.value = 0.28;
        this.windGain.gain.value = 0.16;
        this.applyMasterVolume();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    applyMasterVolume() {
      if (!this.masterGain || !this.ctx) return;
      const target = this.muted ? 0 : this.volume;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.03);
    }

    setVolume(val) {
      this.volume = Math.max(0, Math.min(1, val));
      this.applyMasterVolume();
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
      this.applyMasterVolume();
    }

    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }

    playTone(freq, duration, type = 'sine', gainVal = 0.2, freqEnd = null, dest = null) {
      if (!this.ensureContext()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

      osc.connect(gain);
      gain.connect(dest || this.sfxGain);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playNoiseBurst(duration, filterFreq, q = 2, gainVal = 0.18, filterType = 'bandpass') {
      if (!this.ensureContext()) return;
      const now = this.ctx.currentTime;
      const bufferSize = Math.floor(this.ctx.sampleRate * duration);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterFreq, now);
      filter.Q.setValueAtTime(q, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      src.start(now);
      src.stop(now + duration + 0.02);
    }

    playClick() {
      this.playTone(540, 0.06, 'triangle', 0.14, 320);
    }

    playRotorTick() {
      const nowMs = performance.now();
      if (nowMs - this.lastTickTime < 42) return;
      this.lastTickTime = nowMs;
      this.playTone(260, 0.045, 'square', 0.07, 170);
      this.playNoiseBurst(0.03, 1800, 3, 0.05);
    }

    playConfirmLock() {
      this.playTone(180, 0.14, 'triangle', 0.22, 95);
      this.playTone(620, 0.22, 'sine', 0.15, 740);
    }

    playReposition() {
      this.playNoiseBurst(0.18, 950, 1.5, 0.16, 'bandpass');
      this.playTone(220, 0.16, 'sawtooth', 0.08, 340);
    }

    playTowerBalanced() {
      this.playTone(523.25, 0.24, 'sine', 0.16);
      setTimeout(() => this.playTone(659.25, 0.28, 'sine', 0.15), 75);
      setTimeout(() => this.playTone(783.99, 0.36, 'triangle', 0.12), 150);
    }

    playGlassCrack(heavy = false) {
      if (heavy) {
        this.playNoiseBurst(0.38, 2800, 1.2, 0.34, 'highpass');
        this.playTone(140, 0.32, 'sawtooth', 0.22, 55);
        this.playTone(1420, 0.18, 'triangle', 0.12, 620);
      } else {
        this.playNoiseBurst(0.12, 3200, 2.5, 0.14, 'highpass');
        this.playTone(980, 0.11, 'sine', 0.08, 640);
      }
    }

    playLevelComplete() {
      const notes = [392.0, 493.88, 587.33, 783.99];
      notes.forEach((freq, i) => {
        setTimeout(() => this.playTone(freq, 0.45, 'triangle', 0.18), i * 110);
      });
    }

    playGameOver() {
      const notes = [246.94, 220.0, 174.61, 130.81];
      notes.forEach((freq, i) => {
        setTimeout(() => this.playTone(freq, 0.42, 'sawtooth', 0.13, freq * 0.92), i * 140);
      });
    }

    playFinalVictory() {
      const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
      chord.forEach((freq, i) => {
        setTimeout(() => this.playTone(freq, 0.75, 'triangle', 0.16), i * 115);
      });
    }

    startAmbience() {
      if (this.musicStarted || !this.ensureContext()) return;
      this.musicStarted = true;

      // Continuous volcanic wind ambience (looped noise buffer -> slow LFO bandpass)
      const seconds = 3;
      const bufSize = this.ctx.sampleRate * seconds;
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const out = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        out[i] = (lastOut + 0.03 * white) / 1.03;
        lastOut = out[i];
        out[i] *= 2.5;
      }

      const windSrc = this.ctx.createBufferSource();
      windSrc.buffer = buf;
      windSrc.loop = true;

      this.windFilter = this.ctx.createBiquadFilter();
      this.windFilter.type = 'bandpass';
      this.windFilter.frequency.value = 380;
      this.windFilter.Q.value = 1.4;

      windSrc.connect(this.windFilter);
      this.windFilter.connect(this.windGain);
      windSrc.start();

      // Atmospheric steampunk quarry harmonic sequence
      const progression = [
        [146.83, 220.0, 293.66],
        [130.81, 196.0, 261.63],
        [116.54, 174.61, 233.08],
        [130.81, 196.0, 293.66]
      ];
      let step = 0;
      const schedulePad = () => {
        if (!this.ctx) return;
        const chord = progression[step % progression.length];
        step += 1;
        const now = this.ctx.currentTime;
        chord.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = idx === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(idx === 0 ? 0.08 : 0.045, now + 0.9);
          g.gain.exponentialRampToValueAtTime(0.001, now + 3.8);
          osc.connect(g);
          g.connect(this.musicGain);
          osc.start(now);
          osc.stop(now + 3.9);
        });
      };

      schedulePad();
      this.musicTimer = setInterval(schedulePad, 3900);
    }

    updateWindIntensity(avgSpeed) {
      if (!this.windFilter || !this.ctx) return;
      const clamped = Math.max(0, Math.min(100, avgSpeed || 0));
      const targetFreq = 260 + clamped * 4.2;
      this.windFilter.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.25);
    }
  }

  root.ObsidianGame = root.ObsidianGame || {};
  root.ObsidianGame.Audio = new AudioEngine();
}(window));
