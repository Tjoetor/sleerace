// Laatste Slee (src/laatst.js): valt er telkens de laatste af, blijft er één over vóór de finish, en is het eerlijk en spannend voor wie zwakker of sterker rijdt?
//   node test/laatst.mjs [piste piste ...] [n=ritten]
import { buildWorld } from '../src/track.js';
import { createRace, stepRace, gridRace, goRace, autopilot } from '../src/sim.js';
import { LAATST, LAATST_PISTES, laatstId, greepOp, nogIn } from '../src/laatst.js';
import { T, S } from '../src/tune.js';
const arg = process.argv.slice(2), N = +((arg.find((x) => x.startsWith('n=')) || 'n=6').slice(2)), ids = arg.filter((x) => !x.includes('=')), L = ids.length ? ids : Object.values(LAATST_PISTES), dt = 1 / 60; let fout = 0; const tot = {};
for (const p of L) {
  const W = buildWorld(laatstId(p)), regel = [], mis = new Set();
  for (const kan of [0.93, 0.97, 1.0, 1.03]) {
    const pl = []; let eng = 0, gn = 0;
    for (let i = 0; i < N; i++) {
      const R = createRace(W, LAATST.N - 1); gridRace(R); goRace(R); let t = 0; const P = R.player, laatste = new Set();
      while (!R.laatst.klaar && t < 120) {
        P.spdMul = kan; const was = R.laatst.k, wie = R.laatst.wie; t += dt; const nog0 = nogIn(R).slice().sort((a, b) => a.prog - b.prog);
        stepRace(R, { ...autopilot(P, W, T, { line: 0.5 }), auto: true }, dt, T, S, t);
        if (R.laatst.k > was) { const r = R.laatst.rij.at(-1); if (Math.abs(t - greepOp(was, LAATST.N)) > 0.1) mis.add(`greep ${was} op ${t.toFixed(1)}`); if (r !== nog0[0] && r.prog > nog0[0].prog + 2.5) mis.add('niet de laatste gegrepen'); if (laatste.has(r)) mis.add('twee keer dezelfde'); laatste.add(r); if (nog0[1]) { eng += nog0[1].prog - nog0[0].prog; gn++; } if (r === P) pl.push(nog0.length); }
      }
      if (!R.laatst.klaar) mis.add('geen winnaar'); if (R.laatst.win === P) pl.push(1); if (R.racers.some((r) => r.finished)) mis.add('over de finish voor het einde');
      if (R.order.some((r, k) => r.weg && r.weg !== LAATST.N - k)) mis.add('volgorde klopt niet: ' + R.order.map((r) => r.weg));
    }
    regel.push(`${kan}: ${pl.map(String).join('')} (gem ${(pl.reduce((a, b) => a + b, 0) / pl.length).toFixed(1)}, verschil ${(eng / gn).toFixed(0)} m)`); (tot[kan] ||= []).push(...pl);
  }
  console.log(p.padEnd(9), regel.join('  '), mis.size ? 'FOUT: ' + [...mis].slice(0, 4).join('; ') : 'ok'); if (mis.size) fout++;
}
for (const k in tot) console.log(k, 'gemiddelde plaats', (tot[k].reduce((a, b) => a + b, 0) / tot[k].length).toFixed(2), 'gewonnen', Math.round(tot[k].filter((x) => x === 1).length / tot[k].length * 100) + '%', 'eerste twee rondes eruit', Math.round(tot[k].filter((x) => x > 6).length / tot[k].length * 100) + '%');
console.log(fout ? `${fout} FOUT` : 'alles ok'); process.exit(fout ? 1 : 0);
