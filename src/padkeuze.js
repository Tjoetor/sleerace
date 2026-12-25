// Het gewone pad volgen (25 dec 2026, Andy: "Ik zou eigenlijk het traject willen volgen zoals het voorzien is ... Als ik het beu ben, zal ik wel zeggen om alles open te zetten").
// Wie al speelde voor er een pad was (padoud.js), hield alles open wat hij ooit reed: open en gesloten stonden door elkaar. Zo iemand kan bij Instellingen kiezen:
//   volg = de eerste berg blijft zoals hij is, de rest gaat op slot en opent met sterren, net als bij een nieuwe speler. Munten, sleeën, beste tijden en prijzen blijven.
//   open = alles open, met alles wat hij toen al had.
// Wat op slot ging, staat in sleerace.padwas en komt met 'open' helemaal terug. sleerace.pad.keuze = [wanneer, 'volg' | 'open']: bij twee toestellen telt de laatste keuze (voegsamen.js).
// Alles hier werkt op een gewoon object { sleutel: tekst }, zodat het ook op de kopie van de server past.
import { CUPS, PISTES } from './beker.js';
import { PAD } from './pad.js';
import { gewoon, isGoud } from './goud.js';
const P = 'sleerace.pad', WAS = 'sleerace.padwas', EERSTE = CUPS[0];
const json = (s) => { try { const o = JSON.parse(s); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch (e) { return null; } };
const anders = (id) => (isGoud(id) || PISTES.includes(id)) && !EERSTE.pistes.includes(gewoon(id));   // een piste (of haar gouden versie) van een andere berg
const berg = (id) => id !== EERSTE.id;
// wat er per sleutel weg moet: geeft true voor wat op slot gaat
const WEG = { 'sleerace.doelen': anders, 'sleerace.medailles': anders, 'sleerace.gereden': anders, 'sleerace.bazen': berg, 'sleerace.baasv': berg, 'sleerace.bekers': berg, 'sleerace.goudberg': berg };
export const keuzeVan = (o) => { const p = json(o[P]), k = p && p.keuze; return Array.isArray(k) && k[0] > 0 ? k : [0, '']; };

export function volg(o, nu) {
  const uit = { ...o }, was = {}, rec = { ...json(o['sleerace.records']), ...json(o['sleerace.records2']) }, ger = { ...json(o['sleerace.gereden']) };
  for (const id of EERSTE.pistes) if (rec[id]) ger[id] = ger[id] || 1;   // de eerste berg: ook wat enkel als beste tijd bewaard was, blijft gereden
  if (Object.keys(ger).length) uit['sleerace.gereden'] = JSON.stringify(ger);
  for (const k in WEG) {
    const x = json(uit[k]); if (!x) continue; const hou = {}, weg = {};
    for (const id in x) (WEG[k](id) ? weg : hou)[id] = x[id];
    if (Object.keys(weg).length) { was[k] = weg; uit[k] = JSON.stringify(hou); }
  }
  const b = json(o['sleerace.beker']); if (b && b.cup !== EERSTE.id) uit['sleerace.beker'] = 'null';   // een beker van een andere berg loopt niet verder
  const p = json(o[P]) || {}, d = json(uit['sleerace.doelen']) || {}, m = json(uit['sleerace.medailles']) || {};
  const ster = [...new Set([...Object.keys(d), ...Object.keys(m)])].reduce((n, id) => { const a = Array.isArray(d[id]) ? d[id] : []; return n + !!(a[0] || a[2]) + !!a[2] + !!(m[id] >= 3 || a[1]); }, 0);   // zoals starsOf in doelen.js
  // wat met je sterren al open is, heb je gezien; de rest zie je opengaan. VANDAAG (rad en dagpiste) blijft open: dat is je dagreeks
  uit[P] = JSON.stringify({ v: 1, berg: {}, zag: [...new Set(['uitleg', 'vandaag', ...(p.zag || []).filter((id) => !PAD.some((q) => q.id === id)), ...PAD.filter((q) => q.n <= ster).map((q) => q.id)])], mis: {}, d1: p.d1 || 20261201, keuze: [nu, 'volg'] });
  if (Object.keys(was).length) uit[WAS] = JSON.stringify(was);
  return uit;
}
// samen(sleutel, a, b) voegt twee standen van dezelfde sleutel samen (voegsamen.js)
export function allesOpen(o, nu, samen) {
  const uit = { ...o }, was = json(o[WAS]) || {}, p = json(o[P]) || {};
  for (const k in was) if (WEG[k]) uit[k] = JSON.stringify(json(uit[k]) ? samen(k, json(uit[k]), was[k]) : was[k]);
  uit[P] = JSON.stringify({ ...p, v: 1, oud: 1, ster: 1, berg: Object.fromEntries(CUPS.filter((c) => !c.sterren).map((c) => [c.id, 2])), zag: [...new Set([...(p.zag || []), ...PAD.map((q) => q.id)])], mis: p.mis || {}, keuze: [nu, 'open'] });
  delete uit[WAS]; return uit;
}
