// Sneeuwpoppen-bowling op de Sneeuwpoppenwand, in het spel zelf: kaart, scherm, een reeks van drie met banners, de reus zonder boost,
// geen nieuwe shaders, eindscherm, Engels, en online met twee tabbladen (een omgereden sneeuwpop ligt ook bij de ander om). node test/bowling3d.mjs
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
async function solo(spel, taal = 'nl', beeld = false) {
  const ctx = await browser.newContext({ viewport: { width: 852, height: 393 } }); await ctx.addInitScript(init);
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`http://localhost:${port}/?kw=0${beeld ? '' : '&geenbeeld=1'}&taal=${taal}&p=${spel}`); await p.waitForFunction(() => window.__game, null, { timeout: 90000 });
  await p.evaluate((beeld) => { const g = window.__game; window.__render = g.view.render; if (!beeld) g.view.render = () => {};
    window.__rij = (sec) => { g.setAuto(true, true); let w = 0; const bn = document.getElementById('banner'); for (let i = 0; i < sec * 120 && g.state !== 'end'; i++) { g.tick(1 / 120); if (bn.textContent !== window.__ban[window.__ban.length - 1]) window.__ban.push(bn.textContent); if (g.player.item && (w += 1 / 120) > 0.5) { w = 0; g.setAuto(false, true); g.fire(); g.setAuto(true, true); } } };
    window.__punten = () => { try { return JSON.parse(localStorage.getItem('sleerace.winkel.gast')).p || 0; } catch (e) { return 0; } }; }, beeld);
  return p;
}
const txt = (p, id) => p.evaluate((id) => document.getElementById(id).textContent, id);
const eindOf = (P) => P.evaluate(() => ({ cls: document.getElementById('endScr').className, kop: document.getElementById('resPlace').textContent, info: document.getElementById('resInfo').textContent, pod: [...document.querySelectorAll('#uitPod .podS')].map((e) => e.textContent), lijst: [...document.querySelectorAll('#uitList div')].map((e) => e.textContent), pts: window.__game.player.pts, place: window.__game.player.rank }));


const seen = `const bn = document.getElementById('banner'); window.__seen = () => { if (bn.textContent !== window.__ban[window.__ban.length - 1]) window.__ban.push(bn.textContent); };`;
// ---- 1. alleen: kaart, scherm, reeks, reus
let P = await solo('bowling');
ok(await P.evaluate(() => { const c = document.querySelector('.pk.bowling'); return !!c && c.textContent.includes('Sneeuwpoppen-bowling') && !document.querySelector('.hub').offsetParent; }), 'kaart Sneeuwpoppen-bowling staat bij Feest');
await P.evaluate(() => { const g = window.__game; g.start(); for (let i = 0; i < 3.2 * 120; i++) g.tick(1 / 120); }); await P.waitForTimeout(100);
ok((await txt(P, 'dist')) === '3:00' && (await txt(P, 'rankOf')) === 'punten', `scherm bij de start: klok ${await txt(P, 'dist')}, "${await txt(P, 'rankOf')}"`);
await P.evaluate(seen);
const reeks = await P.evaluate(() => { const g = window.__game, me = g.player; window.__ban.length = 0; g.setAuto(false, true); g.R.racers.forEach((r) => { if (r !== me) r.s = (me.s + 300) % g.W.arena.L; });
  const drie = g.R.pops.filter((p) => !p.reus && p.up).slice(0, 3), p0 = me.pts || 0; for (const p of drie) { me.path = 0; me.s = p.s; me.d = p.d; me.h = 0; for (let i = 0; i < 18; i++) { g.tick(1 / 60); window.__seen(); } }
  return { d: (me.pts || 0) - p0, ban: window.__ban.join('|'), hint: document.getElementById('gain').textContent }; });
ok(reeks.d === 4 && reeks.ban.includes('SNEEUWPOP! +1') && reeks.ban.includes('REEKS! x2'), `drie in een reeks: +${reeks.d}, banners "${reeks.ban}", "${reeks.hint}"`);
const reus = await P.evaluate(() => { const g = window.__game, me = g.player, rs = g.R.pops.find((p) => p.reus); window.__ban.length = 0; rs.up = true; me.boost = 0; me.star = 0; me.reusCd = 0;
  for (let i = 0; i < 30; i++) { me.s = rs.s - 1; me.d = rs.d; me.v = 25; me.boost = 0; g.tick(1 / 60); window.__seen(); } return { up: rs.up, ban: window.__ban.join('|') }; });
ok(reus.up && reus.ban.includes('BOTS!'), `de reus zonder boost: hij blijft staan, "${reus.ban}"`);
const p0 = await P.evaluate(() => window.__punten());
await P.evaluate(() => window.__rij(185)); await P.evaluate(() => { const g = window.__game; g.setAuto(false, true); for (let i = 0; i < 3 * 120; i++) g.tick(1 / 120); }); await P.waitForTimeout(100);
ok(await P.evaluate(() => window.__ban.some((b) => b.startsWith('REUZENSNEEUWPOP!'))), 'in een volledig spel: de reus gaat om (banner REUZENSNEEUWPOP!)');
const e = await eindOf(P);
ok(!e.cls.includes('hide') && e.pod.length === 3 && e.lijst.length === 8 && e.lijst.every((l) => / punt(en)?$/.test(l)), `eindscherm met punten: ${e.kop} · ${e.lijst.join(' | ')}`);
const pk = await P.evaluate(() => window.__punten()) - p0;
ok(pk >= 20 && e.info.includes(`+${pk} punten`), `winkelpunten: +${pk}`);
await P.context().close();

// ---- 2. in beeld: geen nieuwe shaders, de sneeuwpoppen in één tekenopdracht
P = await solo('bowling', 'nl', true);
await P.evaluate(() => { const g = window.__game; g.start(); for (let i = 0; i < 3.2 * 60; i++) { g.tick(1 / 60); g.view.render(g.R, 1 / 60); } });
const sh0 = await P.evaluate(() => window.__game.view.renderer.info.programs.length);
await P.evaluate(() => { const g = window.__game; g.setAuto(true, true); for (let i = 0; i < 30 * 30; i++) { g.tick(1 / 30); g.view.render(g.R, 1 / 30); if (g.player.item) { g.setAuto(false, true); g.fire(); g.setAuto(true, true); } } });
const b2 = await P.evaluate(() => { const g = window.__game; let n = 0; g.view.scene.traverse((o) => { if (o.isInstancedMesh && o.count === g.W.pins.length) n++; }); return { sh: g.view.renderer.info.programs.length, om: g.R.pops.filter((p) => p.gen > 0 || !p.up).length, n }; });
ok(b2.sh === sh0 && b2.om > 0, `geen nieuwe shaders tijdens het spel (${sh0} → ${b2.sh}, ${b2.om} sneeuwpoppen geraakt)`);
ok(b2.n === 1, 'alle sneeuwpoppen in één getekende vorm');
await P.context().close();

// ---- 3. Engels
P = await solo('bowling', 'en');
const en = await P.evaluate(() => document.querySelector('.pk.bowling').textContent);
ok(en.includes('Snowman Bowling'), `Engels: ${en}`);
await P.context().close();

// ---- 4. online met twee tabbladen: wat Anna omrijdt, ligt bij Bas ook om
{
  const spel = 'bowling', ctx = await browser.newContext({ viewport: { width: 852, height: 393 } }); await ctx.addInitScript(init);
  const url = `http://localhost:${port}/?k=SPELbowling&lokaal=1&kw=0&geenbeeld=1&taal=nl&p=${spel}&feestduur=45`;
  const open = async (name) => { const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(name + ': ' + e.message)); await p.goto(url); await p.fill('#nameIn', name); await p.dispatchEvent('#nameIn', 'change'); await p.waitForFunction(() => window.__game, null, { timeout: 90000 }); await p.evaluate(() => { window.__game.view.render = () => {}; }); return p; };
  const A = await open('Anna'), B = await open('Bas');
  await A.waitForTimeout(2600);
  await A.click('#go'); await A.waitForTimeout(2600); await A.click('#go'); await A.waitForTimeout(500);
  await Promise.all([A, B].map((p) => p.waitForFunction(() => window.__game.state === 'race', null, { timeout: 20000 })));
  const st = (p) => p.evaluate(() => { const g = window.__game; return { veld: g.R.racers.length, eigen: g.bots.filter((b) => !b.remote).length, s: g.player.s, top: g.W.arena.top }; });
  const sa = await st(A), sb = await st(B);
  ok(sa.veld === 8 && sb.veld === 8 && sa.eigen + sb.eigen === 6 && sa.s > sa.top && sb.s > sb.top, `online: aangevuld tot 8, iedereen bovenop`);
  const k = await A.evaluate(() => { const g = window.__game, me = g.player, p = g.R.pops.find((q) => q.up && !q.reus && q.s > 100); for (let i = 0; i < 20 && p.up; i++) { me.path = 0; me.s = p.s; me.d = p.d; me.h = 0; g.tick(1 / 60); } return { k: p.k, up: p.up }; });
  await A.waitForTimeout(800);
  const zb = await B.evaluate((k) => window.__game.R.pops[k].up, k.k);
  ok(!k.up && zb === false, `online: Anna rijdt sneeuwpop ${k.k} om, bij Bas ligt hij ook om`);
  await Promise.all([A, B].map((p) => p.waitForFunction(() => !document.getElementById('endScr').classList.contains('hide') && document.querySelectorAll('#uitPod .podS').length > 0, null, { timeout: 70000 }).catch(() => {})));
  await A.waitForTimeout(1500);
  const u = (p) => p.evaluate(() => ({ pod: [...document.querySelectorAll('#uitPod .podS b')].map((e) => e.textContent).join(','), lijst: [...document.querySelectorAll('#uitList div')].map((e) => e.textContent) }));
  const ua = await u(A), ub = await u(B);
  ok(ua.pod && ua.pod === ub.pod && ua.lijst.length === 8, `online: zelfde podium (${ua.pod} / ${ub.pod})`);
  await ctx.close();
}

ok(errs.length === 0, 'geen paginafouten' + (errs.length ? ': ' + errs.join(' | ') : ''));
await browser.close(); srv.close();
console.log(fails.length ? `\n${fails.length} FOUT` : '\nalles ok'); process.exitCode = fails.length ? 1 : 0;
