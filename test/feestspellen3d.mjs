// Koning van de heuvel en Sneeuwpoppenjacht in het spel zelf: kaarten, scherm, zone en sneeuwpoppen in 3D (geen nieuwe shaders na de start),
// eindscherm met punten, winkelpunten, Engels, en online met twee tabbladen. node test/feestspellen3d.mjs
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

// ---- 1. Koning van de heuvel, alleen
let P = await solo('koning');
ok(await P.evaluate(() => { const c = document.querySelector('.pk.koning'), j = document.querySelector('.pk.jacht'); return !!c && c.classList.contains('sel') && c.textContent.includes('Koning van de heuvel') && !!j && j.textContent.includes('Sneeuwpoppenjacht') && !!document.querySelector('.pk.feest'); }), 'startscherm: kaarten Koning van de heuvel (gekozen), Sneeuwpoppenjacht en Sneeuwbalfeest');
await P.evaluate(() => { const g = window.__game; g.start(); for (let i = 0; i < 3.2 * 120; i++) g.tick(1 / 120); }); await P.waitForTimeout(100);
ok((await txt(P, 'dist')) === '2:00' && (await txt(P, 'rankOf')) === 'punten', `scherm bij de start: klok ${await txt(P, 'dist')}, "${await txt(P, 'rankOf')}"`);
await P.evaluate(() => window.__rij(20)); await P.waitForTimeout(100);
const k1 = await P.evaluate(() => { const g = window.__game; return { pts: g.player.pts, rank: document.getElementById('rank').textContent, hint: document.getElementById('gain').textContent, inZone: g.player.inZone, brake: g.player.brakeE }; });
ok(k1.pts > 5 && k1.rank === String(k1.pts), `na 20 s: ${k1.pts} punten (een per seconde in de zone)`);
ok(['In de zone!', 'Zone voor je: glijden!', 'Zone achter je: remmen!'].includes(k1.hint) && (k1.hint === 'In de zone!') === !!k1.inZone, `hint op het scherm: "${k1.hint}"`);
const p0 = await P.evaluate(() => window.__punten());
await P.evaluate(() => window.__rij(102)); await P.evaluate(() => { const g = window.__game; g.setAuto(false, true); for (let i = 0; i < 3 * 120; i++) g.tick(1 / 120); }); await P.waitForTimeout(100);
let e = await eindOf(P);
ok(!e.cls.includes('hide') && e.pod.length === 3 && e.lijst.length === 6 && e.lijst.every((l) => / punt(en)?$/.test(l)), `eindscherm met punten: ${e.kop} · ${e.lijst.join(' | ')}`);
const pk = await P.evaluate(() => window.__punten()) - p0, wantK = 20 + [30, 20, 14, 10, 6, 4][e.place - 1] + Math.round(Math.min(e.pts, 45) * 2 / 3);
ok(pk === wantK && e.info.includes(`+${wantK} punten`), `winkelpunten koning: +${pk} (${e.pts} punten in de zone)`);
await P.context().close();

// ---- 2. Koning in beeld: de zone draait mee, de kroon, geen nieuwe shaders
P = await solo('koning', 'nl', true);
await P.evaluate(() => { const g = window.__game; g.start(); for (let i = 0; i < 3.2 * 60; i++) { g.tick(1 / 60); g.view.render(g.R, 1 / 60); } });
const sh0 = await P.evaluate(() => window.__game.view.renderer.info.programs.length);
await P.evaluate(() => { const g = window.__game; g.setAuto(true, true); for (let i = 0; i < 12 * 30; i++) { g.tick(1 / 30); g.view.render(g.R, 1 / 30); } });
const sh1 = await P.evaluate(() => window.__game.view.renderer.info.programs.length);
ok(sh1 === sh0, `koning: geen nieuwe shaders tijdens het spel (${sh0} → ${sh1})`);
const kr = await P.evaluate(() => { const g = window.__game, sc = g.view.scene; let kroon = null; const top = g.R.order[0]; sc.traverse((o) => { if (o.isGroup && o.children.length === 11 && o.position.y > -10 && !kroon) { const r = g.view.riders.get(top.id); if (r && o.position.distanceTo(r.root.position) < 3) kroon = o.position.distanceTo(r.root.position); } }); return { kroon, pts: top.pts }; });
ok(kr.kroon != null, `de kroon zweeft boven wie voorop staat (${kr.pts} punten, ${kr.kroon && kr.kroon.toFixed(1)} m boven de slee)`);
await P.context().close();

// ---- 3. Sneeuwpoppenjacht in beeld
P = await solo('jacht', 'nl', true);
await P.evaluate(() => { const g = window.__game; g.start(); for (let i = 0; i < 3.2 * 60; i++) { g.tick(1 / 60); g.view.render(g.R, 1 / 60); } });
const j0 = await P.evaluate(() => { const g = window.__game; return { sh: g.view.renderer.info.programs.length, pops: g.R.pops.length, up: g.R.pops.filter((p) => p.up).length, rankOf: document.getElementById('rankOf').textContent }; });
ok(j0.pops === 8 && j0.up === 8 && j0.rankOf === 'punten', `${j0.pops} sneeuwpoppen klaar, scherm telt "${j0.rankOf}"`);
// de speler rijdt recht op een sneeuwpop af
const take = await P.evaluate(() => { const g = window.__game, p = g.R.pops[0], me = g.player; window.__ban.length = 0; me.s = (p.s + g.W.arena.L - 6) % g.W.arena.L; me.d = p.d; const was = me.pts;
  const bn = document.getElementById('banner'), seen = () => { if (bn.textContent !== window.__ban[window.__ban.length - 1]) window.__ban.push(bn.textContent); };
  g.setAuto(false, true); for (let i = 0; i < 90 && p.up; i++) { me.d = p.d; g.tick(1 / 60); g.view.render(g.R, 1 / 60); seen(); }
  for (let i = 0; i < 30; i++) { g.tick(1 / 60); g.view.render(g.R, 1 / 60); seen(); }
  return { up: p.up, gold: p.gold, d: me.pts - was, ban: window.__ban.join('|') }; });
ok(!take.up && take.d === (take.gold ? 3 : 1) && take.ban.includes(take.gold ? 'GOUDEN SNEEUWPOP! +3' : 'SNEEUWPOP! +1'), `door een sneeuwpop rijden: +${take.d}, banner "${take.ban.split('|').find((b) => b.includes('SNEEUWPOP'))}"`);
await P.evaluate(() => { const g = window.__game; g.setAuto(true, true); for (let i = 0; i < 12 * 30; i++) { g.tick(1 / 30); g.view.render(g.R, 1 / 30); } });
const j1 = await P.evaluate(() => { const g = window.__game; return { sh: g.view.renderer.info.programs.length, gens: g.R.pops.reduce((a, p) => a + p.gen, 0) }; });
ok(j1.sh === j0.sh, `jacht: geen nieuwe shaders, ook niet bij omgooien en terugkomen (${j0.sh} → ${j1.sh})`);
ok(j1.gens > 0, `sneeuwpoppen komen terug op een nieuwe plek (${j1.gens} keer)`);
await P.evaluate(() => { const g = window.__game; g.view.render = () => {}; window.__rij(110); g.setAuto(false, true); for (let i = 0; i < 3 * 120; i++) g.tick(1 / 120); }); await P.waitForTimeout(100);
e = await eindOf(P);
ok(!e.cls.includes('hide') && e.lijst.length === 6 && e.lijst.every((l) => / punt(en)?$/.test(l)) && e.info.startsWith(`${e.pts} punt`), `jacht eindscherm: ${e.kop} · ${e.info}`);
await P.context().close();

// ---- 4. Engels
P = await solo('jacht', 'en');
await P.evaluate(() => { const g = window.__game; g.start(); for (let i = 0; i < 3.2 * 120; i++) g.tick(1 / 120); }); await P.waitForTimeout(100);
const en = await P.evaluate(() => ({ k: document.querySelector('.pk.koning').textContent, j: document.querySelector('.pk.jacht').textContent, of: document.getElementById('rankOf').textContent }));
ok(en.k.includes('King of the Hill') && en.j.includes('Snowman Hunt') && en.of === 'points', `Engels: ${en.k} · ${en.j} · ${en.of}`);
await P.context().close();

// ---- 5. online met twee tabbladen: koning (start samen achter de zone) en jacht (een sneeuwpop verdwijnt bij allebei)
for (const spel of ['koning', 'jacht']) {
  const ctx = await browser.newContext({ viewport: { width: 852, height: 393 } }); await ctx.addInitScript(init);
  const url = `http://localhost:${port}/?k=SPEL${spel}&lokaal=1&kw=0&geenbeeld=1&taal=nl&p=${spel}&feestduur=25`;
  const open = async (name) => { const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(name + ': ' + e.message)); await p.goto(url); await p.fill('#nameIn', name); await p.dispatchEvent('#nameIn', 'change'); await p.waitForFunction(() => window.__game, null, { timeout: 90000 }); await p.evaluate(() => { window.__game.view.render = () => {}; }); return p; };
  const A = await open('Anna'), B = await open('Bas');
  await A.waitForTimeout(2600);
  await A.click('#go'); await A.waitForTimeout(2600); await A.click('#go'); await A.waitForTimeout(500);
  await Promise.all([A, B].map((p) => p.waitForFunction(() => window.__game.state === 'race', null, { timeout: 20000 })));
  const st = (p) => p.evaluate(() => { const g = window.__game; return { veld: g.R.racers.length, eigen: g.bots.filter((b) => !b.remote).length, s: g.player.s, d: g.player.d }; });
  const sa = await st(A), sb = await st(B);
  ok(sa.veld === 6 && sb.veld === 6 && sa.eigen + sb.eigen === 4, `${spel} online: aangevuld tot 6 (${sa.veld} en ${sb.veld})`);
  if (spel === 'koning') ok(Math.abs(sa.s - sb.s) < 12 && (sa.s !== sb.s || sa.d !== sb.d), `koning online: Anna en Bas starten samen achter de zone (${sa.s.toFixed(0)} en ${sb.s.toFixed(0)} m)`);
  if (spel === 'jacht') {
    const t = await A.evaluate(async () => { const g = window.__game, p = g.R.pops.find((q) => q.up), me = g.player, wait = (ms) => new Promise((r) => setTimeout(r, ms)), was = me.pts; me.s = (p.s + g.W.arena.L - 4) % g.W.arena.L; me.d = p.d;
      for (let i = 0; i < 40 && p.up; i++) { me.d = p.d; await wait(25); } return { k: p.k, gen: p.gen, d: me.pts - was, up: p.up }; });
    await B.waitForTimeout(600);
    const bz = await B.evaluate((k) => { const g = window.__game; return { up: g.R.pops[k].up, ziet: [...g.remotes.values()][0].pts }; }, t.k);
    ok(!t.up && t.d >= 1 && !bz.up, `jacht online: Anna neemt sneeuwpop ${t.k} (+${t.d}), bij Bas is hij ook weg`);
    ok(bz.ziet >= t.d, `Bas ziet Anna's punten (${bz.ziet})`);
  }
  await Promise.all([A, B].map((p) => p.waitForFunction(() => !document.getElementById('endScr').classList.contains('hide') && document.querySelectorAll('#uitPod .podS').length > 0, null, { timeout: 60000 }).catch(() => {})));
  await A.waitForTimeout(1500);
  const u = (p) => p.evaluate(() => ({ pod: [...document.querySelectorAll('#uitPod .podS b')].map((e) => e.textContent).join(','), lijst: [...document.querySelectorAll('#uitList div')].map((e) => e.textContent) }));
  const ua = await u(A), ub = await u(B);
  ok(ua.pod && ua.pod === ub.pod && ua.lijst.length === 6 && ua.lijst.every((l) => /punt(en)?|speelt nog/.test(l)), `${spel} online: zelfde podium (${ua.pod} / ${ub.pod}), uitslag ${ua.lijst.join(' | ')}`);
  await ctx.close();
}

ok(errs.length === 0, 'geen paginafouten' + (errs.length ? ': ' + errs.join(' | ') : ''));
await browser.close(); srv.close();
console.log(fails.length ? `\n${fails.length} FOUT` : '\nalles ok'); process.exitCode = fails.length ? 1 : 0;
