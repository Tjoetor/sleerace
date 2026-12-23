// De bazen (23 dec, plan: "De baas. Eén tegen één, met zijn eigen vuile truc. Versla hem en je krijgt zijn slee."). Eén per berg, elk op zijn eigen piste (baaspistes.js).
// Hij rijdt een meter of twintig voor je, achterstevoren op zijn slee, en doet iets gemeens. Hij heeft drie hartjes. Een hartje kost hem:
//   - een sneeuwbal van jou                          - zijn eigen spul dat je met een boost terugslaat
//   - een ram met een boost, een ster of een superboost  - en de geit: zijn eigen stormloop als hij mist
// De maat van het gevecht: hij doet zijn truc, jij wijkt uit, en dan is hij even open (pantser weg). Raakt zijn truc jou, dan is die kans voorbij tot de volgende truc.
// Alle hartjes weg = hij vliegt van de berg en de rest van de piste ligt vol munten. Kom je gewoon eerst over de meet, dan heb je ook gewonnen.
// Hier staat alleen de logica (draait ook in Node); het beeld staat in baas3d.js. sim.js roept baasInit (rooster), baasStap (elke stap) en baasItem (blokken) op.
import { t } from './i18n.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), F = {}, G = {};
const PI = Math.PI;

// hart = zijn hartjes. trucs[ronde] = wat hij om de beurt doet: elke ronde is gemener. zwaar 0..1: hoe later de berg, hoe sneller zijn spul en hoe korter de pauzes.
export const BAZEN = {
  sneeuw: { piste: 'bsneeuw', hart: 3, naam: t('De Skileraar'), slee: 'skislee', kleur: '#39c6f0', zwaar: 0, maat: 1.36, trucs: [['kegels'], ['klas', 'kegels'], ['kegels2', 'klas']] },
  boer: { piste: 'bboer', hart: 3, naam: t('De Boze Boer'), slee: 'kruiwagen', kleur: '#7ac943', zwaar: 0.1, maat: 1.42, trucs: [['baal'], ['ei', 'baal2'], ['baal3', 'ei2']] },
  tover: { piste: 'btover', vrouw: true, hart: 3, naam: t('De Sneeuwheks'), slee: 'ketel', kleur: '#ff7ad1', zwaar: 0.25, maat: 1.36, trucs: [['fles'], ['pompoen', 'fles2'], ['fles3', 'pompoen2']] },
  ijs: { piste: 'bijs', hart: 3, naam: t('De Yeti'), slee: 'ijsblok', kleur: '#8fd8ff', zwaar: 0.35, maat: 1.5, trucs: [['reus'], ['pegels', 'reus'], ['reus2', 'pegels2']] },
  woestijn: { piste: 'bwoestijn', hart: 3, naam: t('De Kamelenkoning'), slee: 'tapijt', kleur: '#ffb02a', zwaar: 0.45, maat: 1.4, trucs: [['spuug'], ['kokos', 'spuug'], ['spuug2', 'kokos2']] },
  zwart: { piste: 'bzwart', hart: 4, naam: t('De Gekke Berggeit'), slee: 'hoorn', kleur: '#c9d3df', zwaar: 0.55, maat: 1.42, trucs: [['stoot'], ['keien', 'stoot'], ['stoot2', 'keien2']] },
  kermis: { piste: 'bkermis', hart: 4, naam: t('De Kermisdirecteur'), slee: 'zwaan', kleur: '#ff5a9e', zwaar: 0.65, maat: 1.4, trucs: [['taart'], ['dozen', 'taart'], ['ballen', 'taart2', 'dozen']] },
  wereld: { piste: 'bwereld', hart: 4, naam: t('De Wereldkampioen'), slee: 'kampioen', kleur: '#ff7a59', zwaar: 0.8, maat: 1.38, trucs: [['kegels', 'baal', 'fles'], ['reus', 'taart2', 'stoot'], ['kokos2', 'pegels2', 'stoot', 'dozen']] },
  dino: { piste: 'bdino', hart: 4, naam: t('De T-rex'), slee: 'bot', kleur: '#27b573', zwaar: 0.7, maat: 1.5, trucs: [['kluif'], ['kroost', 'hap'], ['bomen', 'hap', 'kluif2', 'kroost2']] },
  ruimte: { piste: 'bruimte', hart: 4, naam: t('De Alien'), slee: 'ufo', kleur: '#8a6bff', zwaar: 0.85, maat: 1.42, trucs: [['schotels'], ['kantel', 'laser'], ['koeien', 'kantel2', 'laser2', 'schotels2']] },
};
for (const id in BAZEN) BAZEN[id].id = id;
export const BAAS_IDS = Object.values(BAZEN).map((q) => q.piste);
export const baasVan = (piste) => Object.values(BAZEN).find((q) => q.piste === piste) || null;

// Wat hij naar je toe rolt of gooit. r = halve breedte, l = halve lengte, h = zo hoog moet je springen om erover te gaan
// doet: wiebel (je slee schudt en je verliest vaart), kikker, ijs (je tolt), ei / spuug / taart (op je scherm), boe (een nepblok), item (het echte blok)
export const SPUL = {
  kegel: { r: 0.5, l: 0.55, h: 1.2, doet: 'wiebel' },
  pop: { r: 0.55, l: 0.6, h: 1.5, doet: 'wiebel' },          // sneeuwmannetjes op ski's, op een rij achter de Skileraar
  baal: { r: 1.2, l: 1.2, h: 2.3, doet: 'wiebel' },
  ei: { r: 1.5, l: 1.7, h: 9, doet: 'ei' },
  fles: { r: 1.55, l: 1.9, h: 2.2, doet: 'kikker' },
  pompoen: { r: 0.8, l: 0.8, h: 1.5, doet: 'wiebel' },
  reus: { r: 0.9, l: 0.9, h: 3, doet: 'wiebel' },            // een sneeuwbal die groeit terwijl hij rolt
  pegel: { r: 1.3, l: 1.4, h: 9, doet: 'ijs' },
  spuug: { r: 1.5, l: 1.7, h: 9, doet: 'spuug' },
  kokos: { r: 0.5, l: 0.5, h: 0.9, doet: 'wiebel' },
  kei: { r: 1.0, l: 1.0, h: 1.9, doet: 'wiebel' },
  taart: { r: 1.5, l: 1.7, h: 9, doet: 'taart' },
  doos: { r: 0.72, l: 0.7, h: 1.6, doet: 'boe' },
  echt: { r: 0.72, l: 0.7, h: 1.6, doet: 'item' },
  bal: { r: 0.75, l: 0.75, h: 1.4, doet: 'wiebel' },         // jongleerballen: hoog in de lucht rij je eronderdoor
  kluif: { r: 0.6, l: 0.75, h: 1.0, doet: 'wiebel' },        // een bot dat over de kop slaat
  kuiken: { r: 0.5, l: 0.7, h: 1.3, doet: 'wiebel' },        // zijn kinderen, op een rij
  boom: { r: 4.4, l: 0.6, h: 1.5, doet: 'wiebel' },          // een stam over iets meer dan de halve baan
  schotel: { r: 0.8, l: 0.8, h: 1.6, doet: 'wiebel' },       // kleine ufo's die slingerend op je afkomen
  laser: { r: 3, l: 0.3, h: 1.4, doet: 'schok' },            // een lichtlijn over de hele baan, met een gat erin
  koe: { r: 1.05, l: 1.25, h: 2.2, doet: 'wiebel' },         // valt uit zijn laadruim en blijft verbaasd staan
};
const MUNITIE = ['bal3', 'thermos', 'bal3', 'schild', 'bal', 'ster', 'bal3', 'thermos', 'bal'];   // wat er in de blokken zit, altijd in dezelfde volgorde: elk gevecht is even eerlijk
export const MUNT = 5;   // zoveel is elke munt op het spoor na een K.O. waard

const nieuw = (B, k, x) => { const q = { k, nr: ++B.nr, t: 0, h: 0, v: 0, vd: 0, r: SPUL[k].r, ...x }; B.spul.push(q); return q; };
// een worp: vertrekt bij de baas en komt neer op een plek op de baan waar jij dan bent. Je ziet een ring op de sneeuw.
const worp = (B, k, C, duur, dd = 0, wacht = 0, extra = 0, x = {}) => { const s = C.pl.s + C.vp * (duur + wacht) + extra; C.W.main.at(s, G); nieuw(B, k, { vlucht: duur, t: -wacht, s, d: clamp(C.pl.d + dd, G.wl + 1.2, G.wr - 1.2), s0: C.r.s, d0: C.r.d, h: 3, ...x }); };
const breed = (C) => { C.W.main.at(C.r.s, G); return [G.wl + 0.9, G.wr - 0.9]; };
// een rij dwars over de piste: elk ding waaiert van bij de baas uit naar zijn plaats. f = 0 (links) .. 1 (rechts)
const dwars = (B, C, k, plek, ds = 0, x = {}) => plek.forEach((f, i) => nieuw(B, k, { s: C.r.s - 1 - ds, d: C.r.d, d0: C.r.d, f, uit: 0.38, v: C.vs, ...x, i }));
const kegelrij = (B, C, gat, ds) => { const [lo, hi] = breed(C), n = Math.max(5, Math.round((hi - lo) / 2.1)), g = clamp(Math.round(gat * (n - 2)), 0, n - 2), plek = []; for (let i = 0; i < n; i++) if (i !== g && i !== g + 1) plek.push(i / (n - 1)); dwars(B, C, 'kegel', plek, ds); const b = B.spul.slice(-plek.length); for (const q of b) q.vlag = Math.abs(q.f * (n - 1) - g) < 1.1 || Math.abs(q.f * (n - 1) - g - 1) < 1.1; };
const gatBij = (C) => { const [lo, hi] = breed(C), p = (C.pl.d - lo) / (hi - lo); return p > 0.5 ? Math.random() * 0.4 : 0.6 + Math.random() * 0.4; };   // het gat ligt aan de andere kant dan waar jij rijdt

// een lichtlijn dwars over de piste, met een gat van bijna vier meter. gat = 0 (links) .. 1 (rechts)
const lichtlijn = (B, C, gat, ds) => { C.W.main.at(C.r.s, G); const lo = G.wl, hi = G.wr, w = 3.9 - 0.25 * fase(B), m = lo + 0.7 + w / 2 + (hi - lo - w - 1.4) * gat; for (const [a, b] of [[lo, m - w / 2], [m + w / 2, hi]]) if (b - a > 0.8) nieuw(B, 'laser', { s: C.r.s - 2 - ds, d: (a + b) / 2, r: (b - a) / 2, v: C.vs, vd: 0, lijn: true }); };
// de zwaartekracht kantelt: alles schuift naar één kant (m/s), en jij moet tegensturen. om = na zoveel seconden kantelt het terug
export const KANTEL = { trek: 5.6 };
const kantel = (B, C, duur, om) => { const kant = C.pl.d > 0 ? 1 : -1; B.kantel = { t: 0, duur, kant, om }; for (let i = 0; i < (om ? 5 : 3); i++) { const k = om && i > 2 ? -kant : kant; nieuw(B, 'kei', { s: C.r.s - 1.5 - i * 6.5 - (om && i > 2 ? 8 : 0), d: C.r.d, r: 0.85 + (i % 2) * 0.2, v: C.vs, vd: k * 5.5, plak: true }); } };

// Zijn trucs. aan = hoe lang hij aanlegt (je ziet hem uithalen), roep = wat hij roept, houding = hoe hij erbij staat (baas3d.js), doe = wat er dan gebeurt
export const TRUC = {
  kegels: { aan: 0.7, roep: 'VOLG DE LES!', houding: 'fluit', doe: (B, C) => kegelrij(B, C, gatBij(C), 0) },
  kegels2: { aan: 0.75, roep: 'SLALOM!', houding: 'fluit', doe: (B, C) => { const g = gatBij(C); kegelrij(B, C, g, 0); kegelrij(B, C, 1 - g, 13); } },
  klas: { aan: 0.7, roep: 'KOM, KLASJE!', houding: 'zwaai', doe: (B, C) => { const ph = C.pl.d > 0 ? 0 : PI; for (let i = 0; i < 6; i++) nieuw(B, 'pop', { s: C.r.s - 1 - i * 1.9, d: C.r.d, zig: [0.36, ph - i * 0.42, 1], v: C.vs, i }); } },
  baal: { aan: 0.65, roep: 'HOOI!', houding: 'gooi', doe: (B, C) => { nieuw(B, 'baal', { s: C.r.s - 1.5, d: C.r.d, v: C.vs, vd: clamp((C.pl.d - C.r.d) / 1.5, -5, 5) || 2 }); } },
  baal2: { aan: 0.7, roep: 'NOG MEER HOOI!', houding: 'gooi', doe: (B, C) => { for (const k of [-1, 1]) nieuw(B, 'baal', { s: C.r.s - 1.5 - (k > 0 ? 5 : 0), d: C.r.d + k * 1.4, v: C.vs, vd: k * (3.4 + Math.random() * 1.5) }); } },
  baal3: { aan: 0.75, roep: 'EEN HELE KAR!', houding: 'gooi', doe: (B, C) => { for (let i = 0; i < 3; i++) nieuw(B, 'baal', { s: C.r.s - 1.5 - i * 6.5, d: C.r.d + (i - 1) * 2, v: C.vs, vd: [3.8, -4.4, 5][i] * (Math.random() < 0.5 ? -1 : 1) }); } },
  ei: { aan: 0.6, roep: 'EITJE?', houding: 'gooi', doe: (B, C) => { worp(B, 'ei', C, C.duur, 0, 0); worp(B, 'ei', C, C.duur, C.pl.d > 0 ? -3.6 : 3.6, 0.3); } },
  ei2: { aan: 0.6, roep: 'OMELET!', houding: 'gooi', doe: (B, C) => { for (let i = 0; i < 4; i++) worp(B, 'ei', C, C.duur, [0, 3.4, -3.4, 0][i], i * 0.28); } },
  fles: { aan: 0.65, roep: 'HOCUS POCUS!', houding: 'gooi', doe: (B, C) => worp(B, 'fles', C, C.duur) },
  fles2: { aan: 0.65, roep: 'KWAAK!', houding: 'gooi', doe: (B, C) => { const k = C.pl.d > 0 ? -1 : 1; worp(B, 'fles', C, C.duur, 0); worp(B, 'fles', C, C.duur, k * 3.6, 0.25); } },
  fles3: { aan: 0.7, roep: 'KIKKERSOEP!', houding: 'gooi', doe: (B, C) => { for (let i = 0; i < 3; i++) worp(B, 'fles', C, C.duur, [0, 3.7, -3.7][i], i * 0.3); } },
  pompoen: { aan: 0.65, roep: 'POMPOENTIJD!', houding: 'zwaai', doe: (B, C) => { for (const k of [-1, 1]) nieuw(B, 'pompoen', { s: C.r.s - 1.2 - (k > 0 ? 4 : 0), d: C.r.d + k, zig: [0.3, k > 0 ? 0 : PI, 0.86], hop: [0.62, 1.1], v: C.vs }); } },
  pompoen2: { aan: 0.7, roep: 'POMPOENTIJD!', houding: 'zwaai', doe: (B, C) => { for (let i = 0; i < 4; i++) nieuw(B, 'pompoen', { s: C.r.s - 1.2 - i * 3.6, d: C.r.d, zig: [0.34, i * 1.7, 0.95], hop: [0.6, 1.1], v: C.vs }); } },
  reus: { aan: 0.8, roep: 'GRRROOT!', houding: 'gooi', doe: (B, C) => { nieuw(B, 'reus', { s: C.r.s - 1.6, d: C.r.d, groei: [0.9, 2.5, 1.5], v: C.vs, vd: clamp((C.pl.d - C.r.d) / 1.3, -6, 6) }); } },
  reus2: { aan: 0.85, roep: 'NOG GRRROTER!', houding: 'gooi', doe: (B, C) => { const [lo, hi] = breed(C), vrij = Math.floor(Math.random() * 3); for (let i = 0; i < 3; i++) if (i !== vrij) { const d = lo + (hi - lo) * (0.14 + i * 0.36); nieuw(B, 'reus', { s: C.r.s - 1.6 - (i % 2) * 2, d: C.r.d, groei: [0.9, 2.35, 1.3], v: C.vs, vd: (d - C.r.d) / 1.1, stop: d }); } } },
  pegels: { aan: 0.75, roep: 'STAMP!', houding: 'stamp', doe: (B, C) => { for (let i = 0; i < 4; i++) worp(B, 'pegel', C, C.duur, [0, 3.4, -3.2, 1.2][i], i * 0.22, 0, { lucht: 14 }); } },
  pegels2: { aan: 0.8, roep: 'STAMP STAMP!', houding: 'stamp', doe: (B, C) => { for (let i = 0; i < 7; i++) worp(B, 'pegel', C, C.duur, [0, 3.4, -3.4, 0.4, 5, -5, 1.6][i], i * 0.2, 0, { lucht: 14 }); } },
  spuug: { aan: 0.7, roep: 'SPUUG!', houding: 'spuug', doe: (B, C) => { worp(B, 'spuug', C, C.duur, 0); worp(B, 'spuug', C, C.duur, C.pl.d > 0 ? -3.8 : 3.8, 0.35); } },
  spuug2: { aan: 0.75, roep: 'SPUUG SPUUG SPUUG!', houding: 'spuug', doe: (B, C) => { for (let i = 0; i < 4; i++) worp(B, 'spuug', C, C.duur, [0, -3.6, 3.6, 0][i], i * 0.3); } },
  kokos: { aan: 0.65, roep: 'NOTEN!', houding: 'gooi', doe: (B, C) => { for (let i = 0; i < 4; i++) nieuw(B, 'kokos', { s: C.r.s - 1.2 - i * 2.4, d: C.r.d, v: C.vs, vd: (i - 1.5) * 3.1, hop: [0.5, 0.9] }); } },
  kokos2: { aan: 0.7, roep: 'NOTENREGEN!', houding: 'gooi', doe: (B, C) => { for (let i = 0; i < 7; i++) nieuw(B, 'kokos', { s: C.r.s - 1.2 - i * 2.2, d: C.r.d, v: C.vs, vd: ((i * 5) % 7 - 3) * 1.9, hop: [0.5, 0.9] }); } },
  keien: { aan: 0.7, roep: 'BÈÈÈÈH!', houding: 'stamp', doe: (B, C) => { for (let i = 0; i < 3; i++) nieuw(B, 'kei', { s: C.r.s - 1.5 - i * 5, d: C.r.d, r: 0.85 + i * 0.16, v: C.vs, vd: [-3.6, 3.2, clamp((C.pl.d - C.r.d) / 1.4, -4, 4)][i] }); } },
  keien2: { aan: 0.7, roep: 'BÈÈÈÈH!', houding: 'stamp', doe: (B, C) => { for (let i = 0; i < 5; i++) nieuw(B, 'kei', { s: C.r.s - 1.5 - i * 4.4, d: C.r.d, r: 0.8 + (i % 3) * 0.2, v: C.vs, vd: [-4, 3.6, 0.5, -2, 4.6][i] }); } },
  taart: { aan: 0.65, roep: 'TAART!', houding: 'gooi', doe: (B, C) => { worp(B, 'taart', C, C.duur, 0); worp(B, 'taart', C, C.duur, C.pl.d > 0 ? -3.8 : 3.8, 0.35); } },
  taart2: { aan: 0.7, roep: 'TAARTENGEVECHT!', houding: 'gooi', doe: (B, C) => { for (let i = 0; i < 4; i++) worp(B, 'taart', C, C.duur, [0, 3.6, -3.6, 0][i], i * 0.28); } },
  dozen: { aan: 0.7, roep: 'KIES MAAR!', houding: 'zwaai', doe: (B, C) => { const e = Math.floor(Math.random() * 5); dwars(B, C, 'doos', [0.02, 0.26, 0.5, 0.74, 0.98]); B.spul.slice(-5)[e].k = 'echt'; } },
  ballen: { aan: 0.7, roep: 'HOPLA HOPLA!', houding: 'zwaai', doe: (B, C) => { for (let i = 0; i < 5; i++) nieuw(B, 'bal', { s: C.r.s - 1.2 - (i % 2) * 4, d: C.r.d, d0: C.r.d, f: i / 4, uit: 0.4, hop: [1.05, 3.6, i * 0.2], v: C.vs, i }); } },
  kluif: { aan: 0.65, roep: 'VANG JE BOT!', houding: 'gooi', doe: (B, C) => { for (let i = 0; i < 3; i++) nieuw(B, 'kluif', { s: C.r.s - 1.5 - i * 3.4, d: C.r.d, v: C.vs, vd: [clamp((C.pl.d - C.r.d) / 1.4, -4, 4), 3.5, -3.5][i], hop: [0.62, 1.5] }); } },
  kluif2: { aan: 0.7, roep: 'BOTTENREGEN!', houding: 'gooi', doe: (B, C) => { for (let i = 0; i < 6; i++) nieuw(B, 'kluif', { s: C.r.s - 1.5 - i * 2.8, d: C.r.d, v: C.vs, vd: [-4.6, 4.6, -2.2, 2.2, 0.4, clamp((C.pl.d - C.r.d) / 1.4, -4, 4)][i], hop: [0.62, 1.5] }); } },
  kroost: { aan: 0.7, roep: 'KINDEREN, ETEN!', houding: 'zwaai', doe: (B, C) => { const ph = C.pl.d > 0 ? 0 : PI; for (let i = 0; i < 6; i++) nieuw(B, 'kuiken', { s: C.r.s - 1 - i * 2, d: C.r.d, zig: [0.35, ph - i * 0.42, 1], hop: [0.32, 0.4, i * 0.3], v: C.vs, i }); } },
  kroost2: { aan: 0.75, roep: 'DE HELE FAMILIE!', houding: 'zwaai', doe: (B, C) => { for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) nieuw(B, 'kuiken', { s: C.r.s - 1 - i * 2 - j * 13, d: C.r.d, zig: [0.33, j * PI - i * 0.42, 1], hop: [0.32, 0.4, i * 0.3], v: C.vs, i }); } },
  // de bomen aan de kant vallen om: om en om over iets meer dan de halve baan, de eerste aan jouw kant. Een rode baan op de grond toont waar
  bomen: { aan: 0.75, roep: 'VAN ONDEREN!', houding: 'stamp', doe: (B, C) => { const k0 = C.pl.d > 0 ? 1 : -1; for (let i = 0; i < 3; i++) { const kant = i % 2 ? -k0 : k0, wacht = i * 0.66, s = C.pl.s + C.vp * (C.duur + wacht + 0.4); C.W.main.at(s, G); const r = (G.wr - G.wl) * 0.29; nieuw(B, 'boom', { vlucht: C.duur, t: -wacht, s, d: kant > 0 ? G.wr - r : G.wl + r, r, kant, lucht: 5, blijf: 1.5 }); } } },
  hap: { aan: 0.35, roep: 'JIJ BENT HET TOETJE!', houding: 'snuif', doe: (B) => { B.stoot = { soort: 'hap', f: 'zij', t: 0, u: 0, mik: null }; } },
  schotels: { aan: 0.7, roep: 'VLIEG, KLEINTJES!', houding: 'zwaai', doe: (B, C) => { const ph = C.pl.d > 0 ? 0 : PI; for (let i = 0; i < 3; i++) nieuw(B, 'schotel', { s: C.r.s - 1.4 - i * 4.6, d: C.r.d, zig: [0.34, ph + i * 2.1, 0.92], hop: [1.3, 0.4, i * 0.3], v: C.vs, i }); } },
  schotels2: { aan: 0.75, roep: 'DE HELE VLOOT!', houding: 'zwaai', doe: (B, C) => { for (let i = 0; i < 6; i++) nieuw(B, 'schotel', { s: C.r.s - 1.4 - i * 3.9, d: C.r.d, zig: [0.33, i * 2.3, 0.95], hop: [1.3, 0.4, i * 0.3], v: C.vs, i }); } },
  kantel: { aan: 0.75, roep: 'ALLES KANTELT!', houding: 'knop', doe: (B, C) => kantel(B, C, 3.1) },
  kantel2: { aan: 0.75, roep: 'EN WEER TERUG!', houding: 'knop', doe: (B, C) => kantel(B, C, 4.6, 2.3) },
  laser: { aan: 0.7, roep: 'LASER!', houding: 'schiet', doe: (B, C) => lichtlijn(B, C, gatBij(C), 0) },
  laser2: { aan: 0.75, roep: 'PIEUW PIEUW!', houding: 'schiet', doe: (B, C) => { const g = gatBij(C); lichtlijn(B, C, g, 0); lichtlijn(B, C, 1 - g, 15); } },
  koeien: { aan: 0.75, roep: 'VLIEGENDE KOEIEN!', houding: 'knop', doe: (B, C) => { for (let i = 0; i < 6; i++) worp(B, 'koe', C, C.duur, [0, 3.6, -3.6, 1.2, -4.8, 4.8][i], i * 0.3, 0, { lucht: 15, blijf: 1.3 }); } },
  stoot: { aan: 0.35, roep: 'BÈÈÈÈH!', houding: 'snuif', doe: (B) => { B.stoot = { f: 'zij', t: 0, n: 1, kant: 0 }; } },
  stoot2: { aan: 0.35, roep: 'BÈÈH! BÈÈH!', houding: 'snuif', doe: (B) => { B.stoot = { f: 'zij', t: 0, n: 2, kant: 0 }; } },
};

// waar hij iets mag doen: nergens in of vlak na een sprong, een val of een duin, en niet rond de splitsing (daar kies jij je weg)
function vrijeStukken(W) {
  const n = Math.ceil(W.sFinish / 4) + 40, v = new Uint8Array(n).fill(1), dicht = (a, b) => { for (let i = Math.max(0, Math.floor(a / 4)); i <= Math.min(n - 1, Math.ceil(b / 4)); i++) v[i] = 0; };
  dicht(0, W.sStart + 60); dicht(W.sFinish * 0.88, W.sFinish + 200);
  for (const g of W.gaps) dicht(g.s0 - 30, g.s1 + 30); for (const j of W.jumps) dicht(j.s - 34, j.s + 46); for (const z of W.vallen) dicht(z.s0 - 24, z.s1 + 6); for (const z of W.duinen || []) dicht(z.s0 - 16, z.s1 + 10); for (const l of W.lifts) dicht(l.s0 - 10, l.s1 + 10);
  for (const p of W.pads) if (p.soort === 'veer' && p.path === 0) dicht(p.s - 14, p.s + 70);
  dicht(W.sA - 64, W.sA + 26); dicht(W.sB - 40, W.sB + 16);
  return v;
}
const vrij = (B, a, b) => { for (let i = Math.max(0, Math.floor(a / 4)); i <= b / 4; i++) if (!B.vrij[i]) return false; return true; };

export function baasInit(R) {
  const W = R.W, r = R.racers.find((x) => x.ai), q = BAZEN[W.baas]; R.baas = null; if (!r || !q) return;
  R.rivaal = null; r.rivaal = r.ai.rivaal = false; r.baas = q.id; r.calm = true; r.s = r.prog = W.sStart + 9; r.d = 0; r.delay = 0; r.ai.nerve = 9;
  R.player.d = 0; R.player.s = R.player.prog = W.sStart; R.player.delay = 0; R.player.kikker = 0; R.player.spdMul = 1;
  const mild = Math.max(0, (R.baasVerloren || 0) - 2);   // drie keer verloren: hij wordt stilletjes iets trager, zodat niemand vastzit
  R.baas = { id: q.id, q, r, hart: q.hart, max: q.hart, t: 0, wacht: 1.4, beurt: 0, truc: null, spul: [], dom: 0, onk: 0, nodig: 1, pantserT: 0, duik: 0, duikCd: 0, turbo: false, boos: 0, lach: 0, ko: false, koT: 0, munten: [], muntN: 0, kantel: null, ev: [], fx: [], nr: 0, itemNr: 0, mild: Math.min(0.1, mild * 0.02 + (mild ? 0.02 : 0)), splat: null, vp: 0, pp: R.player.prog, achter: 0, stoot: null, bots: 0, vrij: vrijeStukken(W), genade: 0, bias: 0, af: 0, hoe: {}, geraakt: 0, terugN: 0 };
}
export const baasItem = (R) => MUNITIE[R.baas.itemNr++ % MUNITIE.length];

const fase = (B) => Math.min(2, Math.floor((B.max - B.hart) * 3 / B.max));   // drie rondes, ook als hij er vier of vijf heeft
const fx = (B, soort, q, x = {}) => { B.fx.push({ soort, k: q.k, s: q.s, d: q.d, h: q.h || 0, r: q.r || 1, ...x }); if (B.fx.length > 60) B.fx.shift(); };
// Zijn pantser: na een klap is hij woest en rood, en ketst alles van hem af tot hij zijn volgende truc gedaan heeft. Zo zie je in elke ronde wat hij kan.
export const pantser = (B) => B.onk > 0 || (B.nodig > 0 && B.pantserT < 13);
const sterk = (p) => p.boosting || p.vuur > 0 || p.star > 0;

// hij verliest een hartje. hoe: bal | terug | ram | mis (de geit in de wand) | val (de geit van de berg)
export function raakBaas(R, hoe) {
  const B = R.baas, pl = R.player; if (!B || B.ko || B.r.finished) return false;
  if (hoe === 'mis' || hoe === 'val' ? false : hoe === 'terug' ? B.onk > 0 : pantser(B)) { if (hoe !== 'ram') { B.ev.push('ketst'); fx(B, 'ketst', { k: hoe, s: B.r.s, d: B.r.d, h: B.r.h + 1.3 }); } return false; }
  B.hart--; B.nodig = B.q.zwaar > 0.05 || B.hart < 2 ? 2 : 1; B.pantserT = 0; B.hoe[hoe] = (B.hoe[hoe] || 0) + 1; B.onk = 3; B.dom = 1.5; B.truc = null; B.stoot = null; B.turbo = false; B.achter = 0; B.wacht = 1.2; B.lach = 0; B.kantel = null; B.laatst = hoe;
  for (const q of B.spul) fx(B, 'stuk', q); B.spul.length = 0; B.ev.push('au'); fx(B, 'au', { k: hoe, s: B.r.s, d: B.r.d, h: B.r.h + 1.5 });
  if (B.hart > 0) return true;
  // K.O.: hij vliegt van de berg, en vanaf hier ligt er een slinger van munten tot aan de meet
  B.ko = true; B.koT = 0; B.onk = 0; B.koS = B.r.s; B.koD = B.r.d; B.ev.push('ko'); pl.star = Math.max(pl.star, 5); pl.boost = 1; pl.boostK = Math.max(pl.boostK, 1.3);
  const W = R.W, van = Math.max(pl.prog, B.r.s) + 46, tot = W.sFinish - 12, om = Math.max(11, (tot - van) / 30);
  for (let s = van, i = 0; s < tot && B.munten.length < 30; s += om, i++) { if (s > W.sA - 40 && s < W.sB + 20 && pl.path === 1) continue; W.main.at(s, G); B.munten.push({ s, d: (G.wl + G.wr) / 2 + Math.sin(s / 34) * Math.max(0, (G.wr - G.wl) / 2 - 3), nr: i, weg: 0 }); }
  return true;
}

function raakSpeler(R, B, k, T) {
  const pl = R.player, doet = SPUL[k].doet; B.geraakt++; B.lach = 1.5; B.wacht = Math.max(B.wacht, 2.2); B.genade = 1.1; B.nodig = Math.max(B.nodig, 1); B.pantserT = 0; B.ev.push('raak', k); pl.boost = 0; pl.boosting = false;
  if (doet === 'ei' || doet === 'spuug' || doet === 'taart') { B.splat = { soort: doet, t: 2.6, nr: ++B.nr }; pl.v *= 0.86; }
  else if (doet === 'kikker') { pl.kikker = 3.4; pl.v *= 0.85; }
  else if (doet === 'schok') { pl.zap = 0.5; pl.wob = Math.max(pl.wob, 0.8); pl.v *= 0.74; }
  else if (doet === 'ijs') { pl.ice = T.iceTime * 0.9; pl.v *= 0.82; }
  else { pl.wob = Math.max(pl.wob, 0.95); pl.v *= doet === 'boe' ? 0.75 : 0.7; }
}

// zijn spul: bewegen, en kijken of het jou (of een sneeuwbal van jou, of hemzelf) raakt
function stapSpul(R, B, dt, T) {
  const W = R.W, pl = R.player, r = B.r, op = pl.mode === 'race' && pl.path === 0 && !pl.rail && !pl.finished;
  for (let i = B.spul.length - 1; i >= 0; i--) {
    const q = B.spul[i], D = SPUL[q.k]; q.t += dt; let weg = false;
    if (q.terug != null) {   // teruggeslagen: het vliegt recht op hem af
      q.terug += dt / 0.5; const u = Math.min(1, q.terug); q.s = q.ts + (r.s - q.ts) * u; q.d = q.td + (r.d - q.td) * u; q.h = q.th + (r.h + 1 - q.th) * u + Math.sin(u * PI) * 1.4;
      if (u >= 1) { B.terugN++; fx(B, 'stuk', q); weg = true; B.spul.splice(i, 1); raakBaas(R, 'terug'); if (!B.spul.length) return; i = Math.min(i, B.spul.length); continue; }
      continue;
    }
    if (q.vlucht) {   // een worp: in de lucht, dan een plons op de ring
      if (q.t < 0) { q.h = 99; continue; }
      const u = q.t / q.vlucht; if (u < 1) { q.h = q.lucht ? q.lucht * (1 - u * u) : 3 * (1 - u) + Math.sin(u * PI) * 5.5; continue; }
      if (!q.neer) { q.neer = true; q.h = 0; fx(B, 'plons', q); B.ev.push('plons'); }
      if (u > 1 + (q.blijf || 0.42) / q.vlucht) weg = true;
    } else {
      q.s += q.v * dt; W.main.at(q.s, F); if (q.groei) q.r = q.groei[0] + (q.groei[1] - q.groei[0]) * Math.min(1, q.t / q.groei[2]);
      const lo = F.wl + q.r + 0.15, hi = F.wr - q.r - 0.15;
      if (q.f != null) { const u = Math.min(1, q.t / q.uit), e = u * (2 - u); q.d = q.d0 + (lo + (hi - lo) * q.f - q.d0) * e; q.h = (1 - u) * u * 5; }
      else if (q.zig) { const u = Math.min(1, q.t / 0.5), z = (lo + hi) / 2 + (hi - lo) / 2 * q.zig[2] * Math.sin(q.t * q.zig[0] * 2 * PI + q.zig[1]); q.d += (z - q.d) * (u < 1 ? dt * 7 : 1); }
      else { q.d += q.vd * dt; if (q.stop != null && (q.stop - q.d) * q.vd <= 0) { q.d = q.stop; q.vd = 0; } if (q.d < lo || q.d > hi) { q.d = clamp(q.d, lo, hi); q.vd *= q.plak ? 0 : -0.92; q.stuit = 1; } }
      if (q.hop && !(q.uit && q.t < q.uit)) q.h = Math.abs(Math.sin((q.t / q.hop[0] + (q.hop[2] || 0)) * PI)) * q.hop[1];
      if (q.s < pl.s - 14 || q.t > 9 || q.s > W.sFinish - 6 || (q.s > W.sA - 8 && q.s < W.sA + 10 && pl.path === 1)) weg = true;
    }
    // jouw sneeuwbal tegen zijn spul: allebei stuk
    if (!weg && !q.vlucht && !q.lijn) for (let j = R.balls.length - 1; j >= 0; j--) { const b = R.balls[j]; if (b.kind || b.path !== 0 || b.owner !== pl.id || Math.abs(b.s - q.s) > 1.7 || Math.abs(b.d - q.d) > q.r + 0.5 || q.h > 2) continue; R.balls.splice(j, 1); weg = true; fx(B, 'stuk', q); B.ev.push('spulstuk'); break; }
    if (!weg && op && B.genade <= 0 && (!q.vlucht || q.neer) && !(q.uit && q.t < q.uit * 0.7) && Math.abs(q.s - pl.s) < D.l * (q.r / D.r) + 0.85 && Math.abs(q.d - pl.d) < q.r + 0.5 && pl.h < q.h + D.h && pl.h + 1.3 > q.h) {
      if (D.doet === 'item') { weg = true; fx(B, 'pak', q); if (!pl.item) { pl.item = 'bal3'; pl.itemN = 3; pl.itemT = 0; } pl.ev.push('item'); }
      else if (sterk(pl)) { Object.assign(q, { terug: 0, ts: q.s, td: q.d, th: Math.max(0.6, q.h) }); q.vlucht = null; B.ev.push('terug'); continue; }
      else if (pl.shield) { pl.shield = false; pl.ev.push('block'); weg = true; fx(B, 'stuk', q); }
      else if (!(pl.inv > 0)) { weg = true; fx(B, 'stuk', q); raakSpeler(R, B, q.k, T); }
    }
    if (weg) B.spul.splice(i, 1);
  }
}

// De hap van de T-rex: hij laat zich tot vlak voor je zakken en spert zijn muil open. De rode ring op de baan is de plek waar hij bijt: ze volgt je tot halverwege, dan ligt ze
// vast. Stuur eruit en hij bijt zijn tanden stuk op de grond (een hartje). Een boost recht in zijn muil helpt ook.
function stapHap(R, B, r, pl, dt, T, lead) {
  const W = R.W, q = B.stoot; q.t += dt; W.main.at(Math.max(pl.s, 1), F); const lo = F.wl + 1.2, hi = F.wr - 1.2, voor = 6.2;
  if (pl.mode !== 'race' || pl.path !== 0 || pl.rail || (q.f !== 'los' && !vrij(B, pl.s, pl.s + 34))) { B.stoot = null; B.wacht = 1.2; return null; }
  if (q.f === 'zij') {
    q.d = r.d + clamp(clamp(pl.d, lo, hi) - r.d, -8 * dt, 8 * dt);
    if (Math.abs(lead - voor) < 1.8 && Math.abs(q.d - pl.d) < 1.4 && q.t > 0.3) { q.f = 'aan'; q.t = 0; q.mik = clamp(pl.d, lo, hi); B.ev.push('brul'); }
    else if (q.t > 5) { B.stoot = null; B.wacht = 0.8; }
    return { v: B.vp + clamp((voor - lead) * 1.8, -14, 12), d: q.d };
  }
  if (q.f === 'aan') {
    q.u = q.t / (1.1 - 0.1 * fase(B)); if (q.u < 0.44) q.mik = clamp(pl.d, lo, hi);
    q.d = r.d + clamp(q.mik - r.d, -9 * dt, 9 * dt); if (q.u >= 1) { q.f = 'los'; q.t = 0; B.ev.push('hap'); }
    return { v: B.vp + clamp((voor - lead) * 1.8, -8, 8), d: q.d, trek: 40 };
  }
  if (q.t < 0.14) return { v: B.vp - 18, d: q.d, trek: 120 };   // los: hij duikt naar achteren, en dan klapt zijn muil dicht
  if (Math.abs(pl.d - q.mik) < 1.7 && pl.h < 2.6 && !(pl.inv > 0)) {
    if (sterk(pl)) { raakBaas(R, 'ram'); return null; }
    B.stoot = null; B.wacht = 2.6; B.genade = 1.1; B.nodig = Math.max(B.nodig - 1, 1); B.pantserT = 0;
    if (pl.shield) { pl.shield = false; pl.ev.push('block'); } else { pl.wob = Math.max(pl.wob, 0.95); pl.v *= 0.6; pl.boost = 0; pl.boosting = false; B.geraakt++; B.ev.push('gehapt'); B.lach = 1.5; }
    return { v: B.vp + 6, d: r.d };
  }
  B.ev.push('mis'); fx(B, 'tand', { k: 'tand', s: pl.s + 2.5, d: q.mik, h: 0.4 }); raakBaas(R, 'mis'); return { v: B.vp * 0.8, d: r.d };
}

// De stormloop van de geit: hij komt naast je rijden, schraapt met zijn hoeven, en dan BENG opzij. Rem of boost en hij schiet voorbij, in de wand of van de berg.
function stapStoot(R, B, r, pl, dt, T, lead) {
  if (B.stoot.soort === 'hap') return stapHap(R, B, r, pl, dt, T, lead);
  const W = R.W, q = B.stoot; q.t += dt; W.main.at(Math.max(pl.s, 1), F); const open = [F.eL === 1, F.eR === 1], lo = F.wl + 1.0, hi = F.wr - 1.0;
  if (pl.mode !== 'race' || pl.path !== 0 || pl.rail || !vrij(B, pl.s, pl.s + 30)) { if (q.f !== 'los') { B.stoot = null; B.wacht = 1.2; return null; } }
  if (q.f === 'zij') {
    if (!q.kant) q.kant = open[1] && !open[0] ? -1 : open[0] && !open[1] ? 1 : pl.d > (F.wl + F.wr) / 2 ? -1 : 1;   // hij rijdt aan de bergkant: hij wil jou eraf, niet zichzelf
    const doel = clamp(pl.d + q.kant * 3.2, lo, hi); q.d = r.d + clamp(doel - r.d, -9 * dt, 9 * dt);
    if (Math.abs(lead) < 1.3 && Math.abs(q.d - doel) < 0.6 && q.t > (q.wacht || 0)) { q.f = 'aan'; q.t = 0; q.v = pl.v; B.ev.push('snuif'); B.houding = 'snuif'; }
    else if (q.t > 5) { B.stoot = null; B.wacht = 0.8; }
    return { v: B.vp + clamp(-lead * 1.8, -12, 14), d: q.d };
  }
  if (q.f === 'aan') {
    const duur = 0.95 - 0.12 * fase(B); if (q.t < duur * 0.55) q.d = r.d + clamp(clamp(pl.d + q.kant * 3.1, lo, hi) - r.d, -7 * dt, 7 * dt);
    if (q.t >= duur) { q.f = 'los'; q.t = 0; q.d = r.d; B.ev.push('stoot'); }
    return { v: q.v, d: q.d, trek: 60 };
  }
  // los: opzij, en hij kan niet meer stoppen
  const dir = -q.kant; q.d += dir * 18 * dt; const ds = r.s - pl.s, dd = q.d - pl.d;
  if (!q.raak && Math.abs(ds) < 2.0 && Math.abs(dd) < 1.35 && pl.h < 1.7) {
    q.raak = true;
    if (sterk(pl)) { raakBaas(R, 'ram'); return null; }
    if (pl.shield) { pl.shield = false; pl.ev.push('block'); }
    else if (!(pl.inv > 0)) { pl.vd = dir * T.pushPower * 1.15; pl.shove = T.pushTime; pl.v *= 0.92; pl.boost = 0; pl.wob = Math.max(pl.wob, 0.5); pl.ev.push('pushed'); B.geraakt++; B.nodig++; B.pantserT = 0; B.ev.push('gestoot'); B.lach = 1.4; }
    q.d = pl.d - dir * 1.5; B.nodig--; B.stoot = q.n > 1 ? { f: 'zij', t: 0, n: 1, kant: 0, wacht: 0.9 } : null; B.wacht = 2.4; return { v: B.vp, d: q.d };
  }
  if (q.d < lo || q.d > hi) {   // mis
    const af = dir < 0 ? open[0] : open[1]; B.ev.push('mis'); 
    if (af) { raakBaas(R, 'val'); if (!B.ko) { B.af = 1.6; B.afKant = dir; } } else { fx(B, 'wand', { k: 'wand', s: r.s, d: q.d, h: 1 }); raakBaas(R, 'mis'); }
    return { v: B.vp * 0.8, d: clamp(q.d, lo - 0.6, hi + 0.6) };
  }
  return { v: q.v, d: q.d, trek: 60 };
}

// De Alien draait aan de zwaartekracht: iedereen schuift naar één kant tot het voorbij is. Wie niet tegenstuurt, belandt tegen de rand bij de rotsen.
function stapKantel(R, B, pl, dt, T) {
  const q = B.kantel; q.t += dt; if (q.om && q.t > q.om && !q.gek) { q.gek = true; q.kant = -q.kant; B.ev.push('kantel'); }
  if (q.t >= q.duur || B.ko || pl.mode === 'crash') { B.kantel = null; return; }
  const k = Math.min(1, q.t / 0.35, (q.duur - q.t) / 0.35, q.om ? Math.abs(q.t - q.om) / 0.3 : 1); q.k = k;
  if (pl.mode === 'race' && pl.path === 0 && !pl.rail) pl.vd += q.kant * KANTEL.trek * T.steerResp * k * dt;
}

// Eén stap van het gevecht. rijd(o) = de gewone stap van een computer-slee (stuurautomaat met opties o)
export function baasStap(R, r, dt, T, rijd) {
  const B = R.baas, W = R.W, pl = R.player, q = B.q; B.ev.length = 0;
  B.lach = Math.max(0, B.lach - dt); B.boos = Math.max(0, B.boos - dt); B.genade = Math.max(0, B.genade - dt); B.bots = Math.max(0, B.bots - dt);
  if (B.splat && (B.splat.t -= dt) <= 0) B.splat = null;
  // een kikker: om de halve seconde een sprong, en trager (je hebt nu korte beentjes)
  if (pl.kikker > 0) { pl.kikker -= dt; pl.spdMul = 0.76; if (pl.mode === 'race' && !pl.air && !pl.rail && (pl.hopT = (pl.hopT || 0) - dt) <= 0) { pl.hopT = 0.16; W.paths[pl.path].at(pl.s, F); pl.air = true; pl.h = 0.05; pl.vh = 4.6; pl.wy = F.y + pl.h; pl.wvy = pl.vh - F.sl * pl.v; pl.airT = 9; B.ev.push('kwaak'); } if (pl.kikker <= 0 || pl.mode === 'crash') { pl.kikker = 0; pl.spdMul = 1; B.ev.push('ontkikker'); } }
  if (r.mode === 'grid' || r.mode === 'wait') { rijd({ ...r.ai }); B.pp = pl.prog; return; }
  B.t += dt; r.inv = 0.5; r.wob = 0; r.item = null; r.shield = false; if (B.kantel) stapKantel(R, B, pl, dt, T);
  const vEcht = (pl.prog - B.pp) / dt; B.pp = pl.prog; B.vp += (clamp(vEcht > 70 || vEcht < 0 ? pl.v : vEcht, 0, 62) - B.vp) * (1 - Math.exp(-9 * dt));
  // ---- K.O.: hij is weg. Zijn lege slee schuift nog wat door en jij raapt munten
  if (B.ko) {
    B.koT += dt; r.v = Math.max(0, r.v - 7 * dt); r.vd = 0; W.main.at(r.s, F); r.d += ((r.d >= 0 ? F.wr : F.wl) * 0.82 - r.d) * Math.min(1, dt * 0.9); r.s += r.v * dt; r.h = 0; r.air = false; r.ev.length = 0; r.prog = Math.min(r.s, pl.prog - 0.1);
    if (pl.path === 0) for (const m of B.munten) if (!m.weg && Math.abs(m.s - pl.s) < 1.7 + pl.v * dt && Math.abs(m.d - pl.d) < 2.1 && pl.h < 3.4) { m.weg = B.t; B.muntN++; B.ev.push('munt'); fx(B, 'munt', { k: 'munt', s: m.s, d: m.d, h: 1 }); }
    for (let i = B.spul.length - 1; i >= 0; i--) { fx(B, 'stuk', B.spul[i]); } B.spul.length = 0; return;
  }
  const lead = r.prog - pl.prog, f = fase(B), z = q.zwaar;
  // ---- sturen: hij slingert wat, en als hij uithaalt schuift hij naar jouw kant
  const mik = B.truc && !B.stoot ? clamp(pl.d * 0.75, -4.5, 4.5) : 0; B.bias += ((B.truc ? mik : Math.sin(B.t * 0.85) * 2.6) - B.bias) * Math.min(1, dt * 2.2);
  if (B.af > 0) {   // van de berg gevallen: hij tuimelt, is even weg, en komt woest terug van achter je
    B.af -= dt; r.v = Math.max(8, B.vp * 0.7); r.d += B.afKant * 5 * dt; r.h -= (1.7 - B.af) * 20 * dt; r.air = true; r.s += r.v * dt; r.prog = r.s; r.ev.length = 0; B.dom = 0.1;
    if (B.af <= 0) { r.s = r.prog = Math.max(pl.prog - 15, 5); W.main.at(r.s, F); r.d = clamp(-pl.d, F.wl + 1.5, F.wr - 1.5); r.h = 0; r.air = false; r.vh = 0; r.v = B.vp; B.dom = 0; B.turbo = true; B.boos = 1.6; B.ev.push('boos'); }
    stapSpul(R, B, dt, T); return;
  }
  const v0 = r.v, d0 = r.d; rijd({ ...r.ai, shortcut: false, nerve: 9, line: 0.2, bias: B.bias });
  if (r.finished) { stapSpul(R, B, dt, T); return; }
  if (B.onk > 0) B.onk -= dt; B.pantserT += dt; B.duikCd = Math.max(0, B.duikCd - dt); B.duik = Math.max(0, B.duik - dt);
  // ---- hoe snel? Hij wil een vaste afstand voor je blijven, maar hij kan niet harder dan zijn slee: met een boost haal je hem in
  W.main.at(r.s, F); let inVal = false; for (const v of W.vallen) if (r.s > v.s0 && r.s < v.s1 + 20) inVal = true;
  const vn = (inVal ? T.valV : [W.vBlauw || T.vBlue, T.vRed, T.vBlack][F.col]) / 3.6 * (1 - B.mild), eind = pl.prog > W.sFinish * 0.86;
  const doel = pl.path === 1 ? 5 : 17 + (f === 1 ? 1.5 : f === 2 ? 3 : 0); let wil, trek = 16, dNu = null;
  if (B.dom > 0) {
    B.dom -= dt; wil = Math.max(7, B.vp - 11); r.tol = (r.tol || 0) + dt; if (B.dom <= 0) { r.tol = 0; B.turbo = true; B.boos = 1.6; B.ev.push('boos'); }
  } else if (B.stoot) { const u = stapStoot(R, B, r, pl, dt, T, lead); wil = u ? u.v : B.vp; if (u) { dNu = u.d; trek = u.trek || 22; } }
  else if (eind && !B.turbo) wil = Math.min(vn * (1.05 - 0.12 * (B.max - B.hart) / B.max + 0.03 * z), lead > 24 ? B.vp + 1 : 99);   // de eindsprint: elk hartje dat hij kwijt is, maakt hem trager
  else if (B.turbo) { wil = B.vp + 15; if (lead > doel - 2) { B.turbo = false; B.wacht = Math.max(B.wacht, 0.9); } }
  else {
    wil = clamp(B.vp + (doel - lead) * 0.9, B.vp - 12, B.vp + 13); if (pl.path === 0) wil = Math.min(wil, Math.max(vn * 1.06, lead < 2 ? 0 : 0));
    if (lead < 1 && pl.mode === 'race') { B.achter += dt; if (B.achter > 1.1) { B.achter = 0; B.turbo = true; B.boos = 1.2; B.ev.push('boos'); } } else B.achter = 0;
  }
  if (pl.mode === 'crash' && lead > 12) wil = Math.min(wil, 10);   // hij wacht je uitlachend op
  r.v = Math.max(5, v0 + clamp(wil - v0, -trek * dt, trek * 1.1 * dt));
  if (B.duik > 0) dNu = r.d + B.duikK * 8.5 * dt;
  if (B.turbo && Math.abs(lead) < 5 && !r.air) { const kant = r.d >= pl.d ? 1 : -1, dd = r.d - pl.d; if (Math.abs(dd) < 2.6) dNu = r.d + kant * 7 * dt; }   // hij haalt je in, met een boog
  if (dNu != null) { r.vd = clamp((dNu - d0) / dt, -18, 18); r.d = dNu; const af = B.stoot && B.stoot.f === 'los' ? 0.8 : -0.8; r.d = clamp(r.d, F.wl - af, F.wr + af); }
  // ---- een ram met een boost kost hem een hartje; zonder boost stuiter je tegen hem af
  if (pl.mode === 'race' && pl.path === 0 && !pl.rail && !(B.dom > 0) && !(B.stoot && B.stoot.f === 'los')) {
    const ds = r.s - pl.s, dd = r.d - pl.d;
    if (Math.abs(ds) < 2.7 && Math.abs(dd) < 1.9 && Math.abs(r.h - pl.h) < 1.8) {
      if (sterk(pl) && ds > -1.2 && !pantser(B)) raakBaas(R, 'ram');
      else if (B.bots <= 0) { B.bots = 0.8; pl.vd = (dd > 0 ? -1 : 1) * 6; pl.shove = 0.2; if (ds > 0) pl.v = Math.min(pl.v, Math.max(8, r.v - 1)); B.ev.push('bots'); }
    }
  }
  // ---- jouw sneeuwballen zoeken hem een beetje
  for (let j = R.balls.length - 1; j >= 0; j--) {
    const b = R.balls[j]; if (b.kind || b.path !== 0 || b.owner !== pl.id) continue; const ds = r.s - b.s; if (ds < -3 || ds > 46) continue;
    // hij rijdt achterstevoren en ziet je bal komen: is hij niet bezig, dan duikt hij soms weg. Een tweede bal vlak erna ontwijkt hij niet meer.
    if (ds > 3 && ds < 13 && !b.mis && Math.abs(r.d - b.d) < 2.4 && B.duikCd <= 0 && !B.truc && !B.stoot && !(B.dom > 0) && !B.turbo && !(B.lach > 0)) { b.mis = true; if (Math.random() < 0.4 + 0.5 * z) { B.duikCd = 1.9; B.duik = 0.5; B.duikK = r.d > b.d === (Math.abs(r.d) < 4.5) ? 1 : -1; if (Math.abs(r.d) >= 4.5) B.duikK = r.d > 0 ? -1 : 1; B.ev.push('duik'); } }
    if (!b.mis) b.d += clamp(r.d - b.d, -1, 1) * 3.4 * dt; if (Math.abs(ds) < 2.7 && Math.abs(r.d - b.d) < 1.9 && r.h < 3) { R.balls.splice(j, 1); if (raakBaas(R, 'bal')) pl.ev.push('raak'); if (B.ko) return; }
  }
  stapSpul(R, B, dt, T); if (B.ko) return;
  // ---- zijn volgende truc
  if (B.truc) {
    const u = TRUC[B.truc.id]; B.truc.t += dt;
    if (B.truc.t >= u.aan) {
      const C = { W, r, pl, vp: Math.max(12, B.vp), vs: Math.max(9, B.vp) * (0.67 - 0.03 * f - 0.05 * z + B.mild), duur: 1.42 - 0.07 * f - 0.14 * z + B.mild * 2 };
      B.truc = null; if (pl.mode === 'race' && pl.path === 0) { u.doe(B, C); if (!B.stoot) B.nodig--; if (!B.stoot) B.ev.push(B.kantel && B.kantel.t === 0 ? 'kantel' : u.houding === 'schiet' ? 'laser' : 'gooi'); } B.wacht = 4.0 - 0.45 * f - 0.7 * z + B.mild * 8;
    }
  } else if (!B.stoot && !(B.dom > 0) && !B.turbo && !eind && pl.mode === 'race' && pl.path === 0 && !pl.rail) {
    B.wacht -= dt;
    if (B.wacht <= 0 && lead > 9 && lead < 36 && pl.h < 2 && vrij(B, pl.s + 12, r.s + 46)) { const l = q.trucs[f], id = l[B.beurt++ % l.length]; B.truc = { id, t: 0 }; B.roep = TRUC[id].roep; B.houding = TRUC[id].houding; B.ev.push('truc', id); }
  }
}
