// Winkel: punten na een race, kopen (met tweede tik), gebruiken, bewaren op dit toestel, en het effect op de eigen slee.
// Schermafbeeldingen (iPhone liggend 696x323) in de map uit argv[2] (standaard /tmp/winkel).
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const out = process.argv[2] || '/tmp/winkel'; mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: 696, height: 323 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
const srv = serve3d(), url = `http://localhost:${srv.address().port}/?kw=0`;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) process.exitCode = 1; };
await page.addInitScript(() => { try { localStorage.setItem('sleerace.uitleg', '1'); } catch (e) { /* */ } });
await page.goto(url); await page.waitForFunction(() => window.__game && window.__game.view.quality().modellen !== 'laden', null, { timeout: 120000 });
ok((await page.textContent('#ptsTxt')) === '0', 'begin: 0 punten naast je naam');
// een race uitrijden: de stuurautomaat rijdt, vlak voor de finish neemt "de speler" over (de automaat zelf verdient niets)
const res = await page.evaluate(() => { const g = window.__game; g.start(); g.setAuto(true); for (let i = 0; i < 40000 && g.player.s < g.W.sFinish - 30; i++) g.tick(1 / 120); g.setAuto(false); for (let i = 0; i < 4000 && document.getElementById('endScr').classList.contains('hide'); i++) g.tick(1 / 120); return { rank: g.player.rank, pts: document.getElementById('ptsTxt').textContent, rows: document.getElementById('resPts').innerText }; });
ok(Number(res.pts) >= 21, `na de race: ${res.pts} punten (plaats ${res.rank}); ${res.rows.replace(/\n/g, ' ')}`);
await page.waitForTimeout(300); await page.screenshot({ path: out + '/1-na-race.png' });
// winkel vanuit het eindscherm
await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('sleerace.winkel.gast')); s.p = 253; s.t = 253; localStorage.setItem('sleerace.winkel.gast', JSON.stringify(s)); });
await page.reload(); await page.waitForFunction(() => window.__game && window.__game.view.quality().modellen !== 'laden', null, { timeout: 120000 });
ok((await page.textContent('#ptsTxt')) === '253', 'punten blijven bewaard na herladen');
await page.screenshot({ path: out + '/2-start.png' });
await page.click('#shopBtn'); await page.waitForTimeout(600); await page.screenshot({ path: out + '/3-winkel-slee.png' });
ok(await page.isVisible('#shGrid .shCard.on'), 'houten slee in gebruik');
ok((await page.locator('#shGrid button.lock').count()) === 1, 'lichte slee (300) is nog te duur');
const top0 = await page.evaluate(() => { const g = window.__game; return [(g.player.tune || g.T).vRed, (g.player.tune || g.T).brake]; });
await page.click('[data-buy="slee1"]'); ok((await page.textContent('#ptsTxt')) === '253', 'eerste tik koopt nog niet'); await page.screenshot({ path: out + '/4-zeker.png' });
await page.click('[data-buy="slee1"]'); ok((await page.textContent('#shPts')) === '53', 'tweede tik: gekocht, 53 punten over');
const top1 = await page.evaluate(() => { const g = window.__game; return [g.player.tune.vRed, g.player.tune.brake, g.R.racers.filter((r) => r.tune).length]; });
ok(top1[0] > top0[0] && top1[1] < top0[1] && top1[2] === 1, `gladde glijders: top ${top0[0]} -> ${top1[0].toFixed(1)}, rem ${top0[1]} -> ${top1[1].toFixed(1)}, alleen op de eigen slee`);
await page.waitForTimeout(300); await page.screenshot({ path: out + '/5-gekocht.png' });
await page.click('[data-c="boots"]'); await page.waitForTimeout(500); await page.screenshot({ path: out + '/6-boots.png' });
await page.click('[data-c="hoofd"]'); await page.waitForTimeout(500); await page.screenshot({ path: out + '/7-hoofd.png' });
ok((await page.locator('#shGrid [data-buy]').count()) === 0, 'met 53 punten kan je niets meer kopen');
await page.click('[data-c="slee"]'); await page.click('[data-wear="slee0"]');
ok(await page.evaluate(() => !window.__game.player.tune), 'terug naar de houten slee: geen effect meer');
await page.reload(); await page.waitForFunction(() => window.__game);
ok(await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('sleerace.winkel.gast')); return s.p === 53 && s.k.includes('slee1') && s.a.slee === 'slee0'; }), 'aankoop en keuze bewaard');
// met een account (nep): de winkel hoort bij de speler, niet bij het toestel
{ const c2 = await browser.newContext({ viewport: { width: 696, height: 323 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }), p2 = await c2.newPage(); p2.on('pageerror', (e) => errs.push(e.message));
  await p2.addInitScript(() => { try { localStorage.setItem('sleerace.uitleg', '1'); if (!localStorage.getItem('nep.spelers')) { localStorage.setItem('nep.spelers', JSON.stringify([{ naam: 'Andy', pw: 'geheim1', beheerder: true, winkel: { p: 500, t: 500, k: ['boot1'], a: { boots: 'boot1' } } }])); localStorage.setItem('nep.sessie', '"Andy"'); } } catch (e) { /* */ } });
  await p2.goto(url + '&account=nep'); await p2.waitForFunction(() => window.__game && document.getElementById('ptsTxt').textContent === '500', null, { timeout: 120000 });
  ok(await p2.evaluate(() => window.__game.player.tune.steerSpeed > window.__game.T.steerSpeed), 'account: 500 punten en de stuurboots van het account zijn actief');
  await p2.click('#shopBtn'); await p2.click('[data-c="hoofd"]'); await p2.click('[data-buy="hoofd3"]'); await p2.click('[data-buy="hoofd3"]'); await p2.waitForTimeout(500);
  ok(await p2.evaluate(() => { const w = JSON.parse(localStorage.getItem('nep.spelers'))[0].winkel; return w.p === 300 && w.k.includes('hoofd3') && w.a.hoofd === 'hoofd3'; }), 'account: skibril gekocht en bij het account bewaard');
  ok(await p2.evaluate(() => window.__game.player.stormMul === 0.5), 'skibril: sneeuwstorm duurt half zo lang');
  await p2.screenshot({ path: out + '/8-account-hoofd.png' }); await c2.close(); }
ok(errs.length === 0, 'geen fouten in de pagina' + (errs.length ? ': ' + errs.join(' | ') : ''));
await browser.close(); srv.close();
