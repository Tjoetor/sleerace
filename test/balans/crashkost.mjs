// Stap 6: wat kost één crash? Zelfde race twee keer (zelfde toeval): één keer gewoon, één keer met een extra crash halverwege.
// Telt hoeveel plaatsen je meteen verliest (4 s na de crash) en hoeveel aan de finish. node crashkost.mjs [races per piste] [profiel] [niveau]
import { buildWorld } from '../../src/track.js';
import { createRace, gridRace, goRace, stepRace, useItem } from '../../src/sim.js';
import { T, S } from '../../src/tune.js';
import { kid, PROF, rnd, metSlierten } from './kind.mjs';
const N = Number(process.argv[2]) || 8, prof = process.argv[3] || 'kind9', lvl = Number(process.argv[4] ?? 1);
if (process.env.CRASHTIME) T.crashTime = Number(process.env.CRASHTIME);
const ids = ['boost', 'flachau', 'bob', 'dorp', 'ijsgrot', 'lawine', 'nacht', 'vlieg', 'duwgraat', 'muur'];
function race(W, seed, at) {
  Math.random = rnd(seed * 131 + 7);
  const R = createRace(W, 11), p = R.player; gridRace(R); goRace(R);
  const set = { ...S, ai: lvl }, inp = kid(PROF[prof], seed), dt = 1 / 60; let t = 0, it = 0, done = false, before = 0, after = 0, tc = 0;
  while (!p.finished && t < 400) {
    if (at && !done && p.prog > at && p.mode === 'race' && !p.air && p.path === 0) { done = true; before = p.rank; tc = t;
      Object.assign(p, { mode: 'crash', crashT: 0, crashCause: 'wand', crashDir: 1, crashShort: false, vd: 0, h: 0, vh: 0, sliding: false, slideT: 0, boost: 0, boosting: false, wob: 0, shove: 0 }); p.crashes++; }
    stepRace(R, inp(p, W, T, t, dt), dt, T, set, t); t += dt; if (p.item && ++it > 60) { useItem(R, p, T); it = 0; }
    if (done && !after && t > tc + T.crashTime + 2) after = p.rank;
  }
  return { place: p.finished ? p.rank : 12, t: p.time, before, after };
}
let dNow = 0, dEnd = 0, dT = 0, n = 0;
for (const id of ids) { const W = metSlierten(buildWorld(id));
  for (let k = 0; k < N; k++) for (const frac of [0.3, 0.6]) { const a = race(W, k + 1, 0), b = race(W, k + 1, W.sFinish * frac); if (!b.before) continue; dNow += b.after - b.before; dEnd += b.place - a.place; dT += b.t - a.t; n++; }
}
console.log(`${prof}, niveau ${lvl}, crash duurt ${T.crashTime} s: meteen ${(dNow / n).toFixed(1)} plaatsen kwijt, aan de finish ${(dEnd / n).toFixed(1)} plaatsen en ${(dT / n).toFixed(1)} s (${n} races)`);
