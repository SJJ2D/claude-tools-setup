/* المؤثرات البصرية: خلفية سوق متحركة (سماء وشمس وغيوم وأعلام وأطعمة طائرة)،
   وانفجار نجوم عند الإجابة الصحيحة، وقطع نقود تطير إلى الصينية، وقصاصات ملونة عند الفوز.
   كل شيء يحترم تفضيل «تقليل الحركة» في الجهاز. */
(function () {
  'use strict';
  var A = window.SOUQ_ART;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COLORS = ['#F2A93B', '#D9483B', '#3FA35B', '#3BA7D9', '#8E7CC3', '#FFD84D', '#FF8FB1'];

  /* ---------- الخلفية الحية ---------- */
  function buildBg() {
    var bg = document.createElement('div');
    bg.id = 'liveBg'; bg.setAttribute('aria-hidden', 'true');
    var h = '<div class="bg-sky"></div>' +
      '<div class="bg-sun"><span class="bg-rays"></span><span class="bg-sun-core"><i></i><i></i><b></b></span></div>';
    for (var c = 0; c < 4; c++) h += '<span class="bg-cloud c' + c + '"></span>';
    // حبل أعلام السوق
    var flags = '';
    for (var f = 0; f < 22; f++) flags += '<i style="--c:' + COLORS[f % 5] + ';--d:' + (f % 4) * 0.25 + 's"></i>';
    h += '<div class="bg-bunting">' + flags + '</div>';
    // أطعمة تطفو ببطء على الأطراف
    var foods = ['tannour', 'bayda', 'tamr', 'khiyar', 'laban', 'maa', 'burtuqala', 'jibn', 'mawz', 'tamatim', 'shofan', 'bajilla'];
    var spots = [[3, 22], [92, 30], [6, 58], [94, 66], [12, 88], [86, 90], [48, 96], [70, 14], [26, 12], [60, 78], [36, 70], [80, 50]];
    foods.forEach(function (id, i) {
      var svg = A && A.FOODS && A.FOODS[id] ? A.food(id) : '';
      if (!svg) return;
      var s = spots[i];
      h += '<span class="bg-food" style="left:' + s[0] + '%;top:' + s[1] + '%;--t:' + (9 + (i % 5) * 2) + 's;--dl:-' + (i * 1.3) + 's;--r:' + (i % 2 ? 14 : -14) + 'deg">' + svg + '</span>';
    });
    for (var b = 0; b < 16; b++) {
      h += '<span class="bg-bubble" style="left:' + ((b * 61) % 100) + '%;--c:' + COLORS[b % COLORS.length] + ';--t:' + (12 + (b % 6) * 3) + 's;--dl:-' + (b * 2.1) + 's;--s:' + (0.5 + (b % 4) * 0.35) + 'rem"></span>';
    }
    bg.innerHTML = h;
    document.body.insertBefore(bg, document.body.firstChild);
  }

  /* ---------- طبقة الجسيمات ---------- */
  var cv, cx, parts = [], raf = 0, W = 0, H = 0, dpr = 1;
  function ensureCanvas() {
    if (cv) return;
    cv = document.createElement('canvas'); cv.id = 'fxCanvas'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv); cx = cv.getContext('2d'); size();
    window.addEventListener('resize', size);
  }
  function size() {
    if (!cv) return;
    dpr = Math.min(2, window.devicePixelRatio || 1); W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function loop() {
    cx.clearRect(0, 0, W, H);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life -= 1; p.vy += p.g; p.vx *= p.drag; p.vy *= p.drag; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      if (p.life <= 0 || p.y > H + 40) { parts.splice(i, 1); continue; }
      var a = Math.min(1, p.life / 25);
      cx.save(); cx.globalAlpha = a; cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.c;
      if (p.k === 'star') star(p.s);
      else if (p.k === 'dot') { cx.beginPath(); cx.arc(0, 0, p.s, 0, 6.283); cx.fill(); }
      else if (p.k === 'coin') coin(p.s);
      else { cx.scale(1, Math.cos(p.rot * 2)); cx.fillRect(-p.s, -p.s * 0.55, p.s * 2, p.s * 1.1); }
      cx.restore();
    }
    raf = parts.length ? requestAnimationFrame(loop) : 0;
  }
  function star(r) {
    cx.beginPath();
    for (var i = 0; i < 10; i++) { var rr = i % 2 ? r * 0.45 : r, a = i * Math.PI / 5 - Math.PI / 2; cx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    cx.closePath(); cx.fill();
  }
  function coin(r) {
    cx.beginPath(); cx.arc(0, 0, r, 0, 6.283); cx.fillStyle = '#F2B533'; cx.fill();
    cx.lineWidth = r * 0.22; cx.strokeStyle = '#C47F16'; cx.stroke();
    cx.beginPath(); cx.arc(-r * 0.3, -r * 0.3, r * 0.25, 0, 6.283); cx.fillStyle = 'rgba(255,255,255,.7)'; cx.fill();
  }
  function add(p) { ensureCanvas(); parts.push(p); if (!raf) raf = requestAnimationFrame(loop); }
  function center(el) {
    if (!el) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  var FX = {
    burst: function (el, color) { // نجوم ونقاط تنفجر من مكان الإجابة الصحيحة
      if (reduce) return;
      var o = center(el);
      for (var i = 0; i < 22; i++) {
        var a = Math.random() * 6.283, v = 3 + Math.random() * 6;
        add({ k: i % 3 ? 'star' : 'dot', x: o.x, y: o.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, g: 0.18, drag: 0.95,
              s: 5 + Math.random() * 7, c: i % 2 && color ? color : COLORS[i % COLORS.length], rot: 0, vr: (Math.random() - 0.5) * 0.3, life: 50 + Math.random() * 20 });
      }
    },
    coins: function (fromEl, n) { // قطع نقود تقفز من البسطة
      if (reduce) return;
      var o = center(fromEl);
      for (var i = 0; i < (n || 6); i++) {
        add({ k: 'coin', x: o.x, y: o.y, vx: (Math.random() - 0.5) * 7, vy: -6 - Math.random() * 5, g: 0.35, drag: 0.99,
              s: 7 + Math.random() * 4, c: '#F2B533', rot: 0, vr: 0, life: 60 });
      }
    },
    confetti: function () { // قصاصات من الأعلى عند الفوز
      if (reduce) return;
      var w = window.innerWidth;
      for (var i = 0; i < 160; i++) {
        add({ k: i % 7 === 0 ? 'star' : 'rect', x: Math.random() * w, y: -20 - Math.random() * window.innerHeight * 0.5,
              vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 3, g: 0.06, drag: 0.995,
              s: 5 + Math.random() * 6, c: COLORS[i % COLORS.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.25, life: 220 + Math.random() * 80 });
      }
      // ومدفعان من الجانبين
      [0, 1].forEach(function (side) {
        for (var j = 0; j < 50; j++) {
          var ang = side ? (-Math.PI * 0.75 + (Math.random() - 0.5) * 0.6) : (-Math.PI * 0.25 + (Math.random() - 0.5) * 0.6), v = 12 + Math.random() * 9;
          add({ k: 'rect', x: side ? w - 10 : 10, y: window.innerHeight * 0.85, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, g: 0.25, drag: 0.985,
                s: 5 + Math.random() * 5, c: COLORS[j % COLORS.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, life: 160 + Math.random() * 60 });
        }
      });
    },
    sparkle: function (el) { // لمعة صغيرة حول جزء امتلأ
      if (reduce || !el) return;
      var r = el.getBoundingClientRect();
      for (var i = 0; i < 10; i++) {
        add({ k: 'star', x: r.left + Math.random() * r.width, y: r.top + Math.random() * r.height, vx: 0, vy: -0.6 - Math.random(), g: 0, drag: 1,
              s: 3 + Math.random() * 5, c: i % 2 ? '#FFD84D' : '#fff', rot: 0, vr: 0.1, life: 35 + Math.random() * 20 });
      }
    },
    enter: function (root) { // دخول ناعم للشاشة الجديدة
      if (reduce || !root) return;
      root.classList.remove('screen-in'); void root.offsetWidth; root.classList.add('screen-in');
    },
    reduce: reduce
  };
  window.SOUQ_FX = FX;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildBg); else buildBg();
})();
