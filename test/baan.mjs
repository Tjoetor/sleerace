// Nakijken van een piste in één keer: node test/baan.mjs <piste> [piste...]
// Per piste: lengte, tijd van de automaat, grootste hoek, hoek bij de splitsing, hoe dicht de baan bij zichzelf komt, het langste stuk zonder gebeurtenis,
// waar de automaat valt, hoe een kind het doet (plaats en vallen), en wat de binnenweg oplevert. Een ! = nakijken.
globalThis.localStorage = { getItem() { return null; }, setItem() {} };
const { buildWorld } = await import('../src/track.js'); const { createRace, gridRace, goRace, stepRace, autopilot } = await import('../src/sim.js'); const { T, S } = await import('../src/tune.js');
const { kid, PROF, rnd, metSlierten } = await import('./balans/kind.mjs'); const { useItem } = await import('../src/sim.js'); const { zuigOp } = await import('../src/ruimte.js'); const { zweeft } = await import('../src/zweefbaan.js');   // een zwevende baan mag rond draaien en over zichzelf gaan
const DT = 1 / 60, F = {}, G = 180 / Math.PI;
function rit(W, seed, sc) {
  const R = createRace(W, seed); gridRace(R); goRace(R); const p = R.player, uit = { val: [], leeg: 0, waar: 0, ev: {}, split: 0, p1: false }; let t0 = null, laatst = 0;
  const doelen = [...W.pads.filter((q) => q.path === 0 || q.soort).map((q) => ({ path: q.path, s: q.s, d: q.d })), ...W.rails.filter((q) => !q.geheim).map((q) => ({ path: 0, s: q.s0, d: q.pts[0][0] })), ...W.gates].sort((a, b) => a.s - b.s);
  for (let i = 0; i < 60 * 240 && !p.finished; i++) {
    let a = autopilot(p, W, T, { nerve: 0.9, shortcut: sc }); const q = doelen.find((x) => x.path === p.path && x.s > p.s);
    if (p.mode === 'race' && !p.air && q && q.s - p.s < 70 && !(sc && p.path === 0 && p.s > W.sA - 130 && p.s < W.sA) && !W.obstacles.some((o) => o.path === p.path && o.s > p.s && o.s < p.s + 26 && Math.abs(o.d - p.d) < o.r + 1.3)) {
      W.paths[p.path].at(p.s, F); const z = zuigOp(W, p), b = 0.65 * p.v * p.v * F.k * (1 - Math.min(1, Math.abs(F.bk) / 0.3) * 0.75) * (p.boosting ? 0.3 : 1) * (z ? 0.25 : 1) - (z ? z.v * Math.sign(F.k) : 0), u = (q.d - p.d) * 1.4 - p.vd * 0.25 + b; a = { l: u < -1, r: u > 1, auto: true };
    }
    if (sc && p.path === 0 && p.s > W.sA - 118 && p.s < W.sA && !p.rail) { const u = (W.dB0 + 2 - p.d) * 1.2 - p.vd * 0.4; a = { l: u < -1, r: u > 1, auto: true, kort: true }; }   // wie de binnenweg wil, stuurt er vol naartoe
    stepRace(R, a, DT, T, S, i * DT); if (p.path === 1) uit.p1 = true; if (t0 == null && p.path === 0 && p.s > W.sA - 20) t0 = i; if (t0 != null && !uit.split && p.path === 0 && p.s > W.sB + 20) uit.split = (i - t0) * DT;
    let iets = p.h > 1.2 || p.rail; for (const e of p.ev) { if (!/^(land|steer|step|pushed|hop)/.test(e)) { iets = true; uit.ev[e] = (uit.ev[e] || 0) + 1; } if (e === 'crash' || e === 'fall' || e === 'ravine' || e === 'buried') uit.val.push(`${p.crashCause}${p.dierS && p.crashCause === 'boom' ? ':' + p.dierS : ''}@${p.path ? 'kort' : ''}${Math.round(p.s)}`); }
    if (iets) { if (i * DT - laatst > uit.leeg && laatst > 0) { uit.leeg = i * DT - laatst; uit.waar = Math.round(p.s); } laatst = i * DT; }
  }
  uit.tijd = p.time; return uit;
}
for (const id of process.argv.slice(2)) {
  const W = metSlierten(buildWorld(id)), P = W.main, A = []; let hi = 0, sh = 0, near = 1e9, na = '';
  for (let s = 0; s < W.sFinish; s += 6) { P.at(s, F); if (Math.abs(F.th) > Math.abs(hi)) { hi = F.th; sh = s; } A.push([F.x, F.z, F.y, s]); }
  for (let i = 0; i < A.length; i++) for (let j = i + 22; j < A.length; j++) { const d = Math.hypot(A[i][0] - A[j][0], A[i][1] - A[j][1]); if (d < near) { near = d; na = `${A[i][3]}~${A[j][3]}`; } }
  P.at(W.sA, F); const hA = F.th * G, l = [1, 2, 3].map((k) => rit(W, k, false)), k = [1, 2, 3].map((k) => rit(W, k, true)).filter((r) => r.p1), gem = (a, f) => a.reduce((s, x) => s + f(x), 0) / (a.length || 1);
  const slecht = l.reduce((a, b) => (b.leeg > a.leeg ? b : a)), W0 = gem(l, (r) => r.split) - gem(k, (r) => r.split), vl = l.flatMap((r) => r.val), ev = {}; for (const r of l) for (const e in r.ev) ev[e] = (ev[e] || 0) + r.ev[e] / 3;
  const kd = ['kind9', 'slip'].map((pr) => { let t0 = 0, pl = 0, v = {}, n = 0; for (let z = 1; z <= 2; z++) { const oud = Math.random; Math.random = rnd(z * 31 + 5); const R = createRace(metSlierten(buildWorld(id)), 11), p = R.player; gridRace(R); goRace(R); const inp = kid(PROF[pr], z); let t = 0; while (t < 240 && !p.finished) { stepRace(R, inp(p, R.W, T, t, DT), DT, T, S, t); if (p.item && p.itemT == null) useItem(R, p, T); for (const e of p.ev) if (e === 'crash' || e === 'fall' || e === 'ravine') { const w = p.crashCause + (p.dierS && p.crashCause === 'boom' ? ':' + p.dierS : ''); v[w] = (v[w] || 0) + 0.5; n += 0.5; } t += DT; } t0 += t / 2; pl += p.rank / 2; Math.random = oud; } return `${pr} ${t0.toFixed(0)}s pl ${pl.toFixed(0)} val ${n} ${JSON.stringify(v).replace(/["{}]/g, '')}`; });
  console.log(`${id.padEnd(8)} ${Math.round(W.sFinish)} m  ${gem(l, (r) => r.tijd || 240).toFixed(0)} s | hoek ${(hi * G).toFixed(0)}@${sh}${Math.abs(hi * G) > 72 && !zweeft(W) ? '!' : ''} splitsing ${hA.toFixed(0)}${Math.abs(hA) > 6 ? '!' : ''} dichtst ${near.toFixed(0)} ${na}${near < 70 && !zweeft(W) ? '!' : ''} | leeg ${slecht.leeg.toFixed(1)}s@${slecht.waar}${slecht.leeg > 5 ? '!' : ''} | binnenweg ${k.length ? W0.toFixed(1) + 's' : 'nooit!'} | geheim ${W.geheim ? Math.round(W.geheim.s) + (W.geheim.d < 0 ? 'L' : 'R') : 'geen!'} | val ${vl.length ? vl.join(' ') : '-'}`);
  console.log(`         ${kd.join(' | ')} | rakel ${((ev.rakel || 0) + (ev.rakel2 || 0)).toFixed(0)} dier ${((ev.dier || 0) + (ev.beuk || 0)).toFixed(0)} plaat ${(ev.pad || 0).toFixed(0)} ster ${(ev.railster || 0).toFixed(0)} blokken ${W.items ? W.items.length : ''}`);
}
