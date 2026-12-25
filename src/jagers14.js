// Wie er achter je aan zit in expeditie 5 en 6 (25 dec): het spookschip van Kapitein IJsbaard, dat gewoon over de sneeuw vaart, en de spookkar die van de achtbaan losraakte.
// Zelfde afspraken als jagers13.js: `stand` zegt hoe ver hij in beeld is (0 = niet, 1 = naast en voor je), `naast` geeft de plek naast de piste, H.val telt op als je gepakt bent.
import { vormhulp } from './vormhulp.js';

const PI = Math.PI, rnd = (a) => (Math.random() - 0.5) * 2 * a, frac = (x) => x - Math.floor(x), gok = (i, k = 0) => frac(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453);
export const JAGER14 = ['spookschip', 'spookkar'];
const wit = 0xffffff, zwart = 0x15161a, goud = 0xffc02a, spookig = 0x8affd8;

// ---------- de modellen staan los, zo kunnen de beeldmakers ze ook tekenen. Alles kijkt naar +x ----------
// het schip: ± 10 m lang. deel: 'romp' (met masten en zeilen), 'wolk' (de mist waar het op vaart) of 'kapitein'
export function spookschip(THREE, M, deel) {
  const V = vormhulp(THREE, M), { bol, doos, rol, zet, kegel } = M, { twee, slurf, ei, plaat, ring } = V;
  if (deel === 'wolk') return Array.from({ length: 22 }, (_, i) => { const u = -1 + 2 * (Math.floor(i / 2) + 0.5) / 11, s = i % 2 ? 1 : -1; return [bol(0.85 + gok(i) * 0.55, u * 5.0, 0.1 + gok(i, 1) * 0.35, s * (1.35 - u * u * 0.9 + gok(i, 2) * 0.4), 1.25, 0.72, 1, 11), i % 3 ? 0xd8fff4 : 0xb8f4e6]; });
  if (deel === 'kapitein') {   // hij hangt aan de boeg: een steek, een ooglapje, een haak in de lucht en een baard van ijspegels
    const h = 0x9adcf0, jas = 0x2a3f8a, l = [[ei(0, 1.0, 0, 0.36, 0.52, 0.42, 18), jas], [ei(0.2, 1.02, 0, 0.2, 0.44, 0.24, 14), 0xeaf6ff], [V.ring(0.38, 0.06, 0, 0.72, 0, PI / 2, 0, 0, 20), 0x4a2a14], [doos(0.07, 0.16, 0.2, 0.38, 0.72, 0), goud], ...twee((s) => [[rol(0.13, 0.62, 0, 0.3, s * 0.2), 0x24304a], [ei(0.08, 0.06, s * 0.2, 0.24, 0.1, 0.14, 11), zwart], ...[0.95, 1.15].map((y) => [bol(0.04, 0.37, y, s * 0.12, 1, 1, 1, 7), goud])]),
      [bol(0.38, 0.04, 1.72, 0, 1, 1.02, 0.98, 20), h], [bol(0.1, 0.42, 1.7, 0, 1.2, 1, 1, 10), 0xc8f0fa], [bol(0.085, 0.35, 1.84, 0.15, 0.6, 1.1, 1, 11), wit], [bol(0.05, 0.4, 1.84, 0.15, 0.6, 1.1, 1, 8), zwart], [ei(0.345, 1.84, -0.15, 0.05, 0.1, 0.11, 11), zwart], [ring(0.385, 0.022, 0.04, 1.88, 0, PI / 2, 0.32, 0, 24), zwart]];
    for (let i = -5; i <= 5; i++) { const a = i * 0.27, L = 0.95 - Math.abs(i) * 0.09; l.push([kegel(0.075, L, 0.04 + Math.cos(a) * 0.35, 1.56 - L / 2, Math.sin(a) * 0.37, PI, 0, 0, 7), i % 2 ? 0xd8fbff : 0xa8ecff]); }   // de baard
    l.push(...twee((s) => [...slurf([[0.36, 1.6, s * 0.04, 0.06], [0.38, 1.56, s * 0.18, 0.05], [0.3, 1.62, s * 0.3, 0.025]], 0xeafcff)]));
    // de steek met een doodskopje
    l.push([zet(new THREE.SphereGeometry(0.42, 20, 10, 0, 2 * PI, 0, PI / 2), 0.02, 1.98, 0, 0, 0, 0, 1, 0.75, 1), 0x1f2438], ...twee((s) => [[plaat([[-0.55, 0], [0.55, 0], [0.42, 0.34], [0, 0.46], [-0.42, 0.34]], 0.07, 0.02, 1.98, s * 0.34, s * 0.35, 0, 0), 0x1f2438], [plaat([[-0.52, 0.3], [0, 0.44], [0.52, 0.3], [0.5, 0.36], [0, 0.51], [-0.5, 0.36]], 0.08, 0.02, 1.98, s * 0.35, s * 0.35, 0, 0), goud]]), [bol(0.11, 0.42, 2.18, 0, 0.6, 1, 1, 11), wit], ...twee((s) => [[bol(0.034, 0.48, 2.2, s * 0.045, 1, 1, 1, 6), zwart]]));
    l.push(...slurf([[0, 1.36, 0.36, 0.13], [0.1, 1.6, 0.72, 0.115], [0.1, 2.1, 0.86, 0.1]], jas), [rol(0.13, 0.12, 0.1, 2.16, 0.87), goud], [ring(0.13, 0.04, 0.1, 2.42, 0.9, 0, PI / 2, -0.9, 16, PI * 1.45), 0xe8f2fa], [rol(0.035, 0.16, 0.1, 2.26, 0.88), 0xe8f2fa], ...slurf([[0, 1.36, -0.36, 0.13], [0.2, 1.1, -0.62, 0.115], [0.48, 1.12, -0.52, 0.1]], jas), [bol(0.12, 0.56, 1.14, -0.5, 1, 1, 1, 10), h]);
    return l;
  }
  // de romp: vijf gangen planken op dertien spanten, met een opgetrokken boeg en een hoge achtersteven
  const l = [], NS = 20, w = (u) => 1.55 * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** (u > 0 ? 2.2 : 4.2))) + 0.05, dek = (u) => 2.05 + (u > 0 ? 1.0 * u ** 2.6 : 1.15 * (-u) ** 2.4), kiel = (u) => 0.1 + 0.95 * Math.max(0, u) ** 4, RIJ = [[0, 0.14], [0.14, 0.62], [0.36, 0.88], [0.62, 0.99], [0.84, 1.0], [1.0, 1.04]];
  const punt = (u, k, s) => { const [h, b] = RIJ[k], y0 = kiel(u); return [u * 4.9 + (u > 0 ? h * u * 0.75 : -h * u * u * 0.35), y0 + (dek(u) - y0) * h, s * w(u) * b]; }, KL = [0x31506e, 0x42678c, 0x5583ab, 0x42678c, 0x86b8d8];
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const pos = []; for (let i = 0; i < NS; i++) { const a = punt(-1 + 2 * i / NS, k, s), b = punt(-1 + 2 * (i + 1) / NS, k, s), c = punt(-1 + 2 * (i + 1) / NS, k + 1, s), d = punt(-1 + 2 * i / NS, k + 1, s); pos.push(...(s > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]).flat()); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); l.push([g, KL[k]]); }
  // de reling (groen licht), het dek, de spiegel met verlichte ramen, en een gat waar iets doorheen gluurt
  for (const s of [-1, 1]) for (let i = 0; i < NS; i++) { const a = punt(-1 + 2 * i / NS, 5, s), b = punt(-1 + 2 * (i + 1) / NS, 5, s), v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = new THREE.CylinderGeometry(0.075, 0.075, v.length() * 1.04, 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize())); l.push([g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), spookig]); }
  for (let i = 1; i < NS - 1; i++) { const u = -1 + 2 * (i + 0.5) / NS; l.push([doos(0.5, 0.06, w(u) * 1.92, u * 4.9 + (u > 0 ? u * 0.6 : 0), dek(u) - 0.42, 0), i % 2 ? 0x55483c : 0x4a3e34]); }
  l.push([doos(0.16, 2.1, 1.7, -5.15, 2.0, 0, 0, 0, 0.12), 0x4d76a0], ...[-0.52, 0, 0.52].map((z) => [doos(0.1, 0.62, 0.36, -5.28, 2.4, z, 0, 0, 0.12), 0xffe98a]), ...[2.0, 2.82].map((y) => [doos(0.12, 0.1, 1.76, -5.26 + (y - 2.4) * -0.12, y, 0, 0, 0, 0.12), goud]), [doos(1.6, 1.0, 2.2, -4.1, 3.1, 0), 0x42678c], [doos(1.75, 0.12, 2.4, -4.1, 3.66, 0), 0x86b8d8], ...twee((s) => [[doos(0.7, 0.4, 0.06, -4.1, 3.2, s * 1.11), 0xfff2a0], [bol(0.24, -4.95, 4.15, s * 0.8, 1, 1.2, 1, 12), 0xc8ffe8], [rol(0.05, 0.5, -4.95, 3.85, s * 0.8), goud], ...[-2.4, -1.1, 0.2, 1.5].map((x) => [zet(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 14), x, 1.5, s * (w(x / 4.9) * 0.98), PI / 2), x === 0.2 ? spookig : 0xfff2a0])]));
  // twee masten met gescheurde zeilen; op het grote zeil een doodskop met een baard van ijs
  const zeil = (x, y0, b0, b1, h, k) => { const n = 9, p = [[-b1 / 2, h]]; for (let i = 0; i <= n; i++) p.push([-b0 / 2 + b0 * i / n, (i % 2 ? 0.42 : 0) + gok(i, x) * 0.3]); p.push([b1 / 2, h]); return [plaat(p, 0.06, x, y0, 0, 0, PI / 2), k]; };
  for (const [x, top, b0, b1, y0, h] of [[-1.5, 9.2, 4.6, 3.4, 3.7, 3.9], [2.3, 7.8, 3.6, 2.7, 3.6, 3.0]]) l.push([rol(0.13, top - 1.5, x, 1.5 + (top - 1.5) / 2, 0, 0, 0, 0, 0.18, 10), 0x4a3a2e], [rol(0.075, b1 * 1.12, x + 0.05, y0 + h, 0, PI / 2), 0x4a3a2e], zeil(x + 0.16, y0, b0, b1, h, 0xd6f7ee), [bol(0.16, x, top + 0.02, 0, 1, 1, 1, 8), goud]);
  // aan twee kanten: jij ziet hem meestal van achteren
  l.push(...twee((q) => { const x = (a) => -1.34 + q * (a + 1.34); return [[bol(0.66, x(-1.24), 6.15, 0, 0.18, 1, 1.02, 20), 0x24344a], ...twee((s) => [[ei(x(-1.1), 6.25, s * 0.24, 0.06, 0.19, 0.16, 12), 0xd6f7ee], [bol(0.5, x(-1.24), 5.72, 0, 0.18, 0.7, 0.8, 14), 0x24344a]]), [kegel(0.08, 0.16, x(-1.1), 5.98, 0, 0, 0, 0, 6), 0xd6f7ee], ...[-2, -1, 0, 1, 2].map((i) => [kegel(0.11, 0.8 - Math.abs(i) * 0.14, x(-1.14), 5.2 + Math.abs(i) * 0.1, i * 0.18, PI, 0, 0, 6), 0x5ac8f0])]; }),
    [plaat([[0, 0], [-1.25, -0.22], [-0.95, 0.12], [-1.3, 0.42], [0, 0.55]], 0.05, -1.62, 8.6, 0), 0x24344a], [rol(0.09, 2.6, 5.9, 3.7, 0, 0, 0, -1.12, 0.05, 8), 0x4a3a2e], ...slurf([[5.35, 2.75, 0, 0.2], [5.75, 3.05, 0, 0.24], [6.02, 3.4, 0, 0.2]], 0x8affd8), [bol(0.27, 6.16, 3.66, 0, 1, 1.05, 0.95, 14), 0xb8ffe8]);
  return l;
}
// een karretje van de achtbaan met een gezicht vooraan. deel: 'kop' (de voorste), 'kar' (die erachter) of 'wiel'
export function spookkar(THREE, M, deel) {
  const V = vormhulp(THREE, M), { bol, doos, rol, zet, kegel } = M, { twee, ring, ei } = V, a = 0x6a2ac0, b = 0x8a4ae0;
  if (deel === 'wiel') return [[rol(0.36, 0.2, 0, 0, 0, PI / 2, 0, 0, 0.36, 18), 0x3a4250], [rol(0.2, 0.24, 0, 0, 0, PI / 2, 0, 0, 0.2, 12), goud], [doos(0.6, 0.07, 0.26, 0, 0, 0), 0xaab4c2]];
  const l = [[zet(new THREE.CapsuleGeometry(0.72, 1.7, 7, 22), 0, 0.98, 0, 0, 0, PI / 2, 0.72, 1, 1.12), (x, y) => (y > 1.12 ? b : a)], [doos(1.5, 0.12, 1.1, -0.1, 1.46, 0), 0x2a1650], [ring(0.8, 0.085, -1.05, 1.5, 0, 0, PI / 2, 0, 18, PI), goud], [doos(0.34, 0.9, 1.16, -1.0, 1.72, 0, 0, 0, 0.16), 0xe5253a], ...twee((s) => [[doos(2.5, 0.1, 0.07, 0, 1.02, s * 0.8), goud], ...[-0.95, -0.5, -0.05, 0.4, 0.85].map((x, i) => [bol(0.085, x, 0.84, s * 0.8, 1, 1, 1, 8), i % 2 ? 0xffe24a : 0xff7ad0]), [rol(0.05, 1.0, 0.36, 1.78, s * 0.5), 0xaab4c2]]), [rol(0.07, 1.04, 0.36, 2.26, 0, PI / 2), 0xaab4c2]];
  if (deel === 'kop') l.push([ei(1.15, 0.92, 0, 0.72, 0.64, 0.86, 22), b], ...twee((s) => [[bol(0.25, 1.62, 1.28, s * 0.34, 0.75, 1.1, 1, 14), 0xfff6c0], [bol(0.12, 1.79, 1.27, s * 0.31, 0.6, 1.1, 1, 10), zwart], [zet(new THREE.CapsuleGeometry(0.06, 0.36, 4, 8), 1.7, 1.56, s * 0.36, PI / 2 - s * 0.6), zwart], [kegel(0.13, 0.42, 1.0, 1.72, s * 0.52, s * 0.35, 0, -0.1, 9), 0xffb52a]]), [ei(1.62, 0.7, 0, 0.3, 0.26, 0.6, 18), 0x3a0a2a], ...[-0.42, -0.21, 0, 0.21, 0.42].map((z) => [kegel(0.075, 0.2, 1.86 - Math.abs(z) * 0.3, 0.84, z, PI, 0, 0, 6), wit]), ...[-0.3, 0, 0.3].map((z) => [kegel(0.065, 0.16, 1.84 - Math.abs(z) * 0.3, 0.55, z, 0, 0, 0, 6), wit]), [ei(1.78, 0.6, 0.06, 0.14, 0.06, 0.22, 10), 0xff6a8a]);
  return l;
}

export function jager14({ THREE, W, M, F, naast, stand, glow, scene, H }) {
  if (!JAGER14.includes(W.jager)) return null;
  const { lijm } = M, V3 = (v) => [v.x, v.y, v.z], fx = () => Math.sin(F.th), fz = () => -Math.cos(F.th), ruim = (voor, m = 2.8) => m * Math.max(0, 1 - Math.abs(voor - 1.5) / 9);   // vlak naast je houdt hij afstand: anders hangt hij voor de camera
  const licht = (e, o = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, emissive: e, ...o });
  const mesh = (g, m, ouder, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(Array.isArray(g) ? lijm(g) : g, m); q.castShadow = true; q.frustumCulled = false; q.rotation.order = 'YXZ'; q.position.set(x, y, z); ouder.add(q); return q; };
  const groep = (sc = 1) => { const g = new THREE.Group(); g.visible = false; g.scale.setScalar(sc); g.rotation.order = 'YXZ'; scene.add(g); return g; };

  // ---------- het spookschip: het vaart op een wolk van mist naast je, en de kapitein zwaait met zijn haak ----------
  if (W.jager === 'spookschip') {
    const g = groep(0.86), romp = new THREE.Group(); romp.rotation.order = 'YXZ'; g.add(romp); mesh(spookschip(THREE, M, 'romp'), licht(0x15323c, { side: THREE.DoubleSide }), romp); const kap = mesh(spookschip(THREE, M, 'kapitein'), licht(0x1a3440), romp, 3.35, 2.35, 0), wolk = mesh(spookschip(THREE, M, 'wolk'), licht(0x8ab0ac, { transparent: true, opacity: 0.86 }), g); kap.scale.setScalar(1.5); wolk.castShadow = false; let st = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), aan = n > 0.02; g.visible = aan; if (!aan) return; const P = W.paths[pl.path], k = H.kant, voor = -30 + 50 * n + H.val * 4, uit = 4.8 - 7.2 * Math.min(1, n) - H.val * 3 + ruim(voor, 3.6), x = V3(naast(P, pl.s + voor, k, uit, 1.6, 0.8));
      g.position.set(x[0], x[1] - 0.1, x[2]); g.rotation.set(0, -F.th + PI / 2 + k * (0.06 + 0.05 * Math.sin(t * 0.9)), -Math.atan(F.sl)); romp.position.y = 0.35 + Math.sin(t * 2.3) * 0.32; romp.rotation.set(Math.sin(t * 1.6) * 0.09, 0, Math.sin(t * 2.3 + 0.8) * 0.06); wolk.scale.set(1, 1 + 0.08 * Math.sin(t * 4), 1 + 0.05 * Math.sin(t * 3.1));
      // de kapitein staat altijd aan jouw kant: op het achterdek als zijn schip voor je vaart, op de voorplecht als het achter je zit. Hij zwaait met zijn haak
      const achter = voor > 0; kap.position.set(achter ? -4.1 : 3.35, (achter ? 3.7 : 2.35) + Math.abs(Math.sin(t * 5)) * 0.16, 0); kap.rotation.set(Math.sin(t * 7) * 0.1, achter ? PI - k * 0.5 : -k * 0.9, Math.sin(t * 5) * 0.06);
      if ((st += dt) > 0.05) { st = 0; const c = Math.cos(F.th), s = Math.sin(F.th); for (let i = 0; i < 2; i++) { const l = rnd(4.4), b = rnd(1.7); glow(x[0] + fx() * l + c * b, x[1] + 0.2, x[2] + fz() * l + s * b, fx() * pl.v * 0.6 + rnd(2.5), 0.8 + Math.random() * 1.6, fz() * pl.v * 0.6 + rnd(2.5), 0.8, 0.8, 2.2, W.night ? 0xc8fff0 : 0xffffff, W.night ? 0.34 : 0.2, 4, 0.6); } if (Math.random() < 0.5) glow(x[0] + fx() * rnd(3.6), x[1] + 2.5 + Math.random() * 4.5, x[2] + fz() * rnd(3.6), fx() * pl.v * 0.82, 0.6, fz() * pl.v * 0.82, 1.1, 0.16, 0.04, 0x8affd8, 1, 1, 0); }
    };
  }

  // ---------- de spookkar: twee karretjes die op hun wielen naast je hotsen, met spookjes erin die hun armen in de lucht steken ----------
  const pm = licht(0x24104a), wg = lijm(spookkar(THREE, M, 'wiel')), sm = licht(0x3a3c4a), karren = ['kop', 'kar', 'kar'].map((d, i) => { const g = groep(1.16); mesh(spookkar(THREE, M, d), pm, g); const wiel = [[0.85, 0.72], [0.85, -0.72], [-0.85, 0.72], [-0.85, -0.72]].map(([x, z]) => mesh(wg, pm, g, x, 0.38, z)), fig = mesh(M.lakenspook(i), sm, g, -0.42, 1.3, 0); fig.scale.setScalar(0.82); return { g, wiel, fig, i, was: 0 }; }); let hoek = 0, st = 0;
  return (R, t, dt) => {
    const pl = R.player, n = stand(pl, dt), aan = n > 0.02; hoek += pl.v * dt / 0.42; st += dt; const vonk = st > 0.03; if (vonk) st = 0;
    for (const q of karren) {
      const { g, wiel, fig, i } = q; g.visible = aan; if (!aan) continue; const P = W.paths[pl.path], k = H.kant, voor = -20 + 38 * n + H.val * 4 - i * 3.75, uit = 2.5 - 4.6 * Math.min(1, n) - H.val * 3 + ruim(voor, 3.4) + Math.sin(t * 2.1 - i * 0.5) * 0.35, x = V3(naast(P, pl.s + voor, k, uit, 1.5, 0.9)), f = t * 9 - i * 1.1, wip = Math.abs(Math.sin(f)) * 0.42;
      g.position.set(x[0], x[1] + wip, x[2]); g.rotation.set(Math.sin(f * 0.5) * 0.12, -F.th + PI / 2 + k * 0.1, -Math.atan(F.sl) + Math.cos(f) * 0.09); for (const w of wiel) w.rotation.z = -hoek;
      fig.rotation.set(Math.sin(t * 6 + i * 2) * 0.16, k * (voor > 3 ? 2.2 : 0.7), Math.sin(t * 8 + i) * 0.08); fig.position.y = 1.3 + Math.abs(Math.sin(t * 8 + i * 1.7)) * 0.3; fig.scale.set(0.82, 0.82 + 0.07 * Math.sin(t * 8 + i * 1.7), 0.82);
      const neer = Math.sin(f) * Math.sin(f - dt * 9) < 0; if (neer) for (let j = 0; j < 6; j++) glow(x[0] + rnd(1), x[1] + 0.15, x[2] + rnd(1), fx() * pl.v * 0.6 + rnd(5), 1.5 + Math.random() * 3.5, fz() * pl.v * 0.6 + rnd(5), 0.42, 0.13, 0.05, j % 2 ? 0xffd04a : 0xff7ad0, 1, 1, 15, 0.05);
      if (vonk && i === 0) glow(x[0] + rnd(0.9), x[1] + 0.2, x[2] + rnd(0.9), fx() * pl.v * 0.55 + rnd(3), 1 + Math.random() * 2, fz() * pl.v * 0.55 + rnd(3), 0.7, 0.4, 1.4, 0xb88aff, 0.55, 3, -0.6);
    }
  };
}
