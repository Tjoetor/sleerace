// De tekenvellen van de Molens (wereld-molen.js): klinkers, Delfts blauwe tegels, planken, tulpen van bovenaf, water, de gevels van het dorp, en de polder met zijn molens en wolken in de verte.
import { toeval } from './wereldhulp.js';
import { uitzicht, dek, gok2, mist } from './uitzicht.js';

const PI = Math.PI, TAU = 2 * PI;
// ---------- de weg ----------
// klinkers in keperverband: stenen van 66 bij 33 cm (tegel van 16 m; het midden van de piste ligt op de naad)
export const klinkers = (g, w, h) => {
  const r = toeval(11), W = w / 48, KL = ['#c9623f', '#bb5434', '#d6764c', '#a94c33', '#c56e4a', '#94452f', '#d98a5e']; g.fillStyle = '#ecd6b8'; g.fillRect(0, 0, w, h); const kl = Array.from({ length: 48 * 48 }, () => KL[Math.floor(r() * KL.length)]);
  const steen = (x, y, b, l, k) => { g.fillStyle = k; g.beginPath(); g.roundRect(x + 1.6, y + 1.6, b - 3.2, l - 3.2, 3); g.fill(); g.fillStyle = 'rgba(255,226,190,0.28)'; g.fillRect(x + 3, y + 2.4, b - 6, 2.2); g.fillStyle = 'rgba(70,20,8,0.22)'; g.fillRect(x + 3, y + l - 4.4, b - 6, 2.4); };
  for (let i = -2; i < 50; i++) for (let j = -2; j < 50; j++) { const m = (((i - j) % 4) + 4) % 4, k = kl[((i + 48) % 48) * 48 + ((j + 48) % 48)]; if (m === 0) steen(i * W, j * W, 2 * W, W, k); else if (m === 3) steen(i * W, j * W, W, 2 * W, k); }
  for (let i = 0; i < 30; i++) { const x = r() * w, y = r() * h, R = (0.8 + r() * 1.6) * w / 16, z = g.createRadialGradient(x, y, 0, x, y, R), k = i % 2 ? '255,214,170' : '96,34,20'; z.addColorStop(0, `rgba(${k},0.16)`); z.addColorStop(1, `rgba(${k},0)`); g.fillStyle = z; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
  // gemorste bloemblaadjes en wat sprietjes tussen de stenen
  for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h; g.save(); g.translate(x, y); g.rotate(r() * 6); g.fillStyle = ['#e8323c', '#ffcf2e', '#ff7ab4', '#ffffff', '#a45ae0'][i % 5]; g.beginPath(); g.ellipse(0, 0, 9 + r() * 5, 5 + r() * 3, 0, 0, 7); g.fill(); g.restore(); }
  for (let i = 0; i < 60; i++) { const x = Math.round(r() * 48) * W, y = r() * h; g.strokeStyle = '#6fa83c'; g.lineWidth = 2; for (let q = 0; q < 4; q++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 16, y - 8 - r() * 10); g.stroke(); } }
};
// Delfts blauw: witte tegels van 2 m met een tekening in blauw
const BL = '#2a5fc4', BL2 = '#6f9ae6';
const tekening = [
  (g) => { g.fillStyle = BL; for (const a of [-0.5, 0, 0.5]) { g.save(); g.rotate(a); g.beginPath(); g.ellipse(0, -0.3, 0.1, 0.24, 0, 0, 7); g.fill(); g.restore(); } g.fillRect(-0.025, -0.12, 0.05, 0.6); g.fillStyle = BL2; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 0.17, 0.22, 0.07, 0.24, k * 0.6, 0, 7); g.fill(); } },                                                              // tulp
  (g) => { g.fillStyle = BL; g.beginPath(); g.moveTo(-0.17, 0.5); g.lineTo(-0.1, -0.12); g.lineTo(0.1, -0.12); g.lineTo(0.17, 0.5); g.fill(); g.beginPath(); g.arc(0, -0.12, 0.13, PI, 0); g.fill(); g.strokeStyle = BL; g.lineWidth = 0.05; for (const a of [0.5, 0.5 + PI / 2]) { g.beginPath(); g.moveTo(Math.cos(a) * 0.5, -0.14 + Math.sin(a) * 0.5); g.lineTo(-Math.cos(a) * 0.5, -0.14 - Math.sin(a) * 0.5); g.stroke(); } g.fillStyle = '#ffffff'; g.fillRect(-0.05, 0.24, 0.1, 0.26); },   // molen
  (g) => { g.fillStyle = BL; g.beginPath(); g.moveTo(-0.45, 0.2); g.quadraticCurveTo(0, 0.5, 0.45, 0.2); g.lineTo(0.38, 0.42); g.lineTo(-0.38, 0.42); g.fill(); g.fillRect(-0.02, -0.5, 0.05, 0.75); g.fillStyle = BL2; g.beginPath(); g.moveTo(0.06, -0.45); g.quadraticCurveTo(0.5, -0.1, 0.36, 0.16); g.lineTo(0.06, 0.16); g.fill(); g.beginPath(); g.moveTo(-0.05, -0.36); g.quadraticCurveTo(-0.36, -0.1, -0.3, 0.16); g.lineTo(-0.05, 0.16); g.fill(); },   // boot
  (g) => { g.fillStyle = BL; g.beginPath(); g.ellipse(0.02, 0.12, 0.42, 0.2, 0.1, 0, 7); g.fill(); g.beginPath(); g.moveTo(-0.4, 0.1); g.quadraticCurveTo(-0.62, -0.1, -0.42, -0.16); g.quadraticCurveTo(-0.3, -0.06, -0.1, -0.06); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0.14, 0.03, 0.22, 0.09, 0.1, 0, 7); g.fill(); },   // klomp
];
export const delfts = (g, w, h) => {
  const n = 8, R = w / n, r = toeval(8); for (let i = 0; i < n; i++) for (let j = 0; j < Math.round(h / R); j++) { const x = i * R, y = j * R, a = (i + j) % 2; g.fillStyle = a ? '#f6faff' : '#e9f1fd'; g.fillRect(x, y, R, R); g.strokeStyle = '#a9bfe0'; g.lineWidth = 5; g.strokeRect(x, y, R, R); g.fillStyle = BL; for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.beginPath(); g.moveTo(x + p * R, y + q * R); g.arc(x + p * R, y + q * R, R * 0.17, 0, 7); g.fill(); } g.fillStyle = '#ffffff'; for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.beginPath(); g.arc(x + p * R, y + q * R, R * 0.07, 0, 7); g.fill(); }
    if (a) { g.save(); g.translate(x + R / 2, y + R / 2); g.scale(R * 0.62, R * 0.62); tekening[Math.floor(r() * 4)](g); g.restore(); } else { g.strokeStyle = BL2; g.lineWidth = 6; g.beginPath(); g.arc(x + R / 2, y + R / 2, R * 0.27, 0, 7); g.stroke(); g.fillStyle = BL2; for (let q = 0; q < 4; q++) { g.save(); g.translate(x + R / 2, y + R / 2); g.rotate(q * PI / 2 + PI / 4); g.beginPath(); g.ellipse(0, -R * 0.13, R * 0.055, R * 0.12, 0, 0, 7); g.fill(); g.restore(); } } }
};
// dikke planken dwars over de weg: de ophaalbrug en de steigers
export const planken = (g, w, h) => { const r = toeval(6), n = 16, H = h / n; for (let j = 0; j < n; j++) { const k = 0.84 + r() * 0.26; g.fillStyle = `rgb(${206 * k | 0},${158 * k | 0},${104 * k | 0})`; g.fillRect(0, j * H, w, H); for (let i = 0; i < 7; i++) { g.strokeStyle = 'rgba(112,70,34,0.28)'; g.lineWidth = 1.5 + r() * 2; const y = (j + 0.12 + r() * 0.76) * H; g.beginPath(); for (let x = 0; x <= w; x += w / 8) g.lineTo(x, y + Math.sin(x / w * 2 * PI * 2 + j) * H * 0.06); g.stroke(); } g.fillStyle = 'rgba(58,32,14,0.85)'; g.fillRect(0, (j + 1) * H - 7, w, 7); g.fillStyle = 'rgba(255,232,192,0.4)'; g.fillRect(0, j * H, w, 4); for (let i = 0; i < 16; i += 2) { g.fillStyle = '#5a3a20'; g.beginPath(); g.arc((i + 1) * w / 16, (j + 0.45) * H, 5, 0, 7); g.fill(); } } };

// ---------- naast de weg ----------
// tulpen van bovenaf: `kl` = de kleur van elke rij over de breedte, 8 m lang
export const tulpen = (kl, zaad = 5) => (g, w, h) => {
  const r = toeval(zaad), n = kl.length, B = w / n; g.fillStyle = '#4c8f34'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n * 210; i++) { const x = r() * w, y = r() * h; g.fillStyle = r() < 0.5 ? '#3a7a2a' : '#74b04a'; g.fillRect(x, y, 3, 8 + r() * 8); }
  for (let i = 0; i < n; i++) { const [a, b, c] = kl[i]; for (let q = 0; q < 330; q++) { const u = (r() + r() - 1) * 0.5, x = (i + 0.5 + u * 0.86) * B, y = r() * h, R = B * (0.062 + r() * 0.03); for (const o of [-h, 0, h]) { if (y + o < -R * 2 || y + o > h + R * 2) continue; g.fillStyle = b; g.beginPath(); g.ellipse(x, y + o + R * 0.3, R, R * 1.25, 0, 0, 7); g.fill(); g.fillStyle = a; g.beginPath(); g.ellipse(x, y + o, R * 0.86, R * 1.05, 0, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(x - R * 0.2, y + o - R * 0.35, R * 0.36, R * 0.46, 0, 0, 7); g.fill(); } } }
};
export const TULP = { rood: ['#f0303c', '#b81430', '#ff8078'], geel: ['#ffd028', '#e09a10', '#fff0a0'], roze: ['#ff7ab6', '#d8488c', '#ffc8e0'], wit: ['#ffffff', '#d2dcea', '#ffffff'], paars: ['#9a54e0', '#6a2cae', '#cfa4ff'], oranje: ['#ff8a26', '#d85c10', '#ffc888'], fuchsia: ['#e8308e', '#a81464', '#ff94c8'], lila: ['#c89af4', '#9468cc', '#ecd6ff'] };
// het water van een sloot of een gracht: rimpels, wolken die erin spiegelen, en een donkere rand (u over de breedte)
export const sloot = (g, w, h) => {
  const r = toeval(14), z = g.createLinearGradient(0, 0, w, 0); z.addColorStop(0, '#2a7ab8'); z.addColorStop(0.18, '#4aa6dc'); z.addColorStop(0.5, '#72c4ee'); z.addColorStop(0.82, '#4aa6dc'); z.addColorStop(1, '#2a7ab8'); g.fillStyle = z; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 7; i++) { const x = (0.3 + r() * 0.4) * w, y = r() * h; for (let q = 0; q < 7; q++) for (const o of [-h, 0, h]) { g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.ellipse(x + (r() - 0.5) * w * 0.26, y + o + (q - 3) * h * 0.012, w * (0.06 + r() * 0.08), h * 0.014, 0, 0, 7); g.fill(); } }
  for (let i = 0; i < 90; i++) { const x = (0.06 + r() * 0.88) * w, y = r() * h, L = w * (0.05 + r() * 0.12); g.strokeStyle = i % 3 ? 'rgba(255,255,255,0.62)' : 'rgba(18,84,150,0.4)'; g.lineWidth = 2 + r() * 2.5; g.lineCap = 'round'; for (const o of [-h, 0, h]) { g.beginPath(); g.moveTo(x - L / 2, y + o); g.quadraticCurveTo(x, y + o - 6, x + L / 2, y + o); g.stroke(); } }
  for (const x of [0, w]) { const q = g.createLinearGradient(x, 0, x ? w - w * 0.06 : w * 0.06, 0); q.addColorStop(0, 'rgba(24,62,58,0.85)'); q.addColorStop(1, 'rgba(24,62,58,0)'); g.fillStyle = q; g.fillRect(x ? w * 0.94 : 0, 0, w * 0.06, h); }
};

// ---------- het dorp: acht gevels van 6,4 m breed en 12,8 m hoog ----------
export const GEVEL = { B: 6.4, H: 12.8, D: 8 };
// de halve omtrek van de top, van de dakrand naar het midden: [halve breedte, hoogte]
const TOP = {
  trap: [[3.2, 8.3], [2.5, 8.3], [2.5, 9.2], [1.85, 9.2], [1.85, 10.1], [1.2, 10.1], [1.2, 11.0], [0.6, 11.0], [0.6, 12.0]],
  hals: [[3.2, 8.4], [2.9, 8.9], [2.1, 9.1], [1.55, 9.7], [1.4, 10.6], [1.4, 11.3], [1.0, 11.9], [0.4, 12.2]],
  klok: [[3.2, 8.2], [2.7, 8.6], [2.35, 9.3], [2.0, 10.3], [1.7, 11.0], [1.2, 11.6], [0.6, 11.95]],
  tuit: [[3.2, 8.2], [0.75, 11.3], [0.75, 12.0]],
  lijst: [[3.2, 10.2], [3.2, 10.9]],
};
export const HUIZEN = [
  { top: 'trap', k: '#b8482e', k2: '#a23c26', band: '#fff4e0', deur: '#1f6a4a', dak: 0xc8603a, zij: 0xa8442c }, { top: 'klok', k: '#2f4a5e', k2: '#28404f', band: '#fff8ea', deur: '#d8a020', dak: 0x5a6a84, zij: 0x2f4656 },
  { top: 'hals', k: '#e8c878', k2: '#dab868', band: '#ffffff', deur: '#2a5fc4', dak: 0xd06a40, zij: 0xd8b868 }, { top: 'tuit', k: '#d86a48', k2: '#c65c3c', band: '#fff4e0', deur: '#ffffff', dak: 0x6a7488, zij: 0xc4603e },
  { top: 'trap', k: '#f2ece0', k2: '#e6ddcc', band: '#c8d2de', deur: '#d8323c', dak: 0xc8603a, zij: 0xe2d8c6 }, { top: 'lijst', k: '#7a9a6a', k2: '#6c8c5e', band: '#ffffff', deur: '#fff4e0', dak: 0x5a6a84, zij: 0x6c8a5e },
  { top: 'klok', k: '#e08a9a', k2: '#d27a8a', band: '#ffffff', deur: '#7a2e4a', dak: 0xc8603a, zij: 0xcc7686 }, { top: 'hals', k: '#8a3a2e', k2: '#7a3026', band: '#fff4e0', deur: '#f0b030', dak: 0x5a6a84, zij: 0x7e342a },
];
export const omtrek = (v) => { const t = TOP[HUIZEN[v].top]; return [[-3.2, 0], [3.2, 0], ...t, ...t.slice().reverse().map(([a, b]) => [-a, b])]; };
// het hele vel: vier naast elkaar, twee rijen. licht = enkel de ramen waar er licht brandt
export const gevels = (licht) => (g, w, h) => {
  const r = toeval(44), b = w / 4, H = h / 2, m = b / GEVEL.B; g.fillStyle = '#000000'; g.fillRect(0, 0, w, h);
  HUIZEN.forEach((o, v) => {
    const x0 = (v % 4 + 0.5) * b, y0 = (Math.floor(v / 4) + 1) * H, X = (x) => x0 + x * m, Y = (y) => y0 - y * m, R = (x, y, B, L, k) => { if (k) g.fillStyle = k; g.fillRect(X(x), Y(y + L), B * m, L * m); }; g.save(); g.beginPath(); g.rect((v % 4) * b, y0 - H, b, H); g.clip();
    if (!licht) { g.fillStyle = o.k; g.fillRect((v % 4) * b, y0 - H, b, H); for (let j = 0; j < 72; j++) { const y = j * 0.18; for (let i = -1; i < 14; i++) if (r() < 0.3) { g.fillStyle = r() < 0.6 ? o.k2 : 'rgba(255,240,220,0.13)'; g.fillRect(X(-3.2 + (i + (j % 2) * 0.5) * 0.48) + 1, Y(y + 0.17), 0.44 * m, 0.15 * m); } } }
    const raam = (x, y, B, L, luik) => {
      const aan = r() < 0.5; if (licht) { if (aan) { R(x - B / 2 + 0.08, y + 0.08, B - 0.16, L - 0.16, '#ffc860'); R(x - B / 2 + 0.08, y + 0.08, B - 0.16, L * 0.34, '#ff9c38'); } R(x - 0.04, y, 0.08, L, '#000000'); R(x - B / 2, y + L * 0.62, B, 0.08, '#000000'); return; }
      R(x - B / 2 - 0.12, y - 0.14, B + 0.24, L + 0.28, '#ffffff'); const z = g.createLinearGradient(0, Y(y + L), 0, Y(y)); if (aan) { z.addColorStop(0, '#ffe9a8'); z.addColorStop(1, '#f0b860'); } else { z.addColorStop(0, '#9fd0f0'); z.addColorStop(1, '#3f6f98'); } g.fillStyle = z; R(x - B / 2 + 0.04, y + 0.04, B - 0.08, L - 0.08); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(X(x - B / 2 + 0.1), Y(y + L * 0.5)); g.lineTo(X(x + B * 0.1), Y(y + L - 0.08)); g.lineTo(X(x + B * 0.3), Y(y + L - 0.08)); g.lineTo(X(x - B / 2 + 0.1), Y(y + L * 0.25)); g.fill();
      R(x - 0.05, y, 0.1, L, '#ffffff'); R(x - B / 2, y + L * 0.62, B, 0.1, '#ffffff'); R(x - B / 2 - 0.2, y - 0.26, B + 0.4, 0.16, o.band); if (luik) for (const k of [-1, 1]) { const a = x + k * (B / 2 + 0.36) - 0.22; R(a, y - 0.06, 0.44, L + 0.12, luik); g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.moveTo(X(a), Y(y + L)); g.lineTo(X(a + 0.44), Y(y + L)); g.lineTo(X(a), Y(y)); g.lineTo(X(a + 0.44), Y(y)); g.fill(); }
    }, luik = [null, '#d8323c', null, '#1f6a4a', '#2a5fc4', null, null, '#d8a020'][v], n = v % 3 === 1 ? 3 : 2;
    if (!licht) { for (const y of [3.25, 6.0]) R(-3.2, y, 6.4, 0.16, o.band); R(-3.2, 0, 6.4, 0.5, 'rgba(60,50,50,0.4)'); }
    for (const y of [3.75, 6.4]) for (let i = 0; i < n; i++) raam((i - (n - 1) / 2) * (n === 3 ? 1.9 : 2.7), y, n === 3 ? 1.05 : 1.15, y < 5 ? 1.75 : 1.35, luik);
    // beneden: een deur met een bovenlicht, en een winkelruit of twee ramen
    const dz = v % 2 ? 1.7 : -1.7; if (!licht) { R(dz - 0.72, 0, 1.44, 2.95, '#ffffff'); R(dz - 0.56, 0.12, 1.12, 2.0, o.deur); R(dz - 0.56, 2.24, 1.12, 0.56, '#ffdf90'); R(dz - 0.4, 0.3, 0.34, 0.7, 'rgba(0,0,0,0.16)'); R(dz + 0.06, 0.3, 0.34, 0.7, 'rgba(0,0,0,0.16)'); R(dz - 0.4, 1.2, 0.8, 0.7, 'rgba(255,255,255,0.25)'); R(dz + 0.36, 1.05, 0.12, 0.12, '#ffd45a'); } else R(dz - 0.5, 2.28, 1.0, 0.46, '#ffc860');
    if (v % 4 < 2) { const x = -dz * 0.62; if (!licht) { R(x - 1.6, 0.45, 3.2, 2.5, '#ffffff'); const z = g.createLinearGradient(0, Y(2.8), 0, Y(0.6)); z.addColorStop(0, '#ffeeb8'); z.addColorStop(1, '#f4bc6a'); g.fillStyle = z; R(x - 1.46, 0.6, 2.92, 2.2); for (let i = 0; i < 6; i++) { g.fillStyle = [['#f7c12a', '#e89a1a'], ['#ff7ab6', '#f0303c'], ['#c8885a', '#f0d8a0'], ['#2a5fc4', '#ffffff']][v % 4][i % 2]; g.beginPath(); if (v % 4 === 0) g.ellipse(X(x - 1.15 + i * 0.46), Y(0.88 + (i % 2) * 0.1), 0.26 * m, 0.2 * m, 0, 0, 7); else g.arc(X(x - 1.15 + i * 0.46), Y(0.95 + (i % 2) * 0.28), 0.19 * m, 0, 7); g.fill(); } R(x - 0.04, 0.6, 0.08, 2.2, '#ffffff'); } else { R(x - 1.4, 0.66, 2.8, 2.08, '#e8a048'); R(x - 0.04, 0.6, 0.08, 2.2, '#000000'); } } else for (const x of [-dz * 0.35, -dz * 1.25]) raam(x, 0.95, 0.95, 1.7, null);
    // de top: een luik met een hijsbalk, en een lichte rand
    raam(0, o.top === 'lijst' ? 8.6 : 8.7, 0.85, 1.15, null); if (!licht) { const p = omtrek(v).slice(2); g.strokeStyle = o.band; g.lineWidth = 0.5 * m; g.lineJoin = 'miter'; g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); g.stroke(); if (o.top === 'lijst') { R(-3.2, 10.1, 6.4, 0.8, '#ffffff'); for (let i = 0; i < 12; i++) R(-3.05 + i * 0.53, 9.86, 0.26, 0.3, '#ffffff'); } else if (o.top !== 'trap') { g.fillStyle = o.band; g.beginPath(); g.arc(X(0), Y(11.1), 0.34 * m, 0, 7); g.fill(); g.fillStyle = o.k2; g.beginPath(); g.arc(X(0), Y(11.1), 0.18 * m, 0, 7); g.fill(); } }
    g.restore();
  });
};

// ---------- de verte ----------
const molentje = (g, x, y, s, k, a) => { g.save(); g.translate(x, y); g.scale(s * 0.45, s); g.fillStyle = k; g.beginPath(); g.moveTo(-7, 0); g.lineTo(-4.4, -24); g.lineTo(4.4, -24); g.lineTo(7, 0); g.fill(); g.beginPath(); g.ellipse(0, -24, 5.6, 5, 0, PI, 0); g.fill(); g.restore(); g.save(); g.translate(x, y - 25 * s); g.scale(s * 0.45, s); g.strokeStyle = k; for (let i = 0; i < 4; i++) { const b = a + i * PI / 2; g.lineWidth = 1.7; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(b) * 21, Math.sin(b) * 21); g.stroke(); g.lineWidth = 4.4; g.globalAlpha = 0.72; g.beginPath(); g.moveTo(Math.cos(b) * 5 - Math.sin(b) * 2.6, Math.sin(b) * 5 + Math.cos(b) * 2.6); g.lineTo(Math.cos(b) * 21 - Math.sin(b) * 2.6, Math.sin(b) * 21 + Math.cos(b) * 2.6); g.stroke(); g.globalAlpha = 1; } g.restore(); };
// hoge stapelwolken boven een kaarsrechte einder, met molens, een kerktoren en rijen populieren
export const einder = (nacht, avond) => (g, w, h) => {
  const Y = h * 0.857, r = toeval(29), K = nacht ? { a: '#5a72a8', b: '#30446e', c: '#8aa2d8', l1: '#22385c', l2: '#182a46' } : avond ? { a: '#ffd6b0', b: '#c88aa0', c: '#fff0d0', l1: '#a08aa0', l2: '#7a6a80' } : { a: '#ffffff', b: '#a9c4e2', c: '#ffffff', l1: '#8fb8a8', l2: '#5f9a78' };
  const wolk = (x, y, B, H) => { const n = 26, p = Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n * 2 - 1; return [x + u * B * (0.8 + r() * 0.2), y - Math.pow(1 - u * u, 0.8) * H * (0.35 + r() * 0.65), (0.16 + 0.2 * (1 - Math.abs(u))) * H * (0.7 + r() * 0.6)]; }); for (const [dx, dy, k, f] of [[0.02, 0.16, K.b, 1], [0, 0.03, avond || nacht ? K.a : '#dfeaf8', 0.94], [-0.02, -0.06, K.a, 0.84], [-0.04, -0.14, K.c, 0.6]]) for (const [px, py, q] of p) for (const o of [-w, 0, w]) { const R = q * f, cx = px + o + dx * H, cy = Math.min(y - R * 0.2, py + dy * H); if (cx < -R * 2 || cx > w + R * 2) continue; const z = g.createRadialGradient(cx, cy - R * 0.2, R * 0.2, cx, cy, R); z.addColorStop(0, k); z.addColorStop(0.72, k); z.addColorStop(1, k + '00'); g.fillStyle = z; g.beginPath(); g.ellipse(cx, cy, R * 0.72, R, 0, 0, 7); g.fill(); } g.globalCompositeOperation = 'destination-out'; const z = g.createLinearGradient(0, y - H * 0.02, 0, y + H * 0.22); z.addColorStop(0, 'rgba(0,0,0,0)'); z.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = z; g.fillRect(0, y - H * 0.02, w, H * 0.5); g.globalCompositeOperation = 'source-over'; };
  for (const [x, y, B, H] of [[0.08, 0.5, 210, 170], [0.34, 0.6, 260, 220], [0.6, 0.46, 190, 150], [0.84, 0.58, 240, 210]]) wolk(x * w, y * h, B, H);
  for (let i = 0; i < 9; i++) wolk((i + 0.3 + r() * 0.4) / 9 * w, h * (0.74 + r() * 0.05), 90 + r() * 70, 44 + r() * 34);
  const q = g.createLinearGradient(0, Y - h * 0.16, 0, Y); q.addColorStop(0, nacht ? 'rgba(70,96,150,0)' : avond ? 'rgba(255,214,170,0)' : 'rgba(232,246,255,0)'); q.addColorStop(1, nacht ? 'rgba(70,96,150,0.8)' : avond ? 'rgba(255,214,170,0.9)' : 'rgba(232,246,255,0.92)'); g.fillStyle = q; g.fillRect(0, Y - h * 0.16, w, h * 0.16);
  for (const [j, k] of [[0, K.l1], [1, K.l2]]) {
    g.fillStyle = k; g.fillRect(0, Y - 3 + j * 6, w, h); const y = Y - 1 + j * 6; for (let i = 0; i < 16 + j * 8; i++) { const x0 = r() * w, n = 4 + Math.floor(r() * 9), H = (7 + r() * 5) * (1 + j * 0.6); for (let p = 0; p < n; p++) { g.beginPath(); g.ellipse((x0 + p * H * 0.3) % w, y - H * 0.42, H * 0.13, H * (0.5 + r() * 0.12), 0, 0, 7); g.fill(); } }
    for (let i = 0; i < 5 + j * 3; i++) molentje(g, (i + 0.2 + r() * 0.6) / (5 + j * 3) * w, y + 1, (0.55 + r() * 0.24) * (1 + j * 0.75), k, r() * 2);
    for (const x of [[0.17, 0.72], [0.45]][j]) { g.fillRect(x * w - 3, y - 26 - j * 14, 6, 30 + j * 14); g.beginPath(); g.moveTo(x * w - 4, y - 26 - j * 14); g.lineTo(x * w, y - 52 - j * 22); g.lineTo(x * w + 4, y - 26 - j * 14); g.fill(); g.fillRect(x * w, y - 14, 20, 16); }
  }
  g.globalCompositeOperation = 'destination-in'; const e = g.createLinearGradient(0, 0, 0, h); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(0.9, 'rgba(0,0,0,1)'); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
};
// de polder van bovenaf gezien: percelen tulpen, weiden en koolzaad tussen de sloten, met molens, boerderijen, dorpen en rijen populieren
export const polder = (nacht, avond) => {
  const r = toeval(17), NEVEL = avond ? [252, 220, 180] : [226, 242, 248], TL = [[226, 52, 60], [255, 206, 46], [255, 128, 182], [250, 246, 240], [156, 92, 222], [255, 142, 50], [214, 48, 132], [200, 160, 240]], GR = [[132, 196, 88], [112, 180, 74], [150, 206, 100], [122, 190, 96]]; void nacht;
  const BX = 420, BZ = 260, c0 = Math.cos(0.4), s0 = Math.sin(0.4), b = { i: 1e9, j: 1e9 }, wissel = (i, j) => { b.i = i; b.j = j; const k = gok2(i, j); b.soort = k < 0.52 ? 0 : k < 0.86 ? 1 : 2; b.langs = gok2(j, i + 9) < 0.5; const e = Math.floor(gok2(i + 3, j) * 8); b.k = [TL[e], TL[(e + 1 + Math.floor(gok2(i, j + 5) * 3)) % 8], TL[(e + 4 + Math.floor(gok2(i + 7, j) * 3)) % 8]]; b.gem = [0, 1, 2].map((q) => (b.k[0][q] + b.k[1][q] + b.k[2][q]) / 3 * 0.84 + GR[0][q] * 0.16); b.g = GR[Math.floor(gok2(i + 1, j + 1) * 4)]; b.br = 15 + gok2(i, j + 2) * 10; };
  const kleur = (x, z, fr, fa, u, si, co) => {
    const X = x * c0 - z * s0, Z = x * s0 + z * c0, rx = Math.abs(si * c0 - co * s0), rz = Math.abs(si * s0 + co * c0), fX = fr * rx + fa * rz, fZ = fr * rz + fa * rx, i = Math.floor(X / BX), j = Math.floor(Z / BZ); if (i !== b.i || j !== b.j) wissel(i, j);
    const p = X - i * BX, q = Z - j * BZ, dx = Math.min(p, BX - p), dz = Math.min(q, BZ - q), L = b.langs ? p : q, f = b.langs ? fX : fZ; let R, G, B;
    if (b.soort === 0) { const n = Math.floor(L / b.br), v = L / b.br - n, k = b.k[n % 3], groen = v > 0.84 ? 1 : 0, m = Math.min(1, f / (b.br * 1.5)), t = 1 - m; R = (groen ? 104 : k[0]) * t + b.gem[0] * m; G = (groen ? 172 : k[1]) * t + b.gem[1] * m; B = (groen ? 70 : k[2]) * t + b.gem[2] * m; }
    else if (b.soort === 1) { const v = f < 9 && L / 9 % 2 < 1 ? 1.05 : 1; R = b.g[0] * v; G = b.g[1] * v; B = b.g[2] * v; }
    else { const v = f < 9 && L / 7 % 2 < 1 ? 1.03 : 0.98; R = 250 * v; G = 214 * v; B = 60; }
    // de rand van het perceel: gras, met in het midden een sloot waar de lucht in ligt
    let m = Math.max(dek(dx, 13, fX), dek(dz, 13, fZ)); R += (112 - R) * m; G += (182 - G) * m; B += (78 - B) * m; m = Math.max(dek(dx, 6, fX), dek(dz, 6, fZ)); R += (134 - R) * m; G += (206 - G) * m; B += (244 - B) * m;
    const w = 0.93 + 0.1 * Math.sin(x * 0.0021 + 1) * Math.cos(z * 0.0026); u[0] = Math.min(255, R * w); u[1] = Math.min(255, G * w); u[2] = Math.min(255, B * w);
  };
  const d = [], K = (k, m) => mist(k, m, NEVEL), plek = (X, Z) => { const x = X * c0 + Z * s0, z = -X * s0 + Z * c0; return [Math.atan2(x, z), Math.hypot(x, z)]; }, zet = (X, Z, f, min = 330) => { const [a, q] = plek(X, Z); if (q > min && q < 6500) d.push([a, q, f]); };
  const populier = (H) => (g, m) => { g.fillStyle = K([60, 124, 60], m); g.beginPath(); g.ellipse(0, -H * 0.55, H * 0.17, H * 0.47, 0, 0, 7); g.fill(); g.fillStyle = K([112, 176, 84], m); g.beginPath(); g.ellipse(-H * 0.05, -H * 0.6, H * 0.08, H * 0.36, 0, 0, 7); g.fill(); };
  const hoeve = (k, L) => (g, m) => { g.fillStyle = K([248, 242, 228], m); g.fillRect(-L / 2, -5, L, 5); g.fillStyle = K(k, m); g.beginPath(); g.moveTo(-L / 2 - 1, -5); g.lineTo(-L / 2 + 3, -11); g.lineTo(L / 2 - 3, -11); g.lineTo(L / 2 + 1, -5); g.fill(); g.fillStyle = K([70, 120, 60], m); g.beginPath(); g.arc(L / 2 + 4, -5, 5.4, 0, 7); g.fill(); };
  const molen = (k, a) => (g, m) => { g.fillStyle = K(k, m); g.beginPath(); g.moveTo(-6, 0); g.lineTo(-3.6, -21); g.lineTo(3.6, -21); g.lineTo(6, 0); g.fill(); g.fillStyle = K([236, 228, 212], m); g.fillRect(-6, -1.5, 12, 1.5); g.fillStyle = K([74, 54, 40], m); g.beginPath(); g.ellipse(0, -21, 4.6, 4.2, 0, Math.PI, 0); g.fill(); g.translate(0, -22); for (let i = 0; i < 4; i++) { g.save(); g.rotate(a + i * Math.PI / 2); g.fillStyle = K([90, 66, 48], m); g.fillRect(-0.6, 0, 1.2, 19); g.fillStyle = K([252, 246, 232], m); g.fillRect(0.6, 4, 3.6, 15); g.restore(); } };
  const kerk = (g, m) => { g.fillStyle = K([176, 92, 70], m); g.fillRect(-4, -30, 8, 30); g.fillRect(-4, -11, 26, 11); g.fillStyle = K([86, 104, 128], m); g.beginPath(); g.moveTo(-5, -30); g.lineTo(0, -52); g.lineTo(5, -30); g.fill(); g.beginPath(); g.moveTo(3, -11); g.lineTo(6, -18); g.lineTo(21, -18); g.lineTo(24, -11); g.fill(); };
  for (let i = 0; i < 74; i++) { const a = r() * TAU, q = 420 + Math.pow(r(), 0.8) * 4200, X = Math.cos(a) * q, Z = Math.sin(a) * q; zet(X, Math.round(Z / BZ) * BZ + 14, molen([[96, 74, 54], [60, 120, 88], [150, 84, 62]][i % 3], r() * 1.6)); }
  for (let i = 0; i < 210; i++) { const a = r() * TAU, q = 380 + Math.pow(r(), 0.7) * 5200, langs = r() < 0.6, n = 6 + Math.floor(r() * 16), H = 15 + r() * 8; let X = Math.cos(a) * q, Z = Math.sin(a) * q; if (langs) Z = Math.round(Z / BZ) * BZ + 11; else X = Math.round(X / BX) * BX + 11; for (let p = 0; p < n; p++) zet(X + (langs ? p * 13 : 0), Z + (langs ? 0 : p * 13), populier(H * (0.9 + r() * 0.2))); }
  for (let i = 0; i < 90; i++) { const a = r() * TAU, q = 360 + Math.pow(r(), 0.8) * 4000; zet(Math.cos(a) * q, Math.round(Math.sin(a) * q / BZ) * BZ + 24, hoeve([[206, 92, 58], [150, 110, 72], [86, 104, 128]][i % 3], 14 + r() * 8)); }
  for (let i = 0; i < 9; i++) { const a = (i + r() * 0.6) / 9 * TAU, q = 1000 + r() * 1700, X = Math.cos(a) * q, Z = Math.sin(a) * q; zet(X, Z, kerk); for (let p = 0; p < 26; p++) zet(X + (r() - 0.5) * 210, Z + (r() - 0.5) * 120, hoeve([[206, 92, 58], [184, 74, 50], [86, 104, 128]][p % 3], 9 + r() * 5)); }
  return uitzicht({ H: 135, nevel: NEVEL, ver: 3300, macht: 1.15 }, kleur, d);
};
