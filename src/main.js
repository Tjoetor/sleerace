import { buildWorld } from './track.js';
import { createRace, gridRace, goRace, stepRace, useItem } from './sim.js';
import { T, DEFAULTS, FIELDS, S, STAGE, loadStored, saveStored } from './tune.js';
import { createView } from './view.js';
import { createInput } from './input.js';
import { createHud, fmtTime } from './hud.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage');
if (STAGE >= 5) loadStored();
const W = buildWorld();
const view = createView($('c'), W);
const feet = createInput(stage);
const R = createRace(W);
const player = R.player;
for (const r of R.racers) view.addRider(r);
view.setBoxes(R.boxes);
gridRace(R);
const hud = createHud(W, R);

const STEP = 1 / 120, F = {};
const STEPNAME = ['', 'a · baan en besturing', 'b · + remmeter en powerslide', 'c · + tegenstanders en klassement', 'd · + items', 'f · + afgrond, brug en duwen'];
$('tag').textContent = 'Grijs prototype · stap ' + STEPNAME[STAGE];
$('sub').textContent = 'Kemahdhöhe → Altenmarkt · grijs prototype, stap ' + 'abcdf'[STAGE - 1];
$('tips').textContent = ['Te snel tegen de wand of een boom is een crash. Oranje schans is een sprong.',
  STAGE >= 2 ? 'Voet lang houden in een bocht = powerslide: die laadt je boost, loslaten = boost. Remmen kost remenergie.' : '',
  STAGE >= 4 ? 'Gele blokken geven een item: tik op het itemvak.' : '',
  STAGE >= 5 ? 'Tegen iemand aan sturen is duwen. Gele rand = afgrond.' : ''].filter(Boolean).join(' ');

let state = 'menu', countT = 0, endT = 0, acc = 0, last = 0, raceT = 0, usedShort = false, auto = false, paused = false, tuneOpen = false, place = 0;

function start() {
  gridRace(R); view.resetCamera(); usedShort = false; raceT = 0;
  state = 'count'; countT = 3; acc = 0;
  $('startScr').classList.add('hide'); $('endScr').classList.add('hide');
}
function finish() {
  $('resPlace').textContent = STAGE >= 3 ? `${place}e van ${R.racers.length}` : 'FINISH!';
  $('resTime').textContent = fmtTime(player.time);
  const bits = [`${player.crashes} ${player.crashes === 1 ? 'crash' : 'crashes'}` + (player.falls ? ` (${player.falls}x de afgrond in)` : ''), `top ${Math.round(player.topV * 3.6)} km/u`];
  if (STAGE >= 2) bits.push(`langste powerslide ${player.bestSlide.toFixed(1).replace('.', ',')} s`);
  bits.push(usedShort ? 'via de shortcut' : 'via de veilige route');
  $('resInfo').textContent = bits.join(' · ');
  $('banner').classList.remove('show');
  $('endScr').classList.remove('hide');
}
$('go').addEventListener('click', start);
$('again').addEventListener('click', start);
$('menu').addEventListener('click', () => { $('endScr').classList.add('hide'); $('startScr').classList.remove('hide'); state = 'menu'; gridRace(R); view.resetCamera(); });

function fire() { if (state === 'race' && player.item) { hud.banner(player.item === 'bal' ? 'GOOI!' : 'TURBO!', 0.7, 'go'); useItem(R, player, T); } }
$('item').addEventListener('pointerdown', (e) => { e.preventDefault(); fire(); });
window.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); fire(); } });

function layout() {
  const w = stage.clientWidth, h = stage.clientHeight;
  view.resize(w, h);
  paused = h > w * 1.05;
  $('rotate').classList.toggle('hide', !paused);
}
window.addEventListener('resize', layout); window.addEventListener('orientationchange', () => setTimeout(layout, 250));
layout();

// ---- moeilijkheid per speler (startscherm) en verborgen tuning-paneel (drie keer tikken linksboven)
function seg(host, label, opts, get, setv) {
  const row = document.createElement('div'); row.className = 'seg';
  const l = document.createElement('span'); l.textContent = label; row.appendChild(l);
  const btns = opts.map(([txt, val]) => { const b = document.createElement('button'); b.textContent = txt; b.addEventListener('click', () => { setv(val); saveStored(); paint(); }); row.appendChild(b); return [b, val]; });
  const paint = () => btns.forEach(([b, v]) => b.classList.toggle('sel', get() === v));
  paint(); host.appendChild(row); return paint;
}
if (STAGE >= 5) {
  const host = $('settings'); host.classList.remove('hide');
  seg(host, 'Stuurhulp', [['Uit', false], ['Aan', true]], () => S.assist, (v) => { S.assist = v; });
  seg(host, 'Tegenstanders', [['Traag', 0], ['Normaal', 1], ['Snel', 2]], () => S.ai, (v) => { S.ai = v; });
  seg(host, 'Rem laadt op', [['Normaal', false], ['2x sneller', true]], () => S.fastRegen, (v) => { S.fastRegen = v; });

  const list = $('tuneList'), rows = [];
  for (const [k, label, min, max, step] of FIELDS) {
    const row = document.createElement('label'); row.className = 'trow';
    const name = document.createElement('span'); name.textContent = label;
    const val = document.createElement('b');
    const inp = document.createElement('input'); inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step;
    const paint = () => { inp.value = T[k]; val.textContent = String(+T[k].toFixed(2)).replace('.', ','); row.classList.toggle('chg', T[k] !== DEFAULTS[k]); };
    inp.addEventListener('input', () => { T[k] = Number(inp.value); paint(); saveStored(); });
    row.append(name, val, inp); list.appendChild(row); rows.push(paint); paint();
  }
  const open = (on) => { tuneOpen = on; $('tune').classList.toggle('hide', !on); if (on) rows.forEach((p) => p()); };
  $('tuneClose').addEventListener('click', () => open(false));
  $('tuneReset').addEventListener('click', () => { Object.assign(T, DEFAULTS); saveStored(); rows.forEach((p) => p()); });
  let taps = [];
  $('corner').addEventListener('pointerdown', () => { const now = performance.now(); taps = taps.filter((t) => now - t < 1200); taps.push(now); if (taps.length >= 3) { taps = []; open(true); } });
  window.addEventListener('keydown', (e) => { if (e.key === 't') open(!tuneOpen); });
}

function tick(dt) {
  if (state === 'count') {
    const before = Math.ceil(countT); countT -= dt;
    const now = Math.ceil(countT);
    if (countT <= 0) { state = 'race'; goRace(R); hud.banner('GO!', 0.8, 'go'); }
    else if (now !== before || before === 3 && countT > 2.95) hud.banner(String(now), 0.9, 'count');
  }
  if (state === 'end' && endT > 0) { endT -= dt; if (endT <= 0) finish(); }
  acc += dt;
  while (acc >= STEP) {
    acc -= STEP; raceT += STEP;
    stepRace(R, auto ? null : feet, STEP, T, S, raceT);
    for (const ev of player.ev) {
      if (ev === 'crash') hud.banner('CRASH!', 1.2, 'crash');
      else if (ev === 'fall') hud.banner('DE AFGROND IN!', 1.6, 'crash');
      else if (ev === 'pushed') hud.banner('GEDUWD!', 0.8, 'crash');
      else if (ev === 'push') hud.banner('DUW!', 0.6, 'go');
      else if (ev === 'shortcut') { usedShort = true; hud.banner('SHORTCUT!', 1.1, 'go'); }
      else if (ev === 'jump') hud.banner('SPRONG!', 0.7, 'go');
      else if (ev === 'boost') hud.banner('BOOST!', 0.7, 'go');
      else if (ev === 'brakeEmpty') hud.banner('REM LEEG!', 1.1, 'crash');
      else if (ev === 'item') hud.banner(player.item === 'bal' ? 'SNEEUWBAL!' : 'THERMOS!', 0.8, 'go');
      else if (ev === 'hit') hud.banner('GERAAKT!', 1.0, 'crash');
      else if (ev === 'raak') hud.banner('RAAK!', 0.9, 'go');
      else if (ev === 'finish') { state = 'end'; endT = 1.6; place = player.rank; hud.banner('FINISH!', 1.6, 'go'); }
    }
  }
}

function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
  const stop = paused || tuneOpen;
  if (!stop) tick(dt);
  W.paths[player.path].at(player.s, F);
  hud.update(R, state === 'race' && !auto ? feet : { l: player.footL, r: player.footR }, F, stop ? 0 : dt);
  view.render(R, stop ? 0 : dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// haakjes voor de headless test
window.__game = { W, T, S, R, player, start, tick, view, STAGE, get state() { return state; }, setAuto(o) { auto = !!o; }, feet, fire };
