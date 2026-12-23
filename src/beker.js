// Kampioenschap (15 dec 2026): een beker = 4 races na elkaar tegen dezelfde 11 computer-sleeën. Na elke race punten volgens je plaats;
// na de vierde race wint wie de meeste punten heeft. Goud, zilver of brons wordt per beker bewaard en geeft extra winkelpunten.
// Bergen (22 dec, Andy: "Kan je de championships niet in bergen verdelen? Elke race die je vrijspeelt kan je dan ook freeriden."): elke piste hoort bij één berg.
// Een race uitrijden opent de volgende piste van die berg; een podium in het kampioenschap, of de helft van de sterren op die berg, opent de volgende berg.
// De stand staat in localStorage (sleerace.beker), want een andere piste kiezen laadt de pagina opnieuw.
import { t } from './i18n.js';
import { starsOf } from './doelen.js';
import { BAZEN } from './baas.js';
import { isGoud, gewoon, goudId } from './goud.js';
import { isLaatst } from './laatst.js';
export const CUPS = [
  { id: 'sneeuw', naam: t('Sneeuwberg'), sub: t('om te leren'), kleur: '#39c6f0', pistes: ['boost', 'flachau', 'bob', 'dorp', 'school', 'blazer', 'spelen'] },
  { id: 'boer', naam: t('Boerenberg'), sub: t('koeien, varkens en een boze stier'), kleur: '#7ac943', pistes: ['alm', 'varken', 'schuur', 'mais', 'tractor', 'stier', 'kaas'], open: true },
  // de Toverberg (22 dec): voor iedereen meteen helemaal open, ook wie de andere bergen nog niet haalde.
  // Ze staat naast de Sneeuwberg zodat je haar vindt, maar telt niet mee in de keten van bergen die elkaar openen
  { id: 'tover', naam: t('Toverberg'), sub: t('kerst, de maan, snoep en spoken'), kleur: '#ff7ad1', pistes: ['kerst', 'maan', 'snoep', 'spook', 'speel', 'wolken', 'regenb'], open: true },
  { id: 'ijs', naam: t('IJsberg'), sub: t('grotten, nacht en vliegen'), kleur: '#8fd8ff', pistes: ['ijsgrot', 'nacht', 'vlieg', 'pinguin', 'schots', 'mammoet', 'breker'] },
  { id: 'woestijn', naam: t('Woestijn'), sub: t('duinen, mummies en een reuzensteen'), kleur: '#ffb02a', pistes: ['duin', 'cactus', 'piramide', 'canyon', 'oase', 'fata', 'zandworm'], open: true },
  { id: 'zwart', naam: t('Zwarte Berg'), sub: t('voor de durvers'), kleur: '#c9d3df', pistes: ['duwgraat', 'lawine', 'muur', 'schans', 'kabel', 'mijn', 'stuwdam'] },
  { id: 'kermis', naam: t('Kermis'), sub: t('achtbanen, spiegels en een kanon'), kleur: '#ff5a9e', pistes: ['achtbaan', 'botsen', 'rad', 'water', 'paleis', 'kanon', 'flipper'], open: true },
  // de vierde beker (21 dec): de drie werelden uit Sleddor (Lapland, Japan, de vulkaan)
  { id: 'wereld', naam: t('Wereldberg'), sub: t('de hele wereld rond'), kleur: '#ff7a59', pistes: ['noord', 'japan', 'vulkaan', 'stad', 'viking', 'himal', 'safari'] },
  { id: 'dino', naam: t('Dinojungle'), sub: t('een T-rex, lianen en een waterval'), kleur: '#27b573', pistes: ['trex', 'apen', 'liaan', 'langnek', 'piranha', 'meteoor', 'botten'], open: true },
  { id: 'ruimte', naam: t('Ruimte'), sub: t("ufo's, Saturnus en een zwart gat"), kleur: '#8a6bff', pistes: ['mars', 'saturn', 'station', 'regen', 'ontvoer', 'gat', 'wormgat'], open: true },
  // de geheime vierde beker (17 dec): gaat open met sterren (doelen.js), de vier zwaarste pistes tegen de snelste computer-sleeën
  { id: 'ster', naam: t('Sterrenbeker'), sub: t('tegen de snelste sleeën'), kleur: '#ffc928', pistes: ['flachau', 'duwgraat', 'lawine', 'muur'], snel: true, sterren: 24 },
];
export const RACE_PTS = [15, 12, 10, 8, 7, 6, 5, 4, 3, 2, 1, 0];
// Bijnamen, geen echte kindernamen (22 dec): Andy zag "Jules" in een race en dacht dat die echt meespeelde. Het was de computer. Ze werken ook in het Engels.
export const BOT_NAMES = ['Yeti', 'Husky', 'Turbo', 'Wolf', 'Panda', 'Puma', 'Tornado', 'Kiwi', 'Ninja', 'Zigzag', 'Bandit', 'Lynx', 'Koala', 'Viking'];
export const TROPHY = [t('GOUD'), t('ZILVER'), t('BRONS')], TROPHY_BONUS = [60, 40, 25];
const KEY = 'sleerace.beker', BEST = 'sleerace.bekers';
const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const put = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* geen opslag */ } };

export const cup = (id) => CUPS.find((c) => c.id === id) || null;
// Van 60 naar 100 pistes (23 dec): elke berg groeit tot tien. Een kampioenschap blijft zes races, de eerste zes; wat erbij komt, is los te rijden zodra de berg open is.
export const VAST = 6;
export const lengte = (id) => { const c = cup(id); return c ? Math.min(VAST, c.pistes.length) : 0; };   // zoveel races telt dit kampioenschap

// ---- pistes vrijspelen
export const BERGEN = CUPS.filter((c) => !c.sterren), PISTES = BERGEN.flatMap((c) => c.pistes);
export const bergVan = (id) => { const piste = isLaatst(id) ? id.slice(6) : gewoon(id); return BERGEN.find((c) => c.pistes.includes(piste) || (BAZEN[c.id] && BAZEN[c.id].piste === piste)) || null; };
const GEREDEN = 'sleerace.gereden';
export const rijd = (piste) => { const o = get(GEREDEN) || {}; if (o[piste]) return false; o[piste] = 1; put(GEREDEN, o); return true; };
// ooit uitgereden? Ook van vóór de bergen: een record of een ster telt, zodat niemand een piste kwijtraakt die hij al reed.
export const gereden = (piste) => !!((get(GEREDEN) || {})[piste] || (get('sleerace.records2') || {})[piste] || (get('sleerace.records') || {})[piste] || starsOf(piste).some(Boolean));
export const sterrenOp = (c) => c.pistes.reduce((n, p) => n + starsOf(p).filter(Boolean).length, 0);
export const nodig = (c) => Math.min(5, Math.ceil(c.pistes.length * 3 / 2));   // 23 dec: de bergen groeiden naar zes pistes, maar wie een berg al open had, raakt hem niet kwijt
export function pisteOpen(piste) {
  if (isGoud(piste)) return goudOpen(piste);
  if (isLaatst(piste)) { const c = bergVan(piste); return !!c && (!!c.open || isOpen(c.id)); }   // Laatste Slee: open zodra de berg open is
  const c = bergVan(piste); if (c && !c.pistes.includes(piste)) return baasOpen(c); if (!c || c.open || gereden(piste)) return true;
  const k = c.pistes.indexOf(piste); return isOpen(c.id) && (k === 0 || k >= VAST || gereden(c.pistes[k - 1]));
}
// ---- de baas van elke berg (23 dec, baas.js). Hij daagt je uit zodra je vier pistes van zijn berg uitreed, of er een podium haalde. Versla je hem,
// dan is zijn slee van jou en gaat de volgende berg open. sleerace.bazen = { berg: hoe vaak verslagen }; sleerace.baasv = { berg: hoe vaak na elkaar verloren }
const BAZEN_KEY = 'sleerace.bazen', VERLIES = 'sleerace.baasv';
export const BAAS_NODIG = 4;
export const baasWinst = (berg) => (get(BAZEN_KEY) || {})[berg] || 0;
export const baasTel = (c) => Math.min(BAAS_NODIG, c.pistes.filter(gereden).length);
export const baasOpen = (c) => !!BAZEN[c.id] && (baasWinst(c.id) > 0 || best()[c.id] != null || baasTel(c) >= BAAS_NODIG);
export const baasVerloren = (berg) => (get(VERLIES) || {})[berg] || 0;
// na een gevecht: geeft terug hoe vaak hij nu verslagen is (0 = verloren)
export function baasKlaar(berg, gewonnen) {
  const v = get(VERLIES) || {}; v[berg] = gewonnen ? 0 : Math.min(99, (v[berg] || 0) + 1); put(VERLIES, v); if (!gewonnen) return 0;
  const o = get(BAZEN_KEY) || {}; o[berg] = (o[berg] || 0) + 1; put(BAZEN_KEY, o); return o[berg];
}
// ---- de gouden versies (goud.js): de baas van de berg verslagen, dan krijgt elke piste die je er uitreed een gouden tweeling
export const goudBerg = (c) => baasWinst(c.id) > 0;
export const goudOpen = (id) => { const p = gewoon(id), c = bergVan(p); return !!c && c.pistes.includes(p) && goudBerg(c) && (gereden(p) || gereden(goudId(p))); };
export const gouden = () => BERGEN.filter(goudBerg).flatMap((c) => c.pistes.map(goudId));   // berg per berg, ook wat nog dicht is
export const goudTel = (c) => c.pistes.filter((p) => gereden(goudId(p))).length;
const GOUDBERG = 'sleerace.goudberg';
export const goudKlaar = (c) => !!(get(GOUDBERG) || {})[c.id];   // alle pistes van deze berg in het goud gereden
export function goudKroon(c) { if (goudKlaar(c) || goudTel(c) < c.pistes.length) return false; const o = get(GOUDBERG) || {}; o[c.id] = 1; put(GOUDBERG, o); return true; }   // net klaar: één keer waar
// lopende beker: { cup, i (race die nu komt, 0..3), pts {id: punten}, done (laatste afgewerkte race), last [[id, plaats, punten]...] }
export function current() {
  const s = get(KEY); if (!s || !cup(s.cup) || !(s.i >= 0) || s.i > lengte(s.cup)) return null;
  return { cup: s.cup, i: s.i | 0, pts: s.pts && typeof s.pts === 'object' ? s.pts : {}, done: s.done ?? -1, last: Array.isArray(s.last) ? s.last : [] };
}
export const begin = (id) => { const s = { cup: id, i: 0, pts: {}, done: -1, last: [] }; put(KEY, s); return s; };
export const stop = () => put(KEY, null);
export const save = (s) => put(KEY, s);
export const expected = (s) => (s && s.i < lengte(s.cup) ? cup(s.cup).pistes[s.i] : null);
export const best = () => get(BEST) || {};   // { cupId: 0 (goud) | 1 | 2 }

// Het pad (17 dec): de eerste beker is open, een podium (ook brons) opent de volgende; goud is extra. De Sterrenbeker gaat open met sterren.
// Wat je ooit won blijft open. De losse pistes blijven allemaal vrij. stars = totaal aantal sterren (doelen.js).
const KETEN = CUPS.filter((c) => !c.open);   // de bergen die elkaar openen
export const vorigeBerg = (c) => KETEN[KETEN.indexOf(c) - 1] || null;
export function isOpen(id, stars = 0) {
  const b = best(), c = CUPS.find((x) => x.id === id); if (!c) return false;
  const v = vorigeBerg(c); if (!v || b[id] != null) return true;   // de eerste berg en de Toverberg zijn altijd open
  if (c.sterren) return stars >= c.sterren;
  return b[v.id] != null || baasWinst(v.id) > 0 || sterrenOp(v) >= nodig(v) || KETEN.slice(KETEN.indexOf(c) + 1).some((x) => !x.sterren && b[x.id] != null);
}
// welke beker gaat open met een podium in deze (null = geen)
export const opens = (id) => { const k = KETEN.findIndex((c) => c.id === id), n = KETEN[k + 1]; return k >= 0 && n && !n.sterren ? n : null; };
// bekers die open zijn maar die je nog niet zag in de lijst: krijgen "NIEUW" (de eerste beker telt niet mee)
const SEEN = 'sleerace.bekerGezien';
export const fresh = (stars = 0) => { const z = get(SEEN) || []; return CUPS.slice(1).filter((c) => isOpen(c.id, stars) && best()[c.id] == null && !z.includes(c.id)).map((c) => c.id); };
export const seen = (stars = 0) => { const z = get(SEEN) || [], n = fresh(stars); if (n.length) put(SEEN, [...z, ...n]); };

// order = alle sleeën in volgorde van aankomst (wie nog niet binnen is: volgens hoe ver hij is). Geeft de nieuwe stand terug.
export function scoreRace(s, order) {
  if (s.done === s.i) return s;   // al geteld (bv. dubbel finish-event)
  s.last = order.map((r, k) => { const p = RACE_PTS[k] ?? 0; s.pts[r] = (s.pts[r] || 0) + p; return [r, k + 1, p]; });
  s.done = s.i; s.i++; save(s); return s;
}
// stand: [[id, punten]] van hoog naar laag; bij gelijke punten telt de laatste race
export function standings(s) {
  const lastPos = Object.fromEntries(s.last.map(([id, k]) => [id, k]));
  return Object.entries(s.pts).sort((a, b) => b[1] - a[1] || (lastPos[a[0]] || 99) - (lastPos[b[0]] || 99));
}
// na de vierde race: je plaats in de beker (0 = eerste) en de bewaarde beste prestatie
export function finishCup(s, meId) {
  const pos = standings(s).findIndex(([id]) => id === meId);
  const b = best(); if (pos >= 0 && pos < 3 && (b[s.cup] == null || pos < b[s.cup])) { b[s.cup] = pos; put(BEST, b); }
  return pos;
}
