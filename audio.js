/**
 * SaklinCodes Gifts — Procedural Christmas Audio Engine
 * Warm synthesized music box / celesta melody, soft winter wind,
 * magical tree-lighting chime, sleigh bells & distant firework pops.
 * Also supports optional custom MP3 override via config.musicUrl.
 */

(function () {
  "use strict";

  // Note frequency helper
  var NOTE = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77,
    C6: 1046.5, D6: 1174.66, E6: 1318.51, G3: 196.0, C3: 130.81, F3: 174.61, A3: 220.0,
    Bb4: 466.16, Bb3: 233.08,
  };

  // Gentle music-box arrangement inspired by "We Wish You a Merry Christmas"
  var MELODY = [
    [NOTE.D5, 0.5], [NOTE.G5, 0.5], [NOTE.G5, 0.25], [NOTE.A5, 0.25], [NOTE.G5, 0.25], [NOTE.F5, 0.25],
    [NOTE.E5, 0.5], [NOTE.E5, 0.5], [NOTE.E5, 0.5],
    [NOTE.A5, 0.5], [NOTE.A5, 0.25], [NOTE.B5, 0.25], [NOTE.A5, 0.25], [NOTE.G5, 0.25],
    [NOTE.F5, 0.5], [NOTE.D5, 0.5], [NOTE.D5, 0.5],
    [NOTE.B5, 0.5], [NOTE.B5, 0.25], [NOTE.C6, 0.25], [NOTE.B5, 0.25], [NOTE.A5, 0.25],
    [NOTE.G5, 0.5], [NOTE.E5, 0.5], [NOTE.D5, 0.25], [NOTE.D5, 0.25],
    [NOTE.E5, 0.5], [NOTE.A5, 0.5], [NOTE.F5, 0.5],
    [NOTE.G5, 1.25],
    // Gentle Silent-Night coda
    [NOTE.D5, 0.75], [NOTE.E5, 0.25], [NOTE.D5, 0.5], [NOTE.B4, 1.0],
    [NOTE.D5, 0.75], [NOTE.E5, 0.25], [NOTE.D5, 0.5], [NOTE.B4, 1.0],
    [NOTE.A5, 0.75], [NOTE.A5, 0.5], [NOTE.F5, 1.0],
    [NOTE.G5, 0.75], [NOTE.G5, 0.5], [NOTE.D5, 1.25],
  ];

  var ChristmasAudio = {
    ctx: null,
    masterGain: null,
    recordDest: null,
    windSource: null,
    melodyTimer: null,
    noteIdx: 0,
    muted: false,
    unlocked: false,
    playingMelody: false,
    customAudioEl: null,
    useCustomMusic: false,

    init: function (config) {
      this.config = config || {};
      this.useCustomMusic = Boolean(this.config.musicUrl);
    },

    unlock: function () {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(function () {});
        }
        return;
      }

      try {
        var AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;

        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0.0 : 0.72;
        this.masterGain.connect(this.ctx.destination);

        // Optional recording destination for MediaRecorder video capture
        if (typeof this.ctx.createMediaStreamDestination === "function") {
          this.recordDest = this.ctx.createMediaStreamDestination();
          this.masterGain.connect(this.recordDest);
        }

        this.unlocked = true;
        this.startWinterWind();

        if (this.useCustomMusic) {
          this.startCustomMusic(this.config.musicUrl);
        } else {
          this.startMelodyLoop();
        }
      } catch (e) {
        // Silent fail on restricted WebViews
      }
    },

    startCustomMusic: function (url) {
      try {
        var el = new Audio(url);
        el.loop = true;
        el.crossOrigin = "anonymous";
        el.volume = this.muted ? 0 : 0.65;
        this.customAudioEl = el;
        var self = this;
        var p = el.play();
        if (p && typeof p.catch === "function") {
          p.catch(function () {
            // Graceful fallback to synthesized music box if custom MP3 is blocked
            self.useCustomMusic = false;
            self.startMelodyLoop();
          });
        }
      } catch (e) {
        this.useCustomMusic = false;
        this.startMelodyLoop();
      }
    },

    startWinterWind: function () {
      if (!this.ctx || !this.masterGain) return;
      var sr = this.ctx.sampleRate;
      var len = sr * 3;
      var buffer = this.ctx.createBuffer(1, len, sr);
      var data = buffer.getChannelData(0);
      var last = 0;
      for (var i = 0; i < len; i++) {
        var white = Math.random() * 2 - 1;
        // Soft pink-ish filtered breeze
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 1.8;
      }

      var src = this.ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      var filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 340;
      filter.Q.value = 0.7;

      var gain = this.ctx.createGain();
      gain.gain.value = 0.09;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start();
      this.windSource = src;
    },

    playMusicBoxNote: function (freq, durationSec, volume) {
      if (!this.ctx || !this.masterGain || this.muted) return;
      var now = this.ctx.currentTime;
      var vol = volume || 0.095;

      // Fundamental warm sine
      var osc1 = this.ctx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);

      // Celesta shimmer overtone
      var osc2 = this.ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, now);

      var g1 = this.ctx.createGain();
      g1.gain.setValueAtTime(0.0001, now);
      g1.gain.linearRampToValueAtTime(vol, now + 0.018);
      g1.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.85, durationSec * 1.9));

      var g2 = this.ctx.createGain();
      g2.gain.setValueAtTime(0.0001, now);
      g2.gain.linearRampToValueAtTime(vol * 0.22, now + 0.012);
      g2.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.45, durationSec * 0.9));

      osc1.connect(g1);
      osc2.connect(g2);
      g1.connect(this.masterGain);
      g2.connect(this.masterGain);

      osc1.start(now);
      osc2.start(now);
      var stopAt = now + Math.max(0.95, durationSec * 2.0);
      osc1.stop(stopAt);
      osc2.stop(stopAt);
    },

    playWarmChord: function (freqs, dur) {
      if (!this.ctx || !this.masterGain || this.muted) return;
      var now = this.ctx.currentTime;
      for (var i = 0; i < freqs.length; i++) {
        var osc = this.ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freqs[i], now);
        var g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.028, now + 0.65);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + dur + 0.1);
      }
    },

    startMelodyLoop: function () {
      if (this.playingMelody) return;
      this.playingMelody = true;
      var self = this;

      function scheduleNext() {
        if (!self.playingMelody) return;
        var entry = MELODY[self.noteIdx % MELODY.length];
        var freq = entry[0];
        var beats = entry[1];
        var beatSec = 0.72;
        var dur = beats * beatSec;

        self.playMusicBoxNote(freq, dur, 0.088);

        // Warm harmonic pad every 6 notes
        if (self.noteIdx % 6 === 0) {
          var chords = [
            [NOTE.G3, NOTE.B4 / 2, NOTE.D4],
            [NOTE.C3 * 2, NOTE.E4, NOTE.G4],
            [NOTE.D4, NOTE.F4, NOTE.A4],
            [NOTE.G3, NOTE.D4, NOTE.G4],
          ];
          self.playWarmChord(chords[Math.floor(self.noteIdx / 6) % chords.length], 3.8);
        }

        self.noteIdx++;
        self.melodyTimer = setTimeout(scheduleNext, dur * 1000);
      }

      scheduleNext();
    },

    // Magical rising sparkle sweep when Christmas Tree lights ignite
    playTreeChime: function () {
      if (!this.ctx || this.muted) return;
      var arp = [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.B5, NOTE.C6, NOTE.D6, NOTE.E6];
      var self = this;
      arp.forEach(function (f, i) {
        setTimeout(function () {
          self.playMusicBoxNote(f, 0.9, 0.075);
        }, i * 165);
      });
    },

    // Radiant North Star bloom chord
    playStarFlourish: function () {
      if (!this.ctx || this.muted) return;
      this.playWarmChord([NOTE.G4, NOTE.B4, NOTE.D5, NOTE.G5], 3.4);
      this.playMusicBoxNote(NOTE.G5, 1.8, 0.11);
      var self = this;
      setTimeout(function () {
        self.playMusicBoxNote(NOTE.D6, 2.0, 0.085);
      }, 180);
    },

    // Crisp metallic sleigh-bell jingle for Santa flyover
    playSleighBells: function () {
      if (!this.ctx || !this.masterGain || this.muted) return;
      var self = this;
      var count = 14;
      for (var i = 0; i < count; i++) {
        (function (idx) {
          setTimeout(function () {
            if (!self.ctx || self.muted) return;
            var now = self.ctx.currentTime;
            var bellFreqs = [2637, 3136, 3520, 4186];
            for (var j = 0; j < 2; j++) {
              var osc = self.ctx.createOscillator();
              osc.type = "sine";
              osc.frequency.setValueAtTime(
                bellFreqs[(idx + j) % bellFreqs.length] + (Math.random() - 0.5) * 90,
                now
              );
              var g = self.ctx.createGain();
              var env = Math.sin((idx / count) * Math.PI) * 0.032;
              g.gain.setValueAtTime(0.0001, now);
              g.gain.linearRampToValueAtTime(Math.max(0.008, env), now + 0.008);
              g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
              osc.connect(g);
              g.connect(self.masterGain);
              osc.start(now);
              osc.stop(now + 0.26);
            }
          }, idx * 240);
        })(i);
      }
    },

    setMuted: function (flag) {
      this.muted = Boolean(flag);
      if (this.masterGain && this.ctx) {
        var target = this.muted ? 0.0 : 0.72;
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.linearRampToValueAtTime(target, this.ctx.currentTime + 0.2);
      }
      if (this.customAudioEl) {
        this.customAudioEl.volume = this.muted ? 0.0 : 0.65;
      }
    },

    toggleMute: function () {
      this.setMuted(!this.muted);
      return this.muted;
    },

    getAudioTrack: function () {
      if (this.recordDest && this.recordDest.stream) {
        var tracks = this.recordDest.stream.getAudioTracks();
        if (tracks && tracks.length) return tracks[0];
      }
      return null;
    },

    resetMelody: function () {
      this.noteIdx = 0;
    },
  };

  window.ChristmasAudio = ChristmasAudio;
})();
