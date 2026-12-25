// De spelregels van een expeditierit (expeditie.js): wat er extra op de baan ligt, wat er telt, en wanneer het gelukt of mislukt is. Zonder three, dus ook te testen.
// main.js maakt bij de start een stand E (expStart), roept expStap in elke rekenstap aan en krijgt gebeurtenissen terug in player.ev:
//   xpak (iets opgeraapt) · xraak (omvergereden) · xstrike (drie vlak na elkaar) · xvang (ingehaald) · xhart (een hartje kwijt) · xklok (drie tellen erbij) · xtik (de laatste tellen) · xklaar (genoeg: nu nog naar de finish) · xmis (het is afgelopen)
import { legMunten, vrijePlek } from './goud.js';
import { maakDier, SOORTEN } from './dieren.js';
import { createRacer, resetRacer, stepRacer, autopilot } from './sim.js';
import { HAAS, HAAS0 } from './haas.js';
import { T } from './tune.js';
export const KLOK = 3;   // een klok op de baan geeft drie tellen
const RAPEN = new Set(['raap', 'tijd']), HARTEN = new Set(['vlucht', 'heel']);
export const VAL = new Set(['crash', 'fall', 'ravine', 'buried']);

// Wat er op de baan bij komt (main.js, meteen na buildWorld): dingen om op te rapen, dingen om omver te rijden, of iemand die voor je uit rent
export function expLeg(W) {
  const q = W.exp;
  if (q.taak === 'raap') W.munten = legMunten(W, { n: q.van, kort: 5, boog: 3, pads: 2, pad: 3, rij: 3, opzij: 0.62 });
  else if (q.taak === 'tijd') W.munten = legMunten(W, { n: q.van, kort: 2, boog: 1, pads: 0, rij: 1, opzij: 0.5 });
  else if (q.taak === 'tel') legDingen(W, q.ding, q.van);
  else if (q.taak === 'vang') { const [o] = maakDier(q.ding, W.sStart + HAAS.VOOR, {}, 6); Object.assign(o.dier, HAAS0, { baan: W.main, tot: W.sFinish - 4, gaten: (W.gaps || []).filter((g) => !g.path).map((g) => [g.s0 - 6, g.s1 + 6]) }); W.haas = o; W.obstacles.push(o); }
  W.vak = null; return W;   // sim.js verdeelt de baan in vakken: opnieuw, want er staat nu meer op
}
// Waar rijd je echt over de sneeuw? Met zo veel schansen, rails en kanonnen vlieg je over de helft van een piste heen. Eén proefrit van de stuurautomaat zegt het precies.
// Na een landing houden we wat over, want wie sneller is, vliegt verder.
function opDeGrond(W) {
  const r = createRacer(0, true), uit = [], dt = 1 / 60; resetRacer(r, W); r.mode = 'race'; let van = r.s;
  for (let t = 0; !r.finished && t < 240; t += dt) {
    stepRacer(r, autopilot(r, W, T), dt, W, T); const los = r.path !== 0 || r.air || !!r.rail || r.h > 0.8;
    if (los && van != null) { if (r.s - van > 30) uit.push([van, r.s - 6]); van = null; } else if (!los && van == null) van = r.s + 34;
  }
  if (van != null && W.sFinish - van > 30) uit.push([van, W.sFinish]); return uit;
}
// alleen, met zijn tweeën naast elkaar of met zijn drieën als kegels (één vooraan, twee erachter): wie er midden door rijdt, heeft ze allemaal. Gelijk verdeeld over de stukken waar je over de sneeuw rijdt
const KEGELS = { 1: [[0, 0]], 2: [[0, -0.85], [0, 0.85]], 3: [[0, 0], [2, -0.85], [2, 0.85]] };
function legDingen(W, soort, n) {
  const vrij = vrijePlek(W), F = {}, van = W.sStart + 95, tot = W.sFinish - 60, r = SOORTEN[soort].r, grond = opDeGrond(W).map(([a, b]) => [Math.max(a, van), Math.min(b, tot)]).filter(([a, b]) => b - a > 12), plek = [];
  for (const [a, b] of grond) for (let s = a; s <= b; s += 4) plek.push(s);
  const nieuw = []; let over = n;
  for (let k = 0; over > 0 && k < 40; k++) {
    const rang = plek.map((s) => [nieuw.reduce((m, x) => Math.min(m, Math.abs(x - s)), Math.min(s - van + 60, tot - s + 60, 400)), s]).sort((a, b) => b[0] - a[0] || a[1] - b[1]); let klaar = false;
    for (let g = Math.min(over, [3, 2, 3, 1][k % 4]); g > 0 && !klaar; g--) for (const [ruim, s] of rang) {
      if (ruim < 26) break; W.main.at(s, F); const half = (F.wr - F.wl) / 2 - r - 0.7 - (g > 1 ? 0.85 : 0); if (half < 0) continue;
      const m = (F.wl + F.wr) / 2 + [-0.7, 0.55, -0.15, 0.8, -0.4][k % 5] * half, l = KEGELS[g].map(([x, d]) => [s + x, m + d]); if (!l.every(([x, d]) => vrij(0, x, d))) continue;
      nieuw.push(s); for (const [x, d] of l) W.obstacles.push(...maakDier(soort, x, { d }, (F.wr - F.wl) / 2)); over -= g; klaar = true; break;
    }
    if (!klaar) break;
  }
  W.dingen = n - over;
}

// hulp = hoe vaak het hier al mislukte (0 tot 6): dan heb je er minder nodig (tot de helft), of een hartje meer, of meer tijd. Dat zeggen we niet.
export function expStart(W, hulp = 0) {
  const q = W.exp, h = Math.min(6, hulp), minder = (n, stap) => Math.max(Math.ceil(n / 2), n - stap * h), E = { q, taak: q.taak, heb: 0, n: 0, hart: 0, max: 0, tijd: 0, klaar: false, mis: false, t: 0, v: 0, sec: 99, dn: 0, rij: 0, rijT: -9 };
  if (q.taak === 'raap') E.n = minder(Math.min(q.n, (W.munten || []).length - 6), 3); else if (q.taak === 'tel') E.n = minder(Math.min(q.n, (W.dingen || 99) - 3), 1); else if (q.taak === 'vang') { E.n = q.n - (h > 1 ? 1 : 0) - (h > 4 ? 1 : 0); W.haas.dier.snel = (q.snel || 1) - 0.07 * h; }
  else if (HARTEN.has(q.taak)) E.max = E.hart = q.n + (h > 0 ? 1 : 0) + (h > 2 ? 1 : 0) + (h > 4 ? 1 : 0);
  else if (q.taak === 'tijd') E.tijd = q.n + h * 10;
  return E;
}
// één rekenstap. raap = hoeveel dingen er net opgeraapt zijn (raapMunten in goud.js)
export function expStap(E, R, W, dt, raap = 0) {
  const p = R.player, ev = p.ev; if (E.mis || p.finished) return; E.t += dt; const voor = E.heb;
  if (raap && RAPEN.has(E.taak)) { E.heb += raap; ev.push(E.taak === 'tijd' ? 'xklok' : 'xpak'); if (E.taak === 'tijd') E.tijd += KLOK * raap; }
  if (E.taak === 'tel') {   // omverrijden kost je hier geen vaart: het is de bedoeling. Drie vlak na elkaar = een strike
    const k = (p.dierN || 0) - E.dn; E.dn = p.dierN || 0;
    if (k > 0 && p.dierS === E.q.ding) { E.heb += k; E.rij = E.t - E.rijT < 0.6 ? E.rij + k : k; E.rijT = E.t; p.v = Math.max(p.v, E.v); p.boost = Math.min(1, p.boost + 0.12 * k); p.wob = 0; ev.push('xraak'); if (E.rij >= 3) { E.rij = 0; p.boost = 1; ev.push('xstrike'); } }
  }
  if (E.taak === 'vang' && W.haas.dier.vang > E.heb) { E.heb = W.haas.dier.vang; p.boost = Math.min(1, p.boost + 0.5); if (E.heb >= E.n) { W.haas.dier.tam = true; W.haas.dier.kant = p.d > 0 ? -1 : 1; } ev.push('xvang'); }
  if (E.n && voor < E.n && E.heb >= E.n) { E.klaar = true; ev.push('xklaar'); }
  if (HARTEN.has(E.taak) && ev.some((e) => (E.taak === 'heel' ? VAL.has(e) : e === 'buried'))) { E.hart--; ev.push(E.hart > 0 ? 'xhart' : 'xmis'); if (E.hart <= 0) E.mis = true; }
  if (E.taak === 'tijd') { E.tijd = Math.max(0, E.tijd - dt); const s = Math.ceil(E.tijd); if (s < E.sec && s <= 5 && s > 0) ev.push('xtik'); E.sec = s; if (E.tijd <= 0) { E.mis = true; ev.push('xmis'); } }
  E.v = p.v;
}
// over de finish: is het gelukt?
export const expGelukt = (E, R) => !E.mis && R.player.finished && (E.taak === 'baas' ? R.player.rank === 1 : !E.n || E.klaar);
