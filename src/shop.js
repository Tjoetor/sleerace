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
export const CATS = ['vorm', 'slee', 'boots', 'hoofd', 'pak'];
export const CAT_LABEL = { vorm: t('GEKKE SLEEËN'), slee: t('SLEE'), boots: t('BOOTS'), hoofd: t('HOOFD'), pak: t('PAK') };
export const ITEMS = [
  // De gekke sleeën (23 dec): waar je in plaats van een houten slee op zit. Alleen uiterlijk, dus een dure slee is niet sneller. De vormen: sleeen3d.js, de volgorde voor online: gear.js.
  // De prijzen: wie elke dag aan het rad draait en een paar races rijdt, haalt ongeveer 3.500 munten in zijn eerste week. Elke dag komt er dus wel een in zicht.
  { id: 'vorm0', cat: 'vorm', beeld: 'slee0', naam: t('Gewone slee'), info: t('Je eigen slee, met al zijn onderdelen.'), prijs: 0 },
  { id: 'doos', cat: 'vorm', naam: t('Kartonnen doos'), info: t('Past altijd, ook met broer of zus.'), prijs: 250 },
  { id: 'donut', cat: 'vorm', naam: t('Donutband'), info: t('Niet in bijten tijdens het rijden.'), prijs: 400 },
  { id: 'banaan', cat: 'vorm', naam: t('Banaan'), info: t('Glijdt vanzelf.'), prijs: 500 },
  { id: 'hotdog', cat: 'vorm', naam: t('Hotdog'), info: t('Met mosterd tegen de kou.'), prijs: 600 },
  { id: 'pizza', cat: 'vorm', naam: t('Pizzapunt'), info: t('Vier kazen, nul remmen.'), prijs: 700 },
  { id: 'eend', cat: 'vorm', naam: t('Badeend'), info: t('Kwaak kwaak, opzij!'), prijs: 800 },
  { id: 'bad', cat: 'vorm', naam: t('Badkuip'), info: t('Proper de berg af.'), prijs: 900 },
  { id: 'slak', cat: 'vorm', naam: t('Turboslak'), info: t('De snelste slak ter wereld.'), prijs: 1000 },
  { id: 'bed', cat: 'vorm', naam: t('Bed'), info: t('Voor wie niet graag opstaat.'), prijs: 1000 },
  { id: 'haai', cat: 'vorm', naam: t('Haai'), info: t('Iedereen gaat opzij.'), prijs: 1200 },
  { id: 'kroko', cat: 'vorm', naam: t('Krokodil'), info: t('Handen binnenboord!'), prijs: 1200 },
  { id: 'arren', cat: 'vorm', naam: t('Arrenslee'), info: t('Met cadeautjes achterop.'), prijs: 1200 },
  { id: 'auto', cat: 'vorm', naam: t('Raceauto'), info: t('Vier wielen, geen motor.'), prijs: 1500 },
  { id: 'piano', cat: 'vorm', naam: t('Vleugelpiano'), info: t('Vals, maar snel.'), prijs: 1800 },
  { id: 'raket', cat: 'vorm', naam: t('Raket'), info: t('Drie, twee, een... weg!'), prijs: 2000 },
  { id: 'eenhoorn', cat: 'vorm', naam: t('Eenhoorn'), info: t('Met een staart als een regenboog.'), prijs: 2500 },
  { id: 'piraat', cat: 'vorm', naam: t('Piratenboot'), info: t('Schip ahoi, sneeuw vooruit!'), prijs: 2500 },
  { id: 'monster', cat: 'vorm', naam: t('Monstertruck'), info: t('Past nergens onder.'), prijs: 3000 },
  { id: 'draak', cat: 'vorm', naam: t('Draak'), info: t('Kan vliegen. Bijna.'), prijs: 3500 },
  { id: 'koets', cat: 'vorm', naam: t('Koninklijke koets'), info: t('Voor koninklijke billen.'), prijs: 5000 },
  // de sleeën van de bazen (baas.js): niet te koop, wel te winnen
  { id: 'skislee', cat: 'vorm', baas: 'sneeuw', naam: t('Skischool-slee'), info: t('Van de Skileraar geweest.'), prijs: 0 },
  { id: 'kruiwagen', cat: 'vorm', baas: 'boer', naam: t('Kruiwagen'), info: t('Van de Boze Boer geweest.'), prijs: 0 },
  { id: 'ketel', cat: 'vorm', baas: 'tover', naam: t('Heksenketel'), info: t('Van de Sneeuwheks geweest.'), prijs: 0 },
  { id: 'ijsblok', cat: 'vorm', baas: 'ijs', naam: t('IJsblok'), info: t('Van de Yeti geweest.'), prijs: 0 },
  { id: 'tapijt', cat: 'vorm', baas: 'woestijn', naam: t('Vliegend tapijt'), info: t('Van de Kamelenkoning geweest.'), prijs: 0 },
  { id: 'hoorn', cat: 'vorm', baas: 'zwart', naam: t('Hoornslee'), info: t('Van de Gekke Berggeit geweest.'), prijs: 0 },
  { id: 'zwaan', cat: 'vorm', baas: 'kermis', naam: t('Kermiszwaan'), info: t('Van de Kermisdirecteur geweest.'), prijs: 0 },
  { id: 'kampioen', cat: 'vorm', baas: 'wereld', naam: t('Kampioensslee'), info: t('Van de Wereldkampioen geweest.'), prijs: 0 },
  { id: 'bot', cat: 'vorm', baas: 'dino', naam: t('Bottenslee'), info: t('Van de T-rex geweest.'), prijs: 0 },
  { id: 'ufo', cat: 'vorm', baas: 'ruimte', naam: t('Ufo-slee'), info: t('Van de Alien geweest.'), prijs: 0 },
  // de sleeën van de expedities (expeditie.js): ook niet te koop
  { id: 'rendier', cat: 'vorm', exp: 'kst', naam: t('Rendierslee'), info: t('Uit De Gestolen Cadeaus.'), prijs: 0 },
  { id: 'bella', cat: 'vorm', exp: 'koe', naam: t('Bella'), info: t('Uit De Verdwenen Koe.'), prijs: 0 },
  { id: 'sarco', cat: 'vorm', exp: 'pir', naam: t('Sarcofaag'), info: t('Uit Ontsnapt uit de Piramide.'), prijs: 0 },
  { id: 'dinoei', cat: 'vorm', exp: 'ei', naam: t('Dino-ei'), info: t('Uit Het Gestolen Ei.'), prijs: 0 },
  { id: 'ijsje', cat: 'vorm', exp: 'kap', naam: t('Reuzenijsje'), info: t('Uit De Schat van IJsbaard.'), prijs: 0 },
  { id: 'kermisspook', cat: 'vorm', exp: 'spk', naam: t('Spookslee'), info: t('Uit Het Spook van de Kermis.'), prijs: 0 },
  { id: 'schat', cat: 'vorm', samen: 1, naam: t('Schatkist'), info: t('Uit de derde kist van je ploeg.'), prijs: 0 },   // het samen-doel: samen.js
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
export const teWinnen = (i) => !!(i.baas || i.exp || i.samen);   // de slee van een baas, van een expeditie of uit de kist van je ploeg kost niets, maar je moet hem winnen
const BY = Object.fromEntries(ITEMS.map((i) => [i.id, i])), gratis = (i) => i.prijs === 0 && !teWinnen(i);
export const item = (id) => BY[id];
const FIRST = Object.fromEntries(CATS.map((c) => [c, ITEMS.find((i) => i.cat === c).id]));

// Toestand van één speler: p = punten nu, t = ooit verdiend (om twee kopieën te vergelijken), k = gekocht, a = in gebruik per soort.
export const emptyShop = () => ({ p: 0, t: 0, k: [], a: { ...FIRST } });
export function cleanShop(s) {
  const o = emptyShop(); if (!s || typeof s !== 'object') return o;
  const n = (x) => (Number.isFinite(x) && x >= 0 ? Math.min(Math.floor(x), 9999999) : 0);
  o.p = n(s.p); o.t = Math.max(n(s.t), o.p);
  o.k = Array.isArray(s.k) ? [...new Set(s.k.filter((id) => BY[id] && !gratis(BY[id])))] : [];
  for (const c of CATS) { const id = s.a && s.a[c]; if (BY[id] && BY[id].cat === c && (gratis(BY[id]) || o.k.includes(id))) o.a[c] = id; }
  return o;
}
// welke van twee kopieën (toestel en account) is de nieuwste: wie het meest verdiende, daarna wie het meest kocht
export const newest = (a, b) => (b.t > a.t || (b.t === a.t && b.k.length > a.k.length) ? b : a);
// twee kopieën samen (23 dec, een slee van 5.000 munten mag nooit verdwijnen): wie het meest verdiende telt, en wat je op het andere toestel kocht blijft
// van jou; de munten ervoor zijn dan ook uitgegeven.
export function samenShop(a, b) {
  const w = newest(a, b), extra = (w === a ? b : a).k.filter((id) => !w.k.includes(id)); if (!extra.length) return w;
  return { ...w, k: [...w.k, ...extra], p: Math.max(0, w.p - extra.reduce((s, id) => s + ((BY[id] && BY[id].prijs) || 0), 0)) };
}
// Waar je munten voor dienen, in één slee: ging je tijdens deze rit (voor = wat je bij de start had) voorbij de prijs van een gekke slee, dan die; anders de volgende
// die eraan komt (nog = hoeveel munten er ontbreken). null = je hebt ze allemaal.
export function muntDoel(s, voor = s.p) {
  const l = ITEMS.filter((i) => i.cat === 'vorm' && i.prijs > 0 && !owns(s, i.id)).sort((a, b) => a.prijs - b.prijs), net = l.filter((i) => i.prijs <= s.p && i.prijs > voor).pop(), v = l.find((i) => i.prijs > s.p);
  return net ? { item: net, nog: 0 } : v ? { item: v, nog: v.prijs - s.p } : l.length ? { item: l[l.length - 1], nog: 0 } : null;
}
export const owns = (s, id) => gratis(BY[id]) || s.k.includes(id);
export const win = (s, id) => { if (!BY[id] || owns(s, id)) return false; s.k.push(id); return true; };   // een slee die je van een baas wint
export function buy(s, id) { const it = BY[id]; if (!it || teWinnen(it) || owns(s, id) || s.p < it.prijs) return false; s.p -= it.prijs; s.k.push(id); s.a[it.cat] = id; return true; }
export function wear(s, id) { const it = BY[id]; if (!it || !owns(s, id)) return false; s.a[it.cat] = id; return true; }

// Wat je draagt, samengeteld tot één set vermenigvuldigers.
export function gear(s) {
  const g = { mul: {}, push: 1, storm: 1 };
  for (const c of CATS) { const it = BY[s.a[c]]; if (!it) continue; for (const k in it.mul || {}) g.mul[k] = (g.mul[k] || 1) * it.mul[k]; g.push *= it.push || 1; g.storm *= it.storm || 1; }
  return g;
}
// De waarden van tune.js zoals ze voor deze slee gelden. Blijft meelopen met het tuning-paneel.
export const gearTune = (T, mul) => (Object.keys(mul).length ? new Proxy(T, { get: (t, k) => (mul[k] ? t[k] * mul[k] : t[k]) }) : null);

// Munten voor een uitgereden race (23 dec, Andy: "In essentie moet je eerste worden. Daar krijg je punten voor. Ook je tijd geldt. Recordtijd? Extra rewards."): alleen je plaats
// telt, van 50 voor de winnaar tot 5 voor de laatste. Een eigen record geeft er RECORD bij, sneller dan de baas de kroon uit ladder.js. Tegen de computer en online telt even zwaar.
const PLACE = [50, 35, 25, 15, 14, 12, 11, 10, 8, 7, 6, 5];
export const RECORD = 10;
export const racePoints = (place) => { const n = PLACE[place - 1] || 5; return { rows: [[t('{0} plaats', ord(place)), n]], total: n }; };
