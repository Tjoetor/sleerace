// Massastart in het spel zelf: de kaart op het startscherm, 30 sleeën, de stand "17e van 30", het eindscherm, Engels,
// haperen (geen nieuwe shader na de start, de verste sleeën eenvoudig getekend) en online met twee tabbladen
// (aangevuld tot 30, de kinderen midden in het pak, verre computer-sleeën minder vaak verstuurd, korte uitslag). node test/massa3d.mjs
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const srv = serve3d(), port = srv.address().port;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const errs = [], fails = [];
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FOUT ') + t); if (!c) fails.push(t); };
const init = () => { try { if (!localStorage.getItem('sleerace.uitleg')) { localStorage.setItem('sleerace.uitleg', '1'); localStorage.setItem('sleerace.gast', '1'); localStorage.setItem('sleerace.naam', 'Sam'); } } catch (e) {}
  window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 16); };
async function solo(taal, q = '&geenbeeld=1') {
  const ctx = await browser.newContext({ viewport: { width: 852, height: 393 } }); await ctx.addInitScript(init);
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`http://localhost:${port}/?kw=0&taal=${taal}&p=massa${q}`); await p.waitForFunction(() => window.__game, null, { timeout: 60000 });
  return p;
}
const txt = (p, id) => p.evaluate((id) => document.getElementById(id).textContent, id);

// ---- 1. alleen spelen, Nederlands
let P = await solo('nl');
await P.evaluate(() => { window.__game.view.render = () => {}; });
ok(await P.evaluate(() => { const c = document.querySelector('.pk.massa'); return !!c && c.classList.contains('sel') && c.textContent.includes('Massastart') && c.textContent.includes('30 sleeën, één trechter'); }), 'startscherm: kaart Massastart (geselecteerd, met "30 sleeën, één trechter")');
ok(await P.evaluate(() => { const k = [...document.querySelectorAll('.pk')].map((c) => c.dataset.id); return k.indexOf('vrij') < k.indexOf('massa') && k.indexOf('massa') < k.indexOf('flachau') && k.indexOf('massa') < k.indexOf('boost'); }), 'de kaart staat bij de speciale ritten, vóór de gewone pistes');
const veld = await P.evaluate(() => window.__game.R.racers.length); ok(veld === 30, `jij + 29 computer-sleeën (${veld})`);
await P.evaluate(() => { const g = window.__game; g.setAuto(true, true); g.start(); for (let i = 0; i < 3.2 * 120; i++) g.tick(1 / 120); });
await P.waitForTimeout(100);
const st = await P.evaluate(() => { const g = window.__game; return { rank: g.player.rank, row: Math.round((g.W.sStart - g.player.s) / 6) }; });
ok((await txt(P, 'rankOf')) === 'van 30 sleeën' && (await txt(P, 'rank')) === String(st.rank), `scherm bij de start: ${await txt(P, 'rank')}e ${await txt(P, 'rankOf')} (rij ${st.row + 1})`);
await P.evaluate(() => { const g = window.__game; for (let i = 0; i < 200 * 120 && g.state !== 'end'; i++) g.tick(1 / 120); for (let i = 0; i < 4 * 120; i++) g.tick(1 / 120); });
await P.waitForTimeout(150);
const eind = await P.evaluate(() => ({ state: window.__game.state, hid: document.getElementById('endScr').classList.contains('hide'), kop: document.getElementById('resPlace').textContent, info: document.getElementById('resInfo').textContent, rank: window.__game.player.rank, fin: window.__game.player.finished }));
ok(eind.fin && !eind.hid && eind.kop.includes(String(eind.rank)) && (eind.rank === 1 || eind.kop.includes('van 30')), `eindscherm: ${eind.kop} · ${eind.info}`);
await P.context().close();

// ---- 2. Engels
P = await solo('en');
await P.evaluate(() => { window.__game.view.render = () => {}; const g = window.__game; g.start(); for (let i = 0; i < 3.2 * 120; i++) g.tick(1 / 120); }); await P.waitForTimeout(100);
const en = await P.evaluate(() => ({ kaart: document.querySelector('.pk.massa').textContent, of: document.getElementById('rankOf').textContent }));
ok(en.kaart.includes('Mass Start') && en.of === 'of 30 sleds', `Engels: ${en.kaart} · ${en.of}`);
await P.context().close();

// ---- 3. haperen: echte beelden, geen nieuwe shader na de start, de verste sleeën eenvoudig
{
  const ctx = await browser.newContext({ viewport: { width: 640, height: 300 } });
  await ctx.addInitScript(() => { localStorage.setItem('sleerace.uitleg', '1'); localStorage.setItem('sleerace.gast', '1'); localStorage.setItem('sleerace.naam', 'Sam');
    window.__links = []; const P = WebGL2RenderingContext.prototype, lp = P.linkProgram; P.linkProgram = function (p) { window.__links.push(1); return lp.call(this, p); };
    window.__hold = false; const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (cb) => (window.__hold ? 0 : raf(cb)); });
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`http://localhost:${port}/?kw=2&p=massa&taal=nl`, { timeout: 120000 });
  await p.waitForFunction(() => window.__game && window.__game.view.quality().modellen !== 'laden', null, { timeout: 180000 });
  const r = await p.evaluate(() => { const g = window.__game, v = g.view; window.__hold = true; g.setAuto(true, true); g.start();
    for (let i = 0; i < 3.2 * 30; i++) { g.tick(1 / 30); if (i % 8 === 0) v.render(g.R, 1 / 30); }
    const n0 = window.__links.length, p0 = v.renderer.info.programs.length, out = [];
    for (const sec of [1, 4, 8, 14, 25, 45]) {
      for (let i = 0; i < 30 && g.state === 'race'; i++) { g.tick(1 / 30); if (i % 10 === 0) v.render(g.R, 1 / 30); }
      v.render(g.R, 1 / 30); let simple = 0, shown = 0, full = 0; for (const [id, o] of v.riders) { if (id === g.player.id || !g.R.racers.some((x) => x.id === id)) continue; if (o.root.visible) shown++; if (o.simple) simple++; else full++; }
      v.renderer.info.autoReset = false; v.renderer.info.reset(); v.renderer.render(v.scene, v.camera); const calls = v.renderer.info.render.calls; v.renderer.info.autoReset = true;
      out.push({ sec, simple, full, shown, calls }); }
    return { n0, n1: window.__links.length, p0, p1: v.renderer.info.programs.length, out }; });
  ok(r.n1 === r.n0 && r.p1 === r.p0, `na de start: ${r.n1 - r.n0} nieuwe shaders (${r.p0} staan klaar)`);
  ok(r.out.every((o) => o.full <= 14), `hoogstens 14 sleeën volledig, de rest eenvoudig: ${r.out.map((o) => `${o.full}/${o.simple}`).join(' ')}`);
  ok(r.out.every((o) => o.calls < 900), `tekenopdrachten per beeld: ${r.out.map((o) => o.calls).join(', ')}`);
  await ctx.close();
}

// ---- 4. online met twee tabbladen
const ctx = await browser.newContext({ viewport: { width: 852, height: 393 } }); await ctx.addInitScript(init);
const url = `http://localhost:${port}/?k=MASSA&lokaal=1&kw=0&geenbeeld=1&taal=nl&p=massa`;
const open = async (name) => { const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(name + ': ' + e.message)); await p.goto(url, { timeout: 120000 }); await p.fill('#nameIn', name); await p.dispatchEvent('#nameIn', 'change'); await p.waitForFunction(() => window.__game, null, { timeout: 60000 }); await p.evaluate(() => { window.__game.view.render = () => {}; }); return p; };
const A = await open('Anna'), B = await open('Bas');
await A.waitForTimeout(2600);
await A.click('#go'); await A.waitForTimeout(2600); await A.click('#go'); await A.waitForTimeout(500);
await Promise.all([A, B].map((p) => p.waitForFunction(() => window.__game.state === 'race', null, { timeout: 20000 })));
const stand = (p) => p.evaluate(() => { const g = window.__game; return { veld: g.R.racers.length, eigen: g.bots.filter((b) => !b.remote).length, rank: g.player.rank, d: g.player.d, s: g.player.s }; });
const sa = await stand(A), sb = await stand(B);
ok(sa.veld === 30 && sb.veld === 30 && sa.eigen + sb.eigen === 28, `online aangevuld tot 30: ${sa.veld} en ${sb.veld} sleeën, ${sa.eigen + sb.eigen} computer-sleeën`);
ok(Math.abs(sa.d - sb.d) > 3 && Math.abs(sa.d) < 8 && Math.abs(sb.d) < 8 && sa.rank >= 15 && sb.rank >= 15, `Anna en Bas midden in het pak, naast elkaar (${sa.rank}e en ${sb.rank}e, ${sa.d.toFixed(0)} en ${sb.d.toFixed(0)} m opzij)`);
// laat beide kinderen rijden en kijk na 20 s of de computer-sleeën op beide schermen op dezelfde plek liggen
await Promise.all([A, B].map((p) => p.evaluate(() => window.__game.setAuto(true, true))));
await A.waitForTimeout(20000);
const pos = (p) => p.evaluate(() => Object.fromEntries(window.__game.bots.map((b) => [b.id, b.prog])));
const [pa, pb] = await Promise.all([pos(A), pos(B)]);
const dif = Object.keys(pa).map((k) => Math.abs(pa[k] - pb[k])).sort((a, b) => a - b);
ok(dif.length === 28 && dif[Math.floor(dif.length / 2)] < 15 && dif[dif.length - 1] < 80, `computer-sleeën op beide schermen gelijk: mediaan ${dif[Math.floor(dif.length / 2)].toFixed(1)} m, grootste ${dif[dif.length - 1].toFixed(1)} m (verre sleeën komen maar 2 keer per seconde door)`);
await Promise.all([A, B].map((p) => p.waitForFunction(() => !document.getElementById('endScr').classList.contains('hide') && document.querySelectorAll('#uitPod .podS').length > 0, null, { timeout: 240000 }).catch(() => {})));
await A.waitForTimeout(1500);
const uit = (p) => p.evaluate(() => ({ kop: document.getElementById('resPlace').textContent, pod: [...document.querySelectorAll('#uitPod .podS b')].map((e) => e.textContent).join(','), lijst: [...document.querySelectorAll('#uitList div')].map((e) => e.textContent) }));
const ua = await uit(A), ub = await uit(B);
ok(ua.pod && ua.pod === ub.pod, `zelfde podium op beide toestellen: ${ua.pod} (${ua.kop} / ${ub.kop})`);
ok(ua.lijst.length >= 2 && ua.lijst.length <= 5 && ua.lijst.some((l) => l.includes('Anna')) && ua.lijst.some((l) => l.includes('Bas')), `korte uitslag (eerste drie en de kinderen): ${ua.lijst.join(' | ')}`);
await ctx.close();

ok(errs.length === 0, 'geen paginafouten' + (errs.length ? ': ' + errs.join(' | ') : ''));
await browser.close(); srv.close();
console.log(fails.length ? `\n${fails.length} FOUT` : '\nalles ok'); process.exitCode = fails.length ? 1 : 0;
