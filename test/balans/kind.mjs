// Stap 6: rijders voor de balans. De gewone stuurautomaat rijdt te netjes (remt precies, stuurt perfect); een kind niet.
// kid(profiel, seed) geeft een functie (r, W, T, t, dt) -> invoer: de automaat met reactietijd, een slordige lijn en af en toe te laat remmen.
import { autopilot } from '../../src/sim.js';
import { SLIP } from '../../src/tune.js';
import { legSlierten, kanSliert } from '../../src/sliert.js';
export const metSlierten = (W) => (kanSliert(W) ? legSlierten(W) : W);   // de piste zoals het spel ze klaarzet: met de slierten vlokken erop
const FK = {}, FV = {};
export const rnd = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const PROF = {
  kind6: { react: 0.35, wobble: 2.0, late: 0.35, nerve: 0.75, line: 0.3 },     // 6 jaar: traag, zwalkt, remt vaak te laat
  kind9: { react: 0.25, wobble: 1.2, late: 0.2, nerve: 0.8, line: 0.45 },      // 9 jaar
  net: { react: 0, wobble: 0.35, late: 0, nerve: 0.8, line: 0.55 },           // een nette rit (de gewone automaat, met een heel klein beetje speling zodat elke rit anders is)
  pro: { react: 0, wobble: 0, late: 0, nerve: 1.0, line: 0.55, shortcut: true }, // durft en neemt de shortcut
  expert: { react: 0, wobble: 0, late: 0, nerve: 1.0, line: 0.55, shortcut: true, trick: true }, // doet daarbij op elke schans een trick (geen raketstart, geen bewuste powerslides: een echte topspeler is dus nog iets sneller)
  slip: { react: 0, wobble: 0.35, late: 0, nerve: 0.95, line: 0.55, slip: 2 },   // 22 dec: een schone rit met bewuste voetslips tot oranje
  slip3: { react: 0, wobble: 0, late: 0, nerve: 1.0, line: 0.6, trick: true, slip: 3 },   // de topspeler: tot paars waar de bocht het toelaat, en een trick op elke schans
};
// voetslip: in een bocht de voet laten slepen tot het gewenste niveau, zolang er binnen in de bocht plaats is en de bocht nog doorloopt
function slipper(doel) {
  let was = 0;
  return (r, W, T, a) => {
    if (r.mode !== 'race' || r.air || r.path !== 0) { was = 0; return a; }
    const P = W.paths[0]; P.at(r.s, FK); P.at(r.s + r.v * 0.5, FV);
    const sg = Math.sign(FK.k); if (Math.abs(FK.k) <= T.slideMinK) { was = 0; return a; }
    const plaats = sg > 0 ? FK.wr - 0.6 - r.d : r.d - FK.wl - 0.6, rand = (sg > 0 ? FK.eR : FK.eL) === 1;
    if (r.sliding && r.lading >= SLIP[doel].van) { was = 0; return { l: false, r: false, auto: true }; }   // niveau gehaald: los
    if ((r.boosting && r.boost > 0.25) || (!was && a.l && a.r)) return a;   // eerst remmen als het te snel gaat, dan pas slippen
    for (const o of W.obstacles) if (o.path === 0 && o.s > r.s && o.s < r.s + 25 && Math.abs(o.d - r.d - sg * 1.5) < 2.5) return a;
    const door = Math.abs(FV.k) > T.slideMinK && Math.sign(FV.k) === sg;
    if (plaats > (was ? 0.8 : rand ? 5 : 3.5) && (door || r.sliding)) { was = 1; return { l: sg < 0, r: sg > 0, auto: true }; }
    was = 0; return a;
  };
}
export function kid(p, seed = 1) {
  const R = rnd(seed), q = []; const ph = R() * 6.28, ph2 = R() * 6.28; let lateT = 0, nerve = p.nerve, was = false; const slip = p.slip ? slipper(p.slip) : null;
  return (r, W, T, t, dt) => {
    const bias = p.wobble ? p.wobble * (0.7 * Math.sin(t * 0.9 + ph) + 0.3 * Math.sin(t * 2.3 + ph2)) : 0;
    if (p.late && (lateT -= dt) <= 0) { lateT = 2 + R() * 3; nerve = R() < p.late ? 1.3 : p.nerve; }
    let a = autopilot(r, W, r.tune || T, { nerve, line: p.line, bias, shortcut: p.shortcut });   // de rijder kent zijn eigen slee (grip, sturen): wie meer grip heeft, remt minder
    if (slip) a = slip(r, W, T, a);
    if (p.trick) { const tap = r.air && r.airT < 0.25 && !r.trick && !was; was = r.air; if (tap) return { l: true, r: false }; if (r.air) return { l: false, r: false }; return { l: a.l, r: a.r, auto: true }; }
    if (!p.react) return a;
    q.push({ l: a.l, r: a.r }); return q.length > Math.round(p.react / dt) ? q.shift() : { l: false, r: false };
  };
}
