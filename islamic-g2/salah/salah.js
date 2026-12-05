/* نشاط ٢: يوم يوسف مع الصلوات الخمس (أوقات الصلاة) */
(function () {
  "use strict";
  var G = window.G2, $ = G.$, $all = G.$all, ar = G.ar;
  function q(t) { return '<span class="q">﴿' + t + "﴾</span>"; }

  /* ======================================================
     ١) محاكاة الشمس والظل
     نموذج مبسّط: الشمس تتحرك من الشرق (يمين المشهد) إلى الغرب (يساره)
     على مسار مائل؛ أعلى ارتفاع لها ٧٥ درجة عند منتصف النهار.
     طول الظل = طول العصا ÷ ظل زاوية الارتفاع (مع مركّبة نحو الشمال).
     ====================================================== */
  var FAJR = 4.75, SUNRISE = 6, NOON = 12, SUNSET = 18, ISHA = 19.25;
  var BETA = 75 * Math.PI / 180, SB = Math.sin(BETA), CB = Math.cos(BETA);
  var T_ASR = 6 + 12 * (Math.PI - Math.asin(1 / (Math.SQRT2 * SB))) / Math.PI; /* لحظة: الظل = طول العصا */
  var EQ = 0.08;          /* هامش «الظل يساوي العصا» بالساعات (±٥ دقائق تقريباً) */
  var H = 72;             /* طول العصا بالبكسل */
  var BASE = { x: 350, y: 286 };
  var PALM = { x: 112, y: 256, h: 130 };
  var DEPTH = 0.35;       /* تقصير اتجاه العمق (الشمال) في الرسم */

  var slider = $("#time");
  function tOf(v) { return v / 20; }

  function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function mix(a, b, k) {
    var A = hex(a), B = hex(b);
    return "rgb(" + [0, 1, 2].map(function (i) { return Math.round(A[i] + (B[i] - A[i]) * k); }).join(",") + ")";
  }
  function keyed(frames, t) {           /* frames: [[t, value...]] */
    if (t <= frames[0][0]) return { a: frames[0], b: frames[0], k: 0 };
    for (var i = 0; i < frames.length - 1; i++) {
      if (t >= frames[i][0] && t <= frames[i + 1][0]) {
        return { a: frames[i], b: frames[i + 1], k: (t - frames[i][0]) / (frames[i + 1][0] - frames[i][0]) };
      }
    }
    var l = frames[frames.length - 1];
    return { a: l, b: l, k: 0 };
  }
  function numAt(frames, t) { var r = keyed(frames, t); return r.a[1] + (r.b[1] - r.a[1]) * r.k; }

  var SKY = [
    [3.5, "#07102a", "#0f1d40"], [4.6, "#0a1533", "#16264d"], [5.2, "#1b2b5e", "#6d5a8a"],
    [5.8, "#3e63a3", "#f2b98a"], [6.3, "#6fa6dc", "#f7d7a8"], [7.5, "#5fb0e8", "#cfe9f7"],
    [12, "#4aa6e6", "#bfe3f8"], [16.5, "#5aaee6", "#d6ecf6"], [17.5, "#6f9fcf", "#f6c48a"],
    [18, "#4b5f9a", "#f08a4b"], [18.5, "#2e3570", "#c4544a"], [19, "#1a2250", "#6b3150"],
    [19.3, "#0f1a40", "#1d2550"], [21.5, "#07102a", "#0f1d40"]
  ];
  var EAST = [[3.5, 0], [4.75, 0.05], [5.1, 0.6], [5.6, 1], [6.3, 0.45], [7, 0], [21.5, 0]];
  var WEST = [[3.5, 0], [17.5, 0], [18, 0.75], [18.6, 0.85], [19.0, 0.4], [19.25, 0], [21.5, 0]];
  var LIGHT = [[3.5, 0.28], [4.75, 0.3], [5.5, 0.5], [6, 0.72], [7, 1], [17, 1], [18, 0.75], [18.6, 0.5], [19.25, 0.32], [21.5, 0.28]];
  var NIGHT = [[3.5, 1], [4.75, 1], [5.4, 0.2], [5.8, 0], [18.8, 0], [19.3, 0.8], [19.6, 1], [21.5, 1]];

  function sun(t) {
    var f = Math.PI * (t - SUNRISE) / 12;
    var up = Math.sin(f) * SB;
    var ex = Math.cos(f);              /* موجب = الشمس في الشرق */
    var s = Math.sin(f) * CB;          /* نحو الجنوب */
    var ratio = up > 0.001 ? Math.sqrt(ex * ex + s * s) / up : Infinity;
    return { f: f, up: up, ex: ex, s: s, ratio: ratio };
  }

  function phaseOf(t) {
    if (t < FAJR) return "night";
    if (t < SUNRISE) return "fajr";
    if (t < 11.9) return "duha";
    if (t <= 12.05) return "zenith";
    if (t < T_ASR - EQ) return "dhuhr";
    if (t <= T_ASR + EQ) return "equal";
    if (t < SUNSET) return "asr";
    if (t < ISHA) return "maghrib";
    return "isha";
  }

  var DEF = {
    fajr: "صلاةُ الفجر: من طلوعِ الفجرِ (بدايةِ انتهاءِ الليل) إلى طلوعِ الشمس.",
    dhuhr: "صلاةُ الظهر: من زوالِ الشمسِ عن وسطِ السماءِ إلى أن يصيرَ ظلُّ الشيءِ مساويًا له في الطول.",
    asr: "صلاةُ العصر: من أن يزيدَ ظلُّ الشيءِ على مِثلِه (يصيرَ أطولَ منه) إلى غروبِ الشمس.",
    maghrib: "صلاةُ المغرب: من غروبِ الشمسِ إلى مغيبِ الشفقِ الأحمر.",
    isha: "صلاةُ العشاء: من مغيبِ الشفقِ الأحمرِ إلى طلوعِ الفجر."
  };
  var PHASE = {
    night: { name: "ما زالَ وقتُ العشاء", def: DEF.isha, obs: "ما زالَ الليل، والسماءُ مظلمة. انتظرْ ضوءَ الفجرِ في جهةِ الشرق." },
    fajr: { name: "وقتُ صلاةِ الفجر", def: DEF.fajr, obs: "الفجر: ضوءٌ ينتشرُ في جهةِ الشرق. الشمسُ لم تطلعْ بعد." },
    duha: { name: "لا صلاةَ مفروضةً الآن", def: "انتهى وقتُ الفجرِ بطلوعِ الشمس. ننتظرُ زوالَ الشمسِ عن وسطِ السماءِ لصلاةِ الظهر.", obs: "في الصباحِ يكونُ ظلُّ العصا طويلًا، ثم يقصرُ كلّما ارتفعتِ الشمس." },
    zenith: { name: "الشمسُ في وسطِ السماء", def: "عندما تميلُ الشمسُ قليلًا عن وسطِ السماءِ نحوَ الغرب (الزوال) يدخلُ وقتُ الظهر.", obs: "ظلُّ العصا الآن أقصرُ ما يكونُ في اليوم." },
    dhuhr: { name: "وقتُ صلاةِ الظهر", def: DEF.dhuhr, obs: "زوالُ الشمس: ميلُ الشمسِ عن وسطِ السماءِ نحوَ الغرب. ظلُّ العصا يطولُ شيئًا فشيئًا." },
    equal: { name: "انتهى وقتُ الظهر", def: "صارَ ظلُّ العصا مساويًا لطولِها، فانتهى وقتُ الظهر، وبعدَه يبدأُ وقتُ العصر.", obs: "انظرْ: طرفُ الظلِّ وصلَ إلى النقطةِ الذهبية." },
    asr: { name: "وقتُ صلاةِ العصر", def: DEF.asr, obs: "ظلُّ العصا صارَ أطولَ من العصا." },
    maghrib: { name: "وقتُ صلاةِ المغرب", def: DEF.maghrib, obs: "الشفقُ الأحمر: الحمرةُ الباقيةُ من آثارِ ضوءِ الشمسِ بعدَ الغروب." },
    isha: { name: "وقتُ صلاةِ العشاء", def: DEF.isha, obs: "غابَ الشفقُ الأحمرُ وأظلمتِ السماء." }
  };

  function shadowPath(bx, by, dx, dy, w0, w1) {
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var px = -dy / len, py = dx / len;
    var p = [
      [bx + px * w0, by + py * w0], [bx + dx + px * w1, by + dy + py * w1],
      [bx + dx - px * w1, by + dy - py * w1], [bx - px * w0, by - py * w0]
    ];
    return "M" + p.map(function (a) { return a[0].toFixed(1) + " " + a[1].toFixed(1); }).join(" L") + " Z";
  }

  var lastPhase = null;
  function render() {
    var t = tOf(+slider.value);
    var S = sun(t);
    var sk = keyed(SKY, t);
    $("#skyTop").setAttribute("stop-color", mix(sk.a[1], sk.b[1], sk.k));
    $("#skyBot").setAttribute("stop-color", mix(sk.a[2], sk.b[2], sk.k));
    $("#eastGlowRect").setAttribute("opacity", numAt(EAST, t).toFixed(3));
    $("#westGlowRect").setAttribute("opacity", numAt(WEST, t).toFixed(3));
    var night = numAt(NIGHT, t);
    $("#stars").setAttribute("opacity", night.toFixed(3));
    $("#moon").setAttribute("opacity", night.toFixed(3));
    var light = numAt(LIGHT, t);
    $("#land").style.filter = "brightness(" + light.toFixed(3) + ")";
    $("#sceneLabels").setAttribute("fill", light < 0.62 ? "#f4e6c8" : "#5a4220");

    /* الشمس */
    var sx = 300 + 262 * S.ex, sy = 250 - 210 * Math.sin(S.f);
    var sunVisible = sy < 275;
    ["#sun", "#sunHalo"].forEach(function (id) {
      var el = $(id);
      el.setAttribute("cx", sx.toFixed(1));
      el.setAttribute("cy", sy.toFixed(1));
      el.setAttribute("opacity", sunVisible ? 1 : 0);
    });
    var lowSun = Math.sin(S.f) < 0.35;
    $("#sun").setAttribute("fill", lowSun ? "#ffb347" : "#ffd34d");

    /* الظلال */
    var up = S.up;
    var hasShadow = up > 0.02;
    var shOpacity = hasShadow ? Math.min(1, (up - 0.02) / 0.18) * 0.62 : 0;
    if (hasShadow) {
      var k = H / up;
      var dx = -S.ex * k;
      var dy = -S.s * k * DEPTH;
      var len = Math.sqrt(dx * dx + dy * dy), maxLen = 520;
      if (len > maxLen) { dx *= maxLen / len; dy *= maxLen / len; }
      $("#stickShadow").setAttribute("d", shadowPath(BASE.x, BASE.y, dx, dy, 4.5, 3));
      var kp = PALM.h / H;
      var pdx = dx * kp, pdy = dy * kp;
      var pl = Math.sqrt(pdx * pdx + pdy * pdy);
      if (pl > 700) { pdx *= 700 / pl; pdy *= 700 / pl; }
      var tipx = PALM.x + pdx, tipy = PALM.y + pdy;
      var rx = 26, ry = 6;
      $("#palmShadow").setAttribute("d",
        shadowPath(PALM.x, PALM.y, pdx * 0.92, pdy * 0.92, 5, 3) +
        " M" + (tipx - rx).toFixed(1) + " " + tipy.toFixed(1) +
        " a" + rx + " " + ry + " 0 1 0 " + (2 * rx) + " 0 a" + rx + " " + ry + " 0 1 0 " + (-2 * rx) + " 0 Z");
      /* نقطة «طول العصا» على الظل */
      var r = S.ratio;
      var mx = BASE.x + (-S.ex * k) / r, my = BASE.y + (-S.s * k * DEPTH) / r;
      $("#lenDot").setAttribute("cx", mx.toFixed(1));
      $("#lenDot").setAttribute("cy", my.toFixed(1));
      $("#lenMark").setAttribute("opacity", r > 0.45 ? 1 : 0);
    } else {
      $("#lenMark").setAttribute("opacity", 0);
    }
    $("#stickShadow").setAttribute("opacity", shOpacity.toFixed(3));
    $("#palmShadow").setAttribute("opacity", (shOpacity * 0.38).toFixed(3));

    /* المؤشر */
    var SCALE = 2.5;
    var ratio = hasShadow ? S.ratio : 0;
    $("#barStick").style.width = (100 / SCALE) + "%";
    $("#meterEq").style.insetInlineStart = (100 / SCALE) + "%";
    $("#barShadow").style.width = (Math.min(ratio, SCALE) / SCALE * 100).toFixed(1) + "%";
    var v = $("#meterVerdict");
    if (!hasShadow) { v.textContent = "لا يوجدُ ظلٌّ للشمس الآن، فالشمسُ غائبة."; v.className = "meter-verdict v-none"; }
    else if (Math.abs(ratio - 1) <= 0.04) { v.textContent = "ظلُّ العصا يساوي طولَ العصا."; v.className = "meter-verdict v-equal"; }
    else if (ratio < 1) { v.textContent = "ظلُّ العصا أقصرُ من العصا."; v.className = "meter-verdict v-less"; }
    else { v.textContent = "ظلُّ العصا أطولُ من العصا" + (ratio > SCALE ? " بكثير." : "."); v.className = "meter-verdict v-more"; }

    /* بطاقة الوقت */
    var ph = phaseOf(t);
    if (ph !== lastPhase) {
      var P = PHASE[ph];
      $("#phaseCard").setAttribute("data-phase", ph);
      $("#phaseName").textContent = P.name;
      $("#phaseDef").textContent = P.def;
      $("#phaseObs").textContent = P.obs;
      lastPhase = ph;
    }
    slider.setAttribute("aria-valuetext", PHASE[ph].name + ". " + v.textContent);
    return ph;
  }

  /* المهمّات */
  var MISSIONS = [
    { id: "fajr", label: "الفجر", ask: "حرّكِ الشمسَ إلى وقتِ صلاةِ الفجر.", center: 5.4,
      ok: "أحسنت! هذا وقتُ الفجر: ضوءٌ ينتشرُ في جهةِ الشرق، والشمسُ لم تطلعْ بعد.",
      hint: "وقتُ الفجرِ يبدأُ حينَ يظهرُ ضوءٌ في جهةِ الشرق، وينتهي حينَ تطلعُ الشمس." },
    { id: "dhuhr", label: "الظهر", ask: "حرّكِ الشمسَ إلى وقتِ صلاةِ الظهر.", center: 13.4,
      ok: "ممتاز! زالتِ الشمسُ عن وسطِ السماءِ نحوَ الغرب، فدخلَ وقتُ الظهر.",
      hint: "وقتُ الظهرِ يبدأُ عندما تميلُ الشمسُ عن وسطِ السماءِ نحوَ الغرب، والظلُّ ما زالَ أقصرَ من العصا." },
    { id: "equal", label: "الظلّ = العصا", ask: "بعدَ الظهر، اجعلْ ظلَّ العصا مساويًا لطولِها تمامًا.", center: T_ASR,
      ok: "رائع! صارَ ظلُّ العصا مساويًا لطولِها، فانتهى وقتُ الظهر.",
      hint: "راقبِ المؤشرَ والنقطةَ الذهبية: حرّكِ الشمسَ ببطءٍ بعدَ الظهرِ حتى يصلَ طرفُ الظلِّ إلى النقطة. استعملْ زرَّي «قليلًا»." },
    { id: "asr", label: "العصر", ask: "حرّكِ الشمسَ إلى وقتِ صلاةِ العصر.", center: 16.4,
      ok: "أحسنت! ظلُّ العصا الآن أطولُ من العصا، فهذا وقتُ العصرِ حتى غروبِ الشمس.",
      hint: "وقتُ العصرِ حينَ يصيرُ ظلُّ العصا أطولَ منها، وينتهي بغروبِ الشمس." },
    { id: "maghrib", label: "المغرب", ask: "حرّكِ الشمسَ إلى وقتِ صلاةِ المغرب.", center: 18.6,
      ok: "ممتاز! غربتِ الشمس، وفي السماءِ شفقٌ أحمر: هذا وقتُ المغرب.",
      hint: "وقتُ المغربِ يبدأُ بعدَ غروبِ الشمس، ما دامتِ الحمرةُ في السماء." },
    { id: "isha", label: "العشاء", ask: "حرّكِ الشمسَ إلى وقتِ صلاةِ العشاء.", center: 20.3,
      ok: "أحسنت! غابَ الشفقُ الأحمرُ وأظلمتِ السماء: هذا وقتُ العشاء.",
      hint: "وقتُ العشاءِ يبدأُ بعدَ أن تغيبَ الحمرةُ من السماء." }
  ];
  var mIdx = 0;
  function renderMissions() {
    var list = $("#missionList");
    list.innerHTML = "";
    MISSIONS.forEach(function (m, i) {
      var li = document.createElement("li");
      li.className = i < mIdx ? "is-done" : i === mIdx ? "is-current" : "";
      li.innerHTML = '<span class="m-ico" aria-hidden="true">' + (i < mIdx ? "✓" : ar(i + 1)) + "</span><span></span>";
      li.lastChild.textContent = m.label;
      if (i < mIdx) li.setAttribute("aria-label", m.label + ": تمّت");
      list.appendChild(li);
    });
    $("#missionNow").textContent = mIdx < MISSIONS.length
      ? "المهمّة " + ar(mIdx + 1) + " من " + ar(MISSIONS.length) + ": " + MISSIONS[mIdx].ask
      : "أنهيتَ كلَّ المهمّات! يمكنك الاستمرارُ في التجربة، ثم اضغطْ «إلى يوم يوسف».";
  }
  function matches(m, ph) {
    if (m.id === "isha") return ph === "isha" || ph === "night";
    return ph === m.id;
  }
  function checkMission() {
    if (mIdx >= MISSIONS.length) return;
    var t = tOf(+slider.value);
    var ph = phaseOf(t);
    var m = MISSIONS[mIdx];
    var fb = $("#simFb");
    if (matches(m, ph)) {
      G.award(1); G.sound("ok");
      G.feedback(fb, "ok", m.ok);
      mIdx++;
      renderMissions();
      if (mIdx === MISSIONS.length) {
        G.complete(0);
        G.toast("أحسنت! عرفتَ أوقاتَ الصلواتِ الخمس.", "ok");
        G.confetti();
      }
    } else {
      var dir = t < m.center ? "قدِّمِ الشمسَ نحوَ الغرب." : "أرجِعِ الشمسَ نحوَ الشرق.";
      if (m.id === "isha" && t < FAJR) dir = "";
      G.feedback(fb, "info", "أنتَ الآن في: <b>" + PHASE[ph].name + "</b>. " + m.hint + " " + dir);
    }
  }

  slider.addEventListener("input", render);
  slider.addEventListener("change", function () { stopPlay(); checkMission(); });
  function nudge(d) {
    stopPlay();
    slider.value = Math.max(+slider.min, Math.min(+slider.max, +slider.value + d));
    render(); checkMission(); G.sound("tap");
  }
  $("#fwdBtn").addEventListener("click", function () { nudge(2); });
  $("#backBtn").addEventListener("click", function () { nudge(-2); });

  var playing = false, raf = 0, lastTs = 0, playV = 0;
  function stopPlay() {
    if (!playing) return;
    playing = false; cancelAnimationFrame(raf);
    var b = $("#playBtn");
    b.setAttribute("aria-pressed", "false");
    b.querySelector("span").textContent = "شغّلِ اليوم";
    b.querySelector("svg").innerHTML = '<path d="M17 5v14L6 12z"/>';
  }
  function step(ts) {
    if (!playing) return;
    var dt = lastTs ? (ts - lastTs) / 1000 : 0;
    lastTs = ts;
    playV += dt * 26;                      /* نحو ١٫٣ ساعة في الثانية */
    var v = playV;
    if (v >= +slider.max) { slider.value = slider.max; render(); stopPlay(); checkMission(); return; }
    slider.value = v; render();
    raf = requestAnimationFrame(step);
  }
  $("#playBtn").addEventListener("click", function () {
    if (playing) { stopPlay(); checkMission(); return; }
    if (+slider.value >= +slider.max - 2) slider.value = slider.min;
    playing = true; lastTs = 0; playV = +slider.value;
    var b = $("#playBtn");
    b.setAttribute("aria-pressed", "true");
    b.querySelector("span").textContent = "أوقفْ";
    b.querySelector("svg").innerHTML = '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>';
    G.sound("tap");
    raf = requestAnimationFrame(step);
  });

  /* ======================================================
     ٢) رتّب يوم يوسف
     ====================================================== */
  var PRAYERS = [
    { id: "fajr", name: "الفجر", time: "من طلوعِ الفجرِ إلى طلوعِ الشمس" },
    { id: "dhuhr", name: "الظهر", time: "من زوالِ الشمسِ عن وسطِ السماءِ إلى أن يصيرَ ظلُّ الشيءِ مساويًا له في الطول" },
    { id: "asr", name: "العصر", time: "من أن يزيدَ ظلُّ الشيءِ على مِثلِه إلى غروبِ الشمس" },
    { id: "maghrib", name: "المغرب", time: "من غروبِ الشمسِ إلى مغيبِ الشفقِ الأحمر" },
    { id: "isha", name: "العشاء", time: "من مغيبِ الشفقِ الأحمرِ إلى طلوعِ الفجر" }
  ];
  var ICONS = [
    '<svg class="s-ico" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#dbe9f6"/><path d="M34 28a11 11 0 0 1 22 0z" fill="#e0a526"/><path d="M30 28h30" stroke="#e0a526" stroke-width="3" stroke-linecap="round"/><rect x="6" y="38" width="52" height="11" rx="3" fill="#7fbfb8"/><rect x="6" y="31" width="15" height="10" rx="4" fill="#fff" stroke="#7fbfb8" stroke-width="2"/><path d="M8 49v8M56 44v13" stroke="#0f5e5a" stroke-width="4" stroke-linecap="round"/></svg>',
    '<svg class="s-ico" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#e3f1e6"/><circle cx="50" cy="12" r="6" fill="#ffd34d"/><path d="M8 28 32 14l24 14z" fill="#c2563f"/><rect x="12" y="28" width="40" height="28" fill="#f4ead6" stroke="#b79062" stroke-width="2"/><rect x="27" y="40" width="10" height="16" fill="#8a6a44"/><rect x="16" y="33" width="8" height="8" fill="#8cc8ee"/><rect x="40" y="33" width="8" height="8" fill="#8cc8ee"/><path d="M32 14V4" stroke="#555" stroke-width="2"/><path d="M32 4h11l-3 3.5 3 3.5H32z" fill="#e0a526"/></svg>',
    '<svg class="s-ico" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#fcecd6"/><circle cx="52" cy="20" r="5" fill="#f0a030"/><path d="M6 31 32 11l26 20" fill="none" stroke="#0f5e5a" stroke-width="4" stroke-linejoin="round"/><rect x="12" y="29" width="40" height="27" fill="#f4ead6" stroke="#b79062" stroke-width="2"/><ellipse cx="32" cy="46" rx="13" ry="5" fill="#fff" stroke="#7fbfb8" stroke-width="2"/><ellipse cx="32" cy="44.5" rx="7" ry="2.5" fill="#e08a1e"/></svg>',
    '<svg class="s-ico" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#f3b169"/><path d="M14 42a18 18 0 0 1 36 0z" fill="#d9603b"/><path d="M0 42h64v8a14 14 0 0 1-14 14H14A14 14 0 0 1 0 50z" fill="#a24a9a"/><path d="M10 49h44M18 56h28" stroke="#f3b169" stroke-width="2"/></svg>',
    '<svg class="s-ico" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#2b3f8f"/><path d="M38 10a13 13 0 1 0 11 20a10.5 10.5 0 1 1 -11 -20z" fill="#f6e3a1"/><circle cx="14" cy="14" r="2" fill="#fff"/><circle cx="22" cy="30" r="1.5" fill="#fff"/><circle cx="54" cy="44" r="1.5" fill="#fff"/><rect x="8" y="46" width="48" height="8" rx="3" fill="#7fbfb8"/></svg>'
  ];
  var DAY = [
    { txt: "يستيقظُ يوسفُ من النومِ قبلَ شروقِ الشمس.", p: "fajr", cue: "في أوّلِ الصباح", why: "يوسفُ استيقظَ قبلَ شروقِ الشمس" },
    { txt: "يوسفُ في المدرسة.", p: "dhuhr", cue: "في منتصفِ النهار", why: "يوسفُ في المدرسةِ بعدَ أن زالتِ الشمسُ عن وسطِ السماء" },
    { txt: "يعودُ يوسفُ إلى البيت، يتناولُ طعامَه، ويرتاحُ قليلًا.", p: "asr", cue: "بعدَ المدرسة", why: "يوسفُ عادَ إلى البيتِ وارتاح، وصارَ ظلُّ الأشياءِ أطولَ منها" },
    { txt: "غابتِ الشمس.", p: "maghrib", cue: "عندَ غروبِ الشمس", why: "الشمسُ غابتْ قبلَ قليل" },
    { txt: "آخرُ صلاةٍ يصلّيها يوسفُ قبلَ أن ينام.", p: "isha", cue: "في الليل", why: "هذه آخرُ صلاةٍ في اليوم" }
  ];
  function prayer(id) { return PRAYERS.filter(function (p) { return p.id === id; })[0]; }

  var orderNext = 0, orderFirst = true, matchNext = 0, matchFirst = true;
  function buildOrder() {
    var tl = $("#timeline");
    tl.innerHTML = "";
    DAY.forEach(function (d, i) {
      var li = document.createElement("li");
      li.className = "slot";
      li.innerHTML = '<span class="slot-num">' + ar(i + 1) + "</span>";
      li.setAttribute("aria-label", "المكان " + ar(i + 1) + ": فارغ");
      tl.appendChild(li);
    });
    var pool = $("#scenePool");
    pool.innerHTML = "";
    G.shuffle(DAY.map(function (d, i) { return i; })).forEach(function (i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "choice scene-card";
      b.setAttribute("data-i", i);
      b.innerHTML = ICONS[i] + '<span class="s-txt"></span>';
      b.querySelector(".s-txt").textContent = DAY[i].txt;
      b.addEventListener("click", function () { pickScene(i, b); });
      pool.appendChild(b);
    });
  }
  function pickScene(i, btn) {
    var fb = $("#orderFb");
    if (i === orderNext) {
      if (orderFirst) G.award(1);
      G.sound("ok");
      var slot = $all("#timeline .slot")[orderNext];
      slot.classList.add("filled");
      slot.innerHTML = '<span class="slot-num">' + ar(orderNext + 1) + "</span>" + ICONS[i] + '<span class="s-txt"></span>';
      slot.querySelector(".s-txt").textContent = DAY[i].txt;
      slot.setAttribute("aria-label", "المكان " + ar(orderNext + 1) + ": " + DAY[i].txt);
      btn.classList.add("placed");
      btn.disabled = true;
      G.feedback(fb, "ok", "صحيح! المشهدُ " + ar(orderNext + 1) + ": " + DAY[i].txt);
      orderNext++; orderFirst = true;
      if (orderNext === DAY.length) startMatchPhase();
    } else {
      orderFirst = false;
      G.sound("bad");
      btn.classList.remove("is-wrong"); void btn.offsetWidth; btn.classList.add("is-wrong");
      setTimeout(function () { btn.classList.remove("is-wrong"); }, 700);
      G.feedback(fb, "bad", "ليس الآن: هذا المشهدُ يأتي لاحقًا في يومِ يوسف. فكّرْ: ماذا يحدثُ " + DAY[orderNext].cue + "؟");
    }
  }
  function startMatchPhase() {
    $("#scenePool").classList.add("hidden");
    $("#prayerPick").classList.remove("hidden");
    $("#orderTask").textContent = "أحسنت! رتّبتَ اليوم. الآن اخترْ الصلاةَ المناسبةَ لكلِّ مشهد.";
    var box = $("#prayerBtns");
    box.innerHTML = "";
    PRAYERS.forEach(function (p) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "choice prayer-btn";
      b.innerHTML = '<span class="dot p-' + p.id + '" aria-hidden="true"></span><span></span>';
      b.lastChild.textContent = p.name;
      b.addEventListener("click", function () { pickPrayer(p, b); });
      box.appendChild(b);
    });
    askPrayer();
  }
  function askPrayer() {
    $all("#timeline .slot").forEach(function (s, k) { s.classList.toggle("asking", k === matchNext); });
    $("#pickQ").textContent = "المشهد " + ar(matchNext + 1) + ": «" + DAY[matchNext].txt + "» أيُّ صلاةٍ يصلّيها يوسفُ هنا؟";
    matchFirst = true;
  }
  function pickPrayer(p, btn) {
    var d = DAY[matchNext], fb = $("#orderFb");
    if (p.id === d.p) {
      if (matchFirst) G.award(1);
      G.sound("ok");
      var slot = $all("#timeline .slot")[matchNext];
      var tag = document.createElement("span");
      tag.className = "s-prayer p-" + p.id;
      tag.textContent = p.name;
      slot.appendChild(tag);
      slot.setAttribute("aria-label", slot.getAttribute("aria-label") + "، صلاة " + p.name);
      G.feedback(fb, "ok", "صحيح! " + d.why + "، فيصلّي <b>" + p.name + "</b>. وقتُها " + p.time + ".");
      matchNext++;
      if (matchNext === DAY.length) {
        $all("#timeline .slot").forEach(function (s) { s.classList.remove("asking"); });
        $("#prayerPick").classList.add("hidden");
        $("#orderTask").textContent = "رائع! هذا يومُ يوسفَ مع الصلواتِ الخمس.";
        G.complete(1);
        G.toast("أحسنت! أكملتَ يومَ يوسف.", "ok");
      } else askPrayer();
    } else {
      matchFirst = false;
      G.sound("bad");
      btn.classList.remove("is-wrong"); void btn.offsetWidth; btn.classList.add("is-wrong");
      setTimeout(function () { btn.classList.remove("is-wrong"); }, 700);
      G.feedback(fb, "bad", "صلاةُ " + p.name + " وقتُها " + p.time + ". أمّا هنا ف" + d.why + ". جرّبْ مرّةً أخرى.");
    }
  }

  /* ======================================================
     ٣) صِل الصلاة بوقتها
     ====================================================== */
  var selP = null, selT = null, matched = {}, pairFirst = {};
  function buildMatch() {
    var cp = $("#colPrayers"), ct = $("#colTimes");
    PRAYERS.forEach(function (p) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "choice match-item"; b.setAttribute("data-p", p.id);
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<span></span>';
      b.firstChild.textContent = "صلاة " + p.name;
      b.addEventListener("click", function () { selectSide("p", p.id, b); });
      cp.appendChild(b);
      pairFirst[p.id] = true;
    });
    G.shuffle(PRAYERS).forEach(function (p) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "choice match-item"; b.setAttribute("data-t", p.id);
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<span></span>';
      b.firstChild.textContent = p.time;
      b.addEventListener("click", function () { selectSide("t", p.id, b); });
      ct.appendChild(b);
    });
  }
  function selectSide(side, id, btn) {
    if (btn.disabled) return;
    G.sound("tap");
    var col = side === "p" ? "#colPrayers" : "#colTimes";
    $all(col + " .match-item").forEach(function (o) {
      o.classList.toggle("is-selected", o === btn); o.setAttribute("aria-pressed", o === btn ? "true" : "false");
    });
    if (side === "p") selP = id; else selT = id;
    var fb = $("#matchFb");
    if (selP && selT) {
      var pb = $('#colPrayers [data-p="' + selP + '"]'), tb = $('#colTimes [data-t="' + selT + '"]');
      if (selP === selT) {
        var p = prayer(selP);
        if (pairFirst[selP]) G.award(1);
        G.sound("ok");
        [pb, tb].forEach(function (b) {
          b.classList.remove("is-selected"); b.classList.add("is-correct"); b.disabled = true; b.setAttribute("aria-pressed", "false");
          var tag = document.createElement("span");
          tag.className = "pair-tag p-" + p.id; tag.textContent = "✓"; tag.setAttribute("aria-hidden", "true");
          b.appendChild(tag);
        });
        matched[selP] = true;
        G.feedback(fb, "ok", "صحيح! وقتُ صلاةِ " + p.name + ": " + p.time + ".");
        if (Object.keys(matched).length === PRAYERS.length) {
          G.complete(2);
          G.toast("ممتاز! وصلتَ كلَّ صلاةٍ بوقتِها.", "ok");
        }
      } else {
        pairFirst[selP] = false;
        G.sound("bad");
        [pb, tb].forEach(function (b) { b.classList.remove("is-selected"); b.classList.add("is-wrong"); b.setAttribute("aria-pressed", "false"); });
        setTimeout(function () { pb.classList.remove("is-wrong"); tb.classList.remove("is-wrong"); }, 700);
        G.feedback(fb, "bad", "لا، هذا الوقتُ هو وقتُ <b>صلاةِ " + prayer(selT).name + "</b>. أمّا صلاةُ " + prayer(selP).name + " فابحثْ عن وقتٍ آخر.");
      }
      selP = null; selT = null;
    } else {
      G.feedback(fb, "info", side === "p" ? "اخترتَ صلاةَ " + prayer(id).name + ". الآن اضغطْ على وقتِها في العمود (ب)." : "الآن اضغطْ على الصلاةِ التي لها هذا الوقتُ في العمود (أ).");
    }
  }

  /* ======================================================
     ٤) الموقف
     ====================================================== */
  var SIT = [
    { t: "تعالَوا نصلِّ العصرَ الآنَ في وقتِها، ثم نُكملُ اللعب.", kind: "ok",
      fb: "أحسنتَ النصيحة! الصلاةُ في وقتِها أوّلًا، ثم اللعب. قالَ اللهُ تعالى: " + q("إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا") + "." },
    { t: "أكملوا اللعبَ حتى تغربَ الشمس، ثم صلّوا العصر.", kind: "bad",
      fb: "ليستْ هذه النصيحةَ الصحيحة: وقتُ العصرِ ينتهي بغروبِ الشمس، ولا يجوزُ تأخيرُ الصلاةِ عن وقتِها." },
    { t: "العبوا الآن، وصلّوا العصرَ مع صلاةِ العشاء.", kind: "bad",
      fb: "ليستْ هذه النصيحةَ الصحيحة: لكلِّ صلاةٍ وقتٌ خاصٌّ بها، ووقتُ العصرِ ينتهي قبلَ العشاءِ بوقتٍ طويل." },
    { t: "أذهبُ إلى المسجدِ وحدي، ولا أقولُ لهم شيئًا.", kind: "half",
      fb: "ذهابُك إلى الصلاةِ في وقتِها عملٌ حسن، لكنَّ الأفضلَ أن تنصحَ زملاءَك بلطفٍ ليصلّوا معك. جرّبْ مرّةً أخرى." }
  ];
  var sitFirst = true;
  function buildSit() {
    var box = $("#sitChoices");
    G.shuffle(SIT).forEach(function (o) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "choice";
      b.innerHTML = '<span></span><span class="mark" aria-hidden="true"></span>';
      b.firstChild.textContent = o.t;
      b.addEventListener("click", function () {
        var fb = $("#sitFb");
        if (o.kind === "ok") {
          if (sitFirst) G.award(1);
          G.sound("ok");
          b.classList.add("is-correct"); b.querySelector(".mark").textContent = "✓";
          $all("#sitChoices .choice").forEach(function (x) { x.disabled = true; });
          G.feedback(fb, "ok", o.fb);
          G.complete(3);
        } else {
          sitFirst = false;
          G.sound("bad");
          b.classList.add("is-wrong"); b.disabled = true; b.querySelector(".mark").textContent = "✗";
          G.feedback(fb, o.kind === "half" ? "info" : "bad", o.fb);
        }
      });
      box.appendChild(b);
    });
  }

  /* ======================================================
     ٥) أوقات اليوم في البحرين
     ====================================================== */
  $("#bhCheck").addEventListener("click", function () {
    var on = this.getAttribute("aria-pressed") !== "true";
    this.setAttribute("aria-pressed", on ? "true" : "false");
    if (on) {
      G.sound("ok");
      G.feedback($("#bhFb"), "ok", "ممتاز! نأخذُ أوقاتَ الصلاةِ من تقويمِ البحرين، لأنَّها تتغيّرُ قليلًا من يومٍ إلى يوم.");
      G.complete(4);
    } else {
      $("#bhFb").className = "feedback";
    }
  });

  /* ======================================================
     ٦) الختام
     ====================================================== */
  function showEnd() {
    var r = G.finish();
    G.complete(5);
    G.renderStars($("#endStars"), r.stars);
    var msg = "جمعتَ " + ar(r.points) + " نقطةً من " + ar(r.max) + ".";
    if (r.stars < 3) msg += " يمكنك إعادةُ النشاطِ لتجمعَ نجومًا أكثر.";
    $("#endScore").textContent = msg;
    G.sound("win");
    G.confetti();
  }
  $("#restart").addEventListener("click", function () { window.location.reload(); });

  var MAX = MISSIONS.length + DAY.length * 2 + PRAYERS.length + 1;
  G.initActivity({
    id: "salah",
    maxPoints: MAX,
    onEnter: function (i) { if (i !== 0) stopPlay(); if (i === 5) showEnd(); }
  });
  renderMissions();
  render();
  buildOrder();
  buildMatch();
  buildSit();

  /* للاختبار الآلي فقط: ضبط الوقت مباشرة */
  window.__salahSim = { setT: function (t) { slider.value = Math.round(t * 20); render(); return phaseOf(t); }, T_ASR: T_ASR, check: checkMission };
})();
