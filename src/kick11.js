// De regels van ronde 3, tweede helft, van stap 8 (24 dec), zonder Three.js. Het beeld staat in kick11beeld.js.
//   Circus     hoepel:    [[plek, zijwaarts, straal, hoogte]]          een brandende hoepel: erdoor = HOEPLA en boost, drie na elkaar = APPLAUS. Ernaast kost niets.
//              Zonder hoogte hangt hij in de boog van de sprong ervoor, en hij schuift mee met hoe hoog jij echt vliegt
//   Neonstad   lichtbaan: [[van, tot, [rijstroken], periode, fase]]    rijstroken van licht: telkens is er één groen, en die trekt je mee. Vlak voor hij verspringt, knippert de volgende
//   Onweer     een soort met raak 'laad' en gedrag 'inslag'            de bliksem slaat vlak voor je in en laat een knetterende lading achter. Drie ladingen = de bliksemboost
//   Circus     raak 'splat'                                            een taart in je gezicht: even slagroom op je scherm (baashud.js, spat)
//   Uitbarsting  hoop met soort 'lava'                                 de vloer is lava: AU, HEET
import { SUPER, T as TUNE } from './tune.js';
import { vluchtLijn, hoogOp } from './vlucht.js';
import { opStuk } from './stunts.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- brandende hoepels ----------
export const HOEPEL = { boost: 0.34, rij: 3, straal: 2.6, midden: 1.1 };   // midden: zo hoog boven je slee zit het midden van jou en je slee
// wie een hoepel zonder hoogte in de boog hangt: een kunstmatige slee vertrekt op de schans of de trampoline ervoor, aan een gewone snelheid
export function hangHoepels(W) {
  const F = {}, van = [...W.pads.filter((p) => p.soort === 'veer' && !p.path).map((p) => ({ s: p.s, vh: TUNE.veerUp, h: 0.05, zweef: true })), ...W.jumps.filter((j) => !j.path).map((j) => ({ s: j.s + j.len / 2, vh: j.up || 7.4, h: j.h, zweef: false }))].sort((a, b) => a.s - b.s);
  for (const q of W.hoepels) {
    if (!q.zoek) { q.h0 = q.h; continue; }
    const p = van.filter((z) => z.s < q.s && z.s > q.s - 90).pop(); if (!p) { q.zoek = false; q.h = q.h0 = q.r + 0.15; continue; }
    W.main.at(p.s, F); const v = 33, r = { path: 0, s: p.s, d: q.d, v, h: p.h, vh: p.vh, wy: F.y + p.h, wvy: p.vh - F.sl * v, air: true, zweef: p.zweef, vuur: 0 };
    q.h = q.h0 = Math.max(q.r + 0.15, hoogOp(vluchtLijn(W, r, TUNE), q.s) + HOEPEL.midden);
  }
}
// vlieg je, dan schuiven de hoepels voor je op naar de lijn die je echt volgt: ze hangen nooit net te hoog of te laag
export function hoepelVlucht(W, p, dt) {
  W.hoepT = (W.hoepT || 0) - dt; const nu = W.hoepT <= 0; if (nu) { W.hoepT = 0.1; const lijn = p.air && p.path === 0 ? vluchtLijn(W, p, TUNE, 120) : null, land = lijn ? lijn[lijn.length - 1][0] - 3 : 0;
    for (const q of W.hoepels) { if (q.t != null && p.s < q.s - 45) q.t = null; q.naar = q.zoek && lijn && q.s > p.s && q.s < land ? Math.max(q.r + 0.15, hoogOp(lijn, q.s) + HOEPEL.midden) : q.s > p.s ? q.h0 : q.h; } }
  for (const q of W.hoepels) if (q.naar != null) q.h += (q.naar - q.h) * (1 - Math.exp(-9 * dt));
}
export function hoepelStap(r, W, s0) {
  if (!r.isPlayer) return;
  for (const q of W.hoepels) {
    if (!(s0 < q.s && r.s >= q.s)) continue;
    if (Math.abs(r.d - q.d) > q.r - 0.2 || Math.abs(r.h + HOEPEL.midden - q.h) > q.r + (q.zoek && r.air ? 0.8 : 0)) { r.hoepRij = 0; continue; }
    q.t = W.t || 0; r.hoepPak = q; r.hoepN = (r.hoepN || 0) + 1; r.hoepRij = (r.hoepRij || 0) + 1; r.boost = Math.min(1, r.boost + HOEPEL.boost); r.boostK = Math.max(r.boostK, 1.1); r.bk = 4;
    if (r.hoepRij % HOEPEL.rij === 0) { r.boost = 1; r.boostK = 1.5; r.v += 3; r.applN = (r.applN || 0) + 1; r.ev.push('applaus'); } else r.ev.push('hoepel');
  }
}

// ---------- rijstroken van licht ----------
export const LICHT = { v: 32, per: 3.0, knipper: 0.75, hw: 2.45 };
// welke strook is groen op tijd t, welke komt er straks, en hoe lang nog. Hij springt altijd naar een buur, dus je kan hem halen
export function lichtNu(z, t) {
  const c = t / z.per + z.fase, k = Math.floor(c), n = z.banen.length, m = Math.max(1, 2 * (n - 1)), op = (i) => { const x = ((i % m) + m) % m; return x < n ? x : m - x; };
  return { nu: op(k), straks: op(k + 1), over: (1 - (c - k)) * z.per, nr: k };
}
export function lichtOp(W, r) { const z = opStuk(W.lichtbanen, r.s); if (!z) return null; const l = lichtNu(z, W.t || 0); return Math.abs(r.d - z.banen[l.nu]) < z.hw ? { z, l } : null; }
// geeft hoeveel km/u je erbij krijgt
export function lichtStap(r, W) {
  const q = lichtOp(W, r); if (!q) { r.lichtZ = null; return 0; }
  const nr = q.z.s0 + ':' + q.l.nr; if (r.lichtZ !== nr) { r.lichtZ = nr; if (r.isPlayer) { r.groenN = (r.groenN || 0) + 1; r.boost = Math.min(1, r.boost + 0.18); r.ev.push('groen'); } }
  return LICHT.v;
}

// ---------- wat je kan raken (soorten11.js) ----------
export const RAAK11 = ['laad'];   // hier wijkt de stuurautomaat niet voor uit
export const LADINGEN = 3;
export function raakElf(r, o, W) {
  const q = o.dier, t = W.t || 0;
  if (q.raak === 'laad') {   // een geladen plek: BZZT, en de derde keer schiet de bliksem door je slee
    o.weg = t + 6; o.wegT = t; o.wegV = 0; o.wegD = 0; q.klap = t; r.dierS = q.soort; r.laadN = (r.laadN || 0) + 1; r.boost = Math.min(1, r.boost + 0.45); r.boostK = Math.max(r.boostK, 1.1); r.bk = 4; r.v += 1.5;
    if (r.laadN % LADINGEN === 0) { r.vk = 2; r.vuur = SUPER[2].t; r.flits = 0.05; r.sliding = false; r.lading = 0; r.slipN = 0; r.volN = (r.volN || 0) + 1; r.ev.push('opgeladen'); } else r.ev.push('laad');
    return true;
  }
  if (q.raak === 'splat') {
    if (r.splatT > r.time || q.op > 2.4 + r.h || q.u2 > 1.12) return true; r.splatT = r.time + 1.5; q.klap = t; r.dierS = q.soort; r.splatN = (r.splatN || 0) + 1; r.v *= 0.92; r.wob = Math.max(r.wob, 0.25); r.ev.push('splat'); return true;
  }
  return false;
}

// ---------- de vulkaan (Uitbarsting) ----------
// 0 = rust, 1 = vol aan het uitbarsten. sB = waar je bent als het gebeurt (segmentveld boem)
export const uitbarsting = (W, s) => (W.boem == null ? 0 : clamp((s - W.boem) / 46, 0, 1));
export function boemStap(r, W, s0) { if (r.isPlayer && s0 < W.boem && r.s >= W.boem) { r.boost = Math.min(1, r.boost + 0.5); r.ev.push('boem'); } }
