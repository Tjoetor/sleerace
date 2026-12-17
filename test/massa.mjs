// Massastart, rekentest (alleen node): de startweide, het raster, de trechter, het veld rond het kind, items en lawine. node test/massa.mjs
import { buildWorld } from '../src/track.js';
import { createRace, gridRace, goRace, stepRace, useItem, MASSA_WEIDE } from '../src/sim.js';
import { T, S } from '../src/tune.js';
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) process.exitCode = 1; };
const rnd = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const W = buildWorld('massa'), B = buildWorld('boost'), F = {};
{ W.main.at(20, F); const w0 = F.wr - F.wl; W.main.at(MASSA_WEIDE + 10, F); const w1 = F.wr - F.wl;
  ok(w0 >= 50 && w0 <= 60 && w1 < 16, `startweide ${w0.toFixed(0)} m breed, na de trechter ${w1.toFixed(0)} m`);
  ok(Math.abs((W.sFinish - 190) - B.sFinish) < 2 && W.massa && !B.massa, `daarna de gewone Blauwe Boostbaan (${W.sFinish} m tegen ${B.sFinish} m), die zelf niet verandert`); }
const race = (seed, lvl = 1, kid) => {
  Math.random = rnd(seed); const R = createRace(W, 29), p = R.player; gridRace(R);
  const start = { rank: (() => { const o = R.racers.slice().sort((a, b) => b.s - a.s || a.d - b.d); return o.indexOf(p) + 1; })(), rows: new Set(R.racers.map((r) => r.s)).size, dmin: Math.min(...R.racers.map((r) => r.d)), dmax: Math.max(...R.racers.map((r) => r.d)), delay: Math.max(...R.racers.map((r) => r.delay)) };
  goRace(R); let t = 0, it = 0; const dt = 1 / 120; let crashEarly = 0, lanes = null, near = [], items = 0, law = [], pushes = 0;
  while (!p.finished && t < 400) {
    stepRace(R, null, dt, T, { ...S, ai: lvl }, t); t += dt;
    if (p.item && ++it > 90) { useItem(R, p, T); it = 0; }
    for (const r of R.racers) { if (t < 5 && r.mode === 'crash') crashEarly++; if (r.ev.includes('item') && r.ai) items++; if (r.ev.includes('buried')) law.push(t); if (r.ev.includes('pushed')) pushes++; }
    if (!lanes && p.s > 120) { const ds = R.racers.map((r) => r.d); lanes = Math.max(...ds) - Math.min(...ds); }
    if (t > 25 && Math.round(t * 120) % 120 === 0 && p.mode === 'race') near.push(R.racers.filter((r) => r !== p && Math.abs(r.prog - p.prog) < 30).length);
  }
  near.sort((a, b) => a - b);
  return { R, p, start, crashEarly, lanes, near, items, law, pushes, t };
};
const runs = [1, 2, 3].map((k) => race(40 + k));
const r0 = runs[0];
ok(r0.R.racers.length === 30 && r0.start.rows === 4 && r0.start.dmax - r0.start.dmin > 40 && r0.start.delay === 0, `30 sleeën in 4 rijen over ${(r0.start.dmax - r0.start.dmin).toFixed(0)} m, iedereen tegelijk weg`);
ok(r0.start.rank >= 15 && r0.start.rank <= 20, `het kind start als ${r0.start.rank}e`);
for (const [k, f] of runs.entries()) {
  ok(f.crashEarly === 0, `race ${k + 1}: geen crash in de eerste 5 seconden`);
  ok(f.lanes > 25, `race ${k + 1}: op de weide houdt elk zijn baan (${f.lanes.toFixed(0)} m breed veld op 120 m), in de trechter ${f.pushes} keer geduwd`);
  const med = f.near[f.near.length >> 1], low = f.near[Math.floor(f.near.length * 0.1)];
  ok(med >= 4 && low >= 2, `race ${k + 1}: sleeën binnen 30 m van het kind: mediaan ${med}, 9 op 10 keer minstens ${low}`);
  ok(f.p.finished && f.t < 300, `race ${k + 1}: uitgereden in ${f.t.toFixed(0)} s als ${f.p.rank}e van 30`);
  const gaps = f.law.slice(1).map((x, i) => x - f.law[i]); ok(gaps.every((g) => g > 19), `race ${k + 1}: ${f.law.length} keer bedolven door een lawine, nooit 2 binnen 20 s`);
}
ok(runs.every((f) => f.items < 200), `computer-sleeën pakken minder items: ${runs.map((f) => f.items).join(', ')} per race`);
