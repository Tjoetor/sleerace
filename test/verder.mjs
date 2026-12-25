// Waar brengt het spel je naartoe? (25 dec) Na de laatste piste van een berg stond de grote knop op OPNIEUW terwijl er een nieuwe berg open was, en elke nieuwe dag begon op
// de piste die je al kende. Nu wijzen de grote knop, het startscherm en de eerste piste bij het openen allemaal naar de volgende nieuwe piste van je pad.
//   node build3d.mjs && node test/verder.mjs [breed hoog]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), root = new URL('../docs', import.meta.url).pathname, [, , bw = 390, bh = 844] = process.argv;
const type = { html: 'text/html; charset=utf-8', webp: 'image/webp', png: 'image/png' };
const srv = createServer((q, s) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; if (p.includes('..') || !existsSync(root + p)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', type[p.split('.').pop()] || 'model/gltf-binary'); s.end(readFileSync(root + p)); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let fout = 0; const ok = (v, wat) => { console.log(v ? 'ok   ' : 'FOUT ', wat); if (!v) fout++; };
const SNEEUW = ['boost', 'flachau', 'bob', 'dorp', 'school', 'blazer', 'spelen', 'husky', 'fort', 'slalom'], een = (l, v) => Object.fromEntries(l.map((x) => [x, v]));
// de stand van een speler: welke pistes hij uitreed, hoeveel sterren elk, wat de laatste was
const stand = (gereden, sterren, piste, meer = {}) => ({ 'sleerace.naam': 'Lotte', 'sleerace.gast': '1', 'sleerace.uitleg': '1', 'sleerace.races': '30', 'sleerace.coach': '{"n":30,"stuur":3,"sliert":2,"trick":1}', 'sleerace.openingen': '9', 'sleerace.geveegd': '1', 'sleerace.feestdag': '{"alle":1}',
  'sleerace.gereden': JSON.stringify(een(gereden, 1)), 'sleerace.doelen': JSON.stringify(Object.fromEntries(gereden.map((p) => [p, sterren[p] || sterren.x]))), 'sleerace.piste': piste, 'sleerace.race': piste,
  'sleerace.pad': JSON.stringify({ v: 1, berg: {}, zag: ['uitleg', 'vandaag', 'beker', 'boer', 'vrij', 'tover', 'feest', 'ijs', 'week', 'woestijn', 'kist27'], mis: {}, d1: 20260101 }), ...meer });
const pagina = async (seed, opties = {}) => {
  const c = await b.newContext({ viewport: { width: +bw, height: +bh }, hasTouch: true, isMobile: true, deviceScaleFactor: 0.4, locale: 'nl-BE' }); await c.route(/workers\.dev|supabase/, (r) => r.abort());
  await c.addInitScript(([seed, offline]) => { for (const k in seed) if (localStorage.getItem(k) == null) localStorage.setItem(k, seed[k]); if (offline) Object.defineProperty(navigator, 'onLine', { get: () => false }); setInterval(() => { const v = window.__game && window.__game.view; if (v && !v.stil) { v.stil = 1; v.render = () => {}; } }, 40); }, [seed, !!opties.offline]);
  const p = await c.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', (e) => ok(false, 'fout op de pagina: ' + e.message)); await p.goto(`http://localhost:${srv.address().port}/?kw=1&account=nep&taal=nl${opties.q || ''}`); await p.waitForFunction(() => window.__game && !document.getElementById('splash') && !window.__game.bouwt); return p;
};
const waar = (p) => p.evaluate(() => [window.__game.PISTE, window.__game.keuze.race].join(' ')), knop = (p) => p.evaluate(() => { const z = (l) => l.map((i) => document.getElementById(i)).find((e) => e && e.offsetParent); const g = z(['nextP', 'again', 'cupNext']), k = z(['nextR', 'againR']); return [g && g.id, g && g.textContent, k && k.id].join('|'); });
// een echte rit, met de plaats die we willen (de vensters over iets nieuws gaan meteen dicht)
const rit = async (p, plaats, tijd = 300) => { await p.waitForFunction(() => ['count', 'race'].includes(window.__game.state) && !window.__game.bouwt); await p.evaluate(([plaats, tijd]) => { const g = window.__game, pl = g.player; g.setAuto(false, true); for (let i = 0; i < 130; i++) g.tick(1 / 30); const L = g.W.sFinish; if (g.R.baas) { g.R.baas.r.s = L - 6; g.R.baas.r.path = 0; for (let i = 0; i < 20; i++) g.tick(1 / 30); } else g.R.racers.filter((x) => x !== pl).slice(0, plaats - 1).forEach((x, i) => { x.s = L - 3 + i * 0.1; x.path = 0; x.d = 2; }); pl.time = tijd; Object.assign(pl, { s: L - 8, path: 0, d: 0, h: 0 }); for (let i = 0; i < 700 && document.getElementById('endScr').classList.contains('hide'); i++) g.tick(1 / 30); }, [plaats, tijd]);
  await p.waitForTimeout(700); for (let i = 0; i < 6; i++) { if (!await p.evaluate(() => { const e = document.getElementById('nieuwScr'); if (!e || e.classList.contains('hide')) return false; (e.querySelector('[data-n="nee"]') || e.querySelector('[data-n]')).click(); return true; })) break; await p.waitForTimeout(400); } };
const start = (p) => p.evaluate(() => document.getElementById('go').click());
const delen = [
  async () => {   // de laatste piste van de berg, voor het eerst
    const p = await pagina(stand(SNEEUW.slice(0, 9), { x: [1, 1, 0] }, 'slalom'), {}); ok(await waar(p) === 'slalom slalom', 'een piste die je nog niet uitreed, blijft klaarstaan bij het openen'); await start(p); await rit(p, 5); ok(await knop(p) === 'nextP|VOLGENDE BERG|againR', 'de laatste piste van een berg: de grote knop is VOLGENDE BERG (' + await knop(p) + ')');
    await p.evaluate(() => document.getElementById('menu').click()); ok(await p.evaluate(() => window.__game.keuze.race) === 'alm', 'MENU: op het startscherm staat de eerste piste van die berg klaar'); await p.waitForFunction(() => window.__game.PISTE === 'alm' && !window.__game.bouwt); await start(p); await rit(p, 4); ok(await knop(p) === 'nextP|VOLGENDE PISTE|againR', 'daarna gaat het gewoon verder met VOLGENDE PISTE');
    await p.evaluate(() => { window.__game.naarMenu('race'); window.__game.keuze.race = 'slalom'; window.__game.menu.teken(1); }); await p.waitForFunction(() => window.__game.PISTE === 'slalom' && !window.__game.bouwt); await start(p); await rit(p, 4); ok(await knop(p) === 'again|OPNIEUW|nextR', 'een piste die je al kende: OPNIEUW (' + await knop(p) + ')'); await p.context().close();
  },
  async () => {   // vast op een piste: drie keer niets nieuws (telkens trager, want een record is ook iets nieuws)
    const s = stand(SNEEUW, { x: [1, 0, 0], flachau: [0, 0, 0], slalom: [1, 0, 0] }, 'slalom'); s['sleerace.doelen'] = JSON.stringify({ ...een(SNEEUW, [0, 0, 0]), boost: [1, 0, 0], slalom: [1, 0, 0] });
    const p = await pagina(s); ok(await waar(p) === 'flachau flachau', 'alles al gereden: bij het openen staat de eerste piste met de minste sterren klaar (' + await waar(p) + ')'); await p.evaluate(() => { window.__game.keuze.race = 'slalom'; window.__game.menu.teken(1); }); await p.waitForFunction(() => window.__game.PISTE === 'slalom' && !window.__game.bouwt); await start(p);
    for (let i = 0; i < 3; i++) { await rit(p, 5, 300 + 20 * i); const k = await knop(p); ok(k === (i < 2 ? 'again|OPNIEUW|nextR' : 'nextP|VOLGENDE PISTE|againR'), `${i + 1} keer niets nieuws: ${k}`); await p.evaluate((i) => document.getElementById(i < 2 ? 'again' : 'nextP').click(), i); await p.waitForTimeout(200); }
    await p.waitForFunction(() => window.__game.state !== 'end' && window.__game.PISTE === 'flachau' && !window.__game.bouwt); ok(true, 'en die gaat naar de piste met de minste sterren'); await p.context().close();
  },
  async () => {   // de baas: verloren, en de volgende keer dat je opent
    const l = SNEEUW.slice(0, 4); let p = await pagina(stand(l, { x: [1, 0, 0] }, 'bsneeuw')); ok(await waar(p) === 'bsneeuw bsneeuw', 'een baas waar je nog niet tegen vocht, blijft klaarstaan'); await start(p); await rit(p, 2); ok(await knop(p) === 'again|OPNIEUW|nextR', 'verloren van de baas: OPNIEUW, en ernaast verder'); await p.reload(); await p.waitForFunction(() => window.__game && !document.getElementById('splash') && !window.__game.bouwt); ok(await waar(p) === 'school school', 'de volgende keer staat de volgende nieuwe piste klaar'); await p.context().close();
    p = await pagina(stand(l, { x: [1, 0, 0] }, 'd260101mkboost')); ok(await waar(p) === 'school school', 'de piste van een andere dag was de laatste: ook dan de volgende nieuwe'); await p.context().close();
    p = await pagina(stand(l, { x: [1, 0, 0] }, 'dorp'), { offline: true }); ok(await waar(p) === 'dorp dorp', 'zonder internet blijft de laatste piste staan: die staat op het toestel'); await p.context().close();
    p = await pagina(stand(l, { x: [1, 0, 0] }, 'dorp'), { q: '&p=bob' }); ok(await waar(p) === 'bob bob', 'een piste uit een link gaat altijd voor'); await p.context().close();
  },
  async () => {   // goud: na de eerste gouden piste de volgende gouden
    const p = await pagina(stand(SNEEUW, { x: [1, 1, 1] }, 'goudboost', { 'sleerace.bazen': '{"sneeuw":1}' })); ok(await waar(p) === 'goudboost goudboost', 'een gouden piste blijft staan'); await start(p); await rit(p, 3); ok(await knop(p) === 'nextP|VOLGENDE PISTE|againR', 'goud voor het eerst uitgereden: VOLGENDE PISTE (' + await knop(p) + ')'); await p.evaluate(() => document.getElementById('menu').click()); ok(await p.evaluate(() => window.__game.keuze.race) === 'goudflachau', 'en dat is de volgende gouden'); await p.context().close();
  },
];
for (let i = 0; i < delen.length; i += 2) await Promise.all(delen.slice(i, i + 2).map((f) => f()));   // twee tegelijk
await b.close(); srv.close(); console.log(fout ? `${fout} fouten` : 'alles ok'); process.exit(fout ? 1 : 0);
