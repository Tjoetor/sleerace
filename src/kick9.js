// De regels van ronde 2 van stap 8 (23 dec), zonder Three.js. Het beeld staat in kick9beeld.js (span, banden), arend3d.js en schiet3d.js.
//   Huskyrit      span: [[plek, lengte]]       zes husky's trekken je voort: harder dan een zwarte piste, maar je stuurt zwaarder
//                 ruk:  [[plek, kant]]         een haas steekt over, en het hele span rukt je even die kant op
//   Arendsnest    rail met soort 'arend'       een arend grijpt je vast: links en rechts stuur je naar de gouden ringen, en boven zijn nest laat hij je los
//   Robotfabriek  band: [[plek, lengte, zijwaarts, halve breedte, 1 of -1]]   een lopende band: 1 loopt met je mee, -1 loopt tegen
//   Vuurwerk, Ridderkasteel, Walvis   kanonschot met schiet: 'pijl', 'katapult' of 'spuit' (W.cannons[].soort): dezelfde boog, iets anders dat je wegschiet
import { opStuk } from './stunts.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- het hondenspan ----------
// v: zo hard trekken ze minstens (km/u); stuur: zoveel hou je over van je stuur; ruk: zo hard rukken ze opzij (m/s), rukT: zo lang (s)
export const SPAN = { v: 134, stuur: 0.78, trek: 13, ruk: 6.4, rukT: 0.95 };
export function spanStap(r, W, s0) {
  const z = r.path === 0 ? opStuk(W.span, r.s) : null;
  if (z && r.spanZ !== z) { r.spanT = 0; r.ev.push('span'); }
  if (!z && r.spanZ && r.mode === 'race') { r.boost = Math.max(r.boost, 0.8); r.boostK = Math.max(r.boostK, 1.1); r.spanUit = r.time; r.spanN = (r.spanN || 0) + 1; r.ev.push('spanUit'); }
  r.spanZ = z; if (z) for (const q of W.ruk) if (s0 < q.s && r.s >= q.s) { r.rukT = SPAN.rukT; r.rukK = q.k; r.ev.push('ruk'); }
  return z;
}
// de haas die de ruk veroorzaakt, rent vlak voor je over de piste: plek (0 = aan de ene kant, 1 = aan de overkant) op x meter ervoor
export const haasPlek = (x) => clamp((34 - x) / 40, 0, 1);

// ---------- de arend ----------
export const AREND = { breed: 5.4, v: 118, ring: 2.0, stuur: 11, plus: 7, hoog: 24 };
// de ringen hangen om de `om` meter, telkens ergens anders; ze lopen van links naar rechts zoals een slalom
export function arendRingen(q) { const l = [], L = q.s1 - q.s0, n = Math.max(3, Math.floor((L - 60) / 24)); for (let i = 0; i < n; i++) l.push({ s: q.s0 + 36 + i * (L - 58) / n, d: Math.sin(i * 1.9 + (q.fase || 0)) * 3.9, i }); return l; }
// aan zijn klauwen. Geeft true als hij je loslaat.
export function arendRit(r, inp, dt, q, adv, plek, RA) {
  const st = q.ringen; if (r.arI == null) { r.arI = 0; r.arN = 0; r.vd = 0; r.air = false; r.zweef = false; r.trick = false; r.spin = 0; r.ev.push('arend'); }
  let kant = (inp.r ? 1 : 0) - (inp.l ? 1 : 0); const n = st[r.arI];
  if (inp.auto || r.ai) { const doel = n ? n.d * (r.ai ? 0.6 : 1) : 0, u = (doel - r.d) * 1.6 - r.vd * 0.35; kant = u > 0.8 ? 1 : u < -0.8 ? -1 : 0; }
  r.vd += (kant * AREND.stuur - r.vd) * (1 - Math.exp(-3.4 * dt)); r.d = clamp(r.d + r.vd * dt, -AREND.breed, AREND.breed); if (Math.abs(r.d) >= AREND.breed) r.vd = 0;
  const vT = (AREND.v + AREND.plus * Math.min(8, r.arN)) / 3.6 * Math.min(1.05, r.spdMul); r.v += clamp((vT - r.v) * 2.2, -12, 22) * dt; if (r.v > r.topV) r.topV = r.v;
  const h0 = r.h, s1 = r.s; adv(); plek(q, r.s, RA); r.h += (RA.h - r.h) * (1 - Math.exp(-(r.s - q.s0 < 26 ? 6 : 12) * dt)); r.vh = (r.h - h0) / dt; r.rol = -r.vd * 0.012;
  while (r.arI < st.length && r.s >= st[r.arI].s) { const o = st[r.arI++]; if (s1 < o.s && Math.abs(r.d - o.d) < AREND.ring) { r.arN++; r.arPak = o; r.v += 1.4; r.ev.push('arendring'); } }
  r.footL = !!inp.l; r.footR = !!inp.r; r.braking = false; r.boosting = false; r.wob = 0; r.shove = 0; r.ice = 0; r.sliding = false; r.boost = Math.min(1, 0.3 + r.arN * 0.12);
  return r.s >= q.s1;
}
// boven het nest: hij laat los, en je zweeft er met een volle boost uit
export function arendLos(r, y) {
  const top = r.arN >= r.rail.ringen.length; r.rail = null; r.rol = 0; r.railN = null; r.leun = 0; r.arI = null; r.air = true; r.zweef = true; r.wy = y + r.h; r.vh = 2; r.airT = 0; r.trick = false; r.spin = 0; r.jumpS = r.s;
  r.boost = 1; r.boostK = top ? 1.7 : 1.2; r.bk = 4; if (top) r.v += 4; r.ev.push('arendLos'); if (top) r.ev.push('railtop');
}

// ---------- lopende banden ----------
export const BAND_V = 27;   // zoveel km/u krijg je erbij op een band die met je meeloopt
export function banden(s, l, stroom, hopen, uit) {
  for (const [o, len, d, hw, k] of l) { const z = { s0: s + o, s1: s + o + len, d, hw, k }; uit.push(z); if (k > 0) stroom.push({ ...z, a: 0, g: 60, band: true }); else hopen.push({ ...z, soort: 'band' }); }
}
