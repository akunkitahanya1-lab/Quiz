/* Web Audio API Synthesizer untuk Petualangan Negeri Ceria */
(function () {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.musicEnabled = true;
      this.volume = 0.6;
      this.bgmTimer = null;
      this.bgmStep = 0;
      this.currentMood = 'menu';
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    setVolume(v) {
      this.volume = Math.max(0, Math.min(1, Number(v)));
    }

    setMuted(m) {
      this.muted = Boolean(m);
      if (this.muted) {
        this.stopMusic();
      } else if (this.musicEnabled) {
        this.startMusic(this.currentMood);
      }
    }

    setMusicEnabled(enabled) {
      this.musicEnabled = Boolean(enabled);
      if (!this.musicEnabled) {
        this.stopMusic();
      } else if (!this.muted) {
        this.startMusic(this.currentMood);
      }
    }

    tone(freq, dur, type = 'square', gainVal = 0.12, slideTo = null, delay = 0) {
      if (this.muted || !this.ctx || this.volume <= 0) return;
      try {
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slideTo !== null) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
        }
        const peak = gainVal * this.volume;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.02);
      } catch (e) {}
    }

    playJump() {
      this.init();
      this.tone(240, 0.14, 'square', 0.08, 560);
    }

    playLand() {
      this.tone(110, 0.06, 'triangle', 0.09, 60);
    }

    playCoin() {
      this.init();
      this.tone(880, 0.07, 'square', 0.07);
      this.tone(1320, 0.13, 'square', 0.07, null, 0.06);
    }

    playStar() {
      this.init();
      [523, 659, 784, 1046].forEach((f, i) => {
        this.tone(f, 0.12, 'triangle', 0.11, null, i * 0.06);
      });
    }

    playInteract() {
      this.init();
      this.tone(440, 0.08, 'triangle', 0.1);
      this.tone(660, 0.1, 'triangle', 0.1, null, 0.06);
    }

    playClick() {
      this.init();
      this.tone(520, 0.05, 'triangle', 0.07, 620);
    }

    playCorrect() {
      this.init();
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this.tone(f, 0.16, 'triangle', 0.13, null, i * 0.08);
      });
    }

    playIncorrect() {
      this.init();
      this.tone(300, 0.18, 'sawtooth', 0.08, 220);
      this.tone(240, 0.25, 'sawtooth', 0.08, 170, 0.16);
    }

    playDamage() {
      this.init();
      this.tone(220, 0.18, 'sawtooth', 0.11, 90);
    }

    playStomp() {
      this.init();
      this.tone(340, 0.09, 'square', 0.1, 160);
      this.tone(520, 0.08, 'triangle', 0.08, 700, 0.05);
    }

    playDoorOpen() {
      this.init();
      [262, 330, 392, 523, 659].forEach((f, i) => {
        this.tone(f, 0.18, 'triangle', 0.1, null, i * 0.09);
      });
    }

    playRescue() {
      this.init();
      [523, 587, 659, 784, 988, 1046].forEach((f, i) => {
        this.tone(f, 0.15, 'triangle', 0.12, null, i * 0.07);
      });
    }

    playBossAppear() {
      this.init();
      [165, 146, 130, 110].forEach((f, i) => {
        this.tone(f, 0.24, 'sawtooth', 0.1, f * 0.9, i * 0.14);
      });
    }

    playBossHit() {
      this.init();
      this.tone(420, 0.1, 'square', 0.12, 160);
      this.tone(680, 0.12, 'triangle', 0.1, 880, 0.06);
    }

    playBossDefeat() {
      this.init();
      [262, 330, 392, 330, 392, 523, 659, 784, 1046].forEach((f, i) => {
        this.tone(f, 0.2, 'triangle', 0.13, null, i * 0.085);
      });
    }

    playVictory() {
      this.init();
      const notes = [523, 523, 523, 659, 784, 659, 784, 1046];
      const delays = [0, 0.12, 0.24, 0.36, 0.52, 0.68, 0.8, 0.96];
      notes.forEach((f, i) => {
        this.tone(f, 0.22, 'triangle', 0.13, null, delays[i]);
      });
    }

    startMusic(mood = 'menu') {
      this.currentMood = mood;
      this.stopMusic();
      if (this.muted || !this.musicEnabled) return;
      const melodies = {
        menu: [523, 0, 659, 0, 784, 659, 587, 0, 523, 0, 440, 0, 392, 440, 523, 0],
        play: [392, 440, 523, 0, 587, 523, 440, 0, 392, 523, 659, 0, 587, 440, 392, 0],
        boss: [220, 220, 262, 220, 294, 262, 220, 196, 175, 196, 220, 262, 294, 330, 262, 0]
      };
      const seq = melodies[mood] || melodies.play;
      const tempo = mood === 'boss' ? 210 : 270;
      this.bgmTimer = setInterval(() => {
        if (this.muted || !this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
        const note = seq[this.bgmStep % seq.length];
        if (note > 0) {
          this.tone(note, 0.17, mood === 'boss' ? 'square' : 'triangle', mood === 'boss' ? 0.032 : 0.038);
          if (this.bgmStep % 4 === 0) {
            this.tone(note / 2, 0.24, 'sine', 0.03);
          }
        }
        this.bgmStep++;
      }, tempo);
    }

    stopMusic() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }
  }

  window.NegeriAudio = new SoundEngine();
})();

