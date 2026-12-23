// Echte geluiden (ElevenLabs, 23 dec): laden ze na de eerste aanraking allemaal, en vervangen ze de doorlopende lagen? (na `node build3d.mjs`)
// Gebruik vanuit de repo-map: node test/echtgeluid.mjs
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import http from 'node:http';
import { GELUID } from '../src/geluidlijst.js';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
const root = new URL('../docs/', import.meta.url).pathname, type = { html: 'text/html', js: 'text/javascript', mp3: 'audio/mpeg', glb: 'model/gltf-binary', png: 'image/png', json: 'application/json', webp: 'image/webp', jpg: 'image/jpeg', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = root + p; if (!existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': type[p.split('.').pop()] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 430, height: 900 }, hasTouch: true });
await page.routeWebSocket(/.*/, () => {});
const errs = [], bad = []; page.on('pageerror', (e) => errs.push(e.message));
const ok = (c, m) => { console.log((c ? 'ok  ' : 'x   ') + m); if (!c) bad.push(m); };
await page.goto(`http://localhost:${srv.address().port}/`);
await page.waitForFunction(() => window.__game, null, { timeout: 60000 });
await page.evaluate(() => window.__game.snd.unlock());
const n = Object.keys(GELUID).length;
await page.waitForFunction((n) => window.__game.snd.echt() >= n, n, { timeout: 30000 }).catch(() => {});
const got = await page.evaluate(() => window.__game.snd.echt());
ok(got === n, `alle ${n} echte geluiden geladen (${got})`);
const fout = await page.evaluate(() => { try { for (const e of ['munt', 'jump', 'boost', 'crash', 'finish', 'use:thermos', 'nietsbestaand']) window.__game.snd.ev(e); return null; } catch (e) { return e.message; } });
ok(!fout, 'geluiden afspelen geeft geen fout' + (fout ? ': ' + fout : ''));
ok(!errs.length, 'geen fouten op de pagina' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
await browser.close(); srv.close();
process.exit(bad.length ? 1 : 0);
