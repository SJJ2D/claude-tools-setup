/* مشاهد ثلاثية الأبعاد للكتيب (Three.js r128): بيت الإسلام، فريج الإحسان، باب المسجد.
   كل مشهد: يدور بالسحب، ويُرسم فقط وهو ظاهر، ويُوقف عند مغادرة الصفحة. */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function label(text, w, h, bg, fg, size) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    if (bg) { g.fillStyle = bg; const r = 28; g.beginPath(); g.moveTo(r, 0); g.arcTo(w, 0, w, h, r); g.arcTo(w, h, 0, h, r); g.arcTo(0, h, 0, 0, r); g.arcTo(0, 0, w, 0, r); g.fill(); }
    g.fillStyle = fg || '#1d2a44'; g.font = `700 ${size || 64}px "Noto Naskh Arabic", "Baloo Bhaijaan 2", serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
    g.fillText(text, w / 2, h / 2 + 4); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  function heartTex() {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#e2674f'; g.strokeStyle = '#1d2a44'; g.lineWidth = 6; g.beginPath(); g.moveTo(64, 112);
    g.bezierCurveTo(10, 72, 8, 40, 30, 26); g.bezierCurveTo(48, 14, 62, 26, 64, 38); g.bezierCurveTo(66, 26, 80, 14, 98, 26); g.bezierCurveTo(120, 40, 118, 72, 64, 112); g.fill(); g.stroke();
    return new THREE.CanvasTexture(c);
  }
  const M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .75, metalness: 0 }, o || {}));

  function base(el, camPos) {
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(38, 1, .1, 100); cam.position.set(...camPos); cam.lookAt(0, 1.2, 0);
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(2, devicePixelRatio));
    r.outputEncoding = THREE.sRGBEncoding; el.appendChild(r.domElement);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd9c9a3, .85));
    const sun = new THREE.DirectionalLight(0xffffff, .75); sun.position.set(4, 8, 6); scene.add(sun);
    const world = new THREE.Group(); scene.add(world);
    let rotY = -.35, vel = reduce ? 0 : .0025, drag = null, running = false, raf = 0, tweens = [], touched = false;
    const size = () => { const w = el.clientWidth, h = el.clientHeight || 300; r.setSize(w, h, false); r.domElement.style.width = '100%'; r.domElement.style.height = '100%'; cam.aspect = w / h; cam.updateProjectionMatrix(); };
    const ro = new ResizeObserver(size); ro.observe(el); size();
    const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let picks = [], onPick = null, downAt = null;
    el.addEventListener('pointerdown', e => { drag = e.clientX; downAt = [e.clientX, e.clientY]; touched = true; vel = 0; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => { if (drag === null) return; rotY += (e.clientX - drag) * .01; drag = e.clientX; });
    el.addEventListener('pointerup', e => { drag = null; if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6 || !onPick) return;
      const b = el.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(pt, cam);
      const hit = ray.intersectObjects(picks, true)[0]; if (hit) { let o = hit.object; while (o && o.userData.pick === undefined) o = o.parent; if (o) onPick(o.userData.pick); } });
    const tween = (obj, key, to, ms, done) => { const from = key.split('.').reduce((o, k) => o[k], obj); const t0 = performance.now(); const path = key.split('.'); const last = path.pop(); const tgt = path.reduce((o, k) => o[k], obj);
      if (reduce) { tgt[last] = to; done && done(); return; } tweens.push({ t0, ms, from, to, tgt, last, done }); };
    const loop = t => { if (!running) return; raf = requestAnimationFrame(loop);
      if (!touched) rotY += vel; world.rotation.y += (rotY - world.rotation.y) * .15;
      tweens = tweens.filter(w => { const k = Math.min(1, (t - w.t0) / w.ms), e = 1 - Math.pow(1 - k, 3); w.tgt[w.last] = w.from + (w.to - w.from) * e; if (k >= 1) { w.done && w.done(); return false; } return true; });
      r.render(scene, cam); };
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) api.start(); else api.stop(); })); io.observe(el);
    const api = { scene, world, cam, tween, setPicks: (p, f) => { picks = p; onPick = f; },
      start() { if (running) return; running = true; raf = requestAnimationFrame(loop); }, stop() { running = false; cancelAnimationFrame(raf); },
      dispose() { api.stop(); ro.disconnect(); io.disconnect(); r.dispose(); el.innerHTML = ''; } };
    return api;
  }

  /* ---------- بيت الإسلام ---------- */
  const PILLARS = [['الشَّهادَتانِ', 0x7fd3cf], ['الصَّلاةُ', 0x8db9ec], ['الزَّكاةُ', 0xf5cf6d], ['الصَّوْمُ', 0xb9a3dc], ['الحَجُّ', 0xf2a08f]];
  function house(el, opt) {
    const S = base(el, [0, 3.2, 9.6]); const W = S.world;
    const plat = new THREE.Mesh(new THREE.BoxGeometry(7, .4, 2.6), M(0xd8c69a)); plat.position.y = .2; W.add(plat);
    const step = new THREE.Mesh(new THREE.BoxGeometry(7.6, .2, 3.2), M(0xc7b88f)); step.position.y = .05; W.add(step);
    const pillars = [], ghosts = [];
    PILLARS.forEach(([name, col], i) => {
      const g = new THREE.Group(); g.position.set(2.5 - i * 1.25, .4, 0); g.userData.pick = i;
      const p = new THREE.Mesh(new THREE.CylinderGeometry(.36, .42, 2.6, 28), M(col)); p.position.y = 1.3; g.add(p);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(.95, .18, .95), M(0xffffff)); cap.position.y = 2.65; g.add(cap);
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.15, .5), new THREE.MeshBasicMaterial({ map: label(name, 512, 220, '#ffffff', '#1d2a44', 92), transparent: true }));
      plaque.position.set(0, 1.25, .46); g.add(plaque);
      const num = new THREE.Mesh(new THREE.PlaneGeometry(.42, .42), new THREE.MeshBasicMaterial({ map: label('١٢٣٤٥'[i], 128, 128, '#1d2a44', '#ffffff', 84), transparent: true }));
      num.position.set(0, 2.15, .43); g.add(num);
      W.add(g); pillars.push(g);
      const gh = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, 2.6, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0x9aa3b2, wireframe: true, transparent: true, opacity: .35 }));
      gh.position.set(g.position.x, 1.7, 0); gh.visible = false; W.add(gh); ghosts.push(gh);
    });
    const tri = new THREE.Shape(); tri.moveTo(-3.7, 0); tri.lineTo(3.7, 0); tri.lineTo(0, 1.7); tri.lineTo(-3.7, 0);
    const roof = new THREE.Group();
    const rm = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 2.4, bevelEnabled: false }), M(0x0f8b8d)); rm.position.z = -1.2; roof.add(rm);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(7.4, .26, 2.6), M(0xf2b632)); beam.position.y = -.13; roof.add(beam);
    const word = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .9), new THREE.MeshBasicMaterial({ map: label('الإِسْلامُ', 640, 220, null, '#ffffff', 150), transparent: true }));
    word.position.set(0, .62, 1.21); roof.add(word);
    roof.position.y = 3.2; W.add(roof);
    S.setPicks(pillars, i => opt.onPick && opt.onPick(i));
    let built = 5;
    const api = Object.assign({}, S, {
      reset() { built = 0; pillars.forEach((p, i) => { p.scale.y = .02; ghosts[i].visible = true; }); roof.position.y = 6.5; roof.rotation.z = 0; },
      build(i) { S.tween(pillars[i], 'scale.y', 1, 700); ghosts[i].visible = false; built++; if (built === 5) S.tween(roof, 'position.y', 3.2, 900, opt.onRoof); },
      pull(i) { S.tween(pillars[i], 'scale.y', .02, 600); S.tween(roof, 'rotation.z', i < 2 ? -.16 : i > 2 ? .16 : 0, 700); S.tween(roof, 'position.y', 2.9, 700); },
      fix(i) { S.tween(pillars[i], 'scale.y', 1, 600); S.tween(roof, 'rotation.z', 0, 700); S.tween(roof, 'position.y', 3.2, 700); }
    });
    if (opt.mode === 'build') api.reset();
    return api;
  }

  /* ---------- فريج الإحسان ---------- */
  function fareej(el, opt) {
    const S = base(el, [0, 5.5, 10]); const W = S.world;
    const ground = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.4, .3, 48), M(0xe9dcb5)); ground.position.y = -.15; W.add(ground);
    const road = new THREE.Mesh(new THREE.RingGeometry(1.2, 2, 48), M(0xc7b88f)); road.rotation.x = -Math.PI / 2; road.position.y = .02; W.add(road);
    const heart = heartTex(); const homes = [];
    const roofs = [0xf2b632, 0x0f8b8d, 0xe2674f, 0x2f7fd1];
    for (let i = 0; i < 4; i++) {
      const a = i / 4 * Math.PI * 2 + Math.PI / 4, g = new THREE.Group(); g.position.set(Math.sin(a) * 3.3, 0, Math.cos(a) * 3.3); g.rotation.y = a; g.userData.pick = i;
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.3, 1.6), M(0xffffff)); body.position.y = .65; g.add(body);
      const rf = new THREE.Mesh(new THREE.ConeGeometry(1.3, .9, 4), M(roofs[i])); rf.position.y = 1.75; rf.rotation.y = Math.PI / 4; g.add(rf);
      const door = new THREE.Mesh(new THREE.BoxGeometry(.42, .7, .05), M(0xa86b3c)); door.position.set(0, .35, .81); g.add(door);
      const winM = M(0xcfe9f7, { emissive: 0x000000 });
      [-.48, .48].forEach(x => { const w = new THREE.Mesh(new THREE.BoxGeometry(.32, .32, .05), winM); w.position.set(x, .85, .81); g.add(w); });
      const num = new THREE.Mesh(new THREE.PlaneGeometry(.55, .55), new THREE.MeshBasicMaterial({ map: label('١٢٣٤'[i], 128, 128, '#1d2a44', '#fff', 84), transparent: true }));
      num.position.set(0, 1.12, .82); g.add(num);
      const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: heart, transparent: true })); h.scale.set(.01, .01, .01); h.position.y = 2.7; g.add(h);
      W.add(g); homes.push({ g, winM, h });
    }
    [[0, 0], [.9, -.6], [-.8, .7]].forEach(([x, z]) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, .6, 8), M(0xa86b3c)); t.position.set(x, .3, z); W.add(t);
      const l = new THREE.Mesh(new THREE.SphereGeometry(.38, 16, 12), M(0x3a9d5d)); l.position.set(x, .8, z); W.add(l); });
    S.setPicks(homes.map(h => h.g), i => opt.onPick && opt.onPick(i));
    return Object.assign({}, S, { light(i) { const h = homes[i]; h.winM.emissive.setHex(0xffc94a); h.winM.color.setHex(0xfff1b8); S.tween(h.h.scale, 'x', .9, 600); S.tween(h.h.scale, 'y', .9, 600); } });
  }

  /* ---------- المسجد ---------- */
  function mosque(el, opt) {
    const S = base(el, [0, 3, 9]); const W = S.world;
    const yard = new THREE.Mesh(new THREE.BoxGeometry(7, .2, 5), M(0xe9dcb5)); yard.position.y = -.1; W.add(yard);
    const hall = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2, 2.6), M(0xffffff)); hall.position.set(0, 1, -.4); W.add(hall);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .35, 32), M(0xf2b632)); drum.position.set(0, 2.17, -.4); W.add(drum);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M(0x0f8b8d)); dome.position.set(0, 2.33, -.4); W.add(dome);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.08, .45, 12), M(0xf2b632)); tip.position.set(0, 3.55, -.4); W.add(tip);
    const mn = new THREE.Mesh(new THREE.CylinderGeometry(.24, .28, 3.8, 20), M(0xffffff)); mn.position.set(2.3, 1.9, -1.1); W.add(mn);
    const bal = new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, .14, 20), M(0xf2b632)); bal.position.set(2.3, 3.2, -1.1); W.add(bal);
    const mc = new THREE.Mesh(new THREE.ConeGeometry(.3, .7, 20), M(0x0f8b8d)); mc.position.set(2.3, 4.15, -1.1); W.add(mc);
    const arch = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.55, .08), M(0xf2b632)); arch.position.set(0, .78, .92); W.add(arch);
    const hinge = new THREE.Group(); hinge.position.set(.45, 0, .98); W.add(hinge);
    const door = new THREE.Mesh(new THREE.BoxGeometry(.9, 1.35, .08), M(0x8a5a33)); door.position.set(-.45, .68, 0); hinge.add(door);
    [-1.3, 1.3].forEach(x => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .06, 20, 1, false, 0, Math.PI), M(0xcfe9f7)); w.rotation.x = Math.PI / 2; w.rotation.y = Math.PI / 2; w.position.set(x, 1.35, .91); W.add(w);
      const wb = new THREE.Mesh(new THREE.BoxGeometry(.56, .5, .06), M(0xcfe9f7)); wb.position.set(x, 1.1, .91); W.add(wb); });
    const foot = (c) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.22, 20), new THREE.MeshBasicMaterial({ color: c })); m.scale.set(.75, 1.4, 1); m.rotation.x = -Math.PI / 2; m.visible = false; W.add(m); return m; };
    const fr = foot(0x3a9d5d), fl = foot(0xe2674f); fr.position.set(-.25, .02, 1.6); fl.position.set(.25, .02, 1.6);
    return Object.assign({}, S, {
      open() { S.tween(hinge.rotation, 'y', -1.6, 800); }, close() { S.tween(hinge.rotation, 'y', 0, 800); },
      foot(side) { fr.visible = side === 'R'; fl.visible = side === 'L'; }
    });
  }

  window.Scenes3D = { ok: (() => { try { const c = document.createElement('canvas'); return !!(window.THREE && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (e) { return false; } })(),
    house, fareej, mosque };
})();
