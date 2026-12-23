// Beelden van de bazen (bazen3d.js), met doorzichtige achtergrond:
//   docs/assets/bazen/<berg>.webp                      de hele baas, lachend op zijn slee (kaart, uitslag)
//   docs/assets/bazen/<berg>-gewoon|lach|au|boos.webp  alleen zijn kop (hartjes tijdens de race)
//   docs/assets/stickers/<piste>.webp                  de sticker die je krijgt als je hem verslaat
//   node tools3d/bazen.mjs [berg,berg]
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
const rq = createRequire(import.meta.url), { chromium } = rq('playwright'), wortel = new URL('..', import.meta.url).pathname;
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { BAZEN } = await import('../src/baas.js'), bergen = process.argv[2] ? process.argv[2].split(',') : Object.keys(BAZEN);
const js = rq('esbuild').buildSync({ stdin: { contents: `import * as THREE from 'three'; import { modellen } from './src/dieren3d.js'; import { bazen } from './src/bazen3d.js'; import { sleeen } from './src/sleeen3d.js'; import { gearEnv } from './src/gear3d.js';
let r, M, B, S; window.teken = (id, slee, gez, alleenKop) => {
  if (!r) { r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; M = modellen(THREE); B = bazen(THREE, M); S = sleeen(THREE, M); }
  r.setSize(alleenKop ? 540 : 1100, alleenKop ? 540 : 1100); const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xf2f4ff, 0xc8b8d8, 1.7));
  const zon = new THREE.DirectionalLight(0xffe8c8, 2.7); zon.position.set(...(alleenKop ? [-3, 5, 4] : [-1.3, 6, 2.2])); zon.castShadow = true; zon.shadow.mapSize.set(2048, 2048); Object.assign(zon.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 0.5, far: 14 }); zon.shadow.radius = 4; zon.shadow.bias = -0.0008; zon.shadow.normalBias = 0.02; sc.add(zon);
  const rand = new THREE.DirectionalLight(0x9ab8ff, 1.6); rand.position.set(3.5, 2.4, -3); sc.add(rand);
  const q = B[id](), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide, envMap: gearEnv(), envMapIntensity: 0.12 }), g = new THREE.Group(), fig = new THREE.Group(), me = (d, p) => { const m = new THREE.Mesh(d.isBufferGeometry ? d : M.lijm(d), mat); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  me(q.lijf, fig); const kop = new THREE.Group(); kop.position.set(...q.hals); kop.scale.setScalar(1.24); fig.add(kop); const km = me(q.kop, kop); me(q.gezicht[gez](), kop); for (const k of ['tand', 'tong', 'bril']) if (q[k]) me(q[k], kop); if (q.kaak) { const kk = new THREE.Group(); kk.position.set(...q.kaakOp); me(q.kaak, kk); kk.rotation.z = { lach: -0.42, au: -0.6, boos: -0.2, gewoon: -0.16 }[gez]; kop.add(kk); }
  for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(q.schouder[0], q.schouder[1], s * q.schouder[2]); fig.add(a); me(s > 0 ? q.armR : q.armL, a); a.rotation.set(s > 0 ? -0.12 : -0.35, 0, s > 0 ? 1.45 : 0.85); }
  fig.position.y = 0.27; fig.rotation.y = -Math.PI / 2; g.add(fig); me(S[slee](), g); sc.add(g);
  if (!alleenKop) { const v = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ color: 0x120a3c, opacity: 0.32 })); v.rotation.x = -Math.PI / 2; v.receiveShadow = true; sc.add(v); }
  g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(alleenKop ? km : g), c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), cam = new THREE.PerspectiveCamera(22, 1, 0.1, 60), a = alleenKop ? 0.3 : 0.5, maat = Math.min(z.y, z.x * 1.12), R = alleenKop ? maat * 0.56 : z.length() * 0.5; if (alleenKop) c.y += (z.y - maat) / 2 * (id === 'woestijn' ? 1 : id === 'dino' ? 0.5 : -1);   // het gaat om zijn gezicht: een hoge hoed mag bovenaan uit beeld, een lange nek onderaan
  kop.rotation.z = gez === 'lach' ? 0.14 : gez === 'au' ? 0.05 : 0; kop.rotation.x = gez === 'au' ? 0.2 : 0;
  cam.position.copy(c).add(new THREE.Vector3(Math.sin(a), alleenKop ? 0.08 : 0.24, Math.cos(a)).normalize().multiplyScalar(R / Math.tan(11 * Math.PI / 180) * (alleenKop ? 1.12 : 1.25))); cam.lookAt(c); r.render(sc, cam); return r.domElement.toDataURL('image/png'); };`, resolveDir: wortel }, bundle: true, write: false, format: 'iife' }).outputFiles[0].text;
mkdirSync(wortel + 'docs/assets/bazen', { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log('FOUT', e.message));
await p.addScriptTag({ content: js });
const maak = async (id, gez, kop, py, ...f) => {
  const png = Buffer.from((await p.evaluate((x) => window.teken(...x), [id, BAZEN[id].slee, gez, kop])).split(',')[1], 'base64'), r = spawnSync('python3', ['-c', `import sys,io
from PIL import Image, ImageFilter, ImageChops
a=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGBA")
def vierkant(a, rand):
    a=a.crop(a.split()[3].point(lambda v:255 if v>8 else 0).getbbox()); m=max(a.size)+rand; q=Image.new("RGBA",(m,m)); q.paste(a,((m-a.width)//2,(m-a.height)//2)); return q
` + py, ...f], { input: png });
  if (r.status) throw new Error(String(r.stderr)); return f.map((x) => Math.round(statSync(x).size / 1024) + ' KB').join(' ');
};
for (const id of bergen) {
  const uit = wortel + 'docs/assets/bazen/' + id, l = [];
  l.push(await maak(id, 'lach', false, `vierkant(a,16).resize((560,560),Image.LANCZOS).save(sys.argv[1],quality=82,method=6)
q=vierkant(a,96).resize((200,200),Image.LANCZOS); al=q.split()[3].point(lambda v:0 if v<120 else v); q.putalpha(al)
rand=al.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(1.6)).point(lambda v:0 if v<70 else 255 if v>185 else int((v-70)*255/115))
u=Image.new("RGBA",(200,200),(255,255,255,0)); u.paste((255,255,255,255),(0,0),rand); u.alpha_composite(q); u.putalpha(ImageChops.lighter(rand,al)); u.save(sys.argv[2],quality=82,method=6)`, uit + '.webp', `${wortel}docs/assets/stickers/${BAZEN[id].piste}.webp`));
  for (const g of ['gewoon', 'lach', 'au', 'boos']) l.push(await maak(id, g, true, 'a.resize((180,180),Image.LANCZOS).save(sys.argv[1],quality=80,method=6)', `${uit}-${g}.webp`));
  console.log(id, l.join(' '));
}
await b.close();
