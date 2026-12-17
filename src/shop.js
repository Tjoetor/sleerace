// Winkel (8 dec 2026): punten verdienen met racen en er onderdelen mee kopen voor je slee, je boots en je hoofd.
// Elk onderdeel is een ruil: iets wordt beter, iets anders slechter. Zo wint niet wie het meest speelt, en blijven online races eerlijk.
// Je draagt één onderdeel per soort. Het eerste van elke soort heb je al en doet niets.
// mul: vermenigvuldigers voor waarden uit tune.js (alleen voor je eigen slee; elk toestel rekent zijn eigen slee uit, dus online werkt het vanzelf).
// push/storm: hoe ver je wegvliegt bij een duw, en hoe lang een sneeuwstorm bij jou duurt.
// Balans (17 dec): geen onderdeel geeft nog topsnelheid, want die helpt op elke piste en is dan altijd de beste keuze. Elke plus hoort bij een soort
// piste (boostplaten, bochten, veel crashen...). Gemeten met tijdritten van een nette rijder en van een "kind-automaat" (trage reactie, slordige lijn,
// te laat remmen): elk onderdeel zit gemiddeld binnen ±0,7% van "niets aan" (vroeger van -1,6% tot +1,4%) en de meeste zijn op twee of drie pistes duidelijk sneller.
// Spikeboots, Aero-helm en Skibril werken op de start, in de slipstream en in de sneeuwstorm: dat meet een tijdrit niet. Meten: test/balans/tijdrit.mjs.
import { t, ord, ordSuf, dec, LANG, setLang } from './i18n.js';
export const CATS = ['slee', 'boots', 'hoofd', 'pak'];
export const CAT_LABEL = { slee: t('SLEE'), boots: t('BOOTS'), hoofd: t('HOOFD'), pak: t('PAK') };
export const ITEMS = [
  { id: 'slee0', cat: 'slee', naam: t('Houten slee'), info: t('De gewone slee. Van alles een beetje.'), prijs: 0 },
  { id: 'slee1', cat: 'slee', naam: t('Gladde glijders'), plus: t('Boost gaat langer mee'), min: t('Remt minder hard'), prijs: 200, mul: { boostDrain: 0.82, brake: 0.8 } },
  { id: 'slee2', cat: 'slee', naam: t('Brede latten'), plus: t('Meer grip in de bocht'), min: t('Trager op zwarte stukken'), prijs: 200, mul: { drift: 0.93, vBlack: 0.95 } },
  { id: 'slee3', cat: 'slee', naam: t('Lichte slee'), plus: t('Sneller op gang'), min: t('Vliegt verder weg bij een duw'), prijs: 250, mul: { accel: 1.08, accelMax: 1.08 }, push: 1.35 },
  { id: 'boot0', cat: 'boots', naam: t('Gewone boots'), info: t('Je eerste boots. Van alles een beetje.'), prijs: 0 },
  { id: 'boot1', cat: 'boots', naam: t('Stuurboots'), plus: t('Scherper sturen'), min: t('Trager tijdens het sturen'), prijs: 200, mul: { steerSpeed: 1.06, steerDrag: 1.5 } },
  { id: 'boot2', cat: 'boots', naam: t('Remboots'), plus: t('Rem gaat langer mee'), min: t('Sturen gaat trager'), prijs: 200, mul: { brakeDrain: 0.7, steerResp: 0.75 } },
  { id: 'boot3', cat: 'boots', naam: t('Spikeboots'), plus: t('Raketstart lukt makkelijker'), min: t('Rem laadt trager op'), prijs: 250, mul: { rocketWin: 1.8, rocketLate: 1.3, brakeRegen: 0.7 } },
  { id: 'hoofd0', cat: 'hoofd', naam: t('Wollen muts'), info: t('Je eerste muts. Lekker warm.'), prijs: 0 },
  { id: 'hoofd1', cat: 'hoofd', naam: t('Aero-helm'), plus: t('Sterkere slipstream'), min: t('Meer last van de sneeuwstorm'), prijs: 250, mul: { draftV: 1.6 }, storm: 1.4 },
  { id: 'hoofd2', cat: 'hoofd', naam: t('Crashhelm'), plus: t('Sneller recht na een crash'), min: t('Iets trager op gang'), prijs: 200, mul: { crashTime: 0.7, accel: 0.92, accelMax: 0.92 } },
  { id: 'hoofd3', cat: 'hoofd', naam: t('Skibril'), plus: t('Minder last van de sneeuwstorm'), min: t('Kortere boost'), prijs: 200, mul: { boostDrain: 1.12 }, storm: 0.5 },
  // Pakken (17 dec): alleen uiterlijk, geen plus of min, gratis. Het kerstmanpak zegt "Ho-ho-ho!" in plaats van het kinderstemmetje.
  { id: 'pak0', cat: 'pak', naam: t('Donsjas'), info: t('Je eigen jas, in je eigen kleuren.'), prijs: 0 },
  { id: 'pak1', cat: 'pak', naam: t('Kerstman'), info: t('Ho-ho-ho! Muts, baard en rood pak. Alleen voor de looks.'), prijs: 0 },
];
const BY = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
export const item = (id) => BY[id];
const FIRST = Object.fromEntries(CATS.map((c) => [c, ITEMS.find((i) => i.cat === c).id]));

// Toestand van één speler: p = punten nu, t = ooit verdiend (om twee kopieën te vergelijken), k = gekocht, a = in gebruik per soort.
export const emptyShop = () => ({ p: 0, t: 0, k: [], a: { ...FIRST } });
export function cleanShop(s) {
  const o = emptyShop(); if (!s || typeof s !== 'object') return o;
  const n = (x) => (Number.isFinite(x) && x >= 0 ? Math.min(Math.floor(x), 9999999) : 0);
  o.p = n(s.p); o.t = Math.max(n(s.t), o.p);
  o.k = Array.isArray(s.k) ? [...new Set(s.k.filter((id) => BY[id] && BY[id].prijs > 0))] : [];
  for (const c of CATS) { const id = s.a && s.a[c]; if (BY[id] && BY[id].cat === c && (BY[id].prijs === 0 || o.k.includes(id))) o.a[c] = id; }
  return o;
}
// welke van twee kopieën (toestel en account) is de nieuwste: wie het meest verdiende, daarna wie het meest kocht
export const newest = (a, b) => (b.t > a.t || (b.t === a.t && b.k.length > a.k.length) ? b : a);
export const owns = (s, id) => BY[id].prijs === 0 || s.k.includes(id);
export function buy(s, id) { const it = BY[id]; if (!it || owns(s, id) || s.p < it.prijs) return false; s.p -= it.prijs; s.k.push(id); s.a[it.cat] = id; return true; }
export function wear(s, id) { const it = BY[id]; if (!it || !owns(s, id)) return false; s.a[it.cat] = id; return true; }

// Wat je draagt, samengeteld tot één set vermenigvuldigers.
export function gear(s) {
  const g = { mul: {}, push: 1, storm: 1 };
  for (const c of CATS) { const it = BY[s.a[c]]; if (!it) continue; for (const k in it.mul || {}) g.mul[k] = (g.mul[k] || 1) * it.mul[k]; g.push *= it.push || 1; g.storm *= it.storm || 1; }
  return g;
}
// De waarden van tune.js zoals ze voor deze slee gelden. Blijft meelopen met het tuning-paneel.
export const gearTune = (T, mul) => (Object.keys(mul).length ? new Proxy(T, { get: (t, k) => (mul[k] ? t[k] * mul[k] : t[k]) }) : null);

// Punten voor één uitgereden race. Meedoen loont (ook de laatste krijgt iets), winnen en kunstjes geven extra.
// Tegen de computer en online telt even zwaar. tricks = geslaagde tricks op een schans, slides = powerslides die een boost gaven.
const PLACE = [25, 18, 15, 12, 10, 8, 6, 5, 4, 3, 2, 1];
export function racePoints(place, tricks, slides, pushOff = 0) {
  const rows = [[t('Uitgereden'), 20], [t('{0} plaats', ord(place)), PLACE[place - 1] || 1]];
  if (tricks > 0) rows.push([t(tricks === 1 ? '{0} trick op de schans' : '{0} tricks op de schans', tricks), Math.min(tricks, 5) * 5]);
  if (slides > 0) rows.push([t(slides === 1 ? '{0} powerslide' : '{0} powerslides', slides), Math.min(slides, 10) * 2]);
  if (pushOff > 0) rows.push([t(pushOff === 1 ? '{0} keer van de berg geduwd' : '{0} keer van de berg geduwd', pushOff), Math.min(pushOff, 5) * 5]);   // Andy, 17 dec: duwen telt ook
  return { rows, total: rows.reduce((a, r) => a + r[1], 0) };
}
