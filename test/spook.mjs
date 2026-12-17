// Spookrijder, rekentest (alleen node): een rit opnemen, bewaren, teruglezen en afspelen. node test/spook.mjs [piste]
import { buildWorld } from '../src/track.js';
import { createRace, gridRace, goRace, stepRace, useItem } from '../src/sim.js';
import { T, S } from '../src/tune.js';
import { createSpook, trackKey, rle, unrle, HZ } from '../src/spook.js';
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) process.exitCode = 1; };
const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), size: () => [...m.values()].reduce((a, v) => a + v.length, 0), m }; };
const rnd = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
{ const a = [0, 0, 0, 5, 5, 0, 7, 7, 7, 7, 0]; ok(unrle(rle(a), a.length).join() === a.join(), `rijen kort opschrijven en teruglezen: ${JSON.stringify(rle(a))}`); }
const ids = process.argv[2] ? [process.argv[2]] : ['flachau', 'vlieg', 'muur'];
for (const id of ids) {
  const W = buildWorld(id), store = mem();
  // een race rijden (de automaat stuurt, maar voor de opname telt ze als een eigen rit) en elke stap bijhouden waar de slee was
  const ride = (seed, sp, zelf = true, nerve) => {
    Math.random = rnd(seed); const R = createRace(W, 11), p = R.player; gridRace(R); goRace(R); if (nerve) { p.ai = null; }
    const log = []; let t = 0, it = 0; const dt = 1 / 120;
    while (!p.finished && t < 400) { stepRace(R, null, dt, T, { ...S, ai: 1 }, t); t += dt; if (p.item && ++it > 60) { useItem(R, p, T); it = 0; } sp.step(p); log.push([p.time, p.path, p.s, p.d, p.h, p.mode]); }
    return { p, log, out: sp.finish(p, zelf) };
  };
  const sp = createSpook(W, store);
  ok(!sp.has(), `${id}: zonder opgeslagen rit is er geen spook`);
  sp.start(true, true); ok(!sp.racer.on, `${id}: eerste race: geen spook in beeld`);
  const a = ride(11, sp);
  ok(a.out.nieuw && !a.out.toonde && sp.has(), `${id}: de eerste eigen rit (${a.p.time.toFixed(1)} s, ${a.p.crashes} crashes) wordt de spookrit`);
  const raw = store.getItem('sleerace.spook.' + id), o = JSON.parse(raw);
  ok(raw.length < 26000 && Math.abs(o.n - (a.p.time * HZ + 1.5)) <= 1, `${id}: bewaard in ${(raw.length / 1024).toFixed(1)} KB (${o.n} punten voor ${a.p.time.toFixed(1)} s)`);
  // een nieuw toestel-geheugen lezen (zoals na herladen) en afspelen: de spookrijder is waar de slee toen was
  const sp2 = createSpook(W, store); ok(sp2.has() && Math.abs(sp2.time() - a.p.time) < 0.011, `${id}: na herladen is de spookrit er nog (${sp2.time()} s)`);
  sp2.start(true, false); const G = sp2.racer; let n = 0, crashSeen = 0, airSeen = 0; const eS = [], eD = [], eH = [];
  for (const [time, path, s, d, h, mode] of a.log) { sp2.step({ time, prog: 0, finished: false, mode: 'race' }); if (!G.on) continue; if (G.path === path) { eS.push(Math.abs(G.s - s)); eD.push(Math.abs(G.d - d)); eH.push(Math.abs(G.h - h)); n++; } if (G.mode === 'crash') crashSeen++; if (G.air) airSeen++; }
  // 99 op 100 stappen: op een paar plekken verspringt de slee zelf (terug op de piste na een crash, afzet op de schans) en dan loopt het afspelen 0,1 s achter
  const p99 = (e) => e.sort((x, y) => x - y)[Math.floor(e.length * 0.99)];
  ok(n > a.log.length * 0.97 && p99(eS) < 0.1 && p99(eD) < 0.2 && p99(eH) < 0.25, `${id}: afspelen volgt de rit: op 99% van de ${n} stappen binnen ${p99(eS).toFixed(2)} m vooruit, ${p99(eD).toFixed(2)} m opzij, ${p99(eH).toFixed(2)} m hoog (grootste sprong ${eS[eS.length - 1].toFixed(1)} / ${eD[eD.length - 1].toFixed(1)} / ${eH[eH.length - 1].toFixed(1)} m)`);
  ok((a.p.crashes === 0) === (crashSeen === 0), `${id}: crashes van de rit zitten erin (${a.p.crashes} crashes, ${crashSeen} stappen als lappenpop), ${airSeen} stappen in de lucht`);
  // tussentijden: rijd dezelfde rit opnieuw tegen de spook: verschil 0; aan de finish gelijk = niet verslagen, niet opnieuw bewaard
  sp2.start(true, true); const splits = []; for (const [time, path, s] of a.log) { const d = sp2.split({ time, prog: path === 0 ? s : -1 }); if (d != null) splits.push(d); }
  ok(splits.length === 3 && splits.every((d) => Math.abs(d) < 0.12), `${id}: drie tussentijden, zelfde rit = verschil ${splits.map((d) => d.toFixed(2)).join(', ')} s`);
  // een tragere rit verslaat de spook niet en vervangt hem niet; een snellere wel
  sp2.start(true, true); const slow = sp2.finish({ time: a.p.time + 2, finished: true, s: W.sFinish, d: 0, h: 0, path: 0 }, true);
  ok(!slow.versla && !slow.nieuw && Math.abs(slow.d - 2) < 0.02 && slow.toonde, `${id}: 2 s trager: niet verslagen, spookrit blijft`);
  sp2.start(true, true); for (const [time, path, s, d, h, mode] of a.log) sp2.step({ time: time * 0.97, path, s, d, h, mode, air: h > 0.05, spin: 0, finished: false });
  const fast = sp2.finish({ time: a.p.time * 0.97, finished: true, s: W.sFinish, d: 0, h: 0, path: 0 }, true);
  ok(fast.versla && fast.nieuw && fast.d < 0 && Math.abs(sp2.time() - a.p.time * 0.97) < 0.011, `${id}: 3% sneller: SPOOK VERSLAGEN (${fast.d.toFixed(1)} s), nieuwe spookrit ${sp2.time()} s`);
  // de stuurautomaat bewaart niets; een andere baan gooit de rit weg
  const st3 = mem(), sp3 = createSpook(W, st3); sp3.start(true, true); const b = ride(5, sp3, false); ok(!b.out.nieuw && !sp3.has() && st3.size() === 0, `${id}: de stuurautomaat laat geen spookrit achter`);
  o.k = 'anders.1'; store.setItem('sleerace.spook.' + id, JSON.stringify(o)); ok(!createSpook(W, store).has(), `${id}: verandert de baan (andere sleutel dan ${trackKey(W)}), dan vervalt de spookrit`);
  store.setItem('sleerace.spook.' + id, '{kapot'); ok(!createSpook(W, store).has(), `${id}: kapotte opslag geeft geen fout, gewoon geen spook`);
}
console.log(process.exitCode ? 'ER GING IETS MIS' : 'alles ok');
