// Samen spelen in één tabbladenpaar (22 dec): een kamer openen, iemand komt erbij, een andere piste starten zonder herladen, weggaan, en iemand die te laat komt.
//   node build3d.mjs && node test/samen.mjs          (?lokaal=1: de tabs praten via BroadcastChannel, geen server nodig)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), root = new URL('../docs', import.meta.url).pathname;
const type = { html: 'text/html; charset=utf-8', webp: 'image/webp', png: 'image/png' };
const srv = createServer((q, s) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; if (p.includes('..') || !existsSync(root + p)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', type[p.split('.').pop()] || 'model/gltf-binary'); s.end(readFileSync(root + p)); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let fout = 0; const ok = (v, wat) => { console.log(v ? 'ok   ' : 'FOUT ', wat); if (!v) fout++; };
const c = await b.newContext({ viewport: { width: 215, height: 466 }, hasTouch: true, isMobile: true, deviceScaleFactor: 0.5 }), fouten = [];
await c.route(/workers\.dev|supabase/, (r) => r.abort());
await c.addInitScript(() => { for (const [k, v] of Object.entries({ 'sleerace.races': '9', 'sleerace.pad': '{"v":1,"oud":1,"berg":{"boer":2,"tover":2,"ijs":2,"woestijn":2,"zwart":2,"kermis":2,"wereld":2,"dino":2,"ruimte":2},"zag":["uitleg","vandaag","beker","boer","vrij","tover","feest","ijs","week","woestijn","zwart","kermis","wereld","dino","ruimte"],"mis":{}}', 'sleerace.uitleg': '1', 'sleerace.gast': '1', 'sleerace.openingen': '2', 'sleerace.gereden': '{"boost":1,"flachau":1,"bob":1}' })) if (localStorage.getItem(k) == null) localStorage.setItem(k, v);
  window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 150); });   // op een klok: een tabblad op de achtergrond krijgt geen beelden, en er draaien drie werelden op één processor
const tab = async (naam, q) => { const p = await c.newPage(); p.on('pageerror', (e) => fouten.push(naam + ': ' + e.message)); await p.addInitScript((n) => { sessionStorage.setItem('wie', n); }, naam); await p.goto(`http://localhost:${srv.address().port}/?lokaal=1&account=nep&kw=1&${q}`); await p.waitForFunction(() => window.__game, null, { timeout: 30000 }); return p; };
const wacht = (p, f, arg, t = 12000) => p.waitForFunction(f, arg, { timeout: t }).then(() => true, () => false);
const a = await tab('A', 'p=boost'); await a.evaluate(() => { localStorage.setItem('sleerace.naam', 'Andy'); window.__game.kamerIn('TESTKAMER'); window.__game.hubSet('samen'); window.zelfde = 1; });
const d = await tab('B', 'p=flachau&k=testkamer'); await d.evaluate(() => { window.zelfde = 1; });
ok(await wacht(a, () => window.__game.R.racers.some((r) => r.remote)), 'A ziet B in de kamer'); ok(await wacht(d, () => window.__game.R.racers.some((r) => r.remote)), 'B ziet A in de kamer');
await a.evaluate(() => { const m = window.__game.menu; while (window.__game.keuze.samen !== 'bob') m.ga(1); });
ok(await wacht(a, () => window.__game.PISTE === 'bob' && !window.__game.bouwt), 'A kiest de Bobbaan: de wereld wisselt');
ok(await wacht(d, () => window.__game.keuze.samen === 'bob'), 'B ziet welke piste het wordt');
await a.evaluate(() => document.getElementById('go').click());
ok(await wacht(d, () => window.__game.PISTE === 'bob' && window.__game.state !== 'menu'), 'B start mee, op dezelfde piste');
const vooruit = (p, n) => p.evaluate((n) => { for (let i = 0; i < n; i++) window.__game.tick(1 / 30); }, n);   // de klok zelf vooruitdraaien
await vooruit(a, 100); await vooruit(d, 100); ok(await a.evaluate(() => window.__game.state === 'race') && await d.evaluate(() => window.__game.state === 'race'), 'allebei in de race');
await a.evaluate(() => window.__game.setAuto(true, true)); const s0 = await d.evaluate(() => window.__game.R.racers.find((r) => r.remote).s); await vooruit(a, 90); await a.waitForTimeout(2500);
ok(await d.evaluate((s) => window.__game.R.racers.find((r) => r.remote).s > s + 2, s0), 'B ziet A rijden');
ok((await a.evaluate(() => window.__game.R.racers.length)) === (await d.evaluate(() => window.__game.R.racers.length)), 'evenveel sleeën bij A en B');
// een computer-slee die valt, mag de race niet meesleuren (tot 23 dec werd elke slee NaN zodra er in een kamer een computer-slee viel)
await a.evaluate(() => { const g = window.__game; for (const r of g.R.racers) if (r.bot && !r.remote) { r.mode = 'crash'; r.crashT = 0; r.crashDir = 1; r.crashCause = 'wand'; r.lostNew = true; } }); await vooruit(a, 60); await a.waitForTimeout(600); await vooruit(d, 30);
for (const [n, p] of [['A', a], ['B', d]]) ok(await p.evaluate(() => window.__game.R.racers.every((r) => Number.isFinite(r.s) && Number.isFinite(r.d) && Number.isFinite(r.prog))), 'na de val van de computer-sleeën rijdt iedereen verder bij ' + n);
await d.evaluate(() => window.__game.naarMenu()); ok(await wacht(d, () => window.__game.state === 'menu' && document.getElementById('stage').classList.contains('samenAan')), 'B stopt en staat terug in de kamer');
await d.evaluate(() => window.__game.hubSet('race')); ok(await wacht(d, () => !document.getElementById('stage').classList.contains('samenAan') && window.__game.state === 'menu'), 'B gaat weg en staat weer alleen aan de start');
ok(await wacht(a, () => !window.__game.R.racers.some((r) => r.remote)), 'A merkt dat B weg is');
ok(await d.evaluate(() => window.zelfde === 1) && await a.evaluate(() => window.zelfde === 1), 'nergens is de pagina herladen');
await d.close(); const e = await tab('C', 'p=flachau&k=testkamer'); ok(await wacht(e, () => window.__game.R.racers.some((r) => r.remote), null, 25000), 'C komt te laat, tijdens de race, en ziet A'); ok(await e.evaluate(() => window.__game.state === 'menu'), 'C wacht in de kamer');
ok(!fouten.length, 'geen fouten op de pagina ' + fouten.join(' | '));
await b.close(); srv.close(); console.log(fout ? fout + ' FOUT' : 'alles ok'); process.exit(fout ? 1 : 0);
