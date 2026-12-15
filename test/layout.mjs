// Opmaak nakijken op echte schermmaten (na `node build3d.mjs`): elk scherm op iPhone en iPad liggend (en staand voor het welkomscherm),
// met een schermafbeelding en een automatische controle: valt er iets buiten beeld, overlappen knoppen elkaar, is een knop kleiner dan 44 pt,
// of wordt tekst afgeknipt? Gebruik: node test/layout.mjs [uitmap] [maat,maat,...]   maat = naam (se, i15, i15bar, ipad, mini, ipad43)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const out = process.argv[2] || '/tmp/lay';
const ALL = { se: [667, 375], i15: [852, 393], i15bar: [696, 323], ipad: [1180, 820], mini: [1133, 744], ipad43: [1024, 768] };
const SIZES = (process.argv[3] || Object.keys(ALL).join(',')).split(',');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const srv = serve3d(), base = `http://localhost:${srv.address().port}/`;
const problems = [];
// De controle in de pagina: alles wat zichtbaar is binnen de open laag (een venster als dat open is, anders het scherm).
function check(layerSel) {
  const vw = innerWidth, vh = innerHeight, res = [];
  const layer = layerSel ? document.querySelector(layerSel) : document.body;
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; for (let n = e; n; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false; } return true; };
  const scroller = (e) => { for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) { const cs = getComputedStyle(n); if (/(auto|scroll)/.test(cs.overflowX + cs.overflowY) && (n.scrollWidth > n.clientWidth + 1 || n.scrollHeight > n.clientHeight + 1)) return n; } return null; };
  const name = (e) => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/)[0] : '')) + (e.textContent.trim() ? ' "' + e.textContent.trim().slice(0, 18) + '"' : '');
  const els = [...layer.querySelectorAll('*')].filter((e) => !['CANVAS', 'svg', 'path', 'circle', 'g', 'rect', 'text', 'line', 'polyline', 'ellipse', 'STYLE', 'SCRIPT'].includes(e.tagName) && !e.closest('svg') && vis(e));
  const taps = els.filter((e) => e.matches('button, input, .pk, [data-c], [data-id]') && !e.closest('#tune'));
  for (const e of els) {
    const r = e.getBoundingClientRect(), sc = scroller(e);
    if (sc) { const s = sc.getBoundingClientRect(); if (r.right < s.left || r.left > s.right || r.bottom < s.top || r.top > s.bottom) continue; }
    if (!sc && (r.left < -1 || r.top < -1 || r.right > vw + 1 || r.bottom > vh + 1)) res.push(`buiten beeld: ${name(e)} (${r.left | 0},${r.top | 0} ${r.width | 0}x${r.height | 0})`);
    const cs = getComputedStyle(e);
    if (e.children.length === 0 && e.textContent.trim() && (e.scrollWidth > e.clientWidth + 2 && cs.overflowX !== 'visible')) res.push(`tekst afgeknipt: ${name(e)}`);
  }
  for (const e of taps) { const r = e.getBoundingClientRect(); if (r.height < 43.5 || r.width < 43.5) res.push(`klein (${r.width | 0}x${r.height | 0}): ${name(e)}`); }
  for (let i = 0; i < taps.length; i++) for (let j = i + 1; j < taps.length; j++) {
    const a = taps[i], b = taps[j]; if (a.contains(b) || b.contains(a)) continue;
    const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(), w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
    if (w > 2 && h > 2) res.push(`overlap: ${name(a)} en ${name(b)}`);
  }
  const sc = layer.querySelector('.card'); if (sc && layerSel && sc.scrollHeight > sc.clientHeight + 2) res.push('venster scrolt (' + sc.scrollHeight + ' > ' + sc.clientHeight + ')');
  return res;
}
const ready = (page) => page.waitForFunction(() => window.__game && window.__game.view.quality().modellen !== 'laden', null, { timeout: 180000 });
const frame = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function newPage(w, h, real) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  await ctx.addInitScript((real) => {
    if (real) { Object.defineProperty(navigator, 'webdriver', { get: () => false }); return; }
    try { localStorage.setItem('sleerace.uitleg', '1'); localStorage.setItem('sleerace.gast', '1'); localStorage.setItem('sleerace.naam', 'Viktor'); localStorage.setItem('sleerace.winkel.gast', JSON.stringify({ pts: 340 })); } catch (e) {}
  }, real);
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/supabase|ERR_TUNNEL|net::/.test(m.text())) errs.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  return { ctx, page, errs };
}
for (const sz of SIZES) {
  const [w, h] = ALL[sz], dir = `${out}/${sz}`; mkdirSync(dir, { recursive: true });
  const shot = async (page, n, layer) => { await frame(page); await page.screenshot({ path: `${dir}/${n}.png` }); const r = await page.evaluate(check, layer || null); for (const x of r) problems.push(`${sz} ${n}: ${x}`); console.log(`${sz} ${n}: ${r.length ? r.join('; ') : 'ok'}`); };
  // solo: startscherm, vensters, race, eindscherm, kampioenschap
  {
    const { ctx, page, errs } = await newPage(w, h, false);
    await page.goto(base + '?kw=0&account=nep&p=boost'); await ready(page); await page.waitForTimeout(400);
    await shot(page, '01-start', '#startScr');
    await page.evaluate(() => { document.getElementById('pistes').scrollLeft = 99999; }); await shot(page, '02-start-pistes-rechts', '#startScr');
    await page.evaluate(() => { document.getElementById('pistes').scrollLeft = 0; });
    await page.click('#helpBtn'); await shot(page, '03-help', '#helpPop'); await page.click('#helpOk');
    await page.click('#setBtn'); await shot(page, '04-instellingen', '#setPop'); await page.click('#setOk');
    await page.click('#shopBtn'); await page.waitForTimeout(500); await shot(page, '05-winkel', '#shopPop'); await page.click('#shopClose');
    await page.click('#meChip'); await shot(page, '06-naam', '#mePop'); await page.click('#meOk');
    await page.click('#cupBtn'); await shot(page, '07-kampioenschap', '#cupPop');
    await page.click('[data-c="sneeuw"]'); await page.waitForTimeout(300); await shot(page, '08-bekerbalk', '#startScr');
    await page.evaluate(() => { const g = window.__game, p = g.player; g.setAuto(true); g.start(); g.tick(3.05); for (let i = 0; i < 120 * 25; i++) g.tick(1 / 120); });
    await page.waitForTimeout(300); await shot(page, '09-race', '.hud');
    await page.evaluate(() => { const g = window.__game; for (let i = 0; i < 60000 && g.state !== 'end'; i++) g.tick(1 / 120); for (let i = 0; i < 400; i++) g.tick(1 / 120); });
    await page.waitForSelector('#endScr:not(.hide)', { timeout: 20000 }); await shot(page, '10-eind-beker', '#endScr');
    // gewone race: beker stoppen via de balk is niet nodig; nieuwe pagina zonder beker
    await page.evaluate(() => { localStorage.removeItem('sleerace.beker'); });
    await page.goto(base + '?kw=0&account=nep&p=boost'); await ready(page);
    if (await page.isVisible('#cupBar')) await page.evaluate(() => { const l = document.querySelector('#cupBar .link'); if (l) l.click(); });
    await page.evaluate(() => { const g = window.__game; g.setAuto(true); g.start(); for (let i = 0; i < 60000 && g.state !== 'end'; i++) g.tick(1 / 120); for (let i = 0; i < 400; i++) g.tick(1 / 120); });
    await page.waitForSelector('#endScr:not(.hide)', { timeout: 20000 }); await shot(page, '11-eind', '#endScr');
    if (errs.length) problems.push(`${sz} solo fouten: ${errs.join(' | ')}`);
    await ctx.close();
  }
  // online: lobby en kamerkeuze
  {
    const { ctx, page, errs } = await newPage(w, h, false);
    await page.goto(base + '?kw=0&account=nep&k=TEST&lokaal=1'); await ready(page); await page.waitForTimeout(800);
    await shot(page, '12-lobby', '#startScr');
    await page.click('#roomOther'); await shot(page, '13-kamers', '#roomPop'); await page.click('#roomClose');
    if (errs.length) problems.push(`${sz} online fouten: ${errs.join(' | ')}`);
    await ctx.close();
  }
}
// staand: welkom (gast) zoals een echte telefoon, met een gedeelde link
{
  const dir = `${out}/staand`; mkdirSync(dir, { recursive: true });
  const { ctx, page, errs } = await newPage(390, 664, true);
  await page.goto(base + '?kw=0&account=nep&k=TESTKAMER1'); await page.waitForSelector('#acWelkom:not(.hide)'); await page.waitForTimeout(300);
  await page.screenshot({ path: `${dir}/20-welkom.png` }); let r = await page.evaluate(check, '#acct'); for (const x of r) problems.push(`staand welkom: ${x}`); console.log('staand welkom: ' + (r.join('; ') || 'ok'));
  await page.evaluate(() => { document.getElementById('acToLogin').classList.remove('hide'); }); await page.click('#acToLogin'); await page.waitForTimeout(200); await page.screenshot({ path: `${dir}/21-inloggen.png` }); r = await page.evaluate(check, '#acct'); for (const x of r) problems.push(`staand inloggen: ${x}`); console.log('staand inloggen: ' + (r.join('; ') || 'ok'));
  await page.click('#acLogin .acBack'); await page.click('#acToNew'); await page.waitForTimeout(200); await page.screenshot({ path: `${dir}/22-nieuw.png` }); r = await page.evaluate(check, '#acct'); for (const x of r) problems.push(`staand nieuw: ${x}`); console.log('staand nieuw: ' + (r.join('; ') || 'ok'));
  if (errs.length) problems.push(`staand fouten: ${errs.join(' | ')}`);
  await ctx.close();
}
console.log(problems.length ? `\n${problems.length} punten:\n` + problems.join('\n') : '\nalles ok');
await browser.close(); srv.close();
