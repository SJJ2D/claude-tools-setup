/* ==========================================================
   أدوات مشتركة لأنشطة التربية الإسلامية · الصف الثاني
   G2.initActivity, G2.goTo, G2.complete, G2.award, G2.toast,
   G2.feedback, G2.sound, G2.confetti, G2.renderStars,
   G2.starsFor, G2.store, G2.shuffle, G2.makeDraggable
   ========================================================== */
(function () {
  "use strict";

  var PREFIX = "islamic-g2:";

  /* ---------- تخزين آمن ---------- */
  var store = {
    get: function (key, fallback) {
      try {
        var v = window.localStorage.getItem(PREFIX + key);
        return v === null ? fallback : JSON.parse(v);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { window.localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; }
      catch (e) { return false; }
    }
  };

  /* ---------- أدوات صغيرة ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  var AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR_DIGITS[d]; }); }
  var reduceMotion = false;
  try { reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  /* ---------- الأصوات (WebAudio بلا ملفات) ---------- */
  var audioCtx = null;
  var soundOn = store.get("sound", true);
  function ctx() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { audioCtx = new AC(); } catch (e) { return null; }
    }
    if (audioCtx.state === "suspended") { try { audioCtx.resume(); } catch (e) {} }
    return audioCtx;
  }
  function tone(freq, start, dur, type, vol) {
    var c = ctx(); if (!c) return;
    var t0 = c.currentTime + start;
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.08, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(c.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  function sound(kind) {
    if (!soundOn) return;
    try {
      if (kind === "ok") { tone(523.25, 0, .18, "triangle"); tone(659.25, .09, .2, "triangle"); tone(783.99, .18, .32, "triangle"); }
      else if (kind === "bad") { tone(311.13, 0, .2, "sine", .07); tone(261.63, .14, .32, "sine", .06); }
      else if (kind === "tap") { tone(880, 0, .07, "sine", .04); }
      else if (kind === "step") { tone(587.33, 0, .12, "triangle", .05); tone(783.99, .08, .18, "triangle", .05); }
      else if (kind === "win") {
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, i * .12, .35, "triangle", .07); });
        tone(1318.5, .55, .6, "sine", .05);
      }
    } catch (e) { /* لا شيء */ }
  }
  function setSound(on) {
    soundOn = !!on;
    store.set("sound", soundOn);
    var b = document.getElementById("soundToggle");
    if (b) {
      b.setAttribute("aria-pressed", soundOn ? "true" : "false");
      b.setAttribute("aria-label", soundOn ? "إيقاف الصوت" : "تشغيل الصوت");
      b.title = soundOn ? "إيقاف الصوت" : "تشغيل الصوت";
      b.innerHTML = soundOn ? ICON_SOUND_ON : ICON_SOUND_OFF;
    }
  }
  var ICON_SOUND_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  var ICON_SOUND_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/></svg>';

  /* ---------- رسالة عائمة ---------- */
  var toastTimer = null;
  function toast(msg, type) {
    var host = document.querySelector(".toast-host");
    if (!host) {
      host = document.createElement("div");
      host.className = "toast-host";
      host.innerHTML = '<div class="toast" role="status" aria-live="polite"></div>';
      document.body.appendChild(host);
    }
    var el = host.firstElementChild;
    var ico = type === "ok" ? "🌟" : type === "bad" ? "💡" : "📣";
    el.className = "toast toast--" + (type || "info");
    el.innerHTML = '<span class="t-ico" aria-hidden="true">' + ico + "</span><span></span>";
    el.lastChild.textContent = msg;
    void el.offsetWidth;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2600);
  }

  /* ---------- صندوق تغذية راجعة داخل السؤال ---------- */
  function feedback(el, type, html) {
    if (!el) return;
    var ico = type === "ok" ? "✅" : type === "bad" ? "🤔" : "💡";
    el.className = "feedback feedback--" + type + " show";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    el.innerHTML = '<span class="fb-ico" aria-hidden="true">' + ico + "</span><div>" + html + "</div>";
  }

  /* ---------- النجوم ---------- */
  var STAR_SVG = '<svg class="s" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"/></svg>';
  function starsFor(points, max) {
    if (!max) return 3;
    var r = points / max;
    return r >= 0.85 ? 3 : r >= 0.55 ? 2 : 1;
  }
  function renderStars(el, n) {
    if (!el) return;
    el.classList.add("stars");
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", "حصلتَ على " + ["", "نجمة واحدة", "نجمتين", "ثلاث نجوم"][n] + " من ثلاث");
    el.innerHTML = STAR_SVG + STAR_SVG + STAR_SVG;
    var s = el.querySelectorAll(".s");
    for (var i = 0; i < n; i++) s[i].classList.add("on");
  }

  /* ---------- قصاصات الاحتفال ---------- */
  function confetti() {
    if (reduceMotion) return;
    var cv = document.createElement("canvas");
    cv.className = "confetti-canvas";
    cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = window.innerWidth, H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    var c = cv.getContext("2d");
    c.scale(dpr, dpr);
    var colors = ["#e0a526", "#0f5e5a", "#f3d48a", "#7fbfb8", "#c2563f", "#2c6fa8"];
    var parts = [];
    for (var i = 0; i < 140; i++) {
      parts.push({
        x: W / 2 + (Math.random() - .5) * W * .3,
        y: H * .35 + (Math.random() - .5) * 40,
        vx: (Math.random() - .5) * 12,
        vy: -Math.random() * 12 - 4,
        r: Math.random() * 6 + 4,
        rot: Math.random() * 6.28,
        vr: (Math.random() - .5) * .3,
        col: colors[i % colors.length],
        shape: i % 3
      });
    }
    var t0 = performance.now();
    function frame(now) {
      var el = now - t0;
      c.clearRect(0, 0, W, H);
      parts.forEach(function (p) {
        p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
        c.globalAlpha = Math.max(0, 1 - el / 3200);
        c.fillStyle = p.col;
        if (p.shape === 0) c.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
        else if (p.shape === 1) { c.beginPath(); c.arc(0, 0, p.r / 2.2, 0, 6.28); c.fill(); }
        else { c.beginPath(); for (var k = 0; k < 5; k++) { var a = k * 1.2566 - 1.5708; c.lineTo(Math.cos(a) * p.r / 1.6, Math.sin(a) * p.r / 1.6); a += .628; c.lineTo(Math.cos(a) * p.r / 3.5, Math.sin(a) * p.r / 3.5); } c.closePath(); c.fill(); }
        c.restore();
      });
      if (el < 3300) requestAnimationFrame(frame); else cv.remove();
    }
    requestAnimationFrame(frame);
  }

  /* ---------- النقاط ---------- */
  var state = { points: 0, max: 0, activity: "", steps: [], current: 0, unlocked: 0, done: [] };
  function updatePoints(bump) {
    var el = document.getElementById("points");
    if (!el) return;
    var n = el.querySelector(".n");
    if (n) n.textContent = ar(state.points);
    el.setAttribute("aria-label", "نقاطك: " + ar(state.points));
    if (bump) { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
  }
  function award(n) { state.points += (n || 1); updatePoints(true); }
  function setMax(n) { state.max = n; }

  /* ---------- الخطوات وشريط التقدم ---------- */
  function initActivity(opts) {
    state.activity = opts.id;
    state.max = opts.maxPoints || 0;
    state.onEnter = opts.onEnter || function () {};
    var sections = $all(".step");
    state.steps = sections;
    state.done = sections.map(function () { return false; });
    var list = document.getElementById("progressSteps");
    if (list) {
      list.innerHTML = "";
      sections.forEach(function (sec, i) {
        var li = document.createElement("li");
        var b = document.createElement("button");
        b.type = "button";
        b.className = "step-chip";
        b.innerHTML = '<span class="num">' + ar(i + 1) + '</span><span class="lbl"></span>';
        b.querySelector(".lbl").textContent = sec.getAttribute("data-label") || "";
        b.setAttribute("aria-label", "الخطوة " + ar(i + 1) + ": " + (sec.getAttribute("data-label") || ""));
        b.addEventListener("click", function () { if (i <= state.unlocked) goTo(i); });
        li.appendChild(b);
        list.appendChild(li);
      });
    }
    $all("[data-next]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.disabled || b.getAttribute("aria-disabled") === "true") return;
        sound("step");
        complete(state.current);
        goTo(state.current + 1);
      });
    });
    $all("[data-prev]").forEach(function (b) {
      b.addEventListener("click", function () { goTo(state.current - 1); });
    });
    var sb = document.getElementById("soundToggle");
    if (sb) {
      setSound(soundOn);
      sb.addEventListener("click", function () { setSound(!soundOn); if (soundOn) sound("tap"); });
    }
    updatePoints(false);
    goTo(0, true);
  }
  function refreshChips() {
    var chips = $all("#progressSteps .step-chip");
    chips.forEach(function (b, i) {
      b.disabled = i > state.unlocked;
      b.classList.toggle("is-done", !!state.done[i]);
      if (i === state.current) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      if (state.done[i]) b.querySelector(".num").textContent = "✓"; else b.querySelector(".num").textContent = ar(i + 1);
    });
    var bar = document.querySelector(".progress-bar span");
    if (bar) {
      var n = state.done.filter(Boolean).length;
      bar.style.width = Math.round((n / Math.max(1, state.steps.length)) * 100) + "%";
    }
    var cur = chips[state.current];
    if (cur && cur.scrollIntoView) { try { cur.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) {} }
  }
  function goTo(i, silent) {
    if (i < 0 || i >= state.steps.length) return;
    if (i > state.unlocked) state.unlocked = i;
    state.current = i;
    var tst = document.querySelector(".toast.show");
    if (tst && !silent) tst.classList.remove("show");
    state.steps.forEach(function (s, k) { s.classList.toggle("is-active", k === i); });
    refreshChips();
    if (!silent) {
      var top = document.querySelector(".progress");
      window.scrollTo({ top: top ? Math.max(0, top.offsetTop) : 0, behavior: reduceMotion ? "auto" : "smooth" });
      var h = state.steps[i].querySelector("h2");
      if (h) { h.setAttribute("tabindex", "-1"); try { h.focus({ preventScroll: true }); } catch (e) {} }
    }
    state.onEnter(i, state.steps[i]);
  }
  function complete(i) {
    if (i === undefined) i = state.current;
    state.done[i] = true;
    if (state.unlocked < i + 1 && i + 1 < state.steps.length) state.unlocked = i + 1;
    var sec = state.steps[i];
    if (sec) $all("[data-next]", sec).forEach(function (b) { b.disabled = false; b.removeAttribute("aria-disabled"); });
    refreshChips();
  }
  function finish() {
    var stars = starsFor(state.points, state.max);
    var key = "best:" + state.activity;
    var best = store.get(key, 0);
    if (stars > best) store.set(key, stars);
    store.set("done:" + state.activity, true);
    return { stars: stars, points: state.points, max: state.max, best: Math.max(best, stars), prevBest: best };
  }

  /* ---------- السحب باللمس والفأرة (Pointer Events) ---------- */
  function makeDraggable(card, opts) {
    var startX = 0, startY = 0, dragging = false, ghost = null, pid = null, offX = 0, offY = 0, lastOver = null;
    function targetAt(x, y) {
      var el = document.elementFromPoint(x, y);
      return el ? el.closest(opts.targetSelector) : null;
    }
    card.addEventListener("pointerdown", function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      pid = e.pointerId; startX = e.clientX; startY = e.clientY; dragging = false;
      try { card.setPointerCapture(pid); } catch (er) {}
    });
    card.addEventListener("pointermove", function (e) {
      if (pid !== e.pointerId) return;
      var dx = e.clientX - startX, dy = e.clientY - startY;
      if (!dragging && Math.sqrt(dx * dx + dy * dy) > 6) {
        dragging = true;
        var r = card.getBoundingClientRect();
        offX = startX - r.left; offY = startY - r.top;
        ghost = card.cloneNode(true);
        ghost.removeAttribute("id");
        ghost.classList.add("dragging");
        ghost.style.width = r.width + "px";
        ghost.setAttribute("aria-hidden", "true");
        document.body.appendChild(ghost);
        card.style.visibility = "hidden";
      }
      if (dragging && ghost) {
        ghost.style.left = (e.clientX - offX) + "px";
        ghost.style.top = (e.clientY - offY) + "px";
        var over = targetAt(e.clientX, e.clientY);
        if (over !== lastOver) {
          if (lastOver) lastOver.classList.remove("over");
          if (over) over.classList.add("over");
          lastOver = over;
        }
      }
    });
    function end(e, cancelled) {
      if (pid !== e.pointerId) return;
      pid = null;
      if (lastOver) lastOver.classList.remove("over");
      var target = (!cancelled && dragging) ? targetAt(e.clientX, e.clientY) : null;
      lastOver = null;
      if (ghost) { ghost.remove(); ghost = null; }
      card.style.visibility = "";
      if (dragging && target && opts.onDrop) opts.onDrop(target);
      dragging = false;
    }
    card.addEventListener("pointerup", function (e) { end(e, false); });
    card.addEventListener("pointercancel", function (e) { end(e, true); });
  }

  window.G2 = {
    store: store, shuffle: shuffle, ar: ar, $: $, $all: $all,
    sound: sound, toast: toast, feedback: feedback,
    starsFor: starsFor, renderStars: renderStars, confetti: confetti,
    award: award, setMax: setMax, state: state,
    initActivity: initActivity, goTo: goTo, complete: complete, finish: finish,
    makeDraggable: makeDraggable, reduceMotion: reduceMotion
  };
})();
