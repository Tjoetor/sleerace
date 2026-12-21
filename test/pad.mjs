// Het pad (stap 5): bekers op een rij. De eerste is open, een podium opent de volgende, goud krijgt een gouden rand,
// de geheime Sterrenbeker gaat open bij 24 sterren en rijdt tegen de snelste sleeën. node test/pad.mjs
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const srv = serve3d();
const base = `http://localhost:${srv.address().port}/?kw=0&geenbeeld=1&taal=nl`;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errs = [], fails = [];
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FOUT ') + t); if (!c) fails.push(t); };
const IDS = ['boost', 'flachau', 'bob', 'dorp', 'ijsgrot', 'lawine', 'nacht', 'vlieg', 'duwgraat', 'muur'];
const stars = (n, skip) => { const o = {}; let k = 0; for (const id of IDS) { o[id] = [0, 0, 0]; for (let j = 0; j < 3; j++) if (!(skip && id === skip[0] && skip[1].includes(j)) && k < n) { o[id][j] = 1; k++; } } return o; };
// een nieuw toestel (eigen opslag) met deze bekers, sterren en eventueel een lopende beker
async function device(store, q = '&p=boost', size = { width: 852, height: 393 }) {
  const ctx = await browser.newContext({ viewport: size });
  await ctx.addInitScript((store) => { try { if (!localStorage.getItem('sleerace.uitleg')) { localStorage.setItem('sleerace.uitleg', '1'); for (const k in store) localStorage.setItem(k, JSON.stringify(store[k])); } } catch (e) {} window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 16); }, store);
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base + q); await p.waitForFunction(() => window.__game, null, { timeout: 60000 }); await p.evaluate(() => { window.__game.view.render = () => {}; });
  return p;
}
const cards = (p) => p.evaluate(() => [...document.querySelectorAll('#cups .cupCard')].map((b) => ({ id: b.dataset.c || '', dicht: b.disabled, goud: b.classList.contains('goud'), nieuw: !!b.querySelector('.nw'), txt: b.textContent.replace(/\s+/g, ' ').trim() })));
const nieuwBtn = (p) => p.evaluate(() => document.getElementById('cupBtn').classList.contains('nieuw'));
const fits = (p, sel) => p.evaluate((sel) => { const c = document.querySelector(sel), b = c.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight + 1 && b.left >= 0 && b.right <= innerWidth + 1 && c.scrollHeight <= c.clientHeight + 1 && c.scrollWidth <= c.clientWidth + 1; }, sel);

// ---- nieuw toestel: alleen de Sneeuwbeker is open
let P = await device({});
ok(!(await nieuwBtn(P)), 'nieuw toestel: geen vlagje NIEUW op de knop KAMPIOENSCHAP');
await P.evaluate(() => document.querySelector('.hub .cup').click()); await P.waitForTimeout(200);
let c = await cards(P);
ok(c.length === 5 && !c[0].dicht && c[1].dicht && c[2].dicht && c[3].dicht && c[4].dicht, 'vijf bekers, alleen de eerste is open: ' + c.map((x) => (x.dicht ? 'dicht' : 'open')).join(' '));
ok(c[1].txt.includes('Haal het podium in de Sneeuwbeker') && c[2].txt.includes('Haal het podium in de IJsbeker'), 'een dichte beker zegt hoe hij opengaat');
ok(c[3].txt.includes('Haal het podium in de Zwarte Beker'), 'de Wereldbeker gaat open met een podium in de Zwarte Beker');
ok(c[4].txt.includes('0 van 24 sterren') && !c[4].txt.includes('Zwarte Muur'), 'de geheime beker toont de sterren en verklapt zijn pistes niet: ' + c[4].txt);
ok(await fits(P, '#cupPop .card'), 'het bekerscherm past op 852x393 zonder schuiven');
await P.evaluate(() => document.querySelector('#cups .cupCard.lock').click()); await P.waitForTimeout(150);
ok((await P.evaluate(() => window.__game.cup)) === null && await P.isVisible('#cupPop'), 'tikken op een dichte beker doet niets');
await P.context().close();

// ---- brons in de Sneeuwbeker: de IJsbeker is open en nieuw
P = await device({ 'sleerace.bekers': { sneeuw: 2 } });
ok(await nieuwBtn(P), 'na een podium: vlagje NIEUW op de knop KAMPIOENSCHAP');
await P.evaluate(() => document.querySelector('.hub .cup').click()); await P.waitForTimeout(200); c = await cards(P);
ok(!c[1].dicht && c[1].nieuw && c[2].dicht && !c[0].goud, 'brons in de Sneeuwbeker opent de IJsbeker (met NIEUW), de Zwarte Beker blijft dicht');
await P.click('#cupClose'); ok(!(await nieuwBtn(P)), 'eens gezien verdwijnt het vlagje');
await P.evaluate(() => document.querySelector('.hub .cup').click()); await P.waitForTimeout(200); c = await cards(P);
ok(!c[1].nieuw && !c[1].dicht, 'de tweede keer staat er geen NIEUW meer op de kaart');
await P.click('[data-c="ijs"]'); await P.waitForURL(/p=ijsgrot/); await P.waitForFunction(() => window.__game, null, { timeout: 60000 });
ok((await P.evaluate(() => window.__game.cup && window.__game.cup.cup)) === 'ijs', 'de IJsbeker start');
await P.context().close();

// ---- wie al medailles had van vóór het pad houdt alles wat hij won; goud krijgt de gouden rand
P = await device({ 'sleerace.bekers': { zwart: 0 } });
await P.evaluate(() => document.querySelector('.hub .cup').click()); await P.waitForTimeout(200); c = await cards(P);
ok(!c[0].dicht && !c[1].dicht && !c[2].dicht && c[2].goud && !c[3].dicht && c[4].dicht, 'goud in de Zwarte Beker: alle vier open (ook de Wereldbeker), gouden rand op de Zwarte Beker');
await P.context().close();

// ---- 24 sterren: de Sterrenbeker gaat open en rijdt tegen de snelste sleeën
P = await device({ 'sleerace.doelen': stars(23) });
await P.evaluate(() => document.querySelector('.hub .cup').click()); await P.waitForTimeout(200); c = await cards(P);
ok(c[4].dicht && c[4].txt.includes('23 van 24 sterren'), '23 sterren: nog dicht');
await P.context().close();
P = await device({ 'sleerace.doelen': stars(24) });
ok(await nieuwBtn(P), '24 sterren: vlagje NIEUW');
await P.evaluate(() => document.querySelector('.hub .cup').click()); await P.waitForTimeout(200); c = await cards(P);
ok(!c[4].dicht && c[4].nieuw && c[4].txt.includes('Zwarte Muur'), '24 sterren: de Sterrenbeker is open en toont zijn pistes');
await P.click('[data-c="ster"]'); await P.waitForURL(/p=flachau/); await P.waitForFunction(() => window.__game, null, { timeout: 60000 }); await P.evaluate(() => { window.__game.view.render = () => {}; });
ok((await P.textContent('#cupBar')).includes('snelste'), 'de balk zegt dat het tegen de snelste sleeën is');
await P.evaluate(() => { const g = window.__game; g.S.ai = 0; g.setAuto(true); g.start(); for (let i = 0; i < 600; i++) g.tick(1 / 120); });
ok(await P.evaluate(() => window.__game.R.hard === true), 'in de Sterrenbeker staan de tegenstanders op snel, ook als je traag instelde');
await P.context().close();
P = await device({});
await P.evaluate(() => { const g = window.__game; g.setAuto(true); g.start(); for (let i = 0; i < 600; i++) g.tick(1 / 120); });
ok(await P.evaluate(() => !window.__game.R.hard), 'een gewone race: niet op snel gezet');
await P.context().close();

// ---- laatste race van de Sneeuwbeker met een podium: het eindscherm zegt dat de IJsbeker open is
P = await device({}, '&p=dorp');
const me = await P.evaluate(() => String(window.__game.player.id));
await P.context().close();
P = await device({ 'sleerace.beker': { cup: 'sneeuw', i: 3, pts: { [me]: 200 }, done: 2, last: [] } }, '&p=dorp', { width: 696, height: 323 });
ok((await P.textContent('#cupBar')).includes('Race 4 van 4'), 'lopende beker: race 4 van 4');
await P.evaluate(() => { const g = window.__game; g.setAuto(true); g.start(); for (let i = 0; i < 60000 && g.state !== 'end'; i++) g.tick(1 / 120); for (let i = 0; i < 400; i++) g.tick(1 / 120); });
await P.waitForSelector('#endScr:not(.hide)', { timeout: 20000 });
ok((await P.textContent('#resPlace')).includes('GOUD') && (await P.textContent('#resPts')).includes('IJsbeker is nu open!'), 'eindscherm: ' + await P.textContent('#resPlace') + ' · ' + (await P.textContent('.cupWin')).replace(/\s+/g, ' '));
ok(await P.evaluate(() => { const c = document.querySelector('#endScr .card'), b = c.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight + 1; }), 'dat eindscherm past op 696x323');
await P.click('#cupNext'); await P.waitForTimeout(300);
ok(await nieuwBtn(P), 'terug op het startscherm: vlagje NIEUW op KAMPIOENSCHAP');
await P.evaluate(() => document.querySelector('.hub .cup').click()); await P.waitForTimeout(200); c = await cards(P);
ok(c[0].goud && !c[1].dicht && c[1].nieuw, 'de Sneeuwbeker heeft de gouden rand, de IJsbeker is open');
ok(await fits(P, '#cupPop .card'), 'het bekerscherm past op 696x323 zonder schuiven');
await P.context().close();

// ---- de 24e ster halen in een race: het eindscherm zegt dat de Sterrenbeker open is
P = await device({ 'sleerace.doelen': stars(22, ['boost', [0, 2]]) }, '&p=boost', { width: 696, height: 323 });
ok((await P.textContent('#sterTxt')) === '22', '22 sterren, top 3 en winnen op de Boostbaan ontbreken');
await P.click('#go'); await P.waitForFunction(() => window.__game.state === 'race' && window.__game.player.mode === 'race', null, { timeout: 30000 });
await P.evaluate(() => { const g = window.__game, q = g.player, f = {}; g.W.paths[0].at(g.W.sFinish - 30, f);
  for (const r of g.R.racers) if (r !== q) Object.assign(r, { path: 0, s: 200, mode: 'race' });
  Object.assign(q, { path: 0, s: g.W.sFinish - 30, d: (f.wl + f.wr) / 2, v: 20, vd: 0, h: 0, vh: 0, air: false, mode: 'race', inv: 3, wob: 0, av: null, avDone: true, rocks: [] }); });
await P.waitForFunction(() => !document.getElementById('endScr').classList.contains('hide'), null, { timeout: 20000 });
const ch = await P.evaluate(() => [...document.querySelectorAll('#resDoel span')].map((e) => e.textContent.trim()));
ok(ch.length === 4 && ch[3] === 'Sterrenbeker is nu open!', 'eindscherm met de 24e ster: ' + ch.join(' | '));
ok(await P.evaluate(() => { const c = document.querySelector('#endScr .card'), b = c.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight + 1 && c.scrollHeight <= c.clientHeight + 1; }), 'dat eindscherm past op 696x323 zonder schuiven');
await P.click('#menu'); await P.waitForTimeout(300);
ok(await nieuwBtn(P) && (await P.textContent('#sterTxt')) === '24', 'terug op het startscherm: 24 sterren en vlagje NIEUW');
await P.context().close();

// ---- sterren openen looks: het sterrenscherm toont het pad, Mijn sleeër heeft sterrenkleuren
{ const ctx = await browser.newContext({ viewport: { width: 696, height: 323 } });
  await ctx.addInitScript((d) => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); try { if (!localStorage.getItem('sleerace.uitleg')) { localStorage.setItem('sleerace.uitleg', '1'); localStorage.setItem('sleerace.gast', '1'); localStorage.setItem('sleerace.naam', 'Sam'); localStorage.setItem('sleerace.doelen', d); } } catch (e) {} window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 16); }, JSON.stringify(stars(12)));
  P = await ctx.newPage(); P.on('pageerror', (e) => errs.push(e.message));
  await P.goto(base + '&p=boost'); await P.waitForFunction(() => window.__game && !document.getElementById('splash'), null, { timeout: 60000 }); await P.evaluate(() => { window.__game.view.render = () => {}; });
  await P.click('#sterChip'); await P.waitForTimeout(200);
  const pad = await P.evaluate(() => [...document.querySelectorAll('#sterPad .padStap')].map((e) => (e.classList.contains('ok') ? 'OK ' : '') + e.querySelector('em').textContent.trim() + ' ' + e.querySelector('b').textContent));
  ok(pad.length === 6 && pad[0] === 'OK 5 Slee' && pad[1] === 'OK 10 Muts' && pad[2] === '15 Sjaal' && pad[4] === '24 Sterrenbeker', 'sterrenscherm met 12 sterren: ' + pad.join(' | '));
  ok(await fits(P, '#sterPop .card'), 'het sterrenscherm past op 696x323 zonder schuiven');
  await P.click('#sterOk'); await P.click('#meChip'); await P.waitForTimeout(600);
  const sw = (k) => P.evaluate((k) => { document.querySelector(`#mkTabs [data-k="${k}"]`).click(); return [...document.querySelectorAll('#mkSw button')].map((b) => (b.classList.contains('dicht') ? 'dicht' : b.classList.contains('sk') ? 'ster' : 'gewoon')); }, k);
  let w = await sw('slee');
  ok(w.length === 10 && w[8] === 'ster' && w[9] === 'ster', 'slee (5 sterren nodig, 12 gehaald): 8 gewone kleuren en 2 open sterrenkleuren');
  await P.click('#mkSw .sk'); 
  w = await sw('sjaal');
  ok(w[8] === 'dicht' && w[9] === 'dicht', 'sjaal (15 nodig): de sterrenkleuren zijn dicht');
  await P.click('#mkSw .sk.dicht'); 
  ok((await P.textContent('#mkErr')) === 'Nog 3 sterren voor deze kleur.', 'tik op een dichte kleur: ' + await P.textContent('#mkErr'));
  ok((await sw('huid')).length === 8, 'huid: geen sterrenkleuren');
  await P.click('#mkOk'); await P.waitForTimeout(400);
  const look = await P.evaluate(() => JSON.parse(localStorage.getItem('sleerace.look') || '{}'));
  ok(look.slee === '#7de8ff' && look.sjaal !== '#7de8ff' && look.sjaal !== '#c6ff3a', 'na KLAAR: de slee is ijsblauw, de sjaal is niet veranderd — ' + look.slee + ' ' + look.sjaal);
  ok(await P.evaluate(() => { const l = window.__game.player.look; return !!l && l.slee === '#7de8ff'; }), 'de slee in het spel heeft de sterrenkleur');
  await ctx.close(); }

// ---- de 5e ster: het eindscherm zegt dat er nieuwe kleuren zijn
P = await device({ 'sleerace.doelen': stars(4, ['boost', [0, 1, 2]]) }, '&p=boost', { width: 696, height: 323 });
await P.click('#go'); await P.waitForFunction(() => window.__game.state === 'race' && window.__game.player.mode === 'race', null, { timeout: 30000 });
await P.evaluate(() => { const g = window.__game, q = g.player, f = {}; g.W.paths[0].at(g.W.sFinish - 30, f);
  for (const r of g.R.racers) if (r !== q) Object.assign(r, { path: 0, s: 200, mode: 'race' });
  Object.assign(q, { path: 0, s: g.W.sFinish - 30, d: (f.wl + f.wr) / 2, v: 20, vd: 0, h: 0, vh: 0, air: false, mode: 'race', inv: 3, wob: 0, av: null, avDone: true, rocks: [] }); });
await P.waitForFunction(() => !document.getElementById('endScr').classList.contains('hide'), null, { timeout: 20000 });
{ const ch = await P.evaluate(() => [...document.querySelectorAll('#resDoel span')].map((e) => e.textContent.trim()));
  ok(ch.includes('Nieuwe kleuren: Slee!'), 'eindscherm met de 5e ster: ' + ch.join(' | '));
  ok(await P.evaluate(() => { const c = document.querySelector('#endScr .card'), b = c.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight + 1 && c.scrollHeight <= c.clientHeight + 1; }), 'dat eindscherm past op 696x323 zonder schuiven'); }
await P.context().close();

ok(errs.length === 0, 'geen paginafouten ' + errs.join(' | '));
console.log(fails.length ? `\n${fails.length} FOUT` : '\nalles ok');
await browser.close(); srv.close(); process.exit(fails.length ? 1 : 0);
