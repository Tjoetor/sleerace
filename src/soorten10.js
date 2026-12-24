// Wat je tegenkomt op de pistes van ronde 3 (24 dec, stap 8). De afspraken staan bovenaan dieren.js; het beeld staat in dieren10.js en jagers10.js. 'dans' en 'nies' staan in kick10.js.
export const SOORTEN10 = {
  // Sneeuwkasteel: een sneeuwballengevecht
  soldaat: { r: 0.5, l: 0.5, h: 1.8, raak: 'licht', gedrag: 'staat' },                                            // een sneeuwsoldaat met een emmer als helm
  worp: { r: 0.55, l: 0.55, h: 1.2, raak: 'licht', gedrag: 'boog', period: 2.8, hoog: 5.2, rem: 0.88 },            // een sneeuwbal die in een boog over de baan vliegt
  rolbal: { r: 1.1, l: 1.1, h: 2.1, raak: 'zacht', gedrag: 'rol', v: 14, len: 110, zwaai: 1.8, rolt: true },         // een grote sneeuwbal rolt met je mee
  choco: { r: 0.95, l: 0.9, h: 2.4, raak: 'pluk', gedrag: 'staat' },                                               // een dampende mok chocolademelk
  sleetje: { r: 0.6, l: 0.9, h: 1.1, raak: 'licht', gedrag: 'steek', period: 7 },                                   // een kind trekt zijn slee over de piste
  // Paardenren
  renpaard: { r: 0.8, l: 1.5, h: 2.3, raak: 'stuiter', gedrag: 'rol', n: 2, v: 26, len: 170, zwaai: 1.0 },          // ze galopperen met je mee, en springen over dezelfde heggen (hop)
  dressuur: { r: 0.7, l: 0.8, h: 2.3, raak: 'stuiter', gedrag: 'kudde', n: 5, v: 2.6, gat: 9, tussen: 3.4, langs: true },   // witte paarden op een rij, met hoge benen
  veulen: { r: 0.6, l: 0.6, h: 1.4, raak: 'blij', gedrag: 'spring', period: 7 },
  hoefijzer: { r: 0.95, l: 0.9, h: 2.6, raak: 'pluk', gedrag: 'staat' },
  jockey: { r: 0.5, l: 0.5, h: 1.8, raak: 'licht', gedrag: 'steek', period: 6 },                                    // hij loopt zijn paard achterna
  // Reuzenkeuken: jij bent zo groot als een suikerklontje
  spiegelei: { r: 1.0, l: 1.0, h: 0.5, raak: 'kolk', gedrag: 'staat' },                                             // glad: je tolt rond
  keukenei: { r: 0.85, l: 0.85, h: 1.7, raak: 'licht', gedrag: 'rol', n: 3, v: 13, len: 120, zwaai: 2.4 },            // eieren rollen van het aanrecht. KRAK
  deegrol: { r: 2.2, l: 0.8, h: 1.5, raak: 'stuiter', gedrag: 'bots', period: 6, as: 9 },
  peper: { r: 0.8, l: 0.8, h: 3, raak: 'nies', gedrag: 'staat' },
  garde: { r: 1.0, l: 1.0, h: 9, raak: 'stuiter', gedrag: 'bots', period: 6.5, as: 6 },                              // een klopper die door de slagroom raast
  druppel: { r: 0.95, l: 0.95, h: 3.4, raak: 'nat', gedrag: 'val', period: 2.6 },                                    // de kraan lekt
  bes: { r: 0.95, l: 0.9, h: 2.4, raak: 'pluk', gedrag: 'staat' },                                                   // een aardbei
  koekje: { r: 0.55, l: 0.55, h: 1.3, raak: 'licht', gedrag: 'kudde', n: 6, v: 2.8, gat: 7, tussen: 1.7 },            // peperkoekmannetjes op de vlucht
  // IJspaleis
  dansers: { r: 0.9, l: 0.9, h: 2.1, raak: 'dans', gedrag: 'wals', period: 6, wijd: 2.6 },                           // twee pinguïns in rok walsen over de spiegelvloer
  ijsbeeld: { r: 0.85, l: 0.85, h: 3.2, raak: 'zacht', gedrag: 'staat' },                                            // een standbeeld van ijs: met een boost vliegt het aan scherven
  luster: { r: 1.3, l: 1.2, h: 2.4, raak: 'zacht', gedrag: 'slinger', period: 5, arm: 11, hoek: 0.62 },              // een kroonluchter zwaait over de zaal
  butler: { r: 0.45, l: 0.45, h: 1.5, raak: 'licht', gedrag: 'steek', period: 6.5 },                                  // een pinguïn met een dienblad
  muiltje: { r: 0.95, l: 0.9, h: 2.4, raak: 'pluk', gedrag: 'staat' },                                               // het glazen muiltje dat iemand op het bal verloor
  // Bazaar
  koopman: { r: 0.5, l: 0.5, h: 1.9, raak: 'licht', gedrag: 'steek', period: 8 },
  kruik: { r: 0.45, l: 0.45, h: 1.2, raak: 'licht', gedrag: 'staat' },                                                // aardewerk. KLETTER
  handkar: { r: 0.95, l: 0.8, h: 2.0, raak: 'zacht', gedrag: 'steek', period: 11 },                                    // een kar vol meloenen
  cobra: { r: 0.8, l: 0.8, h: 3.2, raak: 'stuiter', gedrag: 'straal', period: 4.2, aanDeel: 0.55 },                    // hij danst uit zijn mand als de fluit speelt
  kruiden: { r: 1.0, l: 0.9, h: 2.4, raak: 'pluk', gedrag: 'staat' },                                                 // een wolk paprikapoeder of kurkuma
  karavaan: { r: 1.0, l: 1.3, h: 2.6, raak: 'zwaar', gedrag: 'slang', n: 4, v: 3, len: 90, tussen: 5, zwaai: 1.6, golf: 26 },
  straatkat: { r: 0.35, l: 0.45, h: 0.7, raak: 'licht', gedrag: 'steek', period: 4.6 },
};
// [het vakje bovenaan, wat er staat als hij vertrekt, wat er staat als hij je heeft]
export const JAGERS10 = {
  reuzebal: ['REUZENBAL', 'DE REUZENSNEEUWBAL!', 'INGEROLD!'], ren: ['PAARDEN', 'DE RENPAARDEN KOMEN!', 'INGEHAALD!'], vorst: ['VORST', 'HET IJS KOMT!', 'BEVROREN!'],
};
