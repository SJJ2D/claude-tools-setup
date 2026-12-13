/* متحف الخلايا المتخصصة (المسار الثالث)
   المشهد ثلاثي الأبعاد مبني بالكامل من أشكال هندسية في three.js داخل A-Frame،
   والنصوص العربية داخل المشهد مرسومة على لوحات canvas ثم مستعملة خامةً. */
(function () {
  'use strict';
  var THREE = AFRAME.THREE;
  var FONT = "Tajawal, 'Noto Naskh Arabic', 'Noto Kufi Arabic', sans-serif";
  var R_CASE = 2.7;               // بعد الخزائن عن مركز القاعة
  var STEP = Math.PI / 3;         // ست خزائن، بين كل خزانتين 60 درجة
  var KEY = 'cells-high-v1';

  /* ================= البيانات ================= */
  // ar: نموذج GLB يُعرض في عارض الواقع المعزز من بطاقة الدليل (لخليتين فقط)
  var CELLS = [
    { id: 'rbc', name: 'خلية الدم الحمراء', color: '#e53e3e', job: 'oxy',
      where: 'في الدم، داخل الأوعية الدموية.',
      clues: ['قرص صغير مستدير، رقيق في الوسط وسميك عند الحافة. نسمي هذا الشكل (مقعر الوجهين).',
              'لا توجد فيها نواة عند الإنسان.',
              'مرنة، تنثني بسهولة.',
              'توجد في الدم بأعداد كبيرة جدًا.'],
      probe: 'إذا لم تكن في الخلية نواة، فماذا يمكن أن يملأ المكان الفارغ؟',
      self: 'خلية الدم الحمراء قرص صغير مرن بلا نواة.',
      just: { options: ['قرص رقيق بلا نواة، فيتسع داخلها لحمل كمية كبيرة من الأكسجين.',
                        'فيها بلاستيدات خضراء كثيرة تصنع الأكسجين.',
                        'لها امتداد طويل يدخل بين حبيبات التربة.'],
              why: 'شكلها الرقيق يجعل مساحة سطحها كبيرة، وعدم وجود نواة يترك مكانًا أكبر لحمل الأكسجين. ومرونتها تساعدها على المرور في الأوعية الدموية الدقيقة.' } },
    { id: 'root', name: 'خلية الشعيرة الجذرية', color: '#b7791f', job: 'water',
      where: 'على سطح الجذر، بين حبيبات التربة.',
      clues: ['لها امتداد طويل رفيع يخرج من جانبها.',
              'لا توجد فيها بلاستيدات خضراء.',
              'لها جدار خلوي وفجوة عصارية كبيرة.'],
      probe: 'ماذا يحدث لمساحة سطح الخلية الملامس للتربة عندما يكون لها امتداد طويل؟',
      self: 'خلية الشعيرة الجذرية لها امتداد طويل بين حبيبات التربة.',
      just: { options: ['لها امتداد طويل رفيع يزيد مساحة سطحها الملامس للتربة، فتمتص ماءً أكثر.',
                        'فيها بلاستيدات خضراء كثيرة تمتص ضوء الشمس.',
                        'طويلة متفرعة تنقل الرسائل إلى الجذر.'],
              why: 'كلما زادت مساحة السطح الملامس للتربة زاد الماء الذي تمتصه الخلية. ولا توجد فيها بلاستيدات خضراء، لأن ضوء الشمس لا يصل إليها تحت التربة.' } },
    { id: 'neuron', name: 'الخلية العصبية', color: '#805ad5', job: 'msg',
      where: 'في الدماغ والحبل الشوكي والأعصاب.',
      clues: ['لها جسم صغير فيه النواة.',
              'تخرج من جسمها فروع قصيرة كثيرة.',
              'لها امتداد طويل جدًا، ينتهي بتفرعات صغيرة.',
              'قد يصل طول امتدادها في جسم الإنسان إلى متر تقريبًا.'],
      probe: 'لماذا تحتاج خلية إلى أن تكون طويلة ومتفرعة إلى هذا الحد؟',
      self: 'الخلية العصبية طويلة جدًا، ولها فروع كثيرة.',
      just: { options: ['طويلة ولها فروع كثيرة، فتتصل بخلايا أخرى بعيدة وتنقل إليها الرسائل.',
                        'قرص صغير بلا نواة يسير في الدم.',
                        'فيها فجوة عصارية كبيرة تخزن الرسائل.'],
              why: 'الامتداد الطويل يوصل الرسالة إلى مكان بعيد، والفروع الكثيرة تتصل بخلايا كثيرة. لذلك تنتقل الرسائل العصبية بسرعة بين الدماغ وأجزاء الجسم.' } },
    { id: 'guard', name: 'الخلايا الحارسة', color: '#319795', job: 'stoma',
      where: 'على سطح الورقة.',
      clues: ['زوج من الخلايا، شكل كل واحدة منهما يشبه حبة الفاصولياء.',
              'بين الخليتين فتحة صغيرة اسمها (الثغر).',
              'فيهما بلاستيدات خضراء.',
              'راقب الفتحة بينهما جيدًا: هل تبقى كما هي؟'],
      probe: 'ماذا يحدث للثغر عندما يتغير شكل الخليتين؟',
      self: 'الخلايا الحارسة أزواج، وكل زوج منها يحيط بفتحة صغيرة في الورقة.',
      just: { options: ['خليتان متقابلتان حول الثغر، يتغير شكلهما فيتسع الثغر أو يضيق.',
                        'خلية واحدة طويلة لها امتداد في التربة.',
                        'قرص مقعر بلا نواة.'],
              why: 'عندما يتغير شكل الخليتين الحارستين يتسع الثغر أو يضيق. وبهذا تتحكمان في مرور الغازات وبخار الماء بين الورقة والهواء.' } },
    { id: 'muscle', name: 'الخلية العضلية', color: '#dd6b20', job: 'move',
      where: 'في عضلات الجسم.',
      clues: ['طويلة ورفيعة.',
              'راقبها جيدًا: يقصر طولها، ثم يعود كما كان.',
              'فيها ميتوكندريا كثيرة جدًا.'],
      probe: 'لماذا تحتاج هذه الخلية إلى عدد كبير من الميتوكندريا؟',
      self: 'الخلية العضلية طويلة، يقصر طولها ثم يعود، وفيها ميتوكندريا كثيرة.',
      just: { options: ['طويلة تستطيع أن تقصر، وفيها ميتوكندريا كثيرة تمدها بالطاقة.',
                        'فيها بلاستيدات خضراء كثيرة تصنع طاقة الحركة.',
                        'قرص مقعر يسهّل مرورها في الدم.'],
              why: 'عندما تقصر الخلايا العضلية معًا تنقبض العضلة، فيتحرك الجزء المتصل بها. والانقباض يحتاج إلى طاقة كثيرة، والميتوكندريا مصدر طاقة الخلية.' } },
    { id: 'palisade', name: 'الخلية العمادية', color: '#2f855a', job: 'food',
      where: 'في الجزء العلوي من الورقة، تحت سطحها مباشرة.',
      clues: ['طويلة، تقف متراصة بجانب بعضها مثل الأعمدة.',
              'مليئة بالبلاستيدات الخضراء.',
              'لها جدار خلوي.'],
      probe: 'لماذا توجد هذه الخلايا قريبة من سطح الورقة الذي يواجه الشمس؟',
      self: 'الخلية العمادية مليئة بالبلاستيدات الخضراء.',
      just: { options: ['مليئة بالبلاستيدات الخضراء التي فيها الكلوروفيل، فتمتص ضوءًا كثيرًا لصنع الغذاء.',
                        'فيها ميتوكندريا كثيرة تصنع الغذاء من ضوء الشمس.',
                        'بلا نواة، فيتسع داخلها لتخزين الغذاء.'],
              why: 'البلاستيدات الخضراء فيها الكلوروفيل الذي يمتص ضوء الشمس لصنع الغذاء بالبناء الضوئي. ووجود هذه الخلايا في أعلى الورقة يجعلها قريبة من الضوء.' } }
  ];

  var IC = {
    oxy: '<svg viewBox="0 0 40 40"><circle cx="16" cy="22" r="11" fill="#fed7d7" stroke="#e53e3e" stroke-width="2.5"/><circle cx="30" cy="12" r="6" fill="#fed7d7" stroke="#e53e3e" stroke-width="2.5"/><text x="16" y="27" text-anchor="middle" font-size="12" font-weight="800" fill="#c53030" font-family="sans-serif">O₂</text></svg>',
    msg: '<svg viewBox="0 0 40 40"><path d="M22 3 9 23h10l-3 14 15-21H21z" fill="#e9d8fd" stroke="#805ad5" stroke-width="2.5" stroke-linejoin="round"/></svg>',
    move: '<svg viewBox="0 0 40 40"><circle cx="24" cy="6.5" r="4" fill="#dd6b20"/><path d="M22 12 17 22l7 4-3 10M17 22l-7 7M20 14l8 5 6-3M13 15l7-2" fill="none" stroke="#dd6b20" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    energy: '<svg viewBox="0 0 40 40"><rect x="5" y="11" width="27" height="18" rx="4" fill="#feebc8" stroke="#dd6b20" stroke-width="2.5"/><rect x="32" y="16" width="4" height="8" rx="1.5" fill="#dd6b20"/><path d="M20 13l-6 8h5l-2 6 7-9h-5z" fill="#dd6b20"/></svg>',
    water: '<svg viewBox="0 0 40 40"><path d="M20 4c6 8 10 13 10 18a10 10 0 0 1-20 0c0-5 4-10 10-18z" fill="#bee3f8" stroke="#2b6cb0" stroke-width="2.5"/><path d="M8 36h24" stroke="#b7791f" stroke-width="3" stroke-linecap="round"/></svg>',
    stoma: '<svg viewBox="0 0 40 40"><ellipse cx="20" cy="20" rx="16" ry="12" fill="#b2f5ea" stroke="#319795" stroke-width="2.5"/><ellipse cx="20" cy="20" rx="9" ry="3" fill="#234e52"/></svg>',
    food: '<svg viewBox="0 0 40 40"><circle cx="11" cy="11" r="6" fill="#fefcbf" stroke="#d69e2e" stroke-width="2.5"/><path d="M14 34c0-12 8-20 22-21-1 13-8 21-22 21z" fill="#c6f6d5" stroke="#2f855a" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 34 28 20" stroke="#2f855a" stroke-width="2"/></svg>'
  };
  var JOBS = {
    oxy:   { name: 'نقل الأكسجين', hint: 'ابحث عن خلية صغيرة مرنة تسير بأعداد كبيرة في الدم.' },
    msg:   { name: 'نقل الرسائل', hint: 'ابحث عن خلية طويلة جدًا لها فروع كثيرة.' },
    move:  { name: 'الحركة والانقباض', hint: 'ابحث عن خلية طويلة يقصر طولها، وفيها ميتوكندريا كثيرة.' },
    water: { name: 'امتصاص الماء من التربة', hint: 'ابحث عن خلية لها امتداد رفيع يدخل بين حبيبات التربة.' },
    stoma: { name: 'فتح الثغور وإغلاقها', hint: 'ابحث عن خليتين متقابلتين بينهما فتحة صغيرة.' },
    food:  { name: 'صنع الغذاء', hint: 'ابحث عن خلية مليئة بالبلاستيدات الخضراء.' }
  };
  var JOB_ORDER = ['msg', 'food', 'oxy', 'stoma', 'water', 'move'];

  /* مهمة التصميم: لكل صفة تقدير (key أساسية، must لازمة لكل خلية نباتية، good مفيدة، ok لا تضر، no لا تخدم المهمة).
     plant: المهمة لخلية نباتية، فلا تنال النجمة الثالثة إلا بالجدار الخلوي (كتاب الطالب ص 23). */
  var FEATS = [
    { id: 'mito', name: 'ميتوكندريا كثيرة' },
    { id: 'vac', name: 'فجوة عصارية كبيرة' },
    { id: 'chl', name: 'بلاستيدات خضراء كثيرة' },
    { id: 'wall', name: 'جدار خلوي' },
    { id: 'long', name: 'شكل طويل' }
  ];
  var MISSIONS = [
    { id: 'energy', name: 'خلية تحتاج طاقة كثيرة', icon: 'energy',
      story: 'خلية تعمل بلا توقف طوال اليوم، مثل خلايا عضلات القلب.',
      ask: 'أيّ تركيب في الخلية هو مصدر طاقتها؟', key: 'mito',
      fit: { mito: ['key', 'الميتوكندريا مصدر طاقة الخلية، وكلما كثرت زادت الطاقة التي تنتجها.'],
             long: ['ok', 'الشكل الطويل يناسب الخلية العضلية لتنقبض، لكنه لا يزيد الطاقة.'],
             vac:  ['no', 'الفجوة العصارية تخزن الماء والغذاء، لكنها ليست مصدر الطاقة.'],
             chl:  ['no', 'البلاستيدات الخضراء تصنع الغذاء، أما مصدر طاقة الخلية فهو الميتوكندريا.'],
             wall: ['no', 'الجدار الخلوي يدعم الخلية ويحميها، ولا يزيد طاقتها.'] } },
    { id: 'store', name: 'خلية تخزن ماءً كثيرًا', icon: 'water', plant: true,
      story: 'خلية في نبتة صحراوية تخزن الماء لأيام الجفاف.',
      ask: 'أيّ تركيب يشبه البالون ويخزن الماء؟', key: 'vac',
      fit: { vac:  ['key', 'الفجوة العصارية تخزن الماء، وكلما كبرت خزنت ماءً أكثر.'],
             wall: ['must', 'هذه خلية نباتية، والجدار الخلوي الصلب يدعمها ويحافظ على شكلها وهي ممتلئة بالماء.'],
             long: ['ok', 'الشكل الطويل لا يضر، لكن الذي يخزن الماء هو الفجوة العصارية.'],
             mito: ['no', 'الميتوكندريا مصدر الطاقة، ولا تخزن الماء.'],
             chl:  ['no', 'البلاستيدات الخضراء تصنع الغذاء، ولا تخزن الماء.'] } },
    { id: 'light', name: 'خلية تمتص ضوءًا كثيرًا', icon: 'food', plant: true,
      story: 'خلية في ورقة نبات تصنع غذاءً كثيرًا من ضوء الشمس.',
      ask: 'أيّ تركيب فيه الكلوروفيل الذي يمتص ضوء الشمس؟', key: 'chl',
      fit: { chl:  ['key', 'البلاستيدات الخضراء فيها الكلوروفيل الذي يمتص ضوء الشمس لصنع الغذاء.'],
             wall: ['must', 'هذه خلية نباتية، والجدار الخلوي يدعمها ويكسبها شكلها ويحميها.'],
             long: ['good', 'الخلية العمادية طويلة، فتتسع لبلاستيدات خضراء كثيرة.'],
             vac:  ['ok', 'الخلية النباتية فيها عادة فجوة عصارية كبيرة، لكنها لا تمتص الضوء.'],
             mito: ['no', 'الميتوكندريا مصدر الطاقة، أما امتصاص الضوء فعمل البلاستيدات الخضراء.'] } }
  ];

  /* بطاقة الأدلة: وظائف التراكيب التي تذكرها الخزائن (نص كتاب الطالب، ص 22 و23) */
  var GLOSS = [
    { k: 'mito', t: 'الميتوكندريا', d: 'مصدر طاقة الخلية.' },
    { k: 'chl', t: 'البلاستيدات الخضراء', d: 'فيها الكلوروفيل الذي يمتص ضوء الشمس لصنع الغذاء.' },
    { k: 'nuc', t: 'النواة', d: 'مركز التحكم في معظم الخلايا.' },
    { k: 'wall', t: 'الجدار الخلوي', d: 'طبقة صلبة تدعم الخلية النباتية.' },
    { k: 'vac', t: 'الفجوة العصارية', d: 'تخزن الماء والغذاء.' }
  ];
  function glossList() {
    return '<ul class="gloss">' + GLOSS.map(function (g) { return '<li><span class="gi" aria-hidden="true"><i class="fdot ' + g.k + '"></i></span><span><b>' + g.t + ':</b> ' + g.d + '</span></li>'; }).join('') + '</ul>';
  }
  var CUBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8 20 7.2v9.6L12 21.2 4 16.8V7.2z"/><path d="M4 7.2 12 11.6l8-4.4M12 11.6v9.6"/></svg>';
  var AR_LABEL = 'اعرض الخلايا الست على مكتبي (واقع معزز)';

  /* ================= أدوات canvas ================= */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mkCanvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function wrap(ctx, text, maxW) {
    var words = text.split(' '), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function fitFont(ctx, text, weight, size, maxW) { do { ctx.font = weight + ' ' + size + 'px ' + FONT; size -= 2; } while (ctx.measureText(text).width > maxW && size > 18); }
  function check(ctx, x, y, s, col) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = s * 0.32; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x - s * 0.3, y + s * 0.7); ctx.lineTo(x + s, y - s * 0.7); ctx.stroke(); ctx.restore(); }
  function star(ctx, x, y, r, col) { ctx.save(); ctx.fillStyle = col; ctx.beginPath(); for (var k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, rr2 = k % 2 ? r * 0.45 : r; ctx.lineTo(x + rr2 * Math.cos(a), y + rr2 * Math.sin(a)); } ctx.closePath(); ctx.fill(); ctx.restore(); }
  function toTex(canvas) { var t = new THREE.CanvasTexture(canvas); if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace; else t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; }

  var drawers = [];
  function textPlane(w, h, pxW, draw, state) {
    var c = mkCanvas(pxW, Math.round(pxW * h / w)), t = toTex(c);
    var item = { c: c, t: t, state: state };
    item.redraw = function () { var ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height); ctx.direction = 'rtl'; draw(ctx, c.width, c.height, item.state); t.needsUpdate = true; };
    item.redraw(); drawers.push(item);
    item.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
    return item;
  }
  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var all = Promise.all(['800 40px Tajawal', '700 40px Tajawal', '500 40px Tajawal'].map(function (f) { return document.fonts.load(f, 'خلية'); }));
    return Promise.race([all, new Promise(function (r) { setTimeout(r, 3500); })]).catch(function () {});
  }

  /* ================= مواد ونماذج الخلايا ================= */
  function M(color, o) { return new THREE.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.55, metalness: 0 }, o || {})); }
  function MT(color, opacity, o) { return M(color, Object.assign({ transparent: true, opacity: opacity, depthWrite: false, side: THREE.DoubleSide }, o || {})); }
  function mesh(geo, mat, x, y, z) { var m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); return m; }
  function tube(pts, r, mat) { var curve = new THREE.CatmullRomCurve3(pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); })); var m = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, r, 8, false), mat); m.userData.curve = curve; return m; }

  function buildRBC() {
    var g = new THREE.Group(), pts = [], N = 40, R = 0.17, s = R / 3.91;
    function T(x) { return Math.sqrt(Math.max(0, 1 - x * x)) * (0.81 + 7.83 * x * x - 4.39 * x * x * x * x) * s / 2 + 0.004; }
    for (var k = 0; k <= N; k++) { var x = Math.sin(k / N * Math.PI / 2); pts.push(new THREE.Vector2(x * R, T(x))); }
    for (k = N - 1; k >= 0; k--) { x = Math.sin(k / N * Math.PI / 2); pts.push(new THREE.Vector2(x * R, -T(x))); }
    pts[N].y = 0; var geo = new THREE.LatheGeometry(pts, 72);
    var pos = geo.attributes.position, cols = new Float32Array(pos.count * 3), c1 = new THREE.Color('#8a1020'), c2 = new THREE.Color('#e8394a'), tmp = new THREE.Color();
    for (k = 0; k < pos.count; k++) { var rr0 = Math.hypot(pos.getX(k), pos.getZ(k)) / R, f = Math.min(1, Math.max(0, (rr0 - 0.12) / 0.6)); tmp.copy(c1).lerp(c2, f * f * (3 - 2 * f)); cols[k * 3] = tmp.r; cols[k * 3 + 1] = tmp.g; cols[k * 3 + 2] = tmp.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    var mat = M('#ffffff', { vertexColors: true, roughness: 0.4, side: THREE.DoubleSide, emissive: '#3b0000', emissiveIntensity: 0.2 });
    var a = mesh(geo, mat, 0, 0.02, 0.04); a.rotation.set(1.05, 0, 0.2);
    var b = mesh(geo, mat, -0.21, -0.16, -0.12); b.scale.setScalar(0.72); b.rotation.set(0.4, 0, -0.6);
    var c = mesh(geo, mat, 0.22, 0.17, -0.1); c.scale.setScalar(0.66); c.rotation.set(1.6, 0.3, 0.9);
    g.add(a, b, c);
    g.userData.tick = function (t) { a.rotation.z = 0.2 + Math.sin(t * 0.7) * 0.35; b.position.y = -0.16 + Math.sin(t * 1.1) * 0.02; c.position.y = 0.17 + Math.sin(t * 0.9 + 1) * 0.02; };
    return g;
  }

  function buildNeuron() {
    var g = new THREE.Group(), body = M('#9f7aea', { roughness: 0.5, emissive: '#2a1659', emissiveIntensity: 0.25 });
    var sx = 0.15;
    var soma = mesh(new THREE.SphereGeometry(0.075, 28, 20), MT('#b794f4', 0.75, { depthWrite: true, side: THREE.FrontSide }), sx, 0.03, 0); soma.scale.set(1, 0.9, 0.85);
    var nuc = mesh(new THREE.SphereGeometry(0.032, 20, 14), M('#44337a'), sx, 0.03, 0);
    g.add(nuc, soma);
    var dirs = [35, 80, 125, -35, -85];
    dirs.forEach(function (deg, n) {
      var a = deg * Math.PI / 180, z = (n % 2 ? 0.04 : -0.04);
      var p0 = [sx + Math.cos(a) * 0.06, 0.03 + Math.sin(a) * 0.06, 0], p1 = [sx + Math.cos(a) * 0.15, 0.03 + Math.sin(a) * 0.15, z];
      g.add(tube([p0, [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + 0.01, z / 2], p1], 0.011, body));
      [-0.55, 0.5].forEach(function (da) {
        var b = a + da, p2 = [p1[0] + Math.cos(b) * 0.08, p1[1] + Math.sin(b) * 0.08, z + da * 0.05];
        g.add(tube([p1, [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, (p1[2] + p2[2]) / 2], p2], 0.0065, body));
        g.add(mesh(new THREE.SphereGeometry(0.008, 8, 6), body, p2[0], p2[1], p2[2]));
      });
      g.add(mesh(new THREE.SphereGeometry(0.011, 10, 8), body, p1[0], p1[1], p1[2]));
    });
    var axon = tube([[sx - 0.06, 0.02, 0], [0.0, -0.02, 0.02], [-0.16, 0.025, -0.02], [-0.3, -0.005, 0.01]], 0.014, body);
    g.add(axon);
    var knob = M('#d6bcfa', { emissive: '#553c9a', emissiveIntensity: 0.3 });
    [[0.07, 0.05], [0.035, -0.05], [-0.04, 0.06], [-0.07, -0.03]].forEach(function (d) {
      var e = [-0.395, -0.005 + d[0], d[1]];
      g.add(tube([[-0.3, -0.005, 0.01], [-0.35, -0.005 + d[0] * 0.5, d[1] * 0.5], e], 0.007, body));
      g.add(mesh(new THREE.SphereGeometry(0.014, 10, 8), knob, e[0], e[1], e[2]));
    });
    var spark = mesh(new THREE.SphereGeometry(0.02, 12, 10), new THREE.MeshBasicMaterial({ color: '#fefcbf', toneMapped: false }));
    var glow = mesh(new THREE.SphereGeometry(0.036, 12, 10), new THREE.MeshBasicMaterial({ color: '#f6e05e', transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false }));
    spark.add(glow); g.add(spark);
    g.scale.setScalar(0.95);
    g.userData.tick = function (t) { var k = (t * 0.45) % 1; spark.position.copy(axon.userData.curve.getPointAt(k)); spark.visible = k < 0.98; };
    return g;
  }

  function buildMuscle() {
    var g = new THREE.Group(), inner = new THREE.Group(), rnd = rng(7);
    var shell = mesh(new THREE.CapsuleGeometry(0.075, 0.6, 10, 28), MT('#f687b3', 0.4, { roughness: 0.35 }));
    shell.rotation.z = Math.PI / 2; shell.renderOrder = 2;
    var ringM = MT('#b83280', 0.35, { side: THREE.FrontSide });
    for (var k = 0; k < 15; k++) { var ring = mesh(new THREE.TorusGeometry(0.0755, 0.0025, 6, 36), ringM, -0.28 + k * 0.04, 0, 0); ring.rotation.y = Math.PI / 2; inner.add(ring); }
    var mitoG = new THREE.CapsuleGeometry(0.011, 0.032, 4, 10), mitoM = M('#ed8936', { emissive: '#7b341e', emissiveIntensity: 0.35 });
    for (k = 0; k < 30; k++) {
      var x = -0.3 + rnd() * 0.6, a = rnd() * Math.PI * 2, r = 0.012 + rnd() * 0.042;
      var m = mesh(mitoG, mitoM, x, Math.cos(a) * r, Math.sin(a) * r); m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); inner.add(m);
    }
    var nucM = M('#6b46c1');
    [-0.18, 0.02, 0.2].forEach(function (x, n) { var nu = mesh(new THREE.SphereGeometry(0.02, 16, 12), nucM, x, n % 2 ? -0.05 : 0.05, 0.02); nu.scale.set(2.1, 0.8, 0.9); inner.add(nu); });
    inner.add(shell); g.add(inner);
    g.userData.tick = function (t) { var c = (Math.sin(t * 2.2) + 1) / 2; inner.scale.set(1 - 0.2 * c, 1 + 0.12 * c, 1 + 0.12 * c); };
    return g;
  }

  function buildRoot() {
    var g = new THREE.Group(), inner = new THREE.Group(), rnd = rng(11);
    var wallM = MT('#e0b56a', 0.5, { roughness: 0.6, emissive: '#5c3a10', emissiveIntensity: 0.15 });
    var lineM = M('#8b5e34', { side: THREE.BackSide });   // حدّ داكن حول الخلية ليظهر شكلها بوضوح
    var box = mesh(new THREE.BoxGeometry(0.24, 0.2, 0.2), wallM, -0.2, 0, 0); box.renderOrder = 2;
    var edges = new THREE.LineSegments(new THREE.EdgesGeometry(box.geometry), new THREE.LineBasicMaterial({ color: '#8b5e34' })); edges.position.copy(box.position);
    var hair = mesh(new THREE.CapsuleGeometry(0.034, 0.46, 8, 20), wallM, 0.18, -0.04, 0); hair.rotation.z = Math.PI / 2; hair.renderOrder = 2;
    var hairLine = mesh(new THREE.CapsuleGeometry(0.041, 0.46, 8, 20), lineM, 0.18, -0.04, 0); hairLine.rotation.z = Math.PI / 2;
    inner.add(hairLine);
    var vac = mesh(new THREE.SphereGeometry(0.068, 24, 16), MT('#90cdf4', 0.55, { depthWrite: true, side: THREE.FrontSide }), -0.22, 0.015, 0); vac.scale.set(1.1, 1, 1);
    var nuc = mesh(new THREE.SphereGeometry(0.028, 18, 12), M('#6b46c1'), -0.11, -0.05, 0.03);
    inner.add(vac, nuc, box, edges, hair);
    var soilM = [M('#975a16', { roughness: 0.9 }), M('#b7791f', { roughness: 0.9 }), M('#744210', { roughness: 0.9 })];
    for (var k = 0; k < 16; k++) {
      var x = -0.02 + rnd() * 0.46, y = -0.04 + (rnd() < 0.5 ? -1 : 1) * (0.055 + rnd() * 0.06), z = (rnd() - 0.5) * 0.18;
      var s = mesh(new THREE.DodecahedronGeometry(0.018 + rnd() * 0.017, 0), soilM[k % 3], x, y, z); s.rotation.set(rnd() * 3, rnd() * 3, 0); inner.add(s);
    }
    var dropM = MT('#63b3ed', 0.8, { depthWrite: true, side: THREE.FrontSide });
    for (k = 0; k < 6; k++) inner.add(mesh(new THREE.SphereGeometry(0.01, 10, 8), dropM, 0.03 + k * 0.07, -0.04 + (k % 2 ? 0.05 : -0.05), (rnd() - 0.5) * 0.12));
    inner.position.x = -0.062; g.add(inner); g.scale.setScalar(1.15);
    return g;
  }

  function buildGuard() {
    var g = new THREE.Group(), plate = new THREE.Group();
    plate.add(mesh(new THREE.BoxGeometry(0.72, 0.5, 0.03), M('#9ae6b4', { roughness: 0.7 }), 0, 0, -0.03));
    var epiM = M('#c6f6d5', { roughness: 0.7 }), rnd = rng(5);
    [[-0.27, 0.15], [0.27, 0.15], [-0.27, -0.15], [0.27, -0.15], [0, 0.205], [0, -0.205]].forEach(function (p) {
      var e = mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.012, 6), epiM, p[0], p[1], -0.01); e.rotation.x = Math.PI / 2; e.rotation.y = rnd(); e.scale.set(1.2, 1, 0.8); plate.add(e);
    });
    var pore = mesh(new THREE.CircleGeometry(0.075, 32), new THREE.MeshBasicMaterial({ color: '#163a2a' }), 0, 0, -0.012);
    var pair = new THREE.Group(), gm = M('#68d391', { roughness: 0.45, emissive: '#1c4532', emissiveIntensity: 0.2 }), chlM = M('#22543d');
    [0, Math.PI].forEach(function (rot) {
      var half = new THREE.Group();
      half.add(mesh(new THREE.TorusGeometry(0.115, 0.05, 16, 40, Math.PI), gm));
      for (var k = 0; k < 6; k++) { var a = 0.25 + k * (Math.PI - 0.5) / 5; half.add(mesh(new THREE.SphereGeometry(0.011, 10, 8), chlM, Math.cos(a) * 0.115, Math.sin(a) * 0.115, 0.045)); }
      half.rotation.z = rot; pair.add(half);
    });
    var stoma = new THREE.Group(); stoma.add(pore, pair); stoma.scale.set(1.45, 1, 1);
    plate.add(stoma); plate.rotation.x = -0.35; g.add(plate);
    g.userData.spin = false;
    g.userData.tick = function (t) { var o = (Math.sin(t * 1.3) + 1) / 2; pair.scale.y = 0.5 + 0.5 * o; pore.scale.y = 0.25 + 0.75 * o; g.rotation.y = Math.sin(t * 0.35) * 0.55; };
    return g;
  }

  function buildPalisade() {
    var g = new THREE.Group(), rnd = rng(3);
    var shellM = MT('#c6f6d5', 0.33, { roughness: 0.4 }), chlG = new THREE.SphereGeometry(0.016, 12, 8), chlM = M('#22863a', { emissive: '#0b3d1c', emissiveIntensity: 0.3 });
    var edgeM = new THREE.LineBasicMaterial({ color: '#2f855a', transparent: true, opacity: 0.5 });
    [-0.165, 0, 0.165].forEach(function (x) {
      var col = mesh(new THREE.CapsuleGeometry(0.072, 0.3, 8, 20), shellM, x, -0.02, 0); col.renderOrder = 2; g.add(col);
      var e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(0.073, 0.073, 0.3, 12, 1, true), 30), edgeM); e.position.set(x, -0.02, 0); g.add(e);
      g.add(mesh(new THREE.SphereGeometry(0.026, 16, 12), M('#6b46c1'), x + 0.01, -0.06, 0.01));
      for (var k = 0; k < 22; k++) { var a = rnd() * Math.PI * 2, r = 0.04 + rnd() * 0.02; var c = mesh(chlG, chlM, x + Math.cos(a) * r, -0.19 + rnd() * 0.34, Math.sin(a) * r); c.scale.set(1.4, 1, 0.8); c.rotation.set(rnd() * 3, rnd() * 3, 0); g.add(c); }
    });
    g.add(mesh(new THREE.BoxGeometry(0.52, 0.035, 0.18), MT('#e6fffa', 0.7, { depthWrite: true }), 0, 0.232, 0));
    return g;
  }
  var BUILD = { rbc: buildRBC, neuron: buildNeuron, muscle: buildMuscle, root: buildRoot, guard: buildGuard, palisade: buildPalisade };

  /* ================= رسومات اللوحات ================= */
  function drawSign(ctx, W, H, st) {
    var c = CELLS[st.i];
    rr(ctx, 10, 10, W - 20, H - 20, 46); ctx.fillStyle = 'rgba(255,255,255,0.97)'; ctx.fill();
    ctx.lineWidth = 12; ctx.strokeStyle = st.state === 'match' ? '#d69e2e' : c.color; ctx.stroke();
    var cx = W - 100, cy = H / 2;
    ctx.beginPath(); ctx.arc(cx, cy, 62, 0, 7); ctx.fillStyle = st.state === 'match' ? '#d69e2e' : st.state === 'ev' ? '#2f855a' : c.color; ctx.fill();
    if (st.state === 'match') star(ctx, cx, cy, 40, '#fff');
    else if (st.state === 'ev') check(ctx, cx, cy, 30, '#fff');
    else { ctx.fillStyle = '#fff'; ctx.font = '800 70px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(st.i + 1), cx, cy + 6); }
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    var tx = W - 190, maxW = W - 240;
    ctx.fillStyle = '#1a202c'; fitFont(ctx, c.name, 800, 66, maxW); ctx.fillText(c.name, tx, H * 0.36);
    var label, col, bg;
    if (st.state === 'match') { label = 'الوظيفة: ' + JOBS[c.job].name; col = '#744210'; bg = '#fefcbf'; }
    else if (st.state === 'ev') { label = 'جمعت الدليل'; col = '#22543d'; bg = '#e6f4ec'; }
    else { label = 'اضغط لترى بطاقة الدليل'; col = '#4a5568'; bg = '#edf2f7'; }
    fitFont(ctx, label, 700, 40, maxW - 30);
    var lw = ctx.measureText(label).width + 44;
    rr(ctx, tx - lw + 18, H * 0.62 - 34, lw, 68, 34); ctx.fillStyle = bg; ctx.fill();
    ctx.fillStyle = col; ctx.fillText(label, tx - 4, H * 0.63 + 2);
  }

  function drawPanel(ctx, W, H, i) {
    if (i == null) return; var c = CELLS[i];
    // النص أولًا، ثم خلفية البطاقة خلفه بطول المحتوى فقط (الباقي شفاف)
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.font = '800 46px ' + FONT;
    ctx.fillText('بطاقة الدليل: ' + c.name, W - 34, 56);
    var y = 146, x = W - 40, maxW = W - 80;
    ctx.fillStyle = '#2d3748'; ctx.font = '800 36px ' + FONT;
    wrap(ctx, 'أين توجد؟ ' + c.where, maxW).forEach(function (ln) { ctx.fillText(ln, x, y); y += 48; }); y += 10;
    ctx.font = '500 36px ' + FONT;
    c.clues.forEach(function (cl) { wrap(ctx, cl, maxW - 30).forEach(function (ln, k) { if (!k) { ctx.beginPath(); ctx.arc(x - 8, y, 8, 0, 7); ctx.fillStyle = c.color; ctx.fill(); } ctx.fillStyle = '#1a202c'; ctx.fillText(ln, x - 30, y); y += 48; }); y += 8; });
    y += 6; ctx.font = '700 35px ' + FONT; var pl = wrap(ctx, 'فكّر: ' + c.probe, maxW - 30);
    rr(ctx, 30, y - 8, W - 60, pl.length * 46 + 26, 18); ctx.fillStyle = '#fef3c7'; ctx.fill();
    ctx.fillStyle = '#744210'; pl.forEach(function (ln) { ctx.fillText(ln, x - 10, y + 24); y += 46; });
    var bh = Math.min(H - 12, y + 40);
    ctx.globalCompositeOperation = 'destination-over';
    rr(ctx, 6, 6, W - 12, 96, 34); ctx.fillStyle = c.color; ctx.fill(); ctx.fillRect(6, 60, W - 12, 42);
    rr(ctx, 6, 6, W - 12, bh, 34); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    rr(ctx, 6, 6, W - 12, bh, 34); ctx.lineWidth = 8; ctx.strokeStyle = c.color; ctx.stroke();
  }

  // الجدار بارتفاع 6 م، والخامة تغطي ثلث المحيط (2048 بكسل لكل 14.7 م تقريبًا)
  function drawWall(ctx, W, H) {
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d5e8de'); g.addColorStop(0.5, '#e9f3ed'); g.addColorStop(1, '#f2f7f4'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (var k = 0; k < 4; k++) { var x = (k + 0.5) * W / 4; ctx.fillStyle = 'rgba(15,118,110,0.06)'; rr(ctx, x - 150, 300, 300, 500, 150); ctx.fill(); }
    ctx.fillStyle = '#134e4a'; ctx.fillRect(0, 100, W, 112); ctx.fillStyle = '#38a169'; ctx.fillRect(0, 212, W, 9); ctx.fillRect(0, 91, W, 9);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff'; ctx.font = '800 72px ' + FONT; ctx.fillText('متحف الخلايا المتخصصة', W * 0.25, 160);
    ctx.fillStyle = '#c6f6d5'; ctx.font = '700 56px ' + FONT; ctx.fillText('شكل الخلية يناسب وظيفتها', W * 0.75, 160);
    [W * 0.5, 0, W].forEach(function (x) { ctx.beginPath(); ctx.ellipse(x, 156, 42, 28, 0, 0, 7); ctx.fillStyle = '#c6f6d5'; ctx.fill(); ctx.beginPath(); ctx.arc(x + 8, 154, 10, 0, 7); ctx.fillStyle = '#6b46c1'; ctx.fill(); });
    ctx.fillStyle = '#7fa392'; ctx.fillRect(0, H - 34, W, 34);
  }

  function drawFloor(ctx, W, H) {
    var cx = W / 2, cy = H / 2;
    var g = ctx.createRadialGradient(cx, cy, 40, cx, cy, W / 2); g.addColorStop(0, '#d3dcd7'); g.addColorStop(1, '#a7b6ae'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(40,70,60,0.18)'; ctx.lineWidth = 3;
    [150, 290, 400, 480].forEach(function (r) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); });
    for (var a = 0; a < 24; a++) { var t = a / 24 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(t) * 290, cy + Math.sin(t) * 290); ctx.lineTo(cx + Math.cos(t) * 512, cy + Math.sin(t) * 512); ctx.stroke(); }
    var k = (W / 2) / 7;
    CELLS.forEach(function (c, i) {
      var th = i * STEP, dx = -Math.sin(th), dy = -Math.cos(th), px = cx + dx * R_CASE * k, py = cy + dy * R_CASE * k;
      ctx.strokeStyle = c.color; ctx.globalAlpha = 0.6; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx + dx * 92, cy + dy * 92); ctx.lineTo(cx + dx * (R_CASE - 0.9) * k, cy + dy * (R_CASE - 0.9) * k); ctx.stroke();
      ctx.globalAlpha = 0.3; ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(px, py, 0.88 * k, 0, 7); ctx.fill();
      ctx.globalAlpha = 0.8; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(px, py, 0.88 * k, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
    });
    ctx.beginPath(); ctx.arc(cx, cy, 78, 0, 7); ctx.fillStyle = '#0f766e'; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, 62, 0, 7); ctx.strokeStyle = '#e6fffa'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 22, 0, 7); ctx.fillStyle = '#e6fffa'; ctx.fill();
  }

  /* ================= مكوّن المتحف ================= */
  AFRAME.registerComponent('museum', {
    init: function () {
      var self = this, root = this.el.object3D;
      this.cases = []; this.pulse = false; this.hoverI = -1;
      // الأرضية
      var floorP = textPlane(1, 1, 1024, drawFloor);
      // مستوى بلا رأس في المركز: رأس تحت الكاميرا مباشرة يفسد العمق عندما يكون الميل صفرًا
      var floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: floorP.t, roughness: 0.8 }));
      floor.rotation.x = -Math.PI / 2; root.add(floor);
      // الجدار الدائري (الخامة معكوسة أفقيًا لتُقرأ من الداخل)
      var wallP = textPlane(1, 840 / 2048, 2048, drawWall); wallP.t.wrapS = THREE.RepeatWrapping; wallP.t.repeat.x = -3;
      var wall = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 6, 120, 1, true), new THREE.MeshStandardMaterial({ map: wallP.t, side: THREE.BackSide, roughness: 0.9 }));
      wall.position.y = 3; root.add(wall);
      // السقف وحلقة الإضاءة
      var ceil = mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ color: '#f2f7f4', roughness: 1 }), 0, 6, 0); ceil.rotation.x = Math.PI / 2; root.add(ceil);
      var ring = mesh(new THREE.TorusGeometry(2.4, 0.05, 10, 96), new THREE.MeshBasicMaterial({ color: '#fffbe6', toneMapped: false }), 0, 5.9, 0); ring.rotation.x = Math.PI / 2; root.add(ring);
      // مجسم خلية معلق في وسط القاعة (زينة)
      var deco = new THREE.Group(); deco.position.set(0, 4.4, 0);
      var shellD = mesh(new THREE.SphereGeometry(0.42, 32, 24), MT('#bee3f8', 0.3, { roughness: 0.2 })); shellD.rotation.z = 0.5; deco.add(shellD);
      deco.add(mesh(new THREE.SphereGeometry(0.14, 20, 14), M('#805ad5')));
      var dm = M('#ed8936');
      for (var k = 0; k < 7; k++) { var a = k / 7 * Math.PI * 2, mm = mesh(new THREE.CapsuleGeometry(0.03, 0.08, 4, 8), dm, Math.cos(a) * 0.27, Math.sin(a * 2) * 0.1, Math.sin(a) * 0.27); mm.rotation.set(a, a * 2, 0); deco.add(mm); }
      root.add(deco); this.deco = deco;

      CELLS.forEach(function (c, i) { self.cases.push(self.buildCase(root, c, i)); });

      // لوحة الدليل داخل المشهد (تظهر في وضع النظارة فقط)
      this.panel = textPlane(1.2, 0.98, 960, drawPanel, null);
      this.panel.mesh.visible = false; this.panel.mesh.renderOrder = 10; this.panel.mesh.material.alphaTest = 0.02; root.add(this.panel.mesh);

      // مناطق الضغط
      CELLS.forEach(function (c, i) {
        var th = i * STEP, e = document.createElement('a-entity');
        e.setAttribute('position', (-R_CASE * Math.sin(th)).toFixed(3) + ' 1.3 ' + (-R_CASE * Math.cos(th)).toFixed(3));
        e.setAttribute('geometry', 'primitive: cylinder; radius: 0.66; height: 2.7');
        e.setAttribute('material', 'visible: false');
        e.classList.add('hit'); e.classList.add('gaze'); e.setAttribute('data-i', i);
        e.addEventListener('click', function () { App.caseClick(i); });
        e.addEventListener('mouseenter', function () { self.hover(i, true); });
        e.addEventListener('mouseleave', function () { self.hover(i, false); });
        self.el.appendChild(e);
      });
      fontsReady().then(function () { drawers.forEach(function (d) { d.redraw(); }); });
      App.museumReady(this);
    },
    buildCase: function (root, c, i) {
      var th = i * STEP, grp = new THREE.Group();
      grp.position.set(-R_CASE * Math.sin(th), 0, -R_CASE * Math.cos(th)); grp.rotation.y = th;
      var acc = new THREE.Color(c.color);
      grp.add(mesh(new THREE.CylinderGeometry(0.5, 0.58, 0.95, 48), M('#f7fafc', { roughness: 0.35 }), 0, 0.475, 0));
      grp.add(mesh(new THREE.CylinderGeometry(0.6, 0.62, 0.05, 48), M('#cbd5e0'), 0, 0.025, 0));
      var ringM = new THREE.MeshStandardMaterial({ color: acc, emissive: acc, emissiveIntensity: 0.35, roughness: 0.4 });
      var ring = mesh(new THREE.TorusGeometry(0.505, 0.022, 10, 64), ringM, 0, 0.93, 0); ring.rotation.x = Math.PI / 2; grp.add(ring);
      grp.add(mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.03, 48), M('#2d3748', { roughness: 0.6 }), 0, 0.965, 0));
      var glass = mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.9, 48, 1, true), MT('#e6fffa', 0.13, { roughness: 0.05, metalness: 0.1 }), 0, 1.43, 0); glass.renderOrder = 5; grp.add(glass);
      var metal = M('#a0aec0', { metalness: 0.6, roughness: 0.3 });
      var top = mesh(new THREE.TorusGeometry(0.46, 0.018, 8, 64), metal, 0, 1.88, 0); top.rotation.x = Math.PI / 2; grp.add(top);
      grp.add(mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.05, 48), M('#2d3748'), 0, 1.9, 0));
      var lamp = mesh(new THREE.CircleGeometry(0.3, 32), new THREE.MeshBasicMaterial({ color: '#fffbea', toneMapped: false }), 0, 1.872, 0); lamp.rotation.x = Math.PI / 2; grp.add(lamp);
      var cone = mesh(new THREE.ConeGeometry(0.62, 4.0, 40, 1, true), new THREE.MeshBasicMaterial({ color: '#fff7d6', transparent: true, opacity: 0.045, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), 0, 3.95, 0);
      grp.add(cone);
      var model = BUILD[c.id](); var holder = new THREE.Group(); holder.position.set(0, 1.42, 0); holder.add(model); grp.add(holder);
      var sign = textPlane(1.3, 0.4225, 800, drawSign, { i: i, state: 'new' });
      sign.mesh.position.set(0, 2.32, 0.05); sign.mesh.rotation.x = 0.18; grp.add(sign.mesh);
      var rodM = M('#718096', { metalness: 0.5, roughness: 0.4 });
      [-0.45, 0.45].forEach(function (x) { grp.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 3.45, 6), rodM, x, 4.27, 0.0)); });
      root.add(grp);
      // الخلايا الطويلة تتمايل يمينًا ويسارًا بدل الدوران الكامل، كي يبقى طولها ظاهرًا دائمًا
      var sway = c.id === 'neuron' || c.id === 'muscle' || c.id === 'root';
      return { grp: grp, ring: ringM, holder: holder, model: model, sign: sign, spin: c.id !== 'guard' && !sway, sway: sway };
    },
    setState: function (i, state) { var s = this.cases[i].sign; if (s.state.state !== state) { s.state.state = state; s.redraw(); } this.cases[i].done = state === 'match'; },
    hover: function (i, on) {
      this.hoverI = on ? i : (this.hoverI === i ? -1 : this.hoverI);
      var cv = this.el.sceneEl.canvas; if (cv) cv.style.cursor = this.hoverI >= 0 ? 'pointer' : '';
    },
    showPanel: function (i) {
      var p = this.panel; p.state = i; p.redraw();
      var th = i * STEP - 0.5; p.mesh.position.set(-2.15 * Math.sin(th), 1.6, -2.15 * Math.cos(th)); p.mesh.rotation.set(0, th, 0); p.mesh.visible = true;
    },
    hidePanel: function () { this.panel.mesh.visible = false; },
    tick: function (t) {
      var s = t / 1000, self = this;
      this.cases.forEach(function (cs, i) {
        if (cs.spin) cs.holder.rotation.y = s * 0.35 + i;
        else if (cs.sway) cs.holder.rotation.y = Math.sin(s * 0.45 + i) * 0.55;
        if (cs.model.userData.tick) cs.model.userData.tick(s);
        var e = 0.35;
        if (self.pulse && !cs.done) e = 0.5 + 0.5 * Math.sin(s * 4 + i);
        if (self.hoverI === i) e = 1.2;
        cs.ring.emissiveIntensity = e;
        var sc = self.hoverI === i ? 1.06 : 1; cs.holder.scale.setScalar(cs.holder.scale.x + (sc - cs.holder.scale.x) * 0.15);
      });
      this.deco.rotation.y = s * 0.2;
    }
  });

  /* ================= منطق النشاط والواجهة ================= */
  var App = (function () {
    var S, sel = null, museum = null, scene, cam, down = null, dragged = false, toastT, busy = false;
    var $ = function (q) { return document.querySelector(q); };
    function fresh() { return { ev: [0, 0, 0, 0, 0, 0], match: {}, just: {}, tries: {}, jtries: {}, pts: 0, design: {}, phase: 'intro', done: false }; }
    function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.ev && s.ev.length === 6) return s; } catch (e) {} return null; }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
    function evCount() { return S.ev.reduce(function (a, b) { return a + b; }, 0); }
    function doneCount() { return JOB_ORDER.filter(function (j) { return S.just[j]; }).length; }
    function cellOfJob(j) { for (var i = 0; i < 6; i++) if (CELLS[i].job === j) return i; }
    function shuffle(a) { return a.map(function (v) { return [Math.random(), v]; }).sort(function (x, y) { return x[0] - y[0]; }).map(function (x) { return x[1]; }); }
    function esc(t) { return String(t).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }

    // تمييز العدد: من 3 إلى 10 (ومثلها 105 و110) جمع، وما سواها مفرد (0 و15 و20 و100 ... نقطة)
    function nqt(n) { var r = n % 100; return r >= 3 && r <= 10 ? 'نقاط' : 'نقطة'; }
    function toast(msg, kind) { var t = $('#toast'); t.textContent = msg; t.className = 'toast show ' + (kind || ''); clearTimeout(toastT); toastT = setTimeout(function () { t.className = 'toast'; }, 2600); }
    function addPts(n, why) {
      if (!n) return; S.pts += n; save(); renderStatus();
      var p = $('#pts'); p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop');
      toast('+' + n + ' ' + nqt(n) + ': ' + why, 'gold');
    }

    /* ---------- الحالة والشريط ---------- */
    function renderStatus() {
      var ph = $('#phase'), tip = $('#tip');
      $('#ptsN').textContent = S.pts; $('#ptsW').textContent = nqt(S.pts);
      if (S.phase === 'explore') {
        ph.textContent = 'المرحلة 1 من 3: اجمع الأدلة';
        tip.textContent = evCount() < 6 ? 'انظر حولك، واضغط أيّ خزانة لتفتح بطاقة الدليل.' : 'جمعت الأدلة كلها! اضغط (ابدأ التحدي).';
      } else if (S.phase === 'challenge') {
        ph.textContent = 'المرحلة 2 من 3: طابق وبرّر';
        tip.innerHTML = sel ? 'الوظيفة المختارة: <b>(' + JOBS[sel].name + ')</b>. اضغط الخزانة التي فيها الخلية المناسبة.' : 'اختر بطاقة وظيفة من الأسفل، ثم اضغط الخلية التي تناسبها.';
      } else {
        ph.textContent = 'المرحلة 3 من 3: صمّم خلية';
        tip.textContent = S.done ? 'أنهيت مهام المتحف. انتقل إلى التقييم متى شئت.' : 'اضغط (صمّم خليتك) لتبدأ المهمة الأخيرة.';
      }
      renderRadarDots();
    }
    function glossBtn() {
      return '<button type="button" class="gbtn" id="glossBtn" aria-label="بطاقة الأدلة: وظائف تراكيب الخلية" title="بطاقة الأدلة">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8" cy="9.5" r="1.6" fill="currentColor"/><circle cx="8" cy="14.5" r="1.6" fill="currentColor"/><path d="M11.5 9.5h6M11.5 14.5h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
        '<span>بطاقة الأدلة</span></button>';
    }
    function renderBar() {
      var bar = $('#bar'); bar.className = 'bar ph-' + S.phase;
      renderBarInner(bar);
      bar.insertAdjacentHTML('afterbegin', glossBtn());
      $('#glossBtn').onclick = openGloss;
    }
    function renderBarInner(bar) {
      if (S.phase === 'explore') {
        var n = evCount();
        bar.innerHTML = '<div class="evbox"><div class="evtop"><b>الأدلة</b><span>' + n + ' من 6</span></div><div class="evdots">' +
          CELLS.map(function (c, i) { return '<i class="' + (S.ev[i] ? 'on' : '') + '" style="--c:' + c.color + '"></i>'; }).join('') +
          '</div></div><button class="btn' + (n === 6 ? ' glow' : '') + '" id="toCh" type="button"' + (n < 6 ? ' disabled' : '') + '>' + (n < 6 ? lockSvg() : '') + 'ابدأ التحدي</button>';
        $('#toCh').onclick = startChallenge;
      } else if (S.phase === 'challenge') {
        bar.innerHTML = '<div class="jobs" role="list">' + JOB_ORDER.map(function (j) {
          var st = S.just[j] ? 'done' : (S.match[j] != null ? 'half' : ''), on = sel === j ? ' sel' : '';
          return '<button type="button" role="listitem" class="job ' + st + on + '" data-j="' + j + '" aria-pressed="' + (sel === j) + '">' +
            '<span class="ji">' + IC[j] + '</span><span class="jt">' + JOBS[j].name + '</span>' +
            (S.just[j] ? '<span class="jc">' + CELLS[S.match[j]].name + '</span>' : '') + '</button>';
        }).join('') + '</div>';
        bar.querySelectorAll('.job').forEach(function (b) { b.onclick = function () { pickJob(b.getAttribute('data-j')); }; });
      } else {
        bar.innerHTML = '<div class="evbox"><div class="evtop"><b>المطابقة</b><span>6 من 6</span></div><div class="evdots">' + CELLS.map(function () { return '<i class="on gold"></i>'; }).join('') + '</div></div>' +
          '<button class="btn amber" id="toDesign" type="button">' + (S.done ? 'النتيجة النهائية' : 'صمّم خليتك') + '</button>';
        $('#toDesign').onclick = openDesign;
      }
    }
    function lockSvg() { return '<svg class="lk" viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="9" width="12" height="9" rx="2" fill="currentColor"/><path d="M7 9V6a3 3 0 0 1 6 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>'; }

    /* ---------- الخريطة الصغيرة ---------- */
    function renderRadar() {
      var R = 34, html = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="rgba(255,255,255,.92)" stroke="#cbd5e0" stroke-width="2"/>' +
        '<path id="cone" d="M50 50 L33 12 A42 42 0 0 1 67 12 Z" fill="rgba(217,119,6,.28)"/><circle cx="50" cy="50" r="5" fill="#0f766e"/></svg>';
      html += CELLS.map(function (c, i) {
        var th = i * STEP, x = 50 - R * Math.sin(th), y = 50 - R * Math.cos(th);
        return '<button type="button" class="rd" data-i="' + i + '" style="left:' + x + '%;top:' + y + '%;--c:' + c.color + '" aria-label="انظر إلى الخزانة ' + (i + 1) + ': ' + c.name + '">' + (i + 1) + '</button>';
      }).join('');
      var r = $('#radar'); r.innerHTML = html;
      r.querySelectorAll('.rd').forEach(function (b) { b.onclick = function () { turnTo(+b.getAttribute('data-i')); }; });
    }
    function renderRadarDots() {
      document.querySelectorAll('#radar .rd').forEach(function (b) {
        var i = +b.getAttribute('data-i'), j = CELLS[i].job;
        b.className = 'rd' + (S.just[j] ? ' match' : S.ev[i] ? ' ev' : '');
      });
    }
    function yaw() { return cam ? cam.object3D.rotation.y : 0; }
    function loop() {
      var c = document.getElementById('cone');
      if (c) c.setAttribute('transform', 'rotate(' + (-yaw() * 180 / Math.PI).toFixed(1) + ' 50 50)');
      requestAnimationFrame(loop);
    }
    function turnTo(i) {
      var lc = cam && cam.components['look-controls']; if (!lc || !lc.yawObject) return;
      var target = i * STEP, cur = yaw(), d = ((target - cur) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
      var y0 = lc.yawObject.rotation.y, p0 = lc.pitchObject.rotation.x, t0 = performance.now(), D = 700;
      (function step(now) {
        var k = Math.min(1, (now - t0) / D); k = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        lc.yawObject.rotation.y = y0 + d * k; lc.pitchObject.rotation.x = p0 + (0.02 - p0) * k;
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }

    /* ---------- اللوحة السفلية ---------- */
    function openSheet(html, opts) {
      var sh = $('#sheet'); opts = opts || {};
      sh.innerHTML = (opts.noClose ? '' : '<button class="x" type="button" aria-label="إغلاق">×</button>') + html;
      sh.hidden = false; sh.scrollTop = 0; sh.classList.toggle('lockd', !!opts.noClose);
      var x = sh.querySelector('.x'); if (x) x.onclick = closeSheet;
      var f = sh.querySelector('h2'); if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
    }
    function closeSheet() { var sh = $('#sheet'); if (sh.classList.contains('lockd')) return; sh.hidden = true; sh.innerHTML = ''; }

    function evidenceHtml(i, note) {
      var c = CELLS[i];
      return (note ? '<div class="note" style="margin-bottom:8px">' + note + '</div>' : '') +
        '<div class="evcard" style="--c:' + c.color + '"><div class="evh"><span class="num">' + (i + 1) + '</span><div><span class="kick">بطاقة الدليل</span><h2>' + c.name + '</h2></div></div>' +
        '<p class="where"><b>أين توجد؟</b> ' + c.where + '</p>' +
        '<h3>ماذا ألاحظ في شكلها؟</h3><ul class="clues">' + c.clues.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' +
        '<div class="probe"><b>سؤال للتفكير:</b> ' + c.probe + '</div>' +
        '<button class="arcta" id="arOpen" type="button"><span class="ari">' + CUBE + '</span><span>' + AR_LABEL + '</span></button></div>';
    }
    function openEvidence(i, note) {
      var first = !S.ev[i];
      openSheet(evidenceHtml(i, note) + '<div class="row" style="margin-top:12px"><button class="btn" id="evOk" type="button">' + (first ? 'سجّلت الدليل' : 'حسنًا') + '</button></div>');
      $('#evOk').onclick = closeSheet;
      var ab = $('#arOpen'); if (ab) ab.onclick = function () { closeSheet(); openAR(i); };
      if (first) gotEvidence(i);
    }
    // أول مرة يفتح فيها التلميذ بطاقة خلية (في القاعة أو في المتحف المصغّر): دليل جديد و5 نقاط
    function gotEvidence(i) {
      if (S.ev[i]) return false;
      S.ev[i] = 1; save(); museum && museum.setState(i, 'ev');
      addPts(5, 'دليل جديد');
      renderBar(); renderStatus();
      if (evCount() === 6) setTimeout(function () { toast('جمعت الأدلة الست! اضغط (ابدأ التحدي).', 'ok'); }, 2700);
      return true;
    }

    /* ---------- التحدي ---------- */
    function startChallenge() {
      S.phase = 'challenge'; save(); sel = null; renderBar(); renderStatus();
      openSheet('<div class="evcard" style="--c:#d97706"><span class="kick">المرحلة 2 من 3</span><h2>تحدي المطابقة</h2>' +
        '<p>أرسل إليك أمين المتحف ست بطاقات وظائف، ولكل وظيفة خلية واحدة مناسبة.</p><ol class="steps"><li>اضغط بطاقة وظيفة في الأسفل.</li><li>انظر حولك، واضغط الخزانة التي فيها الخلية المناسبة.</li><li>برّر اختيارك: اختر صفة الشكل التي تفسّر قدرتها على هذه الوظيفة.</li></ol>' +
        '<p class="mut">المطابقة الصحيحة من أول مرة = 10 نقاط، ومن المرة الثانية = 5 نقاط. التبرير الصحيح من أول مرة = 5 نقاط.</p></div>' +
        '<div class="row" style="margin-top:12px"><button class="btn" id="chGo" type="button">فهمت، لنبدأ</button></div>');
      $('#chGo').onclick = closeSheet;
      if (museum) museum.pulse = false;
    }
    function pickJob(j) {
      if ($('#sheet').classList.contains('lockd')) { toast('أكمل التبرير أولًا.', 'bad'); return; }
      if (S.match[j] != null && !S.just[j]) { askJustify(S.match[j], j, true); return; }
      if (S.just[j]) { toast('أنجزت هذه الوظيفة: ' + CELLS[S.match[j]].name + '.', 'ok'); return; }
      sel = sel === j ? null : j; if (museum) museum.pulse = !!sel;
      renderBar(); renderStatus(); closeSheet();
    }
    function caseClick(i) {
      if (dragged || busy) return;
      if ($('#sheet').classList.contains('lockd')) { toast('أكمل التبرير أولًا.', 'bad'); return; }
      if (!$('#intro').hidden || !$('#design').hidden) return;
      if (scene && scene.is('vr-mode')) { if (!S.ev[i]) { S.ev[i] = 1; save(); museum.setState(i, 'ev'); S.pts += 5; save(); renderBar(); renderStatus(); } museum.showPanel(i); return; }
      if (S.phase === 'challenge' && sel) return tryMatch(sel, i);
      if (S.phase === 'challenge') return openEvidence(i, 'اختر بطاقة وظيفة من الأسفل أولًا، ثم اضغط الخلية. وهذه أدلة الخلية لتراجعها.');
      openEvidence(i);
    }
    function tryMatch(j, i) {
      var c = CELLS[i];
      for (var k in S.match) if (S.match[k] === i && k !== j) { toast('طابقت هذه الخلية مع وظيفة أخرى. اختر خلية غيرها.', 'bad'); return; }
      S.tries[j] = (S.tries[j] || 0) + 1; save();
      if (c.job === j) {
        S.match[j] = i; save(); sel = null; if (museum) museum.pulse = false;
        addPts(S.tries[j] === 1 ? 10 : 5, 'مطابقة صحيحة');
        renderBar(); renderStatus(); askJustify(i, j);
      } else {
        openSheet('<div class="evcard miss" style="--c:#c53030"><span class="kick">ليست هذه الخلية</span><h2>' + c.name + ' لا تناسب (' + JOBS[j].name + ')</h2>' +
          '<p>' + c.self + ' هل يساعدها هذا الشكل على (' + JOBS[j].name + ')؟ فكّر مرة أخرى.</p><div class="probe"><b>تلميح:</b> ' + JOBS[j].hint + '</div></div>' +
          '<div class="row" style="margin-top:12px"><button class="btn" id="again" type="button">سأبحث مرة أخرى</button></div>');
        $('#again').onclick = closeSheet;
        var g = $('#stage'); g.classList.remove('shake'); void g.offsetWidth; g.classList.add('shake');
      }
    }
    function askJustify(i, j, resumed) {
      var c = CELLS[i], opts = shuffle(c.just.options.map(function (t, k) { return { t: t, ok: k === 0 }; }));
      openSheet('<div class="evcard hit" style="--c:#2f855a"><span class="kick">' + (resumed ? 'أكمل التبرير' : 'مطابقة صحيحة') + '</span><h2>' + c.name + ' ← ' + JOBS[j].name + '</h2>' +
        '<p><b>برّر اختيارك:</b> أيّ صفة في شكلها تفسّر قدرتها على (' + JOBS[j].name + ')؟</p><div class="opts" id="jo">' +
        opts.map(function (o, k) { return '<button type="button" class="opt" data-k="' + k + '">' + o.t + '</button>'; }).join('') + '</div><div id="jfb"></div></div>', { noClose: true });
      var tries = 0;
      document.querySelectorAll('#jo .opt').forEach(function (b) {
        b.onclick = function () {
          var o = opts[+b.getAttribute('data-k')]; tries++;
          if (o.ok) {
            document.querySelectorAll('#jo .opt').forEach(function (x) { x.disabled = true; }); b.classList.add('right');
            if (!S.just[j]) { S.just[j] = 1; S.jtries[j] = tries; save(); if (tries === 1) addPts(5, 'تبرير صحيح'); }
            if (museum) museum.setState(i, 'match');
            $('#jfb').innerHTML = '<div class="fb ok">إجابة صحيحة. ' + c.just.why + '</div><div class="row" style="margin-top:12px"><button class="btn" id="jNext" type="button">' + (doneCount() === 6 ? 'أكملت المطابقة!' : 'الوظيفة التالية') + '</button></div>';
            $('#sheet').classList.remove('lockd');
            $('#jNext').onclick = function () { closeSheet(); renderBar(); renderStatus(); if (doneCount() === 6) challengeDone(); };
            var sh = $('#sheet'); sh.scrollTo({ top: sh.scrollHeight, behavior: 'smooth' });
          } else {
            b.classList.add('wrong'); b.disabled = true;
            $('#jfb').innerHTML = '<div class="fb bad">هذه الصفة لا تفسّر (' + JOBS[j].name + '). ارجع إلى بطاقة الدليل في ذهنك، وجرّب مرة أخرى.</div>';
          }
        };
      });
    }
    function challengeDone() {
      S.phase = 'design'; save(); renderBar(); renderStatus();
      openSheet('<div class="evcard hit" style="--c:#d69e2e"><span class="kick">أحسنت!</span><h2>أنجزت طلب أمين المتحف</h2><p>وضعت تحت كل خلية بطاقة وظيفتها، وبرّرت اختيارك من شكلها:</p><ul class="pairs">' +
        JOB_ORDER.map(function (j) { return '<li><span>' + JOBS[j].name + '</span><b>' + CELLS[S.match[j]].name + '</b></li>'; }).join('') + '</ul>' +
        '<p>بقيت مهمة أخيرة: أن تصمّم أنت خلية لمهمة جديدة.</p></div><div class="row" style="margin-top:12px"><button class="btn amber" id="goD" type="button">صمّم خليتك</button></div>');
      $('#goD').onclick = function () { closeSheet(); openDesign(); };
    }

    /* ---------- مهمة التصميم ---------- */
    var dm = null, df = {}, dAttempts = {};
    function openDesign() {
      closeSheet(); var d = $('#design'); d.hidden = false; d.scrollTop = 0;
      if (!d.dataset.built) buildDesign();
      if (S.done) showFinal(false);
    }
    function buildDesign() {
      var d = $('#design'); d.dataset.built = 1;
      d.innerHTML = '<div class="dwrap">' +
        '<div class="card dhead"><span class="kick">المرحلة 3 من 3 · مهمة إبداعية</span><h2>صمّم خلية لمهمة جديدة</h2><p>اقترح على أمين المتحف خلية لمهمة جديدة. اختر مهمة، ثم أعطِ خليتك الصفات التي تساعدها على أدائها. تذكّر ما رأيته في المتحف: شكل الخلية وتراكيبها يناسبان وظيفتها.</p></div>' +
        '<div class="card"><h3><span class="sn">1</span>اختر المهمة</h3><div class="missions">' + MISSIONS.map(function (m) {
          return '<button type="button" class="mis" data-m="' + m.id + '"><span class="ji">' + IC[m.icon] + '</span><span><b>' + m.name + '</b><small>' + m.story + '</small></span><span class="mst" data-ms="' + m.id + '"></span></button>';
        }).join('') + '</div></div>' +
        '<div class="card" id="dbuild"><h3><span class="sn">2</span>أضف الصفات</h3><p class="mut">اضغط الصفة لتضيفها، واضغطها مرة أخرى لتحذفها. في خليتك من البداية: غشاء بلازمي وسيتوبلازم ونواة.</p>' +
        '<div class="feats">' + FEATS.map(function (f) { return '<button type="button" class="chip feat" data-f="' + f.id + '" aria-pressed="false"><i class="fdot ' + f.id + '"></i>' + f.name + '</button>'; }).join('') + '</div>' +
        '<div class="prev"><div id="dsvg"></div><p id="dmis" class="mut"></p></div>' +
        '<label class="nm">سمِّ خليتك (اختياري) <input id="dname" type="text" maxlength="24" placeholder="مثلًا: خلية البطل" autocomplete="off"></label>' +
        '<div class="row"><button class="btn" id="dcheck" type="button">افحص تصميمي</button></div><div id="dfb" aria-live="polite"></div></div>' +
        '<div id="dfinal"></div>' +
        '<div class="row" style="justify-content:center;margin:6px 0 24px"><button class="btn alt" id="dback" type="button">عُد إلى قاعة المتحف</button></div></div>';
      d.querySelectorAll('.mis').forEach(function (b) { b.onclick = function () { pickMission(b.getAttribute('data-m')); }; });
      d.querySelectorAll('.feat').forEach(function (b) { b.onclick = function () { var f = b.getAttribute('data-f'); df[f] = !df[f]; b.classList.toggle('sel', df[f]); b.setAttribute('aria-pressed', !!df[f]); $('#dfb').innerHTML = ''; drawCell(); }; });
      $('#dcheck').onclick = checkDesign; $('#dback').onclick = function () { $('#design').hidden = true; };
      renderMisStars(); pickMission(null); drawCell();
    }
    function scrollDesign(q) { var d = $('#design'), el = $(q); if (el) d.scrollTo({ top: el.offsetTop - 8, behavior: 'smooth' }); }
    function renderMisStars() { MISSIONS.forEach(function (m) { var e = document.querySelector('[data-ms="' + m.id + '"]'); if (e) e.innerHTML = S.design[m.id] ? '★'.repeat(S.design[m.id]) : ''; }); }
    function pickMission(id) {
      dm = id; document.querySelectorAll('.mis').forEach(function (b) { b.classList.toggle('sel', b.getAttribute('data-m') === id); b.setAttribute('aria-pressed', b.getAttribute('data-m') === id); });
      $('#dbuild').classList.toggle('off', !id);
      $('#dmis').textContent = id ? 'المهمة: ' + MISSIONS.filter(function (m) { return m.id === id; })[0].name : 'اختر مهمة أولًا.';
      $('#dfb').innerHTML = '';
      if (id) setTimeout(function () { scrollDesign('#dbuild'); }, 60);
    }
    function drawCell() {
      var long = df.long, wall = df.wall, W = 320, H = 190, rnd = rng(42);
      var bw = long ? 296 : 196, bh = long ? 104 : 150, x0 = (W - bw) / 2, y0 = (H - bh) / 2, cx = W / 2, cy = H / 2;
      var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="رسم الخلية التي صممتها">';
      var inside;
      if (wall) {
        s += '<rect x="' + (x0 - 7) + '" y="' + (y0 - 7) + '" width="' + (bw + 14) + '" height="' + (bh + 14) + '" rx="22" fill="#e9d8a6" stroke="#8b5e34" stroke-width="3"/>';
        s += '<rect x="' + x0 + '" y="' + y0 + '" width="' + bw + '" height="' + bh + '" rx="16" fill="#fff8e7" stroke="#dd6b20" stroke-width="2.5"/>';
        inside = function (x, y, m) { return x > x0 + m && x < x0 + bw - m && y > y0 + m && y < y0 + bh - m; };
      } else {
        var rx = bw / 2, ry = bh / 2;
        s += '<path d="M' + (cx - rx) + ' ' + cy + ' C' + (cx - rx) + ' ' + (cy - ry * 1.1) + ' ' + (cx - rx * 0.2) + ' ' + (cy - ry * 0.95) + ' ' + (cx + rx * 0.2) + ' ' + (cy - ry) + ' S' + (cx + rx) + ' ' + (cy - ry * 0.5) + ' ' + (cx + rx) + ' ' + cy + ' S' + (cx + rx * 0.4) + ' ' + (cy + ry * 1.08) + ' ' + cx + ' ' + (cy + ry) + ' S' + (cx - rx) + ' ' + (cy + ry * 0.7) + ' ' + (cx - rx) + ' ' + cy + 'Z" fill="#fff1f2" stroke="#dd6b20" stroke-width="2.5"/>';
        inside = function (x, y, m) { var dx = (x - cx) / (rx - m), dy = (y - cy) / (ry - m); return dx * dx + dy * dy < 0.82; };
      }
      var nx = cx + bw * 0.27, ny = cy + 4, nr = long ? 17 : 21;
      var vac = df.vac ? { x: cx - bw * 0.12, y: cy, rx: bw * 0.2, ry: bh * 0.3 } : null;
      if (vac) s += '<ellipse class="pop" cx="' + vac.x + '" cy="' + vac.y + '" rx="' + vac.rx + '" ry="' + vac.ry + '" fill="#bee3f8" stroke="#3182ce" stroke-width="1.5"/>';
      else s += '<circle cx="' + (cx - bw * 0.18) + '" cy="' + (cy - bh * 0.18) + '" r="7" fill="#bee3f8" stroke="#3182ce"/><circle cx="' + (cx - bw * 0.05) + '" cy="' + (cy + bh * 0.24) + '" r="5" fill="#bee3f8" stroke="#3182ce"/>';
      s += '<circle cx="' + nx + '" cy="' + ny + '" r="' + nr + '" fill="#b794f4" stroke="#553c9a" stroke-width="2"/><circle cx="' + (nx + 4) + '" cy="' + (ny - 3) + '" r="6" fill="#553c9a"/>';
      function free(x, y, m) {
        if (!inside(x, y, m)) return false;
        if (Math.hypot(x - nx, y - ny) < nr + 9) return false;
        if (vac && ((x - vac.x) * (x - vac.x)) / ((vac.rx + 8) * (vac.rx + 8)) + ((y - vac.y) * (y - vac.y)) / ((vac.ry + 8) * (vac.ry + 8)) < 1) return false;
        return true;
      }
      var taken = vac ? [] : [[cx - bw * 0.18, cy - bh * 0.18, 16], [cx - bw * 0.05, cy + bh * 0.24, 14]];
      function place(n, m) { var out = [], guard = 0; while (out.length < n && guard++ < 4000) { var x = x0 + rnd() * bw, y = y0 + rnd() * bh; if (free(x, y, m) && taken.every(function (p) { return Math.hypot(p[0] - x, p[1] - y) > p[2]; })) { out.push([x, y]); taken.push([x, y, 17]); } } return out; }
      place(df.mito ? 14 : 3, 12).forEach(function (p) { var a = Math.round(rnd() * 180); s += '<g class="' + (df.mito ? 'pop' : '') + '" transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ') rotate(' + a + ')"><rect x="-9" y="-4.5" width="18" height="9" rx="4.5" fill="#fbd38d" stroke="#dd6b20" stroke-width="1.5"/><path d="M-6 0q2-3 4 0t4 0 4 0" fill="none" stroke="#dd6b20" stroke-width="1.2"/></g>'; });
      if (df.chl) place(16, 12).forEach(function (p) { var a = Math.round(rnd() * 180); s += '<g class="pop" transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ') rotate(' + a + ')"><ellipse rx="8" ry="5" fill="#48bb78" stroke="#22543d" stroke-width="1.3"/><path d="M-4 -1h8M-4 1.5h8" stroke="#22543d" stroke-width="0.9"/></g>'; });
      s += '</svg>';
      $('#dsvg').innerHTML = s;
    }
    function checkDesign() {
      var fb = $('#dfb');
      if (!dm) { fb.innerHTML = '<div class="fb bad">اختر مهمة أولًا من الخطوة 1.</div>'; return; }
      var m = MISSIONS.filter(function (x) { return x.id === dm; })[0], chosen = FEATS.filter(function (f) { return df[f.id]; });
      if (!chosen.length) { fb.innerHTML = '<div class="fb bad">لم تضف أي صفة بعد. اضغط صفة أو أكثر من القائمة.</div>'; return; }
      dAttempts[dm] = (dAttempts[dm] || 0) + 1;
      var hasKey = !!df[m.key], extra = chosen.filter(function (f) { return m.fit[f.id][0] === 'no'; }).length;
      var noWall = !!m.plant && !df.wall;   // خلية نباتية بلا جدار خلوي: لا تنال النجمة الثالثة
      var stars = (!hasKey || noWall) ? 1 : extra ? 2 : 3;   // الخلية النباتية بلا جدار لا تُحتسب تصميمًا ناجحًا
      var mark = { key: ['✔', 'k', 'أساسية'], must: ['✔', 'g', 'لازمة'], good: ['✔', 'g', 'مفيدة'], ok: ['•', 'o', 'لا تضر'], no: ['✘', 'n', 'لا تخدم المهمة'] };
      var WALL = 'خليتك نباتية، وكل خلية نباتية لها جدار خلوي يدعمها ويكسبها شكلها ويحميها.';
      var EXTRA = extra === 1 ? 'فيها صفة لا تحتاج إليها' : 'فيها صفات لا تحتاج إليها', DEL = extra === 1 ? 'احذف الصفة التي لا تخدم المهمة' : 'احذف الصفات التي لا تخدم المهمة';
      var html = '<div class="verdict v' + stars + '"><div class="stars" aria-label="' + stars + ' من 3 نجوم">' + [1, 2, 3].map(function (k) { return '<span class="' + (k <= stars ? 'on' : '') + '">★</span>'; }).join('') + '</div>';
      if (!hasKey) html += '<p><b>ينقص تصميمك أهم صفة لهذه المهمة.</b> اسأل نفسك: ' + m.ask + (dAttempts[dm] >= 3 ? ' (تلميح: ابحث عن (' + FEATS.filter(function (f) { return f.id === m.key; })[0].name + ')).' : '') + '</p>';
      else if (noWall && extra) html += '<p><b>لم تكتمل خليتك بعد: ينقصها تركيب مهم، و' + EXTRA + '.</b> ' + WALL + ' أضف (جدار خلوي)، و' + DEL + '، ثم افحص تصميمك مرة أخرى.</p>';
      else if (noWall) html += '<p><b>لم تكتمل خليتك بعد: ينقصها تركيب مهم.</b> ' + WALL + ' أضف (جدار خلوي)، ثم افحص تصميمك مرة أخرى.</p>';
      else if (extra) html += '<p><b>خليتك تؤدي المهمة،</b> لكن ' + EXTRA + '. احذفها ليصبح تصميمك أدق.</p>';
      else html += '<p><b>تصميم ممتاز!</b> كل صفة اخترتها تخدم المهمة أو لا تضرها.</p>';
      html += '<ul class="fitl">' + chosen.map(function (f) { var r = m.fit[f.id], mk = mark[r[0]]; return '<li class="' + mk[1] + '"><span class="mk">' + mk[0] + '</span><span><b>' + f.name + ' (' + mk[2] + '):</b> ' + r[1] + '</span></li>'; }).join('') +
        (hasKey && noWall ? '<li class="n"><span class="mk">!</span><span><b>جدار خلوي (ينقص خليتك):</b> كل خلية نباتية لها جدار خلوي.</span></li>' : '') + '</ul></div>';
      fb.innerHTML = html;
      if (stars >= 2) {
        var prev = S.design[dm] || 0;
        if (stars > prev) { var gain = (stars === 3 ? 10 : 5) - (prev === 2 ? 5 : 0); S.design[dm] = stars; save(); addPts(gain, 'تصميم خلية'); renderMisStars(); }
        S.last = { m: dm, f: chosen.map(function (f) { return f.id; }), name: ($('#dname').value || '').trim().slice(0, 24), svg: $('#dsvg').innerHTML };
        S.done = true; save(); renderBar(); renderStatus(); showFinal(true);
      }
    }
    function badge() {
      if (S.pts >= 130) return ['gold', 'خبير الخلايا المتخصصة'];
      if (S.pts >= 100) return ['silver', 'باحث متمكن في الخلايا'];
      return ['bronze', 'مستكشف نشيط في المتحف'];
    }
    function showFinal(scroll) {
      var L = S.last; if (!L) return;
      var m = MISSIONS.filter(function (x) { return x.id === L.m; })[0], b = badge();
      var name = L.name ? esc(L.name) : 'خليتي';
      $('#dfinal').innerHTML = '<div class="card final"><span class="kick">بطاقة تصميمي</span><h2>' + name + '</h2>' +
        '<div class="fgrid"><div class="fsvg">' + L.svg + '</div><div><p><b>المهمة:</b> ' + m.name + '</p><p><b>صفاتها:</b> ' + L.f.map(function (id) { return FEATS.filter(function (f) { return f.id === id; })[0].name; }).join('، ') + '</p>' +
        '<p><b>لماذا تنجح؟</b> ' + m.fit[m.key][1] + '</p></div></div>' +
        '<div class="medal ' + b[0] + '"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 4h10l4 14-9 4zM44 4H34l-4 14 9 4z" fill="#2b6cb0"/><circle cx="32" cy="40" r="20" fill="currentColor"/><circle cx="32" cy="40" r="14" fill="none" stroke="#fff" stroke-width="2.5" opacity=".7"/><path d="m32 30 3 6.5 7 .8-5.2 4.8 1.5 7-6.3-3.6-6.3 3.6 1.5-7-5.2-4.8 7-.8z" fill="#fff"/></svg>' +
        '<div><span>مجموع نقاطك</span><b>' + S.pts + ' من 150</b><em>وسام: ' + b[1] + '</em></div></div>' +
        '<p>أنهيت متحف الخلايا المتخصصة. الآن اختبر فهمك في تقييم قصير من ستة أسئلة.</p>' +
        '<div class="row"><a class="btn" href="quiz.html">انتقل إلى التقييم</a><button class="btn alt" id="again2" type="button">صمّم لمهمة أخرى</button></div></div>';
      $('#again2').onclick = function () { df = {}; document.querySelectorAll('.feat').forEach(function (x) { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); }); $('#dfb').innerHTML = ''; $('#dname').value = ''; pickMission(null); drawCell(); $('#design').scrollTo({ top: 0, behavior: 'smooth' }); };
      if (scroll) setTimeout(function () { scrollDesign('#dfinal'); }, 250);
    }

    /* ---------- المساعدة والقائمة ---------- */
    function openHelp() {
      openSheet('<div class="evcard" style="--c:#0f766e"><span class="kick">مساعدة</span><h2>كيف أتجول في المتحف؟</h2><ul class="how">' +
        '<li><b>على الجوال:</b> حرّك جهازك حولك، أو اسحب الشاشة بإصبعك.</li><li><b>على الحاسوب:</b> اسحب بالفأرة لتنظر حولك.</li>' +
        '<li><b>الخريطة الصغيرة:</b> اضغط رقم الخزانة لتلتفت إليها مباشرة.</li><li><b>زر القائمة:</b> يعرض الخزائن الست في قائمة، إن صعب عليك الضغط داخل المشهد.</li>' +
        '<li><b>بطاقة الأدلة:</b> زرها في الشريط السفلي، وفيها وظائف التراكيب التي تذكرها الخزائن.</li>' +
        '<li><b>الواقع المعزز:</b> في بطاقتي الخلية العصبية وخلية الدم الحمراء زر يضع الخلية على مكتبك بكاميرا الجوال.</li>' +
        '<li><b>نظارة الواقع الافتراضي:</b> إن كان جهازك يدعمها يظهر زر (VR). داخل النظارة ثبّت الدائرة الصغيرة على الخزانة ثانيتين لتظهر بطاقة الدليل. أكمل التحدي بعد الخروج من النظارة.</li></ul>' +
        '<h3>النقاط</h3><ul class="how"><li>دليل جديد: 5 نقاط.</li><li>مطابقة صحيحة: 10 نقاط من أول مرة، و5 من المرة الثانية.</li><li>تبرير صحيح من أول مرة: 5 نقاط.</li><li>تصميم الخلية: حتى 10 نقاط لكل مهمة.</li></ul>' +
        '<div class="row" style="margin-top:8px"><button class="btn alt" id="rst" type="button">ابدأ المتحف من جديد</button></div></div>');
      $('#rst').onclick = function () { if (confirm('هل تريد أن تبدأ من جديد؟ ستُمحى نقاطك وتقدمك.')) { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); } };
    }
    function openList() {
      openSheet('<div class="evcard" style="--c:#0f766e"><span class="kick">قائمة الخزائن</span><h2>الخزائن الست</h2><p class="mut">' + (S.phase === 'challenge' && sel ? 'الوظيفة المختارة: (' + JOBS[sel].name + '). اختر الخلية المناسبة.' : 'اضغط خزانة لتلتفت إليها وتفتحها.') + '</p><div class="clist">' +
        CELLS.map(function (c, i) { var st = S.just[c.job] ? 'ملائمة لوظيفتها' : S.ev[i] ? 'جمعت الدليل' : 'لم تُفتح بعد'; return '<button type="button" class="opt citem" data-i="' + i + '" style="--c:' + c.color + '"><span class="num">' + (i + 1) + '</span><span>' + c.name + '<small>' + st + '</small></span></button>'; }).join('') + '</div></div>');
      document.querySelectorAll('.citem').forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-i'); closeSheet(); turnTo(i); setTimeout(function () { caseClick(i); }, 380); }; });
    }

    /* ---------- بطاقة الأدلة ---------- */
    function openGloss() {
      openSheet('<div class="evcard" style="--c:#0f766e"><span class="kick">تراكيب الخلية</span><h2>بطاقة الأدلة</h2>' +
        '<p class="mut">ارجع إلى هذه البطاقة كلما احتجت إلى تذكّر وظيفة أحد التراكيب.</p>' + glossList() + '</div>' +
        '<div class="row" style="margin-top:12px"><button class="btn" id="glOk" type="button">حسنًا</button></div>');
      $('#glOk').onclick = closeSheet;
    }

    /* ---------- المتحف على مكتبي: الخلايا الست في مشهد واحد (CellHub من ../assets/arhub.js) ----------
       نسخة مصغّرة من القاعة: ست منصات في دائرة، على كل منصة خلية جديدة من النماذج نفسها.
       تُعرض على الشاشة، وتوضع على المكتب بالواقع المعزز (WebXR في أندرويد، و8th Wall في الآيفون).
       بطاقة الخلية هنا هي بطاقة الدليل نفسها، فأول فتح لها يسجّل الدليل مرة واحدة فقط، ويبقى مجموع النقاط 150. */
    var QR_URL = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js';
    var qrP = null, hub = null, hubKind, arOpener = null, arHeld = false, arToastT = 0;
    function loadScript(src) {
      return new Promise(function (res, rej) {
        var s = document.createElement('script'); s.src = src;
        s.onload = res; s.onerror = function () { s.remove(); rej(new Error('load ' + src)); };
        document.head.appendChild(s);
      });
    }
    // أوقف رسم القاعة خلف النافذة (جهازان للرسم معًا يثقلان الأجهزة الضعيفة)، وأعده عند الإغلاق
    function holdScene(on) {
      if (!scene || !scene.renderer || !scene.renderStarted) return;
      try {
        if (on && !arHeld) { scene.pause(); scene.renderer.setAnimationLoop(null); arHeld = true; }
        else if (!on && arHeld) { scene.renderer.setAnimationLoop(scene.render); scene.play(); arHeld = false; }
      } catch (e) {}
    }
    function idxOf(id) { for (var k = 0; k < CELLS.length; k++) if (CELLS[k].id === id) return k; return -1; }
    // منصة صغيرة تشبه خزانة القاعة، وفوقها الخلية تدور أو تتمايل كما في القاعة
    function hubItem(c, i) {
      var g = new THREE.Group(), acc = new THREE.Color(c.color);
      g.add(mesh(new THREE.CylinderGeometry(0.27, 0.3, 0.04, 48), M('#cbd5e0'), 0, 0.02, 0));
      g.add(mesh(new THREE.CylinderGeometry(0.23, 0.26, 0.14, 48), M('#f7fafc', { roughness: 0.35 }), 0, 0.11, 0));
      var ring = mesh(new THREE.TorusGeometry(0.235, 0.014, 10, 64), new THREE.MeshStandardMaterial({ color: acc, emissive: acc, emissiveIntensity: 0.35, roughness: 0.4 }), 0, 0.178, 0);
      ring.rotation.x = Math.PI / 2; g.add(ring);
      g.add(mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.02, 48), M('#2d3748', { roughness: 0.6 }), 0, 0.19, 0));
      var model = BUILD[c.id](), ch = new THREE.Group(); model.scale.multiplyScalar(1.15); ch.add(model); g.add(ch);
      var bb = new THREE.Box3().setFromObject(model); ch.position.y = 0.23 - bb.min.y;
      var sway = c.id === 'neuron' || c.id === 'muscle' || c.id === 'root', spin = c.id !== 'guard' && !sway;
      return { key: c.id, title: c.name, color: c.color, badge: i + 1, object: g,
        anim: function (s) {
          if (spin) ch.rotation.y = s * 0.35 + i; else if (sway) ch.rotation.y = Math.sin(s * 0.45 + i) * 0.55;
          if (model.userData.tick) model.userData.tick(s);
        } };
    }
    function hubCard(i) {
      var c = CELLS[i];
      return '<button class="x" type="button" aria-label="إغلاق البطاقة">×</button>' +
        '<h3><span class="n">' + (i + 1) + '</span>' + c.name + '</h3>' +
        '<p><b>أين توجد؟</b> ' + c.where + '</p>' +
        '<ul>' + c.clues.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' +
        '<p class="probe"><b>سؤال للتفكير:</b> ' + c.probe + '</p>';
    }
    function arToast(msg) {
      var t = $('#arToast'); t.textContent = msg; t.classList.add('on');
      clearTimeout(arToastT); arToastT = setTimeout(function () { t.classList.remove('on'); }, 3200);
    }
    function syncHub() {
      if (!hub) return;
      CELLS.forEach(function (c, i) { var it = hub.item(c.id); if (it && it.lbl) it.lbl.classList.toggle('seen', !!S.ev[i]); });
      hub.status('الأدلة ' + evCount() + ' من 6');
    }
    function buildHub() {
      var base = new THREE.Group();
      base.add(mesh(new THREE.CylinderGeometry(1.5, 1.54, 0.04, 96), M('#efe6d6', { roughness: 0.8 }), 0, 0.02, 0));
      var inlay = mesh(new THREE.RingGeometry(0.5, 0.55, 64), M('#c9b48f', { roughness: 0.8 }), 0, 0.041, 0); inlay.rotation.x = -Math.PI / 2; base.add(inlay);
      hub = CellHub.create({
        THREE: THREE, container: $('#arView'), items: CELLS.map(hubItem), base: base,
        layout: 'ring', ringRadius: 1.05, ringY: 0.04, labelGap: 0.03,
        pbr: false, fov: 32, theta: 0, phi: 48, phiMin: 12, phiMax: 84, idle: 'spin', focusPad: 1.7,
        name: 'CellsMuseum', arTitle: 'المتحف على مكتبي', accent: '#2f855a', cardClass: 'evhub',
        alt: 'متحف مصغّر فيه ست منصات في دائرة، على كل منصة خلية متخصصة: خلية الدم الحمراء، وخلية الشعيرة الجذرية، والخلية العصبية، والخلايا الحارسة، والخلية العضلية، والخلية العمادية.',
        usdz: 'models/museum_hub.usdz',
        lights: function (g) {   // إضاءة القاعة نفسها
          g.add(new THREE.HemisphereLight(0xffffff, 0xb9a88c, 1.0));
          var d1 = new THREE.DirectionalLight(0xfff6e5, 0.9); d1.position.set(2, 6, 3); g.add(d1);
          var d2 = new THREE.DirectionalLight(0xe6f4ff, 0.35); d2.position.set(-3, 4, -4); g.add(d2);
        },
        strings: {
          find: 'وجّه الكاميرا إلى سطح مكتبك، وحرّك الجهاز ببطء حتى تظهر الدائرة، ثم اضغط الشاشة لتضع المتحف.',
          placed: 'المتحف على مكتبك الآن. دُر حوله، واضغط اسم أي خلية لتقرأ بطاقة دليلها.',
          fail: 'لم يعمل الواقع المعزز على هذا الجهاز. لا بأس، استكشف المتحف هنا على الشاشة.',
          ql: 'سيُفتح المتحف في عارض أبل. وجّه الكاميرا إلى سطح مكتبك.'
        },
        toast: arToast,
        on: {
          item: function (key) {
            var i = idxOf(key); if (i < 0) return;
            hub.showCard(hubCard(i), CELLS[i].color);
            if (gotEvidence(i)) { if (hub.mode()) hub.toast('+5 نقاط: دليل جديد'); else arToast('+5 نقاط: دليل جديد'); }
            syncHub();
          },
          arfail: function () { $('#arFail').hidden = false; }
        }
      });
      hub.arSupport.then(function (k) {
        hubKind = k; $('#arGo').hidden = !k; $('#arLine').hidden = !k;
        if (!k) deskHelp();
      });
    }
    // لا يدعم الجهاز الواقع المعزز: على الحاسوب رمز QR يفتح المتحف المصغّر على الجوال، وعلى اللمس طريقة الاستكشاف
    function deskHelp() {
      var desk = $('#arDesk'), cv = $('#arQr'), txt = $('#arDeskTxt');
      var touch = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
      desk.hidden = false; cv.hidden = touch;
      if (touch) { txt.textContent = 'جهازك لا يدعم الواقع المعزز. اسحب المتحف بإصبعك لتدويره، وباعد بين إصبعيك لتكبيره.'; return; }
      var base = 'جهازك الحالي لا يدعم الواقع المعزز. اسحب المتحف لتدويره، واستعمل عجلة الفأرة للتقريب. لتضع المتحف على مكتبك، ';
      txt.textContent = base + 'امسح هذا الرمز بكاميرا الجوال.';
      var url = location.href.split('#')[0] + '#ar';
      if (cv.dataset.url === url) return;
      var fail = function () { qrP = null; cv.hidden = true; txt.textContent = base + 'افتح هذه الصفحة على الجوال.'; };
      (window.qrcode ? Promise.resolve() : (qrP = qrP || loadScript(QR_URL))).then(function () {
        try {
          var q = qrcode(0, 'M'); q.addData(url); q.make();
          var ctx = cv.getContext('2d'), n = q.getModuleCount(), sz = cv.width, cell = sz / (n + 2);
          ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, sz, sz); ctx.fillStyle = '#1a202c';
          for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) if (q.isDark(r, k)) ctx.fillRect(Math.floor((k + 1) * cell), Math.floor((r + 1) * cell), Math.ceil(cell), Math.ceil(cell));
          cv.dataset.url = url;
        } catch (e) { fail(); }
      }, fail);
    }
    // i اختياري: رقم الخلية التي تقترب منها الكاميرا عند الفتح
    function openAR(i, afterVR) {
      if (!afterVR && scene && scene.is && scene.is('vr-mode')) {   // اخرج من النظارة أولًا
        var gone = false, go = function () { if (gone) return; gone = true; scene.removeEventListener('exit-vr', go); openAR(i, true); };
        scene.addEventListener('exit-vr', go); setTimeout(go, 1500);
        try { scene.exitVR(); } catch (e) { go(); }
        return;
      }
      if (!window.CellHub) { toast('تعذّر تحميل المتحف المصغّر. تأكد من اتصالك بالإنترنت، ثم حاول مرة أخرى.', 'bad'); return; }
      var m = $('#armodal');
      if (m.hidden) arOpener = document.activeElement;
      $('#arFail').hidden = true;
      m.hidden = false; m.querySelector('.arcard').scrollTop = 0;
      holdScene(true);
      $('#arTitle').focus({ preventScroll: true });
      requestAnimationFrame(function () {   // بعد أن تأخذ النافذة مقاسها يُبنى المشهد مرة واحدة فقط
        if (m.hidden) return;
        if (!hub) { try { buildHub(); } catch (e) { $('#arWait').textContent = 'تعذّر تجهيز المتحف المصغّر على هذا الجهاز.'; return; } }
        $('#arWait').hidden = true; syncHub();
        if (i != null && CELLS[i]) hub.focus(CELLS[i].id); else hub.overview();
      });
    }
    function closeAR() {
      var m = $('#armodal'); if (m.hidden) return;
      if (hub) { if (hub.mode()) hub.exitAR(); hub.hideCard(); }
      m.hidden = true;
      holdScene(false);
      if (/^#ar(-\w+)?$/.test(location.hash) && history.replaceState) history.replaceState(null, '', location.pathname + location.search);
      if (arOpener && document.contains(arOpener) && arOpener.focus) arOpener.focus({ preventScroll: true });
      arOpener = null;
    }

    /* ---------- البداية ---------- */
    function start() {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') { try { DeviceOrientationEvent.requestPermission().catch(function () {}); } catch (e) {} }
      $('#intro').hidden = true; $('#hud').hidden = false;
      var lc = cam && cam.components['look-controls']; if (lc && lc.pitchObject && lc.pitchObject.rotation.x === 0) lc.pitchObject.rotation.x = 0.02;
      if (S.phase === 'intro') { S.phase = 'explore'; save(); }
      renderBar(); renderStatus();
      if (S.phase === 'design') openDesign();
      else if (S.phase === 'explore' && evCount() === 0) toast('ابدأ بالخزانة التي أمامك: اضغطها.', 'ok');
    }
    function syncSigns() { if (!museum) return; CELLS.forEach(function (c, i) { museum.setState(i, S.just[c.job] ? 'match' : S.ev[i] ? 'ev' : 'new'); }); }
    function museumReady(m) { museum = m; syncSigns(); }
    function fitFov() { var st = $('#stage'); if (!cam || !st) return; var a = st.clientWidth / Math.max(1, st.clientHeight); cam.setAttribute('camera', 'fov', a < 0.75 ? 66 : a < 1.1 ? 70 : 64); }
    function init() {
      S = load() || fresh();
      scene = document.querySelector('a-scene'); cam = document.querySelector('#cam');
      renderRadar(); loop(); fitFov(); window.addEventListener('resize', fitFov);
      var hasProgress = S.phase !== 'intro' && (evCount() > 0 || S.pts > 0);
      if (hasProgress) { $('#go').textContent = 'أكمل من حيث توقفت'; $('#restart').hidden = false; }
      $('#go').onclick = start;
      $('#restart').onclick = function () { try { localStorage.removeItem(KEY); } catch (e) {} S = fresh(); syncSigns(); $('#restart').hidden = true; $('#go').textContent = 'ابدأ الجولة'; start(); };
      $('#help').onclick = openHelp; $('#list').onclick = openList;
      $('#introGloss').innerHTML = glossList();
      $('#arClose').onclick = closeAR; $('#arBack').onclick = closeAR;
      $('#arhub').onclick = function () { closeSheet(); openAR(); };
      $('#arGo').onclick = function () { if (hub) { hub.hideCard(); hub.startAR(); } };
      $('#arReset').onclick = function () { if (hub) { hub.hideCard(); hub.overview(); } };
      // إن فُتحت النافذة قبل أن يبدأ رسم القاعة (رابط مباشر)، أوقف الرسم حين يبدأ
      scene.addEventListener('renderstart', function () { setTimeout(function () { if (!$('#armodal').hidden) holdScene(true); }, 60); });
      $('#armodal').addEventListener('click', function (e) { if (e.target === this) closeAR(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (!$('#armodal').hidden) closeAR(); else if (!$('#sheet').hidden) closeSheet(); else if (!$('#design').hidden) $('#design').hidden = true; } });
      // رمز QR على الحاسوب يفتح المتحف المصغّر على الجوال: index.html#ar، أو مقتربًا من خلية: index.html#ar-neuron
      var dl = /^#ar(?:-(\w+))?$/.exec(location.hash);
      if (dl) { var di = dl[1] ? idxOf(dl[1]) : -1; openAR(di >= 0 ? di : null); }
      var ready = function () {
        $('#loadMsg').textContent = 'المتحف جاهز.'; $('#go').disabled = false;
        var cv = scene.canvas;
        if (cv) {
          cv.addEventListener('pointerdown', function (e) { down = [e.clientX, e.clientY]; dragged = false; });
          cv.addEventListener('pointermove', function (e) { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 12) dragged = true; });
          cv.addEventListener('pointerup', function () { setTimeout(function () { down = null; }, 0); });
        }
      };
      if (scene.hasLoaded) ready(); else scene.addEventListener('loaded', ready);
      setTimeout(function () { if ($('#go').disabled) { $('#go').disabled = false; $('#loadMsg').textContent = 'إن لم يظهر المشهد، استعمل زر القائمة لفتح الخزائن.'; } }, 9000);
      // النظارة
      var vrb = $('#vrbtn');
      if (navigator.xr && navigator.xr.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then(function (ok) { vrb.hidden = !ok; }).catch(function () {});
      vrb.onclick = function () { closeSheet(); try { var r = scene.enterVR(); if (r && r.catch) r.catch(function () { toast('تعذّر تشغيل وضع النظارة على هذا الجهاز.', 'bad'); }); } catch (e) { toast('تعذّر تشغيل وضع النظارة على هذا الجهاز.', 'bad'); } };
      scene.addEventListener('enter-vr', function () { var g = $('#gaze'); g.setAttribute('visible', true); g.setAttribute('raycaster', 'enabled', true); });
      scene.addEventListener('exit-vr', function () { var g = $('#gaze'); g.setAttribute('visible', false); g.setAttribute('raycaster', 'enabled', false); museum && museum.hidePanel(); renderBar(); renderStatus(); });
      window.__museum = { tap: caseClick, turnTo: turnTo, state: function () { return S; }, pickJob: pickJob, openAR: openAR, closeAR: closeAR, hub: function () { return hub; } };
    }
    return { init: init, caseClick: caseClick, museumReady: museumReady };
  })();

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', App.init); else App.init();
})();
