// Hangt de in Blender gebakken details (tools3d/blender/slee.py: houtnerf, geborsteld staal, gevlochten touw) aan de slee.
// De vier materialen blijven bestaan (Wood, WoodDark, RunnerMetal, Rope): het spel kleurt het hout om via de kleurfactor, de nerf zit in het plaatje.
// Gebruik: node tools3d/slee.mjs <map met slee_uv.glb en slee_*.png> <oude slee.glb, voor de kleuren> docs/assets
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, weld } from '@gltf-transform/functions';
import sharp from 'sharp';
import { statSync } from 'node:fs';
const [dir, old, out] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(`${dir}/slee_uv.glb`), ref = await io.read(old);
const was = {}; for (const m of ref.getRoot().listMaterials()) was[m.getName()] = { c: m.getBaseColorFactor(), r: m.getRoughnessFactor(), k: m.getMetallicFactor() };
const webp = (f, size, q) => sharp(f).resize(size, size).webp({ quality: q }).toBuffer();
// holtes (R), ruwheid (G), metaal (B = 0: het spel heeft geen spiegelbeeld van de omgeving, echt metaal zou zwart worden)
const ao = await sharp(`${dir}/slee_holtes.png`).resize(1024, 1024).extractChannel(0).raw().toBuffer(), rg = await sharp(`${dir}/slee_ruw.png`).resize(1024, 1024).extractChannel(0).raw().toBuffer();
const orm = Buffer.alloc(1024 * 1024 * 3); for (let i = 0; i < 1024 * 1024; i++) { orm[i * 3] = Math.min(255, 40 + ao[i] * 0.86); orm[i * 3 + 1] = rg[i]; orm[i * 3 + 2] = 0; }
const tex = (name, buf) => doc.createTexture(name).setImage(buf).setMimeType('image/webp');
const tCol = tex('kleur', await webp(`${dir}/slee_kleur.png`, 2048, 86)), tNor = tex('plooien', await webp(`${dir}/slee_plooien.png`, 1024, 86)), tOrm = tex('orm', await sharp(orm, { raw: { width: 1024, height: 1024, channels: 3 } }).webp({ quality: 84 }).toBuffer());
for (const m of doc.getRoot().listMaterials()) {
  const w = was[m.getName()] || was[m.getName().replace(/\.\d+$/, '')]; if (!w) console.warn('geen oude kleur voor', m.getName());
  const c = /metal/i.test(m.getName()) ? [0.42, 0.45, 0.5, 1] : w ? w.c : [1, 1, 1, 1], k = /wood/i.test(m.getName()) ? 1.32 : /rope/i.test(m.getName()) ? 1.25 : 1.15;   // de nerf maakt het plaatje wat donkerder: de kleur iets optillen
  m.setBaseColorTexture(tCol).setBaseColorFactor([Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k), 1]).setNormalTexture(tNor).setNormalScale(0.6)
    .setOcclusionTexture(tOrm).setOcclusionStrength(1).setMetallicRoughnessTexture(tOrm).setRoughnessFactor(1).setMetallicFactor(1).setEmissiveFactor([0, 0, 0]);
  console.log(m.getName(), c.map((v) => v.toFixed(2)).join(' '));
}
await doc.transform(weld(), prune({ keepAttributes: true }));
await io.write(`${out}/slee.glb`, doc);
let t = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) t += p.getIndices().getCount() / 3;
console.log('slee.glb', t, 'driehoeken,', Math.round(statSync(`${out}/slee.glb`).size / 1024), 'kB');
