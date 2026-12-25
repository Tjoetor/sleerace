// Twee kopieën van dezelfde speler samenvoegen (22 dec 2026). Andy: "En ik heb weer mijn mannetje moeten aanpassen."
// Op iPhone bewaren het icoon op het beginscherm en de browser (waar een WhatsApp-link opent) hun gegevens elk apart. Met een account komen ze samen,
// maar tot nu toe overschreef het toestel dat het laatst openging gewoon alles. Nu: per sleutel de nieuwste, en wat je verdiende telt van beide kanten.
//   a = dit toestel, b = de server, elk { sleutel: tekst }. 'sleerace.tijden' = { sleutel: wanneer laatst veranderd }, ook voor wat gewist werd.
//   serverNieuwer: de server kreeg intussen iets van een ander toestel; bij gelijke (of onbekende) tijd wint dan de server.
import { cleanShop, samenShop } from './shop.js';
import { padSamen } from './pad.js';
import { vanOud } from './padoud.js';
import { keuzeVan, volg, allesOpen } from './padkeuze.js';
export const TIJDEN = 'sleerace.tijden', DUELS = 'sleerace.duels';
const PAD = 'sleerace.pad';
const json = (s) => { try { return JSON.parse(s); } catch (e) { return undefined; } };
const obj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const perStuk = (f) => (a, b) => { const o = { ...a }; for (const k in b) o[k] = k in o ? f(o[k], b[k]) : b[k]; return o; };
const max = (x, y) => (typeof x === 'number' && typeof y === 'number' ? Math.max(x, y) : x), min = (x, y) => (typeof x === 'number' && typeof y === 'number' ? Math.min(x, y) : x);
const uniek = (a, b) => [...new Set([...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])])];
// de lopende uitdagingen: één per vriend en piste, de nieuwste stand telt
export function duelsSamen(a, b) {
  const m = new Map(); for (const d of [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])]) { if (!d || !d.k) continue; const o = m.get(d.k); if (!o || (d.at || 0) > (o.at || 0)) m.set(d.k, d); }
  return [...m.values()].sort((x, y) => (y.at || 0) - (x.at || 0)).slice(0, 20);
}
// de weekcompetitie (competitie.js): de nieuwste week met de meeste punten; je divisie komt van het toestel dat de laatste uitslag kreeg, en een uitslag krijg je maar één keer
function weekStand(a, b) {
  const l = (a.w || '') > (b.w || '') || (a.w === b.w && (a.n | 0) >= (b.n | 0)) ? a : b, q = l === a ? b : a, af = (a.af || '') > (b.af || '') ? a.af : b.af || '', v = (a.af || '') === (b.af || '') ? l : (a.af || '') > (b.af || '') ? a : b, w = v === l ? q : l;
  return { ...l, af, d: v.d | 0, g: v.w === l.w ? v.g || (w.w === l.w && w.d === v.d ? w.g : 0) || 0 : 0, oud: [l.oud, q.oud].find((x) => x && x.w > af) || null, hoog: Math.max(a.hoog | 0, b.hoog | 0), win: Math.max(a.win | 0, b.win | 0) };
}
const WINST = {   // wat je verdiende gaat nooit verloren
  'sleerace.records2': perStuk(min), 'sleerace.bekers': perStuk(min), 'sleerace.gereden': perStuk(max), 'sleerace.coach': perStuk(max),
  'sleerace.kristal': perStuk((x, y) => x | y), 'sleerace.doelen': perStuk((x, y) => (Array.isArray(x) && Array.isArray(y) ? x.map((v, i) => v || y[i] || 0) : x)),
  'sleerace.stickers': perStuk(max), 'sleerace.bazen': perStuk(max), 'sleerace.goudberg': perStuk(max), 'sleerace.expeditie': perStuk(max), 'sleerace.samen': perStuk(max), 'sleerace.kisten': perStuk(max), 'sleerace.medailles': perStuk(max), 'sleerace.wie': perStuk((x) => x),
  'sleerace.laatst': perStuk((x, y) => (x && y && typeof x === 'object' && typeof y === 'object' ? { w: Math.max(x.w | 0, y.w | 0), b: Math.min(x.b || 99, y.b || 99) } : max(x, y))), 'sleerace.geheim': perStuk(max), 'sleerace.boekprijs': perStuk(max),
  // het dagelijkse rad: wie het laatst draaide, heeft de juiste reeks (ook als het andere toestel daarna nog iets bewaarde); wat je ooit haalde, blijft
  'sleerace.rad': (a, b) => { const l = (a.d | 0) > (b.d | 0) || (a.d | 0) === (b.d | 0) && (a.r | 0) >= (b.r | 0) ? a : b, o = { ...l }; for (const k of ['b', 't', 'g']) o[k] = Math.max(a[k] | 0, b[k] | 0); return o; },
  // de uitslag van de piste van gisteren: de nieuwste dag telt, en op welk toestel je ze ook zag: gezien is gezien
  'sleerace.dagstand': (a, b) => ((a.d | 0) !== (b.d | 0) ? ((a.d | 0) > (b.d | 0) ? a : b) : { ...a, ...(a.op || b.op ? { op: 1 } : {}) }),
  'sleerace.comp': weekStand,
  'sleerace.pad': padSamen,   // wat op één van beide toestellen open is, blijft open
  'sleerace.prijzen': (a, b) => ({ won: { ...(b.won || {}), ...(a.won || {}) }, n: perStuk(max)(a.n || {}, b.n || {}), p: uniek(a.p, b.p) }),
};
const GETAL = new Set(['sleerace.medaille', 'sleerace.trickrecord']);

export function voegSamen(a, b, serverNieuwer) {
  // koos je op één toestel om het gewone pad te volgen (padkeuze.js), dan gaat op de kopie van het andere eerst hetzelfde op slot: anders kwam alles bij het samenvoegen terug
  const ka = keuzeVan(a), kb = keuzeVan(b); if (ka[1] === 'volg' && ka[0] > kb[0]) b = volg(b, ka[0]); else if (kb[1] === 'volg' && kb[0] > ka[0]) a = volg(a, kb[0]);
  const ta = json(a[TIJDEN]) || {}, tb = json(b[TIJDEN]) || {}, uit = {}, tijd = {};
  const regels = (a['sleerace.openingen'] || '') === (b['sleerace.openingen'] || '');   // tijden van vóór de nieuwe openingen niet terughalen
  for (const k of new Set([...Object.keys(a), ...Object.keys(b), ...Object.keys(ta), ...Object.keys(tb)])) {
    if (k === TIJDEN) continue;
    const x = ta[k] || 0, y = tb[k] || 0, va = a[k], vb = b[k]; if (x || y) tijd[k] = Math.max(x, y);
    let v = x > y ? va : y > x ? vb : va === undefined ? vb : vb === undefined ? va : serverNieuwer ? vb : va;
    if (va !== undefined && vb !== undefined && va !== vb) {
      const ja = json(va), jb = json(vb);
      if (k === 'sleerace.records2' && !regels) v = (Number(a['sleerace.openingen']) || 0) > (Number(b['sleerace.openingen']) || 0) ? va : vb;
      else if (WINST[k] && obj(ja) && obj(jb)) v = JSON.stringify(WINST[k](ja, jb));
      else if (GETAL.has(k)) v = String(Math.max(Number(va) || 0, Number(vb) || 0));
      else if (k === DUELS) v = JSON.stringify(duelsSamen(ja, jb));
      else if (k === 'sleerace.dev') v = vb;   // één speler = één rij in de ranking
      else if (k.startsWith('sleerace.winkel.') && obj(ja) && obj(jb)) { const w = samenShop(cleanShop(ja), cleanShop(jb)); if ((ja.t || 0) !== (jb.t || 0) || w.k.length > Math.max((ja.k || []).length, (jb.k || []).length)) v = JSON.stringify({ ...w, a: cleanShop(v === va ? ja : jb).a }); }   // wie het meest verdiende, heeft de juiste winkel; wat je ergens kocht, blijft (samenShop in shop.js)
    }
    if (v !== undefined) uit[k] = v;
  }
  // een kopie van vóór het pad met sterren (23 dec): wat toen open was, blijft open. Zo verliest ook wie op een nieuw toestel inlogt niets
  if (a[PAD] || b[PAD]) { const oud = [a, b].filter((o) => !o[PAD]).map((o) => vanOud((k) => json(o[k]))).find(Boolean); if (oud) uit[PAD] = JSON.stringify(padSamen(json(uit[PAD]), oud)); }
  if (Object.keys(tijd).length) uit[TIJDEN] = JSON.stringify(tijd);
  return uit;
}
export const padOpenen = (o, nu) => allesOpen(o, nu, (k, a, b) => (WINST[k] ? WINST[k](a, b) : { ...b, ...a }));   // alles open, met wat er op slot ging terug erbij (padkeuze.js)
// zijn twee kopieën inhoudelijk gelijk? (de volgorde binnen een samengevoegde lijst telt niet)
const norm = (s) => { const o = json(s); return obj(o) ? JSON.stringify(Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]))) : s; };
export const verschil = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k] && (a[k] === undefined || b[k] === undefined || norm(a[k]) !== norm(b[k])));
