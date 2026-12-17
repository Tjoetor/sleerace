// Item gebruiken met een veeg, in het spel: nagebootste duimen op het speelveld (PointerEvents met eigen tijdstempel).
// Een snelle veeg omhoog of omlaag gebruikt het item; een trage sleep, een veeg opzij, twee duimen samen of geen item doen niets. node test/veeg3d.mjs
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const srv = serve3d();
const base = `http://localhost:${srv.address().port}/?kw=0&geenbeeld=1&taal=nl`;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errs = [], fails = [];
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FOUT ') + t); if (!c) fails.push(t); };
async function device(q, ervaren = true, size = { width: 852, height: 393 }, coach = '') {
  const ctx = await browser.newContext({ viewport: size });
  await ctx.addInitScript(([ervaren, coach]) => { try { if (ervaren && !localStorage.getItem('sleerace.uitleg')) localStorage.setItem('sleerace.uitleg', '1'); if (coach && !localStorage.getItem('sleerace.coach')) localStorage.setItem('sleerace.coach', coach); } catch (e) {} }, [ervaren, coach]);
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base + q); await p.waitForFunction(() => window.__game, null, { timeout: 60000 });
  await p.evaluate(() => {
    const g = window.__game; g.view.render = () => {};
    // duim(id, soort, x, y, ms): een PointerEvent op het speelveld met een tijdstempel naar keuze
    let klok = 100000; const st = document.getElementById('stage');
    window.duim = (id, soort, x, y, ms) => { const e = new PointerEvent('pointer' + soort, { pointerId: id, clientX: x, clientY: y, bubbles: true, cancelable: true, pointerType: 'touch' }); Object.defineProperty(e, 'timeStamp', { value: klok + ms }); (soort === 'down' ? st : window).dispatchEvent(e); };
    window.verder = (ms) => { klok += ms; };
    // een hele beweging: neer op (x, y), in `stappen` stukjes naar (x + dx, y + dy) in `ms`, en los. Geeft terug wat er gebeurde.
    window.beweeg = (id, x, y, dx, dy, ms, o = {}) => {
      const n = o.stappen ?? 4, r = { item0: g.player.item, n0: g.player.itemN };
      window.duim(id, 'down', x, y, 0); r.voetNeer = { l: g.feet.l, r: g.feet.r };
      for (let i = 1; i <= n; i++) window.duim(id, 'move', x + dx * i / n, y + dy * i / n, ms * i / n);
      r.voetNa = { l: g.feet.l, r: g.feet.r }; r.swipe = g.feet.swipe; r.item = g.player.item; r.banner = document.getElementById('banner').textContent;
      if (!o.houd) { window.duim(id, 'up', x + dx, y + dy, ms + 20); r.itemLos = g.player.item; r.voetLos = { l: g.feet.l, r: g.feet.r }; }
      klok += ms + 400; return r;
    };
    // naar een rustig moment in de race rijden (de automaat stuurt), dan neemt de speler over
    window.naarRace = (sec = 4) => { g.start(); g.setAuto(true, true); for (let i = 0; i < 120 * 40 && !(g.state === 'race' && g.player.time > sec && g.player.mode === 'race' && !g.player.air); i++) g.tick(1 / 120); g.setAuto(false, true); g.feet.l = g.feet.r = false; g.player.item = null; return g.state; };
  });
  return p;
}

let P = await device('&p=boost');
ok(await P.evaluate(() => window.naarRace()) === 'race', 'race loopt, de speler stuurt zelf');
// ---- de veeg zelf
let r = await P.evaluate(() => { const g = window.__game; g.player.item = 'thermos'; const r = window.beweeg(1, 650, 250, 4, -60, 70); g.tick(1 / 120); r.swipeNaStap = g.feet.swipe; r.boost = g.player.boost; return r; });
ok(r.voetNeer.r && !r.voetNeer.l, 'duim neer op de rechterhelft = rechtervoet (zoals altijd)');
ok(r.item === null && r.banner === 'TURBO!' && r.boost > 0.9, `snelle veeg omhoog (60 px in 70 ms): thermos gebruikt ("${r.banner}", boost ${(r.boost * 100).toFixed(0)}%)`);
ok(!r.voetNa.r && r.swipe && !r.swipeNaStap, 'de duim die veegde telt meteen niet meer als voet; de sim krijgt de veeg één keer gemeld');
r = await P.evaluate(() => { const g = window.__game; g.player.item = 'ijs'; const n0 = g.R.balls.length; const r = window.beweeg(2, 200, 120, -3, 58, 90); r.ballen = g.R.balls.length - n0; g.tick(1 / 120); return r; });
ok(r.item === null && r.ballen === 1 && r.banner === 'IJSPLEK GELEGD!', `snelle veeg omlaag op de linkerhelft: ijsplek gelegd ("${r.banner}")`);
r = await P.evaluate(() => { const g = window.__game; g.player.item = 'schild'; const r = window.beweeg(3, 650, 250, 0, -70, 60, { stappen: 0 }); g.tick(1 / 120); return r; });
ok(r.item === 'schild' && r.itemLos === null, 'heel snelle veeg zonder tussenbeweging: herkend bij het loslaten');
r = await P.evaluate(() => { const g = window.__game; g.player.item = 'bal3'; g.player.itemN = 3; const uit = []; for (let i = 0; i < 3; i++) { const q = window.beweeg(10 + i, 640, 260, 2, -55, 80); g.tick(1 / 120); uit.push(g.player.item + ':' + g.player.itemN); } return uit; });
ok(r.join() === 'bal3:2,bal3:1,null:0', `drie sneeuwballen: elke veeg gooit er één (${r.join(' → ')})`);
// ---- wat géén veeg is
r = await P.evaluate(() => { const g = window.__game; g.player.item = 'thermos'; const r = window.beweeg(20, 650, 250, 0, -70, 500); g.tick(1 / 120); return r; });
ok(r.itemLos === 'thermos' && r.voetNa.r && !r.voetLos.r, 'trage sleep (70 px in 500 ms): geen item, de duim blijft gewoon sturen tot hij loslaat');
r = await P.evaluate(() => { const g = window.__game; const a = window.beweeg(21, 650, 250, 70, -30, 70), b = window.beweeg(22, 650, 250, 45, -55, 70), c = window.beweeg(23, 650, 250, 3, -38, 70); return { a: a.itemLos, b: b.itemLos, c: c.itemLos, voet: a.voetNa.r && b.voetNa.r && c.voetNa.r }; });
ok(r.a === 'thermos' && r.b === 'thermos' && r.c === 'thermos' && r.voet, 'veeg opzij (70 px), schuin (55 omhoog, 45 opzij) of te kort (38 px): geen item, gewoon sturen');
r = await P.evaluate(() => {
  const g = window.__game; g.player.item = 'thermos';
  // duim 1 al 600 ms neer (sturen), blijft liggen en schuift dan pas snel omhoog: dat is geen veeg
  window.duim(30, 'down', 650, 250, 0); window.duim(30, 'move', 651, 249, 300); window.duim(30, 'move', 651, 240, 600); window.duim(30, 'move', 652, 180, 660);
  const a = { item: g.player.item, voet: g.feet.r }; window.duim(30, 'up', 652, 180, 700); window.verder(1200); return a;
});
ok(r.item === 'thermos' && r.voet, 'een duim die al lag en daarna pas schuift: geen item (een veeg begint bij het neerkomen)');
r = await P.evaluate(() => {
  const g = window.__game; g.player.item = 'thermos';
  // beide duimen komen samen neer (remmen) en schuiven allebei omhoog
  window.duim(40, 'down', 200, 250, 0); window.duim(41, 'down', 650, 250, 60);
  window.duim(40, 'move', 200, 190, 90); window.duim(41, 'move', 650, 185, 130);
  const a = { item: g.player.item, l: g.feet.l, r: g.feet.r }; window.duim(40, 'up', 200, 190, 200); window.duim(41, 'up', 650, 185, 210); a.na = g.player.item; a.los = !g.feet.l && !g.feet.r; window.verder(1200); return a;
});
ok(r.item === 'thermos' && r.na === 'thermos' && r.l && r.r && r.los, 'beide duimen samen neer (remmen) en omhoog schuiven: geen item, je remt gewoon');
r = await P.evaluate(() => {
  const g = window.__game; g.player.item = 'thermos';
  // links sturen (al een halve seconde), rechts veegt
  window.duim(50, 'down', 200, 250, 0); window.duim(51, 'down', 650, 250, 500); const rem = g.feet.l && g.feet.r;
  window.duim(51, 'move', 652, 195, 560); const a = { rem, item: g.player.item, l: g.feet.l, r: g.feet.r };
  window.duim(51, 'up', 652, 195, 600); window.duim(50, 'up', 200, 250, 900); window.verder(1500); g.tick(1 / 120); return a;
});
ok(r.rem && r.item === null && r.l && !r.r, 'links sturen en met rechts vegen: item gebruikt, de linkerduim stuurt door, de rechter telt niet als rem');
r = await P.evaluate(() => { const g = window.__game; g.player.item = null; const r = window.beweeg(60, 650, 250, 0, -70, 60, { houd: true }); const neer = g.feet.r, sw = g.feet.swipe; window.duim(60, 'up', 650, 180, 500); window.verder(900); return { neer, sw, banner: r.banner }; });
ok(r.neer && !r.sw, 'zonder item doet een veeg niets: de duim blijft een gewone voet');
r = await P.evaluate(() => { const g = window.__game; g.player.item = 'thermos'; g.setAuto(true, true); const a = window.beweeg(61, 650, 250, 0, -70, 60); g.setAuto(false, true); return a.itemLos; });
ok(r === 'thermos', 'de stuurautomaat veegt niet');
r = await P.evaluate(() => { const g = window.__game; g.player.item = 'thermos'; document.getElementById('pauseBtn').click(); const open = !document.getElementById('pausePop').classList.contains('hide'); const a = window.beweeg(62, 650, 250, 0, -70, 60); return { open, item: a.itemLos }; });
ok(r.open && r.item === 'thermos', 'in de pauze doet een veeg niets');
await P.evaluate(() => { const b = [...document.querySelectorAll('#pausePop button')].find((x) => /VERDER|DOOR|HERVAT/i.test(x.textContent)); if (b) b.click(); else document.getElementById('pausePop').classList.add('hide'); });
r = await P.evaluate(() => { const g = window.__game; g.player.item = 'thermos'; const e = new PointerEvent('pointerdown', { pointerId: 70, clientX: 5, clientY: 5, bubbles: true, cancelable: true }); document.getElementById('item').dispatchEvent(e); return { item: g.player.item, l: g.feet.l, r: g.feet.r }; });
ok(r.item === null && !r.l && !r.r, 'tikken op het itemvakje werkt nog altijd (en is geen voet)');
await P.context().close();

// ---- iPad: de veeg moet er iets langer zijn (61 px), 50 px is er nog sturen
P = await device('&p=boost', true, { width: 1024, height: 768 });
await P.evaluate(() => window.naarRace());
r = await P.evaluate(() => { const g = window.__game; g.player.item = 'thermos'; const a = window.beweeg(1, 800, 500, 0, -50, 70); const b = window.beweeg(2, 800, 500, 0, -70, 70); return { a: a.itemLos, b: b.item }; });
ok(r.a === 'thermos' && r.b === null, 'iPad (768 hoog): 50 px is nog geen veeg, 70 px wel');
await P.context().close();

// ---- nieuwe speler: de coach leert de veeg (raketstart en sturen kent hij al: anders komt soms eerst de stuurtip en dan is het 8 s stil)
P = await device('&p=boost', false, undefined, JSON.stringify({ n: 0, start: 9, stuur: 9 }));
r = await P.evaluate(() => {
  const g = window.__game; g.start(); g.setAuto(false, true);
  // de coach loopt mee met het beeld (frame), niet met de rekenstap: hier zelf aanroepen
  const F = {}, cf = (dt) => { const p = g.player; g.W.paths[p.path].at(p.s, F); g.coach.frame(dt, { state: g.state, auto: false, p, feet: g.feet, F, W: g.W }); };
  // zelf rijden: rechtdoor glijden, en bij de wand even wegsturen (anders komt de stuurtip ertussen)
  const rij = (sec) => { for (let i = 0; i < 120 * sec; i++) { const p = g.player; g.feet.l = p.d > 2.5; g.feet.r = p.d < -2.5; g.tick(1 / 120); cf(1 / 120); } g.feet.l = g.feet.r = false; };
  for (let i = 0; i < 120 * 12 && g.state !== 'race'; i++) { g.tick(1 / 120); cf(1 / 120); }
  rij(5); g.player.item = 'bal'; g.coach.ev('item'); let tip = null;
  for (let i = 0; i < 10 * 8 && !tip; i++) { rij(0.1); if (!g.player.item) g.player.item = 'bal'; const s = g.coach.state(); if (s.cur === 'item') tip = { text: s.text, pulse: s.pulse, cls: document.querySelector('.hud').className, tekst: document.getElementById('tip').textContent }; }
  const a = window.beweeg(1, 650, 250, 0, -60, 70); g.tick(1 / 120); cf(1 / 120); const s = g.coach.state();
  return { tip, item: a.item, na: s.text, geleerd: s.L.item, cls: document.querySelector('.hud').className, dbg: [g.state, g.player.mode, g.player.time.toFixed(1), JSON.stringify(s)].join(' ') };
});
if (!r.tip) console.log('     ' + r.dbg);
ok(r.tip && r.tip.text === 'VEEG OMHOOG = ITEM!' && /wijsV/.test(r.tip.cls) && /wijsI/.test(r.tip.cls), `nieuwe speler met een item: tip "${r.tip && r.tip.tekst}", het vakje licht op en een ring schuift van de duim omhoog`);
ok(r.item === null && r.na === 'GOED ZO!' && r.geleerd === 1 && !/wijsV/.test(r.cls), `na de veeg: "${r.na}", de les telt (${r.geleerd})`);
await P.context().close();

ok(errs.length === 0, 'geen paginafouten ' + errs.join(' | '));
console.log(fails.length ? `\n${fails.length} FOUT` : '\nalles ok');
await browser.close(); srv.close(); process.exit(fails.length ? 1 : 0);
