// Tempo van een piste: gebeurt er genoeg? De automaat rijdt een race en mikt op de platen, rails en poorten; elke seconde één regel.
// node test/tempo.mjs <piste> [lef 0..1] [sc]     sc = neem de shortcut
// De laatste regel telt: tijd, gemiddelde snelheid en het langste stuk zonder gebeurtenis (streefdoel: 5 s of minder).
globalThis.localStorage = { getItem() { return null; }, setItem() {} };
const { buildWorld } = await import('../src/track.js'); const { createRace, gridRace, goRace, stepRace, autopilot } = await import('../src/sim.js'); const { T, S } = await import('../src/tune.js');
const [, , id = 'boost', lef = '0.9', weg = ''] = process.argv, sc = weg === 'sc', DT = 1 / 60, F = {};
const W = buildWorld(id), R = createRace(W, 5); gridRace(R); goRace(R); const p = R.player;
const doelen = [...W.pads.filter((q) => q.path === 0 || q.soort).map((q) => ({ path: q.path, s: q.s, d: q.d })), ...W.rails.filter((q) => !q.geheim).map((q) => ({ path: 0, s: q.s0, d: q.pts[0][0] })), ...W.gates].sort((a, b) => a.s - b.s);
function stuur() {
  const a = autopilot(p, W, T, { nerve: +lef, shortcut: sc }); if (p.mode !== 'race' || p.air) return a;
  const q = doelen.find((x) => x.path === p.path && x.s > p.s); if (!q || q.s - p.s > 70 || (sc && p.path === 0 && p.s > W.sA - 90 && p.s < W.sA)) return a;
  W.paths[p.path].at(p.s, F);
  const bocht = 0.65 * p.v * p.v * F.k * (1 - Math.min(1, Math.abs(F.bk) / 0.3) * 0.75) * (p.boosting ? 0.3 : 1), u = (q.d - p.d) * 1.4 - p.vd * 0.25 + bocht;
  return { l: u < -1, r: u > 1, auto: true };
}
let ev = new Set(), leeg = 0, langst = 0, laatst = 0, som = 0, n = 0;
for (let i = 0; i < 60 * 240 && !p.finished; i++) {
  stepRace(R, stuur(), DT, T, S, i * DT); som += p.v; n++;
  for (const e of p.ev) if (!/^(land|steer|step|pushed)/.test(e)) ev.add(e);
  if (i % 60 !== 59) continue;
  const t = (i + 1) / 60; W.paths[p.path].at(p.s, F);
  console.log(`${String(t).padStart(3)} s ${String(Math.round(p.s)).padStart(5)} m ${String(Math.round(p.v * 3.6)).padStart(4)} km/u  hoogte ${p.h.toFixed(0).padStart(2)}  ${[...ev].join(', ')}`);
  if (ev.size || p.h > 1.5) laatst = t; else { langst = Math.max(langst, t - laatst); if (t - laatst >= 3) leeg++; }
  ev = new Set();
}
console.log(`tijd ${p.time?.toFixed(1)} s, gemiddeld ${Math.round(som / n * 3.6)} km/u, langste lege stuk ${langst} s, seconden in een leeg stuk van 3 s of meer: ${leeg}`);
