// Wie er achter je aan zit in ronde 3 (24 dec): de reuzensneeuwbal van het Sneeuwkasteel, de renpaarden van de Paardenren en het ijs dat uit de grond schiet in het IJspaleis.
// Zelfde afspraken als jagers9.js: `stand` zegt hoe ver hij in beeld is (0 = niet, 1 = naast en voor je), `naast` geeft de plek naast de piste, H.val telt op als je gepakt bent.
import { vormhulp } from './vormhulp.js';
import { galop, HEUP } from './dieren10.js';

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, frac = (x) => x - Math.floor(x), gok = (i, k = 0) => frac(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453), rnd = (a) => (Math.random() - 0.5) * 2 * a;
export const JAGER10 = ['reuzebal', 'ren', 'vorst'];
export function jager10({ THREE, W, M, F, mat, inst, naast, stand, glow, scene, H }) {
  const V = vormhulp(THREE, M), { lijm, zet, bol, doos, rol, kegel } = M, { twee, plaat } = V, M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), QZ = new THREE.Quaternion(), ASZ = new THREE.Vector3(0, 0, 1), NUL = new THREE.Matrix4().makeScale(0, 0, 0);
  const enkel = (l, m = mat) => { const x = new THREE.Mesh(l.isBufferGeometry ? l : lijm(l), m); x.castShadow = true; x.frustumCulled = false; x.visible = false; x.rotation.order = 'YXZ'; scene.add(x); return x; };

  // ---------- de reuzensneeuwbal: hij rolde door het kamp, en wat hij tegenkwam zit erin ----------
  if (W.jager === 'reuzebal') {
    const R0 = 4.6, l = [], ico = new THREE.IcosahedronGeometry(R0, 7), p = ico.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.03 * Math.sin(x * 1.9 + y) + 0.025 * Math.sin(z * 2.3 - y * 1.7) + 0.02 * Math.sin(x * 3.1 + z * 2.7); p.setXYZ(i, x * k, y * k, z * k); } ico.computeVertexNormals();
    l.push([ico, (x, y, z) => { const v = Math.sin(x * 1.1 + z * 0.7) + Math.sin(y * 1.3 - z); return v > 0.8 ? 0xffffff : v < -1.1 ? 0xe4effa : 0xf3f9fe; }]);
    // iets op de bal zetten: a rond de rolas (z), b opzij, h boven het oppervlak. Het ding wijst naar buiten
    const op = (a, b, h, dl) => { const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b))), o = new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)).multiplyScalar(R0 + h); for (const [g, k] of dl) { g.applyQuaternion(q); g.translate(o.x, o.y, o.z); l.push([g, k]); } };
    const emmer = (k) => [[rol(0.5, 0.95, 0, 0.3, 0, 0, 0, 0, 0.38, 14), k], [rol(0.55, 0.12, 0, -0.14, 0, 0, 0, 0, 0.55, 14), 0xffffff]], ski = (k) => [[doos(0.3, 3.4, 0.09, 0, 1.2, 0), k], [doos(0.3, 0.5, 0.09, 0, 3.0, 0.12, 0.5), k]], benen = (k) => twee((s) => [[zet(new THREE.CapsuleGeometry(0.2, 0.75, 5, 9), s * 0.26, 0.6, 0, 0.25 * s, 0, s * 0.18), k], [bol(0.27, s * 0.38, 1.15, 0.12, 0.9, 0.7, 1.4, 9), 0x2a2430]]), wortel = [[kegel(0.24, 1.3, 0, 0.5, 0, 0, 0, 0, 10), 0xff7a1a]], hand = (k) => [[zet(new THREE.CapsuleGeometry(0.17, 0.8, 5, 9), 0, 0.5, 0), k], [bol(0.27, 0, 1.15, 0, 1, 1, 0.7, 9), 0xffc928], [bol(0.11, 0.24, 1.05, 0, 1, 1.4, 1, 7), 0xffc928]];
    const takje = () => [[rol(0.09, 1.9, 0, 0.8, 0, 0.2, 0, 0.1), 0x6a4424], [rol(0.06, 0.9, 0.3, 1.2, 0, 0, 0, -0.8), 0x6a4424], [rol(0.06, 0.8, -0.25, 1.4, 0, 0, 0, 0.7), 0x6a4424]], KJ = [0x2f8fe8, 0xe5352b, 0x3fae49, 0xffa21a, 0x9a5cff];
    const dingen = [[0.2, 0.1, benen(0x2f5fd0)], [0.9, -0.6, emmer(0xe5352b)], [1.5, 0.5, ski(0xffd23a)], [1.62, 0.36, ski(0xffd23a)], [2.2, -0.2, hand(KJ[0])], [2.5, -0.32, hand(KJ[0])], [2.9, 0.75, emmer(0x2f8fe8)], [3.4, 0.05, benen(0xe5352b)], [3.9, -0.7, takje()], [4.3, 0.45, hand(KJ[2])], [4.8, -0.15, wortel], [5.2, 0.7, benen(0x3fae49)], [5.6, -0.5, emmer(0xffc928)], [0.5, 0.75, takje()], [1.2, -0.05, hand(KJ[3])], [3.1, -0.55, ski(0xff5ab0)], [6.0, 0.35, emmer(0x9a5cff)], [4.6, 0.95, hand(KJ[4])], [2.0, -0.9, benen(0xffa21a)]]; for (const [a, b, d] of dingen) op(a, b, -0.25, d);
    // een schep, en de vlag van het fort
    op(5.9, -0.2, -0.3, [[rol(0.08, 2.2, 0, 1.0, 0), 0x8a5a34], [doos(0.7, 0.9, 0.08, 0, 2.4, 0), 0xff5a2a]]); op(0.75, 0.25, -0.3, [[rol(0.07, 3.0, 0, 1.4, 0), 0x8a5a34], [plaat([[0, 0], [1.7, 0.4], [0, 0.85]], 0.05, 0, 2.0, 0), 0xff5a2a]]);
    const bal = enkel(l); let hoek = 0, st = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), aan = n > 0.02; bal.visible = aan; if (!aan) return; const P = W.paths[pl.path], k = H.kant, voor = -20 + 38 * n + H.val * 6, uit = H.val ? Math.max(-1.5, 3.4 - H.val * 9) : 4.4 - 0.9 * Math.min(1, n), x = V3(naast(P, pl.s + voor, k, uit, 1.4, 1.2)), hop = Math.abs(Math.sin(t * 2.6)) * 0.55; hoek -= (pl.v + 3) * dt / R0;
      E.set(0, -F.th + PI / 2, 0); Q.setFromEuler(E); bal.position.set(x[0], x[1] + R0 * 0.93 + hop, x[2]); bal.quaternion.copy(Q).multiply(QZ.setFromAxisAngle(ASZ, hoek));
      if ((st += dt) > 0.045) { st = 0; const sn = Math.sin(F.th), cs = Math.cos(F.th); for (let i = 0; i < 3; i++) glow(x[0] + sn * (2 + Math.random() * 2) + cs * rnd(2.8), x[1] + 0.3, x[2] - cs * (2 + Math.random() * 2) + sn * rnd(2.8), sn * pl.v * 0.8 + cs * rnd(6), 2.5 + Math.random() * 4, -cs * pl.v * 0.8 + sn * rnd(6), 0.6, 0.5, 1.8, 0xf6fbff, 0.7, 4, 7); }
    };
  }

  // ---------- de renpaarden: vijf jockeys in volle galop, in een brede waaier ----------
  if (W.jager === 'ren') {
    const N = 5, lijf = Array.from({ length: N }, (_, v) => inst(M.renpaard(v), mat, 1)), been = inst(M.paardbeen(), mat, N * 4), PLEK = [[0, 0, 0], [-4.2, 1.9, 0.35], [3.8, 2.2, 0.6], [-1.4, 4.0, 0.15], [-8.0, 0.4, 0.8]]; let st = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), aan = n > 0.02; for (const m of lijf) m.visible = aan; been.visible = aan; if (!aan) return; const P = W.paths[pl.path], k = H.kant, voor = -21 + 46 * n + H.val * 9; st += dt; const stof = st > 0.05; if (stof) st = 0;
      for (let i = 0; i < N; i++) {
        const [dx, dz, f] = PLEK[i], g = t * 11.5 + f * 6.28, s = pl.s + voor + dx + Math.sin(t * 0.9 + i * 2) * 0.9, uit = 0.5 + dz - Math.min(5, H.val * 5), x = V3(naast(P, s, k, uit, 1.6, 1.2)), sc = 1.36, hop = Math.abs(Math.sin(g * 0.5)) * 0.32, rz = Math.sin(g) * 0.085 - Math.atan(F.sl) * 0.9;
        E.set(0, -F.th + PI / 2, rz); Q.setFromEuler(E); M4.compose(P3.set(x[0], x[1] + hop, x[2]), Q, S3.setScalar(sc)); lijf[i].setMatrixAt(0, M4); lijf[i].instanceMatrix.needsUpdate = true;
        for (let b = 0; b < 4; b++) { const [hx, hy, hz] = HEUP[b]; M5.makeRotationZ(galop(b, g)).setPosition(hx, hy, hz); been.setMatrixAt(i * 4 + b, M5.premultiply(M4)); }
        if (stof && Math.random() < 0.7) { const sn = Math.sin(F.th), cs = Math.cos(F.th); glow(x[0] - sn * 1.2, x[1] + 0.25, x[2] + cs * 1.2, sn * pl.v * 0.72 + rnd(2), 1.4 + Math.random() * 2, -cs * pl.v * 0.72 + rnd(2), 0.45, 0.35, 1.2, i % 2 ? 0x9ac86a : 0xd8b88a, 0.6, 4, 7); }
      }
      been.instanceMatrix.needsUpdate = true;
    };
  }

  // ---------- het ijs: punten schieten langs de piste uit de grond, steeds dichter bij je ----------
  if (W.jager === 'vorst') {
    const punt = (n, sch) => { const g = new THREE.ConeGeometry(0.5, 1, n, 1); g.translate(0, 0.5, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.9) p.setX(i, sch); const g2 = g.toNonIndexed(); g2.computeVertexNormals(); return lijm([[g2, (x, y, z) => { const a = Math.floor((Math.atan2(z, x) + PI) / (2 * PI) * n) % 3; return y < 0.34 ? [0xb4e6ff, 0x92d6fb, 0xd0f2ff][a] : [0xeafaff, 0xc6eeff, 0xffffff][a]; }]]); };
    const imat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x3f8ad8, emissiveIntensity: 0.62 }), NP = 140, sets = [punt(5, 0.16), punt(6, -0.12)].map((g) => inst(g, imat, NP / 2)), rij = Array.from({ length: NP }, () => ({ s: -1, k: 1, uit: 1, h: 1, b: 1, r: 0, t: 9, rx: 0, rz: 0 })); let nr = 0, laatst = -1e9, st = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), aan = n > 0.02; const P = W.paths[pl.path]; let zicht = false; if (aan) {
        // de kop van het ijs loopt naast je mee, aan beide kanten; onderweg schiet er om de 1,1 m een punt uit de grond
        const kop = pl.s - 24 + 62 * Math.min(1.1, n) + H.val * 10; if (Math.abs(kop - laatst) > 60) laatst = kop - 24; let max = 12; while (laatst < kop && max-- > 0) { laatst += 0.85; const i = nr++, q = rij[i % NP], k = i % 2 ? 1 : -1, dicht = H.val ? -Math.random() * 4 : 0; Object.assign(q, { s: laatst + rnd(0.6), k, uit: Math.max(-5, 0.1 + gok(i, 1) * 3.4 - 0.7 * n + dicht), h: 2.6 + gok(i, 2) * 5.2 + (gok(i, 5) > 0.84 ? 3.5 : 0), b: 1.0 + gok(i, 3) * 1.1, r: gok(i, 4) * 6, t: 0, rx: rnd(0.16), rz: -k * (0.06 + gok(i, 6) * 0.34) });
          if (Math.random() < 0.6) { const x = V3(naast(P, q.s, k, q.uit, 1.4, 1.2)); for (let j = 0; j < 2; j++) glow(x[0] + rnd(0.6), x[1] + 0.4, x[2] + rnd(0.6), Math.sin(F.th) * pl.v * 0.7 + rnd(4), 3 + Math.random() * 6, -Math.cos(F.th) * pl.v * 0.7 + rnd(4), 0.5, 0.14, 0.08, j ? 0xffffff : 0x9ae0ff, 1, 1, 9, 0.05); } } }
      rij.forEach((q, i) => { const m = sets[i % 2], j = i >> 1; if (q.t > 6 || q.s < pl.s - 34) { q.t = 9; m.setMatrixAt(j, NUL); return; } q.t += dt; zicht = true; const u = q.t, g = u < 0.16 ? ss(u / 0.16) * 1.12 : u < 0.34 ? 1.12 - 0.12 * ss((u - 0.16) / 0.18) : 1 - ss((u - 3.2) / 1.6), x = V3(naast(P, q.s, q.k, q.uit, 1.4, 1.2)); E.set(q.rx, -F.th + q.r, 0); Q.setFromEuler(E); E.set(0, -F.th, q.rz); QZ.setFromEuler(E).multiply(Q); m.setMatrixAt(j, M4.compose(P3.set(x[0], x[1] - 0.5, x[2]), QZ, S3.set(q.b * 1.5, Math.max(0.01, q.h * g), q.b * 1.5))); });
      for (const m of sets) { m.visible = zicht; m.instanceMatrix.needsUpdate = true; }
      if (aan && (st += dt) > 0.05) { st = 0; const k = Math.random() < 0.5 ? -1 : 1, x = V3(naast(P, pl.s - 3 + Math.random() * 16, k, 0.6 + Math.random() * 2, 1.4, 1.2)); glow(x[0], x[1] + 0.4, x[2], Math.sin(F.th) * pl.v * 0.84 - Math.cos(F.th) * k * 2, 0.6 + Math.random(), -Math.cos(F.th) * pl.v * 0.84 - Math.sin(F.th) * k * 2, 0.7, 0.6, 1.9, 0xcdf0ff, 0.4 * Math.min(1, n * 1.4), 4, 0.4); }
    };
  }
  return null;
  function V3(v) { return [v.x, v.y, v.z]; }
}
