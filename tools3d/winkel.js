import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
// Tekent de 3D-plaatjes van de winkel (docs/assets/winkel/*.webp). Draaien: node tools3d/winkel.mjs
// De slee is het echte model uit het spel in andere kleuren; boots, helmen, muts en skibril zijn hier uit eenvoudige vormen opgebouwd.
const W = 480, H = 320;
const ren = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); ren.setSize(W, H); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.15;
const M = (c, r = 0.6, m = 0, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...extra });
function shot(obj, az = 0.75, el = 0.42, zoom = 1) {
  const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xdfeeff, 0x56677a, 1.5));
  const d = new THREE.DirectionalLight(0xfff2dc, 3.2); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.radius = 6; sc.add(d);
  const rim = new THREE.DirectionalLight(0x8fd0ff, 1.6); sc.add(rim);
  const box = new THREE.Box3().setFromObject(obj), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3()), R = s.length() / 2;
  obj.position.sub(c); obj.position.y += s.y / 2; sc.add(obj); obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const fl = new THREE.Mesh(new THREE.CircleGeometry(R * 3, 48), new THREE.ShadowMaterial({ opacity: 0.4 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl);
  d.position.set(R * 1.5, R * 3, R * 2); rim.position.set(-R * 2, R, -R * 2);
  Object.assign(d.shadow.camera, { left: -R * 1.6, right: R * 1.6, top: R * 1.6, bottom: -R * 1.6, near: 0.01, far: R * 8 }); d.shadow.camera.updateProjectionMatrix(); d.shadow.bias = -0.0005;
  const cam = new THREE.PerspectiveCamera(28, W / H, 0.01, 100), dist = R / Math.sin(14 * Math.PI / 180) * 0.82 / zoom;
  cam.position.set(Math.sin(az) * Math.cos(el) * dist, s.y / 2 + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist); cam.lookAt(0, s.y * 0.45, 0);
  ren.render(sc, cam); return ren.domElement.toDataURL('image/webp', 0.9);
}
// ---------- slee (echte model uit het spel) ----------
const gltf = await new GLTFLoader().loadAsync('/assets/kid_sled_hi.glb'); gltf.scene.updateMatrixWorld(true);
function sled({ wood, dark, runner, sx = 1, sz = 1, sy = 1, runW = 1 }) {
  const g = new THREE.Group();
  gltf.scene.traverse((o) => { if (!o.isMesh || o.material.map || /rope/i.test(o.material.name)) return;
    const geo = o.geometry.clone().applyMatrix4(o.matrixWorld), n = o.material.name; let m = o.material.clone();
    if (n === 'RunnerMetal') { m = M(runner.c, runner.r ?? 0.3, runner.m ?? 0.8, runner.e ? { emissive: runner.e, emissiveIntensity: 0.35 } : {}); if (runW !== 1) { geo.computeBoundingBox(); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), sgn = Math.sign(x), ax = Math.abs(x); const c0 = Math.max(Math.abs(geo.boundingBox.min.x), geo.boundingBox.max.x) - 0.02; p.setX(i, sgn * (c0 + (ax - c0) * runW)); } } }
    else if (n === 'Wood') m.color.set(wood); else if (n === 'WoodDark') m.color.set(dark);
    g.add(new THREE.Mesh(geo, m)); });
  g.scale.set(sx, sy, sz); return g;
}
// ---------- boots ----------
function boot(o) {
  const g = new THREE.Group(), ex = (pts, depth, bev, mat, z0 = 0) => { const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 5, curveSegments: 12 }); const m = new THREE.Mesh(geo, mat); m.position.z = z0 - depth / 2; g.add(m); return m; };
  const body = new THREE.Shape(); body.moveTo(0.02, 0.16); body.lineTo(-0.04, 1.0); body.lineTo(0.46, 1.0); body.quadraticCurveTo(0.46, 0.56, 0.62, 0.52); body.quadraticCurveTo(1.16, 0.46, 1.2, 0.16); body.lineTo(0.02, 0.16);
  const bm = new THREE.Mesh(new THREE.ExtrudeGeometry(body, { depth: 0.3, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 6, curveSegments: 16 }), M(o.c, 0.55)); bm.position.z = -0.15; g.add(bm);
  ex([[-0.08, 0], [-0.08, 0.16 + (o.sole || 0)], [1.3, 0.16 + (o.sole || 0)], [1.32, 0.06], [1.24, 0]], 0.36, 0.05, M(o.soleC || 0x1b1f27, 0.8));
  if (o.sole) bm.position.y = o.sole;
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.11, 12, 28), M(o.cuff || 0xf4f1ea, 0.95)); cuff.rotation.x = Math.PI / 2; cuff.scale.set(1.05, 0.85, 1); cuff.position.set(0.21, 1.03 + (o.sole || 0), 0); g.add(cuff);
  for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.3, 4, 8), M(o.lace || 0xffc928, 0.5)); l.rotation.x = Math.PI / 2; l.position.set(0.52 + i * 0.03, 0.9 - i * 0.14 + (o.sole || 0), 0); l.scale.z = 1; g.add(l); }
  if (o.fin) { const f = ex([[0, 0], [0.5, 0], [0.12, 0.34]], 0.03, 0.012, M(o.fin, 0.35, 0.3)); f.position.set(0.5, 0.2, 0.23); f.rotation.y = 0; const f2 = f.clone(); f2.position.z = -0.23 - 0.03; g.add(f2); }
  if (o.spikes) for (let i = 0; i < 5; i++) for (const z of [-0.12, 0.12]) { const s = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 10), M(0xd7dde6, 0.25, 0.9)); s.rotation.x = Math.PI; s.position.set(0.05 + i * 0.28, -0.1, z); g.add(s); }
  if (o.ridge) for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.09, 0.5), M(o.ridge, 0.7)); b.position.set(0.02 + i * 0.235, 0.0, 0); g.add(b); }
  return g;
}
function boots(o) { const g = new THREE.Group(), a = boot(o), b = boot(o); a.position.z = 0.34; b.position.set(-0.22, 0, -0.34); b.rotation.y = 0.22; a.rotation.y = -0.08; g.add(a, b); return g; }
// ---------- hoofd ----------
function muts(c, pom) { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.SphereGeometry(0.5, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), M(c, 0.95)); d.scale.y = 1.15; g.add(d);
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.11, 14, 40), M(c, 0.95)); cuff.rotation.x = Math.PI / 2; cuff.scale.z = 1.3; g.add(cuff); cuff.material.color.offsetHSL(0, 0, -0.08);
  const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 2), M(pom, 1)); p.position.y = 0.66; g.add(p); return g; }
function helmet({ c, stripe, aero, visor, pads }) { const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.52, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.6);
  if (aero) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z < 0) { const t = -z / 0.52; p.setZ(i, z * (1 + 1.5 * t)); p.setY(i, p.getY(i) * (1 - 0.35 * t * t) ); p.setX(i, p.getX(i) * (1 - 0.3 * t * t)); } } geo.computeVertexNormals(); }
  const sh = new THREE.Mesh(geo, M(c, 0.22, 0.1, { side: THREE.DoubleSide })); g.add(sh);
  if (stripe) { const s = new THREE.Mesh(geo.clone(), M(stripe, 0.25)); s.scale.set(0.3, 1.012, 1.012); g.add(s); }
  if (visor) { const v = new THREE.Mesh(new THREE.SphereGeometry(0.535, 40, 16, -1.0 + Math.PI / 2, 2.0, Math.PI * 0.42, Math.PI * 0.2), M(visor, 0.1, 0.1, { side: THREE.DoubleSide, emissive: visor, emissiveIntensity: 0.25 })); g.add(v); }
  if (pads) for (const x of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), M(pads, 0.8)); e.scale.set(0.45, 1.1, 1); e.position.set(x * 0.5, -0.2, -0.02); g.add(e); }
  return g; }
function goggles() { const g = new THREE.Group();
  const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.535, 0.535, 0.14, 48, 1, true), M(0x16202e, 0.8, 0, { side: THREE.DoubleSide })); strap.position.y = -0.24; g.add(strap);
  const frame = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.4, 40, 1, false, -0.95, 1.9), M(0xf4f1ea, 0.5)); frame.position.y = -0.26; frame.scale.z = 0.98; g.add(frame);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.612, 0.612, 0.27, 40, 1, true, -0.8, 1.6), M(0xffa02a, 0.12, 0.1, { side: THREE.DoubleSide, emissive: 0xff7a00, emissiveIntensity: 0.35 })); lens.position.y = -0.26; g.add(lens);
  return g; }
const out = {
  slee0: shot(sled({ wood: 0x95410f, dark: 0x41170a, runner: { c: 0x30353d } }), 0.75, 0.42, 1.25),
  slee1: shot(sled({ wood: 0xb3140f, dark: 0x4a0806, runner: { c: 0x39c6f0, e: 0x39c6f0, r: 0.15 } }), 0.75, 0.42, 1.25),
  slee2: shot(sled({ wood: 0x1b5fc4, dark: 0x0c2c66, runner: { c: 0xc9d2dc }, runW: 3.2, sx: 1.12 }), 0.75, 0.42, 1.25),
  slee3: shot(sled({ wood: 0xe9b520, dark: 0x8a6a10, runner: { c: 0xf4f1ea, m: 0.2, r: 0.4 }, sx: 0.86, sz: 0.9, sy: 0.9 }), 0.75, 0.42, 1.25),
  boot0: shot(boots({ c: 0x8a5a2b }), 0.5, 0.3), boot1: shot(boots({ c: 0x2f7de1, fin: 0xffc928, lace: 0xffffff }), 0.5, 0.3),
  boot2: shot(boots({ c: 0xd8322a, sole: 0.1, soleC: 0x16181d, ridge: 0x2a2f38, lace: 0x16202e }), 0.5, 0.3), boot3: shot(boots({ c: 0x2a2f38, spikes: 1, cuff: 0xff8a1f, lace: 0xff8a1f }), 0.5, 0.3),
  hoofd0: shot(muts(0xffc928, 0xffffff), 0.6, 0.25), hoofd1: shot(helmet({ c: 0xf4f1ea, stripe: 0xe5352b, aero: 1, visor: 0x39c6f0 }), 1.1, 0.25),
  hoofd2: shot(helmet({ c: 0xff8a1f, stripe: 0x16202e, pads: 0x16202e }), 0.7, 0.25), hoofd3: shot(goggles(), 0.3, 0.22, 1.15),
};
window.OUT = out;
