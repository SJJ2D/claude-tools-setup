/* نشاط ١: يوسف والسؤال الكبير (وحدانية الله تعالى) */
(function () {
  "use strict";
  var G = window.G2, $ = G.$, $all = G.$all;
  var AR = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[d]; }); }
  function q(t) { return '<span class="q">﴿' + t + '﴾</span>'; }

  /* ---------- ١) القصة ---------- */
  var scenes = $all("#scenes .scene");
  var sceneIdx = 0;
  var dots = $("#sceneDots");
  scenes.forEach(function () { dots.appendChild(document.createElement("span")); });
  function showScene(i) {
    sceneIdx = i;
    scenes.forEach(function (s, k) { s.classList.toggle("is-on", k === i); });
    $all("span", dots).forEach(function (d, k) { d.classList.toggle("on", k === i); });
    $("#scenePrev").disabled = i === 0;
    var last = i === scenes.length - 1;
    $("#sceneNext").firstChild.textContent = last ? "هيّا نقرأ السورة " : "المشهدُ التالي ";
    $("#sceneStatus").textContent = "المشهد " + ar(i + 1) + " من " + ar(scenes.length);
  }
  $("#scenePrev").addEventListener("click", function () { if (sceneIdx > 0) { G.sound("tap"); showScene(sceneIdx - 1); } });
  $("#sceneNext").addEventListener("click", function () {
    if (sceneIdx < scenes.length - 1) { G.sound("tap"); showScene(sceneIdx + 1); }
    else { G.complete(0); G.sound("step"); G.goTo(1); }
  });

  /* ---------- ٢) سورة الإخلاص ---------- */
  var meanings = [
    { a: "قُلْ هُوَ اللَّهُ أَحَدٌ", m: "اللهُ واحدٌ لا شريكَ له." },
    { a: "اللَّهُ الصَّمَدُ", m: "اللهُ الصَّمَد: يحتاجُ إليه الخلقُ كلُّهم، وهو لا يحتاجُ إلى أحد." },
    { a: "لَمْ يَلِدْ وَلَمْ يُولَدْ", m: "اللهُ ليسَ له ولدٌ ولا والد." },
    { a: "وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ", m: "لا شبيهَ للهِ ولا مثيلَ له." }
  ];
  var read = {};
  $all(".ayah-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var i = +b.getAttribute("data-ayah");
      $all(".ayah-btn").forEach(function (o) { o.setAttribute("aria-expanded", o === b ? "true" : "false"); });
      b.classList.add("is-read");
      $("#meaning").innerHTML = '<span aria-hidden="true">💡</span><span>' + q(meanings[i].a) + "<br>" + meanings[i].m + "</span>";
      G.sound("tap");
      read[i] = true;
      var n = Object.keys(read).length;
      $("#readCount").textContent = ar(n);
      if (n === 4) { G.complete(1); G.toast("رائع! عرفتَ صفاتِ اللهِ في سورةِ الإخلاص.", "ok"); }
    });
  });

  /* ---------- ٣) لعبة الفرز ---------- */
  var CARDS = [
    { t: "اللهُ واحدٌ لا شريكَ له.", yes: true,
      ok: "أحسنت! قالَ اللهُ تعالى: " + q("قُلْ هُوَ اللَّهُ أَحَدٌ") + "، فاللهُ واحدٌ لا شريكَ له.",
      bad: "انتبه! هذه صفةٌ للهِ في السورة: " + q("قُلْ هُوَ اللَّهُ أَحَدٌ") + ". جرّبْ مرّةً أخرى." },
    { t: "اللهُ الصَّمَد، يحتاجُ إليه الخلقُ كلُّهم.", yes: true,
      ok: "صحيح! " + q("اللَّهُ الصَّمَدُ") + ": كلُّ الخلقِ يحتاجونَ إليه.",
      bad: "انتبه! هذه آيةٌ من السورة: " + q("اللَّهُ الصَّمَدُ") + ". جرّبْ مرّةً أخرى." },
    { t: "اللهُ ليسَ له ولدٌ ولا والد.", yes: true,
      ok: "أحسنت! قالَ اللهُ تعالى: " + q("لَمْ يَلِدْ وَلَمْ يُولَدْ") + ".",
      bad: "انتبه! هذه صفةٌ للهِ في السورة: " + q("لَمْ يَلِدْ وَلَمْ يُولَدْ") + ". جرّبْ مرّةً أخرى." },
    { t: "لا شبيهَ للهِ ولا مثيلَ له.", yes: true,
      ok: "ممتاز! قالَ اللهُ تعالى: " + q("وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ") + "، أي لا مثيلَ له.",
      bad: "انتبه! هذه صفةٌ للهِ في السورة: " + q("وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ") + ". جرّبْ مرّةً أخرى." },
    { t: "للهِ شريك.", yes: false, fix: "الصواب: اللهُ لا شريكَ له.",
      ok: "أحسنت! هذا قولٌ خطأ، فاللهُ " + q("أَحَدٌ") + " لا شريكَ له.",
      bad: "هذا قولٌ خطأ! اللهُ واحدٌ لا شريكَ له: " + q("قُلْ هُوَ اللَّهُ أَحَدٌ") + ". جرّبْ مرّةً أخرى." },
    { t: "للهِ ولد.", yes: false, fix: "الصواب: اللهُ لم يلدْ ولم يولد.",
      ok: "أحسنت! هذا قولٌ خطأ، فاللهُ " + q("لَمْ يَلِدْ وَلَمْ يُولَدْ") + ".",
      bad: "هذا قولٌ خطأ! اللهُ " + q("لَمْ يَلِدْ وَلَمْ يُولَدْ") + ". جرّبْ مرّةً أخرى." },
    { t: "يُشبِهُ اللهُ خلقَه.", yes: false, fix: "الصواب: لا يُشبِهُ اللهَ شيء.",
      ok: "أحسنت! هذا قولٌ خطأ، فلا تشابُهَ بينَ اللهِ وخلقِه: " + q("وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ") + ".",
      bad: "هذا قولٌ خطأ! لا تشابُهَ بينَ اللهِ وخلقِه: " + q("وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ") + ". جرّبْ مرّةً أخرى." },
    { t: "يحتاجُ اللهُ إلى غيرِه.", yes: false, fix: "الصواب: اللهُ لا يحتاجُ إلى أحد.",
      ok: "أحسنت! هذا قولٌ خطأ، فاللهُ هو " + q("الصَّمَدُ") + " الذي يحتاجُ إليه الخلق، ولا يحتاجُ إلى أحد.",
      bad: "هذا قولٌ خطأ! اللهُ هو " + q("الصَّمَدُ") + "، يحتاجُ إليه الخلقُ ولا يحتاجُ إلى أحد. جرّبْ مرّةً أخرى." }
  ];
  var TF = [
    { t: "وَحدانيةُ اللهِ تعني عبادةَ اللهِ وحدَه، وتركَ عبادةِ الأصنام.", a: true,
      why: "المسلمُ يعبدُ اللهَ وحدَه، ولا يعبدُ إلهًا سواه." },
    { t: "الكونُ كلُّه يسيرُ في نظامٍ واحد.", a: true,
      why: "الشمسُ والقمرُ والنجومُ تسيرُ في نظامٍ واحد، لأنَّ خالقَها واحد: " + q("لَوْ كَانَ فِيهِمَا آلِهَةٌ إِلَّا اللَّهُ لَفَسَدَتَا") + "." },
    { t: "لا تشابُهَ بينَ اللهِ تعالى وخلقِه.", a: true,
      why: "اللهُ لا شبيهَ له ولا مثيل: " + q("وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ") + "." },
    { t: "الشهادتانِ هما الركنُ الأوّلُ من أركانِ الإيمان.", a: false,
      why: "الشهادتانِ هما الركنُ الأوّلُ من <b>أركانِ الإسلام</b>، وليسَ من أركانِ الإيمان." },
    { t: "كانَ العربُ قبلَ الإسلامِ يعبدونَ اللهَ وحدَه.", a: false,
      why: "كانَ العربُ قبلَ الإسلامِ <b>يعبدونَ الأصنام</b>، ثم أمرَهم اللهُ بعبادتِه وحدَه." }
  ];
  G.setMax(CARDS.length + TF.length);

  var deck = [], cur = null, firstTry = true, sorted = 0;
  function resetSort() {
    deck = G.shuffle(CARDS); sorted = 0;
    $("#binYes").innerHTML = ""; $("#binNo").innerHTML = "";
    $("#sortFb").className = "feedback";
    nextCard();
  }
  function nextCard() {
    cur = deck.shift() || null;
    firstTry = true;
    var c = $("#dragCard");
    if (!cur) {
      c.textContent = "انتهت البطاقات! 🎉";
      c.style.borderColor = "var(--ok)";
      $("#deckCount").textContent = "";
      $all(".bin").forEach(function (b) { b.disabled = true; });
      G.complete(2);
      G.toast("أحسنت! فرزتَ كلَّ البطاقات.", "ok");
      return;
    }
    c.style.borderColor = "";
    c.textContent = cur.t;
    $("#deckCount").textContent = "البطاقة " + ar(CARDS.length - deck.length) + " من " + ar(CARDS.length);
    $all(".bin").forEach(function (b) { b.disabled = false; });
  }
  function drop(bin) {
    if (!cur) return;
    var saysYes = bin === "yes";
    var fb = $("#sortFb");
    if (saysYes === cur.yes) {
      if (firstTry) G.award(1);
      G.sound("ok");
      G.feedback(fb, "ok", cur.ok);
      var chip = document.createElement("span");
      chip.textContent = cur.yes ? cur.t : cur.fix;
      $(cur.yes ? "#binYes" : "#binNo").appendChild(chip);
      sorted++;
      nextCard();
    } else {
      firstTry = false;
      G.sound("bad");
      G.feedback(fb, "bad", cur.bad);
      var c = $("#dragCard");
      c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake");
    }
  }
  $all(".bin").forEach(function (b) {
    b.addEventListener("click", function () { drop(b.getAttribute("data-bin")); });
  });
  G.makeDraggable($("#dragCard"), {
    targetSelector: ".bin",
    onDrop: function (el) { if (!el.disabled) drop(el.getAttribute("data-bin")); }
  });

  /* ---------- ٤) صواب أم خطأ ---------- */
  var tfIdx = 0;
  function showTF() {
    var item = TF[tfIdx];
    $("#tfCounter").textContent = "السؤال " + ar(tfIdx + 1) + " من " + ar(TF.length);
    $("#tfQ").textContent = item.t;
    $("#tfFb").className = "feedback";
    $("#tfNext").classList.add("hidden");
    $all("[data-tf]").forEach(function (b) {
      b.disabled = false; b.classList.remove("is-correct", "is-wrong");
    });
  }
  $all("[data-tf]").forEach(function (b) {
    b.addEventListener("click", function () {
      var item = TF[tfIdx];
      var ans = b.getAttribute("data-tf") === "true";
      var right = ans === item.a;
      $all("[data-tf]").forEach(function (o) {
        o.disabled = true;
        if ((o.getAttribute("data-tf") === "true") === item.a) o.classList.add("is-correct");
      });
      if (right) {
        G.award(1); G.sound("ok");
        G.feedback($("#tfFb"), "ok", "إجابةٌ صحيحة! " + item.why);
      } else {
        b.classList.add("is-wrong"); G.sound("bad");
        G.feedback($("#tfFb"), "bad", "العبارةُ " + (item.a ? "صحيحة" : "خطأ") + ". " + item.why);
      }
      if (tfIdx < TF.length - 1) {
        $("#tfNext").classList.remove("hidden");
        $("#tfNext").focus({ preventScroll: true });
      } else {
        G.complete(3);
        G.toast("أنهيتَ الأسئلة! اضغطْ «إلى النهاية».", "info");
      }
    });
  });
  $("#tfNext").addEventListener("click", function () { tfIdx++; G.sound("tap"); showTF(); });

  /* ---------- ٥) الختام ---------- */
  function showEnd() {
    var r = G.finish();
    G.complete(4);
    G.renderStars($("#endStars"), r.stars);
    var msg = "جمعتَ " + ar(r.points) + " نقطةً من " + ar(r.max) + ".";
    if (r.stars < 3) msg += " يمكنك إعادةُ النشاطِ لتجمعَ نجومًا أكثر.";
    $("#endScore").textContent = msg;
    G.sound("win");
    G.confetti();
  }
  $("#restart").addEventListener("click", function () { window.location.reload(); });

  G.initActivity({
    id: "tawheed",
    maxPoints: CARDS.length + TF.length,
    onEnter: function (i) {
      if (i === 1) { /* السورة: يُسمح بالمتابعة دائماً */ }
      if (i === 4) showEnd();
    }
  });
  showScene(0);
  resetSort();
  showTF();
})();
