// De dagelijkse laag zonder scherm: rad, opdrachten, en elke dagregel op een paar pistes uitrijden. node test/dag.mjs [regel,regel]
const opslag = {}; globalThis.localStorage = { getItem: (k) => (k in opslag ? opslag[k] : null), setItem: (k, v) => { opslag[k] = String(v); } };
const D = await import('../src/dag.js'), V = await import('../src/virtueel.js'), { TRACKS, buildWorld } = await import('../src/track.js'), { PISTES, BERGEN } = await import('../src/beker.js');
const { createRace, gridRace, goRace, stepRace, autopilot } = await import('../src/sim.js'), { T, S } = await import('../src/tune.js'), { gearTune } = await import('../src/shop.js');
let fout = 0; const ok = (g, txt) => { console.log((g ? 'ok    ' : 'FOUT  ') + txt); if (!g) fout++; };
if (!process.argv[2]) {
  // het rad: elke dag één keer draaien, elke dag op rij één keer meer, een dag gemist = dag 1
  const dag = (n) => V.dagVan(new Date(2026, 11, 22 + n)), wis = () => { delete opslag['sleerace.rad']; delete opslag['sleerace.bonus']; };
  ok(D.radStand(dag(0)).dag === 1 && D.radKlaar(dag(0)) && D.maal(1) === 1, 'dag 1: het rad staat klaar, prijs ×1');
  let u = D.radDraai(0.05, dag(0)); ok(u && u.k === 0 && u.maal === 1 && !D.radKlaar(dag(0)) && D.radDraai(0.5, dag(0)) === null, 'gedraaid: vandaag kan het niet nog eens');
  const reeks = [1]; for (let n = 1; n < 16; n++) { const q = D.radStand(dag(n)); u = D.radDraai(0.3, dag(n)); reeks.push(u.maal); if (q.dag !== n + 1 || u.dag !== n + 1) ok(false, 'dag ' + (n + 1) + ' klopt niet: ' + JSON.stringify(q)); if (u.week !== (n === 6 ? 1 : n === 13 ? 2 : 0)) ok(false, 'volle week op dag ' + (n + 1) + ': ' + u.week); }
  ok(reeks.join() === '1,2,3,4,5,6,7,7,7,7,7,7,7,7,7,7', 'zestien dagen op rij, over oudjaar heen: ×' + reeks.join(' ×')); ok(D.radStand(dag(16)).weken === 2, 'op dag 7 en dag 14 een gouden stuk');
  let q0 = D.radStand(dag(17)); ok(q0.dag === 1 && q0.kwijt === 16 && q0.langst === 16 && q0.weken === 2, 'een dag gemist: terug naar dag 1 (langste reeks en gouden stukken blijven)');
  D.radGezien(); ok(D.radStand(dag(17)).kwijt === 0 && D.radStand(dag(18)).kwijt === 0 && D.radStand(dag(18)).dag === 1, 'dat je terug moest, zie je één keer'); u = D.radDraai(0.99, dag(18)); ok(u.dag === 1 && u.k === 7, 'en dan opnieuw vanaf dag 1');
  ok(!D.radKlaar(dag(17)) && D.radStand(dag(17)).dag === 1 && D.radKlaar(dag(19)) && D.radStand(dag(19)).dag === 2, 'klok een dag terug: gewoon wachten, niets kwijt');
  wis(); const tel = Array(8).fill(0), N = 40000; for (let i = 0; i < N; i++) { delete opslag['sleerace.rad']; tel[D.radDraai(Math.random(), dag(0)).k]++; } ok(tel.every((n) => Math.abs(n / N - 0.125) < 0.01), 'acht vakken, elk 12,5%: ' + tel.map((n) => (n / N * 100).toFixed(1)).join(' '));
  ok(D.RADEREN.length === 7 && D.RADEREN.every((r) => r.vak.length === 8 && r.vak.includes('kist') && r.vak.every((v) => typeof v === 'number' || D.PRIJS[v])), 'zeven raderen met acht vakken en overal een jackpot');
  const gem = (n) => { const v = D.radVan(n).vak; return Math.round(v.reduce((t, x) => t + (x === 'kist' ? D.JACKPOT : typeof x === 'number' ? x : 0), 0) / 8 * D.maal(n)); }; console.log('      gemiddeld aan munten per dag: ' + [1, 2, 3, 4, 5, 6, 7].map(gem).join(' ') + ' (week ' + [1, 2, 3, 4, 5, 6, 7].reduce((t, n) => t + gem(n), 0) + ')');
  wis(); D.radStand(dag(0)); for (let n = 0; n < 3; n++) D.radDraai(0, dag(n)); { const v = D.radVan(4).vak, k = v.indexOf('raket'), b0 = D.bonus('raket'); u = D.radDraai((k + 0.5) / 8, dag(3)); ok(u.soort === 'raket' && u.n === 4 && D.bonus('raket') === b0 + 4, 'raket op dag 4: vier races lang'); }
  ok(D.bonus('raket') > 0 && D.bonusGebruik('raket'), 'bonus gebruiken');
  const q = D.opdrachten(20261222); ok(q.length === 3 && new Set(q.map((x) => x.id)).size === 3, 'drie verschillende opdrachten: ' + q.map(D.opdrTekst).join(' | '));
  ok(JSON.stringify(D.opdrachten(20261224).map((x) => x.id)) === JSON.stringify(q.map((x) => x.id)), 'onafgewerkte opdrachten blijven staan');
  const te = D.createTeller(); let vriend = 0, langst = 0;
  for (let dag = 0; dag < 60; dag++) {
    const l = D.opdrachten(20270101 + dag), wil = l.reduce((n, q) => n + D.opdrPunten(q), 150); if (l.some((x) => x.id === 'daag' || x.id === 'duel')) vriend++; let r = 0, betaald = 0, kist = 0, klaar = 0; const loon = () => { const u = D.opdrBetaal(); if (u) { betaald += u.munten; kist += u.kist; klaar += u.rijen.length; } };
    while (klaar < 3 && r < 60) { te.start(); for (const e of ['pad', 'pad', 'pad', 'pad', 'pad', 'ko', 'rakel', 'rakel2', 'rakel', 'geheim', 'rail', 'railtop', 'kortOk', 'item', 'item', 'boost', 'boost', 'veer', 'beuk', 'raak', 'doel', 'sliert', 'sliert', 'sliert']) te.ev(e); te.einde({ finished: true, place: 1, of: 12, crashes: 0, topKmh: 175, jump: 95, reeks: 5, record: true, dag: true, duel: true, berg: BERGEN[r % BERGEN.length].id }); loon(); te.los('daag'); loon(); r++; }
    langst = Math.max(langst, r); if (betaald !== wil || kist !== 150) { ok(false, `dag ${dag}: ${betaald} munten in plaats van ${wil}, kist ${kist}`); break; }
  }
  ok(langst < 60, 'elke opdracht is haalbaar (hoogstens ' + langst + ' races in deze proef)'); ok(vriend > 20, 'op ' + vriend + ' van de 60 dagen is er een opdracht met een vriend'); ok(D.opdrBetaal() === null, 'elke opdracht betaalt één keer, meteen aan de finish, en 150 erbij voor de derde');
  const wie = {}; let stuk = ''; for (let d = 0; d < 365; d++) { const x = new Date(2027, 0, 1 + d), k = V.dagKeuze(V.dagVan(x)), q = TRACKS[k.id]; wie[k.p + (k.gast || '') + (k.gast ? '' : k.r.id)] = 1; if (!q || !q.course || !q.name || !q.regel || k.id.length > 24 || !/^[a-z0-9]+$/.test(k.id) || !V.isDag(k.id)) stuk += ' ' + k.id; } ok(Object.keys(wie).length > 360 && !stuk, 'een jaar piste van de dag: ' + Object.keys(wie).length + ' verschillende' + (stuk && ', maar fout:' + stuk));
  { const k = V.dagKeuze(20261225), m = V.dagKeuze(20261226); ok(!k.gast && m.gast === 'trex' && TRACKS[m.id].name === 'De T-rex in Parijs', 'tot en met Kerst een gewone piste met een gekke regel, vanaf 26 december een gemaakte: ' + TRACKS[m.id].name); }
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
