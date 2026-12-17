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

// afstand van a naar b vooruit in de ring, tussen -L/2 en L/2 (positief = b ligt voor a)
export function ringDs(L, a, b) { let d = (b - a) % L; if (d > L / 2) d -= L; else if (d < -L / 2) d += L; return d; }
export const wrapS = (L, s) => ((s % L) + L) % L;

// stand: meeste punten eerst; bij gelijke stand wie zijn laatste punt het eerst had (wie er eerst stond, blijft staan)
export function feestOrder(racers) {
  return racers.slice().sort((a, b) => (b.pts || 0) - (a.pts || 0) || (a.ptsT || 0) - (b.ptsT || 0) || String(a.id).localeCompare(String(b.id)));
}

// winkelpunten na een feest: meedoen + plaats + treffers (zelfde orde van grootte als een race: 30 tot 70)
const PLEK = [30, 20, 14, 10, 6, 4];
export function feestPunten(place, hits) {
  const rows = [['Meegedaan', 20], ['{0} plaats', PLEK[place - 1] || 2]];
  if (hits > 0) rows.push([hits === 1 ? '{0} treffer' : '{0} treffers', Math.min(hits, 15) * 2]);
  return rows;
}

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
  const L = R.W.arena.L, ai = r.ai || (r.fp || (r.fp = {}));
  let target = null;
  if (r.item === 'bal' || r.item === 'bal3') {
    let best = null, bd = 45; for (const o of R.racers) { if (o === r || o.mode === 'grid') continue; const ds = ringDs(L, r.s, o.s); if (ds > 3 && ds < bd) { best = o; bd = ds; } }
    if (best) target = best.d;
  } else if (!r.item) {
    let bd = 26; for (const b of R.boxes) { const ds = ringDs(L, r.s, b.s); if (ds > 2 && ds < bd && b.bcd <= 0) { bd = ds; target = b.d; } }
  }
  if (target == null) {
    ai.laneT = (ai.laneT || 0) - dt;
    if (ai.lane == null || ai.laneT <= 0) { ai.lane = (Math.random() * 2 - 1) * 0.7; ai.laneT = 2 + Math.random() * 3; }
    target = (F.wl + F.wr) / 2 + ai.lane * (F.wr - F.wl) / 2;
  }
  target = Math.max(F.wl + 1.4, Math.min(F.wr - 1.4, target));
  const fv = Math.max(0.35, Math.min(1, r.v / 8));
  const need = T.drift * r.v * r.v * kOf / (T.steerSpeed * fv);
  const cmd = need + Math.max(-1, Math.min(1, (target - r.d) / 2.5 - r.vd * 0.15));
  out.l = cmd < -0.3; out.r = cmd > 0.3;
  return out;
}
