/* CellHub: مسرح «هوب» واحد يجمع خلايا قسم واحد من الدرس.
   يُستكشف على الشاشة، ثم يوضع كله على المكتب بالواقع المعزز، وتبقى أرقامه وأسماؤه قابلة للضغط.
   - أندرويد (Chrome): WebXR immersive-ar مع hit-test و dom-overlay.
   - آيفون وآيباد (Safari): محرك 8th Wall المفتوح لتتبع المكان (SLAM)، ثم Apple Quick Look احتياطًا.
   يعمل مع three.js r128 (واجهة الهدف) ومع three.js r158 المدمج في A-Frame 1.5 (المتحف).
   الواقع المعزز على الآيفون: 8th Wall Engine © Niantic Spatial (رخصة استخدام محدودة، انظر LIC_URL). */
(function () {
  'use strict';
  var XR8_URL = 'https://cdn.jsdelivr.net/npm/@8thwall/engine-binary@1/dist/xr.js';
  var XRX_URL = 'https://cdn.jsdelivr.net/npm/@8thwall/xrextras@1/dist/xrextras.js';
  var LIC_URL = 'https://github.com/8thwall/engine/blob/main/LICENSE';
  var IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var QL = (function () { var a = document.createElement('a'); return !!(a.relList && a.relList.supports && a.relList.supports('ar')); })();
  var SV = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var IC = {
    move: SV('<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>'),
    big: SV('<path d="M12 5v14M5 12h14"/>'),
    small: SV('<path d="M5 12h14"/>'),
    exit: SV('<path d="M6 6l12 12M18 6 6 18"/>')
  };
  var DEF = {
    find: 'وجّه الكاميرا إلى سطح المكتب، وحرّك الجهاز ببطء حتى تظهر الدائرة، ثم اضغط على الشاشة.',
    placed: 'ثبّتّ النموذج على مكتبك. دُر حوله واقترب منه، واضغط على الأرقام والأسماء. اسحب بإصبع واحد لتدويره، وباعد بين إصبعيك لتكبيره.',
    move: 'وجّه الكاميرا إلى المكان الجديد حتى تظهر الدائرة، ثم اضغط على الشاشة.',
    loading: 'يجري تشغيل الواقع المعزز... اسمح باستخدام الكاميرا والحركة.',
    fail: 'تعذّر تشغيل الواقع المعزز على هذا الجهاز، فاستكشف النموذج هنا على الشاشة.',
    ql: 'تعذّر تتبّع المكان على هذا الجهاز، فسأفتح عارض أبل. وجّه الكاميرا إلى المكتب حتى يثبت النموذج عليه.',
    title: 'الواقع المعزز', moveBtn: 'انقل', bigBtn: 'كبّر', smallBtn: 'صغّر', exitBtn: 'خروج',
    lic: 'الواقع المعزز: 8th Wall Engine © Niantic Spatial'
  };

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function loadScript(src) {
    return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  }
  var xr8P = null;
  function ar8Engine() {
    if (window.XR8 && window.XRExtras) return Promise.resolve();
    if (!xr8P) {
      xr8P = new Promise(function (ok, no) {
        if (window.XR8) { ok(); return; }
        var s = document.createElement('script'); s.src = XR8_URL; s.async = true; s.crossOrigin = 'anonymous';
        s.setAttribute('data-preload-chunks', 'slam');
        window.addEventListener('xrloaded', function () { ok(); }, { once: true });
        s.onerror = function () { no(new Error('xr8')); };
        document.head.appendChild(s);
        setTimeout(function () { if (!window.XR8) no(new Error('timeout')); }, 45000);
      }).then(function () { return window.XRExtras ? 0 : loadScript(XRX_URL); });
      xr8P.catch(function () { xr8P = null; });
    }
    return xr8P;
  }
  // أي عنصر واجهة داخل طبقة WebXR لا يُحسب ضغطة على المشهد
  function guard(e) { e.addEventListener('beforexrselect', function (ev) { ev.preventDefault(); }); }

  function create(o) {
    var T = o.THREE, box = o.container, items = o.items, on = o.on || {};
    var STR = {}; Object.keys(DEF).forEach(function (k) { STR[k] = DEF[k]; }); Object.keys(o.strings || {}).forEach(function (k) { STR[k] = o.strings[k]; });
    var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    var api = { items: items };
    var rad = function (d) { return d * Math.PI / 180; };
    var fire = function (n) { var f = on[n]; if (f) f.apply(null, Array.prototype.slice.call(arguments, 1)); };

    /* ---------- الرسم ---------- */
    function look(r) {
      if ('outputColorSpace' in r) r.outputColorSpace = T.SRGBColorSpace; else r.outputEncoding = T.sRGBEncoding;
      if ('useLegacyLights' in r) r.useLegacyLights = true;   // r158: الإضاءة نفسها التي يستعملها A-Frame في المتحف
      r.toneMapping = o.pbr ? T.ACESFilmicToneMapping : T.NoToneMapping;
      r.toneMappingExposure = o.exposure || 1;
    }
    function makeLights() {
      var g = new T.Group();
      if (o.lights) o.lights(g);
      else {
        g.add(new T.HemisphereLight(0xffffff, 0xcfd8d3, 0.45));
        var d = new T.DirectionalLight(0xffffff, 0.75); d.position.set(0.6, 1.4, 1.0); g.add(d);
      }
      return g;
    }
    // بيئة إضاءة محايدة (غرفة رمادية وألواح مضيئة) لمواد PBR، تُبنى لكل جهاز رسم على حدة
    function makeEnv(r) {
      var pm = new T.PMREMGenerator(r), sc = new T.Scene();
      sc.add(new T.Mesh(new T.BoxGeometry(10, 7, 10), new T.MeshBasicMaterial({ color: 0x8a918d, side: T.BackSide })));
      [[0, 3.4, 0, 6, 0.1, 6, 3.2], [-4.9, 1.4, 0, 0.1, 2.6, 5, 1.8], [4.9, 1.8, 1, 0.1, 2, 3, 1.4], [0, 1.4, 4.9, 4, 2, 0.1, 1.1]].forEach(function (b) {
        var m = new T.MeshBasicMaterial({ color: 0xffffff }); m.color.setScalar(b[6]);
        var p = new T.Mesh(new T.BoxGeometry(b[3], b[4], b[5]), m); p.position.set(b[0], b[1], b[2]); sc.add(p);
      });
      var t = pm.fromScene(sc, 0.04).texture; pm.dispose(); return t;
    }
    var cv = el('canvas', 'hub-cv'); cv.tabIndex = 0; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', o.alt || '');
    box.insertBefore(cv, box.firstChild);
    var renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    look(renderer); renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setClearColor(0x000000, 0);
    var scene = new T.Scene(), camera = new T.PerspectiveCamera(o.fov || 30, 1, 0.01, 60);
    scene.add(makeLights());
    if (o.pbr) scene.environment = makeEnv(renderer);

    /* ---------- المسرح: كل العناصر في مجموعة واحدة قاعدتها على السطح ---------- */
    var stage = new T.Group(); stage.name = o.name || 'CellHub'; scene.add(stage);
    var content = new T.Group(); stage.add(content);
    if (o.base) content.add(o.base);
    var bb = new T.Box3();
    function shadowTex() {
      var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d');
      var gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,0.38)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c);
    }
    var shTex = o.shadows === false ? null : shadowTex();
    items.forEach(function (it) {
      it.holder = new T.Group(); it.holder.add(it.object); content.add(it.holder);
      it.object.updateMatrixWorld(true); bb.setFromObject(it.object);
      var c = bb.getCenter(new T.Vector3());
      it.object.position.x -= c.x; it.object.position.z -= c.z; it.object.position.y -= bb.min.y;   // قاعدته على السطح
      it.size = bb.getSize(new T.Vector3()); it.height = it.size.y + (it.lift || 0);
      it.object.position.y += it.lift || 0;
    });
    if (o.layout === 'ring') {
      items.forEach(function (it, i) {
        var a = (o.ringStart || 0) + i * Math.PI * 2 / items.length;
        it.holder.position.set(o.ringRadius * Math.sin(a), o.ringY || 0, o.ringRadius * Math.cos(a));
        it.holder.rotation.y = a + (o.ringFace || 0);
      });
    } else {   // صف واحد: العنصر الأول على اليمين كما في القراءة العربية
      var gap = o.gap == null ? 0.05 : o.gap, total = -gap;
      items.forEach(function (it) { total += it.size.x + gap; });
      var x = total / 2;
      items.forEach(function (it) { it.holder.position.set(x - it.size.x / 2, 0, 0); x -= it.size.x + gap; });
    }
    stage.updateMatrixWorld(true);
    bb.setFromObject(content);
    var cBox = bb.clone(), cCenter = cBox.getCenter(new T.Vector3()), cSize = cBox.getSize(new T.Vector3());
    var cR = Math.max(cSize.x, cSize.z) / 2;
    if (shTex) items.forEach(function (it) {   // ظل ناعم تحت كل عنصر، بعد حساب الحدود كي لا يكبّرها
      var r = Math.max(it.size.x, it.size.z) * 0.62;
      var sh = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, toneMapped: false }));
      sh.name = 'hub-shadow'; sh.rotation.x = -Math.PI / 2; sh.position.y = 0.0015; sh.renderOrder = -1; it.holder.add(sh);
    });
    // حجم الواقع المعزز: نحو 32 سم للمشهد كله، ويستطيع التلميذ تكبيره وتصغيره
    var AR0 = o.arScale || (0.32 / Math.max(cSize.x, cSize.z)), arScale = AR0, AR_MIN = AR0 / 3, AR_MAX = AR0 * 4;

    /* ---------- الطبقة: أرقام الأجزاء وأسماء العناصر فوق المشهد ---------- */
    var layer = el('div', 'hub-layer'); box.appendChild(layer);
    var card = el('div', 'hubcard' + (o.cardClass ? ' ' + o.cardClass : '')); card.setAttribute('role', 'status'); card.setAttribute('aria-live', 'polite');
    box.appendChild(card); guard(card);
    items.forEach(function (it) {
      (it.spots || []).forEach(function (sp) {
        var b = el('button', 'hs' + (sp.dark ? ' dark' : '')); b.type = 'button';
        b.style.setProperty('--c', sp.c); b.setAttribute('aria-label', sp.label || String(sp.n));
        b.innerHTML = '<span class="dot">' + sp.n + '</span>';
        b.addEventListener('click', function (e) { e.stopPropagation(); fire('spot', it.key, sp.key); });
        guard(b); layer.appendChild(b);
        sp.el = b; sp.pv = new T.Vector3().fromArray(sp.p); sp.nv = new T.Vector3().fromArray(sp.nrm || [0, 1, 0]).normalize();
      });
      if (it.title) {
        var pin = el('div', 'hub-pin' + (o.labelPos === 'front' ? ' below' : '')), lb = el('button', 'hub-lbl', (it.badge ? '<span class="n">' + it.badge + '</span>' : '') + '<span class="t">' + it.title + '</span>');
        lb.type = 'button'; lb.style.setProperty('--c', it.color || '#2f855a');
        lb.addEventListener('click', function (e) { e.stopPropagation(); fire('item', it.key); });
        guard(lb); pin.appendChild(lb); layer.appendChild(pin); it.pin = pin; it.lbl = lb;
      }
    });
    var _vm = new T.Matrix4(), _p = new T.Vector3(), _n = new T.Vector3(), _c = new T.Vector3(), _d = new T.Vector3();
    function put(e, p, ok, W, H, ox, oy, pm, sc) {
      p.applyMatrix4(_vm).applyMatrix4(pm);
      var vis = ok && p.z > -1 && p.z < 1 && Math.abs(p.x) < 1.08 && Math.abs(p.y) < 1.08;
      if (vis) e.style.transform = 'translate3d(' + ((p.x + 1) / 2 * W - ox).toFixed(1) + 'px,' + ((1 - p.y) / 2 * H - oy).toFixed(1) + 'px,0)' + (sc && sc < 0.99 ? ' scale(' + sc.toFixed(2) + ')' : '');
      if (vis) { e._sx = (p.x + 1) / 2 * W; e._sy = (1 - p.y) / 2 * H; }
      if (vis !== e._vis) { e._vis = vis; e.classList.toggle('off', !vis); }
    }
    // إذا تقاربت الخلايا على الشاشة تتباعد أسماؤها أفقيًا، ويبقى الخط الصغير مشيرًا إلى كل خلية
    var labs = [], lblTick = 0;
    function spread() {
      if (++lblTick % 45 === 1) labs.forEach(function (L) { L.w = 0; });
      labs.forEach(function (L) { if (!L.w) L.w = L.it.lbl.offsetWidth || 120; L.dx = 0; });
      labs.sort(function (a, b) { return a.x - b.x; });
      for (var pass = 0; pass < 5; pass++) for (var k = 1; k < labs.length; k++) {
        var A = labs[k - 1], B = labs[k];
        if (Math.abs(A.y - B.y) > 30) continue;
        var need = (A.w + B.w) / 2 + 6 - ((B.x + B.dx) - (A.x + A.dx));
        if (need > 0) { A.dx -= need / 2; B.dx += need / 2; }
      }
      labs.forEach(function (L) { var v = Math.round(L.dx); if (v !== L.it._dx) { L.it._dx = v; L.it.lbl.style.setProperty('--dx', v + 'px'); } });
    }
    // حين تصغر الخلية على الشاشة تصغر أرقامها أيضًا كي لا تتزاحم
    var _ctr = new T.Vector3();
    function itemPx(it, pm, H) {   // نصف قطر العنصر على الشاشة بالبكسل
      _ctr.set(0, it.height / 2, 0); it.holder.localToWorld(_ctr); _ctr.applyMatrix4(_vm);
      var depth = -_ctr.z; if (depth <= 0.0001) return 999;
      return Math.max(it.size.x, it.size.z) / 2 * it.holder.matrixWorld.getMaxScaleOnAxis() * pm.elements[5] / depth * H / 2;
    }
    function pinScale(it, pm, H) { return Math.max(0.72, Math.min(1, itemPx(it, pm, H) / 125)); }
    function hideAll() { items.forEach(function (it) { (it.spots || []).concat(it.pin ? [{ el: it.pin }] : []).forEach(function (sp) { if (sp.el._vis !== false) { sp.el._vis = false; sp.el.classList.add('off'); } }); }); }
    function project(cam, W, H) {
      if (!stage.visible) { hideAll(); return; }   // قبل وضع المشهد على المكتب لا تظهر الأرقام
      stage.updateMatrixWorld(true);
      _vm.copy(cam.matrixWorld).invert(); _c.setFromMatrixPosition(cam.matrixWorld);
      var pm = cam.projectionMatrix, vl = [];
      items.forEach(function (it) {
        var sc = it.spots ? pinScale(it, pm, H) : 1;
        (it.spots || []).forEach(function (sp) {
          _p.copy(sp.pv); it.object.localToWorld(_p);
          _n.copy(sp.nv).transformDirection(it.object.matrixWorld);
          _d.copy(_c).sub(_p).normalize();
          put(sp.el, _p, _n.dot(_d) > -0.06, W, H, 15, 39, pm, sc);
        });
        if (it.pin) {
          if (o.labelPos === 'front') _p.set(0, 0, it.size.z / 2); else _p.set(0, it.height + (o.labelGap || 0.02), 0);
          it.holder.localToWorld(_p); put(it.pin, _p, true, W, H, 0, 0, pm);
          if (it.badge) {   // من بعيد يظهر رقم العنصر فقط، ويظهر اسمه كاملًا عند الاقتراب
            var rp = itemPx(it, pm, H), mini = it._mini ? rp < 32 : rp < 26;
            if (mini !== !!it._mini) { it._mini = mini; it.lbl.classList.toggle('mini', mini); if (it._L) it._L.w = 0; }
          }
          if (it.pin._vis) { var L = it._L || (it._L = { it: it, w: 0 }); L.x = it.pin._sx; L.y = it.pin._sy; vl.push(L); }
        }
      });
      if (vl.length !== labs.length) labs.forEach(function (L) { L.w = 0; });
      labs = vl; if (labs.length > 1) spread(); else labs.forEach(function (L) { if (L.it._dx) { L.it._dx = 0; L.it.lbl.style.setProperty('--dx', '0px'); } });
    }

    /* ---------- الكاميرا على الشاشة: تدوير بالسحب، وتكبير بالإصبعين أو العجلة ---------- */
    var orb = { th: rad(o.theta == null ? -18 : o.theta), ph: rad(o.phi == null ? 60 : o.phi), zf: 1, t: cCenter.clone(), r: 1 };
    var goal = { th: orb.th, ph: orb.ph, zf: 1, t: cCenter.clone(), r: 1 };
    var PH_MIN = rad(o.phiMin == null ? 10 : o.phiMin), PH_MAX = rad(o.phiMax == null ? 96 : o.phiMax);
    function sphereOf(key) {
      if (!key) { goal.t.copy(cCenter); goal.r = Math.max(Math.max(cSize.x, cSize.z) / 2 * 1.02, 0.05); return; }
      var it = items.filter(function (x) { return x.key === key; })[0]; if (!it) return;
      stage.updateMatrixWorld(true);
      goal.t.set(0, it.height / 2, 0); it.holder.localToWorld(goal.t);
      goal.r = Math.max(Math.max(it.size.x, it.size.z, it.height) / 2 * (o.focusPad || 1.04), 0.03);
    }
    function fitDist(r) { var vf = rad(camera.fov), hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect); return r / Math.tan(Math.min(vf, hf) / 2) + r * 0.35; }
    sphereOf(null); orb.t.copy(goal.t); orb.r = goal.r;
    // الحركة الهادئة عند الانتظار تُدمج في زاوية الكاميرا قبل أي تحكم، كي لا تقفز الصورة
    var swayNow = 0;
    function fold() { orb.th += swayNow; goal.th += swayNow; swayNow = 0; idleT = 0; }
    api.focus = function (key) { fold(); sphereOf(key); goal.zf = 1; lastUser = performance.now(); };
    api.overview = function () { fold(); sphereOf(null); goal.th = rad(o.theta == null ? -18 : o.theta); goal.ph = rad(o.phi == null ? 60 : o.phi); goal.zf = 1; lastUser = performance.now() - 2000; };

    var W = 1, H = 1;
    function resize() {
      W = box.clientWidth || 1; H = box.clientHeight || 1;
      if (renderer.xr && renderer.xr.isPresenting) return;
      renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    }
    if (window.ResizeObserver) new ResizeObserver(resize).observe(box); else window.addEventListener('resize', resize);
    resize();

    var ptr = {}, drag = null, pinch0 = 0, zf0 = 1, lastUser = 0, idleT = 0;
    var ray = new T.Raycaster(), _inv = new T.Matrix4(), _ndc = new T.Vector3();
    function rayFrom(cam, x, y) {   // يعمل مع كاميرا الشاشة وكاميرات الواقع المعزز معًا
      ray.ray.origin.setFromMatrixPosition(cam.matrixWorld);
      _inv.copy(cam.projectionMatrix).invert();
      _ndc.set(x, y, 0.5).applyMatrix4(_inv).applyMatrix4(cam.matrixWorld);
      ray.ray.direction.copy(_ndc).sub(ray.ray.origin).normalize();
      return ray;
    }
    function itemAt(cam, x, y) {
      var hits = rayFrom(cam, x, y).intersectObjects(items.map(function (it) { return it.holder; }), true);
      for (var i = 0; i < hits.length; i++) {
        if (hits[i].object.material && hits[i].object.material.map === shTex) continue;
        for (var ob = hits[i].object; ob; ob = ob.parent) for (var k = 0; k < items.length; k++) if (items[k].holder === ob) return items[k];
      }
      return null;
    }
    cv.addEventListener('pointerdown', function (e) {
      fold(); ptr[e.pointerId] = { x: e.clientX, y: e.clientY }; lastUser = performance.now();
      var ids = Object.keys(ptr);
      if (ids.length === 2) { var a = ptr[ids[0]], b = ptr[ids[1]]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); zf0 = goal.zf; drag = null; }
      else { drag = { lx: e.clientX, ly: e.clientY, moved: 0, mouse: e.pointerType === 'mouse' }; try { cv.setPointerCapture(e.pointerId); } catch (er) { /* */ } }
    });
    cv.addEventListener('pointermove', function (e) {
      if (!ptr[e.pointerId]) return; ptr[e.pointerId].x = e.clientX; ptr[e.pointerId].y = e.clientY; lastUser = performance.now();
      var ids = Object.keys(ptr);
      if (ids.length === 2 && pinch0 > 0) { var a = ptr[ids[0]], b = ptr[ids[1]]; goal.zf = Math.max(0.42, Math.min(1.8, zf0 * pinch0 / Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)))); return; }
      if (!drag) return;
      var dx = e.clientX - drag.lx, dy = e.clientY - drag.ly; drag.lx = e.clientX; drag.ly = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
      goal.th -= dx * Math.PI * 1.6 / Math.max(320, W);
      if (drag.mouse) goal.ph = Math.max(PH_MIN, Math.min(PH_MAX, goal.ph - dy * Math.PI / Math.max(320, H)));
    });
    function up(e) {
      if (!ptr[e.pointerId]) return; delete ptr[e.pointerId];
      if (Object.keys(ptr).length) return; pinch0 = 0;
      var d = drag; drag = null;
      if (d && d.moved < 7) {
        var r = cv.getBoundingClientRect(), it = itemAt(camera, (e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        if (it) fire('item', it.key); else fire('empty');
      }
    }
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', function (e) { delete ptr[e.pointerId]; drag = null; pinch0 = 0; });
    cv.addEventListener('wheel', function (e) { e.preventDefault(); fold(); goal.zf = Math.max(0.42, Math.min(1.8, goal.zf * Math.exp(e.deltaY * 0.0012))); lastUser = performance.now(); }, { passive: false });
    cv.addEventListener('keydown', function (e) {
      var k = e.key, s = rad(15);
      if (k === 'ArrowLeft') goal.th += s; else if (k === 'ArrowRight') goal.th -= s;
      else if (k === 'ArrowUp') goal.ph = Math.max(PH_MIN, goal.ph - s); else if (k === 'ArrowDown') goal.ph = Math.min(PH_MAX, goal.ph + s);
      else if (k === '+' || k === '=') goal.zf = Math.max(0.42, goal.zf / 1.2); else if (k === '-') goal.zf = Math.min(1.8, goal.zf * 1.2);
      else return;
      e.preventDefault(); fold(); lastUser = performance.now();
    });

    /* ---------- الحركة والرسم ---------- */
    var t0 = performance.now(), last = t0;
    function animate(now) {
      var s = Math.max(0, (now - t0) / 1000);   // وقت إطار الرسم قد يسبق لحظة البناء بقليل
      items.forEach(function (it) { if (it.anim) it.anim(s); });
      if (o.anim) o.anim(s);
    }
    function screenFrame(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      var k = 1 - Math.pow(0.0008, dt);
      orb.th += (goal.th - orb.th) * k; orb.ph += (goal.ph - orb.ph) * k; orb.zf += (goal.zf - orb.zf) * k;
      orb.t.lerp(goal.t, k); orb.r += (goal.r - orb.r) * k;
      var idle = !drag && !pinch0 && !reduce && o.idle !== false && now - lastUser > 2500;
      if (idle) idleT += dt;
      swayNow = o.idle === 'spin' ? idleT * rad(9) : Math.sin(idleT * 0.45) * rad(20);
      var th = orb.th + swayNow, dist = fitDist(orb.r) * orb.zf;
      camera.position.set(orb.t.x + dist * Math.sin(orb.ph) * Math.sin(th), orb.t.y + dist * Math.cos(orb.ph), orb.t.z + dist * Math.sin(orb.ph) * Math.cos(th));
      camera.near = Math.max(0.005, dist / 60); camera.far = dist * 30; camera.updateProjectionMatrix();
      camera.lookAt(orb.t);
      animate(now);
      renderer.render(scene, camera);
      camera.updateMatrixWorld(true);
      project(camera, W, H);
    }
    var raf = 0, visible = true, running = false;
    function loop(now) { raf = requestAnimationFrame(loop); if (visible) screenFrame(now); }
    function startLoop() { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
    function stopLoop() { running = false; cancelAnimationFrame(raf); }
    if (window.IntersectionObserver) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(box);
    startLoop();
    api.renderOnce = function () { screenFrame(performance.now()); };

    /* ---------- البطاقة ---------- */
    api.showCard = function (html, color) {
      card.style.setProperty('--c', color || '#2f855a'); card.innerHTML = html; card.classList.add('on');
      box.classList.add('infoOn');
      var x = card.querySelector('.x'); if (x) x.onclick = function (e) { e.stopPropagation(); api.hideCard(); fire('cardclose'); };
    };
    api.hideCard = function () { card.classList.remove('on'); box.classList.remove('infoOn'); };
    api.card = card;
    api.spot = function (itemKey, spotKey) {
      var it = items.filter(function (x) { return x.key === itemKey; })[0];
      return it && (it.spots || []).filter(function (s) { return s.key === spotKey; })[0];
    };
    api.item = function (key) { return items.filter(function (x) { return x.key === key; })[0]; };
    api.keys = function () { return items.map(function (x) { return x.key; }); };

    /* ---------- واجهة الواقع المعزز (هي جذر dom-overlay في WebXR) ---------- */
    var ui = el('div', 'hubar'); ui.hidden = true; ui.setAttribute('dir', 'rtl');
    ui.innerHTML = '<div class="hubar-top"><span class="hubar-title"></span><span class="hubar-status"></span></div>' +
      '<p class="hubar-hint" role="status" aria-live="polite"></p><div class="hubar-toast" role="status" aria-live="polite"></div>' +
      '<div class="hubar-bar" role="toolbar" aria-label="أدوات الواقع المعزز">' +
      '<button type="button" data-a="move">' + IC.move + '<span>' + STR.moveBtn + '</span></button>' +
      '<button type="button" data-a="small" aria-label="' + STR.smallBtn + '">' + IC.small + '</button>' +
      '<button type="button" data-a="big" aria-label="' + STR.bigBtn + '">' + IC.big + '</button>' +
      '<button type="button" data-a="exit" class="exit">' + IC.exit + '<span>' + STR.exitBtn + '</span></button></div>' +
      '<a class="hubar-lic" href="' + LIC_URL + '" target="_blank" rel="noopener" hidden>' + STR.lic + '</a>';
    document.body.appendChild(ui);
    ui.querySelector('.hubar-title').textContent = o.arTitle || STR.title;
    var hintEl = ui.querySelector('.hubar-hint'), toastEl = ui.querySelector('.hubar-toast'), lic = ui.querySelector('.hubar-lic'), toastT = 0;
    [ui.querySelector('.hubar-bar'), lic, toastEl].forEach(guard);
    function hint(m) { hintEl.textContent = m || ''; hintEl.hidden = !m; }
    api.toast = function (m) {
      if (!mode && !opening) { if (o.toast) o.toast(m); return; }
      toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(toastT);
      toastT = setTimeout(function () { toastEl.classList.remove('on'); }, Math.max(3200, m.length * 70));
    };
    api.status = function (m) { ui.querySelector('.hubar-status').textContent = m || ''; };
    var a8cv = el('canvas', 'hub-a8cv'); document.body.appendChild(a8cv);

    var mode = null, opening = false, placed = false, xrS = null, xrHit = null, homeT = null;
    function openUI() {
      opening = true; ui.hidden = false; ui.appendChild(layer); ui.appendChild(card); layer.classList.add('ar');
      document.documentElement.classList.add('hub-ar-on'); document.body.classList.add('hub-ar-on'); api.hideCard();
    }
    function closeUI() {
      opening = false; mode = null; ui.hidden = true; hint(''); lic.hidden = true; ui.classList.remove('a8'); toastEl.classList.remove('on');
      box.appendChild(layer); box.appendChild(card); layer.classList.remove('ar');
      document.documentElement.classList.remove('hub-ar-on'); document.body.classList.remove('hub-ar-on'); api.hideCard();
    }
    function enterAR() {
      homeT = { p: stage.position.clone(), r: stage.rotation.y, s: stage.scale.x, cr: content.rotation.y };
      stage.visible = false; placed = false; hint(STR.find);
    }
    function leaveAR() {
      if (homeT) { stage.position.copy(homeT.p); stage.rotation.set(0, homeT.r, 0); stage.scale.setScalar(homeT.s); content.rotation.y = homeT.cr; }
      stage.visible = true; placed = false;
    }
    function makeReticle() {
      var g = new T.Group(), m1 = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), m2 = new T.MeshBasicMaterial({ color: new T.Color(o.accent || '#2f855a'), transparent: true, opacity: 0.32, depthWrite: false, toneMapped: false });
      g.add(new T.Mesh(new T.RingGeometry(0.052, 0.064, 48).rotateX(-Math.PI / 2), m1));
      var foot = new T.Mesh(new T.CircleGeometry(1, 48).rotateX(-Math.PI / 2), m2); foot.name = 'foot'; g.add(foot);
      g.userData.foot = foot; g.visible = false; return g;
    }
    function footScale(ret) { ret.userData.foot.scale.setScalar(Math.max(0.03, cR * 1.08 * arScale)); }
    function placeAt(pos, camPos) {
      stage.position.copy(pos); stage.rotation.set(0, Math.atan2(camPos.x - pos.x, camPos.z - pos.z), 0);
      content.rotation.y = 0; stage.visible = true; placed = true; hint('');
      if (reduce) stage.scale.setScalar(arScale);
      else { var s0 = performance.now(); stage.scale.setScalar(arScale * 0.25); (function grow() { var k = Math.min(1, (performance.now() - s0) / 450); var e = 1 - Math.pow(1 - k, 3); stage.scale.setScalar(arScale * (0.25 + 0.75 * e)); if (k < 1 && placed) requestAnimationFrame(grow); })(); }
      api.toast(STR.placed); fire('placed');
    }
    function setScale(s) { arScale = Math.max(AR_MIN, Math.min(AR_MAX, s)); if (placed) stage.scale.setScalar(arScale); }
    ui.querySelector('.hubar-bar').addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a');
      if (a === 'move') { placed = false; stage.visible = false; api.hideCard(); hint(STR.move); }
      else if (a === 'big') setScale(arScale * 1.25);
      else if (a === 'small') setScale(arScale / 1.25);
      else if (a === 'exit') api.exitAR();
    });
    // السحب يدير المشهد، والإصبعان يكبّرانه، والضغطة تضعه أو تختار عنصرًا
    var ap = {}, adrag = null, apinch = 0, as0 = arScale;
    function uiHit(t) { return t.closest && t.closest('button,a,.hubcard,.hubar-bar'); }
    ui.addEventListener('pointerdown', function (e) {
      if (uiHit(e.target)) return; ap[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(ap);
      if (ids.length === 2) { var a = ap[ids[0]], b = ap[ids[1]]; apinch = Math.hypot(a.x - b.x, a.y - b.y); as0 = arScale; adrag = null; }
      else adrag = { lx: e.clientX, moved: 0 };
    });
    ui.addEventListener('pointermove', function (e) {
      if (!ap[e.pointerId]) return; ap[e.pointerId].x = e.clientX; ap[e.pointerId].y = e.clientY;
      var ids = Object.keys(ap);
      if (ids.length === 2 && apinch > 0) { var a = ap[ids[0]], b = ap[ids[1]]; setScale(as0 * Math.hypot(a.x - b.x, a.y - b.y) / apinch); return; }
      if (!adrag || !placed) return;
      var dx = e.clientX - adrag.lx; adrag.lx = e.clientX; adrag.moved += Math.abs(dx);
      if (adrag.moved > 8) content.rotation.y += dx * 0.009;
    });
    function aup(e) {
      if (!ap[e.pointerId]) return; delete ap[e.pointerId];
      if (Object.keys(ap).length) return; apinch = 0;
      var d = adrag; adrag = null; if (!d || d.moved > 8) return;
      if (!placed) { tryPlace(); return; }
      var cam = arCam(); if (!cam) return;
      var it = itemAt(cam, e.clientX / window.innerWidth * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      if (it) fire('item', it.key); else { api.hideCard(); fire('empty'); }
    }
    ui.addEventListener('pointerup', aup);
    ui.addEventListener('pointercancel', function (e) { delete ap[e.pointerId]; adrag = null; apinch = 0; });

    /* ---------- أندرويد: WebXR ---------- */
    var reticle = makeReticle(); reticle.matrixAutoUpdate = false; scene.add(reticle);
    var xrPos = new T.Vector3(), xrCamPos = new T.Vector3();
    function xrCam() { var c = renderer.xr.getCamera(camera); return (c.cameras && c.cameras[0]) || c; }
    function xrFrame(t, frame) {
      if (!frame) return;   // حلقة النافذة في r128 قد تستدعيها بلا إطار WebXR
      if (xrHit && !placed) {
        var hits = frame.getHitTestResults(xrHit);
        if (hits.length) { var pose = hits[0].getPose(renderer.xr.getReferenceSpace()); if (pose) { reticle.visible = true; reticle.matrix.fromArray(pose.transform.matrix); footScale(reticle); } }
        else reticle.visible = false;
      } else reticle.visible = false;
      animate(performance.now());
      renderer.render(scene, camera);
      // لا نستدعي updateMatrixWorld على كاميرا WebXR: مصفوفتها تأتي من وضع الجهاز مباشرة
      project(xrCam(), window.innerWidth, window.innerHeight);
    }
    function startXR() {
      openUI();
      navigator.xr.requestSession('immersive-ar', { requiredFeatures: ['hit-test'], optionalFeatures: ['dom-overlay'], domOverlay: { root: ui } }).then(function (s) {
        xrS = s; mode = 'xr'; stopLoop();
        camera.near = 0.01; camera.far = 40; camera.updateProjectionMatrix();
        renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local');
        renderer.setAnimationLoop(xrFrame);   // قبل بدء الجلسة، كي يوقف three.js حلقة النافذة عند بدئها
        return renderer.xr.setSession(s).then(function () {
          s.requestReferenceSpace('viewer').then(function (vs) { return s.requestHitTestSource({ space: vs }); }).then(function (src) { xrHit = src; }, function () {});
          if (!s.domOverlayState) { var ctl = renderer.xr.getController(0); scene.add(ctl); ctl.addEventListener('select', function () { if (!placed) tryPlace(); }); }
          s.addEventListener('end', onXREnd);
          enterAR(); fire('arstart', 'xr');
        });
      }).catch(function (err) { renderer.setAnimationLoop(null); renderer.xr.enabled = false; if (xrS) { try { xrS.end(); } catch (e) { /* */ } } xrS = null; closeUI(); startLoop(); fire('arfail', 'xr', err); api.toast(STR.fail); });
    }
    function onXREnd() {
      renderer.setAnimationLoop(null); renderer.xr.enabled = false; xrS = null; xrHit = null; reticle.visible = false;
      leaveAR(); closeUI(); resize(); startLoop(); fire('arend');
    }

    /* ---------- آيفون: محرك 8th Wall ---------- */
    var A8 = { scene: null, cam: null, ret: null, ground: null, aim: null, loading: false, token: 0 };
    function mod8() {
      return { name: 'cellhub',
        onStart: function () {
          var x = XR8.Threejs.xrScene(); A8.scene = x.scene; A8.cam = x.camera; look(x.renderer);
          A8.scene.add(makeLights()); if (o.pbr) A8.scene.environment = makeEnv(x.renderer);
          A8.ground = new T.Mesh(new T.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ visible: false })); A8.scene.add(A8.ground);
          A8.ret = makeReticle(); A8.scene.add(A8.ret);
          scene.remove(stage); A8.scene.add(stage); enterAR();
          A8.cam.position.set(0, o.camHeight || 0.6, 0);
          XR8.XrController.updateCameraProjectionMatrix({ origin: A8.cam.position, facing: A8.cam.quaternion });
        },
        onUpdate: function () {
          if (!A8.cam) return;
          animate(performance.now());
          if (!placed) {
            A8.cam.updateMatrixWorld(true);
            var h = rayFrom(A8.cam, 0, -0.1).intersectObject(A8.ground)[0];
            A8.ret.visible = !!h; if (h) { A8.ret.position.copy(h.point); A8.aim = h.point.clone(); footScale(A8.ret); }
          } else A8.ret.visible = false;
          A8.cam.updateMatrixWorld(true);
          project(A8.cam, window.innerWidth, window.innerHeight);
        },
        onCameraStatusChange: function (e) { if (e.status === 'failed') fail8(); }
      };
    }
    function startAR8() {
      if (mode || A8.loading) return; A8.loading = true; var tk = ++A8.token;
      var perm = (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function') ? DeviceMotionEvent.requestPermission().catch(function () {}) : Promise.resolve();
      openUI(); hint(STR.loading);
      perm.then(ar8Engine).then(function () {
        if (tk !== A8.token) return;   // خرج التلميذ قبل أن يكتمل التحميل
        A8.loading = false; mode = '8w'; stopLoop();
        a8cv.style.display = 'block'; lic.hidden = false; ui.classList.add('a8');
        XR8.clearCameraPipelineModules();
        XR8.addCameraPipelineModules([XR8.GlTextureRenderer.pipelineModule(), XR8.Threejs.pipelineModule(), XR8.XrController.pipelineModule(),
          XRExtras.FullWindowCanvas.pipelineModule(), XRExtras.Loading.pipelineModule(), mod8()]);
        XR8.XrController.configure({ disableWorldTracking: false });
        XR8.run({ canvas: a8cv });
        fire('arstart', '8w');
      }).catch(function () { if (tk !== A8.token) return; A8.loading = false; fail8(); });
    }
    function stopAR8() {
      try { XR8.stop(); XR8.clearCameraPipelineModules(); } catch (e) { /* لم يبدأ */ }
      if (A8.scene) A8.scene.remove(stage);
      scene.add(stage); A8.scene = A8.cam = A8.ret = A8.ground = null;
      a8cv.style.display = 'none'; leaveAR(); closeUI(); resize(); startLoop(); fire('arend');
    }
    function fail8() {
      var was = mode === '8w' || opening; if (was) stopAR8();
      fire('arfail', '8w');
      if (QL && o.usdz) { if (o.toast) o.toast(STR.ql); setTimeout(api.openQL, 700); }
      else if (o.toast) o.toast(STR.fail);
    }
    function arCam() { return mode === 'xr' ? xrCam() : mode === '8w' ? A8.cam : null; }
    function tryPlace() {
      if (mode === 'xr' && reticle.visible) { xrPos.setFromMatrixPosition(reticle.matrix); xrCamPos.setFromMatrixPosition(xrCam().matrixWorld); placeAt(xrPos, xrCamPos); }
      else if (mode === '8w' && A8.aim) placeAt(A8.aim, A8.cam.position);
    }
    api.openQL = function () {
      if (!o.usdz) return;
      var a = document.createElement('a'); a.rel = 'ar'; a.href = o.usdz + '#allowsContentScaling=1';
      a.appendChild(document.createElement('img')); a.style.display = 'none'; document.body.appendChild(a); a.click();
      setTimeout(function () { a.remove(); }, 1500);
    };

    /* ---------- الدعم والتشغيل ---------- */
    api.kind = null;
    api.arSupport = (navigator.xr && navigator.xr.isSessionSupported ? navigator.xr.isSessionSupported('immersive-ar').catch(function () { return false; }) : Promise.resolve(false))
      .then(function (ok) { api.kind = ok ? 'webxr' : IOS ? 'ios' : null; return api.kind; });
    api.startAR = function () {
      if (mode || opening) return;
      if (api.kind === 'webxr') startXR();
      else if (api.kind === 'ios') startAR8();
      else if (QL && o.usdz) api.openQL();
      else fire('noar');
    };
    api.exitAR = function () { if (mode === 'xr' && xrS) xrS.end(); else if (mode === '8w' || A8.loading) { A8.loading = false; A8.token++; stopAR8(); } else if (opening) closeUI(); };
    api.mode = function () { return mode; };
    api.debug = function () { return { mode: mode, xrHit: !!xrHit, reticle: reticle.visible, placed: placed, a8aim: !!A8.aim }; };
    api.placed = function () { return placed; };
    api.scale = function () { return arScale; };
    api.renderer = renderer; api.scene = scene; api.camera = camera; api.stage = stage; api.content = content; api.layer = layer; api.ui = ui;
    api.exportRoot = function () {   // نسخة ثابتة للمشهد كله لعارض أبل (USDZ)، بمقياس الواقع المعزز
      var root = new T.Group(); root.name = (o.name || 'CellHub').replace(/\W/g, '');
      var c = content.clone(true); c.rotation.set(0, 0, 0); root.add(c); root.scale.setScalar(AR0); root.updateMatrixWorld(true); return root;
    };
    return api;
  }

  window.CellHub = { create: create, IOS: IOS, QL: QL };
})();
