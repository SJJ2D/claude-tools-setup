/* نشاط ٣: يوسف وجاره (الإحسان إلى الجيران) */
(function () {
  "use strict";
  var G = window.G2, $ = G.$, $all = G.$all, ar = G.ar;

  var H_IHSAN = 'قالَ رسولُ اللهِ صلّى اللهُ عليه وسلّم: <span class="hq">«مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيُحْسِنْ إِلَى جَارِهِ»</span> (رواه مسلم).';
  var H_BAWAIQ = 'قالَ رسولُ اللهِ صلّى اللهُ عليه وسلّم: <span class="hq">«لا يَدْخُلُ الْجَنَّةَ مَنْ لا يَأْمَنُ جَارُهُ بَوَائِقَهُ»</span> (رواه مسلم). <b>بوائقُه: ظلمُه وشرُّه.</b>';

  /* ---------- رسوم المواقف (من تصميمنا) ---------- */
  function pic(inner, label, bg) {
    return '<svg viewBox="0 0 240 140" role="img" aria-label="' + label + '"><rect width="240" height="140" fill="' + (bg || "#f6eefa") + '"/>' + inner + "</svg>";
  }
  var PICS = [
    /* ١ ابن الجار مريض */
    pic('<rect x="150" y="18" width="56" height="42" rx="4" fill="#cfe6f3" stroke="#fff" stroke-width="4"/><path d="M178 18v42M150 39h56" stroke="#fff" stroke-width="3"/>' +
      '<rect x="30" y="58" width="12" height="62" rx="3" fill="#8a5a3a"/><rect x="36" y="86" width="150" height="16" rx="4" fill="#a8744c"/><rect x="180" y="80" width="10" height="40" rx="3" fill="#8a5a3a"/>' +
      '<rect x="40" y="76" width="144" height="14" rx="6" fill="#fff"/><ellipse cx="62" cy="76" rx="20" ry="9" fill="#fdfcf8" stroke="#ddd"/>' +
      '<circle cx="64" cy="68" r="11" fill="#e6b48a"/><path d="M53 66 Q64 54 75 66 Z" fill="#e0a526"/>' +
      '<path d="M78 72 h104 v14 h-104z" fill="#7fbfb8"/><path d="M78 72 q50 -10 104 0" fill="#9ccfc8"/>' +
      '<rect x="200" y="96" width="30" height="24" rx="3" fill="#d6bf94"/><rect x="208" y="80" width="10" height="16" rx="2" fill="#c2563f"/><rect x="207" y="77" width="12" height="5" rx="1" fill="#fff"/>' +
      '<rect x="56" y="57" width="16" height="6" rx="2" fill="#fff" stroke="#9cc" stroke-width="1"/>',
      "حمد ابن الجار مريض في فراشه، وبجانبه دواء"),
    /* ٢ التشاجر */
    pic('<rect y="104" width="240" height="36" fill="#9fcf7a"/><path d="M0 104h240" stroke="#fff" stroke-width="3"/>' +
      '<use href="#kid" x="44" y="30" width="44" height="100" style="--cap:#2c6fa8"/><use href="#kid" x="152" y="30" width="44" height="100" style="--cap:#c2563f"/>' +
      '<circle cx="120" cy="118" r="10" fill="#fff" stroke="#333" stroke-width="2"/><path d="M114 114l12 8M120 108v20" stroke="#333" stroke-width="1.5"/>' +
      '<g stroke="#c2563f" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M98 24l6 6-6 6 6 6"/><path d="M142 24l-6 6 6 6-6 6"/></g>' +
      '<g fill="#e0a526"><path d="M120 14l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z"/></g>',
      "ولدان يختلفان أثناء لعب الكرة", "#e9f4fb"),
    /* ٣ خرج من المستشفى */
    pic('<rect x="14" y="20" width="96" height="100" fill="#fdfdfd" stroke="#cfd8dc" stroke-width="2"/><rect x="38" y="30" width="48" height="30" rx="4" fill="#fff" stroke="#c2563f" stroke-width="2"/>' +
      '<path d="M66 37a10 10 0 1 0 0 16a8 8 0 1 1 0 -16z" fill="#c2563f"/><path d="M48 120v-34h28v34z" fill="#7fbfb8"/><path d="M62 86v34" stroke="#fff" stroke-width="2"/>' +
      '<g fill="#cfe6f3"><rect x="22" y="70" width="18" height="14"/><rect x="84" y="70" width="18" height="14"/></g>' +
      '<rect y="120" width="240" height="20" fill="#e8d3a2"/>' +
      '<use href="#kid" x="118" y="40" width="38" height="88" style="--cap:#e0a526"/><use href="#kid" x="176" y="40" width="38" height="88"/>' +
      '<rect x="160" y="84" width="24" height="20" rx="2" fill="#c2563f"/><path d="M172 84v20M160 94h24" stroke="#ffd34d" stroke-width="3"/><path d="M166 82q6 -8 6 2q0 -10 6 -2" stroke="#ffd34d" stroke-width="2.5" fill="none"/>',
      "حمد يخرج من المستشفى، ويوسف ينتظره ومعه هدية", "#eaf5f3"),
    /* ٤ المذياع */
    pic('<rect width="240" height="140" fill="#2f3a66"/><path d="M200 18a12 12 0 1 0 10 18a10 10 0 1 1 -10 -18z" fill="#f6e3a1"/>' +
      '<rect x="150" y="50" width="80" height="90" fill="#7d7690"/><rect x="170" y="70" width="40" height="30" rx="3" fill="#3b3f5c"/><g fill="#cdd3ea" font-family="Tajawal,sans-serif" font-weight="800" font-size="14"><text x="178" y="64">z z</text></g>' +
      '<rect x="10" y="104" width="110" height="36" fill="#a8744c"/>' +
      '<rect x="30" y="66" width="70" height="40" rx="8" fill="#c2563f"/><circle cx="50" cy="86" r="11" fill="#7a2e1e"/><circle cx="50" cy="86" r="5" fill="#c2563f"/><rect x="68" y="76" width="24" height="6" rx="3" fill="#fbe6e0"/><rect x="68" y="88" width="16" height="6" rx="3" fill="#fbe6e0"/>' +
      '<path d="M90 66 L104 44" stroke="#ddd" stroke-width="3" stroke-linecap="round"/>' +
      '<g fill="none" stroke="#ffd34d" stroke-width="3.5" stroke-linecap="round"><path d="M112 70q8 16 0 32"/><path d="M122 62q14 24 0 48"/><path d="M132 54q20 32 0 64"/></g>',
      "مذياع على الطاولة يصدر صوتًا، وبيت الجيران قريب والناس فيه نائمون"),
    /* ٥ حمل الأغراض */
    pic('<rect y="110" width="240" height="30" fill="#e8d3a2"/>' +
      '<rect x="150" y="70" width="84" height="40" rx="10" fill="#2c6fa8"/><rect x="164" y="54" width="54" height="24" rx="8" fill="#2c6fa8"/><rect x="170" y="58" width="42" height="16" rx="4" fill="#cfe6f3"/><circle cx="170" cy="112" r="10" fill="#333"/><circle cx="218" cy="112" r="10" fill="#333"/>' +
      '<use href="#man" x="62" y="10" width="46" height="116"/><rect x="66" y="56" width="38" height="30" rx="2" fill="#c89b5e" stroke="#a87b3e" stroke-width="2"/><path d="M66 70h38" stroke="#a87b3e" stroke-width="2"/>' +
      '<rect x="126" y="92" width="22" height="18" rx="2" fill="#c89b5e" stroke="#a87b3e" stroke-width="2"/><rect x="128" y="76" width="18" height="16" rx="2" fill="#d9b178" stroke="#a87b3e" stroke-width="2"/>' +
      '<use href="#kid" x="14" y="46" width="34" height="80"/>',
      "العم سلمان يحمل صندوقًا ثقيلًا بجانب سيارته، وأغراض أخرى على الأرض", "#eaf5f3"),
    /* ٦ الفضلات */
    pic('<rect y="112" width="240" height="28" fill="#e8d3a2"/><rect x="0" y="16" width="100" height="96" fill="#f1dfbf" stroke="#d6bf94" stroke-width="2"/><path d="M30 112V70a20 20 0 0 1 40 0v42z" fill="#8a5a3a"/><circle cx="62" cy="92" r="2.4" fill="#e0a526"/>' +
      '<use href="#kid" x="110" y="34" width="36" height="84"/>' +
      '<path d="M146 78q-6 -10 2 -12q2 -6 8 -2q8 -2 6 8q6 10 -4 16h-10q-8 -2 -2 -10z" fill="#4a4f5a"/><path d="M150 64l4 -6 4 6" stroke="#4a4f5a" stroke-width="2" fill="none"/>' +
      '<rect x="190" y="70" width="38" height="44" rx="4" fill="#2e8b57"/><rect x="186" y="64" width="46" height="9" rx="4" fill="#1f6f47"/><path d="M200 82v24M209 82v24M218 82v24" stroke="#1f6f47" stroke-width="3"/>' +
      '<g fill="#8a5a9e" font-family="Tajawal,sans-serif" font-weight="800" font-size="12" text-anchor="middle"><text x="50" y="12">بيت الجيران</text><text x="209" y="60">حاوية</text></g>',
      "يوسف يحمل كيس فضلات أمام بيت الجيران، وبعيدًا حاوية النفايات"),
    /* ٧ المناسبات */
    pic('<rect width="240" height="140" fill="#2f3a66"/><path d="M36 20a14 14 0 1 0 11 22a11 11 0 1 1 -11 -22z" fill="#f6e3a1"/>' +
      '<g fill="#fff"><circle cx="90" cy="18" r="1.4"/><circle cx="130" cy="30" r="1.2"/><circle cx="210" cy="16" r="1.5"/></g>' +
      '<rect x="60" y="50" width="170" height="90" fill="#f1dfbf"/><path d="M60 50h170" stroke="#d6bf94" stroke-width="5"/><path d="M128 140v-36a17 17 0 0 1 34 0v36z" fill="#8a5a3a"/>' +
      '<path d="M64 58 Q100 76 145 58 T226 58" stroke="#e0a526" stroke-width="2" fill="none"/>' +
      '<g fill="#e0a526"><rect x="78" y="62" width="8" height="12" rx="2"/><rect x="108" y="66" width="8" height="12" rx="2"/><rect x="172" y="66" width="8" height="12" rx="2"/><rect x="202" y="62" width="8" height="12" rx="2"/></g>' +
      '<use href="#man" x="8" y="62" width="30" height="76"/><use href="#kid" x="38" y="84" width="24" height="54"/>' +
      '<ellipse cx="66" cy="104" rx="14" ry="5" fill="#fff"/><g fill="#c2563f"><circle cx="61" cy="101" r="3"/><circle cx="68" cy="100" r="3"/></g><circle cx="65" cy="96" r="3" fill="#e0a526"/>' +
      '<g fill="#ffd34d" font-family="Tajawal,sans-serif" font-weight="800" font-size="16" text-anchor="middle"><text x="196" y="40">عيدٌ سعيد</text></g>',
      "ليلة العيد: بيت الجيران مزيّن بالفوانيس، ويوسف ووالده يحملان طبق حلوى")
  ];

  /* ---------- ١) المواقف السبعة ---------- */
  var SITS = [
    { t: "مرضَ حمدٌ ابنُ جارِنا، ولزمَ فراشَه.",
      good: "أزورُه مع والدي، وأدعو له بالشفاء.",
      bad: "لا أزورُه، ولا أسألُ عنه.",
      ok: "أحسنت! زيارةُ الجارِ المريضِ تُفرحُه، وهي من الإحسانِ إليه. " + H_IHSAN,
      no: "حمدٌ مريضٌ، ويفرحُ إذا زرتَه. تركُ زيارتِه ليسَ من الإحسانِ إلى الجار. " + H_IHSAN + " جرّبْ مرّةً أخرى.",
      kind: "ihsan" },
    { t: "اختلفتُ مع أولادِ الجيرانِ ونحن نلعبُ الكرة.",
      good: "أتكلّمُ معهم بهدوء، ونتسامح، ثم نُكملُ اللعب.",
      bad: "أتشاجرُ معهم، وأرفعُ صوتي عليهم.",
      ok: "أحسنت! الهدوءُ والتسامحُ يحفظانِ المحبّةَ بين الجيران، ويجعلانِ جيرانَك في أمانٍ منك.",
      no: "الشجارُ يؤذي أولادَ الجيران، والمسلمُ لا يؤذي جارَه. " + H_BAWAIQ + " جرّبْ مرّةً أخرى.",
      kind: "harm" },
    { t: "خرجَ حمدٌ ابنُ جارِنا من المستشفى، وعادَ إلى بيتِه.",
      good: "أقدّمُ إليه هديّة، وأقولُ له: الحمدُ للهِ على سلامتِك.",
      bad: "لا أهتمُّ بعودتِه، وأبقى في البيت.",
      ok: "رائع! الهديّةُ تُدخلُ السرورَ على قلبِ جارِك. " + H_IHSAN,
      no: "حمدٌ يفرحُ إذا اهتممتَ بسلامتِه. الهديّةُ والسؤالُ عنه من الإحسانِ إلى الجار. " + H_IHSAN + " جرّبْ مرّةً أخرى.",
      kind: "ihsan" },
    { t: "أحبُّ أن أستمعَ إلى المذياعِ في المساء، وجيرانُنا نائمون.",
      good: "أخفضُ صوتَ المذياعِ حتى لا أُزعجَ جيراني.",
      bad: "أرفعُ صوتَ المذياعِ عاليًا حتى يسمعَه الجيران.",
      ok: "أحسنت! خفضُ الصوتِ يحفظُ راحةَ جيرانِك، فلا يصلُ إليهم منك أذًى.",
      no: "الصوتُ العالي يُزعجُ الجيرانَ ويؤذيهم. " + H_BAWAIQ + " جرّبْ مرّةً أخرى.",
      kind: "harm" },
    { t: "طلبَ منّي العمُّ سلمانُ أن أحملَ معه بعضَ الأغراض.",
      good: "أوافق، وأحملُها معه بسرور.",
      bad: "أرفض، وأتركُه يحملُها وحدَه.",
      ok: "أحسنت! تقديمُ المساعدةِ للجارِ عند الحاجةِ من الإحسانِ إليه. " + H_IHSAN,
      no: "العمُّ سلمانُ يحتاجُ إلى مساعدتِك، ومن حقِّ الجارِ أن نساعدَه إذا استعانَ بنا. " + H_IHSAN + " جرّبْ مرّةً أخرى.",
      kind: "ihsan" },
    { t: "معي كيسُ فضلات، وأنا أمرُّ أمامَ منزلِ الجيران.",
      good: "أضعُه في حاويةِ النفايات.",
      bad: "أرميه أمامَ منزلِ الجيران.",
      ok: "أحسنت! وضعُ الفضلاتِ في الحاويةِ يحفظُ نظافةَ الحيّ، ولا يؤذي جيرانَك.",
      no: "رميُ الفضلاتِ أمامَ منزلِ الجيرانِ يؤذيهم. " + H_BAWAIQ + " جرّبْ مرّةً أخرى.",
      kind: "harm" },
    { t: "جاءَ العيد، وفرحَ الناس.",
      good: "أزورُ جيرانَنا مع أسرتي، وأهنّئُهم بالعيد.",
      bad: "لا أزورُهم، ولا أهنّئُهم.",
      ok: "رائع! زيارةُ الجيرانِ وتهنئتُهم في المناسباتِ تزيدُ المحبّة. " + H_IHSAN,
      no: "الجيرانُ يفرحونَ بزيارتِك وتهنئتِك في المناسبات. " + H_IHSAN + " جرّبْ مرّةً أخرى.",
      kind: "ihsan" }
  ];
  var sitIdx = 0, solved = 0, sitTried = false;
  var wins = $all("#wins .win"), glows = $all("#glows .win-glow");
  var dotsEl = $("#sitDots");
  SITS.forEach(function () { dotsEl.appendChild(document.createElement("span")); });

  function setMeter(level, dip) {
    var shown = dip ? Math.max(0, level - 1) : level;
    wins.forEach(function (w, i) { w.classList.toggle("on", i < shown); });
    glows.forEach(function (g, i) { g.classList.toggle("on", i < shown); });
    $("#meterFill").style.width = Math.round(shown / 7 * 100) + "%";
    $("#meterTxt").textContent = ar(level) + " من ٧ نوافذ";
    var m = $("#meter");
    m.setAttribute("aria-valuenow", String(level));
    m.setAttribute("aria-valuetext", "أضاءت " + ar(level) + " من ٧ نوافذ");
    m.classList.toggle("dip", !!dip);
    $("#sadCloud").classList.toggle("show", !!dip);
    var face = dip ? "😟" : level >= 7 ? "😍" : level >= 4 ? "😄" : "🙂";
    $("#meterFace").textContent = face;
    $("#mmFace").textContent = face;
    $("#mmFill").style.width = Math.round(shown / 7 * 100) + "%";
    $(".mini-meter").classList.toggle("dip", !!dip);
  }

  function showSit() {
    var s = SITS[sitIdx];
    sitTried = false;
    $("#sitCounter").textContent = "الموقف " + ar(sitIdx + 1) + " من " + ar(SITS.length);
    $all("span", dotsEl).forEach(function (d, k) { d.className = k < sitIdx ? "done" : k === sitIdx ? "on" : ""; });
    $("#sitPic").innerHTML = PICS[sitIdx];
    $("#sitText").textContent = s.t;
    $("#sitFb").className = "feedback";
    $("#sitNext").classList.add("hidden");
    var box = $("#sitChoices");
    box.innerHTML = "";
    G.shuffle([{ txt: s.good, good: true }, { txt: s.bad, good: false }]).forEach(function (o) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "choice";
      b.textContent = o.txt;
      b.addEventListener("click", function () { pickSit(b, o.good); });
      box.appendChild(b);
    });
  }
  var dipTimer = null;
  function pickSit(btn, good) {
    var s = SITS[sitIdx];
    if (good) {
      $all("#sitChoices .choice").forEach(function (o) { o.disabled = true; });
      btn.classList.remove("is-wrong");
      btn.classList.add("is-correct");
      if (!sitTried) G.award(1);
      solved++;
      clearTimeout(dipTimer);
      setMeter(solved, false);
      G.sound("ok");
      G.feedback($("#sitFb"), "ok", s.ok + " <b>أضاءت نافذةٌ جديدة!</b>");
      if (sitIdx < SITS.length - 1) {
        $("#sitNext").classList.remove("hidden");
        try { $("#sitNext").focus({ preventScroll: true }); } catch (e) {}
      } else {
        G.complete(1);
        G.confetti();
        G.toast("أضأتَ الحيَّ كلَّه! جيرانُك سعداء.", "ok");
      }
    } else {
      sitTried = true;
      btn.classList.remove("is-wrong"); void btn.offsetWidth;
      btn.classList.add("is-wrong");
      btn.disabled = true;
      G.sound("bad");
      G.feedback($("#sitFb"), "bad", s.no);
      setMeter(solved, true);
      clearTimeout(dipTimer);
      dipTimer = setTimeout(function () { setMeter(solved, false); }, 1800);
    }
  }
  $("#sitNext").addEventListener("click", function () {
    sitIdx++; G.sound("tap"); showSit();
    var c = $("#sitCounter");
    if (c && window.innerWidth < 860) { try { c.scrollIntoView({ block: "start", behavior: G.reduceMotion ? "auto" : "smooth" }); } catch (e) {} }
  });

  /* ---------- ٢) الكلمات الملوّنة ---------- */
  var ROWS = [
    { c: "orange", shape: "●", name: "البرتقالية", words: ["أتفقّدُ", "جاري", "إذا", "غاب"], hint: "ابدأْ بالفعل «أتفقّدُ»، ثم مَنْ أتفقّد؟ ثم متى؟" },
    { c: "green", shape: "■", name: "الخضراء", words: ["أُحسنُ", "التعاملَ", "مع", "جيراني"], hint: "ابدأْ بالفعل «أُحسنُ»، ثم ماذا أُحسن؟ ثم مع مَن؟" },
    { c: "blue", shape: "▲", name: "الزرقاء", words: ["أبتسمُ", "في", "وجهِ", "جاري"], hint: "ابدأْ بالفعل «أبتسمُ»، ثم أين أبتسم؟" }
  ];
  var rowState = ROWS.map(function () { return { slots: [null, null, null, null], solved: false, tried: false }; });
  var wordEls = [];

  function buildWords() {
    var rowsEl = $("#adabRows");
    rowsEl.innerHTML = "";
    ROWS.forEach(function (r, ri) {
      var row = document.createElement("div");
      row.className = "adab-row c-" + r.c;
      row.setAttribute("role", "group");
      row.setAttribute("aria-label", "الأدب ذو الكلمات " + r.name);
      var html = '<span class="row-shape" aria-hidden="true">' + r.shape + '</span><div class="slots">';
      for (var k = 0; k < 4; k++) {
        if (k > 0) html += '<span class="arrow" aria-hidden="true">←</span>';
        html += '<button type="button" class="wslot" data-row="' + ri + '" data-pos="' + k + '" aria-label="المكان ' + ar(k + 1) + ' في الأدب ذي الكلمات ' + r.name + '، فارغ"></button>';
      }
      html += '</div><span class="row-done" aria-hidden="true"></span>';
      row.innerHTML = html;
      rowsEl.appendChild(row);
    });
    var all = [];
    ROWS.forEach(function (r, ri) { r.words.forEach(function (w, wi) { all.push({ row: ri, idx: wi, w: w }); }); });
    var pool = $("#wordPool");
    pool.innerHTML = "";
    wordEls = [];
    G.shuffle(all).forEach(function (o) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "word c-" + ROWS[o.row].c;
      b.innerHTML = '<span class="shape" aria-hidden="true">' + ROWS[o.row].shape + "</span><span></span>";
      b.lastChild.textContent = o.w;
      b.setAttribute("aria-label", o.w + "، كلمة " + ROWS[o.row].name.replace(/^ال/, ""));
      b._o = o;
      b.addEventListener("click", function () { placeWord(b); });
      pool.appendChild(b);
      wordEls.push(b);
    });
    $all(".wslot").forEach(function (s) {
      s.addEventListener("click", function () { unplace(+s.getAttribute("data-row"), +s.getAttribute("data-pos")); });
    });
  }
  function slotEl(ri, k) { return $('.wslot[data-row="' + ri + '"][data-pos="' + k + '"]'); }
  function renderSlot(ri, k) {
    var s = slotEl(ri, k), w = rowState[ri].slots[k];
    s.classList.remove("good", "bad");
    s.textContent = w ? w._o.w : "";
    s.classList.toggle("filled", !!w);
    s.setAttribute("aria-label", "المكان " + ar(k + 1) + ": " + (w ? w._o.w + "، اضغطْ لإرجاعها" : "فارغ"));
  }
  function placeWord(b) {
    var o = b._o, st = rowState[o.row];
    if (st.solved) return;
    var k = st.slots.indexOf(null);
    if (k < 0) return;
    st.slots[k] = b;
    b.classList.add("used");
    b.disabled = true;
    G.sound("tap");
    renderSlot(o.row, k);
    if (st.slots.indexOf(null) < 0) checkRow(o.row);
    else {
      var nx = nextFocus(b); if (nx) { try { nx.focus({ preventScroll: true }); } catch (e) {} }
    }
  }
  function nextFocus(b) {
    var avail = wordEls.filter(function (x) { return !x.disabled; });
    if (!avail.length) return null;
    var same = avail.filter(function (x) { return x._o.row === b._o.row; });
    return same[0] || avail[0];
  }
  function unplace(ri, k) {
    var st = rowState[ri];
    if (st.solved) return;
    var b = st.slots[k];
    if (!b) { G.toast("اضغطْ على كلمةٍ ملوّنةٍ من الأعلى لتضعَها هنا.", "info"); return; }
    st.slots[k] = null;
    b.classList.remove("used");
    b.disabled = false;
    renderSlot(ri, k);
    G.sound("tap");
  }
  function checkRow(ri) {
    var st = rowState[ri], r = ROWS[ri];
    var wrong = [];
    st.slots.forEach(function (b, k) {
      var s = slotEl(ri, k);
      var right = b._o.w === r.words[k];
      s.classList.add(right ? "good" : "bad");
      if (!right) wrong.push(k);
    });
    var sentence = r.words.join(" ");
    if (!wrong.length) {
      st.solved = true;
      if (!st.tried) G.award(1);
      var row = $all(".adab-row")[ri];
      row.classList.add("solved");
      row.querySelector(".row-done").textContent = "✅";
      $all(".wslot", row).forEach(function (s) { s.disabled = true; s.setAttribute("aria-label", s.textContent); });
      G.sound("ok");
      G.feedback($("#wordsFb"), "ok", "أحسنت! كوّنتَ أدبًا من آدابِ الجوار: <b>«" + sentence + "»</b>.");
      if (rowState.every(function (x) { return x.solved; })) {
        G.complete(2);
        G.toast("كوّنتَ الآدابَ الثلاثة! أنت جارٌ محسن.", "ok");
        $("#wordPool").innerHTML = '<p class="pool-done">أحسنت! استعملتَ كلَّ الكلماتِ الملوّنة.</p>';
        G.feedback($("#wordsFb"), "ok", "رائع! كوّنتَ الآدابَ الثلاثة: «أتفقّدُ جاري إذا غاب»، و«أُحسنُ التعاملَ مع جيراني»، و«أبتسمُ في وجهِ جاري».");
      } else {
        var nx = wordEls.filter(function (x) { return !x.disabled; })[0];
        if (nx) { try { nx.focus({ preventScroll: true }); } catch (e) {} }
      }
    } else {
      st.tried = true;
      G.sound("bad");
      var first = wrong[0];
      var msg = "انتبه! في الأدبِ ذي الكلماتِ " + r.name + " كلماتٌ في غيرِ مكانِها (الإطارُ الأحمر)، وقد أعدناها إليك. ";
      if (first === 0) msg += r.hint;
      else msg += "الكلمةُ رقمُ " + ar(first + 1) + " ليست في مكانِها. " + r.hint;
      G.feedback($("#wordsFb"), "bad", msg);
      setTimeout(function () {
        wrong.forEach(function (k) {
          var b = st.slots[k];
          st.slots[k] = null;
          b.classList.remove("used");
          b.disabled = false;
          renderSlot(ri, k);
        });
        st.slots.forEach(function (b, k) { if (b) slotEl(ri, k).classList.add("good"); });
      }, 1300);
    }
  }

  /* ---------- ٣) أفكّر ---------- */
  var THINK = [
    { t: "تنتشرُ المحبّةُ بين الناس.", ok: true },
    { t: "يعيشُ الناسُ في أمان.", ok: true },
    { t: "يرضى اللهُ عنّا.", ok: true },
    { t: "يتعاونُ الجيران.", ok: true },
    { t: "يكثرُ الخلافُ بين الجيران.", ok: false, why: "«يكثرُ الخلاف» ليست فائدة، بل الإحسانُ إلى الجيرانِ يُقلّلُ الخلافَ بينهم." },
    { t: "يحزنُ الجيرانُ ويبتعدُ بعضُهم عن بعض.", ok: false, why: "«يحزنُ الجيران» ليست فائدة، فالإحسانُ يُفرحُ الجيرانَ ويُقرّبُهم." }
  ];
  var thinkTries = 0, thinkDone = false;
  function buildThink() {
    var g = $("#thinkGrid");
    g.innerHTML = "";
    G.shuffle(THINK).forEach(function (o) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "choice";
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<span class="tick" aria-hidden="true">✓</span><span></span>';
      b.lastChild.textContent = o.t;
      b._o = o;
      b.addEventListener("click", function () {
        if (thinkDone) return;
        var on = b.getAttribute("aria-pressed") !== "true";
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.classList.toggle("is-selected", on);
        b.classList.remove("is-wrong", "is-correct");
        G.sound("tap");
      });
      g.appendChild(b);
    });
  }
  $("#thinkCheck").addEventListener("click", function () {
    if (thinkDone) return;
    var btns = $all("#thinkGrid .choice");
    var picked = btns.filter(function (b) { return b.getAttribute("aria-pressed") === "true"; });
    if (!picked.length) { G.feedback($("#thinkFb"), "info", "اخترْ فائدةً واحدةً على الأقلّ، ثم اضغطْ «تحقّقْ»."); return; }
    thinkTries++;
    var wrongPicked = picked.filter(function (b) { return !b._o.ok; });
    var missing = btns.filter(function (b) { return b._o.ok && b.getAttribute("aria-pressed") !== "true"; });
    btns.forEach(function (b) { b.classList.remove("is-wrong", "is-correct"); });
    picked.forEach(function (b) { b.classList.add(b._o.ok ? "is-correct" : "is-wrong"); });
    if (!wrongPicked.length && !missing.length) {
      thinkDone = true;
      G.award(thinkTries === 1 ? 2 : 1);
      btns.forEach(function (b) { b.disabled = true; });
      $("#thinkCheck").disabled = true;
      G.sound("ok");
      G.feedback($("#thinkFb"), "ok", "أحسنت! من فوائدِ الإحسانِ إلى الجيران: تنتشرُ المحبّة، ويعيشُ الناسُ في أمان، ويتعاونُ الجيران، ويرضى اللهُ عنّا.");
      G.complete(3);
      return;
    }
    G.sound("bad");
    var msg = "";
    if (wrongPicked.length) msg += wrongPicked.map(function (b) { return b._o.why; }).join(" ") + " ";
    if (missing.length) msg += (missing.length === 1 ? "بقيت فائدةٌ واحدةٌ صحيحةٌ لم تخترْها." : missing.length === 2 ? "بقيت فائدتانِ صحيحتانِ لم تخترْهما." : "بقيت " + ar(missing.length) + " فوائدَ صحيحةٍ لم تخترْها.") + " فكّرْ: ماذا يحدثُ في الحيِّ إذا أحسنَ كلُّ جارٍ إلى جارِه؟";
    G.feedback($("#thinkFb"), "bad", msg);
  });

  /* ---------- ٤) الختام ---------- */
  function showEnd() {
    var r = G.finish();
    G.complete(4);
    G.renderStars($("#endStars"), r.stars);
    var msg = "نقاطُك: " + ar(r.points) + " من " + ar(r.max) + ".";
    if (r.stars < 3) msg += " يمكنك إعادةُ النشاطِ لتجمعَ نجومًا أكثر.";
    $("#endScore").textContent = msg;
    G.sound("win");
    G.confetti();
  }
  $("#restart").addEventListener("click", function () { window.location.reload(); });

  G.initActivity({
    id: "jeeran",
    maxPoints: SITS.length + ROWS.length + 2,
    onEnter: function (i) { if (i === 4) showEnd(); }
  });
  setMeter(0, false);
  showSit();
  buildWords();
  buildThink();
})();
