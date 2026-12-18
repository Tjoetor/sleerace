// Sneeuwpoppen-bowling op de Sneeuwpoppenwand, rekentest (alleen node). node test/bowling.mjs
import { buildWorld, DS } from '../src/track.js';
import { createRace, gridRace, goRace, stepRace, useItem, popTaken } from '../src/sim.js';
import { T, S } from '../src/tune.js';
import { BOWL, ringDs, feestVeld, feestPunten, bosGang } from '../src/feest.js';
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) process.exitCode = 1; };
const rnd = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---- de wand: breed en steil, bosgangen, sneeuwpoppen in de gangen, de reus op het dorpsplein
{ const W = buildWorld('bowling'), A = W.arena, F0 = {}, F1 = {}; W.main.at(0, F0); W.main.at(A.L - 1e-3, F1);
  ok(W.spel === 'bowling' && A && A.lus && !W.night, 'bowling is een feestspel op een eigen wand, overdag');
  ok(Math.hypot(F1.x - F0.x, F1.z - F0.z) < 0.2 && Math.abs(F1.y - F0.y) < 0.3, `de lus sluit (${Math.hypot(F1.x - F0.x, F1.z - F0.z).toFixed(2)} m, hoogte ${(F1.y - F0.y).toFixed(2)} m)`);
  let lo = 0, breed = 0; for (let s = 0; s < A.L; s += DS) { W.main.at(s, F1); lo = Math.min(lo, F1.y - F0.y); breed = Math.max(breed, F1.wr - F1.wl); }
  ok(lo < -90 && breed >= 46, `de wand is ${(-lo).toFixed(0)} m hoog en ${breed.toFixed(0)} m breed`);
  ok(W.lanes.length === 2 && W.lanes[0].div.length === 2 && W.lanes[1].div.length === 3, 'twee bosstukken: eerst drie gangen, dan vier');
  const boom = (z, d) => W.obstacles.some((o) => o.path === 0 && o.s > z.s0 && o.s < z.s1 && Math.abs(o.d - d) < 0.3);
  ok(W.lanes.every((z) => z.div.every((d) => boom(z, d))), 'de gangen zijn rijen bomen');
  ok(W.pins.length >= 30 && W.pins.every((p) => !W.obstacles.some((o) => o.path === 0 && Math.abs(o.s - p.s) < 2 && Math.abs(o.d - p.d) < 2)), `${W.pins.length} sneeuwpoppen, geen enkele in een bomenrij`);
  ok(W.reus && W.pads.some((p) => p.hw >= 4 && p.s < W.reus.s && W.reus.s - p.s < 25), 'de reus staat op het plein, met een brede boostbalk recht ervoor');
  ok(W.cannons.length === 1 && W.lifts.some((l) => l.v === 60), 'turbotapijt en kanon terug naar de top');
  ok(!(W.sA < A.L) && feestVeld(W) === 8, 'geen shortcut, acht sleeën');
  const g = bosGang(W, W.lanes[1].s0 + 10, 3); ok(g && g.lo === 0 && g.hi === 12, 'bosGang: de gang tussen twee rijen');
}

const nieuw = (seed, dur = BOWL.DUR) => { const W = buildWorld('bowling'); Math.random = rnd(seed); const R = createRace(W, feestVeld(W) - 1); R.dur = dur; gridRace(R); return R; };
const speel = (R, sec, fn, items = true) => { let wait = 0; const dt = 1 / 120; for (let i = 0; i < sec * 120; i++) { stepRace(R, null, dt, T, { ...S, ai: 1 }, R.tt = (R.tt || 0) + dt); if (items && R.player.item && (wait += dt) > 0.8) { useItem(R, R.player, T); wait = 0; } if (fn) fn(R); } };
const go = (R) => { speel(R, 3); goRace(R); };

{ const R = nieuw(3), A = R.W.arena, me = R.player;
  ok(R.racers.length === 8 && R.racers.every((r) => r.s > A.top && r.s < A.top + A.topLen), 'iedereen start bovenop');
  ok(R.pops.length === R.W.pins.length + 1 && R.pops.filter((p) => p.reus).length === 1 && R.pops.every((p) => p.up), 'alle sneeuwpoppen en de reus staan recht');
  go(R); R.racers.forEach((r) => { if (r !== me) r.mode = 'done'; });
  // drie in een reeks: 1 + 1 + 2
  const drie = R.pops.filter((p) => !p.reus).slice(0, 3), p0 = me.pts || 0;
  for (const p of drie) { me.s = p.s; me.d = p.d; me.h = 0; speel(R, 0.3, null, false); }
  ok(drie.every((p) => !p.up) && (me.pts || 0) - p0 === 4, `drie sneeuwpoppen binnen 2 s: ${(me.pts || 0) - p0} punten (1 + 1 + 2)`);
  // na BACK s staan ze weer recht, op dezelfde plek
  const plek = drie.map((p) => [p.s, p.d]); speel(R, BOWL.BACK + 0.5, null, false);
  ok(drie.every((p, i) => p.up && p.s === plek[i][0] && p.d === plek[i][1]), `na ${BOWL.BACK} s staan ze weer recht, op dezelfde plek`);
  // de reus zonder boost: botsen, geen punten
  const rs = R.pops.find((p) => p.reus), p1 = me.pts || 0; let bots = false;
  rs.up = true; me.boost = 0; me.star = 0; me.s = rs.s - 1; me.d = rs.d; me.v = 25; for (let i = 0; i < 30; i++) { speel(R, 1 / 120, (R) => { if (me.ev.includes('reusBots')) bots = true; }, false); }
  ok(bots && rs.up && (me.pts || 0) === p1 && me.v < 8, 'de reus zonder boost: je botst, hij blijft staan');
  // met boost: 5 punten
  me.reusCd = 0; me.s = rs.s - 2; me.d = rs.d; me.v = 25; me.boost = 1; me.sliding = false; for (let i = 0; i < 60 && rs.up; i++) speel(R, 1 / 120, () => { me.boost = 1; }, false);
  ok(!rs.up && (me.pts || 0) - p1 === BOWL.REUS_PTS, `de reus met boost: +${(me.pts || 0) - p1}`);
  // online: een ander toestel nam een sneeuwpop
  const q = R.pops.find((p) => p.up && !p.reus); popTaken(R, q.k, q.gen); ok(!q.up, 'bericht van een ander toestel: de sneeuwpop gaat hier ook om');
}

// ---- drie volledige spellen met computer-sleeën
for (const seed of [5, 6, 7]) {
  const R = nieuw(seed); go(R); const ev = {}; let vMax = 0;
  speel(R, BOWL.DUR, (R) => { for (const r of R.racers) for (const e of r.ev) ev[e] = (ev[e] || 0) + 1; vMax = Math.max(vMax, R.player.v * 3.6); });
  const pts = R.racers.map((r) => r.pts | 0), om = (ev.pop || 0) + (ev.pop2 || 0) + (ev.reeks || 0);
  console.log(`    seed ${seed}: omgereden ${om}, reeksen ${ev.reeks || 0}, reus ${ev.reus || 0}, gebotst ${ev.reusBots || 0}; punten ${pts.join(' ')}; top ${vMax.toFixed(0)} km/u; crashes ${ev.crash || 0}`);
  ok(om > 80, `seed ${seed}: veel sneeuwpoppen om (${om})`);
  ok((ev.reeks || 0) >= 5, `seed ${seed}: reeksen (${ev.reeks || 0})`);
  ok((ev.reus || 0) >= 2, `seed ${seed}: de reus gaat om (${ev.reus || 0} keer)`);
  ok(Math.min(...pts) > 3 && Math.max(...pts) < 100, `seed ${seed}: iedereen scoort (${Math.min(...pts)} tot ${Math.max(...pts)})`);
  ok(vMax >= 100, `seed ${seed}: snel: tot ${vMax.toFixed(0)} km/u`);
  ok((ev.crash || 0) <= 6, `seed ${seed}: weinig crashes (${ev.crash || 0})`);
}
{ const rows = feestPunten(1, 30, 'bowling'); ok(rows.length === 3 && rows[2][1] === 30, `winkelpunten voor 30 punten: ${rows.map((r) => r[1]).join(' + ')}`); }
