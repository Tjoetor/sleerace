// Vliegen (23 dec, Andy: "De jumps zijn vaak te ver. Ik spring bijvoorbeeld over de koker om in de onderwaterwereld te geraken").
// Gemeten op alle pistes: een gewone sprong ging 140 m ver, duurde 3,4 s en hing 31 m boven de baan, want een steile val zakt sneller weg dan de slee kan vallen.
// Daarom trekt de baan je nu naar zich toe zodra je hoger zit dan T.airHoog: je vertrekt even hard, maar je duikt mee de val in in plaats van erover te zweven.
// En voor een koker, een grot of een poort zakt een trechter: wie er toch te hoog aankomt, duikt erin.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// hoeveel hoger dan gewoon je op een piste mag hangen (de maan, de schansen): TRACKS[id].hoog
const vrij = (r, W) => r.kanon || W.free || W.arena || (r.vuur > 0 && r.vk === 3);   // een geschoten boog, de trickberg en de vleugels hebben hun eigen vlucht

// zwaartekracht van dit moment (m/s²)
export function zwaarte(W, r, T) {
  const g = T.grav * (W.grav || 1) * (r.zweef ? T.veerGrav : 1); if (vrij(r, W)) return g;
  const k = W.hoog || 1, over = r.h - T.airHoog * k; if (over <= 0) return g;
  return g + T.airTrek / k * (r.zweef ? 0.6 : 1) * over * clamp(1 + (r.vh || 0) / T.airZak, 0, 1);   // zak je al snel genoeg, dan trekt er niets extra: je landt zacht. Een springveer (zweef) draagt je wat verder
}

// waar je onderdoor moet: [baan, van, tot, hoe hoog de slee er hoogstens zit]
const HOOG = { koker: 3, grot: 4.5, poort: 6.5 }, STEIL = 0.22, TRECHTER = 110;
function daken(W) {
  if (W.daken) return W.daken;
  return W.daken = [...(W.tunnels || []).filter((z) => !z.chute).map((z) => [z.path, z.s0, z.s1, z.cave ? HOOG.grot : HOOG.koker]), ...[...(W.portalen || []), ...(W.poorten || [])].map((q) => [0, q.s - 4, q.s + 6, HOOG.poort])];
}
// de hoogste plek waar de slee hier mag zitten, en hoe snel die plek zakt (m per m); null = vrije lucht
export function dak(W, path, s, uit) {
  let h = Infinity, k = 0; for (const [p, a, b, m] of daken(W)) { if (p !== path || s > b || s < a - TRECHTER) continue; const v = Math.max(0, a - s), x = m + v * STEIL; if (x < h) { h = x; k = v > 0 ? STEIL : 0; } }
  if (h === Infinity) return null; uit.h = h; uit.k = k; return uit;
}
const D = {};
// na elke stap in de lucht: wie boven de trechter zit, wordt er vloeiend in getrokken (F = de baan onder de slee)
export function duikIn(W, r, F) {
  if (r.kanon || W.free || W.arena || !dak(W, r.path, r.s, D)) return; const over = r.wy - F.y - D.h; if (over <= 0) return;
  r.wvy = Math.min(r.wvy, -F.sl * r.v - D.k * r.v - over * 4);
}

// De lijn die je slee vanaf nu door de lucht volgt: [[plek, hoogte boven de baan], ...] tot je landt (de munten op een gouden piste hangen erin)
const G = {};
export function vluchtLijn(W, r, T, ver = 260) {
  const P = W.paths[r.path], uit = [], q = { ...r }, dt = 1 / 30, eind = Math.min(P.len - 2, r.s + ver);
  while (q.s < eind) { uit.push([q.s, q.h]); q.s += Math.max(8, q.v) * dt; P.at(q.s, G); q.wy += q.wvy * dt; q.wvy -= zwaarte(W, q, T) * dt; duikIn(W, q, G); const h = q.wy - G.y; q.vh = (h - q.h) / dt; q.h = h; if (h <= 0) break; }
  uit.push([q.s, 0]); return uit;
}
export function hoogOp(lijn, s) { for (let i = 1; i < lijn.length; i++) if (lijn[i][0] >= s) { const [a, b] = [lijn[i - 1], lijn[i]]; return a[1] + (b[1] - a[1]) * clamp((s - a[0]) / Math.max(0.01, b[0] - a[0]), 0, 1); } return 0; }
