// Trillen in het spel zelf: drie nagebootste toestellen. "android" = navigator.vibrate bestaat (we schrijven mee wat er gevraagd wordt),
// "iphone" = Safari: geen trilfunctie, "app" = de iOS-app met de Haptics-plugin (we schrijven de oproepen naar de plugin mee).
// Aftellen, crash, doel in free ride, kopen, de schakelaar bij Instellingen, en dat de stuurautomaat niet trilt. node test/tril3d.mjs
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const srv = serve3d();
const base = `http://localhost:${srv.address().port}/?kw=0&geenbeeld=1`;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errs = [], fails = [];
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FOUT ') + t); if (!c) fails.push(t); };
async function device(soort, q, opslag = {}) {
  const ctx = await browser.newContext({ viewport: { width: 852, height: 393 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(([soort, opslag]) => {
    try { if (!localStorage.getItem('sleerace.uitleg')) localStorage.setItem('sleerace.uitleg', '1');
      for (const k in opslag) if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(opslag[k])); } catch (e) { /* */ }
    window.__vib = [];
    if (soort === 'android') Object.defineProperty(Navigator.prototype, 'vibrate', { configurable: true, value(p) { window.__vib.push(JSON.stringify(p)); return true; } });
    else Object.defineProperty(Navigator.prototype, 'vibrate', { configurable: true, value: undefined });
    if (soort === 'app') window.Capacitor = { PluginHeaders: [{ name: 'Haptics', methods: [] }], nativePromise(p, m, o) { window.__vib.push(p + '.' + m + ':' + (o.style || o.type)); return Promise.resolve(); } };
  }, [soort, opslag]);
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base + q); await p.waitForFunction(() => window.__game, null, { timeout: 60000 });
  await p.evaluate(() => {
    const g = window.__game; g.view.render = () => {};
    window.leeg = () => { const v = window.__vib.slice(); window.__vib.length = 0; return v; };
    // aftellen in echte tijd laten lopen (het spel rekent zelf, één keer per beeld) tot de race een halve seconde bezig is
    window.aftellen = async (auto) => { window.leeg(); g.setAuto(!!auto, true); g.start(); const t0 = performance.now(); while (!(g.state === 'race' && g.player.time > 0.5) && performance.now() - t0 < 15000) await new Promise((r) => setTimeout(r, 50)); await new Promise((r) => setTimeout(r, 300)); return { v: window.leeg(), state: g.state }; };
    window.wacht = (ms) => new Promise((r) => setTimeout(r, ms));
    window.rij = (label) => [...document.querySelectorAll('#settings .seg')].find((r) => r.querySelector('span').textContent === label);
  });
  return p;
}
const TIK = '10', BONK = '25', BOEM = '50', GOED = '[15,60,30]';

// ---- Android in de browser
let P = await device('android', '&taal=nl&p=flachau', { 'sleerace.winkel.gast': { p: 600, t: 600 } });
ok(await P.evaluate(() => window.__game.hap.kan && window.__game.hap.soort === 'web' && window.__game.S.tril === true), 'Android: het toestel kan trillen, Trillen staat aan');
ok(await P.evaluate(() => { const r = window.rij('Trillen'); return !!r && r.querySelector('button.sel').textContent === 'Aan'; }), 'bij Instellingen staat de rij "Trillen" op Aan');
{ const r = await P.evaluate(() => window.aftellen(false));
  const eerste4 = r.v.slice(0, 4).join(' ');
  ok(r.state === 'race' && eerste4 === [TIK, TIK, TIK, BONK].join(' '), `aftellen: tik bij 3, 2 en 1, bonk bij GO (${r.v.join(' ')})`); }
{ // de slee naast de piste zetten: het spel laat haar crashen
  const r = await P.evaluate(async () => { const g = window.__game; window.leeg(); g.player.air = false; g.player.inv = 0; g.player.v = 25; g.player.d = 60; const t0 = performance.now(); while (g.player.mode === 'race' && performance.now() - t0 < 3000) await window.wacht(20); const mode = g.player.mode; await window.wacht(500); g.setAuto(true, true); return { mode, v: window.leeg(), banner: document.getElementById('banner').textContent }; });
  ok(r.mode === 'crash' && r.v[0] === BOEM && (r.banner === 'CRASH!' ? r.v[1] === BONK : r.v.length === 1), `crash in het spel: ${r.banner} → ${r.v.join(' ')} (boem${r.banner === 'CRASH!' ? ', dan bonk' : ''})`); }
{ const r = await P.evaluate(async () => { const g = window.__game; window.leeg(); for (const e of ['star', 'snow', 'draft', 'gate', 'trick']) g.hap.ev(e, 50); await window.wacht(200); const stil = window.leeg(); g.hap.ev('hit', 51); await window.wacht(200); g.hap.ev('finish', 52); await window.wacht(300); return { stil, v: window.leeg() }; });
  ok(r.stil.length === 0 && r.v.join(' ') === BONK + ' ' + GOED, `gewone ster, diepe sneeuw, slipstream, poortje, trick: niets; geraakt: bonk; finish: goed (${r.v.join(' ')})`); }
{ const r = await P.evaluate(() => window.aftellen(true));
  ok(r.state === 'race' && r.v.length === 0, 'de stuurautomaat rijdt: er trilt niets (ook niet bij het aftellen)');
  const r2 = await P.evaluate(async () => { const g = window.__game; for (let i = 0; i < 120 * 20; i++) g.tick(1 / 120); await window.wacht(200); return window.leeg(); });
  ok(r2.length === 0, 'twintig tellen race met de stuurautomaat: nog altijd niets'); }
{ // de schakelaar
  const r = await P.evaluate(async () => { const g = window.__game; g.setAuto(false, true); window.leeg(); const rij = window.rij('Trillen'), [uit, aan] = rij.querySelectorAll('button'); uit.click(); await window.wacht(200); const naUit = window.leeg(), bewaard = JSON.parse(localStorage.getItem('sleerace.set.v1') || '{}').tril;
    const af = await window.aftellen(false); g.hap.ev('crash', 60); await window.wacht(400); const stil = af.v.concat(window.leeg()); g.setAuto(true, true);
    aan.click(); await window.wacht(300); return { naUit, bewaard, stil, naAan: window.leeg(), S: g.S.tril }; });
  ok(r.naUit.length === 0 && r.stil.length === 0, 'Trillen op Uit: aftellen en crash trillen niet meer');
  ok(r.naAan.join(' ') === GOED && r.S === true, 'terug op Aan: je voelt meteen "goed"');
  ok(r.bewaard === false, 'de keuze wordt bewaard op het toestel'); }
{ // kopen in de winkel
  await P.evaluate(() => { window.__game.setAuto(true, true); });
  await P.reload(); await P.waitForFunction(() => window.__game && window.__game.view.quality().modellen !== 'laden', null, { timeout: 120000 });
  await P.evaluate(() => { window.__vib.length = 0; });
  await P.click('#shopBtn'); await P.waitForTimeout(500); await P.click('[data-buy="slee1"]'); await P.waitForTimeout(300);
  const een = await P.evaluate(() => window.__vib.slice()); await P.click('[data-buy="slee1"]'); await P.waitForTimeout(400);
  const twee = await P.evaluate(() => window.__vib.slice()), txt = await P.textContent('#shMsg');
  ok(een.length === 0 && twee.join(' ') === GOED, `kopen: de eerste tik (zeker?) trilt niet, de tweede wel: goed (${txt})`);
  await P.click('.shCard[data-id="slee0"] [data-wear]').catch(() => {}); await P.waitForTimeout(300);
  ok((await P.evaluate(() => window.__vib.length)) === 1, 'iets anders aantrekken of op knoppen tikken: geen trilling'); }
await P.context().close();

// ---- free ride: een doel halen
P = await device('android', '&taal=nl&p=vrij');
{ const r = await P.evaluate(async () => { const g = window.__game; const af = await window.aftellen(false); const doelen = g.vrij.list().map((x) => x.id); for (let i = 0; i < 6; i++) g.vrij.ev('jump'); await window.wacht(400); return { af: af.v, doelen, v: window.leeg(), pil: document.getElementById('doel').textContent }; });
  ok(r.doelen.includes('j6') && r.v.includes(GOED) && r.pil.startsWith('✓'), `free ride, doel gehaald (${r.pil}): goed`); }
await P.context().close();

// ---- Safari op iPhone: geen trilfunctie
P = await device('iphone', '&taal=nl&p=flachau');
{ const r = await P.evaluate(async () => { const g = window.__game; const af = await window.aftellen(false); g.hap.ev('crash', 5); g.hap.ask('goed'); await window.wacht(300); return { kan: g.hap.kan, rij: !!window.rij('Trillen'), rijen: document.querySelectorAll('#settings .seg').length, state: af.state }; });
  ok(r.kan === false && r.rij === false && r.state === 'race', `Safari op iPhone: geen rij "Trillen" bij Instellingen (${r.rijen} rijen) en het spel loopt gewoon`); }
await P.context().close();

// ---- de app (iOS met de Haptics-plugin)
P = await device('app', '&taal=en&p=flachau');
{ const r = await P.evaluate(async () => { const g = window.__game; const af = await window.aftellen(false); g.setAuto(true, true); await window.wacht(200); window.leeg(); g.hap.ev('crash', 5); await window.wacht(400); g.hap.ev('finish', 6); await window.wacht(300); return { soort: g.hap.soort, af: af.v, v: window.leeg(), rij: !!window.rij('Vibration'), knop: window.rij('Vibration') ? window.rij('Vibration').querySelector('button.sel').textContent : '' }; });
  ok(r.soort === 'app' && r.af.slice(0, 4).join(' ') === 'Haptics.impact:LIGHT Haptics.impact:LIGHT Haptics.impact:LIGHT Haptics.impact:MEDIUM', 'de app: aftellen gaat naar de Haptics-plugin (3 keer licht, dan middel)');
  ok(r.v.join(' ') === 'Haptics.impact:HEAVY Haptics.impact:MEDIUM Haptics.notification:SUCCESS', `de app: crash zwaar en middel, finish success (${r.v.join(' ')})`);
  ok(r.rij && r.knop === 'On', 'Engels: de rij heet "Vibration" en staat op On'); }
await P.context().close();

ok(errs.length === 0, 'geen fouten op de pagina' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
await browser.close(); srv.close();
console.log(fails.length ? `\n${fails.length} FOUT` : '\nalles ok'); process.exit(fails.length ? 1 : 0);
