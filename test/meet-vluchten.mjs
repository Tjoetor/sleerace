// Meetscript (geen vaste test): de stuurautomaat rijdt de hele baan; per rit de tijd, de crashes en elke vlucht (j = schans, c = kam, k = kanon).
// Gebruik vanuit de repo-map: node test/meet-vluchten.mjs
const root = process.cwd();
const { buildWorld } = await import(root + '/src/track.js');
const { createRacer, resetRacer, stepRacer, autopilot } = await import(root + '/src/sim.js');
const { T } = await import(root + '/src/tune.js');
const W = buildWorld(), m = W.main, F = {};
console.log('finish', W.sFinish, 'pad', m.len, 'zEnd', m.z[m.n - 1].toFixed(0), 'yEnd', m.y[m.n - 1].toFixed(0), 'thEnd', (m.th[m.n - 1] * 57.3).toFixed(0), 'bullys', W.obstacles.filter(o => o.mover).map(o => o.s).join(','), 'schansen', W.jumps.map(j => j.s).join(','), 'itemrijen', W.itemRows.filter(q => !q.path).map(q => q.s).join(','));
for (const o of W.obstacles) if (o.mover) o.d = 99;
for (const [name, opt] of [['automaat', {}], ['durver', { nerve: 1.1 }], ['voorzichtig', { nerve: 0.6, line: 0.3 }]]) {
  const r = createRacer(0, true); resetRacer(r, W); r.mode = 'race'; let t = 0, air0 = null, h = 0; const log = [], fl = [], dt = 1 / 120;
  while (!r.finished && t < 400) {
    stepRacer(r, autopilot(r, W, T, opt), dt, W, T, {}); t += dt;
    if (r.air) h = Math.max(h, r.h);
    for (const ev of r.ev) { if (ev === 'crash') log.push(`${r.crashCause}@${r.s.toFixed(0)}`); if (ev === 'jump' || ev === 'crest' || ev === 'cannon') { air0 = { s: r.s, t, k: ev === 'cannon' ? 'k' : ev[0], v: r.v }; h = 0; } if (ev === 'land' && air0) { if (t - air0.t > 0.4) fl.push(`${air0.k}${air0.s.toFixed(0)}:${(air0.v * 3.6).toFixed(0)}km/u ${(t - air0.t).toFixed(1)}s ${(r.s - air0.s).toFixed(0)}m ↑${h.toFixed(1)}`); air0 = null; } }
  }
  console.log(`${name}: ${r.finished ? r.time.toFixed(1) + ' s' : 'NIET GEFINISHT @' + r.s.toFixed(0)}  crashes ${log.join(' ')}\n   vluchten: ${fl.join(' | ')}`);
}
