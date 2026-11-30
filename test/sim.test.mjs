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
