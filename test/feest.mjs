// Sneeuwbalfeest, rekentest (alleen node): de ring, vanzelf glijden, treffers en punten, items, mikhulp. node test/feest.mjs
import { buildWorld } from '../src/track.js';
import { createRace, gridRace, goRace, stepRace, useItem, makeBot } from '../src/sim.js';
import { T, S } from '../src/tune.js';
import { FEEST, feestItem, FEEST_ITEMS, ringDs, feestOrder, feestPunten } from '../src/feest.js';
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) process.exitCode = 1; };
const rnd = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const W = buildWorld('feest'), A = W.arena, F = {};

// de ring sluit: begin en einde liggen op dezelfde plek en in dezelfde richting
{ const a = {}, b = {}; W.main.at(0, a); W.main.at(A.L, b); const dth = Math.abs(Math.atan2(Math.sin(b.th - a.th), Math.cos(b.th - a.th)));
  ok(Math.hypot(a.x - b.x, a.z - b.z) < 1.2 && dth < 0.03, `de ring sluit: ${Math.hypot(a.x - b.x, a.z - b.z).toFixed(2)} m en ${(dth * 180 / Math.PI).toFixed(1)}° verschil, ${A.L} m rond, straal ${A.R.toFixed(1)} m`);
  let lo = 99; for (let s = 0; s < A.L; s += 2) { W.main.at(s, F); lo = Math.min(lo, F.wr - F.wl); } ok(lo >= 17, `overal ${lo.toFixed(0)} m breed`); }
ok(ringDs(176, 170, 4) === 10 && ringDs(176, 4, 170) === -10 && ringDs(176, 10, 50) === 40, 'afstanden in de ring rekenen over het begin heen');

// items: alleen gooi-items, achteraan vaker x3 en de ster
{ Math.random = rnd(5); const cnt = (rank) => { const c = {}; for (let i = 0; i < 4000; i++) { const it = feestItem(rank, 6); c[it] = (c[it] || 0) + 1; } return c; };
  const voor = cnt(1), achter = cnt(6);
  ok(Object.keys({ ...voor, ...achter }).every((k) => FEEST_ITEMS.includes(k)), `alleen ${FEEST_ITEMS.join(', ')}`);
  ok(achter.bal3 > voor.bal3 * 2 && achter.ster > voor.ster * 2, `achteraan vaker x3 (${achter.bal3} tegen ${voor.bal3}) en ster (${achter.ster} tegen ${voor.ster}) op 4000`); }

// een heel feest: speler + 5 computer-sleeën, de automaat stuurt overal
const feest = (seed, spelerGooit = true) => {
  Math.random = rnd(seed); const R = createRace(W, FEEST.FIELD - 1), p = R.player; gridRace(R); goRace(R);
  let t = 0; const dt = 1 / 120, vs = [], laps = new Map(), lastS = new Map(), ev = {}; let minV = 99, tooFar = 0, crashes = 0, gooi = 0, wait = 0;
  while (t < FEEST.DUR) {
    stepRace(R, null, dt, T, { ...S, ai: 1 }, t); t += dt;
    if (spelerGooit && p.item && (wait += dt) > 0.8) { if (p.item === 'bal' || p.item === 'bal3') gooi++; useItem(R, p, T); wait = 0; }
    for (const r of R.racers) {
      if (r.mode === 'crash') crashes++;
      for (const e of r.ev) ev[e] = (ev[e] || 0) + 1;
      if (t > 6 && r.mode === 'race') { vs.push(r.v * 3.6); if (r.wob <= 0 && r.ice <= 0) minV = Math.min(minV, r.v * 3.6); }
      if (r.s < 0 || r.s >= A.L) tooFar++;
      const ls = lastS.get(r.id); if (ls != null && ls - r.s > A.L / 2) laps.set(r.id, (laps.get(r.id) || 0) + 1); lastS.set(r.id, r.s);
    }
  }
  return { R, p, vs, laps, minV, tooFar, crashes, ev, gooi };
};
const runs = [1, 2, 3].map((k) => feest(100 + k));
for (const [k, f] of runs.entries()) {
  const { R, p, vs, laps, minV, tooFar, crashes } = f, sum = R.racers.reduce((a, r) => a + r.pts, 0);
  vs.sort((a, b) => a - b); const med = vs[vs.length >> 1];
  ok(tooFar === 0 && [...laps.values()].every((n) => n >= 4) && laps.size === FEEST.FIELD, `feest ${k + 1}: iedereen blijft in de ring en glijdt rond (${Math.min(...laps.values())} tot ${Math.max(...laps.values())} rondjes in 2 minuten)`);
  ok(med > 35 && med < 47 && minV > 15, `feest ${k + 1}: snelheid ${med.toFixed(0)} km/u (mediaan), nooit stil (traagste buiten het wiebelen ${minV.toFixed(0)} km/u)`);
  ok(crashes === 0, `feest ${k + 1}: niemand crasht`);
  ok(sum >= 12 && sum <= 140, `feest ${k + 1}: ${sum} treffers samen; stand ${feestOrder(R.racers).map((r) => (r.isPlayer ? 'JIJ ' : '') + r.pts).join(' · ')}`);
  ok(R.order[0].pts >= R.order[R.order.length - 1].pts && R.order[0] === feestOrder(R.racers)[0] && p.rank === R.order.indexOf(p) + 1, `feest ${k + 1}: de stand volgt de punten (jij ${p.rank}e met ${p.pts})`);
}
{ const all = runs.reduce((a, f) => a + f.p.pts, 0), g = runs.reduce((a, f) => a + f.gooi, 0); ok(g > 0 && all / g > 0.3, `mikhulp: van ${g} ballen van de speler raakten er ${all} (${Math.round(all / g * 100)}%)`); }

// een treffer: wiebelen, 1,5 s onraakbaar, een punt voor de gooier
{ Math.random = rnd(9); const R = createRace(W, 1), p = R.player, b = R.racers[1]; gridRace(R); goRace(R);
  for (let i = 0; i < 600; i++) stepRace(R, null, 1 / 120, T, S, i / 120);
  p.s = 40; p.d = 0; b.s = 55; b.d = 2.5; b.item = null; b.shield = false; b.inv = 0; b.star = 0; p.item = 'bal'; p.itemN = 0; useItem(R, p, T);
  let hitAt = -1, inv = 0; for (let i = 0; i < 240; i++) { stepRace(R, null, 1 / 120, T, S, 5 + i / 120); if (hitAt < 0 && b.wob > 0) { hitAt = i; inv = b.inv; } }
  ok(hitAt >= 0 && p.pts === 1, `bal 2,5 m naast het spoor buigt af en raakt (punt voor de gooier: ${p.pts})`);
  ok(Math.abs(inv - FEEST.INV) < 0.02, `na de treffer ${inv.toFixed(2)} s onraakbaar`);
  b.s = p.s + 12; b.d = p.d + 9; b.inv = 0; b.shield = false; p.item = 'bal'; useItem(R, p, T); const was = p.pts; for (let i = 0; i < 120; i++) stepRace(R, null, 1 / 120, T, S, 7 + i / 120);
  ok(p.pts === was, 'wie 9 m opzij rijdt, wordt niet gezocht (de mikhulp blijft zacht)'); }
// remmen: trager, maar nooit stil
{ Math.random = rnd(4); const R = createRace(W, 0), p = R.player; gridRace(R); goRace(R); const both = { l: true, r: true };
  let lo = 99; for (let i = 0; i < 1200; i++) { stepRace(R, i < 600 ? null : both, 1 / 120, T, S, i / 120); if (i > 600) lo = Math.min(lo, p.v * 3.6); }
  ok(Math.abs(lo - FEEST.VMIN) < 1 && p.mode === 'race', `beide duimen: van ${FEEST.V} naar ${lo.toFixed(0)} km/u, niet stil`); }
// winkelpunten
{ const r1 = feestPunten(1, 8), r6 = feestPunten(6, 0), sum = (r) => r.reduce((a, x) => a + x[1], 0); ok(sum(r1) === 66 && sum(r6) === 24, `winkelpunten: winnaar met 8 treffers ${sum(r1)}, laatste zonder treffer ${sum(r6)}`); }
// online: KEYS blijft gelijk (de treffers gaan achteraan het bericht mee, zie main.js)
{ const { KEYS } = await import('../src/sim.js'); ok(KEYS.length === 24 && !KEYS.includes('pts'), 'online: de velden van een slee blijven dezelfde 24 (een oudere versie leest niets verkeerd)'); }
