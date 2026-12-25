// Arcade-model: elke slee is (pad, s, d) + snelheid. Geen physics-engine.
// Crash is een aparte toestand (mode === 'crash') zodat de echte ragdoll er later in past.
import { progress, railAt, DS, mogulH, shapedAt, pipeH } from './track.js';
import { zetDier, richt, schrikt } from './dieren.js';
import { BRUG, DUIN, KAR, opStuk, duinLanding, wissel, hangBallonnen, windOp, liaanRit, liaanWeg, stroomOp, stroomDuw, STROOM_V } from './stunts.js';
import { laatstInit, laatstStap, laatstTempo } from './laatst.js';
import { zweefIn, zweefHoogte, ZWEEF, ufoKleur, ufoRit, ufoLos, zuigOp, ZUIG_DRUK, raakRuimte } from './ruimte.js';
import { raakAcht, RAAK8, portaalStap } from './kick8.js';
import { SPAN, spanStap, arendRit, arendLos, BAND_V } from './kick9.js';
import { poortStap, hegStap, hegSprong, raakTien, RAAK10, zeilVang, zeilSprong } from './kick10.js';
import { hangHoepels, hoepelVlucht, hoepelStap, lichtStap, lichtNu, raakElf, RAAK11, boemStap } from './kick11.js';
import { knalStap, dansStap, rotjesStap, gongGolf, webRit, webWeg, tolHoek, tolDuw, raakDertien, RAAK13, doel13 } from './kick13.js';
import { slalomV, slalomStap, slalomDoel, wiekRit, wiekWeg, raakTwaalf, RAAK12, draakNies, welpStap, wensStap } from './kick12.js';
import { zwaarte, duikIn } from './vlucht.js';
import { lawStart, lawStap, meerollen, sleur } from './lawine.js';
import { STAGE, AI_LEVEL, AI_EASY, SLIP, slipNiveau, T as TUNE, SUPER, SUPERNR } from './tune.js';
import { botGear } from './gear.js';
import { baasInit, baasStap, baasItem } from './baas.js';
import { sliertStap, sliertDoel, sliertVeld, versSlierten, SLIERT } from './sliert.js';
import { trickReset, trickTakeoff, trickAir, trickLand, trickGround } from './trick.js';
import { FEEST, feestItem, feestOrder, feestPilot, ringDs, wrapS, aimTarget, aimStep, KONING, inZone, koningT, JACHT, jachtPlek, jachtInit, BALLON, bergV, ballonX, ballonStart, KROON, kroonX, kroonStart, kroonRol, BOWL } from './feest.js';
const VRIJ_V = [96, 110, 124];    // free ride: topsnelheid per kleur (km/u), sneller dan een piste (17 dec: "enkel leuk als het snel gaat")
const VRIJ_PIPE_PUSH = 9;          // halfpipe: zo hard (m/s) duwt de steilste wand je terug

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const F = {}, G = {};
const NOSET = { assist: false, fastRegen: false, ai: 1 };

const RA = {};
export function createRacer(id, isPlayer = false) {
  return {
    id, isPlayer, ai: null, path: 0, s: 0, d: 0, v: 0, vd: 0, h: 0, vh: 0, air: false,
    mode: 'grid',            // grid | wait | race | crash | done
    delay: 0, crashT: 0, crashCause: '', crashDir: 1, inv: 0,
    footL: false, footR: false, braking: false,
    brakeE: 1, brakeLock: false,                 // remenergie
    slideT: 0, sliding: false, slideDir: 0, curSlide: 0, bestSlide: 0, boost: 0, boosting: false, lading: 0, slipN: 0, boostK: 1, uitT: 0, vuur: 0, vk: 0, bk: 0, flits: 0, zap: 0, rail: null, lia: null, rol: 0, zweef: false, ketT: 9, ketN: 0,
    wob: 0, item: null, itemT: 0, itemN: 0, shield: false, shove: 0, pushCd: 0, falls: 0, ice: 0, star: 0, storm: 0,
    oneT: 0, oneVd: 0, oneFrom: 0,               // speling tussen twee voeten (zie stepRacer)
    crashShort: false, noShort: false,           // gecrasht in de shortcut -> terug naar de splitsing; de automaat kiest daarna de veilige route
    crashes: 0, topV: 0, time: 0, finished: false, finishT: 0, prog: 0, spdMul: 1, rank: 1, pts: 0, ptsT: 0,   // pts: treffers in het sneeuwbalfeest
    ev: [],                  // gebeurtenissen van deze stap, voor beeld en HUD
  };
}

export function resetRacer(r, W, d = 0, s = W.sStart) {
  Object.assign(r, {
    path: 0, s, d, v: 0, vd: 0, h: 0, vh: 0, air: false, mode: 'grid', delay: 0, crashT: 0, inv: 0,
    footL: false, footR: false, braking: false, brakeE: 1, brakeLock: false,
    slideT: 0, sliding: false, slideDir: 0, curSlide: 0, bestSlide: 0, boost: 0, boosting: false, lading: 0, slipN: 0, boostK: 1, uitT: 0, vuur: 0, vk: 0, bk: 0, flits: 0, zap: 0, rail: null, lia: null, rol: 0, zweef: false, ketT: 9, ketN: 0, slips: [0, 0, 0, 0], wob: 0, item: null, itemT: 0, itemN: 0, shield: false, shove: 0, pushCd: 0, falls: 0, ice: 0, star: 0, storm: 0,
    oneT: 0, oneVd: 0, oneFrom: 0, sw: null, crashShort: false, noShort: false,
    crashes: 0, topV: 0, time: 0, finished: false, finishT: 0, spdMul: 1, pts: 0, ptsT: 0,
    av: null, avDone: false, avI: 0, rocks: [], rockT: 0, gHeld: false, gEarly: false, gBoth: false, launch: '', launchEv: '', goT: 0, spin: 0, trick: false, trickArm: false, draft: 0, hold: 0, inSnow: false, inCave: false,
    shieldT: 0, pushOff: 0, pushedBy: null, pushedT: -9, jumpS: null, bestJump: 0, zAcc: 0, inZone: false, kick: 0,
    // wat op de racetijd wacht en wat je onderweg verzamelt, begint elke race opnieuw (24 dec: na OPNIEUW reed je anders de eerste minuut dwars door alles waar je hoort af te stuiteren)
    stuitT: 0, bresT: 0, blijT: 0, dansT: 0, flipT: 0, goalT: 0, niesT: 0, rakT: 0, spinT: 0, splatT: 0, boe: 0, vloedT: 0, vloed: null, pofT: 0, pofN: 0, gongT: 0, gong: false, tol: 0, knN: 0, helmN: 0, helmT: null, glN: 0, glT: null, slN: 0, eiN: 0, visN: 0, visT: null, welp: null, welpT: null, thuisT: null, reus: false, wk: null, wb: null,
  });
  trickReset(r);
  r.prog = r.s; r.ev.length = 0;
}

function startCrash(r, cause, dir) {
  if (r.baas) return;   // een baas valt alleen als jij hem raakt (baas.js)
  r.mode = 'crash'; r.crashT = 0; r.crashCause = cause; r.crashDir = dir; r.crashes++;
  // Slee kwijt (20 dec, uit Sleddor): bij een botsing of een slechte landing schiet de slee door en glij je op je buik erachteraan (zie stepRacer).
  r.hitch = null; r.lost = null; r.lostNew = cause === 'wand' || cause === 'boom' || cause === 'landing';
  r.crashShort = r.path === 1;
  r.vd = 0; r.air = false; r.h = 0; r.vh = 0; r.sliding = false; r.slideT = 0; r.boost = 0; r.boosting = false; r.lading = 0; r.slipN = 0; r.uitT = 0; r.wob = 0;
  r.shove = 0; r.spin = 0; r.trick = false; r.trickArm = false; r.draft = 0; r.sw = null;
  r.jumpS = null; r.tk = null; r.grab = false; if (r.combo) r.combo = 0;   // free ride: een crash kost de combo, niet je trickpunten
  if (cause === 'afgrond' || cause === 'ravijn') { r.item = null; r.itemN = 0; r.itemT = 0; }   // van de piste gevallen: je item is weg (Andy, 17 dec)
  if (cause === 'afgrond') { r.falls++; r.ev.push('fall'); } else if (cause === 'ravijn') { r.falls++; r.ev.push('ravine'); } else if (cause === 'lawine' || cause === 'rol') r.ev.push('buried'); else r.ev.push('crash');
}

// langste sprong (eindscherm): gemeten langs de piste, van de schans of de rand tot de landing
function landJump(r) { if (r.jumpS != null && r.s > r.jumpS) r.bestJump = Math.max(r.bestJump || 0, r.s - r.jumpS); r.jumpS = null; }

// Telt deze voet als voetslip? In een bocht aan de binnenkant, of vlak ervoor (T.slideAhead seconden): wie iets te vroeg begint, hoeft niet opnieuw.
const slipBocht = (P, r, k, kant, T) => (Math.abs(k) > T.slideMinK ? Math.sign(k) === kant : (k = P.kAt(r.s + r.v * T.slideAhead), Math.abs(k) > T.slideMinK && Math.sign(k) === kant));
function maxK(P, s, look) { let kA = 0; for (let ds = 0; ds <= look; ds += 4) { const k = P.kAt(s + ds); if (Math.abs(k) > Math.abs(kA)) kA = k; } return kA; }

// het kanon in: weggeschoten worden
function afschieten(r, W, T, c) {
  const P = W.paths[r.path];
  r.air = true; r.h = 1; r.v = T.cannonV; r.vh = T.cannonUp; P.at(r.s, FJ); r.wy = FJ.y + r.h; r.wvy = r.vh - FJ.sl * r.v; r.airT = 9; r.sliding = false; r.schiet = c.soort; r.ev.push(c.soort || 'cannon');   // soort: een katapult, het spuitgat van een walvis of een vuurpijl (schiet3d.js)
  if (c.s1 != null) {   // kanon voor een klim: de boog landt 12 m voorbij de top, aan de snelheid van de vlucht (de lift over de klim houdt die vast)
    const l = (W.lifts || []).find((z) => z.path === r.path && c.s >= z.s0 && c.s < z.s1), vx = (l && l.v ? l.v : 90) / 3.6, y0 = FJ.y + 1, tf = (c.s1 + 12 - r.s) / vx;
    P.at(c.s1 + 12, FJ); r.v = vx; r.wvy = (FJ.y - y0 + 0.5 * T.grav * (W.grav || 1) * tf * tf) / tf; r.vh = r.wvy; r.vd = 0; r.kanon = true;
  }
}

const FJ = {}, FB = {};   // hulpobject voor de hoogte van de piste onder een slee in de lucht
// Hoe lang nog tot de landing (s), als er niets verandert: voor LAAT LOS! boven je duim (hud.js). Enkel in de trickrun, zolang je een duim houdt.
const FL = {};
function totLanding(W, r, T) {
  const P = W.paths[r.path], g = zwaarte(W, r, T);
  for (let t = 0.05; t < 0.65; t += 0.05) { const s = r.s + r.v * t; P.at(s, FL); if (r.wy + r.wvy * t - g * t * t / 2 <= FL.y + Math.max(0, mogulH(W, r.path, s, r.d))) return t; }
  return 9;
}
// Raketstart: hou tijdens het aftellen beide voeten in de sneeuw en los ze net na GO (binnen T.rocketWin = volle boost, tot T.rocketLate een kleinere).
// Te vroeg gelost en bij GO niet meer vast = valse start: de slee hapert even (dat regelt goRace).
function launch(r, inp, dt, T) {
  const both = !!inp.l && !!inp.r;
  if (r.mode === 'grid') { if (both) r.gHeld = true; else if (r.gHeld) { r.gHeld = false; r.gEarly = true; } r.gBoth = both; return; }
  if (r.launchEv) { r.ev.push(r.launchEv); r.launchEv = ''; }
  if (r.launch !== 'armed') return;
  r.goT += dt;
  if (both && r.goT <= T.rocketLate) return;
  const b = both ? 0 : r.goT <= T.rocketWin ? 1 : r.goT <= T.rocketLate ? 1 - 0.7 * (r.goT - T.rocketWin) / (T.rocketLate - T.rocketWin) : 0;
  r.launch = '';
  if (b > 0) { r.boost = b; r.ev.push('rocket'); }
}
// Een getal per slee. In een kamer heten de sleeën 'b0', 'b1' of de naam van een toestel: daarmee rekenen gaf NaN, en die sloeg bij de eerste botsing over op iedereen (23 dec).
const volgnr = (r) => (typeof r.id === 'number' ? r.id : [...String(r.id)].reduce((a, c) => a + c.charCodeAt(0), 0));
export function stepRacer(r, inp, dt, W, T, S = NOSET) {
  if (r.tune) T = r.tune;   // onderdelen uit de winkel: eigen waarden voor deze slee (zie shop.js)
  r.ev.length = 0; if (r.mode === 'greep' || r.mode === 'weg') return;   // Laatste Slee: in de klauw rijd je niet meer (laatst.js)
  if (!inp.auto) launch(r, inp, dt, T);
  // Lawine of een ander die achter je aan zit (lawine.js): komt een speler de zone binnen, dan vertrekt ze achter hem (r.av = waar ze is). Elke slee heeft haar eigen
  // lawine: zo beslist online elk toestel over zijn eigen slee. Computer-sleeën doen enkel mee waar ze de hele piste achter iedereen aan zit (z.all).
  if (r.av != null && lawStap(r, dt, W, T)) { startCrash(r, 'lawine', 0); return; }
  if (r.mode === 'grid') return;
  if (r.mode === 'wait') { r.delay -= dt; if (r.delay <= 0) r.mode = 'race'; return; }
  const P = W.paths[r.path];
  P.at(r.s, F);
  const s0 = r.s;
  // koning van de heuvel: elke baan even snel rond (anders haal je de zone aan de buitenkant nooit in en houdt remmen aan de binnenkant niets tegen)
  const adv = W.spel === 'koning' ? () => { r.s += r.v * dt; } : () => { r.s += r.v * dt / clamp(1 - F.k * r.d, 0.6, 1.6); };

  if (r.mode === 'crash' && r.lostNew) {
    r.lostNew = false;
    if (T.buik >= 0.5 && !W.arena && !W.free) r.lost = { t: 0, d0: r.d, dir: r.crashDir || (volgnr(r) % 2 ? 1 : -1), x: r.d, gap: 0, ph: (r.s * 0.37) % 6.28, skill: 0.5 + ((volgnr(r) * 7) % 5) * 0.1 };
  }
  if (r.mode === 'crash' && r.lost) {
    // Slee kwijt: de slee schiet een paar meter vooruit en zwalkt weg van waar je botste, daarna zakt ze terug tot vlak voor je. Jij glijdt op je buik
    // en stuurt met je voeten. Lig je achter de slee als ze bij je is, dan zit je er meteen weer op, met meer vaart dan na een gewone crash.
    // Mis je ze, dan brengt de piste ze terug zoals vroeger (iets later dan een gewone crash).
    const lo = r.lost; r.crashT += dt; r.time += dt; r.crashDur = T.crashTime + T.buikExtra;
    if (r.hitch) adv(); else {   // achterop een andere slee: stepRace zet je elke stap achter die slee
    lo.t += dt;
    r.v += (T.buikV - r.v) * (1 - Math.exp(-1.8 * dt));
    const k = clamp(lo.t / 1.1, 0, 1), e = k * k * (3 - 2 * k);
    lo.x = clamp(lo.d0 - lo.dir * T.buikDrift * e + Math.sin(lo.t * 2.3 + lo.ph) * 0.7 * e, F.wl + 1.2, F.wr - 1.2);
    lo.gap = lo.t < 0.5 ? T.buikGap * Math.sin(lo.t / 0.5 * Math.PI / 2) : Math.max(0, T.buikGap * (1 - (lo.t - 0.5) / 0.9));
    if (lo.t > 0.4) {
      let dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
      if (inp.auto || !r.isPlayer) dir = clamp((lo.x - r.d) / 0.5, -1, 1) * (r.isPlayer ? 1 : lo.skill);
      r.vd += (dir * T.buikSteer - r.vd) * (1 - Math.exp(-10 * dt));
      r.d = clamp(r.d + r.vd * dt, F.wl + 0.7, F.wr - 0.7);
      r.footL = !!inp.l; r.footR = !!inp.r;
    }
    adv();
    if (lo.t >= T.buikFrom && lo.gap < 1.5 && Math.abs(r.d - lo.x) < T.buikReach) {
      r.lost = null; r.mode = 'race'; r.inv = T.invTime * 0.6; r.vd = 0; r.crashShort = false; r.ev.push('gepakt');
    } else if (lo.t >= T.crashTime + T.buikExtra) { r.lost = null; r.vd = 0; r.crashT = 99; }   // gemist: de gewone afloop hieronder (slee teruggebracht, in de shortcut opnieuw kiezen)
    }
  } else if (r.mode === 'crash' && meerollen(r, W)) {
    r.crashT += dt; r.time += dt;
    if (sleur(r, dt, F, adv)) {
      for (const g of W.gaps || []) if (g.path === r.path && r.s > g.s0 - 12 && r.s < g.s1 + 3) r.s = g.s1 + 4;
      r.mode = 'race'; r.crashShort = false; r.inv = T.invTime; r.v = Math.max(r.v, 20); r.boost = 0.7; r.boostK = 1; r.air = true; r.h = 0.3; r.vh = 6; P.at(r.s, FJ); r.wy = FJ.y + r.h; r.wvy = r.vh - FJ.sl * r.v; r.airT = 9; r.ev.push('uitgespuwd');
    }
  } else if (r.mode === 'crash') {
    r.crashT += dt; r.time += dt;
    r.v += (T.crashSlide - r.v) * (1 - Math.exp(-2.5 * dt));
    const fall = r.crashCause === 'afgrond' || r.crashCause === 'ravijn', m = Math.min(2.2, (F.wr - F.wl) * 0.3);
    r.crashDur = fall ? T.fallTime : T.crashTime;   // voor het beeld: hoe lang deze crash duurt (korter met de crashhelm)
    const tgt = clamp(r.d, F.wl + m, F.wr - m);
    if (r.crashCause === 'afgrond') r.d += r.crashDir * 2 * dt; else r.d += (tgt - r.d) * (1 - Math.exp(-3 * dt));
    adv();
    if (r.crashT >= (fall ? T.fallTime : T.crashTime)) {
      r.d = fall ? tgt : r.d; r.mode = 'race'; r.inv = T.invTime; r.v = Math.max(r.v, T.respawnV); r.ev.push('respawn');
      for (const g of W.gaps || []) if (g.path === r.path && r.s > g.s0 - 12 && r.s < g.s1 + 3) r.s = g.s1 + 4;   // uit het ravijn: je staat weer aan de overkant
      // Wie in de shortcut crasht of valt, begint opnieuw vóór de splitsing en moet opnieuw kiezen (wens van Andy en de kids).
      if (r.crashShort && T.shortBack >= 0.5) {
        r.path = 0; r.s = W.sA - T.shortBackDist; W.main.at(r.s, F); r.d = (F.wl + F.wr) / 2; r.vd = 0; r.v = T.respawnV; r.noShort = true; r.ev.push('back');
      }
      r.crashShort = false;
    }
  } else if (r.mode === 'done') {
    r.v = Math.max(0, r.v - 7 * dt);
    r.d += (0 - r.d) * (1 - Math.exp(-0.6 * dt));
    adv();
    r.footL = r.footR = r.v > 0.5; r.braking = r.footL; r.sliding = false; r.boosting = false;
  } else if (r.rail) railRit(r, inp, dt, W, T, P, adv);
  else {
    r.time += dt;
    if (r.inv > 0) r.inv -= dt;
    r.ketT += dt;
    if (r.vuur > 0) { r.vuur = Math.max(0, r.vuur - dt); r.inv = Math.max(r.inv, 0.12); if (r.vuur === 0) r.ev.push('vuuruit');
      if (r.vk === 2 && (r.flits -= dt) <= 0) { r.flits = 1.25; r.v = Math.min(SUPER[2].max / 3.6, r.v + 13); r.ev.push('flits'); } }   // bliksem: een stoot om de 1,25 s
    if (r.zap > 0) r.zap -= dt;
    if (r.wob > 0) r.wob -= dt;
    if (r.shove > 0) r.shove -= dt;
    if (r.pushCd > 0) r.pushCd -= dt;
    if (r.star > 0) { r.star = Math.max(0, r.star - dt); r.inv = Math.max(r.inv, 0.12); }   // ster: onkwetsbaar zolang ze duurt
    if (r.storm > 0) r.storm = Math.max(0, r.storm - dt);
    if (r.shield && r.shieldT > 0 && (r.shieldT -= dt) <= 0) { r.shield = false; r.shieldT = 0; r.ev.push('shieldOff'); }   // het schild houdt maar T.shieldTime (Andy, 17 dec: beperkte tijd)
    const L = !!inp.l, R = !!inp.r;
    const tap = !inp.auto && ((L && !r.footL) || (R && !r.footR));   // een voet die net neerkomt: op de schans is dat een trick
    r.tapAgo = tap ? 0 : (r.tapAgo ?? 9) + dt;   // voor de trickles van de coach: een tik net vóór de schans telt dan ook
    // Veeg (input.js): een duim die neerkomt en meteen omhoog of omlaag veegt, wou een item gebruiken, niet sturen of remmen. Bij elke
    // voet die neerkomt onthouden we de stand. Meldt het scherm binnen T.swipeUndo een veeg (inp.swipe), dan zetten we terug wat die voet
    // in die fractie van een seconde deed: de zijwaartse ruk (enige voet), of de rem die je snelheid, je boost en je powerslide wegnam
    // (tweede voet erbij terwijl je met de andere stuurde). Zonder veeg verandert er niets: sturen en remmen krijgen geen vertraging.
    if (!inp.auto) {
      if (tap) r.sw = { t: 0, n: (r.footL ? 1 : 0) + (r.footR ? 1 : 0), vd: r.vd, dv: 0, e: r.brakeE, lock: r.brakeLock, boost: r.boost, sliding: r.sliding, slideT: r.slideT, cur: r.curSlide, lading: r.lading, slipN: r.slipN, pt: r.pt, pdir: r.pdir };
      else if (r.sw) r.sw.t += dt;
      if (inp.swipe) {
        inp.swipe = false; const w = r.sw; r.sw = null;
        if (w && w.t <= T.swipeUndo) {
          if (w.n === 0) r.vd = w.vd;
          else {
            r.v += w.dv;   // dv = wat de rem in die tijd afnam (bijgehouden bij de rem hieronder), niet meer: wat een wand of een botsing kostte, blijft weg
            r.brakeE = Math.max(r.brakeE, w.e); r.brakeLock = r.brakeLock && w.lock; r.boost = Math.max(r.boost, w.boost);
            if (w.sliding && !r.sliding) { r.sliding = true; r.curSlide = w.cur + w.t; r.lading = w.lading; r.slipN = w.slipN; }
            if (w.slideT > 0) r.slideT = Math.max(r.slideT, w.slideT + w.t);
            r.pn = 1; r.pt = (w.pt || 0) + w.t; r.pdir = w.pdir;
          }
        }
      }
    }
    r.footL = L; r.footR = R;
    // Twee duimen landen nooit in dezelfde fractie van een seconde. Zonder speling stuurt die ene voet je dan eerst opzij.
    // Komt de tweede voet binnen T.brakeGrace (remmen), of gaat hij binnen die tijd ook los (rem lossen), dan was sturen
    // niet de bedoeling en draaien we de zijwaartse ruk terug. Sturen zelf krijgt zo geen vertraging.
    if (!inp.auto && T.brakeGrace > 0) {
      const n = (L ? 1 : 0) + (R ? 1 : 0);
      if (n === 1) { if (r.oneT === 0) r.oneVd = r.vd; r.oneT += dt; }
      else {
        if (r.oneT > 0 && r.oneT <= T.brakeGrace && (n === 2 || r.oneFrom === 2)) r.vd = r.oneVd;
        r.oneT = 0; r.oneFrom = n;
      }
    }
    // Twee voeten = altijd rechtdoor remmen (Andy, 17 dec: "links duwen en dan rechts erbij: dan blijf ik links uitgaan. Dat mag niet.").
    // Vroeger (30 nov) bleef je de kant op sturen die je al vasthield; dat voelde als een rem die niet werkt.
    r.hold = 0;
    const both = L && R && !r.air;
    const help = r.isPlayer && S.assist && STAGE >= 5 ? T.assist : 0;

    // rem: kost energie; leeg = niet meer remmen tot ze weer opgeladen is
    let braking = both;
    if (STAGE >= 2) {
      braking = both && !r.brakeLock && r.brakeE > 0;
      if (braking) {
        if (!r.ai && W.spel !== 'koning') r.brakeE -= T.brakeDrain * dt;   // koning van de heuvel: remmen is er de hele tijd nodig, dus de remmeter loopt niet leeg
        if (r.brakeE <= 0) { r.brakeE = 0; r.brakeLock = true; braking = false; r.ev.push('brakeEmpty'); }
      } else {
        r.brakeE = Math.min(1, r.brakeE + T.brakeRegen * (F.col === 0 ? T.brakeRegenBlue : 1) * (r.isPlayer && S.fastRegen ? 2 : 1) * dt);
        if (r.brakeLock && r.brakeE >= T.brakeUnlock) r.brakeLock = false;
      }
    }
    const duin = opStuk(W.duinen, r.path === 0 ? r.s : -1); if (r.surfT > 0) r.surfT -= dt;
    const los = W.zweef && W.zweef.length ? zweefIn(W, r) : null, gat = zuigOp(W, r);   // gewichtloos, of aangetrokken door een zwart gat (ruimte.js)
    if (duin && (r.air || r.surfT > 0)) braking = false;   // duinsurfen: in de lucht is twee voeten duiken, geen remmen
    if (r.kick > 0) { r.kick -= dt; braking = false; }   // koning: net uit de zone gestoten, even niet remmen
    r.braking = braking;
    let steer = both ? (r.hold || 0) : (R ? 1 : 0) - (L ? 1 : 0);
    const span = W.span.length ? spanStap(r, W, s0) : null; if (span) steer *= SPAN.stuur;   // zes husky's trekken je voort
    if (!r.air) { r.kanon = false; r.schiet = null; }
    if (r.air) steer *= W.free || (r.kanon && !W.wereld) ? 0 : r.kanon ? 1 : r.zweef ? T.veerSteer : inVal(W, r) ? T.valSteer : T.airSteer;   // in de boog van het kanon stuur je niet: je landt midden op de top   // free ride: in de lucht zijn de duimen voor tricks
    if (r.vuur > 0) steer *= r.vk === 4 ? 0.62 : r.vk === 1 ? 1.15 : 1;   // raket: stuurt zwaar; ijs: bijt in de sneeuw
    if (r.wob > 0) steer += Math.sin(r.time * 11) * 0.9;
    // ijsplek: even geen sturing, de slee tolt één keer rond (zelfde draai als een trick, dus ook te zien op de andere toestellen)
    if (r.ice > 0) { r.ice -= dt; steer = Math.sin(r.time * 9) * 0.7; r.spin = r.ice > 0 ? 1 - r.ice / T.iceTime : 0; }
    if (r.shove > 0) steer *= 0.25;   // net geduwd: even geen grip
    // bevroren meer (Noorderlicht): de slee heeft weinig grip en glijdt door de bocht
    r.onIce = false; if (W.ijs && W.ijs.length && r.path === 0 && !r.air) for (const z of W.ijs) if (r.s > z.s0 && r.s < z.s1) { r.onIce = true; break; }
    r.nat = r.path === 0 && !r.air && !!opStuk(W.water, r.s); if (r.nat && !r.ai) r.onIce = true;   // water: je drijft, dus wat minder grip
    if (r.isPlayer && r.path === 0) { const z = opStuk(W.schijn, r.s); if (r.brugZ && !z && Math.abs(r.d - r.brugZ.banen[r.brugZ.echt]) < BRUG + 0.4) r.ev.push('brug'); r.brugZ = z; }   // de echte brug gekozen
    if (r.isPlayer && r.path === 0 && W.rug && W.rug.length) { const z = opStuk(W.rug, r.s); if (r.rugZ && !z && r.rugZ.deel === 'kop' && r.mode === 'race') { if (W.rugS === 'draak') draakNies(r); else r.ev.push('nek'); } r.rugZ = z; }   // van de kop van een langnek gesprongen
    if (r.isPlayer && r.path === 0 && opStuk(W.zand, r.s)) r.storm = Math.max(r.storm || 0, 0.42);

    // powerslide: voet lang houden in de bocht laadt de boost; loslaten = boost
    if (STAGE >= 2) {
      const inBend = !both && !r.air && !(r.vuur > 0) && steer !== 0 && slipBocht(P, r, F.k, Math.sign(steer), T) && r.wob <= 0, blauw = F.col === 0;
      if (inBend) {
        r.slideT += dt;
        if (r.slideT > (blauw ? T.slideDelayBlue : T.slideDelay)) {
          if (!r.sliding) { r.sliding = true; r.curSlide = 0; r.lading = 0; r.slipN = 0; r.ev.push('slide'); }
          r.slideDir = Math.sign(steer); r.curSlide += dt; r.lading += T.slideCharge * (blauw ? T.slideBlue : 1) * dt;
          const n = slipNiveau(r.lading);
          if (n > r.slipN) { r.slipN = n; r.boost = Math.max(r.boost, SLIP[n].boost); r.ev.push('slip' + n); }   // blauw, oranje, paars
          if (r.curSlide > T.slideMax && !r.ai) {   // te lang: de slee breekt uit, de lading is weg
            r.sliding = false; r.slideT = -0.4; r.boost = 0; r.lading = 0; r.slipN = 0; r.uitT = 0.35; r.vd = -Math.sign(steer) * T.slideOut; r.ev.push('uitbreken');
          }
        }
      } else {
        if (r.sliding) {
          r.sliding = false; if (r.curSlide > r.bestSlide) r.bestSlide = r.curSlide;
          // te kort geslide = geen boost (zoals in Mario Kart); anders vertrekt de boost nu
          // Beide voeten erbij = remmen: de slide is voorbij en de lading is weg (remmen is verliezen). Vroeger vertrok de boost juist op het moment dat je wou remmen.
          if (both || r.slipN === 0) { if (both || r.boost < T.boostMin) r.boost = 0; }
          else { r.boostK = SLIP[r.slipN].v; if (r.slips) r.slips[r.slipN]++; r.boostN = r.bk = r.slipN; r.ev.push('boost'); }
          r.lading = 0; r.slipN = 0;
        }
        r.slideT = 0;
      }
      if (braking) r.boost = 0;   // remmen stopt ook een boost die al bezig was
      r.boosting = !r.sliding && r.boost > 0;
      if (r.boosting) r.boost = Math.max(0, r.boost - T.boostDrain * dt); else if (!r.sliding) { r.boostK = 1; r.bk = 0; }   // bk = kleur van de boost (boostfx.js)
    }

    // snelheid: de piste trekt je naar haar topsnelheid
    let vT = (W.arena ? (W.arena.berg ? bergV(F.sl) : FEEST.V) : W.free ? VRIJ_V[F.col] : [W.vBlauw || T.vBlue, T.vRed, T.vBlack][F.col]) / 3.6 * r.spdMul;   // free ride (17 dec, snelle trickrun): de poeder draagt je, hij remt niet   // sneeuwbalfeest: overal dezelfde glijsnelheid
    if (r.boosting) vT += T.boostV * r.boostK / 3.6;
    if (r.path === 1 && !W.free && !W.arena) vT += T.kortV / 3.6;   // de binnenweg is de snelle weg
    if (r.wob > 0) vT *= 0.6;
    if (r.heeftKroon) vT *= KROON.SLOW;   // wie de kroon draagt, glijdt trager
    if (r.kick > 0) vT = Math.max(vT, KONING.KICK_V / 3.6);
    if (r.star > 0) vT += T.starV / 3.6;
    let val = false; if (W.vallen.length && r.path === 0) for (const z of W.vallen) if (r.s > z.s0 && r.s < z.s1) val = true;
    if (val) vT = Math.max(vT, T.valV / 3.6 * Math.min(1, r.spdMul));
    if (r.vuur > 0) { const q = SUPER[r.vk]; vT = Math.min(Math.max(vT, q.max / 3.6), vT + q.v / 3.6); }
    if (span) vT = Math.max(vT, SPAN.v / 3.6 * Math.min(1.05, r.spdMul));
    if (r.storm > 0 && r.ai) vT *= T.stormSlow;   // een computer-slee heeft geen scherm: de sneeuwstorm vertraagt haar
    // Slipstream: wie vlak achter een andere slee blijft hangen (stepRace zet draftOn), wordt meegezogen en gaat sneller.
    r.draft = clamp((r.draft || 0) + (r.draftOn ? dt / T.draftTime : -dt / 0.5), 0, 1);
    if (r.draft >= 1 && !r.draftEv) { r.draftEv = true; r.ev.push('draft'); } else if (r.draft < 0.4) r.draftEv = false;
    vT += T.draftV / 3.6 * r.draft;
    const vloed = W.stroom && W.stroom.length && r.path === 0 && !r.air ? stroomOp(W, r.s, r.d) : null; if (vloed) { vT += (vloed.band ? BAND_V : STROOM_V) / 3.6; if (r.vloed !== vloed && r.isPlayer && !(r.vloedT > r.time)) { r.vloedT = r.time + 2; r.ev.push(vloed.band ? 'bandMee' : vloed.tapijt ? 'tapijt' : vloed.dans ? 'drakenspoor' : 'stroom'); } } r.vloed = vloed; if (W.lichtbanen && W.lichtbanen.length && r.path === 0 && !r.air) vT += lichtStap(r, W) / 3.6; if (r.slN > 0) vT += slalomV(r) / 3.6;   // Nachtslalom: hoe langer je keten, hoe sneller. Neonstad: op de groene strook. Piranharivier: in de snelle streep water
    // Diepe sneeuw: zonder boost kom je er amper door.
    let snow = false;
    if (!r.air) for (const z of W.snow || []) if (z.path === r.path && r.s > z.s0 && r.s < z.s1) snow = true;
    if (snow !== !!r.inSnow) { r.inSnow = snow; if (snow) r.ev.push(r.boosting || r.vuur > 0 ? 'snowOk' : 'snow'); }
    const bogged = snow && !r.boosting && !(r.star > 0) && !(r.vuur > 0);
    if (bogged) vT = Math.min(vT, T.snowV / 3.6);
    // sneeuwhoop, of de losse sneeuw hoog in een kuip: je zakt erin. Met een boost knal je erdoor.
    let hoop = null; if (!r.air && r.h < 0.6) for (const z of W.hopen || []) if (z.path === r.path && r.s > z.s0 && r.s < z.s1 && Math.abs(r.d - z.d) < z.hw + 0.25) { hoop = z; break; }
    const door = r.boosting || r.vuur > 0 || r.star > 0;
    if (hoop && hoop !== r.hoop) r.ev.push(hoop.wal ? 'wal' : hoop.soort === 'zee' || hoop.soort === 'lucht' ? 'plons' : door ? 'hoopOk' : HOOPEV[hoop.soort] || 'hoop');
    if (r.isPlayer && r.path === 0 && !r.air && W.vlot && W.vlot.length) { const k = W.vlot.findIndex((v) => r.s > v.s0 && r.s < v.s1 && Math.abs(r.d - v.d) < v.hw + 0.3); if (k >= 0 && k !== r.vlotK) { r.vlotK = k; r.vlotS = W.vlot[k].beeld; r.boost = Math.min(1, r.boost + 0.12); r.ev.push('vlot'); } }   // op de volgende schots, het volgende schip of de volgende wolk: een beetje boost
    r.hoop = hoop; const vHoop = hoop && !door ? (hoop.wal ? T.walV : T.hoopV) / 3.6 : 0;
    if (vHoop) vT = Math.min(vT, vHoop);
    const g = 0.6 + F.sl * 2.8;   // hoe steiler, hoe harder de piste je meetrekt
    let a = r.v < vT ? Math.min(r.boosting ? T.boostAccel : T.accelMax * g, (vT - r.v) * T.accel * g + (r.boosting ? 4 : 0.6)) : -(r.v - vT) * T.decay;
    if (r.v < vT) { if (span) a = Math.max(a, Math.min(SPAN.trek, (vT - r.v) * 1.2 + 1)); if (r.vuur > 0) a = Math.max(a, 14); else if (val && !r.air) a = Math.min(T.valA, (vT - r.v) * 0.9 + 1); else if (r.path === 0 && r.s < W.sStart + 130 && !W.arena) a *= T.startTrek; }
    // De rem wint altijd van de helling: zolang je remt, trekt de piste je niet mee. Vroeger hief een zwarte piste (tot 9 m/s² trek)
    // de rem (10 m/s²) bijna op: een volle remmeter bracht je van 105 maar naar 74 km/u, boven de crashsnelheid.
    if (!r.air) { if (braking) { const vrij = steer !== 0 ? a - T.steerDrag : a; a = Math.min(a, 0) - T.brake; if (r.sw) r.sw.dv += (vrij - a) * dt; } else if (steer !== 0) a -= T.steerDrag; }
    if (bogged && r.v > vT) a -= T.snowDrag;
    if (vHoop && r.v > vHoop) a = Math.min(a, -(hoop.wal ? T.walDrag : T.hoopDrag));
    // optakeling: iedereen wordt aan dezelfde trage snelheid omhoog getrokken, remmen of boosten doet niets
    for (const l of W.lifts || []) if (l.path === r.path && r.s > l.s0 && r.s < l.s1) { a = ((l.v || T.liftV || 25) / 3.6 - r.v) * 4; r.boost = 0; }   // l.v: een eigen snelheid (turbotapijt, de vlucht van het kanon)
    // Sneeuwballenberg: na het kanon land je in verse sneeuw, die je snel terug naar plateausnelheid brengt
    if (r.v > vT && !r.air) for (const z of W.softs || []) if (z.path === r.path && r.s > z.s0 && r.s < z.s1) a = Math.min(a, -(r.v - vT) * 1.1);

    // zijwaarts: voet stuurt, bocht duwt naar buiten
    const fv = clamp(r.v / 8, 0.35, 1);
    let vdT = steer * T.steerSpeed * fv * (r.sliding ? 1.1 : 1);
    let push = T.drift * r.v * r.v * F.k;
    // Tijdens de boost houdt de slee haar lijn: zonder dit duwt de extra snelheid je bij het loslaten in één ruk naar de buitenkant.
    if (r.vuur > 0 && r.vk === 1) push = 0; else if (r.boosting || r.vuur > 0) push *= T.boostGrip;
    if (F.bk) push *= 1 - Math.min(1, Math.abs(F.bk) / 0.3) * T.bankGrip;   // kombocht: de schuine piste houdt je vast
    if (braking && steer === 0) push *= T.brakeGrip;   // rechtdoor remmen = je lijn houden: de bocht duwt je dan veel minder naar buiten. Wie al stuurde, blijft zelf sturen.
    if (help > 0 && !r.air) {
      // zachte stuurhulp: minder naar buiten gedrukt, weg van de wand, vanzelf wat trager voor een scherpe bocht
      push *= 1 - 0.5 * help;
      const dl = r.d - (F.wl + 0.6), dr = (F.wr - 0.6) - r.d;
      if (dl < 3) vdT += help * (3 - dl) / 3 * T.steerSpeed;
      if (dr < 3) vdT -= help * (3 - dr) / 3 * T.steerSpeed;
      const kA = Math.abs(maxK(P, r.s, clamp(r.v * 1.2, 10, 40)));
      if (kA > 1e-4 && !braking) { const vSafe = Math.sqrt(T.steerSpeed * 1.4 / (T.drift * (1 - 0.5 * help) * kA)); if (r.v > vSafe) a -= help * 9; }
    }
    if (!r.air) { vdT -= gat ? push * ZUIG_DRUK - gat.v * Math.sign(F.k) : push; if (vloed) vdT += stroomDuw(vloed, r.s, r.v) * 0.85; }
    else if (W.wind && W.wind.length && r.path === 0 && !r.ai && !inp.auto && opStuk(W.wind, r.s)) { const w = windOp(W.t || 0, r.s); vdT += w; r.wind = w; }   // zijwind: je moet tegensturen
    if (W.tollen && r.path === 0) { r.tol = tolHoek(W, r.s); if (r.tol && !r.ai && !inp.auto) vdT += tolDuw(r.tol); }   // de staart van de komeet draait: je glijdt mee naar de lage kant (kick13.js)
    // voetslip: je glijdt met de bocht mee, je snijdt niet harder naar binnen dan T.slideIn. Net uitgebroken: even geen grip.
    if (r.sliding && !r.air) { const naar = F.col === 0 ? T.slideInBlue : T.slideIn; vdT = r.slideDir > 0 ? Math.min(vdT, naar) : Math.max(vdT, -naar); }
    if (r.uitT > 0) { r.uitT -= dt; vdT = r.vd; }
    if (r.rukT > 0) { r.rukT -= dt; if (span) vdT += r.rukK * SPAN.ruk * Math.min(1, r.rukT * 4); }   // de honden zien een haas
    // halfpipe: de wand duwt je terug naar het midden (hoe hoger je komt, hoe harder). Zo rij je erop en eraf, zonder er af te vliegen.
    if (W.pipes && r.path === 0 && !r.air) { const g = (pipeH(W, r.s, r.d + 0.3) - pipeH(W, r.s, r.d - 0.3)) / 0.6; if (g) { vdT -= g * VRIJ_PIPE_PUSH; r.pipeG = g; } else r.pipeG = 0; }
    r.v = Math.max(T.vmin, r.v + a * dt);
    if (W.arena && braking) r.v = Math.max(r.v, (W.spel === 'koning' ? KONING.VMIN : FEEST.VMIN) / 3.6);   // sneeuwbalfeest: remmen vertraagt, maar stilstaan kan niet
    if (r.v > r.topV) r.topV = r.v;
    // Remmen zet de slee meteen recht (3x zo snel als bij sturen).
    r.vd += (vdT - r.vd) * (1 - Math.exp(-(r.shove > 0 ? 1.2 : T.steerResp * (r.onIce ? T.ijsGrip : los ? ZWEEF.grip : 1) * (braking && steer === 0 ? 3 : 1)) * dt));
    r.d += r.vd * dt;
    adv();

    if (W.avalanches) for (let i = 0; i < W.avalanches.length; i++) { const z = W.avalanches[i]; if ((!r.ai || z.all) && (!r.avDone || i > (r.avI || 0)) && r.av == null && z.path === r.path && s0 < z.s0 && r.s >= z.s0) lawStart(r, z.s0, i, T); }
    if (W.portalen && W.portalen.length && !r.ai && r.path === 0) portaalStap(r, W, s0);
    if (r.path === 0 && r.mode === 'race') { if (W.poorten && W.poorten.length) poortStap(r, W, s0); if (W.heggen && W.heggen.length) hegStap(r, W, s0); if (W.hoepels && W.hoepels.length) hoepelStap(r, W, s0); if (W.boem != null) boemStap(r, W, s0);
      if (W.tnt) knalStap(r, W, s0); if (W.dansen) dansStap(r, W, s0); if (W.rotjes) rotjesStap(r, W, s0);
      if (W.slalom) slalomStap(r, W, s0); if (W.welpen) welpStap(r, W, s0); if (W.wensen && wensStap(r, W, s0) === 'vlieg') { r.zweef = true; r.airT = 9; r.trick = false; r.spin = 0; r.jumpS = null; if (!r.air) { r.air = true; r.h = 0.05; r.vh = 0; P.at(r.s, FJ); r.wy = FJ.y + r.h; r.wvy = -FJ.sl * r.v; } } }
    // Lawinevlucht: wie bedolven was, krijgt de lawine opnieuw achter zich zodra hij weer rijdt (in de shortcut niet: de bosweg ontsnapt er even aan)
    // eerst 4 s rust, anders word je na het opstaan meteen weer bedolven (gemeten: 5 keer per slee per race)
    if (W.avalanches) for (let i = 0; i < W.avalanches.length; i++) { const z = W.avalanches[i]; if (z.all && r.avDone && r.av == null && r.mode === 'race' && (i === 0 && W.avalanches.length === 1 || (r.s > z.s0 && r.s < z.s1))) { r.avCool = (r.avCool || 0) + dt; if (r.avCool > 4 && r.path === z.path && r.s < z.s1 - 20) lawStart(r, r.s, i, T); } }
    // lianen: over de hele breedte, ook als je er in de lucht aankomt. Anders is er niets dan de kloof
    if (W.grijp && r.path === 0) for (const q of W.grijp) if (s0 < q.s0 && r.s >= q.s0) { r.rail = q; r.bk = 4; r.sliding = false; r.lading = 0; r.slipN = 0; r.vd = 0; r.lia = null; r.arI = null; r.wk = null; r.wb = null; r.prog = progress(W, 0, r.s); return; }
    // sprong
    if (!r.air && r.combo) trickGround(r, dt);
    if (r.air) {
      // Echte vlucht: de slee valt in de wereld (wy = hoogte, wvy = verticale snelheid), niet "boven de piste". Op een gelijke helling is dat
      // dezelfde sprong als vroeger. Valt de piste onder je weg (een schans op de rand van een kam), dan vlieg je er ver overheen.
      for (const c of W.cannons || []) if (c.s1 != null && !r.kanon && r.h < 7 && c.path === r.path && s0 < c.s && r.s >= c.s && Math.abs(r.d - c.d) < c.hw + 2) { if (r.vk === 3) r.vuur = 0; afschieten(r, W, T, c); }   // je kwam net aangevlogen: een groot kanon vangt je toch (anders glijd je over een stuk zonder weg)
      P.at(r.s, FJ);
      if (r.vuur > 0 && r.vk === 3) { r.wy = FJ.y + r.h + (3.2 + Math.sin(r.time * 3.1) * 0.3 - r.h) * (1 - Math.exp(-3.2 * dt)); r.wvy = -FJ.sl * r.v; }   // vleugels: je zweeft op een vaste hoogte boven de piste
      else if (los) { r.wy = FJ.y + zweefHoogte(r, dt); r.wvy = -FJ.sl * r.v; }
      else r.wy += r.wvy * dt; r.wvy -= zwaarte(W, r, T) * dt; duikIn(W, r, FJ);
      if (r.schiet === 'pijl' && r.wvy < -7) { r.schiet = 'los'; r.pijlT = r.time; r.ev.push('pijlboem'); }   // voorbij het hoogste punt is de vuurpijl op: ze ontploft onder je (schiet3d.js)
      if (duin) { if (r.ai) r.wvy -= T.grav * dt; else if (inp.auto ? r.airT > 0.2 && FJ.sl > 0.4 : L && R) { r.wvy -= DUIN.duik * dt; if (!r.duik) { r.duik = 1; r.ev.push('duik'); } } }
      const h = r.wy - FJ.y; r.vh = (h - r.h) / dt; r.h = h; if (W.zeilen && r.path === 0) { const p = zeilVang(r, W, s0); if (p) zeilSprong(r, FJ.y, FJ.sl, p); }   // h en vh blijven "boven de piste": zo tekenen de tekenlagen en de andere toestellen de slee
      // Trick: tik met een voet op de schans of net na het vertrek. De slee draait een rondje in de lucht en je krijgt een boost bij de landing.
      r.airT = (r.airT || 0) + dt;
      if (r.tk) { if (!inp.auto) { trickAir(r, L, R, dt); r.tk.rest = r.tk.held ? totLanding(W, r, T) : 9; } }   // de stuurautomaat (demo, tests) doet geen tricks: hij landt gewoon
      else if (W.free) { /* een hopje over de deining: geen trick */ }
      else { if (tap && !r.trick && r.airT < T.trickWin) { r.trick = true; r.spin = 0; r.ev.push('trick'); }
      if (r.trick) r.spin = Math.min(1, r.spin + dt / 0.7); }
      const mg = r.airT > 0.05 ? mogulH(W, r.path, r.s, r.d) : 0;   // buckelpiste: je landt op de bobbel, niet erin
      if (mg > 0 && r.h <= mg && r.vh <= 0) {
        r.h = mg; r.vh = 0; r.vg = 0; r.air = false; r.ev.push('hopland'); landJump(r);
        if (r.tk) { if (trickLand(r)) { startCrash(r, 'landing', r.vd < 0 ? -1 : 1); return; } if (r.trickLast && r.ev.includes('tricknet')) r.boost = Math.max(r.boost, T.trickBoost); }
        // (17 dec) Ook hier telt de trick. In free ride golft de hele kom, dus elke landing kwam hier terecht: de trick gaf nooit zijn boost,
        // telde niet op het eindscherm en de slee bleef half gedraaid staan tot de volgende sprong.
        if (r.trick) { r.trick = false; r.boost = Math.max(r.boost, T.trickBoost); r.ev.push('trickland'); }
        r.spin = 0;
      }
      else if (r.h <= 0) {
        r.h = 0; r.vh = 0; r.air = false; r.ev.push('land'); landJump(r); if (duin) duinLanding(r, FJ.sl); if (r.zweef) { r.zweef = false; r.boost = Math.max(r.boost, 0.6); r.bk = 4; }
        if (r.tk) { if (trickLand(r)) { startCrash(r, 'landing', r.vd < 0 ? -1 : 1); return; } if (r.trickLast && r.ev.includes('tricknet')) r.boost = Math.max(r.boost, T.trickBoost); }
        for (const g of W.gaps || []) if (g.path === r.path && r.s > g.s0 && r.s < g.s1) { r.valS = ''; startCrash(r, 'ravijn', 0); return; }   // te kort gesprongen
        if (r.trick) { r.trick = false; r.boost = Math.max(r.boost, T.trickBoost); r.ev.push('trickland'); }
        r.spin = 0;
      }
    } else {
      // De schans is een helling van j.len meter rond j.s, zo getekend in beide tekenlagen. De slee rijdt erover omhoog en vertrekt op de lip.
      // (Vroeger bleef ze op de grond tot het midden van de schans en reed ze dus door de helling heen.)
      let ramp = 0;
      for (const g of W.gaps || []) if (g.path === r.path && s0 > g.s0 && r.s < g.s1) { r.valS = ''; startCrash(r, 'ravijn', 0); return; }   // het ravijn in gereden (s0: vorige stap. Boven 200 km/u sprong je anders in één stap over de lip heen en viel je alsnog)
      // kanon: inrijden = weggeschoten worden
      for (const c of W.cannons || []) if (c.path === r.path && s0 < c.s && r.s >= c.s && Math.abs(r.d - c.d) < c.hw) afschieten(r, W, T, c);
      // boostplaat en poortjes
      for (const p of W.pads || []) if (p.path === r.path && s0 < p.s && r.s >= p.s && (Math.abs(r.d - p.d) < p.hw || (r.ai && p.soort === 'sprong'))) {
        if (SUPERNR[p.soort] != null) {   // de grote boost van de moeilijke route
          r.vk = SUPERNR[p.soort]; r.vuur = SUPER[r.vk].t; r.flits = 0.05; r.sliding = false; r.lading = 0; r.slipN = 0; r.ev.push('super', p.soort);
          if (r.vk === 3) { r.air = true; r.zweef = true; r.h = 0.05; r.vh = 0; P.at(r.s, FJ); r.wy = FJ.y + r.h; r.wvy = -FJ.sl * r.v; r.airT = 9; r.trick = false; r.spin = 0; r.jumpS = null; }
        }
        else if (p.soort === 'sprong') { P.at(r.s, FJ); hegSprong(r, FJ.y, FJ.sl); if (r.trickArm || (r.trickEasy && r.tapAgo < 0.9) || (r.ai && Math.random() < 0.2)) { r.trick = true; r.ev.push('trick'); } r.trickArm = false; }   // de springplank voor een heg (kick10.js)
        else if (p.vel === 'zeil') { P.at(r.s, FJ); r.zeilS = false; zeilSprong(r, FJ.y, FJ.sl, p); }   // het zeil van een kraam: kort en laag, van het ene op het andere
        else if (p.soort === 'veer') {   // springveer: hoog de lucht in, en je mag sturen terwijl je zweeft
          r.air = true; r.zweef = true; r.sliding = false; r.v += T.veerV; r.vh = T.veerUp; P.at(r.s, FJ); r.h = 0.05; r.wy = FJ.y + r.h; r.wvy = r.vh - FJ.sl * r.v; r.airT = 0; r.trick = false; r.spin = 0; r.jumpS = r.s; r.velS = p.vel || null; r.ev.push('veer');
        } else {
          r.bk = 0; r.ketN = r.ketT < 2.5 ? Math.min(3, r.ketN + 1) : 1; r.ketT = 0;   // pijlketting: elke volgende plaat duwt harder
          r.boost = Math.max(r.boost, T.padBoost); r.boostK = Math.max(r.boostK, 1 + (r.ketN - 1) * T.kettingV); r.ev.push(r.ketN > 1 ? 'pad' + r.ketN : 'pad'); if (r.ketN > 1) r.ev.push('pad');
        }
      }
      for (const q of W.rails) if (!r.air && !r.baas && !q.hang && q.soort !== 'liaan' && q.soort !== 'arend' && q.soort !== 'wiek' && q.soort !== 'web' && !(q.soort === 'ufo' && r.ai) && q.path === r.path && s0 < q.s0 && r.s >= q.s0 && Math.abs(r.d - q.pts[0][0]) < (q.greep || T.railGreep)) { r.rail = q; r.bk = 4; r.sliding = false; r.lading = 0; r.slipN = 0; r.vd = 0; if (q.soort === 'ufo') r.ufoG = !!q.groen; r.ev.push(q.geheim ? 'geheim' : q.soort === 'ufo' ? (r.ufoG ? 'ufo' : 'ufoMis') : 'rail'); break; }
      for (const q of W.gates || []) {
        if (q.path !== r.path || !(s0 < q.s && r.s >= q.s)) continue;
        const dd = r.d - q.d, pole = Math.abs(Math.abs(dd) - q.hw) < 0.45 && r.h < 2.3;   // de stokken van het poortje zijn echt: erop botsen kost snelheid (geen crash)
        if (pole) { if (r.v > 6) r.v *= 0.8; r.vd = (Math.abs(dd) < q.hw ? -Math.sign(dd || 1) : Math.sign(dd || 1)) * 2; r.ev.push('bump'); }
        else if (Math.abs(dd) < q.hw) { r.boost = Math.min(1, r.boost + T.gateBoost); r.ev.push('gate'); }
      }
      for (const j of W.jumps) {
        if (j.path !== r.path || Math.abs(r.d - j.d) >= j.hw) continue;
        const a0 = j.s - j.len / 2, lip = j.s + j.len / 2;
        if (!r.air && s0 < lip && r.s >= lip && s0 > a0 - 3) { if (j.gap && r.ai) r.v = Math.max(r.v, 20); r.air = true; r.h = j.h; r.vh = j.up || clamp(r.v * T.jumpK, 3, 9); P.at(r.s, FJ); r.wy = FJ.y + r.h; r.wvy = r.vh - FJ.sl * r.v; r.v += T.jumpBoost; r.ev.push('jump'); r.jumpS = r.s; r.airT = 0; r.trick = false; r.spin = 0; if (r.trickArm || (r.trickEasy && r.tapAgo < 0.9) || (r.ai && Math.random() < 0.3)) { r.trick = true; r.ev.push('trick'); } r.trickArm = false; }
        else if (!r.air && r.s < lip) ramp = Math.max(ramp, j.h * clamp((r.s + 0.8 - a0) / j.len, 0, 1));   // + 0,8 m: de hoogte onder de neus van de slee, zodat die nooit in de helling zakt
      }
      // Kam: valt de piste sneller onder je weg dan een slee kan vallen, dan kom je vanzelf los (het rollercoastergevoel). Hoe sneller over de rand,
      // hoe langer de vlucht. Niet op een schans: daar vertrek je op de lip.
      if (!r.air && ramp === 0 && r.h <= 0.001 && T.crestAir >= 0.5 && !W.jumps.some((j) => j.path === r.path && Math.abs(r.d - j.d) < j.hw && r.s > j.s - 30 && r.s < j.s + j.len) && !(W.cannons || []).some((c) => c.s1 != null && c.path === r.path && r.s > c.s - 45 && r.s < c.s + 2)) {   // vlak voor een schans of een groot kanon blijf je aan de grond: de schans geeft de grotere sprong
        const i = clamp(Math.floor(r.s / DS), 0, P.n - 2), dsl = (P.sl[i + 1] - P.sl[i]) / DS;
        if (dsl * r.v * r.v > T.grav * (W.grav || 1) * 1.15) {
          r.air = true; r.h = 0.01; r.vh = 0; P.at(r.s, FJ); r.wy = FJ.y + r.h; r.wvy = -FJ.sl * r.v; r.airT = 0; r.trick = false; r.spin = 0; r.ev.push('crest'); r.jumpS = r.s; if (W.free) trickTakeoff(r, L, R);
        }
      }
      // buckelpiste: de bobbels zijn echte vormen. Je rijdt erover; gaat de top sneller onder je weg dan je valt, dan kom je los
      if (!r.air && ramp === 0 && shapedAt(W, r.path, r.s)) {
        const wall = r.pipeG && Math.abs(r.pipeG) > 0.04;   // op de wand van een halfpipe kom je niet los (de duw terug zou je eraf gooien)   // ook een trap (Dorpsafdaling): van trede naar trede
        const mg = mogulH(W, r.path, r.s, r.d), ball = r.h + (r.vg || 0) * dt - 0.5 * T.grav * (W.grav || 1) * dt * dt;
        if (!wall && (r.vg || 0) > 0.8 && mg < ball - 0.004 && r.h > 0.05) {
          // free ride: een sneeuwlip is een echte schans (hoger, en je mag er een trick op doen); de deining en de bobbels blijven kleine hopjes
          const lip = W.free && r.vg > 3.2;
          r.air = true; r.vh = lip ? Math.min(r.vg * 0.9, 3.5 + r.v * 0.17) : Math.min(r.vg, 2.2 + r.v * 0.05); P.at(r.s, FJ); r.wy = FJ.y + r.h; r.wvy = r.vh - FJ.sl * r.v; r.airT = lip ? 0 : 9; r.ev.push(lip ? 'jump' : 'hop'); r.jumpS = lip ? r.s : null;
          r.tk = null; if (lip) { r.trick = false; r.spin = 0; r.trickArm = false; trickTakeoff(r, L, R); }
        } else if (mg - r.h > 0.25) { r.h = mg; r.vg = 0; ramp = mg; }   // onder de sneeuw (net na een crash: h = 0): meteen erop, anders lanceert die inhaalbeweging je als van een schans
        else { r.vg = (mg - r.h) / dt; ramp = mg; }
      } else r.vg = 0;
      if (!r.air) {
        if (ramp >= r.h) r.h = Math.min(ramp, r.h + 12 * dt);   // gewoon oprijden is hooguit ±5 m/s omhoog; van opzij de schans op gaat in een fractie van een seconde
        else if (r.h - ramp > 0.3) { r.air = true; r.vh = 0; P.at(r.s, FJ); r.wy = FJ.y + r.h; r.wvy = -FJ.sl * r.v; r.airT = 9; }  // van de zijkant van de schans gereden: je valt eraf
        else r.h = ramp;
        if (W.free) { /* trickArm: zie de sneeuwlip hierboven */ } else if (ramp > 0.05) { if (tap) r.trickArm = true; } else r.trickArm = false;
      }
    }

    // wand
    const lo = F.wl + 0.6, hi = F.wr - 0.6;
    let tun = false, cave = false, goot = false; for (const z of W.tunnels || []) if (z.path === r.path && r.s > z.s0 && r.s < z.s1) { tun = true; if (z.cave) cave = true; if (z.chute) goot = true; }
    if (cave !== !!r.inCave) { r.inCave = cave; r.ev.push(cave ? 'cave' : 'caveOut'); }
    if (r.d < lo || r.d > hi) {
      const dir = r.d < lo ? -1 : 1;
      const open = (dir < 0 ? F.eL : F.eR) === 1, over = dir < 0 ? r.d < F.wl : r.d > F.wr;
      if (open && !over) { /* half over de rand: nog net niet */ }
      else if (open && !r.air && r.inv <= 0) startCrash(r, 'afgrond', dir);
      else if (open) { r.d = clamp(r.d, F.wl, F.wr); if (!r.air) r.vd = 0; }
      else if ((r.d = clamp(r.d, lo, hi)), r.air || r.inv > 0) { r.vd = 0; }
      else if (opStuk(W.hal, r.path === 0 ? r.s : -1)) { r.vd = -dir * 9; if (!(r.stuitT > r.time)) { r.stuitT = r.time + 0.5; r.dierS = 'botsauto'; r.boost = Math.min(1, r.boost + 0.12); if (!r.ai) r.ev.push('stuiter'); } }   // de botsautohal: rubberen wanden, je veert terug met een beetje boost
      else if (W.free) { r.v -= Math.min(r.v * 0.6, 14) * dt; r.vd = -dir * 2.5; if (!r.edgeT || r.time - r.edgeT > 1.5) { r.edgeT = r.time; r.ev.push('snow'); } }   // free ride: geen wand maar diepe sneeuw langs de bosrand, die je afremt en terugduwt
      else if (tun) { if ((cave || goot) && Math.abs(r.vd) > 2 && r.v > 8) { r.v *= cave ? 0.85 : 0.9; r.ev.push('bump'); } else if (cave || goot) r.v -= 6 * dt; r.vd = -dir * 3; }   // grot: tegen de ijswand botsen kost snelheid (anders kan je de hele grot blind doorrijden)   // ijskoker: je rijdt tegen de ronde wand op en glijdt terug, zonder crash
      else if ((dir < 0 ? F.eL : F.eR) === 2) { if (Math.abs(r.vd) > 3 && r.v > 6) { r.v *= 0.8; r.ev.push('bump'); } r.vd = -dir * 1.5; }   // brugleuning: je botst terug en verliest wat snelheid, maar crasht niet (Duwgraat: drie bruggen van één slee breed)
      else if (r.v * 3.6 > T.crashSpeed && !(help > 0 && Math.abs(r.vd) < 2.5)) startCrash(r, 'wand', dir);
      else {
        // harde tik kost snelheid; langs de wand schuren kost weinig, zodat je altijd vooruit blijft gaan
        if (Math.abs(r.vd) > 3 && r.v > 6) { r.v *= 0.75; r.ev.push('bump'); }
        r.vd = -dir * 1.5;
      }
    }

    // bomen en andere vaste hindernissen
    if (r.mode === 'race' && r.kanon && r.isPlayer) for (const o of buurt(W, r.path, r.s)) { if (o.dier && (o.dier.raak === 'pluk' || o.dier.raak === 'helm') && !(o.weg > (W.t || 0)) && Math.abs(r.s - o.s) < 1.6 && Math.abs(r.d - o.d) < 1.9) { const h = r.h; r.h = 0; raakDier(r, o, s0, W); r.h = h; } }   // in de boog van het kanon pluk je ballonnen
    if (r.mode === 'race' && r.inv <= 0 && (r.h < 1 || los)) {
      for (const o of buurt(W, r.path, r.s)) {
        if (o.dier) { if (o.path === r.path && raakDier(r, o, s0, W)) break; continue; }
        if (o.path === r.path && Math.abs(r.s - o.s) < o.r + 0.9 && Math.abs(r.d - o.d) < o.r + 0.55) {
          if (o.mover && W.mood === 'spook') { if (!(r.boe > r.time)) { r.boe = r.time + 2; r.v *= 0.55; r.boost = 0; r.ev.push('boe'); } continue; }   // een spook: je rijdt erdoor, maar je schrikt en verliest je vaart
          if (r.v > 5) startCrash(r, 'boom', r.d < o.d ? -1 : 1);
          else { r.v *= 0.5; r.d += (r.d < o.d ? -1 : 1) * 0.8; r.ev.push('bump'); }
          break;
        }
        else if (r.isPlayer && o.path === r.path && s0 < o.s && r.s >= o.s) rakelings(r, Math.abs(r.d - o.d) - o.r - 0.55, o.mover ? 1 : 0.6);
      }
    }
  }

  if (r.mode === 'crash' && W.grijp && r.path === 0) for (const q of W.grijp) if (s0 < q.s0 && r.s > q.s0 - 3) { r.s = Math.max(s0, q.s0 - 3); r.v = Math.min(r.v, 3); }   // je glijdt niet op je buik de kloof in: je blijft aan de rand liggen
  if (W.arena && r.s >= W.arena.L) r.s -= W.arena.L;   // sneeuwbalfeest: de ring sluit, je glijdt gewoon verder rond
  // splitsing: links van de neus = shortcut
  if (r.path === 0 && s0 < W.sA && r.s >= W.sA && r.d < W.dSplit) {
    r.path = 1; r.s -= W.sA; r.d -= W.dB0; r.ev.push('shortcut');
  } else if (r.path === 1 && r.s >= W.short.len) {
    r.path = 0; r.s = W.sB + (r.s - W.short.len); r.d += W.dB0;
    if (!W.free && !W.arena) { r.boost = 1; r.boostK = Math.max(r.boostK, T.kortK); r.bk = 4; r.ev.push('kortOk'); }   // 22 dec: wie de binnenweg haalt, schiet eruit met een volle boost: durven loont altijd
  }

  r.prog = progress(W, r.path, r.s);
  if (!r.finished && r.path === 0 && r.s >= W.sFinish) { r.finished = true; r.mode = 'done'; r.ev.push('finish'); }
}

// Rakelings (22 dec): scheer vlak langs een gevaar en je boost laadt op, hoe dichter hoe voller. Zo is een koe op de baan iets waar je naartoe stuurt.
// gap = hoeveel meter er tussen jou en het gevaar zat; k = hoe zwaar het telt (een boom minder dan iets wat beweegt)
function rakelings(r, gap, k = 1) {
  if (gap <= 0 || gap > RAKEL || r.v < 14 || (r.air && !r.zwz) || r.rakT > r.time) return;
  const q = 1 - gap / RAKEL; r.rakT = r.time + 0.35; r.rakN = (r.rakN || 0) + 1; r.boost = Math.min(1, Math.max(r.boost, 0.12) + (0.18 + 0.32 * q) * k); r.boostK = Math.max(r.boostK, 1); r.ev.push(q > 0.6 ? 'rakel2' : 'rakel');
}
const RAKEL = 1.25;
const HOOPEV = { honing: 'honing', slijm: 'slijm', band: 'tegenband', doek: 'doek', lava: 'heet', plak: 'plak' };   // een poel met een eigen geluid en tekst
// Welke hindernissen liggen in de buurt? Wat stilstaat zit in vakken van 32 m langs de baan (een maïsveld telt er al gauw tweehonderd); wat beweegt, altijd.
function vakken(W) {
  if (W.vak && W.vak.van === W.obstacles) return W.vak;
  const los = [], cel = [[], []];
  for (const o of W.obstacles) { if (o.mover || (o.dier && o.dier.gedrag !== 'staat')) { los.push(o); continue; } const c = cel[o.path]; for (let i = Math.max(0, Math.floor((o.s - 100) / 32)); i <= Math.floor((o.s + 8) / 32); i++) (c[i] = c[i] || []).push(o); }
  return (W.vak = { van: W.obstacles, los, vol: cel.map((c) => c.map((l) => l.concat(los))) });
}
function buurt(W, path, s) { const v = vakken(W); return v.vol[path][Math.max(0, Math.floor(s / 32))] || v.los; }
const sterkNu = (r) => r.boosting || r.vuur > 0 || r.star > 0;   // met een boost knal je door alles wat niet zwaar is
// Een dier of ding raken, erover vliegen of er rakelings langs. Geeft true als de slee crasht.
function raakDier(r, o, s0, W) {
  const q = o.dier; if (q.open && q.gedrag === 'bres' && r.isPlayer && s0 < o.s && r.s >= o.s && Math.abs(r.d - o.d) < 1.5 && !(r.bresT > r.time)) { r.bresT = r.time + 1; r.boost = Math.min(1, r.boost + 0.35); r.ev.push('bres'); }   // door de muur die net openspringt
  if ((o.weg > (W.t || 0) && o.wegT <= (W.t || 0)) || q.uit > 1) return false;
  const ds = r.s - o.s, dd = r.d - o.d, dwars = Math.abs(dd) - q.r - 0.5;
  const voorbij = s0 < (o.sWas ?? o.s) && ds >= 0;   // net gepasseerd (allebei kunnen ze bewegen)
  if (q.gedrag === 'luik' && !q.open) return false;
  if (q.gedrag === 'inslag' && q.u2 < 1) return false;   // hij is nog onderweg
  if (q.gedrag === 'omval') { if (q.u2 < 0.45) return false; if (q.u2 < 0.93) { if (voorbij && r.isPlayer && dwars < 0) { r.rakS = q.soort; rakelings(r, 0.1); } return false; } }   // hij valt nog: net eronderdoor
  if (q.gedrag === 'hef') { if (r.ai) return false; if (q.op > 1.9 + r.h) { if (voorbij && r.isPlayer && dwars < 0 && q.op < 3.6) { r.rakS = q.soort; rakelings(r, 0.1); } return false; } }
  if ((q.gedrag === 'val' || q.gedrag === 'slinger' || q.gedrag === 'stuit' || q.gedrag === 'boog' || q.gedrag === 'hap' || q.gedrag === 'zweef') && q.op > 1.7 + r.h) { if (voorbij && r.isPlayer && dwars < 0 && q.op < 5 && !(q.uit > 1)) { r.rakS = q.soort; rakelings(r, 0.1); } return false; }
  if (q.raak === 'geen') { if (voorbij && r.isPlayer && Math.abs(dd) < (q.poten || q.door) && Math.abs(ds) < 9 && r.h < 3) { r.boost = Math.min(1, r.boost + 0.35); r.boostK = Math.max(r.boostK, 1); r.dierS = q.soort; if (q.plus) { r.boost = 1; r.bk = 4; r.v += q.plus; } r.ev.push('onder'); } return false; }   // onder de buik van een mammoet door
  if (q.gedrag === 'straal' && !q.aan) return false;
  if (q.raak === 'sluis') {   // het luik: haal je het nog, of was je te laat?
    if (!voorbij || r.ai) return false; r.dierS = q.soort;
    if (q.mis) { r.v *= sterkNu(r) ? 0.85 : 0.6; r.wob = 0.4; r.ev.push('dicht'); } else { r.boost = Math.min(1, r.boost + 0.35); r.boostK = Math.max(r.boostK, 1); r.sluisN = (r.sluisN || 0) + 1; r.ev.push('sluis'); }
    return false;
  }
  if (r.h > q.h) return false;
  if (Math.abs(ds) >= q.l + 0.85 || dwars >= 0) { if (voorbij && r.isPlayer) { r.rakS = q.soort; rakelings(r, dwars); } return false; }
  if (r.ai && q.raak !== 'zwaar') return false;   // een computer-slee rijdt niet door de kippen: dat zou je alleen maar wegkapen wat jij wilde raken
  const sterk = sterkNu(r); if (raakRuimte(r, o, W, sterk) || raakAcht(r, o, W) || raakTien(r, o, W) || raakElf(r, o, W) || raakTwaalf(r, o, W) || raakDertien(r, o, W)) return false;
  if (q.gedrag === 'gooi' && (q.op > 2.6 + r.h || q.u2 > 1.12)) return false;
  if (q.raak === 'vang') { q.klap = W.t || 0; r.dierS = q.soort; r.boost = Math.min(1, r.boost + 0.45); r.boostK = Math.max(r.boostK, 1); r.vangN = (r.vangN || 0) + 1; r.ev.push('vang'); return false; }   // gevangen, en meteen teruggegooid
  if (q.raak === 'kolk') { if (sterk || r.stuitT > r.time) return false; r.stuitT = r.time + 1.4; r.dierS = q.soort; r.ice = 0.85; r.v *= 0.84; r.ev.push('kolk'); return false; }
  if (q.raak === 'pluk' && q.op > 2.5 && !r.kanon) return false;   // die hangt hoog in de lucht
  if (q.raak === 'pluk') { o.weg = (W.t || 0) + 6; o.wegT = W.t || 0; o.wegV = r.v * 0.2; o.wegD = 0.2; r.dierS = q.soort; r.boost = Math.min(1, r.boost + 0.4); r.boostK = Math.max(r.boostK, 1); r.plukN = (r.plukN || 0) + 1; r.ev.push('pluk'); return false; }
  if (q.raak === 'stuiter' || q.raak === 'nat') { if (r.stuitT > r.time) return false; r.stuitT = r.time + 0.6; r.dierS = q.soort; r.vd = (q.raak === 'nat' ? (q.kant || 1) * (q.duw || 1) : Math.sign(dd || 1)) * 8; if (!sterk) r.v *= 0.9; if (q.raak === 'stuiter') { r.boost = Math.min(1, r.boost + 0.15); q.klap = W.t || 0; } r.ev.push(q.raak); return false; }
  if (q.raak === 'val' && !(r.vuur > 0)) { if (r.inv > 0) return false; r.dierS = r.valS = q.soort; startCrash(r, 'ravijn', 0); return true; }
  if (q.raak === 'licht' || q.raak === 'zacht' || (q.raak === 'breek' && sterk)) {
    o.weg = (W.t || 0) + 4; o.wegT = W.t || 0; o.wegV = r.v; o.wegD = Math.sign(-dd || 1); r.dierN = (r.dierN || 0) + 1; r.dierS = q.soort;
    if (sterk) { r.boost = Math.min(1, r.boost + 0.2); r.ev.push('beuk'); } else { r.v *= q.rem ?? (q.raak === 'zacht' ? 0.6 : 0.82); r.wob = Math.max(r.wob, 0.35); r.ev.push('dier'); }
    return false;
  }
  r.dierS = q.soort;
  if (r.shield) { r.shield = false; r.inv = Math.max(r.inv, 1); r.v *= 0.7; r.ev.push('block'); return false; }
  if (r.star > 0 || r.vuur > 0) { r.vd = Math.sign(dd || 1) * 6; return false; }
  if (r.v > 5) { startCrash(r, 'boom', dd < 0 ? -1 : 1); return true; }
  r.v *= 0.5; r.d += Math.sign(dd || 1) * 0.8; r.ev.push('bump'); return false;
}

// Op de rail: de slee hangt vast en suist mee over bochten, heuvels en kurkentrekkers. Sinds 22 dec doe je er iets: links en rechts van de rail hangen
// sterren, en wie ernaar leunt (de voet aan die kant), pakt ze en gaat sneller. Alle sterren = een perfecte rail, met een dubbele boost aan het eind.
function railRit(r, inp, dt, W, T, P, adv) {
  const q = r.rail; r.time += dt; if (r.inv > 0) r.inv -= dt; if (r.vuur > 0) r.vuur = Math.max(0, r.vuur - dt); if (r.pushCd > 0) r.pushCd -= dt;
  if (q.soort === 'liaan') {   // van liaan naar liaan (stunts.js); na de laatste zwaai vlieg je de kloof uit, en je mag sturen in de lucht
    if (liaanRit(r, inp, dt, q, T, adv)) { P.at(r.s, FJ); r.air = true; r.zweef = true; r.wy = FJ.y + r.h; r.wvy = liaanWeg(r); r.vh = r.wvy + FJ.sl * r.v; r.airT = 0; r.trick = false; r.spin = 0; r.jumpS = r.s; r.railN = null; }
    return;
  }
  if (q.soort === 'wiek') { if (wiekRit(r, inp, dt, q, T, adv)) { P.at(r.s, FJ); r.air = true; r.zweef = true; r.wy = FJ.y + r.h; r.wvy = wiekWeg(r); r.vh = r.wvy + FJ.sl * r.v; r.airT = 0; r.trick = false; r.spin = 0; r.jumpS = r.s; r.railN = null; } return; }   // van wiek naar wiek (kick12.js)
  if (q.soort === 'web') { if (webRit(r, inp, dt, q, adv)) { P.at(r.s, FJ); r.air = true; r.zweef = true; r.wy = FJ.y + r.h; r.wvy = webWeg(r); r.vh = r.wvy + FJ.sl * r.v; r.airT = 0; r.trick = false; r.spin = 0; r.jumpS = r.s; r.railN = null; } return; }   // van web naar web (kick13.js)
  if (q.soort === 'arend') { if (arendRit(r, inp, dt, q, adv, railAt, RA)) { P.at(r.s, FJ); arendLos(r, FJ.y); r.wvy = r.vh - FJ.sl * r.v; } return; }   // aan de klauwen van een arend
  if (q.soort === 'ufo') { if (ufoRit(r, inp, dt, q, adv, railAt, RA)) { P.at(r.s, FJ); ufoLos(r, FJ.y); r.wvy = r.vh - FJ.sl * r.v; } return; }   // in de lichtstraal van een ufo
  if (r.railN == null) { r.railN = 0; r.railI = 0; r.leun = 0; r.railArm = -1; }
  let kant = (inp.r ? 1 : 0) - (inp.l ? 1 : 0); const st = q.sterren || [];
  if (inp.auto) { const n = st[r.railI]; kant = r.ai || !n || n.s - r.s > 16 ? 0 : (r.railI * 7 + Math.round(q.s0)) % 5 ? n.kant : 0; }   // de stuurautomaat pakt er vier op de vijf; computer-sleeën leunen niet
  r.leun += clamp(kant - r.leun, -dt * 7, dt * 7);
  const vT = (q.v || (q.top ? clamp(66 + (q.top - r.h) * 3.4, 66, 205) : T.railV) + Math.min(8, r.railN) * T.railSter) / 3.6 * Math.min(1.05, r.spdMul); r.v += clamp((vT - r.v) * (q.v ? 6 : 2), q.v ? -60 : q.top ? -14 : -6, q.top ? 34 : 16) * dt;   // q.top: een echte achtbaan, traag omhoog en dan loodrecht naar beneden if (r.v > r.topV) r.topV = r.v;
  const h0 = r.h; adv(); railAt(q, r.s, RA); r.d += (RA.d - r.d) * (1 - Math.exp(-14 * dt)); r.h = RA.h; r.rol = RA.rol - r.leun * 0.075; r.vd = 0; r.vh = (r.h - h0) / dt;
  // (23 dec, Andy: "Als je op een rail glijdt kan je de sterren niet pakken") vroeger moest je precies op het moment dat je de ster voorbijschoot
  // al genoeg overhellen. Nu telt elke tik of duw aan de goede kant zodra de ster binnen 24 m is: hem zien komen en tikken is genoeg.
  { const nx = st[r.railI]; if (nx && kant === nx.kant && nx.s - r.s < 24) r.railArm = r.railI; }
  while (r.railI < st.length && r.s >= st[r.railI].s) { const i = r.railI++, n = st[i]; if (r.leun * n.kant > 0.35 || r.railArm === i) { r.railN++; r.v += 1.2; r.railPak = n; r.ev.push('railster'); } }
  r.footL = !!inp.l; r.footR = !!inp.r; r.braking = false; r.boosting = true; r.wob = 0; r.shove = 0; r.ice = 0;
  if (r.karRaak && r.s > q.s0 + (q.s1 - q.s0) * KAR - 2) { r.karRaak = false; r.v *= 0.5; r.railMis = true; r.ev.push('kar'); }   // op het verkeerde spoor: tegen het karretje
  if (r.s < q.s1) return;
  if (q.naar) { wissel(W, r, inp); return; }
  const top = st.length > 0 && r.railN >= st.length && !r.railMis; r.railMis = false; if (q.uitV) { r.v = Math.max(r.v, q.uitV / 3.6); r.kanon = true; }
  r.vd = r.leun * 7; if (!r.noShort && inp.auto && inp.kort && W.sA - r.s < 70 && W.sA > r.s) r.vd = -3.5;   // wie op het einde leunt, landt aan die kant (zo kies je na een rail ook nog je weg)
  r.railN = null; r.leun = 0; r.rail = null; r.rol = 0; r.boost = 1; r.boostK = top ? 1.7 : 1.2; r.bk = 4; if (top) r.v += 4; P.at(r.s, FJ); r.air = true; r.wy = FJ.y + r.h; r.vh = 4; r.wvy = r.vh - FJ.sl * r.v; r.airT = 0; r.trick = false; r.spin = 0; r.jumpS = r.s; r.ev.push(top ? 'railtop' : 'railuit');
}

// Sneeuwbalfeest: een punt erbij (ptsT = wanneer, voor een gelijke stand)
export function scorePoint(r) { r.pts = (r.pts || 0) + 1; r.ptsT = r.time; r.ev.push('punt'); }

// ---- Koning van de heuvel en sneeuwpoppenjacht (17 dec, Andy: ok) ----
// Startplek in koning: twee rijen van drie, net achter de zone (elk toestel rekent hetzelfde uit; k = plek in de rij).
export function koningStart(W, k) { const L = W.arena.L; return { s: wrapS(L, KONING.Z0 - KONING.ZL / 2 - 3 - Math.floor(k / 3) * 5), d: [0, -4, 4][k % 3] }; }
// Een sneeuwpop pakken: een punt (goud: drie) voor wie hem nam. Online meldt main.js het aan de rest (R.out 'j').
export function takePop(R, p, r) {
  const bowl = R.W.spel === 'bowling', t = R.t || 0;
  p.up = false; p.back = t + (bowl ? (p.reus ? BOWL.REUS_BACK : BOWL.BACK) : JACHT.BACK);
  if (r) {
    let n = p.gold ? 3 : 1, ev = p.gold ? 'popGold' : 'pop';
    if (bowl && p.reus) { n = BOWL.REUS_PTS; ev = 'reus'; }
    else if (bowl) { r.reeks = t - (r.reeksT ?? -99) <= BOWL.REEKS ? (r.reeks || 0) + 1 : 1; r.reeksT = t; if (r.reeks >= 3) { n = 2; ev = r.reeks === 3 ? 'reeks' : 'pop2'; } }   // bowling: drie binnen 2 s = een reeks, dan telt elke sneeuwpop dubbel
    r.pts = (r.pts || 0) + n; r.ptsT = r.time; r.ev.push(ev); R.out.push(['j', p.k, p.gen]);
  }
}
function popUp(R, p) { const A = R.W.arena; Object.assign(p, { gen: p.gen + 1, up: true, back: 0 }, R.W.spel === 'bowling' ? {} : jachtPlek(A.L, A.hw, p.k, p.gen + 1)); }   // bowling: vaste plekken
// Sneeuwpoppen-bowling: de vaste plekken van de wand, de reuzensneeuwpop als laatste
export function bowlInit(R) { const W = R.W; R.pops = W.pins.map((q, k) => ({ k, gen: 0, up: true, back: 0, s: q.s, d: q.d, gold: false })); if (W.reus) R.pops.push({ k: R.pops.length, gen: 0, up: true, back: 0, s: W.reus.s, d: W.reus.d, gold: false, reus: true }); for (const r of R.racers) { r.reeks = 0; r.reeksT = -99; r.reusCd = 0; } }
// een ander toestel nam sneeuwpop k (generatie gen): hier ook weg, als we niet al verder zijn
export function popTaken(R, k, gen) { const p = R.pops && R.pops[k]; if (p && p.gen === gen && p.up) takePop(R, p, null); }
function ballPop(R, b) {
  const L = R.W.arena.L;
  for (const p of R.pops) {
    if (!p.up || Math.abs(ringDs(L, b.s, p.s)) > (p.reus ? 2.6 : 1.7) || Math.abs(b.d - p.d) > (p.reus ? BOWL.REUS_R : JACHT.R)) continue;
    if (p.reus) return true;   // de reuzensneeuwpop: een sneeuwbal spat erop kapot, de reus blijft staan
    const ow = R.racers.find((o) => o.id === b.owner);
    if (ow && !ow.remote) takePop(R, p, ow);   // de bal van een ander toestel: dat toestel meldt het zelf
    return true;
  }
  return false;
}
// koning: wie geduwd of geraakt wordt, schiet vooruit de zone uit (en kan even niet remmen): zo werk je iemand eruit. Alleen in de zone; 70 km/u blijft onder de crashsnelheid tegen de wand
function kickOut(r) { if (!r.inZone) return; r.kick = KONING.KICK; r.v = Math.max(r.v, KONING.KICK_V / 3.6); r.ev.push('kick'); }
// ---- Ballonnengevecht (17 dec, Andy: ok) ----
export function ballonScore(R, r) { r.pts = (r.pts || 0) + ballonX(R); r.ptsT = r.time; r.ev.push('punt'); }
export function ballonLose(r) { r.bal = Math.max(0, (r.bal ?? BALLON.N) - 1); r.stealCd = BALLON.STEAL_CD; if (r.bal === 0) { r.out = BALLON.BACK; r.item = null; r.ev.push('ballonOut'); } }
// een sneeuwbal raakt: een ballon kapot; de gooier krijgt het punt (rijdt hij op een ander toestel, dan telt dat toestel het na het bericht 'h')
export function ballonPop(R, vi, ow) { if (!(vi.bal > 0)) return; vi.ev.push('knal'); ballonLose(vi); if (ow && !ow.remote) { ballonScore(R, ow); if (ow === R.player) ow.ev.push('knalRaak'); } }
// van achteren geramd: de ballon gaat naar wie ramde, met een punt (op een ander toestel: bericht 'g' via R.out)
function ballonSteal(R, rear, front) { front.ev.push('gestolen'); ballonLose(front); ballonGot(R, rear); }
export function ballonGot(R, r) { r.bal = Math.min(BALLON.MAX, (r.bal ?? BALLON.N) + 1); ballonScore(R, r); r.ev.push('steel'); }
// Wie heeft de kroon? R.kroon = { gen, r (de drager of null), s, d, v (rolsnelheid langs de baan) }. gen telt elke wissel, zodat
// een oud bericht van het net een nieuwere toestand nooit overschrijft (zie main.js, bericht 'k').
export function kroonInit(R) { const K = R.kroon = { gen: 0, r: null, s: KROON.START, d: 0, v: 0, path: 0 }; for (const r of R.racers) { r.kroonCd = 0; r.kroonSafe = 0; r.kroonT = 0; r.heeftKroon = false; } return K; }
export function kroonPak(R, r, net = true) {
  const K = R.kroon; K.r = r; K.gen++; K.v = 0; r.kroonSafe = KROON.SAFE; r.kroonT = 0; for (const o of R.racers) o.heeftKroon = o === r;
  for (const o of R.racers) if (!o.remote) o.ev.push(o === r ? 'kroonPak' : 'kroonAnder');
  if (net) R.out.push(['k']);
}
export function kroonDrop(R, c, v = 0, net = true) {
  const K = R.kroon; if (K.r !== c) return;
  K.r = null; K.gen++; K.s = c.s; K.d = c.d; K.path = 0; K.v = Math.max(-4, Math.min(8, v));
  if (c.path === 1) { K.s = R.W.sA; K.d = 0; }   // (er is geen shortcut in de kom, maar voor de zekerheid)
  c.kroonCd = KROON.CD; c.kroonT = 0; c.heeftKroon = false;
  for (const o of R.racers) if (!o.remote) o.ev.push(o === c ? 'kroonKwijt' : 'kroonLos');
  if (net) R.out.push(['k']);
}
const KF = {};
function kroonStep(R, dt) {
  const W = R.W, L = W.arena.L, K = R.kroon; if (!K) return;
  for (const r of R.racers) { if (r.kroonCd > 0) r.kroonCd -= dt; if (r.kroonSafe > 0) r.kroonSafe -= dt; }
  const c = K.r;
  if (c) {
    K.s = c.s; K.d = c.d; K.path = c.path;
    if (c.remote) return;   // zijn eigen toestel telt en beslist
    if (c.mode === 'crash') { kroonDrop(R, c, c.v * 0.3); return; }   // gevallen: de kroon rolt weg
    if (c.mode === 'race') { c.kroonT += dt; while (c.kroonT >= 1) { c.kroonT -= 1; c.pts = (c.pts || 0) + kroonX(R); c.ptsT = c.time; c.ev.push('kroonPunt'); } }
    if (c.kroonSafe > 0) return;
    for (const o of R.racers) {   // van achteren geramd: wie sneller tegen je aan rijdt, gooit de kroon eraf (ook een slee van een ander toestel)
      if (o === c || o.mode !== 'race' || o.path !== c.path) continue;
      const ds = ringDs(L, c.s, o.s);
      if (ds < -2.6 || ds > -0.2 || Math.abs(o.d - c.d) > 1.4 || o.v - c.v < KROON.RAM_DV) continue;
      c.ev.push('kroonGeramd'); kroonDrop(R, c, c.v * 0.5); return;
    }
    return;
  }
  W.main.at(K.s, KF); kroonRol(K, KF, L, dt);
  if (R.kroonAuth === false) return;   // online: alleen het toestel dat startte, beslist wie een losse kroon pakt
  let best = null, bd = 1e9;
  for (const r of R.racers) {
    if (r.mode !== 'race' || r.path !== 0 || r.kroonCd > 0 || r.h > 1.6 || r.out > 0) continue;
    const ds = Math.abs(ringDs(L, K.s, r.s)), dd = Math.abs(r.d - K.d);
    if (ds < KROON.GRAB && dd < KROON.GRAB_D && ds + dd < bd) { bd = ds + dd; best = r; }
  }
  if (best) kroonPak(R, best);
}
function spelStep(R, dt) {
  const W = R.W, L = W.arena.L, t = R.t || 0;
  if (W.spel === 'kroon') kroonStep(R, dt);
  if (W.spel === 'ballon') {
    for (const r of R.racers) {
      if (r.remote) continue;
      if (r.stealCd > 0) r.stealCd -= dt; if (r.ramCd > 0) r.ramCd -= dt;
      if (r.out > 0) { r.out -= dt; if (r.out <= 0 && r.mode !== 'race') r.out = 0.1; else if (r.out <= 0) {   // alles kwijt (wie net valt, eerst rechtop): bovenaan terug met drie nieuwe ballonnen
        const q = ballonStart(Math.floor(Math.random() * 6), W.arena); r.out = 0; r.s = r.prog = wrapS(L, q.s + Math.random() * 20); r.d = q.d; r.vd = 0; r.v = 6; r.boost = 0; r.wob = 0; r.ice = 0; r.bal = BALLON.N; r.inv = 2; r.stealCd = 2; r.ev.push('ballonTerug'); } }
    }
  }
  if (W.spel === 'koning') {
    const tz = koningT(R);   // elke volle seconde in de zone is een punt; elk toestel telt zijn eigen sleeën
    for (const r of R.racers) {
      if (r.remote) continue;
      r.inZone = r.mode === 'race' && inZone(L, tz, r);
      if (!r.inZone) continue;
      r.zAcc = (r.zAcc || 0) + dt;
      if (r.zAcc >= 1) { r.zAcc -= 1; scorePoint(r); }
    }
  } else if (W.spel === 'bowling' && R.pops) {
    for (const r of R.racers) if (r.reusCd > 0) r.reusCd -= dt;
    for (const p of R.pops) {
      if (!p.up) { if (t >= p.back) popUp(R, p); continue; }
      const rad = p.reus ? BOWL.REUS_R : BOWL.R;
      for (const r of R.racers) {
        if (r.remote || r.mode !== 'race' || r.path !== 0 || r.h > (p.reus ? 3 : 1.2) || Math.abs(ringDs(L, r.s, p.s)) > rad || Math.abs(r.d - p.d) > rad) continue;
        if (p.reus && !(r.boosting || r.star > 0)) {   // de reus zonder boost: je botst ertegen en schuift opzij
          if (!(r.reusCd > 0)) { r.reusCd = 1; r.v = Math.min(r.v, 6); r.boost = 0; r.wob = 0.8; r.ev.push('reusBots'); }
          r.d = p.d + (r.d < p.d ? -1 : 1) * (rad + 0.1); continue;
        }
        takePop(R, p, r); break;
      }
    }
  } else if (W.spel === 'jacht' && R.pops) {
    for (const p of R.pops) {
      if (!p.up) { if (t >= p.back) popUp(R, p); continue; }
      for (const r of R.racers) if (!r.remote && r.mode === 'race' && r.h < 1.2 && Math.abs(ringDs(L, r.s, p.s)) < JACHT.R && Math.abs(r.d - p.d) < JACHT.R) { takePop(R, p, r); break; }
    }
  }
}
const FA = {};
function arenaPilot(R, r, T, dt) { R.W.paths[r.path].at(r.s, FA); return feestPilot(r, R, T, FA, FA.k, dt); }

// Stuurautomaat: test het parcours in Node en bestuurt de tegenstanders.
export const MASSA_WEIDE = 260;   // massastart: tot hier loopt de startweide met de trechter
const ZACHT = new Set(['pluk', 'stuiter', 'nat', 'vang', ...RAAK8, ...RAAK10, ...RAAK11, ...RAAK12, ...RAAK13]);   // hier wijkt de automaat niet voor uit
export function autopilot(r, W, T, o = {}) {
  const out = { l: false, r: false, auto: true, kort: !!o.shortcut };   // auto: de automaat drukt altijd precies gelijk, dus geen speling nodig
  if (r.mode !== 'race') return out;
  const P = W.paths[r.path];
  const look = clamp(r.v * 1.4, 12, 45);
  const kA = maxK(P, r.s, look);
  const beforeFork = r.path === 0 && r.s < W.sA;
  P.at(r.s, F); P.at(beforeFork ? Math.min(r.s + look * 0.5, W.sA - 0.5) : r.s + look * 0.5, G);
  const c = (G.wl + G.wr) / 2, half = (G.wr - G.wl) / 2;
  let target = c + clamp(kA / 0.012, -1, 1) * (o.line ?? 0.55) * Math.max(0, half - 2.2) + (o.bias || 0);
  if (W.massa && r.path === 0 && r.lane != null && r.s < MASSA_WEIDE) target = c + r.lane * Math.max(0, half - 2.2);   // massastart: op de weide houdt elk zijn baan, de trechter duwt ze samen
  if (beforeFork && r.s > W.sA - 125) target = o.shortcut && !r.noShort ? W.dB0 : Math.max(target, 0);   // na een mislukte shortcut kiest de automaat veilig
  // Alleen de dichtste boom telt. Vroeger won de laatste in de lijst: met twee bomen in zicht (shortcut: om de 34 m)
  // stuurde de automaat om de verste heen en recht in de dichtste.
  let near = null;
  for (const ob of buurt(W, r.path, r.s)) if (ob.path === r.path && ob.s > r.s - 1 && ob.s < r.s + 12 + r.v * 1.2 && (!near || ob.s < near.s) && !(ob.dier && (ZACHT.has(ob.dier.raak) || ob.dier.raak === 'geen' || ob.dier.uit > 1 || ob.dier.soort === o.raak))) near = ob;
  if (near) { const w = Math.max(2.4, (near.r || 0) + 1.3); if (Math.abs(target - near.d) < w) target = near.d + (near.d > c ? -w - 0.2 : w + 0.2); }
  // om de sneeuwhoop heen, langs de kant waar je al rijdt; van de losse sneeuw in een kuip blijf je gewoon weg
  for (const z of W.hopen || []) if (z.path === r.path && z.s1 > r.s && z.s0 < r.s + 8 + r.v * 1.1 && Math.abs(target - z.d) < z.hw + 1) {
    let sg = z.wal ? -Math.sign(z.d) : Math.sign(r.d - z.d || o.bias || 1); if (z.d + sg * (z.hw + 1.2) > G.wr - 0.8 || z.d + sg * (z.hw + 1.2) < G.wl + 0.8) sg = -sg; target = z.d + sg * (z.hw + 1.2); break; }
  for (const q of W.gates || []) if (q.path === r.path && q.s > r.s && q.s < r.s + 22 && Math.abs(target - q.d) < q.hw + 1) { target = q.d; break; }   // poortje vlakbij: er middenin, niet tegen een stok
  if (!r.ai && !near && W.lichtbanen && r.path === 0) { const z = opStuk(W.lichtbanen, r.s + 6); if (z) { const l = lichtNu(z, W.t || 0); target = z.banen[l.over < 0.5 ? l.straks : l.nu]; } }   // Neonstad: naar de groene strook
  if (W.slalom && r.path === 0 && !near) { const d = slalomDoel(W, r); if (d != null) target = d; }   // Nachtslalom: van poort naar poort
  if (!r.ai && !near && r.path === 0 && (W.korrels || W.dansen || W.rotjes || W.tnt)) { const d = doel13(W, r); if (d != null) target = d; }   // ronde 4b: korrels, het spoor van de draak, rotjes en dynamiet
  let op = false; if (!r.ai && W.slierten) { const d = sliertDoel(W, r, near); if (d != null) { target = d; op = true; } }   // een sliert vlokken: erachteraan. Ze liggen altijd vrij van bomen
  if (!op && G.eR === 1) target -= 1.8; if (!op && G.eL === 1) target += 1.8;       // weg van de afgrond
  const mg = Math.min(1.6, half * 0.4);
  target = clamp(target, Math.max(G.wl, F.wl) + mg, Math.min(G.wr, F.wr) - mg);   // ook binnen de rand waar de slee nu rijdt: de trechter naar de shortcut gaat pas verderop open
  const fv = clamp(r.v / 8, 0.35, 1);
  const greep = (r.air ? 0 : 1) * (1 - Math.min(1, Math.abs(F.bk || 0) / 0.3) * T.bankGrip) * (r.boosting || r.vuur > 0 ? T.boostGrip : 1);   // 22 dec: in een kombocht, met een boost of in de lucht duwt de bocht veel minder; vroeger stuurde de automaat zich daar in de binnenwand
  const gat = r.air ? null : zuigOp(W, r), need = (T.drift * r.v * r.v * F.k * greep * (gat ? ZUIG_DRUK : 1) - (gat ? gat.v * Math.sign(F.k) : 0)) / (T.steerSpeed * fv);
  // smal stuk (brug): fijn sturen in plaats van grote uithalen
  const cmd = half < 3.2 ? clamp((target - r.d) / 0.5 - r.vd * 0.45, -1, 1) : need + clamp((target - r.d) / 2.5 - r.vd * 0.15, -1, 1);
  out.l = cmd < -0.3; out.r = cmd > 0.3;
  if (Math.abs(kA) > 1e-4 && !gat) {
    const vSafe = Math.sqrt(T.steerSpeed * (o.nerve ?? 0.8) / (W.vBlauw ? Math.max(0.3, 1 - Math.min(1, Math.abs(F.bk || G.bk || 0) / 0.3) * T.bankGrip) : 1) * (F.eL === 1 || F.eR === 1 || G.eL === 1 || G.eR === 1 ? 0.8 : 1) / (T.drift * Math.abs(kA)));
    // In de smalle shortcut gaat sturen voor remmen: wie daar remt, kan niet sturen en glijdt zo de boom in.
    const urgent = r.path === 1 && Math.abs(cmd) > (o.shortSteer ?? 0.5);
    if (r.v > vSafe * 1.05 && !r.air && !urgent) out.l = out.r = true;
  }
  return out;
}

// ---------------------------------------------------------------------------
// De race: speler + tegenstanders, klassement, items en sneeuwballen.
// Verre sleeën kunnen hier later abstract gesimuleerd worden (100 sleeën): alles loopt via G.racers.
// ---------------------------------------------------------------------------
// Acht items. Kansen per itemblok, eerst voor de achterste helft van het veld, dan voor de voorste helft. Achteraan krijg je wat je vooruit helpt
// (thermos, ster, sneeuwstorm, lawine), vooraan wat je beschermt of wat een achtervolger hindert (schild, ijsplek, sneeuwbal).
// het veld in een gewone solorace: tempo van de traagste slee en hoeveel de snelste daarboven zit
export const VELD = { van: 0.95, over: 0.12, achter: 0.94, voor: 1.025 };
const inVal = (W, r) => { if (r.path === 0) for (const z of W.vallen) if (r.s > z.s0 && r.s < z.s1 + 30) return true; return false; };   // achtbaan: in de vlucht over een val stuur je naar je landing
export const RIVAAL = { voor: 14, los: 24, eind: 0.82, slot: 1.06, durf: 1 };   // zo ver (m) voor of achter je hangt hij, vanaf hoe ver erachter hij terug boost, vanaf welk deel van de race hij voluit gaat, en hoe snel dan
// Raakt de rivaal achterop, dan boost hij terug tot op je hielen; is hij te ver voor, dan wacht hij. De binnenweg neemt hij enkel achter jou aan: zo levert die jou altijd iets op.
function rivaalStap(R, r, x, spd) {
  const W = R.W, p = R.player, g = r.prog - x, eind = x > W.sFinish * RIVAAL.eind; r.spdMul = spd * (eind ? RIVAAL.slot : 1 - 0.35 * clamp((g - (g > 0 ? RIVAAL.voor : -RIVAAL.voor)) / 60, -0.6, 1));
  r.ai.shortcut = g < 0 && (p.path === 1 || (p.s > W.sA - 110 && p.s < W.sA && p.d < W.dB0 + 5));
  if (!eind && g < -RIVAAL.los && r.mode === 'race' && !r.air && !r.rail && !r.sliding && r.boost < 0.15) { const k = clamp((-g - RIVAAL.los) / 90, 0, 1); r.boost = 0.4 + 0.3 * k; r.boostK = 1 + 0.5 * k; r.boostN = r.bk = k > 0.5 ? 2 : 1; }
}
export const ITEMS = ['thermos', 'bal', 'bal3', 'schild', 'ijs', 'ster', 'storm', 'lawine'];
export const ITEM_ODDS = [[0.26, 0.12, 0.12, 0.08, 0.06, 0.12, 0.12, 0.12], [0.16, 0.22, 0.10, 0.22, 0.22, 0.03, 0.05, 0]];
export function pickItem(rank, n, x = Math.random()) {
  const odds = ITEM_ODDS[rank > n / 2 ? 0 : 1]; let it = ITEMS[0];
  for (let i = 0, acc = 0; i < ITEMS.length; i++) { acc += odds[i]; if (x < acc) { it = ITEMS[i]; break; } }
  if (it === 'lawine' && rank <= n * 2 / 3) it = 'thermos';   // de lawine is er alleen voor het achterste derde
  if (it === 'storm' && rank === 1) it = 'schild';             // wie voorop rijdt, heeft niemand voor zich
  return it;
}
// Samen spelen: de plaats onder de kinderen telt mee voor het item. Wie van de kinderen achteraan rijdt, krijgt de kansen van achteraan in het veld
// (thermos, ster), ook als hij tussen de computer-sleeën vooraan zit: zo blijft het jongste kind in de buurt van de oudste. Wie voorop rijdt bij de
// kinderen, houdt gewoon zijn plaats in het veld.
export function kidRank(R, r) {
  let n = 0, ahead = 0; for (const h of R.racers) if (!h.ai && !h.bot) { n++; if (h !== r && (h.finished || h.prog > r.prog)) ahead++; }
  return n > 1 ? Math.max(r.rank, Math.round(1 + ahead / (n - 1) * (R.racers.length - 1))) : r.rank;
}
// sneeuwstorm: iedereen die voor de gooier rijdt en op dit toestel gesimuleerd wordt, krijgt hem (een ster beschermt)
export function stormAhead(R, prog, T, owner) {
  for (const r of R.racers) if (!r.remote && r.id !== owner && r.prog > prog && !r.finished && !r.weg && r.mode !== 'grid' && !(r.star > 0)) r.storm = T.stormTime * (r.stormMul || 1);
}
const JACKETS = [0x2f7de1, 0x23b26d, 0x8e44ad, 0xff8a1f, 0x16a3a3, 0xe91e8c, 0x7f8c8d, 0x1b2a41, 0xb5651d, 0x4caf50, 0x3f51b5, 0xc0392b];
const HATS = [0xffffff, 0xffc928, 0x16181d, 0xe5352b, 0x39c6f0, 0xff8a1f];

export function createRace(W, nAI = 11) {
  const R = { W, racers: [], balls: [], boxes: [], player: null, order: [], gain: 0, gainT: 0, lastRank: 0, out: [], ballN: 0 };   // out = wat de andere toestellen moeten weten (bal gegooid, bal raak); main.js verstuurt het
  R.player = createRacer(0, true); R.player.look = [0xd8322a, 0xffc928];
  R.racers.push(R.player);
  if (STAGE >= 3) {
    for (let i = 0; i < (W.baas ? 1 : nAI); i++) R.racers.push(makeBot(i, i + 1));
  }
  // itemrijen: vijf blokken naast elkaar waar de piste breed is (12 m of meer), anders drie
  R.stars = (W.stars || []).map((q, i) => ({ ...q, i, got: false })); R.starN = 0; R.bigN = 0; R.lineN = {};
  if (STAGE >= 4) for (const { path, s } of W.itemRows) { const f = {}; W.paths[path].at(s, f); const w = f.wr - f.wl; for (const k of w >= 12 ? [-0.76, -0.38, 0, 0.38, 0.76] : [-0.6, 0, 0.6]) R.boxes.push({ path, s, d: (f.wl + f.wr) / 2 + k * w / 2, cd: 0, bcd: 0 }); }
  return R;
}

// Eén computer-slee. Nummer i bepaalt karakter en kleuren, zodat elk toestel online dezelfde slee tekent.
export function makeBot(i, id) {
  const r = createRacer(id);
  const q = (i * 7 + 3) % 12 / 11;      // vaste spreiding: elke tegenstander een eigen karakter
  r.ai = { aggr: i % 6 === 1, slot: -60 + q * 200, base: 0.95 + q * 0.07, q, nerve: 1, nerve0: 0.7 + ((i * 5) % 12) / 11 * 0.5, line: 0.25 + ((i * 3) % 7) / 6 * 0.5, bias: ((i * 4) % 5 - 2) * 0.6, shortcut: i % 3 === 0, think: 0 };
  r.calm = !r.ai.aggr;                  // alleen de agressieve duwen bewust
  r.look = [JACKETS[i % JACKETS.length], HATS[i % HATS.length]];
  r.gear = botGear(i);                  // helm, boots en slee: alleen beeld (gear.js), op elk toestel hetzelfde
  return r;
}

// ---- online: de slee van een andere speler. Zijn toestel simuleert; wij tekenen bij en schatten kort vooruit.
export const KEYS = ['path', 's', 'd', 'v', 'vd', 'h', 'mode', 'footL', 'footR', 'braking', 'air', 'crashCause', 'crashDir', 'sliding', 'slideDir', 'boosting', 'boost', 'inv', 'wob', 'finished', 'time', 'shield', 'spin', 'star', 'vuur', 'rol', 'bk', 'vk'];   // nieuwe velden altijd achteraan: een toestel met een oudere versie leest dan gewoon minder
export function packState(r) { return KEYS.map((k) => (typeof r[k] === 'number' ? Math.round(r[k] * 100) / 100 : r[k])); }
export function applyRemote(r, arr, W) {
  const m = {}; KEYS.forEach((k, i) => { m[k] = arr[i]; });
  if (!Number.isFinite(m.s) || !Number.isFinite(m.d) || !Number.isFinite(m.v)) return;   // een ouder toestel in de kamer kan nog onzin sturen: dan liever de vorige stand
  const jump = m.path !== r.path || Math.abs(m.s - r.s) > 25 || r.mode === 'grid';
  if (m.mode === 'crash' && r.mode !== 'crash') r.crashT = 0;
  if (m.finished && !r.finished) r.finishT = m.time;
  r.ns = m.s; r.nd = m.d; r.age = 0;
  delete m.s; delete m.d; Object.assign(r, m);
  if (jump) { r.s = r.ns; r.d = r.nd; }
}
function stepRemote(r, dt, W) {
  if (r.ns == null) return;
  // Een computer-slee rijdt bij stilte tot 1,6 s gewoon door op haar snelheid: valt het toestel weg dat haar reed, dan staat ze niet stil tot een ander haar overneemt.
  r.age += dt; const k = 1 - Math.exp(-12 * dt), a = Math.min(r.age, r.bot ? 1.6 : 0.4);
  r.s += (r.ns + (r.mode === 'race' || r.mode === 'crash' || r.mode === 'greep' ? r.v * a : 0) - r.s) * k;
  r.d += (r.nd + r.vd * Math.min(a, 0.15) - r.d) * k;
  if (r.mode === 'crash') r.crashT += dt;
  if (W.arena && r.s >= W.arena.L) { r.s -= W.arena.L; if (r.ns != null) r.ns -= W.arena.L; }   // sneeuwbalfeest: rond de ring
  r.prog = progress(W, r.path, r.s);
}

// Rasterstart: rijen van drie, speler in het midden van het veld
export function gridRace(R) {
  const W = R.W, n = R.racers.length;
  const slots = []; for (let i = 0; i < n; i++) slots.push({ row: Math.floor(i / 3), d: [0, -4, 4][i % 3] });
  const mid = Math.floor(n / 2);
  { const b = R.racers.filter((r) => r.ai); R.rivaal = !R.net && !W.massa && !W.arena && !W.free && b.length ? b[[...String(W.id)].reduce((a, c) => a + c.charCodeAt(0), 0) % b.length] : null; for (const r of b) r.rivaal = r.ai.rivaal = r === R.rivaal; }   // per piste altijd dezelfde rivaal
  const ai = R.racers.filter((r) => !r.isPlayer); let k = 0;
  if (!R.net && !W.massa && !W.arena) ai.sort((a, b) => (b.ai ? b.ai.q : 0) - (a.ai ? a.ai.q : 0));   // de snelste sleeën vooraan: minder gedrang in de eerste seconden
  slots.forEach((sl, i) => {
    const r = i === mid ? R.player : ai[k++];
    const prow = slots[mid].row;
    resetRacer(r, W, sl.d, W.sStart + (prow - sl.row) * 5);
    r.delay = sl.row * 0.15;
  });
  if (W.massa) {   // massastart: rijen van 8 over de hele startweide, iedereen vertrekt tegelijk; het kind staat rond plaats 15 tot 20
    const all = R.racers.filter((r) => !r.remote), bots = all.filter((r) => r !== R.player), slot = Math.min(all.length - 1, 16 + (bots.length % 3));
    bots.forEach((b, k) => { if (b.ai) b.ai.slot = -60 + ((k * 11) % bots.length) / Math.max(1, bots.length - 1) * 170; });   // elastiek: elk een eigen plek van 60 m achter tot 110 m voor het kind, zo zitten er altijd een paar vlakbij
    R.lawT = null;
    let k = 0; all.forEach((_, i) => { const r = i === slot ? R.player : bots[k++], row = Math.floor(i / 8), col = i % 8; resetRacer(r, W, -21 + col * 6 + (row % 2 ? 3 : 0) * (col < 7 ? 1 : 0), W.sStart - row * 6); r.delay = 0; r.lane = r.d / 25; });
  }
  if (W.arena) R.racers.filter((r) => !r.remote).forEach((r, i, all) => { const k = r === R.player ? 0 : all.filter((o) => o !== R.player).indexOf(r) + 1; r.s = wrapS(W.arena.L, W.sStart + k * W.arena.L / all.length); r.d = [0, -4, 4][k % 3]; r.prog = r.s; r.delay = 0; });   // sneeuwbalfeest: verspreid rond de ring, zodat er meteen iemand voor je rijdt
  if (W.spel === 'koning') R.racers.filter((r) => !r.remote).forEach((r, i, all) => { const q = koningStart(W, r === R.player ? 0 : all.filter((o) => o !== R.player).indexOf(r) + 1); r.s = r.prog = q.s; r.d = q.d; });   // koning: iedereen samen net achter de zone
  if (W.spel === 'ballon' || W.spel === 'bowling') R.racers.filter((r) => !r.remote).forEach((r, i, all) => { const q = ballonStart(r === R.player ? 0 : all.filter((o) => o !== R.player).indexOf(r) + 1, W.arena); r.s = r.prog = q.s; r.d = q.d; });   // ballonnengevecht: iedereen bovenop
  for (const r of R.racers) { r.bal = BALLON.N; r.out = 0; r.stealCd = 0; }
  for (const r of R.racers) r.heeftKroon = false;
  if (W.spel === 'kroon') { R.racers.filter((r) => !r.remote).forEach((r, i, all) => { const q = kroonStart(r === R.player ? 0 : all.filter((o) => o !== R.player).indexOf(r) + 1, W.arena); r.s = r.prog = q.s; r.d = q.d; }); kroonInit(R); } else R.kroon = null;   // kroon: iedereen op het laatste plein, de kroon bij het paleis
  if (W.spel === 'jacht') jachtInit(R); else if (W.spel === 'bowling') bowlInit(R); else R.pops = null;
  if (R.thrown) R.thrown.clear();
  R.balls.length = 0; R.out.length = 0; for (const b of R.boxes) { b.cd = 0; b.bcd = 0; }
  versSlierten(R.W); for (const q of R.stars) q.got = false; R.starN = 0; R.bigN = 0; R.lineN = {}; R.player.stars = 0;
  if (W.baas) baasInit(R); else R.baas = null;
  if (W.laatst) laatstInit(R); else { R.laatst = null; for (const r of R.racers) r.weg = 0; }
  rank(R, true); R.lastRank = R.player.rank; R.gain = 0; R.gainT = 0;
}
// ---- online: een sneeuwbal die op een ander toestel gegooid is (door die speler of door een computer-slee van de starter).
// Hij vertrekt bij de slee zoals wij die hier zien, zodat wat je op je eigen scherm ziet klopt. cr = het toestel dat hem gooide.
export function addBall(R, cr, a) {
  const [n, key, path, s, d, v, kind = 0, tg = null] = a, owner = key === 0 ? cr : key, o = R.racers.find((r) => r.id === owner);
  if (kind === 1) { R.balls.push({ kind, path, s, d, v: 0, life: TUNE.iceLife, owner, n, cr }); return; }                       // ijsplek: ligt waar ze gelegd is
  if (kind === 2) { R.balls.push({ kind, path, s, d, prog: progress(R.W, path, s) + 3, v, life: 18, owner, n, cr, tg }); return; }   // lawine: tg = wie ze zoekt
  const near = o && o.path === path && Math.abs(R.W.arena ? ringDs(R.W.arena.L, s, o.s) : o.s - s) < 30;
  R.balls.push({ path, s: near ? (R.W.arena ? wrapS(R.W.arena.L, o.s + 2) : o.s + 2) : s, d: near ? o.d : d, v, life: 2.4, owner, n, cr, tg });   // tg: wie de mikhulp zoekt (sneeuwbalfeest)
}
// het toestel van de geraakte meldt een treffer: de bal verdwijnt overal ('' = een bal van dit toestel zelf)
export function dropBall(R, cr, n) { const i = R.balls.findIndex((b) => (b.cr || '') === cr && b.n === n); if (i >= 0) R.balls.splice(i, 1); return i >= 0; }
export function goRace(R) {
  R.t0 = R.t || 0;   // koning van de heuvel: de zone rekent vanaf GO
  for (const r of R.racers) {
    r.mode = 'wait';
    if (r.remote) continue;
    if (r.ai) { if (Math.random() < 0.25) r.boost = 0.7; continue; }   // een kwart van de computer-sleeën heeft ook een (kleinere) raketstart
    r.goT = 0; r.launch = '';
    if (r.gBoth) r.launch = 'armed';
    else if (r.gEarly) { r.delay += TUNE.falseStart; r.launchEv = 'early'; }
    r.gHeld = r.gEarly = r.gBoth = false;
  }
}

export function rank(R, vers = false) {
  if (R.W.arena) { R.order = feestOrder(R.racers, !!R.net); R.order.forEach((r, i) => { r.rank = i + 1; }); return; }   // sneeuwbalfeest: de stand is wie het vaakst raakte
  // Wie naast elkaar glijdt, wisselt niet elk beeld van plaats (22 dec): je bent iemand pas voorbij als je een halve slee voorligt.
  const voor = (a, b) => (a.weg || b.weg ? (a.weg && b.weg ? a.weg - b.weg : a.weg ? -99 : 99) : a.finished && b.finished ? b.finishT - a.finishT : a.finished ? 99 : b.finished ? -99 : a.prog - b.prog);   // > 0: a ligt voor
  const o = R.order;
  if (o && o.length === R.racers.length && !vers && R.racers.every((r) => o.includes(r))) {
    for (let i = 1; i < o.length; i++) for (let j = i; j > 0; j--) { const a = o[j - 1], b = o[j], v = voor(b, a); if (v > (a.finished || b.finished || a.weg || b.weg ? 0 : 2)) { o[j - 1] = b; o[j] = a; } else break; }
  } else R.order = R.racers.slice().sort((a, b) => voor(b, a));
  R.order.forEach((r, i) => { r.rank = i + 1; });
}

export function useItem(R, r, T) {
  if (!r.item || r.mode !== 'race') return;
  if (r.item === 'thermos') { r.boost = 1; r.ev.push('thermos'); }
  else if (r.item === 'schild') { r.shield = true; r.shieldT = T.shieldTime || 8; r.ev.push('shield'); }      // sneeuwpop-schild: houdt één sneeuwbal tegen en breekt dan
  else if (r.item === 'ster') { r.star = T.starTime; r.ev.push('star'); }      // ster: een paar seconden onkwetsbaar en sneller
  else if (r.item === 'storm') { stormAhead(R, r.prog, T, r.id); R.out.push(['x', { prog: r.prog }]); }
  else if (r.item === 'ijs') {                                                 // ijsplek: blijft achter je op de piste liggen
    const b = { kind: 1, path: r.path, s: Math.max(1, r.s - 3), d: r.d, v: 0, life: T.iceLife, owner: r.id, n: ++R.ballN };
    if (R.W.arena) { b.s = wrapS(R.W.arena.L, r.s - 3); (R.thrown || (R.thrown = new Map())).set(b.n, r.id); }
    R.balls.push(b); R.out.push(['b', b]);
  } else if (r.item === 'lawine') {                                            // lawine: rolt van bij jou naar de koploper en bedelft hem
    const t = R.racers.filter((o) => o !== r && !o.finished && !o.weg && o.mode !== 'grid').sort((a, b) => b.prog - a.prog)[0];
    if (R.W.massa && R.lawT != null && (R.t || 0) - R.lawT < 20) { r.boost = 1; r.item = null; r.itemN = 0; return; }   // massastart: hoogstens één lawine per 20 s (met 30 sleeën zou de koploper er telkens onder liggen)
    if (R.W.massa) R.lawT = R.t || 0;
    if (t && t.prog > r.prog) { const b = { kind: 2, path: r.path, s: r.s, d: r.d, prog: r.prog + 3, v: T.lawV, life: 18, owner: r.id, n: ++R.ballN, tg: t.id }; R.balls.push(b); R.out.push(['b', b]); }
    else { r.boost = 1; }                                                      // niemand voor je: dan is het een thermos
  } else {
    const b = { path: r.path, s: r.s + 2, d: r.d, v: r.v + T.ballSpeed, life: 2.4, owner: r.id, n: ++R.ballN };
    if (R.W.arena) { b.s = wrapS(R.W.arena.L, b.s); const tg = aimTarget(R.W.arena.L, R.racers, r, b); b.tg = tg ? tg.id : null;  (R.thrown || (R.thrown = new Map())).set(b.n, r.id); }   // thrown: wie gooide welke bal (online meldt een ander toestel de treffer)   // sneeuwbalfeest: de mikhulp kiest wie de bal zoekt
    R.balls.push(b); R.out.push(['b', b]); r.ev.push('throw');
    if (r.item === 'bal3' && --r.itemN > 0) { r.itemT = 0; return; }           // sneeuwbal x3: drie keer gooien met één item
  }
  r.item = null; r.itemN = 0;
}

// K.O. (22 dec, Andy: "denk aan elkaar van de berg aframmen"): je duwde iemand van de berg. Je boost is meteen vol, drie K.O.'s in één race maken je even
// onstuitbaar, en wraak op wie jou eraf duwde telt dubbel. Wie valt, onthoudt wie het was (r.wraak).
function ko(pu, r) {
  const wraak = pu.wraak === r.id; pu.pushOff = (pu.pushOff || 0) + (wraak ? 2 : 1); r.wraak = pu.id; r.ev.push('koDoor'); r.koVan = pu;
  if (wraak) pu.wraak = null; if (pu.remote) return;
  const was = pu.koN || 0; pu.koN = was + 1; pu.koWie = r; pu.boost = 1; pu.boostK = Math.max(pu.boostK, wraak ? 1.5 : 1.2); pu.ev.push('pushOff', wraak ? 'wraak' : 'ko');
  if (pu.koN % 3 === 0) { pu.star = Math.max(pu.star, 4); pu.ev.push('ko3'); }
}

// Eén simulatiestap voor de hele race. inp = voeten van de speler (of null: stuurautomaat).
export function stepRace(R, inp, dt, T, S, t) {
  if (!R.W.hangt) { R.W.hangt = true; hangBallonnen(R.W, T.grav * (R.W.grav || 1)); if (R.W.hoepels && R.W.hoepels.length) hangHoepels(R.W); }
  const W = R.W, pl = R.player; R.t = t || 0;
  // pistenbully: steekt heen en weer over, op elk toestel volgens dezelfde raceklok
  let schrok = null; W.t = t || 0; for (const o of W.obstacles) if (o.mover) { o.d = o.mover.amp * Math.sin(W.t * Math.PI * 2 / o.mover.period + (o.mover.phase || 0)); schrikt(o, pl, W.t); }
  for (const o of vakken(W).los) if (o.dier) { zetDier(o, W.t); if (o.dier.lokaal) richt(o, pl, W.t); else if (o.dier.schrik && schrikt(o, pl, W.t)) schrok = o.dier.soort; } if (W.ufos) ufoKleur(W, pl, W.t);
  // Slipstream: wie rijdt er vlak achter een ander (zelfde baan, tot T.draftDist meter erachter, bijna recht erachter)?
  for (const r of R.racers) {
    if (r.remote) continue; r.draftOn = false;
    if (r.mode !== 'race' || r.air || r.v < 8 || W.arena) continue;
    for (const o of R.racers) if (o !== r && o.path === r.path && o.mode === 'race') { const ds = o.s - r.s; if (ds > 3 && ds < T.draftDist && Math.abs(o.d - r.d) < 1.6) { r.draftOn = true; break; } }
    if (r.path === 0 && W.trek) for (const o of W.trek) { const ds = o.s - r.s; if (ds > 2 && ds < 22 && Math.abs(o.d - r.d) < 2) { r.draftOn = true; break; } }   // achter een tractor hangen
  }
  // Eerst de mensen: de eigen slee (voeten of stuurautomaat) en de sleeën van andere toestellen.
  for (const r of R.racers) {
    if (r.remote) { stepRemote(r, dt, W); continue; }
    if (r.ai) continue;
    stepRacer(r, inp || (W.arena ? arenaPilot(R, r, T, dt) : autopilot(r, W, T, {})), dt, W, T, S);
    if (r.gong) gongGolf(R);   // de gong van de Chinese Muur
    if (r.isPlayer && W.slierten) sliertStap(W, r, dt, W.t || t);   // slierten vlokken op de baan (sliert.js)
    if (r.isPlayer && W.hoepels && W.hoepels.length) hoepelVlucht(W, r, dt);   // Circus: de hoepels schuiven op naar de lijn van je sprong
    if (r.ev.includes('finish')) r.finishT = R.net ? r.time : t;   // online telt ieders eigen racetijd: zo staat op elk toestel dezelfde volgorde, en ze klopt met de tijden in de uitslag
    // sterren (free ride): elk toestel raapt zijn eigen sterren. Een ster geeft een scheutje boost; een hele sliert van 9 een volle boost.
    if (r.isPlayer && R.stars.length && r.mode === 'race') {
      const reach = 1.5 + r.v * dt;
      for (const q of R.stars) {
        if (q.got || q.path !== r.path || Math.abs(q.s - r.s) > reach || Math.abs(q.d - r.d) > (q.kristal ? 3.6 : q.big ? 3.2 : 1.9) || Math.abs(r.h - mogulH(W, r.path, q.s, q.d) - q.up) > (q.kristal ? 6 : 2.8)) continue;
        q.got = true; R.starN++; r.stars = R.starN; r.boost = Math.min(1, r.boost + T.starBoost); r.ev.push('star'); R.lastStar = q.i;
        if (q.big) { R.bigN = (R.bigN || 0) + 1; r.boost = 1; r.ev.push('bigstar'); continue; }   // grote ster aan de bosrand: volle boost, hoort bij geen sliert
        const n = R.lineN[q.line] = (R.lineN[q.line] || 0) + 1;
        if (n === 9) { r.boost = 1; r.ev.push('starline'); }
      }
    }
  }
  // Het veld van de mensen die nog rijden: van de laatste (lo) tot de eerste (hi). Solo is dat één punt: de speler.
  let lo = Infinity, hi = -Infinity;
  for (const h of R.racers) if (!h.ai && !h.bot && !h.finished && !h.weg && h.mode !== 'grid') { if (h.prog < lo) lo = h.prog; if (h.prog > hi) hi = h.prog; }
  const live = lo <= hi;
  const los = !W.massa && !W.arena && !R.net && !W.laatst;   // 22 dec: alleen in een gewone solorace rijdt elke slee haar eigen tempo
  for (const r of R.racers) {
    if (!r.ai || r.remote) continue;
    if (r.baas && R.baas) { baasStap(R, r, dt, T, (o) => stepRacer(r, autopilot(r, W, T, o), dt, W, T, S)); if (r.ev.includes('finish')) r.finishT = t; continue; }
    // Elastiek: elke tegenstander heeft een eigen plek t.o.v. de speler (van 60 m erachter tot 140 m ervoor).
    // Wie verder vooruit raakt, vertraagt; wie verder achterop raakt, versnelt. Zo blijft het veld rond de speler,
    // wat met 100 sleeën vanzelf zo is. Inhalen moet je nog altijd zelf doen.
    // Online met meerdere mensen worden die plekken uitgespreid van 60 m achter de laatste mens tot 140 m voor de eerste:
    // zo heeft iedereen iemand in de buurt, ook wie ver voorop of ver achterop rijdt.
    const lv = R.easy ? AI_EASY : AI_LEVEL[R.hard ? 2 : Math.min(2, (STAGE >= 5 ? S.ai : 1) + (W.goud ? 1 : 0))];   // R.easy: de allereerste solorace van een nieuwe speler; R.hard: de Sterrenbeker (main.js)
    const e = live ? clamp((r.prog - (lo + r.ai.slot + (lv.plek || 0) + (r.ai.slot + 60) / 200 * (hi - lo))) / 100, -1, 2) : 0;
    r.spdMul = r.ai.base * lv.spd * (live ? 1 - (los ? T.rubber : 0.3) * (e > 0 ? e : e * 0.5) : 1);
    if (los) {
      // Solo (22 dec, "plaatsen die tellen"): elke slee heeft een eigen tempo, ver genoeg uit elkaar, met maar een klein beetje elastiek. Zo hangt je
      // plaats af van hoe jij rijdt en niet van wie er toevallig net voor of achter je hangt.
      r.spdMul = lv.spd * (VELD.van + r.ai.q * VELD.over) * (live ? 1 - T.rubber * clamp((r.prog - lo) / 200, -0.6, 1) : 1);
      // Voorbij is voorbij: wie je net inhaalde, hangt niet meteen weer naast je. Maak je een fout, dan rijdt hij je wel weer voorbij.
      if (live && Math.abs(r.prog - lo) < 90) r.spdMul *= r.prog < lo ? VELD.achter : VELD.voor;
      // De rivaal blijft de hele race bij je in de buurt, net voor je of op je hielen, en rijdt het laatste stuk voluit: die moet je zelf verslaan.
      if (r === R.rivaal && live) rivaalStap(R, r, lo, lv.spd);
      if (R.mild) r.spdMul *= R.mild;   // de eerste sterren gaan vlot, en wie op een piste blijft hangen, krijgt stilletjes hulp (pad.js, main.js)
      // uitwijken voor wie er vlak voor je rijdt, in plaats van erop te botsen
      let w = 0; for (const o of R.racers) if (o !== r && o.path === r.path && o.mode === 'race') { const ds = o.s - r.s, dd = r.d - o.d; if (ds > -1 && ds < 9 && Math.abs(dd) < 2.2) { w = dd >= 0 ? 2.4 : -2.4; break; } }
      r.ai.wijk = w;
    }
    if (W.slierten && !R.easy) r.spdMul *= SLIERT.veld;
    if (W.laatst) r.spdMul = laatstTempo(R, r, lo, hi, live, lv);   // Laatste Slee: elke slee haar beurt
    r.ai.nerve = r.ai.nerve0 * lv.nerve; if (los && r === R.rivaal) r.ai.nerve = Math.max(r.ai.nerve, RIVAAL.durf);
    if (W.arena) { r.spdMul = W.spel === 'koning' || W.spel === 'kroon' ? 0.97 + (r.ai.base - 0.95) / 0.07 * 0.06 : 0.88 + (r.ai.base - 0.95) / 0.07 * 0.2;   // koning: bijna even snel, anders haalt een trage slee de zone nooit meer in
      stepRacer(r, arenaPilot(R, r, T, dt), dt, W, T, S); continue; }   // sneeuwbalfeest: geen elastiek, iedereen glijdt even snel rond
    stepRacer(r, autopilot(r, W, T, los && r.ai.wijk ? { ...r.ai, bias: r.ai.bias + r.ai.wijk } : r.ai), dt, W, T, S);
    if (W.slierten && !R.easy) sliertVeld(W, r, (r === R.rivaal ? SLIERT.rivaal : SLIERT.ai[0] + SLIERT.ai[1] * r.ai.q) * (R.mild || 1));   // slierten vlokken: ook het veld haalt er zijn boost uit (behalve in je allereerste race)
    if (r.ev.includes('finish')) r.finishT = R.net ? r.time : t;   // online telt ieders eigen racetijd: zo staat op elk toestel dezelfde volgorde, en ze klopt met de tijden in de uitslag
  }
  // Achterop (20 dec, uit Sleddor): lig je op je buik en komt er een slee vlak voor je langs, dan grijp je ze vast en lift je mee.
  // Na T.liftTime s (of als die slee crasht) spring je over op je eigen slee, iets sneller dan je lift.
  if (T.lift >= 0.5) for (const r of R.racers) {
    if (r.remote || r.mode !== 'crash' || !r.lost) continue;
    if (r.hitch) {
      const f = R.racers.find((x) => x.id === r.hitch.id), h = r.hitch; h.t += dt;
      if (f && f.mode === 'race' && !f.finished && f.path === r.path && h.t < T.liftTime) { r.s = f.s - 1.25; r.d = f.d; r.v = f.v; r.vd = 0; continue; }
      r.hitch = null; r.lost = null; r.mode = 'race'; r.inv = T.invTime * 0.6; r.v = Math.max(r.v, (f ? f.v : r.v) + T.liftKick); r.d += (r.d > 0 ? -1 : 1) * 1.1; r.crashShort = false; r.ev.push('gepakt'); continue;
    }
    if (!r.isPlayer || r.lost.t < 0.5) continue;
    for (const f of R.racers) {
      if (f === r || f.baas || f.mode !== 'race' || f.air || f.path !== r.path || f.finished) continue;
      const ds = f.s - r.s; if (ds > 0.2 && ds < 2.6 && Math.abs(f.d - r.d) < 1.0) { r.hitch = { id: f.id, t: 0 }; r.ev.push('achterop'); break; }
    }
  }
  // sleeën duwen elkaar zacht opzij (echt duwen komt later)
  if (R.racers.length > 1) {
    for (const r of R.racers) r.zapN = 0;
    for (let i = 0; i < R.racers.length; i++) for (let j = i + 1; j < R.racers.length; j++) {
      const a = R.racers[i], b = R.racers[j];
      if (a.path !== b.path || a.mode !== 'race' || b.mode !== 'race' || a.baas || b.baas) continue;
      const dd = a.d - b.d, ds = W.arena ? ringDs(W.arena.L, b.s, a.s) : a.s - b.s;
      if (a.rail || b.rail) continue;   // op de rail rijd je over iedereen heen
      for (const [x, vi, voor] of [[a, b, -ds], [b, a, ds]]) {   // ijs en bliksem reiken verder dan een botsing
        if (!(x.vuur > 0) || vi.vuur > 0 || vi.star > 0 || vi.shield || vi.remote || vi.inv > 0) continue;
        if (x.vk === 1 && Math.abs(ds) < 6 && Math.abs(dd) < 4.5 && !(vi.ice > 0) && !vi.air) { vi.ice = T.iceTime; vi.boost = 0; vi.ev.push('slip'); if (!x.remote) x.ev.push('bevries'); }
        else if (x.vk === 2 && x.ev.includes('flits') && voor > 0 && voor < 45 && !x.zapN) { x.zapN = 1; vi.zap = 0.5; vi.wob = Math.max(vi.wob, 0.9); vi.v *= 0.8; vi.boost = 0; vi.ev.push('pushed'); x.ev.push('raakflits'); }
      }
      if ((a.vuur > 0) !== (b.vuur > 0) && Math.abs(a.h - b.h) < 1.5 && Math.abs(ds) < 2.8 && Math.abs(dd) < 1.8) {   // vuurboost: je ramt iedereen opzij en rijdt gewoon door
        const x = a.vuur > 0 ? a : b, vi = x === a ? b : a; if (vi.shove > 0 || vi.star > 0) continue;
        if (!vi.remote) { vi.vd = (vi.d >= x.d ? 1 : -1) * T.pushPower * 1.2; vi.shove = T.pushTime; vi.wob = Math.max(vi.wob, 0.9); vi.v *= 0.85; vi.ev.push('pushed'); }
        if (!x.remote) x.ev.push('ram'); continue;
      }
      if (Math.abs(ds) >= 1.8 || Math.abs(dd) >= 1.2) continue;
      const sgn = dd >= 0 ? 1 : -1, p = (1.2 - Math.abs(dd)) * 0.5 * sgn;
      if (W.hal && W.hal.length && opStuk(W.hal, a.s)) for (const [x, k] of [[a, 1], [b, -1]]) if (!x.remote && !(x.stuitT > x.time)) { x.stuitT = x.time + 0.6; x.vd = k * sgn * 7; if (!x.ai) { x.dierS = 'botsauto'; x.boost = Math.min(1, x.boost + 0.15); x.ev.push('stuiter'); } }   // in de botsautohal ramt iedereen iedereen
      if (!a.remote) a.d += p; if (!b.remote) b.d -= p;
      // Duwen bij contact: wie naar de ander toe stuurt, duwt. De ander glijdt weg, tegen de wand of de afgrond in.
      // tegenstanders: alleen de agressieve duwen bewust
      const aPush = !a.calm && !a.braking && (sgn > 0 ? a.footL && !a.footR : a.footR && !a.footL) && a.pushCd <= 0 && b.inv <= 0 && b.shove <= 0;
      const bPush = !b.calm && !b.braking && (sgn > 0 ? b.footR && !b.footL : b.footL && !b.footR) && b.pushCd <= 0 && a.inv <= 0 && a.shove <= 0;
      if (aPush !== bPush) {
        const pu = aPush ? a : b, vi = aPush ? b : a, dir = aPush ? -sgn : sgn;
        // online beslist elk toestel alleen over zijn eigen slee: wie geduwd wordt, voelt het op zijn eigen scherm
        if (!vi.remote) { vi.vd = dir * T.pushPower * (vi.pushMul || 1) * (W.massa && vi.time < 5 ? 0.5 : 1); vi.shove = T.pushTime; vi.ev.push('pushed'); if (W.spel === 'koning') kickOut(vi); }
        if (!pu.remote) { pu.vd = -dir * 2; pu.pushCd = pu.ai ? 2.5 : 0.7; pu.ev.push('push'); }
        vi.pushedBy = pu; vi.pushedT = R.t;   // valt hij binnen 3 s van de berg, dan telt dat voor wie duwde (eindscherm)
      } else { if (!a.remote) a.vd += p * 2; if (!b.remote) b.vd -= p * 2; }
      // ballonnengevecht: wie iemand van achteren ramt, steelt een ballon (het toestel van wie geramd wordt, beslist)
      // (het toestel van wie ramt, beslist: alleen dat kent de snelheid van voor de botsing; rijdt de ander op een ander toestel, dan vraagt het dat toestel om de ballon, R.out 'ram')
      if (W.spel === 'ballon' && Math.abs(dd) < 1.1) { const rear = ds < 0 ? a : b, front = ds < 0 ? b : a;
        if (!rear.remote && front.bal > 0 && !(front.out > 0) && !(rear.out > 0) && !(front.stealCd > 0) && front.inv <= 0 && rear.v - front.v > BALLON.STEAL_DV) {
          if (!front.remote) ballonSteal(R, rear, front); else if (!(rear.ramCd > 0)) { rear.ramCd = BALLON.STEAL_CD; R.out.push(['ram', front, rear]); } } }
      // van achteren: je rijdt niet door iemand heen
      if (Math.abs(a.d - b.d) < 0.9) { const rear = ds < 0 ? a : b, front = ds < 0 ? b : a; if (rear.v > front.v) { if (!rear.remote) rear.v = front.v; if (!front.remote) front.v += 0.4; } }
    }
    rank(R);
    if (pl.rank !== R.lastRank && pl.mode !== 'grid') { R.gain = R.gainT > 0 ? R.gain + (R.lastRank - pl.rank) : R.lastRank - pl.rank; R.gainT = 2.5; R.lastRank = pl.rank; }
    if (R.gainT > 0) R.gainT -= dt;
  }
  if (W.spel) spelStep(R, dt); if (W.laatst) { const k = R.laatst.k; laatstStap(R, dt, W); if (R.laatst.k !== k) rank(R); }
  if (STAGE < 4) return;
  // itemblokken: per speler. Een blok dat jij pakt, is alleen voor jou even weg (b.cd, dat tekent het beeld); een computer-slee of een ander kind
  // neemt jouw blok nooit weg. De computer-sleeën delen onder elkaar een eigen klok (b.bcd), zodat niet het hele veld bij elke rij een item krijgt.
  // Sleeën van een ander toestel pakken hier niets: dat beslist hun eigen toestel.
  for (const b of R.boxes) {
    if (b.cd > 0) b.cd -= dt;
    if (b.bcd > 0) b.bcd -= dt;
    for (const r of R.racers) {
      if (r.remote || r.baas || r.mode !== 'race' || r.item || r.path !== b.path) continue;
      const own = r === pl;
      if ((own ? b.cd : b.bcd) > 0) continue;
      if (Math.abs(r.s - b.s) < 1.8 && Math.abs(r.d - b.d) < 1.6 && r.h < 1.5) {
        if (W.massa && !own && ((String(r.id).replace(/\D/g, '') | 0) * 7 + Math.floor((R.t || 0) / 4)) % 2) { b.bcd = T.boxTime; continue; }   // massastart: computer-sleeën nemen maar de helft van de keren een item (anders een sneeuwballenregen)
        // achteraan vaker een boost, vooraan vaker een sneeuwbal en een schild (wie voorop rijdt, krijgt de ballen)
        r.item = R.baas ? baasItem(R) : W.alleen ? W.alleen[Math.floor(Math.random() * W.alleen.length)] : W.arena ? feestItem(r.rank, R.racers.length) : pickItem(own && R.net ? kidRank(R, r) : r.rank, R.racers.length);   // sneeuwbalfeest: alleen gooi-items, wie achteraan staat in punten krijgt vaker x3 en de ster
        if (r.item === 'lawine' && r.rank <= R.racers.length * 2 / 3) r.item = 'thermos';   // de lawine blijft voor wie echt achteraan in het veld rijdt
        r.itemN = r.item === 'bal3' ? 3 : 0; r.itemT = 0; r.ev.push('item');
        if (own) b.cd = T.boxTime; else b.bcd = T.boxTime;
      }
    }
  }
  // sneeuwballen vliegen recht vooruit over de baan
  for (let i = R.balls.length - 1; i >= 0; i--) {
    const b = R.balls[i]; b.life -= dt;
    let hit = null, miss = false;
    // online beslist het toestel van wie geraakt wordt (zoals in Mario Kart): een bal, ijsplek of lawine raakt hier alleen sleeën die dit toestel zelf simuleert
    if (b.kind === 2) {
      // Lawine: rolt over de baan naar haar doel (de koploper toen ze gegooid werd) en volgt het ook door de shortcut. Uitwijken kan niet;
      // een schild of een ster houdt ze tegen.
      const t = R.racers.find((r) => r.id === b.tg);
      if (!t || t.finished) { R.balls.splice(i, 1); continue; }
      b.prog = Math.min(b.prog + b.v * dt, t.prog - 0.5);
      const short = t.path === 1 && b.prog > W.sA && b.prog < W.sB;
      b.path = short ? 1 : 0; b.s = short ? (b.prog - W.sA) / (W.sB - W.sA) * W.short.len : b.prog;
      W.paths[b.path].at(b.s, FB);
      b.d += ((t.prog - b.prog < 60 && t.path === b.path ? t.d : (FB.wl + FB.wr) / 2) - b.d) * Math.min(1, 5 * dt);
      // Ze haalt haar doel in en springt er eerst overheen: zo ziet wie voorop rijdt ze boven zich hangen en heeft hij nog net tijd voor een schild of een ster.
      if (W.grijp && t.rail && W.grijp.includes(t.rail)) b.life = Math.max(b.life, 3);   // wie aan een liaan, een arend of een wiek hangt, is veilig tot hij weer op de piste staat
      else if (t.prog - b.prog <= 1) { b.hang = (b.hang || 0) + dt; if (b.hang >= T.lawHang) { if (!t.remote && t.mode === 'race') { hit = t; miss = t.inv > 0; } else b.life = Math.min(b.life, 2.5); } }
    } else {
      if (!b.kind) { b.s += b.v * dt; if (W.arena) { b.s = wrapS(W.arena.L, b.s); if (b.tg != null) aimStep(W.arena.L, b, R.racers.find((o) => o.id === b.tg && o.mode === 'race'), dt); } else if (b.path === 1 && b.s > W.short.len) { b.path = 0; b.s = W.sB + (b.s - W.short.len); b.d += W.dB0; } }
      for (const r of R.racers) if (!r.remote && r.id !== b.owner && r.path === b.path && r.mode === 'race' && r.inv <= 0 && !(r.out > 0) && Math.abs(W.arena ? ringDs(W.arena.L, b.s, r.s) : r.s - b.s) < 1.7 && Math.abs(r.d - b.d) < 1.25 && r.h < 1.3) { hit = r; break; }
    }
    const blocked = hit && (hit.shield || miss);
    if (hit) R.out.push(['h', b, blocked ? 1 : 0]);
    if (blocked) { if (!miss) { hit.shield = false; hit.ev.push('block'); } if (b.owner === pl.id) pl.ev.push('geblokt'); }
    else if (hit && b.kind === 2) { startCrash(hit, 'rol', 0); if (b.owner === pl.id) pl.ev.push('raak'); }
    else if (hit && b.kind === 1) { hit.ice = T.iceTime; hit.v *= 0.85; hit.boost = 0; hit.ev.push('slip'); if (b.owner === pl.id) pl.ev.push('raak'); }
    else if (hit) { hit.wob = T.wobbleTime; hit.v *= 0.75; hit.boost = 0; hit.ev.push('hit'); if (b.owner === pl.id) pl.ev.push('raak'); }
    if (hit && !blocked && W.spel === 'koning') kickOut(hit);
    if (hit && !blocked && W.arena) { hit.inv = FEEST.INV; const ow = R.racers.find((o) => o.id === b.owner); if (ow && !ow.remote && !W.spel) scorePoint(ow); }   // sneeuwbalfeest: een punt voor de gooier (online telt zijn eigen toestel het, zie main.js) en even onraakbaar
    if (hit && !blocked && W.spel === 'kroon' && R.kroon && R.kroon.r === hit && hit.kroonSafe <= 0) { hit.ev.push('kroonRaak'); kroonDrop(R, hit, hit.v * 0.4); }   // wie de kroon draagt en geraakt wordt, verliest hem
    if (hit && !blocked && W.spel === 'ballon') ballonPop(R, hit, R.racers.find((o) => o.id === b.owner));   // ballonnengevecht: een ballon kapot, een punt voor de gooier (online: zie main.js)
    if (!hit && !b.kind && R.pops && ballPop(R, b)) { R.balls.splice(i, 1); continue; }   // sneeuwpoppenjacht: een bal die een sneeuwpop raakt
    if (hit || b.life <= 0) R.balls.splice(i, 1);
  }
  // tegenstanders gebruiken hun item
  for (const r of R.racers) {
    if (!r.ai || !r.item || r.mode !== 'race') continue;
    r.itemT += dt; if (r.itemT < 1) continue;
    if (W.arena) {   // sneeuwbalfeest: gooien als er iemand voor je rijdt (de mikhulp doet de rest), ijs als er iemand achter je zit
      const L = W.arena.L, wacht = [3, 2, 1.2][S.ai ?? 1]; let go = r.itemT > 8;   // wacht: hoe lang een computer-slee met een bal rondrijdt voor ze gooit (Tegenstanders traag / normaal / snel)
      if (r.item === 'schild' || r.item === 'ster') go = r.itemT > 1.5;
      else if (r.item === 'ijs') { for (const o of R.racers) { const ds = ringDs(L, o.s, r.s); if (o !== r && ds > 4 && ds < 25 && Math.abs(o.d - r.d) < 3) go = true; } }
      else if (W.spel === 'kroon' && R.kroon && R.kroon.r !== r) { const c = R.kroon.r; if (c && c.path === r.path && r.itemT > wacht * 0.5) { const ds = ringDs(L, r.s, c.s); if (ds > 5 && ds < 50 && Math.abs(c.d - r.d) < 2.5) go = true; } if (r.itemT > 25) go = true; }   // kroon: een bal is voor wie de kroon draagt, niet voor de andere jagers
      else if (r.itemT > wacht) for (const o of R.racers) { const ds = ringDs(L, r.s, o.s); if (o !== r && o.mode === 'race' && ds > 6 && ds < 40 && Math.abs(o.d - r.d) < 2) go = true; }
      if (R.pops && (r.item === 'bal' || r.item === 'bal3') && r.itemT > 1.2) for (const p of R.pops) { const ds = ringDs(L, r.s, p.s); if (p.up && ds > 6 && ds < 30 && Math.abs(p.d - r.d) < 1.2) go = true; }   // sneeuwpoppenjacht: ook gooien naar een sneeuwpop recht voor je
      if (go) useItem(R, r, T);
      continue;
    }
    if (r.item === 'schild' || r.item === 'ster' || r.item === 'lawine') useItem(R, r, T);
    else if (r.item === 'storm') { if (r.itemT > 2) useItem(R, r, T); }
    else if (r.item === 'ijs') { let drop = r.itemT > 6; for (const o of R.racers) if (o !== r && o.path === r.path && r.s - o.s > 4 && r.s - o.s < 30) drop = true; if (drop) useItem(R, r, T); }
    else if (r.item === 'thermos') { if (Math.abs(maxK(W.paths[r.path], r.s, 50)) < 0.004 || r.itemT > 6) useItem(R, r, T); }
    else {
      let aim = r.itemT > 7;
      for (const o of R.racers) if (o !== r && o.path === r.path && o.s - r.s > 6 && o.s - r.s < 45 && Math.abs(o.d - r.d) < 1.2) aim = true;
      if (aim) useItem(R, r, T);
    }
  }
  if (schrok) { pl.schrikS = schrok; pl.ev.push('schrik'); }
  // van de berg geduwd (eindscherm, Andy 17 dec): wie binnen 3 s na een duw van de piste valt, telt voor wie duwde.
  // Ook online: de val van een ander kind komt binnen via zijn bericht (mode + crashCause), de duw zag dit toestel zelf.
  for (const r of R.racers) {
    const val = r.mode === 'crash' && (r.crashCause === 'afgrond' || r.crashCause === 'ravijn');
    if (val && !r.valTeld && r.pushedBy && R.t - r.pushedT < 3) { const pu = r.pushedBy; r.pushedBy = null; ko(pu, r); }
    r.valTeld = val;
  }
}
