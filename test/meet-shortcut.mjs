// Meetscript (geen vaste test): tijd over de splitsing, veilige lus tegen shortcut, voor drie rijstijlen van de stuurautomaat.
// Gebruik vanuit de repo-map: node test/meet-shortcut.mjs  (optioneel een JSON met trees, padHw, snowV, snow om een variant te proberen)
const root = process.cwd();
const { buildWorld } = await import(root + '/src/track.js');
const { createRacer, resetRacer, stepRacer, autopilot } = await import(root + '/src/sim.js');
const { T } = await import(root + '/src/tune.js');
const W = buildWorld();
for (const ob of W.obstacles) if (ob.mover) ob.d = 99;
const cfg = JSON.parse(process.argv[2] || '{}');
if (cfg.trees) { for (let i = W.obstacles.length - 1; i >= 0; i--) if (W.obstacles[i].path === 1) W.obstacles.splice(i, 1); for (const [s, d] of cfg.trees) W.obstacles.push({ path: 1, s, d, r: 0.7 }); }
if (cfg.padHw) W.pads.find(p => p.path === 1).hw = cfg.padHw;
if (cfg.snowV) T.snowV = cfg.snowV;
if (cfg.snow) W.snow = cfg.snow.map(([s0, s1]) => ({ path: 1, s0, s1 }));
if (cfg.noPad) W.pads = W.pads.filter(p => p.path !== 1);
function seg(short, nerve) {
  const r = createRacer(0, true); resetRacer(r, W, 0, W.sA - 90); r.mode = 'race'; r.v = 22; r.d = 0;
  let t = 0, vmin = 99, tin = 0; const log = [], dt = 1 / 120;
  while (!(r.path === 0 && r.s >= W.sB + 36) && t < 90) {
    stepRacer(r, autopilot(r, W, T, { shortcut: short, nerve }), dt, W, T, {}); t += dt;
    for (const ev of r.ev) { if (ev === 'crash') log.push(`${r.crashCause}@${r.path ? 'S' : ''}${r.s.toFixed(0)}`); if (ev === 'snow') log.push('sneeuw-zonder-boost'); if (ev === 'back') log.push('terug'); }
    if (r.path === 1) { vmin = Math.min(vmin, r.v); tin += dt; }
  }
  return { t, log, vmin: vmin * 3.6, tin };
}
for (const n of [0.8, 1.0, 1.1]) { const a = seg(false, n), b = seg(true, n); console.log(`nerve ${n}: veilig ${a.t.toFixed(1)} s ${a.log.join(' ')} | shortcut ${b.t.toFixed(1)} s (erin ${b.tin.toFixed(1)} s, traagst ${b.vmin.toFixed(0)} km/u) ${b.log.join(' ')} → winst ${(a.t - b.t).toFixed(1)} s`); }
