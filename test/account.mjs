// Accounts (nep-versie, zonder Supabase): eerste account = beheerder, uitnodigen, tweede account met code, foute code, uitloggen, inloggen.
// Schermafbeeldingen staand (iPhone 390x664) en liggend in de map uit argv[2] (standaard /tmp/acc).
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const out = process.argv[2] || '/tmp/acc';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 664 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const page = await ctx.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(e.message));
const srv = serve3d(); const url = `http://localhost:${srv.address().port}/?kw=0&account=nep`;
await page.goto(url);
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) process.exitCode = 1; };
const vis = (id) => page.isVisible('#' + id);
const shot = (n) => page.screenshot({ path: `${out}/${n}.png` });
await page.waitForSelector('#acWelkom:not(.hide)');
ok(await vis('acct') && !(await vis('rotate')), 'staand: aanmelden zichtbaar, geen "draai je toestel" van het spel');
await page.waitForTimeout(300); ok(!(await vis('acToLogin')) && (await page.textContent('#acToNew')).includes('eerste'), 'nog niemand: knop = eerste account');
await shot('1-welkom');
// eerste account: zonder code, wordt beheerder
await page.click('#acToNew'); await page.waitForTimeout(100);
ok(!(await vis('nwCode')), 'eerste account vraagt geen code');
await page.fill('#nwName', 'Andy'); await page.fill('#nwPw', 'geheim1'); await page.click('#nwGo');
await page.waitForSelector('#acMaak:not(.hide)'); ok(true, 'nieuw account: karaktermaker');
await page.click('#mkTabs [data-k="jas"]'); await page.click('#mkSw [data-c="#2f7de1"]'); await page.click('#mkTabs [data-k="haar"]'); await page.click('#mkSw [data-c="#f0d27a"]');
await page.waitForTimeout(4000); await shot('3b-maker');
await page.click('#mkOk'); await page.waitForSelector('#acDraai:not(.hide)'); await shot('4-draai');
ok(await page.evaluate(() => JSON.parse(localStorage.getItem('nep.spelers'))[0].look.jas === '#2f7de1'), 'uiterlijk bewaard bij het account');
ok(await page.evaluate(() => window.__game && window.__game.player.look && window.__game.player.look.haar === '#f0d27a'), 'speler rijdt met het nieuwe uiterlijk');
ok((await page.textContent('#drHi')).includes('Andy'), 'welkom met naam');
await page.setViewportSize({ width: 696, height: 323 }); await page.waitForTimeout(400);
ok(!(await vis('acct')) && await vis('meChip'), 'liggend: startscherm met naam linksboven');
await page.waitForTimeout(1500); if (await vis('helpPop')) { ok(true, 'eerste keer: uitleg opent na inloggen'); await page.click('#helpOk'); } await shot('5-start');
await page.click('#meChip'); ok(await vis('meAdmBtn'), 'beheerder ziet WACHTWOORD ZETTEN');
await page.click('#meInvite'); await page.waitForFunction(() => /-\d{6}$/.test(document.getElementById('meCode').textContent));
const code = await page.textContent('#meCode'); ok(/^[A-Z]+-\d{6}$/.test(code), 'uitnodigingscode ' + code);
await shot('6-uitnodigen');
await page.click('#meLook'); await page.waitForSelector('#acMaak:not(.hide)'); await page.waitForTimeout(4000); await shot('7-maker-liggend');
await page.click('#mkOk'); await page.waitForTimeout(400); ok(!(await vis('acct')), 'liggend: na KLAAR terug naar het startscherm');
await page.click('#meChip'); await page.click('#meOut'); await page.setViewportSize({ width: 390, height: 664 }); await page.waitForSelector('#acWelkom:not(.hide)');
// tweede account: foute code, dan goede code
await page.click('#acToNew'); await page.waitForTimeout(100); ok(await vis('nwCode'), 'tweede account vraagt een code');
await page.fill('#nwCode', 'IJS-000000'); await page.fill('#nwName', 'Lotte'); await page.fill('#nwPw', 'sneeuw'); await page.click('#nwGo'); await page.waitForTimeout(400);
ok((await page.textContent('#nwErr')).includes('werkt niet'), 'foute code geweigerd');
await page.fill('#nwCode', code.toLowerCase()); await page.dispatchEvent('#nwCode', 'change'); await page.waitForTimeout(400);
ok((await page.textContent('#nwFrom')) === 'Andy', 'toont wie uitnodigt');
await page.fill('#nwName', 'andy'); await page.click('#nwGo'); await page.waitForTimeout(500);
ok((await page.textContent('#nwErr')).includes('bezet'), 'bezette naam geweigerd (hoofdletters tellen niet)');
await page.fill('#nwName', 'Lotte'); await shot('3-uitnodiging');
await page.click('#nwGo'); await page.waitForSelector('#acMaak:not(.hide)'); await page.click('#mkRnd'); await page.click('#mkOk'); await page.waitForSelector('#acDraai:not(.hide)');
ok(true, 'Lotte heeft een account');
// code is opgebruikt
await page.evaluate(() => localStorage.setItem('nep.sessie', '""')); await page.reload(); await page.waitForSelector('#acWelkom:not(.hide)');
await page.click('#acToNew'); await page.fill('#nwCode', code); await page.fill('#nwName', 'Bram'); await page.fill('#nwPw', 'sneeuw'); await page.click('#nwGo'); await page.waitForTimeout(500);
ok((await page.textContent('#nwErr')).includes('werkt niet'), 'gebruikte code werkt niet meer');
// inloggen
await page.click('#acNew .acBack'); await page.click('#acToLogin');
await page.fill('#liName', 'lotte'); await page.fill('#liPw', 'fout!!'); await page.click('#liGo'); await page.waitForTimeout(400);
ok((await page.textContent('#liErr')).includes('klopt niet'), 'fout wachtwoord geweigerd');
await page.fill('#liPw', 'sneeuw'); await shot('2-inloggen'); await page.click('#liGo'); await page.waitForSelector('#acDraai:not(.hide)');
ok(true, 'inloggen met naam in kleine letters');
await page.reload(); await page.waitForTimeout(800);
ok(await vis('acDraai'), 'na herladen blijf je ingelogd');
// account verwijderen: tweede tik nodig, daarna weg en terug op het welkomscherm
await page.setViewportSize({ width: 696, height: 323 }); await page.waitForTimeout(500);
await page.click('#meChip'); ok(await vis('meDel'), 'ACCOUNT VERWIJDEREN zichtbaar');
await page.click('#meDel'); ok((await page.textContent('#meDel')).includes('ZEKER'), 'eerste tik vraagt bevestiging');
await page.click('#meDel'); await page.waitForSelector('#acWelkom:not(.hide)');
ok(await page.evaluate(() => !JSON.parse(localStorage.getItem('nep.spelers')).some((x) => x.naam === 'Lotte')), 'account Lotte verwijderd');
ok(!errs.length, 'geen paginafouten ' + errs.join(' | '));
await browser.close(); srv.close();
