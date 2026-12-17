// Ballonnengevecht op de Sneeuwballenberg in het spel zelf: kaart, scherm met ballonnen, een knal en een diefstal met banner,
// geen nieuwe shaders, eindscherm, Engels, en online met twee tabbladen (ballonnen zien en stelen over toestellen heen). node test/ballon3d.mjs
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

// ---- 1. alleen: kaart, scherm, knal, diefstal
let P = await solo('ballon');
ok(await P.evaluate(() => { const c = document.querySelector('.pk.ballon'); return !!c && c.textContent.includes('Ballonnengevecht') && !document.querySelector('.hub').offsetParent; }), 'kaart Ballonnengevecht staat bij Feest');
await P.evaluate(() => { const g = window.__game; g.start(); for (let i = 0; i < 3.2 * 120; i++) g.tick(1 / 120); }); await P.waitForTimeout(100);
const balN = () => P.evaluate(() => document.querySelectorAll('#balHud svg').length);
ok((await txt(P, 'dist')) === '3:00' && (await txt(P, 'rankOf')) === 'punten' && (await balN()) === 3, `scherm bij de start: klok ${await txt(P, 'dist')}, "${await txt(P, 'rankOf')}", ${await balN()} ballonnen`);
const seen = `const bn = document.getElementById('banner'), seen = () => { if (bn.textContent !== window.__ban[window.__ban.length - 1]) window.__ban.push(bn.textContent); };`;
const knal = await P.evaluate(() => { const g = window.__game, me = g.player, b = g.R.racers.find((r) => r !== me); const bn = document.getElementById('banner'), seen = () => { if (bn.textContent !== window.__ban[window.__ban.length - 1]) window.__ban.push(bn.textContent); }; window.__ban.length = 0; g.setAuto(false, true);
  me.inv = 0; me.shield = false; b.s = me.s - 8; b.d = me.d; b.item = 'bal'; b.itemT = 0; g.useItem(g.R, b, g.T); const p0 = b.pts || 0;
  for (let i = 0; i < 120 && me.bal === 3; i++) { b.d = me.d; g.tick(1 / 60); seen(); } for (let i = 0; i < 20; i++) { g.tick(1 / 60); seen(); }
  return { bal: me.bal, d: (b.pts || 0) - p0, ban: window.__ban.join('|') }; }); await P.waitForTimeout(80);
ok(knal.bal === 2 && knal.d === 1 && knal.ban.includes('KNAL!') && (await balN()) === 2, `sneeuwbal raakt: nog ${knal.bal} ballonnen, gooier +${knal.d}, banner "${knal.ban}"`);
const steel = await P.evaluate(() => { const g = window.__game, me = g.player, b = g.R.racers.filter((r) => r !== me)[1]; const bn = document.getElementById('banner'), seen = () => { if (bn.textContent !== window.__ban[window.__ban.length - 1]) window.__ban.push(bn.textContent); }; window.__ban.length = 0;
  for (let i = 0; i < 120; i++) g.tick(1 / 60); g.R.boxes.forEach((x) => { x.cd = 999; }); me.item = null; me.inv = 0; me.stealCd = 0; const was = me.bal, bb = b.bal, bp = b.pts || 0;
  for (let i = 0; i < 90 && me.bal === was; i++) { b.s = me.s - 1.2; b.d = me.d; b.v = me.v + 3; b.inv = 0; g.tick(1 / 60); seen(); }
  return { me: was + '→' + me.bal, bot: bb + '→' + b.bal, d: (b.pts || 0) - bp, ban: window.__ban.join('|') }; });
ok(steel.me === '2→1' && +steel.bot.split('→')[1] === Math.min(5, +steel.bot.split('→')[0] + 1) && steel.d === 1 && steel.ban.includes('BALLON GESTOLEN!'), `van achteren geramd: speler ${steel.me}, computer-slee ${steel.bot} (+${steel.d}), banner "${steel.ban}"`);
const weg = await P.evaluate(() => { const g = window.__game, me = g.player; const bn = document.getElementById('banner'), seen = () => { if (bn.textContent !== window.__ban[window.__ban.length - 1]) window.__ban.push(bn.textContent); }; window.__ban.length = 0; me.bal = 1; me.stealCd = 0; me.inv = 0; me.shield = false; me.out = 0; const b = g.R.racers.find((r) => r !== me && !(r.out > 0)); for (const o of g.R.racers) if (o !== me && o !== b) o.s = (me.s + 150) % g.W.arena.L;
  b.s = me.s - 8; b.d = me.d; b.item = 'bal'; g.useItem(g.R, b, g.T); for (let i = 0; i < 120 && !(me.out > 0); i++) { b.d = me.d; g.tick(1 / 60); seen(); }
  const out = me.out > 0; for (let i = 0; i < 4 * 60; i++) { g.tick(1 / 60); seen(); } return { out, bal: me.bal, s: me.s, ban: window.__ban.join('|') }; });
ok(weg.out && weg.bal === 3 && weg.s > 1000 && weg.ban.includes('ALLE BALLONNEN KWIJT!') && weg.ban.includes('DRIE NIEUWE BALLONNEN!'), `laatste ballon kapot: na 3 s bovenaan terug met ${weg.bal} (op ${weg.s.toFixed(0)} m), "${weg.ban}"`);
const p0 = await P.evaluate(() => window.__punten());
await P.evaluate(() => window.__rij(185)); await P.evaluate(() => { const g = window.__game; g.setAuto(false, true); for (let i = 0; i < 3 * 120; i++) g.tick(1 / 120); }); await P.waitForTimeout(100);
const dub = await P.evaluate(() => window.__ban.some((b) => b.startsWith('DUBBELE PUNTEN!')));
ok(dub, 'de laatste 30 s: banner DUBBELE PUNTEN!');
const e = await eindOf(P);
ok(!e.cls.includes('hide') && e.pod.length === 3 && e.lijst.length === 8 && e.lijst.every((l) => / punt(en)?$/.test(l)), `eindscherm met punten: ${e.kop} · ${e.lijst.join(' | ')}`);
const pk = await P.evaluate(() => window.__punten()) - p0;
ok(pk > 20 && e.info.includes(`+${pk} punten`), `winkelpunten: +${pk}`);
await P.context().close();

// ---- 2. in beeld: geen nieuwe shaders, ook niet bij een knal
P = await solo('ballon', 'nl', true);
await P.evaluate(() => { const g = window.__game; g.start(); for (let i = 0; i < 3.2 * 60; i++) { g.tick(1 / 60); g.view.render(g.R, 1 / 60); } });
const sh0 = await P.evaluate(() => window.__game.view.renderer.info.programs.length);
await P.evaluate(() => { const g = window.__game; g.setAuto(true, true); for (let i = 0; i < 25 * 30; i++) { g.tick(1 / 30); g.view.render(g.R, 1 / 30); if (g.player.item) { g.setAuto(false, true); g.fire(); g.setAuto(true, true); } } });
const b2 = await P.evaluate(() => { const g = window.__game; return { sh: g.view.renderer.info.programs.length, knal: g.R.racers.reduce((a, r) => a + (3 - Math.min(3, r.bal)), 0), zicht: [...g.view.riders.values()].map((o) => (o.bals || []).filter((x) => x.visible).length) }; });
ok(b2.sh === sh0, `geen nieuwe shaders tijdens het gevecht (${sh0} → ${b2.sh})`);
ok(b2.zicht.length === 8 && b2.zicht.every((n) => n <= 5), `ballonnen boven de sleeën: ${b2.zicht.join(' ')}`);
await P.context().close();

// ---- 3. Engels
P = await solo('ballon', 'en');
await P.evaluate(() => { const g = window.__game; g.start(); for (let i = 0; i < 3.2 * 120; i++) g.tick(1 / 120); }); await P.waitForTimeout(100);
const en = await P.evaluate(() => ({ k: document.querySelector('.pk.ballon').textContent, of: document.getElementById('rankOf').textContent }));
ok(en.k.includes('Balloon Battle') && en.of === 'points', `Engels: ${en.k} · ${en.of}`);
await P.context().close();

// ---- 4. online met twee tabbladen: ballonnen zien en stelen over toestellen heen
{
  const spel = 'ballon', ctx = await browser.newContext({ viewport: { width: 852, height: 393 } }); await ctx.addInitScript(init);
  const url = `http://localhost:${port}/?k=SPELballon&lokaal=1&kw=0&geenbeeld=1&taal=nl&p=${spel}&feestduur=60`;
  const open = async (name) => { const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(name + ': ' + e.message)); await p.goto(url); await p.fill('#nameIn', name); await p.dispatchEvent('#nameIn', 'change'); await p.waitForFunction(() => window.__game, null, { timeout: 90000 }); await p.evaluate(() => { window.__game.view.render = () => {}; }); return p; };
  const A = await open('Anna'), B = await open('Bas');
  await A.waitForTimeout(2600);
  await A.click('#go'); await A.waitForTimeout(2600); await A.click('#go'); await A.waitForTimeout(500);
  await Promise.all([A, B].map((p) => p.waitForFunction(() => window.__game.state === 'race', null, { timeout: 20000 })));
  const st = (p) => p.evaluate(() => { const g = window.__game; return { veld: g.R.racers.length, eigen: g.bots.filter((b) => !b.remote).length, s: g.player.s, bal: g.player.bal }; });
  const sa = await st(A), sb = await st(B);
  const top = await A.evaluate(() => window.__game.W.arena.top); ok(sa.veld === 8 && sb.veld === 8 && sa.eigen + sb.eigen === 6 && sa.s > top && sb.s > top, `online: aangevuld tot 8, iedereen bovenop (${sa.s.toFixed(0)} en ${sb.s.toFixed(0)} m)`);
  // Bas ramt Anna van achteren: Anna's toestel beslist, Bas krijgt de ballon en het punt
  const [, r] = await Promise.all([A.evaluate(async () => { const g = window.__game, me = g.player, wait = (ms) => new Promise((r) => setTimeout(r, ms)); const bas = [...g.remotes.values()][0]; window.__dbg = []; for (let i = 0; i < 100; i++) { me.v = 2; me.vd = 0; me.inv = 0; me.stealCd = Math.min(me.stealCd, 0); if (i % 10 === 5) window.__dbg.push([+(bas.s - me.s).toFixed(2), +(bas.d - me.d).toFixed(2), +bas.v.toFixed(1), +me.v.toFixed(1), bas.mode, me.mode, me.bal, bas.path, me.path]); await wait(25); } }),
    B.evaluate(async () => { const g = window.__game, me = g.player, anna = [...g.remotes.values()][0], wait = (ms) => new Promise((r) => setTimeout(r, ms)); const was = me.bal, wp = me.pts || 0;
      await wait(300); for (let i = 0; i < 80 && me.bal === was; i++) { me.s = anna.s - 1.0; me.d = anna.d; me.v = 7; me.inv = 0; await wait(25); } await wait(400); return { bal: was + '→' + me.bal, d: (me.pts || 0) - wp }; })]);
  await A.waitForTimeout(500);
  const ra = await A.evaluate(() => { const g = window.__game; return { bal: g.player.bal, basZiet: null }; });
  const zb = await B.evaluate(() => [...window.__game.remotes.values()][0].bal);
  ok(r.bal === '3→4' && r.d === 1 && ra.bal === 2, `online diefstal: Bas ${r.bal} (+${r.d}), Anna heeft er nog ${ra.bal}`);
  ok(zb === ra.bal, `Bas ziet Anna's ballonnen (${zb})`);
  await Promise.all([A, B].map((p) => p.waitForFunction(() => !document.getElementById('endScr').classList.contains('hide') && document.querySelectorAll('#uitPod .podS').length > 0, null, { timeout: 60000 }).catch(() => {})));
  await A.waitForTimeout(1500);
  const u = (p) => p.evaluate(() => ({ pod: [...document.querySelectorAll('#uitPod .podS b')].map((e) => e.textContent).join(','), lijst: [...document.querySelectorAll('#uitList div')].map((e) => e.textContent) }));
  const ua = await u(A), ub = await u(B);
  ok(ua.pod && ua.pod === ub.pod && ua.lijst.length === 8, `online: zelfde podium (${ua.pod} / ${ub.pod})`);
  await ctx.close();
}

ok(errs.length === 0, 'geen paginafouten' + (errs.length ? ': ' + errs.join(' | ') : ''));
await browser.close(); srv.close();
console.log(fails.length ? `\n${fails.length} FOUT` : '\nalles ok'); process.exitCode = fails.length ? 1 : 0;
