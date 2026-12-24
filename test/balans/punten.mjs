// Stap 6: hoeveel punten verdient een kind per race? (Uitgereden 20 + plaats + tricks x5 (max 5) + powerslides x2 (max 10))
// node punten.mjs [races per piste] [profielen] [niveau]
import { buildWorld } from '../../src/track.js';
import { createRace, gridRace, goRace, stepRace, useItem } from '../../src/sim.js';
import { T, S } from '../../src/tune.js';
import { kid, PROF, rnd, metSlierten } from './kind.mjs';
const PLACE = [25, 18, 15, 12, 10, 8, 6, 5, 4, 3, 2, 1];
const N = Number(process.argv[2]) || 6, profs = (process.argv[3] || 'kind6,kind9,net').split(','), lvl = Number(process.argv[4] ?? 1);
const ids = ['boost', 'flachau', 'bob', 'dorp', 'ijsgrot', 'lawine', 'nacht', 'vlieg', 'duwgraat', 'muur'];
for (const prof of profs) {
  let tot = 0, n = 0, sl = 0, tr = 0, pp = 0; const per = [];
  for (const id of ids) { const W = metSlierten(buildWorld(id)); let a = 0;
    for (let k = 0; k < N; k++) {
      Math.random = rnd((k + 1) * 131 + 7); const R = createRace(W, 11), p = R.player; gridRace(R); goRace(R);
      const set = { ...S, ai: lvl }, inp = kid(PROF[prof], k + 1), dt = 1 / 60; let t = 0, it = 0, slides = 0, tricks = 0;
      while (!p.finished && t < 400) { stepRace(R, inp(p, W, T, t, dt), dt, T, set, t); for (const e of p.ev) { if (e === 'boost') slides++; if (e === 'trickland') tricks++; } t += dt; if (p.item && ++it > 60) { useItem(R, p, T); it = 0; } }
      const place = p.finished ? p.rank : 12, pts = 20 + (PLACE[place - 1] || 1) + Math.min(tricks, 5) * 5 + Math.min(slides, 10) * 2;
      a += pts; tot += pts; sl += slides; tr += tricks; pp += PLACE[place - 1] || 1; n++;
    } per.push(`${id.slice(0, 3)} ${Math.round(a / N)}`); }
  console.log(`${prof.padEnd(6)} ${per.join('  ')} | gemiddeld ${(tot / n).toFixed(0)} punten per race (plaats ${(pp / n).toFixed(0)}, powerslides ${(sl / n).toFixed(1)}, tricks ${(tr / n).toFixed(1)}) -> 200 = ${(200 / (tot / n)).toFixed(1)} races, 250 = ${(250 / (tot / n)).toFixed(1)}, 300 = ${(300 / (tot / n)).toFixed(1)}`);
}
