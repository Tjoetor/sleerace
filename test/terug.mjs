// Kan je overal terug? (23 dec, Andy: "Af en toe zit ik op een scherm waar ik niet meer terug kan.") Tikt op elke knop van het startscherm (in elke
// manier van spelen), van elk venster dat daarna opengaat en van de eindschermen (race, beker, bowling). Voor alles wat opengaat kijkt hij:
// ligt het bovenaan (niet achter een ander scherm), heeft het een knop die terugbrengt, en brengt die knop je echt terug.
//   node build3d.mjs && node test/terug.mjs [breed hoog]      in stukken naast elkaar: MODI="race beker" EIND= , MODI="vrij feest samen" EIND= en MODI= (alleen de eindschermen; EIND=race of EIND="beker bowling" neemt er een paar)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), root = new URL('../docs', import.meta.url).pathname, [, , bw = 430, bh = 932] = process.argv;
const type = { html: 'text/html; charset=utf-8', webp: 'image/webp', png: 'image/png' };
const srv = createServer((q, s) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; if (p.includes('..') || !existsSync(root + p)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', type[p.split('.').pop()] || 'model/gltf-binary'); s.end(readFileSync(root + p)); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let fout = 0, n = 0; const ok = (v, wat) => { n++; if (!v || process.env.ALLES) console.log(v ? 'ok   ' : 'FOUT ', wat); if (!v) fout++; };
const c = await b.newContext({ viewport: { width: +bw, height: +bh }, hasTouch: true, isMobile: true, deviceScaleFactor: 0.4, locale: 'nl-BE' }), fouten = [];
await c.route(/workers\.dev|supabase/, (r) => (/sbord/.test(r.request().url()) ? r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify([['Lotte', 84100], ['Fien', 88900]].map(([naam, ms], i) => ({ naam, ms, dev: String(i).repeat(20) }))) }) : r.abort()));
await c.addInitScript(() => { for (const [k, v] of Object.entries({ 'sleerace.naam': 'Andy', 'sleerace.races': '9', 'sleerace.uitleg': '1', 'sleerace.gast': '1', 'sleerace.openingen': '2', 'sleerace.gereden': '{"boost":1,"flachau":1}', 'sleerace.pad': '{"v":1,"oud":1,"berg":{"boer":2,"tover":2,"ijs":2,"woestijn":2,"zwart":2,"kermis":2,"wereld":2,"dino":2,"ruimte":2},"zag":["uitleg","vandaag","beker","boer","vrij","tover","feest","ijs","week","woestijn","zwart","kermis","wereld","dino","ruimte"],"mis":{}}', 'sleerace.geveegd': '1' })) if (localStorage.getItem(k) == null) localStorage.setItem(k, v);
  const o = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => setTimeout(() => o(f), 60);
  setInterval(() => { const v = window.__game && window.__game.view; if (v && !v.stil) { v.stil = 1; v.render = () => {}; } }, 40);   // de 3D-wereld hoeft niet getekend te worden
  // de hulpjes in de pagina: welke lagen (schermen en vensters) zijn zichtbaar, welke ligt bovenaan, welke knoppen heeft een laag
  const zicht = (e) => { const s = getComputedStyle(e), q = e.getBoundingClientRect(); return e.closest('.hide') === null && s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0.05 && q.width > 1 && q.height > 1 ? q : null; };
  const naam = (e) => e.id || (e.className && String(e.className).split(' ')[0]) || e.tagName;
  window.lagen = () => [...document.querySelectorAll('body *')].filter((e) => { if (e.closest('#stage canvas, svg') || e.tagName === 'CANVAS') return false; const q = zicht(e); if (!q || q.width * q.height < innerWidth * innerHeight * 0.3) return false; const s = getComputedStyle(e); return (s.position === 'fixed' || s.position === 'absolute') && (e.matches('.screen, .pop, .ui') || +s.zIndex > 0); })
    .filter((e, _, a) => !a.some((o) => o !== e && o.contains(e))).map(naam);
  window.boven = () => { const tel = {}; for (const [x, y] of [[0.5, 0.5], [0.5, 0.3], [0.5, 0.7], [0.3, 0.5], [0.7, 0.5]]) { let e = document.elementFromPoint(innerWidth * x, innerHeight * y); const L = window.lagen(); while (e && !L.includes(naam(e))) e = e.parentElement; if (e) tel[naam(e)] = (tel[naam(e)] || 0) + 1; } return Object.entries(tel).sort((a, b) => b[1] - a[1]).map((q) => q[0])[0] || ''; };
  window.knoppen = (laag) => { const L = document.getElementById(laag) || document.querySelector('.' + laag); if (!L) return []; return [...L.querySelectorAll('button, [data-op], .shCard, [role=button]')].filter((e) => !e.disabled && zicht(e)).map((e, i) => { const q = e.getBoundingClientRect(); const x = q.left + q.width / 2, y = q.top + q.height / 2; return { k: e.id || `${laag}#${i}:${(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 18)}`, x, y, raak: x > 0 && y > 0 && x < innerWidth && y < innerHeight && (document.elementFromPoint(x, y) === e || e.contains(document.elementFromPoint(x, y))), terug: /^(sluit|terug|startscherm|menu|kamer|stoppen|close|back|home|ok$)/i.test(e.getAttribute('aria-label') || '') || e.classList.contains('sluit') || /(X|Ok|Close|Back|Terug|Stop)$/.test(e.id) || /^(✕|×|TERUG|OK|SLUIT|NU NIET|NOT NOW)/i.test(e.textContent.trim()) }; }); };
});
const p = await c.newPage(); p.on('pageerror', (e) => fouten.push(e.message));
await p.goto(`http://localhost:${srv.address().port}/?p=boost&account=nep&kw=1`); await p.waitForFunction(() => window.__game, null, { timeout: 40000 });
const wacht = (f, arg, t = 25000) => p.waitForFunction(f, arg, { timeout: t }).then(() => true, () => false);
await wacht(() => !window.__game.bouwt && window.__game.state === 'menu');
// knoppen die een race starten of iets blijvends doen (account wissen, afmelden), en knoppen die alleen iets kiezen: niet in de ronde
const NIET = /^(go|again|againR|nextP|nextR|cupNext|kGo|eersteGo|dagStart|psGo|psAgain|duelBtn|mVor|mVol|acUit|acWis|wisAcc|logout|uitlog|kamerUit|shKoop|radKnop|kiKnop|poKnop|resNaamGo|langSw)$|^(mModi|mStrook|langSw)#|#\d+:(NL|EN|English|Nederlands)/;
const toestand = () => p.evaluate(() => ({ st: window.__game.state, L: window.lagen(), top: window.boven() }));
const rust = () => p.waitForTimeout(450);
let basis = async () => {};
const gezien = new Set();
// knop met sleutel k in de bovenste laag aantikken (voor het terugspelen van een pad)
const tik = async (k) => { const t = await toestand(), q = (await p.evaluate((l) => window.knoppen(l), t.top)).find((x) => x.k === k); if (!q) return false; await p.mouse.click(q.x, q.y); await rust(); await wacht(() => !window.__game.bouwt); return true; };
const herstel = async (pad) => { await basis(); for (const k of pad) if (!(await tik(k))) return false; return true; };
const terugVan = async (laag) => (await p.evaluate((l) => window.knoppen(l), laag)).filter((q) => q.terug && q.raak).sort((a, b) => (/Sluit|Terug|Menu|Kamer/.test(b.k) || /(X|Ok|Close)$/.test(b.k) ? 1 : 0) - (/Sluit|Terug|Menu|Kamer/.test(a.k) || /(X|Ok|Close)$/.test(a.k) ? 1 : 0));
async function ronde(laag, pad, waar) {
  const lijst = (await p.evaluate((l) => window.knoppen(l), laag)).filter((k) => !NIET.test(k.k) && !k.terug);
  for (const kn of lijst) {
    const sleutel = waar.split(' > ')[0] + ' ' + laag + ' ' + kn.k; if (gezien.has(sleutel)) continue; gezien.add(sleutel);
    let nu = await toestand(); if (nu.top !== laag) { await herstel(pad); nu = await toestand(); if (nu.top !== laag) { ok(false, `${waar}: kom niet terug op ${laag} (bovenaan: ${nu.top})`); return; } }
    const k = (await p.evaluate((l) => window.knoppen(l), laag)).find((q) => q.k === kn.k); if (!k) continue;
    if (!k.raak) continue;   // half uit een schuivende lijst: telt niet
    await p.mouse.click(k.x, k.y); await rust(); await wacht(() => !window.__game.bouwt);
    const na = await toestand();
    if (na.st !== nu.st && !['menu', 'end'].includes(na.st)) { await herstel(pad); continue; }   // start een rit: de pauze wordt apart getest
    const nieuw = na.L.filter((x) => !nu.L.includes(x) && x !== 'DIV');
    if (!nieuw.length) continue;
    const v = nieuw.includes(na.top) ? na.top : nieuw[0];
    ok(na.top === v, `${waar} > ${kn.k}: ${v} gaat open ${na.top === v ? 'bovenaan' : 'ACHTER ' + na.top}`);
    if (na.top !== v) { await herstel(pad); continue; }
    const terug = await terugVan(v);
    ok(terug.length > 0, `${waar} > ${kn.k}: ${v} heeft een knop terug ${terug.map((q) => q.k).join(',')}`);
    if (!terug.length) { await herstel(pad); continue; }
    await p.mouse.click(terug[0].x, terug[0].y); await rust(); await wacht(() => !window.__game.bouwt); const z = await toestand();
    ok(z.top !== v && [laag, 'startScr', 'endScr'].includes(z.top), `${waar} > ${kn.k}: ${terug[0].k} sluit ${v} (nu bovenaan: ${z.top}, was ${laag})`);
    if (pad.length < 2 && !gezien.has('laag ' + v)) { gezien.add('laag ' + v); if (await herstel([...pad, kn.k])) await ronde(v, [...pad, kn.k], `${waar} > ${kn.k}`); }
  }
}
// terug naar een beginpunt: alles dicht via de eigen sluitknoppen, dan het startscherm in die manier van spelen
const naarStart = async (modus) => { for (let i = 0; i < 5; i++) { const t = await toestand(); if (t.st === 'menu' && t.top === 'startScr') break; const kn = (await terugVan(t.top))[0]; if (kn) { await p.mouse.click(kn.x, kn.y); await rust(); } else break; }
  await p.evaluate((m) => { const g = window.__game; if (g.state !== 'menu' || g.modus !== m) g.naarMenu(m); if (m === 'race') { g.keuze.race = 'boost'; g.menu.teken(1); } if (m === 'beker') { g.keuze.beker = 'sneeuw'; g.menu.teken(1); } }, modus); await wacht(() => !window.__game.bouwt); await rust(); };
for (const modus of (process.env.MODI ?? 'race beker vrij feest samen').split(' ').filter(Boolean)) {
  basis = () => naarStart(modus); await naarStart(modus);
  await ronde('startScr', [], modus.toUpperCase());
}
// de eindschermen: een race, een race in de beker, en bowling (Andy's foto)
const finish = async () => { await wacht(() => window.__game.state !== 'menu' && !window.__game.bouwt); await p.evaluate(() => { const g = window.__game; g.setAuto(true, true); for (let i = 0; i < 160; i++) g.tick(1 / 30); if (g.W.arena) { for (let i = 0; i < 400 && g.state !== 'end'; i++) g.tick(0.5); } else { g.player.s = g.W.sFinish - 5; g.player.path = 0; g.player.d = 0; g.player.h = 0; } for (let i = 0; i < 900 && document.getElementById('endScr').classList.contains('hide'); i++) g.tick(1 / 30); }); await p.waitForTimeout(1500); };
const eind = async (modus, voor) => { await eind0(modus, voor); await p.evaluate((g) => { if (g) { const d = new Date(); localStorage.setItem('sleerace.rad', JSON.stringify({ d: d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(), r: 2, b: 2, t: 2, g: 0, v: 1 })); } const e = document.getElementById('eDag'); if (e.classList.contains('hide')) { e.classList.remove('hide'); e.innerHTML = '<b>KLAAR!</b>'; } }, modus === 'feest' || modus === 'beker'); };   // beker en bowling: het rad al gedraaid, dan opent Vandaag   // ook de knop OPDRACHT KLAAR (Andy's foto), ook als er vandaag niets klaar is
const eind0 = async (modus, voor) => { await naarStart(modus); await voor(); if (!(await wacht(() => !window.__game.bouwt && !document.getElementById('go').disabled))) console.log('START staat uit:', JSON.stringify(await p.evaluate(() => ({ p: window.__game.PISTE, m: window.__game.modus, k: window.__game.keuze, t: document.getElementById('mKop').innerText.slice(0, 80) })))); await p.click('#go'); await finish(); };
const EIND = (process.env.EIND ?? 'race beker bowling').split(' ').filter(Boolean);
for (const [naam, modus, voor] of [['UITSLAG RACE', 'race', async () => {}], ['UITSLAG BEKER', 'beker', async () => {}], ['UITSLAG BOWLING', 'feest', async () => { await p.evaluate(() => { window.__game.keuze.feest = 'bowling'; window.__game.menu.teken(1); }); await wacht(() => window.__game.PISTE === 'bowling' && !window.__game.bouwt); }]].filter((q) => EIND.includes(q[0].slice(8).toLowerCase()))) {
  basis = () => eind(modus, voor); await basis();
  const t = await toestand(); ok(t.top === 'endScr', `${naam}: het eindscherm ligt bovenaan (${t.top})`); if (t.top !== 'endScr') continue;
  for (const k of (await p.evaluate(() => window.knoppen('endScr'))).filter((q) => /^(menu|uitBack)$/.test(q.k))) ok(k.raak, `${naam}: huisknop is te raken`);
  await ronde('endScr', [], naam);
  await basis(); const h = (await p.evaluate(() => window.knoppen('endScr'))).find((q) => q.k === 'menu'); await p.mouse.click(h.x, h.y); await rust(); await wacht(() => !window.__game.bouwt);
  const z = await toestand(); ok(z.st === 'menu' && z.top === 'startScr', `${naam}: de huisknop brengt je naar het startscherm (${z.st}, ${z.top})`);
}
// tijdens de race: pauze, en vanuit de pauze naar het startscherm
if (EIND.includes('race')) { await naarStart('race'); await p.evaluate(() => window.__game.setAuto(false, false)); await p.click('#go'); await wacht(() => !document.getElementById('pauseBtn').classList.contains('hide')); await wacht(() => window.__game.state === 'race' || window.__game.state === 'count');
const pz = await p.evaluate(() => { const e = document.getElementById('pauseBtn') || document.querySelector('[aria-label=Pauze], #pauze, .pauze'); if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, id: e.id }; });
ok(!!pz, 'in de race staat een pauzeknop'); if (pz) { await p.mouse.click(pz.x, pz.y); await rust(); const tp = await toestand(); ok(tp.top === 'pausePop', `pauze gaat open ${JSON.stringify(tp)} ${pz.id}`); if (tp.top !== 'pausePop') pz.x = null; if (pz.x != null) { await p.click('#psStop'); await rust(); } await wacht(() => !window.__game.bouwt); const z = await toestand(); ok(z.st === 'menu' && z.top === 'startScr', `stoppen in de pauze brengt je naar het startscherm (${z.st}, ${z.top})`); } }
// een lange speelbeurt: na veertig keer een venster openen ligt een regel (#mMeld) nog altijd boven het venster
if (EIND.includes('race')) { const z = await p.evaluate(async () => { const e = document.getElementById('daagPop'); for (let i = 0; i < 40; i++) { e.classList.remove('hide'); await new Promise((r) => setTimeout(r, 5)); e.classList.add('hide'); await new Promise((r) => setTimeout(r, 5)); } return [+getComputedStyle(e).zIndex, +getComputedStyle(document.getElementById('mMeld')).zIndex]; }); ok(z[0] < z[1], `na veertig vensters ligt een melding nog bovenaan (${z.join(' < ')})`); }
console.log(`${n} controles`); if (fouten.length) console.log('fouten op de pagina:', [...new Set(fouten)].join(' | '));
await b.close(); srv.close(); console.log(fout ? fout + ' FOUT' : 'alles ok'); process.exit(fout ? 1 : 0);
