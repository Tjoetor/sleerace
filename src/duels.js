// Lopende uitdagingen (22 dec 2026). Andy: "De challenge waarmee ik bezig ben met Lars: nergens te zien."
// Tot dan bestond een uitdaging alleen zolang de link openstond. Nu onthoudt het spel ze (localStorage sleerace.duels, gaat mee met je account), en ze staan
// bij SAMEN: tegen wie, op welke piste, beide tijden en wie er aan zet is.
//   { k, p, tegen, hunT, hunId, mijnT, mijn: [ids van ritten die ik stuurde], klaarT, at }
//   tegen '' = verstuurd, nog niemand antwoordde. klaarT = de tijd van mij die de ander al kreeg (gedeeld, of via de server gemeld).
//   won = de rit (hunId) die ik al versloeg: elke rit van een vriend verslaan telt één keer. Stuurt hij een snellere terug, dan kan je opnieuw winnen.
// Met de server (sleddor-dev, src/duel.js) komt een antwoord vanzelf binnen: elke rit zegt op welke uitdaging hij antwoordt (op), en
// GET /api/duel/antwoorden?ids=a,b geeft wie er op jouw ritten antwoordde. Kent de server dat nog niet, dan loopt alles gewoon via de links.
// Ook wie trager was, antwoordt (25 dec): dan zie je dat je vriend het probeerde, met zijn tijd, en dat jij nog wint.
import { DUELS, duelsSamen } from './voegsamen.js';
import { zicht } from './melden.js';
const DAGEN = 60, sleutel = (p, naam) => p + ':' + String(naam || '').trim().toLowerCase();
const lees = () => { try { const l = JSON.parse(localStorage.getItem(DUELS)); return Array.isArray(l) ? l.filter((d) => d && d.k && d.p) : []; } catch (e) { return []; } };
const schrijf = (l) => { try { localStorage.setItem(DUELS, JSON.stringify(duelsSamen(l.filter((d) => Date.now() - (d.at || 0) < DAGEN * 864e5 || d.weg), []))); } catch (e) { /* geen opslag */ } };
export const alle = () => lees().filter((d) => !d.weg).map((d) => (d.tegen ? { ...d, tegen: zicht(d.tegen) } : d));   // de echte naam blijft bewaard, je ziet hem tenzij je hem verborg
export const zoek = (k) => alle().find((d) => d.k === k) || null;
function zet(k, f) { const l = lees(), i = l.findIndex((d) => d.k === k), d = { ...(i < 0 ? { k, mijn: [] } : l[i]) }; delete d.weg; f(d); d.at = Date.now(); if (i < 0) l.push(d); else l[i] = d; schrijf(l); return d; }
// weggehaald: blijft als leeg briefje staan, anders komt hij van een ander toestel gewoon terug
export function weg(k) { const l = lees(), d = l.find((x) => x.k === k); if (d) { for (const q of Object.keys(d)) if (!['k', 'p', 'mijn', 'hunT', 'hunId', 'won'].includes(q)) delete d[q]; d.weg = 1; d.at = Date.now(); schrijf(l); } }

// wie is er aan zet? 'race' = de ander is sneller; 'stuur' = jij bent sneller maar de ander weet het nog niet; 'wacht' = de ander is aan zet
export const beurt = (d) => (!d.hunT ? 'wacht' : !(d.mijnT < d.hunT) ? 'race' : d.klaarT === d.mijnT ? 'wacht' : 'stuur');
export const aanZet = () => alle().filter((d) => beurt(d) !== 'wacht').length;

// wie nog geen naam intikte, heet Iemand. Geeft hij zijn naam daarna toch, dan komt dezelfde rit nog eens binnen, met de naam erbij
export const naamloos = (n) => !n || /^(iemand|someone)$/i.test(String(n).trim());

// de rit van een vriend kwam binnen, via een link (link = true) of via de server. op = de rit van mij waarop die antwoordt; mijnT = mijn beste tijd op die piste
export function ontvang({ id, p, naam, t, op }, mijnT, link) {
  if (lees().some((d) => (d.mijn || []).includes(id))) return null;   // mijn eigen link
  const k = sleutel(p, naam), l = lees(), bron = op && l.find((d) => (d.mijn || []).includes(op)), wacht = l.find((d) => !d.weg && !d.tegen && d.p === p && (op ? (d.mijn || []).includes(op) : true)) || (naamloos(naam) ? null : l.find((d) => !d.weg && d.p === p && naamloos(d.tegen) && d.hunT === t));
  const was = l.find((d) => d.k === k); if (was && was.hunT && t >= was.hunT && !(was.weg && link)) return was.weg ? null : was;   // al gezien, of trager dan wat ik al wist
  if (wacht) schrijf(l.filter((d) => d !== wacht));   // op de verstuurde uitdaging is geantwoord: die rij krijgt nu een naam
  return zet(k, (d) => {
    d.p = p; d.tegen = naam; d.hunT = t; d.hunId = id;
    if (wacht) { d.mijn = [...new Set([...(d.mijn || []), ...(wacht.mijn || [])])].slice(-6); d.klaarT = wacht.klaarT; if (wacht.won && wacht.hunId) d.won = wacht.won === wacht.hunId ? id : wacht.won; }
    else if (bron && !d.klaarT) d.klaarT = bron.klaarT;   // nog iemand die op dezelfde link antwoordt: hij reed tegen die rit, dus hij kent mijn tijd
    if (op && !(d.mijn || []).includes(op)) d.mijn = [...(d.mijn || []), op].slice(-6);
    if (mijnT) d.mijnT = d.mijnT ? Math.min(d.mijnT, mijnT) : mijnT;
    if (!link && d.mijnT < t) d.won = id;   // hij was trager dan ik: daar valt niets meer aan te winnen
  });
}
// ik reed een betere tijd op deze piste: geldt voor al mijn uitdagingen daar. Geeft wie ik daarmee voorbijga; nieuw = die rit van hem versla ik voor het eerst
const telt = (x) => { if (!x.hunId || x.won === x.hunId) return false; x.won = x.hunId; return true; };
export function gereden(p, t) {
  const voorbij = [];
  for (const d of alle()) if (d.p === p && d.tegen && !(d.mijnT <= t)) { let nieuw = false; const nu = zet(d.k, (x) => { x.mijnT = t; if (t < x.hunT) nieuw = telt(x); }); if (t < nu.hunT) voorbij.push({ ...nu, nieuw }); }
  return voorbij;
}
// ik versloeg de rit van een vriend die meereed, ook al was het niet mijn beste tijd ooit. true = voor het eerst
export function wint(k) { const d = zoek(k); if (!d || !telt({ ...d })) return false; zet(k, telt); return true; }
// mijn rit staat op de server onder dit id. klaar = de ander weet het (link gedeeld, of de server meldt het)
export function verstuurd(k, p, id, t, klaar) {
  return zet(k || sleutel(p, ''), (d) => { d.p = p; d.tegen = d.tegen || ''; d.mijnT = d.mijnT ? Math.min(d.mijnT, t) : t; if (id && !(d.mijn || []).includes(id)) d.mijn = [...(d.mijn || []), id].slice(-6); if (klaar) d.klaarT = t; });
}
export const mijnIds = () => [...new Set(lees().flatMap((d) => d.mijn || []))].slice(-40);
