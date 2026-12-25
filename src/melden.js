// De namen van anderen (25 dec 2026). In een kamer, een uitdaging en een ploeg zie je de naam die een ander zelf typte. Is die lelijk, dan maakt het spel er een bijnaam van. Vind jij hem niet
// leuk, dan verberg je hem met een tik (privacy.js): je ziet dan voortaan een bijnaam, en de naam gaat naar de server (sleddor-dev, src/namen.js), zonder wie hem meldde. Papandy kan hem daar voor
// iedereen weghalen; het spel haalt die lijst (vingerafdrukken, geen namen) hoogstens twee keer per dag op.
// Opslag: sleerace.namen { z: [[naam, waar]] gezien, v: [vinger] door jou verborgen, w: [vinger] voor iedereen weg, m: [[naam, waar]] nog te melden, t: laatst opgehaald }
import { netjes, vinger, schuilnaam } from './naamfilter.js'; import { kennissen } from './bijnaam.js';
const KEY = 'sleerace.namen', MAX = 24, VERS = 12 * 3600e3, LEEG = () => ({ z: [], v: [], w: [], m: [], t: 0 });
let S = null, api = '', mag = () => false, bezig = false;
const lees = () => { if (S) return S; let o; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) { o = null; } S = LEEG(); if (o && typeof o === 'object') { for (const k of ['z', 'v', 'w', 'm']) if (Array.isArray(o[k])) S[k] = o[k]; S.t = +o.t || 0; } return S; };
const zet = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* geen opslag */ } };
export const verborgen = (naam) => { const s = lees(), v = vinger(naam); return s.v.includes(v) || s.w.includes(v); };

// zo ziet jouw scherm de naam van een ander. waar = 'kamer', 'duel' of 'ploeg': dan staat hij ook in de lijst bij Instellingen, Privacy
export function zicht(naam, waar) {
  const n = String(naam == null ? '' : naam); if (!n) return n; if (!netjes(n)) return schuilnaam(n);
  if (waar) { const s = lees(), i = s.z.findIndex((x) => x[0] === n); if (i) { if (i > 0) s.z.splice(i, 1); s.z.unshift([n, waar]); s.z.length = Math.min(MAX, s.z.length); zet(); } vers(); }
  return verborgen(n) ? schuilnaam(n) : n;
}
// wie je kent van je ploeg: { toestel: naam }, met verborgen namen als bijnaam
export const vrienden = () => { const o = kennissen(); for (const d of Object.keys(o)) o[d] = zicht(o[d]); return o; };
export const gezien = () => lees().z.map(([naam, waar]) => ({ naam, waar, weg: verborgen(naam), schuil: schuilnaam(naam) })).filter((x) => !S.w.includes(vinger(x.naam)));
export function verberg(naam, waar = '') { const s = lees(), v = vinger(naam); if (!s.v.includes(v)) s.v.push(v); s.v = s.v.slice(-200); if (!s.m.some((x) => x[0] === naam)) s.m.push([naam, waar || (s.z.find((x) => x[0] === naam) || [])[1] || '']); s.m = s.m.slice(-10); zet(); meld(); }
export function toon(naam) { const s = lees(), v = vinger(naam); s.v = s.v.filter((x) => x !== v); s.m = s.m.filter((x) => x[0] !== naam); zet(); }

// ---- de server. Als gewone tekst: dan hoeft de browser niet eerst apart te vragen of het mag. Kent de server dit nog niet (404) of is er geen internet, dan blijft de melding klaarstaan
async function meld() {
  const s = lees(); if (!mag() || bezig || !s.m.length) return; bezig = true;
  try { while (s.m.length) { const [naam, waar] = s.m[0], r = await fetch(api + 'meld', { method: 'POST', body: JSON.stringify({ naam, waar }) }); if (r.status === 404 || r.status === 429 || r.status >= 500) break; s.m.shift(); zet(); } } catch (e) { /* straks opnieuw */ } finally { bezig = false; }
}
async function vers() {
  const s = lees(); if (!mag() || Math.abs(Date.now() - s.t) < VERS) return; s.t = Date.now(); zet(); meld();
  try { const r = await fetch(api + 'weg'); if (!r.ok) return; const l = await r.json(); if (Array.isArray(l)) { s.w = l.filter((x) => /^[0-9a-f]{8}$/.test(x)); zet(); } } catch (e) { s.t = Date.now() - VERS + 6e5; zet(); }   // geen internet: over tien minuten nog eens
}
export function startMelden(o) { api = o.api; mag = o.mag; if (lees().m.length) setTimeout(meld, 6000); }
