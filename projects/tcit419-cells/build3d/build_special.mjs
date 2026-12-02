// Builds two specialised-cell models for the museum's WebAR viewer (Path 3):
//   nerve_cell.glb      cell body (top sliced off to show the nucleus), short branched dendrites,
//                       one long axon that ends in small branches with knobs
//   red_blood_cell.glb  biconcave disc, no nucleus; one quarter removed to show the profile
// Units: metres (desk AR: about 28 cm and 17 cm long). Run: node build_special.mjs [outDir]
import * as THREE from 'three';
import { Brush, Evaluator, SUBTRACTION } from 'three-bvh-csg';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { mergeVertices, mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import fs from 'fs';

// GLTFExporter (binary) needs FileReader in Node
globalThis.FileReader = class {
  readAsArrayBuffer(b) { b.arrayBuffer().then(r => { this.result = r; this.onloadend && this.onloadend(); this.onload && this.onload({ target: this }); }); }
  readAsDataURL(b) { b.arrayBuffer().then(r => { this.result = 'data:application/octet-stream;base64,' + Buffer.from(r).toString('base64'); this.onloadend && this.onloadend(); }); }
};

const OUT = process.argv[2] || '../site/cells/high/models';
fs.mkdirSync(OUT, { recursive: true });

let seed = 5;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// matte materials (no metalness, high roughness)
function mat(name, color, rough = 0.68) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
  m.name = name; return m;
}

// ---------- geometry helpers ----------
const ev = new Evaluator();
ev.attributes = ['position', 'normal'];
ev.useGroups = true;

function solidify(g) { // position-only, welded, smooth normals: a clean closed solid for CSG
  for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
  const m = mergeVertices(g, 1e-7);
  // drop triangles that collapsed when the pole vertices were welded (they break the CSG)
  const a = m.index.array, keep = [];
  for (let t = 0; t < a.length; t += 3) if (a[t] !== a[t + 1] && a[t + 1] !== a[t + 2] && a[t] !== a[t + 2]) keep.push(a[t], a[t + 1], a[t + 2]);
  m.setIndex(keep); m.computeVertexNormals(); return m;
}
function brush(geom, material) { const b = new Brush(geom, material); b.updateMatrixWorld(); return b; }

// CSG result -> tidy indexed mesh, keeping one group per used material
function toMesh(name, geom, materials) {
  const m = mergeVertices(geom.clone(), 1e-7);
  const mats = Array.isArray(materials) ? materials : [materials], used = [], groups = [];
  for (const gr of m.groups) {
    if (!gr.count) continue;
    let i = used.indexOf(mats[gr.materialIndex]); if (i < 0) { used.push(mats[gr.materialIndex]); i = used.length - 1; }
    groups.push({ start: gr.start, count: gr.count, materialIndex: i });
  }
  m.clearGroups();
  if (used.length > 1) groups.forEach(g => m.addGroup(g.start, g.count, g.materialIndex));
  const n = m.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i < n.count; i++) { v.fromBufferAttribute(n, i).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
  const mesh = new THREE.Mesh(m, used.length > 1 ? used : used[0]); mesh.name = name; return mesh;
}
function plainMesh(name, geom, material) {
  const g = mergeVertices(geom, 1e-7);
  const mesh = new THREE.Mesh(g, material); mesh.name = name; return mesh;
}

// tube whose radius goes from r0 to r1 along a smooth curve through pts
function taperTube(pts, r0, r1, segs, rad) {
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const g = new THREE.TubeGeometry(curve, segs, 1, rad, false);
  g.deleteAttribute('uv');
  const p = g.attributes.position, P = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    curve.getPointAt(i / segs, P);
    const t = i / segs, r = r0 + (r1 - r0) * t;
    for (let j = 0; j <= rad; j++) {
      const k = i * (rad + 1) + j;
      q.fromBufferAttribute(p, k).sub(P).multiplyScalar(r).add(P);
      p.setXYZ(k, q.x, q.y, q.z);
    }
  }
  return { geom: g.toNonIndexed(), curve };
}
function ball(c, r, ws = 14, hs = 10) {
  const g = new THREE.SphereGeometry(r, ws, hs); g.deleteAttribute('uv'); g.translate(c.x, c.y, c.z); return g.toNonIndexed();
}
const rotY = (v, a) => v.clone().applyAxisAngle(V(0, 1, 0), a);

// ================= NERVE CELL =================
function buildNerve() {
  const root = new THREE.Group(); root.name = 'NerveCell';
  const M = {
    body: mat('NerveCell_membrane', '#9f7aea'),
    cut: mat('NerveCell_cytoplasm_cut', '#ece2fd', 0.8),
    nuc: mat('Nucleus', '#4c2f91', 0.6),
    knob: mat('AxonTerminal_knobs', '#d53f8c', 0.6)
  };
  const C = V(0.08, 0, 0);                        // centre of the cell body
  const rx = 0.021, ry = 0.016, rz = 0.02;
  const yc = C.y + 0.0075;                        // the top of the cell body is sliced off here

  // --- cell body: slightly lumpy ellipsoid, then the top cap removed ---
  const sg = new THREE.SphereGeometry(1, 48, 32);
  const sp = sg.attributes.position, w = new THREE.Vector3();
  for (let i = 0; i < sp.count; i++) {
    w.fromBufferAttribute(sp, i);
    const a = Math.atan2(w.z, w.x), s = 1 - w.y * w.y;
    const f = 1 + s * (0.06 * Math.cos(3 * a + 0.4) + 0.035 * Math.cos(5 * a + 1.3));
    sp.setXYZ(i, C.x + w.x * rx * f, C.y + w.y * ry, C.z + w.z * rz * f);
  }
  const soma = solidify(sg);
  const cutter = new THREE.BoxGeometry(0.2, 0.1, 0.2); cutter.translate(C.x, yc + 0.05, C.z);
  const somaCut = ev.evaluate(brush(soma, M.body), brush(solidify(cutter), M.cut), SUBTRACTION);
  root.add(toMesh('CellBody', somaCut.geometry, somaCut.material));

  // --- nucleus: a dome that rises out of the sliced face ---
  const nr = 0.0085;
  const nucG = new THREE.SphereGeometry(nr, 32, 22); nucG.deleteAttribute('uv'); nucG.translate(C.x + 0.001, yc - 0.003, C.z);
  root.add(plainMesh('Nucleus', nucG, M.nuc));

  // --- dendrites: short, branching twice, tapering, rounded tips ---
  const dend = [];
  function branch(start, dir, len, r0, r1, depth) {
    const side = V(-dir.z, 0, dir.x).normalize();
    const bend = (rnd() - 0.5) * 0.35 * len;
    const lift = (rnd() - 0.35) * 0.18 * len;
    const end = start.clone().addScaledVector(dir, len).add(V(0, lift, 0)).addScaledVector(side, bend * 0.6);
    const mid = start.clone().addScaledVector(dir, len * 0.5).addScaledVector(side, bend).add(V(0, lift * 0.4, 0));
    const t = taperTube([start, mid, end], r0, r1, depth === 2 ? 14 : 10, depth === 2 ? 12 : 9);
    dend.push(t.geom);
    if (depth > 0) {
      dend.push(ball(end, r1 * 1.02, 12, 8));
      const d = t.curve.getTangentAt(1).setY(0).normalize();
      const spread = 0.42 + rnd() * 0.18;
      for (const sgn of [-1, 1]) branch(end, rotY(d, sgn * spread + (rnd() - 0.5) * 0.15), len * 0.66, r1 * 0.95, r1 * 0.62, depth - 1);
    } else dend.push(ball(end, r1, 10, 7));
  }
  // directions around the body (degrees from +x towards +z); the axon leaves towards -x
  [[2, 0.031], [52, 0.029], [104, 0.027], [150, 0.022], [-58, 0.03], [-118, 0.026]].forEach(([deg, len]) => {
    const a = deg * Math.PI / 180, dir = V(Math.cos(a), 0, Math.sin(a));
    const start = C.clone().addScaledVector(dir, 0.006).add(V(0, -0.0035, 0));
    branch(start, dir, len, 0.0062, 0.0034, 2);
  });
  root.add(plainMesh('Dendrites', mergeGeometries(dend), M.body));

  // --- axon: one long, even tube with a cone-shaped start (axon hillock) ---
  const ax = [];
  const hill = taperTube([V(C.x - 0.004, -0.0042, 0), V(C.x - 0.02, -0.0045, 0.0005), V(C.x - 0.036, -0.0048, 0.001)], 0.0098, 0.0046, 12, 16);
  ax.push(hill.geom);
  const axPts = [V(C.x - 0.034, -0.0048, 0.001), V(0.01, -0.0052, 0.011), V(-0.045, -0.0056, -0.007), V(-0.1, -0.006, 0.003)];
  const axon = taperTube(axPts, 0.0046, 0.0042, 72, 14);
  ax.push(axon.geom);
  root.add(plainMesh('Axon', mergeGeometries(ax), M.body));

  // --- branched endings with small knobs ---
  const term = [], knobs = [];
  const E = axPts[3], dE = axon.curve.getTangentAt(1).setY(0).normalize();
  term.push(ball(E, 0.0044, 14, 10));
  [-0.62, 0.02, 0.6].forEach((a0, i) => {
    const d1 = rotY(dE, a0), l1 = 0.016 + (i === 1 ? 0.003 : 0);
    const e1 = E.clone().addScaledVector(d1, l1).add(V(0, (rnd() - 0.5) * 0.002, 0));
    const m1 = E.clone().addScaledVector(d1, l1 * 0.5).add(V(0, 0, a0 * 0.0015));
    term.push(taperTube([E, m1, e1], 0.0036, 0.0026, 10, 10).geom, ball(e1, 0.0027, 10, 8));
    [-0.38, 0.38].forEach(a1 => {
      const d2 = rotY(d1, a1), e2 = e1.clone().addScaledVector(d2, 0.011);
      term.push(taperTube([e1, e1.clone().addScaledVector(d2, 0.0055), e2], 0.0025, 0.0019, 8, 9).geom);
      knobs.push(ball(e2.clone().addScaledVector(d2, 0.0022), 0.0043, 16, 12));
    });
  });
  const tg = new THREE.Group(); tg.name = 'AxonTerminals';
  tg.add(plainMesh('AxonTerminal_branches', mergeGeometries(term), M.body));
  tg.add(plainMesh('AxonTerminal_knobs', mergeGeometries(knobs), M.knob));
  root.add(tg);
  return root;
}

// ================= RED BLOOD CELL =================
function buildRBC() {
  const root = new THREE.Group(); root.name = 'RedBloodCell';
  const M = { skin: mat('RBC_membrane', '#d7263d', 0.62), cut: mat('RBC_inside_cut', '#ea4f5f', 0.85) };
  // Evans-Fung profile of a human red blood cell (diameter 7.82 µm), scaled to 17 cm
  const R = 0.085, s = R / 3.91, N = 34, pts = [];
  const T = x => Math.sqrt(Math.max(0, 1 - x * x)) * (0.81 + 7.83 * x * x - 4.39 * x ** 4) * s / 2;
  for (let k = 0; k <= N; k++) { const x = Math.sin(k / N * Math.PI / 2); pts.push(new THREE.Vector2(x * R, T(x))); }
  for (let k = N - 1; k >= 0; k--) { const x = Math.sin(k / N * Math.PI / 2); pts.push(new THREE.Vector2(x * R, -T(x))); }
  pts[0].x = 0; pts[pts.length - 1].x = 0; pts[N].y = 0;
  // Cut in half (the x>0 half is left out): the flat face shows the classic profile, thin in the
  // middle and thick at the rim, with no nucleus. Built directly (no CSG): a 180-degree lathe
  // (lathe maps (r, y) at angle phi to (r sin phi, y, r cos phi), so phi 180..360 keeps x <= 0)
  // plus one flat face made from the mirrored profile.
  const skin = solidify(new THREE.LatheGeometry(pts, 64, Math.PI, Math.PI));
  root.add(plainMesh('Membrane', skin.rotateY(-Math.PI / 2), M.skin)); // turn the open side to face +z (front)
  const top = pts.slice(0, N + 1);                                   // (r, +T) from the centre to the rim
  const outline = [
    ...top.slice().reverse().map(p => new THREE.Vector2(-p.x, p.y)), // left rim -> centre (top)
    ...top.slice(1).map(p => new THREE.Vector2(p.x, p.y)),           // centre -> right rim (top)
    ...top.slice().reverse().slice(1).map(p => new THREE.Vector2(p.x, -p.y)), // right rim -> centre (bottom)
    ...top.slice(1, N).map(p => new THREE.Vector2(-p.x, -p.y))       // centre -> left rim (bottom)
  ];
  const g = new THREE.ShapeGeometry(new THREE.Shape(outline)); g.deleteAttribute('uv');
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i), y = p.getY(i); p.setXYZ(i, 0, y, u); }
  const idx = g.index.array, a = V().fromBufferAttribute(p, idx[0]), b = V().fromBufferAttribute(p, idx[1]), c = V().fromBufferAttribute(p, idx[2]);
  if (b.sub(a).cross(c.sub(a)).x < 0) for (let t = 0; t < idx.length; t += 3) { const s0 = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = s0; }
  const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 1, 0, 0);
  root.add(plainMesh('Inside_cut', g.toNonIndexed().rotateY(-Math.PI / 2), M.cut));
  return root;
}

async function exportGLB(root, file) {
  const scene = new THREE.Scene(); scene.add(root);
  const buf = await new GLTFExporter().parseAsync(scene, { binary: true });
  fs.writeFileSync(file, Buffer.from(buf));
  let tris = 0, verts = 0;
  root.traverse(o => { if (o.isMesh) { tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; verts += o.geometry.attributes.position.count; } });
  console.log(file, (buf.byteLength / 1024).toFixed(0) + ' KB', Math.round(tris) + ' tris', verts + ' verts');
}

seed = 5;
await exportGLB(buildNerve(), OUT + '/nerve_cell.glb');
await exportGLB(buildRBC(), OUT + '/red_blood_cell.glb');
