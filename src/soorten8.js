// Wat je tegenkomt op de pistes van stap 8 (23 dec: van 60 naar 100 pistes). De afspraken staan bovenaan dieren.js; het beeld staat in dieren7.js en jagers3d.js, de regels in kick8.js.
// Extra velden: rand = zoveel meter van de kant (kant: 1 rechts, -1 links); rem = zoveel van je vaart hou je over als je het omver rijdt; duw = de waterstraal duwt de andere kant op.
// Nieuwe soorten raak: 'bump' (bumper: kaatst je weg en geeft vaart), 'flip' (flipper: slaat je vooruit), 'goal' (rij erin en scoor), 'spin' (draaikruis: erdoor en hij tolt), 'blij' (duwtje, en het loopt gewoon door).
// De zandworm springt in een halve cirkel over de baan: straal R, zo dik, en `boog` en `lijf` = het deel van een ronde waarin de kop overkomt en waarin het lijf voorbijtrekt.
export const DUIK = { R: 5.7, dik: 1.25, boog: 0.34, lijf: 0.27 };
export const SOORTEN8 = {
  // Winterspelen
  curl: { r: 0.42, l: 0.42, h: 0.6, raak: 'licht', rem: 0.96, gedrag: 'staat' },                                  // een curlingsteen: jij bent de worp
  hockey: { r: 0.65, l: 0.5, h: 1.7, raak: 'zacht', gedrag: 'steek', period: 6 },
  keeper: { r: 0.75, l: 0.4, h: 1.8, raak: 'stuiter', gedrag: 'stap', period: 3.4, uitw: 1.7 },
  goal: { r: 2.5, l: 0.5, h: 2.2, raak: 'goal', gedrag: 'staat' },
  schaatser: { r: 0.5, l: 0.6, h: 1.6, raak: 'licht', gedrag: 'slang', n: 7, v: 21, len: 164, tussen: 4.6, zwaai: 4.8, golf: 21 },   // een ploeg schaatsers op één lijn
  // Kaasrace
  kaasdrager: { r: 1.7, l: 0.55, h: 1.7, raak: 'zacht', gedrag: 'steek', period: 11 },                           // twee mannen met een berrie vol kazen
  kaasje: { r: 0.75, l: 0.8, h: 1.5, raak: 'zacht', gedrag: 'rol', v: 14, len: 100, zwaai: 1.4, rolt: true },
  muis: { r: 0.36, l: 0.4, h: 0.6, raak: 'licht', gedrag: 'kudde', n: 6, v: 3.4, gat: 7, tussen: 1.4 },
  muizenval: { r: 1.25, l: 0.9, h: 0.8, raak: 'zacht', gedrag: 'straal', period: 3, aanDeel: 0.5 },              // klapt dicht, en gaat traag weer open
  // Regenboog
  valster: { r: 1.15, l: 1.1, h: 2.6, raak: 'pluk', gedrag: 'inslag', lokaal: true, ver: 132, voor: 46 },         // een ster valt voor je neer: pak hem
  eenhoorn: { r: 0.75, l: 1.1, h: 2.2, raak: 'blij', gedrag: 'rol', n: 3, v: 23, len: 154, zwaai: 2.6 },
  potgoud: { r: 1.0, l: 0.9, h: 1.8, raak: 'pluk', gedrag: 'staat' },
  // IJsbreker
  boei: { r: 0.75, l: 0.75, h: 2.6, raak: 'stuiter', gedrag: 'staat' },
  // Zandworm
  wormpje: { r: 0.75, l: 0.7, h: 2.2, raak: 'zacht', gedrag: 'straal', period: 3, aanDeel: 0.55 },               // schiet uit het zand omhoog
  worm: { r: 1.35, l: 1.4, h: 9, raak: 'zwaar', gedrag: 'duik', period: 6.5, n: 2 },                              // springt in een boog over de baan: gevaarlijk waar hij uit het zand komt en waar hij er weer in duikt, in het midden rij je eronderdoor
  tand: { r: 0.65, l: 0.65, h: 2.4, raak: 'stuiter', gedrag: 'staat' },
  // Stuwdam
  lek: { r: 2.1, l: 0.7, h: 2.4, raak: 'nat', gedrag: 'straal', period: 3.2, rand: 2.1, duw: -1 },               // een barst: het water spuit over je helft van de baan
  badkuip: { r: 0.8, l: 1.1, h: 1.2, raak: 'zacht', gedrag: 'rol', v: 15, len: 120, zwaai: 1.8 },
  // Flipperkast
  bumper: { r: 1.15, l: 1.1, h: 3, raak: 'bump', gedrag: 'staat' },
  flip: { r: 1.7, l: 1.5, h: 1.6, raak: 'flip', gedrag: 'staat', rand: 1.5 },
  draaikruis: { r: 1.2, l: 0.4, h: 2.4, raak: 'spin', gedrag: 'staat' },
  doelwit: { r: 0.85, l: 0.4, h: 1.5, raak: 'licht', rem: 0.97, gedrag: 'staat' },
  kogel: { r: 0.85, l: 0.85, h: 1.7, raak: 'stuiter', gedrag: 'rol', v: 16, len: 174, zwaai: 4, rolt: true },
  // Safari
  zebra: { r: 0.55, l: 0.5, h: 1.6, raak: 'zacht', gedrag: 'kudde', n: 6, v: 3.4, gat: 9, tussen: 2.3 },
  giraf: { r: 0.1, l: 0.1, h: 0, raak: 'geen', gedrag: 'stap', period: 11, uitw: 0.8, poten: 2.7, pootS: 'gpoot' },   // onder zijn buik door
  gpoot: { r: 0.35, l: 0.5, h: 9, raak: 'zwaar', gedrag: 'stap', period: 11, uitw: 0.8 },
  neushoorn: { r: 1.0, l: 1.5, h: 2.0, raak: 'zwaar', gedrag: 'slang', schrik: 1, n: 1, v: -11, len: 124, tussen: 6, zwaai: 2.2, golf: 24 },   // loopt recht naar je toe
  leeuw: { r: 0.9, l: 0.9, h: 1.0, raak: 'zwaar', gedrag: 'staat' },                                              // ligt te slapen
  termiet: { r: 0.9, l: 0.9, h: 3, raak: 'stuiter', gedrag: 'staat' },
  struisvogel: { r: 0.45, l: 0.6, h: 2.1, raak: 'zacht', gedrag: 'rol', n: 3, v: 24, len: 144, zwaai: 2.8 },
  olifant: { r: 1.8, l: 1.15, h: 3.2, raak: 'zwaar', gedrag: 'steek', schrik: 1, period: 15 },
  flamingo: { r: 0.4, l: 0.4, h: 1.6, raak: 'licht', gedrag: 'kudde', n: 7, v: 1.5, gat: 7, tussen: 1.5 },
  // Bottenravijn
  bot: { r: 0.42, l: 0.5, h: 0.9, raak: 'licht', rem: 0.95, gedrag: 'staat' },
  schedel: { r: 0.8, l: 0.85, h: 1.5, raak: 'zacht', gedrag: 'rol', v: 13, len: 136, zwaai: 2, rolt: true },
  raptorbot: { r: 0.5, l: 0.9, h: 1.7, raak: 'zacht', gedrag: 'rol', n: 3, v: 23, len: 150, zwaai: 2.6 },
  fossiel: { r: 0.5, l: 0.5, h: 1.3, raak: 'licht', gedrag: 'val', period: 3.6 },
};
// [het vakje bovenaan, wat er staat als hij vertrekt, wat er staat als hij je heeft]
export const JAGERS8 = {
  kaas: ['KAAS', 'DE REUZENKAAS ROLT!', 'PLATGEWALST!'], breker: ['SCHIP', 'DE IJSBREKER KOMT!', 'GEKRAAKT!'], worm: ['WORM', 'DE ZANDWORM KOMT!', 'OPGESLOKT!'],
  golf: ['GOLF', 'HET WATER KOMT!', 'MEEGESPOELD!'], kudde: ['KUDDE', 'DE KUDDE KOMT!', 'ONDER DE HOEVEN!'], botrex: ['SKELET', 'HIJ IS WAKKER!', 'OPGEKNABBELD!'],
};
