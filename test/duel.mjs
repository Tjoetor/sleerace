// Iemand uitdagen en je account, met de echte server-code op dit toestel (22 dec). Twee vrienden en één tweede toestel:
//   Andy stuurt zijn tijd, Lars opent de link en is sneller, Andy ziet dat vanzelf bij SAMEN en rijdt terug. En: het mannetje van Andy is op zijn tweede toestel hetzelfde.
//   En: een rit van vóór een wijziging aan de piste, geplakt als link, rijdt gewoon mee.
//   node build3d.mjs && node test/duel.mjs [duel|plak|account]     (zonder woord: allebei; sleddor-dev staat naast deze map, met `node build.mjs` gedraaid; anders WORKER=<map>)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), root = new URL('../docs', import.meta.url).pathname, worker = process.env.WORKER || new URL('../../sleddor-dev', import.meta.url).pathname;
const type = { html: 'text/html; charset=utf-8', webp: 'image/webp', png: 'image/png' }, WP = 8700 + (process.pid % 90);
const srv = createServer((q, s) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; if (p.includes('..') || !existsSync(root + p)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', type[p.split('.').pop()] || 'model/gltf-binary'); s.end(readFileSync(root + p)); }).listen(0);
const api = spawn(process.execPath, [worker + '/tests/local.mjs', String(WP)], { stdio: ['ignore', 'pipe', 'inherit'] }); await new Promise((ok) => api.stdout.once('data', ok)); process.on('exit', () => api.kill());
const deel = process.argv[2] || 'duel plak account';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let fout = 0; const ok = (v, wat) => { console.log(v ? 'ok   ' : 'FOUT ', wat); if (!v) fout++; }, fouten = [], FOTO = process.env.FOTO;
const extra = `duelapi=${encodeURIComponent(`http://localhost:${WP}/api/duel/`)}&kontoapi=${encodeURIComponent(`http://localhost:${WP}/api/acc/`)}&kw=0`, basis = `http://localhost:${srv.address().port}/`;
async function toestel(wie, q, ls) {
  const c = await b.newContext({ viewport: { width: 430, height: 932 }, hasTouch: true, isMobile: true, deviceScaleFactor: FOTO ? 1 : 0.4, locale: 'nl-BE', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  await c.route(/workers\.dev|supabase/, (r) => r.abort()); await c.routeWebSocket(/supabase|workers/, () => {});
  await c.addInitScript((l) => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false }); localStorage.setItem('sleerace.feestdag', '{"alle":1}'); for (const k in l) if (localStorage.getItem(k) == null && !localStorage.getItem('gezet')) localStorage.setItem(k, l[k]); localStorage.setItem('gezet', '1'); { const D = new Date(); if (!localStorage.getItem('sleerace.rad')) localStorage.setItem('sleerace.rad', JSON.stringify({ d: D.getFullYear() * 1e4 + (D.getMonth() + 1) * 100 + D.getDate(), r: 1, b: 1, t: 1 })); }   // het dagelijkse rad is al gedraaid, anders gaat het vanzelf open
    window.gedeeld = []; navigator.share = async (d) => { window.gedeeld.push(d.text); }; const o = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => setTimeout(() => o(f), window.rust ? 1500 : 110);
  }, ls);
  const p = await c.newPage(); p.on('pageerror', (e) => fouten.push(wie + ': ' + e.message)); await p.goto(basis + '?' + extra + '&' + q);
  await p.waitForFunction(() => window.__game && !document.getElementById('splash'), null, { timeout: 45000 }); return p;
}
const wacht = (p, f, arg, t = 12000) => p.waitForFunction(f, arg, { timeout: t }).then(() => true, () => false), foto = async (p, n) => { if (FOTO) { await p.waitForTimeout(500); await p.screenshot({ path: `${FOTO}/duel-${n}.png` }); } };
// een korte rit: n stappen rijden en dan vlak voor de finish gezet
const rit = async (p, n) => { await wacht(p, () => __game.state !== 'menu' && !__game.bouwt, null, 25000); await p.evaluate((n) => { const g = __game; for (let i = 0; i < 95; i++) g.tick(1 / 30); for (let i = 0; i < n; i++) g.tick(1 / 30); window.pilTekst = document.getElementById('kDelta').textContent; g.player.mode = 'race'; g.player.path = 0; g.player.s = g.W.sFinish - 5; g.player.v = 25; for (let i = 0; i < 150; i++) g.tick(1 / 30); }, n);
  await p.waitForFunction(() => { __game.tick(1 / 30); return !document.getElementById('endScr').classList.contains('hide'); }, null, { timeout: 20000 }); };
const rust = (p, aan) => p.evaluate((v) => { window.rust = v; }, aan);   // een toestel dat even niet kijkt, tekent bijna niet (vier werelden op één processor)
const terug = (p) => p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });   // de app komt weer in beeld
const kaart = (p) => p.evaluate(() => [...document.querySelectorAll('#shDuels .du')].map((e) => [e.className.replace('du dr ', ''), e.querySelector('.drT small').textContent.replace('· ', ''), 'Jij', e.querySelector('.drB u').textContent === '?' ? '?' : e.querySelector('.drT b').firstChild.textContent.trim()].join('|')));   // 23 dec: één rij per uitdaging (naam · piste)
const oud = { 'sleerace.pad': '{"v":1,"oud":1,"berg":{"boer":2,"tover":2,"ijs":2,"woestijn":2,"zwart":2,"kermis":2,"wereld":2,"dino":2,"ruimte":2},"zag":["uitleg","vandaag","beker","boer","vrij","tover","feest","ijs","week","woestijn","zwart","kermis","wereld","dino","ruimte"],"mis":{}}', 'sleerace.uitleg': '1', 'sleerace.coach': '{"n":5}', 'sleerace.openingen': '2', 'sleerace.gereden': '{"boost":1}', 'sleerace.look': '{"jas":"#2f7de1","muts":"#ffc928"}' };

const a = await toestel('Andy', 'p=boost', { ...oud, 'sleerace.naam': 'Andy', 'sleerace.kamer': 'GEZINTEST', 'sleerace.kamers': '[{"naam":"Gezin","code":"GEZINTEST"}]' });
if (deel.includes('duel')) {
await a.click('#mModi [data-m=samen]'); ok(await a.evaluate(() => !__game.ONLINE && document.getElementById('startScr').classList.contains('hub')), 'SAMEN: geen kamer tot je er een kiest'); await foto(a, '1-leeg');
await a.click('#shDaag'); ok(await a.isVisible('#daagLijst .leeg'), 'nog geen eigen tijd: eerst een race'); await a.click('#daagRace');
await a.click('#go'); await rit(a, 210); await a.click('#menu'); await a.click('#mModi [data-m=samen]'); await a.click('#shDaag'); await foto(a, '2-daag');
await a.click('.dg[data-p=boost] i'); ok(await wacht(a, () => window.gedeeld.length === 1), 'tijd gedeeld'); ok(await wacht(a, () => document.getElementById('daagPop').classList.contains('hide') && /^Verstuurd!/.test(document.getElementById('mMeld').textContent), null, 6000), 'het venster gaat vanzelf dicht, en er staat dat hij verstuurd is');
const link = await a.evaluate(() => window.gedeeld[0]), id = (/duel=([a-z0-9]{8})/.exec(link) || [])[1]; ok(/Versla mij! http.*p=boost&duel=/.test(link), 'de link staat in de tekst: ' + link);
ok((await kaart(a)).join() === 'wacht|Blauwe Boostbaan|Jij|?', 'staat in de lijst, wacht op antwoord');

await rust(a, 1); const l = await toestel('Lars', 'p=boost&duel=' + id, {}); ok(await wacht(l, () => /RACE TEGEN ANDY/.test(document.getElementById('eersteGo').textContent)), 'Lars: de link opent op RACE TEGEN ANDY');
ok(await l.isVisible('#eersteApp'), 'in de browser op iPhone: uitleg voor wie via het icoon speelt'); await foto(l, '3-lars');
// zijn eerste rit is trager, en hij heeft nog geen naam. Andy ziet dat hij het probeerde
await l.evaluate(() => document.getElementById('eersteGo').click()); await rit(l, 260); const kop = (p) => p.innerText('#resPlace'), vensters = (p) => p.evaluate(() => [...document.querySelectorAll('.pop:not(.hide)')].map((e) => e.id).join());
ok(/^Andy ?[+−]?\d/.test(await l.evaluate(() => window.pilTekst)), 'onder de klok: tegen wie hij rijdt en hoe het staat (' + await l.evaluate(() => window.pilTekst) + ')'); ok(await kop(l) === 'ANDY WINT!' && /achter Andy/.test(await l.innerText('#resRec')), 'Lars is trager: ' + await kop(l) + ' ' + await l.innerText('#resRec'));
await l.waitForTimeout(4000); ok(await vensters(l) === '', 'geen venster over de uitslag (' + await vensters(l) + ')'); ok(await l.innerText('#resNaamV') === 'Hoe heet je? Dan ziet Andy je tijd.', 'de vraag naar zijn naam zegt waarom'); await foto(l, '3b-trager');
await wacht(l, () => /klaarT/.test(localStorage['sleerace.duels'])); await rust(l, 1); await rust(a, 0); await a.waitForTimeout(2500); await terug(a); ok(await wacht(a, () => /^Iemand/.test((document.querySelector('.du .drT b') || {}).textContent)), 'Andy ziet dat iemand het probeerde'); ok(/^IEMAND REED \d:\d\d\.\d\. JIJ WINT NOG!$/.test(await a.innerText('#mMeld')), await a.innerText('#mMeld'));
await rust(a, 1); await rust(l, 0); await l.fill('#resNaamIn', 'Lars'); await l.click('#resNaamGo'); await l.waitForTimeout(1500); await rust(l, 1); await rust(a, 0); await a.waitForTimeout(4500); await terug(a); ok(await wacht(a, () => /^Lars/.test((document.querySelector('.du .drT b') || {}).textContent)), 'zijn naam achteraf ingetikt: Andy ziet die ook'); ok((await kaart(a)).join() === 'wacht|Blauwe Boostbaan|Jij|Lars', 'nog altijd één kaart, Lars is aan zet: ' + await kaart(a)); await foto(a, '3c-lars-probeerde');
// REVANCHE: nu is hij sneller
await rust(a, 1); await rust(l, 0); await l.click('#again'); await rit(l, 175); ok(await kop(l) === 'JIJ WINT!', 'bovenaan: ' + await kop(l)); ok(/ANDY VERSLAGEN/.test(await l.innerText('#resRec')), 'Lars is sneller: ' + await l.innerText('#resRec'));
ok(await wacht(l, () => { const d = JSON.parse(localStorage['sleerace.duels'])[0]; return d.klaarT && d.klaarT === d.mijnT && d.klaarT < d.hunT; }), 'zijn tijd gaat vanzelf naar Andy'); await l.click('#menu'); ok((await kaart(l)).join() === 'wacht|Blauwe Boostbaan|Jij|Andy', 'Lars terug in het menu: bij SAMEN, Andy is aan zet'); await foto(l, '4-lars-samen');

await rust(l, 1); await rust(a, 0); await a.waitForTimeout(2500); await terug(a); ok(await wacht(a, () => document.querySelector('.du.race'), null, 27000), 'Andy ziet het antwoord zonder link');   // het spel kijkt hoogstens om de zes tellen, en vanzelf om de twintig
 ok((await kaart(a)).join() === 'race|Blauwe Boostbaan|Jij|Lars', 'kaart: ' + await kaart(a));
ok(await a.innerText('#mModi [data-m=samen] em') === '1', 'een 1 op de knop SAMEN'); await foto(a, '5-aan-zet');
await a.click('.du.race .duG'); await rit(a, 160); ok(/LARS VERSLAGEN/.test(await a.innerText('#resRec')) && await a.isVisible('#duelBtn'), 'Andy pakt Lars terug: ' + await a.innerText('#resRec')); await foto(a, '6-terug');
await a.waitForTimeout(800); await a.click('#menu'); ok((await kaart(a)).join() === 'wacht|Blauwe Boostbaan|Jij|Lars', 'Lars is weer aan zet');
await wacht(a, () => { const d = JSON.parse(localStorage['sleerace.duels'])[0]; return d.klaarT && d.klaarT === d.mijnT; }); await rust(l, 0); await terug(l); ok(await wacht(l, () => document.querySelector('.du.race'), null, 27000), 'Lars ziet dat ook vanzelf');
await l.context().close();
}
if (deel.includes('plak')) {
// Lars reed op een oudere versie van de piste (andere sleutel, andere lengte). Andy plakt zijn link.
const n = 900, stap = 2884 / n, S = Array.from({ length: n }, (_, i) => Math.round((i + 1) * stap * 100) - Math.round(i * stap * 100)), g = { v: 1, k: 'boudepiste.2884', t: 90, n, S, D: Array(n).fill(0), H: [0, -(n - 1)], F: [0, -(n - 1)], C: [] };
const oudId = (await (await fetch(`http://localhost:${WP}/api/duel/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ p: 'boost', naam: 'Lars', t: 90, g }) })).json()).id;
const klem = (x) => a.evaluate((x) => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { read: async () => { if (x == null) throw new Error('nee'); return [{ types: [x[0]], getType: async () => new Blob([x[1]]) }]; } } }), x);
const url = `https://tjoetor.github.io/sleddor/sleerace/?p=boost&duel=${oudId}`, dicht = () => document.getElementById('typ').classList.contains('hide'), leeg = () => a.evaluate(() => { localStorage.removeItem('sleerace.duels'); document.getElementById('eerst').classList.add('hide'); __game.naarMenu('samen'); }), tegen = () => wacht(a, () => /RACE TEGEN LARS/.test(document.getElementById('eersteGo').textContent) && !document.getElementById('eerst').classList.contains('hide'));
await klem(null); await a.click('#mModi [data-m=samen]'); await a.click('#shPlak'); ok(await wacht(a, () => !document.getElementById('typ').classList.contains('hide')), 'geen toegang tot het klembord: het plakvenster'); await foto(a, '7-plak');
await a.tap('#typIn'); ok(await a.evaluate(() => document.activeElement === document.getElementById('typIn')), 'het veld aantikken werkt (toetsenbord en plakken)');
await a.fill('#typIn', 'hallo'); await a.click('#typOk'); ok(!(await a.evaluate(dicht)) && /geen link/.test(await a.innerText('#typUit')), 'geen link: het venster zegt het en blijft open'); await foto(a, '8-geen-link');
await a.evaluate((u) => { const d = new DataTransfer(); d.setData('text/plain', 'Ik reed 1:30,0 op Blauwe Boostbaan in Sleddor. Versla mij! ' + u); document.getElementById('typIn').dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, url);
ok(await a.evaluate(dicht) && await tegen(), 'in het veld geplakt: opent meteen, ook met een rit van een oudere piste'); ok((await kaart(a)).join() === 'race|Blauwe Boostbaan|Jij|Lars' || /Lars/.test((await kaart(a)).join()), 'en staat bij SAMEN: ' + await kaart(a));
await leeg(); await klem(['text/uri-list', url]); await a.click('#shPlak'); ok(await tegen(), 'alleen een adres gekopieerd: één tik op PLAK HEM HIER is genoeg');
await a.evaluate(() => document.getElementById('eersteGo').click()); await rit(a, 60); ok(/LARS/.test(await a.innerText('#resRec')), 'gereden tegen de oude rit: ' + await a.innerText('#resRec')); await foto(a, '9-einde'); await a.click('#menu');
}
if (deel.includes('account')) {
await a.evaluate(() => localStorage.setItem('sleerace.duels', '[{"k":"boost:lars","p":"boost","tegen":"Lars","hunT":97,"hunId":"aaaaaaaa","mijn":[],"at":' + Date.now() + '}]'));

// het account: hetzelfde mannetje op een tweede toestel, en omgekeerd, zonder dat het ene het andere overschrijft
await a.click('#setBtn'); await a.click('#setPop .kRow button:last-child'); await a.click('#acKonto [data-doe=pwnieuw]'); await a.fill('#kName', 'Andytest'); await a.fill('#kPw', 'sneeuw1'); await a.click('#acKonto [data-s=pw] .kGo'); ok(await wacht(a, () => /token/.test(localStorage['sleerace.konto'] || '') && document.getElementById('acct').classList.contains('hide')), 'account gemaakt');
await rust(a, 1); const d = await toestel('browser', 'p=boost', {}); ok(await wacht(d, () => !document.getElementById('eerst').classList.contains('hide')), 'de browser kent je nog niet'); await d.click('#eersteIn'); await d.click('#acKonto [data-doe=oud]'); await d.fill('#kON', 'Andytest'); await d.fill('#kOP', 'sneeuw1');
await Promise.all([d.waitForEvent('load', { timeout: 20000 }), d.click('#acKonto [data-s=oud] .kGo')]); await d.waitForFunction(() => window.__game && !document.getElementById('splash'), null, { timeout: 45000 });
const kleur = (p) => p.evaluate(() => __game.player.look && __game.player.look.jas); ok(await kleur(d) === '#2f7de1', 'ingelogd in de browser: zelfde mannetje'); ok((await kaart(d)).join().includes('Lars'), 'en de uitdaging met Lars staat er ook');
await d.waitForTimeout(1200); await d.evaluate(() => localStorage.setItem('sleerace.look', JSON.stringify({ ...JSON.parse(localStorage['sleerace.look']), jas: '#23b26d' }))); await d.waitForTimeout(5000);
await a.evaluate(() => localStorage.setItem('sleerace.kristal', '{"boost":3}')); await a.waitForTimeout(5000); ok(await kleur(a) === '#23b26d', 'jas in de browser veranderd: het icoon neemt ze over, ook als het zelf iets bewaarde');
await terug(d); ok(await wacht(d, () => localStorage['sleerace.kristal'] === '{"boost":3}'), 'en de browser krijgt de kristallen van het icoon'); ok(await kleur(d) === '#23b26d', 'de nieuwe jas blijft');
}
ok(!fouten.length, 'geen fouten op de pagina ' + fouten.join(' | '));
await b.close(); srv.close(); api.kill(); console.log(fout ? fout + ' FOUT' : 'alles ok'); process.exit(fout ? 1 : 0);
