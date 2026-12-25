// Winkelbeelden van de gekke sleeën: elke vorm uit sleeen3d.js in 3D, met zijn schaduw -> docs/assets/winkel/<id>.webp (384 x 384, doorzichtig)
//   node tools3d/sleeen.mjs [id,id]      (zonder ids: alle vormen uit gear.js)
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { statSync } from 'node:fs';
const rq = createRequire(import.meta.url), { chromium } = rq('playwright'), wortel = new URL('..', import.meta.url).pathname;
const { VORMEN } = await import('../src/gear.js'), ids = process.argv[2] ? process.argv[2].split(',') : VORMEN;
const js = rq('esbuild').buildSync({ stdin: { contents: `import * as THREE from 'three'; import { sleeen } from './src/sleeen3d.js'; import { gearEnv } from './src/gear3d.js';
let r, S; window.teken = (id) => { if (!r) { r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(900, 900); r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; S = sleeen(THREE); }
  const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xe8eeff, 0xd8c8e8, 1.75));
  const zon = new THREE.DirectionalLight(0xffe6c0, 2.9); zon.position.set(-3.2, 5, -2.2); zon.castShadow = true; zon.shadow.mapSize.set(2048, 2048); Object.assign(zon.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 0.5, far: 14 }); zon.shadow.radius = 5; zon.shadow.bias = -0.0008; zon.shadow.normalBias = 0.02; sc.add(zon);
  const rand = new THREE.DirectionalLight(0x9ab8ff, 1.5); rand.position.set(3, 2.4, 3.4); sc.add(rand);
  const g = S[id](), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, envMap: gearEnv(), envMapIntensity: 0.14 })); m.castShadow = m.receiveShadow = true; sc.add(m);
  const vloer = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ color: 0x120a3c, opacity: 0.34 })); vloer.rotation.x = -Math.PI / 2; vloer.receiveShadow = true; sc.add(vloer);
  g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 60), v = new THREE.Vector3(-1.05, 0.72, id === 'kermisspook' ? 1.35 : -1.35).normalize().multiplyScalar(g.boundingSphere.radius * 5.6); cam.position.copy(c).add(v); cam.lookAt(c); r.render(sc, cam); return r.domElement.toDataURL('image/png'); };`, resolveDir: wortel }, bundle: true, write: false, format: 'iife' }).outputFiles[0].text;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log('FOUT', e.message));
await p.addScriptTag({ content: js });
for (const id of ids) {
  const png = Buffer.from((await p.evaluate((x) => window.teken(x), id)).split(',')[1], 'base64'), f = `${wortel}docs/assets/winkel/${id}.webp`;
  const r = spawnSync('python3', ['-c', `import sys,io
from PIL import Image
a=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGBA"); a=a.crop(a.split()[3].point(lambda v:255 if v>8 else 0).getbbox()); m=max(a.size)+16; q=Image.new("RGBA",(m,m)); q.paste(a,((m-a.width)//2,(m-a.height)//2)); q.resize((384,384),Image.LANCZOS).save(sys.argv[1],quality=84,method=6)`, f], { input: png });
  if (r.status) throw new Error(String(r.stderr)); console.log(id, Math.round(statSync(f).size / 1024) + ' KB');
}
await b.close();
