// Wie er achter je aan zit in ronde 4, tweede helft (24 dec): de truck zonder remmen, de popcornkar op hol, de twee stenen leeuwen, de reuzenspin op sokken, en de zonnevlam.
// Zelfde afspraken als jagers12.js: `stand` zegt hoe ver hij in beeld is (0 = niet, 1 = naast en voor je), `naast` geeft de plek naast de piste, H.val telt op als je gepakt bent.
import { vormhulp } from './vormhulp.js';

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), frac = (x) => x - Math.floor(x), gok = (i, k = 0) => frac(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453), rnd = (a) => (Math.random() - 0.5) * 2 * a;
export const JAGER13 = ['remtruck', 'popkar', 'steenleeuw', 'sokkenspin', 'zonnevlam'];
const wit = 0xffffff, zwart = 0x15161a, rood = 0xe5352b, goud = 0xffb81a;

// ---------- de modellen staan los, zo kan stickers.mjs ze ook tekenen ----------
// de chauffeur van de truck: hij staat op de lading te zwaaien. Kijkt naar -x (naar jou)
export function chauffeur(THREE, M) {
  const V = vormhulp(THREE, M); return [...V.mens({ jas: 0xff7a1a, broek: 0x2f4a7a, haar: 0x3a2618, stap: 0.2, armen: [[[0, 1.26, -0.28, 0.11], [0.02, 1.66, -0.5, 0.1], [0, 2.12, -0.42, 0.085]], [[0, 1.26, 0.28, 0.11], [0.02, 1.66, 0.5, 0.1], [0, 2.12, 0.42, 0.085]]] }), ...M.helm(0.02, 1.64, 0, 0.25), [V.ei(0.24, 1.4, 0, 0.05, 0.075, 0.06, 9), 0x7a1a1a], ...[0.86, 1.08].map((y) => [V.ring(0.27, 0.035, 0, y, 0, PI / 2, 0, 0, 16), 0xf4ffb0])].map(([g, k]) => [g.rotateY(PI), k]);
}
// een popcornkar van vier meter hoog. De wielen draaien los (deel 'wiel', de as langs z op (0, 0, 0))
export function popkar(THREE, M, deel) {
  const V = vormhulp(THREE, M), { zet, bol, doos, rol } = M, { twee, ring, ei } = V;
  if (deel === 'wiel') { const l = [[ring(1.12, 0.1, 0, 0, 0, 0, 0, 0, 30), goud], [ring(0.96, 0.035, 0, 0, 0, 0, 0, 0, 26), rood], [rol(0.2, 0.34, 0, 0, 0, PI / 2, 0, 0, 0.2, 14), rood]]; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; l.push([rol(0.035, 1.0, Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0, 0, 0, a - PI / 2, 0.035, 5), goud]); } return l; }
  const l = [[doos(3.0, 0.9, 1.9, 0, 1.35, 0), rood], [doos(3.16, 0.14, 2.04, 0, 1.84, 0), goud], [doos(3.16, 0.14, 2.04, 0, 0.9, 0), goud], [doos(2.5, 0.12, 1.6, 0, 3.7, 0), rood]];
  for (const x of [-1.3, 1.3]) for (const z of [-0.82, 0.82]) l.push([rol(0.06, 1.9, x, 2.78, z), goud]);
  for (let i = 0; i < 16; i++) { const g = zet(new THREE.CylinderGeometry(1, 1, 3.5 / 16, 14, 1, true, PI / 2, PI), -1.64 + i * 3.5 / 16, 3.72, 0, 0, 0, PI / 2, 1, 1, 1); g.translate(0, 0, 0); l.push([zet(new THREE.BoxGeometry(3.5 / 16, 0.1, 1.16), -1.64 + i * 3.5 / 16, 4.02, 0.56, 0.5), i % 2 ? wit : rood], [zet(new THREE.BoxGeometry(3.5 / 16, 0.1, 1.16), -1.64 + i * 3.5 / 16, 4.02, -0.56, -0.5), i % 2 ? wit : rood], ...[-1.08, 1.08].map((z) => [zet(new THREE.CylinderGeometry(3.5 / 32, 3.5 / 32, 0.05, 10, 1, false, 0, 2 * PI), -1.64 + i * 3.5 / 16, 3.7, z, PI / 2), i % 2 ? wit : rood])); }
  for (let i = 0; i < 26; i++) l.push(...M.pof(0.27, -1.05 + gok(i) * 2.1, 2.02 + gok(i, 1) * 0.62 * (1 - Math.abs(gok(i) - 0.5)), -0.62 + gok(i, 2) * 1.24, i, 3));
  l.push([zet(new THREE.SphereGeometry(0.42, 16, 9, 0, 2 * PI, PI * 0.4, PI * 0.6), 0.5, 3.5, 0), 0xb8c2d2], [rol(0.46, 0.07, 0.5, 3.6, 0, 0, 0, 0, 0.46, 18), 0xdfe6f0], ...twee((s) => [[bol(0.3, 1.62, 1.55, s * 0.42, 0.5, 1, 1, 14), wit], [bol(0.15, 1.76, 1.52, s * 0.36, 0.5, 1, 1, 10), zwart], [ei(0, 1.36, s * 0.97, 0.62, 0.3, 0.04, 16), 0xfff2d8], ...[-0.3, 0, 0.3].map((x) => [bol(0.15, x, 1.4 + (x ? -0.03 : 0.08), s * 1.0, 1, 1, 0.5, 8), 0xffe08a])]), [ei(1.58, 1.12, 0, 0.1, 0.14, 0.3, 12), 0x5a1010], ...twee((s) => [[rol(0.05, 1.7, -2.2, 1.6, s * 0.7, 0, 0, PI / 2 - 0.12), goud]]), [rol(0.06, 1.5, -3.0, 1.72, 0, PI / 2), goud]);
  return l;
}
// een stenen leeuw. deel: 'lijf' (met kop) of 'poot' (hangt aan de schouder)
export function steenleeuw(THREE, M, deel) {
  const V = vormhulp(THREE, M), { bol, doos, zet } = M, { twee, ei, slurf, ring } = V, a = 0xb4bcb8, b = 0x8e9894, c = 0xd2d8d2;
  if (deel === 'poot') return [...slurf([[0, 0.1, 0, 0.42], [0.06, -0.6, 0, 0.32], [0, -1.08, 0, 0.3]], a), [ei(0.14, -1.3, 0, 0.46, 0.2, 0.36, 14), c], ...[-0.2, 0, 0.2].map((z) => [bol(0.13, 0.5, -1.32, z, 1, 0.9, 0.9, 8), c]), [bol(0.2, -0.16, -0.66, 0, 0.7, 1, 1.1, 9), b]];
  const l = [[ei(0, 1.95, 0, 1.5, 0.82, 0.86, 22), a], [ei(0.85, 2.2, 0, 0.86, 0.98, 0.95, 20), a], [bol(0.86, 1.5, 3.12, 0, 1, 0.96, 1.04, 20), a], [ei(2.16, 2.98, 0, 0.42, 0.26, 0.58, 16), c], [ei(2.0, 2.56, 0, 0.44, 0.16, 0.46, 14, -0.24), c], [ei(1.98, 2.74, 0, 0.42, 0.14, 0.42, 12), 0x8a3a30], [ei(2.5, 3.14, 0, 0.17, 0.15, 0.26, 12), b], ...slurf([[-1.4, 2.2, 0, 0.26], [-1.86, 2.7, 0, 0.3], [-1.9, 3.3, 0, 0.42], [-1.62, 3.76, 0, 0.12]], [a, c])];
  // de krullen van zijn manen: rijen ronde stenen
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9 + r; i++) { const h = -0.5 + i / (8 + r) * (PI + 1), R = 0.98 - r * 0.07; l.push([bol(0.25 - r * 0.02, 1.34 - r * 0.42, 3.06 + Math.sin(h) * R, Math.cos(h) * R * 1.04, 0.7, 1, 1, 8), r % 2 ? b : c]); }
  l.push([ring(0.86, 0.11, 0.98, 2.44, 0, 0, PI / 2 - 0.35, 0, 24), rood], [bol(0.24, 1.84, 2.24, 0, 1, 1, 1, 12), goud], ...twee((s) => [[bol(0.21, 2.08, 3.44, s * 0.36, 0.8, 1, 1, 13), 0xfff4c0], [bol(0.11, 2.24, 3.44, s * 0.38, 0.6, 1, 1, 9), 0x4a1a08], [zet(new THREE.CapsuleGeometry(0.09, 0.34, 4, 8), 2.04, 3.74, s * 0.38, PI / 2 - s * 0.44), c], [bol(0.18, 1.2, 3.86, s * 0.74, 0.6, 1, 1, 9), b], ...[2.3, 2.06].map((x, i) => [M.kegel(0.07, 0.24, x, 2.74, s * (0.3 + i * 0.1), PI, 0, 0, 6), 0xfffbea])])); void doos; return l;
}
// de reuzenspin: pluizig, paars, met ogen die glimmen. deel: 'lijf' of 'poot' (hangt aan de heup en wijst naar +z). v = de kleur van de sok
export function sokkenspin(THREE, M, deel, v = 0) {
  const V = vormhulp(THREE, M), { bol, zet } = M, { twee, ei, slurf, lach } = V, a = 0x7a3ac8, b = 0x9a5ae8, c = 0x4a1e8a;
  if (deel === 'poot') { const k = [0xff5a7a, 0xffd23a, 0x3ad0a0, 0x3a9af0][v % 4], l = [...slurf([[0, 0, 0, 0.26], [0, 0.72, 0.86, 0.22], [0.06, 1.0, 1.62, 0.2]], a), ...slurf([[0.06, 1.0, 1.62, 0.2], [0.1, 0.24, 2.12, 0.17], [0.12, -0.42, 2.42, 0.17]], a)]; for (let i = 0; i < 5; i++) { const u = i / 4; l.push([V.ring(0.19, 0.075, 0.12 + u * 0.03, -0.42 - u * 0.95, 2.42 + u * 0.4, PI / 2 - 0.4, 0, 0, 14, 2 * PI, 6), i % 2 ? wit : k]); } l.push(...slurf([[0.12, -0.42, 2.42, 0.17], [0.16, -1.46, 2.86, 0.18]], k), ...M.gymp(0.24, -1.84, 2.9, wit, 2.1), [bol(0.24, 0.06, 1.02, 1.62, 1, 1, 1, 9), b]); return l; }
  const l = [[bol(1.5, -1.55, 0.72, 0, 1.12, 1, 1.02, 26), a], [bol(1.02, 0.55, 0.3, 0, 1.05, 0.95, 1.06, 22), a], [ei(1.3, 0.06, 0, 0.4, 0.42, 0.7, 16), b]];
  // ronde vlekken op haar rug
  for (const [h, u, r] of [[1.57, 1.1, 0.52], [0.5, 0.75, 0.4], [2.64, 0.75, 0.4], [1.0, 0.25, 0.34], [2.14, 0.25, 0.34], [1.57, -0.2, 0.42], [0.1, 1.5, 0.3], [3.04, 1.5, 0.3]]) { const n = new THREE.Vector3(-Math.sin(u) * 0.9, Math.sin(h) * Math.cos(u), Math.cos(h)).normalize(), g = new THREE.SphereGeometry(r, 16, 8); g.scale(1, 0.16, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n)); l.push([g.translate(-1.55 + n.x * 1.66, 0.72 + n.y * 1.48, n.z * 1.51), 0xb88af4]); }
  for (let i = 0; i < 64; i++) { const u = i < 40, h = i * 2.4, w = 1 - 2 * ((u ? i : i - 40) + 0.5) / (u ? 40 : 24), q = Math.sqrt(1 - w * w), R = u ? 1.5 : 1.0, n = new THREE.Vector3(Math.cos(h) * q, w, Math.sin(h) * q); if (!u && n.x > 0.35) continue; const g = new THREE.ConeGeometry(0.13, 0.5, 4); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n)); l.push([g.translate((u ? -1.55 : 0.55) + n.x * R * 1.08, (u ? 0.72 : 0.3) + n.y * R, n.z * R * 1.02), i % 3 ? b : c]); }
  l.push(...twee((s) => [[bol(0.36, 1.32, 0.72, s * 0.4, 0.8, 1.08, 1, 18), wit], [bol(0.22, 1.54, 0.74, s * 0.38, 0.7, 1.08, 1, 14), 0x2a1050], [bol(0.085, 1.68, 0.86, s * 0.34, 1, 1, 1, 9), wit], [bol(0.045, 1.7, 0.64, s * 0.45, 1, 1, 1, 7), wit], [bol(0.17, 0.98, 1.12, s * 0.62, 0.8, 1, 1, 11), wit], [bol(0.095, 1.09, 1.14, s * 0.66, 0.8, 1, 1, 9), 0x2a1050], [bol(0.13, 0.62, 1.3, s * 0.4, 1, 0.8, 1, 9), wit], [bol(0.075, 0.7, 1.36, s * 0.42, 1, 0.8, 1, 8), 0x2a1050], [bol(0.13, 1.62, 0.1, s * 0.52, 0.4, 1, 1, 9), 0xff8ac0], [M.kegel(0.075, 0.24, 1.72, -0.2, s * 0.16, PI, 0, 0, 6), wit]]), lach(1.7, 0.02, 0.32, 0x2a1050, 0.045), ...twee((s) => [[zet(new THREE.SphereGeometry(0.3, 10, 7), 0.35, 1.5, s * 0.3, 0, 0, 0, 0.5, 0.75, 1), 0xff4a8a]]), [bol(0.14, 0.38, 1.5, 0, 0.9, 1, 1, 9), 0xffd23a]);
  return l;
}
// het gezicht van de zonnevlam: ze steekt haar tong uit. deel: 'kop' of 'haar' (een krans van vlammen in het vlak loodrecht op x)
export function zonnevlam(THREE, M, deel) {
  const V = vormhulp(THREE, M), { bol, zet } = M, { twee, ei } = V, l = [];
  if (deel === 'haar') { for (let r = 0; r < 2; r++) for (let i = 0; i < 16; i++) { const h = (i + r * 0.5) / 16 * 2 * PI, L = 1.5 + (i % 3) * 0.45 - r * 0.3; l.push([zet(new THREE.ConeGeometry(0.52, L, 7), -0.3 - r * 0.45, Math.cos(h) * (2.1 + L * 0.42), Math.sin(h) * (2.1 + L * 0.42), h, 0, 0), r ? 0xff5a1a : i % 2 ? 0xffa82a : 0xff7a1a]); } return l; }
  l.push([bol(2.3, 0, 0, 0, 0.9, 1, 1, 30), (x, y) => (y > 1.3 ? 0xffe05a : 0xffc42a)], ...twee((s) => [[bol(0.5, 1.72, 0.56, s * 0.78, 0.55, 1.15, 1, 16), wit], [bol(0.27, 1.98, 0.5, s * 0.7, 0.5, 1.1, 1, 12), 0x4a1408], [bol(0.09, 2.1, 0.66, s * 0.64, 1, 1, 1, 8), wit], [zet(new THREE.CapsuleGeometry(0.13, 0.7, 4, 9), 1.62, 1.36, s * 0.86, PI / 2 - s * 0.46), 0xd8480a], [bol(0.34, 1.78, -0.28, s * 1.24, 0.4, 0.8, 1, 12), 0xff8a4a]]), [ei(1.94, -0.72, 0, 0.26, 0.5, 0.92, 18), 0x7a1808], [ei(2.16, -1.12, 0.1, 0.3, 0.62, 0.42, 16, 0.12), 0xff5a7a], [ei(2.32, -1.1, 0.1, 0.16, 0.46, 0.05, 10, 0.12), 0xd83a5a]);
  return l;
}

export function jager13({ THREE, W, M, F, mat, inst, naast, stand, glow, scene, H }) {
  if (!JAGER13.includes(W.jager)) return null;
  const { lijm } = M, V3 = (v) => [v.x, v.y, v.z], fx = () => Math.sin(F.th), fz = () => -Math.cos(F.th), ruim = (voor, m = 2.8) => m * Math.max(0, 1 - Math.abs(voor - 1.5) / 9);   // vlak naast je houdt hij afstand: anders hangt hij voor de camera
  const licht = (e, o = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, emissive: e, ...o });
  const mesh = (g, m, ouder, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(Array.isArray(g) ? lijm(g) : g, m); q.castShadow = true; q.frustumCulled = false; q.rotation.order = 'YXZ'; q.position.set(x, y, z); ouder.add(q); return q; };
  const groep = (sc = 1) => { const g = new THREE.Group(); g.visible = false; g.scale.setScalar(sc); g.rotation.order = 'YXZ'; scene.add(g); return g; };

  // ---------- de truck zonder remmen: hij dendert over het zand naast je, en op de lading staat de chauffeur te zwaaien ----------
  if (W.jager === 'remtruck') {
    const g = groep(0.72); mesh(M.mijntruck(), licht(0x2a1c08), g); const man = mesh(chauffeur(THREE, M), licht(0x201008), g, -4.6, 8.0, 0); man.scale.setScalar(1.9); const wg = M.truckwiel(); wg.translate(0, -2.3, 0); const wm = licht(0x0c0c10), wiel = [[-4.6, -3.75], [-4.6, 3.75], [3.9, -3.75], [3.9, 3.75]].map(([x, z]) => mesh(wg, wm, g, x, 2.3, z)); let hoek = 0, st = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), aan = n > 0.02; g.visible = aan; if (!aan) return; const P = W.paths[pl.path], k = H.kant, voor = -26 + 50 * n + H.val * 6, uit = 5.0 - 1.7 * Math.min(1, n) - H.val * 7 + ruim(voor, 3.4), x = V3(naast(P, pl.s + voor, k, uit, 1.6, 0.8)), wip = Math.abs(Math.sin(t * 7.1)) * 0.22; hoek += pl.v * dt / (2.3 * 0.72);
      g.position.set(x[0], x[1] + wip, x[2]); g.rotation.set(Math.sin(t * 5.3) * 0.035, -F.th + PI / 2 + k * (0.05 + 0.05 * Math.sin(t * 1.7)), -Math.atan(F.sl) + Math.sin(t * 7.1) * 0.02); for (const w of wiel) w.rotation.z = -hoek; man.rotation.set(0, Math.sin(t * 2) * 0.3, Math.sin(t * 9) * 0.14); man.position.y = 8.0 + Math.abs(Math.sin(t * 9)) * 0.3;
      // rook en vonken van remmen die niets meer doen
      if ((st += dt) > 0.035) { st = 0; const c = Math.cos(F.th), s = Math.sin(F.th); for (const a of [-1, 1]) { const px = x[0] - fx() * 3.3 + c * a * 2.7, pz = x[2] - fz() * 3.3 + s * a * 2.7; glow(px, x[1] + 0.5, pz, fx() * pl.v * 0.7 + rnd(2), 1.5 + Math.random() * 2, fz() * pl.v * 0.7 + rnd(2), 0.6, 0.7, 2.4, 0xe8d0b0, 0.55, 4, -1); glow(px, x[1] + 0.3, pz, fx() * pl.v * 0.55 + rnd(5), 2 + Math.random() * 5, fz() * pl.v * 0.55 + rnd(5), 0.4, 0.12, 0.05, 0xffb03a, 1, 1, 16, 0.06); } }
    };
  }

  // ---------- de popcornkar op hol: hij stuitert naast je en spuwt popcorn in het rond ----------
  if (W.jager === 'popkar') {
    const g = groep(1.18), pm = licht(0x241410); mesh(popkar(THREE, M, 'kar'), pm, g); const wg = lijm(popkar(THREE, M, 'wiel')), wiel = [-1, 1].map((s) => mesh(wg, pm, g, 0.1, 1.2, s * 1.18)); const N = 34, los = inst(lijm(M.pof(0.5, 0, 0, 0, 2, 5)), licht(0x2c2418), N, true), l = Array.from({ length: N }, () => ({ t: 9, p: new THREE.Vector3(), v: new THREE.Vector3(), d: 1 })), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S3 = new THREE.Vector3(), NUL = new THREE.Matrix4().makeScale(0, 0, 0); los.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < N; i++) los.setMatrixAt(i, NUL); let nr = 0, hoek = 0, st = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), aan = n > 0.02; g.visible = aan; los.visible = aan || l.some((q) => q.t < q.d); if (aan) {
        const P = W.paths[pl.path], k = H.kant, voor = -20 + 42 * n + H.val * 5, uit = 2.7 - 2.6 * Math.min(1, n) - H.val * 5 + ruim(voor), x = V3(naast(P, pl.s + voor, k, uit, 1.5, 0.9)), f = t * 8.4, wip = Math.abs(Math.sin(f)) * 0.55; hoek += pl.v * dt / 1.32;
        g.position.set(x[0], x[1] + wip, x[2]); g.rotation.set(Math.sin(f * 0.5) * 0.11, -F.th + PI / 2 + k * 0.12, -Math.atan(F.sl) + Math.cos(f) * 0.07); for (const w of wiel) w.rotation.z = -hoek;
        if ((st += dt) > (H.val > 0 ? 0.02 : 0.05)) { st = 0; const q = l[nr++ % N], c = Math.cos(F.th), s = Math.sin(F.th), naar = H.val > 0 ? -k * 5 : rnd(4); q.t = 0; q.d = 0.95 + Math.random() * 0.3; q.p.set(x[0] + fx() * 0.6, x[1] + 4.7 + wip, x[2] + fz() * 0.6); q.v.set(fx() * pl.v * 0.86 + c * naar, 6 + Math.random() * 6, fz() * pl.v * 0.86 + s * naar); q.g = 15; q.y0 = x[1]; q.sc = 0.7 + Math.random() * 0.7; }
      }
      if (!los.visible) return; l.forEach((q, i) => { q.t += dt; if (q.t >= q.d) { los.setMatrixAt(i, NUL); return; } q.v.y -= q.g * dt; q.p.addScaledVector(q.v, dt); E.set(q.t * 7 + i, q.t * 5, i); Q.setFromEuler(E); los.setMatrixAt(i, M4.compose(q.p, Q, S3.setScalar(q.sc * Math.min(1, q.t * 14, (q.d - q.t) * 6) + 0.001))); }); los.instanceMatrix.needsUpdate = true;
    };
  }

  // ---------- twee stenen leeuwen, aan elke kant een: ze springen om en om ----------
  if (W.jager === 'steenleeuw') {
    const sm = licht(0x24281f), lg = lijm(steenleeuw(THREE, M, 'lijf')), pg = lijm(steenleeuw(THREE, M, 'poot')), paar = [1, -1].map((kk) => { const g = groep(1.02); mesh(lg, sm, g); const poot = [[1.05, 0.52], [1.05, -0.52], [-1.0, 0.5], [-1.0, -0.5]].map(([x, z], i) => ({ m: mesh(pg, sm, g, x, 1.5, z), f: i < 2 ? i * 0.5 : PI + (i - 2) * 0.5 })); return { g, poot, kk, was: 0 }; }); let st = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), aan = n > 0.02; st += dt; const stof = st > 0.06; if (stof) st = 0;
      paar.forEach(({ g, poot, kk }, i) => {
        g.visible = aan && (i === 0 || n > 0.3); if (!g.visible) return; const k = H.kant * kk, P = W.paths[pl.path], voor = -20 + (i ? 34 : 42) * n + H.val * 3.6, uit = 1.7 - 2.3 * Math.min(1, n) - H.val * 5 + ruim(voor), x = V3(naast(P, pl.s + voor, k, uit, 1.5, 0.9)), f = t * 8.2 + i * PI, wip = Math.max(0, Math.sin(f)) * 1.5;
        g.position.set(x[0], x[1] + wip, x[2]); g.rotation.set(0, -F.th + PI / 2 + k * 0.16, -Math.atan(F.sl) * 0.85 + Math.cos(f) * 0.24); for (const { m, f: a } of poot) m.rotation.z = Math.sin(f + a) * 0.9;
        const q = paar[i], neer = Math.sin(f) < 0 ? 1 : 0; if (neer && !q.was) for (let j = 0; j < 9; j++) glow(x[0] + rnd(1.6), x[1] + 0.3, x[2] + rnd(1.6), fx() * pl.v * 0.74 + rnd(6), 2 + Math.random() * 4, fz() * pl.v * 0.74 + rnd(6), 0.55, 0.6, 2.0, j % 3 ? 0xd8d0c0 : 0xffb040, 0.7, 4, 7); q.was = neer;
        if (stof && Math.random() < 0.5) glow(x[0] + rnd(1), x[1] + 0.3, x[2] + rnd(1), fx() * pl.v * 0.7, 1.6, fz() * pl.v * 0.7, 0.4, 0.14, 0.05, 0xffc04a, 1, 1, 14, 0.05);
      });
    };
  }

  // ---------- de reuzenspin: acht poten, acht sokken, en ze wil alleen maar spelen ----------
  if (W.jager === 'sokkenspin') {
    const g = groep(1.12), hm = licht(0x2a1450), lijf = new THREE.Group(); g.add(lijf); mesh(sokkenspin(THREE, M, 'lijf'), hm, lijf); lijf.position.y = 2.25; const pg = [0, 1, 2, 3].map((v) => lijm(sokkenspin(THREE, M, 'poot', v))), poot = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const q = new THREE.Group(); q.position.set(0.95 - i * 0.42, 2.1, s * 0.72); q.scale.z = s; const m = mesh(pg[(i + (s > 0 ? 2 : 0)) % 4], new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x241248, side: THREE.DoubleSide }), q); m.rotation.order = 'YXZ'; g.add(q); poot.push({ m, s, i, f: (i % 2 ? PI : 0) + (s > 0 ? PI : 0) }); }
    let st = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), aan = n > 0.02; g.visible = aan; if (!aan) return; const P = W.paths[pl.path], k = H.kant, voor = -20 + 43 * n + H.val * 3.2, uit = 3.0 - 2.6 * Math.min(1, n) - H.val * 5.5 + ruim(voor, 3.4), x = V3(naast(P, pl.s + voor, k, uit, 1.5, 0.9)), f = t * 15;
      g.position.set(x[0], x[1], x[2]); g.rotation.set(0, -F.th + PI / 2 + k * (0.2 + 0.3 * Math.max(0, Math.sin(t * 1.3))), -Math.atan(F.sl) * 0.9); lijf.position.y = 2.25 + Math.abs(Math.sin(f * 0.5)) * 0.32; lijf.rotation.set(Math.sin(t * 3.4) * 0.06, 0, 0.06 * Math.sin(f * 0.5));
      for (const { m, i, f: a } of poot) { const z = Math.sin(f + a); m.rotation.set(-0.32 * Math.max(0, Math.cos(f + a)), 0.62 - i * 0.42 + z * 0.3, 0); }   // elke stap: poot op, naar voren, neer
      if ((st += dt) > 0.07) { st = 0; glow(x[0] + rnd(3), x[1] + 0.2, x[2] + rnd(3), fx() * pl.v * 0.75 + rnd(2), 1 + Math.random() * 2, fz() * pl.v * 0.75 + rnd(2), 0.7, 0.3, 0.9, 0x8ad8c0, 0.5, 4, 3); if (Math.random() < 0.5) glow(x[0] + rnd(2), x[1] + 3 + Math.random() * 2, x[2] + rnd(2), fx() * pl.v * 0.85, 1.5, fz() * pl.v * 0.85, 0.8, 0.22, 0.05, 0xffb0e8, 1, 0, 0); }
    };
  }

  // ---------- de zonnevlam: haar gezicht zweeft naast de baan, en langs de randen likken tongen van vuur ----------
  if (W.jager === 'zonnevlam') {
    const g = groep(1.15), zm = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), haar = mesh(zonnevlam(THREE, M, 'haar'), zm, g), kop = mesh(zonnevlam(THREE, M, 'kop'), licht(0x9a5a10, { fog: false }), g); haar.castShadow = kop.castShadow = false;
    const NV = 26, vg = new THREE.ConeGeometry(0.9, 1, 7, 1, true); vg.translate(0, 0.5, 0); const buiten = inst(vg, new THREE.MeshBasicMaterial({ color: 0xff6a14, transparent: true, opacity: 0.62, depthWrite: false, fog: false, side: THREE.DoubleSide }), NV * 2, false), binnen = inst(vg, new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: 0.8, depthWrite: false, fog: false, side: THREE.DoubleSide }), NV * 2, false), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), NUL = new THREE.Matrix4().makeScale(0, 0, 0); for (const m of [buiten, binnen]) m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); let st = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), aan = n > 0.02; g.visible = buiten.visible = binnen.visible = aan; if (!aan) return; const P = W.paths[pl.path], k = H.kant, voor = -22 + 44 * n + H.val * 4, uit = 3.8 - 3.2 * Math.min(1, n) - H.val * 5 + ruim(voor, 3.2), x = V3(naast(P, pl.s + voor, k, uit, 0.2, 0.2));
      g.position.set(x[0], x[1] + 3.3 + Math.sin(t * 2.6) * 0.5 - Math.min(1, H.val) * 1.2, x[2]); g.rotation.set(Math.sin(t * 3.1) * 0.12, -F.th - PI / 2 + k * (voor > 6 ? 0.75 : 2.4), 0); haar.rotation.x = t * 0.5; const p = 1 + 0.05 * Math.sin(t * 9); haar.scale.set(1, p, p);   // ze kijkt naar jou
      for (const s of [-1, 1]) for (let i = 0; i < NV; i++) {
        const j = (s > 0 ? NV : 0) + i, sp = Math.floor(pl.s / 4) * 4 + (i - 7) * 4, weg = sp - pl.s, front = -14 + 62 * n; if (weg > front || sp < 2 || sp > P.len - 3 || (weg > -6 && weg < 5)) { buiten.setMatrixAt(j, NUL); binnen.setMatrixAt(j, NUL); continue; }
        P.at(sp, F); const kop1 = Math.min(1, (front - weg) / 9), d = (s < 0 ? F.wl : F.wr) + s * (1.1 + gok(sp, s) * 1.2), h = (2.4 + 2.2 * gok(sp, s + 3)) * (0.7 + 0.5 * Math.abs(Math.sin(t * 6 + sp * 0.7 + s))) * kop1; P3.set(F.x + Math.cos(F.th) * d, F.y - 0.5, F.z + Math.sin(F.th) * d); E.set(0, -F.th, -s * 0.24 + Math.sin(t * 7 + sp) * 0.16); Q.setFromEuler(E); buiten.setMatrixAt(j, M4.compose(P3, Q, S3.set(1.3, h, 1.3))); binnen.setMatrixAt(j, M4.compose(P3, Q, S3.set(0.7, h * 0.62, 0.7)));
      }
      buiten.instanceMatrix.needsUpdate = binnen.instanceMatrix.needsUpdate = true; P.at(clamp(pl.s, 1, P.len - 2), F);
      if ((st += dt) > 0.05) { st = 0; for (let i = 0; i < 2; i++) glow(x[0] + rnd(2.6), g.position.y + rnd(2.6), x[2] + rnd(2.6), fx() * pl.v * 0.8 + rnd(3), 2 + Math.random() * 3, fz() * pl.v * 0.8 + rnd(3), 0.5, 0.5, 1.9, i ? 0xffc23a : 0xff6a1a, 0.7, 3, -2); }
    };
  }
  return null;
}
