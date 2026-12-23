// De tijden van elke piste (23 dec 2026), gemeten met tools3d/tijden.mjs: brons, zilver, goud, en de tijd die de baas van die berg er reed. Op het scherm tellen er twee:
//   de gouden tijd   = de derde ster van de piste (doelen.js)
//   de tijd van de baas = een kroon. Zijn rit rijdt mee als spookslee (assets/tijd/<piste>.json). Een gouden piste heeft dezelfde tijden, in spiegelbeeld.
// Bewaard: sleerace.medailles = { piste: 1 tot 4 }, de hoogste trede die je er haalde (3 = onder de gouden tijd, 4 = sneller dan de baas).
import { TIJDEN } from './tijden.js';
import { isGoud, gewoon } from './goud.js';
export const KROON = 75;   // munten, één keer per piste
const KEY = 'sleerace.medailles', echt = (id) => (isGoud(id) ? gewoon(id) : id), tiende = (t) => Math.round(t * 10);
export const LADDERS = Object.keys(TIJDEN);   // de pistes met een ladder
export const tijden = (id) => TIJDEN[echt(id)] || null;
export const goudTijd = (id) => { const l = tijden(id); return l ? l[2] : 0; };
export const baasTijd = (id) => { const l = tijden(id); return l ? l[3] : 0; };
// hoe hoog sta je met deze tijd? 0 = nog niets, 3 = onder de gouden tijd, 4 = even snel als de baas of sneller. Je vergelijkt wat je op het scherm ziet: tienden
export const trede = (id, t) => { const l = tijden(id); return l && t > 0 ? l.filter((x) => tiende(t) <= tiende(x)).length : 0; };
// hoeveel ontbreekt er nog aan deze trede (3 of 4)? in seconden, minstens een tiende; 0 = gehaald
export const nogTot = (id, m, t) => { const l = tijden(id), d = l && t > 0 ? tiende(t) - tiende(l[m - 1]) : 0; return d > 0 ? d / 10 : 0; };
let tekst = null, nu = {};
export function medailles() {
  let s = null; try { s = localStorage.getItem(KEY); } catch (e) { /* geen opslag */ }
  if (s !== tekst) { tekst = s; try { const o = JSON.parse(s); nu = o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { nu = {}; } }
  return nu;
}
// na een eigen rit: hoe hoog stond je, en hoe hoog sta je nu? -> { was, nu, munt } (munten alleen voor een nieuwe kroon)
export function klim(id, t) {
  const o = { ...medailles() }, was = o[id] | 0, k = Math.max(was, trede(id, t)); if (k > was) { o[id] = k; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* geen opslag */ } }
  return { was, nu: k, munt: k === 4 && was < 4 ? KROON : 0 };
}
// de rit van de baas, om tegen te rijden: { t, g } (in spiegelbeeld op een gouden piste)
export async function baasRit(basis, id) {
  const r = await fetch(`${basis}tijd/${echt(id)}.json`); if (!r.ok) throw new Error(String(r.status)); const { g } = await r.json();
  return { t: g.t, g: isGoud(id) ? { ...g, D: g.D.map((x) => -x), C: (g.C || []).map(([a, b, c, d]) => [a, b, -c, d]) } : g };
}
