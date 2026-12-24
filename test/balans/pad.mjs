// Het pad met sterren (src/pad.js) nameten: hoeveel races duurt het voor er iets opengaat, voor een kind en voor een goede rijder?
//   1. node test/balans/pad.mjs meet 1/3 [ritten]   (en 2/3, 3/3 ernaast)  rijdt echte races op elke piste, tegen het gewone veld en tegen het mildste veld -> /tmp/padkans-*.json
//   2. node test/balans/pad.mjs loop ['{"beker":3,"boer":6}']              speelt 300 spelers na met die kansen, met de getallen uit pad.js (of met andere, om te proberen)
//   3. node test/balans/pad.mjs goud                                       zet de gouden tijden (de derde ster) in src/tijden.js op kindermaat: van de ritten van een kind van 9 en een goede rijder samen haalt een op de vijf ze, en hoogstens een op de drie. Een ster die je al had, blijft (ze staat bewaard)
// Een speler rijdt eerst wat nieuw is (de nieuwste berg eerst) en daarna opnieuw waar nog een ster te halen valt. Beker, vrij en feest tellen niet mee: alleen RACE geeft sterren.
import fs from 'node:fs';
globalThis.localStorage = { getItem() { return null; }, setItem() {} };
const { buildWorld } = await import('../../src/track.js'), { createRace, gridRace, goRace, stepRace, useItem } = await import('../../src/sim.js'), { T, S } = await import('../../src/tune.js');
const { kid, PROF, rnd, metSlierten } = await import('./kind.mjs'), BK = await import('../../src/beker.js'), { TIJDEN } = await import('../../src/tijden.js'), { PAD, HULP } = await import('../../src/pad.js');
const DT = 1 / 60, [, , soort, arg, meer] = process.argv, VELD = [HULP.bodem, 1], profs = ['kind6', 'kind9', 'net'];
if (soort === 'meet') {
  const [k, n] = (arg || '1/1').split('/').map(Number), N = Number(meer) || 6, uit = {}, ids = BK.PISTES.filter((_, i) => i % n === k - 1);
  for (const id of ids) {
    const W = metSlierten(buildWorld(id)), vroeg = BK.PISTES.indexOf(id) < 28; uit[id] = {};
    for (const pr of profs) if (vroeg || pr !== 'kind6') uit[id][pr] = VELD.map((mild) => Array.from({ length: N }, (_, s) => {
      const oud = Math.random; Math.random = rnd(s * 131 + 7); const R = createRace(W, 11 + s), p = R.player; R.mild = mild; gridRace(R); goRace(R); const inp = kid(PROF[pr], s + 1); let t = 0, it = 0;
      while (!p.finished && t < 260) { stepRace(R, inp(p, W, T, t, DT), DT, T, S, t); t += DT; if (p.item && ++it > 60) { useItem(R, p, T); it = 0; } }
      Math.random = oud; return [p.finished ? p.rank : 12, p.finished ? +p.time.toFixed(1) : 999];
    }));
    fs.writeFileSync(`/tmp/padkans-${k}.json`, JSON.stringify(uit));
  }
  console.log('klaar', k, ids.length);
} else if (soort === 'goud') {
  const D = {}, uit = []; for (const f of fs.readdirSync('/tmp').filter((x) => /^padkans-\d+\.json$/.test(x))) Object.assign(D, JSON.parse(fs.readFileSync('/tmp/' + f)));
  let src = fs.readFileSync(new URL('../../src/tijden.js', import.meta.url), 'utf8');
  for (const p of BK.PISTES) {
    const [b, z, g, baas] = TIJDEN[p], l = ['kind9', 'net'].flatMap((pr) => ((D[p] || {})[pr] || []).flat().map((r) => r[1])).sort((x, y) => x - y); if (!l.length) continue;
    const kw = (f) => l[Math.ceil(l.length * f) - 1], half = (x) => Math.ceil(x * 2 - 0.01) / 2, kans = (x) => Math.round(l.filter((t) => t <= x + 0.04).length / l.length * 100);
    const n = kans(g) < 20 ? Math.max(g, Math.min(half(Math.min(kw(0.2), g * 1.06)), z - 0.5)) : kans(g) > 34 ? Math.min(g, Math.max(half(kw(0.34)), half(baas + 1))) : g;
    if (n !== g) { const was = `  ${p}: [${b}, ${z}, ${g}, ${baas}],`; if (!src.includes(was)) throw new Error(p); src = src.replace(was, `  ${p}: [${b}, ${z}, ${n}, ${baas}],`); } uit.push(`${p} ${g}${n !== g ? '>' + n : ''} ${kans(g)}>${kans(n)}%`);
  }
  fs.writeFileSync(new URL('../../src/tijden.js', import.meta.url), src); console.log(uit.join('\n'));
} else {
  const D = {}, eigen = arg ? JSON.parse(arg) : {}, P = PAD.map((q) => ({ ...q, n: eigen[q.id] ?? q.n })).sort((a, b) => a.n - b.n), nodig = Object.fromEntries(P.map((q) => [q.id, q.n]));
  for (const f of fs.readdirSync('/tmp').filter((x) => /^padkans-\d+\.json$/.test(x))) Object.assign(D, JSON.parse(fs.readFileSync('/tmp/' + f)));
  const goud = (id, t) => t <= TIJDEN[id][2] + 0.04, pc = (l, f) => Math.round(l.filter(f).length / Math.max(1, l.length) * 100);
  for (const pr of profs) for (const v of [1, 0]) { const l = BK.PISTES.flatMap((p) => ((D[p] || {})[pr] || [])[v] || []), g = BK.PISTES.flatMap((p) => (((D[p] || {})[pr] || [])[v] || []).map((r) => goud(p, r[1]))); if (l.length) console.log(pr.padEnd(6), 'veld', VELD[v], `${l.length} races: podium ${pc(l, (r) => r[0] <= 3)}%  winst ${pc(l, (r) => r[0] === 1)}%  goud ${pc(g, (x) => x)}%`); }
  for (const c of BK.BERGEN) console.log('  ' + c.id.padEnd(9), profs.map((pr) => { const l = c.pistes.flatMap((p) => (((D[p] || {})[pr] || [])[1] || []).map((r) => [r[0], goud(p, r[1])])); return l.length ? `${pr} ${pc(l, (r) => r[0] <= 3)}/${pc(l, (r) => r[0] === 1)}/${pc(l, (r) => r[1])}` : ''; }).join('   '));
  for (const pr of profs) {
    // zes ritten per piste is weinig: nul keer winnen op zes betekent niet dat het nooit lukt. Daarom telt bij elke piste ook voor een deel mee wat deze rijder op alle pistes samen haalt
    const alle = VELD.map((_, v) => BK.PISTES.flatMap((p) => (((D[p] || {})[pr] || [])[v] || []).map((r) => [r[0], goud(p, r[1])]))), hoe = (p, v, R) => { const l = ((D[p] || {})[pr] || [])[v] || []; if (l.length && R() < l.length / (l.length + 3)) { const r = l[Math.floor(R() * l.length)]; return [r[0], goud(p, r[1])]; } return alle[v][Math.floor(R() * alle[v].length)]; };
    const N = 300, uit = P.map(() => []), leeg = [];
    for (let k = 0; k < N; k++) {
      const R = rnd(k + 1), st = {}, ger = {}, mis = {}; let tot = 0, laatst = 0, droog = 0;
      for (let races = 0; races <= 700; races++) {
        P.forEach((q, i) => { if (tot >= q.n && uit[i][k] == null) { uit[i][k] = races; } });
        const open = BK.BERGEN.filter((c, i) => i === 0 || tot >= nodig[c.id]), kan = (x) => !!BK.PISTES.includes(x); let p = '';
        for (const c of [...open].reverse()) { p = c.pistes.find((x, i) => !ger[x] && (i === 0 || ger[c.pistes[i - 1]]) && kan(x)); if (p) break; }
        if (!p) { const l = open.flatMap((c) => c.pistes).filter((x) => kan(x) && (st[x] || [0, 0, 0]).includes(0)); if (!l.length) break; const m = Math.min(...l.map((x) => (st[x] || []).filter(Boolean).length)), l2 = l.filter((x) => (st[x] || []).filter(Boolean).length === m); p = l2[Math.floor(R() * l2.length)]; }
        const mild = Math.max(HULP.bodem, (HULP.start.find(([n]) => tot < n) || [0, 1])[1] - HULP.stap * Math.min(HULP.max, mis[p] | 0)), v = R() < (1 - mild) / (1 - HULP.bodem) ? 0 : 1, r = hoe(p, v, R), s = st[p] = st[p] || [0, 0, 0], was = tot;
        ger[p] = 1; if (r[0] <= 3) s[0] = 1; if (r[0] === 1) s[1] = 1; if (r[1]) s[2] = 1; tot = Object.values(st).reduce((a, x) => a + x[0] + x[1] + x[2], 0); mis[p] = tot > was ? 0 : (mis[p] | 0) + 1;
        if (races < 60) { droog = tot > was ? 0 : droog + 1; laatst = Math.max(laatst, droog); }
      }
      leeg.push(laatst);
    }
    const med = (l, f = 0.5) => Array.from({ length: N }, (_, i) => l[i] ?? 999).sort((a, b) => a - b)[Math.floor(N * f)];
    console.log(pr.padEnd(6), P.map((q, i) => `${q.id} ${q.n}★ ${med(uit[i])}(${med(uit[i], 0.9)})`).join('  '), '| langst zonder ster in de eerste 60 races:', med(leeg));
  }
}
