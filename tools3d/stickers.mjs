// Stickers: elk model uit dieren3d.js als sticker met een witte rand -> docs/assets/stickers/<naam>.webp
//   node tools3d/stickers.mjs [naam,naam]      (zonder namen: alles uit stickers.js)
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
const rq = createRequire(import.meta.url), { chromium } = rq('playwright'), wortel = new URL('..', import.meta.url).pathname;
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { DIEREN } = await import('../src/stickers.js'), namen = process.argv[2] ? process.argv[2].split(',') : Object.values(DIEREN).flat().map((x) => x[0]).filter((id) => !/^b(sneeuw|boer|tover|ijs|woestijn|zwart|kermis|wereld|dino|ruimte)$/.test(id));   // de bazen komen uit tools3d/bazen.mjs
const js = rq('esbuild').buildSync({ stdin: { contents: `import * as THREE from 'three'; import { modellen } from './src/dieren3d.js'; import { locomotief } from './src/jagers3d.js'; import { vormhulp } from './src/vormhulp.js';
// wat in het spel uit losse stukken bestaat: hier in één model
const plak = (l) => { const uit = new THREE.BufferGeometry(), n = { position: [], normal: [], color: [] }; for (const [g0, x, y, z, ry, sc] of l) { const g = (g0.index ? g0.toNonIndexed() : g0.clone()).scale(sc, sc, sc).rotateY(ry).translate(x, y, z); for (const k in n) for (const v of g.attributes[k].array) n[k].push(v); } for (const k in n) uit.setAttribute(k, new THREE.Float32BufferAttribute(n[k], 3)); return uit; };
const SAMEN = { kwintijn: (M) => plak([[M.kwintijn(), 0, 0, 0, 0, 1], [M.kwintarm(), 0, 2.36, 0, 0.5, 1]]), drasine: (M) => plak([[M.drasine(), 0, 0, 0, 0, 1], [M.pomp().rotateZ(0.22), 0, 1.62, 0, 0, 1], [M.pompman(0), -0.78, 0.6, 0, 0, 1], [M.pompman(1), 0.78, 0.6, 0, Math.PI, 1]]), rups: (M) => plak([0, 1, 2, 3, 4, 5].map((v) => [M.rups(v), -v * 0.8, Math.max(0, Math.sin(v * 1.25)) * 0.42, 0, 0, v ? 1 : 1.12])),
  bij: (M) => plak([M.bij(), M.bijvleugel()].map((g) => [g, 0, 0, 0, 0, 1])), zwerm: (M) => plak([[0, 0, 0, 0.2, 1.25], [1.3, 0.9, -0.5, -0.5, 0.95], [-1.2, 1.0, 0.3, 0.7, 0.9], [0.4, 1.5, 0.9, 0.1, 0.8], [1.5, -0.5, 0.8, 0.5, 0.85], [-1.1, -0.6, 0.9, -0.2, 0.95], [-0.2, 0.9, -1.3, 0.9, 0.75]].flatMap(([x, y, z, ry, sc]) => [M.bij(), M.bijvleugel()].map((g) => [g, x, y, z, ry, sc]))),
  trein: (M) => { const D = locomotief(THREE, M, vormhulp(THREE, M)), w = [-3.7, -1.3, 1.1].flatMap((x) => [-1, 1].map((k) => [x, 1.02, k * 1.5, 1.02])).concat([4.1, 5.7].flatMap((x) => [-1, 1].map((k) => [x, 0.55, k * 1.4, 0.55]))); return plak([[M.lijm([...D.lok, ...D.licht]), 0, 0, 0, 0, 1], ...w.map(([x, y, z, q]) => [M.lijm(D.wiel), x, y, z, 0, q])]); } };
window.teken = (naam) => { const M = modellen(THREE), r = window.r || (window.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })); r.setSize(440, 440); r.setClearColor(0, 0); const sc = new THREE.Scene();
  sc.add(new THREE.HemisphereLight(0xffffff, 0xc8d0e0, 2.1)); const d = new THREE.DirectionalLight(0xfff0d8, 2.4); d.position.set(3, 5, 4); sc.add(d);
  const g = SAMEN[naam] ? SAMEN[naam](M) : M[naam](); if (/^(ptero|papegaai)$/.test(naam)) g.rotateX(0.8);   // vliegers iets van boven, anders zie je enkel een streep
  g.computeBoundingSphere(); const b = g.boundingSphere; let vk = new THREE.MeshLambertMaterial({ vertexColors: true });
  if (naam === 'kogel') { const q = new THREE.SphereGeometry(b.radius, 180, 140).toNonIndexed(), p = q.attributes.position, kl = [], c = new THREE.Color(), A = new THREE.Color(); q.translate(b.center.x, b.center.y, b.center.z); for (let i = 0; i < p.count; i++) { const y = (p.getY(i) - b.center.y) / b.radius, x = (p.getX(i) - b.center.x) / b.radius; const w = y + 0.12 * Math.sin(x * 3); if (Math.hypot(x - 0.42, y - 0.62) < 0.17) c.set(0xffffff); else if (w > 0.12) c.set(0xeef4ff).lerp(A.set(0x7f97d8), (w - 0.12) / 0.9); else if (w > -0.12) c.set(0x2a2350); else c.set(0xffa0c8).lerp(A.set(0x5a2a8a), (-0.12 - w) / 0.75); kl.push(c.r, c.g, c.b); } q.setAttribute('color', new THREE.Float32BufferAttribute(kl, 3)); g.copy(q); g.computeBoundingSphere(); vk = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); } /* van chroom */ sc.add(new THREE.Mesh(g, vk));
  if (naam === 'mammoet') { for (const x of [-1, 1]) for (const z of [-1, 1]) { const q = new THREE.Mesh(M.poot(), vk); q.position.set(x * 3.1, 0, z * 0.95); sc.add(q); } b.center.y -= 1.6; b.radius *= 1.08; }   // zijn poten zijn in het spel losse modellen
  if (naam === 'brachio') for (const x of [-3.2, 3]) for (const z of [-1.25, 1.25]) { const q = new THREE.Mesh(M.dpoot(), vk); q.position.set(x, 0, z); sc.add(q); }
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 400), v = new THREE.Vector3(1.5, 0.75, 1.7).normalize().multiplyScalar(b.radius * 4.6); cam.position.copy(b.center).add(v); cam.lookAt(b.center); r.render(sc, cam); return r.domElement.toDataURL('image/png'); };`, resolveDir: wortel }, bundle: true, write: false, format: 'iife' }).outputFiles[0].text;
mkdirSync(wortel + 'docs/assets/stickers', { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log('FOUT', e.message));
await p.addScriptTag({ content: js });
for (const n of namen) {
  const png = Buffer.from((await p.evaluate((x) => window.teken(x), n)).split(',')[1], 'base64'), f = `${wortel}docs/assets/stickers/${n}.webp`;
  const r = spawnSync('python3', ['-c', `import sys,io
from PIL import Image, ImageFilter, ImageChops
a=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGBA"); a=a.crop(a.getbbox()); m=max(a.size); q=Image.new("RGBA",(m+44,m+44)); q.paste(a,((m+44-a.width)//2,(m+44-a.height)//2)); q=q.resize((200,200),Image.LANCZOS)
al=q.split()[3]; rand=al.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(1.6)).point(lambda v:0 if v<70 else 255 if v>185 else int((v-70)*255/115))
u=Image.new("RGBA",(200,200),(255,255,255,0)); u.paste((255,255,255,255),(0,0),rand); u.alpha_composite(q); u.putalpha(ImageChops.lighter(rand,al)); u.save(sys.argv[1],quality=82,method=6)`, f], { input: png });
  if (r.status) throw new Error(String(r.stderr)); console.log(n, Math.round(statSync(f).size / 1024) + ' KB');
}
await b.close();
