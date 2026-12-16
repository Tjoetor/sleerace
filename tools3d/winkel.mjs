// LET OP (16 dec 2026): docs/assets/winkel/*.webp zijn nu getekende beelden in de stijl van het spel (Higgsfield, bronbladen in project-files snoe/winkel/).
// Dit script overschrijft ze met de oude eenvoudige 3D-plaatjes: alleen draaien als je dat echt wil.
import { createRequire } from 'node:module'; import http from 'node:http'; import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { build } from 'esbuild';
mkdirSync('/tmp/winkel3d', { recursive: true }); await build({ entryPoints: ['tools3d/winkel.js'], bundle: true, format: 'esm', outfile: '/tmp/winkel3d/r.bundle.js', logLevel: 'error' });
const require = createRequire('/opt/npm-tools/node_modules/'); const { chromium } = require('playwright');
const srv = http.createServer((q, s) => { try { if (q.url === '/') { s.setHeader('content-type', 'text/html'); s.end('<script type=module src=/r.bundle.js></script>'); } else if (q.url.startsWith('/assets/')) s.end(readFileSync('docs' + q.url)); else { s.setHeader('content-type', 'text/javascript'); s.end(readFileSync('/tmp/winkel3d' + q.url)); } } catch { s.statusCode = 404; s.end(); } }).listen(0);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log(m.text()));
await p.goto('http://localhost:' + srv.address().port); await p.waitForFunction('window.OUT', null, { timeout: 90000 });
const out = await p.evaluate('window.OUT'); mkdirSync('docs/assets/winkel', { recursive: true });
for (const k in out) writeFileSync('docs/assets/winkel/' + k + '.webp', Buffer.from(out[k].split(',')[1], 'base64'));
console.log(Object.keys(out).length, 'plaatjes');
await b.close(); srv.close();
