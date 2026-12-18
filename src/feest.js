// Sneeuwbalfeest (17 dec): één ronde arena, twee minuten gooien. Elke treffer is een punt; niemand valt af.
// Alleen regels en getallen, zonder three: sim.js, main.js en de testen lezen dit.
//
// De arena is een gesloten ring (track.js, W.arena): het pad loopt één keer rond en sluit op zichzelf. Een slee die het einde
// van de ring haalt, begint gewoon weer vooraan (s - L). Afstanden tussen sleeën en ballen rekenen daarom "rond" (ringDs).

export const FEEST = {
  DUR: 120,          // zo lang duurt een feest (s)
  V: 41,             // de slee glijdt vanzelf aan deze snelheid (km/u), ook zonder te sturen
  VMIN: 25,          // remmen (beide duimen) gaat niet onder deze snelheid: stilstaan kan niet
  INV: 1.5,          // na een treffer: zo lang kan niemand je raken (s)
  AIM: 10,           // mikhulp: een bal buigt hoogstens zoveel graden naar wie voor je rijdt
  AIM_CONE: 6,       // ... als die bij het gooien hoogstens zoveel meter opzij rijdt
  AIM_FAR: 70,       // ... en hoogstens zoveel meter voor je
  FIELD: 6,          // zoveel sleeën in de arena (solo: jij + 5 computer-sleeën; online aangevuld tot 6)
  FIELD_BERG: 8,     // ... op een grote berg (Sneeuwballenberg, 18 dec): 8, anders kom je elkaar te weinig tegen
  LAST: 10,          // de laatste seconden: groot aftellen
};

// Items in de arena: alleen wat met gooien te maken heeft. Wie achteraan staat in punten, krijgt vaker x3 en de ster.
export const FEEST_ITEMS = ['bal', 'bal3', 'schild', 'ijs', 'ster'];
export const FEEST_ODDS = [[0.30, 0.30, 0.12, 0.10, 0.18], [0.42, 0.12, 0.24, 0.17, 0.05]];   // eerst de achterste helft, dan de voorste
export function feestItem(rank, n, x = Math.random()) {
  const odds = FEEST_ODDS[rank > n / 2 ? 0 : 1];
  for (let i = 0, acc = 0; i < FEEST_ITEMS.length; i++) { acc += odds[i]; if (x < acc) return FEEST_ITEMS[i]; }
  return FEEST_ITEMS[0];
}

export const feestVeld = (W) => (W.arena && W.arena.lus ? FEEST.FIELD_BERG : FEEST.FIELD);
// afstand van a naar b vooruit in de ring, tussen -L/2 en L/2 (positief = b ligt voor a)
export function ringDs(L, a, b) { let d = (b - a) % L; if (d > L / 2) d -= L; else if (d < -L / 2) d += L; return d; }
export const wrapS = (L, s) => ((s % L) + L) % L;

// stand: meeste punten eerst; bij gelijke stand wie zijn laatste punt het eerst had (wie er eerst stond, blijft staan)
// Online kent elk toestel alleen de tijd van zijn eigen punten: daar beslist bij gelijke stand een vaste sleutel (key = toestel-id, zie main.js),
// zodat elk toestel hetzelfde podium toont.
export function feestOrder(racers, net = false) {
  const key = (r) => (r.key != null ? r.key : String(r.id));
  return racers.slice().sort((a, b) => (b.pts || 0) - (a.pts || 0) || (net ? 0 : (a.ptsT || 0) - (b.ptsT || 0)) || key(a).localeCompare(key(b)));
}

// winkelpunten na een feest: meedoen + plaats + treffers (zelfde orde van grootte als een race: 30 tot 70)
const PLEK = [30, 20, 14, 10, 6, 4, 3, 2];
export function feestPunten(place, hits, spel) {
  const rows = [['Meegedaan', 20], ['{0} plaats', PLEK[place - 1] || 2]];
  const [een, veel] = feestWoord(spel);
  if (hits > 0) rows.push(['{0} ' + (hits === 1 ? een : veel), spel === 'koning' || spel === 'kroon' ? Math.round(Math.min(hits, 45) * 2 / 3) : Math.min(hits, 15) * 2]);   // koning: een punt per seconde, dus minder per punt
  return rows;
}
// wat een punt heet: in het sneeuwbalfeest een treffer, in de andere feestspellen gewoon een punt
export const feestWoord = (spel) => (spel ? ['punt', 'punten'] : ['treffer', 'treffers']);

// Mikhulp: de bal kiest bij het gooien wie hij zoekt (de dichtste voor je, niet te ver opzij) ...
export function aimTarget(L, racers, me, ball) {
  let best = null, bestDs = FEEST.AIM_FAR;
  for (const o of racers) {
    if (o === me || o.mode === 'grid' || o.path !== ball.path) continue;
    const ds = ringDs(L, ball.s, o.s);
    if (ds > 1 && ds < bestDs && Math.abs(o.d - ball.d) < FEEST.AIM_CONE) { best = o; bestDs = ds; }
  }
  return best;
}
// ... en buigt in de vlucht naar diens spoor: hoogstens AIM graden, en net zoveel dat hij er is tegen de tijd dat hij hem inhaalt.
const TAN = Math.tan(FEEST.AIM * Math.PI / 180);
export function aimStep(L, b, t, dt) {
  if (!t) return;
  const ds = ringDs(L, b.s, t.s), close = b.v - (t.v || 0);
  if (ds < -1 || close <= 0.5) return;   // voorbij of niet meer in te halen: rechtdoor
  const tLeft = Math.max(0.12, ds / close), lim = b.v * TAN;
  const vd = Math.max(-lim, Math.min(lim, (t.d - b.d) / tLeft));
  b.d += vd * dt;
}

// Stuurautomaat voor de arena (computer-sleeën, en de speler in de testen): met een bal in de hand achter iemand aan,
// zonder item naar het dichtste itemblok, anders een eigen baan die af en toe wisselt. Remmen doet hij nooit.
export function feestPilot(r, R, T, F, kOf, dt = 1 / 120) {
  const out = { l: false, r: false, auto: true };
  if (r.mode !== 'race') return out;
  const L = R.W.arena.L, ai = r.ai || (r.fp || (r.fp = {})), W = R.W;
  // Sneeuwballenberg: drie routes. Elk kiest bij elke afdaling opnieuw (gespreid): de tunnel links (pad 1), het midden of de halfpipe rechts.
  if (W.arena.berg && W.short && r.path === 1) return laneSteer(out, r, T, F, kOf, (F.wl + F.wr) / 2);   // in de tunnel: gewoon het midden
  let route = null;
  if (W.arena.berg && W.short && r.path === 0) {
    if (r.s < W.sA - 70 || r.s > W.sB + 20) ai.routeK = null;
    else if (ai.routeK == null) ai.routeK = (ai.routeN = ((ai.routeN ?? Math.floor(Math.random() * 3)) + 1 + Math.floor(Math.random() * 2)) % 3);
    if (ai.routeK != null) route = r.s < W.sA ? [W.dB0, -3, 7][ai.routeK] : [-3, -3, 8.5][ai.routeK];
  }
  let target = null;
  const spel = R.W.spel;
  if (spel === 'jacht' && r.item !== 'bal' && r.item !== 'bal3' && R.pops) {   // sneeuwpoppenjacht: naar de dichtste sneeuwpop voor je (goud telt dubbel zo ver)
    let bd = 40; for (const p of R.pops) { if (!p.up) continue; const ds = ringDs(L, r.s, p.s) / (p.gold ? 2 : 1); if (ds > 1.5 && ds < bd) { bd = ds; target = p.d; } }
  }
  if (spel === 'koning') {   // koning van de heuvel: in de zone blijven (remmen als je voor het midden zit), anders erheen
    const z = ringDs(L, koningZone(L, koningT(R)), r.s);   // > 0: je zit voor het midden van de zone
    if (Math.abs(z) < KONING.ZL / 2 && r.pushCd <= 0 && !r.calm) for (const o of R.racers) {   // in de zone: wie vlak naast je rijdt, duw je eruit
      if (o === r || o.mode !== 'race' || o.inv > 0 || Math.abs(ringDs(L, r.s, o.s)) > 1.5) continue;
      const dd = o.d - r.d; if (Math.abs(dd) > 0.4 && Math.abs(dd) < 2.4) { out.l = dd < 0; out.r = dd > 0; return out; }
    }
    if (z > -KONING.ZL / 4 + (ai.kz || 0)) { out.l = out.r = true; return out; }   // voor het midden (of voor de zone uit): remmen tot ze je inhaalt
    if (ai.kz == null) ai.kz = (Math.random() - 0.5) * 6;   // elk een iets andere plek in de zone, anders kleven ze op één lijn
  }
  if (spel === 'kroon' && R.kroon) {   // kroon: naar de losse kroon, achter de drager aan (rammen of gooien), of als drager uitwijken
    const K = R.kroon, bal = r.item === 'bal' || r.item === 'bal3';
    if (K.r === r) { let near = null, nd = 16; for (const o of R.racers) { if (o === r || o.mode !== 'race' || o.path !== r.path) continue; const ds = ringDs(L, o.s, r.s); if (ds > 0.3 && ds < nd) { nd = ds; near = o; } } if (near) target = near.d > r.d ? F.wl + 2 : F.wr - 2; }
    else if (!K.r) { const ds = ringDs(L, r.s, K.s); if (ds > -1.5 && ds < 90) target = K.d; }
    else if (K.r.path === r.path) { const ds = ringDs(L, r.s, K.r.s);
      if (ds > 0.5 && ds < (bal ? 60 : 45)) target = K.r.d;
      else if (ds < -0.5 && ds > -90 && r.v > K.r.v * 0.85 && !(r.lift)) { out.l = out.r = true; return out; } }   // de drager zit achter je: remmen tot hij voorbij is, dan van achteren rammen
  }
  if (spel === 'bowling' && R.pops) {   // bowling: door de sneeuwpoppen voor je, in je eigen bosgang; de reus alleen met boost (anders eromheen)
    const boost = r.boosting || r.star > 0; let bd = 45;
    for (const p of R.pops) { if (!p.up || (p.reus && !boost)) continue; const ds = ringDs(L, r.s, p.s); if (ds < 1.5 || ds > (p.reus ? 70 : bd)) continue;
      const g = bosGang(W, r.s, r.d, 10); if (g && !p.reus && (p.d < g.lo + 1 || p.d > g.hi - 1)) continue; bd = ds; target = p.d; if (p.reus) break; }
    const rs = W.reus && R.pops.find((p) => p.reus); if (rs && rs.up && !boost) { const ds = ringDs(L, r.s, rs.s); if (ds > 0 && ds < 45 && Math.abs(r.d - rs.d) < 5) target = r.d < rs.d ? rs.d - 6 : rs.d + 6; }
    if (target == null) { const g = bosGang(W, r.s, r.d, 25); if (g) target = Math.max(g.lo, F.wl) / 2 + Math.min(g.hi, F.wr) / 2; }
    const g = bosGang(W, r.s, r.d, 8); if (g && target != null) target = Math.max(g.lo + 1.8, Math.min(g.hi - 1.8, target));   // in een bosgang: tussen de bomen blijven
  }
  if (target != null) { /* al gekozen */ }
  else if ((r.item === 'bal' || r.item === 'bal3') && spel !== 'kroon') {
    let best = null, bd = 45; for (const o of R.racers) { if (o === r || o.mode === 'grid') continue; const ds = ringDs(L, r.s, o.s); if (ds > 3 && ds < bd) { best = o; bd = ds; } }
    if (best) target = best.d;
  } else if (!r.item) {
    let bd = 26; for (const b of R.boxes) { const ds = ringDs(L, r.s, b.s); if (ds > 2 && ds < bd && b.bcd <= 0) { bd = ds; target = b.d; } }
  }
  if (target == null && spel === 'ballon' && !(r.out > 0)) {   // ballonnengevecht: zonder item achter wie vlak voor je rijdt aan, om een ballon te stelen
    let bd = W.arena.lus ? 30 : 16; for (const o of R.racers) { if (o === r || o.mode !== 'race' || o.path !== r.path || !(o.bal > 0) || o.out > 0) continue; const ds = ringDs(L, r.s, o.s); if (ds > 1 && ds < bd) { bd = ds; target = o.d; } }
  }
  if (target == null && route != null) target = route;
  if (target == null) {
    ai.laneT = (ai.laneT || 0) - dt;
    if (ai.lane == null || ai.laneT <= 0) { ai.lane = (Math.random() * 2 - 1) * 0.7; ai.laneT = 2 + Math.random() * 3; }
    target = (F.wl + F.wr) / 2 + ai.lane * (F.wr - F.wl) / 2;
  }
  if (route != null && r.s < W.sA && ai.routeK === 0) return laneSteer(out, r, T, F, kOf, target, true);   // naar de tunnel: de trechter gaat pas vlak voor de splitsing open
  return laneSteer(out, r, T, F, kOf, target);
}
// sturen naar een plek dwars op de piste, met de duw van de bocht (en de kombocht die die opvangt) erbij
function laneSteer(out, r, T, F, kOf, target, open = false) {
  if (!open) { const m = 1.4 + Math.max(0, Math.min(1.6, (r.v - 18) / 8)); target = Math.max(F.wl + m, Math.min(F.wr - m, target)); }   // hoe sneller, hoe verder van de rand (een bocht duwt je naar buiten)
  const fv = Math.max(0.35, Math.min(1, r.v / 8));
  const need = T.drift * r.v * r.v * kOf * (F.bk ? 1 - Math.min(1, Math.abs(F.bk) / 0.3) * T.bankGrip : 1) / (T.steerSpeed * fv);
  const cmd = need + Math.max(-1, Math.min(1, (target - r.d) / 2.5 - r.vd * 0.15));
  out.l = cmd < -0.3; out.r = cmd > 0.3;
  return out;
}

// ---------------- Koning van de heuvel (17 dec, Andy: ok) ----------------
// Een gouden zone van ZL meter schuift traag rond de ring, net trager dan je vanzelf glijdt. Remmen = erin blijven. Elke seconde
// in de zone is een punt. Duwen en sneeuwballen werken je eruit. De zone volgt de raceklok, dus op elk toestel ligt ze op dezelfde plek.
export const KONING = { ZL: 24, V: 9, Z0: 40, KICK: 1.6, KICK_V: 68, VMIN: 20 };   // V in m/s (±32 km/u: tussen remmen VMIN 20 en glijden 41 km/u); KICK: zo lang schiet je vooruit na een duw of bal (aan KICK_V km/u)
export const koningZone = (L, t) => wrapS(L, KONING.Z0 + KONING.V * Math.max(0, t - 3));   // t = tijd sinds GO (koningT); de eerste 3 s ligt ze stil, zodat iedereen op snelheid komt
export const koningT = (R) => Math.max(0, (R.t || 0) - (R.t0 || 0));   // R.t0: de raceklok bij GO (goRace), want online loopt de klok al tijdens het aftellen
export const inZone = (L, t, r) => Math.abs(ringDs(L, koningZone(L, t), r.s)) < KONING.ZL / 2;

// ---------------- Sneeuwpoppenjacht (17 dec, Andy: ok) ----------------
// N sneeuwpoppen verspreid in de ring. Rij erdoor of raak er een met een sneeuwbal: 1 punt, een gouden: 3. Een genomen sneeuwpop
// komt na BACK seconden terug op een nieuwe plek. Plek en goud volgen uit (nummer, generatie): op elk toestel dezelfde.
export const JACHT = { N: 8, BACK: 4, R: 1.4, GOLD: 0.14 };
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function jachtPlek(L, hw, k, gen) {
  const u = hash(k + 1, gen + 1), v = hash(gen + 7, k + 31), w = hash(k * 13 + 5, gen * 17 + 3);
  return { s: wrapS(L, (k + u * 0.8) * L / JACHT.N), d: (v * 2 - 1) * (hw - 1.8), gold: w < JACHT.GOLD };
}
export function jachtInit(R) {
  const A = R.W.arena; R.pops = [];
  for (let k = 0; k < JACHT.N; k++) R.pops.push({ k, gen: 0, up: true, back: 0, ...jachtPlek(A.L, A.hw, k, 0) });
}

// ---------------- Ballonnengevecht op de Sneeuwballenberg (17 dec, Andy: "Allemaal ok" op blad 40) ----------------
// Iedereen start bovenop met drie ballonnen. Een sneeuwbal die raakt, knalt er een kapot: een punt voor de gooier. Wie iemand van
// achteren ramt (sneller dan die ander), steelt er een: een ballon en een punt erbij. Alle ballonnen kwijt = na BACK seconden
// opnieuw bovenaan met drie nieuwe. Drie minuten; de laatste DUBBEL seconden telt elk punt dubbel. De berg zelf: track.js (BERG).
export const BALLON = {
  DUR: 180,        // zo lang duurt een gevecht (s)
  N: 3,            // ballonnen bij de start en na het terugkomen
  MAX: 5,          // zoveel kan je er hoogstens hebben (door te stelen)
  BACK: 3,         // alles kwijt: zo lang tot je bovenaan terug bent (s)
  DUBBEL: 30,      // de laatste seconden: elk punt telt dubbel
  STEAL_DV: 1.2,   // stelen: zoveel sneller (m/s) moet je zijn dan wie je van achteren ramt
  STEAL_CD: 1.5,   // na een diefstal of een knal: zo lang kan je er niet nog een verliezen (s)
  V_VLAK: 60,      // glijsnelheid op het plateau en de pleinen (km/u)
  V_AF: 115,       // ... en op de zwarte afdaling (45%); 18 dec, Andy: "Te traag." (was 36 tot 62 op de eerste, lage berg)
};
export const bergV = (sl) => BALLON.V_VLAK + (BALLON.V_AF - BALLON.V_VLAK) * Math.max(0, Math.min(1, sl / 0.45));   // km/u, volgt de helling
export const ballonLeft = (R) => (R.dur || BALLON.DUR) - koningT(R);   // hoeveel seconden het gevecht nog duurt
export const ballonX = (R) => (ballonLeft(R) <= BALLON.DUBBEL ? 2 : 1);   // punten per knal of diefstal
// startplek bovenop: twee rijen van drie over de breedte van het plateau (k = plek)
export const ballonStart = (k, A) => ({ s: A.top + 30 + Math.floor(k / 3) * 7, d: [-5, 0, 5][k % 3] });   // A = W.arena: op het plateau bovenaan

// Wie heeft de kroon? (Kroonvallei, 18 dec; Andy: "De ideeën zijn wel goed … beter uitwerken"). Een diepe kom met een ijspaleis in het
// midden en vier graten rondom; elke graat heeft een turbotapijt naar boven en een duik terug naar de bodem. Er is één kroon. Wie hem
// draagt, krijgt een punt per seconde (de laatste 30 s twee), maar glijdt 8% trager en heeft een lichtstraal boven zich. Een sneeuwbal
// of een ram van achteren en hij valt: dan rolt hij altijd naar beneden, naar de bodem bij het paleis. Niemand valt af; drie minuten.
// Online beslist het toestel van wie de kroon draagt wanneer hij valt (zoals bij de ballonnen: dat toestel kent zijn eigen slee), en
// het toestel dat startte wie een losse kroon pakt (zo kan hij nooit bij twee tegelijk zijn).
export const KROON = {
  DUR: 180,        // drie minuten
  DUBBEL: 30,      // de laatste seconden: twee punten per seconde
  SLOW: 0.92,      // de drager glijdt 8% trager: de anderen halen hem in
  GRAB: 2.6,       // pakken: zo dicht (m) langs de baan ...
  GRAB_D: 2.2,     // ... en dwars
  CD: 1.6,         // wie hem net verloor, kan hem zo lang niet terugpakken (s)
  SAFE: 2.0,       // na het pakken: zo lang kan niemand hem afpakken (s)
  RAM_DV: 1.0,     // ram van achteren: zoveel sneller (m/s) dan de drager
  START: 262,      // bij de start ligt de kroon hier: onderaan de eerste duik, naast het paleis
  ROL: 0.6,        // hoe hard hij bergaf versnelt (deel van g * helling)
  LUCHT: 0.025,    // luchtweerstand (per m/s, kwadratisch): bergaf hoogstens ±37 km/u
  WRIJF: 1.4,      // op de bodem: zo snel komt hij tot stilstand (m/s²)
};
export const kroonLeft = (R) => (R.dur || KROON.DUR) - koningT(R);
export const kroonX = (R) => (kroonLeft(R) <= KROON.DUBBEL ? 2 : 1);
// startplek: twee rijen van vier op het laatste plein, net voor het eerste tapijt (A = W.arena)
export const kroonStart = (k, A) => ({ s: wrapS(A.L, -44 + Math.floor(k / 4) * 9), d: [-7.5, -2.5, 2.5, 7.5][k % 4] });
// de losse kroon rolt: bergaf (ook terug van een tapijt), op de bodem komt hij tot stilstand. F = W.main.at(K.s)
export function kroonRol(K, F, L, dt, bodem = 2.5) {
  const sl = F.sl || 0, laag = F.y < bodem;
  let a = 9.8 * sl * KROON.ROL - KROON.LUCHT * K.v * Math.abs(K.v);
  if (!laag && Math.abs(sl) < 0.06) a += (sl < -0.01 ? -1 : 1) * 2.5;   // bovenop een graat: hij blijft niet liggen, hij rolt verder de duik in
  if (laag) { K.v += 9.8 * sl * KROON.ROL * dt; const f = KROON.WRIJF * dt; K.v = Math.abs(K.v) <= f ? 0 : K.v - Math.sign(K.v) * f; }   // op de bodem: tot stilstand (een flauwe helling houdt hem niet aan het rollen)
  else K.v += a * dt;
  K.s = wrapS(L, K.s + K.v * dt);
  K.d = Math.max(F.wl + 1, Math.min(F.wr - 1, K.d));
}

// Sneeuwpoppen-bowling op de Sneeuwpoppenwand (18 dec). Rijd door een sneeuwpop: een punt. Drie binnen 2 s (een reeks): de derde en wat
// volgt telt dubbel. De reuzensneeuwpop op het dorpsplein gaat alleen met boost (boostplaat of ster) kapot: 5 punten; zonder boost bots je
// ertegen. Sneeuwpoppen zijn van iedereen: wie er eerst is. Een omgereden sneeuwpop staat na BACK s weer recht. Online beslist het toestel
// van wie erdoor rijdt en meldt het (bericht 'j', zoals de sneeuwpoppenjacht).
export const BOWL = {
  DUR: 180,        // drie minuten
  R: 1.5,          // zo dicht (m) moet je langs een sneeuwpop
  BACK: 10,        // na zoveel seconden staat hij er weer
  REEKS: 2.0,      // binnen zoveel seconden na de vorige: de reeks loopt door
  REUS_R: 2.6,     // de reuzensneeuwpop is breder
  REUS_PTS: 5,
  REUS_BACK: 12,
};
// de gang waarin d ligt op plek s (bosgangen: rijen bomen op vaste d), of null buiten een bosstuk. voor = zoveel meter ervoor telt al mee
export function bosGang(W, s, d, voor = 0) {
  for (const z of W.lanes || []) {
    if (s < z.s0 - voor || s > z.s1) continue;
    let lo = -1e9, hi = 1e9; for (const v of z.div) { if (v <= d && v > lo) lo = v; if (v > d && v < hi) hi = v; }
    return { lo, hi, z };
  }
  return null;
}
