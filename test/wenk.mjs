// Wie nog nooit veegde, ziet de volgende piste even om de hoek kijken (menu.js, hint). Staat het beeld daarna altijd weer recht? node test/wenk.mjs [breed hoog]
// 25 dec gevonden: tikte je net dan op SAMEN of een andere knop, dan bleef het beeld een vijfde opzij staan, tot in de race.
import { createRequire } from 'node:module';
import { serve3d } from './shot3d.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), [bw, bh] = process.argv.slice(2).map(Number).filter(Boolean).length > 1 ? process.argv.slice(2, 4).map(Number) : [390, 844]; let fout = 0;
const ok = (g, x) => { console.log((g ? 'ok    ' : 'FOUT  ') + x); if (!g) fout++; };
const srv = serve3d(), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: bw, height: bh }, hasTouch: true, isMobile: true, deviceScaleFactor: 0.5, locale: 'nl-BE' });
await c.route(/workers\.dev|supabase/, (r) => (/sbord|duel/.test(r.request().url()) ? r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '[]' }) : r.abort()));
await c.addInitScript(() => { const P = ['boost', 'flachau', 'bob']; for (const [k, v] of Object.entries({ 'sleerace.naam': 'Test', 'sleerace.gast': '1', 'sleerace.openingen': '3', 'sleerace.uitleg': '1', 'sleerace.races': '4', 'sleerace.coach': '{"n":4,"start":3}', 'sleerace.race': 'flachau',
  'sleerace.gereden': JSON.stringify(Object.fromEntries(P.map((x) => [x, 1]))), 'sleerace.doelen': JSON.stringify(Object.fromEntries(P.map((x) => [x, [1, 1, 1]]))), 'sleerace.pad': '{"v":1,"berg":{},"zag":["uitleg","vandaag","beker","boer","vrij"],"mis":{},"d1":20261201}' })) localStorage.setItem(k, v); });
const p = await c.newPage(); p.on('pageerror', (e) => ok(false, 'fout op de pagina: ' + e.message)); p.setDefaultTimeout(40000);
const stand = () => p.evaluate(() => { const x = (e) => { const m = /translateX\(([-\d.]+)|translate3d\(([-\d.]+)/.exec(e.style.transform); return m ? +(m[1] || m[2]) : 0; }; return { c: x(document.getElementById('c')), lagen: [...document.querySelectorAll('#beeld > *')].map((e) => [x(e), +getComputedStyle(e).opacity]) }; });
for (const [wat, tik] of [['niets', null], ['SAMEN', '#mModi [data-m=samen]'], ['BEKER', '#mModi [data-m=beker]'], ['START', '#go']]) {
  await p.goto(`http://localhost:${srv.address().port}/?account=nep&kw=0&p=flachau`); await p.waitForFunction(() => window.__game && !document.getElementById('splash') && !window.__game.bouwt);
  const zag = await p.waitForFunction(() => /-20%/.test([...document.querySelectorAll('#c, #beeld > *')].map((e) => e.style.transform).join()), null, { timeout: 15000, polling: 30 }).then(() => true, () => false);
  if (tik) await p.evaluate((s) => document.querySelector(s).click(), tik); await p.waitForTimeout(900); let s, recht = false; for (let i = 0; i < 40 && !recht; i++) { s = await stand(); recht = s.c === 0 && s.lagen.every(([x, o]) => x === 0 || o === 0); if (!recht) await p.waitForTimeout(150); }   // op een ander scherm mag er een nieuwe wenk komen
  ok(zag && recht, `de wenk, en dan ${wat}: het beeld staat weer recht (${JSON.stringify(s)})`);
}
await b.close(); srv.close(); console.log(fout ? fout + ' fout' : 'alles ok'); process.exit(fout ? 1 : 0);
