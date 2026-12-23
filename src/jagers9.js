// Wie er achter je aan zit op Loch Ness (ze wil spelen), in het Kikkermoeras (dat was geen boomstam) en in de Robotfabriek (de stapel valt om) (23 dec, stap 8 ronde 2).
// jagers3d.js geeft de hulpjes: naast = de plek naast de piste, stand = hoe dicht hij zit (-1 = niemand), H = { val, kant } van dit moment. Alles kijkt naar +x.
import { vormhulp } from './vormhulp.js';

const PI = Math.PI, frac = (x) => x - Math.floor(x), gok = (i, k = 0) => frac(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453);
const RUG = 0x3cb48c, TOP = 0x5ad0a2, ZIJ = 0x2c9676, BUIK = 0xf6e8a8, KAM = 0xb98af2, KAM2 = 0xe8d4ff;

// Nessie: haar nek en kop met een Schotse muts, een bult, en de punt van haar staart. y = 0 is het water
export function nessie(THREE, M) {
  const { bol, rol, zet, kegel } = M, V = vormhulp(THREE, M), { slurf, ei, twee, ring, plaat } = V, N = [[-1.7, -1.6, 1.2], [-1.05, 0.4, 1.08], [-0.95, 2.2, 0.92], [-0.45, 3.8, 0.8], [0.3, 4.9, 0.74]];
  const DONKER = 0x24806a, stip = (l) => twee((s) => l.map(([x, y, z, r]) => [ei(x, y, s * z, r, r * 0.8, r * 0.34, 12), DONKER]));
  const kop = [...slurf(N.map(([x, y, r]) => [x, y, 0, r]), RUG), ...stip([[-1.25, 0.9, 0.92, 0.42], [-0.62, 2.2, 0.82, 0.3], [-0.95, 2.95, 0.74, 0.22], [-0.2, 4.35, 0.68, 0.26], [-1.5, -0.6, 1.05, 0.4]]),
    // lichte strepen op haar hals
    ...[0.25, 0.95, 1.65, 2.35, 3.05, 3.7].map((y) => { const i = N.findIndex((q) => q[1] > y) || 1, [x0, y0, r0] = N[i - 1], [x1, y1, r1] = N[i], u = (y - y0) / (y1 - y0), r = r0 + (r1 - r0) * u; return [ei(x0 + (x1 - x0) * u + r * 0.5, y, 0, r * 0.62, 0.27, r * 0.74, 14, 0.2), BUIK]; }),
    [ei(1.05, 5.45, 0, 1.4, 0.95, 1.0, 24), RUG], ...stip([[0.35, 5.6, 0.86, 0.22], [0.75, 5.15, 0.9, 0.16]]), [ei(2.25, 5.18, 0, 1.15, 0.66, 0.86, 22), (x, y) => (y > 5.5 ? TOP : RUG)], [ei(2.0, 4.78, 0, 1.12, 0.36, 0.72, 20), BUIK],
    // haar lach: een donkere boog om de snuit
    ...twee((s) => slurf([[1.35, 5.18, s * 0.94, 0.05], [1.9, 4.92, s * 0.86, 0.06], [2.6, 4.88, s * 0.68, 0.06], [3.1, 4.96, s * 0.38, 0.06], [3.27, 5.0, 0, 0.05]], 0x0f4a3c)), ...twee((s) => [[ei(1.45, 5.32, s * 0.93, 0.28, 0.2, 0.1, 10), 0xff9ab0], [bol(0.11, 3.12, 5.58, s * 0.3, 1, 0.8, 0.8, 8), 0x0f4a3c]]),
    // ogen, oortjes en de kam op haar nek
    ...twee((s) => [[bol(0.5, 1.35, 6.35, s * 0.52, 1, 1, 1, 16), 0xffffff], [bol(0.27, 1.72, 6.38, s * 0.56, 0.7, 1.05, 1, 12), 0x15161a], [bol(0.09, 1.9, 6.5, s * 0.5, 0.7, 1, 1, 7), 0xffffff], [ei(1.22, 6.52, s * 0.52, 0.5, 0.42, 0.54, 14, -0.25), RUG]]),
    ...[[-2.15, 0.7, 0.85], [-2.0, 1.9, 0.8], [-1.72, 3.0, 0.72], [-1.2, 4.0, 0.64], [-0.62, 4.9, 0.55]].map(([x, y, q]) => [zet(plaat([[-0.62, -0.3], [0.62, -0.3], [0.5, 0.35], [0, 1.1], [-0.5, 0.35]], 0.2), x, y, 0, 0, 0, PI / 2 - 0.25, q, q, 1), KAM]),
    // een Schotse muts, schuin op haar kop, met een pompon
    [zet(new THREE.SphereGeometry(1, 22, 14), 0.35, 6.62, 0.12, 0.2, 0, 0.32, 1.02, 0.36, 1.05), (x, y, z) => (Math.sin(x * 9) > 0.72 || Math.sin(z * 9) > 0.72 ? 0x1f6a5a : 0xd8283a)], [ring(0.7, 0.13, 0.46, 6.36, 0.08, PI / 2 + 0.2, 0.32, 0, 22), 0x1f3a6a], [bol(0.27, 0.12, 7.05, 0.16), 0xffe85a],
    // en haar sjaal
    [ring(0.93, 0.27, -0.6, 3.35, 0, PI / 2 - 0.0, 0.3, 0, 22), (x, y, z) => (Math.sin(Math.atan2(z, x + 0.6) * 7) > 0.5 ? 0x1f6a5a : 0xd8283a)], [zet(new THREE.BoxGeometry(0.14, 1.7, 0.62, 1, 5, 1), -0.35, 2.45, 1.02, 0.2, 0, 0.1), (x, y) => (Math.sin(y * 7) > 0.45 ? 0x1f6a5a : 0xd8283a)]];
  const bult = [[zet(new THREE.TorusGeometry(1.75, 0.95, 14, 26, PI), 0, -0.35, 0), (x, y) => (Math.hypot(x, y + 0.35) < 1.25 ? BUIK : RUG)], ...stip([[-1.55, 0.5, 0.86, 0.42], [-0.55, 1.45, 0.92, 0.34], [0.75, 1.3, 0.9, 0.46], [1.75, 0.35, 0.84, 0.34], [0.1, 2.05, 0.62, 0.26]]), ...[-0.95, -0.35, 0.35, 0.95].map((a) => [zet(plaat([[-0.55, -0.3], [0.55, -0.3], [0.45, 0.3], [0, 1.0], [-0.45, 0.3]], 0.2), Math.sin(a) * 2.6, Math.cos(a) * 2.6 - 0.4, 0, 0, 0, -a, 0.9, 0.9, 1), (x, y) => (y > 2.85 ? KAM2 : KAM)])];
  const staart = [...slurf([[2.2, -0.9, 0, 0.72], [1.1, 0.6, 0, 0.62], [0, 1.7, 0, 0.48], [-0.9, 3.0, 0, 0.34], [-0.9, 4.0, 0, 0.24]], RUG), ...stip([[1.6, 0.0, 0.6, 0.3], [0.4, 1.35, 0.5, 0.24]]), [zet(plaat([[-0.25, -0.2], [0.25, -0.2], [1.15, 0.9], [0.8, 1.05], [0, 2.3], [-0.8, 1.05], [-1.15, 0.9]], 0.3), -0.85, 4.1, 0, 0, 0, 0.2), (x, y) => (y > 5.4 ? KAM2 : KAM)]];
  void rol; void kegel; void ZIJ; return { kop, bult, staart };
}

// een krokodil: het lijf met de onderkaak, een poot (vier keer) en de bovenkaak, die draait om (2.35; 1.0)
export function krokodil(THREE, M) {
  const { bol, zet, kegel } = M, { slurf, ei, twee } = vormhulp(THREE, M), G = 0x6aa62e, D = 0x47781f, B = 0xf0e6a6, bobbel = (x, y, z) => (y < 0.5 ? B : Math.sin(x * 4.3 + z * 2) * Math.sin(z * 6.5) > 0.55 ? D : G);
  const lijf = [[ei(-0.6, 0.86, 0, 2.7, 0.74, 1.12, 26), bobbel], ...slurf([[-2.6, 0.84, 0, 0.7], [-4.0, 0.68, 0.12, 0.54], [-5.4, 0.54, 0.02, 0.38], [-6.7, 0.5, -0.22, 0.22], [-7.7, 0.56, -0.5, 0.08]], G).map(([g]) => [g, bobbel]), ...Array.from({ length: 13 }, (_, i) => twee((s) => [[kegel(0.2 - Math.abs(i - 4) * 0.008, 0.46, 1.1 - i * 0.62, (i < 6 ? 1.52 - Math.max(0, 1 - i) * 0.1 - (i > 4 ? 0.1 : 0) : 1.36 - (i - 6) * 0.105), s * (0.34 - i * 0.021), 0, 0, 0.2, 6), D]])).flat(),
    // onderkaak met tong en tanden
    [ei(2.0, 0.92, 0, 0.95, 0.6, 0.86, 18), bobbel], [ei(3.75, 0.62, 0, 1.95, 0.25, 0.66, 22), (x, y) => (y < 0.62 ? B : 0xd84a5a)], [ei(3.5, 0.8, 0, 1.25, 0.1, 0.4, 14), 0xff8a96], ...twee((s) => Array.from({ length: 7 }, (_, i) => [kegel(0.09, 0.32, 2.75 + i * 0.4, 0.9, s * (0.62 - i * i * 0.0095), 0, 0, 0, 6), 0xffffff]))];
  const kaak = [[ei(1.55, 0.1, 0, 1.95, 0.32, 0.7, 24), (x, y, z) => (y < 0.02 ? 0xd84a5a : Math.sin(x * 5) * Math.sin(z * 8) > 0.6 ? D : G)], [ei(0.35, 0.28, 0, 0.8, 0.42, 0.74, 18), G], [ei(3.1, 0.3, 0, 0.42, 0.24, 0.46, 14), G], ...twee((s) => [[bol(0.09, 3.36, 0.44, s * 0.18, 1, 0.8, 1, 8), 0x2a4a12], [bol(0.36, 0.3, 0.72, s * 0.42, 1, 1.05, 0.95, 14), 0xffe23a], [zet(new THREE.SphereGeometry(1, 10, 8), 0.58, 0.76, s * 0.46, 0, 0, 0, 0.12, 0.28, 0.1), 0x15161a], [bol(0.07, 0.62, 0.9, s * 0.38), 0xffffff], [ei(0.2, 0.94, s * 0.42, 0.44, 0.2, 0.42, 12, -0.32), D], ...Array.from({ length: 8 }, (_, i) => [kegel(0.095, 0.36, 0.95 + i * 0.32, -0.14, s * (0.66 - i * i * 0.0068), PI, 0, 0, 6), 0xffffff])])];
  const poot = [...slurf([[0, 0, 0, 0.32], [0.12, -0.42, 0.3, 0.26], [0.3, -0.72, 0.38, 0.2]], G), ...[-0.2, 0, 0.2].map((a) => [ei(0.52, -0.78, 0.38 + a, 0.26, 0.09, 0.09, 8), D])];
  return { lijf, kaak, poot };
}

export function jager9({ THREE, W, M, F, mat, inst, naast, stand, glow, scene, H }) {
  const M4 = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), enkel = (l) => { const m = new THREE.Mesh(M.lijm(l), mat); m.castShadow = true; m.frustumCulled = false; m.rotation.order = 'YXZ'; m.visible = false; scene.add(m); return m; };

  // ---------- Nessie zwemt met je mee: door het gras alsof het water is, met onder elke bult een plas die mee schuift ----------
  if (W.jager === 'nessie') {
    const D = nessie(THREE, M), kop = enkel(D.kop), staart = enkel(D.staart), NB = 3, bult = inst(M.lijm(D.bult), mat, NB), c = document.createElement('canvas'); c.width = c.height = 128; { const g = c.getContext('2d'), z = g.createRadialGradient(64, 64, 8, 64, 64, 64); for (const [u, k] of [[0, 'rgba(40,120,170,0.95)'], [0.62, 'rgba(60,150,196,0.92)'], [0.72, 'rgba(255,255,255,0.95)'], [0.86, 'rgba(220,244,255,0.7)'], [1, 'rgba(220,244,255,0)']]) z.addColorStop(u, k); g.fillStyle = z; g.fillRect(0, 0, 128, 128); }
    const plas = inst(new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), NB + 2, false); plas.renderOrder = 1; let st = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), op = n > 0.02; kop.visible = staart.visible = bult.visible = plas.visible = op; if (!op) return; const P = W.paths[pl.path], k = H.kant, top = -16 + 42 * n + H.val * 3, uit = 5.4 - 2.2 * Math.min(1, n) - H.val * 1.6, w = 4.2; st += dt; const spat = st > 0.05; if (spat) st = 0;
      for (let i = 0; i < NB + 2; i++) {
        const s = pl.s + top - [0, 5.2, 10.4, 15.2, 19.6][i], f = t * w - i * 1.05, bob = Math.sin(f); naast(P, s, k, uit + Math.sin(t * 0.9 - i * 0.5) * 0.5, 0.35, 1.2); const x = V3(naast.V), ry = -F.th + PI / 2, rz = -Math.atan(F.sl) * 0.8;
        if (i === 0) { kop.position.set(x[0], x[1] + bob * 0.45 - 0.2, x[2]); kop.rotation.set(H.val ? -k * 0.35 : 0, ry - (H.val ? k * 1.1 : 0) - k * 0.16 * (1 + Math.sin(t * 1.1)), rz + Math.cos(f) * 0.12 - (H.val ? 0.3 : 0)); } else if (i === NB + 1) { staart.position.set(x[0], x[1] - 0.3 + bob * 0.4, x[2]); staart.rotation.set(Math.sin(t * 5) * 0.25, ry, rz + bob * 0.12); } else { const g = [0, 1, 0.84, 0.66][i]; E.set(0, ry, rz + Math.cos(f) * 0.14); Q.setFromEuler(E); P3.set(x[0], x[1] - 0.55 + bob * 0.8 * g, x[2]); bult.setMatrixAt(i - 1, M4.compose(P3, Q, S3.setScalar(g))); }
        E.set(0, ry, rz * 1.25); Q.setFromEuler(E); P3.set(x[0], x[1] + 0.1, x[2]); const g = [3.4, 4.6, 3.9, 3.1, 2.4][i] * (1 + 0.06 * Math.sin(t * 7 + i)); plas.setMatrixAt(i, M4.compose(P3, Q, S3.set(g * 1.12, 1, g * 0.86)));
        if (spat && i < 4) { const c2 = Math.cos(F.th), s2 = Math.sin(F.th), q = Math.random() < 0.5 ? -1 : 1; glow(x[0] + c2 * q * 1.6 + s2 * 1.2, x[1] + 0.3, x[2] + s2 * q * 1.6 - c2 * 1.2, c2 * q * 3 + s2 * pl.v * 0.7, 3 + Math.random() * 3.5, s2 * q * 3 - c2 * pl.v * 0.7, 0.7, 0.35, 1.3, i % 2 ? 0xffffff : 0xbfeaff, 0.75, 4, 11); }
      }
      bult.instanceMatrix.needsUpdate = plas.instanceMatrix.needsUpdate = true;
    };
  }

  // ---------- de krokodil: buik over de grond, vier rappe pootjes, en zijn bek klapt open en dicht ----------
  if (W.jager === 'krokodil') {
    const D = krokodil(THREE, M), lijf = enkel(D.lijf), kaak = new THREE.Mesh(M.lijm(D.kaak), mat), poot = new THREE.InstancedMesh(M.lijm(D.poot), mat, 4); kaak.castShadow = true; kaak.position.set(2.35, 1.0, 0); kaak.frustumCulled = poot.frustumCulled = false; poot.castShadow = true; lijf.add(kaak, poot); lijf.scale.setScalar(1.25); let st = 0, dicht = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), op = n > 0.02; lijf.visible = op; if (!op) return; const P = W.paths[pl.path], k = H.kant, top = -19 + 34 * n + H.val * 4, g = t * 13; naast(P, pl.s + top, k, Math.max(1.5, 3.4 - 1.5 * Math.min(1, n) - H.val * 3), 2.4, 1.6); const x = V3(naast.V);
      lijf.position.set(x[0], x[1] + 0.05 + Math.abs(Math.sin(g)) * 0.16, x[2]); lijf.rotation.set(Math.sin(g) * 0.07, -F.th + PI / 2 + Math.sin(g) * 0.12 + k * 0.1, -Math.atan(F.sl) * 0.95);
      const u = frac(t * 1.35), open = u < 0.6 ? Math.sin(u / 0.6 * PI / 2) * 0.85 : u < 0.7 ? 0.85 * (1 - (u - 0.6) / 0.1) : 0; kaak.rotation.z = open; if (open === 0 && dicht > 0) for (let i = 0; i < 4; i++) glow(x[0] + Math.sin(F.th) * 6, x[1] + 1.2, x[2] - Math.cos(F.th) * 6, (Math.random() - 0.5) * 5 + Math.sin(F.th) * pl.v, 2 + Math.random() * 2, (Math.random() - 0.5) * 5 - Math.cos(F.th) * pl.v, 0.35, 0.2, 0.7, 0xfff6c0, 0.8, 1, 5); dicht = open;
      [[1.0, 1], [1.0, -1], [-2.0, 1], [-2.0, -1]].forEach(([px, s], i) => { const a = Math.sin(g + (i === 0 || i === 3 ? 0 : PI)); E.set(0, 0, a * 0.75); Q.setFromEuler(E); poot.setMatrixAt(i, M4.compose(P3.set(px, 0.78, s * 0.86), Q, S3.set(1, 1, s))); }); poot.instanceMatrix.needsUpdate = true;
      if ((st += dt) > 0.05) { st = 0; const c = Math.cos(F.th), s = Math.sin(F.th), q = Math.random() < 0.5 ? -1 : 1; glow(x[0] + c * q * 1.2 - s * (Math.random() * 5 - 2), x[1] + 0.3, x[2] + s * q * 1.2 + c * (Math.random() * 5 - 2), c * q * 3 + s * pl.v * 0.7, 2 + Math.random() * 3, s * q * 3 - c * pl.v * 0.7, 0.6, 0.35, 1.2, Math.random() < 0.5 ? 0x7a9a3a : 0x5a7a4a, 0.7, 4, 10); }
    };
  }

  // ---------- de stapel dozen: een golf van karton, blokken en cadeautjes die aan allebei de kanten naar beneden buitelt ----------
  if (W.jager === 'dozen') {
    const NV = 4, PER = 13, im = Array.from({ length: NV }, (_, v) => inst(M.karton(v), mat, PER)), l = Array.from({ length: NV * PER }, (_, i) => ({ v: i % NV, i: Math.floor(i / NV), k: i % 2 ? 1 : -1, x: -Math.pow(gok(i, 1), 1.2) * 44 + 4, uit: 0.8 + gok(i, 2) * 5.4, f: gok(i, 3) * 6.3, g: 0.85 + gok(i, 4) * 0.95, h: 0.7 + gok(i, 5) * 2.3 })); let st = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), op = n > 0.02; for (const m of im) m.visible = op; if (!op) return; const P = W.paths[pl.path], top = -24 + 50 * n + H.val * 10;
      l.forEach((q, i) => {
        const s = pl.s + top + q.x + Math.sin(t * 0.8 + q.f) * 2, g = t * (4.2 + q.h) + q.f, hop = Math.abs(Math.sin(g)); naast(P, s, q.k, Math.max(0.8, q.uit - Math.max(0, n - 0.6) * 1.2) - Math.min(1, H.val * 1.2) * (3 + q.uit * 0.7), 2.4, 1.6); const x = V3(naast.V), y = hop * q.h * (0.7 + 0.5 * n); E.set(Math.sin(q.f + g * 0.31) * 0.7, -F.th + PI / 2 + Math.sin(q.f * 3 + g * 0.2) * 0.8, -g * 1.02); Q.setFromEuler(E); S3.setScalar(q.g); P3.set(0, -0.7, 0).multiplyScalar(q.g).applyQuaternion(Q); P3.x += x[0]; P3.y += x[1] + 0.85 * q.g + y; P3.z += x[2]; im[q.v].setMatrixAt(q.i, M4.compose(P3, Q, S3));
        if (st > 0.06 && i % 13 === Math.floor(t * 17) % 13 && hop < 0.4) glow(x[0], x[1] + 0.4, x[2], (Math.random() - 0.5) * 4 + Math.sin(F.th) * pl.v * 0.7, 2 + Math.random() * 2, (Math.random() - 0.5) * 4 - Math.cos(F.th) * pl.v * 0.7, 0.6, 0.4, 1.4, [0xe8c890, 0xff9aa0, 0x9ac8ff, 0xa0f0c0][q.v], 0.6, 4, 6);
      }); st = st > 0.06 ? 0 : st + dt; for (const m of im) m.instanceMatrix.needsUpdate = true;
    };
  }
  return null;
}
const V3 = (v) => [v.x, v.y, v.z];
