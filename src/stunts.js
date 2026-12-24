// De eigen kick van elke wereld (22 dec, Andy: "Alles wat exciting is"): de regels, zonder Three.js (het beeld staat in stunts3d.js).
//   Woestijn: duinsurfen (zone 'duin': duik met twee voeten en land op de helling die naar beneden loopt) en schijnbruggen over drijfzand.
//   Kermis:   rails met wissels: leun naar het spoor dat je wil; op het andere spoor kan een karretje staan.
//   Dinojungle: lianen over een kloof (laat los in de gouden ring), over de rug van een langnek, en stroomversnellingen in de rivier.
const frac = (x) => x - Math.floor(x), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- schijnbruggen ----------
// schijn: [[plek, lengte, welke is echt, [banen, zijwaarts]]]: drijfzand over de hele breedte, met een paar bruggen erover. Er is er maar één echt: die werpt een
// schaduw. Wie een schijnbrug neemt, zakt in het zand (traag, geen crash).
export const BRUG = 1.75;   // halve breedte van zo'n brug
export function schijnbrug(s, [o, len, echt, banen], hw, lijst) {
  const d = banen[echt], s0 = s + o, s1 = s0 + len; lijst.push({ s0, s1, echt, banen });
  return [[-hw, d - BRUG], [d + BRUG, hw]].filter(([a, b]) => b - a > 0.6).map(([a, b]) => ({ s0, s1, d: (a + b) / 2, hw: (b - a) / 2 - 0.25, soort: 'drijfzand' }));
}

// ---------- vlotten ----------
// zee: 'zee' of 'lucht' op een segment, met vlot: [[plek, lengte, zijwaarts, halve breedte, beeld]]: ijsschotsen, drakenschepen of wolken waar je op moet blijven.
// Ernaast ligt water (of niets, of wat `naast` zegt): je plonst erin en verliest vaart, maar je crasht niet. Waar er even helemaal geen vlot ligt, spring je er vanzelf over.
export function vlotten(s, g, hw, lijst) {
  const uit = [], l = g.vlot, knip = [...new Set(l.flatMap(([o, n]) => [o, o + n]))].sort((a, b) => a - b); for (const [o, n, d, w, beeld] of l) lijst.push({ s0: s + o, s1: s + o + n, d, hw: w, beeld, zee: g.zee });
  for (let i = 0; i < knip.length - 1; i++) {
    const a = knip[i], b = knip[i + 1], hier = l.filter(([o, n]) => o <= a && o + n >= b).map(([, , d, w]) => [d - w, d + w]).sort((p, q) => p[0] - q[0]); if (!hier.length) continue;
    let x = -hw; for (const [p, q] of [...hier, [hw, hw]]) { if (p - x > 0.7) uit.push({ s0: s + a, s1: s + b, d: (x + p) / 2, hw: (p - x) / 2 - 0.25, soort: g.naast || g.zee }); x = Math.max(x, q); }
  }
  return uit;
}

// ---------- duinsurfen ----------
export const DUIN = { duik: 30, goed: 0.5, plof: 0.36, v: 2.4, max: 5 };
export const opStuk = (l, s) => { if (l) for (const z of l) if (s > z.s0 && s < z.s1) return z; return null; };
// geland in een duinveld: op de helling naar beneden = surfen (een reeks telt op), tegen de volgende duin op = plof
export function duinLanding(r, sl) {
  if (r.ai || r.airT < 0.3) { r.duik = 0; return; }   // een hupje telt niet
  if (sl > DUIN.goed) {
    r.surfN = Math.min(DUIN.max, (r.surfN || 0) + 1); r.v += DUIN.v * (0.6 + 0.2 * r.surfN); r.boost = Math.min(1, Math.max(r.boost, 0.35) + 0.12 * r.surfN); r.boostK = Math.max(r.boostK, 1 + 0.1 * r.surfN); r.bk = 4; r.surfT = 0.45; r.ev.push('surf');
  } else if (sl < DUIN.plof) { r.v *= r.duik ? 0.82 : 0.92; r.surfN = 0; r.ev.push('plof'); }
  r.duik = 0;
}

// ---------- rails met een wissel ----------
// rail: [plek, lengte, punten, { id, naar: [links, rechts], hang, v, kar: [periode, fase], uitV, soort }]. hang = enkel te bereiken via een wissel.
export const KAR = 0.56;   // zo ver op de rail staat het karretje
export function karOp(q, t) { return !!q.kar && frac(t / q.kar[0] + q.kar[1]) < 0.5; }
export function wissel(W, r, inp) {
  const l = r.rail.naar.map((id) => W.rails.find((q) => q.id === id)), t = W.t || 0; let k = r.leun < -0.2 ? 0 : r.leun > 0.2 ? 1 : -1;
  if (r.ai || inp.auto) k = r.ai ? (Math.round(r.s) + (r.ai.k || 0)) % 2 : karOp(l[0], t) ? 1 : 0;   // de automaat neemt het vrije spoor
  if (k < 0) k = (l[0].pts[1][0] + l[1].pts[1][0]) / 2 > r.d ? 0 : 1;
  const q = l[k]; r.karRaak = !r.ai && karOp(q, t); q.vast = r.isPlayer ? (karOp(q, t) ? 1 : 0) : q.vast; if (r.isPlayer) l[1 - k].vast = karOp(l[1 - k], t) ? 1 : 0;   // wat je aan de wissel zag, blijft zo tot je erlangs bent
  r.rail = q; r.railI = 0; r.wisselK = k; r.ev.push('wissel'); return q;
}

// ---------- kanonvlucht ----------
// hoogte boven de piste op plek s van de vlucht van een kanon dat je over een stuk lucht schiet (zelfde boog als in sim.js)
export function vluchtHoogte(W, c, s, G) {
  const P = W.main, F = {}; if (c.uitV) {   // van het reuzenrad gesprongen
    const A = c.pts[c.pts.length - 1], v = c.uitV / 3.6, tt = (s - c.s1) / v; P.at(c.s1, F); const y0 = F.y + A[1], w = 4 - F.sl * v; P.at(s, F); return y0 + w * tt - 0.5 * G * tt * tt - F.y;
  }
  const l = (W.lifts || []).find((z) => c.s >= z.s0 && c.s < z.s1), vx = (l && l.v ? l.v : 90) / 3.6, tf = (c.s1 + 12 - c.s) / vx, tt = (s - c.s) / vx;
  P.at(c.s, F); const y0 = F.y + 1; P.at(c.s1 + 12, F); const up = (F.y - y0 + 0.5 * G * tf * tf) / tf; P.at(s, F); return y0 + up * tt - 0.5 * G * tt * tt - F.y;
}
// ballonnen boven een vlucht (kanon of reuzenrad) hangen precies in de boog die je vliegt
export function hangBallonnen(W, G) {
  const F = {}, vl = [...(W.cannons || []).filter((c) => c.s1 != null).map((c) => [c, c.s + 6, c.s1]), ...(W.rails || []).filter((q) => q.uitV).map((q) => [q, q.s1 + 4, q.s1 + 170])];
  for (const o of W.obstacles) if (o.dier && (o.dier.soort === 'ballon' || o.dier.hang) && o.path === 0) { const v = vl.find(([, a, b]) => o.s > a && o.s < b); if (v) { const h = vluchtHoogte(W, v[0], o.s, G); W.main.at(o.s, F); o.dier.op = Math.max(0, h - 0.9); } }
}

// ---------- wind (Reuzenschans) ----------
// zijwind die van kant wisselt; voelbaar in de lucht. Geeft m/s zijwaarts.
export const windOp = (t, s) => 5.5 * Math.sin(t * 0.75 + s * 0.004);

// ---------- lianen (Dinojungle) ----------
// rail: [plek, lengte, [], { soort: 'liaan', n, sl, goud }]. Van liaan naar liaan over een kloof. De baan ligt vast (slingeren, vliegen, slingeren, ...), dus niemand valt ertussen.
// Jij kiest het moment waarop je loslaat: in de gouden ring op het hoogste punt = perfect, en elke perfecte zwaai maakt de volgende sneller. Tik links of rechts en je vliegt
// naar de liaan aan die kant; eentje is telkens van goud. goud = op welke baan (0 links, 1 midden, 2 rechts) de gouden hangt, per zwaai. sl = de helling van de baan daar.
export const LIAAN = { schuin: 0.15, L: 22, half: 13, vlucht: 26, ring: 24.2, banen: [-4.2, 0, 4.2], v: 23, plus: 3 };
export const LIAAN_LEN = (n) => n * 2 * LIAAN.half + (n - 1) * LIAAN.vlucht;
const LD = Math.sqrt(LIAAN.L ** 2 - LIAAN.half ** 2), LK = LIAAN.half / LD;   // LD: hoe diep je hangt bij het vastgrijpen; LK: hoe steil je dan gaat
export const LIAAN_TOP = LD + 1.3;   // zo hoog boven je slee zit de liaan vast aan de tak (op het moment dat je hem grijpt)
export function liaanOp(q, s, o) {
  const { L, half, vlucht } = LIAAN, U = 2 * half + vlucht, x0 = clamp(s - q.s0, 0, q.s1 - q.s0), i = Math.min(q.n - 1, Math.floor(x0 / U)), x = x0 - i * U;
  o.d = 0; o.rol = 0; o.i = i; o.x = x; o.hang = x <= 2 * half;
  if (o.hang) { const dx = x - half; o.y = LD - Math.sqrt(L * L - dx * dx); o.hoek = Math.asin(dx / L); }
  else { const w = (x - 2 * half) / vlucht, w2 = w * w, w3 = w2 * w, m = LK * vlucht, p1 = -q.sl * U; o.y = (w3 - 2 * w2 + w) * m + (3 * w2 - 2 * w3) * p1 - (w3 - w2) * m; o.hoek = null; }
  o.h = o.y + q.sl * x; return o;
}
const LA = {};
export function liaanRit(r, inp, dt, q, T, adv) {
  const B = LIAAN.banen, tik = !inp.auto && ((inp.l && !r.footL) || (inp.r && !r.footR)); r.footL = !!inp.l; r.footR = !!inp.r; r.braking = false; r.boosting = false; r.wob = 0; r.shove = 0; r.ice = 0; r.vd = 0; r.rol = 0;
  if (!r.lia) { let k = 0; B.forEach((d, i) => { if (Math.abs(r.d - d) < Math.abs(r.d - B[k])) k = i; }); r.lia = { i: -1, van: k, naar: k, los: null, n: 0, d0: r.d }; r.boost = 0; r.air = false; r.zweef = false; r.trick = false; r.spin = 0; }
  const l = r.lia, h0 = r.h; liaanOp(q, r.s, LA);
  if (LA.i !== l.i) {   // een nieuwe liaan vast
    l.i = LA.i; if (LA.i > 0) l.d0 = null; l.van = l.naar; l.los = null; { const g = Math.random(); l.wil = r.ai ? (g < 0.25 ? 2 : g < 0.7 ? 1 : 0) : null; } r.ev.push('liaan'); if (l.i === 0) r.ev.push('tarzan'); if (q.goud && q.goud[l.i] === l.van) { l.goud = true; r.v += 3; r.ev.push('goudliaan'); } else l.goud = false;
  }
  const naar = (k) => { l.naar = clamp(l.van + k, 0, 2); }, volg = q.goud ? q.goud[l.i + 1] : null, over = LIAAN.ring - LA.x;   // nog zoveel meter tot de ring
  if (LA.hang && l.los == null && LA.x > LIAAN.half * 0.8) {
    if (tik) { const k = Math.abs(over) / Math.max(8, r.v); l.los = k < 0.17 ? 2 : k < 0.36 ? 1 : 0; naar(inp.l && !inp.r ? -1 : inp.r && !inp.l ? 1 : 0); }
    else if (inp.auto && over < 0.6) { l.los = r.ai ? l.wil : 2; if (volg != null) naar(Math.sign(volg - l.van)); }
    if (l.los != null) { if (l.los === 2) { l.n++; r.v += 2.5; } r.ev.push('los' + l.los); }
  }
  const vb = LIAAN.v + LIAAN.plus * Math.min(3, l.n) + (l.goud ? 2 : 0) - (l.los === 0 ? 1 : 0), vT = Math.sqrt(Math.max(60, vb * vb + 24 * (2 - LA.y))) * Math.min(1.05, r.spdMul); r.v += clamp((vT - r.v) * 5, -34, 34) * dt; if (r.v > r.topV) r.topV = r.v;
  adv(); liaanOp(q, r.s, LA); const w = LA.hang ? 0 : (LA.x - 2 * LIAAN.half) / LIAAN.vlucht, e = w * w * (3 - 2 * w), d1 = B[l.van] + (B[l.naar] - B[l.van]) * e, inl = l.i === 0 && LA.hang ? Math.min(1, LA.x / 7) : 1; r.d = inl < 1 ? l.d0 + (d1 - l.d0) * inl * inl * (3 - 2 * inl) : d1;
  r.leun = (r.leun || 0) + clamp((LA.hang ? 0 : l.naar - l.van) - (r.leun || 0), -dt * 5, dt * 5); r.h = LA.h; r.vh = (r.h - h0) / dt;
  if (r.s < q.s1) return false;
  const top = l.n >= q.n; if (l.los == null && !r.ai) r.ev.push('los0'); r.vd = (l.naar - l.van) * 3.5; r.lia = null; r.rail = null; r.leun = 0; r.boost = 1; r.boostK = top ? 1.7 : 1.2; r.bk = 4; r.v = Math.max(r.v, 21) + (top ? 4 : 0); r.ev.push(top ? 'railtop' : 'railuit'); if (top) r.ev.push('liatop'); return true;
}
// hoe steil je de lucht in gaat na de laatste zwaai (m/s omhoog, in de wereld)
export const liaanWeg = (r) => LK * Math.min(r.v, 17);

// ---------- stroomversnelling (Piranharivier) ----------
// stroom: [[van, tot, uitwijking, golflengte, zijwaarts, halve breedte]]: een snelle streep water die door de rivier slingert. Wie erin blijft, gaat sneller, en ze trekt je mee.
export const STROOM_V = 26;
export const stroomD = (z, s) => z.d + z.a * Math.sin((s - z.s0) / z.g * 6.2832);
export function stroomOp(W, s, d) { for (const z of W.stroom || []) if (s > z.s0 && s < z.s1 && Math.abs(d - stroomD(z, s)) < z.hw) return z; return null; }
export const stroomDuw = (z, s, v) => z.a * 6.2832 / z.g * Math.cos((s - z.s0) / z.g * 6.2832) * v;
