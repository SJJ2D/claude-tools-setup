import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import fs from 'fs';
for (const f of ['plant_cell','animal_cell']) {
  const buf = fs.readFileSync(`../site/cells/ar/models/${f}.glb`);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  await new Promise((res, rej) => new GLTFLoader().parse(ab, '', g => {
    const bb = new THREE.Box3().setFromObject(g.scene); const s = bb.getSize(new THREE.Vector3());
    let meshes = 0, mats = new Set(); g.scene.traverse(o => { if (o.isMesh) { meshes++; [].concat(o.material).forEach(m => mats.add(m.name)); } });
    console.log(f, 'size(cm)', (s.x*100).toFixed(1), (s.y*100).toFixed(1), (s.z*100).toFixed(1), 'meshes', meshes, 'top nodes:', g.scene.children[0].name, g.scene.children[0].children.map(c=>c.name).join(','));
    console.log('  materials:', [...mats].join(','));
    res();
  }, rej));
}
