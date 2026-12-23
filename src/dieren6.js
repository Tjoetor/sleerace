// De dieren en dingen van de Ruimte (23 dec) en hoe wat op jou reageert getekend wordt (deuren, lasers, zoeklichten, koeien in een lichtstraal).
// Zelfde afspraken als in dieren3d.js: het model kijkt naar +x, de onderkant staat op y = 0, maten in meter. Het gedrag staat in dieren.js, de regels in ruimte.js.
import { ruimteModellen } from './ruimtemodel.js';
import { vormhulp } from './vormhulp.js';

export function stap6(THREE, M) {
  const { lijm, zet, bol, doos, rol, kegel } = M, { twee, ring } = vormhulp(THREE, M), PI = Math.PI, wit = 0xffffff, zwart = 0x15161a;
  let R = null; const ruim = () => (R = R || ruimteModellen(THREE));   // pas als er iets van nodig is: ruimteModellen roept modellen() op, en die roept dit bestand op
  const ijsKl = (n, q) => (n > 0.66 ? (q < 0.5 ? 0xffffff : 0xe8f7ff) : n > 0.4 ? (q < 0.5 ? 0xb4e2ff : 0x9acffa) : q < 0.5 ? 0x6fa8f0 : 0x8a92ea);
  // een astronaut van 1,7 m: dik wit pak, gouden vizier, rugzak. arm = armen wijd
  const ruimtepak = (kl = 0xff8a2a) => [[zet(new THREE.CapsuleGeometry(0.36, 0.36, 6, 14), 0, 0.82, 0), 0xf6f8fc], [bol(0.4, 0.02, 1.45, 0, 1, 0.98, 1.02, 16), 0xf6f8fc], [bol(0.33, 0.17, 1.47, 0, 0.92, 0.84, 1.02, 14), 0xffa51a], [bol(0.075, 0.44, 1.6, 0.13, 0.5, 1, 1.4, 7), 0xfff4d0], [doos(0.3, 0.62, 0.56, -0.42, 0.98, 0), 0xc9d3e4], [doos(0.06, 0.2, 0.34, 0.36, 0.92, 0), 0x8a94a8], [bol(0.045, 0.4, 0.95, 0.08, 1, 1, 1, 6), 0xe5352b], [bol(0.045, 0.4, 0.95, -0.08, 1, 1, 1, 6), 0x2fd06a],
    ...twee((s) => [[rol(0.13, 0.62, 0.08, 1.12, s * 0.56, s * 1.0), 0xf6f8fc], [rol(0.145, 0.1, 0.08, 1.22, s * 0.64, s * 1.0), kl], [bol(0.15, 0.1, 1.32, s * 0.82, 1, 1, 1, 9), kl], [rol(0.16, 0.5, 0.02, 0.28, s * 0.2, s * 0.16), 0xf6f8fc], [doos(0.42, 0.18, 0.28, 0.07, 0.06, s * 0.25), kl]])];
  return {
    // een stofhoos: ringen die naar boven wijder worden en rond een kromme as draaien
    hoos: () => { const l = [], n = 11; for (let i = 0; i < n; i++) { const u = i / (n - 1), r = 0.5 + u ** 1.35 * 2.0, y = 0.25 + u * 5.6, a = i * 1.15, d = 0.14 + u * 0.3; l.push([zet(new THREE.TorusGeometry(r, 0.24 + u * 0.24, 6, 18), Math.cos(a) * d, y, Math.sin(a) * d, PI / 2 + Math.sin(a) * 0.16, 0, Math.cos(a) * 0.14, 1, 1, 1.05), [0xffe0b0, 0xf0a868, 0xffc88a, 0xd9824a][i % 4]]); } for (let i = 0; i < 12; i++) { const a = i * 2.4, q = 0.9 + (i % 4) * 0.5; l.push([bol(0.14 + (i % 3) * 0.07, Math.cos(a) * q, 0.4 + (i * 0.47) % 5, Math.sin(a) * q, 1, 0.8, 1, 5), i % 2 ? 0xb8582c : 0xffd9a0]); } return lijm(l); },
    // een marswagen: zes wielen, een gouden bak, een nek met twee ogen
    rover: () => lijm([[doos(1.9, 0.42, 1.2, 0, 1.0, 0), 0xf2f4fa], [doos(1.5, 0.12, 1.0, -0.05, 1.27, 0), 0x2a6ae0], [doos(1.96, 0.14, 1.26, 0, 0.8, 0), 0xffb52a], ...[-0.95, 0, 0.95].flatMap((x) => twee((s) => [...M.wiel(0.42, 0.34, x, 0.42, s * 0.92, 0x2b2f3a, 0xc9d3e4), [doos(0.14, 0.5, 0.12, x * 0.8, 0.72, s * 0.72, s * 0.5), 0x8a94a8]])),
      [rol(0.08, 0.9, 0.72, 1.66, 0), 0xc9d3e4], [doos(0.34, 0.34, 0.86, 0.78, 2.16, 0), 0xf2f4fa], ...twee((s) => [[rol(0.16, 0.1, 0.97, 2.16, s * 0.22, 0, 0, PI / 2, 0.16, 12), 0x14161c], [bol(0.075, 1.03, 2.2, s * 0.2, 0.5, 1, 1, 7), 0x7ae8ff]]), [doos(0.5, 0.1, 0.1, 1.2, 0.95, 0.3, 0, 0, 0.3), 0x8a94a8], [rol(0.03, 1.1, -0.75, 1.8, 0.35), 0x8a94a8], [bol(0.1, -0.75, 2.4, 0.35), 0xe5352b], [rol(0.05, 0.5, -0.45, 1.5, -0.3), 0x8a94a8], [zet(new THREE.SphereGeometry(0.46, 12, 5, 0, 2 * PI, 0, 1.1), -0.45, 1.38, -0.3), wit]]),
    ijsblok: () => { const g = ruim().brok(4, ijsKl, { deuk: 0.26, plat: 1.15 }); g.scale(2.15, 2.15, 2.15); g.translate(0, 2.35, 0); return g; },
    satelliet: () => lijm([[doos(0.9, 0.9, 0.9, 0, 0, 0), 0xffc23a], [doos(0.94, 0.16, 0.94, 0, 0.2, 0), 0xb87a1a], ...twee((s) => [[rol(0.05, 0.5, 0, 0, s * 0.65, PI / 2), 0xc9d3e4], ...[0, 1].map((i) => [doos(1.1, 0.06, 0.78, 0, 0, s * (1.25 + i * 0.84)), i ? 0x2a6ae0 : 0x4f94ff])]), [zet(new THREE.SphereGeometry(0.5, 14, 5, 0, 2 * PI, 0, 1.1), 0.62, -0.1, 0, 0, 0, 1.57), wit], [rol(0.03, 0.5, 0.75, 0, 0, 0, 0, PI / 2), 0x8a94a8], [bol(0.08, 1.02, 0, 0), 0xe5352b], [rol(0.025, 0.7, -0.3, 0.75, 0.2), 0x8a94a8], [bol(0.07, -0.3, 1.12, 0.2), 0x5af0ff]]),
    astro: (v = 0) => lijm(ruimtepak([0xff8a2a, 0x2f9ae8, 0xff5ab0][v % 3])),
    zuurstof: () => lijm([...twee((s) => [[zet(new THREE.CapsuleGeometry(0.26, 0.62, 6, 14), 0, 0.72, s * 0.29), 0x35d0c0], [rol(0.275, 0.16, 0, 0.72, s * 0.29, 0, 0, 0, 0.275, 14), wit], [rol(0.09, 0.2, 0, 1.38, s * 0.29), 0xaab4c8]]), [doos(0.16, 0.12, 0.62, 0, 1.42, 0), 0xaab4c8], [bol(0.13, 0.05, 1.56, 0), 0xffd23a], [doos(0.6, 0.12, 0.98, 0, 0.44, 0), 0x2a3550], [doos(0.6, 0.12, 0.98, 0, 1.0, 0), 0x2a3550]]),
    // één deur die uit de muur schuift: 1 m breed (wordt uitgerekt), met de gele rand aan de kant van +x
    schuif: () => lijm([[doos(1, 5.6, 0.5, 0, 2.7, 0), 0x9aa8c4], [doos(0.94, 0.5, 0.56, 0, 0.9, 0), 0x6f7ea0], [doos(0.94, 0.5, 0.56, 0, 3.9, 0), 0x6f7ea0], [doos(0.94, 0.16, 0.58, 0, 2.4, 0), 0x35f0d8], ...Array.from({ length: 8 }, (_, i) => [doos(0.13, 0.7, 0.6, 0.44, 0.35 + i * 0.7, 0), i % 2 ? 0x1b1d22 : 0xffc928])]),
    // een luik over de hele breedte (1 m, uitgerekt), 7 m hoog: enkel de onderkant telt
    sluis: () => lijm([[doos(1, 7, 0.55, 0, 3.6, 0), 0x8f9dbb], ...[1.5, 3.2, 4.9, 6.4].map((y) => [doos(1, 0.22, 0.64, 0, y, 0), 0x6f7ea0]), ...Array.from({ length: 16 }, (_, i) => [zet(new THREE.BoxGeometry(0.0626, 0.66, 0.66), -0.4687 + i * 0.0625, 0.33, 0), i % 2 ? 0x1b1d22 : 0xffc928]), [doos(1, 0.1, 0.7, 0, 0.72, 0), 0xe5352b]]),
    laser: () => lijm(twee((s) => [[rol(0.34, 0.24, 0, 0.12, s * 2.55, 0, 0, 0, 0.3, 12), 0x2a3550], [doos(0.42, 1.5, 0.42, 0, 0.9, s * 2.55), 0xc9d3e4], [doos(0.46, 0.2, 0.46, 0, 1.68, s * 2.55), 0xff8a2a], ...[0.4, 0.85, 1.3].map((y) => [bol(0.12, 0, y, s * 2.32, 1, 1, 0.8, 8), 0xe5352b])])),
    zwerf: (v = 0) => (v ? lijm([[rol(0.62, 1.25, 0, 0, 0, 0, 0, PI / 2, 0.62, 16), 0xff8a2a], ...[-0.45, 0.45].map((x) => [rol(0.66, 0.14, x, 0, 0, 0, 0, PI / 2, 0.66, 16), 0xf2f4fa]), [doos(0.5, 0.5, 0.1, 0, 0, 0.6), wit]]) : lijm([[doos(1.2, 1.2, 1.2, 0, 0, 0), 0xb4c0d6], ...[-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [[doos(1.3, 0.16, 0.16, 0, a * 0.57, b * 0.57), 0x5a6a90], [doos(0.16, 1.3, 0.16, a * 0.57, 0, b * 0.57), 0x5a6a90], [doos(0.16, 0.16, 1.3, a * 0.57, b * 0.57, 0), 0x5a6a90]])), ...twee((s) => [[doos(0.74, 0.16, 0.04, 0, 0.2, s * 0.62), 0xffb02a], [doos(0.74, 0.16, 0.04, 0, -0.2, s * 0.62), 0xffb02a], [doos(0.04, 0.5, 0.5, s * 0.62, 0, 0), 0x35f0d8]])])),
    // een gat in de baan: een donkere put met een gloeiende, gekartelde rand en barsten errond
    put: () => {
      const l = [], n = 22, r = (i) => 1.36 + 0.2 * Math.sin(i * 2.7) + 0.12 * Math.sin(i * 5.3), p = (i, q, y) => { const a = (i % n) / n * 2 * PI; return [Math.cos(a) * r(i % n) * q, y, Math.sin(a) * r(i % n) * q]; }, vlak = (pts, k) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.computeVertexNormals(); l.push([g, k]); };
      for (let i = 0; i < n; i++) { for (const [q0, q1, y, k] of [[0, 0.42, 0.03, 0x04020c], [0.42, 0.72, 0.03, 0x0c0524], [0.72, 0.9, 0.035, 0x2a1050], [0.9, 1.08, 0.05, i % 2 ? 0xffe28a : 0xffb03a], [1.08, 1.2, 0.045, 0xff5ad2]]) { const A = p(i, q0, y), B = p(i + 1, q0, y), C = p(i, q1, y), D = p(i + 1, q1, y); vlak(q0 ? [A, B, C, B, D, C] : [A, D, C], k); } }
      for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, c = Math.cos(a), s = Math.sin(a), L = 1.9 + (i % 3) * 0.32, b = 0.09; vlak([[c * 1.5 - s * b, 0.045, s * 1.5 + c * b], [c * L, 0.045, s * L], [c * 1.5 + s * b, 0.045, s * 1.5 - c * b]], 0xff5ad2); } return lijm(l);
    },
    puin: (v = 0) => (v === 0 ? (() => { const g = ruim().brok(9, (n, q) => (q < 0.12 ? 0xffb04a : n > 0.55 ? 0xa898d8 : 0x6a5aa0), { deuk: 0.5 }); g.scale(0.85, 0.85, 0.85); return g; })() : v === 1 ? lijm([[doos(1.7, 0.1, 0.95, 0, 0, 0), 0x2a6ae0], [doos(1.74, 0.06, 0.1, 0, 0.04, 0), wit], [doos(0.1, 0.06, 0.99, 0, 0.04, 0), wit], [rol(0.07, 0.8, 1.1, 0, 0, 0, 0, PI / 2), 0xc9d3e4]]) : lijm([[rol(0.42, 1.1, 0, 0, 0, 0, 0, PI / 2, 0.42, 14), 0xe8ebf4], [rol(0.46, 0.16, 0.3, 0, 0, 0, 0, PI / 2, 0.46, 14), 0xff8a2a], [kegel(0.42, 0.5, 0.8, 0, 0, 0, 0, -PI / 2, 14), 0xe5352b]])),
    ufolicht: () => { const g = ruim().schotel(1.55, { lamp: 0xfff2a0, n: 10 }); g.translate(0, 6.3, 0); return g; },
    zweefkoe: () => { const g = M.koe(); g.translate(0, -1.1, 0); return g; },   // draait rond haar midden
    koeufo: () => ruim().schotel(1.3, { lamp: 0x8dff5a, n: 9 }),
  };
}
export const VERSIES6 = { astro: 3, zwerf: 2, puin: 3 }, PER_RIJ6 = ['puin'];

export function erbij6(THREE, M) {
  const licht = (o) => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, ...o }), B = ruimteModellen(THREE);
  return {
    laser: [['lstraal', () => M.lijm([0.4, 0.85, 1.3].flatMap((y) => [[M.rol(0.045, 4.6, 0, y, 0, Math.PI / 2, 0, 0, 0.045, 6), 0xffffff], [M.rol(0.15, 4.6, 0, y, 0, Math.PI / 2, 0, 0, 0.15, 7), 0xff2a3a]])), () => licht({ opacity: 0.85, blending: THREE.AdditiveBlending })]],
    ufolicht: [['zoeklicht', () => B.bundel(0.7, 1.95, 6.1, 0xfff2a0), () => licht({ opacity: 0.5 })], ['zoekvlek', () => M.lijm([[new THREE.CircleGeometry(1.95, 26).rotateX(-Math.PI / 2), 0xfff2a0]]), () => licht({ opacity: 0.4 })]],
    zweefkoe: [['koeufo', () => M.koeufo()], ['koestraal', () => B.bundel(0.55, 1.5, 9.4, 0x8dff5a), () => licht({ opacity: 0.4 })]],
  };
}
export const MAT6 = (THREE) => ({ put: new THREE.MeshBasicMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), ijsblok: new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x1c3a70 }), ufolicht: new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x24243c }) });

// Tekent wat hier anders beweegt dan een gewoon dier. Geeft true als het klaar is.
const EIGEN = new Set(['hoos', 'ijsblok', 'satelliet', 'astro', 'zuurstof', 'schuif', 'sluis', 'laser', 'lstraal', 'zwerf', 'put', 'puin', 'ufolicht', 'zoeklicht', 'zoekvlek', 'zweefkoe', 'koeufo', 'koestraal']);
export function teken6({ m, i, o, q, soort, t, W, F, bankY, M4, E, Q, P3, S3, NUL }) {
  if (!EIGEN.has(soort)) return false;
  let d = o.d, los = 0, weg = 0;   // weggetikt: het tolt opzij de ruimte in
  if (o.weg > t && o.wegT <= t) { const w = t - o.wegT; if (w > 1.7 || w < 0) { m.setMatrixAt(i, NUL); return true; } d += o.wegD * w * 9; los = 7.5 * w - 4 * w * w; weg = w * 8; }
  const leg = (y, rx, ry, rz, sx = 1, sy = sx, sz = sx, dd = d) => { P3.set(F.x + Math.cos(F.th) * dd, F.y + bankY(F, dd) + y, F.z + Math.sin(F.th) * dd); E.set(rx, ry - F.th, rz); Q.setFromEuler(E); m.setMatrixAt(i, M4.compose(P3, Q, S3.set(sx, sy, sz))); return true; };
  const k = q.i || i, f = o.s * 0.7 + k, lucht = (W.zweef || []).some((z) => o.path === 0 && o.s > z.s0 && o.s < z.s1);
  switch (soort) {
    case 'hoos': return leg(-0.1, Math.sin(t * 2.2 + f) * 0.1, -t * 7, Math.cos(t * 1.9 + f) * 0.1, 1 + Math.sin(t * 5 + f) * 0.05);
    case 'ijsblok': return leg(0.1 + Math.sin(t * 1.1 + f) * 0.12 + los, 0, Math.sin(t * 0.35 + f) * 0.9 + weg, 0);
    case 'satelliet': return leg(1.25 + Math.sin(t * 1.7 + f) * 0.25 + los, Math.sin(t * 0.9 + f) * 0.4, t * 0.9 + f + weg, 0.3 + weg);
    case 'astro': return leg((lucht ? 1.9 : 0.8) + Math.sin(t * 1.6 + f) * 0.3 + los, Math.sin(t * 0.8 + f) * 0.35, -Math.PI / 2 + Math.sin(t * 0.7 + f) * 0.7 + weg, Math.cos(t * 0.9 + f) * 0.3 + weg);
    case 'zuurstof': return leg((lucht ? 1.9 : 0.7) + Math.sin(t * 2 + f) * 0.22 + los, 0.25, t * 1.6 + f + weg, 0.2 + weg);
    case 'zwerf': return leg((lucht ? 2.5 : 1.1) + Math.sin(t * 1.3 + f) * 0.35 + los, t * 0.6 + f + weg, t * 0.45 + f, t * 0.3 + weg);
    case 'puin': return leg(0.85 + Math.sin(t * 2 + k) * 0.12 + los, t * 2.1 + k * 2 + weg, t * 1.3 + k, t * 1.7 + k);
    case 'put': return leg(0.02, -Math.atan(F.sl), f, 0);
    case 'schuif': { const w = o.r * 2; return leg(-0.05, 0, q.kant < 0 ? 0 : Math.PI, 0, w, 1, 1); }
    case 'sluis': { const w = F.wr - F.wl + 3.2; return leg(q.op, 0, 0, 0, w, 1, 1, (F.wl + F.wr) / 2); }
    case 'laser': return leg(0, 0, 0 + Math.PI / 2, 0);
    case 'lstraal': { const a = q.aan ? 1 : q.u2 > 0.82 ? 0.22 + 0.2 * Math.abs(Math.sin(t * 40)) : 0; if (!a) { m.setMatrixAt(i, NUL); return true; } return leg(0, 0, Math.PI / 2, 0, a > 0.9 ? 1 : 0.35, 1, 1); }
    case 'ufolicht': return leg(Math.sin(t * 2.3 + f) * 0.25 + los * 2, Math.sin(t * 1.7 + f) * 0.1, t * 1.4, Math.cos(t * 1.5 + f) * 0.1);
    case 'zoeklicht': return leg(6 + Math.sin(t * 2.3 + f) * 0.25 + los * 2, 0, 0, 0);
    case 'zoekvlek': return weg ? (m.setMatrixAt(i, NUL), true) : leg(0.14, -Math.atan(F.sl), 0, 0, 1 + Math.sin(t * 3 + f) * 0.05);
    case 'zweefkoe': return leg(1.1 + q.op + los, Math.sin(t * 1.4 + f) * 0.35 + weg, q.w, Math.cos(t * 1.1 + f) * 0.3 + weg);
    case 'koeufo': return leg(9.6 + Math.sin(t * 1.9 + f) * 0.2, 0, t * 1.2, 0, weg ? Math.max(0.01, 1 - weg / 9) : 1);
    case 'koestraal': return weg ? (m.setMatrixAt(i, NUL), true) : leg(9.4, 0, 0, 0);
    default: return false;
  }
}
