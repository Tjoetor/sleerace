// Spookrijder (17 dec 2026): je eigen beste rit op deze piste rijdt mee als een doorzichtige, ijsblauwe slee.
// Alleen om tegen te rijden: hij zit niet in het veld (R.racers), dus geen botsing, geen item, geen slipstream, geen plaats in het klassement.
// Opname: 10 keer per seconde waar je bent (pad, s, d, hoogte) en of je vliegt, een trick doet of gecrasht bent. Bewaard per piste op dit toestel
// (localStorage sleerace.spook.<piste>, ±10 KB), samen met een sleutel van de baan: verandert de piste, dan vervalt de spookrit.
// Alleen ritten die je zelf reed (nooit de stuurautomaat), alleen solo. De beste opgenomen rit blijft.
import { progress } from './track.js';
import { createRacer } from './sim.js';

export const HZ = 10;
export const SPOOK_LOOK = { jas: '#45d2ff', muts: '#8decff', haar: '#7de8ff', huid: '#bdf2ff', ogen: '#ffffff', broek: '#2fb0e0', sjaal: '#eafcff', slee: '#6adcff' };
const KEY = (id) => 'sleerace.spook.' + id;
const lerp = (a, b, f) => a + (b - a) * f;

// Spelregels tellen mee in de sleutel: met de voetslip van 22 dec rijd je sneller, dus oude spookritten en rankings zijn niet meer te vergelijken.
const REGELS = 'e';   // e: kicks, binnenwegen en rails winnen tijd (22 dec nacht)
// sleutel van de baan: verandert zodra het pad anders loopt of de finish verschuift
export function trackKey(W) {
  let h = 7;
  for (const P of W.paths) { if (!P) continue; for (let i = 0; i < P.n; i += 5) h = (Math.imul(h, 31) + Math.round(P.x[i] * 10) * 7 + Math.round(P.z[i] * 10) * 13 + (P.y ? Math.round(P.y[i] * 10) : 0)) | 0; }
  return REGELS + (h >>> 0).toString(36) + '.' + Math.round(W.sFinish);
}
// je beste opgenomen rit op een piste, zonder de wereld te bouwen (voor de lijst van uitdagingen); null als die van oude spelregels is
export const regelsOk = (o) => !!o && o.v === 1 && String(o.k).startsWith(REGELS) && o.n > 20;
export function bewaard(id) { try { const o = JSON.parse(localStorage.getItem(KEY(id))); return regelsOk(o) ? o : null; } catch (e) { return null; } }
// rijen gelijke getallen kort opschrijven: [v, -n] = v en dan nog n keer v (alleen voor getallen >= 0)
export const rle = (a) => { const o = []; for (let i = 0; i < a.length;) { let j = i + 1; while (j < a.length && a[j] === a[i]) j++; o.push(a[i]); if (j - i > 1) o.push(-(j - i - 1)); i = j; } return o; };
export const unrle = (a, n) => { const o = new Array(n).fill(0); let k = 0, last = 0; for (const x of a) { if (x < 0) { for (let m = 0; m < -x && k < n; m++) o[k++] = last; } else { last = x; if (k < n) o[k++] = x; } } return o; };

// opname -> wat we bewaren: s en d in centimeter als verschil met het vorige punt, hoogte in decimeter, vlaggen (lucht 1, crash 2, pad x4, trick x32)
export function encode(rec, time, key) {
  const n = rec.s.length, S = new Array(n), D = new Array(n), H = new Array(n); let ps = 0, pd = 0;
  for (let i = 0; i < n; i++) { const s = Math.round(rec.s[i] * 100), d = Math.round(rec.d[i] * 100); S[i] = s - ps; D[i] = d - pd; ps = s; pd = d; H[i] = Math.max(0, Math.round(rec.h[i] * 10)); }
  return { v: 1, k: key, t: +time.toFixed(2), n, S, D, H: rle(H), F: rle(rec.f), C: rec.c };
}
// Een rit van een vriend van vóór een wijziging aan de piste (22 dec, Andy en Lars): die rijdt gewoon mee. De afstanden worden opgerekt naar de
// nieuwe lengte, zodat hij op zijn eigen tijd over de finish komt, en hij blijft binnen de muren van de baan zoals ze nu is.
export const ritOk = (o) => !!o && o.v === 1 && o.n > 20 && Array.isArray(o.S) && Array.isArray(o.D) && Array.isArray(o.H) && Array.isArray(o.F) && o.S.length === o.n && o.D.length === o.n;
function past(run, W, oud) {
  const f = oud > 100 ? W.sFinish / oud : 1, F = {};
  for (let i = 0; i < run.n; i++) {
    const p = run.p[i], P = W.paths[p]; run.s[i] = Math.max(0, Math.min(P.len, p === 0 ? run.s[i] * f : run.s[i]));
    P.at(run.s[i], F); if (F.wr > F.wl) run.d[i] = Math.max(F.wl + 0.5, Math.min(F.wr - 0.5, run.d[i]));
    run.prog[i] = progress(W, p, run.s[i]);
  }
  return run;
}
export function decode(o, W) {
  const n = o.n, run = { t: o.t, n, s: new Float64Array(n), d: new Float64Array(n), h: new Float64Array(n), p: new Uint8Array(n), f: new Uint8Array(n), prog: new Float64Array(n), ci: new Int16Array(n).fill(-1), c: o.C || [] };
  const H = unrle(o.H, n), F = unrle(o.F, n); let s = 0, d = 0;
  for (let i = 0; i < n; i++) { s += o.S[i]; d += o.D[i]; run.s[i] = s / 100; run.d[i] = d / 100; run.h[i] = H[i] / 10; run.f[i] = F[i] & 255; run.p[i] = (F[i] >> 2) & 7; if (!W.paths[run.p[i]]) run.p[i] = 0; run.prog[i] = progress(W, run.p[i], run.s[i]); }
  if (o.k !== trackKey(W)) past(run, W, Number(String(o.k).split('.')[1]));
  run.c.forEach((c, k) => { for (let i = c[0]; i < n && (run.f[i] & 2); i++) run.ci[i] = k; });
  return run;
}
// wanneer was deze rit op een bepaald punt van de piste (meters vooruitgang)? Eerste keer dat hij er voorbij kwam.
export function timeAt(run, prog) {
  for (let i = 1; i < run.n; i++) if (run.prog[i] >= prog) { const a = run.prog[i - 1], b = run.prog[i]; return (i - 1 + (b > a ? Math.min(1, Math.max(0, (prog - a) / (b - a))) : 1)) / HZ; }
  return run.t;
}

export function createSpook(W, store = (typeof localStorage !== 'undefined' ? localStorage : null)) {
  const key = trackKey(W), G = createRacer('spook');
  G.ghost = true; G.on = false; G.look = SPOOK_LOOK; G.mode = 'race';
  const MARKS = [0.25, 0.5, 0.75].map((f) => W.sFinish * f);
  let run = null, rec = null, show = false, wijs = 1, mark = 0, markT = [], duel = null, cur = null;   // duel: de rit van wie je uitdaagde (Versla mij-link); cur: wat nu meerijdt
  const load = () => { try { const o = JSON.parse(store.getItem(KEY(W.id))); if (o && o.v === 1 && o.k === key && o.n > 20 && o.S.length === o.n && o.D.length === o.n) return decode(o, W); } catch (e) { /* geen of kapotte opslag: geen spook */ } return null; };
  run = load();
  function move(t) {
    const run = cur, x = Math.max(0, t) * HZ, last = run.n - 1;
    if (x > last + 4) { G.on = false; return; }   // de spookrit is binnen: kort daarna verdwijnt hij
    const i = Math.min(last, Math.floor(x)), j = Math.min(last, i + 1), f = Math.min(1, x - i), same = run.p[i] === run.p[j], fl = run.f[i];
    G.path = same || f < 0.5 ? run.p[i] : run.p[j];
    G.s = same ? lerp(run.s[i], run.s[j], f) : f < 0.5 ? run.s[i] : run.s[j];
    G.d = lerp(run.d[i], run.d[j], f); G.h = lerp(run.h[i], run.h[j], f);
    if (same) G.v = (run.s[j] - run.s[i]) * HZ; G.vd = (run.d[j] - run.d[i]) * HZ; G.vh = (run.h[j] - run.h[i]) * HZ;
    G.air = !!(fl & 1) && G.h > 0.02; G.spin = G.air ? (fl >> 5) / 7 : 0;
    const c = run.ci[i] >= 0 ? run.c[run.ci[i]] : null;
    if (c) { G.mode = 'crash'; G.crashT = Math.max(0, t - c[0] / HZ); G.crashCause = c[1]; G.crashDir = c[2]; G.crashDur = c[3]; } else G.mode = 'race';
    G.time = t; G.prog = progress(W, G.path, G.s); G.on = true;
  }
  return {
    racer: G, key,
    has: () => !!run,
    time: () => (run ? run.t : 0),
    // jouw beste opgenomen rit zoals bewaard (om te delen), en een rit van iemand anders laden als uitdaging (ook als de piste intussen veranderd is: zie past)
    raw() { try { const o = JSON.parse(store.getItem(KEY(W.id))); return o && o.k === key ? o : null; } catch (e) { return null; } },
    setDuel(o) { try { if (ritOk(o)) { duel = decode(o, W); return true; } } catch (e) { /* kapotte rit */ } duel = null; return false; },
    duel: () => !!duel,
    showing: () => show,
    // bij de start van elke race. tonen = solo, geen beker, geen free ride, niet de stuurautomaat en de instelling staat aan
    start(tonen, opnemen) {
      rec = opnemen ? { s: [], d: [], h: [], f: [], c: [], was: false, pt: -1, ps: 0, pd: 0, ph: 0, pp: 0 } : null;
      cur = duel || run; show = !!((tonen || duel) && cur); mark = 0; wijs = 1; markT = show ? MARKS.map((m) => timeAt(cur, m)) : [];
      G.on = false; if (show) { move(0); G.v = 0; G.vd = 0; }
    },
    // na elke simulatiestap van de race: jouw rit opnemen en de spookrijder verzetten
    step(p) {
      if (rec && !p.finished && p.mode !== 'grid') {
        while (rec.s.length <= p.time * HZ) {
          const crash = p.mode === 'crash';
          if (crash && !rec.was) rec.c.push([rec.s.length, p.crashCause || '', p.crashDir || 1, +(p.crashDur || 2).toFixed(2)]);
          rec.was = crash;
          // precies op het tiende van een seconde: tussen de vorige en deze stap in (anders schokt de spookrijder een paar decimeter per punt)
          const dtp = p.time - rec.pt, f = rec.pt >= 0 && rec.pp === p.path && dtp > 1e-6 && Math.abs(p.s - rec.ps) < 3 ? Math.max(0, Math.min(1, (rec.s.length / HZ - rec.pt) / dtp)) : 1;
          rec.s.push(lerp(rec.ps, p.s, f)); rec.d.push(lerp(rec.pd, p.d, f)); rec.h.push(lerp(rec.ph, p.h || 0, f));
          rec.f.push((p.air ? 1 : 0) | (crash ? 2 : 0) | ((p.path & 7) << 2) | (Math.round(Math.max(0, Math.min(1, p.air ? p.spin || 0 : 0)) * 7) << 5));
        }
        rec.pt = p.time; rec.ps = p.s; rec.pd = p.d; rec.ph = p.h || 0; rec.pp = p.path;
      }
      if (show) move(p.time);
    },
    // het verschil op dit punt van de piste, de hele rit door (negatief = jij bent sneller); null zonder spookrit
    live(p) {
      if (!show || !cur || p.finished) return null;
      while (wijs < cur.n && cur.prog[wijs] < p.prog) wijs++;
      if (wijs >= cur.n) return p.time - cur.t;
      const a = cur.prog[wijs - 1], b = cur.prog[wijs];
      return p.time - (wijs - 1 + (b > a ? Math.min(1, Math.max(0, (p.prog - a) / (b - a))) : 1)) / HZ;
    },
    // tussentijd: één keer per vast punt (kwart, half, driekwart). Geeft het verschil in seconden (negatief = jij bent sneller) of null.
    split(p) {
      if (!show || mark >= MARKS.length || p.prog < MARKS[mark]) return null;
      const d = p.time - markT[mark]; mark++; return d;
    },
    // aan de finish: verschil met de spookrit, en deze rit bewaren als ze de beste opgenomen rit is
    finish(p, zelf) {
      const out = { toonde: show, duel: !!(show && duel), d: cur ? p.time - cur.t : 0, versla: !!(show && cur && p.time < cur.t), nieuw: false };
      if (zelf && rec && p.finished && p.time > 5 && rec.s.length > 20 && (!run || p.time < run.t)) {
        rec.s.push(p.s); rec.d.push(p.d); rec.h.push(p.h || 0); rec.f.push((p.path & 7) << 2);   // het laatste punt: op de finish
        const o = encode(rec, p.time, key);
        try { store.setItem(KEY(W.id), JSON.stringify(o)); out.nieuw = true; } catch (e) { /* opslag vol: de oude spookrit blijft */ }
        if (out.nieuw) run = decode(o, W);
      }
      rec = null; show = false; G.on = false;   // jij bent binnen: de spookrijder verdwijnt (anders verspringt hij naar de nieuwe rit)
      return out;
    },
    stop() { rec = null; show = false; G.on = false; },
  };
}
