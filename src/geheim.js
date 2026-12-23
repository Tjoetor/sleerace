// De geheime weg (22 dec, Andy: "Denk aan binnenwegen"): op elke piste staat ergens aan de rand een muur van ijs met een barst en een gouden bliksem erop. Alleen met
// een boost breek je erdoor (zonder boost is het een crash). Erachter begint een rail hoog over de rand, met een volle boost aan het eind.
// De plek wordt berekend: kort na een boostplaat, op een gewoon stuk piste met genoeg ruimte. Zo heeft ook een nieuwe piste er meteen een,
// en ze ligt op elk toestel op dezelfde plek. Wie ze vindt, onthoudt het spel (sleerace.geheim).
const AANLOOP = 15;
export function geheimeWeg(P, { pads, gaps, jumps, zones, vallen, chutes, caves, rails, dieren, dorp, lifts, airs, sA, sB, van, tot, hw }) {
  let nat = false; const F = {}, vrij = (a, b, goot) => ![...gaps, ...zones.filter((z) => !['mais', 'lawine', 'torii', 'ijs'].includes(z.kind) && !(nat && z.kind === 'water')), ...(goot ? [] : chutes), ...caves, ...rails, ...dorp, ...lifts, ...airs, { s0: sA - 110, s1: sB + 60 }].some((z) => z.s0 < b && z.s1 > a) && !jumps.some((j) => j.s > a - 10 && j.s < b);
  let best = null, LANG = 128;
  const zoek = (s, d, straf, goot) => {
    const eind = s + AANLOOP + LANG; if (s < van || eind > tot || !vrij(s - 14, eind + 25, goot)) return;
    if (vallen.some((z) => z.s0 < s + 20 && z.s1 > s - 10)) return;
    if (dieren.some((o) => o.dier.soort === 'brachio' && o.s > s - 20 && o.s < eind + 14)) return;   // een langnek staat er met zijn nek in de weg
    P.at(s, F); if (hw(s) < 4.8) return; const k0 = F.k; let krom = 0, open = false; for (let q = s - 10; q < eind; q += 8) { P.at(q, F); krom = Math.max(krom, Math.abs(F.k)); if (F.eL === 1 || F.eR === 1) open = true; } if (open) return;
    for (const kant of [-1, 1]) {
      if (d != null && Math.sign(d || 1) !== kant && Math.abs(d) > 1) continue;   // aan de kant van de plaat: wie ze pakt, rijdt er al naartoe
      if (dieren.some((o) => Math.abs((o.dier.s0 ?? o.s) - s) < 16 || (o.dier.gedrag === 'rol' && o.dier.s0 < s + 10 && o.dier.s0 + o.dier.len > s - 10))) continue;
      const punt = straf + Math.abs(k0) * 900 + krom * 160 + Math.abs(s - (van + tot) * 0.6) / 260 + (kant * k0 > 0 ? 3 : 0); if (!best || punt < best.punt) best = { punt, s, kant, LANG };
    }
  };
  for (const p of pads) if (!p.soort) for (const na of [26, 34, 42]) zoek(p.s + na, p.d, 0);
  // geen plek kort na een plaat: dan ergens anders, desnoods met een kortere rail of vanuit een kuip
  if (!best) for (let s = van; s < tot; s += 12) zoek(s, null, 20);
  if (!best) { LANG = 90; for (let s = van; s < tot; s += 12) zoek(s, null, 30, true); }
  if (!best) { nat = true; for (let s = van; s < tot; s += 12) zoek(s, null, 40, true); }   // een rivier van begin tot eind (Piranharivier): dan staat hij in het water
  if (!best) return null;
  const { s, kant: k } = best; LANG = best.LANG; P.at(s, F); const B = hw(s) - 1.35;
  return { muur: { path: 0, s, d: k * B, r: 1.05, dier: { r: 1.05, l: 0.45, h: 2.3, raak: 'breek', gedrag: 'staat', soort: 'muur', i: 0, n: 1, s0: s, hw: B, geheim: true } },
    rail: { s0: s + AANLOOP, s1: s + AANLOOP + LANG, geheim: true, pts: [[k * B, 0, 0], [k * (B + 2), 5, 0], [k * (B + 4), 9.5, 0], [k * (B + 3), 11, k], [k * B, 9, k], [k * (B - 2.5), 6.5, k], [0, 2.6, k]] } };
}
const KEY = 'sleerace.geheim';
const lees = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
export const geheimGevonden = (piste) => !!lees()[piste];
export const geheimAantal = () => Object.keys(lees()).length;
export function geheimVind(piste) { const o = lees(); if (o[piste]) return false; o[piste] = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* geen opslag */ } return true; }   // true = voor het eerst
