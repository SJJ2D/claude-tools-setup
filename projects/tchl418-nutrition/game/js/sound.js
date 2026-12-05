/* مؤثرات صوتية لطيفة بـ WebAudio، تُنشأ بعد أول لمسة فقط. */
(function () {
  'use strict';
  var ctx = null;
  var muted = false;
  try { muted = localStorage.getItem('sahhoon.muted') === '1'; } catch (e) { muted = false; }

  function ac() {
    if (!ctx) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { ctx = new C(); } catch (e) { return null; }
    }
    if (ctx.state === 'suspended') { ctx.resume().catch(function () {}); }
    return ctx;
  }

  function tone(c, freq, start, dur, type, vol, slideTo) {
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, start);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol || 0.1, start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); g.connect(c.destination);
    o.start(start); o.stop(start + dur + 0.02);
  }

  function play(name) {
    if (muted) return;
    var c = ac();
    if (!c) return;
    var t = c.currentTime + 0.01;
    switch (name) {
      case 'pop': tone(c, 520, t, 0.09, 'triangle', 0.07, 780); break;
      case 'plop': tone(c, 880, t, 0.07, 'sine', 0.08, 420); break;
      case 'good': tone(c, 523, t, 0.14, 'triangle', 0.09); tone(c, 784, t + 0.1, 0.22, 'triangle', 0.09); break;
      case 'oops': tone(c, 330, t, 0.16, 'sine', 0.06, 280); tone(c, 294, t + 0.13, 0.2, 'sine', 0.05, 250); break;
      case 'win': [523, 659, 784, 1047].forEach(function (f, i) { tone(c, f, t + i * 0.12, 0.3, 'triangle', 0.08); }); break;
      case 'tick': tone(c, 1200, t, 0.04, 'sine', 0.03); break;
      case 'alert': tone(c, 660, t, 0.16, 'sine', 0.07); tone(c, 880, t + 0.16, 0.2, 'sine', 0.07); break;
    }
  }

  window.SFX = {
    play: play,
    isMuted: function () { return muted; },
    setMuted: function (m) {
      muted = !!m;
      try { localStorage.setItem('sahhoon.muted', muted ? '1' : '0'); } catch (e) { /* التخزين غير متاح */ }
    }
  };
})();
