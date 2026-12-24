// Meet een piste: hoe lang, hoe snel, hoe ver ze opzij wijst, waar er te lang niets gebeurt, of de binnenweg wint, en waar proefrijders vallen (ook een kind van negen).
// Voor de pistemaker (test/pistemaker.mjs): elke piste van de dag wordt zo nagereden voor ze in de kalender komt.
import { rnd, kid, PROF } from '../balans/kind.mjs';
globalThis.localStorage ||= { getItem: () => null, setItem() {} };
export const { buildWorld, TRACKS } = await import('../../src/track.js');
const { createRace, gridRace, goRace, stepRace, autopilot, useItem } = await import('../../src/sim.js'), { T: T0, S } = await import('../../src/tune.js'), { zuigOp } = await import('../../src/ruimte.js'), { zweeft } = await import('../../src/zweefbaan.js');
const DT = 1 / 60, G = 180 / Math.PI, F = {};
const tuneVan = (W) => { if (!W.regel || !W.regel.mul) return T0; const u = { ...T0 }; for (const k in W.regel.mul) u[k] = T0[k] * W.regel.mul[k]; return u; };
const wat = (p) => p.crashCause + (p.dierS && p.crashCause === 'boom' ? ':' + p.dierS : '');

// één rit: rijdt van plaat naar plaat, en neemt de binnenweg als kort = true
function rit(W, T, seed, kort) {
  const R = createRace(W, seed); gridRace(R); goRace(R); const p = R.player, uit = { val: [], leeg: 0, waar: 0, split: 0, p1: false, jacht: 0 }; let t0 = null, laatst = 0;
  const doelen = [...W.pads.filter((q) => q.path === 0 || q.soort).map((q) => ({ path: q.path, s: q.s, d: q.d })), ...W.rails.filter((q) => !q.geheim).map((q) => ({ path: 0, s: q.s0, d: q.pts[0][0] })), ...W.gates].sort((a, b) => a.s - b.s);
  for (let i = 0; i < 60 * 200 && !p.finished; i++) {
    let a = autopilot(p, W, T, { nerve: 0.9, shortcut: kort }); const q = doelen.find((x) => x.path === p.path && x.s > p.s);
    if (p.mode === 'race' && !p.air && q && q.s - p.s < 70 && !(kort && p.path === 0 && p.s > W.sA - 130 && p.s < W.sA) && !W.obstacles.some((o) => o.path === p.path && o.s > p.s && o.s < p.s + 26 && Math.abs(o.d - p.d) < o.r + 1.3)) {
      W.paths[p.path].at(p.s, F); const z = zuigOp(W, p), b = 0.65 * p.v * p.v * F.k * (1 - Math.min(1, Math.abs(F.bk) / 0.3) * 0.75) * (p.boosting ? 0.3 : 1) * (z ? 0.25 : 1) - (z ? z.v * Math.sign(F.k) : 0), u = (q.d - p.d) * 1.4 - p.vd * 0.25 + b;
      a = { l: u < -1, r: u > 1, auto: true };
    }
    if (kort && p.path === 0 && p.s > W.sA - 118 && p.s < W.sA && !p.rail) { const u = (W.dB0 + 2 - p.d) * 1.2 - p.vd * 0.4; a = { l: u < -1, r: u > 1, auto: true, kort: true }; }
    stepRace(R, a, DT, T, S, i * DT); if (p.path === 1) uit.p1 = true;
    if (t0 == null && p.path === 0 && p.s > W.sA - 20) t0 = i; if (t0 != null && !uit.split && p.path === 0 && p.s > W.sB + 20) uit.split = (i - t0) * DT;
    if (p.av != null) uit.jacht += DT;
    let iets = p.h > 1.2 || p.rail; for (const e of p.ev) { if (!/^(land|steer|step|pushed|hop)/.test(e)) iets = true; if (e === 'crash' || e === 'fall' || e === 'ravine' || e === 'buried') uit.val.push(`${wat(p)}@${p.path ? 'kort' : ''}${Math.round(p.s)}`); }
    if (iets) { if (i * DT - laatst > uit.leeg && laatst > 0) { uit.leeg = i * DT - laatst; uit.waar = Math.round(p.s); } laatst = i * DT; }
  }
  uit.tijd = p.finished ? p.time : 200; return uit;
}
// een slordige rijder: hoe lang, en hoe vaak valt hij?
function slordig(W, T, wie) {
  let t0 = 0, n = 0; const v = {};
  for (let z = 1; z <= 2; z++) {
    Math.random = rnd(z * 31 + 5); const R = createRace(W, 11), p = R.player, stuur = kid(PROF[wie], z); gridRace(R); goRace(R); let t = 0;
    while (t < 200 && !p.finished) { stepRace(R, stuur(p, R.W, T, t, DT), DT, T, S, t); if (p.item && p.itemT == null) useItem(R, p, T); for (const e of p.ev) if (e === 'crash' || e === 'fall' || e === 'ravine') { v[wat(p)] = (v[wat(p)] || 0) + 0.5; n += 0.5; } t += DT; }
    t0 += t / 2;
  }
  return { t: t0, n, v };
}
export function meet(id, { ritten = 3, kind = true } = {}) {
  const W = buildWorld(id), T = tuneVan(W), P = W.main, A = [], zweef = zweeft(W); let hoek = 0, dicht = 1e9, waarDicht = '';
  const rondes = []; { let s = 0; for (const g of TRACKS[id].course) { if (Math.abs(g.turn || 0) > 300) rondes.push([s, s + g.len, Math.sign(g.turn)]); s += g.len; } }   // hele rondes tellen niet mee in de hoek, en komen altijd dicht bij zichzelf
  const af = (s) => rondes.reduce((a, [x, , k]) => a + (s > x - 8 ? k * 2 * Math.PI : 0), 0), inR = (s) => rondes.some(([x, y]) => s > x - 10 && s < y + 10), bij = (s) => rondes.some(([x, y]) => s > x - 150 && s < y + 190);
  for (let s = 0; s < W.sFinish; s += 6) { P.at(s, F); const th = F.th - af(s); if (!inR(s) && Math.abs(th) > Math.abs(hoek)) hoek = th; A.push([F.x, F.z]); }
  for (let i = 0; i < A.length; i++) for (let j = i + 22; j < A.length; j++) { if (bij(i * 6) && bij(j * 6)) continue; const d = Math.hypot(A[i][0] - A[j][0], A[i][1] - A[j][1]); if (d < dicht) { dicht = d; waarDicht = i * 6 + '~' + j * 6; } }
  P.at(W.sA, F); const vork = (F.th - af(W.sA)) * G, oud = Math.random, gem = (a, f) => a.reduce((s, x) => s + f(x), 0) / (a.length || 1);
  Math.random = rnd(77); const nrs = Array.from({ length: ritten }, (_, i) => i + 1), l = nrs.map((k) => rit(W, T, k, false)), kort = nrs.map((k) => rit(W, T, k, true)).filter((r) => r.p1), stil = l.reduce((a, b) => (b.leeg > a.leeg ? b : a));
  const uit = { id, m: Math.round(W.sFinish), t: gem(l, (r) => r.tijd), hoek: hoek * G, vork, dicht, waarDicht, zweef, leeg: stil.leeg, waar: stil.waar, kort: kort.length ? gem(l, (r) => r.split) - gem(kort, (r) => r.split) : -9, val: l.flatMap((r) => r.val), jacht: gem(l, (r) => r.jacht), kind: kind ? slordig(W, T, 'kind9') : null, vlot: kind ? slordig(W, T, 'slip') : null };
  Math.random = oud; return uit;
}
// wat is er mis? Een lege lijst = goed genoeg voor de kalender. De grenzen komen van de honderd gebouwde pistes (24 dec)
export function mis(q) {
  const u = [], w = (v) => Object.entries(v).map(([k, n]) => k + '×' + n).join(' ');
  if (q.m < 2750 || q.m > 3500) u.push('lengte ' + q.m); if (q.t < (q.id.endsWith('turbo') ? 62 : 70) || q.t > 93) u.push('tijd ' + q.t.toFixed(0)); if (!q.zweef && Math.abs(q.hoek) > 72) u.push('hoek ' + q.hoek.toFixed(0)); if (Math.abs(q.vork) > 6) u.push('vork ' + q.vork.toFixed(0));
  if (!q.zweef && q.dicht < 70) u.push(`dicht ${q.dicht.toFixed(0)} ${q.waarDicht}`); if (q.leeg > 4.8) u.push(`leeg ${q.leeg.toFixed(1)}@${q.waar}`); if (q.kort < 0.5 || q.kort > 5) u.push('binnenweg ' + q.kort.toFixed(1)); if (q.val.length > 3) u.push('val ' + q.val.join(' ')); if (q.jacht < 9) u.push('jacht ' + q.jacht.toFixed(0));
  if (q.kind && q.kind.n > 1) u.push(`kind valt ${q.kind.n} ${w(q.kind.v)}`); if (q.vlot && q.vlot.n > 1) u.push(`vlotte rijder valt ${q.vlot.n} ${w(q.vlot.v)}`); if (q.kind && q.kind.t > 104) u.push('kind doet er ' + q.kind.t.toFixed(0) + ' s over');
  return u;
}
