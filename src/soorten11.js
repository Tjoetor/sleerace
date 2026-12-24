// Wat je tegenkomt op de pistes van ronde 3, tweede helft (24 dec, stap 8). De afspraken staan bovenaan dieren.js; het beeld staat in dieren11.js en jagers11.js. 'laad' en 'splat' staan in kick11.js.
export const SOORTEN11 = {
  // Onweer
  lading: { r: 1.35, l: 1.2, h: 2.6, raak: 'laad', gedrag: 'inslag', lokaal: true, ver: 118, voor: 36 },                 // de bliksem slaat vlak voor je in: rij erdoor
  tesla: { r: 2.05, l: 0.4, h: 2.8, raak: 'schok', gedrag: 'straal', period: 2.8, aanDeel: 0.5 },                         // twee spoelen met een boog van stroom ertussen, aan en uit
  professor: { r: 0.5, l: 0.5, h: 1.9, raak: 'licht', gedrag: 'steek', period: 5.5 },
  vat: { r: 0.6, l: 0.6, h: 1.5, raak: 'licht', gedrag: 'staat' },                                                        // een vat vol groen spul
  gloeilamp: { r: 0.95, l: 0.9, h: 2.6, raak: 'pluk', gedrag: 'staat' },
  dakpan: { r: 0.45, l: 0.45, h: 1.6, raak: 'licht', gedrag: 'waai', v: 11 },
  paraplu: { r: 0.75, l: 0.7, h: 2.2, raak: 'licht', gedrag: 'waai', v: 7 },
  windhoos: { r: 1.15, l: 1.1, h: 6, raak: 'hoos', gedrag: 'waai', v: 4.4 },                                             // rij erin en je vliegt (ruimte.js)
  // Circus: de dieren zitten op de tribune, de mensen doen de kunstjes
  eenwieler: { r: 0.5, l: 0.5, h: 2.4, raak: 'licht', gedrag: 'steek', period: 5 },
  clownauto: { r: 1.05, l: 1.5, h: 2.2, raak: 'stuiter', gedrag: 'rol', v: 16, len: 140, zwaai: 3.2 },                    // veel te klein voor vier clowns
  acrobaat: { r: 0.6, l: 0.55, h: 1.9, raak: 'licht', gedrag: 'kudde', n: 5, v: 4.6, gat: 9, tussen: 2.6 },               // radslagen, van de ene kant naar de andere
  roomtaart: { r: 0.62, l: 0.62, h: 2.2, raak: 'splat', gedrag: 'gooi', goed: false, lokaal: true, ver: 64 },        // van de tribune recht naar jou gegooid: weg daar! De roze ring wijst waar hij neerkomt
  jongleur: { r: 0.6, l: 0.55, h: 2.0, raak: 'licht', gedrag: 'staat' },
  steltman: { r: 0.1, l: 0.1, h: 0, raak: 'geen', gedrag: 'stap', period: 8, uitw: 1.5, poten: 2.3, pootS: 'stelt', tweebenig: true },      // tussen zijn stelten door
  stelt: { r: 0.34, l: 0.4, h: 7, raak: 'stuiter', gedrag: 'stap', period: 8, uitw: 1.5 },
  neus: { r: 0.95, l: 0.9, h: 2.6, raak: 'pluk', gedrag: 'staat' },                                                      // een clownsneus. TOET
  // Parijs
  mime: { r: 1.35, l: 0.8, h: 2.4, raak: 'stuiter', gedrag: 'steek', period: 9 },                                        // hij zit in een doos die je niet ziet
  ober: { r: 0.5, l: 0.5, h: 2.0, raak: 'licht', gedrag: 'steek', period: 6 },
  poedel: { r: 0.42, l: 0.5, h: 0.9, raak: 'licht', gedrag: 'kudde', n: 5, v: 2.8, gat: 8, tussen: 1.8 },
  duiven: { r: 1.5, l: 1.4, h: 1.8, raak: 'blij', gedrag: 'staat' },                                                     // een hele vlucht: ROEKOE
  schilder: { r: 0.85, l: 0.6, h: 2.0, raak: 'zacht', gedrag: 'staat' },
  terras: { r: 0.9, l: 0.9, h: 2.6, raak: 'zacht', gedrag: 'staat' },
  croissant: { r: 0.95, l: 0.9, h: 2.6, raak: 'pluk', gedrag: 'staat' },
  macaron: { r: 0.9, l: 0.9, h: 1.7, raak: 'licht', gedrag: 'rol', n: 3, v: 14, len: 120, zwaai: 2.2, rolt: true },
  brommer: { r: 0.6, l: 1.1, h: 2.0, raak: 'zacht', gedrag: 'rol', v: 20, len: 150, zwaai: 1.5 },                         // de bakker brengt zijn stokbroden rond
  // Uitbarsting
  compy: { r: 0.34, l: 0.45, h: 0.9, raak: 'licht', gedrag: 'slang', n: 12, v: 18, len: 130, tussen: 3.0, zwaai: 1.4, golf: 24, breed: 9 },   // een hele zwerm kleintjes op de vlucht
  vluchter: { r: 1.15, l: 1.7, h: 2.2, raak: 'stuiter', gedrag: 'rol', v: 17, len: 160, zwaai: 1.8 },                       // een triceratops in galop
  lavabom: { r: 1.0, l: 1.0, h: 1.8, raak: 'zacht', gedrag: 'val', period: 3.1 },
  dreumes: { r: 1.0, l: 0.95, h: 2.4, raak: 'pluk', gedrag: 'staat' },                                                    // een babydino die niet durft: spring maar achterop
  // Neonstad
  zweefauto: { r: 1.1, l: 1.6, h: 1.7, raak: 'stuiter', gedrag: 'kudde', n: 4, v: 8, gat: 11, tussen: 7, langs: true },     // het kruispunt
  tegenauto: { r: 1.0, l: 2.0, h: 1.7, raak: 'zwaar', gedrag: 'slang', n: 3, v: -13, len: 190, tussen: 30, zwaai: 1.2, golf: 60 },
  koerier: { r: 0.55, l: 0.6, h: 2.4, raak: 'licht', gedrag: 'waai', v: 8 },                                             // een drone met een pakje
  robohond: { r: 0.6, l: 0.7, h: 1.1, raak: 'blij', gedrag: 'spring', period: 7 },
  noedels: { r: 0.95, l: 0.9, h: 2.6, raak: 'pluk', gedrag: 'staat' },
  veegbot: { r: 0.95, l: 1.0, h: 1.8, raak: 'zacht', gedrag: 'rol', v: 11, len: 90, zwaai: 3 },
};
// [het vakje bovenaan, wat er staat als hij vertrekt, wat er staat als hij je heeft]
export const JAGERS11 = {
  bui: ['ONWEER', 'DE DONDERWOLK KOMT!', 'GEFLITST!'], halter: ['HALTER', 'DE STERKE MAN LIET LOS!', 'GEPLET!'], peloton: ['PELOTON', 'HET PELOTON KOMT!', 'INGELOPEN!'],
  lavagolf: ['LAVA', 'DE LAVA KOMT!', 'VERBRAND ZITVLAK!'], politie: ['POLITIE', 'TE SNEL GEREDEN!', 'BOETE!'],
};
