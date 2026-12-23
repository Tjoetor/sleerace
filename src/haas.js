// Wie voor je uit rent (expeditie, opdracht 'vang'): een rendier, een mummie, een aap. Hij blijft een eindje voor je, springt opzij als je dichtbij komt, wacht je
// plagend op als je achterblijft, en wordt moe als je hem lang op de hielen zit. Raak je hem aan, dan neemt hij een sprong van vijftig meter en begint het opnieuw.
// Het is een gewoon ding op de baan (gedrag 'haas' in dieren.js), maar het rekent op de speler van dit toestel in plaats van op de raceklok.
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), F = {}, frac = (x) => x - Math.floor(x), toeval = (x) => frac(Math.sin(x * 12.9898) * 43758.5453);
const TEMPO = [16.6, 23.8, 30.5];   // m/s op blauw, rood en zwart: net trager dan een slee zonder boost
export const HAAS = { VOOR: 46, SPRONG: 52, DUUR: 1.25, PLAAG: 62, BANG: 17 };
export const HAAS0 = { v: 0, vl: 0, op: 0, moe: 0, dd: 0, wis: 0, vang: 0, tam: false, haast: false, raakT: -9 };

export function haasRicht(o, pl, t) {
  const q = o.dier, P = q.baan, dt = klem(t - (q.tw ?? t), 0, 0.05); q.tw = t;
  if (pl.mode === 'grid' || pl.mode === 'wait') { Object.assign(q, HAAS0); o.s = q.s0; o.d = 0; return; }
  P.at(klem(o.s, 0, P.len - 1), F); const lo = F.wl + 1.3, hi = F.wr - 1.3, mid = (lo + hi) / 2, gap = o.s - pl.prog, bang = pl.path === 0 && gap < HAAS.BANG && gap > -4 && !q.tam; if (gap < 1) q.haast = true; else if (gap > 15 || q.vl > 0) q.haast = false;   // je bent hem voorbij: dan spurt hij weer voor je
  if (q.vl > 0) {   // de grote sprong
    q.vl = Math.max(0, q.vl - dt); const u = 1 - q.vl / HAAS.DUUR; q.v = Math.min(pl.v, 40) + HAAS.SPRONG / HAAS.DUUR; q.op = q.hoog * 4 * u * (1 - u);
  } else {
    const ref = TEMPO[F.col] * (q.snel || 1), doel = q.tam ? pl.v + klem(9 - gap, -9, 12) : pl.mode === 'crash' ? (gap > HAAS.PLAAG ? 2 : ref) : gap > HAAS.PLAAG ? pl.v * 0.7 : q.haast ? pl.v + 13 : klem(ref, pl.v - 7.5, pl.v - 1.7);
    q.v += (doel - q.v) * (1 - Math.exp(-4 * dt)); q.op = 0;
    for (const z of q.gaten) if (o.s > z[0] && o.s < z[1]) { const u = (o.s - z[0]) / (z[1] - z[0]); q.op = 4 * u * (1 - u) * Math.min(5, (z[1] - z[0]) * 0.12); }   // over een ravijn springt hij heen
  }
  q.moe = bang ? q.moe + dt : Math.max(0, q.moe - dt * 0.4); q.wis -= dt;
  if (q.tam) q.dd = klem(pl.d + (q.kant || 1) * 2.7, lo, hi);
  else if (q.wis <= 0) {
    if (bang) { const weg = o.d >= pl.d ? 1 : -1, k = (weg > 0 ? hi - o.d : o.d - lo) > 1.5 ? weg : -weg; q.dd = klem(o.d + k * (2.4 + 2.6 * toeval(o.s)), lo, hi); q.wis = 0.7 + 0.5 * toeval(o.s + 1); }
    else { q.dd = mid + Math.sin(o.s / 21) * (hi - lo) * 0.3; q.wis = 0.4; }
  }
  const vd = klem((q.dd - o.d) * 4, -1, 1) * (bang ? Math.max(2.2, 6 - q.moe * 1.2) : 4.5); o.d = klem(o.d + vd * dt, lo, hi); q.vd = vd;
  o.s = Math.min(P.len - 4, o.s + q.v * dt); if (o.s > q.tot) q.v = 0;
  // aangeraakt?
  if (!q.tam && !(q.vl > 0.35) && pl.path === 0 && pl.mode === 'race' && gap < 2.4 + pl.v * dt && gap > -2.4 && Math.abs(o.d - pl.d) < 1.8 && Math.abs((pl.h || 0) - q.op) < 3) { q.vang++; q.raakT = t; q.vl = HAAS.DUUR; q.moe = 0; }
}
