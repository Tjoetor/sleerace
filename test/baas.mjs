// De bazen: node test/baas.mjs [berg ...]. Laat vier soorten spelers tegen elke baas rijden (een kind van zes, een kind van negen, een handige en een topspeler),
// elk een paar keer, en kijkt na: wie wint, hoeveel hartjes en hoe, hoe vaak je geraakt wordt, hoelang het duurt, en of er niets vreemds gebeurt.
globalThis.localStorage = { getItem() { return null; }, setItem() {} };
const { buildWorld } = await import('../src/track.js'); const { createRace, gridRace, goRace, stepRace, useItem } = await import('../src/sim.js'); const { T, S } = await import('../src/tune.js');
const { BAZEN, SPUL, pantser } = await import('../src/baas.js'); const { kid, PROF, rnd } = await import('./balans/kind.mjs');
const DT = 1 / 60, bergen = process.argv.slice(2).filter((a) => BAZEN[a]), N = +(process.argv.find((a) => /^n=/.test(a)) || 'n=6').slice(2), verloren = +(process.argv.find((a) => /^v=/.test(a)) || 'v=0').slice(2);
// een speler: rijdt zoals in kind.mjs, wijkt uit voor wat er aankomt (ontwijk = hoe vaak hij het op tijd ziet), gooit (mik = hoe goed) en ramt met een boost
// slim = hoe vaak hij wacht tot het pantser weg is; een kleintje gooit meteen
const SPELER = { kind6: { p: 'kind6', ontwijk: 0.3, mik: 0.3, wacht: 1.6, slim: 0.25 }, kind9: { p: 'kind9', ontwijk: 0.55, mik: 0.5, wacht: 1.0, slim: 0.5 }, handig: { p: 'slip', ontwijk: 0.8, mik: 0.8, wacht: 0.6, slim: 0.8 }, top: { p: 'slip3', ontwijk: 0.95, mik: 0.95, wacht: 0.4, slim: 1 } };
export function gevecht(id, soort, seed) {
  const W = buildWorld(BAZEN[id].piste), q = SPELER[soort], rij = kid(PROF[q.p], seed), oud = Math.random; Math.random = rnd(seed * 977 + 13);
  const R = createRace(W, 1), p = R.player; R.baasVerloren = verloren; gridRace(R); goRace(R); const B = R.baas, F = {}, uit = { hart: 3, raak: {}, trucs: {}, ko: 0, tijd: 0, maxLead: 0, minLead: 0, fout: '', munt: 0, val: 0, stoten: 0, stootRaak: 0, vv: 0, achter: 0 }; let itemT = 0; const gezien = new Map();
  let i = 0; for (; i < 60 * 200 && !p.finished; i++) {
    let a = rij(p, W, T, i * DT, DT); const r = B.r;
    if (p.mode === 'race' && p.path === 0 && !p.air && !p.rail) {   // uitwijken
      W.main.at(p.s, F); let doel = null, best = 40;
      for (const s of B.spul) { const ds = s.s - p.s; if (s.terug != null || ds < -1 || ds > best || SPUL[s.k].doet === 'item') continue; if (!gezien.has(s.nr)) gezien.set(s.nr, Math.random() < q.ontwijk); if (!gezien.get(s.nr)) continue; const w = s.r + 1.3; if (Math.abs(s.d - p.d) < w) { best = ds; const l = s.d - w, h = s.d + w; doel = (h > F.wr - 0.8 || (Math.abs(l - p.d) < Math.abs(h - p.d) && l > F.wl + 0.8)) ? l : h; } }
      if (doel != null) { const u = (doel - p.d) * 2 - p.vd * 0.3; a = { l: u < -0.4, r: u > 0.4, auto: true }; }
      else if (B.stoot && B.stoot.soort === 'hap' && B.stoot.f === 'aan') { if (!gezien.has(B.stoot)) gezien.set(B.stoot, Math.random() < q.ontwijk); if (gezien.get(B.stoot) && B.stoot.t > 0.3) { const w = p.d > (F.wl + F.wr) / 2; a = { l: w, r: !w, auto: true }; } }   // de T-rex hapt: opzij
      else if (B.stoot && B.stoot.f === 'aan') { if (!gezien.has(B.stoot)) gezien.set(B.stoot, Math.random() < q.ontwijk); if (gezien.get(B.stoot) && B.stoot.t > 0.25) a = { l: true, r: true, auto: true }; }
      else if (p.item && r.s > p.s && Math.abs(r.d - p.d) > 1.6 && p.item.startsWith('bal')) { const u = (r.d - p.d) * 1.1 - p.vd * 0.2; if (Math.abs(F.k) < 0.012) a = { l: u < -0.8, r: u > 0.8, auto: true }; }
    }
    if (p.item) { itemT += DT; const ds = r.s - p.s, recht = Math.abs(r.d - p.d) < 2.4; if (itemT > q.wacht && (p.item.startsWith('bal') ? !B.ko && ds > 4 && ds < 32 && (Math.random() < q.mik * 0.2 ? recht : itemT > 6) && (!pantser(B) || !(gezien.has(p.item + R.baas.itemNr) || gezien.set(p.item + R.baas.itemNr, Math.random() < q.slim)) || !gezien.get(p.item + R.baas.itemNr)) : true)) { useItem(R, p, T); itemT = q.wacht - 0.35; } } else itemT = 0;
    stepRace(R, a, DT, T, S, i * DT);
    for (const e of B.ev) { if (e === 'stoot' || e === 'hap') uit.stoten++; if (e === 'gestoot' || e === 'gehapt') uit.stootRaak++; } for (let k = 0; k < B.ev.length; k++) if (B.ev[k] === 'truc') uit.trucs[B.ev[k + 1]] = (uit.trucs[B.ev[k + 1]] || 0) + 1; else if (B.ev[k] === 'raak') uit.raak[B.ev[k + 1]] = (uit.raak[B.ev[k + 1]] || 0) + 1;
    for (const e of p.ev) if (e === 'fall' || e === 'ravine' || e === 'crash') uit.val++;
    const lead = r.prog - p.prog; if (!B.ko && i > 300) { uit.maxLead = Math.max(uit.maxLead, lead); uit.minLead = Math.min(uit.minLead, lead); if (lead < 0) uit.achter += DT; }
    if (![r.s, r.d, r.v, p.s, p.d, p.v].every(Number.isFinite) || B.spul.some((s) => !Number.isFinite(s.s + s.d + s.h))) { uit.fout = 'NaN bij ' + Math.round(p.s); break; }
    if (B.ko && !uit.ko) uit.ko = p.time;
    B.fx.length = 0;
  }
  Math.random = oud; uit.hart = B.hart; uit.hoe = B.hoe; uit.tijd = p.time; uit.wint = p.finished && (!r0(B).finished || p.finishT <= r0(B).finishT); uit.munt = B.muntN; uit.geraakt = B.geraakt; if (!p.finished) uit.fout = uit.fout || 'niet binnen'; return uit;
}
const r0 = (B) => B.r;
let slecht = 0; const gem = (l, f) => l.reduce((s, x) => s + f(x), 0) / (l.length || 1);
for (const id of bergen.length ? bergen : Object.keys(BAZEN)) {
  console.log(`\n${BAZEN[id].naam} (${BAZEN[id].piste})`);
  for (const soort of Object.keys(SPELER)) {
    const l = Array.from({ length: N }, (_, k) => gevecht(id, soort, k + 1)), hoe = {}, tr = {}, rk = {}; for (const u of l) { for (const k in u.hoe) hoe[k] = (hoe[k] || 0) + u.hoe[k]; for (const k in u.trucs) tr[k] = (tr[k] || 0) + u.trucs[k]; for (const k in u.raak) rk[k] = (rk[k] || 0) + u.raak[k]; }
    const ko = l.filter((u) => u.ko); slecht += l.filter((u) => u.fout).length;
    console.log(`  ${soort.padEnd(7)} wint ${l.filter((u) => u.wint).length}/${N}  K.O. ${ko.length}${ko.length ? ' na ' + gem(ko, (u) => u.ko).toFixed(0) + ' s' : ''}  tijd ${gem(l, (u) => u.tijd).toFixed(0)} s  hartjes ${gem(l, (u) => BAZEN[id].hart - u.hart).toFixed(1)} (${Object.entries(hoe).map(([k, n]) => k + ' ' + n).join(', ') || '-'})  geraakt ${gem(l, (u) => u.geraakt).toFixed(1)}  trucs ${gem(l, (u) => Object.values(u.trucs).reduce((a, b) => a + b, 0)).toFixed(1)}  vallen ${gem(l, (u) => u.val).toFixed(1)}  afstand ${gem(l, (u) => u.minLead).toFixed(0)}..${gem(l, (u) => u.maxLead).toFixed(0)}  achter je ${gem(l, (u) => u.achter).toFixed(0)} s  munten ${gem(l, (u) => u.munt).toFixed(0)}${l.some((u) => u.fout) ? '  FOUT ' + l.filter((u) => u.fout).map((u) => u.fout).join(' ') : ''}`);
    if (process.argv.includes('uit')) console.log('          ', JSON.stringify(tr), JSON.stringify(rk), l.reduce((a, u) => a + u.stoten, 0) + ' stoten, ' + l.reduce((a, u) => a + u.stootRaak, 0) + ' raak');
  }
}
if (slecht) { console.log('\nFOUT: ' + slecht); process.exit(1); } else console.log('\nok');
