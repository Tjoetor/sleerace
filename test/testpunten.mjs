// Andy's testpunten van 17 dec (rekentest, alleen node): schild op tijd, item kwijt bij een val van de piste,
// van de berg geduwd tellen (en punten), langste sprong, en remmen met twee voeten = rechtdoor. node test/testpunten.mjs
import { buildWorld } from '../src/track.js';
import { createRacer, resetRacer, stepRacer, createRace, gridRace, goRace, stepRace, useItem } from '../src/sim.js';
import { racePoints } from '../src/shop.js';
import { T, S } from '../src/tune.js';
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) process.exitCode = 1; };
const rnd = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// 1. schild: houdt T.shieldTime, daarna weg (met een melding)
{ const W = buildWorld('flachau'), r = createRacer(0, true); resetRacer(r, W, 0, 300); r.mode = 'race'; r.v = 15; r.item = 'schild';
  const R = { racers: [r], balls: [], out: [], W }; useItem(R, r, T);
  let t = 0, off = null; while (t < 12) { stepRacer(r, { l: false, r: false }, 1 / 60, W, T, S); t += 1 / 60; if (r.ev.includes('shieldOff') && off == null) off = t; if (r.mode !== 'race') { r.mode = 'race'; } r.ev.length = 0; }
  ok(off != null && Math.abs(off - T.shieldTime) < 0.1 && !r.shield, `schild valt weg na ${off && off.toFixed(1)} s (T.shieldTime ${T.shieldTime})`); }

// 2. item kwijt als je van de piste valt (afgrond), niet bij een gewone crash tegen een boom
{ const W = buildWorld('duwgraat'), F = {}; let s0 = 0; for (let s = 200; s < W.sFinish; s += 2) { W.main.at(s, F); if (F.eR === 1) { s0 = s; break; } }
  const r = createRacer(0, true); resetRacer(r, W, 0, s0); r.mode = 'race'; r.v = 15; r.item = 'bal'; r.itemN = 1;
  let t = 0; while (t < 4 && r.mode === 'race') { stepRacer(r, { l: false, r: true }, 1 / 60, W, T, S); t += 1 / 60; }
  ok(r.mode === 'crash' && r.crashCause === 'afgrond' && r.item === null, `de afgrond in (op ${s0} m): item kwijt (${r.item})`);
  const q = createRacer(0, true); resetRacer(q, W, 0, 300); q.mode = 'race'; q.v = 15; q.item = 'bal'; q.itemN = 1;
  const W2 = buildWorld('flachau'), o = W2.obstacles.find((b) => b.path === 0 && b.s > 300); resetRacer(q, W2, o.d, o.s - 12); q.mode = 'race'; q.v = 15; q.item = 'bal';
  t = 0; while (t < 3 && q.mode === 'race') { stepRacer(q, { l: false, r: false, auto: true }, 1 / 60, W2, T, S); t += 1 / 60; }
  ok(q.item === 'bal', `crash tegen een boom (${q.mode} ${q.crashCause || ''}): item blijft`); }

// 3. van de berg geduwd: een race op de Rode Duwgraat, wie duwt krijgt het op zijn teller; punten op het eindscherm
{ let tot = 0, mine = 0, ev = 0; for (const seed of [11, 12, 13]) {
    Math.random = rnd(seed); const W = buildWorld('duwgraat'), R = createRace(W, 11), p = R.player; gridRace(R); goRace(R); let t = 0;
    while (!p.finished && t < 300) { stepRace(R, null, 1 / 120, T, S, t); t += 1 / 120; if (p.ev.includes('pushOff')) ev++; }
    tot += R.racers.reduce((a, r) => a + (r.pushOff || 0), 0); mine += p.pushOff || 0; }
  ok(tot > 0 && mine === ev, `Rode Duwgraat, 3 races: ${tot} keer iemand van de berg geduwd (jij ${mine}, ${ev} keer gemeld)`);
  const a = racePoints(3, 0, 0, 0), b = racePoints(3, 0, 0, 2), c = racePoints(3, 0, 0, 9);
  ok(b.total - a.total === 10 && c.total - a.total === 25 && b.rows.some((r) => r[0].includes('van de berg geduwd')), `punten: +5 per keer van de berg geduwd, hoogstens +25 (${b.total - a.total}, ${c.total - a.total})`); }

// 4. langste sprong
{ const W = buildWorld('flachau'), j = W.jumps.find((q) => q.path === 0); Math.random = rnd(5);
  const R = createRace(W, 0), p = R.player; gridRace(R); goRace(R); let t = 0;
  while (!p.finished && t < 300) { stepRace(R, null, 1 / 120, T, S, t); t += 1 / 120; }
  ok(p.bestJump > 5 && p.bestJump < 250, `Flachau uitgereden: langste sprong ${p.bestJump.toFixed(0)} m (eerste schans op ${j && j.s} m)`); }
