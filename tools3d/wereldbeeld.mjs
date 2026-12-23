// Achtergronden voor de wereldkaart (22 dec): elke berg van bovenaf, zonder sleeën -> docs/assets/kaart/<berg>.webp
//   node build3d.mjs && node tools3d/wereldbeeld.mjs [berg,berg]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
// berg: [piste, meter vanaf het begin, hoogte van de camera, afstand erachter, hoeveel meter vooruit kijken]
export const PLEK = { sneeuw: ['flachau', 520, 34, 26, 46], boer: ['alm', 640, 30, 24, 46], tover: ['snoep', 700, 32, 24, 46], ijs: ['vlieg', 760, 34, 26, 46], zwart: ['muur', 420, 40, 26, 46], wereld: ['japan', 620, 32, 24, 46], woestijn: ['oase', 640, 32, 24, 46], kermis: ['rad', 520, 34, 26, 46], dino: ['langnek', 1950, 26, 24, 50], ruimte: ['regen', 664, 27, 22, 52] };
const welke = process.argv[2] ? process.argv[2].split(',') : Object.keys(PLEK), root = new URL('../docs', import.meta.url).pathname; mkdirSync(root + '/assets/kaart', { recursive: true });
const type = { html: 'text/html; charset=utf-8', webp: 'image/webp', png: 'image/png' };
const srv = createServer((q, s) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; const f = root + p; if (p.includes('..') || !existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', type[f.split('.').pop()] || 'model/gltf-binary'); s.end(readFileSync(f)); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: 470, height: 860 }, deviceScaleFactor: 1, locale: 'nl-BE' }); await c.route(/workers\.dev|supabase/, (r) => r.abort());
await c.addInitScript(() => { for (const [k, v] of [['sleerace.uitleg', '1'], ['sleerace.coach', '{"n":5}'], ['sleerace.races', '9'], ['sleerace.gast', '1'], ['sleerace.openingen', '2'], ['sleerace.gereden', '{"boost":1}']]) localStorage.setItem(k, v); });
const p = await c.newPage(); p.on('pageerror', (e) => console.log('FOUT', e.message));
for (const berg of welke) {
  await p.goto(`http://localhost:${srv.address().port}/?p=${PLEK[berg][0]}&kw=1`);
  await p.waitForFunction(() => window.__game && !document.getElementById('splash') && !window.__game.bouwt && window.__game.view.quality().modellen !== 'laden', null, { timeout: 60000 });
  await p.addStyleTag({ content: '#stage > *:not(#c), #splash { display:none !important; }' });
  const beeld = await p.evaluate(([, s, op, achter, voor]) => {
    const g = window.__game, r = g.player, W = g.W; g.pauze(true); Object.assign(r, { path: 0, s: s + 30, d: 0, h: 0, v: 0 }); for (const x of g.R.racers) { if (x !== r) x.s = s - 150; const o = g.view.riders.get(x.id); for (const k in o) if (o[k] && o[k].isObject3D) Object.defineProperty(o[k], 'visible', { get: () => false, set() {} }); }
    const A = {}, B = {}; W.paths[0].at(s, A); W.paths[0].at(s + voor, B); g.view.resetCamera();
    g.view.camOver([A.x + Math.sin(A.th) * -achter * 0 - (B.x - A.x) / voor * achter, A.y + op, A.z - (B.z - A.z) / voor * achter, B.x, B.y, B.z]); for (let i = 0; i < 8; i++) g.view.render(g.R, 1 / 30, i < 7);
    return document.getElementById('c').toDataURL('image/png');
  }, PLEK[berg]);
  const png = Buffer.from(beeld.split(',')[1], 'base64'), f = `${root}/assets/kaart/${berg}.webp`;
  const r = spawnSync('python3', ['-c', 'import sys,io;from PIL import Image;Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGB").resize((470,860),Image.LANCZOS).save(sys.argv[1],quality=66,method=6)', f], { input: png });
  if (r.status) throw new Error(String(r.stderr)); console.log(berg, Math.round(statSync(f).size / 1024) + ' KB');
}
await b.close(); srv.close();
