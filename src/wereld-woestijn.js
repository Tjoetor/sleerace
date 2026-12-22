// De Woestijn (22 dec, Andy: "woestijn (doe eens gek)"): zand in plaats van sneeuw, piramides, tenten, palmen en rode rotsen.
// Elke piste krijgt haar eigen omgeving (W.basis): palmen aan de oase, cactussen in de vallei, rotsnaalden in de canyon.
import { modellen } from './dieren3d.js';
import { zetten, land, toeval } from './wereldhulp.js';

// blokken steen met hiërogliefen: de binnenkant van de piramide
const steenmuur = (g, w, h) => {
  const r = toeval(11); g.fillStyle = '#8a6430'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) for (let x = -1; x < 9; x++) { const k = 0.82 + r() * 0.34, bx = x * 64 + (y % 2) * 32; g.fillStyle = `rgb(${196 * k | 0},${148 * k | 0},${84 * k | 0})`; g.fillRect(bx + 2, y * 32 + 2, 60, 28); }
  const teken = [(x, y) => { g.beginPath(); g.ellipse(x, y, 12, 6, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 4, y + 6); g.lineTo(x - 8, y + 14); g.stroke(); },
    (x, y) => { g.beginPath(); g.arc(x, y - 7, 5, 0, 7); g.moveTo(x, y - 2); g.lineTo(x, y + 13); g.moveTo(x - 9, y + 3); g.lineTo(x + 9, y + 3); g.stroke(); },
    (x, y) => { g.beginPath(); for (let k = 0; k < 4; k++) { g.moveTo(x - 12 + k * 7, y + 5); g.lineTo(x - 8.5 + k * 7, y - 4); g.lineTo(x - 5 + k * 7, y + 5); } g.stroke(); },
    (x, y) => { g.beginPath(); g.moveTo(x - 9, y + 11); g.lineTo(x - 4, y - 6); g.lineTo(x + 6, y - 10); g.lineTo(x + 3, y); g.lineTo(x + 9, y + 11); g.closePath(); g.stroke(); }];
  g.lineWidth = 2.6; for (let i = 0; i < 22; i++) { const k = ['#5a2a10', '#1f5aa8', '#a83a1c'][i % 3]; g.strokeStyle = g.fillStyle = k; teken[Math.floor(r() * 4)]((i % 11) * 47 + 20, 64 + Math.floor(i / 11) * 128); }
  g.fillStyle = 'rgba(255,196,60,0.85)'; g.fillRect(0, 30, w, 4); g.fillRect(0, 158, w, 4);
};

const DUINKL = { snow: 0xf2c67e, snowLo: 0xdba35a, under: 0xb97f45, rock: 0xa9623a, rock2: 0xc98052, forest: 0xd9a660, forestFar: 0xd09a58, field: 0xeec07a, piste: 0xf7cf8c };
export const WOESTIJN = {
  kl: DUINKL, los: [0xf4c983, 0xdca75f], stof: [[1.0, 0.82, 0.55], [0.72, 0.47, 0.27]], warm: true, dicht: 0.16, leeg: true,
  klId: {   // de canyon en de cactusvallei liggen in rode rotsgrond
    canyon: { snow: 0xe8935c, snowLo: 0xcf713f, under: 0xa5512c, rock: 0xa8452a, rock2: 0xd0693c, forest: 0xc9683c, forestFar: 0xc06038, field: 0xe08a55, piste: 0xf3b47c },
    cactus: { snow: 0xeaa56a, snowLo: 0xd2824a, under: 0xa96338, rock: 0x9c4a30, rock2: 0xc46c44, forest: 0xc98a50, forestFar: 0xbd7c48, field: 0xe39b60, piste: 0xf5c189 },
    oase: { snow: 0xf0cf8a, snowLo: 0xc9bd68, under: 0x9aa552, field: 0xb9c46a, forest: 0x8fae52, forestFar: 0x9ab058, piste: 0xf8d69a },
  },
  koker: { vorm: 'blok', buiten: 0xc9985a, binnen: 0xffffff, rand: 0xffc23a, licht: 0xff9a2a, teken: steenmuur },
  lucht: {
    dag: { haze: 0xf3dcb4, mist: 0.00045, hor: 0xffe3b0, mid: 0x86c5ee, zen: 0x2a78d2, warm: 0.8, berg: [3, 0xe0b27a, 0xd09a5e], zon: 0xfff0cc, zonK: 1.12, hemi: 0xffeccc, grond: 0xd9a866, wolk: 0.25 },
    ochtend: { haze: 0xffdcc0, mist: 0.0007, hor: 0xffcf9a, mid: 0xc9c2ee, zen: 0x5a92e0, warm: 1.1, berg: [3, 0xd9b48c, 0xc79a6c], zon: 0xffe0b0, hemi: 0xf6e2e6, grond: 0xc9b072, wolk: 0.6 },
    avond: { haze: 0xf29a68, mist: 0.0006, hor: 0xff8a3a, mid: 0xe0587a, zen: 0x54308e, warm: 1.4, berg: [3, 0xb0523c, 0x8a3a34], zon: 0xffb070, zonK: 1.05, hemi: 0xf0b8b0, grond: 0xa8603e, wolk: 0.7 },
    nacht: { haze: 0x2a2352, mist: 0.0026, mid: 0x241c5a, zen: 0x070722, berg: [3, 0x241d4a, 0x1a1538], hemi: 0xa79af0, grond: 0x7a5a5a, hemiK: 1.9, zon: 0xcfc4ff, zonK: 1.6 },
  },
  boom: (THREE, { limb, partsGeo, rng }, W) => (seed) => {
    const r = rng(seed), parts = [], groen = (a, b, c) => (y, ny) => { const k = 0.62 + 0.45 * (ny * 0.5 + 0.5); return [a * k, b * k, c * k]; };
    if (W.basis === 'cactus') {   // een reuzencactus: de armen beginnen boven je hoofd
      const g = groen(0.27, 0.58, 0.3); parts.push([limb(0, -0.5, 0, 0, 7.4, 0, 0.62, 0.5), g]); { const b = new THREE.IcosahedronGeometry(0.52, 1); b.translate(0, 7.4, 0); parts.push([b, g]); }
      for (let k = 0; k < 3; k++) { const a = k * 2.2 + r(), y = 3.7 + k * 0.8, L = 1.7, h = 1.6 + r() * 1.2, x = Math.cos(a) * L, z = Math.sin(a) * L; parts.push([limb(0, y, 0, x, y + 0.35, z, 0.36, 0.36), g], [limb(x, y + 0.2, z, x, y + h, z, 0.38, 0.32), g]); for (const [bx, by, R] of [[y + 0.3, 0, 0.39], [y + h, 0, 0.33]]) { const b = new THREE.IcosahedronGeometry(R, 1); b.translate(x, bx, z); parts.push([b, g]); } const f = new THREE.IcosahedronGeometry(0.2, 0); f.translate(x, y + h + 0.35, z); parts.push([f, () => [1, 0.36, 0.6]]); }
      return partsGeo(parts);
    }
    if (W.basis === 'canyon' || W.basis === 'piramide') {   // een rotsnaald: platte lagen steen op elkaar
      const kl = (y, ny) => { const b = Math.sin(y * 2.7 + 1) > 0.2 ? 1 : 0.8, k = b * (0.62 + 0.4 * (ny * 0.5 + 0.5)); return W.basis === 'canyon' ? [0.86 * k, 0.42 * k, 0.24 * k] : [0.86 * k, 0.62 * k, 0.36 * k]; };
      let y = -0.5, x = 0; for (let k = 0; k < 6; k++) { const h = 1.2 + r() * 0.8, R = (k === 0 ? 1.7 : k === 4 ? 1.22 : 1.0) * (0.85 + r() * 0.3) * (1 - k * 0.04), g = new THREE.CylinderGeometry(R * 0.86, R, h, 7, 1); g.rotateY(r() * 6); x += (r() - 0.5) * 0.35; g.translate(x, y + h / 2, 0); parts.push([g, kl]); y += h * 0.96; }
      return partsGeo(parts);
    }
    // een palm: een gebogen stam met ringen, acht hangende bladeren en kokosnoten
    const bast = (y, ny) => { const k = Math.sin(y * 9) > 0 ? 1 : 0.76; return [0.55 * k, 0.38 * k, 0.21 * k]; }, buig = 0.9 + r() * 0.9, T = [0, 1, 2, 3, 4].map((k) => [buig * (k / 4) ** 2, -0.5 + k * 2.1]);
    for (let k = 0; k < 4; k++) parts.push([limb(T[k][0], T[k][1], 0, T[k + 1][0], T[k + 1][1], 0, 0.36 - k * 0.035, 0.32 - k * 0.035), bast]);
    const [tx, ty] = T[4], blad = (y, ny) => { const k = 0.66 + 0.42 * Math.abs(ny); return [0.33 * k, 0.68 * k, 0.2 * k]; };
    for (let i = 0; i < 9; i++) {
      const a = i * 0.698 + r() * 0.3, L = 3.7 + r() * 0.6, pos = [], c = Math.cos(a), s = Math.sin(a), N = 5, pt = (u, w) => { const q = u * L, h = ty + 1.15 * Math.sin(u * 2.3) - u * u * 2.1 - Math.abs(w) * 0.35; return [tx + c * q - s * w, h, s * q + c * w]; };
      for (let k = 0; k < N; k++) { const u0 = k / N, u1 = (k + 1) / N, w0 = 0.62 * Math.sin(Math.PI * Math.min(1, u0 * 0.9 + 0.1)), w1 = 0.62 * Math.sin(Math.PI * Math.min(1, u1 * 0.9 + 0.1)); for (const kt of [-1, 1]) { const A = pt(u0, 0), B = pt(u1, 0), C2 = pt(u0, kt * w0), D = pt(u1, kt * w1); if (kt > 0) pos.push(...A, ...C2, ...B, ...C2, ...D, ...B); else pos.push(...A, ...B, ...C2, ...C2, ...B, ...D); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); parts.push([g, blad]);
    }
    for (let k = 0; k < 4; k++) { const g = new THREE.IcosahedronGeometry(0.27, 1); g.translate(tx + Math.cos(k * 1.6) * 0.38, ty - 0.25, Math.sin(k * 1.6) * 0.38); parts.push([g, () => [0.4, 0.24, 0.12]]); }
    return partsGeo(parts);
  },
  decor(D) {
    const { THREE, W, scene, lam, zet, F, tikken, bankY } = D, M = modellen(THREE), vk = new THREE.MeshLambertMaterial({ vertexColors: true }), l = M.lijm, id = W.basis, r = toeval(77), nacht = W.night;
    const muur = id === 'canyon' ? 0xd0693c : id === 'cactus' ? 0xc46c44 : 0xd9a866;
    // vlak naast de piste: struikjes, stenen, hier en daar een schedel van een koe
    const dicht = land(D, { stap: 9, van: 4, tot: 24, zaad: 41 }), deel = (a, b, k = 1) => dicht.filter((q) => q[6] >= a && q[6] < b).map((q) => [q[0], q[1] - 0.12, q[2], q[6] * 40, k * (0.7 + (q[6] * 97 % 1) * 0.7)]);
    const struik = l([0, 1, 2, 3, 4, 5, 6].map((i) => { const a = i * 0.9; return [M.kegel(0.09, 1.0, Math.cos(a) * 0.3, 0.42, Math.sin(a) * 0.3, Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6, 4), i % 2 ? 0x8a9a4a : 0xa8a858]; }));
    const schedel = l([[M.bol(0.34, 0, 0.36, 0, 1.2, 0.9, 1), 0xfbf4e2], [M.bol(0.2, 0.42, 0.24, 0, 1.4, 0.8, 0.9), 0xf0e6cf], ...[-1, 1].flatMap((k) => [[M.bol(0.09, 0.26, 0.42, k * 0.2), 0x2a1a10], [M.rol(0.06, 0.6, -0.05, 0.62, k * 0.55, k * 1.1, 0, 0, 0.02, 6), 0xe0d2b0]])]);
    zetten(THREE, scene, struik, vk, deel(0, 0.42, 1.2), false); zetten(THREE, scene, M.rots(), vk, dicht.filter((q) => q[6] > 0.42 && q[6] < 0.62).map((q) => [q[0], q[1] - 0.5, q[2], q[6] * 50, 0.5 + (q[6] * 97 % 1) * 0.9, id === 'canyon' || id === 'cactus' ? 0xffffff : 0xffe6b8]));
    zetten(THREE, scene, schedel, vk, deel(0.62, 0.68, 1.3)); if (id === 'cactus' || id === 'fata' || id === 'duin') zetten(THREE, scene, M.cactus(), vk, deel(0.68, id === 'cactus' ? 0.95 : 0.76, 1.15));
    // hoge zandduinen en rode tafelbergen verderop
    const duin = new THREE.SphereGeometry(1, 16, 7, 0, 6.283, 0, 1.571); { const p = duin.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + p.getY(i) * 0.55); duin.computeVertexNormals(); }
    if (id !== 'canyon' && id !== 'cactus') zetten(THREE, scene, duin, new THREE.MeshLambertMaterial({ color: 0xffffff }), land(D, { stap: 46, van: 26, tot: 62, zaad: 13 }).map((q) => [q[0], q[1] - 2.5, q[2], q[6] * 6.3, [14 + q[6] * 12, 5 + q[6] * 6, 12 + q[6] * 9], q[6] > 0.5 ? 0xf0c078 : 0xe5af66]));
    else {
      const tafel = l([0, 1, 2, 3].map((k) => [new THREE.CylinderGeometry(5.2 - k * 0.55 + (k === 2 ? 0.5 : 0), 6.2 - k * 0.6, 3.4, 9, 1).translate(0, 1.7 + k * 3.3, 0), k % 2 ? 0xd9764a : 0xb8502f]));
      zetten(THREE, scene, tafel, vk, land(D, { stap: 52, van: 24, tot: 58, zaad: 13 }).map((q) => [q[0], q[1] - 3, q[2], q[6] * 6, [1.1 + q[6] * 1.3, 0.9 + q[6] * 1.5, 1.1 + q[6]]]));
    }
    // piramides: getrapt, met een gouden top
    if (id === 'piramide' || id === 'duin' || id === 'fata') {
      const N = 11, trap = l([...Array(N)].map((_, k) => { const b = 24 * (1 - k / N), h = 1.75; return k === N - 1 ? [new THREE.ConeGeometry(b * 0.95, 3.4, 4).rotateY(Math.PI / 4).translate(0, k * h + 1.7, 0), 0xffc928] : [M.doos(b, h + 0.02, b, 0, k * h + h / 2, 0), k % 2 ? 0xe0b168 : 0xd09c54]; }));
      zetten(THREE, scene, trap, vk, land(D, { stap: 330, van: 42, tot: 62, zaad: 9, los: 0.3 }).map((q) => [q[0], q[1] - 3, q[2], -q[3] + 0.4, 1.0 + q[6] * 0.7]));
    }
    // een kamp: gestreepte tenten, een vuurtje en kamelen
    const streep = (hex) => { const w = []; for (let k = 0; k < 8; k++) { const g = new THREE.ConeGeometry(2.6, 2.3, 8, 1, true, k * Math.PI / 4, Math.PI / 4).translate(0, 3.0, 0), m = new THREE.CylinderGeometry(2.6, 2.75, 1.9, 8, 1, true, k * Math.PI / 4, Math.PI / 4).translate(0, 0.95, 0), c = k % 2 ? 0xfff2d8 : hex; w.push([g, c], [m, k === 0 ? 0x3a2214 : c]); } w.push([M.bol(0.22, 0, 4.25, 0), 0xffc928], [M.rol(0.05, 1.2, 0, 4.7, 0), 0x6a4526]); return l(w); };
    if (id !== 'canyon') { const kamp = land(D, { stap: 85, van: 12, tot: 22, zaad: 7, los: 0.4 }), kies = (k) => kamp.filter((q, i) => i % 3 === k).map((q) => [q[0], q[1] - 0.35, q[2], q[6] * 6, 1.0 + q[6] * 0.35]); const dub = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
      zetten(THREE, scene, streep(0xd23a2e), dub, kies(0)); zetten(THREE, scene, streep(0x2f7de1), dub, kies(1)); zetten(THREE, scene, M.kameel(), vk, kamp.filter((q, i) => i % 3 === 2 || i % 5 === 1).map((q) => [q[0] + 3.4, q[1] - 0.1, q[2] + 1.6, q[6] * 9, 1.05])); }
    // de oase: plassen water met riet, vlak naast de baan
    if (id === 'oase') { const plas = land(D, { stap: 38, van: 9, tot: 20, zaad: 23 }), wg = new THREE.CircleGeometry(1, 22).rotateX(-Math.PI / 2); zetten(THREE, scene, wg, new THREE.MeshPhongMaterial({ color: 0x35b8d8, emissive: 0x0a4a66, specular: 0xffffff, shininess: 80 }), plas.map((q) => [q[0], q[1] + 0.32, q[2], q[6] * 6, [4 + q[6] * 3, 1, 3 + q[6] * 2]]), false);
      const riet = l([0, 1, 2, 3, 4].map((k) => [M.rol(0.05, 2.2, Math.cos(k * 1.3) * 0.35, 1.0, Math.sin(k * 1.3) * 0.35, 0.1 * (k - 2), 0, 0.08), 0x5a9a3a]).concat([0, 2, 4].map((k) => [M.rol(0.1, 0.5, Math.cos(k * 1.3) * 0.4, 2.1, Math.sin(k * 1.3) * 0.4), 0x6a4222]))); zetten(THREE, scene, riet, vk, plas.flatMap((q) => [0, 1, 2, 3].map((k) => [q[0] + Math.cos(k * 1.7) * 4.2, q[1], q[2] + Math.sin(k * 1.7) * 3.2, k, 1])), false); }
    // poorten over de piste: twee zuilen met een zonneschijf en vleugels (in de cactusvallei een houten bord met horens)
    for (const s of W.torii) {
      W.main.at(s, F); const w = F.wr - F.wl + 2.8, g = new THREE.Group(), west = id === 'cactus' || id === 'canyon', hout = west ? 0x7a4a26 : 0xe0b168, w2 = [];
      for (const k of [-1, 1]) w2.push([west ? M.rol(0.34, 7.6, k * w / 2, 3.2, 0) : M.doos(1.1, 7.6, 1.1, k * w / 2, 3.2, 0), hout], ...(west ? [] : [[M.doos(1.5, 0.5, 1.5, k * w / 2, 7.0, 0), 0xffc928], [M.doos(1.5, 0.6, 1.5, k * w / 2, 0, 0), 0xb8863e], ...[1.6, 3, 4.4].map((y, i) => [M.doos(1.16, 0.4, 1.16, k * w / 2, y, 0), [0x1f5aa8, 0xc42a22, 0x1f8a6a][i]])]));
      if (west) w2.push([M.zet(new THREE.CylinderGeometry(0.3, 0.3, w + 1.8, 8), 0, 6.7, 0, 0, 0, Math.PI / 2), hout], [M.doos(5.4, 1.7, 0.22, 0, 5.6, 0.1), 0xa8683a], [M.bol(0.4, 0, 5.7, 0.35, 1, 1.2, 0.5), 0xfbf4e2], [M.bol(0.26, 0, 5.25, 0.42, 1, 0.9, 0.5), 0xf0e6cf], ...[-1, 1].flatMap((k) => [[M.bol(0.1, k * 0.16, 5.78, 0.55), 0x2a1a10], [M.kegel(0.13, 1.1, k * 0.8, 6.05, 0.3, 0, 0, -k * 1.2), 0xf0e6cf]]));
      else w2.push([M.doos(w + 1.6, 1.0, 1.2, 0, 7.6, 0), 0xe0b168], [M.doos(w + 2.4, 0.35, 1.5, 0, 8.25, 0), 0xffc928], [M.bol(0.85, 0, 7.7, 0.5, 1, 1, 0.35), 0xe5352b], ...[-1, 1].flatMap((k) => [0, 1, 2].map((i) => [M.doos(2.6 - i * 0.6, 0.22, 0.2, k * (2.1 - i * 0.25), 7.95 - i * 0.3, 0.65, 0, 0, k * 0.1), [0x1f5aa8, 0x1f8a6a, 0xc42a22][i]])));
      const m = new THREE.Mesh(l(w2), vk); m.castShadow = true; g.add(m); zet(g, s, (F.wl + F.wr) / 2);
    }
    // aan de finish: een sfinx (of een saloon in de cactusvallei)
    { const g = new THREE.Group(); W.main.at(W.sFinish + 34, F);
      const west = id === 'cactus' || id === 'canyon', m = new THREE.Mesh(l(west ? [[M.doos(13, 6.4, 7, 0, 3.2, 0), 0xb8683a], [M.doos(13.6, 3.6, 0.4, 0, 7.6, 3.4), 0xd98a4a], [M.doos(9, 1.5, 0.3, 0, 7.7, 3.7), 0xfff2d8], [M.doos(14, 0.4, 3, 0, 4.2, 4.8), 0x7a4a26], [M.doos(14, 0.3, 3, 0, 0.1, 4.8), 0x7a4a26], [M.doos(2.4, 2.2, 0.2, 0, 1.9, 3.62), 0x3a2214], ...[-6.4, -2.6, 2.6, 6.4].map((x) => [M.rol(0.16, 4.2, x, 2.1, 6), 0x7a4a26]), ...[-4.4, 4.4].map((x) => [M.doos(1.8, 2, 0.2, x, 2.3, 3.62), 0xffe2a0])]
        : [[M.doos(15, 3.4, 6, -2, 1.7, 0), 0xdcae68], [M.bol(3.4, -7.5, 3, 0, 1, 1.05, 0.95), 0xd2a25c], [M.doos(6.5, 1.9, 1.7, 7.4, 0.95, 2.1), 0xdcae68], [M.doos(6.5, 1.9, 1.7, 7.4, 0.95, -2.1), 0xdcae68], [M.doos(3.4, 5.4, 3.8, 3.6, 4.6, 0), 0xd2a25c], [M.bol(1.9, 4.3, 8.6, 0, 1, 1.1, 0.95), 0xe8c07c], [M.doos(2.4, 4.2, 5.2, 3.3, 7.9, 0), 0x1f5aa8], ...[0, 1, 2, 3].map((k) => [M.doos(2.46, 0.4, 5.26, 3.3, 6.4 + k * 0.95, 0), 0xffc928]), [M.bol(1.95, 3.3, 9.6, 0, 1.1, 0.7, 1.28), 0x1f5aa8], ...[-0.65, 0.65].flatMap((z) => [[M.bol(0.34, 6.02, 9.0, z, 0.5, 0.75, 1), 0xffffff], [M.bol(0.18, 6.18, 9.0, z, 0.5, 1, 1), 0x15161a]]), [M.doos(0.4, 0.2, 1.2, 6.0, 7.7, 0), 0x8a5a2a], [M.kegel(0.35, 1.4, 5.3, 6.3, 0, Math.PI), 0x1f5aa8]]), vk);
      m.castShadow = true; if (!west) m.rotation.y = Math.PI / 2; g.add(m); zet(g, W.sFinish + 34, F.wr + 15, 0); }
    // bovenop de duinen: een vlag op elke top, zodat je de volgende duin ziet komen
    const vlag = []; for (const z of W.duinen || []) for (let s = z.s0 + 28; s < z.s1; s += 80) for (const k of [-1, 1]) { W.main.at(s, F); const d = (k < 0 ? F.wl : F.wr) + k * 0.8; vlag.push([F.x + Math.cos(F.th) * d, F.y + bankY(F, k < 0 ? F.wl : F.wr), F.z + Math.sin(F.th) * d, -F.th, 1]); }
    zetten(THREE, scene, l([[M.rol(0.06, 3.6, 0, 1.6, 0), 0x6a4526], [M.doos(0.9, 0.55, 0.05, 0.48, 3.05, 0), 0xe5352b], [M.doos(0.4, 0.55, 0.06, 0.28, 3.05, 0), 0xffc928]]), vk, vlag);
  },
};
