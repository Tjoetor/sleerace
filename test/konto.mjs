// Accounts (20 dec 2026, src/konto.js): account maken, bewaren op de server, inloggen op een "nieuw toestel", beheerder zet een nieuw wachtwoord.
// Nodig: de Worker lokaal (in sleddor-dev: npx wrangler dev --local --port 8799). Gebruik: node test/konto.mjs [map voor beelden] [api]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const out = process.argv[2] || '/tmp/konto'; mkdirSync(out, { recursive: true });
const API = process.argv[3] || 'http://localhost:8799/api/acc/';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const srv = serve3d(); const base = `http://localhost:${srv.address().port}/?kw=0&taal=nl&kontoapi=${encodeURIComponent(API)}`;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) process.exitCode = 1; };
const kid = 'K' + Math.random().toString(36).slice(2, 8), pw = 'sneeuw1';
async function device() {
  const ctx = await browser.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); localStorage.setItem('sleerace.feestdag', '{"alle":1}'); });
  const page = await ctx.newPage(); page.on('pageerror', (e) => console.log('pagefout', e.message));
  return page;
}
const server = async (token) => (await fetch(API + 'me', { headers: { Authorization: 'Bearer ' + token } })).json();

// toestel 1: eerste keer, account maken
let p = await device();
await p.goto(base); await p.waitForSelector('#acKonto:not(.hide)', { timeout: 60000 });
ok(await p.isVisible('#kName') && (await p.textContent('#acKonto .kGo')) === 'MAAK ACCOUNT', 'eerste start: accountscherm met MAAK ACCOUNT');
await p.screenshot({ path: out + '/1-nieuw.png' });
await p.fill('#kName', kid); await p.fill('#kPw', 'abc'); await p.click('#acKonto .kGo');
ok((await p.textContent('#acKonto .kErr')).includes('minstens 4'), 'te kort wachtwoord: foutmelding');
await p.fill('#kPw', pw); await p.click('#acKonto .kGo');
await p.waitForSelector('#acMaak:not(.hide)', { timeout: 60000 }); ok(true, 'na account maken: sleeër kiezen');
ok((await p.inputValue('#mkName')) === kid, 'naam van het account staat in Mijn sleeër');
await p.click('#mkOk', { timeout: 60000 }); await p.waitForTimeout(800);
ok((await p.textContent('#meName')) === kid, 'naamknop = accountnaam');
await p.evaluate(() => localStorage.setItem('sleerace.records2', JSON.stringify({ flachau: 123456 })));
await p.waitForTimeout(5500);
const k1 = await p.evaluate(() => JSON.parse(localStorage.getItem('sleerace.konto')));
let s = await server(k1.token);
ok(s.name === kid && s.data && s.data['sleerace.records2'] === '{"flachau":123456}' && !!s.data['sleerace.look'], 'server heeft naam, sleeër en records');
ok(!('sleerace.konto' in s.data), 'het token gaat niet mee naar de server');
// instellingen: rij Account
await p.evaluate(() => document.getElementById('setPop').classList.remove('hide'));
ok((await p.textContent('#setPop .kRow')).includes('✓ ' + kid), 'Instellingen: Account toont je naam');
await p.locator('#setPop .kRow').screenshot({ path: out + '/2-instellingen.png' });
await p.close();

// toestel 2: leeg, inloggen
p = await device();
await p.goto(base); await p.waitForSelector('#acKonto:not(.hide)', { timeout: 60000 });
await p.click('#acKonto .kTabs [data-k="in"]');
ok((await p.textContent('#acKonto .kGo')) === 'INLOGGEN', 'tab inloggen');
await p.fill('#kName', kid.toLowerCase()); await p.fill('#kPw', 'fout1'); await p.click('#acKonto .kGo');
await p.waitForFunction(() => document.querySelector('#acKonto .kErr').textContent.length > 0);
ok((await p.textContent('#acKonto .kErr')).includes('klopt niet'), 'fout wachtwoord: "klopt niet"');
await p.fill('#kPw', pw); await p.screenshot({ path: out + '/3-inloggen.png' });
await Promise.all([p.waitForEvent('load', { timeout: 60000 }), p.click('#acKonto .kGo')]);
await p.waitForFunction(() => { const n = document.getElementById('meName'); return n && n.textContent; }, null, { timeout: 60000 });
await p.waitForTimeout(800);
ok((await p.textContent('#meName')) === kid && !(await p.isVisible('#acct')), 'nieuw toestel: na inloggen meteen in het spel als ' + kid);
ok((await p.evaluate(() => localStorage.getItem('sleerace.records2'))) === '{"flachau":123456}', 'records terug op het nieuwe toestel');
await p.screenshot({ path: out + '/4-terug.png' });
await p.close();

// beheerder: Papandy (bestaat misschien al op deze testserver)
p = await device();
await p.goto(base); await p.waitForSelector('#acKonto:not(.hide)', { timeout: 60000 });
let r = await fetch(API + 'login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Papandy', password: 'geheim1' }) });
if (r.status === 401) r = await fetch(API + 'signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Papandy', password: 'geheim1' }) });
ok(r.ok, 'Papandy bestaat');
await p.click('#acKonto .kTabs [data-k="in"]'); await p.fill('#kName', 'Papandy'); await p.fill('#kPw', 'geheim1');
await Promise.all([p.waitForEvent('load', { timeout: 60000 }).catch(() => {}), p.click('#acKonto .kGo')]);
await p.waitForTimeout(2500);
if (await p.isVisible('#acWelkom')) { await p.fill('#gsName', 'Papandy'); await p.click('#gsGo'); }
if (await p.isVisible('#acMaak')) await p.click('#mkOk');
await p.waitForTimeout(800);
await p.evaluate(() => document.getElementById('setPop').classList.remove('hide'));
ok((await p.textContent('#setPop .kRow')).includes('RESET'), 'beheerder ziet RESET');
await p.click('#setPop .kRow >> text=RESET'); await p.waitForSelector('#acKonto:not(.hide)');
await p.waitForSelector(`#acKonto .kNames button >> text=${kid}`, { timeout: 10000 }); ok(true, 'lijst met accounts');
await p.click(`#acKonto .kNames button >> text=${kid}`); await p.fill('#kPw', 'nieuw22');
await p.screenshot({ path: out + '/5-reset.png' });
await p.click('#acKonto .kGo'); await p.waitForFunction(() => document.querySelector('#acKonto .kOk').textContent.length > 0);
ok((await p.textContent('#acKonto .kOk')).includes('Klaar'), 'reset gelukt');
await p.click('#acKonto .kLater'); await p.waitForTimeout(300); ok(!(await p.isVisible('#acct')), 'TERUG: weer in het spel');
s = await server(k1.token); ok(s.error, 'oude sessie van ' + kid + ' werkt niet meer');
r = await fetch(API + 'login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: kid, password: 'nieuw22' }) }); ok(r.ok, kid + ' logt in met het nieuwe wachtwoord');
await browser.close(); srv.close();
