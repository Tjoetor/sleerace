// Het samen-doel met de echte server-code op dit toestel (23 dec): een ploeg maken, samen de kist vullen, en ieder opent ze zelf.
//   Andy maakt een ploeg en stuurt de link, rijdt een race en raapt op. Lars opent de link, helpt mee, en de eerste kist kan open. Andy ziet dat vanzelf.
//   En: wie nieuw is, rijdt eerst en komt er na zijn naam bij; een kist die op het einde van de week vol raakte, gaat de week erna nog open.
//   node build3d.mjs && node test/samen-kist.mjs      (sleddor-dev staat naast deze map, met `node build.mjs` gedraaid; anders WORKER=<map>; FOTO=<map> voor beelden)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), root = process.env.ROOT ? process.env.ROOT + '/' : new URL('../docs', import.meta.url).pathname, worker = process.env.WORKER || new URL('../../sleddor-dev', import.meta.url).pathname;
const type = { html: 'text/html; charset=utf-8', webp: 'image/webp', png: 'image/png' }, WP = 8600 + (process.pid % 90);
const srv = createServer((q, s) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; if (p.includes('..') || !existsSync(root + p)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', type[p.split('.').pop()] || 'model/gltf-binary'); s.end(readFileSync(root + p)); }).listen(0);
const api = spawn(process.execPath, [worker + '/tests/local.mjs', String(WP)], { stdio: ['ignore', 'pipe', 'ignore'] }); await new Promise((ok) => api.stdout.once('data', ok)); process.on('exit', () => api.kill());
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let fout = 0; const ok = (v, wat) => { console.log(v ? 'ok   ' : 'FOUT ', wat); if (!v) fout++; }, fouten = [], FOTO = process.env.FOTO;
const bord = `http://localhost:${WP}/api/sbord/`, basis = `http://localhost:${srv.address().port}/`, extra = `rankapi=${encodeURIComponent(bord)}&kw=0&account=nep`;
async function toestel(wie, q, ls, dagen = 0) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: FOTO ? 1 : 0.4, locale: 'nl-BE' });
  await c.route(/workers\.dev|supabase/, (r) => r.abort()); await c.routeWebSocket(/supabase|workers/, () => {});
  await c.addInitScript(([l, dagen]) => {
    if (dagen) { const D = Date, o = dagen * 864e5; window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + o); } static now() { return D.now() + o; } }; }
    Object.defineProperty(navigator, 'webdriver', { get: () => false }); localStorage.setItem('sleerace.feestdag', '{"alle":1}'); for (const k in l) if (localStorage.getItem(k) == null && !localStorage.getItem('gezet')) localStorage.setItem(k, l[k]); localStorage.setItem('gezet', '1');
    { const D = new Date(); localStorage.setItem('sleerace.rad', JSON.stringify({ d: D.getFullYear() * 1e4 + (D.getMonth() + 1) * 100 + D.getDate(), r: 1, b: 1, t: 1, g: 0, v: 0 })); }
    window.gedeeld = []; navigator.share = async (d) => { window.gedeeld.push(d.text); }; const o = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => setTimeout(() => o(f), window.rust ? 1500 : 90);
  }, [ls, dagen]);
  const p = await c.newPage(); p.on('pageerror', (e) => fouten.push(wie + ': ' + e.message + (e.stack || '').split('\n').slice(1, 3).join(' '))); await p.goto(basis + '?' + extra + '&' + q);
  await p.waitForFunction(() => window.__game && !document.getElementById('splash'), null, { timeout: 45000 }); return p;
}
const wacht = (p, f, arg, t = 12000) => p.waitForFunction(f, arg, { timeout: t }).then(() => true, () => false), foto = async (p, n) => { if (FOTO) { await p.waitForTimeout(400); await p.screenshot({ path: `${FOTO}/kist-${n}.png` }); } };
const rust = (p, aan) => p.evaluate((v) => { window.rust = v; }, aan), terug = (p) => p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
// de automaat rijdt, en stuurt in de laatste meters naar wat er ligt
const race = async (p) => { await wacht(p, () => __game.state !== 'menu' && !__game.bouwt, null, 25000); await p.evaluate(() => { const g = __game; g.setAuto(true, true); let k = 0; const r = g.player; while (g.state !== 'finish' && !r.finished && k++ < 20000) { g.tick(1 / 60); const m = (g.W.munten || []).find((x) => x.path === r.path && x.s > r.s && x.s - r.s < 40); if (m && !r.rail) r.d += Math.max(-0.3, Math.min(0.3, m.d - r.d)); if (r.path === 0 && r.s > g.W.sFinish - 30) g.setAuto(false); } for (let i = 0; i < 100; i++) g.tick(1 / 30); }); return wacht(p, () => { __game.tick(1 / 30); return !document.getElementById('endScr').classList.contains('hide'); }, null, 20000); };
const kaart = (p) => p.evaluate(() => [...document.querySelectorAll('#shKist .kk')].map((e) => [e.className.replace('kk', '').trim(), e.querySelector('header b').textContent, (e.querySelector('.kkT') || {}).textContent, ...[...e.querySelectorAll('.kkL span')].map((x) => x.textContent)].join('|')).join(' ; ')), munten = (p) => p.evaluate(() => (JSON.parse(localStorage['sleerace.winkel.gast'] || '{}').p | 0));
const tik = (p, q) => p.evaluate((q) => document.querySelector(q).click(), q);   // een knop die wipt, staat voor Playwright nooit stil
const open = async (p, wie, n, foto2, knop = '#shKist .klaar [data-open]') => { const m = await munten(p); await tik(p, knop); ok(await wacht(p, () => __game.kist.aan, null, 3000), wie + ': het scherm met de kist gaat open'); ok(await munten(p) === m + n, `${wie}: meteen ${n} munten geboekt`); await p.evaluate(() => { const o = __game.kist.beeld; for (let i = 0; i < 200 && __game.kist.fase !== 'klaar'; i++) o(0.1); }); ok(await p.innerText('#kiKnop') === 'OPEN!', wie + ': iedereen gooide zijn deel erin, de knop zegt OPEN!'); if (foto2) await foto(p, foto2);
  await tik(p, '#kiKnop'); await p.evaluate(() => { const o = __game.kist.beeld; for (let i = 0; i < 400 && !['pak', 'slee'].includes(__game.kist.fase); i++) o(0.1); }); ok(await p.innerText('#kiUit b') === String(n), `${wie}: ${n} op het scherm`); const kn = await p.innerText('#kiKnop'); await tik(p, '#kiKnop'); await p.evaluate(() => { const o = __game.kist.beeld; for (let i = 0; i < 400 && __game.kist.aan; i++) o(0.1); }); ok(await p.evaluate(() => !__game.kist.aan && document.getElementById('kistScr').classList.contains('hide')), wie + ': daarna terug in het spel'); return kn; };
const oud = { 'sleerace.pad': '{"v":1,"oud":1,"berg":{"boer":2,"tover":2,"ijs":2,"woestijn":2,"zwart":2,"kermis":2,"wereld":2,"dino":2,"ruimte":2},"zag":["uitleg","vandaag","beker","boer","vrij","tover","feest","ijs","week","woestijn","zwart","kermis","wereld","dino","ruimte"],"mis":{}}', 'sleerace.uitleg': '1', 'sleerace.coach': '{"n":5}', 'sleerace.openingen': '2', 'sleerace.gereden': '{"boost":1}', 'sleerace.look': '{"jas":"#2f7de1","muts":"#ffc928"}' };

// ---- Andy maakt een ploeg
const a = await toestel('Andy', 'p=boost', { ...oud, 'sleerace.naam': 'Andy', 'sleerace.kamers': '[]' });
await a.click('#mModi [data-m=samen]'); ok(/^leeg\|VUL SAMEN DE KIST\|0/.test(await kaart(a)), 'zonder ploeg: één kaart die uitnodigt (' + await kaart(a) + ')');
await a.click('[data-maak]'); await a.fill('#typIn', 'De Sneeuwberen'); await a.click('#typOk'); ok(await wacht(a, () => window.gedeeld.length === 1), 'ploeg gemaakt, de link wordt meteen gedeeld');
const tekst = await a.evaluate(() => window.gedeeld[0]), link = /\?(ploeg=([A-Z0-9]{12})&n=De%20Sneeuwberen)/.exec(tekst) || []; ok(link[2], 'de link: ' + tekst); ok(/^\|De Sneeuwberen\|0/.test(await kaart(a)), 'de kaart van de ploeg: ' + await kaart(a)); await foto(a, '1-ploeg');
// ---- een race: wat hij opraapt, gaat in de kist
await a.click('#mModi [data-m=race]'); await a.click('#go'); ok(await race(a), 'Andy reed een race uit'); const nA = await a.evaluate(() => { const o = JSON.parse(localStorage['sleerace.samen'] || '{}'); return Object.values(o)[0] | 0; }); ok(nA > 0, `onderweg ${nA} opgeraapt`);
ok(await a.evaluate(() => document.getElementById('eKist').classList.contains('hide')), 'eindscherm: geen kist (Andy 23 dec: kisten alleen bij SAMEN)'); await foto(a, '2-einde');
await a.click('#menu'); await a.click('#mModi [data-m=samen]'); ok(await wacht(a, (n) => document.getElementById('startScr').classList.contains('hub') && document.querySelector('#shKist .kk header b') && document.getElementById('shKist').textContent.includes(String(n)), nA), 'bij SAMEN: de kist kreeg er ' + nA + ' bij'); ok(await kaart(a) === `|De Sneeuwberen|${nA}|JIJ${nA}` || (await kaart(a)).startsWith(`|De Sneeuwberen|${nA}`), 'kaart: ' + await kaart(a)); await rust(a, 1);

// ---- Lars komt erbij via de link
const l = await toestel('Lars', link[1], { ...oud, 'sleerace.naam': 'Lars', 'sleerace.kamers': '[]', 'sleerace.samen': JSON.stringify({ [await a.evaluate(() => Object.keys(JSON.parse(localStorage['sleerace.samen']))[0])]: 27 }) });
ok(await wacht(l, () => document.getElementById('startScr').classList.contains('hub') && document.querySelector('#shKist .kk:not(.leeg)')), 'Lars: de link opent op SAMEN'); ok(!/ploeg=/.test(l.url()), 'de link is weg uit het adres');
ok(await wacht(l, (n) => __game.samen.stand(JSON.parse(localStorage['sleerace.kamers'])[0].code).leden.map((x) => x.naam + x.n).join() === 'Lars27,Andy' + n, nA), 'Lars ziet Andy al staan: ' + await kaart(l)); ok(await l.isVisible('#shKist .klaar [data-open]'), 'samen over de dertig: de kist kan open'); await foto(l, '3-lars-klaar'); ok(await l.innerText('#mModi [data-m=samen] em') === '1', 'een 1 op de knop SAMEN');
ok(await open(l, 'Lars', 75, '4-openen') === 'PAK!', 'geen slee uit de eerste kist'); ok(!(await l.isVisible('#shKist .klaar')) && await l.evaluate(() => document.querySelectorAll('#shKist .kkK.los').length === 1), 'de kist staat nu open op de kaart, en je kan ze maar één keer openen'); await l.evaluate(() => __game.samen.kijk(true)); ok(!(await l.isVisible('#shKist .klaar')), 'ook niet na opnieuw kijken'); await rust(l, 1);

// ---- Andy ziet het vanzelf
await rust(a, 0); await a.waitForTimeout(1600); await a.evaluate(() => { __game.naarMenu('race'); }); await a.waitForTimeout(16000 - 1600); await terug(a); ok(await wacht(a, () => (document.querySelector('#mModi [data-m=samen] em') || {}).textContent === '1'), 'Andy: een 1 op SAMEN zonder dat hij iets deed'); await a.click('#mModi [data-m=samen]'); ok(await wacht(a, () => document.querySelector('#shKist .klaar')), 'zijn kist staat klaar: ' + await kaart(a));
await open(a, 'Andy', 75);

// ---- de derde kist: de slee. En plakken: de link nog een keer
const w = await a.evaluate(() => Object.keys(JSON.parse(localStorage['sleerace.samen']))[0]); await a.evaluate((w) => { localStorage.setItem('sleerace.samen', JSON.stringify({ [w]: 200 })); return __game.samen.kijk(true); }, w); ok(await a.isVisible('#shKist .klaar'), 'veel later: de volle balk');
await a.click('#mModi [data-m=race]'); await a.click('#go'); await race(a); ok(await a.evaluate(() => document.getElementById('eKist').classList.contains('hide')), 'na een race: geen kist op het eindscherm'); await a.click('#menu'); await a.click('#mModi [data-m=samen]'); ok(await wacht(a, () => document.querySelector('#shKist .klaar')), 'bij SAMEN staat de kist klaar'); await foto(a, '5-einde');
ok(await open(a, 'Andy', 450, '5-slee') === 'RIJ ERMEE!', 'twee kisten in één keer, met de schatkist-slee'); ok(await a.evaluate(() => { const s = JSON.parse(localStorage['sleerace.winkel.gast']); return s.k.includes('schat') && s.a.vorm === 'schat'; }), 'hij zit erop'); await foto(a, '6-na');
await a.evaluate((u) => { document.getElementById('typ').classList.add('hide'); Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { read: async () => [{ types: ['text/plain'], getType: async () => new Blob([u]) }] } }); }, tekst); await a.click('#shPlak'); ok(await wacht(a, () => /Je zit al bij De Sneeuwberen/i.test(document.getElementById('stage').textContent)), 'de link plakken: je zit er al bij'); ok(await a.evaluate(() => JSON.parse(localStorage['sleerace.kamers']).length === 1), 'en geen dubbele ploeg');

// ---- een week later: Lars deed op de laatste dag nog mee, zijn tweede en derde kist mogen nog open
const lsL = await l.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => k !== 'gezet').map((k) => [k, localStorage[k]]))); await l.context().close(); await rust(a, 1);
const l2 = await toestel('Lars later', 'p=boost', lsL, 9); await l2.click('#mModi [data-m=samen]'); ok(await wacht(l2, () => /VORIGE WEEK/.test(document.getElementById('shKist').textContent) && document.querySelector('#shKist .klaar')), 'negen dagen later: de kist van vorige week kan nog open (' + await kaart(l2) + ')'); await foto(l2, '7-later'); await open(l2, 'Lars', 450);
ok(await wacht(l2, () => !/VORIGE WEEK/.test(document.getElementById('shKist').textContent)), 'daarna is de vorige week weg: ' + await kaart(l2)); await l2.context().close();

// ---- iemand die het spel nog niet kent: eerst rijden, dan een naam, dan de ploeg
const n = await toestel('nieuw', link[1], {}); ok(await wacht(n, () => !document.getElementById('eerst').classList.contains('hide')), 'nieuw: meteen de grote startknop'); ok(await n.evaluate(() => !!localStorage['sleerace.ploegin']), 'de uitnodiging blijft bewaard');
await n.evaluate(() => { document.getElementById('eersteGo').click(); }); await race(n); ok(await n.isVisible('#resNaamIn'), 'na de race vragen we de naam'); await n.fill('#resNaamIn', 'Emma'); await n.click('#resNaamGo'); ok(await wacht(n, () => document.getElementById('startScr').classList.contains('hub') && /De Sneeuwberen/i.test(document.getElementById('shKist').textContent)), 'daarna zit Emma bij de ploeg: ' + await kaart(n)); ok(await n.evaluate(() => !localStorage['sleerace.ploegin']), 'uitnodiging opgebruikt'); await foto(n, '8-nieuw');

ok(!fouten.length, 'geen fouten: ' + fouten.slice(0, 4).join(' ## ')); console.log(fout ? fout + ' FOUT' : 'alles ok'); await b.close(); srv.close(); api.kill(); process.exit(fout ? 1 : 0);
