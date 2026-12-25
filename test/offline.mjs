// Bewaren op het toestel (25 dec, src/sw.js en src/onthoud.js): snel openen, altijd de nieuwste versie, en spelen zonder internet. Met een eigen server die doet als GitHub (merktekens die per server een paar seconden schelen) en alles telt.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
const { chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) process.exitCode = 1; }, slaap = (ms) => new Promise((k) => setTimeout(k, ms));
const SOORT = { html: 'text/html; charset=utf-8', js: 'text/javascript', webp: 'image/webp', png: 'image/png', json: 'application/json', glb: 'model/gltf-binary', mp3: 'audio/mpeg', woff2: 'font/woff2' };
let site = { tijd: 0x6b2dbc1b, anders: {} }, log = [], traag = 0, stuk = 0;   // anders = bestanden die de "nieuwe versie" vervangt
const srv = createServer(async (q, r) => {
  const u = new URL(q.url, 'http://x'), p = decodeURIComponent(u.pathname).replace(/^\/spel\//, '') || 'index.html', f = 'docs/' + p;
  if (!u.pathname.startsWith('/spel/') || !(p in site.anders || existsSync(f))) { r.writeHead(404); r.end(); return; }
  const b = site.anders[p] || readFileSync(f), kop = { 'content-type': SOORT[p.split('.').pop()] || 'application/octet-stream', etag: `W/"${(site.tijd + (Math.random() < 0.5 ? 0 : 2)).toString(16)}-${b.length.toString(16)}"`, 'cache-control': 'max-age=600', 'content-length': b.length };
  log.push([q.method, p, q.method === 'HEAD' ? 0 : b.length]); if (traag) await slaap(traag);
  if (stuk && p === 'index.html' && q.method === 'GET') { r.writeHead(200, kop); r.write(b.subarray(0, b.length >> 1)); setTimeout(() => r.destroy(), 200); return; }   // de verbinding valt halverwege weg
  r.writeHead(200, kop); r.end(q.method === 'HEAD' ? undefined : b);
});
await new Promise((k) => srv.listen(0, k)); const poort = srv.address().port, base = `http://localhost:${poort}/spel/`;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
await ctx.addInitScript(() => {
  window.ONTHOUD = 1; const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => setTimeout(() => raf(f), 60);   // rustig aan voor de processor
  if (!localStorage['sleerace.naam']) { localStorage['sleerace.naam'] = 'Vik'; localStorage['sleerace.gast'] = '1'; localStorage['sleerace.gereden'] = JSON.stringify({ boost: 1, bob: 1 }); localStorage['sleerace.coach'] = JSON.stringify({ klaar: 1 }); }
});
const page = await ctx.newPage(), errs = []; page.on('pageerror', (e) => errs.push(e.message));
const klaar = () => page.waitForFunction(() => window.__game && !document.getElementById('splash'), null, { timeout: 60000 });
const open = async (q = '?kw=0&taal=nl') => { log = []; const t = Date.now(); await page.goto(base + q); await klaar(); return Date.now() - t; };
const doos = () => page.evaluate(async () => { const c = await caches.open('sleddor-1'); return (await c.keys()).map((q) => new URL(q.url)).map((u) => decodeURIComponent(u.pathname.replace('/spel/', '')) + u.search); });
const som = (b) => createHash('sha256').update(b).digest('hex').slice(0, 8), mb = () => (log.reduce((n, x) => n + x[2], 0) / 1e6).toFixed(1) + ' MB', kreeg = (p) => log.filter((x) => x[1] === p && x[0] === 'GET').length;

// 1. de eerste keer: gewoon via internet, en daarna op een rustig moment bewaren
let ms = await open(); const eerst = mb(); console.log(`     eerste keer: ${ms} ms, ${log.length} vragen, ${eerst}`);
await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 30000 }); log = [];
let l = []; for (let i = 0; i < 60; i++) { await slaap(1500); const n = await doos(); if (n.length === l.length && n.length > 100) break; l = n; }
ok(l.includes('') && l.includes('lijst') && l.some((x) => x.startsWith('assets/geluid/')) && l.some((x) => x.startsWith('assets/kid2_hi')) && l.filter((x) => /-k\.webp/.test(x)).length > 90, `in het menu bewaard: de pagina en ${l.length - 2} bestanden (${mb()})`);
ok(!l.some((x) => x.includes('/kid_') || x.startsWith('assets/pistes/')), 'de oude figuren niet, en de plaatjes van alle pistes pas na zes pistes');

// 2. opnieuw openen: enkel de vraag of er iets nieuws is
ms = await open(); console.log(`     tweede keer: ${ms} ms, ${log.length} vragen, ${mb()}`);
ok(log.filter((x) => x[1] === 'index.html').every((x) => x[0] === 'HEAD') && log.filter((x) => x[1].startsWith('assets/') && l.some((y) => y.startsWith(x[1]))).length === 0, 'zelfde versie: niets opnieuw gehaald, ook als een andere server een ander merkteken geeft');

// 3. een nieuwe versie staat online: die krijg je meteen, en enkel wat veranderde wordt opnieuw gehaald
const html = readFileSync('docs/index.html', 'utf8'), slee = 'assets/fonts/rubik.woff2', nieuw = Buffer.concat([readFileSync('docs/' + slee), Buffer.from('x')]);
site = { tijd: site.tijd + 4000, anders: { 'index.html': Buffer.from(html.replace(`"${slee}":"${som(readFileSync('docs/' + slee))}"`, `"${slee}":"${som(nieuw)}"`).replace('<title>Sleddor</title>', '<title>Sleddor nieuw</title>')), [slee]: nieuw } };
await open('?kw=0&taal=nl&ref=x'); ok(await page.title() === 'Sleddor nieuw' && page.url().endsWith('?kw=0&taal=nl&ref=x'), 'nieuwe versie: meteen te zien, en het adres blijft staan');
await slaap(1500); l = await doos(); ok(kreeg(slee) >= 1 && log.filter((x) => x[0] === 'GET' && x[1].startsWith('assets/') && !/-[pl]\.webp$/.test(x[1])).every((x) => x[1] === slee) && l.filter((x) => x.startsWith(slee)).join() === `${slee}?h=${som(nieuw)}`, `enkel het bestand dat veranderde kwam opnieuw binnen (${mb()})`);

// 4. de verbinding valt weg halverwege een nieuwe versie: wat er staat, blijft heel
site = { tijd: site.tijd + 4000, anders: { ...site.anders, 'index.html': Buffer.from(html.replace('<title>Sleddor</title>', '<title>Sleddor derde</title>')) } }; stuk = 1;
await page.goto(base + '?kw=0&taal=nl').catch(() => {}); await slaap(1500); stuk = 0;
const heel = await page.evaluate(async () => { const r = await (await caches.open('sleddor-1')).match('/spel/'); const t = await r.text(); return [/<\/html>\s*$/.test(t), /<title>(.*?)</.exec(t)[1]]; }); ok(heel[0] && heel[1] === 'Sleddor nieuw', 'halve download wordt niet bewaard');

// 5. heel traag internet: na 2,5 seconden opent wat er al staat
traag = 6000; let t0 = Date.now(); await page.goto(base + '?kw=0&taal=nl', { waitUntil: 'commit' }); t0 = Date.now() - t0; ok(t0 > 2000 && t0 < 4500, `traag internet: de pagina is er na ${t0} ms`); traag = 0; await klaar();
await slaap(7000); ok((await page.evaluate(async () => /<title>(.*?)</.exec(await (await (await caches.open('sleddor-1')).match('/spel/')).text())[1])) === 'Sleddor derde', 'en de nieuwe versie ligt klaar voor de volgende keer');

// 6. geen internet: openen, een piste kiezen en racen
await new Promise((k) => { srv.close(k); srv.closeAllConnections(); });
errs.length = 0; const uit = []; page.on('requestfailed', (q) => uit.push(q.url().replace(base, ''))); t0 = Date.now(); await page.goto(base + '?kw=0&taal=nl'); await klaar();
ok(await page.title() === 'Sleddor derde', `zonder internet: het spel opent (${Date.now() - t0} ms)`);
await page.screenshot({ path: '/tmp/offline-menu.png' }); await page.click('#go'); const reed = await page.waitForFunction(() => window.__game.state === 'race' && window.__game.player.v > 6, null, { timeout: 110000 }).then(() => true, () => false);
ok(reed, 'zonder internet: racen lukt'); await page.screenshot({ path: '/tmp/offline-race.png' });
const mis = [...new Set(uit)].filter((x) => x.startsWith('assets/')); console.log('     niet gevonden zonder internet:', mis.join(' ') || 'niets'); ok(!mis.some((x) => !/start\/.*-[pl]\.webp/.test(x)), 'zonder internet ontbreekt hoogstens een groot beeld van het startscherm');
ok(errs.length === 0, 'geen fouten in de pagina ' + errs.slice(0, 3).join(' | '));
await browser.close();
