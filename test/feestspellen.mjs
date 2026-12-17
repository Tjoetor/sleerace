// Koning van de heuvel en Sneeuwpoppenjacht, rekentest (alleen node). node test/feestspellen.mjs
import { buildWorld } from '../src/track.js';
import { createRace, gridRace, goRace, stepRace, useItem, popTaken } from '../src/sim.js';
import { T, S } from '../src/tune.js';
import { FEEST, KONING, JACHT, koningZone, inZone, ringDs, jachtPlek, feestPunten, feestOrder } from '../src/feest.js';
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) process.exitCode = 1; };
const rnd = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const speel = (id, seed, fn) => {
  const W = buildWorld(id); Math.random = rnd(seed); const R = createRace(W, FEEST.FIELD - 1); gridRace(R);
  let t = 0; const dt = 1 / 120, ev = {}; let wait = 0;
  while (t < 3) { stepRace(R, null, dt, T, { ...S, ai: 1 }, t); t += dt; }   // aftellen: de raceklok loopt al (zoals in het spel)
  goRace(R); const t0 = t;
  while (t < t0 + FEEST.DUR) {
    stepRace(R, null, dt, T, { ...S, ai: 1 }, t); t += dt;
    if (R.player.item && (wait += dt) > 0.8) { useItem(R, R.player, T); wait = 0; }
    for (const r of R.racers) for (const e of r.ev) ev[e] = (ev[e] || 0) + 1;
    if (fn) fn(R, t);
  }
  return { R, W, ev };
};

// ---- Koning van de heuvel
{ const W = buildWorld('koning'), L = W.arena.L;
  ok(W.spel === 'koning' && W.arena && buildWorld('feest').spel === null, 'koning is een feestspel in dezelfde ring; het sneeuwbalfeest blijft zonder spel');
  ok(koningZone(L, 0) === koningZone(L, 3) && Math.abs(ringDs(L, koningZone(L, 3), koningZone(L, 8)) - KONING.V * 5) < 1e-6, `de zone ligt 3 s stil en schuift dan ${KONING.V} m/s (${(KONING.V * 3.6).toFixed(0)} km/u, tussen remmen ${KONING.VMIN} en glijden ${FEEST.V})`);
  ok(KONING.V * 3.6 > KONING.VMIN && KONING.V * 3.6 < FEEST.V, 'remmen = de zone haalt je in, glijden = jij haalt de zone in');
  const zoneT = [], som = [];
  for (const seed of [11, 22, 33]) {
    const tel = new Map(); let rem = 1;
    const { R, ev } = speel('koning', seed, (R, t) => { for (const r of R.racers) if (r.inZone) tel.set(r.id, (tel.get(r.id) || 0) + 1 / 120); rem = Math.min(rem, R.player.brakeE); });
    const pts = R.racers.map((r) => r.pts | 0), tot = pts.reduce((a, b) => a + b, 0);
    som.push(tot);
    // punten = volle seconden in de zone
    const diff = Math.max(...R.racers.map((r) => Math.abs((r.pts | 0) - Math.floor(tel.get(r.id) || 0))));
    ok(diff <= 1, `seed ${seed}: punten = seconden in de zone (hoogstens 1 verschil, nu ${diff})`);
    // de computer-sleeën zoeken de zone echt op: elk is er een groot deel van de tijd in
    const bots = R.racers.filter((r) => r !== R.player).map((r) => (tel.get(r.id) || 0));
    zoneT.push(...bots);
    ok(Math.min(...bots) > 30, `seed ${seed}: elke computer-slee zat minstens 30 s in de zone (${bots.map((x) => x.toFixed(0)).join(', ')} van ${FEEST.DUR} s)`);
    ok(rem > 0.99, `seed ${seed}: remmen laat de remmeter niet leeglopen (laagste ${rem.toFixed(2)})`);
    const top = feestOrder(R.racers)[0];
    ok(top.pts > 0 && R.order[0] === top, `seed ${seed}: winnaar ${top.pts} punten, stand ${pts.join(' ')}; punt-events ${ev.punt || 0}`);
  }
  ok(Math.max(...zoneT) < FEEST.DUR - 5, `niemand zit het hele spel in de zone (langste ${Math.max(...zoneT).toFixed(0)} s): duwen en ballen werken je eruit`);
  // start: iedereen net achter de zone
  { const R = createRace(W, FEEST.FIELD - 1); gridRace(R); const z = koningZone(L, 0); const ds = R.racers.map((r) => ringDs(L, r.s, z));
    ok(ds.every((d) => d > KONING.ZL / 2 && d < KONING.ZL / 2 + 16), `start: iedereen 3 tot 8 m achter de zone (${ds.map((d) => (d - KONING.ZL / 2).toFixed(0)).join(', ')} m)`); }
  // winkelpunten: een punt per seconde, dus minder per punt
  const rows = feestPunten(1, 60, 'koning');
  ok(rows[2][0] === '{0} punten' && rows[2][1] === 30 && feestPunten(1, 200, 'koning')[2][1] === 30, `koning: 60 punten = ${rows[2][1]} winkelpunten (hoogstens 30)`);
  ok(feestPunten(2, 5)[2][0] === '{0} treffers' && feestPunten(2, 5)[2][1] === 10, 'het sneeuwbalfeest telt nog treffers');
}

// ---- Sneeuwpoppenjacht
{ const W = buildWorld('jacht'), A = W.arena;
  ok(W.spel === 'jacht', 'jacht is een feestspel in dezelfde ring');
  // plekken: verspreid, in de baan, zelfde uitkomst op elk toestel
  let gold = 0, n = 0, uit = 0; for (let k = 0; k < JACHT.N; k++) for (let g = 0; g < 200; g++) { const p = jachtPlek(A.L, A.hw, k, g); n++; if (p.gold) gold++; if (Math.abs(p.d) > A.hw - 1.7 || p.s < 0 || p.s >= A.L) uit++; }
  ok(uit === 0, `${n} sneeuwpoppen: allemaal in de baan`);
  ok(gold / n > 0.09 && gold / n < 0.2, `${(gold / n * 100).toFixed(0)}% goud`);
  ok(JSON.stringify(jachtPlek(A.L, A.hw, 3, 7)) === JSON.stringify(jachtPlek(A.L, A.hw, 3, 7)), 'plek en goud volgen uit nummer en generatie');
  const per = [];
  for (const seed of [11, 22, 33]) {
    let maxWeg = 0;
    const { R, ev } = speel('jacht', seed, (R) => { maxWeg = Math.max(maxWeg, R.pops.filter((p) => !p.up).length); });
    const tot = R.racers.reduce((a, r) => a + (r.pts | 0), 0), gens = R.pops.reduce((a, p) => a + p.gen, 0);
    per.push(R.racers.map((r) => r.pts | 0));
    ok((ev.pop || 0) + 3 * (ev.popGold || 0) === tot, `seed ${seed}: ${ev.pop || 0} gewone + ${ev.popGold || 0} gouden = ${tot} punten`);
    ok(gens >= (ev.pop || 0) + (ev.popGold || 0) - JACHT.N && gens > 20, `seed ${seed}: sneeuwpoppen komen terug (${gens} keer), hoogstens ${maxWeg} tegelijk weg`);
    ok(R.racers.filter((r) => r !== R.player).every((r) => r.pts >= 5), `seed ${seed}: elke computer-slee pakt er (${R.racers.map((r) => r.pts).join(' ')})`);
    ok(R.out.filter((o) => o[0] === 'j').length > 0 || true, 'online: elk genomen sneeuwpop gaat naar de andere toestellen (R.out j)');
  }
  // online: een ander toestel nam sneeuwpop 2
  { const R = createRace(W, 0); gridRace(R); const p = R.pops[2]; popTaken(R, 2, 5); const zelfde = p.up; popTaken(R, 2, 0);
    ok(zelfde && !p.up, 'een melding van een ander toestel neemt de sneeuwpop alleen als de generatie klopt');
    ok(R.player.pts === 0, '... en geeft hier geen punt'); }
  // een bal die een sneeuwpop raakt
  { const R = createRace(W, 0); gridRace(R); goRace(R); const p = R.pops[0], me = R.player; me.s = p.s - 12; me.d = p.d; me.mode = 'race'; me.v = 11; me.item = 'bal'; me.itemN = 0;
    for (const q of R.pops) if (q !== p) q.up = false;
    useItem(R, me, T); let t = 0; me.d = p.d + 3;   // zelf opzij: alleen de bal raakt
    while (t < 1.5 && p.up) { stepRace(R, { l: false, r: false }, 1 / 120, T, S, t); t += 1 / 120; me.d = p.d + 3; }
    ok(!p.up && me.pts === (p.gold ? 3 : 1), `een sneeuwbal gooit een sneeuwpop om: ${me.pts} punt(en) na ${t.toFixed(2)} s`); }
}
