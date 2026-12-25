// De regels van ronde 4 van stap 8 (24 dec), zonder Three.js. Het beeld staat in kick12beeld.js.
//   Nachtslalom  slalom: [[plek, zijwaarts, halve breedte]]     genummerde poorten, rood en blauw om en om. Elke poort is een schakel: hoe langer de keten, hoe sneller je gaat.
//                Tien na elkaar = een volle boost, alle veertig = een raket. Wie er een mist, begint een nieuwe keten; trager word je er niet van
//   Molens       rail met soort 'wiek'                            de wiek van een reuzenmolen grijpt je, zwaait je omhoog en gooit je naar de volgende. Tik in de gouden ring = verder en sneller
//                gedrag 'wiek' (soorten12.js)                     een molen dwars over de weg: vier wieken zwaaien voor de poort langs. KLAP VAN DE MOLEN!
//   Draak        raak 'broed'                                     een drakenei. Het derde komt uit: drie draakjes spuwen vuur voor jou
//                rug met huid 'draak'                             over een slapende draak. Op zijn neus moet hij niezen, en dan is hij wakker
//   IJsbeer      welp: plek, thuis: plek                          een ijsbeertje springt achterop en eet mee: elke derde vis is een buikje vol. Bij `thuis` is het weer bij mama
//   Wonderlamp   wens: [[plek, ['snel', 'vlieg', 'reus']]]        drie deuren van rook naast elkaar: door welke rij je?
import { SUPER } from './tune.js';
import { opveren } from './kick13.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// een superboost geven (tune.js: 0 vuur, 1 ijs, 2 bliksem, 3 vleugels, 4 raket)
function superboost(r, k, tijd = SUPER[k].t) { r.vk = k; r.vuur = tijd; r.flits = 0.05; r.sliding = false; r.lading = 0; r.slipN = 0; }

// ---------- Nachtslalom: veertig poorten in één keten ----------
export const SLALOM = { hw: 2.4, stok: 0.55, strak: 1.0, v: 0.9, max: 20, rij: 10, boost: 0.14 };
export const slalomV = (r) => (r.slN > 0 ? Math.min(r.slN, SLALOM.max) * SLALOM.v : 0);   // km/u erbij
export function slalomStap(r, W, s0) {
  if (r.isPlayer && r.slCr !== r.crashes) { if (r.crashes > (r.slCr || 0)) r.slN = 0; r.slCr = r.crashes; }   // een crash breekt de keten
  for (const q of W.slalom) {
    if (r.isPlayer && q.t != null && r.s < q.s - 60) { q.t = null; q.ok = false; }   // een nieuwe race
    if (!(s0 < q.s && r.s >= q.s)) continue;
    const dd = r.d - q.d, uit = Math.abs(dd) - q.hw; if (Math.abs(uit) < SLALOM.stok && r.h < 1.8) { q.tik = W.t || 0; q.tikK = Math.sign(dd) || 1; q.tikV = r.v; }   // de stok plooit om, zoals bij de echte
    if (!r.isPlayer) continue; q.t = W.t || 0; q.ok = uit < 0.35;
    if (!q.ok) { if (r.slN > 0) r.ev.push('slalommis'); r.slN = 0; continue; }
    const strak = uit > -SLALOM.strak; r.slN = (r.slN || 0) + 1; r.slBest = Math.max(r.slBest || 0, r.slN); r.slT = (r.slT || 0) + 1; r.slI = q.i;
    r.boost = Math.min(1, r.boost + SLALOM.boost * (strak ? 2 : 1)); r.boostK = Math.max(r.boostK, 1); if (r.boosting) r.bk = q.i % 2 ? 1 : 2;
    if (r.slN === W.slalom.length) { superboost(r, 4); r.v += 4; r.slVol = true; r.ev.push('slalomvol'); }
    else if (r.slN % SLALOM.rij === 0) { r.boost = 1; r.boostK = 1.45; r.bk = 4; r.v += 2.5; r.ev.push('slalomrij'); }
    else r.ev.push(strak ? 'slalomstrak' : 'slalom');
  }
}
// waar de stuurautomaat naartoe stuurt: de eerstvolgende poort, langs de stok aan de binnenkant
export function slalomDoel(W, r) { for (const q of W.slalom) if (q.s > r.s + 1) { if (q.s - r.s > 46) return null; const w = q.hw - 0.9; return clamp(r.d, q.d - w, q.d + w); } return null; }

// ---------- Molens: van wiek naar wiek ----------
// Net als bij de lianen ligt de weg vast (zwaaien, vliegen, zwaaien, ...) en kies jij het moment waarop je loslaat. De wieken draaien schuin over de baan (`draai`): de ene
// molen zwaait je naar rechts, de volgende naar links. a0/a1 = waar je de wiek grijpt (radialen, 0 = onderaan), b/bl = waar je loslaat, en bij de laatste molen wat lager: dan vlieg je verder.
export const WIEK = { R: 15, draai: 0.55, a0: -0.14, a1: -0.87, b: 0.98, bl: 0.56, vlucht: 36, laag: 0.4, v: 26, plus: 1.7, ring: 1.6 };
const WC = Math.cos(WIEK.draai), WS = Math.sin(WIEK.draai), WX = (a) => WIEK.R * WC * Math.sin(a);
export function wiekPlan(n) {
  const l = []; let s = 0;
  for (let i = 0; i < n; i++) { const a = i ? WIEK.a1 : WIEK.a0, b = i === n - 1 ? WIEK.bl : WIEK.b, hub = s - WX(a), s1 = hub + WX(b); l.push({ s0: s, hub, s1, a, b, k: i % 2 ? -1 : 1 }); s = s1 + WIEK.vlucht; }
  return { l, len: s - WIEK.vlucht };
}
export const WIEK_LEN = (n) => wiekPlan(n).len;
// waar ben je op plek s? o.h = hoogte boven de baan, o.hoek = hoe ver de wiek gedraaid is (0 = recht naar beneden), o.i = welke molen, o.hang = hang je eraan of vlieg je
export function wiekOp(q, s, o) {
  const pl = q.plan || (q.plan = wiekPlan(q.n)), { R, laag, vlucht } = WIEK, x = clamp(s - q.s0, 0, pl.len), voet = (m) => laag - q.sl * m.hub, hoog = (m, a) => voet(m) + R * (1 - Math.cos(a)), opz = (m, a) => m.k * R * WS * Math.sin(a);
  let i = 0; while (i < pl.l.length - 1 && x > pl.l[i].s1 + vlucht) i++; const m = pl.l[i]; o.i = i; o.k = m.k; o.x = x; o.rol = 0; o.hang = x <= m.s1; let y;
  if (o.hang) { const a = Math.asin(clamp((x - m.hub) / (R * WC), -1, 1)); o.hoek = a; y = hoog(m, a); o.d = opz(m, a); }
  else {   // van de ene wiek naar de volgende: vertrekken in de richting van de zwaai, aankomen in de richting van de volgende
    const n = pl.l[i + 1], w = (x - m.s1) / vlucht, w2 = w * w, w3 = w2 * w, h0 = 2 * w3 - 3 * w2 + 1, h1 = 3 * w2 - 2 * w3, t0 = w3 - 2 * w2 + w, t1 = w3 - w2, op = Math.tan(m.b) / WC * vlucht, af = Math.tan(n.a) / WC * vlucht, zij = Math.tan(WIEK.draai) * vlucht * 0.42;
    y = h0 * hoog(m, m.b) + t0 * op + h1 * hoog(n, n.a) + t1 * af; o.d = h0 * opz(m, m.b) + t0 * m.k * zij + h1 * opz(n, n.a) + t1 * n.k * zij; o.hoek = m.b + (n.a - m.b) * w;
  }
  o.h = y + q.sl * x; return o;
}
const WA = {};
export function wiekRit(r, inp, dt, q, T, adv) {
  const tik = !inp.auto && ((inp.l && !r.footL) || (inp.r && !r.footR)); r.footL = !!inp.l; r.footR = !!inp.r; r.braking = false; r.boosting = false; r.wob = 0; r.shove = 0; r.ice = 0; r.vd = 0; r.rol = 0;
  if (!r.wk) { r.wk = { i: -1, los: null, n: 0, d0: r.d, h0: r.h, s0: r.s }; r.boost = 0; r.air = false; r.zweef = false; r.trick = false; r.spin = 0; }
  const l = r.wk, h0 = r.h; wiekOp(q, r.s, WA); const m = q.plan.l[WA.i];
  if (WA.i !== l.i && WA.hang) { l.i = WA.i; l.los = null; if (r.ai) { const g = Math.random(); l.wil = g < 0.25 ? 2 : g < 0.7 ? 1 : 0; } r.ev.push('wiek'); }
  const over = m.s1 - WIEK.ring - WA.x;   // nog zoveel meter tot de ring
  if (WA.hang && l.los == null && WA.hoek > 0.12) {
    if (tik) { const k = Math.abs(over) / Math.max(8, r.v); l.los = k < 0.17 ? 2 : k < 0.36 ? 1 : 0; } else if (inp.auto && over < 0.6) l.los = r.ai ? l.wil : 2;
    if (l.los != null) { if (l.los === 2) { l.n++; r.v += 2; } r.ev.push('los' + l.los); }
  }
  const V = WIEK.v + WIEK.plus * Math.min(3, l.n) - (l.los === 0 ? 1.5 : 0), vT = V * (WA.hang ? Math.max(0.55, Math.cos(WA.hoek)) * WC : 0.6) * Math.min(1.05, r.spdMul); r.v += clamp((vT - r.v) * 6, -44, 44) * dt; if (r.v > r.topV) r.topV = r.v;
  adv(); wiekOp(q, r.s, WA); const in0 = clamp((r.s - l.s0) / 8, 0, 1), e = in0 * in0 * (3 - 2 * in0); r.d = l.d0 + (WA.d - l.d0) * e; r.h = l.h0 * (1 - e) + WA.h * (l.h0 > 0.5 ? e : 1); r.vh = (r.h - h0) / dt;
  if (r.s < q.s1) return false;
  if (l.los == null && !r.ai) r.ev.push('los0'); const top = l.n >= q.n; r.wkN = (r.wkN || 0) + l.n; r.vd = WA.k * 2.2; r.wk = null; r.rail = null; r.boost = 1; r.boostK = top ? 1.7 : 1.2; r.bk = 4; r.v = Math.max(r.v, 21) + (top ? 3 : 0); r.ev.push(top ? 'railtop' : 'railuit'); if (top) r.ev.push('wiektop'); return true;
}
export const wiekWeg = (r) => Math.tan(WIEK.bl) / WC * Math.min(r.v, 20) * 0.92;   // hoe hard je omhoog gaat bij de laatste worp (m/s)

// de wieken voor een molen die over de weg staat. H = hoe hoog de as zit, L = hoe lang een wiek is; o.d = waar de laagste wiek over je hoofd scheert
export function wiekPlek(o, q, t) {
  const w = (q.kant || 1) * t * 6.2832 / q.period + (q.phase || 0) * 6.2832, kw = Math.PI / 2, a = w - Math.round(w / kw) * kw; q.w = w; q.laag = q.H - q.L * Math.cos(a);
  o.d = (q.d || 0) + (q.H - 1) * Math.tan(clamp(a, -0.7, 0.7)); q.uit = q.laag > 1.9 ? 9 : 0; q.slaat = (q.kant || 1);
}

// ---------- wat je kan raken (soorten12.js) ----------
const PLONS = 11;   // m/s omhoog
export const RAAK12 = ['broed', 'klap', 'visje'];   // hier wijkt de stuurautomaat niet voor uit
export const EIEREN = 3, BUIK = 3;
export function raakTwaalf(r, o, W) {
  const q = o.dier, t = W.t || 0;
  if (q.raak === 'broed') {   // een drakenei: het derde komt uit, en dan spuwen ze alle drie
    o.weg = t + 6; o.wegT = t; o.wegV = 0; o.wegD = 0; q.klap = t; r.dierS = q.soort; r.eiN = (r.eiN || 0) + 1; r.boost = Math.min(1, r.boost + 0.42); r.boostK = Math.max(r.boostK, 1.05); r.bk = 4;
    if (r.eiN % EIEREN === 0) { superboost(r, 0); r.nestN = (r.nestN || 0) + 1; r.ev.push('draakjes'); } else r.ev.push('broed');
    return true;
  }
  if (q.raak === 'visje') {   // vis: met een welpje achterop eet hij mee
    o.weg = t + 6; o.wegT = t; o.wegV = r.v * 0.2; o.wegD = 0.2; r.dierS = q.soort; r.boost = Math.min(1, r.boost + 0.4); r.boostK = Math.max(r.boostK, 1);
    if (!r.welp) { r.ev.push('pluk'); return true; } r.visN = (r.visN || 0) + 1; r.visT = t;
    if (r.visN % BUIK === 0) { superboost(r, 1); r.ev.push('buikvol'); } else r.ev.push('visje');
    return true;
  }
  if (q.raak === 'plons') {   // een wak: je plonst erin, en de zeehond die eronder woont, gooit je er met een boog weer uit
    if (r.vuur > 0 || r.stuitT > r.time) return true; r.stuitT = r.time + 1.4; r.dierS = q.soort; q.klap = t; r.v *= 0.8; r.boost = 0; r.boosting = false; opveren(r, W, PLONS); r.plonsN = (r.plonsN || 0) + 1; r.ev.push('wak'); return true;
  }
  if (q.raak === 'klap') {   // een wiek veegt je opzij, en je draait een rondje
    if (r.stuitT > r.time) return true; r.stuitT = r.time + 1.2; r.dierS = q.soort; r.vd = (q.slaat || 1) * 9; r.ice = 0.6; r.klapN = (r.klapN || 0) + 1; if (!(r.boosting || r.vuur > 0 || r.star > 0)) r.v *= 0.86; r.ev.push('klapmolen'); return true;
  }
  return false;
}

// ---------- een draak die moet niezen ----------
export function draakNies(r) { superboost(r, 0, 2.6); r.boost = 1; r.niesD = (r.niesD || 0) + 1; r.ev.push('draaknies'); }

// ---------- het ijsbeertje ----------
export function welpStap(r, W, s0) {
  if (!r.isPlayer) return;
  for (const s of W.welpen) if (s0 < s && r.s >= s && !r.welp) { r.welp = s; r.welpT = W.t || 0; r.welpN = (r.welpN || 0) + 1; r.boost = Math.min(1, r.boost + 0.5); r.ev.push('welp'); }
  if (W.thuis != null && r.welp && s0 < W.thuis && r.s >= W.thuis) { r.welp = null; r.thuisT = W.t || 0; r.thuisN = (r.thuisN || 0) + 1; r.boost = 1; r.boostK = 1.6; r.bk = 4; r.v += 5; r.ev.push('welpthuis'); }   // mama geeft je een duw
}

// ---------- drie wensen ----------
export const WENS = { hw: 2.35, plek: [-4.9, 0, 4.9], reus: 5.5, schaal: 1.85 };
export function wensStap(r, W, s0) {   // geeft terug welke wens het werd (sim.js laat je opstijgen bij 'vlieg')
  if (!r.isPlayer) return null; if (r.reus && !(r.star > 0)) { r.reus = false; r.ev.push('kleiner'); }
  for (const q of W.wensen) {
    if (q.t != null && r.s < q.s - 60) { q.t = null; q.k = null; }   // een nieuwe race
    if (!(s0 < q.s && r.s >= q.s)) continue; let k = 0; q.keuzes.forEach((c, i) => { if (Math.abs(r.d - c.d) < Math.abs(r.d - q.keuzes[k].d)) k = i; }); const c = q.keuzes[k]; q.t = W.t || 0; q.k = null; if (Math.abs(r.d - c.d) > WENS.hw || r.h > 6) continue;
    q.k = k; r.wensN = (r.wensN || 0) + 1; r.wensS = c.soort; r.boost = 1; r.bk = 4; if (c.soort === 'snel') superboost(r, 4); else if (c.soort === 'vlieg') superboost(r, 3, 4.6); else { r.star = WENS.reus; r.reus = true; }
    r.ev.push('wens'); return c.soort;
  }
  return null;
}
export const reusNu = (r) => !!r.reus && r.star > 0;
