// Platen opzij (24 dec): een boostplaat midden op de baan pak je ook als je je duimen loslaat. Een op de vier lag er zo (test/loslaat.mjs).
// Daarom schuift elke gewone plaat die in het midden ligt naar een kant, om en om, zodat je er altijd naartoe moet sturen. Wat midden hoort te liggen, blijft liggen:
// vlak voor een schans, een rail of een kanon, op een smalle brug, en overal waar je iets anders doet dan gewoon rijden.
// Een plaat verschuift nooit naar een plek vanwaar je recht in een boom, een sneeuwhoop of een afgrond rijdt.
import { T } from './tune.js';
import { vrijePlek } from './goud.js';

// hier hoort een doorgang bij: onder de buik van een mammoet, tussen twee schuifdeuren, langs een wiek. De plaat ervoor wijst de weg, dus die blijft
const DOORGANG = new Set(['stap', 'hef', 'luik', 'draai', 'wiek', 'slinger', 'hap', 'omval', 'schuif', 'sluis', 'bres', 'samen', 'duik', 'lont']);
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), OPZIJ = [3.2, 2.7, 3.8], VOORUIT = 46;
export function platenOpzij(W) {
  if (W.arena || W.free || W.massa) return W; const P = W.main, F = {}, vrij = vrijePlek(W, true); let nr = 0, n = 0;
  // hier blijft een plaat liggen waar ze ligt
  const vast = [...(W.jumps || []).filter((j) => j.hw < 50).map((j) => [j.path || 0, j.s - 60, j.s + 6]), ...[W.gaps, W.lifts].flatMap((l) => (l || []).map((z) => [z.path || 0, z.s0 - 60, z.s1 + 14])), ...(W.rails || []).map((z) => [z.path || 0, z.s0 - 45, z.s1 + 10]),
    ...(W.cannons || []).map((c) => [0, (c.s ?? c.s0) - 60, (c.s1 ?? (c.s ?? c.s0)) + 20]), ...[W.zeeen, W.schijn, W.planken, W.rug, W.lichtbanen, W.zuig, W.span, W.poorten, W.portalen].flatMap((l) => (l || []).map((z) => [z.path || 0, (z.s0 ?? z.s) - 20, (z.s1 ?? z.s) + 8])),
    ...(W.obstacles || []).filter((o) => o.dier && !o.dier.i && DOORGANG.has(o.dier.gedrag)).map((o) => [0, o.s - 70, o.s + 4]),
    ...(W.slalom || []).map((z) => [0, (z.s0 ?? z.s) - 40, (z.s1 ?? z.s) + 20]), ...(W.hoepels || []).map((z) => [0, (z.s0 ?? z.s) - 40, (z.s1 ?? z.s) + 40]), ...(W.gates || []).map((g) => [g.path || 0, g.s - 45, g.s + 8]), ...(W.paths[1] ? [[0, W.sA - 130, W.sA + 10]] : [])];
  const boom = (W.obstacles || []).filter((o) => !o.mover && !(o.dier && o.dier.gedrag !== 'staat')), gewoon = W.pads.filter((q) => !q.path).sort((a, b) => a.s - b.s);
  for (const q of gewoon) {
    if (q.soort || q.vel || (q.hw || 0) > 2 || Math.abs(q.d) > 1.2 || q.s < 60 || q.s > W.sFinish - 40 || vast.some((z) => z[0] === 0 && q.s > z[1] && q.s < z[2])) continue;
    const i = gewoon.indexOf(q), voor = gewoon[i - 1], na = gewoon[i + 1]; if ((voor && q.s - voor.s < 14) || (na && na.s - q.s < 14)) continue;   // een rij naast elkaar of een ketting: zo bedoeld
    P.at(q.s, F); const kanten = voor && q.s - voor.s < 90 && Math.abs(voor.d) > 1.2 ? [-Math.sign(voor.d), Math.sign(voor.d)] : Math.abs(F.k) > 0.003 ? [Math.sign(F.k), -Math.sign(F.k)] : nr % 2 ? [1, -1] : [-1, 1];
    let goed = null; for (const kant of kanten) for (const o of OPZIJ) {
      const d = kant * o; if (goed) break; if (d - 1.4 < F.wl + (F.eL === 1 ? 2.6 : 1) || d + 1.4 > F.wr - (F.eR === 1 ? 2.6 : 1) || !vrij(0, q.s, d)) continue;
      if (boom.some((x) => (x.path || 0) === 0 && x.s > q.s - 4 && x.s < q.s + VOORUIT && Math.abs(x.d - d) < (x.r || 1) + 1.5) || (W.hopen || []).some((z) => (z.path || 0) === 0 && z.s1 > q.s && z.s0 < q.s + VOORUIT && Math.abs(z.d - d) < z.hw + 1)) continue;
      if ((voor && Math.abs(voor.d - d) / Math.max(1, q.s - voor.s) > 0.11) || (na && Math.abs(na.d - d) / Math.max(1, na.s - q.s) > 0.11)) continue; goed = d;   // haalbaar vanaf de vorige en naar de volgende: hoogstens 4,5 m per seconde opzij
    }
    if (goed != null) { q.d = klem(goed, F.wl + 1.4, F.wr - 1.4); nr++; n++; }
  }
  W.platenOpzij = n; return W;
}
