// Eén pad met sterren (23 dec 2026). Andy: "Duidelijke journey aangeven. Wat unlocked wanneer." en daarna zijn keuze "Eén pad met sterren".
// De regel van het hele spel: STERREN OPENEN, MUNTEN KOPEN. Een ster haal je in een gewone race (doelen.js). Bij een vast aantal sterren gaat er één ding open:
// een berg, of een manier van spelen. Makkelijk te onthouden: om de drie sterren iets nieuws, en elke zes sterren een nieuwe berg. De getallen zijn nagemeten met de
// kind-automaat (test/balans/pad.mjs): een kind van 9 krijgt eerst om de 3 à 4 races iets nieuws en later om de 8 à 12, een kind van 6 doet er een kwart langer over.
// Wie al speelde voor er een pad was, houdt alles wat toen open was (padoud.js).
//   sleerace.pad = { v: 1, oud: 1 (speelde al voor het pad), berg: { berg: 1 stond open | 2 met al haar pistes }, ster: 1 (de Sterrenbeker stond open),
//                    d1: de dag van je eerste race, zag: [wat je al als NIEUW zag], mis: { piste: zoveel races na elkaar zonder nieuwe ster } }
// Dit bestand kent geen pistes en geen bekers (beker.js gebruikt het), alleen de volgorde en de getallen.
// KISTEN (deel 3): waar tussen twee bergen geen manier van spelen opengaat, ligt een kist met munten, en na de laatste berg om de zes sterren nog een, tot je alles hebt.
// Wat erin zit, ligt vast en staat vooraf op de kaart: geen pakjes met toeval.
const kist = (n, munt) => ({ id: 'kist' + n, n, munt });
export const PAD = [
  { id: 'beker', n: 3, modus: true }, { id: 'boer', n: 6 }, { id: 'vrij', n: 9, modus: true }, { id: 'tover', n: 12 }, { id: 'feest', n: 15, modus: true }, { id: 'ijs', n: 18 }, { id: 'week', n: 21, modus: true },
  { id: 'woestijn', n: 24 }, kist(27, 100), { id: 'zwart', n: 30 }, kist(33, 100), { id: 'kermis', n: 36 }, kist(39, 100), { id: 'wereld', n: 42 }, kist(45, 100), { id: 'dino', n: 48 }, kist(51, 100), { id: 'ruimte', n: 54 },
  kist(57, 100), kist(60, 150), kist(63, 150), kist(66, 150), kist(69, 150), { id: 'ster', n: 72, modus: true },
];
export function kistenTot(top) { for (let n = PAD[PAD.length - 1].n + 6; n <= top; n += 6) PAD.push(kist(n, 200)); }   // beker.js: tot alle sterren die er te halen zijn (drie per piste), dus nieuwe pistes geven vanzelf meer kisten
export const isKist = (id) => /^kist\d+$/.test(id || '');
export const VOL = 200;   // munten voor een volle berg: alle sterren van al haar pistes
const KEY = 'sleerace.pad';
let tekst = null, nu = null;   // de laatst gelezen stand: elke keer opnieuw ontleden is zonde
const leeg = () => ({ v: 1, berg: {}, zag: [], mis: {} });
export const schoon = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? { ...leeg(), ...o, berg: { ...(o.berg || {}) }, zag: Array.isArray(o.zag) ? o.zag.slice() : [], mis: { ...(o.mis || {}) } } : null);
export function lees() {
  let s = null; try { s = localStorage.getItem(KEY); } catch (e) { /* geen opslag */ }
  if (s !== tekst || !nu) { let o = null; try { o = schoon(JSON.parse(s)); } catch (e) { /* kapot */ } tekst = s; nu = o || leeg(); }
  return nu;
}
export const bestaat = () => { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } };
export function zet(o) { nu = o; tekst = JSON.stringify(o); try { localStorage.setItem(KEY, tekst); } catch (e) { /* geen opslag */ } return o; }

export const nodig = (id) => (PAD.find((q) => q.id === id) || { n: 0 }).n;   // zoveel sterren; wat niet op het pad staat (RACE, SAMEN, de Sneeuwberg), is er altijd
export const oudBerg = (id) => lees().berg[id] | 0;
// is dit stuk van het pad open? id = een berg, een manier van spelen (beker, vrij, feest, week) of 'ster' (de geheime Sterrenbeker)
export function padOpen(id, sterren) {
  const o = lees(), q = PAD.find((x) => x.id === id); if (!q || sterren >= q.n) return true;
  return q.id === 'ster' ? !!o.ster : q.modus ? !!o.oud : !!o.berg[id];
}
// wat er nu op je wacht: de eerste stap die nog dicht is, met hoeveel sterren je nog mist, en hoe ver je bent sinds de vorige stap (0 tot 1)
export function volgende(sterren) {
  const k = PAD.findIndex((q) => !padOpen(q.id, sterren)); if (k < 0) return null; const van = Math.max(0, ...PAD.filter((q) => q.n <= sterren).map((q) => q.n));
  return { ...PAD[k], nog: PAD[k].n - sterren, deel: Math.max(0, Math.min(1, (sterren - van) / Math.max(1, PAD[k].n - van))) };
}

// ---- NIEUW: alles wat opengaat, zie je één keer groot
export const gezien = (id) => lees().zag.includes(id);
export function zag(...ids) { const o = lees(), n = ids.filter((id) => !o.zag.includes(id)); if (n.length) zet({ ...o, zag: [...o.zag, ...n] }); }
export const nieuw = (sterren) => PAD.filter((q) => !gezien(q.id) && padOpen(q.id, sterren)).map((q) => q.id);

// volgt iemand het gewone pad nadat hij al veel gereden had (padkeuze.js)? Dan telt een oude beste tijd niet meer als 'gereden'
export const volgtPad = () => { const k = lees().keuze; return Array.isArray(k) && k[1] === 'volg'; };
// ---- VANDAAG gaat open op je tweede dag: het rad, de piste van de dag en drie opdrachten
export function eersteDag(d) { const o = lees(); if (!o.oud && !o.d1) zet({ ...o, d1: d }); }
export const vandaagOpen = (d) => { const o = lees(); return !!o.oud || (o.d1 > 0 && d > o.d1); };
export const vandaagMorgen = (d) => { const o = lees(); return !o.oud && o.d1 > 0 && d <= o.d1; };   // je reed vandaag je eerste race: morgen gaat het open

// ---- hoe streng het veld is. De eerste sterren gaan vlot, en wie op een piste blijft hangen, krijgt stilletjes hulp: na elke race zonder nieuwe ster rijdt het veld wat trager
export const HULP = { start: [[6, 0.96], [16, 0.975], [30, 0.99]], stap: 0.01, max: 4, bodem: 0.94 };
export const mild = (piste, sterren) => Math.max(HULP.bodem, (HULP.start.find(([n]) => sterren < n) || [0, 1])[1] - HULP.stap * Math.min(HULP.max, lees().mis[piste] | 0));
export function misTel(piste, gelukt) { const o = lees(), was = o.mis[piste] | 0, n = gelukt ? 0 : Math.min(9, was + 1); if (n === was) return; const mis = { ...o.mis, [piste]: n }; if (!n) delete mis[piste]; zet({ ...o, mis }); }

// twee kopieën van dezelfde speler (voegsamen.js): wat ergens open is, blijft open
export function padSamen(a, b) {
  if (!a || !b) return a || b || null; const x = schoon(a), y = schoon(b), berg = { ...x.berg }, mis = {}; for (const k in y.berg) berg[k] = Math.max(berg[k] | 0, y.berg[k] | 0);
  for (const k in x.mis) if (k in y.mis) mis[k] = Math.min(x.mis[k], y.mis[k]);
  const d1 = [x.d1, y.d1].filter((d) => d > 0), o = { v: 1, berg, zag: [...new Set([...x.zag, ...y.zag])], mis }; if (x.oud || y.oud) o.oud = 1; if (x.ster || y.ster) o.ster = 1; if (d1.length) o.d1 = Math.min(...d1);
  // koos je om het gewone pad te volgen of alles open te zetten (padkeuze.js), dan telt de laatste keuze
  const k = [x.keuze, y.keuze].filter((q) => Array.isArray(q) && q[0] > 0).sort((p, q) => q[0] - p[0])[0]; if (k) { o.keuze = k; if (k[1] === 'volg') { o.berg = {}; delete o.oud; delete o.ster; } } return o;
}
