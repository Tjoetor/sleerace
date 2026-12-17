// Muziek nakijken zonder oren (na `node build.mjs 5`): elk stuk en elke stinger uitrekenen op een OfflineAudioContext (niet stil, niet
// overstuurd), de melodieën precies 8 maten, de knop Muziek in de instellingen, en de muziek die de spelstand volgt (menu, aftellen, race).
// Schrijft ook een voorproefje: /mnt/project-files/muziek/muziek-demo.wav (menu, aftellen, race met het slotstuk, finish).
// Gebruik vanuit de repo-map: node test/muziek.mjs [pad-voor-de-wav]
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import http from 'node:http';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
const WAV = process.argv[2] || '/mnt/project-files/muziek/muziek-demo.wav';
const html = readFileSync(new URL('../dist/index.html', import.meta.url));
const srv = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end(html); }).listen(0);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, hasTouch: true });
const errs = [], bad = []; page.on('pageerror', (e) => errs.push(e.message));
await page.goto(`http://localhost:${srv.address().port}/`);
await page.waitForFunction(() => window.__game);
const ok = (c, m) => { console.log((c ? 'ok  ' : 'x   ') + m); if (!c) bad.push(m); };

// 1. elk stuk apart uitrekenen
const cases = {
  'menu A/B': [[[0, 'play', 'menu']], 8],
  'menu klokkenspel (A2)': [[[0, 'play', 'menu', 16]], 6],
  aftellen: [[[0, 'play', 'count']], 3.2],
  'race A': [[[0, 'play', 'race']], 6],
  'race B': [[[0, 'play', 'race', 8]], 5],
  'race A2': [[[0, 'play', 'race', 16]], 5],
  'race C (break)': [[[0, 'play', 'race', 24]], 5],
  'race ronde 2 (hoger)': [[[0, 'play', 'race', 32]], 5],
  'race slotstuk (intensiteit 1)': [[[0, 'k', 1], [0, 'play', 'race']], 6],
  'stinger GO': [[[0, 'sting', 'go']], 2],
  'stinger finish 1e': [[[0, 'sting', 'win', 1]], 3],
  'stinger finish 2e': [[[0, 'sting', 'win', 2]], 3],
  'stinger finish 3e': [[[0, 'sting', 'win', 3]], 3],
  'stinger troost': [[[0, 'sting', 'conso']], 3],
};
const res = await page.evaluate(async (cases) => { const o = {}; for (const [n, [s, sec]] of Object.entries(cases)) o[n] = await window.__game.snd.music.render(s, sec, 22050); return o; }, cases);
for (const [n, r] of Object.entries(res)) {
  const quietSec = n.startsWith('stinger') ? 0 : r.perSec.filter((x) => x < 0.004).length;
  ok(!r.bad && r.peak > 0.04 && r.peak < 0.9 && r.rms > 0.006 && !quietSec, `${n.padEnd(30)} piek ${r.peak}  rms ${r.rms}  per s ${r.perSec.join(' ')}`);
}
ok(res['race slotstuk (intensiteit 1)'].rms > res['race A'].rms * 1.05, `het slotstuk klinkt voller dan het gewone stuk (${res['race slotstuk (intensiteit 1)'].rms} > ${res['race A'].rms})`);

// 2. melodieën: precies 8 maten van 16 stappen
const { THEME_INFO } = await import(new URL('../src/music.js', import.meta.url));
const wrong = [];
for (const [th, T] of Object.entries(THEME_INFO)) for (const [k, s] of Object.entries(T.sec)) { if (s.mel.length !== 128) wrong.push(`${th}.${k}: ${s.mel.length / 16} maten`); if (s.chords.length !== 8) wrong.push(`${th}.${k}: ${s.chords.length} akkoorden`); }
ok(!wrong.length, 'elke melodie is 8 maten met 8 akkoorden' + (wrong.length ? ': ' + wrong.join(', ') : ''));

// 3. in het spel: de knop Muziek en de muziek die de spelstand volgt
const info = () => page.evaluate(() => window.__game.snd.music.info());
ok(await page.evaluate(() => [...document.querySelectorAll('#settings .seg span')].some((s) => s.textContent === 'Muziek')), 'de instellingen hebben een rij Muziek');
ok((await info()).playing === null, 'voor de eerste aanraking speelt er nog niets');
await page.click('#helpBtn'); await page.click('#helpOk');   // eerste aanraking op het startscherm: de uitleg open en dicht (ze opent niet meer vanzelf: de coach leert het spel aan)
await page.waitForFunction(() => window.__game.snd.music.info().playing === 'menu', null, { timeout: 5000 }).catch(() => {});
ok((await info()).playing === 'menu', 'na de eerste aanraking speelt de menumuziek');
await page.click('.hub .race'); await page.click('#go');
await page.waitForTimeout(300);
ok((await info()).playing === 'count', 'tijdens het aftellen: de aanloop naar de race');
await page.evaluate(() => window.__game.setAuto(true));
await page.waitForFunction(() => window.__game.state === 'race', null, { timeout: 10000 });
await page.waitForTimeout(300);
ok((await info()).playing === 'race', 'na GO: de racemuziek');
await page.evaluate(() => { window.__game.snd.music.setOn(false); });
ok(!(await info()).live && await page.evaluate(() => localStorage.getItem('sleerace.muziek')) === 'uit', 'Muziek uit zwijgt en wordt bewaard op het toestel');
await page.evaluate(() => { window.__game.snd.music.setOn(true); });
await page.waitForTimeout(200);
ok((await info()).playing === 'race', 'Muziek weer aan: de race speelt verder');
await page.evaluate(() => { window.__game.snd.setOn(false); });
ok(!(await info()).live, 'met GELUID: UIT zwijgt ook de muziek');
await page.evaluate(() => { window.__game.snd.setOn(true); });
// finish: snel naar de streep
await page.evaluate(() => { const g = window.__game, p = g.player; p.s = g.W.sFinish - 3; p.path = 0; });
await page.waitForFunction(() => window.__game.state === 'end', null, { timeout: 10000 }).catch(() => {});
await page.waitForTimeout(200);
ok((await info()).playing === null && (await page.evaluate(() => window.__game.state)) === 'end', 'bij de finish stopt de racemuziek (de stinger klinkt)');
await page.waitForFunction(() => window.__game.snd.music.info().playing === 'menu', null, { timeout: 8000 }).catch(() => {});
ok((await info()).playing === 'menu', 'na de stinger weer de menumuziek');

// 4. voorproefje als wav: menu, aftellen, GO, race (slotstuk vanaf 20 s), finish
const demo = await page.evaluate(() => window.__game.snd.music.render([[0, 'play', 'menu'], [10, 'play', 'count'], [13, 'play', 'race'], [13, 'sting', 'go'],
  [19, 'k', 0.5], [20.5, 'k', 1], [24, 'play', null], [24, 'sting', 'win', 1]], 27, 44100, true));
const pcm = Buffer.from(demo.pcm, 'base64'), hdr = Buffer.alloc(44);
hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + pcm.length, 4); hdr.write('WAVE', 8); hdr.write('fmt ', 12); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(1, 22);
hdr.writeUInt32LE(44100, 24); hdr.writeUInt32LE(88200, 28); hdr.writeUInt16LE(2, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(pcm.length, 40);
// de muziek staat in het spel op 0,3 (onder de effecten); het voorproefje luider (piek 0,9), zodat je het goed hoort
const up = 0.9 / demo.peak; for (let i = 0; i < pcm.length; i += 2) pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(pcm.readInt16LE(i) * up))), i);
mkdirSync(dirname(WAV) + '/', { recursive: true }); writeFileSync(WAV, Buffer.concat([hdr, pcm]));
ok(demo.peak < 0.9 && demo.rms > 0.01, `voorproefje ${WAV} (${(pcm.length / 88200).toFixed(1)} s, piek in het spel ${demo.peak}, per s ${demo.perSec.join(' ')})`);

ok(!errs.length, errs.length ? 'paginafouten: ' + errs.join(' | ') : 'geen paginafouten');
console.log(bad.length ? `FOUT: ${bad.length} punt(en)` : 'alles ok');
await browser.close(); srv.close(); process.exit(bad.length ? 1 : 0);
