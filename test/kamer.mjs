// Samen racen via de kamers op Cloudflare (net.js + sleddor-dev/src/kamer.js): twee toestellen zien elkaar, starten samen en zien elkaar rijden, een verbinding die wegvalt
// komt vanzelf terug, en wie weggaat, verdwijnt.
//   node build3d.mjs && (in sleddor-dev: npx wrangler dev --port 8799) && node test/kamer.mjs [piste]      node test/kamer.mjs boost echt = via de echte server, in een eigen testkamer
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
const { chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright'), root = process.env.ROOT || new URL('../docs', import.meta.url).pathname, P = process.argv[2] || 'boost', ECHT = process.argv[3] === 'echt';
const type = { html: 'text/html; charset=utf-8', webp: 'image/webp', png: 'image/png' }, KAMER = 'TEST' + Math.random().toString(36).slice(2, 8).toUpperCase();
const srv = createServer((q, s) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; if (p.includes('..') || !existsSync(root + p)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', type[p.split('.').pop()] || 'model/gltf-binary'); s.end(readFileSync(root + p)); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(ECHT && process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } } : {}) });
let fout = 0; const ok = (v, wat) => { console.log(v ? 'ok   ' : 'FOUT ', wat); if (!v) fout++; }, fouten = [];
const tab = async (naam, q) => {
  const c = await b.newContext({ viewport: { width: 215, height: 466 }, hasTouch: true, isMobile: true, deviceScaleFactor: 0.5 }); await c.route(/workers\.dev|supabase/, (r) => r.abort());
  await c.addInitScript((naam) => {
    for (const [k, v] of Object.entries({ 'sleerace.races': '9', 'sleerace.pad': '{"v":1,"oud":1,"berg":{"boer":2,"tover":2,"ijs":2,"woestijn":2,"zwart":2,"kermis":2,"wereld":2,"dino":2,"ruimte":2},"zag":["uitleg","vandaag","beker","boer","vrij","tover","feest","ijs","week","woestijn","zwart","kermis","wereld","dino","ruimte"],"mis":{}}', 'sleerace.uitleg': '1', 'sleerace.gast': '1', 'sleerace.openingen': '2', 'sleerace.naam': naam })) localStorage.setItem(k, v);
    window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 60);
    window.__ws = []; const W = window.WebSocket; window.WebSocket = class extends W { constructor(...a) { super(...a); window.__ws.push(this); } };   // om de verbinding hieronder te kunnen breken
  }, naam);
  const p = await c.newPage(); p.on('pageerror', (e) => fouten.push(naam + ': ' + e.message));
  await p.goto(`http://localhost:${srv.address().port}/?kw=0&geenbeeld=1&p=${P}${ECHT ? '' : '&kamerapi=' + encodeURIComponent(process.env.KAMERAPI || 'ws://localhost:8799/api/kamer/')}${q}`);
  await p.waitForFunction(() => window.__game && !document.getElementById('splash'), null, { timeout: 60000 }); return p;
};
const wacht = (p, f, arg, t = 15000) => p.waitForFunction(f, arg, { timeout: t }).then(() => true, () => false);
const [a, d] = await Promise.all([tab('Andy', ''), tab('Viktor', '')]), erin = (p) => p.evaluate((k) => { window.__game.kamerIn(k); window.__game.hubSet('samen'); }, KAMER);
await erin(a); await wacht(a, () => window.__game.online && window.__ws.length); await erin(d);
const ander = () => window.__game.R.racers.some((r) => r.remote);
ok(await wacht(a, ander) && await wacht(d, ander), 'ze zien elkaar in de kamer'); ok(await a.evaluate(() => window.__game.R.racers.find((r) => r.remote)?.name) === 'Viktor', 'met de juiste naam');
await a.evaluate(() => document.getElementById('go').click()); ok(await wacht(d, () => window.__game.state !== 'menu'), 'Andy start, Viktor start mee');
for (const p of [a, d]) await p.evaluate(() => window.__game.setAuto(true, true));
const rijdt = (p, s) => wacht(p, (s) => window.__game.player.s > s && window.__game.R.racers.find((r) => r.remote && !r.bot)?.s > s, s, 60000);
ok(await rijdt(a, 120) && await rijdt(d, 120), 'ze zien elkaar rijden');
const zie = (p) => p.evaluate(() => { const g = window.__game, r = [...g.remotes.values()][0]; return { ik: g.player.s, ander: r.s, bots: g.bots.map((x) => x.s), eigen: g.bots.filter((x) => !x.remote).length }; });
const [za, zd] = await Promise.all([zie(a), zie(d)]); console.log(JSON.stringify({ andy: [za.ik | 0, za.ander | 0], viktor: [zd.ik | 0, zd.ander | 0] }));
ok(Math.abs(za.ander - zd.ik) < 30 && Math.abs(zd.ander - za.ik) < 30, 'op dezelfde plaats'); ok(za.eigen > 0 && zd.eigen === 0 && za.bots.length === zd.bots.length, `dezelfde ${za.bots.length} computer-sleeën, gereden door Andy`);
// de verbinding van Viktor valt weg: hij komt vanzelf terug en rijdt gewoon verder mee
const n = await d.evaluate(() => { const n = window.__ws.length; window.__ws.at(-1).close(); window.__ws.at(-1).onclose?.({}); return n; });
ok(await wacht(d, (n) => window.__ws.length > n && window.__ws.at(-1).readyState === 1, n), 'verbinding weg: Viktor verbindt vanzelf opnieuw');
await wacht(a, () => window.__game.remotes.size); const s0 = (await zie(a)).ander; ok(await wacht(a, (s0) => [...window.__game.remotes.values()][0]?.s > s0 + 40, s0, 30000), 'Andy ziet hem weer verder rijden');
// dood zonder dat iemand het zegt (tunnel, vliegtuigstand): er komt niets meer binnen
const m = await d.evaluate(() => { const w = window.__ws.at(-1); w.onmessage = null; w.send = () => {}; return window.__ws.length; });
await d.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); ok(await wacht(d, (m) => window.__ws.length > m && window.__ws.at(-1).readyState === 1, m, 12000), 'dode verbinding na terugkeer uit de achtergrond: binnen enkele tellen opnieuw');
await d.close(); ok(await wacht(a, () => !window.__game.remotes.size, null, 45000), 'Viktor sluit het spel: weg bij Andy');
ok(!fouten.length, 'geen fouten ' + fouten.slice(0, 3)); await b.close(); srv.close(); console.log(fout ? fout + ' FOUT' : 'alles ok'); process.exit(fout ? 1 : 0);
