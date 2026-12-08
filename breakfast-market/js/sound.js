/* أصوات السوق: مؤثرات مسجّلة (CC0) + موسيقى خلفية هادئة، تبدأ بعد أول لمسة، مع زر كتم وزر للموسيقى.
   إذا تعذّر تحميل الملفات (مثلًا فتح الصفحة من الجهاز مباشرة) نرجع إلى أصوات مولّدة بسيطة. */
(function () {
  'use strict';
  var ctx = null, master = null, muted = false, musicOn = true;
  var BUF = {}, loading = false;
  var FILES = ['pick', 'drop', 'coin', 'register', 'correct', 'success', 'hint', 'whoosh', 'sparkle', 'segment', 'tap', 'boing'];
  // كل حدث: ملف أو أكثر، بنبرة تتغير قليلًا كل مرة حتى لا يملّ الطفل [الملف، الارتفاع، السرعة، التأخير]
  var MAP = {
    pick:    [['pick', 1.0, 1.25]],
    drop:    [['drop', 1.0, 1.15], ['correct', 0.55, 1.0, 0.05]],
    hint:    [['boing', 0.6, 1.0]],
    coin:    [['coin', 0.9, 1.15], ['pick', 0.35, 1.5]],
    remove:  [['whoosh', 0.6, 0.85], ['pick', 0.4, 0.8]],
    segment: [['segment', 0.55, 1.0]],
    success: [['success', 0.9, 1.0], ['sparkle', 0.45, 1.0, 0.25]],
    tap:     [['tap', 0.8, 1.1]],
    whoosh:  [['whoosh', 0.5, 1.0]],
    register:[['register', 0.7, 1.0]],
    sparkle: [['sparkle', 0.5, 1.1]]
  };

  var music = null, fadeT = null, MUSIC_VOL = 0.22;
  function makeMusic() {
    if (music) return music;
    music = new Audio('audio/music.mp3');
    music.loop = true; music.preload = 'auto'; music.volume = 0;
    return music;
  }
  function fadeMusic(to, ms) {
    if (!music) return;
    clearInterval(fadeT);
    var from = music.volume, steps = Math.max(1, Math.round((ms || 600) / 40)), k = 0;
    fadeT = setInterval(function () {
      k++; music.volume = Math.max(0, Math.min(1, from + (to - from) * k / steps));
      if (k >= steps) { clearInterval(fadeT); if (to === 0) music.pause(); }
    }, 40);
  }
  function syncMusic() {
    if (!ctx) return; // ننتظر أول لمسة
    if (musicOn && !muted && !document.hidden) {
      makeMusic();
      var p = music.play(); if (p && p.catch) p.catch(function () {});
      fadeMusic(MUSIC_VOL, 900);
    } else if (music) fadeMusic(0, 400);
  }
  function duck() { // نخفض الموسيقى لحظة الاحتفال ثم نعيدها
    if (!music || music.paused) return;
    fadeMusic(0.04, 200);
    setTimeout(function () { if (musicOn && !muted) fadeMusic(MUSIC_VOL, 900); }, 2200);
  }

  function load() {
    if (loading || !ctx || !window.fetch) return;
    loading = true;
    FILES.forEach(function (n) {
      fetch('audio/' + n + '.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
        .then(function (ab) { return new Promise(function (res, rej) { ctx.decodeAudioData(ab, res, rej); }); })
        .then(function (b) { BUF[n] = b; }).catch(function () { /* نستعمل الصوت المولّد */ });
    });
  }

  function unlock() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.7; master.connect(ctx.destination);
      load();
      syncMusic();
    } catch (e) { ctx = null; }
  }
  window.addEventListener('pointerdown', unlock, { capture: true });
  window.addEventListener('keydown', unlock, { capture: true });
  document.addEventListener('visibilitychange', syncMusic);

  function buf(name, vol, rate, delay) {
    var b = BUF[name]; if (!b) return false;
    var s = ctx.createBufferSource(); s.buffer = b;
    s.playbackRate.value = (rate || 1) * (0.94 + Math.random() * 0.12);
    var g = ctx.createGain(); g.gain.value = vol == null ? 0.8 : vol;
    s.connect(g); g.connect(master);
    s.start(ctx.currentTime + (delay || 0));
    return true;
  }

  function tone(freq, start, dur, type, vol, slideTo) {
    var t0 = ctx.currentTime + start;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.18, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  var SYNTH = {
    pick:    function () { tone(620, 0, 0.09, 'sine', 0.12, 880); },
    drop:    function () { tone(523, 0, 0.12, 'triangle', 0.16); tone(784, 0.08, 0.18, 'triangle', 0.16); },
    hint:    function () { tone(392, 0, 0.16, 'sine', 0.12, 330); tone(330, 0.12, 0.2, 'sine', 0.1); },
    coin:    function () { tone(988, 0, 0.07, 'triangle', 0.12); tone(1319, 0.06, 0.16, 'triangle', 0.12); },
    remove:  function () { tone(520, 0, 0.12, 'sine', 0.1, 360); },
    segment: function () { tone(660, 0, 0.1, 'triangle', 0.12); tone(990, 0.07, 0.14, 'triangle', 0.1); },
    success: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.11, 0.26, 'triangle', 0.15); }); },
    tap:     function () { tone(440, 0, 0.06, 'sine', 0.08); },
    whoosh:  function () { tone(300, 0, 0.18, 'sine', 0.05, 900); },
    register:function () { tone(1319, 0, 0.1, 'triangle', 0.12); tone(1760, 0.09, 0.3, 'triangle', 0.12); },
    sparkle: function () { [1568, 2093, 2637].forEach(function (f, i) { tone(f, i * 0.07, 0.2, 'sine', 0.06); }); }
  };

  window.SOUQ_SOUND = {
    play: function (name) {
      if (muted || !ctx) return;
      try {
        if (ctx.state === 'suspended') ctx.resume();
        var list = MAP[name], ok = false;
        if (list) list.forEach(function (x) { if (buf(x[0], x[1], x[2], x[3])) ok = true; });
        if (!ok && SYNTH[name]) SYNTH[name]();
        if (name === 'success') duck();
      } catch (e) { /* صامت */ }
    },
    setMuted: function (m) { muted = !!m; syncMusic(); },
    isMuted: function () { return muted; },
    setMusic: function (on) { musicOn = !!on; syncMusic(); },
    isMusic: function () { return musicOn; }
  };
})();
