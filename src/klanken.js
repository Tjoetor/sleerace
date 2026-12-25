// Welke geluiden heeft deze piste nodig? (25 dec) Eerst laadde de eerste tik op START alle 348 geluiden tegelijk: 4,5 MB, en uitgepakt 65 MB geheugen, terwijl je er per piste hoogstens honderd hoort.
// Nu laden de gewone geluiden één keer, en wat bij een piste hoort (een koe, de slalom, de drakendans) samen met die piste; bij de volgende piste gaat dat weer weg (sound.js).
//   Een dier of ding klinkt als 'dier:<soort>': de soort staat in de wereld zelf. Een spel op één piste (BIJ) herkennen we aan zijn lijst in de wereld (W.slalom) of aan een woord dat er staat.
// Staat een geluid nergens bij, dan komt het pas na de eerste keer dat het nodig is. Nakijken: node test/klanken.mjs (een robot rijdt elke piste).
import { GELUID } from './geluidlijst.js';
const BIJ = {
  arenden: ['arend', 'arendring', 'arendLos', 'luchttaxi', 'taxilos'], span: ['span', 'spanUit', 'ruk'], katapult: ['katapult'], pijl: ['pijl', 'pijlboem'], spuit: ['spuit'], banden: ['bandMee'], poorten: ['poort', 'poortbonk', 'poortraam', 'poorttaart', 'poortdoek'],
  heggen: ['heg', 'hegsprong', 'hegmis', 'foutloos'], zeil: ['zeil', 'zeilrij'], tapijt: ['tapijt'], rooster: ['rooster'], doek: ['doek'], laad: ['laad', 'opgeladen', 'afleider'], hoepels: ['hoepel', 'applaus', 'splat'], boem: ['boem', 'heet'], lichtbanen: ['groen'], schok: ['schok'], hoos: ['hoos'],
  slalom: ['slalom', 'slalomstrak', 'slalomrij', 'slalomvol', 'slalommis'], wiek: ['wiek', 'applaus'], draak: ['draakjes', 'draaknies'], welpen: ['welp', 'welpthuis', 'buikvol'], wensen: ['wens', 'kleiner', 'lamp'], tnt: ['dyna', 'dynaver', 'helm', 'helmop', 'graver'], korrels: ['pof', 'popcorn', 'pan'],
  dansen: ['drakenspoor', 'drakendans', 'gong'], rotjes: ['rotje', 'rotjesvol'], web: ['web', 'webschot', 'webtop', 'plak'], gloei: ['gloei', 'school', 'zwiep'],
};
const APART = new Set(Object.values(BIJ).flat()), SOORT = {}; for (const k in BIJ) for (const n of BIJ[k]) (SOORT[n] = SOORT[n] || []).push(k);
export const ALTIJD = Object.keys(GELUID).filter((n) => !n.startsWith('dier:') && !APART.has(n));
// alle woorden die in een wereld staan: korte teksten, en de namen van lijsten die niet leeg zijn
export function woorden(W) {
  const uit = new Set([W.basis, W.id]), gezien = new Set();
  const loop = (o, d) => {
    if (typeof o === 'string') { if (o.length < 20) uit.add(o); return; } if (!o || typeof o !== 'object' || d > 4 || gezien.has(o) || ArrayBuffer.isView(o)) return; gezien.add(o);
    if (Array.isArray(o)) { if (typeof o[0] !== 'number') for (const x of o) loop(x, d + 1); return; }
    for (const k in o) { const v = o[k]; if (!v || k === 'paths' || k === 'main' || (d && typeof v === 'number') || typeof v === 'function' || (Array.isArray(v) && !v.length)) continue; uit.add(k); loop(v, d + 1); }
  };
  loop(W, 0); return uit;
}
//   alias: een geluid dat dat van een ander leent (SFX_ALIAS in sound.js)
export function klankenVan(W, alias = {}) {
  const w = woorden(W), uit = new Set(), er = (n) => { if (n in GELUID) uit.add(n); };
  for (const s of w) { const n = 'dier:' + s; er(alias[n] || n); if (APART.has(s)) er(s); if (alias[s] && APART.has(alias[s])) er(alias[s]); }
  for (const n of APART) if (SOORT[n].some((k) => w.has(k))) uit.add(n);
  return uit;
}
