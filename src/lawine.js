// Op de hielen (23 dec, Andy: "De lawine is niet leuk meer"). Gemeten: ze hing altijd 30 m achter je (dus je zag en merkte niets), en op de Lawinevlucht kreeg je
// 24 brokken tegen je slee. Nu ademt de afstand: ze heeft een eigen vaart en komt met stoten ("ZE KOMT!") tot vlak achter je. Hoe dichter ze zit, hoe harder haar
// drukgolf je vooruit blaast: wie durft, gaat sneller. Rolt ze over je heen, dan ben je even een sneeuwbal en spuwt ze je vooraan weer uit.
// Dezelfde regels gelden voor alles wat op een piste achter je aan zit (stier, T-rex, golf, ...): W.jager. Het beeld staat in lawine3d.js, dieren3d.js en jagers3d.js.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), F = {};
export const LAW = {
  traag: 2.3,             // zo traag (s) volgt ze jouw tempo: wie botst of remt, ziet ze komen; wie boost, loopt uit
  hard: 26, vlug: 0.3, bij: 15,   // rem je af na een rail of een val (nog altijd sneller dan hard, m/s), dan komt ze vlakbij (bij, m) en zakt haar vaart daar even vlug als de jouwe: anders haalde ze je net in als je beloond werd
  rust: 2.4,              // tussen twee stoten zakt ze zoveel m/s terug
  stoot: 8, duur: 2.2,    // een stoot: zoveel m/s sneller dan jij, zo lang (s)
  om: 5.6, eerst: 3,      // tijd tussen twee stoten, en tot de eerste (s)
  druk: 14, kracht: 1.4,  // de drukgolf: vanaf zoveel meter, zoveel boost per seconde
  slot: 150,              // zoveel meter voor het einde komt de laatste stoot
  sleur: 1.5, sleurV: 17, // ingehaald door sneeuw: zo lang rol je mee (s), zo snel (m/s)
};
export const isSneeuw = (W) => !W.jager;
// je rolt mee als een bal: ingehaald door de lawine, of geraakt door de grote rollende bal die een ander losliet (oorzaak 'rol')
export const meerollen = (r, W) => r.crashCause === 'rol' || (r.crashCause === 'lawine' && isSneeuw(W));
// hoeveel anderen in deze golf bedolven raakten (voor de tekst bij ONTSNAPT!)
export const bedolven = (R, ik) => R.racers.filter((r) => r !== ik && r.avPak === (ik.avI || 0)).length;

export function lawStart(r, s, i, T) { r.av = s - T.avLead; r.avDone = true; r.avI = i; r.avV = r.v; r.avN = LAW.eerst; r.avStoot = 0; r.avMin = T.avLead; r.avSlot = false; r.avDruk = 0; r.avCool = 0; r.ev.push('avalanche'); }

// Een stap van wie achter je aan zit. Geeft true terug als hij je heeft.
export function lawStap(r, dt, W, T) {
  const z = (W.avalanches || [])[r.avI || 0], rocks = r.rocks || (r.rocks = []);   // avI: de hoeveelste achtervolging van deze piste (TR.jachten, TR.lawine)
  if (!z || r.path !== z.path || r.s > z.s1) { r.av = null; rocks.length = 0; if (r.mode === 'race') r.boost = Math.max(r.boost, 0.8); r.ev.push('avEnd'); return false; }
  const k = (z.v ? z.v / 100 : 1) * (z.k || 1) * (r.avPech ? 0.7 : 1), gap = r.s - r.av;   // wie al eens gepakt is, krijgt het wat zachter
  r.avV = (r.avV ?? r.v) + (r.v - (r.avV ?? r.v)) * (1 - Math.exp(-dt / (r.mode === 'race' && r.v < r.avV && r.v > LAW.hard && gap < LAW.bij ? LAW.vlug : LAW.traag)));
  if (r.avStoot > 0) r.avStoot -= dt;
  else if ((r.avN = (r.avN ?? LAW.eerst) - dt) <= 0 || (!r.avSlot && z.s1 - r.s < LAW.slot)) { if (z.s1 - r.s < LAW.slot) r.avSlot = true; r.avStoot = LAW.duur; r.avN = LAW.om * (0.85 + Math.random() * 0.3); if (r.mode === 'race' && gap > 10) r.ev.push('avStoot'); }
  const extra = r.avStoot > 0 ? LAW.stoot * k * clamp((gap - 2) / 7, 0.2, 1) : -LAW.rust;
  r.av = Math.max(r.av + (r.avV + extra) * dt, r.s - T.avGap);
  if (z.all && r.mode === 'crash') r.av = Math.min(r.av, r.s - T.avLead);   // zit ze de hele piste achter je aan, dan wacht ze tijdens een crash: anders ben je na elke fout ook nog gepakt
  if (r.av >= r.s - 1) { r.av = null; rocks.length = 0; r.avPech = 1; r.avPak = r.avI || 0; return r.mode === 'race'; }
  if (r.mode !== 'race') return false;
  r.avMin = Math.min(r.avMin ?? 99, r.s - r.av); r.avDruk -= dt;
  if (gap < LAW.druk) { r.boost = Math.min(1, r.boost + LAW.kracht * dt); if (!(r.avDruk > 0)) { r.ev.push('drukgolf'); r.avDruk = 4.5; } }
  if (isSneeuw(W)) brokken(r, dt, W, T, z, rocks);
  return false;
}
// Sneeuwbrokken: de lawine gooit brokken voor je uit. Je ziet de schaduw waar er een neerkomt (T.avRockFall s vooraf); daarna rolt hij trager
// dan jij en moet je eromheen. Raak = wiebelen en wat vaart kwijt, en dus de lawine dichterbij. De helft mikt op jouw spoor.
function brokken(r, dt, W, T, z, rocks) {
  if (T.avRockEvery > 0 && (r.rockT = (r.rockT ?? 1) - dt) <= 0 && rocks.length < 3) {
    r.rockT = T.avRockEvery * (0.75 + Math.random() * 0.5); const s = r.s + r.v * T.avRockFall + 22 + Math.random() * 8;
    if (s < z.s1 - 6) { W.paths[r.path].at(s, F); const d = Math.random() < 0.5 ? clamp(r.d + (Math.random() - 0.5) * 1.6, F.wl + 1.3, F.wr - 1.3) : F.wl + 1.3 + Math.random() * (F.wr - F.wl - 2.6); rocks.push({ s, d, t: T.avRockFall, v: 10 }); }
  }
  for (let i = rocks.length - 1; i >= 0; i--) {
    const q = rocks[i]; if (q.t > 0) q.t -= dt; else q.s += q.v * dt;
    if (q.t <= 0 && Math.abs(r.s - q.s) < 1.5 && Math.abs(r.d - q.d) < 1.35 && r.h < 1.2 && r.inv <= 0) {
      if (r.shield) { r.shield = false; r.ev.push('block'); } else { r.wob = 0.7; r.v *= 0.86; r.boost *= 0.5; r.ev.push('rock'); }
      rocks.splice(i, 1);
    } else if (r.s > q.s + 10 || q.s > z.s1 + 10) rocks.splice(i, 1);
  }
}
// ingehaald door sneeuw: je rolt mee als een sneeuwbal. Geeft true terug als ze je uitspuwt
export function sleur(r, dt, B, adv) {
  r.crashDur = LAW.sleur; r.v += (LAW.sleurV - r.v) * (1 - Math.exp(-3.5 * dt)); const m = Math.min(2.4, (B.wr - B.wl) * 0.3); r.d += (clamp(r.d, B.wl + m, B.wr - m) - r.d) * (1 - Math.exp(-3 * dt)); adv();
  return r.crashT >= LAW.sleur;
}
