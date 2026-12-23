// Doelen in free ride (17 dec, nice-to-have 3). Free ride blijft rust: een doel is een uitnodiging, nooit een opdracht met een klok.
// Drie tegelijk uit een vaste lijst; wat je haalt, wordt bij je volgende vertrek vervangen door het volgende van de lijst. Er is geen "mislukt":
// een doel dat niet lukt, blijft gewoon staan. Alles telt binnen één rit. Elk doel geeft punten voor de winkel (geen sterren van het pad);
// wie de hele lijst ooit gehaald heeft, krijgt een gouden spoor achter zijn slee. Daarna komen de doelen terug, alleen nog voor punten.
// Gemeten met een rijder die vlokjes volgt en over sneeuwlippen springt (test/vrij.mjs): een nette rijder pakt 100 tot 110 van de 257 vlokjes,
// een slordige 57 tot 100 (vandaar 80 als hoogste vlokkendoel); 3 tot 6 hele slierten, 11 tot 19 sprongen, 3 tot 8 tricks, langste vlucht 1,4 s,
// 13 s aan één stuk boven 100 km/u. De vijf kristallen liggen om en om links en rechts, minstens 500 m uit elkaar: genoeg om over te steken.
// Bewaard per toestel: sleerace.vrij = { act: [id, id, id], klaar: [id…] (gehaald, wacht op vervanging), next, done: { id: aantal keer }, owe: punten, goud }.
import { t, dec } from './i18n.js';

// [id, soort, aantal, punten]. De volgorde is de volgorde waarin ze aan de beurt komen: eerst makkelijk en gemengd, het lastigste achteraan.
export const POOL = [
  ['s40', 'ster', 40, 10], ['j6', 'lip', 6, 10], ['ch1', 'chalet', 0, 15], ['l1', 'sliert', 1, 10], ['t2', 'trick', 2, 10],
  ['p2', 'plaat', 2, 10], ['g2', 'groot', 2, 15], ['v8', 'snel', 8, 15], ['s60', 'ster', 60, 15], ['rand', 'rand', 2, 15],
  ['a13', 'lucht', 1.3, 15], ['l3', 'sliert', 3, 15], ['ch2', 'chalet', 1, 15], ['j12', 'lip', 12, 20], ['nc', 'heel', 1, 20],
  ['t5', 'trick', 5, 20], ['g5', 'groot', 5, 20], ['s80', 'ster', 80, 20],
];
const SNEL = 100;        // km/u voor het doel "snel"
const RAND = 6, CHALET = 12, CHALET_S = 45;   // zo dicht bij de bosrand (m); zo dicht bij de rand ter hoogte van de chalet, en zo ver ervoor of erna
// soort -> [volle zin, kort (voor een smal vakje)]
const TXT = {
  ster: ['Pak {0} sneeuwvlokjes in één rit', '{0} vlokjes'], lip: ['Spring over {0} sneeuwlippen', '{0} sneeuwlippen'],
  sliert: ['Pak {0} hele slierten van 9 vlokjes', '{0} hele slierten'], sliert1: ['Pak een hele sliert van 9 vlokjes', 'Een hele sliert'],
  trick: ['Doe {0} tricks op een sneeuwlip', '{0} tricks'], plaat: ['Rij over {0} boostplaten', '{0} boostplaten'],
  snel: ['Blijf {0} seconden boven {1} km/u', '{0} s boven {1}'], rand: ['Raak de bosrand links en rechts', 'Beide bosranden'],
  lucht: ['Blijf {0} seconden in de lucht', '{0} s in de lucht'], heel: ['De hele kom zonder crash', 'Zonder crash'],
  groot: ['Vind {0} kristallen aan de bosrand', '{0} kristallen'],
  chalet0: ['Rij vlak langs een chalet links', 'Chalet links'], chalet1: ['Rij vlak langs de chalet rechts', 'Chalet rechts'],
};
const ICO = {   // kleine tekeningetjes, 24 x 24
  vlok: '<path d="M12 1.800v20.400M3.200 6.900l17.600 10.200M3.200 17.100l17.600-10.200M8.800 3.600L12 6.800l3.200-3.200M8.800 20.400l3.200-3.200 3.200 3.200M3 11.300l4.400-1.200-1.200-4.400M21 12.700l-4.400 1.200 1.200 4.400M6.200 18.300l1.200-4.400L3 12.700M17.800 5.700l-1.200 4.400 4.400 1.200" fill="none" stroke="#c4ecff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>',
  kris: '<path fill="#5fdcff" d="M12 1.500l7 7.500-7 13.500L5 9z"/>',
  lip: '<path d="M2 20h20v-2.500c-4 0-6.500-2-8.500-6.500-.5 5-4.500 8.500-11.500 9z"/><path d="M15 6.500l5-3-1 5.500z"/>',
  huis: '<path d="M12 3l9.500 8h-2.500v9h-5v-5.500h-4V20H5v-9H2.500z"/>',
  flits: '<path d="M13.500 2L5 13.500h5.500L9.500 22 19 9.500h-6z"/>',
  boom: '<path d="M12 2l5 7h-2.500l4 6h-3l3.500 5H13v2h-2v-2H5l3.500-5h-3l4-6H7z"/>',
  hart: '<path d="M12 21C5 15.500 2.500 12 2.500 8.500 2.500 5.500 4.800 3.500 7.300 3.500c1.900 0 3.700 1 4.700 2.700 1-1.700 2.800-2.700 4.700-2.700 2.500 0 4.800 2 4.800 5 0 3.500-2.500 7-9.500 12.500z"/>',
};
const ICON_OF = { ster: 'vlok', sliert: 'vlok', groot: 'kris', lip: 'lip', trick: 'lip', lucht: 'lip', plaat: 'flits', snel: 'flits', rand: 'boom', chalet: 'huis', heel: 'hart' };
export const icon = (soort) => `<svg class="vi" viewBox="0 0 24 24" aria-hidden="true">${ICO[ICON_OF[soort]] || ICO.vlok}</svg>`;
const BY = Object.fromEntries(POOL.map((g) => [g[0], g]));
export function goalText(id, kort) {
  const g = BY[id]; if (!g) return '';
  const [, soort, n] = g, key = soort === 'chalet' ? 'chalet' + n : soort === 'sliert' && n === 1 ? 'sliert1' : soort;
  return t(TXT[key][kort ? 1 : 0], soort === 'lucht' ? dec(n) : n, SNEL);
}
export const goalPts = (id) => (BY[id] ? 1 : 0);   // 22 dec: een doel is één kristal waard, de eerste keer (kristal.js); geen winkelpunten meer
export const goalIcon = (id) => icon(BY[id] ? BY[id][1] : 'ster');

const KEY = 'sleerace.vrij';
// heeft dit toestel het gouden spoor (alle doelen ooit gehaald)? Ook voor de gewone races: daar rijd je er ook mee.
export function goudSpoor(store = localStorage) { try { return !!JSON.parse(store.getItem(KEY)).goud; } catch (e) { return false; } }
function load(store) {
  let o = null; try { o = JSON.parse(store.getItem(KEY)); } catch (e) { /* kapot of geen opslag */ }
  if (!o || typeof o !== 'object') o = {};
  const act = Array.isArray(o.act) ? o.act.filter((id) => BY[id]) : [];
  const s = { act, klaar: Array.isArray(o.klaar) ? o.klaar.filter((id) => act.includes(id)) : [], next: Number.isInteger(o.next) && o.next >= 0 ? o.next : 0, done: o.done && typeof o.done === 'object' ? o.done : {}, owe: Number(o.owe) > 0 ? Number(o.owe) : 0, goud: !!o.goud };
  // altijd drie verschillende doelen: aanvullen met de volgende van de lijst
  for (let guard = 0; s.act.length < 3 && guard < POOL.length * 2; guard++) { const id = POOL[s.next % POOL.length][0]; s.next++; if (!s.act.includes(id)) s.act.push(id); }
  return s;
}

// Eén toestel. store = localStorage (of iets dat erop lijkt, voor de tests); W = de free ride-wereld (voor de chalets).
export function createVrij(W, store = localStorage) {
  let S = load(store), on = false, fresh = [], allNow = false;
  // tellers van deze rit
  let lips = 0, tricks = 0, pads = 0, lines = 0, fast = 0, fastBest = 0, air = 0, left = false, right = false, chalet = [false, false];
  const save = () => { try { store.setItem(KEY, JSON.stringify(S)); } catch (e) { /* geen opslag: dan telt het alleen deze keer */ } };
  // gehaalde doelen vervangen door de volgende van de lijst (bij het vertrek en na het eindscherm)
  function rotate() {
    if (!S.klaar.length) return false;
    for (const id of S.klaar) {
      const k = S.act.indexOf(id); if (k < 0) continue;
      for (let guard = 0; guard < POOL.length * 2; guard++) { const nid = POOL[S.next % POOL.length][0]; S.next++; if (!S.act.includes(nid)) { S.act[k] = nid; break; } }
    }
    S.klaar = []; save(); return true;
  }
  const value = (id, p, R) => {   // hoe ver je in deze rit staat: [nu, nodig]
    const [, soort, n] = BY[id];
    if (soort === 'ster') return [R.starN || 0, n];
    if (soort === 'sliert') return [lines, n];
    if (soort === 'groot') return [R.bigN || 0, n];
    if (soort === 'lip') return [lips, n];
    if (soort === 'trick') return [tricks, n];
    if (soort === 'plaat') return [pads, n];
    if (soort === 'snel') return [Math.min(n, Math.floor(fastBest + 1e-6)), n];
    if (soort === 'lucht') return [air >= n ? 1 : 0, 1];
    if (soort === 'rand') return [(left ? 1 : 0) + (right ? 1 : 0), 2];
    if (soort === 'chalet') return [chalet[n] ? 1 : 0, 1];
    return [0, 1];   // heel: pas aan de finish
  };
  function hit(id) {
    if (S.klaar.includes(id)) return;
    S.klaar.push(id); S.done[id] = (S.done[id] || 0) + 1; if (S.done[id] === 1) S.owe += goalPts(id); fresh.push(id);   // na de hele lijst (gouden spoor) geven doelen geen punten meer (Andy 17 dec: free ride was een te makkelijke puntenbron)
    if (!S.goud && POOL.every((g) => S.done[g[0]] > 0)) { S.goud = true; allNow = true; }
    save();
  }
  return {
    // de drie doelen van nu: { id, tekst, kort, icon, punten, klaar (gehaald, wordt vervangen), n, need }
    list(p, R) { return S.act.map((id) => { const v = p && R && on ? value(id, p, R) : [0, 0]; return { id, text: goalText(id), kort: goalText(id, true), icon: goalIcon(id), pts: S.done[id] > (S.klaar.includes(id) ? 1 : 0) ? 0 : goalPts(id), klaar: S.klaar.includes(id), n: v[0], need: v[1] }; }); },
    goud: () => S.goud,
    doneCount: () => POOL.filter((g) => S.done[g[0]] > 0).length,
    // een rit begint. active = de speler rijdt zelf (niet de stuurautomaat).
    start(active) { rotate(); on = !!active; fresh = []; allNow = false; lips = tricks = pads = lines = 0; fast = fastBest = air = 0; left = right = false; chalet = [false, false]; },
    // gebeurtenissen van de eigen slee
    ev(e) { if (!on) return; if (e === 'jump') lips++; else if (e === 'trickland') tricks++; else if (e === 'pad') pads++; else if (e === 'starline') lines++; },
    // elke rekenstap: p = de eigen slee, R = de race, F = de piste onder de slee (wl, wr). Geeft de doelen terug die nu net gehaald zijn (meestal niets).
    step(p, R, F, dt) {
      if (!on || p.mode === 'grid') return null;
      if (p.mode === 'race' && p.v * 3.6 >= SNEL) { fast += dt; if (fast > fastBest) fastBest = fast; } else fast = 0;   // aan één stuk
      air = p.air ? air + dt : 0;
      if (p.mode === 'race' && p.path === 0 && F) {
        if (p.d - F.wl < RAND) left = true; if (F.wr - p.d < RAND) right = true;
        for (const c of W.chalets || []) if (Math.abs(p.s - c.s) < CHALET_S && (c.side < 0 ? p.d - F.wl : F.wr - p.d) < CHALET) chalet[c.side < 0 ? 0 : 1] = true;   // elke chalet aan die kant telt
      }
      let got = null;
      for (const id of S.act) { if (S.klaar.includes(id) || BY[id][1] === 'heel') continue; const v = value(id, p, R); if (v[0] >= v[1]) { hit(id); (got || (got = [])).push(id); } }
      return got;
    },
    // de rit is voorbij (finish, of gestopt in de pauze: dan finished = false). Geeft terug wat er in deze rit gehaald is en wat er te betalen valt.
    end(p, finished) {
      if (on && finished && p && p.crashes === 0 && S.act.includes('nc')) hit('nc');
      const r = { fresh: fresh.map((id) => ({ id, kort: goalText(id, true), text: goalText(id), pts: S.done[id] === 1 ? goalPts(id) : 0, icon: goalIcon(id) })), pts: S.owe, goudNu: allNow, active: on };
      S.owe = 0; on = false; fresh = []; allNow = false; save(); rotate(); return r;
    },
    // punten die nog openstaan (de app ging dicht midden in een rit): één keer uitbetalen
    owed() { const n = S.owe; if (n) { S.owe = 0; save(); } return n; },
    state: () => JSON.parse(JSON.stringify(S)),
  };
}
