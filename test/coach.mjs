// De eerste race van een nieuwe speler: komt de tip HELE RIJ = BOOST! op het juiste moment, past hij in beeld (rechtop en liggend), en telt het spel je hele rijen?
//   node test/coach.mjs [piste] [breed hoog]     (een nieuwe speler begint altijd op boost)     FOTO=<map> bewaart beelden van de tip, van GOED ZO! en van de teller
// De test stuurt zelf, met de echte voeten: hij mikt op de volgende vlok, zoals een kind dat de tip volgt. Het beeld staat stil, dus de coach krijgt zijn tik van de test.
import { createRequire } from 'node:module';
import { serve3d } from './shot3d.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), [, , PI = 'boost', bw = '390', bh = '844'] = process.argv; let fout = 0;
const ok = (g, x) => { console.log((g ? 'ok    ' : 'FOUT  ') + x); if (!g) fout++; };
const srv = serve3d(), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: +bw, height: +bh }, hasTouch: true, isMobile: true, deviceScaleFactor: process.env.FOTO ? 2 : 0.5, locale: 'nl-BE' });
await c.route(/workers\.dev|supabase/, (r) => (/sbord|duel/.test(r.request().url()) ? r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '[]' }) : r.abort()));
await c.addInitScript(() => { for (const [k, v] of Object.entries({ 'sleerace.naam': 'Test', 'sleerace.gast': '1', 'sleerace.openingen': '2', 'sleerace.geveegd': '1' })) if (localStorage.getItem(k) == null) localStorage.setItem(k, v); });
const p = await c.newPage(); p.on('pageerror', (e) => ok(false, 'fout op de pagina: ' + e.message)); p.setDefaultTimeout(30000);
await p.goto(`http://localhost:${srv.address().port}/?p=${PI}&account=nep&kw=0&taal=nl`, { timeout: 60000 }); await p.waitForFunction(() => window.__game && !document.getElementById('splash') && !window.__game.bouwt, null, { timeout: 60000 });
ok(await p.evaluate(() => window.__game.coach.first()), 'dit is een nieuwe speler');
await p.evaluate(() => { const g = window.__game; g.start(); }); await p.waitForFunction(() => window.__game.state !== 'menu' && !window.__game.bouwt); await p.evaluate(() => { const g = window.__game; g.pauze(true); g.setAuto(false, true); window.teken = g.view.render.bind(g.view); g.view.render = () => {}; });
// rij tot f() waar is, of tot de tijd om is; de voeten mikken op de volgende vlok (of op het midden)
const rij = (wat, s = 40) => p.evaluate(([wat, s]) => {
  const g = window.__game, W = g.W, F = {}, f = new Function('g', 'W', 'S', 'return ' + wat);
  for (let i = 0; i < s * 60; i++) {
    const r = g.player, q = (W.slierten || []).find((x) => x.path === r.path && x.s > r.s + 1 && !x.weg), P = W.paths[r.path], doel = q && q.s < r.s + 45 ? q.d : 0, zijn = r.d + (r.vd || 0) * 0.22, k = P.kAt(r.s + r.v * 0.35), wil = doel - zijn - k * r.v * r.v * 0.06;
    g.feet.l = wil < -0.25; g.feet.r = wil > 0.25; g.tick(1 / 60); W.paths[r.path].at(r.s, F); g.coach.frame(1 / 60, { state: g.state, auto: false, p: r, feet: g.feet, F, W }); if (f(g, W, g.coach.state())) return { t: +(r.time || 0).toFixed(1), s: Math.round(r.s), reeks: W.sl ? W.sl.reeks : 0, best: W.sl ? W.sl.best : 0, tip: g.coach.state().text };
  }
  return null;
}, [wat, s]);
const foto = async (n) => { if (process.env.FOTO) { await p.evaluate(() => { const g = window.__game; g.view.resetCamera(); for (let i = 0; i < 3; i++) window.teken(g.R, 1 / 60); }); await p.screenshot({ path: `${process.env.FOTO}/${PI}-${bw}-${n}.png` }); } };
const vak = (id) => p.evaluate((i) => { const e = document.getElementById(i), r = e.getBoundingClientRect(); return { x: r.left, y: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, past: r.width > 0 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5, tekst: e.textContent, breed: e.scrollWidth <= e.clientWidth + 1 }; }, id);
const tip = await rij("S.cur === 'sliert'", 25); ok(tip, 'de tip komt in de eerste race' + (tip ? ` na ${tip.t} s: ${tip.tip}` : '')); await foto('tip');
const v = await vak('tip'); ok(v.past && v.breed && v.tekst === 'HELE RIJ = BOOST!', `de tip past in beeld (${Math.round(v.x)}-${Math.round(v.r)} van ${bw}, ${Math.round(v.y)}-${Math.round(v.b)} van ${bh})`);
const goed = await rij("S.cur === 'ok' && W.sl.best >= 1"); ok(goed, 'een hele rij gepakt: GOED ZO!' + (goed ? ` na ${goed.t} s, op ${goed.s} m` : '')); await foto('goed');
const twee = await rij("W.sl.reeks >= 2 && g.player.ev.includes('sliert')", 60); ok(twee, 'twee hele rijen na elkaar' + (twee ? ` na ${twee.t} s` : '')); const kl = await p.evaluate(() => { const e = document.getElementById('klein'); return e ? { t: e.textContent, aan: e.classList.contains('on') } : null; }); ok(kl && kl.aan && /^x\d+$/.test(kl.t.trim()), 'de teller zegt hoeveel rijen na elkaar: ' + JSON.stringify(kl)); await foto('teller');
if (kl) { const k = await vak('klein'); ok(k.past, `de teller past in beeld (${Math.round(k.x)}-${Math.round(k.r)}, ${Math.round(k.y)}-${Math.round(k.b)})`); }
// een rij met de tip erbij lukt niet altijd in de eerste race (een andere slee duwt je opzij): dan komt de tip in de volgende race terug
let les = null, race = 1; for (; race <= 3; race++) {
  les = await rij('S.L.sliert >= 1', 100); if (les || race === 3) break;
  await p.evaluate(() => { const g = window.__game; g.pauze(false); g.naarMenu('race'); }); await p.waitForFunction(() => window.__game.state === 'menu' && !window.__game.bouwt); await p.evaluate(() => window.__game.start()); await p.waitForFunction(() => window.__game.state !== 'menu' && !window.__game.bouwt); await p.evaluate(() => { const g = window.__game; g.pauze(true); g.setAuto(false, true); });
}
const st = await p.evaluate(() => window.__game.coach.state().L); ok(les, `een hele rij met de tip erbij telt voor de les (race ${race}): ` + JSON.stringify(st));
await b.close(); srv.close(); console.log(fout ? fout + ' fout' : 'coach ' + bw + 'x' + bh + ' 0 fout'); process.exit(fout ? 1 : 0);
