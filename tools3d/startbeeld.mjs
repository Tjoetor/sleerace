// Startbeelden (22 dec): van elke piste een beeld vanaf de start, precies zoals de camera daar staat, zonder je eigen slee. Het startscherm schuift ze binnen
// terwijl de echte wereld eronder gebouwd wordt (src/menu.js), dus na een wijziging aan een piste of aan het begin ervan opnieuw maken:
//   node build3d.mjs && node tools3d/startbeeld.mjs [p|l] [piste,piste]     -> docs/assets/start/<piste>-p.webp en -l.webp
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, statSync, existsSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const [, , kant = 'p', welke = ''] = process.argv, root = new URL('../docs', import.meta.url).pathname, uit = root + '/assets/start/';
mkdirSync(uit, { recursive: true });
const type = { html: 'text/html; charset=utf-8', webp: 'image/webp', png: 'image/png' };
const srv = createServer((q, s) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; const f = root + p; if (p.includes('..') || !existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', type[f.split('.').pop()] || 'model/gltf-binary'); s.end(readFileSync(f)); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const [w, h] = kant === 'p' ? [430, 932] : [932, 430], c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, locale: 'nl-BE' });
await c.route(/workers\.dev|supabase/, (r) => r.abort());
const p = await c.newPage(); p.on('pageerror', (e) => console.log('FOUT', e.message));
await p.goto(`http://localhost:${srv.address().port}/?p=boost&kw=2`);
await p.waitForFunction(() => window.__game && window.__game.view.quality().modellen !== 'laden', null, { timeout: 60000 });
await p.addStyleTag({ content: '#stage > *:not(#c), #splash { display:none !important; } #c { transform:none !important; transition:none !important; }' });
const ids = welke ? welke.split(',') : await p.evaluate(() => window.__game.TRACK_IDS);
for (const id of ids) {
  await p.evaluate(async (id) => { const g = window.__game; await g.wissel(id); g.pauze(true); const o = g.view.riders.get(g.player.id); for (const k in o) if (o[k] && o[k].isObject3D) Object.defineProperty(o[k], 'visible', { get: () => false, set() {} }); }, id);
  await p.waitForTimeout(900);
  const png = await p.screenshot({ type: 'png' });
  await p.evaluate(() => window.__game.pauze(false));
  const f = uit + id + '-' + kant, r = spawnSync('python3', ['-c', 'import sys,io;from PIL import Image;Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGB").save(sys.argv[1],quality=70,method=6)', f + '.webp'], { input: png });
  if (r.status) throw new Error(String(r.stderr)); console.log(id, kant, Math.round(statSync(f + '.webp').size / 1024) + ' KB');
}
await b.close(); srv.close();
