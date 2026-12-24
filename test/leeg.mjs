// Waar gebeurt er te lang niets? node test/leeg.mjs [k/n] [piste,piste...]   (LANG_S=4.5 = vanaf zoveel seconden melden, SLIERT=0 = zonder slierten)
// Een vlotte automaat rijdt elke piste drie keer over de gewone weg en drie keer over de binnenweg. Er "gebeurt iets" bij alles wat je pakt, raakt, ontwijkt of springt,
// en ook zolang je op een rail hangt, in een val zit, achterna gezeten wordt of door iets meegesleurd wordt. Per leeg stuk: hoe lang, waar, en wat er wel ligt maar niet geraakt werd.
globalThis.localStorage = { getItem() { return null; }, setItem() {} };
const { buildWorld } = await import('../src/track.js'); const { createRace, gridRace, goRace, stepRace, autopilot } = await import('../src/sim.js'); const { T, S } = await import('../src/tune.js');
const { BERGEN } = await import('../src/beker.js'); const { zuigOp } = await import('../src/ruimte.js'); const { rnd } = await import('./balans/kind.mjs'); const { legSlierten, kanSliert, sliertDoel } = await import('../src/sliert.js');
const args = process.argv.slice(2), deel = args.find((a) => /^\d+\/\d+$/.test(a)), ids = args.filter((a) => a !== deel).flatMap((a) => a.split(',')), LANG = +(process.env.LANG_S || 4.5), DT = 1 / 60, F = {};
const alle = ids.length ? ids : BERGEN.flatMap((b) => b.pistes), [k, n] = deel ? deel.split('/').map(Number) : [1, 1], lijst = alle.filter((_, i) => i % n === k - 1);
const STIL = /^(land|steer|step|pushed|hop|val0|val1)/, ZONES = ['vallen', 'hopen', 'avalanches', 'water', 'duinen', 'stroom', 'zuig', 'span', 'ruk', 'banden', 'wind', 'zand', 'zweef', 'moguls', 'stairs', 'planken', 'schijn', 'ijs', 'lava', 'mais', 'heggen', 'hal', 'duister', 'softs', 'airs', 'lifts', 'tunnels'];
const zones = (W, path, s0, s1) => ZONES.filter((q) => Array.isArray(W[q]) && W[q].some((z) => (z.path || 0) === path && z.s0 < s1 && z.s1 > s0));
const LOS = [['plaat', 'pads'], ['ring', 'gates'], ['rail', 'rails'], ['boom', 'obstacles'], ['blok', 'itemRows'], ['schans', 'jumps'], ['bord', 'signs'], ['hoop', 'hopen']];
const los = (W, path, s0, s1) => LOS.map(([naam, q]) => [naam, (W[q] || []).filter((o) => (o.path || 0) === path && (o.s ?? o.s0) > s0 + 6 && (o.s ?? o.s0) < s1 - 4).map((o) => `${Math.round(o.s ?? o.s0)}${o.d != null ? (o.d < -0.5 ? 'L' : o.d > 0.5 ? 'R' : 'M') : ''}`)]).filter((q) => q[1].length).map((q) => q[0] + ' ' + q[1].join(' ')).join(', ');
const bocht = (W, path, s0, s1) => { let r = 0, b = 0; for (let s = s0; s < s1; s += 4) { W.paths[path].at(Math.max(0, s), F); if (Math.abs(F.k) > Math.abs(r)) r = F.k; b += F.k * 4; } return `${(b * 57.3).toFixed(0)}°`; };
function rit(W, seed, sc) {
  const R = createRace(W, seed); gridRace(R); goRace(R); const p = R.player, uit = []; let laatst = 0, van = 0, pad0 = 0, wat = 'start', somT = 0;
  const doelen = [...W.pads.filter((q) => q.path === 0 || q.soort || sc).map((q) => ({ path: q.path, s: q.s, d: q.d })), ...W.rails.filter((q) => !q.geheim).map((q) => ({ path: 0, s: q.s0, d: q.pts[0][0] })), ...W.gates].sort((a, b) => a.s - b.s);
  for (let i = 0; i < 60 * 240 && !p.finished; i++) {
    let a = autopilot(p, W, T, { nerve: 0.9, shortcut: sc }); const q = W.slierten && sliertDoel(W, p) != null ? null : doelen.find((x) => x.path === p.path && x.s > p.s);
    if (p.mode === 'race' && !p.air && q && q.s - p.s < 70 && !(sc && p.path === 0 && p.s > W.sA - 130 && p.s < W.sA) && !W.obstacles.some((o) => o.path === p.path && o.s > p.s && o.s < p.s + 26 && Math.abs(o.d - p.d) < o.r + 1.3)) {
      W.paths[p.path].at(p.s, F); const z = zuigOp(W, p), b = 0.65 * p.v * p.v * F.k * (1 - Math.min(1, Math.abs(F.bk) / 0.3) * 0.75) * (p.boosting ? 0.3 : 1) * (z ? 0.25 : 1) - (z ? z.v * Math.sign(F.k) : 0), u = (q.d - p.d) * 1.4 - p.vd * 0.25 + b; a = { l: u < -1, r: u > 1, auto: true };
    }
    if (sc && p.path === 0 && p.s > W.sA - 118 && p.s < W.sA && !p.rail) { const u = (W.dB0 + 2 - p.d) * 1.2 - p.vd * 0.4; a = { l: u < -1, r: u > 1, auto: true, kort: true }; }
    stepRace(R, a, DT, T, S, i * DT); const t = i * DT, val = W.vallen.some((z) => z.path === p.path && p.s > z.s0 && p.s < z.s1);
    let iets = p.h > 1.2 || p.rail ? 'vlucht' : val ? 'val' : p.av != null ? 'jacht' : p.mode !== 'race' ? p.mode : ''; for (const e of p.ev) if (!STIL.test(e)) iets = e;
    if (iets) { if (t - laatst > LANG && laatst > 0) uit.push({ path: pad0, s0: van, s1: p.s, naar: p.path, t: t - laatst, na: wat, voor: iets }); laatst = t; van = p.s; pad0 = p.path; wat = iets; }
    somT = t;
  }
  if (somT - laatst > LANG) uit.push({ path: pad0, s0: van, s1: W.sFinish, naar: 0, t: somT - laatst, na: wat, voor: 'finish' });
  return { uit, tijd: p.time, kort: sc };
}
let totaal = 0;
for (const id of lijst) {
  Math.random = rnd(77); const W = buildWorld(id); if (process.env.SLIERT !== '0' && kanSliert(W)) legSlierten(W); const r = [1, 2, 3].flatMap((z) => [rit(W, z, false), rit(W, z, true)]), groepen = [];
  for (const q of r) for (const u of q.uit) { const g = groepen.find((x) => x[0].path === u.path && Math.min(x[0].s1, u.s1) - Math.max(x[0].s0, u.s0) > 0.4 * Math.min(x[0].s1 - x[0].s0, u.s1 - u.s0)); if (g) g.push(u); else groepen.push([u]); }
  const uit = groepen.filter((g) => g.length >= (g[0].path ? 2 : 3)).sort((a, b) => a[0].path - b[0].path || a[0].s0 - b[0].s0).map((g) => { const gem = (f) => g.reduce((s, x) => s + f(x), 0) / g.length, s0 = gem((x) => x.s0), s1 = g[0].path === g[0].naar ? gem((x) => x.s1) : g[0].path ? W.short.len : W.sA; return `   ${g[0].path ? 'KORT ' : ''}${Math.round(s0)}-${Math.round(s1)} ${gem((x) => x.t).toFixed(1)} s (${g.length}x) na ${g[0].na}, tot ${g[0].voor} | bocht ${bocht(W, g[0].path, s0, s1)} | ${zones(W, g[0].path, s0 + 8, s1 - 8).join(' ') || '-'} | ${los(W, g[0].path, s0, s1) || 'NIETS'}`; });
  totaal += uit.length; if (uit.length) console.log(id.padEnd(9) + `${Math.round(W.sFinish)} m, ${(r[0].tijd || 0).toFixed(0)} s\n` + uit.join('\n'));
}
console.log(`leeg ${k}/${n}: ${lijst.length} pistes, ${totaal} lege stukken van ${LANG} s of langer`);
