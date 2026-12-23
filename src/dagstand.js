// De uitslag van de piste van gisteren (stap 7, 23 dec 2026). Reed je de piste van de dag, dan is er de volgende dag een podium: wie waren de snelste drie, waar eindigde
// jij, en hoeveel munten levert dat op. Het bord van die piste staat op de server (de gewone ranking); hier staat alleen welke piste je nog tegoed hebt.
//   opslag sleerace.dagstand = { d: dag, p: piste, k: sleutel van het spoor, op: 1 als je de uitslag zag }
import { dagVan, dagNr } from './virtueel.js';
import { t } from './i18n.js';
const KEY = 'sleerace.dagstand', LANG_GELEDEN = 14, DAGEN = ['ZONDAG', 'MAANDAG', 'DINSDAG', 'WOENSDAG', 'DONDERDAG', 'VRIJDAG', 'ZATERDAG'];
const lees = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }, zet = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* geen opslag */ } };
// na elke eigen rit op de piste van vandaag. De uitslag van een vorige dag die je nog niet zag, maakt dan plaats: de nieuwste telt
export function onthoud(p, k, d = dagVan()) { zet({ d, p, k }); }
// staat er een uitslag klaar? Van gisteren of vroeger; na twee weken vergeten we ze
export function klaar(d = dagVan()) { const o = lees(), n = o.d ? dagNr(d) - dagNr(o.d) : 0; return o.p && o.k && !o.op && n > 0 && n <= LANG_GELEDEN ? { ...o, oud: n } : null; }
export function gezien() { const o = lees(); if (o.d) { o.op = 1; zet(o); } }
export const lint = (o) => (o.oud === 1 ? t('PISTE VAN GISTEREN') : t('PISTE VAN {0}', t(DAGEN[new Date(Math.floor(o.d / 1e4), Math.floor(o.d / 100) % 100 - 1, o.d % 100).getDay()])));
// munten voor je plaats: r = 0 is niet bij de eerste vijftig. Reed er niemand anders, dan is er een kleine prijs
export const munten = (r, n) => (n < 2 ? 50 : r === 1 ? 150 : r === 2 || r === 3 ? 100 : r && r <= 10 ? 60 : 30);
