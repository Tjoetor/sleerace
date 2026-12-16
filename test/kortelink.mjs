// Korte gezinslink (16 dec 2026): /VANLAER (en /vanlaer, ?k=vanlaer) komt uit in de gezinskamer met de echte code 9PJGJ72AKZ;
// de oude link blijft werken, de lobby toont de korte naam en DEEL LINK deelt de korte link.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const CODE = '9PJGJ72AKZ';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const srv = serve3d(); const base = `http://localhost:${srv.address().port}`;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) process.exitCode = 1; };
const errs = [];
const fresh = async () => { const ctx = await browser.newContext({ viewport: { width: 696, height: 323 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); try { localStorage.setItem('sleerace.uitleg', '1'); } catch (e) {} });   // zoals een echte telefoon: koude start
  const page = await ctx.newPage(); page.on('pageerror', (e) => errs.push(e.message)); return { ctx, page }; };
const kamer = (page) => page.evaluate(() => localStorage.getItem('sleerace.kamer'));
// 1. de korte link in drie schrijfwijzen, telkens op een "nieuw toestel"
for (const pad of ['/VANLAER', '/VANLAER/', '/vanlaer', '/Vanlaer/', '/?k=vanlaer']) {
  const { ctx, page } = await fresh();
  await page.goto(base + pad + (pad.includes('?') ? '&' : '?') + 'kw=0&taal=nl'); await page.waitForSelector('#acWelkom:not(.hide)', { timeout: 90000 });
  const u = new URL(page.url());
  ok((await kamer(page)) === CODE && u.pathname === '/' && !u.searchParams.has('k') && u.searchParams.get('taal') === 'nl', `${pad}: welkomscherm, gezinskamer onthouden, adres opgeruimd (${u.pathname}${u.search})`);
  ok(await page.isVisible('#acInvTip'), `${pad}: "je bent uitgenodigd"`);
  await ctx.close();
}
// 2. een onbekend adres gaat gewoon naar het spel, zonder kamer
{ const { ctx, page } = await fresh(); await page.goto(base + '/zomaariets?kw=0&taal=nl'); await page.waitForSelector('#acWelkom:not(.hide)', { timeout: 90000 });
  ok((await kamer(page)) === null && new URL(page.url()).pathname === '/', 'onbekend adres: het spel, geen kamer'); await ctx.close(); }
// (16 dec) de gedeelde link zit in de tekst van het bericht, niet in een apart url-veld (zie main.js)
// 3. via de korte link de kamer in: de lobby toont VANLAER, delen geeft de korte link; de oude link komt in dezelfde kamer
{ const { ctx, page } = await fresh();
  await page.addInitScript(() => { window.__gedeeld = ''; navigator.share = async (d) => { window.__gedeeld = String(d.text || '').trim().split(' ').pop(); window.__urlVeld = d.url || ''; }; });
  await page.goto(base + '/VANLAER?kw=0&taal=nl'); await page.waitForSelector('#acWelkom:not(.hide)', { timeout: 90000 });
  await page.fill('#gsName', 'Viktor'); await page.click('#gsGo'); await page.waitForSelector('#acMaak:not(.hide)', { timeout: 60000 }); await page.click('#mkOk', { timeout: 60000 });
  await page.waitForURL(new RegExp('k=' + CODE), { timeout: 60000 }); await page.waitForSelector('#lobby:not(.hide)', { state: 'attached', timeout: 60000 }); await page.waitForTimeout(1200);
  ok((await page.textContent('#roomCode')) === 'VANLAER' && (await page.textContent('#roomName')) === 'Gezin', 'lobby: kamer "Gezin" met de korte naam VANLAER');
  await page.click('#share'); await page.waitForTimeout(300);
  ok((await page.evaluate(() => window.__gedeeld)) === base + '/VANLAER', 'DEEL LINK deelt ' + (await page.evaluate(() => window.__gedeeld)));
  await page.click('#roomOther'); await page.waitForTimeout(300); ok((await page.textContent('#favs .fav.here small')) === 'VANLAER', 'kamerlijst toont VANLAER bij Gezin'); await page.click('#roomClose');
  await ctx.close();
  const o = await fresh(); await o.page.goto(base + '/?k=' + CODE + '&kw=0&taal=nl'); await o.page.waitForSelector('#acWelkom:not(.hide)', { timeout: 90000 });
  ok((await kamer(o.page)) === CODE, 'oude link ?k=' + CODE + ' werkt nog en is dezelfde kamer'); await o.ctx.close(); }
ok(errs.length === 0, 'geen fouten in de pagina ' + errs.join(' | '));
await browser.close(); srv.close();
