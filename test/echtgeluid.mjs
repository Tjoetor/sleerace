// Echte geluiden, stemmen en muziek (ElevenLabs, 23 dec): liggen ze klaar vóór de eerste aanraking, laden ze per piste (25 dec, src/klanken.js), en vervangen ze de doorlopende lagen? (na `node build3d.mjs`)
// Gebruik vanuit de repo-map: node test/echtgeluid.mjs
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import http from 'node:http';
import { ALTIJD } from '../src/klanken.js';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
const root = new URL('../docs/', import.meta.url).pathname, type = { html: 'text/html', js: 'text/javascript', mp3: 'audio/mpeg', glb: 'model/gltf-binary', png: 'image/png', json: 'application/json', webp: 'image/webp', jpg: 'image/jpeg', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = root + p; if (!existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': type[p.split('.').pop()] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 430, height: 900 }, hasTouch: true });
await page.routeWebSocket(/.*/, () => {});
const errs = [], bad = []; page.on('pageerror', (e) => errs.push(e.message));
const ok = (c, m) => { console.log((c ? 'ok  ' : 'x   ') + m); if (!c) bad.push(m); };
const vraag = []; page.on('request', (q) => { const m = /assets\/((?:geluid|stem|muziek)\/[^?]+)\.mp3/.exec(q.url()); if (m) vraag.push(m[1]); });
await page.goto(`http://localhost:${srv.address().port}/?piste=boost`);
await page.waitForFunction(() => window.__game && window.__game.snd.sfx, null, { timeout: 60000 });
const wacht = (f, arg, ms = 30000) => page.waitForFunction(f, arg, { timeout: ms }).then(() => true, () => false);
await wacht(() => performance.getEntriesByType('resource').filter((r) => /assets\/(geluid|stem|muziek)\//.test(r.name) && r.responseEnd).length > 100);
const vroeg = vraag.length; ok(vroeg >= ALTIJD.length + 26 + 2 && vroeg < 140, `vóór de eerste aanraking liggen de gewone geluiden, stemmen en muziek al klaar (${vroeg} bestanden)`);
await page.evaluate(() => window.__game.snd.unlock());
const n = ALTIJD.length; await wacht((n) => window.__game.snd.echt() >= n, n);
const stand = () => page.evaluate(() => { const g = window.__game; return { echt: g.snd.echt(), sfx: g.snd.sfx(), stem: g.snd.voices(), piste: g.PISTE }; });
let st = await stand(); const gewoon = ALTIJD.filter((x) => !x.startsWith('loop-'));
ok(gewoon.every((x) => st.sfx.includes(x)) && st.echt >= n, `alle ${n} gewone geluiden zijn er (${st.echt} met die van ${st.piste})`);
await wacht(() => window.__game.snd.voices().length >= 26); st = await stand(); ok(st.stem.length === 26, `de 26 kinderstemmen zijn er (${st.stem.length})`);
await wacht(() => window.__game.snd.music.info().files.length >= 4); const dubbel = vraag.filter((x, i) => vraag.indexOf(x) !== i); ok(!dubbel.length, 'niets wordt twee keer gevraagd' + (dubbel.length ? ': ' + dubbel.slice(0, 6).join(' ') : ''));
// een andere piste: haar eigen geluiden komen erbij, die van de vorige gaan weg
await page.evaluate(() => window.__game.wissel('circus', false)); await wacht(() => window.__game.PISTE === 'circus' && !window.__game.bouwt); const c = await wacht(() => window.__game.snd.sfx().includes('dier:neus')); const naC = await stand();
ok(c, `op circus zijn er ${naC.echt - n} eigen geluiden bij (${naC.sfx.filter((x) => !ALTIJD.includes(x)).slice(0, 6).join(' ')} ...)`);
await page.evaluate(() => window.__game.wissel('boost', false)); await wacht(() => window.__game.PISTE === 'boost' && !window.__game.bouwt); await page.waitForTimeout(800); const naB = await stand();
ok(!naB.sfx.includes('dier:neus') && naB.sfx.length <= st.sfx.length + 2, `terug op boost zijn die weg (${naB.echt} geluiden)`);
// een geluid dat niet op de lijst van de piste staat: de eerste keer het oude geluid, daarna het echte
await page.evaluate(() => window.__game.snd.ev('hoos')); ok(await wacht(() => window.__game.snd.sfx().includes('hoos')), 'een geluid dat niet op de lijst staat, komt er alsnog bij');
// het kerstmanpak: zijn stem komt pas als je het draagt
ok(!vraag.some((x) => x.includes('kerst-')), 'zonder kerstmanpak geen kerstman geladen'); await page.evaluate(() => window.__game.snd.setSanta(true)); ok(await wacht(() => window.__game.snd.voices().filter((x) => x.startsWith('kerst-')).length === 4), 'met het pak aan zijn de vier kreten van de kerstman er'); await page.evaluate(() => window.__game.snd.setSanta(false));
const fout = await page.evaluate(() => { try { for (const e of ['munt', 'jump', 'boost', 'crash', 'finish', 'use:thermos', 'nietsbestaand']) window.__game.snd.ev(e); return null; } catch (e) { return e.message; } });
ok(!fout, 'geluiden afspelen geeft geen fout' + (fout ? ': ' + fout : ''));
// elk geluid moet te spelen zijn: één verkeerde klinker in dier:rinus zette tot 25 dec het hele spel stil zodra je het rendier ving
const alle = await page.evaluate(async () => { const g = window.__game, s = g.snd, l = s.names(), uit = [], teken = g.view.render; g.view.render = () => {};   // zonder beeld gaat dit veel vlugger
  for (let i = 0; i < l.length; i += 8) await Promise.all(l.slice(i, i + 8).map(async (n) => { try { const r = await s.probe(n); if (!(r && r.peak > 0)) uit.push(n + ' (stil)'); } catch (e) { uit.push(n + ': ' + e.message); } }));
  g.view.render = teken; return { n: l.length, uit }; });
ok(alle.n > 300 && !alle.uit.length, `alle ${alle.n} geluiden zijn te spelen${alle.uit.length ? ': ' + alle.uit.slice(0, 12).join(' | ') : ''}`);
await page.waitForFunction(() => window.__game.snd.music.info().files.length >= 4, null, { timeout: 30000 }).catch(() => {});
const mi = await page.evaluate(() => window.__game.snd.music.info());
ok(mi.files.length === 4, `de vier muziekstukken geladen (${mi.files.join(', ')})`);
ok(!mi.on || mi.file === 'menu' || mi.want !== 'menu', `in het menu speelt de echte menumuziek (${JSON.stringify(mi)})`);
const seen = new Set();
await page.evaluate(() => { window.__game.setAuto(true); window.__game.start(); });
for (let i = 0; i < 160; i++) { await page.waitForTimeout(250); const st = await page.evaluate(() => [window.__game.state, window.__game.snd.music.info().file]); seen.add(st.join(':')); if (st[0] === "race" && seen.size > 1 && i > 40) break; }
ok(seen.has('race:race') && ![...seen].some((x) => x.startsWith('race:') && x !== 'race:race'), `in de race speelt de echte racemuziek (${[...seen].join(' ')})`);
// één fout in een beeld mag het spel niet stilzetten, en ze meldt zich hoogstens drie keer
const gaat = await page.evaluate(async () => { const g = window.__game, o = g.snd.frame; let n = 0; g.snd.frame = () => { n++; throw new Error('proef'); }; const s = g.player.s; await new Promise((k) => setTimeout(k, 2500)); g.snd.frame = o; return { n, m: g.player.s - s, staat: g.state }; });
const proef = errs.filter((e) => /proef/.test(e)).length; errs.splice(0, errs.length, ...errs.filter((e) => !/proef/.test(e))); ok(gaat.n > 3 && proef === 3, `na ${gaat.n} fouten loopt het spel gewoon door (${gaat.staat}), en ${proef} keer gemeld`);
ok(!errs.length, 'geen fouten op de pagina' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
await browser.close(); srv.close();
process.exit(bad.length ? 1 : 0);
