// Een meer waar je over bulten rijdt (zee: 'meer', Loch Ness): de baan golft, maar het water niet. De waterspiegel raakt net onder elk dal tussen twee bulten,
// en blijft vlak onder de nek en de kop: die steken er hoog bovenuit. view3d.js legt de bodem eronder, stunts3d.js het water, rugdier3d.js het schuim.
const ONDER = 1.25, al = new WeakMap();

// stukken zee die op elkaar volgen, als één stuk
export const zeeen = (W) => { const uit = []; for (const z of W.zeeen || []) { const v = uit[uit.length - 1]; if (v && v.soort === z.soort && (v.laag || 0) === (z.laag || 0) && Math.abs(v.s1 - z.s0) < 0.5) v.s1 = z.s1; else uit.push({ ...z }); } return uit; };

function maak(W) {
  const P = W.main, F = {}, y = (s) => { P.at(s, F); return F.y; };
  // het raakpunt van een lijn met helling k onder de baan, tussen a en b
  const raak = (a, b, k) => { let s1 = a, l = 1e9; for (let s = a; s <= b; s++) { const h = y(s) + k * s; if (h < l) { l = h; s1 = s; } } return [s1, y(s1) - ONDER]; };
  return zeeen(W).filter((z) => z.soort === 'meer').map(({ s0, s1 }) => {
    const bult = (W.rug || []).filter((z) => z.deel === 'bult' && z.s1 - z.s0 < 40 && z.s0 >= s0 && z.s0 < s1), nek = (W.rug || []).find((z) => z.deel === 'nek' && z.s0 >= s0 && z.s0 < s1), pt = [[s0, y(s0) - 1.7]];
    for (const z of [...bult.slice(1), ...(nek ? [nek] : [])]) pt.push(raak(z.s0 - 16, z.s0 + 12, (y(z.s0 - 78) - y(z.s0 - 2)) / 76));
    if (nek) pt.push(raak(nek.s0 + 4, nek.s1, 0.06)); const [sl, yl] = pt[pt.length - 1]; pt.push([s1 + 4, yl - 0.05 * (s1 + 4 - sl)]);
    const n = Math.ceil(s1 - s0) + 4, w = new Float32Array(n + 1); let i = 1; for (let k = 0; k <= n; k++) { const s = s0 + k; while (i < pt.length - 1 && pt[i][0] < s) i++; const [a, ya] = pt[i - 1], [b, yb] = pt[i]; w[k] = Math.min(ya + (yb - ya) * (s - a) / (b - a), y(s) - ONDER); }
    return { s0, s1, n, w };
  });
}
// de waterspiegel op afstand s: { y, sl }, of null als daar geen meer is
export function peil(W, s) {
  let l = al.get(W); if (!l) al.set(W, l = maak(W)); const m = l.find((q) => s >= q.s0 - 3 && s <= q.s1 + 3); if (!m) return null;
  const u = Math.max(0, Math.min(m.n - 0.001, s - m.s0)), i = Math.floor(u), k = m.w[i + 1] - m.w[i]; return { y: m.w[i] + k * (u - i), sl: -k };
}
