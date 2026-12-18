// Wie heeft de kroon? in de Kroonvallei, rekentest (alleen node). node test/kroon.mjs
import { buildWorld, DS } from '../src/track.js';
import { createRace, gridRace, goRace, stepRace, useItem, kroonPak, kroonDrop } from '../src/sim.js';
import { T, S } from '../src/tune.js';
import { KROON, ringDs, feestVeld, kroonRol, feestPunten } from '../src/feest.js';
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) process.exitCode = 1; };
const rnd = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---- de kom: vier graten rond een vlakke bodem, elk met een turbotapijt naar boven en een duik terug
{ const W = buildWorld('kroon'), A = W.arena, F0 = {}, F1 = {}; W.main.at(0, F0); W.main.at(A.L - 1e-3, F1);
  ok(W.spel === 'kroon' && A && A.lus && W.night, 'kroon is een feestspel in een eigen kom, \'s avonds');
  ok(Math.hypot(F1.x - F0.x, F1.z - F0.z) < 0.2 && Math.abs(F1.y - F0.y) < 0.3, `de lus sluit (${Math.hypot(F1.x - F0.x, F1.z - F0.z).toFixed(2)} m, hoogte ${(F1.y - F0.y).toFixed(2)} m)`);
  let hi = -1e9, lo = 1e9; for (let s = 0; s < A.L; s += DS) { W.main.at(s, F1); hi = Math.max(hi, F1.y); lo = Math.min(lo, F1.y); }
  ok(hi - lo > 30, `de graten zijn ${(hi - lo).toFixed(0)} m hoog`);
  const tap = W.lifts.filter((l) => l.v); ok(tap.length === 4 && tap.every((l) => (l.s1 - l.s0) / (l.v / 3.6) <= 4.5), `vier turbotapijten van ${tap.map((l) => ((l.s1 - l.s0) / (l.v / 3.6)).toFixed(1)).join(', ')} s`);
  ok(!(W.sA < A.L), 'geen shortcut in de kom (hij ligt voorbij de lus, onder de grond)');
  ok(feestVeld(W) === 8, 'acht sleeën');
}

// ---- de losse kroon rolt altijd naar de bodem: uit een duik vooruit, van een tapijt achteruit
{ const W = buildWorld('kroon'), L = W.arena.L, F = {};
  const rol = (s0) => { const K = { s: s0, d: 0, v: 0 }; for (let i = 0; i < 30 * 120; i++) { W.main.at(K.s, F); kroonRol(K, F, L, 1 / 120); } W.main.at(K.s, F); return { s: K.s, y: F.y, v: K.v }; };
  const a = rol(180), b = rol(40), c = rol(90);   // c: bovenop de graat
  ok(a.y < 2.5 && Math.abs(a.v) < 0.05 && a.s > 200, `uit de duik: rolt naar beneden en ligt stil op de bodem (${a.s.toFixed(0)} m, ${a.y.toFixed(1)} m hoog)`);
  ok(b.y < 2.5 && Math.abs(b.v) < 0.05 && (b.s > L - 80 || b.s < 5), `van het tapijt: rolt terug naar het plein ervoor (${b.s.toFixed(0)} m, ${b.y.toFixed(1)} m hoog)`);
  ok(c.y < 2.5 && Math.abs(c.v) < 0.05, `(v ${c.v.toFixed(2)}) bovenop de graat: blijft niet liggen (${c.s.toFixed(0)} m, ${c.y.toFixed(1)} m hoog)`);
}

const nieuw = (seed, dur = KROON.DUR) => { const W = buildWorld('kroon'); Math.random = rnd(seed); const R = createRace(W, feestVeld(W) - 1); R.dur = dur; gridRace(R); return R; };
const speel = (R, sec, fn, items = true) => { let wait = 0; const dt = 1 / 120; for (let i = 0; i < sec * 120; i++) { stepRace(R, null, dt, T, { ...S, ai: 1 }, R.tt = (R.tt || 0) + dt); if (items && R.player.item && (wait += dt) > 0.8) { useItem(R, R.player, T); wait = 0; } if (fn) fn(R); } };
const go = (R) => { speel(R, 3); goRace(R); };

{ const R = nieuw(3), A = R.W.arena;
  ok(R.racers.length === 8 && R.racers.every((r) => ringDs(A.L, r.s, 0) > 0 && ringDs(A.L, r.s, 0) < 60), 'iedereen start op het laatste plein, net voor het eerste tapijt');
  ok(R.kroon && !R.kroon.r && R.kroon.s === KROON.START, `de kroon ligt bij de start los naast het paleis (${R.kroon.s} m)`);
  go(R); const me = R.player, K = R.kroon;
  // pakken
  K.s = me.s + 1; K.d = me.d; K.v = 0; const g0 = K.gen; speel(R, 0.2, null, false);
  ok(K.r === me && K.gen === g0 + 1 && me.ev !== undefined, 'wie door de kroon rijdt, heeft hem');
  // trager
  const v0 = []; for (const r of [me, R.racers[1]]) { r.s = 300; r.d = 0; r.v = 16; } speel(R, 0.01, null, false);
  // punten per seconde
  const p0 = me.pts || 0; me.kroonSafe = 99; speel(R, 3.02, null, false); ok((me.pts || 0) - p0 === 3, `drie seconden de kroon = ${(me.pts || 0) - p0} punten`);
  // van achteren geramd
  me.kroonSafe = 0; const b = R.racers.find((r) => r !== me && r.mode === 'race'); let los = false;
  for (let i = 0; i < 120 && K.r === me; i++) { b.path = me.path; b.s = me.s - 1.0; b.d = me.d; b.v = me.v + 3; speel(R, 1 / 120, null, false); }
  ok(K.r !== me, `van achteren geramd: de kroon is weg (nu ${K.r ? 'bij een ander' : 'los'})`);
  ok(me.kroonCd > 0, 'wie hem verloor, kan hem niet meteen terugpakken');
  // sneeuwbal
  if (K.r) kroonDrop(R, K.r); me.kroonCd = 0; kroonPak(R, me, false); me.kroonSafe = 0; me.inv = 0; me.shield = false;
  const c = R.racers.find((r) => r !== me && r.mode === 'race'); c.path = me.path; c.s = me.s - 8; c.d = me.d; c.item = 'bal'; c.itemT = 0; useItem(R, c, T);
  for (let i = 0; i < 240 && K.r === me; i++) { c.d = me.d; speel(R, 1 / 120, null, false); }
  ok(K.r !== me, 'een sneeuwbal tegen de drager: de kroon valt');
}
// trager met de kroon: zelfde vlak plein, zelfde slee, met en zonder kroon
{ const R = nieuw(4); go(R); const me = R.player, K = R.kroon; R.racers.forEach((r) => { if (r !== me) r.mode = 'done'; });
  const v = (met) => { if (K.r) kroonDrop(R, K.r, 0, false); if (met) kroonPak(R, me, false); me.kroonSafe = 99; me.kroonCd = 99; me.s = 614; me.d = 0; me.v = 60 / 3.6; me.vd = 0; speel(R, 3, null, false); return me.v * 3.6; };
  const zonder = v(false), met = v(true); ok(met < zonder * 0.95 && met > zonder * 0.88, `met de kroon trager: ${met.toFixed(1)} tegen ${zonder.toFixed(1)} km/u`); }

// ---- drie volledige spellen met computer-sleeën: de kroon wisselt vaak, de punten zijn verdeeld
for (const seed of [5, 6, 7]) {
  const R = nieuw(seed); go(R); const ev = {}; let los = 0, vMax = 0;
  speel(R, KROON.DUR, (R) => { for (const r of R.racers) for (const e of r.ev) ev[e] = (ev[e] || 0) + 1; if (!R.kroon.r) los += 1 / 120; vMax = Math.max(vMax, R.player.v * 3.6); });
  const pts = R.racers.map((r) => r.pts | 0), met = pts.filter((p) => p > 0).length, tot = pts.reduce((a, b) => a + b, 0);
  console.log(`    seed ${seed}: gepakt ${ev.kroonPak || 0}, geramd ${ev.kroonGeramd || 0}, geraakt ${ev.kroonRaak || 0}, los ${los.toFixed(0)} s; punten ${pts.join(' ')}; top ${vMax.toFixed(0)} km/u; crashes ${ev.crash || 0}`);
  ok((ev.kroonPak || 0) >= 8, `seed ${seed}: de kroon wisselt vaak (${ev.kroonPak || 0} keer gepakt)`);
  ok(met >= 4, `seed ${seed}: ${met} van de 8 sleeën hadden de kroon even`);
  ok(Math.max(...pts) < 130, `seed ${seed}: niemand houdt hem het hele spel (winnaar ${Math.max(...pts)})`);
  ok(tot > 120 && los < 60, `seed ${seed}: de kroon ligt maar ${los.toFixed(0)} s los (${tot} punten samen)`);
  ok(vMax >= 100, `seed ${seed}: snel: tot ${vMax.toFixed(0)} km/u`);
  ok((ev.crash || 0) <= 8, `seed ${seed}: weinig crashes (${ev.crash || 0})`);
}
// dubbele punten in de laatste 30 s
{ const R = nieuw(9, 40); go(R); const me = R.player; kroonPak(R, me, false); me.kroonSafe = 1e9; R.racers.forEach((r) => { if (r !== me) r.mode = 'done'; });
  speel(R, 12, null, false); const p1 = me.pts; me.kroonT = 0; speel(R, 3.02, null, false); ok(me.pts - p1 === 6, `de laatste 30 s: 2 punten per seconde (${me.pts - p1} in 3 s)`); }
// winkelpunten: zoals koning (een punt per seconde, dus minder per punt)
{ const rows = feestPunten(1, 90, 'kroon'); ok(rows.length === 3 && rows[2][1] === 30, `winkelpunten voor 90 kroonpunten: ${rows.map((r) => r[1]).join(' + ')}`); }
