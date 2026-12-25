// Het samen-doel (stap 6, 23 dec 2026; het plan: "Met je familie en vrienden honderd koeien scheren of vijftig K.O.'s maken, en iedereen krijgt de kist").
// Elke week liggen er op elke gewone piste vijf dingen (rond kerst cadeaus, in de week van De Verdwenen Koe melk, ...), en wie je van de berg duwt, laat er ook één
// vallen. Alles wat je die week oppakt, telt in de kist van elke ploeg waar je bij zit. Een ploeg is een kamer uit je lijst (naam + code, favs() in main.js).
// Bij 30, 100 en 220 gaat de kist open: iedereen die meehielp, krijgt de munten. Alleen gaat niet: er moeten er minstens twee geholpen hebben.
//
// Bewaren zonder nieuwe server: de ranking (sbord.js in sleddor-dev) houdt per bord één rij per toestel bij, en vervangt ze alleen door een kortere tijd. Een kist is dus
// zo'n bord ('s' + week + een vingerafdruk van de code), en je stand staat in de tijd: hoe meer je opraapt, hoe korter. Alleen bordId, rit en telVan kennen dat trucje;
// komt er ooit een eigen plek op de server, dan verandert enkel dit stukje.
import { legMunten } from './goud.js';
import { week } from './expeditie.js';
import { dagVan, dagNr } from './virtueel.js';
import { leerKennen } from './bijnaam.js';
import { zicht } from './melden.js';

export const KIST = [{ n: 30, munt: 75 }, { n: 100, munt: 150 }, { n: 220, munt: 300 }], SLEE = 'schat';   // de derde kist geeft de eerste keer ook een slee die je alleen samen kan winnen
export const PER = 5, KO_MAX = 5, MAX_PLOEG = 4, VANAF_RACE = 3;   // dingen per race, zoveel duwen tellen er per race, zoveel kisten tegelijk, en de eerste races blijven leeg (de coach leert je dan rijden)
const DING = { kst: 'cadeau', koe: 'melk', pir: 'juweel', ei: 'banaan' };

// ---- de week: ze loopt gelijk met de expeditie (rond kerst negen dagen, daarna van maandag tot zondag). id = de eerste dag, jjmmdd
const DAG = 864e5, kort = (nr) => { const d = new Date(nr * DAG); return String((d.getUTCFullYear() % 100) * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate()).padStart(6, '0'); };
export function weekVan(d = new Date()) {
  const n = dagVan(d), nr = dagNr(n), md = n % 10000, { exp } = week(d);
  const kerst = md >= 1219 && md <= 1227, van = kerst ? nr - (md - 1219) : nr - (((nr + 3) % 7) + 7) % 7, tot = kerst ? van + 8 : van + 6;   // dag 0 (1 jan 1970) was een donderdag
  return { id: kort(van), exp, ding: DING[exp], over: tot - nr };   // over = zoveel dagen komen er nog na vandaag
}
export const vorigeWeek = (d = new Date()) => { const w = weekVan(d), n = dagNr(dagVan(d)); for (let k = 1; k < 12; k++) { const q = weekVan(new Date(d.getTime() - k * DAG)); if (q.id !== w.id) return q; } return { id: kort(n - 7), exp: '', ding: '', over: 0 }; };

// ---- wat er op de baan ligt: elke dag op een andere plek, voor iedereen dezelfde. Eén in de binnenweg, de rest verdeeld over de piste
const hash = (s) => { let a = 0x811c9dc5, b = 0x9e3779b9; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c ^ (a >>> 13), 0x5bd1e995); } return [(a ^ (b >>> 15)) >>> 0, (b ^ (a >>> 11)) >>> 0]; };
export const kanSamen = (W) => !W.goud && !W.exp && !W.laatst && !W.baas && !W.arena && !W.free && !W.massa;
export function legSamen(W, d = new Date()) {
  const l = legMunten(W, { n: W.slierten ? 30 : 16, kort: 2, boog: 1, pads: 4, pad: 1, rij: 1, opzij: 0.8 }).filter((m) => !(W.slierten || []).some((q) => q.path === m.path && Math.abs(q.s - m.s) < 7 && Math.abs(q.d - m.d) < 2.4)), [a, b] = hash(W.id + dagVan(d)), zijweg = l.filter((m) => m.path), baan = l.filter((m) => !m.path), uit = zijweg.length ? [zijweg[a % zijweg.length]] : [];
  for (let i = 0, n = Math.min(PER - uit.length, baan.length); i < n; i++) { const v = Math.floor(i * baan.length / n), t = Math.floor((i + 1) * baan.length / n); uit.push(baan[v + ((i % 2 ? a : b) >>> (i * 3)) % Math.max(1, t - v)]); }
  W.munten = uit.sort((x, y) => x.path - y.path || x.s - y.s).map((m, i) => ({ ...m, nr: i })); W.samen = weekVan(d).ding; return W;
}

// ---- jouw stand per week, en welke kisten je al opende (gaan mee met je account: voegsamen.js)
const TEL = 'sleerace.samen', OPEN = 'sleerace.kisten', BORDEN = 'sleerace.kistst';
const lees = (k) => { try { const o = JSON.parse(localStorage.getItem(k)); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }, zet = (k, o) => { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) { /* geen opslag */ } };
export const mijn = (w = weekVan().id) => Math.min(3900, lees(TEL)[w] | 0);
export function erbij(n, w = weekVan().id) { const o = lees(TEL), nu = Math.min(3900, (o[w] | 0) + n), uit = { [w]: nu }; const vorig = Object.keys(o).filter((k) => k !== w).sort().pop(); if (vorig) uit[vorig] = o[vorig]; zet(TEL, uit); return nu; }   // de vorige week blijft staan: een kist die toen vol raakte, mag je nog openen
const minstens = (n, w) => { const o = lees(TEL); if ((o[w] | 0) < n) { o[w] = n; zet(TEL, o); } };

// ---- het bord van een ploeg
export const bordId = (code, w = weekVan().id) => 's' + w + hash('kist:' + code).map((x) => x.toString(36)).join('').slice(0, 14);
const TOP = 14000, METER = 210, SLEUTEL = 'samen.' + METER;
export const telVan = (ms) => Math.max(0, TOP - Math.round(ms));
export function rit(tel) {   // een 'rit' van 210 meter die precies zo lang duurt als je stand zegt
  const t = (TOP - Math.min(3900, Math.max(0, tel | 0))) / 1000, n = Math.round(t * 10) + 1, stap = Math.ceil(METER * 100 / n), nul = Array(n).fill(0);
  return { t, g: { k: SLEUTEL, n, t, S: Array(n).fill(stap), D: nul, H: [], F: [] } };
}
export const bordVraag = '?k=' + SLEUTEL;
export function bewaar(id, rijen) { const ik = localStorage.getItem('sleerace.dev'); for (const r of rijen) if (r && typeof r.naam === 'string' && r.dev !== ik) zicht(r.naam.slice(0, 16), 'ploeg'); leerKennen(rijen.map((r) => [r.dev, String(r.naam).slice(0, 16)])); const o = lees(BORDEN), w = id.slice(1, 7), uit = {}; for (const k of Object.keys(o)) if (k.slice(1, 7) >= w || Object.keys(o).length < 8) uit[k] = o[k]; uit[id] = rijen.filter((r) => r && typeof r.naam === 'string').map((r) => [r.dev, r.naam.slice(0, 16), telVan(r.ms)]); zet(BORDEN, uit); }

// Hoe staat de kist van deze ploeg? leden = [{ dev, naam, n, ik }], de grootste eerst; vol = zoveel kisten zijn er bereikt; op = zoveel heb jij er al geopend; klaar = er is er nu een te openen
export function stand(code, dev, naam, w = weekVan().id) {
  const id = bordId(code, w), rijen = lees(BORDEN)[id] || [], ik = rijen.find((r) => r[0] === dev); if (ik) minstens(ik[2], w);
  const n = mijn(w), leden = rijen.filter((r) => r[0] !== dev).map(([d, nm, k]) => ({ dev: d, naam: zicht(nm), n: k, ik: false })); leden.push({ dev, naam, n, ik: true }); leden.sort((a, b) => b.n - a.n || (a.ik ? -1 : 1));
  const tot = leden.reduce((s, x) => s + x.n, 0), met = leden.filter((x) => x.n > 0).length, vol = KIST.filter((k) => tot >= k.n).length, op = lees(OPEN)[id] | 0;
  return { id, w, rij: rijen, leden, tot, vol, op, met, klaar: vol > op && n > 0 && met > 1, wacht: vol > op && met < 2, volgende: KIST[Math.min(KIST.length - 1, Math.max(vol, op))] };
}
// hoe vol is de balk (0 tot 1)? Elke kist krijgt een derde van de balk
export function deel(tot) { let van = 0; for (let i = 0; i < KIST.length; i++) { if (tot < KIST[i].n) return (i + (tot - van) / (KIST[i].n - van)) / KIST.length; van = KIST[i].n; } return 1; }
// alles openen wat klaarstaat. Geeft terug welke kist (1 tot 3) en hoeveel munten; null = er is niets te openen
export function openKist(code, dev, naam, w) {
  const s = stand(code, dev, naam, w); if (!s.klaar) return null; const o = lees(OPEN); o[s.id] = s.vol;
  for (const k of Object.keys(o).sort().slice(0, -12)) delete o[k]; zet(OPEN, o);
  return { ...s, kist: s.vol, munt: KIST.slice(s.op, s.vol).reduce((a, k) => a + k.munt, 0), slee: s.vol === KIST.length };
}
