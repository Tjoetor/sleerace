// Tricks in de lucht (23 dec, "Eén pad met sterren" deel 3). Tik je op of vlak na een schans, dan doet je slee de trick die je koos in Mijn sleeër.
// Tricks open je met kristallen (kristal.js). Ze zijn enkel voor de looks: elke trick geeft dezelfde boost, op hetzelfde moment.
// f(u, T) beschrijft het moment u (0 = vertrek, 1 = klaar), alles in toeren en gezien vanaf de slee (truc3d.js zet het op het beeld):
//   x y z     de slee met het kind erop: kopje over (min = voorover), tol, schroef
//   sx sy sz  alleen de slee      fx fy fz  alleen het kind      op  hoe hoog het kind van de slee komt      pose  een houding uit kid2.js ('' = zitten)
// Op u = 1 staat alles weer recht. duur = seconden, als de sprong lang genoeg is.
const vast = (u) => (u < 0 ? 0 : u > 1 ? 1 : u);
const z = (u) => { u = vast(u); return u * u * (3 - 2 * u); }, tussen = (u, a, b) => z((u - a) / (b - a)), bult = (u) => Math.sin(Math.PI * vast(u));
const plat = (u, a, b) => z(u / a) * (1 - z((u - b) / (1 - b)));   // omhoog tot a, blijven tot b, weer omlaag
export const TRUCS = {
  tol: { duur: 0.7, f: (u, T) => { T.y = z(u); } },
  salto: { duur: 0.75, f: (u, T) => { T.x = -z(u); } },
  schroef: { duur: 0.75, f: (u, T) => { T.z = z(u); } },
  kickflip: { duur: 0.85, f: (u, T) => { T.op = 0.62 * bult(u); T.sz = tussen(u, 0.14, 0.86); T.fy = 0.03 * Math.sin(u * 12); T.pose = u > 0.08 && u < 0.92 ? 'H' : ''; } },
  dubbel: { duur: 0.95, f: (u, T) => { T.y = 2 * z(u); } },
  achter: { duur: 0.8, f: (u, T) => { T.x = z(u); } },
  joepie: { duur: 0.9, f: (u, T) => { const k = plat(u, 0.22, 0.75); T.op = 0.5 * k; T.fz = 0.045 * k * Math.sin(u * 26); T.x = 0.05 * k; T.pose = u > 0.06 && u < 0.94 ? 'H' : ''; } },
  kurk: { duur: 0.9, f: (u, T) => { T.y = z(u); T.z = tussen(u, 0.08, 0.92); } },
  keer: { duur: 1.05, f: (u, T) => { T.y = 0.5 * tussen(u, 0, 0.3) + 0.5 * tussen(u, 0.7, 1); T.pose = u > 0.16 && u < 0.84 ? 'H' : ''; } },
  piro: { duur: 0.95, f: (u, T) => { T.op = 0.42 * bult(u); T.fy = 2 * z(u); T.pose = u > 0.08 && u < 0.92 ? 'H' : ''; } },
  dsalto: { duur: 1.0, f: (u, T) => { T.x = -2 * z(u); } },
  frisbee: { duur: 0.95, f: (u, T) => { T.op = 0.6 * bult(u); T.sy = 2 * z(u); T.pose = u > 0.08 && u < 0.92 ? 'H' : ''; } },
  dschroef: { duur: 1.0, f: (u, T) => { T.z = 2 * z(u); } },
  held: { duur: 1.1, f: (u, T) => { const k = plat(u, 0.24, 0.76); T.op = 0.5 * k; T.fx = -0.24 * k; T.fz = 0.03 * k * Math.sin(u * 14); T.x = 0.03 * k; T.pose = u > 0.1 && u < 0.9 ? 'Y' : ''; } },
  wervel: { duur: 1.05, f: (u, T) => { T.y = 2 * z(u); T.x = -z(u); T.op = 0.3 * bult(u); T.fy = -tussen(u, 0.1, 0.9); T.pose = u > 0.1 && u < 0.9 ? 'X' : ''; } },
};
export const leeg = () => ({ x: 0, y: 0, z: 0, sx: 0, sy: 0, sz: 0, fx: 0, fy: 0, fz: 0, op: 0, pose: '' });
export function trucVul(id, u, T) { T.x = T.y = T.z = T.sx = T.sy = T.sz = T.fx = T.fy = T.fz = T.op = 0; T.pose = ''; (TRUCS[id] || TRUCS.tol).f(vast(u), T); return T; }

// Hoe lang een slee nog in de lucht hangt (s), uit zijn hoogte en snelheid boven de baan. De trick gaat vlugger als de sprong te kort is.
export const nogLucht = (h, vh, g) => (vh + Math.sqrt(Math.max(0, vh * vh + 2 * g * Math.max(0, h)))) / g;
// De klok van een trick op één slee: o.tid (welke), o.tu (hoever). aan = de sim zegt dat er een trick loopt. Geeft terug of er een trick te tekenen is.
export function trucKlok(o, r, dt, g, aan, id) {
  if (!aan) o.tklaar = false;
  if (aan && !o.tid && !o.tklaar) { o.tid = TRUCS[id] ? id : 'tol'; o.tu = 0; }
  if (!o.tid) return false;
  if (r.mode !== 'race') { o.tid = ''; o.tklaar = true; return false; }
  const rest = r.air ? Math.max(0.05, nogLucht(r.h, r.vh || 0, g) - 0.06) : 0.09;   // net geland en nog niet rond: in een wip rechtop
  o.tu += dt * Math.max(1 / TRUCS[o.tid].duur, (1 - o.tu) / rest);
  if (o.tu >= 1) { o.tid = ''; o.tklaar = true; return false; }
  return true;
}
// Computersleeën doen op een grote sprong soms ook iets, enkel voor het oog
const BOT = ['salto', 'schroef', 'tol', 'achter', 'joepie', 'dubbel', 'kickflip', 'kurk'];
export const botTruc = (r, g) => { const k = Math.abs((Number(r.id) || 0) * 31 + Math.round(r.s / 40) * 17); return k % 5 < 2 && nogLucht(r.h, r.vh || 0, g) > 0.85 ? BOT[(k >> 2) % BOT.length] : ''; };
