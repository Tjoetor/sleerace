// Iemand die het spel nog nooit zag (25 dec): raakt hij overal weer uit, en ziet hij waar munten voor dienen?
//   node test/nieuweling.mjs [breed hoog] [en]     FOTO=<map> bewaart beelden
// - zonder naam heb je al een gezicht linksboven, en KLAAR sluit Mijn sleeër ook als er geen naam staat (een foute naam blijft een fout)
// - na een race staat bij je munten de gekke slee die eraan komt, met wat er nog ontbreekt; tikken zet je er meteen op
// - kan je hem betalen, dan staat er een rood bolletje op je gezicht tot je de garage zag; na een aankoop begint dat opnieuw
import { createRequire } from 'node:module';
import { serve3d } from './shot3d.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), [, , bw = '390', bh = '844', taal = 'nl'] = process.argv; let fout = 0;
const ok = (g, x) => { console.log((g ? 'ok    ' : 'FOUT  ') + x); if (!g) fout++; };
const srv = serve3d(), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const A = { slee: 'slee0', boots: 'boot0', hoofd: 'hoofd0', pak: 'pak0', vorm: 'vorm0' };
const speler = async (munten) => {
  const c = await b.newContext({ viewport: { width: +bw, height: +bh }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, locale: 'nl-BE' }); await c.route(/workers\.dev|supabase/, (r) => r.abort());
  // geen naam, wel al gespeeld: alles wat vanzelf zou openspringen, is al gezien
  await c.addInitScript((s) => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); localStorage.setItem('sleerace.feestdag', '{"alle":1}'); if (!localStorage.getItem('gezet')) { for (const k in s) localStorage.setItem(k, s[k]); localStorage.setItem('gezet', '1'); } },
    { 'sleerace.openingen': '5', 'sleerace.geveegd': '1', 'sleerace.coach': '{"n":4,"stuur":3,"sliert":2,"trick":1}', 'sleerace.gereden': '{"boost":1}', 'sleerace.records2': '{"boost":95}', 'sleerace.doelen': '{"boost":[1,1,0]}', 'sleerace.piste': 'boost',
      'sleerace.pad': JSON.stringify({ v: 1, berg: {}, zag: ['uitleg', 'beker', 'vrij', 'vandaag', 'boer', 'truc'], mis: {}, d1: +new Date().toISOString().slice(0, 10).replace(/-/g, '') }), 'sleerace.winkel.gast': JSON.stringify({ p: munten, t: munten, k: [], a: A }) });
  const p = await c.newPage(); p.setDefaultTimeout(30000); p.on('pageerror', (e) => ok(false, 'fout op de pagina: ' + e.message));
  await p.goto(`http://localhost:${srv.address().port}/?kw=0&taal=${taal}`); await p.waitForFunction(() => window.__game && !document.getElementById('splash') && !window.__game.bouwt, null, { timeout: 60000 }); await p.waitForTimeout(800);
  p.tik = async (sel) => { const v = await p.evaluate((x) => { const r = document.querySelector(x).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; }, sel); if (!v[2]) { ok(false, 'niet te zien: ' + sel); return; } await p.touchscreen.tap(v[0], v[1]); };
  p.zie = (id) => p.evaluate((i) => { const e = document.getElementById(i); return !!e && e.offsetParent !== null && !e.classList.contains('hide'); }, id); p.foto = async (n) => { if (process.env.FOTO) await p.screenshot({ path: `${process.env.FOTO}/nieuweling-${bw}-${n}.png` }); };
  // een race die meteen eindigt, met de voeten (een rit van de stuurautomaat levert niets op)
  p.race = async () => { await p.tik('#go'); await p.waitForFunction(() => window.__game.state !== 'menu' && !window.__game.bouwt); await p.evaluate(() => { const g = window.__game; g.setAuto(false, true); for (let i = 0; i < 160; i++) g.tick(1 / 30); Object.assign(g.player, { s: g.W.sFinish - 5, path: 0, d: 0, h: 0 }); for (let i = 0; i < 700 && document.getElementById('endScr').classList.contains('hide'); i++) g.tick(1 / 30); });
    for (let i = 0; i < 14; i++) { await p.waitForTimeout(500); await p.evaluate(() => { const e = document.getElementById('nieuwScr'); if (!e.classList.contains('hide')) (e.querySelector('[data-n="nee"]') || e.querySelector('[data-n]')).click(); }); } };
  return p;
};
{ const p = await speler(0);
  ok(await p.evaluate(() => { const i = document.getElementById('meAv'); return i.complete && i.naturalWidth > 0; }), 'zonder naam staat je gezicht al linksboven'); ok(!await p.zie('meStip'), 'zonder munten geen bolletje');
  await p.tik('#meChip'); await p.waitForTimeout(500); ok(await p.zie('acMaak'), 'tik op je gezicht: Mijn sleeër'); await p.evaluate(() => { document.getElementById('mkName').value = 'x'; }); await p.tik('#mkOk'); await p.waitForTimeout(200); ok(await p.zie('acMaak') && (await p.innerText('#mkErr')).length > 0, 'een naam van één letter: foutmelding');
  await p.evaluate(() => { document.getElementById('mkName').value = ''; document.querySelector('#mkSw [data-c]:nth-child(2)').click(); }); await p.tik('#mkOk'); await p.waitForTimeout(500); ok(!await p.zie('acMaak') && await p.zie('go'), 'zonder naam op KLAAR: terug naar het startscherm');
  ok(await p.evaluate(() => !!localStorage.getItem('sleerace.look') && !localStorage.getItem('sleerace.naam')), 'je nieuwe jas is bewaard, je naam blijft leeg'); await p.context().close(); }
{ const p = await speler(+bw > +bh ? 140 : 60);   // rechtop: nog niet genoeg; liggend: net wel
  await p.race(); const r = () => p.evaluate(() => { const e = document.getElementById('resMunt'), i = e.querySelector('.mD'); return { t: e.innerText.replace(/\s+/g, ' '), kan: e.classList.contains('kan'), slee: e.dataset.slee, beeld: !!i && i.naturalWidth > 0 && i.offsetWidth > 20, p: +document.getElementById('chipPts').textContent }; }); let v = await r(); await p.foto('nog');
  ok(v.slee === 'doos' && v.beeld && (v.kan ? v.p >= 250 : v.p < 250), `na de race: ${v.t} (${v.p} munten)`); if (!v.kan) ok(+bw > +bh || v.t.includes(String(250 - v.p)), 'er staat hoeveel er nog ontbreekt');
  await p.tik('#resMunt'); await p.waitForTimeout(700); ok(await p.zie('shGrid') && await p.evaluate(() => (document.querySelector('#shGrid .pas') || { dataset: {} }).dataset.id === 'doos'), 'tik op je munten: de garage, en je zit al in de doos'); await p.foto('garage'); await p.tik('#mkOk'); await p.waitForTimeout(400); ok(await p.zie('endScr'), 'KLAAR: terug op het eindscherm'); await p.context().close(); }
{ const p = await speler(300); ok(await p.zie('meStip'), 'genoeg munten: een rood bolletje op je gezicht'); await p.foto('bolletje'); await p.tik('#meChip'); await p.waitForTimeout(700); ok(await p.evaluate(() => (document.querySelector('#shGrid .pas') || { dataset: {} }).dataset.id === 'doos'), 'tik: meteen in de doos');
  await p.tik('#shKoop'); await p.tik('#shKoop'); await p.waitForTimeout(400); ok(await p.evaluate(() => JSON.parse(localStorage.getItem('sleerace.winkel.gast')).k.includes('doos')), 'twee tikken: gekocht'); await p.tik('#mkOk'); await p.waitForTimeout(500); ok(!await p.zie('meStip'), 'het bolletje is weg');
  await p.race(); const v = await p.evaluate(() => document.getElementById('resMunt').dataset.slee); ok(v === 'donut', 'het volgende doel: de donut'); await p.context().close(); }
await b.close(); srv.close(); console.log(fout ? fout + ' fout' : `nieuweling ${bw}x${bh} alles ok`); process.exit(fout ? 1 : 0);
