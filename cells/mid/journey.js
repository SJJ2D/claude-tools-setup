/* رحلة 360: من الورقة إلى الخلية
   المسار الثاني (علاجي) · الاستقصاء الموجّه · A-Frame 1.5.0
   كل النماذج مبنية من أشكال أساسية، والنص العربي مرسوم على لوحات canvas
   (لأن نص A-Frame لا يشكّل الحروف العربية). */
(function () {
  'use strict';
  const THREE = AFRAME.THREE;
  const DEG = Math.PI / 180;
  const R = 4.3; // بُعد المحطات عن مركز المشهد (متر)
  const FONT = "Tajawal, 'Noto Naskh Arabic', 'Segoe UI', Tahoma, sans-serif";
  const KEY = 'cells-mid-360-v1';

  /* ================= 1) المحتوى ================= */
  const ST = [
    {
      key: 'human', short: 'الإنسان', title: 'مستويات التنظيم في الإنسان', angle: 0, tint: '#fff5f5',
      observe: 'ابدأ من اليمين: الإنسان كاملًا، ثم جهاز الدوران فيه، ثم القلب، ثم قطعة صغيرة من عضلة القلب، ثم خلية واحدة منها. كل نموذج جزء من النموذج الذي قبله.',
      type: 'order',
      q: 'رتّب مستويات التنظيم في جسم الإنسان من الأصغر إلى الأكبر.',
      items: ['خلية عضلية', 'نسيج عضلي', 'القلب (عضو)', 'جهاز الدوران', 'الإنسان (مخلوق حي)'],
      ends: ['الأصغر', 'الأكبر'],
      poolNote: 'اضغط البطاقات بالترتيب لتنزل إلى القائمة. ولإعادة بطاقة اضغط عليها في القائمة.',
      hint: 'ابدأ بأصغر شيء رأيته في المحطة. النسيج يتكوّن من خلايا متشابهة، والعضو يتكوّن من أنسجة.',
      hint2: 'الترتيب يبدأ بالخلية العضلية وينتهي بالإنسان. فكّر: أيهما أكبر، القلب أم جهاز الدوران الذي يضم القلب؟',
      right: 'الخلايا العضلية المتشابهة تكوّن النسيج العضلي، والقلب عضو فيه نسيج عضلي، والقلب مع الأوعية الدموية والدم يكوّن جهاز الدوران، وفي جسم الإنسان أجهزة كثيرة.',
      think: { q: 'ماذا يحدث لو توقّف القلب عن ضخ الدم؟', a: 'لن يصل الأكسجين والغذاء إلى خلايا الجسم، لأن جهاز الدوران هو الذي ينقلهما إليها. لذلك تعمل أجزاء الجسم كلها معًا.' }
    },
    {
      key: 'plant', short: 'النبات', title: 'مستويات التنظيم في النبات', angle: 90, tint: '#f0fff4',
      observe: 'من اليمين: نبات كامل، ثم ورقة منه، ثم جزء مكبَّر من الورقة لم نكتب اسمه، ثم خلية نباتية واحدة. قارن هذا السلّم بسلّم الإنسان الذي رأيته.',
      type: 'mcq',
      q: 'أكمل سلّم التنظيم في النبات: <span class="chain">خلية نباتية ← (؟) ← ورقة ← نبات</span>. ما المستوى الناقص؟',
      options: ['نسيج', 'جهاز', 'عضو', 'بذرة'], answer: 0,
      hint: 'انظر إلى النموذج الثالث في المحطة: فيه خلايا كثيرة متشابهة متلاصقة. ماذا نسمّي الخلايا المتشابهة التي تعمل معًا؟',
      hint2: 'الورقة عضو، والعضو يتكوّن من أنسجة. إذن ما الذي يأتي بين الخلية والورقة؟',
      right: 'الخلايا النباتية المتشابهة تكوّن نسيجًا، وعدة أنسجة تعمل معًا تكوّن الورقة. والورقة عضو في النبات، كما أن القلب عضو في الإنسان.',
      think: { q: 'لماذا نعدّ الورقة عضوًا لا نسيجًا؟', a: 'لأنها تتكوّن من عدة أنسجة تعمل معًا لأداء وظيفة محددة، مثل صنع الغذاء.' }
    },
    {
      key: 'food', short: 'مصنع الغذاء', title: 'مصنع الغذاء', angle: 180, tint: '#fffff0',
      observe: 'راقب الأشكال المتحركة والأسهم: بعضها يتجه إلى الورقة، وبعضها يخرج منها إلى الهواء أو إلى بقية النبات. الورقة هنا مصنع صغير.',
      type: 'sort',
      q: 'صنّف كل بطاقة: هل تحتاج إليها الورقة لتصنع الغذاء، أم تنتجها؟',
      bins: ['تحتاج إليه', 'تنتجه'],
      items: [['ضوء الشمس (طاقة)', 0], ['الماء', 0], ['ثاني أكسيد الكربون', 0], ['سكر (غذاء)', 1], ['الأكسجين', 1]],
      hint: 'النبات يحتاج إلى ثلاثة أشياء ليصنع غذاءه، ثم ينتج الغذاء ومادة أخرى نحتاج إليها في التنفس. راقب اتجاه الأشكال المتحركة مرة أخرى.',
      hint2: 'ما يتجه إلى الورقة: ضوء الشمس، والماء الذي يصعد إليها من الجذور، وغاز يأتي من الهواء. وما تنتجه: الغذاء الذي ينتقل إلى بقية أجزاء النبات، وغاز يخرج إلى الهواء.',
      right: 'تمتص الورقة طاقة ضوء الشمس، وتستعمل الماء وثاني أكسيد الكربون لتصنع السكر، وهو غذاء النبات، ويخرج منها الأكسجين. هذه العملية اسمها البناء الضوئي.',
      think: { q: 'ماذا يحدث لو بقي النبات في مكان مظلم مدة طويلة؟', a: 'لن يستطيع أن يصنع غذاءه، لأن البناء الضوئي يحتاج إلى ضوء الشمس.' }
    },
    {
      key: 'chain', short: 'من يأكل ماذا؟', title: 'من يأكل ماذا؟', angle: 270, tint: '#ebf8ff',
      observe: 'تتبّع الأسهم من اليمين إلى اليسار. يشير السهم من الغذاء إلى المخلوق الذي يأكله.',
      terms: '<b>المنتج:</b> مخلوق يصنع غذاءه بنفسه. <b>المستهلك:</b> مخلوق يحصل على غذائه من مخلوقات أخرى.',
      type: 'mcq',
      q: 'أيّ عبارة تصف هذه السلسلة وصفًا صحيحًا؟',
      options: ['النبات منتج يصنع غذاءه، والأرنب والصقر مستهلكان يحصلان على غذائهما من مخلوقات أخرى', 'الأرنب منتج لأنه يأكل النبات', 'الصقر يصنع غذاءه بنفسه من ضوء الشمس', 'النبات يحصل على غذائه من أكل الأرنب'],
      answer: 0,
      hint: 'اسأل نفسك عن كل مخلوق: هل يصنع غذاءه بنفسه، أم يأكل مخلوقًا آخر؟',
      hint2: 'النبات وحده يصنع غذاءه بالبناء الضوئي. فمن المنتج إذن؟ ومن المستهلك؟',
      right: 'النبات يصنع غذاءه بالبناء الضوئي فهو منتج. الأرنب يأكل النبات، والصقر يأكل الأرنب، فكلاهما مستهلك.',
      think: { q: 'ماذا يحدث للأرنب والصقر لو اختفت النباتات من المكان؟', a: 'لن يجد الأرنب غذاءه، ثم يقلّ غذاء الصقر أيضًا. فالحيوانات تعتمد في غذائها على النباتات بطريقة مباشرة أو غير مباشرة.' }
    }
  ];

  // جملة التلخيص (يكملها التلميذ)
  const SUMMARY = [
    'يتكوّن المخلوق الحي من أجهزة، والجهاز من أعضاء، والعضو من ',
    { opts: ['أنسجة', 'خلايا', 'أجهزة'], a: 'أنسجة' },
    '، والنسيج من ',
    { opts: ['خلايا', 'أعضاء', 'أجهزة'], a: 'خلايا' },
    ' متشابهة؛ ويصنع النبات غذاءه في أوراقه بعملية ',
    { opts: ['البناء الضوئي', 'الهضم', 'الانقسام'], a: 'البناء الضوئي' },
    '، أما الحيوان فيحصل على غذائه من ',
    { opts: ['مخلوقات أخرى', 'ضوء الشمس', 'التربة'], a: 'مخلوقات أخرى' },
    '.'
  ];

  /* ================= 2) أدوات عامة ================= */
  const $ = s => document.querySelector(s);
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const wrapAng = a => Math.atan2(Math.sin(a), Math.cos(a));
  const ease = k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  function tween(dur, fn, done) {
    const t0 = performance.now();
    function step(now) { const k = Math.min(1, Math.max(0, (now - t0) / dur)); fn(ease(k), k); if (k < 1) requestAnimationFrame(step); else if (done) done(); }
    requestAnimationFrame(step);
  }
  function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------- رسم النص العربي على canvas ---------- */
  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function wrapLines(ctx, text, maxW) {
    const out = [];
    String(text).split('\n').forEach(par => {
      let line = '';
      par.split(' ').forEach(w => { const t = line ? line + ' ' + w : w; if (line && ctx.measureText(t).width > maxW) { out.push(line); line = w; } else line = t; });
      out.push(line);
    });
    return out;
  }
  function drawLabel(o) {
    const ppm = o.ppm || 380; // بكسل لكل متر
    let W = Math.round(o.w * ppm);
    const fs = Math.round(o.fs * ppm);
    const pad = Math.round((o.pad != null ? o.pad : 0.05) * ppm);
    const c = document.createElement('canvas'), ctx = c.getContext('2d');
    const font = (o.weight || 800) + ' ' + fs + 'px ' + FONT;
    ctx.font = font;
    const lines = wrapLines(ctx, o.text, W - pad * 2);
    const lh = Math.round(fs * 1.42);
    const H = pad * 2 + lines.length * lh;
    if (o.fit) { // اللوحة على قدر النص (حتى لا تغطي ما حولها)
      const mw = Math.max.apply(null, lines.map(l => ctx.measureText(l).width));
      W = Math.min(W, Math.ceil(mw + pad * 2 + fs * 0.9));
    }
    c.width = W; c.height = H;
    if (o.bg) {
      ctx.fillStyle = o.bg; roundRect(ctx, 3, 3, W - 6, H - 6, Math.round((o.r != null ? o.r : 0.05) * ppm)); ctx.fill();
      if (o.border) { ctx.lineWidth = Math.max(4, Math.round(ppm * 0.012)); ctx.strokeStyle = o.border; ctx.stroke(); }
    }
    ctx.font = font; ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = o.fg || '#1a202c';
    lines.forEach((ln, k) => ctx.fillText(ln, W / 2, pad + lh * k + lh / 2 + fs * 0.05));
    return { canvas: c, w: W / ppm, h: H / ppm };
  }
  function canvasTex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

  function drawBadge(ctx, st, n) {
    ctx.clearRect(0, 0, 256, 256);
    const col = st === 'done' ? '#2f855a' : st === 'cur' ? '#d97706' : '#94a3b8';
    ctx.beginPath(); ctx.arc(128, 128, 120, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.beginPath(); ctx.arc(128, 128, 104, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (st === 'done') {
      ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(76, 132); ctx.lineTo(112, 168); ctx.lineTo(180, 94); ctx.stroke();
    } else if (st === 'cur') {
      ctx.font = '800 150px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), 128, 140);
    } else { // قفل
      ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(98, 130); ctx.lineTo(98, 108); ctx.arc(128, 108, 30, Math.PI, 0, false); ctx.lineTo(158, 130); ctx.stroke();
      roundRect(ctx, 78, 118, 100, 76, 14); ctx.fill();
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(128, 148, 10, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(123, 150, 10, 22);
    }
  }

  /* ================= 3) مكونات A-Frame ================= */
  // لوحة نص عربي: تُقرأ بياناتها من el.__label
  AFRAME.registerComponent('label', {
    init() {
      const o = this.el.__label; if (!o) return;
      const L = drawLabel(o);
      const mat = new THREE.MeshBasicMaterial({ map: canvasTex(L.canvas), transparent: true, alphaTest: 0.02, fog: false });
      this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(L.w, L.h), mat);
      this.el.setObject3D('mesh', this.mesh);
    },
    remove() {
      if (!this.mesh) return;
      this.el.removeObject3D('mesh');
      this.mesh.geometry.dispose(); this.mesh.material.map.dispose(); this.mesh.material.dispose();
    }
  });

  // شارة حالة المحطة: قفل / رقم / علامة صح
  AFRAME.registerComponent('badge', {
    init() {
      const c = document.createElement('canvas'); c.width = c.height = 256;
      this.ctx = c.getContext('2d'); this.tex = canvasTex(c);
      this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.58), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.02, fog: false }));
      this.el.setObject3D('mesh', this.mesh);
      const b = this.el.__badge || {}; this.n = b.n || 1; this.set(b.state || 'lock');
    },
    set(st) { this.state = st; drawBadge(this.ctx, st, this.n); this.tex.needsUpdate = true; }
  });

  // جسيم يتحرك من نقطة إلى أخرى بلا توقف (مدخلات البناء الضوئي ومخرجاته)
  AFRAME.registerComponent('flow', {
    schema: { from: { type: 'vec3' }, to: { type: 'vec3' }, dur: { default: 2800 }, off: { default: 0 } },
    tick(t) {
      const d = this.data, k = ((t / d.dur) + d.off) % 1, o = this.el.object3D;
      o.position.set(d.from.x + (d.to.x - d.from.x) * k, d.from.y + (d.to.y - d.from.y) * k, d.from.z + (d.to.z - d.from.z) * k);
      o.scale.setScalar(Math.max(0.001, Math.min(1, Math.min(k, 1 - k) * 6)));
    }
  });

  // حركة لطيفة متكررة: طفو، دوران، نبض...
  AFRAME.registerComponent('bob', {
    schema: { prop: { default: 'py' }, amp: { default: 0.05 }, period: { default: 2000 }, phase: { default: 0 } },
    tick(t) {
      const o = this.el.object3D, d = this.data;
      if (!this.base) { const m = this.el.getObject3D('mesh'); this.base = { y: o.position.y, rx: o.rotation.x, rz: o.rotation.z, s: o.scale.x, op: m && m.material ? m.material.opacity : 1 }; }
      const b = this.base, v = Math.sin((t / d.period) * Math.PI * 2 + d.phase);
      switch (d.prop) {
        case 'py': o.position.y = b.y + d.amp * v; break;
        case 'hop': o.position.y = b.y + d.amp * Math.abs(v); break;
        case 'rz': o.rotation.z = b.rz + d.amp * DEG * v; break;
        case 'rx': o.rotation.x = b.rx + d.amp * DEG * v; break;
        case 's': o.scale.setScalar(b.s * (1 + d.amp * v)); break;
        case 'beat': o.scale.setScalar(b.s * (1 + d.amp * Math.pow(Math.max(0, v), 6))); break;
        case 'op': { const m = this.el.getObject3D('mesh'); if (m) m.material.opacity = Math.max(0, Math.min(1, b.op + d.amp * v)); break; }
      }
    }
  });

  // متابعة اتجاه النظر لتحديث الواجهة
  AFRAME.registerComponent('hud-track', {
    tick(t) { if (App.pulse) App.pulse(t); if (!this.last || t - this.last > 150) { this.last = t; if (App.track) App.track(t); } }
  });

  // ضوء اتجاهي يدور مع اتجاه نظر التلميذ (حول المحور الرأسي فقط)
  // فتُضاء المحطة التي أمامه دائمًا من خلفه وأعلاه، وتتساوى إضاءة المحطات الأربع
  AFRAME.registerComponent('yaw-light', {
    init() {
      const L = new THREE.DirectionalLight(0xfff6e5, 0.85);
      L.position.set(0.9, 3.2, 1.4); L.target.position.set(0, 0.9, -R);
      this.rig = new THREE.Group(); this.rig.add(L); this.rig.add(L.target);
      this.el.object3D.add(this.rig); this.v = new THREE.Vector3();
    },
    tick() {
      const c = this.el.camera; if (!c) return;
      c.getWorldDirection(this.v);
      if (Math.abs(this.v.x) + Math.abs(this.v.z) > 1e-4) this.rig.rotation.y = Math.atan2(-this.v.x, -this.v.z);
    }
  });

  /* ================= 4) بناء المشهد ================= */
  const v3 = a => a.map(n => +(+n).toFixed(4)).join(' ');
  const M = (c, x) => 'color: ' + c + '; roughness: 0.8; metalness: 0' + (x ? '; ' + x : '');
  const F = (c, x) => 'shader: flat; color: ' + c + (x ? '; ' + x : '');
  const SPH = (r, w = 16, h = 12) => `primitive: sphere; radius: ${r}; segmentsWidth: ${w}; segmentsHeight: ${h}`;
  const CYL = (r, h, n = 14) => `primitive: cylinder; radius: ${r}; height: ${h}; segmentsRadial: ${n}`;
  const CONE = (rb, rt, h, n = 14) => `primitive: cone; radiusBottom: ${rb}; radiusTop: ${rt}; height: ${h}; segmentsRadial: ${n}`;
  const BOX = (w, h, d) => `primitive: box; width: ${w}; height: ${h}; depth: ${d}`;
  const TOR = (r, t, arc = 360) => `primitive: torus; radius: ${r}; radiusTubular: ${t}; arc: ${arc}; segmentsRadial: 8; segmentsTubular: 28`;

  function ent(parent, o = {}) {
    const el = document.createElement('a-entity');
    if (o.g) el.setAttribute('geometry', o.g);
    if (o.m) el.setAttribute('material', o.m);
    if (o.p) el.setAttribute('position', v3(o.p));
    if (o.r) el.setAttribute('rotation', v3(o.r));
    if (o.s != null) el.setAttribute('scale', typeof o.s === 'number' ? v3([o.s, o.s, o.s]) : v3(o.s));
    if (o.cls) el.className = o.cls;
    if (o.a) for (const k in o.a) el.setAttribute(k, o.a[k]);
    parent.appendChild(el);
    return el;
  }
  function lab(parent, text, opt, p, r) {
    const el = document.createElement('a-entity');
    el.__label = Object.assign({ text: text, w: 0.8, fs: 0.085, bg: '#ffffff', fg: '#1a202c', border: '#0f766e' }, opt || {});
    el.setAttribute('position', v3(p));
    if (r) el.setAttribute('rotation', v3(r));
    el.setAttribute('label', '');
    parent.appendChild(el);
    return el;
  }
  function setLabel(el, text) { el.__label = Object.assign({}, el.__label, { text: text }); el.removeAttribute('label'); el.setAttribute('label', ''); }
  function setMesh(parent, mesh, p, r) { const el = ent(parent, { p: p, r: r }); el.setObject3D('mesh', mesh); return el; }

  const UP = new THREE.Vector3(0, 1, 0);
  function eulerTo(dir) { const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize()), 'YXZ'); return [e.x / DEG, e.y / DEG, e.z / DEG]; }
  function stick(parent, a, b, r, m) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), mid = A.clone().add(B).multiplyScalar(0.5);
    return ent(parent, { g: CYL(r, d.length(), 8), m: m, p: [mid.x, mid.y, mid.z], r: eulerTo(d) });
  }
  function arrow(parent, a, b, color, r) {
    r = r || 0.022;
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), dir = B.clone().sub(A).normalize(), hl = r * 3.4;
    const C = B.clone().sub(dir.clone().multiplyScalar(hl)), H = C.clone().add(dir.clone().multiplyScalar(hl / 2));
    stick(parent, a, [C.x, C.y, C.z], r, M(color));
    ent(parent, { g: CONE(r * 2.5, 0, hl, 12), m: M(color), p: [H.x, H.y, H.z], r: eulerTo(dir) });
  }
  function plinth(g, x, z, text, accent, w, r) {
    r = r || 0.3;
    ent(g, { g: CYL(r, 0.85, 20), m: M('#edf2f7'), p: [x, 0.525, z] });
    ent(g, { g: CYL(r + 0.02, 0.05, 20), m: M(accent), p: [x, 0.975, z] });
    return lab(g, text, { w: w || 0.8, fs: 0.094, pad: 0.03 }, [x, 0.55, z + 0.32]);
  }
  function magnifier(g, p, r) {
    const m = ent(g, { p: p });
    ent(m, { g: TOR(r, 0.014), m: M('#4a5568'), p: [0, 0, -0.04] });
    stick(m, [-r * 0.72, -r * 0.72, -0.04], [-r * 1.3, -r * 1.3, -0.04], 0.022, M('#4a5568'));
    return m;
  }

  /* ---------- نماذج مبسطة ---------- */
  function humanModel(g, p, pale) {
    const h = ent(g, { p: p });
    const cloth = pale ? '#e2e8f0' : '#38a169', pants = pale ? '#e2e8f0' : '#2b6cb0', skin = pale ? '#edf2f7' : '#e0ac69';
    [0.055, -0.055].forEach(x => {
      ent(h, { g: CYL(0.045, 0.38, 10), m: M(pants), p: [x, 0.21, 0] });
      ent(h, { g: SPH(0.05, 10, 8), m: M(pale ? '#cbd5e0' : '#2d3748'), p: [x, 0.025, 0.02], s: [1, 0.5, 1.4] });
    });
    ent(h, { g: CYL(0.12, 0.36), m: M(cloth), p: [0, 0.56, 0] });
    ent(h, { g: SPH(0.12, 14, 8), m: M(cloth), p: [0, 0.74, 0], s: [1, 0.45, 1] });
    [1, -1].forEach(sx => {
      ent(h, { g: CYL(0.035, 0.34, 10), m: M(skin), p: [sx * 0.165, 0.56, 0], r: [0, 0, sx * 10] });
      ent(h, { g: SPH(0.038, 10, 8), m: M(skin), p: [sx * 0.195, 0.38, 0] });
    });
    ent(h, { g: CYL(0.035, 0.06, 10), m: M(skin), p: [0, 0.8, 0] });
    ent(h, { g: SPH(0.095), m: M(skin), p: [0, 0.9, 0] });
    if (!pale) {
      ent(h, { g: 'primitive: sphere; radius: 0.1; thetaLength: 80; segmentsWidth: 16; segmentsHeight: 8', m: M('#3b2a1e'), p: [0, 0.905, -0.008], r: [-18, 0, 0] });
      [0.033, -0.033].forEach(x => ent(h, { g: SPH(0.012, 8, 6), m: M('#1a202c'), p: [x, 0.915, 0.088] }));
    }
    return h;
  }
  function circulatoryModel(g, p) {
    const h = humanModel(g, p, true);
    h.setAttribute('scale', '0.92 0.92 0.92');
    const red = M('#e53e3e'), blue = M('#3182ce'), rr = 0.011;
    ent(h, { g: SPH(0.05), m: M('#c53030'), p: [0.035, 0.62, 0.115] });
    // شرايين (أحمر) وأوردة (أزرق) على واجهة الجسم
    [[0, red], [-0.028, blue]].forEach(([dx, m]) => {
      stick(h, [0.02 + dx, 0.66, 0.12], [0.0 + dx, 0.86, 0.095], rr, m);
      stick(h, [0.03 + dx, 0.58, 0.12], [0.0 + dx, 0.42, 0.122], rr, m);
      stick(h, [0.0 + dx, 0.42, 0.122], [0.055 + dx * 0.4, 0.05, 0.05], rr, m);
      stick(h, [0.0 + dx, 0.42, 0.122], [-0.055 + dx * 0.4, 0.05, 0.05], rr, m);
      stick(h, [0.05 + dx, 0.68, 0.11], [0.19 + dx * 0.3, 0.4, 0.04], rr, m);
      stick(h, [-0.02 + dx, 0.68, 0.11], [-0.19 + dx * 0.3, 0.4, 0.04], rr, m);
    });
    return h;
  }
  function heartModel(g, p) {
    const h = ent(g, { p: p, a: { bob: 'prop: beat; amp: 0.1; period: 950' } });
    [0.068, -0.068].forEach(x => ent(h, { g: SPH(0.1), m: M('#c53030'), p: [x, 0.05, 0] }));
    ent(h, { g: CONE(0.012, 0.168, 0.24, 18), m: M('#c53030'), p: [0, -0.09, 0] });
    ent(h, { g: TOR(0.052, 0.022, 200), m: M('#9b2c2c'), p: [-0.02, 0.16, 0] });
    ent(h, { g: CYL(0.022, 0.15, 10), m: M('#2b6cb0'), p: [0.085, 0.17, -0.01] });
    ent(h, { g: CYL(0.016, 0.1, 10), m: M('#2b6cb0'), p: [-0.075, 0.17, 0.04], r: [0, 0, 28] });
    return h;
  }
  function muscleTissueModel(g, p) {
    const h = ent(g, { p: p, r: [8, -18, 0] });
    for (let l = 0; l < 2; l++) for (let r = -1; r <= 1; r++) {
      ent(h, { g: CYL(0.042, 0.46, 12), m: M((r + l) % 2 ? '#f08a8a' : '#e06666'), p: [0, r * 0.088, -l * 0.075], r: [0, 0, 90] });
    }
    [[-0.1, 0.088], [0.08, 0], [-0.04, -0.088], [0.14, 0.088]].forEach(([x, y]) => ent(h, { g: SPH(0.016, 8, 6), m: M('#6b46c1'), p: [x, y + 0.01, 0.04], s: [1.5, 1, 1] }));
    return h;
  }
  function muscleCellModel(g, p) {
    const h = ent(g, { p: p });
    ent(h, { g: CYL(0.05, 0.3, 14), m: M('#e57373'), r: [0, 0, 90] });
    [0.15, -0.15].forEach(x => ent(h, { g: SPH(0.05, 14, 10), m: M('#e57373'), p: [x, 0, 0] }));
    [-0.09, -0.03, 0.03, 0.09].forEach(x => ent(h, { g: TOR(0.05, 0.006), m: M('#c05656'), p: [x, 0, 0], r: [0, 90, 0] }));
    ent(h, { g: SPH(0.022, 10, 8), m: M('#6b46c1'), p: [0.0, 0.0, 0.045], s: [1.5, 1, 1] });
    magnifier(h, [0, 0, 0], 0.24);
    return h;
  }
  function plantModel(g, p) {
    const h = ent(g, { p: p });
    ent(h, { g: CONE(0.095, 0.13, 0.17), m: M('#c05621'), p: [0, 0.085, 0] });
    ent(h, { g: CYL(0.14, 0.03), m: M('#dd6b20'), p: [0, 0.175, 0] });
    ent(h, { g: CYL(0.125, 0.012), m: M('#5c4033'), p: [0, 0.19, 0] });
    ent(h, { g: CYL(0.014, 0.56, 8), m: M('#2f855a'), p: [0, 0.47, 0] });
    [[0.1, 0.36, 25], [-0.1, 0.48, -25], [0.09, 0.6, 20], [-0.08, 0.68, -20]].forEach(([x, y, rz], k) =>
      ent(h, { g: SPH(0.1, 14, 8), m: M(k % 2 ? '#38a169' : '#48bb78'), p: [x, y, 0], r: [0, 0, rz], s: [1, 0.42, 0.22] }));
    ent(h, { g: SPH(0.035, 10, 8), m: M('#ecc94b'), p: [0, 0.77, 0.01] });
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; ent(h, { g: SPH(0.03, 8, 6), m: M('#ffffff'), p: [Math.cos(a) * 0.055, 0.77 + Math.sin(a) * 0.055, 0], s: [1, 1, 0.4] }); }
    return h;
  }
  function leafModel(g, p, s, extra) {
    const h = ent(g, Object.assign({ p: p, s: s }, extra || {}));
    const t = 15 * DEG, dx = Math.cos(t), dy = Math.sin(t);
    ent(h, { g: SPH(0.2, 22, 12), m: M('#48a868'), r: [0, 0, 15], s: [1, 0.52, 0.07] });
    stick(h, [-0.19 * dx, -0.19 * dy, 0.016], [0.19 * dx, 0.19 * dy, 0.016], 0.007, M('#276749'));
    [-0.1, 0, 0.1].forEach(u => [1, -1].forEach(side => {
      const ox = u * dx, oy = u * dy, a = t + side * 42 * DEG;
      stick(h, [ox, oy, 0.015], [ox + Math.cos(a) * 0.085, oy + Math.sin(a) * 0.085, 0.012], 0.004, M('#2f6f3e'));
    }));
    stick(h, [-0.19 * dx, -0.19 * dy, 0], [-0.29, -0.13, 0], 0.012, M('#2f855a'));
    return h;
  }
  function tissueTexture() {
    const c = document.createElement('canvas'); c.width = 384; c.height = 280;
    const x = c.getContext('2d'), r = rng(3), cols = 5, rows = 4, cw = 384 / cols, ch = 280 / rows;
    x.fillStyle = '#2f6f3e'; x.fillRect(0, 0, 384, 280);
    for (let j = -1; j <= rows; j++) for (let i = -1; i <= cols; i++) {
      const px = i * cw + (j % 2 ? cw / 2 : 0) + 5, py = j * ch + 5, w = cw - 10, h = ch - 10;
      x.fillStyle = '#9ae6b4'; roundRect(x, px, py, w, h, 10); x.fill();
      x.fillStyle = '#d4f7dc'; x.beginPath(); x.ellipse(px + w / 2, py + h / 2, w * 0.27, h * 0.23, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#2f855a';
      for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + r(); x.beginPath(); x.ellipse(px + w / 2 + Math.cos(a) * w * 0.38, py + h / 2 + Math.sin(a) * h * 0.35, 6, 3.5, a, 0, Math.PI * 2); x.fill(); }
      if (r() > 0.4) { x.fillStyle = '#805ad5'; x.beginPath(); x.arc(px + w * 0.24, py + h * 0.3, 5.5, 0, Math.PI * 2); x.fill(); }
    }
    return canvasTex(c);
  }
  function plantTissueModel(g, p) {
    const h = ent(g, { p: p, r: [6, -14, 0] });
    const mat = new THREE.MeshStandardMaterial({ map: tissueTexture(), roughness: 0.85 });
    setMesh(h, new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.32, 0.07), mat), [0, 0, 0]);
    return h;
  }
  function plantCellModel(g, p) {
    const h = ent(g, { p: p });
    const wall = M('#2f855a');
    ent(h, { g: BOX(0.32, 0.23, 0.012), m: M('#c6f6d5'), p: [0, 0, -0.05] });
    ent(h, { g: BOX(0.34, 0.024, 0.12), m: wall, p: [0, 0.115, 0] });
    ent(h, { g: BOX(0.34, 0.024, 0.12), m: wall, p: [0, -0.115, 0] });
    ent(h, { g: BOX(0.024, 0.254, 0.12), m: wall, p: [0.17, 0, 0] });
    ent(h, { g: BOX(0.024, 0.254, 0.12), m: wall, p: [-0.17, 0, 0] });
    ent(h, { g: SPH(0.08, 16, 10), m: M('#bee3f8'), p: [-0.03, -0.01, -0.01], s: [1.3, 0.85, 0.45] });
    ent(h, { g: SPH(0.032, 12, 8), m: M('#805ad5'), p: [0.1, 0.045, 0.01] });
    [[0.1, -0.06], [-0.12, 0.075], [0.03, 0.08], [-0.13, -0.065], [0.13, -0.005], [-0.05, -0.08]].forEach(([x, y]) =>
      ent(h, { g: SPH(0.02, 10, 6), m: M('#276749'), p: [x, y, 0.025], s: [1.7, 0.9, 0.7] }));
    magnifier(h, [0, 0, 0], 0.27);
    return h;
  }
  function grassModel(g, p) {
    const h = ent(g, { p: p });
    ent(h, { g: SPH(0.17, 14, 8), m: M('#7b5134'), p: [0, 0.02, 0], s: [1, 0.35, 1] });
    const r = rng(11);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2, d = 0.05 + r() * 0.05;
      ent(h, { g: CONE(0.03, 0, 0.3 + r() * 0.12, 6), m: M(k % 2 ? '#38a169' : '#48bb78'), p: [Math.cos(a) * d, 0.18, Math.sin(a) * d], r: [Math.sin(a) * 14, 0, -Math.cos(a) * 14] });
    }
    [1, -1].forEach(sx => ent(h, { g: SPH(0.08, 12, 8), m: M('#2f855a'), p: [sx * 0.11, 0.11, 0.05], r: [0, 0, sx * 30], s: [1, 0.35, 0.5] }));
    return h;
  }
  function rabbitModel(g, p) {
    const h = ent(g, { p: p, a: { bob: 'prop: hop; amp: 0.05; period: 1500' } });
    const fur = M('#d6cfc7');
    ent(h, { g: SPH(0.13), m: fur, p: [0, 0.14, 0], s: [1.35, 1, 0.95] });
    ent(h, { g: SPH(0.085), m: fur, p: [0.16, 0.25, 0] });
    ent(h, { g: CYL(0.024, 0.17, 10), m: fur, p: [0.13, 0.39, 0.03], r: [0, 0, 14], s: [1, 1, 0.5] });
    ent(h, { g: CYL(0.024, 0.17, 10), m: fur, p: [0.16, 0.39, -0.03], r: [0, 0, -4], s: [1, 1, 0.5] });
    ent(h, { g: CYL(0.012, 0.13, 8), m: M('#feb2b2'), p: [0.13, 0.39, 0.042], r: [0, 0, 14], s: [1, 1, 0.5] });
    ent(h, { g: SPH(0.014, 8, 6), m: M('#1a202c'), p: [0.205, 0.27, 0.062] });
    ent(h, { g: SPH(0.014, 8, 6), m: M('#f687b3'), p: [0.243, 0.24, 0.02] });
    ent(h, { g: SPH(0.045, 10, 8), m: M('#ffffff'), p: [-0.18, 0.17, 0] });
    ent(h, { g: SPH(0.07, 12, 8), m: M('#c9bfb4'), p: [-0.07, 0.045, 0.07], s: [1.4, 0.55, 0.7] });
    [0.05, -0.05].forEach(z => ent(h, { g: SPH(0.03, 8, 6), m: fur, p: [0.12, 0.025, z] }));
    return h;
  }
  function falconModel(g, p) {
    const h = ent(g, { p: p });
    const brown = M('#8b5a2b'), dark = M('#5a3a1e'), cream = M('#f3e1c0');
    ent(h, { g: CYL(0.018, 0.27, 8), m: M('#744210'), p: [0, 0.135, 0] });
    stick(h, [-0.13, 0.26, 0], [0.13, 0.26, 0], 0.016, M('#744210'));
    ent(h, { g: BOX(0.06, 0.18, 0.025), m: dark, p: [-0.075, 0.28, 0], r: [0, 0, 32] });
    ent(h, { g: SPH(0.11), m: brown, p: [0, 0.43, 0], r: [0, 0, -12], s: [0.85, 1.3, 0.85] });
    ent(h, { g: SPH(0.08), m: cream, p: [0.03, 0.41, 0.045], r: [0, 0, -12], s: [0.8, 1.15, 0.6] });
    [0.088, -0.088].forEach((z, k) => ent(h, { g: SPH(0.1, 14, 10), m: M('#6b4423'), p: [-0.02, 0.45, z], r: [0, 0, -15], s: [0.5, 1.25, 0.22], a: { bob: `prop: rx; amp: ${k ? -9 : 9}; period: 900` } }));
    ent(h, { g: SPH(0.07), m: dark, p: [0.05, 0.62, 0] });
    ent(h, { g: SPH(0.042, 10, 8), m: cream, p: [0.085, 0.6, 0.035] });
    ent(h, { g: SPH(0.013, 8, 6), m: M('#1a202c'), p: [0.1, 0.64, 0.055] });
    ent(h, { g: CONE(0.024, 0, 0.07, 10), m: M('#ecc94b'), p: [0.125, 0.61, 0], r: [0, 0, -100] });
    [0.03, -0.03].forEach(z => ent(h, { g: SPH(0.02, 8, 6), m: M('#ecc94b'), p: [0, 0.272, z] }));
    return h;
  }

  /* ---------- البيئة: سماء، أرض، أشجار ---------- */
  function skyTexture() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#4b9bdc'); g.addColorStop(0.3, '#86c4ef'); g.addColorStop(0.47, '#d9eefb'); g.addColorStop(0.5, '#eef7f2'); g.addColorStop(1, '#cfe3c4');
    x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
    const r = rng(7);
    for (let k = 0; k < 16; k++) {
      const cx = r() * 1024, cy = 105 + r() * 115, w = 40 + r() * 60;
      for (let j = 0; j < 5; j++) {
        const px = cx + (j - 2) * w * 0.5, py = cy + (r() - 0.5) * 14, rad = w * (0.35 + r() * 0.25);
        [px, px - 1024, px + 1024].forEach(qx => {
          x.save(); x.translate(qx, py); x.scale(1.9, 0.62);
          const rg = x.createRadialGradient(0, 0, 0, 0, 0, rad); rg.addColorStop(0, 'rgba(255,255,255,0.92)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
          x.fillStyle = rg; x.beginPath(); x.arc(0, 0, rad, 0, Math.PI * 2); x.fill(); x.restore();
        });
      }
    }
    return canvasTex(c);
  }
  function grassTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d'), r = rng(5), cols = ['#7db85f', '#9bd17a', '#76ad58', '#a5d884', '#86bf66'];
    x.fillStyle = '#8cc56c'; x.fillRect(0, 0, 256, 256);
    x.lineWidth = 2; x.lineCap = 'round';
    for (let k = 0; k < 1100; k++) { const px = r() * 256, py = r() * 256, l = 3 + r() * 6; x.strokeStyle = cols[k % cols.length]; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 3, py - l); x.stroke(); }
    const t = canvasTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(48, 48); return t;
  }
  function tileTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = '#d6d0c2'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#f7f4ec' : '#efeadf'; x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }
    const t = canvasTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t;
  }
  function hereTexture() { // شارة (أنت هنا) تحت قدمي التلميذ
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d');
    x.beginPath(); x.arc(128, 128, 124, 0, Math.PI * 2); x.fillStyle = '#0f766e'; x.fill();
    x.beginPath(); x.arc(128, 128, 104, 0, Math.PI * 2); x.lineWidth = 6; x.strokeStyle = '#ffffff'; x.stroke();
    x.fillStyle = '#ffffff'; x.font = '800 54px ' + FONT; x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('أنت هنا', 128, 134);
    return canvasTex(c);
  }
  function tree(root, ang, d, kind, r) {
    const a = ang * DEG, x = -Math.sin(a) * d, z = -Math.cos(a) * d, s = 0.85 + r() * 0.5;
    const t = ent(root, { p: [x, 0, z], s: s });
    if (kind) {
      ent(t, { g: CYL(0.14, 0.9, 7), m: M('#7a5232'), p: [0, 0.45, 0] });
      ent(t, { g: CONE(1.0, 0, 1.7, 8), m: M('#2f7d4a', 'flatShading: true'), p: [0, 1.55, 0] });
      ent(t, { g: CONE(0.72, 0, 1.3, 8), m: M('#38915a', 'flatShading: true'), p: [0, 2.35, 0] });
    } else {
      ent(t, { g: CYL(0.16, 1.5, 7), m: M('#8b5e3c'), p: [0, 0.75, 0] });
      ent(t, { g: SPH(1.0, 9, 7), m: M('#4f9d48', 'flatShading: true'), p: [0, 2.05, 0] });
      ent(t, { g: SPH(0.68, 8, 6), m: M('#5cb153', 'flatShading: true'), p: [0.45, 2.55, 0.15] });
    }
  }
  function buildEnv(world) {
    const sky = ent(world, {});
    sky.setObject3D('mesh', new THREE.Mesh(new THREE.SphereGeometry(90, 32, 16), new THREE.MeshBasicMaterial({ map: skyTexture(), side: THREE.BackSide, fog: false, depthWrite: false })));
    // ملاحظة: لا رأس (vertex) تحت الكاميرا مباشرة؛ بعض معالجات الرسم تخطئ في رسم المثلث عندها
    const ground = new THREE.Mesh(new THREE.RingGeometry(1.6, 85, 64, 10), new THREE.MeshLambertMaterial({ map: grassTexture() }));
    setMesh(world, ground, [0, 0, 0], [-90, 0, 0]);
    setMesh(world, new THREE.Mesh(new THREE.RingGeometry(0.28, 1.7, 40, 3), new THREE.MeshLambertMaterial({ map: tileTexture() })), [0, 0.006, 0], [-90, 0, 0]);
    setMesh(world, new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: hereTexture(), transparent: true, alphaTest: 0.05 })), [0, 0.01, 0], [-90, 0, 0]);
    ent(world, { g: 'primitive: ring; radiusInner: 1.7; radiusOuter: 1.84; segmentsTheta: 48', m: M('#0f766e'), p: [0, 0.008, 0], r: [-90, 0, 0] });
    const r = rng(42);
    for (let k = 0; k < 12; k++) tree(world, (k / 12) * 360 + 15 + r() * 12, 10 + r() * 7, k % 3 === 1, r);
    const flowers = ['#f687b3', '#f6e05e', '#ffffff', '#fbb6ce'];
    for (let k = 0; k < 10; k++) {
      const a = ((k / 10) * 360 + 40 + r() * 15) * DEG, d = 6.6 + r() * 2, x = -Math.sin(a) * d, z = -Math.cos(a) * d;
      ent(world, { g: SPH(0.5, 8, 6), m: M('#6fbf5a', 'flatShading: true'), p: [x, 0.25, z], s: [1, 0.7, 1] });
      for (let j = 0; j < 3; j++) ent(world, { g: SPH(0.06, 6, 4), m: M(flowers[(k + j) % 4]), p: [x + (r() - 0.5) * 0.6, 0.45 + r() * 0.12, z + (r() - 0.5) * 0.6] });
    }
    [30, 125, 205, 300].forEach((ang, k) => { const a = ang * DEG, d = 52 + k * 3; ent(world, { g: SPH(22, 18, 10), m: M(k % 2 ? '#9cc985' : '#8fbf77'), p: [-Math.sin(a) * d, -1, -Math.cos(a) * d], s: [1.2, 0.24, 1] }); });
  }

  /* ---------- المحطات ---------- */
  const stations = [];
  let mysteryLabel = null;
  function stationBase(world, i) {
    const s = ST[i], th = s.angle * DEG;
    const g = ent(world, { p: [-Math.sin(th) * R, 0, -Math.cos(th) * R], r: [0, s.angle, 0] });
    g.id = 'station-' + (i + 1);
    ent(g, { g: CYL(2.05, 0.1, 56), m: M('#f4efe4'), p: [0, 0.05, 0] });
    const ring = ent(g, { g: 'primitive: ring; radiusInner: 1.86; radiusOuter: 2.04; segmentsTheta: 64', m: F('#94a3b8', 'transparent: true; opacity: 0.95'), p: [0, 0.104, 0], r: [-90, 0, 0] });
    [2.02, -2.02].forEach(x => ent(g, { g: CYL(0.05, 3.15, 8), m: M('#0f766e'), p: [x, 1.575, -1.08] }));
    ent(g, { g: BOX(4.0, 2.3, 0.08), m: M(s.tint), p: [0, 2.0, -1.1] });
    lab(g, 'المحطة ' + (i + 1) + ': ' + s.title, { w: 3.4, fs: 0.17, bg: '#0f766e', fg: '#ffffff', border: '', r: 0.09, pad: 0.06, fit: true }, [0, 2.8, -1.04]);
    const badge = document.createElement('a-entity');
    badge.__badge = { state: 'lock', n: i + 1 };
    badge.setAttribute('position', '0 3.58 -1.0');
    badge.setAttribute('badge', '');
    badge.setAttribute('bob', 'prop: py; amp: 0.05; period: 2600; phase: ' + i);
    g.appendChild(badge);
    const curtain = ent(g, { g: 'primitive: plane; width: 4.2; height: 2.7', m: F('#ffffff', 'transparent: true; opacity: 0.62'), p: [0, 1.5, 0.66] });
    // تحت مستوى العين (1.6م) حتى لا يقع مؤشر النظر على كلمة (مغلقة)
    const lockLab = lab(g, 'مغلقة\nأجب عن سؤال المحطة السابقة لتفتحها', { w: 2.5, fs: 0.12, bg: 'rgba(26,32,44,0.82)', fg: '#ffffff', border: '', r: 0.08 }, [0, 1.15, 0.7]);
    const hit = ent(g, { g: BOX(4.3, 3.9, 2.6), m: 'visible: false', p: [0, 1.95, -0.1], cls: 'hit' });
    hit.dataset.i = i;
    stations[i] = { g, ring, badge, curtain, lockLab, hit, state: null };
    return g;
  }
  function buildStation1(g) { // الإنسان
    const xs = [1.52, 0.76, 0, -0.76, -1.52], z = 0.2;
    const names = ['الإنسان\n(مخلوق حي)', 'جهاز\nالدوران', 'القلب\n(عضو)', 'نسيج\nعضلي', 'خلية\nعضلية'];
    xs.forEach((x, k) => plinth(g, x, z, names[k], '#e53e3e', 0.7, 0.27));
    humanModel(g, [xs[0], 1.0, z]);
    circulatoryModel(g, [xs[1], 1.0, z]);
    heartModel(g, [xs[2], 1.3, z]);
    muscleTissueModel(g, [xs[3], 1.26, z]);
    muscleCellModel(g, [xs[4], 1.28, z]);
    for (let k = 0; k < 4; k++) arrow(g, [xs[k] - 0.235, 1.36, z], [xs[k + 1] + 0.235, 1.36, z], '#dd6b20', 0.017);
  }
  function buildStation2(g) { // النبات
    const xs = [1.41, 0.47, -0.47, -1.41], z = 0.2;
    const names = ['النبات\n(مخلوق حي)', 'الورقة\n(عضو)', '( ؟ )\nخلايا متشابهة', 'خلية نباتية'];
    const labs = xs.map((x, k) => plinth(g, x, z, names[k], '#38a169', 0.78));
    mysteryLabel = labs[2];
    plantModel(g, [xs[0], 1.0, z]);
    ent(g, { g: CYL(0.012, 0.32, 6), m: M('#a0aec0'), p: [xs[1], 1.15, z - 0.02] });
    leafModel(g, [xs[1] + 0.05, 1.42, z], 1, { a: { bob: 'prop: rz; amp: 4; period: 3200' } });
    ent(g, { g: CYL(0.012, 0.3, 6), m: M('#a0aec0'), p: [xs[2], 1.14, z - 0.02] });
    plantTissueModel(g, [xs[2], 1.36, z]);
    plantCellModel(g, [xs[3], 1.3, z]);
    for (let k = 0; k < 3; k++) arrow(g, [xs[k] - 0.3, 1.36, z], [xs[k + 1] + 0.3, 1.36, z], '#dd6b20', 0.02);
  }
  function buildStation3(g) { // مصنع الغذاء
    const z = 0.2, L = { w: 0.8, fs: 0.092, pad: 0.035, bg: '#fffef5', border: '#d69e2e' };
    const SX = 1.46, SY = 2.42; // موضع الشمس (بعيدًا عن عنوان المحطة)
    // نبتة كبيرة في الوسط
    ent(g, { g: CONE(0.13, 0.17, 0.22), m: M('#c05621'), p: [0, 0.21, z] });
    ent(g, { g: CYL(0.16, 0.012), m: M('#5c4033'), p: [0, 0.325, z] });
    stick(g, [0, 0.32, z], [0, 1.28, z - 0.03], 0.02, M('#2f855a'));
    ent(g, { g: SPH(0.09, 12, 8), m: M('#48bb78'), p: [0.11, 0.66, z], r: [0, 0, 25], s: [1, 0.4, 0.22] });
    ent(g, { g: SPH(0.09, 12, 8), m: M('#38a169'), p: [-0.11, 0.86, z], r: [0, 0, -25], s: [1, 0.4, 0.22] });
    leafModel(g, [0.05, 1.56, z - 0.02], 2.1, { a: { bob: 'prop: rz; amp: 3; period: 3600' } });
    // اسم الورقة فوقها، ليبقى الساق ظاهرًا: فيه يصعد الماء وينزل السكر
    lab(g, 'الورقة\n(البناء الضوئي)', { w: 0.9, fs: 0.08, pad: 0.035, bg: '#f0fff4', border: '#2f855a' }, [0, 2.12, z + 0.05]);
    // الشمس
    ent(g, { g: SPH(0.26, 20, 14), m: F('#fcd34d'), p: [SX, SY, -0.5] });
    ent(g, { g: 'primitive: ring; radiusInner: 0.3; radiusOuter: 0.41; segmentsTheta: 40', m: F('#fde68a', 'transparent: true; opacity: 0.6'), p: [SX, SY, -0.52], a: { bob: 'prop: s; amp: 0.08; period: 2400' } });
    lab(g, 'ضوء الشمس', L, [SX, SY - 0.45, -0.4]);
    [[0.32, 1.72], [0.22, 1.6], [0.38, 1.55]].forEach(([x, y], k) => {
      const b = stick(g, [SX - 0.17, SY - 0.13, -0.4], [x, y, z - 0.05], 0.012, F('#f6ad55', 'transparent: true; opacity: 0.6'));
      b.setAttribute('bob', `prop: op; amp: 0.35; period: 1500; phase: ${k * 2}`);
    });
    // الماء: يدخل التربة، فتمتصه الجذور ويصعد في الساق إلى الورقة (لا يأتي من الهواء)
    ent(g, { g: SPH(0.075, 14, 10), m: M('#3182ce'), p: [1.305, 0.74, 0.3] });
    ent(g, { g: CONE(0.074, 0, 0.13, 14), m: M('#3182ce'), p: [1.305, 0.85, 0.3] });
    lab(g, 'الماء', L, [1.305, 0.47, 0.36]);
    arrow(g, [1.2, 0.72, 0.3], [0.2, 0.37, z], '#63b3ed', 0.012);
    // ثاني أكسيد الكربون
    [[1.409, 1.6, 0.06], [1.496, 1.67, 0.045], [1.349, 1.5, 0.05]].forEach(([x, y, rr]) => ent(g, { g: SPH(rr, 12, 8), m: M('#a0aec0'), p: [x, y, 0.32] }));
    lab(g, 'ثاني أكسيد الكربون', Object.assign({}, L, { w: 1.08 }), [1.392, 1.27, 0.38]);
    arrow(g, [1.27, 1.58, 0.3], [0.48, 1.6, z], '#a0aec0', 0.012);
    // السكر: يبقى في النبات، ينزل من الورقة في الساق إلى بقية الأجزاء (لا يخرج إلى الهواء)
    [[-0.7, 0.72, 0.26, 10], [-0.6, 0.72, 0.29, -12], [-0.65, 0.82, 0.27, 25]].forEach(([x, y, zz, ry]) => ent(g, { g: BOX(0.08, 0.08, 0.08), m: M('#fefcbf'), p: [x, y, zz], r: [0, ry, 0] }));
    lab(g, 'سكر (غذاء)', Object.assign({}, L, { fit: true }), [-0.67, 0.5, 0.34]);
    arrow(g, [-0.25, 1.26, z], [-0.25, 0.5, z], '#d69e2e', 0.012);
    // الأكسجين
    [[-1.349, 2.25, 0.065], [-1.244, 2.33, 0.045], [-1.444, 2.34, 0.04]].forEach(([x, y, rr]) => ent(g, { g: SPH(rr, 12, 8), m: M('#90cdf4', 'transparent: true; opacity: 0.85'), p: [x, y, 0.1] }));
    lab(g, 'الأكسجين', L, [-1.349, 1.93, 0.2]);
    arrow(g, [-0.42, 1.74, z], [-1.201, 2.2, 0.12], '#63b3ed', 0.012);
    // جسيمات متحركة
    const fl = (geo, mat, a, b, dur) => [0, 0.33, 0.66].forEach(off => ent(g, { g: geo, m: mat, p: a, a: { flow: `from: ${v3(a)}; to: ${v3(b)}; dur: ${dur}; off: ${off}` } }));
    fl(SPH(0.03, 10, 8), M('#4299e1'), [0.016, 0.36, z + 0.016], [0.016, 1.28, z - 0.014], 2900); // يصعد في الساق
    fl(SPH(0.034, 10, 8), M('#a0aec0'), [1.288, 1.6, 0.3], [0.32, 1.6, z], 3100);
    fl(SPH(0.03, 10, 8), M('#fbd38d', 'emissive: #f6ad55; emissiveIntensity: 0.5'), [SX - 0.15, SY - 0.1, -0.36], [0.28, 1.66, z], 2400);
    fl(BOX(0.042, 0.042, 0.042), M('#faf089'), [-0.016, 1.28, z - 0.014], [-0.016, 0.38, z + 0.016], 3000); // ينزل في الساق
    fl(SPH(0.034, 10, 8), M('#90cdf4'), [-0.3, 1.72, z], [-1.305, 2.24, 0.1], 3200);
  }
  function buildStation4(g) { // من يأكل ماذا؟
    const xs = [1.4, 0, -1.4], z = 0.2;
    const names = ['النبات\nيصنع غذاءه بنفسه', 'الأرنب\nيأكل النبات', 'الصقر\nيأكل الأرنب'];
    xs.forEach((x, k) => plinth(g, x, z, names[k], '#3182ce', 0.9));
    grassModel(g, [xs[0], 1.0, z]);
    rabbitModel(g, [xs[1] - 0.03, 1.0, z]);
    falconModel(g, [xs[2], 1.0, z]);
    arrow(g, [xs[0] - 0.36, 1.32, z], [xs[1] + 0.36, 1.32, z], '#dd6b20', 0.026);
    arrow(g, [xs[1] - 0.36, 1.32, z], [xs[2] + 0.36, 1.32, z], '#dd6b20', 0.026);
  }

  /* ================= 5) الحالة والواجهة ================= */
  const App = {};
  let state = load() || fresh();
  const ui = { overlay: 'intro', started: false, gazeArmed: true, gazeOn: false, fuseActive: false, lastHit: 0, pending: null, tip: '' };
  const drag = { x: 0, y: 0, moved: 0 };
  let scene, cam, gaze, sheet;

  function fresh() { return { done: [false, false, false, false], tries: [0, 0, 0, 0], sum: false }; }
  function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.done) && s.done.length === 4) return s; } catch (e) { /* تخزين غير متاح */ } return null; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* تخزين غير متاح */ } }
  const current = () => { const i = state.done.indexOf(false); return i < 0 ? 4 : i; };
  const doneCount = () => state.done.filter(Boolean).length;

  let toastT;
  function toast(msg, ms) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms || 2800); }

  /* ---------- الكاميرا ---------- */
  function camYaw() { const v = new THREE.Vector3(); cam.object3D.getWorldDirection(v); return Math.atan2(v.x, v.z); }
  function hfov() { const c = cam.getObject3D('camera'); if (!c) return 90; return 2 * Math.atan(Math.tan((c.fov * DEG) / 2) * c.aspect) / DEG; }
  function turnTo(i, offsetDeg, cb) {
    const lc = cam.components['look-controls']; if (!lc) { if (cb) cb(); return; }
    const d = wrapAng(ST[i].angle * DEG + (offsetDeg || 0) * DEG - camYaw());
    const y0 = lc.yawObject.rotation.y, p0 = lc.pitchObject.rotation.x;
    tween(Math.min(1100, 380 + Math.abs(d) / DEG * 5), k => { lc.yawObject.rotation.y = y0 + d * k; lc.pitchObject.rotation.x = p0 * (1 - k); }, cb);
  }
  function fitFov() {
    const st = $('#stage'); const asp = st.clientWidth / Math.max(1, st.clientHeight);
    // جوال عمودي: زاوية واسعة لتظهر المحطة كاملة؛ شاشة عريضة: زاوية أضيق لتكبر النماذج
    cam.setAttribute('camera', 'fov', asp < 0.8 ? 96 : asp < 1.3 ? 80 : 70);
  }

  /* ---------- مؤشر النظر (fuse) ---------- */
  let fuseTok = 0;
  function fuseStart() {
    const tok = ++fuseTok, f = $('#fuse'), t0 = performance.now();
    ui.fuseActive = true;
    f.setAttribute('material', 'opacity', 1);
    (function step(now) { if (tok !== fuseTok) return; const k = Math.min(1, (now - t0) / 2000); f.setAttribute('geometry', 'thetaLength', Math.max(0.01, 360 * k)); if (k < 1) requestAnimationFrame(step); })(t0);
  }
  function fuseReset() { fuseTok++; ui.fuseActive = false; const f = $('#fuse'); if (!f) return; f.setAttribute('material', 'opacity', 0); f.setAttribute('geometry', 'thetaLength', 0.01); }
  function refreshGaze() {
    const c = current();
    stations.forEach((S, k) => S.hit.classList.toggle('gaze', k === c));
    const rc = gaze && gaze.components.raycaster; if (rc) rc.refreshObjects();
  }
  // يعيد تشغيل مؤشر النظر إن كان التلميذ ينظر أصلًا إلى المحطة المفتوحة
  function regaze() {
    stations.forEach(S => S.hit.classList.remove('gaze'));
    const rc = gaze && gaze.components.raycaster; if (rc) rc.refreshObjects();
    setTimeout(refreshGaze, 300);
  }
  // دوران آلي نحو محطة، ثم مهلة ملاحظة قبل أن يعمل مؤشر النظر
  // (الاستقصاء يبدأ بالملاحظة: لا يُفتح السؤال فور الوصول)
  const OBSERVE_MS = 3500;
  function autoTurn(i) {
    ui.gazeArmed = false; fuseReset(); clearTimeout(ui.armT);
    turnTo(i, 0, () => {
      ui.gazeArmed = false; fuseReset();
      ui.armT = setTimeout(() => { if (!ui.overlay) { ui.gazeArmed = true; regaze(); } }, OBSERVE_MS);
    });
  }

  /* ---------- رسم حالة المحطات في المشهد ---------- */
  function setOp(el, v) { const m = el.getObject3D('mesh'); if (m) { m.material.transparent = true; m.material.opacity = v; } }
  function paint(animate) {
    const c = current();
    stations.forEach((S, k) => {
      const st = state.done[k] ? 'done' : k === c ? 'cur' : 'lock';
      if (S.state === st) return;
      const prev = S.state; S.state = st;
      if (S.badge.components.badge) S.badge.components.badge.set(st);
      S.ring.setAttribute('material', 'color', st === 'done' ? '#2f855a' : st === 'cur' ? '#f59e0b' : '#94a3b8');
      const ringMesh = S.ring.getObject3D('mesh'); if (ringMesh) { ringMesh.material.opacity = 0.95; S.ring.object3D.scale.setScalar(1); }
      if (st === 'lock') {
        S.curtain.object3D.visible = true; S.lockLab.object3D.visible = true; setOp(S.curtain, 0.62); setOp(S.lockLab, 1);
      } else if (animate && prev === 'lock') {
        tween(700, k2 => { setOp(S.curtain, 0.62 * (1 - k2)); setOp(S.lockLab, 1 - k2); }, () => { S.curtain.object3D.visible = false; S.lockLab.object3D.visible = false; });
      } else { S.curtain.object3D.visible = false; S.lockLab.object3D.visible = false; }
      if (animate && prev) { const o = S.badge.object3D; tween(650, (e, k2) => o.scale.setScalar(k2 < 0.5 ? 0.6 + 1.3 * k2 : 1.25 - 0.5 * (k2 - 0.5))); }
    });
    if (mysteryLabel && state.done[1] && !mysteryLabel.__solved) { mysteryLabel.__solved = true; setLabel(mysteryLabel, 'نسيج نباتي\n(خلايا متشابهة)'); }
    if (mysteryLabel && !state.done[1] && mysteryLabel.__solved) { mysteryLabel.__solved = false; setLabel(mysteryLabel, '( ؟ )\nخلايا متشابهة'); }
    refreshGaze();
  }
  App.pulse = function (t) {
    const c = current(); if (c > 3 || !stations[c]) return;
    const S = stations[c], m = S.ring.getObject3D('mesh'); if (!m || S.state !== 'cur') return;
    const v = 0.5 + 0.5 * Math.sin(t / 420);
    m.material.opacity = 0.55 + 0.45 * v; S.ring.object3D.scale.setScalar(1 + 0.025 * v);
  };

  /* ---------- الواجهة العلوية والسفلية ---------- */
  const ICON = {
    lock: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="#fff" stroke-width="2"/><rect x="3.5" y="7" width="9" height="7" rx="1.6" fill="#fff"/></svg>',
    done: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    left: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4l-6 6 6 6" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    right: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4l6 6-6 6" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  function buildChips() {
    const nav = $('#chips'); nav.innerHTML = '';
    ST.forEach((s, k) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sbtn'; b.dataset.k = k;
      b.onclick = () => chipTap(k);
      nav.appendChild(b);
    });
  }
  function updateHUD() {
    const c = current(), n = doneCount();
    $('#cnt').textContent = n + ' من 4';
    document.querySelectorAll('#dots i').forEach((d, k) => d.classList.toggle('on', k < n));
    document.querySelectorAll('#chips .sbtn').forEach((b, k) => {
      const st = state.done[k] ? 'done' : k === c ? 'cur' : 'lock';
      b.className = 'sbtn ' + st;
      b.innerHTML = `<span class="n">${st === 'done' ? ICON.done : st === 'lock' ? ICON.lock : k + 1}</span><span>${ST[k].short}</span>`;
      b.setAttribute('aria-label', `المحطة ${k + 1}: ${ST[k].title} (${st === 'done' ? 'منجزة' : st === 'cur' ? 'مفتوحة الآن' : 'مغلقة'})`);
    });
    $('#finalBtn').hidden = !(c === 4 && !ui.overlay);
    $('#hud').classList.toggle('busy', !!ui.overlay);
  }
  function setTip(t) { if (ui.tip !== t) { ui.tip = t; $('#tip').textContent = t; } }
  App.track = function () {
    if (!ui.started || !cam) return;
    const c = current(), edge = $('#edge');
    if (ui.overlay) { edge.hidden = true; return; }
    if (c > 3) { edge.hidden = true; setTip('أنهيت المحطات الأربع. اضغط (لخّص رحلتك)، ثم انتقل إلى التقييم.'); return; }
    const d = wrapAng(ST[c].angle * DEG - camYaw()) / DEG, ad = Math.abs(d), half = hfov() / 2;
    if (ad < 22) setTip(`أنت أمام المحطة ${c + 1}. لاحظ النماذج جيدًا، ثم اضغط على المحطة أو ثبّت الدائرة عليها ثانيتين.`);
    else setTip(`استدر نحو المحطة ${c + 1} المضيئة. اتبع السهم البرتقالي.`);
    if (ad > Math.max(24, half - 10)) {
      const side = d > 0 ? 'l' : 'r';
      if (edge.hidden || edge.dataset.side !== side || edge.dataset.k !== String(c)) {
        edge.dataset.side = side; edge.dataset.k = c;
        edge.className = 'edge ' + side;
        edge.innerHTML = side === 'l' ? `${ICON.left}<span>المحطة ${c + 1}</span>` : `<span>المحطة ${c + 1}</span>${ICON.right}`;
        edge.setAttribute('aria-label', `استدر إلى المحطة ${c + 1}`);
      }
      edge.hidden = false;
    } else edge.hidden = true;
  };
  function chipTap(k) {
    if (ui.overlay) return;
    const c = current();
    turnTo(k, 0, () => {
      if (k <= c) openStation(k);
      else toast(`المحطة ${k + 1} مغلقة الآن. أكمل المحطة ${c + 1} أولًا.`);
    });
  }

  /* ---------- لمس المحطة في المشهد ---------- */
  function onHit(evt) {
    const i = +evt.currentTarget.dataset.i;
    const fromGaze = evt.detail && evt.detail.cursorEl === gaze;
    if (!ui.started || ui.overlay) return;
    if (fromGaze && (!ui.gazeArmed || !ui.fuseActive)) return;
    if (!fromGaze && drag.moved > 12) return; // كان سحبًا للنظر حولك، لا ضغطًا
    const now = performance.now(); if (now - ui.lastHit < 600) return; ui.lastHit = now;
    fuseReset();
    if (scene.is('vr-mode')) scene.exitVR();
    const c = current();
    if (i > c) { toast(`هذه المحطة مغلقة. أكمل المحطة ${c + 1} أولًا.`); return; }
    openStation(i);
  }

  /* ================= 6) لوحات الأسئلة ================= */
  function orderWidget(box, s) {
    const n = s.items.length; let slots = Array(n).fill(null); const fixed = Array(n).fill(false); let locked = false;
    let pool = shuffle(s.items); if (pool.join('|') === s.items.join('|')) pool.reverse();
    box.innerHTML = `<div class="pool" aria-label="البطاقات"></div><div class="mut small">${s.poolNote}</div><ol class="slots" aria-label="ترتيبك"></ol>`;
    const OL = box.querySelector('.slots'), P = box.querySelector('.pool');
    function draw() {
      OL.innerHTML = '';
      slots.forEach((t, k) => {
        const li = document.createElement('li');
        li.className = 'slot' + (t ? ' filled' : '') + (fixed[k] ? ' right fixed' : '');
        li.innerHTML = `<span>${t || ''}</span>` + (k === 0 ? `<span class="cap">${s.ends[0]}</span>` : k === n - 1 ? `<span class="cap">${s.ends[1]}</span>` : '');
        if (t && !fixed[k]) { li.setAttribute('role', 'button'); li.tabIndex = 0; li.setAttribute('aria-label', 'أعد البطاقة: ' + t); }
        const back = () => { if (!t || fixed[k] || locked) return; slots[k] = null; pool.push(t); draw(); };
        li.onclick = back; li.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); back(); } };
        OL.appendChild(li);
      });
      P.innerHTML = '';
      pool.forEach(t => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = t;
        b.onclick = () => { if (locked) return; const k = slots.indexOf(null); if (k < 0) return; slots[k] = t; pool = pool.filter(x => x !== t); draw(); };
        P.appendChild(b);
      });
    }
    draw();
    return {
      ready: () => slots.every(Boolean),
      check() { let ok = true; [...OL.children].forEach((li, k) => { const r = slots[k] === s.items[k]; li.classList.add(r ? 'right' : 'wrong'); if (!r) ok = false; }); return ok; },
      retry() { slots = slots.map((t, k) => { if (t === s.items[k]) { fixed[k] = true; return t; } if (t) pool.push(t); return null; }); draw(); },
      lock() { locked = true; P.remove(); box.querySelector('.small').remove(); }
    };
  }
  function mcqWidget(box, s) {
    let picked = null, locked = false;
    box.innerHTML = '<div class="opts" role="group"></div>'; const O = box.firstChild;
    shuffle(s.options.map((t, k) => k)).forEach(k => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.textContent = s.options[k]; b.dataset.k = k;
      b.onclick = () => { if (locked || b.disabled) return; O.querySelectorAll('.opt').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); picked = k; };
      O.appendChild(b);
    });
    return {
      ready: () => picked !== null,
      check() { const b = O.querySelector(`[data-k="${picked}"]`), ok = picked === s.answer; b.classList.remove('sel'); b.classList.add(ok ? 'right' : 'wrong'); if (!ok) b.disabled = true; picked = ok ? picked : null; return ok; },
      retry() {},
      lock() { locked = true; O.querySelectorAll('.opt').forEach(x => { x.disabled = true; }); }
    };
  }
  function sortWidget(box, s) {
    const items = shuffle(s.items), val = {}; let locked = false;
    box.innerHTML = '<div class="sort"></div>'; const S = box.firstChild;
    items.forEach(([name, a]) => {
      const row = document.createElement('div'); row.className = 'srow'; row.dataset.name = name; row.dataset.a = a;
      row.innerHTML = `<span class="nm">${name}</span><span class="seg" role="group" aria-label="${name}">${s.bins.map((b, k) => `<button type="button" data-k="${k}" aria-pressed="false">${b}</button>`).join('')}</span>`;
      row.querySelectorAll('button').forEach(btn => {
        btn.onclick = () => {
          if (locked) return; val[name] = +btn.dataset.k; row.classList.remove('right', 'wrong');
          row.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === btn); x.setAttribute('aria-pressed', String(x === btn)); });
        };
      });
      S.appendChild(row);
    });
    return {
      ready: () => items.every(([nm]) => val[nm] != null),
      check() { let ok = true; S.querySelectorAll('.srow').forEach(r => { const g = val[r.dataset.name] === +r.dataset.a; r.classList.toggle('right', g); r.classList.toggle('wrong', !g); if (!g) ok = false; }); return ok; },
      retry() {},
      lock() { locked = true; S.querySelectorAll('button').forEach(b => { b.disabled = true; }); }
    };
  }

  function showSheet(html) {
    sheet.innerHTML = html; sheet.hidden = false; sheet.classList.remove('min'); sheet.scrollTop = 0;
    $('#resume').hidden = true; updateHUD();
    const x = $('#shX'); if (x) { x.onclick = closeSheet; setTimeout(() => x.focus({ preventScroll: true }), 50); }
  }
  function peek() { sheet.classList.add('min'); $('#resume').hidden = false; }
  function scrollSheetEnd() { requestAnimationFrame(() => sheet.scrollTo({ top: sheet.scrollHeight, behavior: 'smooth' })); }

  function openStation(i) {
    const s = ST[i]; ui.overlay = 'station'; fuseReset();
    if (window.innerWidth >= 760) turnTo(i, -14); // أبقِ المحطة ظاهرة بجانب اللوحة
    showSheet(`
      <div class="sh-head"><span class="stn">المحطة ${i + 1} من 4</span><h2 id="shTitle">${s.title}</h2><button class="x" id="shX" type="button" aria-label="إغلاق والعودة إلى المشهد">×</button></div>
      <div class="observe"><b>لاحظ:</b> ${s.observe}</div>
      ${s.terms ? `<div class="terms">${s.terms}</div>` : ''}
      <div class="qtitle"><span class="qk">سؤال الاستقصاء</span>${s.q}</div>
      <div id="wdg"></div>
      <div class="fbx" id="fb" aria-live="polite"></div>
      <div class="acts" id="acts"></div>`);
    const box = $('#wdg'), fb = $('#fb'), acts = $('#acts');
    const W = (s.type === 'order' ? orderWidget : s.type === 'mcq' ? mcqWidget : sortWidget)(box, s);
    let tries = 0;
    function base() {
      acts.innerHTML = '<button class="btn" id="chk" type="button">تحقّق</button><button class="btn alt onlym" id="peek" type="button">انظر إلى المحطة</button>';
      $('#chk').onclick = check; $('#peek').onclick = peek;
    }
    function check() {
      if (!W.ready()) { fb.innerHTML = `<div class="fb bad">${s.type === 'order' ? 'رتّب البطاقات كلها أولًا.' : s.type === 'sort' ? 'صنّف البطاقات كلها أولًا.' : 'اختر إجابة أولًا.'}</div>`; return; }
      tries++; state.tries[i]++; save();
      if (W.check()) success(); else fail();
    }
    function fail() {
      fb.innerHTML = `<div class="fb bad"><b>ليس بعد.</b> ${tries >= 2 && s.hint2 ? s.hint2 : s.hint}</div>`;
      if (s.type === 'order') {
        acts.innerHTML = '<button class="btn amber" id="again" type="button">حاول مرة أخرى</button>';
        $('#again').onclick = () => { W.retry(); base(); };
      } else base();
      scrollSheetEnd();
    }
    function success() {
      W.lock();
      const first = !state.done[i];
      if (first) { state.done[i] = true; save(); ui.pending = i; }
      fb.innerHTML = `<div class="fb ok"><b>أحسنت!</b> ${s.right}</div>
        <div class="think"><b>فكّر: ماذا يحدث لو...؟</b><br>${s.think.q} <button class="lnk" id="rev" type="button">اكشف الإجابة</button><p id="tha" hidden>${s.think.a}</p></div>`;
      $('#rev').onclick = () => { $('#tha').hidden = false; $('#rev').remove(); };
      const label = !first ? 'عُد إلى المشهد' : i === 3 ? 'أنهيت المحطات: لخّص رحلتك' : `افتح المحطة ${i + 2}`;
      acts.innerHTML = `<button class="btn" id="cont" type="button">${label}</button>`;
      $('#cont').onclick = closeSheet;
      updateHUD(); scrollSheetEnd();
    }
    base();
  }

  function openFinal() {
    ui.overlay = 'final'; fuseReset();
    let k = 0;
    const sent = SUMMARY.map(p => typeof p === 'string' ? p : `<select data-a="${p.a}" aria-label="الفراغ ${++k}"><option value="">اختر</option>${shuffle(p.opts).map(o => `<option>${o}</option>`).join('')}</select>`).join('');
    showSheet(`
      <div class="sh-head"><span class="stn">نهاية الرحلة</span><h2 id="shTitle">لخّص ما وصلت إليه</h2><button class="x" id="shX" type="button" aria-label="إغلاق والعودة إلى المشهد">×</button></div>
      <div class="medal"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M22 4h8l4 18h-8zM42 4h-8l-4 18h8z" fill="#d97706"/><circle cx="32" cy="40" r="20" fill="#2f855a"/><circle cx="32" cy="40" r="14" fill="none" stroke="#c6f6d5" stroke-width="3"/><path d="M25 40l5 5 9-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <p style="margin:0">أنهيت المحطات الأربع. اكتب الآن خلاصة رحلتك في جملة واحدة: اختر الكلمة المناسبة لكل فراغ.</p></div>
      <p class="sent">${sent}</p>
      <div class="fbx" id="fb" aria-live="polite"></div>
      <div class="acts" id="acts"><button class="btn" id="chk" type="button">تحقّق من جملتي</button></div>`);
    const fb = $('#fb'), acts = $('#acts'), sels = [...sheet.querySelectorAll('.sent select')];
    let tries = 0;
    sels.forEach(s => { s.onchange = () => s.classList.remove('right', 'wrong'); });
    const goQuiz = () => {
      acts.innerHTML = '<a class="btn" href="quiz.html">انتقل إلى التقييم القصير</a><button class="btn alt" id="back3d" type="button">عُد إلى المشهد</button>';
      $('#back3d').onclick = closeSheet;
    };
    $('#chk').onclick = function check() {
      if (sels.some(s => !s.value)) { fb.innerHTML = '<div class="fb bad">اختر كلمة لكل فراغ أولًا.</div>'; return; }
      tries++;
      let ok = true;
      sels.forEach(s => { const g = s.value === s.dataset.a; s.classList.toggle('right', g); s.classList.toggle('wrong', !g); if (!g) ok = false; });
      if (ok) {
        state.sum = true; save();
        fb.innerHTML = '<div class="fb ok"><b>جملة صحيحة ومكتملة!</b> هذه خلاصة رحلتك كلها: من الخلية إلى المخلوق الحي، ومن ضوء الشمس إلى غذاء النبات والحيوان.</div>';
        goQuiz();
      } else if (tries >= 2) {
        const right = SUMMARY.map(p => typeof p === 'string' ? p : `<b>${p.a}</b>`).join('');
        fb.innerHTML = `<div class="fb bad">قارن جملتك بالجملة الصحيحة، واقرأها مرة بصوت منخفض:<br>${right}</div>`;
        goQuiz();
      } else {
        fb.innerHTML = '<div class="fb bad"><b>اقتربت!</b> صحّح الكلمات الملوّنة بالأحمر. تذكّر ما رأيته في المحطات.</div>';
      }
      scrollSheetEnd();
    };
  }

  function closeSheet() {
    sheet.hidden = true; sheet.classList.remove('min'); $('#resume').hidden = true;
    ui.overlay = null; ui.gazeArmed = !ui.gazeOn; fuseReset();
    const p = ui.pending; ui.pending = null;
    updateHUD();
    if (p != null) {
      paint(true);
      const n = current();
      if (n < 4) setTimeout(() => { autoTurn(n); toast(`فُتحت المحطة ${n + 1}: ${ST[n].title}`); }, 900);
      else { toast('أحسنت! أنهيت المحطات الأربع.'); setTimeout(() => { if (!ui.overlay) openFinal(); }, 1500); }
    }
  }

  /* ================= 7) التشغيل ================= */
  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.race([
      Promise.all([document.fonts.load('800 40px Tajawal'), document.fonts.load('700 40px Tajawal')]),
      new Promise(r => setTimeout(r, 3500))
    ]).catch(() => {});
  }
  function askOrientation() {
    // iOS يطلب إذنًا لمستشعر الحركة بعد ضغطة من المستخدم
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().then(r => {
        if (r === 'granted') { const c = scene.components['device-orientation-permission-ui']; if (c) c.permissionGranted = true; scene.emit('deviceorientationpermissiongranted'); }
      }).catch(() => {});
    }
  }
  /* ---------- رابط مباشر إلى محطة (./#station=2) ----------
     تستعمله صفحة التقييم: من أخطأ في سؤال يعود إلى المحطة المرتبطة به.
     تُفتح المحطة إن كانت منجزة أو مفتوحة الآن، وإلا يبقى ترتيب الرحلة كما هو. */
  let deep = -1;
  function readDeep() { const m = /^#station=([1-4])$/.exec(location.hash || ''); return m ? +m[1] - 1 : -1; }
  function clearDeep() { deep = -1; $('#deepMsg').hidden = true; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* لا بأس */ } }
  function showDeep() {
    const msg = $('#deepMsg'), go = $('#go');
    if (!go.dataset.base) go.dataset.base = go.textContent;
    if (deep < 0) { msg.hidden = true; go.textContent = go.dataset.base; return; }
    const open = deep <= current(), name = `المحطة ${deep + 1}: ${ST[deep].title}`;
    msg.innerHTML = `<b>${name}</b><br>` + (open
      ? 'جئت من التقييم لتراجع هذه المحطة. لاحظ نماذجها جيدًا، ثم أجب عن سؤالها مرة أخرى.'
      : 'تريد أن تراجع هذه المحطة، لكنها مغلقة الآن. أكمل المحطات التي قبلها بالترتيب حتى تصل إليها.');
    msg.hidden = false;
    go.textContent = open ? `افتح المحطة ${deep + 1}` : go.dataset.base;
    requestAnimationFrame(() => { try { go.scrollIntoView({ block: 'nearest' }); } catch (e) { /* لا بأس */ } }); // الرسالة والزر ظاهران على الجوال
  }
  function reviewStation(i) {
    ui.gazeArmed = false; fuseReset(); clearTimeout(ui.armT);
    turnTo(i, 0, () => {
      toast(`المحطة ${i + 1}: لاحظ النماذج، ثم أجب عن سؤالها مرة أخرى.`);
      setTimeout(() => { if (!ui.overlay) openStation(i); }, 1500);
    });
  }
  function start() {
    askOrientation();
    $('#intro').hidden = true; $('#hud').hidden = false;
    ui.started = true; ui.overlay = null; ui.gazeArmed = true;
    updateHUD(); App.track();
    const c = current(), d = deep;
    if (d >= 0) clearDeep();
    if (d >= 0 && d <= c) { reviewStation(d); return; }
    if (d >= 0) setTimeout(() => toast(`المحطة ${d + 1} مغلقة الآن. أكمل المحطة ${c + 1} أولًا.`, 3600), 600);
    if (c < 4) autoTurn(c); else setTimeout(openFinal, 400);
  }
  function setupIntro() {
    const go = $('#go'), rs = $('#restart'), n = doneCount();
    go.disabled = false; $('#loadMsg').hidden = true;
    if (n > 0 && n < 4) { go.textContent = `تابع رحلتك (${n} من 4)`; rs.hidden = false; }
    else if (n === 4) { go.textContent = 'راجع رحلتك'; rs.hidden = false; }
    deep = readDeep(); showDeep();
    window.addEventListener('hashchange', () => {
      const d = readDeep(); if (d < 0) return;
      if (!ui.started) { deep = d; showDeep(); return; }
      if (ui.overlay) return;
      clearDeep();
      if (d <= current()) reviewStation(d); else toast(`المحطة ${d + 1} مغلقة الآن. أكمل المحطة ${current() + 1} أولًا.`, 3600);
    });
    go.onclick = start;
    rs.onclick = () => { state = fresh(); save(); stations.forEach(S => { S.state = null; }); paint(false); start(); };
  }
  function build() {
    const world = $('#world');
    buildEnv(world);
    [buildStation1, buildStation2, buildStation3, buildStation4].forEach((fn, i) => fn(stationBase(world, i)));
    stations.forEach(S => S.hit.addEventListener('click', onHit));
    buildChips();
    fitFov(); window.addEventListener('resize', fitFov);
    requestAnimationFrame(() => requestAnimationFrame(() => { paint(false); updateHUD(); setupIntro(); App.ready = true; }));
  }

  document.addEventListener('DOMContentLoaded', () => {
    scene = $('#scene'); cam = $('#cam'); gaze = $('#gaze'); sheet = $('#sheet');
    $('#go').disabled = true;
    const stage = $('#stage');
    stage.addEventListener('pointerdown', e => { drag.x = e.clientX; drag.y = e.clientY; drag.moved = 0; }, true);
    stage.addEventListener('pointermove', e => { drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.x, e.clientY - drag.y)); }, true);
    gaze.addEventListener('mouseenter', () => { ui.gazeOn = true; });
    gaze.addEventListener('fusing', () => { if (ui.started && !ui.overlay && ui.gazeArmed) fuseStart(); });
    gaze.addEventListener('mouseleave', () => { ui.gazeOn = false; ui.gazeArmed = true; fuseReset(); });
    $('#edge').onclick = () => { const c = current(); if (c < 4) autoTurn(c); };
    $('#help').onclick = () => { if (ui.overlay) return; ui.overlay = 'intro'; $('#go').textContent = 'عُد إلى الرحلة'; $('#restart').hidden = doneCount() === 0; $('#intro').hidden = false; updateHUD(); };
    $('#finalBtn').onclick = () => { if (!ui.overlay) openFinal(); };
    $('#resume').onclick = () => { sheet.classList.remove('min'); $('#resume').hidden = true; };
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && (ui.overlay === 'station' || ui.overlay === 'final')) closeSheet(); });
    scene.addEventListener('exit-vr', () => { if (ui.started) App.track(); });
    const go = () => fontsReady().then(build);
    if (scene.hasLoaded) go(); else scene.addEventListener('loaded', go);
    setTimeout(() => { if (!App.ready) $('#loadMsg').textContent = 'يستغرق تجهيز المشهد وقتًا أطول من المعتاد. تأكد من الاتصال بالإنترنت، ثم أعد تحميل الصفحة.'; }, 15000);
  });

  window.Journey360 = { App, ST, state: () => state, current, turnTo: (i, o) => turnTo(i, o), open: i => openStation(i), close: () => closeSheet() };
})();
