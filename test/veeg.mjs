// Veeg voor een item, rekentest (alleen node): de duim die veegt mag niet sturen of remmen. node test/veeg.mjs [piste]
// De sim onthoudt bij elke voet die neerkomt de stand en zet die terug als het scherm een veeg meldt (inp.swipe).
import { buildWorld } from '../src/track.js';
import { createRace, gridRace, goRace, stepRace, useItem } from '../src/sim.js';
import { T, S } from '../src/tune.js';
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) process.exitCode = 1; };
const rnd = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const id = process.argv[2] || 'bob', W = buildWorld(id), dt = 1 / 120, SET = { ...S, ai: 1 };

// Dezelfde race telkens opnieuw (zelfde toeval): de stuurautomaat rijdt tot `when` waar is, daarna stuurt `script(u, feet, p, R)` de voeten
// (u = seconden sinds dat moment) tot `dur` voorbij is. Geeft de slee terug zoals ze dan is.
function run(when, script, dur) {
  Math.random = rnd(7); const R = createRace(W, 11), p = R.player; gridRace(R); goRace(R);
  const feet = { l: false, r: false, swipe: false }; let t = 0, u = -1, t0 = 0, stoot = false, vd0 = 0;
  while (t < 200) {
    if (u < 0 && when(p, R)) { u = 0; t0 = t; p.brakeE = 1; p.brakeLock = false; }   // volle rem: anders zegt de proef iets over een lege remmeter
    if (u >= 0) { script(u, feet, p, R); if (u >= dur) break; }
    vd0 = p.vd; stepRace(R, u < 0 ? null : feet, dt, T, SET, t); t += dt; if (u >= 0) { u = t - t0; if (Math.abs(p.vd - vd0) > 2 || p.mode !== 'race' || p.air) stoot = true; }   // stoot = tegen een wand of een slee gebotst, gecrasht of in de lucht: dan zegt de vergelijking niets
    if (u < 0 && p.item) useItem(R, p, T);
  }
  return { p, t0, found: u >= 0, stoot };
}
const P = W.paths[0];
let vanaf = 5;
// zoek het eerste moment waarop de proef `probe()` schoon verloopt (geen stoot); probe geeft een of meer ritten terug
const zoek = (probe) => { vanaf = 5; let x = null; for (let n = 0; n < 20; n++) { x = [].concat(probe()); if (!x[0].found || !x.some((q) => q.stoot)) break; vanaf = x[0].t0 + 1.5; } return x; };
const recht = (p) => p.time > vanaf && p.mode === 'race' && p.path === 0 && !p.air && !p.sliding && p.boost <= 0 && Math.abs(p.vd) < 0.4 && Math.abs(P.kAt(p.s)) < 0.0015 && Math.abs(P.kAt(p.s + 25)) < 0.0015 && p.wob <= 0 && !(p.ice > 0);

// 1. Eén duim: 0,1 s neer en dan een veeg. Zonder veeg stuurt dat de slee opzij; met veeg rijdt ze door alsof er niets was.
{
  const a0 = 0.05, tap = 0.1, dur = 0.75, neer = (u, d = tap) => u >= a0 && u < a0 + d;   // eerst 0,05 s geen voet: de stuurautomaat kan er net een hebben staan
  const [niets, stuur] = zoek(() => [run(recht, (u, f) => { f.l = f.r = false; }, dur), run(recht, (u, f) => { f.l = false; f.r = neer(u, 0.5); }, dur)]).length ? [run(recht, (u, f) => { f.l = f.r = false; }, dur), run(recht, (u, f) => { f.l = false; f.r = neer(u); }, dur)] : [];
  let gemeld = false;
  const veeg = run(recht, (u, f) => { f.l = false; f.r = neer(u); if (u >= a0 + tap && !gemeld) { f.swipe = true; gemeld = true; } }, dur);
  ok(niets.found && !niets.stoot && !stuur.stoot, `${id}: recht stuk gevonden na ${niets.t0.toFixed(1)} s (${(niets.p.v * 3.6).toFixed(0)} km/u)`);
  const dS = Math.abs(stuur.p.d - niets.p.d), dV = Math.abs(veeg.p.d - niets.p.d);
  ok(dS > 0.25, `${id}: een duim van 0,1 s zonder veeg stuurt de slee ${dS.toFixed(2)} m opzij`);
  ok(dV < 0.45 && dV < dS * 0.6, `${id}: dezelfde duim met een veeg: ${dV.toFixed(2)} m opzij (alleen wat ze in die 0,1 s zelf aflegde; de ruk is teruggedraaid)`);
  ok(Math.abs(veeg.p.v - niets.p.v) < 0.7, `${id}: en de snelheid blijft zo goed als gelijk (${((veeg.p.v - niets.p.v) * 3.6).toFixed(2)} km/u verschil)`);
  // te laat (duim 0,5 s neer): dat was sturen, er wordt niets teruggedraaid
  let g2 = false;
  const laatA = run(recht, (u, f) => { f.l = false; f.r = neer(u, 0.5); }, dur);
  const laatB = run(recht, (u, f) => { f.l = false; f.r = neer(u, 0.5); if (u >= a0 + 0.5 && !g2) { f.swipe = true; g2 = true; } }, dur);
  ok(Math.abs(laatA.p.d - laatB.p.d) < 1e-9 && Math.abs(laatA.p.d - niets.p.d) > 0.5, `${id}: een duim die 0,5 s neer was, blijft sturen (${Math.abs(laatA.p.d - niets.p.d).toFixed(2)} m opzij, met of zonder veeg)`);
}

// 2. Powerslide: je houdt één duim vast in de bocht, de andere veegt. Zonder veeg is dat remmen: lading weg. Met veeg laadt de slide door.
{
  const MAXIN = 3;   // niet al diep in de binnenbocht beginnen: dan schuur je de wand
  const bocht = (p) => { if (!(p.time > vanaf && p.mode === 'race' && p.path === 0 && !p.air && p.boost <= 0 && p.wob <= 0 && !(p.ice > 0))) return false; const k = P.kAt(p.s); if (Math.abs(k) < T.slideMinK * 1.5 || p.d * Math.sign(k) > MAXIN) return false; for (let ds = 10; ds <= 90; ds += 10) if (P.kAt(p.s + ds) * Math.sign(k) < T.slideMinK * 1.3) return false; return true; };
  let dir = 0;
  const zet = (u, f, p) => { if (u === 0) dir = Math.sign(P.kAt(p.s)); f.l = dir < 0; f.r = dir > 0; };
  const tap = 0.1, t1 = 0.9, dur = 1.25;   // eerst 0,9 s zelf vasthouden (de slide begint na 0,45 s), dan de andere duim 0,1 s
  const ander = (f, aan) => { if (dir < 0) f.r = aan; else f.l = aan; };
  let b1 = 0, l1 = 0;
  const [hou] = zoek(() => { const h = run(bocht, (u, f, p) => { zet(u, f, p); if (u < t1) { b1 = p.boost; l1 = p.lading; } }, dur); if (h.found && b1 <= 0.1) h.stoot = true; return h; });
  ok(hou.found && !hou.stoot && b1 > 0.1, `${id}: bocht gevonden na ${hou.t0.toFixed(1)} s; na 0,9 s vasthouden is de slide voor ${(b1 * 100).toFixed(0)}% geladen`);
  const rem = run(bocht, (u, f, p) => { zet(u, f, p); ander(f, u >= t1 && u < t1 + tap); }, dur);
  let g = false;
  const veeg = run(bocht, (u, f, p) => { zet(u, f, p); ander(f, u >= t1 && u < t1 + tap); if (u >= t1 + tap && !g) { f.swipe = true; g = true; } }, dur);
  ok(hou.p.sliding && hou.p.lading > l1 && hou.p.boost >= b1, `${id}: gewoon vasthouden: de slide laadt door naar het volgende niveau (${l1.toFixed(2)} → ${hou.p.lading.toFixed(2)})`);
  ok(rem.p.boost < b1 * 0.6, `${id}: tweede duim 0,1 s zonder veeg = remmen: lading terug naar ${(rem.p.boost * 100).toFixed(0)}%`);
  ok(veeg.p.sliding && Math.abs(veeg.p.boost - hou.p.boost) < 0.08 && !veeg.stoot, `${id}: tweede duim met een veeg: de slide laadt gewoon door (${(veeg.p.boost * 100).toFixed(0)}% tegen ${(hou.p.boost * 100).toFixed(0)}%)`);
  ok(Math.abs(hou.p.v - veeg.p.v) < 0.25 && hou.p.v - rem.p.v > 0.8, `${id}: snelheid: ${((hou.p.v - veeg.p.v) * 3.6).toFixed(1)} km/u trager dan zonder duim (zonder veeg ${((hou.p.v - rem.p.v) * 3.6).toFixed(1)} km/u)`);
  ok(Math.abs(veeg.p.brakeE - hou.p.brakeE) < 0.02, `${id}: de remmeter is niet aangesproken (${(veeg.p.brakeE * 100).toFixed(0)}%)`);
}

// 3. Boost die bezig is (thermos) terwijl je stuurt: de tweede duim met een veeg mag hem niet doven. En een thermos die je mét die veeg
//    gebruikt, moet blijven (de stand van vóór de duim was "geen boost").
{
  const tap = 0.1, t1 = 0.2, dur = 0.5;
  const basis = (u, f, p) => { f.l = true; if (u === 0) { p.boost = 1; p.sliding = false; } };
  const [rem] = zoek(() => run(recht, (u, f, p) => { basis(u, f, p); f.r = u >= t1 && u < t1 + tap; }, dur));
  let g = false;
  const veeg = run(recht, (u, f, p) => { basis(u, f, p); f.r = u >= t1 && u < t1 + tap; if (u >= t1 + tap && !g) { f.swipe = true; g = true; } }, dur);
  ok(rem.found && !rem.stoot && rem.p.boost === 0 && veeg.p.boost > 0.4, `${id}: lopende boost: zonder veeg gedoofd, met veeg nog ${(veeg.p.boost * 100).toFixed(0)}%`);
  let g2 = false;
  const therm = run(recht, (u, f, p, R) => { f.l = true; f.r = u >= t1 && u < t1 + tap; if (u >= t1 + tap && !g2) { p.item = 'thermos'; useItem(R, p, T); f.swipe = true; g2 = true; } }, dur);
  ok(therm.p.boost > 0.6 && !therm.p.item, `${id}: thermos gebruikt met de veeg zelf: de boost blijft (${(therm.p.boost * 100).toFixed(0)}%)`);
}
console.log(process.exitCode ? '\nFOUTEN' : '\nalles ok');
