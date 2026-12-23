// De eigen kicks van de Ruimte (23 dec, stap 5): de regels, zonder Three.js (het beeld staat in ruimte3d.js).
//   gewichtloos   zone 'zweef': iedereen komt los en zweeft op dezelfde hoogte; je drijft in plaats van te sturen
//   lichtstralen  rail met soort 'ufo': twee stralen naast elkaar, groen schiet je ver vooruit, paars schudt je door elkaar en laat je vallen
//   zwart gat     segmentveld zuig (m/s): je wordt naar de binnenkant van de bocht getrokken en moet er dus van wegsturen
//   optillen      een stofhoos (goed: je vliegt over alles heen) of het zoeklicht van een ufo (slecht: je verliest vaart)
//   deuren        een luik dat zakt en twee deuren die dichtschuiven terwijl jij eraan komt (gedrag 'sluis' en 'schuif' in dieren.js)
import { opStuk } from './stunts.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), frac = (x) => x - Math.floor(x), G = {};

// ---------- gewichtloos ----------
export const ZWEEF = { hoog: 2.6, golf: 0.4, grip: 0.42 };
// begin van elke stap: zit deze slee in een stuk zonder zwaartekracht? Geeft het stuk terug.
export function zweefIn(W, r) {
  const z = r.path === 0 ? opStuk(W.zweef, r.s) : null;
  if (z && !r.air) { r.air = true; r.h = Math.max(r.h, 0.05); r.vh = 0; r.airT = 9; r.trick = false; r.spin = 0; r.sliding = false; r.lading = 0; r.slipN = 0; r.jumpS = null; }
  if (z) r.zweef = true;   // ook wie eruit komt, landt zacht en met een boost
  if (z && r.zwz !== z) r.ev.push('zweef');
  r.zwz = z; return z;
}
export const zweefHoogte = (r, dt) => r.h + (ZWEEF.hoog + Math.sin(r.time * 2.3 + (r.id || 0)) * ZWEEF.golf - r.h) * (1 - Math.exp(-2.4 * dt));

// ---------- lichtstralen van een ufo ----------
// vast: vanaf zoveel meter ervoor verandert de kleur niet meer, dus wat je ziet is wat je krijgt. v en fop: km/u in een groene en een paarse straal.
export const UFO = { vast: 48, v: 255, fop: 74, deel: 0.4 };
export function ufoKleur(W, pl, t) { for (const q of W.ufos) { const x = pl.path === 0 ? q.s0 - pl.s : 999; if (x > UFO.vast || x < q.s0 - q.s1 - 6 || q.groen == null) q.groen = frac(t / q.wisselt[0] + q.wisselt[1]) < 0.5; } }
// aan boord van de straal. Geeft true als hij je loslaat.
export function ufoRit(r, inp, dt, q, adv, plek, RA) {
  const goed = r.ufoG, u = (r.s - q.s0) / (q.s1 - q.s0), vT = (goed ? UFO.v : UFO.fop) / 3.6 * Math.min(1.05, r.spdMul);
  r.v += clamp((vT - r.v) * (goed ? 3 : 4), -40, goed ? 44 : 20) * dt; if (r.v > r.topV) r.topV = r.v;
  const h0 = r.h; adv(); plek(q, r.s, RA); r.d += (RA.d - r.d) * (1 - Math.exp(-9 * dt)); r.h += (RA.h - r.h) * (1 - Math.exp(-12 * dt));
  r.rol = goed ? Math.sin(u * 9) * 0.05 : u / UFO.deel * 2; r.vd = 0; r.vh = (r.h - h0) / dt;
  r.footL = !!inp.l; r.footR = !!inp.r; r.braking = false; r.boosting = goed; r.wob = 0; r.shove = 0; r.ice = 0;
  return goed ? r.s >= q.s1 : u >= UFO.deel;
}
// losgelaten: na groen met een volle boost, na paars val je gewoon naar beneden
export function ufoLos(r, y) {
  const goed = r.ufoG; r.rail = null; r.rol = 0; r.railN = null; r.leun = 0; r.air = true; r.wy = y + r.h; r.airT = goed ? 0 : 9; r.trick = false; r.spin = 0; r.jumpS = r.s; r.vh = goed ? 4 : 0;
  r.boost = goed ? 1 : 0; r.boostK = goed ? 1.5 : 1; r.bk = goed ? 4 : 0; r.ev.push(goed ? 'ufoLos' : 'ufoVal');
}

// ---------- het zwarte gat ----------
export const zuigOp = (W, r) => (W.zuig && W.zuig.length && r.path === 0 ? opStuk(W.zuig, r.s) : null);
export const ZUIG_DRUK = 0.25;   // zo weinig blijft er over van de druk naar buiten: het gat trekt harder

// ---------- opgetild ----------
function optillen(r, W, up) { W.paths[r.path].at(r.s, G); r.air = true; r.sliding = false; r.lading = 0; r.slipN = 0; r.h = Math.max(r.h, 0.05); r.vh = up; r.wy = G.y + r.h; r.wvy = up - G.sl * r.v; r.airT = 0; r.jumpS = r.s; r.spin = 0; }
// raakt wat enkel in de ruimte bestaat. Geeft true als het afgehandeld is.
export function raakRuimte(r, o, W, sterk) {
  const q = o.dier; if (q.raak !== 'hoos' && q.raak !== 'til' && q.raak !== 'schok') return false;
  if (r.stuitT > r.time || (r.air && !r.zwz) || (sterk && q.raak !== 'hoos')) return true;   // met een boost rij je door een laser of een zoeklicht heen
  r.stuitT = r.time + 1.6; r.dierS = q.soort;
  if (q.raak === 'hoos') { optillen(r, W, 8.5); r.zweef = true; r.trick = true; r.v += 3; r.ev.push('hoos'); }
  else if (q.raak === 'til') { optillen(r, W, 7); r.trick = false; r.v *= 0.64; r.boost = 0; r.wob = 0.6; r.ev.push('til'); }
  else { r.v *= 0.72; r.zap = 0.5; r.wob = Math.max(r.wob, 0.6); r.boost = 0; r.ev.push('schok'); }
  return true;
}

// ---------- deuren die op jou letten (richt in dieren.js) ----------
// Een luik over de hele breedte. Het begint te zakken als je er `ver` meter vandaan bent, en is precies dicht als je er treuzelend zou aankomen.
export function sluisRicht(o, pl, t, x) {
  const q = o.dier; if (q.tv == null && x < q.ver && x > -2 && pl.mode === 'race') { q.tv = t; q.duur = q.ver / Math.max(0.86 * Math.min(pl.v, 30), 13); q.mis = false; }
  const u = q.tv == null ? 0 : (t - q.tv) / q.duur; q.u2 = Math.max(0, Math.min(1, u));
  if (u >= 1 && x > 0.5 && !q.mis) { q.mis = true; q.weer = null; }
  if ((q.mis && x < Math.max(9, pl.v * 0.4)) || x < -1) q.weer = q.weer ?? t;   // hij gaat weer open: niemand blijft ervoor staan
  q.op = q.weer != null ? Math.min(5.2, Math.max(q.mis ? 0 : q.op, (t - q.weer) * 13)) : 5.2 * Math.pow(1 - q.u2, 0.55);
}
// Twee deuren die uit de zijkanten schuiven; samen laten ze een gat van 4,6 m over.
export function schuifRicht(o, pl, t, x) {
  const q = o.dier, u = clamp((q.ver - x) / (q.ver - q.dicht), 0, 1), e = u * u * (3 - 2 * u), w = q.r * 2; q.u2 = e; q.uit = 0; o.d = q.kant * (q.hw + w / 2 - e * w);
}
