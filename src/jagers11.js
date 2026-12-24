// Wie er achter je aan zit in ronde 3, tweede helft (24 dec): de boze donderwolk van Onweer, de halter van de sterke man in het Circus, het peloton van Parijs en de politie van Neonstad.
// (De lavagolf van Uitbarsting is de vloedgolf van de Stuwdam in andere kleuren: zie 'golf' in jagers3d.js.)
// Zelfde afspraken als jagers10.js: `stand` zegt hoe ver hij in beeld is (0 = niet, 1 = naast en voor je), `naast` geeft de plek naast de piste, H.val telt op als je gepakt bent.
import { vormhulp } from './vormhulp.js';

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, frac = (x) => x - Math.floor(x), gok = (i, k = 0) => frac(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453), rnd = (a) => (Math.random() - 0.5) * 2 * a;
export const JAGER11 = ['bui', 'halter', 'peloton', 'politie'];
// de modellen staan los, zo kan stickers.mjs ze ook tekenen
export function donderwolk(THREE, M) {
  const V = vormhulp(THREE, M), { bol, doos, zet } = M, { twee, ei, plaat } = V, l = [], w = (x, y, z, r) => l.push([new THREE.IcosahedronGeometry(r, 3).translate(x, y, z), (a, b) => { const u = clamp((b - 0.4) / 4.6, 0, 1); return u < 0.16 ? 0x343c58 : u < 0.34 ? 0x465072 : u < 0.56 ? 0x5a668c : u < 0.8 ? 0x7482aa : 0x98a6c8; }]);
  for (const [x, y, z, r] of [[0, 2.2, 0, 1.9], [0.1, 3.3, -0.9, 1.5], [0, 3.5, 1.1, 1.4], [0, 2.0, 2.3, 1.55], [0, 2.0, -2.4, 1.55], [-0.1, 1.5, 3.7, 1.05], [-0.1, 1.5, -3.8, 1.05], [-0.6, 4.3, 0.1, 1.15], [0.2, 1.1, 1.3, 1.1], [0.2, 1.1, -1.3, 1.1], [-1.2, 2.4, 1.2, 1.5], [-1.2, 2.4, -1.3, 1.5]]) w(x, y, z, r);
  // het gezicht kijkt naar +x: boze ogen en een bek vol tanden
  l.push(...twee((s) => [[bol(0.56, 1.62, 2.9, s * 0.86, 0.7, 1, 1, 18), 0xffffff], [bol(0.27, 1.98, 2.8, s * 0.74, 0.6, 1, 1, 14), 0x15161a], [bol(0.09, 2.13, 2.92, s * 0.68, 1, 1, 1, 8), 0xffffff], [zet(new THREE.CapsuleGeometry(0.17, 1.05, 4, 10), 1.9, 3.46, s * 0.86, PI / 2 + s * 0.52), 0x232a42]]), [ei(1.72, 1.62, 0, 0.42, 0.46, 1.15, 20), 0x1a1e30], [ei(1.9, 1.42, 0, 0.34, 0.2, 0.62, 14), 0xd8405a], ...[-0.72, -0.36, 0, 0.36, 0.72].map((z) => [M.kegel(0.17, 0.42, 2.02 - Math.abs(z) * 0.16, 1.92 - Math.abs(z) * 0.1, z, PI, 0, 0, 5), 0xffffff]));
  void doos; void plaat; return l;
}
export function renner(THREE, M, v = 0) {
  const V = vormhulp(THREE, M), { bol, doos, rol, zet } = M, { twee, ei, ring, dun, slurf, oog } = V, [a, b, c] = [[0xffd21a, 0x1c2030, 0xffd21a], [0xe5352b, 0xffffff, 0xe5352b], [0x2f8fe8, 0xffffff, 0x2f8fe8], [0x2fae5a, 0xffffff, 0x2fae5a], [0xffffff, 0xe5352b, 0xffffff], [0x9a4ae0, 0xffd23a, 0x9a4ae0], [0xff7a1a, 0x1c2030, 0xff7a1a]][v % 7], h = [0xf0c29a, 0xc98a5a, 0x8a5838, 0xf4d0b0][v % 4];
  return [...twee((q) => [[ring(0.36, 0.03, q * 0.52, 0.38, 0, 0, 0, 0, 20), 0x1a1c24], [ring(0.32, 0.016, q * 0.52, 0.38, 0, 0, 0, 0, 18), c], ...[0, 1, 2].map((i) => [doos(0.66, 0.012, 0.012, q * 0.52, 0.38, 0, 0, 0, i * PI / 3), 0xd8e0ea])]), ...dun([[-0.52, 0.38, 0, 0.022], [0.04, 0.36, 0, 0.026], [0.4, 0.84, 0, 0.026], [-0.16, 0.88, 0, 0.024], [0.04, 0.36, 0, 0.024]], c), ...dun([[-0.52, 0.38, 0, 0.018], [-0.16, 0.88, 0, 0.018]], c), ...dun([[0.52, 0.38, 0, 0.02], [0.4, 0.92, 0, 0.024]], 0x1a1c24), [ei(-0.2, 0.96, 0, 0.17, 0.04, 0.07, 10), 0x1a1c24], [ring(0.1, 0.02, 0.04, 0.36, 0.05, 0, 0, 0, 12), 0xc8d0dc],
    // de renner: diep over zijn stuur
    [ei(0.08, 1.24, 0, 0.42, 0.19, 0.2, 16, 0.42), (x) => (x < -0.16 ? 0x1c2030 : Math.abs(x - 0.1) < 0.06 ? b : a)], ...twee((s) => [...slurf([[0.3, 1.36, s * 0.2, 0.075], [0.4, 1.12, s * 0.25, 0.06], [0.58, 0.98, s * 0.2, 0.05]], [a, h]), [bol(0.06, 0.6, 0.97, s * 0.2), b]]), ...slurf([[0.5, 0.96, -0.22, 0.02], [0.56, 0.98, 0, 0.02], [0.5, 0.96, 0.22, 0.02]], 0x1a1c24), [bol(0.155, 0.52, 1.52, 0, 1, 1, 1, 14), h], ...oog(0.62, 1.53, 0.062, 0.034, 0x15161a), [ei(0.48, 1.6, 0, 0.23, 0.13, 0.17, 14, -0.16), a], ...[-0.08, 0, 0.08].map((z) => [doos(0.34, 0.03, 0.028, 0.47, 1.72 - Math.abs(z) * 0.2, z, 0, 0, -0.16), b])];
}
export function agent(THREE, M) {
  const V = vormhulp(THREE, M), { bol, doos, zet } = M, { twee, ei, plaat } = V;
  return [[zet(new THREE.CapsuleGeometry(0.8, 2.3, 6, 20), 0, 1.05, 0, 0, 0, PI / 2, 0.95, 1.05, 1.35), (x, y) => (y < 0.78 ? 0x1c2234 : y < 1.2 ? (Math.floor((x + 10) / 0.42) % 2 ? 0x2a6af0 : 0xffd83a) : 0xf4f8ff)], [ei(-0.05, 1.62, 0, 1.05, 0.58, 0.8, 20), 0x1c2c4a], [ei(0.36, 1.86, -0.2, 0.36, 0.14, 0.34, 10, -0.3), 0xa8d8f4], [doos(0.4, 0.12, 1.5, -0.1, 2.18, 0), 0x1c2234], ...twee((s) => [[plaat([[0.6, 0], [-0.9, 0], [-1.35, 0.5], [-0.95, 0.44]], 0.08, -0.5, 1.02, s * 1.06, s * 0.35), 0x2a6af0], [zet(new THREE.CapsuleGeometry(0.24, 0.8, 4, 12), -1.3, 0.66, s * 0.72, 0, 0, PI / 2), 0x1c2234], [zet(new THREE.CapsuleGeometry(0.24, 0.8, 4, 12), 1.2, 0.6, s * 0.78, 0, 0, PI / 2), 0x1c2234]]), [doos(0.14, 0.12, 1.6, 1.86, 0.86, 0), 0xe0e8f4], ...twee((s) => [[zet(new THREE.CapsuleGeometry(0.06, 0.34, 3, 8), 1.72, 1.32, s * 0.52, PI / 2 + s * 0.5), 0x1c2234]]), [bol(0.05, 1.9, 0.86, 0), 0xffffff]];
}

export function jager11({ THREE, W, M, F, bankY, mat, inst, naast, stand, glow, scene, H }) {
  const V = vormhulp(THREE, M), { lijm, zet, bol, doos, rol } = M, { twee, ring } = V, M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), NUL = new THREE.Matrix4().makeScale(0, 0, 0), EEN = new THREE.Vector3(1, 1, 1);
  const enkel = (geo, m = mat, schaduw = true) => { const x = new THREE.Mesh(geo.isBufferGeometry ? geo : lijm(geo), m); x.castShadow = schaduw; x.frustumCulled = false; x.visible = false; x.rotation.order = 'YXZ'; scene.add(x); return x; }, V3 = (v) => [v.x, v.y, v.z], gloei = (o = {}) => new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, ...o });

  // ---------- de donderwolk: hij hangt boven de rand, kijkt je boos aan en smijt met bliksems ----------
  if (W.jager === 'bui') {
    const wm = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x4a5a9a, emissiveIntensity: 0.4 }), wolk = enkel(donderwolk(THREE, M), wm), NB = 5, zig = (z) => { const p = [[0, 0, 0]]; for (let i = 1; i <= 7; i++) p.push([(gok(i, z) - 0.5) * 0.5, i / 7, (gok(i, z + 1) - 0.5) * (i < 7 ? 1.7 : 0.3)]); return lijm(p.slice(1).flatMap(([x, y, q], i) => { const [a, b, c] = p[i], v = new THREE.Vector3(x - a, (y - b) * 7, q - c), L = v.length(), maak = (r) => { const g = new THREE.CylinderGeometry(r, r, L + r, 4, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, v.clone().normalize())); g.translate((x + a) / 2, (y + b) / 2 * 7, (q + c) / 2); return g; }; return [[maak(0.19), 0x9adcff], [maak(0.1).translate(-0.12, 0, 0), 0xffffff]]; })); }, straal = [zig(3), zig(9)].map((g) => inst(g, gloei(), NB, false)), l = Array.from({ length: NB }, () => ({ t: 9, s: 0, uit: 0, k: 1, h: 7 }));
    let wacht = 0, nr = 0, flits = 0, st = 0, bn = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), aan = n > 0.02; wolk.visible = aan; bn = aan ? Math.max(0, n) : bn; flits *= Math.exp(-dt * 9); const P = W.paths[pl.path], k = H.kant, hoog = 4.4;
      if (aan) {
        const voor = -14 + 38 * n + H.val * 3, uit = 1.2 - 3.4 * Math.min(1, n) - H.val * 8, x = V3(naast(P, pl.s + voor, k, uit, 0, 0)); wolk.position.set(x[0], x[1] + hoog + Math.sin(t * 2.1) * 0.4 + (1 - Math.min(1, n)) * 3, x[2]); wolk.rotation.set(0, -F.th - PI / 2 + k * 0.42 + Math.sin(t * 1.3) * 0.12, Math.sin(t * 1.7) * 0.05); const sc = 0.95 + 0.04 * Math.sin(t * 5) + flits * 0.1; wolk.scale.set(sc, sc * (1 - flits * 0.12), sc); wm.emissiveIntensity = 0.4 + flits * 3.2; wm.emissive.setHex(flits > 0.15 ? 0x8ad0ff : 0x4a5a9a);
        if ((wacht -= dt) < 0) { wacht = 0.34 + Math.random() * 0.42; flits = 1; const q = l[nr++ % NB]; Object.assign(q, { t: 0, s: pl.s + voor + rnd(3), k, uit: Math.max(-6, uit + rnd(2.6)), h: hoog + 1.6, ry: Math.random() * 6 }); const y = V3(naast(P, q.s, k, q.uit, 1.4, 1.2)); for (let i = 0; i < 6; i++) glow(y[0], y[1] + 0.3, y[2], Math.sin(F.th) * pl.v * 0.75 + rnd(7), 3 + Math.random() * 7, -Math.cos(F.th) * pl.v * 0.75 + rnd(7), 0.4, 0.14, 0.05, i % 2 ? 0xffffff : 0x8ad8ff, 1, 1, 16, 0.06); glow(y[0], y[1] + 1, y[2], Math.sin(F.th) * pl.v * 0.8, 0, -Math.cos(F.th) * pl.v * 0.8, 0.2, 2.5, 7, 0xa8e0ff, 0.8); }
      }
      let zicht = false; l.forEach((q, i) => { const m = straal[i % 2], j = i; q.t += dt; for (const x of straal) x.setMatrixAt(j, NUL); if (q.t > 0.2 || (q.t > 0.08 && q.t < 0.12)) return; zicht = true; const x = V3(naast(P, q.s, q.k, q.uit, 1.4, 1.2)); E.set(0, q.ry, 0); Q.setFromEuler(E); m.setMatrixAt(j, M4.compose(P3.set(x[0], x[1] - 0.3, x[2]), Q, S3.set(1.2, (q.h + 0.8) / 7, 1.2))); }); for (const m of straal) { m.visible = zicht; m.instanceMatrix.needsUpdate = true; } void bn;
      // regen onder de wolk
      if (aan && (st += dt) > 0.03) { st = 0; for (let i = 0; i < 2; i++) glow(wolk.position.x + Math.cos(F.th) * rnd(4), wolk.position.y + 1, wolk.position.z + Math.sin(F.th) * rnd(4), Math.sin(F.th) * pl.v * 0.8, -16, -Math.cos(F.th) * pl.v * 0.8, 0.36, 0.09, 0.07, 0xbfe0ff, 0.8, 1, 10, 0.06); }
    };
  }

  // ---------- de halter van de sterke man: twee ijzeren bollen, zo breed uit elkaar dat ze aan allebei de kanten van de piste rollen. De stang gaat over je hoofd ----------
  if (W.jager === 'halter') {
    const R0 = 3.5, doek = document.createElement('canvas'); doek.width = 1024; doek.height = 512; { const g = doek.getContext('2d'), SP = W.spiegel ? -1 : 1; const z = g.createLinearGradient(0, 0, 0, 512); for (const [u, k] of [[0, '#171b2a'], [0.5, '#3a4260'], [1, '#171b2a']]) z.addColorStop(u, k); g.fillStyle = z; g.fillRect(0, 0, 1024, 512); g.fillStyle = 'rgba(255,255,255,0.07)'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(gok(i) * 1024, gok(i, 1) * 512, 4 + gok(i, 2) * 16, 0, 7); g.fill(); } g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < 4; i++) { g.save(); g.translate(128 + i * 256, 256); g.rotate(PI / 2); g.scale(SP, 1); g.font = '400 104px "Russo One", sans-serif'; g.fillText('1000', 0, -44); g.font = '400 84px "Russo One", sans-serif'; g.fillText('KG', 0, 46); g.restore(); } }
    const tx = new THREE.CanvasTexture(doek); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const bm = new THREE.MeshLambertMaterial({ map: tx, emissive: 0x1c2238 }), bg = new THREE.SphereGeometry(R0, 36, 24); bg.rotateX(PI / 2);   // de polen liggen op de as (z)
    const bollen = [0, 1].map(() => { const m = new THREE.Mesh(bg, bm); m.castShadow = true; m.frustumCulled = false; m.visible = false; scene.add(m); return m; }), stang = enkel([[new THREE.CylinderGeometry(0.42, 0.42, 1, 18, 9), (x, y) => (Math.floor((y + 0.5) * 9) % 2 ? 0xffd23a : 0xe0282f)]]), kraag = inst(lijm([[ring(0.5, 0.2, 0, 0, 0, PI / 2, 0, 0, 20), 0xffd23a]]), mat, 2); let hoek = 0, st = 0; const QR = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1);
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), aan = n > 0.02; for (const m of [...bollen, stang, kraag]) m.visible = aan; if (!aan) return; const P = W.paths[pl.path], voor = -24 + 47 * n + H.val * 5, s = clamp(pl.s + voor, 1, P.len - 2), plet = Math.min(1, H.val * 3); P.at(s, F); const c = Math.cos(F.th), sn = Math.sin(F.th), th = F.th, hop = Math.abs(Math.sin(t * 5.2)) * 0.34; hoek -= (pl.v + 2) * dt / R0;
      [-1, 1].forEach((k, i) => { const rand = k < 0 ? F.wl : F.wr, d = rand + k * (R0 * 0.72 - plet * 2.2), y = F.y + bankY(F, rand) + R0 - 0.5 + (i ? hop : 0.34 - hop) * (1 - plet); (i ? B : A).set(F.x + c * d, y, F.z + sn * d); });
      for (const [m, p] of [[bollen[0], A], [bollen[1], B]]) { m.position.copy(p); E.set(0, -th + PI / 2, 0); m.quaternion.setFromEuler(E).multiply(QR.setFromAxisAngle(Z, hoek)); }
      const v = P3.copy(B).sub(A), L = v.length(); v.normalize(); Q.setFromUnitVectors(Y, v); stang.position.copy(A).add(B).multiplyScalar(0.5); stang.quaternion.copy(Q); stang.scale.set(1, L - R0 * 1.6, 1); [A, B].forEach((p, i) => { S3.copy(p).addScaledVector(v, (i ? -1 : 1) * R0 * 0.96); kraag.setMatrixAt(i, M4.compose(S3, Q, EEN)); }); kraag.instanceMatrix.needsUpdate = true;
      if ((st += dt) > 0.05) { st = 0; for (const p of [A, B]) { glow(p.x + rnd(1.4), p.y - R0 + 0.6, p.z + rnd(1.4), sn * pl.v * 0.78 + rnd(5), 2 + Math.random() * 3, -c * pl.v * 0.78 + rnd(5), 0.5, 0.5, 1.7, 0xf0c88a, 0.65, 4, 7); if (Math.random() < 0.6) glow(p.x + rnd(1), p.y - R0 + 0.4, p.z + rnd(1), sn * pl.v * 0.7 + rnd(8), 4 + Math.random() * 6, -c * pl.v * 0.7 + rnd(8), 0.4, 0.13, 0.05, 0xffd86a, 1, 1, 18, 0.05); } }
    };
  }

  // ---------- het peloton: negen renners in een waaier naast je, met de gele trui voorop ----------
  if (W.jager === 'peloton') {
    const N = 9, lijf = Array.from({ length: 7 }, (_, v) => inst(lijm(renner(THREE, M, v)), mat, 2)), been = inst(lijm([[rol(0.075, 1, 0, 0.5, 0, 0, 0, 0, 0.055, 8), 0x1c2030], [bol(0.075, 0, 0, 0, 1, 1, 1, 7), 0x1c2030]]), mat, N * 2), kuit = inst(lijm([[rol(0.055, 1, 0, 0.5, 0, 0, 0, 0, 0.035, 8), 0xe0b088], [bol(0.058, 0, 0, 0, 1, 1, 1, 7), 0xe0b088], [zet(new THREE.BoxGeometry(0.2, 0.07, 0.07), 0.05, 1.0, 0), 0xf4f4f8]]), mat, N * 2), PLEK = [[5, 0.6, 0], [1.6, 2.4, 0.3], [1.2, -0.9, 0.7], [-2.4, 0.9, 0.15], [-2.8, 3.9, 0.5], [-5.6, 2.6, 0.85], [-6.2, -0.4, 0.4], [-9, 1.4, 0.6], [-9.6, 4.2, 0.1]], IX = new THREE.Vector3(); let st = 0;
    const bot = (m, i, a, b) => { IX.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = IX.length(); Q.setFromUnitVectors(Y, IX.normalize()); M5.compose(P3.set(...a), Q, S3.set(1, L, 1)).premultiply(M4); m.setMatrixAt(i, M5); };
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), aan = n > 0.02; for (const m of [...lijf, been, kuit]) m.visible = aan; if (!aan) return; const P = W.paths[pl.path], k = H.kant, voor = -20 + 43 * n + H.val * 10; for (const m of lijf) for (let j = 0; j < 2; j++) m.setMatrixAt(j, NUL); st += dt; const stof = st > 0.09; if (stof) st = 0;
      for (let i = 0; i < N; i++) {
        const [dx, dz, f] = PLEK[i], g = t * 10 + f * 6.28, s = pl.s + voor + dx + Math.sin(t * 0.8 + i * 1.9) * 1.1, uit = 0.9 + dz - 1.2 * Math.min(1, n) - Math.min(6, H.val * 6), x = V3(naast(P, s, k, uit, 1.6, 1.2)), wieg = Math.sin(g) * 0.13; E.set(wieg, -F.th + PI / 2, -Math.atan(F.sl) * 0.9); Q.setFromEuler(E); M4.compose(P3.set(x[0], x[1] - 0.05, x[2]), Q, S3.setScalar(1.42)); lijf[i % 7].setMatrixAt(i / 7 | 0, M4);
        for (const z of [0, 1]) { const a = -g + z * PI, zz = z ? 0.12 : -0.12, heup = [-0.14, 1.04, zz], voet = [0.04 + Math.cos(a) * 0.17, 0.36 + Math.sin(a) * 0.17, zz], ex = voet[0] - heup[0], ey = voet[1] - heup[1], D = Math.hypot(ex, ey), L = 0.47, h = Math.sqrt(Math.max(0.001, L * L - D * D / 4)), knie = [(heup[0] + voet[0]) / 2 - ey / D * h, (heup[1] + voet[1]) / 2 + ex / D * h, zz * 1.25]; bot(been, i * 2 + z, heup, knie); bot(kuit, i * 2 + z, knie, voet); }
        if (stof && Math.random() < 0.3) glow(x[0], x[1] + 0.2, x[2], Math.sin(F.th) * pl.v * 0.8, 0.8, -Math.cos(F.th) * pl.v * 0.8, 0.35, 0.25, 0.8, 0xf0dcc8, 0.4, 4, 3);
      }
      for (const m of [...lijf, been, kuit]) m.instanceMatrix.needsUpdate = true;
    };
  }

  // ---------- de politie: twee wagens die vliegen, met zwaailichten die de hele straat rood en blauw kleuren ----------
  if (W.jager === 'politie') {
    const wagen = inst(lijm(agent(THREE, M)), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x242c48 }), 2), lamp = (k, z) => inst(lijm([[bol(0.26, -0.1, 2.34, z, 0.9, 0.8, 1.5, 12), k]]), gloei(), 2, false), roodL = lamp(0xff2a3a, -0.42), blauwL = lamp(0x3a7aff, 0.42), vast = inst(lijm([...twee((s) => [[bol(0.26, 2.02, 0.98, s * 0.6, 0.5, 0.8, 1.2, 10), 0xffffff], [bol(0.18, -2.05, 0.98, s * 0.6, 0.5, 0.7, 1.4, 9), 0xff2a4a]]), [zet(new THREE.TorusGeometry(0.86, 0.1, 6, 24), 0, 0.26, 0, PI / 2, 0, 0, 1.9, 1, 1), 0x8ac8ff]]), gloei(), 2, false);
    // het bord van licht boven de voorste wagen
    const doek = document.createElement('canvas'); doek.width = 512; doek.height = 192; { const g = doek.getContext('2d'), SP = W.spiegel ? -1 : 1; g.translate(256, 96); g.scale(SP, 1); g.strokeStyle = '#ff3a5a'; g.lineWidth = 12; g.lineJoin = 'round'; g.shadowColor = '#ff3a5a'; g.shadowBlur = 22; g.strokeRect(-228, -72, 456, 144); g.fillStyle = '#ffffff'; g.font = '400 118px "Russo One", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STOP!', 0, 6); }
    const tx = new THREE.CanvasTexture(doek); tx.colorSpace = THREE.SRGBColorSpace; const bord = enkel(new THREE.PlaneGeometry(4.2, 1.6), new THREE.MeshBasicMaterial({ map: tx, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), false); let st = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), aan = n > 0.02, alle = [wagen, roodL, blauwL, vast]; for (const m of alle) m.visible = aan; bord.visible = aan; if (!aan) return; const P = W.paths[pl.path], beurt = Math.floor(t * 7) % 2;
      for (let i = 0; i < 2; i++) {
        const k = i ? -H.kant : H.kant, m2 = i ? Math.max(0, n - 0.25) : n, voor = (i ? -26 : -18) + 40 * m2 + H.val * 4, uit = 1.6 - 2.6 * Math.min(1, m2) - H.val * 5, x = V3(naast(P, pl.s + voor, k, uit, 0.6, 0.4)), y = x[1] + 1.0 + Math.sin(t * 2.6 + i * 2) * 0.3, kantel = k * (0.16 + Math.sin(t * 1.9 + i) * 0.1); E.set(kantel, -F.th + PI / 2 + k * 0.1, -Math.atan(F.sl) * 0.8); Q.setFromEuler(E); M4.compose(P3.set(x[0], y, x[2]), Q, S3.setScalar(1.12)); wagen.setMatrixAt(i, M4); vast.setMatrixAt(i, M4); roodL.setMatrixAt(i, beurt ? M4 : NUL); blauwL.setMatrixAt(i, beurt ? NUL : M4);
        if (!i) { bord.position.set(x[0], y + 4.3 + Math.sin(t * 3) * 0.12, x[2]); bord.rotation.set(0, -F.th + k * 0.3, 0); bord.material.opacity = 0.75 + 0.25 * Math.sin(t * 19); }
        if (st > 0.06) { const kl = beurt ? 0xff2a3a : 0x3a7aff; glow(x[0], y + 2.6, x[2], Math.sin(F.th) * pl.v, 0, -Math.cos(F.th) * pl.v, 0.16, 2.0, 5.5, kl, 0.9); glow(x[0] - Math.cos(F.th) * k * 3, x[1] + 0.4, x[2] - Math.sin(F.th) * k * 3, Math.sin(F.th) * pl.v, 0, -Math.cos(F.th) * pl.v, 0.18, 3.0, 4.5, kl, 0.55); }
      }
      st = st > 0.06 ? 0 : st + dt; for (const m of alle) m.instanceMatrix.needsUpdate = true;
    };
  }
  return null;
}
