// Het gewone pad volgen (src/padkeuze.js): gaat alles behalve de eerste berg op slot, blijft dat zo met een tweede toestel, en komt met 'alles open' alles terug?
//   node test/padkeuze.mjs      (1 s)
const D = {}; globalThis.localStorage = { getItem: (k) => (k in D ? D[k] : null), setItem: (k, v) => { D[k] = String(v); }, removeItem: (k) => { delete D[k]; } };
const { volg, keuzeVan } = await import('../src/padkeuze.js'), { voegSamen, padOpenen } = await import('../src/voegsamen.js'), BK = await import('../src/beker.js'), PAD = await import('../src/pad.js'), { totalStars } = await import('../src/doelen.js');
let fout = 0; const ok = (x, z) => { console.log(x ? 'ok   ' : 'FOUT ', z); if (!x) fout++; };
const laad = (o) => { for (const k in D) delete D[k]; Object.assign(D, o); }, J = JSON.stringify, G = (k) => JSON.parse(D[k] || 'null');
const eerste = BK.BERGEN[0], [p1, p2, p3, p4] = eerste.pistes, l = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => ['sleerace.' + k, typeof v === 'string' ? v : J(v)]));
// een oude speler: vier pistes van de eerste berg (één enkel als beste tijd), en hier en daar iets op andere bergen
const oud = l({ gereden: { [p1]: 1, [p2]: 1, mars: 1, alm: 1, goudalm: 1 }, records2: { [p1]: 90, [p3]: 91, mars: 80, kerst: 88 }, doelen: { [p1]: [1, 1, 0], [p2]: [1, 0, 0], mars: [1, 1, 1], alm: [1, 0, 0] }, bazen: { boer: 1 }, bekers: { sneeuw: 2, tover: 1 },
  beker: { cup: 'tover', i: 2, pts: {}, done: 1, last: [] }, goudberg: { boer: 1 }, medailles: { mars: 4, [p2]: 2 }, pad: { v: 1, oud: 1, ster: 1, berg: { boer: 2, tover: 2, ruimte: 2, ijs: 1 }, zag: ['boer', 'tover', 'ruimte', 'truc', 'vol-boer'], mis: {} }, prijzen: { won: { x: 1 }, n: {}, p: [] }, 'winkel.gast': { v: 1, n: 500 } });
laad(oud); ok(BK.pisteOpen('mars') && BK.pisteOpen('alm') && BK.pisteOpen('kerst') && !BK.pisteOpen('vulkaan'), 'vooraf: open en gesloten door elkaar');
const na = volg(oud, 1000); laad(na);
const open = () => BK.PISTES.filter(BK.pisteOpen);
ok(J(open()) === J([p1, p2, p3, p4]), 'na volgen: enkel het pad op de eerste berg: ' + open().join(' ')); ok(totalStars() === 3, 'drie sterren over: ' + totalStars());
ok(PAD.padOpen('beker', totalStars()) && !PAD.padOpen('vrij', totalStars()) && !PAD.padOpen('ster', totalStars()) && !BK.bergOpen('boer'), 'beker open (3 sterren), de Boerenberg en de rest nog dicht');
ok(PAD.vandaagOpen(20261225) && !PAD.nieuw(totalStars()).length, 'VANDAAG blijft open, en geen oud nieuws op het scherm'); ok(BK.volgendNieuw(p1) === p4, 'de grote knop: ' + BK.volgendNieuw(p1));
ok(G('sleerace.records2').mars === 80 && D['sleerace.winkel.gast'] === oud['sleerace.winkel.gast'] && D['sleerace.prijzen'] === oud['sleerace.prijzen'], 'beste tijden, munten en prijzen blijven'); ok(G('sleerace.beker') === null, 'de beker van een andere berg loopt niet verder'); ok(J(volg(na, 1000)) !== '' && J(Object.keys(JSON.parse(na['sleerace.padwas'])).sort()) === J(['sleerace.bazen', 'sleerace.bekers', 'sleerace.doelen', 'sleerace.gereden', 'sleerace.goudberg', 'sleerace.medailles']), 'wat op slot ging, is bewaard');
// een tweede toestel met de oude stand, in beide richtingen, ook met een oude versie van het spel die de keuze niet kent
for (const [a, b, z] of [[na, oud, 'dit toestel koos'], [oud, na, 'het andere koos'], [na, volg(oud, 1000), 'allebei gekozen']]) { const s = voegSamen(a, b, true); laad(s); ok(J(open()) === J([p1, p2, p3, p4]) && totalStars() === 3 && keuzeVan(s)[1] === 'volg' && !!s['sleerace.padwas'], `samen met een tweede toestel (${z}): het pad blijft`); }
// verder rijden: de volgende ster opent wat ze moet openen, ook na samenvoegen met een oude kopie
laad(na); BK.rijd(p4); const d = G('sleerace.doelen'); d[p4] = [1, 1, 1]; D['sleerace.doelen'] = J(d); const verder = voegSamen({ ...D }, oud, false); laad(verder); ok(BK.bergOpen('boer') && open().length === 6 && BK.pisteOpen(eerste.pistes[4]) && open().includes('alm'), 'zes sterren: de Boerenberg gaat open met haar eerste piste: ' + open().join(' ')); ok(PAD.nieuw(totalStars()).includes('boer'), 'en je ziet haar opengaan');
// en terug: alles open, met wat er was en wat erbij kwam
const terug = padOpenen(verder, 2000); laad(terug); ok(open().length === BK.PISTES.length && BK.baasWinst('boer') === 1 && totalStars() === 10, `alles open: ${open().length} pistes, ${totalStars()} sterren`); ok(!terug['sleerace.padwas'], 'niets meer opzij');
const s2 = voegSamen(terug, verder, true); laad(s2); ok(open().length === BK.PISTES.length && totalStars() === 10 && keuzeVan(s2)[1] === 'open', 'samen met een toestel dat het pad nog volgde: alles blijft open'); const s3 = voegSamen(verder, terug, true); laad(s3); ok(open().length === BK.PISTES.length && totalStars() === 10, 'en omgekeerd');
// wie nooit koos, merkt niets
const s4 = voegSamen(oud, oud, true); laad(s4); ok(BK.pisteOpen('mars') && !PAD.volgtPad() && !s4['sleerace.padwas'], 'andere spelers: niets verandert');
console.log(fout ? fout + ' FOUTEN' : 'alles ok'); process.exit(fout ? 1 : 0);
