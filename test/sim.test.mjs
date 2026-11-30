// Rijdt het parcours in Node: is de baan uit te rijden, hoe lang duurt het, waar crash je? En een volledige race met tegenstanders.
import { buildWorld, DS } from '../src/track.js';
import { createRacer, resetRacer, stepRacer, autopilot, createRace, gridRace, goRace, stepRace, useItem } from '../src/sim.js';
import { T, S } from '../src/tune.js';

const W = buildWorld();
const m = W.main, sh = W.short;
console.log(`finish op ${W.sFinish} m, splitsing ${W.sA}–${W.sB} m (lus ${W.sB - W.sA} m, shortcut ${sh.len} m), hoogteverschil ${(-m.y[W.sFinish / DS]).toFixed(0)} m`);
console.log(`sprongen ${W.jumps.map((j) => j.s).join(', ')}; bomen ${W.obstacles.length}; itemrijen ${W.itemRows.join(', ')}`);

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
{
  const j = W.jumps[0], a0 = j.s - j.len / 2, lip = j.s + j.len / 2, bad = [];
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
  if (!fell || q.h !== 0) bad.push(`zijdelings eraf: geen val (h ${q.h.toFixed(2)})`);
  console.log(`schans: vertrek op ${tookOff.toFixed(1)} m (lip ${lip} m), hoogste punt ${top.toFixed(1)} m, landing op ${landed.toFixed(0)} m — ${bad.length ? 'FOUT: ' + bad.join('; ') : 'ok'}`);
  if (bad.length) process.exitCode = 1;
}

// Remmen terwijl je stuurt (Andy, 30 nov): stuur je al met één voet en zet je de andere erbij, dan rem je en blijf je die kant op sturen
// ("links afremmen", een beetje als een drift). Landen beide voeten bijna samen, dan rem je rechtdoor. In een powerslide vertrekt er geen boost.
{
  const bad = [], F = {};
  const go = (s, v, foot, hold) => { const r = createRacer(0, true); resetRacer(r, W, 0, s); r.mode = 'race'; r.v = v; let boost = false; const st = (inp, n) => { for (let i = 0; i < n; i++) { stepRacer(r, inp, 1 / 120, W, T, S); if (r.ev.includes('boost')) boost = true; } }; st({ l: foot === 'l', r: foot === 'r' }, Math.round(hold * 120)); const vd0 = r.vd, slid = r.sliding, v0 = r.v, d0 = r.d; st({ l: true, r: true }, 18); return { r, vd0, slid, v0, d0, boost }; };
  const a = go(1236, 20, 'l', 0.6);   // recht stuk, links sturen, dan rechts erbij
  if (!(a.vd0 < -5 && a.r.vd < -5 && a.r.braking && a.r.v < a.v0 - 1)) bad.push(`recht stuk: zijwaarts ${a.vd0.toFixed(1)} → ${a.r.vd.toFixed(1)} m/s, remt ${a.r.braking}`);
  const c = go(1236, 20, 'l', 0.08);  // beide voeten bijna samen
  if (!(Math.abs(c.r.vd) < 0.5 && c.r.braking)) bad.push(`samen: zijwaarts ${c.r.vd.toFixed(1)} m/s`);
  let sb = 0; for (let s = 800; s < 1200; s += 2) { W.main.at(s, F); if (Math.abs(F.k) > 0.008) { sb = s; break; } }
  W.main.at(sb + 10, F);
  const b = go(sb, 24, F.k > 0 ? 'r' : 'l', 1.0);   // bocht: powerslide bezig
  if (!(b.slid && !b.boost && !b.r.boosting && b.r.boost === 0 && b.r.braking && b.r.v < b.v0 - 1 && Math.abs(b.r.d - b.d0) < 0.6)) bad.push(`bocht: slide ${b.slid}, boost vertrokken ${b.boost}, lading ${b.r.boost.toFixed(2)}, opzij ${(b.r.d - b.d0).toFixed(1)} m`);
  console.log(`remmen terwijl je stuurt: recht stuk blijft ${a.r.vd.toFixed(1)} m/s opzij sturen; samen = rechtdoor (${c.r.vd.toFixed(1)}); in een bocht houdt de slee haar lijn (${(b.r.d - b.d0).toFixed(1)} m) zonder boost — ${bad.length ? 'FOUT: ' + bad.join('; ') : 'ok'}`);
  if (bad.length) process.exitCode = 1;
}

// Mechanics uit de keuzelijst (30 nov): raketstart, boostplaat, poortje, diepe sneeuw, slipstream, trick.
{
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
    for (let i = 0; i < 240; i++) { Object.assign(o, { path: 0, s: p.s + 8, d: p.d, mode: 'race' }); if (i === 0) Object.assign(p, { path: 0, s: 1240, d: 0, v: 20 }); stepRace(R, none, 1 / 120, T, S, t); t += 1 / 120; if (p.ev.includes('draft')) ev = true; }
    if (!(ev && p.draft === 1)) bad.push(`slipstream: draft ${p.draft}`); out.push(`slipstream na 2 s achter een slee: ${ev ? 'aan' : 'uit'}`); }
  // trick: tik met een voet terwijl je over de schans rijdt
  const j = W.jumps[1], tik = drive(0, j.s - 12, j.d, 20, 2.5, () => {}, (r) => (!r.air && r.h > 0.3 && r.h < 0.9 ? { l: true, r: false } : none)), geen = drive(0, j.s - 12, j.d, 20, 2.5);
  if (!(tik.evs.includes('trick') && tik.evs.includes('trickland') && !geen.evs.includes('trick'))) bad.push(`trick: ${tik.evs.join(',')}`);
  console.log(`mechanics: ${out.join('; ')}; boostplaat, poortje en trick — ${bad.length ? 'FOUT: ' + bad.join('; ') : 'ok'}`);
  if (bad.length) process.exitCode = 1;
}
