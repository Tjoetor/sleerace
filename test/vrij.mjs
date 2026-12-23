// Doelen in free ride, rekentest (alleen node). node test/vrij.mjs
// 1. de lijst en de opslag (drie tegelijk, vervangen bij het volgende vertrek, punten, gouden spoor als alles gehaald is);
// 2. haalbaarheid: een rijder die doet wat de doelen vragen (vlokjes volgen, springen, naar de bosrand) rijdt de hele lijst af.
import { buildWorld } from '../src/track.js';
import { createRace, gridRace, goRace, stepRace } from '../src/sim.js';
import { T, S } from '../src/tune.js';
import { createVrij, POOL, goalText, goalPts } from '../src/vrij.js';
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FOUT ') + m); if (!c) process.exitCode = 1; };
const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m }; };
const rnd = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const W = buildWorld('vrij'), P = W.paths[0], dt = 1 / 120, F = {};

// ---- 1. lijst en opslag
{
  ok(POOL.length >= 15 && new Set(POOL.map((g) => g[0])).size === POOL.length && POOL.every((g) => goalText(g[0]) && goalText(g[0], true) && g[3] >= 10 && g[3] <= 20), `${POOL.length} verschillende doelen, elk met tekst en 10 tot 20 punten`);
  ok(W.stars.filter((q) => q.big).length === 5 && W.chalets.length === 3 && W.lips.length >= 12, `de wereld heeft wat de doelen vragen: ${W.stars.length} vlokjes en kristallen (5 kristallen aan de bosrand), ${W.lips.length} sneeuwlippen, ${W.chalets.length} chalets, ${W.pads.filter((p) => p.path === 0).length} boostplaten`);
  const st = mem(), v = createVrij(W, st), a = v.list();
  ok(a.length === 3 && a.map((g) => g.id).join() === POOL.slice(0, 3).map((g) => g[0]).join(), `nieuw toestel: de eerste drie doelen (${a.map((g) => g.kort).join(' · ')})`);
  // een rit waarin je 40 vlokjes pakt: doel gehaald, punten, en bij het volgende vertrek staat er een nieuw doel
  const p = { mode: 'race', path: 0, v: 20, d: 0, s: 500, air: false, crashes: 1 }, R = { starN: 0, lineN: {}, bigN: 0 };
  v.start(true); P.at(p.s, F);
  ok(v.step(p, R, F, dt) === null, 'niets gehaald = niets gemeld');
  R.starN = 40; const got = v.step(p, R, F, dt);
  ok(got && got.join() === 's40' && v.list(p, R)[0].klaar, '40 vlokjes: het doel is gehaald en staat afgevinkt');
  ok(v.step(p, R, F, dt) === null, 'een gehaald doel wordt maar één keer gemeld');
  const e = v.end(p, true);
  ok(e.fresh.length === 1 && e.pts === goalPts('s40') && !e.goudNu, `einde van de rit: 1 doel, ${e.pts} punten`);
  const b = v.list();
  ok(b[0].id === POOL[3][0] && b[1].id === a[1].id && b[2].id === a[2].id && !b[0].klaar, `het gehaalde doel is vervangen door het volgende van de lijst (${b[0].kort}); de andere twee blijven staan`);
  ok(createVrij(W, st).list().map((g) => g.id).join() === b.map((g) => g.id).join() && createVrij(W, st).owed() === 0, 'na herladen staan dezelfde doelen er, en er staat niets meer open');
  // de app gaat dicht midden in een rit: de punten staan nog open en komen één keer
  const v2 = createVrij(W, st); v2.start(true); const R2 = { starN: 0, lineN: {}, bigN: 0 }; for (let i = 0; i < 6; i++) v2.ev('jump'); v2.step(p, R2, F, dt);
  const v3 = createVrij(W, st); const open = v3.owed();
  ok(open === goalPts('j6') && v3.owed() === 0 && createVrij(W, st).owed() === 0, `app dicht midden in een rit: de ${open} punten van het gehaalde doel komen later, één keer`);
  // de stuurautomaat telt niet
  const v4 = createVrij(W, mem()); v4.start(false); v4.ev('jump'); R.starN = 99; ok(v4.step(p, R, F, dt) === null && v4.end(p, true).pts === 0, 'de stuurautomaat haalt geen doelen');
  // kapotte opslag
  const bad = { getItem: () => '{kapot', setItem: () => { throw new Error('vol'); } }; const v5 = createVrij(W, bad); v5.start(true); R.starN = 40;
  ok(v5.list().length === 3 && (v5.step(p, R, F, dt) || []).join() === 's40', 'kapotte of volle opslag geeft geen fout: de doelen werken dan voor deze keer');
}

// ---- 2. haalbaarheid. De rijder kiest zijn lijn naar de doelen die openstaan; SLORDIG = hoe onnauwkeurig hij stuurt en tikt.
function rit(v, seed, SLORDIG, nr = 0) {
  const rr = rnd(900 + seed); Math.random = rnd(300 + seed); const R = createRace(W, 0), p = R.player; gridRace(R); goRace(R);
  const soorten = () => new Set(v.list(p, R).filter((g) => !g.klaar).map((g) => POOL.find((q) => q[0] === g.id)));
  const inp = { l: false, r: false }; let t = 0, wasAir = false, tapT = 0, plan = null, skip = -1, seenLine = -1, kant = -1;
  v.start(true);
  const bij = v.list().map((g) => g.id), focus = bij[nr % bij.length];
  while (!p.finished && t < 600) {
    P.at(p.s, F);
    const open = [...soorten()];
    // Eén doel per rit krijgt voorrang (elke rit een ander: zo kiest een kind ook), de rest neemt hij mee als het past.
    const zoek = {
      chalet: () => { for (const g of open) if (g[1] === 'chalet') { const c = W.chalets[g[2]]; if (c.s - p.s > -40 && c.s - p.s < 260) return { d: c.side < 0 ? F.wl + 6 : F.wr - 6 }; } return null; },
      rand: () => { const li = v.list(p, R).find((g) => g.id === 'rand'); if (li.n === 1 && kant < 0) kant = 1; return { d: kant < 0 ? F.wl + 4 : F.wr - 4 }; },
      groot: () => { for (const q of R.stars) if (q.big && !q.got && q.s - p.s > 3 && q.s - p.s < 400) return { d: q.d }; return null; },
      plaat: () => { for (const q of W.pads) if (q.path === 0 && q.s - p.s > 3 && q.s - p.s < 200) return { d: q.d }; return null; },
      lip: () => { for (const l of W.lips) if (l.s - p.s > 2 && l.s - p.s < 130) return { d: l.d }; return null; },
      ster: () => { let b = null; for (const q of R.stars) { if (q.got || q.big || q.line === skip) continue; const ds = q.s - p.s; if (ds > 4 && ds < 70 && (!b || ds < b.ds)) b = { ds, d: q.d, line: q.line }; } return b; },
    };
    const groep = (s) => (s === 'trick' || s === 'lucht' ? 'lip' : s === 'sliert' ? 'ster' : s);
    const eerst = open.find((g) => g[0] === focus), volg = ['chalet', 'rand', 'groot', 'plaat', 'lip', 'ster'];
    if (eerst && zoek[groep(eerst[1])]) { volg.splice(volg.indexOf(groep(eerst[1])), 1); volg.unshift(groep(eerst[1])); }
    let tgt = null;
    for (const k of volg) { if (!open.some((g) => groep(g[1]) === k)) continue; tgt = zoek[k](); if (tgt) break; }
    if (tgt && tgt.line != null && tgt.line !== seenLine) { seenLine = tgt.line; if (rr() < SLORDIG * 0.4) skip = tgt.line; }
    let want = 0;
    if (tgt) { const dd = tgt.d - p.d + SLORDIG * 2 * Math.sin(t * 1.3 + seed); if (Math.abs(dd) > 0.9) want = Math.sign(dd); }
    for (const o of W.obstacles) { if (o.path !== 0 || o.mover) continue; const ds = o.s - p.s; if (ds > 0 && ds < Math.max(14, p.v * 0.7) && Math.abs(o.d - p.d) < 2.2) { want = o.d >= p.d ? -1 : 1; break; } }
    if (p.d < F.wl + 3.5) want = 1; else if (p.d > F.wr - 3.5) want = -1;
    inp.l = want < 0; inp.r = want > 0;
    // in de lucht (17 dec, trickrun): eerst de duimen los, dan één duim (draaien) of twee (grab) even vasthouden en weer lossen.
    // Een slordige rijder houdt soms te lang vast en crasht bij de landing.
    if (p.air && !wasAir) { tapT = 0; plan = rr() < 0.3 ? { both: true, t: 0.35 + rr() * 0.4 } : { both: false, t: (rr() < 0.6 ? 0.35 : 0.7) + SLORDIG * 0.5 * rr() }; }
    if (p.air && p.tk) { tapT += dt; inp.l = tapT > 0.05 && tapT < plan.t; inp.r = plan.both && inp.l; }
    wasAir = p.air;
    stepRace(R, inp, dt, T, S, t); t += dt;
    for (const e of p.ev) v.ev(e);
    P.at(p.s, F); v.step(p, R, F, dt);
  }
  return { e: v.end(p, p.finished), p, R };
}
for (const SL of [0.3, 0.8]) {
  const st = mem(), v = createVrij(W, st), wanneer = {}; let ritten = 0, punten = 0, goudRit = 0;
  for (let k = 1; k <= 40 && !v.goud(); k++) { const r = rit(v, k + SL * 100, SL, k); ritten = k; punten += r.e.pts; for (const g of r.e.fresh) if (!wanneer[g.id]) wanneer[g.id] = k; if (r.e.goudNu) goudRit = k; }
  const mis = POOL.filter((g) => !wanneer[g[0]]).map((g) => goalText(g[0], true));
  ok(v.goud() && goudRit === ritten && !mis.length, `rijder (slordig ${SL}): de hele lijst gehaald in ${ritten} ritten, ${punten} punten, daarna het gouden spoor${mis.length ? ' · NIET gehaald: ' + mis.join(', ') : ''}`);
  console.log('     in welke rit: ' + POOL.map((g) => `${goalText(g[0], true)} ${wanneer[g[0]] || '–'}`).join(' · '));
  // daarna komen de doelen terug, maar zonder punten (Andy 17 dec: free ride was een te makkelijke puntenbron)
  let na = 0; for (let k = 0; k < 3; k++) na += rit(v, 60 + k, SL).e.pts;
  ok(na === 0 && v.list().every((g) => g.pts === 0), `na de hele lijst geven doelen geen winkelpunten meer (3 ritten: ${na})`);
  const r = rit(v, 77, SL), l = v.list();
  ok(l.length === 3 && new Set(l.map((g) => g.id)).size === 3 && !r.e.goudNu, `na de hele lijst blijven er drie doelen komen (${l.map((g) => g.kort).join(' · ')}); het gouden spoor krijg je maar één keer`);
}
console.log(process.exitCode ? '\nFOUTEN' : '\nalles ok');
