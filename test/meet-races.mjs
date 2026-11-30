// Meetscript (geen vaste test): N races per niveau; hoeveel computer-sleeën de shortcut halen, en plaats, items en treffers van de automaat-speler.
// Gebruik vanuit de repo-map: node test/meet-races.mjs 16
const root = process.cwd();
const { buildWorld } = await import(root + '/src/track.js');
const { createRace, gridRace, goRace, stepRace, useItem } = await import(root + '/src/sim.js');
const { T, S } = await import(root + '/src/tune.js');
const W = buildWorld(), N = +process.argv[2] || 16;
for (const lvl of [0, 1, 2]) {
  S.ai = lvl; let none = 0, all = 0, inn = 0, back = 0, hitsP = 0, itemsP = 0, rank = 0, tP = 0;
  for (let k = 0; k < N; k++) {
    const R = createRace(W); gridRace(R); goRace(R); let t = 0; const a = new Set(), b = new Set();
    while (t < 300 && !R.racers.every((r) => r.finished)) {
      stepRace(R, null, 1 / 120, T, S, t); t += 1 / 120;
      const p = R.player; if (p.item && p.itemT++ > 120) useItem(R, p, T);
      for (const r of R.racers) for (const ev of r.ev) { if (ev === 'shortcut' && r.ai) a.add(r.id); if (ev === 'back' && r.ai) b.add(r.id); if (r === p && ev === 'hit') hitsP++; if (r === p && ev === 'item') itemsP++; }
    }
    const ok = [...a].filter((i) => !b.has(i)).length; inn += a.size; back += b.size; if (!ok) none++; if (ok === a.size) all++; rank += R.player.rank; tP += R.player.time;
  }
  console.log(`niveau ${lvl}: per race ${(inn / N).toFixed(1)} computer-sleeën de shortcut in, ${(back / N).toFixed(1)} teruggezet; races waar niemand erdoor komt ${none}/${N}, waar iedereen erdoor komt ${all}/${N}; speler: plaats ${(rank / N).toFixed(1)}, ${(tP / N).toFixed(1)} s, ${(itemsP / N).toFixed(1)} items, ${(hitsP / N).toFixed(1)} keer geraakt`);
}
