// Zijaanzicht voor controle van de vorm: rijdt de speler (stuurautomaat) tot op een plek en tekent dan slee en piste van opzij.
// Gebruik: node test/side3d.mjs <map> "naam|vanaf s|tot s|zijafstand|camerahoogte|fov|snelheid km/u|d;..." [extra query]
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { serve3d } from './shot3d.mjs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
const out = process.argv[2] || 'side', shots = (process.argv[3] || '').split(';').filter(Boolean), extra = process.argv[4] || 'kw=2';
mkdirSync(out, { recursive: true });
const srv = serve3d(), url = `http://localhost:${srv.address().port}/?${extra}`;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1000, height: 600 } });
await page.addInitScript(() => { try { localStorage.setItem('sleerace.uitleg', '1'); } catch (e) {} });   // uitleg al gezien: het welkomvenster dekt anders de knoppen af
await page.goto(url);
await page.waitForFunction(() => window.__game && window.__game.view.quality().modellen !== 'laden', null, { timeout: 120000 });
for (const spec of shots) {
  const [name, s0, s1, side = 9, up = 1, fov = 35, kmh = 60, d = 0] = spec.split('|');
  const res = await page.evaluate(([s0, s1, side, up, fov, kmh, d]) => {
    const g = window.__game, p = g.player, V = g.view, THREE = V.three;
    g.setAuto(true); g.start(); g.tick(3.05);
    p.path = 0; p.s = s0; p.d = d; p.v = kmh / 3.6; p.h = 0; p.air = false;
    for (const r of g.R.racers) if (r !== p) r.s = Math.max(0, s0 - 200);
    for (let i = 0; i < 6000 && p.s < s1; i++) { g.tick(1 / 240); if (p.d !== d && !p.air) p.d = d; }
    g.tick(1 / 240);
    const P = g.W.paths[p.path], F = {}; P.at(p.s, F);
    const lx = Math.cos(F.th), lz = Math.sin(F.th), x = F.x + lx * p.d, z = F.z + lz * p.d;
    const cam = new THREE.PerspectiveCamera(fov, 1000 / 600, 0.1, 3000);
    cam.position.set(x + lx * side, F.y + p.h + up, z + lz * side); cam.lookAt(x, F.y + p.h + 0.6, z);
    V.render(g.R, 0); V.renderer.render(V.scene, cam);
    return { url: V.renderer.domElement.toDataURL('image/png'), s: +p.s.toFixed(1), h: +p.h.toFixed(2), air: p.air, kmh: +(p.v * 3.6).toFixed(0), mode: p.mode };
  }, [+s0, +s1, +side, +up, +fov, +kmh, +d]);
  writeFileSync(`${out}/${name}.png`, Buffer.from(res.url.split(',')[1], 'base64'));
  delete res.url; console.log(name, JSON.stringify(res));
}
await browser.close(); srv.close();
