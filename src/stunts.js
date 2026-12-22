// De eigen kick van elke wereld (22 dec, Andy: "Alles wat exciting is"): de regels, zonder Three.js (het beeld staat in stunts3d.js).
//   Woestijn: duinsurfen (zone 'duin': duik met twee voeten en land op de helling die naar beneden loopt) en schijnbruggen over drijfzand.
//   Kermis:   rails met wissels: leun naar het spoor dat je wil; op het andere spoor kan een karretje staan.
const frac = (x) => x - Math.floor(x);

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
// Ernaast ligt water (of niets): je plonst erin en verliest vaart, maar je crasht niet. Waar er even helemaal geen vlot ligt, spring je er vanzelf over.
export function vlotten(s, g, hw, lijst) {
  const uit = [], l = g.vlot, knip = [...new Set(l.flatMap(([o, n]) => [o, o + n]))].sort((a, b) => a - b); for (const [o, n, d, w, beeld] of l) lijst.push({ s0: s + o, s1: s + o + n, d, hw: w, beeld, zee: g.zee });
  for (let i = 0; i < knip.length - 1; i++) {
    const a = knip[i], b = knip[i + 1], hier = l.filter(([o, n]) => o <= a && o + n >= b).map(([, , d, w]) => [d - w, d + w]).sort((p, q) => p[0] - q[0]); if (!hier.length) continue;
    let x = -hw; for (const [p, q] of [...hier, [hw, hw]]) { if (p - x > 0.7) uit.push({ s0: s + a, s1: s + b, d: (x + p) / 2, hw: (p - x) / 2 - 0.25, soort: g.zee }); x = Math.max(x, q); }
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
  for (const o of W.obstacles) if (o.dier && o.dier.soort === 'ballon' && o.path === 0) { const v = vl.find(([, a, b]) => o.s > a && o.s < b); if (v) { const h = vluchtHoogte(W, v[0], o.s, G); W.main.at(o.s, F); o.dier.op = Math.max(0, h - 0.9); } }
}

// ---------- wind (Reuzenschans) ----------
// zijwind die van kant wisselt; voelbaar in de lucht. Geeft m/s zijwaarts.
export const windOp = (t, s) => 5.5 * Math.sin(t * 0.75 + s * 0.004);
