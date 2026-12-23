// Het spoor naast de piste (Westerntrein, 23 dec): waar het ligt en hoe hoog, zodat het decor (wereld-ronde2.js) en de trein die je achterna zit (jagers3d.js) hetzelfde spoor volgen.
// Het ligt rechts van de piste, zolang de trein achter je aan zit (W.avalanches), en verdwijnt in een tunnel als de piste dat ook doet.
export const UIT = 3.9, BREED = 1.15;   // meter van de rand van de piste tot het midden van het spoor; de halve spoorbreedte
const HOOG = new WeakMap(), STAP = 4;
export const spoorVan = (W) => { const a = (W.avalanches || []).find((q) => q.path === 0); return a ? [a.s0 - 34, a.s1 + 44] : null; };
export const inTunnel = (W, s, los = 3) => (W.tunnels || []).some((z) => z.path === 0 && s > z.s0 - los && s < z.s1 + los);
// grond(x, z) → { h }: het spoor ligt overal net boven de grond, zonder schokken
export function legSpoor(W, F, bankY, grond) {
  const z = spoorVan(W); if (!z) return null; const P = W.main, n = Math.ceil((z[1] - z[0]) / STAP) + 1, a = new Float32Array(n);
  for (let i = 0; i < n; i++) { P.at(z[0] + i * STAP, F); const y0 = F.y + bankY(F, F.wr); let h = 1.5; for (const u of [-2.4, 0, 2.4]) { const d = F.wr + UIT + u; h = Math.max(h, grond(F.x + Math.cos(F.th) * d, F.z + Math.sin(F.th) * d).h - y0 + 0.35); } a[i] = Math.min(2.6, h); }
  const top = a.map((_, i) => Math.max(...a.slice(Math.max(0, i - 2), i + 3))), b = top.map((_, i) => { const q = top.slice(Math.max(0, i - 3), i + 4); return q.reduce((x, y) => x + y, 0) / q.length; }); HOOG.set(W, { s0: z[0], s1: z[1], b }); return z;
}
// zet F op s en geef het midden van het spoor daar in de wereld: [x, y, z] (y = onderkant van de rails)
export function spoorOp(W, F, bankY, s, d = 0, h = 0, uit = [0, 0, 0]) {
  const q = HOOG.get(W); W.main.at(Math.max(1, Math.min(W.main.len - 2, s)), F); let y = 1.6; if (q) { const u = Math.max(0, Math.min(q.b.length - 1.001, (s - q.s0) / STAP)), i = Math.floor(u); y = q.b[i] + (q.b[i + 1] - q.b[i]) * (u - i); }
  const e = F.wr + UIT + d; uit[0] = F.x + Math.cos(F.th) * e; uit[1] = F.y + bankY(F, F.wr) + y + h; uit[2] = F.z + Math.sin(F.th) * e; return uit;
}
