// Modellen die op meer dan één plek in de Ruimte staan (23 dec): ufo's, aliens, kristallen, brokken steen en ijs, stukken ruimtestation.
// Alles heeft vertexkleuren en kijkt naar +x, net als de dieren. Three.js komt als argument binnen.
import { modellen } from './dieren3d.js';
import { toeval } from './wereldhulp.js';
const PI = Math.PI, V3 = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];

export function ruimteModellen(THREE) {
  const M = modellen(THREE), { lijm, bol, doos, rol, kegel } = M;
  // een schotel van 2 bij R breed: romp, een rand vol lampjes, een glazen koepel en iemand erin. lamp = kleur onderaan
  const schotel = (R = 1, { romp = 0xb8bfe0, romp2 = 0x6f6aa8, glas = 0x9af0ff, lamp = 0x8dff5a, kop = 0x7be04a, lampen = [0xffd23a, 0xff5ab0, 0x5af0ff], n = 12 } = {}) => {
    const lat = (p, a = 24) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x * R, y * R)), a);
    return lijm([[lat([[0.001, -0.3], [0.5, -0.31], [0.98, -0.13], [1.24, 0.0]]), romp2], [lat([[1.24, 0.0], [1.22, 0.07], [0.98, 0.17], [0.62, 0.27], [0.56, 0.3]]), romp], [lat([[1.2, -0.05], [1.29, -0.02], [1.31, 0.025], [1.27, 0.07], [1.18, 0.09]]), 0xf4f2ff],
      [rol(0.42 * R, 0.05 * R, 0, -0.325 * R, 0, 0, 0, 0, 0.42 * R, 18), lamp], [bol(0.52 * R, 0, 0.27 * R, 0, 1, 0.92, 1, 14), glas], [bol(0.2 * R, 0.24 * R, 0.52 * R, 0, 1, 1.05, 1.1, 9), kop], ...[-1, 1].map((k) => [bol(0.075 * R, 0.41 * R, 0.56 * R, k * 0.09 * R, 0.6, 1.2, 0.8, 7), 0x14161c]),
      ...Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI; return [bol(0.085 * R, Math.cos(a) * 1.05 * R, -0.08 * R, Math.sin(a) * 1.05 * R, 1, 1, 1, 6), lampen[i % lampen.length]]; })]);
  };
  // de lichtbundel eronder, naar beneden toe doorschijnender. r0 boven, r1 onder, h hoog; de bovenkant ligt op y = 0
  const bundel = (r0, r1, h, kl, n = 20) => {
    const g = new THREE.CylinderGeometry(r0, r1, h, n, 6, true).toNonIndexed(), p = g.attributes.position, c = V3(kl), l = []; g.translate(0, -h / 2, 0);
    for (let i = 0; i < p.count; i++) { const u = 1 + p.getY(i) / h; l.push(c[0], c[1], c[2], 0.22 + 0.78 * u * u); } g.setAttribute('color', new THREE.Float32BufferAttribute(l, 4)); return g;
  };
  // een klein groen mannetje van 1,75 m; zwaai = de armen omhoog
  const alien = (k = 0x7be04a, k2 = 0x4fae34, zwaai = true) => lijm([[bol(0.31, 0, 0.48, 0, 1, 1.3, 0.92, 10), k2], [bol(0.44, 0.02, 1.2, 0, 1, 0.92, 1.2, 12), k], ...[-1, 1].flatMap((s) => [[bol(0.17, 0.31, 1.22, s * 0.21, 0.62, 1.15, 0.85, 9), 0x14161c], [bol(0.055, 0.41, 1.3, s * 0.18, 1, 1, 1, 6), 0xffffff],
    [rol(0.028, 0.42, 0, 1.72, s * 0.2, s * 0.3), k2], [bol(0.085, 0, 1.92, s * 0.27, 1, 1, 1, 7), 0xffd23a], [zwaai ? rol(0.065, 0.6, 0, 0.92, s * 0.44, s * 0.62) : rol(0.065, 0.5, 0.1, 0.5, s * 0.38, -s * 0.5), k], [bol(0.1, zwaai ? 0 : 0.12, zwaai ? 1.18 : 0.28, s * (zwaai ? 0.62 : 0.52), 1, 1, 1, 7), k], [rol(0.09, 0.3, 0, 0.12, s * 0.14), k2]]), [bol(0.09, 0.4, 1.02, 0, 0.5, 0.5, 1.7, 7), 0x2a5a1c]]);
  const zweefschijf = (k = 0x5af0ff) => lijm([[rol(0.62, 0.12, 0, 0, 0, 0, 0, 0, 0.7, 16), 0x6f6aa8], [rol(0.72, 0.05, 0, 0.05, 0, 0, 0, 0, 0.72, 16), 0xe8e6ff], [rol(0.5, 0.05, 0, -0.09, 0, 0, 0, 0, 0.5, 16), k]]);
  // een brok van straal 1: hoekig, met kl(noordkant 0..1, toeval 0..1) per vlakje
  const brok = (zaad, kl, { deuk = 0.34, plat = 0.82, fijn = 1 } = {}) => {
    const g = new THREE.IcosahedronGeometry(1, fijn), p = g.attributes.position, r = toeval(zaad * 97 + 13), a = r() * 9, b = r() * 9, c = r() * 9, kleuren = [], q = toeval(zaad * 31 + 7);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 - deuk * (0.5 + 0.5 * Math.sin(x * 3.1 + a) * Math.cos(y * 2.7 + b) + 0.35 * Math.sin(z * 4.3 + c)); p.setXYZ(i, x * k * 1.12, y * k * plat, z * k); }
    g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < p.count; i += 3) { const [R, G, B] = V3(kl(n.getY(i) * 0.5 + 0.5, q())); for (let j = 0; j < 3; j++) kleuren.push(R, G, B); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(kleuren, 3)); g.computeBoundingSphere(); return g;
  };
  // een bos kristallen, h meter hoog: zeskantige staven met een punt, donker onderaan en licht bovenaan
  const kristal = (zaad, h, [donker, midden, licht], n = 5) => {
    const r = toeval(zaad * 53 + 5), l = [], K = (y, H, x, z) => { const u = Math.max(0, Math.min(1, y / H)), a = u < 0.55 ? donker : midden, b = u < 0.55 ? midden : licht, k = u < 0.55 ? u / 0.55 : (u - 0.55) / 0.45, s = 0.82 + 0.3 * Math.abs(Math.sin(Math.atan2(z, x) * 1.5 + 1)); return [16, 8, 0].reduce((v, o) => v | (Math.min(255, Math.round((((a >> o) & 255) * (1 - k) + ((b >> o) & 255) * k) * s)) << o), 0); };
    for (let i = 0; i < n; i++) { const H = i ? h * (0.35 + r() * 0.4) : h, R = i ? h * (0.045 + r() * 0.035) : h * 0.1, a = i * 2.4 + r(), d = i ? h * (0.08 + r() * 0.08) : 0, s = i ? 0.18 + r() * 0.34 : 0.05, bx = Math.cos(a) * d, bz = Math.sin(a) * d;
      const g = new THREE.CylinderGeometry(R, R * 0.8, H * 0.78, 6, 3), t = new THREE.ConeGeometry(R, H * 0.22, 6); g.translate(0, H * 0.39, 0); t.translate(0, H * 0.89, 0); for (const q of [g, t]) { q.rotateY(r() * 2); q.rotateZ(-s); q.rotateY(-a); q.translate(bx, -0.4, bz); l.push([q, (x, y, z) => K(y + 0.4, H, x - bx, z - bz)]); } }
    return lijm(l);
  };
  // een bouwstuk van het ruimtestation, 26 m breed: een witte ton met ringen, ramen, twee vleugels van zonnepanelen en een schotel
  const module = () => {
    const l = [[rol(3.1, 12, 0, 0, 0, 0, 0, PI / 2, 3.1, 18), 0xe9edf6], [rol(2.2, 1.6, 6.8, 0, 0, 0, 0, PI / 2, 2.9, 18), 0x9aa6bd], [rol(2.9, 1.6, -6.8, 0, 0, 0, 0, PI / 2, 2.2, 18), 0x9aa6bd], [rol(1.3, 1.4, 8.1, 0, 0, 0, 0, PI / 2, 1.3, 12), 0xff8a2a]];
    for (const x of [-4.4, -1.5, 1.5, 4.4]) l.push([rol(3.22, 0.35, x, 0, 0, 0, 0, PI / 2, 3.22, 18), 0x7f8ca8]); for (const x of [-3, 0, 3]) for (const a of [0.5, 1.2, -0.5, 3.7, 4.4]) l.push([bol(0.42, x, Math.sin(a) * 3.0, Math.cos(a) * 3.0, 1, 1, 0.5, 7), 0xffe08a]);
    l.push([rol(0.28, 30, 0, 0, 0, PI / 2), 0xaab4c8]); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) for (const y of [-1, 1]) l.push([doos(3.6, 0.12, 2.5, y * 2.0, 0.2, s * (5.4 + i * 2.7)), (i + (y > 0 ? 1 : 0)) % 2 ? 0x2a6ae0 : 0x3f8aff]);
    l.push([rol(0.16, 3, -2.8, 4.2, 0), 0xaab4c8], [new THREE.SphereGeometry(1.6, 14, 6, 0, 2 * PI, 0, 1.1).rotateX(PI - 0.5).translate(-2.8, 6.8, 0), 0xffffff]); return lijm(l);
  };
  return { ...M, schotel, bundel, alien, zweefschijf, brok, kristal, module, V3 };
}
