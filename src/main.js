import { buildWorld, TRACKS, TRACK_IDS } from './track.js';
import { zweeft } from './zweefbaan.js';
import { createRace, createRacer, makeBot, resetRacer, gridRace, goRace, stepRace, rank, useItem, packState, applyRemote, addBall, dropBall, stormAhead, scorePoint, popTaken, koningStart, ballonGot, ballonScore, ballonLose, kroonPak, kroonDrop, KEYS } from './sim.js';
import { spullen, vlokVan } from './spullen.js'; import { vlokSvg } from './vlokken.js';
import { createSound } from './sound.js';
import { joinRoom } from './net.js';
import { nameOk, cleanName, naamFout, naamVorm } from './account.js'; import { netjes } from './naamfilter.js'; import { zicht, vrienden, startMelden } from './melden.js'; import { createPrivacy } from './privacy.js';
import { konto, kontoScherm } from './konto.js';
import { roomOf, aliasOf } from './kamers.js';
const GEZIN = roomOf('VANLAER');
import { gearCode, gearFromCode, gearKey, NO_GEAR } from './gear.js';
import { PARTS, LABEL, PALETTE, DEFAULT as LOOK0, randomLook, cleanLook, lookKey, STAR_COLORS, STAR_STEPS, starNeed, GOUD, GOUDEN } from './look.js';
import { createPreview } from './preview.js';
import * as BK from './beker.js';
import { CATS, CAT_LABEL, ITEMS, item, emptyShop, cleanShop, samenShop, owns, buy, wear, muntDoel, win as winSlee, teWinnen as wintJe, gear, gearTune, racePoints, RECORD } from './shop.js';
import { T, DEFAULTS, FIELDS, S, STAGE, loadStored, saveStored } from './tune.js';
import { createView, bouwView } from './view.js';
import { motor } from './view3d.js';
import { createInput } from './input.js';
import { createHud, fmtTime, zetKop } from './hud.js'; import { bedolven } from './lawine.js';
import { createCoach } from './coach.js';
import { createMenu } from './menu.js';
import { createSpook, trackKey, bewaard, ritOk } from './spook.js';
import * as DU from './duels.js';
import { createPrijzen } from './prijzen.js';
import { hapticOut, createHaptics } from './haptics.js';
import { createKlus, starsOf, totalStars, raceSter, sterTekst, STAR } from './doelen.js';
import * as PAD from './pad.js';
import { vanOud } from './padoud.js'; import { volg as padVolg } from './padkeuze.js'; import { padOpenen } from './voegsamen.js';
import { createPadHud } from './padhud.js';
import { createKast } from './kast.js';
import { createVrij, goudSpoor } from './vrij.js';
import * as KR from './kristal.js';
import { JAGERS } from './dieren.js';
import * as DAG from './dag.js';
import * as ST from './stickers.js';
import { dagId, dagVan, isDag } from './virtueel.js';
import { leesId } from './pistemaker.js';
import { legSlierten, kanSliert } from './sliert.js';
import { isGoud, gewoon, goudId, verseMunten, raapMunten, VOL, BERGPRIJS } from './goud.js';
import { createVandaag } from './vandaag.js';
import { createRad, miniRad } from './rad.js';
import { createKaart } from './kaart.js';
import { geheimVind } from './geheim.js';
import { BAZEN, MUNT } from './baas.js';
import { createBaasHud, lachZin } from './baashud.js';
import { EXPEDITIES, isExp, expId, expVan, nrVan, expNu, expOpen, expVerder, expKlaar, expMis, expHulp, stand, week, alles as expAlles } from './expeditie.js';
import { expLeg, expStart, expStap, expGelukt } from './expspel.js';
import { createExpHud, wegHtml, eindHtml } from './exphud.js';
import { legSamen, kanSamen, VANAF_RACE, SLEE as KISTSLEE } from './samen.js';
import { createSamenHud } from './samenhud.js';
import { createKist } from './kistscherm.js';
import * as FDAG from './feestdag.js';
import { createWereld } from './wereld.js';
import { createWereldHud } from './wereldhud.js';
import * as LADDER from './ladder.js';
import { bijnaam } from './bijnaam.js';
import { createCompetitie, punten as compPunten, DIVISIES } from './competitie.js';
import { createCompetitieHud } from './competitiehud.js';
import { createPodium } from './podiumscherm.js';
import * as DAGSTAND from './dagstand.js';
import { MEDALS, medalOf, trickName } from './trick.js';
import { LAATST, LAATST_PISTES, isLaatst, laatstId, laatstKlaar, laatstLees, grijp, nogIn } from './laatst.js';
import { createLaatstHud, overTxt } from './laatsthud.js';
import { FEEST, feestPunten, feestWoord, wrapS, BALLON, ballonStart, ballonX, feestVeld, KROON, kroonStart, kroonX, BOWL } from './feest.js';
const MASSA_N = 30;   // massastart: zoveel sleeën (ontwerpcheck: met 30 beginnen, pas naar 50 als het op de iPhone vlot blijft)

import { createTel } from './tel.js';
import { maakOnthoud } from './onthoud.js';
import { t, ord, ordSuf, dec, big, LANG, setLang } from './i18n.js';
import { createVandaagKnop, RUST } from './rust.js';
import { IK, ik, ikDefs, ikZet } from './iconen.js';
const $ = (id) => document.getElementById(id);
const stage = $('stage');
if (STAGE >= 5) loadStored();
// Online: een link met ?k=CODE is een kamer. Dan rijden alleen mensen; zonder code speel je alleen tegen de computer.
// Openen = altijd het startscherm. Een link met ?k=CODE bij een koude start (icoon, gedeelde link) wordt onthouden als kamer
// en uit de adresbalk gehaald; "Online spelen" brengt je er dan met één tik heen.
const Q = new URLSearchParams(location.search);
const onthoud = maakOnthoud({ gereden: () => BK.aantalGereden() });   // sneller openen, en spelen zonder internet (sw.js)
// anoniem tellen waar het hapert, vastloopt of waar spelers afhaken (tel.js). Niet op een gewone http-server en niet in de testen, behalve met ?telapi=
const tel = createTel({ api: Q.get('telapi') || 'https://sleddor.andy-636.workers.dev/api/tel', aan: Q.has('telapi') || (!navigator.webdriver && location.protocol !== 'http:' && !navigator.globalPrivacyControl), versie: typeof __BUILD__ !== 'undefined' ? __BUILD__ : '',
  hoe: window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() ? 'app' : navigator.standalone || matchMedia('(display-mode: standalone)').matches ? 'icoon' : 'web', bekend: (() => { try { return ['coach', 'uitleg', 'records2', 'naam'].some((k) => localStorage.getItem('sleerace.' + k)); } catch (e) { return false; } })() });
for (const [k, w] of [['duel', 'duel'], ['k', 'kamer'], ['ploeg', 'ploeg'], ['rk', 'rit']]) if (Q.has(k)) tel.n('link.' + w);   // via een gedeelde link binnengekomen
let LINKROOM = '';   // kamer uit een gedeelde link die net geopend werd (koude start): een gast gaat er meteen heen
{ let inApp = false; try { inApp = !!sessionStorage.getItem('sleerace.nav'); sessionStorage.removeItem('sleerace.nav'); } catch (e) { /* geen opslag */ }
  const k0 = roomOf((Q.get('k') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16));
  if (k0 && !inApp && !Q.has('lokaal') && !navigator.webdriver) {
    try { localStorage.setItem('sleerace.kamer', k0); } catch (e) { /* geen opslag */ }
    LINKROOM = k0; Q.delete('k'); history.replaceState(null, '', location.pathname + (Q.toString() ? '?' + Q : ''));
  } }
// een ploeg uit een gedeelde link (?ploeg=CODE&n=naam): je komt erbij zodra we je naam weten (samenhud.js)
let LINKPLOEG = null;
const ploegUit = (q) => { const c = (q.get('ploeg') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16); return c.length > 2 ? { code: roomOf(c), naam: zicht((q.get('n') || '').slice(0, 16)) } : null; };
if ((LINKPLOEG = ploegUit(Q))) { Q.delete('ploeg'); Q.delete('n'); history.replaceState(null, '', location.pathname + (Q.toString() ? '?' + Q : '')); try { localStorage.setItem('sleerace.ploegin', JSON.stringify(LINKPLOEG)); } catch (e) { /* geen opslag */ } }
else try { LINKPLOEG = JSON.parse(localStorage.getItem('sleerace.ploegin') || 'null'); } catch (e) { /* oud */ }   // wie nieuw is, rijdt eerst en geeft dan pas een naam: tot zolang onthouden we de uitnodiging
const KAMER0 = roomOf((Q.get('k') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16));
let ROOM = '', ONLINE = false;   // in een kamer? (kamerIn, kamerUit)
// Piste: ?p=duwgraat, anders de laatst gekozen. Een andere piste kiezen bouwt alleen de wereld opnieuw, achter een beeld van die piste (wissel, hieronder):
// de pagina herlaadt niet meer (22 dec, Andy: "Het zou 1 vloeiende ervaring moeten zijn").
// Online rijdt iedereen de piste van wie de race start: wie een andere heeft, laadt die automatisch.
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch (e) { /* geen opslag */ } return ''; };
// Eén pad met sterren (23 dec, pad.js): wie al speelde, houdt alles wat toen open was, en krijgt de kroon van elke tijd die sneller was dan de baas. Eén keer, bij het openen.
if (!PAD.bestaat()) { const lees = (k) => { try { return JSON.parse(store(k)); } catch (e) { return null; } }, o = vanOud(lees); if (o) { PAD.zet(o); const rec = lees('sleerace.records2') || {}; for (const id in rec) LADDER.klim(id, rec[id]); } }
// Wie het spel voor het eerst opent en alleen speelt, begint op de Blauwe Boostbaan: breed, lange bochten, weinig dat je straft (advies game-developer-thread, 16 dec).
const NIEUW = !store('sleerace.uitleg') && !store('sleerace.coach') && !store('sleerace.piste');
const WAS = store('sleerace.piste'), WASOK = (TRACK_IDS.includes(WAS) && (!BK.PISTES.includes(WAS) || BK.pisteOpen(WAS))) || (TRACKS[WAS] || {}).baas || (isGoud(WAS) && BK.goudOpen(WAS)) || (isExp(WAS) && expOpen(WAS));   // een bewaarde piste die niet meer in het menu staat (koning, jacht, de piste van gisteren), telt niet
// Openen zonder link (25 dec): het spel opent op je pad. Reed je de laatste piste al uit, vocht je al met die baas, of deed je VRIJ of FEEST, dan staat de volgende nieuwe piste klaar (of,
// reed je alles al, een gouden, en daarna die met de minste sterren). Een expeditie gaat verder met het volgende hoofdstuk. Zonder internet blijft het de laatste: daarvan staat alles op het toestel.
const WASEXP = WASOK && isExp(WAS) ? expVerder(WAS) : '', WASQ = TRACKS[WAS] || {}, NET = navigator.onLine !== false;
const KLAAR = !WASOK || (isExp(WAS) ? !WASEXP : BK.PISTES.includes(WAS) || isGoud(WAS) ? BK.gereden(WAS) : WASQ.baas ? (BK.baasWinst(WASQ.baas) || BK.baasVerloren(WASQ.baas)) > 0 : !!(WASQ.free || WASQ.arena || WASQ.massa));
let PISTE = TRACKS[Q.get('p')] ? Q.get('p') : NIEUW && !ONLINE ? 'boost' : (NET && (WASEXP || (KLAAR && (BK.volgendNieuw(WAS) || BK.volgendPad(WAS) || BK.volgendeSter(WAS))))) || (WASOK ? WAS : 'flachau');
store('sleerace.piste', PISTE);
// vr = freeride op een gewone piste (kristal.js): dezelfde baan, maar alleen, met kristallen
// kampioenschap: de lopende beker bepaalt de piste (solo). Staat de verkeerde piste open, dan meteen naar de juiste.
let CUP = ONLINE ? null : BK.current();
if (CUP && CUP.i >= BK.lengte(CUP.cup)) { BK.stop(); CUP = null; }
let VRIJP = !ONLINE && !CUP && Q.get('vr') === '1' && BK.PISTES.includes(PISTE);
if (CUP) PISTE = BK.expected(CUP);
// ---------- de wereld ----------
// maakWereld = de baan; maakSpel = alles wat aan die baan hangt (veld, spook, HUD, doelen). Bij het openen gebeurt dat hieronder één keer, daarna in wissel().
let rad = null, samen = null, kist = null, podium = null, comp = null;   // het scherm van het dagelijkse rad (rad.js), het samen-doel (samenhud.js), het scherm waarop de kist opengaat (kistscherm.js), het podium (podiumscherm.js) en de weekcompetitie (competitie.js)
let TT = T, W = null, view = null, R = null, player = null, spook = null, hud = null, groot = null, klus = null, vrij = null, RUSTIG = true, FEEST_DUR = 0, FIELD = 12;
// de eerste races blijven leeg (dan leert de coach je rijden), tenzij een vriend je in zijn ploeg haalde
const raceN = () => { try { return (JSON.parse(store('sleerace.coach')) || {}).n | 0; } catch (e) { return 0; } };   // zoveel races reed je al
const weekOpen = () => PAD.padOpen('week', totalStars());   // de expeditie en de competitie: een stap op het pad met sterren
const samenMag = () => { let p = 0; try { p = JSON.parse(store('sleerace.kamers')).length; } catch (e) { /* leeg */ } return weekOpen() || (raceN() > 0 && p > 0); };
function maakWereld(id, vr) {
  PISTE = id; VRIJP = vr; W = buildWorld(id); if (!vr && kanSliert(W)) legSlierten(W); if (W.exp) expLeg(W); else if (!vr && kanSamen(W) && samenMag()) legSamen(W);   // op een gewone piste liggen de dingen voor de kist (samen.js)
  TT = W.regel && W.regel.mul ? gearTune(T, W.regel.mul) : T;   // een dagregel verandert de getallen voor iedereen
  $('c').style.scale = W.spiegel ? '-1 1' : ''; $('c').dataset.sp = W.spiegel ? '1' : '';   // spiegelpiste: het beeld omgedraaid, en links en rechts gewisseld (voeten)
  if (vr) { W.itemRows = []; W.avalanches = []; W.stars = KR.leg(W).filter((q) => !KR.heeft(id, q.nr)); }   // freeride: geen items en geen lawine, wel de kristallen die je nog niet hebt
}
maakWereld(PISTE, VRIJP);
view = createView($('c'), W);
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
  $('c').addEventListener('webglcontextlost', () => { weg = true; tel.n('beeldweg.' + tel.toestel); setTimeout(opnieuw, 600); });
  $('c').addEventListener('webglcontextrestored', opnieuw);
  document.addEventListener('visibilitychange', opnieuw); }
const feet = createInput(stage);
const voeten = new Proxy(feet, { get: (o, k) => (W.spiegel && (k === 'l' || k === 'r') ? o[k === 'l' ? 'r' : 'l'] : o[k]) });
// hoeveel computer-sleeën: solo een vol veld, free ride geen, online vult de starter aan (setBots)
const nBots = () => (ONLINE || W.free || VRIJP || (W.exp && !W.baas) ? 0 : W.arena ? feestVeld(W) - 1 : W.massa ? MASSA_N - 1 : W.laatst ? LAATST.N - 1 : 11);
// ---- Versla mij (20 dec, uit Sleddor): je beste rit op deze piste delen als link. Wie hem opent, rijdt dezelfde piste met jouw rit als spookslee
// erbij, met jouw naam erboven. De rit staat op de server (sleddor-worker, /api/duel/) onder een korte code: zo blijft de WhatsApp-link kort.
const prijs = createPrijzen(() => TRACK_IDS.filter((id) => isRace(id)));   // prijzenkast (prijzen.js)
const prijsUi = (namen) => { if (!namen.length) return; $('ePrijs').innerHTML = TROF + `<b>+${namen.length}</b>`; $('ePrijs').classList.remove('hide'); snd.ev('starline'); };
const ASSETS = (location.pathname.includes('/grijs/') ? '../' : '') + 'assets/';
const DUEL_API = Q.get('duelapi') || 'https://sleddor.andy-636.workers.dev/api/duel/';
let DUEL = null;   // { naam, t, p, k } van de rit die nu meerijdt; k = de uitdaging in duels.js ('' = een rit uit de ranking)
const duelPaint = () => { const e = $('eersteDuel'); e.classList.toggle('hide', !DUEL); if (DUEL) e.innerHTML = t('<b>{0}</b> daagt je uit: {1} op {2}', esc(DUEL.naam), fmtTime(DUEL.t), esc(W.name)); };
// Rankings (20 dec): per piste de beste tijd van elk toestel, met de rit erbij (sleddor-worker, /api/sbord/). Een rij aantikken = tegen die rit rijden.
const RANK_API = Q.get('rankapi') || 'https://sleddor.andy-636.workers.dev/api/sbord/';
const DEV = (() => { let d = ''; try { d = localStorage.getItem('sleerace.dev') || ''; } catch (e) { /* geen opslag */ } if (!/^[a-f0-9]{20}$/.test(d)) { d = [...crypto.getRandomValues(new Uint8Array(10))].map((x) => x.toString(16).padStart(2, '0')).join(''); try { localStorage.setItem('sleerace.dev', d); } catch (e) { /* geen opslag */ } } return d; })();
// tegen een rit rijden: de juiste piste klaarzetten en de rit laten meerijden. d = { p, naam, t, g }
async function duelStart(d, k, meteen) {
  if (!(await naarWereld(d.p))) return;
  if (!k) { keuze.race = d.p; if (!isDag(d.p)) store('sleerace.race', d.p); } hubSet(k ? 'samen' : 'race');
  if (spook) maakSpook();   // een nieuwe spookslee: op de oude hangt misschien al een bordje met een andere naam
  if (!spook || !spook.setDuel(d.g)) { nietDaar(); return; }
  DUEL = { naam: String(d.naam).slice(0, 20), t: d.t, p: d.p, k: k || '' }; spook.racer.name = DUEL.naam; if (d.vorm) { spook.racer.gear = { ...NO_GEAR, vorm: d.vorm }; view.setGear(spook.racer); } duelPaint();
  if (meteen) { if (state !== 'race' && state !== 'count') start(); } else if (state === 'menu') eerst(true);   // een link opent op één grote knop
}
const haal = (url) => fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(r.status))), nietDaar = () => meldMenu(t('Uitdaging niet gevonden'));
// een korte boodschap op het startscherm (daar is de HUD van de race verborgen)
let meldT = 0;
function meldMenu(txt, goed) { const e = $('mMeld'); clearTimeout(meldT); e.textContent = txt; e.className = 'ui' + (goed ? ' goed' : ''); e.style.animation = 'none'; e.getBoundingClientRect(); e.style.animation = ''; meldT = setTimeout(() => e.classList.add('hide'), 3400); }
// een uitdaging openen, uit een link of uit de lijst bij SAMEN. Ze blijft in die lijst staan tot jij of de ander ze weghaalt (duels.js)
async function duelOpen(id, meteen, link) {
  let d; try { d = await haal(DUEL_API + id); } catch (e) { nietDaar(); return; }
  if (!TRACKS[d.p] || !ritOk(d.g)) { nietDaar(); return; }
  const b = bewaard(d.p), naam = String(d.naam).slice(0, 16), e = link ? DU.ontvang({ id, p: d.p, naam, t: d.t, op: d.op }, b && b.t, true) : DU.alle().find((x) => x.hunId === id);
  if (link && !e) { hubSet('samen'); meldMenu(t('Dit is je eigen uitdaging'), true); return; }
  if (e && DU.beurt(e) === 'stuur') meld(e.k);
  duelStart({ ...d, naam: zicht(naam, 'duel') }, e ? e.k : '', meteen);
}
// ---- mijn rit naar de server. Dezelfde rit krijgt maar één keer een id: nog eens delen maakt geen nieuwe rij.
const ritten = new Map(), mijnNaam = () => (lsGet('sleerace.naam') || t('Iemand')).slice(0, 16);
function ritId(p, o, op) {
  const key = [p, o.t, mijnNaam(), op || ''].join('|'); let q = ritten.get(key);
  if (!q) { q = fetch(DUEL_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ p, naam: mijnNaam(), t: o.t, g: o, ...(op ? { op } : {}) }) }).then((r) => r.json()).then((j) => { if (!j.id) throw new Error(j.error || 'fout'); return j; }); ritten.set(key, q); q.catch(() => ritten.delete(key)); }
  return q;
}
// mijn beste rit tegen een vriend: zijn spel krijgt ze vanzelf (als de server antwoorden kent), en de link om te delen staat meteen klaar
async function meld(k) {
  const e = DU.zoek(k), o = e && bewaard(e.p); if (!o || !e.hunId) return;
  try { const j = await ritId(e.p, o, e.hunId); DU.verstuurd(k, e.p, j.id, o.t, !!j.op); duelsUi(); } catch (x) { /* geen internet: STUUR TERUG blijft staan */ }
}
// na een rit: welke ritten van vrienden versloeg ik voor het eerst? Elk is 25 munten waard en telt mee in de prijzenkast (deel 3 van het pad).
const DUELMUNT = 25;
function duelGereden() {
  const l = [], weet = new Set(), o = spookEnd && spookEnd.nieuw && spook ? spook.raw() : null; if (o) for (const e of DU.gereden(PISTE, o.t)) { weet.add(e.k); if (e.nieuw) l.push(e); }
  if (DUEL && DUEL.k && spookEnd && spookEnd.duel) {
    if (spookEnd.versla && DU.wint(DUEL.k)) l.push(DU.zoek(DUEL.k));
    const e = DU.zoek(DUEL.k); if (e && e.mijnT && e.klaarT !== e.mijnT) weet.add(DUEL.k);   // ook als ik trager was: mijn vriend ziet dat ik het probeerde
  }
  weet.forEach(meld);
  if (o || l.length) duelsUi(); return l;
}
// kwam er een antwoord binnen op een rit van mij? Bij het openen, bij het terugkomen en zolang SAMEN openstaat.
let duelsT = 0, duelsKan = !navigator.webdriver || Q.has('duelapi');
async function duelsKijk() {
  const ids = DU.mijnIds(); if (!duelsKan || !ids.length || Date.now() - duelsT < 6000) return; duelsT = Date.now(); let l;
  try { const r = await fetch(DUEL_API + 'antwoorden?ids=' + ids.join(',')); if (r.status === 404) duelsKan = false; if (!r.ok) return; l = await r.json(); } catch (e) { return; }
  const alle = DU.alle(), was = new Map(alle.map((e) => [e.k, e.hunT]));
  l = l.filter((a) => !DU.naamloos(a.naam) || !l.some((x) => x.op === a.op && x.t === a.t && !DU.naamloos(x.naam)));   // eerst zonder naam gemeld, daarna met
  for (const a of l.sort((x, y) => x.at - y.at)) { const m = alle.find((e) => (e.mijn || []).includes(a.op)); if (!m) continue; const b = bewaard(m.p); DU.ontvang({ id: a.id, p: m.p, naam: String(a.naam).slice(0, 16), t: a.t, op: a.op }, b && b.t); zicht(String(a.naam).slice(0, 16), 'duel'); }
  duelsUi(); if (state !== 'menu') return; const vers = DU.alle().filter((e) => e.hunT && was.get(e.k) !== e.hunT), beter = vers.find((e) => DU.beurt(e) === 'race'), q = vers.find((e) => DU.beurt(e) === 'wacht');
  if (beter) { meldMenu(t('{0} WAS SNELLER!', beter.tegen.toUpperCase())); snd.ev('kopKwijt'); } else if (q) { meldMenu(t('{0} REED {1}. JIJ WINT NOG!', q.tegen.toUpperCase(), fmtTime(q.hunT)), true); snd.ev('starline'); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) duelsKijk(); });
setInterval(() => { if (state === 'menu' && HUB === 'samen' && !ONLINE && !document.hidden) duelsKijk(); }, 20000);
// Versla mij (22 dec, Andy: "Versla mij: OK"): staat centraal na de race. Eén tik maakt een link van je beste rit en opent delen (WhatsApp).
const duelTekst = (e, p, tijd) => (e && e.hunT && tijd < e.hunT ? t('{0}, ik was {1} sneller dan jij op {2}. Pak me terug!', e.tegen, dec(Math.round((e.hunT - tijd) * 10) / 10) + ' s', TRACKS[p].name) : t('Ik reed {0} op {1} in Sleddor. Versla mij!', fmtTime(tijd), TRACKS[p].name));
function duelKnop() {   // tekst op de knop en de stand van het duel op het eindscherm
  const b = $('duelBtn'), o = spook && !CUP && !ONLINE ? spook.raw() : null, u = $('duelUit'), won = !!DUEL && !!spookEnd && spookEnd.duel && spookEnd.versla;
  b.classList.toggle('hide', !o || (!!DUEL && o.t >= DUEL.t)); b.disabled = false;
  if (o) b.innerHTML = ICO.deel + (DUEL && DUEL.k ? t('STUUR TERUG') : t('VERSLA MIJ'));
  u.classList.toggle('hide', !DUEL || !DUEL.k || !spookEnd || !spookEnd.duel);   // tegen iemand uit de ranking zegt de regel bij je tijd genoeg
  if (DUEL && spookEnd && spookEnd.duel) u.innerHTML = vsStand(player.time, DUEL.t, DUEL.naam);
  $('again').textContent = DUEL && !won ? t('REVANCHE') : t('OPNIEUW');
}
const vsStand = (ik, hij, naam) => [[t('Jij'), ik, ik && (!hij || ik < hij)], [esc(naam) || '?', hij, hij && !(ik < hij)]].map(([n, s, w]) => `<div class="${w ? 'win' : ''}"><span>${n}</span><b>${s ? fmtTime(s) : '–'}</b></div>`).join('<i>VS</i>');
// een rit delen. k = de uitdaging waarop dit een antwoord is ('' = een nieuwe); terug = de knop weer gewoon tekenen
async function duelShare(b, p, k, terug) {
  const o = bewaard(p); if (!o || b.disabled) return; const e = k ? DU.zoek(k) : null;
  if (!nameOk(lsGet('sleerace.naam')) && !navigator.webdriver) { ask(t('Hoe heet je?'), t('bv. Lotte'), '', false, (n) => { asGuest(n); naamUi(); duelShare(b, p, k, terug); }, 12, '', naamFout, t('Dan ziet je vriend wie je bent.')); return; }
  const rond = b.classList.contains('ico'), zeg = (x, ms = 1800) => { if (rond) meldMenu(x, x === t('GEKOPIEERD!')); else b.textContent = x; b.disabled = false; if (ms) setTimeout(terug, ms); };   // op een ronde knop past geen tekst
  b.disabled = true; if (!rond) b.textContent = t('Even geduld…'); let id;
  try { const j = await ritId(p, o, e && e.hunId); id = j.id; DU.verstuurd(k, p, id, o.t, !!j.op); } catch (x) { zeg(t('NIET GELUKT')); return; }
  const root = location.protocol.startsWith('http') ? location.origin + location.pathname : 'https://tjoetor.github.io/sleddor/sleerace/', text = duelTekst(e, p, o.t) + ' ' + root + '?p=' + p + '&duel=' + id + ' ';
  const klaar = () => { tel.n('deel.duel'); DU.verstuurd(k, p, id, o.t, true); duelsUi(); if (!dagMag()) return; dagTel.los('daag'); const q = opdrachtLoon(); if (q) meldMenu(t('Dagopdracht klaar: +{0}', q.munten), true); };
  if (!navigator.share) { try { await navigator.clipboard.writeText(text); klaar(); zeg(t('GEKOPIEERD!')); } catch (x) { zeg(t('NIET GELUKT')); } return; }
  try { await navigator.share({ title: 'Sleddor', text }); klaar(); b.disabled = false; terug(true); if (state === 'menu') setTimeout(() => meldMenu(t('Verstuurd! Bij SAMEN zie je wie sneller is.'), true), $('mMeld').classList.contains('hide') ? 0 : 2200); }   // na de regel van een dagopdracht
  catch (x) { if (x && x.name === 'NotAllowedError') zeg(t('TIK OM TE DELEN'), 0); else { b.disabled = false; terug(); } }   // iPhone: duurde het maken van de link te lang, dan mag delen pas na een nieuwe tik (de link staat dan klaar)
}
// ---- SAMEN: om de beurt (iemand uitdagen) of tegelijk (een kamer), met de lopende uitdagingen erboven (22 dec, Andy)
// 23 dec (Andy: "Waar je de tijd van vrienden probeert te verbeteren: dat moet apart gezet worden. Als dat er 20 zijn..."): elke uitdaging is één korte rij
// met de naam, de piste, de tijd die telt en één knop. SAMEN toont de eerste drie (wie aan zet is eerst), ALLE opent de volledige lijst met twee tabs.
const DRKL = ['#e5352b', '#2f7de1', '#1b8a44', '#d4561a', '#7a4fd6'], drKl = (s) => DRKL[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % DRKL.length];
const wieT = (naam, waar) => (naam ? ` data-wie="${esc(naam)}" data-waar="${waar}"` : '');   // een naam van een ander: aantikken = verbergen en melden (privacy.js)
const duelKaart = (d) => { const b = DU.beurt(d), tijd = b === 'race' ? d.hunT : d.mijnT, wie = d.tegen ? esc(d.tegen) : RUST.nogNiemand;
  const st = b === 'race' ? `<i class="aan">${RUST.aanZet}</i>` : b === 'stuur' ? `<i class="aan">${RUST.stuurTerug}</i>` : `<i>${d.tegen ? t('{0} IS AAN ZET', esc(d.tegen.toUpperCase())) : t('WACHT OP ANTWOORD')}</i>`;
  return `<div class="du dr ${b}" data-k="${esc(d.k)}"><span class="drB" style="background-image:url(${ASSETS}start/${beeldVan(d.p).p}-k.webp)"><u style="background:${drKl(d.tegen || '?')}">${esc((d.tegen || '?').slice(0, 1).toUpperCase())}</u></span>
    <span class="drT"><b${wieT(d.tegen, 'duel')}>${wie} <small>· ${TRACKS[d.p].name}</small></b><span>${b === 'race' ? RUST.teKloppen : b === 'stuur' ? RUST.jijWon : RUST.jouwTijd} <em>${tijd ? fmtTime(tijd) : '–'}</em>${b === 'wacht' && d.tegen ? ` · ${wie} <em>${fmtTime(d.hunT)}</em>` : ''}</span>${st}</span>
    ${b === 'race' ? `<button class="duG">${t('RACE')}</button>` : `<button class="duG deel" aria-label="${t('DEEL LINK')}">${ICO.deel}</button>`}<button class="duX" aria-label="${t('Weghalen')}">${ICO.weg}</button></div>`; };
const duelLijst = () => DU.alle().filter((d) => TRACKS[d.p]).sort((x, y) => (DU.beurt(x) === 'wacht') - (DU.beurt(y) === 'wacht') || (y.at || 0) - (x.at || 0));
let duTab = 'aan';
function duelsUi() {   // de lijst, en het getal op de knop SAMEN
  const n = DU.aanZet() + (samen ? samen.aantal() : 0), b = document.querySelector('#mModi [data-m=samen]'); if (b) { let e = b.querySelector('em'); if (!e) { e = document.createElement('em'); b.append(e); } e.textContent = n || ''; }
  const l = duelLijst(), aan = DU.aanZet();
  $('shDuels').innerHTML = l.length ? `<div class="drKop"><b>${RUST.uitdagingen}</b>${aan ? `<em>${RUST.nAanZet(aan)}</em>` : ''}${l.length > 3 ? `<button class="drAl">${RUST.alle(l.length)}</button>` : ''}</div>` + l.slice(0, 3).map(duelKaart).join('') : '';
  if (!$('duPop').classList.contains('hide')) duelPop();
}
function duelPop(tab = duTab) {   // alle uitdagingen: JIJ AAN ZET of WACHTEN, de lijst scrollt
  duTab = tab; const l = duelLijst(), aan = l.filter((d) => DU.beurt(d) !== 'wacht'), wacht = l.filter((d) => DU.beurt(d) === 'wacht'), nu = tab === 'aan' ? aan : wacht;
  $('duPop').classList.remove('hide'); $('duKop').textContent = RUST.uitdagingen;
  for (const b of document.querySelectorAll('#duPop .tabs button')) { b.classList.toggle('on', b.dataset.t === tab); b.textContent = (b.dataset.t === 'aan' ? RUST.aanZet : RUST.wachten) + ' · ' + (b.dataset.t === 'aan' ? aan : wacht).length; }
  $('duLijst').innerHTML = nu.map(duelKaart).join('') || `<p class="leeg">${tab === 'aan' ? RUST.nietsAanZet : RUST.niemandWacht}</p>`;
}
function duelKlik(ev) {
  if (ev.target.closest('.drAl')) { duelPop(DU.aanZet() ? 'aan' : 'wacht'); return; }
  const c = ev.target.closest('.du'), b = ev.target.closest('button'), d = c && DU.zoek(c.dataset.k); if (!d || !b) return;
  if (b.classList.contains('duX')) { if (c.classList.contains('zeker')) { DU.weg(d.k); duelsUi(); } else { c.classList.add('zeker'); setTimeout(() => c.classList.remove('zeker'), 2500); } return; }   // tweede tik haalt weg
  if (DU.beurt(d) === 'race' || (d.hunId && !bewaard(d.p))) { $('duPop').classList.add('hide'); duelOpen(d.hunId, true); } else duelShare(b, d.p, d.tegen ? d.k : '', duelsUi);
}
$('shLijst').addEventListener('click', duelKlik); $('duLijst').addEventListener('click', duelKlik);
$('duOk').addEventListener('click', () => $('duPop').classList.add('hide'));
document.querySelector('#duPop .tabs').addEventListener('click', (ev) => { const b = ev.target.closest('[data-t]'); if (b) duelPop(b.dataset.t); });
// iemand uitdagen: kies een van je eigen tijden, of rij eerst een andere piste
function daagPop() {
  const l = RACE_IDS.map((p) => [p, bewaard(p)]).filter((x) => x[1]); $('daagPop').classList.remove('hide');
  $('daagLijst').innerHTML = (l.length ? `<p class="dgU">${t('Stuur je tijd naar een vriend. Wie is sneller?')}</p>` : '') + (l.map(([p, o]) => `<button class="dg" data-p="${p}" style="--f:url(${ASSETS}start/${beeldVan(p).p}-k.webp)"><b>${TRACKS[p].name}</b><em>${fmtTime(o.t)}</em><i>${ICO.deel}</i></button>`).join('') || `<p class="leeg">${t('Rij eerst een race. Daarna stuur je je tijd naar een vriend.')}</p>`);
  $('daagRace').textContent = l.length ? t('EERST EEN NIEUWE TIJD RIJDEN') : t('NAAR DE RACE'); $('daagRace').classList.toggle('ghost', !!l.length);
}
// gedeeld: het venster gaat dicht, en in de lijst staat dat je op antwoord wacht
function daagNa(gedeeld) { if (gedeeld === true) $('daagPop').classList.add('hide'); else if (!$('daagPop').classList.contains('hide')) daagPop(); }
$('shDaag').addEventListener('click', daagPop); $('daagOk').addEventListener('click', () => $('daagPop').classList.add('hide'));
$('daagLijst').addEventListener('click', (ev) => { const b = ev.target.closest('.dg'); if (b) duelShare(b.querySelector('i'), b.dataset.p, '', daagNa); });
$('daagRace').addEventListener('click', () => { $('daagPop').classList.add('hide'); hubSet('race'); });
$('shKamer').addEventListener('click', () => roomPop(true));
// Een WhatsApp-link opent op iPhone altijd in de browser, ook als je via het icoon op het beginscherm speelt. Kopieer het bericht, en plak het hier.
const linkUit = (txt) => { const d = /[?&;]duel=([a-z0-9]{8})\b/.exec(txt || ''), k = /[?&;]k=([A-Za-z0-9]{3,16})\b/.exec(txt || ''), m = /[?&;](ploeg=[A-Za-z0-9]{3,16}(?:&(?:amp;)?n=[^\s&"<]*)?)/.exec(txt || ''), p = m && ploegUit(new URLSearchParams(m[1].replace('&amp;', '&'))); if (d) duelOpen(d[1], false, true); else if (p) ploegIn(p); else if (k) goRoom(k[1]); return !!(d || p || k); };
// Wat er gekopieerd is. "Kopieer link" op iPhone geeft soms alleen een adres (text/uri-list), en dat ziet readText niet. null = niet toegelaten.
async function klembord() {
  const c = navigator.clipboard; if (!c) return null; let x = '';
  try {
    if (!c.read) return await c.readText();
    for (const i of await c.read()) for (const s of ['text/plain', 'text/uri-list', 'text/html']) if (i.types.includes(s)) x += ' ' + await (await i.getType(s)).text();
    return x;
  } catch (e) { return null; }
}
// een link plakken: eerst rechtstreeks (iPhone vraagt dan zelf "Plak"); lukt dat niet, dan een venster met een knop PLAKKEN en een veld
async function plak() {
  const x = await klembord(); if (linkUit(x)) { typClose(); return; }
  const uitleg = x && x.trim() ? t('Dat was geen link van Sleddor. Kopieer het bericht van je vriend en tik op PLAKKEN.') : t('Kopieer het bericht van je vriend en tik op PLAKKEN.');
  if (!$('typ').classList.contains('hide')) $('typUit').textContent = uitleg;
  else ask(t('Plak een link'), t('of plak hier'), '', false, linkUit, 600, uitleg);
}
$('shPlak').addEventListener('click', plak); $('typPlak').addEventListener('click', plak);
$('typIn').addEventListener('paste', (e) => {   // in het veld geplakt: een goede link opent meteen, zonder OK
  const c = e.clipboardData; if (!typLink || !c) return;
  if (linkUit([c.getData('text/plain'), c.getData('text/uri-list')].join(' '))) { e.preventDefault(); typClose(); }
});
let spookEnd = null, autoRace = false, autoZelf = false;   // autoZelf: alleen voor de testen (setAuto(true, true)): de automaat stuurt, maar de rit telt als een eigen rit
const spookTxt = (d) => { const a = Math.round(Math.abs(d) * 10) / 10; return (a === 0 ? '' : d < 0 ? '−' : '+') + dec(a) + ' s'; };
// Rustig beeld (22 dec): in een gewone race alleen je plaats, de voortgang, je snelheid en je item. Grote letters enkel voor grote momenten;
// de rest krijgt een klein regeltje of alleen het geluid. Feestspellen en free ride houden hun eigen beeld.
const GROOT = new Set(['GO!', ...['RAKETSTART!', 'CRASH!', 'PAK JE SLEE!', 'NIET GELOST!', 'HEBBES!', 'DE AFGROND IN!', 'IN HET RAVIJN!', 'DOOR HET LUIK!', 'DE RUIMTE IN!', 'BEDOLVEN!', 'LAWINE!', 'LAWINE KOMT!', 'FINISH!', 'TIJD!'].map((x) => t(x))]);

let me = null, newRec = false, recWas = 0;   // ingelogde speler { id, naam, beheerder } (zie accounts hieronder)
const STEP = 1 / 120, F = {};
const laatstH = createLaatstHud($);   // de strook van Laatste Slee (laatsthud.js)
const STEPNAME = ['', 'a · baan en besturing', 'b · + remmeter en powerslide', 'c · + tegenstanders en klassement', 'd · + items', 'f · + afgrond, brug en duwen'];
$('tag').textContent = 'Grijs prototype · stap ' + STEPNAME[STAGE];
// spelregels: een tekening en een paar woorden per regel
const tekst = (d) => `<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
$('tips').innerHTML = [
  [tekst('<path d="M20 14L9 24l11 10M28 14l11 10-11 10"/>'), t('Duim links of rechts = sturen')],
  [tekst('<circle cx="14" cy="26" r="8" fill="#45d2ff" stroke="none"/><circle cx="34" cy="26" r="8" fill="#45d2ff" stroke="none"/><path d="M14 8v6M34 8v6"/>'), t('Allebei = remmen')],
  [tekst('<path d="M12 40c0-14 6-22 22-24" stroke="#ff8a1f" stroke-width="6"/><path d="M27 8l9 8-8 9" stroke="#ff8a1f" stroke-width="6"/>'), t('Hou vast in de bocht, los = boost')],
  [tekst('<rect x="10" y="22" width="28" height="18" rx="5" fill="#ffc928" stroke="none"/><path d="M24 18V6M18 11l6-6 6 6"/>'), t('Veeg omhoog = item')],
  [tekst('<circle cx="17" cy="26" r="9" fill="#e5352b" stroke="none"/><path d="M30 26h12M36 18l7 8-7 8"/>'), t('Bots iemand van de berg')],
].map(([i, z]) => `<li>${i}<span>${z}</span></li>`).join('');
// uitleg en instellingen in een eigen venster; de eerste keer opent de uitleg vanzelf
{ const pop = (id, on) => $(id).classList.toggle('hide', !on);
  $('helpBtn').addEventListener('click', () => { pop('setPop', false); pop('helpPop', true); }); $('helpOk').addEventListener('click', () => pop('helpPop', false));
  $('setBtn').addEventListener('click', () => pop('setPop', true)); $('setOk').addEventListener('click', () => pop('setPop', false));
  // Het uitlegvenster opende vroeger vanzelf bij het eerste bezoek (sleutel sleerace.uitleg): een kind leest dat niet. Nu leert de coach het
  // tijdens de eerste races aan (coach.js); het venster blijft achter het vraagteken. Wie de sleutel nog heeft, speelde al vóór de coach.
}
// het gevecht met een baas (23 dec): wat je ziet en hoort (baashud.js); de regels staan in baas.js
const baasH = createBaasHud({ $, stage, basis: ASSETS, munt: () => COIN, doe: { snd: (n) => snd.ev(n), hap: (k) => hap.ask(k), groot: (...a) => groot(...a), klein: (...a) => hud.klein(...a), kick: () => view.kick && view.kick(), traag: (n) => { if (!auto) koT = Math.max(koT, n); } } });
const expH = createExpHud({ $, stage, basis: ASSETS, doe: { snd: (n) => snd.ev(n), hap: (k) => { if (!auto) hap.ask(k); }, groot: (...a) => groot(...a), klein: (...a) => hud.klein(...a), kick: () => view.kick && view.kick() } });   // een rit van een expeditie (exphud.js)
const coach = createCoach({ tip: $('tip'), hud: $('tip').parentElement, t, T, ervaren: !!store('sleerace.uitleg') });

const snd = createSound();
let hapN = 0; const hap = createHaptics(hapticOut(window), () => S.tril);   // trillen (haptics.js): app en Android; in Safari op iPhone bestaat het niet
// ---- doelen in free ride (vrij.js, 17 dec): drie uitnodigingen tegelijk, zonder klok. Je ziet ze op de kaart, bij het vertrek en in de pauze;
// tijdens het rijden staat er niets in beeld. Gehaald = een zachte ting en twee tellen een groen vinkje. Wie de hele lijst ooit haalde,
// rijdt overal met een gouden spoor.
const VINK = '<svg class="vi vink" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 12.500l5 5L19.500 7" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let vkOn = false, vpTot = 0, goudWas = goudSpoor();
// de trick en het spoor die je koos (kristal.js); zonder spoor blijft het gouden spoor van de trickrun over
const spoorAan = () => { const s = KR.gekozenSpoor(); player.spoorKl = s && s.kl; player.spoorVorm = s ? s.vorm : ''; player.goudSpoor = !!s || goudSpoor(); player.truc = KR.gekozenTruc().id; view.spoorVorm(player.spoorVorm); };
const krisUi = () => { if (VRIJP) $('krisN').textContent = KR.aantal(PISTE) + '/' + KR.PER; };
const vrijPil = (g) => `<span class="${g.klaar ? 'on' : ''}">${g.klaar ? VINK : g.icon}${g.kort}</span>`;
function vrijKaart(on) {   // het kaartje bij het vertrek: tijdens het aftellen en de eerste tellen van de rit
  on = on && coach.kent('kom'); const el = $('vrijKaart'); if (on) el.innerHTML = vrij.list().map(vrijPil).join('');   // wie nog leert draaien, krijgt eerst enkel die les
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
let laatK = 0, laatAt = 0;   // Laatste Slee online: tot welke greep de anderen het weten, en wanneer we dat stuurden
let feestLeft = 0, feestTel = 0, dubbelGezegd = false, VLOKJE = '';   // sneeuwbalfeest: hoeveel seconden het nog duurt; feestTel = de laatste seconde die groot getoond werd
let state = 'menu', countT = 0, endT = 0, last = 0, raceT = 0, usedShort = false, auto = false, paused = false, tuneOpen = false, place = 0;
// alles wat aan de piste van nu hangt. De speler houdt zijn uiterlijk, onderdelen en naam.
function maakSpel() {
  const oud = player; R = createRace(W, nBots()); R.net = ONLINE; player = R.player;
  if (oud) for (const k of ['look', 'gear', 'tune', 'pushMul', 'stormMul', 'spoorKl', 'spoorVorm', 'goudSpoor', 'truc', 'key', 'name']) if (oud[k] !== undefined) player[k] = oud[k];
  for (const r of R.racers) view.addRider(r);
  snd.wereld(W); maakSpook(); view.setBoxes(R.boxes); view.pb.snd = (n) => snd.ev(n);   // de pistebeheerder bij je eigen val: fluitje, gemopper, motor
  gridRace(R); hud = createHud(W, R); groot = hud.banner; VLOKJE = vlokSvg(vlokVan(W));   // wat er op deze piste langs de rails hangt
  RUSTIG = !W.arena && !W.free; stage.classList.toggle('vrijP', VRIJP);
  if (RUSTIG) hud.banner = (txt, secs, cls, sub) => (GROOT.has(txt) || (W.jager && JAGERS[W.jager].some((x) => t(x) === txt)) || cls === 'count' || state === 'end' ? groot(txt, secs, cls, sub) : hud.klein(txt, secs, cls));
  hud.op = (wat) => {   // je plaats en de laatste meters: ook te horen (en te voelen waar het toestel kan trillen)
    if (auto && !autoZelf || (W.baas || W.exp) && wat !== 'eind' && wat !== 'tik' || W.laatst && (wat === 'eind' || wat === 'tik')) return; snd.ev(wat);
    if (wat === 'kop') { if (!W.arena) groot(t('EERSTE!'), 1, 'go'); hap.ask('goed'); } else if (wat === 'eind') groot(t('LAATSTE STUK!'), 1, 'go');
  };
  hud.feest.name = (r) => (ONLINE ? uitName(r) : racerName(r.id));
  FEEST_DUR = Number(Q.get('feestduur')) || (W.spel === 'ballon' ? BALLON.DUR : W.spel === 'kroon' ? KROON.DUR : W.spel === 'bowling' ? BOWL.DUR : FEEST.DUR); R.dur = FEEST_DUR;   // ballonnengevecht: drie minuten   // ?feestduur=20: alleen voor tests
  FIELD = W.arena ? feestVeld(W) : W.massa ? MASSA_N : W.laatst ? LAATST.N : 12;   // sneeuwbalfeest: online aangevuld tot 6
  laatstH.aan(!!W.laatst); stage.classList.toggle('laatstG', !!W.laatst); laatK = 0;
  baasH.begin(W); expH.begin(W); klus = createKlus({ piste: PISTE, el: $('doel'), klaar: () => { hap.ask('goed'); dagEv('doel'); } });   // wat je alleen op deze piste kan: soms is dat je dagopdracht (doelen.js, dag.js)
  vrij = W.free ? createVrij(W) : null; spoorAan(); krisUi();
}
// ---------- wisselen van piste ----------
// Achter een beeld van de nieuwe piste (menu.js) ruimt het spel de oude wereld op en bouwt het de nieuwe, in hapjes van een paar milliseconden.
// Daarna schuift het echte beeld eronder vandaan. Kies je intussen een andere piste, dan stopt deze bouw en begint die andere.
let bouwt = null;   // { id, vr, stop, klaar }
const LEEG = new Proxy({ riders: new Map() }, { get: (o, k) => (k === 'pb' ? {} : k in o ? o[k] : k === 'quality' ? () => ({ modellen: 'laden' }) : () => undefined) });   // zolang er geen wereld is
const adem = () => new Promise((ok) => { let k = 0; const f = () => { if (!k++) ok(); }; requestAnimationFrame(() => setTimeout(f)); setTimeout(f, 120); });   // de wekker: op de achtergrond staat het beeld stil
function wissel(id, vr = false) {
  if (bouwt && bouwt.id === id && bouwt.vr === vr) return bouwt.klaar;
  if (!bouwt && id === PISTE && vr === VRIJP) return Promise.resolve(true);
  const oud = bouwt, ik = bouwt = { id, vr, stop: false }; if (oud) oud.stop = true;
  menu.beeld(id);
  ik.klaar = (async () => {
    if (oud) await oud.klaar; else await menu.bedekt();
    if (ik.stop) return false;
    ik.ruim = true; if (view !== LEEG) { view.weg(); view = LEEG; }
    store('sleerace.piste', id); maakWereld(id, vr);
    const stuk = {}, g = bouwView($('c'), W, stuk); let q;
    do { await adem(); if (ik.stop) { if (stuk.weg) stuk.weg(); return false; } const t0 = performance.now(); do q = g.next(); while (!q.done && performance.now() - t0 < 8); } while (!q.done);
    view = q.value; bots.length = 0; coach.stop(); maakSpel();
    for (const [, r] of remotes) { r.s = W.sStart - 6; r.d = 0; r.path = 0; r.mode = 'grid'; R.racers.push(r); view.addRider(r); }
    layout(); view.warm(); for (let i = 0; i < 40 && (i < 2 || view.quality().modellen === 'laden'); i++) { await adem(); if (ik.stop) return false; if (W.baas) view.menu(true); view.render(R, 0); }
    bouwt = null; menu.toonWereld(); return true;
  })().catch((e) => { console.error('wissel:', e); if (bouwt === ik) { location.search = '?p=' + id; } return false; });   // lukt het niet (geheugen), dan toch maar opnieuw laden
  return ik.klaar;
}
// spookrijder: je beste rit op deze piste rijdt mee (alleen solo, niet in free ride). Hij zit niet in R.racers: het spel zelf kent hem niet.
function maakSpook() {
  if (spook) view.removeRider(spook.racer.id);
  spook = !ONLINE && !W.free && !W.arena && !W.laatst && !VRIJP ? createSpook(W) : null; R.ghost = spook ? spook.racer : null;
  if (spook) { spook.racer.name = t('SPOOK'); view.addRider(spook.racer); }
}
maakSpel();

// ---- winkel (8 dec 2026): punten verdienen en onderdelen kopen voor slee, boots en hoofd (regels en onderdelen: shop.js).
// De toestand staat op dit toestel (per speler) en bij je account; de kopie die het meest verdiende, telt. Zonder account: alleen op dit toestel.
const COIN = '<svg class="coin" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="21" r="19" fill="#b9690a"/><circle cx="20" cy="19" r="18.500" fill="#ffc21f"/><path d="M4.500 16a15.500 15.500 0 0 1 31 0a15.500 12 0 0 0-31 0z" fill="#fff0a0" opacity=".85"/><circle cx="20" cy="19" r="13.600" fill="none" stroke="#fff3bd" stroke-width="1.300" opacity=".9"/><g stroke="#8a4a04" stroke-width="2.700" stroke-linecap="round"><path d="M20 9.500v19M11.800 14.300l16.400 9.400M11.800 23.700l16.400-9.400"/></g></svg>';
let muntN = 0, muntVoor = 0;   // op het eindscherm: munten van deze rit, en wat je bij de start had
let shop = emptyShop(), shopCat = 'vorm', nTricks = 0, nSlides = 0, shopSaving = null, shopDirty = false;
const shopKey = () => 'sleerace.winkel.' + (me ? me.id : 'gast');
function shopApply() {   // wat je draagt, werkt alleen op je eigen slee
  const g = gear(shop); player.tune = gearTune(TT, g.mul); player.pushMul = g.push; player.stormMul = g.storm;
  // 17 dec: wat je draagt, zie je ook (gear3d.js). Online horen de anderen het één keer, bij het binnenkomen en als je iets anders aantrekt.
  if (gearKey(player.gear) !== gearKey(shop.a)) { player.gear = { ...shop.a }; if (view.setGear) view.setGear(player); if (net) net.rename(); }
  snd.setSanta(shop.a.pak === 'pak1', () => player.rank === 1 && !W.arena);   // kerstmanpak: ho-ho-ho (sound.js); winnen = als eerste over de streep
  $('chipPts').textContent = shop.p; $('shPts').textContent = shop.p; chipStip();
}
// een rood bolletje op je eigen gezicht: er is een gekke slee die je nu kan betalen en die je nog niet zag staan. Tikken = erop zitten in het voorbeeld (25 dec: wie nieuw is, vond de winkel niet)
const koopbaar = () => { const zag = +lsGet('sleerace.winkelzag') || 0; return ITEMS.filter((i) => i.cat === 'vorm' && i.prijs > zag && i.prijs <= shop.p && !owns(shop, i.id)).pop(); };
function chipStip() { const it = koopbaar(); $('meStip').classList.toggle('hide', !it); $('meChip').setAttribute('aria-label', t('Mijn sleeër') + (it ? ': ' + t('genoeg voor deze slee!') + ' ' + it.naam : '')); }
function shopLoad() {   // bij het openen en na inloggen
  let loc = null; try { loc = JSON.parse(localStorage.getItem(shopKey())); } catch (e) { /* geen opslag */ }
  shop = cleanShop(loc); if (me && me.winkel) shop = samenShop(shop, cleanShop(me.winkel));
  baasSleeen(); shopApply();
  const who = me; if (who && ACC) ACC.loadShop().then((w) => { if (w && me === who) { const s = samenShop(shop, cleanShop(w)); if (s === shop) return; shop = s; shopApply(); if (acMode === 'maak') shopDraw(); } }).catch(() => {});
}
async function shopSave() {
  try { localStorage.setItem(shopKey(), JSON.stringify(shop)); } catch (e) { /* geen opslag */ }
  if (!me || !ACC) return;
  shopDirty = true; if (shopSaving) return;   // één tegelijk; wat intussen verandert, gaat erna mee
  while (shopDirty) { shopDirty = false; shopSaving = ACC.saveShop(shop); try { await shopSaving; me.winkel = cleanShop(shop); } catch (e) { /* geen internet: het staat op dit toestel en gaat de volgende keer mee */ } }
  shopSaving = null;
}
function earn(n) { shop.p += n; shop.t += n; shopApply(); shopSave(); if (muntN) munt(muntN); }
function shopDraw() {
  const base = location.pathname.includes('/grijs/') ? '../assets/winkel/' : 'assets/winkel/';
  $('shTabs').innerHTML = [CATS[0], 'truc', 'spoor', ...CATS.slice(1)].map((c) => `<button data-c="${c}" class="${mkMode === 'shop' && c === shopCat ? 'on' : ''}">${CAT_LABEL[c] || KRTAB[c]}</button>`).join('');
  const kr = mkMode === 'shop' && !!KRTAB[shopCat], garage = mkMode === 'shop' && (kr || shopCat === 'vorm'); $('acMaak').classList.toggle('garage', garage); $('acMaak').classList.toggle('krTab', kr); $('shKr').innerHTML = kr ? KR.KRIS + `<b>${KR.totaal()}</b>` : ''; if (kr) { krisDraw(); return; } if (garage) { garageDraw(base); return; } $('shKoop').classList.add('hide');
  $('shGrid').innerHTML = ITEMS.filter((i) => i.cat === shopCat).map((i) => {
    const on = shop.a[i.cat] === i.id, has = owns(shop, i.id), short = i.prijs - shop.p;
    const btn = on ? `<button class="act" disabled>${t('IN GEBRUIK')}</button>` : has ? `<button class="ghost" data-wear="${i.id}">${t('GEBRUIK')}</button>`
      : short <= 0 ? `<button data-buy="${i.id}">${COIN}${i.prijs}</button>` : `<button class="lock" disabled>${COIN}${i.prijs} · ${t('nog {0}', short)}</button>`;
    const pm = i.plus ? `<div class="pm"><i>+</i>${i.plus}</div><div class="pm min"><i>−</i>${i.min}</div>` : `<div class="pm info">${i.info}</div>`;
    return `<div class="shCard${on ? ' on' : ''}${has ? '' : ' nog'}${!on && mkTry && mkTry[i.cat] === i.id ? ' pas' : ''}" data-id="${i.id}"><div class="pic"><img src="${base}${i.beeld || i.id}.webp" alt="" loading="lazy" draggable="false"></div><b>${i.naam}</b>${pm}${btn}</div>`;
  }).join('');
}
// de toeter van je gekke slee (toeters.js): bij de start en als je iemand inhaalt, hoogstens om de vier seconden
let toetT = -9; const toet = () => { const v = player.gear && player.gear.vorm; if (!v || v === 'vorm0' || Math.abs(raceT - toetT) < 4) return; toetT = raceT; snd.ev('toet:' + v); };
// De garage (23 dec): de gekke sleeën onder elkaar. Tik je er een aan, dan zit je er meteen op in het voorbeeld; heb je hem al, dan rijd je er ook mee.
// Kopen gaat met de ene knop onderaan (twee tikken, een kind tikt snel mis).
let koopZeker = '';
// De tabs TRICKS en SPOOR: dezelfde kaartjes, maar je opent ze met kristallen (kristal.js). Tikken toont ze meteen in het voorbeeld; heb je ze, dan rijd je er ook mee.
const KRTAB = { truc: t('TRICKS'), spoor: t('SPOOR') }; let krPas = '';
const krNu = () => KR.vind(krPas) || (shopCat === 'truc' ? KR.gekozenTruc() : KR.gekozenSpoor());
function krisDraw() {
  const n = KR.totaal(), l = shopCat === 'truc' ? KR.TRICKS : KR.SPOREN, aan = shopCat === 'truc' ? KR.gekozenTruc() : KR.gekozenSpoor(), nu = krNu(), g = $('shGrid'), y = g.scrollTop;
  g.innerHTML = l.map((x) => {
    const heb = KR.open(x, n), on = aan === x, pr = on ? `<span class="pr aan">${t('IN GEBRUIK')}</span>` : heb ? `<span class="pr van">${t('VAN JOU')}</span>` : `<span class="pr">${KR.KRIS}${x.n}</span>`;
    return `<div class="shCard${on ? ' on' : ''}${heb ? '' : ' nog'}${!on && nu === x ? ' pas' : ''}" data-kr="${x.id}" role="button" tabindex="0" aria-label="${esc(x.naam)}"><div class="pic">${krisBeeld(x)}</div><b>${esc(x.naam)}</b>${pr}</div>`;
  }).join(''); g.scrollTop = y;
  const k = $('shKoop'), wil = nu && !KR.open(nu, n); k.classList.toggle('hide', !wil); k.classList.remove('nee'); k.classList.toggle('baas', !!wil); if (wil) k.innerHTML = KR.KRIS + t(nu.n - n === 1 ? 'nog 1 kristal' : 'nog {0} kristallen', nu.n - n);
}
const krisToon = () => { if (!prev) return; const kr = mkMode === 'shop' && KRTAB[shopCat], nu = kr ? krNu() : null; prev.truc(kr && shopCat === 'truc' ? nu.id : ''); prev.spoor(kr && shopCat === 'spoor' ? nu : null); };
function krisTik(id) {   // het spoor dat je al aanhebt nog eens aantikken: uit
  const x = KR.vind(id), heb = KR.open(x), uit = heb && x.soort === 'spoor' && KR.gekozenSpoor() === x; krPas = uit ? '' : id; snd.ev(x.soort === 'truc' ? 'jump' : 'hop');
  if (uit) KR.spoorUit(); else if (heb) KR.kies(x); if (heb) { spoorAan(); if (net) net.rename(); menu.teken(); } krisDraw(); krisToon();
}
function trucOpen(soort) { shopCat = soort === 'spoor' ? 'spoor' : 'truc'; krPas = ''; openMaker(false, true); }
function garageDraw(base) {
  const nu = (mkTry && mkTry.vorm) || shop.a.vorm, g = $('shGrid'), y = g.scrollTop;
  const nuExp = week().exp, teWinnen = [...ITEMS.filter((i) => i.exp === nuExp), ...ITEMS.filter((i) => i.samen), ...ITEMS.filter((i) => i.baas), ...ITEMS.filter((i) => i.exp && i.exp !== nuExp)], rij = ITEMS.filter((i) => i.cat === 'vorm' && !wintJe(i)).flatMap((i, k) => (k % 3 === 2 && teWinnen.length ? [i, teWinnen.shift()] : [i])).concat(teWinnen);   // de sleeën van de bazen en de expedities tussen die uit de winkel; die van deze week eerst
  g.innerHTML = rij.map((i) => {
    const on = shop.a.vorm === i.id, has = owns(shop, i.id), pr = !has && i.baas ? `<span class="pr baas"><img src="${ASSETS}bazen/${i.baas}-lach.webp" alt="">${t('BAAS')}</span>` : !has && i.exp ? `<span class="pr baas xp"><img src="${ASSETS}bazen/${EXPEDITIES[i.exp].wie}-lach.webp" alt="">${t('EXPEDITIE')}</span>` : !has && i.samen ? `<span class="pr baas"><img src="${ASSETS}kist/3.webp" alt="">${t('SAMEN')}</span>` : on ? `<span class="pr aan">${t('IN GEBRUIK')}</span>` : has ? `<span class="pr van">${t('VAN JOU')}</span>` : `<span class="pr${shop.p >= i.prijs ? ' kan' : ''}">${COIN}${i.prijs}</span>`;
    return `<div class="shCard${on ? ' on' : ''}${has ? '' : ' nog'}${!on && nu === i.id ? ' pas' : ''}" data-id="${i.id}" role="button" tabindex="0" aria-label="${i.naam}"><div class="pic"><img src="${base}${i.beeld || i.id}.webp" alt="" loading="lazy" draggable="false"></div><b>${i.naam}</b>${pr}</div>`;
  }).join(''); g.scrollTop = y; koopKnop(); lsSet('sleerace.winkelzag', String(shop.p)); chipStip();   // gezien: het bolletje komt pas terug als er een duurdere in zicht komt
}
function koopKnop() {
  const k = $('shKoop'), it = item((mkTry && mkTry.vorm) || shop.a.vorm), wil = shopCat === 'vorm' && mkMode === 'shop' && it && !owns(shop, it.id), kan = wil && shop.p >= it.prijs;
  k.classList.toggle('hide', !wil); k.classList.toggle('baas', !!(wil && wintJe(it))); if (!wil) return; k.classList.toggle('nee', !kan);
  if (it.baas) { k.innerHTML = `<img src="${ASSETS}bazen/${it.baas}-boos.webp" alt="">` + t('VERSLA DE BAAS!'); return; }   // niet te koop: je wint hem van de baas
  if (it.samen) { k.innerHTML = `<img src="${ASSETS}kist/3.webp" alt="">` + t('NAAR DE KIST!'); return; }
  if (it.exp) { k.innerHTML = `<img src="${ASSETS}bazen/${EXPEDITIES[it.exp].wie}-lach.webp" alt="">` + t(week().exp === it.exp ? 'NAAR DE EXPEDITIE!' : 'KOMT LATER TERUG!'); return; }
  k.innerHTML = !kan ? COIN + t('nog {0}', it.prijs - shop.p) : koopZeker === it.id ? t('ZEKER?') + ' ' + COIN + it.prijs : t('KOPEN') + ' ' + COIN + it.prijs;
}
function garageTik(it) {
  koopZeker = ''; mkTry.vorm = it.id; snd.ev(it.id === 'vorm0' ? 'hop' : 'toet:' + it.id); if (owns(shop, it.id) && shop.a.vorm !== it.id && wear(shop, it.id)) { shopApply(); shopSave(); }
  if (prev) { prev.setGear(mkTry); prev.focus('vorm', false); } shopDraw();
}
$('shKoop').addEventListener('click', () => {
  if (KRTAB[shopCat]) { $('mkOk').click(); if (acMode || ONLINE) return; if (state === 'end') naarMenu('vrij'); else hubSet('vrij'); return; }   // kristallen vind je in VRIJ
  const it = item(mkTry && mkTry.vorm); if (!it || owns(shop, it.id)) return;
  if (it.baas) { $('mkOk').click(); if (acMode || ONLINE) return; if (state === 'end') naarMenu('race'); kaart.open(BAZEN[it.baas].piste); return; }
  if (it.samen) { $('mkOk').click(); if (acMode || ONLINE) return; if (state === 'end') naarMenu('samen'); else hubSet('samen'); return; }
  if (it.exp) { if (week().exp !== it.exp) { snd.ev('brakeEmpty'); return; } $('mkOk').click(); if (acMode || ONLINE) return; if (state === 'end') naarMenu('race'); keuze.race = expNu(); hubSet('race'); return; }
  if (shop.p < it.prijs) { snd.ev('brakeEmpty'); return; }
  if (koopZeker !== it.id) { koopZeker = it.id; koopKnop(); return; }
  koopZeker = ''; if (buy(shop, it.id)) { tel.dag('doe.koop'); shopApply(); shopSave(); mkTry = { ...shop.a }; snd.ev('starline'); hap.ask('goed'); shopDraw(); if (prev) { prev.setGear(mkTry); if (prev.juich) prev.juich(); } }
});
// De winkel zit sinds 16 dec in Mijn sleeër (Andy: "In my sledder zou ook de shop moeten komen"): de puntenknop opent dat scherm op de winkel.
// slee = de gekke slee waar je meteen op wil zitten (van het eindscherm, of via het bolletje op je gezicht)
function shopOpen(slee) {
  if (slee) { shopCat = 'vorm'; openMaker(false, true); $('shMsg').textContent = ''; if (prev) prev.focus('vorm', true); garageTik(item(slee)); const k = $('shGrid').querySelector('[data-id="' + slee + '"]'); if (k) k.scrollIntoView({ block: 'center' }); return; }
  if (KRTAB[shopCat]) shopCat = 'vorm'; openMaker(false, true); $('shMsg').textContent = t('Tik op een onderdeel om het te passen. Je draagt er één per soort.'); if (prev) prev.focus(shopCat, true); }
$('shGrid').addEventListener('click', (e) => {
  const b = e.target.closest('button'), card = e.target.closest('.shCard'); if (card && card.dataset.kr) { krisTik(card.dataset.kr); return; }
  // passen: tik op een kaart en je sleeër draagt het meteen in het voorbeeld, ook als je het nog niet hebt (kopen blijft een eigen knop)
  if (card && mkTry && item(card.dataset.id) && !(b && (b.dataset.buy || b.dataset.wear))) {
    const it = item(card.dataset.id); if (it.cat === 'vorm') { garageTik(it); return; } mkTry[it.cat] = it.id; if (prev) { prev.setGear(mkTry); prev.focus(it.cat, true); }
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
$('resMunt').addEventListener('click', () => shopOpen($('resMunt').dataset.slee));

// ---- kampioenschap: kiezen, balk op het startscherm, stand na elke race
const racerName = (id) => (W.baas && String(id) !== String(player.id) ? W.name : String(id) === String(player.id) ? (me ? me.naam : lsGetN('sleerace.naam') || 'Jij') : BK.BOT_NAMES[(Number(id) - 1) % BK.BOT_NAMES.length] || 'Slee');
function lsGetN(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
const MEDAL = (pos, big) => { const c = ['#ffc928', '#cfd8e3', '#d98a4e'][pos]; return `<svg class="medal${big ? ' big' : ''}" viewBox="0 0 40 48" aria-hidden="true"><path d="M10 0h8l4 14-6 4zM30 0h-8l-4 14 6 4z" fill="#e5352b"/><circle cx="20" cy="30" r="15" fill="${c}" stroke="#16202e" stroke-width="2.5"/><text x="20" y="36" text-anchor="middle" font-size="16" font-weight="900" fill="#16202e">${pos + 1}</text></svg>`; };
let cupNa = '';   // na de laatste race: naar welke beker de grote knop je brengt
function cupFinish(pts) {
  const order = (R.order || R.racers).map((r) => String(r.id));
  CUP = BK.scoreRace(CUP, order);
  const st = BK.standings(CUP), meId = String(player.id), myPos = st.findIndex(([id]) => id === meId), last = CUP.i >= BK.lengte(CUP.cup);
  eindPlaats(place); $('resDoel').classList.add('hide'); $('resTime').textContent = fmtTime(player.time); $('eDoek').textContent = BK.cup(CUP.cup).naam;
  eindRegel(t('Race {0} van {1}', CUP.i, BK.lengte(CUP.cup))); let geld = pts ? pts.total : 0; cupNa = '';
  if (last) {   // de eindstand: goud, zilver, brons of gewoon je plaats
    const c = BK.cup(CUP.cup), nxt = BK.BERGEN[BK.BERGEN.indexOf(c) + 1], dicht = !!nxt && BK.BERGEN.includes(c) && !BK.cupOpen(nxt.id), pos = BK.finishCup(CUP, meId);
    $('resTime').classList.add('hide'); if (pos === 0) { const nm = prijs.geef('beker'); if (nm) prijsUi([nm]); }
    if (pos >= 0 && pos < 3) { earn(BK.TROPHY_BONUS[pos]); geld += BK.TROPHY_BONUS[pos]; eindKop(BK.TROPHY[pos].toUpperCase() + '!'); $('resMed').innerHTML = `<img class="resBek" src="${bekerBeeld(c.id, pos)}" alt="">`; $('resMed').classList.remove('hide'); if (dicht && BK.cupOpen(nxt.id)) pil(TROF + t('De beker van de {0} is open!', nxt.naam)); snd.ev('finish'); party(pos === 0 ? 70 : 40); hap.ask('goed'); }
    else eindPlaats(pos + 1);
    eindRegel(pos < 3 ? t('Eindstand') : t('De eerste drie winnen een beker'));
    if (pos >= 0 && dicht && BK.cupOpen(nxt.id)) cupNa = nxt.id; else if (pos === 0) { const los = BK.CUPS.filter((x) => BK.cupOpen(x.id) && BK.best()[x.id] !== 0), na = los.find((x) => BK.CUPS.indexOf(x) > BK.CUPS.indexOf(c)) || los[0]; cupNa = na ? na.id : ''; }   // de volgende beker die je nog niet in het goud hebt
  }
  const show = st.slice(0, 5); if (myPos >= 5) show[4] = st[myPos];
  const lastPts = Object.fromEntries(CUP.last.map(([id, , p]) => [id, p]));
  $('resPts').innerHTML = '<div class="stand">' + show.map(([id, n]) => `<div class="${id === meId ? 'me' : ''}"><span>${st.findIndex(([x]) => x === id) + 1}</span><b>${esc(racerName(id))}</b><em>+${lastPts[id] || 0}</em><i>${n}</i></div>`).join('') + '</div>';
  if (geld) munt(geld);
  $('again').classList.add('hide'); $('menu').classList.toggle('hide', last); $('cupNext').classList.remove('hide');
  $('cupNext').textContent = last ? t(cupNa ? 'VOLGENDE BEKER' : 'KLAAR') : t('VOLGENDE RACE');
  if (last) cupVerder();
  eindToon();
}
// Na de laatste race wijst de grote knop verder (25 dec): eerst de baas van deze berg, als je die nog niet zag. Anders de volgende beker, en is die er niet, de volgende nieuwe piste van
// je pad. Eerst stond er enkel KLAAR en begon dezelfde beker opnieuw: wie altijd op de grote knop drukt, reed dagenlang dezelfde zes pistes.
function cupVerder() {
  const c = BK.bergVan(PISTE); BK.stop(); CUP = null;
  if (c && BK.baasOpen(c) && !BK.baasWinst(c.id) && !BK.baasVerloren(c.id)) { baasKnop(c); setTimeout(() => { if (state === 'end' && naEind === BAZEN[c.id].piste) snd.ev('baas:intro'); }, 1800); } else if (!cupNa) verderKnop(false);
  if (!naEind) return; HUB = menu.mode = 'race';   // de beker is klaar: je bent terug op je pad, ook met de knop naar huis
  for (const k of ['cupNext', 'againR']) $(k).classList.add('hide'); $('menu').classList.remove('hide');
}
let rijNr = 0;   // telt elke rij() en elke stap terug naar het menu: een rit die nog laadt, start niet meer als je intussen naar huis ging
$('cupNext').addEventListener('click', () => {
  if (CUP && CUP.i < BK.lengte(CUP.cup)) { rij(BK.expected(CUP)); return; }   // de volgende race van de beker: meteen
  BK.stop(); CUP = null; if (cupNa) keuze.beker = cupNa; cupNa = ''; naarMenu('beker');
});
// terug naar het startscherm
function naarMenu(m) {
  if (ONLINE) { toRoom(); return; } baasH.stop(); expH.stop();
  rijNr++; $('endScr').classList.remove('laadt'); $('banner').classList.remove('show'); $('endScr').classList.add('hide'); $('startScr').classList.remove('hide'); $('konf').textContent = ''; state = 'menu'; if (!bouwt) { gridRace(R); view.resetCamera(); }
  hubSet(m || HUB); dagKnop(); if (versWacht) vers();
}
// naar een piste en meteen starten: staat de wereld er al, dan zonder tussenstap
async function naarWereld(id, vr = false) {
  if (id !== PISTE || vr !== VRIJP || bouwt) { menu.wacht(true); $('go').disabled = true; $('startScr').classList.add('vertrek'); const ok = await wissel(id, vr); $('startScr').classList.remove('vertrek'); menu.wacht(false); if (!ok) return false; }
  $('go').disabled = false; return true;
}
// (23 dec, Andy vast na race 2 van de Woestijnbeker) De volgende piste wordt gebouwd terwijl het eindscherm blijft staan; op een iPhone duurt dat
// soms seconden en zag je niets gebeuren. Nu draait er een wieltje op de knop, en lukt het na 20 s nog niet, dan kan je opnieuw tikken of naar huis.
async function rij(id, vr = false) {
  const eind = !$('endScr').classList.contains('hide'), nr = ++rijNr; if (eind) { $('endScr').classList.add('laadt'); setTimeout(() => { if (nr === rijNr) $('endScr').classList.remove('laadt'); }, 20000); }
  let ok = false; try { ok = await naarWereld(id, vr); } catch (e) { console.error('rij:', e); }
  if (nr !== rijNr) return; $('endScr').classList.remove('laadt'); if (ok) start();
}

// ---- pauze (15 dec 2026): knop rechtsboven tijdens de race. Solo staat alles stil; online loopt de race door.
let held = false, pbWas = false;
function pauseOpen(on) {
  if (on && state !== 'race' && state !== 'count') return;
  held = on && !ONLINE; $('pausePop').classList.toggle('hide', !on); if (on) vrijPauze();
  $('psAgain').classList.toggle('hide', ONLINE); $('psNote').textContent = ONLINE ? t('De race loopt door!') : CUP ? t('Race {0} van {1}', CUP.i + 1, BK.lengte(CUP.cup)) : '';
}
$('pauseBtn').addEventListener('click', () => pauseOpen(true));
$('psGo').addEventListener('click', () => pauseOpen(false));
$('psAgain').addEventListener('click', () => { pauseOpen(false); start(); });
$('psStop').addEventListener('click', () => {
  pauseOpen(false); coach.stop(); klus.stop(); vrijPay(); if (CUP && !CUP.i) { BK.stop(); CUP = null; } naarMenu();
});
document.addEventListener('visibilitychange', () => { if (document.hidden && !ONLINE && (state === 'race' || state === 'count')) pauseOpen(true); });   // app naar de achtergrond: pauze

function start() {
  menu.recht(); if (ONLINE) resOff();
  if (ONLINE) setBots(raceHost === net.id ? Math.max(0, FIELD - 1 - remotes.size) : bots.some((b) => !b.remote) ? 0 : bots.length, raceHost === net.id);
  R.baasVerloren = W.baas ? (W.exp ? expHulp(PISTE) : BK.baasVerloren(W.baas)) : 0; R.exp = W.exp ? expStart(W, expHulp(PISTE)) : null; gridRace(R);
  // online: de computer-sleeën van de starter staan in rijen van drie net achter en net voor de mensen
  if (ONLINE) bots.forEach((b, k) => { if (b.remote) return; const row = Math.floor(k / 3), n = Math.floor(row / 2) + 1; b.s = W.sStart + (row % 2 ? 5 : -5) * n; b.d = [0, -4, 4][k % 3]; b.prog = b.s; b.delay = 0.1 * n; });
  if (ONLINE) { const ids = [net.id, ...remotes.keys()].sort(); player.s = W.sStart; player.d = [-2, 2, 0, -4, 4, -5.5, 5.5][ids.indexOf(net.id) % 7]; player.delay = 0; }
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
  $('konf').textContent = ''; view.resetCamera(); usedShort = false; raceT = 0; nTricks = 0; nSlides = 0; steenN = 0; steenT = -9; if (W.kast) W.kast.n = 0;
  state = 'count'; countT = 3; hap.reset(); hapN = 0; verseMunten(W); goudN = goudRij = 0; goudT = -9; goudUi(); samen.start(W);
  view.warm();   // tijdens het aftellen alle shaders klaarzetten: wat tijdens de race voor het eerst in beeld komt, hapert dan niet meer
  R.easy = !ONLINE && !W.arena && !W.laatst && !W.exp && coach.first();   // de allereerste solorace: tegenstanders op traag, alleen die ene keer
  R.hard = !!CUP && !!BK.cup(CUP.cup).snel;   // Sterrenbeker: altijd tegen de snelste sleeën, wat je ook instelde
  R.mild = sterRit() ? PAD.mild(PISTE, totalStars()) : 0;   // de eerste sterren gaan vlot, en wie blijft hangen krijgt stilletjes hulp (pad.js)
  laatK = 0; if (W.baas) { coach.stop(); baasH.start(); } else if (W.exp) { coach.stop(); R.exp.kleur = EXPEDITIES[W.exp.exp].kleur; expH.start(R.exp); } else if (W.laatst) coach.stop(); else coach.start();   // tips op het moment zelf (coach.js); tijdens het aftellen de raketstart. Bij een baas geeft baashud.js de wenken
  klus.start(!auto && !W.free && !W.arena && !W.laatst && !W.exp && !VRIJP && DAG.doelPiste() === PISTE); krisUi(); if (!auto && dagMag()) dagTel.start(); { const solo = !auto && !W.free && !VRIJP && !W.arena && !W.laatst && !W.exp && !ONLINE && !DUEL; raket = solo && DAG.bonusGebruik('raket'); startItem = solo ? ['ster', 'schild'].find((k) => DAG.bonusGebruik(k)) || '' : ''; }   // gewonnen aan het rad; nooit tegen een vriend, daar is het eerlijk
  if (vrij) { vrijPay(); vrij.start(!auto); if (!auto) vrijKaart(true); }
  if (!auto && !VRIJP && !W.exp) prijs.start(); else prijs.einde({});   // een rit van de stuurautomaat telt niet
  val.nieuw(); eerst(false); krisRit = 0; krisNieuw = []; muntVoor = shop.p; muntN = 0;
  if (VRIJP) { for (const q of R.stars) if (KR.heeft(PISTE, q.nr)) q.got = true; if (R.stars.some((q) => !q.got)) hud.doe(t('Zoek de kristallen!'), 11); else hud.klein(t('Alles gevonden: geniet van de rit'), 2.8, 'go'); }   // de regel blijft staan tot je er een vindt, of elf seconden
  spookEnd = null; autoRace = auto; if (spook) spook.start(!CUP && !auto && !W.exp && S.spook && (!W.baas || !!DUEL), !auto && !W.exp);   // in een beker rijdt hij niet mee, maar je rit telt wel
  $('startScr').classList.add('hide'); $('endScr').classList.add('hide');
}
// persoonlijke records per piste (alleen solo, alleen zelf gereden): sleerace.records2 = { piste: seconden }. De oude sleerace.records (vóór de
// voetslip met niveaus, 22 dec) blijven op het toestel staan maar tellen niet meer: die tijden zijn niet te vergelijken.
// 22 dec: de Blauwe Boostbaan is hertekend tot achtbaan, dus een oude tijd zegt daar niets meer: één keer wissen (dat je ze al reed, blijft staan)
// 22 dec: elke piste kreeg een nieuwe opening (en de Boostbaan werd een achtbaan): oude tijden zijn niet te vergelijken, dus één keer leegmaken. Wat je uitreed, blijft open.
// Versie 2 (22 dec avond): alle pistes hertekend, op de Boostbaan en de massastart na; hun tijden blijven staan.
try { const v = localStorage.getItem('sleerace.openingen'); if (v !== '2') { const o = JSON.parse(localStorage.getItem('sleerace.records2') || '{}'), n = {}; for (const id in o) { BK.rijd(id); if (v === '1' && (id === 'boost' || id === 'massa')) n[id] = o[id]; } localStorage.setItem('sleerace.records2', JSON.stringify(n)); localStorage.setItem('sleerace.openingen', '2'); } } catch (e) { /* geen opslag */ }
try { const oud = dagId().slice(0, 7), houd = new Set(DU.alle().map((d) => d.p)); for (const k of Object.keys(localStorage)) { const p = k.startsWith('sleerace.spook.') ? k.slice(15) : ''; if (isDag(p) && p.slice(0, 7) !== oud && !houd.has(p)) localStorage.removeItem(k); } } catch (e) { /* geen opslag */ }   // ritten van vorige dagpistes, tenzij er nog een uitdaging op loopt
const records = () => { try { return JSON.parse(localStorage.getItem('sleerace.records2')) || {}; } catch (e) { return {}; } };
// telt deze rit voor sterren? Een gewone race op een gewone of gouden piste, ook tegen de rit van een vriend; niet in een beker, een kamer, vrij of bij een baas
const sterRit = () => !auto && !ONLINE && !CUP && !VRIJP && !W.baas && !W.exp && LADDER.LADDERS.includes(gewoon(PISTE)) && (isGoud(PISTE) || !TRACKS[PISTE].virtueel);
// met deze sterren gingen er nieuwe kleuren open voor je sleeër
function sterKleur(s) { const st = totalStars(); for (const [n, parts] of STAR_STEPS) if (st >= n && st - s.nieuw.length < n) pil(STAR(true) + (parts.length > 1 ? t('Nieuwe kleuren voor je {0} en {1}!', ...parts.map((k) => LABEL[k].toLowerCase())) : t('Nieuwe kleuren voor je {0}!', LABEL[parts[0]].toLowerCase()))); }
// iets wat over het eindscherm heen komt, zoveel ms na de finish. Wie net zijn naam intikt of een venster open heeft (de ranking, inloggen), krijgt het pas daarna
const eindBezet = () => acMode || document.activeElement === $('resNaamIn') || document.querySelector('.pop:not(.hide)');
function overEind(doe, ms) { const nr = compNr, kijk = () => { if (nr !== compNr || state !== 'end' || $('endScr').classList.contains('hide')) return; if (eindBezet()) setTimeout(kijk, 700); else doe(); }; setTimeout(kijk, ms); }
const padNieuw = () => { if (!DUEL || !DUEL.k) overEind(() => padH.nieuw(), 2900); };   // wat er opengaat, komt in beeld als de sterren er staan
// free ride op het eindscherm: wat je in deze rit haalde (goud, met een vinkje) en daaronder de drie doelen voor de volgende keer
function vrijEind(ve) {
  $('doel').classList.add('hide'); vpTot = 0; vrijKaart(false); spoorAan();
  const el = $('resDoel'); el.classList.toggle('hide', !ve.fresh.length && !ve.goudNu); el.classList.add('pil');
  el.innerHTML = ve.fresh.map((g) => `<span class="on">${VINK}${g.kort}</span>`).join(''); if (ve.goudNu) pil(TROF + t('GOUDEN SPOOR!'));
}
// wat een punt heet in dit feestspel: treffers in het sneeuwbalfeest, punten in koning en sneeuwpoppenjacht
const ptsTxt = (n) => { const [een, veel] = feestWoord(W.spel); return t('{0} ' + (n === 1 ? een : veel), n); };
// Sneeuwbalfeest, alleen gespeeld: hetzelfde podium als online, met de treffers in plaats van tijden
// de trofee van een feestspel krijg je bij je eerste overwinning (prijzen.js). Alleen zie je hem groot, in een kamer staat hij in de pil op de uitslag
let troNieuw = false;   // Laatste Slee: laatstEind() schrijft je overwinning op vóór trofee() kijkt, dus daar wordt het vooraf gevraagd
function trofee() {
  const id = W.laatst ? 'laatst' : W.massa ? 'massa' : W.arena ? W.spel || 'feest' : '', al = troNieuw; troNieuw = false; if (auto || !id || !(prijs.trofee(id) || al)) return;
  const naam = trofeeNaam(id), img = `${ASSETS}kast/${id}.webp`; if (ONLINE) { pil(`<img src="${img}" alt="">` + t('Trofee: {0}', naam)); return; }
  overEind(() => padH.moment({ doek: t('TROFEE'), naam, zin: t('Je eerste overwinning! De trofee staat in je prijzenkast.'), img, kleur: '#ff5a9e', grond: '#5b46c9', knop: t('PAK!') }), 1500);
}
const trofeeNaam = (id) => (id === 'laatst' ? t('Laatste Slee') : TRACKS[id].name);
function feestEind(pts) {
  const field = R.order, n = field.length, mine = field.indexOf(player) + 1, nm = (r) => esc(racerName(r.id)), hits = (r) => ptsTxt(r.pts | 0);
  if (mine === 1) eindKop(t('JIJ WINT!')); else eindPlaats(mine);
  if (mine > 3) { $('resTime').textContent = hits(player); $('resTime').classList.add('txt'); } if (pts) munt(pts.total);   // onder je plaats, waar in een race je tijd staat; op het podium staan je punten al
  $('uitPod').innerHTML = field.slice(0, 3).map((h, i) => `<div class="podS p${i}${h === player ? ' me' : ''}"><b>${nm(h)}</b><small>${hits(h)}</small><div class="blk">${MEDAL(i)}</div></div>`).join('');
  $('endScr').classList.add('uit', 'solo'); $('uit').classList.remove('hide');
  if (mine <= 3) party(mine === 1 ? 70 : 40);
  if (!auto && (niets(mine === 1) || mine === 1)) spelKnop();
  eindToon();
}
let naEind = '', naPad = false, pakSlee = '';   // waar de knop VOLGENDE heen gaat ('' = de volgende piste), of dat terug op je pad is (RACE), en de slee die je dan aantrekt
// (25 dec) De grote knop laat je nooit eindeloos hetzelfde doen. Haalde je drie keer na elkaar niets nieuws (geen ster, record, kristal, medaille of overwinning), dan wijst hij verder en
// wordt NOG EENS de kleine knop. In RACE telt pad.js dat per piste; voor al de rest telt dit, zolang je op dezelfde plek blijft.
let nietsP = '', nietsN = 0;
const niets = (nieuw) => { const p = PISTE + (VRIJP ? '*' : ''); if (p !== nietsP) { nietsP = p; nietsN = 0; } nietsN = nieuw ? 0 : nietsN + 1; return nietsN >= 3; };
const verderIsGroot = () => { for (const [k, uit] of [['nextP', false], ['againR', false], ['again', true], ['nextR', true]]) $(k).classList.toggle('hide', uit); };
// Het eindscherm (22 dec): je plaats of je score groot, je tijd, één regel, en dan drie sterren en drie cijfers. Meer niet.
function eindLeeg() {
  for (const id of ['resTime', 'resRec', 'resInfo', 'resPts', 'resStats', 'resMed', 'resDoel', 'resPrijs', 'uitPod', 'uitList', 'konf', 'baasUit']) $(id).textContent = '';
  whud.leeg(); padH.leeg(); $('resKris').parentNode.dataset.kop = RUST.kop; $('nextP').textContent = t('VOLGENDE PISTE'); $('nextP').classList.remove('baas'); naEind = pakSlee = ''; naPad = false; $('endScr').classList.toggle('goud', !!W.goud);
  for (const id of ['baasUit', 'eDag', 'resMed', 'resDoel', 'resPrijs', 'resMunt', 'resKris', 'duelUit', 'duelBtn', 'uit', 'uitBack', 'nextP', 'nextR', 'againR', 'cupNext', 'eKist', 'ePrijs', 'eOpdr', 'resComp']) $(id).classList.add('hide'); compNr++;
  for (const id of ['menu', 'again', 'resTime']) $(id).classList.remove('hide');
  $('resTime').className = $('resRec').className = $('resDoel').className = ''; $('resDoel').classList.add('hide'); $('endScr').classList.remove('uit', 'solo');
  $('again').textContent = RUST.nogEens; $('eDoek').textContent = VRIJP ? t('VRIJ') + ' · ' + W.name : W.free ? t('Trickrun') : W.name; $('eDoek').style.setProperty('--k', W.goud ? GOUDKL : (BK.bergVan(PISTE) || {}).kleur || '#2f7de1');
}
const eindKop = (txt) => { $('resPlace').textContent = txt; $('resPlace').className = 'lang'; };
const eindPlaats = (n) => { $('resPlace').innerHTML = n + `<sup>${ordSuf(n)}</sup>`; $('resPlace').className = n === 1 ? 'eerste' : ''; };
const eindRegel = (txt, goed) => { $('resRec').textContent = txt; $('resRec').classList.toggle('new', !!goed); };
const eindToon = () => { $('banner').classList.remove('show'); $('endScr').classList.remove('hide'); eindPas(); };
// Past alles op dit scherm? Op een kort scherm (Safari met zijn balken, een iPad) komen je plaats en je tijd naast elkaar, en wordt kleiner wat minder telt; zo hoeft niemand te scrollen
function eindPas() { const e = $('endScr'), m = e.querySelector('.eMid'), K = ['k1', 'k2', 'k3']; e.classList.remove(...K); if (e.classList.contains('hide')) return; for (const k of K) { if (m.scrollHeight <= m.clientHeight + 1) return; e.classList.add(k); } }
new MutationObserver(() => requestAnimationFrame(eindPas)).observe(document.querySelector('#endScr .buit'), { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });   // een rij die later bijkomt (kist, competitie) moet ook passen
// de weekcompetitie: elke rit geeft punten. De pil zegt hoeveel, en je nieuwe plaats zodra de server ze kent
let compNr = 0;
function compRit(o) {
  if (auto || !comp || !weekOpen()) return; const b = comp.erbij(compPunten(o)), nr = compNr, e = $('resComp'), zet = () => { e.innerHTML = chud.pil(b.n, b.was, comp.stand().plaats); e.classList.remove('hide'); };
  zet(); comp.ververs().then((ja) => { if (ja && nr === compNr) zet(); });
}
$('resComp').addEventListener('click', () => rankOpen('', 'comp')); $('ePrijs').addEventListener('click', () => prijsOpen('trofeeen'));
// munten van deze rit, en meteen waar ze voor dienen: de gekke slee die eraan komt, met wat er nog ontbreekt (25 dec)
const munt = (n) => {
  const e = $('resMunt'), d = muntDoel(shop, muntVoor); muntN = n; e.classList.toggle('hide', !n); e.classList.toggle('kan', !!d && !d.nog); e.dataset.slee = d ? d.item.id : '';
  e.innerHTML = COIN + `<b>+${n}</b>` + (d ? `<small>${d.nog ? t('nog {0} voor deze slee', d.nog) : t('genoeg voor deze slee!')}</small><img class="mD" src="${ASSETS}winkel/${d.item.id}.webp" alt="${esc(d.item.naam)}">` : RUST.muntUitleg);
};
function pil(html) { const e = $('resPrijs'); if (e.classList.contains('hide')) { e.classList.remove('hide'); e.innerHTML = html; } else e.innerHTML = html; }   // hoogstens één pil: het laatste nieuws telt
// ---- de dagelijkse laag tijdens en na een race (dag.js, stickers.js)
DAG.NAMEN.piste = (id) => (TRACKS[id] ? TRACKS[id].name : id);
const dagTel = DAG.createTeller(); let raket = false, startItem = '', dagNieuw = [];
function dagEv(ev) {
  const klaar = dagTel.ev(ev); if (klaar) { hud.klein(t('DAGOPDRACHT KLAAR!'), 1.6, 'go'); snd.ev('starline'); }
  const s = ev === 'rakel' || ev === 'rakel2' ? player.rakS : ev === 'dier' || ev === 'beuk' ? player.dierS : ev === 'veer' ? player.velS : ev === 'stuiter' || ev === 'nat' || ev === 'pluk' || ev === 'bumper' || ev === 'flip' || ev === 'kruis' || ev === 'goal' || ev === 'blij' || ev === 'onder' || ev === 'vang' || ev === 'hoos' || ev === 'til' || ev === 'dans' || ev === 'nies' || ev === 'kolk' || ev === 'laad' || ev === 'opgeladen' || ev === 'splat' || ev === 'schok' || ev === 'broed' || ev === 'draakjes' || ev === 'visje' || ev === 'buikvol' || ev === 'klapmolen' || ev === 'dyna' || ev === 'dynarij' || ev === 'helm' || ev === 'helmop' || ev === 'pof' || ev === 'popcorn' || ev === 'gong' || ev === 'gloei' || ev === 'school' ? player.dierS : ev === 'wiek' ? 'reuzemolen' : ev === 'drakendans' || ev === 'dansok' ? 'dansdraak' : ev === 'welp' ? 'welpje' : ev === 'wens' ? 'geest' : ev === 'vlot' ? player.vlotS : ev === 'avEnd' ? (W.jager === 'ren' ? 'renpaard' : W.jager) : ev === 'portaal' ? 'wormgat' : ev === 'arend' ? 'arend' : ev === 'span' ? 'husky' : ev === 'ruk' ? 'haasje' : '';
  if (s && ST.vind(s)) { dagNieuw.push(s); hud.klein(t('NIEUWE STICKER: {0}', t(ST.naamVan(s)).toUpperCase()), 1.8, 'go'); }
}
// Een dagopdracht betaalt zichzelf meteen uit; op het eindscherm staat welke het was en wat ze opbracht (23 dec, Andy: "En wat is een quest?")
const opdrachtLoon = () => { const q = DAG.opdrBetaal(); if (q) earn(q.munten); return q; };
function opdrUi(q) {
  $('eOpdr').classList.toggle('hide', !q); if (!q) return;
  $('eOpdr').innerHTML = $('sDag').querySelector('svg').outerHTML + `<b>+${q.munten}</b><small>${t(q.rijen.length === 1 ? 'Dagopdracht klaar: {0}' : 'Dagopdrachten klaar: {0}', q.rijen.map((x) => esc(x[0])).join(' · '))}${q.kist ? ' · ' + t('alle drie klaar!') : ''}</small>`;
}
const dagMag = () => PAD.vandaagOpen(dagVan());   // VANDAAG gaat open op je tweede dag (pad.js)
function eDag() { const op = dagMag() && DAG.radKlaar() > 0; $('eDag').classList.toggle('hide', !op); if (op) $('eDag').innerHTML = miniRad(DAG.radStand().rad.id) + `<b>${t('DRAAI!')}</b>` + RUST.radUitleg; }
function boekPrijs() { for (const n of ST.volleBladen()) { earn(ST.BLAD_PRIJS); meldMenu(t('Bladzijde vol: {0}! +{1}', n, ST.BLAD_PRIJS), true); } }
// opdrachten tellen en uitbetalen, je allereerste dag onthouden; staat het rad nog klaar, dan komt die knop op het eindscherm
function dagEinde() {
  const berg = BK.bergVan(beeldVan(PISTE).p), rec = records()[PISTE], uit = player.finished || !!W.arena || !!W.laatst; if (!uit) { dagTel.einde({ finished: false }); return; }
  dagTel.einde({ finished: true, place, of: R.racers.length, crashes: player.crashes, topKmh: player.topV * 3.6, jump: player.bestJump || 0, record: newRec && recWas > 0, dag: isDag(PISTE), duel: !!(spookEnd && spookEnd.duel), berg: berg && berg.id, baas: !!W.baas, reeks: W.sl ? W.sl.best : 0 });
  PAD.eersteDag(dagVan()); opdrUi(dagMag() ? opdrachtLoon() : null); eDag(); boekPrijs(); dagNieuw = [];
}
function finish() {
  if (W.laatst) return laatstEind(); if (W.exp) return expEind();
  eindLeeg(); naamUi(); baasH.stop(); samen.eind(!auto || autoZelf); const bg = !auto && !VRIJP && !W.baas && !W.arena && !W.free ? BK.bergVan(PISTE) : null, bDicht = !!bg && !BK.baasOpen(bg), eerste = !auto && !VRIJP && !W.baas && isRace(PISTE) && player.finished && (!!W.goud || !TRACKS[PISTE].virtueel) && !BK.gereden(PISTE), nieuwOpen = !auto && !VRIJP && !W.baas && isRace(PISTE) && player.finished ? pisteVrij() : '';   // uitgereden: de volgende piste van deze berg gaat open
  if (RUSTIG && !ONLINE && !CUP && !DUEL && isRace(PISTE) && volgendePiste()) {   // ging er net een piste open, dan is die de grote knop; anders is dat opnieuw
    const nu = !!nieuwOpen; $('nextP').classList.toggle('hide', !nu); $('againR').classList.toggle('hide', !nu); $('again').classList.toggle('hide', nu); $('nextR').classList.toggle('hide', nu);
  }
  if (bDicht && BK.baasOpen(bg) && !ONLINE && !CUP && !DUEL) {   // vier pistes van deze berg uitgereden: de baas daagt je uit, en dat is meteen de grote knop
    baasKnop(bg); snd.ev('baas:intro');
  }
  klus.finish(player.finished); if (VRIJP) return vrijPisteEind();
  const ve = vrij ? vrij.end(player, player.finished) : null;   // doelen in free ride: wat er in deze rit gehaald is
  newRec = false;
  if (!ONLINE && !auto && player.finished && player.time > 0) {
    const rc = records(), old = rc[PISTE];
    if (!old || player.time < old) { newRec = true; rc[PISTE] = +player.time.toFixed(2); try { localStorage.setItem('sleerace.records2', JSON.stringify(rc)); } catch (e) { /* geen opslag */ } }
    recWas = old || 0;
  }
  const ster = sterRit() && player.finished ? raceSter(PISTE, place, player.time) : null; if (ster) PAD.misTel(PISTE, ster.nieuw.length > 0);   // de drie sterren en de kroon van deze piste (doelen.js)
  let pts = auto ? null : racePoints(place);   // de stuurautomaat (tests, demo) verdient niets
  if (pts && !W.arena && newRec && recWas) { pts.rows.push([t('eigen record'), RECORD]); pts.total += RECORD; }
  if (pts && W.arena) { const rows = feestPunten(place, player.pts, W.spel).map(([s, n]) => [t(s, s.includes('plaats') ? ord(place) : player.pts), n]); pts = { rows, total: rows.reduce((a, r) => a + r[1], 0) }; }
  const nLines = W.free ? Object.values(R.lineN || {}).filter((n) => n >= 9).length : 0;   // hele slierten van 9 vlokjes
  if (pts && W.free) {   // free ride (22 dec, Andy: een ander beloningssysteem dan de races): geen winkelpunten, wel een kristal per doel en per medaille die je voor het eerst haalt
    const rows = [];
    if (ve && ve.pts) rows.push([t(ve.fresh.length === 1 ? '{0} doel gehaald' : '{0} doelen gehaald', Math.max(1, ve.fresh.length)), ve.pts]);
    // medaille (trickpunten in één rit): elke medaille betaalt één keer, de eerste keer dat je ze haalt
    const m = medalOf(player.trickPts || 0), had = Number(store('sleerace.medaille')) || 0;
    if (m > had) { for (let i = had; i < m; i++) rows.push([t('Nieuw: {0}', t(MEDALS[i].id.toUpperCase())), 1]); store('sleerace.medaille', String(m)); }
    pts = { rows, total: rows.reduce((a, r) => a + r[1], 0) }; if (pts.total) { krisRit += pts.total; earn(pts.total * KR.MUNT); krisOpen(KR.totaal() - pts.total); }
  }
  if (pts && !W.free && !VRIJP && pts.total && DAG.bonusGebruik('dubbel')) { pts.rows.push([t('DUBBELE PUNTEN'), pts.total]); pts.total *= 2; }
  if (pts && W.goud && goudN) { pts.rows.push([t('{0} munten', goudN), goudN]); pts.total += goudN; if (goudAlles()) { pts.rows.push([t('ALLE MUNTEN!'), VOL]); pts.total += VOL; } }   // een gouden piste: wat je opraapte, is van jou
  if (pts && !W.free) earn(pts.total);
  if (ve) vrijEind(ve);
  if (ster) { if (ster.munt) { earn(ster.munt); pts.total += ster.munt; } padH.eind(PISTE, ster, player.time); sterKleur(ster); padNieuw(); }
  const vast = ster ? !ster.nieuw.length && !ster.kroon && !newRec && (PAD.lees().mis[PISTE] | 0) >= 3 : isRace(PISTE) && !CUP && !DUEL && !W.baas && player.finished && niets(newRec);   // drie keer na elkaar niets nieuws gehaald
  const rond = !!ster && ster.nieuw.length > 0 && ster.nu.every(Boolean);   // je laatste ster van deze piste: hier valt niets meer te halen
  if (((eerste && !nieuwOpen) || vast || rond) && naEind === '' && RUSTIG && !ONLINE && !CUP && !DUEL) verderKnop(vast || rond, vast);
  if (!auto) dagEinde();
  compRit({ plaats: W.free ? 9 : place, uit: player.finished || !!W.arena || W.free, dag: isDag(PISTE), record: newRec && recWas > 0, treden: ster ? ster.nieuw.length + (ster.kroon ? 1 : 0) : 0, geklopt: !!(spookEnd && spookEnd.duel && spookEnd.versla), baas: !!W.baas && place === 1 });
  if (isDag(PISTE) && spook && player.finished && !auto && !ONLINE) DAGSTAND.onthoud(PISTE, spook.key, +('20' + PISTE.slice(1, 7)));   // morgen is er een uitslag
  const duels = auto ? [] : duelGereden(), prijzenNu = auto || W.arena || W.free ? [] : prijs.einde({ piste: PISTE, place, of: R.racers.length, finished: player.finished, crashes: player.crashes, topKmh: player.topV * 3.6, jump: player.bestJump || 0, short: usedShort, spook: spookEnd, alleMunten: goudAlles() });
  if (duels.length) { const n = duels.length * DUELMUNT; earn(n); pts.total += n; prijzenNu.push(...prijs.duels(duels.length)); pil(TROF + (duels.some((e) => !DUEL || e.k !== DUEL.k) ? t('{0} VERSLAGEN!', esc(duels.map((e) => e.tegen.toUpperCase()).join(', '))) + ' +' + n : t('Uitdaging gewonnen: +{0}', n))); }
  const kroon = W.goud && !auto && player.finished && BK.goudKroon(BK.bergVan(PISTE)); if (kroon) { earn(BERGPRIJS); prijzenNu.push(...prijs.bazen()); } if (!W.baas) prijsUi(prijzenNu);
  // je beste rit gaat naar de ranking; was dit niet je beste, dan kijken we enkel waar je staat
  const bord = auto || ONLINE || !spook || !player.finished ? null : spookEnd && spookEnd.nieuw ? wereld.stuur(PISTE, spook.raw()) : wereld.haal(PISTE, spook.key);
  if (W.baas) return baasEind(pts, prijzenNu);
  if (CUP && !W.arena) return cupFinish(pts);
  if (!ONLINE && place === 1) trofee();
  if (W.arena && !ONLINE) return feestEind(pts);
  if (W.free && !ONLINE) {   // free ride (trickrun, 17 dec): het eindscherm telt je trickpunten en toont je medaille; je record is je hoogste score
    const sc = player.trickPts || 0, was = Number(store('sleerace.trickrecord')) || 0, best = !auto && sc > was && sc > 0;
    if (best) store('sleerace.trickrecord', String(sc));
    eindKop(big(sc)); $('resTime').textContent = t('trickpunten'); $('resTime').classList.add('txt');
    eindRegel(best ? t('NIEUW RECORD!') : was ? t('Record: {0}', big(was)) : '', best);
    const m = medalOf(sc); $('resMed').innerHTML = [...MEDALS].map((x, i) => `<div class="${i < m ? 'on' : ''}">${MEDAL(2 - i)}<small>${big(x.min)}</small></div>`).join(''); $('resMed').classList.remove('hide');
    if (m) party(m === 3 ? 70 : 40);
    krisEind(); if (!auto && niets(best || krisRit > 0)) padKnop(); eindToon(); return;
  }
  if (ONLINE) return onlineEind(pts);
  // tegen een vriend telt wie van jullie twee de snelste was, niet je plaats tussen de computer-sleeën (25 dec: wie verloor, zag toch groot '1e')
  if (DUEL && DUEL.k && spookEnd && spookEnd.duel) { eindKop(spookEnd.versla ? t('JIJ WINT!') : t('{0} WINT!', DUEL.naam.toUpperCase())); $('resPlace').classList.toggle('eerste', spookEnd.versla); } else eindPlaats(place);
  $('resTime').textContent = fmtTime(player.time);
  if (bord && raceN() >= VANAF_RACE) whud.wereldRij(PISTE, bord);
  // één regel: het belangrijkste nieuws van deze rit
  const se = spookEnd, sa = se ? spookTxt(Math.abs(se.d)).replace('+', '') : '';
  if (se && se.duel && DUEL) eindRegel(se.versla ? t('{0} VERSLAGEN met {1}!', DUEL.naam.toUpperCase(), sa) : t('{0} achter {1}', sa, DUEL.naam), se.versla);
  else if (ster && ster.kroon) eindRegel(t('SNELLER DAN {0}!', baasBij(PISTE).naam.toUpperCase()), true);
  else if (newRec && recWas) eindRegel(t('NIEUW RECORD!') + ' −' + dec(Math.max(0.1, Math.round((recWas - player.time) * 10) / 10)) + ' s', true);
  else if (newRec) eindRegel(t('EERSTE RECORD!'), true);
  else if (records()[PISTE] && player.time - records()[PISTE] < 3) eindRegel(t('Net geen record: {0}', '+' + dec(Math.max(0.1, Math.round((player.time - records()[PISTE]) * 10) / 10)) + ' s'));
  else eindRegel('');
  duelKnop(); if (W.massa && !auto && (niets(place === 1) || place === 1)) spelKnop();
  // Andy, 17 dec: aan het einde je cijfers groot: topsnelheid, langste sprong, hoeveel je van de berg duwde (je plaats staat erboven)
  $('resStats').innerHTML = [[Math.round(player.topV * 3.6) + `<i>${t('km/u')}</i>`, t('topsnelheid')], [Math.round(player.bestJump || 0) + '<i>m</i>', t('langste sprong')], W.goud ? [goudN + `<i>/${W.munten.length}</i>`, t('munten')] : [String(player.pushOff || 0), t('weggeduwd')]].map(([v, l]) => `<div class="st"><b>${v}</b><small>${l}</small></div>`).join('');
  if (pts) munt(pts.total + (kroon ? BERGPRIJS : 0));
  if (kroon) { const b = BK.bergVan(PISTE); $('eDoek').textContent = t('GOUDEN {0}!', b.naam); pil(ICO.goud + t('Alles in het goud: +{0}', BERGPRIJS)); snd.ev('goudalles'); party(110); hap.ask('goed'); }
  eindToon();
}
// online: de uitslag voor iedereen (zie paintUit). Je blijft in de race hangen tot je zelf terug naar de kamer gaat of de starter opnieuw start.
function onlineEind(pts) {
  myPts = pts ? pts.total : 0; net.send('r', [raceNo, myPts]);
  resOn = true; resFinal = false; uitHtml = ''; $('endScr').classList.add('uit'); $('uit').classList.remove('hide'); $('uitBack').classList.remove('hide'); $('menu').classList.add('hide'); if (myPts) munt(myPts);
  paintUit(); eindToon();
}
// ---- het einde van Laatste Slee (23 dec, laatst.js): gegrepen, of als enige over. De eerste keer dat je op een berg wint, is het meest waard
const LAATST_MUNT = [100, 25];
const overleefd = (r) => Math.max(0, Math.round(r.weg ? r.wegT : R.laatst.klaar ? R.laatst.eind : raceT - (R.t0 || 0)));
function laatstEind() {
  eindLeeg(); naamUi(); const win = place === 1; troNieuw = win && !auto && prijs.trofee('laatst'); const q = auto ? { w: 0, b: 99, reeks: 0 } : laatstKlaar(PISTE, place), pts = auto ? null : racePoints(place);
  if (pts) { if (win) { const n = LAATST_MUNT[q.eerste ? 0 : 1]; pts.rows.push([t('Laatste Slee'), n]); pts.total += n; } if (DAG.bonusGebruik('dubbel')) { pts.rows.push([t('DUBBELE PUNTEN'), pts.total]); pts.total *= 2; } earn(pts.total); }
  newRec = false; if (!auto) dagEinde();
  prijsUi(auto ? [] : prijs.einde({ piste: PISTE, place, of: R.laatst.n, finished: win, crashes: player.crashes, topKmh: player.topV * 3.6, jump: player.bestJump || 0, short: usedShort }));
  compRit({ plaats: place }); if (ONLINE) return onlineEind(pts);
  if (win) eindKop(t('JIJ BLIJFT OVER!')); else eindPlaats(place); $('resTime').textContent = t('{0} tellen overleefd', overleefd(player)); $('resTime').classList.add('txt');
  eindRegel(win ? (q.reeks > 1 ? t('{0} keer op rij!', q.reeks) : q.eerste ? t('Voor het eerst op deze berg!') : '') : place === 2 ? t('Nog één slee te gaan!') : q.beter && q.b < 8 ? t('Je beste plaats tot nu toe!') : '', win || (q.beter && place < 8));
  $('resStats').innerHTML = [[Math.round(player.topV * 3.6) + `<i>${t('km/u')}</i>`, t('topsnelheid')], [Math.round(player.bestJump || 0) + '<i>m</i>', t('langste sprong')], [String(player.pushOff || 0), t('weggeduwd')]].map(([v, l]) => `<div class="st"><b>${v}</b><small>${l}</small></div>`).join('');
  if (pts) munt(pts.total); if (win) { party(90); trofee(); }
  const na = win && laatstIds().find((id, i, l) => i > l.indexOf(PISTE) && BK.pisteOpen(id)); if (na) { naEind = na; $('nextP').textContent = t('VOLGENDE BERG'); verderIsGroot(); } else if (!auto && (niets(win) || win)) spelKnop();
  eindToon();
}
// ---- het einde van een rit van een expeditie (23 dec, expeditie.js): gelukt = de volgende stap van het verhaal; mislukt = meteen opnieuw, en stilletjes wat gemakkelijker
const EXP_MUNT = [40, 5, 200];   // de eerste keer, elke keer daarna, en extra voor het hele verhaal
function expEind() {
  eindLeeg(); naamUi(); baasH.stop(); expH.stop(); const q = W.exp, X = EXPEDITIES[q.exp], E = R.exp, win = expGelukt(E, R);
  newRec = false; if (!W.baas || !win) place = 99;   // je reed alleen: dat telt niet als een gewonnen race
  const k = win && !auto ? expKlaar(PISTE) : {}; if (!win && !auto) expMis(PISTE); if (!auto) dagEinde(); compRit({ gelukt: win });
  const na = q.nr < 7 ? expId(q.exp, q.nr + 1) : '', verder = win && !!na && open(na), weg = wegHtml({ basis: ASSETS, exp: q.exp, nr: q.nr, klaar: stand(q.exp), nieuw: k.eerst ? q.nr : 0, slee: X.slee });
  eindKop(win ? t('GELUKT!') : t('NET NIET!')); $('resPlace').classList.toggle('eerste', win); $('eDoek').textContent = t(X.naam); $('eDoek').style.setProperty('--k', X.kleur); $('resTime').textContent = !win && E.n ? `${E.heb}/${E.n}` : '';
  $('baasUit').innerHTML = k.slot ? `<p class="wie"><img src="${ASSETS}bazen/${q.wie}-${q.vriend ? 'lach' : 'au'}.webp" alt="">${t(q.uit)}</p><div class="bS"><i></i><img src="${ASSETS}winkel/${X.slee}.webp" alt=""></div><b>${t('DEZE SLEE IS VAN JOU!')}</b><div class="xWeg">${weg}</div>`
    : eindHtml({ basis: ASSETS, kleur: BAZEN[q.wie].kleur, wie: q.wie, gezicht: win === q.vriend ? 'lach' : win ? 'au' : q.vriend ? 'au' : 'lach', zegt: win ? t(q.uit) : q.vriend ? t('Probeer het nog eens!') : lachZin(q.wie), weg });
  $('baasUit').className = win || q.vriend ? 'win' : 'verlies'; if (win && na && !verder) eindRegel(t('Morgen gaat het verhaal verder!'), true);
  const n = auto || !win ? 0 : k.eerst ? EXP_MUNT[0] + (k.slot ? EXP_MUNT[2] : 0) : EXP_MUNT[1]; if (n) { earn(n); munt(n); }
  if (k.slot) { winSlee(shop, X.slee); shopSave(); boekPrijs(); pakSlee = X.slee; party(110); hap.ask('goed'); setTimeout(() => { if (!$('endScr').classList.contains('hide')) snd.ev('toet:' + X.slee); }, 900); } else if (win) party(50);
  if (win) keuze.race = expNu();   // terug op het startscherm staat de volgende rit klaar
  naEind = k.slot ? naBaas(BK.BERGEN[0]) : verder ? na : 'menu'; $('nextP').textContent = t(k.slot ? 'RIJ ERMEE!' : verder ? 'VERDER' : 'KLAAR'); for (const k of ['resAcc', 'resNaam']) $(k).classList.add('hide');
  for (const [id, uit] of [['nextP', !win], ['againR', !win], ['again', win], ['nextR', true]]) $(id).classList.toggle('hide', uit);
  if (!auto && niets(win)) padKnop();   // drie keer na elkaar mislukt: eerst iets anders. Het verhaal wacht wel (de hele week)
  eindToon();
}
// ---- het einde van een gevecht met een baas (23 dec): gewonnen = zijn slee is van jou; verloren = hij lacht je uit, en je ziet hoeveel hartjes hij nog had
const BAAS_MUNT = [250, 40];   // de eerste keer, en elke keer daarna
function baasEind(pts, prijzenNu) {
  const q = BAZEN[W.baas], c = BK.cup(q.id), B = R.baas, win = player.finished && place === 1, was = BK.baasWinst(q.id), n = auto ? was : BK.baasKlaar(q.id, win), eerst = win && !was && !auto;
  eindKop(win ? t('VERSLAGEN!') : t('NET NIET!')); $('resPlace').classList.toggle('eerste', win); $('resTime').textContent = win ? fmtTime(player.time) : '';
  if (win && newRec && recWas) eindRegel(t('NIEUW RECORD!') + ' −' + dec(Math.max(0.1, Math.round((recWas - player.time) * 10) / 10)) + ' s', true);
  const kop = (g) => `<div class="bK" style="--k:${q.kleur}"><img src="${ASSETS}bazen/${q.id}-${g}.webp" alt=""></div>`;
  $('baasUit').innerHTML = eerst ? `<div class="bS"><i></i><img src="${ASSETS}winkel/${q.slee}.webp" alt=""></div><b>${t(q.vrouw ? 'HAAR SLEE IS VAN JOU!' : 'ZIJN SLEE IS VAN JOU!')}</b>`
    : win ? kop('au') + `<b>${t(n === 1 ? '1 keer verslagen' : '{0} keer verslagen', n)}</b>` : `<p>${baasH.zin('lach')}</p>` + kop('lach') + `<div class="bHs">${baasH.hartjes(B.hart)}</div>`;
  $('baasUit').className = win ? 'win' : 'verlies';
  let geld = pts ? pts.total : 0; if (!auto) { const extra = B.muntN * MUNT + (win ? BAAS_MUNT[eerst ? 0 : 1] : 0); if (extra) earn(extra); geld += extra; }
  if (geld) munt(geld); prijsUi(win && !auto ? [...prijzenNu, ...prijs.bazen()] : prijzenNu);
  if (eerst) {   // zijn slee staat vanaf nu in je garage, en zijn sticker in je boek
    winSlee(shop, q.slee); shopSave(); ST.vind(q.piste); boekPrijs(); pakSlee = q.slee; pil(ICO.goud + t('De gouden pistes zijn open!')); goudTeken(); party(90); hap.ask('goed'); setTimeout(() => { if (!$('endScr').classList.contains('hide')) snd.ev('toet:' + q.slee); }, 900);
  } else if (win) party(50);
  const later = !win && !auto && BK.baasVerloren(q.id) >= 3 && !!naBaas(c), groot = eerst || later;   // drie keer na elkaar verloren: rijd eerst verder. Hij wacht wel, en is dan wat trager (baas.js)
  naEind = naBaas(c); duelKnop(); for (const k of ['resAcc', 'resNaam']) $(k).classList.add('hide'); $('nextP').textContent = t(later ? 'VOLGENDE PISTE' : 'RIJ ERMEE!');
  for (const [k, uit] of [['nextP', !groot], ['againR', !groot], ['again', groot], ['nextR', groot]]) $(k).classList.toggle('hide', uit);
  eindToon();
}
// waar je na een baas heen gaat: wat je op deze berg nog niet reed, dan de volgende berg, dan het goud
const naBaas = (c) => BK.volgendPad(c.pistes[0]) || BK.volgendeSter('') || c.pistes[0];
// een slee die je won maar die op dit toestel nog niet in de garage staat (een ouder toestel kende ze nog niet)
function baasSleeen() { let n = 0; for (const b in BAZEN) if (BK.baasWinst(b) && winSlee(shop, BAZEN[b].slee)) n++; for (const e of expAlles()) if (winSlee(shop, EXPEDITIES[e].slee)) n++; if (n) shopSave(); }
// ---- bergen en freeride (22 dec)
// een piste voor het eerst uitgereden: geeft de piste terug die daardoor opengaat ('' = geen)
function pisteVrij() { if (W.goud) BK.rijd(PISTE); if (TRACKS[PISTE].virtueel) return ''; const dicht = BK.PISTES.filter((p) => !BK.pisteOpen(p)); BK.rijd(PISTE); return dicht.find((p) => BK.pisteOpen(p)) || ''; }
const volgendePiste = () => { const L = W.goud ? BK.gouden() : BK.PISTES, l = L.filter((p) => p !== PISTE && BK.pisteOpen(p)), k = L.indexOf(PISTE); return (k >= 0 && l.find((p) => L.indexOf(p) > k)) || BK.volgendPad(PISTE) || BK.volgendeSter(PISTE) || l[0] || ''; };
// de baas van deze berg daagt je uit: dat is dan de grote knop
function baasKnop(c) {
  const q = BAZEN[c.id]; naEind = q.piste; $('nextP').innerHTML = `<img src="${ASSETS}bazen/${q.id}-boos.webp" alt="">` + t('NAAR DE BAAS!'); $('nextP').classList.add('baas'); $('eDoek').textContent = t('{0} daagt je uit!', q.naam); $('eDoek').style.setProperty('--k', '#e5352b');
  verderIsGroot();
}
// Voor het eerst uitgereden, en op deze berg ging er niets meer open (de laatste piste, of de volgende reed je al)? Dan gaat de grote knop naar de volgende nieuwe piste van je pad
// (25 dec: na de laatste piste van een berg stond er OPNIEUW, terwijl er een nieuwe berg open was). Wie vast zit (drie keer geen nieuwe ster en geen record), krijgt een andere piste
// voorgesteld: een nieuwe, of die met de minste sterren (ook wie hier net zijn laatste ster haalde). OPNIEUW blijft de kleine knop ernaast.
// Zijn alle gewone pistes gereden, dan gaat het pad verder in het goud (BK.volgendPad): wie alles had, werd heen en weer gestuurd tussen twee pistes, terwijl er honderd gouden klaarlagen.
function verderKnop(ook, vast = ook) {
  const na = BK.volgendPad(PISTE) || (ook ? BK.volgendeSter(PISTE) : ''), hier = BK.bergVan(PISTE), daar = BK.bergVan(na), goud = isGoud(na);
  if (!vast && !W.goud && !CUP && hier && daar !== hier && BK.baasOpen(hier) && !BK.baasWinst(hier.id)) { baasKnop(hier); snd.ev('baas:intro'); return; }   // de hele berg uitgereden, maar zijn baas staat er nog
  if (!na) return; naEind = na; $('nextP').textContent = t(goud && !W.goud ? 'GOUDEN PISTE' : hier && goud === !!W.goud && BK.BERGEN.indexOf(daar) > BK.BERGEN.indexOf(hier) ? 'VOLGENDE BERG' : 'VOLGENDE PISTE'); verderIsGroot();
}
// van VRIJ of FEEST terug naar je pad: de volgende nieuwe piste, of die met de minste sterren
function padKnop() { const na = BK.volgendPad('') || BK.volgendeSter(''); if (!na) return; naEind = na; naPad = true; $('nextP').textContent = t(isGoud(na) ? 'GOUDEN PISTE' : 'VOLGENDE PISTE'); verderIsGroot(); }
// het volgende spel van FEEST: het eerste dat je nog niet won, en won je ze allemaal, gewoon het volgende. Laatste Slee telt als één spel, op de verste berg die open is
function spelKnop() {
  const l = ['laatst', ...TRACK_IDS.filter(isFeest)], i = l.indexOf(W.laatst ? 'laatst' : PISTE), rij = [...l.slice(i + 1), ...l.slice(0, i)], won = prijs.trofeeen().filter((x) => x.op).map((x) => x.id), id = rij.find((x) => !won.includes(x)) || rij[0];
  naEind = id === 'laatst' ? laatstIds().filter(open).pop() : id; $('nextP').textContent = t('VOLGEND SPEL'); verderIsGroot();
}
// ---- kristallen (kristal.js): elk nieuw kristal is vijf munten, en om de tien krijg je een trick of een spoor. Wat net openging, staat meteen aan.
let krisRit = 0, krisNieuw = [];   // van deze rit: hoeveel nieuwe kristallen, en wat ze openden
const krisBeeld = (x) => (x.soort === 'truc' ? `<img class="tk" src="${ASSETS}trucs/${x.id}.webp" alt="" draggable="false">` : `<span class="tk sp${x.vorm ? '' : ' kaal'}" style="--g:linear-gradient(90deg,transparent,${x.kl.map(kleurHex).join(',')})"><i></i><i></i>${x.vorm ? vlokSvg(x.vorm).repeat(3) : ''}</span>`);
const kleurHex = (c) => '#' + c.toString(16).padStart(6, '0');
function krisOpen(voor) {   // wat er sinds `voor` kristallen openging
  const l = KR.erbij(voor); for (const x of l) KR.kies(x); if (!l.length) return null;
  krisNieuw.push(...l); PAD.zag('truc'); spoorAan(); if (net) net.rename(); return l[l.length - 1];
}
const krisRoep = (x) => groot(t(x.soort === 'truc' ? 'NIEUWE TRICK!' : 'NIEUW SPOOR!'), 1.8, 'go', x.naam);
function krisPak() {
  const q = R.stars[R.lastStar]; if (!q || auto) return;
  const voor = KR.totaal(); if (!KR.pak(PISTE, q.nr)) return; krisRit++; earn(KR.MUNT); krisUi(); hud.doe(''); hap.ask('goed');
  const x = krisOpen(voor); if (x) krisRoep(x); else hud.klein(t('KRISTAL {0} van {1}', KR.aantal(PISTE), KR.PER), 1.4, 'go');
}
// de vijf kristallen aan de bosrand van de kom: ze liggen er elke rit (een doel telt ze per rit), en elk kristal telt één keer mee
function komKris() {
  const q = R.stars[R.lastStar], voor = KR.totaal(), vers = q && !auto && KR.pak(PISTE, q.nr); if (vers) { krisRit++; earn(KR.MUNT); }
  const x = vers && krisOpen(voor); if (x) krisRoep(x); else hud.banner(t('KRISTAL!'), 0.9, 'go', vers ? t('{0} van {1}', KR.aantal(PISTE), W.stars.filter((k) => k.big).length) : '');
}
// op het eindscherm: de munten van deze rit, en wat er openging of hoe ver het volgende nog is. Tikken = kiezen in Mijn sleeër
function krisEind() {
  const n = KR.totaal(), v = KR.volgend(n), nieuw = krisNieuw[krisNieuw.length - 1], toon = nieuw || v, was = [...KR.LADDER].reverse().find((x) => n >= x.n).n, e = $('resKris');
  munt(krisRit * KR.MUNT); e.parentNode.dataset.kop = krisRit ? RUST.kop : RUST.hierna; e.classList.toggle('hide', !toon); if (!toon) return; e.dataset.soort = toon.soort;
  e.innerHTML = krisBeeld(toon) + (nieuw ? `<b>${esc(toon.naam)}</b><small>${t(toon.soort === 'truc' ? 'Nieuwe trick! Tik in de lucht.' : 'Nieuw spoor achter je slee!')}</small>`
    : `<b class="kr">${KR.KRIS}${t(v.n - n === 1 ? 'nog 1 kristal' : 'nog {0} kristallen', v.n - n)}</b><small><u><i style="width:${Math.round((n - was) / (v.n - was) * 100)}%"></i></u>${t(v.soort === 'truc' ? 'Volgende trick: {0}' : 'Volgend spoor: {0}', esc(v.naam))}</small>`);
}
$('resKris').addEventListener('click', () => trucOpen($('resKris').dataset.soort));
function vrijPisteEind() {
  const n = KR.aantal(PISTE);
  eindKop(n + '/' + KR.PER); $('resTime').innerHTML = KR.KRIS; $('resNaam').classList.add('hide'); $('resAcc').classList.add('hide');
  eindRegel(krisRit ? t(krisRit === 1 ? '{0} nieuw kristal' : '{0} nieuwe kristallen', krisRit) : n >= KR.PER ? t('Alles gevonden!') : t('Kijk ook in de binnenweg'), !!krisRit);
  krisEind(); if (krisRit) party(krisNieuw.length ? 70 : 30);
  if (!auto && (niets(krisRit > 0) || n >= KR.PER)) {   // hier is alles gevonden, of je vindt niets meer: de volgende piste waar nog kristallen liggen, en is die er niet, terug naar je pad
    const l = vrijIds().slice(1), i = l.indexOf(PISTE), na = [...l.slice(i + 1), ...l.slice(0, i)].find((p) => KR.aantal(p) < KR.PER); if (na) { naEind = na; $('nextP').textContent = t('VOLGENDE PISTE'); verderIsGroot(); } else padKnop();
  }
  eindToon();
}
const startAll = () => {
  if (!ONLINE) {
    if (DUEL && !DUEL.k && spookEnd && spookEnd.duel && spookEnd.versla) { DUEL = null; maakSpook(); duelPaint(); }   // wie voor je stond in de ranking, is voorbij: nu weer tegen je eigen beste rit
    if (DUEL) { rij(DUEL.p); return; }   // revanche: dezelfde rit rijdt weer mee
    if (HUB === 'beker') { const c = keuze.beker; if (!CUP || CUP.cup !== c) CUP = BK.begin(c); rij(BK.expected(CUP)); return; }
    rij(keuze[HUB], HUB === 'vrij' && isRace(keuze.vrij)); return;
  }
  // in een kamer: is er nog geen starter, dan ben jij het. Eén tik zet iedereen aan de start; zijn toestel stuurt ook de computer-sleeën.
  const h = starter(); if (h && h.id !== net.id) return;
  if (!h) { hostSince = Date.now(); net.rename(); }
  const gaan = () => { raceNo = seenNo = Math.max(Date.now(), seenNo + 1); botEpoch = 0; net.send('n', raceNo); net.send('go', PISTE); raceHost = goFrom = net.id; start(); };
  if (bouwt) bouwt.klaar.then((ok) => { if (ok && ONLINE && state === 'menu') gaan(); }); else gaan();
};
$('go').addEventListener('click', startAll);
$('duelBtn').addEventListener('click', () => duelShare($('duelBtn'), PISTE, DUEL ? DUEL.k : '', (gedeeld) => { duelKnop(); if (gedeeld === true) { $('duelBtn').textContent = t('VERSTUURD!'); setTimeout(duelKnop, 2400); } }));
// ---- de prijzenkast (kast.js): bekers, trofeeën en stickers. Hier staat wat erin zit, hoe je het krijgt, en waar ERHEEN! je brengt
const stickBeeld = (id) => ASSETS + 'stickers/' + id + '.webp', bekerBeeld = (id, b) => `${ASSETS}kast/${id}-${['goud', 'zilver', 'brons'][b || 0]}.webp`;
const FLITS = '<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 1.500L4 13.500h6L8 22.500 20 9.500h-6.500z" fill="#ffd23a" stroke="#5a3410" stroke-width="2" stroke-linejoin="round"/></svg>';   // dezelfde bliksem als op de muur van de geheime weg
function kastData() {
  const best = BK.best(), img = (x) => `<img src="${ASSETS}${x}.webp" alt="" loading="lazy" draggable="false">`, rijd = (f) => (ONLINE ? null : f);
  const naarKaart = (p) => rijd(() => { if (state === 'end') naarMenu('race'); kaart.open(p); }), naarSpel = (m, kies) => (modusSlot(m) ? null : rijd(() => { if (state === 'end') naarMenu(m); else hubSet(m); if (kies) { kies(); menu.teken(0); } }));
  const kleur = [t('Gouden beker'), t('Zilveren beker'), t('Bronzen beker')], bekers = BK.CUPS.map((c) => {
    const b = best[c.id], q = BAZEN[c.id], los = BK.cupOpen(c.id), v = BK.vorigeCup(c), slot = los ? '' : c.sterren ? 'ster' : bergSlot(c), heb = BK.sterrenOp(c), van = c.pistes.length * 3, won = q && BK.baasWinst(c.id) > 0, vol = BK.bergVol(c) || (!c.sterren && PAD.gezien('vol-' + c.id)), dicht = slot ? padH.nogTekst(padH.nog(slot)) + '.' : '';
    const l = [{ op: b != null, beeld: img(`kast/${c.id}-${['goud', 'zilver', 'brons'][b || 0]}`), label: b != null ? kleur[b] : t('Beker'), naam: b != null ? kleur[b] : c.sterren ? c.naam : t('Beker van de {0}', c.naam),
      zin: b === 0 ? t('Gewonnen!') : b != null ? t('Word eerste, dan wordt hij goud.') : los ? t('Eindig bij de eerste drie van de beker.') : dicht || t('Haal eerst de beker van de {0}', (v || c).naam) + '.', ga: los ? naarSpel('beker', () => menuKies('beker', BK.CUPS.indexOf(c))) : null }];
    if (q) l.push({ op: won, beeld: img('winkel/' + q.slee), label: won ? item(q.slee).naam : q.naam, naam: won ? item(q.slee).naam : q.naam, zin: won ? t('Gewonnen van {0}.', q.naam) : BK.baasOpen(c) ? t(q.vrouw ? 'Versla haar en je krijgt haar slee' : 'Versla hem en je krijgt zijn slee') + '.' : dicht || t('Rij eerst {0} pistes van de {1}', BK.BAAS_NODIG, c.naam) + '.', knop: won ? t('RIJ ERMEE!') : '', ga: won ? rijd(() => { wear(shop, q.slee); shopApply(); shopSave(); mkTry = { ...shop.a }; snd.ev('toet:' + q.slee); if (state === 'menu') meldMenu(t('{0} in gebruik.', item(q.slee).naam), true); }) : BK.bergOpen(c.id) ? naarKaart(BK.baasOpen(c) ? q.piste : c.pistes.find((p) => !BK.gereden(p)) || c.pistes[0]) : null });
    if (!c.sterren) l.push({ op: vol, kl: 'berg', beeld: `<i style="background-image:url(${ASSETS}kaart/${c.id}.webp)"></i>`, label: `${STAR(true)}${heb}/${van}`, naam: c.naam, zin: vol ? t('Alle {0} sterren zijn van jou!', van) : BK.bergOpen(c.id) ? t('Pak alle {0} sterren: een gouden rand en {1} munten.', van, PAD.VOL) : dicht, ga: BK.bergOpen(c.id) ? naarKaart(c.pistes.find((p) => starsOf(p).some((x) => !x)) || c.pistes[0]) : null });
    return { naam: c.naam, kleur: c.kleur, rechts: !c.sterren && BK.goudBerg(c) ? `<span class="kbS kr${BK.goudKlaar(c) ? ' klaar' : ''}">${ICO.goud}${BK.goudKlaar(c) ? '✓' : BK.goudTel(c) + '/' + c.pistes.length}</span>` : '', dingen: l };
  });
  const tro = prijs.trofeeen().map(({ id, op }) => ({ op, beeld: img('kast/' + id), label: trofeeNaam(id), naam: trofeeNaam(id), zin: op ? t('Je eerste overwinning.') : modusSlot('feest') ? padH.nogTekst(padH.nog('feest')) + '.' : t('Win dit spel één keer.'), ga: naarSpel('feest', () => { keuze.feest = id === 'laatst' ? (isLaatst(keuze.feest) ? keuze.feest : laatstIds()[0]) : id; store('sleerace.feest', keuze.feest); }) }));
  const n = prijs.verslagen(), badges = prijs.rijen(), boek = ST.bladzijden(), [sn, sv] = ST.totaal(), op = bekers.flatMap((x) => x.dingen), feestK = '#ff5a9e';
  return { bekers, badges,
    trofeeen: [{ naam: t('Feest'), kleur: feestK, dingen: tro }, { naam: t('Samen'), kleur: '#23b26d', dingen: [{ op: n > 0, kl: 'breed', beeld: IK.daag + `<strong>${n}</strong>`, label: t('keer een vriend verslagen'), naam: t('{0} keer een vriend verslagen', n), zin: t('Versla de tijd van een vriend: elke keer {0} munten.', DUELMUNT), ga: naarSpel('samen') }] }],
    boek: boek.map((b) => ({ naam: b.naam, kleur: b.kleur, n: b.n, stickers: b.stickers.map((s) => (s.soort === 'weg'
      ? { op: s.op, beeld: `<span class="sr" style="--f:url(${ASSETS}start/${s.id}-k.webp)"></span>${FLITS}`, naam: TRACKS[s.id].name, zin: t(s.op ? 'Geheime weg gevonden!' : 'Breek met een boost door de muur met de bliksem.'), ga: BK.pisteOpen(s.id) ? naarKaart(s.id) : null }
      : { op: s.op, beeld: img('stickers/' + s.id), naam: t(s.naam), zin: s.op ? '' : t(TRACKS[s.id] ? 'Nog niet verslagen.' : 'Nog niet tegengekomen.') })) })),
    tel: { bekers: [op.filter((x) => x.op).length, op.length], trofeeen: [tro.filter((x) => x.op).length + badges.filter((x) => x.won).length, tro.length + badges.length], stickers: [sn, sv] } };
}
const prijzenKast = createKast({ $, basis: ASSETS, data: kastData, klik: () => snd.ev('munt') }), prijsOpen = (tab) => prijzenKast.open(tab);
$('again').addEventListener('click', startAll);
$('uitBack').addEventListener('click', () => toRoom());
$('againR').addEventListener('click', startAll);
// volgende piste: in de volgorde van de kaarten, meteen starten
for (const k of ['nextP', 'nextR']) $(k).addEventListener('click', () => {
  const id = naEind || volgendePiste(); if (!id) return; if (id === 'menu') { naarMenu(); return; } if (naPad) { HUB = menu.mode = 'race'; keuze.race = id; store('sleerace.race', id); rij(id); return; } if (isFeest(id)) { keuze.feest = id; store('sleerace.feest', id); rij(id, false); return; } if (pakSlee) { wear(shop, pakSlee); shopApply(); shopSave(); pakSlee = ''; } keuze[HUB] = id; store(VRIJP ? 'sleerace.vrijpiste' : 'sleerace.race', id); rij(id, VRIJP);
});
{ const v = typeof __BUILD__ !== 'undefined' ? __BUILD__ : ''; if (v && $('verTxt')) $('verTxt').textContent = t('Versie {0}', v); }   // welke build draait er op dit toestel (zie build3d.mjs)
// naar het startscherm: was de grote knop een volgende piste, dan staat die daar klaar
$('menu').addEventListener('click', () => {
  const na = HUB === 'race' && state === 'end' && !$('nextP').classList.contains('hide') ? naEind || volgendePiste() : ''; if (TRACKS[na] && !isLaatst(na)) { keuze.race = na; store('sleerace.race', na); }
  naarMenu();
});

// ---- online: de uitslag voor iedereen (stap 4, 17 dec). Wie binnen is, ziet meteen het hele veld met wie nog rijdt. Zodra alle kinderen binnen zijn,
// of WAIT seconden na het eerste kind, komt het podium: alleen de kinderen, elk met zijn echte plaats in het veld. Wie dan nog rijdt, krijgt "TIJD!"
// en zijn plaats van dat moment: zo staat het hele gezin samen op het podium en breekt een nieuwe race niemand af.
const WAIT = Number(Q.get('wacht')) || 25;   // ?wacht=8: alleen voor tests
const WARN = Math.min(10, WAIT - 3);
let finAt = 0, warned = false, resOn = false, resFinal = false, resAt = 0, lobAt = 0, raceWas = false, myPts = 0, uitHtml = '', podHtml = '', endAt = 0;
const resGot = new Map();   // punten van de anderen: toestel -> [raceNo, punten]
const esc = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const inRace = (r) => r === player || (!r.bot && r.remote && r.mode !== 'grid');                 // doet mee aan deze race (wie later binnenkwam, staat nog op 'grid')
const riding = (r) => !r.finished && r.mode !== 'done' && !(R.laatst && (r.weg || R.laatst.klaar)) && (r === player ? state === 'race' || state === 'count' : r.age < 3);   // wie 3 s zwijgt, is gestopt
const humans = () => [player, ...remotes.values()].filter(inRace);
const raceOn = () => [...remotes.values()].some((r) => r.mode !== 'grid' && riding(r));
let onlineName = null;   // de naam waaronder de anderen je zien (het naamveld van de kamer)
const uitName = (r) => (r === player ? (onlineName ? onlineName() : racerName(player.id)) : r.bot ? BK.BOT_NAMES[Number(String(r.id).slice(1)) % BK.BOT_NAMES.length] : r.name || 'Speler');
function resOff() {
  resOn = resFinal = warned = false; finAt = 0; resGot.clear(); noHost.clear(); uitHtml = podHtml = ''; $('uitPod').textContent = '';
  $('endScr').classList.remove('uit'); $('uit').classList.add('hide'); $('uitBack').classList.add('hide'); $('uitWacht').classList.add('hide'); $('konf').textContent = '';
}
// terug naar de kamer. missed = we hingen nog in een oude race terwijl de anderen al een nieuwe reden (app was even weg): dan rijd je de volgende mee.
function toRoom(missed) {
  resOff(); $('banner').classList.remove('show'); $('endScr').classList.add('hide'); $('startScr').classList.remove('hide'); state = 'menu'; coach.stop(); klus.stop(); vrijPay(); $('konf').textContent = '';
  if (missed) { setBots(0, false); raceHost = ''; }
  if (hostSince) { hostSince = 0; net.rename(); }
  kamerStaan(); lobbyUi();
}
// (25 dec) In de kamer sta je samen aan de start: je vrienden schuin voor je, met hun naam erboven. Wie nog rijdt of naar zijn uitslag kijkt, stuurt berichten
// en blijft waar hij is. Rijden er nog anderen met de computer-sleeën van dit toestel, dan wacht ook je eigen slee: die gaat mee in hetzelfde bericht.
const KAMERPLEK = [[5, -1.9], [5, 1.9], [10, -3.8], [10, 3.8], [10, 0], [15, -5.7], [15, 5.7]];
function kamerStaan() {
  if (!ONLINE || bouwt || state !== 'menu') return;
  if (player.mode !== 'grid' && !hostLive()) { if (W.arena) { if (!raceOn()) gridRace(R); } else resetRacer(player, W, 0, W.sStart); view.resetCamera(); }
  if (W.arena) return;
  [...remotes.keys()].sort().forEach((id, i) => {
    const r = remotes.get(id), [s, d] = KAMERPLEK[i % KAMERPLEK.length]; if (r.mode !== 'grid' && r.age < 2) return;
    if (r.mode !== 'grid' || r.s !== W.sStart + s || r.d !== d) { resetRacer(r, W, d, W.sStart + s); r.ns = null; r.age = 9; }
  });
}
function party(n) {
  if (performance.now() - endAt > 4000) snd.ev('finish');   // wie net zelf over de streep kwam, hoorde het deuntje al
  const k = $('konf'), H = $('stage').clientHeight + 60, cols = ['#ffc928', '#e5352b', '#39c6f0', '#23b26d', '#ff8a1f', '#ffffff', '#e91e8c']; let h = '';
  for (let i = 0; i < n; i++) h += `<i style="left:${(Math.random() * 100).toFixed(1)}%;background:${cols[i % cols.length]};--dx:${((Math.random() - 0.5) * 160).toFixed(0)}px;--dy:${H}px;--rot:${((Math.random() - 0.5) * 1400).toFixed(0)}deg;animation-duration:${(2.2 + Math.random() * 2.2).toFixed(2)}s;animation-delay:${(Math.random() * 1.8).toFixed(2)}s"></i>`;
  k.innerHTML = h;
}
function paintUit() {
  const field = (R.order || R.racers).filter((r) => r.bot || inRace(r)), n = field.length, pos = (r) => field.indexOf(r) + 1;
  const hs = field.filter((r) => !r.bot), still = hs.filter(riding), left = finAt ? WAIT - (performance.now() - finAt) / 1000 : WAIT;
  const ptsOf = (r) => { if (r === player) return myPts; const g = resGot.get(r.id); return g && (!g[0] || !raceNo || g[0] === raceNo) ? g[1] | 0 : null; };
  const hits = (r) => ptsTxt(r.pts | 0);
  const tijd = (r) => (R.laatst ? (r.weg || R.laatst.klaar ? t('{0} tellen', overleefd(r)) : t('rijdt nog')) : W.arena ? ((r.bot ? r.mode !== 'done' : riding(r)) ? t(W.spel ? 'speelt nog' : 'gooit nog') : hits(r)) : r.finished ? fmtTime(r.time) : (r.bot ? r.mode !== 'done' : riding(r)) ? t('rijdt nog') : '–');
  const many = hs.length > 1, mine = pos(player);
  if (!resFinal && (!still.length || (!W.free && left < -1.5))) { resFinal = true; if (many || mine <= 3) party(many && hs[0] === player ? 70 : 40); if (mine === 1) trofee(); }
  let head, info;
  if (!resFinal) { head = mine; info = t('Wachten op {0}…', still.map(uitName).join(', ')) + (finAt && !W.free ? ' ' + Math.max(0, Math.ceil(left)) : ''); }
  else {
    head = !many ? mine : hs[0] === player ? t('JIJ WINT!') : t('{0} WINT!', uitName(hs[0]).toUpperCase());
    info = many ? '' : R.laatst ? t('{0} tellen overleefd', overleefd(player)) : W.arena ? hits(player) : player.finished ? fmtTime(player.time) : t('niet binnen');   // met vrienden staat dat op het podium
  }
  const pod = resFinal && many ? hs.slice(0, 3).map((h, i) => { const p = ptsOf(h); return `<div class="podS p${i}${h === player ? ' me' : ''}"><b>${esc(uitName(h))}</b><small>${t('{0} van {1}', ord(pos(h)), n)}</small><small>${R.laatst ? tijd(h) : W.arena ? hits(h) : h.finished ? fmtTime(h.time) : '–'}${p ? ` <i>+${p}</i>` : ''}</small><div class="blk">${MEDAL(i)}</div></div>`; }).join('') : '';
  const list = field.map((r, i) => [r, i]).filter(([r]) => !r.bot && !(pod && hs.indexOf(r) < 3)).map(([r, i]) => {   // alleen echte spelers hebben een naam (Andy, 22 dec), elk met zijn plaats in het hele veld; wie op het podium staat, niet nog eens
    const p = ptsOf(r); return `<div class="${r === player ? 'me' : 'mens'}"><span>${i + 1}. ${esc(uitName(r))}</span><em>${tijd(r)}</em><b>${p ? '+' + p : ''}</b></div>`; }).join('');
  const h = starter(), ander = resFinal && h && h.id !== net.id ? t('{0} start de volgende race', h.name) : '', html = head + '|' + info + '|' + pod + '|' + list + '|' + ander;
  $('again').classList.toggle('hide', !((resFinal || W.free) && (!h || h.id === net.id)));   // alleen de starter, of iedereen als die al terug in de kamer is; en pas als het podium er staat (free ride: meteen, daar loopt geen klok)
  if (html === uitHtml) return; uitHtml = html;
  if (typeof head === 'number') eindPlaats(head); else eindKop(head);
  $('resInfo').textContent = info; $('uitWacht').textContent = ander; $('uitWacht').classList.toggle('hide', !ander);
  if (pod !== podHtml) { podHtml = pod; $('uitPod').innerHTML = pod; }
  $('uitList').innerHTML = list; eindPas();
}
function onlineFrame() {
  const now = performance.now();
  if ((state === 'race' || state === 'end') && !W.laatst) {
    // het eerste kind is binnen: vanaf nu loopt de klok voor wie nog rijdt (niet in de eerste seconden: dan kan er nog een bericht van de vorige race binnenkomen)
    if (!finAt && raceT > 15) { const f = humans().find((h) => h.finished); if (f) { finAt = now; if (f !== player && state === 'race') hud.banner(t('{0} IS BINNEN!', uitName(f).toUpperCase()), 1.4, 'go'); } }
    if (finAt && state === 'race' && !W.free) {   // free ride: geen klok, daar mag je rustig uitrijden
      const left = WAIT - (now - finAt) / 1000;
      if (left <= 0) { player.mode = 'done'; state = 'end'; endT = 1.4; endAt = now; place = player.rank; hud.banner(t('TIJD!'), 1.4, 'crash'); }
      else if (left < WARN && !warned) { warned = true; hud.banner(t('NOG {0} SECONDEN!', WARN), 1.4, 'crash'); }
    }
  }
  if (resOn && now - resAt > 400) { resAt = now; paintUit(); }
  if (state === 'menu' && now - lobAt > 1000) { lobAt = now; kamerStaan(); const on = raceOn(); if (on !== raceWas) { raceWas = on; lobbyUi(); } }
}

// ---- online: lobby en de sleeën van de anderen. Wie "Nieuwe race" kiest, is de starter; alleen die kan starten.
const remotes = new Map(), LOOKS = [[0xe91e8c, 0xffffff], [0x23b26d, 0xffc928], [0xff8a1f, 0x39c6f0], [0x8e44ad, 0x16181d], [0x16a3a3, 0xe5352b], [0x2f7de1, 0xffffff]];   // roze en groen eerst: die steken op het kaartje af tegen blauw, rood en zwart
let sendN = 0;   // massastart: computer-sleeën ver van alle kinderen gaan maar 2 keer per seconde mee (in de andere berichten staat null)
const nearKid = (b) => humans().some((h) => Math.abs(h.prog - b.prog) < 80);
let net = null, sendAcc = 0, hostSince = 0, peersNow = [];
// Computer-sleeën online: het veld wordt aangevuld tot FIELD. Het toestel van de starter (raceHost) simuleert ze en stuurt ze mee
// in zijn eigen bericht; op de andere toestellen zijn het `remote`-sleeën. Valt de starter weg (kamer uit, app naar de achtergrond, geen bereik),
// dan neemt een ander toestel ze over: zie hostGone. raceHost = het toestel dat ze nu rijdt.
const bots = [];   // sneeuwbalfeest: online aangevuld tot 6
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
  if (!raceHost || bouwt) return;   // te laat in de kamer gekomen: je rijdt de volgende race mee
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
// Laatste Slee online: het toestel dat de computer-sleeën rijdt (anders de starter) beslist wie er valt en stuurt de hele rij door, bij elke greep en daarna nog eens om de
// twee tellen. Bericht 'l': [nummer van de race, [[toestel, computer-slee (-1 = de speler)], ...]]
const laatstBaas = () => !ONLINE || (bots.length ? bots.some((b) => !b.remote) : raceHost === net.id);
function laatstSend() { const L = R.laatst; laatK = L.k; laatAt = performance.now(); net.send('l', [raceNo, L.rij.map((r) => r.wie || kroonWie(r))]); }
function laatstGot(d) {
  const L = R.laatst; if (!L || L.auth || !Array.isArray(d) || !Array.isArray(d[1]) || (d[0] && raceNo && d[0] !== raceNo) || (state !== 'race' && state !== 'end')) return;
  const n0 = player.ev.length; for (const wie of d[1].slice(L.k)) { const [dev, bi] = wie, r = bi >= 0 ? bots[bi] : dev === net.id ? player : remotes.get(dev); if (!r || !grijp(R, r)) L.rij.push({ id: 'uit' + L.k, weg: ++L.k, wie }); }   // wie intussen de kamer uit is, telt toch mee in de rij
  rank(R); netEv.push(...player.ev.slice(n0));
}
const hostLive = () => raceHost === net.id && bots.length > 0 && raceOn();
const starter = () => { let h = hostSince ? { id: net.id, host: hostSince, name: 'jij' } : null; for (const p of peersNow) if (p.host && (!h || p.host < h.host)) h = p; return h; };
function lobbyUi() {   // iedereen ziet de piste van de starter
  if (!ONLINE) return; const h = starter();
  if (h && h.id !== net.id && TRACKS[h.piste]) keuze.samen = h.piste;
  if (state === 'menu' && HUB === 'samen') menu.teken();
}
// (25 dec) Zit je nog in een venster als een vriend de race start, dan gaat alles dicht: anders reed je er blind onder. Wat je in Mijn sleeër koos, blijft bewaard.
function vensterDicht() {
  if (held) pauseOpen(false);
  if (acMode === 'maak') $('mkOk').click();
  if (acMode) { if (prev) prev.stop(); acMode = ''; acRender(); lookLaad(); layout(); }
  for (const e of document.querySelectorAll('.pop:not(.hide):not(#pausePop), #kaart:not(.hide)')) { const x = e.querySelector('.sluit'); if (x) x.click(); e.classList.add('hide'); }
}
// het startsein van de starter: rijd je nog op een andere piste, dan bouwt die eerst (het aftellen loopt intussen door)
async function startSein(from, piste) {
  const h = starter(); if (h && h.id !== from) return; const t0 = performance.now(); vensterDicht();
  raceHost = goFrom = from; raceNo = nextNo && nextNo[0] === from ? nextNo[1] : 0; nextNo = null; botEpoch = 0; hostSeen = performance.now();
  if (typeof piste === 'string' && TRACKS[piste] && (piste !== PISTE || VRIJP || bouwt)) { keuze.samen = piste; menu.wacht(true); const ok = await wissel(piste); menu.wacht(false); if (!ok || !ONLINE) return; }
  start(); countT = Math.max(0.6, 3 - (performance.now() - t0) / 1000); hostSeen = performance.now();
}
// het veld aanpassen aan solo of samen, zonder de wereld opnieuw te bouwen
function veld() {
  R.net = ONLINE; if (bouwt && bouwt.ruim) return;   // de nieuwe wereld krijgt vanzelf het juiste veld (maakSpel)
  for (const r of R.racers) if (r !== player) view.removeRider(r.id); R.racers.splice(0, R.racers.length, player); bots.length = 0;
  for (let i = 0; i < nBots(); i++) { const b = makeBot(i, i + 1); R.racers.push(b); view.addRider(b); }
  maakSpook(); gridRace(R); view.resetCamera();
}
let onlineStand = '', onlineKlaar = false;
const myName = () => (me && me.naam) || lsGet('sleerace.naam').trim().slice(0, 12) || 'Speler';
function kamerUit() {
  if (!ONLINE) return; if (net && net.weg) net.weg(); net = null; ONLINE = false; ROOM = ''; $('stage').classList.remove('samenAan'); peersNow = []; hostSince = 0; raceHost = ''; raceNo = 0; delete player.key;
  resOff(); for (const id of remotes.keys()) view.removeRider(id); remotes.clear(); veld();
}
function kamerIn(code) {
  kamerUit(); ROOM = code; ONLINE = true; $('stage').classList.add('samenAan'); onlineStand = t('verbinden…'); onlineKlaar = false; store('sleerace.kamer', ROOM); if (DUEL) { DUEL = null; duelPaint(); } CUP = null; eerst(false);
  onlineName = myName; keuze.samen = PISTE;
  veld();
  net = joinRoom(ROOM, () => ({ name: myName(), host: hostSince, piste: keuze.samen, look: me ? me.look : player.look && !Array.isArray(player.look) ? player.look : null, gear: gearCode(player.gear), truc: KR.code() }), Q.has('lokaal'), {
    status: (s, ok) => { onlineStand = s; onlineKlaar = !!ok; lobbyUi(); },
    peers: (list) => {
      peersNow = list;
      for (const p of list) {
        let r = remotes.get(p.id);
        if (!r) { r = createRacer(p.id); r.remote = true; r.look = LOOKS[remotes.size % LOOKS.length]; r.s = W.sStart - 6; remotes.set(p.id, r); R.racers.push(r); view.addRider(r); }
        r.name = p.name;
        const lk = cleanLook(p.look); if (lk && (!r.look || Array.isArray(r.look) || JSON.stringify(r.look) !== JSON.stringify(lk))) { r.look = lk; view.setLook(r); }
        const gr = gearFromCode(p.gear); if (gr && gearKey(gr) !== gearKey(r.gear)) { r.gear = gr; if (view.setGear) view.setGear(r); }   // helm, boots en slee van de ander
        const kr = KR.uitCode(p.truc), sv = kr.spoor ? kr.spoor.vorm : ''; r.truc = kr.truc; r.spoorKl = kr.spoor && kr.spoor.kl; r.goudSpoor = !!kr.spoor; if (sv !== r.spoorVorm) { r.spoorVorm = sv; view.spoorVorm(sv); }   // zijn trick in de lucht en zijn spoor
      }
      for (const [id, r] of remotes) if (!list.some((p) => p.id === id)) { remotes.delete(id); R.racers.splice(R.racers.indexOf(r), 1); view.removeRider(id); }
      if (raceHost && raceHost !== net.id && !list.some((p) => p.id === raceHost)) hostGone();   // wie de computer-sleeën reed, is de kamer uit: een ander neemt ze over
      if (list.length && !favs().some((f) => f.code === ROOM) && favs().length < 8) { const nm = cleanName(list[0].name || ''); setFavs([...favs(), { naam: aliasOf(ROOM) || (nm ? t('Met {0}', nm) : t('Vrienden')), code: ROOM }]); }   // samen in een kamer gezeten: die onthouden we, met een eigen kist (samen.js)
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
      } else if (e === 'l') { laatstGot(d);   // Laatste Slee: wie er al uit zijn
      } else if (e === 'k') { kroonGot(d);   // wie heeft de kroon: een wissel, of waar de losse kroon rolt
      } else if (e === 'j') {   // sneeuwpoppenjacht: een ander toestel nam een sneeuwpop
        if (Array.isArray(d) && R.pops) popTaken(R, d[0] | 0, d[1] | 0);
      } else if (e === 'go') { startSein(from, d); }
    },
  });
  player.key = net.id;   // feestspellen: bij gelijke stand beslist het toestel-id, op elk toestel hetzelfde
  lobbyUi();
  HUB = 'samen'; menu.mode = 'samen'; menu.teken();
}
// de lobbylink delen (iPhone: deelmenu; anders kopiëren)
async function kamerDeel() {
  const root = /^https?:$/.test(location.protocol) ? location.origin + location.pathname.replace(/index\.html$/, '') : 'https://tjoetor.github.io/sleddor/sleerace/', kort = aliasOf(ROOM);
  const url = kort ? root + kort : root + '?k=' + ROOM;   // kamer met een korte naam: de korte link (…/VANLAER)   // in de app (Capacitor) is de pagina capacitor://localhost: deel dan de weblink
  // De link staat in de tekst zelf, niet in een apart url-veld: iPhone en iPad geven een url met ?k=... soms zonder dat stuk door
  // aan WhatsApp of Berichten, en dan komt de vriend niet in de kamer uit. De spatie na de link: anders knipt Berichten soms het eind eraf.
  tel.n('deel.kamer'); try { if (navigator.share) { await navigator.share({ title: 'Sleddor', text: t('Race mee in mijn kamer!') + ' ' + url + ' ' }); return; } await navigator.clipboard.writeText(url); meldMenu(t('GEKOPIEERD!'), true); }
  catch (e) { /* weggetikt */ }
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
function ploegIn(q) {   // de anderen moeten zien wie je bent
  if (!nameOk(lsGet('sleerace.naam')) && !navigator.webdriver) { ask(t('Hoe heet je?'), t('bv. Lotte'), '', false, (n) => { LINKPLOEG = q; asGuest(n); }, 12, '', naamFout); return; }
  samen.erin(q.code, q.naam);
}
// uitgenodigd in een ploeg: zodra het spel er staat en we je naam weten
function ploegNu() {
  if (!LINKPLOEG || acMode || !nameOk(lsGet('sleerace.naam'))) return; if (!samen || splashN >= 0) { setTimeout(ploegNu, 300); return; }
  const q = LINKPLOEG; LINKPLOEG = null; lsSet('sleerace.ploegin', null); ploegIn(q);
}
function goRoom(c) {
  c = cleanCode(c); roomPop(false); if (!c || c === ROOM) return;
  if (!nameOk(lsGet('sleerace.naam')) && !navigator.webdriver) { ask(t('Hoe heet je?'), t('bv. Lotte'), '', false, (n) => { asGuest(n); goRoom(c); }, 12, '', naamFout); return; }   // de anderen moeten zien wie je bent
  kamerIn(c);
}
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
  $('favHint').textContent = favEditing ? t('Tik op een naam om ze te wijzigen') : l.length ? '' : t('Maak een kamer en deel de link');
  l.forEach((f, i) => {
    const b = document.createElement('button'), n = document.createElement('b'), c = document.createElement('small');
    b.className = 'fav' + (f.code === ROOM ? ' here' : '') + (favEditing ? ' edit' : ''); n.textContent = f.naam; c.textContent = aliasOf(f.code) || f.code; b.append(n, c);
    if (favEditing) {   // aanpassen: tik op de kamer = nieuwe naam, rood kruisje = weghalen
      const x = document.createElement('span'); x.className = 'del'; x.setAttribute('role', 'button'); x.setAttribute('aria-label', t('Weghalen')); x.innerHTML = '<svg viewBox="0 0 12 12" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M2 2l8 8M10 2l-8 8"/></svg>';
      x.addEventListener('click', (e) => { e.stopPropagation(); setFavs(favs().filter((_, k) => k !== i)); roomPop(true); });
      b.append(x);
      b.addEventListener('click', () => ask(t('Nieuwe naam'), '', f.naam, false, (v) => { const all = favs(); if (all[i]) { all[i].naam = v; setFavs(all); } roomPop(true); }, 16, '', lelijk));
    } else b.addEventListener('click', () => goRoom(f.code));
    box.append(b);
  });
}
$('favEdit').addEventListener('click', () => { favEditing = !favEditing; roomPop(true); });
$('roomClose').addEventListener('click', () => { favEditing = false; roomPop(false); });
$('codeGo').addEventListener('click', () => ask(t('Kamercode'), t('bv. SNEEUW'), '', true, goRoom));
// Tekst intikken (code, naam van een kamer, link) gebeurt in een venster bovenaan: het toetsenbord van de iPhone bedekt de onderste helft.
// uitleg = het venster om een link te plakken, met een knop en zonder meteen het toetsenbord.
// keur(tekst) = wat er mis is met wat je intikte ('' = niets): dan blijft het venster open, met die uitleg erbij. zin = waarom we het vragen
let typDone = null, typLink = false, typKeur = null;
const lelijk = (v) => (netjes(v) ? '' : 'Kies een andere naam.');
function ask(label, hint, val, code, done, lang = 16, uitleg = '', keur = null, zin = '') {
  const i = $('typIn'); i.maxLength = lang; typKeur = keur; zetKop($('typLbl'), label); i.placeholder = hint; i.value = val; i.classList.toggle('code', code); typLink = !!uitleg;
  $('typUit').textContent = uitleg || zin; $('typUit').classList.toggle('hide', !uitleg && !zin); $('typPlak').classList.toggle('hide', !uitleg);
  i.setAttribute('autocapitalize', code ? 'characters' : uitleg ? 'none' : 'words'); typDone = done; $('typ').classList.remove('hide'); if (!uitleg) i.focus();
}
const typClose = () => { $('typ').classList.add('hide'); $('typIn').blur(); typDone = null; window.scrollTo(0, 0); };
const typOk = () => {
  const v = $('typIn').value.trim().slice(0, $('typIn').maxLength), d = typDone; if (!v) return;
  if (typLink) { if (d && d(v)) typClose(); else $('typUit').textContent = t('Dat was geen link van Sleddor. Kopieer het bericht van je vriend en tik op PLAKKEN.'); return; }
  const mis = typKeur ? typKeur(v) : ''; if (mis) { $('typUit').textContent = t(mis); $('typUit').classList.remove('hide'); $('typIn').focus(); return; }
  typClose(); if (d) d(v);
};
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
  $('acct').classList.toggle('hide', !mode); $('acct').classList.toggle('maak', mode === 'maak'); $('acct').classList.toggle('konto', mode === 'konto');
  for (const [s, m] of [['acWelkom', 'welkom'], ['acMaak', 'maak'], ['acDraai', 'draai'], ['acKonto', 'konto']]) $(s).classList.toggle('hide', m !== mode);
  if (mode) $('acArt').style.backgroundImage = `url(${ART}${p ? 'start-p' : 'start-l'}.webp)`;
  if (mode === 'draai') $('drTxt').textContent = state === 'race' || state === 'count' ? t('Draai je toestel om verder te racen') : t('Draai je toestel om te racen');
}
// De kop van je sleeër in je naamknop: een echt 3D-beeld van jouw mannetje (preview.js), bewaard per uiterlijk zodat het de volgende keer meteen klopt.
function chipLook(lk, zelf) {
  const key = 'sleerace.kop.' + lookKey(lk) + (shop.a.hoofd === 'hoofd0' ? '' : '.' + shop.a.hoofd) + (shop.a.pak === 'pak1' ? '.kerst' : ''), img = $('meAv'), have = lsGet(key), gr = { ...shop.a };
  if (have) { img.src = have; return; }
  if (!zelf && key === 'sleerace.kop.' + lookKey(LOOK0)) { img.onerror = () => { img.onerror = null; chipLook(lk, true); }; img.src = ART + 'kop0.webp'; return; }   // het gewone mannetje: een kant-en-klaar beeldje (tools3d/kop.mjs), zo heeft een nieuwe speler meteen een gezicht en niets extra te laden
  setTimeout(() => {   // na het laden van het spel: het voorbeeld laadt hetzelfde model (komt uit de cache van de browser)
    if (!prev) prev = createPreview($('mkCv'));
    prev.ready.then(() => { const url = prev.portrait(lk, 200, gr); if (!url) return; img.src = url; for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && k.startsWith('sleerace.kop.')) localStorage.removeItem(k); } lsSet(key, url); }).catch(() => {});
  }, acMode ? 0 : 1800);
}
function lookLaad() {
  let lk = null; try { lk = cleanLook(JSON.parse(lsGet('sleerace.look') || 'null')); } catch (e) { /* oud */ }
  if (lk) { player.look = lk; view.setLook(player); }
  if (net) net.rename();
  shopLoad(); chipLook(lk || LOOK0);   // na de winkel: de kop draagt je helm of je bril
}
// er kwam iets nieuws van je account (op een ander toestel of in de browser veranderd): meteen tonen, maar nooit midden in een race
let versWacht = false;
function vers() { if (state !== 'menu' || acMode) { versWacht = true; return; } versWacht = false; lookLaad(); menu.teken(); duelsUi(); dagKnop(); padH.teken(); vandaagK.teken(); if (rad) rad.ververs(); }
function asGuest(naam) {
  guest = true; me = null; lsSet('sleerace.gast', '1'); lsSet('sleerace.naam', cleanName(naam)); tel.een('naam');
  $('meChip').classList.remove('hide');
  lookLaad();
  $('drHi').textContent = t('Hoi {0}!', cleanName(naam));
  acMode = ''; acRender(); layout();   // eerst Mijn sleeër sluiten: de kamer opent zonder herladen, dus anders bleef dat venster erover staan
  if (LINKROOM && !ONLINE) { const c = LINKROOM; LINKROOM = ''; setTimeout(() => goRoom(c)); return; }   // uitgenodigd via een link: meteen de kamer in (met een tel uitstel: wie al een naam heeft, komt hier nog tijdens het opstarten, en dan bestaat de helft van het spel nog niet)
  ploegNu();
}
shopLoad();
// ---- karaktermaker: na je naam (eerste keer), en later via je naam > MIJN SLEEËR of op het draai-scherm
let mkLook = null, mkPart = 'jas', mkMode = 'look', prev = null, mkTry = null;   // mkTry = wat het voorbeeld draagt: wat je aanhebt, of wat je in de winkel aantikt om te passen   // mkMode: 'look' (uiterlijk) of 'shop' (winkel, soort = shopCat)
// goud krijg je enkel aan het dagelijkse rad: elke volle week één onderdeel, in de volgorde van GOUDEN
const goudNog = () => { const i = GOUDEN.indexOf(mkPart); return i < 0 ? -1 : Math.max(0, i + 1 - DAG.radStand().weken); };
const goudKnop = () => { const n = goudNog(); return n < 0 ? '' : `<button ${n ? 'data-goud' : `data-c="${GOUD}"`} class="gd${n ? ' dicht' : ''}${mkLook[mkPart] === GOUD ? ' on' : ''}">${n ? miniRad('goud') : ''}<b>${t('GOUD')}</b></button>`; };
const mkDraw = () => {
  const sh = mkMode === 'shop';
  $('mkMain').querySelector('[data-m]').classList.toggle('on', !sh);
  $('mkLookBox').classList.toggle('hide', sh); $('mkShopBox').classList.toggle('hide', !sh); $('mkRnd').classList.toggle('hide', sh);
  $('mkTabs').innerHTML = PARTS.map((k) => `<button data-k="${k}" class="${k === mkPart ? 'on' : ''}">${LABEL[k]}</button>`).join('');
  // sterrenkleuren: twee extra kleuren per onderdeel, open vanaf een aantal sterren (look.js); dicht = slotje met het aantal
  const need = starNeed(mkPart), st = totalStars();
  $('mkSw').classList.toggle('tien', need > 0);
  $('mkSw').innerHTML = PALETTE[mkPart].map((c) => `<button data-c="${c}" aria-label="${c}" class="${mkLook[mkPart] === c ? 'on' : ''}" style="background:${c}"></button>`).join('') +
    (need ? STAR_COLORS.map((c) => (st >= need ? `<button data-c="${c}" aria-label="${c}" class="sk${mkLook[mkPart] === c ? ' on' : ''}" style="background:${c}">${STAR(true)}</button>` : `<button data-need="${need}" aria-label="${c}" class="sk dicht" style="background:${c}"><span>${STAR(true)}${need}</span></button>`)).join('') : '') + goudKnop();
  // op een laag scherm schuift de rij met kleuren: de gekozen kleur moet in beeld staan
  { const sw = $('mkSw'), on = sw.querySelector('.on');
    if (on && sw.scrollWidth > sw.clientWidth + 1) { const a = on.getBoundingClientRect(), b = sw.getBoundingClientRect(); if (a.left < b.left) sw.scrollLeft -= b.left - a.left + 6; else if (a.right > b.right) sw.scrollLeft += a.right - b.right + 6; } }
  shopDraw(); tabZicht();
  if (prev) { prev.set(mkLook); prev.setGear(mkTry || shop.a); prev.focus(sh ? shopCat : 'alles', false); krisToon(); }
};
// de rij met tabs schuift: de gekozen tab staat altijd in beeld
const tabZicht = () => { const m = $('mkMain'), on = m.querySelector('.on'); if (!on || m.scrollWidth <= m.clientWidth + 1) return; const a = on.getBoundingClientRect(), b = m.getBoundingClientRect(); m.scrollLeft += (a.left + a.right - b.left - b.right) / 2; };
// Mijn sleeër: uiterlijk, naam en winkel op één scherm. isNew = de eerste keer (meteen na je naam): dan nog geen winkel.
function openMaker(isNew, toShop) {
  const cur = player.look && !Array.isArray(player.look) ? player.look : null;
  mkLook = { ...(cur || (isNew ? randomLook() : LOOK0)) }; mkPart = 'jas'; mkMode = toShop && !isNew ? 'shop' : 'look'; $('mkErr').textContent = ''; $('shMsg').textContent = ''; mkTry = { ...shop.a };
  $('mkName').value = lsGet('sleerace.naam'); $('acMaak').classList.toggle('nieuw', !!isNew);
  acMode = 'maak'; acRender();
  if (!prev) prev = createPreview($('mkCv'));
  prev.start(); mkDraw();
}
$('mkMain').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; mkTry = { ...shop.a }; if (b.dataset.m) mkMode = 'look'; else if (b.dataset.c) { mkMode = 'shop'; shopCat = b.dataset.c; krPas = ''; $('shMsg').textContent = t('Tik op een onderdeel om het te passen.'); } mkDraw(); if (prev && b.dataset.c) prev.focus(shopCat, true); });
$('mkTabs').addEventListener('click', (e) => { const b = e.target.closest('button'), k = b && b.dataset.k; if (k) { mkPart = k; mkDraw(); } });
$('mkSw').addEventListener('click', (e) => {
  const b = e.target.closest('button'), c = b && b.dataset.c;
  if (c) { mkLook[mkPart] = c; $('mkErr').textContent = ''; mkDraw(); }
  else if (b && b.dataset.goud != null) { const n = goudNog(); $('mkErr').textContent = t(n === 1 ? 'Draai een week lang elke dag aan het rad.' : 'Draai {0} weken lang elke dag aan het rad.', n); }
  else if (b && b.dataset.need) { const n = Number(b.dataset.need) - totalStars(); $('mkErr').textContent = t(n === 1 ? 'Nog {0} ster voor deze kleur.' : 'Nog {0} sterren voor deze kleur.', n); }
});
$('mkRnd').addEventListener('click', () => { mkLook = randomLook(); mkDraw(); });
$('mkOk').addEventListener('click', () => {
  // zonder naam mag ook: wie enkel een andere jas wil, zat hier vast tot er een naam stond (25 dec). Het eindscherm vraagt je naam opnieuw
  const n = $('mkName').value, leeg = !n.trim() && !nameOk(lsGet('sleerace.naam')); if (!leeg && !nameOk(n)) { $('mkErr').textContent = t(naamFout(n)); return; }
  $('mkName').blur(); window.scrollTo(0, 0);
  lsSet('sleerace.look', JSON.stringify(mkLook)); if (prev) prev.stop();
  if (leeg) { acMode = ''; acRender(); lookLaad(); layout(); return; }
  asGuest(n); if (ONLINE && net) net.rename();
});
$('mkName').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('mkName').blur(); });
$('drLook').addEventListener('click', () => openMaker(false));
// jouw naam linksboven: meteen naar Mijn sleeër (geen tussenstap meer)
$('meChip').addEventListener('click', () => { const it = koopbaar(); if (it) shopOpen(it.id); else openMaker(false); });
// ---- de eerste keer (22 dec): de berg, het logo en één knop. Daarna het gewone startscherm.
function eerst(on) {
  const el = $('eerst'); if (!on && el.classList.contains('hide')) return;   // staat het er al (een nieuwe speler opent een link), dan krijgt de knop alsnog de naam van wie hem uitdaagt
  if (on && !$('eersteLogo').firstChild) $('eersteLogo').innerHTML = $('logo').innerHTML.replace(/id="(\w+)"/g, 'id="$1E"').replace(/#(snowcap|amber|letters\w*)\b/g, '#$1E');
  el.classList.toggle('hide', !on); stage.classList.toggle('eerste', on);
  if (on) $('startScr').classList.add('hide'); else if (state === 'menu') $('startScr').classList.remove('hide');
  duelPaint();
  $('eersteApp').classList.toggle('hide', !on || !DUEL || !BROWSER); $('eersteApp').textContent = t('Ik speel via het icoon op mijn beginscherm'); $('eersteIn').classList.toggle('hide', !!konto.me);
  $('eersteGo').textContent = DUEL ? t('RACE TEGEN {0}', DUEL.naam.toUpperCase()) : t('TIK OM TE RACEN'); $('eersteGo').classList.toggle('lang', !!DUEL);
}
// iPhone of iPad, en niet geopend via het icoon: dit is de browser, en die kent je mannetje en je tijden van het icoon niet
const BROWSER = !navigator.standalone && (/iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
$('eersteApp').addEventListener('click', async () => {
  const d = DUEL && DU.zoek(DUEL.k), url = location.origin + location.pathname + '?p=' + PISTE + '&duel=' + (d ? d.hunId : Q.get('duel'));
  try { await navigator.clipboard.writeText(url); $('eersteApp').textContent = t('Link gekopieerd. Open Sleddor via je icoon, ga naar SAMEN en plak hem daar.'); } catch (e) { $('eersteApp').textContent = t('Kopieer de link in WhatsApp, open Sleddor via je icoon, ga naar SAMEN en plak hem daar.'); }
});
$('eersteGo').addEventListener('click', () => { if (state === 'menu') start(); });
// op het eindscherm: je naam na de eerste race, en daarna (zolang je geen account hebt en het niet wegtikte) de vraag om je voortgang te bewaren.
// Wie zijn naam na zes races nog niet gaf, wil dat niet: dan vragen we het pas weer als hij iemand uitdaagt (25 dec)
const NAAMVRAAG = 6;
function naamUi() {
  const naam = nameOk(lsGet('sleerace.naam')), solo = !ONLINE && !auto && ACCOUNT;
  $('resNaamV').textContent = DUEL && DUEL.k && spookEnd && spookEnd.duel ? t('Hoe heet je? Dan ziet {0} je tijd.', DUEL.naam) : t('Hoe heet je?');
  $('resNaam').classList.toggle('hide', naam || !solo || (raceN() > NAAMVRAAG && !(DUEL && DUEL.k))); $('resAcc').classList.toggle('hide', !naam || !solo || !konto.vraag);
}
function naamGo() {
  const n = $('resNaamIn').value; if (!nameOk(n)) { $('resNaamErr').textContent = t(naamFout(n)); return; }
  $('resNaamErr').textContent = ''; $('resNaamIn').blur(); window.scrollTo(0, 0); asGuest(n); naamUi(); if (DUEL && DUEL.k) meld(DUEL.k);   // je vriend kreeg je rit al, nu ook met je naam erbij
}
$('resNaamGo').addEventListener('click', naamGo); $('resNaamIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') naamGo(); });
$('resAcc').addEventListener('click', () => kontoOpen('nieuw', true));
// welkom: de eerste keer naam intikken, daarna meteen je sleeër kiezen
const ks = kontoScherm($('acct'), { t, nameOk, cleanName, naamFout, naamVorm, lang: LANG, logo: (($('logo') || {}).innerHTML || '<h1>SLEDDOR</h1>').replace(/id="(\w+)"/g, 'id="$1K"').replace(/#(snowcap|amber|letters\w*)\b/g, '#$1K') });
let kontoOpen = () => {}, kontoPaint = null;
{
  for (const b of document.querySelectorAll('.langSw button')) { b.classList.toggle('on', b.dataset.lang === LANG); b.addEventListener('click', () => setLang(b.dataset.lang)); }
  if (LINKROOM) $('acInvTip').classList.remove('hide');
  $('gsName').value = lsGet('sleerace.naam');
  const gsGo = () => {
    const n = $('gsName').value; if (!nameOk(n)) { $('gsErr').textContent = t(naamFout(n)); return; }
    $('gsErr').textContent = ''; $('gsName').blur(); window.scrollTo(0, 0);
    const first = !lsGet('sleerace.look'); lsSet('sleerace.naam', cleanName(n));
    if (first && (LINKROOM || ONLINE)) lsSet('sleerace.look', JSON.stringify(randomLook()));   // uitgenodigd: je vriend zit te wachten, dus meteen de kamer in, met een mannetje dat niemand anders heeft. Aanpassen kan altijd via het rondje linksboven
    else if (first) { asGuest(n); openMaker(true); return; }
    asGuest(n);
  };
  $('gsGo').addEventListener('click', gsGo); $('gsName').addEventListener('keydown', (e) => { if (e.key === 'Enter') gsGo(); });
  // accounts (20 dec, konto.js): naam + wachtwoord. Ingelogd = meteen spelen; anders eerst het accountscherm (of "spelen zonder account").
  // 22 dec (Andy koos 'vlotte start'): wie nieuw is, staat meteen op de berg met één knop. Je naam vragen we na de eerste race, een account pas als er
  // iets te bewaren valt. Alleen wie via een kamerlink komt, geeft eerst een naam: de anderen moeten zien wie je bent.
  const goOn = () => {
    if (nameOk(lsGet('sleerace.naam'))) { asGuest(lsGet('sleerace.naam')); return; }
    if (LINKROOM || ONLINE) { acMode = 'welkom'; acRender(); return; }
    acMode = ''; acRender(); lookLaad();   // ook wie zijn naam nog niet gaf, heeft een mannetje: anders bleef het rondje linksboven leeg (25 dec)
    if (coach.first() && !Q.has('k')) eerst(true);
  };
  kontoOpen = (m, fromGame, msg) => { $('setPop').classList.add('hide'); ks.open(m, fromGame, msg); acMode = 'konto'; acRender(); };
  const back = () => { acMode = ''; acRender(); layout(); if (kontoPaint) kontoPaint(); };
  ks.onDone = (r, inGame) => {
    tel.een('account');
    if (r.reload) { location.reload(); return; }
    if (kontoPaint) kontoPaint();
    if (!$('eerst').classList.contains('hide')) eerst(true);   // ingelogd op het eerste scherm: de knop "ik heb al een account" weg
    if (inGame) { back(); return; }
    if (!nameOk(lsGet('sleerace.naam'))) { $('gsName').value = konto.me.name; gsGo(); } else goOn();
  };
  // account verwijderd: wat op dit toestel staat, blijft, en het spel gaat verder zonder account. Je tijden gaan ook uit de rankings, en dit toestel krijgt een nieuw nummer
  ks.onWis = async () => { back(); const l = Object.keys(localStorage).filter((k) => k.startsWith('sleerace.spook.')).map((k) => k.slice(15)).map((p) => [p, (bewaard(p) || {}).t]).filter((x) => x[1]); if (await wereld.wis(l)) { lsSet('sleerace.dev', ''); location.reload(); } };
  ks.onNaam = (n) => { lsSet('sleerace.naam', n); versWacht = true; if (net) net.rename(); };
  ks.onClose = (inGame) => { if (inGame) { if (state === 'end') { konto.later(); naamUi(); } back(); } else goOn(); };
  $('eersteIn').addEventListener('click', () => kontoOpen('in', false));
  if (!ACCOUNT) { /* tests */ } else if (Q.get('account') === 'nep') goOn(); else konto.start({ ready: goOn, show: goOn, lost: () => kontoOpen('in', acMode === '', t('Log opnieuw in.')), nieuw: vers });
  // net ingelogd met een oud account (naam + wachtwoord) en het spel herlaadde: nu kiezen hoe je voortaan inlogt
  try { if (ACCOUNT && konto.me && sessionStorage.getItem('sleerace.koppel')) { sessionStorage.removeItem('sleerace.koppel'); setTimeout(() => kontoOpen('koppel', true), 300); } } catch (e) { /* geen opslag */ }
}

// De app op het beginscherm herlaadt nooit vanzelf: wie na 10 minuten terugkomt en niet midden in een race zit, begint vers op het startscherm
// (en krijgt zo ook de nieuwste versie).
{ let hidAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hidAt = Date.now(); return; }
    if (hidAt && Date.now() - hidAt > 10 * 60 * 1000 && state !== 'race' && state !== 'count') location.replace(location.pathname);
  }); }

// in een gewone race zeggen het beeld en het geluid genoeg: hier komt geen tekst meer bij
const VELTXT = { varken: 'KNOR!', kroko: 'HAP!', blazer: 'OMHOOG!', wolk: 'BOING!', taxi: 'TAXI!', schild: 'BOING!', kurk: 'PLOP!', bloem: 'BOING!', pluis: 'WIEEE!', kikker: 'KWAAAK!', trommel: 'BOEM BOEM!', geiser: 'PSSSJT!', drone: 'ZOEM!', luchtkussen: 'BOING!', drakennest: 'PIEP PIEP!', zweefkleed: 'FLAP FLAP!', bandstapel: 'BOING!', klapstoel: 'WIP!', lampion: 'BOING!', gloeizwam: 'BOING!', ruimtekwal: 'BLUB!' };   // wat er staat als je op een levende trampoline springt
const DIERTXT = { schaap: 'BÈÈÈ!', kip: 'TOK TOK!', gans: 'GAK GAK!', varken: 'KNOR!', bus: 'KLETTER!', pop: 'ZOEF!', mais: 'KRAAK!',
  cactus: 'AU!', tuimel: 'RITSEL!', mummie: 'BOEHOE!', schorp: 'PRIK!', gier: 'KRAAA!', kokos: 'TOK!', clown: 'TOET!', spiegel: 'RINKEL!', blik: 'KLETTER!',
  skier: 'PARDON!', pion: 'TOK!', stuitbal: 'BOING!', robot: 'BIEP BIEP!', speeltrein: 'TUUT TUUT!', blok: 'BONK!', donder: 'KRAAAK!', pinguin: 'KWAAK!', zeehond: 'ARF ARF!', orka: 'SPLASH!', poot: 'STAMP!', pegel: 'TING!', kist: 'KRAK!', vleer: 'FLADDER!', dynamiet: 'KABOEM!', duif: 'ROEKOE!', metro: 'TRING TRING!', bijl: 'ZWIEP!', ton: 'BONK!', yak: 'MOEEE!',
  tricera: 'HRMPF!', baby: 'PIEP!', raptor: 'KRIIII!', ptero: 'SKRAAA!', papegaai: 'KOPPIE KRAUW!', dpoot: 'STAMP!', happer: 'HAP!', boomval: 'KRAAK!', zuil: 'BONK!', totem: 'ZWIEP!', totemarm: 'ZWIEP!', piranha: 'HAP!', inslag: 'BOEM!', bres: 'BONK!',
  satelliet: 'PIEP PIEP!', zwerf: 'KLONK!', puin: 'KLETTER!', schuif: 'BONK!', ijsblok: 'KNAL!', ufolicht: 'WIEWIEWIE!',
  curl: 'KLOK!', hockey: 'BODYCHECK!', schaatser: 'ZOEF!', kaasdrager: 'OEPS, KAAS!', kaasje: 'PLOF!', muis: 'PIEP!', muizenval: 'KLAP!', wormpje: 'HAP!', badkuip: 'SPETTER!', doelwit: 'TING!', zebra: 'HIIIH!', struisvogel: 'POK POK!', flamingo: 'FLADDER!', bot: 'KRAK!', schedel: 'KLONK!', raptorbot: 'RAMMEL!', fossiel: 'KRAK!',
  vuurfontein: 'SISSS!', gil: 'IIIIEEE!', ijsvisser: 'HÉ, MIJN VIS!', eland: 'BÖÖÖH!', bij: 'BZZZ!', rups: 'HOBBEL BOBBEL!', mier: 'KRIEBEL!', beer: 'GROOOAR!', ridder: 'KLENG!', wacht: 'HALT!', valhek: 'KLENG!', harnas: 'RAMMEL!', bizon: 'SNUIF!', bandiet: 'HANDEN OMHOOG!', drasine: 'PIEP KNARS!',
  meeuw: 'KRIII KRIII!', vin: 'SPLASH!', walkind: 'WOEOEOE!', krab: 'KNIP KNAP!', geit: 'MÈÈÈ!', marmot: 'FIEEET!', steenslag: 'BONK!', hooglander: 'BOEOEOE!', doedel: 'TOEOEOET!', paal: 'BONK!', bootje: 'KLOTS!', haggis: 'PIEP PIEP PIEP!', libel: 'ZOEF!', vleesplant: 'HAP SLIK!', kikkertje: 'KWAK!', pers: 'PLET!', karton: 'PATS!', robotje: 'BLIEP BLOEP!',
  soldaat: 'POEF!', worp: 'PATS!', rolbal: 'PLOF!', sleetje: 'KIJK UIT!', jockey: 'WACHT OP MIJ!', keukenei: 'KRAK!', koekje: 'NIET OPETEN!', ijsbeeld: 'RINKEL!', luster: 'TINGELING!', butler: 'MIJN DIENBLAD!', koopman: 'KOOPJE!', kruik: 'KLETTER!', handkar: 'MELOENEN!', karavaan: 'PTOE!', straatkat: 'MIAUW!',
  professor: 'EUREKA!', vat: 'BLUB BLUB!', dakpan: 'KLETTER!', paraplu: 'FLAP FLAP!', eenwieler: 'WIEBEL WIEBEL!', acrobaat: 'HOPLA!', jongleur: 'MIJN KEGELS!', ober: 'UW SOEP!', poedel: 'KEF KEF!', schilder: 'MIJN SCHILDERIJ!', terras: 'MIJN KOFFIE!', macaron: 'KNAPPERIG!', brommer: 'PRUT PRUT!', compy: 'TJIRP TJIRP!', lavabom: 'SISSS!', koerier: 'MIJN PAKJE!', veegbot: 'BORSTEL BORSTEL!',
  fakkel: 'PAS OP, VUUR!', camman: 'MIJN CAMERA!', trainer: 'FLUIIIT!', fietser: 'TRING TRING!', zwanen: 'SSSSS!', kaasduo: 'OEPS, KAAS!', meelzak: 'POEF!', wafel: 'KNAPPERIG!', ooievaar: 'KLEPPER KLEPPER!', vuurkop: 'AU, HEET!', pilaar: 'BONK!', vuurbal: 'SISSS!', geitje: 'MÈÈÈ!', narwal: 'SPLASH!', poolvos: 'KEF KEF!', puffin: 'FLADDER!', ijsbrok: 'KRAK!', hapkist: 'HAP!', dukaat: 'TING!', gouddief: 'MIJN GOUD!', goudzuil: 'RINKELDEKINKEL!',
  shovel: 'PIEP, ACHTERUIT!', drilboor: 'DRRRRRR!', rotsblok: 'BONK!', popdoos: 'KNISPER!', filmrol: 'ACTIE!', hotdog: 'WAF WAF!', zoutvat: 'TE ZOUT!', plof: 'PLOF!', kraanv: 'KROE KROE!', vliegeraar: 'MIJN VLIEGER!', duizendp: 'AL DIE SCHOENEN!', mot: 'FLADDER!', komeetbrok: 'KRAK!', kwijt: 'GEVONDEN!' };
const BOTSTXT = { zweefkoe: 'MOEOEOE!', keeper: 'REDDING!', boei: 'DING DONG!', kogel: 'KLONK!', tand: 'AU, EEN TAND!', zonwiel: 'AU, HEET!', vonkarm: 'AU, HEET!', grondbloem: 'SISSS!', hondenslee: 'WOEF WOEF!', lieveheer: 'BOING!', kwal: 'BLUB!', schildpad: 'TOK!', robotarm: 'ZWIEP!', renpaard: 'HIIIH!', dressuur: 'HINNIK!', deegrol: 'PLATGEROLD!', garde: 'KLOP KLOP!', cobra: 'SSSSS!', clownauto: 'TOET TOET!', stelt: 'OEPS, EEN STELT!', mime: 'EEN ONZICHTBARE DOOS!', vluchter: 'HRMPF!', zweefauto: 'TUUT TUUT!', valmat: 'BOING!', klomp: 'KLIK KLAK!', stekel: 'AU, PRIK!', walrus: 'WAT EEN BUIK!', truckwiel: 'BOINK!', losband: 'BOING!', panda: 'KOPROL!', kever: 'HOP, OPZIJ!', slak: 'RUSTIG AAN!' };   // wat er staat als je ervan terugkaatst
const PLUKTXT = { dinoei: 'EI GEPAKT!', astro: 'ASTRONAUT GERED!', zuurstof: 'ZUURSTOF!', valster: 'DOE EEN WENS!', potgoud: 'EEN POT GOUD!', vonkbal: 'VONKEN!', worst: 'WORST!', dauw: 'DAUWDRUPPEL!', buit: 'BUIT!', goudvis: 'GOUDVIS!', arendsei: 'EEN ARENDSEI!', vuurvlieg: 'EEN LICHTJE!', choco: 'CHOCOMELK!', hoefijzer: 'DAT BRENGT GELUK!', bes: 'EEN AARDBEI!', muiltje: 'EEN GLAZEN MUILTJE!', kruiden: 'KRUIDEN!', gloeilamp: 'EEN GOED IDEE!', neus: 'EEN CLOWNSNEUS!', croissant: 'EEN CROISSANT!', dreumes: 'SPRING MAAR ACHTEROP!', noedels: 'SLURP!', tinkel: 'TINGELING!', tulp: 'TULPEN!', schub: 'EEN DRAKENSCHUB!', vis: 'VIS!', lampje: 'EVEN WRIJVEN!', kaartje: 'EEN GOUDEN KAARTJE!', lantaarn: 'EEN LAMPION!', lichtworm: 'EEN GLIMWORM!', sonde: 'SONDE GERED!' };
const BLIJTXT = { duiven: 'ROEKOE!', robohond: 'BLIEP WOEF!', mascotte: 'HIGH FIVE!', draakje: 'RAAWR!', mol: 'KIEKEBOE!', leeuwdans: 'TSJING BOEM!' };   // wie blij is dat je langskomt
const HOOSTXT = { cola: 'BRUISSSS!', pluis: 'ZWEEEEF!' };   // wie je de lucht in tilt
const POORTGELUID = { raam: 'poortraam', taart: 'poorttaart', tentdoek: 'poortdoek' };   // het glas en de taart klinken bovenop de klap
// een liaan die een trapeze is, een arend die een taxi is: zelfde rit, eigen klank en tekst
const opRail = (look) => (W.rails || []).some((q) => q.look === look), isTaxi = () => opRail('taxi'), isTrapeze = () => opRail('trapeze');
const KLANK = { taxi: { arend: 'luchttaxi', arendLos: 'taxilos' }, trapeze: { tarzan: 'hoepel', liatop: 'applaus' } }, klank = (ev) => { for (const k in KLANK) if (KLANK[k][ev] && opRail(k)) return KLANK[k][ev]; return ev; };
const WERELDTXT = ['NAAR HUIS!', 'SNOEPLAND!', 'ONDER WATER!', 'DE DINOTIJD!', 'ONDERSTEBOVEN!', 'DE KERMIS!'];   // Wormgat: achter elke poort een andere wereld
// de Flipperkast telt mee op het scorebord langs de baan (W.kast, wereld-flipper.js); veel curlingstenen kort na elkaar is een strike
const kast = (n) => { if (!W.kast) return false; W.kast.n += n; hud.klein('+' + big(n), 0.7, 'go'); return true; };
const TOONLADDER = [1, 1.122, 1.26, 1.335, 1.498, 1.682, 1.888, 2, 2.245];   // een sliert vlokken klimt de toonladder op
let steenN = 0, steenT = -9;
function steen() { if (raceT - steenT > 2.4) steenN = 0; steenT = raceT; steenN++; if (steenN === 5 || steenN === 9) { groot(t(steenN === 5 ? 'STRIKE!' : 'ALLES OMVER!'), 1.1, 'go'); snd.ev('goal'); view.kick && view.kick(); } else hud.klein(steenN > 1 ? 'x' + steenN : t('KLOK!'), 0.7, 'go'); }
const STIL = new Set(['push', 'shortcut', 'jump', 'crest', 'boost', 'pad', 'trickland', 'gate', 'draft', 'trick', 'starline', 'cave', 'caveOut', 'item', 'rock', 'avEnd']);
const LAWTXT = ['LAWINE!', 'NOG EEN LAWINE!', 'DE GROOTSTE LAWINE!'];   // Lawinevlucht: drie golven
const ITEM_USE = { bal: t('GOOI!'), bal3: t('GOOI!'), thermos: t('TURBO!'), schild: t('SCHILD AAN!'), ijs: t('IJSPLEK GELEGD!'), ster: t('KOMEET!'), storm: t('SNEEUWSTORM LOS!'), lawine: t('LAWINE LOS!') };
const ITEM_GOT = { bal: t('SNEEUWBAL!'), bal3: t('SNEEUWBAL x3!'), thermos: t('THERMOS!'), schild: t('SCHILD!'), ijs: t('IJSPLEK!'), ster: t('KOMEET!'), storm: t('SNEEUWSTORM!'), lawine: t('LAWINE!') };
let stormWas = false, incWas = false, spulW = null, spulC = null;
const spul = () => { if (spulW !== W) { spulW = W; spulC = spullen(W); } return spulC; };   // een wereld zonder sneeuw heeft haar eigen spullen (spullen.js); null = gewoon sneeuw
function fire() { if (state === 'race' && player.item && player.mode === 'race') { if (!RUSTIG) hud.banner((spul() && spul().gebruikt[player.item]) || ITEM_USE[player.item], 0.7, 'go'); snd.ev('use:' + player.item); useItem(R, player, T); coach.ev('use'); } }
$('item').addEventListener('pointerdown', (e) => { e.preventDefault(); fire(); });
// Veeg omhoog of omlaag op het speelveld (input.js) = item gebruiken, zonder je duim naar het vakje te brengen. Alleen als je er een hebt:
// anders blijft de duim een gewone voet. De stuurautomaat veegt niet.
feet.onSwipe = () => { if (auto || paused || held || state !== 'race' || !player.item || player.mode !== 'race' || !$('pausePop').classList.contains('hide')) return false; fire(); return true; };
window.addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); fire(); } });

function layout() {
  const w = stage.clientWidth, h = stage.clientHeight;
  // De HUD schaalt op wat echt zichtbaar is. Safari op iOS rekent 'vh' zonder adresbalk en tabbladen: dan was de HUD te groot en schoof het itemvak over de snelheid.
  // Staand (20 dec, Andy: "dan portrait zetten"): het spel speelt ook rechtop. De maat rekent dan op de breedte: 40 em breed, zoals de hoogte van een liggende iPhone.
  const st = h > w * 1.05; stage.classList.toggle('staand', st); document.documentElement.classList.toggle('staand', st); stage.style.setProperty('--h', h + 'px');
  stage.style.fontSize = (st ? Math.min(w * 0.025, h * 0.0135) : Math.min(w * 0.0125, h * 0.025)) + 'px';
  view.resize(w, h); hud.layout(); eindPas(); if (rad) rad.maat(); if (kist) kist.maat(); if (podium) podium.maat();
  acRender();
}
window.addEventListener('resize', layout); window.addEventListener('orientationchange', () => setTimeout(layout, 250));
if (window.visualViewport) window.visualViewport.addEventListener('resize', layout);   // iOS: balken van Safari verschijnen of verdwijnen
layout();

// ---- moeilijkheid per speler (startscherm) en verborgen tuning-paneel (drie keer tikken linksboven)
const isFeest = (id) => !!(TRACKS[id] && (TRACKS[id].arena || TRACKS[id].massa || TRACKS[id].laatst));
const laatstIds = () => BK.BERGEN.filter((c) => LAATST_PISTES[c.id]).map((c) => laatstId(LAATST_PISTES[c.id]));   // Laatste Slee: één piste per berg
const feestIds = () => { const l = laatstIds(), k = l.findIndex((id) => !open(id)); return [...(k < 0 ? l : l.filter((id, i) => i <= k || open(id))), ...TRACK_IDS.filter(isFeest)]; };   // de eerste berg die nog dicht is, staat er als lokkertje bij
const isRace = (id) => !!(TRACKS[id] && !TRACKS[id].free && !isFeest(id));
const RACE_IDS = [...BK.BERGEN.flatMap((c) => [...c.pistes, ...(BAZEN[c.id] ? [BAZEN[c.id].piste] : [])]), ...TRACK_IDS.filter((id) => isRace(id) && !BK.PISTES.includes(id))];   // berg per berg, de gemakkelijkste eerst, en bovenaan elke berg zijn baas
const kindOf = (id) => (isFeest(id) ? 'feest' : isRace(id) ? (VRIJP ? 'vrij' : 'race') : 'vrij');
// ---- het startscherm (menu.js): vijf manieren van spelen onderaan (Andy, 22 dec: de spelmodi blijven), vegen kiest de piste
const GOUDKL = '#d98a00';   // het lint van een gouden berg
const TROF = IK.beker;   // 23 dec: de gekleurde beker (iconen.js)
const lijnen = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO = {
  race: IK.race,
  vrij: IK.vrij,
  feest: IK.feest,
  samen: IK.samen,
  kroon: ik('kroon', 'kroon'),   // altijd: sneller dan de baas
  berg: lijnen('<path d="M2.500 19.500L9 7l4 6.500L15.500 10l6 9.500z" fill="currentColor"/>'),
  goud: ik('goud', 'kroon'),   // goudstaven: de gouden pistes
  kaart: IK.kaart,
  week: IK.week, vandaag: IK.vandaag,
  beker: TROF,
  podium: IK.ranking,
  weg: IK.sluiten,
  vlag: lijnen('<path d="M5 4l12 8-12 8z" fill="currentColor"/>'),
  deel: IK.delen,
  deur: IK.verlaten,
  vink: lijnen('<path d="M4.500 12.500l5 5L19.500 7" stroke-width="4"/>'),
  pijl: lijnen('<path d="M8.500 4L17 12l-8.500 8" stroke-width="4"/>'),
};
const VIAP = TRACKS[Q.get('p')] ? Q.get('p') : '';   // een piste uit het adres mag altijd
const open = (id) => id === VIAP || (isExp(id) ? expOpen(id) : BK.pisteOpen(id) || isDag(id));
const keuze = { race: '', beker: '', vrij: '', feest: '', samen: isExp(PISTE) ? 'boost' : PISTE };   // wat er per manier van spelen gekozen is
{ const los = RACE_IDS.filter(open), v = store('sleerace.race'); keuze.race = isRace(PISTE) && (open(PISTE) || isExp(PISTE)) && !VRIJP && !CUP ? PISTE : los.includes(v) || (isGoud(v) && open(v)) ? v : los.filter((x) => !TRACKS[x].baas).pop(); }
{ const v = store('sleerace.feest'); keuze.feest = isFeest(PISTE) ? PISTE : isFeest(v) && (TRACK_IDS.includes(v) || (isLaatst(v) && open(v))) ? v : laatstIds()[0]; }
{ const v = store('sleerace.vrijpiste'); keuze.vrij = VRIJP ? PISTE : isRace(v) && BK.gereden(v) && !(TRACKS[PISTE].free) ? v : 'vrij'; }
{ const b = BK.best(), los = BK.CUPS.filter((c) => BK.cupOpen(c.id)); keuze.beker = CUP ? CUP.cup : (los.find((c) => b[c.id] !== 0) || los[0] || BK.CUPS[0]).id; }
let HUB = CUP ? 'beker' : kindOf(PISTE);
const vrijIds = () => ['vrij', ...BK.PISTES.filter((p) => BK.gereden(p))], samenIds = () => { const oud = PAD.lees().oud, st = totalStars(), l = [...RACE_IDS.filter((id) => !TRACKS[id].baas && (oud || open(id))), ...BK.gouden().filter(BK.goudOpen), ...(PAD.padOpen('feest', st) ? [...laatstIds().filter((id) => oud || open(id)), ...TRACK_IDS.filter(isFeest)] : []), ...(PAD.padOpen('vrij', st) ? TRACK_IDS.filter((i) => TRACKS[i].free) : [])], k = keuze.samen; return !k || l.includes(k) ? l : [...l, k]; };   // wat de starter van een kamer koos, zie je ook als je het zelf nog niet vrijspeelde
const naamP = (id) => (TRACKS[id].free ? t('Trickrun') : TRACKS[id].name);
const beeldVan = (id) => { if (isGoud(id)) return { p: id, sp: false, nacht: false }; const q = TRACKS[id] || {}, b = q.beeld || id; return { p: b, sp: !!q.spiegel, nacht: !!q.night && b !== id && !TRACKS[b].night }; };
// de gemaakte piste van de dag: de sticker van wie er achter je aan zit, en wat er vandaag speciaal is ('Turbodag: iedereen rijdt veel sneller')
const naamVan = (id) => { const m = leesId(id.slice(7)); return [t(m.g[1]), t(m.h[1])]; }, gastSticker = (id) => (TRACKS[id].sticker ? stickBeeld(TRACKS[id].sticker) : ''), gastZin = (id) => { const r = TRACKS[id].regel, n = t(r.naam).replace('!', ''); return r.id === 'nieuw' ? t(r.zin) : n[0] + n.slice(1).toLowerCase() + ': ' + t(r.zin); };
const goudLijst = () => { const l = BK.gouden(); return l.includes(keuze.race) ? l : [keuze.race, ...l]; };   // de gouden piste van een uitdaging hoort erbij, ook als je die berg zelf nog niet won
// RACE: de piste van de dag (vanaf je tweede dag), de expeditie, en dan het pad: alles van de bergen die open zijn, en van elke berg op slot de eerste piste. Zo zie je wat er nog komt.
const raceLijst = () => { const st = totalStars(), l = [...(dagMag() || isDag(keuze.race) ? [dagId()] : []), ...(isExp(keuze.race) ? [keuze.race] : weekOpen() ? [expNu()] : []), ...RACE_IDS.filter((id) => { const c = BK.bergVan(id); return !c || PAD.padOpen(c.id, st) || c.pistes[0] === id || BK.gereden(id); })]; return l.includes(keuze.race) || !TRACKS[keuze.race] ? l : [...l, keuze.race]; };
const bergSlot = (berg) => (berg && !BK.bergOpen(berg.id) ? berg.id : '');   // deze berg is nog op slot
function menuLijst(m) { return m === 'race' ? isGoud(keuze.race) ? goudLijst() : raceLijst() : m === 'feest' ? feestIds() : m === 'vrij' ? vrijIds() : m === 'samen' ? samenIds() : BK.CUPS.map((c) => c.id); }
function menuData(m) {
  const l = menuLijst(m), i = Math.max(0, l.indexOf(keuze[m]));
  if (m === 'samen' && !ONLINE) { const id = bouwt ? bouwt.id : PISTE, vr = bouwt ? bouwt.vr : VRIJP; return { n: 1, i: 0, tegel: () => [id, false, false], stuk: () => ({ hub: true, wereld: [id, vr], naam: t('SAMEN'), go: '' }) }; }
  return { n: l.length, i, tegel: (k) => (m === 'race' ? (isDag(l[k]) ? [l[k], false, false, true, t('VANDAAG'), '', gastSticker(l[k])] : isExp(l[k]) ? [l[k], !open(l[k]), false, true, t('EXPEDITIE'), `${ASSETS}exp/tegel-${expVan(l[k]).id}.webp`] : TRACKS[l[k]].baas ? [l[k], !open(l[k]), false, !BK.baasWinst(TRACKS[l[k]].baas), t('BAAS'), `${ASSETS}bazen/${TRACKS[l[k]].baas}-${BK.baasWinst(TRACKS[l[k]].baas) ? 'au' : 'boos'}.webp`] : [l[k], !open(l[k]), !!k && BK.bergVan(l[k]) !== BK.bergVan(l[k - 1]), !BK.gereden(l[k]) && (open(l[k]) ? PAD.nodig((BK.bergVan(l[k]) || {}).id) > 0 || isGoud(l[k]) : !!bergSlot(BK.bergVan(l[k]))), open(l[k]) || !bergSlot(BK.bergVan(l[k])) ? '' : '★ ' + PAD.nodig(BK.bergVan(l[k]).id)]) : m === 'beker' ? [BK.CUPS[k].pistes[0], !BK.cupOpen(l[k]), false] : TRACKS[l[k]].laatst ? [l[k], m === 'feest' && !open(l[k]), false, m === 'feest' && !(laatstLees()[l[k]] || {}).w, '', `${ASSETS}laatst/${BK.bergVan(l[k]).id}.webp`] : [l[k], false, false]), stuk: (k) => {
    const id = l[k], berg = BK.bergVan(id), prijzen = [TROF, () => prijsOpen(), t('Prijzenkast')], rang = [(weekOpen() ? chud.knop() : ICO.podium) + (whud.aantal() ? `<em>${whud.aantal()}</em>` : ''), () => rankOpen(), t('Ranking')];
    if (m === 'race' && isDag(id)) {   // een gemaakte piste (pistemaker.js) heet naar wie er achter je aan zit, en die zie je ook; anders heet de dag naar zijn gekke regel
      const rec = records()[id], Q = TRACKS[id], st = gastSticker(id), tijd = rec ? `<b>${fmtTime(rec)}</b>${whud.plaats(id)}${whud.terug(id)}` : '';
      return { wereld: [id, false], naam: st ? naamVan(id) : t(Q.regel.naam).replace('!', ''), doek: t('Piste van de dag'), kleur: '#e5352b', go: 'START', rij: tijd, gast: st, zin: st ? gastZin(id) : Q.name + ': ' + t(Q.regel.zin), links: rang, rechts: prijzen };
    }
    if (m === 'race' && isExp(id)) {   // de expeditie van de week: het hoofdstuk van vandaag, de zeven stappen en de slee die je wint
      const X = expVan(id), q = TRACKS[id].exp, los = open(id), s = stand(X.id);
      return { wereld: [id, false], naam: TRACKS[id].name, doek: t(X.naam), kleur: X.kleur, dicht: !los, go: 'START', rij: `<span class="mWeg x">${wegHtml({ basis: ASSETS, exp: X.id, nr: q.nr, klaar: s, slee: X.slee, kan: (n) => open(expId(X.id, n)) })}</span>`, zin: los ? t(q.zeg) : t('Morgen gaat het verhaal verder!'), rechts: prijzen };
    }
    if (m === 'race' && TRACKS[id].baas) {   // de baas van deze berg: zijn hartjes en de slee die je kan winnen
      const q = BAZEN[TRACKS[id].baas], los = open(id), n = BK.baasWinst(q.id), rec = records()[id], tel = BK.baasTel(berg);
      return { wereld: [id, false], naam: q.naam, doek: berg.naam, kleur: berg.kleur, dicht: !los, go: 'START',
        rij: los ? `<span class="mHart">${baasH.hartjes(n ? 0 : q.hart, q)}</span>${n ? `<b>${rec ? fmtTime(rec) : '✓'}</b>` : `<img class="mSlee" src="${ASSETS}winkel/${q.slee}.webp" alt="">`}` : `<span class="mWeg">${Array.from({ length: BK.BAAS_NODIG }, (_, i) => `<i class="${i < tel ? 'd' : ''}">${i < tel ? '✓' : ''}</i>`).join('')}</span>`,
        zin: los ? (n ? '' : t(q.vrouw ? 'Versla haar en je krijgt haar slee' : 'Versla hem en je krijgt zijn slee')) : t('Rij eerst {0} pistes van de {1}', BK.BAAS_NODIG, berg.naam), links: los ? rang : null, rechts: prijzen };
    }
    if (m === 'race') {
      const G = isGoud(id), los = open(id), rec = records()[id], vorige = G ? gewoon(id) : berg && berg.pistes[berg.pistes.indexOf(id) - 1], slot = !G && !los && bergSlot(berg);
      return { wereld: [id, false], naam: G ? TRACKS[id].kortNaam : TRACKS[id].name, doek: G ? t('GOUDEN {0}', berg.naam) : berg ? berg.naam : '', kleur: G ? GOUDKL : berg && berg.kleur, dicht: !los, go: 'START',
        rij: los ? `<span class="mSter">${starsOf(id).map(STAR).join('')}</span>${whud.medaille(id, rec)}${rec ? `<b>${fmtTime(rec)}</b>` : ''}${whud.plaats(id)}${whud.terug(id)}<em>${[0, 1, 2].map((q) => sterTekst(id, q, fmtTime)).join(' · ')}</em>` : slot ? padH.stand(slot) : '',
        zin: los ? '' : slot ? padH.nogTekst(padH.nog(slot)) : vorige ? t('Rij eerst {0} uit', TRACKS[vorige].name) : '',
        links: los ? rang : null, rechts: prijzen };
    }
    if (m === 'beker') {
      const c = BK.CUPS[k], los = BK.cupOpen(c.id), v = BK.vorigeCup(c), slot = los ? '' : c.sterren ? 'ster' : bergSlot(c), b = BK.best()[c.id], loopt = CUP && CUP.cup === c.id && CUP.i > 0 ? CUP : null, nu = loopt ? loopt.i : 0;
      return { wereld: [c.pistes[nu], false], naam: c.naam, dicht: !los, go: loopt ? t('RACE {0}', nu + 1) : 'START',
        rij: los ? (loopt ? '' : `<img class="mBek" src="${bekerBeeld(c.id, b)}" alt="">`) + `<span class="mWeg">${c.pistes.slice(0, BK.lengte(c.id)).map((p, q) => `<i class="${q < nu ? 'd' : q === nu ? 'n' : ''}">${q < nu ? '✓' : q + 1}</i>`).join('')}</span>` : slot ? padH.stand(slot) : '',
        zin: loopt ? t('Je staat {0}', ord(BK.standings(CUP).findIndex(([x]) => x === String(player.id)) + 1)) : los ? '' : slot ? padH.nogTekst(padH.nog(slot)) : t('Haal eerst de beker van de {0}', (v || c).naam),
        links: loopt ? [ICO.weg, () => { if (!zeker($('mL'))) return; BK.stop(); CUP = null; menu.teken(); }, t('Stoppen')] : null, rechts: prijzen };
    }
    if (m === 'vrij') {
      const med = Number(store('sleerace.medaille')) || 0;
      return { wereld: [id, isRace(id)], naam: naamP(id), doek: berg ? berg.naam : '', kleur: berg && berg.kleur, go: 'START',
        rij: isRace(id) ? `${KR.KRIS}<b>${KR.aantal(id)}/${KR.PER}</b>` : [0, 1, 2].map((q) => `<span class="${q < med ? '' : 'nog'}">${MEDAL(2 - q)}</span>`).join(''),
        zin: l.length < 2 ? t('Race een piste uit, dan kan je ze hier vrij rijden') : id === 'vrij' && !med ? t('spring, draai en scoor punten') : '', links: [krisBeeld(KR.gekozenTruc()), () => trucOpen('truc'), t('Tricks')], rechts: prijzen };
    }
    if (m === 'feest' && TRACKS[id].laatst) {   // Laatste Slee op deze berg: hoe vaak je er al won
      const q = laatstLees()[id], los = open(id), slot = bergSlot(berg);
      return { wereld: [id, false], naam: t('Laatste Slee'), doek: berg.naam, kleur: berg.kleur, dicht: !los, go: 'START', rij: los && q ? (q.w ? `${TROF}<b>×${q.w}</b>` : `<b>${ord(q.b)}</b>`) : slot ? padH.stand(slot) : '', zin: los ? (q ? '' : TRACKS[id].hook) : slot ? padH.nogTekst(padH.nog(slot)) : '', rechts: prijzen };
    }
    if (m === 'feest') return { wereld: [id, false], naam: TRACKS[id].name, zin: TRACKS[id].hook, go: 'START', rechts: prijzen };
    const h = starter(), mine = h && h.id === net.id, bezig = raceOn(), f = favs().find((x) => x.code === ROOM), kl = (q) => { const o = cleanLook(q); return o ? o.jas : '#39c6f0'; };
    return { wereld: [id, false], naam: naamP(id), doek: esc(t('Kamer') + ' ' + (f ? f.naam : aliasOf(ROOM) || ROOM.slice(0, 6))), kleur: '#23b26d', go: 'START', goUit: bezig || !onlineKlaar || (!!h && !mine),
      rij: `<span class="mWie">${[[myName(), kl(player.look), ''], ...peersNow.map((p) => [p.name, kl(p.look), wieT(p.name, 'kamer')])].slice(0, 8).map(([x, q, w]) => `<i style="--j:${q}"${w}>${esc(x)}</i>`).join('')}</span>${onlineKlaar && !bezig && !peersNow.length ? `<span class="mNodig"><button data-nodig>${ICO.deel}${t('Nodig iemand uit')}</button></span>` : ''}`,
      zin: !onlineKlaar ? onlineStand : bezig ? t('Race bezig. Je rijdt de volgende mee!') : h && !mine ? t('{0} start', esc(h.name)) : '',
      links: [ICO.deel, kamerDeel, t('DEEL LINK')], rechts: [ICO.deur, () => { kamerUit(); hubSet('samen'); }, t('Verlaten')] };
  } };
}
// een kind tikt snel mis: wat je niet kan terugdraaien, vraagt binnen drie tellen een tweede tik
function zeker(b) { if (b.dataset.zeker) { delete b.dataset.zeker; return true; } const was = b.getAttribute('aria-label'); b.dataset.zeker = '1'; b.setAttribute('aria-label', t('Zeker?')); setTimeout(() => { if (b.dataset.zeker) { delete b.dataset.zeker; if (b.getAttribute('aria-label') === t('Zeker?')) b.setAttribute('aria-label', was); } }, 3000); return false; }
const modusSlot = (m) => (['beker', 'vrij', 'feest'].includes(m) && !CUP && !DUEL ? padH.nog(m) : 0);   // zoveel sterren ontbreken er nog; RACE en SAMEN zijn er altijd
function menuKies(m, k) {
  const v = menuLijst(m)[k]; keuze[m] = v; const sl = { race: 'sleerace.race', vrij: 'sleerace.vrijpiste', feest: 'sleerace.feest' }[m]; if (sl) store(sl, v);
  if (m === 'beker') { if (CUP && CUP.cup !== v) CUP = null; else if (!CUP) { const c = BK.current(); CUP = c && c.cup === v ? c : null; } }
  if (m === 'samen' && ONLINE) { if (!starter()) hostSince = Date.now(); net.rename(); }   // wie in de kamer een piste kiest, is de starter
}
function hubSet(m) {
  if (modusSlot(m)) { if (HUB !== m) { padH.zeg(m); return; } m = 'race'; }   // nog op slot: zeg hoeveel sterren er ontbreken
  if (DUEL) { DUEL = null; if (!bouwt) maakSpook(); duelPaint(); }
  if (m !== 'samen') kamerUit(); else if (!ONLINE) { duelsUi(); duelsKijk(); samen.teken(); samen.kijk().then((ja) => { if (ja) kistKlaar(); duelsUi(); }); }   // alleen racen, uitdagen en een kamer staan los van elkaar: je zit pas in een kamer als je er een kiest
  HUB = m; CUP = null; if (m === 'beker') { const c = BK.current(); if (c && c.cup === keuze.beker) CUP = c; else if (c) { keuze.beker = c.cup; CUP = c; } }
  menu.mode = m; menu.teken(0); goudTeken(); padH.teken(); vandaagK.teken();
}
$('mKop').addEventListener('click', (e) => { if (e.target.closest('[data-nodig]')) { kamerDeel(); return; } const x = e.target.closest('[data-rit]'); if (x) { keuze.race = x.dataset.rit; store('sleerace.race', keuze.race); menu.teken(0); return; } if (e.target.closest('.mSter')) $('mKop').classList.toggle('doelen'); });   // tik op de sterren: waarvoor ze zijn
const menu = createMenu({ $, stage, basis: ASSETS, modi: [['race', t('RACE'), ICO.race], ['beker', t('BEKER'), TROF], ['vrij', t('VRIJ'), ICO.vrij], ['feest', t('FEEST'), ICO.feest], ['samen', t('SAMEN'), ICO.samen]],
  data: menuData, kies: menuKies, beeld: beeldVan, modus: (m) => hubSet(m), slot: (m) => (modusSlot(m) ? PAD.nodig(m) : 0), vast: () => { if (!ONLINE) return false; const h = starter(); return !!h && h.id !== net.id; },
  wereld: { is: (id, vr) => id === PISTE && !!vr === VRIJP && !bouwt, nu: () => PISTE, bezig: () => !!bouwt, wissel } });
// ---- het pad met sterren (23 dec): pad.js en doelen.js zijn de regels, padhud.js is wat je ziet
const padH = createPadHud({ $, basis: ASSETS, snd, hap, ico: ICO, munt: COIN, fmt: fmtTime, berg: (id) => BK.BERGEN.find((c) => c.id === id) || null, bergen: () => BK.BERGEN, bergVan: BK.bergVan, vol: BK.bergVol, baas: (p) => baasBij(p), feest: (n) => party(n), meld: (x) => meldMenu(x), kaart: () => kaart.open(), vandaag: dagVan,
  verdien: earn, tricks: () => KR.TRICKS.filter((x) => KR.open(x)).length, kist: (o) => kist.open(o), bezig: () => rad.aan || kist.aan || podium.aan,
  naar: (id) => {   // de knop op het scherm NIEUW: meteen naar wat er net openging
    if (id === 'truc') { trucOpen('truc'); return; } if (id === 'vandaag') { if (state === 'end') naarMenu('race'); $('sVandaag').click(); return; } const c = BK.BERGEN.find((x) => x.id === id), m = c || id === 'week' ? 'race' : id === 'ster' ? 'beker' : id;
    if (c) { keuze.race = c.pistes.find((p) => !BK.gereden(p)) || c.pistes[0]; store('sleerace.race', keuze.race); } else if (id === 'week') keuze.race = expNu(); else if (id === 'ster') keuze.beker = 'ster';
    if (state === 'end') naarMenu(m); else hubSet(m); } });
// ---- jouw plaats in de wereld (23 dec): wereld.js en bijnaam.js zijn de regels, wereldhud.js is wat je ziet
startMelden({ api: Q.get('namenapi') || 'https://sleddor.andy-636.workers.dev/api/namen/', mag: () => !navigator.webdriver || Q.has('namenapi') });
const privacy = createPrivacy({ $, esc, tel, hap, dev: DEV, sbord: RANK_API, duel: DUEL_API, ids: DU.mijnIds, mag: () => !navigator.webdriver || Q.has('rankapi'), konto: () => !!konto.me, naarKonto: () => kontoOpen('account', true),
  nieuw: () => { if (DUEL) { DUEL.naam = zicht(DUEL.naam); duelPaint(); if (!$('eerst').classList.contains('hide')) eerst(true); } for (const p of peersNow) if (p.name) p.name = zicht(p.name); duelsUi(); if (samen) samen.teken(); lobbyUi(); } });
const wereld = createWereld({ api: RANK_API, dev: DEV, mag: () => !navigator.webdriver || Q.has('rankapi'), naam: bijnaam, eigen: bewaard });
const kanRij = (p) => !!TRACKS[p] && (!isDag(p) || p === dagId()), baasBij = (p) => BAZEN[(BK.bergVan(p) || {}).id] || null;
comp = createCompetitie({ api: RANK_API, dev: DEV, mag: () => !navigator.webdriver || Q.has('rankapi'), naam: bijnaam });
const chud = createCompetitieHud({ basis: ASSETS, comp, ord, naam: (dev, naam) => vrienden()[dev] || naam, ico: ICO });
const whud = createWereldHud({ $, comp: { blad: chud.blad, ververs: comp.ververs }, basis: ASSETS, snd, hap, ico: ICO, fmt: fmtTime, wereld, dev: DEV,
  naam: (p) => TRACKS[p].name, beeld: (p) => `${ASSETS}start/${beeldVan(p).p}-k.webp`, baas: baasBij, sleutel: (p) => (p === PISTE && spook ? spook.key : trackKey(buildWorld(p))), record: (p) => records()[p] || 0, kan: kanRij, feest: (n) => party(n), pas: eindPas, prijs: (id) => { const n = prijs.geef(id); if (n) prijsUi([n]); else if (id === 'terug') pil(ICO.vink + t('TERUGGEPAKT!')); }, vs: (ik, hij, naam) => vsStand(ik, hij, naam),
  rivaal: async (p, dev, naam) => { let d; try { d = await haal(RANK_API + p + '/' + dev); } catch (e) { nietDaar(); return; } dichtAlles(); await duelStart({ ...d, p, naam }, '', true); },
  baasRace: async (p) => { let r; try { r = await LADDER.baasRit(ASSETS, p); } catch (e) { nietDaar(); return; } const q = baasBij(p); dichtAlles(); await duelStart({ p, naam: q.naam, t: r.t, g: r.g, vorm: q.slee }, '', true); } });
const dichtAlles = () => { for (const id of ['rankPop', 'dagPop', 'kaart']) $(id).classList.add('hide'); };
wereld.ruim(kanRij);
function rankOpen(wie, blad) { whud.open(TRACKS[wie] ? wie : HUB === 'race' ? keuze.race : isRace(PISTE) ? PISTE : 'boost', blad || (TRACKS[wie] ? 'piste' : whud.aantal() ? 'plaatsen' : weekOpen() ? 'comp' : 'piste')); $('rankPop').querySelector('[data-t="comp"]').classList.toggle('hide', !weekOpen()); }
// een handvol borden nakijken bij het openen en bij het terugkomen: ging er iemand voorbij?
let compKeek = 0; const wereldKijk = () => { if (state === 'menu' && !ONLINE && !document.hidden) wereld.ronde([...(dagMag() ? [dagId()] : []), ...RACE_IDS, ...BK.gouden()]).then((ja) => { if (ja && state === 'menu') menu.teken(); }); if (state === 'menu' && !ONLINE && !document.hidden && Date.now() - compKeek > 120000) { compKeek = Date.now(); comp.ververs().then((ja) => { if (ja && state === 'menu') menu.teken(); }); } };
setTimeout(wereldKijk, 1500); document.addEventListener('visibilitychange', wereldKijk);
// ---- VANDAAG en de kaart (22 dec)
const dagKnop = () => { const q = DAG.radStand(), e = $('sRad'), d = q.klaar ? q.dag : q.dag + 1; e.classList.toggle('vol', q.klaar); e.querySelector('span').innerHTML = miniRad(DAG.radVan(d).id) + `<u>×${DAG.maal(d)}</u>`; e.querySelector('b').textContent = q.klaar ? t('DAG {0}', d) : t('MORGEN'); e.querySelector('em').textContent = q.klaar ? '!' : ''; };
// ---- de gouden pistes (goud.js): goudstaven onder het rad. Eén tik en alles wat je ziet, is van goud; nog een tik en je bent terug
const goudAan = () => HUB === 'race' && isGoud(keuze.race);
function goudTeken() {
  const e = $('sGoud'), l = BK.gouden(), aan = goudAan(), nieuw = l.filter((id) => open(id) && !BK.gereden(id)).length; e.classList.toggle('hide', (!l.length && !aan) || HUB !== 'race'); if (!l.length && !aan) { $('startScr').classList.remove('goud'); return; }
  e.classList.toggle('aan', aan); e.querySelector('span').innerHTML = aan ? ICO.berg : ICO.goud; e.querySelector('b').textContent = aan ? t('GEWOON') : t('GOUD'); e.querySelector('em').textContent = aan || !nieuw ? '' : nieuw; $('startScr').classList.toggle('goud', aan);
}
function goudWissel(naar) {
  const l = BK.gouden(), uit = goudAan() && !naar; if ((!l.length && !uit) || ONLINE) return;
  if (uit) keuze.race = RACE_IDS.includes(gewoon(keuze.race)) ? gewoon(keuze.race) : 'boost';
  else { const g = goudId(isDag(keuze.race) ? beeldVan(keuze.race).p : keuze.race); keuze.race = naar || (l.includes(g) && open(g) ? g : l.find((x) => open(x) && !BK.gereden(x)) || l.find(open) || l[0]); }
  store('sleerace.race', keuze.race); goudFlits(!uit); if (HUB !== 'race') hubSet('race'); else menu.teken(0); goudTeken();
}
function goudFlits(aan) { const f = $('goudFlits'); f.className = ''; f.getBoundingClientRect(); f.className = aan ? 'aan' : 'uit'; snd.ev(aan ? 'goudaan' : 'gouduit'); hap.ask(aan ? 'goed' : 'tik'); clearTimeout(f.t); f.t = setTimeout(() => { f.className = 'hide'; }, 900); }
$('sGoud').addEventListener('click', () => goudWissel());
const kBeeld = (id, k = '') => isGoud(id) ? `${ASSETS}start/${id}${k || '-k'}.webp` : `${ASSETS}${k ? 'start' : 'pistes'}/${beeldVan(id).p}${k}.webp`;
// een vriend uitdagen vanaf een kaartje: heb je er al een rit, dan meteen de link; anders eerst een tijd rijden (de knop op het eindscherm deelt hem dan)
function daagVanaf(id, knop) {
  if (!bewaard(id)) { meldMenu(t('Rij eerst een tijd, dan kan je uitdagen')); return; }
  duelShare(knop, id, '', () => { knop.innerHTML = ICO.deel; });
}
function rijNu(id) { if (HUB !== 'race') hubSet('race'); keuze.race = id; if (!isDag(id)) store('sleerace.race', id); goudTeken(); rij(id); }
const vandaag = createVandaag({ $, munt: COIN, dag: () => { const id = dagId(), q = TRACKS[id], rec = records()[id]; const st = gastSticker(id); return { id, naam: st ? '' : q.name, regel: st ? q.name : t(q.regel.naam), zin: st ? gastZin(id) : t(q.regel.zin), beeld: kBeeld(id), spiegel: q.spiegel, sticker: st, tijd: rec ? fmtTime(rec) : '' }; },
  start: rijNu, daag: daagVanaf, rank: rankOpen, terug: dagKnop });
// het dagelijkse rad (rad.js): een eigen scherm, getekend door dezelfde 3D-motor. Zolang het open is, staat de wereld erachter stil (frame, onderaan).
let radDag = 0;
// Het rad, een kist en het podium tekenen op hetzelfde beeld als de wereld. Zolang staat dat gewoon: niet gespiegeld (een gouden piste) en niet opzij (de veegwenk van menu.js).
// Tot 25 dec werd zijn stand bewaard en teruggezet: sprong het rad open terwijl de wenk bezig was, dan bleef het beeld een vijfde opzij staan, tot in de race.
const beeldVrij = (aan) => { const c = $('c'); if (aan) { menu.recht(true); c.style.scale = c.style.transform = ''; } else c.style.scale = c.dataset.sp ? '-1 1' : ''; };
rad = createRad({ $, stage, snd, hap, munt: COIN, pano: ART + 'pano.webp', renderer: motor, kind: () => (view.mannetje ? view.mannetje() : null) || null, kop: () => $('meAv').getAttribute('src') || '', munten: () => shop.p, verdien: earn,
  sticker: () => { const id = ST.willekeurig(); return id ? [id, ST.naamVan(id), stickBeeld(id)] : null; },
  goud: (n) => { const k = GOUDEN[n - 1]; if (!k) { earn(2000); return { naam: '+2000', toon() {} }; } const lk = { ...LOOK0, ...(player.look && !Array.isArray(player.look) ? player.look : {}), [k]: GOUD }; lsSet('sleerace.look', JSON.stringify(lk)); return { toon: lookLaad, naam: [t('GOUDEN SLEE!'), t('GOUDEN MUTS!'), t('GOUDEN SJAAL!'), t('GOUDEN JAS!'), t('GOUDEN BROEK!'), t('GOUDEN BRIL!'), t('GOUDEN HAAR!')][n - 1] }; },
  open: (aan) => { beeldVrij(aan); if (aan) radDag = DAG.radDag(); else { dagKnop(); boekPrijs(); if (!$('endScr').classList.contains('hide')) eDag(); view.resetCamera(); } } });
// ---- het samen-doel (23 dec): de kist van je ploegen
samen = createSamenHud({ $, basis: ASSETS, snd, hap, ico: ICO.deel, api: RANK_API, dev: DEV, naam: mijnNaam, net: () => !navigator.webdriver || Q.has('rankapi'), favs, setFavs, meld: meldMenu,
  vraag: (kop, hint, klaar) => ask(kop, hint, '', false, klaar, 16, '', lelijk), wortel: () => (/^https?:$/.test(location.protocol) ? location.origin + location.pathname.replace(/index\.html$/, '') : 'https://tjoetor.github.io/sleddor/sleerace/'),
  deel: async (tekst, link) => { tel.n('deel.ploeg'); try { if (navigator.share) { await navigator.share({ title: 'Sleddor', text: tekst + ' ' + link + ' ' }); return; } await navigator.clipboard.writeText(tekst + ' ' + link + ' '); meldMenu(t('GEKOPIEERD!'), true); } catch (e) { /* weggetikt */ } },
  naar: () => { if (state === 'end') naarMenu('samen'); else hubSet('samen'); }, open: (r) => kist.open(r) });
// ---- het podium (23 dec): de uitslag van de piste van gisteren en van de weekcompetitie
podium = createPodium({ $, stage, snd, hap, munt: COIN, pano: ART + 'pano.webp', renderer: motor, munten: () => shop.p, verdien: earn, kop: () => $('meAv').getAttribute('src') || '',
  ikzelf: (houding) => (view.mannetje ? view.mannetje(houding) : null), figuur: (...a) => (view.figuur ? view.figuur(...a) : null),
  open: (aan) => { beeldVrij(aan); if (!aan) view.resetCamera(); } });
const bekend = (x) => (x.ik ? t('JIJ') : vrienden()[x.dev] || x.naam);
async function weekUitslag() {
  const u = await comp.uitslag(); if (!u) return null; const naar = t(DIVISIES[u.naar].naam);
  return { look: 'ijs', lint: t('DE WEEK IS OM'), kop: t(DIVISIES[u.d].naam), rijen: u.rijen.slice(0, 3).map((x) => ({ ...x, naam: bekend(x), sub: t('{0} punten', x.n) })), r: u.r, n: u.n, munt: u.munt, regel: t(u.z > 0 ? 'NAAR {0}!' : u.z < 0 ? 'TERUG NAAR {0}' : 'JE BLIJFT BIJ {0}', naar), teken: chud.schild(u.naar), feest: u.z > 0,
    eerst: () => { comp.boek(u); if (u.r === 1 && u.n > 1) prijs.geef('week'); if (u.naar === DIVISIES.length - 1) prijs.geef('yeti'); }, na: () => menu.teken() };
}
async function dagUitslag(q) {
  const u = await wereld.uitslag(q.p, q.k); if (!u) return null; const l = u.rijen, eigen = u.ms ? u.ms / 1000 : records()[q.p] || 0; if (!l.length) { DAGSTAND.gezien(); return null; }
  return { lint: DAGSTAND.lint(q), kop: TRACKS[q.p].name, rijen: l.slice(0, 3).map((x) => ({ dev: x.dev, ik: x.dev === DEV, naam: bekend({ ...x, ik: x.dev === DEV }), sub: fmtTime(x.ms / 1000) })), r: u.r, n: u.n, meer: u.meer, munt: DAGSTAND.munten(u.r, u.n), regel: eigen ? fmtTime(eigen) : '',
    eerst: () => { DAGSTAND.gezien(); if (u.r === 1 && u.n > 1) prijs.geef('dagwin'); }, na: () => { if (HUB === 'race' && DAG.AAN.dagpiste && !isGoud(keuze.race)) { keuze.race = dagId(); menu.teken(0); } } };   // en meteen staat de nieuwe piste van de dag klaar
}
// staat er een uitslag klaar? Eerst die van de week. Kwam de server niet, dan een minuut later opnieuw. Geeft terug of er een onderweg is
let uitBezig = false, uitWacht = 0;
function uitslagKijk() {
  if (uitBezig) return true; const dag = DAGSTAND.klaar(), week = comp.wacht(); if ((!dag && !week) || Date.now() < uitWacht || (navigator.webdriver && !Q.has('rankapi'))) return false;
  uitBezig = true; (week ? weekUitslag() : dagUitslag(dag)).catch(() => null).then((u) => { uitBezig = false; if (!u) { uitWacht = Date.now() + 60000; return; } if (!vrijNu()) return; toonNu = true; u.eerst(); podium.open(u); });
  return true;
}
const kistKlaar = () => { if (state === 'menu' && !kist.aan) { meldMenu(t('DE KIST KAN OPEN!'), true); snd.ev('starline'); } };
kist = createKist({ $, stage, snd, hap, munt: COIN, pano: ART + 'pano.webp', renderer: motor, basis: ASSETS, munten: () => shop.p, verdien: earn,
  slee: (id) => { const k = typeof id === 'string' ? id : KISTSLEE; if (!winSlee(shop, k)) return null; shopSave(); return { naam: item(k).naam, beeld: `${ASSETS}winkel/${k}.webp`, id: k }; }, rijErmee: (id) => { wear(shop, id); shopApply(); shopSave(); },
  open: (aan) => { beeldVrij(aan); if (!aan) { view.resetCamera(); samen.teken(); duelsUi(); } } });
document.addEventListener('visibilitychange', () => { if (!document.hidden && state === 'menu') samen.kijk().then((ja) => { if (ja) kistKlaar(); duelsUi(); }); });
setInterval(() => { if (state === 'menu' && HUB === 'samen' && !ONLINE && !document.hidden) samen.kijk().then(duelsUi); }, 20000);
const radOpen = () => { if (!ONLINE && motor()) rad.open(); };
// het rad gaat elke dag één keer vanzelf open: zodra je op het startscherm staat en er niets anders open is. Een nieuwe speler rijdt eerst een race.
// Ging er iemand je tijd voorbij, dan komt dat daarna: ook één keer, en pas als het rad van vandaag gedraaid is.
let toonNu = false, padNu = false;   // het rad, en daarna hoogstens één ding: de rest wacht tot je na een race terug op het startscherm komt. padNu = er kwam al iets van het pad in beeld
const vrijNu = () => !(rad.aan || kist.aan || podium.aan || konto.bezig || ONLINE || state !== 'menu' || splashN >= 0 || acMode || DUEL || !motor() || !BK.PISTES.some(BK.gereden) || $('startScr').classList.contains('hide') || $('startScr').classList.contains('vertrek') || document.querySelector('.pop:not(.hide), #kaart:not(.hide)'));
// een feestdag (feestdag.js): een kist, en met Kerstmis klimt er de arrenslee uit
function feestKist() {
  if (navigator.webdriver && !Q.has('feestdag')) return false; const f = FDAG.feestdag(); if (!f) return false;
  const nieuw = !!f.slee && !owns(shop, f.slee); FDAG.gezien(f); kist.open({ naam: f.kop, roep: f.kop, kist: f.kist, munt: f.slee && !nieuw ? f.anders : f.munt, slee: nieuw ? f.slee : false, leden: [] }); return true;
}
function radVanzelf() {
  if (state !== 'menu') toonNu = padNu = false; if (!vrijNu()) return; if (!padNu && padH.nieuw()) { padNu = true; return; } if (feestKist()) return;   // ging er iets open op het pad, dan eerst dat (en dan geen tweede keer tot na een race); dan een feestdag
  if (dagMag() && !(navigator.webdriver && !Q.has('rad')) && radDag !== DAG.radDag() && DAG.radKlaar()) { rad.open(); return; }
  if (HUB === 'samen' || toonNu || uitslagKijk()) return; if (whud.nieuws()) toonNu = true;
}
$('sRad').addEventListener('click', radOpen); setInterval(radVanzelf, 700);
$('dagDaag').innerHTML = ICO.deel; $('dagRank').innerHTML = ICO.podium;
// (23 dec, Andy: "een scherm waar ik niet meer terug kan") Alle vensters hebben dezelfde laag, dus een venster dat je vanuit een ander opent
// (Ranking vanuit Vandaag) lag soms onzichtbaar eronder: de tik leek niets te doen. Nu ligt wat het laatst openging altijd bovenaan.
{ let laag = 0; const op = new MutationObserver((m) => { for (const x of m) { const e = x.target; if (!e.classList.contains('hide') && x.oldValue && x.oldValue.split(' ').includes('hide')) { if (![...document.querySelectorAll('.pop:not(.hide)')].some((q) => q !== e)) laag = 0; e.style.zIndex = ''; e.style.zIndex = (parseInt(getComputedStyle(e).zIndex, 10) || 20) + ++laag; } } });
  for (const e of document.querySelectorAll('.pop')) op.observe(e, { attributes: true, attributeFilter: ['class'], attributeOldValue: true }); }
$('sDag').addEventListener('click', () => vandaag.open()); $('eDag').addEventListener('click', radOpen); $('eOpdr').addEventListener('click', () => vandaag.open());
// WAT KOMT ER NOG op de kaart (25 dec): de treden van het pad tot de Sterrenbeker; de kisten daarna staan in één zin
const LADTOP = (PAD.PAD.find((x) => x.id === 'ster') || { n: 72 }).n;
const kaartLadder = () => { const st = totalStars(); return PAD.PAD.filter((x) => x.n <= LADTOP).map((x) => { const q = padH.wat(x.id); return { id: x.id, n: x.n, naam: q.naam, zin: q.zin, beeld: q.beeld, ico: q.kist ? '' : q.ico, kleur: q.kleur, kist: !!q.kist, munt: q.munt, berg: !!q.berg, open: PAD.isKist(x.id) ? st >= x.n : !padH.nog(x.id) }; }).map((q) => (q.kist ? { ...q, beeld: `${ASSETS}kist/${padH.wat(q.id).kist}.webp` } : q)); };
const kaart = createKaart({ $, basis: ASSETS, munt: COIN, ster: STAR, ico: ICO, ladder: kaartLadder, pad: () => BK.volgendNieuw(''), daarna: () => t('Daarna: elke 6 sterren een kist met {0} munten.', 200), kop: () => $('meAv').getAttribute('src') || '', tel: totalStars, nu: () => (HUB === 'race' && !isDag(keuze.race) ? keuze.race : isRace(PISTE) && !isDag(PISTE) ? PISTE : 'boost'), start: rijNu, daag: daagVanaf, rank: rankOpen, goudKan: () => BK.gouden().length > 0, isGoud, flits: goudFlits,
  data: (goud) => { const rec = records(), gewone = BK.BERGEN.map((b, k) => ({ id: b.id, naam: b.naam, kleur: b.kleur, beeld: `${ASSETS}kaart/${b.id}.webp`, open: BK.bergOpen(b.id), nodig: PAD.nodig(b.id), zin: BK.bergOpen(b.id) ? '' : padH.nogTekst(padH.nog(b.id)), sterren: [BK.sterrenOp(b), b.pistes.length * 3], vol: BK.bergVol(b) || PAD.gezien('vol-' + b.id),
    // de wegwijzers langs het pad: welke manier van spelen gaat er open tussen deze berg en de volgende?
    borden: PAD.PAD.filter((x) => x.modus && x.n >= PAD.nodig(b.id) && (k === BK.BERGEN.length - 1 || x.n < PAD.nodig(BK.BERGEN[k + 1].id))).map((x) => { const q = padH.wat(x.id); return { id: x.id, naam: q.naam, ico: q.ico, kleur: q.kleur, n: x.n, open: !padH.nog(x.id) }; }), kisten: PAD.PAD.filter((x) => x.munt && x.n >= PAD.nodig(b.id) && (k === BK.BERGEN.length - 1 || x.n < PAD.nodig(BK.BERGEN[k + 1].id))).map((x) => ({ id: x.id, n: x.n, munt: x.munt, beeld: padH.wat(x.id).kist, open: totalStars() >= x.n, leeg: PAD.gezien(x.id) })), baas: BAZEN[b.id] ? { id: BAZEN[b.id].piste, naam: BAZEN[b.id].naam, beeld: `${ASSETS}bazen/${b.id}-${BK.baasWinst(b.id) ? 'au' : 'boos'}.webp`, los: BK.baasOpen(b), n: BK.baasWinst(b.id), harten: baasH.hartjes(BK.baasWinst(b.id) ? 0 : BAZEN[b.id].hart, BAZEN[b.id]), sterren: [], tijd: rec[BAZEN[b.id].piste] ? fmtTime(rec[BAZEN[b.id].piste]) : '', zin: t('Rij eerst {0} pistes van de {1}', BK.BAAS_NODIG, b.naam) } : null, dieren: (ST.DIEREN[b.id] || []).filter(([id]) => !TRACKS[id]).slice(0, 5).map(([x]) => stickBeeld(x)),
    pistes: b.pistes.map((p, i) => ({ id: p, naam: TRACKS[p].name, beeld: kBeeld(p), los: open(p), sterren: starsOf(p), tijd: rec[p] ? fmtTime(rec[p]) : '', nieuw: open(p) && !BK.gereden(p) && BK.gereden(b.pistes[0]), geheim: ST.geheim(p), zin: i && BK.bergOpen(b.id) ? t('Rij eerst {0} uit', TRACKS[b.pistes[i - 1]].name) : '' })) }));
    // de gouden kaart: een berg gaat open als je zijn baas versloeg; tot dan staat die bovenaan op je te wachten
    return !goud ? gewone : gewone.map((q, k) => { const b = BK.BERGEN[k], op = BK.goudBerg(b); return { ...q, borden: [], kisten: [], vol: undefined, nodig: 0, sterren: [BK.sterrenOp({ pistes: b.pistes.map(goudId) }), b.pistes.length * 3], naam: t('GOUDEN {0}', b.naam), kleur: GOUDKL, open: op, zin: op ? '' : t('Versla eerst {0}', BAZEN[b.id].naam), baas: op ? null : q.baas, kroon: op ? { n: BK.goudTel(b), van: b.pistes.length, klaar: BK.goudKlaar(b) } : null,
      pistes: b.pistes.map(goudId).map((id) => ({ id, naam: TRACKS[gewoon(id)].name, beeld: kBeeld(id), los: open(id), sterren: starsOf(id), tijd: rec[id] ? fmtTime(rec[id]) : '', nieuw: open(id) && !BK.gereden(id), geheim: false, zin: op ? t('Rij eerst {0} uit', TRACKS[gewoon(id)].name) : t('Versla eerst {0}', BAZEN[b.id].naam) })) }; }); } });
$('sKaart').addEventListener('click', () => kaart.open());
ikDefs(); ikZet({ setBtn: 'instellingen', mVor: 'vorige', mVol: 'volgende', menu: 'thuis', uitBack: 'thuis', shDaag: 'daag', shKamer: 'kamer', againR: 'opnieuw', psAgain: 'opnieuw', nextR: 'volgende', sKaart: 'kaart', sDag: 'opdrachten' });   // 23 dec: iconen in logostijl
// rad, dagopdrachten en goud samen achter één knop VANDAAG (rust.js, 23 dec), met daaronder wat er deze week loopt; op slot tot je tweede dag
const vandaagK = createVandaagKnop({ $, open: dagMag, dicht: () => { meldMenu(t('Morgen: het rad, een nieuwe piste en drie opdrachten')); snd.ev('kopKwijt'); hap.ask('bonk'); },
  week: () => (weekOpen() ? [{ id: 'exp', naam: t('Expeditie'), zin: t(expVan(expNu()).naam), beeld: `${ASSETS}exp/tegel-${expVan(expNu()).id}.webp`, ga: () => { keuze.race = expNu(); if (HUB !== 'race') hubSet('race'); else menu.teken(0); } }, { id: 'comp', naam: t('Competitie'), zin: t(DIVISIES[comp.stand().d].naam), ico: chud.knop(), ga: () => rankOpen('', 'comp') }] : []) });
dagKnop(); goudTeken();
function padKies(v) {
  if ((PAD.lees().keuze || [])[1] === v) return;
  const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('sleerace.')) o[k] = localStorage.getItem(k); }
  const n = v === 'volg' ? padVolg(o, Date.now()) : padOpenen(o, Date.now()); for (const k of new Set([...Object.keys(o), ...Object.keys(n)])) if (n[k] === undefined) localStorage.removeItem(k); else if (n[k] !== o[k]) localStorage.setItem(k, n[k]);
  const p = BK.volgendNieuw('') || (BK.pisteOpen(PISTE) ? PISTE : 'boost'); store('sleerace.piste', p); store('sleerace.race', p); saveStored(); location.reload();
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
  hubSet(HUB);
  seg(host, t('Stuurhulp'), [[t('Uit'), false], [t('Aan'), true]], () => S.assist, (v) => { S.assist = v; });
  seg(host, t('Tegenstanders'), [[t('Traag'), 0], [t('Normaal'), 1], [t('Snel'), 2]], () => S.ai, (v) => { S.ai = v; });
  seg(host, t('Spookrijder'), [[t('Uit'), false], [t('Aan'), true]], () => S.spook, (v) => { S.spook = v; });   // je beste rit rijdt mee in een solorace
  seg(host, t('Rem laadt op'), [[t('Normaal'), false], [t('2x sneller'), true]], () => S.fastRegen, (v) => { S.fastRegen = v; });
  seg(host, t('Geluid'), [[t('Uit'), false], [t('Aan'), true]], () => snd.isOn(), (v) => { snd.setOn(v); if (v) snd.ev('item'); });
  seg(host, t('Muziek'), [[t('Uit'), false], [t('Aan'), true]], () => snd.music.isOn(), (v) => snd.music.setOn(v));
  if (hap.kan) seg(host, t('Trillen'), [[t('Uit'), false], [t('Aan'), true]], () => S.tril, (v) => { S.tril = v; hap.ask('goed'); });   // alleen waar het toestel kan trillen; los van het geluid
  seg(host, t('Taal'), [['Nederlands', 'nl'], ['English', 'en']], () => LANG, (v) => setLang(v));
  // speelde al voor er een pad was: volg het gewone pad, of alles open (padkeuze.js). Heen en terug zonder iets te verliezen
  if (PAD.lees().oud || PAD.lees().keuze) seg(host, t('Pad met sterren'), [[t('Volgen'), 'volg'], [t('Alles open'), 'open']], () => (PAD.volgtPad() ? 'volg' : (PAD.lees().keuze || [])[1] || ''), padKies);
  seg(host, 'Privacy', [[t('BEKIJK'), 1]], () => 0, () => privacy.open());   // tellingen, namen van anderen, alles wissen (privacy.js)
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

// een gouden piste: de munten die je opraapt. Pak je ze vlot na elkaar, dan klinkt elke munt een toon hoger
let goudN = 0, goudRij = 0, goudT = -9;
const goudAlles = () => !!W.goud && !!W.munten && goudN >= W.munten.length;
function goudUi() { const e = $('gMunt'); e.classList.toggle('hide', !W.goud || !W.munten); if (W.goud && W.munten) e.querySelector('b').textContent = goudN; }
function muntPak(n) {
  for (let i = 0; i < n; i++) { goudN++; goudRij = raceT - goudT < 1.1 ? Math.min(9, goudRij + 1) : 0; goudT = raceT; }
  snd.ev('goudmunt' + goudRij); if (!auto) hap.ask('tik'); goudUi(); const c = $('gMunt'); c.classList.remove('hop'); c.getBoundingClientRect(); c.classList.add('hop');
  if (goudAlles()) { groot(t('ALLE MUNTEN!'), 1.6, 'go', '+' + VOL); snd.ev('goudalles'); if (!auto) hap.ask('goed'); }
}
const SUPERTXT = [['VUURBOOST!', 'ram iedereen opzij'], ['IJSKOMEET!', 'wie je passeert, bevriest'], ['BLIKSEM!', 'drie stoten'], ['VLEUGELS!', 'vlieg erover'], ['RAKET!', 'hou je vast']];   // volgorde van SUPER in tune.js
function tick(dt) {
  if (state === 'count') {
    const before = Math.ceil(countT); countT -= dt;
    const now = Math.ceil(countT);
    if (countT <= 0) { state = 'race'; goRace(R); if (raket) { raket = false; player.boost = 1; player.boostK = 1.3; hud.klein(t('RAKETSTART!'), 1.4, 'go'); } if (startItem) { player.item = startItem; player.itemN = 0; player.itemT = 0; startItem = ''; snd.ev('item'); } hud.banner('GO!', 0.8, 'go'); snd.ev('go'); if (!auto) hap.ask('bonk'); }
    else if (now !== before || before === 3 && countT > 2.95) { hud.banner(String(now), 0.9, 'count'); snd.ev('count'); if (!auto && now !== hapN) { hapN = now; hap.ask('tik'); } }   // één tik per cijfer (de 3 komt de eerste beelden een paar keer langs)
  }
  if (state === 'end' && endT > 0) { endT -= dt; if (endT <= 0 && (W.exp || !val.start())) finish(); }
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
    if (R.laatst) R.laatst.auth = laatstBaas();
    if (R.kroon) R.kroonAuth = !ONLINE || (bots.length ? bots.some((b) => !b.remote) : raceHost === net.id);   // kroon: wie de computer-sleeën rijdt (anders de starter), beslist wie een losse kroon pakt
    stepRace(R, auto || (R.laatst && R.laatst.klaar) ? null : voeten, hStep, TT, S, raceT); val.opname(hStep); const nM = W.munten && state === 'race' ? raapMunten(W, player, hStep, W.t) : 0; if (R.exp) { if (state === 'race') expStap(R.exp, R, W, hStep, nM); } else if (nM) (W.samen ? samen.pak : muntPak)(nM); if (R.baas) baasH.ev(R);
    if (spook) {
      if (auto && state === 'race' && !autoZelf) autoRace = true;   // reed de stuurautomaat een stuk mee, dan is het geen eigen rit
      if (state === 'menu') { if (spook.racer.on) spook.stop(); }
      else { spook.step(player); if (state === 'race') { hud.verschil(spook.live(player), DUEL ? DUEL.naam : ''); } }
    }
    if (state === 'race' && !W.arena && !W.free) {   // iemand ingehaald (één plaats beter dan net): alleen voor de ho-ho-ho van het kerstmanpak
      if (player.rank < (player.rankWas || 99) && raceT > 4) { snd.ev('inhaal'); toet(); } player.rankWas = player.rank; prijs.plaats(player.rank, R.racers.length, raceT);
    } else player.rankWas = 99;
    { const b = player.evB || (player.evB = []); if (b.length < 60) b.push(...player.ev); }   // één beeld telt soms twee stapjes: het beeld (view3d.js) moet van allebei weten wat er gebeurde
    for (const ev of netEv.length ? [...player.ev, ...netEv.splice(0)] : player.ev) {
      snd.ev(klank(ev), ev === 'slalom' || ev === 'slalomstrak' ? 0.92 + 0.04 * ((player.slN - 1) % 10) : ev === 'pof' ? 0.9 + 0.07 * ((player.pofN - 1) % 5) : ev === 'gloei' ? 0.88 + 0.035 * ((player.glN - 1) % 10) : ev === 'vlok' ? TOONLADDER[(player.vlokN - 1) % TOONLADDER.length] : 1); if (ev === 'go') { toetT = -9; toet(); } else if (ev === 'pushOff') samen.duw(); coach.ev(ev, player); prijs.ev(ev); if (!auto) { klus.ev(ev); hap.ev(ev, raceT); dagEv(ev); } if (vrij) vrij.ev(ev);
      if (ev[0] === 'x' && R.exp && expH.ev(ev, R.exp, R)) { if (ev === 'xhart' && view.exp && W.exp.taak === 'heel') view.exp.verlies(); }
      else if (ev === 'xmis') { if (state !== 'race') continue; state = 'end'; endAt = performance.now(); endT = 1.9; player.mode = 'done'; $('item').classList.add('hide'); groot(t({ tijd: 'TE LAAT!', vlucht: 'GEVANGEN!', heel: 'ALLES STUK!' }[W.exp.taak] || 'NET NIET!'), 1.9, 'crash'); if (view.exp && W.exp.taak === 'heel') view.exp.verlies(); }
      else if (RUSTIG && STIL.has(ev)) { if (ev === 'shortcut') { usedShort = true; hud.banner(t('BINNENWEG!'), 1.1, 'go'); } else if (ev === 'boost') nSlides++; else if (ev === 'trickland') nTricks++; }
      else if (ev === 'super') { const q = SUPERTXT[player.vk]; hud.banner(t(q[0]), 1.4, 'go', t(q[1])); view.kick && view.kick(); }
      else if (ev === 'bevries') hud.klein(t('BEVROREN!'), 1, 'go');
      else if (ev === 'raakflits') hud.klein(t('BLIKSEM RAAK!'), 1, 'go');
      else if (ev === 'veer') { hud.banner(t(VELTXT[player.velS] || 'SPRINGVEER!'), 0.9, 'go', t('stuur in de lucht')); if (player.velS) snd.ev('dier:' + player.velS); }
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
      else if (ev === 'fall') hud.banner(t(zweeft(W) ? 'DE RUIMTE IN!' : 'DE AFGROND IN!'), 1.6, 'crash');
      else if (ev === 'pushed') hud.banner(t('GEDUWD!'), 0.8, 'crash');
      else if (ev === 'boe') { hud.banner(t('BOE!'), 0.9, 'crash'); snd.ev('storm'); }   // Spookbos: dwars door een spook gereden
      else if (ev === 'push') hud.banner(t('DUW!'), 0.6, 'go');
      else if (ev === 'shortcut') { usedShort = true; hud.banner(t('BINNENWEG!'), 1.1, 'go'); }
      else if (ev === 'back') { usedShort = false; hud.banner(t('OPNIEUW KIEZEN!'), 1.6, 'crash'); view.resetCamera(); }
      else if (ev === 'jump' && !W.free) hud.banner(t('SPRONG!'), 0.7, 'go');   // free ride: in de lucht toont de banner je trick
      else if (ev === 'crest' && !W.free) hud.banner(t('LOS!'), 0.6, 'go');
      else if (ev === 'boost') { nSlides++; hud.banner(t('BOOST!'), 0.7, 'go'); }
      else if (ev === 'brakeEmpty') hud.banner(t('REM LEEG!'), 1.1, 'crash');
      else if (ev === 'rocket') hud.banner(t('RAKETSTART!'), 0.9, 'go');
      else if (ev === 'early') hud.banner(t('TE VROEG!'), 0.9, 'crash');
      else if (ev === 'pad' || (ev === 'trickland' && !W.free)) { if (ev === 'trickland') nTricks++; hud.banner(t('BOOST!'), 0.7, 'go'); }
      else if (ev === 'gate') hud.banner(t('POORTJE!'), 0.5, 'go');
      else if (ev === 'snow') hud.banner(spul() ? spul().losTekst : t('DIEPE SNEEUW!'), 1.0, 'crash');
      else if (ev === 'hoopOk') hud.banner(t('ERDOOR!'), 0.6, 'go');
      else if (ev === 'draft') hud.banner(t('SLIPSTREAM!'), 0.8, 'go');
      else if (ev === 'trick') hud.banner(KR.gekozenTruc().naam.toUpperCase() + '!', 0.7, 'go');
      else if (ev === 'starline') hud.banner(t('VOLLE BOOST!'), 0.9, 'go');
      else if (ev === 'bigstar' && VRIJP) krisPak();
      else if (ev === 'bigstar') komKris();
      else if (ev === 'cannon') hud.banner(t('KANON!'), 1.0, 'go');
      // ronde 2 van de honderd pistes (kick9.js)
      else if (ev === 'pijl') hud.banner(t('VUURPIJL!'), 1.0, 'go');
      else if (ev === 'pijlboem') { groot(t('BOEM!'), 1.2, 'go'); view.kick && view.kick(); }
      else if (ev === 'katapult') { hud.banner(t('KATAPULT!'), 1.0, 'go'); view.kick && view.kick(); }
      else if (ev === 'spuit') { hud.banner(t('UIT DE WALVIS!'), 1.0, 'go'); view.kick && view.kick(); }
      else if (ev === 'arend') { hud.banner(t(isTaxi() ? 'TAXI!' : 'DE ARENDSVLUCHT!'), 1.1, 'go', t('stuur door de ringen')); view.kick && view.kick(); }
      else if (ev === 'arendring') hud.klein(t('RING!'), 0.5, 'go');
      else if (ev === 'bandMee') hud.klein(t('DE BAND DUWT JE!'), 0.8, 'go');
      else if (ev === 'span') hud.banner(t('HOU JE VAST!'), 1.1, 'go');
      else if (ev === 'spanUit') hud.banner(t('BRAVE HONDEN!'), 1.0, 'go');
      else if (ev === 'ruk') hud.klein(t('EEN HAAS!'), 0.9, 'crash');
      // ronde 3 van de honderd pistes (kick10.js)
      else if (ev === 'poort') { groot(t({ raam: 'RINKELDEKINKEL!', taart: 'MMM, TAART!', tentdoek: 'RATSJ!' }[player.poortS] || 'BAM! OPEN!'), 1.1, 'go'); if (POORTGELUID[player.poortS]) snd.ev(POORTGELUID[player.poortS]); view.kick && view.kick(); }
      else if (ev === 'poortbonk') { hud.banner(t('BONK!'), 1.1, 'crash', t('met een boost ram je hem open')); view.kick && view.kick(); }
      else if (ev === 'heg') hud.klein(player.hegOk > 1 ? t('{0} OP RIJ!', player.hegOk) : t('OVER!'), 0.6, 'go');
      else if (ev === 'foutloos') { hud.banner(t('FOUTLOOS!'), 1.2, 'go', t('volle boost')); view.kick && view.kick(); }
      else if (ev === 'hegmis') hud.klein(t('RITSEL!'), 0.8, 'crash');
      else if (ev === 'zeil') hud.klein(t('HOP!'), 0.5, 'go');
      else if (ev === 'zeilrij') { groot(t('VIJF OP RIJ!'), 1.2, 'go'); view.kick && view.kick(); }
      else if (ev === 'tapijt') hud.klein(t('HET TAPIJT DRAAGT JE!'), 0.9, 'go');
      else if (ev === 'rooster') { hud.banner(t('TING!'), 1.1, 'go', t('jij bent de boterham')); view.kick && view.kick(); }
      else if (ev === 'doek') hud.klein(t('IN DE DOEKEN!'), 0.9, 'crash');
      else if (ev === 'dans') { hud.klein(t('WALSEN!'), 0.9, 'go'); snd.ev('dier:' + player.dierS); }
      else if (ev === 'nies') { groot(t('HATSJOE!'), 1, 'go'); snd.ev('dier:' + player.dierS); view.kick && view.kick(); }
      // ronde 3, tweede helft (kick11.js)
      else if (ev === 'hoepel') hud.klein(t('HOEPLA!'), 0.6, 'go');
      else if (ev === 'applaus') { groot(t('APPLAUS!'), 1.1, 'go'); view.kick && view.kick(); }
      else if (ev === 'laad') hud.klein(t('BLIKSEM {0} VAN 3', player.laadN % 3), 0.9, 'go');
      else if (ev === 'opgeladen') { groot(t('OPGELADEN!'), 1.2, 'go'); view.kick && view.kick(); }
      else if (ev === 'afleider') { hud.banner(t('ALS DE BLIKSEM!'), 1.1, 'go'); view.kick && view.kick(); }
      else if (ev === 'groen') hud.klein(t(player.groenN > 2 ? 'GROENE GOLF!' : 'GROEN!'), 0.6, 'go');
      else if (ev === 'splat') { hud.klein(t('SPLAT!'), 1, 'crash'); baasH.spat('taart'); }
      else if (ev === 'boem') { groot(t('DE VULKAAN BARST UIT!'), 1.6, 'go'); view.kick && view.kick(); }
      else if (ev === 'heet') hud.klein(t('AU, HEET!'), 0.9, 'crash');
      // ronde 4, eerste helft (kick12.js)
      else if (ev === 'slalom') hud.klein(player.slN > 1 ? t('{0} OP RIJ!', player.slN) : t('POORTJE!'), 0.6, 'go');
      else if (ev === 'slalomstrak') hud.klein(t('STRAK! {0} OP RIJ!', player.slN), 0.6, 'go');
      else if (ev === 'slalomrij') { groot(t('{0} OP RIJ!', player.slN), 1.1, 'go'); view.kick && view.kick(); }
      else if (ev === 'slalomvol') { groot(t('ALLE VEERTIG!'), 1.6, 'go'); view.kick && view.kick(); }
      else if (ev === 'slalommis') hud.klein(t('POORT GEMIST!'), 0.8, 'crash');
      else if (ev === 'wiek') { if (player.wk && player.wk.i === 0) hud.banner(t('GEGREPEN!'), 1.0, 'go', t('tik in de gouden ring')); view.kick && view.kick(); }
      else if (ev === 'wiektop') { groot(t('KONING VAN DE MOLENS!'), 1.4, 'go'); view.kick && view.kick(); }
      else if (ev === 'klapmolen') { hud.klein(t('KLAP VAN DE MOLEN!'), 1.1, 'crash'); snd.ev('dier:' + player.dierS); view.kick && view.kick(); }
      else if (ev === 'broed') { hud.klein(t('DRAKENEI {0} VAN 3', (player.eiN - 1) % 3 + 1), 0.9, 'go'); snd.ev('dier:' + player.dierS); }
      else if (ev === 'draakjes') { groot(t('ZE KOMEN UIT!'), 1.3, 'go'); view.kick && view.kick(); }
      else if (ev === 'draaknies') { groot(t('HATSJOE!'), 1.1, 'go'); view.kick && view.kick(); }
      else if (ev === 'welp') hud.banner(t('DAG, WELPJE!'), 1.4, 'go', t('hij heeft honger: pak vis'));
      else if (ev === 'visje') { hud.klein(t('VISJE {0} VAN 3', (player.visN - 1) % 3 + 1), 0.9, 'go'); snd.ev('dier:' + player.dierS); }
      else if (ev === 'buikvol') { groot(t('BUIKJE VOL!'), 1.2, 'go'); view.kick && view.kick(); }
      else if (ev === 'welpthuis') { groot(t('WEER BIJ MAMA!'), 1.3, 'go'); view.kick && view.kick(); }
      else if (ev === 'wens') { hud.banner(t('JE WENS IS MIJN BEVEL!'), 1.3, 'go', t({ snel: 'zo snel als een raket', vlieg: 'vleugels voor jou', reus: 'jij bent een reus' }[player.wensS] || '')); view.kick && view.kick(); }
      else if (ev === 'kleiner') hud.klein(t('POEF! WEER KLEIN'), 0.9, 'crash');
      else if (ev === 'lamp') { hud.banner(t('UIT DE LAMP!'), 1.1, 'go'); view.kick && view.kick(); }
      // ronde 4, tweede helft (kick13.js)
      else if (ev === 'dyna') { hud.klein(t('KABOEM!'), 0.9, 'go'); view.kick && view.kick(); }
      else if (ev === 'dynarij') { hud.banner(t('KABOEM!'), 1.3, 'go', t('drie op rij: een raket')); view.kick && view.kick(); }
      else if (ev === 'dynaver') hud.klein(t('TE VER WEG!'), 0.7, 'crash');
      else if (ev === 'helm') { hud.klein(t('HELM {0} VAN 3', (player.helmN - 1) % 3 + 1), 0.9, 'go'); snd.ev('dier:' + player.dierS); }
      else if (ev === 'helmop') { hud.banner(t('HELM OP!'), 1.2, 'go', t('jij kan tegen een stootje')); view.kick && view.kick(); }
      else if (ev === 'graver') { hud.banner(t('OPGESCHEPT!'), 1.1, 'go'); view.kick && view.kick(); }
      else if (ev === 'pof') hud.klein(player.pofN > 1 ? t('{0} OP RIJ!', player.pofN) : t('POF!'), 0.5, 'go');
      else if (ev === 'popcorn') { groot(t('POPCORN!'), 1.2, 'go'); view.kick && view.kick(); }
      else if (ev === 'pan') { hud.banner(t('DE PAN PLOFT!'), 1.1, 'go'); view.kick && view.kick(); }
      else if (ev === 'drakenspoor') hud.klein(t('DANS MEE!'), 0.9, 'go');
      else if (ev === 'drakendans') { groot(t('WAT EEN DANS!'), 1.3, 'go'); view.kick && view.kick(); }
      else if (ev === 'dansok') hud.klein(t('GOED GEDANST!'), 0.9, 'go');
      else if (ev === 'dansmis') hud.klein(t('UIT DE MAAT!'), 0.8, 'crash');
      else if (ev === 'rotjesvol') { groot(t('WAT EEN KNALLERS!'), 1.2, 'go'); view.kick && view.kick(); }
      else if (ev === 'gong') { hud.banner(t('GONGGG!'), 1.1, 'go', t('wie voor je rijdt, siddert')); view.kick && view.kick(); }
      else if (ev === 'web') { if (player.wb && player.wb.i === 0) hud.banner(t('IN HET WEB!'), 1.0, 'go', t('tik als je diep zit')); view.kick && view.kick(); }
      else if (ev === 'webtop') { groot(t('ALLE WEBBEN RAAK!'), 1.4, 'go'); view.kick && view.kick(); }
      else if (ev === 'plak') hud.klein(t('PLAKKERIG!'), 0.9, 'crash');
      else if (ev === 'gloei') { const n = (player.glN - 1) % 10 + 1; hud.klein(n > 1 ? t('{0} LICHTVISJES', n) : t('EEN LICHTVISJE!'), 0.6, 'go'); }
      else if (ev === 'school') { hud.banner(t('EEN HELE SCHOOL!'), 1.3, 'go', t('ze trekken je voort')); view.kick && view.kick(); }
      else if (ev === 'zwiep') { hud.banner(t('DE STAART ZWIEPT!'), 1.1, 'go'); view.kick && view.kick(); }
      else if (ev === 'avalanche') { hud.achter(t(W.jager ? JAGERS[W.jager][0] : 'LAWINE')); hud.banner(t(W.jager ? JAGERS[W.jager][1] : (LAWTXT[(W.avalanches[player.avI || 0] || {}).nr] || 'LAWINE!')), 1.4, 'crash'); if (W.jager) snd.ev('dier:' + W.jager); }
      else if (ev === 'avStoot') hud.achterRoep(t(W.jager ? 'ACHTER JE!' : 'ZE KOMT!'), 2.2, true);
      else if (ev === 'drukgolf') hud.achterRoep(t(W.jager ? 'SPRINT!' : 'DRUKGOLF!'), 1.3, false);
      else if (ev === 'avEnd') { const n = W.jager ? 0 : bedolven(R, player); hud.banner(t('ONTSNAPT!'), 1.2, 'go', n ? t(n > 1 ? '{0} sleeën bedolven' : '1 slee bedolven', n) : t('op {0} meter', Math.max(1, Math.round(player.avMin || 1)))); }
      else if (ev === 'uitgespuwd') hud.banner(t('UITGESPUWD!'), 1.1, 'go');
      else if (ev === 'buried') { hud.banner(t(W.jager && player.crashCause !== 'rol' ? JAGERS[W.jager][2] : 'JE ROLT MEE!'), 1.3, 'crash'); view.kick && view.kick(); }
      else if (ev === 'rock') hud.banner(t('SNEEUWBROK!'), 0.9, 'crash');
      else if (ev === 'ravine') hud.banner(t(player.valS === 'luik' ? 'DOOR HET LUIK!' : zweeft(W) ? 'DE RUIMTE IN!' : 'IN HET RAVIJN!'), 1.6, 'crash');
      else if (ev === 'cave') hud.banner(t('DE GROT IN!'), 1.1, 'go');
      else if (ev === 'caveOut') hud.banner(t('BUITEN!'), 1.0, 'go');
      else if (ev === 'item') hud.banner((spul() && spul().kreeg[player.item]) || ITEM_GOT[player.item], 0.8, 'go');
      else if (ev === 'block') hud.banner(t('GEBLOKT!'), 1.0, 'go');
      else if (ev === 'geblokt') hud.banner(t('AFGEKETST!'), 0.9, 'crash');
      // K.O. (22 dec): iemand van de berg geduwd. Een halve tel vertraagd beeld, en wraak of drie op rij krijgen hun eigen tekst
      else if (ev === 'ko') { koT = 0.5; hud.banner(t('K.O.!'), 1.1, 'go', t('van de berg geduwd')); view.kick && view.kick(); }
      else if (ev === 'wraak') { koT = 0.6; hud.banner(t('WRAAK!'), 1.3, 'go', t('telt dubbel')); view.kick && view.kick(); }
      else if (ev === 'ko3') hud.banner(t('ONSTUITBAAR!'), 1.4, 'go', t("drie K.O.'s"));
      else if (ev === 'koDoor') hud.klein(t('NEEM WRAAK!'), 2.2, 'crash');
      else if (ev === 'rakel') hud.klein(t('RAKELINGS!'), 0.8, 'go');
      else if (ev === 'rakel2') hud.banner(t('RAKELINGS!'), 0.8, 'go', t('je boost laadt op'));
      else if ((ev === 'dier' || ev === 'beuk') && R.exp && R.exp.taak === 'tel' && player.dierS === W.exp.ding) continue;   // dat hoort zo: exphud.js meldt het
      else if (ev === 'dier' || ev === 'beuk') { snd.ev('dier:' + player.dierS); if (player.dierS === 'curl') steen(); else if (player.dierS === 'doelwit' && kast(500)) continue; else if (ev === 'beuk') hud.klein(t('ERDOOR!'), 0.8, 'go'); else hud.klein(t(DIERTXT[player.dierS] || 'BOTS!'), 0.9, 'crash'); }
      // de eigen kicks van de Woestijn en de Kermis (stunts.js)
      else if (ev === 'surf') { hud.banner(player.surfN > 1 ? t('SURF x{0}!', player.surfN) : t('SURF!'), 0.8, 'go'); if (player.surfN > 2 && view.kick) view.kick(); }
      else if (ev === 'plof') hud.klein(t('PLOF!'), 0.8, 'crash');
      else if (ev === 'brug') hud.klein(t('GOED GEZIEN!'), 1, 'go');
      else if (ev === 'wissel') hud.klein(t(player.wisselK ? 'NAAR RECHTS!' : 'NAAR LINKS!'), 0.8, 'go');
      else if (ev === 'plons') hud.klein(t(W.zeeen.some((z) => z.soort === 'lucht') ? 'ERNAAST!' : 'PLONS!'), 0.9, 'crash');
      else if (ev === 'schrik') snd.ev('dier:' + player.schrikS);
      else if (ev === 'wak') { hud.banner(t('PLONS!'), 1.1, 'go'); snd.ev('plons'); snd.ev('dier:zeehond'); view.kick && view.kick(); }
      else if (ev === 'vlot') hud.klein(t('HOP!'), 0.6, 'go');
      else if (ev === 'onder') { hud.banner(t('ERONDERDOOR!'), 1.1, 'go', t('je boost laadt op')); if (player.dierS === 'mijntruck') snd.ev('dier:mijntruck'); view.kick && view.kick(); }
      else if (ev === 'kar') { hud.banner(t(W.basis === 'kabel' ? 'BOEM! EEN GONDEL' : 'BOEM! EEN KARRETJE'), 1.1, 'crash'); view.kick && view.kick(); }
      else if (ev === 'stuiter') { const q = BOTSTXT[player.dierS]; if (q) snd.ev('dier:' + player.dierS); if (player.dierS !== 'kogel' || !kast(50)) hud.klein(t(q || 'BOTS!'), 0.7, 'crash'); }
      // ronde 1 van de honderd pistes (kick8.js)
      else if (ev === 'bumper') { if (!kast(100)) hud.klein(t('BOING!'), 0.6, 'go'); }
      else if (ev === 'flip') { kast(250) || hud.klein(t('FLIP!'), 0.6, 'go'); view.kick && view.kick(); }
      else if (ev === 'kruis') kast(500);
      else if (ev === 'goal') { groot(t('GOAL!'), 1.3, 'go'); view.kick && view.kick(); }
      else if (ev === 'blij') { hud.klein(t(BLIJTXT[player.dierS] || 'HIHIHI!'), 0.7, 'go'); snd.ev('dier:' + player.dierS); }
      else if (ev === 'portaal') { groot(t(WERELDTXT[player.portaal] || 'WERELDEN!'), 1.1, 'go'); view.kick && view.kick(); }
      else if (ev === 'nat') hud.klein(t('NAT!'), 0.9, 'crash');
      else if (ev === 'pluk') { hud.klein(t(PLUKTXT[player.dierS] || 'BALLONNEN!'), 0.8, 'go'); if (PLUKTXT[player.dierS]) snd.ev('dier:' + player.dierS); }
      // de Dinojungle
      else if (ev === 'liatop') { groot(t(isTrapeze() ? 'APPLAUS!' : 'KONING VAN DE JUNGLE!'), 1.4, 'go'); view.kick && view.kick(); }
      else if (ev === 'goudliaan') hud.klein(t(isTrapeze() ? 'GOUDEN TRAPEZE!' : 'GOUDEN LIAAN!'), 0.9, 'go');
      else if (ev === 'los2') hud.klein(t('PERFECT!'), 0.7, 'go');
      else if (ev === 'los1') hud.klein(t('GOED ZO!'), 0.7, 'go');
      else if (ev === 'los0') hud.klein(t(W.grijp && W.grijp[0].soort === 'web' ? 'TIK ALS JE DIEP ZIT!' : 'TIK IN DE RING!'), 0.9, 'crash');
      else if (ev === 'vang') { hud.klein(t('GEVANGEN EN TERUG!'), 0.9, 'go'); snd.ev('dier:aap'); }
      else if (ev === 'kolk') { const ei = player.dierS === 'spiegelei'; if (ei) snd.ev('dier:spiegelei'); hud.klein(t(ei ? 'SPIEGELEI!' : 'DRAAIKOLK!'), 0.9, 'crash'); }
      else if (ev === 'stroom') hud.klein(t('STROOMVERSNELLING!'), 0.8, 'go');
      else if (ev === 'bres') { hud.klein(t('NIEUWE WEG!'), 1, 'go'); snd.ev('dier:bres'); }
      else if (ev === 'nek') hud.klein(t({ dek: 'VAN DE BOEG!', trein: 'VAN DE LOCOMOTIEF!', toren: 'VAN DE TOREN!' }[W.rugS] || 'VAN ZIJN KOP!'), 0.9, 'go');
      // de Ruimte
      else if (ev === 'zweef') groot(t('GEWICHTLOOS!'), 1.2, 'go');
      else if (ev === 'ufo') { groot(t('OPGESTRAALD!'), 1.1, 'go'); view.kick && view.kick(); }
      else if (ev === 'ufoMis') hud.klein(t('FOUTE STRAAL!'), 1, 'crash');
      else if (ev === 'ufoLos') hud.klein(t('VOORUIT GESTRAALD!'), 1, 'go');
      else if (ev === 'ufoVal') hud.klein(t('GEFOPT!'), 0.9, 'crash');
      else if (ev === 'hoos') { hud.klein(t(HOOSTXT[player.dierS] || 'OPGETILD!'), 0.9, 'go'); if (HOOSTXT[player.dierS]) snd.ev('dier:' + player.dierS); }
      else if (ev === 'til') hud.klein(t('BETRAPT!'), 0.9, 'crash');
      else if (ev === 'schok') hud.klein(t('BZZZT!'), 0.9, 'crash');
      else if (ev === 'sluis') { hud.klein(t('NET OP TIJD!'), 1, 'go'); view.kick && view.kick(); }
      else if (ev === 'dicht') hud.klein(t('DEUR DICHT!'), 1, 'crash');
      else if (ev === 'geheim') { const nieuw = !auto && geheimVind(PISTE); snd.ev('starline'); hud.banner(t('GEHEIME WEG!'), 1.6, 'go', nieuw ? t('nieuw gevonden') : ''); }
      else if (ev === 'railster') hud.klein(player.railN, 0.6, 'go', VLOKJE);
      else if (ev === 'sliert') { if (W.sl.reeks > 1) hud.klein('x' + W.sl.reeks, 0.7, 'go', VLOKJE); }   // zoveel hele slierten na elkaar
      else if (ev === 'railtop') hud.banner(t('PERFECTE RAIL!'), 1.1, 'go', t('dubbele boost'));
      else if (ev === 'kortOk') hud.banner(t('GEDURFD!'), 0.9, 'go', t('volle boost'));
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
      else if (ev === 'raak' && !W.baas) hud.banner(W.arena && !W.spel ? t('RAAK! +1') : t('RAAK!'), 0.9, 'go');
      // Laatste Slee (laatst.js)
      else if (ev === 'greep') { groot(overTxt(nogIn(R).length), 1, 'go'); hap.ask('tik'); }
      else if (ev === 'gevaar') hud.klein(t('JE BENT LAATSTE!'), 1.4, 'crash');
      else if (ev === 'nipt') { groot(t('NET OP TIJD!'), 1, 'go'); view.kick && view.kick(); }
      else if (ev === 'finale') groot(t('FINALE!'), 1.6, 'go', t('jij tegen één slee'));
      else if (ev === 'gegrepen' || ev === 'laatst') {
        if (state !== 'race') continue; const win = ev === 'laatst'; state = 'end'; endAt = performance.now(); endT = win ? 3.2 : 2.9; place = win ? 1 : player.rank; $('item').classList.add('hide');
        groot(win ? t('JIJ BLIJFT OVER!') : t('GEGREPEN!'), win ? 2.6 : 1.8, win ? 'go' : 'crash'); if (win) view.confetti(150); else view.kick && view.kick();
      }
      else if (ev === 'finish' && W.laatst) { /* de winnaar rijdt gewoon uit */ }
      else if (ev === 'finish') {
        state = 'end'; endT = RUSTIG ? 2.1 : 1.6; endAt = performance.now(); place = player.rank;
        spookEnd = spook ? spook.finish(player, !auto && !autoRace) : null; const kwijt = !!(DUEL && DUEL.k && spookEnd && spookEnd.duel && !spookEnd.versla);   // wie je uitdaagde, was sneller: dan geen GEWONNEN! en geen confetti
        if (spookEnd && spookEnd.versla) { hud.banner(spookEnd.duel && DUEL ? t('{0} VERSLAGEN!', DUEL.naam.toUpperCase()) : t('SPOOK VERSLAGEN!'), 1.6, 'go'); snd.ev('starline'); }
        else groot(place === 1 && RUSTIG && !VRIJP && !kwijt ? t('GEWONNEN!') : W.baas ? t('TE LAAT!') : t('FINISH!'), 1.9, W.baas && place > 1 ? 'crash' : 'go');
        if (W.baas) snd.ev(place === 1 ? 'baas:win' : 'baas:verlies');
        if (RUSTIG && !(W.baas && place > 1) && !kwijt) view.confetti(place <= 3 ? 150 : 70);
      }
    }
    if (vrij && state === 'race') { W.paths[player.path].at(player.s, F); const got = vrij.step(player, R, F, hStep); if (got) vrijHit(got); }
  }
  if (net && R.laatst && R.laatst.auth && R.laatst.k && (state === 'race' || state === 'end' || hostLive()) && (R.laatst.k !== laatK || performance.now() - laatAt > 2000)) laatstSend();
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
  if (state === 'race' && stormOn && !stormWas) { hud.banner(spul() ? spul().kreeg.storm : t('SNEEUWSTORM!'), 1.2, 'crash'); snd.ev('storm'); }
  if (state === 'race' && inc && !incWas) { groot(spul() ? spul().komt : t('LAWINE KOMT!'), 1.6, 'crash'); snd.ev('incoming'); }
  stormWas = stormOn; incWas = inc;
}

// het startscherm open of dicht: als klasse op #stage, voor de opmaak (HUD weg, spelbeeld wazig)
{ const st = $('stage'); for (const [id, k] of [['startScr', 'inMenu'], ['endScr', 'bijEind']]) { const e = $(id), sync = () => st.classList.toggle(k, !e.classList.contains('hide')); new MutationObserver(sync).observe(e, { attributes: true, attributeFilter: ['class'] }); sync(); } }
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
let traag = 1, koT = 0;
function finishTempo(dt) {
  let doel = 1; if (koT > 0) { koT -= dt; if (!ONLINE && !auto && state === 'race' && player.mode === 'race') doel = 0.4; }   // een K.O. zie je even vertraagd
  if (RUSTIG && !ONLINE && !auto && (state === 'race' || (state === 'end' && endT > 1.5))) {
    const rest = W.sFinish - player.prog;
    if (rest < 26 && player.mode !== 'crash' && R.racers.some((r) => r !== player && Math.abs(r.prog - player.prog) < 9 && (!r.finished || player.finished))) doel = 0.32;
  }
  if (R.laatst && !ONLINE && !auto && state === 'race' && R.laatst.over < 0.45 && R.laatst.over > 0 && !player.weg) { const l = nogIn(R).sort((a, b) => a.prog - b.prog); if (l.length > 1 && l.indexOf(player) < 2 && l[1].prog - l[0].prog < 7) doel = 0.35; }   // Laatste Slee: jij of hij?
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
      if (state !== 'race' || !RUSTIG || ONLINE || auto || W.baas) return;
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
// wat tel.js wil weten over de rit: welke piste, welke soort rit, en hoe ze eindigde. Een rit van de stuurautomaat telt niet
const telRit = () => ({ eigen: !auto || autoZelf, id: W.baas ? PISTE.slice(0, 8) : W.exp ? 'exp' : W.laatst ? 'laatst' : W.goud ? 'goud' : isDag(PISTE) ? (/^d\d{6}mk/.test(PISTE) ? 'dagmk' : 'dag') : VRIJP ? 'vrij' : PISTE.slice(0, 8),
  soort: ONLINE ? 'kamer' : W.baas ? 'baas' : W.exp ? 'exp' : W.laatst ? 'laatst' : W.arena ? 'feest' : W.free || VRIJP ? 'vrij' : CUP ? 'beker' : DUEL ? 'duel' : W.goud ? 'goud' : isDag(PISTE) ? 'dag' : 'race',
  uit: player.finished || !!W.arena, plaats: place, tijd: player.time, val: player.crashes || 0, kw: view.quality ? view.quality().level : 9 });
// Eén fout mag het spel nooit stilzetten (25 dec): elk beeld vraagt eerst het volgende aan. De fout meldt zich nog wel, zo telt tel.js ze mee, maar dezelfde hoogstens drie keer
const misN = {};
// (25 dec) Ligt er een venster over het hele scherm (de kaart, Mijn sleeër, de prijzenkast), dan zie je de wereld erachter niet: die tekenen we dan nog één keer per seconde.
// De kaart schuift vlotter, in Mijn sleeër draait maar één mannetje, en het spaart de batterij. Eén keer per seconde blijft nodig voor wat later binnenkomt en voor een gedraaid scherm.
const DEKT = ['kaart', 'acct', 'prijsPop'].map((id) => $(id)); let beeldT = 0;
const bedekt = (t) => splashN < 0 && (state === 'menu' || state === 'end') && t - beeldT < 1000 && DEKT.some((e) => !e.classList.contains('hide'));
function frame(t) {
  requestAnimationFrame(frame);
  try { beeld(t); } catch (e) { const k = String(e && e.message); if ((misN[k] = (misN[k] || 0) + 1) <= 3) setTimeout(() => { throw e; }); }
}
function beeld(t) {
  tel.beeld(t, state, bouwt, player.prog / W.sFinish, telRit);
  if (kist.aan) { kist.beeld(Math.min(0.05, (t - last) / 1000 || 0)); last = t; hap.frame(); snd.music.update('menu', 1, 0); return; }
  if (podium.aan) { podium.beeld(Math.min(0.05, (t - last) / 1000 || 0)); last = t; hap.frame(); snd.music.update('menu', 1, 0); return; }
  if (rad.aan) { rad.beeld(Math.min(0.05, (t - last) / 1000 || 0)); last = t; hap.frame(); snd.music.update('menu', 1, 0); return; }   // het dagelijkse rad heeft de motor even voor zich alleen
  if (view === LEEG || (bouwt && bouwt.ruim)) { last = t; return; }   // de nieuwe wereld is nog in aanbouw: er is niets te tekenen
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
  if (R.laatst) laatstH.frame(R, state === 'race');
  coach.frame(stop ? 0 : dt, { state, auto: auto || !!W.arena || !!W.laatst || !!W.baas, p: player, feet, F, W });   // sneeuwbalfeest: geen tips over remmen en bochten
  klus.frame(player);
  if (vpTot && performance.now() > vpTot) { vpTot = 0; $('doel').classList.add('hide'); }   // het vinkje van een free ride-doel: twee tellen
  if (vkOn && (state !== 'count' && (state !== 'race' || player.time > 4))) vrijKaart(false);   // het kaartje met de doelen: weg na de eerste tellen
  if (net) view.borden(!resFinal); if (W.baas || W.exp) view.menu(state === 'menu'); if (!bedekt(t)) { beeldT = t; view.render(R, stop ? 0 : dt); } if (W.baas) baasH.frame(R, stop ? 0 : dt, view, state, auto); else if (W.exp) expH.frame(R.exp, stop ? 0 : dt, view);
  if (splashN === 0 && view.quality().modellen !== 'laden') view.warm();   // onder het laadscherm: alle shaders vooraf
  if (splashN < 0) onthoud.frame(state);   // rustig moment: het spel op het toestel bewaren (sw.js)
  if (splashN < 0 && state === 'menu' && view.restNieuw()) view.warm();   // op een traag netwerk kwamen rotsen, chalets en onderdelen na het laadscherm
  if (splashN >= 0 && (view.quality().modellen !== 'laden' || t > 15000) && ++splashN > 3) { splashN = -1; tel.klaar(); snd.klaarleggen(); const sp = $('splash'); if (sp) { sp.classList.add('done'); setTimeout(() => sp.classList.add('gone'), 150); setTimeout(() => sp.remove(), 1200); } }   // laadscherm weg zodra de wereld er echt staat
  snd.frame(player, state === 'race' && !stop);
  hap.frame();
  snd.music.update(state === 'val' ? 'end' : state, player.rank, W.arena ? 1 - feestLeft / FEEST_DUR : player.prog / W.sFinish);   // muziek: menu, aftellen, race (luider op het eind), finish (src/music.js)
}
{ const d = Q.get('duel'), rk = Q.get('rk');   // de link van een uitdaging, of een rit uit de ranking
  if (/^[a-z0-9]{8}$/.test(d || '')) duelOpen(d, false, true); else if (/^[a-f0-9]{20}$/.test(rk || '')) haal(RANK_API + PISTE + '/' + rk).then((x) => duelStart({ ...x, p: PISTE }, '', false)).catch(nietDaar);
  duelsUi(); duelsKijk(); }
if (KAMER0) { const c = KAMER0; setTimeout(() => goRoom(c)); }   // ?k= in het adres
requestAnimationFrame(frame);

// haakjes voor de headless test
window.__game = { TRACK_IDS, dagId, tel, pad: PAD, padH, vandaagK, wereld, whud, ladder: LADDER, comp, chud, dagstand: DAGSTAND, get podium() { return podium; }, uitslag: () => { uitWacht = 0; toonNu = false; }, get kist() { return kist; }, get samen() { return samen; }, pauze(aan) { paused = !!aan; }, get PISTE() { return PISTE; }, get W() { return W; }, T, S, get R() { return R; }, get player() { return player; }, start, tick, get view() { return view; }, STAGE, remotes, bots, baasH, get ONLINE() { return ONLINE; }, menu, keuze, wissel, get bouwt() { return !!bouwt; }, get modus() { return HUB; }, hubSet, kamerIn, kamerUit, naarMenu, useItem, get net() { return net; }, get state() { return state; }, setAuto(o, zelf) { auto = !!o; if (zelf != null) autoZelf = !!zelf; }, get spook() { return spook; }, rad, feet, fire, snd, hap, get cup() { return CUP; }, finish, coach, get klus() { return klus; }, get vrij() { return vrij; }, get prev() { return prev; }, get shop() { return shop; }, get mkTry() { return mkTry; }, get online() { return { raceHost, raceNo, botEpoch, finAt, resOn, resFinal, me: net && net.id }; }, hostGone };
