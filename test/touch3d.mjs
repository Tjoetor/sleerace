// Zelfde controle als touch.mjs, maar op de 3D-proef (docs, na `node build3d.mjs`).
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 1180, height: 760 }, hasTouch: true, isMobile: true });
await ctx.addInitScript(() => { try { localStorage.setItem('sleerace.uitleg', '1'); } catch (e) {} });   // uitleg al gezien: het welkomvenster dekt anders de knoppen af
const page = await ctx.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(e.message));
const srv = serve3d(); await page.goto(`http://localhost:${srv.address().port}/?kw=0`);
await page.waitForFunction(() => window.__game.view.quality().modellen !== 'laden', null, { timeout: 120000 });
await page.waitForTimeout(500);
const cdp = await ctx.newCDPSession(page);
const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
const feet = () => page.evaluate(() => ({ ...window.__game.feet, state: window.__game.state, mode: window.__game.player.mode }));
const b = await page.locator('#go').boundingBox();
await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
await page.waitForTimeout(200); console.log('na tik op START   ', JSON.stringify(await feet()));
await page.waitForFunction(() => window.__game.state === 'race', null, { timeout: 120000 }).catch(() => {}); console.log('na aftellen       ', JSON.stringify(await feet()));
await touch('touchStart', [[120, 640, 1]]); await page.waitForTimeout(100); console.log('linkerduim        ', JSON.stringify(await feet()));
await touch('touchStart', [[120, 640, 1], [1060, 640, 2]]); await page.waitForTimeout(100); console.log('beide duimen      ', JSON.stringify(await feet()));
await touch('touchEnd', [[1060, 640, 2]]); await page.waitForTimeout(100); console.log('links losgelaten  ', JSON.stringify(await feet()));
await touch('touchEnd', []); await page.waitForTimeout(100); console.log('alles los         ', JSON.stringify(await feet()));
const fps = await page.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else res(n / 2); }; requestAnimationFrame(f); }));
const info = await page.evaluate(() => { const i = window.__game.view.renderer.info; return { tris: i.render.triangles, calls: i.render.calls }; });
console.log('fps (software-render, geen iPad-maat):', fps, JSON.stringify(info));
console.log(errs.length ? 'FOUTEN: ' + errs.join(' | ') : 'geen fouten');
await browser.close(); srv.close();
