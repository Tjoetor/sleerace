// De gouden versies (stap 6, 23 dec): versla de baas van een berg, en al haar pistes krijgen een gouden tweeling. Dezelfde piste in spiegelbeeld, in goudgeel licht,
// tegen de snelste sleeën, en met zestig munten op de baan. Een gouden piste is een virtuele piste ('goud' + piste, virtueel.js): ze heeft dus vanzelf haar eigen tijd,
// sterren, spook, ranking en link om een vriend uit te dagen. Bewaard: sleerace.gereden en sleerace.doelen onder het gouden id.
export const isGoud = (id) => typeof id === 'string' && /^goud[a-z]{2,8}$/.test(id);
export const goudId = (piste) => 'goud' + piste, gewoon = (id) => (isGoud(id) ? id.slice(4) : id);
export const MUNTEN = 60, MUNT_DOEL = 30;   // zoveel liggen er, en zoveel heb je er nodig voor de tweede ster
export const VOL = 60, BERGPRIJS = 500;   // extra munten als je ze allemaal pakt, en als je alle zes de gouden pistes van een berg uitreed

// Waar de munten liggen: voor iedereen en elke keer dezelfde plek. Slierten die naar een boostplaat wijzen, boogjes in de lucht na een schans, een rij in de binnenweg,
// en de rest als slangen over de baan. s = meter, d = opzij, h = hoogte boven de baan.
export function legMunten(W) {
  const P = W.main, F = {}, uit = [], van = W.sStart + 60, tot = W.sFinish - 40, sliert = [];
  const vast = (W.obstacles || []).filter((o) => !o.mover), gat = [...(W.gaps || []), ...(W.lifts || []), ...(W.chutes || []), ...(W.zeeen || [])];
  const vrij = (path, s, d) => !vast.some((o) => (o.path || 0) === path && Math.abs(o.s - s) < 5 + (o.r || 1) && Math.abs(o.d - d) < (o.r || 1) + 1.9) && !gat.some((z) => (z.path || 0) === path && s > (z.s0 ?? z.s) - 7 && s < (z.s1 ?? z.s) + 7);
  // een sliert erbij, als ze nergens op ligt en ver genoeg van de vorige
  const erbij = (path, l, min = 34) => {
    if (uit.length + l.length > MUNTEN || !l.every((q) => vrij(path, q[0], q[1])) || sliert.some(([p, a, b]) => p === path && l[0][0] < b + min && l[l.length - 1][0] > a - min)) return false;
    sliert.push([path, l[0][0], l[l.length - 1][0]]); for (const [s, d, h = 0] of l) uit.push({ path, s: Math.round(s * 10) / 10, d: Math.round(d * 100) / 100, h }); return true;
  };
  const rand = (path, s, d) => { W.paths[path].at(s, F); return Math.max(F.wl + 1.5, Math.min(F.wr - 1.5, d)); };
  // de binnenweg: acht op een rij, dieper dan de ingang
  if (W.paths[1]) { const L = W.paths[1].len; for (const f of [0.3, 0.42, 0.2, 0.55]) if (erbij(1, Array.from({ length: 8 }, (_, i) => { const s = L * f + i * 4.2; W.paths[1].at(s, F); return [s, (F.wl + F.wr) / 2]; }))) break; }
  // na een schans: vier in een boog door de lucht
  let n = 0; for (const j of (W.jumps || []).filter((q) => !(q.path || 0) && q.s > van && q.s < tot - 80)) { if (n >= 3) break; const s0 = j.s + (j.len || 0) / 2; if (erbij(0, [[6, 1.5], [11, 2.3], [16, 2.5], [21, 2]].map(([x, h]) => [s0 + x, rand(0, s0 + x, j.d || 0), h]))) n++; }
  // naar een boostplaat toe: vijf in een rechte lijn
  n = 0; for (const p of (W.pads || []).filter((q) => q.path === 0 && !q.soort && q.s > van + 30 && q.s < tot)) { if (n >= 5) break; if (erbij(0, [0, 1, 2, 3, 4].map((i) => [p.s - 27 + i * 4.6, rand(0, p.s - 27 + i * 4.6, p.d)]), 60)) n++; }
  // de rest: slangen van zes, mooi verdeeld over wat er nog leeg is
  for (const min of [90, 60, 34, 16]) for (let s = van, k = 0; s < tot - 30 && uit.length <= MUNTEN - 4; s += 13, k++) {
    P.at(s, F); if (F.wr - F.wl < 7) continue; const m = (F.wl + F.wr) / 2, a = Math.min(3.4, (F.wr - F.wl) / 2 - 2), l = Math.min(6, MUNTEN - uit.length), kant = k % 2 ? 1 : -1;
    erbij(0, Array.from({ length: l }, (_, i) => [s + i * 4.6, rand(0, s + i * 4.6, m + kant * a * Math.sin(0.4 + i * 0.62))]), min);
  }
  return uit.sort((x, y) => x.path - y.path || x.s - y.s).slice(0, MUNTEN).map((q, i) => ({ ...q, nr: i, weg: 0 }));
}
// opnieuw aan de start: alles ligt er weer
export const verseMunten = (W) => { for (const m of W.munten || []) m.weg = 0; };
// oprapen: enkel wie aan dit toestel rijdt. Geeft terug hoeveel het er in deze stap zijn
export function raapMunten(W, p, dt, t) {
  if (!W.munten || p.mode !== 'race' || p.rail) return 0; let n = 0;
  for (const m of W.munten) if (!m.weg && m.path === p.path && Math.abs(m.s - p.s) < 1.7 + p.v * dt && Math.abs(m.d - p.d) < 1.85 && Math.abs(m.h - (p.h || 0)) < 2.7) { m.weg = t || 0.001; n++; }
  return n;
}
