// De tekenvellen van de IJsbeer (wereld-ijsbeer.js): een pad van sneeuw met pootafdrukken, blauw ijs waar de vissen onderdoor zwemmen, een plein met een grote berenpoot, de blokken van de iglo's,
// en in de verte pakijs tot aan de einder, met ijsbergen in de vorm van slapende beren onder het noorderlicht.
import { toeval } from './wereldhulp.js';
import { uitzicht, mist, sn } from './uitzicht.js';

const PI = Math.PI, TAU = 2 * PI, klem = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const midden = (g, w, t) => { for (const dx of [0, w]) { g.save(); g.translate(dx, 0); t(w / 16); g.restore(); } };
// teken iets dat over de rand van de tegel loopt ook aan de andere kant
const over = (w, h, x, y, R, t) => { for (const dx of [0, w, -w]) for (const dy of [0, h, -h]) if (x + dx > -R && x + dx < w + R && y + dy > -R && y + dy < h + R) t(x + dx, y + dy); };

// ---------- de weg ----------
// een pootafdruk van B pixels breed, tenen naar boven
const poot = (g, x, y, B, draai, k, rand) => {
  g.save(); g.translate(x, y); g.rotate(draai); const vorm = (d) => { g.beginPath(); g.moveTo(-B * 0.46, d); g.bezierCurveTo(-B * 0.5, B * 0.42 + d, -B * 0.16, B * 0.36 + d, 0, B * 0.36 + d); g.bezierCurveTo(B * 0.16, B * 0.36 + d, B * 0.5, B * 0.42 + d, B * 0.46, d); g.bezierCurveTo(B * 0.42, -B * 0.3 + d, -B * 0.42, -B * 0.3 + d, -B * 0.46, d); g.fill(); for (const [a, b, r] of [[-0.42, -0.36, 0.11], [-0.15, -0.5, 0.13], [0.15, -0.5, 0.13], [0.42, -0.36, 0.11]]) { g.beginPath(); g.ellipse(a * B, b * B + d, r * B, r * B * 1.3, a * 0.6, 0, TAU); g.fill(); } };
  g.fillStyle = rand; vorm(B * 0.09); g.fillStyle = k; vorm(0); g.restore();
};
const sneeuwgrond = (g, w, h, zaad, a = '#edf3fe') => {
  const r = toeval(zaad); g.fillStyle = a; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h, R = (0.8 + r() * 2.2) * w / 16, k = i % 2 ? '188,208,246' : '255,255,255'; over(w, h, x, y, R, (X, Y) => { const z = g.createRadialGradient(X, Y, 0, X, Y, R); z.addColorStop(0, `rgba(${k},0.42)`); z.addColorStop(1, `rgba(${k},0)`); g.fillStyle = z; g.fillRect(X - R, Y - R, 2 * R, 2 * R); }); }
  // windribbels: korte, licht gebogen lijnen dwars
  for (let i = 0; i < 230; i++) { const x = r() * w, y = r() * h, L = 26 + r() * 70; g.strokeStyle = i % 3 ? 'rgba(150,178,232,0.34)' : 'rgba(255,255,255,0.85)'; g.lineWidth = 2.4 + r() * 2.4; g.lineCap = 'round'; over(w, h, x, y, 100, (X, Y) => { g.beginPath(); g.moveTo(X - L / 2, Y); g.quadraticCurveTo(X, Y - 7 - L * 0.08, X + L / 2, Y); g.stroke(); }); }
  // sporen van sleeën
  for (let i = 0; i < 4; i++) { const x = (i + 0.2 + r() * 0.6) * w / 4, a = (0.2 + r() * 0.4) * w / 16, f = r() * 6; for (const d of [-0.3, 0.3]) for (const [q, k, b] of [[0, 'rgba(126,158,224,0.5)', 6], [4, 'rgba(255,255,255,0.8)', 2.4]]) { g.strokeStyle = k; g.lineWidth = b; g.beginPath(); for (let y = -8; y <= h + 8; y += 16) g.lineTo(x + d * w / 16 + q + Math.sin(y / h * TAU + f) * a, y); g.stroke(); } }
};
export const sneeuwpad = (g, w, h) => {
  sneeuwgrond(g, w, h, 31); const m = w / 16;
  // mama's grote poten links, en de kleintjes van haar jong die er kriskras doorheen lopen
  for (let i = 0; i < 6; i++) { const y = (i + 0.5) * h / 6, u = y / h * TAU, x = 4.1 * m + Math.sin(u) * 0.7 * m + (i % 2 ? 0.52 : -0.52) * m; poot(g, x, y, 0.92 * m, Math.cos(u) * -0.2, 'rgba(92,128,208,0.72)', 'rgba(255,255,255,0.9)'); }
  for (let i = 0; i < 14; i++) { const y = (i + 0.5) * h / 14, u = y / h * TAU, x = 11.2 * m + Math.sin(u * 2 + 1) * 1.7 * m + (i % 2 ? 0.22 : -0.22) * m; poot(g, x, y, 0.42 * m, Math.cos(u * 2 + 1) * -0.6, 'rgba(100,136,214,0.7)', 'rgba(255,255,255,0.9)'); }
};
// het plein bij de start en de finish: een baan van turkoois ijs langs de rand, en om de acht meter een grote berenpoot
export const pleinvloer = (g, w, h) => {
  sneeuwgrond(g, w, h, 47); midden(g, w, (m) => {
    for (const s of [-1, 1]) { const x = s * 6.0 * m; g.fillStyle = '#ffffff'; g.fillRect(x - 0.56 * m, 0, 1.12 * m, h); g.fillStyle = '#4cc4dc'; g.fillRect(x - 0.42 * m, 0, 0.84 * m, h); g.fillStyle = 'rgba(190,246,255,0.7)'; g.fillRect(x - 0.42 * m, 0, 0.14 * m, h); for (let i = 0; i < 16; i++) poot(g, x + (i % 2 ? 0.1 : -0.1) * m, (i + 0.5) * h / 16, 0.44 * m, 0, '#ffffff', 'rgba(20,110,150,0.4)'); }
    for (const y of [h * 0.25, h * 0.75]) { g.fillStyle = 'rgba(120,150,220,0.4)'; g.beginPath(); g.arc(0, y + 0.1 * m, 2.5 * m, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, y, 2.45 * m, 0, TAU); g.fill(); g.fillStyle = '#3fb8d6'; g.beginPath(); g.arc(0, y, 2.2 * m, 0, TAU); g.fill(); const z = g.createRadialGradient(-0.6 * m, y - 0.7 * m, 0, 0, y, 2.1 * m); z.addColorStop(0, '#9aeef6'); z.addColorStop(1, '#4cc8e0'); g.fillStyle = z; g.beginPath(); g.arc(0, y, 2.0 * m, 0, TAU); g.fill(); poot(g, 0, y + 0.2 * m, 2.5 * m, 0, '#ffffff', 'rgba(14,96,146,0.55)'); }
  });
};
// helder ijs: scheuren, luchtbellen, en vissen die eronder zwemmen
export const ijsvloer = (g, w, h) => {
  const r = toeval(53), z0 = g.createLinearGradient(0, 0, w, 0); for (const [a, k] of [[0, '#4fb4dc'], [0.25, '#7fd4ec'], [0.5, '#5cc0e2'], [0.75, '#8fdcf0'], [1, '#4fb4dc']]) z0.addColorStop(a, k); g.fillStyle = z0; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, R = (1 + r() * 2.4) * w / 16, k = i % 3 ? '30,110,180' : '200,250,255'; over(w, h, x, y, R, (X, Y) => { const z = g.createRadialGradient(X, Y, 0, X, Y, R); z.addColorStop(0, `rgba(${k},0.34)`); z.addColorStop(1, `rgba(${k},0)`); g.fillStyle = z; g.fillRect(X - R, Y - R, 2 * R, 2 * R); }); }
  // vissen in de diepte
  const vis = (x, y, L, a, k) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = k; g.beginPath(); g.ellipse(0, 0, L * 0.5, L * 0.2, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-L * 0.4, 0); g.lineTo(-L * 0.76, -L * 0.22); g.lineTo(-L * 0.66, 0); g.lineTo(-L * 0.76, L * 0.22); g.closePath(); g.fill(); g.beginPath(); g.moveTo(L * 0.1, -L * 0.17); g.lineTo(-L * 0.14, -L * 0.34); g.lineTo(-L * 0.18, -L * 0.14); g.closePath(); g.fill(); g.restore(); };
  for (let i = 0; i < 15; i++) { const x = r() * w, y = r() * h, L = 60 + r() * 60, a = -PI / 2 + (r() - 0.5) * 1.5, k = i % 5 === 0 ? 'rgba(255,150,90,0.62)' : 'rgba(18,74,150,0.5)'; over(w, h, x, y, 130, (X, Y) => vis(X, Y, L, a, k)); }
  // luchtbellen: trosjes witte schijfjes onder elkaar
  for (let i = 0; i < 24; i++) { const x = r() * w, y = r() * h; for (let k = 0; k < 6; k++) { const a = r() * 6, d = r() * 26, R = 4 + r() * 8; over(w, h, x + Math.cos(a) * d, y + Math.sin(a) * d, 40, (X, Y) => { g.fillStyle = 'rgba(236,253,255,0.5)'; g.beginPath(); g.ellipse(X, Y, R, R * 0.8, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 1.6; g.stroke(); }); } }
  // scheuren met zijtakken, wit bovenaan en blauw ernaast
  const scheur = (x, y, a, n, b) => { const p = [[x, y]]; for (let i = 0; i < n; i++) { a += (r() - 0.5) * 0.9; const L = 26 + r() * 44; x += Math.cos(a) * L; y += Math.sin(a) * L; p.push([x, y]); if (b > 2.4 && r() < 0.22) scheur(x, y, a + (r() < 0.5 ? 0.9 : -0.9), 3 + Math.floor(r() * 3), b * 0.55); } for (const [d, k, q] of [[b * 1.1, 'rgba(24,92,160,0.4)', b * 1.6], [0, 'rgba(255,255,255,0.92)', b]]) { g.strokeStyle = k; g.lineWidth = q; g.lineJoin = 'round'; for (const dx of [0, w, -w]) for (const dy of [0, h, -h]) { g.beginPath(); for (const [X, Y] of p) g.lineTo(X + dx + d, Y + dy + d); g.stroke(); } } };
  for (let i = 0; i < 8; i++) scheur(r() * w, r() * h, r() * TAU, 9 + Math.floor(r() * 6), 3 + r() * 3.5);
  // krassen van sleeën en wat rijp
  for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, L = 90 + r() * 220; g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 1.6; over(w, h, x, y, 330, (X, Y) => { g.beginPath(); g.moveTo(X, Y); g.lineTo(X + (r() - 0.5) * 10, Y - L); g.stroke(); }); }
  for (let i = 0; i < 9; i++) { const x = r() * w, y = r() * h, d = r() * 3, P = Array.from({ length: 9 }, () => [r(), r(), r()]); over(w, h, x, y, 170, (X, Y) => { for (const [a, b, c] of P) { const R = 16 + c * 34, px = X + (a - 0.5) * 190 * Math.cos(d) - (b - 0.5) * 50 * Math.sin(d), py = Y + (a - 0.5) * 190 * Math.sin(d) + (b - 0.5) * 50 * Math.cos(d), z = g.createRadialGradient(px, py, 0, px, py, R); z.addColorStop(0, 'rgba(244,252,255,0.5)'); z.addColorStop(1, 'rgba(244,252,255,0)'); g.fillStyle = z; g.fillRect(px - R, py - R, 2 * R, 2 * R); } }); }
};

// ---------- iglo's ----------
// de blokken van een iglo, rondom (breedte) en van onder naar boven. licht = alleen de gloed die door de naden schijnt
export const igloblok = (licht = false) => (g, w, h) => {
  const r = toeval(71), R = 7; g.fillStyle = licht ? '#000000' : '#7cbce0'; g.fillRect(0, 0, w, h);
  for (let j = 0; j < R; j++) { const y1 = h - j * h / R, y0 = y1 - h / R, n = 16, dx = (j % 2) * 0.5; for (let i = -1; i < n; i++) { const x0 = (i + dx) * w / n, q = 2.6, v = r(); if (licht) { continue; } g.fillStyle = ['#f6fbff', '#e6f3fd', '#ffffff', '#dcedfa'][Math.floor(v * 4)]; g.beginPath(); g.roundRect(x0 + q, y0 + q, w / n - 2 * q, h / R - 2 * q, 6); g.fill(); g.fillStyle = 'rgba(140,186,226,0.45)'; g.fillRect(x0 + q + 3, y1 - q - 5, w / n - 2 * q - 6, 4); } }
  if (!licht) return; g.strokeStyle = '#ff9a3a'; g.lineWidth = 5; for (let j = 0; j <= R; j++) { const y = h - j * h / R; g.globalAlpha = Math.max(0.12, 1 - j / R * 0.8); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let i = 0; i <= 16; i++) { const x = (i + (j % 2) * 0.5) * w / 16; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h / R); g.stroke(); } } g.globalAlpha = 1; const z = g.createLinearGradient(0, h, 0, 0); z.addColorStop(0, 'rgba(255,140,50,0.34)'); z.addColorStop(0.7, 'rgba(255,120,60,0.06)'); z.addColorStop(1, 'rgba(255,120,60,0)'); g.fillStyle = z; g.fillRect(0, 0, w, h);
};
// de gang door de iglo's: blokken ijs met warm licht van boven, en tekeningen van beren, vissen en walvissen op de wand
export const iglowand = (g, w, h) => {
  const r = toeval(83), n = 12, R = 4; g.fillStyle = '#5aa6d2'; g.fillRect(0, 0, w, h);
  for (let j = -1; j <= R; j++) for (let i = 0; i < n; i++) { const x0 = i * w / n, y0 = (j + (i % 2) * 0.5) * h / R, u = Math.abs((i + 0.5) / n - 0.5) * 2, warm = 1 - u, v = 0.94 + r() * 0.08, k = [[196, 232, 250], [255, 226, 178]], c = k[0].map((a, q) => Math.min(255, (a + (k[1][q] - a) * warm ** 1.4) * v) | 0); g.fillStyle = `rgb(${c})`; g.beginPath(); g.roundRect(x0 + 2, y0 + 2, w / n - 4, h / R - 4, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(x0 + 5, y0 + 4, w / n - 10, 5); }
  const wand = (x, d, t) => { g.save(); g.translate(x * w, h / 2); g.rotate(d); t(); g.restore(); }, k = '#2a6fb4', dik = () => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = k; g.lineWidth = 6; };
  // links een grote beer met een kleintje, rechts vissen en een walvis
  wand(0.2, PI / 2, () => { g.fillStyle = k; g.beginPath(); g.ellipse(-14, -6, 44, 22, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(36, -22, 17, 14, 0.2, 0, TAU); g.fill(); g.beginPath(); g.ellipse(52, -17, 10, 7, 0.2, 0, TAU); g.fill(); g.beginPath(); g.arc(28, -35, 6, 0, TAU); g.fill(); for (const x of [-46, -26, 6, 24]) { g.beginPath(); g.roundRect(x - 7, 4, 14, 26, 6); g.fill(); } g.beginPath(); g.ellipse(86, 14, 18, 10, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(104, 6, 8, 0, TAU); g.fill(); for (const x of [74, 84, 95]) g.fillRect(x - 3, 18, 6, 12); g.fillStyle = '#eaf8ff'; g.beginPath(); g.arc(42, -25, 2.6, 0, TAU); g.fill(); });
  wand(0.8, -PI / 2, () => { g.fillStyle = k; g.beginPath(); g.moveTo(-74, -4); g.bezierCurveTo(-60, -36, 0, -34, 30, -8); g.lineTo(58, -26); g.lineTo(52, -4); g.lineTo(60, 14); g.lineTo(30, 4); g.bezierCurveTo(0, 22, -66, 22, -74, -4); g.fill(); g.fillStyle = '#eaf8ff'; g.beginPath(); g.arc(-52, -6, 3.4, 0, TAU); g.fill(); dik(); g.beginPath(); g.moveTo(-40, -32); g.quadraticCurveTo(-46, -54, -58, -48); g.moveTo(-40, -32); g.quadraticCurveTo(-36, -54, -24, -48); g.stroke(); });
};

// ---------- de verte ----------
const NEVEL = { avond: [226, 170, 206], nacht: [48, 96, 140] };
// een slapende beer: 140 breed, 52 hoog, voet op (0, 0), snuit naar rechts. [licht, midden, schaduw, lijn]
const slaapbeer = (g, [li, mi, sc, ln]) => {
  g.save(); const lijf = () => { g.beginPath(); g.moveTo(-64, 3); g.bezierCurveTo(-76, -26, -52, -52, -20, -51); g.bezierCurveTo(-2, -50, 8, -46, 17, -41); g.bezierCurveTo(24, -45, 32, -44, 37, -39); g.bezierCurveTo(47, -33, 54, -24, 65, -19); g.bezierCurveTo(71, -15, 69, -7, 61, -5); g.lineTo(76, -5); g.bezierCurveTo(83, -5, 83, 3, 76, 3); g.closePath(); };
  g.fillStyle = mi; g.beginPath(); g.arc(27, -43, 7.5, 0, TAU); g.fill(); lijf(); g.fill(); g.save(); lijf(); g.clip(); g.fillStyle = li; g.beginPath(); g.ellipse(-34, -45, 46, 21, -0.12, 0, TAU); g.fill(); g.beginPath(); g.ellipse(35, -39, 17, 9, 0.42, 0, TAU); g.fill(); g.fillStyle = sc; g.beginPath(); g.ellipse(-4, 8, 74, 17, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(16, -42); g.quadraticCurveTo(8, -20, 26, -8); g.lineTo(18, -4); g.quadraticCurveTo(-4, -20, 16, -42); g.fill(); g.restore();
  g.fillStyle = sc; g.beginPath(); g.arc(27.5, -42, 3.8, 0, TAU); g.fill(); g.strokeStyle = ln; g.lineCap = 'round'; g.lineWidth = 1.9; g.beginPath(); g.arc(47, -26, 4.4, 0.1 * PI, 0.9 * PI); g.stroke(); g.lineWidth = 1.2; g.beginPath(); g.arc(-38, -4, 21, PI * 1.12, PI * 1.8); g.stroke(); g.fillStyle = ln; g.beginPath(); g.ellipse(66, -15.5, 4.2, 3.2, 0.2, 0, TAU); g.fill(); g.restore();
};
// een ijsberg van B breed en H hoog: vlakken licht en schaduw, met turkoois onderaan
const ijsberg = (g, B, H, z, [li, mi, sc, tq]) => {
  const r = toeval(z), a = -0.5 * B, p = [[a, 0], [a + B * (0.08 + r() * 0.06), -H * (0.42 + r() * 0.2)], [a + B * (0.26 + r() * 0.08), -H * (0.72 + r() * 0.1)], [a + B * (0.4 + r() * 0.1), -H], [a + B * (0.58 + r() * 0.06), -H * (0.74 + r() * 0.12)], [a + B * (0.78 + r() * 0.06), -H * (0.5 + r() * 0.16)], [-a, 0]];
  g.fillStyle = mi; g.beginPath(); for (const q of p) g.lineTo(...q); g.closePath(); g.fill(); g.fillStyle = li; g.beginPath(); g.moveTo(...p[0]); g.lineTo(...p[1]); g.lineTo(...p[2]); g.lineTo(...p[3]); g.lineTo(p[3][0] - B * 0.05, -H * 0.5); g.lineTo(p[2][0], -H * 0.3); g.lineTo(p[2][0] - B * 0.03, 0); g.closePath(); g.fill(); g.fillStyle = sc; g.beginPath(); g.moveTo(...p[3]); g.lineTo(...p[4]); g.lineTo(p[4][0] + B * 0.04, -H * 0.36); g.lineTo(p[4][0] + B * 0.12, 0); g.lineTo(p[3][0] + B * 0.05, 0); g.lineTo(p[3][0] + B * 0.02, -H * 0.4); g.closePath(); g.fill(); g.fillStyle = tq; g.beginPath(); g.moveTo(a, 0); g.lineTo(a + B * 0.03, -H * 0.14); g.lineTo(-a - B * 0.03, -H * 0.12); g.lineTo(-a, 0); g.closePath(); g.fill();
};
// de einder: een gloed boven het ijs, en ijsbergen waarvan er een paar op slapende beren lijken
export const verte = (nacht) => (g, w, h) => {
  const H = h * 0.894, r = toeval(29), N = NEVEL[nacht ? 'nacht' : 'avond'], sx = 0.6, f = (c, m) => mist(c, m, N);
  { const z = g.createLinearGradient(0, H - h * 0.6, 0, H); z.addColorStop(0, nacht ? 'rgba(40,120,150,0)' : 'rgba(255,150,190,0)'); z.addColorStop(0.7, nacht ? 'rgba(60,170,170,0.4)' : 'rgba(255,150,184,0.55)'); z.addColorStop(1, nacht ? 'rgba(96,206,190,0.6)' : 'rgba(255,196,186,0.95)'); g.fillStyle = z; g.fillRect(0, H - h * 0.6, w, h * 0.6 + 60); }
  const KL = nacht ? [[168, 214, 236], [98, 148, 196], [44, 82, 140], [60, 190, 190], [16, 30, 66]] : [[255, 224, 226], [206, 200, 240], [128, 146, 220], [92, 206, 222], [52, 50, 110]], set = (m) => KL.slice(0, 4).map((c) => f(c, m));
  const rij = (y, n, hoog, m, z0) => { const q = toeval(z0); for (let i = 0; i < n; i++) { const x = (i + 0.2 + q() * 0.6) / n * w, t = hoog * (0.5 + q() * 0.6), B = t * (1.5 + q() * 1.4); for (const dx of [0, w, -w]) { if (x + dx < -B || x + dx > w + B) continue; g.save(); g.translate(x + dx, y); g.scale(sx, 1); ijsberg(g, B, t, i * 7 + z0, set(m)); g.restore(); } } };
  rij(H + 1, 22, h * 0.13, 0.56, 3); rij(H + 3, 13, h * 0.2, 0.32, 41);
  const beer = (u, sc, kant, m) => { for (const dx of [0, w, -w]) { const x = u * w + dx; if (x < -200 || x > w + 200) continue; g.save(); g.translate(x, H + 6); g.scale(sx * sc * kant, sc); const s = set(m); slaapbeer(g, [s[0], s[1], s[2], f(KL[4], m * 0.7)]); g.restore(); } };
  beer(0.13, 2.7, 1, 0.12); beer(0.215, 1.0, -1, 0.06); beer(0.62, 2.2, -1, 0.16); beer(0.87, 1.3, 1, 0.1);
  rij(H + 9, 17, h * 0.07, 0.06, 77); void r;
  // een streep licht op de horizon, en een blauwe rand water
  { const z = g.createLinearGradient(0, H - 6, 0, H + 26); z.addColorStop(0, nacht ? 'rgba(120,240,210,0)' : 'rgba(255,236,220,0)'); z.addColorStop(0.3, nacht ? 'rgba(120,240,210,0.5)' : 'rgba(255,236,220,0.75)'); z.addColorStop(1, f(KL[2], 0.5)); g.fillStyle = z; g.fillRect(0, H - 6, w, 80); }
  g.globalCompositeOperation = 'destination-in'; const e = g.createLinearGradient(0, 0, 0, h); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(0.1, '#000'); e.addColorStop(0.955, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
};
// pakijs van bovenaf: schotsen met open water ertussen, waar het noorderlicht in spiegelt; dorpjes van iglo's en staarten van walvissen
export const pakijs = (nacht) => {
  const N = NEVEL[nacht ? 'nacht' : 'avond'], r = toeval(97), T = 64, J = new Float32Array(T * T * 3), C = 64; for (let i = 0; i < J.length; i++) J[i] = r();
  const W0 = nacht ? [8, 30, 72] : [26, 78, 146], GL = nacht ? [60, 230, 160] : [92, 236, 190], IJ = nacht ? [132, 176, 214] : [236, 232, 252], ROZE = nacht ? [120, 150, 210] : [255, 206, 222], TQ = nacht ? [58, 170, 180] : [96, 206, 224], DORP = Array.from({ length: 7 }, (_, i) => { const a = (i + 0.2 + r() * 0.6) / 7 * TAU, d = 330 + r() * 420; return [Math.sin(a) * d, Math.cos(a) * d, a, d]; });
  // wat per vak, per kolom of per rij gelijk blijft, wordt onthouden: dat scheelt meer dan de helft van de tekentijd
  const PX = new Float64Array(9), PZ = new Float64Array(9), PI9 = new Int32Array(9), SP = new Float32Array(8192).fill(-1); let vx = -1, vz = -1, rij = -1, dorp = [];
  const kleur = (x, z, fr, fa, u, si, co, i, j) => {
    const X = x / C + 640, Z = z / C + 640, ix = X | 0, iz = Z | 0; let a1 = 9, a2 = 9, n1 = 0;
    if (j !== rij) { rij = j; const R = Math.hypot(x, z); dorp = DORP.filter((D) => Math.abs(D[3] - R) < 62); }
    if (ix !== vx || iz !== vz) { vx = ix; vz = iz; let n = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++, n++) { const q = ((((iz + b) & 63) << 6) | ((ix + a) & 63)) * 3; PX[n] = ix + a + J[q]; PZ[n] = iz + b + J[q + 1]; PI9[n] = q; } }
    for (let n = 0; n < 9; n++) { const dx = PX[n] - X, dz = PZ[n] - Z, d = dx * dx + dz * dz; if (d < a1) { a2 = a1; a1 = d; n1 = n; } else if (d < a2) a2 = d; }
    const f = fr > fa ? fr : fa, rand = (Math.sqrt(a2) - Math.sqrt(a1)) * 0.5 * C, hs = J[PI9[n1] + 2], dr = rand - 1.6 - 5 * hs, k = hs > 0.17 ? klem(dr / (f > 3 ? f : 3) + 0.5) : 0; let R = 0, G = 0, B = 0;
    if (k < 1) { let sp = SP[i]; if (sp < 0) sp = SP[i] = 0.5 + 0.5 * Math.sin(si * 7 + co * 3 + 0.6); const rim = f < 7 ? 0.78 + 0.2 * sn(z * 0.27 + 2.6 * sn(x * 0.045)) * sn(x * 0.16 + 2.1 * sn(z * 0.06)) : 0.78, gl = sp * sp * rim * 0.62; R = W0[0] + (GL[0] - W0[0]) * gl; G = W0[1] + (GL[1] - W0[1]) * gl; B = W0[2] + (GL[2] - W0[2]) * gl; }
    if (k > 0) { const n = 0.5 + 0.5 * sn(x * 0.031 + 1.6 * sn(z * 0.023 + hs * 9)), l = 0.86 + 0.14 * hs + 0.05 * n, w = n * 0.75, e = klem(1 - dr / 5) * 0.75; let a = (IJ[0] + (ROZE[0] - IJ[0]) * w) * l, b = (IJ[1] + (ROZE[1] - IJ[1]) * w) * l, c = (IJ[2] + (ROZE[2] - IJ[2]) * w) * l; a += (TQ[0] - a) * e; b += (TQ[1] - b) * e; c += (TQ[2] - c) * e; R += (a - R) * k; G += (b - G) * k; B += (c - B) * k; }
    for (const D of dorp) { const dx = x - D[0], dz = z - D[1], d = dx * dx + dz * dz; if (d < 3600) { const q = (1 - d / 3600) ** 2 * 0.6; R += (255 - R) * q; G += (176 - G) * q; B += (110 - B) * q; } }
    u[0] = R; u[1] = G; u[2] = B;
  };
  const KL = nacht ? [[176, 220, 240], [104, 154, 200], [48, 88, 146], [60, 190, 190]] : [[255, 226, 230], [210, 206, 242], [134, 154, 224], [92, 206, 222]], L = nacht ? [16, 30, 66] : [52, 50, 110], dingen = [];
  for (const [x, z, a, d] of DORP) for (let i = 0; i < 6; i++) { const X = x + (r() - 0.5) * 60, Z = z + (r() - 0.5) * 60, R = 4 + r() * 3.4; dingen.push([Math.atan2(X, Z), Math.hypot(X, Z), (g, m) => { g.fillStyle = mist(KL[1], m, N); g.beginPath(); g.arc(0, 0, R, PI, TAU); g.fill(); g.fillStyle = mist(KL[0], m, N); g.beginPath(); g.ellipse(-R * 0.2, -R * 0.42, R * 0.7, R * 0.5, -0.4, 0, TAU); g.fill(); g.fillStyle = '#ffb04a'; g.beginPath(); g.arc(R * 0.1, 0, R * 0.36, PI, TAU); g.fill(); const q = g.createRadialGradient(R * 0.1, -1, 0, R * 0.1, -1, R * 1.3); q.addColorStop(0, 'rgba(255,190,100,0.5)'); q.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = q; g.fillRect(-R * 1.4, -R * 1.5, R * 3, R * 2); }]); void a; void d; }
  for (let i = 0; i < 46; i++) { const a = (i + r() * 0.8) / 46 * TAU, d = 420 + r() * r() * 2100, B = 34 + r() * 60, H = 16 + r() * 34, z = i * 5 + 2; dingen.push([a, d, (g, m) => { g.fillStyle = `rgba(${nacht ? '20,60,110' : '40,90,170'},${0.35 * (1 - m)})`; g.beginPath(); g.ellipse(0, 2, B * 0.6, 3.4, 0, 0, TAU); g.fill(); ijsberg(g, B, H, z, KL.map((c) => mist(c, m, N))); }]); }
  for (const [a, d, s, k] of [[0.35, 760, 0.9, 1], [2.1, 640, 0.75, -1], [3.7, 900, 1.05, 1], [5.2, 700, 0.8, -1]]) dingen.push([a, d, (g, m) => { g.save(); g.scale(s * k, s); slaapbeer(g, [...KL.slice(0, 3).map((c) => mist(c, m, N)), mist(L, m * 0.7, N)]); g.restore(); }]);
  // staarten van walvissen, met druppels
  for (let i = 0; i < 9; i++) { const a = (i + r()) / 9 * TAU, d = 260 + r() * 420, s = 0.8 + r() * 0.6; dingen.push([a, d, (g, m) => { g.save(); g.scale(s, s); g.fillStyle = mist(nacht ? [20, 44, 92] : [44, 72, 142], m, N); g.beginPath(); g.moveTo(-1.6, 1); g.quadraticCurveTo(-1.4, -6, -0.8, -8); g.bezierCurveTo(-5, -9, -9, -12, -10, -15); g.bezierCurveTo(-6, -15.4, -2, -14, 0, -11); g.bezierCurveTo(2, -14, 6, -15.4, 10, -15); g.bezierCurveTo(9, -12, 5, -9, 0.8, -8); g.quadraticCurveTo(1.4, -6, 1.6, 1); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(0, 1, 5, 0.9, 0, 0, TAU); g.fill(); g.restore(); }]); }
  return uitzicht({ H: 118, nevel: N, ver: 2700, macht: 1.15 }, kleur, dingen);
};
// het donkere water in de scheur waar je overheen springt: schuim langs de randen, en groen licht in de golven
export const scheurwater = (nacht) => (g, w, h) => {
  const r = toeval(19); g.fillStyle = nacht ? '#0c2c60' : '#18549e'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { const x = r() * w, y = r() * h, R = 40 + r() * 120, k = nacht ? ['24,110,130', '6,20,60'][i % 2] : ['36,150,176', '14,52,130'][i % 2]; over(w, h, x, y, R, (X, Y) => { const z = g.createRadialGradient(X, Y, 0, X, Y, R); z.addColorStop(0, `rgba(${k},0.6)`); z.addColorStop(1, `rgba(${k},0)`); g.fillStyle = z; g.fillRect(X - R, Y - R, 2 * R, 2 * R); }); }
  // golven: korte bogen in groen, roze en wit, als de spiegel van de lucht
  g.lineCap = 'round'; for (let i = 0; i < 420; i++) { const x = r() * w, y = r() * h, L = 14 + r() * 40; g.strokeStyle = ['rgba(110,240,205,0.5)', 'rgba(120,200,240,0.55)', 'rgba(255,196,228,0.5)', 'rgba(10,34,96,0.5)', 'rgba(240,252,255,0.7)'][i % 5]; g.lineWidth = 2 + r() * 4; over(w, h, x, y, 60, (X, Y) => { g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + L / 2, Y - 9, X + L, Y); g.stroke(); }); }
  for (const y of [0, h]) for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(240,252,255,0.8)'; g.beginPath(); g.ellipse(r() * w, y + (r() - 0.5) * 40, 8 + r() * 20, 6 + r() * 12, 0, 0, TAU); g.fill(); }
};
