// Is elke rit van een expeditie te doen, en is hij niet te gemakkelijk? (src/expeditie.js, src/expspel.js)
//   node test/expeditie.mjs [kst koe ...] [xkst3 ...]      zonder iets: alles
// Drie rijders: 'blind' let niet op de opdracht, 'zoeker' gaat achter alles aan met de traagheid van een kind, 'klungel' ook, maar hij rijdt trager en valt om de tien tellen.
// De zoeker moet het halen. Blind mag het meestal niet lukken (behalve bij hartjes en tijd: daar moet je gewoon goed rijden). De klungel haalt het met hulp 3.
import { buildWorld } from '../src/track.js';
import { createRace, resetRacer, stepRace, autopilot } from '../src/sim.js';
import { EXPEDITIES, isExp, expId } from '../src/expeditie.js';
import { expLeg, expStart, expStap, expGelukt } from '../src/expspel.js';
import { raapMunten, verseMunten } from '../src/goud.js';
import { T } from '../src/tune.js';

const arg = process.argv.slice(2), ids = arg.length ? arg.flatMap((a) => (isExp(a) ? [a] : EXPEDITIES[a].ritten.map((_, i) => expId(a, i + 1)))) : Object.keys(EXPEDITIES).flatMap((e) => EXPEDITIES[e].ritten.map((_, i) => expId(e, i + 1)));
const S = { ai: 1, assist: false, fastRegen: false }, F = {}, dt = 1 / 120; let fout = 0;
// waar wil deze rijder heen? Naar de volgende munt, het volgende ding of het rendier
function doelen(W, E, r) {
  let q = null; const beter = (x) => { if (x.path === r.path && x.s > r.s + 4 && x.s < r.s + 80 && (!q || x.s < q.s)) q = x; };
  if (E.taak === 'raap' || E.taak === 'tijd') { for (const m of W.munten) if (!m.weg) beter(m); } else if (E.taak === 'tel') { for (const o of W.obstacles) if (o.dier && o.dier.soort === E.q.ding && !(o.weg > W.t)) beter(o); } else if (E.taak === 'vang') { const o = W.haas; if (r.path === 0 && o.s > r.s - 2) q = { path: 0, s: Math.max(o.s, r.s + 8), d: o.d }; }
  return q;
}
export function rit(id, { zoek = true, hulp = 0, klungel = false, kort = false } = {}) {
  const W = expLeg(buildWorld(id)), R = createRace(W, 0), p = R.player; for (const r of R.racers) { resetRacer(r, W, r.isPlayer ? 0 : 3); r.mode = 'race'; } verseMunten(W); R.t0 = 0;
  const E = expStart(W, hulp), telt = {}; let t = 0, denk = 0, doel = null, val = 6, d0 = 1e9;
  while (!p.finished && !E.mis && t < 260) {
    let o = { shortcut: kort };
    if (zoek) { denk -= dt; if (denk <= 0) { denk = 0.3; doel = doelen(W, E, p); } if (doel && doel.path === p.path) { W.paths[p.path].at(Math.min(W.paths[p.path].len - 1, p.s + Math.min(45, Math.max(12, p.v * 1.4)) * 0.5), F); o = { ...o, raak: E.q.ding, line: 0, bias: doel.d - (F.wl + F.wr) / 2 }; } }
    if (klungel) { p.spdMul = 0.9; val -= dt; if (val <= 0 && p.mode === 'race' && !p.air && !p.rail) { val = E.taak === 'heel' ? 30 : 10; p.mode = 'crash'; p.crashT = 0; p.crashCause = 'wand'; p.lostNew = true; p.crashDir = 1; p.boost = 0; p.ev.push('crash'); telt.val = (telt.val || 0) + 1; if (E.taak === 'heel') { E.hart--; if (E.hart <= 0) E.mis = true; } } }
    stepRace(R, autopilot(p, W, T, o), dt, T, S, t); t += dt; expStap(E, R, W, dt, W.munten ? raapMunten(W, p, dt, t) : 0);
    for (const e of p.ev) if (/^x|buried|crash|fall|ravine|avalanche/.test(e)) telt[e] = (telt[e] || 0) + 1;
    if (W.haas) d0 = Math.min(d0, W.haas.s - p.prog); if (E.klaar && !telt.op) telt.op = Math.round(p.prog / W.sFinish * 100);
    if (!Number.isFinite(p.s + p.d + p.v)) { telt.NaN = 1; break; }
  }
  return { win: expGelukt(E, R), E, t, telt, v: p.prog / W.sFinish };
}
for (const id of ids) {
  const W = expLeg(buildWorld(id)), q = W.exp; if (q.taak === 'baas') { console.log(`${id}  ${q.p.padEnd(9)} baas (test/baas.mjs)`); continue; }
  const zeg = (n, x) => `${n} ${x.win ? 'JA ' : 'nee'} ${x.E.n ? x.E.heb + '/' + x.E.n + (x.telt.op ? ' op ' + x.telt.op + '%' : '') : x.E.max ? x.E.hart + '/' + x.E.max + ' hart' : x.E.tijd.toFixed(1) + ' s over'}${x.E.mis ? ' (op ' + Math.round(x.v * 100) + '%)' : ''} ${x.t.toFixed(0)} s${x.telt.crash ? ' ' + x.telt.crash + ' vallen' : ''}${x.telt.buried ? ' ' + x.telt.buried + ' bedolven' : ''}${x.telt.xklok ? ' ' + x.telt.xklok + ' klokken' : ''}`;
  const blind = rit(id, { zoek: false }), zoeker = rit(id), kort = rit(id, { kort: true }), kl = rit(id, { klungel: true }), kl3 = rit(id, { klungel: true, hulp: 3 }), mis = [];
  if (!zoeker.win && !kort.win) mis.push('de zoeker haalt het niet'); if (!kl3.win) mis.push('de klungel haalt het zelfs met hulp niet'); if (blind.win && ['raap', 'tel', 'vang'].includes(q.taak)) mis.push('te gemakkelijk'); if ([blind, zoeker, kort, kl].some((x) => x.telt.NaN)) mis.push('NaN');
  console.log(`${id}  ${q.p.padEnd(9)} ${q.taak.padEnd(6)} ${W.munten ? W.munten.length + ' ligt er' : W.dingen ? W.dingen + ' staan er' : ''}\n   ${zeg('blind', blind)}  |  ${zeg('zoeker', zoeker)}  |  ${zeg('binnenweg', kort)}  |  ${zeg('klungel', kl)}  |  ${zeg('met hulp', kl3)}   ${mis.length ? 'FOUT: ' + mis.join(', ') : 'ok'}`);
  if (mis.length) fout++;
}
console.log(fout ? `${fout} FOUT` : 'alles ok'); process.exit(fout ? 1 : 0);
