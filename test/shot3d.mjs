// Headless controle van de 3D-proef (docs, na `node build3d.mjs`): laadt de pagina via een lokale server (de modellen zijn losse bestanden),
// zet de speler op een plek, rijdt even met de stuurautomaat en maakt een schermafbeelding. Software-render: traag, geen maat voor de iPad.
// Gebruik: node test/shot3d.mjs <map> "naam|s|seconden|optie;..." [BxH] [extra query]   optie: safe | short | none | finish | menu | pad1 (in de shortcut) | L, R, B (voet links, rechts, beide) | vrij (de anderen uit de weg)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
export function serve3d() {
  const root = process.cwd() + '/docs';
  return createServer((q, s) => {
    // zoals GitHub Pages: een map toont haar index.html, een onbekend adres toont 404.html (korte links zoals /vanlaer)
    const p = q.url.split('?')[0]; let f = root + (p.endsWith('/') ? p + 'index.html' : p);
    if (!p.includes('..') && !p.endsWith('/') && existsSync(f + '/index.html')) { s.statusCode = 301; s.setHeader('location', p + '/' + (q.url.includes('?') ? '?' + q.url.split('?')[1] : '')); return s.end(); }
    if (!existsSync(f) || p.includes('..')) { s.statusCode = 404; if (!existsSync(root + '/404.html') || /\.[a-z0-9]+$/i.test(p)) return s.end('niet gevonden'); f = root + '/404.html'; }
    s.setHeader('content-type', f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.webp') ? 'image/webp' : 'model/gltf-binary'); s.end(readFileSync(f));
  }).listen(0);
}
if (process.argv[1].endsWith('shot3d.mjs')) {
  const out = process.argv[2] || 'shots', shots = (process.argv[3] || '').split(';').filter(Boolean), [vw, vh] = (process.argv[4] || '1180x820').split('x').map(Number), extra = process.argv[5] || 'kw=2';
  mkdirSync(out, { recursive: true });
  const srv = serve3d(), url = `http://localhost:${srv.address().port}/?${extra}`;
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: vw, height: vh }, hasTouch: true });
  await page.addInitScript(() => { try { localStorage.setItem('sleerace.uitleg', '1'); } catch (e) {} });   // uitleg al gezien: het welkomvenster dekt anders de knoppen af
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && !/ReadPixels|GPU stall/.test(m.text()))) errs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  const t0 = Date.now(); await page.goto(url);
  await page.waitForFunction(() => window.__game && window.__game.view.quality().modellen !== 'laden', null, { timeout: 120000 });
  console.log('geladen in', Date.now() - t0, 'ms;', JSON.stringify(await page.evaluate(() => window.__game.view.quality())));
  for (const spec of shots) {
    const [name, s, secs, opt] = spec.split('|');
    const info = await page.evaluate(([s, secs, opt]) => {
      const g = window.__game, p = g.player;
      if (opt === 'menu') return { state: g.state };
      g.setAuto(true);
      g.start(); g.tick(3.05);
      if (opt === 'pad1') { p.path = 1; p.s = s; p.d = 0; p.v = 14; }
      else if (s > 0) { p.path = 0; p.s = s; p.d = 0; p.v = 14; }
      const dAt = /@(-?[\d.]+)/.exec(opt); if (dAt) p.d = Number(dAt[1]);   // optie@d: de slee op d meter van het midden zetten (bv. vrij@-4)
      if (/^(L|R|B|vrij)/.test(opt)) { for (const r of g.R.racers) if (r !== p) r.s = Math.max(0, p.s - 150); }   // de anderen uit de weg
      if (/^[LRB]$/.test(opt)) { g.setAuto(false); g.feet.l = opt !== 'R'; g.feet.r = opt !== 'L'; }
      if (opt === 'none') g.setAuto(false);
      if (opt === 'none') { for (let i = 0; i < 3000 && p.mode !== 'crash'; i++) g.tick(1 / 120); }
      if (opt === 'finish') { for (let i = 0; i < 20000 && g.state !== 'end'; i++) g.tick(1 / 120); }
      const n = Math.round(secs * 120); for (let i = 0; i < n; i++) g.tick(1 / 120);
      g.view.resetCamera();
      return { state: g.state, mode: p.mode, path: p.path, s: +p.s.toFixed(0), d: +p.d.toFixed(1), kmh: +(p.v * 3.6).toFixed(0), t: +p.time.toFixed(1), crashes: p.crashes };
    }, [Number(s), Number(secs), opt || 'safe']);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    await page.screenshot({ path: `${out}/${name}.png` });
    const ri = await page.evaluate(() => { const i = window.__game.view.renderer.info; return { driehoeken: i.render.triangles, opdrachten: i.render.calls }; });
    console.log(name, JSON.stringify(info), JSON.stringify(ri));
  }
  console.log(errs.length ? 'CONSOLE:\n' + errs.join('\n') : 'geen console-fouten');
  await browser.close(); srv.close();
}
