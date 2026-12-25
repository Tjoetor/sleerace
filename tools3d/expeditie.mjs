// Beelden van de expedities (src/expeditie.js):
//   docs/assets/exp/<ding>.webp         wat je zoekt, redt of voorblijft: de modellen van src/ding3d.js en dieren3d.js als sticker met een witte rand (200 x 200)
//   docs/assets/exp/tegel-<exp>.webp    de tegel op het startscherm (228 x 160): de boef op een stralenkrans, met de buit ervoor
//   node tools3d/expeditie.mjs [kst,koe]      (zonder namen: alle expedities)
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
const rq = createRequire(import.meta.url), { chromium } = rq('playwright'), wortel = new URL('..', import.meta.url).pathname;
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { EXPEDITIES } = await import('../src/expeditie.js'), welke = process.argv[2] ? process.argv[2].split(',') : Object.keys(EXPEDITIES);
const TEGEL = { koe: ['bella', 'bel'], pir: ['juweel', 'kever'], ei: ['ei', 'banaan'], kap: ['schatkist', 'lorre'], spk: ['lakenspook', 'ticket'] };   // wat er op de tegel ligt: vooraan groot, daarboven klein (anders: rit 1 en rit 3)
const js = rq('esbuild').buildSync({ stdin: { contents: `import * as THREE from 'three'; import { modellen } from './src/dieren3d.js'; import { oprapen, lading } from './src/ding3d.js'; import { spookschip, spookkar } from './src/jagers14.js';
let r, M, D, L; window.teken = (ding, wit) => {
  if (!r) { r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(500, 500); r.setClearColor(0, 0); M = modellen(THREE); D = oprapen(THREE, M); L = lading(THREE, M); }
  const { bol, lijm } = M, eigen = {
    // de lawine: een golf van sneeuwballen die naar je toe rolt
    sneeuw: () => lijm([[0, 0.62, 0, 0.78], [0.2, 0.5, 0.86, 0.6], [0.16, 0.5, -0.9, 0.62], [-0.5, 1.12, 0.3, 0.72], [-0.52, 1.05, -0.5, 0.68], [-0.34, 0.9, 1.05, 0.5], [-0.36, 0.86, -1.18, 0.5], [0.78, 0.24, 0.42, 0.3], [0.86, 0.2, -0.36, 0.26], [0.7, 0.18, 1.26, 0.22], [0.62, 0.2, -1.3, 0.24], [0.34, 1.52, 0.1, 0.24], [0.2, 1.36, 0.82, 0.18], [0.24, 1.4, -0.76, 0.2]].map(([x, y, z, q], i) => [bol(q, x, y, z, 1, 1, 1, 18), (a, b) => (b < y - q * 0.35 ? 0x9cc6ea : b < y + q * 0.1 ? 0xd3e8f8 : 0xffffff)])),
  };
  const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xffffff, 0xc8d0e0, 2.1)); const d = new THREE.DirectionalLight(0xfff0d8, 2.4); d.position.set(3, 5, 4); sc.add(d);
  eigen.spookschip = () => lijm(spookschip(THREE, M, 'romp')); eigen.spookkar = () => lijm(spookkar(THREE, M, 'kop'));
  const g = eigen[ding] ? eigen[ding]() : D[ding] ? lijm(D[ding][0]()) : L[ding] ? lijm(L[ding]()) : M[ding](ding === 'boefspook' ? 1 : 0); if (L[ding] && !D[ding]) g.rotateY(ding === 'bella' || ding === 'ei' ? 0.62 : ding === 'schatkist' ? 0.4 : -Math.PI / 2); if (ding === 'blad') g.rotateY(0.72);   // Bella en het ei kijken achteruit: hun gezicht naar ons
  g.computeBoundingSphere(); const b = g.boundingSphere, vk = new THREE.MeshLambertMaterial({ vertexColors: true }); sc.add(new THREE.Mesh(g, vk));
  if (ding === 'rinus') sc.add(new THREE.Mesh(M.rlamp(), new THREE.MeshBasicMaterial({ vertexColors: true })));
  if (ding === 'ufo') { const lamp = new THREE.Mesh(M.ulamp(), new THREE.MeshBasicMaterial({ vertexColors: true })), glas = new THREE.Mesh(M.ukoepel(), new THREE.MeshLambertMaterial({ color: 0xd8fff0, transparent: true, opacity: 0.32, depthWrite: false })); sc.add(lamp, glas); sc.rotation.y = Math.PI; }   // Bella kijkt achterom: draai haar naar ons
  if (ding === 'spookschip') { const wolk = new THREE.Mesh(lijm(spookschip(THREE, M, 'wolk')), vk), kap = new THREE.Mesh(lijm(spookschip(THREE, M, 'kapitein')), vk); kap.position.set(3.35, 2.35, 0); kap.scale.setScalar(1.35); vk.side = THREE.DoubleSide; vk.emissive.set(0x1c4a4c); sc.add(wolk, kap); b.radius *= 1.08; }
  if (ding === 'spookkar') { const fig = new THREE.Mesh(M.lakenspook(0), vk), w = lijm(spookkar(THREE, M, 'wiel')); fig.position.set(-0.42, 1.3, 0); fig.scale.setScalar(0.82); sc.add(fig); for (const [x, z] of [[0.85, 0.72], [0.85, -0.72], [-0.85, 0.72], [-0.85, -0.72]]) { const q = new THREE.Mesh(w, vk); q.position.set(x, 0.38, z); sc.add(q); } b.center.y += 0.55; b.radius *= 1.12; }
  if (ding === 'mumslee' || ding === 'aapei' || ding === 'lorre' || ding === 'boefspook') sc.rotation.y = 2.62;   // ook zij kijken achterom
  if (ding === 'aapei') { const e = new THREE.Mesh(M.eirol(), vk); e.position.y = 0.74 - 1.5; e.rotation.x = 0.25; sc.add(e); b.center.y -= 0.62; b.radius *= 1.12; }
  if (sc.rotation.y) b.center.applyAxisAngle(new THREE.Vector3(0, 1, 0), sc.rotation.y);
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 400), v = new THREE.Vector3(1.5, 0.75, 1.5).normalize().multiplyScalar(b.radius * 4.6); cam.position.copy(b.center).add(v); cam.lookAt(b.center); r.render(sc, cam); return r.domElement.toDataURL('image/png'); };`, resolveDir: wortel }, bundle: true, write: false, format: 'iife' }).outputFiles[0].text;
mkdirSync(wortel + 'docs/assets/exp', { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log('FOUT', e.message));
await p.addScriptTag({ content: js });
const kb = (f) => Math.round(statSync(f).size / 1024) + ' KB', python = (code, input, ...a) => { const r = spawnSync('python3', ['-c', code, ...a], { input }); if (r.status) throw new Error(String(r.stderr)); };
for (const e of welke) {
  const X = EXPEDITIES[e], dingen = [...new Set(X.ritten.map((q) => q.ding))];
  for (const n of dingen) {
    const f = `${wortel}docs/assets/exp/${n}.webp`;
    python(`import sys,io
from PIL import Image, ImageFilter, ImageChops
a=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGBA"); a=a.crop(a.getbbox()); m=max(a.size); q=Image.new("RGBA",(m+44,m+44)); q.paste(a,((m+44-a.width)//2,(m+44-a.height)//2)); q=q.resize((200,200),Image.LANCZOS)
al=q.split()[3]; rand=al.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(1.6)).point(lambda v:0 if v<70 else 255 if v>185 else int((v-70)*255/115))
u=Image.new("RGBA",(200,200),(255,255,255,0)); u.paste((255,255,255,255),(0,0),rand); u.alpha_composite(q); u.putalpha(ImageChops.lighter(rand,al)); u.save(sys.argv[1],quality=82,method=6)`, Buffer.from((await p.evaluate((x) => window.teken(x), n)).split(',')[1], 'base64'), f); console.log(n, kb(f));
  }
  const f = `${wortel}docs/assets/exp/tegel-${e}.webp`, kop = `${wortel}docs/assets/bazen/${X.wie}-lach.webp`;
  python(`import sys,math,random
from PIL import Image, ImageDraw, ImageFilter
B,H,S=228,160,4; k=tuple(int(sys.argv[3][i:i+2],16) for i in (1,3,5)); mix=lambda a,b,t:tuple(int(x+(y-x)*t) for x,y in zip(a,b)); licht=mix(k,(255,214,120),.42); donker=mix(k,(20,8,34),.3)
a=Image.new("RGB",(B*S,H*S),donker); d=ImageDraw.Draw(a); mx,my=B*S*.40,H*S*.56
for i in range(18):
    t=i/18*2*math.pi+.09; R=B*S; d.polygon([(mx,my),(mx+math.cos(t)*R,my+math.sin(t)*R),(mx+math.cos(t+math.pi/18)*R,my+math.sin(t+math.pi/18)*R)],fill=k)
g=Image.new("L",(B,H),0); ImageDraw.Draw(g).ellipse((B*.40-74,H*.56-66,B*.40+74,H*.56+66),fill=190); g=g.filter(ImageFilter.GaussianBlur(26)).resize(a.size); a=Image.composite(Image.new("RGB",a.size,licht),a,g); a=a.resize((B,H),Image.LANCZOS).convert("RGBA")
random.seed(4)
for i in range(46):
    x,y,r=random.random()*B,random.random()*H,random.choice((.9,1.3,1.9,2.6)); v=Image.new("RGBA",(16,16)); ImageDraw.Draw(v).ellipse((8-r,8-r,8+r,8+r),fill=(255,255,255,215)); a.alpha_composite(v.filter(ImageFilter.GaussianBlur(.5)),(int(x),int(y))) if x<B-16 and y<H-16 else None
def plak(f,h,x,y,draai=0,rand=0,breed=999):
    q=Image.open(f).convert("RGBA"); q=q.crop(q.getbbox()); w=int(q.width*h/q.height); w,h2=(breed,int(q.height*breed/q.width)) if w>breed else (w,h); y+=(h-h2)//2; h=h2; q=q.resize((w,h),Image.LANCZOS)
    if draai: q=q.rotate(draai,Image.BICUBIC,expand=True)
    n=Image.new("RGBA",(q.width+16,q.height+16)); n.paste(q,(8,8)); al=n.split()[3]; u=Image.new("RGBA",n.size,(22,32,46,0)); u.putalpha(al.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.8))) if rand else None; u.alpha_composite(n)
    z=Image.new("RGBA",a.size); z.paste(u,(x-8,y-8)); a.alpha_composite(z)
plak(sys.argv[2],int(H*1.0),14,H-int(H*1.0)+2,0,1)
for f,h,x,y,r in ((sys.argv[4],72,150,84,-7),(sys.argv[5],56,164,26,9)): plak(f,h,x,y,r,0,222-x)
a.convert("RGB").save(sys.argv[1],quality=84,method=6)`, '', f, kop, X.kleur, ...(TEGEL[e] || [X.ritten[0].ding, X.ritten[2].ding]).map((n) => `${wortel}docs/assets/exp/${n}.webp`)); console.log('tegel', e, kb(f));
}
await b.close();
