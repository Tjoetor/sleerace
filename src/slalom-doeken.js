// De tekenvellen van de Nachtslalom (wereld-slalom.js): sneeuw met ribbels en blauwe strepen, vakken vol supporters, het vangnet, de borden, en het dal in de nacht met zijn dorpen en verlichte pistes.
import { toeval } from './wereldhulp.js';
import { uitzicht, dek, gok2, mist, sn, rooster } from './uitzicht.js';

const PI = Math.PI, TAU = 2 * PI;
const midden = (g, w, t) => { for (const dx of [0, w]) { g.save(); g.translate(dx, 0); t(w / 16); g.restore(); } };   // het midden van de piste ligt op de naad van de tegel

// ---------- de weg ----------
// vers geprepareerde sneeuw: ribbels in de lengte, naden van de machine, en sporen van ski's
export const ribbels = (g, w, h) => {
  const r = toeval(13), m = w / 16; g.fillStyle = '#dbe7f8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 22; i++) { const x = r() * w, y = r() * h, R = (1.4 + r() * 2.6) * m, k = i % 2 ? '255,255,255' : '150,180,226', z = g.createRadialGradient(x, y, 0, x, y, R); z.addColorStop(0, `rgba(${k},${i % 2 ? 0.4 : 0.26})`); z.addColorStop(1, `rgba(${k},0)`); g.fillStyle = z; for (const dx of [0, w, -w]) for (const dy of [0, h, -h]) { g.save(); g.translate(dx, dy); g.fillRect(x - R, y - R, 2 * R, 2 * R); g.restore(); } }
  const N = 96; for (let i = 0; i < N; i++) { const x = i * w / N; g.fillStyle = 'rgba(120,152,206,0.34)'; g.fillRect(x, 0, w / N * 0.38, h); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(x + w / N * 0.42, 0, w / N * 0.3, h); }
  for (const u of [0.125, 0.375, 0.625, 0.875]) { g.fillStyle = 'rgba(104,138,200,0.4)'; g.fillRect(u * w - 4, 0, 5, h); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(u * w + 1, 0, 6, h); }
  g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const x = (i + r()) * w / 5, a = (0.2 + r() * 0.5) * m * (i % 2 ? 1 : -1), f = r() * 6; for (const [d, k, b] of [[-7, 'rgba(110,142,204,0.34)', 4], [7, 'rgba(110,142,204,0.34)', 4], [-3, 'rgba(255,255,255,0.7)', 2], [11, 'rgba(255,255,255,0.7)', 2]]) { g.strokeStyle = k; g.lineWidth = b; for (const dx of [0, w, -w]) { g.beginPath(); for (let y = -20; y <= h + 20; y += 16) g.lineTo(x + dx + d + a * Math.sin(y / h * TAU + f), y); g.stroke(); } } }
  for (let i = 0; i < 420; i++) { g.fillStyle = i % 5 ? 'rgba(255,255,255,0.95)' : 'rgba(170,205,255,0.95)'; const q = 1 + r() * 1.8; g.fillRect(r() * w, r() * h, q, q); }
};
// hetzelfde, met de blauwe strepen die je in het donker laten zien waar de helling loopt
export const strepen = (g, w, h) => {
  ribbels(g, w, h); const r = toeval(29);
  const spuit = (x0, y0, x1, y1, b, a) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(L / 3); g.strokeStyle = `rgba(28,96,232,${a})`; g.lineWidth = b; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); for (let i = 0; i < n * 2; i++) { const u = r(); g.fillStyle = `rgba(28,96,232,${0.25 + r() * 0.3})`; g.beginPath(); g.arc(x0 + (x1 - x0) * u + (r() - 0.5) * b * 2.6, y0 + (y1 - y0) * u + (r() - 0.5) * b * 2.6, 1 + r() * 2.2, 0, TAU); g.fill(); } };
  midden(g, w, (m) => { for (const s of [-1, 1]) { spuit(s * 6.15 * m, -10, s * 6.15 * m, h + 10, 13, 0.86); spuit(s * 5.8 * m, -10, s * 5.8 * m, h + 10, 4, 0.6); } for (const y of [h * 0.25, h * 0.75]) spuit(-5.5 * m, y, 5.5 * m, y, 9, 0.62); });
};
// het laatste stuk: een blauwe loper met pijlen
export const doelvlak = (g, w, h) => {
  ribbels(g, w, h); midden(g, w, (m) => { g.fillStyle = 'rgba(24,88,226,0.86)'; for (const s of [-1, 1]) g.fillRect(s > 0 ? 5.3 * m : -6.4 * m, 0, 1.1 * m, h); g.fillStyle = 'rgba(255,255,255,0.95)'; for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const y = i * h / 8; g.beginPath(); g.moveTo(s * 5.85 * m - 0.36 * m, y + h / 10); g.lineTo(s * 5.85 * m, y + h / 34); g.lineTo(s * 5.85 * m + 0.36 * m, y + h / 10); g.lineTo(s * 5.85 * m + 0.36 * m, y + h / 7.6); g.lineTo(s * 5.85 * m, y + h / 17); g.lineTo(s * 5.85 * m - 0.36 * m, y + h / 7.6); g.closePath(); g.fill(); }
    for (const y0 of [0.12, 0.62]) { g.fillStyle = 'rgba(28,96,232,0.62)'; g.beginPath(); const a = 3.6 * m, y = y0 * h; g.moveTo(-a, y + 2.4 * m); g.lineTo(0, y); g.lineTo(a, y + 2.4 * m); g.lineTo(a, y + 3.9 * m); g.lineTo(0, y + 1.5 * m); g.lineTo(-a, y + 3.9 * m); g.closePath(); g.fill(); } });
};

// ---------- de supporters: één rij van tien, van voren; v = welk vak. Doorzichtig eromheen ----------
const HUID = ['#f2c6a0', '#e0a878', '#b87a4e', '#8a5632', '#f6d4b4'], JAS = ['#e5282f', '#1f6fe8', '#ffc21a', '#2a9a5a', '#ff7a1a', '#8a3ad8', '#18a8b8', '#f05a9a', '#f4f6fa', '#28324a'];
export const fans = (v) => (g, w, h) => {
  const r = toeval(41 + v * 17), n = 10, B = w / n; g.clearRect(0, 0, w, h); g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * B, s = 0.92 + r() * 0.16, top = h * (0.56 - 0.05 * r()), jas = JAS[Math.floor(r() * 10)], muts = JAS[Math.floor(r() * 10)], huid = HUID[Math.floor(r() * 5)], doe = Math.floor(r() * 5), R = B * 0.24 * s;
    // het lijf en de armen
    g.fillStyle = jas; g.beginPath(); g.roundRect(x - B * 0.36 * s, top + R * 1.1, B * 0.72 * s, h, B * 0.26); g.fill(); g.fillStyle = 'rgba(10,16,50,0.22)'; g.fillRect(x + B * 0.1, top + R * 1.4, B * 0.26 * s, h); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x - B * 0.02, top + R * 1.5, B * 0.045, h);
    const arm = (k, hoog) => { const a = x + k * B * 0.3, b = top + R * 1.9, c = x + k * B * (0.44 - hoog * 0.06), d = b - hoog * h * 0.42; g.strokeStyle = jas; g.lineWidth = B * 0.2; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); g.fillStyle = muts; g.beginPath(); g.arc(c, d - B * 0.06, B * 0.115, 0, TAU); g.fill(); return [c, d - B * 0.06]; };
    if (doe < 3) { const [a, b] = arm(1, 1), [c, d] = arm(-1, doe === 1 ? 1 : 0.25);
      if (doe === 0) { g.fillStyle = '#ffc93a'; g.beginPath(); g.moveTo(a - B * 0.09, b - B * 0.04); g.lineTo(a + B * 0.09, b - B * 0.04); g.lineTo(a + B * 0.18, b + B * 0.26); g.lineTo(a - B * 0.18, b + B * 0.26); g.closePath(); g.fill(); g.fillStyle = '#b8780c'; g.fillRect(a - B * 0.18, b + B * 0.21, B * 0.36, B * 0.06); }
      else if (doe === 1) { g.fillStyle = JAS[(i * 3 + v) % 8]; g.beginPath(); g.roundRect(c - B * 0.04, d - B * 0.1, a - c + B * 0.08, B * 0.26, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,0.9)'; for (let q = 0; q < 3; q++) g.fillRect(c + (a - c) * (0.2 + q * 0.28), d - B * 0.1, B * 0.07, B * 0.26); }
      else { g.strokeStyle = '#e8edf6'; g.lineWidth = B * 0.04; g.beginPath(); g.moveTo(a, b + B * 0.1); g.lineTo(a + B * 0.05, b - h * 0.24); g.stroke(); g.fillStyle = JAS[(i + v) % 7]; g.beginPath(); g.moveTo(a + B * 0.05, b - h * 0.24); g.quadraticCurveTo(a - B * 0.2, b - h * 0.3, a - B * 0.44, b - h * 0.2); g.lineTo(a - B * 0.42, b - h * 0.06); g.quadraticCurveTo(a - B * 0.18, b - h * 0.16, a + B * 0.03, b - h * 0.09); g.closePath(); g.fill(); } }
    else { arm(1, 0.1); arm(-1, 0.1); }
    // sjaal, hoofd, muts met een bol, en een mond die roept
    g.fillStyle = muts; g.beginPath(); g.ellipse(x, top + R * 1.05, R * 1.05, R * 0.42, 0, 0, TAU); g.fill(); g.fillStyle = huid; g.beginPath(); g.arc(x, top, R, 0, TAU); g.fill(); g.fillStyle = muts; g.beginPath(); g.arc(x, top - R * 0.12, R * 1.06, PI, 0); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(x - R * 1.1, top - R * 0.34, R * 2.2, R * 0.36, R * 0.16); g.fill(); g.beginPath(); g.arc(x, top - R * 1.32, R * 0.32, 0, TAU); g.fill();
    g.fillStyle = '#1a1420'; for (const k of [-1, 1]) { g.beginPath(); g.arc(x + k * R * 0.36, top + R * 0.2, R * 0.13, 0, TAU); g.fill(); } g.fillStyle = '#7a1c24'; g.beginPath(); if (doe < 3) g.ellipse(x, top + R * 0.58, R * 0.26, R * 0.22, 0, 0, TAU); else g.ellipse(x, top + R * 0.5, R * 0.26, R * 0.14, 0, 0, PI); g.fill();
  }
};
// ---------- vangnet, borden en de achtergrond van het grote scherm ----------
export const net = (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(255,74,40,0.95)'; g.lineWidth = w * 0.028; const n = 8; for (let i = -n; i <= n * 2; i++) { g.beginPath(); g.moveTo(i * w / n, h * 0.1); g.lineTo(i * w / n + h * 0.8 * w / h * 0.5, h * 0.9); g.stroke(); g.beginPath(); g.moveTo(i * w / n, h * 0.1); g.lineTo(i * w / n - h * 0.8 * w / h * 0.5, h * 0.9); g.stroke(); } g.fillStyle = '#ff4a28'; g.fillRect(0, h * 0.04, w, h * 0.11); g.fillRect(0, h * 0.86, w, h * 0.09); g.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) g.fillRect((i + 0.25) * w / 4, h * 0.04, w / 12, h * 0.11); };
const slee = (g, x, y, s, k) => { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = k; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-52, 30); g.lineTo(44, 30); g.quadraticCurveTo(66, 30, 62, 8); g.stroke(); g.fillStyle = k; g.fillRect(-50, 4, 96, 10); g.fillRect(-36, 12, 8, 16); g.fillRect(24, 12, 8, 16); g.beginPath(); g.ellipse(-8, -14, 22, 20, 0.2, 0, TAU); g.fill(); g.beginPath(); g.arc(6, -42, 15, 0, TAU); g.fill(); g.beginPath(); g.arc(1, -60, 7, 0, TAU); g.fill(); g.beginPath(); g.moveTo(8, -20); g.lineTo(38, 0); g.stroke(); g.restore(); };
// vier borden onder elkaar: het logo, sleetjes, poorten en bellen
export const borden = (SP) => (g, w, h) => {
  const H = h / 4; [['#1f6fe8', '#ffffff'], ['#e5282f', '#ffffff'], ['#ffc21a', '#1a2a5a'], ['#123072', '#ffc93a']].forEach(([a, b], v) => { g.save(); g.translate(0, v * H); if (SP < 0) { g.translate(w, 0); g.scale(-1, 1); } g.fillStyle = a; g.fillRect(0, 0, w, H); g.fillStyle = 'rgba(255,255,255,0.14)'; for (let i = -1; i < 9; i++) { g.beginPath(); g.moveTo(i * w / 8, H); g.lineTo(i * w / 8 + H * 0.8, 0); g.lineTo(i * w / 8 + H * 0.8 + 24, 0); g.lineTo(i * w / 8 + 24, H); g.closePath(); g.fill(); }
    if (v % 2 === 0) { g.fillStyle = b; g.font = `${H * 0.7}px "Russo One", "Arial Black", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SLEDDOR', w * 0.56, H * 0.54); slee(g, w * 0.13, H * 0.56, H / 150, b); } else if (v === 1) for (let i = 0; i < 6; i++) slee(g, (i + 0.5) * w / 6, H * 0.58, H / 160, b); else for (let i = 0; i < 9; i++) { const x = (i + 0.5) * w / 9; g.fillStyle = i % 2 ? '#e5282f' : '#2a8aff'; g.fillRect(x - H * 0.3, H * 0.18, H * 0.6, H * 0.4); g.fillStyle = '#ffffff'; g.fillRect(x - H * 0.36, H * 0.12, 6, H * 0.78); g.fillRect(x + H * 0.3, H * 0.12, 6, H * 0.78); }
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(0, 0, w, 5); g.fillRect(0, H - 5, w, 5); g.restore(); });
};

// ---------- het land in de verte ----------
export const verte = (g, w, h) => {
  const r = toeval(59), H = h * 0.894;
  { const z = g.createLinearGradient(0, H - h * 0.5, 0, H); z.addColorStop(0, 'rgba(60,70,170,0)'); z.addColorStop(1, 'rgba(120,130,220,0.75)'); g.fillStyle = z; g.fillRect(0, H - h * 0.5, w, h * 0.5 + 60); }
  // drie rijen toppen, de verste het lichtst; de sneeuw vangt het licht van de maan
  const rij = (y0, hoog, n, steen, sneeuw, schaduw, zaad) => { const q = toeval(zaad), P = Array.from({ length: n }, () => [q(), q(), q()]), lijst = []; for (let i = 0; i < n; i++) { const [a, b, c] = P[i], x = (i + 0.2 + b * 0.6) / n * w, t = hoog * (0.5 + 0.5 * a), B = w / n * (0.85 + c * 0.4); lijst.push([x, t, B]); for (const dx of [0, w, -w]) { if (x + dx + B < 0 || x + dx - B > w) continue; g.save(); g.translate(x + dx, y0); g.fillStyle = steen; g.beginPath(); g.moveTo(-B, 30); g.lineTo(-B * 0.55, -t * 0.42); g.lineTo(-B * 0.42, -t * 0.4); g.lineTo(0, -t); g.lineTo(B * 0.3, -t * 0.62); g.lineTo(B * 0.42, -t * 0.62); g.lineTo(B, 30); g.closePath(); g.fill(); g.fillStyle = sneeuw; g.beginPath(); g.moveTo(-B * 0.42, -t * 0.4); g.lineTo(0, -t); g.lineTo(-B * 0.02, -t * 0.72); g.lineTo(-B * 0.1, -t * 0.56); g.lineTo(-B * 0.12, -t * 0.3); g.lineTo(-B * 0.24, -t * 0.42); g.lineTo(-B * 0.36, -t * 0.12); g.lineTo(-B * 0.5, -t * 0.26); g.lineTo(-B * 0.55, -t * 0.42); g.closePath(); g.fill(); g.fillStyle = schaduw; g.beginPath(); g.moveTo(0, -t); g.lineTo(B * 0.3, -t * 0.62); g.lineTo(B * 0.42, -t * 0.62); g.lineTo(B * 0.6, -t * 0.34); g.lineTo(B * 0.36, -t * 0.42); g.lineTo(B * 0.26, -t * 0.2); g.lineTo(B * 0.14, -t * 0.5); g.lineTo(B * 0.02, -t * 0.34); g.lineTo(-B * 0.02, -t * 0.72); g.closePath(); g.fill(); g.restore(); } } return lijst; };
  rij(H, h * 0.52, 7, '#3c4a9a', '#9fb4ee', '#6376c8', 5); const TOP = rij(H + 6, h * 0.36, 11, '#2a357c', '#7f96dc', '#4a5cb0', 21);
  // verlichte pistes: een smal lint sneeuw dat van een top naar het dal slingert, met lampjes aan een kant
  const piste = (x0, y0, x1, y1, f) => { const pt = (u) => [x0 + (x1 - x0) * u + Math.sin(u * 8.5 + f) * 7 * Math.sqrt(u), y0 + (y1 - y0) * u], lint = (a, b, k) => { g.fillStyle = k; g.beginPath(); for (let i = 0; i <= 36; i++) { const u = i / 36, [x, y] = pt(u); g.lineTo(x - a - b * u, y); } for (let i = 36; i >= 0; i--) { const u = i / 36, [x, y] = pt(u); g.lineTo(x + a + b * u, y); } g.closePath(); g.fill(); }; lint(2, 9, 'rgba(206,220,255,0.2)'); lint(0.6, 3.4, '#eef4ff'); for (let i = 1; i < 12; i++) { const u = i / 12, [x, y] = pt(u), X = x + 2.4 + 5 * u; g.fillStyle = 'rgba(255,232,170,0.3)'; g.beginPath(); g.ellipse(X, y, 2.6, 4.2, 0, 0, TAU); g.fill(); g.fillStyle = '#fff6d8'; g.beginPath(); g.ellipse(X, y, 0.9, 1.5, 0, 0, TAU); g.fill(); } };
  TOP.forEach(([x, t, B], i) => { if (i % 3 === 1) piste(x - B * 0.05, H + 6 - t * 0.9, x - B * 0.3, H + 8, i); });
  rij(H + 26, h * 0.2, 17, '#1a2360', '#5e74c0', '#34449a', 33);
  // het bos op de voorgrond, met lichtjes ertussen
  g.fillStyle = '#0e1642'; for (let i = 0; i < 260; i++) { const x = i / 260 * w + r() * 9, t = 12 + r() * 24; g.beginPath(); g.moveTo(x - t * 0.24, H + 30); g.lineTo(x, H + 8 - t); g.lineTo(x + t * 0.24, H + 30); g.closePath(); g.fill(); } g.fillRect(0, H + 14, w, 60);
  for (let i = 0; i < 120; i++) { g.fillStyle = ['#ffe08a', '#ffc46a', '#fff4d0'][i % 3]; g.beginPath(); g.ellipse(r() * w, H + 2 + r() * 14, 1.5, 2.2, 0, 0, TAU); g.fill(); }
  g.globalCompositeOperation = 'destination-in'; const e = g.createLinearGradient(0, 0, 0, h); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(0.08, '#000'); e.addColorStop(0.95, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
};
// het dal van bovenaf: besneeuwde velden in het maanlicht, donker bos, een bevroren meer, dorpen vol ramen, en wegen met auto's
export const dal = () => {
  const N = [104, 116, 200], r = toeval(67), DORP = Array.from({ length: 13 }, (_, i) => { const a = (i + 0.15 + r() * 0.7) / 13 * TAU, d = 300 + r() * 760; return [Math.sin(a) * d, Math.cos(a) * d, 46 + r() * 50, a, d]; }), MEER = [[Math.sin(0.5) * 560, Math.cos(0.5) * 560, 120, 0.6], [Math.sin(3.6) * 620, Math.cos(3.6) * 620, 140, 2.1]];
  const bijDorp = rooster(DORP.map((q) => [q[0], q[1], q[2] * 1.9, q[2]])), bijMeer = rooster(MEER.map((q) => [q[0], q[1], q[2] * 1.1, q[2], Math.cos(q[3]), Math.sin(q[3])]));
  const kleur = (x, z, fr, fa, u) => {
    const f = fr > fa ? fr : fa, n = 0.5 + 0.5 * sn(x * 0.008 + 2 * sn(z * 0.006)) * sn(z * 0.0094 + 1.3 * sn(x * 0.005)); u[0] = 96 + 40 * n; u[1] = 118 + 42 * n; u[2] = 198 + 32 * n;
    // het bos: vlekken met een ruwe rand
    const b = sn(x * 0.0125 + 1.8 * sn(z * 0.009 + 2)) + sn(z * 0.0142 + 1.6 * sn(x * 0.011)) + 0.34 * sn(x * 0.06 + z * 0.03) + 0.26 * sn(z * 0.075 - x * 0.05), k = Math.max(0, Math.min(1, (b - 0.62) * 3.2)); if (k > 0) { const q = f < 9 ? 0.72 + 0.5 * gok2(Math.floor(x / 5), Math.floor(z / 5)) * (1 - f / 9) : 0.95; u[0] += (22 * q - u[0]) * k; u[1] += (34 * q - u[1]) * k; u[2] += (90 * q - u[2]) * k; }
    const m = bijMeer(x, z); if (m) for (const [mx, mz, , R, ch, sh] of m) { const dx = x - mx, dz = z - mz, d = Math.hypot(dx * ch + dz * sh, (dz * ch - dx * sh) * 1.9) / R * (1 + 0.08 * sn(Math.atan2(dz, dx) * 5)); const q = Math.max(0, Math.min(1, (1 - d) * R / Math.max(4, f))); if (q > 0) { const s = 0.5 + 0.5 * sn(x * 0.05 + z * 0.02 + 2 * sn(z * 0.02)); u[0] += (120 + 40 * s - u[0]) * q; u[1] += (160 + 40 * s - u[1]) * q; u[2] += (236 - u[2]) * q; } }
    // twee wegen, met een warme gloed
    for (let i = 0; i < 2; i++) { const d = Math.abs(i ? z + 420 - 120 * sn(x * 0.0031 + 2.2) - x * 0.22 : z - 150 - 120 * sn(x * 0.0042 + 0.4) - x * 0.22); if (d > 26 && d > 5 + f) continue; const q = dek(d, 5, f), gl = Math.max(0, 1 - d / 26) * 0.3; u[0] += (255 - u[0]) * gl; u[1] += (190 - u[1]) * gl; if (q > 0) { u[0] += (70 - u[0]) * q; u[1] += (70 - u[1]) * q; u[2] += (120 - u[2]) * q; } }
    // rond elk dorp ligt licht op de sneeuw
    const v = bijDorp(x, z); if (v) for (const [dx, dz, , R] of v) { const d = Math.hypot(x - dx, z - dz) / R; if (d < 1.9) { const q = (1 - d / 1.9) ** 2 * 0.72; u[0] += (255 - u[0]) * q; u[1] += (206 - u[1]) * q; u[2] += (150 - u[2]) * q; } }
  };
  const lamp = (g, x, y, R, c = '255,222,140') => { const z = g.createRadialGradient(x, y, 0, x, y, R); z.addColorStop(0, `rgba(${c},1)`); z.addColorStop(0.25, `rgba(${c},0.6)`); z.addColorStop(1, `rgba(${c},0)`); g.fillStyle = z; g.fillRect(x - R, y - R, 2 * R, 2 * R); };
  const huis = (b, t, v) => (g, m) => { const k = (c) => mist(c, m * 0.8, N); g.fillStyle = k([92, 62, 60]); g.fillRect(-b / 2, -t, b, t); g.fillStyle = k([58, 40, 60]); g.fillRect(b * 0.1, -t, b * 0.4, t); g.fillStyle = k([222, 232, 255]); g.beginPath(); g.moveTo(-b * 0.66, -t + 0.6); g.lineTo(-b * 0.1, -t - b * 0.42); g.lineTo(b * 0.66, -t + 0.6); g.closePath(); g.fill(); g.fillStyle = k([150, 168, 226]); g.beginPath(); g.moveTo(-b * 0.1, -t - b * 0.42); g.lineTo(b * 0.66, -t + 0.6); g.lineTo(b * 0.1, -t + 0.6); g.closePath(); g.fill(); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if ((v + i + j) % 5) { g.fillStyle = '#ffdf8a'; g.fillRect(-b * 0.38 + i * b * 0.3, -t * (0.42 + j * 0.42), b * 0.17, t * 0.24); } lamp(g, -b * 0.15, -t * 0.5, b * 0.7, '255,200,110'); };
  const kerk = (g, m) => { const k = (c) => mist(c, m * 0.8, N); g.fillStyle = k([214, 206, 214]); g.fillRect(-4, -30, 8, 30); g.fillRect(2, -13, 20, 13); g.fillStyle = k([232, 238, 255]); g.beginPath(); g.moveTo(1, -13); g.lineTo(12, -22); g.lineTo(24, -13); g.closePath(); g.fill(); g.fillStyle = k([70, 96, 150]); g.beginPath(); g.moveTo(-5.4, -30); g.lineTo(0, -54); g.lineTo(5.4, -30); g.closePath(); g.fill(); g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(0, -25, 2.6, 0, TAU); g.fill(); for (const x of [7, 12, 17]) { g.beginPath(); g.ellipse(x, -6, 1.3, 3.2, 0, 0, TAU); g.fill(); } lamp(g, 0, -20, 12, '255,214,150'); };
  const auto = (g) => { lamp(g, -2, -1.4, 6, '255,244,210'); lamp(g, 3, -1.4, 4, '255,70,50'); }, dingen = [];
  DORP.forEach(([dx, dz, R], v) => { for (let i = 0; i < 40; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R, x = dx + Math.cos(a) * d, z = dz + Math.sin(a) * d; dingen.push([Math.atan2(x, z), Math.hypot(x, z), huis(8 + r() * 5, 5 + r() * 4, v + i)]); } dingen.push([Math.atan2(dx, dz), Math.hypot(dx, dz), kerk]); });
  for (let i = 0; i < 60; i++) { const x = (r() - 0.5) * 2400, [a, c, p] = i % 2 ? [150, 0.0042, 0.4] : [-420, 0.0031, 2.2], z = a + 120 * Math.sin(x * c + p) + x * 0.22, d = Math.hypot(x, z); if (d > 130) dingen.push([Math.atan2(x, z), d, auto]); }
  return uitzicht({ H: 130, nevel: N, ver: 2500 }, kleur, dingen);
};
