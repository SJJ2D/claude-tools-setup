/* نشاط ٤: رحلتي إلى المسجد (آداب المسجد) */
(function () {
  "use strict";
  var G = window.G2, $ = G.$, $all = G.$all, ar = G.ar;

  var DUA_IN = "بِسْمِ اللَّهِ، وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ";
  var DUA_OUT = "بِسْمِ اللَّهِ، وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ";
  var SVGNS = "http://www.w3.org/2000/svg";

  /* ---------- ١) الخريطة ---------- */
  var STATIONS = [
    { t: 0.0, name: "البيت", ico: "💧", cap: "في البيت: أتوضّأُ قبلَ ذهابي إلى المسجد." },
    { t: 0.5, name: "الطريق", ico: "🚶", cap: "في الطريق: أمشي إلى المسجدِ بهدوء." },
    { t: 0.86, name: "الباب", ico: "🚪", cap: "عند الباب: أدخلُ المسجدَ مقدّمًا رجلي اليمنى، وأقولُ دعاءَ الدخول." },
    { t: 1.0, name: "المسجد", ico: "🕌", cap: "في المسجد: أصلّي ركعتين تحيّةَ المسجد، ثم أجلسُ بهدوءٍ ووقار." }
  ];
  var walkPath = $("#walkPath"), walker = $("#yusufWalker"), pinsG = $("#pins");
  var pathLen = walkPath.getTotalLength();
  var walkerT = 0, walkAnim = null, visited = {};
  function placeWalker(t) {
    var p = walkPath.getPointAtLength(pathLen * t);
    walker.setAttribute("transform", "translate(" + p.x.toFixed(1) + " " + p.y.toFixed(1) + ")");
    walkerT = t;
  }
  STATIONS.forEach(function (s, i) {
    var p = walkPath.getPointAtLength(pathLen * s.t);
    var g = document.createElementNS(SVGNS, "g");
    g.setAttribute("class", "pin");
    g.setAttribute("transform", "translate(" + p.x.toFixed(1) + " " + Math.min(p.y + 24, 300).toFixed(1) + ")");
    g.innerHTML = '<circle r="17" fill="#0f5e5a" stroke="#fff" stroke-width="3"/><text y="7" fill="#fff">' + ar(i + 1) + "</text>";
    pinsG.appendChild(g);
    var li = document.createElement("li");
    var b = document.createElement("button");
    b.type = "button";
    b.className = "choice station-btn";
    b.innerHTML = '<span class="snum">' + ar(i + 1) + "</span><span></span>";
    b.lastChild.textContent = s.name;
    b.setAttribute("aria-label", "المحطّة " + ar(i + 1) + ": " + s.name);
    b.addEventListener("click", function () { goStation(i); });
    li.appendChild(b);
    $("#stations").appendChild(li);
  });
  function goStation(i) {
    var s = STATIONS[i];
    G.sound("tap");
    cancelAnimationFrame(walkAnim);
    var from = walkerT, to = s.t;
    var pins = $all(".pin", pinsG), btns = $all(".station-btn");
    pins.forEach(function (p, k) { p.classList.toggle("current", k === i); });
    function arrive() {
      placeWalker(to);
      visited[i] = true;
      pins[i].classList.add("visited");
      btns[i].classList.add("visited");
      var cap = $("#stationCap");
      cap.innerHTML = '<span class="cap-ico" aria-hidden="true">' + s.ico + "</span><span></span>";
      cap.lastChild.textContent = s.cap;
      if (Object.keys(visited).length === STATIONS.length) {
        G.complete(0);
        G.sound("ok");
        G.toast("وصلَ يوسفُ إلى المسجد! هيّا نرتّبُ الآداب.", "ok");
      }
    }
    if (G.reduceMotion || Math.abs(to - from) < 0.001) { arrive(); return; }
    var dur = Math.max(500, Math.abs(to - from) * 2600), t0 = performance.now();
    function frame(now) {
      var k = Math.min(1, (now - t0) / dur);
      var e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      placeWalker(from + (to - from) * e);
      walker.firstElementChild.setAttribute("y", String(-70 - Math.abs(Math.sin(k * Math.PI * 10)) * 3));
      if (k < 1) walkAnim = requestAnimationFrame(frame); else { walker.firstElementChild.setAttribute("y", "-70"); arrive(); }
    }
    walkAnim = requestAnimationFrame(frame);
  }
  placeWalker(0);

  /* ---------- ٢) رتّب الآداب ---------- */
  function ico(inner) { return '<svg viewBox="0 0 64 64" aria-hidden="true">' + inner + "</svg>"; }
  var ADAB = [
    { t: "أتوضّأُ قبلَ ذهابي إلى المسجد.", hint: "أوّلُ أدبٍ يكونُ في البيت، قبلَ أن أخرج.",
      i: ico('<path d="M10 18h26a6 6 0 0 1 6 6v6h-8v-4H10z" fill="#7a8a99"/><rect x="14" y="11" width="7" height="8" rx="2" fill="#5c6b78"/><g fill="#3b8fd8"><path d="M38 36c0 4-3.5 6-3.5 9a3.5 3.5 0 0 0 7 0c0-3-3.5-5-3.5-9z"/><path d="M48 44c0 3-2.5 4.5-2.5 6.5a2.5 2.5 0 0 0 5 0c0-2-2.5-3.5-2.5-6.5z"/><path d="M28 46c0 3-2.5 4.5-2.5 6.5a2.5 2.5 0 0 0 5 0c0-2-2.5-3.5-2.5-6.5z"/></g>') },
    { t: "أمشي إلى المسجدِ بهدوء.", hint: "بعدَ الوضوءِ أخرجُ من البيت، وأكونُ في الطريق.",
      i: ico('<g fill="#0f5e5a"><ellipse cx="18" cy="52" rx="5" ry="8"/><ellipse cx="32" cy="40" rx="5" ry="8"/><ellipse cx="20" cy="27" rx="5" ry="8"/></g><g fill="#0f5e5a" opacity=".45"><ellipse cx="34" cy="14" rx="4.5" ry="7"/></g><path d="M44 30h12v22H44z" fill="#f7f1e3" stroke="#0f5e5a" stroke-width="2"/><path d="M44 30a6 6 0 0 1 12 0" fill="#0f5e5a"/>') },
    { t: "أدخلُ المسجدَ مقدّمًا رجلي اليمنى قائلًا الدعاء.", hint: "حين أصلُ إلى بابِ المسجدِ وأدخلُه.",
      i: ico('<path d="M8 60V26a17 17 0 0 1 34 0v34z" fill="#8a5a3a"/><path d="M14 60V28a11 11 0 0 1 22 0v32z" fill="#b8323a"/><path d="M62 44H46m6-6-6 6 6 6" stroke="#2e8b57" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="54" y="22" font-family="Tajawal,sans-serif" font-weight="800" font-size="11" text-anchor="middle" fill="#2e8b57">يمنى</text>') },
    { t: "أصلّي ركعتين تحيّةَ المسجد.", hint: "أوّلُ ما أفعلُه بعد أن أدخلَ المسجد.",
      i: ico('<rect x="12" y="50" width="34" height="10" rx="2" fill="#2c6fa8"/><use href="#kid" x="17" y="4" width="24" height="54"/><circle cx="52" cy="14" r="9" fill="#e0a526"/><text x="52" y="19" font-family="Tajawal,sans-serif" font-weight="800" font-size="13" text-anchor="middle" fill="#3a2a05">٢</text>') },
    { t: "أجلسُ بهدوءٍ ووقار، وأذكرُ اللهَ، وأقرأُ القرآنَ إلى أن تُقامَ الصلاة.", hint: "بعدَ تحيّةِ المسجدِ أنتظرُ إقامةَ الصلاة.",
      i: ico('<path d="M14 56 L32 36 L50 56" stroke="#8a5a3a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M10 36 Q21 29 32 36 Q43 29 54 36 V42 Q43 35 32 42 Q21 35 10 42 Z" fill="#0f5e5a"/><path d="M13 34 Q22 28 31 33 V39 Q22 33 13 38Z M33 33 Q42 28 51 34 V38 Q42 33 33 39Z" fill="#fff"/><g fill="#e0a526"><circle cx="20" cy="16" r="3"/><circle cx="32" cy="10" r="3"/><circle cx="44" cy="16" r="3"/></g>') },
    { t: "أحافظُ على نظافةِ المسجد.", hint: "أحافظُ على المسجدِ نظيفًا وأنا فيه، قبلَ أن أخرج.",
      i: ico('<rect x="18" y="26" width="26" height="32" rx="3" fill="#2e8b57"/><rect x="15" y="20" width="32" height="7" rx="3" fill="#1f6f47"/><path d="M26 32v20M31 32v20M36 32v20" stroke="#1f6f47" stroke-width="2.5"/><g fill="#e0a526"><path d="M53 8l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M10 6l1.4 3.6 3.6 1.4-3.6 1.4L10 16l-1.4-3.6L5 11l3.6-1.4z"/></g>') },
    { t: "أخرجُ من المسجدِ مقدّمًا رجلي اليسرى قائلًا الدعاء.", hint: "آخرُ أدبٍ يكونُ عندَ الخروجِ من المسجد.",
      i: ico('<path d="M22 60V26a17 17 0 0 1 34 0v34z" fill="#8a5a3a"/><path d="M28 60V28a11 11 0 0 1 22 0v32z" fill="#a9dcf2"/><path d="M34 44H6m6-6-6 6 6 6" stroke="#c2563f" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="12" y="22" font-family="Tajawal,sans-serif" font-weight="800" font-size="11" text-anchor="middle" fill="#c2563f">يسرى</text>') }
  ];
  var slots = [null, null, null, null, null, null, null];
  var locked = [false, false, false, false, false, false, false];
  var orderChecked = false, orderDone = false, targetSlot = -1, poolOrder = G.shuffle(ADAB.map(function (_, i) { return i; }));
  var suppressClick = false;

  function cardHTML(i) { return '<span class="aic">' + ADAB[i].i + '</span><span class="atx"></span>'; }
  function makeCard(i, fromSlot) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "adab-card";
    b.innerHTML = cardHTML(i);
    b.querySelector(".atx").textContent = ADAB[i].t;
    b.setAttribute("data-i", String(i));
    var moved = false, sx = 0, sy = 0;
    b.addEventListener("pointerdown", function (e) { moved = false; sx = e.clientX; sy = e.clientY; });
    b.addEventListener("pointermove", function (e) { if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 8) moved = true; });
    b.addEventListener("click", function (e) {
      if (moved || suppressClick) { moved = false; suppressClick = false; return; }
      if (fromSlot >= 0) returnToPool(fromSlot); else placeCard(i, -1);
    });
    G.makeDraggable(b, {
      targetSelector: ".odrop, .pool",
      onDrop: function (target) {
        suppressClick = true;
        setTimeout(function () { suppressClick = false; }, 80);
        if (target.classList.contains("pool")) { if (fromSlot >= 0) returnToPool(fromSlot); return; }
        var k = +target.getAttribute("data-k");
        if (locked[k]) { G.toast("هذا المكانُ صحيح، ضعِ البطاقةَ في مكانٍ آخر.", "info"); return; }
        if (fromSlot >= 0) {
          var other = slots[k];
          slots[k] = i; slots[fromSlot] = other;
          G.sound("tap"); renderOrder();
        } else placeCard(i, k);
      }
    });
    return b;
  }
  function placeCard(i, k) {
    if (orderDone) return;
    if (k < 0) k = (targetSlot >= 0 && slots[targetSlot] === null) ? targetSlot : slots.indexOf(null);
    if (k < 0) return;
    if (slots[k] !== null) poolOrder.push(slots[k]);
    slots[k] = i;
    poolOrder = poolOrder.filter(function (x) { return x !== i; });
    targetSlot = -1;
    G.sound("tap");
    renderOrder();
    var first = $("#pool .adab-card");
    if (first) { try { first.focus({ preventScroll: true }); } catch (e) {} }
    else { try { $("#orderCheck").focus({ preventScroll: true }); } catch (e) {} }
  }
  function returnToPool(k) {
    if (locked[k] || orderDone) return;
    var i = slots[k];
    if (i === null) return;
    slots[k] = null;
    poolOrder.push(i);
    G.sound("tap");
    renderOrder();
  }
  function renderOrder() {
    var pool = $("#pool");
    pool.innerHTML = "";
    poolOrder.forEach(function (i) { pool.appendChild(makeCard(i, -1)); });
    if (!poolOrder.length) {
      var p = document.createElement("p");
      p.className = "pool-empty";
      p.textContent = orderDone ? "أحسنت! رتّبتَ الآدابَ كلَّها." : "وضعتَ كلَّ البطاقات. اضغطْ «تحقّقْ من الترتيب».";
      pool.appendChild(p);
    }
    var ol = $("#oslots");
    ol.innerHTML = "";
    slots.forEach(function (i, k) {
      var li = document.createElement("li");
      li.className = "oslot" + (locked[k] ? " ok" : "");
      li.innerHTML = '<span class="onum" aria-hidden="true">' + ar(k + 1) + "</span>";
      var drop;
      if (i === null) {
        drop = document.createElement("button");
        drop.type = "button";
        drop.className = "odrop" + (targetSlot === k ? " target" : "");
        drop.textContent = targetSlot === k ? "اخترْ بطاقةً لهذا المكان" : "ضعِ البطاقةَ هنا";
        drop.setAttribute("aria-label", "المكان " + ar(k + 1) + ": فارغ. اضغطْ لتختارَه");
        drop.setAttribute("aria-pressed", targetSlot === k ? "true" : "false");
        drop.addEventListener("click", function () {
          targetSlot = targetSlot === k ? -1 : k; G.sound("tap"); renderOrder();
          var f = $("#pool .adab-card"); if (f && targetSlot === k) { try { f.focus({ preventScroll: true }); } catch (e) {} }
        });
      } else {
        drop = document.createElement("div");
        drop.className = "odrop has";
        var c = makeCard(i, k);
        c.setAttribute("aria-label", "المكان " + ar(k + 1) + ": " + ADAB[i].t + (locked[k] ? " صحيح" : " اضغطْ لإرجاعها"));
        if (locked[k]) { c.disabled = true; }
        drop.appendChild(c);
      }
      drop.setAttribute("data-k", String(k));
      li.appendChild(drop);
      ol.appendChild(li);
    });
    $("#orderCheck").disabled = orderDone || slots.indexOf(null) >= 0;
  }
  $("#orderCheck").addEventListener("click", function () {
    if (slots.indexOf(null) >= 0 || orderDone) return;
    var wrong = [];
    slots.forEach(function (i, k) { if (i === k) locked[k] = true; else wrong.push(k); });
    var right = 7 - wrong.length;
    if (!orderChecked) { G.award(right); orderChecked = true; }
    if (!wrong.length) {
      orderDone = true;
      renderOrder();
      G.sound("ok");
      G.feedback($("#orderFb"), "ok", "ممتاز! هذا هو ترتيبُ آدابِ المسجد: أتوضّأ، ثم أمشي بهدوء، ثم أدخلُ برجلي اليمنى، ثم أصلّي تحيّةَ المسجد، ثم أجلسُ وأذكرُ اللهَ وأقرأُ القرآن، وأحافظُ على نظافةِ المسجد، ثم أخرجُ برجلي اليسرى.");
      G.complete(1);
      return;
    }
    renderOrder();
    wrong.forEach(function (k) { $all("#oslots .oslot")[k].classList.add("bad"); });
    G.sound("bad");
    var k0 = wrong[0];
    G.feedback($("#orderFb"), "bad", "رتّبتَ " + ar(right) + " من ٧ في مكانِها الصحيح (باللونِ الأخضر). البطاقاتُ الحمراءُ في غيرِ مكانِها، وسنُعيدُها إليك. تلميحٌ للمكانِ رقم " + ar(k0 + 1) + ": " + ADAB[k0].hint);
    setTimeout(function () {
      wrong.forEach(function (k) { if (slots[k] !== null) { poolOrder.push(slots[k]); slots[k] = null; } });
      renderOrder();
    }, 1500);
  });

  /* ---------- ٣) عند الباب ---------- */
  var doorPhase = 0; /* 0 دخول، 1 خروج */
  var doorTried = { foot: false, dua: false };
  function setupDoor() {
    var inP = doorPhase === 0;
    $("#doorPhase").textContent = inP ? "١ من ٢: الدخول" : "٢ من ٢: الخروج";
    $("#doorLabel").textContent = inP ? "يوسفُ يدخل" : "يوسفُ يخرج";
    $("#doorTitle").textContent = inP ? "يوسف أمام باب المسجد يريد أن يدخل" : "يوسف داخل المسجد عند الباب يريد أن يخرج";
    $("#viewIn").style.display = inP ? "" : "none";
    $("#viewOut").style.display = inP ? "none" : "";
    $("#footQ").textContent = inP ? "بأيِّ رجلٍ يبدأُ يوسفُ حين يدخلُ المسجد؟" : "بأيِّ رجلٍ يبدأُ يوسفُ حين يخرجُ من المسجد؟";
    $("#duaQ").textContent = inP ? "ماذا يقولُ يوسفُ عند دخولِ المسجد؟" : "ماذا يقولُ يوسفُ عند الخروجِ من المسجد؟";
    $all(".foot-btn").forEach(function (b) { b.disabled = false; b.classList.remove("is-correct", "is-wrong"); });
    $("#duaPart").classList.add("hidden");
    $("#doorFb").className = "feedback";
    $("#doorNextPhase").classList.add("hidden");
    doorTried = { foot: false, dua: false };
    var box = $("#duaChoices");
    box.innerHTML = "";
    G.shuffle([{ d: DUA_IN, v: "in" }, { d: DUA_OUT, v: "out" }]).forEach(function (o) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "choice";
      b.innerHTML = '<p class="dua"></p>';
      b.firstChild.textContent = "«" + o.d + "»";
      b.addEventListener("click", function () { pickDua(b, o.v); });
      box.appendChild(b);
    });
  }
  $all(".foot-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var want = doorPhase === 0 ? "right" : "left";
      var f = b.getAttribute("data-foot");
      if (f === want) {
        $all(".foot-btn").forEach(function (o) { o.disabled = true; });
        b.classList.remove("is-wrong");
        b.classList.add("is-correct");
        if (!doorTried.foot) G.award(1);
        G.sound("ok");
        G.feedback($("#doorFb"), "ok", doorPhase === 0
          ? "أحسنت! أدخلُ المسجدَ مقدّمًا رجلي <b>اليمنى</b>. والآن اخترِ الدعاء."
          : "أحسنت! أخرجُ من المسجدِ مقدّمًا رجلي <b>اليسرى</b>. والآن اخترِ الدعاء.");
        $("#duaPart").classList.remove("hidden");
        var f1 = $("#duaChoices .choice"); if (f1) { try { f1.focus({ preventScroll: true }); } catch (e) {} }
      } else {
        doorTried.foot = true;
        b.classList.remove("is-wrong"); void b.offsetWidth; b.classList.add("is-wrong");
        G.sound("bad");
        G.feedback($("#doorFb"), "bad", doorPhase === 0
          ? "ليس هذا. عندَ <b>دخولِ</b> المسجدِ نقدّمُ الرجلَ <b>اليمنى</b>. جرّبْ مرّةً أخرى."
          : "ليس هذا. عندَ <b>الخروجِ</b> من المسجدِ نقدّمُ الرجلَ <b>اليسرى</b>. جرّبْ مرّةً أخرى.");
      }
    });
  });
  function pickDua(b, v) {
    var want = doorPhase === 0 ? "in" : "out";
    if (v === want) {
      $all("#duaChoices .choice").forEach(function (o) { o.disabled = true; });
      b.classList.remove("is-wrong");
      b.classList.add("is-correct");
      if (!doorTried.dua) G.award(1);
      G.sound("ok");
      if (doorPhase === 0) {
        G.feedback($("#doorFb"), "ok", "أحسنت! عند الدخولِ نسألُ اللهَ أن يفتحَ لنا <b>أبوابَ رحمتِه</b>. صلّى يوسفُ في المسجد، والآن يريدُ أن يخرج.");
        $("#doorNextPhase").classList.remove("hidden");
        try { $("#doorNextPhase").focus({ preventScroll: true }); } catch (e) {}
      } else {
        G.feedback($("#doorFb"), "ok", "ممتاز! عند الخروجِ نسألُ اللهَ <b>من فضلِه</b>. حفظتَ آدابَ الدخولِ والخروج.");
        G.complete(2);
        G.toast("أتقنتَ آدابَ البابِ ودعاءَيْه!", "ok");
      }
    } else {
      doorTried.dua = true;
      b.classList.remove("is-wrong"); void b.offsetWidth; b.classList.add("is-wrong");
      G.sound("bad");
      G.feedback($("#doorFb"), "bad", doorPhase === 0
        ? "هذا دعاءُ <b>الخروج</b>، ففيه «أسألُك من فضلِك». دعاءُ <b>الدخول</b> فيه «افتحْ لي أبوابَ رحمتِك». جرّبْ مرّةً أخرى."
        : "هذا دعاءُ <b>الدخول</b>، ففيه «افتحْ لي أبوابَ رحمتِك». دعاءُ <b>الخروج</b> فيه «أسألُك من فضلِك». جرّبْ مرّةً أخرى.");
    }
  }
  $("#doorNextPhase").addEventListener("click", function () {
    doorPhase = 1; G.sound("tap"); setupDoor();
    try { $("#doorPhase").scrollIntoView({ block: "nearest", behavior: G.reduceMotion ? "auto" : "smooth" }); } catch (e) {}
    var f = $(".foot-btn"); if (f) { try { f.focus({ preventScroll: true }); } catch (e) {} }
  });

  /* ---------- ٤) صواب أم خطأ ---------- */
  function room(inner, label) {
    return '<svg viewBox="0 0 240 140" role="img" aria-label="' + label + '"><rect width="240" height="140" fill="#f6efe0"/>' +
      '<g fill="#e9dcc0"><path d="M14 92V40a22 22 0 0 1 44 0v52z"/><path d="M182 92V40a22 22 0 0 1 44 0v52z"/></g>' +
      '<rect y="92" width="240" height="48" fill="#b8323a"/><path d="M0 108h240M0 124h240" stroke="#d65a5f" stroke-width="2"/>' + inner + "</svg>";
  }
  var RAHL = '<path d="M-14 0 L0 -12 L14 0" stroke="#8a5a3a" stroke-width="3" fill="none"/><path d="M-16 -12 q8 -5 16 0 q8 -5 16 0 v4 q-8 -5 -16 0 q-8 -5 -16 0z" fill="#0f5e5a"/><path d="M-14 -13 q7 -4 13 0 v3 q-6 -4 -13 0z M1 -13 q7 -4 13 0 v3 q-6 -4 -13 0z" fill="#fff"/>';
  var TF = [
    { t: "أقرأُ القرآنَ بهدوءٍ في المسجد.", a: true,
      p: room('<use href="#kid-sit" x="84" y="58" width="64" height="70"/><g transform="translate(116 132)">' + RAHL + '</g>', "يوسف جالس يقرأ القرآن بهدوء"),
      why: "قراءةُ القرآنِ بهدوءٍ من آدابِ المسجد، فلا أُزعجُ المصلّين." },
    { t: "أتكلّمُ بصوتٍ مرتفعٍ في المسجد.", a: false,
      p: room('<use href="#kid-talk" x="70" y="40" width="40" height="92" style="--cap:#2c6fa8"/><g stroke="#c2563f" stroke-width="3.5" fill="none" stroke-linecap="round"><path d="M122 56q10 14 0 28"/><path d="M134 48q16 22 0 44"/><path d="M146 40q22 30 0 60"/></g><use href="#man-sit" x="160" y="70" width="56" height="64"/>', "ولد يتكلم بصوت مرتفع بجانب رجل جالس في المسجد"),
      why: "الصوتُ المرتفعُ يُزعجُ المصلّين والذاكرين. في المسجدِ أجلسُ بهدوءٍ ووقار." },
    { t: "أضعُ المناديلَ في سلّةِ المهملات، وأحافظُ على نظافةِ المسجد.", a: true,
      p: room('<use href="#kid" x="70" y="38" width="40" height="92"/><rect x="146" y="88" width="30" height="36" rx="3" fill="#2e8b57"/><rect x="142" y="82" width="38" height="8" rx="3" fill="#1f6f47"/><path d="M118 72q14 -10 34 6" stroke="#e0a526" stroke-width="2.5" fill="none" stroke-dasharray="4 4"/><path d="M150 74l6 2-4 5z" fill="#fff" stroke="#bbb"/>', "يوسف يضع منديلًا في سلة المهملات داخل المسجد"),
      why: "المحافظةُ على نظافةِ المسجدِ من آدابِه، فالمسجدُ بيتُ الله." },
    { t: "أركضُ بين الصفوفِ في المسجد.", a: false,
      p: room('<g transform="rotate(-10 110 90)"><use href="#kid" x="96" y="40" width="40" height="92" style="--cap:#c2563f"/></g><g stroke="#8a5a3a" stroke-width="3" stroke-linecap="round"><path d="M146 66h22M150 80h26M146 94h20"/></g><use href="#man" x="22" y="52" width="32" height="80"/><use href="#man" x="186" y="52" width="32" height="80"/>', "ولد يركض بين المصلين في المسجد"),
      why: "الركضُ في المسجدِ يُزعجُ المصلّين، وقد يؤذيهم. أمشي في المسجدِ بهدوء." },
    { t: "أصلّي ركعتين تحيّةَ المسجدِ عندما أدخلُه.", a: true,
      p: room('<rect x="90" y="104" width="60" height="22" rx="3" fill="#2c6fa8"/><path d="M96 110h48" stroke="#7fbfb8" stroke-width="2"/><use href="#kid" x="100" y="30" width="40" height="92"/><circle cx="182" cy="40" r="15" fill="#e0a526"/><text x="182" y="47" font-family="Tajawal,sans-serif" font-weight="800" font-size="18" text-anchor="middle" fill="#3a2a05">٢</text>', "يوسف يقف على سجادة الصلاة ليصلي ركعتين تحية المسجد"),
      why: "تحيّةُ المسجدِ ركعتان أصلّيهما حين أدخلُ المسجد." },
    { t: "أتركُ قارورةَ الماءِ والمناديلَ على سجّادِ المسجد.", a: false,
      p: room('<rect x="104" y="96" width="14" height="30" rx="4" fill="#9fd4ef" stroke="#3b8fd8" stroke-width="2"/><rect x="106" y="90" width="10" height="7" rx="2" fill="#3b8fd8"/><path d="M128 120l10-6 8 8-10 4z M146 112l8-4 6 7-8 3z" fill="#fff" stroke="#bbb"/><use href="#kid" x="170" y="38" width="38" height="88" style="--cap:#c2563f"/>', "قارورة ماء ومناديل متروكة على سجاد المسجد"),
      why: "تركُ القارورةِ والمناديلِ يُوسّخُ المسجد. أحافظُ على نظافتِه، وأضعُها في سلّةِ المهملات." }
  ];
  var tfIdx = 0;
  function showTF() {
    var item = TF[tfIdx];
    $("#tfCounter").textContent = "السلوك " + ar(tfIdx + 1) + " من " + ar(TF.length);
    $("#tfPic").innerHTML = item.p;
    $("#tfQ").textContent = item.t;
    $("#tfFb").className = "feedback";
    $("#tfNext").classList.add("hidden");
    $all("[data-tf]").forEach(function (b) { b.disabled = false; b.classList.remove("is-correct", "is-wrong"); });
  }
  $all("[data-tf]").forEach(function (b) {
    b.addEventListener("click", function () {
      var item = TF[tfIdx];
      var ans = b.getAttribute("data-tf") === "true";
      $all("[data-tf]").forEach(function (o) {
        o.disabled = true;
        if ((o.getAttribute("data-tf") === "true") === item.a) o.classList.add("is-correct");
      });
      if (ans === item.a) {
        G.award(1); G.sound("ok");
        G.feedback($("#tfFb"), "ok", (item.a ? "صواب، أحسنت! " : "نعم، هذا خطأ. أحسنت! ") + item.why);
      } else {
        b.classList.add("is-wrong"); G.sound("bad");
        G.feedback($("#tfFb"), "bad", "هذا السلوكُ " + (item.a ? "صواب" : "خطأ") + ". " + item.why);
      }
      if (tfIdx < TF.length - 1) {
        $("#tfNext").classList.remove("hidden");
        try { $("#tfNext").focus({ preventScroll: true }); } catch (e) {}
      } else {
        G.complete(3);
        G.toast("أنهيتَ السلوكيات! اضغطْ «إلى القصة».", "info");
      }
    });
  });
  $("#tfNext").addEventListener("click", function () { tfIdx++; G.sound("tap"); showTF(); });

  /* ---------- ٥) قصة علي وخالد ---------- */
  var Q1 = [
    { t: "تحدّثا بصوتٍ مرتفعٍ أزعجَ الموجودين في المسجد.", ok: true,
      fb: "أحسنت! الخطأُ هو الحديثُ بصوتٍ مرتفع، لأنّه أزعجَ الموجودين في المسجد. في المسجدِ أجلسُ بهدوءٍ ووقار." },
    { t: "دخلا المسجدَ قبلَ إقامةِ الصلاة.", ok: false,
      fb: "المجيءُ إلى المسجدِ قبلَ إقامةِ الصلاةِ عملٌ طيّب، وليس خطأ. اقرأِ القصةَ مرّةً أخرى: ماذا أزعجَ الموجودين؟" },
    { t: "رأى عليٌّ صاحبَه خالدًا في المسجد.", ok: false,
      fb: "رؤيةُ الصاحبِ في المسجدِ ليست خطأ. اقرأِ القصةَ مرّةً أخرى: ماذا أزعجَ الموجودين؟" }
  ];
  var Q2 = [
    { t: "يذكرانِ اللهَ، ويقرآنِ القرآنَ بهدوء.", ok: true,
      fb: "ممتاز! هكذا نستثمرُ الوقتَ في المسجد: نذكرُ اللهَ ونقرأُ القرآنَ بهدوءٍ إلى أن تُقامَ الصلاة، كما وجّههما الإمامُ بلطف." },
    { t: "يُكملانِ الحديثَ عن الألعابِ بصوتٍ مرتفع.", ok: false,
      fb: "الحديثُ بصوتٍ مرتفعٍ هو الخطأُ نفسُه، فهو يُزعجُ الموجودين. ماذا نفعلُ في المسجدِ ونحن ننتظرُ الصلاة؟" },
    { t: "يركضانِ ويلعبانِ بين الصفوف.", ok: false,
      fb: "الركضُ واللعبُ في المسجدِ يُزعجانِ المصلّين. ماذا نفعلُ في المسجدِ ونحن ننتظرُ الصلاة؟" }
  ];
  function buildQ(list, boxSel, fbSel, onDone) {
    var tried = false, box = $(boxSel);
    box.innerHTML = "";
    G.shuffle(list).forEach(function (o) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "choice";
      b.textContent = o.t;
      b.addEventListener("click", function () {
        if (o.ok) {
          $all(".choice", box).forEach(function (x) { x.disabled = true; });
          b.classList.remove("is-wrong");
          b.classList.add("is-correct");
          if (!tried) G.award(1);
          G.sound("ok");
          G.feedback($(fbSel), "ok", o.fb);
          onDone();
        } else {
          tried = true;
          b.classList.remove("is-wrong"); void b.offsetWidth; b.classList.add("is-wrong");
          b.disabled = true;
          G.sound("bad");
          G.feedback($(fbSel), "bad", o.fb);
        }
      });
      box.appendChild(b);
    });
  }
  buildQ(Q1, "#q1", "#q1Fb", function () {
    $("#q2Box").classList.remove("hidden");
    var f = $("#q2 .choice"); if (f) { try { f.focus({ preventScroll: true }); } catch (e) {} }
  });
  buildQ(Q2, "#q2", "#q2Fb", function () {
    G.complete(4);
    G.toast("أحسنت! اضغطْ «إلى النهاية».", "ok");
  });

  /* ---------- ٦) الختام والشهادة ---------- */
  var lastStars = 0;
  function showEnd() {
    var r = G.finish();
    G.complete(5);
    lastStars = r.stars;
    G.renderStars($("#endStars"), r.stars);
    var msg = "نقاطُك: " + ar(r.points) + " من " + ar(r.max) + ".";
    if (r.stars < 3) msg += " يمكنك إعادةُ النشاطِ لتجمعَ نجومًا أكثر.";
    $("#endScore").textContent = msg;
    G.sound("win");
    G.confetti();
  }
  $("#restart").addEventListener("click", function () { window.location.reload(); });

  var ACTS = [
    { id: "tawheed", n: "وحدانيّةُ الله", s: "☝" },
    { id: "salah", n: "أوقاتُ الصلاة", s: "☀" },
    { id: "jeeran", n: "الإحسانُ إلى الجيران", s: "♥" },
    { id: "masjid", n: "آدابُ المسجد", s: "★" }
  ];
  var overlay = $("#certOverlay"), certInput = $("#certInput"), lastFocus = null;
  function fillCert() {
    var name = (certInput.value || "").trim();
    $("#certName").textContent = name || "مستكشفِ الآدابِ الصغير";
    var st = $("#certStamps");
    st.innerHTML = "";
    ACTS.forEach(function (a) {
      var done = G.store.get("done:" + a.id, false) || a.id === "masjid";
      var li = document.createElement("li");
      li.className = done ? "done" : "";
      li.innerHTML = '<span class="st" aria-hidden="true">' + (done ? "✓" : a.s) + "</span><span></span>";
      li.lastChild.textContent = a.n;
      li.setAttribute("aria-label", a.n + (done ? ": أكملتُه" : ": لم يكتمل بعد"));
      st.appendChild(li);
    });
    G.renderStars($("#certStars"), Math.max(1, lastStars || G.store.get("best:masjid", 1)));
    var d = "";
    try { d = new Date().toLocaleDateString("ar-u-nu-arab", { year: "numeric", month: "long", day: "numeric" }); } catch (e) { d = ""; }
    $("#certDate").textContent = d ? "التاريخ: " + d : "";
  }
  function openCert() {
    var saved = "";
    try { saved = window.localStorage.getItem("islamic-g2:certName") || ""; } catch (e) { saved = ""; }
    certInput.value = saved;
    fillCert();
    lastFocus = document.activeElement;
    overlay.hidden = false;
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
    try { certInput.focus({ preventScroll: true }); } catch (e) {}
    overlay.scrollTop = 0;
  }
  function closeCert() {
    overlay.classList.remove("open");
    overlay.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }
  certInput.addEventListener("input", function () {
    fillCert();
    try {
      var v = certInput.value.trim();
      if (v) window.localStorage.setItem("islamic-g2:certName", v);
      else window.localStorage.removeItem("islamic-g2:certName");
    } catch (e) { /* التخزين غير متاح: تبقى الشهادة بلا حفظ */ }
  });
  $("#openCert").addEventListener("click", openCert);
  $("#certClose").addEventListener("click", closeCert);
  $("#certPrint").addEventListener("click", function () { try { window.print(); } catch (e) {} });
  overlay.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeCert(); return; }
    if (e.key === "Tab") {
      var f = $all("input, button", overlay).filter(function (x) { return !x.disabled; });
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  G.initActivity({
    id: "masjid",
    maxPoints: ADAB.length + 4 + TF.length + 2,
    onEnter: function (i) { if (i === 5) showEnd(); }
  });
  renderOrder();
  setupDoor();
  showTF();
})();
