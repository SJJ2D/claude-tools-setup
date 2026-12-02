// Builds two cut-away cell models (plant + animal) as GLB for model-viewer / WebAR.
// Units: metres (real AR size ~25-28 cm wide). Run: node build.mjs
import * as THREE from 'three';
import { Brush, Evaluator, SUBTRACTION, INTERSECTION } from 'three-bvh-csg';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeVertices, mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import fs from 'fs';

// GLTFExporter (binary) needs FileReader in Node
globalThis.FileReader = class {
  readAsArrayBuffer(b) { b.arrayBuffer().then(r => { this.result = r; this.onloadend && this.onloadend(); this.onload && this.onload({ target: this }); }); }
  readAsDataURL(b) { b.arrayBuffer().then(r => { this.result = 'data:application/octet-stream;base64,' + Buffer.from(r).toString('base64'); this.onloadend && this.onloadend(); }); }
};

const OUT = process.argv[2] || '../site/cells/ar/models';
fs.mkdirSync(OUT, { recursive: true });

// deterministic random
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

// ---------- palette (same structure = same colour in both models) ----------
const M = {};
function mat(name, color, opts = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: opts.rough ?? 0.55, metalness: 0, ...opts.extra });
  m.name = name;
  if (opts.opacity !== undefined) { m.transparent = true; m.opacity = opts.opacity; m.depthWrite = false; }
  return m;
}
M.wall = mat('CellWall', '#9cc23a', { rough: 0.7 });
M.wallCut = mat('CellWall_cut', '#d3e88a', { rough: 0.8 });
M.memb = mat('PlasmaMembrane', '#f3a712', { rough: 0.45 });
M.membCut = mat('PlasmaMembrane_cut', '#ffd166', { rough: 0.5 });
M.cyto = mat('Cytoplasm', '#fff4c9', { opacity: 0.34, rough: 0.25 });
M.vac = mat('Vacuole', '#45aee8', { rough: 0.25 });
M.vacCut = mat('Vacuole_cut', '#9fd8f7', { rough: 0.35 });
M.nuc = mat('Nucleus', '#7b4fc9', { rough: 0.45 });
M.nucIn = mat('Nucleus_inside', '#e4d9f7', { rough: 0.7 });
M.nucCut = mat('Nucleus_cut', '#b69be6', { rough: 0.6 });
M.chrom = mat('Chromosomes', '#d6246e', { rough: 0.4 });
M.chl = mat('Chloroplast', '#2f9e44', { rough: 0.5 });
M.chlIn = mat('Chloroplast_inside', '#b6e3a1', { rough: 0.7 });
M.chlCut = mat('Chloroplast_cut', '#7cc96b', { rough: 0.6 });
M.gran = mat('Chloroplast_stacks', '#155d27', { rough: 0.6 });
M.mit = mat('Mitochondrion', '#ea5a2a', { rough: 0.45 });
M.mitIn = mat('Mitochondrion_inside', '#ffd2b8', { rough: 0.7 });
M.mitCut = mat('Mitochondrion_cut', '#f59a72', { rough: 0.6 });
M.fold = mat('Mitochondrion_folds', '#b8320f', { rough: 0.6 });

// ---------- CSG helpers ----------
const ev = new Evaluator();
ev.attributes = ['position', 'normal'];
ev.useGroups = true;

function clean(g) {
  g = g.index ? g : g;
  if (g.attributes.uv) g.deleteAttribute('uv');
  if (g.attributes.uv1) g.deleteAttribute('uv1');
  return g;
}
function brush(geom, material) {
  const b = new Brush(clean(geom), material);
  b.updateMatrixWorld();
  return b;
}
// the cutter removes the region y > yc AND z > zc (top-front quarter)
function cutterGeom(yc, zc) {
  const g = new THREE.BoxGeometry(2, 1, 1);
  g.translate(0, yc + 0.5, zc + 0.5);
  return g;
}
function box3(geom) { geom.computeBoundingBox(); return geom.boundingBox; }
function hitsCut(geom, yc, zc) { const bb = box3(geom); return bb.max.y > yc && bb.max.z > zc; }

// subtract helper that keeps materials (returns Brush)
function sub(a, b) { const r = ev.evaluate(a, b, SUBTRACTION); r.updateMatrixWorld(); return r; }
function inter(a, b) { const r = ev.evaluate(a, b, INTERSECTION); r.updateMatrixWorld(); return r; }

// convert a Brush/geometry with materials to a tidy indexed Mesh
function toMesh(name, geom, materials) {
  const g = geom.clone();
  // keep groups while merging: mergeVertices handles groups via index
  let m = mergeVertices(g, 1e-6);
  // drop empty groups and unused materials
  const used = [];
  const mats = Array.isArray(materials) ? materials : [materials];
  if (m.groups.length) {
    const newGroups = [];
    for (const gr of m.groups) {
      if (gr.count === 0) continue;
      const mat = mats[gr.materialIndex];
      let idx = used.indexOf(mat);
      if (idx < 0) { used.push(mat); idx = used.length - 1; }
      newGroups.push({ start: gr.start, count: gr.count, materialIndex: idx });
    }
    m.clearGroups();
    newGroups.forEach(gr => m.addGroup(gr.start, gr.count, gr.materialIndex));
  } else used.push(mats[0]);
  if (m.attributes.normal) { const n = m.attributes.normal, v = new THREE.Vector3(); for (let i = 0; i < n.count; i++) { v.fromBufferAttribute(n, i).normalize(); n.setXYZ(i, v.x, v.y, v.z); } }
  const mesh = new THREE.Mesh(m, used.length === 1 ? used[0] : used);
  if (used.length === 1) m.clearGroups();
  mesh.name = name;
  return mesh;
}

// Make a mesh from a closed solid geometry; cut the top-front quarter if it reaches into it.
function solid(name, geom, material, cutMat, yc, zc) {
  if (!hitsCut(geom, yc, zc)) return toMesh(name, geom, material);
  const r = sub(brush(geom, material), brush(cutterGeom(yc, zc), cutMat));
  return toMesh(name, r.geometry, r.material);
}
// Hollow solid: outer minus inner, optionally cut
function hollow(name, outer, inner, matOut, matIn, cutMat, yc, zc) {
  let r = sub(brush(outer, matOut), brush(inner, matIn));
  if (hitsCut(outer, yc, zc)) r = sub(r, brush(cutterGeom(yc, zc), cutMat));
  return toMesh(name, r.geometry, r.material);
}

// ---------- primitive builders ----------
function ellipsoid(rx, ry, rz, ws = 32, hs = 20) {
  const g = new THREE.SphereGeometry(1, ws, hs); g.deleteAttribute('uv');
  const m = mergeVertices(g, 1e-6); m.scale(rx, ry, rz); m.computeVertexNormals();
  return m;
}
// capsule along local X: sphere with its two halves pulled apart
function capsule(r, len, ws = 20, hs = 14) {
  const g = new THREE.SphereGeometry(r, ws, hs); g.deleteAttribute('uv');
  const m = mergeVertices(g, 1e-7);
  const p = m.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (Math.abs(y) > 1e-9) p.setY(i, y + Math.sign(y) * len / 2); }
  m.rotateZ(Math.PI / 2);
  m.computeVertexNormals();
  return m;
}
function place(geom, pos, rot = [0, 0, 0]) {
  const o = new THREE.Object3D(); o.position.set(...pos); o.rotation.set(...rot, 'YXZ'); o.updateMatrix();
  geom.applyMatrix4(o.matrix); return geom;
}

// Chloroplast: hollow green ellipsoid + grana stacks (+ linking lamellae) inside
function chloroplast(name, pos, rot, yc, zc) {
  const rx = 0.02, ry = 0.01, rz = 0.012, t = 0.0012;
  const group = new THREE.Group(); group.name = name;
  group.add(hollow(name + '_envelope', place(ellipsoid(rx, ry, rz), pos, rot), place(ellipsoid(rx - t, ry - t, rz - t), pos, rot), M.chl, M.chlIn, M.chlCut, yc, zc));
  const parts = [];
  for (const x of [-0.0126, -0.0042, 0.0042, 0.0126]) {
    const h = Math.abs(x) > 0.008 ? 3 : 4;
    for (let k = 0; k < h; k++) {
      const c = new THREE.CylinderGeometry(0.0035, 0.0035, 0.0012, 18); c.deleteAttribute('uv');
      c.translate(x, (k - (h - 1) / 2) * 0.002, 0); parts.push(c);
    }
  }
  const lam = new THREE.BoxGeometry(0.029, 0.0004, 0.0019); lam.deleteAttribute('uv'); parts.push(lam);
  const g = place(mergeGeometries(parts.map(p => p.toNonIndexed())), pos, rot);
  group.add(solid(name + '_stacks', g, M.gran, M.gran, yc, zc));
  return group;
}

// Mitochondrion: hollow capsule + folded inner plates (cristae) clipped to the inside
function mitochondrion(name, pos, rot, yc, zc) {
  const r = 0.0065, len = 0.017, t = 0.0011;
  const group = new THREE.Group(); group.name = name;
  group.add(hollow(name + '_membrane', place(capsule(r, len), pos, rot), place(capsule(r - t, len), pos, rot), M.mit, M.mitIn, M.mitCut, yc, zc));
  const plates = [];
  const n = 5;
  for (let k = 0; k < n; k++) {
    const x = (k - (n - 1) / 2) * 0.0055;
    const side = k % 2 ? 1 : -1;
    const b = new THREE.BoxGeometry(0.001, 2 * r, 1.25 * (r - t)); b.deleteAttribute('uv');
    b.translate(x, 0, side * ((r - t) - 0.625 * (r - t)));
    plates.push(b.toNonIndexed());
  }
  const pg = mergeGeometries(plates);
  const inside = capsule(r - t + 0.0002, len);
  let folds = inter(brush(pg, M.fold), brush(inside, M.fold));
  const fg = place(folds.geometry.clone(), pos, rot);
  group.add(solid(name + '_folds', fg, M.fold, M.fold, yc, zc));
  return group;
}

// Nucleus: hollow sphere with chromosome strands inside (strands kept out of the removed quarter)
function nucleus(name, c, R, yc, zc) {
  const group = new THREE.Group(); group.name = name;
  const outer = ellipsoid(R, R, R, 40, 28); outer.translate(...c);
  const inner = ellipsoid(R - 0.0028, R - 0.0028, R - 0.0028, 40, 28); inner.translate(...c);
  group.add(hollow(name + '_envelope', outer, inner, M.nuc, M.nucIn, M.nucCut, yc, zc));
  // chromosomes: long thin strands (tubes with round ends)
  const strands = [];
  const ends = [];
  const lim = R - 0.006;
  for (let s = 0; s < 7; s++) {
    const pts = [];
    let p = new THREE.Vector3((rnd() - 0.5) * lim, -0.004 - rnd() * (lim * 0.55), (rnd() - 0.5) * lim);
    for (let k = 0; k < 6; k++) {
      pts.push(p.clone().add(new THREE.Vector3(...c)));
      let q;
      for (let tries = 0; tries < 50; tries++) {
        q = p.clone().add(new THREE.Vector3((rnd() - 0.5) * 0.012, (rnd() - 0.5) * 0.007, (rnd() - 0.5) * 0.012));
        const w = q.clone().add(new THREE.Vector3(...c));
        if (q.length() < lim && w.y < yc - 0.0025 && q.y < -0.003) break;
      }
      p = q;
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tg = new THREE.TubeGeometry(curve, 40, 0.00125, 8, false); tg.deleteAttribute('uv');
    strands.push(tg.toNonIndexed());
    for (const e of [pts[0], pts[pts.length - 1]]) { const sg = new THREE.SphereGeometry(0.00125, 8, 6); sg.deleteAttribute('uv'); sg.translate(e.x, e.y, e.z); strands.push(sg.toNonIndexed()); }
    ends.push(curve.getPoint(0.5));
  }
  const chrom = toMesh(name + '_chromosomes', mergeGeometries(strands), M.chrom);
  chrom.name = 'Chromosomes';
  group.add(chrom);
  const cen = ends.reduce((a, v) => a.add(v), new THREE.Vector3()).multiplyScalar(1 / ends.length);
  const best = ends.slice().sort((a, b) => a.distanceTo(cen) - b.distanceTo(cen))[0];
  return { group, chromoPoint: best, ends };
}

// ---------- PLANT CELL ----------
async function buildPlant() {
  const root = new THREE.Group(); root.name = 'PlantCell';
  const W = 0.28, H = 0.15, D = 0.19, t = 0.011, gap = 0.0008, m = 0.0035;
  const yc = 0.0, zc = 0.0, eps = 0.0016;
  const R0 = 0.034;
  const rb = (w, h, d, r) => { const g = new RoundedBoxGeometry(w, h, d, 5, r); g.deleteAttribute('uv'); const mg = mergeVertices(g, 1e-6); return mg; };
  // keep analytic normals of RoundedBox (merge would average them at seams; recompute is fine for smooth shape)
  const wallO = rb(W, H, D, R0); wallO.computeVertexNormals();
  const wallI = rb(W - 2 * t, H - 2 * t, D - 2 * t, R0 - t); wallI.computeVertexNormals();
  const w2 = W - 2 * t - 2 * gap, h2 = H - 2 * t - 2 * gap, d2 = D - 2 * t - 2 * gap, r2 = R0 - t - gap;
  const memO = rb(w2, h2, d2, r2); memO.computeVertexNormals();
  const memI = rb(w2 - 2 * m, h2 - 2 * m, d2 - 2 * m, r2 - m); memI.computeVertexNormals();
  const cyt = rb(w2 - 2 * m - 0.0016, h2 - 2 * m - 0.0016, d2 - 2 * m - 0.0016, r2 - m - 0.0008); cyt.computeVertexNormals();

  root.add(hollow('CellWall', wallO, wallI, M.wall, M.wallCut, M.wallCut, yc, zc));
  root.add(hollow('PlasmaMembrane', memO, memI, M.memb, M.membCut, M.membCut, yc, zc));
  root.add(solid('Cytoplasm', cyt, M.cyto, M.cyto, yc - eps, zc - eps));

  // large central vacuole
  const vc = [0.03, -0.004, -0.013], vr = [0.077, 0.043, 0.049];
  const vac = ellipsoid(...vr, 48, 32); vac.translate(...vc);
  root.add(solid('CentralVacuole', vac, M.vac, M.vacCut, yc, zc));

  // nucleus pushed to the side
  const nc = [-0.088, -0.004, 0.006], nR = 0.03;
  const nuc = nucleus('Nucleus', nc, nR, yc, zc);
  root.add(nuc.group);

  // chloroplasts
  const chlGroup = new THREE.Group(); chlGroup.name = 'Chloroplasts';
  const H90 = Math.PI / 2;
  const chls = [
    // on the floor cut (y=0), turned on their side so the stacks show in profile
    [[-0.035, 0.0, 0.059], [H90, 0.15, 0]],
    [[0.062, 0.0, 0.059], [H90, -0.12, 0]],
    // below the floor (seen through the jelly)
    [[0.1, -0.03, 0.04], [0, 1.3, 0]],
    [[-0.095, -0.04, 0.058], [0, 0.4, 0]],
    [[0.025, -0.04, 0.058], [0, 0.0, 0]],
    // on the back cut (z=0), stacks in profile
    [[-0.018, 0.048, 0.0], [0, 0, 0]],
    [[0.08, 0.047, 0.0], [0, 0, 0.1]],
    // behind the back cut
    [[-0.055, 0.044, -0.045], [0, 0.6, 0]],
    [[0.095, 0.035, -0.055], [0, 0.5, 0]],
  ];
  chls.forEach(([p, r], i) => chlGroup.add(chloroplast('Chloroplast_' + (i + 1), p, r, yc, zc)));
  root.add(chlGroup);

  // mitochondria
  const mitGroup = new THREE.Group(); mitGroup.name = 'Mitochondria';
  const mits = [
    [[0.012, 0.0, 0.062], [0, 0.1, 0]],
    [[0.108, 0.0, 0.035], [0, 1.5, 0]],
    [[-0.045, -0.038, 0.06], [0, -0.2, 0]],
    [[0.03, 0.05, 0.0], [H90, 0, 0]],
    [[-0.085, 0.042, 0.0], [H90, 0.15, 0]],
    [[0.0, 0.045, -0.055], [0, 0.2, 0]],
  ];
  mits.forEach(([p, r], i) => mitGroup.add(mitochondrion('Mitochondrion_' + (i + 1), p, r, yc, zc)));
  root.add(mitGroup);

  const hs = {
    wall: { p: [-0.04, H / 2, -0.055], n: [0, 1, 0] },
    membrane: { p: [-0.06, 0, D / 2 - t - gap - m / 2], n: [0, 1, 0] },
    cytoplasm: { p: [-0.055, -eps, 0.03], n: [0, 1, 0] },
    vacuole: { p: [vc[0] + 0.01, 0, 0.012], n: [0, 1, 0] },
    nucleus: { p: [nc[0] - 0.012, nc[1] + 0.0253, -0.0045], n: [0, 0.9, -0.43] },
    chromosomes: { p: nuc.chromoPoint.toArray(), n: [0, 1, 0] },
    chloroplast: { p: [0.062, 0, 0.059], n: [0, 1, 0] },
    mitochondria: { p: [0.012, 0, 0.062], n: [0, 1, 0] },
  };
  return { root, hs };
}

// ---------- ANIMAL CELL ----------
function blob(rx, ry, rz) {
  const g = new THREE.SphereGeometry(1, 72, 44); g.deleteAttribute('uv');
  const m = mergeVertices(g, 1e-6);
  const p = m.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const a = Math.atan2(v.z, v.x), s = Math.max(0, 1 - v.y * v.y); // s = sin^2(lat): smooth at the poles
    const f = 1 + s * (0.075 * Math.sin(3 * a + 0.6) + 0.045 * Math.sin(5 * a + 2.1) + 0.03 * Math.sin(2 * a - 0.9)) + 0.04 * v.y * v.x;
    p.setXYZ(i, v.x * rx * f, v.y * ry * (1 + 0.05 * s * Math.sin(4 * a + 1)), v.z * rz * f);
  }
  m.computeVertexNormals();
  return m;
}
function offset(g, d) {
  const o = g.clone(); const p = o.attributes.position, n = o.attributes.normal;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) - n.getX(i) * d, p.getY(i) - n.getY(i) * d, p.getZ(i) - n.getZ(i) * d);
  o.computeVertexNormals(); return o;
}
async function buildAnimal() {
  const root = new THREE.Group(); root.name = 'AnimalCell';
  const yc = 0.0, zc = 0.0, eps = 0.0016;
  const outer = blob(0.125, 0.075, 0.1);
  const m = 0.0042;
  root.add(hollow('PlasmaMembrane', outer, offset(outer, m), M.memb, M.membCut, M.membCut, yc, zc));
  root.add(solid('Cytoplasm', offset(outer, m + 0.0008), M.cyto, M.cyto, yc - eps, zc - eps));

  const nc = [-0.012, -0.004, 0.004], nR = 0.03;
  const nuc = nucleus('Nucleus', nc, nR, yc, zc);
  root.add(nuc.group);

  const H90 = Math.PI / 2;
  const mitGroup = new THREE.Group(); mitGroup.name = 'Mitochondria';
  const mits = [
    [[0.058, 0.0, 0.05], [0, 0.35, 0]],
    [[-0.072, 0.0, 0.045], [0, -0.5, 0]],
    [[0.012, 0.0, 0.068], [0, 0.05, 0]],
    [[0.064, 0.036, 0.0], [H90, 0, 0]],
    [[-0.08, 0.03, 0.0], [H90, 0.15, 0]],
    [[0.03, 0.038, -0.055], [0, 0.4, 0]],
    [[-0.06, 0.03, -0.05], [0, -0.6, 0]],
    [[0.09, -0.03, 0.005], [0, 1.2, 0]],
    [[-0.08, -0.03, 0.04], [0, 0.3, 0]],
  ];
  mits.forEach(([p, r], i) => mitGroup.add(mitochondrion('Mitochondrion_' + (i + 1), p, r, yc, zc)));
  root.add(mitGroup);

  const vacGroup = new THREE.Group(); vacGroup.name = 'SmallVacuoles';
  const vacs = [
    [[0.088, -0.006, 0.038], 0.013],
    [[0.02, 0.04, -0.004], 0.011],
    [[0.065, 0.028, -0.04], 0.012],
    [[-0.032, -0.034, 0.058], 0.0105],
    [[-0.1, -0.015, -0.025], 0.0095],
    [[0.04, -0.035, 0.03], 0.01],
  ];
  vacs.forEach(([p, r], i) => { const g = ellipsoid(r, r * 0.92, r, 28, 18); g.translate(...p); vacGroup.add(solid('Vacuole_' + (i + 1), g, M.vac, M.vacCut, yc, zc)); });
  root.add(vacGroup);

  // membrane hotspot: point on the cut floor, just inside the outer surface towards +z
  const pa = outer.attributes.position; let best = null;
  for (let i = 0; i < pa.count; i++) {
    const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i);
    if (Math.abs(y) < 0.004 && z > 0 && Math.abs(x - 0.05) < 0.02) { if (!best || z > best[2]) best = [x, 0, z]; }
  }
  // membrane hotspot on the outer skin, top-back dome
  let top = null;
  for (let i = 0; i < pa.count; i++) {
    const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i);
    if (Math.abs(x - 0.03) < 0.012 && Math.abs(z + 0.05) < 0.012 && y > 0) { if (!top || y > top[1]) top = [x, y, z]; }
  }
  const hs = {
    membrane: { p: top, n: [0, 1, 0] },
    cytoplasm: { p: [0.03, -eps, 0.035], n: [0, 1, 0] },
    nucleus: { p: [nc[0] - 0.012, nc[1] + 0.027, -0.006], n: [0, 0.9, -0.43] },
    chromosomes: { p: nuc.chromoPoint.toArray(), n: [0, 1, 0] },
    mitochondria: { p: [0.058, 0, 0.05], n: [0, 1, 0] },
    vacuole: { p: [0.088, 0, 0.038], n: [0, 1, 0] },
  };
  return { root, hs };
}

async function exportGLB(root, file) {
  const scene = new THREE.Scene(); scene.add(root);
  const buf = await new GLTFExporter().parseAsync(scene, { binary: true });
  fs.writeFileSync(file, Buffer.from(buf));
  let tris = 0; root.traverse(o => { if (o.isMesh) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
  console.log(file, (buf.byteLength / 1024).toFixed(0) + ' KB', Math.round(tris) + ' tris');
}

const round = a => a.map(v => +v.toFixed(4));
const plant = await buildPlant();
await exportGLB(plant.root, OUT + '/plant_cell.glb');
seed = 11;
const animal = await buildAnimal();
await exportGLB(animal.root, OUT + '/animal_cell.glb');
const hs = {};
for (const [k, v] of Object.entries({ plant: plant.hs, animal: animal.hs })) {
  hs[k] = {}; for (const [n, d] of Object.entries(v)) hs[k][n] = { p: round(d.p), n: round(d.n) };
}
fs.writeFileSync('hotspots.json', JSON.stringify(hs, null, 1));
console.log(JSON.stringify(hs));
