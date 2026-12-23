// Een meer waar je over bulten rijdt (zee: 'meer', Loch Ness): de baan golft, maar het water niet. De waterspiegel raakt net onder elk dal tussen twee bulten,
// en blijft vlak onder de nek en de kop: die steken er hoog bovenuit. view3d.js legt de bodem eronder, stunts3d.js het water, rug3d.js het schuim.
const ONDER = 1.3, al = new WeakMap();

// stukken zee die op elkaar volgen, als één stuk
export const zeeen = (W) => { const uit = []; for (const z of W.zeeen || []) { const v = uit[uit.length - 1]; if (v && v.soort === z.soort && (v.laag || 0) === (z.laag || 0) && Math.abs(v.s1 - z.s0) < 0.5) v.s1 = z.s1; else uit.push({ ...z }); } return uit; };

function maak(W) {
  const P = W.main, F = {}, y = (s) => { P.at(s, F); return F.y; }, sl = (s) => { P.at(s, F); return F.sl; };
  return zeeen(W).filter((z) => z.soort === 'meer').map(({ s0, s1 }) => {
    const pt = [[s0, y(s0) - 1.7]]; let laatst = pt[0];
    for (const z of W.rug || []) {   // een dal: vlak ervoor ging het naar beneden, vlak erna omhoog
      if (z.s0 < s0 + 1 || z.s0 > s1 - 1 || !(sl(z.s0 - 11) > 0.12 && sl(z.s0 + 11) < 0.06)) continue;
      let b = z.s0, l = 1e9; const k = (sl(z.s0 - 11) + sl(z.s0 + 11)) / 2; for (let s = z.s0 - 12; s <= z.s0 + 12; s += 1) { const h = y(s) + k * (s - z.s0); if (h < l) { l = h; b = s; } } pt.push(laatst = [b, y(b) - ONDER]);
    }
    pt.push([s1, laatst[1] - 0.04 * (s1 - laatst[0])]); return { s0, s1, pt };
  });
}
// de waterspiegel op afstand s: { y, sl }, of null als daar geen meer is
export function peil(W, s) {
  let l = al.get(W); if (!l) al.set(W, l = maak(W)); const m = l.find((q) => s >= q.s0 - 3 && s <= q.s1 + 3); if (!m) return null;
  let i = 1; while (i < m.pt.length - 1 && m.pt[i][0] < s) i++; const [a, ya] = m.pt[i - 1], [b, yb] = m.pt[i], k = (yb - ya) / (b - a); return { y: ya + k * (s - a), sl: -k };
}
