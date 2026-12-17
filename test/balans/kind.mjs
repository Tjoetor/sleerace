// Stap 6: rijders voor de balans. De gewone stuurautomaat rijdt te netjes (remt precies, stuurt perfect); een kind niet.
// kid(profiel, seed) geeft een functie (r, W, T, t, dt) -> invoer: de automaat met reactietijd, een slordige lijn en af en toe te laat remmen.
import { autopilot } from '../../src/sim.js';
export const rnd = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const PROF = {
  kind6: { react: 0.35, wobble: 2.0, late: 0.35, nerve: 0.75, line: 0.3 },     // 6 jaar: traag, zwalkt, remt vaak te laat
  kind9: { react: 0.25, wobble: 1.2, late: 0.2, nerve: 0.8, line: 0.45 },      // 9 jaar
  net: { react: 0, wobble: 0.35, late: 0, nerve: 0.8, line: 0.55 },           // een nette rit (de gewone automaat, met een heel klein beetje speling zodat elke rit anders is)
  pro: { react: 0, wobble: 0, late: 0, nerve: 1.0, line: 0.55, shortcut: true }, // durft en neemt de shortcut
  expert: { react: 0, wobble: 0, late: 0, nerve: 1.0, line: 0.55, shortcut: true, trick: true }, // doet daarbij op elke schans een trick (geen raketstart, geen bewuste powerslides: een echte topspeler is dus nog iets sneller)
};
export function kid(p, seed = 1) {
  const R = rnd(seed), q = []; const ph = R() * 6.28, ph2 = R() * 6.28; let lateT = 0, nerve = p.nerve, was = false;
  return (r, W, T, t, dt) => {
    const bias = p.wobble ? p.wobble * (0.7 * Math.sin(t * 0.9 + ph) + 0.3 * Math.sin(t * 2.3 + ph2)) : 0;
    if (p.late && (lateT -= dt) <= 0) { lateT = 2 + R() * 3; nerve = R() < p.late ? 1.3 : p.nerve; }
    const a = autopilot(r, W, r.tune || T, { nerve, line: p.line, bias, shortcut: p.shortcut });   // de rijder kent zijn eigen slee (grip, sturen): wie meer grip heeft, remt minder
    if (p.trick) { const tap = r.air && r.airT < 0.25 && !r.trick && !was; was = r.air; if (tap) return { l: true, r: false }; if (r.air) return { l: false, r: false }; return { l: a.l, r: a.r, auto: true }; }
    if (!p.react) return a;
    q.push({ l: a.l, r: a.r }); return q.length > Math.round(p.react / dt) ? q.shift() : { l: false, r: false };
  };
}
