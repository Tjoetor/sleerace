// De schermen van 22 dec: past alles op het scherm, werkt elke knop, en wisselt het spel van piste en van manier van spelen zonder de pagina te herladen?
//   node build3d.mjs && node test/menu.mjs [breed hoog deel]        deel 1 = race en beker, deel 2 = vrij, feest en samen, leeg = alles. bv. 430 932 (iPhone), 375 667 (kleine iPhone), 852 393 (liggend), 1180 820 en 820 1180 (iPad)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), root = new URL('../docs', import.meta.url).pathname, [, , bw = 430, bh = 932, deel = ''] = process.argv;
const type = { html: 'text/html; charset=utf-8', webp: 'image/webp', png: 'image/png' };
const srv = createServer((q, s) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; if (p.includes('..') || !existsSync(root + p)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', type[p.split('.').pop()] || 'model/gltf-binary'); s.end(readFileSync(root + p)); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let fout = 0; const ok = (v, wat) => { console.log(v ? 'ok   ' : 'FOUT ', wat); if (!v) fout++; };
const c = await b.newContext({ viewport: { width: +bw, height: +bh }, hasTouch: true, isMobile: true, deviceScaleFactor: process.env.FOTO ? 1 : 0.4, locale: 'nl-BE' }), fouten = [];
await c.route(/workers\.dev|supabase/, (r) => (/sbord/.test(r.request().url()) ? r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify([['Lotte', 84100], ['Een lange naam', 85300], ['Fien', 88900]].map(([naam, ms], i) => ({ naam, ms, dev: String(i).repeat(20) }))) }) : r.abort()));
await c.addInitScript(() => { for (const [k, v] of Object.entries({ 'sleerace.naam': 'Andy', 'sleerace.races': '9', 'sleerace.uitleg': '1', 'sleerace.gast': '1', 'sleerace.openingen': '2', 'sleerace.gereden': '{"boost":1,"flachau":1}', 'sleerace.geveegd': '1', 'sleerace.duels': JSON.stringify([{ k: 'boost:lars', p: 'boost', tegen: 'Lars', hunT: 97.3, hunId: 'aaaaaaaa', mijnT: 101.2, mijn: [], at: Date.now() }, { k: 'bob:', p: 'bob', tegen: '', mijnT: 88.8, klaarT: 88.8, mijn: ['cccccccc'], at: Date.now() - 9 }]) })) if (localStorage.getItem(k) == null) localStorage.setItem(k, v);
  const o = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => setTimeout(() => o(f), 60); });
// zonder foto's hoeft de 3D-wereld niet getekend te worden: dat scheelt meer dan de helft van de tijd
if (!process.env.FOTO) await c.addInitScript(() => setInterval(() => { const v = window.__game && window.__game.view; if (v && !v.stil) { v.stil = 1; v.render = () => {}; } }, 40));
const p = await c.newPage(); p.on('pageerror', (e) => fouten.push(e.message));
await p.goto(`http://localhost:${srv.address().port}/?p=boost&account=nep&kw=1`); await p.waitForFunction(() => window.__game && document.getElementById('splash') == null || window.__game && getComputedStyle(document.getElementById('splash')).display === 'none' || window.__game, null, { timeout: 40000 });
await p.evaluate(() => { window.zelfde = 1; });
const wacht = (f, arg, t = 25000) => p.waitForFunction(f, arg, { timeout: t }).then(() => true, () => false);
// past alles? elke zichtbare knop en tekst binnen het scherm, knoppen groot genoeg voor een duim, geen twee knoppen over elkaar
const past = async (naam, sel) => { await p.waitForTimeout(sel === '#endScr' ? 1300 : 500); const r = await p.evaluate((sel) => { for (const q of document.getAnimations()) try { q.finish(); } catch (e) { /* loopt eindeloos */ }
  const W = innerWidth, H = innerHeight, uit = [], el = document.querySelector(sel), zicht = (e) => { let q = e.getBoundingClientRect(); const s = getComputedStyle(e), lijst = e.closest('#shLijst'); if (lijst) { const l = lijst.getBoundingClientRect(), o = Math.max(q.top, l.top), u = Math.min(q.bottom, l.bottom); if (u - o < q.height - 1) return null; }   // half achter de rand van een schuivende lijst: telt niet
  return q.width > 1 && q.height > 1 && s.visibility !== 'hidden' && e.closest('.hide') === null && s.display !== 'none' ? q : null; };
  const knop = [...el.querySelectorAll('button')].map((e) => [e, zicht(e)]).filter((q) => q[1]), wie = (e) => e.id || e.textContent.trim().slice(0, 20) || e.className, schuift = (e) => e.closest('.eMid, .lijf, ol, ul, #prijsList, #settings, .blad, #mStrook, #shLijst');
  for (const [e, q] of knop) { if (e.closest('#mStrook')) continue; if (q.left < -1 || q.right > W + 1 || (!schuift(e) && (q.top < -1 || q.bottom > H + 1))) uit.push('buiten beeld: ' + wie(e)); if (Math.min(q.width, q.height) < 32) uit.push(`klein (${Math.round(q.width)}x${Math.round(q.height)}): ` + wie(e)); }
  for (let i = 0; i < knop.length; i++) for (let j = i + 1; j < knop.length; j++) { const a = knop[i][1], b = knop[j][1], x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (x > 4 && y > 4 && !knop[i][0].contains(knop[j][0])) uit.push(`over elkaar: ${wie(knop[i][0])} en ${wie(knop[j][0])}`); }
  for (const e of el.querySelectorAll('h1, h2, h3, .doek, .eKop > *, button.groot, .pz, .seg span')) { const q = zicht(e); if (!q || !e.textContent.trim()) continue; if (q.left < -2 || q.right > W + 2 || (q.top < -2 && !schuift(e))) uit.push(`tekst buiten beeld (${[q.left, q.top, q.right, q.bottom].map(Math.round)}): ` + wie(e)); if (e.scrollWidth > e.clientWidth + 3 && getComputedStyle(e).display !== 'inline') uit.push('tekst te breed: ' + wie(e)); }
  const top = document.querySelector('#mKop h1'), log = document.querySelector('.mTop .logo'); if (sel === '#startScr' && top && log) { const a = top.getBoundingClientRect(), d = log.getBoundingClientRect(); if (Math.min(a.right, d.right) - Math.max(a.left, d.left) > 0 && Math.min(a.bottom, d.bottom) - Math.max(a.top, d.top) > 8) uit.push('titel over het logo'); }
  return uit; }, sel); if (process.env.FOTO) await p.screenshot({ path: `${process.env.FOTO}/${bw}-${naam.replace(/ /g, '-')}.png` }); ok(!r.length, `${naam} past ${[...new Set(r)].slice(0, 6).join('; ')}`); };
const finish = async () => { await wacht(() => window.__game.state !== 'menu' && !window.__game.bouwt); await p.evaluate(() => { const g = window.__game; g.setAuto(true, true); for (let i = 0; i < 160; i++) g.tick(1 / 30); g.player.s = g.W.sFinish - 5; g.player.path = 0; g.player.d = 0; g.player.h = 0; for (let i = 0; i < 700 && document.getElementById('endScr').classList.contains('hide'); i++) g.tick(1 / 30); }); };
if (deel !== '2') {
await past('RACE', '#startScr');
await p.click('#mL'); await past('ranking', '#rankPop'); await p.click('#rankOk');
await p.click('#mR'); await past('prijzen', '#prijsPop'); await p.click('#prijsOk');
await p.click('#sDag'); await past('vandaag', '#dagPop'); await p.click('#dagOk'); await p.click('#sKaart'); await past('kaart', '#kKies'); await p.click('#kaartOk');
await p.click('#setBtn'); await past('instellingen', '#setPop'); await p.click('#helpBtn'); await past('uitleg', '#helpPop'); await p.click('#helpOk');
await p.click('#mVol'); ok(await wacht(() => window.__game.PISTE === 'flachau' && !window.__game.bouwt), 'pijl naar rechts: volgende piste, de wereld wisselt'); await past('volgende piste', '#startScr');
await p.click('#mModi [data-m=beker]'); await past('BEKER', '#startScr'); ok(await wacht(() => window.__game.PISTE === 'boost' && !window.__game.bouwt), 'beker: de eerste piste van de berg staat klaar');
await p.click('#go'); ok(await wacht(() => window.__game.state !== 'menu'), 'START begint de beker'); await finish(); await past('uitslag beker', '#endScr');
ok(await p.evaluate(() => document.getElementById('cupNext').offsetWidth > 0), 'knop voor de volgende race staat er'); await p.click('#cupNext');
ok(await wacht(() => window.__game.PISTE === 'flachau' && window.__game.state !== 'menu'), 'volgende race: andere piste, meteen aan de start');
await p.evaluate(() => window.__game.naarMenu('race')); ok(await p.evaluate(() => window.__game.state === 'menu'), 'terug naar het startscherm');
await p.click('#go'); await wacht(() => window.__game.state !== 'menu'); ok(await p.evaluate(() => !document.getElementById('progRv') && !/rivaal/i.test(document.body.innerText)), 'geen computerspeler met een naam in een gewone race'); await finish(); await past('uitslag race', '#endScr'); ok(!/rivaal|Yeti|Husky|Zigzag/i.test(await p.innerText('#endScr')), 'ook niet in de uitslag'); await p.click(await p.evaluate(() => (document.getElementById('again').offsetWidth ? '#again' : '#againR'))); ok(await wacht(() => window.__game.state !== 'end' && window.__game.state !== 'menu', null, 5000), 'OPNIEUW: meteen weer aan de start');
}
if (deel !== '1') {
await p.evaluate(() => window.__game.naarMenu('vrij')); await past('VRIJ', '#startScr'); ok(await wacht(() => window.__game.PISTE === 'vrij' && !window.__game.bouwt), 'vrij: de vrije berg staat klaar');
await p.click('#mL'); await past('spoor', '#spoorPop'); await p.click('#spoorOk'); await p.click('#go'); await finish(); await past('uitslag vrij', '#endScr'); await p.click('#menu');
await p.click('#mModi [data-m=feest]'); await past('FEEST', '#startScr'); await wacht(() => !window.__game.bouwt && window.__game.W.arena);
await p.click('#mModi [data-m=samen]'); await past('SAMEN', '#startScr'); ok(await p.evaluate(() => !window.__game.ONLINE), 'samen: niet vanzelf in een kamer');
await p.click('#shDaag'); await past('daag uit', '#daagPop'); await p.click('#daagOk'); await p.click('#shKamer'); await past('kamers', '#roomPop'); await p.click('#roomClose');
await p.click('#shPlak'); ok(await wacht(() => !document.getElementById('typ').classList.contains('hide')), 'plak een link: zelf plakken als de browser het klembord niet geeft'); await past('plakvenster', '#typ'); await p.click('#typX');
await p.click('#mModi [data-m=race]'); await p.evaluate(() => { document.querySelector('#mStrook [data-i="2"]').click(); }); ok(await wacht(() => window.__game.keuze.race === 'flachau'), 'een beeldje in de strook kiest die piste');
}
ok(await p.evaluate(() => window.zelfde === 1), 'de pagina is nooit herladen'); ok(!fouten.length, 'geen fouten op de pagina ' + fouten.join(' | '));
await b.close(); srv.close(); console.log(fout ? fout + ' FOUT' : 'alles ok'); process.exit(fout ? 1 : 0);
