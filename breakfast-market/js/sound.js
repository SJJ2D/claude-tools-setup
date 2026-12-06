/* أصوات ناعمة بـ WebAudio: لا تبدأ إلا بعد أول لمسة، ومع زر كتم */
(function () {
  'use strict';
  var ctx = null, master = null, muted = false;

  function unlock() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    } catch (e) { ctx = null; }
  }
  window.addEventListener('pointerdown', unlock, { capture: true });
  window.addEventListener('keydown', unlock, { capture: true });

  function tone(freq, start, dur, type, vol, slideTo) {
    var t0 = ctx.currentTime + start;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.18, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  var SOUNDS = {
    pick:    function () { tone(620, 0, 0.09, 'sine', 0.12, 880); },
    drop:    function () { tone(523, 0, 0.12, 'triangle', 0.16); tone(784, 0.08, 0.18, 'triangle', 0.16); },
    hint:    function () { tone(392, 0, 0.16, 'sine', 0.12, 330); tone(330, 0.12, 0.2, 'sine', 0.1); },
    coin:    function () { tone(988, 0, 0.07, 'triangle', 0.12); tone(1319, 0.06, 0.16, 'triangle', 0.12); },
    remove:  function () { tone(520, 0, 0.12, 'sine', 0.1, 360); },
    segment: function () { tone(660, 0, 0.1, 'triangle', 0.12); tone(990, 0.07, 0.14, 'triangle', 0.1); },
    success: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.11, 0.26, 'triangle', 0.15); }); },
    tap:     function () { tone(440, 0, 0.06, 'sine', 0.08); }
  };

  window.SOUQ_SOUND = {
    play: function (name) {
      if (muted || !ctx || !SOUNDS[name]) return;
      try { if (ctx.state === 'suspended') ctx.resume(); SOUNDS[name](); } catch (e) { /* صامت */ }
    },
    setMuted: function (m) { muted = !!m; },
    isMuted: function () { return muted; }
  };
})();
