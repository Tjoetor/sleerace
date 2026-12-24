// De tekeningen van de Komeet (24 dec, ronde 4 van stap 8): de hemel, de wegdekken van licht, de stromen van de staart, en de planeten onderweg. De wereld zelf staat in wereld-komeet.js.
import { toeval } from './wereldhulp.js';
import { nevel, aardkaart, rgb, meng } from './wereld-ruimte.js';

const PI = Math.PI, TAU = 2 * PI;
const rond = (x, w, R, f) => { for (const o of [-w, 0, w]) if (x + o > -R && x + o < w + R) f(x + o); };
const gloed = (g, x, y, R, k, a, rx = 1) => { g.save(); g.translate(x, y); g.scale(rx, 1); const z = g.createRadialGradient(0, 0, 0, 0, 0, R); z.addColorStop(0, rgb(k, a)); z.addColorStop(0.35, rgb(k, a * 0.5)); z.addColorStop(0.7, rgb(k, a * 0.14)); z.addColorStop(1, rgb(k, 0)); g.fillStyle = z; g.fillRect(-R, -R, R * 2, R * 2); g.restore(); };

// ---------- de hemel ----------
const HEMEL = {
  avond: { boven: 0x070c34, midden: 0x1a3c98, onder: 0x0c1a5c, wolken: [0x2ad8ff, 0x4a7aff, 0x9a5aff, 0xff6ac0, 0x35ffe0], sterk: 1 },
  goud: { boven: 0x2c1650, midden: 0x9a4478, onder: 0x55265c, wolken: [0xffb04a, 0xff7a6a, 0xffd88a, 0xc86aff, 0xff9ac8], sterk: 0.95 },
  nacht: { boven: 0x040620, midden: 0x10245e, onder: 0x070e36, wolken: [0x1a98c8, 0x3a5ad0, 0x7a3ad0, 0xc84a98, 0x2ac8b0], sterk: 0.8 },
};
// plek = waar op het beeld (0..1) de komeet, de geringde planeet en de zon hangen: daar licht de nevel op
export const hemel = (licht, plek) => (g, w, h) => {
  const H = HEMEL[licht]; nevel({ ...H, zaad: 19, n: 130, breed: 0.27, golf: 0.15 })(g, w, h); g.globalCompositeOperation = 'lighter';
  for (const [u, v, R, k, a] of [[plek[0], 0.47, 0.34, 0x4ac8ff, 0.5], [plek[1], 0.46, 0.3, 0xff9a6a, 0.42], [plek[2], 0.42, 0.26, 0xffc86a, 0.5]]) rond((u % 1 + 1) % 1 * w, w, h * R, (x) => gloed(g, x, h * v, h * R, k, a));
  const r = toeval(52); for (let i = 0; i < 90; i++) { const x = r() * w, y = h * (0.12 + r() * 0.76), R = 2 + r() * 4; gloed(g, x, y, R * 2.4, [0xffffff, 0xbfe8ff, 0xffd8f4, 0xfff0c0][i % 4], 0.5 + r() * 0.5); } g.globalCompositeOperation = 'source-over';
};

// ---------- het wegdek: boven op de tekening is verder op de baan; het midden van de weg ligt op de naad (x = 0), de rand op x = de helft ----------
// een streep licht in de rijrichting, die aan beide einden uitdooft
const streep = (g, w, h, x, y, b, L, k, a) => rond(x, w, b, (X) => { for (const o of [-h, 0, h]) { const Y = y + o; if (Y > h || Y + L < 0) continue; const z = g.createLinearGradient(0, Y, 0, Y + L); z.addColorStop(0, rgb(k, 0)); z.addColorStop(0.25, rgb(k, a)); z.addColorStop(1, rgb(k, 0)); g.fillStyle = z; g.fillRect(X - b / 2, Y, b, L); g.fillRect(X - b / 4, Y + L * 0.06, b / 2, L * 0.7); } });
// een golvende band, van onder naar boven, die op zichzelf aansluit
const band = (g, w, h, x, b, k, a, amp, f) => { g.fillStyle = rgb(k, a); rond(x, w, b + amp, (X) => { g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(X - b / 2 + Math.sin(i / 24 * TAU + f) * amp, i / 24 * h); for (let i = 24; i >= 0; i--) g.lineTo(X + b / 2 + Math.sin(i / 24 * TAU + f + 0.7) * amp, i / 24 * h); g.fill(); }); };
const verloop = (g, w, h, kl) => { const z = g.createLinearGradient(0, 0, w, 0); kl.forEach((k, i) => { const u = i / (kl.length - 1) / 2; z.addColorStop(u, rgb(k)); z.addColorStop(1 - u, rgb(k)); }); g.fillStyle = z; g.fillRect(0, 0, w, h); };
// een korrel ijs met een staartje licht erachter (naar de rijder toe: zo stroomt de staart)
const korrel = (g, w, h, x, y, R, L, k, a) => rond(x, w, R * 2, (X) => { for (const o of [-h, 0, h]) { const Y = y + o; if (Y - R * 2 > h || Y + L < 0) continue; const z = g.createLinearGradient(0, Y, 0, Y + L); z.addColorStop(0, rgb(k, a * 0.7)); z.addColorStop(1, rgb(k, 0)); g.fillStyle = z; g.beginPath(); g.moveTo(X - R * 0.8, Y); g.lineTo(X + R * 0.8, Y); g.lineTo(X, Y + L); g.fill(); g.fillStyle = rgb(0xffffff, a); g.beginPath(); g.arc(X, Y, R, 0, TAU); g.fill(); } });

// de gasstaart: blauw en paars licht. `kl` = van het midden naar de rand, `st` = de kleuren van de strepen
const stroomdek = ({ kl, banden, st, zaad, n = 74, korrels = 120, kk = 0xd8fbff, steen = 0 }) => [(g, w, h) => {
  const r = toeval(zaad); verloop(g, w, h, kl); for (let i = 0; i < 15; i++) band(g, w, h, r() * w, 30 + r() * 80, banden[i % banden.length], 0.12 + r() * 0.14, 10 + r() * 26, r() * TAU);
  for (let i = 0; i < n; i++) streep(g, w, h, r() * w, r() * h, 3 + r() * r() * 22, h * (0.24 + r() * 0.6), st[i % st.length], 0.16 + r() * 0.4);
  for (let i = 0; i < steen; i++) { const x = r() * w, y = r() * h, R = 4 + r() * r() * 15; rond(x, w, R * 1.4, (X) => { for (const o of [-h, 0, h]) { g.fillStyle = 'rgba(120,40,50,0.34)'; g.beginPath(); g.ellipse(X + R * 0.2, y + o + R * 0.4, R * 1.05, R * 0.85, 0, 0, TAU); g.fill(); g.fillStyle = ['#fff0cc', '#e8a870', '#f8d090', '#c88a78'][i % 4]; g.beginPath(); for (let j = 0; j < 7; j++) g.lineTo(X + Math.cos(j * 0.9 + i) * R * (0.82 + (j * 5 % 3) * 0.1), y + o + Math.sin(j * 0.9 + i) * R * 0.78); g.fill(); g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(X - R * 0.25, y + o - R * 0.25, R * 0.35, R * 0.2, -0.5, 0, TAU); g.fill(); } }); }
  for (let i = 0; i < korrels; i++) korrel(g, w, h, r() * w, r() * h, 1.6 + r() * r() * 5, 24 + r() * 60, kk, 0.5 + r() * 0.5);
}, (g, w, h) => {
  const r = toeval(zaad + 40); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const z = g.createLinearGradient(0, 0, w, 0); for (const [u, a] of [[0, 0.3], [0.2, 0.1], [0.4, 0.12], [0.5, 0.4], [0.6, 0.12], [0.8, 0.1], [1, 0.3]]) z.addColorStop(u, rgb(u === 0.5 ? kl[kl.length - 1] : kl[0], a)); g.fillStyle = z; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 34; i++) streep(g, w, h, r() * w, r() * h, (3 + r() * r() * 16) * w / 1024, h * (0.3 + r() * 0.6), st[i % st.length], 0.14 + r() * 0.34); for (let i = 0; i < 60; i++) korrel(g, w, h, r() * w, r() * h, (1.6 + r() * 3) * w / 1024, 0.05 * h, kk, 0.6); g.globalCompositeOperation = 'source-over';
}];
export const [gas, gasG] = stroomdek({ kl: [0x4ac0f6, 0x2f90e8, 0x4a62dc, 0x7a4ed8], banden: [0x8ae8ff, 0x2a5ad8, 0xb08aff, 0x5ad8ff], st: [0xffffff, 0x9af4ff, 0xffb8f4, 0xc8b0ff, 0x7ae8ff], zaad: 7 });
export const [stof, stofG] = stroomdek({ kl: [0xffc25a, 0xf29a48, 0xd86e52, 0xb84a6e], banden: [0xffe08a, 0xd8603a, 0xff9a7a, 0xffd070], st: [0xfff6d8, 0xffe07a, 0xffb0a0, 0xffd8b0, 0xffffff], zaad: 13, korrels: 60, kk: 0xfff2c0, steen: 90 });
// waar de staart om zijn as draait lopen de banen schuin over de weg, als op een zuurstok
const zuurstok = (basis, kl, zaad) => [(g, w, h) => {
  const r = toeval(zaad); verloop(g, w, h, basis); for (let i = 0; i < 4; i++) for (const o of [-w, 0, w, 2 * w]) { const x = i * w / 4 + o; for (const [b, a] of [[0.16, 0.22], [0.125, 0.34], [0.085, 0.8]]) { g.fillStyle = rgb(kl[i % kl.length], a); g.beginPath(); g.moveTo(x - b * w / 2, 0); g.lineTo(x + b * w / 2, 0); g.lineTo(x + b * w / 2 - w, h); g.lineTo(x - b * w / 2 - w, h); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.moveTo(x - w * 0.034, 0); g.lineTo(x - w * 0.022, 0); g.lineTo(x - w * 1.022, h); g.lineTo(x - w * 1.034, h); g.fill(); }
  for (let i = 0; i < 70; i++) korrel(g, w, h, r() * w, r() * h, 1.6 + r() * 4, 20 + r() * 40, 0xffffff, 0.4 + r() * 0.5);
}, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (const o of [-w, 0, w, 2 * w]) { const x = i * w / 4 + o, b = 0.085; g.fillStyle = rgb(kl[i % kl.length], 0.62); g.beginPath(); g.moveTo(x - b * w / 2, 0); g.lineTo(x + b * w / 2, 0); g.lineTo(x + b * w / 2 - w, h); g.lineTo(x - b * w / 2 - w, h); g.fill(); } }];
export const [draai, draaiG] = zuurstok([0x3a78e0, 0x3a5ad8, 0x4a44c8, 0x5a3cc0], [0x5af0ff, 0xff8ae8], 21);
export const [vuurdraai, vuurdraaiG] = zuurstok([0xf08a4a, 0xe06a48, 0xc84a58, 0xa83a6a], [0xffe07a, 0xff6a5a], 22);
// de komeet zelf: rijp, blauwe barsten waar licht in zit, en hier en daar stof
const barsten = (g, w, h, zaad, n, f) => { const r = toeval(zaad); for (let i = 0; i < n; i++) { let x = r() * w, y = r() * h, a = r() * TAU; const p = [[x, y]], m = 4 + (r() * 5 | 0); for (let j = 0; j < m; j++) { a += (r() - 0.5) * 1.5; const L = w * (0.05 + r() * 0.08); x += Math.cos(a) * L; y += Math.sin(a) * L; p.push([x, y]); } for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const X = p.map((q) => q[0] + ox), Y = p.map((q) => q[1] + oy); if (Math.max(...X) < -12 || Math.min(...X) > w + 12 || Math.max(...Y) < -12 || Math.min(...Y) > h + 12) continue; f(X, Y, i); } } };
const lijn = (g, X, Y, b, k) => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = k; g.lineWidth = b; g.beginPath(); X.forEach((x, i) => (i ? g.lineTo(x, Y[i]) : g.moveTo(x, Y[i]))); g.stroke(); };
export const ijs = (g, w, h) => {
  const r = toeval(31); g.fillStyle = '#b4daf8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 130; i++) { const x = r() * w, y = r() * h, R = w * (0.03 + r() * 0.09), k = [0xf2fbff, 0x7ab4f0, 0xd2eeff, 0x9aa8f2][i % 4]; rond(x, w, R, (X) => rond(y, h, R, (Y) => gloed(g, X, Y, R, k, 0.55))); }
  barsten(g, w, h, 8, 13, (X, Y, i) => { lijn(g, X, Y, 12 - i % 4 * 2, 'rgba(80,150,236,0.4)'); lijn(g, X, Y, 4.6 - i % 3, 'rgba(30,96,206,0.9)'); lijn(g, X.map((x) => x + 2.6), Y.map((y) => y + 3), 1.6, 'rgba(255,255,255,0.8)'); });
  for (let i = 0; i < 46; i++) { const x = r() * w, y = r() * h, R = 5 + r() * r() * 20; rond(x, w, R * 1.3, (X) => rond(y, h, R * 1.3, (Y) => { g.fillStyle = 'rgba(120,150,220,0.42)'; g.beginPath(); g.ellipse(X, Y, R, R * 0.8, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(X, Y + R * 0.24, R * 0.94, R * 0.66, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(158,192,244,0.8)'; g.beginPath(); g.ellipse(X, Y + R * 0.05, R * 0.74, R * 0.54, 0, 0, TAU); g.fill(); })); }
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.5})`; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 2.2, 0, TAU); g.fill(); }
};
export const ijsG = (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const q = w / 1024; barsten(g, w, h, 8, 13, (X, Y, i) => { lijn(g, X, Y, (17 - i % 4 * 2) * q, 'rgba(30,140,255,0.28)'); lijn(g, X, Y, (4.8 - i % 3) * q, 'rgba(60,220,255,0.95)'); }); };

// ---------- de staart in de lucht ----------
// stromen licht rondom je, van de komeet naar je toe: x = rond de as, y = langs de stroom. Doorzichtig waar niets is
export const stroom = (g, w, h) => {
  const r = toeval(61), K = [0x7af0ff, 0xffffff, 0xb08aff, 0xff9ae8, 0xffd88a, 0x5ab8ff]; g.clearRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) { const x = r() * w, b = w * (0.02 + r() * 0.05), k = K[i % 6]; rond(x, w, b, (X) => { const z = g.createLinearGradient(X - b, 0, X + b, 0); z.addColorStop(0, rgb(k, 0)); z.addColorStop(0.5, rgb(k, 0.2)); z.addColorStop(1, rgb(k, 0)); g.fillStyle = z; g.fillRect(X - b, 0, b * 2, h); }); }
  for (let i = 0; i < 120; i++) streep(g, w, h, r() * w, r() * h, 1.5 + r() * r() * 13, h * (0.2 + r() * 0.7), K[(r() * 6) | 0], 0.22 + r() * 0.6);
};
// de zachte vleugels van licht naast de weg: links op de tekening is de rand van de weg, rechts is hij uitgewaaierd
export const vleugel = (g, w, h) => {
  const r = toeval(67); g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) streep(g, w, h, Math.pow(r(), 1.2) * w, r() * h, 2 + r() * r() * 26, h * (0.25 + r() * 0.65), 0xffffff, 0.2 + r() * 0.55); for (let i = 0; i < 90; i++) korrel(g, w, h, r() * w, r() * h, 1 + r() * 2.6, 12 + r() * 30, 0xffffff, 0.9);
  g.globalCompositeOperation = 'destination-in'; const z = g.createLinearGradient(0, 0, w, 0); for (const [u, a] of [[0, 0.95], [0.3, 0.6], [0.65, 0.26], [1, 0]]) z.addColorStop(u, `rgba(0,0,0,${a})`); g.fillStyle = z; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
};
// de gloed rond de kern, met stralen
export const coma = (g, w) => {
  const m = w / 2, r = toeval(71); g.clearRect(0, 0, w, w); gloed(g, m, m, m, 0x5ad0ff, 0.95); gloed(g, m, m, m * 0.6, 0xe8fbff, 0.9); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 74; i++) { const a = i / 74 * TAU + r() * 0.08, L = m * (0.55 + r() * 0.42), b = 0.012 + r() * 0.03, k = [0xffffff, 0x9af0ff, 0xffb0f0, 0xb8a0ff][i % 4], z = g.createRadialGradient(m, m, m * 0.2, m, m, L); z.addColorStop(0, rgb(k, 0.34)); z.addColorStop(1, rgb(k, 0)); g.fillStyle = z; g.beginPath(); g.moveTo(m, m); g.lineTo(m + Math.cos(a - b) * L, m + Math.sin(a - b) * L); g.lineTo(m + Math.cos(a + b) * L, m + Math.sin(a + b) * L); g.fill(); } g.globalCompositeOperation = 'source-over';
};

// ---------- wat er voorbijkomt ----------
// een reus met een ring: de bol is 0,4 van het halve doek
export const ringreus = (g, w) => {
  const m = w / 2, R = w * 0.2, r = toeval(5), KB = [0xffd8a8, 0xffb88a, 0xfff0d0, 0xf59a7a, 0xffd0a0, 0xe88a8a, 0xffe6c0, 0xf0a080], KR = [0xffe8c8, 0xd8a8e8, 0xfff8e8, 0xb890e0, 0xffd0d8, 0xc8a8f0]; g.clearRect(0, 0, w, w); gloed(g, m, m, R * 2.1, 0xffb890, 0.6);
  const ring = (voor) => { g.save(); g.translate(m, m); g.rotate(-0.32); for (let i = 0; i < 46; i++) { const u = i / 46, q = R * (1.34 + u * 0.98); if (u > 0.56 && u < 0.62) continue; g.strokeStyle = rgb(KR[(i * 5) % 6], 0.55 + 0.4 * Math.abs(Math.sin(i * 1.7))); g.lineWidth = R * 0.0245; g.beginPath(); g.ellipse(0, 0, q, q * 0.25, 0, voor ? 0 : PI, voor ? PI : TAU); g.stroke(); } g.restore(); };
  ring(false); g.save(); g.beginPath(); g.arc(m, m, R, 0, TAU); g.clip(); g.translate(m, m); g.rotate(-0.32); for (let i = 0; i < 60; i++) { const u = i / 60, f = u * 7, a = f | 0; g.fillStyle = rgb(meng(KB[a], KB[Math.min(7, a + 1)], f - a)); g.beginPath(); g.ellipse(0, (u * 2 - 1) * R * 1.02 + R * 0.5, R * 1.3, R * 0.56, 0, 0, TAU); g.fill(); } for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(255,255,255,${0.08 + r() * 0.2})`; g.lineWidth = 1 + r() * 4; const y = (r() * 2 - 1) * R; g.beginPath(); g.ellipse(0, y - R * 0.3, R * 1.2, R * 0.4, 0, 0.2, PI - 0.2); g.stroke(); } g.fillStyle = 'rgba(255,120,90,0.6)'; g.beginPath(); g.ellipse(R * 0.3, R * 0.34, R * 0.2, R * 0.1, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,240,220,0.6)'; g.beginPath(); g.ellipse(R * 0.3, R * 0.34, R * 0.11, R * 0.05, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(120,40,90,0.3)'; g.beginPath(); g.ellipse(0, R * 0.24, R * 1.5, R * 0.3, 0, 0, PI); g.ellipse(0, R * 0.1, R * 1.5, R * 0.24, 0, PI, 0, true); g.fill(); g.rotate(0.32); const s = g.createRadialGradient(-R * 0.4, -R * 0.42, R * 0.2, -R * 0.2, -R * 0.2, R * 1.5); s.addColorStop(0, 'rgba(255,255,255,0.35)'); s.addColorStop(0.35, 'rgba(255,255,255,0)'); s.addColorStop(0.68, 'rgba(110,30,100,0.4)'); s.addColorStop(1, 'rgba(50,14,80,0.9)'); g.fillStyle = s; g.fillRect(-R * 1.1, -R * 1.1, R * 2.2, R * 2.2); g.restore(); ring(true);
};
// de zon met haar kroon van vuur
export const zon = (g, w) => {
  const m = w / 2, R = w * 0.17, r = toeval(9); g.clearRect(0, 0, w, w); gloed(g, m, m, m, 0xff9a3a, 0.9); gloed(g, m, m, m * 0.66, 0xffd86a, 0.95); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU + r() * 0.1, L = R * (1.5 + r() * 1.25), b = 0.02 + r() * 0.05, z = g.createRadialGradient(m, m, R, m, m, L); z.addColorStop(0, 'rgba(255,190,90,0.5)'); z.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = z; g.beginPath(); g.moveTo(m, m); g.lineTo(m + Math.cos(a - b) * L, m + Math.sin(a - b) * L); g.lineTo(m + Math.cos(a + b) * L, m + Math.sin(a + b) * L); g.fill(); }
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + r() * 0.12, q = R * (0.1 + r() * 0.2), b = 0.1 + r() * 0.05; g.fillStyle = `rgba(255,${140 + r() * 60 | 0},60,0.4)`; g.beginPath(); g.moveTo(m + Math.cos(a - b) * R * 0.96, m + Math.sin(a - b) * R * 0.96); g.quadraticCurveTo(m + Math.cos(a - b * 0.2) * (R + q * 0.8), m + Math.sin(a - b * 0.2) * (R + q * 0.8), m + Math.cos(a + b * 0.9) * (R + q), m + Math.sin(a + b * 0.9) * (R + q)); g.quadraticCurveTo(m + Math.cos(a + b * 0.5) * (R + q * 0.3), m + Math.sin(a + b * 0.5) * (R + q * 0.3), m + Math.cos(a + b) * R * 0.96, m + Math.sin(a + b) * R * 0.96); g.fill(); } g.globalCompositeOperation = 'source-over';
  const b = g.createRadialGradient(m - R * 0.2, m - R * 0.2, 0, m, m, R); b.addColorStop(0, '#fffef0'); b.addColorStop(0.6, '#fff0a8'); b.addColorStop(1, '#ffc84a'); g.fillStyle = b; g.beginPath(); g.arc(m, m, R, 0, TAU); g.fill();
};
// thuis: de aarde, met haar dampkring
export const aarde = (g, w) => {
  const m = w / 2, R = w * 0.4, z = g.createRadialGradient(m, m, R * 0.92, m, m, R * 1.24); g.clearRect(0, 0, w, w); z.addColorStop(0, 'rgba(150,225,255,0.95)'); z.addColorStop(0.3, 'rgba(90,180,255,0.45)'); z.addColorStop(1, 'rgba(60,120,255,0)'); g.fillStyle = z; g.fillRect(0, 0, w, w); g.save(); g.beginPath(); g.arc(m, m, R, 0, TAU); g.clip(); aardkaart({ zaad: 11, wolken: 44 })(g, w, w);
  const s = g.createRadialGradient(m - R * 0.35, m - R * 0.5, R * 0.3, m - R * 0.15, m - R * 0.25, R * 1.5); s.addColorStop(0, 'rgba(255,255,255,0.2)'); s.addColorStop(0.5, 'rgba(255,255,255,0)'); s.addColorStop(0.8, 'rgba(6,10,70,0.42)'); s.addColorStop(1, 'rgba(4,6,50,0.85)'); g.fillStyle = s; g.fillRect(0, 0, w, w); g.restore();
};
// het bord van het loket. SP = -1 als de piste gespiegeld is
export const loketbord = (a, b, SP) => (g, w, h) => {
  g.fillStyle = '#2a4ac8'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff6ea'; g.fillRect(w * 0.02, h * 0.05, w * 0.96, h * 0.9); g.fillStyle = '#3f6ae8'; g.fillRect(w * 0.035, h * 0.1, w * 0.93, h * 0.8);
  g.save(); g.translate(w / 2, 0); g.scale(SP, 1); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; for (const [tekst, y, m] of [[a, 0.33, 0.36], [b, 0.69, 0.36]]) { let px = h * m; g.font = `${px}px "Russo One", sans-serif`; const L = g.measureText(tekst).width; if (L > w * 0.86) { px *= w * 0.86 / L; g.font = `${px}px "Russo One", sans-serif`; } g.fillText(tekst, 0, h * y); } g.restore();
};
