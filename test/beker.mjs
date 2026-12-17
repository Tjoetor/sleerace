// Kampioenschap: beker kiezen, 4 races met de stuurautomaat, stand na elke race, medaille op het eind. Beelden in argv[2] (standaard /tmp/beker).
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const out = process.argv[2] || '/tmp/beker'; mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, hasTouch: true });
const errs = []; page.on('pageerror', (e) => errs.push(e.message));
const srv = serve3d(); const base = `http://localhost:${srv.address().port}/`;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) process.exitCode = 1; };
const vis = (s) => page.isVisible(s);
const ready = () => page.waitForFunction(() => window.__game && window.__game.view.quality().modellen !== 'laden', null, { timeout: 120000 });
await page.goto(base + '?kw=0&p=boost&taal=nl'); await ready();
if (await vis('#helpPop')) await page.click('#helpOk');
ok(await vis('#cupBtn'), 'knop KAMPIOENSCHAP op het startscherm');
await page.evaluate(() => document.querySelector('.hub .cup').click()); await page.waitForTimeout(300); await page.screenshot({ path: out + '/1-kies.png' });
await page.click('[data-c="sneeuw"]'); await page.waitForTimeout(300);
ok(await vis('#cupBar') && !(await vis('#pistes')), 'beker loopt: balk in plaats van pistekeuze');
await page.screenshot({ path: out + '/2-start.png' });
const pistes = ['boost', 'flachau', 'bob', 'dorp'];
for (let k = 0; k < 4; k++) {
  if (k > 0) { await page.waitForURL(new RegExp('p=' + pistes[k])); await ready(); }
  ok((await page.evaluate(() => window.__game.PISTE)) === pistes[k], `race ${k + 1}: piste ${pistes[k]}`);
  ok((await page.textContent('#cupBar')).includes(`Race ${k + 1} van 4`), `race ${k + 1}: balk zegt race ${k + 1} van 4`);
  await page.evaluate(() => { const g = window.__game; g.setAuto(true); g.start(); for (let i = 0; i < 60000 && g.state !== 'end'; i++) g.tick(1 / 120); for (let i = 0; i < 400; i++) g.tick(1 / 120); });
  await page.waitForSelector('#endScr:not(.hide)', { timeout: 20000 });
  const rows = await page.$$eval('.cupTab > div', (d) => d.length);
  ok(rows >= 6, `race ${k + 1}: stand met ${rows} rijen`);
  await page.screenshot({ path: `${out}/3-na-race-${k + 1}.png` });
  ok((await page.textContent('#cupNext')) === (k < 3 ? 'VOLGENDE RACE' : 'KLAAR'), 'knop ' + (k < 3 ? 'VOLGENDE RACE' : 'KLAAR'));
  if (k < 3) await page.click('#cupNext');
}
ok(/BEKER|GOUD|ZILVER|BRONS|e$/.test(await page.textContent('#resPlace')), 'eindstand: ' + await page.textContent('#resPlace'));
await page.click('#cupNext'); await page.waitForTimeout(300);
ok(!(await vis('#cupBar')) && await vis('#pistes') && (await page.evaluate(() => window.__game.cup)) === null, 'na KLAAR: gewone startscherm');
ok(errs.length === 0, 'geen paginafouten ' + errs.join(' | '));
await browser.close(); srv.close();
