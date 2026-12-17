// De pistebeheerder (beheerder.js): de tijdlijn, zijn weg, en hoe vaak hij langskomt. Alleen node. node test/beheerder.mjs
// Hij is alleen beeld: de sim (sim.js) kent hem niet, dus een val duurt precies even lang als vroeger.
import { PB, PB_VARIANTS, pbSeen, pbWanted, isFall, fallDur, pbVariant, pbAct, pbAlpha, pbCurve, pbSigma, pbVeer } from '../src/beheerder.js';
import { buildWorld, TRACK_IDS } from '../src/track.js';
import { createRace, gridRace, goRace, stepRace } from '../src/sim.js';
import { T, S } from '../src/tune.js';
import { readFileSync } from 'node:fs';
let fout = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FOUT ') + t); if (!c) fout++; };

// ---- wanneer
ok(pbWanted({ mode: 'crash', crashCause: 'afgrond', path: 0 }) && pbWanted({ mode: 'crash', crashCause: 'ravijn', path: 0 }), 'een val in de afgrond of het ravijn krijgt de beheerder');
ok(!pbWanted({ mode: 'crash', crashCause: 'boom', path: 0 }) && !pbWanted({ mode: 'crash', crashCause: 'wand', path: 0 }) && !pbWanted({ mode: 'crash', crashCause: 'lawine', path: 0 }), 'een gewone crash niet (daar is de lappenpop de grap), en bedolven onder de lawine ook niet');
ok(!pbWanted({ mode: 'crash', crashCause: 'afgrond', path: 1 }), 'niet in de shortcut: daar begin je opnieuw vóór de splitsing, ver weg');
ok(!pbWanted({ mode: 'race', crashCause: 'afgrond', path: 0 }) && !isFall({ mode: 'done', crashCause: 'afgrond' }), 'alleen zolang de val duurt');
ok(fallDur({}) === T.fallTime && fallDur({ crashDur: 2.1 }) === 2.1, 'duur van de val: wat de sim zegt, of de gewone duur voor een slee van een ander toestel');
ok(!/beheerder/.test(readFileSync(new URL('../src/sim.js', import.meta.url), 'utf8')), 'de sim weet niet dat hij bestaat: hij kost geen tijd en verandert niets aan het rijden');

// ---- varianten: om beurten, nooit twee keer na elkaar dezelfde
{ const ids = ['ik', 'bot3', 'p_8f2a', 'Lotte']; let goed = true;
  for (const id of ids) { const seen = new Set(); for (let n = 1; n <= 30; n++) { const a = pbVariant(id, n), b = pbVariant(id, n + 1); if (a === b) goed = false; seen.add(a); } if (seen.size !== PB_VARIANTS.length) goed = false; }
  ok(goed, `drie varianten (${PB_VARIANTS.join(', ')}), om beurten: twee vallen na elkaar tonen nooit hetzelfde`); }

// ---- de tijdlijn per variant: houdingen in volgorde, elk geluid precies één keer, en het kind landt op de slee
for (const v of PB_VARIANTS) {
  const snd = [], poses = [], kinds = []; let uWas = -1, lastQ = 0;
  for (let i = 0; i <= 3 * 60; i++) {
    const u = i / 180, a = pbAct(v, u, null, uWas); uWas = u; if (a.snd) snd.push(a.snd);
    if (poses[poses.length - 1] !== a.pose) poses.push(a.pose); if (kinds[kinds.length - 1] !== a.kind) kinds.push(a.kind); lastQ = a.q;
  }
  const end = pbAct(v, 0, 0.2);
  const want = { fluit: ['pb:motor', 'pb:fluit'], vinger: ['pb:motor', 'pb:mopper'], gooi: ['pb:motor', 'pb:mopper', 'pb:fluit'] }[v];
  ok(JSON.stringify(snd) === JSON.stringify(want), `${v}: geluiden ${snd.join(' → ')} (elk één keer)`);
  ok(poses[0] === 'rij' && poses.length >= 2 && end.pose === 'rij', `${v}: houdingen ${poses.slice(0, 6).join(' → ')}${poses.length > 6 ? ' …' : ''}, daarna weer rijden`);
  if (v === 'gooi') ok(JSON.stringify(kinds) === JSON.stringify(['scooter', 'vlucht']) && lastQ === 1 && end.kind === 'slee', 'gooi: het kind zit achter hem, vliegt, en zit op de slee als die weer rijdt');
  else ok(JSON.stringify(kinds) === JSON.stringify(['slee']), `${v}: het kind blijft op de slee`);
}
{ const v = []; let uWas = -1; for (let i = 0; i <= 180; i++) { const u = i / 180, a = pbAct('vinger', u, null, uWas); uWas = u; if (u > PB.TURN && (!v.length || v[v.length - 1][0] !== a.pose)) v.push([a.pose, u]); }
  ok(v.length >= 4 && v.every((x, i) => !i || x[0] !== v[i - 1][0]), `vinger: de vuist schudt (${v.length} wissels tussen vinger1 en vinger2)`); }

// ---- zichtbaar: alleen in het tweede deel van de val, kort weg na het terugzetten
{ let ok1 = true; for (let i = 0; i <= 100; i++) { const u = i / 100, a = pbAlpha(u); if (u < PB.IN && a !== 0) ok1 = false; if (a < 0 || a > 1) ok1 = false; }
  ok(ok1 && pbAlpha(1) === 1 && pbAlpha(PB.IN + 0.02) > 0 && pbAlpha(PB.IN + 0.02) < 1, `onzichtbaar tot ${PB.IN * 100}% van de val, dan komt hij op uit de diepte`);
  ok(pbAlpha(1, 0) === 1 && pbAlpha(1, PB.WEG) === 0 && pbAlpha(1, PB.WEG / 2) > 0, `na het terugzetten nog ${PB.WEG} s, dan weg`);
  const inBeeld = (1 - PB.IN) * T.fallTime + PB.WEG;
  ok(inBeeld <= 2.1, `hoe lang hij in beeld is: ${inBeeld.toFixed(2)} s bij een val van ${T.fallTime} s (ontwerpcheck: ±1,5 s; de val zelf valt niet korter uit)`); }

// ---- zijn weg
for (const [kind, side] of [['afgrond', 1], ['afgrond', -1], ['ravijn', 1]]) {
  const C = pbCurve(kind, side), q = {}, e = C.at(0, {}), s = C.at(-C.L, {}), m = C.at(-C.L / 2, {});
  ok(Math.hypot(e.a, e.l, e.h) < 1e-9 && e.ta === 1 && s.h < -4.5 && m.h > s.h, `${kind}${kind === 'afgrond' ? (side > 0 ? ' rechts' : ' links') : ''}: begint ${(-s.h).toFixed(1)} m onder de piste, eindigt op het punt waar de slee weer rijdt, rijdend naar voren (${C.L.toFixed(1)} m)`);
  if (kind === 'afgrond') ok(Math.sign(s.l) === side && Math.abs(s.l) > 5, `komt op aan de kant waar de slee eraf ging (${s.l.toFixed(1)} m opzij)`);
  let voor = true; for (let i = 0; i <= 40; i++) { C.at(-C.L + C.L * i / 40, q); if (q.a < -3.7) voor = false; }
  ok(voor, 'alles gebeurt vóór de camera (die hangt 5 m achter dat punt): nooit meer dan 3,7 m terug');
  const L = C.L; let gap = true, eind = pbSigma(L, 1);
  for (let i = 0; i <= 50; i++) { const sg = pbSigma(L, PB.IN + (1 - PB.IN) * i / 50); if (Math.abs(sg.scooter - sg.slee - PB.GAP) > 1e-9) gap = false; }
  ok(gap && eind.slee === 0 && pbSigma(L, 0.2).slee === -L, `de slee hangt ${PB.GAP} m achter de scooter en staat bij het einde van de val precies op zijn plek (geen sprong)`);
  // na het terugzetten rijdt de slee verder aan T.respawnV of sneller; de scooter blijft vóór hem tot hij weg is
  let weg = true; for (let w = 0; w <= PB.WEG; w += 0.01) { const sc = pbSigma(L, 1, w).scooter, sl = (T.respawnV + 6) * w; if (sc - sl < 3) weg = false; }
  ok(weg && pbVeer(PB.WEG) > 1.5, `daarna rijdt hij weg en draait af naar de rand (${pbVeer(PB.WEG).toFixed(1)} m opzij), altijd vóór je slee`);
}

// ---- hoe vaak komt hij langs? Per race: je eigen vallen (de computer rijdt jouw slee) en vallen van anderen vlak vóór je (pbSeen: in beeld)
{ const rnd = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rij = []; let ergst = 0, waar = '', samenMax = 0, mis = 0, alle = 0;
  for (const id of TRACK_IDS.filter((x) => x !== 'vrij')) {
    let eigen = 0, dichtbij = 0, races = 0, samen = 0;
    for (const seed of [11, 23, 37]) {
      Math.random = rnd(seed); const W = buildWorld(id), R = createRace(W, 11); gridRace(R); goRace(R); races++;
      const me = R.racers[0], was = new Map(), bezig = new Set(); let t = 0;
      for (let f = 0; f < 60 * 300 && !me.finished; f++) {
        stepRace(R, null, 1 / 60, T, { ...S, ai: 1 }, t); t += 1 / 60;
        for (const r of R.racers) {
          const now = pbWanted(r), prev = was.get(r) || false;
          if (now && !prev && pbSeen(r, me)) { if (r === me) eigen++; else dichtbij++; if (bezig.size >= 2 && r !== me) mis++; bezig.add(r); }
          if (!now) bezig.delete(r);
          samen = Math.max(samen, bezig.size); was.set(r, now);
        }
      }
    }
    alle += eigen + dichtbij; const per = (eigen + dichtbij) / races; if (per > ergst) { ergst = per; waar = id; }
    rij.push(`${id}: ${(eigen / races).toFixed(1)} eigen + ${(dichtbij / races).toFixed(1)} van anderen per race (hoogstens ${samen} tegelijk)`); samenMax = Math.max(samenMax, samen);
  }
  console.log('     ' + rij.join('\n     '));
  ok(mis <= alle * 0.1, `twee exemplaren volstaan: ${mis} van de ${alle} vallen vonden ze allebei bezig (die slee komt terug zoals vroeger; je eigen val gaat altijd voor)`);
  ok(ergst <= 4, `hij komt hoogstens ${ergst.toFixed(1)} keer per race langs (${waar}); meer dan ±4 zou betekenen dat de piste het probleem is, niet hij`);
}
console.log(fout ? `\n${fout} FOUT` : '\nalles ok'); process.exit(fout ? 1 : 0);
