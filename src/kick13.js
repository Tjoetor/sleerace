// De regels van ronde 4, tweede helft, van stap 8 (24 dec), zonder Three.js. Het beeld staat in kick13beeld.js.
//   Steengroeve    raak 'knal' (tnt)       een kist dynamiet. De lont brandt zodra jij eraan komt, en hij springt precies als je voorbijrijdt. Vlak ernaast word je gelanceerd; drie na elkaar = een raket
//                  raak 'helm'             een bouwhelm. De derde is een schild
//                  gedrag 'samen'          rijdt met je mee, trager dan jij, dus je haalt hem altijd in op dezelfde plek: een reuzentruck waar je tussen de wielen door kan
//   Popcorn        raak 'pof'              een maïskorrel: POF, en je hupt precies tot bij de volgende. Vijf na elkaar = popcorn!
//   Chinese Muur   dans: [[van, tot, uitwijking, golflengte, zijwaarts, halve breedte]]   een draak danst voor je uit (de regels van de stroom in stunts.js): blijf in zijn spoor
//                  rotjes: [[van, tot, zijwaarts, halve breedte]]                         een mat van rotjes: om de drie meter een knal onder je slee
//                  raak 'gong'             BOING: wie vlak voor je rijdt, siddert mee
//   Reuzenspin     rail met soort 'web'    van web naar web. Je zakt erin weg, en op het diepste punt tik je: des te verder schiet hij je
//   Komeet         tol: [[van, tot, keer]] de staart draait om zijn as en jij tolt mee: de hele ruimte draait om je heen en trekt aan je slee
//                  raak 'gloei'            een lichtvisje zwemt voortaan met je mee. Tien samen zijn een school, en die trekt je voort
import { SUPER, T } from './tune.js';
import { stroomD, opStuk } from './stunts.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), G = {};
// een superboost geven (tune.js: 0 vuur, 1 ijs, 2 bliksem, 3 vleugels, 4 raket)
function superboost(r, k, tijd = SUPER[k].t) { r.vk = k; r.vuur = Math.max(r.vuur || 0, tijd); r.flits = 0.05; r.sliding = false; r.lading = 0; r.slipN = 0; }
// loskomen van de grond en zelf mogen sturen in de lucht. op = m/s omhoog
function opveren(r, W, op) { W.paths[r.path].at(r.s, G); r.air = true; r.zweef = true; r.sliding = false; r.lading = 0; r.slipN = 0; r.h = Math.max(r.h, 0.05); r.vh = op; r.wy = G.y + r.h; r.wvy = op - G.sl * r.v; r.airT = 9; r.jumpS = null; r.trick = false; r.spin = 0; }

// ---------- Steengroeve ----------
// Een truck die met je mee rijdt. q.s0 = de plek waar je hem inhaalt, q.mee = welk deel van jouw weg hij aflegt, q.off = de plek van een wiel in de truck.
export function samenPlek(o, pl, t) {
  const q = o.dier, k = pl.path === o.path ? clamp(pl.s - q.s0, -420, 200) : -420, x = k * q.mee; q.x = q.s0 - pl.s; q.rij = x; q.uit = 0;
  o.s = q.s0 + (q.off || 0) + x; o.d = (q.zij ?? q.d ?? 0) + Math.sin((q.s0 + x) / 19) * (q.zwaai || 0); q.wieg = Math.cos((q.s0 + x) / 19) * (q.zwaai || 0) / 19;
}
export const KNAL = { wijd: 3, hoog: 5.5, v: 3.2, op: 6.2, ver: 70, rij: 3 };
// geeft terug hoe hard je omhoog vliegt (0 = niets aan de hand)
export function knalStap(r, W, s0) {
  if (!r.isPlayer) return;
  for (const o of W.tnt) {
    const q = o.dier; if (!(s0 < o.s - 0.6 && r.s >= o.s - 0.6)) continue; q.klap = W.t || 0; const dd = r.d - o.d;
    if (Math.abs(dd) > KNAL.wijd || r.h > KNAL.hoog) { r.knN = 0; r.ev.push('knalver'); continue; }
    r.knN = (r.knN || 0) + 1; r.knT = (r.knT || 0) + 1; r.dierS = q.soort; r.boost = 1; r.boostK = Math.max(r.boostK, 1.15); r.bk = 4; r.v += KNAL.v; r.vd += (Math.sign(dd) || 1) * 2.4;
    const vol = r.knN % KNAL.rij === 0; if (vol) superboost(r, 4, 2.2); r.ev.push(vol ? 'knalrij' : 'knal'); opveren(r, W, KNAL.op + (vol ? 1.6 : 0));
  }
}
export const HELMEN = 3, SCHOOL = 10;

// ---------- Popcorn ----------
export const POF = { deel: 0.86, min: 2.7, max: 7.6, gat: 17, verst: 36, v: 1, rij: 5 };
function poffen(r, o, W) {
  const q = o.dier, t = W.t || 0; let gat = POF.gat; for (const k of W.korrels) if (k.s > o.s + 4) { if (k.s - o.s < POF.verst) gat = k.s - r.s; break; }
  const duur = POF.deel * gat / Math.max(12, r.v + POF.v); r.pofN = r.pofT > r.time ? (r.pofN || 0) + 1 : 1; r.pofT = r.time + duur + 0.75; r.pofA = (r.pofA || 0) + 1; r.dierS = q.soort; q.klap = t;
  o.weg = t + 7; o.wegT = t; o.wegV = 0; o.wegD = 0; r.v += POF.v; r.boost = Math.min(1, r.boost + 0.15); r.boostK = Math.max(r.boostK, 1); if (r.boosting) r.bk = r.pofN % 2 ? 1 : 2;
  if (r.pofN % POF.rij === 0) { superboost(r, 0, 1.8); r.popN = (r.popN || 0) + 1; r.ev.push('popcorn'); } else r.ev.push('pof');
  opveren(r, W, clamp(T.grav * (W.grav || 1) * duur / 2, POF.min, POF.max));
}

// ---------- Chinese Muur ----------
export const DANS = { goed: 0.7, half: 0.38, voor: 15, lijf: 26 };   // voor: zo ver voor je uit danst de staart; lijf: zo lang is de draak
export function dansStap(r, W, s0) {
  if (!r.isPlayer) return;
  for (const z of W.dansen) {
    if (z.tot && r.s < z.s0 - 60) { z.tot = 0; z.m = 0; z.k = null; z.in = false; }   // een nieuwe race
    if (r.s <= z.s0 || s0 >= z.s1) continue; const ds = r.s - s0; z.in = r.h < 2.5 && Math.abs(r.d - stroomD(z, r.s)) < z.hw + 0.5; z.tot = (z.tot || 0) + ds; if (z.in) z.m = (z.m || 0) + ds;
    if (r.s < z.s1) continue; z.k = (z.m || 0) / Math.max(1, z.tot); z.in = false; r.dansK = z.k;
    if (z.k >= DANS.goed) { superboost(r, 0, 2.6); r.boost = 1; r.boostK = Math.max(r.boostK, 1.4); r.bk = 4; r.dansN = (r.dansN || 0) + 1; r.ev.push('drakendans'); } else if (z.k >= DANS.half) { r.boost = 1; r.bk = 4; r.ev.push('dansok'); } else r.ev.push('dansmis');
  }
}
export const ROTJE = { om: 3, hw: 1.5, v: 0.24, boost: 0.07 };
export function rotjesStap(r, W, s0) {
  if (!r.isPlayer) return;
  for (const z of W.rotjes) {
    if (z.n && r.s < z.s0 - 60) { z.n = 0; z.raak = {}; }   // een nieuwe race
    if (r.s <= z.s0 || s0 >= z.s1) continue; const a = Math.floor((Math.max(s0, z.s0) - z.s0) / ROTJE.om), b = Math.floor((Math.min(r.s, z.s1) - z.s0) / ROTJE.om); if (b > a && r.h < 1.2 && Math.abs(r.d - z.d) < z.hw + 0.3) { z.n = (z.n || 0) + 1; (z.raak = z.raak || {})[b] = W.t || 0; r.v += ROTJE.v; r.boost = Math.min(1, r.boost + ROTJE.boost); r.boostK = Math.max(r.boostK, 1); r.roN = (r.roN || 0) + 1; r.roI = b; r.ev.push('rotje'); }
    if (r.s >= z.s1 && s0 < z.s1 && (z.n || 0) >= 0.7 * Math.floor((z.s1 - z.s0) / ROTJE.om)) { r.boost = 1; r.boostK = Math.max(r.boostK, 1.3); r.bk = 4; r.v += 1.5; r.roV = (r.roV || 0) + 1; r.ev.push('rotjesvol'); }
  }
}
export const GONG = { ver: 130, duur: 1.1, rem: 0.72 };
// de klank van de gong rolt voor je uit: wie daar rijdt (de computer-sleeën op dit toestel), siddert
export function gongGolf(R) {
  const pl = R.player; pl.gong = false; for (const r of R.racers) if (r.ai && !r.remote && r.path === pl.path && r.s > pl.s && r.s < pl.s + GONG.ver && r.mode === 'race' && !r.air) { r.wob = Math.max(r.wob, GONG.duur); r.v *= GONG.rem; }
}

// ---------- Reuzenspin: van web naar web ----------
// Net als bij de lianen en de wieken ligt de weg vast en kies jij het moment. Een web is `len` meter lang en zakt `diep` meter door; daarna vlieg je `vlucht` meter naar het volgende.
export const WEB = { len: 11, diep: 4.6, vlucht: 46, hoog: 7, traag: 5.5, v: 27, plus: 2.4, in: 0.7 };
const WS = 4 * WEB.hoog / WEB.vlucht, WC = (WEB.diep / (WS * WEB.len * 0.25) - 1) * 4;   // WS: hoe steil je erin duikt; WC: zo wordt het diepste punt `diep`
export const WEB_LEN = (n) => n * WEB.len + (n - 1) * WEB.vlucht;
// waar ben je op plek s? o.i = welk web, o.in = zit je erin, o.u = hoe ver (0..1), o.h = hoogte boven de baan, o.zak = hoe diep het web doorhangt
export function webOp(q, s, o) {
  o.d = 0; o.rol = 0; const x = clamp(s - q.s0, 0, WEB_LEN(q.n)), per = WEB.len + WEB.vlucht, i = Math.min(q.n - 1, Math.floor(x / per)), y = x - i * per; o.i = i; o.x = x; o.in = y <= WEB.len;
  if (o.in) { const u = o.u = y / WEB.len, p = u * (1 - u); o.h = -WS * WEB.len * p * (1 + WC * p); o.zak = -o.h; } else { const w = o.u = (y - WEB.len) / WEB.vlucht; o.h = 4 * WEB.hoog * w * (1 - w); o.zak = 0; }
  return o;
}
const WA = {};
export function webRit(r, inp, dt, q, adv) {
  const tik = !inp.auto && ((inp.l && !r.footL) || (inp.r && !r.footR)); r.footL = !!inp.l; r.footR = !!inp.r; r.braking = false; r.boosting = false; r.wob = 0; r.shove = 0; r.ice = 0; r.vd = 0; r.rol = 0;
  if (!r.wb) { r.wb = { i: -1, los: null, n: 0, d0: r.d, h0: r.h, s0: r.s }; r.boost = 0; r.air = false; r.zweef = false; r.trick = false; r.spin = 0; }
  const l = r.wb, h0 = r.h; webOp(q, r.s, WA);
  if (WA.i !== l.i) { l.i = WA.i; l.los = null; if (r.ai) { const g = Math.random(); l.wil = g < 0.25 ? 2 : g < 0.7 ? 1 : 0; } r.ev.push('web'); q.klapT = q.klapT || []; if (r.isPlayer) q.klapT[l.i] = r.time; }
  if (WA.in && l.los == null && WA.u > 0.16) {
    const over = Math.abs(WA.u - 0.5) * WEB.len / Math.max(5, r.v);   // zoveel tellen van het diepste punt
    if (tik) l.los = over < 0.16 ? 2 : over < 0.36 ? 1 : 0; else if (inp.auto && WA.u > 0.49) l.los = r.ai ? l.wil : 2; else if (WA.u > 0.9) l.los = -1;
    if (l.los != null) { if (l.los === 2) l.n++; if (l.los >= 0) r.ev.push('los' + l.los); r.ev.push('webschot'); l.v = WEB.v + WEB.plus * Math.min(3, l.n) - (l.los <= 0 ? 1.5 : 0); }
  }
  const V = (l.v || WEB.v) * Math.min(1.05, r.spdMul), diep = WA.in ? Math.sin(Math.PI * WA.u) : 0, vT = WA.in ? V + (WEB.traag - V) * Math.pow(diep, 0.8) : V; r.v += clamp((vT - r.v) * (WA.in ? 14 : 5), WA.in ? -150 : -30, WA.in && WA.u > 0.5 ? 170 : 40) * dt; if (r.v < 4) r.v = 4; if (r.v > r.topV) r.topV = r.v;
  adv(); webOp(q, r.s, WA); const a = clamp((r.s - l.s0) / 5, 0, 1), e = a * a * (3 - 2 * a); r.d = l.d0 * (1 - e * 0.9) + 0; r.h = l.h0 * (1 - e) + WA.h; r.vh = (r.h - h0) / dt;
  if (r.s < q.s1) return false;
  const top = l.n >= q.n; r.webN = (r.webN || 0) + l.n; r.wb = null; r.rail = null; r.boost = 1; r.boostK = top ? 1.7 : 1.2; r.bk = 4; r.v = Math.max(r.v, 24) + (top ? 4 : 0); r.ev.push(top ? 'railtop' : 'railuit'); if (top) r.ev.push('webtop'); return true;
}
export const webWeg = (r) => WS * Math.min(r.v, 27);   // zo hard ga je omhoog uit het laatste web (m/s)

// ---------- Komeet: de staart draait ----------
export const TOL = { duw: 4.4 };
export function tolHoek(W, s) { const z = opStuk(W.tollen, s); if (!z) return 0; const u = (s - z.s0) / (z.s1 - z.s0); return u * u * (3 - 2 * u) * 6.2832 * z.n; }
export const tolDuw = (h) => Math.sin(h) * TOL.duw;

// ---------- wat je kan raken (soorten13.js) ----------
export const RAAK13 = ['knal', 'helm', 'pof', 'gong', 'gloei'];   // hier wijkt de stuurautomaat niet voor uit
export function raakDertien(r, o, W) {
  const q = o.dier, t = W.t || 0;
  if (q.raak === 'knal') return true;   // hij springt vanzelf (knalStap)
  if (q.raak === 'helm') { o.weg = t + 6; o.wegT = t; o.wegV = 0; o.wegD = 0; r.dierS = q.soort; r.helmN = (r.helmN || 0) + 1; r.helmT = t; r.boost = Math.min(1, r.boost + 0.4); r.boostK = Math.max(r.boostK, 1); if (r.helmN % HELMEN === 0) { r.shield = true; r.ev.push('helmop'); } else r.ev.push('helm'); return true; }
  if (q.raak === 'pof') { poffen(r, o, W); return true; }
  if (q.raak === 'gong') { if (r.gongT > r.time) return true; r.gongT = r.time + 2; q.klap = t; r.dierS = q.soort; r.gong = true; r.gongN = (r.gongN || 0) + 1; r.boost = 1; r.boostK = Math.max(r.boostK, 1.3); r.bk = 4; r.v += 2; r.ev.push('gong'); return true; }
  if (q.raak === 'gloei') { o.weg = t + 9; o.wegT = t; o.wegV = 0; o.wegD = 0; r.dierS = q.soort; r.glN = (r.glN || 0) + 1; r.glT = t; r.boost = Math.min(1, r.boost + 0.12); r.boostK = Math.max(r.boostK, 1); if (r.boosting) r.bk = r.glN % 2 ? 1 : 2; if (r.glN % SCHOOL === 0) { superboost(r, 2, 3); r.schoolN = (r.schoolN || 0) + 1; r.ev.push('school'); } else r.ev.push('gloei'); return true; }
  return false;
}
// waar de stuurautomaat van je eigen slee naartoe wil: de volgende korrel, het spoor van de draak, naast het dynamiet
export function doel13(W, r) {
  const lijst = (l, ver, f) => { for (const o of l) if (o.s > r.s + 1) return o.s - r.s < ver && !(o.weg > (W.t || 0)) ? f(o) : null; return null; };
  if (W.korrels) { const d = lijst(W.korrels, 30, (o) => o.d); if (d != null) return d; }
  if (W.dansen) { const s = r.s + r.v * 0.45, z = W.dansen.find((q) => s > q.s0 && s < q.s1); if (z) return stroomD(z, s); }
  if (W.rotjes) { const s = r.s + r.v * 0.5, z = W.rotjes.find((q) => s > q.s0 && s < q.s1); if (z) return z.d; }
  if (W.tnt) { const d = lijst(W.tnt, 34, (o) => o.d - Math.sign(o.d || 1) * 1.7); if (d != null) return d; }
  return null;
}
