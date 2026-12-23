// De grijper van Laatste Slee (src/grijper3d.js) met de hoed van elke berg:
//   docs/assets/laatst/<berg>.webp        de tegel op het startscherm (228x160): de piste van die berg met de grijper ervoor
//   docs/assets/laatst/<berg>-kop.webp    alleen de grijper, doorzichtige achtergrond (eindscherm)
//   node tools3d/grijper.mjs [berg,berg]     (eerst de startbeelden van de pistes: docs/assets/start/<piste>-k.webp)
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
const rq = createRequire(import.meta.url), { chromium } = rq('playwright'), wortel = new URL('..', import.meta.url).pathname;
const { LAATST_PISTES } = await import('../src/laatst.js'), bergen = process.argv[2] ? process.argv[2].split(',') : Object.keys(LAATST_PISTES);
const js = rq('esbuild').buildSync({ stdin: { contents: `import * as THREE from 'three'; import { grijperModel, grijperKijk } from './src/grijper3d.js';
let r; window.teken = (berg) => {
  if (!r) { r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setClearColor(0, 0); r.setSize(900, 900); }
  const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xf2f4ff, 0xb8b0d8, 2.1)); const zon = new THREE.DirectionalLight(0xffe8c8, 3); zon.position.set(-3, 5, 5); sc.add(zon); const rand = new THREE.DirectionalLight(0x9ab8ff, 1.4); rand.position.set(3, 2, -3); sc.add(rand);
  const c = grijperModel(THREE, berg)(); grijperKijk(c, 1, 0, -0.1); for (const v of c.vingers) v.rotation.z = 0.42; c.g.rotation.set(0.05, 0.16, 0.06); c.kop.rotation.z = -0.04; sc.add(c.g);
  const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 80); cam.position.set(0, -0.5, 16.5); cam.lookAt(0, -0.62, 0); r.render(sc, cam); return r.domElement.toDataURL('image/png'); };`, resolveDir: wortel }, bundle: true, write: false, format: 'iife' }).outputFiles[0].text;
mkdirSync(wortel + 'docs/assets/laatst', { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log('FOUT', e.message));
await p.addScriptTag({ content: js });
for (const berg of bergen) {
  const png = Buffer.from((await p.evaluate((x) => window.teken(x), berg)).split(',')[1], 'base64'), uit = `${wortel}docs/assets/laatst/${berg}`, r = spawnSync('python3', ['-c', `import sys,io
from PIL import Image, ImageFilter, ImageChops, ImageEnhance
a=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGBA"); y0=0
q=a.resize((360,360),Image.LANCZOS); q.save(sys.argv[2],quality=82,method=6)
t=ImageEnhance.Brightness(Image.open(sys.argv[3]).convert("RGB").resize((228,160),Image.LANCZOS)).enhance(0.86).convert("RGBA")
g=a.crop((110,0,790,900)); h=int(160*1.12); g=g.resize((int(g.width*h/g.height),h),Image.LANCZOS); al=g.split()[3]
rand=al.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(0.8)); u=Image.new("RGBA",g.size,(22,32,46,0)); u.putalpha(rand); u.alpha_composite(g)
t.alpha_composite(u.crop((0,8,u.width,168)),((228-u.width)//2,0)); t.convert("RGB").save(sys.argv[1],quality=80,method=6)`, `${uit}.webp`, `${uit}-kop.webp`, `${wortel}docs/assets/start/${LAATST_PISTES[berg]}-k.webp`], { input: png });
  if (r.status) throw new Error(String(r.stderr)); console.log(berg, ...['', '-kop'].map((k) => Math.round(statSync(uit + k + '.webp').size / 1024) + ' KB'));
}
await b.close();
