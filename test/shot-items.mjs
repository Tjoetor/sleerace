// Beelden van de items in de 3D-versie (na `node build3d.mjs`): ijsplek, ster, sneeuwstorm en lawine-item, elk op een stilstaand moment.
// Gebruik vanuit de repo-map: node test/shot-items.mjs <map> [ijs,ster,storm,lawine,vlam,lawinepiste,slide]  (slide altijd als laatste)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { serve3d } from './shot3d.mjs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
const out = process.argv[2] || 'shots'; mkdirSync(out, { recursive: true });
const srv = serve3d(), url = `http://localhost:${srv.address().port}/?kw=2`;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, hasTouch: true });
await page.addInitScript(() => { try { localStorage.setItem('sleerace.uitleg', '1'); } catch (e) {} });   // uitleg al gezien: het welkomvenster dekt anders de knoppen af
const errs = []; page.on('pageerror', (e) => errs.push(e.message));
await page.goto(url);
await page.waitForFunction(() => window.__game && window.__game.view.quality().modellen !== 'laden', null, { timeout: 120000 });
const shot = async (name, setup) => {
  if (setup === 'slide') { await page.evaluate(() => { window.requestAnimationFrame = () => 0; }); await page.waitForTimeout(400); }   // spel stilzetten: het sliden gaat anders meteen weer uit
  const info = await page.evaluate((setup) => {
    const g = window.__game, p = g.player, R = g.R, T = g.T;
    g.setAuto(true); g.start(); g.tick(3.05);
    for (const b of R.boxes) b.cd = 999; R.balls.length = 0;
    const put = (r, s, d) => Object.assign(r, { path: 0, s, prog: s, d, v: 16, vd: 0, h: 0, air: false, mode: 'race', item: null, star: 0, storm: 0, ice: 0, inv: 0, shield: false });
    const bots = R.racers.filter((r) => r !== p);
    bots.forEach((b, i) => put(b, 1500 - i * 12, 0));
    put(p, 1690, 0);
    const use = (r, it) => { r.item = it; g.useItem(R, r, T); };
    if (setup === 'ijs') { put(bots[0], 1712, 1.5); put(bots[1], 1722, -2); use(bots[0], 'ijs'); use(bots[1], 'ijs'); for (let i = 0; i < 20; i++) g.tick(1 / 120); p.item = 'ijs'; }
    if (setup === 'ster') { put(bots[0], 1702, 2.5); use(bots[0], 'ster'); use(p, 'ster'); for (let i = 0; i < 30; i++) g.tick(1 / 120); p.item = 'ster'; }
    if (setup === 'storm') { put(bots[0], 1670, 0); use(bots[0], 'storm'); for (let i = 0; i < 40; i++) g.tick(1 / 120); p.item = 'storm'; }
    if (setup === 'lawine') { put(bots[0], 1640, 0); bots[0].prog = 1640; p.prog = 1690; use(bots[0], 'lawine'); for (let i = 0; i < 240 && !R.balls.some((b) => b.kind === 2 && b.hang > 0.55); i++) g.tick(1 / 120); p.item = 'lawine'; }
    if (setup === 'vlam') { put(bots[0], 1701, 2.6); bots[0].boost = 1; p.boost = 1; for (let i = 0; i < 30; i++) g.tick(1 / 120); }
    if (setup === 'lawinepiste') { put(p, 2084, 0); p.v = 27; Object.assign(p, { av: 2084 - 11, avDone: true, rockT: 99, rocks: [{ s: 2084 + 21, d: 0.4, t: 0.5, v: 10 }, { s: 2084 + 34, d: -3.2, t: 0, v: 10 }, { s: 2084 + 44, d: 3, t: 0.85, v: 10 }] }); for (let i = 0; i < 12; i++) g.tick(1 / 120); }
    g.view.resetCamera();
    // powerslide: de simulatie zet het sliden meteen weer uit, dus het spel stilzetten en dit ene beeld zelf tekenen (als laatste beeld vragen)
    if (setup === 'slide') { put(bots[0], 1700, 2.6); for (const r of [p, bots[0]]) { r.sliding = true; r.boost = r === p ? 1 : 0.5; } for (let i = 0; i < 4; i++) g.view.render(R, 0.03); }
    return { s: Math.round(p.s), boost: p.boosting, av: p.av == null ? null : Math.round(p.s - p.av), brokken: (p.rocks || []).length, ballen: R.balls.map((b) => (b.kind || 0) + '@' + Math.round(b.s)), ster: +p.star.toFixed(1), storm: +p.storm.toFixed(1), tekst: document.getElementById('banner').textContent };
  }, setup);
  if (setup !== 'slide') await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.screenshot({ path: `${out}/${name}.png` });
  console.log(name, JSON.stringify(info));
};
for (const k of (process.argv[3] ? process.argv[3].split(',') : ['ijs', 'ster', 'storm', 'lawine', 'vlam', 'lawinepiste', 'slide'])) await shot(k, k);
console.log(errs.length ? 'FOUTEN: ' + errs.join(' | ') : 'geen paginafouten');
await browser.close(); srv.close();
