import { buildWorld, TRACKS, TRACK_IDS } from './track.js';
import { createRace, createRacer, makeBot, gridRace, goRace, stepRace, useItem, packState, applyRemote, addBall, dropBall, stormAhead, KEYS } from './sim.js';
import { createSound } from './sound.js';
import { joinRoom } from './net.js';
import { createAccounts, nameOk, cleanName } from './account.js';
import { PARTS, LABEL, PALETTE, DEFAULT as LOOK0, randomLook, cleanLook } from './look.js';
import { createPreview } from './preview.js';
import * as BK from './beker.js';
import { CATS, CAT_LABEL, ITEMS, item, emptyShop, cleanShop, newest, owns, buy, wear, gear, gearTune, racePoints } from './shop.js';
import { T, DEFAULTS, FIELDS, S, STAGE, loadStored, saveStored } from './tune.js';
import { createView } from './view.js';
import { createInput } from './input.js';
import { createHud, fmtTime } from './hud.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage');
if (STAGE >= 5) loadStored();
// Online: een link met ?k=CODE is een kamer. Dan rijden alleen mensen; zonder code speel je alleen tegen de computer.
// Openen = altijd het startscherm. Een link met ?k=CODE bij een koude start (icoon, gedeelde link) wordt onthouden als kamer
// en uit de adresbalk gehaald; "Online spelen" brengt je er dan met één tik heen. Sprongen binnen het spel gaan via nav() en houden ?k.
const nav = (q) => { try { sessionStorage.setItem('sleerace.nav', '1'); } catch (e) { /* geen opslag */ } location.search = q; };
const Q = new URLSearchParams(location.search);
let LINKROOM = '';   // kamer uit een gedeelde link die net geopend werd (koude start): een gast gaat er meteen heen
{ let inApp = false; try { inApp = !!sessionStorage.getItem('sleerace.nav'); sessionStorage.removeItem('sleerace.nav'); } catch (e) { /* geen opslag */ }
  const k0 = (Q.get('k') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
  if (k0 && !inApp && !Q.has('lokaal') && !navigator.webdriver) {
    try { localStorage.setItem('sleerace.kamer', k0); } catch (e) { /* geen opslag */ }
    LINKROOM = k0; Q.delete('k'); history.replaceState(null, '', location.pathname + (Q.toString() ? '?' + Q : ''));
  } }
const ROOM = (Q.get('k') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16), ONLINE = !!ROOM;
// Piste: ?p=duwgraat, anders de laatst gekozen. Een andere piste kiezen laadt de pagina opnieuw (het 3D-landschap wordt rond de baan gebouwd).
// Online rijdt iedereen de piste van wie de race start: wie een andere heeft, laadt die automatisch.
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch (e) { /* geen opslag */ } return ''; };
const PISTE = TRACKS[Q.get('p')] ? Q.get('p') : TRACKS[store('sleerace.piste')] ? store('sleerace.piste') : 'flachau';
store('sleerace.piste', PISTE);
function goPiste(id, keepHost) {
  if (!TRACKS[id] || id === PISTE) return;
  store('sleerace.piste', id);
  if (keepHost) try { sessionStorage.setItem('sleerace.host', '1'); } catch (e) { /* geen opslag */ }
  const q = new URLSearchParams(location.search); q.set('p', id); nav('?' + q.toString());
}
// kampioenschap: de lopende beker bepaalt de piste (solo). Staat de verkeerde piste open, dan meteen naar de juiste.
let CUP = ONLINE ? null : BK.current();
if (CUP && CUP.i >= 4) { BK.stop(); CUP = null; }
if (CUP && BK.expected(CUP) !== PISTE) goPiste(BK.expected(CUP));
const W = buildWorld(PISTE);
const view = createView($('c'), W);
const feet = createInput(stage);
const R = createRace(W, ONLINE ? 0 : 11);
const player = R.player;
for (const r of R.racers) view.addRider(r);
view.setBoxes(R.boxes);
gridRace(R);
const hud = createHud(W, R);

let me = null, newRec = false, recWas = 0;   // ingelogde speler { id, naam, beheerder } (zie accounts hieronder)
const STEP = 1 / 120, F = {};
const STEPNAME = ['', 'a · baan en besturing', 'b · + remmeter en powerslide', 'c · + tegenstanders en klassement', 'd · + items', 'f · + afgrond, brug en duwen'];
$('tag').textContent = 'Grijs prototype · stap ' + STEPNAME[STAGE];
$('sub').textContent = W.sub + ' · grijs prototype, stap ' + 'abcdf'[STAGE - 1];
// spelregels: korte regels met een icoontje (het 3D-beeld zet "Gele blokken" om in "Sneeuwvlokken")
$('tips').innerHTML = [['CRASH', 'te snel tegen een boom of de wand', 1], ['SPRONG', 'over de oranje schans', 1],
  ['BOOST', 'voet lang vast in de bocht, dan loslaten', 2], ['ITEM', 'pak een gele blok, tik op het itemvak', 4],
  ['DUWEN', 'stuur tegen iemand aan', 5], ['AFGROND', 'gele rand: niet erover!', 5]]
  .filter((t) => STAGE >= t[2]).map(([k, t]) => `<li><b>${k}</b><span>${t}</span></li>`).join('');
// uitleg en instellingen in een eigen venster; de eerste keer opent de uitleg vanzelf
{ const pop = (id, on) => $(id).classList.toggle('hide', !on);
  $('helpBtn').addEventListener('click', () => pop('helpPop', true)); $('helpOk').addEventListener('click', () => pop('helpPop', false));
  $('setBtn').addEventListener('click', () => pop('setPop', true)); $('setOk').addEventListener('click', () => pop('setPop', false));
  let seen = false; try { seen = !!localStorage.getItem('sleerace.uitleg'); localStorage.setItem('sleerace.uitleg', '1'); } catch (e) { /* geen opslag */ }
  if (!seen) pop('helpPop', true); }

const snd = createSound();
// een browser laat pas geluid toe na een aanraking of toets
for (const e of ['pointerdown', 'touchend', 'keydown']) window.addEventListener(e, () => snd.unlock(), { capture: true, passive: true });
let state = 'menu', countT = 0, endT = 0, acc = 0, last = 0, raceT = 0, usedShort = false, auto = false, paused = false, tuneOpen = false, place = 0;

// ---- winkel (8 dec 2026): punten verdienen en onderdelen kopen voor slee, boots en hoofd (regels en onderdelen: shop.js).
// De toestand staat op dit toestel (per speler) en bij je account; de kopie die het meest verdiende, telt. Zonder account: alleen op dit toestel.
const COIN = '<svg class="coin" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#ffc928"/><g stroke="#16202e" stroke-width="3" stroke-linecap="round"><path d="M20 7v26M8.7 13.5l22.6 13M8.7 26.5l22.6-13"/></g></svg>';
let shop = emptyShop(), shopCat = 'slee', nTricks = 0, nSlides = 0, shopSaving = null, shopDirty = false;
const shopKey = () => 'sleerace.winkel.' + (me ? me.id : 'gast');
function shopApply() {   // wat je draagt, werkt alleen op je eigen slee
  const g = gear(shop); player.tune = gearTune(T, g.mul); player.pushMul = g.push; player.stormMul = g.storm;
  $('ptsTxt').textContent = shop.p; $('shPts').textContent = shop.p;
}
function shopLoad() {   // bij het openen en na inloggen
  let loc = null; try { loc = JSON.parse(localStorage.getItem(shopKey())); } catch (e) { /* geen opslag */ }
  shop = cleanShop(loc); if (me && me.winkel) shop = newest(shop, cleanShop(me.winkel));
  shopApply();
  const who = me; if (who && ACC) ACC.loadShop().then((w) => { if (w && me === who && newest(shop, w) === w) { shop = w; shopApply(); if (!$('shopPop').classList.contains('hide')) shopDraw(); } }).catch(() => {});
}
async function shopSave() {
  try { localStorage.setItem(shopKey(), JSON.stringify(shop)); } catch (e) { /* geen opslag */ }
  if (!me || !ACC) return;
  shopDirty = true; if (shopSaving) return;   // één tegelijk; wat intussen verandert, gaat erna mee
  while (shopDirty) { shopDirty = false; shopSaving = ACC.saveShop(shop); try { await shopSaving; me.winkel = cleanShop(shop); } catch (e) { /* geen internet: het staat op dit toestel en gaat de volgende keer mee */ } }
  shopSaving = null;
}
function earn(n) { shop.p += n; shop.t += n; shopApply(); shopSave(); }
function shopDraw() {
  const base = location.pathname.includes('/grijs/') ? '../assets/winkel/' : 'assets/winkel/';
  $('shTabs').innerHTML = CATS.map((c) => `<button data-c="${c}" class="${c === shopCat ? 'on' : ''}">${CAT_LABEL[c]}</button>`).join('');
  $('shGrid').innerHTML = ITEMS.filter((i) => i.cat === shopCat).map((i) => {
    const on = shop.a[i.cat] === i.id, has = owns(shop, i.id), short = i.prijs - shop.p;
    const btn = on ? '<button class="act" disabled>IN GEBRUIK</button>' : has ? `<button class="ghost" data-wear="${i.id}">GEBRUIK</button>`
      : short <= 0 ? `<button data-buy="${i.id}">${COIN}${i.prijs}</button>` : `<button class="lock" disabled>${COIN}${i.prijs} · nog ${short}</button>`;
    const pm = i.plus ? `<div class="pm"><i>+</i>${i.plus}</div><div class="pm min"><i>−</i>${i.min}</div>` : `<div class="pm info">${i.info}</div>`;
    return `<div class="shCard${on ? ' on' : ''}"><div class="pic"><img src="${base}${i.id}.webp" alt=""></div><b>${i.naam}</b>${pm}${btn}</div>`;
  }).join('');
}
function shopOpen(on) { $('shopPop').classList.toggle('hide', !on); if (on) { $('shMsg').textContent = 'Elk onderdeel heeft een plus en een min. Je draagt er één per soort.'; shopDraw(); } }
$('shopBtn').addEventListener('click', () => shopOpen(true)); $('shopClose').addEventListener('click', () => shopOpen(false));
$('shTabs').addEventListener('click', (e) => { const c = e.target.dataset && e.target.dataset.c; if (c) { shopCat = c; shopDraw(); } });
$('shGrid').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const id = b.dataset.buy || b.dataset.wear; if (!id) return;
  if (b.dataset.buy && b.dataset.sure !== '1') {   // kopen vraagt een tweede tik: een kind tikt snel mis
    for (const x of $('shGrid').querySelectorAll('[data-sure]')) { x.dataset.sure = ''; x.innerHTML = COIN + item(x.dataset.buy).prijs; }
    b.dataset.sure = '1'; b.textContent = 'ZEKER? TIK NOG EENS'; b.style.fontSize = '1em'; $('shMsg').textContent = item(id).naam + ' kopen voor ' + item(id).prijs + ' punten?'; return;
  }
  if (b.dataset.buy ? buy(shop, id) : wear(shop, id)) { $('shMsg').textContent = item(id).naam + (b.dataset.buy ? ' gekocht en in gebruik!' : ' in gebruik.'); shopApply(); shopSave(); shopDraw(); }
});
$('endShop').addEventListener('click', () => { $('endScr').classList.add('hide'); $('startScr').classList.remove('hide'); state = 'menu'; gridRace(R); view.resetCamera(); shopOpen(true); });

// ---- kampioenschap: kiezen, balk op het startscherm, stand na elke race
const racerName = (id) => (String(id) === String(player.id) ? (me ? me.naam : lsGetN('sleerace.naam') || 'Jij') : BK.BOT_NAMES[(Number(id) - 1) % BK.BOT_NAMES.length] || 'Slee');
function lsGetN(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
const MEDAL = (pos, big) => { const c = ['#ffc928', '#cfd8e3', '#d98a4e'][pos]; return `<svg class="medal${big ? ' big' : ''}" viewBox="0 0 40 48" aria-hidden="true"><path d="M10 0h8l4 14-6 4zM30 0h-8l-4 14 6 4z" fill="#e5352b"/><circle cx="20" cy="30" r="15" fill="${c}" stroke="#16202e" stroke-width="2.5"/><text x="20" y="36" text-anchor="middle" font-size="16" font-weight="900" fill="#16202e">${pos + 1}</text></svg>`; };
function cupUi() {
  const on = !!CUP && !ONLINE;
  $('pistes').classList.toggle('hide', on); $('cupBar').classList.toggle('hide', !on); $('cupBtn').classList.toggle('hide', ONLINE || on);
  if (!on) return;
  const c = BK.cup(CUP.cup);
  $('cupBar').innerHTML = `<b style="--k:${c.kleur}">${c.naam}</b><span>Race ${CUP.i + 1} van 4 · ${W.name}</span><div class="cupDots">${c.pistes.map((p, k) => `<i class="${k < CUP.i ? 'd' : k === CUP.i ? 'n' : ''}">${TRACKS[p] ? TRACKS[p].btn : p}</i>`).join('')}</div>` +
    (CUP.i > 0 ? `<small>Jij staat ${BK.standings(CUP).findIndex(([id]) => id === String(player.id)) + 1}e met ${CUP.pts[player.id] || 0} punten</small>` : '<small>4 races. Na elke race punten: de meeste punten wint de beker.</small>') + '<button id="cupStop" class="link">stoppen met de beker</button>';
  $('cupStop').addEventListener('click', () => { BK.stop(); CUP = null; cupUi(); });
}
function cupPop(on) {
  $('cupPop').classList.toggle('hide', !on); if (!on) return;
  const b = BK.best();
  $('cups').innerHTML = BK.CUPS.map((c) => `<button class="cupCard" data-c="${c.id}" style="--k:${c.kleur}"><div class="cupTop">${b[c.id] != null ? MEDAL(b[c.id]) : '<span class="cupNone"></span>'}<div><b>${c.naam}</b><small>${c.sub}</small></div></div><ol>${c.pistes.map((p) => `<li>${TRACKS[p] ? TRACKS[p].name : p}</li>`).join('')}</ol></button>`).join('');
}
$('cupBtn').addEventListener('click', () => cupPop(true)); $('cupClose').addEventListener('click', () => cupPop(false));
$('cups').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b) return; CUP = BK.begin(b.dataset.c); cupPop(false); if (BK.expected(CUP) !== PISTE) goPiste(BK.expected(CUP)); else cupUi(); });
function cupFinish(pts) {
  const order = (R.order || R.racers).map((r) => String(r.id));
  CUP = BK.scoreRace(CUP, order);
  const st = BK.standings(CUP), meId = String(player.id), myPos = st.findIndex(([id]) => id === meId), last = CUP.i >= 4;
  let head = `${place}e in de race`, extra = '';
  if (last) {
    const pos = BK.finishCup(CUP, meId), c = BK.cup(CUP.cup);
    if (pos >= 0 && pos < 3) { earn(BK.TROPHY_BONUS[pos]); head = c.naam + ': ' + BK.TROPHY[pos] + '!'; extra = `<div class="cupWin">${MEDAL(pos, true)}<span>+${BK.TROPHY_BONUS[pos]} punten voor je beker</span></div>`; snd.ev('finish'); }
    else head = c.naam + ': ' + (pos + 1) + 'e';
  }
  $('resPlace').textContent = head;
  $('resTime').classList.add('hide'); $('resRec').textContent = newRec ? 'NIEUW RECORD OP ' + W.name.toUpperCase() + '!' : ''; $('resRec').classList.toggle('new', newRec);
  $('resInfo').textContent = (last ? 'Eindstand na 4 races' : `Stand na race ${CUP.i} van 4`) + ' · jouw tijd ' + fmtTime(player.time);
  const show = st.slice(0, 6); if (myPos >= 6) show.push(st[myPos]);
  const lastPts = Object.fromEntries(CUP.last.map(([id, , p]) => [id, p]));
  $('resPts').innerHTML = extra + '<div class="cupTab">' + show.map(([id, n]) => `<div class="${id === meId ? 'me' : ''}"><span>${st.findIndex(([x]) => x === id) + 1}. ${racerName(id)}</span><em>+${lastPts[id] || 0}</em><b>${n}</b></div>`).join('') + '</div>' +
    (pts ? `<p class="cupShop">${COIN}+${pts.total} winkelpunten</p>` : '');
  $('again').classList.add('hide'); $('menu').classList.add('hide'); $('cupNext').classList.remove('hide');
  $('cupNext').textContent = last ? 'KLAAR' : 'VOLGENDE RACE';
  $('banner').classList.remove('show'); $('endScr').classList.remove('hide');
}
$('cupNext').addEventListener('click', () => {
  if (CUP && CUP.i < 4) { goPiste(BK.expected(CUP)); if (BK.expected(CUP) === PISTE) { $('endScr').classList.add('hide'); $('startScr').classList.remove('hide'); state = 'menu'; gridRace(R); view.resetCamera(); cupUi(); } return; }
  BK.stop(); CUP = null; $('cupNext').classList.add('hide'); $('resTime').classList.remove('hide'); $('again').classList.remove('hide'); $('menu').classList.remove('hide');
  $('endScr').classList.add('hide'); $('startScr').classList.remove('hide'); state = 'menu'; gridRace(R); view.resetCamera(); cupUi();
});

// ---- pauze (15 dec 2026): knop rechtsboven tijdens de race. Solo staat alles stil; online loopt de race door.
let held = false, pbWas = false;
function pauseOpen(on) {
  if (on && state !== 'race' && state !== 'count') return;
  held = on && !ONLINE; $('pausePop').classList.toggle('hide', !on);
  $('psAgain').classList.toggle('hide', ONLINE); $('psNote').textContent = ONLINE ? 'Online loopt de race gewoon door.' : CUP ? BK.cup(CUP.cup).naam + ' · race ' + (CUP.i + 1) + ' van 4' : W.name;
}
$('pauseBtn').addEventListener('click', () => pauseOpen(true));
$('psGo').addEventListener('click', () => pauseOpen(false));
$('psAgain').addEventListener('click', () => { pauseOpen(false); start(); });
$('psStop').addEventListener('click', () => {
  pauseOpen(false); $('banner').classList.remove('show'); $('endScr').classList.add('hide'); $('startScr').classList.remove('hide'); state = 'menu'; teach(false);
  if (ONLINE) { if (hostSince) { hostSince = 0; net.rename(); } lobbyUi(); } else { gridRace(R); view.resetCamera(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && !ONLINE && (state === 'race' || state === 'count')) pauseOpen(true); });   // app naar de achtergrond: pauze

function start() {
  if (ONLINE) setBots(raceHost === net.id ? Math.max(0, FIELD - 1 - remotes.size) : bots.some((b) => !b.remote) ? 0 : bots.length, raceHost === net.id);
  gridRace(R);
  // online: de computer-sleeën van de starter staan in rijen van drie net achter en net voor de mensen
  if (ONLINE) bots.forEach((b, k) => { if (b.remote) return; const row = Math.floor(k / 3), n = Math.floor(row / 2) + 1; b.s = W.sStart + (row % 2 ? 5 : -5) * n; b.d = [0, -4, 4][k % 3]; b.prog = b.s; b.delay = 0.1 * n; });
  if (ONLINE) { const ids = [net.id, ...remotes.keys()].sort(); player.s = W.sStart; player.d = [-4, 4, 0, -2, 2, -5.5, 5.5][ids.indexOf(net.id) % 7]; player.delay = 0; } view.resetCamera(); usedShort = false; raceT = 0; nTricks = 0; nSlides = 0;
  state = 'count'; countT = 3; acc = 0;
  teach(true);   // remmen was voor de kids niet duidelijk: toon het bij elke start, tijdens het aftellen; bij GO is het weg
  $('startScr').classList.add('hide'); $('endScr').classList.add('hide');
}
function teach(on) { if (STAGE < 2) return; $('tip').classList.toggle('hide', !on); $('tip').parentElement.classList.toggle('teach', on); }
// persoonlijke records per piste (alleen solo, alleen zelf gereden): sleerace.records = { piste: seconden }
const records = () => { try { return JSON.parse(localStorage.getItem('sleerace.records')) || {}; } catch (e) { return {}; } };
function finish() {
  const pts = auto ? null : racePoints(place, nTricks, nSlides);   // de stuurautomaat (tests, demo) verdient niets
  if (pts) earn(pts.total);
  newRec = false;
  if (!ONLINE && !auto && player.finished && player.time > 0) {
    const rc = records(), old = rc[PISTE];
    if (!old || player.time < old) { newRec = true; rc[PISTE] = +player.time.toFixed(2); try { localStorage.setItem('sleerace.records', JSON.stringify(rc)); } catch (e) { /* geen opslag */ } }
    recWas = old || 0;
  }
  if (CUP) return cupFinish(pts);
  if (ONLINE) {   // online: na de race gewoon terug naar het startscherm, met je uitslag erbij
    $('lastTxt').textContent = `Vorige race: ${place}e van ${R.racers.length} in ${fmtTime(player.time)}` + (pts ? ` · +${pts.total} punten` : '');
    $('banner').classList.remove('show'); $('startScr').classList.remove('hide'); state = 'menu';
    if (hostSince) { hostSince = 0; net.rename(); }
    lobbyUi(); return;
  }
  $('resPlace').textContent = STAGE >= 3 ? `${place}e van ${R.racers.length}` : 'FINISH!';
  $('resTime').textContent = fmtTime(player.time);
  $('resRec').textContent = newRec ? (recWas ? 'NIEUW RECORD! (was ' + fmtTime(recWas) + ')' : 'EERSTE RECORD OP DEZE PISTE!') : records()[PISTE] ? 'Record: ' + fmtTime(records()[PISTE]) : '';
  $('resRec').classList.toggle('new', newRec);
  const bits = [`${player.crashes} ${player.crashes === 1 ? 'crash' : 'crashes'}` + (player.falls ? ` (${player.falls}x de afgrond in)` : ''), `top ${Math.round(player.topV * 3.6)} km/u`];
  if (STAGE >= 2) bits.push(`langste powerslide ${player.bestSlide.toFixed(1).replace('.', ',')} s`);
  bits.push(usedShort ? 'via de shortcut' : 'via de veilige route');
  $('resInfo').textContent = bits.join(' · ');
  $('resPts').innerHTML = pts ? pts.rows.map(([t, n]) => `<div><span>${t}</span><b>+${n}</b></div>`).join('') + `<div class="tot"><span>Samen</span><b>${COIN}+${pts.total}</b></div>` : '';
  $('banner').classList.remove('show');
  $('endScr').classList.remove('hide');
}
const startAll = () => {
  if (!ONLINE) return start();
  const h = starter();
  if (!h) { hostSince = Date.now(); net.rename(); lobbyUi(); }            // "Nieuwe race": jij wordt de starter
  else if (h.id === net.id) { net.send('go', PISTE); raceHost = net.id; start(); }   // alleen de starter start, voor iedereen; zijn toestel stuurt ook de computer-sleeën
};
$('go').addEventListener('click', startAll);
{ const b = $('snd'), paint = () => { b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="#fff"/>' + (snd.isOn() ? '<path d="M15.5 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>') + '</svg>'; }; b.addEventListener('click', () => { snd.setOn(!snd.isOn()); paint(); if (snd.isOn()) snd.ev('item'); }); paint(); }
$('again').addEventListener('click', startAll);
$('menu').addEventListener('click', () => { $('endScr').classList.add('hide'); $('startScr').classList.remove('hide'); state = 'menu'; gridRace(R); view.resetCamera(); });

// ---- online: lobby en de sleeën van de anderen. Wie "Nieuwe race" kiest, is de starter; alleen die kan starten.
const remotes = new Map(), LOOKS = [[0xe91e8c, 0xffffff], [0x23b26d, 0xffc928], [0xff8a1f, 0x39c6f0], [0x8e44ad, 0x16181d], [0x16a3a3, 0xe5352b], [0x2f7de1, 0xffffff]];   // roze en groen eerst: die steken op het kaartje af tegen blauw, rood en zwart
let net = null, sendAcc = 0, hostSince = 0, peersNow = [];
try { if (ONLINE && sessionStorage.getItem('sleerace.host')) hostSince = Date.now(); sessionStorage.removeItem('sleerace.host'); } catch (e) { /* geen opslag */ }   // de starter die een andere piste koos, blijft starter
// Computer-sleeën online: het veld wordt aangevuld tot FIELD. Het toestel van de starter (raceHost) simuleert ze en stuurt ze mee
// in zijn eigen bericht; op de andere toestellen zijn het `remote`-sleeën. Valt de starter weg, dan verdwijnen ze.
const FIELD = 12, bots = [];
let raceHost = '', hostSeen = 0;
function setBots(n, mine) {
  if (bots.length === n && bots.every((b) => !!b.remote !== mine)) return;
  for (const b of bots) { R.racers.splice(R.racers.indexOf(b), 1); view.removeRider(b.id); }
  bots.length = 0;
  for (let i = 0; i < n; i++) { const b = makeBot(i, 'b' + i); b.bot = true; if (!mine) { b.ai = null; b.remote = true; } R.racers.push(b); view.addRider(b); bots.push(b); }
}
// zolang een andere mens nog rijdt, blijft de starter zijn computer-sleeën doorsturen, ook als hij zelf al terug in de lobby is
const hostLive = () => raceHost === net.id && bots.length > 0 && [...remotes.values()].some((h) => !h.finished && (h.mode === 'race' || h.mode === 'crash' || h.mode === 'wait'));
const starter = () => { let h = hostSince ? { id: net.id, host: hostSince, name: 'jij' } : null; for (const p of peersNow) if (p.host && (!h || p.host < h.host)) h = p; return h; };
function lobbyUi() {
  const h = starter(), mine = h && h.id === net.id, n = peersNow.length;
  $('who').textContent = n ? 'Er zijn er nu ' + (n + 1) + ': jij, ' + peersNow.map((p) => p.name).join(', ') : 'Je bent hier nog alleen. Zie je de anderen niet? Kijk of iedereen dezelfde kamercode heeft.';
  $('go').classList.toggle('hide', !!h && !mine);
  $('go').textContent = mine ? 'START' : 'NIEUWE RACE';
  $('roomTxt').textContent = (!h ? 'Kies "Nieuwe race" om een race klaar te zetten.' : mine ? 'Jij start. Wacht tot iedereen er is en druk dan op START.' : h.name + ' start de race. Even wachten…') + ' Piste: ' + W.name + '.';
  // iedereen rijdt de piste van de starter
  if (h && !mine && h.piste && h.piste !== PISTE && TRACKS[h.piste] && state === 'menu') goPiste(h.piste);
}
if (ONLINE) {
  const nameIn = $('nameIn');
  try { nameIn.value = localStorage.getItem('sleerace.naam') || ''; } catch (e) { /* geen opslag */ }
  const myName = () => (me && me.naam) || nameIn.value.trim().slice(0, 12) || 'Speler';
  $('lobby').classList.remove('hide'); $('startScr').classList.add('online');
  // solo spelen kan vanuit de lobby; de kamer wordt onthouden zodat je met één tik terug bent
  try { localStorage.setItem('sleerace.kamer', ROOM); } catch (e) { /* geen opslag */ }
  $('solo').classList.remove('hide'); $('solo').addEventListener('click', () => { nav(''); });
  net = joinRoom(ROOM, () => ({ name: myName(), host: hostSince, piste: PISTE, look: me ? me.look : player.look && !Array.isArray(player.look) ? player.look : null }), Q.has('lokaal'), {
    status: (s) => { $('netTxt').textContent = s; },
    peers: (list) => {
      peersNow = list;
      for (const p of list) {
        let r = remotes.get(p.id);
        if (!r) { r = createRacer(p.id); r.remote = true; r.look = LOOKS[remotes.size % LOOKS.length]; r.s = W.sStart - 6; remotes.set(p.id, r); R.racers.push(r); view.addRider(r); }
        r.name = p.name;
        const lk = cleanLook(p.look); if (lk && (!r.look || Array.isArray(r.look) || JSON.stringify(r.look) !== JSON.stringify(lk))) { r.look = lk; view.setLook(r); }
      }
      for (const [id, r] of remotes) if (!list.some((p) => p.id === id)) { remotes.delete(id); R.racers.splice(R.racers.indexOf(r), 1); view.removeRider(id); }
      if (raceHost && raceHost !== net.id && !list.some((p) => p.id === raceHost)) setBots(0, false);   // de starter is weg: zijn computer-sleeën ook
      lobbyUi();
    },
    msg: (e, d, from) => {
      if (e === 's') {
        const r = remotes.get(from); if (r) applyRemote(r, d, W);
        const bs = d[KEYS.length];   // de starter hangt zijn computer-sleeën achteraan zijn eigen toestand
        if (from === raceHost && Array.isArray(bs)) { setBots(bs.length, false); bs.forEach((a, i) => applyRemote(bots[i], a, W)); hostSeen = performance.now(); }
      } else if (e === 'b') {   // een ander toestel gooit een sneeuwbal: hij vliegt hier mee, en dit toestel beslist of hij de eigen sleeën raakt
        if (d[7] != null && d[7] === net.id) d[7] = player.id;   // een lawine die mij zoekt
        if (state === 'race' || state === 'end' || hostLive()) addBall(R, from, d);
      } else if (e === 'x') {   // een ander toestel laat een sneeuwstorm los: wie hier voor de gooier rijdt, krijgt hem
        if (state === 'race' || hostLive()) stormAhead(R, d[0], T, null);
      } else if (e === 'h') {   // een ander toestel meldt een treffer: [toestel van de gooier, balnummer, afgeketst op een schild, gegooid door de speler zelf]
        dropBall(R, d[0] === net.id ? '' : d[0], d[1]);
        if (d[0] === net.id && d[3] && state === 'race') hud.banner(d[2] ? 'AFGEKETST!' : 'RAAK!', 0.9, d[2] ? 'crash' : 'go');
      } else if (e === 'go') { const h = starter(); if (typeof d === 'string' && d !== PISTE && TRACKS[d]) { goPiste(d); return; } if (!h || h.id === from) { raceHost = from; hostSeen = performance.now(); start(); } }
    },
  });
  lobbyUi();
  // De kamer staat in de lobby met haar naam (uit je favorieten) en code. Nog geen favoriet? Dan kan je ze hier bewaren met een naam.
  const roomUi = () => { const f = favs().find((x) => x.code === ROOM); $('roomName').textContent = f ? f.naam : 'Kamer zonder naam'; $('roomCode').textContent = ROOM; $('favAdd').classList.toggle('hide', !!f); };
  roomUi();
  $('favAdd').addEventListener('click', () => ask('Naam voor deze kamer', 'bv. Met Viktor', '', false, (n) => { setFavs([...favs().filter((x) => x.code !== ROOM), { naam: n, code: ROOM }]); roomUi(); }));
  $('roomOther').addEventListener('click', () => roomPop(true));
  // de lobbylink delen (iPhone: deelmenu; anders kopiëren)
  $('share').addEventListener('click', async () => {
    const url = (/^https?:$/.test(location.protocol) ? location.origin + location.pathname : 'https://tjoetor.github.io/sleerace/') + '?k=' + ROOM, b = $('share');   // in de app (Capacitor) is de pagina capacitor://localhost: deel dan de weblink
    try { if (navigator.share) { await navigator.share({ title: 'Sleerace', text: 'Race mee in mijn kamer!', url }); return; } await navigator.clipboard.writeText(url); b.textContent = 'GEKOPIEERD!'; }
    catch (e) { if (e && e.name === 'AbortError') return; b.textContent = url; }
    setTimeout(() => { b.textContent = 'DEEL LINK'; }, 2500);
  });
  nameIn.addEventListener('change', () => { try { localStorage.setItem('sleerace.naam', nameIn.value); } catch (e) { /* geen opslag */ } net.rename(); });
} else if (window.self === window.top && /^(https?|capacitor):$/.test(location.protocol)) {
  $('online').classList.remove('hide');
  $('online').addEventListener('click', () => roomPop(true));
}

// ---- kamers kiezen (8 dec 2026): een lijst favorieten met een eigen naam ("Gezin", "Met Viktor"), op dit toestel bewaard.
// De gezinskamer staat er standaard in. Tik op een kamer om erheen te gaan; AANPASSEN = naam wijzigen of weghalen.
function favs() {
  let l = null; try { l = JSON.parse(localStorage.getItem('sleerace.kamers')); } catch (e) { /* geen opslag */ }
  return Array.isArray(l) ? l.filter((f) => f && f.code) : [{ naam: 'Gezin', code: '9PJGJ72AKZ' }];
}
function setFavs(l) { try { localStorage.setItem('sleerace.kamers', JSON.stringify(l)); } catch (e) { /* geen opslag */ } }
const cleanCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
function goRoom(c) { c = cleanCode(c); if (!c || c === ROOM) { roomPop(false); return; } const q = new URLSearchParams(location.search); q.set('k', c); nav('?' + q.toString()); }
let favEditing = false;
function roomPop(on) {
  $('roomPop').classList.toggle('hide', !on); if (!on) return;
  const box = $('favs'), l = favs(); box.innerHTML = '';
  // de onthouden kamer (bv. uit een gedeelde link) staat vooraan als ze nog geen favoriet is
  let last = ''; try { last = localStorage.getItem('sleerace.kamer') || ''; } catch (e) { /* geen opslag */ }
  if (!favEditing && last && last !== ROOM && !l.some((f) => f.code === last)) {
    const b = document.createElement('button'), n = document.createElement('b'), c = document.createElement('small'); b.className = 'fav last';
    n.textContent = 'Laatste kamer'; c.textContent = last; b.append(n, c); b.addEventListener('click', () => goRoom(last)); box.append(b);
  }
  $('favEdit').textContent = favEditing ? 'KLAAR' : 'AANPASSEN'; $('favEdit').classList.toggle('hide', !l.length);
  $('favHint').textContent = favEditing ? 'Tik op een kamer om de naam te wijzigen. Rood kruisje = weghalen.' : l.length ? 'Tik op een kamer om erheen te gaan.' : 'Nog geen kamers. Tik een code in of maak een nieuwe kamer.';
  l.forEach((f, i) => {
    const b = document.createElement('button'), n = document.createElement('b'), c = document.createElement('small');
    b.className = 'fav' + (f.code === ROOM ? ' here' : '') + (favEditing ? ' edit' : ''); n.textContent = f.naam; c.textContent = f.code; b.append(n, c);
    if (favEditing) {   // aanpassen: tik op de kamer = nieuwe naam, rood kruisje = weghalen
      const x = document.createElement('span'); x.className = 'del'; x.setAttribute('role', 'button'); x.setAttribute('aria-label', 'Weghalen'); x.innerHTML = '<svg viewBox="0 0 12 12" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M2 2l8 8M10 2l-8 8"/></svg>';
      x.addEventListener('click', (e) => { e.stopPropagation(); setFavs(favs().filter((_, k) => k !== i)); roomPop(true); });
      b.append(x);
      b.addEventListener('click', () => ask('Nieuwe naam', '', f.naam, false, (v) => { const all = favs(); if (all[i]) { all[i].naam = v; setFavs(all); } roomPop(true); }));
    } else b.addEventListener('click', () => goRoom(f.code));
    box.append(b);
  });
}
$('favEdit').addEventListener('click', () => { favEditing = !favEditing; roomPop(true); });
$('roomClose').addEventListener('click', () => { favEditing = false; roomPop(false); });
$('codeGo').addEventListener('click', () => ask('Kamercode', 'bv. 9PJGJ72AKZ', '', true, goRoom));
// Tekst intikken (code, naam van een kamer) gebeurt in een balk bovenaan: het toetsenbord van de iPhone bedekt de onderste helft.
let typDone = null;
function ask(label, hint, val, code, done) {
  const t = $('typIn'); $('typLbl').textContent = label; t.placeholder = hint; t.value = val; t.classList.toggle('code', code);
  t.setAttribute('autocapitalize', code ? 'characters' : 'words'); typDone = done; $('typ').classList.remove('hide'); t.focus();
}
const typClose = () => { $('typ').classList.add('hide'); $('typIn').blur(); typDone = null; window.scrollTo(0, 0); };
const typOk = () => { const v = $('typIn').value.trim().slice(0, 16), d = typDone; if (!v) return; typClose(); if (d) d(v); };
$('typOk').addEventListener('click', typOk); $('typX').addEventListener('click', typClose);
$('typIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') typOk(); });
$('newRoom').addEventListener('click', () => goRoom((Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 8)).toUpperCase()));

// ---- accounts (8 dec 2026): eerst inloggen (staand), daarna het liggende startscherm. Je naam staat linksboven; tik erop om uit te nodigen of uit te loggen.
// Automatische tests (navigator.webdriver) slaan dit over, behalve met ?account=1 of ?account=nep (nep = alles lokaal, zonder Supabase).
const ACCOUNT = Q.has('account') || !navigator.webdriver, ACC = ACCOUNT ? createAccounts(Q.get('account') === 'nep') : null;
const acctOpen = () => !$('acct').classList.contains('hide');
function acShow(id) { $('acct').classList.remove('hide'); for (const s of ['acWelkom', 'acLogin', 'acNew', 'acMaak', 'acDraai']) $(s).classList.toggle('hide', s !== id); layout(); }
function signedIn(m) {
  me = m; guest = false; lsSet('sleerace.gast', null); shopLoad(); $('meName').textContent = m.naam; $('meChip').classList.remove('hide');
  if (m.look) {
    player.look = m.look; view.setLook(player); chipLook(m.look);
  }
  if (ONLINE) { $('nameIn').value = m.naam; $('nameIn').classList.add('hide'); if (net) net.rename(); }
  $('drHi').textContent = 'Welkom, ' + m.naam + '!';
  if (LINKROOM && !ONLINE) { const c = LINKROOM; LINKROOM = ''; goRoom(c); return; }   // net een gedeelde link geopend: meteen de kamer in
  if (stage.clientHeight > stage.clientWidth * 1.05) acShow('acDraai'); else $('acct').classList.add('hide');
  layout();
}
// ---- gast (14 dec 2026): meteen spelen met alleen een naam, zonder account. Een vriend die een gedeelde link opent,
// tikt zijn naam en staat in de kamer. Punten en uiterlijk blijven op dit toestel (sleerace.winkel.gast, sleerace.look).
const lsGet = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const lsSet = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* geen opslag */ } };
let guest = false;
function chipLook(lk) {
  const sv = $('meChip').querySelector('svg'), ps = sv.querySelectorAll('path'), cs = sv.querySelectorAll('circle');   // het poppetje in je naamknop in jouw kleuren
  ps[0].setAttribute('fill', lk.jas); ps[1].setAttribute('fill', lk.muts); cs[1].setAttribute('fill', lk.huid); cs[2].setAttribute('fill', lk.muts);
}
function asGuest(naam) {
  guest = true; me = null; lsSet('sleerace.gast', '1'); lsSet('sleerace.naam', cleanName(naam));
  $('meName').textContent = cleanName(naam); $('meChip').classList.remove('hide');
  let lk = null; try { lk = cleanLook(JSON.parse(lsGet('sleerace.look') || 'null')); } catch (e) { /* oud */ }
  if (lk) { player.look = lk; view.setLook(player); chipLook(lk); }
  if (ONLINE) { $('nameIn').value = cleanName(naam); if (net) net.rename(); }
  shopLoad();
  $('drHi').textContent = 'Welkom, ' + cleanName(naam) + '!';
  if (LINKROOM && !ONLINE) { const c = LINKROOM; LINKROOM = ''; goRoom(c); return; }   // uitgenodigd via een link: meteen de kamer in
  if (stage.clientHeight > stage.clientWidth * 1.05) acShow('acDraai'); else $('acct').classList.add('hide');
  layout();
}
shopLoad();
if (ACCOUNT) {
  $('acct').classList.remove('hide');
  if (LINKROOM) $('acInvTip').textContent = 'Je bent uitgenodigd om mee te racen! Tik je naam en speel mee.';
  $('gsName').value = lsGet('sleerace.naam');
  const gsGo = () => { const n = $('gsName').value; if (!nameOk(n)) { $('gsErr').textContent = 'Kies een naam van 2 tot 12 letters of cijfers.'; return; } $('gsErr').textContent = ''; $('gsName').blur(); asGuest(n); };
  $('gsGo').addEventListener('click', gsGo); $('gsName').addEventListener('keydown', (e) => { if (e.key === 'Enter') gsGo(); });
  const wasGuest = lsGet('sleerace.gast') && nameOk(lsGet('sleerace.naam'));
  ACC.me().then((m) => { if (m) signedIn(m); else if (wasGuest) asGuest(lsGet('sleerace.naam')); else acShow('acWelkom'); }).catch(() => { if (wasGuest) asGuest(lsGet('sleerace.naam')); else acShow('acWelkom'); });
  // nog niemand? dan is "eerste account maken" de grote knop en is er niets om in te loggen
  ACC.first().then((f) => { if (!f) return; $('acToLogin').classList.add('hide'); $('acToNew').textContent = 'Maak het eerste account (beheerder)'; $('acWelkomTip').textContent = 'Er is nog niemand. Het eerste account heeft geen code nodig en wordt beheerder.'; }).catch(() => {});
  const busy = (b, on, txt) => { b.disabled = on; b.textContent = txt; };
  $('acToLogin').addEventListener('click', () => { acShow('acLogin'); $('liErr').textContent = ''; });
  $('acToNew').addEventListener('click', async () => {
    acShow('acNew'); $('nwErr').textContent = '';
    // de allereerste speler (de beheerder) heeft geen code nodig
    let first = false; try { first = await ACC.first(); } catch (e) { /* dan gewoon met code */ }
    for (const id of ['nwCode', 'nwCodeL']) $(id).classList.toggle('hide', first);
    $('nwTitle').textContent = first ? 'Eerste account (beheerder)' : 'Nieuw account';
  });
  for (const b of document.querySelectorAll('.acBack')) b.addEventListener('click', () => acShow('acWelkom'));
  // code ingetypt: toon wie je uitnodigt
  $('nwCode').addEventListener('change', async () => {
    const c = $('nwCode').value.trim(); $('nwWho').classList.add('hide'); if (!c) return;
    try { const n = await ACC.inviter(c); if (n) { $('nwFrom').textContent = n; $('nwWho').classList.remove('hide'); $('nwErr').textContent = ''; } else $('nwErr').textContent = 'Die code werkt niet (meer). Kijk ze na of vraag een nieuwe.'; } catch (e) { $('nwErr').textContent = e.message; }
  });
  const login = async () => {
    const b = $('liGo'), naam = $('liName').value, pw = $('liPw').value; $('liErr').textContent = '';
    if (!cleanName(naam) || !pw) { $('liErr').textContent = 'Vul je naam en wachtwoord in.'; return; }
    busy(b, true, 'EVEN WACHTEN…');
    try { signedIn(await ACC.logIn(naam, pw)); $('liPw').value = ''; } catch (e) { $('liErr').textContent = e.message + (/klopt niet/.test(e.message) ? ' Nog geen account? Ga terug en kies "Ik heb een uitnodiging".' : ''); }
    busy(b, false, 'INLOGGEN');
  };
  $('liGo').addEventListener('click', login); $('liPw').addEventListener('keydown', (e) => { if (e.key === 'Enter') login(); });
  $('nwGo').addEventListener('click', async () => {
    const b = $('nwGo'), code = $('nwCode').value, naam = $('nwName').value, pw = $('nwPw').value, err = $('nwErr'); err.textContent = '';
    const needCode = !$('nwCode').classList.contains('hide');
    if (needCode && !code.trim()) { err.textContent = 'Vul de uitnodigingscode in.'; return; }
    if (!nameOk(naam)) { err.textContent = 'Kies een naam van 2 tot 12 letters of cijfers.'; return; }
    if (pw.length < 6) { err.textContent = 'Kies een wachtwoord van minstens 6 tekens.'; return; }
    busy(b, true, 'EVEN WACHTEN…');
    try {
      if (needCode && !(await ACC.inviter(code))) throw new Error('Die code werkt niet (meer). Kijk ze na of vraag een nieuwe.');
      if (!(await ACC.nameFree(naam))) throw new Error('Die naam is al bezet. Kies een andere.');
      me = await ACC.signUp(code, naam, pw); $('nwPw').value = ''; openMaker(true);
    } catch (e) { err.textContent = e.message; }
    busy(b, false, 'MAAK MIJN ACCOUNT');
  });

  // ---- karaktermaker: na een nieuw account, en later via je naam > MIJN SLEEËR
  let mkLook = null, mkPart = 'jas', mkNew = false, prev = null;
  const mkDraw = () => {
    $('mkTabs').innerHTML = PARTS.map((k) => `<button data-k="${k}" class="${k === mkPart ? 'on' : ''}">${LABEL[k]}</button>`).join('');
    $('mkSw').innerHTML = PALETTE[mkPart].map((c) => `<button data-c="${c}" aria-label="${c}" class="${mkLook[mkPart] === c ? 'on' : ''}" style="background:${c}"></button>`).join('');
    if (prev) prev.set(mkLook);
  };
  function openMaker(isNew) {
    const cur = me ? me.look : player.look && !Array.isArray(player.look) ? player.look : null;
    mkNew = isNew; mkLook = { ...(cur || (isNew ? randomLook() : LOOK0)) }; mkPart = 'jas'; $('mkErr').textContent = '';
    $('mePop').classList.add('hide'); acShow('acMaak');
    if (!prev) prev = createPreview($('mkCv'));
    prev.start(); mkDraw();
  }
  $('mkTabs').addEventListener('click', (e) => { const k = e.target.dataset && e.target.dataset.k; if (k) { mkPart = k; mkDraw(); } });
  $('mkSw').addEventListener('click', (e) => { const c = e.target.dataset && e.target.dataset.c; if (c) { mkLook[mkPart] = c; mkDraw(); } });
  $('mkRnd').addEventListener('click', () => { mkLook = randomLook(); mkDraw(); });
  $('mkOk').addEventListener('click', async () => {
    const b = $('mkOk'); b.disabled = true; b.textContent = 'BEWAREN…'; $('mkErr').textContent = '';
    try {
      if (guest) { lsSet('sleerace.look', JSON.stringify(mkLook)); prev.stop(); asGuest(lsGet('sleerace.naam')); if (ONLINE && net) net.rename(); }
      else { await ACC.saveLook(mkLook); me.look = cleanLook(mkLook); prev.stop(); signedIn(me); }
    }
    catch (e) { $('mkErr').textContent = e.message; }
    b.disabled = false; b.textContent = 'KLAAR';
  });
  $('meLook').addEventListener('click', () => openMaker(false));
  // jouw naam linksboven: uitnodigen, beheer, uitloggen
  const pop = (on) => $('mePop').classList.toggle('hide', !on);
  $('meChip').addEventListener('click', () => {
    $('meTitle').textContent = me ? me.naam : lsGet('sleerace.naam'); $('meInv').classList.add('hide'); $('meInvite').classList.toggle('hide', !me);
    $('meGuest').classList.toggle('hide', !!me); $('meAcct').classList.toggle('hide', !!me); $('meRename').classList.toggle('hide', !!me); $('meOut').classList.toggle('hide', !me); $('meDel').classList.toggle('hide', !me); $('meDel').dataset.sure = ''; $('meDel').textContent = 'ACCOUNT VERWIJDEREN'; $('meDelMsg').textContent = '';
    $('meAdmin').classList.add('hide'); $('meAdmBtn').classList.toggle('hide', !(me && me.beheerder)); $('admMsg').textContent = ''; pop(true);
  });
  $('meAcct').addEventListener('click', () => { pop(false); acShow('acWelkom'); });
  $('meRename').addEventListener('click', () => { pop(false); ask('Jouw naam', 'bv. Lotte', lsGet('sleerace.naam'), false, (n) => { if (nameOk(n)) asGuest(n); }); });
  $('meOk').addEventListener('click', () => pop(false));
  $('meInvite').addEventListener('click', async () => {
    $('meInv').classList.remove('hide'); $('meCode').textContent = '…';
    try { $('meCode').textContent = await ACC.invite(); $('meInvite').classList.add('hide'); } catch (e) { $('meCode').textContent = ''; $('meInv').querySelector('p').textContent = e.message; }
  });
  $('meAdmBtn').addEventListener('click', async () => {
    if ($('meAdmin').classList.contains('hide')) { $('meAdmin').classList.remove('hide'); return; }
    try { await ACC.setPassword($('admName').value, $('admPw').value); $('admMsg').textContent = 'Klaar: ' + cleanName($('admName').value) + ' kan inloggen met het nieuwe wachtwoord.'; $('admPw').value = ''; } catch (e) { $('admMsg').textContent = e.message; }
  });
  // account verwijderen (App Store-regel): eerst een tweede tik, dan is alles weg
  $('meDel').addEventListener('click', async () => {
    const b = $('meDel');
    if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'ZEKER? TIK NOG EENS'; $('meDelMsg').textContent = 'Je account, je naam, je sleeër en je punten worden voorgoed gewist.'; return; }
    b.disabled = true; b.textContent = 'EVEN WACHTEN…';
    try {
      await ACC.deleteMe(); try { localStorage.removeItem('sleerace.winkel.' + me.id); } catch (e) { /* geen opslag */ }
      me = null; shopLoad(); pop(false); $('meChip').classList.add('hide'); if (ONLINE) $('nameIn').classList.remove('hide'); acShow('acWelkom'); $('acInvTip').textContent = 'Je account is verwijderd.';
    } catch (e) { $('meDelMsg').textContent = e.message; }
    b.disabled = false; b.dataset.sure = ''; b.textContent = 'ACCOUNT VERWIJDEREN';
  });
  $('meOut').addEventListener('click', async () => { await ACC.logOut(); me = null; shopLoad(); pop(false); $('meChip').classList.add('hide'); if (ONLINE) $('nameIn').classList.remove('hide'); acShow('acWelkom'); });
}

// De app op het beginscherm herlaadt nooit vanzelf: wie na 10 minuten terugkomt en niet midden in een race zit, begint vers op het startscherm
// (en krijgt zo ook de nieuwste versie).
{ let hidAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hidAt = Date.now(); return; }
    if (hidAt && Date.now() - hidAt > 10 * 60 * 1000 && state !== 'race' && state !== 'count') location.replace(location.pathname);
  }); }

const ITEM_USE = { bal: 'GOOI!', bal3: 'GOOI!', thermos: 'TURBO!', schild: 'SCHILD AAN!', ijs: 'IJSPLEK GELEGD!', ster: 'STER!', storm: 'SNEEUWSTORM LOS!', lawine: 'LAWINE LOS!' };
const ITEM_GOT = { bal: 'SNEEUWBAL!', bal3: 'SNEEUWBAL x3!', thermos: 'THERMOS!', schild: 'SCHILD!', ijs: 'IJSPLEK!', ster: 'STER!', storm: 'SNEEUWSTORM!', lawine: 'LAWINE!' };
let stormWas = false, incWas = false;
function fire() { if (state === 'race' && player.item && player.mode === 'race') { hud.banner(ITEM_USE[player.item], 0.7, 'go'); snd.ev('use:' + player.item); useItem(R, player, T); } }
$('item').addEventListener('pointerdown', (e) => { e.preventDefault(); fire(); });
window.addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); fire(); } });

function layout() {
  const w = stage.clientWidth, h = stage.clientHeight;
  // De HUD schaalt op wat echt zichtbaar is. Safari op iOS rekent 'vh' zonder adresbalk en tabbladen: dan was de HUD te groot en schoof het itemvak over de snelheid.
  stage.style.fontSize = Math.min(w * 0.0125, h * 0.025) + 'px';
  view.resize(w, h); hud.layout();
  paused = h > w * 1.05;
  const ac = acctOpen();
  if (ac && !paused && !$('acDraai').classList.contains('hide')) $('acct').classList.add('hide');   // ingelogd en gedraaid: naar het startscherm
  $('rotate').classList.toggle('hide', !paused || ac);
}
window.addEventListener('resize', layout); window.addEventListener('orientationchange', () => setTimeout(layout, 250));
if (window.visualViewport) window.visualViewport.addEventListener('resize', layout);   // iOS: balken van Safari verschijnen of verdwijnen
layout();

// ---- moeilijkheid per speler (startscherm) en verborgen tuning-paneel (drie keer tikken linksboven)
// ---- pistekeuze op het startscherm: een kaartje per piste met een kaartje van de baan (van links naar rechts), vergrendelde pistes erachter
const SOON = [];   // vergrendelde pistes ('Binnenkort'): [naam, haakje, [kleuren]]. Blauwe Boostbaan en Zwarte Muur zijn er sinds 14 dec.
function miniMap(Wd) {
  const P = Wd.main, ang = Math.atan2(P.x[P.n - 1] - P.x[0], P.z[P.n - 1] - P.z[0]), ca = Math.cos(ang), sa = Math.sin(ang);
  const u = (i) => P.x[i] * sa + P.z[i] * ca, v = (i) => P.x[i] * ca - P.z[i] * sa;   // u langs de baan (start links), v zijwaarts
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (let i = 0; i < P.n; i++) { u0 = Math.min(u0, u(i)); u1 = Math.max(u1, u(i)); v0 = Math.min(v0, v(i)); v1 = Math.max(v1, v(i)); }
  const Wd2 = 170, H = 74, pad = 10, sx = (Wd2 - 2 * pad) / (u1 - u0), sy = Math.min(sx * 3, (H - 2 * pad) / Math.max(1, v1 - v0));
  const X = (i) => (pad + (u(i) - u0) * sx).toFixed(1), Y = (i) => (H / 2 + (v(i) - (v0 + v1) / 2) * sy).toFixed(1);
  const seg = (a, b) => { let d = ''; for (let i = a; i <= b; i += 2) d += (i === a ? 'M' : 'L') + X(i) + ' ' + Y(i); return d + 'L' + X(b) + ' ' + Y(b); };
  const HEX = ['#2f7de1', '#e5352b', '#16181d'];
  let out = `<path d="${seg(0, P.n - 1)}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (let i = 1, from = 0; i < P.n; i++) if (i === P.n - 1 || P.col[i] !== P.col[from]) { out += `<path d="${seg(from, i)}" fill="none" stroke="${HEX[P.col[from]]}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`; from = i; }
  return `<svg class="mm" viewBox="0 0 ${Wd2} ${H}" preserveAspectRatio="xMidYMid meet">${out}</svg>`;
}
function pisteCards(kies) {
  const host = $('pistes'), LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2" fill="#fff"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const squiggle = '<svg class="mm" viewBox="0 0 170 74"><path d="M10 37 C40 10 60 64 90 37 S140 12 160 37" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M10 37 C40 10 60 64 90 37 S140 12 160 37" fill="none" stroke="#8a97a6" stroke-width="5" stroke-linecap="round"/></svg>';
  const HEX = ['#2f7de1', '#e5352b', '#16181d'];
  let html = ''; const REC = records();
  for (const id of TRACK_IDS) {
    const Wd = id === PISTE ? W : buildWorld(id), cols = [...new Set(Wd.main.col)].sort();
    html += `<button class="pk${id === PISTE ? ' sel' : ''}" data-id="${id}">${miniMap(Wd)}<div class="lv">${cols.map((c) => `<i style="background:${HEX[c]}"></i>`).join('')}</div>${REC[id] ? `<span class="rec">${fmtTime(REC[id])}</span>` : ''}<div class="pt"><b>${TRACKS[id].name}</b><small>${TRACKS[id].hook}</small></div></button>`;
  }
  for (const [name, hook, cols] of SOON) html += `<button class="pk lock" disabled>${squiggle}<div class="lv">${cols.map((c) => `<i style="background:${c}"></i>`).join('')}</div><span class="lk">${LOCK}</span><div class="pt"><b>${name}</b><small>Binnenkort: ${hook}</small></div></button>`;
  host.innerHTML = html;
  host.querySelectorAll('.pk[data-id]').forEach((b) => b.addEventListener('click', () => kies(b.dataset.id)));
  const sel = host.querySelector('.pk.sel'); if (sel) requestAnimationFrame(() => { host.scrollLeft = sel.offsetLeft - (host.clientWidth - sel.offsetWidth) / 2; });
}
function seg(host, label, opts, get, setv) {
  const row = document.createElement('div'); row.className = 'seg';
  const l = document.createElement('span'); l.textContent = label; row.appendChild(l);
  const btns = opts.map(([txt, val]) => { const b = document.createElement('button'); b.textContent = txt; b.addEventListener('click', () => { setv(val); saveStored(); paint(); }); row.appendChild(b); return [b, val]; });
  const paint = () => btns.forEach(([b, v]) => b.classList.toggle('sel', get() === v));
  paint(); host.appendChild(row); return paint;
}
if (STAGE >= 5) {
  const host = $('settings'); host.classList.remove('hide');
  const kies = (v) => {
    if (ONLINE) { const h = starter(); if (h && h.id !== net.id) { $('roomTxt').textContent = h.name + ' start de race en kiest de piste.'; return; } goPiste(v, !!hostSince); }
    else goPiste(v);
  };
  seg(host, 'Piste', TRACK_IDS.map((id) => [TRACKS[id].btn, id]), () => PISTE, kies);
  pisteCards(kies);
  seg(host, 'Stuurhulp', [['Uit', false], ['Aan', true]], () => S.assist, (v) => { S.assist = v; });
  seg(host, 'Tegenstanders', [['Traag', 0], ['Normaal', 1], ['Snel', 2]], () => S.ai, (v) => { S.ai = v; });
  seg(host, 'Rem laadt op', [['Normaal', false], ['2x sneller', true]], () => S.fastRegen, (v) => { S.fastRegen = v; });
  seg(host, 'Muziek', [['Uit', false], ['Aan', true]], () => snd.music.isOn(), (v) => snd.music.setOn(v));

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
  window.addEventListener('keydown', (e) => { if (e.key === 't' && e.target.tagName !== 'INPUT') open(!tuneOpen); });
}

function tick(dt) {
  if (state === 'count') {
    const before = Math.ceil(countT); countT -= dt;
    const now = Math.ceil(countT);
    if (countT <= 0) { state = 'race'; goRace(R); teach(false); hud.banner('GO!', 0.8, 'go'); snd.ev('go'); }
    else if (now !== before || before === 3 && countT > 2.95) { hud.banner(String(now), 0.9, 'count'); snd.ev('count'); }
  }
  if (state === 'end' && endT > 0) { endT -= dt; if (endT <= 0) finish(); }
  if (state !== 'count' && !$('tip').classList.contains('hide')) teach(false);   // de remuitleg staat er alleen tijdens het aftellen
  acc += dt;
  while (acc >= STEP) {
    acc -= STEP; raceT += STEP;
    stepRace(R, auto ? null : feet, STEP, T, S, raceT);
    for (const ev of player.ev) {
      snd.ev(ev);
      if (ev === 'crash') hud.banner('CRASH!', 1.2, 'crash');
      else if (ev === 'fall') hud.banner('DE AFGROND IN!', 1.6, 'crash');
      else if (ev === 'pushed') hud.banner('GEDUWD!', 0.8, 'crash');
      else if (ev === 'push') hud.banner('DUW!', 0.6, 'go');
      else if (ev === 'shortcut') { usedShort = true; hud.banner('SHORTCUT!', 1.1, 'go'); }
      else if (ev === 'back') { usedShort = false; hud.banner('OPNIEUW KIEZEN!', 1.6, 'crash'); view.resetCamera(); }
      else if (ev === 'jump') hud.banner('SPRONG!', 0.7, 'go');
      else if (ev === 'crest') hud.banner('LOS!', 0.6, 'go');
      else if (ev === 'boost') { nSlides++; hud.banner('BOOST!', 0.7, 'go'); }
      else if (ev === 'brakeEmpty') hud.banner('REM LEEG!', 1.1, 'crash');
      else if (ev === 'rocket') hud.banner('RAKETSTART!', 0.9, 'go');
      else if (ev === 'early') hud.banner('TE VROEG!', 0.9, 'crash');
      else if (ev === 'pad' || ev === 'trickland') { if (ev === 'trickland') nTricks++; hud.banner('BOOST!', 0.7, 'go'); }
      else if (ev === 'gate') hud.banner('POORTJE!', 0.5, 'go');
      else if (ev === 'snow') hud.banner('DIEPE SNEEUW!', 1.0, 'crash');
      else if (ev === 'draft') hud.banner('SLIPSTREAM!', 0.8, 'go');
      else if (ev === 'trick') hud.banner('TRICK!', 0.7, 'go');
      else if (ev === 'cannon') hud.banner('KANON!', 1.0, 'go');
      else if (ev === 'avalanche') hud.banner('LAWINE!', 1.4, 'crash');
      else if (ev === 'avEnd') hud.banner('ONTSNAPT!', 1.0, 'go');
      else if (ev === 'buried') hud.banner('BEDOLVEN!', 1.4, 'crash');
      else if (ev === 'rock') hud.banner('SNEEUWBROK!', 0.9, 'crash');
      else if (ev === 'ravine') hud.banner('IN HET RAVIJN!', 1.6, 'crash');
      else if (ev === 'cave') hud.banner('DE GROT IN!', 1.1, 'go');
      else if (ev === 'caveOut') hud.banner('BUITEN!', 1.0, 'go');
      else if (ev === 'item') hud.banner(ITEM_GOT[player.item], 0.8, 'go');
      else if (ev === 'block') hud.banner('GEBLOKT!', 1.0, 'go');
      else if (ev === 'geblokt') hud.banner('AFGEKETST!', 0.9, 'crash');
      else if (ev === 'hit') hud.banner('GERAAKT!', 1.0, 'crash');
      else if (ev === 'slip') hud.banner('UITGEGLEDEN!', 1.0, 'crash');
      else if (ev === 'raak') hud.banner('RAAK!', 0.9, 'go');
      else if (ev === 'finish') { state = 'end'; endT = 1.6; place = player.rank; hud.banner('FINISH!', 1.6, 'go'); }
    }
  }
  // online: gegooide ballen en treffers doorgeven aan de andere toestellen
  const r2 = (x) => Math.round(x * 100) / 100;
  for (const [e, b, blocked] of R.out) {
    if (!net) break;
    if (e === 'b') net.send('b', [b.n, b.owner === player.id ? 0 : b.owner, b.path, r2(b.s), r2(b.d), r2(b.v), b.kind || 0, b.tg == null ? null : b.tg === player.id ? net.id : b.tg]);   // kind: 0 bal, 1 ijsplek, 2 lawine (met wie ze zoekt)
    else if (e === 'x') net.send('x', [r2(b.prog)]);
    else net.send('h', [b.cr || net.id, b.n, blocked, b.cr ? (b.owner === b.cr ? 1 : 0) : (b.owner === player.id ? 1 : 0)]);
  }
  R.out.length = 0;
  // Sneeuwstorm en een lawine die naar je toe rolt kunnen ook van een ander toestel komen, buiten de simulatiestap om: daarom op de toestand letten, niet op een event.
  const stormOn = player.storm > 0, inc = R.balls.some((b) => b.kind === 2 && b.tg === player.id);
  if (state === 'race' && stormOn && !stormWas) { hud.banner('SNEEUWSTORM!', 1.2, 'crash'); snd.ev('storm'); }
  if (state === 'race' && inc && !incWas) { hud.banner('LAWINE KOMT!', 1.6, 'crash'); snd.ev('incoming'); }
  stormWas = stormOn; incWas = inc;
}

function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
  const stop = paused || tuneOpen || held;
  { const pb = (state === 'race' || state === 'count') && !auto; if (pb !== pbWas) { pbWas = pb; $('pauseBtn').classList.toggle('hide', !pb); } }
  if (!stop) tick(dt);
  if (net && (sendAcc += dt) >= 1 / 12) {   // 12x per seconde je eigen slee; de starter stuurt zijn computer-sleeën mee in hetzelfde bericht
    sendAcc = 0;
    if (state !== 'menu' || hostLive()) { const a = packState(player); if (raceHost === net.id && bots.length) a.push(bots.map(packState)); net.send('s', a); }
    if (raceHost && raceHost !== net.id && bots.length && performance.now() - hostSeen > 2500) setBots(0, false);   // niets meer gehoord van de starter
  }
  W.paths[player.path].at(player.s, F);
  hud.update(R, state === 'race' && !auto ? feet : { l: player.footL, r: player.footR }, F, stop ? 0 : dt);
  view.render(R, stop ? 0 : dt);
  snd.frame(player, state === 'race' && !stop);
  snd.music.update(state, player.rank, player.prog / W.sFinish);   // muziek: menu, aftellen, race (luider op het eind), finish (src/music.js)
  cupUi();
requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// haakjes voor de headless test
window.__game = { PISTE, W, T, S, R, player, start, tick, view, STAGE, remotes, bots, ONLINE, useItem, get net() { return net; }, get state() { return state; }, setAuto(o) { auto = !!o; }, feet, fire, snd, get cup() { return CUP; }, finish };
