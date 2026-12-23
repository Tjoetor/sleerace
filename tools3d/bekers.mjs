// Plaatjes voor de prijzenkast: de beker van elke berg in goud, zilver en brons, en de trofeeën van de feestspellen -> docs/assets/kast/<naam>.webp (200 x 236, donkere rand zoals de iconen)
//   node tools3d/bekers.mjs [naam,naam] [blad.png]     naam = een berg, een feestspel of 'ster'; met een blad erbij komt er ook een overzicht
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
import { BEKERS, TROFEEEN } from './bekermodel.js';
const rq = createRequire(import.meta.url), { chromium } = rq('playwright'), wortel = new URL('..', import.meta.url).pathname, [, , welke = '', blad = ''] = process.argv;
const lijst = [...Object.keys(BEKERS).flatMap((b) => ['goud', 'zilver', 'brons'].map((m) => [b + '-' + m, 'beker', b, m])), ...TROFEEEN.map((q) => [q, 'trofee', q])].filter(([, , b]) => !welke || welke.split(',').includes(b));
const js = rq('esbuild').buildSync({ stdin: { contents: `import * as THREE from 'three'; import { modellen } from './src/dieren3d.js'; import { bekerModel } from './tools3d/bekermodel.js';
let r, B, env; const licht = () => { const s = new THREE.Scene(), vlak = (k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k[0], k[1], k[2]), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color(0.56, 0.6, 0.7); vlak([5, 5, 5.2], 7, 3, 0, 9, 3); vlak([3.2, 3.2, 3.6], 2.2, 9, -8, 2, 3); vlak([2.4, 2.1, 1.7], 3, 7, 8, 1, 4); vlak([0.05, 0.05, 0.09], 30, 7, 0, -9, 0); vlak([1.6, 1.8, 2.2], 5, 2, 0, 3, 10); return s; };
window.teken = (soort, id, m) => {
  if (!r) { r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(600, 708); r.setClearColor(0, 0); r.toneMapping = THREE.NeutralToneMapping; B = bekerModel(THREE, modellen(THREE)); env = new THREE.PMREMGenerator(r).fromScene(licht(), 0.02).texture; }
  const sc = new THREE.Scene(); sc.environment = env; sc.add(new THREE.HemisphereLight(0xffffff, 0xb8c4e0, 1.5)); const d = new THREE.DirectionalLight(0xfff4e0, 2.3); d.position.set(-3, 5, 6); sc.add(d); const g = soort === 'beker' ? B.beker(id, m) : B.trofee(id); g.rotation.y = soort === 'beker' ? -0.02 : -0.12; sc.add(g);
  const doos = new THREE.Box3().setFromObject(g), c = doos.getCenter(new THREE.Vector3()), s = doos.getSize(new THREE.Vector3()), cam = new THREE.PerspectiveCamera(20, 600 / 708, 0.1, 60); cam.position.copy(c).add(new THREE.Vector3(0, 0.26, 1).normalize().multiplyScalar(Math.max(s.y, s.x * 1.18) * 3.5)); cam.lookAt(c); r.render(sc, cam); return r.domElement.toDataURL('image/png'); };`, resolveDir: wortel }, bundle: true, write: false, format: 'iife' }).outputFiles[0].text;
mkdirSync(wortel + 'docs/assets/kast', { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log('FOUT', e.message));
await p.addScriptTag({ content: js }); let kb = 0; const klaar = [];
for (const [naam, ...x] of lijst) {
  const f = `${wortel}docs/assets/kast/${naam}.webp`, r = spawnSync('python3', ['-c', `import sys,io
from PIL import Image, ImageFilter, ImageChops
a=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGBA"); a=a.crop(a.getbbox()); B,H=200,236; k=min((B-12)/a.width,(H-12)/a.height); a=a.resize((int(a.width*k),int(a.height*k)),Image.LANCZOS); q=Image.new("RGBA",(B,H)); q.paste(a,((B-a.width)//2,H-6-a.height))
al=q.split()[3]; rand=al.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1.2)).point(lambda v:0 if v<70 else 255 if v>185 else int((v-70)*255/115))
u=Image.new("RGBA",(B,H),(22,40,77,0)); u.paste((22,40,77,255),(0,0),rand); u.alpha_composite(q); u.putalpha(ImageChops.lighter(rand,al)); u.save(sys.argv[1],quality=84,method=6)`, f], { input: Buffer.from((await p.evaluate((a) => window.teken(...a), x)).split(',')[1], 'base64') });
  if (r.status) throw new Error(String(r.stderr)); kb += statSync(f).size / 1024; klaar.push(f);
}
console.log(`${klaar.length} plaatjes, ${Math.round(kb)} KB`); await b.close();
if (blad) { const r = spawnSync('python3', ['-c', `import sys
from PIL import Image
l=[Image.open(f).convert("RGBA") for f in sys.argv[2:]]; n=9; B=Image.new("RGBA",(n*210,((len(l)-1)//n+1)*250),(47,82,150,255))
for i,q in enumerate(l): B.alpha_composite(q,(5+(i%n)*210,7+(i//n)*250))
B.convert("RGB").save(sys.argv[1])`, blad, ...klaar]); if (r.status) throw new Error(String(r.stderr)); }
