// Doelen in free ride in het spel zelf: de kaart op het startscherm, het kaartje bij het vertrek, het vinkje met de ting onderweg (geen banner),
// de lijst in de pauze, de grote ster, het eindscherm met punten, stoppen midden in een rit, het gouden spoor en Engels. node test/vrij3d.mjs
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const srv = serve3d();
const base = `http://localhost:${srv.address().port}/?kw=0&geenbeeld=1`;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errs = [], fails = [];
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FOUT ') + t); if (!c) fails.push(t); };
async function device(q, store = {}) {
  const ctx = await browser.newContext({ viewport: { width: 852, height: 393 } });
  await ctx.addInitScript((store) => { try { if (!localStorage.getItem('sleerace.uitleg')) { localStorage.setItem('sleerace.uitleg', '1'); localStorage.setItem('sleerace.gast', '1'); localStorage.setItem('sleerace.naam', 'Sam'); for (const k in store) localStorage.setItem(k, typeof store[k] === 'string' ? store[k] : JSON.stringify(store[k])); } } catch (e) {} window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 16); }, store);
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base + q); await p.waitForFunction(() => window.__game, null, { timeout: 60000 });
  await p.evaluate(() => {
    const g = window.__game; g.view.render = () => {};
    // de automaat stuurt, maar de rit is als eigen rit gestart: zo tellen de doelen. tot() = stoppen zodra dit waar is.
    window.__rij = (sec, tot) => { g.setAuto(true, true); for (let i = 0; i < sec * 120 && !(tot && tot()); i++) g.tick(1 / 120); g.setAuto(false, true); g.feet.l = g.feet.r = false; };
    window.__zet = (s, d, v0) => { const q = g.player; q.s = s; q.prog = s; q.d = d; q.v = v0 || 22; q.vd = 0; q.air = false; q.vh = 0; };
    window.__punten = () => { try { return JSON.parse(localStorage.getItem('sleerace.winkel.gast')).p || 0; } catch (e) { return 0; } };
    window.__eind = () => { window.__zet(g.W.sFinish - 50, 0, 24); for (let i = 0; i < 120 * 15 && document.getElementById('endScr').classList.contains('hide'); i++) g.tick(1 / 120); };
  });
  return p;
}
const kaart = (p) => p.evaluate(() => [...document.querySelectorAll('.pk.vrij.sel small.dl i')].map((e) => e.textContent.trim()));

// ---- 1. een nieuw toestel: kaart, vertrek, vinkje, pauze, grote ster, eindscherm
let P = await device('&taal=nl&p=vrij');
{
  const k = await kaart(P), l = await P.evaluate(() => window.__game.vrij.list().map((g) => g.kort));
  ok(k.length === 3 && k.join() === l.join() && k[0] === '40 sterren', `startscherm: de kaart van de free ride toont de drie doelen (${k.join(' · ')})`);
  const w = await P.evaluate(() => { const g = window.__game; return { groot: g.R.stars.filter((q) => q.big).length, chalets: g.W.chalets.length }; });
  ok(w.groot === 5 && w.chalets === 3, `de wereld: ${w.groot} grote sterren, ${w.chalets} chalets`);
  const v = await P.evaluate(() => { const g = window.__game, el = document.getElementById('vrijKaart'); g.setAuto(false, true); g.start(); return { on: el.classList.contains('on'), n: el.children.length, txt: el.textContent, state: g.state, doel: document.getElementById('doel').classList.contains('hide') }; });
  ok(v.on && v.n === 4 && v.state === 'count' && v.txt.includes('6 sneeuwlippen') && v.txt.includes('1 duim = draaien') && v.doel, 'vertrek: tijdens het aftellen staat het kaartje met de trickregel en de drie doelen in beeld');
  await P.evaluate(() => { const g = window.__game; window.__rij(60, () => g.state === 'race' && g.player.time > 4.5); });
  await P.waitForTimeout(250);
  const na = await P.evaluate(() => ({ on: document.getElementById('vrijKaart').classList.contains('on'), doel: document.getElementById('doel').classList.contains('hide') }));
  ok(!na.on && na.doel, 'na de eerste tellen is het kaartje weg en staat er tijdens het rijden niets van de doelen in beeld');
  // een doel halen: zes sprongen
  const h = await P.evaluate(() => {
    const g = window.__game, d = document.getElementById('doel'), b = document.getElementById('banner'); b.classList.remove('show'); b.textContent = '';
    let klank = 0; const ev0 = g.snd.ev; g.snd.ev = (n) => { if (n === 'doel') klank++; return ev0(n); };
    const p0 = window.__punten();
    for (let i = 0; i < 6; i++) g.vrij.ev('jump'); g.tick(1 / 120); g.snd.ev = ev0;
    return { txt: d.textContent, zicht: !d.classList.contains('hide'), ok: d.classList.contains('ok'), banner: b.textContent, klank, lijst: g.vrij.list(g.player, g.R).map((x) => [x.id, x.klaar]), p0, p1: window.__punten() };
  });
  ok(h.zicht && h.ok && h.txt === '✓ 6 sneeuwlippen' && h.klank === 1 && !/lippen|doel/i.test(h.banner), `doel gehaald: groen vinkje "${h.txt}" en één zachte ting, geen banner`);
  ok(h.lijst.find((x) => x[0] === 'j6')[1] && h.p1 === h.p0, 'het doel staat afgevinkt; de punten komen pas op het eindscherm');
  await P.waitForTimeout(2600);
  ok(await P.evaluate(() => document.getElementById('doel').classList.contains('hide')), 'het vinkje is na ruim twee tellen weer weg');
  // pauze
  const ps = await P.evaluate(() => { const g = window.__game; g.R.starN = 23; document.getElementById('pauseBtn').click(); const el = document.getElementById('psVrij'); return { hide: el.classList.contains('hide') || document.getElementById('pausePop').classList.contains('hide'), rijen: [...el.children].map((r) => [r.className, r.textContent.trim()]) }; });
  ok(!ps.hide && ps.rijen.length === 3 && ps.rijen[0][1].endsWith('23/40') && ps.rijen[1][0] === 'on' && ps.rijen[1][1].endsWith('+10') && ps.rijen[2][1] === 'Rij vlak langs een chalet links', `pauze: de drie doelen met hoe ver je staat (${ps.rijen.map((r) => r[1]).join(' | ')})`);
  await P.evaluate(() => document.getElementById('psGo').click());
  // grote ster aan de bosrand
  const gs = await P.evaluate(() => {
    const g = window.__game, q = g.R.stars.find((x) => x.big && !x.got), b = document.getElementById('banner'); let ban = '';
    window.__zet(q.s - 8, q.d, 22); g.player.boost = 0;
    for (let i = 0; i < 120 && !q.got; i++) { g.tick(1 / 120); if (b.textContent === 'GROTE STER!') ban = b.textContent; }
    return { got: q.got, n: g.R.bigN, boost: g.player.boost, ban, d: q.d };
  });
  ok(gs.got && gs.n === 1 && gs.boost > 0.9 && gs.ban === 'GROTE STER!', `grote ster aan de bosrand (${gs.d.toFixed(0)} m uit het midden): gepakt, volle boost, "GROTE STER!"`);
  // chalet links: vlak langs de rand rijden ter hoogte van de chalet
  const ch = await P.evaluate(() => {
    const g = window.__game, c = g.W.chalets[0], F = {}; g.W.paths[0].at(c.s - 20, F); window.__zet(c.s - 20, F.wl + 8, 18);
    g.setAuto(false, true); for (let i = 0; i < 60; i++) g.tick(1 / 120);
    return { lijst: g.vrij.list(g.player, g.R).map((x) => [x.id, x.klaar]), txt: document.getElementById('doel').textContent };
  });
  ok(ch.lijst.find((x) => x[0] === 'ch1')[1] && ch.txt === '✓ Chalet links', 'vlak langs de chalet links rijden: doel gehaald');
  // finish: eindscherm
  const e = await P.evaluate(() => {
    const g = window.__game, p0 = window.__punten(); g.R.starN = 30; window.__eind();
    const rd = document.getElementById('resDoel'), rijen = [...document.querySelectorAll('#resPts div')].map((r) => r.textContent.trim());
    return { hide: rd.classList.contains('hide'), nieuw: [...rd.querySelectorAll('span.new')].map((x) => x.textContent.trim()), straks: [...rd.querySelectorAll('span:not(.new)')].map((x) => x.textContent.trim()), em: (rd.querySelector('em') || {}).textContent, rijen, p0, p1: window.__punten(), lijst: g.vrij.list().map((x) => x.id), opslag: JSON.parse(localStorage.getItem('sleerace.vrij')) };
  });
  const samen = Number((e.rijen.find((r) => r.startsWith('Samen')) || '').replace(/\D/g, ''));
  ok(!e.hide && e.nieuw.join() === '6 sneeuwlippen,Chalet links' && e.em === 'Volgende keer:' && e.straks.length === 3, `eindscherm: wat je haalde (${e.nieuw.join(' · ')}) en de drie doelen voor de volgende keer (${e.straks.join(' · ')})`);
  ok(e.rijen.some((r) => r === '2 doelen gehaald+25') && samen > 25 && e.p1 - e.p0 === samen, `punten: "2 doelen gehaald +25" staat bij de rest, samen +${samen} in de winkel`);
  ok(e.lijst.join() === 's40,l1,t2' && e.opslag.owe === 0 && e.opslag.done.j6 === 1 && e.opslag.done.ch1 === 1, `de gehaalde doelen zijn vervangen door de volgende van de lijst (${e.lijst.join(', ')})`);
  await P.evaluate(() => document.getElementById('menu').click()); await P.waitForTimeout(200);
  const k2 = await kaart(P);
  ok(k2.join() === '40 sterren,Een hele sliert,2 tricks', `terug op het startscherm toont de kaart de nieuwe doelen (${k2.join(' · ')})`);

  // ---- 2. tricks in free ride tellen (de fout van vroeger: een trick gaf er geen boost en telde niet)
  const tr = await P.evaluate(() => {
    const g = window.__game; g.setAuto(false, true); g.start(); let was = false, tap = 0, n = 0;
    for (let i = 0; i < 120 * 200 && g.state !== 'end'; i++) {
      const p = g.player, lucht = p.air && p.mode === 'race';
      if (lucht && !was) tap = 40;   // net los (17 dec, trickrun): eerst los, dan een kwart seconde één duim = een 180, en weer lossen
      if (lucht) { g.setAuto(false, true); g.feet.l = tap > 4 && tap < 34; g.feet.r = false; if (tap > 0) tap--; } else { g.feet.l = g.feet.r = false; g.setAuto(true, true); }
      was = lucht; g.tick(1 / 120);
      const t2 = g.vrij.list(p, g.R).find((x) => x.id === 't2'); n = Math.max(n, t2 ? t2.n : 0); if (t2 && t2.klaar) break;
    }
    g.setAuto(false, true); g.feet.l = g.feet.r = false;
    return { n, klaar: g.vrij.list(g.player, g.R).find((x) => x.id === 't2').klaar, s: Math.round(g.player.s) };
  });
  ok(tr.klaar && tr.n >= 2, `tricks op een sneeuwlip tellen nu: "2 tricks" gehaald na ${tr.s} m`);

  // ---- 3. stoppen midden in een rit: wat je al haalde, is verdiend
  const st = await P.evaluate(() => {
    const g = window.__game, p0 = window.__punten(), klaar = g.vrij.list(g.player, g.R).filter((x) => x.klaar), moet = klaar.reduce((a, x) => a + x.pts, 0);
    document.getElementById('pauseBtn').click(); document.getElementById('psStop').click();
    return { p0, p1: window.__punten(), moet, n: klaar.length, state: g.state, lijst: g.vrij.list().map((x) => x.id), owe: JSON.parse(localStorage.getItem('sleerace.vrij')).owe };
  });
  ok(st.state === 'menu' && st.moet >= 10 && st.p1 - st.p0 === st.moet && st.owe === 0 && !st.lijst.includes('t2'), `gestopt in de pauze: de ${st.moet} punten van wat je al haalde (${st.n} doel(en)) zijn er, en er staan nieuwe doelen (${st.lijst.join(', ')})`);
  // de stuurautomaat haalt niets
  const au = await P.evaluate(() => { const g = window.__game; g.setAuto(true); g.start(); const on = document.getElementById('vrijKaart').classList.contains('on'); for (let i = 0; i < 480; i++) g.tick(1 / 120); for (let i = 0; i < 9; i++) g.vrij.ev('starline'); g.tick(1 / 120); const r = { on, klaar: g.vrij.list(g.player, g.R).filter((x) => x.klaar).length }; document.getElementById('pauseBtn').click(); return r; });
  ok(!au.on && au.klaar === 0, 'de stuurautomaat: geen kaartje en geen doelen');
}
await P.context().close();

// ---- 4. het gouden spoor: het laatste doel van de lijst
const alles = ['s40', 'j6', 'ch1', 'l1', 't2', 'p2', 'g2', 'v8', 's60', 'rand', 'a13', 'l3', 'ch2', 'j12', 'nc', 't5', 'g5', 's80'];
P = await device('&taal=nl&p=vrij', { 'sleerace.vrij': { act: ['s80', 'j6', 'g5'], klaar: [], next: 0, done: Object.fromEntries(alles.filter((id) => id !== 'j6').map((id) => [id, 1])), owe: 0, goud: false } });
{
  const g0 = await P.evaluate(() => window.__game.player.goudSpoor);
  const gd = await P.evaluate(() => {
    const g = window.__game, b = document.getElementById('banner'); g.setAuto(false, true); g.start(); window.__rij(30, () => g.state === 'race' && g.player.time > 2);
    for (let i = 0; i < 6; i++) g.vrij.ev('jump'); g.tick(1 / 120);
    const r = { ban: b.textContent, spoor: g.player.goudSpoor, goud: JSON.parse(localStorage.getItem('sleerace.vrij')).goud };
    window.__eind(); r.eind = document.getElementById('resDoel').textContent; return r;
  });
  ok(g0 === false && gd.ban === 'GOUDEN SPOOR!' && gd.spoor === true && gd.goud === true, 'laatste doel van de lijst gehaald: "GOUDEN SPOOR!" en het spoor gaat meteen aan');
  ok(gd.eind.includes('Gouden spoor: alle doelen gehaald!') && gd.eind.includes('Volgende keer:'), 'het eindscherm zegt het ook, en er staan weer drie doelen klaar');
  await P.goto(base + '&taal=nl&p=boost'); await P.waitForFunction(() => window.__game, null, { timeout: 60000 });
  ok(await P.evaluate(() => window.__game.player.goudSpoor === true && window.__game.vrij === null), 'ook op een gewone piste rijd je daarna met het gouden spoor');
}
await P.context().close();

// ---- 5. het spel ging dicht midden in een rit: de punten komen bij het openen
P = await device('&taal=nl&p=vrij', { 'sleerace.vrij': { act: ['s40', 'j6', 'ch1'], klaar: ['j6'], next: 3, done: { j6: 1 }, owe: 10, goud: false }, 'sleerace.winkel.gast': { p: 7, t: 7 } });
{
  const r = await P.evaluate(() => ({ p: window.__punten(), owe: JSON.parse(localStorage.getItem('sleerace.vrij')).owe, spoor: window.__game.player.goudSpoor }));
  ok(r.p === 17 && r.owe === 0 && r.spoor === false, 'spel dicht midden in een rit: bij het openen komen de 10 punten erbij (7 wordt 17), één keer');
}
await P.context().close();

// ---- 6. Engels
P = await device('&taal=en&p=vrij');
{
  const k = await kaart(P);
  const ps = await P.evaluate(() => { const g = window.__game; g.setAuto(false, true); g.start(); window.__rij(30, () => g.state === 'race' && g.player.time > 1); document.getElementById('pauseBtn').click(); return [...document.getElementById('psVrij').children].map((r) => r.textContent.trim()); });
  ok(k.join() === '40 stars,6 snow lips,Chalet left' && ps[1].startsWith('Jump off 6 snow lips') && ps[2] === 'Ride close past a chalet on the left', `Engels: ${k.join(' · ')} | ${ps.join(' | ')}`);
}
await P.context().close();

ok(errs.length === 0, 'geen paginafouten' + (errs.length ? ': ' + errs.join(' | ') : ''));
await browser.close(); srv.close();
console.log(fails.length ? `\n${fails.length} FOUT` : '\nalles ok'); process.exitCode = fails.length ? 1 : 0;
