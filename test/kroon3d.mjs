// Wie heeft de kroon? in de Kroonvallei, in het spel zelf: kaart, scherm, kroon pakken en verliezen met banner, gouden bol op het kaartje,
// geen nieuwe shaders, eindscherm, Engels, en online met twee tabbladen (pakken via de starter, rammen over toestellen heen). node test/kroon3d.mjs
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
// ---- 1. alleen: kaart, scherm, pakken, verliezen
let P = await solo('kroon');
ok(await P.evaluate(() => { const c = document.querySelector('.pk.kroon'); return !!c && c.textContent.includes('Wie heeft de kroon?') && !document.querySelector('.hub').offsetParent; }), 'kaart "Wie heeft de kroon?" staat bij Feest');
await P.evaluate(() => { const g = window.__game; g.start(); for (let i = 0; i < 3.2 * 120; i++) g.tick(1 / 120); }); await P.waitForTimeout(100);
const hint = () => P.evaluate(() => document.getElementById('gain').textContent);
ok((await txt(P, 'dist')) === '3:00' && (await txt(P, 'rankOf')) === 'punten' && (await hint()).startsWith('Pak de kroon!'), `scherm bij de start: klok ${await txt(P, 'dist')}, "${await txt(P, 'rankOf')}", "${await hint()}"`);
await P.evaluate(seen);
const pak = await P.evaluate(() => { const g = window.__game, me = g.player, K = g.R.kroon; window.__ban.length = 0; g.setAuto(false, true);
  K.s = me.s + 2; K.d = me.d; K.v = 0; for (let i = 0; i < 60 && K.r !== me; i++) { g.tick(1 / 60); window.__seen(); } const p0 = me.pts || 0; for (let i = 0; i < 125; i++) { g.tick(1 / 60); window.__seen(); }
  return { mijn: K.r === me, d: (me.pts || 0) - p0, ban: window.__ban.join('|'), dot: [...document.querySelectorAll('#map circle')].some((c) => c.getAttribute('fill') === '#ffc928') }; }); await P.waitForTimeout(80);
ok(pak.mijn && pak.d === 2 && pak.ban.includes('DE KROON!') && (await hint()).startsWith('Jij hebt de kroon!'), `kroon gepakt: +${pak.d} in 2 s, banner "${pak.ban}", "${await hint()}"`);
ok(pak.dot, 'de kroon is een gouden bol op het kaartje');
const raak = await P.evaluate(() => { const g = window.__game, me = g.player, K = g.R.kroon, b = g.R.racers.find((r) => r !== me && r.mode === 'race'); window.__ban.length = 0;
  g.R.racers.forEach((r) => { if (r !== me && r !== b) r.s = (me.s + 400) % g.W.arena.L; }); me.kroonSafe = 0; me.inv = 0; me.shield = false; b.path = me.path; b.s = me.s - 8; b.d = me.d; b.item = 'bal'; b.itemT = 0; g.useItem(g.R, b, g.T);
  for (let i = 0; i < 120 && K.r === me; i++) { b.d = me.d; g.tick(1 / 60); window.__seen(); } for (let i = 0; i < 20; i++) { g.tick(1 / 60); window.__seen(); }
  return { weg: K.r !== me, ban: window.__ban.join('|') }; });
ok(raak.weg && raak.ban.includes('KROON KWIJT!'), `sneeuwbal tegen de drager: kroon weg, banner "${raak.ban}"`);
const p0 = await P.evaluate(() => window.__punten());
await P.evaluate(() => window.__rij(185)); await P.evaluate(() => { const g = window.__game; g.setAuto(false, true); for (let i = 0; i < 3 * 120; i++) g.tick(1 / 120); }); await P.waitForTimeout(100);
ok(await P.evaluate(() => window.__ban.some((b) => b.startsWith('DUBBELE PUNTEN!'))), 'de laatste 30 s: banner DUBBELE PUNTEN!');
const e = await eindOf(P);
ok(!e.cls.includes('hide') && e.pod.length === 3 && e.lijst.length === 8 && e.lijst.every((l) => / punt(en)?$/.test(l)), `eindscherm met punten: ${e.kop} · ${e.lijst.join(' | ')}`);
const pk = await P.evaluate(() => window.__punten()) - p0;
ok(pk >= 20 && e.info.includes(`+${pk} punten`), `winkelpunten: +${pk}`);
await P.context().close();

// ---- 2. in beeld: geen nieuwe shaders (paleis, kroon en lichtstraal staan er van bij de start)
P = await solo('kroon', 'nl', true);
await P.evaluate(() => { const g = window.__game; g.start(); for (let i = 0; i < 3.2 * 60; i++) { g.tick(1 / 60); g.view.render(g.R, 1 / 60); } });
const sh0 = await P.evaluate(() => window.__game.view.renderer.info.programs.length);
await P.evaluate(() => { const g = window.__game; g.setAuto(true, true); for (let i = 0; i < 30 * 30; i++) { g.tick(1 / 30); g.view.render(g.R, 1 / 30); if (g.player.item) { g.setAuto(false, true); g.fire(); g.setAuto(true, true); } } });
const b2 = await P.evaluate(() => { const g = window.__game; return { sh: g.view.renderer.info.programs.length, gen: g.R.kroon.gen }; });
ok(b2.sh === sh0 && b2.gen > 0, `geen nieuwe shaders tijdens het spel (${sh0} → ${b2.sh}, ${b2.gen} wissels)`);
await P.context().close();

// ---- 3. Engels
P = await solo('kroon', 'en');
await P.evaluate(() => { const g = window.__game; g.start(); for (let i = 0; i < 3.2 * 120; i++) g.tick(1 / 120); }); await P.waitForTimeout(100);
const en = await P.evaluate(() => ({ k: document.querySelector('.pk.kroon').textContent, of: document.getElementById('rankOf').textContent, h: document.getElementById('gain').textContent }));
ok(en.k.includes('Who has the crown?') && en.of === 'points' && en.h.startsWith('Grab the crown!'), `Engels: ${en.k} · ${en.of} · ${en.h}`);
await P.context().close();

// ---- 4. online met twee tabbladen: de starter (Anna) beslist wie een losse kroon pakt, het toestel van de drager wanneer hij valt
{
  const spel = 'kroon', ctx = await browser.newContext({ viewport: { width: 852, height: 393 } }); await ctx.addInitScript(init);
  const url = `http://localhost:${port}/?k=SPELkroon&lokaal=1&kw=0&geenbeeld=1&taal=nl&p=${spel}&feestduur=60`;
  const open = async (name) => { const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(name + ': ' + e.message)); await p.goto(url); await p.fill('#nameIn', name); await p.dispatchEvent('#nameIn', 'change'); await p.waitForFunction(() => window.__game, null, { timeout: 90000 }); await p.evaluate(() => { window.__game.view.render = () => {}; }); return p; };
  const A = await open('Anna'), B = await open('Bas');
  await A.waitForTimeout(2600);
  await A.click('#go'); await A.waitForTimeout(2600); await A.click('#go'); await A.waitForTimeout(500);
  await Promise.all([A, B].map((p) => p.waitForFunction(() => window.__game.state === 'race', null, { timeout: 20000 })));
  const st = (p) => p.evaluate(() => { const g = window.__game; return { veld: g.R.racers.length, eigen: g.bots.filter((b) => !b.remote).length, s: g.player.s }; });
  const sa = await st(A), sb = await st(B);
  ok(sa.veld === 8 && sb.veld === 8 && sa.eigen + sb.eigen === 6, `online: aangevuld tot 8 (${sa.eigen} + ${sb.eigen} computer-sleeën)`);
  // Anna's toestel legt de kroon voor Bas: het geeft hem aan Bas, Bas' toestel ziet "DE KROON!"
  await B.evaluate(seen); await B.evaluate(() => { window.__ban.length = 0; window.__iv = setInterval(window.__seen, 20); });
  await A.evaluate(async () => { const g = window.__game, K = g.R.kroon, bas = [...g.remotes.values()][0], wait = (ms) => new Promise((r) => setTimeout(r, ms));
    g.bots.forEach((b) => { if (!b.remote) b.kroonCd = 99; }); g.player.kroonCd = 99; for (let i = 0; i < 80 && K.r !== bas; i++) { if (!K.r) { K.s = bas.s + 1.5; K.d = bas.d; K.v = 0; } await wait(25); } });
  await A.waitForTimeout(600);
  const kb = await B.evaluate(() => ({ mijn: window.__game.R.kroon.r === window.__game.player, ban: window.__ban.join('|'), gen: window.__game.R.kroon.gen }));
  const ka = await A.evaluate(() => ({ bas: window.__game.R.kroon.r === [...window.__game.remotes.values()][0], gen: window.__game.R.kroon.gen }));
  ok(kb.mijn && ka.bas && kb.gen === ka.gen && kb.ban.includes('DE KROON!'), `online pakken: Bas heeft de kroon op beide toestellen (gen ${ka.gen}/${kb.gen}), "${kb.ban}"`);
  // Anna ramt Bas van achteren: Bas' toestel beslist, de kroon valt op beide toestellen
  const [, rb] = await Promise.all([A.evaluate(async () => { const g = window.__game, me = g.player, bas = [...g.remotes.values()][0], wait = (ms) => new Promise((r) => setTimeout(r, ms)); for (let i = 0; i < 100 && g.R.kroon.r === bas; i++) { me.path = bas.path; me.s = bas.s - 1.0; me.d = bas.d; me.v = bas.v + 4; await wait(25); } }),
    B.evaluate(async () => { const g = window.__game, me = g.player, K = g.R.kroon, wait = (ms) => new Promise((r) => setTimeout(r, ms)); await wait(2300); for (let i = 0; i < 100 && K.r === me; i++) { me.kroonSafe = 0; me.v = 8; await wait(25); } await wait(400); return { weg: K.r !== me, ban: window.__ban.join('|') }; })]);
  await A.waitForTimeout(500);
  const na = await A.evaluate(() => ({ bas: window.__game.R.kroon.r === [...window.__game.remotes.values()][0], gen: window.__game.R.kroon.gen }));
  ok(rb.weg && !na.bas && rb.ban.includes('KROON KWIJT!'), `online ram: Bas is de kroon kwijt op beide toestellen, "${rb.ban}"`);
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
