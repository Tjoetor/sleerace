// De dagelijkse laag zonder scherm: rad, opdrachten, en elke dagregel op een paar pistes uitrijden. node test/dag.mjs [regel,regel]
const opslag = {}; globalThis.localStorage = { getItem: (k) => (k in opslag ? opslag[k] : null), setItem: (k, v) => { opslag[k] = String(v); } };
const D = await import('../src/dag.js'), V = await import('../src/virtueel.js'), { TRACKS, buildWorld } = await import('../src/track.js'), { PISTES } = await import('../src/beker.js');
const { createRace, gridRace, goRace, stepRace, autopilot } = await import('../src/sim.js'), { T, S } = await import('../src/tune.js'), { gearTune } = await import('../src/shop.js');
let fout = 0; const ok = (g, txt) => { console.log((g ? 'ok    ' : 'FOUT  ') + txt); if (!g) fout++; };
if (!process.argv[2]) {
  ok(D.draaien() === 0 && D.radLaad(20261222) && !D.radLaad(20261222) && D.draaien() === 1, 'eerste race van de dag laadt het rad één keer op');
  ok(D.radLaad(20261225) && D.draaien() === 2, 'dagen overslaan kost niets: de draai blijft staan');
  const tel = {}; for (let i = 0; i < 20000; i++) { D.radExtra(); const k = D.radDraai(); tel[k] = (tel[k] || 0) + 1; }
  ok(D.VAKKEN.reduce((a, v) => a + v.kans, 0) === 100 && D.VAKKEN.every((v, k) => Math.abs(tel[k] / 200 - v.kans) < 1.2), 'kansen op het rad: ' + D.VAKKEN.map((v, k) => v.id + ' ' + (tel[k] / 200).toFixed(1) + '%').join(', '));
  ok(D.bonus('raket') > 0 && D.bonusGebruik('raket'), 'bonus gebruiken');
  const q = D.opdrachten(20261222); ok(q.length === 3 && new Set(q.map((x) => x.id)).size === 3, 'drie verschillende opdrachten: ' + q.map(D.opdrTekst).join(' | '));
  ok(JSON.stringify(D.opdrachten(20261224).map((x) => x.id)) === JSON.stringify(q.map((x) => x.id)), 'onafgewerkte opdrachten blijven staan');
  const te = D.createTeller(); let vriend = 0, langst = 0;
  for (let dag = 0; dag < 60; dag++) {
    const l = D.opdrachten(20270101 + dag); if (l.some((x) => x.id === 'daag' || x.id === 'duel')) vriend++; let r = 0;
    while (D.teHalen() < 3 && r < 60) { te.start(); for (const e of ['pad', 'pad', 'pad', 'pad', 'pad', 'ko', 'rakel', 'rakel2', 'rakel', 'geheim', 'rail', 'railtop', 'kortOk', 'item', 'item', 'boost', 'boost', 'veer', 'beuk', 'raak']) te.ev(e); te.einde({ finished: true, place: 1, of: 12, crashes: 0, topKmh: 175, jump: 95, record: true, dag: true, duel: true, berg: PISTES[0] && ['sneeuw', 'boer', 'tover', 'ijs', 'zwart', 'wereld'][r % 6] }); te.los('daag'); r++; }
    langst = Math.max(langst, r); const v = D.draaien(); const a = [0, 1, 2].map((k) => D.opdrHaal(k)); if (!a.every(Boolean) || !a[2].rad || D.draaien() !== v + 1) { ok(false, 'ophalen dag ' + dag + JSON.stringify(a)); break; }
  }
  ok(langst < 60, 'elke opdracht is haalbaar (hoogstens ' + langst + ' races in deze proef)'); ok(vriend > 20, 'op ' + vriend + ' van de 60 dagen is er een opdracht met een vriend');
  const wie = {}; for (let d = 0; d < 365; d++) { const x = new Date(2027, 0, 1 + d), k = V.dagKeuze(V.dagVan(x)); wie[k.p + k.r.id] = 1; } ok(Object.keys(wie).length > 250, 'een jaar piste van de dag: ' + Object.keys(wie).length + ' verschillende combinaties');
}
const welke = (process.argv[2] || V.REGELS.map((r) => r.id).join()).split(',');
for (const id of welke) {
  const r = V.regel(id), l = PISTES.filter((p) => !(r.niet || []).includes(p)), uit = [];
  for (const p of [l[(id.length * 5) % l.length], l[(id.length * 11 + 3) % l.length]]) {
    const { baan, w } = r; TRACKS['proef' + id + p] = { ...TRACKS[p], ...(w || {}), regel: r, course: baan ? baan(TRACKS[p].course) : TRACKS[p].course };
    const W = buildWorld('proef' + id + p), TT = r.mul ? gearTune(T, r.mul) : T, R = createRace(W, 3); gridRace(R); goRace(R); const s = R.player; let c = 0, i = 0;
    for (; i < 60 * 200 && !s.finished; i++) { stepRace(R, autopilot(s, W, TT, { nerve: 0.85 }), 1 / 60, TT, S, i / 60); for (const e of s.ev) if (e === 'crash' || e === 'fall') c++; }
    uit.push(`${p} ${s.finished ? s.time.toFixed(0) + 's' : 'NIET'} ${c} vallen`); if (!s.finished || c > 6) fout++;
  }
  console.log((uit.some((x) => /NIET/.test(x)) ? 'FOUT  ' : 'ok    ') + 'regel ' + id.padEnd(8) + uit.join(' · '));
}
console.log(fout ? fout + ' FOUT' : 'alles ok'); process.exit(fout ? 1 : 0);
