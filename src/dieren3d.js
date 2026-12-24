// Het beeld van alles wat je op de piste tegenkomt (22 dec; gedrag en botsen: dieren.js). Elke soort is één samengevoegd model met vertexkleuren en wordt
// als één geïnstantieerde mesh getekend: een kudde van zeven schapen kost dus één tekenopdracht. Een model kijkt naar +x (de kant waar het naartoe loopt),
// de onderkant staat op y = 0, maten in meter.
import { set as spulSet } from './spullen.js';
import { kleurMuur } from './spulkleur.js';
import { SOORTEN } from './dieren.js';
import { SOORTEN8 } from './soorten8.js';
import { stap4, VERSIES, PER_RIJ } from './dieren4.js';
import { stap5, VERSIES5, PER_RIJ5, erbij5, teken5, MAT5 } from './dieren5.js';
import { stap6, VERSIES6, PER_RIJ6, erbij6, teken6, MAT6 } from './dieren6.js';
import { stap7, VERSIES7, erbij7, WISSEL } from './ding3d.js';
import { stap8, VERSIES8, PER_RIJ8, erbij8, MAT8, teken7 } from './dieren7.js';
import { stap9, VERSIES9, PER_RIJ9, erbij9, MAT9, teken8 } from './dieren8.js';
import { stap10, VERSIES10, PER_RIJ10, erbij10, MAT10, teken9 } from './dieren9.js';
import { stap11, VERSIES11, PER_RIJ11, erbij11, MAT11, teken10 } from './dieren10.js';
import { SOORTEN10 } from './soorten10.js';
import { SOORTEN9 } from './soorten9.js';

const V = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255].map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));

export function modellen(THREE) {
  // één model uit losse delen: [vorm, kleur (hex) of functie (x, y, z) -> hex]
  const lijm = (delen) => {
    const pos = [], nor = [], kl = [];
    for (const [g0, k] of delen) {
      const g = g0.index ? g0.toNonIndexed() : g0; if (!g.attributes.normal) g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, vast = typeof k === 'number' ? V(k) : null;
      for (let i = 0; i < p.count; i += 3) { const c = vast || V(k((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3)); for (let j = i; j < i + 3; j++) { pos.push(p.getX(j), p.getY(j), p.getZ(j)); nor.push(n.getX(j), n.getY(j), n.getZ(j)); kl.push(...c); } }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(kl, 3)); g.computeBoundingSphere(); return g;
  };
  const zet = (g, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => { g.scale(sx, sy, sz); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); return g; };
  const bol = (r, x, y, z, sx = 1, sy = 1, sz = 1, n = 12) => zet(new THREE.SphereGeometry(r, n, Math.max(6, n - 3)), x, y, z, 0, 0, 0, sx, sy, sz);
  const doos = (a, b, c, x, y, z, rx = 0, ry = 0, rz = 0) => zet(new THREE.BoxGeometry(a, b, c), x, y, z, rx, ry, rz);
  const rol = (r, L, x, y, z, rx = 0, ry = 0, rz = 0, r2 = r, n = 10) => zet(new THREE.CylinderGeometry(r2, r, L, n), x, y, z, rx, ry, rz);
  const kegel = (r, h, x, y, z, rx = 0, ry = 0, rz = 0, n = 8) => zet(new THREE.ConeGeometry(r, h, n), x, y, z, rx, ry, rz);
  const buis = (r, L, x, y, z) => zet(new THREE.CapsuleGeometry(r, L, 5, 12), x, y, z, 0, 0, Math.PI / 2);   // liggende romp langs x
  const wiel = (r, b, x, y, z, k = 0x1b1d22, naaf = 0xffc928) => [[rol(r, b, x, y, z, Math.PI / 2, 0, 0, r, 18), k], [rol(r * 0.5, b + 0.06, x, y, z, Math.PI / 2, 0, 0, r * 0.5, 12), naaf]];
  const ogen = (x, y, z, r = 0.07, wit = true) => [-1, 1].flatMap((k) => [...(wit ? [[bol(r * 1.7, x - 0.02, y, k * z, 1, 1, 1, 8), 0xffffff]] : []), [bol(r, x + r * 1.1, y, k * (z + r * 0.5), 1, 1, 1, 6), 0x14161c]]);

  // een viervoeter: romp r x L op poothoogte h, kop kr, en dan de eigen dingen erbij
  const viervoeter = (o) => {
    const { r, L, h, poot = 0.13, kr, kx, ky, romp, huid, hoef = 0x2a2320, snuit, extra = [] } = o, y = h + r * 0.8;
    const uit = [[zet(new THREE.CapsuleGeometry(r, L, 6, 16, 5), 0, y, 0, 0, 0, Math.PI / 2, 1, 1, o.dik || 1), romp]];
    for (const a of [-1, 1]) for (const b of [-1, 1]) uit.push([rol(poot, h + r * 0.4, a * (L / 2 + r * 0.25), (h + r * 0.4) / 2, b * r * 0.55, 0, 0, a * 0.04), huid], [rol(poot * 1.15, 0.12, a * (L / 2 + r * 0.25), 0.06, b * r * 0.55), hoef]);
    if (o.nek) uit.push([rol(o.nek, Math.hypot(kx - L / 2, ky - y) + 0.1, (kx + L / 2) / 2, (ky + y) / 2, 0, 0, 0, -Math.atan2(kx - L / 2, ky - y), o.nek * 0.8), huid]);
    uit.push([bol(kr, kx, ky, 0, 1.15, 1, 0.95), huid]);
    if (snuit) uit.push([bol(kr * 0.68, kx + kr * 0.85, ky - kr * 0.28, 0, 1, 0.85, 1.05, 10), snuit], ...[-1, 1].map((k) => [bol(kr * 0.1, kx + kr * 1.5, ky - kr * 0.2, k * kr * 0.25, 1, 1, 1, 5), 0x3a2226]));
    uit.push(...ogen(kx + kr * 0.75, ky + kr * 0.35, kr * 0.42, kr * 0.15));
    if (o.oor) uit.push(...[-1, 1].map((k) => [zet(new THREE.SphereGeometry(kr * 0.42, 8, 6), kx - kr * 0.2, ky + kr * o.oor, k * kr * 1.05, k * 0.5, 0, 0, 0.6, 0.35, 1), huid]));
    return [...uit, ...extra];
  };
  const plekken = (a, b, l) => (x, y, z) => (l.some(([u, v, w, r]) => (x - u) ** 2 + (y - v) ** 2 + (z - w) ** 2 < r * r) ? b : a);   // ronde vlekken op vaste plekken
  const vlekken = (a, b, k = 2.1, m = 0.25, f = 0) => (x, y, z) => (Math.sin(x * k + 1.3 + f) * Math.cos(z * k * 1.3 + 0.6) + Math.sin(y * k * 1.2 + x * 1.1 + f) * 0.6 > m ? b : a);
  const hoorns = (x, y, z, L, k = 0xf2e6c8) => [-1, 1].map((s) => [kegel(L * 0.2, L, x, y + L * 0.3, s * (z + L * 0.25), s * 0.75, 0, 0.1), k]);

  // één blad: een smalle driehoek die knikt en naar beneden hangt, aan twee kanten te zien
  const blad = (x, y, z, a, L, b = 0.13) => {
    const c = Math.cos(a), d = Math.sin(a), p = (u, v, w) => [x + c * u - d * w, y + v, z + d * u + c * w], A = p(0, 0, 0), B = p(L * 0.55, L * 0.42, b), C = p(L * 0.55, L * 0.42, -b), D = p(L, L * 0.12, 0), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([A, B, C, C, B, D, A, C, B, C, D, B].flat(), 3)); return g;
  };
  const stengel = (x, z, h, n) => [[rol(0.05, h, x, h / 2, z, 0, 0, 0, 0.03, 3), 0x5f8f2c], [kegel(0.1, 0.45, x, h + 0.1, z, 0, 0, 0, 4), 0xe2c25a], [zet(new THREE.OctahedronGeometry(0.13, 0), x + 0.12, h * 0.6, z, 0, 0, 0, 0.9, 1.9, 0.9), 0xffc928],
    ...Array.from({ length: n }, (_, k) => [blad(x, h * (0.18 + k * 0.15), z, k * 2.4 + x * 5, 0.95), k % 2 ? 0x74a838 : 0x5c9430])];
  const M = {
    koe: () => lijm(viervoeter({ r: 0.62, L: 1.05, h: 0.62, poot: 0.14, kr: 0.36, kx: 1.3, ky: 1.62, nek: 0.26, romp: plekken(0xfbf7f0, 0x2b2320, [[-0.75, 1.35, 0.5, 0.42], [0.25, 1.05, 0.6, 0.36], [0.5, 1.65, 0.1, 0.34], [-0.3, 1.7, -0.3, 0.46], [-0.6, 1.0, -0.6, 0.4], [0.45, 1.25, -0.6, 0.38], [-0.2, 0.75, 0.5, 0.25]]), huid: 0xfbf7f0, snuit: 0xf4a9a8, oor: 0.3, extra: [
      ...hoorns(1.2, 1.92, 0.16, 0.3), [bol(0.24, -0.35, 0.62, 0, 1.2, 0.8, 1), 0xf4a9a8], [rol(0.035, 0.9, -1.2, 1.05, 0, 0, 0, 0.2), 0xfbf7f0], [bol(0.1, -1.3, 0.6, 0), 0x2b2320], [zet(new THREE.TorusGeometry(0.3, 0.05, 6, 14), 1.02, 1.38, 0, 0, Math.PI / 2, 0), 0xd8322a], [rol(0.16, 0.24, 1.18, 1.05, 0, 0, 0, 0, 0.09), 0xffc23a]] })),
    stier: () => lijm(viervoeter({ r: 0.72, L: 0.95, h: 0.55, poot: 0.17, kr: 0.42, kx: 1.35, ky: 1.35, nek: 0.4, romp: 0x3a2018, huid: 0x2e1912, snuit: 0x8a5a4a, extra: [
      ...hoorns(1.25, 1.62, 0.26, 0.55, 0xfff2d8), [zet(new THREE.TorusGeometry(0.13, 0.03, 6, 12), 1.98, 1.08, 0, 0, Math.PI / 2, 0), 0xffc928], [bol(0.5, 0.75, 1.5, 0, 1, 0.8, 1.1), 0x2e1912], [rol(0.04, 0.9, -1.2, 1.0, 0, 0, 0, 0.25), 0x2e1912], ...[-1, 1].map((k) => [bol(0.06, 1.8, 1.52, k * 0.2), 0xff3a1a])] })),
    schaap: () => { const w = [], L = [[0, 0], [0.3, 0.05], [-0.3, 0.05], [0.12, 0.22], [-0.14, 0.24]]; for (const [x, y] of L) for (const z of [-0.14, 0.14]) w.push([bol(0.3, x, 0.72 + y, z, 1, 1, 1, 8), 0xfdfaf2]); return lijm([...w, ...[-1, 1].flatMap((a) => [-1, 1].map((b) => [rol(0.055, 0.42, a * 0.28, 0.21, b * 0.16), 0x2a2628])), [bol(0.21, 0.62, 0.88, 0, 1.25, 1, 0.9), 0x2f2a2e], [bol(0.2, 0.5, 1.08, 0, 1, 0.7, 1, 8), 0xfdfaf2], ...ogen(0.76, 0.96, 0.1, 0.035), ...[-1, 1].map((k) => [bol(0.1, 0.52, 0.94, k * 0.24, 0.6, 0.4, 1.3, 6), 0x2f2a2e])]); },
    varken: () => lijm(viervoeter({ r: 0.46, L: 0.6, h: 0.26, poot: 0.11, kr: 0.33, kx: 0.78, ky: 0.72, romp: vlekken(0xf7a6b4, 0xe98a9d, 3, 0.9), huid: 0xf7a6b4, hoef: 0x8a4a52, extra: [[rol(0.16, 0.16, 1.12, 0.66, 0, 0, 0, Math.PI / 2), 0xe67f94], ...[-1, 1].map((k) => [bol(0.04, 1.21, 0.67, k * 0.06, 1, 1, 1, 5), 0x6a2a38]), ...[-1, 1].map((k) => [kegel(0.13, 0.26, 0.72, 1.02, k * 0.2, k * 0.5, 0, -0.5, 6), 0xe67f94]), [zet(new THREE.TorusGeometry(0.09, 0.03, 5, 12, 5), -0.82, 0.72, 0, 0, Math.PI / 2, 0), 0xe67f94]] })),
    gans: () => lijm([[bol(0.27, 0, 0.42, 0, 1.45, 0.95, 1, 10), 0xffffff], [kegel(0.14, 0.3, -0.42, 0.52, 0, 0, 0, 1.2, 6), 0xf0f3f7], [rol(0.075, 0.5, 0.36, 0.74, 0, 0, 0, -0.2), 0xffffff], [bol(0.12, 0.43, 1.02, 0, 1.15, 1, 1, 8), 0xffffff], [kegel(0.07, 0.2, 0.62, 0.99, 0, 0, 0, -1.57, 6), 0xff8a1f], ...ogen(0.48, 1.06, 0.07, 0.022, false), ...[-1, 1].map((k) => [rol(0.03, 0.22, 0, 0.11, k * 0.1), 0xff8a1f]), ...[-1, 1].map((k) => [bol(0.2, -0.05, 0.47, k * 0.2, 1.3, 0.7, 0.3, 8), 0xe6ebf2])]),
    kip: () => lijm([[bol(0.2, 0, 0.34, 0, 1.2, 1, 1, 9), 0xc8682c], [kegel(0.13, 0.26, -0.24, 0.5, 0, 0, 0, 0.7, 6), 0x7a3a18], [bol(0.11, 0.2, 0.56, 0, 1, 1.1, 1, 8), 0xd97a35], [kegel(0.045, 0.12, 0.34, 0.55, 0, 0, 0, -1.57, 5), 0xffc23a], [doos(0.13, 0.1, 0.03, 0.2, 0.7, 0), 0xe5352b], [bol(0.04, 0.3, 0.46, 0, 0.8, 1.4, 1, 5), 0xe5352b], ...ogen(0.25, 0.6, 0.06, 0.018, false), ...[-1, 1].map((k) => [rol(0.02, 0.2, 0, 0.1, k * 0.07), 0xffc23a])]),
    tractor: () => lijm([[doos(1.7, 0.75, 0.85, 0.75, 1.15, 0), 0xe5352b], [doos(0.12, 0.6, 0.7, 1.64, 1.15, 0), 0x2a2d34], ...[-1, 1].map((k) => [bol(0.12, 1.66, 1.4, k * 0.3, 0.5, 1, 1, 8), 0xfff2b0]), [doos(1.1, 0.2, 1.3, -0.75, 1.0, 0), 0xc42a22], [doos(0.95, 1.15, 1.15, -0.75, 1.95, 0), 0x2c4356], [doos(1.15, 0.12, 1.35, -0.75, 2.58, 0), 0xe5352b], [rol(0.06, 0.9, 1.0, 1.95, 0.28), 0x3a3d44], [bol(0.26, -0.7, 2.0, 0), 0xf0c29a], [rol(0.42, 0.06, -0.7, 2.2, 0), 0xe6c06a], ...[-1, 1].flatMap((k) => [...wiel(0.95, 0.5, -0.85, 0.95, k * 0.95), ...wiel(0.5, 0.36, 1.2, 0.5, k * 0.75)]),
      // de kar met hooi erachter
      [doos(2.6, 0.18, 1.9, -3.2, 0.85, 0), 0x8a5a34], [doos(0.9, 0.1, 0.12, -1.6, 0.7, 0), 0x3a3d44], ...[-1, 1].flatMap((k) => wiel(0.42, 0.25, -3.4, 0.42, k * 0.95)), ...[[-3.8, 1.35], [-2.7, 1.35], [-3.25, 2.15]].map(([x, y]) => [zet(new THREE.CylinderGeometry(0.52, 0.52, 1.7, 16), x, y, 0, Math.PI / 2), hooiKl])]),
    // de muur voor de geheime weg: blokken ijs met een barst en een gouden bliksem: hier moet je met een boost doorheen
    muur: () => { const w = []; for (let r = 0; r < 4; r++) for (let k = -1; k < 2; k++) { const z = k * 0.8 + (r % 2 ? 0.2 : -0.2); w.push([doos(0.72, 0.54, 0.76, (r * k) % 2 * 0.05, 0.3 + r * 0.58, z, 0, r * 0.05 * k, k * 0.03), [0xa9e2f8, 0x8fd2f2, 0xc6efff][(r + k + 4) % 3]]); }
      for (const [y, z, a] of [[1.9, 0.75, 0.5], [1.45, 0.62, -0.7], [0.75, -0.7, 0.6], [0.4, -0.55, -0.5]]) w.push([doos(0.86, 0.6, 0.07, 0, y, z, a), 0x2a6f9a]); return lijm(w); },
    // de bliksem licht zelf op (eigen materiaal): ook in de schaduw en van ver zie je waar je door kan
    muurflits: () => { const flits = (m, d) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape([[0.34, 1.02], [-0.58, -0.12], [-0.06, -0.12], [-0.34, -1.02], [0.58, 0.2], [0.07, 0.2]].map(([a, b]) => new THREE.Vector2(a * m, b * m))), { depth: 0.1, bevelEnabled: m > 0.9, bevelSize: 0.1, bevelThickness: 0.001, bevelSegments: 1 }); g.translate(0, 0, -0.05); g.rotateY(-Math.PI / 2); g.scale(d, 1, 1); return g.translate(0, 1.22, 0); };
      return lijm([[flits(1.0, 9.2), 0x7a2c00], [flits(0.88, 10.4), 0xffd21c], [flits(0.42, 11.2), 0xfff6c0]]); },
    // ---------- Woestijn ----------
    kameel: () => lijm(viervoeter({ r: 0.55, L: 1.0, h: 1.05, poot: 0.12, kr: 0.3, kx: 1.55, ky: 2.25, nek: 0.2, romp: vlekken(0xd9a25c, 0xc98f48, 3, 0.8), huid: 0xd9a25c, hoef: 0x6a4a2a, snuit: 0xe8bd80, oor: 0.6, extra: [
      [bol(0.42, 0.32, 2.05, 0, 0.9, 1.15, 0.85), 0xcf9750], [bol(0.42, -0.42, 2.02, 0, 0.9, 1.1, 0.85), 0xcf9750], [doos(0.5, 0.1, 1.05, -0.05, 1.98, 0), 0xe5352b], [doos(0.62, 0.62, 0.06, -0.05, 1.62, 0.56), 0xe5352b], [doos(0.62, 0.62, 0.06, -0.05, 1.62, -0.56), 0xe5352b],
      ...[-0.18, 0, 0.18].flatMap((x) => [0.6, -0.6].map((z) => [bol(0.06, x - 0.05, 1.28, z, 1, 1, 1, 5), 0xffc928])), [bol(0.17, 1.5, 2.56, 0, 1.1, 0.7, 1, 7), 0xa9713a], [rol(0.03, 0.7, -1.12, 1.35, 0, 0, 0, 0.25), 0xb9803f], [bol(0.08, -1.2, 1.0, 0, 1, 1.4, 1, 5), 0x8a5a2a]] })),
    cactus: () => { const g = 0x3f9a45, l = 0x2f8038, w = [[rol(0.36, 2.3, 0, 1.15, 0, 0, 0, 0, 0.33, 10), g], [bol(0.33, 0, 2.3, 0, 1, 1, 1, 10), g]]; for (const [k, y, h] of [[1, 0.95, 0.9], [-1, 1.3, 0.7]]) w.push([zet(new THREE.CylinderGeometry(0.19, 0.19, 0.55, 8), 0, y, k * 0.5, Math.PI / 2), g], [bol(0.2, 0, y, k * 0.76, 1, 1, 1, 8), g], [rol(0.19, h, 0, y + h / 2, k * 0.76, 0, 0, 0, 0.17, 8), g], [bol(0.17, 0, y + h, k * 0.76, 1, 1, 1, 8), g]);
      for (let i = 0; i < 6; i++) { const a = i * 1.047; w.push([doos(0.05, 2.2, 0.05, Math.cos(a) * 0.35, 1.15, Math.sin(a) * 0.35), l]); } w.push([bol(0.14, 0.05, 2.66, 0.05, 1, 0.8, 1, 6), 0xff5fa8], [bol(0.1, 0, 2.05, 0.76, 1, 0.8, 1, 6), 0xff5fa8], ...ogen(0.3, 1.75, 0.12, 0.05), [doos(0.04, 0.05, 0.24, 0.35, 1.5, 0), 0x1a3a1e]); return lijm(w); },
    tuimel: () => { const w = []; for (let i = 0; i < 11; i++) w.push([zet(new THREE.TorusGeometry(0.5 + (i % 3) * 0.13, 0.035, 4, 12), 0, 0.88, 0, i * 0.9, i * 1.7, i * 0.6), [0xb98a4a, 0x9a6f38, 0xcfa45e][i % 3]]); return lijm(w); },
    koets: () => lijm([[doos(2.0, 1.25, 1.5, -1.4, 1.55, 0), 0xc42a22], [doos(2.1, 0.14, 1.65, -1.4, 2.24, 0), 0x3a2418], [doos(2.1, 0.12, 1.6, -1.4, 0.9, 0), 0x3a2418], ...[-1, 1].flatMap((k) => [[doos(0.55, 0.55, 0.06, -1.85, 1.75, k * 0.76), 0xffe2a0], [doos(0.55, 0.55, 0.06, -0.95, 1.75, k * 0.76), 0xffe2a0], ...wiel(0.68, 0.14, -2.1, 0.68, k * 0.9, 0x6a4526), ...wiel(0.5, 0.14, -0.6, 0.5, k * 0.9, 0x6a4526)]), [doos(0.5, 0.4, 1.2, -0.2, 1.5, 0), 0x6a4526], [doos(0.7, 0.4, 0.9, -1.9, 2.5, 0.1), 0x8a5a34], [doos(0.5, 0.34, 0.6, -1.0, 2.46, -0.2), 0x2f6fd1], [bol(0.2, -0.15, 2.28, 0), 0xf0c29a], [doos(0.34, 0.5, 0.5, -0.18, 1.88, 0), 0x2f4a7a], [rol(0.34, 0.05, -0.15, 2.4, 0), 0x4a3020], [rol(0.18, 0.2, -0.15, 2.52, 0), 0x4a3020],
      // twee paarden ervoor
      ...[-0.45, 0.45].flatMap((z) => { const p = viervoeter({ r: 0.3, L: 0.7, h: 0.72, poot: 0.075, kr: 0.17, kx: 0.95, ky: 1.62, nek: 0.13, romp: 0x7a4a2a, huid: 0x7a4a2a, snuit: 0x5a3018, oor: 0.8, extra: [[doos(0.5, 0.3, 0.07, 0.62, 1.55, 0, 0, 0, 0.7), 0x2a1a12], [rol(0.05, 0.6, -0.72, 0.9, 0, 0, 0, 0.3), 0x2a1a12]] }); return p.map(([g, k]) => [g.translate(1.35, 0, z), k]); })]),
    mummie: () => { const w = [[rol(0.28, 0.85, 0, 1.05, 0, 0, 0, 0, 0.24, 9), 0xf0e2bf], [bol(0.25, 0, 1.7, 0, 0.95, 1.1, 0.95), 0xf0e2bf]]; for (const k of [-1, 1]) w.push([rol(0.11, 0.7, 0, 0.35, k * 0.13), 0xe2d0a4], [zet(new THREE.CylinderGeometry(0.075, 0.075, 0.7, 7), 0.34, 1.32, k * 0.28, 0, 0, Math.PI / 2 - 0.15), 0xf0e2bf], [bol(0.09, 0.7, 1.38, k * 0.28, 1, 1, 1, 6), 0xe2d0a4]);
      for (let i = 0; i < 9; i++) w.push([zet(new THREE.TorusGeometry(i > 6 ? 0.25 : 0.27, 0.025, 4, 12), 0, 0.68 + i * 0.13, 0, Math.PI / 2 + (i % 2 ? 0.15 : -0.12)), 0xc9b482]); w.push([doos(0.06, 0.09, 0.4, 0.22, 1.74, 0), 0x2a2218], [bol(0.05, 0.25, 1.75, 0.1, 1, 1, 1, 6), 0x8aff5a], [bol(0.05, 0.25, 1.75, -0.1, 1, 1, 1, 6), 0x8aff5a], [doos(0.03, 0.05, 0.7, -0.3, 1.0, 0.1, 0.4), 0xf0e2bf]); return lijm(w); },
    schorp: () => lijm([[bol(0.34, 0, 0.26, 0, 1.35, 0.7, 1), 0x7a2a4a], [bol(0.2, 0.42, 0.26, 0, 1, 0.8, 1), 0x8f3358], ...[-1, 1].flatMap((k) => [[rol(0.05, 0.4, 0.55, 0.26, k * 0.3, k * 0.9), 0x8f3358], [bol(0.16, 0.75, 0.28, k * 0.46, 1.4, 0.7, 0.8), 0xb0446e], ...[-0.2, 0, 0.2].map((x) => [rol(0.03, 0.4, x, 0.16, k * 0.36, k * 1.0), 0x5a1c36])]), ...[[-0.45, 0.36, 0.14], [-0.6, 0.55, 0.12], [-0.6, 0.78, 0.11], [-0.45, 0.95, 0.1]].map(([x, y, r]) => [bol(r, x, y, 0, 1, 1, 1, 7), 0x8f3358]), [kegel(0.07, 0.24, -0.27, 0.98, 0, 0, 0, -1.9, 6), 0xffc23a], ...ogen(0.56, 0.38, 0.09, 0.03)]),
    gier: () => lijm([[bol(0.3, 0, 1.2, 0, 1.4, 0.9, 0.9), 0x3a2a26], [rol(0.07, 0.4, 0.42, 1.36, 0, 0, 0, -0.9), 0xe8a08a], [bol(0.13, 0.6, 1.48, 0), 0xe8a08a], [kegel(0.07, 0.26, 0.76, 1.44, 0, 0, 0, -1.8, 6), 0xffc23a], [zet(new THREE.TorusGeometry(0.13, 0.07, 6, 10), 0.28, 1.28, 0, 0, Math.PI / 2, 0), 0xf6f0e6], ...[-1, 1].flatMap((k) => [[doos(0.55, 0.05, 1.0, -0.05, 1.34, k * 0.65, k * -0.25), 0x4a3630], [doos(0.38, 0.05, 0.8, -0.12, 1.5, k * 1.4, k * -0.05), 0x2a1e1c]]), [doos(0.5, 0.04, 0.4, -0.55, 1.18, 0), 0x2a1e1c], ...ogen(0.66, 1.53, 0.07, 0.025)]),
    kroko: () => { const g = 0x4f9a3a, d = 0x3a7a2a, w = [[zet(new THREE.CapsuleGeometry(0.42, 1.5, 5, 12), 0, 0.42, 0, 0, 0, Math.PI / 2, 1, 1, 1.25), (x, y) => (y < 0.25 ? 0xd8dc9a : g)], [doos(0.95, 0.2, 0.52, 1.55, 0.42, 0), g], [doos(0.95, 0.12, 0.48, 1.55, 0.25, 0), 0xd8dc9a], [kegel(0.32, 1.5, -1.75, 0.4, 0, 0, 0, Math.PI / 2, 8), g], [bol(0.3, 1.0, 0.55, 0, 1, 0.8, 1.2), g]]; for (const k of [-1, 1]) { w.push(...[-0.7, 0.6].map((x) => [bol(0.18, x, 0.14, k * 0.52, 1.3, 0.7, 1, 7), d]), [bol(0.14, 1.12, 0.8, k * 0.2, 1, 1, 1, 8), 0xf4f0c0], [bol(0.07, 1.22, 0.82, k * 0.2, 1, 1, 1, 6), 0x15161a], [bol(0.05, 1.98, 0.54, k * 0.13, 1, 1, 1, 5), d]); for (let i = 0; i < 5; i++) w.push([kegel(0.04, 0.1, 1.2 + i * 0.18, 0.29, k * 0.25, Math.PI, 0, 0, 4), 0xffffff]); }
      for (let i = 0; i < 7; i++) w.push([kegel(0.1, 0.2, -1.3 + i * 0.35, 0.88 - Math.abs(i - 3.5) * 0.03, 0, 0, 0, 0, 4), d]); return lijm(w); },
    kokos: () => lijm([[bol(0.4, 0, 0.4, 0, 1, 1.05, 1), 0x6a4222], ...[[0.36, 0.55, 0.1], [0.36, 0.55, -0.1], [0.38, 0.42, 0]].map(([x, y, z]) => [bol(0.06, x, y, z, 1, 1, 1, 5), 0x2a180c]), ...[0, 1, 2, 3].map((i) => [zet(new THREE.TorusGeometry(0.4, 0.015, 3, 12), 0, 0.4, 0, 0, i * 0.8, 0), 0x8a5a30])]),
    luik: () => lijm([[doos(2.9, 0.06, 2.9, 0, 0.05, 0), 0x0c0805], [doos(3.2, 0.14, 0.22, 0, 0.07, 1.5), 0x8a6a3a], [doos(3.2, 0.14, 0.22, 0, 0.07, -1.5), 0x8a6a3a], [doos(0.22, 0.14, 3.2, 1.5, 0.07, 0), 0x8a6a3a], [doos(0.22, 0.14, 3.2, -1.5, 0.07, 0), 0x8a6a3a], [doos(0.1, 1.35, 2.7, -1.5, 0.7, 0, 0, 0, 0.35), 0xc9a262], ...[-0.9, -0.3, 0.3, 0.9].map((z) => [kegel(0.12, 0.5, (z * 7) % 1.1, 0.3, z, 0, 0, 0, 5), 0xc9ccd2])]),
    tegel: () => lijm([[doos(2.9, 0.07, 2.9, 0, 0.04, 0), 0xc9a262], [doos(3.2, 0.1, 0.2, 0, 0.05, 1.5), 0x8a6a3a], [doos(3.2, 0.1, 0.2, 0, 0.05, -1.5), 0x8a6a3a], [doos(0.2, 0.1, 3.2, 1.5, 0.05, 0), 0x8a6a3a], [doos(0.2, 0.1, 3.2, -1.5, 0.05, 0), 0x8a6a3a], [doos(2.0, 0.03, 0.3, 0, 0.09, 0, 0, 0.78), 0xc42a22], [doos(2.0, 0.03, 0.3, 0, 0.09, 0, 0, -0.78), 0xc42a22]]),   // het valluik als het dicht is, met een rood kruis
    deur: () => { const w = [[doos(0.75, 4.6, 6.6, 0, 2.3, 0), 0xcfa25e], [doos(0.9, 0.4, 6.7, 0, 0.2, 0), 0x8a6430], [doos(0.9, 0.35, 6.7, 0, 4.45, 0), 0x8a6430], [bol(0.7, 0.4, 2.7, 0, 0.3, 1.0, 1.3, 14), 0xfff2d0], [bol(0.36, 0.55, 2.7, 0, 0.3, 1, 1, 12), 0x1a5ad0], [bol(0.17, 0.66, 2.7, 0, 0.3, 1, 1, 8), 0x10101a]]; for (const k of [-1, 1]) w.push([doos(0.86, 0.14, 1.6, 0, 3.4, k * 0.3), 0x2a5ad0], [doos(0.86, 2.6, 0.24, 0, 2.3, k * 2.3), 0xc42a22], ...[1.3, 2.2, 3.1].map((y) => [doos(0.84, 0.3, 0.3, 0, y, k * 1.75, 0.78), 0xffc928])); for (let z = -3; z <= 3; z += 0.6) w.push([kegel(0.18, 0.45, 0, -0.1, z, Math.PI, 0, 0, 5), 0x6a4a22]); return lijm(w); },
    rots: () => { const g = new THREE.DodecahedronGeometry(1.1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.85 + 0.3 * Math.abs(Math.sin(p.getX(i) * 5 + p.getY(i) * 7 + p.getZ(i) * 3)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.95, p.getZ(i) * k); } g.translate(0, 0.65, 0); g.computeVertexNormals(); return lijm([[g, (x, y) => (y > 1.2 ? 0xd98a54 : y > 0.5 ? 0xb9603a : 0x9a4a2c)]]); },
    steen: () => { const g = new THREE.SphereGeometry(1, 22, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.035 * Math.sin(x * 7 + y * 5) * Math.cos(z * 6); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return lijm([[g, (x, y, z) => (Math.abs(z) < 0.09 ? 0xffc928 : Math.abs(Math.sin(x * 5 + z * 3) * Math.sin(y * 5 + z * 2)) < 0.06 ? 0x5a4020 : Math.sin(x * 9 + y * 8) > 0.2 ? 0xc79a5c : 0xb0854c)]]); },
    // ---------- Kermis ----------
    botsauto: (v = 0) => lijm([[zet(new THREE.CylinderGeometry(1, 1, 0.36, 16), 0, 0.32, 0, 0, 0, 0, 1.25, 1, 0.95), 0x1c1e26], [bol(0.95, -0.05, 0.62, 0, 1.15, 0.62, 0.86, 12), [0xe5352b, 0x2a7de8, 0xffb81a, 0x9a4af0][v]], [bol(0.5, 0.75, 0.66, 0, 1, 0.5, 1.2, 10), [0xff5a4a, 0x5aa8ff, 0xffd85a, 0xc08aff][v]], [doos(0.7, 0.5, 1.0, -0.28, 0.98, 0), 0x2a2e3a], [doos(0.16, 0.8, 1.05, -0.72, 1.15, 0), 0xffd23a], [rol(0.03, 2.2, -0.85, 1.9, 0), 0xc9ccd2], [bol(0.09, -0.85, 3.0, 0), 0xffe26a], [zet(new THREE.TorusGeometry(0.2, 0.04, 6, 12), 0.22, 1.12, 0, 0, Math.PI / 2, 0.5), 0x15161a], [bol(0.27, -0.25, 1.62, 0), 0xf0c29a], [bol(0.29, -0.3, 1.72, 0, 1, 0.8, 1), [0x3a6ad8, 0xff7a1a, 0x2a2a34, 0xffd23a][v]], [doos(0.4, 0.5, 0.55, -0.28, 1.2, 0), [0x2fae5a, 0xffd23a, 0xe5352b, 0x2ad0c0][v]], ...[-1, 1].flatMap((k) => [[bol(0.15, 1.02, 0.62, k * 0.5, 0.6, 1, 1, 8), 0xfff6c8], [doos(1.5, 0.12, 0.04, 0, 0.72, k * 0.83), 0xffd23a]])]),
    ballon: () => { const kl = [0xff3b5c, 0xffc928, 0x3aa0ff, 0x45d86a, 0xc05aff, 0xff8a2a, 0xff6ab0], w = []; [[0, 1.9, 0], [0.5, 1.6, 0.35], [-0.5, 1.65, -0.3], [0.1, 1.55, -0.6], [-0.15, 1.5, 0.62], [0.42, 2.25, -0.35], [-0.4, 2.3, 0.3]].forEach(([x, y, z], i) => { w.push([bol(0.42, x, y, z, 0.92, 1.12, 0.92, 9), kl[i]], [zet(new THREE.CylinderGeometry(0.012, 0.012, y, 3), x / 2, y / 2 - 0.15, z / 2, z / y / 2, 0, -x / y), 0xf4f4f4]); }); return lijm(w); },
    clown: () => { const w = [[bol(0.42, 0, 0.98, 0, 1, 1.15, 1, 12), (x, y, z) => (Math.abs(Math.sin(z * 9)) > 0.72 ? 0xffd23a : 0x2a8ae8)], [bol(0.28, 0, 1.66, 0), 0xfff2ea], [bol(0.1, 0.27, 1.64, 0), 0xff2a2a], [doos(0.05, 0.06, 0.26, 0.25, 1.52, 0), 0xff2a2a], [kegel(0.17, 0.4, 0, 2.05, 0, 0, 0, 0.15), 0xffd23a], [bol(0.07, -0.05, 2.27, 0), 0xff3b6b], ...[-1, 1].flatMap((k) => [[bol(0.19, -0.05, 1.78, k * 0.27), 0xff7a1a], [rol(0.09, 0.5, 0, 0.42, k * 0.17), 0xff3b6b], [bol(0.2, 0.14, 0.12, k * 0.2, 1.7, 0.6, 1), 0xe5352b], [zet(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 6), 0.05, 1.25, k * 0.52, k * 1.0), 0x2a8ae8], [bol(0.1, 0.05, 1.42, k * 0.78), 0xffffff]]), ...ogen(0.22, 1.74, 0.1, 0.045), [zet(new THREE.TorusGeometry(0.3, 0.07, 6, 14), 0, 1.4, 0, Math.PI / 2), 0xffffff]]; return lijm(w); },
    spiegel: () => { const w = [[doos(0.22, 3.4, 0.26, 0, 1.7, 1.3), 0xffc928], [doos(0.22, 3.4, 0.26, 0, 1.7, -1.3), 0xffc928], [doos(0.24, 0.3, 2.86, 0, 3.36, 0), 0xffc928], [doos(0.24, 0.3, 2.86, 0, 0.12, 0), 0xffc928], [doos(0.08, 3.1, 2.4, -0.06, 1.7, 0), 0x3a2a5a], [bol(0.24, 0.02, 3.62, 0), 0xff4a8a]]; for (let i = 0; i < 7; i++) w.push([bol(0.075, 0.14, 0.5 + i * 0.45, 1.3, 1, 1, 1, 5), 0xfff6c8], [bol(0.075, 0.14, 0.5 + i * 0.45, -1.3, 1, 1, 1, 5), 0xfff6c8]); return lijm(w); },
    stam: () => lijm([[zet(new THREE.CylinderGeometry(0.62, 0.62, 3.6, 12, 1), 0, 0.5, 0, 0, 0, Math.PI / 2), 0x7a4a24], [zet(new THREE.CylinderGeometry(0.56, 0.56, 3.64, 12), 0, 0.5, 0, 0, 0, Math.PI / 2), 0xd9a868], [zet(new THREE.TorusGeometry(0.3, 0.03, 4, 14), 1.83, 0.5, 0, 0, Math.PI / 2), 0x9a6a34], [zet(new THREE.TorusGeometry(0.3, 0.03, 4, 14), -1.83, 0.5, 0, 0, Math.PI / 2), 0x9a6a34], [rol(0.13, 0.5, 0.5, 1.05, 0.3, 0.5), 0x7a4a24], [bol(0.2, 0.5, 1.32, 0.42, 1, 0.8, 1), 0x4f9a3a], ...[-1.1, -0.2, 0.9].map((x) => [doos(0.5, 0.03, 0.9, x, 1.1, 0), 0x6a3e1c])]),
    straal: () => { const w = [[rol(0.4, 0.5, 0, 0.25, 0), 0x3a4250], [zet(new THREE.CylinderGeometry(0.26, 0.34, 1.3, 10), 0, 0.9, 0, 0, 0, -0.35), 0xe5352b], [zet(new THREE.TorusGeometry(0.27, 0.06, 6, 12), 0.22, 1.48, 0, Math.PI / 2 - 0.1, 0, 0), 0xffd23a]]; return lijm(w); },
    schip: () => { const h = 0x8a4a22, w = [[doos(3.6, 1.1, 1.8, 0, 0.9, 0), h], [doos(4.4, 0.22, 2.0, 0, 1.5, 0), 0xffc928], [zet(new THREE.CylinderGeometry(0.95, 0.4, 1.4, 4), 2.2, 1.15, 0, 0, Math.PI / 4, -0.9), h], [zet(new THREE.CylinderGeometry(0.95, 0.4, 1.4, 4), -2.2, 1.15, 0, 0, Math.PI / 4, 0.9), h], [bol(0.42, 2.9, 1.9, 0), 0xffc928], [kegel(0.2, 0.7, 3.3, 2.0, 0, 0, 0, -1.4), 0xffc928]]; for (const k of [-1, 1]) { w.push([zet(new THREE.CylinderGeometry(0.1, 0.1, 11.4, 6), k * 0.95, 6.9, 0, 0, 0, k * 0.165), 0xe8e8ee]); for (const x of [-1.1, 0, 1.1]) w.push([zet(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 10), x, 0.95, k * 0.92, Math.PI / 2), 0x2a1a10]); }
      [-1.2, -0.4, 0.4, 1.2].forEach((x, i) => w.push([bol(0.25, x, 2.0, 0.3), 0xf0c29a], [doos(0.4, 0.4, 0.5, x, 1.68, 0.3), [0xe5352b, 0x2f7de1, 0x2fae5a, 0xc05aff][i]])); return lijm(w.map(([g, k]) => [g.rotateY(0), k])); },
    blik: () => lijm([[rol(0.33, 0.28, 0, 0.14, 0, 0, 0, 0, 0.33, 12), 0xe5352b], [rol(0.33, 0.28, 0, 0.42, 0, 0, 0, 0, 0.33, 12), 0xffffff], [rol(0.33, 0.28, 0, 0.7, 0, 0, 0, 0, 0.33, 12), 0x2f7de1], [rol(0.35, 0.05, 0, 0.86, 0), 0xc9ccd2], [rol(0.35, 0.05, 0, 0.03, 0), 0xc9ccd2]]),
    jet: () => { const w = []; for (let i = 0; i < 15; i++) { const u = i / 14, x = 0.35 + u * 4.6, y = 1.55 + Math.sin(u * 2.6) * 1.5 - u * u * 1.6; w.push([bol(0.16 + u * 0.32, x, Math.max(0.15, y), Math.sin(i * 7) * 0.14 * u, 1.2, 0.9, 1, 7), i % 3 ? 0xbdf0ff : 0xffffff]); } for (let i = 0; i < 9; i++) w.push([bol(0.13, 4.4 + Math.sin(i * 5) * 0.7, 0.3 + (i % 4) * 0.3, Math.cos(i * 3) * 0.8, 1, 1, 1, 5), 0xffffff]); return lijm(w); },   // de straal van het waterkanon
    baal: () => lijm([[zet(new THREE.CylinderGeometry(0.88, 0.88, 1.35, 22, 3), 0, 0.88, 0, Math.PI / 2), hooiKl]]),   // rolt om z
    hooi: () => lijm([[0, 0.32, 0], [0.02, 0.96, 0.08], [0, 0.32, 0.86], [0, 0.32, -0.86], [0.03, 0.96, -0.62], [0, 0.96, 0.78]].map(([x, y, z], i) => [doos(1.1, 0.6, 0.8, x, y, z, 0, (i % 3 - 1) * 0.08), hooiKl])),
    bus: () => lijm([[rol(0.26, 0.62, 0, 0.31, 0, 0, 0, 0, 0.26, 14), 0xc9d3de], [rol(0.26, 0.16, 0, 0.7, 0, 0, 0, 0, 0.15, 14), 0xaeb9c6], [rol(0.18, 0.12, 0, 0.83, 0, 0, 0, 0, 0.18, 14), 0xdfe7ef], [rol(0.24, 0.5, 0.2, 0.25, 0.5, 0, 0, 0, 0.24, 14), 0xb9c4d0], [rol(0.16, 0.12, 0.2, 0.58, 0.5, 0, 0, 0, 0.13, 12), 0xdfe7ef]]),
    mais: () => lijm([[0, 0, 2.7], [0.35, 0.3, 2.3], [-0.3, 0.2, 2.5]].flatMap(([x, z, h]) => stengel(x, z, h, 5))),
    maisrand: () => lijm(stengel(0, 0, 2.6, 5)),
    pop: () => lijm([[rol(0.06, 2.0, 0, 1.0, 0), 0x7a5230], [rol(0.05, 1.7, 0, 1.42, 0, Math.PI / 2), 0x7a5230], [doos(0.34, 0.75, 0.62, 0, 1.2, 0), 0x2f6fd1], ...[-1, 1].map((k) => [doos(0.24, 0.24, 0.6, 0, 1.42, k * 0.55), 0xd8322a]), [bol(0.26, 0, 1.88, 0), 0xf2d38a], [rol(0.42, 0.05, 0, 2.05, 0), 0x6a4526], [kegel(0.24, 0.4, 0, 2.25, 0), 0x6a4526], ...ogen(0.18, 1.93, 0.1, 0.035, false), [kegel(0.06, 0.24, 0.34, 1.86, 0, 0, 0, -1.57, 6), 0xff8a1f]]),
  };
  const hooiKl = (x, y, z) => (Math.sin(x * 23 + y * 17) * Math.sin(z * 19 + y * 7) > 0.15 ? 0xe9c25a : 0xcf9f3a);
  M.zet = zet; M.lijm = lijm; M.bol = bol; M.doos = doos; M.rol = rol; M.kegel = kegel; M.wiel = wiel; M.ogen = ogen; M.viervoeter = viervoeter; M.vlekken = vlekken; M.hoorns = hoorns; M.buis = buis; M.blad = blad; M.plekken = plekken;
  Object.assign(M, stap4(THREE, M), stap5(THREE, M), stap6(THREE, M), stap7(THREE, M), stap8(THREE, M), stap9(THREE, M), stap10(THREE, M), stap11(THREE, M));
  return M;
}

// Alle dieren van deze piste. update(R, t) zet ze elk beeld op hun plek.
const KLEUREN = { botsauto: 4, ...VERSIES, ...VERSIES5, ...VERSIES6, ...VERSIES7, ...VERSIES8, ...VERSIES9, ...VERSIES10, ...VERSIES11 }; for (const k of [...PER_RIJ5, ...PER_RIJ6, ...PER_RIJ8, ...PER_RIJ9, ...PER_RIJ10, ...PER_RIJ11]) PER_RIJ.add(k);
const VLIEGT = new Set(['vleer', 'ptero', 'papegaai']);
const WIEBEL = new Set(['pinguin', 'zeehond']);   // staat nooit helemaal stil
export function dierenBeeld({ THREE, W, scene, F, bankY, spiegelbeeld }) {
  const SPUL = spulSet(W);
  const per = {}, M = modellen(THREE);
  for (const o of W.obstacles) if (o.dier) (per[o.dier.soort] = per[o.dier.soort] || []).push(o);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4(), NUL = new THREE.Matrix4().makeScale(0, 0, 0), KL = new THREE.Color(), sets = [], ruimte = W.mood === 'ruimte' || W.mood === 'wormgat', acht = Object.keys(per).some((k) => SOORTEN8[k]), negen = Object.keys(per).some((k) => SOORTEN9[k]), tien = Object.keys(per).some((k) => SOORTEN10[k]), extra = { ...erbij5(THREE, M), ...(ruimte ? erbij6(THREE, M) : {}), ...(W.exp ? erbij7(THREE, M) : {}), ...(acht ? erbij8(THREE, M) : {}), ...(negen ? { ...erbij9(THREE, M), ...erbij10(THREE, M) } : {}), ...(tien ? erbij11(THREE, M) : {}) }, eigen = { ...MAT5(THREE), ...(ruimte ? MAT6(THREE) : {}), ...(acht ? MAT8(THREE, W, per) : {}), ...(negen ? { ...MAT9(THREE, W), ...MAT10(THREE, W) } : {}), ...(tien ? MAT11(THREE, W) : {}) };
  const erbij = (geo, m2, l, soort, schaduw = true, fase = null) => { const m = new THREE.InstancedMesh(geo, m2, l.length); m.castShadow = schaduw; m.receiveShadow = !schaduw; m.frustumCulled = false; m.userData.prop = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < l.length; i++) m.setMatrixAt(i, NUL); scene.add(m); sets.push({ m, l, soort, fase, kijk: l.map(() => 0) }); return m; };
  for (const soort in per) {
    if (!M[soort]) continue; if (soort === 'muur') { const g = M.muur(); if (SPUL) kleurMuur(THREE, g, SPUL.muur); erbij(g, mat, per[soort], soort); erbij(M.muurflits(), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), per[soort], soort, false); continue; }   // geen ijs in een wereld zonder sneeuw: hooi, baksteen, bamboe, ...
    const l = per[soort], n = WISSEL[soort] ? 0 : Math.min(l.length, KLEUREN[soort] || 1);
    if (WISSEL[soort]) for (let v = 0; v < KLEUREN[soort]; v++) erbij(M[soort](v), mat, l, soort, true, v);   // alle versies liggen klaar; er is er altijd één te zien
    for (let v = 0; v < n; v++) erbij(M[soort](v), eigen[soort] || mat, l.filter((o, i) => (PER_RIJ.has(soort) ? o.dier.i : i) % n === v), soort);   // botsauto's in vier kleuren, de locomotief voorop
    for (const [naam, geo, m2, schaduw] of extra[soort] || []) { const im = erbij(geo(), m2 ? m2() : mat, l, naam, !m2); if (m2 && naam !== 'krater') im.renderOrder = 1; if (naam === 'mik') for (let i = 0; i < l.length; i++) im.setColorAt(i, KL.setHex(0xffffff)); }   // dieren5.js
    if (soort === 'luik') erbij(M.tegel(), mat, l, 'tegel', false);   // hetzelfde luik als het dicht is
    if (soort === 'straal') erbij(M.jet(), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.8 }), l, 'jet', false);
    if (soort === 'donder' || soort === 'dynamiet') erbij(M[soort === 'donder' ? 'bliksem' : 'boem'](), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), l, 'knal', false);   // de flits en de ontploffing
    if (soort === 'donder' || soort === 'stuitbal' || soort === 'orka') erbij(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0c0c18, transparent: true, opacity: 0.42, depthWrite: false }), l, 'vlek', false).renderOrder = 1;   // de vlek op de grond eronder: zo zie je hoe hoog hij zit
    if (soort === 'spiegel' && spiegelbeeld) { const p = new THREE.PlaneGeometry(2.36, 3.02); p.rotateY(Math.PI / 2); p.translate(0.03, 1.72, 0); erbij(p, spiegelbeeld, l, 'beeld', false); }   // jezelf in de spiegel (view3d.js)
    if ((SOORTEN[soort] || {}).gedrag === 'val') erbij(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x140a04, transparent: true, opacity: 0.5, depthWrite: false }), l, 'schaduw', false).renderOrder = 1;   // de schaduw komt eerst
  }
  // de jager (stier, T-rex, ...): rent achter jou aan op de plek van de lawine (r.av in sim.js)
  let jager = null, jd = 0, jn = 0, jk = 1, jt = 0; if (W.jager && M[W.jager] && W.jager !== 'worm') { jager = new THREE.Mesh(M[W.jager](), mat); jager.castShadow = true; jager.userData.prop = true; jager.visible = false; jager.frustumCulled = false; jager.rotation.order = 'YXZ'; scene.add(jager); }
  // levende trampolines (een varken, een paddenstoel, ...): boostplaten met een vel. Ze worden platgedrukt als jij erop springt.
  const vel = {}; for (const p of W.pads || []) if (p.vel && M[p.vel]) (vel[p.vel] = vel[p.vel] || []).push(p);
  const springers = Object.entries(vel).map(([k, l]) => { const m = new THREE.InstancedMesh(M[k](), mat, l.length); m.castShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return { m, l, plat: l.map(() => 0) }; });
  if (!sets.length && !jager && !springers.length) return null;
  return (R, t, dt) => {
    const pl = R.player;
    if (jager) {
      const val = pl.mode === 'crash' && pl.crashCause === 'lawine'; jager.visible = pl.av != null || val; jn = val ? jn + dt * 14 : 0;
      if (jager.visible) { 
        // hij zit achter je, dus je ziet hem niet: om de negen tellen rent hij even naast je mee, snuift, en valt weer terug
        jt = pl.av == null ? 0 : jt + dt; const u = (jt % 9) / 4, naast = pl.av == null || val || u > 1 ? 0 : Math.sin(u * Math.PI) ** 0.35, K = W.jagerMaat || 1.5, g = t * 11, P = W.paths[pl.path]; if (u < 0.1) jk = pl.d > 0 ? -1 : 1;
        const s0 = (pl.av != null ? pl.av : pl.s - 3) + jn, s = Math.max(0, s0 + (pl.s + 10 - s0) * naast); P.at(s, F); jd += (Math.min(F.wr - 1, Math.max(F.wl + 1, pl.d)) - jd) * Math.min(1, dt * 2.2); const dd = jd + (Math.min(F.wr + 1, Math.max(F.wl - 1, pl.d + jk * 3)) - jd) * naast; jager.position.set(F.x + Math.cos(F.th) * dd, F.y + bankY(F, dd) + Math.abs(Math.sin(g)) * 0.45 * K, F.z + Math.sin(F.th) * dd); jager.rotation.set(Math.sin(g * 0.5) * 0.05, -F.th + Math.PI / 2, -Math.atan(F.sl) + Math.sin(g) * 0.13); if (W.jager === 'steen' || W.jager === 'kaas') { jager.position.y = F.y + bankY(F, dd) + K * 0.98; jager.rotation.set(0, -F.th + Math.PI / 2, -s / K); } jager.scale.setScalar(K); }
    }
    for (const { m, l, plat } of springers) {
      l.forEach((p, i) => {
        W.paths[p.path].at(p.s, F); if (pl.path === p.path && Math.abs(pl.s - p.s) < 2.4 && Math.abs(pl.d - p.d) < p.hw + 0.4 && pl.h < 2.5) plat[i] = 1; plat[i] *= Math.exp(-dt * 5);
        const k = plat[i] * Math.cos(plat[i] * 9), adem = 1 + Math.sin(t * 3 + i * 2) * 0.03, K = p.hw * 1.05;
        P3.set(F.x + Math.cos(F.th) * p.d, F.y + bankY(F, p.d) - 0.25, F.z + Math.sin(F.th) * p.d); E.set(0, p.vel === 'taxi' ? -F.th + Math.PI / 2 : -F.th - Math.PI / 2 - 0.5, 0); Q.setFromEuler(E); m.setMatrixAt(i, M4.compose(P3, Q, S3.set(K * (1 + k * 0.3), K * adem * (1 - k * 0.55), K * (1 + k * 0.3))));
      });
      m.instanceMatrix.needsUpdate = true;
    }
    for (const { m, l, soort, fase, kijk } of sets) {
      let zicht = false;
      l.forEach((o, i) => {
        const q = o.dier, ver = o.s - pl.s; let x = 0, y = 0, rz = 0, rx = 0, sc = 1;
        if (pl.path !== o.path && Math.abs(ver) < 200 ? false : ver > 330 || ver < -40) { m.setMatrixAt(i, NUL); return; }
        const P = W.paths[o.path]; P.at(o.s, F); zicht = true;
        if (fase != null && WISSEL[soort](q, t) !== fase) { m.setMatrixAt(i, NUL); return; }
        if (soort === 'eirol') { P3.set(F.x + Math.cos(F.th) * o.d, F.y + bankY(F, o.d) + (q.op || 0) + 0.74, F.z + Math.sin(F.th) * o.d); E.set(0, -F.th + Math.PI / 2 - Math.atan2(q.vd || 0, Math.max(9, q.v)), -(o.s - q.s0) / 0.78); Q.setFromEuler(E); m.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar(1))); return; }   // het rollende ei onder de aap
        if ((tien && teken10({ m, i, o, q, soort, t, F, P, bankY, M4, M5, E, Q, P3, S3, NUL })) || (negen && (teken8({ m, i, o, q, soort, t, F, P, bankY, M4, E, Q, P3, S3, NUL }) || teken9({ m, i, o, q, soort, t, F, P, bankY, M4, M5, E, Q, P3, S3, NUL }))) || (acht && teken7({ m, i, o, q, soort, t, F, P, bankY, M4, E, Q, P3, S3, NUL, K: KL })) || teken5({ m, i, o, q, soort, t, F, bankY, M4, E, Q, P3, S3, NUL, K: KL }) || (ruimte && teken6({ m, i, o, q, soort, t, W, F, bankY, M4, E, Q, P3, S3, NUL }))) return;
        const haas = q.gedrag === 'haas', mee = q.gedrag === 'rol' || q.gedrag === 'slang' || haas, dir = mee ? 0 : o.d >= (o.dWas ?? o.d) ? 1 : -1; if (!mee && Math.abs(o.d - (o.dWas ?? o.d)) > 1e-4) q.dir = dir;
        const rust = q.gedrag === 'steek' && q.rust; kijk[i] += ((rust ? 1 : 0) - kijk[i]) * Math.min(1, dt * 4);
        let ry = -F.th + (mee ? Math.PI / 2 : q.gedrag === 'staat' ? -Math.PI / 2 : (q.dir ?? 1) > 0 ? -kijk[i] * 1.2 : Math.PI + kijk[i] * 1.2);   // blijft hij staan, dan kijkt hij je aan
        if (q.gedrag === 'bots') ry = -F.th + Math.atan2(o.s - (o.sWas ?? o.s) || 1e-6, o.d - (o.dWas ?? o.d) || 1e-6); else if (q.gedrag === 'waai' || q.gedrag === 'stuit') ry = -F.th; else if (q.gedrag === 'val' || q.gedrag === 'hef' || q.gedrag === 'luik') ry = -F.th - Math.PI / 2; else if (q.gedrag === 'slinger') ry = -F.th; else if (q.gedrag === 'straal') ry = -F.th + ((q.kant || 1) > 0 ? 0 : Math.PI);
        if (soort === 'donder' || soort === 'dynamiet' || soort === 'knal') ry = -F.th - Math.PI / 2; else if (q.gedrag === 'slang') { const sg = Math.sign(q.v), hel = Math.cos((o.s - q.s0) / q.golf + q.phase * 6) * (q.zwaai || 0) / q.golf; ry = -F.th + Math.atan2(sg, sg * hel); } else if (q.gedrag === 'boog' || q.gedrag === 'stap') ry = -F.th + ((q.kant || 1) > 0 ? 0 : Math.PI);
        if (soort === 'knal' && !q.aan) { m.setMatrixAt(i, NUL); return; }
        if (soort === 'vlek') { if (q.uit > 1.4) { m.setMatrixAt(i, NUL); return; } P3.set(F.x + Math.cos(F.th) * o.d, F.y + bankY(F, o.d) + 0.13, F.z + Math.sin(F.th) * o.d); E.set(-Math.atan(F.sl), -F.th, 0); Q.setFromEuler(E); m.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar((q.soort === 'stuitbal' ? 1 : 1.7) * (1 - Math.min(0.5, (q.op || 0) / 12))))); return; }
        if ((soort === 'luik' && !q.open) || (soort === 'tegel' && q.open) || (soort === 'jet' && !q.aan)) { m.setMatrixAt(i, NUL); return; }
        if (soort === 'schaduw') { if (q.uit > 1 || (o.weg > t && o.wegT <= t)) { m.setMatrixAt(i, NUL); return; } P3.set(F.x + Math.cos(F.th) * o.d, F.y + bankY(F, o.d) + 0.14, F.z + Math.sin(F.th) * o.d); E.set(-Math.atan(F.sl), -F.th, 0); Q.setFromEuler(E); m.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar(0.35 + 0.75 * Math.min(1, q.u2 / 0.55)))); return; }
        const LOOPT = q.gedrag === 'steek' || q.gedrag === 'kudde' || q.gedrag === 'spring'; if (!LOOPT) y = q.op || 0;
        const stap = t * (q.v || 2) * 3.2 + q.i * 1.7;
        if (LOOPT && !rust && !q.langs) { y = Math.abs(Math.sin(stap)) * 0.08 + (q.op || 0); rx = Math.sin(stap) * 0.05; }
        if (q.gedrag === 'waai' || q.gedrag === 'stuit') rz = VLIEGT.has(soort) ? 0 : -(q.rolD || 0) / 0.88; else if (soort === 'baal' || q.rolt) rz = -(o.s - q.s0) / 0.88; else if (haas && q.soort === 'ufo') { y = (q.op || 0) + 0.45 + 0.22 * Math.sin(t * 2.7); rz = q.vl > 0 ? 0.35 - 0.8 * (1 - q.vl / 1.25) : -0.06 - Math.min(0.14, q.v * 0.004); rx = Math.max(-0.5, Math.min(0.5, (q.vd || 0) * 0.09)) + (q.vang ? Math.sin(t * 8) * 0.05 * q.vang : 0); ry -= Math.atan2(q.vd || 0, Math.max(9, q.v)) * 0.5; }   // de ufo zweeft, hangt in de bocht en wiebelt meer na elke deuk
        else if (haas && q.soort === 'mumslee') { y = (q.op || 0) + Math.abs(Math.sin(t * 7.3)) * (q.v > 3 ? 0.07 : 0.02); rz = q.vl > 0 ? 0.45 - 0.95 * (1 - q.vl / 1.25) : 0.02 + Math.sin(t * 5.1) * 0.03; rx = Math.max(-0.42, Math.min(0.42, (q.vd || 0) * 0.075)) + Math.sin(t * 6.7) * (0.03 + 0.03 * q.vang); ry -= Math.atan2(q.vd || 0, Math.max(9, q.v)) * 1.1; }   // de mummie surft: hij hangt in de bocht, en wankelt meer als hij afgewikkeld raakt
        else if (haas && q.soort === 'aapei') { y = (q.op || 0) + 1.5 + Math.abs(Math.sin(t * (q.v > 3 ? 17 : 6))) * 0.06 + (q.vl > 0 ? 0.5 * Math.sin((1 - q.vl / 1.25) * Math.PI) : 0); rz = Math.sin(t * 5.3) * 0.07 - 0.04; rx = Math.sin(t * 6.1) * 0.13 + Math.max(-0.3, Math.min(0.3, (q.vd || 0) * 0.06)); ry -= Math.atan2(q.vd || 0, Math.max(9, q.v)); }   // bovenop zijn ei: hij zoekt zijn evenwicht
        else if (haas) { const g = t * (q.v > 3 ? 12 : 2.6); y = (q.op || 0) + Math.abs(Math.sin(g)) * (q.v > 3 ? 0.32 : 0.06); rz = q.vl > 0 ? 0.5 - 1.1 * (1 - q.vl / 1.25) : Math.sin(g * 2) * (q.v > 3 ? 0.12 : 0.02); ry -= Math.atan2(q.vd || 0, Math.max(9, q.v)) * 1.5; } else if (soort === 'raptor') { const g = t * 13 + q.i * 2.1; y = Math.abs(Math.sin(g)) * 0.34; rz = Math.sin(g * 2) * 0.09; } else if (mee) y = Math.sin(t * 17 + q.i) * 0.025;
        if (soort === 'pinguin' && q.gedrag === 'slang') { rz = -Math.PI / 2; y = 0.34 + Math.abs(Math.sin(t * 9 + q.i * 2)) * 0.05; }   // op zijn buik, kop vooruit
        else if (WIEBEL.has(soort) && q.gedrag === 'staat') { rx = Math.sin(t * 2.6 + o.s) * 0.09; y = Math.abs(Math.sin(t * 2.6 + o.s)) * 0.05; }
        else if (VLIEGT.has(soort)) { const g = t * (soort === 'ptero' ? 6 : 13) + o.dier.s0; y += Math.sin(g) * 0.22; rx = Math.sin(g) * 0.25; }
        else if (q.gedrag === 'boog') rz = q.boogh; else if (soort === 'mammoet' || soort === 'brachio') { y = -0.25 + Math.abs(q.loop) * 0.12; rz = Math.sin(t * 1.7 + o.s) * 0.012; }
        else if (soort === 'poot' || soort === 'dpoot') y = -0.3 + Math.max(0, Math.sin(t * 2.4 + (q.voor ? 0 : Math.PI))) * 0.5 * Math.min(1, Math.abs(q.loop) * 1.6);
        if (q.uit > 1.4) sc = Math.max(0, 1 - (q.uit - 1.4)); if (q.u != null) sc = Math.min(1, q.u * 14, (1 - q.u) * 14);
        if (soort === 'donder') { const w = Math.max(0, q.u2 - 0.72) / 0.28; rz = w * Math.sin(t * 60) * 0.03; y = Math.sin(t * 1.6 + q.s0) * 0.15; sc = 1 + w * 0.12 + (q.aan ? 0.1 : 0); }
        else if (soort === 'dynamiet') { const u = q.u2, k = q.aanDeel || 0.5; sc = u < k ? 0 : Math.min(1, (u - k) * 9) * (1 + Math.max(0, u - 0.55) * 0.5 * Math.abs(Math.sin(t * (8 + u * 14)))); }
        else if (soort === 'knal' && q.soort === 'dynamiet') { const u = q.u2 / (q.aanDeel || 0.5); sc = (0.5 + 1.1 * Math.sqrt(u)) * (u > 0.75 ? (1 - u) * 4 : 1); }
        let d = o.d;
        if (o.weg > t && o.wegT <= t) { const w = t - o.wegT; if (w > 1.7 || w < 0) { m.setMatrixAt(i, NUL); return; } d += o.wegD * w * 9; y += 7.5 * w - 6.5 * w * w; x = w * o.wegV * 0.55; rz += w * 9; rx += w * 7; }   // omvergereden: het tolt opzij, de sneeuw in
        if (x) P.at(o.s + x, F);
        P3.set(F.x + Math.cos(F.th) * d, F.y + y + bankY(F, d), F.z + Math.sin(F.th) * d);
        if (soort === 'baal' || q.rolt) { P3.y += 0.88; M4.makeTranslation(0, -0.88, 0); E.set(0, ry, rz); Q.setFromEuler(E); m.setMatrixAt(i, new THREE.Matrix4().compose(P3, Q, S3.setScalar(sc * (q.maat || 1))).multiply(M4)); return; }
        if (q.gedrag === 'slinger') rz = q.schuin;
        E.set(rx, ry, rz + (mee || q.gedrag === 'luik' ? -Math.atan(F.sl) * (mee ? 1 : -1) : 0)); Q.setFromEuler(E); m.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar(sc * (q.maat || 1))));
      });
      // wat nog ver weg is, staat achteraan in de rij met schaal 0: dat hoeft de videochip niet te tekenen
      const a = m.instanceMatrix.array; let n = l.length; while (n > 1 && !a[n * 16 - 16] && !a[n * 16 - 15] && !a[n * 16 - 14]) n--; m.count = n; m.visible = zicht; m.instanceMatrix.needsUpdate = true;
    }
  };
}
