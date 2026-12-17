// Gekochte onderdelen zichtbaar op slee en mannetje, in het spel zelf: wat een nieuw toestel ziet, de computer-sleeën, passen en kopen in Mijn sleeër,
// een race en een crash, geen nieuwe shaders na de start, en samen spelen (de ander ziet wat je draagt). node test/gear3d.mjs [deel,deel] (delen: veld winkel race shader online)
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
import { botGear, gearKey } from '../src/gear.js';
const srv = serve3d(), root = (taal) => `http://localhost:${srv.address().port}/?taal=${taal || 'nl'}&`;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const delen = (process.argv[2] || 'veld,winkel,race,shader,online,kerst').split(',');
const errs = [], fails = [];
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FOUT ') + t); if (!c) fails.push(t); };
const ALLES = ['slee1', 'slee2', 'slee3', 'boot1', 'boot2', 'boot3', 'hoofd1', 'hoofd2', 'hoofd3'];
const winkel = (a, p = 500, k = ALLES) => ({ p, t: Math.max(p, 2000), k, a });
// in de pagina: wat er van een slee in de scène hangt
const HULP = () => {
  window.__links = []; const P = WebGL2RenderingContext.prototype, lp = P.linkProgram; P.linkProgram = function (p) { window.__links.push(performance.now()); return lp.call(this, p); };
  window.__beeld = (id) => {
    const g = window.__game, o = g.view.riders.get(id); if (!o || !o.pose) return null;
    const ms = o.gearMeshes || [], poses = Object.keys(o.pose), zicht = poses.filter((k) => o.pose[k].visible);
    const slee = ms.filter((m) => m.parent === o.sled), kop = o.pose.S.children.filter((c) => c.userData.gear && !c.matrixAutoUpdate);   // helm of bril staat met een vaste matrix op het hoofd
    return { n: ms.length, slee: slee.length, poses: poses.length, zicht, kinderen: zicht.length ? o.pose[zicht[0]].children.filter((c) => c.userData.gear).length : -1,
      basis: o.sledBase.length, basisZicht: o.sledBase.filter((x) => x.visible).length, muts: o.pose.S.geometry.index.count, vaag: !!o.faded,
      tris: ms.map((m) => Math.round(m.geometry.index.count / 3)), vorm: ms.map((m) => m.geometry.uuid), stof: [...new Set(ms.map((m) => m.material.uuid))].length,
      sleeVorm: slee.map((m) => m.geometry.uuid).join(), kopVorm: kop.map((m) => m.geometry.uuid).join(), sleutel: [...new Set(ms.map((m) => (m.material.customProgramCacheKey ? m.material.customProgramCacheKey() : '?')))].join() };
  };
  window.__beelden = (n) => new Promise((res) => { let k = 0; const f = () => { if (++k < n) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
};
async function device(q, store, opt = {}) {
  const ctx = opt.ctx || await browser.newContext({ viewport: opt.vp || { width: 640, height: 360 }, hasTouch: true });
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(([store, naam]) => { try { localStorage.setItem('sleerace.uitleg', '1'); localStorage.setItem('sleerace.gast', '1'); if (!localStorage.getItem('sleerace.naam')) localStorage.setItem('sleerace.naam', naam); if (store !== undefined) { if (store) localStorage.setItem('sleerace.winkel.gast', JSON.stringify(store)); else localStorage.removeItem('sleerace.winkel.gast'); } } catch (e) {} }, [store === 'houd' ? undefined : store || null, opt.naam || 'Sam']);
  await p.addInitScript(HULP);
  await p.goto(root(opt.taal) + q); await p.waitForFunction(() => window.__game && window.__game.view.quality().modellen !== 'laden' && window.__game.view.gearInfo().klaar, null, { timeout: 180000 });
  return p;
}
const verwacht = (g, poses) => (g.slee !== 'slee0' ? 1 : 0) + poses * ((g.hoofd !== 'hoofd0' ? 1 : 0) + (g.boots !== 'boot0' ? 1 : 0));

// ---- 1. een nieuw toestel: jij rijdt op de houten slee met muts, de computer-sleeën dragen van alles
if (delen.includes('veld')) {
  const P = await device('kw=0&p=flachau');
  const v = await P.evaluate(() => { const g = window.__game; return { ik: window.__beeld(g.player.id), draag: g.player.gear, bots: g.R.racers.filter((r) => r !== g.player).map((r) => ({ gear: r.gear, b: window.__beeld(r.id) })) }; });
  ok(v.ik && v.ik.n === 0 && v.ik.basisZicht === v.ik.basis && v.ik.poses === 8 && (!v.draag || gearKey(v.draag) === 'slee0boot0hoofd0pak0'), `nieuw toestel: houten slee, muts en gewone boots, niets extra in de scène (${v.ik && v.ik.poses} houdingen)`);
  ok(v.bots.length === 11 && v.bots.every((x, i) => gearKey(x.gear) === gearKey(botGear(i)) && x.b.n === verwacht(x.gear, x.b.poses)), `de 11 computer-sleeën dragen hun vaste onderdelen (${v.bots.map((x) => x.gear.slee.slice(-1) + x.gear.boots.slice(-1) + x.gear.hoofd.slice(-1)).join(' ')})`);
  const helm = v.bots.filter((x) => x.gear.hoofd === 'hoofd1' || x.gear.hoofd === 'hoofd2'), muts = v.bots.filter((x) => x.gear.hoofd !== 'hoofd1' && x.gear.hoofd !== 'hoofd2');
  ok(helm.length > 0 && muts.length > 0 && Math.max(...helm.map((x) => x.b.muts)) < Math.min(...muts.map((x) => x.b.muts)), `onder een helm zit geen muts (kind met helm ${helm[0] && helm[0].b.muts / 3} driehoeken, met muts ${muts[0] && muts[0].b.muts / 3})`);
  const per = (id) => v.bots.filter((x) => x.gear.slee === id);
  ok([...per('slee1'), ...per('slee3')].every((x) => x.b.basisZicht === 0 && x.b.slee === 1) && per('slee2').every((x) => x.b.basisZicht > 0 && x.b.basisZicht < x.b.basis && x.b.slee === 1) && per('slee0').every((x) => x.b.basisZicht === x.b.basis && x.b.slee === 0),
    'bob en lichte slee vervangen de houten slee; de brede latten vervangen alleen de ijzers eronder');
  const maxTri = Math.max(...v.bots.flatMap((x) => x.b.tris)), perId = {};
  for (const x of v.bots) { for (const [k, u] of [[x.gear.slee, x.b.sleeVorm], [x.gear.hoofd, x.b.kopVorm]]) if (u) (perId[k] = perId[k] || new Set()).add(u); }
  ok(maxTri <= 3000 && Object.values(perId).every((s) => s.size === 1), `licht gehouden: hoogstens ${maxTri} driehoeken per onderdeel, en sleeën met hetzelfde onderdeel delen één vorm`);
  ok(v.bots.filter((x) => x.b.n).every((x) => x.b.sleutel === 'gear1') && v.bots.filter((x) => x.b.n && !x.b.vaag).every((x) => x.b.stof <= 3), 'één stof (één shader) voor alle onderdelen, per slee hoogstens een kleur per soort');
  // tekenwerk: hoeveel opdrachten kosten de onderdelen per beeld
  const t = await P.evaluate(async () => { const g = window.__game, i = g.view.renderer.info; await window.__beelden(3); const met = { c: i.render.calls, t: i.render.triangles };
    for (const r of g.R.racers) { r.gear = null; g.view.setGear(r); } await window.__beelden(3); return { met, zonder: { c: i.render.calls, t: i.render.triangles } }; });
  ok(t.met.c - t.zonder.c <= 60 && t.met.t - t.zonder.t < 90000, `tekenwerk op de startlijn: ${t.met.c} tekenopdrachten en ${Math.round(t.met.t / 1000)} duizend driehoeken met onderdelen, ${t.zonder.c} en ${Math.round(t.zonder.t / 1000)} duizend zonder`);
  await P.context().close();
}

// ---- 2. Mijn sleeër: passen (ook wat je nog niet hebt), kopen, gebruiken; de kop in je naamknop
if (delen.includes('winkel')) {
  const P = await device('kw=0', winkel({}, 460, []), { vp: { width: 852, height: 393 } });
  await P.waitForTimeout(2500); const kop0 = await P.evaluate(() => document.getElementById('meAv').src);
  await P.click('#shopBtn'); await P.waitForFunction(() => window.__game.prev && window.__game.prev.info().onderdelen, null, { timeout: 60000 });
  const st = () => P.evaluate(() => { const g = window.__game; return { msg: document.getElementById('shMsg').textContent, prev: g.prev.info(), pas: [...document.querySelectorAll('#shGrid .shCard.pas')].map((c) => c.dataset.id), aan: [...document.querySelectorAll('#shGrid .shCard.on')].map((c) => c.dataset.id), draag: g.player.gear, a: { ...g.shop.a }, p: g.shop.p, opslag: JSON.parse(localStorage.getItem('sleerace.winkel.gast') || '{}'), ik: window.__beeld(g.player.id) }; });
  const tik = (id) => P.evaluate((id) => { const c = document.querySelector(`#shGrid .shCard[data-id="${id}"] .pic`); c.scrollIntoView({ inline: 'center', block: 'nearest' }); c.click(); }, id);
  let s = await st();
  ok(/passen/.test(s.msg) && s.prev.delen === 0 && s.prev.foc === 'slee' && s.pas.length === 0, `winkel open: "${s.msg}"`);
  await tik('slee3'); s = await st();
  ok(s.prev.delen === 1 && s.pas.join() === 'slee3' && s.msg === 'Lichte slee gepast. Koop het om ermee te rijden.' && s.a.slee === 'slee0' && s.p === 460 && s.ik.n === 0, `tik op de lichte slee: je sleeër zit erop in het voorbeeld, gekocht is er niets ("${s.msg}")`);
  await P.click('[data-c="hoofd"]'); s = await st();
  ok(s.prev.delen === 0 && s.prev.foc === 'hoofd' && s.pas.length === 0, 'andere soort: het voorbeeld toont weer wat je echt draagt en kijkt naar het hoofd');
  await tik('hoofd1'); s = await st();
  ok(s.prev.delen === 1 && s.prev.zonderMuts && s.pas.join() === 'hoofd1' && /Aero-helm gepast\. Koop/.test(s.msg) && s.a.hoofd === 'hoofd0', 'aero-helm passen: de muts gaat af, de helm op');
  await tik('hoofd3'); s = await st();
  ok(s.prev.delen === 1 && !s.prev.zonderMuts && s.pas.join() === 'hoofd3', 'skibril passen: de muts blijft op');
  await P.click('[data-buy="hoofd2"]'); s = await st();
  ok(s.prev.zonderMuts && s.a.hoofd === 'hoofd0' && s.p === 460 && /kopen voor 200/.test(s.msg), `eerste tik op de prijs: je ziet de crashhelm al, gekocht is hij nog niet ("${s.msg}")`);
  await P.click('[data-buy="hoofd2"]'); s = await st();
  ok(s.a.hoofd === 'hoofd2' && s.p === 260 && gearKey(s.draag) === 'slee0boot0hoofd2pak0' && s.ik.n === 8 && s.aan.join() === 'hoofd2' && s.pas.length === 0 && s.opslag.a.hoofd === 'hoofd2', `tweede tik: gekocht, en je slee in het spel draagt hem meteen (${s.ik.n} helmen, één per houding)`);
  await tik('hoofd0'); s = await st();
  ok(!s.prev.zonderMuts && s.msg === 'Wollen muts gepast. Tik op GEBRUIK om ermee te rijden.' && s.a.hoofd === 'hoofd2', 'iets passen dat je al hebt: "Tik op GEBRUIK"');
  await P.click('[data-c="slee"]'); s = await st();
  ok(s.prev.zonderMuts && s.prev.delen === 1, 'terug naar een andere soort: je draagt nog altijd je helm');
  await P.click('#mkOk');
  const kop1 = await P.waitForFunction((k0) => { const s = document.getElementById('meAv').src; return s && s !== k0 ? s.length : 0; }, kop0, { timeout: 30000 }).then((h) => h.jsonValue()).catch(() => 0);
  ok(kop1 > 1000, 'KLAAR: de kop in je naamknop draagt nu de helm (nieuw plaatje)');
  await P.click('#shopBtn'); await P.click('[data-c="hoofd"]'); await P.click('[data-wear="hoofd0"]'); s = await st();
  ok(s.ik.n === 0 && gearKey(s.draag) === 'slee0boot0hoofd0pak0' && s.a.hoofd === 'hoofd0', 'GEBRUIK op de wollen muts: de helm is weer af, ook in het spel');
  await P.context().close();
  const E = await device('kw=0', winkel({}, 100, []), { vp: { width: 852, height: 393 }, taal: 'en' });
  await E.click('#shopBtn'); await E.waitForFunction(() => window.__game.prev && window.__game.prev.info().onderdelen, null, { timeout: 60000 });
  const m0 = await E.evaluate(() => document.getElementById('shMsg').textContent);
  await E.evaluate(() => document.querySelector('#shGrid .shCard[data-id="slee1"] .pic').click());
  const m1 = await E.evaluate(() => document.getElementById('shMsg').textContent);
  ok(/^Tap a part to try it on/.test(m0) && /^Trying .+\. Buy it to ride with it\.$/.test(m1) && !/gepast|Tik|Koop/.test(m0 + m1), `Engels: "${m0}" en "${m1}"`);
  await E.context().close();
}

// ---- 3. een race met alles aan: klaar voor de start, wisselen wacht tot na de race, en in een crash blijft alles op zijn plek
if (delen.includes('race')) {
  const P = await device('kw=0&p=flachau', winkel({ slee: 'slee1', hoofd: 'hoofd2', boots: 'boot3' }));
  let b = await P.evaluate(() => window.__beeld(window.__game.player.id));
  ok(b.n === 17 && b.slee === 1 && b.basisZicht < b.basis && b.zicht.length === 1 && b.kinderen === 2, `bewaarde onderdelen staan er bij het openen: bob, crashhelm en spikeboots (${b.n} stukken klaar, ${b.kinderen} zichtbaar op het kind + de slee)`);
  const muts0 = b.muts;
  await P.evaluate(async () => { const g = window.__game; g.setAuto(true); g.start(); g.tick(3.05); for (let i = 0; i < 4 * 120; i++) g.tick(1 / 120); await window.__beelden(4); });
  const w = await P.evaluate(async () => { const g = window.__game, p = g.player, v0 = window.__beeld(p.id).sleeVorm; p.gear = { slee: 'slee3', hoofd: 'hoofd3', boots: 'boot1' }; g.view.setGear(p); await window.__beelden(4);
    return { mode: p.mode, wacht: g.view.gearInfo().wacht, zelfde: window.__beeld(p.id).sleeVorm === v0, n: window.__beeld(p.id).n }; });
  ok(w.mode === 'race' && w.wacht && w.zelfde && w.n === 17, 'iets anders aantrekken midden in een race: het wacht (niets nieuws naar de grafische kaart terwijl je rijdt)');
  const c = await P.evaluate(async () => { const g = window.__game, p = g.player, uit = [];
    for (const ct of [0.15, 0.6, 1.1, 1.5]) { p.mode = 'crash'; p.crashCause = 'boom'; p.crashDir = 1; p.crashT = ct; await window.__beelden(2); const x = window.__beeld(p.id); uit.push([x.zicht.join(''), x.kinderen]); }
    return uit; });
  ok(c.every((x) => x[0].length === 1 && x[1] === 2) && c.some((x) => 'XYZW'.includes(x[0])), `crash (lappenpop): in elke houding zitten helm en boots op het kind (${c.map((x) => x[0]).join(' ')})`);
  await P.evaluate(async () => { document.getElementById('pauseBtn').click(); document.getElementById('psStop').click(); await window.__beelden(6); });
  b = await P.evaluate(() => ({ ...window.__beeld(window.__game.player.id), state: window.__game.state, wacht: window.__game.view.gearInfo().wacht }));
  ok(b.state !== 'race' && !b.wacht && b.n === 17 && b.basisZicht === 0 && b.muts > muts0, `na de race staat het nieuwe stel erop: lichte slee, skibril (de muts is terug) en stuurboots (toestand ${b.state})`);
  await P.context().close();
}

// ---- 4. haperen: na de start komt er geen enkele shader meer bij, ook niet met een slee vlak voor de camera of in een crash
if (delen.includes('shader')) {
  const P = await device('kw=2&p=flachau', winkel({ slee: 'slee1', hoofd: 'hoofd1', boots: 'boot2' }), { vp: { width: 426, height: 240 } });
  const r = await P.evaluate(async () => { const g = window.__game, p = g.player, bot = g.R.racers.find((x) => x !== p);
    bot.gear = { slee: 'slee3', hoofd: 'hoofd2', boots: 'boot3' }; g.view.setGear(bot);
    g.setAuto(true); g.start(); await window.__beelden(8); const voor = window.__links.length; g.tick(3.05); for (let i = 0; i < 3 * 120; i++) g.tick(1 / 120); await window.__beelden(4);
    const n0 = window.__links.length, progs = g.view.renderer.info.programs.length; let dichtbij = 0;
    // de computer-slee vlak voor de camera (wordt doorzichtig), daarna jijzelf in een crash, daarna de computer-slee in een crash
    for (let k = 0; k < 10; k++) { bot.path = p.path; bot.s = p.s - 2.6 + k * 0.1; bot.prog = bot.s; bot.d = p.d + 0.3; bot.v = p.v; await window.__beelden(1); const o = g.view.riders.get(bot.id); if (o.faded) dichtbij++; }
    for (const ct of [0.1, 0.5, 0.9, 1.3, 1.7]) { p.mode = 'crash'; p.crashCause = 'boom'; p.crashDir = 1; p.crashT = ct; bot.mode = 'crash'; bot.crashCause = 'boom'; bot.crashDir = -1; bot.crashT = ct; bot.s = p.s + 4; bot.prog = bot.s; await window.__beelden(1); }
    return { voor, n0, n1: window.__links.length, progs, progs1: g.view.renderer.info.programs.length, dichtbij, warm: g.view.warmInfo() }; });
  ok(r.n1 === r.n0 && r.progs1 === r.progs, `na de start: ${r.n1 - r.n0} nieuwe shaders (${r.progs} staan klaar), met een slee ${r.dichtbij} beelden doorzichtig voor de camera en twee crashes`);
  ok(r.dichtbij > 0, 'de slee vlak voor de camera werd ook echt doorzichtig getekend');
  await P.context().close();
}

// ---- 6. kerstmanpak (17 dec): muts, baard, riem en bontranden op elke houding, muts van het kind af, wapperen, geen nieuwe shader na de start
if (delen.includes('kerst')) {
  const P = await device('kw=2&p=flachau', winkel({ pak: 'pak1' }), { vp: { width: 640, height: 360 } });
  await P.waitForFunction(() => { const o = window.__game.view.riders.get(window.__game.player.id); return o && o.kmat; }, null, { timeout: 60000 }).catch(() => {});
  let b = await P.evaluate(() => { const g = window.__game, o = g.view.riders.get(g.player.id), x = window.__beeld(g.player.id), bot = window.__beeld(g.R.racers.find((r) => r !== g.player && !['hoofd1', 'hoofd2'].includes(r.gear.hoofd)).id);
    return { ...x, botMuts: bot.muts, code: g.player.gear.pak, santa: g.snd.isSanta(), key: o.kmat.customProgramCacheKey(), kinderen: o.pose.S.children.filter((c) => c.userData.gear).length }; });
  const muts1 = b.muts;
  ok(b.code === 'pak1' && b.n === 40 && b.kinderen === 5 && b.key === 'kerst1' && b.santa, `pak aan: per houding 5 stukken (muts, baard, riem, 2 bontranden; ${b.n} in totaal), ho-ho-ho staat aan`);
  b = await P.evaluate(() => { const g = window.__game, p = g.player; p.gear = { ...p.gear, hoofd: 'hoofd2' }; g.view.setGear(p); return window.__beeld(p.id); });
  ok(b.n === 40 && b.kopVorm && b.muts === muts1, 'met een crashhelm op: de helm blijft, de kerstmuts valt weg (baard en de rest blijven); de muts van het kind is af, net als onder het pak alleen');
  const r = await P.evaluate(async () => { const g = window.__game, p = g.player, o = g.view.riders.get(p.id), bot = g.R.racers.find((x) => x !== p);
    bot.gear = { ...bot.gear, pak: 'pak1' }; g.view.setGear(bot);
    g.setAuto(true); g.start(); await window.__beelden(8); g.tick(3.05); for (let i = 0; i < 5 * 120; i++) g.tick(1 / 120); await window.__beelden(4);
    const n0 = window.__links.length, w0 = o.kmat.userData.wind.value; for (let i = 0; i < 2 * 120; i++) g.tick(1 / 120); await window.__beelden(6);
    for (const ct of [0.2, 0.8, 1.4]) { p.mode = 'crash'; p.crashCause = 'boom'; p.crashDir = 1; p.crashT = ct; await window.__beelden(1); }
    return { n0, n1: window.__links.length, wind: w0, v: p.v, botKids: g.view.riders.get(bot.id).pose.S.children.filter((c) => c.userData.gear).length }; });
  ok(r.n1 === r.n0, `in de race: geen nieuwe shaders (ook niet in een crash, en een computer-slee in kerstpak erbij)`);
  ok(r.wind > 0.4 && r.botKids >= 4, `de baard wappert met de snelheid (wind ${r.wind.toFixed(2)} bij ${Math.round(r.v * 3.6)} km/u)`);
  await P.evaluate(() => { document.getElementById('pauseBtn').click(); document.getElementById('psStop').click(); });
  // Mijn sleeër: het pak passen in de winkel
  await P.evaluate(() => { const g = window.__game, p = g.player; p.gear = { slee: 'slee0', boots: 'boot0', hoofd: 'hoofd0', pak: 'pak1' }; g.view.setGear(p); });
  await P.click('#shopBtn'); await P.waitForFunction(() => window.__game.prev && window.__game.prev.info().kerst, null, { timeout: 60000 }).catch(() => {});
  await P.click('[data-c="pak"]');
  const w = await P.evaluate(() => ({ prev: window.__game.prev.info(), kaarten: [...document.querySelectorAll('#shGrid .shCard')].map((c) => c.dataset.id).join(), knop: document.querySelector('[data-c="pak"]').textContent }));
  ok(w.kaarten === 'pak0,pak1' && w.knop === 'PAK' && w.prev.kerst && w.prev.zonderMuts && w.prev.delen === 5, `winkel: tab PAK met Donsjas en Kerstman, het voorbeeld draagt het pak (${w.prev.delen} stukken)`);
  await P.click('[data-wear="pak0"]');
  const z = await P.evaluate(() => ({ prev: window.__game.prev.info(), n: window.__beeld(window.__game.player.id).n, santa: window.__game.snd.isSanta(), code: window.__game.player.gear.pak }));
  ok(z.code === 'pak0' && z.n === 0 && !z.prev.zonderMuts && !z.santa, 'GEBRUIK op de donsjas: het pak is uit, de muts is terug, het kinderstemmetje ook');
  await P.context().close();
}

// ---- 5. samen spelen: de ander ziet wat je draagt, bij het binnenkomen en als je iets anders aantrekt; de computer-sleeën zijn op elk toestel gelijk
if (delen.includes('online')) {
  const ctx = await browser.newContext({ viewport: { width: 900, height: 560 } });
  await ctx.addInitScript(() => { window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 16); });
  const q = 'k=TEST&lokaal=1&kw=0&geenbeeld=1';
  const A = await device(q, winkel({ slee: 'slee2', hoofd: 'hoofd1', boots: 'boot2' }), { ctx, naam: 'Anna' });
  const B = await device(q, null, { ctx, naam: 'Bas' });
  await A.fill('#nameIn', 'Anna'); await A.dispatchEvent('#nameIn', 'change'); await B.fill('#nameIn', 'Bas'); await B.dispatchEvent('#nameIn', 'change');
  const zie = (p) => p.evaluate(() => { const g = window.__game, r = [...g.remotes.values()][0]; return r ? { naam: r.name, gear: r.gear || null, b: window.__beeld(r.id), ik: g.player.gear || null } : null; });
  await B.waitForFunction(() => { const r = [...window.__game.remotes.values()][0]; return r && r.gear; }, null, { timeout: 20000 }).catch(() => {});
  let a = await zie(A), b = await zie(B);
  ok(b && b.naam === 'Anna' && gearKey(b.gear) === 'slee2boot2hoofd1pak0' && b.b && b.b.n === 17, `Bas ziet Anna met brede latten, remboots en aero-helm (${b && b.b ? b.b.n : 0} stukken in zijn scène)`);
  ok(a && a.naam === 'Bas' && (!a.gear || gearKey(a.gear) === 'slee0boot0hoofd0pak0') && a.b && a.b.n === 0, 'Anna ziet Bas op de houten slee met muts');
  await A.evaluate(() => { document.getElementById('shopBtn').click(); document.querySelector('[data-c="hoofd"]').click(); document.querySelector('[data-wear="hoofd3"]').click(); document.getElementById('mkOk').click(); });
  await B.waitForFunction(() => { const r = [...window.__game.remotes.values()][0]; return r && r.gear && r.gear.hoofd === 'hoofd3'; }, null, { timeout: 20000 }).catch(() => {});
  b = await zie(B);
  ok(b && gearKey(b.gear) === 'slee2boot2hoofd3pak0' && b.b.n === 17, 'Anna zet in de winkel de skibril op: Bas ziet het een tel later');
  // een race: de starter rijdt de computer-sleeën, de ander ziet dezelfde onderdelen
  await A.click('#go'); await A.waitForTimeout(2600); await A.click('#go');
  await B.waitForFunction(() => window.__game.bots.length > 0 && window.__game.state !== 'menu', null, { timeout: 30000 }).catch(() => {});
  const bots = (p) => p.evaluate(() => window.__game.bots.map((x) => (x.gear ? x.gear.slee + x.gear.boots + x.gear.hoofd : '-') + ':' + ((window.__beeld(x.id) || {}).n || 0)));
  const ba = await bots(A), bb = await bots(B);
  ok(ba.length > 0 && ba.join() === bb.join() && ba.some((x) => !x.startsWith('slee0boot0hoofd0')), `de ${ba.length} computer-sleeën dragen op beide toestellen hetzelfde`);
  await ctx.close();
}
ok(errs.length === 0, 'geen fouten in de pagina' + (errs.length ? ': ' + [...new Set(errs)].join(' | ') : ''));
console.log(fails.length ? `\n${fails.length} FOUT:\n` + fails.join('\n') : '\nalles ok');
await browser.close(); srv.close(); process.exit(fails.length ? 1 : 0);
