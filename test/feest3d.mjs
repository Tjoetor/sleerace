// Sneeuwbalfeest in het spel zelf: de kaart op het startscherm, de klok en de punten op het scherm, het aftellen, het podium,
// winkelpunten, opnieuw, Engels, en online met twee tabbladen (aangevuld tot 6, punten bij de gooier, zelfde uitslag). node test/feest3d.mjs
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const srv = serve3d(), port = srv.address().port;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const errs = [], fails = [];
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FOUT ') + t); if (!c) fails.push(t); };
const init = () => { try { if (!localStorage.getItem('sleerace.uitleg')) { localStorage.setItem('sleerace.uitleg', '1'); localStorage.setItem('sleerace.gast', '1'); localStorage.setItem('sleerace.naam', 'Sam'); } } catch (e) {}
  window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 16);
  window.__ban = []; addEventListener('DOMContentLoaded', () => new MutationObserver(() => window.__ban.push(document.getElementById('banner').textContent)).observe(document.getElementById('banner'), { childList: true, characterData: true, subtree: true })); };
async function solo(taal) {
  const ctx = await browser.newContext({ viewport: { width: 852, height: 393 } }); await ctx.addInitScript(init);
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`http://localhost:${port}/?kw=0&geenbeeld=1&taal=${taal}&p=feest`); await p.waitForFunction(() => window.__game, null, { timeout: 60000 });
  await p.evaluate(() => { const g = window.__game; g.view.render = () => {};
    // de automaat stuurt (eigen rit: punten tellen) en gooit elk item na een halve seconde
    window.__rij = (sec) => { g.setAuto(true, true); let w = 0; const bn = document.getElementById('banner'); for (let i = 0; i < sec * 120 && g.state !== 'end'; i++) { g.tick(1 / 120); if (bn.textContent !== window.__ban[window.__ban.length - 1]) window.__ban.push(bn.textContent); if (g.player.item && (w += 1 / 120) > 0.5) { w = 0; g.setAuto(false, true); g.fire(); g.setAuto(true, true); } } };
    window.__punten = () => { try { return JSON.parse(localStorage.getItem('sleerace.winkel.gast')).p || 0; } catch (e) { return 0; } }; });
  return p;
}
const txt = (p, id) => p.evaluate((id) => document.getElementById(id).textContent, id);
const vis = (p, sel) => p.evaluate((sel) => { const e = document.querySelector(sel); return !!e && getComputedStyle(e).display !== 'none' && !e.closest('.hide'); }, sel);

// ---- 1. alleen spelen, Nederlands
let P = await solo('nl');
ok(await P.evaluate(() => { const c = document.querySelector('.pk.feest'); return !!c && c.classList.contains('sel') && c.textContent.includes('Sneeuwbalfeest') && c.textContent.includes('wie raakt het vaakst?'); }), 'startscherm: kaart Sneeuwbalfeest (geselecteerd, met "wie raakt het vaakst?")');
const veld = await P.evaluate(() => window.__game.R.racers.length); ok(veld === 6, `jij + 5 computer-sleeën (${veld})`);
await P.evaluate(() => { const g = window.__game; g.start(); for (let i = 0; i < 3.2 * 120; i++) g.tick(1 / 120); });
await P.waitForTimeout(100);
ok((await txt(P, 'dist')) === '2:00' && (await txt(P, 'rank')) === '0' && (await txt(P, 'rankOf')) === 'treffers' && !(await vis(P, '#piste')), `scherm bij de start: klok ${await txt(P, 'dist')} (${await P.evaluate(() => document.querySelector('#fin small').textContent)}), ${await txt(P, 'rank')} ${await txt(P, 'rankOf')}, geen pistekleur`);
const verdeeld = await P.evaluate(() => { const g = window.__game, L = g.W.arena.L, s = g.R.racers.map((r) => r.s).sort((a, b) => a - b); return Math.min(...s.map((x, i) => (i ? x - s[i - 1] : x + L - s[s.length - 1]))); });
ok(verdeeld > 20, `verspreid rond de ring: minstens ${verdeeld.toFixed(0)} m tussen twee sleeën`);
await P.evaluate(() => window.__rij(60)); await P.waitForTimeout(150);
const mid = await P.evaluate(() => { const g = window.__game, top = g.R.order[0]; return { klok: document.getElementById('dist').textContent, rank: document.getElementById('rank').textContent, pts: g.player.pts, lead: document.getElementById('gain').textContent, leadHid: document.getElementById('gain').classList.contains('hide'), top: top.pts, ikTop: top === g.player, s: g.player.s, L: g.W.arena.L }; });
ok(mid.klok === '1:00' && mid.rank === String(mid.pts) && mid.s < mid.L, `na 60 s: klok ${mid.klok}, jouw treffers ${mid.rank}`);
ok(!mid.leadHid && (mid.ikTop ? mid.lead === 'Jij staat voorop!' : mid.lead.startsWith('Voorop: ') && mid.lead.endsWith(`(${mid.top})`)), `koploper op het scherm: "${mid.lead}"`);
const p0 = await P.evaluate(() => window.__punten());
await P.evaluate(() => { window.__ban.length = 0; window.__rij(61); }); await P.waitForTimeout(100);
const ban = await P.evaluate(() => window.__ban.filter((b) => /^\d+$/.test(b)).join(','));
ok(ban.startsWith('10,9,8,7,6,5,4,3,2,1'), `de laatste 10 seconden groot afgeteld: ${ban}`);
ok(await P.evaluate(() => window.__ban.includes('TIJD!')), 'na 2 minuten: TIJD!');
await P.evaluate(() => { const g = window.__game; g.setAuto(false, true); for (let i = 0; i < 3 * 120; i++) g.tick(1 / 120); }); await P.waitForTimeout(100);
const eind = await P.evaluate(() => ({ cls: document.getElementById('endScr').className, kop: document.getElementById('resPlace').textContent, info: document.getElementById('resInfo').textContent, pod: [...document.querySelectorAll('#uitPod .podS')].map((e) => e.textContent), lijst: [...document.querySelectorAll('#uitList div')].map((e) => e.textContent), again: document.getElementById('again').textContent, pts: window.__game.player.pts, place: window.__game.player.rank }));
ok(!eind.cls.includes('hide') && eind.cls.includes('uit') && eind.pod.length === 3 && eind.lijst.length === 6, `podium en lijst: ${eind.kop} · ${eind.info}`);
ok(eind.lijst.every((l) => / treffers?$/.test(l)) && eind.pod.every((x) => / treffers?/.test(x)), `treffers in plaats van tijden: ${eind.lijst.join(' | ')}`);
ok(eind.kop === (eind.place === 1 ? 'JIJ WINT!' : `${eind.place}e van 6`) && eind.info.startsWith(`${eind.pts} treffer`), 'kop en eigen regel kloppen met de stand');
const p1 = await P.evaluate(() => window.__punten());
const want = 20 + [30, 20, 14, 10, 6, 4][eind.place - 1] + Math.min(eind.pts, 15) * 2;
ok(p1 - p0 === want && eind.info.includes(`+${want} punten`), `winkelpunten: +${p1 - p0} (meegedaan 20, plaats, 2 per treffer)`);
ok(eind.again === 'NOG EEN FEEST' && await vis(P, '#menu') && !(await vis(P, '#uitBack')), 'knoppen: NOG EEN FEEST en INSTELLEN');
await P.click('#again'); await P.waitForTimeout(150);
ok(await P.evaluate(() => { const g = window.__game, e = document.getElementById('endScr'); return g.state === 'count' && e.classList.contains('hide') && !e.classList.contains('uit') && g.R.racers.every((r) => r.pts === 0); }), 'opnieuw: nieuw feest, iedereen weer op 0');
await P.context().close();

// ---- 2. Engels
P = await solo('en');
await P.evaluate(() => { const g = window.__game; g.start(); for (let i = 0; i < 3.2 * 120; i++) g.tick(1 / 120); }); await P.waitForTimeout(100);
const en = await P.evaluate(() => ({ kaart: document.querySelector('.pk.feest').textContent, fin: document.querySelector('#fin small').textContent, of: document.getElementById('rankOf').textContent }));
ok(en.kaart.includes('Snowball Party') && en.fin === 'to go' && en.of === 'hits', `Engels: ${en.kaart} · ${en.fin} · ${en.of}`);
await P.context().close();

// ---- 3. online met twee tabbladen (kort feest van 25 s)
const ctx = await browser.newContext({ viewport: { width: 852, height: 393 } }); await ctx.addInitScript(init);
const url = `http://localhost:${port}/?k=FEEST&lokaal=1&kw=0&geenbeeld=1&taal=nl&p=feest&feestduur=25`;
const open = async (name) => { const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(name + ': ' + e.message)); await p.goto(url); await p.fill('#nameIn', name); await p.dispatchEvent('#nameIn', 'change'); await p.waitForFunction(() => window.__game, null, { timeout: 60000 }); await p.evaluate(() => { window.__game.view.render = () => {}; }); return p; };
const A = await open('Anna'), B = await open('Bas');
await A.waitForTimeout(2600);
await A.click('#go'); await A.waitForTimeout(2600); await A.click('#go'); await A.waitForTimeout(500);
await Promise.all([A, B].map((p) => p.waitForFunction(() => window.__game.state === 'race', null, { timeout: 20000 })));
const st = (p) => p.evaluate(() => { const g = window.__game; return { veld: g.R.racers.length, eigen: g.bots.filter((b) => !b.remote).length, s: g.player.s, id: g.online.me }; });
const sa = await st(A), sb = await st(B);
ok(sa.veld === 6 && sb.veld === 6 && sa.eigen + sb.eigen === 4, `online aangevuld tot 6: ${sa.veld} en ${sb.veld} sleeën, ${sa.eigen + sb.eigen} computer-sleeën`);
ok(Math.abs(sa.s - sb.s) > 20, `Anna en Bas starten elk op een eigen plek (${sa.s.toFixed(0)} en ${sb.s.toFixed(0)} m)`);
// Bas gooit naar Anna: de treffer beslist Anna's toestel, het punt komt bij Bas
const hit = await B.evaluate(async () => {
  const g = window.__game, an = [...g.remotes.values()][0], wait = (ms) => new Promise((r) => setTimeout(r, ms)), was = g.player.pts;
  Object.assign(g.player, { s: (an.s + g.W.arena.L - 14) % g.W.arena.L, d: an.d + 1.5, item: 'bal', itemN: 0, mode: 'race' }); g.fire();
  for (let i = 0; i < 40 && g.player.pts === was; i++) await wait(50);
  return { was, nu: g.player.pts };
});
const anna = await A.evaluate(() => ({ wob: window.__game.player.wob, inv: window.__game.player.inv }));
ok(hit.nu === hit.was + 1, `Bas gooit naar Anna, Anna's toestel meldt de treffer, het punt telt bij Bas (${hit.was} → ${hit.nu})`);
await A.waitForTimeout(500);
const zie = await A.evaluate(() => [...window.__game.remotes.values()][0].pts); ok(zie >= hit.nu, `Anna ziet Bas' punten ook (${zie})`);
await Promise.all([A, B].map((p) => p.waitForFunction(() => !document.getElementById('endScr').classList.contains('hide') && document.querySelectorAll('#uitPod .podS').length > 0, null, { timeout: 60000 }).catch(() => {})));
await A.waitForTimeout(1500);
const ua = await A.evaluate(() => ({ kop: document.getElementById('resPlace').textContent, pod: [...document.querySelectorAll('#uitPod .podS b')].map((e) => e.textContent).join(','), lijst: [...document.querySelectorAll('#uitList div')].map((e) => e.textContent) }));
const ub = await B.evaluate(() => ({ kop: document.getElementById('resPlace').textContent, pod: [...document.querySelectorAll('#uitPod .podS b')].map((e) => e.textContent).join(','), lijst: [...document.querySelectorAll('#uitList div')].map((e) => e.textContent) }));
ok(ua.pod && ua.pod === ub.pod && ua.lijst.length === 6, `zelfde podium op beide toestellen: ${ua.pod} (${ua.kop} / ${ub.kop})`);
ok(ua.lijst.every((l) => /treffers?/.test(l)), `uitslag met treffers: ${ua.lijst.join(' | ')}`);
await ctx.close();

ok(errs.length === 0, 'geen paginafouten' + (errs.length ? ': ' + errs.join(' | ') : ''));
await browser.close(); srv.close();
console.log(fails.length ? `\n${fails.length} FOUT` : '\nalles ok'); process.exitCode = fails.length ? 1 : 0;
