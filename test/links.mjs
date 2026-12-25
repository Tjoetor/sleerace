// Links op een echte telefoon (24 dec 2026): elke soort link moet het spel openen, voor een nieuwe speler én voor wie al eens speelde.
// De andere tests zeggen dat ze een testbrowser zijn (navigator.webdriver) en slaan zo stukken van het opstarten over. Daardoor zag niemand dat een
// kamerlink het spel liet hangen voor wie al een naam had. Deze test doet alsof hij een gewone telefoon is, zonder iets naar buiten te sturen.
// node test/links.mjs [k/n]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright');
import { serve3d } from './shot3d.mjs';
const [k, n] = (process.argv[2] || '1/1').split('/').map(Number);
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) process.exitCode = 1; };
const srv = serve3d(), base = `http://localhost:${srv.address().port}/`;
const kamer = 'LINK' + Math.random().toString(36).slice(2, 10).toUpperCase();
const LINKS = [['gewoon openen', ''], ['kamerlink', 'k=' + kamer], ['ploeglink', 'ploeg=TESTPLOEG1&n=De%20Snelle%20Sleden'], ['uitdaging', 'p=boost&duel=abcdefgh'], ['een piste', 'p=duin'], ['de piste van de dag', 'p=d261226mk1g000nieuw'], ['kamer in de testlink', 'lokaal=1&k=' + kamer]];
const WIE = [['nieuwe speler', {}], ['wie al speelde', { 'sleerace.naam': 'Lotte', 'sleerace.gast': '1', 'sleerace.coach': '{"n":3}', 'sleerace.look': '{"jas":"#d8322a","muts":"#23b26d"}' }]];
const alles = LINKS.flatMap((l) => WIE.map((w) => [l, w])).filter((x, i) => i % n === k - 1);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [[naam, q], [wie, op]] of alles) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  await ctx.route((u) => u.hostname !== 'localhost', (r) => r.abort());   // geen echte servers
  await ctx.addInitScript((o) => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); localStorage.setItem('sleerace.feestdag', '{"alle":1}'); if (!sessionStorage.getItem('gezet')) { sessionStorage.setItem('gezet', '1'); for (const x in o) localStorage.setItem(x, o[x]); } }, op);
  const p = await ctx.newPage(), fout = []; p.on('pageerror', (e) => fout.push(e.message));
  await p.goto(base + '?kw=0&taal=nl' + (q ? '&' + q : ''));
  const leeft = await p.waitForFunction(() => window.__game && !document.getElementById('splash'), null, { timeout: 45000 }).then(() => true, () => false);
  await p.waitForTimeout(700);
  // wat staat er bovenaan? er moet altijd iets zijn waar je op kan tikken om verder te gaan
  const knop = leeft && await p.evaluate(() => { const zicht = (e) => { const r = e.getBoundingClientRect(); if (r.width < 30 || r.height < 24 || r.top < 0 || r.bottom > innerHeight + 1) return false; const b = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!b && (e.contains(b) || b.contains(e)); };
    const l = [...document.querySelectorAll('button')].filter(zicht); return l.map((e) => (e.textContent.trim() || e.getAttribute('aria-label') || '').slice(0, 24)).filter(Boolean).slice(0, 5).join(', '); });
  ok(leeft && !!knop && !fout.length, `${naam}, ${wie}: ${leeft ? 'opent' : 'BLIJFT HANGEN'} (${knop || 'geen knop'})${fout.length ? ' ' + fout.join(' | ') : ''}`);
  await ctx.close();
}
await browser.close(); srv.close();
