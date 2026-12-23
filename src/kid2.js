// Nieuw mannetje (16 dec 2026): één model met skelet (Higgsfield/Meshy, A-houding, kijkt naar +Z, links = +X, 1,7 hoog),
// gemaakt naar het kind van het welkomscherm: donsjas met kap, gebreide muts, skibril, sjaal, bontlaarzen.
// Het spel tekent geen bewegend skelet: bij het laden wordt het model in een paar houdingen gezet (zitten, voet links/rechts uit, beide voeten uit)
// en elke houding wordt één keer omgerekend naar een gewone, vaste vorm. Zo kost een sleeër tijdens het rijden niets extra.
// Een houding = lijst [bot, as, graden]; de as is die van het model (x = naar links van het kind, y = omhoog, z = naar voren), in volgorde toegepast.
import * as THREE from 'three';
const AX = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
const LEGS = [
  ['LeftUpLeg', 'x', -96], ['RightUpLeg', 'x', -96], ['LeftUpLeg', 'z', 5], ['RightUpLeg', 'z', -5],
  ['LeftLeg', 'x', 34], ['RightLeg', 'x', 34], ['LeftFoot', 'x', 12], ['RightFoot', 'x', 12],
];
const BODY = [
  ['Hips', 'x', -6], ['Spine', 'x', 8], ['Spine01', 'x', 5], ['Head', 'x', -6],
  ['LeftArm', 'z', -35], ['RightArm', 'z', 35], ['LeftArm', 'x', -50], ['RightArm', 'x', -50], ['LeftArm', 'y', -15], ['RightArm', 'y', 15],
  ['LeftForeArm', 'x', -45], ['RightForeArm', 'x', -45], ['LeftForeArm', 'y', -40], ['RightForeArm', 'y', 40],
];
// één been opzij van de slee, hak in de sneeuw (links; rechts is het spiegelbeeld)
const OUT = [['LeftUpLeg', 'x', -72], ['LeftUpLeg', 'y', 40], ['LeftLeg', 'x', 62], ['LeftFoot', 'x', -20]];
const mirror = (pose) => pose.map(([b, ax, d]) => [b.startsWith('Left') ? 'Right' + b.slice(4) : b.startsWith('Right') ? 'Left' + b.slice(5) : b, ax, ax === 'x' ? d : -d]);
const leg = (pose, side) => pose.filter(([b]) => b.startsWith(side) && /Leg|Foot/.test(b));
const SIT = [...BODY, ...LEGS];
const LEFT = [...BODY, ['Spine', 'z', -5], ...leg(LEGS, 'Right'), ...OUT];
// Crash (16 dec): het kind vliegt van de slee als een lappenpop. Geen bewegend skelet: vier vaste houdingen die elkaar snel afwisselen
// terwijl het lijf tuimelt (ster, languit met de armen omhoog, en twee keer "één arm en één knie omhoog", links en rechts).
const STAR = [['LeftArm', 'z', 78], ['RightArm', 'z', -78], ['LeftUpLeg', 'z', 32], ['RightUpLeg', 'z', -32], ['Head', 'x', -12]];
const LONG = [['LeftArm', 'z', 128], ['RightArm', 'z', -128], ['LeftUpLeg', 'z', 7], ['RightUpLeg', 'z', -7]];
const FLAIL = [['LeftArm', 'z', 115], ['RightArm', 'z', 22], ['RightArm', 'x', -40], ['LeftUpLeg', 'x', -75], ['LeftLeg', 'x', 85], ['RightUpLeg', 'x', 28], ['RightLeg', 'x', 45], ['Spine', 'z', 8]];
// Aan een liaan (23 dec): op de slee, allebei de armen recht omhoog aan het touw, de benen wat hoger
const HANG = [['Hips', 'x', -10], ['Spine', 'x', -4], ['Head', 'x', -10], ['LeftArm', 'z', 128], ['RightArm', 'z', -128], ['LeftArm', 'x', -14], ['RightArm', 'x', -14], ['LeftForeArm', 'z', 26], ['RightForeArm', 'z', -26], ...LEGS];
export const CRASH = ['X', 'Z', 'Y', 'W'];   // in deze volgorde wisselen ze af
export const POSES = { S: SIT, L: LEFT, R: mirror(LEFT), B: [...BODY, ...OUT, ...mirror(OUT)], X: STAR, Y: LONG, Z: FLAIL, W: mirror(FLAIL), H: HANG };
// hoe licht elke kleurzone van de textuur van zichzelf is (uit het zone-script, zie tools3d/kid2.mjs); nodig om een gekozen kleur even licht te maken
export const REF = { jas: 0.228, muts: 0.615, haar: 0.237, huid: 0.559, ogen: 0.265, broek: 0.235, sjaal: 0.365 };
// plaats in het frame van de slee (voorkant = -Z, zitvlak op ±0,27): draaien, schalen, verschuiven
export const PLACE = { scale: 0.9, y: -0.3, z: 0.02 };
export function restPose(root) { root.traverse((o) => { if (o.isBone) { if (!o.userData.rest) o.userData.rest = o.quaternion.clone(); else o.quaternion.copy(o.userData.rest); } }); }
export function applyPose(root, pose) {
  restPose(root); const bones = {}; root.traverse((o) => { if (o.isBone) bones[o.name] = o; });
  const pq = new THREE.Quaternion(), d = new THREE.Quaternion();
  for (const [name, ax, deg] of pose) {
    const b = bones[name]; if (!b) continue;
    root.updateMatrixWorld(true); b.parent.getWorldQuaternion(pq); d.setFromAxisAngle(AX[ax], deg * Math.PI / 180);
    b.quaternion.premultiply(pq.clone().invert().multiply(d).multiply(pq));
  }
  root.updateMatrixWorld(true);
}
// de huid in de huidige houding omrekenen naar een vaste vorm (posities en normalen), in het assenstelsel van `root`
export const GEAR_BONES = ['Head', 'LeftFoot', 'RightFoot', 'Spine02', 'LeftForeArm', 'RightForeArm'];   // hier hangen helm, bril, boots en het kerstpak aan (gear3d.js)
export function bake(root, mesh, bonesOut) {
  root.updateMatrixWorld(true); mesh.skeleton.update();
  const g = mesh.geometry, P = g.attributes.position, N = g.attributes.normal, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, n = P.count;
  const bm = mesh.skeleton.boneMatrices, nb = mesh.skeleton.bones.length, M = [], tmp = new THREE.Matrix4();
  const toRoot = new THREE.Matrix4().copy(root.matrixWorld).invert().multiply(mesh.matrixWorld);
  for (let i = 0; i < nb; i++) { tmp.fromArray(bm, i * 16); M.push(new THREE.Matrix4().copy(toRoot).multiply(mesh.bindMatrixInverse).multiply(tmp).multiply(mesh.bindMatrix)); }
  if (bonesOut) mesh.skeleton.bones.forEach((bn, i) => { if (GEAR_BONES.includes(bn.name)) bonesOut[bn.name] = M[i].clone(); });   // waar een punt dat helemaal aan dit bot hangt terechtkomt
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), v = new THREE.Vector3(), a = new THREE.Vector3(), nv = new THREE.Vector3(), an = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    a.set(0, 0, 0); an.set(0, 0, 0);
    for (let k = 0; k < 4; k++) {
      const w = SW.getComponent(i, k); if (!w) continue; const m = M[SI.getComponent(i, k)];
      v.fromBufferAttribute(P, i).applyMatrix4(m); a.addScaledVector(v, w);
      nv.fromBufferAttribute(N, i).transformDirection(m); an.addScaledVector(nv, w);
    }
    an.normalize(); pos.set([a.x, a.y, a.z], i * 3); nor.set([an.x, an.y, an.z], i * 3);
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); o.setAttribute('uv', g.attributes.uv); o.setIndex(g.index);
  return o;
}
// alle houdingen als vaste vormen, klaar om op de slee te zetten
export function bakeAll(gltf) {
  const root = gltf.scene; let mesh = null; root.traverse((o) => { if (o.isSkinnedMesh) mesh = o; });
  const place = new THREE.Matrix4().compose(new THREE.Vector3(0, PLACE.y, PLACE.z), new THREE.Quaternion().setFromAxisAngle(AX.y, Math.PI), new THREE.Vector3(PLACE.scale, PLACE.scale, PLACE.scale));
  const out = {}, bones = {}, hip = new THREE.Vector3(), inv = new THREE.Matrix4(); let hips = null, seat = null; root.traverse((o) => { if (o.isBone && o.name === 'Hips') hips = o; });
  for (const k in POSES) {
    const bm = {}; applyPose(root, POSES[k]); const g = bake(root, mesh, bm); g.applyMatrix4(place); for (const b in bm) bm[b].premultiply(place);
    // waar het bekken zit in het frame van de slee; de crashhoudingen draaien rond hun bekken, niet rond de zitplaats
    if (hips) {
      hips.getWorldPosition(hip).applyMatrix4(inv.copy(root.matrixWorld).invert()).applyMatrix4(place); if (k === 'S') seat = hip.clone();
      if (CRASH.includes(k)) { g.translate(-hip.x, -hip.y, -hip.z); const sh = new THREE.Matrix4().makeTranslation(-hip.x, -hip.y, -hip.z); for (const b in bm) bm[b].premultiply(sh); }
    }
    out[k] = g; bones[k] = bm;
  }
  // bones[houding][bot] = waar een onderdeel dat in de rusthouding op dat bot gemaakt is (helm, bril, boots) in die houding staat; rest = de vorm in rust
  restPose(root); return { geo: out, mat: mesh.material, seat: seat || new THREE.Vector3(0, 0.4, 0), bones, rest: mesh.geometry };
}
// Wie een helm draagt, heeft geen muts: de driehoeken van de muts (en van het haar erboven) vallen weg, anders steekt de pompon door de helm.
// De zones staan in het masker (look.js: 2 = muts, 3 = haar). mask = { data: RGBA-pixels, size }. Geeft de nieuwe lijst van driehoeken.
export const HAIR_CUT = 1.31;   // haar boven deze hoogte (rusthouding, meter) zit onder de helm
export function hatless(rest, mask) {
  const P = rest.attributes.position, U = rest.attributes.uv, ix = rest.index.array, N = mask.size, out = [], px = (x) => Math.min(N - 1, Math.max(0, Math.floor(x * N)));
  for (let t = 0; t < ix.length; t += 3) {
    const a = ix[t], b = ix[t + 1], c = ix[t + 2];
    const z = Math.round(mask.data[(px((U.getY(a) + U.getY(b) + U.getY(c)) / 3) * N + px((U.getX(a) + U.getX(b) + U.getX(c)) / 3)) * 4] / 32);
    if (z === 2 || (z === 3 && (P.getY(a) + P.getY(b) + P.getY(c)) / 3 > HAIR_CUT)) continue;
    out.push(a, b, c);
  }
  return out;
}
