// Alles wat je op de piste kan tegenkomen (22 dec, Andy: "Met niet enkel snow plowers in de weg. Ook koeien. Alles wat je tegen kan komen.").
// Een dier of ding = een soort (hoe groot, wat er gebeurt als je het raakt) + een gedrag (hoe het beweegt). Zo kost een nieuwe soort alleen een model.
// Alles loopt volgens de raceklok: elk toestel rekent dezelfde plekken uit, er hoeft niets over het net. De plekken staan in W.obstacles, dus de
// stuurautomaat en de computer-sleeën gaan er vanzelf omheen. Het beeld staat in dieren3d.js.
//
// In een pistesegment: dier: [[soort, plek, { gedrag, ... }], ...]
//   staat (d)                            blijft staan
//   steek (period, phase, d0)            wandelt heen en weer over de piste en blijft in het midden even staan
//   kudde (n, v, gat, kant, phase)       steekt op een rij over, met een gat waar je door kan
//   rol   (len, v, d, zwaai, n, phase)   rolt of rijdt met je mee naar beneden, trager dan jij, en begint daarna opnieuw
//   spring (period, phase)               huppelt van links naar rechts
//   waai  (v, kant, phase)               waait schuin over de piste, telkens opnieuw
//   val   (period, phase)                valt uit de lucht op telkens een andere plek: eerst zie je de schaduw (q.op = hoogte)
//   luik  (period, phase)                een gat dat open en dicht gaat (q.open)
//   hef   (period, phase)                een deur die op en neer gaat: onder 1,9 m kan je er niet door (q.op = hoogte van de onderkant)
//   bots  (period, phase, as)            zwiert rond zijn plek, zoals een botsauto
//   straal (period, phase)               spuit aan en uit (q.aan)
//   slang (n, v, len, tussen, zwaai, golf, breed)   een lange rij achter elkaar die naar beneden slingert (v < 0: naar boven)
//   stuit (v, kant, phase)               stuitert met grote sprongen dwars over de piste (q.op = hoogte)
//   boog  (period, phase, hoog)          springt af en toe in een boog over de piste
//   duik  (period, phase, kant, d)       een reuzenworm springt in een halve cirkel over de baan (DUIK): telt als twee zuilen, een waar hij uit het zand komt en een waar hij erin duikt
//   stap  (period, phase, uitw)          stapt traag heen en weer; een mammoet heeft vier poten (soort 'poot') die apart tellen
//   slinger (period, phase, arm, hoek)   zwaait dwars over de piste aan een lange arm (q.op = hoogte, q.schuin)
//   hap   (period, phase, kant)          staat naast de piste en hapt ernaar (q.hap 0..1, q.op = hoogte van de kop)
//   zweef (period, phase, d, zwaai)      zweeft traag op en neer en draait om zijn as (q.op = hoogte, q.w = hoek)
//   draai (period, phase, armen, stralen) een beeld dat ronddraait: het midden is hard, tegen de armen stuiter je opzij
//   wals  (period, phase, d, wijd)      een paar dat in een kring van `wijd` meter over de vloer walst (kick10.js)
//   wiek  (period, phase, kant, H, L)   de wieken van een molen die over de weg staat (kick12.js)
// En een paar die niet op de raceklok lopen maar op jou (q.lokaal, functie richt): elk toestel doet dat voor zijn eigen speler, zodat het altijd vlak voor je neus gebeurt.
//   omval  (ver, kant, deel)             een boom die over een deel van de piste valt als jij er op `ver` meter vandaan bent
//   gooi   (ver, kant, goed)             een aap gooit: in de gele ring vang je een banaan (en hij krijgt hem terug), uit de rode ring blijf je weg
//   inslag (ver, voor, d)                een meteoor slaat `voor` meter voor je in; daarna ligt er een hete krater
//   bres   (voor)                        een rotsblok dat openspringt als je er op `voor` meter vandaan bent
//   sluis  (ver)                         een luik over de hele breedte dat zakt terwijl jij eraan komt (ruimte.js; q.op = hoogte van de onderkant)
//   schuif (ver, dicht, kant, d)         een deur die uit de zijkant schuift; twee samen laten een gat van 4,6 m over op plek d
//   haas   (hoog)                        rent voor je uit en laat zich niet zomaar vangen (haas.js, een expeditie)
//   lont   (ver)                         een kist dynamiet: de lont brandt vanaf `ver` meter, en hij springt als je voorbijrijdt (kick13.js)
//   samen  (mee, zwaai)                  rijdt met je mee aan een deel van jouw vaart: je haalt hem altijd in op zijn plek (kick13.js)
// raak: 'zwaar' = crash; 'licht' = het vliegt opzij en je verliest wat vaart; 'zacht' = zelfde, maar je verliest veel vaart (hooi doet geen pijn);
//       (stap 8: 'bump', 'flip', 'goal', 'spin' en 'blij' staan in soorten8.js en kick8.js)
//       'stuiter' = je botst opzij, zonder crash; 'nat' = een duw opzij; 'pluk' = goed om te raken: boost; 'val' = het gat in; 'breek' = breekt met boost, anders een crash; 'geen' = enkel beeld. Met een boost knal je door alles wat niet zwaar is, zonder vaart te verliezen.
import { sluisRicht, schuifRicht } from './ruimte.js';
import { haasRicht } from './haas.js';
import { SOORTEN8, JAGERS8, DUIK } from './soorten8.js';
import { SOORTEN9, JAGERS9 } from './soorten9.js';
import { SOORTEN10, JAGERS10 } from './soorten10.js';
import { SOORTEN11, JAGERS11 } from './soorten11.js';
import { SOORTEN12, JAGERS12 } from './soorten12.js';
import { SOORTEN13, JAGERS13 } from './soorten13.js';
import { walsPlek } from './kick10.js';
import { wiekPlek } from './kick12.js';
import { samenPlek } from './kick13.js';
export const SOORTEN = {
  ...SOORTEN8, ...SOORTEN9, ...SOORTEN10, ...SOORTEN11, ...SOORTEN12, ...SOORTEN13,   // de pistes van stap 8, ronde 1 tot 4
  koe: { r: 1.0, l: 0.75, h: 1.7, raak: 'zwaar', gedrag: 'steek', schrik: 1, period: 13 },
  stier: { r: 0.9, l: 1.2, h: 1.7, raak: 'zwaar', gedrag: 'steek', schrik: 1, period: 8 },
  schaap: { r: 0.6, l: 0.5, h: 1.0, raak: 'licht', gedrag: 'kudde', n: 7, v: 2.6, gat: 7.5, tussen: 1.9 },
  gans: { r: 0.4, l: 0.4, h: 0.9, raak: 'licht', gedrag: 'kudde', n: 6, v: 2.2, gat: 6.5, tussen: 1.5 },
  kip: { r: 0.32, l: 0.32, h: 0.6, raak: 'licht', gedrag: 'spring', period: 5 },
  varken: { r: 0.85, l: 0.6, h: 0.9, raak: 'licht', gedrag: 'steek', period: 9 },
  tractor: { r: 1.25, l: 2.3, h: 2.6, raak: 'zwaar', gedrag: 'rol', v: 17, len: 170, zwaai: 1.6 },
  baal: { r: 0.95, l: 0.95, h: 1.7, raak: 'zacht', gedrag: 'rol', v: 13, len: 90, zwaai: 1.2 },   // rollende hooibaal
  hooi: { r: 1.0, l: 0.8, h: 1.3, raak: 'zacht', gedrag: 'staat' },                                   // stapel strobalen
  bus: { r: 0.42, l: 0.42, h: 1.0, raak: 'licht', gedrag: 'staat' },                                  // melkbussen
  mais: { r: 0.6, l: 0.6, h: 2.4, raak: 'licht', gedrag: 'staat' },                                  // een pol maïs: je kan erdoor, maar het remt
  pop: { r: 0.45, l: 0.45, h: 2.1, raak: 'licht', gedrag: 'staat' },                                  // vogelverschrikker
  // Woestijn
  kameel: { r: 1.0, l: 0.9, h: 2.2, raak: 'zwaar', gedrag: 'steek', schrik: 1, period: 12 },
  cactus: { r: 0.55, l: 0.55, h: 2.6, raak: 'licht', gedrag: 'staat' },
  tuimel: { r: 0.75, l: 0.75, h: 1.5, raak: 'licht', gedrag: 'waai', v: 5, rolt: true },              // tuimelkruid: de wind blaast het schuin over de piste
  koets: { r: 1.2, l: 2.8, h: 2.7, raak: 'zwaar', gedrag: 'rol', v: 21, len: 170, zwaai: 2.2 },       // een postkoets op hol
  mummie: { r: 0.5, l: 0.5, h: 1.9, raak: 'licht', gedrag: 'steek', period: 11 },
  schorp: { r: 0.6, l: 0.5, h: 0.5, raak: 'licht', gedrag: 'steek', period: 6 },
  gier: { r: 0.8, l: 0.5, h: 1.6, raak: 'licht', gedrag: 'steek', period: 7 },
  kroko: { r: 0.9, l: 1.6, h: 0.9, raak: 'zwaar', gedrag: 'steek', schrik: 1, period: 14 },
  kokos: { r: 0.45, l: 0.45, h: 0.8, raak: 'licht', gedrag: 'val', period: 3.4 },                     // valt uit een palm: je ziet eerst de schaduw
  luik: { r: 1.5, l: 1.5, h: 0.35, raak: 'val', gedrag: 'luik', period: 4 },                          // valluik: open en dicht
  deur: { r: 3.2, l: 0.4, h: 99, raak: 'zwaar', gedrag: 'hef', period: 5 },                           // een stenen deur die op en neer gaat: je past er nog net onderdoor
  rots: { r: 1.0, l: 1.0, h: 1.6, raak: 'zwaar', gedrag: 'staat' },
  // Kermis
  botsauto: { r: 0.95, l: 1.1, h: 1.1, raak: 'stuiter', gedrag: 'bots', period: 6 },
  ballon: { r: 0.9, l: 0.9, h: 2.4, raak: 'pluk', gedrag: 'staat' },                                  // een tros ballonnen: erdoor = boost
  clown: { r: 0.5, l: 0.5, h: 1.9, raak: 'licht', gedrag: 'spring', period: 6 },
  spiegel: { r: 1.05, l: 0.3, h: 3.2, raak: 'zacht', gedrag: 'staat' },
  stam: { r: 0.85, l: 1.9, h: 1.0, raak: 'zwaar', gedrag: 'rol', v: 15, len: 110, zwaai: 1.5 },       // een boomstam die mee de stroom af drijft
  straal: { r: 0.8, l: 0.8, h: 3, raak: 'nat', gedrag: 'straal', period: 3.2 },                       // waterkanon: spuit dwars over de baan
  schip: { r: 1.9, l: 1.4, h: 2.6, raak: 'zwaar', gedrag: 'slinger', period: 5.5, hoek: 0.95, arm: 11 },   // het piratenschip: zwaait over de piste
  blik: { r: 0.35, l: 0.35, h: 0.9, raak: 'licht', gedrag: 'staat' },                                 // blikken van het blikgooien
  // Sneeuwberg, Toverberg, IJsberg, Zwarte Berg en Wereldberg (stap 4)
  skier: { r: 0.42, l: 0.42, h: 1.3, raak: 'licht', gedrag: 'slang', n: 12, v: 7, len: 124, tussen: 3.1, zwaai: 4.6, golf: 14 },   // de skischool: kinderen op een rij, slingerend naar beneden
  pion: { r: 0.3, l: 0.3, h: 0.8, raak: 'licht', gedrag: 'staat' },
  stuitbal: { r: 0.95, l: 0.95, h: 1.8, raak: 'stuiter', gedrag: 'stuit', v: 5.5, rolt: true },                  // een reuzenstuiterbal: hoog genoeg gesprongen, dan rij je eronderdoor
  robot: { r: 0.7, l: 0.6, h: 1.7, raak: 'zacht', gedrag: 'steek', period: 9 },
  speeltrein: { r: 0.9, l: 0.8, h: 1.9, raak: 'zacht', gedrag: 'kudde', n: 4, v: 4.6, gat: 17, tussen: 2.7, langs: true },   // locomotief en wagons, dwars over de piste
  blok: { r: 0.75, l: 0.75, h: 1.4, raak: 'zacht', gedrag: 'staat' },
  donder: { r: 1.0, l: 0.9, h: 9, raak: 'zacht', gedrag: 'straal', period: 3 },                       // onweerswolk: om de drie tellen een bliksem
  pinguin: { r: 0.42, l: 0.42, h: 1.0, raak: 'licht', gedrag: 'slang', n: 14, v: 20, len: 146, tussen: 1.5, zwaai: 1.4, golf: 22, breed: 9 },   // een kolonie die op haar buik meeglijdt
  zeehond: { r: 0.8, l: 0.7, h: 0.9, raak: 'stuiter', gedrag: 'staat' },
  orka: { r: 1.2, l: 1.3, h: 1.6, raak: 'zwaar', gedrag: 'boog', period: 5, hoog: 6 },                // springt in een boog over de baan
  mammoet: { r: 0.1, l: 0.1, h: 0, raak: 'geen', gedrag: 'stap', period: 10, uitw: 1.1, poten: 3.1 },  // stapt traag heen en weer: tussen de poten is er plaats
  poot: { r: 0.55, l: 0.7, h: 9, raak: 'zwaar', gedrag: 'stap', period: 10, uitw: 1.1 },
  pegel: { r: 0.5, l: 0.5, h: 1.6, raak: 'licht', gedrag: 'val', period: 3.6 },
  kist: { r: 0.6, l: 0.6, h: 1.1, raak: 'zacht', gedrag: 'staat' },
  vleer: { r: 0.6, l: 0.5, h: 2.4, raak: 'licht', gedrag: 'waai', v: 6.5 },
  dynamiet: { r: 1.5, l: 1.5, h: 3, raak: 'zwaar', gedrag: 'straal', period: 4, aanDeel: 0.22 },      // knippert, en dan BOEM
  duif: { r: 0.3, l: 0.3, h: 0.7, raak: 'licht', gedrag: 'kudde', n: 6, v: 1.6, gat: 6, tussen: 1.3 },
  metro: { r: 1.5, l: 8, h: 3.4, raak: 'zwaar', gedrag: 'rol', v: 24, len: 160, zwaai: 0 },
  bijl: { r: 0.6, l: 0.5, h: 1.6, raak: 'licht', gedrag: 'waai', v: 7, rolt: true },
  ton: { r: 0.55, l: 0.55, h: 1.1, raak: 'licht', gedrag: 'staat' },
  yak: { r: 1.05, l: 1.2, h: 1.9, raak: 'zwaar', gedrag: 'staat' },                                    // gaat niet opzij
  // Dinojungle (23 dec, stap 5)
  tricera: { r: 1.25, l: 1.3, h: 2.3, raak: 'zwaar', gedrag: 'steek', schrik: 1, period: 12 },                     // de koe van de jungle
  baby: { r: 0.4, l: 0.45, h: 1.0, raak: 'licht', gedrag: 'kudde', n: 6, v: 2.7, gat: 7, tussen: 1.7 },   // dinokuikens op een rij
  raptor: { r: 0.5, l: 0.9, h: 1.7, raak: 'zacht', gedrag: 'rol', n: 3, v: 23, len: 150, zwaai: 2.6 },  // een roedel die met je mee rent
  ptero: { r: 1.15, l: 0.7, h: 2.8, raak: 'licht', gedrag: 'waai', v: 9 },
  papegaai: { r: 0.45, l: 0.45, h: 2.2, raak: 'licht', gedrag: 'waai', v: 6.5 },
  dinoei: { r: 0.8, l: 0.8, h: 2.2, raak: 'pluk', gedrag: 'staat' },                                       // een gouden dino-ei: erdoor = boost
  brachio: { r: 0.1, l: 0.1, h: 0, raak: 'geen', gedrag: 'stap', period: 12, uitw: 0.9, poten: 3.5, pootS: 'dpoot' },     // een langnek: onder zijn buik door
  dpoot: { r: 0.6, l: 0.75, h: 9, raak: 'zwaar', gedrag: 'stap', period: 12, uitw: 0.9 },
  happer: { r: 2.3, l: 1.5, h: 3, raak: 'zwaar', gedrag: 'hap', period: 4.6 },                          // een T-rex naast de piste die naar je hapt
  boomval: { r: 3, l: 0.6, h: 1.2, raak: 'zacht', gedrag: 'omval', lokaal: true, ver: 86, deel: 0.56, duur: 1.1 },   // met een boost knal je door de stam
  zuil: { r: 0.9, l: 0.9, h: 9, raak: 'stuiter', gedrag: 'staat' },                                     // basalt: een muur langs een gang, je kaatst ervan af
  aap: { r: 0.85, l: 0.9, h: 2.6, raak: 'vang', gedrag: 'gooi', lokaal: true, ver: 62 },
  totem: { r: 0.95, l: 0.95, h: 9, raak: 'stuiter', gedrag: 'draai', period: 6, armen: 2, stralen: [1.9, 3.3, 4.7] },
  totemarm: { r: 0.5, l: 0.5, h: 1.9, raak: 'stuiter', gedrag: 'draai', period: 6 },
  piranha: { r: 0.4, l: 0.5, h: 0.9, raak: 'licht', gedrag: 'boog', period: 2.7, hoog: 3.4, wijd: 2.4 },
  kolk: { r: 1.9, l: 1.9, h: 0.6, raak: 'kolk', gedrag: 'staat' },                                     // een draaikolk: je tolt rond (met een boost schiet je eroverheen)
  inslag: { r: 1.3, l: 1.3, h: 1.0, raak: 'zacht', gedrag: 'inslag', lokaal: true, ver: 130, voor: 38 },
  bres: { r: 1.5, l: 0.9, h: 9, raak: 'zwaar', gedrag: 'bres', lokaal: true, voor: 58 },
  // Ruimte (23 dec, stap 5): hoos, til en schok staan in ruimte.js
  hoos: { r: 1.1, l: 1.1, h: 6, raak: 'hoos', gedrag: 'waai', v: 4.2 },                                 // een stofhoos: rij erin en je vliegt
  rover: { r: 1.1, l: 1.7, h: 2.0, raak: 'zwaar', gedrag: 'rol', v: 14, len: 150, zwaai: 2 },
  ijsblok: { r: 2.0, l: 2.0, h: 5, raak: 'breek', gedrag: 'steek', period: 17 },                          // zo groot als een huis: enkel met een boost knal je erdoor
  satelliet: { r: 1.5, l: 0.7, h: 2.4, raak: 'licht', gedrag: 'waai', v: 5 },
  astro: { r: 0.9, l: 0.9, h: 6, raak: 'pluk', gedrag: 'staat' },                                       // een astronaut die wegdrijft: red hem en je krijgt een boost
  zuurstof: { r: 0.95, l: 0.9, h: 6, raak: 'pluk', gedrag: 'staat' },
  schuif: { r: 1, l: 0.4, h: 9, raak: 'zacht', gedrag: 'schuif', lokaal: true, ver: 95, dicht: 26 },
  sluis: { r: 7, l: 0.5, h: 99, raak: 'sluis', gedrag: 'sluis', lokaal: true, ver: 76 },
  laser: { r: 2.3, l: 0.3, h: 1.5, raak: 'schok', gedrag: 'straal', period: 2.8, aanDeel: 0.5 },
  zwerf: { r: 0.8, l: 0.8, h: 6, raak: 'licht', gedrag: 'bots', period: 8, as: 3 },                       // een kist die rondzweeft
  put: { r: 1.5, l: 1.5, h: 0.35, raak: 'val', gedrag: 'staat' },                                       // een gat in de baan
  puin: { r: 0.8, l: 0.8, h: 1.5, raak: 'licht', gedrag: 'slang', n: 8, v: 9, len: 120, tussen: 6, zwaai: 3, golf: 19 },
  ufolicht: { r: 1.9, l: 1.9, h: 9, raak: 'til', gedrag: 'steek', period: 9 },                            // een kleine ufo met een zoeklicht
  zweefkoe: { r: 0.95, l: 0.9, h: 1.8, raak: 'stuiter', gedrag: 'zweef', period: 5, zwaai: 1.6 },
  // Expedities (23 dec, stap 6; expeditie.js)
  sneeuwman: { r: 0.62, l: 0.62, h: 2.2, raak: 'licht', gedrag: 'staat' },
  rinus: { r: 0.8, l: 1.3, h: 0, raak: 'geen', gedrag: 'haas', lokaal: true, hoog: 5 },                     // een rendier met kerstlichtjes in zijn gewei
  ufo: { r: 1.4, l: 1.4, h: 0, raak: 'geen', gedrag: 'haas', lokaal: true, hoog: 7 },                       // de ufo die Bella meenam
  mumslee: { r: 0.9, l: 1.5, h: 0, raak: 'geen', gedrag: 'haas', lokaal: true, hoog: 5 },                   // de mummie met de sleutel, surfend op het deksel van zijn sarcofaag
  aapei: { r: 1.0, l: 0.9, h: 0, raak: 'geen', gedrag: 'haas', lokaal: true, hoog: 6 },                     // de aap die op het gestolen ei loopt
  visvat: { r: 0.55, l: 0.55, h: 1.2, raak: 'licht', gedrag: 'staat' },                                    // een ton van Kapitein IJsbaard: er zit alleen vis in
  lorre: { r: 0.9, l: 1.0, h: 0, raak: 'geen', gedrag: 'haas', lokaal: true, hoog: 7 },                     // zijn papegaai, met de sleutel van de kist
  lakenspook: { r: 0.6, l: 0.6, h: 1.8, raak: 'licht', gedrag: 'staat' },                                  // een spookje op de kermis: gewoon een laken
  boefspook: { r: 0.8, l: 0.8, h: 0, raak: 'geen', gedrag: 'haas', lokaal: true, hoog: 6 },                 // het echte spook: elke keer dat je het pakt, zie je er wat meer van
};
const GAT_DEUR = 2.3;   // halve breedte van de opening tussen twee schuifdeuren
const frac = (x) => x - Math.floor(x), ss = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };

// de hindernissen van één regel uit een pistesegment. s = plek langs de baan, hw = halve breedte van de piste daar.
export function maakDier(soort, s, o, hw) {
  const q = { ...SOORTEN[soort], ...o }, uit = []; if (q.hop) q.hop = q.hop.map((h) => s + h); const n = q.gedrag === 'kudde' || q.gedrag === 'rol' || q.gedrag === 'slang' || q.gedrag === 'duik' ? q.n || 1 : 1;
  const L = q.gedrag === 'kudde' ? Math.max(n * q.tussen + q.gat, 2 * hw + 6) : 0;
  for (let i = 0; i < n; i++) uit.push({ path: 0, s, d: q.d || 0, r: q.r, dier: { ...q, soort, i, n, s0: s, hw, L, kant: q.kant || 1, phase: q.phase || 0 } });
  if (q.armen) for (let k = 0; k < q.armen; k++) for (const R of q.stralen) uit.push({ path: 0, s, d: q.d || 0, r: SOORTEN[q.armS || 'totemarm'].r, dier: { ...SOORTEN[q.armS || 'totemarm'], soort: q.armS || 'totemarm', period: q.period, phase: q.phase || 0, hoek: k * 6.2832 / q.armen, R, i: 0, n: 1, s0: s, d0: q.d || 0, hw, L: 0, kant: q.kant || 1 } });
  if (q.gedrag === 'sluis') uit[0].r = uit[0].dier.r = hw; if (q.gedrag === 'schuif') { const o1 = uit[0], w = hw + (q.kant || 1) * -(q.d || 0) - GAT_DEUR; o1.r = o1.dier.r = w / 2; o1.d = (q.kant || 1) * (hw + w / 2); }
  if (q.rand != null) uit[0].d = (q.kant || 1) * (hw - q.rand);   // hangt aan de kant (een flipper, een barst in de dam)
  if (q.gedrag === 'hap') uit[0].d = (q.kant || 1) * (hw - q.r - 0.1); if (q.gedrag === 'omval') { const o1 = uit[0], w = hw * 2 * q.deel; o1.r = o1.dier.r = w / 2; o1.d = (q.kant || 1) * (hw - w / 2); }
  if (q.wielen) for (const a of [-1, 1]) for (const b of q.wielen) uit.push({ path: 0, s: s + b, d: (q.d || 0) + a * q.wijd, r: SOORTEN[q.wielS].r, dier: { ...SOORTEN[q.wielS], soort: q.wielS, been: a, off: b, zij: (q.d || 0) + a * q.wijd, mee: q.mee, zwaai: q.zwaai, i: 0, n: 1, s0: s, d: (q.d || 0) + a * q.wijd, hw, L: 0, kant: 1, phase: 0 } });   // de wielen van een truck rijden met hem mee
  if (q.poten) for (const a of [-1, 1]) for (const b of q.tweebenig ? [0] : [-1, 1]) uit.push({ path: 0, s: s + b * 0.95, d: (q.d || 0) + a * q.poten, r: SOORTEN[q.pootS || 'poot'].r, dier: { ...SOORTEN[q.pootS || 'poot'], soort: q.pootS || 'poot', voor: q.tweebenig ? a > 0 : a * b > 0, been: a, i: 0, n: 1, s0: s + b * 0.95, d: (q.d || 0) + a * q.poten, hw, L: 0, kant: 1, phase: q.phase || 0 } });
  return uit;
}
// de plek van één hindernis op tijd t. weg = net omvergereden (enkel op dit toestel): dan is hij er even niet.
export function zetDier(o, t) {
  const q = o.dier; o.sWas = o.s; o.dWas = o.d;
  if (q.gedrag === 'steek') {
    // heen (0 tot 0,5) en terug (0,5 tot 1): lopen, in het midden even blijven staan en rondkijken, verder lopen
    const u = frac(t / q.period + q.phase), h = u < 0.5 ? u * 2 : (1 - u) * 2, A = q.hw - q.r + (q.over ?? 0.4), m = q.d0 || 0;
    o.d = h < 0.4 ? -A + (A + m) * ss(h / 0.4) : h < 0.6 ? m : m + (A - m) * ss((h - 0.6) / 0.4); q.rust = h >= 0.38 && h <= 0.62;
  } else if (q.gedrag === 'kudde') {
    const x = frac((t * q.v + q.i * q.tussen) / q.L + q.phase) * q.L - q.L / 2; o.d = x * q.kant; o.s = q.s0 + (q.langs ? 0 : Math.sin(q.i * 2.4) * 1.1); q.uit = Math.max(0, Math.abs(x) - q.hw - 0.4);   // uit: zo ver naast de piste
  } else if (q.gedrag === 'rol') {
    const per = q.len / q.v, u = frac(t / per + q.phase + q.i / q.n); o.s = q.s0 + u * q.len; o.d = (q.d || 0) + Math.sin(u * q.len / 17 + q.i * 2.1) * (q.zwaai || 0); q.u = u;
    if (q.hop) { q.op = 0; for (const h of q.hop) { const x = (o.s - h) / 11; if (x > -1 && x < 1) q.op = Math.max(q.op, 2.1 * (1 - x * x)); } }   // hop: de plekken (m langs de piste) waar hij springt, zoals een renpaard over een heg
  } else if (q.gedrag === 'spring') {
    const u = frac(t / q.period + q.phase), A = q.hw - 1.2; o.d = Math.sin(u * 6.283) * A * 0.5 + Math.sin(u * 12.566 + q.i) * A * 0.4; q.op = Math.abs(Math.sin(u * 40)) * 0.35;
  } else if (q.gedrag === 'waai') {
    const L = 2 * q.hw + 6, x = frac(t * q.v / L + q.phase) * L - L / 2; o.d = x * q.kant; o.s = q.s0 + x * 0.6; q.uit = Math.max(0, Math.abs(x) - q.hw - 0.4); q.op = Math.abs(Math.sin(t * 3 + q.phase * 9)) * 0.5; q.rolD = x * q.kant;
  } else if (q.gedrag === 'val') {
    const c = t / q.period + q.phase, u = frac(c), k = Math.floor(c), z = Math.sin(k * 12.9898 + q.s0 * 0.37) * 43758.5453; o.d = q.d + (frac(z) * 2 - 1) * (q.hw - 1.3) * (q.d ? 0.3 : 1); q.op = u < 0.55 ? 15 * (1 - (u / 0.55) ** 2) : 0; q.u2 = u; q.uit = u > 0.86 ? 9 : 0;
  } else if (q.gedrag === 'luik') {
    const u = frac(t / q.period + q.phase); q.u2 = u; q.open = u > 0.5 && u < 0.97;
  } else if (q.gedrag === 'hef') {
    const u = frac(t / q.period + q.phase), A = 4.6; q.op = u < 0.5 ? A : u < 0.62 ? A * (1 - ss((u - 0.5) / 0.12)) : u < 0.8 ? 0 : A * ss((u - 0.8) / 0.2);
  } else if (q.gedrag === 'bots') {
    const w = t * 6.283 / q.period + q.phase * 6.283, A = q.hw - 1.6; o.d = Math.max(-A, Math.min(A, (q.d || 0) + Math.sin(w) * A * 0.75 + Math.sin(w * 2.3 + 1) * 1.6)); o.s = q.s0 + Math.cos(w * 1.3 + q.phase * 4) * (q.as ?? 7);
  } else if (q.gedrag === 'straal') {
    const u = frac(t / q.period + q.phase); q.aan = u < (q.aanDeel || 0.5); q.u2 = u;
  } else if (q.gedrag === 'slang') {
    const x = frac((t * q.v - q.i * q.tussen) / q.len + q.phase) * q.len; o.s = q.s0 + x; q.u = x / q.len; const A = q.hw - q.r - 0.3; o.d = Math.max(-A, Math.min(A, (q.d || 0) + Math.sin(x / q.golf + q.phase * 6) * q.zwaai + (q.breed ? (frac(q.i * 0.618) - 0.5) * q.breed : 0)));
  } else if (q.gedrag === 'stuit') {
    const L = 2 * q.hw + 6, x = frac(t * q.v / L + q.phase) * L - L / 2; o.d = x * q.kant; o.s = q.s0 + x * 0.8; q.uit = Math.max(0, Math.abs(x) - q.hw - 0.4); const b = frac(x / 6.2 + 0.5); q.op = 4 * b * (1 - b) * 3.6; q.rolD = x * q.kant;
  } else if (q.gedrag === 'boog') {
    const u = frac(t / q.period + q.phase) / 0.42, A = q.wijd || q.hw + 5; q.uit = u > 1 ? 9 : 0; o.d = (q.d || 0) + (u * 2 - 1) * A * q.kant; q.op = 4 * u * (1 - u) * q.hoog - 1; q.boogh = Math.atan2(4 * q.hoog * (1 - 2 * u), 2 * A);
  } else if (q.gedrag === 'duik') {
    const u = frac(t / q.period + q.phase), a = q.i ? DUIK.boog : 0; q.u2 = u; o.d = (q.d || 0) + (q.i ? 1 : -1) * q.kant * DUIK.R; q.uit = u > a && u < a + DUIK.lijf ? 0 : 9;
  } else if (q.gedrag === 'stap') {
    const w = t * 6.283 / q.period + q.phase * 6.283; o.d = (q.d || 0) + Math.sin(w) * q.uitw; q.loop = Math.cos(w);
  } else if (q.gedrag === 'slinger') {
    q.schuin = Math.sin(t * 6.283 / q.period + q.phase * 6.283) * q.hoek; o.d = (q.d0 || 0) + Math.sin(q.schuin) * q.arm; q.op = (1 - Math.cos(q.schuin)) * q.arm + 0.25;
  } else if (q.gedrag === 'hap') {
    // kijkt rond (0 tot 0,5), haalt uit (je hebt een halve tel), hapt, blijft even beneden, en komt weer omhoog
    const u = frac(t / q.period + q.phase); q.u2 = u; q.hap = u < 0.5 ? 0 : u < 0.63 ? -0.28 * ss((u - 0.5) / 0.13) : u < 0.675 ? -0.28 + 1.28 * (u - 0.63) / 0.045 : u < 0.8 ? 1 : 1 - ss((u - 0.8) / 0.2); q.op = (1 - Math.max(0, q.hap)) * 5.4;
  } else if (q.gedrag === 'zweef') {
    const w = t * 6.283 / q.period + q.phase * 6.283; q.op = 2.7 + Math.sin(w) * 2.5; q.w = t * 0.7 + q.phase * 9; o.d = (q.d || 0) + Math.sin(w * 0.5) * q.zwaai;
  } else if (q.gedrag === 'wals') {
    walsPlek(o, q, t);
  } else if (q.gedrag === 'wiek') {
    wiekPlek(o, q, t);
  } else if (q.gedrag === 'draai') {
    const w = q.kant * t * 6.283 / q.period + q.phase * 6.283 + (q.hoek || 0); q.w = w; if (q.R) { o.s = q.s0 + Math.cos(w) * q.R; o.d = q.d0 + Math.sin(w) * q.R; }
  }
}
// Alles wat op jou reageert in plaats van op de raceklok (q.lokaal). pl = de speler op dit toestel. x = zo ver is het nog tot daar.
// Een groot dier dat oversteekt (schrik), of de chauffeur van een pistenbully, ziet je komen. Stuur je al opzij, dan hupt het (of remt hij) vlak voor je neus: rakelings. Wie er recht op af rijdt, rijdt er recht op.
const SCHRIK = { van: 0.4, tot: 0.95, ver: 1.6, tijd: 0.4 };
export function schrikt(o, pl, t) {
  const q = o.dier || o.mover, x = pl.path === o.path ? o.s - pl.s : 999, dd = o.d - pl.d; if (x > 60 || x < -14 || q.spT > t) { q.spT = null; q.spY = 0; return false; }
  const nu = q.spT == null && x > 2 && x < Math.max(8, pl.v * 0.5) && Math.abs(dd) > SCHRIK.van && Math.abs(dd) < o.r + SCHRIK.tot && pl.h < (q.h || 9); if (nu) { q.spT = t; q.spK = dd > 0 ? 1 : -1; }
  if (q.spT != null) { const u = Math.min(1, (t - q.spT) / SCHRIK.tijd); o.d += q.spK * SCHRIK.ver * u * (2 - u); q.spY = Math.sin(u * Math.PI) * 0.7; }
  return nu;
}
export function richt(o, pl, t) {
  const q = o.dier, x = pl.path === o.path ? q.s0 - pl.s : 999; if (q.gedrag === 'haas') { haasRicht(o, pl, t); return; } if (q.gedrag === 'samen') { samenPlek(o, pl, t); return; } q.x = x;
  if (x > (q.ver || q.voor) + 30) { q.tv = null; q.mik = null; q.klap = null; q.u2 = 0; q.op = 0; if (q.gedrag === 'bres') { q.open = false; o.weg = 0; } if (q.gedrag === 'sluis') { q.mis = false; q.weer = null; q.op = 5.2; } if (q.gedrag === 'schuif') o.d = q.kant * (q.hw + q.r); q.uit = q.gedrag === 'lont' || q.gedrag === 'omval' || q.gedrag === 'bres' || q.gedrag === 'sluis' || q.gedrag === 'schuif' ? 0 : 9; return; }   // een nieuwe race, of nog lang niet
  if (q.gedrag === 'lont') { if (q.tv == null && x < q.ver && x > -4) q.tv = t; q.uit = q.klap != null ? 9 : 0; }   // de lont brandt; de knal zelf komt van knalStap (kick13.js)
  else if (q.gedrag === 'omval') {
    if (q.tv == null && x < q.ver && x > -4) q.tv = t; q.u2 = q.tv == null ? 0 : Math.max(0, Math.min(1.6, (t - q.tv) / q.duur));
  } else if (q.gedrag === 'sluis') sluisRicht(o, pl, t, x);
  else if (q.gedrag === 'schuif') schuifRicht(o, pl, t, x);
  else if (q.gedrag === 'gooi') {
    // de banaan (of kokosnoot) is precies bij jou op handhoogte: hoe hoog hij hangt, hangt af van hoe ver jij nog bent
    const u = 1 - x / q.ver; q.uit = u > 0 && q.klap == null ? 0 : 9; q.u2 = Math.max(0, u); if (u <= 0) return;
    if (q.mik == null) { const m = q.hw - 1.7, e = q.goed === false ? 0 : pl.d > 0.6 ? -2.7 : pl.d < -0.6 ? 2.7 : q.kant * -2.7; q.mik = Math.max(-m, Math.min(m, pl.d + e)); q.tv = t; }   // een banaan net naast jou (erheen!), een kokosnoot recht op je af (weg daar!)
    o.d = q.mik; q.op = u < 1 ? 3.4 - 2.5 * u + 18 * u * (1 - u) : Math.max(0.1, 0.9 - (u - 1) * 14); if (u > 1.3) q.uit = 9;
  } else if (q.gedrag === 'inslag') {
    const u = (q.ver - x) / (q.ver - q.voor); q.u2 = u; q.uit = u > 0 ? 0 : 9; if (u <= 0) return;
    if (q.mik == null) { const m = q.hw - 1.8; q.mik = q.vast ? q.d || 0 : Math.max(-m, Math.min(m, pl.d * 0.8 + (q.d || 0))); }
    o.d = q.mik; q.op = u < 1 ? 60 * (1 - u) : 0; if (u >= 1 && q.tv == null) q.tv = t;
  } else if (q.gedrag === 'bres') {
    if (!q.open && x < q.voor && x > -4) { q.open = true; q.tv = t; o.weg = 0; } if (q.open && !(o.weg > t)) { o.weg = t + 6; o.wegT = q.tv; o.wegV = pl.v * 1.6; o.wegD = (q.i % 2 ? 1 : -1) * (0.5 + (q.s0 * 7 + (q.d || 0) * 3) % 1); }
  }
}
// wie er achter je aan zit (TR.jager): de naam in het vakje bovenaan, wat er staat als hij vertrekt, en als hij je heeft
export const JAGERS = { ...JAGERS8, ...JAGERS9, ...JAGERS10, ...JAGERS11, ...JAGERS12, ...JAGERS13, stier: ['STIER', 'DE STIER!', 'OP DE HOORNS!'], steen: ['STEEN', 'DE REUZENSTEEN!', 'PLAT!'], brug: ['BRUG', 'DE BRUG BREEKT!', 'MEEGESLEURD!'], koetsj: ['KOETS', 'OP HOL GESLAGEN!', 'OVERREDEN!'],
  domino: ['DOMINO', 'DE DOMINOSTENEN VALLEN!', 'ONDER DE STENEN!'], lont: ['LONT', 'DE LONT BRANDT!', 'BOEM!'],
  trex: ['T-REX', 'EEN T-REX!', 'OPGEGETEN!'], rover: ['MARSWAGEN', 'DE MARSWAGEN KOMT!', 'OVERREDEN!'], tegels: ['BAAN', 'DE BAAN VERDWIJNT!', 'WEG IS DE BAAN!'], spookschip: ['SPOOKSCHIP', 'HET SPOOKSCHIP!', 'GEËNTERD!'], spookkar: ['SPOOKKAR', 'DE SPOOKKAR KOMT!', 'BOE!'] };
