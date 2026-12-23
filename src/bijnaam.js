// Bijnamen voor de wereldranking (23 dec 2026). Iedereen op de wereld ziet die lijst, dus staat daar nooit de naam die een kind zelf typte: een bijnaam komt uit
// woordlijsten. Zo kan er ook geen scheldwoord of adres in belanden. Vrienden (wie samen met jou een ploeg heeft) zie je wel onder hun eigen naam: dat weet enkel jouw toestel.
import { LANG } from './i18n.js';
const WOORD = {
  nl: ['Snelle Dolle Gekke Wilde Stoere Slimme Dappere Vlugge Rappe Malle Ruige Sluwe Frisse Gladde IJzige Gouden Turbo Super Mega Blije Koene Razende Brutale Pittige Coole Vlotte Handige Zotte Straffe Vrolijke'.split(' '),
    'Yeti Das Vos Beer Wolf Uil Geit Pinguïn Koe Haai Draak Ninja Piraat Raket Panda Kameel Lama Eland Walrus Otter Kat Mol Egel Haas Kip Luiaard Tijger Leeuw Aap Krab Komeet Donut Wafel Banaan Slak Mammoet Robbe Wasbeer Valk Spin'.split(' ')],
  en: ['Swift Crazy Wild Cool Brave Icy Golden Turbo Super Mega Happy Slick Frosty Sneaky Funky Rapid Jolly Mighty Lucky Zippy Bold Speedy Cheeky Wacky Clever Flying Snowy Epic Fearless Grumpy'.split(' '),
    'Yeti Badger Fox Bear Wolf Owl Goat Penguin Cow Shark Dragon Ninja Pirate Rocket Panda Camel Llama Moose Walrus Otter Cat Mole Rabbit Sloth Tiger Lion Monkey Crab Comet Donut Waffle Banana Snail Mammoth Seal Raccoon Falcon Spider Chicken Beaver'.split(' ')],
};
export const LANGST = 16;   // langer neemt de server niet aan
const KEY = 'sleerace.bijnaam', WIE = 'sleerace.wie', kies = (l, r) => l[Math.floor(r() * l.length)];
export function verzin(taal = LANG, r = Math.random) {
  const [a, b] = WOORD[taal] || WOORD.en;
  for (;;) { const s = kies(a, r) + ' ' + kies(b, r), n = 2 + Math.floor(r() * 98); if (s.length > LANGST) continue; return (s + ' ' + n).length <= LANGST ? s + ' ' + n : s; }
}
const lees = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, zet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* geen opslag */ } };
export function bijnaam() { let n = lees(KEY); if (!n || n.length > LANGST) { n = verzin(); zet(KEY, n); } return n; }
export function nieuweBijnaam() { const oud = lees(KEY); let n; do n = verzin(); while (n === oud); zet(KEY, n); return n; }

// wie ken je echt? { toestel: eigen naam }, geleerd van het bord van je ploegen (samen.js)
const boek = () => { try { const o = JSON.parse(lees(WIE)); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } };
export function leerKennen(rijen, ik = lees('sleerace.dev')) { const o = boek(); let nieuw = false; for (const [dev, naam] of rijen) if (dev && dev !== ik && naam && o[dev] !== naam) { delete o[dev]; o[dev] = naam; nieuw = true; } if (!nieuw) return; const l = Object.entries(o).slice(-60); zet(WIE, JSON.stringify(Object.fromEntries(l))); }
export const kennissen = boek;
