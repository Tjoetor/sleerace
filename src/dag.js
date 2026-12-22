// De dagelijkse laag (22 dec, Andy: "een opbouwende game vol kicks die een user elke dag laat terugkomen", "dagelijks rad, side quests"):
//   het Toverrad    je eerste race van de dag laadt het op; altijd prijs; de vakken zijn zo breed als de kans; draaien is nooit te koop
//   drie opdrachten blijven staan tot ze klaar zijn; een nieuwe komt de volgende dag; alle drie opgehaald = een extra draai
//   (de piste van de dag staat in virtueel.js)
// Regel: wie een dag overslaat, verliest niets. Een draai blijft staan, een opdracht blijft staan, er is geen teller van dagen op rij.
// Elk onderdeel heeft zijn eigen schakelaar.
import { t } from './i18n.js';
import { dagVan } from './virtueel.js';
import { BERGEN } from './beker.js';
export const AAN = { rad: true, dagpiste: true, opdrachten: true, stickers: true, kaart: true };

const lees = (k, leeg) => { try { const o = JSON.parse(localStorage.getItem(k)); return o && typeof o === 'object' ? o : leeg; } catch (e) { return leeg; } };
const zet = (k, o) => { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) { /* geen opslag */ } return o; };

// ---------- het Toverrad ----------
const RAD = 'sleerace.rad', BONUS = 'sleerace.bonus';
// [id, tekst op het vak, kans in %, kleur, wat je krijgt]
export const VAKKEN = [
  { id: 'p50', txt: '50', kans: 22, kl: '#2f7de1', punten: 50 },
  { id: 'dubbel', txt: '×2', kans: 14, kl: '#ff7a1a', bonus: ['dubbel', 3], naam: 'DUBBELE PUNTEN', zin: 'drie races lang' },
  { id: 'p100', txt: '100', kans: 18, kl: '#7a3ff2', punten: 100 },
  { id: 'sticker', txt: '★', kans: 13, kl: '#e5352b', sticker: true, naam: 'STICKER', zin: 'voor je stickerboek' },
  { id: 'goud', txt: '1000', kans: 3, kl: '#ffc928', punten: 1000, goud: true },
  { id: 'raket', txt: 'R', kans: 14, kl: '#23b26d', bonus: ['raket', 3], naam: 'RAKETSTART', zin: 'drie races lang' },
  { id: 'p250', txt: '250', kans: 9, kl: '#ff5fa8', punten: 250 },
  { id: 'kris', txt: 'K', kans: 7, kl: '#16b8d4', bonus: ['kris', 3], naam: '3 KRISTALLEN', zin: 'voor je spoor' },
];
const rad = () => { const o = lees(RAD, {}); return { d: o.d | 0, n: o.n | 0, t: o.t | 0 }; };   // d = laatste dag dat het opgeladen werd, n = draaien klaar, t = ooit gedraaid
export const draaien = () => (AAN.rad ? rad().n : 0);
export const radVandaag = (d = dagVan()) => rad().d === d;
export function radExtra() { const o = rad(); o.n++; zet(RAD, o); }
// een race uitgereden: de eerste van de dag laadt het rad op. true = net opgeladen
export function radLaad(d = dagVan()) { const o = rad(); if (!AAN.rad || o.d === d) return false; o.d = d; o.n++; zet(RAD, o); return true; }
// draaien: geeft het nummer van het vak. De prijs zelf geeft main.js (punten, sticker)
export function radDraai(x = Math.random()) {
  const o = rad(); if (o.n < 1) return -1; o.n--; o.t++; zet(RAD, o);
  const som = VAKKEN.reduce((a, v) => a + v.kans, 0); let acc = 0, k = 0; for (; k < VAKKEN.length; k++) { acc += VAKKEN[k].kans / som; if (x < acc) break; } k = Math.min(k, VAKKEN.length - 1);
  if (VAKKEN[k].bonus) bonusErbij(...VAKKEN[k].bonus); return k;
}
// wat je won en nog moet gebruiken: { dubbel: races, raket: races, kris: aantal }
export const bonus = (k) => lees(BONUS, {})[k] | 0;
export function bonusErbij(k, n) { const o = lees(BONUS, {}); o[k] = (o[k] | 0) + n; zet(BONUS, o); }
export function bonusGebruik(k) { const o = lees(BONUS, {}); if (!(o[k] > 0)) return false; o[k]--; zet(BONUS, o); return true; }

// ---------- drie opdrachten ----------
const OPDR = 'sleerace.opdrachten';
// [id, tekst, doel, punten, gebeurtenis(sen) uit sim.js] of [.., null, (rit) => aantal erbij aan de finish]
export const POOL = [
  ['pad', 'Rij over {0} boostplaten', 25, 40, ['pad']],
  ['ko', 'Ram {0} sleeën van de berg', 3, 70, ['ko', 'wraak']],
  ['rakel', 'Scheer {0} keer rakelings langs iets', 12, 50, ['rakel', 'rakel2']],
  ['geheim', 'Neem een geheime weg', 1, 90, ['geheim']],
  ['rail', 'Rij {0} rails', 4, 50, ['rail', 'geheim']],
  ['railtop', 'Rij een rail perfect', 1, 70, ['railtop']],
  ['kort', 'Haal {0} keer de binnenweg', 3, 60, ['kortOk']],
  ['item', 'Pak {0} items', 10, 40, ['item']],
  ['boost', 'Maak {0} voetslip-boosts', 10, 50, ['boost']],
  ['veer', 'Spring op {0} springveren', 6, 50, ['veer']],
  ['beuk', 'Beuk {0} dingen omver', 5, 50, ['beuk', 'dier']],
  ['raak', 'Raak {0} sleeën met een sneeuwbal', 3, 60, ['raak']],
  ['winst', 'Win {0} races', 2, 80, null, (c) => (c.place === 1 && c.of > 1 ? 1 : 0)],
  ['podium', 'Haal {0} keer het podium', 3, 60, null, (c) => (c.place <= 3 && c.of > 3 ? 1 : 0)],
  ['races', 'Rij {0} races uit', 5, 50, null, () => 1],
  ['schoon', 'Rij een race uit zonder te vallen', 1, 60, null, (c) => (c.crashes ? 0 : 1)],
  ['snel', 'Haal 170 km/u', 1, 50, null, (c) => (c.topKmh >= 170 ? 1 : 0)],
  ['ver', 'Spring 90 meter ver', 1, 50, null, (c) => (c.jump >= 90 ? 1 : 0)],
  ['record', 'Verbeter je eigen tijd', 1, 70, null, (c) => (c.record ? 1 : 0)],
  ['dagp', 'Rij de piste van de dag', 1, 60, null, (c) => (c.dag ? 1 : 0)],
  ['berg', 'Rij {0} races op de {1}', 2, 60, null, (c, q) => (c.berg === q.w ? 1 : 0)],
  ['daag', 'Daag een vriend uit', 1, 120, ['daag']],
  ['duel', 'Rij tegen de rit van een vriend', 1, 120, null, (c) => (c.duel ? 1 : 0)],
];
const VRIEND = ['daag', 'duel'], P = (id) => POOL.find((p) => p[0] === id);
const los = () => { const o = lees(OPDR, {}); return { q: Array.isArray(o.q) ? o.q.filter((x) => x && P(x.id)).slice(0, 3) : [], d: o.d | 0, af: o.af | 0 }; };
// lege plekken vullen: de allereerste keer meteen, daarna één keer per dag. Hoogstens één opdracht met een vriend tegelijk, en die komt vaak terug.
export function opdrachten(d = dagVan(), rnd = Math.random) {
  const o = los(); if (!AAN.opdrachten) return [];
  if (o.d === d) return o.q;
  const weg = o.q.filter((x) => x.op); o.q = o.q.filter((x) => !x.op); o.d = d;
  while (o.q.length < 3) {
    const kan = POOL.filter(([id]) => !o.q.some((x) => x.id === id) && !weg.some((x) => x.id === id) && !(VRIEND.includes(id) && o.q.some((x) => VRIEND.includes(x.id))));
    const vriend = !o.q.some((x) => VRIEND.includes(x.id)) && o.q.length === 2 && rnd() < 0.6, l = vriend ? kan.filter(([id]) => VRIEND.includes(id)) : kan.filter(([id]) => !VRIEND.includes(id));
    const p = l.length ? l[Math.floor(rnd() * l.length)] : kan[0], q = { id: p[0], n: 0 }; if (p[0] === 'berg') q.w = BERGEN[Math.floor(rnd() * BERGEN.length)].id;
    o.q.push(q);
  }
  zet(OPDR, o); return o.q;
}
export const opdrTekst = (q) => { const p = P(q.id), b = q.w && BERGEN.find((x) => x.id === q.w); return t(p[1], p[2], b ? b.naam : ''); };
export const opdrDoel = (q) => P(q.id)[2], opdrPunten = (q) => P(q.id)[3], opdrKlaar = (q) => q.n >= P(q.id)[2];
export const teHalen = () => (AAN.opdrachten ? los().q.filter((q) => opdrKlaar(q) && !q.op).length : 0);
// ophalen: geeft { punten, rad } ; rad = alle drie opgehaald, dus een extra draai
export function opdrHaal(k) {
  const o = los(), q = o.q[k]; if (!q || q.op || !opdrKlaar(q)) return null; q.op = 1; o.af++; zet(OPDR, o);
  const alle = o.q.length === 3 && o.q.every((x) => x.op); if (alle) radExtra(); return { punten: P(q.id)[3], rad: alle };
}
// Tijdens een race tellen we in het geheugen; pas aan de finish gaat het naar de opslag (tel bij een gebeurtenis zoals 'daag' kan ook erbuiten).
export function createTeller() {
  let n = null;
  const erbij = (tel) => { const o = los(), klaar = []; let anders = false; for (const q of o.q) { if (q.op || opdrKlaar(q)) continue; const x = tel(q); if (x > 0) { q.n = Math.min(P(q.id)[2], q.n + x); anders = true; if (opdrKlaar(q)) klaar.push(opdrTekst(q)); } } if (anders) zet(OPDR, o); return klaar; };
  return {
    start() { opdrachten(); n = {}; },
    // geeft een opdracht terug die net tijdens de race klaar raakte (voor een melding onderweg)
    ev(e) { if (!n) return ''; n[e] = (n[e] || 0) + 1; for (const q of los().q) { const p = P(q.id); if (!q.op && p[4] && p[4].includes(e) && q.n + p[4].reduce((a, x) => a + (n[x] || 0), 0) === p[2]) return opdrTekst(q); } return ''; },
    einde(c) { if (!n) return []; const w = n; n = null; return erbij((q) => { const p = P(q.id); return p[4] ? p[4].reduce((a, x) => a + (w[x] || 0), 0) : c.finished ? p[5](c, q) : 0; }); },
    los(e) { return erbij((q) => { const p = P(q.id); return p[4] && p[4].includes(e) ? 1 : 0; }); },
  };
}
