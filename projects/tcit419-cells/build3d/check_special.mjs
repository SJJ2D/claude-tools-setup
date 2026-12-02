// Loads the two museum GLBs back with GLTFLoader and prints size, meshes, nodes and materials.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import fs from 'fs';
for (const f of ['nerve_cell', 'red_blood_cell']) {
  const file = `../site/cells/high/models/${f}.glb`;
  const buf = fs.readFileSync(file);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  await new Promise((res, rej) => new GLTFLoader().parse(ab, '', g => {
    const bb = new THREE.Box3().setFromObject(g.scene), s = bb.getSize(new THREE.Vector3());
    let meshes = 0, tris = 0; const mats = new Set(), names = [];
    g.scene.traverse(o => {
      if (o !== g.scene) names.push(o.name || '(unnamed)');
      if (o.isMesh) { meshes++; tris += o.geometry.index.count / 3; [].concat(o.material).forEach(m => mats.add(`${m.name}(r${m.roughness},m${m.metalness}${m.transparent ? ',transparent' : ''})`)); }
    });
    console.log(f, (buf.length / 1024).toFixed(0) + ' KB', 'size(cm)', (s.x * 100).toFixed(1), (s.y * 100).toFixed(1), (s.z * 100).toFixed(1), 'meshes', meshes, 'tris', tris);
    console.log('  nodes:', names.join(', '));
    console.log('  materials:', [...mats].join(', '));
    res();
  }, rej));
}
