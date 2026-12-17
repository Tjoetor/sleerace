// Free ride als snelle trickrun (17 dec): de kom (snel, veel sprongen) en de trickscore (draaien, grab, combo, crash als je niet lost).
// node test/trick.mjs   (±1 min) — rijdt ook de kind-automaten waarmee de medaillegrenzen geijkt zijn.
import { buildWorld } from '../src/track.js';
import { createRace, gridRace, goRace, stepRace } from '../src/sim.js';
import { T, S } from '../src/tune.js';
import { TRICK, MEDALS, medalOf, trickBase, trickName } from '../src/trick.js';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) { fails++; process.exitCode = 1; } };
const W = buildWorld('vrij'), P = W.main, F = {}, dt = 1 / 120;
const rnd = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

// 1. de punten
ok(trickBase(1, 0) === 250 && trickBase(2, 0) === 600 && trickBase(3, 0) === 1000 && trickBase(0, 0.1) === 0, `180 = 250, 360 = 600, 540 = 1000, een tikje grab telt niet`);
ok(trickBase(0, 1) === 900 && trickBase(2, 1) === Math.round((600 + 900) * 1.25 / 10) * 10, `grab van 1 s = 900; 360 + grab = een kwart extra (${trickBase(2, 1)})`);
ok(medalOf(4999) === 0 && medalOf(5000) === 1 && medalOf(12000) === 2 && medalOf(20000) === 3 && MEDALS.map((m) => m.pts).join() === '20,40,60', 'medailles 5.000 / 12.000 / 20.000 trickpunten, 20 / 40 / 60 winkelpunten');
ok(trickName({ halves: 2, grab: 0 }) === '360' && trickName({ halves: 1, grab: 0.6 }) === '180 GRAB' && trickName({ halves: 0, grab: 0.5 }) === 'GRAB', 'namen: 360, 180 GRAB, GRAB');

// 2. de kom: de stuurautomaat rijdt hem in ±90 s, bijna altijd boven 80 km/u, met om de 5 tot 8 s een sprong
{
  const R = createRace(W, 0), p = R.player; gridRace(R); goRace(R); let t = 0, n = 0, fast = 0, air = false; const up = [];
  while (!p.finished && t < 300) { stepRace(R, null, dt, T, { ...S }, t); t += dt; n++; if (p.v * 3.6 > 80) fast++; if (p.air && !air && p.airT < 1) up.push(t); air = p.air; }
  const gaps = up.slice(1).map((x, i) => x - up[i]), mid = gaps.slice().sort((a, b) => a - b)[gaps.length >> 1];
  ok(t > 70 && t < 105, `de stuurautomaat rijdt de kom in ${t.toFixed(0)} s (doel ±90)`);
  ok(fast / n > 0.85, `${Math.round(fast / n * 100)}% van de tijd boven 80 km/u`);
  ok(up.length >= 9 && mid >= 4.5 && mid <= 8, `${up.length} sprongen, meestal ${mid.toFixed(1)} s uit elkaar (doel 5 tot 8)`);
  ok(W.pipes.length === 2 && W.lips.length >= 12, `${W.pipes.length} halfpipes, ${W.lips.length} sneeuwruggen`);
}

// 3. in de lucht: één rit met vaste handen
function rit(plan, seed = 1) {
  Math.random = rnd(seed); const R = createRace(W, 0), p = R.player; gridRace(R); goRace(R);
  const inp = { l: false, r: false }; let t = 0, at = 0, k = -1; const ev = [];
  while (!p.finished && t < 200) {
    if (p.air && p.tk) { if (at === 0) k++; at += dt; Object.assign(inp, plan(at, k)); } else { at = 0; inp.l = inp.r = false; }
    stepRace(R, inp, dt, T, { ...S }, t); t += dt; for (const e of p.ev) if (e === 'tricknet' || e === 'trickfail' || e === 'comboOut') ev.push([e, p.trickLast && p.trickLast.pts]);
  }
  return { p, ev };
}
{
  const a = rit((t) => ({ l: t > 0.05 && t < 0.3, r: false }));   // elke sprong een 180, netjes gelost
  const nf = (x) => x.ev.filter((e) => e[0] === 'trickfail').length;
  ok(nf(a) === 0 && a.p.tricksN >= 9 && a.p.trickPts > 0, `elke sprong een 180: ${a.p.tricksN} tricks, ${nf(a)} keer niet gelost, ${a.p.trickPts} trickpunten`);
  ok(a.p.bestCombo >= 4, `wie elke rug neemt, houdt de combo vast (beste reeks ${a.p.bestCombo})`);
  const b = rit((t) => ({ l: t > 0.05, r: false }));   // nooit lossen
  ok(b.p.crashes >= 5 && b.p.tricksN === 0 && b.ev.some((e) => e[0] === 'trickfail'), `duim vasthouden tot de landing = crash (${b.p.crashes} crashes, 0 punten)`);
  const c = rit((t) => ({ l: t > 0.05 && t < 0.6, r: t > 0.05 && t < 0.6 }));   // grab
  ok(nf(c) === 0 && c.p.trickLast && c.p.trickLast.grab > 0.4 && c.p.trickLast.halves === 0, `twee duimen = grab (${c.p.trickLast && c.p.trickLast.grab.toFixed(2)} s), geen draai`);
  const d = rit(() => ({ l: false, r: false }));   // niets doen
  ok(nf(d) === 0 && d.p.trickPts === 0, 'niets doen in de lucht: geen punten, geen trickcrash');
  // een duim die je al vasthield bij het vertrek (sturen), telt niet: geen draai, geen crash
  Math.random = rnd(5); const R = createRace(W, 0), p = R.player; gridRace(R); goRace(R); let t = 0;
  while (!p.finished && t < 200) { stepRace(R, { l: true, r: false }, dt, T, { ...S }, t); t += dt; if (p.tk && p.tk.spin > 0) break; }
  ok(!(p.tk && p.tk.spin > 0) && p.crashes <= 2, `een duim die al vast was bij het vertrek doet niets in de lucht (crashes: ${p.crashes}, enkel tegen de bosrand/bomen)`);
}

// 4. medailles: kind-automaten (beginner = vooral 180, soms te laat gelost; goed = 360 en grabs)
const KIDS = { beginner: { mix: [0.3, 0.55, 0.05, 0.1, 0], slop: 0.25, late: 0.12 }, gemiddeld: { mix: [0.1, 0.35, 0.3, 0.15, 0.1], slop: 0.15, late: 0.08 }, goed: { mix: [0, 0.1, 0.45, 0.15, 0.3], slop: 0.08, late: 0.04 } };
function kind(K, seed) {
  const rr = rnd(seed); Math.random = rnd(seed + 7); const R = createRace(W, 0), p = R.player; gridRace(R); goRace(R);
  const inp = { l: false, r: false }; let t = 0, at = 0, plan = null, lane = 0;
  while (!p.finished && t < 300) {
    P.at(p.s, F);
    if (p.air && p.tk && at === 0) {
      const x = rr(); let k = 0, acc = 0; for (; k < 5; k++) { acc += K.mix[k]; if (x < acc) break; }
      const air = Math.max(0.5, (p.vh + Math.sqrt(p.vh * p.vh + 2 * T.grav * Math.max(0.3, p.h))) / T.grav), j = (rr() * 2 - 1) * K.slop, spinT = k === 2 || k === 4 ? Math.min(0.75, air - 0.25) : 0.375;
      plan = k === 0 ? null : k === 3 ? { both: true, t1: air * (0.55 + j) } : k === 4 ? { t1: 0.05 + spinT, g1: air * 0.85 } : { t1: 0.05 + spinT + j * 0.3 };
      if (plan && rr() < K.late) plan.t1 = air + 0.1;
    }
    let want = 0; if (Math.abs(lane - p.d) > 1.5) want = Math.sign(lane - p.d);
    if (rr() < dt / 3) lane = (rr() * 2 - 1) * Math.min(14, (F.wr - F.wl) / 2 - 8);
    for (const o of W.obstacles) { const ds = o.s - p.s; if (o.path === 0 && ds > 0 && ds < Math.max(14, p.v * 0.7) && Math.abs(o.d - p.d) < 2.2) { want = o.d >= p.d ? -1 : 1; break; } }
    if (p.d < F.wl + 4) want = 1; else if (p.d > F.wr - 4) want = -1;
    inp.l = want < 0; inp.r = want > 0;
    if (p.air && p.tk) { at += dt; inp.l = inp.r = false; if (plan) { const on = at > 0.05 && at < plan.t1; inp.l = on; inp.r = !!plan.both && on; if (plan.g1 && at >= plan.t1 && at < plan.g1) inp.l = inp.r = true; } } else at = 0;
    stepRace(R, inp, dt, T, { ...S }, t); t += dt;
  }
  return p.trickPts;
}
const med = {};
for (const [naam, K] of Object.entries(KIDS)) {
  const tp = []; for (let i = 0; i < 20; i++) tp.push(kind(K, 1000 + i * 17)); tp.sort((a, b) => a - b);
  const m = [1, 2, 3].map((x) => tp.filter((v) => medalOf(v) >= x).length / tp.length);
  if (process.env.ALLES) console.log(naam, tp.join(' '));
  med[naam] = m; console.log(`     ${naam.padEnd(9)} mediaan ${tp[10]}, beste ${tp[19]} · brons ${Math.round(m[0] * 100)}%, zilver ${Math.round(m[1] * 100)}%, goud ${Math.round(m[2] * 100)}%`);
}
ok(med.beginner[0] >= 0.3 && med.beginner[2] <= 0.15, 'een beginner haalt vaak brons, bijna nooit goud');
ok(med.gemiddeld[1] >= 0.25 && med.goed[1] >= 0.3 && med.goed[2] > 0 && med.goed[2] <= 0.4, 'een goed kind haalt geregeld zilver, soms goud');
console.log(process.exitCode ? '\nFOUTEN' : '\nalles ok');
