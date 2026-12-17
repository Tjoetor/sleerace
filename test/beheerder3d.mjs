// De pistebeheerder in het spel (view3d.js + beheerder.js): een echte val in de afgrond en in het ravijn, beeld per beeld.
// Hij komt, trekt de slee terug, de camera knipt niet, er komt geen enkele shader bij na de start, een val duurt even lang als vroeger,
// je eigen val gaat voor, en bij anderen komt hij alleen als ze vlak vóór je vallen. node test/beheerder3d.mjs
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const srv = serve3d();
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [], fails = [];
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FOUT ') + t); if (!c) fails.push(t); };

async function open(piste) {
  const page = await browser.newPage({ viewport: { width: 852, height: 393 }, hasTouch: true });
  await page.addInitScript(() => { try { localStorage.setItem('sleerace.uitleg', '1'); } catch (e) { /* */ }
    const raf = window.requestAnimationFrame.bind(window); window.__hold = false; window.__q = [];
    window.requestAnimationFrame = (cb) => (window.__hold ? (window.__q.push(cb), 0) : raf(cb)); });
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(`http://localhost:${srv.address().port}/?kw=0&p=${piste}&taal=nl`, { timeout: 120000 });
  await page.waitForFunction(() => window.__game && window.__game.view.quality().modellen !== 'laden' && window.__game.view.pbInfo().klaar, null, { timeout: 120000 });
  await page.evaluate(() => {
    const g = window.__game; window.__hold = true; window.snd = []; g.view.pb.snd = (n) => window.snd.push(n);
    // één stap = 1/30 s rekenen en één beeld tekenen (de echte lus staat stil)
    window.stap = (n = 1) => { for (let i = 0; i < n; i++) { g.player.item = null; g.player.shield = 0; g.tick(1 / 30); g.view.render(g.R, 1 / 30); } };
    window.klaar = () => { g.setAuto(true, true); g.start(); g.tick(3.05); for (let i = 0; i < 30 * 12; i++) g.tick(1 / 30); window.stap(2); for (const r of g.R.racers) if (r !== g.player) { r.s = g.player.s - 400; r.item = null; } window.stap(2); };
    // een slee laten vallen (zoals sim.js: startCrash)
    window.val = (r, cause, dir = 1) => { const P = g.W.paths[r.path], F = {}; P.at(r.s, F); if (cause === 'afgrond') r.d = dir > 0 ? F.wr - 0.4 : F.wl + 0.4;
      Object.assign(r, { mode: 'crash', crashT: 0, crashCause: cause, crashDir: dir, vd: 0, air: false, h: 0, vh: 0, sliding: false, boost: 0, boosting: false, v: 14, inv: 0 }); };
    window.pos = (r) => { const o = g.view.riders.get(r.id).root.position; return [o.x, o.y, o.z]; };
    window.dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  });
  return page;
}

// ---- een val in de afgrond (Duwgraat), drie keer na elkaar: drie varianten
let P = await open('duwgraat');
await P.evaluate(() => window.klaar());
const sh0 = await P.evaluate(() => window.__game.view.pbWaar().shaders);
const ritten = [];
for (let k = 0; k < 3; k++) {
  ritten.push(await P.evaluate(() => {
    const g = window.__game, p = g.player; window.snd.length = 0; g.player.s += 60; window.stap(); window.val(p, 'afgrond', 1);
    const out = { cam: 0, sleeSprong: 0, zicht: [], duur: 0, variant: null, pose: new Set(), touw: false };
    let cam = g.view.pbWaar().cam, last = window.pos(p), t = 0, wasCrash = true, opdr = 0;
    for (let i = 0; i < 30 * 5; i++) {
      window.stap(); t += 1 / 30;
      const w = g.view.pbWaar(), c = w.cam, info = g.view.pbInfo(), me = info.bezig.find((b) => b.speler);
      if (i >= 3) out.cam = Math.max(out.cam, window.dist(c, cam)); cam = c;   // de eerste beelden niet: de test zet de slee zelf naast de piste
      const now = window.pos(p); if (wasCrash && p.mode === 'race') { out.sleeSprong = window.dist(now, last); out.duur = +t.toFixed(2); } last = now; wasCrash = p.mode === 'crash';
      if (me) { out.variant = me.variant; out.pose.add(me.pose); if (me.zichtbaar) out.zicht.push(+t.toFixed(2)); opdr = Math.max(opdr, w.opdr); }
    }
    out.pose = [...out.pose]; out.snd = window.snd.slice(); out.vrij = g.view.pbInfo().bezig.length; out.opdr = opdr; out.zicht = [out.zicht[0], out.zicht[out.zicht.length - 1]];
    return out;
  }));
}
for (const r of ritten) console.log('     ' + JSON.stringify(r));
ok(new Set(ritten.map((r) => r.variant)).size === 3, `drie vallen na elkaar, drie varianten: ${ritten.map((r) => r.variant).join(', ')}`);
ok(ritten.every((r) => r.zicht[0] >= 1.4 && r.zicht[0] <= 1.7 && r.zicht[1] <= 3.7), `hij komt op na ±1,5 s en is weg ±0,6 s na het terugzetten (${ritten.map((r) => r.zicht.join('–')).join(', ')} s)`);
ok(ritten.every((r) => Math.abs(r.duur - 3.0) < 0.07), `een val duurt nog altijd 3 s (${ritten.map((r) => r.duur).join(', ')}): hij kost geen tijd`);
ok(ritten.every((r) => r.sleeSprong < 0.8), `de slee springt niet bij het terugzetten: hij staat al op zijn plek (${ritten.map((r) => r.sleeSprong.toFixed(2)).join(', ')} m in één beeld)`);
ok(ritten.every((r) => r.cam < 1.6), `de camera knipt niet: hoogstens ${Math.max(...ritten.map((r) => r.cam)).toFixed(2)} m per beeld (1/30 s)`);
const want = { fluit: 'pb:motor,pb:fluit', vinger: 'pb:motor,pb:mopper', gooi: 'pb:motor,pb:mopper,pb:fluit' };
ok(ritten.every((r) => r.snd.join() === want[r.variant]), `geluid bij je eigen val: ${ritten.map((r) => r.variant + ' = ' + r.snd.join(' + ')).join('; ')}`);
ok(ritten.every((r) => r.vrij === 0), 'na afloop zijn beide exemplaren weer vrij');
const sh1 = await P.evaluate(() => window.__game.view.pbWaar().shaders);
ok(sh1 === sh0, `geen nieuwe shader na de start: ${sh0} voor, ${sh1} na drie vallen (warm() zette ze klaar; anders hapert het)`);
console.log(`     tekenopdrachten met de beheerder in beeld: hoogstens ${Math.max(...ritten.map((r) => r.opdr))}`);

// ---- anderen: vóór je wel, achter je niet; je eigen val gaat voor
{ const r = await P.evaluate(() => {
    const g = window.__game, p = g.player, bots = g.R.racers.filter((r) => r !== p && r.path === p.path).slice(0, 3);
    bots.forEach((b) => { b.path = p.path; b.v = p.v; }); bots[0].s = p.s + 14; bots[1].s = p.s - 15; bots[2].s = p.s + 20;
    for (const b of bots) b.prog = p.prog + (b.s - p.s);
    window.stap(); window.val(bots[0], 'afgrond', 1); window.val(bots[1], 'afgrond', -1); window.stap(3);
    const voor = g.view.pbInfo().bezig.length;
    window.val(bots[2], 'afgrond', -1); window.stap(2); const twee = g.view.pbInfo().bezig.length;
    window.val(p, 'afgrond', 1); window.stap(2); const info = g.view.pbInfo().bezig;
    window.stap(30 * 4); return { voor, twee, metIk: info.length, ikErbij: info.some((b) => b.speler), na: g.view.pbInfo().bezig.length };
  });
  ok(r.voor === 1, 'een computer-slee die 14 m vóór je valt krijgt de beheerder, een die 15 m achter je valt niet');
  ok(r.twee === 2 && r.metIk === 2 && r.ikErbij, 'beide exemplaren bezig en dan val jij: jij krijgt er een (je eigen val gaat voor)');
  ok(r.na === 0, 'en daarna zijn ze weer vrij'); }
await P.close();

// ---- het ravijn (Lawine)
P = await open('lawine');
{ const r = await P.evaluate(() => {
    const g = window.__game, p = g.player; window.klaar(); const gp = g.W.gaps[0]; p.path = 0; p.s = gp.s0 + 1; window.stap(); window.val(p, 'ravijn', 1);
    let cam = g.view.pbWaar().cam, maxCam = 0, zicht = 0, t = 0, eind = null;
    for (let i = 0; i < 30 * 4; i++) { window.stap(); t += 1 / 30; const c = g.view.pbWaar().cam; if (i >= 3) maxCam = Math.max(maxCam, window.dist(c, cam)); cam = c; const me = g.view.pbInfo().bezig.find((b) => b.speler); if (me && me.zichtbaar) zicht++; if (p.mode === 'race' && eind == null) eind = +(p.s - gp.s1).toFixed(1); }
    return { maxCam, zicht: zicht / 30, eind };
  });
  ok(r.zicht > 1 && r.zicht < 2.3, `ravijn: hij haalt je uit het gat (${r.zicht.toFixed(1)} s in beeld)`);
  ok(r.eind >= 3 && r.eind <= 5, `en zet je aan de overkant, ${r.eind} m voorbij het gat (zoals vroeger)`);
  ok(r.maxCam < 1.6, `ook hier knipt de camera niet (${r.maxCam.toFixed(2)} m per beeld)`); }
await P.close();

ok(errs.length === 0, 'geen fouten op de pagina' + (errs.length ? ': ' + [...new Set(errs)].join(' | ') : ''));
await browser.close(); srv.close();
console.log(fails.length ? `\n${fails.length} FOUT` : '\nalles ok'); process.exit(fails.length ? 1 : 0);
