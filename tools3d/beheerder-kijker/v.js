// de pistebeheerder op zijn scooter, zoals het spel hem opbouwt (beheerder3d.js). ?p=houding&v=standpunten&f=bestand (vorm = zonder plaatjes)
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { REF, bakeAll } from '../../sleerace/src/kid2.js';
import { lookMaterial2, DEFAULT } from '../../sleerace/src/look.js';
import { gearMat } from '../../sleerace/src/gear3d.js';
import { prepareBeheerder, bakeBeheerder, PB_LOOK, PB_POSES } from '../../sleerace/src/beheerder3d.js';
const q = new URLSearchParams(location.search), poses = (q.get('p') || 'rij').split('.');
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(innerWidth, innerHeight); document.body.appendChild(r.domElement);
r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
const sc = new THREE.Scene(); sc.background = new THREE.Color(q.get('bg') ? +('0x' + q.get('bg')) : 0xdfe6f2);
sc.add(new THREE.HemisphereLight(0x86a8ff, 0xe9e4ee, 1.5)); const d = new THREE.DirectionalLight(0xffc988, +q.get('zon') || 5.5); d.position.set(-3, 5, -4); d.castShadow = true; d.shadow.mapSize.set(2048, 2048);
Object.assign(d.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 }); d.shadow.bias = -0.0005; sc.add(d);
if (!q.has('geengrond')) { const gnd = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshLambertMaterial({ color: 0xf4f7fc })); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; sc.add(gnd); }
const L = new GLTFLoader();
const VIEWS = { rond: [[-2.6, 1.5, -3.0, 0, 0.7, 0], [3.6, 1.2, 0.2, 0, 0.7, 0], [2.2, 1.6, 3.4, 0, 0.7, 0.2], [0.01, 5.5, 0.2, 0, 0.5, 0.1]],
  mooi: [[-2.5, 1.45, -3.1, 0, 0.72, 0]], voor: [[-0.9, 1.3, -3.6, 0, 0.8, 0]], zij: [[3.9, 1.1, 0.1, 0, 0.7, 0.1]], spel: [[0.4, 2.2, 6.5, 0, 0.9, 0]],
  kop: [[-0.75, 1.95, -1.1, 0, 1.75, 0.2], [0.9, 1.8, -0.5, 0, 1.75, 0.2]], duo: [[-3.4, 1.7, -4.4, 0.7, 0.85, 0.2]], duo2: [[3.6, 1.9, 5.2, 0.7, 0.85, 0.2]], achter: [[1.6, 1.7, 3.6, 0, 0.9, 0.2]] };
const FLAT = { Kap: 0xff5a0a, Chassis: 0x18181a, Rups: 0x101012, Zadel: 0x1a1a1e, Ruit: 0x223044, Lamp: 0xfff2c0, Ski: 0x202024, Veer: 0xffc020, Koffer: 0xc01818, Zwaai: 0xff7a00, Staal: 0xa0a4aa, Rubber: 0x0c0c0e, Snor: 0xb8b4ac, Fluit: 0xc01010 };
Promise.all([L.loadAsync('assets/kid2_lo.glb'), new THREE.TextureLoader().loadAsync('assets/kid2_mask.png'), L.loadAsync(q.get('f') || 'bl/beheerder_vorm.glb'), q.has('kind') ? L.loadAsync('assets/kid2_hi.glb') : null, q.has('kind') ? L.loadAsync('assets/slee.glb') : null]).then(([k, m, bg, kh, sl]) => {
  m.flipY = false; m.magFilter = m.minFilter = THREE.NearestFilter; m.generateMipmaps = false; m.colorSpace = THREE.NoColorSpace; m.needsUpdate = true;
  const vorm = !bg.scene.children.some((n) => { let t = false; n.traverse((o) => { if (o.isMesh && o.material.map) t = true; }); return t; });
  let kmat = null; k.scene.traverse((o) => { if (o.isSkinnedMesh) kmat = o.material; });
  const look = { ...PB_LOOK }; for (const key of Object.keys(look)) if (q.get(key)) look[key] = '#' + q.get(key);
  const lm = lookMaterial2(kmat, look, m, REF);
  const groups = [];
  if (q.has('fit')) {   // armen en benen passend maken: zoekt de hoeken waarbij hand en voet op hun doel komen
    const doel = { LeftHand: new THREE.Vector3(-0.32, 1.0, 0.2), LeftFoot: new THREE.Vector3(-0.34, +(q.get('vy') || 0.33), +(q.get('vz') || 0.12)) };
    const vast = [['Spine02', 'x', 9], ['Spine01', 'x', 7], ['Spine', 'x', 6]];
    let a = (q.get('fit') || '-32,-58,-12,-22,-30,-74,17,82,0').split(',').map(Number);
    const mk = (a) => [...vast, ['LeftArm', 'z', a[0]], ['LeftArm', 'x', a[1]], ['LeftArm', 'y', a[2]], ['LeftForeArm', 'x', a[3]], ['LeftForeArm', 'y', a[4]], ['LeftUpLeg', 'x', a[5]], ['LeftUpLeg', 'z', a[6]], ['LeftLeg', 'x', a[7]], ['LeftLeg', 'z', a[8]]];
    const err = (a) => { const p = bakeBeheerder(k, null, { t: mk(a) }, ['LeftHand', 'LeftFoot']).punt.t; return p.LeftHand.distanceTo(doel.LeftHand) + p.LeftFoot.distanceTo(doel.LeftFoot) + 0.0004 * Math.abs(a[2]) + 0.0004 * Math.abs(a[4]) + 0.004 * Math.max(0, a[6] - 22) + 0.004 * Math.max(0, Math.abs(a[8]) - 25); };
    let e = err(a), stap = 8;
    for (let it = 0; it < 60 && stap > 0.4; it++) { let beter = false; for (let i = 0; i < a.length; i++) for (const s of [stap, -stap]) { const b2 = a.slice(); b2[i] += s; const e2 = err(b2); if (e2 < e - 1e-5) { a = b2; e = e2; beter = true; } } if (!beter) stap /= 2; }
    const p = bakeBeheerder(k, null, { t: mk(a) }, ['LeftHand', 'LeftFoot', 'Hips', 'Head']).punt.t;
    console.log('#fit ' + a.map((x) => Math.round(x)).join(',') + ' fout ' + e.toFixed(3) + ' ' + JSON.stringify(p, (k2, v) => typeof v === 'number' ? +v.toFixed(3) : v));
  }
  poses.forEach((pose, pi) => {
    const G = new THREE.Group(); G.position.x = (pi - (poses.length - 1) / 2) * 2.6; sc.add(G); groups.push(G);
    let B = null;
    if (vorm) {   // zonder plaatjes: elke stof een egale kleur
      const sco = bg.scene.clone(true); sco.traverse((o) => { if (o.isMesh) { o.material = new THREE.MeshStandardMaterial({ color: FLAT[o.material.name] || 0x888888, roughness: 0.5, metalness: /Staal/.test(o.material.name) ? 0.8 : 0 }); o.castShadow = o.receiveShadow = true; } });
      const geo = {}; bg.scene.updateMatrixWorld(true); for (const n of bg.scene.children) n.traverse((o) => { if (o.isMesh && (n.name === 'snor' || n.name === 'fluit')) geo[n.name] = o.geometry.clone().applyMatrix4(o.matrixWorld); });
      B = { geo }; sco.children.filter((n) => n.name !== 'scooter').forEach((n) => { n.visible = false; }); G.add(sco);
    } else { B = prepareBeheerder(bg, 8); const s = new THREE.Mesh(B.geo.scooter, gearMat(B.mat, '#ffffff')); s.castShadow = s.receiveShadow = true; G.add(s); }
    const b = bakeBeheerder(k, B, PB_POSES);
    const body = new THREE.Mesh(b.lijf[pose], lm); body.castShadow = body.receiveShadow = true; G.add(body);
    if (b.kop[pose]) { const kop = new THREE.Mesh(b.kop[pose], vorm ? new THREE.MeshStandardMaterial({ color: FLAT.Snor, roughness: 0.9 }) : gearMat(B.mat, '#ffffff')); kop.castShadow = true; G.add(kop); if (pi === 0) { b.kop[pose].computeBoundingBox(); window.kopC = b.kop[pose].boundingBox.getCenter(new THREE.Vector3()); console.log('#kop ' + JSON.stringify(window.kopC) + ' punt ' + JSON.stringify(b.punt[pose])); } }
    if (kh && pi === 0) {   // een kind op zijn slee ernaast, voor de maat
      const kb = bakeAll(kh), kg = new THREE.Group(); kg.position.set(1.75, 0, 0.5); G.add(kg);
      let km = null; kh.scene.traverse((o) => { if (o.isSkinnedMesh) km = o.material; });
      const kid = new THREE.Mesh(kb.geo.S, km); kid.position.y = 0.06; kid.castShadow = true; kg.add(kid); const s2 = sl.scene.clone(true); s2.position.y = 0.06; s2.traverse((o) => { if (o.isMesh) o.castShadow = true; }); kg.add(s2);
    }
  });
  r.setScissorTest(true);
  if (q.get('v') === 'kop' && window.kopC) { const c = window.kopC; VIEWS.kop = [[c.x - 0.75, c.y + 0.25, c.z - 1.3, c.x, c.y + 0.05, c.z], [c.x + 1.2, c.y + 0.1, c.z - 0.5, c.x, c.y + 0.05, c.z], [c.x - 0.02, c.y + 0.05, c.z - 1.6, c.x, c.y + 0.05, c.z]]; }
  const views = VIEWS[q.get('v') || 'rond'], w = innerWidth / views.length;
  views.forEach((p, i) => { const cam = new THREE.PerspectiveCamera(+q.get('fov') || 30, w / innerHeight, 0.01, 100); cam.position.set(p[0], p[1], p[2]); cam.lookAt(p[3], p[4], p[5]); r.setViewport(i * w, 0, w, innerHeight); r.setScissor(i * w, 0, w, innerHeight); r.render(sc, cam); });
  window.done = true;
}).catch((e) => { console.log('#fout ' + e.message); window.done = true; });
