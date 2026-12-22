// Pistekeuze (Andy, 17 dec): een kaart aantikken kiest alleen (geen herladen); START laadt de gekozen piste en die start meteen.
// Dezelfde piste houden = gewoon starten zonder te laden. node test/pistekeuze.mjs
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const srv = serve3d(), port = srv.address().port;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errs = [], fails = [];
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FOUT ') + t); if (!c) fails.push(t); };
const ctx = await browser.newContext({ viewport: { width: 852, height: 393 } });
await ctx.addInitScript(() => { try { localStorage.setItem('sleerace.uitleg', '1'); localStorage.setItem('sleerace.gast', '1'); localStorage.setItem('sleerace.naam', 'Sam'); localStorage.setItem('sleerace.coach', '1'); localStorage.setItem('sleerace.gereden', '{"flachau":1,"duwgraat":1,"ijsgrot":1}'); } catch (e) {} });
const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
await p.goto(`http://localhost:${port}/?kw=0&geenbeeld=1&taal=nl&p=flachau`); await p.waitForFunction(() => window.__game && !document.getElementById('splash'), null, { timeout: 90000 });
await p.evaluate(() => { window.__zelfde = 1; });
await p.evaluate(() => { const b = document.querySelector('#hub [data-t=race]'); if (b) b.click(); }); await p.waitForTimeout(400);
await p.click('.pk[data-id="duwgraat"]'); await p.waitForTimeout(800);
const na = await p.evaluate(() => ({ zelfde: window.__zelfde === 1, url: location.search, sel: document.querySelector('.pk.sel') && document.querySelector('.pk.sel').dataset.id, piste: window.__game.PISTE, state: window.__game.state }));
ok(na.zelfde && na.url.includes('p=flachau') && na.sel === 'duwgraat' && na.piste === 'flachau' && na.state === 'menu', `kaart aantikken: niet herladen, Rode Duwgraat gekozen (${na.sel}), nog op het startscherm`);
await p.click('.pk[data-id="ijsgrot"]'); await p.waitForTimeout(300);
ok(await p.evaluate(() => window.__zelfde === 1 && document.querySelector('.pk.sel').dataset.id === 'ijsgrot' && document.querySelectorAll('.pk.sel').length === 1), 'nog een andere kaart: ook niet herladen, één kaart gekozen');
await p.click('.pk[data-id="duwgraat"]'); await p.waitForTimeout(300);
await Promise.all([p.waitForURL(/p=duwgraat/, { timeout: 30000 }), p.click('#go')]);
await p.waitForFunction(() => window.__game && window.__game.PISTE === 'duwgraat', null, { timeout: 90000 });
const t0 = Date.now();
await p.waitForFunction(() => window.__game.state === 'count' || window.__game.state === 'race', null, { timeout: 90000 }).catch(() => {});
const st = await p.evaluate(() => ({ state: window.__game.state, start: document.getElementById('startScr').classList.contains('hide') }));
ok((st.state === 'count' || st.state === 'race') && st.start, `START: Rode Duwgraat laadt en start meteen (${st.state}, ${Date.now() - t0} ms na het laden)`);
// zelfde piste: gewoon starten, zonder te laden
const p2 = await ctx.newPage(); p2.on('pageerror', (e) => errs.push(e.message));
await p2.goto(`http://localhost:${port}/?kw=0&geenbeeld=1&taal=nl&p=flachau`); await p2.waitForFunction(() => window.__game && !document.getElementById('splash'), null, { timeout: 90000 });
await p2.evaluate(() => { window.__zelfde = 1; }); await p2.waitForTimeout(500);
ok(await p2.evaluate(() => window.__game.state === 'menu'), 'gewoon openen: blijft op het startscherm (start niet vanzelf)');
await p2.click('#go'); await p2.waitForTimeout(500);
ok(await p2.evaluate(() => window.__zelfde === 1 && window.__game.state !== 'menu'), 'START op dezelfde piste: start zonder te laden');
ok(errs.length === 0, 'geen paginafouten' + (errs.length ? ': ' + errs.join(' | ') : ''));
await browser.close(); srv.close();
console.log(fails.length ? `\n${fails.length} FOUT` : '\nalles ok'); process.exitCode = fails.length ? 1 : 0;
