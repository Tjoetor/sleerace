// De tijdladder en je plaats in de wereld met de echte server-code op dit toestel (23 dec).
//   Andy rijdt een tijd (bijnaam op de server, medailles, munten), Lars is sneller, Andy ziet dat bij het terugkomen en pakt zijn plaats terug.
//   En: vrienden zie je onder hun eigen naam, de baas rijdt mee als je hem aantikt, en zonder internet blijft de ladder staan.
//   node build3d.mjs && node test/wereld.mjs [1|2]      (deel 1: Andy en Lars, ±80 s; deel 2: de baas en geen internet, ±20 s; sleddor-dev staat naast deze map; anders WORKER=<map>; ROOT=<map> voor een kopie; FOTO=<map> voor beelden)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { rit } from '../src/samen.js';
const { chromium } = createRequire(import.meta.url)('playwright'), root = process.env.ROOT ? process.env.ROOT + '/' : new URL('../docs', import.meta.url).pathname, worker = process.env.WORKER || new URL('../../sleddor-dev', import.meta.url).pathname;
const type = { html: 'text/html; charset=utf-8', webp: 'image/webp', png: 'image/png', json: 'application/json' }, WP = 8900 + (process.pid % 90);
const srv = createServer((q, s) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; if (p.includes('..') || !existsSync(root + p)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', type[p.split('.').pop()] || 'model/gltf-binary'); s.end(readFileSync(root + p)); }).listen(0);
const api = spawn(process.execPath, [worker + '/tests/local.mjs', String(WP)], { stdio: ['ignore', 'pipe', 'ignore'] }); await new Promise((ok) => api.stdout.once('data', ok)); process.on('exit', () => api.kill());
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let fout = 0; const ok = (v, wat) => { console.log(v ? 'ok   ' : 'FOUT ', wat); if (!v) fout++; }, fouten = [], FOTO = process.env.FOTO, P = 'boost';
const bord = `http://localhost:${WP}/api/sbord/`, basis = `http://localhost:${srv.address().port}/`, rijen = async (k) => (await fetch(bord + P + '?k=' + encodeURIComponent(k) + '&ik=' + 'a'.repeat(20))).json();
const pub = async (d) => { const id = 's000001' + d.slice(0, 12); await fetch(bord + id, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dev: d, naam: 'X', ...rit(5) }) }); return (await (await fetch(bord + id + '?k=samen.210')).json())[0].dev; };   // van een ander geeft de server enkel een schuilnaam, altijd dezelfde
async function toestel(wie, ls) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: FOTO ? 1 : 0.4, locale: 'nl-BE' });
  await c.route(/workers\.dev|supabase/, (r) => r.abort()); await c.routeWebSocket(/supabase|workers/, () => {});
  await c.addInitScript((l) => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false }); localStorage.setItem('sleerace.feestdag', '{"alle":1}'); if (!localStorage.getItem('gezet')) { for (const k in l) localStorage.setItem(k, l[k]); localStorage.setItem('gezet', '1'); }
    const D = new Date(); localStorage.setItem('sleerace.rad', JSON.stringify({ d: D.getFullYear() * 1e4 + (D.getMonth() + 1) * 100 + D.getDate(), r: 1, b: 1, t: 1, g: 0, v: 0 })); const o = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => setTimeout(() => o(f), window.rust ? 2500 : 60);
  }, { 'sleerace.pad': '{"v":1,"oud":1,"berg":{"boer":2,"tover":2,"ijs":2,"woestijn":2,"zwart":2,"kermis":2,"wereld":2,"dino":2,"ruimte":2},"zag":["uitleg","vandaag","beker","boer","vrij","tover","feest","ijs","week","woestijn","zwart","kermis","wereld","dino","ruimte"],"mis":{}}', 'sleerace.uitleg': '1', 'sleerace.coach': '{"n":5}', 'sleerace.openingen': '2', 'sleerace.geveegd': '1', 'sleerace.gereden': '{"boost":1}', 'sleerace.look': '{"jas":"#2f7de1","muts":"#ffc928"}', 'sleerace.naam': wie, ...ls });
  const p = await c.newPage(); p.on('pageerror', (e) => fouten.push(wie + ': ' + e.message + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.basis = basis + `?p=${P}&kw=0&account=nep&rankapi=${encodeURIComponent(bord)}`; await p.goto(p.basis); await klaar(p); return p;
}
const klaar = (p) => p.waitForFunction(() => window.__game && !document.getElementById('splash'), null, { timeout: 45000 }), wacht = (p, f, arg, t = 12000) => p.waitForFunction(f, arg, { timeout: t }).then(() => true, () => false);
const foto = async (p, n) => { if (FOTO) { await p.waitForTimeout(500); await p.screenshot({ path: `${FOTO}/wereld-${n}.png` }); } }, lees = (p, k) => p.evaluate((k) => JSON.parse(localStorage.getItem('sleerace.' + k)), k), tik = (p, q) => p.evaluate((q) => document.querySelector(q).click(), q), txt = (p, q) => p.evaluate((q) => { const e = document.querySelector(q); return e && !e.closest('.hide') ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }, q);
const rust = (p, aan) => p.evaluate((v) => { window.rust = v; }, aan);   // het toestel dat even niets doet, tekent bijna niet: zo gaat het andere sneller
// de automaat rijdt, maar de rit telt als een eigen rit; snel = hoeveel sneller dan gewoon
const race = async (p, snel = 1) => { await wacht(p, () => (__game.state === 'count' || __game.state === 'race') && !__game.bouwt, null, 25000); return p.evaluate((snel) => { const g = __game, r = g.player; g.pauze(true); g.setAuto(true, true); r.spdMul = snel; let k = 0; while (!r.finished && k++ < 20000) { if (r.prog > g.W.sFinish - 12) g.setAuto(false, false); g.tick(1 / 60); } for (let i = 0; i < 160 && document.getElementById('endScr').classList.contains('hide'); i++) g.tick(1 / 30); g.pauze(false); return +r.time.toFixed(2); }, snel); };

const deel = process.argv[2]; if (deel !== '2') {
// ---- Andy rijdt als eerste
const A = 'a'.repeat(20), L = 'b'.repeat(20), a = await toestel('Andy', { 'sleerace.dev': A, 'sleerace.wie': JSON.stringify({ [await pub(L)]: 'Lars' }) });
await a.click('#go'); const tA = await race(a, 0.94), k = await a.evaluate(() => __game.spook.key); ok(await wacht(a, () => !document.getElementById('eWereld').classList.contains('hide')), 'na de race staat je plaats in de wereld er (' + await txt(a, '#eWereld') + ')');
let R = await rijen(k); ok(R.length === 1 && R[0].dev === A && R[0].naam === await a.evaluate(() => localStorage['sleerace.bijnaam']) && R[0].naam !== 'Andy', 'op de server staat een bijnaam, niet de naam van het kind: ' + JSON.stringify(R.map((r) => [r.naam, r.ms]))); ok(R[0].ms === Math.round(tA * 1000), 'met de juiste tijd');
const mA = (await lees(a, 'medailles') || {})[P] | 0, T = await a.evaluate((p) => __game.ladder.tijden(p), P); ok(mA === T.filter((x) => Math.round(tA * 10) <= Math.round(x * 10)).length && mA > 0, `${tA} s geeft trede ${mA} van ${T}`); const ster = await a.evaluate(() => [...document.querySelectorAll('#resDoel > span')].map((e) => +e.classList.contains('on'))); ok(ster.length === 3 && ster[2] === +(mA >= 3), 'ster 3 is de gouden tijd: ' + ster); await foto(a, '1-einde');
ok(await wacht(a, () => /EERSTE/.test(document.getElementById('eWereld').textContent)) && await txt(a, '#eWereld b') === '1', 'Andy staat bovenaan een leeg bord');

// ---- Lars is sneller
await rust(a, true); const l = await toestel('Lars', { 'sleerace.dev': L }); await l.click('#go'); const tL = await race(l, 1.13); ok(tL < tA, `Lars rijdt sneller (${tL} tegen ${tA})`); ok(await wacht(l, () => /SNELSTE/.test(document.getElementById('eWereld').textContent)), 'Lars: ' + await txt(l, '#eWereld')); ok(((await lees(l, 'prijzen')) || { won: {} }).won.record, 'en hij krijgt de prijs Wereldrecord'); await foto(l, '2-record');

// ---- Andy komt terug: het nieuws staat er één keer groot
await rust(l, true); await a.evaluate(() => { const o = JSON.parse(localStorage['sleerace.wereld']); o.t = 0; for (const p in o.p) o.p[p].at = 0; localStorage.setItem('sleerace.wereld', JSON.stringify(o)); }); await a.goto(a.basis); await klaar(a);
ok(await wacht(a, () => !document.getElementById('nieuwsPop').classList.contains('hide')), 'Andy opent het spel: ' + await txt(a, '#nieuwsPop h3')); const kaart = await txt(a, '#nwKaart'); ok(/Lars/.test(kaart) && /1\s*2/.test(kaart), 'een vriend staat er met zijn eigen naam, van 1 naar 2: ' + kaart); await foto(a, '3-nieuws');
await tik(a, '#nwX'); await a.waitForTimeout(1700); ok(await a.evaluate(() => document.getElementById('nieuwsPop').classList.contains('hide')), 'weggetikt: het komt niet terug'); ok(/LARS/.test(await txt(a, '.mPak')) && await txt(a, '#mL em') === '1' && await txt(a, '.mWer') === '2', `op het startscherm: "${await txt(a, '.mPak')}", plaats ${await txt(a, '.mWer')}, bolletje ${await txt(a, '#mL em')}`); await foto(a, '4-start');
await tik(a, '#mL'); ok(await txt(a, '#rankTitle') === 'MIJN PLAATSEN' && /Lars/.test(await txt(a, '.wP.weg')), 'de ranking opent op het blad met wat er veranderde: ' + await txt(a, '.wP.weg'));
await tik(a, '[data-t=piste]'); ok(await wacht(a, () => document.querySelectorAll('#rankList .rk').length === 4), 'deze piste: twee spelers, de gouden tijd en de baas door elkaar'); ok(await a.evaluate(() => { const s = [...document.querySelectorAll('#rankList em')].map((e) => { const [m, x] = e.textContent.split(':'); return m * 60 + +x; }); return s.every((x, i) => !i || x >= s[i - 1]); }), 'gesorteerd op tijd'); ok(await txt(a, '#rankList .vr b') === 'Lars', 'Lars staat er onder zijn eigen naam');
const oudeNaam = await txt(a, '#rankList .me b'); await tik(a, '.dob'); const nieuweNaam = await txt(a, '#rankList .me b'); ok(oudeNaam && nieuweNaam && oudeNaam !== nieuweNaam && nieuweNaam.length <= 16, `dobbelsteen: ${oudeNaam} wordt ${nieuweNaam}`); await foto(a, '5-ranking');

// ---- terugpakken
await tik(a, '[data-t=plaatsen]'); await tik(a, '.wP.weg'); ok(await wacht(a, () => __game.state === 'count' || __game.state === 'race', null, 20000), 'PAK TERUG start meteen de race'); ok(await a.evaluate(() => __game.R.ghost.name) === 'Lars', 'met Lars als spookslee');
const tA2 = await race(a, 1.3); ok(tA2 < tL, `Andy is weer sneller (${tA2})`); ok(await wacht(a, () => /SNELSTE/.test(document.getElementById('eWereld').textContent)), 'Andy: ' + await txt(a, '#eWereld')); ok(/LARS VERSLAGEN/.test(await txt(a, '#resRec')), 'op het scherm: ' + await txt(a, '#resRec')); ok(((await lees(a, 'prijzen')) || { won: {} }).won.terug && !(await lees(a, 'wereld')).nieuws.length, 'prijs Teruggepakt, en het nieuws is weg'); await foto(a, '6-terug');
await tik(a, '#again'); await wacht(a, () => __game.state === 'count' || __game.state === 'race'); ok(await a.evaluate(() => __game.R.ghost.name) !== 'Lars', 'opnieuw: nu rijd je tegen je eigen beste rit'); R = await rijen(k); ok(R.length === 2 && R[0].dev === A && R[0].naam === nieuweNaam, 'op het bord: ' + R.map((r) => r.naam + ' ' + r.ms).join(', '));

await a.close(); await l.close();
}
if (deel !== '1') {
// ---- de baas aantikken, en zonder internet
const l = await toestel('Lars', { 'sleerace.records2': '{"boost":96.3}' }); await tik(l, '#mL'); await tik(l, '[data-t=piste]'); await wacht(l, () => document.querySelector('[data-baas]')); await tik(l, '[data-baas]'); ok(await wacht(l, () => __game.state === 'count' || __game.state === 'race', null, 20000) && await l.evaluate(() => __game.R.ghost.name === 'De Skileraar' && __game.R.ghost.gear.vorm === 'skislee'), 'tik op de baas: hij rijdt mee op zijn eigen slee');
await l.evaluate(() => { document.getElementById('pauseBtn').click(); document.getElementById('psStop').click(); }); await l.context().route(/api\/sbord/, (r) => r.abort()); await tik(l, '#mL'); await tik(l, '[data-t=piste]'); await wacht(l, () => /Geen verbinding/.test(document.getElementById('rankList').textContent)); ok(await l.evaluate(() => document.querySelectorAll('#rankList .rk').length) === 3, 'zonder internet: de baas, de gouden tijd en je eigen tijd blijven staan (' + await txt(l, '#rankList') + ')');
}
ok(!fouten.length, 'geen fouten' + (fouten.length ? ': ' + fouten.slice(0, 3).join(' | ') : '')); console.log(fout ? `${fout} FOUTEN` : 'alles ok'); await b.close(); srv.close(); process.exit(fout ? 1 : 0);
