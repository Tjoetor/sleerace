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
//   slinger (period, phase, arm, hoek)   zwaait dwars over de piste aan een lange arm (q.op = hoogte, q.schuin)
// raak: 'zwaar' = crash; 'licht' = het vliegt opzij en je verliest wat vaart; 'zacht' = zelfde, maar je verliest veel vaart (hooi doet geen pijn);
//       'stuiter' = je botst opzij, zonder crash; 'nat' = een duw opzij; 'pluk' = goed om te raken: boost; 'val' = het gat in; 'breek' = breekt met boost, anders een crash. Met een boost knal je door alles wat niet zwaar is, zonder vaart te verliezen.
export const SOORTEN = {
  koe: { r: 1.0, l: 0.75, h: 1.7, raak: 'zwaar', gedrag: 'steek', period: 13 },
  stier: { r: 0.9, l: 1.2, h: 1.7, raak: 'zwaar', gedrag: 'steek', period: 8 },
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
  kameel: { r: 1.0, l: 0.9, h: 2.2, raak: 'zwaar', gedrag: 'steek', period: 12 },
  cactus: { r: 0.55, l: 0.55, h: 2.6, raak: 'licht', gedrag: 'staat' },
  tuimel: { r: 0.75, l: 0.75, h: 1.5, raak: 'licht', gedrag: 'waai', v: 5, rolt: true },              // tuimelkruid: de wind blaast het schuin over de piste
  koets: { r: 1.2, l: 2.8, h: 2.7, raak: 'zwaar', gedrag: 'rol', v: 21, len: 170, zwaai: 2.2 },       // een postkoets op hol
  mummie: { r: 0.5, l: 0.5, h: 1.9, raak: 'licht', gedrag: 'steek', period: 11 },
  schorp: { r: 0.6, l: 0.5, h: 0.5, raak: 'licht', gedrag: 'steek', period: 6 },
  gier: { r: 0.8, l: 0.5, h: 1.6, raak: 'licht', gedrag: 'steek', period: 7 },
  kroko: { r: 0.9, l: 1.6, h: 0.9, raak: 'zwaar', gedrag: 'steek', period: 14 },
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
};
const frac = (x) => x - Math.floor(x), ss = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };

// de hindernissen van één regel uit een pistesegment. s = plek langs de baan, hw = halve breedte van de piste daar.
export function maakDier(soort, s, o, hw) {
  const q = { ...SOORTEN[soort], ...o }, uit = [], n = q.gedrag === 'kudde' || q.gedrag === 'rol' ? q.n || 1 : 1;
  const L = q.gedrag === 'kudde' ? Math.max(n * q.tussen + q.gat, 2 * hw + 6) : 0;
  for (let i = 0; i < n; i++) uit.push({ path: 0, s, d: q.d || 0, r: q.r, dier: { ...q, soort, i, n, s0: s, hw, L, kant: q.kant || 1, phase: q.phase || 0 } });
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
    const x = frac((t * q.v + q.i * q.tussen) / q.L + q.phase) * q.L - q.L / 2; o.d = x * q.kant; o.s = q.s0 + Math.sin(q.i * 2.4) * 1.1; q.uit = Math.max(0, Math.abs(x) - q.hw - 0.4);   // uit: zo ver naast de piste
  } else if (q.gedrag === 'rol') {
    const per = q.len / q.v, u = frac(t / per + q.phase + q.i / q.n); o.s = q.s0 + u * q.len; o.d = (q.d || 0) + Math.sin(u * q.len / 17 + q.i * 2.1) * (q.zwaai || 0); q.u = u;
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
    const u = frac(t / q.period + q.phase); q.aan = u < 0.5; q.u2 = u;
  } else if (q.gedrag === 'slinger') {
    q.schuin = Math.sin(t * 6.283 / q.period + q.phase * 6.283) * q.hoek; o.d = (q.d0 || 0) + Math.sin(q.schuin) * q.arm; q.op = (1 - Math.cos(q.schuin)) * q.arm + 0.25;
  }
}
// wie er achter je aan zit (TR.jager): de naam in het vakje bovenaan, wat er staat als hij vertrekt, en als hij je heeft
export const JAGERS = { stier: ['STIER', 'DE STIER!', 'OP DE HOORNS!'], steen: ['STEEN', 'DE REUZENSTEEN!', 'PLAT!'], brug: ['BRUG', 'DE BRUG BREEKT!', 'MEEGESLEURD!'], koetsj: ['KOETS', 'OP HOL GESLAGEN!', 'OVERREDEN!'] };
