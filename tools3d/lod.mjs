// Maakt de vier modellen voor de 3D-proef uit de twee bronmodellen van Andy's Mac (~/Claude/Sleerace/v3/models/).
// Gebruik (eenmalig, los van het spel):  npm i --no-save @gltf-transform/core @gltf-transform/functions meshoptimizer
//                                        node tools3d/lod.mjs <map met kid_sled.glb en kid_sled_brake.glb> docs/3d/assets
// hi = voor de speler (slee-onderdelen samengevoegd per materiaal); lo = voor de andere sleeën (kind uitgedund).
import { NodeIO } from '@gltf-transform/core';
import { flatten, join, weld, simplify, dedup, prune } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
await MeshoptSimplifier.ready;
const [src, out] = process.argv.slice(2), io = new NodeIO();
const count = (doc) => { let t = 0, p = 0; for (const m of doc.getRoot().listMeshes()) for (const pr of m.listPrimitives()) { t += (pr.getIndices() ? pr.getIndices().getCount() : pr.getAttribute('POSITION').getCount()) / 3; p++; } return `${Math.round(t)} driehoeken, ${p} onderdelen`; };
for (const [from, to, ratio] of [['kid_sled.glb', 'kid_sled_hi.glb', 0], ['kid_sled_brake.glb', 'kid_foot_hi.glb', 0], ['kid_sled.glb', 'kid_sled_lo.glb', 0.12], ['kid_sled_brake.glb', 'kid_foot_lo.glb', 0.12]]) {
  const doc = await io.read(`${src}/${from}`);
  await doc.transform(dedup(), flatten(), join({ keepNamed: false }), weld());
  if (ratio) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.01 }));
  await doc.transform(prune());
  await io.write(`${out}/${to}`, doc);
  console.log(to, count(doc));
}
