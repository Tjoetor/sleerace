// Slierten (24 dec): rijen vlokken op de baan. Andy, 22 dec: "je kan een tijdje gewoon loslaten want je gaat toch goed. Kan voor elke race iets sterker zijn."
// Gemeten (test/loslaat.mjs): op een gewone piste deden je duimen er 42% van de rit niet toe. Daarom ligt nu overal waar niets ligt een sliert, die je van de ene boostplaat,
// ring of rail naar de volgende leidt, telkens met een zwaai waar je voor moet sturen. Elke vlok duwt je een beetje; wie de hele sliert pakt, krijgt een boost, en elke
// volgende volle sliert op rij een sterkere: blauw, oranje, paars (dezelfde kleuren als de voetslip). Mis je er een, dan begint je reeks opnieuw.
// Ze liggen voor iedereen en elke keer op dezelfde plek. Elk toestel raapt enkel voor zijn eigen speler: niemand pikt ze af.
import { T } from './tune.js';
import { vrijePlek, vluchtMee } from './goud.js';
import { createRacer, resetRacer, stepRacer } from './sim.js';

export const SLIERT = { duw: 0.4, niv: [null, { boost: 0.4, v: 0.85 }, { boost: 0.55, v: 1.05 }, { boost: 0.7, v: 1.25 }], veld: 1.01, ai: [0.4, 0.45], rivaal: 0.8 };   // m/s per vlok, de boost per volle sliert op rij, hoeveel sneller het veld is waar slierten liggen, en hoeveel van de slierten de computersleeën vol rijden (van de traagste tot de snelste, en de rivaal)
const VAST = new Set(['staat', 'hef', 'luik', 'draai', 'hap', 'straal', 'sluis', 'schuif', 'omval', 'bres', 'lont', 'duik']);   // deze staan of hangen altijd op dezelfde plek
const BLIJ = new Set(['geen', 'blij', 'vang', 'pluk', 'gloei', 'goal', 'gong', 'helm', 'laad', 'flip', 'dans', 'visje', 'til', 'hoos', 'broed', 'sluis']);   // en hier rijd je net graag tegenaan
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (x) => x * x * (3 - 2 * x);
export const kanSliert = (W) => !W.arena && !W.free && !W.massa && !W.goud && !W.exp && !W.baas && !W.laatst;

// een kopie van de wereld om in te proberen: zo verandert er niets aan de echte
const kopie = (W) => { const V = { ...W, vak: null }; for (const k in W) if (Array.isArray(W[k]) && k !== 'paths') V[k] = W[k].map((x) => (x && typeof x === 'object' && !Array.isArray(x) ? { ...x, ...(x.dier ? { dier: { ...x.dier } } : {}) } : x)); return V; };

// Een proefrit zonder handen: de echte regels van sim.js, maar de slee zit vast op een lijn door alle platen en ringen. Zo weten we overal hoe snel je er ongeveer rijdt en waar je door de lucht
// vliegt. Afgerond, zodat elk toestel tot op de decimeter dezelfde slierten legt.
const VAK = 4;
function proef(W0, path, lijn) {
  const W = kopie(W0), P = W.paths[path], n = Math.ceil(P.len / VAK) + 1, v = new Array(n).fill(0), h = new Array(n).fill(0), r = createRacer(0, true), inp = { l: false, r: false, auto: true }, DT = 1 / 30;
  resetRacer(r, W, 0, path ? 1 : W.sStart); r.path = path; r.mode = 'race'; if (path) r.v = 32;
  for (let i = 0; i < 30 * 160 && r.path === path && r.s < P.len - 6 && (path || r.s < W.sFinish - 2); i++) {
    if (!r.rail) { r.d = r.air ? r.d + klem(lijn(r.s) - r.d, -0.07, 0.07) : lijn(r.s); r.vd = 0; } r.inv = 1; r.av = null; r.avDone = true; r.avI = 99; r.finished = false; stepRacer(r, inp, DT, W, T, {}); if (r.mode !== 'race') { r.mode = 'race'; r.lost = null; r.hitch = null; r.v = Math.max(r.v, 24); }
    const k = Math.floor(r.s / VAK); if (k < n && !v[k]) { v[k] = Math.round(r.v * 2) / 2; h[k] = Math.round((r.h || 0) * 2) / 2; }
  }
  for (let k = 1; k < n; k++) if (!v[k]) { v[k] = v[k - 1]; h[k] = h[k - 1]; } for (let k = n - 2; k >= 0; k--) if (!v[k]) v[k] = v[k + 1];
  return { v: (s) => v[klem(Math.floor(s / VAK), 0, n - 1)] || 30, h: (s) => h[klem(Math.floor(s / VAK), 0, n - 1)] };
}

// De beste lijn door een leeg stuk: van waar je vandaan komt naar waar je heen wil, zo ver mogelijk van de lijn die je zonder handen zou volgen, maar altijd te sturen.
// Zoekt stap voor stap (een stap = een vlok) over een raster van een kwart meter. Aan de grond stuurt een voet je 8,5 m per seconde opzij en duwt de bocht je naar buiten; hou je in een bocht
// vast, dan glijd je mee (voetslip) en snijd je trager naar binnen; in een val stuur je minder goed, in een gewone sprong amper.
const HOK = 0.25, NC = 61, NU = 19, MC = 30, MU = 9;
function lijnZoeker(W, P, path, rit, vrij, punt, rails) {
  const F = {}, val = (s) => path === 0 && W.vallen.some((z) => s > z.s0 && s < z.s1 + 25);
  // wat er op deze plek met je gebeurt: hoe hard de bocht duwt, hoeveel je kan sturen, en hoe snel je hoogstens naar binnen snijdt
  const hier = (s) => {
    s = klem(s, 0, P.len - 1); P.at(s, F); const v = rit.v(s), lucht = rit.h(s) > 0.6; let k = F.k; if (Math.abs(k) <= T.slideMinK) k = P.kAt(s + v * T.slideAhead);
    return { v, lucht, val: lucht && val(s), duw: lucht ? 0 : T.drift * v * v * F.k * (1 - Math.min(1, Math.abs(F.bk) / 0.3) * T.bankGrip), kant: !lucht && Math.abs(k) > T.slideMinK ? Math.sign(k) : 0, slip: F.col === 0 ? T.slideInBlue : T.slideIn, wacht: F.col === 0 ? T.slideDelayBlue : T.slideDelay, wl: F.wl, wr: F.wr, k: F.k };
  };
  // een speler: links, rechts of niets, met een blik van een derde van een seconde vooruit. `doel` = waar hij heen wil (of null: handen stil). Eén stap van een dertigste.
  const DT = 1 / 30, stap = (r, doel, tempo = 1) => {
    const H = hier(r.s), v = H.v * tempo, kan = T.steerSpeed * (H.lucht ? (H.val ? T.valSteer : T.airSteer) : 1), c = doel == null ? 0 : H.duw / T.steerSpeed + klem((doel - r.d) / 2.5 - r.vd * 0.15, -1, 1), st = c > 0.3 ? 1 : c < -0.3 ? -1 : 0;
    r.vast = st && st === H.kant ? r.vast + DT : 0; let wil = st * kan - H.duw; if (r.vast > H.wacht) wil = st * Math.min(st * wil, H.slip); r.vd += (wil - r.vd) * (1 - Math.exp(-T.steerResp * DT)); r.s += v * DT; r.d = klem(r.d + r.vd * DT, H.wl + 0.6, H.wr - 0.6); return r;
  };
  // wat er stilstaat: [s, d, halve breedte, halve lengte]. Zo weet hij of iemand die de vlokken volgt, ergens tegenaan rijdt
  const dingen = [...(W.obstacles || []).filter((o) => (o.path || 0) === path && !o.mover && (!o.dier || (VAST.has(o.dier.gedrag) && !BLIJ.has(o.dier.raak)))).map((o) => [o.s, o.d, (o.r || 1) + 0.5, (o.dier ? o.dier.l || 0.5 : 0.5) + 1]), ...(W.hopen || []).filter((z) => (z.path || 0) === path).map((z) => [(z.s0 + z.s1) / 2, z.d, z.hw, (z.s1 - z.s0) / 2])].sort((a, b) => a[0] - b[0]);
  const raakt = (s, d, over) => { for (const [x, y, w, l] of dingen) { if (x > s + 30) break; if (Math.abs(x - s) < l && Math.abs(y - d) < w + over) return true; } return false; };
  // rijdt een rij vlokken na. Geeft terug hoe ver hij er hoogstens naast zat
  const volg = (r, l, tempo) => {
    let i = 0, mis = 0; while (i < l.length) {
      const x = r.s + 1.5 + rit.v(r.s) * 0.32; let doel = r.d, k = i; if (l[i][0] < r.s + 12 + rit.v(r.s) * 0.75) { while (k < l.length - 1 && l[k][0] < x) k++; const q = l[k], o = l[k - 1]; doel = o && k > i && q[0] > x ? o[1] + (q[1] - o[1]) * (x - o[0]) / (q[0] - o[0]) : q[1]; }
      const s = r.s, d = r.d; stap(r, doel, tempo); if (raakt(r.s, r.d, 0.5)) return 9; while (i < l.length && l[i][0] <= r.s) { mis = Math.max(mis, Math.abs(l[i][1] - (d + (r.d - d) * klem((l[i][0] - s) / (r.s - s), 0, 1)))); i++; }
    } return mis;
  };
  // rijdt vrij verder tot s: van plaat naar plaat, over de rails die op zijn weg liggen, en anders over de binnenkant van de bocht
  const rij = (r, s) => { while (r.s < s) {
    const rail = rails.find((q) => q.s0 >= r.s && q.s0 < r.s + 1.6 && Math.abs(q.pts[0][0] - r.d) < 1.9); if (rail) { r.s = rail.s1; r.d = rail.pts[rail.pts.length - 1][0]; r.vd = 0; r.vast = 0; continue; }
    const q = punt.find((x) => x[0] > r.s); let doel; if (q && q[0] - r.s < 70) doel = q[1]; else { const H = hier(r.s + 14), half = (H.wr - H.wl) / 2; doel = (H.wl + H.wr) / 2 + klem(H.k / 0.012, -1, 1) * 0.55 * Math.max(0, half - 2.2); } stap(r, doel);
  } return r; };
  // na de laatste vlok rijd je nog even door: ook daar mag niets staan. Met de handen stil, of op weg naar de plaat die er eerst nog ligt
  const uitloop = (r, naar, eind) => { const a = { ...r }, b = { ...r }; let ok = true; while (ok && a.s < eind) { stap(a, null); if (raakt(a.s, a.d, 0.35)) ok = false; } if (ok) return true; const x = a.s; if (!naar || naar[0] > x - 12) return false; while (b.s < Math.min(eind, naar[0] + 24)) { stap(b, b.s < naar[0] ? naar[1] : null); if (raakt(b.s, b.d, 0.35)) return false; } return true; };
  // s0 = eerste vlok, st = stap, n = aantal, r = de speler die eraan komt, naar = [s, d] waar je daarna heen wil (of null), kant = welke kant op als het niet uitmaakt, rem = hoe scherp het hoogstens mag
  const zoek = (s0, st, n, r, naar, kant, rem, volgende) => {
    const s1 = s0 + (n - 1) * st, a = Math.max(1, Math.round((s0 - r.s) / st)), b = naar ? Math.max(1, Math.round((naar[0] - s1) / st)) : 5, tot = a + n + b, S = (j) => s0 + (j - a) * st, m = [];
    for (let j = 0; j < tot; j++) { const H = hier(S(j)); m.push({ s: S(j), v: H.v, mid: (H.wl + H.wr) / 2, lo: H.wl + (F.eL === 1 ? 2.7 : 1.6), hi: H.wr - (F.eR === 1 ? 2.7 : 1.6), p: H.duw, kant: H.kant, bm: H.slip * 0.92, dt: st / H.v, vm: (H.lucht ? (H.val ? 4.6 : 1.7) : 5.6) * rem, am: (H.lucht ? (H.val ? 2.6 : 1.2) : 3.9) * rem }); }
    const L = [r.d], g = { ...r }; for (let j = 1; j < tot; j++) { while (g.s < S(j)) stap(g, null); L.push(g.d); }   // de lijn zonder handen
    const N = NC * NU, waarde = [new Float64Array(N).fill(-1e9)], terug = [null], c0 = Math.round((klem(r.d, m[0].lo, m[0].hi) - m[0].mid) / HOK) + MC, u0 = klem(Math.round(r.vd * m[0].dt / HOK) + MU, 0, NU - 1); if (c0 < 0 || c0 >= NC) return null; waarde[0][c0 * NU + u0] = 0;
    for (let j = 1; j < tot; j++) {
      const q = m[j], o = m[j - 1], W0 = waarde[j - 1], W1 = new Float64Array(N).fill(-1e9), B = new Int16Array(N), schuif = (o.mid - q.mid) / HOK, vlok = j >= a && j < a + n, ok = Array(NC);
      for (let c = 0; c < NC; c++) { const d = q.mid + (c - MC) * HOK; ok[c] = d >= q.lo && d <= q.hi && (vlok ? vrij(path, q.s, d) : (naar && j >= tot - 2) || !raakt(q.s, d, 0.6)) && (j !== a + n - 1 || !dingen.some(([x, y, w]) => x > q.s && x < q.s + 46 && !(volgende && volgende[0] < x - 12) && Math.abs(d - y) < w + 0.9)); }
      for (let c = 0; c < NC; c++) for (let u = 0; u < NU; u++) { const w = W0[c * NU + u]; if (w < -1e8) continue; const z0 = (u - MU) * HOK / o.dt + o.p;
        for (let x = Math.max(0, u - 5); x <= Math.min(NU - 1, u + 5); x++) {
          const e = Math.round(c + (x - MU) + schuif); if (e < 0 || e >= NC || !ok[e]) continue; const vd = (x - MU) * HOK / q.dt, z = vd + q.p, dz = z - z0; if (Math.abs(z) > q.vm || Math.abs(dz) > q.am || (q.kant && vd * q.kant > q.bm)) continue;
          const weg = q.mid + (e - MC) * HOK - L[j], nut = w - 0.02 * z * z - 0.07 * dz * dz + (vlok ? Math.min(3, Math.abs(weg)) * 0.5 + Math.min(4.5, Math.abs(vd)) * 0.3 + (weg * kant > 0 ? 0.12 : 0) : 0), i = e * NU + x; if (nut > W1[i]) { W1[i] = nut; B[i] = c * NU + u; }
        } }
      waarde.push(W1); terug.push(B);
    }
    let i = -1, top = -1e8; const E = waarde[tot - 1]; for (let k = 0; k < N; k++) if (E[k] > -1e8) { const w = E[k] - (naar ? Math.max(0, Math.abs(m[tot - 1].mid + (Math.floor(k / NU) - MC) * HOK - naar[1]) - 0.9) * 12 : 0); if (w > top) { top = w; i = k; } } if (i < 0) return null;   // hij eindigt zo dicht mogelijk bij de volgende plaat
    const d = Array(tot); for (let j = tot - 1; j >= 0; j--) { d[j] = m[j].mid + (Math.floor(i / NU) - MC) * HOK; if (j) i = terug[j][i]; }
    const l = []; let ver = 0; for (let j = a; j < a + n; j++) { const x = Math.round(S(j) * 10) / 10; let y = Math.round(klem((d[j - 1] + 2 * d[j] + d[Math.min(tot - 1, j + 1)]) / 4, m[j].lo, m[j].hi) * 10) / 10; if (!vrij(path, x, y)) y = Math.round(d[j] * 10) / 10; l.push([x, y]); ver = Math.max(ver, Math.abs(y - L[j])); }
    if (!l.every(([x, y]) => vrij(path, x, y))) return null; const na = { ...r }, mis = volg(na, l), slordig = volg({ ...r, d: r.d - 0.7 * Math.sign(l[0][1] - r.d) }, l, 1.06);   // ook iemand die iets sneller of iets slechter aankomt, moet hem halen
    return mis > 1.6 || slordig > 2 || ver < 1.2 || !uitloop(na, volgende, s1 + Math.min(46, m[0].v * 1.25)) ? null : { l, ver, na, goed: mis <= 1.4 && slordig <= 1.7 && ver >= 2 };
  };
  return { zoek, rij, start: (s, d) => ({ s, d, vd: 0, vast: 0 }) };
}

// Elke sliert wordt ook nagereden met de echte regels, boosts en rails inbegrepen, door iemand die erop mikt en verder van plaat naar plaat rijdt. Wat hij mist gaat eraf, en blijven er
// geen vier vlokken over, dan ligt er niets.
function narijden(W, path, P, punt, rijen) {
  const V = kopie(W), F = {}, r = createRacer(0, true), DT = 1 / 30, eind = path ? P.len - 6 : W.sFinish - 2; let k = 0;
  V.slierten = rijen.flatMap((l, sl) => l.map(([s, d], i) => ({ path, s, d, sl, h: 0, h0: 0, naar: 0, weg: 0, i }))); V.slLen = rijen.map((l) => l.length); versSlierten(V);
  resetRacer(r, V, 0, path ? 1 : W.sStart); r.path = path; r.mode = 'race'; if (path) r.v = 32;
  for (let i = 1; i < 30 * 160 && r.path === path && r.s < eind; i++) {
    while (k < punt.length && punt[k][0] <= r.s) k++; const q = punt[k]; P.at(r.s, F); let doel = sliertDoel(V, r);
    if (doel == null) { if (q && q[0] - r.s < 70) doel = q[1]; else { const half = (F.wr - F.wl) / 2; doel = (F.wl + F.wr) / 2 + klem(P.kAt(r.s + 14) / 0.012, -1, 1) * 0.55 * Math.max(0, half - 2.2); } }
    if (path === 0 && W.paths[1] && r.s > W.sA - 125 && r.s < W.sA + 6) doel = Math.max(doel, 0);   // hij neemt de gewone weg
    const c = r.air ? 0 : T.drift * r.v * r.v * F.k * (1 - Math.min(1, Math.abs(F.bk) / 0.3) * T.bankGrip) * (r.boosting ? T.boostGrip : 1) / T.steerSpeed, st = c + klem((doel - r.d) / 2.5 - r.vd * 0.15, -1, 1);
    r.inv = 1; r.av = null; r.avDone = true; r.avI = 99; stepRacer(r, { l: st < -0.3, r: st > 0.3, auto: true }, DT, V, T, {}); if (r.mode !== 'race') { r.mode = 'race'; r.lost = null; r.hitch = null; r.v = Math.max(r.v, 24); }
    sliertStap(V, r, DT, i * DT);
  }
  return rijen.map((l, sl) => { const had = V.slierten.filter((q) => q.sl === sl).map((q) => q.weg > 0); let a = 0, best = [0, 0]; for (let i = 0; i <= had.length; i++) if (!had[i]) { if (i - a > best[1] - best[0]) best = [a, i]; a = i + 1; } return l.slice(...best); });
}

export function legSlierten(W) {
  const F = {}, uit = [], vrij = vrijePlek(W, true); let nr = 0; W.slierten = null;
  // wat dwars oversteekt: 26 m ervoor stopt de sliert, dan zie je het nog komen. Wat met je mee naar beneden rolt, telt over zijn hele weg als het zwaar is of met velen
  const dwars = (W.obstacles || []).filter((o) => o.mover || (o.dier && o.dier.gedrag !== 'staat')).map((o) => { const q = o.dier, s = q ? q.s0 : o.s, mee = q && (q.gedrag === 'rol' || q.gedrag === 'slang'); return mee ? (q.raak === 'zwaar' || q.n > 4 ? [0, s - 16, s + q.len + 10] : null) : [o.path || 0, s - (q && VAST.has(q.gedrag) ? 16 : 26), s + 10]; }).filter(Boolean);
  // hier gebeurt al iets eigens, of je stuurt er niet gewoon: geen sliert
  const dicht = [...dwars, ...[W.gaps, W.lifts, W.zeeen, W.schijn, W.planken, W.rug, W.lichtbanen, W.zuig, W.span].flatMap((l) => (l || []).map((z) => [z.path || 0, z.s0 - 8, z.s1 + 10])),
    ...(W.slalom || []).map((z) => [0, (z.s0 ?? z.s) - 20, (z.s1 ?? z.s) + 20]), ...(W.hoepels || []).map((z) => [0, (z.s0 ?? z.s) - 40, (z.s1 ?? z.s) + 40]), ...(W.cannons || []).map((c) => [0, (c.s ?? c.s0) - 20, (c.s1 ?? (c.s ?? c.s0) + 200) + 20]),
    ...(W.rails || []).map((z) => [z.path || 0, z.s0 - 9, z.s1 + 16]), ...(W.itemRows || []).map((q) => [q.path || 0, q.s - 7, q.s + 7])];
  const banen = [[0, W.main, W.sStart + 26, W.sFinish - 8]]; if (W.paths[1]) banen.push([1, W.paths[1], 8, W.paths[1].len - 14]);
  for (const [path, P, van, tot] of banen) {
    // waar je naartoe wil: platen, ringen, het begin van een rail. De baan ertussen is leeg
    const rails = (W.rails || []).filter((q) => (q.path || 0) === path && !q.geheim), punt = [...(W.pads || []).filter((q) => (q.path || 0) === path).map((q) => [q.s, q.d]), ...(W.gates || []).filter((q) => (q.path || 0) === path).map((q) => [q.s, q.d]), ...rails.map((q) => [q.s0, q.pts[0][0]])].sort((a, b) => a[0] - b[0]);
    const lijn = (s) => { let a = null, b = null; for (const q of punt) if (q[0] <= s) a = q; else { b = q; break; } P.at(s, F); const m = (F.wl + F.wr) / 2, u = a && s - a[0] < 40 ? a[1] : m, w = b && b[0] - s < 40 ? b[1] : m; return a && b && b[0] - a[0] < 80 ? a[1] + (b[1] - a[1]) * glad((s - a[0]) / Math.max(1, b[0] - a[0])) : b && b[0] - s < 40 ? w + (m - w) * glad((b[0] - s) / 40) : a && s - a[0] < 40 ? u + (m - u) * glad((s - a[0]) / 40) : m; };
    const rit = proef(W, path, lijn), { zoek, rij, start } = lijnZoeker(W, P, path, rit, vrij, punt, rails); let r = start(van - 20, 0), rijen = [];
    // bij de splitsing blijft de weg leeg: daar kies je, en de sliert mag je niet van de binnenweg weglokken
    const muur = [...dicht.filter((z) => z[0] === path).map((z) => [z[1], z[2]]), ...punt.map(([s]) => [s - 7, s + 10]), ...(path === 0 && W.paths[1] ? [[W.sA - 70, W.sA + 26], [W.sB - 6, W.sB + 14]] : [])].sort((a, b) => a[0] - b[0]);
    const gaten = []; let s = van; for (const [a, b] of [...muur, [tot, tot]]) { if (a - s >= 26) gaten.push([s, a]); s = Math.max(s, b); }
    for (const [a, b] of gaten) {
      const L = b - a, k = Math.max(1, Math.round(L / (rit.v((a + b) / 2) * 2.5))), deel = L / k;   // om de tweeënhalve seconde een sliert van hoogstens anderhalve seconde
      for (let i = 0; i < k; i++) {
        const m = a + (i + 0.5) * deel, st = Math.round(klem(rit.v(m) * 0.185, 5, 8.4) * 2) / 2, meest = klem(Math.floor((deel - 3) / st) + 1, 0, 9); let best = null, top = 0; if (meest < 4) continue;
        P.at(m, F); const kant = Math.abs(F.k) > 0.003 ? Math.sign(F.k) : nr % 2 ? 1 : -1, laatst = Math.max(...rails.map((q) => (q.s1 < m ? q.s1 : 0)), ...punt.map((q) => (q[0] < a + 1 ? q[0] : 0)), r.s, 0);
        // eerst lang en vlot, dan korter of rustiger. De beste vraagt een echte stuurbeweging; lukt dat nergens, dan mag het ook met een kleine
        for (const n of [...new Set([meest, Math.max(4, meest - 2), Math.min(meest, 5)])]) { for (const dx of n < meest ? [(meest - n) * st / 2, -(meest - n) * st / 2] : [0]) {
          const s0 = m - (n - 1) * st / 2 + dx, s1 = s0 + (n - 1) * st, na = i === k - 1 ? punt.find((q) => q[0] > s1 + 3) : null, hij = rij({ ...r }, klem(s0 - 50, laatst + 1, s0 - st));
          for (const rem of [1, 0.75, 0.55]) { const z = zoek(s0, st, n, hij, na && na[0] - s1 < 75 ? na : null, kant, rem, punt.find((q) => q[0] > s1 + 3)); if (!z) continue; const p = n * 0.5 + Math.min(z.ver, 4.5) + (z.goed ? 9 : 0); if (p > top) { top = p; best = z; } if (z.goed) break; }
        } if (best && best.goed) break; }
        if (!best) continue; rijen.push(best.l); nr++; r = best.na;
      }
    }
    for (let i = 0; i < 3; i++) { const na = narijden(W, path, P, punt, rijen), vol = na.every((l, j) => l.length === rijen[j].length); rijen = na.filter((l) => l.length >= 4); if (vol) break; }
    for (const l of rijen) { const sl = uit.length ? uit[uit.length - 1].sl + 1 : 0; for (const [x, d] of l) uit.push({ path, s: x, d, sl }); }
  }
  W.slierten = uit.map((q, i) => ({ ...q, h: 0, h0: 0, naar: 0, weg: 0, i })); W.slLen = []; for (const q of uit) W.slLen[q.sl] = (W.slLen[q.sl] || 0) + 1;
  W.slEind = W.slierten.filter((q, i) => !W.slierten[i + 1] || W.slierten[i + 1].sl !== q.sl).map((q) => ({ path: q.path, s: q.s })); versSlierten(W); return W;
}
// opnieuw aan de start: alles ligt er weer
export function versSlierten(W) { if (!W.slierten) return; for (const q of W.slierten) { q.weg = 0; q.h = 0; } W.sl = { mee: {}, had: [], mis: [], mist: 0, reeks: 0, vol: 0, best: 0, n: 0 }; }

// één rekenstap van de speler: oprapen, missen, en de beloning
export function sliertStap(W, r, dt, t) {
  const L = W.slierten, st = W.sl; if (!L || r.mode !== 'race') return; vluchtMee(L, st.mee, W, r, dt); if (r.rail) return;
  for (const q of L) {
    if (q.weg || q.path !== r.path || q.s > r.s + 1.7 + r.v * dt) continue;
    if (q.s < r.s - 2.4 - r.v * dt) { if (!st.mis[q.sl] && q.s > r.s - 14) { st.mis[q.sl] = true; st.mist++; if ((st.had[q.sl] || 0) > 0 || st.reeks) st.reeks = 0; } continue; }   // voorbij: deze sliert wordt niet meer vol
    if (Math.abs(q.d - r.d) > 1.75 || Math.abs(q.h - (r.h || 0)) > (r.air ? 4.5 : 2.6)) continue;
    q.weg = t || 0.001; const n = st.had[q.sl] = (st.had[q.sl] || 0) + 1; st.n++; r.v += SLIERT.duw; r.vlokN = n; r.ev.push('vlok');
    if (n === W.slLen[q.sl]) { st.vol++; st.reeks++; st.best = Math.max(st.best, st.reeks); r.sliertK = geef(r, st.reeks); r.ev.push('sliert'); if (st.reeks % 3 === 0) r.ev.push('drieop'); }   // drieop: drie op een rij, alleen dan trilt het
  }
}
// de boost na zoveel volle slierten op rij
function geef(r, reeks) { const k = Math.min(3, reeks); if (!r.sliding) { r.boostK = Math.max(r.boosting ? r.boostK : 0, SLIERT.niv[k].v); r.boostN = r.bk = Math.max(r.boosting ? r.bk : 0, k); } r.boost = Math.max(r.boost, SLIERT.niv[k].boost); return k; }
// De computersleeën rijden dezelfde slierten, al pikken ze geen vlok van je af: aan het eind van elke sliert krijgt een slee dezelfde boost, een snelle slee vaker dan een trage (kans).
// Zonder dit reed wie de slierten pakt te vaak alleen op kop (test/balans/spanning.mjs). Haal je er zelf maar weinig vol, zoals een kind van 6, dan haalt het veld er ook minder uit.
export function sliertVeld(W, r, kans) {
  const st = W.sl; kans *= klem(1.25 * (st.vol + 1.5) / (st.vol + st.mist + 3), 0.25, 1.1);
  const x = r.slS, zelfde = r.slP === r.path; r.slS = r.s; r.slP = r.path; if (!(r.s > x)) { r.slR = 0; return; } if (!zelfde || r.mode !== 'race' || r.air || r.rail) return;
  for (const e of W.slEind) if (e.path === r.path && e.s > x && e.s <= r.s) { if (Math.random() < kans) geef(r, r.slR = (r.slR || 0) + 1); else r.slR = 0; }
}
// waar de automaat naartoe stuurt: de lijn van de volgende sliert, een derde van een seconde vooruit (zo lang duurt het voor een slee opzij is). Geeft [s, d] van dat punt, of null.
// `boom` = het dichtste ding op de baan: ligt dat nog voor de eerste vlok en in de weg, dan gaat ontwijken voor. Ook een plaat of ring die nog voor de eerste vlok ligt, gaat voor
export function sliertDoel(W, r, boom = null) {
  const x = r.s + 1.5 + r.v * 0.32; let a = null, b = null; for (const q of W.slierten) { if (q.weg || q.path !== r.path || W.sl.mis[q.sl] || q.s < r.s + 1 || q.s > r.s + 12 + r.v * 0.75) continue; if (q.s <= x) { if (!a || q.s > a.s) a = q; } else if (!b || q.s < b.s) b = q; }
  const q = a || b; if (!q || (!a && [...W.pads, ...W.gates].some((p) => p.path === r.path && p.s > r.s && p.s < b.s))) return null; const d = a && b && a.sl === b.sl ? a.d + (b.d - a.d) * (x - a.s) / (b.s - a.s) : q.d; return boom && boom.s < q.s && Math.abs(d - boom.d) < (boom.r || 0) + 1.2 ? null : d;
}
