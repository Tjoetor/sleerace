// 3D-proef: zoekt plekken waar de sneeuw (terrein, piste, randen) hoger ligt dan de plek waar het spel de slee zet. Daar zakt het mannetje in de sneeuw.
// Stuurt van boven een straal naar beneden op elke 2 m van beide banen, op vijf plekken over de breedte. Gebruik: node test/zak3d.mjs (na node build3d.mjs)
// Bekende rest: de trede van ±0,8 m bij de samenkomst na de shortcut (2 punten rond 1664 m).
import { createRequire } from 'node:module';
import { serve3d } from './shot3d.mjs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 600, height: 400 } });
await page.addInitScript(() => { try { localStorage.setItem('sleerace.uitleg', '1'); } catch (e) {} });   // uitleg al gezien: het welkomvenster dekt anders de knoppen af
page.on('pageerror', (e) => console.log('pageerror', e.message));
const srv = serve3d(); await page.goto(`http://localhost:${srv.address().port}/?kw=0`); await page.waitForTimeout(8000);
await page.evaluate(() => { window.requestAnimationFrame = () => 0; }); await page.waitForTimeout(1000);
const res = await page.evaluate(() => {
  const g = window.__game, T3 = g.view.three, scene = g.view.scene, F = {};
  scene.updateMatrixWorld(true);
  const big = []; scene.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.geometry && !o.userData.prop) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius > 15) big.push(o); } });
  const ray = new T3.Raycaster(), down = new T3.Vector3(0, -1, 0), org = new T3.Vector3();
  const out = [], kinds = {};
  for (const [pi, P] of g.W.paths.entries()) {
    const sMax = pi === 0 ? g.W.sFinish : P.len ?? 290;
    for (let s = 4; s < sMax; s += 2) {
      P.at(s, F); if (F.x === undefined) continue;
      const lo = F.wl + 0.6, hi = F.wr - 0.6;
      for (const d of [lo, lo + 1.2, (lo + hi) / 2, hi - 1.2, hi]) {
        const x = F.x + Math.cos(F.th) * d, z = F.z + Math.sin(F.th) * d;
        org.set(x, F.y + 40, z); ray.set(org, down); ray.far = 60;
        const hits = ray.intersectObjects(big, false);
        if (!hits.length) continue;
        const top = hits[0], dy = top.point.y - (F.y + (F.bk > 0 ? (d - F.wl) * F.bk : F.bk < 0 ? (F.wr - d) * -F.bk : 0));   // de slee staat in een kombocht hoger
        if (dy > 0.12) { const m = top.object.material, mm = Array.isArray(m) ? m[0] : m; const kind = (top.object.name || '') + '#' + (mm.color ? mm.color.getHexString() : '?') + (mm.map ? '+tex' : '') + ' r' + Math.round(top.object.geometry.boundingSphere.radius); kinds[kind] = (kinds[kind] || 0) + 1; out.push([pi, s, +d.toFixed(1), +dy.toFixed(2), +(F.sl * 100).toFixed(0), kind, F.eL | 0, F.eR | 0]); }
      }
    }
  }
  return { n: out.length, big: big.length, kinds, out };
});
console.log('grote vlakken:', res.big, '| plekken waar sneeuw boven de slee ligt:', res.n, JSON.stringify(res.kinds));
// groepeer per pad en aaneengesloten s
let cur = null; const groups = [];
for (const o of res.out) { if (cur && cur.p === o[0] && o[1] - cur.b <= 4) { cur.b = o[1]; cur.max = Math.max(cur.max, o[3]); cur.n++; cur.ds.add(o[2] < -1 ? 'links' : o[2] > 1 ? 'rechts' : 'midden'); } else { cur = { p: o[0], a: o[1], b: o[1], max: o[3], n: 1, sl: o[4], ds: new Set([o[2] < -1 ? 'links' : o[2] > 1 ? 'rechts' : 'midden']), kind: o[5], e: o[6] + '/' + o[7] }; groups.push(cur); } }
for (const q of groups) console.log(`pad ${q.p}  ${q.a}–${q.b} m  tot ${q.max.toFixed(2)} m te hoog  (${q.n} punten; ${[...q.ds].join(',')}; helling ${q.sl}%; afgrond L/R ${q.e}; ${q.kind})`);
const nieuw = groups.filter((q) => !(q.p === 0 && q.a >= 1660 && q.b <= 1668 && q.max < 1));
console.log(nieuw.length ? `FOUT: ${nieuw.length} plek(ken) waar het mannetje in de sneeuw zakt` : 'ok: het mannetje zakt nergens in de sneeuw (behalve de bekende trede bij de samenkomst)');
if (nieuw.length) process.exitCode = 1;
await browser.close(); srv.close();
