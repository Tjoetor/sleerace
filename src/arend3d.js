// De arend van het Arendsnest (23 dec, stap 8 ronde 2; de regels staan in kick9.js): voor elke slee komt er een aangevlogen, ze grijpt je bij je schouders, vliegt met je langs de gouden ringen en laat je los boven haar nest.
import { AREND } from './kick9.js';
import { railAt } from './track.js';
import { modellen } from './dieren3d.js';
import { vormhulp } from './vormhulp.js';
import { baanhulp } from './baanhulp.js';

const HANG = 3.75;   // zoveel meter boven je slee
const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

// kijkt naar +x, het midden van haar lijf op (0, 0, 0). binnen en buiten zijn de twee stukken van de rechtervleugel; de scharnieren liggen op z = 0
export function arend(THREE, M) {
  const { bol, zet, kegel } = M, { slurf, ei, twee, oog, plaat } = vormhulp(THREE, M), A = 0x6b4526, B = 0x4c2f18, C = 0x9a6838, W = 0xfffaf0, G = 0xffb81a, vlak = (pts, d, y = 0) => zet(plaat(pts, d), 0, y, 0, PI / 2);
  const lijf = [[ei(-0.1, 0, 0, 1.25, 0.52, 0.6, 24), (x, y) => (y > 0.18 ? B : A)], [ei(0.42, -0.14, 0, 0.78, 0.44, 0.54, 20), C], ...twee((s) => [[ei(0.55, -0.34, s * 0.22, 0.34, 0.2, 0.16, 10), 0xb8864c], [ei(0.05, -0.42, s * 0.2, 0.32, 0.18, 0.16, 10), 0xb8864c]]),
    // witte kop en kraag, een haaksnavel van goud
    [ei(1.12, 0.2, 0, 0.52, 0.44, 0.45, 20), W], ...Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 2 * PI; return [zet(new THREE.ConeGeometry(0.15, 0.5, 6), 0.72, 0.1 + Math.cos(a) * 0.4, Math.sin(a) * 0.42, 0, 0, PI / 2 + Math.cos(a) * 0.35), W]; }), [ei(1.5, 0.46, 0, 0.46, 0.4, 0.4, 20), W], [ei(1.95, 0.42, 0, 0.32, 0.19, 0.17, 14), G], [zet(new THREE.ConeGeometry(0.13, 0.36, 9), 2.2, 0.24, 0, 0, 0, PI + 0.35), 0xff9a0a], [ei(1.86, 0.27, 0, 0.22, 0.07, 0.12, 10), 0xe88a0a], ...oog(1.7, 0.58, 0.24, 0.135, 0x15161a, 1.2),
    // haar staart: vijf witte pennen
    ...[-2, -1, 0, 1, 2].map((i) => { const g = vlak([[0.1, -0.13], [-1.3, -0.2], [-1.48, 0], [-1.3, 0.2], [0.1, 0.13]], 0.05); g.rotateY(-i * 0.2); g.translate(-1.05, 0.03 - Math.abs(i) * 0.02, 0); return [g, (x) => (x > -1.45 ? 0xd8c8ac : W)]; }),
    // poten: een pluizige broek, gele schenen en klauwen die je schouders vasthouden
    ...twee((s) => [[ei(-0.05, -0.52, s * 0.34, 0.34, 0.46, 0.28, 14), A], ...slurf([[-0.05, -0.85, s * 0.36, 0.12], [-0.06, -1.3, s * 0.42, 0.1], [-0.02, -1.74, s * 0.46, 0.1]], G), ...[-0.34, 0, 0.34].flatMap((a) => [...slurf([[-0.02, -1.74, s * 0.46, 0.09], [0.3, -1.76, s * (0.46 + a * 0.6), 0.08], [0.42, -1.98, s * (0.46 + a * 0.7), 0.06]], G), [kegel(0.055, 0.24, 0.43, -2.12, s * (0.46 + a * 0.72), PI, 0, -0.2, 6), 0x2a1a10]]), ...slurf([[-0.02, -1.74, s * 0.46, 0.09], [-0.28, -1.82, s * 0.46, 0.07], [-0.36, -2.02, s * 0.46, 0.05]], G)])];
  const veer = (x, z) => (Math.sin(z * 9) > 0.55 ? B : x > 0.35 ? B : x > -0.15 ? A : C);
  const binnen = [[vlak([[0.5, -0.1], [0.62, 0.9], [0.72, 1.9], [-0.7, 1.95], [-0.98, 1.72], [-0.78, 1.5], [-1.04, 1.26], [-0.8, 1.04], [-1.02, 0.8], [-0.76, 0.56], [-0.94, 0.3], [-0.6, -0.1]], 0.09), (x, y, z) => veer(x, z)], [ei(0.42, 0.03, 0.95, 0.2, 0.12, 1.05, 12), B]];
  const buiten = [[vlak([[0.72, -0.05], [0.66, 0.7], [0.4, 1.25], [-0.5, 1.0], [-0.92, 0.62], [-0.74, 0.44], [-0.98, 0.16], [-0.72, -0.05]], 0.08), (x, y, z) => veer(x - 0.05, z)], [ei(0.5, 0.03, 0.42, 0.18, 0.1, 0.62, 10), B], ...[0, 1, 2, 3, 4].map((i) => { const g = vlak([[-0.12, 0], [-0.16, 1.05 - i * 0.05], [0, 1.28 - i * 0.05], [0.15, 1.02 - i * 0.05], [0.12, 0]], 0.05); g.rotateY(-(-0.32 + i * 0.27)); g.translate(0.42 - i * 0.24, 0.01 * i, 0.98 - i * i * 0.045); return [g, (x, y, z) => (z > 1.55 - i * 0.1 ? 0x2e1c0e : i % 2 ? A : C)]; })];
  void bol; return { lijf, binnen, buiten };
}

export function arendBeeld({ THREE, W, scene, F, bankY, glow }) {
  const M = modellen(THREE), P3 = new THREE.Vector3(), { P, zet, inst } = baanhulp({ THREE, W, scene, F, bankY, P3 }), D = arend(THREE, M), NR = 8, nacht = W.night || W.licht === 'nacht', mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: nacht ? 0x2a2430 : 0x1a120a });
  const lijf = inst(M.lijm(D.lijf), mat, NR), bi = inst(M.lijm(D.binnen), mat, NR * 2), bu = inst(M.lijm(D.buiten), mat, NR * 2), al = [lijf, bi, bu], M0 = new THREE.Matrix4(), M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), M3 = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), S3 = new THREE.Vector3(), V = new THREE.Vector3(), st = new Map(), RA = {}; for (const m of al) { m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); }

  // de gouden ringen
  const ringen = W.arenden.flatMap((q) => q.ringen.map((o) => { railAt(q, o.s, RA); const p = zet(o.s, o.d, RA.h + 1.15).clone(); return { q, o, p, th: F.th, sl: F.sl, weg: 0 }; })), rg = inst(new THREE.TorusGeometry(1.85, 0.2, 12, 40), new THREE.MeshStandardMaterial({ color: 0xffc21a, metalness: 0.55, roughness: 0.28, emissive: 0xff9a00, emissiveIntensity: nacht ? 0.7 : 0.42 }), ringen.length), krans = inst(new THREE.TorusGeometry(1.85, 0.34, 8, 34), new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), ringen.length, false);
  const legRing = (i, t, volgende) => { const q = ringen[i], sc = q.weg ? Math.max(0, 1 - q.weg * 4) * (1 + q.weg * 3) : volgende ? 1.05 + 0.05 * Math.sin(t * 9) : 1; E.set(-Math.atan(q.sl) * 0.6, -q.th + Math.sin(t * 1.8 + i * 1.3) * 0.22, 0); Q.setFromEuler(E); M0.compose(V.copy(q.p).setY(q.p.y + Math.sin(t * 1.5 + i) * 0.12), Q, S3.setScalar(sc)); rg.setMatrixAt(i, M0); krans.setMatrixAt(i, M0); }; ringen.forEach((_, i) => legRing(i, 0, false));

  let n = 0; const vogel = (x, y, z, ry, rz, rx, slag, sc) => {
    if (n >= NR) return; E.set(rx, ry, rz); Q.setFromEuler(E); M0.compose(V.set(x, y, z), Q, S3.setScalar(sc)); lijf.setMatrixAt(n, M0);
    const a = 0.12 + Math.sin(slag) * 0.52, b = Math.sin(slag - 0.95) * 0.62 - 0.1; for (const k of [0, 1]) { M1.makeScale(1, 1, k ? -1 : 1).premultiply(M0); M2.makeRotationX(-a).setPosition(0.1, 0.2, k ? 0.42 : 0.42); M1.multiply(M2); bi.setMatrixAt(n * 2 + k, M1); M3.makeRotationX(-b).setPosition(0, 0, 1.88); M1.multiply(M3); bu.setMatrixAt(n * 2 + k, M1); } n++;
  };
  return (R, t, dt) => {
    const pl = R.player; n = 0;
    for (const r of R.racers) {
      if (r.path !== 0 || Math.abs(r.s - pl.s) > 170 || r.mode === 'finish') { st.delete(r); continue; }
      const q = W.arenden.find((z) => r.s > z.s0 - 52 && r.s < z.s1 + 90); if (!q) { st.delete(r); continue; } let v = st.get(r); if (!v || v.q !== q) st.set(r, v = { q, vast: 0, los: 0, slag: Math.random() * 6, k: (r.idx || r.id || 0) % 2 ? 1 : -1, hap: 0 });
      const vast = r.rail === q, eig = r === pl; P.at(r.s, F); const th = F.th, sl = F.sl, c = Math.cos(th), s = Math.sin(th);
      if (vast) { v.vast = 1; v.hap += dt; const klap = v.hap % 3.4 < 1.9 || r.vh > 2; v.slag += dt * (klap ? 9.5 : 2.2); const kan = (r.rol || 0) * PI * 2, de = r.d - Math.sin(kan) * 1.75, y = F.y + bankY(F, r.d) + Math.max(0, r.h) - (1 - Math.cos(kan)) * 1.75, ph = Math.atan2(r.vh || 0, Math.max(8, r.v)) - Math.atan(sl) - 0.1, bob = Math.sin(v.slag) * 0.12, sc = 1.12; v.x = F.x + c * de; v.y = y + HANG + bob; v.z = F.z + s * de; v.ry = -th + PI / 2; v.vx = s * r.v; v.vz = -c * r.v; v.vy = 0; vogel(v.x + s * 0.25, v.y, v.z - c * 0.25, v.ry - (r.vd || 0) * 0.02, ph, (r.vd || 0) * 0.07, v.slag, sc);
        if (eig && v.hap < 0.35 && Math.random() < dt * 60) glow(v.x + (Math.random() - 0.5) * 2, v.y - 0.4, v.z + (Math.random() - 0.5) * 2, v.vx * 0.8 + (Math.random() - 0.5) * 6, 1 + Math.random() * 3, v.vz * 0.8 + (Math.random() - 0.5) * 6, 1.2, 0.13, 0.12, Math.random() < 0.5 ? 0x9a6838 : 0xfffaf0, 1, 5, 2); }
      else if (v.vast) { v.los += dt; if (v.los > 2.6) { v.q = null; st.set(r, v); if (r.s > q.s1 + 80) st.delete(r); continue; } v.slag += dt * 10; v.vy += dt * 9; v.x += v.vx * dt * 1.02; v.z += v.vz * dt * 1.02; const zij = v.k * v.los * v.los * 3.4; v.y += (v.vy - v.vx * 0) * dt; vogel(v.x + c * zij, v.y, v.z + s * zij, v.ry - v.k * Math.min(0.9, v.los * 0.5), 0.35, -v.k * Math.min(0.6, v.los * 0.5), v.slag, 1.12 * Math.min(1, (2.6 - v.los) * 3)); }
      else if (r.s < q.s0 && r.mode === 'race') { const u = clamp((r.s - (q.s0 - 50)) / 50, 0, 1), w = ss(u); v.slag += dt * (u < 0.6 ? 8 : 4); const d = r.d + (1 - w) * v.k * 9, op = HANG + (1 - w) * 13 + Math.max(0, r.h), voor = (1 - w) * 15; vogel(F.x + c * d + s * voor, F.y + bankY(F, r.d) + op - voor * sl * 0.6, F.z + s * d - c * voor, -th + PI / 2 + v.k * (1 - w) * 0.7, -0.5 * (1 - w) * w * 4 - Math.atan(sl) - 0.1 * w, v.k * (1 - w) * 0.8, v.slag, 1.12); }
    }
    for (const m of al) { m.visible = n > 0; m.count = m === lijf ? n : n * 2; if (n) m.instanceMatrix.needsUpdate = true; }
    // ringen: de volgende klopt, een gepakte spat uit elkaar
    if (Math.abs(ringen[0].o.s - pl.s) < 460 || (pl.rail && pl.rail.ringen)) { ringen.forEach((g, i) => { if (pl.rail === g.q && pl.arPak === g.o && !g.weg) { g.weg = 0.001; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28, x = Math.cos(a) * 1.8, y = Math.sin(a) * 1.8; glow(g.p.x + Math.cos(g.th) * x, g.p.y + y, g.p.z + Math.sin(g.th) * x, Math.sin(g.th) * pl.v * 0.9 + Math.cos(g.th) * x * 3, y * 3, -Math.cos(g.th) * pl.v * 0.9 + Math.sin(g.th) * x * 3, 0.5, 0.3, 0.9, 0xffd84a, 1, 1, 2); } } if (g.weg) g.weg += dt; if (pl.s < g.q.s0 - 20) g.weg = 0; legRing(i, t, pl.rail === g.q && pl.arI === g.o.i); }); rg.instanceMatrix.needsUpdate = krans.instanceMatrix.needsUpdate = true; }
    void AREND;
  };
}
