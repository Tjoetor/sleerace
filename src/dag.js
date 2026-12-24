// De dagelijkse laag (22 dec, Andy: "een opbouwende game vol kicks die een user elke dag laat terugkomen", "dagelijks rad, side quests"):
//   het rad         Andy: "elke dag een wheel. Vergeet je een dag, terug naar af. Zelfde als Candy Crush en Two Dots."
//   drie opdrachten blijven staan tot ze klaar zijn; een nieuwe komt de volgende dag; alle drie klaar = een kist munten. Je krijgt de munten meteen aan de finish (23 dec,
//                   Andy: "wat is een quest?"): op het eindscherm staat welke opdracht klaar is en wat je ervoor kreeg. Er is niets meer op te halen.
//   (de piste van de dag staat in virtueel.js, het beeld van het rad in rad.js en rad3d.js)
// Elk onderdeel heeft zijn eigen schakelaar.
import { t } from './i18n.js';
import { dagVan, dagNr } from './virtueel.js';
import { BERGEN, PISTES, bergOpen, baasOpen, pisteOpen } from './beker.js';
import { GOALS, klusTekst } from './doelen.js';
export const AAN = { rad: true, dagpiste: true, opdrachten: true, stickers: true, kaart: true };

const lees = (k, leeg) => { try { const o = JSON.parse(localStorage.getItem(k)); return o && typeof o === 'object' ? o : leeg; } catch (e) { return leeg; } };
const zet = (k, o) => { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) { /* geen opslag */ } return o; };

// ---------- het dagelijkse rad ----------
// Eén keer draaien per kalenderdag. Op dag 3 van je reeks is elke prijs ×3, vanaf dag 7 ×7. Een dag gemist = opnieuw dag 1.
// Zeven raderen, elke dag een ander; het zevende is van goud. Elke volle week geeft ook een gouden onderdeel voor je sleeër (look.js, GOUDEN).
// Acht vakken, allemaal even breed en even waarschijnlijk: wat je ziet, is de kans die je hebt. Draaien is nooit te koop.
const RAD = 'sleerace.rad', BONUS = 'sleerace.bonus';
export const MAAL = 7, WEEK = 7;
// een getal = zoveel munten; 'kist' = de jackpot van 500
export const RADEREN = [
  { id: 'hout', vak: [50, 'raket', 100, 'sticker', 50, 'schild', 150, 'kist'] },
  { id: 'ijs', vak: [75, 'kris', 100, 'ster', 150, 'kris', 'sticker', 'kist'] },
  { id: 'snoep', vak: [100, 'sticker', 'dubbel', 'sticker', 100, 'raket', 150, 'kist'] },
  { id: 'kermis', vak: [100, 'ster', 150, 'raket', 'sticker', 'dubbel', 100, 'kist'] },
  { id: 'vuur', vak: [100, 'raket', 200, 'ster', 100, 'dubbel', 150, 'kist'] },
  { id: 'ruimte', vak: [150, 'kris', 100, 'sticker', 200, 'raket', 100, 'kist'] },
  { id: 'goud', vak: [150, 'sticker', 200, 'ster', 250, 'dubbel', 'sticker', 'kist'] },
];
export const JACKPOT = 500;
// de naam van een prijs en wat je ermee doet, met {0} = het aantal
export const PRIJS = {
  kist: { naam: 'JACKPOT!' },
  sticker: { naam: 'STICKERS', een: 'STICKER', zin: 'voor je stickerboek' },
  kris: { naam: 'KRISTALLEN', een: 'KRISTAL', zin: 'voor je spoor' },
  raket: { naam: 'RAKETSTART', zin: '{0} races lang', zin1: 'in je volgende race' },
  ster: { naam: 'START MET EEN KOMEET', zin: '{0} races lang', zin1: 'in je volgende race' },
  schild: { naam: 'START MET EEN SCHILD', zin: '{0} races lang', zin1: 'in je volgende race' },
  dubbel: { naam: 'DUBBELE PUNTEN', zin: '{0} races lang', zin1: 'in je volgende race' },
};
// d = de laatste dag dat je draaide, r = de hoeveelste dag op rij dat was, b = je langste reeks, t = ooit gedraaid, g = volle weken, v = de draaidag van de reeks waarvan je al zag dat ze weg was
const rad = () => { const o = lees(RAD, {}), k = {}; for (const x of 'drbtgv') k[x] = o[x] | 0; return k; };
export const maal = (dag) => Math.min(MAAL, dag);
export const radVan = (dag) => RADEREN[(dag - 1) % WEEK];
// hoe het rad er vandaag bij staat. dag = de hoeveelste dag op rij (vandaag telt mee), klaar = je mag nog draaien, kwijt = zo lang was de reeks die je net verloor
export function radStand(d = dagVan()) {
  const o = rad(), weg = o.r ? dagNr(d) - dagNr(o.d) : 99, al = weg <= 0 && weg > -3;   // de klok een dag of twee terug: gewoon wachten. Verder terug: opnieuw beginnen
  const dag = al ? o.r : weg === 1 ? o.r + 1 : 1, kwijt = !al && dag === 1 && o.r > 1 && o.v !== o.d ? o.r : 0;
  return { dag, klaar: AAN.rad && !al, kwijt, maal: maal(dag), rad: radVan(dag), langst: o.b, weken: o.g, ooit: o.t };
}
export const radDag = dagVan;
export const radKlaar = (d) => (radStand(d).klaar ? 1 : 0);
export function radGezien() { const o = rad(); o.v = o.d; zet(RAD, o); }   // je zag dat je terug naar af moet: één keer tonen per verloren reeks
// draaien. De prijs wordt meteen geboekt, ook als je het spel halverwege sluit; munten en stickers geeft rad.js door aan main.js.
export function radDraai(x = Math.random(), d = dagVan()) {
  const s = radStand(d); if (!s.klaar) return null;
  const o = rad(), k = Math.min(7, Math.floor(x * 8)), v = s.rad.vak[k], munt = typeof v === 'number' || v === 'kist', basis = munt ? (v === 'kist' ? JACKPOT : v) : 1, n = basis * s.maal, week = s.dag % WEEK === 0;
  Object.assign(o, { d, r: s.dag, b: Math.max(o.b, s.dag), t: o.t + 1, g: o.g + (week ? 1 : 0) }); zet(RAD, o);
  if (!munt && v !== 'sticker') bonusErbij(v, n);
  return { k, soort: munt && v !== 'kist' ? 'munt' : v, munt, basis, n, maal: s.maal, dag: s.dag, week: week ? o.g : 0 };
}
// wat je won en nog moet gebruiken: { dubbel, raket, ster, schild: zoveel races, kris: aantal }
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
  ['sliert', 'Pak {0} hele rijen', 15, 50, ['sliert']],
  ['reeks', 'Pak 5 hele rijen na elkaar', 1, 70, null, (c) => (c.reeks >= 5 ? 1 : 0)],
  ['geheim', 'Neem een geheime weg', 1, 90, ['geheim']],
  ['rail', 'Rij {0} rails', 4, 50, ['rail', 'geheim']],
  ['railtop', 'Rij een rail perfect', 1, 70, ['railtop']],
  ['kort', 'Haal {0} keer de binnenweg', 3, 60, ['kortOk']],
  ['item', 'Pak {0} items', 10, 40, ['item']],
  ['boost', 'Maak {0} voetslip-boosts', 10, 50, ['boost']],
  ['veer', 'Spring op {0} springveren', 6, 50, ['veer']],
  ['beuk', 'Beuk {0} dingen omver', 5, 50, ['beuk', 'dier']],
  ['raak', 'Raak {0} sleeën met een bal', 3, 60, ['raak']],
  ['winst', 'Win {0} races', 2, 80, null, (c) => (c.place === 1 && c.of > 1 ? 1 : 0)],
  ['podium', 'Haal {0} keer het podium', 3, 60, null, (c) => (c.place <= 3 && c.of > 3 ? 1 : 0)],
  ['races', 'Rij {0} races uit', 5, 50, null, () => 1],
  ['schoon', 'Rij een race uit zonder te vallen', 1, 60, null, (c) => (c.crashes ? 0 : 1)],
  ['snel', 'Haal 170 km/u', 1, 50, null, (c) => (c.topKmh >= 170 ? 1 : 0)],
  ['ver', 'Spring 70 meter ver', 1, 50, null, (c) => (c.jump >= 70 ? 1 : 0)],
  ['record', 'Verbeter je eigen tijd', 1, 70, null, (c) => (c.record ? 1 : 0)],
  ['dagp', 'Rij de piste van de dag', 1, 60, null, (c) => (c.dag ? 1 : 0)],
  ['berg', 'Rij {0} races op de {1}', 2, 60, null, (c, q) => (c.berg === q.w ? 1 : 0)],
  ['baas', 'Versla een baas', 1, 90, null, (c) => (c.baas && c.place === 1 ? 1 : 0)],
  ['daag', 'Daag een vriend uit', 1, 120, ['daag']],
  ['duel', 'Rij tegen de rit van een vriend', 1, 120, null, (c) => (c.duel ? 1 : 0)],
  ['doel', '{2} op {1}', 1, 70, ['doel']],   // iets wat je alleen op die ene piste kan (doelen.js, createKlus)
];
export const NAMEN = { piste: (id) => id };   // main.js vult dit in: dit bestand kent de namen van de pistes niet
const VRIEND = ['daag', 'duel'], P = (id) => POOL.find((p) => p[0] === id);
const los = () => { const o = lees(OPDR, {}); return { q: Array.isArray(o.q) ? o.q.filter((x) => x && P(x.id)).slice(0, 3) : [], d: o.d | 0, af: o.af | 0 }; };
// lege plekken vullen: de allereerste keer meteen, daarna één keer per dag. Hoogstens één opdracht met een vriend tegelijk, en die komt vaak terug.
export function opdrachten(d = dagVan(), rnd = Math.random) {
  const o = los(); if (!AAN.opdrachten) return [];
  if (o.d === d) return o.q;
  const weg = o.q.filter((x) => x.op); o.q = o.q.filter((x) => !x.op); o.d = d;
  while (o.q.length < 3) {
    const kan = POOL.filter(([id]) => !o.q.some((x) => x.id === id) && !weg.some((x) => x.id === id) && (id !== 'baas' || BERGEN.some(baasOpen)) && !(VRIEND.includes(id) && o.q.some((x) => VRIEND.includes(x.id))));
    const vriend = !o.q.some((x) => VRIEND.includes(x.id)) && o.q.length === 2 && rnd() < 0.6, l = vriend ? kan.filter(([id]) => VRIEND.includes(id)) : kan.filter(([id]) => !VRIEND.includes(id));
    const p = l.length ? l[Math.floor(rnd() * l.length)] : kan[0], q = { id: p[0], n: 0 }, een = (x) => x[Math.floor(rnd() * x.length)]; if (p[0] === 'berg') q.w = een(BERGEN.filter((b) => bergOpen(b.id))).id; if (p[0] === 'doel') q.w = een(PISTES.filter((x) => GOALS[x] && pisteOpen(x)));   // alleen waar je al mag rijden
    o.q.push(q);
  }
  zet(OPDR, o); return o.q;
}
export const opdrTekst = (q) => { const p = P(q.id), b = q.w && BERGEN.find((x) => x.id === q.w); return q.id === 'doel' ? t(p[1], 0, NAMEN.piste(q.w), klusTekst(q.w)) : t(p[1], p[2], b ? b.naam : ''); };
export const doelPiste = () => (AAN.opdrachten ? (los().q.find((q) => q.id === 'doel' && !opdrKlaar(q)) || {}).w || '' : '');   // op deze piste ligt er vandaag een opdracht
export const opdrDoel = (q) => P(q.id)[2], opdrPunten = (q) => P(q.id)[3], opdrKlaar = (q) => q.n >= P(q.id)[2];
// wat klaar is, meteen uitbetalen: geeft { rijen: [[tekst, munten]], munten, kist } of null. kist = de derde van de drie is klaar: nog eens zoveel munten erbij (zit in munten)
export const KIST = 150;
export function opdrBetaal() {
  const o = los(), l = o.q.filter((q) => opdrKlaar(q) && !q.op); if (!l.length || !AAN.opdrachten) return null; for (const q of l) { q.op = 1; o.af++; } zet(OPDR, o);
  const kist = o.q.length === 3 && o.q.every((q) => q.op) ? KIST : 0, rijen = l.map((q) => [opdrTekst(q), P(q.id)[3]]); return { rijen, kist, munten: rijen.reduce((a, r) => a + r[1], kist) };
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
