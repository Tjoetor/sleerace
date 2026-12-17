// Het pad (stap 5): 3 sterren per piste. Teller tijdens de race, sterren op het eindscherm, op de pistekaart en in het totaal; de stuurautomaat verdient niets.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const srv = serve3d();
const base = `http://localhost:${srv.address().port}/?kw=0&geenbeeld=1&taal=nl`;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 852, height: 393 } });
await ctx.addInitScript(() => { try { localStorage.setItem('sleerace.uitleg', '1'); } catch (e) {} window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 16); });
const errs = [], fails = [];
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FOUT ') + t); if (!c) fails.push(t); };
const open = async (q) => { const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message)); await p.goto(base + q); await p.waitForFunction(() => window.__game, null, { timeout: 60000 }); await p.evaluate(() => { window.__game.view.render = () => {}; }); return p; };
const pill = (p) => p.evaluate(() => { const e = document.getElementById('doel'); return e.classList.contains('hide') ? '' : e.textContent; });
const stored = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('sleerace.doelen') || '{}'));
const racing = (p) => p.waitForFunction(() => window.__game.state === 'race' && window.__game.player.mode === 'race', null, { timeout: 30000 });
// naar vlak voor de streep; voorop = alle anderen ver terug
const toFinish = (p, first) => p.evaluate((first) => { const g = window.__game, q = g.player, f = {}; g.W.paths[0].at(g.W.sFinish - 30, f);
  for (const r of g.R.racers) if (r !== q) Object.assign(r, first ? { path: 0, s: 200, mode: 'race' } : { path: 0, s: g.W.sFinish - 6 - (r.id % 4), v: 25, mode: 'race', h: 0, air: false });
  Object.assign(q, { path: 0, s: g.W.sFinish - 30, d: (f.wl + f.wr) / 2, v: 20, vd: 0, h: 0, vh: 0, air: false, mode: 'race', inv: 3, wob: 0, av: null, avDone: true, rocks: [] }); }, first);
const chips = (p) => p.evaluate(() => [...document.querySelectorAll('#resDoel span')].map((e) => (e.classList.contains('new') ? 'NIEUW ' : e.classList.contains('on') ? 'AAN ' : 'uit ') + e.textContent.trim()));

// ---- Vliegpiste: 2 tricks
let P = await open('&p=vlieg');
ok(await P.evaluate(() => document.getElementById('sterTxt').textContent + document.getElementById('sterMax').textContent) === '0/30', 'startscherm: 0/30 sterren');
ok(await P.evaluate(() => document.querySelectorAll('#pistes .pk .sts').length) === 10 && await P.evaluate(() => document.querySelector('#pistes .pk.sel .dl').textContent.replace(/\s+/g, ' ').trim()) === 'Top 32 tricksWinnen', 'elke pistekaart heeft 3 sterren; de gekozen kaart toont de doelen: ' + await P.evaluate(() => [...document.querySelectorAll('#pistes .pk.sel .dl i')].map((e) => e.textContent.trim()).join(' · ')));
await P.click('#go'); await racing(P);
ok(await pill(P) === '★ TRICKS 0/2', 'tijdens de race: teller van het pistedoel — ' + await pill(P));
await P.evaluate(() => { window.__game.goals.ev('trickland'); }); await P.waitForTimeout(150);
const one = await pill(P);
await P.evaluate(() => { window.__game.goals.ev('trickland'); }); await P.waitForTimeout(150);
ok(one === '★ TRICKS 1/2' && await pill(P) === '★ ✓' && (await stored(P)).vlieg[1] === 1, `een trick telt (${one}), bij de tweede staat er een vinkje en is de ster bewaard`);
await P.waitForTimeout(3000);
ok(await pill(P) === '', 'het vinkje verdwijnt na een paar tellen');
await toFinish(P, false);
await P.waitForFunction(() => !document.getElementById('endScr').classList.contains('hide'), null, { timeout: 20000 });
let c = await chips(P), st = await stored(P);
ok(c.length === 3 && c[1] === 'NIEUW 2 tricks' && c[0].startsWith('uit') && c[2].startsWith('uit') && st.vlieg.join('') === '010', `eindscherm, niet in de top 3: ${c.join(' | ')}`);
// opnieuw: nu winnen
await P.click('#again'); await racing(P);
ok(await pill(P) === '', 'pistedoel al gehaald: geen teller meer');
await toFinish(P, true);
await P.waitForFunction(() => !document.getElementById('endScr').classList.contains('hide'), null, { timeout: 20000 });
c = await chips(P); st = await stored(P);
ok(c[0] === 'NIEUW Top 3' && c[1] === 'AAN 2 tricks' && c[2] === 'NIEUW Winnen' && st.vlieg.join('') === '111', `gewonnen: ${c.join(' | ')}`);
await P.click('#menu'); await P.waitForTimeout(300);
ok(await P.evaluate(() => document.getElementById('sterTxt').textContent) === '3' && await P.evaluate(() => document.querySelectorAll('#pistes .pk.sel .sts .ster.on').length) === 3, 'terug op het startscherm: 3/30 en drie gele sterren op de kaart');
// de stuurautomaat verdient niets
await P.evaluate(() => { localStorage.removeItem('sleerace.doelen'); }); await P.close();
P = await open('&p=vlieg'); await P.evaluate(() => window.__game.setAuto(true)); await P.click('#go'); await racing(P);
await P.evaluate(() => { const g = window.__game; g.player.ev.push('trickland'); }); await P.waitForTimeout(200);
await toFinish(P, true);
await P.waitForFunction(() => !document.getElementById('endScr').classList.contains('hide'), null, { timeout: 20000 });
ok(Object.keys(await stored(P)).length === 0 && await P.evaluate(() => document.getElementById('resDoel').classList.contains('hide')), 'stuurautomaat: geen sterren, geen rij op het eindscherm');
await P.close();

// ---- Boostbaan: een echte boostplaat telt
P = await open('&p=boost'); await P.click('#go'); await racing(P);
const pad = await P.evaluate(async () => { const g = window.__game, W = g.W, pd = W.pads.find((x) => x.path === 0), q = g.player; Object.assign(q, { path: 0, s: pd.s - 3, d: pd.d, v: 18, vd: 0, h: 0, vh: 0, air: false, mode: 'race', inv: 3 }); await new Promise((r) => setTimeout(r, 700)); return document.getElementById('doel').textContent; });
ok(pad === '★ BOOSTPLATEN 1/6', 'Boostbaan: over een echte boostplaat rijden telt — ' + pad);
await P.close();

// ---- Lawinevlucht: bedolven = dit keer niet; anders krijg je de ster aan de finish
P = await open('&p=lawine'); await P.click('#go'); await racing(P);
const l0 = await pill(P);
await P.evaluate(() => { window.__game.goals.ev('buried'); }); await P.waitForTimeout(150);
ok(l0 === '★ LAWINE VOOR' && await pill(P) === '', `Lawinevlucht: "${l0}"; na bedolven verdwijnt het vakje`);
await toFinish(P, true); await P.waitForFunction(() => !document.getElementById('endScr').classList.contains('hide'), null, { timeout: 20000 });
c = await chips(P);
ok(c[1].startsWith('uit') && c[0].startsWith('NIEUW'), 'bedolven: geen ster voor de lawine, wel voor de plaats — ' + c.join(' | '));
await P.click('#again'); await racing(P); await toFinish(P, false);
await P.waitForFunction(() => !document.getElementById('endScr').classList.contains('hide'), null, { timeout: 20000 });
c = await chips(P);
ok(c[1] === 'NIEUW Lawine voor', 'niet bedolven en binnen: ster voor de lawine — ' + c.join(' | '));
await P.close();

// ---- Lawinepiste (flachau): de shortcut telt pas als je er weer uit bent
P = await open('&p=flachau'); await P.click('#go'); await racing(P);
const s0 = await pill(P);
await P.evaluate(() => { const g = window.__game, q = g.player; g.goals.ev('shortcut'); q.path = 1; q.s = 20; q.d = 0; q.v = 15; q.mode = 'race'; q.h = 0; q.air = false; q.inv = 5; }); await P.waitForTimeout(300);
const s1 = await pill(P);
await P.evaluate(() => { const g = window.__game, q = g.player; q.path = 0; q.s = g.W.sB + 5; q.d = 0; }); await P.waitForTimeout(300);
ok(s0 === '★ SHORTCUT' && s1 === '★ SHORTCUT' && await pill(P) === '★ ✓' && (await stored(P)).flachau[1] === 1, `shortcut: "${s0}", in de shortcut nog niet, terug op de hoofdbaan wel`);
await P.close();

// ---- Free ride: geen doelen
P = await open('&p=vrij'); await P.click('.hub .vrij'); await P.waitForFunction(() => window.__game.state === 'race', null, { timeout: 30000 });
ok(await pill(P) === '', 'free ride: geen teller');
console.log(errs.length ? 'PAGINAFOUTEN: ' + errs.join(' | ') : 'geen paginafouten');
console.log(fails.length ? `${fails.length} FOUT` : 'alles ok');
await browser.close(); srv.close(); process.exit(fails.length || errs.length ? 1 : 0);
