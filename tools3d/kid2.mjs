// Maakt de spelmodellen van het mannetje uit het bronmodel met skelet (Higgsfield/Meshy, A-houding):
//   kid2_hi.glb = voor de speler en de karaktermaker (alle driehoeken; kleur en plooien 2048, glans 512)
//   kid2_lo.glb = voor de andere sleeën (uitgedund, alleen kleur 512)
//   slee.glb    = de slee met touw, los van het oude kind (uit kid_sled_hi.glb)
// Het skelet blijft erin: het spel zet het kind bij het laden zelf in de houdingen (src/kid2.js).
// Gebruik (eenmalig, los van het spel):
//   npm i --no-save @gltf-transform/core @gltf-transform/functions @gltf-transform/extensions meshoptimizer sharp
//   node tools3d/kid2.mjs <bron.glb> docs/assets [driehoeken voor lo, standaard 9000]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, simplify, prune, textureCompress } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import { statSync } from 'node:fs';
await MeshoptSimplifier.ready;
const [src, out, loTris = '9000'] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const tris = (doc) => { let t = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) t += p.getIndices().getCount() / 3; return Math.round(t); };
const done = (to, doc) => console.log(to, tris(doc), 'driehoeken,', Math.round(statSync(`${out}/${to}`).size / 1024), 'kB');
for (const [to, target] of [['kid2_hi.glb', 0], ['kid2_lo.glb', +loTris]]) {
  const doc = await io.read(src), root = doc.getRoot();
  for (const a of root.listAnimations()) a.dispose();                                   // de meegeleverde beweging is niet nodig
  for (const m of root.listMeshes()) for (const p of m.listPrimitives()) p.setAttribute('TANGENT', null);
  for (const m of root.listMaterials()) {
    m.setMetallicFactor(0).setEmissiveTexture(null).setEmissiveFactor([0, 0, 0]).setDoubleSided(false);   // stof en wol: geen metaal; de glans (ruwheid) blijft
    if (target) m.setNormalTexture(null).setMetallicRoughnessTexture(null).setRoughnessFactor(0.7);        // ver weg zie je plooien en glans toch niet
  }
  await doc.transform(weld());
  if (target) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: target / tris(doc), error: 0.01 }));
  await doc.transform(prune({ keepAttributes: false }));
  const big = target ? 512 : 2048;   // 16 dec: de speler van dichtbij (camera vlak achter het kind): volle scherpte van het bronmodel
  await doc.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /baseColor|normal/, resize: [big, big], quality: 88 }),
    textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /metallicRoughness/, resize: [512, 512], quality: 80 }));
  await io.write(`${out}/${to}`, doc); done(to, doc);
}
{ // de slee apart: alles behalve het oude kind (het enige onderdeel met een textuur)
  const doc = await io.read(`${out}/kid_sled_hi.glb`);
  for (const n of doc.getRoot().listNodes()) { const m = n.getMesh(); if (m && m.listPrimitives().some((p) => p.getMaterial() && p.getMaterial().getBaseColorTexture())) n.setMesh(null); }
  await doc.transform(prune());
  await io.write(`${out}/slee.glb`, doc); done('slee.glb', doc);
}
