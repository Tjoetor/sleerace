// De tijdladder (23 dec 2026): op elke piste brons, zilver, goud, en bovenaan de tijd die de baas van die berg er reed. De tijden zijn gemeten (tools3d/tijden.mjs);
// de rit van de baas rijdt mee als spookslee (assets/tijd/<piste>.json). Een gouden piste heeft dezelfde ladder, in spiegelbeeld.
import { TIJDEN } from './tijden.js';
import { isGoud, gewoon } from './goud.js';
export const TREDE = ['BRONS', 'ZILVER', 'GOUD'], MUNT = [5, 15, 30, 75];   // munten voor elke trede, één keer per piste
const KEY = 'sleerace.medailles', echt = (id) => (isGoud(id) ? gewoon(id) : id), tiende = (t) => Math.round(t * 10);
export const tijden = (id) => TIJDEN[echt(id)] || null;
export const baasTijd = (id) => { const l = tijden(id); return l ? l[3] : 0; };
// hoe hoog sta je met deze tijd? 0 = nog niets, 1 brons, 2 zilver, 3 goud, 4 even snel als de baas of sneller. Je vergelijkt wat je op het scherm ziet: tienden
export const trede = (id, t) => { const l = tijden(id); return l && t > 0 ? l.filter((x) => tiende(t) <= tiende(x)).length : 0; };
// de volgende trede: { m: 1 tot 4, t: haar tijd, d: zoveel seconden te traag } of null als je alles hebt
export function volgende(id, t) { const l = tijden(id), k = trede(id, t); return l && k < 4 ? { m: k + 1, t: l[k], d: Math.max(0.1, (tiende(t) - tiende(l[k])) / 10) } : null; }
// hoe ver op de balk (0 tot 1): elke trede een kwart
export function plek(id, t) {
  const l = tijden(id); if (!l || !(t > 0)) return 0; const [b, z, g, a] = l, van = [b + (b - z) * 1.5, b, z, g, a];
  if (t >= van[0]) return 0.02; for (let i = 0; i < 4; i++) if (t > van[i + 1]) return Math.max(0.02, (i + (van[i] - t) / (van[i] - van[i + 1])) / 4); return 1;
}
const lees = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } };
export const medailles = lees;
// na een eigen rit: welke treden zijn er voor het eerst gehaald? -> { was, nu, munt }
export function klim(id, t) {
  const o = lees(), was = o[id] | 0, nu = Math.max(was, trede(id, t)); if (nu > was) { o[id] = nu; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* geen opslag */ } }
  return { was, nu, munt: MUNT.slice(was, nu).reduce((a, x) => a + x, 0) };
}
// de rit van de baas, om tegen te rijden: { t, g } (in spiegelbeeld op een gouden piste)
export async function baasRit(basis, id) {
  const r = await fetch(`${basis}tijd/${echt(id)}.json`); if (!r.ok) throw new Error(String(r.status)); const { g } = await r.json();
  return { t: g.t, g: isGoud(id) ? { ...g, D: g.D.map((x) => -x), C: (g.C || []).map(([a, b, c, d]) => [a, b, -c, d]) } : g };
}
