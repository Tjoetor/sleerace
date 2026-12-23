// Laatste Slee (stap 6, 23 dec): acht sleeën, en om de paar tellen grijpt een klauw uit de lucht wie er als laatste rijdt. Wie overblijft, wint.
// Eén piste per berg, als virtuele piste ('laatst' + piste, virtueel.js): zo werkt alles vanzelf, ook in een kamer. Alleen regels en getallen, zonder three.
//
// R.laatst = { k: hoeveel er al weg zijn, over: tellen tot de volgende greep, wie: wie er nu laatste rijdt, klaar: er is een winnaar, auth: beslist dit toestel? }
// Op een slee: r.weg = de hoeveelste die eruit ging (0 = rijdt nog), r.mode 'greep' = hangt in de klauw, r.greepT = hoe lang al.
export const LAATST = { N: 8, EERST: 17, ELKE: 8.5, FINALE: 1.5, WENK: 3.4, HOOG: 9.5 };
// de piste per berg: breed, snel, en zonder jager of lange tunnel (daar kan de klauw niet bij)
export const LAATST_PISTES = { sneeuw: 'boost', boer: 'varken', tover: 'snoep', ijs: 'pinguin', woestijn: 'duin', zwart: 'schans', kermis: 'water', wereld: 'viking', dino: 'langnek', ruimte: 'saturn' };
export const isLaatst = (id) => typeof id === 'string' && /^laatst[a-z]{2,8}$/.test(id);
export const laatstId = (piste) => 'laatst' + piste, laatstBerg = (id) => Object.keys(LAATST_PISTES).find((b) => LAATST_PISTES[b] === id.slice(6));
export const greepOp = (k, n = LAATST.N) => LAATST.EERST + k * LAATST.ELKE * Math.min(1, (LAATST.N - 2) / Math.max(1, n - 2)) + (k === n - 2 ? LAATST.FINALE : 0);   // op welke tel de k-de greep valt (vanaf GO). Een vol huis in een kamer: vlugger na elkaar, zo is het altijd rond op tijd

const klem = (x, a, b) => Math.max(a, Math.min(b, x));
export function laatstInit(R) {
  R.laatst = { k: 0, n: R.racers.length, over: LAATST.EERST, wie: null, klaar: false, auth: true, rij: [], win: null };
  for (const r of R.racers) { r.weg = 0; r.greepT = 0; r.wegT = 0; }
  // wie van de computer-sleeën wanneer aan de beurt is: de traagste eerst, met een beetje toeval
  const b = R.racers.filter((r) => r.ai).map((r) => [r.ai.q + (Math.random() - 0.5) * 0.35, r]).sort((x, y) => x[0] - y[0]); b.forEach(([, r], i) => { r.ai.beurt = i; r.ai.plek = Math.random(); });
}
export const nogIn = (R) => R.racers.filter((r) => !r.weg && !(r.remote && !r.bot && (R.t || 0) - (R.t0 || 0) > 5 && (r.mode === 'grid' || r.age > 4)));   // wie later in de kamer kwam of wegviel, telt niet mee
// iemand wordt gegrepen. Online roept elk toestel dit op als het bericht van de starter binnenkomt
export function grijp(R, r) {
  const L = R.laatst; if (!L || L.klaar || r.weg) return false;
  r.weg = ++L.k; r.wegT = Math.max(0, (R.t || 0) - (R.t0 || 0)); L.rij.push(r); r.item = null; r.itemN = 0; r.storm = 0;
  if (!r.remote) { r.mode = 'greep'; r.greepT = 0; r.lost = null; r.hitch = null; r.rail = null; r.av = null; r.sliding = r.boosting = r.air = false; r.boost = r.vuur = r.wob = 0; r.spin = 0; }
  if (r === R.player) r.ev.push('gegrepen'); else if (!R.player.weg) R.player.ev.push('greep');
  const nog = nogIn(R); if (nog.length <= 1) { L.klaar = true; L.eind = r.wegT; L.win = nog[0] || null; if (L.win === R.player) R.player.ev.push('laatst'); } else if (nog.length === 2 && !R.player.weg) R.player.ev.push('finale');
  return true;
}
// elke stap: aftellen, wie is de laatste, en op nul grijpen (alleen het toestel dat beslist)
export function laatstStap(R, dt, W) {
  const L = R.laatst; if (!L) return; const t = (R.t || 0) - (R.t0 || 0), pl = R.player;
  for (const r of R.racers) if (r.mode === 'greep' && !r.remote) hang(R, r, dt, W);
  if (L.klaar || pl.mode === 'grid') return;
  const nog = nogIn(R), was = L.over; L.over = greepOp(L.k, L.n) - t; let wie = null; for (const r of nog) if (!wie || r.prog < wie.prog - (r === L.wie || wie !== L.wie ? 0 : 0.6)) wie = r;
  if (wie !== L.wie) { if (L.wie === pl && wie && L.over < 1.6 && L.over > 0 && !pl.weg) pl.ev.push('nipt'); if (wie === pl && L.over < LAATST.WENK && was < LAATST.WENK) pl.ev.push('gevaar'); L.wie = wie; }
  if (L.over < LAATST.WENK && was >= LAATST.WENK && wie === pl) pl.ev.push('gevaar');
  if (L.over > 0 && L.over < 3 && Math.ceil(L.over) !== Math.ceil(was)) pl.ev.push(wie === pl ? 'alarm' : 'klauwtik');
  if (L.over <= 0 && L.auth && wie) grijp(R, wie);
}
// in de klauw: omhoog, over het hele veld heen naar voren, en dan de wolken in. Jij blijft hangen, een eindje achter wie er nog rijdt: zo zie je van bovenaf wie de volgende is
function hang(R, r, dt, W) {
  r.greepT += dt; const u = r.greepT, kop = nogIn(R).reduce((m, x) => Math.max(m, x.prog), 0) || r.prog, vk = nogIn(R).reduce((m, x) => (x.prog === kop ? x.v : m), 20), staart = nogIn(R).reduce((m, x) => Math.min(m, x.prog), 1e9);
  const doelV = u < 0.35 ? Math.min(r.v, 12) : r.isPlayer ? klem(vk + (Math.min(staart - 16, kop - 24) - r.prog) * 0.7, 6, 58) : vk + 30; r.v += (doelV - r.v) * (1 - Math.exp(-3.2 * dt));
  const P = W.paths[r.path]; r.s += r.v * dt; if (r.path === 1 && r.s >= W.short.len) { r.path = 0; r.s = W.sB + (r.s - W.short.len); r.d += W.dB0; }
  if (r.path === 0 && r.s > W.main.len - 8) { r.s = W.main.len - 8; r.v = 0; }
  const F = W.greepF || (W.greepF = {}); P.at(Math.min(r.s, P.len - 1), F); r.vd = 0; r.d += ((F.wl + F.wr) / 2 - r.d) * (1 - Math.exp(-0.8 * dt));
  const laag = (W.caves || []).some((c) => (c.path || 0) === r.path && r.s > c.s0 - 30 && r.s < c.s1 + 6) || (W.hal || []).some((c) => r.s > c.s0 - 30 && r.s < c.s1 + 6), top = laag ? 3.4 : LAATST.HOOG + Math.sin(u * 1.7) * 0.5;
  if (u > 0.2) r.h += (top - r.h) * (1 - Math.exp(-(r.h > top ? 6 : 2.4) * dt));
  if (!r.isPlayer && u > 3.2) { r.h += (u - 3.2) * 60 * dt + 12 * dt; if (u > 5) { r.mode = 'weg'; r.h = 900; r.v = 0; } }
  r.prog = r.path === 0 ? r.s : W.sA + r.s / W.short.len * (W.sB - W.sA); r.footL = r.footR = false; r.braking = false; r.time += 0;
}
// het tempo van een computer-slee. Wie aan de beurt is, hangt achter de laatste mens (jij dus): in het begin ruim, later vlak op je hielen, en in de laatste tellen zet
// hij nog eens aan. Rijd je hem per ongeluk achterna, dan wacht hij een beetje, maar niet genoeg voor wie valt vlak voor de greep. De rest rijdt om je heen en voor je.
const RUIM = [34, 30, 26, 21, 16, 12, 0];
export function laatstTempo(R, r, lo, hi, live, lv) {
  if (r.ai.beurt == null) { r.ai.beurt = R.racers.indexOf(r); r.ai.plek = Math.random(); }   // in een kamer overgenomen van een ander toestel
  const L = R.laatst, alle = nogIn(R), laagst = alle.reduce((m, x) => (x.ai ? Math.min(m, x.ai.beurt) : m), 99), n = r.ai.beurt - laagst;
  if (!live) return lv.spd * (0.95 + 0.012 * r.ai.beurt);
  if (alle.length === 2) return lv.spd * (L.over < 4.5 ? 0.985 : 1 - 0.34 * klem((r.prog - lo + 1) / 50, -0.3, 1));   // de finale: man tegen man, en op het eind rijdt hij voluit
  if (n === 0) { const e = (r.prog - lo + RUIM[Math.min(6, L.k)] - (L.over < 4 && L.k > 2 ? 6 : 0)) / 50; return lv.spd * (1 - 0.42 * klem(e, -0.25, 1)); }
  const plek = lo + 6 + (n - 1) * 9 + r.ai.plek * 10 + (hi - lo) * r.ai.plek; return lv.spd * (0.995 + 0.006 * n) * (1 - 0.24 * klem((r.prog - plek) / 60, -0.4, 1));
}
// punten zoals in een race; hoe vaak won je hier al (op dit toestel)
const SLEUTEL = 'sleerace.laatst';
export const laatstLees = () => { try { return JSON.parse(localStorage.getItem(SLEUTEL)) || {}; } catch (e) { return {}; } };
export function laatstKlaar(id, plaats) {   // { w: keer gewonnen, b: beste plaats, r: reeks } per piste
  const o = laatstLees(), q = o[id] || { w: 0, b: 99 }, eerste = plaats === 1 && !q.w, beter = plaats < q.b; if (plaats === 1) q.w++; q.b = Math.min(q.b, plaats); o[id] = q; o.reeks = plaats === 1 ? (o.reeks || 0) + 1 : 0; o.top = Math.max(o.top || 0, o.reeks);
  try { localStorage.setItem(SLEUTEL, JSON.stringify(o)); } catch (e) { /* geen opslag */ } return { ...q, eerste, beter, reeks: o.reeks };
}
export const laatstBergen = () => Object.entries(laatstLees()).filter(([k, q]) => isLaatst(k) && q && q.w > 0).length;   // op hoeveel bergen je al won
