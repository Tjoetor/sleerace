// Ballonnengevecht op de Sneeuwballenberg, rekentest (alleen node). node test/ballon.mjs
import { buildWorld, DS } from '../src/track.js';
import { createRace, gridRace, goRace, stepRace, useItem } from '../src/sim.js';
import { T, S } from '../src/tune.js';
import { FEEST, BALLON, ringDs, feestOrder, feestVeld } from '../src/feest.js';
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) process.exitCode = 1; };
const rnd = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---- de Sneeuwballenberg (18 dec): een lus die sluit, ±150 m hoog, een turbotapijt van ±4 s, een kanon terug naar de top, drie routes
{ const W = buildWorld('ballon'), A = W.arena, F0 = {}, F1 = {}; W.main.at(0, F0); W.main.at(A.L - 1e-3, F1);
  ok(W.spel === 'ballon' && A && A.berg && A.lus, 'ballon is een feestspel op een eigen berg');
  ok(Math.hypot(F1.x - F0.x, F1.z - F0.z) < 0.2 && Math.abs(F1.y - F0.y) < 0.2, `de lus sluit (${Math.hypot(F1.x - F0.x, F1.z - F0.z).toFixed(2)} m, hoogte ${(F1.y - F0.y).toFixed(2)} m)`);
  let lo = 0; for (let s = 0; s < A.L; s += DS) { W.main.at(s, F1); lo = Math.min(lo, F1.y - F0.y); }
  ok(lo < -100 && lo > -200, `de berg is ${(-lo).toFixed(1)} m hoog`);
  const L0 = W.lifts[0]; ok(L0 && L0.v && (L0.s1 - L0.s0) / (L0.v / 3.6) <= 4.5, `het turbotapijt duurt ${((L0.s1 - L0.s0) / (L0.v / 3.6)).toFixed(1)} s`);
  ok(W.cannons.length === 1 && W.cannons[0].s1 > W.cannons[0].s && W.cannons[0].hw >= 12, 'een reuzenkanon onderaan het tapijt, over de hele breedte');
  ok(W.short && W.tunnels.some((z) => z.path === 1 && z.cave) && W.pipes.some((z) => z.lane) && W.gates.length >= 2 && W.pads.length >= 5, 'drie routes: ijstunnel links, boostplaten en poortjes in het midden, halfpipe rechts');
  ok(W.gaps.length === 1 && W.jumps.some((j) => j.gap), 'een sprong over het dal');
  ok(feestVeld(W) === 8, 'acht sleeën op de berg');
}

const speel = (seed, fn, dur = BALLON.DUR) => {
  const W = buildWorld('ballon'); Math.random = rnd(seed); const R = createRace(W, feestVeld(W) - 1); R.dur = dur; gridRace(R);
  let t = 0; const dt = 1 / 120, ev = {}; let wait = 0;
  while (t < 3) { stepRace(R, null, dt, T, { ...S, ai: 1 }, t); t += dt; }
  goRace(R); const t0 = t;
  while (t < t0 + dur) {
    stepRace(R, null, dt, T, { ...S, ai: 1 }, t); t += dt;
    if (R.player.item && (wait += dt) > 0.8) { useItem(R, R.player, T); wait = 0; }
    for (const r of R.racers) for (const e of r.ev) ev[e] = (ev[e] || 0) + 1;
    if (fn) fn(R, t - t0);
  }
  return { R, W, ev };
};

{ const W0 = buildWorld('ballon'), R0 = createRace(W0, feestVeld(W0) - 1); gridRace(R0);
  ok(R0.racers.length === 8 && R0.racers.every((r) => r.bal === BALLON.N && r.s > W0.arena.top && r.s < W0.arena.top + W0.arena.topLen), 'iedereen start bovenop het plateau met drie ballonnen');
}
const som = [];
for (const seed of [5, 6, 7]) {
  let rondes = 0, prev = 0, vMax = 0, dubbel = 0, laag = 1e9; const P0 = {};
  const { R, ev } = speel(seed, (R, t) => { const p = R.player; if (p.path === 0) { if (p.s < prev - 300) rondes++; prev = p.s; } vMax = Math.max(vMax, p.v * 3.6); if (t > BALLON.DUR - BALLON.DUBBEL) dubbel = 1;
    for (const r of R.racers) { if (r.bal < 0 || r.bal > BALLON.MAX) laag = -1; } });
  const pts = R.racers.map((r) => r.pts | 0), tot = pts.reduce((a, b) => a + b, 0); som.push(tot);
  console.log(`    seed ${seed}: knal ${ev.knal || 0}, gestolen ${ev.gestolen || 0}, alles kwijt ${ev.ballonOut || 0}, terug ${ev.ballonTerug || 0}; punten ${pts.join(' ')}; speler ${rondes} rondes, top ${vMax.toFixed(0)} km/u; crashes ${ev.crash || 0}`);
  ok((ev.knal || 0) > 10, `seed ${seed}: er knallen ballonnen (${ev.knal || 0})`);
  ok((ev.gestolen || 0) > 2, `seed ${seed}: er wordt gestolen van achteren (${ev.gestolen || 0})`);
  ok((ev.ballonTerug || 0) >= 1 && (ev.ballonOut || 0) >= (ev.ballonTerug || 0), `seed ${seed}: wie alles kwijt is, komt bovenaan terug`);
  ok(laag === 1e9, `seed ${seed}: nooit minder dan 0 of meer dan ${BALLON.MAX} ballonnen`);
  ok(rondes >= 3, `seed ${seed}: de speler rijdt ${rondes} rondes in 3 minuten`);
  ok(vMax >= 100, `seed ${seed}: snel: tot ${vMax.toFixed(0)} km/u`);
  ok((ev.crash || 0) <= 8, `seed ${seed}: weinig crashes (${ev.crash || 0} voor 8 sleeën in 3 minuten)`);
  ok((ev.cannon || 0) >= 8, `seed ${seed}: het kanon schiet (${ev.cannon || 0} keer)`);
  ok(Math.max(...pts) >= 6 && Math.max(...pts) < 60, `seed ${seed}: de winnaar heeft ${Math.max(...pts)} punten`);
}
// dubbele punten: een knal in de laatste 30 s telt 2
{ const { R } = speel(9, null, 40); ok(R.racers.some((r) => r.pts >= 2), 'laatste 30 s: punten tellen dubbel (korte ronde van 40 s)'); }
