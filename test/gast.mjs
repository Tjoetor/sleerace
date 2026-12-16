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
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) process.exitCode = 1; };
const vis = (id) => page.isVisible('#' + id);
await page.goto(base + '?kw=0&account=nep&taal=nl&k=TESTKAMER1');
await page.waitForSelector('#acWelkom:not(.hide)');
ok((await page.textContent('#acInvTip')).includes('uitgenodigd'), 'link geopend: "je bent uitgenodigd"');
await page.screenshot({ path: out + '/1-welkom.png' });
await page.click('#gsGo'); ok((await page.textContent('#gsErr')).length > 0, 'zonder naam: foutmelding');
await page.fill('#gsName', 'Viktor'); await page.click('#gsGo');
// (16 dec) de eerste keer kies je eerst je sleeër, daarna sta je in de kamer van de link
await page.waitForSelector('#acMaak:not(.hide)', { timeout: 60000 }); ok(true, 'eerste keer: sleeër maken'); await page.screenshot({ path: out + '/1b-sleeer.png' }); await page.click('#mkOk', { timeout: 60000 });
await page.waitForURL(/k=TESTKAMER1/, { timeout: 60000 }); await page.waitForSelector('#lobby:not(.hide)', { state: 'attached', timeout: 60000 });
await page.setViewportSize({ width: 696, height: 323 }); await page.waitForTimeout(1500);
if (await vis('helpPop')) await page.click('#helpOk');
ok(!(await vis('acct')), 'in de kamer, geen aanmeldscherm');
ok(await vis('lobby'), 'lobby zichtbaar');
ok((await page.inputValue('#nameIn')) === 'Viktor', 'naam in de lobby = Viktor');
ok((await page.textContent('#meName')) === 'Viktor', 'naamknop = Viktor');
await page.screenshot({ path: out + '/2-kamer.png' });
// (16 dec) je naam opent meteen Mijn sleeër: naam, uiterlijk en winkel op één scherm, geen tussenstap
await page.click('#meChip'); await page.waitForTimeout(600);
ok(await vis('acMaak') && (await page.inputValue('#mkName')) === 'Viktor', 'naamknop: meteen Mijn sleeër, met je naam in het veld');
ok(await vis('shTabs') && await page.locator('#shTabs [data-c]').count() === 3, 'de winkel zit erin: slee, boots, hoofd');
await page.screenshot({ path: out + '/3-mijn-sleeer.png' });
await page.fill('#mkName', 'x'); await page.click('#mkOk'); ok((await page.textContent('#mkErr')).length > 0, 'te korte naam: foutmelding');
await page.fill('#mkName', 'Vik'); await page.click('#mkOk'); await page.waitForTimeout(600);
ok(!(await vis('acct')) && (await page.textContent('#meName')) === 'Vik' && (await page.inputValue('#nameIn')) === 'Vik', 'andere naam: knop en lobby tonen Vik');
await page.click('#meChip'); await page.waitForTimeout(400); await page.fill('#mkName', 'Viktor'); await page.click('#mkOk'); await page.waitForTimeout(400);
// opnieuw openen zonder link: meteen verder als gast
await page.goto(base + '?kw=0&account=nep&taal=nl'); await page.waitForTimeout(1500);
ok(!(await vis('acct')) && (await page.textContent('#meName')) === 'Viktor', 'opnieuw openen: meteen verder als gast');
ok(errs.length === 0, 'geen fouten in de pagina ' + errs.join(' | '));
await browser.close(); srv.close();
