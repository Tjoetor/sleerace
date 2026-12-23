// Wat je tegenkomt op de pistes van ronde 2 (23 dec, stap 8). De afspraken staan bovenaan dieren.js; het beeld staat in dieren8.js en jagers3d.js.
export const SOORTEN9 = {
  // Vuurwerk
  vuurfontein: { r: 1.0, l: 0.9, h: 3.4, raak: 'licht', gedrag: 'straal', period: 2.8, aanDeel: 0.55 },           // spuit vonken: rij erdoor als hij even uit is
  zonwiel: { r: 0.55, l: 0.55, h: 9, raak: 'stuiter', gedrag: 'draai', period: 4.6, armen: 3, stralen: [1.7, 2.9], armS: 'vonkarm' },
  vonkarm: { r: 0.5, l: 0.5, h: 1.5, raak: 'stuiter', gedrag: 'draai', period: 4.6 },
  grondbloem: { r: 0.8, l: 0.8, h: 1.1, raak: 'stuiter', gedrag: 'bots', period: 5, as: 5 },                      // tolt vonkend over de piste
  gil: { r: 0.7, l: 0.7, h: 2.6, raak: 'licht', gedrag: 'waai', v: 11 },                                         // een gillende keukenmeid vliegt dwars over
  vonkster: { r: 1.0, l: 1.0, h: 2.6, raak: 'pluk', gedrag: 'staat' },
  // Huskyrit
  worst: { r: 1.0, l: 0.9, h: 2.4, raak: 'pluk', gedrag: 'staat' },                                              // een sliert worst: de honden worden er wild van
  eland: { r: 1.1, l: 1.2, h: 2.6, raak: 'zwaar', gedrag: 'steek', period: 13 },
  ijsvisser: { r: 0.6, l: 0.55, h: 1.4, raak: 'zacht', gedrag: 'staat' },
  wak: { r: 1.25, l: 1.25, h: 0.35, raak: 'kolk', gedrag: 'staat' },
  hondenslee: { r: 0.85, l: 3.4, h: 1.5, raak: 'stuiter', gedrag: 'rol', n: 3, v: 25, len: 160, zwaai: 2.2 },
  // Bijenkorf: jij bent zo klein als een mier
  bij: { r: 0.65, l: 0.65, h: 2.6, raak: 'licht', gedrag: 'waai', v: 6 },
  rups: { r: 0.62, l: 0.65, h: 1.2, raak: 'zacht', gedrag: 'kudde', n: 6, v: 1.9, gat: 9, tussen: 1.05, langs: true },
  lieveheer: { r: 1.05, l: 1.0, h: 1.3, raak: 'stuiter', gedrag: 'steek', period: 10 },
  mier: { r: 0.42, l: 0.4, h: 0.8, raak: 'licht', gedrag: 'kudde', n: 8, v: 3.2, gat: 7, tussen: 1.5 },
  dauw: { r: 1.0, l: 1.0, h: 2.4, raak: 'pluk', gedrag: 'staat' },
  beer: { r: 1.35, l: 1.2, h: 2.8, raak: 'zwaar', gedrag: 'steek', period: 14 },
  // Ridderkasteel
  ridder: { r: 0.85, l: 1.7, h: 2.8, raak: 'zwaar', gedrag: 'slang', n: 1, v: -13, len: 150, tussen: 6, zwaai: 1.2, golf: 30 },   // met een lans recht op je af
  kwintijn: { r: 1.3, l: 0.45, h: 2.6, raak: 'spin', gedrag: 'staat' },
  wacht: { r: 0.45, l: 0.45, h: 1.9, raak: 'licht', gedrag: 'staat' },
  valhek: { r: 6.5, l: 0.4, h: 99, raak: 'zwaar', gedrag: 'hef', period: 5 },
  harnas: { r: 0.5, l: 0.5, h: 2.0, raak: 'licht', gedrag: 'staat' },
  // Westerntrein
  bizon: { r: 1.15, l: 1.2, h: 2.1, raak: 'zwaar', gedrag: 'steek', period: 11 },
  bandiet: { r: 0.5, l: 0.5, h: 1.9, raak: 'licht', gedrag: 'steek', period: 8 },
  buit: { r: 0.95, l: 0.9, h: 2.4, raak: 'pluk', gedrag: 'staat' },                                              // een zak geld van de bank
  drasine: { r: 1.2, l: 1.3, h: 2.2, raak: 'zacht', gedrag: 'rol', v: 15, len: 120, zwaai: 0.6 },
};
// [het vakje bovenaan, wat er staat als hij vertrekt, wat er staat als hij je heeft]
export const JAGERS9 = {
  zwerm: ['ZWERM', 'DE BIJEN ZIJN BOOS!', 'GEPRIKT!'], ridderz: ['RIDDER', 'DE ZWARTE RIDDER!', 'VAN JE SLEE GESTOTEN!'], trein: ['TREIN', 'DE TREIN KOMT!', 'VAN HET SPOOR!'],
};
