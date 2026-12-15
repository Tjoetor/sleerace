// Overlapt de HUD op iPhone- en iPad-maat? Derde getal = de hoogte waar Safari op iOS 'vh' op baseert (scherm zonder adresbalk en tabbladen):
// daar was de HUD te groot en schoof het itemvak over de snelheid. Draaien vanuit de repo-map, na node build3d.mjs: node test/hudmaat.mjs
import { createRequire } from 'node:module';
import { serve3d } from './shot3d.mjs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const srv = serve3d();
let fout = 0;
for (const [w, h, big] of [[734, 300, 372], [667, 290, 355], [852, 393, 393], [1024, 768, 768], [1180, 820, 820]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true });
  await page.addInitScript(() => { try { localStorage.setItem('sleerace.uitleg', '1'); } catch (e) {} });   // uitleg al gezien: het welkomvenster dekt anders de knoppen af
  await page.goto(`http://localhost:${srv.address().port}/?kw=2`); await page.waitForTimeout(7000);
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; }); await page.waitForTimeout(1200);
  const out = await page.evaluate(([w, big]) => {
    const g = window.__game, p = g.player;
    const st = document.createElement('style'); st.textContent = `#stage{font-size:${Math.min(w * 0.0125, big * 0.025)}px}`; document.head.appendChild(st); window.dispatchEvent(new Event('resize'));   // wat iOS Safari doet: vh = hoogte zonder balken
    g.setAuto(true); g.start(); g.tick(3.05);
    for (const r of g.R.racers) if (r !== p) r.s = 900;
    Object.assign(p, { s: 400, d: 0, v: 20, item: 'bal3', itemN: 3 });
    for (let i = 0; i < 40; i++) g.tick(1 / 30);
    const el = document.getElementById('item'); el.classList.remove('empty'); document.getElementById('itemLbl').textContent = 'Sneeuwbal x3 · tik om te gooien';
    const r = (q) => { const b = document.querySelector(q).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); };
    const R = { item: r('#item'), snelheid: r('.right'), kaart: r('#map'), voetL: r('#footL'), meters: r('#meters'), rang: r('.left') };
    const ov = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    return { d: +p.d.toFixed(1), R, itemOverSnelheid: ov(R.item, R.snelheid), kaartOverVoet: ov(R.kaart, R.voetL), kaartOverRang: ov(R.kaart, R.rang) };
  }, [w, big]);
  
  const bad = out.itemOverSnelheid || out.kaartOverVoet || out.kaartOverRang; if (bad) fout++;
  console.log(`${w}x${h} (vh van ${big}): ${bad ? 'OVERLAP ' + JSON.stringify(out) : 'ok'}`);
  await page.close();
}
await browser.close(); srv.close();
console.log(fout ? `FOUT: ${fout} schermmaten met overlap` : 'ok: de HUD overlapt nergens');
process.exit(fout ? 1 : 0);
