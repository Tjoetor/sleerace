// Hangt de in Blender gebakken plaatjes (tools3d/blender/onderdelen.py) aan de onderdelen uit de winkel en schrijft docs/assets/onderdelen.glb.
// Eén stof voor alles: kleur (in de alfa: 128 = hier legt het spel de kleur van het kind, 255 = vaste kleur), plooien, en holtes+ruwheid+metaal.
// Elk onderdeel (slee1..3, hoofd1..3, boot1..3) wordt één stuk: één tekenopdracht per onderdeel.
// Gebruik: node tools3d/onderdelen.mjs <map met onderdelen_uv.glb en onderdelen_*.png> docs/assets [naam]
// naam = kerst: het kerstmanpak (tools3d/blender/kerst.py) wordt docs/assets/kerst.glb, met kleinere plaatjes (1024 / 512).
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, weld, join } from '@gltf-transform/functions';
import sharp from 'sharp';
import { statSync } from 'node:fs';
const [dir, out, NAAM = 'onderdelen'] = process.argv.slice(2), N = NAAM === 'kerst' ? 1024 : 2048, S = N / 2;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS), doc = await io.read(`${dir}/${NAAM}_uv.glb`);
const gray = (f, size) => sharp(`${dir}/${NAAM}_${f}.png`).resize(size, size).extractChannel(0).raw().toBuffer();
const col = await sharp(`${dir}/${NAAM}_kleur.png`).resize(N, N).removeAlpha().raw().toBuffer(), aoN = await gray('holtes', N), tint = await gray('tint', N);
const rgba = Buffer.alloc(N * N * 4);
for (let i = 0; i < N * N; i++) {
  const k = 0.62 + 0.38 * aoN[i] / 255;   // de schaduw in de naden zit ook een beetje in de kleur: in volle zon blijft een naad anders te licht
  rgba[i * 4] = col[i * 3] * k; rgba[i * 4 + 1] = col[i * 3 + 1] * k; rgba[i * 4 + 2] = col[i * 3 + 2] * k; rgba[i * 4 + 3] = 255 - Math.round(tint[i] / 2);
}
const ao = await gray('holtes', S), rg = await gray('ruw', S), mt = await gray('metaal', S), orm = Buffer.alloc(S * S * 3);
for (let i = 0; i < S * S; i++) { orm[i * 3] = Math.min(255, 50 + ao[i] * 0.82); orm[i * 3 + 1] = rg[i]; orm[i * 3 + 2] = mt[i]; }
const tex = (name, buf) => doc.createTexture(name).setImage(buf).setMimeType('image/webp');
const tCol = tex('kleur', await sharp(rgba, { raw: { width: N, height: N, channels: 4 } }).webp({ quality: 82, alphaQuality: 100 }).toBuffer());
const tNor = tex('plooien', await sharp(`${dir}/${NAAM}_plooien.png`).resize(S, S).webp({ quality: 86 }).toBuffer());
const tOrm = tex('orm', await sharp(orm, { raw: { width: S, height: S, channels: 3 } }).webp({ quality: 84 }).toBuffer());
const root = doc.getRoot(), one = doc.createMaterial('Onderdelen').setBaseColorTexture(tCol).setBaseColorFactor([1, 1, 1, 1]).setNormalTexture(tNor).setNormalScale(0.7)
  .setOcclusionTexture(tOrm).setOcclusionStrength(1).setMetallicRoughnessTexture(tOrm).setRoughnessFactor(1).setMetallicFactor(1).setAlphaMode('OPAQUE').setDoubleSided(false);
for (const m of root.listMeshes()) for (const p of m.listPrimitives()) p.setMaterial(one);
await doc.transform(join({ keepNamed: true }), weld(), prune({ keepAttributes: true }));
await io.write(`${out}/${NAAM}.glb`, doc);
for (const n of root.listNodes()) { const m = n.getMesh(); if (m) console.log(n.getName(), m.listPrimitives().length, 'stuk,', m.listPrimitives().reduce((a, p) => a + p.getIndices().getCount() / 3, 0), 'driehoeken'); }
for (const t of root.listTextures()) console.log('  plaatje', t.getName(), Math.round(t.getImage().byteLength / 1024), 'kB');
console.log(`${NAAM}.glb`, Math.round(statSync(`${out}/${NAAM}.glb`).size / 1024), 'kB');
