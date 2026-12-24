// De regels van ronde 3 van stap 8 (24 dec), zonder Three.js. Het beeld staat in kick10beeld.js.
//   Sneeuwkasteel, IJspaleis, Reuzenkeuken   poort: [[plek, soort]]   iets over de hele breedte waar je doorheen moet: een poort van sneeuw en planken, een glasraam, een taart.
//                 Met een boost (of genoeg vaart) ram je de poort open en schiet je door; te traag = BONK, en hij gaat piepend open. Een raam en een taart geven altijd mee
//   Paardenren    heg:   [[plek, soort]]      een hindernis over de hele breedte; de springplank ervoor (pads met soort 'sprong') tilt je erover. Een hele reeks zonder fout = FOUTLOOS
//   Bazaar        loper: [[van, tot, uitwijking, golflengte, zijwaarts, halve breedte]]   een tapijt dat voor je uit rolt: blijf erop en je blijft gaan (dezelfde regels als de stroom in stunts.js)
const kant = (x) => Math.sign(x) || 1;

// ---------- de poort ----------
export const POORT = { v: 118 / 3.6, boost: 0.55, rem: 0.62 };
export const ZACHTPOORT = new Set(['raam', 'taart', 'tentdoek']);   // die breken altijd
// t = wanneer hij openvloog (raceklok), hard = met hoeveel vaart, tb = wanneer er een computer-slee door ging (dan klapt hij even open), db = waar
export function poortStap(r, W, s0) {
  for (const q of W.poorten) {
    if (r.isPlayer && q.t != null && r.s < q.s - 45) q.t = null;   // een nieuwe race: hij is weer dicht
    if (!(s0 < q.s && r.s >= q.s)) continue;
    if (!r.isPlayer) { q.tb = W.t || 0; q.db = r.d; continue; }
    if (q.t != null) continue;   // nog open van daarnet (je viel er vlak achter)
    q.t = W.t || 0; q.d = r.d; q.hard = r.v; r.poortS = q.soort; r.poortN = (r.poortN || 0) + 1;
    if (ZACHTPOORT.has(q.soort) || r.boosting || r.vuur > 0 || r.star > 0 || r.v >= POORT.v) { r.boost = Math.min(1, r.boost + POORT.boost); r.boostK = Math.max(r.boostK, 1.15); r.bk = 4; r.ramN = (r.ramN || 0) + 1; r.ev.push('poort'); }
    else { q.hard = 0; r.v *= POORT.rem; r.wob = Math.max(r.wob, 0.4); r.ev.push('poortbonk'); }
  }
}

// ---------- de heg ----------
export const HEG = { hoog: 0.8, op: 6.8, v: 1.6, rem: 0.7, sterk: 0.95, boost: 0.3 };
// de springplank: een korte wip, met een trick als je tikt. Een computer-slee springt altijd
export function hegSprong(r, y, sl) { r.air = true; r.v += HEG.v; r.vh = HEG.op; r.h = 0.3; r.wy = y + r.h; r.wvy = r.vh - sl * r.v; r.airT = 0; r.trick = false; r.spin = 0; r.jumpS = null; r.sliding = false; r.ev.push('hegsprong'); }
export function hegStap(r, W, s0) {
  for (const q of W.heggen) {
    if (r.isPlayer && q.t != null && r.s < q.s - 45) q.t = null;
    if (!(s0 < q.s && r.s >= q.s)) continue;
    if (!r.isPlayer) { if (r.h < HEG.hoog && r.v > 8) q.tb = W.t || 0; continue; }
    if (q.i === 0 || r.hegR !== q.reeks) { r.hegR = q.reeks; r.hegOk = 0; }
    r.hegI = q.i + 1; r.hegV = q.n;
    if (r.h > HEG.hoog) {
      r.hegOk++; r.hegN = (r.hegN || 0) + 1; r.boost = Math.min(1, r.boost + HEG.boost); r.boostK = Math.max(r.boostK, 1 + 0.06 * r.hegOk); r.bk = 4;
      if (r.hegOk === q.n) { r.boost = 1; r.boostK = 1.55; r.v += 3; r.foutN = (r.foutN || 0) + 1; r.ev.push('foutloos'); } else r.ev.push('heg');
    } else { q.t = W.t || 0; q.d = r.d; const sterk = r.boosting || r.vuur > 0 || r.star > 0; r.v *= sterk ? HEG.sterk : HEG.rem; r.wob = Math.max(r.wob, sterk ? 0 : 0.35); r.ev.push('hegmis'); }
  }
}

// ---------- van zeil naar zeil (Bazaar) ----------
// pads met vel 'zeil': lage trampolines vlak na elkaar. Een zeil hangt boven de straat, dus het vangt je ook op als je er nog in de lucht aankomt; zo raak je de grond niet.
export const ZEIL = { op: 8.2, v: 1.1, vang: 4.4, rij: 5 };
export const zeilVang = (r, W, s0) => { if (r.vh < 1 && r.h < ZEIL.vang) for (const p of W.zeilen) if (s0 < p.s && r.s >= p.s && Math.abs(r.d - p.d) < p.hw + 0.3) return p; return null; };
export function zeilSprong(r, y, sl, p) {
  r.zeilN = r.air && r.zeilS ? r.zeilN + 1 : 1; r.zeilS = true; r.air = true; r.zweef = true; r.sliding = false; r.v += ZEIL.v; r.vh = ZEIL.op; r.h = Math.max(r.h, 0.05); r.wy = y + r.h; r.wvy = r.vh - sl * r.v; r.airT = 0; r.trick = false; r.spin = 0; r.jumpS = null; r.velS = p.vel; p.klap = r.time;
  r.boost = Math.min(1, r.boost + 0.2); r.zeilT = (r.zeilT || 0) + 1; r.ev.push('zeil'); if (r.zeilN === ZEIL.rij) { r.boost = 1; r.boostK = 1.5; r.v += 3; r.ev.push('zeilrij'); }
}

// ---------- wat je kan raken (soorten10.js) ----------
export const RAAK10 = ['dans', 'nies'];   // hier wijkt de stuurautomaat niet voor uit
export function raakTien(r, o, W) {
  const q = o.dier, t = W.t || 0;
  if (q.raak === 'dans') {   // een walsend paar neemt je mee in de rondte, en gooit je er sneller uit
    if (r.dansT > r.time) return true; r.dansT = r.time + 1.5; q.klap = t; r.dierS = q.soort; r.ice = Math.max(r.ice, 0.7); r.v += 2.5; r.boost = 1; r.boostK = Math.max(r.boostK, 1.1); r.dansN = (r.dansN || 0) + 1; r.ev.push('dans'); return true;
  }
  if (q.raak === 'nies') {   // peper in je neus: HATSJOE, en je schiet vooruit
    if (r.niesT > r.time) return true; r.niesT = r.time + 2; q.klap = t; r.dierS = q.soort; r.v += 6; r.boost = 1; r.boostK = Math.max(r.boostK, 1.25); r.bk = 4; r.vd += kant(Math.sin(r.s * 1.7)) * 3; r.niesN = (r.niesN || 0) + 1; r.ev.push('nies'); return true;
  }
  return false;
}

// ---------- wals ----------
// draait in een kring van `wijd` meter rond zijn plek, en ondertussen om elkaar (q.w = hoe ver gedraaid)
export function walsPlek(o, q, t) { const w = (q.kant || 1) * t * 6.2832 / q.period + (q.phase || 0) * 6.2832; o.d = (q.d || 0) + Math.sin(w) * q.wijd; o.s = q.s0 + Math.cos(w) * q.wijd; q.w = w; }
