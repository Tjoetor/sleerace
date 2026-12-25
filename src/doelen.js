// Drie sterren per piste (23 dec, Andy koos "Eén pad met sterren"), altijd dezelfde drie in dezelfde volgorde:
//   ster 1 = eindig op het podium, ster 2 = win de race, ster 3 = rij onder de gouden tijd (ladder.js). Sneller dan de baas van de berg = een kroon.
// Je haalt ze in een gewone race, ook tegen de rit van een vriend; niet in een beker, een kamer, vrij of met de stuurautomaat. Sterren openen het pad (pad.js).
// Bewaard: sleerace.doelen = { piste: [podium, oud, gewonnen] }. Het middelste getal was tot 23 dec het pistedoel; wie dat haalde, houdt zijn ster (nu de derde).
// De pistedoelen zelf (iets wat je kan tellen en dat bij die piste hoort) leven verder als dagopdracht: dag.js kiest er af en toe een, en createKlus telt mee.
import { t } from './i18n.js';
import { isGoud } from './goud.js';
import { LADDERS, medailles, klim, goudTijd } from './ladder.js';

// piste -> [soort, aantal]
export const GOALS = {
  boost: ['pad', 5], flachau: ['short', 1], bob: ['boost', 3], dorp: ['item', 4], ijsgrot: ['short', 1],
  lawine: ['lawine', 1], nacht: ['draft', 4], vlieg: ['trick', 2], duwgraat: ['push', 4], muur: ['boost', 4],
  noord: ['boost', 4], japan: ['item', 5], vulkaan: ['push', 3],   // 20 dec: Lapland, Japan, Vulkaan
  alm: ['rakel', 4], varken: ['veer', 4], schuur: ['beuk', 4], mais: ['pad', 8], tractor: ['draft', 2], stier: ['jager', 1],   // 22 dec: de Boerenberg
  duin: ['surf', 8], cactus: ['beuk', 5], piramide: ['jager', 1], canyon: ['rakel', 4], oase: ['veer', 3], fata: ['brug', 4],   // 22 dec: de Woestijn
  achtbaan: ['wissel', 4], botsen: ['stuiter', 6], rad: ['pluk', 6], water: ['veer', 3], paleis: ['beuk', 5], kanon: ['pluk', 8],   // 22 dec: de Kermis
  school: ['rakel', 4], blazer: ['blaas', 4], speel: ['jager', 1], wolken: ['wolk', 4], pinguin: ['kegel', 8], schots: ['schots', 5], mammoet: ['onder', 2], schans: ['trick', 3], kabel: ['wissel', 3], mijn: ['jager', 1], stad: ['taxi', 3], viking: ['schip', 4], himal: ['rakel', 3],   // 23 dec: elke berg zes pistes
  trex: ['jager', 1], apen: ['vang', 4], liaan: ['los', 6], langnek: ['nek', 4], piranha: ['stroom', 5], meteoor: ['bres', 2],   // 23 dec: de Dinojungle
  mars: ['hoos', 3], saturn: ['beuk', 4], station: ['sluis', 2], regen: ['jager', 1], ontvoer: ['ufo', 1], gat: ['boost', 4],   // 23 dec: de Ruimte
  spelen: ['curl', 8], kaas: ['jager', 1], regenb: ['ster', 5], breker: ['schots', 6], zandworm: ['jager', 1], stuwdam: ['golf', 1], flipper: ['bumper', 8], safari: ['jager', 1], botten: ['bot', 8], wormgat: ['wereld', 5],   // 23 dec: van 60 naar 100, ronde 1
  vuurwerk: ['vonk', 5], husky: ['worst', 4], bijen: ['dauw', 4], kasteel: ['jager', 1], trein: ['buit', 4], walvis: ['goudvis', 5], arend: ['arendring', 5], nessie: ['steen', 5], moeras: ['kikker', 3], fabriek: ['band', 3],   // 23 dec: van 60 naar 100, ronde 2
  fort: ['poort', 2], paard: ['heg', 8], keuken: ['bes', 5], ijspal: ['dans', 3], bazaar: ['zeil', 5], onweer: ['laad', 3], circus: ['hoepel', 5], parijs: ['croissant', 4], uitbar: ['lavasteen', 4], neon: ['groen', 5],   // 24 dec: ronde 3
  slalom: ['slalom', 25], molen: ['tulp', 6], draak: ['broed', 3], ijsbeer: ['vis', 5], lamp: ['wens', 3], groeve: ['dyna', 3], popcorn: ['pof', 8], china: ['rotje', 10], spin: ['web', 5], komeet: ['gloei', 7],   // 24 dec: ronde 4
  kerst: ['item', 5], maan: ['trick', 3], snoep: ['veer', 3], spook: ['boost', 4],   // 22 dec: de Toverberg
};
// soort -> [volle zin, kort voor de teller tijdens de race, kort voor het eindscherm]; EV = de gebeurtenis van de slee die telt
const TXT = {
  pad: ['Rij over {0} boostplaten', 'BOOSTPLATEN', '{0} boostplaten'], short: ['Neem de binnenweg', 'BINNENWEG', 'Binnenweg'],
  boost: ['Maak {0} voetslip-boosts', 'BOOSTS', '{0} boosts'], item: ['Pak {0} items', 'ITEMS', '{0} items'],
  lawine: ['Blijf de lawine voor', 'LAWINE VOOR', 'Lawine voor'], draft: ['Rij {0} keer in de slipstream', 'SLIPSTREAM', '{0}x slipstream'],
  surf: ['Surf {0} duinen', 'SURFEN', '{0}x surfen'], brug: ['Kies {0} echte bruggen', 'BRUGGEN', '{0} bruggen'], wissel: ['Neem {0} wissels', 'WISSELS', '{0} wissels'], stuiter: ['Bots {0} keer', 'BOTSEN', '{0}x botsen'], pluk: ['Pluk {0} trossen ballonnen', 'BALLONNEN', '{0}x ballonnen'],
  blaas: ['Laat je {0} keer de lucht in blazen', 'KANONNEN', '{0}x geblazen'], wolk: ['Spring op {0} wolken', 'WOLKEN', '{0} wolken'], kegel: ['Ram {0} pinguïns omver', 'PINGUÏNS', '{0} pinguïns'], schots: ['Land op {0} ijsschotsen', 'SCHOTSEN', '{0} schotsen'], onder: ['Rij {0} keer onder een mammoet door', 'MAMMOETEN', '{0} mammoeten'], taxi: ["Spring op {0} taxi's", "TAXI'S", "{0} taxi's"], schip: ['Land op {0} drakenschepen', 'SCHEPEN', '{0} schepen'],
  vang: ['Vang {0} bananen', 'BANANEN', '{0} bananen'], los: ['Laat {0} keer los in de ring', 'IN DE RING', '{0}x in de ring'], nek: ['Rij {0} keer over of onder een langnek', 'LANGNEKKEN', '{0} langnekken'], stroom: ['Pak {0} keer de stroomversnelling', 'STROOM', '{0}x stroom'], bres: ['Rij door {0} muren die openspringen', 'NIEUWE WEGEN', '{0} nieuwe wegen'],
  hoos: ['Vlieg {0} keer mee met een stofhoos', 'STOFHOZEN', '{0} stofhozen'], sluis: ['Rij {0} keer net onder een luik door', 'LUIKEN', '{0} luiken'], ufo: ['Kies de groene straal', 'GROENE STRAAL', 'Groene straal'],
  curl: ['Kegel {0} curlingstenen weg', 'STENEN', '{0} stenen'], ster: ['Vang {0} vallende sterren', 'VALLENDE STERREN', '{0} vallende sterren'], golf: ['Blijf het water de hele weg voor', 'BLIJF HET WATER VOOR', 'Water voor'], bumper: ['Raak {0} bumpers of flippers', 'BUMPERS', '{0} bumpers'], bot: ['Rij {0} botten omver', 'BOTTEN', '{0} botten'], wereld: ['Rij in {0} werelden over een boostplaat', 'WERELDEN', '{0} werelden'],
  vonk: ['Pak {0} vonkenballen', 'VONKEN', '{0} vonkenballen'], worst: ['Pak {0} worsten', 'WORSTEN', '{0} worsten'], dauw: ['Pak {0} dauwdruppels', 'DAUWDRUPPELS', '{0} dauwdruppels'], buit: ['Pak {0} zakken met buit', 'BUIT', '{0}x buit'],
  goudvis: ['Pak {0} goudvissen', 'GOUDVISSEN', '{0} goudvissen'], arendring: ['Vlieg met de arend door {0} ringen', 'RINGEN', '{0} ringen'], steen: ['Spring op {0} stenen in het meer', 'STENEN', '{0} stenen'], kikker: ['Spring op {0} reuzenkikkers', 'KIKKERS', '{0} kikkers'], band: ['Rij over {0} groene banden', 'GROENE BANDEN', '{0} groene banden'],
  poort: ['Ram {0} sneeuwpoorten open', 'POORTEN', '{0} poorten'], heg: ['Spring over {0} heggen', 'HEGGEN', '{0} heggen'], bes: ['Pak {0} aardbeien', 'AARDBEIEN', '{0} aardbeien'], dans: ['Dans {0} keer mee', 'DANSEN', '{0}x dansen'], zeil: ['Spring op {0} zeilen', 'ZEILEN', '{0} zeilen'],
  laad: ['Vang {0} bliksems', 'BLIKSEMS', '{0} bliksems'], hoepel: ['Spring door {0} brandende hoepels', 'HOEPELS', '{0} hoepels'], croissant: ['Pak {0} croissants', 'CROISSANTS', '{0} croissants'], lavasteen: ['Land op {0} stenen in de lava', 'STENEN', '{0} stenen'], groen: ['Rij {0} keer mee met het groene licht', 'GROEN LICHT', '{0}x groen licht'],
  slalom: ['Rij door {0} slalompoorten', 'SLALOM', '{0} slalompoorten'], tulp: ['Pluk {0} bossen tulpen', 'TULPEN', '{0} bossen tulpen'], broed: ['Pak {0} drakeneieren', 'DRAKENEIEREN', '{0} drakeneieren'], vis: ['Vang {0} vissen', 'VISSEN', '{0} vissen'], wens: ['Doe {0} wensen', 'WENSEN', '{0} wensen'],
  dyna: ['Laat je {0} keer lanceren door dynamiet', 'DYNAMIET', '{0}x dynamiet'], pof: ['Laat {0} maïskorrels poffen', 'KORRELS', '{0} korrels'], rotje: ['Laat {0} rotjes knallen', 'ROTJES', '{0} rotjes'], web: ['Schiet {0} keer op tijd uit een web', 'WEBBEN', '{0} webben'], gloei: ['Laat {0} lichtvisjes meezwemmen', 'LICHTVISJES', '{0} lichtvisjes'],
  veer: ['Spring op {0} trampolines', 'TRAMPOLINES', '{0} trampolines'], trick: ['Doe {0} tricks', 'TRICKS', '{0} tricks'], jager: ['Blijf hem de hele weg voor', 'BLIJF HEM VOOR', 'Hem voor'], rakel: ['Scheer {0} keer rakelings langs iets', 'RAKELINGS', '{0}x rakelings'], beuk: ['Beuk {0} dingen omver', 'BEUKEN', '{0}x beuken'], push: ['Duw {0} keer een slee opzij', 'DUWEN', '{0}x duwen'],
};
const EV = { pad: 'pad', boost: 'boost', item: 'item', draft: 'draft', trick: 'trickland', push: 'push', veer: 'veer', rakel: ['rakel', 'rakel2'], beuk: ['beuk', 'dier'], surf: 'surf', brug: 'brug', wissel: 'wissel', stuiter: 'stuiter', pluk: 'pluk', blaas: 'veer', wolk: ['veer', 'vlot'], kegel: ['beuk', 'dier'], schots: 'vlot', onder: 'onder', taxi: 'veer', schip: 'vlot', vang: 'vang', los: ['los1', 'los2'], nek: ['nek', 'onder'], stroom: 'stroom', bres: 'bres', hoos: 'hoos', sluis: 'sluis', ufo: 'ufo', curl: ['beuk', 'dier'], ster: 'pluk', bumper: ['bumper', 'flip'], bot: ['beuk', 'dier'], vonk: 'pluk', worst: 'pluk', dauw: 'pluk', buit: 'pluk', goudvis: 'pluk', arendring: 'arendring', steen: 'vlot', kikker: 'veer', band: 'bandMee', poort: 'poort', heg: ['heg', 'foutloos'], bes: 'pluk', dans: 'dans', zeil: 'zeil', laad: ['laad', 'opgeladen'], hoepel: ['hoepel', 'applaus'], croissant: 'pluk', lavasteen: 'vlot', groen: 'groen', slalom: ['slalom', 'slalomstrak', 'slalomrij', 'slalomvol'], tulp: 'pluk', broed: ['broed', 'draakjes'], vis: ['pluk', 'visje', 'buikvol'], wens: 'wens', dyna: ['dyna', 'dynarij'], pof: ['pof', 'popcorn'], rotje: 'rotje', web: ['los1', 'los2'], gloei: ['gloei', 'school'] };
const VOOR = ['lawine', 'jager', 'golf'];   // blijf je achtervolger voor: beslist aan de finish
const KEY = 'sleerace.doelen';
let tekst = null, nu = {};
const load = () => {
  let s = null; try { s = localStorage.getItem(KEY); } catch (e) { /* geen opslag */ }
  if (s !== tekst) { tekst = s; try { const o = JSON.parse(s); nu = o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { nu = {}; } }
  return nu;
};
export const starsOf = (id) => { const a = load()[id], m = medailles()[id] | 0; return [!!(a && (a[0] || a[2])), !!(a && a[2]), !!(m >= 3 || (a && a[1]))]; };
export const kroonOp = (id) => (medailles()[id] | 0) >= 4;
let som = 0, somVan = [null, null];
export function totalStars() {   // alle pistes en hun gouden tweeling samen
  const d = load(), m = medailles(); if (somVan[0] === d && somVan[1] === m) return som;
  som = LADDERS.reduce((n, p) => n + starsOf(p).filter(Boolean).length + starsOf('goud' + p).filter(Boolean).length, 0); somVan = [d, m]; return som;
}
export const MAX = LADDERS.length * 3;
// een gewone race is uit: welke sterren zijn er nieuw? -> { was, nu, nieuw: [0, 1, 2], kroon: net sneller dan de baas, munt: wat die kroon opbrengt }
export function raceSter(id, place, tijd) {
  const was = starsOf(id), o = { ...load() }, a = Array.isArray(o[id]) ? o[id].slice() : [0, 0, 0];
  if (place <= 3 && !a[0]) a[0] = 1; if (place === 1 && !a[2]) a[2] = 1;
  if (String(a) !== String(o[id] || [0, 0, 0])) { o[id] = a; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* geen opslag */ } }
  const k = klim(id, tijd), na = starsOf(id); return { was, nu: na, nieuw: [0, 1, 2].filter((i) => na[i] && !was[i]), kroon: k.nu === 4 && k.was < 4, munt: k.munt };
}
// wat je voor ster k (0, 1, 2) moet doen; klok(seconden) schrijft de gouden tijd
export const sterTekst = (id, k, klok) => (k === 0 ? t('Podium') : k === 1 ? t('Winnen') : t('Onder {0}', klok(goudTijd(id))));
export const STAR = (on) => `<svg class="ster${on ? ' on' : ''}" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l5.900 12.600 13.600 1.700-10 9.500 2.600 13.600L24 34.700 11.900 41.400l2.600-13.600-10-9.500 13.600-1.700z"/></svg>`;

// ---- het pistedoel als dagopdracht
export const klusTekst = (id) => { const g = GOALS[id]; return g ? t(TXT[g[0]][0], g[1]) : ''; };
export const klusKort = (id) => { const g = GOALS[id]; return g ? t(TXT[g[0]][2], g[1]) : ''; };
// Eén race volgen. el = het vakje met de teller (alleen te zien als dit doel vandaag je opdracht is); klaar() = gehaald
export function createKlus({ piste, el, klaar }) {
  const g = isGoud(piste) ? null : GOALS[piste]; let on = false, n = 0, had = false, lost = false, inShort = false, hideAt = 0, shown = '', nu = 0; const was = new Set();   // nu, was: in welke wereld je bent, en waar je al een boost pakte (Wormgat)
  const paint = () => {
    const vis = on && !lost && (!had || hideAt > 0), txt = !vis ? '' : had ? '✓' : t(TXT[g[0]][1]) + (g[1] > 1 ? ' ' + n + '/' + g[1] : '');
    if (txt === shown) return; shown = txt;
    el.textContent = txt; el.classList.toggle('hide', !vis); el.classList.toggle('ok', vis && had);
  };
  const hit = () => { if (n < g[1]) { paint(); return; } had = true; hideAt = performance.now() + 2600; paint(); klaar(); };
  return {
    // active = een echte race van de speler zelf, met dit doel als opdracht van vandaag
    start(active) { on = !!g && !!active; n = 0; nu = 0; was.clear(); lost = had = inShort = false; hideAt = 0; shown = '?'; paint(); },
    stop() { on = false; hideAt = 0; shown = '?'; paint(); },
    ev(e) {
      if (!on || had) return;
      const k = g[0];
      if ([].concat(EV[k] || []).includes(e)) { n++; hit(); }
      else if (k === 'wereld') { if (e === 'pad' && !was.has(nu)) { was.add(nu); n = was.size; hit(); } }
      else if (k === 'short') { if (e === 'shortcut') inShort = true; else if (e === 'back') inShort = false; }
      else if (VOOR.includes(k) && e === 'buried') { lost = true; paint(); }   // bedolven: deze race niet meer (het vakje verdwijnt)
    },
    frame(p) {
      if (!on) return; nu = p.portaal || 0;
      if (hideAt && performance.now() > hideAt) { hideAt = 0; paint(); }
      if (!had && g[0] === 'short' && inShort && p.path === 0 && p.mode === 'race') { n = 1; hit(); }   // terug op de hoofdbaan: de shortcut is gehaald
    },
    // aan de finish: wie zijn achtervolger de hele weg voor bleef, heeft het nu pas gehaald
    finish(finished) { if (on && finished && !had && VOOR.includes(g[0]) && !lost) { n = 1; hit(); } on = false; hideAt = 0; paint(); },
    count: () => n,
  };
}
