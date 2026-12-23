// Het pad (stap 5, 17 dec): per piste 3 sterren. Ster 1 = eindig in de top 3, ster 2 = het pistedoel (iets wat je kan tellen en dat bij die piste
// hoort, zodat je de piste leert rijden), ster 3 = win de race. Elke race op die piste telt: solo, beker, online, elk niveau. Free ride doet niet mee.
// Bewaard per toestel in localStorage: sleerace.doelen = { piste: [1, 0, 1] }. Gemeten met de stuurautomaat (/home/user/work/kansen.mjs): van elk
// pistedoel zijn er per race minstens anderhalf keer zoveel kansen als nodig.
import { t } from './i18n.js';
import { isGoud, MUNT_DOEL } from './goud.js';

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
  kerst: ['item', 5], maan: ['trick', 3], snoep: ['veer', 3], spook: ['boost', 4],   // 22 dec: de Toverberg
};
const doelVan = (id) => GOALS[id] || (isGoud(id) ? ['munt', MUNT_DOEL] : null);   // een gouden piste: raap genoeg munten op
// soort -> [volle zin, kort voor de teller tijdens de race, kort voor het eindscherm]; EV = de gebeurtenis van de slee die telt
const TXT = {
  munt: ['Pak {0} munten', 'MUNTEN', '{0} munten'],
  pad: ['Rij over {0} boostplaten', 'BOOSTPLATEN', '{0} boostplaten'], short: ['Neem de shortcut', 'SHORTCUT', 'Shortcut'],
  boost: ['Maak {0} voetslip-boosts', 'BOOSTS', '{0} boosts'], item: ['Pak {0} items', 'ITEMS', '{0} items'],
  lawine: ['Blijf de lawine voor', 'LAWINE VOOR', 'Lawine voor'], draft: ['Rij {0} keer in de slipstream', 'SLIPSTREAM', '{0}x slipstream'],
  surf: ['Surf {0} duinen', 'SURFEN', '{0}x surfen'], brug: ['Kies {0} echte bruggen', 'BRUGGEN', '{0} bruggen'], wissel: ['Neem {0} wissels', 'WISSELS', '{0} wissels'], stuiter: ['Bots {0} keer', 'BOTSEN', '{0}x botsen'], pluk: ['Pluk {0} trossen ballonnen', 'BALLONNEN', '{0}x ballonnen'],
  blaas: ['Laat je {0} keer de lucht in blazen', 'KANONNEN', '{0}x geblazen'], wolk: ['Spring op {0} wolken', 'WOLKEN', '{0} wolken'], kegel: ['Ram {0} pinguïns omver', 'PINGUÏNS', '{0} pinguïns'], schots: ['Land op {0} ijsschotsen', 'SCHOTSEN', '{0} schotsen'], onder: ['Rij {0} keer onder een mammoet door', 'MAMMOETEN', '{0} mammoeten'], taxi: ["Spring op {0} taxi's", "TAXI'S", "{0} taxi's"], schip: ['Land op {0} drakenschepen', 'SCHEPEN', '{0} schepen'],
  vang: ['Vang {0} bananen', 'BANANEN', '{0} bananen'], los: ['Laat {0} keer los in de ring', 'IN DE RING', '{0}x in de ring'], nek: ['Rij {0} keer over of onder een langnek', 'LANGNEKKEN', '{0} langnekken'], stroom: ['Pak {0} keer de stroomversnelling', 'STROOM', '{0}x stroom'], bres: ['Rij door {0} muren die openspringen', 'NIEUWE WEGEN', '{0} nieuwe wegen'],
  hoos: ['Vlieg {0} keer mee met een stofhoos', 'STOFHOZEN', '{0} stofhozen'], sluis: ['Rij {0} keer net onder een luik door', 'LUIKEN', '{0} luiken'], ufo: ['Kies de groene straal', 'GROENE STRAAL', 'Groene straal'],
  curl: ['Kegel {0} curlingstenen weg', 'STENEN', '{0} stenen'], ster: ['Vang {0} sterren', 'STERREN', '{0} sterren'], golf: ['Blijf het water de hele weg voor', 'BLIJF HET WATER VOOR', 'Water voor'], bumper: ['Raak {0} bumpers of flippers', 'BUMPERS', '{0} bumpers'], bot: ['Rij {0} botten omver', 'BOTTEN', '{0} botten'], wereld: ['Rij in {0} werelden over een boostplaat', 'WERELDEN', '{0} werelden'],
  veer: ['Spring op {0} trampolines', 'TRAMPOLINES', '{0} trampolines'], trick: ['Doe {0} tricks', 'TRICKS', '{0} tricks'], jager: ['Blijf hem de hele weg voor', 'BLIJF HEM VOOR', 'Hem voor'], rakel: ['Scheer {0} keer rakelings langs iets', 'RAKELINGS', '{0}x rakelings'], beuk: ['Beuk {0} dingen omver', 'BEUKEN', '{0}x beuken'], push: ['Duw {0} keer een slee opzij', 'DUWEN', '{0}x duwen'],
};
const EV = { munt: 'goudmunt', pad: 'pad', boost: 'boost', item: 'item', draft: 'draft', trick: 'trickland', push: 'push', veer: 'veer', rakel: ['rakel', 'rakel2'], beuk: ['beuk', 'dier'], surf: 'surf', brug: 'brug', wissel: 'wissel', stuiter: 'stuiter', pluk: 'pluk', blaas: 'veer', wolk: ['veer', 'vlot'], kegel: ['beuk', 'dier'], schots: 'vlot', onder: 'onder', taxi: 'veer', schip: 'vlot', vang: 'vang', los: ['los1', 'los2'], nek: ['nek', 'onder'], stroom: 'stroom', bres: 'bres', hoos: 'hoos', sluis: 'sluis', ufo: 'ufo', curl: ['beuk', 'dier'], ster: 'pluk', bumper: ['bumper', 'flip'], bot: ['beuk', 'dier'] };
const VOOR = ['lawine', 'jager', 'golf'];   // blijf je achtervolger voor: beslist aan de finish
const KEY = 'sleerace.doelen';
const load = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };
export const MAX = Object.keys(GOALS).length * 3;
export const starsOf = (id) => { const a = load()[id]; return [0, 1, 2].map((k) => !!(a && a[k])); };
export const totalStars = () => { const o = load(); let n = 0; for (const id in GOALS) for (let k = 0; k < 3; k++) if (o[id] && o[id][k]) n++; return n; };
function give(id, k) { const o = load(), a = Array.isArray(o[id]) ? o[id] : [0, 0, 0]; if (a[k]) return false; a[k] = 1; o[id] = a; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* geen opslag */ } return true; }
// tekst van doel k (0, 1, 2) op piste id; kort = voor een smal vakje
export function goalText(id, k, kort) {
  if (k === 0) return kort ? t('Top 3') : t('Eindig in de top 3');
  if (k === 2) return kort ? t('Winnen') : t('Win de race');
  const g = doelVan(id); return g ? t(TXT[g[0]][kort ? 2 : 0], g[1]) : '';
}
export const STAR = (on) => `<svg class="ster${on ? ' on' : ''}" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l5.900 12.600 13.600 1.700-10 9.500 2.600 13.600L24 34.700 11.900 41.400l2.600-13.600-10-9.500 13.600-1.700z"/></svg>`;

// Eén race volgen. el = het vakje met de teller (alleen te zien zolang je het pistedoel nog niet hebt); snd = geluid.
export function createGoals({ piste, el, snd }) {
  const g = doelVan(piste); let on = false, n = 0, had = false, lost = false, inShort = false, fresh = [], hideAt = 0, shown = '', nu = 0; const was = new Set();   // nu, was: in welke wereld je bent, en waar je al een boost pakte (Wormgat)
  const paint = () => {
    const vis = on && !lost && (!had || hideAt > 0), txt = !vis ? '' : had ? '★ ✓' : '★ ' + t(TXT[g[0]][1]) + (g[1] > 1 ? ' ' + n + '/' + g[1] : '');
    if (txt === shown) return; shown = txt;
    el.textContent = txt; el.classList.toggle('hide', !vis); el.classList.toggle('ok', vis && had);
  };
  const hit = () => { if (n < g[1]) { paint(); return; } had = true; if (give(piste, 1)) fresh.push(1); hideAt = performance.now() + 2600; paint(); if (snd) snd.ev('starline'); };
  return {
    has: !!g,
    // active = een echte race van de speler zelf (niet de stuurautomaat, niet free ride)
    start(active) { on = !!g && !!active; n = 0; nu = 0; was.clear(); lost = false; inShort = false; fresh = []; hideAt = 0; had = on && starsOf(piste)[1]; shown = '?'; paint(); },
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
    // aan de finish: plaats in het veld (alleen wie echt binnen is). Geeft terug wat je nu hebt en wat nieuw is in deze race.
    finish(place, finished) {
      if (on && finished) {
        if (!had && VOOR.includes(g[0]) && !lost) { n = 1; hit(); }
        if (place <= 3 && give(piste, 0)) fresh.push(0);
        if (place === 1 && give(piste, 2)) fresh.push(2);
      }
      const r = { now: starsOf(piste), fresh: fresh.slice(), active: on }; on = false; hideAt = 0; paint(); return r;
    },
    count: () => n,
  };
}
