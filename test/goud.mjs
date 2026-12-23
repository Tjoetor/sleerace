// De munten op de gouden pistes (src/goud.js): liggen ze er alle honderd, liggen ze nergens op of in, en hoeveel raap je er op?
//   node test/goud.mjs [piste piste ...]      zonder pistes: allemaal
// Twee rijders: 'gewoon' let niet op de munten, 'zoeker' stuurt naar de volgende munt (met de traagheid van een kind). Voor de tweede ster heb je er MUNT_DOEL nodig: de zoeker moet er dus ruim boven zitten. Vlieg je over de munten heen, dan springen ze mee op (muntVlucht).
import { buildWorld } from '../src/track.js';
import { createRacer, resetRacer, stepRacer, autopilot } from '../src/sim.js';
import { PISTES } from '../src/beker.js';
import { goudId, raapMunten, verseMunten, MUNTEN, MUNT_DOEL } from '../src/goud.js';
import { T } from '../src/tune.js';

const ids = process.argv.slice(2).length ? process.argv.slice(2) : PISTES, F = {}; let fout = 0;
for (const id of ids) {
  const W = buildWorld(goudId(id)), uit = [], M = W.munten, dt = 1 / 120;
  const rit = (zoek, kort) => {
    const r = createRacer(0, true); resetRacer(r, W); r.mode = 'race'; verseMunten(W); let t = 0, n = 0, rij = [], doel = null, denk = 0;
    while (!r.finished && t < 300) {
      let o = { shortcut: kort };
      if (zoek) {
        denk -= dt; if (denk <= 0) { denk = 0.3; doel = null; for (const m of M) if (!m.weg && m.path === r.path && m.s > r.s + 4 && m.s < r.s + 75 && (!doel || m.s < doel.s)) doel = m; }
        if (doel && doel.s > r.s && doel.path === r.path) { W.paths[r.path].at(Math.min(W.paths[r.path].len - 1, r.s + Math.min(45, Math.max(12, r.v * 1.4)) * 0.5), F); o = { ...o, line: 0, bias: doel.d - (F.wl + F.wr) / 2 }; }
      }
      stepRacer(r, autopilot(r, W, T, o), dt, W, T); t += dt; const k = raapMunten(W, r, dt, t); if (k) { n += k; rij.push(Math.round(r.s)); }
    }
    return { n, t: r.finished ? r.time : 0, crash: r.crashes };
  };
  for (const [z, k] of [[false, false], [true, false], [true, true]]) uit.push(rit(z, k));
  const best = Math.max(...uit.map((q) => q.n)), mis = [];
  if (M.length !== MUNTEN) mis.push(`${M.length} munten`); if (uit[1].n < MUNT_DOEL + 5 && best < MUNT_DOEL + 5) mis.push('te weinig te pakken'); if (uit.some((q) => !q.t)) mis.push('niet uitgereden');
  const pad = [0, 1, 2].map((p) => M.filter((m) => m.path === p).length); let gat = 0, vorig = 0; for (const m of M) if (m.path === 0) { gat = Math.max(gat, m.s - vorig); vorig = m.s; }
  console.log(`${id.padEnd(9)} ${String(M.length).padStart(2)} (binnenweg ${pad[1]}, hoog ${M.filter((m) => m.h).length}, langste stuk zonder ${Math.round(gat)} m)  gewoon ${uit[0].n}  zoeker ${uit[1].n} (${(uit[1].t - uit[0].t).toFixed(1)} s, ${uit[1].crash} vallen)  zoeker binnenweg ${uit[2].n}  ${mis.length ? 'FOUT: ' + mis.join(', ') : 'ok'}`);
  if (mis.length) fout++;
}
console.log(fout ? `${fout} FOUT` : 'alles ok'); process.exit(fout ? 1 : 0);
