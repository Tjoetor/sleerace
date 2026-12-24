// Trillen (haptics.js): waar het kan, wat een gebeurtenis wordt, en de grenzen (80 ms rust, hoogstens 6 per seconde, de zwaarste wint).
// Onderaan rijdt een rijder elke piste uit en tellen we hoe vaak het trilt: te veel voelt als lawaai. node test/tril.mjs [k/n]
import { hapticOut, createHaptics, landKind, WEIGHT, VIB, GAP, PER_S } from '../src/haptics.js';
import { buildWorld, TRACK_IDS, TRACKS } from '../src/track.js';
import { createRace, gridRace, goRace, stepRace } from '../src/sim.js';
import { T, S, SET_DEFAULTS } from '../src/tune.js';
import { metSlierten } from './balans/kind.mjs';
const [K, N] = (process.argv[2] || '1/1').split('/').map(Number);   // de ritten in stukken
let fout = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FOUT ') + t); if (!c) fout++; };

// ---- waar het kan
{ const iphone = { navigator: { maxTouchPoints: 5 } }, pc = { navigator: { maxTouchPoints: 0, vibrate() { return true; } } };
  const vib = []; const android = { navigator: { maxTouchPoints: 5, vibrate(p) { vib.push(p); return true; } } };
  const nat = []; const app = { Capacitor: { nativePromise(p, m, o) { nat.push([p, m, o]); return Promise.resolve(); }, PluginHeaders: [{ name: 'CapacitorHttp' }, { name: 'Haptics' }] }, navigator: { maxTouchPoints: 5 } };
  const appZonder = { Capacitor: { nativePromise() { return Promise.resolve(); }, PluginHeaders: [{ name: 'CapacitorHttp' }] }, navigator: { maxTouchPoints: 5 } };
  ok(hapticOut(iphone) === null && hapticOut(pc) === null && hapticOut({}) === null && hapticOut(appZonder) === null, 'Safari op iPhone en iPad, een computer, en de app zonder plugin: geen trillen (en geen fout)');
  const a = hapticOut(android); for (const k of ['tik', 'bonk', 'boem', 'goed']) a.fire(k);
  ok(a.soort === 'web' && JSON.stringify(vib) === JSON.stringify([10, 25, 50, [15, 60, 30]]) && VIB.tik === 10, 'Android in de browser: navigator.vibrate met 10, 25, 50 ms en kort-stil-langer voor "goed"');
  const n = hapticOut(app); for (const k of ['tik', 'bonk', 'boem', 'goed']) n.fire(k);
  ok(n.soort === 'app' && JSON.stringify(nat) === JSON.stringify([['Haptics', 'impact', { style: 'LIGHT' }], ['Haptics', 'impact', { style: 'MEDIUM' }], ['Haptics', 'impact', { style: 'HEAVY' }], ['Haptics', 'notification', { type: 'SUCCESS' }]]),
    'de app: Haptics impact licht, middel, zwaar en notification success');
  const ipadApp = { Capacitor: app.Capacitor, navigator: { maxTouchPoints: 5, userAgent: 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)' } }, ipadApp2 = { Capacitor: app.Capacitor, navigator: { maxTouchPoints: 5, platform: 'MacIntel', userAgent: 'Macintosh' } };
  ok(hapticOut(ipadApp) === null && hapticOut(ipadApp2) === null, 'de app op een iPad: geen trilmotor, dus ook geen schakelaar');
  const stuk = hapticOut({ Capacitor: { nativePromise() { throw new Error('x'); }, PluginHeaders: [{ name: 'Haptics' }] } }); let heel = true; try { stuk.fire('tik'); } catch (e) { heel = false; }
  ok(heel, 'een plugin die weigert, legt het spel niet stil'); }

// ---- een nagebootst toestel: klok in seconden, alles wat trilt komt in `uit`
function toestel(aan = true) {
  const uit = []; let now = 100; const st = { aan };
  const h = createHaptics({ soort: 'web', fire(k) { uit.push([+(now - 100).toFixed(3), k]); } }, () => st.aan, () => now);
  // loop(s): zoveel seconden aan 60 beelden per seconde
  const loop = (s) => { for (let i = 0, n = Math.round(s * 60); i < n; i++) { now += 1 / 60; h.frame(); } };
  return { h, uit, st, loop, soorten: () => uit.map((u) => u[1]).join(' '), nu: () => now - 100 };
}
{ const d = createHaptics(null, () => true); d.ask('boem'); d.ev('crash', 1); d.frame(); d.reset();
  ok(d.kan === false && d.soort === '', 'zonder trilmotor doet de laag niets'); }
{ const d = toestel(false); d.h.ask('boem'); d.h.ev('crash', 1); d.h.ev('finish', 2); d.loop(1);
  ok(d.uit.length === 0, 'Trillen UIT: er trilt niets, ook de nadreun van een crash niet');
  d.st.aan = true; d.h.ask('tik'); d.loop(0.1); ok(d.soorten() === 'tik', 'weer AAN: het trilt meteen weer'); }
{ const d = toestel(); d.h.ask('tik'); d.h.ask('boem'); d.h.ask('bonk'); d.h.ask('tik'); d.loop(0.5);
  ok(d.soorten() === 'boem', 'wat tegelijk komt: alleen de zwaarste (' + d.soorten() + ')'); }
{ const d = toestel(); d.h.ask('tik'); d.loop(0.03); d.h.ask('bonk'); d.loop(0.5);
  const gat = d.uit.length === 2 ? d.uit[1][0] - d.uit[0][0] : 0;
  ok(d.soorten() === 'tik bonk' && gat >= GAP + 0.01 - 1e-6 && gat < 0.16, `twee kort na elkaar: de tweede wacht tot er ${Math.round(GAP * 1000)} ms rust was (${Math.round(gat * 1000)} ms later)`); }
{ const d = toestel(); d.h.ask('goed'); d.loop(0.02); d.h.ask('tik'); d.loop(0.02); d.h.ask('boem'); d.loop(0.6);
  ok(d.soorten() === 'goed boem', 'tijdens het wachten verdringt een zwaardere de lichtere (' + d.soorten() + ')'); }
{ const d = toestel(); for (let i = 0; i < 40; i++) { d.h.ask('tik'); d.loop(0.05); }   // 2 s lang 20 keer per seconde vragen
  let max = 0, dicht = 9; for (let i = 0; i < d.uit.length; i++) { const n = d.uit.filter((u) => u[0] >= d.uit[i][0] && u[0] < d.uit[i][0] + 1).length; max = Math.max(max, n); if (i) dicht = Math.min(dicht, d.uit[i][0] - d.uit[i - 1][0]); }
  ok(max <= PER_S && max >= 5 && dicht >= GAP, `een stortvloed: hoogstens ${PER_S} per seconde (gemeten ${max}), nooit dichter dan ${Math.round(dicht * 1000)} ms op elkaar`); }

// ---- wat een gebeurtenis wordt
{ const d = toestel(); d.h.ev('crash', 5); d.loop(0.6);
  const gat = d.uit.length === 2 ? d.uit[1][0] - d.uit[0][0] : 0;
  ok(d.soorten() === 'boem bonk' && gat >= 0.13 && gat <= 0.2, `crash: boem en ${Math.round(gat * 1000)} ms later een bonk`); }
{ const een = (e) => { const d = toestel(); d.h.ev(e, 5); d.loop(0.6); return d.soorten(); };
  ok(een('fall') === 'boem' && een('ravine') === 'boem' && een('buried') === 'boem', 'de afgrond, het ravijn, bedolven: één boem');
  ok(een('hit') === 'bonk' && een('slip') === 'bonk' && een('rock') === 'bonk', 'sneeuwbal, ijsplek, brok van de lawine: bonk');
  ok(['boost', 'pad', 'bigstar', 'item', 'push', 'pushed', 'bump'].every((e) => een(e) === 'tik'), 'boost, boostplaat, kristal, item, duw, geduwd, wand: tik');
  ok(['rocket', 'finish', 'starline'].every((e) => een(e) === 'goed'), 'raketstart, finish, hele sliert vlokjes: goed');
  const stil = ['star', 'snow', 'draft', 'gate', 'trick', 'trickland', 'early', 'brakeEmpty', 'throw', 'raak', 'geblokt', 'block', 'shield', 'thermos', 'avalanche', 'avEnd', 'cave', 'caveOut', 'shortcut', 'back', 'jump', 'crest', 'hop', 'cannon', 'use:bal'];
  ok(stil.every((e) => een(e) === ''), `geen trilling bij ${stil.length} andere gebeurtenissen (gewone ster, diepe sneeuw, slipstream, poortje, trick, eigen worp ...)`); }
{ const vlucht = (start, duur, land = 'land') => { const d = toestel(); d.h.ev(start, 10); d.h.ev(land, 10 + duur); d.loop(0.4); return d.soorten(); };
  ok(vlucht('jump', 0.3) === '' && vlucht('jump', 1.0) === 'tik' && vlucht('crest', 2.0) === 'bonk' && vlucht('jump', 3.6) === 'boem' && vlucht('jump', 2.0, 'hopland') === 'bonk',
    'landen: hupje niets, gewone schans tik, grote sprong bonk, de Grote Muur boem');
  ok(vlucht('cannon', 1.0) === 'boem' && vlucht('hop', 0.8, 'hopland') === '' && vlucht('hop', 0.8) === '', 'het kanon: boem; een bobbel van de buckelpiste: niets');
  ok(landKind(null, 2) === null && landKind('sprong', 1.49) === 'tik' && landKind('sprong', 1.5) === 'bonk' && landKind('sprong', 2.2) === 'boem', 'van de schans gevallen zonder sprong: niets; grenzen 0,4 / 1,5 / 2,2 s');
  const d = toestel(); d.h.ev('jump', 10); d.h.ev('crash', 11); d.loop(0.6); d.h.ev('land', 12.5); d.loop(0.4);
  ok(d.soorten() === 'boem bonk', 'crash in de lucht: de landing erna telt niet meer'); }
{ const d = toestel(); for (let i = 0; i < 12; i++) { d.h.ev('bump', 20 + i * 0.1); d.loop(0.1); }   // 1,2 s langs de wand schuren
  ok(d.soorten() === 'tik tik tik', 'langs de wand schuren: hoogstens twee tikken per seconde (' + d.uit.length + ' in 1,2 s)');
  d.h.reset(); d.h.ev('bump', 0.2); d.loop(0.2); ok(d.uit.length === 4, 'een nieuwe rit begint met een schone lei (de klok van de race staat weer op nul)'); }
{ const d = toestel(); for (let i = 0; i < 10; i++) { d.h.ev(i % 2 ? 'push' : 'pushed', 30 + i * 0.8); d.loop(0.8); }   // 8 s duwen en geduwd worden in het pak
  const e = toestel(); for (let i = 0; i < 10; i++) { e.h.ev('rock', 40 + i * 0.5); e.loop(0.5); }                          // 5 s brokken van de lawine
  ok(d.soorten() === 'tik tik' && e.soorten() === 'bonk bonk bonk bonk', `een duwpartij van 8 s: ${d.uit.length} tikken (niet 10); 10 brokken in 5 s: ${e.uit.length} keer bonk`);
  const f = toestel(); f.h.ev('pushed', 30); f.loop(0.3); f.h.ev('hit', 30.3); f.loop(0.3); f.h.ev('bump', 30.6); f.loop(0.3);
  ok(f.soorten() === 'tik bonk tik', 'de rem op duwen houdt een treffer of de wand niet tegen'); }
{ const d = toestel(); d.h.ev('crash', 5); d.h.reset(); d.loop(0.6);
  ok(d.soorten() === '', 'opnieuw starten midden in een crash: er komt niets achteraan'); }
ok(SET_DEFAULTS.tril === true && WEIGHT.boem > WEIGHT.bonk && WEIGHT.bonk > WEIGHT.tik && WEIGHT.goed === WEIGHT.bonk, 'Trillen staat standaard aan; boem weegt zwaarder dan bonk, bonk dan tik');

// ---- hele ritten: hoe vaak trilt het? (de computer rijdt jouw slee; aftellen 3-2-1-GO erbij geteld)
{ const rnd = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rij = []; let ergst = 0, druk = '', dichtst = 9;
  for (const id of TRACK_IDS.filter((x) => !TRACKS[x].arena).filter((_, i) => i % N === K - 1)) {   // het sneeuwbalfeest heeft geen finish (test/feest.mjs)
    Math.random = rnd(11); const W = metSlierten(buildWorld(id)), R = createRace(W, id === 'vrij' ? 0 : 11); gridRace(R); goRace(R);
    const uit = []; let now = 0; const h = createHaptics({ soort: 'web', fire(k) { uit.push([now, k]); } }, () => true, () => now);
    const me = R.racers[0]; let t = 0;
    for (let f = 0; f < 60 * 300 && !me.finished; f++) {
      for (let i = 0; i < 2; i++) { stepRace(R, null, 1 / 120, T, { ...S, ai: 1 }, t); t += 1 / 120; for (const e of me.ev) h.ev(e, t); }
      now = t; h.frame();
    }
    for (let i = 0; i < 30; i++) { now += 1 / 60; h.frame(); }
    const n = { tik: 0, bonk: 0, boem: 0, goed: 0 }; for (const u of uit) n[u[1]]++;
    let max = 0; for (let i = 0; i < uit.length; i++) { max = Math.max(max, uit.filter((u) => u[0] >= uit[i][0] && u[0] < uit[i][0] + 1).length); if (i) dichtst = Math.min(dichtst, uit[i][0] - uit[i - 1][0]); }
    const perMin = uit.length / (t / 60); if (perMin > ergst) { ergst = perMin; druk = id; }
    rij.push(`${id} ${uit.length} in ${Math.round(t)} s (${n.tik} tik, ${n.bonk} bonk, ${n.boem} boem, ${n.goed} goed; druk: ${max}/s)`);
    if (max > PER_S || !me.finished) { ok(false, `${id}: ${max} trillingen in één seconde of niet uitgereden`); }
  }
  console.log('     ' + rij.join('\n     '));
  ok(ergst <= 38, `de drukste piste (${druk}) trilt ${ergst.toFixed(1)} keer per minuut: geen lawaai (grens 38 per minuut: sinds de slierten vlokken gebeurt er overal elke anderhalve tel iets; een gewone hele rij trilt daarom niet)`);
  ok(dichtst >= GAP, `in geen enkele rit zitten twee trillingen dichter dan ${Math.round(dichtst * 1000)} ms op elkaar`); }

// ---- het kost niets: een miljoen beelden zonder dat er iets wacht, en honderdduizend gebeurtenissen die niet trillen
{ const d = toestel(); const t0 = performance.now(); for (let i = 0; i < 1e6; i++) d.h.frame(); for (let i = 0; i < 1e5; i++) d.h.ev('star', i); const ms = performance.now() - t0;
  ok(ms < 400 && d.uit.length === 0, `een miljoen beelden en 100.000 vlokjes: ${ms.toFixed(0)} ms rekenwerk in totaal (per beeld niets)`); }

console.log(fout ? `\n${fout} FOUT` : '\nalles ok'); process.exit(fout ? 1 : 0);
