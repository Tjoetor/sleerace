// Stap 6: de niveaus ijken. Volle races (11 computer-sleeën, items) per rijder en per niveau: gemiddelde plaats, hoe vaak podium, hoe vaak winst.
// node niveau.mjs [races per piste] [profielen] [niveaus]   env HULP=1 stuurhulp aan, PISTES=a,b
import { buildWorld } from '../../src/track.js';
import { createRace, gridRace, goRace, stepRace, useItem } from '../../src/sim.js';
import { T, S, AI_LEVEL } from '../../src/tune.js';
if (process.env.SPD) process.env.SPD.split(',').forEach((x, i) => { if (x) AI_LEVEL[i].spd = Number(x); });
if (process.env.NERVE) process.env.NERVE.split(',').forEach((x, i) => { if (x) AI_LEVEL[i].nerve = Number(x); });
if (process.env.RUBBER) T.rubber = Number(process.env.RUBBER);
import { kid, PROF, rnd, metSlierten } from './kind.mjs';
const N = Number(process.argv[2]) || 8, profs = (process.argv[3] || 'kind6,kind9,net,pro').split(','), lvls = (process.argv[4] || '0,1,2').split(',').map(Number);
const ids = process.env.PISTES ? process.env.PISTES.split(',') : ['boost', 'flachau', 'bob', 'dorp', 'ijsgrot', 'lawine', 'nacht', 'vlieg', 'duwgraat', 'muur'];
const worlds = Object.fromEntries(ids.map((id) => [id, metSlierten(buildWorld(id))]));
export function race(W, prof, lvl, seed, opt = {}) {
  Math.random = rnd(seed * 131 + 7);
  const R = createRace(W, 11), p = R.player; if (opt.hard) R.hard = true;
  if (process.env.SHIFT) { const sh = process.env.SHIFT.split(',').map(Number); for (const r of R.racers) if (r.ai) r.ai.slot -= sh[lvl] ?? sh[0]; }
  gridRace(R); goRace(R); const set = { ...S, ai: lvl, assist: !!process.env.HULP }, inp = kid(PROF[prof], seed), dt = 1 / 60; let t = 0, it = 0;
  while (!p.finished && t < 400) { stepRace(R, inp(p, W, T, t, dt), dt, T, set, t); t += dt; if (p.item && ++it > 60) { useItem(R, p, T); it = 0; } }
  return { place: p.finished ? p.rank : 12, t: p.time, cr: p.crashes };
}
if (process.argv[1].endsWith('niveau.mjs')) {
  const NAAM = ['traag', 'normaal', 'snel'];
  for (const lvl of lvls) {
    console.log(`\n== niveau ${NAAM[lvl]} spd ${AI_LEVEL[lvl].spd} durf ${AI_LEVEL[lvl].nerve} (${N} races per piste)`);
    for (const prof of profs) {
      let s = prof.padEnd(6), pl = 0, pod = 0, win = 0, n = 0, cr = 0;
      for (const id of ids) { let a = 0, b = 0; for (let k = 0; k < N; k++) { const r = race(worlds[id], prof, lvl, k + 1); a += r.place; if (r.place <= 3) { b++; pod++; } if (r.place === 1) win++; pl += r.place; cr += r.cr; n++; } s += ` ${id.slice(0, 3)} ${(a / N).toFixed(1)}/${Math.round(b / N * 100)}%`.padEnd(13); }
      console.log(s + ` | plaats ${(pl / n).toFixed(1)}  podium ${Math.round(pod / n * 100)}%  winst ${Math.round(win / n * 100)}%  crashes ${(cr / n).toFixed(1)}`);
    }
  }
}
