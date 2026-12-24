// Stap 6: tijdritten zonder tegenstanders en zonder items. Per winkelonderdeel en per piste de tijd tegenover "niets aan",
// voor een nette rit en voor een kind (gemiddelde van een paar ritten). node tijdrit.mjs [profielen, komma's] [ritten per kind] [winkel.json]
import { buildWorld } from '../../src/track.js';
import { createRacer, resetRacer, stepRacer } from '../../src/sim.js';
import { T, S } from '../../src/tune.js';
import { ITEMS, gearTune } from '../../src/shop.js';
import { kid, PROF, rnd, metSlierten } from './kind.mjs';
import { readFileSync } from 'node:fs';
const profs = (process.argv[2] || 'net,kind9').split(','), N = Number(process.argv[3]) || 5;
const ids = ['boost', 'flachau', 'bob', 'dorp', 'ijsgrot', 'lawine', 'nacht', 'vlieg', 'duwgraat', 'muur'];
const worlds = Object.fromEntries(ids.map((id) => [id, metSlierten(buildWorld(id))]));
// eigen lijst proberen zonder de winkel te veranderen: [{ id, naam, mul }]
const items = process.argv[4] ? JSON.parse(readFileSync(process.argv[4], 'utf8')) : ITEMS.filter((i) => i.prijs > 0 && i.mul);
export function ride(W, prof, seed, mul, set = S) {
  Math.random = rnd(seed * 31 + 5);
  const r = createRacer(0, true); resetRacer(r, W); r.mode = 'race'; if (mul) r.tune = gearTune(T, mul);
  const inp = kid(PROF[prof], seed), dt = 1 / 60; let t = 0;
  while (!r.finished && t < 400) { stepRacer(r, inp(r, W, T, t, dt), dt, W, T, set); t += dt; }
  return { t: r.finished ? r.time : 400, cr: r.crashes };
}
for (const prof of profs) {
  const n = N, base = {};
  let line = `\n== ${prof} (${n} ritten per piste)\n${'niets aan'.padEnd(24)}`;
  for (const id of ids) { base[id] = []; let a = 0, c = 0; for (let k = 0; k < n; k++) { const x = ride(worlds[id], prof, k + 1); base[id].push(x.t); a += x.t; c += x.cr; } line += ` ${id.slice(0, 4)} ${(a / n).toFixed(1)}s/${(c / n).toFixed(1)}cr`; }
  console.log(line);
  for (const it of items) {
    let s = `${(it.id + ' ' + it.naam).slice(0, 27).padEnd(28)}`, tot = 0, best = 0, worst = 0, v = 0;
    for (const id of ids) {
      const d = []; for (let k = 0; k < n; k++) d.push((ride(worlds[id], prof, k + 1, it.mul).t - base[id][k]) / base[id][k] * 100);
      const m = d.reduce((a, b) => a + b, 0) / n, se = Math.sqrt(d.reduce((a, b) => a + (b - m) * (b - m), 0) / (n * (n - 1) || 1));
      tot += m; v += se * se; if (m < -0.75 && m + 2 * se < 0) best++; if (m > 0.75 && m - 2 * se > 0) worst++;
      s += ` ${id.slice(0, 3)} ${(m >= 0 ? '+' : '') + m.toFixed(1)}`.padEnd(10);
    }
    console.log(s + ` | gem ${(tot / ids.length >= 0 ? '+' : '') + (tot / ids.length).toFixed(2)}% ±${(2 * Math.sqrt(v) / ids.length).toFixed(2)}  beste op ${best}, slechter op ${worst}`);
  }
}
