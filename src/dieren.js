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
// raak: 'zwaar' = crash; 'licht' = het vliegt opzij en je verliest wat vaart; 'zacht' = zelfde, maar je verliest veel vaart (hooi doet geen pijn);
//       'breek' = breekt met boost, anders een crash. Met een boost knal je door alles wat niet zwaar is, zonder vaart te verliezen.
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
  }
}
// wie er achter je aan zit (TR.jager): de naam in het vakje bovenaan, wat er staat als hij vertrekt, en als hij je heeft
export const JAGERS = { stier: ['STIER', 'DE STIER!', 'OP DE HOORNS!'] };
