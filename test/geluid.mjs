// Geluid nakijken zonder oren (na `node build.mjs 5`): komt er pas geluid na een aanraking, klinkt elk kort geluid (niet stil, niet overstuurd,
// niet te lang), volgen de doorlopende lagen de race, en werkt de knop GELUID: AAN/UIT. Hoe het klinkt, kan alleen een mens beoordelen.
// Gebruik vanuit de repo-map: node test/geluid.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import http from 'node:http';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
const html = readFileSync(new URL('../dist/index.html', import.meta.url));
const srv = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end(html); }).listen(0);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, hasTouch: true });
await page.addInitScript(() => { try { localStorage.setItem('sleerace.uitleg', '1'); } catch (e) {} });   // uitleg al gezien: het welkomvenster dekt anders de knoppen af
const errs = [], bad = []; page.on('pageerror', (e) => errs.push(e.message));
await page.goto(`http://localhost:${srv.address().port}/`);
await page.waitForFunction(() => window.__game);
const ok = (c, m) => { console.log((c ? 'ok  ' : 'x   ') + m); if (!c) bad.push(m); };

ok(await page.evaluate(() => window.__game.snd.state()) === 'geen', 'voor de eerste aanraking is er nog geen geluid gestart');
const names = await page.evaluate(() => window.__game.snd.names());
const res = await page.evaluate(async (names) => { const o = {}; for (const n of names) o[n] = await window.__game.snd.probe(n); return o; }, names);
const weak = names.filter((n) => !(res[n].peak >= 0.04)), loud = names.filter((n) => res[n].peak > 0.8), long = names.filter((n) => res[n].sec > 2.3);
ok(!weak.length && !loud.length && !long.length, `${names.length} korte geluiden uitgerekend: geen stil (${weak.join(',') || '-'}), geen overstuurd (${loud.join(',') || '-'}), geen langer dan 2,3 s (${long.join(',') || '-'})`);
console.log('    luidste: ' + names.slice().sort((a, b) => res[b].peak - res[a].peak).slice(0, 5).map((n) => `${n} ${res[n].peak}`).join(', ') + ' · stilste: ' + names.slice().sort((a, b) => res[a].peak - res[b].peak).slice(0, 5).map((n) => `${n} ${res[n].peak}`).join(', '));
// elke gebeurtenis waar main.js een melding voor toont, heeft een geluid (op de pure meldingen na)
const src = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8'), evs = [...src.matchAll(/ev === '([a-zA-Z]+)'/g)].map((m) => m[1]);
const missing = [...new Set(evs)].filter((e) => !names.includes(e));
console.log('    gebeurtenissen zonder eigen geluid: ' + (missing.join(', ') || 'geen'));

await page.click('.hub .race'); await page.click('#go');   // de eerste aanraking: start de race en het geluid
await page.waitForFunction(() => window.__game.snd.state() === 'running', null, { timeout: 5000 }).catch(() => {});
ok(await page.evaluate(() => window.__game.snd.state()) === 'running', 'na een tik op START loopt het geluid');
await page.evaluate(() => window.__game.setAuto(true));
await page.waitForFunction(() => window.__game.state === 'race' && window.__game.player.v > 12, null, { timeout: 60000 });
await page.waitForTimeout(600);
const racing = await page.evaluate(() => window.__game.snd.levels());
ok(racing.wind > 0.005 && racing.glide > 0.01 && racing.rumble === 0, `tijdens het rijden hoor je wind en glijden, geen lawine (${JSON.stringify(racing)})`);
await page.evaluate(() => { const p = window.__game.player; p.av = p.s - 8; p.avDone = true; p.rockT = 99; });
await page.waitForTimeout(500);
const chased = await page.evaluate(() => window.__game.snd.levels());
ok(chased.rumble > 0.2, `met de lawine op 8 m rommelt het (${chased.rumble})`);
ok(await page.evaluate(() => { const g = window.__game; g.snd.ev('crash'); g.snd.ev('use:ster'); g.snd.ev('bestaat-niet'); return true; }), 'korte geluiden afspelen geeft geen fout, ook niet voor een onbekende naam');
await page.evaluate(() => { window.__game.snd.setOn(false); });
await page.waitForTimeout(300);
ok(await page.evaluate(() => !window.__game.snd.isOn() && localStorage.getItem('sleerace.geluid') === 'uit'), 'GELUID: UIT wordt bewaard op het toestel');
await page.evaluate(() => { window.__game.snd.setOn(true); });
ok(!errs.length, errs.length ? 'paginafouten: ' + errs.join(' | ') : 'geen paginafouten');
console.log(bad.length ? `FOUT: ${bad.length} punt(en)` : 'alles ok');
await browser.close(); srv.close(); process.exit(bad.length ? 1 : 0);
