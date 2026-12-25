// Kampioenschap (15 dec 2026): een beker = 4 races na elkaar tegen dezelfde 11 computer-sleeën. Na elke race punten volgens je plaats;
// na de vierde race wint wie de meeste punten heeft. Goud, zilver of brons wordt per beker bewaard en geeft extra winkelpunten.
// Bergen (22 dec, Andy: "Kan je de championships niet in bergen verdelen? Elke race die je vrijspeelt kan je dan ook freeriden."): elke piste hoort bij één berg.
// Een race uitrijden opent de volgende piste van die berg. Een berg gaat open met sterren (23 dec, pad.js): Andy koos "Eén pad met sterren".
// De stand staat in localStorage (sleerace.beker), want een andere piste kiezen laadt de pagina opnieuw.
import { t } from './i18n.js';
import { starsOf, totalStars } from './doelen.js';
import { padOpen, oudBerg, volgtPad, kistenTot, lees as padStand } from './pad.js';
import { BAZEN } from './baas.js';
import { isGoud, gewoon, goudId } from './goud.js';
import { isLaatst } from './laatst.js';
export const CUPS = [
  { id: 'sneeuw', naam: t('Sneeuwberg'), sub: t('om te leren'), kleur: '#39c6f0', pistes: ['boost', 'flachau', 'bob', 'dorp', 'school', 'blazer', 'spelen', 'husky', 'fort', 'slalom'] },
  { id: 'boer', naam: t('Boerenberg'), sub: t('koeien, varkens en een boze stier'), kleur: '#7ac943', pistes: ['alm', 'varken', 'schuur', 'mais', 'tractor', 'stier', 'kaas', 'bijen', 'paard', 'molen'] },
  { id: 'tover', naam: t('Toverberg'), sub: t('kerst, de maan, snoep en spoken'), kleur: '#ff7ad1', pistes: ['kerst', 'maan', 'snoep', 'spook', 'speel', 'wolken', 'regenb', 'kasteel', 'keuken', 'draak'] },
  { id: 'ijs', naam: t('IJsberg'), sub: t('grotten, nacht en vliegen'), kleur: '#8fd8ff', pistes: ['ijsgrot', 'nacht', 'vlieg', 'pinguin', 'schots', 'mammoet', 'breker', 'walvis', 'ijspal', 'ijsbeer'] },
  { id: 'woestijn', naam: t('Woestijn'), sub: t('duinen, mummies en een reuzensteen'), kleur: '#ffb02a', pistes: ['duin', 'cactus', 'piramide', 'canyon', 'oase', 'fata', 'zandworm', 'trein', 'bazaar', 'lamp'] },
  { id: 'zwart', naam: t('Zwarte Berg'), sub: t('voor de durvers'), kleur: '#c9d3df', pistes: ['duwgraat', 'lawine', 'muur', 'schans', 'kabel', 'mijn', 'stuwdam', 'arend', 'onweer', 'groeve'] },
  { id: 'kermis', naam: t('Kermis'), sub: t('achtbanen, spiegels en een kanon'), kleur: '#ff5a9e', pistes: ['achtbaan', 'botsen', 'rad', 'water', 'paleis', 'kanon', 'flipper', 'vuurwerk', 'circus', 'popcorn'] },
  // de vierde beker (21 dec): de drie werelden uit Sleddor (Lapland, Japan, de vulkaan)
  { id: 'wereld', naam: t('Wereldberg'), sub: t('de hele wereld rond'), kleur: '#ff7a59', pistes: ['noord', 'japan', 'vulkaan', 'stad', 'viking', 'himal', 'safari', 'nessie', 'parijs', 'china'] },
  { id: 'dino', naam: t('Dinojungle'), sub: t('een T-rex, lianen en een waterval'), kleur: '#27b573', pistes: ['trex', 'apen', 'liaan', 'langnek', 'piranha', 'meteoor', 'botten', 'moeras', 'uitbar', 'spin'] },
  { id: 'ruimte', naam: t('Ruimte'), sub: t("ufo's, Saturnus en een zwart gat"), kleur: '#8a6bff', pistes: ['mars', 'saturn', 'station', 'regen', 'ontvoer', 'gat', 'wormgat', 'fabriek', 'neon', 'komeet'] },
  // de geheime beker (17 dec): het laatste stuk van het pad, de vier zwaarste pistes tegen de snelste computer-sleeën
  { id: 'ster', naam: t('Sterrenbeker'), sub: t('tegen de snelste sleeën'), kleur: '#ffc928', pistes: ['flachau', 'duwgraat', 'lawine', 'muur'], snel: true, sterren: true },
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
kistenTot(PISTES.length * 3);
export const bergVan = (id) => { const piste = isLaatst(id) ? id.slice(6) : gewoon(id); return BERGEN.find((c) => c.pistes.includes(piste) || (BAZEN[c.id] && BAZEN[c.id].piste === piste)) || null; };
const GEREDEN = 'sleerace.gereden';
export const rijd = (piste) => { const o = get(GEREDEN) || {}; if (o[piste]) return false; o[piste] = 1; put(GEREDEN, o); return true; };
// ooit uitgereden? Ook van vóór de bergen: een record of een ster telt, zodat niemand een piste kwijtraakt die hij al reed.
export const aantalGereden = () => Object.keys(get(GEREDEN) || {}).length;
export const gereden = (piste) => !!((get(GEREDEN) || {})[piste] || starsOf(piste).some(Boolean) || (!volgtPad() && ((get('sleerace.records2') || {})[piste] || (get('sleerace.records') || {})[piste])));
export const sterrenOp = (c) => c.pistes.reduce((n, p) => n + starsOf(p).filter(Boolean).length, 0);   // van de drie per piste
export const bergOpen = (id) => padOpen(id, totalStars());
export const bergVol = (c) => sterrenOp(c) >= c.pistes.length * 3;   // alle sterren van deze berg: een gouden rand op de kaart en 200 munten (padhud.js)
export function pisteOpen(piste) {
  if (isGoud(piste)) return goudOpen(piste);
  const c = bergVan(piste); if (isLaatst(piste)) return !!c && bergOpen(c.id);   // Laatste Slee: open zodra de berg open is
  if (c && !c.pistes.includes(piste)) return baasOpen(c); if (!c || gereden(piste)) return true;
  // piste per piste; wie een berg al had voor er een pad was, houdt wat toen open stond (2 = de hele berg, 1 = ook alles vanaf de zevende)
  const k = c.pistes.indexOf(piste), oud = oudBerg(c.id); return oud === 2 || (bergOpen(c.id) && (k === 0 || gereden(c.pistes[k - 1]) || (oud === 1 && k >= VAST)));
}
// de volgende nieuwe piste van je pad: wat je op de berg van deze piste nog niet reed, dan de bergen erna, dan de rest ('' = alles wat open is, reed je al)
export function volgendNieuw(piste) {
  const c = bergVan(piste), nog = (l) => l.find((p) => p !== piste && pisteOpen(p) && !gereden(p));
  return nog(c ? c.pistes : []) || nog(BERGEN.slice(BERGEN.indexOf(c) + 1).flatMap((x) => x.pistes)) || nog(PISTES) || '';
}
// reed je alles wat open is, dan gaat het pad verder in het goud (25 dec): de gouden tweeling van elke piste, met eigen sterren. Wie in het goud rijdt, blijft in het goud tot dat op is
const volgendGoud = (piste) => { const l = gouden(), k = l.indexOf(piste), nog = (p) => p !== piste && goudOpen(p) && !gereden(p); return l.slice(k + 1).find(nog) || l.find(nog) || ''; };
export const volgendPad = (piste) => (isGoud(piste) ? volgendGoud(piste) || volgendNieuw(piste) : volgendNieuw(piste) || volgendGoud(piste));
// en is er niets nieuws meer: de open piste met de minste sterren, want daar valt het meest te halen ('' = overal drie). Waar je al drie keer na elkaar geen ster haalde, komt achteraan:
// anders ging je heen en weer tussen de twee lastigste
export function volgendeSter(piste) {
  const n = (p) => starsOf(p).filter(Boolean).length, mis = padStand().mis, m = (p) => mis[p] | 0, l = [...PISTES, ...gouden()].filter((p) => p !== piste && pisteOpen(p) && n(p) < 3);
  const eerder = (a, b) => (m(a) >= 3) - (m(b) >= 3) || (m(a) >= 3 ? m(a) - m(b) : 0) || n(a) - n(b); return l.reduce((a, b) => (a && eerder(a, b) <= 0 ? a : b), '');
}
// ---- de baas van elke berg (23 dec, baas.js). Hij daagt je uit zodra je vier pistes van zijn berg uitreed, of er een podium haalde. Versla je hem,
// dan is zijn slee van jou en gaan de gouden pistes van zijn berg open. sleerace.bazen = { berg: hoe vaak verslagen }; sleerace.baasv = { berg: hoe vaak na elkaar verloren }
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

// Een beker is open als BEKER open is (pad.js), zijn berg open is, en je in de vorige beker op het podium stond (ook brons; goud is extra). Wat je ooit won, blijft open.
export function cupOpen(id) {
  const c = cup(id), st = totalStars(); if (!c) return false; if (best()[id] != null || oudBerg(id)) return true; if (c.sterren) return padOpen('ster', st);
  const v = vorigeCup(c); return padOpen('beker', st) && bergOpen(id) && (!v || best()[v.id] != null);
}
export const vorigeCup = (c) => (c.sterren ? null : BERGEN[BERGEN.indexOf(c) - 1] || null);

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
