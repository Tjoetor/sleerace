// Virtuele pistes (22 dec): een gewone piste met iets eraan veranderd. Ze staan nergens in een lijst; TRACKS (track.js) maakt ze zodra iemand naar het id vraagt.
// Zo werkt alles vanzelf: je spook, de ranking, een link om een vriend uit te dagen (?p=d261222schuurmini) en de Worker (die neemt elk id van letters en cijfers).
//   d<jjmmdd><piste><regel>   de piste van de dag (d261222schuurmini): voor iedereen dezelfde piste met dezelfde gekke regel. Piste en regel staan in het id,
//                             (d261226mk1g000nieuw = een gemaakte piste: zie pistemaker.js)
//                             zo blijft een oude uitdaging kloppen als er later pistes of regels bij komen. Hoogstens 24 tekens (de Worker).
//   goud<piste>              de gouden versie van een piste (goud.js): in spiegelbeeld, in goudgeel licht, met munten op de baan
//   laatst<piste>            Laatste Slee (laatst.js): acht sleeën, en om de paar tellen grijpt een klauw de laatste. Eén piste per berg
//   x<expeditie><nummer>     een rit van een expeditie (expeditie.js): een piste met een opdracht erop, en jij rijdt alleen
import { t } from './i18n.js';
import { PISTES } from './beker.js';
import { isGoud, gewoon } from './goud.js';
import { isLaatst, laatstBerg } from './laatst.js';
import { isExp, expVan, ritVan, nrVan, wieVan } from './expeditie.js';
import { leesId, maakPiste } from './pistemaker.js';
import { gemaakt } from './pistemaker-dagen.js';

// De gekke regels. mul = waarden uit tune.js maal zoveel (voor iedereen in het veld); w = velden op de piste zelf; baan(course) = de baan aanpassen; niet = past niet op deze pistes
const vrij = (g) => g.len >= 50 && !['zee', 'vlot', 'jump', 'gap', 'val', 'goot', 'zone', 'rail', 'brug', 'bridge', 'lift', 'grot', 'cave', 'dorp', 'trap', 'cliff', 'dier', 'mark', 'ring', 'air', 'mogul', 'moguls', 'tunnel', 'span', 'ruk', 'band', 'rug', 'poort', 'heg', 'loper', 'schiet', 'hoepel', 'lichtbaan', 'boem', 'slalom', 'wens', 'welp', 'thuis', 'dans', 'rotjes', 'tol'].some((k) => g[k]) && (g.hw || 6) >= 5 && !(g.slope > 0.6);
const erbij = (maak) => (course) => { let s = 0, n = 0; return course.map((g) => { const van = s; s += g.len; if (van < 180 || !vrij(g)) return g; return maak(g, n++) || g; }); };
export const REGELS = [
  { id: 'koe', naam: 'KOEIENDAG!', zin: 'overal koeien op de piste', baan: erbij((g, n) => ({ ...g, dier: [['koe', Math.round(g.len * 0.6), { phase: (n * 0.37) % 1, d0: ((n % 3) - 1) * 2.5 }]] })), niet: ['alm', 'stier', 'spook'] },
  { id: 'maan', naam: 'LICHT ALS EEN VEER!', zin: 'halve zwaartekracht', w: { grav: 0.5, hoog: 1.8 }, niet: ['maan', 'wolken', 'schans', 'mars', 'regenb', 'wormgat', 'paard', 'bazaar', 'circus', 'uitbar', 'neon', 'slalom', 'draak', 'lamp', 'groeve', 'popcorn', 'china', 'spin', 'komeet'] },
  { id: 'turbo', naam: 'TURBODAG!', zin: 'iedereen rijdt veel sneller', mul: { vBlue: 1.3, vRed: 1.22, vBlack: 1.15, accel: 1.4, accelMax: 1.3, steerSpeed: 1.12 } },
  { id: 'stier', naam: 'DE STIER IS LOS!', zin: 'hij zit de hele weg achter je aan', w: { jager: 'stier', jagerMaat: 1.7, overal: true }, niet: ['stier', 'lawine', 'speel', 'mijn', 'regen', 'piramide', 'trex', 'kaas', 'breker', 'zandworm', 'stuwdam', 'safari', 'botten', 'vuurwerk', 'bijen', 'kasteel', 'trein', 'nessie', 'moeras', 'fabriek', 'fort', 'paard', 'ijspal', 'bazaar', 'onweer', 'circus', 'parijs', 'uitbar', 'neon', 'slalom', 'molen', 'draak', 'ijsbeer', 'lamp', 'groeve', 'popcorn', 'china', 'spin', 'komeet'] },
  { id: 'spiegel', naam: 'SPIEGELPISTE!', zin: 'links is rechts en rechts is links', w: { spiegel: true } },
  { id: 'reus', naam: 'REUZENDAG!', zin: 'iedereen is reusachtig', w: { schaal: 1.7 }, mul: { pushPower: 1.4 }, niet: ['lamp', 'groeve', 'spin'] },
  { id: 'platen', naam: 'PLATENDAG!', zin: 'dubbel zoveel boostplaten', baan: erbij((g) => (g.pads ? null : { ...g, pads: [[Math.round(g.len * 0.35), -3], [Math.round(g.len * 0.75), 3]] })), mul: { padBoost: 1.5 } },
  { id: 'nacht', naam: 'LICHT UIT!', zin: 'alleen je koplamp brandt', w: { night: true, licht: 'nacht' }, niet: ['nacht', 'noord', 'kerst', 'spook', 'stier', 'maan', 'blazer', 'stad', 'mijn', 'saturn', 'station', 'regen', 'ontvoer', 'gat', 'regenb', 'flipper', 'botten', 'wormgat', 'vuurwerk', 'fabriek', 'onweer', 'neon', 'slalom', 'spin', 'komeet'] },
  { id: 'bal', naam: 'BALLENDAG!', zin: 'in elk blok zitten ballen om te gooien', w: { alleen: ['bal3', 'bal3', 'bal'] } },
  { id: 'mini', naam: 'KLEINTJESDAG!', zin: 'iedereen is piepklein', w: { schaal: 0.55 } },
  { id: 'ram', naam: 'RAMDAG!', zin: 'duwen doet dubbel zo hard', mul: { pushPower: 1.8, pushTime: 1.4 } },
  { id: 'glad', naam: 'SPEKGLAD!', zin: 'de hele berg is van ijs', mul: { steerResp: 0.5, drift: 1.12, slideCharge: 1.5 }, niet: ['noord', 'duwgraat', 'muur', 'bob', 'schots', 'viking', 'wolken', 'gat', 'regenb', 'ijspal', 'ijsbeer', 'slalom'] },
  { id: 'ster', naam: 'KOMETENDAG!', zin: 'in elk blok zit een komeet of een turbo', w: { alleen: ['ster', 'thermos'] } },
];
// op een gemaakte piste (pistemaker.js) hoeft er geen gekke regel bij: ze is zelf het nieuws
const NIEUW = { id: 'nieuw', naam: 'SPLINTERNIEUW!', zin: 'deze piste bestaat enkel vandaag' };
export const regel = (id) => (id === 'nieuw' ? NIEUW : REGELS.find((r) => r.id === id) || null);

// ---- welke dag is het? (de klok van het toestel) en welke piste hoort daarbij
export const dagVan = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
export const dagNr = (jjjjmmdd) => Math.round(Date.UTC(Math.floor(jjjjmmdd / 10000), Math.floor(jjjjmmdd / 100) % 100 - 1, jjjjmmdd % 100) / 864e5);
const husselen = (s) => { let h = 7; for (const c of s) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return (h ^ h >>> 13) >>> 0; };
// Pistes die er later bij kwamen doen pas mee vanaf de dag erna: zo heeft iedereen op één dag dezelfde piste, ook met een oudere versie van het spel
const VANAF = Object.fromEntries(['school', 'blazer', 'speel', 'wolken', 'pinguin', 'schots', 'mammoet', 'schans', 'kabel', 'mijn', 'stad', 'viking', 'himal', 'trex', 'apen', 'liaan', 'langnek', 'piranha', 'meteoor', 'mars', 'saturn', 'station', 'regen', 'ontvoer', 'gat',
  'spelen', 'kaas', 'regenb', 'breker', 'zandworm', 'stuwdam', 'flipper', 'safari', 'botten', 'wormgat'].map((p) => [p, 20261224]).concat([['vuurwerk', 20261225]], ['husky', 'bijen', 'kasteel', 'trein'].map((p) => [p, 20261227]), ['walvis', 'arend', 'nessie', 'moeras', 'fabriek'].map((p) => [p, 20261228]), ['fort', 'paard', 'keuken', 'ijspal', 'bazaar'].map((p) => [p, 20261229]), ['onweer', 'circus', 'parijs', 'uitbar', 'neon'].map((p) => [p, 20261230]), ['slalom', 'molen', 'draak', 'ijsbeer', 'lamp'].map((p) => [p, 20270102]), ['groeve', 'popcorn', 'china', 'spin', 'komeet'].map((p) => [p, 20270105])));
// op een feestdag ligt vast welke piste het is (maand en dag)
const FEESTDAG = { 1224: 'kerst', 1225: 'kerst', 1231: 'vuurwerk', 101: 'vuurwerk' };
// Vanaf 26 dec 2026 is de piste van de dag een gemaakte piste: het landschap van de ene, de achtervolger van de andere (pistemaker.js; welke dag wat krijgt, staat in pistemaker-dagen.js)
export function dagKeuze(jjjjmmdd) {
  const mk = FEESTDAG[jjjjmmdd % 10000] ? null : gemaakt(jjjjmmdd), m = mk && leesId(mk); if (m && regel(m.regel)) return { p: m.h[0], gast: m.g[0], r: regel(m.regel), id: 'd' + String(jjjjmmdd).slice(2) + mk };
  const n = dagNr(jjjjmmdd), l = PISTES.filter((p) => !(VANAF[p] > jjjjmmdd)).sort((a, b) => husselen(a) - husselen(b)), p = FEESTDAG[jjjjmmdd % 10000] || l[n % l.length];
  let k = n % REGELS.length; while ((REGELS[k].niet || []).includes(p)) k = (k + 1) % REGELS.length;
  return { p, r: REGELS[k], id: 'd' + String(jjjjmmdd).slice(2) + p + REGELS[k].id };
}
export const dagId = (d) => dagKeuze(dagVan(d)).id;
export const isDag = (id) => /^d\d{6}[a-z]/.test(id);

function metRegel(B, r, x) { return { ...B, ...(r.w || {}), ...x, regel: r, course: r.baan ? r.baan(B.course) : B.course }; }
// id -> een piste, of null. basis = de gewone pistes
export function virtueel(id, basis) {
  if (isDag(id) && leesId(id.slice(7))) { const q = leesId(id.slice(7)), r = regel(q.regel), B = r && maakPiste(q, basis); return B ? metRegel(B, r, { virtueel: 'dag' }) : null; }
  if (isDag(id)) { const x = id.slice(7), r = REGELS.find((q) => x.endsWith(q.id) && Object.hasOwn(basis, x.slice(0, -q.id.length))), p = r && x.slice(0, -r.id.length); return p ? metRegel(basis[p], r, { beeld: p, virtueel: 'dag' }) : null; }
  if (isGoud(id) && PISTES.includes(gewoon(id))) { const p = gewoon(id), B = basis[p]; return B ? { ...B, name: B.name + ' (' + t('goud') + ')', kortNaam: B.name, goud: true, spiegel: true, night: false, licht: 'goud', railKl: [0xffc21a, 0xb87600, 0.7, 0xfff0b0], beeld: p, decor: B.decor || p, virtueel: 'goud' } : null; }
  if (isLaatst(id) && laatstBerg(id)) { const p = id.slice(6), B = basis[p]; return B ? { ...B, name: t('Laatste Slee'), hook: t('De klauw grijpt telkens wie als laatste rijdt'), laatst: true, beeld: p, decor: B.decor || p, virtueel: 'laatst' } : null; }
  if (isExp(id)) { const q = ritVan(id), B = basis[q.p]; return B ? { ...B, name: t(q.naam), kortNaam: B.name, hook: '', exp: { ...q, id, exp: expVan(id).id, nr: nrVan(id), ...wieVan(id) }, jager: q.jager || B.jager, overal: q.overal || B.overal, alleen: ['thermos', 'thermos', 'ster'], beeld: q.p, decor: B.decor || q.p, virtueel: 'exp' } : null; }
  return null;
}
