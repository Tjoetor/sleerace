// Arendsnest (23 dec, ronde 2 van stap 8): zomer in de Dolomieten. Roze rotspieken steken boven een zee van wolken uit, en de piste is een pad van kalksteen door een
// bloemenwei. Klimmers hangen aan hun touw, paragliders zweven voorbij, geiten staan op elke top en marmotten gluren uit hun hol. De arend laat je los in haar nest:
// een kom van takken met reuzeneieren. De rail gaat door het oog van een rotsnaald, en in het gat onder de laatste sprong wachten drie hongerige kuikens. Hier ligt geen sneeuw.
import { zetten, land, langs, publiek, toeval, horizon, zwermen, sprieten, wolkzee, DIEPTE } from './wereldhulp.js';
import { klaar, naarBaan, chalet } from './wereld-berg.js';
import { plaat, grondbeeld } from './wereld-ronde1.js';
import { rook } from './wereld-ronde2.js';
import { vormhulp } from './vormhulp.js';
import { arend } from './arend3d.js';
import { railAt } from './track.js';

const PI = Math.PI, WIT = 0xfffaf2, ZWART = 0x1c1a22, ROOD = 0xe0402e, GEEL = 0xffc928, BLAUW = 0x3f7af0, GRAS = 0x7fb344, GRAS2 = 0x5c8f34, HOUT = 0x8a5a34, HOUT2 = 0x6a4326, STRO = 0xe0b464, KALK = 0xf0d9c0, ROZE = 0xe2ab92, HUID = 0xf2c39c;
const donker = (W) => W.licht === 'nacht', sprong = (W) => (W.gaps || []).filter((q) => (q.path || 0) === 0).pop();
const nestVan = (W) => { const q = (W.arenden || [])[0]; return q ? { s0: q.s1 + 9, s1: Math.min(q.s1 + 118, W.sA - 62) } : null; };   // waar de arend je loslaat
const naaldVan = (W) => { const q = (W.rails || []).find((r) => (r.path || 0) === 0 && r.soort !== 'arend' && r.s0 > W.sB); if (!q) return null; const A = {}; let b = null; for (let s = q.s0; s < q.s1; s += 1) { railAt(q, s, A); if (!b || A.h > b.h) b = { s, d: A.d, h: A.h }; } return b.h > 13 ? b : null; };   // het hoogste punt van de rail

// ---------- het wegdek: een pad van kalksteen, met gras dat over de rand groeit, klauwafdrukken en veren (tegel van 16 m, het midden van de piste ligt op de naad) ----------
const pad = (g, w, h) => {
  const r = toeval(41), m = w / 16, rond = (x, y, R, f) => { for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { if (x + ox < -R || x + ox > w + R || y + oy < -R || y + oy > h + R) continue; g.save(); g.translate(x + ox, y + oy); f(); g.restore(); } };
  g.fillStyle = '#e9d2b2'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, R = (0.8 + r() * 1.5) * m, k = i % 2 ? '250,236,212' : '212,176,146'; rond(x, y, R, () => { const z = g.createRadialGradient(0, 0, 0, 0, 0, R); z.addColorStop(0, `rgba(${k},0.5)`); z.addColorStop(1, `rgba(${k},0)`); g.fillStyle = z; g.fillRect(-R, -R, 2 * R, 2 * R); }); }
  // platte stenen in het pad
  for (let i = 0; i < 64; i++) { const x = (r() - 0.5) * w * 0.86, y = r() * h, R = (0.32 + r() * 0.42) * m, a = r() * 6, k = ['#f8ead6', '#f0d8bc', '#e6bfa4', '#fbf2e4'][i % 4], n = 6 + (i % 3), P = Array.from({ length: n }, (_, q) => [Math.cos(q / n * 6.283) * (0.82 + r() * 0.3), Math.sin(q / n * 6.283) * (0.6 + r() * 0.25)]); rond((x + w) % w, y, R * 1.3, () => { g.rotate(a); g.scale(R, R); g.lineJoin = 'round'; g.beginPath(); P.forEach(([u, v]) => g.lineTo(u, v + 0.09)); g.closePath(); g.fillStyle = 'rgba(150,108,84,0.42)'; g.fill(); g.beginPath(); P.forEach(([u, v]) => g.lineTo(u, v)); g.closePath(); g.fillStyle = k; g.fill(); }); }
  for (let i = 0; i < 1500; i++) { const x = r() * w, y = r() * h, R = 1.2 + r() * 2.6; g.fillStyle = ['rgba(255,248,232,0.7)', 'rgba(168,124,98,0.5)', 'rgba(222,170,146,0.7)'][i % 3]; g.beginPath(); g.ellipse(x, y, R, R * 0.7, r() * 3, 0, 7); g.fill(); }
  // klauwafdrukken: drie tenen naar voren, één naar achter
  const klauw = (x, y, a) => rond(x, y, m, () => { g.rotate(a); g.strokeStyle = 'rgba(150,96,66,0.55)'; g.lineCap = 'round'; for (const [q, L, d] of [[-0.62, 0.62, 0.15], [0, 0.74, 0.16], [0.62, 0.62, 0.15], [PI, 0.4, 0.14]]) { g.lineWidth = d * m; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(q) * L * m, -Math.cos(q) * L * m); g.stroke(); } });
  for (let i = 0; i < 5; i++) for (const k of [-1, 1]) klauw((3.3 + k * 0.7) * m, (i + 0.25 + (k > 0 ? 0.5 : 0)) / 5 * h, k * 0.12);
  // veren
  for (let i = 0; i < 9; i++) { const x = (i % 2 ? 12.6 : 2.2) * m + (r() - 0.5) * 3 * m, y = (i + r() * 0.6) / 9 * h; rond(x, y, m, () => { g.rotate(r() * 6); g.scale(m, m); g.fillStyle = i % 3 ? 'rgba(122,78,46,0.8)' : 'rgba(255,252,244,0.95)'; g.beginPath(); g.moveTo(0, 0.55); g.quadraticCurveTo(-0.24, 0, 0, -0.55); g.quadraticCurveTo(0.24, 0, 0, 0.55); g.fill(); g.strokeStyle = i % 3 ? 'rgba(240,214,176,0.9)' : 'rgba(190,164,140,0.9)'; g.lineWidth = 0.04; g.beginPath(); g.moveTo(0, 0.66); g.lineTo(0, -0.46); g.stroke(); }); }
  // het gras langs de rand (8 m uit het midden = halverwege de tegel)
  for (let i = 0; i < 420; i++) { const q = (r() + r() - 1), x = w / 2 + q * 1.7 * m, y = r() * h, R = (0.12 + r() * 0.3) * m * (1.2 - Math.abs(q) * 0.7), k = ['#79ad40', '#8fc050', '#69993a'][i % 3]; rond(x, y, R, () => { g.fillStyle = k; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); }); }
  g.lineCap = 'round'; for (let i = 0; i < 900; i++) { const q = (r() + r() - 1), x = w / 2 + q * 2.0 * m, y = r() * h, L = (0.12 + r() * 0.2) * m; g.strokeStyle = ['#a9d466', '#5f8f34', '#8abb4a'][i % 3]; g.lineWidth = 1.6 + r() * 1.6; for (const o of [0, y < 40 ? h : -h]) { g.beginPath(); g.moveTo(x, y + o); g.lineTo(x + (r() - 0.5) * L, y + o - L); g.stroke(); } }
  for (let i = 0; i < 60; i++) { const x = w / 2 + (r() - 0.5) * 2.4 * m, y = r() * h, R = 0.07 * m, k = ['#ffffff', '#ffd83a', '#ff7ab4', '#5f86ff'][i % 4]; rond(x, y, R * 3, () => { g.fillStyle = k; for (let j = 0; j < 5; j++) { g.rotate(1.2566); g.beginPath(); g.arc(R, 0, R * 0.7, 0, 7); g.fill(); } g.fillStyle = '#ffb42a'; g.beginPath(); g.arc(0, 0, R * 0.6, 0, 7); g.fill(); }); }
};
// de rots: zachte lagen van crème en roze, met staande plooien en lange barsten zoals in de Dolomieten (24 x 24 m, loopt rond)
const lagen = (g, w, h) => {
  const r = toeval(17), K = ['#f3dfcd', '#ecccb8', '#f7e8da', '#e9c4ae', '#f1d9c6', '#e4bba6', '#f5e3d3', '#eccab4'], H = K.map(() => 0.5 + r() * 1.0), T = H.reduce((a, b) => a + b, 0), golf = (x, j) => { const a = x / w * 2 * PI; return 7 * Math.sin(a + j * 1.7) + 4 * Math.sin(a * 3 + j * 2.9) + ((Math.floor(x / w * 16) * 7 + j * 5) % 3 - 1) * 5; };
  g.fillStyle = K[K.length - 1]; g.fillRect(0, 0, w, h); let y = 0;
  K.forEach((k, j) => { const vlak = (dy) => { g.beginPath(); g.moveTo(0, h + 20); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + dy + (j ? golf(x, j) : 0)); g.lineTo(w, h + 20); g.fill(); }; if (j) { g.fillStyle = 'rgba(150,96,88,0.26)'; vlak(-3); } g.fillStyle = k; vlak(j ? 1 : -20); y += H[j] / T * h; });
  for (let i = 0; i < 22; i++) { const x = r() * w, b = w * (0.02 + r() * 0.05), z = g.createLinearGradient(x - b, 0, x + b, 0), k = i % 2 ? '255,250,242' : '158,104,100'; z.addColorStop(0, `rgba(${k},0)`); z.addColorStop(0.5, `rgba(${k},0.26)`); z.addColorStop(0.62, `rgba(${k},0)`); g.fillStyle = z; g.fillRect(x - b, 0, 2 * b, h); }
  for (let i = 0; i < 60; i++) { const x = 12 + r() * (w - 24), y0 = r() * h, L = h * (0.1 + r() * 0.4); g.strokeStyle = i % 5 ? `rgba(132,82,80,${0.14 + r() * 0.2})` : 'rgba(206,120,84,0.16)'; g.lineWidth = i % 5 ? 1.2 + r() * 2.6 : 10 + r() * 14; const a = (r() - 0.5) * 12, b = (r() - 0.5) * 12; for (const o of [0, -h]) { g.beginPath(); g.moveTo(x, y0 + o); g.lineTo(x + a, y0 + o + L * 0.5); g.lineTo(x + b, y0 + o + L); g.stroke(); } }
};
// het vlechtwerk op de bodem van het nest: takjes, stro en dons
const vlechtwerk = (g, w, h) => {
  const r = toeval(52); g.fillStyle = '#d2a566'; g.fillRect(0, 0, w, h); g.lineCap = 'round';
  for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * h, a = r() * PI, L = w * (0.06 + r() * 0.13), k = ['#b88650', '#c2935a', '#e2be82', '#ecd09a', '#a8764a'][i % 5]; g.strokeStyle = k; g.lineWidth = i % 5 > 1 && i % 5 < 4 ? 3 : 5 + r() * 5; for (const ox of [0, x < w / 2 ? w : -w]) for (const oy of [0, y < h / 2 ? h : -h]) { g.beginPath(); g.moveTo(x + ox - Math.cos(a) * L, y + oy - Math.sin(a) * L); g.lineTo(x + ox + Math.cos(a) * L, y + oy + Math.sin(a) * L); g.stroke(); } }
  for (let i = 0; i < 12; i++) { const x = w * (0.06 + r() * 0.88), y = h * (0.06 + r() * 0.88), R = 7 + r() * 7; g.save(); g.translate(x, y); g.rotate(r() * 6); g.fillStyle = 'rgba(255,253,246,0.92)'; g.beginPath(); g.ellipse(0, 0, R, R * 0.36, 0, 0, 7); g.fill(); g.restore(); }
};

// ---------- de verte: drie rijen torens van roze rots, brede blokken en spitse naalden, met de zon op hun rechterkant en wolken ertussen ----------
const pieken = (nacht) => (g, w, h) => {
  const Y = h * 0.894, r = toeval(29), LICHT = nacht ? ['#7a6aa8', '#a183b2', '#c696aa'] : ['#ead0d4', '#f7d6c4', '#ffe6cf'], DONKER = nacht ? ['#564c90', '#5e4a84', '#5a4070'] : ['#c4b0cf', '#cda7b6', '#bd8f98'], WOLK = nacht ? '96,88,146' : '252,236,228', GROEN = nacht ? ['#46587a', '#3c5268', '#334a58'] : ['#a9bfa0', '#9dbb80', '#86ac58'];
  const toren = (x, b, H, j, z, blok) => {
    const q = (k) => { const v = Math.sin(z * 91.7 + k * 12.9898) * 43758.5; return v - Math.floor(v); }, X = (a) => x + a * b, V = (c) => Y + 6 - c * H;
    const rand = blok ? [[-1.5, 0], [-1.14, 0.16 + 0.1 * q(1)], [-1.02, 0.28], [-0.97, 0.6 + 0.12 * q(2)], [-0.87, 0.7], [-0.83, 0.88 + 0.08 * q(3)], [-0.58, 0.97], [-0.5, 0.86 + 0.07 * q(4)], [-0.22, 0.93], [-0.12, 1], [0.2, 0.97], [0.28, 0.88], [0.5, 0.94 + 0.06 * q(5)], [0.74, 0.9], [0.82, 0.72 + 0.12 * q(6)], [0.95, 0.68], [1.0, 0.32], [1.16, 0.16 + 0.1 * q(7)], [1.5, 0]]
      : [[-1.6, 0], [-1.15, 0.16 + 0.1 * q(1)], [-0.98, 0.26], [-0.9, 0.46 + 0.1 * q(2)], [-0.7, 0.55], [-0.62, 0.7 + 0.08 * q(3)], [-0.42, 0.78], [-0.32, 0.9], [-0.13, 0.95], [-0.02 + 0.1 * q(4), 1.05], [0.13, 0.93], [0.34, 0.86 + 0.05 * q(5)], [0.42, 0.7], [0.66, 0.64 + 0.08 * q(6)], [0.78, 0.45], [0.95, 0.4], [1.03, 0.22], [1.2, 0.15], [1.6, 0]];
    const vorm = () => { g.beginPath(); rand.forEach(([a, c]) => g.lineTo(X(a), V(c))); g.closePath(); }, veeg = (kl, pts) => { g.fillStyle = kl; g.beginPath(); pts.forEach(([a, c]) => g.lineTo(X(a), V(c))); g.closePath(); g.fill(); };
    vorm(); g.fillStyle = LICHT[j]; g.fill(); g.save(); vorm(); g.clip();
    veeg(DONKER[j], [[-1.8, 1.2], ...Array.from({ length: 8 }, (_, i) => [0.02 + (q(20 + i) - 0.5) * 0.42 - i * 0.02, 1.12 - i * 0.16]), [-1.8, -0.1]]);   // de schaduwkant, langs een grillige ribbe
    const plooi = (kl, a, top, L, br) => veeg(kl, [[a, top], [a + br, top - 0.04], [a + br * 1.5, top - L * 0.6], [a + br * 1.1, top - L], [a + br * 0.2, top - L * 0.8]]);
    for (let k = 0; k < 4; k++) plooi(nacht ? 'rgba(190,160,220,0.2)' : 'rgba(255,226,214,0.34)', -0.92 + k * 0.25 + 0.1 * q(30 + k), 0.45 + 0.45 * q(34 + k), 0.25 + 0.3 * q(38 + k), 0.05 + 0.07 * q(42 + k));
    for (let k = 0; k < 4; k++) plooi(nacht ? 'rgba(60,40,100,0.34)' : 'rgba(178,112,110,0.3)', 0.12 + k * 0.23 + 0.08 * q(50 + k), 0.5 + 0.42 * q(54 + k), 0.25 + 0.32 * q(58 + k), 0.04 + 0.06 * q(62 + k));
    g.lineWidth = 1.2 + j * 0.6; for (let k = 0; k < 3; k++) { const c = 0.26 + k * 0.23 + 0.1 * q(70 + k), a0 = -1 + 0.5 * q(74 + k), a1 = 0.4 + 0.6 * q(78 + k); g.strokeStyle = nacht ? 'rgba(230,210,250,0.24)' : 'rgba(255,252,244,0.55)'; g.beginPath(); g.moveTo(X(a0), V(c)); for (let i = 1; i <= 5; i++) g.lineTo(X(a0 + (a1 - a0) * i / 5), V(c + (q(82 + k * 6 + i) - 0.5) * 0.035)); g.stroke(); }
    veeg(GROEN[j], [[-1.7, -0.05], [-1.2, 0.19], [-0.7, 0.1 + 0.05 * q(90)], [-0.2, 0.17], [0.3, 0.07], [0.8, 0.18], [1.2, 0.16], [1.7, -0.05]]); g.restore();
  };
  [0, 1, 2].forEach((j) => {
    const n = [8, 6, 5][j], H0 = h * [0.5, 0.6, 0.66][j];
    for (let i = 0; i < n; i++) {
      const mid = (i + 0.2 + r() * 0.6) / n * w, top = H0 * (0.5 + r() * 0.5), nt = 3 + Math.floor(r() * 4), T = []; for (let q = 0; q < nt; q++) { const blok = r() < 0.45, b = top * (blok ? 0.17 + r() * 0.1 : 0.1 + r() * 0.05), u = (q + 0.5) / nt * 2 - 1; T.push([u * nt * top * 0.13 + (r() - 0.5) * 8, b, top * (1 - 0.5 * u * u) * (0.6 + r() * 0.44), r(), blok]); }
      T.sort((a, b) => b[2] - a[2]); for (const o of [-w, 0, w]) { if (mid + o < -240 || mid + o > w + 240) continue; for (const [dx, b, H, z, blok] of T) toren(mid + o + dx, b, H, j, z, blok); }
    }
    for (let i = 0; i < 90; i++) { const u = r(), x = r() * w, y = Y - h * (0.01 + u * u * 0.1), R = h * (0.03 + r() * 0.05) * (1 + j * 0.3); for (const o of [0, x < 90 ? w : -w]) { const z = g.createRadialGradient(x + o, y, 0, x + o, y, R); z.addColorStop(0, `rgba(${WOLK},0.55)`); z.addColorStop(1, `rgba(${WOLK},0)`); g.fillStyle = z; g.fillRect(x + o - R, y - R, 2 * R, 2 * R); } }
    const q = g.createLinearGradient(0, Y - h * 0.15, 0, Y + 8); q.addColorStop(0, `rgba(${WOLK},0)`); q.addColorStop(1, `rgba(${WOLK},${[0.95, 0.88, 0.85][j]})`); g.fillStyle = q; g.fillRect(0, Y - h * 0.15, w, h * 0.15 + 8);
  });
  { const q = g.createLinearGradient(0, Y + 6, 0, h); q.addColorStop(0, `rgba(${WOLK},1)`); q.addColorStop(1, `rgba(${WOLK},0)`); g.fillStyle = q; g.fillRect(0, Y + 6, w, h - Y); }
};

// ---------- een rotsnaald: rotskanten die met richels smaller worden; op de richels groeit gras. delen = [[x, z, straal, hoogte, zaad]]; uv in meters, zodat de lagen overal even dik zijn ----------
const naaldvorm = (THREE, delen) => {
  const pos = [], uv = [], kl = [], K = new THREE.Color(), n = 9;
  for (const [x0, z0, R, H, zaad] of delen) {
    const r = toeval(zaad), kant = Array.from({ length: n }, () => 0.76 + r() * 0.4), prof = [[-4, 1.3, 0], [0, 1.12, 0]], m = 2 + Math.round(H / 14); let q = 1, y = 0;
    for (let j = 0; j < m; j++) { const y1 = H * Math.pow((j + 1) / m, 0.9); prof.push([(y + y1) / 2, q * (0.94 + r() * 0.1), 0], [y1, q * 0.9, 0]); q *= 0.7 + r() * 0.16; if (j < m - 1) prof.push([y1 + 0.4, q, 1]); y = y1; }
    const ring = prof.map(([yy, s], j) => Array.from({ length: n + 1 }, (_, i) => { const a = (i % n) / n * 2 * PI + zaad, k = kant[i % n] * (1 + 0.1 * Math.sin((i % n) * 3.7 + j * 2.3)); return [x0 + Math.cos(a) * R * s * k, yy + (j > 1 ? 0.45 * Math.sin((i % n) * 2.1 + zaad) : 0), z0 + Math.sin(a) * R * s * k, i / n * Math.max(1, Math.round(2 * PI * R / 24)), yy / 24]; }));
    const drie = (a, b, c, k) => { for (const p of [a, b, c]) { pos.push(p[0], p[1], p[2]); uv.push(p[3], p[4]); kl.push(...k); } }, gras = K.setHex(GRAS).toArray(), top = K.setHex(0x9cc85a).toArray();
    for (let j = 0; j < ring.length - 1; j++) for (let i = 0; i < n; i++) { const f = 0.78 + 0.24 * Math.min(1, Math.max(0, prof[j][0] / H)) + 0.07 * Math.sin(i * 2.7 + zaad), k = prof[j + 1][2] ? gras : [f, f, f * 1.02], a = ring[j][i], b = ring[j][i + 1], c = ring[j + 1][i], d = ring[j + 1][i + 1]; drie(a, c, b, k); drie(b, c, d, k); }
    const e = ring[ring.length - 1], t = [x0, y + R * 0.2, z0, 0.5, (y + R * 0.2) / 24]; for (let i = 0; i < n; i++) drie(e[i], t, e[i + 1], top);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(kl, 3)); g.computeVertexNormals(); return g;
};
// een pol bloemen: elk bloemblaadje is twee driehoeken
const bloempol = (THREE, kleur, hart, zaad) => {
  const r = toeval(zaad), pos = [], nor = [], kl = [], c = new THREE.Color(), drie = (a, b, d, k) => { c.setHex(k); for (const p of [a, b, d]) { pos.push(...p); nor.push(0, 1, 0); kl.push(c.r, c.g, c.b); } };
  for (let i = 0; i < 6; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 0.75, x = Math.cos(a) * q, z = Math.sin(a) * q, h = 0.34 + r() * 0.36, R = 0.17 + r() * 0.07; drie([x - 0.03, 0, z], [x + 0.03, 0, z], [x, h, z], GRAS2);
    for (let j = 0; j < 5; j++) { const b = j * 1.2566 + a, p = (e, s, dy) => [x + Math.cos(b + e) * R * s, h + dy, z + Math.sin(b + e) * R * s]; drie([x, h, z], p(-0.5, 0.75, 0.05), p(0, 1.15, 0.09), kleur); drie([x, h, z], p(0, 1.15, 0.09), p(0.5, 0.75, 0.05), kleur); }
    for (let j = 0; j < 3; j++) { const b = j * 2.094, p = (e) => [x + Math.cos(b + e) * R * 0.34, h + 0.05, z + Math.sin(b + e) * R * 0.34]; drie([x, h + 0.12, z], p(0), p(2.094), hart); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(kl, 3)); return g;
};
// losse vormen met kleur aan elkaar, elk met een eigen matrix (een spiegeling draait de driehoeken terug om)
const samen = (THREE, l) => {
  const uit = { position: [], normal: [], color: [] };
  for (const [g0, m] of l) { const g = g0.clone(); if (m) g.applyMatrix4(m); const om = m && m.determinant() < 0, n = g.attributes.position.count; for (const k of ['position', 'normal', 'color']) { const a = g.attributes[k]; for (let i = 0; i < n; i += 3) for (const j of om ? [i, i + 2, i + 1] : [i, i + 1, i + 2]) uit[k].push(a.getX(j), a.getY(j), a.getZ(j)); } }
  const g = new THREE.BufferGeometry(); for (const k in uit) g.setAttribute(k, new THREE.Float32BufferAttribute(uit[k], 3)); return g;
};
// de arend met haar vleugels wijd (kijkt naar +x); op = hoe hoog ze haar vleugels houdt
const wijd = (THREE, M, op = 0.32) => {
  const D = arend(THREE, M), li = M.lijm(D.lijf), bi = M.lijm(D.binnen), bu = M.lijm(D.buiten), X = (a) => new THREE.Matrix4().makeRotationX(a), l = [[li, null]];
  for (const k of [1, -1]) { const S = new THREE.Matrix4().makeScale(1, 1, k), A = S.clone().multiply(X(-op).setPosition(0.1, 0.2, 0.42)); l.push([bi, A], [bu, A.clone().multiply(X(op * 0.7).setPosition(0, 0, 1.88))]); }
  return samen(THREE, l);
};

const decor = (D) => {
  const { THREE, W, F, scene, tikken, bankY, grond } = D, H = klaar(D), { M, l, vk, dub } = H, V = vormhulp(THREE, M), { twee, ei, slurf } = V, P = W.main, r = toeval(77), nacht = donker(W);
  horizon(D, nacht ? wolkzee(0x5c548e, 0x9a92cc, 0x3a3668) : wolkzee(0xfceae2, 0xffffff, 0xd8b4c4), DIEPTE);
  horizon(D, pieken(nacht), { w: 2048, h: 512, laag: -0.05, hoog: 0.42, keer: 2, orde: -6.6 });

  // ---- rotsnaalden: dichtbij naast de piste en groter in de verte; op de toppen staan geiten, en aan sommige hangt een klimmer
  const rots = new THREE.MeshLambertMaterial({ map: plaat(D, 512, 512, lagen, [1, 1]), vertexColors: true, color: nacht ? 0xc8b8e0 : 0xffffff });
  const N = [naaldvorm(THREE, [[0, 0, 7.6, 29, 3], [8.6, 2.0, 5.4, 18, 8], [-7.8, 3.0, 4.6, 12, 5]]), naaldvorm(THREE, [[0, 0, 9.4, 21, 11], [-8.4, -2.0, 6.4, 34, 14]]), naaldvorm(THREE, [[0, 0, 6.6, 40, 21], [6.8, -3.4, 5.6, 26, 23], [-6.2, 4.2, 5.4, 15, 26]])], TOP = [[0, 30.5, 0], [-8.4, 35.2, -2.0], [0, 41.3, 0]];
  const dicht = land(D, { stap: 58, van: 23, tot: 44, zaad: 7 }).map((q) => [q[0], q[1] - 0.5, q[2], q[6] * 6.3, 0.5 + (q[6] * 7 % 1) * 0.42, q]), ver = land(D, { stap: 44, van: 62, tot: 170, zaad: 19 }).map((q) => [q[0], q[1] - 2, q[2], q[6] * 6.3, 0.9 + (q[6] * 5 % 1) * 0.9]);
  N.forEach((g, i) => { zetten(THREE, scene, g, rots, dicht.filter((_, j) => j % 3 === i).map((q) => q.slice(0, 5))); zetten(THREE, scene, g, rots, ver.filter((_, j) => j % 3 === i), false); });
  { const top = [], klim = []; dicht.forEach((q, j) => { const [x, y, z] = TOP[j % 3], c = Math.cos(q[3]), s = Math.sin(q[3]), sc = q[4], X = q[0] + (x * c + z * s) * sc, Z = q[2] + (z * c - x * s) * sc; if (j % 2 === 0) top.push([X, q[1] + y * sc - 0.15, Z, naarBaan(q[5]) - PI / 2, 1.5]); else { const a = naarBaan(q[5]), R = [7.6, 9.4, 6.6][j % 3] * 0.96 * sc; klim.push([(j % 3 === 1 ? q[0] : X) + Math.sin(a) * R, q[1] + (j % 3 === 1 ? 20 : y) * sc * 0.5, (j % 3 === 1 ? q[2] : Z) + Math.cos(a) * R, a, 1.7]); } });
    zetten(THREE, scene, M.geit(0), vk, top.filter((_, i) => i % 2 === 0)); zetten(THREE, scene, M.geit(1), vk, top.filter((_, i) => i % 2));
    const klimmer = (jas, helm) => l([[M.rol(0.025, 7, 0, 4.2, 0.1, 0, 0, 0, 0.025, 4), WIT], [M.bol(0.26, 0, 0.62, 0, 0.9, 1.25, 0.75, 8), jas], [M.bol(0.18, 0, 1.12, 0.02, 1, 1, 1, 8), HUID], [M.zet(new THREE.SphereGeometry(0.21, 10, 6, 0, 2 * PI, 0, PI / 2), 0, 1.15, 0.02), helm], [M.doos(0.34, 0.42, 0.2, 0, 0.66, 0.24), helm], ...twee((s) => [[M.rol(0.055, 0.5, s * 0.22, 1.12, -0.12, 0.5, 0, -s * 0.5, 0.05, 5), jas], [M.rol(0.075, 0.56, s * 0.2, 0.16, -0.14, -0.6, 0, s * 0.3, 0.06, 5), 0x3a4468], [M.bol(0.09, s * 0.28, -0.1, -0.3, 1, 0.7, 1.4, 6), HOUT2]])]);
    const kg = [klimmer(ROOD, GEEL), klimmer(BLAUW, WIT), klimmer(0xff8a1f, BLAUW)].map((g, i) => zetten(THREE, scene, g, vk, klim.filter((_, j) => j % 3 === i), false)); tikken.push((t) => kg.forEach((m, i) => { if (m) m.position.y = Math.sin(t * 0.8 + i * 2) * 1.1; })); }

  // ---- de bloemenwei: gras, vier soorten bloemen, keien en kruipdennen
  zetten(THREE, scene, sprieten(THREE, 15, 0.6, 0.62, [0x4f7d2c, 0x9ccb4e, 0xc9e072]), dub, land(D, { stap: 1.7, van: 1.3, tot: 13, zaad: 5 }).map((q) => [q[0], q[1] - 0.08, q[2], q[6] * 6, 0.9 + q[6] * 0.7]), false);
  { const bl = land(D, { stap: 1.5, van: 1.7, tot: 15, zaad: 37 }); [[0x3f66f0, WIT], [0xf2508c, GEEL], [0xffd02a, 0xf09a10], [0xffffff, GEEL]].forEach(([a, b], i) => zetten(THREE, scene, bloempol(THREE, a, b, 60 + i), dub, bl.filter((_, j) => (j + Math.floor(j / 9)) % 4 === i).map((q) => [q[0], q[1] - 0.06, q[2], q[6] * 6, 1.05 + q[6] * 0.6]), false)); }
  const kei = (() => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.8 + 0.3 * Math.abs(Math.sin(x * 3.3 + z * 2.1) * Math.cos(y * 2.9 + x)); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return l([[g, (x, y) => (y > 0.5 ? 0xfdf0e0 : y > 0 ? KALK : ROZE)]]); })();
  zetten(THREE, scene, kei, vk, land(D, { stap: 10, van: 2.8, tot: 26, zaad: 29 }).map((q) => [q[0], q[1] + 0.1, q[2], q[6] * 6, [0.6 + q[6] * 1.4, 0.5 + q[6] * 1.1, 0.7 + (q[6] * 5 % 1) * 1.2]]));
  zetten(THREE, scene, l([[0, 0.7, 0, 1.0], [1.0, 0.5, 0.3, 0.75], [-0.9, 0.5, -0.3, 0.8], [0.2, 0.45, -0.9, 0.7]].map(([x, y, z, R], i) => [M.zet(new THREE.IcosahedronGeometry(R, 1), x, y, z, i, i, 0, 1, 0.75, 1), (a, b) => (b > 0.95 ? 0x6fa04a : b > 0.5 ? 0x4c8040 : 0x33602f)])), vk, land(D, { stap: 13, van: 4, tot: 24, zaad: 83 }).map((q) => [q[0], q[1] - 0.1, q[2], q[6] * 6, 0.9 + q[6] * 0.9]));

  // ---- marmotten die uit hun hol komen kijken
  { const mr = land(D, { stap: 17, van: 2.4, tot: 7, zaad: 91 }), hol = l([[M.zet(new THREE.SphereGeometry(1, 12, 6, 0, 2 * PI, 0, PI / 2), 0, 0, 0, 0, 0, 0, 1.15, 0.5, 1.0), (x, y) => (y > 0.34 ? 0xa87a4a : 0x8a6038)], [ei(0.45, 0.3, 0, 0.5, 0.34, 0.44, 12), 0x2c1c14]]); zetten(THREE, scene, hol, vk, mr.map((q) => [q[0], q[1] - 0.05, q[2], naarBaan(q) - PI / 2, 1.1]), false);
    const g = [0, 1, 2].map((i) => zetten(THREE, scene, M.marmot(), vk, mr.filter((_, j) => j % 3 === i).map((q) => { const a = naarBaan(q); return [q[0] + Math.sin(a) * 0.35, q[1] + 0.2, q[2] + Math.cos(a) * 0.35, a - PI / 2, 1.25]; }))); tikken.push((t) => g.forEach((m, i) => { if (m) m.position.y = -1.25 * (1 - Math.min(1, Math.max(0, 0.5 + 1.8 * Math.sin(t * 1.3 + i * 2.1)))); })); }

  // ---- steenmannetjes, rood-wit gemerkte palen en gele wegwijzers langs het pad, en berghutten met rook uit de schoorsteen
  { const pl = langs(D, 21, 1.7, { van: 18 }), st = l([[0, 0.22, 0.52, 0.3, KALK], [0.05, 0.62, 0.42, 0.24, ROZE], [-0.04, 0.96, 0.34, 0.2, 0xfdf0e0], [0.03, 1.24, 0.26, 0.17, ROZE], [0, 1.48, 0.17, 0.14, KALK]].map(([x, y, R, q, k], i) => [M.zet(new THREE.IcosahedronGeometry(R, 1), x, y, 0, i, i * 2, 0, 1, q / R * 1.1, 0.9), k])), paal = l([[M.rol(0.1, 2.2, 0, 1.0, 0, 0, 0, 0, 0.1, 7), HOUT], [M.rol(0.115, 0.2, 0, 1.92, 0, 0, 0, 0, 0.115, 7), ROOD], [M.rol(0.115, 0.2, 0, 1.72, 0, 0, 0, 0, 0.115, 7), WIT], [M.rol(0.115, 0.2, 0, 1.52, 0, 0, 0, 0, 0.115, 7), ROOD]]);
    zetten(THREE, scene, st, vk, pl.filter((q, i) => i % 4 < 2).map((q) => [q[0], q[1] - 0.05, q[2], q[3], 1.15])); zetten(THREE, scene, paal, vk, pl.filter((q, i) => i % 4 > 1).map((q) => [q[0], q[1] - 0.1, q[2], q[3], 1.1]));
    const wijzer = l([[M.rol(0.09, 3.2, 0, 1.5, 0, 0, 0, 0, 0.09, 7), HOUT2], ...[[2.75, 1], [2.3, -1], [1.85, 1]].map(([y, k]) => [V.plaat([[-0.75 * k, -0.17], [0.65 * k, -0.17], [0.95 * k, 0], [0.65 * k, 0.17], [-0.75 * k, 0.17]].sort((a, b) => 0 * (a[0] - b[0])), 0.07, 0.35 * k, y, 0.06), GEEL]), ...[2.75, 2.3, 1.85].map((y) => [M.doos(0.8, 0.07, 0.03, 0.1, y, 0.16), ZWART])]); zetten(THREE, scene, wijzer, dub, langs(D, 128, 2.4, { van: 128, om: true }).map((q) => [q[0], q[1] - 0.1, q[2], -W.main.th[Math.round(q[5] / 2)], 1.15]));
    const hut = land(D, { stap: 215, van: 17, tot: 24, zaad: 35, los: 0.4 }), dr = hut.map((q) => naarBaan(q) + 0.4 * (q[6] - 0.5)); zetten(THREE, scene, chalet(THREE, M, 0x7a6a62, 0xa06a3a), vk, hut.map((q, i) => [q[0], q[1] - 0.8, q[2], dr[i], 1.05])); rook(D, hut.map((q, i) => [q[0] + Math.cos(dr[i]) * 2.6, q[1] + 8.6, q[2] - Math.sin(dr[i]) * 2.6, 0.7]), { n: 4, kleur: nacht ? 0x9a90c0 : 0xfff6f0, hoog: 8, dekt: 0.4 }); }

  // ---- in de lucht: paragliders in drie kleuren, en arenden die rondjes draaien
  const glider = (a, b) => l([...Array.from({ length: 9 }, (_, i) => { const q = (i / 8 - 0.5) * 2.0; return [M.zet(new THREE.BoxGeometry(1.5, 0.14, 0.8), 0, 3.0 + Math.cos(q) * 3.2 - 1.2, Math.sin(q) * 3.4, q), i % 2 ? a : b]; }), ...twee((s) => [1.0, 2.4].map((z) => [M.rol(0.02, Math.hypot(4.2 - z * 0.35, z), 0, 2.6 - z * 0.2, s * z * 0.52, s * Math.atan2(z, 4.2 - z * 0.35), 0, 0, 0.02, 3), WIT])), [M.bol(0.3, 0, 0.6, 0, 1.0, 1.3, 0.8, 8), b], [M.bol(0.22, 0.04, 1.12, 0, 1, 1, 1, 8), a], ...twee((s) => [[M.rol(0.09, 0.8, 0.45, 0.3, s * 0.14, 0, 0, PI / 2 - 0.2, 0.07, 6), 0x3a4468]])]).rotateY(PI / 2 - 0.5);
  [[ROOD, WIT, 88, 17], [0x35c0b8, GEEL, 128, 30], [0xff8a1f, 0x7a4af0, 168, 44]].forEach(([a, b, v, h], i) => zwermen(D, glider(a, b), 0xffffff, { n: 1, zw: 2, los: true, slag: 0.001, breed: 0.02, ver: v, hoog: h, maat: 1.3 + i * 0.25 }));
  zwermen(D, l([[ei(0, 0, 0, 1.1, 0.34, 0.36, 10), HOUT2], [M.bol(0.3, 1.05, 0.1, 0, 1.1, 1, 1, 8), WIT], [M.kegel(0.13, 0.36, 1.45, 0.04, 0, 0, 0, -PI / 2, 5), GEEL], [M.doos(0.7, 0.06, 0.5, -1.2, 0, 0), WIT]]), 0x7a4e2c, { n: 2, zw: 2, los: true, slag: 2.0, breed: 2.8, ver: 110, hoog: 34 });

  // ---- wolken van dichtbij: ze vullen het dal onder de hangbrug en onder de vlucht, en drijven tussen de pieken
  { const wolk = (() => { const p = [], n = [], k = []; [[0, 0.3, 0, 1], [1.15, 0.1, 0.2, 0.74], [-1.2, 0.12, -0.1, 0.8], [0.45, 0.15, 0.95, 0.68], [-0.5, 0.12, -0.95, 0.66], [2.0, -0.05, -0.1, 0.45], [-2.05, -0.05, 0.25, 0.48]].forEach(([x, y, z, R]) => { const g = new THREE.IcosahedronGeometry(R, 2), a = g.attributes.position, b = g.attributes.normal; for (let i = 0; i < a.count; i++) { p.push(a.getX(i) + x, a.getY(i) * 0.8 + y, a.getZ(i) + z); n.push(b.getX(i), b.getY(i), b.getZ(i)); k.push(1, 1, 1); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g; })();
    const wm = new THREE.MeshLambertMaterial({ color: nacht ? 0xb0a8e0 : 0xffffff, emissive: nacht ? 0x2c2a58 : 0x8a727c }), lijst = [], plek = (s, d, h, sc, q = 0.42) => { P.at(s, F); lijst.push([F.x + Math.cos(F.th) * d, F.y + h, F.z + Math.sin(F.th) * d, r() * 6.3, [sc, sc * q, sc]]); };
    for (const z of (W.zeeen || []).filter((q) => q.soort === 'dal')) for (let s = z.s0 + 4; s < z.s1; s += 13) for (const k of [-1, 0, 1]) plek(s + (r() - 0.5) * 9, k * (19 + r() * 9) + (r() - 0.5) * 12, -10.8 - r() * 1.6 - (k ? 0 : 0.6), 6.5 + r() * 3.5, 0.34);
    for (const q of land(D, { stap: 82, van: 46, tot: 120, zaad: 63 })) lijst.push([q[0], q[1] + 9 + (q[6] * 9 % 1) * 20, q[2], q[6] * 6, [6 + q[6] * 6, 2.6 + q[6] * 2.4, 5 + q[6] * 4]]);
    const g = [0, 1].map((i) => zetten(THREE, scene, wolk, wm, lijst.filter((_, j) => j % 2 === i), false)); tikken.push((t) => g.forEach((m, i) => { if (m) { m.position.x = Math.sin(t * 0.16 + i * 2) * 3.2; m.position.y = Math.sin(t * 0.3 + i) * 0.4; } }));
    // en naalden die uit de wolken steken, naast de vlucht en de brug
    const nb = [[], [], []]; let j = 0; for (const z of (W.zeeen || []).filter((q) => q.soort === 'dal')) for (let s = z.s0 + 16; s < z.s1 - 8; s += 24) for (const k of [-1, 1]) { P.at(s + (r() - 0.5) * 10, F); const d = k * (24 + r() * 22), sc = 0.5 + r() * 0.36; nb[j++ % 3].push([F.x + Math.cos(F.th) * d, F.y - 15 - r() * 6, F.z + Math.sin(F.th) * d, r() * 6.3, sc]); } N.forEach((q, i) => zetten(THREE, scene, q, rots, nb[i])); }

  // ---- de hangbrug: twee poorten van boomstammen, dikke kabels met hangers en vlaggetjes
  for (const z of W.planken || []) {
    for (const s of [z.s0 - 3, z.s1 + 3]) { P.at(s, F); const X = (F.wr - F.wl) / 2 + 1.3, g = new THREE.Group(), m = new THREE.Mesh(l([...twee((k) => [[M.rol(0.42, 13, k * X, 4.2, 0, 0, 0, k * 0.05, 0.52, 9), HOUT2], [M.rol(0.55, 0.5, k * X, 1.2, 0, 0, 0, k * 0.05, 0.56, 9), STRO], [M.rol(0.52, 0.5, k * (X - 0.2), 8.6, 0, 0, 0, k * 0.05, 0.52, 9), STRO], ...[0, 1, 2].map((i) => { const q = V.plaat([[-0.2, 0], [0.2, 0], [0.32, -1.0], [0, -1.9], [-0.32, -1.0]], 0.06, k * (X * 0.35 + i * 1.0), 8.3, 0.5); return [q, (a, b) => (b < 7.1 ? HOUT2 : WIT)]; })]), [M.rol(0.34, X * 2 + 3.6, 0, 8.7, 0, 0, 0, PI / 2, 0.34, 9), HOUT], [M.rol(0.28, X * 2 + 2.4, 0, 9.9, 0, 0, 0, PI / 2, 0.28, 9), HOUT2]]), dub); m.castShadow = true; g.add(m); D.zet(g, s, (F.wl + F.wr) / 2, -0.3); }
    const vlag = [], hang = [], n = Math.round((z.s1 - z.s0 + 6) / 4); for (const k of [-1, 1]) { const pt = []; for (let i = 0; i <= n; i++) { const u = i / n; P.at(z.s0 - 3 + u * (z.s1 - z.s0 + 6), F); const d = k < 0 ? F.wl - 1.15 : F.wr + 1.15, h = 1.9 + 7.2 * (2 * u - 1) ** 2, p = [F.x + Math.cos(F.th) * d, F.y + h, F.z + Math.sin(F.th) * d]; pt.push(new THREE.Vector3(...p)); if (i && i < n) { hang.push([p[0], F.y + (h + 0.9) / 2, p[2], 0, [1, Math.max(0.1, h - 0.9), 1]]); vlag.push([p[0], p[1] - 0.05, p[2], -F.th + PI / 2, 1.25, [ROOD, GEEL, 0xffffff, BLAUW, 0x35c0b8][i % 5]]); } }
      const c = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt), n * 3, 0.13, 6), new THREE.MeshLambertMaterial({ color: 0x9a7a50 })); c.castShadow = true; scene.add(c); }
    zetten(THREE, scene, new THREE.CylinderGeometry(0.045, 0.045, 1, 5), new THREE.MeshLambertMaterial({ color: 0xb89a68 }), hang, false); const d = new THREE.BufferGeometry(); d.setAttribute('position', new THREE.Float32BufferAttribute([-0.42, 0, 0, 0.42, 0, 0, 0, -0.95, 0], 3)); d.computeVertexNormals(); zetten(THREE, scene, d, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: 0x333333 }), vlag, false);
  }

  // ---- het nest: takken in een kom rond de landing, een bodem van vlechtwerk, reuzeneieren en kuikens die over de rand kijken
  const tak = (() => { const g = l([[M.rol(0.17, 6.6, 0, 0, 0, 0, 0, PI / 2, 0.11, 6), (x) => [HOUT2, HOUT, 0x9a6a3c][Math.floor(x + 10) % 3]], [M.rol(0.07, 1.5, 1.4, 0.45, 0.1, 0.3, 0, -0.9, 0.04, 5), HOUT], [M.rol(0.06, 1.2, -1.6, -0.1, 0.45, 1.1, 0, -0.5, 0.04, 5), 0x9a6a3c]]); return g; })();
  const bos = (lijst) => { const im = new THREE.InstancedMesh(tak, vk, lijst.length), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), A = new THREE.Vector3(), S = new THREE.Vector3(); lijst.forEach(([x, y, z, ry, rz, sc], i) => im.setMatrixAt(i, M4.compose(A.set(x, y, z), Q.setFromEuler(E.set(0, ry, rz)), S.setScalar(sc)))); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); return im; };
  const kuiken = [M.kuiken(0), M.kuiken(1)], piep = (m, y0, i, k = 1) => tikken.push((t) => { const q = Math.abs(Math.sin(t * 3.4 + i * 1.7)); m.position.y = y0 + q * 0.55 * k; m.rotation.z = Math.sin(t * 2.1 + i) * 0.07; });
  { const z = nestVan(W); if (z) {
    const L = z.s1 - z.s0, tk = []; for (let s = z.s0; s < z.s1; s += 2.1) { const u = (s - z.s0) / L, hf = 0.3 + 0.7 * Math.pow(Math.sin(PI * Math.min(1, u * 0.94 + 0.05)), 0.7); P.at(s, F); for (const k of [-1, 1]) for (let i = 0; i < 6; i++) { const d = (k < 0 ? F.wl : F.wr) + k * (0.35 + i * 0.5 + r() * 0.3), h = 0.1 + i * 0.68 * hf + r() * 0.2; tk.push([F.x + Math.cos(F.th) * d, F.y + bankY(F, k < 0 ? F.wl : F.wr) + h, F.z + Math.sin(F.th) * d, -F.th + PI / 2 + (r() - 0.5) * 0.7, (r() - 0.5) * 0.34 - Math.atan(F.sl), 0.8 + r() * 0.5]); } } scene.add(bos(tk));
    grondbeeld(D, z.s0 - 2, z.s1 + 1, (f) => f.wl - 0.3, (f) => f.wr + 0.3, plaat(D, 512, 512, vlechtwerk, [1, 6]), { h: 0.025, kleur: nacht ? 0xb0a4d0 : 0xffffff });
    [[0.2, 1, 3.2], [0.44, -1, 3.6], [0.72, 1, 3.0]].forEach(([u, k, sc]) => { const s = z.s0 + u * L; P.at(s, F); const g = new THREE.Group(), m = new THREE.Mesh(M.arendsei(), vk); m.scale.setScalar(sc); m.rotation.z = -k * 0.3; m.castShadow = true; g.add(m); D.zet(g, s, (k < 0 ? F.wl : F.wr) + k * 2.7, sc * 0.62 + 0.5); });
    [[0.12, -1], [0.34, 1], [0.58, -1], [0.62, 1], [0.86, -1]].forEach(([u, k], i) => { const s = z.s0 + u * L; P.at(s, F); const g = new THREE.Group(), m = new THREE.Mesh(kuiken[i % 2], vk); m.scale.setScalar(2.5 + (i % 3) * 0.3); m.rotation.y = -PI / 2 - k * 0.9; m.castShadow = true; g.add(m); D.zet(g, s, (k < 0 ? F.wl : F.wr) + k * 3.6, 1.2); piep(m, 0, i, 1.4); });
  } }

  // ---- de rotsnaald met een oog: de piste gaat eronder door, de rail erdoorheen
  { const q = naaldVan(W); if (q) {
    P.at(q.s, F); const X = (F.wr - F.wl) / 2 + 2.6, mid = (F.wl + F.wr) / 2, ex = q.d - mid, ey = q.h + 1.9, sh = new THREE.Shape(), R = 6.4;
    [[-X - 15, -9], [-X - 13, 2], [-X - 9.6, 6], [-X - 10.4, 13], [ex - 14, 17], [ex - 12.6, 24], [ex - 9.4, 28], [ex - 8.6, 34], [ex - 5, 38], [ex - 4.2, 45], [ex - 1.4, 49], [ex + 0.6, 47], [ex + 1.6, 41], [ex + 5, 37], [ex + 6.2, 31], [ex + 9.6, 27], [ex + 11.6, 20], [ex + 15, 16.6], [X + 6.4, 11], [X + 7.6, 5], [X + 11, 1], [X + 12.4, -9], [X, -9], [X - 0.3, 3], [X - 2.2, 7.4], [X - 6, 10], [0, 10.8], [-X + 6, 10], [-X + 2.2, 7.4], [-X + 0.3, 3], [-X, -9]].forEach(([x, y], i) => sh[i ? 'lineTo' : 'moveTo'](x, y));
    const oog = new THREE.Path(); for (let i = 0; i <= 16; i++) { const a = -i / 16 * 2 * PI, k = 1 + 0.07 * Math.sin(i * 2.6); oog[i ? 'lineTo' : 'moveTo'](ex + Math.cos(a) * R * k, ey + Math.sin(a) * R * 0.92 * k); } sh.holes.push(oog);
    const U = (x, y) => new THREE.Vector2(x / 24, y / 24), g = new THREE.ExtrudeGeometry(sh, { depth: 6, bevelEnabled: true, bevelThickness: 1.6, bevelSize: 1.1, bevelOffset: -0.6, bevelSegments: 1, UVGenerator: { generateTopUV: (_, v, a, b, c) => [a, b, c].map((i) => U(v[i * 3], v[i * 3 + 1])), generateSideWallUV: (_, v, a, b, c, d) => [a, b, c, d].map((i) => U(v[i * 3] + v[i * 3 + 2], v[i * 3 + 1])) } }); g.translate(0, 0, -3); g.computeVertexNormals();
    const p = g.attributes.position, kl = []; for (let i = 0; i < p.count; i++) { const k = 0.84 + 0.16 * Math.min(1, Math.max(0, p.getY(i) / 40)); kl.push(k, k, k * 1.01); } g.setAttribute('color', new THREE.Float32BufferAttribute(kl, 3));
    const G = new THREE.Group(), m = new THREE.Mesh(g, rots); m.castShadow = m.receiveShadow = true; G.add(m);
    // gras op de richels, twee klimmers aan het oog, en een vlag op de top
    const op = new THREE.Mesh(l([...[[-X - 11, 5.8, 2.2], [ex - 12.6, 20, 2.0], [ex + 12.6, 19, 2.4], [X + 7.4, 7.6, 2.4], [ex + 7.6, 29.6, 1.7], [ex - 8.8, 31, 1.6]].flatMap(([x, y, R1]) => [[M.zet(new THREE.IcosahedronGeometry(R1, 1), x, y, 0.6, 0, 0, 0, 1.2, 0.5, 1.7), (a, b) => (b > y ? 0x9cc85a : GRAS2)]]), [M.rol(0.09, 5, ex - 1.2, 51, 0, 0, 0, 0, 0.09, 6), WIT], [V.plaat([[0, 0], [3.6, 0.8], [0, 1.6]], 0.08, ex - 1.1, 51.7, 0), 0xff8a1f]]), dub); G.add(op);
    D.zet(G, q.s, mid, 0);
    // haar man draait rondjes om de naald
    const va = new THREE.Mesh(wijd(THREE, M, 0.16), vk), c0 = G.position.clone(); va.scale.setScalar(1.7); va.castShadow = false; scene.add(va); tikken.push((t) => { const a = t * 0.42; va.position.set(c0.x + Math.cos(a) * 26, c0.y + 33 + Math.sin(t * 0.7) * 2, c0.z + Math.sin(a) * 26); va.rotation.set(0, -a - PI / 2, 0); va.rotateX(-0.42); });
  } }

  // ---- drie hongerige kuikens in het gat onder de laatste sprong
  { const v = sprong(W); if (v) { const s = (v.s0 + v.s1) / 2; P.at(v.s0 - 2, F); const lip = F.y; P.at(s, F); const G = new THREE.Group(), y0 = lip - F.y, tk = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 26; j++) { const a = (j + i * 0.4) / 26 * 2 * PI; tk.push([Math.cos(a) * (12.5 + i * 0.5), y0 - 8.4 + i * 0.85 + r() * 0.3, Math.sin(a) * (9.4 + i * 0.4), -a + PI / 2 + (r() - 0.5) * 0.6, (r() - 0.5) * 0.36, 1.0 + r() * 0.3]); } G.add(bos(tk));
    const bodem = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshLambertMaterial({ map: plaat(D, 512, 512, vlechtwerk, [2, 2]) })); bodem.rotation.x = -PI / 2; bodem.scale.set(13, 10, 1); bodem.position.y = y0 - 8.6; G.add(bodem);
    const kk = [[-7.4, -0.6, 3.5], [0.2, 1.4, 3.9], [7.6, -0.8, 3.4]].map(([x, z, sc], i) => { const m = new THREE.Mesh(kuiken[i % 2], vk); m.scale.setScalar(sc); m.position.set(x, 0, z); m.rotation.y = -PI / 2 + x * 0.045; m.castShadow = true; G.add(m); return m; });
    D.zet(G, s, (F.wl + F.wr) / 2, 0);
    // ze reiken hoog boven de schans uit, en duiken in het nest als jij eraan komt
    const fx = Math.sin(F.th), fz = -Math.cos(F.th), p0 = G.position.clone(), hoog = kk.map((m) => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox.max.y * m.scale.y; }), st = kk.map(() => [0, 0]); let vt = null;
    tikken.push((t, cam) => { const dt = vt == null ? 0 : Math.min(0.05, Math.max(0, t - vt)); vt = t; if (!cam) return; const a = (cam.x - p0.x) * fx + (cam.z - p0.z) * fz; kk.forEach((m, i) => { const op = y0 + 3.6 - hoog[i] + Math.abs(Math.sin(t * 3.2 + i * 1.4)) * 1.6, neer = y0 - 3.4 - hoog[i], u = a > -52 && a < 14 ? 1 : 0, q = st[i]; q[1] += ((u - q[0]) * 60 - q[1] * 11) * dt; q[0] += q[1] * dt; m.position.y = op + (neer - op) * q[0]; m.rotation.z = Math.sin(t * 2.4 + i) * 0.06; }); }); } }

  // ---- wandelaars die juichen aan de start en de finish
  { const v = []; for (const [a, b] of [[12, 70], [W.sFinish - 62, W.sFinish + 12]]) for (const uit of [3.0, 4.6, 6.2]) for (const q of langs(D, 2.3, uit, { van: a + uit * 0.4, tot: b })) v.push([q[0], Math.max(q[1] - 0.05, grond(q[0], q[2]).h), q[2], q[3] + PI / 2]); publiek(D, M, v); }

  // ---- poorten: twee zuilen van gestapelde rotsen, en de arend erbovenop met haar vleugels wijd
  { const vo = wijd(THREE, M, 0.42); for (const s of W.torii || []) { P.at(s, F); const X = (F.wr - F.wl) / 2 + 2.2, q = toeval(9), g = new THREE.Group(), m = new THREE.Mesh(l([...twee((k) => [[0, 2.1], [2.4, 1.8], [4.4, 1.55], [6.2, 1.4], [7.7, 1.1]].map(([y, R], i) => [M.zet(new THREE.IcosahedronGeometry(R, 1), k * X + (q() - 0.5) * 0.4, y, 0, i, i * 1.7, 0, 1, 0.78, 1), i % 2 ? ROZE : KALK]).concat([[M.zet(new THREE.IcosahedronGeometry(1.5, 1), k * X, -0.2, 0.8, 0, 0, 0, 1.6, 0.5, 1.1), GRAS]])), [M.rol(0.46, X * 2 + 4.6, 0, 8.9, 0, 0, 0, PI / 2, 0.4, 9), (x) => (Math.floor(x * 0.7 + 40) % 2 ? HOUT : HOUT2)], ...twee((k) => [0, 1, 2].map((i) => { const y = 8.6; return [V.plaat([[-0.22, 0], [0.22, 0], [0.36, -1.0], [0, -2.0], [-0.36, -1.0]], 0.06, k * (X - 2.0 - i * 1.0), y, 0.1), (a, b) => (b < 7.4 ? HOUT2 : WIT)]; }))]), dub), a = new THREE.Mesh(vo, vk); a.scale.setScalar(2.3); a.position.set(0, 11.6, 0); a.rotation.y = -PI / 2; m.castShadow = a.castShadow = true; g.add(m, a); D.zet(g, s, (F.wl + F.wr) / 2, 0); tikken.push((t) => { a.position.y = 11.6 + Math.sin(t * 1.6) * 0.12; a.rotation.z = Math.sin(t * 0.9) * 0.03; }); } }
  void slurf; void ZWART;
};

const DAG = { haze: 0xf4dcd2, mist: 0.0005, hor: 0xffe6c8, mid: 0x9ccbf2, zen: 0x2f6fd0, warm: 0.9, zon: 0xffeccb, zonK: 1.06, hemi: 0xdfe8ff, grond: 0xd6b890, wolk: 0.7 };
export const AREND = {
  schans: 0xd9a887,
  kl: { snow: 0x84b648, snowLo: 0x64943a, under: 0x9a8068, rock: 0xd2a48e, rock2: 0xeccdb4, forest: 0x4c7a40, forestFar: 0x6a9058, field: 0xa4c46a, piste: 0xf6e6cc },
  los: [0x9cc85a, 0x6f9c3e], leeg: true, dicht: 0.42, railPaal: 0x9a7a5a, leuning: HOUT, stof: [[1.0, 0.95, 0.85], [0.62, 0.5, 0.4]],
  baan: () => ({ naam: 'arend', map: pad, ruw: 0.96, sterk: 0.5, tegel: 16 }),
  // geen bomen in het nest, rond de naald, bij de brug en onder de laatste sprong
  open: (W) => {
    const o = [[W.sFinish + 40, 12, 14]], n = nestVan(W), q = naaldVan(W), v = sprong(W); if (n) for (let s = n.s0 - 4; s <= n.s1 + 4; s += 10) o.push([s, -6, 10], [s, 6, 10]);
    if (q) for (const d of [-12, 12]) o.push([q.s, d, 16]); for (const z of W.planken || []) for (const s of [z.s0 - 5, z.s1 + 5]) o.push([s, -4, 9], [s, 4, 9]); if (v) o.push([v.s0 - 6, -7, 12], [v.s0 - 6, 7, 12]); return o;
  },
  lucht: { dag: DAG, nacht: { haze: 0x5a528c, mist: 0.0010, hor: 0xc07a96, mid: 0x3c3a7c, zen: 0x0d1138, warm: 0.12, hemi: 0xc0bcf4, grond: 0x8a7288, hemiK: 1.5, zon: 0xe0dcff, zonK: 1.3, wolk: 0.2, geenZon: true } },
  // lorken: van lichtgroen tot goudgeel
  tint: (u) => (u < 0.42 ? [1, 1, 1] : u < 0.7 ? [1.35, 1.12, 0.7] : u < 0.88 ? [1.9, 1.28, 0.5] : [0.72, 0.86, 0.9]),
  boom: (THREE, { limb, partsGeo, rng }) => (seed) => {
    const r = rng(seed), parts = [[limb(0, -0.6, 0, 0.1, 10.6, 0, 0.36, 0.06), (y, ny) => { const k = 0.8 + 0.3 * ny; return [0.42 * k, 0.29 * k, 0.21 * k]; }]];
    for (let i = 0; i < 9; i++) { const u = i / 8, y = 1.9 + u * 8.6, R = (2.5 - u * 2.05) * (0.88 + r() * 0.24), g = new THREE.ConeGeometry(R, 1.75 - u * 0.5, 9, 1, true), p = g.attributes.position; for (let j = 0; j < p.count; j++) if (p.getY(j) < 0) { const q = j % 2 ? 1 : 0.7; p.setX(j, p.getX(j) * q); p.setZ(j, p.getZ(j) * q); } g.computeVertexNormals(); g.rotateY(r() * 6); g.translate(0.1 * u, y, 0); const t = 0.86 + r() * 0.28; parts.push([g, (yy, ny) => { const k = (0.5 + 0.55 * (ny * 0.5 + 0.5)) * t * (0.9 + u * 0.16); return [0.46 * k, 0.68 * k, 0.26 * k]; }]); }
    return partsGeo(parts);
  },
  decor,
};
