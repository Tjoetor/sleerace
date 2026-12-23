// Bouwstenen voor een piste: elke piste is een rij segmenten { len, turn (graden, + = rechts), c (kleur = helling), ... } die track.js aan elkaar rijgt.
// Let op bij een nieuwe piste: nooit meer dan ±70° opzij, bij de splitsing weer rond 0° (turn: 'recht' rekent dat zelf uit), lussen ver genoeg uit elkaar,
// en nergens langer dan een seconde of vijf niets. Nakijken: node test/baan.mjs <piste>.
import { t } from './i18n.js';
import { LIAAN_LEN } from './stunts.js';

// ---------------------------------------------------------------------------
// Bouwstenen van de achtbaan (22 dec, Andy: "De Blauwe Boostbaan is sterk", "Doe alle pistes"). Elke piste houdt haar eigen karakter, maar krijgt grote vallen,
// een rail, springveren en kettingen, en nergens nog meer dan een seconde of vijf waarin niets gebeurt (meten: test/tempo.mjs).
// Let op: de baan moet altijd bergaf (naar -z) blijven lopen, liefst nooit meer dan ±70° opzij: het landschap errond rekent daarop.
export const val = (len, slope = 1.05, x = {}) => ({ len, c: 'black', slope, val: true, ...x });           // de zwaartekracht neemt het over: tot 150 km/u, en in de lucht stuur je
export const kuip = (g) => ({ goot: true, hw: 7.5, bank: 0.5, c: 'blue', slope: 0.22, ...g });              // hoge wanden: voluit erdoor, de losse sneeuw ligt hoog tegen de buitenwand
export const ketting = (len, c, slope, a = 3, x = {}) => ({ len, c, slope, pads: [[14, -a], [14 + (len - 34) / 2, a], [len - 20, -a]], ...x });   // drie platen om en om: elke volgende duwt harder
// De splitsing van elke piste: de brede lus (rood). Er gebeurt van alles, maar de platen en de grote boost liggen links, op de moeilijke route: die wint een tel of drie. x = extra vlaggen op elk stuk.
export const splits = (x = {}, o = {}) => [
  { len: 24, c: 'red', hw: 8.5, mark: 'forkA' },
  { len: 60, turn: 50, c: 'red', hw: 8.5, bank: 0.3, gates: [[34, 4.6]] },
  { len: 40, c: 'red', hw: 8.5, items: [20], ...(o.a || { hoop: [[24, 12, 0, 2.6]] }) },
  { len: 100, turn: -100, c: 'red', hw: 8.5, bank: 0.4, pads: [[52, -5]], ...(o.b || {}) },
  { len: 40, c: 'red', hw: 8.5, items: [16], ...(o.c || { gates: [[30, 0]] }) },
  { len: 60, turn: 50, c: 'red', hw: 8.5, bank: 0.3, gates: [[34, 4.6]] },
  { len: 24, c: 'red', hw: 8.5 }, { len: 40, c: 'blue', mark: 'forkB', items: [30] },
].map((g) => ({ ...g, ...x }));
// de binnenweg slingert twee keer, in kombochten: wie hem durft, kan er voluit door
export const wig = (sgn) => [
  { len: 26, turn: sgn * 22, c: 'black', bank: 0.5 }, { len: 52, turn: -sgn * 44, c: 'black', bank: 0.5 }, { len: 26, turn: sgn * 22, c: 'black', bank: 0.5 },
];

// ---------- kort geschreven segmenten voor de nieuwe werelden (22 dec) ----------
const kant = (x) => Math.sign(x) || 1;
export const start = (x = {}) => ({ len: 44, c: 'blue', mark: 'start', ...x });
export const bocht = (turn, len = 100, x = {}) => ({ len, turn, c: 'red', bank: 0.42, pads: [[Math.round(len * 0.55), kant(turn) * 3.9]], ...x });   // kombocht met een plaat aan de binnenkant
export const rand = (x = {}) => ({ len: 36, c: 'red', slope: 0, jump: 30, pads: [[8, 0]], ...x });                                                  // de piste houdt op aan een rand; zet er een val achter
export const grote = (tekst, x = {}) => ({ len: 40, c: 'red', slope: 0, jump: 34, big: true, pads: [[10, 0]], warn: [[2, 0, tekst]], ...x });       // de grote sprong
export const veer = (x = {}) => ({ len: 44, c: 'red', slope: 0.03, pads: [[30, 0, 2.6, 'veer']], warn: [[2, -3, t('SPRINGVEER!')]], ...x });
export const einde = (x = {}) => [{ len: 40, c: 'blue', ...x }, { len: 90, c: 'blue', slope: 0.02, mark: 'finish' }];
export const kort = (x = {}) => ({ mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 3.6, trees: [[84, 2.3], [208, -2.3]], snow: [[16, 42], [232, 280]], item: 146, ...x });
// rails: [zijwaarts, hoogte, toeren]. k = aan welke kant hij begint (-1 links, 1 rechts)
export const RAILS = {
  slang: (k) => [[k * 3, 0, 0], [k * 4, 4, 0], [-k * 3, 7, 0], [k * 4, 8, 0], [-k * 4, 8, 0], [k * 3, 7, 0], [-k * 2, 5, 0], [0, 2.6, 0]],
  kurk: (k) => [[k * 3, 0, 0], [k * 4, 5, 0], [-k * 1, 9, k], [-k * 5, 10, k * 2], [0, 11, k * 3], [k * 5, 9, k * 3], [k * 2, 5, k * 3], [0, 2.6, k * 3]],
  toren: (k) => [[k * 3, 0, 0], [k * 3, 7, 0], [k * 2, 14, 0], [-k * 3, 17, 0], [-k * 5, 12, k * 0.5], [-k * 2, 7, k], [k * 3, 5, k], [0, 2.6, k]],
  golf: (k) => [[k * 3, 0, 0], [k * 3, 6, 0], [k * 1, 2.4, 0], [-k * 2, 8, 0], [-k * 3, 2.6, 0], [0, 9, k], [k * 2, 4, k], [0, 2.6, k]],
  lus: (k) => [[k * 3, 0, 0], [k * 5, 5, 0], [k * 5, 10, 0.5 * k], [-k * 1, 12, k], [-k * 5, 10, 1.5 * k], [-k * 5, 6, 2 * k], [0, 8, 2 * k], [0, 2.6, 2 * k]],
  laag: (k) => [[k * 3, 0, 0], [k * 4, 2.6, 0], [0, 3, 0], [-k * 4, 2.8, 0], [k * 1, 3, k], [k * 4, 2.6, k], [0, 2.4, k]],
};
// aanloop, de rail, en een vlak stuk om te landen (geen buckels: na een rail moet je meteen je weg naar de splitsing kunnen kiezen)
export const railstuk = (vorm, k, turn, tekst, x = {}, na = {}) => [
  { len: 40, c: 'blue', slope: 0.12, warn: [[4, k * 3.5, tekst]] },
  { len: 194, turn, c: 'red', slope: 0.43, bank: 0.2, items: [96], pads: [[60, -k * 3.2], [138, -k * 3.2]], rail: [4, 182, RAILS[vorm](k)], ...x },
  { len: 60, c: 'red', ...na },
];
// duinen (Woestijn): n golven zand. Over de top kom je los; duik (twee voeten) en land op de helling die naar beneden loopt, dan surf je. x = extra's op elk stuk, per = extra's per golf
export const duinen = (n, turn = 0, x = {}, per = []) => Array.from({ length: n }, (_, i) => [{ len: 28, c: 'red', slope: -0.1, turn: turn / n * 0.4, zone: 'duin', ...x, ...((per[i] || [])[0] || {}) }, { len: 52, c: 'red', slope: 0.72, turn: turn / n * 0.6, zone: 'duin', ...x, ...((per[i] || [])[1] || {}) }]).flat();
// een rail met een wissel: eerst samen omhoog, dan kiezen tussen links en rechts, en allebei weer samen (stunts.js). l en r = de punten van de twee sporen
export const wissels = (id, k, tekst, aan, l, r, x = {}, na = {}) => [
  { len: 40, c: 'blue', slope: 0.12, warn: [[4, k * 3.5, tekst]] },
  { len: 260, c: 'red', slope: 0.43, bank: 0.2, items: [120], pads: [[70, -k * 3.2], [150, -k * 3.2]], rails: [[4, 90, aan, { id: id + 'a', naar: [id + 'l', id + 'r'] }], [94, 154, l, { id: id + 'l', hang: true, kar: [5, 0] }], [94, 154, r, { id: id + 'r', hang: true, kar: [5, 0.5] }]], ...x },
  { len: 60, c: 'red', ...na },
];
// een echte achtbaan: traag omhoog naar `top` meter, dan loodrecht naar beneden (q.top in sim.js). pts zoals een gewone rail
export const klim = (k, top, turn, tekst, pts, x = {}, na = {}) => [
  { len: 40, c: 'blue', slope: 0.12, warn: [[4, k * 3.5, tekst]] },
  { len: 240, turn, c: 'red', slope: 0.42, bank: 0.2, items: [110], pads: [[60, -k * 3.2], [130, -k * 3.2], [190, -k * 3.2]], rail: [4, 226, pts || [[k * 3, 0, 0], [k * 3, top * 0.4, 0], [k * 3, top * 0.82, 0], [k * 2, top, 0], [k * 1, top * 0.72, 0], [0, 6, 0], [-k * 3, 12, 0], [-k * 2, 5, 0], [0, 2.6, 0]], { top }], ...x },
  { len: 60, c: 'red', ...na },
];
// het reuzenrad: je hapt een bakje, draait mee naar boven en springt eruit op het hoogste punt. Straal 32 m, het midden 10 m boven de grond.
export const RAD = { R: 32, hoog: 10, van: 26, len: 30.4 };
export const reuzenrad = (k, tekst, ballen = [], x = {}) => { const sl = 0.12, pts = Array.from({ length: 11 }, (_, i) => { const q = RAD.len * i / 10; return [k * 3.4, i ? RAD.hoog + Math.sqrt(RAD.R ** 2 - (RAD.len - q) ** 2) + sl * q : 0, 0]; });
  return [{ len: 90, c: 'red', slope: sl, hw: 8, warn: [[2, k * 3.4, tekst]], pads: [[34, -k * 3.6], [74, -k * 3.6]], rail: [RAD.van, RAD.len, pts, { soort: 'rad', v: 42, uitV: 160, greep: 3.2 }], ...x },
    { len: 170, c: 'black', slope: 0.62, hw: 8, val: true, dier: ballen.map(([o, d]) => ['ballon', o, { d }]) }]; };
// een kanon: je schiet over een heel stuk kermis en stuurt naar de ballonnen. ballen = [[deel van de vlucht, zijwaarts], ...]
// x.schiet = een andere afschieter (katapult, spuitgat, vuurpijl: schiet3d.js), x.vang = wat er in de boog hangt in plaats van ballonnen
export const kanonschot = (tekst, len = 170, ballen = [], x = {}, na = {}) => [
  { len: 34, c: 'red', slope: 0.12, hw: 7, warn: [[2, 0, tekst]] },
  { len, c: 'red', hw: 8, slope: 0.5, lift: 150, air: true, cannon: [1, 0, 9], dier: ballen.map(([u, d]) => [x.vang || 'ballon', Math.round(len * u), { d, hang: true }]), ...x },
  { len: 70, c: 'red', slope: 0.5, hw: 8, ...na },
];
// het spiegelpaleis: een rij van vijf spiegels waarvan er één ontbreekt. open = de vrije gang (0 links .. 4 rechts)
export const spiegels = (o, open, n = 5, tussen = 3.1) => Array.from({ length: n }, (_, i) => i).filter((i) => ![].concat(open).includes(i)).map((i) => ['spiegel', o, { d: (i - (n - 1) / 2) * tussen }]);
// turn: 'recht' = draai terug tot de baan weer recht naar beneden wijst (een hele krul van 360 graden telt niet mee)
export function recht(course) {
  let h = 0; if (!course.some((g) => g.turn === 'recht')) return course;
  return course.map((g) => { if (g.turn !== 'recht') { h += g.turn || 0; return g; } const turn = 180 - (((h + 180) % 360) + 360) % 360; h = 0; return { bank: 0.42, ...g, turn, pads: g.pads || (Math.abs(turn) > 25 ? [[Math.round(g.len * 0.55), kant(turn) * 3.9]] : [[Math.round(g.len * 0.5), 0]]) }; });
}
// een rij van iets over een stuk van de baan: rij('mais', 10, 60, 2.4, -2.5) = om de 2,4 m een pol op 2,5 m links van het midden
export const rij = (soort, van, tot, om, d, x = {}) => { const uit = []; for (let o = van; o <= tot; o += om) uit.push([soort, o, { d, ...x }]); return uit; };
// levende trampolines op een rij (een sneeuwkanon, een wolk, het dak van een taxi, ...): van de ene naar de andere. ds = per sprong de plekken waar er een staat [zijwaarts, halve breedte]
export const spring = (vel, ds, tekst, x = {}) => ds.flatMap(([d, w = 2.1], i) => [
  { len: 40, c: 'red', slope: 0.06, pads: [[28, d, w, 'veer', vel]], ...(i ? {} : { warn: [[2, d > 0 ? -3 : 3, tekst]] }), ...x },
  ...(i < ds.length - 1 ? [{ len: 84, c: 'red', slope: 0.45, ...x }] : []),
]);
// ---------- Dinojungle (23 dec) ----------
// lianen over een kloof: n keer slingeren, telkens loslaten in de gouden ring. goud = op welke baan (0 links, 1 midden, 2 rechts) de gouden liaan hangt, per zwaai. Na de laatste vlieg je op je eigen vaart de kloof uit.
export const lianen = (n, goud, tekst, x = {}, na = {}) => [
  { len: 36, c: 'red', slope: 0.14, warn: [[2, 0, tekst]] },
  { len: Math.ceil(LIAAN_LEN(n) / 2) * 2 + 16, c: 'red', slope: 0.2, hw: 8, vlot: [], zee: 'kloof', rail: [2, LIAAN_LEN(n), [[0, 0, 0], [0, 0, 0]], { soort: 'liaan', n, sl: 0.2, goud }], ...x },
  { len: 100, c: 'red', slope: 0.6, hw: 8, ...na },
];
// over een langnek: de staart op, over de rug, de nek op, en van zijn kop springen
export const langnek = (tekst, x = {}, na = {}) => [
  { len: 30, c: 'red', slope: 0.2, hw: 6, warn: [[2, 0, tekst]] },
  { len: 40, c: 'red', slope: 0.36, hw: 3.4, bridge: true, vlot: [], zee: 'dal', rug: 'staart', pads: [[24, 0, 2]], ...x },
  { len: 44, c: 'red', slope: 0.1, hw: 4.2, bridge: true, vlot: [], zee: 'dal', rug: 'lijf', items: [20], ...x },
  { len: 40, c: 'red', slope: -0.1, hw: 3.2, bridge: true, vlot: [], zee: 'dal', rug: 'nek', pads: [[8, 0, 2], [26, 0, 2]], ...x },
  { len: 26, c: 'red', slope: 0, hw: 3.4, jump: 20, big: true, bridge: true, vlot: [], zee: 'dal', rug: 'kop', ...x },
  val(110, 1.0, na),
];
