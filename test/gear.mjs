// Onderdelen die je ziet (gear.js): de code over het net, wat ongeldig is, wat de computer-sleeën dragen en dat het rekenwerk er niets van merkt. node test/gear.mjs
import { NO_GEAR, cleanGear, gearKey, gearCode, gearFromCode, botGear, SLED_KEEP, wearsHelmet, gearTint } from '../src/gear.js';
import { ITEMS, CATS, item } from '../src/shop.js';
import { buildWorld } from '../src/track.js';
import { createRace, gridRace, goRace, stepRace, KEYS } from '../src/sim.js';
import { T, S } from '../src/tune.js';
let fout = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FOUT ') + t); if (!c) fout++; };

// elk onderdeel van de winkel heeft een plek in de code, en de code komt heel terug
{ let n = 0, heen = 0;
  for (const s of ITEMS.filter((i) => i.cat === 'slee')) for (const b of ITEMS.filter((i) => i.cat === 'boots')) for (const h of ITEMS.filter((i) => i.cat === 'hoofd')) {
    const g = { slee: s.id, boots: b.id, hoofd: h.id }, c = gearCode(g), t = gearFromCode(c); n++; if (/^[0-3]{3}$/.test(c) && t && gearKey(t) === gearKey(g)) heen++; }
  ok(n === 64 && heen === 64, `alle ${n} combinaties uit de winkel gaan als drie cijfers over het net en komen heel terug`);
  ok(CATS.join() === 'slee,boots,hoofd,pak' && gearCode({ slee: 'slee2', boots: 'boot0', hoofd: 'hoofd3' }) === '203', 'volgorde van de cijfers: slee, boots, hoofd ("203")');
  const k = { slee: 'slee2', boots: 'boot0', hoofd: 'hoofd3', pak: 'pak1' };
  ok(gearCode(k) === '2031' && gearKey(gearFromCode('2031')) === gearKey(k) && gearFromCode('203').pak === 'pak0' && gearCode({ ...k, pak: 'pak0' }) === '203', 'kerstmanpak: een vierde cijfer, zonder pak blijven het er drie (oudere versies lezen dat nog)'); }
// rommel van een ander toestel
{ const rommel = [null, undefined, 7, '12', '1234', '9ab', '401', { slee: 'slee9' }, { slee: 'boot1', boots: 'slee1', hoofd: '<b>' }, { slee: 3 }];
  ok(rommel.every((x) => gearKey(cleanGear(x)) === gearKey(NO_GEAR)) && ['12', '1234', '9ab', '401', 7, null].every((x) => gearFromCode(x) === null), 'ongeldige onderdelen worden de gewone slee, muts en boots');
  ok(gearKey(cleanGear({ slee: 'slee1', boots: 'x', hoofd: 'hoofd2' })) === 'slee1boot0hoofd2pak0', 'wat wel klopt, blijft staan'); }
// computer-sleeën
{ const a = [...Array(11)].map((_, i) => botGear(i)), b = [...Array(11)].map((_, i) => botGear(i));
  ok(a.every((g, i) => gearKey(g) === gearKey(b[i]) && gearKey(cleanGear(g)) === gearKey(g)), 'computer-sleeën: elk toestel rekent hetzelfde uit (alleen uit het nummer)');
  const tel = (k) => a.filter((g) => !g[k].endsWith('0')).length, soorten = new Set(a.flatMap((g) => [g.slee, g.boots, g.hoofd]));
  ok(tel('slee') >= 2 && tel('slee') <= 8 && tel('hoofd') >= 2 && tel('hoofd') <= 8 && tel('boots') >= 2 && tel('boots') <= 8, `van de 11 hebben er ${tel('slee')} een andere slee, ${tel('hoofd')} een helm of bril, ${tel('boots')} andere boots`);
  ok(soorten.size >= 10, `in één veld zie je ${soorten.size} van de 12 onderdelen`);
  ok(a.some((g) => gearKey(g) === gearKey(NO_GEAR)) || a.filter((g) => g.slee === 'slee0').length >= 3, 'de houten slee blijft de gewoonste'); }
// de sim: wat je draagt verandert niets aan de rit
{ const W = buildWorld('flachau');
  const rnd = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rit = (anders) => { Math.random = rnd(5); const R = createRace(W, 11); if (anders) for (const r of R.racers) r.gear = { slee: 'slee3', boots: 'boot3', hoofd: 'hoofd1' }; gridRace(R); goRace(R);
    let t = 0; for (let i = 0; i < 120 * 45; i++) { stepRace(R, null, 1 / 120, T, { ...S, ai: 1 }, t); t += 1 / 120; } return { pos: R.racers.map((r) => r.s.toFixed(3) + '/' + r.d.toFixed(3)).join(' '), bots: R.racers.filter((r) => r !== R.player).map((r) => gearKey(r.gear)), speler: R.player.gear }; };
  let a, b; try { a = rit(false); b = rit(true); } catch (e) { a = { pos: 'fout: ' + e.message, bots: [] }; b = { pos: '' }; }
  ok(a.pos === b.pos && a.pos.length > 50, 'de sim: dezelfde race met andere onderdelen op elke slee loopt tot op de millimeter gelijk' + (a.pos === b.pos ? '' : ' — ' + a.pos.slice(0, 80)));
  ok(a.bots.length === 11 && a.bots.every((k, i) => k === gearKey(botGear(i))) && !a.speler, 'elke computer-slee krijgt bij het maken haar onderdelen; de speler krijgt de zijne van de winkel'); }
// vorm: wat van de houten slee blijft, wie een helm draagt, welke kleur
ok(SLED_KEEP.slee0.test('WoodDark') && !SLED_KEEP.slee1.test('WoodDark') && SLED_KEEP.slee1.test('Rope') && SLED_KEEP.slee2.test('Wood') && !SLED_KEEP.slee3.test('Steel'), 'het touw blijft altijd; de bob en de lichte slee vervangen het hout, de brede latten komen eronder');
ok(wearsHelmet({ hoofd: 'hoofd1' }) && wearsHelmet({ hoofd: 'hoofd2' }) && !wearsHelmet({ hoofd: 'hoofd3' }) && !wearsHelmet(NO_GEAR) && !wearsHelmet(null), 'een helm vervangt de muts, de skibril niet');
ok(gearTint('hoofd2', null) === '#d8322a' && gearTint('hoofd1', { muts: '#e8b54a' }) === '#2f74dc' && gearTint('hoofd2', { muts: '#23b26d' }) === '#23b26d', 'helm: de kleur van de kaart in de winkel, of de kleur die het kind voor zijn muts koos');
ok(gearTint('slee1', { slee: '#c98a4b' }) === '#d8322a' && gearTint('slee2', null) === '#3b7fd4' && gearTint('slee3', { slee: '#2f7de1' }) === '#2f7de1' && gearTint('boot2', { muts: '#23b26d' }) === '#ffffff', 'slee: rode bob, blauwe latten, gele lichte slee, of de sleekleur van het kind; boots houden hun eigen kleur');
ok(!KEYS.includes('gear') && KEYS.length === 24, `wat je draagt gaat niet mee in de ${KEYS.length} velden die 20 keer per seconde over het net gaan (alleen bij het binnenkomen en als het verandert)`);
ok(ITEMS.every((i) => i === item(i.id)) && ITEMS.filter((i) => i.prijs > 0).length === 9, 'negen onderdelen te koop, elk met een eigen vorm');
console.log(fout ? `\n${fout} FOUT` : '\nalles ok'); process.exit(fout ? 1 : 0);
