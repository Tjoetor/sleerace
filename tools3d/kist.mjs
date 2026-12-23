// Beelden van de kist van het samen-doel (src/kistmodel.js) als sticker met een witte rand: docs/assets/kist/<1,2,3>.webp (dicht) en <1,2,3>o.webp (open, vol munten), 220 x 200
//   node tools3d/kist.mjs
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
const rq = createRequire(import.meta.url), { chromium } = rq('playwright'), wortel = new URL('..', import.meta.url).pathname;
const js = rq('esbuild').buildSync({ stdin: { contents: `import * as THREE from 'three'; import { modellen } from './src/dieren3d.js'; import { kistVorm } from './src/kistmodel.js';
let r, M; window.teken = (soort, open) => {
  if (!r) { r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(660, 600); r.setClearColor(0, 0); M = modellen(THREE); }
  const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xffffff, 0xc8c0e0, 2)); const d = new THREE.DirectionalLight(0xfff0d8, 2.6); d.position.set(-2, 4, 5); sc.add(d);
  const g = kistVorm(THREE, M, soort, open ? 1.25 : 0); g.rotateY(-0.42); g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()), s = g.boundingBox.getSize(new THREE.Vector3()).length(); sc.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })));
  const cam = new THREE.PerspectiveCamera(24, 1.1, 0.1, 60); cam.position.copy(c).add(new THREE.Vector3(0, 0.42, 1).normalize().multiplyScalar(s * 2.7)); cam.lookAt(c); r.render(sc, cam); return r.domElement.toDataURL('image/png'); };`, resolveDir: wortel }, bundle: true, write: false, format: 'iife' }).outputFiles[0].text;
mkdirSync(wortel + 'docs/assets/kist', { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log('FOUT', e.message));
await p.addScriptTag({ content: js });
for (const n of [1, 2, 3]) for (const open of [0, 1]) {
  const f = `${wortel}docs/assets/kist/${n}${open ? 'o' : ''}.webp`, r = spawnSync('python3', ['-c', `import sys,io
from PIL import Image, ImageFilter, ImageChops
a=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGBA"); a=a.crop(a.getbbox()); B,H=220,200; k=min((B-18)/a.width,(H-18)/a.height); a=a.resize((int(a.width*k),int(a.height*k)),Image.LANCZOS); q=Image.new("RGBA",(B,H)); q.paste(a,((B-a.width)//2,H-9-a.height))
al=q.split()[3]; rand=al.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(1.6)).point(lambda v:0 if v<70 else 255 if v>185 else int((v-70)*255/115))
u=Image.new("RGBA",(B,H),(255,255,255,0)); u.paste((255,255,255,255),(0,0),rand); u.alpha_composite(q); u.putalpha(ImageChops.lighter(rand,al)); u.save(sys.argv[1],quality=84,method=6)`, f], { input: Buffer.from((await p.evaluate(([a, o]) => window.teken(a, o), [n, open])).split(',')[1], 'base64') });
  if (r.status) throw new Error(String(r.stderr)); console.log(n, open, Math.round(statSync(f).size / 1024) + ' KB');
}
await b.close();
