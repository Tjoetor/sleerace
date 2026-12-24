// De slierten vlokken (src/sliert.js): node test/sliert.mjs [k/n] [piste,piste...]
// Per piste drie ritten van de automaat die elke sliert volgt, en drie zonder slierten. Kan elke sliert vol? Lokt er een in een gevaar? En hoeveel sneller ben je als je ze pakt?
// Goed = elke sliert is in minstens één rit helemaal gepakt, er vallen er niet meer dan zonder, en wie alles pakt wint hoogstens 9%.
globalThis.localStorage = { getItem() { return null; }, setItem() {} };
const { buildWorld } = await import('../src/track.js'); const { createRace, gridRace, goRace, stepRace, autopilot } = await import('../src/sim.js'); const { T, S } = await import('../src/tune.js');
const { BERGEN } = await import('../src/beker.js'); const { zuigOp } = await import('../src/ruimte.js'); const { legSlierten, sliertDoel, kanSliert } = await import('../src/sliert.js'); const { rnd } = await import('./balans/kind.mjs');
const args = process.argv.slice(2), deel = args.find((a) => /^\d+\/\d+$/.test(a)), ids = args.filter((a) => a !== deel).flatMap((a) => a.split(',')), DT = 1 / 60, F = {};
const alle = ids.length ? ids : BERGEN.flatMap((b) => b.pistes), [k, n] = deel ? deel.split('/').map(Number) : [1, 1], lijst = alle.filter((_, i) => i % n === k - 1), gem = (a) => a.reduce((s, x) => s + x, 0) / (a.length || 1);
function rit(id, nerve, sc, aan) {
  const W = buildWorld(id); if (aan) legSlierten(W); const R = createRace(W, 0); gridRace(R); goRace(R); const p = R.player, val = []; let in1 = false;
  const doelen = [...W.pads.filter((q) => q.path === 0 || q.soort || sc).map((q) => ({ path: q.path, s: q.s, d: q.d })), ...W.rails.filter((q) => !q.geheim).map((q) => ({ path: 0, s: q.s0, d: q.pts[0][0] })), ...W.gates].sort((a, b) => a.s - b.s);
  for (let i = 0; i < 60 * 200 && !p.finished; i++) {
    let a = autopilot(p, W, T, { nerve, shortcut: sc }); const q = aan && sliertDoel(W, p) != null ? null : doelen.find((x) => x.path === p.path && x.s > p.s);
    if (p.mode === 'race' && !p.air && q && q.s - p.s < 70 && !(sc && p.path === 0 && p.s > W.sA - 130 && p.s < W.sA) && !W.obstacles.some((o) => o.path === p.path && o.s > p.s && o.s < p.s + 26 && Math.abs(o.d - p.d) < o.r + 1.3)) {
      W.paths[p.path].at(p.s, F); const z = zuigOp(W, p), b = 0.65 * p.v * p.v * F.k * (1 - Math.min(1, Math.abs(F.bk) / 0.3) * 0.75) * (p.boosting ? 0.3 : 1) * (z ? 0.25 : 1) - (z ? z.v * Math.sign(F.k) : 0), u = (q.d - p.d) * 1.4 - p.vd * 0.25 + b; a = { l: u < -1, r: u > 1, auto: true };
    }
    if (sc && p.path === 0 && p.s > W.sA - 118 && p.s < W.sA && !p.rail) { W.main.at(p.s + 12, F); const u = (Math.max(F.wl + 1.6, W.dB0 + 2) - p.d) * 1.2 - p.vd * 0.4; a = { l: u < -1, r: u > 1, auto: true, kort: true }; }
    stepRace(R, a, DT, T, S, i * DT); if (p.path === 1) in1 = true; for (const e of p.ev) if (e === 'crash' || e === 'fall' || e === 'ravine' || e === 'buried') val.push([p.path, Math.round(p.s), p.crashCause]);
  }
  return { tijd: p.time, val, in1, had: W.sl ? W.sl.had : [], vol: W.sl ? W.sl.vol : 0, best: W.sl ? W.sl.best : 0, W };
}
let fout = 0; const winst = [], aantal = [];
for (const id of lijst) {
  Math.random = rnd(77); if (!kanSliert(buildWorld(id))) continue; const W = legSlierten(buildWorld(id)), rijen = W.slLen.map((len, sl) => { const l = W.slierten.filter((q) => q.sl === sl); return { sl, len, path: l[0].path, s0: l[0].s, s1: l[l.length - 1].s, d: l.map((q) => q.d) }; });
  const met = [[1.3, false], [0.8, false], [1, true]].map(([a, b]) => rit(id, a, b, true)), zonder = [[1.3, false], [0.8, false], [1, true]].map(([a, b]) => rit(id, a, b, false));
  // een sliert op de gewone weg telt in elke rit, een in de binnenweg enkel in de derde
  const mis = rijen.map((r) => ({ ...r, best: Math.max(...met.map((m) => m.had[r.sl] || 0)) })).filter((r) => r.best < r.len && (!r.path || met[2].in1)), slecht = mis.filter((r) => r.best < r.len - 1);
  const lok = rijen.map((r) => ({ ...r, v: met.flatMap((m) => m.val.filter(([p, s]) => p === r.path && s > r.s0 - 4 && s < r.s1 + 45)), z: zonder.flatMap((m) => m.val.filter(([p, s]) => p === r.path && s > r.s0 - 4 && s < r.s1 + 45)) })).filter((r) => r.v.length > r.z.length);
  const w = gem(zonder.map((r, i) => (r.tijd - met[i].tijd) / r.tijd * 100)); winst.push(w); aantal.push(rijen.length); if (slecht.length || lok.length) fout++;
  console.log(`${id.padEnd(9)} ${String(rijen.length).padStart(2)} slierten, vol ${met.map((m) => m.vol).join(' ')}, reeks ${Math.max(...met.map((m) => m.best))}, ${w.toFixed(1)}% sneller, val ${met.reduce((s, m) => s + m.val.length, 0)} (zonder ${zonder.reduce((s, m) => s + m.val.length, 0)})${slecht.length ? ' | NIET VOL: ' + slecht.map((r) => `${r.path ? 'K' : ''}${Math.round(r.s0)} ${r.best}/${r.len} [${r.d[0]} ${r.d[r.d.length >> 1]} ${r.d[r.d.length - 1]}]`).join(', ') : ''}${lok.length ? ' | LOKT: ' + lok.map((r) => `${r.path ? 'K' : ''}${Math.round(r.s0)} ${r.v.map((q) => q[2] + '@' + q[1]).join(' ')}`).join(', ') : ''}`);
}
console.log(`sliert ${k}/${n}: ${winst.length} pistes, ${gem(aantal).toFixed(1)} slierten per piste, gemiddeld ${gem(winst).toFixed(1)}% sneller, ${fout} pistes nakijken`);
