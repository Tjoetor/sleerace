// Robuustheid per piste (na `node build3d.mjs`): elke piste laden op kw=0, een stuk met de stuurautomaat rijden, fouten in de console verzamelen
// en het gewicht meten (tekenopdrachten en driehoeken van renderer.info). Daarna op één piste 5 races achter elkaar: groeien de geometrieën
// en texturen in het geheugen (renderer.info.memory)? Gebruik: node test/zwaar.mjs [piste,piste,...] [geheugenpiste]
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const PISTES = (process.argv[2] || 'flachau,duwgraat,ijsgrot,vlieg,lawine,bob,nacht,dorp,boost,muur').split(',');
const MEM = process.argv[3] || 'flachau';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const srv = serve3d(), base = `http://localhost:${srv.address().port}/`;
let bad = 0;
const open = async (q) => {
  const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, hasTouch: true });
  await page.addInitScript(() => { try { localStorage.setItem('sleerace.uitleg', '1'); } catch (e) {} });
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && !/ReadPixels|GPU stall/.test(m.text()))) errs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('response', (r) => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await page.goto(base + q);
  await page.waitForFunction(() => window.__game && window.__game.view.quality().modellen !== 'laden', null, { timeout: 180000 });
  return { page, errs };
};
const frame = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const info = (page) => page.evaluate(() => { const i = window.__game.view.renderer.info; return { calls: i.render.calls, tris: i.render.triangles, geo: i.memory.geometries, tex: i.memory.textures }; });
console.log('piste      menu: opdrachten/driehoeken   race (3 plekken): opdrachten max / driehoeken max   geheugen geo/tex   fouten');
const rows = [];
for (const id of PISTES) {
  const { page, errs } = await open(`?kw=0&p=${id}`);
  await frame(page); const m = await info(page);
  const race = [];
  for (const f of [0.1, 0.45, 0.8]) {
    await page.evaluate((f) => { const g = window.__game, p = g.player; g.setAuto(true); if (g.state !== 'race') { g.start(); g.tick(3.05); } p.path = 0; p.s = g.W.sFinish * f; p.d = 0; p.v = 14; for (let i = 0; i < 240; i++) g.tick(1 / 120); g.view.resetCamera(); }, f);
    await frame(page); race.push(await info(page));
  }
  await page.evaluate(() => { const g = window.__game; for (let i = 0; i < 60000 && g.state !== 'end'; i++) g.tick(1 / 120); });
  await frame(page);
  const r = { id, menuCalls: m.calls, menuTris: m.tris, calls: Math.max(...race.map((x) => x.calls)), tris: Math.max(...race.map((x) => x.tris)), geo: race[2].geo, tex: race[2].tex, end: await page.evaluate(() => window.__game.state), errs };
  rows.push(r); if (errs.length || r.end !== 'end') bad++;
  console.log(`${id.padEnd(10)} ${String(m.calls).padStart(5)} / ${String(m.tris).padStart(8)}   ${String(r.calls).padStart(5)} / ${String(r.tris).padStart(8)}   ${r.geo}/${r.tex}   ${r.end}  ${errs.length ? errs.slice(0, 4).join(' | ') : 'geen'}`);
  await page.close();
}
const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
const mc = med(rows.map((r) => r.calls)), mt = med(rows.map((r) => r.tris));
for (const r of rows) if (r.calls > 1.6 * mc || r.tris > 1.6 * mt) console.log(`ZWAAR: ${r.id} (${r.calls} opdrachten, ${r.tris} driehoeken; mediaan ${mc} / ${mt})`);
// geheugen: 5 races achter elkaar op dezelfde pagina
{
  const { page, errs } = await open(`?kw=0&p=${MEM}`);
  const mem = [];
  for (let k = 0; k < 5; k++) {
    await page.evaluate(() => { const g = window.__game; g.setAuto(true); g.start(); for (let i = 0; i < 60000 && g.state !== 'end'; i++) g.tick(1 / 120); });
    for (let i = 0; i < 3; i++) await frame(page);
    // terug naar het menu zoals een kind dat doet: NIEUWE RACE
    if (await page.isVisible('#again')) await page.click('#again'); for (let i = 0; i < 3; i++) await frame(page);
    mem.push(await info(page));
  }
  console.log(`geheugen na elke race op ${MEM}: ` + mem.map((x) => `${x.geo}/${x.tex}`).join(' → '));
  const grow = mem[4].geo - mem[1].geo, growT = mem[4].tex - mem[1].tex;
  console.log(grow > 2 || growT > 2 ? `LEK? geometrieën +${grow}, texturen +${growT} tussen race 2 en 5` : 'geen groei van geometrieën en texturen');
  if (grow > 2 || growT > 2 || errs.length) bad++;
  if (errs.length) console.log('fouten: ' + errs.join(' | '));
  await page.close();
}
console.log(bad ? `${bad} problemen` : 'alles ok');
await browser.close(); srv.close();
