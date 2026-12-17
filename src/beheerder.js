// De pistebeheerder (17 dec 2026): wanneer hij komt en wat hij doet. Zonder three, dus ook in node te testen (test/beheerder.mjs).
// Na een val in de afgrond of het ravijn haalt een mopperende man op een sneeuwscooter je slee boven en trekt hem aan een touw terug
// naar de plek waar je weer verder rijdt. Alles past in de tijd die een val al duurde (T.fallTime): hij kost geen tijd, en aan het
// rijden zelf verandert niets (de sim weet niet dat hij bestaat). Hier staat alleen de tijdlijn en de weg die hij aflegt; view3d.js tekent.
import { T } from './tune.js';

// u = tijd in de val / duur van de val (0..1). Tot IN valt de slee zoals vroeger, dan komt de scooter boven.
export const PB = {
  IN: 0.5,        // vanaf hier trekt hij de slee naar boven (bij 3 s: na 1,5 s)
  TURN: 0.64,     // hij draait zich om naar het kind (en de camera)
  GOOI: 0.8,      // variant 'gooi': hij tilt het kind van zijn scooter ...
  WERP: 0.88,     // ... en werpt het op de slee (de vlucht duurt tot de slee weer rijdt)
  GAP: 5.6,       // van de slee tot de scooter, langs het touw (m)
  WEG: 0.55,      // na het terugzetten rijdt hij nog zo lang weg en vervaagt hij (s)
  FADE_IN: 0.22,  // zo lang komt hij uit de diepte op (deel van de sleeptijd)
};
export const PB_VARIANTS = ['fluit', 'vinger', 'gooi'];

export const isFall = (r) => r.mode === 'crash' && (r.crashCause === 'afgrond' || r.crashCause === 'ravijn');
// Krijgt deze val een beheerder? Niet in de shortcut: daar begin je opnieuw vóór de splitsing, ver weg (sim.js).
export const pbWanted = (r) => isFall(r) && !(r.path === 1 && T.shortBack >= 0.5);
// Bij een ander komt hij alleen als die vóór je valt en dichtbij (in beeld): op de Duwgraat duwen de computer-sleeën elkaar vaak de afgrond in,
// en vallen achter je of ver weg zie je toch niet. Zo komt hij gemiddeld hoogstens ±4 keer per race langs (test/beheerder.mjs).
export const PB_AHEAD = [1, 32];
export const pbSeen = (r, me) => r === me || (r.path === me.path && r.prog - me.prog > PB_AHEAD[0] && r.prog - me.prog < PB_AHEAD[1]);
// hoe lang deze val duurt; een slee van een ander toestel stuurt dat niet mee
export const fallDur = (r) => r.crashDur || T.fallTime;

// Variant: per slee om beurten, met een eigen begin per naam, zodat twee vallen na elkaar nooit hetzelfde tonen.
export function pbVariant(id, n) {
  let h = 7; const s = String(id); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return PB_VARIANTS[(h + n) % PB_VARIANTS.length];
}

// Wat hij doet op tijd u (tijdens de val) of w seconden na het terugzetten (w != null).
// pose: houding van de beheerder (beheerder3d.js), kind: 'slee' | 'scooter' | 'vlucht' (met q = 0..1 van de vlucht), snd: geluid dat nu begint.
export function pbAct(variant, u, w = null, uWas = -1) {
  if (w != null) return { pose: 'rij', kind: 'slee', q: 1 };
  const om = u >= PB.TURN, at = (x) => uWas < x && u >= x;
  if (variant === 'fluit') return { pose: om ? 'fluit' : 'rij', kind: 'slee', q: 1, snd: at(PB.IN) ? 'pb:motor' : at(PB.TURN) ? 'pb:fluit' : null };
  if (variant === 'vinger') return { pose: om ? (Math.floor((u - PB.TURN) * 40) % 2 ? 'vinger2' : 'vinger1') : 'rij', kind: 'slee', q: 1, snd: at(PB.IN) ? 'pb:motor' : at(PB.TURN) ? 'pb:mopper' : null };
  // gooi: het kind zit achter hem op de scooter, hij tilt het op en gooit het op de slee
  const kind = u < PB.WERP ? 'scooter' : 'vlucht', q = u < PB.WERP ? 0 : Math.min(1, (u - PB.WERP) / (1 - PB.WERP));
  return { pose: u < PB.GOOI ? 'rij' : u < PB.WERP ? 'gooi1' : 'gooi2', kind, q, snd: at(PB.IN) ? 'pb:motor' : at(PB.GOOI) ? 'pb:mopper' : at(PB.WERP) ? 'pb:fluit' : null };
}

// Alfa (0..1) van de beheerder: langzaam uit de diepte op, en na het terugzetten weg.
export function pbAlpha(u, w = null) {
  if (w != null) return Math.max(0, 1 - Math.max(0, w - 0.18) / (PB.WEG - 0.18));
  const q = (u - PB.IN) / (1 - PB.IN); if (q < 0) return 0;
  return Math.min(1, q / PB.FADE_IN);
}

// ---------- de weg ----------
// Plaatsen ten opzichte van het punt waar de slee straks weer rijdt (E): a = vooruit langs de piste, l = opzij (zoals d), h = hoogte boven de piste.
// Hij komt van onder de rand (afgrond: opzij, de kant waar je eraf ging; ravijn: tegen de wand van het gat op) en klimt in een boog naar E.
// Alles gebeurt vóór de camera (die hangt 5 m achter E): de boog begint hoogstens 1,5 à 3,6 m achter E.
// Na E rijdt hij rechtdoor. Een kwadratische boog A0 -> C -> E, op lengte genummerd: sigma = meters langs de weg, 0 = E, negatief = ervoor.
const CURVES = new Map();
export function pbCurve(kind, side) {
  const key = kind + side; let c = CURVES.get(key); if (c) return c;
  const A0 = kind === 'ravijn' ? [-3.6, 0, -6] : [-1.5, side * 6.5, -5], C = kind === 'ravijn' ? [-2.6, 0, 0.3] : [-1.5, side * 1.0, 0.3];
  const B = (t) => [0, 1, 2].map((k) => (1 - t) * (1 - t) * A0[k] + 2 * (1 - t) * t * C[k]);
  const N = 48, pts = [], len = [0];
  for (let i = 0; i <= N; i++) pts.push(B(i / N));
  for (let i = 1; i <= N; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  const L = len[N];
  // at(sigma) -> { a, l, h, ta, tl, th } (positie en richting, richting genormeerd)
  const at = (sig, o = {}) => {
    if (sig >= 0) { o.a = sig; o.l = 0; o.h = 0; o.ta = 1; o.tl = 0; o.th = 0; return o; }
    const want = L + Math.max(-L, sig); let i = 1; while (i < N && len[i] < want) i++;
    const f = (want - len[i - 1]) / Math.max(1e-6, len[i] - len[i - 1]), p = pts[i - 1], q = pts[i];
    o.a = p[0] + (q[0] - p[0]) * f; o.l = p[1] + (q[1] - p[1]) * f; o.h = p[2] + (q[2] - p[2]) * f;
    const dl = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) || 1; o.ta = (q[0] - p[0]) / dl; o.tl = (q[1] - p[1]) / dl; o.th = (q[2] - p[2]) / dl;
    return o;
  };
  c = { L, at }; CURVES.set(key, c); return c;
}
// Waar slee en scooter zijn (sigma), op tijd u in de val of w s na het terugzetten. De slee rijdt op constante snelheid de boog op.
export function pbSigma(L, u, w = null) {
  if (w != null) return { slee: null, scooter: PB.GAP + T.respawnV * w + 8 * w * w };
  const q = Math.max(0, Math.min(1, (u - PB.IN) / (1 - PB.IN)));
  const s = -L * (1 - q); return { slee: s, scooter: s + PB.GAP };
}
// na het terugzetten draait hij weg naar de rand (l in m bij w s)
export const pbVeer = (w) => 7 * w * w;
