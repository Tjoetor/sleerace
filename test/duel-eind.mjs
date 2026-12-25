// Het eindscherm van een uitdaging (25 dec): wie van jullie twee won, staat bovenaan, alles past op één scherm (rechtop en liggend), en er springt niets overheen.
//   node build3d.mjs && node test/duel-eind.mjs [en]      (±30 s, FOTO=<map> voor beelden)
import { createRequire } from 'node:module'; import { createServer } from 'node:http'; import { readFileSync, existsSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), root = new URL('../docs', import.meta.url).pathname, EN = process.argv.includes('en'), FOTO = process.env.FOTO;
const type = { html: 'text/html; charset=utf-8', webp: 'image/webp', png: 'image/png' };
const srv = createServer((q, s) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; if (p.includes('..') || !existsSync(root + p)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', type[p.split('.').pop()] || 'model/gltf-binary'); s.end(readFileSync(root + p)); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let fout = 0; const ok = (v, wat) => { console.log(v ? 'ok   ' : 'FOUT ', wat); if (!v) fout++; }, MATEN = [[390, 844], [375, 667], [320, 568], [844, 390], [667, 375], [568, 320], [1024, 768], [768, 1024]];
// een vriend met een lange naam die sneller was (9 s) of trager (90 s) op een rit van enkele tellen
async function speel(naam, tijd) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: FOTO ? 1 : 0.5, locale: EN ? 'en-US' : 'nl-BE' });
  const n = 900, stap = 2884 / n, S = Array.from({ length: n }, (_, i) => Math.round((i + 1) * stap * 100) - Math.round(i * stap * 100)), g = { v: 1, k: 'boudepiste.2884', t: tijd, n, S, D: Array(n).fill(0), H: [0, -(n - 1)], F: [0, -(n - 1)], C: [] };
  await c.route(/workers\.dev|supabase|\/api\//, (r) => (/duel\/aaaaaaaa/.test(r.request().url()) ? r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify({ p: 'boost', naam, t: tijd, g, at: Date.now() }) }) : r.abort()));
  await c.routeWebSocket(/supabase|workers/, () => {});
  await c.addInitScript((taal) => {   // geen test in de ogen van het spel, want dan vraagt het geen naam
    Object.defineProperty(navigator, 'webdriver', { get: () => false }); const z = (k, v) => { if (localStorage.getItem(k) == null) localStorage.setItem(k, v); }, D = new Date(); z('sleerace.feestdag', '{"alle":1}'); z('sleerace.taal', taal);
    z('sleerace.rad', JSON.stringify({ d: D.getFullYear() * 1e4 + (D.getMonth() + 1) * 100 + D.getDate(), r: 1, b: 1, t: 1 })); const o = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => setTimeout(() => o(f), 60);
  }, EN ? 'en' : 'nl');
  const p = await c.newPage(), fouten = []; p.on('pageerror', (e) => fouten.push(e.message)); await p.goto(`http://localhost:${srv.address().port}/?p=boost&duel=aaaaaaaa&kw=0`);
  await p.waitForFunction(() => window.__game && !document.getElementById('splash') && !document.getElementById('eerst').classList.contains('hide'), null, { timeout: 60000 }); await p.evaluate(() => document.getElementById('eersteGo').click());
  await p.waitForFunction(() => __game.state !== 'menu' && !__game.bouwt, null, { timeout: 40000 });
  await p.evaluate(() => { window.banners = []; new MutationObserver(() => window.banners.push(document.getElementById('banner').textContent)).observe(document.getElementById('banner'), { childList: true, subtree: true, characterData: true }); const g = __game; for (let i = 0; i < 400; i++) g.tick(1 / 30); g.player.mode = 'race'; g.player.path = 0; g.player.s = g.W.sFinish - 5; g.player.v = 25; for (let i = 0; i < 150; i++) g.tick(1 / 30); });
  await p.waitForFunction(() => { __game.tick(1 / 30); return !document.getElementById('endScr').classList.contains('hide'); }, null, { timeout: 30000 }); await p.waitForTimeout(3600);
  const won = tijd > 20, kop = await p.innerText('#resPlace'), wil = won ? (EN ? 'YOU WIN!' : 'JIJ WINT!') : naam.toUpperCase() + (EN ? ' WINS!' : ' WINT!');
  ok(kop.replace(/\s+/g, ' ') === wil, `${won ? 'gewonnen' : 'verloren'}: bovenaan staat ${kop.replace(/\s+/g, ' ')}`);
  const ban = await p.evaluate(() => window.banners.join(' ')); if (!won) ok(!/GEWONNEN|WON!/.test(ban), 'aan de finish geen GEWONNEN! als je vriend sneller was');
  ok(!(await p.evaluate(() => [...document.querySelectorAll('.pop:not(.hide)')].map((e) => e.id).join())), 'geen venster over de uitslag'); ok((await p.innerText('#resNaamV')).includes(naam), await p.innerText('#resNaamV'));
  for (const [w, h] of MATEN) {
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(700);
    const m = await p.evaluate(() => { const r = (s) => { const e = document.querySelector(s), q = e && e.getBoundingClientRect(); return q && q.width ? q : null; }, mid = document.querySelector('#endScr .eMid'), k = r('#resPlace'), g = r('#again'), n = r('#resNaamGo'); return { over: mid.scrollHeight - mid.clientHeight, kop: k.left >= 0 && k.right <= innerWidth && k.top >= 0, naam: !!n && n.bottom <= innerHeight, knop: g.bottom <= innerHeight && g.right <= innerWidth, k: document.getElementById('endScr').className.replace(/\D+/g, '') }; });
    ok(m.over <= 1 && m.kop && m.naam && m.knop, `${w}x${h}: alles past (${JSON.stringify(m)})`); if (FOTO) await p.screenshot({ path: `${FOTO}/${won ? 'won' : 'kwijt'}-${w}x${h}.png` });
  }
  ok(!fouten.length, 'geen fouten op de pagina ' + fouten.join('; ')); await c.close();
}
await Promise.all([speel('Maximiliaan', 9), speel('Lars', 90)]);
await b.close(); srv.close(); console.log(fout ? fout + ' FOUT' : 'alles ok'); process.exit(fout ? 1 : 0);
