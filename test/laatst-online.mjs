// Laatste Slee in een kamer: twee toestellen, het ene rijdt vlot (en beslist, want het rijdt de computer-sleeën), het andere traag. Zien ze allebei dezelfde sleeën vallen, in
// dezelfde volgorde, en komt iedereen op een eindscherm?      node build3d.mjs && node test/laatst-online.mjs [piste]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), root = process.env.ROOT || new URL('../docs', import.meta.url).pathname, P = 'laatst' + (process.argv[2] || 'boost');
const type = { html: 'text/html; charset=utf-8', webp: 'image/webp', png: 'image/png' };
const srv = createServer((q, s) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; if (p.includes('..') || !existsSync(root + p)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', type[p.split('.').pop()] || 'model/gltf-binary'); s.end(readFileSync(root + p)); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let fout = 0; const ok = (v, wat) => { console.log(v ? 'ok   ' : 'FOUT ', wat); if (!v) fout++; };
const c = await b.newContext({ viewport: { width: 215, height: 466 }, hasTouch: true, isMobile: true, deviceScaleFactor: 0.5 }), fouten = [];
await c.route(/workers\.dev|supabase/, (r) => r.abort());
await c.addInitScript(() => { for (const [k, v] of Object.entries({ 'sleerace.races': '9', 'sleerace.pad': '{"v":1,"oud":1,"berg":{"boer":2,"tover":2,"ijs":2,"woestijn":2,"zwart":2,"kermis":2,"wereld":2,"dino":2,"ruimte":2},"zag":["uitleg","vandaag","beker","boer","vrij","tover","feest","ijs","week","woestijn","zwart","kermis","wereld","dino","ruimte"],"mis":{}}', 'sleerace.uitleg': '1', 'sleerace.gast': '1', 'sleerace.openingen': '2' })) if (localStorage.getItem(k) == null) localStorage.setItem(k, v); window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 150); });
const tab = async (naam, q) => { const p = await c.newPage(); p.on('pageerror', (e) => fouten.push(naam + ': ' + e.message)); await p.addInitScript((n) => { sessionStorage.setItem('wie', n); }, naam); await p.goto(`http://localhost:${srv.address().port}/?lokaal=1&kw=0&${q}`); await p.waitForFunction(() => window.__game && !document.getElementById('splash'), null, { timeout: 60000 }); return p; };
const wacht = (p, f, arg, t = 15000) => p.waitForFunction(f, arg, { timeout: t }).then(() => true, () => false);
const a = await tab('A', 'p=' + P); await a.evaluate(() => { localStorage.setItem('sleerace.naam', 'Andy'); window.__game.kamerIn('TESTKAMER'); window.__game.hubSet('samen'); });
const d = await tab('B', `p=${P}&k=testkamer`);
ok(await wacht(a, () => window.__game.R.racers.some((r) => r.remote)) && await wacht(d, () => window.__game.R.racers.some((r) => r.remote)), 'ze zien elkaar in de kamer');
await a.evaluate((P) => { const g = window.__game, m = g.menu; for (let i = 0; i < 200 && g.keuze.samen !== P; i++) m.ga(1); }, P); ok(await wacht(a, (P) => window.__game.PISTE === P && !window.__game.bouwt, P), 'A kiest ' + P);
await a.evaluate(() => document.getElementById('go').click()); ok(await wacht(d, () => window.__game.state !== 'menu'), 'B start mee');
const stap = (p, n, q) => p.evaluate(([n, q]) => { const g = window.__game; g.setAuto(true, true); for (let i = 0; i < n; i++) { g.player.spdMul = q; g.tick(1 / 30); } const L = g.R.laatst; return { st: g.state, k: L.k, klaar: L.klaar, t: +(g.R.t - g.R.t0).toFixed(1), mode: g.player.mode, n: g.R.racers.length, prog: g.R.racers.map((r) => (r === g.player ? 'ik' : r.bot ? r.id : 'ander') + ':' + Math.round(r.prog)).join(' '), rij: L.rij.map((r) => (r === g.player ? 'ik' : r.bot ? r.id : 'ander')).join() }; }, [n, q]);
let ra, rd; const t0 = Date.now();
for (let i = 0; i < 130 && !(ra && ra.klaar && rd.klaar && ra.st === 'end') && Date.now() - t0 < 80000; i++) { [ra, rd] = await Promise.all([stap(a, 22, 1.06), stap(d, 22, 0.84)]); await a.waitForTimeout(130); if (process.env.TOON && i % 6 === 0) console.log(ra.t, ra.prog, '||', rd.t, rd.prog); if (i === 8) ok(ra.n === rd.n && ra.n === 8, `acht sleeën bij A en B (${ra.n}, ${rd.n})`); }
console.log(ra.t, ra.rij, '||', rd.t, rd.rij);
ok(!/NaN/.test(ra.prog + rd.prog), 'elke slee heeft een echte plaats op de piste'); ok(ra.klaar && rd.klaar, 'er blijft één slee over, op allebei de toestellen'); const draai = (x) => x.replace('ik', 'X').replace('ander', 'ik').replace('X', 'ander'); ok(ra.rij === draai(rd.rij), 'dezelfde volgorde'); ok(rd.rij.includes('ik'), 'B werd gegrepen'); ok(rd.st === 'end' && ra.st === 'end', 'allebei op het einde');
for (const p of [a, d]) await wacht(p, () => document.querySelectorAll('#uitList div').length >= 4, null, 9000); const uit = (p) => p.evaluate(() => [...document.querySelectorAll('#uitList div')].map((x) => x.textContent).join(' | ')), [ua, ud] = [await uit(a), await uit(d)]; console.log('A:', ua); console.log('B:', ud); ok(ua.split('|').length >= 4 && ud.split('|').length >= 4, 'de uitslag toont de eerste drie en de kinderen'); ok(!/rijdt nog/.test(ua + ud), 'niemand rijdt nog');
ok(!fouten.length, 'geen fouten ' + fouten.slice(0, 3)); await b.close(); srv.close(); console.log(fout ? fout + ' FOUT' : 'alles ok'); process.exit(fout ? 1 : 0);
