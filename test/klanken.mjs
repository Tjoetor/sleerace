// Laadt elke piste de geluiden die je er hoort? (src/klanken.js) Een robot rijdt elke piste, met en zonder binnenweg; elk geluid dat onderweg klinkt, moet bij de gewone geluiden staan of bij die piste.
//   node test/klanken.mjs [k/n] [piste,piste,...]     de honderd pistes (in zes delen ±40 s per deel)
//   node test/klanken.mjs dagen [k/n]                 gemaakte pistes van de dag, om de veertien dagen één
// Mist er één, dan hoor je de eerste keer het oude geluid. Los op met een woord uit de wereld van die piste in BIJ (src/klanken.js).
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
const { buildWorld } = await import('../src/track.js'), { createRace, gridRace, goRace, stepRace, autopilot } = await import('../src/sim.js'), { T, S } = await import('../src/tune.js');
const { BERGEN } = await import('../src/beker.js'), { GELUID } = await import('../src/geluidlijst.js'), { ALTIJD, klankenVan } = await import('../src/klanken.js'), { rnd, metSlierten } = await import('./balans/kind.mjs');
const { SFX_ALIAS } = await import('../src/sound.js');
const arg = process.argv.slice(2), dagen = arg[0] === 'dagen'; if (dagen) arg.shift();
const [k, n] = (arg[0] || '1/1').split('/').map(Number), wel = arg[1] ? arg[1].split(',') : null, VAST = new Set(ALTIJD), DT = 1 / 60;
let lijst = BERGEN.flatMap((b) => b.pistes);
if (dagen) {
  const { gemaakt } = await import('../src/pistemaker-dagen.js'); lijst = []; let i = 0;
  [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31].forEach((d, m) => { for (let q = 1; q <= d; q++) { const md = (m + 1) * 100 + q, x = i++ % 14 === 0 && gemaakt(20270000 + md); if (x) lijst.push('d27' + String(md).padStart(4, '0') + x); } });
}
let mis = 0, som = 0, meest = [0, ''];
// de spreekgeluidjes (toeters, dieren, bazen) kennen enkel deze klinkers; een andere letter geeft een fout zodra je toetert
if (k === 1) {
  const { readdirSync, readFileSync } = await import('node:fs'), map = new URL('../src/', import.meta.url), bron = Object.fromEntries(readdirSync(map).filter((f) => f.endsWith('.js')).map((f) => [f, readFileSync(new URL(f, map), 'utf8')]));
  const kent = new Set(/const VOW = \{([^}]*)\}/.exec(bron['sound.js'])[1].match(/\w+(?=: \[)/g)); let n = 0;
  for (const [f, x] of Object.entries(bron)) for (const m of x.matchAll(/syl\([^;]*?\[((?:'\w+'(?:, ?)?)+)\]/g)) { n++; const fout = m[1].match(/\w+/g).filter((v) => !kent.has(v)); if (fout.length) { mis++; console.log('FOUT', f, 'onbekende klinker', fout.join(' '), 'in', m[0].slice(0, 90)); } }
  console.log(`${mis ? 'FOUT' : 'ok  '} ${n} spreekgeluidjes, klinkers ${[...kent].join(' ')}`);
}
for (const id of wel || lijst.filter((_, i) => i % n === k - 1)) {
  Math.random = rnd(77); const W = metSlierten(buildWorld(id)), hoor = new Set();
  for (const [zaad, kort] of [[1, false], [2, true]]) {
    const R = createRace(W, zaad); gridRace(R); goRace(R); const p = R.player;
    for (let i = 0; i < 60 * 200 && !p.finished; i++) { stepRace(R, autopilot(p, W, T, { nerve: 0.5 + zaad * 0.15, shortcut: kort }), DT, T, S, i * DT); for (const r of R.racers) for (const e of r.ev) { hoor.add(e); if (r.dierS) hoor.add('dier:' + r.dierS); if (r.velS) hoor.add('dier:' + r.velS); } }
  }
  const er = klankenVan(W, SFX_ALIAS), weg = [...hoor].map((x) => SFX_ALIAS[x] || x).filter((x) => x in GELUID && !VAST.has(x) && !er.has(x)); som += er.size; if (er.size > meest[0]) meest = [er.size, id];
  if (weg.length) { mis++; console.log('x   ' + id + ' laadt niet: ' + weg.join(' ')); }
}
const aantal = wel ? wel.length : lijst.filter((_, i) => i % n === k - 1).length;
console.log(`${mis ? 'x  ' : 'ok '} ${aantal} pistes, ${VAST.size} gewone geluiden en gemiddeld ${(som / aantal).toFixed(1)} per piste (hoogstens ${meest.join(' op ')}), ${mis} met een geluid te weinig`);
process.exit(mis ? 1 : 0);
