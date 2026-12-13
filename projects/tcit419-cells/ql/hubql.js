// يعمل داخل صفحة الهوب: ينسخ المشهد كما هو مع أسماء العناصر كلوحات نصية، ويعيد JSON لـ ObjectLoader
window.__hubQL = async function (hub) {
  const T = window.THREE || (window.AFRAME && window.AFRAME.THREE);
  try { await document.fonts.load('800 64px Tajawal', 'الخلية'); } catch (e) {}
  const root = hub.exportRoot(), c = root.children[0], drop = [];
  root.traverse(o => {
    if (o === root || o === c) return;
    if (o.name === 'hub-shadow' || !o.visible || o.isPoints || o.isSprite || o.isLine || o.isLight) { drop.push(o); return; }
    if (!o.isMesh) return;
    const mats = [].concat(o.material).map(m => {
      if (!m || m.visible === false || (m.opacity !== undefined && m.opacity < 0.06)) return null;
      const ca = o.geometry && o.geometry.attributes.color;
      if (m.vertexColors && ca) {   // عارض أبل لا يقرأ ألوان الرؤوس هنا: نستعمل متوسطها لونًا واحدًا
        let r = 0, g = 0, b = 0; for (let k = 0; k < ca.count; k++) { r += ca.getX(k); g += ca.getY(k); b += ca.getZ(k); }
        const n = ca.count || 1, base = m.color ? m.color.clone() : new T.Color(1, 1, 1);
        const q = m.isMeshStandardMaterial ? m.clone() : new T.MeshStandardMaterial({ roughness: 0.6, metalness: 0, side: m.side });
        q.vertexColors = false; q.color.setRGB(r / n * base.r, g / n * base.g, b / n * base.b); return q;
      }
      if (m.isMeshStandardMaterial) return m;
      const p = { color: m.color ? m.color.clone() : new T.Color(1, 1, 1), roughness: m.isMeshPhongMaterial ? 0.5 : 0.75, metalness: 0, side: m.side };
      if (m.map) p.map = m.map;
      if (m.transparent && m.opacity < 1) { p.transparent = true; p.opacity = m.opacity; }
      if (m.emissive && m.emissive.getHex() > 0) { p.emissive = m.emissive.clone(); p.emissiveIntensity = m.emissiveIntensity || 1; }
      if (m.isMeshBasicMaterial) { p.emissive = p.color.clone().multiplyScalar(.6); if (p.map) p.emissiveMap = p.map; }
      return new T.MeshStandardMaterial(p);
    });
    if (mats.some(m => !m)) { drop.push(o); return; }
    o.material = Array.isArray(o.material) ? mats : mats[0];
  });
  drop.forEach(o => o.parent && o.parent.remove(o));
  // لوحات الأسماء أمام كل عنصر، مائلة قليلًا لتُقرأ من فوق
  const content = hub.content, qa = new T.Quaternion(), qb = new T.Quaternion(), eu = new T.Euler();
  content.updateMatrixWorld(true);
  hub.keys().forEach(key => {
    const it = hub.item(key); if (!it || !it.title) return;
    const cv = document.createElement('canvas'); cv.width = 800; cv.height = 200; const g = cv.getContext('2d');
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    g.fillStyle = it.color || '#2f855a'; rr(6, 6, 788, 188, 94); g.fill();
    g.fillStyle = '#ffffff'; rr(20, 20, 760, 160, 80); g.fill();
    let right = 760;
    if (it.badge) { g.fillStyle = it.color || '#2f855a'; g.beginPath(); g.arc(700, 100, 62, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.font = '800 80px Tajawal'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(it.badge), 700, 106); right = 620; }
    g.fillStyle = '#1a202c'; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = 92; g.font = `800 ${fs}px Tajawal`; const maxW = right - 70; while (g.measureText(it.title).width > maxW && fs > 40) { fs -= 4; g.font = `800 ${fs}px Tajawal`; }
    g.fillText(it.title, (50 + right) / 2, 108);
    const tex = new T.CanvasTexture(cv);
    const m = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new T.Color(.75, .75, .75), roughness: .9, transparent: true });
    const w = Math.max(it.size.x, it.size.z) * 0.92;
    const pl = new T.Mesh(new T.PlaneGeometry(w, w / 4), m);
    const p = new T.Vector3(0, 0, it.size.z / 2 + w * 0.2); it.holder.localToWorld(p); content.worldToLocal(p);
    it.holder.getWorldQuaternion(qa); content.getWorldQuaternion(qb); qb.invert().multiply(qa); eu.setFromQuaternion(qb, 'YXZ');
    pl.position.copy(p); pl.position.y = w * 0.07; pl.rotation.set(-0.55, eu.y, 0, 'YXZ');
    c.add(pl);
  });
  root.updateMatrixWorld(true);
  let n = 0; root.traverse(o => { if (o.isMesh) n++; });
  return { json: JSON.stringify(root.toJSON()), meshes: n };
};
