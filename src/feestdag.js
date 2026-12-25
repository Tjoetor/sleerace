// Feestdagen (25 dec 2026): een paar keer per jaar staat er een kist klaar voor iedereen die al eens reed. Niets te leren en niets te doen: openen en blij zijn.
// Eén keer per feestdag, op het startscherm, nog vóór het rad. Het aantal munten is een grapje met de datum (2027 munten op 1 januari 2027).
import { t } from './i18n.js';
const KEY = 'sleerace.feestdag', lees = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };   // { kerst: 2026, ... }; alle: 1 = nooit (voor de tests)

// paaszondag van een jaar, als [maand, dag] (rekenregel van Meeus)
export function pasen(j) {
  const a = j % 19, b = Math.floor(j / 100), c = j % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return [Math.floor(n / 31), (n % 31) + 1];
}
// van = de eerste dag, dagen = hoe lang de kist klaarstaat, kist = welke (1 hout, 2 ijs, 3 goud), slee = wat er ook uit klimt (heb je die al, dan krijg je anders munten)
export const FEESTDAGEN = [
  { id: 'kerst', van: () => [12, 25], dagen: 2, kop: t('VROLIJK KERSTFEEST!'), munt: () => 225, kist: 3, slee: 'arren', anders: 1225 },
  { id: 'nieuwjaar', van: () => [1, 1], dagen: 3, kop: t('GELUKKIG NIEUWJAAR!'), munt: (j) => j, kist: 3 },
  { id: 'valentijn', van: () => [2, 14], dagen: 1, kop: t('FIJNE VALENTIJN!'), munt: () => 214, kist: 2 },
  { id: 'pasen', van: pasen, dagen: 2, kop: t('VROLIJK PASEN!'), munt: () => 500, kist: 2 },
  { id: 'halloween', van: () => [10, 31], dagen: 1, kop: t('BOE! HALLOWEEN!'), munt: () => 1031, kist: 3 },
];
// de feestdag van nu, als je zijn kist nog niet kreeg: { id, jaar, kop, munt, kist, slee, anders }, anders null
export function feestdag(nu = new Date()) {
  const o = lees(), j = nu.getFullYear(), dag = Math.round(Date.UTC(j, nu.getMonth(), nu.getDate()) / 864e5); if (o.alle) return null;
  const f = FEESTDAGEN.find((x) => { const [m, d] = x.van(j), n = dag - Date.UTC(j, m - 1, d) / 864e5; return n >= 0 && n < x.dagen && !(o[x.id] >= j); });
  return f ? { id: f.id, jaar: j, kop: f.kop, munt: f.munt(j), kist: f.kist, slee: f.slee || '', anders: f.anders || 0 } : null;
}
export function gezien(f) { try { localStorage.setItem(KEY, JSON.stringify({ ...lees(), [f.id]: f.jaar })); } catch (e) { /* geen opslag */ } }
