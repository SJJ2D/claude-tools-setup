/* منطق اللعبة: صحني الملوّن */
(function () {
  'use strict';

  /* ---------- أدوات صغيرة ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[d]; }); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function store(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* غير متاح */ } }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* ---------- البيانات ---------- */
  var LABEL = { apple: 'تفاح', banana: 'موز', dates: 'تمر', grapes: 'عنب', carrot: 'جزر', cucumber: 'خيار', tomato: 'طماطم', lettuce: 'خس', broccoli: 'بروكلي', bread: 'خبز أسمر', rice: 'أرز', oats: 'شوفان', laban: 'لبن', cheese: 'جبن', yogurt: 'زبادي', egg: 'بيض', chicken: 'دجاج', fish: 'سمك', lentils: 'عدس', water: 'ماء', juice: 'عصير', soda: 'مشروب غازي', chips: 'رقائق البطاطا', chocolate: 'شوكولاتة', candy: 'حلوى', donut: 'دونات' };
  var NAME = { apple: 'التفاح', banana: 'الموز', dates: 'التمر', grapes: 'العنب', carrot: 'الجزر', cucumber: 'الخيار', tomato: 'الطماطم', lettuce: 'الخس', broccoli: 'البروكلي', bread: 'الخبز الأسمر', rice: 'الأرز', oats: 'الشوفان', laban: 'اللبن', cheese: 'الجبن', yogurt: 'الزبادي', egg: 'البيض', chicken: 'الدجاج', fish: 'السمك', lentils: 'العدس', water: 'الماء', juice: 'العصير', soda: 'المشروب الغازي', chips: 'رقائق البطاطا', chocolate: 'الشوكولاتة', candy: 'الحلوى', donut: 'الدونات' };
  var GROUP = { apple: 'fruit', banana: 'fruit', dates: 'fruit', grapes: 'fruit', carrot: 'veg', cucumber: 'veg', tomato: 'veg', lettuce: 'veg', broccoli: 'veg', bread: 'grain', rice: 'grain', oats: 'grain', laban: 'dairy', cheese: 'dairy', yogurt: 'dairy', egg: 'protein', chicken: 'protein', fish: 'protein', lentils: 'protein', water: 'water', juice: 'some', soda: 'some', chips: 'some', chocolate: 'some', candy: 'some', donut: 'some' };
  var GNAME = { fruit: 'الفواكه', veg: 'الخضراوات', grain: 'الحبوب', protein: 'البروتين', dairy: 'الألبان' };
  var HINT = {
    dates: 'التمر ثمر النخلة، فهو من الفواكه.',
    apple: 'التفاح ينمو على الشجرة، فهو من الفواكه.',
    carrot: 'الجزر ينمو تحت التربة، وهو من الخضراوات.',
    broccoli: 'البروكلي شجرة خضراء صغيرة نأكلها، وهو من الخضراوات.',
    bread: 'الخبز الأسمر يُصنع من القمح، فهو من الحبوب.',
    rice: 'الأرز حبّات صغيرة، فهو من الحبوب.',
    fish: 'السمك يبني العضلات، فهو من البروتين.',
    egg: 'البيض يساعدنا على النمو، فهو من البروتين.',
    laban: 'اللبن يُصنع من الحليب، فهو من الألبان.',
    cheese: 'الجبن يُصنع من الحليب، فهو من الألبان.'
  };
  var JOBS = [
    ['fruit', 'apple', 'الفواكه فيها فيتامينات تساعد أجسامنا على مقاومة المرض.'],
    ['veg', 'carrot', 'الخضراوات فيها ألياف تساعد على الهضم، وتحمي أجسامنا.'],
    ['grain', 'bread', 'الحبوب تعطينا طاقة للعب والتعلم.'],
    ['protein', 'fish', 'البروتين يبني عضلاتنا ويساعدنا على النمو.'],
    ['dairy', 'laban', 'الألبان فيها كالسيوم يُقَوّي عظامنا وأسناننا.'],
    ['water', 'water', 'الماء أفضل شراب، يروي عطشنا كل يوم.']
  ];
  var GCOLOR = { fruit: '#e8553d', veg: '#2e9e5b', grain: '#f5b82e', protein: '#7b4fa0', dairy: '#3a8fd8', water: '#3a8fd8' };

  /* ---------- الحالة ---------- */
  var S = { stars: { m1: 0, m2: 0, m3: 0 }, washSeen: false, shareSeen: false };
  var totalStars = function () { return S.stars.m1 + S.stars.m2 + S.stars.m3; };
  var allDone = function () { return S.stars.m1 > 0 && S.stars.m2 > 0 && S.stars.m3 > 0; };
  function starsTxt(n) { return n === 1 ? 'نجمة واحدة' : n === 2 ? 'نجمتين' : ar(n) + ' نجوم'; }
  var starsFor = function (mistakes) { return mistakes <= 1 ? 3 : (mistakes <= 3 ? 2 : 1); };

  /* ---------- الرأس والصوت ---------- */
  function updateStars() {
    $('#starsNow').textContent = ar(totalStars());
    $('#starsMax').textContent = ar(9);
    $$('[data-stars]').forEach(function (el) {
      var n = S.stars[el.getAttribute('data-stars')];
      var h = '';
      for (var i = 0; i < 3; i++) h += '<span class="st' + (i < n ? ' on' : '') + '">' + ART.star + '</span>';
      el.innerHTML = h + (n ? '<span class="sr-only">' + starsTxt(n) + '</span>' : '<span class="sr-only">لم تُلعب بعد</span>');
      el.closest('.mission-card').classList.toggle('done', n > 0);
    });
    $('#finishCta').hidden = !allDone();
  }
  function setMuteUI() {
    var m = SFX.isMuted();
    var b = $('#btnMute');
    b.setAttribute('aria-pressed', m ? 'true' : 'false');
    b.setAttribute('aria-label', m ? 'تشغيل الصوت' : 'كتم الصوت');
    b.classList.toggle('is-muted', m);
  }
  $('#btnMute').addEventListener('click', function () { SFX.setMuted(!SFX.isMuted()); setMuteUI(); SFX.play('pop'); });
  $('#btnHome').addEventListener('click', function () { show('home'); });
  $('.star-ico').innerHTML = ART.star;

  /* ---------- رسائل صحّون ---------- */
  function say(box, text, kind, action) {
    var mood = kind === 'good' || kind === 'win' ? 'cheer' : (kind === 'oops' ? 'think' : 'happy');
    box.querySelector('.fb-mascot').innerHTML = ART.mascot(mood);
    var t = box.querySelector('.fb-text');
    t.textContent = text;
    box.classList.remove('fb-good', 'fb-oops', 'fb-win', 'pulse');
    if (kind) box.classList.add('fb-' + kind);
    void box.offsetWidth;
    box.classList.add('pulse');
    var old = box.querySelector('.fb-actions');
    if (old) old.remove();
    if (action) {
      var wrap = document.createElement('span');
      wrap.className = 'fb-actions';
      (Array.isArray(action) ? action : [action]).forEach(function (a) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn btn-small' + (a.ghost ? ' btn-ghost' : '');
        b.textContent = a.label;
        b.addEventListener('click', a.fn);
        wrap.appendChild(b);
      });
      t.after(wrap);
    }
    /* على الشاشات الصغيرة: أظهر رسالة فيها اقتراح أو نجاح إن كانت خارج الشاشة */
    if (kind && !box.closest('dialog')) {
      var r = box.getBoundingClientRect();
      var limit = 64, lb = $('#lunchbox');
      if (box.id === 'fbLunch' && getComputedStyle(lb).position === 'sticky') limit = lb.getBoundingClientRect().bottom;
      if (r.top < limit || r.bottom > window.innerHeight) box.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }

  /* ---------- السحب والإفلات (فأرة ولمس) ---------- */
  var ghost = $('#ghost');
  var hoverEl = null;
  function targetAt(x, y, sel) {
    var el = document.elementFromPoint(x, y);
    return el ? el.closest(sel) : null;
  }
  function setHover(el) {
    if (hoverEl === el) return;
    if (hoverEl) hoverEl.classList.remove('drop-hover');
    hoverEl = el;
    if (el) el.classList.add('drop-hover');
  }
  /* بعد لمسة أو سحب نُنفّذه عبر pointerup، نتجاهل نقرة click «الشبح» التي تتبعه
     (قد تقع على عنصر جديد ظهر في المكان نفسه). نقرات لوحة المفاتيح detail=0 لا تتأثر. */
  var ghostClick = { id: null, until: 0 };
  document.addEventListener('click', function (e) {
    if (e.detail === 0 || Date.now() > ghostClick.until) return;
    var sameSeq = (typeof e.pointerId === 'number' && e.pointerId > 0) ? e.pointerId === ghostClick.id : true;
    if (sameSeq) { e.stopImmediatePropagation(); e.preventDefault(); ghostClick.until = 0; }
  }, true);
  function dragify(el, opts) {
    var sx = 0, sy = 0, pid = null, dragging = false;
    el.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || el.disabled) return;
      sx = e.clientX; sy = e.clientY; pid = e.pointerId; dragging = false;
      try { el.setPointerCapture(pid); } catch (err) { /* لا شيء */ }
    });
    el.addEventListener('pointermove', function (e) {
      if (pid !== e.pointerId) return;
      if (!dragging && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 10) {
        dragging = true;
        ghost.innerHTML = opts.ghost ? opts.ghost() : el.innerHTML;
        ghost.classList.add('on');
        el.classList.add('is-dragging');
        SFX.play('pop');
      }
      if (dragging) {
        ghost.style.transform = 'translate(' + (e.clientX - 40) + 'px,' + (e.clientY - 40) + 'px)';
        setHover(targetAt(e.clientX, e.clientY, opts.drop));
      }
    });
    function finish(e, cancel) {
      if (pid !== e.pointerId) return;
      pid = null;
      var isMouse = e.pointerType === 'mouse';
      if (!isMouse) { ghostClick.id = e.pointerId; ghostClick.until = Date.now() + 350; }
      if (!dragging) {
        if (isMouse) return; /* نقرة الفأرة تصل عبر click العادي */
        /* لمسة بلا سحب: ننفّذها هنا مباشرة لأن بعض المتصفحات لا تُطلق click بعد سحب سابق */
        if (!cancel && opts.onTap) { el._tapAt = Date.now(); opts.onTap(); }
        return;
      }
      dragging = false;
      var t = cancel ? null : targetAt(e.clientX, e.clientY, opts.drop);
      ghost.classList.remove('on');
      ghost.innerHTML = '';
      el.classList.remove('is-dragging');
      setHover(null);
      el._dragged = true;
      setTimeout(function () { el._dragged = false; }, 60);
      if (t) opts.onDrop(t);
    }
    el.addEventListener('pointerup', function (e) { finish(e, false); });
    /* click يبقى للوحة المفاتيح (Enter / Space) */
    el.addEventListener('click', function () {
      if (el._dragged || (el._tapAt && Date.now() - el._tapAt < 700)) return;
      if (opts.onTap) opts.onTap();
    });
    el.addEventListener('pointercancel', function (e) { finish(e, true); });
  }

  /* ---------- الاحتفال ---------- */
  var cv = $('#confetti'), cx = cv.getContext('2d'), parts = [], raf = 0;
  function confetti(n) {
    if (reduceMotion) n = Math.round((n || 120) / 4);
    var w = window.innerWidth, h = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = w * dpr; cv.height = h * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var cols = ['#2e9e5b', '#e8553d', '#f5b82e', '#3a8fd8', '#7b4fa0'];
    for (var i = 0; i < (n || 120); i++) {
      parts.push({ x: w / 2 + (Math.random() - 0.5) * w * 0.5, y: h * 0.35, vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 10 - 3, r: Math.random() * 5 + 4, c: cols[i % 5], a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, life: 0 });
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    var w = window.innerWidth, h = window.innerHeight;
    cx.clearRect(0, 0, w, h);
    parts = parts.filter(function (p) { return p.y < h + 20 && p.life < 240; });
    parts.forEach(function (p) {
      p.vy += 0.25; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va; p.life++;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c;
      cx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); cx.restore();
    });
    if (parts.length) raf = requestAnimationFrame(tick); else { raf = 0; cx.clearRect(0, 0, w, h); }
  }

  /* ---------- الشاشات ---------- */
  var current = 'home';
  function show(name) {
    current = name;
    $$('.screen').forEach(function (s) { s.hidden = s.getAttribute('data-screen') !== name; });
    document.body.setAttribute('data-current', name);
    window.scrollTo(0, 0);
    if (name === 'plate') m1Start();
    if (name === 'sugar') m2Start();
    if (name === 'lunch') m3Start();
    if (name === 'finish') finStart();
    if (name === 'home') updateStars();
    var h = $('#scr-' + name + ' h1, #scr-' + name + ' h2');
    if (h) h.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var go = e.target.closest('[data-go]');
    if (go) { SFX.play('pop'); show(go.getAttribute('data-go')); }
  });

  /* ---------- الرئيسية ---------- */
  function initHome() {
    $('#homeMascot').innerHTML = ART.mascot('cheer');
    $('[data-art="plate"]').innerHTML = ART.food('apple') + ART.food('carrot') + ART.food('bread');
    $('[data-art="sugar"]').innerHTML = ART.food('water') + '<span class="cube-big">' + ART.cube + '</span>' + ART.food('laban');
    $('[data-art="lunch"]').innerHTML = ART.food('cucumber') + ART.food('cheese') + ART.food('dates');
    $('.wn-ico').innerHTML = ART.food('water');
    var nm = load('sahhoon.name') || '';
    $('#nameInput').value = nm;
    setGreeting(nm);
    $('#nameForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = $('#nameInput').value.replace(/[<>]/g, '').trim().slice(0, 16);
      store('sahhoon.name', v || null);
      setGreeting(v);
      SFX.play('good');
    });
  }
  function setGreeting(nm) {
    $('#greet').textContent = nm ? 'أهلًا يا ' + nm + '!' : 'أهلًا بك!';
  }

  /* ---------- المهمة ١: الصحن الملوّن ---------- */
  var M1 = ['dates', 'apple', 'carrot', 'broccoli', 'bread', 'rice', 'fish', 'egg', 'laban', 'cheese'];
  var m1 = { left: [], sel: null, mistakes: 0 };
  var fbPlate = $('#fbPlate');
  function m1Start() {
    m1 = { left: shuffle(M1.slice()), sel: null, mistakes: 0 };
    $$('#scr-plate .z-items').forEach(function (z) { z.innerHTML = ''; });
    $('#plateSummary').hidden = true;
    $('#tray').hidden = false;
    $('#scr-plate').classList.remove('complete');
    m1Tray();
    say(fbPlate, 'لنبدأ! أين نضع كل طعام في الصحن؟');
  }
  function m1Tray() {
    var tray = $('#tray');
    tray.innerHTML = '';
    m1.left.forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'food-card';
      b.setAttribute('data-key', k);
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = ART.food(k) + '<span class="fc-name">' + LABEL[k] + '</span>';
      dragify(b, { onTap: function () { m1Select(k); }, drop: '#scr-plate [data-zone]', onDrop: function (t) { m1Place(k, t.getAttribute('data-zone'), b); } });
      tray.appendChild(b);
    });
  }
  function m1Select(k) {
    m1.sel = m1.sel === k ? null : k;
    $$('#tray .food-card').forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-key') === m1.sel ? 'true' : 'false'); });
    $('#scr-plate').classList.toggle('armed', !!m1.sel);
    if (m1.sel) { SFX.play('pop'); say(fbPlate, 'اخترت ' + NAME[k] + '. اضغط الآن مجموعته في الصحن.'); }
  }
  $$('#scr-plate [data-zone]').forEach(function (z) {
    z.addEventListener('click', function () {
      if (!m1.sel) { say(fbPlate, 'اختر بطاقة طعام أولًا، ثم اضغط المجموعة.'); return; }
      m1Place(m1.sel, z.getAttribute('data-zone'), $('#tray [data-key="' + m1.sel + '"]'));
    });
  });
  function m1Place(k, zone, card) {
    var g = GROUP[k];
    var zEl = $('#scr-plate [data-zone="' + zone + '"]');
    m1.sel = null;
    $('#scr-plate').classList.remove('armed');
    if (zone === g) {
      m1.left = m1.left.filter(function (x) { return x !== k; });
      zEl.querySelector('.z-items').insertAdjacentHTML('beforeend', '<span class="z-item" title="' + LABEL[k] + '">' + ART.food(k) + '</span>');
      zEl.classList.remove('flash'); void zEl.offsetWidth; zEl.classList.add('flash');
      if (card) card.remove();
      $$('#tray .food-card').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      SFX.play('good');
      if (!m1.left.length) { m1Finish(); return; }
      say(fbPlate, 'أحسنت! ' + NAME[k] + ' من ' + GNAME[g] + '.', 'good');
      var next = $('#tray .food-card');
      if (next && zEl.contains(document.activeElement)) next.focus();
    } else {
      m1.mistakes++;
      SFX.play('oops');
      say(fbPlate, 'ليس هنا. ' + HINT[k] + ' جرّب مرة أخرى.', 'oops');
      if (card) { card.setAttribute('aria-pressed', 'false'); card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); }
      zEl.classList.remove('nope'); void zEl.offsetWidth; zEl.classList.add('nope');
    }
  }
  function m1Finish() {
    S.stars.m1 = Math.max(S.stars.m1, starsFor(m1.mistakes));
    updateStars();
    $('#tray').hidden = true;
    $('#scr-plate').classList.add('complete');
    $('#jobsList').innerHTML = JOBS.map(function (j) {
      return '<li style="--c:' + GCOLOR[j[0]] + '"><span class="job-ico">' + ART.food(j[1]) + '</span><span>' + j[2] + '</span></li>';
    }).join('');
    $('#plateSummary').hidden = false;
    say(fbPlate, 'رائع! صحنك ملوّن ومتوازن. حصلت على ' + starsTxt(starsFor(m1.mistakes)) + '.', 'win');
    SFX.play('win');
    confetti(140);
    var h = $('#plateSummary h3'); h.setAttribute('tabindex', '-1'); h.focus();
  }
  $('#plateAgain').addEventListener('click', function () { m1Start(); });

  /* ---------- المهمة ٢: محقّق السكر ---------- */
  var DR = {
    water: { name: 'قنينة ماء', size: 330, sugar: 0, cal: 'قليل جدًا' },
    laban: { name: 'علبة لبن', size: 200, sugar: 9, cal: 'كثير' },
    juice: { name: 'علبة عصير', size: 200, sugar: 20, cal: 'قليل جدًا' },
    soda: { name: 'علبة مشروب غازي', size: 330, sugar: 35, cal: 'لا يوجد' }
  };
  var DORDER = ['juice', 'water', 'soda', 'laban'];
  var RANK = ['water', 'laban', 'juice', 'soda'];
  var cubesOf = function (k) { return Math.round(DR[k].sugar / 4); };
  function gramsTxt(g) { return g === 0 ? 'صفر غرام' : (g <= 10 ? ar(g) + ' غرامات' : ar(g) + ' غرامًا'); }
  function cubesAcc(n) { return n === 0 ? 'لا شيء' : n === 1 ? 'مكعبًا واحدًا' : n === 2 ? 'مكعبين' : n <= 10 ? ar(n) + ' مكعبات' : ar(n) + ' مكعبًا'; }
  function cubesNom(n) { return n === 0 ? 'بلا سكر' : n === 1 ? 'مكعب واحد' : n === 2 ? 'مكعبان' : n <= 10 ? ar(n) + ' مكعبات' : ar(n) + ' مكعبًا'; }
  var m2 = { i: 0, found: false, count: 0, mistakes: 0, done: false, rank: [null, null, null, null] };
  var fbSugar = $('#fbSugar');
  function m2Start() {
    m2 = { i: 0, found: false, count: 0, mistakes: 0, done: false, rank: [null, null, null, null] };
    $('#sugarStage1').hidden = false; $('#sugarStage2').hidden = true; $('#sugarStage3').hidden = true;
    $('#sugarDone').hidden = true;
    m2Steps(1);
    $('#sugarBowl .bowl-cubes').innerHTML = ART.cube + ART.cube + ART.cube;
    $('.cube-ico').innerHTML = ART.cube;
    m2Drink();
  }
  function m2Steps(n) {
    $$('#sugarSteps li').forEach(function (li) {
      var s = +li.getAttribute('data-step');
      li.classList.toggle('on', s === n); li.classList.toggle('ok', s < n);
      if (s === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
  }
  function m2Tabs() {
    $('#drinkTabs').innerHTML = DORDER.map(function (k, i) {
      var st = i < m2.i ? 'ok' : (i === m2.i ? 'on' : '');
      return '<span class="dtab ' + st + '"' + (i === m2.i ? ' aria-current="true"' : '') + '>' + ART.food(k) + '<span class="sr-only">' + DR[k].name + (i < m2.i ? ' تمّ' : '') + '</span></span>';
    }).join('');
  }
  function m2Drink() {
    var k = DORDER[m2.i], d = DR[k];
    m2.found = false; m2.count = 0;
    m2Tabs();
    $('#drinkBig').innerHTML = ART.food(k) + '<span class="drink-name">' + d.name + '</span>';
    $('#nlSize').textContent = ar(d.size) + ' مل';
    $('#nlSugar').textContent = ar(d.sugar) + ' غ';
    $('#nlCal').textContent = d.cal;
    $$('#nlabel .nl-row').forEach(function (r) { r.classList.remove('hit', 'miss'); });
    $('#sugarTool').innerHTML = '<span>اضغط على سطر <b>السكر</b> في الملصق.</span>';
    $('#sugarTool').classList.remove('ready');
    m2Glass();
    say(fbSugar, 'المشروب ' + ar(m2.i + 1) + ' من ٤: ' + d.name + '. اقرأ الملصق، أين السكر؟');
  }
  function m2Glass() {
    var h = '';
    for (var i = 0; i < m2.count; i++) h += '<span class="g-cube">' + ART.cube + '</span>';
    $('#glassCubes').innerHTML = h;
    $('#glassCount').textContent = ar(m2.count);
    $('#glass').setAttribute('aria-label', 'الكوب فيه ' + cubesNom(m2.count).replace('بلا سكر', 'صفر مكعب'));
  }
  $$('#nlabel .nl-row').forEach(function (r) {
    r.addEventListener('click', function () {
      var k = DORDER[m2.i], row = r.getAttribute('data-row');
      if (row === 'sugar') {
        r.classList.add('hit');
        if (!m2.found) { m2.found = true; SFX.play('good'); }
        var g = DR[k].sugar, n = cubesOf(k), exact = g % 4 === 0;
        $('#sugarTool').classList.add('ready');
        $('#sugarTool').innerHTML =
          '<span class="tool-title">أداة الحساب</span>' +
          '<span class="tool-eq">' + ar(g) + ' ÷ ٤ ' + (exact ? '=' : '≈') + ' <b>' + ar(n) + '</b></span>' +
          '<span class="tool-say">ضع في الكوب: <b>' + cubesAcc(n) + '</b></span>';
        say(fbSugar, n === 0
          ? 'وجدته! السكر ' + gramsTxt(g) + '. لا نضع أي مكعب، اضغط «تحقّق».'
          : 'وجدته! السكر ' + gramsTxt(g) + '. اسحب ' + cubesAcc(n) + ' من الوعاء إلى الكوب، ثم اضغط «تحقّق».', 'good');
      } else {
        r.classList.add('miss');
        SFX.play('oops');
        if (row === 'calcium' && k === 'laban') say(fbSugar, 'نعم، اللبن فيه كالسيوم كثير يقوّي العظام. والآن ابحث عن سطر «السكر».');
        else say(fbSugar, row === 'size' ? 'هذا حجم العبوة. ابحث عن كلمة «السكر».' : 'هذا الكالسيوم. ابحث عن كلمة «السكر».', 'oops');
      }
    });
  });
  function addCube() {
    if (m2.done) return;
    if (!m2.found) { SFX.play('oops'); say(fbSugar, 'اقرأ الملصق أولًا: اضغط سطر «السكر».', 'oops'); return; }
    if (m2.count >= 12) { say(fbSugar, 'الكوب امتلأ!', 'oops'); return; }
    m2.count++; m2Glass(); SFX.play('plop');
    var last = $('#glassCubes .g-cube:last-child'); if (last) last.classList.add('drop-in');
  }
  function removeCube() { if (m2.count > 0) { m2.count--; m2Glass(); SFX.play('pop'); } }
  dragify($('#sugarBowl'), { onTap: addCube, drop: '#glass', ghost: function () { return '<span class="ghost-cube">' + ART.cube + '</span>'; }, onDrop: addCube });
  $('#cubePlus').addEventListener('click', addCube);
  $('#cubeMinus').addEventListener('click', removeCube);
  $('#glass').addEventListener('click', removeCube);
  $('#cubeCheck').addEventListener('click', function () {
    var k = DORDER[m2.i], n = cubesOf(k);
    if (!m2.found) { SFX.play('oops'); say(fbSugar, 'اقرأ الملصق أولًا: اضغط سطر «السكر».', 'oops'); return; }
    if (m2.count === n) {
      SFX.play('good');
      var msg = {
        water: 'صحيح! الماء ليس فيه سكر أبدًا. الماء أفضل شراب.',
        laban: 'صحيح! مكعبان تقريبًا. سكر اللبن سكر طبيعي من الحليب، واللبن يعطينا الكالسيوم لعظام قوية، لذلك هو من أطعمة كل يوم.',
        juice: 'صحيح! ٥ مكعبات في علبة صغيرة! العصير من أطعمة أحيانًا.',
        soda: 'صحيح! ٩ مكعبات تقريبًا! المشروب الغازي من أطعمة أحيانًا، وليس فيه كالسيوم مثل اللبن.'
      }[k];
      var last = m2.i === DORDER.length - 1;
      say(fbSugar, msg, 'good', { label: last ? 'إلى الترتيب' : 'المشروب التالي', fn: function () {
        SFX.play('pop');
        if (last) m2RankStart(); else { m2.i++; m2Drink(); $('#drinkBig').focus(); }
      } });
      var nb = fbSugar.querySelector('.fb-actions .btn'); if (nb) nb.focus();
    } else {
      m2.mistakes++;
      SFX.play('oops');
      say(fbSugar, m2.count < n
        ? 'في الكوب ' + cubesNom(m2.count).replace('بلا سكر', 'صفر مكعب') + '، وأداة الحساب تقول ' + ar(n) + '. أضف مكعبات أكثر.'
        : 'هذا أكثر من اللازم! أداة الحساب تقول ' + ar(n) + '. أخرج بعض المكعبات.', 'oops');
    }
  });

  /* الترتيب */
  function m2RankStart() {
    m2Steps(2);
    $('#sugarStage1').hidden = true; $('#sugarStage2').hidden = false;
    m2.rank = [null, null, null, null];
    m2RankRender();
    say($('#fbRank'), 'أي مشروب فيه أقل سكر؟ ضعه أولًا.');
    var f = $('#rankPool .rank-drink'); if (f) f.focus();
  }
  function drinkChip(k) {
    var n = cubesOf(k), cubes = '';
    for (var i = 0; i < n; i++) cubes += '<i></i>';
    return ART.food(k) + '<span class="rd-name">' + DR[k].name + '</span><span class="rd-cubes" aria-hidden="true">' + (cubes || '<em>٠</em>') + '</span><span class="rd-n">' + cubesNom(n) + '</span>';
  }
  function m2RankRender() {
    var lab = ['الأقل سكرًا', '', '', 'الأكثر سكرًا'];
    $('#rankSlots').innerHTML = m2.rank.map(function (k, i) {
      return '<button type="button" class="rank-slot' + (k ? ' filled' : '') + '" data-slot="' + i + '" data-drop aria-label="المكان ' + ar(i + 1) + (k ? ': ' + DR[k].name + '، اضغط لإرجاعه' : ' فارغ') + '">' +
        '<span class="rs-num">' + ar(i + 1) + '</span>' + (lab[i] ? '<span class="rs-lab">' + lab[i] + '</span>' : '') +
        (k ? '<span class="rs-drink">' + ART.food(k) + '<span>' + DR[k].name + '</span></span>' : '<span class="rs-empty"></span>') + '</button>';
    }).join('');
    var pool = $('#rankPool');
    pool.innerHTML = '';
    shuffleOnce();
    m2.poolOrder.forEach(function (k) {
      if (m2.rank.indexOf(k) >= 0) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'rank-drink'; b.setAttribute('data-k', k);
      b.innerHTML = drinkChip(k);
      dragify(b, { onTap: function () {
        var i = m2.rank.indexOf(null); if (i < 0) return;
        m2.rank[i] = k; SFX.play('plop'); m2RankRender(); focusPool();
      }, drop: '#rankSlots .rank-slot', onDrop: function (t) { m2.rank[+t.getAttribute('data-slot')] = k; SFX.play('plop'); m2RankRender(); } });
      pool.appendChild(b);
    });
    $$('#rankSlots .rank-slot').forEach(function (s) {
      s.addEventListener('click', function () {
        var i = +s.getAttribute('data-slot');
        if (m2.rank[i]) { m2.rank[i] = null; SFX.play('pop'); m2RankRender(); }
      });
    });
    $('#rankCheck').disabled = m2.rank.indexOf(null) >= 0;
  }
  function shuffleOnce() { if (!m2.poolOrder) m2.poolOrder = shuffle(RANK.slice()); }
  function focusPool() { var f = $('#rankPool .rank-drink') || $('#rankCheck'); if (f) f.focus(); }
  $('#rankReset').addEventListener('click', function () { m2.rank = [null, null, null, null]; m2RankRender(); focusPool(); });
  $('#rankCheck').addEventListener('click', function () {
    var ok = m2.rank.every(function (k, i) { return k === RANK[i]; });
    $$('#rankSlots .rank-slot').forEach(function (s, i) { s.classList.toggle('wrong', m2.rank[i] !== RANK[i]); s.classList.toggle('right', m2.rank[i] === RANK[i]); });
    if (ok) {
      SFX.play('good');
      say($('#fbRank'), 'ترتيب صحيح! الماء بلا سكر، ثم اللبن، ثم العصير، والمشروب الغازي فيه أكثر سكر.', 'good', { label: 'السؤال الأخير', fn: m2BestStart });
      var nb = $('#fbRank .fb-actions .btn'); if (nb) nb.focus();
    } else {
      m2.mistakes++;
      SFX.play('oops');
      say($('#fbRank'), 'بعض المشروبات ليست في مكانها. انظر إلى عدد المكعبات: الأقل أولًا.', 'oops');
    }
  });

  /* الاختيار الأفضل */
  function m2BestStart() {
    SFX.play('pop');
    m2Steps(3);
    $('#sugarStage2').hidden = true; $('#sugarStage3').hidden = false;
    $('#bestPick').innerHTML = shuffle(RANK.slice()).map(function (k) {
      return '<button type="button" class="best-opt" data-k="' + k + '">' + ART.food(k) + '<span>' + DR[k].name + '</span></button>';
    }).join('');
    say($('#fbBest'), 'فكّر في المكعبات التي عددتها.');
    $$('#bestPick .best-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        if (m2.done) return;
        var k = b.getAttribute('data-k');
        if (k === 'water') {
          m2.done = true;
          b.classList.add('right');
          S.stars.m2 = Math.max(S.stars.m2, starsFor(m2.mistakes));
          updateStars();
          SFX.play('win'); confetti(140);
          say($('#fbBest'), 'اختيار البطل! الماء يروي العطش وليس فيه سكر. خذه إلى المدرسة كل يوم. حصلت على ' + starsTxt(starsFor(m2.mistakes)) + '.', 'win');
          $('#sugarDone').hidden = false;
          $('#sugarDone .btn').focus();
        } else {
          m2.mistakes++;
          b.classList.add('wrong');
          SFX.play('oops');
          say($('#fbBest'), {
            laban: 'اللبن من أطعمة كل يوم، وهو جيد مع الطعام. لكن للعطش طوال اليوم في المدرسة يوجد شراب أفضل. جرّب مرة أخرى.',
            juice: 'العصير فيه ٥ مكعبات سكر، فنجعله أحيانًا. جرّب مرة أخرى.',
            soda: 'المشروب الغازي فيه ٩ مكعبات سكر! هو من أطعمة أحيانًا، وليس للمدرسة. جرّب مرة أخرى.'
          }[k], 'oops');
        }
      });
    });
    var f = $('#bestPick .best-opt'); if (f) f.focus();
  }

  /* ---------- المهمة ٣: صندوق الغداء البطل ---------- */
  var PANTRY = ['water', 'apple', 'chips', 'bread', 'cheese', 'juice', 'cucumber', 'donut', 'egg', 'rice', 'grapes', 'soda', 'carrot', 'chocolate', 'chicken', 'banana', 'yogurt', 'candy', 'tomato', 'fish', 'oats', 'laban', 'dates', 'lentils', 'broccoli', 'lettuce'];
  var SWAP = {
    chips: ['cucumber', 'بدّل رقائق البطاطا بخيار مقرمش!'],
    chocolate: ['dates', 'بدّل الشوكولاتة بتمر حلو!'],
    candy: ['banana', 'بدّل الحلوى بموزة حلوة!'],
    donut: ['bread', 'بدّل الدونات بخبز أسمر!'],
    soda: ['water', 'بدّل المشروب الغازي بماء بارد!'],
    juice: ['water', 'بدّل العصير بماء! العصير من أطعمة أحيانًا.']
  };
  var NEED = { fv: 'فاكهة أو خضار', grain: 'حبوب', pd: 'بروتين أو ألبان', water: 'ماء' };
  var NEED_ITEM = { fv: 'cucumber', grain: 'bread', pd: 'cheese', water: 'water' };
  var m3 = { box: [null, null, null, null], swaps: 0, done: false };
  var fbLunch = $('#fbLunch');
  function m3Start() {
    m3 = { box: [null, null, null, null], swaps: 0, done: false };
    $('#scr-lunch').classList.remove('complete');
    m3Pantry(); m3Render();
    say(fbLunch, 'اختر طعامًا لصندوقك. اضغطه أو اسحبه إلى الصندوق.');
    if (!S.washSeen) setTimeout(openWash, 250);
  }
  function needOf(k) {
    var g = GROUP[k];
    return g === 'fruit' || g === 'veg' ? 'fv' : g === 'grain' ? 'grain' : (g === 'protein' || g === 'dairy') ? 'pd' : g === 'water' ? 'water' : 'some';
  }
  function m3Eval() {
    var c = { fv: false, grain: false, pd: false, water: false }, some = 0;
    m3.box.forEach(function (k) { if (!k) return; var n = needOf(k); if (n === 'some') some++; else c[n] = true; });
    var score = ['fv', 'grain', 'pd', 'water'].filter(function (x) { return c[x]; }).length;
    return { c: c, some: some, score: score, full: m3.box.indexOf(null) < 0 };
  }
  function m3Pantry() {
    var p = $('#pantry');
    p.innerHTML = '';
    PANTRY.forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pantry-item'; b.setAttribute('data-k', k);
      b.innerHTML = ART.food(k) + '<span>' + LABEL[k] + '</span>';
      dragify(b, { onTap: function () { m3Add(k, null); }, drop: '#lunchbox', onDrop: function () { m3Add(k, hoverSlot); } });
      p.appendChild(b);
    });
  }
  /* نحفظ آخر خانة مرّ فوقها السحب */
  var hoverSlot = null;
  document.addEventListener('pointermove', function (e) {
    if (current !== 'lunch' || !ghost.classList.contains('on')) return;
    var el = document.elementFromPoint(e.clientX, e.clientY);
    var s = el && el.closest('.lb-slot');
    hoverSlot = s ? +s.getAttribute('data-slot') : null;
  });
  function m3Render() {
    $('#lbSlots').innerHTML = m3.box.map(function (k, i) {
      return '<button type="button" class="lb-slot' + (k ? ' filled g-' + needOf(k) : '') + '" data-slot="' + i + '" aria-label="' + (k ? LABEL[k] + '، اضغط لإخراجه' : 'خانة فارغة ' + ar(i + 1)) + '">' +
        (k ? ART.food(k) + '<span>' + LABEL[k] + '</span>' : '<span class="lb-plus" aria-hidden="true">+</span>') + '</button>';
    }).join('');
    $$('#lbSlots .lb-slot').forEach(function (s) {
      s.addEventListener('click', function () {
        var i = +s.getAttribute('data-slot');
        if (m3.done || !m3.box[i]) return;
        var k = m3.box[i]; m3.box[i] = null; SFX.play('pop'); m3Render(); m3Feedback(null, k);
      });
    });
    $$('#pantry .pantry-item').forEach(function (b) {
      var inBox = m3.box.indexOf(b.getAttribute('data-k')) >= 0;
      b.classList.toggle('in-box', inBox);
      b.setAttribute('aria-pressed', inBox ? 'true' : 'false');
    });
    var ev = m3Eval();
    $('#meterFill').style.width = (ev.score * 25) + '%';
    $('#meterBar').setAttribute('aria-valuenow', ev.score);
    $('#meterBar').setAttribute('aria-valuetext', ar(ev.score) + ' من ٤');
    $('#meterVal').textContent = ar(ev.score) + ' / ٤';
    $('#miniFill').style.width = (ev.score * 25) + '%';
    $('#miniVal').textContent = 'التوازن ' + ar(ev.score) + ' / ٤' + (ev.some ? '، أحيانًا: ' + ar(ev.some) : '');
    $('#meter').classList.toggle('full', ev.score === 4);
    $$('#checks li').forEach(function (li) { var on = ev.c[li.getAttribute('data-check')]; li.classList.toggle('on', on); });
    $('#someCount').textContent = ar(ev.some);
    $('#meter').classList.toggle('has-some', ev.some > 0);
    $('#lunchClose').disabled = !(ev.score === 4 && ev.some === 0) || m3.done;
  }
  function m3Add(k, slot) {
    if (m3.done) return;
    var exist = m3.box.indexOf(k);
    if (exist >= 0) { SFX.play('oops'); say(fbLunch, NAME[k] + ' في صندوقك. اختر طعامًا آخر.', 'oops'); return; }
    if (slot === null || slot === undefined) slot = m3.box.indexOf(null);
    if (slot < 0) { SFX.play('oops'); say(fbLunch, 'الصندوق ممتلئ. اضغط طعامًا داخل الصندوق لإخراجه، أو اسحب الطعام فوقه لتبديله.', 'oops'); return; }
    m3.box[slot] = k;
    SFX.play('plop');
    m3Render();
    m3Feedback(k, null);
  }
  function m3Swap(from, to) {
    var i = m3.box.indexOf(from);
    if (i < 0) return;
    var j = m3.box.indexOf(to);
    if (j >= 0) m3.box[j] = null;
    m3.box[i] = to;
    SFX.play('good');
    m3Render();
    m3Feedback(to, null);
  }
  function m3Feedback(added, removed) {
    var ev = m3Eval();
    var missing = ['fv', 'grain', 'pd', 'water'].filter(function (x) { return !ev.c[x]; });
    if (added && needOf(added) === 'some') {
      m3.swaps++;
      var sw = SWAP[added];
      say(fbLunch, NAME[added] + ' من أطعمة أحيانًا. ' + sw[1], 'oops', { label: 'بدّل الآن', fn: function () { m3Swap(added, sw[0]); } });
      return;
    }
    if (added === 'grapes' && !S.shareSeen) {
      say(fbLunch, 'العنب فاكهة رائعة! انتبه لتنبيه السلامة.', 'good');
      setTimeout(function () { openShare(null); }, 400);
      return;
    }
    if (ev.score === 4 && ev.some === 0) {
      say(fbLunch, 'صندوقك بطل! فيه كل ما يحتاجه جسمك. اضغط «أغلق الصندوق».', 'win');
      SFX.play('good');
      return;
    }
    if (ev.full) {
      var some = m3.box.filter(function (k) { return needOf(k) === 'some'; })[0];
      var extra = some || extraItem();
      var want = NEED_ITEM[missing[0]];
      if (extra && want) {
        say(fbLunch, 'ينقص صندوقك: ' + NEED[missing[0]] + '. بدّل ' + NAME[extra] + ' بـ' + LABEL[want] + '!', 'oops', { label: 'بدّل الآن', fn: function () { m3Swap(extra, want); } });
        return;
      }
    }
    var head = added ? 'أحسنت! ' + NAME[added] + ' في الصندوق. ' : (removed ? 'أخرجت ' + NAME[removed] + '. ' : '');
    say(fbLunch, head + 'ينقص صندوقك: ' + missing.map(function (m) { return NEED[m]; }).join('، ') + '.', added ? 'good' : null);
  }
  function extraItem() {
    var seen = {};
    for (var i = 0; i < m3.box.length; i++) {
      var n = needOf(m3.box[i]);
      if (seen[n]) return m3.box[i];
      seen[n] = true;
    }
    return null;
  }
  $('#lunchClear').addEventListener('click', function () {
    if (m3.done) return;
    m3.box = [null, null, null, null]; SFX.play('pop'); m3Render(); say(fbLunch, 'الصندوق فارغ. لنبدأ من جديد!');
  });
  $('#lunchClose').addEventListener('click', function () {
    if (!S.shareSeen) { openShare(m3Complete); return; }
    m3Complete();
  });
  function m3Complete() {
    m3.done = true;
    var st = starsFor(m3.swaps);
    S.stars.m3 = Math.max(S.stars.m3, st);
    updateStars();
    $('#scr-lunch').classList.add('complete');
    m3Render();
    SFX.play('win'); confetti(160);
    var acts = [{ label: 'عُد إلى المهمات', fn: function () { show('home'); } }];
    if (allDone()) acts.unshift({ label: 'شهادتي', fn: function () { show('finish'); } });
    acts.push({ label: 'صندوق جديد', ghost: true, fn: function () { m3Start(); } });
    say(fbLunch, 'أغلقت صندوقًا بطلًا متوازنًا وآمنًا! حصلت على ' + starsTxt(st) + '.', 'win', acts);
    var b = $('#fbLunch .fb-actions .btn'); if (b) b.focus();
  }

  /* ---------- نوافذ السلامة ---------- */
  var WASH_STEPS = ['بلّل يديك بالماء.', 'ضع الصابون.', 'افرك راحتَي يديك.', 'افرك ظهر يديك وبين أصابعك.', 'افرك الإبهامين والأظافر.', 'اشطف يديك وجفّفهما بمنشفة نظيفة.'];
  var dlgWash = $('#dlgWash'), dlgShare = $('#dlgShare'), washTimer = 0;
  $('#washSteps').innerHTML = WASH_STEPS.map(function (t, i) {
    return '<li data-i="' + i + '"><span class="ws-art">' + ART.wash(i) + '</span><span class="ws-n">' + ar(i + 1) + '</span><span class="ws-t">' + t + '</span></li>';
  }).join('');
  function openModal(d) {
    if (d.open) return;
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
  }
  function closeModal(d) { if (typeof d.close === 'function') d.close(); else d.removeAttribute('open'); }
  function openWash() {
    if (current !== 'lunch') return;
    $('#washDone').disabled = true;
    $('#washStart').disabled = false;
    $('#washStart').textContent = 'ابدأ الغسل (٢٠ ثانية)';
    $('#washSec').textContent = ar(20);
    $('#ringFg').style.strokeDashoffset = '0';
    $$('#washSteps li').forEach(function (li) { li.classList.remove('now', 'did'); });
    SFX.play('alert');
    openModal(dlgWash);
    $('#washStart').focus();
  }
  $('#washStart').addEventListener('click', function () {
    var total = 20, left = total, C = 2 * Math.PI * 19;
    $('#washStart').disabled = true;
    $('#washStart').textContent = 'افرك... افرك...';
    $('#ringFg').style.strokeDasharray = C;
    clearInterval(washTimer);
    var stepAt = function (sec) { return Math.min(5, Math.floor((total - sec) / (total / 6))); };
    var paint = function () {
      $('#washSec').textContent = ar(left);
      $('#ringFg').style.strokeDashoffset = (C * (1 - left / total)).toFixed(1);
      var s = stepAt(left);
      $$('#washSteps li').forEach(function (li, i) { li.classList.toggle('now', i === s && left > 0); li.classList.toggle('did', i < s || left === 0); });
    };
    paint();
    $('#washLive').textContent = 'بدأ العدّ: ٢٠ ثانية.';
    washTimer = setInterval(function () {
      left--;
      paint();
      if (left > 0) SFX.play('tick');
      if (left <= 0) {
        clearInterval(washTimer);
        SFX.play('good');
        $('#washStart').textContent = 'أحسنت! ٢٠ ثانية';
        $('#washLive').textContent = 'أحسنت! غسلت يديك ٢٠ ثانية.';
        $('#washDone').disabled = false;
        $('#washDone').focus();
      }
    }, 1000);
  });
  $('#washDone').addEventListener('click', function () {
    S.washSeen = true;
    closeModal(dlgWash);
    SFX.play('pop');
    say(fbLunch, 'يداك نظيفتان! الآن اختر طعامًا لصندوقك.', 'good');
    var f = $('#pantry .pantry-item'); if (f) f.focus();
  });
  [dlgWash, dlgShare].forEach(function (d) { d.addEventListener('cancel', function (e) { e.preventDefault(); }); });

  var afterShare = null;
  $('#grapeCut').innerHTML = ART.grapeCut;
  function openShare(cb) {
    afterShare = cb;
    $('#shareDone').disabled = true;
    $('#shareFb').textContent = '';
    $$('#shareOpts .opt').forEach(function (o) { o.classList.remove('right', 'wrong'); o.setAttribute('aria-pressed', 'false'); });
    SFX.play('alert');
    openModal(dlgShare);
    $('#shareOpts .opt').focus();
  }
  $$('#shareOpts .opt').forEach(function (o) {
    o.addEventListener('click', function () {
      $$('#shareOpts .opt').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      o.setAttribute('aria-pressed', 'true');
      if (o.getAttribute('data-ok') === '1') {
        o.classList.add('right'); SFX.play('good');
        $('#shareFb').textContent = 'صحيح! نسأل أولًا، فبعض الأطعمة مثل الفول السوداني والبيض قد تُتعب صديقًا لديه حساسية.';
        $('#shareDone').disabled = false;
        $('#shareDone').focus();
      } else {
        o.classList.add('wrong'); SFX.play('oops');
        $('#shareFb').textContent = 'انتظر! قد يكون لدى صديقك حساسية من هذا الطعام. ماذا نفعل أولًا؟';
      }
    });
  });
  $('#shareDone').addEventListener('click', function () {
    S.shareSeen = true;
    closeModal(dlgShare);
    SFX.play('pop');
    var cb = afterShare; afterShare = null;
    if (cb) cb();
    else { m3Feedback(null, null); var f = $('#pantry .pantry-item'); if (f) f.focus(); }
  });

  /* ---------- النهاية والشهادة ---------- */
  function finStart() {
    $('#certMascot').innerHTML = ART.mascot('cheer');
    var nm = load('sahhoon.name');
    $('#certName').textContent = nm ? nm : '\u00a0';
    $('#certName').classList.toggle('blank', !nm);
    var t = totalStars();
    $('#finStars').textContent = starsTxt(t);
    var h = '';
    for (var i = 0; i < 9; i++) h += '<span class="st' + (i < t ? ' on' : '') + '">' + ART.star + '</span>';
    $('#certStars').innerHTML = h;
    $('#certStars').setAttribute('aria-label', starsTxt(t) + ' من ٩');
    $('#certFoods').innerHTML = ['apple', 'carrot', 'bread', 'fish', 'laban', 'water'].map(function (k) { return ART.food(k); }).join('');
    var d = '';
    try { d = new Intl.DateTimeFormat('ar-BH-u-nu-arab', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()); } catch (e) { d = ''; }
    $('#certDate').textContent = d ? 'التاريخ: ' + d : '';
    $('#familyArt').innerHTML = ART.food('cucumber') + ART.food('bread') + ART.food('cheese') + ART.food('water');
    $('#days').innerHTML = [1, 2, 3].map(function (n) {
      return '<button type="button" class="day" aria-pressed="false"><span class="day-box" aria-hidden="true"></span>اليوم ' + ar(n) + '</button>';
    }).join('');
    $$('#days .day').forEach(function (b) {
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        SFX.play(on ? 'good' : 'pop');
        if (on && $$('#days .day[aria-pressed="true"]').length === 3) confetti(100);
      });
    });
    if (allDone()) { SFX.play('win'); confetti(180); }
  }
  $('#btnPrint').addEventListener('click', function () { window.print(); });
  $('#btnRestart').addEventListener('click', function () {
    S.stars = { m1: 0, m2: 0, m3: 0 }; S.washSeen = false; S.shareSeen = false;
    updateStars(); show('home');
  });

  /* ---------- البدء ---------- */
  $$('.fb-mascot').forEach(function (m) { m.innerHTML = ART.mascot('happy'); });
  initHome();
  setMuteUI();
  updateStars();
  /* للاختبار والعرض فقط: ?screen=plate */
  var q = /[?&]screen=(home|plate|sugar|lunch|finish)/.exec(location.search);
  show(q ? q[1] : 'home');
})();
