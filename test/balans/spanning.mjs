// Hoe spannend is een race? Voor vier rijders: de plaats, hoe vaak ze winnen, met hoeveel voorsprong, hoe vaak er van plaats gewisseld wordt, en hoe lang er iemand vlak bij je rijdt.
//   node test/balans/spanning.mjs [k/n] [pistes]     env: SLIERT=0 zonder slierten, SEEDS=3,4 meer ritten, PROFS=kind9,net; de losse delen telt `node test/balans/spanning.mjs tel <bestand ...>` samen
// Streefdoel (24 dec): iemand binnen 25 m in ruim driekwart van de rit, winst van een kind van 9 rond een op de vier, van een nette rijder rond een op de twee, en een voorsprong van een tot twee seconden.
import fs from 'node:fs';
globalThis.localStorage = { getItem() { return null; }, setItem() {} };
const arg = process.argv.slice(2), gem = (l) => l.reduce((a, x) => a + x, 0) / Math.max(1, l.length), half = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
function toon(s) {
  for (const p in s) {
    const l = s[p], w = l.filter((x) => x[0] === 1).map((x) => x[1]);
    console.log(p.padEnd(6), `${l.length} races  plaats ${gem(l.map((x) => x[0])).toFixed(1)}  winst ${Math.round(w.length / l.length * 100)}%  voorsprong ${w.length ? half(w).toFixed(1) : '-'} s (hoogstens ${w.length ? Math.max(...w).toFixed(1) : '-'})  plaatswissels ${Math.round(gem(l.map((x) => x[2])))}  op kop ${Math.round(gem(l.map((x) => x[3])) * 100)}%  iemand vlakbij ${Math.round(gem(l.map((x) => x[4])) * 100)}%`);
  }
}
if (arg[0] === 'tel') { const s = {}; for (const f of arg.slice(1)) { const o = JSON.parse(fs.readFileSync(f, 'utf8').trim().split('\n').pop()); for (const p in o) (s[p] = s[p] || []).push(...o[p]); } toon(s); process.exit(0); }
const { buildWorld } = await import('../../src/track.js'), { createRace, gridRace, goRace, stepRace, useItem } = await import('../../src/sim.js'), { T, S } = await import('../../src/tune.js');
const { kid, PROF, rnd, metSlierten } = await import('./kind.mjs'), { BERGEN } = await import('../../src/beker.js');
const [k, n] = (arg[0] || '1/1').split('/').map(Number), alle = arg[1] ? arg[1].split(',') : BERGEN.flatMap((b) => [b.pistes[1], b.pistes[6]]), DT = 1 / 60, uit = {};
for (const id of alle.filter((_, i) => i % n === k - 1)) for (const prof of (process.env.PROFS || 'kind6,kind9,net,slip').split(',')) for (const seed of (process.env.SEEDS || '3').split(',').map(Number)) {
  const W = process.env.SLIERT === '0' ? buildWorld(id) : metSlierten(buildWorld(id));
  const rij = kid(PROF[prof], seed), oud = Math.random; Math.random = rnd(seed * 977 + 13); const R = createRace(W), p = R.player; gridRace(R); goRace(R); let it = 0, wissel = 0, was = 0, kop = 0, tel = 0, dicht = 0, na = 0;
  for (let i = 0; i < 60 * 260 && !p.finished; i++) {
    const a = rij(p, W, T, i * DT, DT); if (p.item) { if ((it += DT) > 1.2) useItem(R, p, T); } else it = 0; stepRace(R, a, DT, T, S, i * DT);
    if (i % 15 === 0 && !p.finished) { const pl = 1 + R.racers.filter((x) => x !== p && x.prog > p.prog).length; if (was && pl !== was) wissel++; was = pl; tel++; if (pl === 1) kop++; if (R.racers.some((x) => x !== p && Math.abs(x.prog - p.prog) < 25)) dicht++; }
  }
  for (let i = 0; i < 60 * 30 && !R.racers.some((x) => x !== p && x.finished && x.finishT >= p.finishT); i++) { stepRace(R, { l: false, r: false }, DT, T, S, p.finishT + i * DT); na = (i + 1) * DT; }   // tot de volgende over de streep is
  Math.random = oud; const voor = R.racers.filter((x) => x !== p && x.finished && x.finishT < p.finishT).map((x) => x.finishT);
  (uit[prof] = uit[prof] || []).push([1 + voor.length, +(voor.length ? Math.max(...voor) - p.finishT : na).toFixed(2), wissel, +(kop / tel).toFixed(2), +(dicht / tel).toFixed(2), id]);
}
if (n > 1) console.log(JSON.stringify(uit)); else toon(uit);
