// Rijdt het parcours in Node: is de baan uit te rijden, hoe lang duurt het, waar crash je? En een volledige race met tegenstanders.
import { buildWorld, DS } from '../src/track.js';
import { createRacer, resetRacer, stepRacer, autopilot, createRace, gridRace, goRace, stepRace, useItem, pickItem, kidRank, ITEMS } from '../src/sim.js';
import { T, S } from '../src/tune.js';

const W = buildWorld(process.argv[2] || 'flachau');
const m = W.main, sh = W.short;
console.log(`finish op ${W.sFinish} m, splitsing ${W.sA}–${W.sB} m (lus ${W.sB - W.sA} m, shortcut ${sh.len} m), hoogteverschil ${(-m.y[W.sFinish / DS]).toFixed(0)} m`);
console.log(`sprongen ${W.jumps.map((j) => j.s).join(', ')}; bomen ${W.obstacles.length}; itemrijen ${W.itemRows.map((q) => (q.path ? 'shortcut ' : '') + q.s).join(', ')}`);

function run(name, opt, input, set) {
  const r = createRacer(0, true); resetRacer(r, W); r.mode = 'race';
  const dt = 1 / 120; const log = []; let t = 0, usedShort = false, boosts = 0, empty = 0, brakeT = 0;
  while (!r.finished && t < 400) {
    stepRacer(r, input ? input(r, t) : autopilot(r, W, T, opt), dt, W, T, set); t += dt;
    if (r.braking) brakeT += dt;
    for (const ev of r.ev) { if (ev === 'crash') log.push(`${r.crashCause}@${r.prog.toFixed(0)}`); if (ev === 'shortcut') usedShort = true; if (ev === 'boost') boosts++; if (ev === 'brakeEmpty') empty++; }
  }
  console.log(`${name.padEnd(30)} ${r.finished ? r.time.toFixed(1) + ' s' : 'NIET GEFINISHT'}  top ${(r.topV * 3.6).toFixed(0)}  crashes ${r.crashes}  boosts ${boosts}  remtijd ${brakeT.toFixed(1)} s  rem leeg ${empty}x${usedShort ? '  [shortcut]' : ''}  ${log.join(' ').slice(0, 90)}`);
}
run('automaat, veilige route', {});
run('automaat, shortcut', { shortcut: true });
run('automaat, durver (nerve 1.1)', { nerve: 1.1 });
run('automaat, voorzichtig (0.6)', { nerve: 0.6, line: 0.3 });
run('niets doen', null, () => ({ l: false, r: false }));
run('niets doen + stuurhulp', null, () => ({ l: false, r: false }), { assist: true, fastRegen: false, ai: 1 });
run('kleuter: willekeurig', null, (r, t) => ({ l: Math.sin(t * 2.1) > 0.3, r: Math.sin(t * 1.3 + 1) > 0.5 }));
run('kleuter + stuurhulp', null, (r, t) => ({ l: Math.sin(t * 2.1) > 0.3, r: Math.sin(t * 1.3 + 1) > 0.5 }), { assist: true, fastRegen: false, ai: 1 });

for (const lvl of [0, 1, 2]) {
  S.ai = lvl;
  const R = createRace(W); gridRace(R); goRace(R);
  let t = 0, hits = 0, items = 0, crashes = 0;
  while (t < 300 && !R.racers.every((r) => r.finished)) {
    stepRace(R, null, 1 / 120, T, S, t); t += 1 / 120;
    const p = R.player; if (p.item && p.itemT++ > 120) useItem(R, p, T);
    for (const r of R.racers) for (const ev of r.ev) { if (ev === 'hit') hits++; if (ev === 'item') items++; if (ev === 'crash') crashes++; }
  }
  const times = R.order.map((r) => (r.isPlayer ? '*' : '') + (r.finished ? r.time.toFixed(0) : 'x'));
  console.log(`race niveau ${lvl}: automaat-speler wordt ${R.player.rank}e van ${R.racers.length}; tijden ${times.join(' ')}; items ${items}, treffers ${hits}, crashes ${crashes}`);
}

// Schans: de slee rijdt over de helling omhoog (zakt er niet in), vertrekt op de lip en landt; wie er zijdelings af rijdt, valt eraf.
if (W.jumps.length) {   // de Bobsleebaan heeft geen schans
  const j = W.jumps.find((q) => q.hw < 50) || W.jumps[0], a0 = j.s - j.len / 2, lip = j.s + j.len / 2, bad = [];
  const r = createRacer(0, true); resetRacer(r, W, 0, a0 - 10); r.mode = 'race'; r.v = 20; r.d = j.d;
  let under = 0, tookOff = -1, landed = -1, top = 0;
  for (let i = 0; i < 1200 && landed < 0; i++) {
    stepRacer(r, { l: false, r: false }, 1 / 120, W, T, S);
    const surf = r.s >= a0 && r.s < lip ? j.h * (r.s - a0) / j.len : 0;
    if (!r.air && r.h < surf - 0.02) under++;
    for (const ev of r.ev) { if (ev === 'jump') tookOff = r.s; if (ev === 'land') landed = r.s; }
    top = Math.max(top, r.h);
  }
  if (under) bad.push(`${under} stappen onder het oppervlak van de schans`);
  if (!(tookOff >= lip && tookOff < lip + 0.5)) bad.push(`vertrek op ${tookOff.toFixed(1)} m, lip op ${lip} m`);
  if (!(landed > lip + 5)) bad.push('geen landing');
  // zijdelings van de schans af
  const q = createRacer(1, true); resetRacer(q, W, 0, j.s); q.mode = 'race'; q.v = 3; q.d = j.d + j.hw - 0.1; q.h = j.h * 0.5;
  let fell = false; for (let i = 0; i < 240; i++) { stepRacer(q, { l: false, r: true }, 1 / 120, W, T, S); if (q.ev.includes('land')) fell = true; }
  if (j.hw < 50 && (!fell || q.h !== 0)) bad.push(`zijdelings eraf: geen val (h ${q.h.toFixed(2)})`);
  console.log(`schans: vertrek op ${tookOff.toFixed(1)} m (lip ${lip} m), hoogste punt ${top.toFixed(1)} m, landing op ${landed.toFixed(0)} m — ${bad.length ? 'FOUT: ' + bad.join('; ') : 'ok'}`);
  if (bad.length) process.exitCode = 1;
}

// Een plek op de hoofdbaan waar niets ligt: geen plaat, rail, val, schans, hoop, item of hindernis, en geen afgrond
const leeg = (a, b) => ![...W.pads, ...W.gates, ...W.rails, ...(W.vallen || []), ...(W.hopen || []), ...W.obstacles, ...(W.itemRows || []), ...(W.tunnels || []), ...(W.moguls || []), ...(W.stairs || []), ...(W.ijs || []), ...W.jumps.map((j) => ({ path: j.path, s0: j.s - 25, s1: j.s + 40 }))]
  .some((z) => !z.path && b > (z.s0 ?? z.s) - 5 && a < (z.s1 ?? z.s) + 5);
const zoekPlek = (len, past) => { const F = {}; for (let s = 300; s < W.sFinish - 60; s += 2) { let ok = leeg(s, s + len); for (let q = s; ok && q < s + len; q += 2) { W.main.at(q, F); ok = past(F, q - s) && !F.eL && !F.eR; } if (ok) return s; } return 0; };
const rechtStuk = (len) => zoekPlek(len, (F) => Math.abs(F.k) < 1e-4 && F.wr - F.wl >= 12);
const gewoneBocht = () => zoekPlek(36, (F, o) => Math.abs(F.k) > (o < 4 ? 0.008 : 0.006) && Math.abs(F.bk) < 0.01);

// Remmen terwijl je stuurt (Andy, 17 dec): stuur je met één voet en zet je de andere erbij, dan rem je rechtdoor en glij je niet verder
// opzij (vroeger, 30 nov, bleef je die kant op sturen). Landen beide voeten bijna samen: ook rechtdoor. In een powerslide vertrekt er geen boost.
{
  const bad = [], F = {};
  const go = (s, v, foot, hold) => { const r = createRacer(0, true); resetRacer(r, W, 0, s); r.mode = 'race'; r.v = v; let boost = false; const st = (inp, n) => { for (let i = 0; i < n; i++) { stepRacer(r, inp, 1 / 120, W, T, S); if (r.ev.includes('boost')) boost = true; } }; st({ l: foot === 'l', r: foot === 'r' }, Math.round(hold * 120)); const vd0 = r.vd, slid = r.sliding, v0 = r.v, d0 = r.d; st({ l: true, r: true }, 18); return { r, vd0, slid, v0, d0, boost }; };
  const sR = rechtStuk(44), sb = gewoneBocht();   // sommige pistes hebben sinds 22 dec geen kaal recht stuk of geen vlakke bocht meer: dan slaan we die meting over
  const a = go(sR, 20, 'l', 0.6);   // recht stuk, links sturen, dan rechts erbij
  if (sR && !(a.vd0 < -5 && Math.abs(a.r.vd) < 0.5 && a.r.braking && a.r.v < a.v0 - 1 && a.r.d - a.d0 > -0.9)) bad.push(`recht stuk: zijwaarts ${a.vd0.toFixed(1)} → ${a.r.vd.toFixed(1)} m/s, nog ${(a.r.d - a.d0).toFixed(2)} m opzij, remt ${a.r.braking}`);
  const c = go(sR, 20, 'l', 0.08);  // beide voeten bijna samen
  if (sR && !(Math.abs(c.r.vd) < 0.5 && c.r.braking)) bad.push(`samen: zijwaarts ${c.r.vd.toFixed(1)} m/s`);
  W.main.at(sb + 10, F);
  const b = go(sb, 24, F.k > 0 ? 'r' : 'l', 1.0);   // bocht: powerslide bezig
  if (sb && !(b.slid && !b.boost && !b.r.boosting && b.r.boost === 0 && b.r.braking && b.r.v < b.v0 - 1 && Math.abs(b.r.d - b.d0) < 0.6)) bad.push(`bocht: slide ${b.slid}, boost vertrokken ${b.boost}, lading ${b.r.boost.toFixed(2)}, opzij ${(b.r.d - b.d0).toFixed(1)} m`);
  console.log(`remmen terwijl je stuurt: recht stuk staat meteen recht (${a.r.vd.toFixed(1)} m/s, nog ${(a.r.d - a.d0).toFixed(2)} m opzij); samen = rechtdoor (${c.r.vd.toFixed(1)}); in een bocht houdt de slee haar lijn (${(b.r.d - b.d0).toFixed(1)} m) zonder boost — ${bad.length ? 'FOUT: ' + bad.join('; ') : 'ok'}`);
  if (bad.length) process.exitCode = 1;
}

// Mechanics uit de keuzelijst (30 nov): raketstart, boostplaat, poortje, diepe sneeuw, slipstream, trick.
if (W.id === 'flachau') {   // meet op de plekken van de Flachau-piste
  const bad = [], out = [], F = {};
  const none = { l: false, r: false }, both = { l: true, r: true };
  // raketstart: vasthouden tijdens het aftellen, lossen 'na' seconden na GO (of 'voor' GO)
  const start = (hold, na, voor) => {
    S.ai = 1; const R = createRace(W); gridRace(R); const p = R.player; let t = 0; const evs = [];
    const st = (inp, sec) => { for (let i = 0; i < Math.round(sec * 120); i++) { stepRace(R, inp, 1 / 120, T, S, t); t += 1 / 120; for (const e of p.ev) evs.push(e); } };
    st(hold ? both : none, 1.0); if (voor) st(none, 0.3);
    goRace(R); if (hold && !voor) st(both, na); st(none, 3 - (hold && !voor ? na : 0));
    return { s: p.s - W.sStart, evs };
  };
  const gewoon = start(false), raket = start(true, 0.2), laat = start(true, 1.2), vroeg = start(true, 0, true);
  if (!(raket.evs.includes('rocket') && raket.s > gewoon.s + 8)) bad.push(`raketstart: ${raket.s.toFixed(0)} m tegen ${gewoon.s.toFixed(0)} m`);
  if (laat.evs.includes('rocket')) bad.push('te laat gelost gaf toch een raketstart');
  if (!(vroeg.evs.includes('early') && vroeg.s < gewoon.s - 3)) bad.push(`valse start: ${vroeg.s.toFixed(0)} m tegen ${gewoon.s.toFixed(0)} m`);
  out.push(`na 3 s: gewoon ${gewoon.s.toFixed(0)} m, raketstart ${raket.s.toFixed(0)} m, te laat ${laat.s.toFixed(0)} m, valse start ${vroeg.s.toFixed(0)} m`);
  // een slee over een punt laten rijden
  const drive = (path, s, d, v, sec, pre = () => {}, inp = () => none) => { const r = createRacer(0, true); resetRacer(r, W, d, s); r.path = path; r.mode = 'race'; r.v = v; r.d = d; pre(r); const evs = []; let vmin = 99; for (let i = 0; i < Math.round(sec * 120); i++) { stepRacer(r, inp(r, i), 1 / 120, W, T, S); for (const e of r.ev) evs.push(e); vmin = Math.min(vmin, r.v); } return { r, evs, vmin }; };
  const pad = W.pads[0], op = drive(0, pad.s - 6, pad.d, 18, 0.6), naast = drive(0, pad.s - 6, pad.d + pad.hw + 1, 18, 0.6);
  if (!(op.evs.includes('pad') && !naast.evs.includes('pad'))) bad.push('boostplaat');
  const gt = W.gates[0], door = drive(0, gt.s - 6, gt.d, 14, 0.7), mis = drive(0, gt.s - 6, gt.d + gt.hw + 1, 14, 0.7);
  if (!(door.evs.includes('gate') && !mis.evs.includes('gate'))) bad.push('poortje');
  const zn = W.snow[0], traag = drive(1, zn.s0 - 2, 2.2, 25, 1.2), metBoost = drive(1, zn.s0 - 2, 2.2, 25, 0.9, (r) => { r.boost = 1; }), viaPlaat = drive(1, 2, 0, 25, 1.4);
  if (!(traag.evs.includes('snow') && traag.vmin * 3.6 < T.snowV + 6 && metBoost.vmin * 3.6 > 70 && viaPlaat.evs.includes('pad') && viaPlaat.vmin * 3.6 > 70)) bad.push(`diepe sneeuw: zonder boost ${(traag.vmin * 3.6).toFixed(0)}, met boost ${(metBoost.vmin * 3.6).toFixed(0)}, via de plaat ${(viaPlaat.vmin * 3.6).toFixed(0)} km/u`);
  out.push(`diepe sneeuw: zonder boost ${(traag.vmin * 3.6).toFixed(0)} km/u, met boost ${(metBoost.vmin * 3.6).toFixed(0)}, via de boostplaat ${(viaPlaat.vmin * 3.6).toFixed(0)}`);
  // slipstream: de speler hangt 8 m achter een computer-slee
  { S.ai = 1; const R = createRace(W); gridRace(R); goRace(R); const p = R.player, o = R.racers.find((r) => r.ai); let ev = false, t = 0;
    for (const r of R.racers) { r.mode = 'race'; r.delay = 0; if (r !== p && r !== o) r.s = 60; }
    for (let i = 0; i < 240; i++) { Object.assign(o, { path: 0, s: p.s + 8, d: p.d, mode: 'race' }); if (i === 0) Object.assign(p, { path: 0, s: rechtStuk(44) || 1240, d: 0, v: 20 }); stepRace(R, none, 1 / 120, T, S, t); t += 1 / 120; if (p.ev.includes('draft')) ev = true; }
    if (!(ev && p.draft === 1)) bad.push(`slipstream: draft ${p.draft}`); out.push(`slipstream na 2 s achter een slee: ${ev ? 'aan' : 'uit'}`); }
  // trick: tik met een voet terwijl je over de schans rijdt
  const j = W.jumps[1], tik = drive(0, j.s - 12, j.d, 20, 2.5, () => {}, (r) => (!r.air && r.h > 0.3 && r.h < 0.9 ? { l: true, r: false } : none)), geen = drive(0, j.s - 12, j.d, 20, 2.5);
  if (!(tik.evs.includes('trick') && tik.evs.includes('trickland') && !geen.evs.includes('trick'))) bad.push(`trick: ${tik.evs.join(',')}`);
  console.log(`mechanics: ${out.join('; ')}; boostplaat, poortje en trick — ${bad.length ? 'FOUT: ' + bad.join('; ') : 'ok'}`);
  if (bad.length) process.exitCode = 1;
}

// Mechanics met 3D-tekenwerk (30 nov): ravijnsprong, kombocht, buckelpiste, pistenbully, ijskoker, lawine, kanon.
if (W.id === 'flachau') {
  const bad = [], out = [], F = {}, none = { l: false, r: false };
  const drive = (s, d, v, sec, inp = () => none, keepV = false) => { const r = createRacer(0, true); resetRacer(r, W, d, s); r.mode = 'race'; r.v = v; r.d = d; const evs = []; let top = 0, smax = 0, air = 0; for (let i = 0; i < Math.round(sec * 120); i++) { if (keepV && !r.air && r.mode === 'race') r.v = v; stepRacer(r, inp(r, i), 1 / 120, W, T, S); for (const e of r.ev) evs.push(e); top = Math.max(top, r.h); if (r.air) air += 1 / 120; smax = r.s; } return { r, evs, top, air }; };
  // ravijn: snel genoeg = eroverheen, te traag = erin en aan de overkant weer verder
  const g = W.gaps[0], j = W.jumps.find((q) => q.gap);
  const snel = drive(j.s - 20, 0, 80 / 3.6, 2.2, undefined, true), traag = drive(j.s - 20, 0, 50 / 3.6, 6, undefined, true);
  if (!(snel.evs.includes('jump') && !snel.evs.includes('ravine') && snel.r.s > g.s1)) bad.push('ravijn: 80 km/u haalt het niet');
  if (!(traag.evs.includes('ravine') && traag.evs.includes('respawn') && traag.r.s > g.s1)) bad.push(`ravijn: 50 km/u ${traag.evs.join(',')} s ${traag.r.s.toFixed(0)}`);
  let need = 0; for (let v = 40; v <= 90; v += 2) { const t = drive(j.s - 20, 0, v / 3.6, 5, undefined, true); if (t.evs.includes('jump') && !t.evs.includes('ravine')) { need = v; break; } }
  out.push(`ravijn van ${g.s1 - g.s0} m: je haalt het vanaf ${need} km/u`);
  // kombocht: met volle snelheid en één voet erdoor zonder crash
  let sb = 0; for (let s = 1000; s < 1300; s += 2) { W.main.at(s, F); if (Math.abs(F.bk) > 0.2) { sb = s; break; } }
  W.main.at(sb + 20, F); const kant = F.k > 0 ? { l: false, r: true } : { l: true, r: false };
  const komb = drive(sb - 6, 0, 105 / 3.6, 3.0, (r) => { W.main.at(r.s, F); return Math.abs(F.k) > 0.004 && r.d * Math.sign(F.k) < 1 ? kant : none; });   // zoals een mens: bijsturen als je naar buiten drijft
  if (!(sb && !komb.evs.includes('crash') && komb.r.v * 3.6 > 95)) bad.push(`kombocht: ${komb.evs.join(',')} ${Math.round(komb.r.v * 3.6)} km/u`);
  out.push(`kombocht: zonder remmen erdoor met ${Math.round(komb.r.v * 3.6)} km/u`);
  // buckelpiste
  const mz = W.moguls[0], buck = drive(mz.s0 - 5, 0, 25, 2.6); const hops = buck.evs.filter((e) => e === 'hop').length;
  if (hops < 2) bad.push(`buckelpiste: ${hops} sprongetjes`); out.push(`buckelpiste: ${hops} sprongetjes`);   // 7 dec: alles 25% sneller, dus langere en minder sprongetjes over dezelfde 56 m (was minstens 4)
  // ijskoker: hard tegen de wand zonder crash
  const tz = W.tunnels[0], tun = drive(tz.s0 + 6, 0, 28, 1.2, () => ({ l: true, r: false }));
  if (tun.evs.includes('crash')) bad.push('ijskoker: crash tegen de wand');
  // kanon
  const cz = W.cannons[0], kan = drive(cz.s - 6, cz.d, 20, 4.5);
  if (!(kan.evs.includes('cannon') && kan.evs.includes('land') && kan.top > 12)) bad.push(`kanon: ${kan.evs.join(',')}`);
  out.push(`kanon: ${kan.air.toFixed(1)} s in de lucht, tot ${kan.top.toFixed(0)} m hoog, landt op ${kan.r.s > 0 ? Math.round(kan.evs.includes('land') ? kan.r.s - (4.5 - kan.air - 0.3) * kan.r.v : 0) : 0} m`);
  // pistenbully en lawine: in een echte race (stepRace), speler op de stuurautomaat
  { S.ai = 1; const R = createRace(W); gridRace(R); goRace(R); const p = R.player, bully = W.obstacles.find((o) => o.mover); let t = 0, dmin = 9, dmax = -9;
    for (let i = 0; i < 120 * 8; i++) { stepRace(R, null, 1 / 120, T, S, t); t += 1 / 120; dmin = Math.min(dmin, bully.d); dmax = Math.max(dmax, bully.d); }
    if (!(dmin < -5 && dmax > 5)) bad.push(`pistenbully beweegt niet: ${dmin.toFixed(1)}..${dmax.toFixed(1)}`); out.push(`pistenbully steekt over van ${dmin.toFixed(1)} tot ${dmax.toFixed(1)} m`); }
  const chase = (stopAt) => { S.ai = 1; const R = createRace(W); gridRace(R); goRace(R); const p = R.player, az = W.avalanches[0]; let t = 0, gapMin = 999; const evs = [];
    for (const r of R.racers) { r.mode = 'race'; r.delay = 0; if (r !== p) r.s = 60; } Object.assign(p, { path: 0, s: az.s0 - 30, d: 0, v: 26 });
    for (let i = 0; i < 120 * 22 && p.s < az.s1 + 20; i++) { const stop = stopAt && p.s > stopAt && p.s < stopAt + 90; if (stop) p.v = Math.min(p.v, 4); stepRace(R, null, 1 / 120, T, S, t); t += 1 / 120; for (const e of p.ev) evs.push(e); if (p.av != null) gapMin = Math.min(gapMin, p.s - p.av); }
    return { evs, gapMin, crashes: p.crashes }; };
  const cs = T.crashSpeed, re = T.avRockEvery; T.crashSpeed = 999; T.avRockEvery = 0;   // een foutloze rit: de stuurautomaat crasht anders zelf in deze bochten, en hij wijkt niet uit voor sneeuwbrokken
  const vlot = chase(0); T.crashSpeed = cs; const eenCrash = chase(0), treuzel = chase(W.avalanches[0].s0 + 60); T.avRockEvery = re;
  // sneeuwbrok: valt voor je neer en rolt trager dan jij. Wie in dat spoor blijft, wordt geraakt; wie ernaast rijdt niet.
  { const rock = (dd) => { const r = createRacer(0, true); resetRacer(r, W, 0, 2076); Object.assign(r, { mode: 'race', v: 26, d: 0, av: 2076 - 28, avDone: true, rocks: [{ s: 2086, d: dd, t: 0.05, v: 10 }], rockT: 99 }); const evs = []; for (let i = 0; i < 120 * 1.75; i++) { stepRacer(r, { l: false, r: false }, 1 / 120, W, T, S); for (const e of r.ev) evs.push(e); } return { evs, wob: r.wob, gap: r.av == null ? -1 : r.s - r.av }; };
    const raak = rock(0), naast = rock(4);
    if (!(raak.evs.includes('rock') && raak.wob > 0)) bad.push(`sneeuwbrok in je spoor: ${raak.evs.join(',')}`);
    if (naast.evs.includes('rock')) bad.push('sneeuwbrok naast je spoor raakt toch');
    if (!(raak.gap < naast.gap - 3)) bad.push(`sneeuwbrok kost geen voorsprong: ${raak.gap.toFixed(0)} tegen ${naast.gap.toFixed(0)} m`);
    out.push(`sneeuwbrok: raak = wiebelen en de lawine komt van ${naast.gap.toFixed(0)} naar ${raak.gap.toFixed(0)} m; ernaast rijden = niets`); }
  if (!(vlot.evs.includes('avalanche') && vlot.evs.includes('avEnd') && !vlot.evs.includes('buried'))) bad.push(`lawine: de stuurautomaat ontsnapt niet (${vlot.evs.filter((e) => /av|buried|crash/.test(e)).join(',')}, kleinste voorsprong ${vlot.gapMin.toFixed(0)} m)`);
  if (!treuzel.evs.includes('buried')) bad.push('lawine: wie blijft treuzelen, wordt niet bedolven');
  out.push(`lawine: een foutloze rit ontsnapt met minstens ${vlot.gapMin.toFixed(0)} m voorsprong; de stuurautomaat met ${eenCrash.crashes} crash(es): ${eenCrash.evs.includes('buried') ? 'bedolven' : 'ontsnapt met ' + eenCrash.gapMin.toFixed(0) + ' m'}; wie blijft treuzelen, is bedolven`);
  console.log(`3D-mechanics: ${out.join('; ')} — ${bad.length ? 'FOUT: ' + bad.join('; ') : 'ok'}`);
  if (bad.length) process.exitCode = 1;
}

// Verlenging (30 nov): pistenbully-plein, de trap en de Grote Muur. Wie snel over een kam rijdt, komt vanzelf los; traag blijf je aan de grond;
// vlak voor een schans wacht de slee op de lip.
if (W.id === 'flachau') {
  const bad = [], out = [], none = { l: false, r: false };
  // een slee rechtdoor laten rijden vanaf s met snelheid v (km/u) en de eerste vlucht meten
  const flight = (s, kmh, sec = 6) => { const r = createRacer(0, true); resetRacer(r, W, 0, s); r.mode = 'race'; r.v = kmh / 3.6; r.d = 0; let t = 0, t0 = -1, s0 = 0, kind = '', top = 0, res = null; while (t < sec && !res) { stepRacer(r, none, 1 / 120, W, T, S); t += 1 / 120; for (const e of r.ev) { if ((e === 'crest' || e === 'jump') && t0 < 0) { t0 = t; s0 = r.s; kind = e; } if (e === 'land' && t0 >= 0) res = { kind, sec: t - t0, m: r.s - s0, top }; } if (r.air) top = Math.max(top, r.h); } return res || { kind: '', sec: 0, m: 0, top: 0 }; };
  const bullies = W.obstacles.filter((o) => o.mover);
  if (bullies.length < 3 || new Set(bullies.map((b) => b.mover.period + '/' + (b.mover.phase || 0))).size < 3) bad.push(`pistenbully's: ${bullies.length}, niet elk op een eigen tempo`);
  out.push(`${bullies.length} pistenbully's (${bullies.map((b) => b.s).join(', ')} m)`);
  const j0 = W.jumps.filter((q) => !q.path).sort((a, b) => a.s - b.s), n0 = j0.findIndex((q, i) => j0[i + 1] && Math.abs(j0[i + 1].s - q.s - 200) < 3), j = [0, 0, j0[n0], j0[n0 + 1], j0[j0.length - 1]], mid = (j[2].s + j[3].s) / 2 - 12;   // de middelste rand van de trap ligt tussen de twee schansen
  const snel = flight(mid - 30, 105), traag = flight(mid - 30, 55, 3), opSchans = flight(j[2].s - 40, 105), muur = flight(j[4].s - 40, 80, 8);
  if (!(snel.kind === 'crest' && snel.sec > 1.2)) bad.push(`kam met 105 km/u: ${snel.kind || 'geen vlucht'} ${snel.sec.toFixed(1)} s`);
  if (traag.kind) bad.push(`kam met 55 km/u: toch los (${traag.kind})`);
  if (opSchans.kind !== 'jump') bad.push(`voor de schans van de trap: ${opSchans.kind || 'geen vlucht'} in plaats van de schans`);
  if (!(muur.kind === 'jump' && muur.sec > 2.2)) bad.push(`Grote Muur met 80 km/u: ${muur.kind || 'geen vlucht'} ${muur.sec.toFixed(1)} s`);
  out.push(`kam met 105 km/u: los, ${snel.sec.toFixed(1)} s en ${snel.m.toFixed(0)} m ver; met 55 km/u: aan de grond; schans van de trap met 105: ${opSchans.sec.toFixed(1)} s, ${opSchans.m.toFixed(0)} m, tot ${opSchans.top.toFixed(0)} m hoog; Grote Muur met 80: ${muur.sec.toFixed(1)} s, ${muur.m.toFixed(0)} m, tot ${muur.top.toFixed(0)} m hoog`);
  if (W.sFinish < 3600) bad.push(`finish op ${W.sFinish} m`);
  console.log(`verlenging: ${out.join('; ')} — ${bad.length ? 'FOUT: ' + bad.join('; ') : 'ok'}`);
  if (bad.length) process.exitCode = 1;
}

// Items (30 nov): ijsplek, ster, sneeuwstorm en lawine-item naast thermos, sneeuwbal, sneeuwbal x3 en schild.
if (!['maan', 'snoep', 'station', 'vrij'].includes(W.id)) {   // op vaste meters gemeten, en daar liggen op die drie pistes een vlucht, een trampoline en een gewichtloos stuk (en in de kom van VRIJ zijn er geen items); de regels zijn overal gelijk
  const bad = [], out = [], none = { l: false, r: false };
  // een kleine race op het rechte stuk voor en op de tweede kam: de speler en twee computer-sleeën, geen itemblokken
  const mk = (pos, v = 18) => { S.ai = 1; const R = createRace(W, 2); gridRace(R); goRace(R); R.racers.forEach((r, i) => { Object.assign(r, { mode: 'race', delay: 0, path: 0, s: pos[i], d: 0, v, item: null, shield: false }); r.prog = r.s; }); for (const b of R.boxes) b.cd = 999; return R; };
  const run = (R, sec, stop) => { const evs = new Map(R.racers.map((r) => [r, []])); let t = 0; for (let i = 0; i < sec * 120; i++) { for (const r of R.racers) if (r.ai) r.item = null; stepRace(R, none, 1 / 120, T, S, t); t += 1 / 120; for (const r of R.racers) for (const e of r.ev) evs.get(r).push(e); if (stop && stop(R)) break; } return evs; };
  const use = (R, r, item) => { r.item = item; useItem(R, r, T); };
  // kansen: vooraan nooit een lawine of (op kop) een sneeuwstorm; achteraan wel een lawine
  const cnt = (rank) => { const c = {}; for (let i = 0; i < 4000; i++) { const it = pickItem(rank, 12, (i + 0.5) / 4000); c[it] = (c[it] || 0) + 1; } return c; };
  const c1 = cnt(1), c12 = cnt(12);
  if (c1.lawine || c1.storm || !c12.lawine || Object.keys(c12).length !== ITEMS.length) bad.push(`kansen: kop ${JSON.stringify(c1)}, laatste ${JSON.stringify(c12)}`);
  out.push(`${ITEMS.length} items; laatste plaats: lawine ${(c12.lawine / 40).toFixed(0)}%, ster ${(c12.ster / 40).toFixed(0)}%`);
  // samen spelen: wie van de kinderen achteraan rijdt, krijgt de kansen van achteraan in het veld, ook als hij tweede is in het veld
  { const fld = (pos) => ({ racers: pos.map((x, i) => ({ ai: x[0] === 'c' ? {} : null, bot: x[0] === 'b', prog: 1000 - i * 10, rank: i + 1 })) });
    const A = fld(['k', 'k', 'c', 'c', 'c', 'c', 'c', 'c']), B = fld(['c', 'k', 'c', 'k', 'b', 'k', 'c', 'c']), C = fld(['c', 'c', 'k', 'c']);
    const got = [kidRank(A, A.racers[0]), kidRank(A, A.racers[1]), kidRank(B, B.racers[1]), kidRank(B, B.racers[3]), kidRank(B, B.racers[5]), kidRank(C, C.racers[2])];
    if (got.join() !== '1,8,2,5,8,3') bad.push(`plaats onder de kinderen: ${got.join()} (verwacht 1,8,2,5,8,3)`);
    out.push(`samen spelen: tweede kind van twee telt als plaats ${got[1]} van 8 voor zijn item`); }
  // ijsplek: de speler legt ze, de slee erachter glijdt uit; met een schild niet
  { const R = mk([1890, 1880, 1700]), [p, a] = R.racers; use(R, p, 'ijs'); const ice = R.balls.find((b) => b.kind === 1); const ev = run(R, 1.2).get(a);
    if (!(ice && ev.includes('slip') && !R.balls.some((b) => b.kind === 1))) bad.push(`ijsplek: ${ev.join(',')}`);
    const R2 = mk([1890, 1880, 1700]), [p2, a2] = R2.racers; a2.shield = true; use(R2, p2, 'ijs'); const ev2 = run(R2, 1.2).get(a2);
    if (!(ev2.includes('block') && !ev2.includes('slip') && !a2.shield)) bad.push(`ijsplek op een schild: ${ev2.join(',')}`);
    out.push('ijsplek: wie erover rijdt glijdt uit, een schild houdt ze tegen'); }
  // ster: onkwetsbaar (een sneeuwbal doet niets) en sneller
  // (op een stuk waar zonder ster niets gebeurt, en vertrokken aan de snelheid die je daar zonder ster haalt)
  { let s0 = 1700, v0 = 18; for (let i = 0; i < 60; i++) { const s = 1700 + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 20, Rs = mk([s, s - 200, s - 300], 27); let los = false; const ev = run(Rs, 1.8, (q) => { los = los || q.player.mode !== 'race' || q.player.air || q.player.boosting; return los; }).get(Rs.player); if (!los && !ev.length && Rs.player.v < 33) { s0 = s; v0 = Rs.player.v; break; } }
    const R = mk([s0, s0 - 10, s0 - 200], v0), [p, a] = R.racers; use(R, p, 'ster'); use(R, a, 'bal'); const ev = run(R, 1.5).get(p);
    const R0 = mk([s0, s0 - 200, s0 - 300], v0); run(R0, 1.5);
    if (!(p.star > 0 && !ev.includes('hit') && p.v > R0.player.v + 2)) bad.push(`ster: star ${p.star.toFixed(1)}, ${ev.join(',')}, ${(p.v * 3.6).toFixed(0)} tegen ${(R0.player.v * 3.6).toFixed(0)} km/u`);
    run(R, 4); if (p.star > 0 && !p.rail) bad.push('ster houdt niet op');   // op een rail of een trapeze staan de klokken van je items stil
    out.push(`ster: een sneeuwbal doet niets, ${(T.starTime)} s lang ${T.starV} km/u sneller`); }
  // sneeuwstorm: wie voor de gooier rijdt krijgt hem, wie erachter rijdt niet
  { const R = mk([1880, 1900, 1860]), [p, voor, achter] = R.racers; use(R, p, 'storm');
    if (!(voor.storm > 0 && !(achter.storm > 0) && !(p.storm > 0))) bad.push(`sneeuwstorm: voor ${voor.storm}, achter ${achter.storm}, gooier ${p.storm}`);
    run(R, T.stormTime + 0.3); if (voor.storm > 0) bad.push('sneeuwstorm houdt niet op');
    out.push(`sneeuwstorm: ${T.stormTime} s voor wie voor je rijdt`); }
  // lawine: rolt naar de koploper en bedelft hem; een schild houdt ze tegen
  { const R = mk([1880, 1960, 1900]), [p, kop] = R.racers; use(R, p, 'lawine'); const b = R.balls.find((q) => q.kind === 2); let t = 0;
    const ev = run(R, 8, (Rr) => { t += 1 / 120; return kop.mode === 'crash'; }).get(kop);
    if (!(b && b.tg === kop.id && kop.mode === 'crash' && kop.crashCause === 'rol' && !R.balls.some((q) => q.kind === 2))) bad.push(`lawine: doel ${b && b.tg}, ${kop.mode} ${kop.crashCause}, ${ev.join(',')}`);
    const R2 = mk([1880, 1960, 1900]), [p2, kop2] = R2.racers; kop2.shield = true; use(R2, p2, 'lawine'); const ev2 = run(R2, 8, () => !R2.balls.some((q) => q.kind === 2)).get(kop2);
    if (!(ev2.includes('block') && kop2.mode === 'race')) bad.push(`lawine op een schild: ${ev2.join(',')} ${kop2.mode}`);
    out.push(`lawine: bedelft de koploper (80 m verder) na ${t.toFixed(1)} s, een schild houdt ze tegen`); }
  console.log(`items: ${out.join('; ')} — ${bad.length ? 'FOUT: ' + bad.join('; ') : 'ok'}`);
  if (bad.length) process.exitCode = 1;
}
