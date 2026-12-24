// De gouden versies (stap 6, 23 dec): versla de baas van een berg, en al haar pistes krijgen een gouden tweeling. Dezelfde piste in spiegelbeeld, in goudgeel licht,
// tegen snellere sleeën, en met honderd munten op de baan. Een gouden piste is een virtuele piste ('goud' + piste, virtueel.js): ze heeft dus vanzelf haar eigen tijd,
// sterren, spook, ranking en link om een vriend uit te dagen. Bewaard: sleerace.gereden en sleerace.doelen onder het gouden id.
import { T } from './tune.js';
import { vluchtLijn, hoogOp } from './vlucht.js';
export const isGoud = (id) => typeof id === 'string' && /^goud[a-z]{2,8}$/.test(id);
export const goudId = (piste) => 'goud' + piste, gewoon = (id) => (isGoud(id) ? id.slice(4) : id);
export const MUNTEN = 100, MUNT_DOEL = 60;   // zoveel liggen er, en zoveel heb je er nodig voor de tweede ster
export const VOL = 100, BERGPRIJS = 500;   // extra munten als je ze allemaal pakt, en als je alle gouden pistes van een berg uitreed

// Waar de munten liggen: voor iedereen en elke keer dezelfde plek. Tien op een rij in de binnenweg (naast de binnenweg ligt niets, dus wie ze allemaal wil, moet erin),
// boogjes in de lucht na een schans, rechte lijnen die naar een boostplaat wijzen, en de rest gelijk verdeeld over de baan: in een bocht op de snelste lijn,
// op een recht stuk als een slang. s = meter, d = opzij, h = hoogte boven de baan.
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
// is er op deze plek niets dat in de weg staat? (geen boom, geen gat, geen ravijn; en naast de binnenweg ligt nooit iets)
export function vrijePlek(W, lus = false) {   // lus: ook naast de binnenweg mag er iets liggen (sliert.js)
  const vast = (W.obstacles || []).filter((o) => !o.mover), gat = [...(W.gaps || []), ...(W.lifts || []), ...(W.zeeen || []), ...(W.schijn || []), ...(W.paths[1] && !lus ? [{ s0: W.sA + 4, s1: W.sB - 4 }] : [])];
  return (path, s, d) => !vast.some((o) => (o.path || 0) === path && Math.abs(o.s - s) < 5 + (o.r || 1) && Math.abs(o.d - d) < (o.r || 1) + 1.8) && !gat.some((z) => (z.path || 0) === path && s > (z.s0 ?? z.s) - 7 && s < (z.s1 ?? z.s) + 7)
    && !(W.hopen || []).some((z) => (z.path || 0) === path && s > z.s0 - 3 && s < z.s1 + 3 && Math.abs(d - z.d) < z.hw + 1.4);
}
// n = hoeveel; kort = in de binnenweg; boog = per sprong; pads en pad = bij hoeveel boostplaten, en hoeveel daar; rij = hoogstens zoveel op een rij; opzij = zo ver naast de snelste lijn, om en om links en rechts (een expeditie legt er minder, expspel.js)
export function legMunten(W, { n: AANTAL = MUNTEN, kort = 10, boog = 5, pads = 5, pad = 5, rij = 6, opzij = 0 } = {}) {
  const P = W.main, F = {}, uit = [], van = W.sStart + 70, tot = W.sFinish - 50, sliert = [], STAP = 5, vrij = vrijePlek(W);
  const over = () => AANTAL - uit.length, breed = (path, s, d) => { W.paths[path].at(s, F); return klem(d, F.wl + 1.4, F.wr - 1.4); };
  const ruimte = (path, a, b) => sliert.reduce((m, [p, x, y]) => (p === path ? Math.min(m, Math.max(x - b, a - y)) : m), 1e9);   // hoe ver de dichtste sliert ligt
  const erbij = (path, l, min) => {   // een sliert erbij, als ze nergens op ligt en ver genoeg van de vorige
    if (l.length > over() || ruimte(path, l[0][0], l[l.length - 1][0]) < min || !l.every((q) => vrij(path, q[0], q[1]))) return false;
    sliert.push([path, l[0][0], l[l.length - 1][0]]); for (const [s, d, h = 0] of l) uit.push({ path, s: Math.round(s * 10) / 10, d: Math.round(d * 100) / 100, h }); return true;
  };
  if (W.paths[1] && kort) { const L = W.paths[1].len; for (const f of [0.3, 0.4, 0.2, 0.5, 0.1]) if (erbij(1, Array.from({ length: kort }, (_, i) => { const s = L * f + i * 4.4; W.paths[1].at(s, F); return [s, (F.wl + F.wr) / 2]; }), 0)) break; }
  const uiteen = (tot - van) / Math.min(13, AANTAL / rij * 0.78);
  let n = 0; for (const j of W.jumps || []) { if (n >= 3 || !boog || (j.path || 0) || j.s < van || j.s > tot - 90) continue; const s0 = j.s + (j.len || 0) / 2; if (erbij(0, [[8, 1.6], [14, 2.4], [20, 2.7], [26, 2.5], [32, 1.9]].slice(0, boog).map(([x, h]) => [s0 + x, breed(0, s0 + x, j.d || 0), h]), uiteen)) n++; }
  n = 0; for (const q of W.pads || []) { if (n >= pads || q.path || q.soort || q.s < van + 30 || q.s > tot) continue; if (erbij(0, Array.from({ length: pad }, (_, i) => [q.s - 9 + (i - pad + 1) * STAP, breed(0, q.s - 9 + (i - pad + 1) * STAP, q.d)]), uiteen)) n++; }
  // de rest: telkens in het langste stuk dat nog leeg is
  const plek = []; for (let s = van; s < tot - 34; s += 6) plek.push(s);
  for (let kant = 1, veilig = 60; over() > 0 && veilig > 0; veilig--, kant = -kant) {
    const l = over() <= rij ? over() : rij === 6 ? (over() < 7 ? over() : Math.min(6, over() - 4)) : rij, leg = (s, st) => Array.from({ length: l }, (_, i) => {   // hoogstens 0,8 m opzij per munt: zo snel kan je sturen
      const x = s + i * st; let k = 0; for (const e of [-10, 0, 10]) { P.at(klem(x + e, 0, P.len - 1), F); k += F.k / 3; } P.at(x, F); const half = Math.max(0, (F.wr - F.wl) / 2 - 2.1), m = (F.wl + F.wr) / 2, b = klem(k / 0.012, -1, 1);
      return [x, breed(0, x, opzij ? m + kant * opzij * half + b * 0.3 * half : m + b * 0.5 * half + (1 - Math.abs(b)) * kant * Math.min(1.5, half) * Math.cos(Math.PI * i / Math.max(1, l - 1)))];
    });
    const rang = plek.map((s) => [Math.min(ruimte(0, s, s + l * STAP), (s - van) * 1.6 + 40, (tot - s - l * STAP) * 1.6 + 40), s]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    if (!rang.some(([r, s]) => r > 6 && erbij(0, leg(s, STAP), 6)) && !rang.some(([r, s]) => erbij(0, leg(s, 3.6), 2))) break;
  }
  return uit.sort((x, y) => x.path - y.path || x.s - y.s).map((q, i) => ({ ...q, h0: q.h, naar: q.h, nr: i, weg: 0 }));
}
// opnieuw aan de start: alles ligt er weer
export const verseMunten = (W) => { for (const m of W.munten || []) { m.weg = 0; m.h = m.h0; } W.muntSt = {}; };
// Vlieg je over de munten heen, dan springen ze mee op: ze vormen een boog, precies op de lijn die je slee door de lucht volgt (dezelfde worp als in sim.js).
// Zo valt er in elke sprong iets te pakken, hoe hoog of hoe ver je ook vliegt. Land je ergens anders, dan zakken ze weer op de baan.
const VER = 260;
// L = de dingen (elk met s, path, h, h0, naar, weg), st = wat we onthouden tussen twee stappen
export function vluchtMee(L, st, W, p, dt) {
  st.t = (st.t || 0) - dt; const nu = st.t <= 0; if (nu) st.t = 0.1;
  if (nu) {
    const zweeft = p.air && ((p.vuur > 0 && p.vk === 3) || Math.abs(p.h - st.h) < 0.02), lijn = p.air && !zweeft ? vluchtLijn(W, p, T, VER) : null, land = lijn ? lijn[lijn.length - 1][0] - 4 : p.s;
    for (const m of L) if (!m.weg) m.naar = !p.air || m.path !== p.path || m.s < p.s ? m.h0 : zweeft ? (m.s < p.s + 60 ? Math.max(m.h0, p.h) : m.h0) : m.s < land ? Math.max(0, hoogOp(lijn, m.s)) : m.h0;
    st.h = p.h;
  }
  const k = 1 - Math.exp(-(p.air ? 11 : 4) * dt); for (const m of L) if (!m.weg && m.h !== m.naar) m.h = Math.abs(m.naar - m.h) < 0.02 ? m.naar : m.h + (m.naar - m.h) * k;
}
// oprapen: enkel wie aan dit toestel rijdt. Geeft terug hoeveel het er in deze stap zijn
export function raapMunten(W, p, dt, t) {
  if (!W.munten || p.mode !== 'race' || p.rail) return 0; let n = 0; vluchtMee(W.munten, W.muntSt ||= {}, W, p, dt);
  for (const m of W.munten) if (!m.weg && m.path === p.path && Math.abs(m.s - p.s) < 1.7 + p.v * dt && Math.abs(m.d - p.d) < 2 && Math.abs(m.h - (p.h || 0)) < 2.9) { m.weg = t || 0.001; n++; }
  return n;
}
