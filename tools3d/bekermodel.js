// De bekers en de trofeeën van de prijzenkast (23 dec, pad met sterren deel 3). Elke berg heeft zijn eigen beker: dezelfde kom op een voet, met bovenop iemand die daar
// woont en vooraan het vlokje van die wereld. In goud, zilver of brons, volgens je eindstand. Een feestspel geeft een trofee: hetzelfde voetje met iets uit dat spel.
// Alleen voor de plaatjes (tools3d/bekers.mjs). De voorkant kijkt naar +z, de onderkant staat op y = 0, een beker is ongeveer 2,7 hoog.
import { vlokVorm } from '../src/vlokken.js';
import { vormhulp } from '../src/vormhulp.js';
import { sleeen } from '../src/sleeen3d.js';
import { grijperModel, grijperKijk } from '../src/grijper3d.js';

const PI = Math.PI, wit = 0xffffff, rood = 0xe5352b, geel = 0xffc928, blauw = 0x2f7de1, groen = 0x2fae5a, hout = 0xa8703a;
export const METAAL = { goud: 0xffc21c, zilver: 0xd3deee, brons: 0xe08a48 };
//            kleur van de voet, het vlokje, wie erop staat [soort, hoogte, draai], de oren
export const BEKERS = {
  sneeuw: [0x2f8fe0, 'bliksem', ['sneeuwman', 1.0, 0.45], 'oor'],
  boer: [0x5aa52c, 'klaver', ['koe', 0.92, 0.75], 'oor'],
  tover: [0xe255b0, 'hart', ['eenhoorn', 1.12, 0.75], 'krul'],
  ijs: [0x53b6ee, 'vlok', ['pinguin', 0.95, 0.4], 'oor'],
  woestijn: [0xe88a10, 'zon', ['kameel', 1.15, 0.75], 'krul'],
  zwart: [0x5b6472, 'houweel', ['mijnkar', 0.8, 0.7], 'hoorn'],
  kermis: [0xe8407f, 'lolly', ['clown', 1.05, 0.4], 'krul'],
  wereld: [0xe2603c, 'aarde', ['bol', 0.95, 0], 'oor'],
  dino: [0x1f9a5e, 'bloem', ['trex', 1.1, 0.7], 'bot'],
  ruimte: [0x6d4be6, 'planeet', ['ufo', 0.78, 0.4], 'krul'],
  ster: [0x34257e, '', ['ster', 1.15, 0], 'ster'],
};
export const TROFEEEN = ['feest', 'ballon', 'kroon', 'bowling', 'massa', 'laatst'];

export function bekerModel(THREE, M) {
  const { lijm, zet, bol, doos, rol, kegel } = M, H = vormhulp(THREE, M), { twee, ring, slurf, plaat, kom, ster } = H;
  const lathe = (p, n = 44) => new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), n);
  const pijp = (p, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q))), 40, r, 10);
  const verf = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0, envMapIntensity: 0.55 });
  const metaal = (soort) => new THREE.MeshStandardMaterial({ color: METAAL[soort], roughness: 0.17, metalness: 0.68, envMapIntensity: 1.6 });
  const los = (g) => { const q = g.index ? g.toNonIndexed() : g.clone(); q.computeVertexNormals(); return q; };
  // een figuur op maat: zo hoog als gevraagd, midden op x en z = 0, met de voeten op y
  const opMaat = (g, h, y, draai) => { g = g.clone(); g.rotateY(-PI / 2 + draai); g.computeBoundingBox(); const b = g.boundingBox, k = Math.min(h / (b.max.y - b.min.y), 1.35 / (b.max.x - b.min.x)); g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); g.scale(k, k, k); g.translate(0, y, 0); return g; };
  const aarde = (r, y) => { const land = [[0.3, 0.55, 0.75, 0.5], [-0.65, 0.35, 0.65, 0.46], [-0.35, -0.55, 0.75, 0.42], [0.7, -0.2, 0.6, 0.4], [0.05, 0.98, 0.1, 0.36], [0.9, 0.35, -0.2, 0.5], [-0.9, -0.2, -0.2, 0.5], [0.1, 0.1, -1, 0.6]].map(([a, b, c, d]) => { const l = Math.hypot(a, b, c); return [a / l, b / l, c / l, d]; });
    return [[zet(new THREE.IcosahedronGeometry(r, 5), 0, y, 0), (x, q, z) => { const a = x / r, b = (q - y) / r, c = z / r; if (Math.abs(b) > 0.93) return wit; return land.some(([u, v, w, d]) => a * u + b * v + c * w > Math.cos(d + 0.09 * Math.sin(a * 9 + c * 7) + 0.07 * Math.sin(b * 11))) ? 0x4cc04a : 0x2f8ff0; }], [ring(r * 1.14, 0.035, 0, y, 0, 0, 0, -0.4, 40), geel]]; };
  const voet = (kl, delen, goud, breed = 1) => {   // de voet: een blok in de kleur van de berg met gouden randen en een plaatje
    delen.push([lathe([[0.001, 0], [0.62 * breed, 0], [0.62 * breed, 0.05], [0.56 * breed, 0.08], [0.52 * breed, 0.36], [0.001, 0.36]]), kl]);
    goud.push(ring(0.6 * breed, 0.045, 0, 0.055, 0, PI / 2, 0, 0, 48), ring(0.52 * breed, 0.042, 0, 0.36, 0, PI / 2, 0, 0, 48)); delen.push([doos(0.36, 0.15, 0.05, 0, 0.21, 0.545 * breed, -0.14), 0xffe08a]);
  };
  const oren = {
    oor: (s) => [pijp([[s * 0.6, 1.5, 0], [s * 0.86, 1.62, 0], [s * 1.06, 1.46, 0], [s * 1.0, 1.18, 0], [s * 0.76, 1.0, 0], [s * 0.5, 0.98, 0]], 0.062)],
    krul: (s) => [pijp([[s * 0.52, 0.98, 0], [s * 0.86, 0.96, 0], [s * 1.06, 1.2, 0], [s * 0.98, 1.52, 0], [s * 0.76, 1.6, 0], [s * 0.72, 1.44, 0], [s * 0.84, 1.42, 0]], 0.06), bol(0.085, s * 0.85, 1.42, 0)],
    ster: (s) => [pijp([[s * 0.5, 0.96, 0], [s * 0.9, 0.98, 0], [s * 1.12, 1.24, 0], [s * 1.08, 1.6, 0]], 0.06), zet(new THREE.ExtrudeGeometry(new THREE.Shape(ster(0.24).map(([a, b]) => new THREE.Vector2(a, b))), { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), s * 1.08, 1.76, -0.035)],
  };
  const beker = (id, soort) => {
    const [kl, vlok, [wie, hoog, draai], oor] = BEKERS[id], v = [], g = [], extra = [];
    voet(kl, v, g);
    g.push(lathe([[0.001, 0.36], [0.4, 0.36], [0.36, 0.43], [0.17, 0.5], [0.12, 0.58], [0.2, 0.645], [0.12, 0.71], [0.16, 0.76], [0.001, 0.76]]));
    g.push(lathe([[0.001, 0.74], [0.2, 0.75], [0.42, 0.86], [0.56, 1.04], [0.625, 1.28], [0.645, 1.5], [0.71, 1.54], [0.71, 1.6], [0.62, 1.63], [0.45, 1.68], [0.001, 1.7]]));
    v.push([lathe([[0.572, 1.03], [0.622, 1.18], [0.648, 1.38]]), kl]);   // de gekleurde band rond de kom
    if (oor === 'hoorn') for (const s of [-1, 1]) v.push(...slurf([[s * 0.55, 1.12, 0, 0.13], [s * 0.86, 1.14, 0, 0.12], [s * 1.08, 1.34, 0, 0.1], [s * 1.12, 1.64, 0, 0.065], [s * 1.02, 1.9, 0, 0.025]], [0x4a3626, 0x6b4d33, 0x8a6a48, 0xb8986c]));
    else if (oor === 'bot') for (const s of [-1, 1]) v.push([rol(0.075, 0.62, s * 0.93, 1.3, 0, 0, 0, -s * 0.12, 0.075, 12), 0xfff6dc], [rol(0.055, 0.42, s * 0.76, 1.02, 0, 0, 0, s * 1.3, 0.055, 10), 0xe8d9b0], ...[[-0.09, -0.32], [0.09, -0.32], [-0.09, 0.32], [0.09, 0.32]].map(([a, b]) => [bol(0.1, s * 0.93 + a + s * b * 0.12, 1.3 + b, 0), 0xfff6dc]));
    else for (const s of [-1, 1]) g.push(...oren[oor](s));
    if (vlok) { const q = los(vlokVorm(THREE, vlok, 0.27, 0.07)); q.rotateX(-0.17); q.translate(0, 1.2, 0.665); extra.push(new THREE.Mesh(q, verf)); }
    if (wie === 'bol') v.push(...aarde(hoog / 2, 1.76 + hoog / 2));
    else if (wie === 'ster') { const s = new THREE.ExtrudeGeometry(new THREE.Shape(ster(hoog / 2, hoog / 4.2).map(([a, b]) => new THREE.Vector2(a, b))), { depth: 0.13, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4 }); s.translate(0, 1.68 + hoog / 2, -0.065); g.push(s); v.push(...[-1, 1].map((k) => [bol(0.05, k * 0.11, 1.74 + hoog / 2, 0.13, 1, 1.5, 0.6), 0x3a2408]), [zet(new THREE.TorusGeometry(0.1, 0.026, 8, 16, PI), 0, 1.7 + hoog / 2 - 0.06, 0.13, PI), 0x3a2408]); }
    else extra.push(new THREE.Mesh(opMaat(M[wie](0), hoog, 1.69, draai), verf));
    return groep(v, g, soort, extra);
  };
  const groep = (v, g, soort, extra = []) => { const G = new THREE.Group(); G.add(new THREE.Mesh(lijm(v), verf)); const m = metaal(soort); for (const q of g) G.add(new THREE.Mesh(q, m)); G.add(...extra); return G; };
  const slee = (kl, x, y, z, ry = 0) => [...twee((s) => [[doos(1.0, 0.07, 0.07, 0, 0.04, s * 0.2), kl], [zet(new THREE.TorusGeometry(0.13, 0.035, 8, 12, PI * 0.62), 0.5, 0.17, s * 0.2, 0, 0, -PI / 2), kl], ...[-0.3, 0.25].map((a) => [doos(0.06, 0.18, 0.06, a, 0.13, s * 0.2), hout])]), ...[-0.15, 0, 0.15].map((q) => [doos(0.9, 0.05, 0.12, 0, 0.24, q), 0xd9a05a])].map(([g, k]) => { g.rotateY(ry); g.translate(x, y, z); return [g, k]; });
  const TROF = {
    // een want met een sneeuwbal erop
    feest: (v, g) => { g.push(zet(new THREE.CapsuleGeometry(0.3, 0.34, 8, 24), 0, 0.98, 0, 0, 0, 0, 1.12, 1, 0.82), zet(new THREE.CapsuleGeometry(0.115, 0.26, 6, 14), 0.42, 1.0, 0.02, 0, 0, -0.62), lathe([[0.001, 0.36], [0.34, 0.36], [0.31, 0.62], [0.001, 0.62]])); v.push([zet(new THREE.TorusGeometry(0.3, 0.1, 12, 30), 0, 0.6, 0, PI / 2), wit], [zet(new THREE.IcosahedronGeometry(0.56, 5), -0.04, 1.78, 0.04), (x, y, z) => (Math.sin(x * 7 + y * 5) * Math.sin(z * 6 - y * 8) > 0.55 ? 0xc4dcf4 : 0xf7fbff)], ...[[0.75, 2.2, 0.1, 0.1], [-0.82, 2.1, 0, 0.085], [0.62, 1.4, 0.3, 0.07], [-0.66, 1.5, 0.2, 0.06], [0.1, 2.52, 0, 0.075]].map(([x, y, z, r]) => [bol(r, x, y, z), 0xeaf4ff])); },
    // drie ballonnen aan een strik
    ballon: (v, g) => { for (const [x, y, z, kl, a] of [[-0.46, 1.86, 0, rood, 0.24], [0.48, 1.8, -0.02, blauw, -0.26], [0.02, 2.22, 0.12, geel, 0]]) { v.push([zet(new THREE.SphereGeometry(0.42, 28, 20), x, y, z, 0, 0, a, 1, 1.18, 1), kl], [bol(0.08, x - 0.15, y + 0.2, z + 0.37, 1.1, 1.6, 0.4), wit], [kegel(0.075, 0.1, x + Math.sin(a) * 0.52, y - Math.cos(a) * 0.52, z, 0, 0, a), kl], [pijp([[x + Math.sin(a) * 0.54, y - 0.54, z], [x * 0.4, 1.12, z * 0.5], [0, 0.72, 0]], 0.02), 0x5a6a80]); } g.push(lathe([[0.001, 0.36], [0.32, 0.36], [0.2, 0.5], [0.12, 0.7], [0.001, 0.76]]), bol(0.12, 0, 0.72, 0.08), ...[-1, 1].map((s) => zet(new THREE.SphereGeometry(0.17, 16, 12), s * 0.22, 0.76, 0.06, 0, 0, s * 0.4, 1.25, 0.7, 0.55))); },
    // een kroon op een rood kussen
    kroon: (v, g) => { v.push([zet(new THREE.SphereGeometry(0.72, 32, 20), 0, 0.62, 0, 0, 0, 0, 1.08, 0.42, 0.86), 0xc4182c], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [bol(0.09, a * 0.74, 0.56, b * 0.4), geel]), [zet(new THREE.SphereGeometry(0.47, 28, 16, 0, PI * 2, 0, PI / 2), 0, 0.98, 0, 0, 0, 0, 1, 1.15, 1), 0x9c1430]); g.push(lathe([[0.5, 0.82], [0.56, 0.82], [0.58, 1.12], [0.52, 1.12]])); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8, x = Math.sin(a), z = Math.cos(a), h = 0.62; g.push(zet(new THREE.ConeGeometry(0.21, h, 4), x * 0.57, 1.1 + h / 2, z * 0.57, 0, a, 0, 1, 1, 0.42), bol(0.085, x * 0.6, 1.14 + h, z * 0.6)); } for (let i = 0; i < 8; i++) { const a = i * PI / 4; v.push([zet(new THREE.OctahedronGeometry(0.1, 0), Math.sin(a) * 0.585, 0.97, Math.cos(a) * 0.585, 0, a, 0, 1, 1, 0.5), [0xff3a5a, 0x3ad0ff, 0x3be06a, 0xc06aff][i % 4]]); } },
    // een omgegooide sneeuwpop en een gouden bowlingbal
    bowling: (v, g, x) => { const p = M.sneeuwman(0).clone(); p.rotateY(-PI / 2 + 0.3); p.computeBoundingBox(); const b = p.boundingBox, k = 1.62 / (b.max.y - b.min.y); p.translate(0, -b.min.y, 0); p.scale(k, k, k); p.rotateZ(0.3); p.translate(-0.2, 0.42, -0.12); x.push(new THREE.Mesh(p, verf)); g.push(zet(new THREE.SphereGeometry(0.44, 36, 26), 0.42, 0.8, 0.36)); v.push(...[[0.34, 1.06, 0.69], [0.5, 1.08, 0.66], [0.43, 0.92, 0.79]].map(([a, c, d]) => [bol(0.062, a, c, d, 1, 1, 0.5), 0x3a2408])); },
    // een stapel sleeën
    massa: (v, g) => { const kl = [rood, blauw, groen, 0xff8a1a, 0x8a5af0, 0x18b8c8]; let n = 0; for (const [y, l] of [[0.38, [-0.62, 0, 0.62]], [0.72, [-0.31, 0.31]], [1.06, [0]]]) for (const x of l) v.push(...slee(kl[n++], x * 0.92, y, (n % 2) * 0.04, PI / 2 + (n % 3 - 1) * 0.1)); g.push(zet(new THREE.ExtrudeGeometry(new THREE.Shape(ster(0.34).map(([a, b]) => new THREE.Vector2(a, b))), { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }), 0, 1.78, -0.04)); },
    // de grijper met de laatste slee
    laatst: (v, g, x) => { const c = grijperModel(THREE, 'kermis')(); grijperKijk(c, 0.2, 0, 0); c.vingers.forEach((q) => { q.rotation.z = -0.12; }); c.g.scale.setScalar(0.5); c.g.position.set(0, 1.98, 0); c.g.remove(...c.g.children.filter((q) => q.isMesh));   // zonder zijn kabel van 90 meter
      x.push(c.g); v.push(...slee(rood, 0, 0.62, 0, 0.5)); g.push(lathe([[0.001, 0.36], [0.4, 0.36], [0.3, 0.5], [0.22, 0.62], [0.001, 0.62]])); },
  };
  const trofee = (id) => { const v = [], g = [], x = []; voet(0x2a3a66, v, g, 1.12); TROF[id](v, g, x); return groep(v, g, 'goud', x); };
  return { beker, trofee, slee, sleeen: sleeen(THREE, M) };
}
