// Gast (14 dec 2026): een vriend opent een gedeelde link (?k=CODE), tikt zijn naam en staat in de kamer, zonder account.
// Daarna: opnieuw openen = meteen verder als gast. Schermafbeeldingen in argv[2] (standaard /tmp/gast).
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const out = process.argv[2] || '/tmp/gast';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 664 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
await ctx.addInitScript(() => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); });   // zoals een echte telefoon: koude start met ?k
const page = await ctx.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(e.message));
const srv = serve3d(); const base = `http://localhost:${srv.address().port}/`;
const KAMER = 'GAST' + Math.random().toString(36).slice(2, 10).toUpperCase();   // elke keer een verse kamer, dan zitten twee tests nooit samen
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) process.exitCode = 1; };
const vis = (id) => page.isVisible('#' + id);
await page.goto(base + `?kw=0&account=nep&taal=nl&k=${KAMER}`);
await page.waitForSelector('#acWelkom:not(.hide)');
ok((await page.textContent('#acInvTip')).includes('uitgenodigd'), 'link geopend: "je bent uitgenodigd"');
await page.screenshot({ path: out + '/1-welkom.png' });
await page.click('#gsGo'); ok((await page.textContent('#gsErr')).length > 0, 'zonder naam: foutmelding');
await page.fill('#gsName', 'Viktor'); await page.click('#gsGo');
// (16 dec) de eerste keer kies je eerst je sleeër, daarna sta je in de kamer van de link
await page.waitForSelector('#acMaak:not(.hide)', { timeout: 60000 }); ok(true, 'eerste keer: sleeër maken'); await page.screenshot({ path: out + '/1b-sleeer.png' }); await page.click('#mkOk', { timeout: 60000 });
// (22 dec) de kamer opent zonder herladen: Mijn sleeër moet dan zelf dichtgaan, anders staat dat venster over de kamer (gevonden op 24 dec)
const wie = () => page.evaluate(() => { const e = document.querySelector('.mWie'); return e ? e.textContent : ''; });
const inKamer = (naam) => page.waitForFunction((n) => { const e = document.querySelector('.mWie'); return e && e.offsetWidth > 0 && [...e.querySelectorAll('i')].some((x) => x.textContent === n); }, naam, { timeout: 40000 }).then(() => true, () => false);
await page.waitForSelector('#acct', { state: 'hidden', timeout: 20000 }).catch(() => {});
ok(!(await vis('acct')), 'KLAAR sluit Mijn sleeër');
ok(await inKamer('Viktor'), 'in de kamer, je naam staat erbij: ' + await wie());
const deur = page.locator('button[aria-label="Kamer verlaten"]');
ok(await deur.isVisible(), 'rechtop: je kan de kamer verlaten'); await page.screenshot({ path: out + '/2-kamer.png' });
await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(1200);
ok(await deur.isVisible() && (await wie()).includes('Viktor'), 'liggend: de kamer staat er ook'); await page.screenshot({ path: out + '/2b-kamer-liggend.png' });
await page.setViewportSize({ width: 390, height: 664 }); await page.waitForTimeout(800);
// (16 dec) je naamknop opent meteen Mijn sleeër: naam, uiterlijk en winkel op één scherm, geen tussenstap
await page.click('#meChip'); await page.waitForTimeout(600);
ok(await vis('acMaak') && (await page.inputValue('#mkName')) === 'Viktor', 'naamknop: meteen Mijn sleeër, met je naam in het veld');
await page.screenshot({ path: out + '/3-mijn-sleeer.png' });
await page.fill('#mkName', 'x'); await page.click('#mkOk'); ok((await page.textContent('#mkErr')).length > 0, 'te korte naam: foutmelding');
await page.fill('#mkName', 'Vik'); await page.click('#mkOk');
ok(await inKamer('Vik') && !(await vis('acct')), 'andere naam: de kamer toont Vik');
await deur.click(); await page.waitForTimeout(800); ok(!(await deur.isVisible().catch(() => false)), 'kamer verlaten');
// de link opnieuw openen: nu meteen de kamer in, zonder vragen
await page.goto(base + `?kw=0&account=nep&taal=nl&k=${KAMER}`); ok(await inKamer('Vik') && !(await vis('acct')), 'link opnieuw geopend: meteen in de kamer');
// openen zonder link: meteen verder als gast, niet in de kamer
await page.goto(base + '?kw=0&account=nep&taal=nl'); await page.waitForFunction(() => window.__game && !document.getElementById('splash'), null, { timeout: 45000 }); await page.waitForTimeout(800);
ok(!(await vis('acct')) && !(await wie()) && (await page.evaluate(() => localStorage['sleerace.naam'])) === 'Vik', 'opnieuw openen: meteen verder als gast');
ok(errs.length === 0, 'geen fouten in de pagina ' + errs.join(' | '));
await browser.close(); srv.close();
