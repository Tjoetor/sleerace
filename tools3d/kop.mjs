// Het hoofd van het gewone mannetje (look.js DEFAULT) als kant-en-klaar beeldje: docs/assets/art/kop0.webp. Opnieuw maken als dat mannetje er anders gaat uitzien.
//   node build3d.mjs && node tools3d/kop.mjs
import { createRequire } from 'node:module'; import { writeFileSync, readFileSync, existsSync } from 'node:fs'; import { createServer } from 'node:http';
const { chromium } = createRequire(import.meta.url)('playwright'), root = new URL('../docs', import.meta.url).pathname;
const type = { html: 'text/html; charset=utf-8', webp: 'image/webp', png: 'image/png', js: 'text/javascript', json: 'application/json' };
const srv = createServer((q, s) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; const f = root + p; if (p.includes('kop0.webp') || p.includes('..') || !existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', type[f.split('.').pop()] || 'model/gltf-binary'); s.end(readFileSync(f)); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, locale: 'nl-BE' }); await c.route(/workers\.dev/, (r) => r.abort());
await c.addInitScript(() => { const o = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => setTimeout(() => o(f), 200); for (const [k, v] of [['sleerace.uitleg', '1'], ['sleerace.coach', '{"n":5}'], ['sleerace.races', '9'], ['sleerace.gast', '1'], ['sleerace.naam', 'Vik'], ['sleerace.openingen', '2'], ['sleerace.gereden', '{"boost":1}']]) localStorage.setItem(k, v); });
const p = await c.newPage(); p.on('pageerror', (e) => console.log('FOUT', e.message));
await p.goto(`http://localhost:${srv.address().port}/?p=boost&kw=0&account=nep&taal=nl`); await p.waitForFunction(() => (document.getElementById('meAv').getAttribute('src') || '').length > 50, null, { timeout: 60000 });
const [k, u] = await p.evaluate(() => [Object.keys(localStorage).filter((k) => k.startsWith('sleerace.kop.')).join(), document.getElementById('meAv').src]); console.log(k, u.slice(0, 30), u.length); writeFileSync(root + '/assets/art/kop0.webp', Buffer.from(u.split(',')[1], 'base64'));
await b.close(); srv.close();
