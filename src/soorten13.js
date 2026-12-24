// Wat je tegenkomt op de pistes van ronde 4, tweede helft (24 dec, stap 8). De afspraken staan bovenaan dieren.js; het beeld staat in dieren13.js en jagers13.js. 'knal', 'helm', 'pof', 'gong', 'gloei' en het gedrag 'samen' staan in kick13.js.
export const SOORTEN13 = {
  // Steengroeve
  mijntruck: { r: 0.1, l: 0.1, h: 0, raak: 'geen', gedrag: 'samen', lokaal: true, mee: 0.42, zwaai: 0.8, door: 2.9, wielen: [-4.6, 3.9], wijd: 3.75, wielS: 'truckwiel', plus: 3 },   // zo groot als een huis: tussen de wielen is er plaats
  truckwiel: { r: 0.8, l: 2.1, h: 4.8, raak: 'stuiter', gedrag: 'samen', lokaal: true },
  tnt: { r: 0.75, l: 0.7, h: 1.4, raak: 'knal', gedrag: 'lont', lokaal: true, ver: 70 },                                    // een kist dynamiet: hij springt precies als jij voorbijrijdt
  bouwhelm: { r: 0.95, l: 0.9, h: 2.6, raak: 'helm', gedrag: 'staat' },                                                    // drie helmen = een schild
  losband: { r: 1.1, l: 1.1, h: 2.2, raak: 'stuiter', gedrag: 'stuit', v: 5.2, rolt: true },                                // een losse truckband die dwars over de weg stuitert
  shovel: { r: 1.25, l: 1.3, h: 2.5, raak: 'zwaar', gedrag: 'steek', period: 12 },                                          // een kleine graaflader met een bak vol stenen
  drilboor: { r: 0.6, l: 0.55, h: 1.9, raak: 'licht', gedrag: 'staat' },                                                   // DRRRRRR
  rotsblok: { r: 0.95, l: 0.95, h: 1.7, raak: 'zacht', gedrag: 'val', period: 3.3 },                                       // valt uit de grijper
  mol: { r: 0.6, l: 0.55, h: 1.2, raak: 'blij', gedrag: 'straal', period: 3.4, aanDeel: 0.6 },                              // een mol met een helm op steekt zijn kop uit de weg
  // Popcorn
  korrel: { r: 0.95, l: 0.75, h: 1.2, raak: 'pof', gedrag: 'staat' },                                                      // een maïskorrel zo groot als jij: POF
  popdoos: { r: 0.65, l: 0.6, h: 2.0, raak: 'zacht', gedrag: 'steek', period: 8 },                                          // een emmer popcorn op sportschoenen
  kaartje: { r: 0.95, l: 0.9, h: 2.6, raak: 'pluk', gedrag: 'staat' },                                                     // een gouden bioscoopkaartje
  filmrol: { r: 1.0, l: 0.95, h: 1.9, raak: 'licht', gedrag: 'rol', n: 3, v: 14, len: 120, zwaai: 2.2, rolt: true },
  hotdog: { r: 0.5, l: 0.9, h: 1.1, raak: 'licht', gedrag: 'kudde', n: 4, v: 3.4, gat: 9, tussen: 3, langs: true },          // vier teckels in een broodje
  cola: { r: 1.05, l: 1.05, h: 7, raak: 'hoos', gedrag: 'straal', period: 3.4, aanDeel: 0.55 },                              // een beker die spuit: BRUIS, en je vliegt
  zoutvat: { r: 0.7, l: 0.65, h: 2.2, raak: 'licht', gedrag: 'spring', period: 7 },
  plof: { r: 0.8, l: 0.8, h: 1.5, raak: 'licht', gedrag: 'val', period: 2.7 },                                             // popcorn die uit de lucht valt
  // Chinese Muur
  gong: { r: 1.5, l: 0.5, h: 3.4, raak: 'gong', gedrag: 'staat' },
  panda: { r: 0.95, l: 0.9, h: 1.7, raak: 'stuiter', gedrag: 'rol', v: 11, len: 90, zwaai: 2.6, rolt: true },                // een panda die koprollen maakt
  lantaarn: { r: 0.95, l: 0.9, h: 2.6, raak: 'pluk', gedrag: 'staat' },                                                   // een rode lantaarn
  kraanv: { r: 0.5, l: 0.5, h: 2.1, raak: 'licht', gedrag: 'kudde', n: 5, v: 2.6, gat: 9, tussen: 2.3 },                     // kraanvogels op een rij
  leeuwdans: { r: 0.95, l: 1.1, h: 1.9, raak: 'blij', gedrag: 'spring', period: 7 },                                        // twee kinderen in één leeuwenpak
  vliegeraar: { r: 0.5, l: 0.5, h: 1.8, raak: 'licht', gedrag: 'steek', period: 7 },                                       // een kind dat achter zijn vlieger aan loopt
  // Reuzenspin: je bent zo klein als een mier
  kever: { r: 1.2, l: 1.4, h: 2.0, raak: 'stuiter', gedrag: 'steek', period: 11 },                                         // een neushoornkever: hij wipt je opzij
  duizendp: { r: 0.55, l: 0.6, h: 1.1, raak: 'licht', gedrag: 'slang', n: 18, v: 6.5, len: 130, tussen: 1.25, zwaai: 4.4, golf: 16 },   // en elke poot heeft een schoen
  slak: { r: 1.05, l: 1.2, h: 2.0, raak: 'stuiter', gedrag: 'steek', period: 22 },
  mot: { r: 0.75, l: 0.5, h: 2.4, raak: 'licht', gedrag: 'waai', v: 6 },
  pluis: { r: 1.05, l: 1.05, h: 5, raak: 'hoos', gedrag: 'waai', v: 3.6 },                                                // een paardenbloempluis: hou je vast en je zweeft
  lichtworm: { r: 0.95, l: 0.9, h: 2.6, raak: 'pluk', gedrag: 'staat' },                                                  // een glimworm met een lampje
  // Komeet: in zijn staart zweeft alles wat ooit kwijt was
  gloeivis: { r: 0.6, l: 0.7, h: 3, raak: 'gloei', gedrag: 'slang', n: 7, v: 10, len: 110, tussen: 4.2, zwaai: 3.6, golf: 15 },
  komeetbrok: { r: 1.1, l: 1.1, h: 2.3, raak: 'zacht', gedrag: 'slang', n: 4, v: -13, len: 150, tussen: 34, zwaai: 3.4, golf: 37 },   // ijs dat van de komeet afbreekt en op je af komt
  sonde: { r: 0.95, l: 0.9, h: 6, raak: 'pluk', gedrag: 'staat' },                                                        // een ruimtesonde die de weg kwijt is
  kwijt: { r: 0.75, l: 0.7, h: 1.9, raak: 'licht', gedrag: 'zweef', period: 6, zwaai: 1.4 },                               // een sok, een paraplu, een badeend, een sleutel
};
// [het vakje bovenaan, wat er staat als hij vertrekt, wat er staat als hij je heeft]
export const JAGERS13 = {
  remtruck: ['TRUCK', 'ZIJN REMMEN ZIJN STUK!', 'TOETER!'], popkar: ['POPKAR', 'DE POPKAR IS OP HOL!', 'BEDOLVEN ONDER DE POPCORN!'], steenleeuw: ['LEEUWEN', 'DE STENEN LEEUWEN LEVEN!', 'BRUL!'],
  sokkenspin: ['SPIN', 'DE REUZENSPIN WIL SPELEN!', 'INGEPAKT!'], zonnevlam: ['ZONNEVLAM', 'DE ZON STEEKT HAAR TONG UIT!', 'GEROOSTERD!'],
};
