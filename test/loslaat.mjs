// Waar kan je gewoon loslaten? node test/loslaat.mjs [k/n] [piste,piste...]   (Andy, 22 dec: "in het begin kan je een tijdje gewoon loslaten want je gaat toch goed")
// De automaat rijdt de piste alleen. Elke halve seconde rijdt een kopie van de slee verder zonder handen. Kost dat na vier seconden niets, dan doet je duim daar niets ter zake.
// SLIERT=0 = zonder de slierten vlokken (sliert.js).
// Per piste: het deel van de rit waarin loslaten niets kost, en de stukken waar dat langer dan vier seconden na elkaar zo is.
globalThis.localStorage = { getItem() { return null; }, setItem() {} };
const { buildWorld } = await import('../src/track.js'); const { createRace, gridRace, goRace, stepRace, autopilot } = await import('../src/sim.js'); const { T, S } = await import('../src/tune.js');
const { BERGEN } = await import('../src/beker.js'); const { zuigOp } = await import('../src/ruimte.js'); const { legSlierten, kanSliert, sliertDoel } = await import('../src/sliert.js'); const { rnd } = await import('./balans/kind.mjs');
const args = process.argv.slice(2), deel = args.find((a) => /^\d+\/\d+$/.test(a)), ids = args.filter((a) => a !== deel).flatMap((a) => a.split(',')), DT = 1 / 60, F = {};
const alle = ids.length ? ids : BERGEN.flatMap((b) => b.pistes), [k, n] = deel ? deel.split('/').map(Number) : [1, 1], lijst = alle.filter((_, i) => i % n === k - 1);
const ZOLANG = 4, KOST = 0.12, uitslag = [];
// alles wat van de wereld is, wordt gedeeld; al de rest (de slee, de blokken, de ballen) wordt gekopieerd
const vanW = (W) => { const s = new Set(), loop = (o, d) => { if (!o || typeof o !== 'object' || s.has(o) || d > 5) return; s.add(o); if (ArrayBuffer.isView(o)) return; for (const q of Array.isArray(o) ? o : Object.values(o)) loop(q, d + 1); }; loop(W, 0); return s; };
const kopie = (o, W, m = new Map()) => { if (!o || typeof o !== 'object' || W.has(o)) return o; if (m.has(o)) return m.get(o); const c = Array.isArray(o) ? [] : {}; m.set(o, c); for (const q in o) c[q] = kopie(o[q], W, m); return c; };
const LOS = { l: false, r: false };
for (const id of lijst) {
  Math.random = rnd(77); const W = buildWorld(id); if (process.env.SLIERT !== '0' && kanSliert(W)) legSlierten(W); const deelW = vanW(W), R = createRace(W, 0); gridRace(R); goRace(R); const p = R.player, spoor = [], foto = [];
  const doelen = [...W.pads.filter((q) => q.path === 0 || q.soort).map((q) => ({ path: q.path, s: q.s, d: q.d })), ...W.rails.filter((q) => !q.geheim).map((q) => ({ path: 0, s: q.s0, d: q.pts[0][0] })), ...W.gates].sort((a, b) => a.s - b.s);
  for (let i = 0; i < 60 * 200 && !p.finished; i++) {
    if (i % 30 === 0 && p.mode === 'race' && i > 60) foto.push([i, kopie(R, deelW), W.slierten && [W.slierten.map((q) => [q.weg, q.h]), JSON.stringify(W.sl)]]);
    let a = autopilot(p, W, T, { nerve: 0.9, shortcut: false }); const q = W.slierten && sliertDoel(W, p) != null ? null : doelen.find((x) => x.path === p.path && x.s > p.s);
    if (p.mode === 'race' && !p.air && q && q.s - p.s < 70 && !W.obstacles.some((o) => o.path === p.path && o.s > p.s && o.s < p.s + 26 && Math.abs(o.d - p.d) < o.r + 1.3)) {
      W.paths[p.path].at(p.s, F); const z = zuigOp(W, p), b = 0.65 * p.v * p.v * F.k * (1 - Math.min(1, Math.abs(F.bk) / 0.3) * 0.75) * (p.boosting ? 0.3 : 1) * (z ? 0.25 : 1) - (z ? z.v * Math.sign(F.k) : 0), u = (q.d - p.d) * 1.4 - p.vd * 0.25 + b; a = { l: u < -1, r: u > 1, auto: true };
    }
    stepRace(R, a, DT, T, S, i * DT); spoor.push([p.s, p.v, p.path, p.crashes, p.rail ? 'rail' : p.h > 1.2 ? 'lucht' : W.vallen.some((z) => z.path === p.path && p.s > z.s0 && p.s < z.s1) ? 'val' : p.av != null ? 'jacht' : p.mode !== 'race' ? 'crash' : '']);
  }
  const vrij = [], eind = spoor.length, vol = W.sl ? W.sl.vol : 0;
  for (const [i, K, sl] of foto) { const e = i + ZOLANG * 60; if (e >= eind) break; if (sl) { W.slierten.forEach((q, j) => { [q.weg, q.h] = sl[0][j]; }); W.sl = JSON.parse(sl[1]); } const f = K.player, c0 = f.crashes; for (let j = i; j < e && !f.finished; j++) stepRace(K, LOS, DT, T, S, j * DT); const [s, v, pad] = spoor[e - 1], kost = pad !== f.path ? 9 : (s - f.s) / Math.max(20, v); const wat = {}; for (let j = i; j < e; j += 6) wat[spoor[j][4]] = (wat[spoor[j][4]] || 0) + 1; vrij.push({ kick: 1 - (wat[''] || 0) / Math.ceil((e - i) / 6), t: i * DT, s: spoor[i][0], kost: f.crashes > c0 ? 9 : kost }); }
  const los = vrij.filter((q) => q.kost < KOST), stukken = []; let st = null; for (const q of vrij) { if (q.kost < KOST) { if (st) st.t1 = q.t; else st = { t0: q.t, t1: q.t, s0: q.s }; st.s1 = q.s; } else if (st) { stukken.push(st); st = null; } } if (st) stukken.push(st);
  const b20 = vrij.filter((q) => q.t < 20), begin = b20.filter((q) => q.kost < KOST).length / b20.length;   // de eerste twintig seconden, daar ging het Andy om
  const dood = vrij.filter((q) => q.kost < KOST && q.kick < 0.35);   // je duim doet niets ter zake en er gebeurt ook niets spannends (geen rail, sprong, val of achtervolging)
  // saai = een stuk van zes tellen of langer waarin je kan loslaten zonder iets te verliezen, en waarin ook niets spannends gebeurt
  if (process.env.DETAIL) for (const q of vrij) if (q.t < +process.env.DETAIL) console.log(id, q.t.toFixed(1).padStart(5), String(Math.round(q.s)).padStart(5), q.kost.toFixed(2).padStart(6), q.kost < KOST ? 'VRIJ' : '    ', `spannend ${(q.kick * 100).toFixed(0)}%`);
  if (process.env.DOODLIJST) for (const q of dood) console.log('DOOD', id, q.s);
  const saai = []; { let st = null; for (const q of [...vrij, { kost: 9 }]) { if (q.kost < KOST && q.kick < 0.5) { if (st) st.t1 = q.t; else st = { t0: q.t, t1: q.t, s0: q.s }; st.s1 = q.s; } else if (st) { if (st.t1 - st.t0 + ZOLANG >= 6) saai.push([st.s0, st.s1, st.t1 - st.t0 + ZOLANG]); st = null; } } }
  uitslag.push({ id, begin, saai: saai.reduce((s, q) => s + q[2], 0), saaiTekst: saai.map((q) => `${Math.round(q[0])}-${Math.round(q[1])}+ (${q[2].toFixed(1)} s)`).join('  '), deel: los.length / vrij.length, dood: dood.length / vrij.length, tekst: stukken.filter((q) => q.t1 - q.t0 >= 1).map((q) => `${Math.round(q.s0)}-${Math.round(q.s1)}+ (${(q.t1 - q.t0 + ZOLANG).toFixed(1)} s)`).join('  '), tijd: p.time, val: p.crashes, vol, slierten: W.slLen ? W.slLen.length : 0 });
}
uitslag.sort((a, b) => b.saai - a.saai); for (const q of uitslag) console.log(`${q.id.padEnd(9)} ${(q.deel * 100).toFixed(0).padStart(3)}% dood ${(q.dood * 100).toFixed(0).padStart(3)}% begin ${(q.begin * 100).toFixed(0).padStart(3)}% van ${q.tijd.toFixed(1)} s, vol ${q.vol}/${q.slierten}, val ${q.val} | saai ${q.saai.toFixed(1)} s: ${q.saaiTekst || '-'}`);
const g = (f) => (uitslag.reduce((s, q) => s + f(q), 0) / uitslag.length * 100).toFixed(1); console.log(`loslaat ${k}/${n}: ${uitslag.length} pistes, loslaten kost niets ${g((q) => q.deel)}% van de rit, in de eerste 20 s ${g((q) => q.begin)}%, en daar gebeurt ook niets ${g((q) => q.dood)}%, saaie stukken van 6 s of langer: ${(uitslag.reduce((s, q) => s + q.saai, 0) / uitslag.length).toFixed(1)} s per rit`);
