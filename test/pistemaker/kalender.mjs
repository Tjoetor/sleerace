// Welke twee werelden botsen op welke dag? Hier kiest een mens; test/pistemaker.mjs rekent daarna uit welke baan er op die dag komt.
// Een dag krijgt een gekke regel erbij op woensdag, zaterdag en zondag (dan is er tijd om te spelen).

// de eerste weken en de feestdagen liggen vast: [maand en dag, landschap, gast]
export const VAST = [
  [1228, 'parijs', 'trex'], [1229, 'kerst', 'trein'], [1230, 'maan', 'kaas'],
  [102, 'piramide', 'nessie'], [103, 'bijen', 'ijsbeer'], [104, 'keuken', 'stier'], [105, 'fort', 'draak'], [106, 'snoep', 'bijen'], [107, 'stad', 'moeras'], [108, 'mars', 'zandworm'], [109, 'flipper', 'piramide'], [110, 'alm', 'slalom'],
  [111, 'spook', 'kasteel'], [112, 'bazaar', 'safari'], [113, 'regenb', 'onweer'], [114, 'boost', 'parijs'], [115, 'ijspal', 'uitbar'], [116, 'speel', 'trein'], [117, 'viking', 'breker'], [118, 'mijn', 'lamp'], [119, 'trein', 'neon'],
  [120, 'draak', 'popcorn'], [121, 'gat', 'circus'], [122, 'nacht', 'komeet'], [123, 'mammoet', 'trex'], [124, 'vuurwerk', 'china'], [125, 'canyon', 'paard'], [126, 'wolken', 'molen'], [127, 'varken', 'groeve'], [128, 'ontvoer', 'stier'], [129, 'popcorn', 'kaas'],
  [130, 'circus', 'spin'], [131, 'nessie', 'kasteel'],
  [206, 'china', 'draak'],      // Chinees nieuwjaar 2027
  [209, 'rad', 'trex'],         // carnaval
  [328, 'schuur', 'slalom'],    // Pasen: de klokken
  [401, 'maan', 'nessie'],      // 1 april
  [702, 'nessie', 'parijs'],    // de Ronde van Frankrijk vertrekt in Schotland
  [720, 'boost', 'parijs'],     // en rijdt door de Alpen
  [1031, 'spook', 'spin'],      // Halloween
  [1206, 'snoep', 'paard'],     // Sinterklaas: zijn paard en veel snoep
  [1213, 'kerst', 'ijsbeer'], [1221, 'kerst', 'popcorn'], [1226, 'kerst', 'kaas'],
];
// deze landschappen kloppen enkel in hun seizoen: [van, tot] in maand en dag
export const SEIZOEN = { kerst: [1210, 106] };
// wie past er goed in dit landschap? De beste eerst
export const PAREN = {
  boost: 'stier nessie uitbar popcorn neon', spelen: 'circus paard bijen speel trex breker', husky: 'safari breker komeet kaas spin onweer', fort: 'breker stier kasteel botten uitbar', slalom: 'botten neon komeet molen piramide breker',
  alm: 'trex trein popcorn nessie mars', varken: 'moeras mars ijsbeer piramide parijs', schuur: 'moeras trex komeet zandworm spin fabriek', bijen: 'uitbar kasteel popcorn speel trein', paard: 'parijs trein zandworm china draak neon', molen: 'nessie onweer draak moeras fabriek trex',
  kerst: 'speel', maan: 'stier lamp paard trein slalom', snoep: 'popcorn uitbar trex ijsbeer neon', spook: 'stier botten komeet nessie trein', speel: 'kaas parijs moeras groeve neon', wolken: 'draak komeet slalom parijs trein', regenb: 'bijen paard mars trex popcorn',
  kasteel: 'draak stier neon spin safari circus', keuken: 'kaas popcorn spin trex parijs', draak: 'ijsbeer kasteel komeet nessie slalom',
  nacht: 'neon spin draak onweer bijen', pinguin: 'parijs stier circus safari speel fort', schots: 'nessie molen uitbar kaas lamp trein', mammoet: 'fort neon zandworm china groeve', ijspal: 'china circus paard draak fort', ijsbeer: 'komeet safari popcorn stier trein fabriek',
  cactus: 'ijsbeer onweer stier botten parijs molen', piramide: 'trex speel neon kaas slalom', canyon: 'neon komeet trex uitbar stier', oase: 'molen moeras nessie popcorn kaas circus', trein: 'stier botten bijen mars trex', bazaar: 'kaas spin circus onweer slalom', lamp: 'draak onweer moeras molen bijen parijs',
  stuwdam: 'nessie breker moeras kaas uitbar', arend: 'molen draak safari bijen lamp speel', onweer: 'komeet fabriek trein paard nessie kasteel', groeve: 'botten mars piramide trein slalom circus', mijn: 'spin draak trein neon moeras',
  rad: 'speel safari stier lamp bijen', flipper: 'kaas komeet trex mars slalom', vuurwerk: 'draak stier botten uitbar trein', circus: 'kasteel molen speel mars onweer', popcorn: 'uitbar bijen moeras zandworm fabriek',
  noord: 'china breker paard uitbar nessie popcorn', japan: 'draak stier botten fort slalom spin', vulkaan: 'popcorn ijsbeer zandworm trein mars molen', stad: 'stier trex molen fabriek circus', viking: 'draak uitbar onweer fort lamp', himal: 'parijs slalom stier onweer komeet breker',
  safari: 'trein mars neon moeras ijsbeer lamp', nessie: 'molen slalom piramide popcorn bijen', parijs: 'kaas bijen onweer slalom neon', china: 'speel komeet piramide zandworm paard',
  trex: 'safari kasteel onweer neon paard kaas', botten: 'groeve piramide zandworm paard circus komeet', moeras: 'nessie onweer stier lamp safari fabriek', uitbar: 'draak ijsbeer slalom groeve speel paard', spin: 'bijen molen kasteel popcorn china ijsbeer',
  mars: 'parijs kaas groeve trein nessie', saturn: 'slalom lamp circus bijen draak molen', station: 'kaas moeras trex parijs onweer stier', ontvoer: 'safari kasteel uitbar speel draak', gat: 'fabriek botten lamp popcorn spin', fabriek: 'speel ijsbeer kaas bijen botten safari', neon: 'kasteel trex china paard draak zandworm', komeet: 'uitbar trein parijs safari moeras speel',
};
// Nooit samen. Een vrachtwagen of een vloedgolf hoort niet tussen de mensen, sneeuw en een ijsbreker niet in een wereld zonder sneeuw (dat laatste weet test/pistemaker.mjs zelf)
const DRUK = ['kerst', 'spelen', 'slalom', 'paard', 'molen', 'parijs', 'stad', 'neon', 'bazaar', 'rad', 'circus', 'japan', 'china', 'noord', 'himal', 'nessie', 'schuur', 'alm', 'husky', 'viking'];
export const NOOIT = { groeve: DRUK, uitbar: ['japan', 'bazaar'], lamp: ['japan'], china: ['japan'], kasteel: ['safari', 'bazaar'], neon: ['bazaar'], safari: ['circus'] };
// een andere regel (of regel:gast) dan de kalender koos: zoals het viel, vond de maker geen goede baan (te weinig winst op de binnenweg, te veel koeien)
export const ANDERS = { 102: 'ram:china', 106: 'platen', 131: 'spiegel', 217: 'platen', 414: 'ram', 516: 'mini', 523: 'spiegel:lamp', 609: 'spiegel', 703: 'glad:draak', 918: 'mini', 1009: 'nacht', 1119: 'nieuw:kasteel', 1226: 'nieuw' };
// na het kiezen nog deze dagen wisselen, in deze volgorde: zo is 26 december 2026 de eerste (met De T-rex in Parijs) zonder dat de rest van het jaar verschuift
export const RUIL = [[1226, 1228], [1227, 1228]];
