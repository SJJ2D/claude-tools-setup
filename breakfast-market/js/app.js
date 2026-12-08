/* سوق الفطور: منطق اللعبة والشاشات */
(function () {
  'use strict';
  var D = window.SOUQ_DATA, A = window.SOUQ_ART, S = window.SOUQ_SOUND, FX = window.SOUQ_FX;
  var app = document.getElementById('app');
  var titleEl = document.getElementById('screenTitle');

  /* ---------- أدوات ---------- */
  var DIGITS = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/\d/g, function (d) { return DIGITS[d]; }); }
  function fils(n) { return ar(n) + (n % 100 === 0 ? ' فلس' : ' فلسًا'); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function joinAnd(list) { return list.length < 2 ? list.join('') : list.slice(0, -1).join('، ') + ' و' + list[list.length - 1]; }
  function partOf(id) { return D.byId[id].part; }

  /* ---------- الحفظ المحلي (الاسم الاختياري والنجوم فقط) ---------- */
  var KEY = 'souq-alfutoor-v1';
  var store = { name: '', muted: false, stars: { sort: 0, tray: 0, market: {} } };
  try {
    var raw = window.localStorage.getItem(KEY);
    if (raw) {
      var p = JSON.parse(raw);
      store.name = typeof p.name === 'string' ? p.name.slice(0, 24) : '';
      store.muted = !!p.muted;
      store.music = p.music !== false;
      if (p.stars) {
        store.stars.sort = +p.stars.sort || 0;
        store.stars.tray = +p.stars.tray || 0;
        store.stars.market = p.stars.market || {};
      }
    }
  } catch (e) { /* التخزين غير متاح: نكمل بدونه */ }
  function save() { try { window.localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* لا شيء */ } }

  /* ---------- الصوت ---------- */
  var muteBtn = document.getElementById('muteBtn');
  function syncMute() {
    S.setMuted(store.muted);
    muteBtn.setAttribute('aria-pressed', store.muted ? 'true' : 'false');
    muteBtn.setAttribute('aria-label', store.muted ? 'تشغيل الصوت' : 'كتم الصوت');
    muteBtn.classList.toggle('is-muted', store.muted);
  }
  muteBtn.addEventListener('click', function () { store.muted = !store.muted; save(); syncMute(); S.play('tap'); });
  syncMute();
  var musicBtn = document.getElementById('musicBtn');
  function syncMusicBtn() {
    var on = store.music !== false;
    S.setMusic(on);
    musicBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    musicBtn.setAttribute('aria-label', on ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى');
    musicBtn.classList.toggle('is-off', !on);
  }
  musicBtn.addEventListener('click', function () { store.music = store.music === false; save(); syncMusicBtn(); S.play('tap'); });
  syncMusicBtn();
  $('.brand-logo').innerHTML = A.logo();

  /* ---------- النوافذ والتنبيهات ---------- */
  var modalRoot = document.getElementById('modalRoot');
  var lastFocus = null;
  function openModal(html, opts) {
    opts = opts || {};
    closeModal(true);
    lastFocus = document.activeElement;
    clearTimeout(toastT); toastEl.classList.remove('show'); toastEl.hidden = true;
    modalRoot.innerHTML = '<div class="modal-back"><div class="modal ' + (opts.cls || '') + '" role="dialog" aria-modal="true" aria-labelledby="modalTitle">' + html + '</div></div>';
    var back = $('.modal-back', modalRoot);
    back.addEventListener('click', function (e) {
      var b = e.target.closest('[data-modal-close]');
      if (b) { closeModal(); if (opts.onClose) opts.onClose(b.getAttribute('data-modal-close')); }
    });
    var first = $('[data-autofocus]', back) || $('button', back);
    if (first) setTimeout(function () { first.focus(); }, 30);
    document.body.classList.add('modal-open');
  }
  function closeModal(silent) {
    if (!modalRoot.firstChild) return;
    modalRoot.innerHTML = '';
    document.body.classList.remove('modal-open');
    if (!silent && lastFocus && document.body.contains(lastFocus)) lastFocus.focus();
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modalRoot.firstChild) { var c = $('[data-modal-close]', modalRoot); if (c) c.click(); }
  });

  var toastEl = document.getElementById('toast'), toastT = 0;
  function toast(html, cls, ms) {
    toastEl.className = 'toast ' + (cls || '');
    toastEl.innerHTML = html;
    toastEl.hidden = false;
    requestAnimationFrame(function () { toastEl.classList.add('show'); });
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('show'); setTimeout(function () { toastEl.hidden = true; }, 300); }, ms || 4200);
  }

  /* ---------- التنقل ---------- */
  var current = 'home';
  var TITLES = { home: 'الرئيسية', sort: 'المهمة ١: سفرة الفطور', market: 'المهمة ٢: سوق الفريج', tray: 'المهمة ٣: صينيتي للغد' };
  function setURL(screen, card) {
    try {
      var q = screen === 'home' ? location.pathname : '?screen=' + screen + (card ? '&card=' + card : '');
      history.replaceState(null, '', q);
    } catch (e) { /* file:// في بعض المتصفحات */ }
  }
  function go(screen, opts) {
    opts = opts || {};
    closeModal(true);
    current = screen;
    document.body.setAttribute('data-screen', screen);
    titleEl.textContent = TITLES[screen] || '';
    document.title = (screen === 'home' ? '' : TITLES[screen] + ' · ') + 'سوق الفطور';
    if (screen === 'sort') renderSort();
    else if (screen === 'market') { if (opts.card) startShop(opts.card); else renderPicker(); }
    else if (screen === 'tray') renderTray();
    else renderHome();
    if (!opts.keepScroll) window.scrollTo(0, 0);
    if (!opts.initial) { app.focus({ preventScroll: true }); S.play('whoosh'); }
    if (FX) FX.enter(app);
  }
  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]');
    if (g) { e.preventDefault(); S.play('tap'); go(g.getAttribute('data-go')); }
  });

  /* ---------- قطع مشتركة ---------- */
  function partChip(pid) {
    var p = D.PARTS[pid];
    return '<span class="pchip" style="--c:' + p.color + '">' + A.icon(pid) + '<span>' + p.name + '</span></span>';
  }
  function coach(text, mood, extra) {
    return '<div class="coach" data-mood="' + (mood || 'calm') + '"><div class="coach-bot">' + A.mascot(4, mood === 'hint' ? 'calm' : 'happy', 'mini') + '</div>' +
      '<p class="coach-text" id="coachText" aria-live="polite">' + text + '</p>' + (extra || '') + '</div>';
  }
  function setCoach(text, mood) {
    var c = $('.coach'); if (!c) return;
    c.setAttribute('data-mood', mood || 'calm');
    var t = $('#coachText'); t.innerHTML = text;
    c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
  }

  /* =====================================================
     الشاشة الرئيسية
     ===================================================== */
  function marketSummary() {
    var m = store.stars.market, done = 0, best = 0;
    D.ORDERS.forEach(function (o) { var s = +m[o.id] || 0; if (s) { done++; best = Math.max(best, s); } });
    return { done: done, best: best };
  }
  function renderHome() {
    setURL('home');
    var nm = store.name ? '، يا ' + esc(store.name) : '';
    var ms = marketSummary();
    var missions = [
      { n: 1, go: 'sort', title: 'سفرة الفطور', desc: 'رتّب ١٢ طعامًا في أجزاء السفرة الأربعة وسلة «أحيانًا».', stars: store.stars.sort, art: ['tannour', 'tamr', 'bayda'], c: '#F2A93B' },
      { n: 2, go: 'market', title: 'سوق الفريج', desc: 'اختر بطاقة طلب، وتسوّق فطورًا متوازنًا بميزانيتك.', stars: ms.best, art: ['khiyar', 'maa', 'labna'], c: '#D9483B',
        note: ms.done ? 'أنجزت ' + ar(ms.done) + ' من ٦ بطاقات' : '' },
      { n: 3, go: 'tray', title: 'صينيتي للغد', desc: 'اصنع فطورك المتوازن لغدٍ، واطبع بطاقتك وتقويم الأسبوع.', stars: store.stars.tray, art: ['khubz_asmar', 'mawz', 'haleeb'], c: '#3FA35B' }
    ];
    var legend = D.CORE_PARTS.concat('ahyanan').map(function (pid) {
      var p = D.PARTS[pid];
      return '<li style="--c:' + p.color + '">' + A.icon(pid) + '<b>' + p.name + '</b><span>' + p.job + '</span></li>';
    }).join('');
    app.innerHTML =
      '<section class="home">' +
        '<div class="hero">' +
          '<div class="hero-bot">' + A.mascot(4, 'happy', 'charging') + '<div class="charge-badge" aria-hidden="true"><span id="chargePct">٠٪</span></div></div>' +
          '<div class="hero-talk">' +
            '<div class="bubble"><p class="bubble-hi">أهلًا' + nm + '! أنا «شحنة».</p>' +
            '<p>أنا بطارية جسمك. الفطور المتوازن يشحنني بأجزائه الأربعة، فأتعلم وألعب بنشاط!</p></div>' +
            '<ul class="legend" aria-label="أجزاء الفطور">' + legend + '</ul>' +
          '</div>' +
        '</div>' +
        '<h2 class="section-title"><span>مهماتي</span></h2>' +
        '<div class="missions">' + missions.map(function (m) {
          return '<article class="mission" style="--c:' + m.c + '">' +
            '<div class="awning awning-sm" aria-hidden="true"></div>' +
            '<div class="mission-art" aria-hidden="true">' + m.art.map(function (id) { return A.food(id); }).join('') + '</div>' +
            '<div class="mission-body"><span class="mission-num">' + ar(m.n) + '</span>' +
            '<h3>' + m.title + '</h3><p>' + m.desc + '</p>' +
            '<div class="mission-meta">' + A.stars(m.stars, 'النجوم: ' + ar(m.stars) + ' من ٣') + (m.note ? '<span class="mission-note">' + m.note + '</span>' : '') + '</div>' +
            '<button class="btn primary big" type="button" data-go="' + m.go + '">' + (m.stars ? 'العب مرة أخرى' : 'ابدأ المهمة') + '</button></div>' +
          '</article>';
        }).join('') + '</div>' +
        '<div class="home-foot">' +
          '<form class="name-form" id="nameForm" autocomplete="off">' +
            '<label for="nameInput">اسمي (اختياري)، ليظهر على بطاقتي المطبوعة:</label>' +
            '<div class="name-row"><input id="nameInput" maxlength="24" value="' + esc(store.name) + '" placeholder="اكتب اسمك الأول">' +
            '<button class="btn teal" type="submit">احفظ</button>' +
            (store.name ? '<button class="btn ghost" type="button" id="clearName">امسح الاسم</button>' : '') + '</div>' +
            '<small>يُحفظ الاسم في هذا الجهاز فقط. لا تجمع اللعبة أي بيانات.</small>' +
          '</form>' +
          '<button class="btn ghost small" type="button" id="resetAll">بدء جديد (مسح النجوم)</button>' +
        '</div>' +
      '</section>';

    // عدّاد الشحن من ٠٪ إلى ١٠٠٪ مع امتلاء المقاطع
    var pct = $('#chargePct'), steps = [0, 25, 50, 75, 100], i = 0;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) pct.textContent = '١٠٠٪';
    else (function step() {
      if (!document.body.contains(pct)) return;
      pct.textContent = ar(steps[i]) + '٪';
      if (i++ < 4) setTimeout(step, i === 1 ? 900 : 480);
    })();

    $('#nameForm').addEventListener('submit', function (e) {
      e.preventDefault();
      store.name = $('#nameInput').value.replace(/[<>]/g, '').trim().slice(0, 24);
      save(); S.play('drop');
      renderHome();
      toast(store.name ? 'حفظت اسمك في هذا الجهاز.' : 'لا يوجد اسم محفوظ.', 'ok', 2500);
    });
    var cn = $('#clearName');
    if (cn) cn.addEventListener('click', function () { store.name = ''; save(); renderHome(); toast('مسحت الاسم من هذا الجهاز.', 'ok', 2500); });
    $('#resetAll').addEventListener('click', function () {
      store.stars = { sort: 0, tray: 0, market: {} }; save(); renderHome(); toast('بدأنا من جديد. بالتوفيق!', 'ok', 2500);
    });
  }

  /* =====================================================
     المهمة ١: سفرة الفطور (فرز ١٢ طعامًا)
     ===================================================== */
  var sortS = null;
  var LEADS = ['لا بأس! ', 'قريب! ', 'فكّر معي: '];

  function renderSort() {
    setURL('sort');
    sortS = { order: shuffle(D.SORT_SET), placed: {}, mistakes: 0, selected: null, leadI: 0 };
    var zones = D.CORE_PARTS.map(function (pid) {
      var p = D.PARTS[pid];
      return '<div class="zone" role="button" tabindex="0" data-drop="' + pid + '" style="--c:' + p.color + '" aria-label="جزء ' + p.name + '">' +
        '<div class="zone-head">' + A.icon(pid) + '<span>' + p.name + '</span></div><div class="zone-items" data-list="' + pid + '"></div></div>';
    }).join('');
    app.innerHTML =
      '<section class="sort">' +
        coach('اسحب كل طعام إلى جزئه في السفرة، أو اضغط عليه ثم اضغط على الجزء.', 'calm',
          '<div class="progress" aria-label="التقدم"><b id="sortCount">٠</b><span>من ١٢</span></div>') +
        '<div class="sort-grid">' +
          '<div class="pool-wrap"><h2 class="mini-title">أطعمة الفطور</h2><div class="pool" id="pool">' +
            sortS.order.map(function (id) {
              var it = D.byId[id];
              return '<button class="token" type="button" data-drag data-id="' + id + '" aria-pressed="false">' + A.food(id) + '<span class="token-name">' + it.name + '</span></button>';
            }).join('') +
          '</div></div>' +
          '<div class="sufra-wrap"><h2 class="mini-title">السفرة</h2><div class="sufra">' + zones + '</div></div>' +
          '<div class="zone basket-zone" role="button" tabindex="0" data-drop="ahyanan" style="--c:' + D.PARTS.ahyanan.color + '" aria-label="سلة أحيانًا">' +
            '<div class="zone-head">' + A.basket() + '<span>سلة «أحيانًا»</span></div><div class="zone-items" data-list="ahyanan"></div></div>' +
        '</div>' +
      '</section>';
    var root = $('.sort');
    SOUQ_DRAG.attach(root, {
      itemSelector: '.token[data-drag]', zoneSelector: '.zone[data-drop]',
      tapSelector: '.token, .zone[data-drop]',
      onTap: sortTap,
      onStart: function (el) { S.play('pick'); selectToken(null); },
      onDrop: function (el, zone) { return dropSort(el.getAttribute('data-id'), zone.getAttribute('data-drop')); }
    });
    root.addEventListener('click', function (e) { // لوحة المفاتيح وأي نقر لم يعالج
      var el = e.target.closest('.token, .zone[data-drop]');
      if (el) sortTap(el);
    });
    root.addEventListener('keydown', function (e) {
      var z = e.target.closest('.zone[data-drop]');
      if (z && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); zoneActivate(z); }
    });
  }
  function sortTap(el) {
    if (el.classList.contains('token')) {
      S.play('pick');
      var id = el.getAttribute('data-id');
      selectToken(sortS.selected === id ? null : id);
    } else zoneActivate(el);
  }
  function zoneActivate(z) {
    if (!sortS.selected) { setCoach('اختر طعامًا أولًا، ثم اضغط على الجزء.', 'calm'); S.play('tap'); return; }
    var id = sortS.selected;
    var ok = dropSort(id, z.getAttribute('data-drop'));
    if (!ok) { var t = $('.token[data-id="' + id + '"]'); if (t) t.focus(); }
  }
  function selectToken(id) {
    sortS.selected = id;
    $$('.token:not(.gone)').forEach(function (t) {
      var on = t.getAttribute('data-id') === id;
      t.classList.toggle('selected', on);
      t.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    document.body.classList.toggle('has-selection', !!id);
    if (id) setCoach('اخترت <b>' + D.byId[id].name + '</b>. الآن اضغط على الجزء المناسب.', 'calm');
  }
  function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

  function dropSort(id, part) {
    var it = D.byId[id];
    var zone = $('.zone[data-drop="' + part + '"]');
    if (!it || sortS.placed[id]) return false;
    if (it.part !== part) {
      sortS.mistakes++;
      var lead = LEADS[sortS.leadI++ % LEADS.length];
      setCoach(lead + it.hint, 'hint');
      S.play('hint');
      shake(zone); shake($('.token[data-id="' + id + '"]'));
      return false;
    }
    sortS.placed[id] = part;
    // نخفي الملصق الآن ونحذفه بعد انتهاء اللمسة، حتى لا يضيع النقر التالي في متصفحات اللمس
    var tok = $('.token[data-id="' + id + '"]');
    if (tok) { tok.classList.add('gone'); setTimeout(function () { tok.remove(); }, 300); }
    selectToken(null);
    var list = $('[data-list="' + part + '"]');
    list.insertAdjacentHTML('beforeend', '<span class="placed" title="' + it.name + '">' + A.food(id) + '<span class="placed-name">' + it.name + '</span></span>');
    zone.classList.remove('glow'); void zone.offsetWidth; zone.classList.add('glow');
    var partDef = D.PARTS[part].def;
    setCoach('أحسنت! أضع <b>' + it.def + '</b> في <b>' + partDef + '</b> ' + it.because + '.', 'ok');
    S.play('drop');
    if (FX) FX.burst(zone, D.PARTS[part].color);
    var n = Object.keys(sortS.placed).length;
    $('#sortCount').textContent = ar(n);
    if (n === D.SORT_SET.length) setTimeout(finishSort, 700);
    else { var next = $('.token:not(.gone)'); if (next && document.activeElement === document.body) next.focus(); }
    return true;
  }
  function finishSort() {
    var m = sortS.mistakes;
    var stars = m <= 1 ? 3 : m <= 3 ? 2 : 1;
    store.stars.sort = Math.max(store.stars.sort, stars); save();
    S.play('success');
    if (FX) FX.confetti();
    var rows = D.CORE_PARTS.concat('ahyanan').map(function (pid) {
      var p = D.PARTS[pid];
      return '<li style="--c:' + p.color + '">' + A.icon(pid) + '<b>' + (pid === 'ahyanan' ? 'أحيانًا' : p.def) + '</b><span>' + p.job + '.</span></li>';
    }).join('');
    openModal(
      '<div class="modal-hero">' + A.mascot(4, 'wow', 'celebrate') + '</div>' +
      '<h2 id="modalTitle">رتّبت سفرة الفطور!</h2>' +
      A.stars(stars, 'حصلت على ' + ar(stars) + ' من ٣ نجوم') +
      '<p class="modal-sub">لكل جزء عمل في جسمي:</p><ul class="jobs">' + rows + '</ul>' +
      '<div class="modal-actions"><button class="btn primary" type="button" data-modal-close="next" data-autofocus>المهمة التالية: سوق الفريج</button>' +
      '<button class="btn ghost" type="button" data-modal-close="again">العب مرة أخرى</button></div>',
      { cls: 'wide', onClose: function (v) { if (v === 'next') go('market'); else if (v === 'again') go('sort'); } });
  }

  /* =====================================================
     ملصق البضاعة والأكشاك (مشترك بين المهمتين ٢ و٣)
     ===================================================== */
  function goodBtn(it, withPrice, count) {
    var label = withPrice ? 'اشترِ ' + it.name + ' بـ' + fils(it.price) : 'أضف ' + it.name;
    return '<button class="good" type="button" data-drag data-id="' + it.id + '" aria-label="' + label + '">' +
      (count ? '<span class="good-count" aria-hidden="true">×' + ar(count) + '</span>' : '') +
      A.food(it.id) + '<span class="good-name">' + it.name + '</span>' +
      (withPrice ? '<span class="tag"><span class="tag-hole"></span>' + fils(it.price) + '</span>' : '') + '</button>';
  }
  function stallsHTML(withPrice, cart) {
    var counts = {};
    cart.forEach(function (id) { counts[id] = (counts[id] || 0) + 1; });
    return '<div class="stalls">' + D.STALLS.map(function (st) {
      var items = D.ITEMS.filter(function (it) { return it.stall === st.id; });
      return '<section class="stall stall-' + st.id + '" style="--c:' + st.color + ';--cd:' + st.dark + '" aria-label="' + st.name + '">' +
        '<div class="awning" aria-hidden="true"></div>' +
        '<h3 class="stall-sign"><span>' + st.name + '</span></h3>' +
        '<div class="goods">' + items.map(function (it) { return goodBtn(it, withPrice, counts[it.id]); }).join('') + '</div></section>';
    }).join('') + '</div>';
  }
  function partsIn(cart) {
    var have = {};
    cart.forEach(function (id) { have[partOf(id)] = (have[partOf(id)] || 0) + 1; });
    return have;
  }
  function meterHTML(cart, big) {
    var have = partsIn(cart);
    var n = D.CORE_PARTS.filter(function (p) { return have[p]; }).length;
    var segs = D.CORE_PARTS.map(function (pid) {
      var p = D.PARTS[pid];
      return '<div class="mseg-cell ' + (have[pid] ? 'on' : '') + '" style="--c:' + p.color + '" data-part="' + pid + '">' + A.icon(pid) + '<span>' + p.name + '</span></div>';
    }).join('');
    var ah = have.ahyanan ? '<span class="ah-chip">' + A.icon('ahyanan') + 'أحيانًا: ' + ar(have.ahyanan) + '</span>' : '';
    return '<div class="meter ' + (n === 4 ? 'full' : '') + (big ? ' big' : '') + '" role="img" aria-label="شحنة الطاقة: ' + ar(n) + ' من ٤">' +
      '<div class="meter-head"><b>شحنة الطاقة</b><span class="meter-count">' + ar(n) + ' من ٤</span>' + ah + '</div>' +
      '<div class="meter-batt"><div class="meter-body">' + segs + '</div><div class="meter-cap"></div></div></div>';
  }
  function trayHTML(cart, emptyText, big) {
    var inner = cart.length
      ? cart.map(function (id, i) {
          var it = D.byId[id];
          return '<button class="tray-item" type="button" data-remove="' + i + '" aria-label="أزل ' + it.name + ' من الصينية">' + A.food(id) + '<span class="tray-name">' + it.name + '</span><span class="tray-x" aria-hidden="true">×</span></button>';
        }).join('')
      : '<p class="tray-empty">' + emptyText + '</p>';
    return '<div class="tray ' + (big ? 'big' : '') + '" data-drop="tray" aria-label="الصينية"><div class="tray-in">' + inner + '</div></div>';
  }

  /* =====================================================
     المهمة ٢: سوق الفريج
     ===================================================== */
  var shopS = null;
  var tips = { dates: false };
  var MAX_TRAY = 8, MAX_SAME = 3;

  function renderPicker() {
    setURL('market');
    shopS = null;
    app.innerHTML =
      '<section class="picker">' +
        coach('اختر بطاقة طلب، ثم تسوّق لها فطورًا متوازنًا من السوق.', 'calm') +
        '<div class="orders">' + D.ORDERS.map(function (o) {
          var s = +store.stars.market[o.id] || 0;
          return '<button class="ticket" type="button" data-card="' + o.id + '">' +
            '<span class="ticket-num">' + ar(o.id) + '</span>' + A.orderIcon(o.icon) +
            '<span class="ticket-title">' + o.title + '</span>' +
            '<span class="ticket-cond">' + o.cond + '</span>' +
            '<span class="ticket-foot"><span class="budget-chip">الميزانية: ' + fils(o.budget) + '</span>' +
            (s ? A.stars(s, 'أنجزتها: ' + ar(s) + ' من ٣ نجوم') : '') + '</span></button>';
        }).join('') + '</div>' +
      '</section>';
    $('.orders').addEventListener('click', function (e) {
      var t = e.target.closest('.ticket'); if (!t) return;
      S.play('pick');
      startShop(+t.getAttribute('data-card'));
      window.scrollTo(0, 0);
    });
  }

  function startShop(cardId) {
    var card = D.ORDERS.filter(function (o) { return o.id === cardId; })[0];
    if (!card) { renderPicker(); return; }
    shopS = { card: card, cart: [], attempts: 0, done: false };
    setURL('market', card.id);
    app.innerHTML =
      '<section class="shop">' +
        '<div class="shop-main">' +
          '<div class="order-banner">' + A.orderIcon(card.icon) +
            '<div class="ob-text"><span class="ob-kicker">بطاقة الطلب ' + ar(card.id) + '</span><b>' + card.title + '</b><span>' + card.cond + '</span></div>' +
            '<span class="budget-chip big">الميزانية: ' + fils(card.budget) + '</span>' +
            '<button class="btn ghost small" type="button" id="changeCard">غيّر البطاقة</button></div>' +
          '<p class="shop-hint">اضغط على الطعام لتشتريه، أو اسحبه إلى الصينية. اضغط على ما في الصينية لتعيده.</p>' +
          '<div id="stallsBox">' + stallsHTML(true, []) + '</div>' +
        '</div>' +
        '<aside class="panel" id="panel" aria-label="صينيتي والحساب"></aside>' +
        '<div class="dock" id="dock"></div>' +
      '</section>';
    $('#changeCard').addEventListener('click', function () { S.play('tap'); renderPicker(); window.scrollTo(0, 0); });
    wireShop(function (id) { buy(id); }, function () { renderShopPanel(); });
    renderShopPanel(true);
    if (card.allergy) {
      openModal('<div class="modal-hero">' + A.orderIcon('noegg') + '</div><h2 id="modalTitle">سلامة أولًا</h2>' +
        '<p class="modal-lead">اسأل صديقك عن حساسيته قبل أن تشاركه الطعام.</p>' +
        '<div class="modal-actions"><button class="btn primary" type="button" data-modal-close="ok" data-autofocus>فهمت</button></div>', { cls: 'safety' });
    }
  }

  // ربط الشراء بالنقر والسحب (للمهمتين ٢ و٣)
  function wireShop(onAdd, onChange) {
    var root = $('.shop');
    SOUQ_DRAG.attach(root, {
      itemSelector: '.good[data-drag]', zoneSelector: '[data-drop="tray"]',
      canDrag: function () { return window.innerWidth >= 760; },
      tapSelector: '.good',
      onTap: function (el) { onAdd(el.getAttribute('data-id'), el); },
      onStart: function () { S.play('pick'); },
      onDrop: function (el) { return onAdd(el.getAttribute('data-id')); }
    });
    root.addEventListener('click', function (e) {
      var g = e.target.closest('.good');
      if (g) { onAdd(g.getAttribute('data-id'), g); return; }
      var r = e.target.closest('[data-remove]');
      if (r) {
        var cart = current === 'tray' ? trayS.cart : shopS.cart;
        cart.splice(+r.getAttribute('data-remove'), 1);
        S.play('remove');
        onChange();
        refreshCounts(cart);
        return;
      }
      var dj = e.target.closest('[data-jump]');
      if (dj) { var p = $('#panel'); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
    // إظهار الشريط السفلي في الهاتف فقط عندما تكون اللوحة خارج الشاشة
    var panel = $('#panel'), dock = $('#dock');
    if (panel && dock && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { dock.classList.toggle('hide', en[0].isIntersecting); }, { threshold: 0.15 }).observe(panel);
    }
  }
  function refreshCounts(cart) {
    var counts = {};
    cart.forEach(function (id) { counts[id] = (counts[id] || 0) + 1; });
    $$('.good').forEach(function (g) {
      var id = g.getAttribute('data-id'), c = counts[id], b = $('.good-count', g);
      if (c) { if (!b) { g.insertAdjacentHTML('afterbegin', '<span class="good-count" aria-hidden="true"></span>'); b = $('.good-count', g); } b.textContent = '×' + ar(c); }
      else if (b) b.remove();
      g.classList.toggle('in-cart', !!c);
    });
  }
  function canAdd(cart, id) {
    if (cart.length >= MAX_TRAY) { toast('الصينية ممتلئة! أعد شيئًا أولًا.', 'hint', 2600); S.play('hint'); return false; }
    var same = cart.filter(function (x) { return x === id; }).length;
    if (same >= MAX_SAME) { toast('يكفي ' + ar(MAX_SAME) + ' من ' + D.byId[id].name + '.', 'hint', 2600); S.play('hint'); return false; }
    return true;
  }
  function floatPlus(el, text) {
    if (!el) return;
    var r = el.getBoundingClientRect();
    var f = document.createElement('span');
    f.className = 'float-plus'; f.textContent = text;
    f.style.left = (r.left + r.width / 2) + 'px'; f.style.top = (r.top + 10) + 'px';
    document.body.appendChild(f);
    setTimeout(function () { f.remove(); }, 900);
  }
  function datesTip(id) {
    if (id === 'tamr' && !tips.dates) {
      tips.dates = true;
      toast('<span class="toast-ic">' + A.food('tamr') + '</span><span><b>نصيحة التمر:</b> نزيل النواة ونأكل جالسين.</span>', 'tip', 5200);
    }
  }

  function buy(id, el) {
    var cart = shopS.cart;
    if (!canAdd(cart, id)) return false;
    var before = partsIn(cart);
    cart.push(id);
    S.play('coin');
    if (FX) FX.coins(el || $('.good[data-id="' + id + '"]'), 5);
    floatPlus(el || $('.good[data-id="' + id + '"]'), '+' + ar(D.byId[id].price));
    if (shopS.card.allergy && D.byId[id].egg) toast('تذكّر: صديقك عنده حساسية من البيض.', 'hint', 3600);
    else datesTip(id);
    renderShopPanel(false, before);
    refreshCounts(cart);
    return true;
  }

  function totalOf(cart) { return cart.reduce(function (s, id) { return s + D.byId[id].price; }, 0); }

  function renderShopPanel(first, before) {
    var cart = shopS.cart, card = shopS.card, total = totalOf(cart);
    var over = total > card.budget;
    var terms = cart.length
      ? cart.map(function (id) { return '<span class="term" style="--c:' + D.PARTS[partOf(id)].color + '">' + ar(D.byId[id].price) + '</span>'; }).join('<span class="op">+</span>') +
        '<span class="eq"><span class="op">=</span><b class="total ' + (over ? 'over' : '') + '">' + fils(total) + '</b></span>'
      : '<b class="total">٠ فلس</b>';
    var pct = Math.min(100, Math.round(total / card.budget * 100));
    var left = card.budget - total;
    var panel = $('#panel');
    panel.innerHTML =
      '<div class="panel-card">' +
        meterHTML(cart) +
        '<h3 class="panel-title">صينيتي</h3>' +
        trayHTML(cart, 'صينيتك فارغة. اضغط على طعام لتشتريه.') +
        '<div class="receipt" aria-live="polite"><h4>الحساب</h4><p class="sum-line">' + terms + '</p>' +
          '<div class="budget-bar ' + (over ? 'over' : '') + '"><span style="width:' + pct + '%"></span></div>' +
          '<p class="budget-line">الميزانية: ' + fils(card.budget) + '<span class="sep">·</span>' +
          (over ? '<b class="over">زاد المجموع بـ' + fils(-left) + '</b>' : 'الباقي: ' + fils(left)) + '</p></div>' +
        '<div class="panel-actions"><button class="btn primary big check-btn" type="button" id="checkBtn">تحقّق</button>' +
        '<button class="btn ghost" type="button" id="emptyBtn"' + (cart.length ? '' : ' disabled') + '>أفرغ الصينية</button></div>' +
      '</div>';
    $('#checkBtn').addEventListener('click', checkShop);
    $('#emptyBtn').addEventListener('click', function () { shopS.cart = []; S.play('remove'); renderShopPanel(); refreshCounts([]); });
    renderDock(cart, total, card.budget, over, true);
    pulseNew(before, cart);
  }
  function renderDock(cart, total, budget, over, withCheck) {
    var dock = $('#dock'); if (!dock) return;
    var have = partsIn(cart);
    dock.innerHTML =
      '<div class="dock-meter" aria-hidden="true">' + D.CORE_PARTS.map(function (pid) {
        return '<span class="dseg ' + (have[pid] ? 'on' : '') + '" style="--c:' + D.PARTS[pid].color + '">' + A.icon(pid) + '</span>';
      }).join('') + '</div>' +
      (budget ? '<span class="dock-total ' + (over ? 'over' : '') + '"><b>' + ar(total) + '</b> / ' + ar(budget) + '</span>' : '<span class="dock-total">' + ar(cart.length) + ' في الصينية</span>') +
      '<button class="btn teal small" type="button" data-jump>صينيتي (' + ar(cart.length) + ')</button>' +
      (withCheck ? '<button class="btn primary small" type="button" id="dockCheck">تحقّق</button>' : '');
    var dc = $('#dockCheck'); if (dc) dc.addEventListener('click', checkShop);
  }
  function pulseNew(before, cart) {
    if (!before) return;
    var now = partsIn(cart);
    D.CORE_PARTS.forEach(function (pid) {
      if (now[pid] && !before[pid]) {
        S.play('segment');
        $$('[data-part="' + pid + '"]').forEach(function (c) { c.classList.add('pulse'); if (FX) FX.sparkle(c); });
      }
    });
  }

  function missingPartHints(have, card) {
    var out = [];
    var hasMilk = shopS && shopS.cart.some(function (id) { return id === 'haleeb' || id === 'laban'; });
    var hasJuice = shopS && shopS.cart.some(function (id) { return id === 'aseer' || id === 'ghazi'; });
    if (!have.taqa) out.push(card && card.id === 5 ? 'ينقص جزء الطاقة: اختر خبزًا.' : 'ينقص جزء الطاقة: اختر خبزًا أو شوفانًا.');
    if (!have.bina) out.push(card && card.id === 2 ? 'ينقص جزء البناء: اختر جبنًا أو لبنة أو حليبًا.' : 'ينقص جزء البناء: اختر شيئًا من البروتين والألبان.');
    if (!have.wiqaya) out.push(card && card.id === 6 ? 'ينقص جزء الوقاية: اختر فاكهة.' : 'ينقص جزء الوقاية: اختر خضارًا أو فاكهة.');
    if (!have.maa) out.push(hasMilk ? 'ينقص جزء الماء: الحليب واللبن من البناء، فأضف ماءً.'
      : hasJuice ? 'ينقص جزء الماء: العصير والمشروب الغازي ليسا ماءً، فأضف ماءً.'
      : 'ينقص جزء الماء: أضف ماءً، فهو أفضل مشروب.');
    return out;
  }
  function namesOf(ids) {
    var seen = {}, out = [];
    ids.forEach(function (id) { if (!seen[id]) { seen[id] = 1; out.push(D.byId[id].def); } });
    return joinAnd(out);
  }

  function evaluate(card, cart) {
    var have = partsIn(cart), total = totalOf(cart), rows = [];
    var miss = missingPartHints(have, card);
    rows.push({ label: 'الأجزاء الأربعة: طاقة وبناء ووقاية وماء', ok: !miss.length, hints: miss });
    rows.push({ label: card.id === 3 ? 'ضمن الميزانية الصغيرة (' + fils(card.budget) + ')' : 'ضمن الميزانية (' + fils(card.budget) + ')',
      ok: total <= card.budget,
      hints: ['المجموع ' + fils(total) + '، وهو أكثر من الميزانية ' + fils(card.budget) + '. أعد شيئًا، أو اختر شيئًا أرخص.'] });
    var ah = cart.filter(function (id) { return partOf(id) === 'ahyanan'; });
    if (card.id === 4) {
      rows.push({ label: 'شرط البطاقة: بلا سكر مضاف', ok: !ah.length,
        hints: ['فطور بلا سكر مضاف: أعد ' + namesOf(ah) + '، واختر الماء أو الحليب بدلًا منها.'] });
    } else {
      if (card.id === 1) {
        var en = cart.filter(function (id) { return partOf(id) === 'taqa'; }).length;
        rows.push({ label: 'شرط البطاقة: شيئان من الطاقة', ok: en >= 2, hints: ['يوم الرياضة يحتاج طاقة أكثر: اختر شيئين من الطاقة.'] });
      } else if (card.id === 2) {
        rows.push({ label: 'شرط البطاقة: بلا بيض', ok: cart.indexOf('bayda') < 0, hints: ['صديقك عنده حساسية من البيض: أعد البيضة، واختر بناءً آخر مثل الجبن.'] });
      } else if (card.id === 5) {
        var spoon = cart.filter(function (id) { return !D.byId[id].hand; });
        rows.push({ label: 'شرط البطاقة: طعام يُؤكل باليد', ok: !spoon.length,
          hints: ['الحافلة لن تنتظر! ' + namesOf(spoon) + ' يحتاج إلى ملعقة وصحن، فاختر طعامًا يُؤكل باليد.'] });
      } else if (card.id === 6) {
        var veg = cart.filter(function (id) { return D.byId[id].kind === 'veg'; });
        var fruit = cart.filter(function (id) { return D.byId[id].kind === 'fruit'; });
        var h = veg.length ? 'أخوك لا يحب الخضار: أعد ' + namesOf(veg) + '، واختر فاكهة بدلًا منه.' : 'أخوك لا يحب الخضار: اختر فاكهة لجزء الوقاية، مثل الموز أو التفاحة.';
        rows.push({ label: 'شرط البطاقة: الوقاية من الفاكهة', ok: !veg.length && fruit.length > 0, hints: [h] });
      }
      rows.push({ label: 'بلا «أحيانًا»', ok: !ah.length,
        hints: ['في صينيتك ' + namesOf(ah) + ' من «أحيانًا». فطور المدرسة يكون بلا «أحيانًا»، فاختر بدلًا منها من الأجزاء الأربعة.'] });
    }
    return rows;
  }

  function checkShop() {
    var card = shopS.card, cart = shopS.cart;
    if (!cart.length) { toast('صينيتك فارغة. اشترِ فطورك أولًا.', 'hint', 2600); S.play('hint'); return; }
    shopS.attempts++;
    var rows = evaluate(card, cart);
    var allOk = rows.every(function (r) { return r.ok; });
    var list = '<ul class="checklist">' + rows.map(function (r) {
      return '<li class="' + (r.ok ? 'ok' : 'no') + '"><span class="ck" aria-hidden="true">' + (r.ok ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : '!') + '</span><div><b>' + r.label + '</b>' +
        (r.ok ? '' : r.hints.map(function (h) { return '<p>' + h + '</p>'; }).join('')) + '</div><span class="sr">' + (r.ok ? 'تحقّق' : 'لم يتحقق بعد') + '</span></li>';
    }).join('') + '</ul>';
    if (allOk) {
      var stars = shopS.attempts === 1 ? 3 : shopS.attempts === 2 ? 2 : 1;
      store.stars.market[card.id] = Math.max(+store.stars.market[card.id] || 0, stars); save();
      S.play('register'); setTimeout(function () { S.play('success'); }, 350);
      if (FX) setTimeout(FX.confetti, 300);
      $$('.mseg-cell').forEach(function (c) { c.classList.add('pulse'); });
      openModal(
        '<div class="modal-hero">' + A.mascot(4, 'wow', 'celebrate') + '</div>' +
        '<h2 id="modalTitle">صينية متوازنة! شحنة الطاقة ١٠٠٪</h2>' +
        A.stars(stars, 'حصلت على ' + ar(stars) + ' من ٣ نجوم') +
        '<p class="modal-sub">' + (shopS.attempts === 1 ? 'من المحاولة الأولى!' : 'نجحت في المحاولة ' + ['', 'الأولى', 'الثانية', 'الثالثة'][Math.min(shopS.attempts, 3)] + (shopS.attempts > 3 ? ' أو بعدها' : '') + '.') + '</p>' +
        list +
        '<p class="modal-lead small">اذكر لزملائك سببين لاختيارك.</p>' +
        '<div class="modal-actions"><button class="btn primary" type="button" data-modal-close="another" data-autofocus>بطاقة أخرى</button>' +
        '<button class="btn ghost" type="button" data-modal-close="tray">المهمة التالية: صينيتي للغد</button></div>',
        { cls: 'wide success', onClose: function (v) { if (v === 'another') { renderPicker(); window.scrollTo(0, 0); } else if (v === 'tray') go('tray'); } });
    } else {
      S.play('hint');
      openModal(
        '<div class="modal-hero">' + A.mascot(2, 'calm', '') + '</div>' +
        '<h2 id="modalTitle">لنحسّن الصينية معًا!</h2>' +
        '<p class="modal-sub">بقي القليل. انظر إلى التلميحات:</p>' + list +
        '<div class="modal-actions"><button class="btn primary" type="button" data-modal-close="ok" data-autofocus>حسنًا، سأعدّل</button></div>',
        { cls: 'wide fail' });
    }
  }

  /* =====================================================
     المهمة ٣: صينيتي للغد (بناء حر بلا ميزانية + طباعة)
     ===================================================== */
  var trayS = { cart: [], celebrated: false };
  function trayBalanced(cart) {
    var have = partsIn(cart);
    return D.CORE_PARTS.every(function (p) { return have[p]; }) && !have.ahyanan;
  }
  function renderTray() {
    setURL('tray');
    app.innerHTML =
      '<section class="shop tray-mode">' +
        '<div class="shop-main">' +
          coach('اختر فطورك لغدٍ: شيئًا من كل جزء. لا توجد ميزانية هنا!', 'calm') +
          '<div id="stallsBox">' + stallsHTML(false, trayS.cart) + '</div>' +
        '</div>' +
        '<aside class="panel" id="panel" aria-label="صينيتي للغد"></aside>' +
        '<div class="dock" id="dock"></div>' +
      '</section>';
    wireShop(function (id, el) {
      if (!canAdd(trayS.cart, id)) return false;
      var before = partsIn(trayS.cart);
      trayS.cart.push(id);
      S.play('drop');
      floatPlus(el || $('.good[data-id="' + id + '"]'), '+١');
      datesTip(id);
      renderTrayPanel(before);
      refreshCounts(trayS.cart);
      return true;
    }, function () { renderTrayPanel(); });
    renderTrayPanel();
    refreshCounts(trayS.cart);
  }
  function renderTrayPanel(before) {
    var cart = trayS.cart, have = partsIn(cart), ok = trayBalanced(cart);
    var msgs = [];
    if (!ok) {
      if (!cart.length) msgs.push('ابدأ باختيار شيء من الطاقة.');
      else {
        if (!have.taqa) msgs.push('أضف شيئًا من الطاقة.');
        if (!have.bina) msgs.push('أضف شيئًا من البناء.');
        if (!have.wiqaya) msgs.push('أضف خضارًا أو فاكهة للوقاية.');
        if (!have.maa) msgs.push('أضف ماءً، فهو أفضل مشروب.');
        if (have.ahyanan) msgs.push('صينية المدرسة بلا «أحيانًا»: أعد ما كان منها.');
      }
    }
    $('#panel').innerHTML =
      '<div class="panel-card">' +
        '<h3 class="panel-title">صينيتي للغد</h3>' +
        trayHTML(cart, 'صينيتك فارغة. اختر فطورك من السوق.', true) +
        meterHTML(cart) +
        '<div class="tray-status ' + (ok ? 'ok' : '') + '" aria-live="polite">' +
          (ok ? '<b>صينيتك متوازنة!</b> جاهزة للطباعة.' : msgs.map(function (m) { return '<p>' + m + '</p>'; }).join('')) + '</div>' +
        '<div class="panel-actions col">' +
          '<button class="btn primary big" type="button" id="printCard"' + (ok ? '' : ' disabled') + '>اطبع بطاقة «صينيتي للغد»</button>' +
          '<button class="btn teal" type="button" id="printCal">اطبع تقويم «أسبوع الفطور البطل»</button>' +
          '<button class="btn ghost" type="button" id="emptyTray"' + (cart.length ? '' : ' disabled') + '>أفرغ الصينية</button>' +
        '</div>' +
      '</div>';
    $('#printCard').addEventListener('click', function () { doPrint('card'); });
    $('#printCal').addEventListener('click', function () { doPrint('calendar'); });
    $('#emptyTray').addEventListener('click', function () { trayS.cart = []; trayS.celebrated = false; S.play('remove'); renderTrayPanel(); refreshCounts([]); });
    renderDock(cart, 0, 0, false, false);
    pulseNew(before, cart);
    if (ok && !trayS.celebrated) {
      trayS.celebrated = true;
      store.stars.tray = 3; save();
      S.play('success');
      if (FX) FX.confetti();
      toast('<span class="toast-ic">' + A.mascot(4, 'wow', '') + '</span><span><b>أحسنت!</b> صينيتك متوازنة. اطبع بطاقتك.</span>', 'ok', 4200);
    }
    if (!ok) trayS.celebrated = false;
  }

  /* ---------- الطباعة (A4) ---------- */
  var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
  function nameLine() {
    return '<p class="p-name"><b>الاسم:</b> ' + (store.name ? '<span class="p-filled">' + esc(store.name) + '</span>' : '<span class="p-line"></span>') + '</p>';
  }
  function buildPrint(kind) {
    var area = document.getElementById('printArea');
    if (kind === 'card') {
      var cart = trayS.cart;
      var boxes = D.CORE_PARTS.map(function (pid) {
        var p = D.PARTS[pid];
        var names = cart.filter(function (id) { return partOf(id) === pid; }).map(function (id) { return D.byId[id].name; });
        var uniq = names.filter(function (n, i) { return names.indexOf(n) === i; });
        return '<div class="p-box" style="--c:' + p.color + '"><div class="p-box-h">' + A.icon(pid) + '<b>' + p.name + '</b></div><p class="p-items">' + (uniq.join('، ') || '…') + '</p><p class="p-job">' + p.job + '.</p></div>';
      }).join('');
      area.innerHTML =
        '<div class="pcard">' +
          '<div class="p-awning"></div>' +
          '<header class="p-head"><div class="p-bot">' + A.mascot(4, 'happy') + '</div><div><h1>صينيتي للغد</h1><p>فطوري المتوازن قبل المدرسة</p></div></header>' +
          nameLine() +
          '<div class="p-tray"><div class="p-tray-in">' + cart.map(function (id) { return '<span class="p-food">' + A.food(id) + '<small>' + D.byId[id].name + '</small></span>'; }).join('') + '</div></div>' +
          '<div class="p-boxes">' + boxes + '</div>' +
          '<div class="p-pledge"><p>سأتناول فطوري جالسًا، وأبدأ يومي بشحنة كاملة!</p><p>سيساعدني في تحضيره: <span class="p-line short"></span></p></div>' +
          '<p class="p-foot">سوق الفطور · طاقة، بناء، وقاية، ماء</p>' +
        '</div>';
    } else {
      var head = D.CORE_PARTS.map(function (pid) { var p = D.PARTS[pid]; return '<th style="--c:' + p.color + '">' + A.icon(pid) + '<span>' + p.name + '</span></th>'; }).join('');
      var rows = DAYS.map(function (d) {
        return '<tr><th scope="row">' + d + '</th>' + D.CORE_PARTS.map(function (pid) { return '<td>' + A.icon(pid, 'colour-me') + '</td>'; }).join('') + '</tr>';
      }).join('');
      area.innerHTML =
        '<div class="pcal">' +
          '<div class="p-awning"></div>' +
          '<header class="p-head"><div class="p-bot">' + A.mascot(4, 'happy') + '</div><div><h1>أسبوع الفطور البطل</h1><p>لوّن كل جزء تناولته في فطورك قبل المدرسة.</p></div></header>' +
          nameLine() +
          '<table class="p-cal"><thead><tr><th>اليوم</th>' + head + '</tr></thead><tbody>' + rows + '</tbody></table>' +
          '<div class="p-note"><b>تذكّر:</b> هذا ليس سباقًا ولا مسابقة. لا بأس إن نقص جزء في يوم ما؛ فكل صباح فرصة جديدة.</div>' +
          '<div class="p-family"><b>عزيزي وليّ الأمر،</b> تعلّم طفلك أن الفطور المتوازن فيه أربعة أجزاء: طاقة وبناء ووقاية وماء. شاركه في اختيار فطوره مما يتوفر في البيت، ولوّنا الأجزاء معًا كل صباح.</div>' +
          '<p class="p-sign"><b>توقيع وليّ الأمر:</b> <span class="p-line"></span></p>' +
        '</div>';
    }
    document.body.setAttribute('data-print', kind);
  }
  function doPrint(kind) {
    S.play('tap');
    buildPrint(kind);
    setTimeout(function () { window.print(); }, 60);
  }

  /* ---------- البدء ---------- */
  var q = new URLSearchParams(location.search);
  var scr = q.get('screen');
  var map = { sort: 'sort', market: 'market', tray: 'tray', home: 'home' };
  go(map[scr] || 'home', { initial: true, card: scr === 'market' ? +q.get('card') || 0 : 0 });

  // واجهة صغيرة للاختبار والعرض (لا ترسل شيئًا)
  window.SOUQ_APP = { go: go, buildPrint: buildPrint, state: function () { return { sort: sortS, shop: shopS, tray: trayS, store: store }; } };
})();
