// Headless controle: laadt de pagina, zet de speler op een plek, rijdt even met de stuurautomaat en maakt een schermafbeelding.
// Gebruik: node test/shot.mjs <map> "naam|s|seconden|optie;..."   optie: safe | short | none (geen voeten) | finish
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
const out = process.argv[2] || 'shots';
const shots = (process.argv[3] || '').split(';').filter(Boolean);
const [vw, vh] = (process.argv[4] || '1180x760').split('x').map(Number);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: vw, height: vh }, hasTouch: true });
await page.addInitScript(() => { try { localStorage.setItem('sleerace.uitleg', '1'); } catch (e) {} });   // uitleg al gezien: het welkomvenster dekt anders de knoppen af
const errs = [];
page.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && !/ReadPixels/.test(m.text()))) errs.push(m.type() + ': ' + m.text()); });
page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
await page.goto('file://' + process.cwd() + '/dist/index.html');
await page.waitForTimeout(600);
for (const spec of shots) {
  const [name, s, secs, opt] = spec.split('|');
  const info = await page.evaluate(([s, secs, opt]) => {
    const g = window.__game, p = g.player;
    if (opt === 'menu') return { state: g.state };
    g.setAuto(true);
    g.start(); g.tick(3.05);
    if (s > 0) { p.s = s; p.v = 14; }
    if (opt === 'none') g.setAuto(false);
    if (opt === 'tune') { for (let i = 0; i < 3; i++) document.getElementById('corner').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }
    if (opt === 'none') { for (let i = 0; i < 3000 && p.mode !== 'crash'; i++) g.tick(1 / 120); }
    if (opt === 'finish') { for (let i = 0; i < 6000 && g.state !== 'end'; i++) g.tick(1 / 120); }
    const n = Math.round(secs * 120); for (let i = 0; i < n; i++) g.tick(1 / 120);
    return { state: g.state, mode: p.mode, path: p.path, s: +p.s.toFixed(0), d: +p.d.toFixed(1), kmh: +(p.v * 3.6).toFixed(0), t: +p.time.toFixed(1), crashes: p.crashes };
  }, [Number(s), Number(secs), opt || 'safe']);
  await page.waitForTimeout(120);
  await page.screenshot({ path: `${out}/${name}.png` });
  console.log(name, JSON.stringify(info));
}
console.log(errs.length ? 'CONSOLE:\n' + errs.join('\n') : 'geen console-fouten');
await browser.close();
