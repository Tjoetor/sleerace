// Stap 6: is een beker haalbaar? Rijdt hele bekers (4 races tegen dezelfde 11 computer-sleeën, punten zoals in beker.js) en telt podium en goud.
// node bekersim.mjs [bekers] [profielen] [beker-id's]   env SPD/NERVE/SHIFT zoals niveau.mjs, LVL=niveau voor gewone bekers (standaard 1)
import { buildWorld } from '../../src/track.js';
import { createRace, gridRace, goRace, stepRace, useItem } from '../../src/sim.js';
import { T, S, AI_LEVEL } from '../../src/tune.js';
import { CUPS, RACE_PTS } from '../../src/beker.js';
import { kid, PROF, rnd, metSlierten } from './kind.mjs';
if (process.env.SPD) process.env.SPD.split(',').forEach((x, i) => { if (x) AI_LEVEL[i].spd = Number(x); });
if (process.env.NERVE) process.env.NERVE.split(',').forEach((x, i) => { if (x) AI_LEVEL[i].nerve = Number(x); });
const N = Number(process.argv[2]) || 12, profs = (process.argv[3] || 'net,pro,expert').split(','), cups = (process.argv[4] || 'ster').split(','), LVL = Number(process.env.LVL ?? 1);
const worlds = {};
for (const cid of cups) {
  const cup = CUPS.find((c) => c.id === cid); for (const p of cup.pistes) worlds[p] = worlds[p] || metSlierten(buildWorld(p));
  for (const prof of profs) {
    let pod = 0, goud = 0, plek = 0, racePl = 0;
    for (let k = 0; k < N; k++) {
      const pts = {};
      cup.pistes.forEach((pid, j) => {
        Math.random = rnd(k * 977 + j * 31 + 3);
        const R = createRace(worlds[pid], 11), p = R.player; if (cup.snel) R.hard = true;
        if (process.env.SHIFT) { const sh = process.env.SHIFT.split(',').map(Number); for (const r of R.racers) if (r.ai) r.ai.slot -= sh[cup.snel ? 2 : LVL] ?? sh[0]; }
        gridRace(R); goRace(R); const set = { ...S, ai: LVL }, inp = kid(PROF[prof], k * 10 + j + 1), dt = 1 / 60; let t = 0, it = 0;
        while (!p.finished && t < 400) { stepRace(R, inp(p, worlds[pid], T, t, dt), dt, T, set, t); t += dt; if (p.item && ++it > 60) { useItem(R, p, T); it = 0; } }
        R.order.forEach((r, i) => { pts[r.id] = (pts[r.id] || 0) + (RACE_PTS[i] ?? 0); }); racePl += p.rank;
      });
      const st = Object.entries(pts).sort((a, b) => b[1] - a[1]), pos = st.findIndex(([id]) => id === '0');
      plek += pos + 1; if (pos < 3) pod++; if (pos === 0) goud++;
    }
    console.log(`${cup.naam.padEnd(13)} ${prof.padEnd(7)} plaats in de beker ${(plek / N).toFixed(1)}  podium ${Math.round(pod / N * 100)}%  goud ${Math.round(goud / N * 100)}%  (gemiddeld ${(racePl / N / 4).toFixed(1)}e per race, ${N} bekers)`);
  }
}
