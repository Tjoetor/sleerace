// De pistebeheerder in beeld (17 dec 2026): een mopperende man in een oranje pak op een sneeuwscooter, die je na een val terug op de piste zet.
// Hij is het model van het mannetje (het lichte, kid2_lo), groter gezet met een kleiner hoofd en in zijn eigen kleuren: dezelfde stof en dus
// dezelfde shader als de kinderen. Net als bij hen is er geen bewegend skelet: bij het laden wordt hij in een paar houdingen gezet (kid2.js).
// Scooter, snor en fluitje komen uit assets/beheerder.glb (Blender: tools3d/blender/beheerder.py) en delen de stof van de onderdelen uit de winkel.
// Alleen beeld: wanneer hij komt en wat hij doet staat in beheerder.js; aan het rijden zelf verandert hij niets.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { applyPose, bake, restPose } from './kid2.js';
import { gearEnv } from './gear3d.js';
export const PB_FILE = 'beheerder.glb';
// zijn kleuren (zones van look.js): oranje pak, donkere muts, grijs haar
export const PB_LOOK = { jas: '#ff5a0a', muts: '#1c2740', haar: '#b9b9b9', huid: '#f1c3a6', ogen: '#ffc928', broek: '#ff5a0a', sjaal: '#16181d', slee: '#c98a4b' };
// een volwassene uit het kindermodel: langere benen en armen, een langere romp en een kleiner hoofd (een bot schaalt alles wat eraan hangt mee)
const GROOT = { Spine02: 1.08, LeftUpLeg: 1.2, RightUpLeg: 1.2, LeftArm: 1.1, RightArm: 1.1, Head: 0.74 };
export const PB_SCALE = 1.3;                        // tegenover het model (een kind staat op 0,9)
export const PB_SEAT = new THREE.Vector3(0, 0.78, 0.66);   // waar zijn bekken komt, in het frame van de scooter (voorkant = -Z)
// Houdingen: lijst [bot, as, graden] zoals in kid2.js (x = naar links van het figuur, y = omhoog, z = naar voren).
const mirror = (pose) => pose.map(([b, ax, d]) => [b.startsWith('Left') ? 'Right' + b.slice(4) : b.startsWith('Right') ? 'Left' + b.slice(5) : b, ax, ax === 'x' ? d : -d]);
const BEEN = [['LeftUpLeg', 'x', -80], ['LeftUpLeg', 'z', 19], ['LeftLeg', 'x', 62], ['LeftLeg', 'z', 16], ['LeftFoot', 'x', 14]];   // de voet op de treeplank
const BENEN = [...BEEN, ...mirror(BEEN)];
const ROMP = [['Spine02', 'x', 9], ['Spine01', 'x', 7], ['Spine', 'x', 6], ['Head', 'x', -16]];
const ARM_STUUR = [['LeftArm', 'z', -24], ['LeftArm', 'x', -52], ['LeftForeArm', 'x', -63], ['LeftForeArm', 'y', -30]];   // de hand op het handvat
const STUUR2 = [...ARM_STUUR, ...mirror(ARM_STUUR)];
// omkijken naar het kind achter hem: romp en hoofd draaien naar rechts (over zijn rechterschouder), de linkerhand blijft aan het stuur
const OM = [['Spine02', 'x', 2], ['Spine02', 'y', -18], ['Spine01', 'y', -32], ['Spine', 'y', -32], ['Head', 'y', -58], ['Head', 'x', 6]];
export const PB_POSES = {
  rij: [...BENEN, ...ROMP, ...STUUR2],
  // fluiten: de rechterhand voor de mond, hoofd omhoog
  fluit: [...BENEN, ...OM, ...ARM_STUUR, ['RightArm', 'z', 6], ['RightArm', 'x', -141], ['RightArm', 'y', -16], ['RightForeArm', 'x', -128], ['RightForeArm', 'y', -2], ['RightForeArm', 'z', 8]],
  // met de vinger zwaaien: de rechterarm omhoog, twee standen die elkaar afwisselen
  vinger1: [...BENEN, ...OM, ...ARM_STUUR, ['RightArm', 'z', -52], ['RightArm', 'x', -20], ['RightForeArm', 'z', -58]],
  vinger2: [...BENEN, ...OM, ...ARM_STUUR, ['RightArm', 'z', -52], ['RightArm', 'x', -20], ['RightForeArm', 'z', -98]],
  // gooien: eerst beide armen omhoog (hij tilt het kind boven zijn hoofd), dan naar achter doorgezwaaid
  gooi1: [...BENEN, ['Spine02', 'x', -4], ['Spine01', 'y', -14], ['Spine', 'y', -14], ['Head', 'y', -20], ['LeftArm', 'z', 118], ['RightArm', 'z', -118], ['LeftForeArm', 'z', 30], ['RightForeArm', 'z', -30]],
  gooi2: [...BENEN, ['Spine02', 'x', -10], ['Spine01', 'y', -30], ['Spine', 'y', -30], ['Head', 'y', -40], ['LeftArm', 'z', 95], ['LeftArm', 'x', 55], ['RightArm', 'z', -95], ['RightArm', 'x', 55]],
};
// Het ingelezen bestand met scooter, snor en fluit klaarzetten: per stuk één vorm en samen één stof (dezelfde soort als de onderdelen uit de winkel).
export function prepareBeheerder(gltf, maxAniso = 1) {
  gltf.scene.updateMatrixWorld(true); const geo = {}; let mat = null;
  for (const node of gltf.scene.children) {
    const list = []; node.traverse((o) => { if (o.isMesh) { list.push(o.geometry.clone().applyMatrix4(o.matrixWorld)); if (!mat) mat = o.material; } });
    if (list.length) geo[node.name] = list.length === 1 ? list[0] : mergeGeometries(list);
  }
  if (!mat || !geo.scooter) throw new Error('beheerder: geen scooter');
  for (const t of [mat.map, mat.normalMap, mat.roughnessMap]) if (t) t.anisotropy = maxAniso;
  mat.envMap = gearEnv(); mat.envMapIntensity = 1.0; mat.transparent = false;
  return { geo, mat };
}
// De beheerder in al zijn houdingen als vaste vormen, in het frame van de scooter. kid = het ingelezen kindermodel (met skelet), B = prepareBeheerder().
// Geeft { lijf: { houding: vorm }, kop: { houding: vorm } (snor en fluit op hun plek), punt: { houding: { bot: plaats } } } (de handen, om iets vast te houden).
export function bakeBeheerder(kid, B, poses = PB_POSES, meet = ['LeftHand', 'RightHand']) {
  const root = kid.scene; let mesh = null; const bones = {}; root.traverse((o) => { if (o.isSkinnedMesh) mesh = o; if (o.isBone) bones[o.name] = o; });
  const lijf = {}, kop = {}, punt = {}, hip = new THREE.Vector3(), inv = new THREE.Matrix4(), v = new THREE.Vector3();
  const rot = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI), sc = new THREE.Vector3(PB_SCALE, PB_SCALE, PB_SCALE);
  for (const b in GROOT) if (bones[b]) bones[b].scale.setScalar(GROOT[b]);
  try {
    for (const k in poses) {
      const bm = {}; applyPose(root, poses[k]); const g = bake(root, mesh, bm);
      inv.copy(root.matrixWorld).invert(); bones.Hips.getWorldPosition(hip).applyMatrix4(inv);
      // het bekken op de zitplaats: draaien (hij kijkt naar -Z), schalen, en dan verschuiven
      const place = new THREE.Matrix4().compose(v.copy(hip).multiplyScalar(-PB_SCALE).applyQuaternion(rot).add(PB_SEAT), rot, sc);
      g.applyMatrix4(place); lijf[k] = g;
      const head = bm.Head.premultiply(place), bij = ['snor', 'fluit'].filter((n) => B && B.geo[n]).map((n) => B.geo[n].clone().applyMatrix4(head));
      if (bij.length) kop[k] = bij.length === 1 ? bij[0] : mergeGeometries(bij);
      punt[k] = {}; for (const n of meet) if (bones[n]) punt[k][n] = bones[n].getWorldPosition(new THREE.Vector3()).applyMatrix4(inv).applyMatrix4(place);
    }
  } finally { for (const b in GROOT) if (bones[b]) bones[b].scale.setScalar(1); restPose(root); }
  return { lijf, kop, punt };
}
