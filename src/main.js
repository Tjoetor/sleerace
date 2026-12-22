import { buildWorld, TRACKS, TRACK_IDS } from './track.js';
import { createRace, createRacer, makeBot, gridRace, goRace, stepRace, useItem, packState, applyRemote, addBall, dropBall, stormAhead, scorePoint, popTaken, koningStart, ballonGot, ballonScore, ballonLose, kroonPak, kroonDrop, KEYS } from './sim.js';
import { createSound } from './sound.js';
import { joinRoom } from './net.js';
import { nameOk, cleanName } from './account.js';
import { konto, kontoScherm } from './konto.js';
import { roomOf, aliasOf } from './kamers.js';
const GEZIN = roomOf('VANLAER');
import { gearCode, gearFromCode, gearKey } from './gear.js';
import { PARTS, LABEL, PALETTE, DEFAULT as LOOK0, randomLook, cleanLook, lookKey, STAR_COLORS, STAR_STEPS, starNeed } from './look.js';
import { createPreview } from './preview.js';
import * as BK from './beker.js';
import { CATS, CAT_LABEL, ITEMS, item, emptyShop, cleanShop, newest, owns, buy, wear, gear, gearTune, racePoints } from './shop.js';
import { T, DEFAULTS, FIELDS, S, STAGE, loadStored, saveStored } from './tune.js';
import { createView } from './view.js';
import { createInput } from './input.js';
import { createHud, fmtTime } from './hud.js';
import { createCoach } from './coach.js';
import { createSpook, trackKey } from './spook.js';
import { createPrijzen } from './prijzen.js';
import { hapticOut, createHaptics } from './haptics.js';
import { createGoals, GOALS, starsOf, totalStars, MAX as STAR_MAX, goalText, STAR } from './doelen.js';
import { createVrij, goudSpoor } from './vrij.js';
import * as KR from './kristal.js';
import { MEDALS, medalOf, trickName } from './trick.js';
import { FEEST, feestPunten, feestWoord, wrapS, BALLON, ballonStart, ballonX, feestVeld, KROON, kroonStart, kroonX, BOWL } from './feest.js';
const MASSA_N = 30;   // massastart: zoveel sleeën (ontwerpcheck: met 30 beginnen, pas naar 50 als het op de iPhone vlot blijft)

import { t, ord, ordSuf, dec, big, LANG, setLang } from './i18n.js';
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
  const k0 = roomOf((Q.get('k') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16));
  if (k0 && !inApp && !Q.has('lokaal') && !navigator.webdriver) {
    try { localStorage.setItem('sleerace.kamer', k0); } catch (e) { /* geen opslag */ }
    LINKROOM = k0; Q.delete('k'); history.replaceState(null, '', location.pathname + (Q.toString() ? '?' + Q : ''));
  } }
const ROOM = roomOf((Q.get('k') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16)), ONLINE = !!ROOM;
// Piste: ?p=duwgraat, anders de laatst gekozen. Een andere piste kiezen laadt de pagina opnieuw (het 3D-landschap wordt rond de baan gebouwd).
// Online rijdt iedereen de piste van wie de race start: wie een andere heeft, laadt die automatisch.
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch (e) { /* geen opslag */ } return ''; };
// Wie het spel voor het eerst opent en alleen speelt, begint op de Blauwe Boostbaan: breed, lange bochten, weinig dat je straft (advies game-developer-thread, 16 dec).
const NIEUW = !store('sleerace.uitleg') && !store('sleerace.coach') && !store('sleerace.piste');
const PISTE = TRACKS[Q.get('p')] ? Q.get('p') : TRACK_IDS.includes(store('sleerace.piste')) ? store('sleerace.piste') : NIEUW && !ONLINE ? 'boost' : 'flachau';   // een bewaarde piste die niet meer in het menu staat (koning, jacht): de gewone
store('sleerace.piste', PISTE);
// Solo (Andy, 17 dec): een kaart aantikken kiest alleen (geen herladen). Pas START laadt de gekozen piste, en die start dan meteen.
let gekozen = PISTE, METEEN = false;
try { METEEN = sessionStorage.getItem('sleerace.meteen') === PISTE; sessionStorage.removeItem('sleerace.meteen'); } catch (e) { /* geen opslag */ }
// vr = freeride op een gewone piste (kristal.js): dezelfde baan, maar alleen, met kristallen
function goPiste(id, keepHost, vr = false) {
  if (!TRACKS[id] || (id === PISTE && vr === VRIJP)) return;
  store('sleerace.piste', id);
  if (keepHost) try { sessionStorage.setItem('sleerace.host', '1'); } catch (e) { /* geen opslag */ }
  const q = new URLSearchParams(location.search); q.set('p', id); if (vr) q.set('vr', '1'); else q.delete('vr'); if (keepHost !== 'duel') q.delete('duel'); q.delete('rk'); if (typeof keepHost === 'string' && keepHost.startsWith('rk:')) q.set('rk', keepHost.slice(3)); nav('?' + q.toString());
}
// kampioenschap: de lopende beker bepaalt de piste (solo). Staat de verkeerde piste open, dan meteen naar de juiste.
let CUP = ONLINE ? null : BK.current();
if (CUP && CUP.i >= BK.lengte(CUP.cup)) { BK.stop(); CUP = null; }
const VRIJP = !ONLINE && !CUP && Q.get('vr') === '1' && BK.PISTES.includes(PISTE);
if (CUP && BK.expected(CUP) !== PISTE) goPiste(BK.expected(CUP));
const W = buildWorld(PISTE);
if (VRIJP) { W.itemRows = []; W.avalanches = []; W.stars = KR.leg(W).filter((q) => !KR.heeft(PISTE, q.nr)); }   // freeride: geen items en geen lawine, wel de kristallen die je nog niet hebt
const view = createView($('c'), W);
view.pb.snd = (n) => snd.ev(n);   // de pistebeheerder bij je eigen val: fluitje, gemopper, motor
// (16 dec) iPhone en iPad nemen het 3D-beeld soms af (krap geheugen, of je ging even naar een andere app). Het komt daarna terug, maar niet
// altijd heel: plaatjes kunnen zwart blijven. Daarom herlaadt het spel zichzelf zodra het weer in beeld is; je blijft in dezelfde kamer.
// Hoogstens één keer per 20 seconden, zodat een toestel dat het echt niet aankan niet blijft herladen.
{ let weg = false;
  const opnieuw = () => {
    if (!weg || document.hidden) return;
    let t0 = 0; try { t0 = Number(sessionStorage.getItem('sleerace.herlaad')) || 0; } catch (e) { /* geen opslag */ }
    if (Date.now() - t0 < 20000) return;
    try { sessionStorage.setItem('sleerace.herlaad', String(Date.now())); } catch (e) { /* geen opslag */ }
    location.reload();
  };
  $('c').addEventListener('webglcontextlost', () => { weg = true; setTimeout(opnieuw, 600); });
  $('c').addEventListener('webglcontextrestored', opnieuw);
  document.addEventListener('visibilitychange', opnieuw); }
const feet = createInput(stage);
const R = createRace(W, ONLINE || W.free || VRIJP ? 0 : W.arena ? feestVeld(W) - 1 : W.massa ? MASSA_N - 1 : 11); R.net = ONLINE;   // sneeuwbalfeest: jij + 5 computer-sleeën   // free ride: geen tegenstanders, alleen jij (en online je familie)
const player = R.player;
for (const r of R.racers) view.addRider(r);
// spookrijder: je beste rit op deze piste rijdt mee (alleen solo, niet in free ride). Hij zit niet in R.racers: het spel zelf kent hem niet.
const spook = !ONLINE && !W.free && !W.arena && !VRIJP ? createSpook(W) : null; if (spook) { R.ghost = spook.racer; spook.racer.name = t('SPOOK'); view.addRider(spook.racer); }
// ---- Versla mij (20 dec, uit Sleddor): je beste rit op deze piste delen als link. Wie hem opent, rijdt dezelfde piste met jouw rit als spookslee
// erbij, met jouw naam erboven. De rit staat op de server (sleddor-worker, /api/duel/) onder een korte code: zo blijft de WhatsApp-link kort.
const prijs = createPrijzen(() => TRACK_IDS.filter((id) => isRace(id)));   // prijzenkast (prijzen.js)
const prijsUi = (namen) => { const el = $('resPrijs'); el.classList.toggle('hide', !namen.length); if (namen.length) { el.innerHTML = `<b>${t(namen.length === 1 ? 'NIEUWE PRIJS!' : '{0} NIEUWE PRIJZEN!', namen.length)}</b> ` + namen.map(esc).join(' · '); snd.ev('starline'); } prijsTel(); };
const prijsTel = () => { const n = prijs.aantal(); $('prijsN').textContent = n; };
const DUEL_API = Q.get('duelapi') || 'https://sleddor.andy-636.workers.dev/api/duel/';
let DUEL = null;   // { naam, t, p } van de uitdaging die nu meerijdt
const duelPaint = () => { const b = $('duelBox'); if (!b) return; b.classList.toggle('hide', !DUEL); if (DUEL) b.innerHTML = t('<b>{0}</b> daagt je uit: {1} op {2}', esc(DUEL.naam), fmtTime(DUEL.t), esc(W.name)) + '<small>' + t('Druk op START en versla de blauwe slee!') + '</small>'; const e = $('eersteDuel'); if (e) { e.classList.toggle('hide', !DUEL); if (DUEL) e.innerHTML = b.innerHTML; } };
// Rankings (20 dec): per piste de beste tijd van elk toestel, met de rit erbij (sleddor-worker, /api/sbord/). Een rij aantikken = tegen die rit rijden.
const RANK_API = Q.get('rankapi') || 'https://sleddor.andy-636.workers.dev/api/sbord/';
const DEV = (() => { let d = ''; try { d = localStorage.getItem('sleerace.dev') || ''; } catch (e) { /* geen opslag */ } if (!/^[a-f0-9]{20}$/.test(d)) { d = [...crypto.getRandomValues(new Uint8Array(10))].map((x) => x.toString(16).padStart(2, '0')).join(''); try { localStorage.setItem('sleerace.dev', d); } catch (e) { /* geen opslag */ } } return d; })();
const RK = Q.get('rk') && /^[a-f0-9]{20}$/.test(Q.get('rk')) ? Q.get('rk') : '';
const duelUrl = Q.get('duel') && /^[a-z0-9]{8}$/.test(Q.get('duel')) ? DUEL_API + Q.get('duel') : RK ? RANK_API + PISTE + '/' + RK : '';
if (duelUrl && !ONLINE) {
  fetch(duelUrl).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((d) => {
    if (d.p !== PISTE && TRACKS[d.p] && !RK) { goPiste(d.p, 'duel'); return; }
    if (!spook || !spook.setDuel(d.g)) { hud.banner(t('Deze piste is veranderd: de uitdaging past niet meer'), 2.5, 'crash'); return; }
    DUEL = { naam: String(d.naam).slice(0, 16), t: d.t, p: d.p }; spook.racer.name = DUEL.naam; duelPaint(); if (state === 'menu' && !RK) eerst(true);   // een uitdaging opent meteen op één grote knop
  }).catch(() => { hud.banner(t('Uitdaging niet gevonden'), 2, 'crash'); });
}
// Versla mij (22 dec, Andy: "Versla mij: OK"): staat centraal na de race. Eén tik maakt een link van je beste rit en opent delen (WhatsApp). Wie jou uitdaagde
// en verloor, krijgt je rit terug met dezelfde knop. De link van een rit wordt onthouden: nog eens delen maakt geen nieuwe rij op de server.
let duelLink = null;   // { t, url }
const duelTekst = (o) => (DUEL && o.t < DUEL.t ? t('{0}, ik was {1} sneller dan jij op {2}. Pak me terug!', DUEL.naam, dec(Math.round((DUEL.t - o.t) * 10) / 10) + ' s', W.name) : t('Ik reed {0} op {1} in Sleddor. Versla mij!', fmtTime(o.t), W.name));
function duelKnop() {   // tekst op de knop en de stand van het duel op het eindscherm
  const b = $('duelBtn'), o = spook && !CUP && !ONLINE ? spook.raw() : null, u = $('duelUit'), won = !!DUEL && !!spookEnd && spookEnd.duel && spookEnd.versla;
  b.classList.toggle('hide', !o || (!!DUEL && o.t >= DUEL.t)); b.disabled = false;
  if (o) b.innerHTML = `<b>${DUEL ? t('STUUR TERUG') : t('VERSLA MIJ')}</b><small>${DUEL ? t('Laat {0} zien wie de snelste is', esc(DUEL.naam)) : t('Stuur je beste rit ({0}): je vriend racet meteen tegen jou', fmtTime(o.t))}</small>`;
  u.classList.toggle('hide', !DUEL || !spookEnd || !spookEnd.duel);
  if (DUEL && spookEnd && spookEnd.duel) { const ik = [t('Jij'), player.time, won], hij = [esc(DUEL.naam), DUEL.t, !won]; u.innerHTML = [ik, hij].map(([n, s, w]) => `<div class="${w ? 'win' : ''}"><span>${n}</span><b>${fmtTime(s)}</b></div>`).join('<i>VS</i>'); }
  $('again').textContent = DUEL && !won ? t('REVANCHE') : t('OPNIEUW');
}
async function duelShare() {
  const b = $('duelBtn'), o = spook && spook.raw(); if (!o) return;
  const zeg = (x, ms = 1800) => { b.innerHTML = `<b>${x}</b>`; b.disabled = false; if (ms) setTimeout(duelKnop, ms); };
  const naam = (lsGet('sleerace.naam') || t('Iemand')).slice(0, 16);
  if (!duelLink || duelLink.t !== o.t || duelLink.naam !== naam) {
    b.disabled = true; b.innerHTML = `<b>${t('Even geduld…')}</b>`;
    try {
      const r = await fetch(DUEL_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ p: PISTE, naam, t: o.t, g: o }) });
      const j = await r.json(); if (!j.id) throw new Error(j.error || 'fout');
      const root = location.protocol.startsWith('http') ? location.origin + location.pathname : 'https://tjoetor.github.io/sleddor/sleerace/';
      duelLink = { t: o.t, naam, url: root + '?p=' + PISTE + '&duel=' + j.id };
    } catch (e) { zeg(t('NIET GELUKT')); return; }
  }
  const text = duelTekst(o) + ' ' + duelLink.url + ' ';
  if (!navigator.share) { try { await navigator.clipboard.writeText(text); zeg(t('GEKOPIEERD!')); } catch (e) { zeg(t('NIET GELUKT')); } return; }
  try { await navigator.share({ title: 'Sleddor', text }); duelKnop(); }
  catch (e) { if (e && e.name === 'NotAllowedError') zeg(t('TIK OM TE DELEN'), 0); else duelKnop(); }   // iPhone: duurde het maken van de link te lang, dan mag delen pas na een nieuwe tik (de link staat dan klaar)
}
let spookEnd = null, autoRace = false, autoZelf = false;   // autoZelf: alleen voor de testen (setAuto(true, true)): de automaat stuurt, maar de rit telt als een eigen rit
const spookTxt = (d) => { const a = Math.round(Math.abs(d) * 10) / 10; return (a === 0 ? '' : d < 0 ? '−' : '+') + dec(a) + ' s'; };
view.setBoxes(R.boxes);
gridRace(R);
const hud = createHud(W, R);
// Rustig beeld (22 dec): in een gewone race alleen je plaats, de voortgang, je snelheid en je item. Grote letters enkel voor grote momenten;
// de rest krijgt een klein regeltje of alleen het geluid. Feestspellen en free ride houden hun eigen beeld.
const RUSTIG = !W.arena && !W.free; stage.classList.toggle('rustig', RUSTIG); stage.classList.toggle('vrijP', VRIJP);
const groot = hud.banner; if (RUSTIG) hud.banner = (txt, secs, cls, sub) => (GROOT.has(txt) || cls === 'count' || state === 'end' ? groot(txt, secs, cls, sub) : hud.klein(txt, secs, cls));
const GROOT = new Set(['GO!', ...['RAKETSTART!', 'CRASH!', 'PAK JE SLEE!', 'NIET GELOST!', 'HEBBES!', 'DE AFGROND IN!', 'IN HET RAVIJN!', 'BEDOLVEN!', 'LAWINE!', 'LAWINE KOMT!', 'FINISH!', 'TIJD!'].map((x) => t(x))]);
hud.feest.name = (r) => (ONLINE ? uitName(r) : racerName(r.id));

let me = null, newRec = false, recWas = 0;   // ingelogde speler { id, naam, beheerder } (zie accounts hieronder)
const STEP = 1 / 120, F = {};
const STEPNAME = ['', 'a · baan en besturing', 'b · + remmeter en powerslide', 'c · + tegenstanders en klassement', 'd · + items', 'f · + afgrond, brug en duwen'];
$('tag').textContent = 'Grijs prototype · stap ' + STEPNAME[STAGE];
$('sub').textContent = W.sub + ' · grijs prototype, stap ' + 'abcdf'[STAGE - 1];
// spelregels: korte regels met een icoontje (het 3D-beeld zet "Gele blokken" om in "Sneeuwvlokken")
$('tips').innerHTML = [['CRASH', t('te snel tegen een boom of de wand'), 1], [t('SPRONG'), t('over de oranje schans'), 1],
  ['BOOST', t('voet vast in de bocht: blauw, oranje, paars, dan los'), 2], ['ITEM', t('pak een gele blok, veeg omhoog of tik op het vak'), 4],
  [t('DUWEN'), t('stuur tegen iemand aan'), 5], [t('AFGROND'), t('gele rand: niet erover!'), 5]]
  .filter((t) => STAGE >= t[2]).map(([k, t]) => `<li><b>${k}</b><span>${t}</span></li>`).join('');
// uitleg en instellingen in een eigen venster; de eerste keer opent de uitleg vanzelf
{ const pop = (id, on) => $(id).classList.toggle('hide', !on);
  $('helpBtn').addEventListener('click', () => pop('helpPop', true)); $('helpOk').addEventListener('click', () => pop('helpPop', false));
  $('setBtn').addEventListener('click', () => pop('setPop', true)); $('setOk').addEventListener('click', () => pop('setPop', false));
  // Het uitlegvenster opende vroeger vanzelf bij het eerste bezoek (sleutel sleerace.uitleg): een kind leest dat niet. Nu leert de coach het
  // tijdens de eerste races aan (coach.js); het venster blijft achter het vraagteken. Wie de sleutel nog heeft, speelde al vóór de coach.
}
const coach = createCoach({ tip: $('tip'), hud: $('tip').parentElement, t, T, ervaren: !!store('sleerace.uitleg') });

const snd = createSound();
let hapN = 0; const hap = createHaptics(hapticOut(window), () => S.tril);   // trillen (haptics.js): app en Android; in Safari op iPhone bestaat het niet
const goals = createGoals({ piste: PISTE, el: $('doel'), snd: { ev(e) { snd.ev(e); hap.ask('goed'); } } });   // 3 sterren per piste (doelen.js)
// ---- doelen in free ride (vrij.js, 17 dec): drie uitnodigingen tegelijk, zonder klok. Je ziet ze op de kaart, bij het vertrek en in de pauze;
// tijdens het rijden staat er niets in beeld. Gehaald = een zachte ting en twee tellen een groen vinkje. Wie de hele lijst ooit haalde,
// rijdt overal met een gouden spoor.
const vrij = W.free ? createVrij(W) : null;
const VINK = '<svg class="vi vink" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 12.500l5 5L19.500 7" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let vkOn = false, vpTot = 0, goudWas = goudSpoor();
const spoorAan = () => { const s = KR.gekozenSpoor(); player.spoorKl = s && s.kl; player.goudSpoor = !!s || goudSpoor(); };   // het spoor dat je koos (kristallen), anders het gouden spoor van de trickrun
spoorAan();
const krisUi = () => { if (VRIJP) $('krisN').textContent = KR.aantal(PISTE) + '/' + KR.PER; };
const vrijPil = (g) => `<span class="${g.klaar ? 'on' : ''}">${g.klaar ? VINK : g.icon}${g.kort}</span>`;
function vrijKaart(on) {   // het kaartje bij het vertrek: tijdens het aftellen en de eerste tellen van de rit
  const el = $('vrijKaart'); if (on) el.innerHTML = `<span class="tr">${t('In de lucht: 1 duim = draaien, 2 = grab. Los vóór de landing!')}</span>` + vrij.list().map(vrijPil).join('');
  vkOn = on; el.classList.toggle('on', on);
}
function vrijHit(ids) {   // onderweg een doel gehaald: geen banner, alleen het vinkje en een zachte ting
  const l = vrij.list(player, R).filter((g) => ids.includes(g.id)); if (!l.length) return;
  const el = $('doel'); el.textContent = '✓ ' + l.map((g) => g.kort).join(' · '); el.classList.remove('hide'); el.classList.add('ok');
  vpTot = performance.now() + 2200; snd.ev('doel'); hap.ask('goed');
  if (vrij.goud() && !goudWas) { goudWas = true; spoorAan(); hud.banner(t('GOUDEN SPOOR!'), 2.2, 'go'); snd.ev('starline'); }   // de hele lijst is af: dat ene moment mag wel groot
}
function vrijPay() { if (!vrij) return; vrij.end(player, false); $('doel').classList.add('hide'); vpTot = 0; vrijKaart(false); }   // gestopt of opnieuw: wat je al haalde, is verdiend
function vrijPauze() {   // in de pauze: de drie doelen met hoe ver je staat
  const el = $('psVrij'); el.classList.toggle('hide', !vrij || auto); if (!vrij || auto) return;
  el.innerHTML = vrij.list(player, R).map((g) => `<div class="${g.klaar ? 'on' : ''}">${g.klaar ? VINK : g.icon}<span>${g.text}</span><b>${g.klaar ? (g.pts ? '+' + g.pts + KR.KRIS : '') : g.need > 1 ? g.n + '/' + g.need : ''}</b></div>`).join('');
}
// een browser laat pas geluid toe na een aanraking of toets
for (const e of ['pointerdown', 'touchend', 'keydown']) window.addEventListener(e, () => snd.unlock(), { capture: true, passive: true });
const FEEST_DUR = Number(Q.get('feestduur')) || (W.spel === 'ballon' ? BALLON.DUR : W.spel === 'kroon' ? KROON.DUR : W.spel === 'bowling' ? BOWL.DUR : FEEST.DUR); R.dur = FEEST_DUR;   // ballonnengevecht: drie minuten   // ?feestduur=20: alleen voor tests
let feestLeft = 0, feestTel = 0, dubbelGezegd = false;   // sneeuwbalfeest: hoeveel seconden het nog duurt; feestTel = de laatste seconde die groot getoond werd
let state = 'menu', countT = 0, endT = 0, last = 0, raceT = 0, usedShort = false, auto = false, paused = false, tuneOpen = false, place = 0;

// ---- winkel (8 dec 2026): punten verdienen en onderdelen kopen voor slee, boots en hoofd (regels en onderdelen: shop.js).
// De toestand staat op dit toestel (per speler) en bij je account; de kopie die het meest verdiende, telt. Zonder account: alleen op dit toestel.
const COIN = '<svg class="coin" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="21" r="19" fill="#b9690a"/><circle cx="20" cy="19" r="18.500" fill="#ffc21f"/><path d="M4.500 16a15.500 15.500 0 0 1 31 0a15.500 12 0 0 0-31 0z" fill="#fff0a0" opacity=".85"/><circle cx="20" cy="19" r="13.600" fill="none" stroke="#fff3bd" stroke-width="1.300" opacity=".9"/><g stroke="#8a4a04" stroke-width="2.700" stroke-linecap="round"><path d="M20 9.500v19M11.800 14.300l16.400 9.400M11.800 23.700l16.400-9.400"/></g></svg>';
let shop = emptyShop(), shopCat = 'slee', nTricks = 0, nSlides = 0, shopSaving = null, shopDirty = false;
const shopKey = () => 'sleerace.winkel.' + (me ? me.id : 'gast');
function shopApply() {   // wat je draagt, werkt alleen op je eigen slee
  const g = gear(shop); player.tune = gearTune(T, g.mul); player.pushMul = g.push; player.stormMul = g.storm;
  // 17 dec: wat je draagt, zie je ook (gear3d.js). Online horen de anderen het één keer, bij het binnenkomen en als je iets anders aantrekt.
  if (gearKey(player.gear) !== gearKey(shop.a)) { player.gear = { ...shop.a }; if (view.setGear) view.setGear(player); if (net) net.rename(); }
  snd.setSanta(shop.a.pak === 'pak1', () => player.rank === 1 && !W.arena);   // kerstmanpak: ho-ho-ho (sound.js); winnen = als eerste over de streep
  $('ptsTxt').textContent = shop.p; $('shPts').textContent = shop.p;
}
function shopLoad() {   // bij het openen en na inloggen
  let loc = null; try { loc = JSON.parse(localStorage.getItem(shopKey())); } catch (e) { /* geen opslag */ }
  shop = cleanShop(loc); if (me && me.winkel) shop = newest(shop, cleanShop(me.winkel));
  shopApply();
  const who = me; if (who && ACC) ACC.loadShop().then((w) => { if (w && me === who && newest(shop, w) === w) { shop = w; shopApply(); if (acMode === 'maak') shopDraw(); } }).catch(() => {});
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
  $('shTabs').innerHTML = CATS.map((c) => `<button data-c="${c}" class="${mkMode === 'shop' && c === shopCat ? 'on' : ''}">${CAT_LABEL[c]}</button>`).join('');
  $('shGrid').innerHTML = ITEMS.filter((i) => i.cat === shopCat).map((i) => {
    const on = shop.a[i.cat] === i.id, has = owns(shop, i.id), short = i.prijs - shop.p;
    const btn = on ? `<button class="act" disabled>${t('IN GEBRUIK')}</button>` : has ? `<button class="ghost" data-wear="${i.id}">${t('GEBRUIK')}</button>`
      : short <= 0 ? `<button data-buy="${i.id}">${COIN}${i.prijs}</button>` : `<button class="lock" disabled>${COIN}${i.prijs} · ${t('nog {0}', short)}</button>`;
    const pm = i.plus ? `<div class="pm"><i>+</i>${i.plus}</div><div class="pm min"><i>−</i>${i.min}</div>` : `<div class="pm info">${i.info}</div>`;
    return `<div class="shCard${on ? ' on' : ''}${has ? '' : ' nog'}${!on && mkTry && mkTry[i.cat] === i.id ? ' pas' : ''}" data-id="${i.id}"><div class="pic"><img src="${base}${i.id}.webp" alt="" draggable="false"></div><b>${i.naam}</b>${pm}${btn}</div>`;
  }).join('');
}
// De winkel zit sinds 16 dec in Mijn sleeër (Andy: "In my sledder zou ook de shop moeten komen"): de puntenknop opent dat scherm op de winkel.
function shopOpen() { openMaker(false, true); $('shMsg').textContent = t('Tik op een onderdeel om het te passen. Je draagt er één per soort.'); if (prev) prev.focus(shopCat, true); }
$('shopBtn').addEventListener('click', () => shopOpen());
$('shGrid').addEventListener('click', (e) => {
  const b = e.target.closest('button'), card = e.target.closest('.shCard');
  // passen: tik op een kaart en je sleeër draagt het meteen in het voorbeeld, ook als je het nog niet hebt (kopen blijft een eigen knop)
  if (card && mkTry && item(card.dataset.id) && !(b && (b.dataset.buy || b.dataset.wear))) {
    const it = item(card.dataset.id); mkTry[it.cat] = it.id; if (prev) { prev.setGear(mkTry); prev.focus(it.cat, true); }
    $('shMsg').textContent = shop.a[it.cat] === it.id ? t('{0} in gebruik.', it.naam) : owns(shop, it.id) ? t('{0} gepast. Tik op GEBRUIK om ermee te rijden.', it.naam) : t('{0} gepast. Koop het om ermee te rijden.', it.naam);
    for (const c of $('shGrid').querySelectorAll('.shCard')) c.classList.toggle('pas', c === card && shop.a[it.cat] !== it.id);
    return;
  }
  if (!b) return; const id = b.dataset.buy || b.dataset.wear; if (!id) return;
  if (mkTry && item(id)) { mkTry[item(id).cat] = id; if (prev) { prev.setGear(mkTry); prev.focus(item(id).cat, true); } }   // wat je wil kopen of aantrekken, zie je meteen
  if (b.dataset.buy && b.dataset.sure !== '1') {   // kopen vraagt een tweede tik: een kind tikt snel mis
    for (const x of $('shGrid').querySelectorAll('[data-sure]')) { x.dataset.sure = ''; x.innerHTML = COIN + item(x.dataset.buy).prijs; }
    b.dataset.sure = '1'; b.textContent = t('ZEKER? TIK NOG EENS'); b.style.fontSize = '1em'; $('shMsg').textContent = t('{0} kopen voor {1} punten?', item(id).naam, item(id).prijs); return;
  }
  if (b.dataset.buy ? buy(shop, id) : wear(shop, id)) { $('shMsg').textContent = t(b.dataset.buy ? '{0} gekocht en in gebruik!' : '{0} in gebruik.', item(id).naam); shopApply(); shopSave(); mkTry = { ...shop.a }; shopDraw(); if (prev) prev.setGear(mkTry); if (b.dataset.buy) hap.ask('goed'); }
});
$('endShop').addEventListener('click', () => { $('endScr').classList.add('hide'); $('startScr').classList.remove('hide'); state = 'menu'; gridRace(R); view.resetCamera(); shopOpen(); });

// ---- kampioenschap: kiezen, balk op het startscherm, stand na elke race
const racerName = (id) => (String(id) === String(player.id) ? (me ? me.naam : lsGetN('sleerace.naam') || 'Jij') : BK.BOT_NAMES[(Number(id) - 1) % BK.BOT_NAMES.length] || 'Slee');
function lsGetN(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
const MEDAL = (pos, big) => { const c = ['#ffc928', '#cfd8e3', '#d98a4e'][pos]; return `<svg class="medal${big ? ' big' : ''}" viewBox="0 0 40 48" aria-hidden="true"><path d="M10 0h8l4 14-6 4zM30 0h-8l-4 14 6 4z" fill="#e5352b"/><circle cx="20" cy="30" r="15" fill="${c}" stroke="#16202e" stroke-width="2.5"/><text x="20" y="36" text-anchor="middle" font-size="16" font-weight="900" fill="#16202e">${pos + 1}</text></svg>`; };
const BERGJE = '<svg class="bergI" viewBox="0 0 48 40" aria-hidden="true"><path d="M2 38L19 6l9 15 5-8 13 25z" fill="var(--k)"/><path d="M19 6l6 10-4 3-3-2-4 3-1-3zM33 13l5 9-4 1-2-2-3 1z" fill="#fff"/></svg>';
const LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2" fill="#fff"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
function cupUi() {
  const on = !!CUP && !ONLINE;
  $('pistes').classList.toggle('hide', on); $('cupBar').classList.toggle('hide', !on); $('cupBtn').classList.toggle('hide', ONLINE || on);
  $('cupBtn').classList.toggle('nieuw', !on && !ONLINE && BK.fresh(totalStars()).length > 0);   // er ging een beker open die je nog niet zag
  if (!on) return;
  const c = BK.cup(CUP.cup);
  $('cupBar').innerHTML = `<b style="--k:${c.kleur}">${c.naam}</b><span>${t('Race {0} van {1} · {2}', CUP.i + 1, BK.lengte(CUP.cup), W.name)}</span><div class="cupDots">${c.pistes.map((p, k) => `<i class="${k < CUP.i ? 'd' : k === CUP.i ? 'n' : ''}">${TRACKS[p] ? TRACKS[p].btn : p}</i>`).join('')}</div>` +
    (CUP.i > 0 ? `<small>${t('Jij staat {0} met {1} punten', ord(BK.standings(CUP).findIndex(([id]) => id === String(player.id)) + 1), CUP.pts[player.id] || 0)}</small>` : `<small>${c.snel ? t('{0} races tegen de snelste sleeën. De meeste punten wint de beker.', c.pistes.length) : t('{0} races. Na elke race punten: de meeste punten wint de beker.', c.pistes.length)}</small>`) + `<button id="cupStop" class="link">${t('stoppen met de beker')}</button>`;
  $('cupStop').addEventListener('click', () => { BK.stop(); CUP = null; cupUi(); hubSet('hub'); });
}
function cupPop(on) {
  $('cupPop').classList.toggle('hide', !on); if (!on) return;
  // het pad: de eerste beker is open, een podium opent de volgende; de Sterrenbeker gaat open met sterren (beker.js)
  const b = BK.best(), st = totalStars(), nieuw = BK.fresh(st);
  $('cups').innerHTML = BK.CUPS.map((c, k) => {
    const lijst = `<ol>${c.pistes.map((p) => `<li>${TRACKS[p] ? TRACKS[p].name : p}</li>`).join('')}</ol>`;
    if (!BK.isOpen(c.id, st)) {
      const hoe = c.sterren ? `<p class="cupHow">${STAR(true)}${t('{0} van {1} sterren', Math.min(st, c.sterren), c.sterren)}</p><div class="cupMeter"><i style="width:${Math.round(Math.min(1, st / c.sterren) * 100)}%"></i></div><p class="cupHint2">${t('Verdien sterren op de pistes: deze geheime beker gaat open bij {0}.', c.sterren)}</p>`
        : `<p class="cupHow">${t('Podium of {0} sterren op de {1}', BK.nodig(BK.CUPS[k - 1]), BK.CUPS[k - 1].naam)}</p>${lijst}`;
      return `<button class="cupCard lock${c.sterren ? ' geheim' : ''}" disabled style="--k:${c.kleur}"><div class="cupTop"><span class="cupLock">${LOCK}</span><div><b>${c.naam}</b><small>${c.sterren ? t('geheime beker') : c.sub}</small></div></div>${hoe}</button>`;
    }
    return `<button class="cupCard${b[c.id] === 0 ? ' goud' : ''}" data-c="${c.id}" style="--k:${c.kleur}">${nieuw.includes(c.id) ? `<span class="nw">${t('NIEUW')}</span>` : ''}<div class="cupTop">${b[c.id] != null ? MEDAL(b[c.id]) : '<span class="cupNone"></span>'}<div><b>${c.naam}</b><small>${c.sub}</small></div></div>${lijst}</button>`;
  }).join('');
  BK.seen(st); $('cupBtn').classList.remove('nieuw');
}
$('cupBtn').dataset.nw = t('NIEUW'); $('cupBtn').addEventListener('click', () => cupPop(true)); $('cupClose').addEventListener('click', () => cupPop(false));
$('cups').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b || !BK.isOpen(b.dataset.c, totalStars())) return; cupPop(false); bekerStart(b.dataset.c); });
function bekerStart(id) { CUP = BK.begin(id); if (BK.expected(CUP) !== PISTE || VRIJP) goPiste(BK.expected(CUP)); else { cupUi(); hubSet('cup'); } }
function cupFinish(pts) {
  const order = (R.order || R.racers).map((r) => String(r.id));
  CUP = BK.scoreRace(CUP, order);
  const st = BK.standings(CUP), meId = String(player.id), myPos = st.findIndex(([id]) => id === meId), last = CUP.i >= BK.lengte(CUP.cup);
  let head = t('{0} in de race', ord(place)), extra = '';
  if (last) {
    const c = BK.cup(CUP.cup), nxt = BK.opens(c.id), dicht = !!nxt && !BK.isOpen(nxt.id, totalStars()), pos = BK.finishCup(CUP, meId);
    if (pos === 0) { const nm = prijs.geef('beker'); if (nm) prijsUi([nm]); }
    if (pos >= 0 && pos < 3) { earn(BK.TROPHY_BONUS[pos]); head = c.naam + ': ' + BK.TROPHY[pos] + '!'; extra = `<div class="cupWin">${MEDAL(pos, true)}<span>${t('+{0} punten voor je beker', BK.TROPHY_BONUS[pos])}${dicht ? `<b class="cupOpen">${t('{0} is nu open!', nxt.naam)}</b>` : ''}</span></div>`; snd.ev('finish'); hap.ask('goed'); }
    else head = c.naam + ': ' + ord(pos + 1);
  }
  $('resPlace').textContent = head;
  $('resTime').classList.add('hide'); $('resRec').textContent = newRec ? t('NIEUW RECORD OP {0}!', W.name.toUpperCase()) : ''; $('resRec').classList.toggle('new', newRec);
  $('resInfo').textContent = (last ? t('Eindstand na {0} races', CUP.i) : t('Stand na race {0} van {1}', CUP.i, BK.lengte(CUP.cup))) + ' · ' + t('jouw tijd {0}', fmtTime(player.time));
  const show = st.slice(0, 6); if (myPos >= 6) show.push(st[myPos]);
  const lastPts = Object.fromEntries(CUP.last.map(([id, , p]) => [id, p]));
  $('resPts').innerHTML = extra + '<div class="cupTab">' + show.map(([id, n]) => `<div class="${id === meId ? 'me' : ''}"><span>${st.findIndex(([x]) => x === id) + 1}. ${racerName(id)}</span><em>+${lastPts[id] || 0}</em><b>${n}</b></div>`).join('') + '</div>' +
    (pts ? `<p class="cupShop">${COIN}${t('+{0} winkelpunten', pts.total)}</p>` : '');
  $('again').classList.add('hide'); $('menu').classList.add('hide'); $('cupNext').classList.remove('hide');
  $('cupNext').textContent = last ? t('KLAAR') : t('VOLGENDE RACE');
  $('banner').classList.remove('show'); $('endScr').classList.remove('hide');
}
$('cupNext').addEventListener('click', () => {
  if (CUP && CUP.i < BK.lengte(CUP.cup)) { goPiste(BK.expected(CUP)); if (BK.expected(CUP) === PISTE) { $('endScr').classList.add('hide'); $('startScr').classList.remove('hide'); state = 'menu'; gridRace(R); view.resetCamera(); cupUi(); } return; }
  BK.stop(); CUP = null; $('cupNext').classList.add('hide'); $('resTime').classList.remove('hide'); $('again').classList.remove('hide'); $('menu').classList.remove('hide');
  $('endScr').classList.add('hide'); $('startScr').classList.remove('hide'); state = 'menu'; gridRace(R); view.resetCamera(); cupUi();
});

// ---- pauze (15 dec 2026): knop rechtsboven tijdens de race. Solo staat alles stil; online loopt de race door.
let held = false, pbWas = false;
function pauseOpen(on) {
  if (on && state !== 'race' && state !== 'count') return;
  held = on && !ONLINE; $('pausePop').classList.toggle('hide', !on); if (on) vrijPauze();
  $('psAgain').classList.toggle('hide', ONLINE); $('psNote').textContent = ONLINE ? t('Online loopt de race gewoon door.') : CUP ? t('{0} · race {1} van {2}', BK.cup(CUP.cup).naam, CUP.i + 1, BK.lengte(CUP.cup)) : W.name;
}
$('pauseBtn').addEventListener('click', () => pauseOpen(true));
$('psGo').addEventListener('click', () => pauseOpen(false));
$('psAgain').addEventListener('click', () => { pauseOpen(false); start(); });
$('psStop').addEventListener('click', () => {
  pauseOpen(false); $('banner').classList.remove('show'); $('endScr').classList.add('hide'); $('startScr').classList.remove('hide'); state = 'menu'; coach.stop(); goals.stop(); vrijPay(); sterUi();
  if (ONLINE) toRoom(); else { gridRace(R); view.resetCamera(); menuMode(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && !ONLINE && (state === 'race' || state === 'count')) pauseOpen(true); });   // app naar de achtergrond: pauze

function start() {
  if (ONLINE) resOff();
  if (ONLINE) setBots(raceHost === net.id ? Math.max(0, FIELD - 1 - remotes.size) : bots.some((b) => !b.remote) ? 0 : bots.length, raceHost === net.id);
  gridRace(R);
  // online: de computer-sleeën van de starter staan in rijen van drie net achter en net voor de mensen
  if (ONLINE) bots.forEach((b, k) => { if (b.remote) return; const row = Math.floor(k / 3), n = Math.floor(row / 2) + 1; b.s = W.sStart + (row % 2 ? 5 : -5) * n; b.d = [0, -4, 4][k % 3]; b.prog = b.s; b.delay = 0.1 * n; });
  if (ONLINE) { const ids = [net.id, ...remotes.keys()].sort(); player.s = W.sStart; player.d = [-4, 4, 0, -2, 2, -5.5, 5.5][ids.indexOf(net.id) % 7]; player.delay = 0; }
  if (ONLINE && W.massa) {   // massastart: de kinderen midden in het pak (derde rij, middelste plekken; ontwerpcheck: rond plaats 15 tot 20), de computer-sleeën op de andere plekken (elk toestel rekent hetzelfde)
    const ids = [net.id, ...remotes.keys()].sort(), spot = (i) => ({ d: -21 + (i % 8) * 6 + (Math.floor(i / 8) % 2 && i % 8 < 7 ? 3 : 0), s: W.sStart - Math.floor(i / 8) * 6 });
    const MID = [19, 20, 18, 21, 27, 28, 26, 29, 17, 22], kids = ids.map((_, k) => MID[k % MID.length] + 32 * Math.floor(k / MID.length)), mine = spot(kids[ids.indexOf(net.id)]); player.s = player.prog = mine.s; player.d = mine.d; player.lane = mine.d / 25; player.delay = 0;
    let j = 0; bots.forEach((b) => { if (b.remote) return; while (kids.includes(j)) j++; const q = spot(j++); b.s = b.prog = q.s; b.d = q.d; b.lane = q.d / 25; b.delay = 0; });
  }
  if (ONLINE && W.arena) {   // sneeuwbalfeest: iedereen op een eigen plek rond de ring (elk toestel rekent hetzelfde uit), de computer-sleeën op de plekken die over zijn
    const ids = [net.id, ...remotes.keys()].sort(), n = Math.max(FIELD, ids.length), at = (k) => wrapS(W.arena.L, W.sStart + k * W.arena.L / n);
    player.s = player.prog = at(ids.indexOf(net.id)); player.d = 0;
    bots.forEach((b, k) => { if (b.remote) return; b.s = b.prog = at(ids.length + k); b.d = [0, -4, 4][k % 3]; b.delay = 0; });
  }
  if (ONLINE && W.spel === 'koning') {   // koning: iedereen samen net achter de zone (mensen eerst, dan de computer-sleeën)
    const ids = [net.id, ...remotes.keys()].sort(), put = (r, k) => { const q = koningStart(W, k); r.s = r.prog = q.s; r.d = q.d; };
    put(player, ids.indexOf(net.id)); bots.forEach((b, k) => { if (!b.remote) put(b, ids.length + k); });
  }
  if (ONLINE && W.spel === 'kroon') {   // kroon: iedereen op het laatste plein (mensen eerst, dan de computer-sleeën)
    const ids = [net.id, ...remotes.keys()].sort(), put = (r, k) => { const q = kroonStart(k, W.arena); r.s = r.prog = q.s; r.d = q.d; };
    put(player, ids.indexOf(net.id)); bots.forEach((b, k) => { if (!b.remote) put(b, ids.length + k); });
  }
  if (ONLINE && (W.spel === 'ballon' || W.spel === 'bowling')) {   // ballonnengevecht: iedereen bovenop (mensen eerst, dan de computer-sleeën)
    const ids = [net.id, ...remotes.keys()].sort(), put = (r, k) => { const q = ballonStart(k, W.arena); r.s = r.prog = q.s; r.d = q.d; };
    put(player, ids.indexOf(net.id)); bots.forEach((b, k) => { if (!b.remote) put(b, ids.length + k); });
  }
  feestLeft = W.arena ? FEEST_DUR : 0; feestTel = 0; dubbelGezegd = false;
  if (W.arena && !ONLINE) { $('endScr').classList.remove('uit', 'solo'); $('uit').classList.add('hide'); $('konf').textContent = ''; $('again').textContent = t('OPNIEUW'); } view.resetCamera(); usedShort = false; raceT = 0; nTricks = 0; nSlides = 0;
  state = 'count'; countT = 3; hap.reset(); hapN = 0;
  view.warm();   // tijdens het aftellen alle shaders klaarzetten: wat tijdens de race voor het eerst in beeld komt, hapert dan niet meer
  R.easy = !ONLINE && !W.arena && coach.first();   // de allereerste solorace: tegenstanders op traag, alleen die ene keer
  R.hard = !!CUP && !!BK.cup(CUP.cup).snel;   // Sterrenbeker: altijd tegen de snelste sleeën, wat je ook instelde
  coach.start();   // tips op het moment zelf (coach.js); tijdens het aftellen de raketstart
  goals.start(!auto && !W.free && !W.arena && !VRIJP); krisUi();
  if (vrij) { vrijPay(); vrij.start(!auto); if (!auto) vrijKaart(true); }
  if (!auto && !VRIJP) prijs.start(); else prijs.einde({});   // een rit van de stuurautomaat telt niet
  if (R.rivaal) { R.rivaal.name = racerName(R.rivaal.id); hud.klein(t('Je rivaal: {0}', R.rivaal.name), 2.8, 'go'); }
  val.nieuw(); eerst(false); krisRit = 0; krisSpoor = '';
  if (VRIJP) { for (const q of R.stars) if (KR.heeft(PISTE, q.nr)) q.got = true; hud.klein(R.stars.some((q) => !q.got) ? t('Zoek de kristallen!') : t('Alles gevonden: geniet van de rit'), 2.8, 'go'); }
  spookEnd = null; autoRace = auto; hud.splitOff(); if (spook) spook.start(!CUP && !auto && S.spook, !auto);   // in een beker rijdt hij niet mee, maar je rit telt wel
  $('startScr').classList.add('hide'); $('endScr').classList.add('hide');
}
// persoonlijke records per piste (alleen solo, alleen zelf gereden): sleerace.records2 = { piste: seconden }. De oude sleerace.records (vóór de
// voetslip met niveaus, 22 dec) blijven op het toestel staan maar tellen niet meer: die tijden zijn niet te vergelijken.
// 22 dec: de Blauwe Boostbaan is hertekend tot achtbaan, dus een oude tijd zegt daar niets meer: één keer wissen (dat je ze al reed, blijft staan)
try { if (!localStorage.getItem('sleerace.achtbaan')) { const o = JSON.parse(localStorage.getItem('sleerace.records2') || '{}'); if (o.boost) { BK.rijd('boost'); delete o.boost; localStorage.setItem('sleerace.records2', JSON.stringify(o)); } localStorage.setItem('sleerace.achtbaan', '1'); } } catch (e) { /* geen opslag */ }
const records = () => { try { return JSON.parse(localStorage.getItem('sleerace.records2')) || {}; } catch (e) { return {}; } };
// de drie sterren van deze piste op het eindscherm; wat in deze race nieuw is, springt eruit
function doelUi(gd) {
  const el = $('resDoel'), show = !!gd && gd.active && goals.has;
  el.classList.toggle('hide', !show); if (!show) return;
  el.innerHTML = [0, 1, 2].map((k) => `<span class="${gd.now[k] ? 'on' : ''}${gd.fresh.includes(k) ? ' new' : ''}">${STAR(gd.now[k])}${goalText(PISTE, k, true)}</span>`).join('');
  // met deze sterren ging de geheime beker open
  const tot = totalStars(), was = tot - gd.fresh.length, geheim = BK.CUPS.find((c) => c.sterren && tot >= c.sterren && was < c.sterren);
  if (geheim) el.innerHTML += `<span class="on new open">${t('{0} is nu open!', geheim.naam)}</span>`;
  for (const [n, parts] of STAR_STEPS) if (tot >= n && was < n) el.innerHTML += `<span class="on new open">${t('Nieuwe kleuren: {0}!', parts.map((k) => LABEL[k]).join(' + '))}</span>`;
  if (gd.fresh.length) { sterUi(); hap.ask('goed'); }   // een nieuwe ster van het pad
}
// free ride op het eindscherm: wat je in deze rit haalde (goud, met een vinkje) en daaronder de drie doelen voor de volgende keer
function vrijEind(ve) {
  $('doel').classList.add('hide'); vpTot = 0; vrijKaart(false); spoorAan();
  const el = $('resDoel'); el.classList.toggle('hide', !ve.active); if (!ve.active) return;
  el.innerHTML = ve.fresh.map((g) => `<span class="on new">${VINK}${g.kort}</span>`).join('') + (ve.goudNu ? `<span class="on new open">${t('Gouden spoor: alle doelen gehaald!')}</span>` : '')
    + `<i class="br"></i><em>${t('Volgende keer:')}</em>` + vrij.list().map((g) => `<span>${g.icon}${g.kort}</span>`).join('');
}
// wat een punt heet in dit feestspel: treffers in het sneeuwbalfeest, punten in koning en sneeuwpoppenjacht
const ptsTxt = (n) => { const [een, veel] = feestWoord(W.spel); return t('{0} ' + (n === 1 ? een : veel), n); };
// Sneeuwbalfeest, alleen gespeeld: hetzelfde podium als online, met de treffers in plaats van tijden
function feestEind(pts) {
  const field = R.order, n = field.length, mine = field.indexOf(player) + 1, nm = (r) => esc(racerName(r.id)), hits = (r) => ptsTxt(r.pts | 0);
  $('resPlace').textContent = mine === 1 ? t('JIJ WINT!') : t('{0} van {1}', ord(mine), n);
  $('resInfo').textContent = hits(player) + (pts ? ' · ' + t('+{0} punten', pts.total) : '');
  $('uitPod').innerHTML = field.slice(0, 3).map((h, i) => `<div class="podS p${i}${h === player ? ' me' : ''}"><b>${nm(h)}</b><small>${hits(h)}</small><div class="blk">${MEDAL(i)}</div></div>`).join('');
  $('uitList').innerHTML = field.map((r, i) => `<div class="${r === player ? 'me' : 'bot'}"><span>${i + 1}. ${nm(r)}</span><em>${hits(r)}</em></div>`).join('');
  $('endScr').classList.add('uit', 'solo'); $('uit').classList.remove('hide'); $('again').textContent = t('NOG EEN FEEST');
  if (mine <= 3) party(mine === 1 ? 70 : 40);
  $('banner').classList.remove('show'); $('endScr').classList.remove('hide');
}
function finish() {
  naamUi(); const nieuwOpen = !auto && !VRIJP && isRace(PISTE) && player.finished ? pisteVrij() : '';   // uitgereden: de volgende piste van deze berg gaat open
  $('nextP').classList.toggle('hide', !RUSTIG || ONLINE || !!CUP || !!DUEL || !isRace(PISTE) || !volgendePiste());
  doelUi(auto || VRIJP ? null : goals.finish(place, player.finished)); if (nieuwOpen) { $('resDoel').classList.remove('hide'); $('resDoel').innerHTML += `<span class="on new open">${t('Nieuwe piste open: {0}!', TRACKS[nieuwOpen].name)}</span>`; }
  if (VRIJP) return vrijPisteEind();
  const ve = vrij ? vrij.end(player, player.finished) : null;   // doelen in free ride: wat er in deze rit gehaald is
  $('resStats').innerHTML = ''; $('resMed').classList.add('hide');   // alleen de gewone solorace vult de cijfers hieronder; de medailles alleen free ride
  let pts = auto ? null : racePoints(place, nTricks, nSlides, player.pushOff || 0);   // de stuurautomaat (tests, demo) verdient niets
  if (pts && W.arena) { const rows = feestPunten(place, player.pts, W.spel).map(([s, n]) => [t(s, s.includes('plaats') ? ord(place) : player.pts), n]); pts = { rows, total: rows.reduce((a, r) => a + r[1], 0) }; }
  const nLines = W.free ? Object.values(R.lineN || {}).filter((n) => n >= 9).length : 0;   // hele slierten van 9 sterren
  if (pts && W.free) {   // free ride (22 dec, Andy: een ander beloningssysteem dan de races): geen winkelpunten, wel een kristal per doel en per medaille die je voor het eerst haalt
    const rows = [];
    if (ve && ve.pts) rows.push([t(ve.fresh.length === 1 ? '{0} doel gehaald' : '{0} doelen gehaald', Math.max(1, ve.fresh.length)), ve.pts]);
    // medaille (trickpunten in één rit): elke medaille betaalt één keer, de eerste keer dat je ze haalt
    const m = medalOf(player.trickPts || 0), had = Number(store('sleerace.medaille')) || 0;
    if (m > had) { for (let i = had; i < m; i++) rows.push([t('Nieuw: {0}', t(MEDALS[i].id.toUpperCase())), 1]); store('sleerace.medaille', String(m)); }
    pts = { rows, total: rows.reduce((a, r) => a + r[1], 0) };
  }
  if (pts && !W.free) earn(pts.total);
  $('resPts').classList.remove('veel');
  if (ve) vrijEind(ve);
  newRec = false;
  if (!ONLINE && !auto && player.finished && player.time > 0) {
    const rc = records(), old = rc[PISTE];
    if (!old || player.time < old) { newRec = true; rc[PISTE] = +player.time.toFixed(2); try { localStorage.setItem('sleerace.records2', JSON.stringify(rc)); } catch (e) { /* geen opslag */ } }
    recWas = old || 0;
  }
  prijsUi(auto || W.arena || W.free ? [] : prijs.einde({ piste: PISTE, place, of: R.racers.length, finished: player.finished, crashes: player.crashes, topKmh: player.topV * 3.6, jump: player.bestJump || 0, short: usedShort, spook: spookEnd }));
  if (spookEnd && spookEnd.nieuw && !auto) rankPost();
  if (CUP && !W.arena) return cupFinish(pts);
  if (W.arena && !ONLINE) return feestEind(pts);
  if (W.free && !ONLINE) {   // free ride (trickrun, 17 dec): het eindscherm telt je trickpunten en toont je medaille; je record is je hoogste score
    const sc = player.trickPts || 0, was = Number(store('sleerace.trickrecord')) || 0, best = !auto && sc > was && sc > 0;
    if (best) store('sleerace.trickrecord', String(sc));
    $('resPlace').textContent = t('FREE RIDE');
    $('resTime').textContent = t('{0} trickpunten', big(sc));
    $('resRec').textContent = best ? (was ? t('NIEUW RECORD! (was {0})', big(was)) : t('EERSTE RECORD!')) : was ? t('Record: {0}', big(was)) : '';
    $('resRec').classList.toggle('new', best);
    const m = medalOf(sc); $('resMed').innerHTML = MEDALS.map((x, i) => `<div class="${x.id}${i < m ? ' on' : ''}"><b>${t(x.id.toUpperCase())}</b><small>${big(x.min)}</small></div>`).join(''); $('resMed').classList.remove('hide');
    $('resInfo').textContent = [...(player.bestCombo > 1 ? [t('beste combo x{0}', Math.min(5, player.bestCombo))] : []), t('{0} van {1} sterren', R.starN, R.stars.length), t('top {0} km/u', Math.round(player.topV * 3.6)), t(player.crashes === 1 ? '{0} crash' : '{0} crashes', player.crashes), fmtTime(player.time)].join(' · ');
    if (m) party(m === 3 ? 70 : 40);
    $('resPts').innerHTML = (pts ? pts.rows.map(([t, n]) => `<div><span>${t}</span><b>+${n}</b></div>`).join('') : '') + spoorBalk(); spoorAan();
    $('resPts').classList.toggle('veel', !!pts && pts.rows.length > 3);   // veel regels (slierten, tricks, doelen): op een laag scherm in twee kolommen
    $('resTime').classList.add('txt'); $('banner').classList.remove('show'); $('endScr').classList.remove('hide'); return;
  }
  $('resTime').classList.remove('txt');
  if (ONLINE) {   // online: de uitslag voor iedereen (zie paintUit). Je blijft in de race hangen tot je zelf terug naar de kamer gaat of de starter opnieuw start.
    myPts = pts ? pts.total : 0; net.send('r', [raceNo, myPts]);
    $('lastTxt').textContent = (W.arena ? t('Vorig feest: {0} van {1} met {2}', ord(place), R.racers.length, ptsTxt(player.pts | 0)) : t('Vorige race: {0} van {1} in {2}', ord(place), R.racers.length, player.finished ? fmtTime(player.time) : '–')) + (pts ? ' · ' + t('+{0} punten', pts.total) : '');
    resOn = true; resFinal = false; uitHtml = ''; $('endScr').classList.add('uit'); $('uit').classList.remove('hide'); $('uitBack').classList.remove('hide'); $('again').textContent = t('NOG EEN RACE');
    paintUit(); $('banner').classList.remove('show'); $('endScr').classList.remove('hide'); return;
  }
  $('resPlace').textContent = STAGE >= 3 ? t('{0} van {1}', ord(place), R.racers.length) : t('FINISH!');
  $('resTime').textContent = fmtTime(player.time);
  let recTxt = newRec ? (recWas ? t('NIEUW RECORD! (was {0})', fmtTime(recWas)) : t('EERSTE RECORD OP DEZE PISTE!')) : records()[PISTE] ? t('Record: {0}', fmtTime(records()[PISTE])) : '';
  const se = spookEnd, sa = se ? spookTxt(Math.abs(se.d)).replace('+', '') : '';
  if (se && se.toonde) recTxt = se.versla ? (newRec ? t('NIEUW RECORD! Spook verslagen met {0}', sa) : t('SPOOK VERSLAGEN met {0}!', sa)) : recTxt + (recTxt ? ' · ' : '') + t('{0} achter je spook', sa);
  if (se && se.duel && DUEL) recTxt = se.versla ? t('{0} VERSLAGEN met {1}!', DUEL.naam.toUpperCase(), sa) : t('{0} achter {1}', sa, DUEL.naam);
  else if (se && se.nieuw && S.spook) recTxt += (recTxt ? ' · ' : '') + t('Volgende keer rijdt je spook mee!');
  $('resRec').textContent = recTxt;
  $('resRec').classList.toggle('new', newRec || !!(se && se.versla));
  duelKnop();
  // Andy, 17 dec: aan het einde je cijfers groot: topsnelheid, langste sprong, hoeveel je van de berg duwde (je plaats staat erboven)
  $('resStats').innerHTML = [[Math.round(player.topV * 3.6) + `<i>${t('km/u')}</i>`, t('topsnelheid')], [Math.round(player.bestJump || 0) + '<i>m</i>', t('langste sprong')], [String(player.pushOff || 0), t('van de berg geduwd')]].map(([v, l]) => `<div class="st"><b>${v}</b><small>${l}</small></div>`).join('');
  const bits = [t(player.crashes === 1 ? '{0} crash' : '{0} crashes', player.crashes) + (player.falls ? ' ' + t('({0}x de afgrond in)', player.falls) : '')];
  if (R.rivaal) bits.unshift(R.order.indexOf(R.rivaal) > R.order.indexOf(player) ? t('rivaal {0} verslagen', R.rivaal.name) : t('rivaal {0} was sneller', R.rivaal.name));
  if (player.slips[3] || player.slips[2]) bits.push(t('voetslips: {0}x oranje, {1}x paars', player.slips[2], player.slips[3])); else bits.push(t('langste voetslip {0} s', dec(player.bestSlide)));
  bits.push(usedShort ? t('via de shortcut') : t('via de veilige route'));
  $('resInfo').textContent = bits.join(' · ');
  $('resPts').innerHTML = pts ? pts.rows.map(([t, n]) => `<div><span>${t}</span><b>+${n}</b></div>`).join('') + `<div class="tot"><span>${t('Samen')}</span><b>${COIN}+${pts.total}</b></div>` : '';
  $('banner').classList.remove('show');
  $('endScr').classList.remove('hide');
}
// ---- bergen en freeride (22 dec)
// een piste voor het eerst uitgereden: geeft de piste terug die daardoor opengaat ('' = geen)
function pisteVrij() { const dicht = BK.PISTES.filter((p) => !BK.pisteOpen(p)); BK.rijd(PISTE); return dicht.find((p) => BK.pisteOpen(p)) || ''; }
const volgendePiste = () => { const l = BK.PISTES.filter((p) => p !== PISTE && BK.pisteOpen(p)), k = BK.PISTES.indexOf(PISTE); return l.find((p) => BK.PISTES.indexOf(p) > k) || l[0] || ''; };
// hoe ver je staat naar het volgende spoor
function spoorBalk() {
  const n = KR.totaal(), v = KR.volgend(n), was = [...KR.SPOREN].reverse().find((s) => n >= s.n);
  return `<div class="tot kr"><span>${v ? t('Volgend spoor: {0}', v.naam) : t('Alle sporen zijn van jou!')}</span><b>${KR.KRIS}${n}${v ? '/' + v.n : ''}</b></div><div class="krBalk"><i style="width:${v ? Math.round((n - (was ? was.n : 0)) / (v.n - (was ? was.n : 0)) * 100) : 100}%"></i></div>`;
}
let krisRit = 0, krisSpoor = '';   // kristallen van deze rit, en een spoor dat er net door openging
function krisPak() {
  const q = R.stars[R.lastStar]; if (!q || auto) return;
  const voor = KR.totaal(); if (!KR.pak(PISTE, q.nr)) return; krisRit++; krisUi(); hap.ask('goed');
  const s = KR.SPOREN.find((x) => x.n > voor && x.n <= KR.totaal());
  if (s) { krisSpoor = s.naam; KR.kiesSpoor(s.id); spoorAan(); groot(t('NIEUW SPOOR!'), 1.8, 'go', s.naam); } else hud.klein(t('KRISTAL {0} van {1}', KR.aantal(PISTE), KR.PER), 1.4, 'go');
}
function vrijPisteEind() {
  const n = KR.aantal(PISTE);
  $('resStats').innerHTML = ''; $('resMed').classList.add('hide'); $('resPrijs').classList.add('hide'); $('duelBtn').classList.add('hide'); $('duelUit').classList.add('hide'); $('resAcc').classList.add('hide');
  $('resPlace').textContent = W.name; $('resTime').innerHTML = `${KR.KRIS}${n}/${KR.PER}`; $('resTime').classList.remove('txt');
  $('resRec').textContent = krisSpoor ? t('Nieuw spoor: {0}!', krisSpoor) : krisRit ? t(krisRit === 1 ? '{0} nieuw kristal' : '{0} nieuwe kristallen', krisRit) : n >= KR.PER ? t('Alle kristallen van deze piste gevonden!') : t('Kijk ook aan de randen, na de schansen en in de shortcut.');
  $('resRec').classList.toggle('new', !!krisRit);
  $('resInfo').textContent = [t('top {0} km/u', Math.round(player.topV * 3.6)), t('langste sprong') + ' ' + Math.round(player.bestJump || 0) + ' m'].join(' · ');
  $('resPts').classList.remove('veel'); $('resPts').innerHTML = spoorBalk();
  if (krisRit) party(krisSpoor ? 70 : 30);
  $('banner').classList.remove('show'); $('endScr').classList.remove('hide');
}
const startAll = () => {
  const vr = !ONLINE && HUB === 'vrij' && isRace(gekozen);
  if (!ONLINE && (gekozen !== PISTE || (isRace(gekozen) && vr !== VRIJP)) && state === 'menu') { try { sessionStorage.setItem('sleerace.meteen', gekozen); } catch (e) { /* geen opslag */ } $('go').disabled = true; goPiste(gekozen, false, vr); return; }   // andere piste gekozen: laden en meteen starten
  if (!ONLINE) return start();
  const h = starter();
  if (!h) { hostSince = Date.now(); net.rename(); lobbyUi(); }            // "Nieuwe race": jij wordt de starter
  else if (h.id === net.id) { raceNo = seenNo = Math.max(Date.now(), seenNo + 1); botEpoch = 0; net.send('n', raceNo); net.send('go', PISTE); raceHost = goFrom = net.id; start(); }   // alleen de starter start, voor iedereen; zijn toestel stuurt ook de computer-sleeën
};
$('go').addEventListener('click', startAll);
$('duelBtn').addEventListener('click', duelShare);
// je nieuwe beste rit gaat stil naar de ranking (alleen een eigen rit, solo, met een naam)
function rankPost() {
  const o = spook && spook.raw(), naam = lsGet('sleerace.naam'); if (!o || !naam || ONLINE) return;
  fetch(RANK_API + PISTE, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dev: DEV, naam: naam.slice(0, 16), t: o.t, g: o }) }).catch(() => {});
}
let rankFor = '';
async function rankOpen() {
  const id = isRace(gekozen) ? gekozen : PISTE; rankFor = id;
  const key = id === PISTE && spook ? spook.key : trackKey(buildWorld(id));
  $('rankTitle').textContent = t('Ranking · {0}', TRACKS[id].name); $('rankList').innerHTML = `<p class="cupHint">${t('laden…')}</p>`; $('rankPop').classList.remove('hide');
  try {
    const rows = await (await fetch(RANK_API + id + '?k=' + encodeURIComponent(key))).json(); if (rankFor !== id) return;
    if (!Array.isArray(rows) || !rows.length) { $('rankList').innerHTML = `<p class="cupHint">${t('Nog niemand. Rij een rit uit en jij staat bovenaan!')}</p>`; return; }
    $('rankList').innerHTML = rows.map((r, i) => `<button class="rk${r.dev === DEV ? ' me' : ''}" data-dev="${r.dev}"><span>${i + 1}</span><b>${esc(r.naam)}</b><em>${fmtTime(r.ms / 1000)}</em>${r.dev === DEV ? '' : `<i>${t('RIJ TEGEN')}</i>`}</button>`).join('');
  } catch (e) { $('rankList').innerHTML = `<p class="cupHint">${t('Ranking niet bereikbaar. Probeer straks opnieuw.')}</p>`; }
}
$('rankBtn').addEventListener('click', rankOpen); $('rankOk').addEventListener('click', () => $('rankPop').classList.add('hide'));
$('rankList').addEventListener('click', (e) => {
  const b = e.target.closest('.rk'); if (!b || b.dataset.dev === DEV) return;
  if (rankFor !== PISTE) { goPiste(rankFor, 'rk:' + b.dataset.dev); return; }
  fetch(RANK_API + PISTE + '/' + b.dataset.dev).then((r) => r.json()).then((d) => {
    if (!spook || !spook.setDuel(d.g)) return;
    DUEL = { naam: String(d.naam).slice(0, 16), t: d.t, p: PISTE }; spook.racer.name = DUEL.naam; duelPaint(); $('rankPop').classList.add('hide');
  }).catch(() => {});
});
// prijzenkast: de knop met de beker bovenaan het startscherm, een venster met alle prijzen (gewonnen in goud, de rest met hoe en hoe ver)
function prijsOpen() {
  const rows = prijs.rijen(), n = rows.filter((r) => r.won).length;
  $('prijsSub').textContent = t('{0} van {1} gewonnen. Ze blijven voor altijd, en geen enkele maakt je sneller.', n, rows.length);
  $('prijsList').innerHTML = rows.map((r) => `<div class="pz${r.won ? ' won' : ''}"><i>${r.won ? '🏆' : '🔒'}</i><b>${esc(r.naam)}</b><small>${esc(r.hoe)}</small>${r.stand ? `<em>${r.stand}</em>` : ''}</div>`).join('');
  $('prijsPop').classList.remove('hide');
}
$('prijsBtn').addEventListener('click', prijsOpen); $('prijsOk').addEventListener('click', () => $('prijsPop').classList.add('hide'));
prijsTel();
{ const b = $('snd'), paint = () => { b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="#fff"/>' + (snd.isOn() ? '<path d="M15.5 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>') + '</svg>'; }; b.addEventListener('click', () => { snd.setOn(!snd.isOn()); paint(); if (snd.isOn()) snd.ev('item'); }); paint(); }
$('again').addEventListener('click', startAll);
$('uitBack').addEventListener('click', () => toRoom());
// volgende piste: in de volgorde van de kaarten, meteen starten
$('nextP').addEventListener('click', () => {
  const id = volgendePiste(); if (!id) return; try { sessionStorage.setItem('sleerace.meteen', id); } catch (e) { /* geen opslag */ }
  store(VRIJP ? 'sleerace.vrijpiste' : 'sleerace.race', id); $('nextP').disabled = true; goPiste(id, false, VRIJP);
});
{ const v = typeof __BUILD__ !== 'undefined' ? __BUILD__ : ''; if (v && $('verTxt')) $('verTxt').textContent = t('Versie {0}', v); }   // welke build draait er op dit toestel (zie build3d.mjs)
$('menu').addEventListener('click', () => { $('endScr').classList.add('hide'); $('startScr').classList.remove('hide'); state = 'menu'; gridRace(R); view.resetCamera(); sterUi(); menuMode(); });

// ---- online: de uitslag voor iedereen (stap 4, 17 dec). Wie binnen is, ziet meteen het hele veld met wie nog rijdt. Zodra alle kinderen binnen zijn,
// of WAIT seconden na het eerste kind, komt het podium: alleen de kinderen, elk met zijn echte plaats in het veld. Wie dan nog rijdt, krijgt "TIJD!"
// en zijn plaats van dat moment: zo staat het hele gezin samen op het podium en breekt een nieuwe race niemand af.
const WAIT = Number(Q.get('wacht')) || 25;   // ?wacht=8: alleen voor tests
const WARN = Math.min(10, WAIT - 3);
let finAt = 0, warned = false, resOn = false, resFinal = false, resAt = 0, lobAt = 0, raceWas = false, myPts = 0, uitHtml = '', podHtml = '', endAt = 0;
const resGot = new Map();   // punten van de anderen: toestel -> [raceNo, punten]
const esc = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const inRace = (r) => r === player || (!r.bot && r.remote && r.mode !== 'grid');                 // doet mee aan deze race (wie later binnenkwam, staat nog op 'grid')
const riding = (r) => !r.finished && r.mode !== 'done' && (r === player ? state === 'race' || state === 'count' : r.age < 3);   // wie 3 s zwijgt, is gestopt
const humans = () => [player, ...remotes.values()].filter(inRace);
const raceOn = () => [...remotes.values()].some((r) => r.mode !== 'grid' && riding(r));
let onlineName = null;   // de naam waaronder de anderen je zien (het naamveld van de kamer)
const uitName = (r) => (r === player ? (onlineName ? onlineName() : racerName(player.id)) : r.bot ? BK.BOT_NAMES[Number(String(r.id).slice(1)) % BK.BOT_NAMES.length] : r.name || 'Speler');
function resOff() {
  resOn = resFinal = warned = false; finAt = 0; resGot.clear(); noHost.clear(); uitHtml = podHtml = ''; $('uitPod').textContent = '';
  $('endScr').classList.remove('uit'); $('uit').classList.add('hide'); $('uitBack').classList.add('hide'); $('konf').textContent = ''; $('again').textContent = t('OPNIEUW'); $('again').classList.remove('hide');
}
// terug naar de kamer. missed = we hingen nog in een oude race terwijl de anderen al een nieuwe reden (app was even weg): dan rijd je de volgende mee.
function toRoom(missed) {
  resOff(); $('banner').classList.remove('show'); $('endScr').classList.add('hide'); $('startScr').classList.remove('hide'); state = 'menu'; coach.stop(); goals.stop(); vrijPay(); sterUi();
  if (missed) { setBots(0, false); raceHost = ''; }
  if (hostSince) { hostSince = 0; net.rename(); }
  lobbyUi();
}
function party(n) {
  if (performance.now() - endAt > 4000) snd.ev('finish');   // wie net zelf over de streep kwam, hoorde het deuntje al
  const k = $('konf'), H = (k.clientHeight || 400) + 60, cols = ['#ffc928', '#e5352b', '#39c6f0', '#23b26d', '#ff8a1f', '#ffffff', '#e91e8c']; let h = '';
  for (let i = 0; i < n; i++) h += `<i style="left:${(Math.random() * 100).toFixed(1)}%;background:${cols[i % cols.length]};--dx:${((Math.random() - 0.5) * 160).toFixed(0)}px;--dy:${H}px;--rot:${((Math.random() - 0.5) * 1400).toFixed(0)}deg;animation-duration:${(2.2 + Math.random() * 2.2).toFixed(2)}s;animation-delay:${(Math.random() * 1.8).toFixed(2)}s"></i>`;
  k.innerHTML = h;
}
function paintUit() {
  const field = (R.order || R.racers).filter((r) => r.bot || inRace(r)), n = field.length, pos = (r) => field.indexOf(r) + 1;
  const hs = field.filter((r) => !r.bot), still = hs.filter(riding), left = finAt ? WAIT - (performance.now() - finAt) / 1000 : WAIT;
  const ptsOf = (r) => { if (r === player) return myPts; const g = resGot.get(r.id); return g && (!g[0] || !raceNo || g[0] === raceNo) ? g[1] | 0 : null; };
  const hits = (r) => ptsTxt(r.pts | 0);
  const tijd = (r) => (W.arena ? ((r.bot ? r.mode !== 'done' : riding(r)) ? t(W.spel ? 'speelt nog' : 'gooit nog') : hits(r)) : r.finished ? fmtTime(r.time) : (r.bot ? r.mode !== 'done' : riding(r)) ? t('rijdt nog') : '–');
  const many = hs.length > 1, mine = pos(player);
  if (!resFinal && (!still.length || (!W.free && left < -1.5))) { resFinal = true; if (many || mine <= 3) party(many && hs[0] === player ? 70 : 40); }
  let head, info;
  if (!resFinal) { head = t('{0} van {1}', ord(mine), n); info = t('Wachten op {0}…', still.map(uitName).join(', ')) + (finAt && !W.free ? ' ' + Math.max(0, Math.ceil(left)) : ''); }
  else {
    head = !many ? t('{0} van {1}', ord(mine), n) : hs[0] === player ? t('JIJ WINT!') : t('{0} WINT!', uitName(hs[0]).toUpperCase());
    info = (many ? t('Jij: {0} van {1}', ord(mine), n) + ' · ' : '') + (W.arena ? hits(player) : player.finished ? fmtTime(player.time) : t('niet binnen')) + (myPts ? ' · ' + t('+{0} punten', myPts) : '');
  }
  const pod = resFinal && many ? hs.slice(0, 3).map((h, i) => { const p = ptsOf(h); return `<div class="podS p${i}${h === player ? ' me' : ''}"><b>${esc(uitName(h))}</b><small>${t('{0} van {1}', ord(pos(h)), n)}</small><small>${W.arena ? hits(h) : h.finished ? fmtTime(h.time) : '–'}${p ? ` <i>+${p}</i>` : ''}</small><div class="blk">${MEDAL(i)}</div></div>`; }).join('') : '';
  const list = field.map((r, i) => [r, i]).filter(([r, i]) => !W.massa || i < 3 || !r.bot).map(([r, i]) => {   // massastart: alleen de eerste drie en de kinderen (30 regels passen niet)
    const p = r.bot ? null : ptsOf(r); return `<div class="${r.bot ? 'bot' : r === player ? 'me' : 'mens'}"><span>${i + 1}. ${esc(uitName(r))}</span><em>${tijd(r)}</em>${r.bot ? '' : `<b>${p ? '+' + p : ''}</b>`}</div>`; }).join('');
  const h = starter(), html = head + '|' + info + '|' + pod + '|' + list;
  $('again').classList.toggle('hide', !((resFinal || W.free) && h && h.id === net.id));   // alleen de starter, en pas als het podium er staat (free ride: meteen, daar loopt geen klok)
  if (html === uitHtml) return; uitHtml = html;
  $('resPlace').textContent = head; $('resInfo').textContent = info;
  if (pod !== podHtml) { podHtml = pod; $('uitPod').innerHTML = pod; }
  $('uitList').innerHTML = list;
}
function onlineFrame() {
  const now = performance.now();
  if (state === 'race' || state === 'end') {
    // het eerste kind is binnen: vanaf nu loopt de klok voor wie nog rijdt (niet in de eerste seconden: dan kan er nog een bericht van de vorige race binnenkomen)
    if (!finAt && raceT > 15) { const f = humans().find((h) => h.finished); if (f) { finAt = now; if (f !== player && state === 'race') hud.banner(t('{0} IS BINNEN!', uitName(f).toUpperCase()), 1.4, 'go'); } }
    if (finAt && state === 'race' && !W.free) {   // free ride: geen klok, daar mag je rustig uitrijden
      const left = WAIT - (now - finAt) / 1000;
      if (left <= 0) { player.mode = 'done'; state = 'end'; endT = 1.4; endAt = now; place = player.rank; hud.banner(t('TIJD!'), 1.4, 'crash'); }
      else if (left < WARN && !warned) { warned = true; hud.banner(t('NOG {0} SECONDEN!', WARN), 1.4, 'crash'); }
    }
  }
  if (resOn && now - resAt > 400) { resAt = now; paintUit(); }
  if (state === 'menu' && now - lobAt > 1000) { lobAt = now; const on = raceOn(); if (on !== raceWas) { raceWas = on; lobbyUi(); } }
}

// ---- online: lobby en de sleeën van de anderen. Wie "Nieuwe race" kiest, is de starter; alleen die kan starten.
const remotes = new Map(), LOOKS = [[0xe91e8c, 0xffffff], [0x23b26d, 0xffc928], [0xff8a1f, 0x39c6f0], [0x8e44ad, 0x16181d], [0x16a3a3, 0xe5352b], [0x2f7de1, 0xffffff]];   // roze en groen eerst: die steken op het kaartje af tegen blauw, rood en zwart
let sendN = 0;   // massastart: computer-sleeën ver van alle kinderen gaan maar 2 keer per seconde mee (in de andere berichten staat null)
const nearKid = (b) => humans().some((h) => Math.abs(h.prog - b.prog) < 80);
let net = null, sendAcc = 0, hostSince = 0, peersNow = [];
try { if (ONLINE && sessionStorage.getItem('sleerace.host')) hostSince = Date.now(); sessionStorage.removeItem('sleerace.host'); } catch (e) { /* geen opslag */ }   // de starter die een andere piste koos, blijft starter
// Computer-sleeën online: het veld wordt aangevuld tot FIELD. Het toestel van de starter (raceHost) simuleert ze en stuurt ze mee
// in zijn eigen bericht; op de andere toestellen zijn het `remote`-sleeën. Valt de starter weg (kamer uit, app naar de achtergrond, geen bereik),
// dan neemt een ander toestel ze over: zie hostGone. raceHost = het toestel dat ze nu rijdt.
const FIELD = W.arena ? feestVeld(W) : W.massa ? MASSA_N : 12, bots = [];   // sneeuwbalfeest: online aangevuld tot 6
let raceHost = '', hostSeen = 0;
// raceNo = nummer van deze race (de starter kiest het, de anderen lezen het in zijn berichten): zo telt een toestel dat nog in een vorige race hangt niet mee.
// botEpoch = hoe vaak de computer-sleeën al van toestel wisselden; het hoogste getal wint, bij gelijke stand het laagste toestelnummer. Zo springen ze nooit heen en weer.
let raceNo = 0, seenNo = 0, botEpoch = 0, goFrom = '', nextNo = null;   // goFrom = wie deze race startte; nextNo = het nummer dat hij net voor zijn startsein stuurt
const noHost = new Set();   // wie de computer-sleeën in deze race al liet vallen
function setBots(n, mine) {
  if (bots.length === n && bots.every((b) => !!b.remote !== mine)) return;
  for (const b of bots) { R.racers.splice(R.racers.indexOf(b), 1); view.removeRider(b.id); }
  bots.length = 0;
  for (let i = 0; i < n; i++) { const b = makeBot(i, 'b' + i); b.bot = true; if (!mine) { b.ai = null; b.remote = true; } R.racers.push(b); view.addRider(b); bots.push(b); }
}
// dezelfde sleeën, een andere baas: ze rijden verder vanaf waar ze op dit scherm staan, dus er verspringt niets
function botsTo(mine) {
  bots.forEach((b, i) => {
    if (mine) { const nb = makeBot(i, b.id); b.ai = nb.ai; b.calm = nb.calm; b.remote = false; b.ns = null; b.item = null; b.ev.length = 0; }
    else { b.ai = null; b.remote = true; }
  });
}
// De starter is weg of zwijgt. Van wie nog in deze race zit, neemt het toestel met het laagste nummer de computer-sleeën over; elk toestel rekent dat zelf uit.
// Komt die er niet mee over de brug, dan is na anderhalve seconde de volgende aan de beurt.
function hostGone() {
  if (!raceHost || raceHost === net.id) return;
  noHost.add(raceHost);
  const alive = [...remotes.entries()].filter(([id, r]) => !noHost.has(id) && r.mode !== 'grid' && r.age < 2).map(([id]) => id);
  if (state !== 'menu') alive.push(net.id);
  alive.sort();
  if (!alive.length || !bots.length) { setBots(0, false); return; }   // niemand rijdt nog: dan zijn ze niet meer nodig
  if (alive[0] === net.id) { botsTo(true); raceHost = net.id; botEpoch++; } else { raceHost = alive[0]; hostSeen = performance.now(); }
}
// computer-sleeën in het bericht van een ander toestel
function botMsg(from, bs, ep, no) {
  if (!raceHost) return;   // te laat in de kamer gekomen: je rijdt de volgende race mee
  if (from !== raceHost) {
    if (!raceNo || no !== raceNo) return;                                            // alleen binnen dezelfde race wisselen ze van toestel
    if (ep === 0 || ep < botEpoch || (ep === botEpoch && from > raceHost)) return;   // een toestel dat achterloopt (bv. de oude starter die terugkomt)
    if (raceHost === net.id) botsTo(false);   // een ander heeft ze overgenomen: wij geven ze af
    raceHost = from;
  }
  if (ep > botEpoch) botEpoch = ep;
  setBots(bs.length, false); bs.forEach((a, i) => { if (!a) return; applyRemote(bots[i], a, W); if (typeof a[KEYS.length] === 'number') bots[i].pts = a[KEYS.length]; if (typeof a[KEYS.length + 1] === 'number') bots[i].bal = a[KEYS.length + 1]; }); hostSeen = performance.now();   // achter de velden: de treffers (sneeuwbalfeest)
}
// zolang een andere mens nog rijdt, blijft de starter zijn computer-sleeën doorsturen, ook als hij zelf al terug in de lobby is
// Wie heeft de kroon? (online) Bericht 'k': [gen, toestel van de drager (null = hij ligt los), computer-slee (-1 = de speler), s, d, v].
// Het toestel van de drager beslist wanneer hij valt; wie de computer-sleeën rijdt, beslist wie een losse kroon pakt. gen telt elke
// wissel: een ouder bericht verandert niets meer.
const kroonWie = (r) => { if (r === player) return [net.id, -1]; const bi = bots.indexOf(r); if (bi >= 0) return [bots.some((b) => !b.remote) ? net.id : raceHost, bi]; for (const [id, o] of remotes) if (o === r) return [id, -1]; return [null, -1]; };
function kroonSend() { const K = R.kroon; if (!net || !K) return; const [dev, bi] = K.r ? kroonWie(K.r) : [null, -1], q = (x) => Math.round(x * 100) / 100; net.send('k', [K.gen, dev, bi, q(K.s), q(K.d), q(K.v)]); }
function kroonGot(d) {
  const K = R.kroon; if (!K || !Array.isArray(d) || (state !== 'race' && state !== 'count')) return;
  const [gen, dev, bi, s, dd, v] = d; if (!(gen >= K.gen)) return; const n0 = player.ev.length;
  const r = dev == null ? null : bi >= 0 ? bots[bi] : dev === net.id ? player : remotes.get(dev);
  if (gen === K.gen) { if (!K.r && !r) { K.s = s; K.d = dd; K.v = v; } return; }   // zelfde toestand: alleen de rollende kroon bijstellen
  if (r) { if (K.r !== r) kroonPak(R, r, false); }
  else { if (K.r) kroonDrop(R, K.r, 0, false); K.s = s; K.d = dd; K.v = v; }
  K.gen = gen; netEv.push(...player.ev.slice(n0));   // de rekenstap wist player.ev: de banners van dit bericht wachten tot het volgende beeld
}
const netEv = [];
const hostLive = () => raceHost === net.id && bots.length > 0 && raceOn();
const starter = () => { let h = hostSince ? { id: net.id, host: hostSince, name: 'jij' } : null; for (const p of peersNow) if (p.host && (!h || p.host < h.host)) h = p; return h; };
function lobbyUi() {
  const h = starter(), mine = h && h.id === net.id, n = peersNow.length;
  $('who').textContent = n ? t('Er zijn er nu {0}: jij, {1}', n + 1, peersNow.map((p) => p.name).join(', ')) : t('Je bent hier nog alleen. Deel de link, dan komen de anderen erbij.');
  const busy = state === 'menu' && !W.free && raceOn();   // er rijden nog kinderen: wie nu binnenkomt (of al terug is), rijdt de volgende race mee en kan de lopende niet afbreken
  $('go').classList.toggle('hide', busy || (!!h && !mine));
  $('go').textContent = mine ? 'START' : t('NIEUWE RACE');
  $('roomTxt').textContent = (busy ? t('Race bezig. Je rijdt de volgende mee!') : !h ? t('Kies "Nieuwe race" om een race klaar te zetten.') : mine ? t('Jij start. Wacht tot iedereen er is en druk dan op START.') : t('{0} start de race. Even wachten…', h.name)) + ' ' + t('Piste: {0}.', W.name);
  // iedereen rijdt de piste van de starter
  if (h && !mine && h.piste && h.piste !== PISTE && TRACKS[h.piste] && state === 'menu') goPiste(h.piste);
}
if (ONLINE) {
  const nameIn = $('nameIn');
  try { nameIn.value = localStorage.getItem('sleerace.naam') || ''; } catch (e) { /* geen opslag */ }
  const myName = () => (me && me.naam) || nameIn.value.trim().slice(0, 12) || 'Speler';
  onlineName = myName;
  $('lobby').classList.remove('hide'); $('startScr').classList.add('online');
  // solo spelen kan vanuit de lobby; de kamer wordt onthouden zodat je met één tik terug bent
  try { localStorage.setItem('sleerace.kamer', ROOM); } catch (e) { /* geen opslag */ }
  $('solo').classList.remove('hide'); $('solo').addEventListener('click', () => { nav(''); });
  net = joinRoom(ROOM, () => ({ name: myName(), host: hostSince, piste: PISTE, look: me ? me.look : player.look && !Array.isArray(player.look) ? player.look : null, gear: gearCode(player.gear) }), Q.has('lokaal'), {
    status: (s) => { $('netTxt').textContent = s; },
    peers: (list) => {
      peersNow = list;
      for (const p of list) {
        let r = remotes.get(p.id);
        if (!r) { r = createRacer(p.id); r.remote = true; r.look = LOOKS[remotes.size % LOOKS.length]; r.s = W.sStart - 6; remotes.set(p.id, r); R.racers.push(r); view.addRider(r); }
        r.name = p.name;
        const lk = cleanLook(p.look); if (lk && (!r.look || Array.isArray(r.look) || JSON.stringify(r.look) !== JSON.stringify(lk))) { r.look = lk; view.setLook(r); }
        const gr = gearFromCode(p.gear); if (gr && gearKey(gr) !== gearKey(r.gear)) { r.gear = gr; if (view.setGear) view.setGear(r); }   // helm, boots en slee van de ander
      }
      for (const [id, r] of remotes) if (!list.some((p) => p.id === id)) { remotes.delete(id); R.racers.splice(R.racers.indexOf(r), 1); view.removeRider(id); }
      if (raceHost && raceHost !== net.id && !list.some((p) => p.id === raceHost)) hostGone();   // wie de computer-sleeën reed, is de kamer uit: een ander neemt ze over
      lobbyUi();
    },
    msg: (e, d, from) => {
      if (e === 's') {
        const bs = d[KEYS.length], no = d[KEYS.length + 2] || 0;   // achteraan: [computer-sleeën (alleen wie ze rijdt), botEpoch, raceNo]
        if (no > seenNo) seenNo = no;
        if (no && raceNo && no !== raceNo && state !== 'menu') { if (no > raceNo) toRoom(true); return; }   // dat toestel zit in een andere race; is het een nieuwere, dan hebben wij de start gemist
        if (no && !raceNo && from === goFrom) raceNo = no;
        const r = remotes.get(from); if (r) { applyRemote(r, d, W); if (typeof d[KEYS.length + 3] === 'number') r.pts = d[KEYS.length + 3]; if (typeof d[KEYS.length + 4] === 'number') r.bal = d[KEYS.length + 4]; }
        if (Array.isArray(bs)) botMsg(from, bs, d[KEYS.length + 1] | 0, no);
      } else if (e === 'n') {   // het nummer van de race die dit toestel zo meteen start (komt net voor zijn 'go')
        if (typeof d === 'number') { nextNo = [from, d]; if (d > seenNo) seenNo = d; }
      } else if (e === 'r') {   // een ander toestel is binnen: [raceNo, verdiende punten]
        if (Array.isArray(d)) resGot.set(from, d);
      } else if (e === 'b') {   // een ander toestel gooit een sneeuwbal: hij vliegt hier mee, en dit toestel beslist of hij de eigen sleeën raakt
        if (d[7] != null && d[7] === net.id) d[7] = player.id;   // een lawine die mij zoekt
        if (state === 'race' || state === 'end' || hostLive()) addBall(R, from, d);
      } else if (e === 'x') {   // een ander toestel laat een sneeuwstorm los: wie hier voor de gooier rijdt, krijgt hem
        if (state === 'race' || hostLive()) stormAhead(R, d[0], T, null);
      } else if (e === 'h') {   // een ander toestel meldt een treffer: [toestel van de gooier, balnummer, afgeketst op een schild, gegooid door de speler zelf]
        dropBall(R, d[0] === net.id ? '' : d[0], d[1]);
        if (d[0] === net.id && d[3] && state === 'race') hud.banner(d[2] ? t('AFGEKETST!') : W.arena && !W.spel ? t('RAAK! +1') : t('RAAK!'), 0.9, d[2] ? 'crash' : 'go');
        if (W.spel === 'ballon' && d[0] === net.id && !d[2] && state === 'race') {   // ballonnengevecht: wie geraakt werd, meldt het; het punt telt hier
          const ow = d[3] ? player : R.racers.find((r) => !r.remote && R.thrown && r.id === R.thrown.get(d[1]));
          if (ow) { ballonScore(R, ow); if (ow === player) player.ev.push('knalRaak'); }
        }
        if (W.arena && !W.spel && d[0] === net.id && !d[2] && state === 'race') {   // sneeuwbalfeest: wie geraakt werd, meldt het; het punt telt op het toestel van de gooier
          const ow = d[3] ? player : R.racers.find((r) => !r.remote && R.thrown && r.id === R.thrown.get(d[1]));
          if (ow) { scorePoint(ow); if (ow === player) snd.ev('raak'); }
        }
      } else if (e === 'ram') {   // ballonnengevecht: een slee van een ander toestel ramde een slee van hier van achteren: [toestel, computer-slee (-1 = de speler), computer-slee die ramde (-1 = hun speler)]
        if (Array.isArray(d) && d[0] === net.id && state === 'race') { const v = d[1] < 0 ? player : bots[d[1]];
          if (v && !v.remote && v.bal > 0 && !(v.out > 0) && !(v.stealCd > 0)) { v.ev.push('gestolen'); ballonLose(v); net.send('g', [from, d[2]]); } }
      } else if (e === 'g') {   // ballonnengevecht: een ander toestel meldt dat een slee van hier een ballon stal: [toestel, computer-slee (-1 = de speler)]
        if (Array.isArray(d) && d[0] === net.id && state === 'race') { const r = d[1] < 0 ? player : bots[d[1]]; if (r && !r.remote) ballonGot(R, r); }
      } else if (e === 'k') { kroonGot(d);   // wie heeft de kroon: een wissel, of waar de losse kroon rolt
      } else if (e === 'j') {   // sneeuwpoppenjacht: een ander toestel nam een sneeuwpop
        if (Array.isArray(d) && R.pops) popTaken(R, d[0] | 0, d[1] | 0);
      } else if (e === 'go') { const h = starter(); if (typeof d === 'string' && d !== PISTE && TRACKS[d]) { goPiste(d); return; } if (!h || h.id === from) { raceHost = goFrom = from; raceNo = nextNo && nextNo[0] === from ? nextNo[1] : 0; nextNo = null; botEpoch = 0; hostSeen = performance.now(); start(); } }
    },
  });
  player.key = net.id;   // feestspellen: bij gelijke stand beslist het toestel-id, op elk toestel hetzelfde
  lobbyUi();
  // De kamer staat in de lobby met haar naam (uit je favorieten) en code. Nog geen favoriet? Dan kan je ze hier bewaren met een naam.
  const roomUi = () => { const f = favs().find((x) => x.code === ROOM); $('roomName').textContent = f ? f.naam : t('Kamer zonder naam'); $('roomCode').textContent = aliasOf(ROOM) || ROOM; $('favAdd').classList.toggle('hide', !!f); };
  roomUi();
  $('favAdd').addEventListener('click', () => ask(t('Naam voor deze kamer'), t('bv. Met Viktor'), '', false, (n) => { setFavs([...favs().filter((x) => x.code !== ROOM), { naam: n, code: ROOM }]); roomUi(); }));
  $('roomOther').addEventListener('click', () => roomPop(true));
  // de lobbylink delen (iPhone: deelmenu; anders kopiëren)
  $('share').addEventListener('click', async () => {
    const root = /^https?:$/.test(location.protocol) ? location.origin + location.pathname.replace(/index\.html$/, '') : 'https://tjoetor.github.io/sleerace/', kort = aliasOf(ROOM);
    const url = kort ? root + kort : root + '?k=' + ROOM, b = $('share');   // kamer met een korte naam: de korte link (…/sleerace/VANLAER)   // in de app (Capacitor) is de pagina capacitor://localhost: deel dan de weblink
    // De link staat in de tekst zelf, niet in een apart url-veld: iPhone en iPad geven een url met ?k=... soms zonder dat stuk door
    // aan WhatsApp of Berichten, en dan komt de vriend niet in de kamer uit. De spatie na de link: anders knipt Berichten soms het eind eraf.
    try { if (navigator.share) { await navigator.share({ title: 'Sleddor', text: t('Race mee in mijn kamer!') + ' ' + url + ' ' }); return; } await navigator.clipboard.writeText(url); b.textContent = t('GEKOPIEERD!'); }
    catch (e) { if (e && e.name === 'AbortError') return; b.textContent = url; }
    setTimeout(() => { b.textContent = t('DEEL LINK'); }, 2500);
  });
  nameIn.addEventListener('change', () => { try { localStorage.setItem('sleerace.naam', nameIn.value); } catch (e) { /* geen opslag */ } net.rename(); });
} else if (window.self === window.top && /^(https?|capacitor):$/.test(location.protocol)) {
  $('online').classList.remove('hide');
  $('online').addEventListener('click', () => roomPop(true));
}

// ---- kamers kiezen (8 dec 2026): een lijst favorieten met een eigen naam ("Gezin", "Met Viktor"), op dit toestel bewaard.
// Een nieuwe speler begint met een lege lijst (22 dec: vroeger stond de gezinskamer er standaard in, en kwam iedereen met de link daar terecht).
// Alleen een toestel dat al in de gezinskamer was, houdt ze als "Gezin". Tik op een kamer om erheen te gaan; AANPASSEN = naam wijzigen of weghalen.
function favs() {
  let l = null, last = ''; try { last = localStorage.getItem('sleerace.kamer'); l = JSON.parse(localStorage.getItem('sleerace.kamers')); } catch (e) { /* geen opslag */ }
  return Array.isArray(l) ? l.filter((f) => f && f.code) : ROOM === GEZIN || last === GEZIN ? [{ naam: 'Gezin', code: GEZIN }] : [];
}
function setFavs(l) { try { localStorage.setItem('sleerace.kamers', JSON.stringify(l)); } catch (e) { /* geen opslag */ } }
try { if (ROOM === GEZIN && !localStorage.getItem('sleerace.kamers')) setFavs(favs()); } catch (e) { /* geen opslag */ }   // blijft in de lijst, ook als je later in een andere kamer speelt
const cleanCode = (c) => roomOf(String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16));   // een korte naam (VANLAER) mag ook
function goRoom(c) { c = cleanCode(c); if (!c || c === ROOM) { roomPop(false); return; } const q = new URLSearchParams(location.search); q.set('k', c); nav('?' + q.toString()); }
let favEditing = false;
function roomPop(on) {
  $('roomPop').classList.toggle('hide', !on); if (!on) return;
  const box = $('favs'), l = favs(); box.innerHTML = '';
  // de onthouden kamer (bv. uit een gedeelde link) staat vooraan als ze nog geen favoriet is
  let last = ''; try { last = localStorage.getItem('sleerace.kamer') || ''; } catch (e) { /* geen opslag */ }
  if (!favEditing && last && last !== ROOM && !l.some((f) => f.code === last)) {
    const b = document.createElement('button'), n = document.createElement('b'), c = document.createElement('small'); b.className = 'fav last';
    n.textContent = t('Laatste kamer'); c.textContent = aliasOf(last) || last; b.append(n, c); b.addEventListener('click', () => goRoom(last)); box.append(b);
  }
  $('favEdit').textContent = favEditing ? t('KLAAR') : t('AANPASSEN'); $('favEdit').classList.toggle('hide', !l.length);
  $('favHint').textContent = favEditing ? t('Tik op een kamer om de naam te wijzigen. Rood kruisje = weghalen.') : l.length ? t('Tik op een kamer om erheen te gaan.') : t('Nog geen kamers. Tik een code in of maak een nieuwe kamer.');
  l.forEach((f, i) => {
    const b = document.createElement('button'), n = document.createElement('b'), c = document.createElement('small');
    b.className = 'fav' + (f.code === ROOM ? ' here' : '') + (favEditing ? ' edit' : ''); n.textContent = f.naam; c.textContent = aliasOf(f.code) || f.code; b.append(n, c);
    if (favEditing) {   // aanpassen: tik op de kamer = nieuwe naam, rood kruisje = weghalen
      const x = document.createElement('span'); x.className = 'del'; x.setAttribute('role', 'button'); x.setAttribute('aria-label', t('Weghalen')); x.innerHTML = '<svg viewBox="0 0 12 12" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M2 2l8 8M10 2l-8 8"/></svg>';
      x.addEventListener('click', (e) => { e.stopPropagation(); setFavs(favs().filter((_, k) => k !== i)); roomPop(true); });
      b.append(x);
      b.addEventListener('click', () => ask(t('Nieuwe naam'), '', f.naam, false, (v) => { const all = favs(); if (all[i]) { all[i].naam = v; setFavs(all); } roomPop(true); }));
    } else b.addEventListener('click', () => goRoom(f.code));
    box.append(b);
  });
}
$('favEdit').addEventListener('click', () => { favEditing = !favEditing; roomPop(true); });
$('roomClose').addEventListener('click', () => { favEditing = false; roomPop(false); });
$('codeGo').addEventListener('click', () => ask(t('Kamercode'), t('bv. SNEEUW'), '', true, goRoom));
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

// ---- spelen zonder account (16 dec 2026): naam intikken en spelen. Accounts en inloggen staan uit (het aanmaken werkte niet betrouwbaar).
// Je naam, je sleeër en je punten blijven op dit toestel (sleerace.naam, sleerace.look, sleerace.winkel.gast).
// Het welkomscherm en het "draai je toestel"-scherm liggen over het spel heen met een schermvullende prent (assets/art).
const ACC = null;
const lsGet = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const lsSet = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* geen opslag */ } };
const ACCOUNT = Q.has('account') || !navigator.webdriver;   // automatische tests slaan het welkomscherm over
let guest = false, acMode = '';   // acMode: '' (spel), 'welkom', 'maak'
const portrait = () => stage.clientHeight > stage.clientWidth * 1.05;
const ART = (location.pathname.includes('/grijs/') ? '../' : '') + 'assets/art/';
function acRender() {
  const p = portrait(), mode = acMode;
  $('acct').classList.toggle('hide', !mode); $('acct').classList.toggle('maak', mode === 'maak');
  for (const [s, m] of [['acWelkom', 'welkom'], ['acMaak', 'maak'], ['acDraai', 'draai'], ['acKonto', 'konto']]) $(s).classList.toggle('hide', m !== mode);
  if (mode) $('acArt').style.backgroundImage = `url(${ART}${p ? 'start-p' : 'start-l'}.webp)`;
  if (mode === 'draai') $('drTxt').textContent = state === 'race' || state === 'count' ? t('Draai je toestel om verder te racen') : t('Draai je toestel om te racen');
}
// De kop van je sleeër in je naamknop: een echt 3D-beeld van jouw mannetje (preview.js), bewaard per uiterlijk zodat het de volgende keer meteen klopt.
function chipLook(lk) {
  const key = 'sleerace.kop.' + lookKey(lk) + (shop.a.hoofd === 'hoofd0' ? '' : '.' + shop.a.hoofd) + (shop.a.pak === 'pak1' ? '.kerst' : ''), img = $('meAv'), have = lsGet(key), gr = { ...shop.a };
  if (have) { img.src = have; return; }
  setTimeout(() => {   // na het laden van het spel: het voorbeeld laadt hetzelfde model (komt uit de cache van de browser)
    if (!prev) prev = createPreview($('mkCv'));
    prev.ready.then(() => { const url = prev.portrait(lk, 200, gr); if (!url) return; img.src = url; for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && k.startsWith('sleerace.kop.')) localStorage.removeItem(k); } lsSet(key, url); }).catch(() => {});
  }, acMode ? 0 : 1800);
}
function asGuest(naam) {
  guest = true; me = null; lsSet('sleerace.gast', '1'); lsSet('sleerace.naam', cleanName(naam));
  $('meName').textContent = cleanName(naam); $('meChip').classList.remove('hide');
  let lk = null; try { lk = cleanLook(JSON.parse(lsGet('sleerace.look') || 'null')); } catch (e) { /* oud */ }
  if (lk) { player.look = lk; view.setLook(player); }
  if (ONLINE) { $('nameIn').value = cleanName(naam); if (net) net.rename(); }
  shopLoad(); chipLook(lk || LOOK0);   // na de winkel: de kop draagt je helm of je bril
  $('drHi').textContent = t('Hoi {0}!', cleanName(naam));
  if (LINKROOM && !ONLINE) { const c = LINKROOM; LINKROOM = ''; goRoom(c); return; }   // uitgenodigd via een link: meteen de kamer in
  acMode = ''; acRender(); layout();
}
shopLoad();
// ---- karaktermaker: na je naam (eerste keer), en later via je naam > MIJN SLEEËR of op het draai-scherm
let mkLook = null, mkPart = 'jas', mkMode = 'look', prev = null, mkTry = null;   // mkTry = wat het voorbeeld draagt: wat je aanhebt, of wat je in de winkel aantikt om te passen   // mkMode: 'look' (uiterlijk) of 'shop' (winkel, soort = shopCat)
const mkDraw = () => {
  const sh = mkMode === 'shop';
  $('mkMain').querySelector('[data-m]').classList.toggle('on', !sh);
  $('mkLookBox').classList.toggle('hide', sh); $('mkShopBox').classList.toggle('hide', !sh); $('mkRnd').classList.toggle('hide', sh);
  $('mkTabs').innerHTML = PARTS.map((k) => `<button data-k="${k}" class="${k === mkPart ? 'on' : ''}">${LABEL[k]}</button>`).join('');
  // sterrenkleuren: twee extra kleuren per onderdeel, open vanaf een aantal sterren (look.js); dicht = slotje met het aantal
  const need = starNeed(mkPart), st = totalStars();
  $('mkSw').classList.toggle('tien', need > 0);
  $('mkSw').innerHTML = PALETTE[mkPart].map((c) => `<button data-c="${c}" aria-label="${c}" class="${mkLook[mkPart] === c ? 'on' : ''}" style="background:${c}"></button>`).join('') +
    (need ? STAR_COLORS.map((c) => (st >= need ? `<button data-c="${c}" aria-label="${c}" class="sk${mkLook[mkPart] === c ? ' on' : ''}" style="background:${c}">${STAR(true)}</button>` : `<button data-need="${need}" aria-label="${c}" class="sk dicht" style="background:${c}"><span>${STAR(true)}${need}</span></button>`)).join('') : '');
  // op een laag scherm schuift de rij met kleuren: de gekozen kleur moet in beeld staan
  { const sw = $('mkSw'), on = sw.querySelector('.on');
    if (on && sw.scrollWidth > sw.clientWidth + 1) { const a = on.getBoundingClientRect(), b = sw.getBoundingClientRect(); if (a.left < b.left) sw.scrollLeft -= b.left - a.left + 6; else if (a.right > b.right) sw.scrollLeft += a.right - b.right + 6; } }
  shopDraw();
  if (prev) { prev.set(mkLook); prev.setGear(mkTry || shop.a); prev.focus(sh ? shopCat : 'alles', false); }
};
// Mijn sleeër: uiterlijk, naam en winkel op één scherm. isNew = de eerste keer (meteen na je naam): dan nog geen winkel.
function openMaker(isNew, toShop) {
  const cur = player.look && !Array.isArray(player.look) ? player.look : null;
  mkLook = { ...(cur || (isNew ? randomLook() : LOOK0)) }; mkPart = 'jas'; mkMode = toShop && !isNew ? 'shop' : 'look'; $('mkErr').textContent = ''; $('shMsg').textContent = ''; mkTry = { ...shop.a };
  $('mkName').value = lsGet('sleerace.naam'); $('acMaak').classList.toggle('nieuw', !!isNew);
  acMode = 'maak'; acRender();
  if (!prev) prev = createPreview($('mkCv'));
  prev.start(); mkDraw();
}
$('mkMain').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; mkTry = { ...shop.a }; if (b.dataset.m) mkMode = 'look'; else if (b.dataset.c) { mkMode = 'shop'; shopCat = b.dataset.c; $('shMsg').textContent = t('Tik op een onderdeel om het te passen.'); } mkDraw(); if (prev && b.dataset.c) prev.focus(shopCat, true); });
$('mkTabs').addEventListener('click', (e) => { const b = e.target.closest('button'), k = b && b.dataset.k; if (k) { mkPart = k; mkDraw(); } });
$('mkSw').addEventListener('click', (e) => {
  const b = e.target.closest('button'), c = b && b.dataset.c;
  if (c) { mkLook[mkPart] = c; $('mkErr').textContent = ''; mkDraw(); }
  else if (b && b.dataset.need) { const n = Number(b.dataset.need) - totalStars(); $('mkErr').textContent = t(n === 1 ? 'Nog {0} ster voor deze kleur.' : 'Nog {0} sterren voor deze kleur.', n); }
});
$('mkRnd').addEventListener('click', () => { mkLook = randomLook(); mkDraw(); });
$('mkOk').addEventListener('click', () => {
  const n = $('mkName').value; if (!nameOk(n)) { $('mkErr').textContent = t('Kies een naam van 2 tot 12 letters of cijfers.'); return; }
  $('mkName').blur(); window.scrollTo(0, 0);
  lsSet('sleerace.look', JSON.stringify(mkLook)); if (prev) prev.stop();
  asGuest(n); if (ONLINE && net) net.rename();
});
$('mkName').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('mkName').blur(); });
$('drLook').addEventListener('click', () => openMaker(false));
// jouw naam linksboven: meteen naar Mijn sleeër (geen tussenstap meer)
$('meChip').addEventListener('click', () => openMaker(false));
// ---- de eerste keer (22 dec): de berg, het logo en één knop. Daarna het gewone startscherm.
function eerst(on) {
  const el = $('eerst'); if (el.classList.contains('hide') === !on) return;
  if (on && !$('eersteLogo').firstChild) $('eersteLogo').innerHTML = $('logo').innerHTML.replace(/id="(\w+)"/g, 'id="$1E"').replace(/#(snowcap|amber|letters\w*)\b/g, '#$1E');
  el.classList.toggle('hide', !on); stage.classList.toggle('eerste', on);
  if (on) $('startScr').classList.add('hide'); else if (state === 'menu') $('startScr').classList.remove('hide');
  $('eersteDuel').classList.toggle('hide', !DUEL); if (DUEL) $('eersteDuel').innerHTML = $('duelBox').innerHTML;
  $('eersteGo').textContent = DUEL ? t('RACE TEGEN {0}', DUEL.naam.toUpperCase()) : t('TIK OM TE RACEN'); $('eersteGo').classList.toggle('lang', !!DUEL);
}
$('eersteGo').addEventListener('click', () => { if (state === 'menu') start(); });
// op het eindscherm: je naam na de eerste race, en daarna (zolang je geen account hebt en het niet wegtikte) de vraag om je voortgang te bewaren
function naamUi() {
  const naam = nameOk(lsGet('sleerace.naam')), solo = !ONLINE && !auto && ACCOUNT;
  $('resNaam').classList.toggle('hide', naam || !solo); $('resAcc').classList.toggle('hide', !naam || !solo || !konto.vraag);
}
function naamGo() {
  const n = $('resNaamIn').value; if (!nameOk(n)) { $('resNaamErr').textContent = t('Kies een naam van 2 tot 12 letters of cijfers.'); return; }
  $('resNaamErr').textContent = ''; $('resNaamIn').blur(); window.scrollTo(0, 0); asGuest(n); naamUi(); rankPost();
}
$('resNaamGo').addEventListener('click', naamGo); $('resNaamIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') naamGo(); });
$('resAcc').addEventListener('click', () => kontoOpen('nieuw', true));
// welkom: de eerste keer naam intikken, daarna meteen je sleeër kiezen
const ks = kontoScherm($('acct'), { t, nameOk, cleanName, logo: ($('logo') || {}).innerHTML || '<h1>SLEDDOR</h1>' });
let kontoOpen = () => {}, kontoPaint = null;
{
  for (const b of document.querySelectorAll('.langSw button')) { b.classList.toggle('on', b.dataset.lang === LANG); b.addEventListener('click', () => setLang(b.dataset.lang)); }
  if (LINKROOM) $('acInvTip').classList.remove('hide');
  $('gsName').value = lsGet('sleerace.naam');
  const gsGo = () => {
    const n = $('gsName').value; if (!nameOk(n)) { $('gsErr').textContent = t('Kies een naam van 2 tot 12 letters of cijfers.'); return; }
    $('gsErr').textContent = ''; $('gsName').blur(); window.scrollTo(0, 0);
    const first = !lsGet('sleerace.look'); lsSet('sleerace.naam', cleanName(n));
    if (first) { const keep = LINKROOM; LINKROOM = ''; asGuest(n); LINKROOM = keep; openMaker(true); } else asGuest(n);
  };
  $('gsGo').addEventListener('click', gsGo); $('gsName').addEventListener('keydown', (e) => { if (e.key === 'Enter') gsGo(); });
  // accounts (20 dec, konto.js): naam + wachtwoord. Ingelogd = meteen spelen; anders eerst het accountscherm (of "spelen zonder account").
  // 22 dec (Andy koos 'vlotte start'): wie nieuw is, staat meteen op de berg met één knop. Je naam vragen we na de eerste race, een account pas als er
  // iets te bewaren valt. Alleen wie via een kamerlink komt, geeft eerst een naam: de anderen moeten zien wie je bent.
  const goOn = () => {
    if (nameOk(lsGet('sleerace.naam'))) { asGuest(lsGet('sleerace.naam')); return; }
    if (LINKROOM || ONLINE) { acMode = 'welkom'; acRender(); return; }
    acMode = ''; acRender(); if (coach.first() && !METEEN) eerst(true);
  };
  kontoOpen = (m, fromGame, msg) => { $('setPop').classList.add('hide'); ks.open(m, fromGame, msg); acMode = 'konto'; acRender(); };
  const back = () => { acMode = ''; acRender(); layout(); if (kontoPaint) kontoPaint(); };
  ks.onDone = (r, inGame) => {
    if (r.reload) { location.reload(); return; }
    if (kontoPaint) kontoPaint();
    if (inGame) { back(); return; }
    if (!nameOk(lsGet('sleerace.naam'))) { $('gsName').value = konto.me.name; gsGo(); } else goOn();
  };
  ks.onClose = (inGame) => { if (inGame) { if (state === 'end') { konto.later(); naamUi(); } back(); } else goOn(); };
  $('eersteIn').addEventListener('click', () => kontoOpen('in', false));
  if (!ACCOUNT) { /* tests */ } else if (Q.get('account') === 'nep') goOn(); else konto.start({ ready: goOn, show: goOn, lost: () => kontoOpen('in', acMode === '', t('Log opnieuw in.')) });
}

// De app op het beginscherm herlaadt nooit vanzelf: wie na 10 minuten terugkomt en niet midden in een race zit, begint vers op het startscherm
// (en krijgt zo ook de nieuwste versie).
{ let hidAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hidAt = Date.now(); return; }
    if (hidAt && Date.now() - hidAt > 10 * 60 * 1000 && state !== 'race' && state !== 'count') location.replace(location.pathname);
  }); }

// in een gewone race zeggen het beeld en het geluid genoeg: hier komt geen tekst meer bij
const STIL = new Set(['push', 'shortcut', 'jump', 'crest', 'boost', 'pad', 'trickland', 'gate', 'draft', 'trick', 'starline', 'cave', 'caveOut', 'item', 'rock', 'avEnd']);
const ITEM_USE = { bal: t('GOOI!'), bal3: t('GOOI!'), thermos: t('TURBO!'), schild: t('SCHILD AAN!'), ijs: t('IJSPLEK GELEGD!'), ster: t('STER!'), storm: t('SNEEUWSTORM LOS!'), lawine: t('LAWINE LOS!') };
const ITEM_GOT = { bal: t('SNEEUWBAL!'), bal3: t('SNEEUWBAL x3!'), thermos: t('THERMOS!'), schild: t('SCHILD!'), ijs: t('IJSPLEK!'), ster: t('STER!'), storm: t('SNEEUWSTORM!'), lawine: t('LAWINE!') };
let stormWas = false, incWas = false;
function fire() { if (state === 'race' && player.item && player.mode === 'race') { if (!RUSTIG) hud.banner(ITEM_USE[player.item], 0.7, 'go'); snd.ev('use:' + player.item); useItem(R, player, T); coach.ev('use'); } }
$('item').addEventListener('pointerdown', (e) => { e.preventDefault(); fire(); });
// Veeg omhoog of omlaag op het speelveld (input.js) = item gebruiken, zonder je duim naar het vakje te brengen. Alleen als je er een hebt:
// anders blijft de duim een gewone voet. De stuurautomaat veegt niet.
feet.onSwipe = () => { if (auto || paused || held || state !== 'race' || !player.item || player.mode !== 'race' || !$('pausePop').classList.contains('hide')) return false; fire(); return true; };
window.addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); fire(); } });

function layout() {
  const w = stage.clientWidth, h = stage.clientHeight;
  // De HUD schaalt op wat echt zichtbaar is. Safari op iOS rekent 'vh' zonder adresbalk en tabbladen: dan was de HUD te groot en schoof het itemvak over de snelheid.
  // Staand (20 dec, Andy: "dan portrait zetten"): het spel speelt ook rechtop. De maat rekent dan op de breedte: 40 em breed, zoals de hoogte van een liggende iPhone.
  const st = h > w * 1.05; stage.classList.toggle('staand', st); document.documentElement.classList.toggle('staand', st);
  stage.style.fontSize = (st ? Math.min(w * 0.025, h * 0.0135) : Math.min(w * 0.0125, h * 0.025)) + 'px';
  view.resize(w, h); hud.layout();
  acRender();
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
let pisteRefresh = null;
// het totaal aan sterren op het startscherm; de kaarten tonen de sterren per piste
// het pad op één scherm: wat je met sterren opent (sterrenkleuren in Mijn sleeër, de geheime beker)
const TROF = '<svg class="trof" viewBox="4 3 32 33" aria-hidden="true"><path d="M12 9H7a5.500 5.500 0 0 0 6.500 6M28 9h5a5.500 5.500 0 0 1-6.500 6" fill="none" stroke="#ffc928" stroke-width="2.6" stroke-linecap="round"/><path d="M12 6h16v8a8 8 0 0 1-16 0z" fill="#ffc928"/><path d="M18.500 21h3v7h-3z" fill="#e9a100"/><path d="M13 28h14a1 1 0 0 1 1 1v4H12v-4a1 1 0 0 1 1-1z" fill="#ffc928"/></svg>';
function sterPop(on) {
  $('sterPop').classList.toggle('hide', !on); if (!on) return;
  const st = totalStars(), cupS = BK.CUPS.find((c) => c.sterren);
  const steps = STAR_STEPS.map(([n, parts]) => ({ n, lbl: parts.map((k) => LABEL[k]).join(' + ') }));
  if (cupS) steps.push({ n: cupS.sterren, lbl: cupS.naam, cup: true });
  steps.sort((a, b) => a.n - b.n);
  $('sterNu').innerHTML = `<b>${STAR(true)}${t('{0} van {1} sterren', st, STAR_MAX)}</b><div class="cupMeter"><i style="width:${Math.round(st / STAR_MAX * 100)}%"></i></div>`;
  $('sterPad').innerHTML = steps.map((s) => `<div class="padStap${st >= s.n ? ' ok' : ''}"><em>${STAR(true)}${s.n}</em>${s.cup ? TROF : `<span class="dots">${STAR_COLORS.map((c) => `<i style="background:${c}"></i>`).join('')}</span>`}<b>${s.lbl}</b><small>${s.cup ? t('geheime beker') : t('nieuwe kleuren')}</small></div>`).join('');
}
$('sterChip').addEventListener('click', () => sterPop(true)); $('sterOk').addEventListener('click', () => sterPop(false));
function sterUi() { if (HUB === 'hub' && state === 'menu') hubPaint(); $('sterTxt').textContent = totalStars(); $('sterMax').textContent = '/' + STAR_MAX; $('sterChip').classList.remove('hide'); if (pisteRefresh && state === 'menu') pisteRefresh(); $('cupBtn').classList.toggle('nieuw', !CUP && !ONLINE && BK.fresh(totalStars()).length > 0); }
// ---- startscherm met tegels (17 dec, Andy: "Allemaal ok" op blad 37). Vijf tegels: Samen, Race, Kampioenschap, Feest, Free ride.
// Race en Feest openen de rij kaartjes met alleen hun pistes (één keuze, dan START); Free ride start meteen; Samen gaat naar je kamer;
// Kampioenschap kiest een beker. Online (in een kamer) blijft het startscherm de lobby zoals vroeger.
const isFeest = (id) => !!(TRACKS[id] && (TRACKS[id].arena || TRACKS[id].massa));
const isRace = (id) => !!(TRACKS[id] && !TRACKS[id].free && !isFeest(id));
const RACE_IDS = [...BK.PISTES, ...TRACK_IDS.filter((id) => isRace(id) && !BK.PISTES.includes(id))];   // berg per berg, de gemakkelijkste eerst
const kindOf = (id) => (isFeest(id) ? 'feest' : isRace(id) ? (VRIJP ? 'vrij' : 'race') : TRACKS[id] && TRACKS[id].free ? 'vrij' : 'hub');
var HUB = ONLINE ? 'online' : CUP ? 'cup' : METEEN || Q.has('p') ? kindOf(PISTE) : 'hub';   // met ?p= in het adres (na het laden van een andere piste, of een test): meteen de keuze van die piste
function hubSet(m) {
  if (ONLINE) return;
  HUB = m; const sc = $('startScr');
  sc.classList.toggle('hubOn', m === 'hub'); sc.classList.toggle('sub', m !== 'hub'); $('rankBtn').classList.toggle('hide', m !== 'race');
  $('sTitle').textContent = m === 'race' ? t('RACE') : m === 'feest' ? t('FEEST') : m === 'cup' ? t('KAMPIOENSCHAP') : m === 'vrij' ? 'FREE RIDE' : 'SLEDDOR';
  const openP = BK.PISTES.filter((p) => BK.pisteOpen(p));
  if (m === 'race' && !openP.includes(gekozen)) { const v = store('sleerace.race'); gekozen = openP.includes(v) ? v : openP[openP.length - 1]; }
  if (m === 'vrij' && !(gekozen === 'vrij' || (openP.includes(gekozen) && BK.gereden(gekozen)))) { const v = store('sleerace.vrijpiste'); gekozen = openP.includes(v) && BK.gereden(v) ? v : 'vrij'; }
  if (m === 'feest' && !isFeest(gekozen)) { const v = store('sleerace.feest'); gekozen = isFeest(v) && TRACK_IDS.includes(v) ? v : TRACK_IDS.find(isFeest); }
  if (pisteRefresh) pisteRefresh();
  if (m === 'hub') hubPaint();
}
function menuMode() { if (!ONLINE) hubSet(CUP ? 'cup' : kindOf(PISTE)); }   // terug uit een race: de keuze van wat je net reed (free ride: de tegels)
function hubPaint() {
  const kamer = store('sleerace.kamer'), f = favs(), fav = f.find((x) => x.code === kamer) || f[0];
  $('hubRoom').textContent = fav ? t('Kamer {0}', fav.naam) : t('Kies een kamer');
  const kop = $('meAv'); if (kop && kop.getAttribute('src')) $('hubKop').src = kop.src;
  $('hubSter').innerHTML = STAR(true) + t('{0} van {1} sterren', totalStars(), STAR_MAX);
  const best = BK.best(), st = totalStars(), open = BK.CUPS.filter((c) => BK.isOpen(c.id, st)), volgende = open.find((c) => best[c.id] !== 0) || open[open.length - 1];
  $('hubCup').textContent = CUP ? t('Bezig: {0}, race {1} van {2}', BK.cup(CUP.cup).naam, CUP.i + 1, BK.lengte(CUP.cup)) : t('Elke berg zijn beker · volgende: {0}', volgende ? volgende.naam : '');
  $('hubCupNw').classList.toggle('hide', !BK.fresh(st).length);
  $('hubVrij').textContent = t('Tricks en kristallen zoeken') + ' · ' + t('{0} kristallen', KR.totaal());
}
function cupOff() { if (CUP) { BK.stop(); CUP = null; cupUi(); } }   // een andere tegel gekozen terwijl een beker liep: die beker stopt
$('hub').addEventListener('click', (e) => {
  const b = e.target.closest('[data-t]'); if (!b || state !== 'menu') return; const k = b.dataset.t;
  if (k === 'samen') { const kamer = store('sleerace.kamer'), f = favs(); goRoom(kamer || (f[0] && f[0].code) || ''); if (!kamer && !f.length) roomPop(true); }
  else if (k === 'race' || k === 'feest') { cupOff(); hubSet(k); }
  else if (k === 'cup') { if (CUP) hubSet('cup'); else cupPop(true); }
  else if (k === 'vrij') { cupOff(); const v = store('sleerace.vrijpiste'); gekozen = v || 'vrij'; hubSet('vrij'); }
});
$('hubBack').addEventListener('click', () => hubSet('hub'));
const kaartVan = {};
function pisteCards(kies) {
  const host = $('pistes');
  const squiggle = '<svg class="mm" viewBox="0 0 170 74"><path d="M10 37 C40 10 60 64 90 37 S140 12 160 37" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M10 37 C40 10 60 64 90 37 S140 12 160 37" fill="none" stroke="#8a97a6" stroke-width="5" stroke-linecap="round"/></svg>';
  const HEX = ['#2f7de1', '#e5352b', '#16181d'];
  let html = ''; const REC = records(), TH = (location.pathname.includes('/grijs/') ? '../' : '') + 'assets/pistes/';   // echte beelden uit elke piste (16 dec; /home/user/work/thumbs.mjs)
  const mag = (i) => (HUB === 'race' ? isRace(i) : HUB === 'feest' ? isFeest(i) : HUB === 'vrij' ? TRACKS[i].free || (isRace(i) && BK.gereden(i)) : true);   // tegel Race of Feest: alleen hun pistes
  let berg = null; const st = totalStars(), bekers = BK.best();
  if (HUB === 'vrij') {   // bovenaan je sporen: tikken kiest er een
    const n = KR.totaal(), nu = KR.gekozenSpoor();
    html += `<div class="spoorRij"><b>${KR.KRIS}${n}</b>${KR.SPOREN.map((s) => `<button class="spoor${nu && nu.id === s.id ? ' sel' : ''}" data-spoor="${s.id}"${n >= s.n ? '' : ' disabled'}><i style="background:linear-gradient(90deg,${s.kl.map((c) => '#' + c.toString(16).padStart(6, '0')).join(',')})"></i><small>${n >= s.n ? s.naam : KR.KRIS + s.n}</small></button>`).join('')}</div>`;
  }
  for (const id of [...TRACK_IDS.filter((i) => TRACKS[i].free), ...TRACK_IDS.filter((i) => TRACKS[i].arena || TRACKS[i].massa), ...RACE_IDS].filter(mag)) {
    if (TRACKS[id].arena || TRACKS[id].massa) { html += `<button class="pk vrij ${id}${id === gekozen ? ' sel' : ''}" data-id="${id}"><span class="th" style="background-image:url(${TH}${id}.webp)"></span><span class="nw">${t('NIEUW')}</span><div class="pt"><b>${TRACKS[id].name}</b><small>${TRACKS[id].hook}</small></div></button>`; continue; }   // sneeuwbalfeest: geen lijntje, geen sterren
    if (TRACKS[id].free) { html += `<button class="pk vrij${id === gekozen ? ' sel' : ''}" data-id="${id}"><span class="th" style="background-image:url(${TH}${id}.webp)"></span><span class="nw">${t('NIEUW')}</span><div class="pt"><b>${HUB === 'vrij' ? t('Trickrun') : TRACKS[id].name}</b>${id === PISTE && vrij ? `<small class="dl">${vrij.list().map((g) => `<i>${g.icon}${g.kort}</i>`).join('')}</small>` : `<small>${TRACKS[id].hook}</small>`}</div></button>`; continue; }
    const c = HUB === 'race' ? BK.bergVan(id) : null;
    if (c && c !== berg) {   // nieuwe berg: zijn naam, je medaille, je sterren en de knop voor het kampioenschap
      berg = c; const los = BK.isOpen(c.id, st), k = BK.CUPS.indexOf(c);
      html += `<div class="bergKop${los ? '' : ' dicht'}" style="--k:${c.kleur}">${los ? (bekers[c.id] != null ? MEDAL(bekers[c.id]) : BERGJE) : `<span class="cupLock">${LOCK}</span>`}<div><b>${c.naam}</b><small>${los ? STAR(true) + BK.sterrenOp(c) + '/' + c.pistes.length * 3 + ' · ' + c.sub : t('Podium of {0} sterren op de {1}', BK.nodig(BK.CUPS[k - 1]), BK.CUPS[k - 1].naam)}</small></div>${los ? `<button data-berg="${c.id}">${t('KAMPIOENSCHAP')}</button>` : ''}</div>`;
    }
    if (c && !BK.pisteOpen(id)) {
      const vorige = c.pistes[c.pistes.indexOf(id) - 1];
      html += `<button class="pk lock" disabled><span class="th" style="background-image:url(${TH}${id}.webp)"></span><span class="lk">${LOCK}</span><div class="pt"><b>${TRACKS[id].name}</b><small>${BK.isOpen(c.id, st) && vorige ? t('Rij eerst {0} uit', TRACKS[vorige].name) : t('Op de {0}', c.naam)}</small></div></button>`; continue;
    }
    // het lijntje en de kleuren van een piste één keer uitrekenen: de kaarten worden opnieuw getekend telkens je sterren veranderen
    if (!kaartVan[id]) { const Wd = id === PISTE ? W : buildWorld(id); kaartVan[id] = { mm: miniMap(Wd), cols: [...new Set(Wd.main.col)].sort() }; }
    const { mm, cols } = kaartVan[id];
    html += `<button class="pk${id === gekozen ? ' sel' : ''}" data-id="${id}"><span class="th" style="background-image:url(${TH}${id}.webp)">${mm}${REC[id] && HUB !== 'vrij' ? `<span class="rec">${fmtTime(REC[id])}</span>` : ''}</span><div class="lv">${cols.map((c) => `<i style="background:${HEX[c]}"></i>`).join('')}</div>${HUB === 'vrij' ? `<span class="sts kr">${KR.KRIS}${KR.aantal(id)}/${KR.PER}</span>` : GOALS[id] ? `<span class="sts">${starsOf(id).map(STAR).join('')}</span>` : ''}<div class="pt"><b>${TRACKS[id].name}</b>${HUB !== 'vrij' && id === gekozen && GOALS[id] ? `<small class="dl">${starsOf(id).map((on, k) => `<i class="${on ? 'on' : ''}">${STAR(on)}${goalText(id, k, true)}</i>`).join('')}</small>` : `<small>${TRACKS[id].hook}</small>`}</div></button>`;
  }
  if (HUB === 'vrij' && BK.PISTES.some((p) => !BK.gereden(p))) html += `<p class="vrijHint">${t('Rij een piste uit in RACE en je kan ze hier freeriden.')}</p>`;
  if (HUB !== 'feest') for (const [name, hook, cols] of SOON) html += `<button class="pk lock" disabled><span class="th">${squiggle}</span><div class="lv">${cols.map((c) => `<i style="background:${c}"></i>`).join('')}</div><span class="lk">${LOCK}</span><div class="pt"><b>${name}</b><small>${t('Binnenkort: {0}', hook)}</small></div></button>`;
  host.innerHTML = html;
  host.querySelectorAll('.pk[data-id]').forEach((b) => b.addEventListener('click', () => kies(b.dataset.id)));
  host.querySelectorAll('[data-berg]').forEach((b) => b.addEventListener('click', () => bekerStart(b.dataset.berg)));
  host.querySelectorAll('[data-spoor]').forEach((b) => b.addEventListener('click', () => { KR.kiesSpoor(b.dataset.spoor); spoorAan(); pisteRefresh(); }));
  const sel = host.querySelector('.pk.sel'); if (sel) requestAnimationFrame(() => { host.scrollLeft = sel.offsetLeft - (host.clientWidth - sel.offsetWidth) / 2; const sm = host.parentElement; if (sm && !DUEL && sm.scrollHeight > sm.clientHeight + 4 && stage.classList.contains('staand')) { const onder = sel.offsetTop + sel.offsetHeight; sm.scrollTop = onder < sm.clientHeight ? 0 : Math.max(0, sel.offsetTop - sm.clientHeight / 2 + sel.offsetHeight / 2); } });   // rechtop: de gekozen kaart in beeld scrollen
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
    if (ONLINE) { const h = starter(); if (h && h.id !== net.id) { $('roomTxt').textContent = t('{0} start de race en kiest de piste.', h.name); return; } goPiste(v, !!hostSince); }
    else if (v !== gekozen && !CUP) { gekozen = v; store('sleerace.piste', v); store(isFeest(v) ? 'sleerace.feest' : HUB === 'vrij' ? 'sleerace.vrijpiste' : 'sleerace.race', v); if (pisteRefresh) pisteRefresh(); }   // alleen kiezen; START laadt ze
    else if (CUP) goPiste(v);
  };
  // de piste kies je met de kaarten op het startscherm (de rij knoppen in de instellingen paste met elf pistes niet meer)
  pisteCards(kies); pisteRefresh = () => pisteCards(kies); sterUi(); hubSet(HUB);
  seg(host, t('Stuurhulp'), [[t('Uit'), false], [t('Aan'), true]], () => S.assist, (v) => { S.assist = v; });
  seg(host, t('Tegenstanders'), [[t('Traag'), 0], [t('Normaal'), 1], [t('Snel'), 2]], () => S.ai, (v) => { S.ai = v; });
  seg(host, t('Spookrijder'), [[t('Uit'), false], [t('Aan'), true]], () => S.spook, (v) => { S.spook = v; });   // je beste rit rijdt mee in een solorace
  seg(host, t('Rem laadt op'), [[t('Normaal'), false], [t('2x sneller'), true]], () => S.fastRegen, (v) => { S.fastRegen = v; });
  seg(host, t('Muziek'), [[t('Uit'), false], [t('Aan'), true]], () => snd.music.isOn(), (v) => snd.music.setOn(v));
  if (hap.kan) seg(host, t('Trillen'), [[t('Uit'), false], [t('Aan'), true]], () => S.tril, (v) => { S.tril = v; hap.ask('goed'); });   // alleen waar het toestel kan trillen; los van het geluid
  seg(host, t('Taal'), [['Nederlands', 'nl'], ['English', 'en']], () => LANG, (v) => setLang(v));
  kontoPaint = ks.row(host, (m) => kontoOpen(m, true));   // accounts (konto.js): inloggen, account maken, uitloggen; de beheerder zet hier ook een nieuw wachtwoord

  const list = $('tuneList'), rows = [];
  for (const [k, label, min, max, step] of FIELDS) {
    const row = document.createElement('label'); row.className = 'trow';
    const name = document.createElement('span'); name.textContent = label;
    const val = document.createElement('b');
    const inp = document.createElement('input'); inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step;
    const paint = () => { inp.value = T[k]; val.textContent = String(+T[k].toFixed(2)); row.classList.toggle('chg', T[k] !== DEFAULTS[k]); };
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
    if (countT <= 0) { state = 'race'; goRace(R); hud.banner('GO!', 0.8, 'go'); snd.ev('go'); if (!auto) hap.ask('bonk'); }
    else if (now !== before || before === 3 && countT > 2.95) { hud.banner(String(now), 0.9, 'count'); snd.ev('count'); if (!auto && now !== hapN) { hapN = now; hap.ask('tik'); } }   // één tik per cijfer (de 3 komt de eerste beelden een paar keer langs)
  }
  if (state === 'end' && endT > 0) { endT -= dt; if (endT <= 0 && !val.start()) finish(); }
  if (W.arena && state === 'race') {   // sneeuwbalfeest: twee minuten, de laatste tien groot afgeteld
    feestLeft -= dt; const sec = Math.ceil(feestLeft);
    if (feestLeft <= 0) {
      feestLeft = 0; state = 'end'; endT = 1.8; endAt = performance.now();
      for (const r of R.racers) if (!r.remote) { r.mode = 'done'; r.item = null; }
      R.balls.length = 0; place = player.rank; hud.banner(t('TIJD!'), 1.8, 'go'); snd.ev('finish');
    } else if (W.spel === 'kroon' && !dubbelGezegd && feestLeft <= KROON.DUBBEL) { dubbelGezegd = true; hud.banner(t('DUBBELE PUNTEN!'), 1.6, 'go', t('de kroon telt nu 2 per seconde')); snd.ev('starline'); }
    else if (W.spel === 'ballon' && !dubbelGezegd && feestLeft <= BALLON.DUBBEL) { dubbelGezegd = true; hud.banner(t('DUBBELE PUNTEN!'), 1.6, 'go', t('elke knal telt nu 2')); snd.ev('starline'); }
    else if (sec <= FEEST.LAST && sec !== feestTel) { feestTel = sec; hud.banner(String(sec), 0.9, 'count'); snd.ev('count'); }
  }
  // (16 dec) Elk beeld rekent precies zijn eigen tijd door, in gelijke stukjes van hoogstens 1/120 s. Vroeger bleef de rest staan voor het
  // volgende beeld: dan kreeg je beurtelings 1, 2 of 3 stappen per beeld en schokte het landschap (haperen), ook op een snel toestel.
  const nStep = dt > 1e-6 ? Math.max(1, Math.ceil(dt / STEP - 0.02)) : 0, hStep = nStep ? dt / nStep : 0;
  for (let iStep = 0; iStep < nStep; iStep++) {
    raceT += hStep;
    if (R.kroon) R.kroonAuth = !ONLINE || (bots.length ? bots.some((b) => !b.remote) : raceHost === net.id);   // kroon: wie de computer-sleeën rijdt (anders de starter), beslist wie een losse kroon pakt
    stepRace(R, auto ? null : feet, hStep, T, S, raceT); val.opname(hStep);
    if (spook) {
      if (auto && state === 'race' && !autoZelf) autoRace = true;   // reed de stuurautomaat een stuk mee, dan is het geen eigen rit
      if (state === 'menu') { if (spook.racer.on) spook.stop(); }
      else { spook.step(player); if (state === 'race') { const sd = spook.split(player); if (sd != null) hud.split(t('SPOOK {0}', spookTxt(sd)), sd <= 0); } }
    }
    if (state === 'race' && !W.arena && !W.free) {   // iemand ingehaald (één plaats beter dan net): alleen voor de ho-ho-ho van het kerstmanpak
      if (player.rank < (player.rankWas || 99) && raceT > 4) snd.ev('inhaal'); player.rankWas = player.rank; prijs.plaats(player.rank, R.racers.length, raceT);
    } else player.rankWas = 99;
    for (const ev of netEv.length ? [...player.ev, ...netEv.splice(0)] : player.ev) {
      snd.ev(ev); coach.ev(ev, player); prijs.ev(ev); if (!auto) { goals.ev(ev); hap.ev(ev, raceT); } if (vrij) vrij.ev(ev);
      if (RUSTIG && STIL.has(ev)) { if (ev === 'shortcut') usedShort = true; else if (ev === 'boost') nSlides++; else if (ev === 'trickland') nTricks++; }
      else if (ev === 'vuur') { hud.banner(t('VUURBOOST!'), 1.3, 'crash', t('ram iedereen opzij')); view.kick && view.kick(); }
      else if (ev === 'veer') hud.banner(t('SPRINGVEER!'), 0.9, 'go', t('stuur in de lucht'));
      else if (ev === 'rail') hud.banner(t('RAIL!'), 0.9, 'go');
      else if (ev === 'pad2') hud.klein(t('KETTING x2'), 1, 'go');
      else if (ev === 'pad3') hud.banner(t('KETTING x3!'), 0.9, 'go');
      else if (ev === 'ram') hud.klein(t('GERAMD!'), 1, 'go');
      else if (ev === 'uitbreken') { hud.banner(t('TE LANG!'), 1.1, 'crash'); view.kick && view.kick(); }
      else if (ev === 'crash') { if (player.crashCause === 'landing') hud.banner(t('NIET GELOST!'), 1.4, 'crash', t('los je duimen vóór de landing')); else if (player.lostNew || player.lost) hud.banner(t('PAK JE SLEE!'), 1.3, 'crash', t('stuur erachteraan')); else hud.banner(t('CRASH!'), 1.2, 'crash'); }
      else if (ev === 'achterop') hud.banner(t('ACHTEROP!'), 1.0, 'go');
      else if (ev === 'gepakt') hud.banner(t('HEBBES!'), 0.9, 'go');
      else if (ev === 'spin180') { const h = Math.round(Math.abs(player.spin) * 2); hud.banner(String(h * 180), 0.7, 'go'); snd.ev('gate'); }   // free ride: elke halve draai
      else if (ev === 'grab') hud.banner(t('GRAB!'), 0.7, 'go');
      else if (ev === 'tricknet') { const k = player.trickLast; nTricks++; hud.banner(t('NETTE LANDING!'), 1.2, 'go', trickName(k) + ' +' + big(k.pts) + (k.mult > 1 ? ' · x' + k.mult : '')); snd.ev(k.mult >= 3 ? 'starline' : 'raak'); }
      else if (ev === 'comboOut') hud.banner(t('COMBO WEG'), 0.8, 'crash', t('spring sneller weer'));
      else if (ev === 'fall') hud.banner(t('DE AFGROND IN!'), 1.6, 'crash');
      else if (ev === 'pushed') hud.banner(t('GEDUWD!'), 0.8, 'crash');
      else if (ev === 'push') hud.banner(t('DUW!'), 0.6, 'go');
      else if (ev === 'shortcut') { usedShort = true; hud.banner(t('SHORTCUT!'), 1.1, 'go'); }
      else if (ev === 'back') { usedShort = false; hud.banner(t('OPNIEUW KIEZEN!'), 1.6, 'crash'); view.resetCamera(); }
      else if (ev === 'jump' && !W.free) hud.banner(t('SPRONG!'), 0.7, 'go');   // free ride: in de lucht toont de banner je trick
      else if (ev === 'crest' && !W.free) hud.banner(t('LOS!'), 0.6, 'go');
      else if (ev === 'boost') { nSlides++; hud.banner(t('BOOST!'), 0.7, 'go'); }
      else if (ev === 'brakeEmpty') hud.banner(t('REM LEEG!'), 1.1, 'crash');
      else if (ev === 'rocket') hud.banner(t('RAKETSTART!'), 0.9, 'go');
      else if (ev === 'early') hud.banner(t('TE VROEG!'), 0.9, 'crash');
      else if (ev === 'pad' || (ev === 'trickland' && !W.free)) { if (ev === 'trickland') nTricks++; hud.banner(t('BOOST!'), 0.7, 'go'); }
      else if (ev === 'gate') hud.banner(t('POORTJE!'), 0.5, 'go');
      else if (ev === 'snow') hud.banner(t('DIEPE SNEEUW!'), 1.0, 'crash');
      else if (ev === 'draft') hud.banner(t('SLIPSTREAM!'), 0.8, 'go');
      else if (ev === 'trick') hud.banner(t('TRICK!'), 0.7, 'go');
      else if (ev === 'starline') hud.banner(t('VOLLE BOOST!'), 0.9, 'go');
      else if (ev === 'bigstar' && VRIJP) krisPak();
      else if (ev === 'bigstar') hud.banner(t('GROTE STER!'), 0.9, 'go');
      else if (ev === 'cannon') hud.banner(t('KANON!'), 1.0, 'go');
      else if (ev === 'avalanche') hud.banner(t('LAWINE!'), 1.4, 'crash');
      else if (ev === 'avEnd') hud.banner(t('ONTSNAPT!'), 1.0, 'go');
      else if (ev === 'buried') hud.banner(t('BEDOLVEN!'), 1.4, 'crash');
      else if (ev === 'rock') hud.banner(t('SNEEUWBROK!'), 0.9, 'crash');
      else if (ev === 'ravine') hud.banner(t('IN HET RAVIJN!'), 1.6, 'crash');
      else if (ev === 'cave') hud.banner(t('DE GROT IN!'), 1.1, 'go');
      else if (ev === 'caveOut') hud.banner(t('BUITEN!'), 1.0, 'go');
      else if (ev === 'item') hud.banner(ITEM_GOT[player.item], 0.8, 'go');
      else if (ev === 'block') hud.banner(t('GEBLOKT!'), 1.0, 'go');
      else if (ev === 'geblokt') hud.banner(t('AFGEKETST!'), 0.9, 'crash');
      else if (ev === 'pushOff') hud.banner(t('VAN DE BERG GEDUWD!'), 1.1, 'go');
      else if (ev === 'kick') hud.banner(t('ERUIT GEDUWD!'), 1.0, 'crash');   // koning van de heuvel
      else if (ev === 'pop') { hud.banner(t('SNEEUWPOP! +1'), 0.8, 'go'); snd.ev('raak'); }
      else if (ev === 'knal') { hud.banner(t('KNAL!'), 1.0, 'crash', player.bal > 0 ? t(player.bal === 1 ? 'nog {0} ballon' : 'nog {0} ballonnen', player.bal) : ''); snd.ev('knal'); }   // ballonnengevecht
      else if (ev === 'knalRaak') { hud.banner(t('KNAL! +{0}', ballonX(R)), 0.9, 'go'); snd.ev('knal'); }
      else if (ev === 'steel') { hud.banner(t('GESTOLEN! +{0}', ballonX(R)), 1.0, 'go', t('een ballon erbij')); snd.ev('item'); }
      else if (ev === 'gestolen') { hud.banner(t('BALLON GESTOLEN!'), 1.0, 'crash'); snd.ev('knal'); }
      else if (ev === 'ballonOut') hud.banner(t('ALLE BALLONNEN KWIJT!'), 1.6, 'crash', t('zo terug bovenaan'));
      else if (ev === 'ballonTerug') { view.resetCamera(); hud.banner(t('DRIE NIEUWE BALLONNEN!'), 1.2, 'go'); }   // sneeuwpoppenjacht
      else if (ev === 'kroonPak') { hud.banner(t('DE KROON!'), 1.2, 'go', t('+{0} per seconde, hou hem vast', kroonX(R))); snd.ev('starline'); }   // wie heeft de kroon?
      else if (ev === 'kroonKwijt') { hud.banner(t('KROON KWIJT!'), 1.1, 'crash', t('hij rolt naar beneden')); snd.ev('knal'); }
      else if (ev === 'kroonAnder' && R.kroon && R.kroon.r) hud.banner(t('{0} HEEFT DE KROON', hud.feest.name(R.kroon.r).toUpperCase()), 0.9, 'crash');
      else if (ev === 'reeks') { hud.banner(t('REEKS! x2'), 1.1, 'go', t('elke sneeuwpop telt nu 2')); snd.ev('starline'); }   // sneeuwpoppen-bowling
      else if (ev === 'pop2') { hud.banner(t('SNEEUWPOP! +2'), 0.7, 'go'); snd.ev('raak'); }
      else if (ev === 'reus') { hud.banner(t('REUZENSNEEUWPOP! +{0}', BOWL.REUS_PTS), 1.5, 'go'); snd.ev('knal'); }
      else if (ev === 'reusBots') { hud.banner(t('BOTS!'), 0.9, 'crash', t('de reus gaat alleen met boost om')); snd.ev('hit'); }
      else if (ev === 'popGold') { hud.banner(t('GOUDEN SNEEUWPOP! +3'), 1.2, 'go'); snd.ev('starline'); }
      else if (ev === 'shieldOff') hud.banner(t('SCHILD OP'), 0.8, 'crash');
      else if (ev === 'hit') hud.banner(t('GERAAKT!'), 1.0, 'crash');
      else if (ev === 'slip') hud.banner(t('UITGEGLEDEN!'), 1.0, 'crash');
      else if (ev === 'raak') hud.banner(W.arena && !W.spel ? t('RAAK! +1') : t('RAAK!'), 0.9, 'go');
      else if (ev === 'finish') {
        state = 'end'; endT = RUSTIG ? 2.1 : 1.6; endAt = performance.now(); place = player.rank;
        spookEnd = spook ? spook.finish(player, !auto && !autoRace) : null;
        if (spookEnd && spookEnd.toonde) hud.split(t('SPOOK {0}', spookTxt(spookEnd.d)), spookEnd.d <= 0, 5);
        if (spookEnd && spookEnd.versla) { hud.banner(spookEnd.duel && DUEL ? t('{0} VERSLAGEN!', DUEL.naam.toUpperCase()) : t('SPOOK VERSLAGEN!'), 1.6, 'go'); snd.ev('starline'); }
        else groot(place === 1 && RUSTIG && !VRIJP ? t('GEWONNEN!') : t('FINISH!'), 1.9, 'go', R.rivaal ? (R.order.indexOf(R.rivaal) > R.order.indexOf(player) ? t('{0} verslagen', R.rivaal.name) : t('{0} was sneller', R.rivaal.name)) : '');
        if (RUSTIG) view.confetti(place <= 3 ? 150 : 70);
      }
    }
    if (vrij && state === 'race') { W.paths[player.path].at(player.s, F); const got = vrij.step(player, R, F, hStep); if (got) vrijHit(got); }
  }
  // online: gegooide ballen en treffers doorgeven aan de andere toestellen
  const r2 = (x) => Math.round(x * 100) / 100;
  for (const [e, b, blocked] of R.out) {
    if (!net) break;
    if (e === 'b') net.send('b', [b.n, b.owner === player.id ? 0 : b.owner, b.path, r2(b.s), r2(b.d), r2(b.v), b.kind || 0, b.tg == null ? null : b.tg === player.id ? net.id : b.tg]);   // kind: 0 bal, 1 ijsplek, 2 lawine (met wie ze zoekt)
    else if (e === 'x') net.send('x', [r2(b.prog)]);
    else if (e === 'j') net.send('j', [b, blocked]);
    else if (e === 'k') kroonSend();   // wie heeft de kroon: een wissel
    else if (e === 'ram') { const bi = bots.indexOf(b), ri = blocked === player ? -1 : bots.indexOf(blocked); if (bi >= 0) net.send('ram', [raceHost, bi, ri]); else for (const [id, r] of remotes) if (r === b) net.send('ram', [id, -1, ri]); }   // ballonnengevecht: wie geramd werd, rijdt op een ander toestel (dat beslist over zijn ballon)   // sneeuwpoppenjacht: sneeuwpop b (generatie blocked) is genomen
    else net.send('h', [b.cr || net.id, b.n, blocked, b.cr ? (b.owner === b.cr ? 1 : 0) : (b.owner === player.id ? 1 : 0)]);
  }
  R.out.length = 0;
  // Sneeuwstorm en een lawine die naar je toe rolt kunnen ook van een ander toestel komen, buiten de simulatiestap om: daarom op de toestand letten, niet op een event.
  const stormOn = player.storm > 0, inc = R.balls.some((b) => b.kind === 2 && b.tg === player.id);
  if (state === 'race' && stormOn && !stormWas) { hud.banner(t('SNEEUWSTORM!'), 1.2, 'crash'); snd.ev('storm'); }
  if (state === 'race' && inc && !incWas) { hud.banner(t('LAWINE KOMT!'), 1.6, 'crash'); snd.ev('incoming'); }
  stormWas = stormOn; incWas = inc;
}

// het startscherm open of dicht: als klasse op #stage, voor de opmaak (HUD weg, spelbeeld wazig)
{ const ss = $('startScr'), st = $('stage'), sync = () => st.classList.toggle('inMenu', !ss.classList.contains('hide')); new MutationObserver(sync).observe(ss, { attributes: true, attributeFilter: ['class'] }); sync(); }
let splashN = 0;
// Schermtempo (16 dec): Safari geeft de tijd van een beeld afgerond op hele milliseconden (16, 17, 17, 16 ...). Het scherm zelf toont de beelden
// wel netjes om de 1/60 s (of 1/120, 1/30). We schatten dat tempo uit de mediaan van de laatste beelden en rekenen met precies dat tempo
// (of 2x, 3x als er een beeld overgeslagen is): zo schuift het landschap elk beeld even ver op.
const PACE = { buf: new Float64Array(31), n: 0, i: 0, hz: 0, sorted: new Float64Array(31) };
function pace(raw) {
  if (raw > 0.003 && raw < 0.05) { PACE.buf[PACE.i] = raw; PACE.i = (PACE.i + 1) % 31; if (PACE.n < 31) PACE.n++; }
  if (PACE.n >= 15 && PACE.i % 8 === 0) {
    const a = PACE.sorted; a.set(PACE.buf); const live = a.subarray(0, PACE.n); live.sort(); let med = live[PACE.n >> 1];
    for (const c of [1 / 120, 1 / 90, 1 / 60, 1 / 30]) if (Math.abs(med - c) < c * 0.06) med = c;
    PACE.hz = med;
  }
  if (!PACE.hz || raw <= 0) return raw;
  const k = Math.round(raw / PACE.hz);
  return k >= 1 && k <= 3 && Math.abs(raw - k * PACE.hz) < PACE.hz * 0.4 ? k * PACE.hz : raw;
}
// Spannende finish (22 dec): zit er iemand vlak bij je op de laatste meters, dan loopt de tijd even trager. Alleen als je solo rijdt.
let traag = 1;
function finishTempo(dt) {
  let doel = 1;
  if (RUSTIG && !ONLINE && !auto && (state === 'race' || (state === 'end' && endT > 1.5))) {
    const rest = W.sFinish - player.prog;
    if (rest < 26 && player.mode !== 'crash' && R.racers.some((r) => r !== player && Math.abs(r.prog - player.prog) < 9 && (!r.finished || player.finished))) doel = 0.32;
  }
  traag += (doel - traag) * (1 - Math.exp(-14 * dt)); if (Math.abs(1 - traag) < 0.02 && doel === 1) traag = 1;
  return traag;
}
// Je beste val nog eens (22 dec): tijdens de race houden we de laatste tel bij; valt er iemand (jij), dan bewaren we die val. De mooiste (de afgrond in,
// of de hardste klap) speelt na de finish kort af, met een camera die voor je uit rijdt. Tikken = overslaan. Alleen beeld: de uitslag ligt al vast.
const val = (() => {
  const HZ = 30, VOOR = 1.1, NA = 2.3; let ring = [], acc = 0, bezig = null, best = null, spel = null, bewaard = null;
  const kopie = (r) => ({ ...r, ev: [], lost: r.lost ? { ...r.lost } : null, hitch: r.hitch ? { ...r.hitch } : null, rocks: [] });
  const foto = () => R.racers.filter((r) => r === player || Math.abs(r.prog - player.prog) < 25).map((r) => [r, kopie(r)]);
  const punten = (r) => (r.crashCause === 'afgrond' || r.crashCause === 'ravijn' ? 100 : r.crashCause === 'landing' ? 40 : 0) + r.v;
  const einde = () => { for (const [r, k] of bewaard) { Object.assign(r, k); } bewaard = null; spel = null; view.camOver(null); view.resetCamera(); stage.classList.remove('terugblik'); best = null; state = 'end'; finish(); };
  return {
    nieuw() { ring = []; bezig = best = null; acc = 0; },
    opname(dt) {
      if (state !== 'race' || !RUSTIG || ONLINE || auto) return;
      const viel = player.ev.some((e) => e === 'crash' || e === 'fall' || e === 'ravine' || e === 'buried');
      if (viel && !bezig) bezig = { p: punten(player), f: ring.slice(), rest: NA };
      if ((acc += dt) < 1 / HZ) return; acc -= 1 / HZ;
      const f = foto(); ring.push(f); if (ring.length > VOOR * HZ) ring.shift();
      if (bezig) { bezig.f.push(f); if ((bezig.rest -= 1 / HZ) <= 0) { if (!best || bezig.p > best.p) best = bezig; bezig = null; } }
    },
    start() {   // true = de herhaling loopt, finish() komt erna
      if (!best || best.f.length < 20) return false;
      bewaard = R.racers.map((r) => [r, kopie(r)]); spel = { t: 0, f: best.f }; state = 'val'; stage.classList.add('terugblik'); $('banner').classList.remove('show'); view.resetCamera(); return true;
    },
    stop() { if (spel && spel.t > 0.4) einde(); },
    beeld(dt) {
      spel.t += dt * 0.75; const x = spel.t * HZ, i = Math.floor(x); if (i >= spel.f.length - 1) { einde(); return; }
      const a = spel.f[i], b = spel.f[i + 1], u = x - i;
      for (const [r, k] of a) { const n = b.find((q) => q[0] === r); Object.assign(r, k); if (n && n[1].path === k.path && Math.abs(n[1].s - k.s) < 5) { r.s += (n[1].s - k.s) * u; r.d += (n[1].d - k.d) * u; r.h += (n[1].h - k.h) * u; r.crashT += dt * 0; } }
      view.camOver(view.valCamera(player, i / spel.f.length));
    },
    bezig: () => !!spel, best: () => best,
  };
})();
stage.addEventListener('pointerdown', () => val.stop());
function frame(t) {
  let dt = pace(Math.min(0.05, (t - last) / 1000 || 0)); last = t;
  dt *= finishTempo(dt); if (val.bezig()) val.beeld(dt);
  const stop = paused || tuneOpen || held;
  { const pb = (state === 'race' || state === 'count') && !auto; if (pb !== pbWas) { pbWas = pb; $('pauseBtn').classList.toggle('hide', !pb); } }
  if (!stop && !val.bezig()) tick(dt);
  if (net && (sendAcc += dt) >= 1 / 12) {   // 12x per seconde je eigen slee; de starter stuurt zijn computer-sleeën mee in hetzelfde bericht
    sendAcc = 0;
    sendN++;
    if (state !== 'menu' || hostLive()) { const a = packState(player); a.push(raceHost === net.id ? bots.map((b) => (W.arena ? [...packState(b), b.pts, b.bal] : W.massa && (sendN % 6) && !nearKid(b) ? null : packState(b))) : 0, botEpoch, raceNo); if (W.arena) a.push(player.pts, player.bal); net.send('s', a); }   // de treffers achteraan: KEYS blijft gelijk, zodat een toestel met een oudere versie niets verkeerd leest
    if (R.kroon && R.kroonAuth && !R.kroon.r && state === 'race' && sendN % 3 === 0) kroonSend();   // de losse kroon: 4x per seconde waar hij rolt
    if (raceHost && raceHost !== net.id && bots.length && performance.now() - hostSeen > 1500) hostGone();   // niets meer gehoord van wie de computer-sleeën rijdt
  }
  if (net) onlineFrame();
  W.paths[player.path].at(player.s, F);
  hud.feest.left = state === 'race' || state === 'count' ? feestLeft || FEEST_DUR : feestLeft;
  hud.update(R, state === 'race' && !auto ? feet : { l: player.footL, r: player.footR }, F, stop ? 0 : dt);
  coach.frame(stop ? 0 : dt, { state, auto: auto || !!W.arena, p: player, feet, F, W });   // sneeuwbalfeest: geen tips over remmen en bochten
  goals.frame(player);
  if (vpTot && performance.now() > vpTot) { vpTot = 0; $('doel').classList.add('hide'); }   // het vinkje van een free ride-doel: twee tellen
  if (vkOn && (state !== 'count' && (state !== 'race' || player.time > 4))) vrijKaart(false);   // het kaartje met de doelen: weg na de eerste tellen
  view.render(R, stop ? 0 : dt);
  if (splashN === 0 && view.quality().modellen !== 'laden') view.warm();   // onder het laadscherm: alle shaders vooraf
  if (splashN >= 0 && (view.quality().modellen !== 'laden' || t > 15000) && ++splashN > 3) { splashN = -1; if (METEEN && !ONLINE && state === 'menu') { METEEN = false; start(); } const sp = $('splash'); if (sp) { sp.classList.add('done'); setTimeout(() => sp.classList.add('gone'), 150); setTimeout(() => sp.remove(), 1200); } }   // laadscherm weg zodra de wereld er echt staat
  snd.frame(player, state === 'race' && !stop);
  hap.frame();
  snd.music.update(state === 'val' ? 'end' : state, player.rank, W.arena ? 1 - feestLeft / FEEST_DUR : player.prog / W.sFinish);   // muziek: menu, aftellen, race (luider op het eind), finish (src/music.js)
  cupUi();
requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// haakjes voor de headless test
window.__game = { PISTE, W, T, S, R, player, start, tick, view, STAGE, remotes, bots, ONLINE, useItem, get net() { return net; }, get state() { return state; }, setAuto(o, zelf) { auto = !!o; if (zelf != null) autoZelf = !!zelf; }, spook, feet, fire, snd, hap, get cup() { return CUP; }, finish, coach, goals, vrij, get prev() { return prev; }, get shop() { return shop; }, get mkTry() { return mkTry; }, get online() { return { raceHost, raceNo, botEpoch, finAt, resOn, resFinal, me: net && net.id }; }, hostGone };
