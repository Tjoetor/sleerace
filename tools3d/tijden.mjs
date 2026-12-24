// De tijdladder van elke piste: brons, zilver, goud en de tijd van de baas van die berg, met zijn rit erbij (die rijdt als spookslee mee).
//   node tools3d/tijden.mjs [deel/van] [piste ...]   rijdt en bewaart per piste docs/assets/tijd/<piste>.json; een tweede keer doet enkel wat nog ontbreekt (of wat je noemt)
//   node tools3d/tijden.mjs behoud [deel/van] [piste ...]   rijdt opnieuw nadat de regels veranderden, maar maakt niets moeilijker: wie een medaille of een kroon had, houdt die
//   node tools3d/tijden.mjs schrijf                  zet alle tijden bij elkaar in src/tijden.js
// Gemeten met de rijders van test/balans/kind.mjs, in een gewone race met het hele veld. Ze passen bij echte tijden (22 dec): Blauwe Boostbaan, handige rijder 92 tot 93 s, twee echte spelers 90,5 en 92,0 s.
import fs from 'node:fs';
globalThis.localStorage = { getItem() { return null; }, setItem() {} };
const { buildWorld } = await import('../src/track.js'); const { createRace, gridRace, goRace, stepRace, useItem } = await import('../src/sim.js'); const { T, S } = await import('../src/tune.js');
const { createSpook } = await import('../src/spook.js'); const { kid, PROF, rnd, metSlierten } = await import('../test/balans/kind.mjs'); const BK = await import('../src/beker.js');
const DT = 1 / 60, MAP = new URL('../docs/assets/tijd/', import.meta.url).pathname, arg = process.argv.slice(2), half = (l) => l[Math.floor(l.length / 2)], rond = (x) => Math.round(x * 2) / 2;
// één rit in het volle veld; geeft de tijd, het aantal vallen en de opgenomen rit
export function rit(id, prof, seed) {
  const W = metSlierten(buildWorld(id)), rij = kid(prof, seed), oud = Math.random; Math.random = rnd(seed * 977 + 13); let bewaard = null, it = 0, val = 0, i = 0;
  const R = createRace(W), p = R.player, sp = createSpook(W, { getItem: () => null, setItem: (k, v) => { bewaard = v; } }); gridRace(R); goRace(R); sp.start(false, true);
  for (; i < 60 * 260 && !p.finished; i++) {
    const a = rij(p, W, T, i * DT, DT); if (p.item) { if ((it += DT) > 1.2) useItem(R, p, T); } else it = 0;
    stepRace(R, a, DT, T, S, i * DT); sp.step(p); for (const e of p.ev) if (e === 'crash' || e === 'fall' || e === 'ravine' || e === 'buried') val++;
  }
  Math.random = oud; sp.finish(p, true); return { t: p.finished ? p.time : 999, val, g: bewaard };
}
const reeks = (id, naam, n, extra = {}) => Array.from({ length: n }, (_, k) => rit(id, { ...PROF[naam], ...extra }, k + 1)).sort((a, b) => a.t - b.t);
export function meet(id) {
  // de baas rijdt een schone, snelle rit: uit alle ritten van de handige rijder en de topspelers (met en zonder binnenweg) die zonder vallen beneden kwamen, die op een derde van de rij
  const slip = reeks(id, 'slip', 5), top = [...slip, ...reeks(id, 'slip3', 4), ...reeks(id, 'slip3', 4, { shortcut: true })].filter((x) => x.t < 900 && x.g).sort((a, b) => a.val - b.val || a.t - b.t);
  const schoon = top.filter((x) => !x.val), rij = schoon.length > 2 ? schoon : top.slice(0, 4), baas = rij[Math.floor(rij.length * 0.3)];
  const goud = half(slip).t, zilver = half(reeks(id, 'kind9', 4)).t, brons = half(reeks(id, 'kind6', 4)).t;
  const g = rond(Math.max(goud, baas.t * 1.025)), z = rond(Math.max(zilver, g * 1.05)), b = rond(Math.max(brons * 1.08, z * 1.07));
  return { t: [b, z, g, +baas.t.toFixed(2)], g: JSON.parse(baas.g), ruw: [brons, zilver, goud, ...top.map((x) => x.t)].map((x) => +x.toFixed(1)), vallen: top.reduce((a, x) => a + x.val, 0), top };
}
// Opnieuw rijden na een andere regel (23 dec: sprongen minder ver, de lawine opnieuw). Scheelt het weinig, dan worden de tijden enkel ruimer en is de nieuwe rit van de baas
// de schone rit die het dichtst boven zijn oude tijd uitkomt. Is een piste echt sneller geworden (de gouden tijd meer dan 4% lager), dan krijgt ze een nieuwe ladder.
// Een medaille of een kroon die je al had, blijft (sleerace.medailles bewaart de hoogste trede).
export function meetBehoud(id, oud) {
  const m = meet(id), [b0, z0, g0, t0] = oud; if (m.t[2] < g0 * 0.96) return { ...m, nieuw: true };
  const alle = m.top, kies = () => alle.filter((x) => !x.val && x.t >= t0 - 0.02).sort((a, b) => a.t - b.t)[0];
  for (let k = 6; k < 18 && !(kies() && kies().t < t0 + 1.2); k++) for (const n of ['slip', 'slip3']) { const x = rit(id, PROF[n], k); if (x.t < 900 && x.g) alle.push(x); }
  const baas = kies() || alle.filter((x) => x.t >= t0 - 0.02).sort((a, b) => a.val - b.val || a.t - b.t)[0] || [...alle].sort((a, b) => b.t - a.t)[0], T0 = Math.max(t0, baas.t), g = rond(Math.max(g0, Math.min(m.t[2], g0 * 1.06), T0 * 1.01)), z = rond(Math.max(z0, g * 1.05)), b = rond(Math.max(b0, z * 1.07));
  return { t: [b, z, g, +T0.toFixed(2)], g: JSON.parse(baas.g), ruw: [t0, baas.t, m.t[2], alle.length].map((x) => +x.toFixed(1)), vallen: baas.val };
}
if (arg[0] === 'schrijf') {
  const uit = BK.PISTES.map((id) => { try { return [id, JSON.parse(fs.readFileSync(MAP + id + '.json', 'utf8')).l]; } catch (e) { console.log('ontbreekt:', id); return null; } }).filter(Boolean);
  fs.writeFileSync(new URL('../src/tijden.js', import.meta.url), `// GEMAAKT door tools3d/tijden.mjs, niet met de hand aanpassen. Per piste: [brons, zilver, goud, de tijd van de baas] in seconden; de rit van de baas staat in assets/tijd/<piste>.json\nexport const TIJDEN = {\n${uit.map(([id, l]) => `  ${id}: [${l.join(', ')}],`).join('\n')}\n};\n`); console.log(uit.length, 'pistes geschreven');
} else {
  fs.mkdirSync(MAP, { recursive: true }); const [k, n] = (arg.find((a) => /^\d+\/\d+$/.test(a)) || '1/1').split('/').map(Number), wil = arg.filter((a) => BK.PISTES.includes(a)), behoud = arg[0] === 'behoud', { TIJDEN } = await import('../src/tijden.js');
  for (const id of (wil.length ? wil : BK.PISTES).filter((_, i) => i % n === k - 1)) {
    if (!behoud && !wil.length && fs.existsSync(MAP + id + '.json')) continue;
    const t0 = Date.now(), m = behoud && TIJDEN[id] ? meetBehoud(id, TIJDEN[id]) : meet(id); fs.writeFileSync(MAP + id + '.json', JSON.stringify({ l: m.t, g: m.g }));
    console.log(id.padEnd(9), (behoud ? (TIJDEN[id] || []).join(' / ') + ' -> ' : '') + m.t.join(' / ').padEnd(28), m.nieuw ? 'NIEUWE LADDER' : '', 'gemeten', m.ruw.join(' '), 'vallen', m.vallen, Math.round((Date.now() - t0) / 1000) + ' s', Math.round(JSON.stringify(m.g).length / 1000) + ' KB');
  }
}
