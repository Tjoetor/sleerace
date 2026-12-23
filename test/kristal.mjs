// Kristallen (freeride op een gewone piste): liggen er 10 op elke piste, en is elk kristal te halen? node test/kristal.mjs [piste]
// Is een piste veranderd? node test/kristal.mjs --maak [piste piste] zoekt nieuwe plekken en schrijft src/kristallen.js.
import { writeFileSync, readFileSync } from 'node:fs';
// Een rijder mikt per rit op één kristal (en neemt voor dat in de shortcut de splitsing); hij mag het een paar keer proberen met een andere snelheid.
globalThis.localStorage = { getItem() { return null; }, setItem() {} };
const { buildWorld } = await import('../src/track.js'); const { createRace, gridRace, goRace, stepRace, autopilot } = await import('../src/sim.js');
const { T, S } = await import('../src/tune.js'); const { leg, PER } = await import('../src/kristal.js'); const { PISTES } = await import('../src/beker.js');
// Waar de kristallen liggen: voor iedereen op dezelfde plek. Drie na een schans (in de lucht), één in de shortcut, de rest om en om aan de linker- en de rechterkant.
function zoek(W, vlucht) {
  const P = W.main, F = {}, uit = [], L0 = W.sStart + 120, L1 = W.sFinish - 60;
  const vrij = (path, s, d) => !(W.obstacles || []).some((o) => o.path === path && Math.abs(o.s - s) < 12 && Math.abs(o.d - d) < (o.mover ? o.mover.amp + 3 : 3))
    && ![...(W.gaps || []), ...(W.lifts || []), ...(W.chutes || [])].some((z) => (z.path || 0) === path && s > (z.s0 ?? z.s) - 14 && s < (z.s1 ?? z.s) + 14)
    && !(W.cannons || []).some((c) => s > (c.s ?? c.s0) - 20 && s < (c.s ?? c.s0) + 260);
  const laag = (s) => !vlucht.some(([a, b]) => s > a - 8 && s < b + 8);   // niet waar je door de lucht vliegt
  const ver = (path, s) => !uit.some((q) => q.path === path && Math.abs(q.s - s) < 70);
  const sch = (W.jumps || []).filter((j) => (j.path || 0) === 0 && j.s > L0 && j.s < L1 - 80);
  for (let k = 0; k < 3 && sch.length; k++) { const j = sch[Math.floor((k + 0.5) * sch.length / 3)], s = j.s + j.len / 2 + 12; if (j && ver(0, s) && vrij(0, s, j.d)) uit.push({ path: 0, s, d: j.d, up: 2.2 }); }
  if (W.paths[1]) { const Q = W.paths[1]; for (let f = 0.5; f < 0.8; f += 0.05) { const s = Q.len * f; Q.at(s, F); const d = (F.wl + F.wr) / 2; if (vrij(1, s, d)) { uit.push({ path: 1, s, d, up: 0 }); break; } } }
  const n = PER - uit.length;
  for (let k = 0; k < n; k++) {
    const doel = L0 + (L1 - L0) * (k + 0.5) / n; let q = null;
    for (let u = 0; u < 60 && !q; u++) {
      const s = doel + (u % 2 ? 1 : -1) * Math.ceil(u / 2) * 9; if (s < L0 || s > L1 || !ver(0, s) || !laag(s)) continue;
      P.at(s, F); if (F.wr - F.wl < 7) continue;
      const afgrond = (k + u) % 2 ? F.eR === 1 : F.eL === 1, marge = afgrond ? 4.5 : 2.6, d = (k + u) % 2 ? F.wr - marge : F.wl + marge;
      if (vrij(0, s, d)) q = { path: 0, s, d, up: 0 };
    }
    if (q) uit.push(q);
  }
  return uit.sort((a, b) => a.s - b.s).slice(0, PER);
}
// waar vliegt een gewone rit door de lucht?
function vluchten(W) {
  const uit = [];
  for (const nerve of [0.7, 1]) { const R = createRace(W, 0); gridRace(R); goRace(R); const p = R.player; let a = null; for (let i = 0; i < 60 * 300 && !p.finished; i++) { stepRace(R, autopilot(p, W, T, { nerve }), 1 / 60, T, S, i / 60); const op = p.path === 0 && p.h > 2.5; if (op && a == null) a = p.s; else if (!op && a != null) { uit.push([a, p.s]); a = null; } } }
  return uit;
}
const F = {};
// kan een rijder dit kristal halen? Een paar pogingen, telkens met een andere snelheid
function haalbaar(W, k) {
  for (const [v, mik] of [[20, 1], [26, 1], [15, 1], [30, 0.8], [23, 1.1]]) {
    const R = createRace(W, 0); gridRace(R); goRace(R); const p = R.player, P = W.paths[k.path]; let t = 20;
    const s0 = Math.max(k.path ? 2 : W.sStart, k.s - 110); P.at(s0, F); Object.assign(p, { path: k.path, s: s0, d: Math.max(F.wl + 2, Math.min(F.wr - 2, 0)), v, vd: 0, time: 20, mode: 'race' });
    for (let i = 0; i < 60 * 15 && p.path === k.path && p.s < k.s + 5 && !R.stars[k.nr].got; i++) {
      P.at(p.s, F); const auto = autopilot(p, W, T, {}), dicht = k.s - p.s < 75, u = (k.d * mik - p.d) * 0.9 - p.vd * 0.25 + 0.65 * p.v * p.v * F.k / 8.5;
      stepRace(R, dicht ? { l: u < -0.5, r: u > 0.5, auto: true } : auto, 1 / 60, T, S, t += 1 / 60);
    }
    if (R.stars[k.nr].got) return true;
  }
  return false;
}
if (process.argv[2] === '--maak') {
  let u = '// Gemaakt door test/kristal.mjs --maak: per piste 10 kristallen [baan (1 = shortcut), meter, zijwaarts, hoogte]. Niet met de hand aanpassen.\nexport const PLEK = {\n';
  const enkel = process.argv.slice(3), oud = enkel.length ? (await import('../src/kristallen.js')).PLEK : {};   // --maak mars gat: enkel die pistes, de rest blijft precies zoals ze is
  for (const id of PISTES) { if (enkel.length && !enkel.includes(id) && oud[id]) { u += `  ${id}: ${JSON.stringify(oud[id])},\n`; continue; } const W = buildWorld(id); W.itemRows = []; W.avalanches = []; const plek = zoek(W, vluchten(W));
    // niet te halen (een val, een kombocht): opschuiven tot het wel lukt
    for (let n = 0; n < 24; n++) {
      W.stars = leg(W, plek.map((q) => [q.path, q.s, q.d, q.up])); const mis = W.stars.filter((k) => !haalbaar(W, k)); if (!mis.length) break;
      for (const k of mis) { const q = plek.find((x) => x.path === k.path && Math.abs(x.s - k.s) < 0.6); if (q) q.s += (n % 2 ? 1 : -1) * (n + 1) * 8; }
    }
    u += `  ${id}: ${JSON.stringify(plek.map((q) => [q.path, Math.round(q.s), +q.d.toFixed(1), q.up]))},\n`; }
  writeFileSync(new URL('../src/kristallen.js', import.meta.url), u + '};\n'); console.log(u); process.exit();
}
let fout = 0;
for (const id of process.argv[2] ? [process.argv[2]] : PISTES) {
  const W = buildWorld(id); W.itemRows = []; W.avalanches = []; W.stars = leg(W); const mis = [];
  for (const k of W.stars) {
    const ok = haalbaar(W, k);
    if (!ok) mis.push(`${k.nr}@${Math.round(k.s)}/${k.d.toFixed(1)}${k.up ? '^' : ''}${k.path ? ' shortcut' : ''}`);
  }
  const goed = W.stars.length === PER && !mis.length; if (!goed) fout++;
  console.log(`${goed ? 'ok  ' : 'FOUT'} ${id}: ${W.stars.length} kristallen${mis.length ? ', niet gehaald: ' + mis.join(', ') : ', allemaal te halen'}`);
}
console.log(fout ? fout + ' FOUT' : 'alles ok'); process.exitCode = fout ? 1 : 0;
