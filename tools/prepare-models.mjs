// One-time asset preparation; the website itself has no dependencies or build step.
// Usage: node tools/prepare-models.mjs /absolute/path/to/original/repository
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const source = process.argv[2];
if (!source) throw new Error('Pass the original repository path.');
const { EdgesGeometry } = await import(pathToFileURL(path.join(source, 'node_modules/three/build/three.module.js')));
const { OBJLoader } = await import(pathToFileURL(path.join(source, 'node_modules/three/examples/jsm/loaders/OBJLoader.js')));
const count = 32768;
let seed = 42;
const random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
for (const name of ['helmet', 'globe', 'old-well', 'code']) {
  const object = new OBJLoader().parse(fs.readFileSync(path.join(source, `src/assets/about/${name}.obj`), 'utf8'));
  // Convert each mesh to edge segments, applying the mesh's world transform first.
  const edges = [];
  object.updateMatrixWorld(true);
  object.traverse(child => {
    if (!child.isMesh) return;
    const geometry = child.geometry.clone().applyMatrix4(child.matrixWorld);
    const edgeGeometry = new EdgesGeometry(geometry, 1);
    edges.push(edgeGeometry.attributes.position.array);
    geometry.dispose();
  });
  const all = new Float32Array(edges.reduce((sum, edge) => sum + edge.length, 0));
  let offset = 0;
  for (const edge of edges) { all.set(edge, offset); offset += edge.length; }
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < all.length; i++) { const axis = i % 3; min[axis] = Math.min(min[axis], all[i]); max[axis] = Math.max(max[axis], all[i]); }
  const center = min.map((v, i) => (v + max[i]) / 2);
  const scale = 1.75 / Math.max(...max.map((v, i) => v - min[i]));
  // Pick a repeatable random point along a random edge for every particle.
  const points = new Int16Array(count * 3);
  for (let i = 0; i < count; i++) {
    const edge = Math.floor(random() * all.length / 6) * 6;
    const t = random();
    for (let axis = 0; axis < 3; axis++) points[i * 3 + axis] = Math.round((all[edge + axis] * (1 - t) + all[edge + axis + 3] * t - center[axis]) * scale * 32767);
  }
  // Classic script assets also work when index.html is opened through file://.
  // Quantized coordinates keep the downloadable model data small.
  const encoded = Buffer.from(points.buffer).toString('base64');
  fs.writeFileSync(`assets/models/${name}.js`, `window.portfolioModelReady('${name}','${encoded}');\n`);
  console.log(`${name}: ${Math.round(all.byteLength / 1024)} KB edges → ${Math.round(encoded.length / 1024)} KB point cloud`);
}
