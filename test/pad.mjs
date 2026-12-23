// Het pad met sterren: de regels (pad.js, padoud.js, doelen.js, ladder.js, beker.js) en het samenvoegen van twee toestellen. node test/pad.mjs   (zonder browser, een tel)
let fout = 0; const ok = (v, wat) => { console.log(v ? 'ok   ' : 'FOUT ', wat); if (!v) fout++; }, bak = new Map();
globalThis.localStorage = { getItem: (k) => (bak.has(k) ? bak.get(k) : null), setItem: (k, v) => bak.set(k, String(v)), removeItem: (k) => bak.delete(k) };
const zet = (o) => { bak.clear(); for (const k in o) bak.set('sleerace.' + k, JSON.stringify(o[k])); }, lees = (k) => JSON.parse(bak.get('sleerace.' + k) || 'null');
const PAD = await import('../src/pad.js'), D = await import('../src/doelen.js'), BK = await import('../src/beker.js'), L = await import('../src/ladder.js'), { vanOud } = await import('../src/padoud.js'), { voegSamen } = await import('../src/voegsamen.js'), DAG = await import('../src/dag.js');
const P = PAD.PAD, bergen = BK.BERGEN.map((b) => b.id), sterren = (n) => { const o = {}; for (const p of BK.PISTES) { if (n <= 0) break; const k = Math.min(3, n); o[p] = [1, k > 1 ? 1 : 0, k > 2 ? 1 : 0]; n -= k; } return o; };

// het pad zelf
ok(P.every((q, i) => !i || q.n > P[i - 1].n), 'elke stap kost meer sterren dan de vorige'); ok(bergen.slice(1).every((id) => P.some((q) => q.id === id)) && !P.some((q) => q.id === bergen[0]), 'elke berg staat op het pad, behalve de eerste: die is er altijd');
const B = P.filter((q) => !q.modus && !q.munt), K = P.filter((q) => q.munt); ok(String(B.map((q) => q.id)) === String(bergen.slice(1)), 'de bergen gaan open in de volgorde van de kaart'); ok(P.every((q) => q.n % 3 === 0) && B.every((q, i) => q.n === (i + 1) * 6), 'makkelijk te onthouden: om de drie sterren iets nieuws, elke zes sterren een berg');
ok(P.filter((q) => q.n <= 72).length === 24, 'tot de Sterrenbeker is er om de drie sterren iets'); ok(K.length > 20 && K.every((q) => PAD.isKist(q.id)) && P[P.length - 1].n > BK.PISTES.length * 3 - 6 && P[P.length - 1].n <= BK.PISTES.length * 3, `daarna kisten tot je alles hebt (${K.length} kisten, samen ${K.reduce((n, q) => n + q.munt, 0)} munten)`);
ok(P.every((q, i) => q.n <= (1 + P.slice(0, i).filter((x) => !x.modus && !x.munt).length) * 7 || q.n > 70), 'met alleen podiums kom je er ook: hoogstens zeven sterren per berg die al open is');

// een nieuwe speler
zet({}); ok(vanOud((k) => lees(k.slice(9))) === null, 'nog nooit gespeeld: geen oude stand'); ok(!PAD.padOpen('beker', 0) && !BK.bergOpen('boer') && BK.bergOpen('sneeuw'), 'begint met één berg'); ok(BK.pisteOpen('boost') && !BK.pisteOpen('flachau') && !BK.pisteOpen('alm'), 'en met één piste');
BK.rijd('boost'); ok(BK.pisteOpen('flachau') && !BK.pisteOpen('bob'), 'een piste uitrijden opent de volgende'); ok(PAD.volgende(0).id === 'beker' && PAD.volgende(0).nog === 3, 'eerst komt BEKER, bij drie sterren');
let r = D.raceSter('boost', 2, 999); ok(String(r.nieuw) === '0' && D.totalStars() === 1, 'tweede: één ster'); r = D.raceSter('boost', 3, 999); ok(!r.nieuw.length, 'nog eens podium: niets nieuws'); r = D.raceSter('boost', 1, 999); ok(String(r.nieuw) === '1' && D.totalStars() === 2, 'winnen: de tweede');
r = D.raceSter('boost', 9, L.goudTijd('boost')); ok(String(r.nieuw) === '2' && D.totalStars() === 3 && !r.kroon, 'onder de gouden tijd: de derde, ook als je negende werd'); r = D.raceSter('boost', 9, L.baasTijd('boost')); ok(r.kroon && r.munt === L.KROON && !r.nieuw.length && D.totalStars() === 3, 'sneller dan de baas: een kroon en munten, geen vierde ster'); ok(!D.raceSter('boost', 1, L.baasTijd('boost') - 5).kroon, 'de kroon krijg je één keer');
r = D.raceSter('flachau', 1, 1); ok(String(r.nieuw) === '0,1,2' && r.kroon, 'winnen en razendsnel: alles in één keer'); ok(PAD.padOpen('beker', D.totalStars()) && BK.bergOpen('boer') && !BK.bergOpen('tover'), 'zes sterren: BEKER en de Boerenberg zijn open'); ok(BK.pisteOpen('alm') && !BK.pisteOpen('varken'), 'binnen de nieuwe berg weer piste per piste');
ok(String(PAD.nieuw(D.totalStars())) === 'beker,boer', 'twee dingen om te laten zien'); PAD.zag('beker', 'boer'); ok(!PAD.nieuw(D.totalStars()).length, 'en daarna niet meer');
for (const q of P) { zet({ doelen: sterren(q.n - 1) }); const dicht = !PAD.padOpen(q.id, D.totalStars()); zet({ doelen: sterren(q.n) }); ok(dicht && PAD.padOpen(q.id, D.totalStars()), `${q.id} gaat open bij ${q.n} sterren, niet eerder`); }

// VANDAAG op je tweede dag
zet({}); ok(!PAD.vandaagOpen(20261223) && !PAD.vandaagMorgen(20261223), 'VANDAAG is dicht zolang je niet reed'); PAD.eersteDag(20261223); ok(!PAD.vandaagOpen(20261223) && PAD.vandaagMorgen(20261223) && PAD.vandaagOpen(20261224), 'na je eerste race gaat het de volgende dag open'); PAD.eersteDag(20261225); ok(PAD.lees().d1 === 20261223, 'je eerste dag blijft je eerste dag');

// hulp: de eerste sterren gaan vlot, en wie blijft hangen krijgt een trager veld
zet({}); ok(PAD.mild('boost', 0) < PAD.mild('boost', 10) && PAD.mild('boost', 40) === 1, 'het veld begint mild en rijdt later voluit'); for (let i = 0; i < 9; i++) PAD.misTel('boost', false); ok(PAD.mild('boost', 40) < 1 && PAD.mild('boost', 0) === PAD.HULP.bodem, 'races zonder ster: stilletjes hulp, met een bodem'); PAD.misTel('boost', true); ok(PAD.mild('boost', 40) === 1, 'een nieuwe ster: de hulp stopt');

// wie al speelde voor het pad, verliest niets
const oud = (o) => { zet(o); return vanOud((k) => lees(k.slice(9))); };
let v = oud({ gereden: { boost: 1 } }); PAD.zet(v); ok(['boer', 'tover', 'woestijn', 'kermis', 'dino', 'ruimte'].every((b) => BK.bergOpen(b) && BK.cup(b).pistes.every(BK.pisteOpen)), 'oude speler: de zes bergen die altijd open waren, blijven helemaal open'); ok(['beker', 'vrij', 'feest', 'week'].every((m) => PAD.padOpen(m, 0)) && PAD.vandaagOpen(20260101), 'en alle manieren van spelen en VANDAAG'); ok(!BK.bergOpen('ijs') && !BK.pisteOpen('bob'), 'wat toen dicht was, gaat open met sterren');
v = oud({ gereden: { boost: 1 }, doelen: { boost: [1, 1, 1], flachau: [1, 0, 1] } }); PAD.zet(v); ok(BK.bergOpen('ijs'), 'oude speler met vijf sterren op de Sneeuwberg: de IJsberg blijft open'); ok(!PAD.nieuw(D.totalStars()).length, 'en hij krijgt geen rij schermen NIEUW');
v = oud({ gereden: { boost: 1 }, doelen: Object.fromEntries(BK.PISTES.slice(0, 14).map((p) => [p, [1, 1, 1]])) }); PAD.zet(v); ok(String(PAD.nieuw(D.totalStars())) === 'kist27,zwart,kist33,kist39,wereld', 'oude speler met 42 sterren: drie kisten staan klaar, en de twee bergen die nog dicht waren'); zet({ doelen: Object.fromEntries([...BK.cup('sneeuw').pistes, ...BK.cup('boer').pistes].map((p) => [p, [1, 1, 1]])) }); ok(BK.bergVol(BK.cup('sneeuw')) && BK.bergVol(BK.cup('boer')) && !BK.bergVol(BK.cup('tover')), 'en twee volle bergen');
ok(oud({ bekers: { sneeuw: 3 } }).berg.ijs === 1, 'oude speler met een podium in de beker: ook'); ok(oud({ doelen: Object.fromEntries(BK.PISTES.slice(0, 8).map((p) => [p, [1, 1, 1]])) }).ster === 1, 'met 24 sterren blijft de Sterrenbeker open');
zet({ doelen: { boost: [1, 1, 0] } }); ok(String(D.starsOf('boost')) === 'true,false,true', 'een oud pistedoel telt nu als de derde ster');

// twee toestellen, één speler
const a = { v: 1, berg: {}, zag: ['uitleg', 'beker'], mis: { boost: 4, alm: 1 }, d1: 20261224 }, b = { v: 1, oud: 1, berg: { boer: 2 }, zag: ['boer'], mis: { boost: 2 }, d1: 20261223 }, s = PAD.padSamen(a, b);
ok(s.oud === 1 && s.berg.boer === 2 && s.d1 === 20261223 && s.zag.length === 3 && s.mis.boost === 2 && !s.mis.alm, 'samenvoegen: wat ergens open is, blijft open'); ok(JSON.stringify(PAD.padSamen(a, null)) === JSON.stringify(a), 'met één kant blijft die staan');
const S1 = { 'sleerace.pad': JSON.stringify(a), 'sleerace.gereden': '{"boost":1}' }, S2 = { 'sleerace.gereden': '{"flachau":1}', 'sleerace.doelen': '{"flachau":[1,1,1]}' }, m = voegSamen(S1, S2, true), mp = JSON.parse(m['sleerace.pad']); ok(mp.oud === 1 && mp.berg.boer === 2, 'een oude kopie van je account, van voor het pad, telt als oude speler');

// de dagopdracht op één piste
zet({ gereden: { boost: 1 } }); let nietOpen = 0, gezien = 0; for (let i = 0; i < 400; i++) { bak.delete('sleerace.opdrachten'); for (const q of DAG.opdrachten(20261224 + i % 5)) if (q.id === 'doel') { gezien++; if (!BK.pisteOpen(q.w)) nietOpen++; } } ok(gezien > 10 && !nietOpen, `een opdracht op een piste is altijd een piste die open is (${gezien} keer gekozen)`);
zet({ opdrachten: { d: DAG.radDag(), q: [{ id: 'races', n: 5 }, { id: 'pad', n: 25 }, { id: 'doel', n: 1, w: 'boost' }] } }); const loon = DAG.opdrBetaal(); ok(loon.rijen.length === 3 && loon.kist && loon.munten === loon.rijen.reduce((n, x) => n + x[1], 0) + DAG.KIST, 'drie klaar: elk zijn munten, en 150 erbij'); ok(DAG.opdrBetaal() === null, 'en nooit twee keer');
console.log(fout ? fout + ' FOUT' : 'alles ok'); process.exit(fout ? 1 : 0);
