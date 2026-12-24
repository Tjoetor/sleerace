// Wie er achter je aan zit in ronde 4, eerste helft (24 dec): de reuzenbel van de Nachtslalom, de boze zwaan van Molens, de grote draak, en mama ijsbeer.
// (De goudgolf van de Wonderlamp is de vloedgolf van de Stuwdam, maar dan van munten: zie 'golf' in jagers3d.js.)
// Zelfde afspraken als jagers10.js: `stand` zegt hoe ver hij in beeld is (0 = niet, 1 = naast en voor je), `naast` geeft de plek naast de piste, H.val telt op als je gepakt bent.
import { vormhulp } from './vormhulp.js';
import { DRAAK } from './dieren12.js';

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, frac = (x) => x - Math.floor(x), gok = (i, k = 0) => frac(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453), rnd = (a) => (Math.random() - 0.5) * 2 * a;
export const JAGER12 = ['koebel', 'boezwaan', 'vuurdraak', 'mamabeer'];
const wit = 0xffffff, zwart = 0x15161a;
// boze wenkbrauwen op een gezicht dat naar +x kijkt
const brauw = (THREE, M, s, x, y, z, L, r, k, schuin = 0.5) => [M.zet(new THREE.CapsuleGeometry(r, L, 4, 9), x, y, s * z, PI / 2 - s * schuin), k];

// ---------- de modellen staan los, zo kan stickers.mjs ze ook tekenen ----------
// een koebel van vijf meter: het midden op (0, 0, 0)
export function reuzenbel(THREE, M) {
  const V = vormhulp(THREE, M), { zet, bol } = M, { twee, ring } = V, prof = [[2.0, -2.3], [2.42, -2.3], [2.5, -2.06], [2.36, -1.76], [2.08, -0.8], [1.96, -0.2], [1.94, 0.16], [1.84, 0.86], [1.5, 1.42], [0.9, 1.74], [0, 1.82]].map(([a, b]) => new THREE.Vector2(a, b)), l = [];
  l.push([new THREE.LatheGeometry(prof, 34).scale(1, 1, 1.12), (x, y) => (y < -1.76 ? 0xffe08a : y > -0.2 && y < 0.16 ? 0xc8342a : y > -0.8 && y < 0.86 ? 0xe8a83a : 0xdc9a30)], [new THREE.CylinderGeometry(1.98, 1.98, 0.1, 28).scale(1, 1, 1.12).translate(0, -2.2, 0), 0x5a3410], [bol(0.72, 0, -2.1, 0, 1, 1, 1, 16), 0x7a4a1a], [ring(0.62, 0.2, 0, 2.05, 0, 0, PI / 2, 0, 20), 0x8a5a2a]);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; l.push([bol(0.17, Math.cos(a) * 1.98, -0.02, Math.sin(a) * 2.2, 1, 1, 1, 8), 0xffffff]); }
  l.push(...twee((s) => [[bol(0.42, 1.76, 0.86, s * 0.72, 0.5, 1.05, 1, 16), wit], [bol(0.2, 1.94, 0.8, s * 0.62, 0.5, 1.05, 1, 12), zwart], brauw(THREE, M, s, 1.86, 1.36, 0.68, 0.7, 0.13, 0x7a3a10, 0.42)]), [V.ei(2.12, -1.1, 0, 0.22, 0.42, 0.95, 18), 0x5a2408], ...[-0.55, -0.18, 0.18, 0.55].map((z) => [M.doos(0.16, 0.24, 0.3, 2.24 - Math.abs(z) * 0.2, -0.84, z), wit]));
  return l;
}
// moeder zwaan, vier meter hoog. deel: 'lijf', 'nek' (draait om zijn voet) of 'vlerk' (steekt uit naar +z)
export function zwaanboos(THREE, M, deel) {
  const V = vormhulp(THREE, M), { zet, bol, doos, rol } = M, { twee, ei, slurf, plaat } = V;
  if (deel === 'vlerk') { const l = []; for (let i = 0; i < 9; i++) { const u = i / 8, L = 3.3 - u * 1.5, a = -0.1 - u * 1.12; l.push([ei(0, 0, 0, L / 2, 0.07, 0.3, 12), i % 2 ? 0xe4ecf8 : wit]); const g = l[l.length - 1][0]; g.translate(L / 2, i * -0.018, 0); g.rotateY(-PI / 2 - a); g.translate(0.55 - u * 0.5, 0, 0.1); } l.push([ei(0.35, 0.06, 0.95, 0.42, 0.18, 1.0, 14), wit]); return l; }
  if (deel === 'nek') return [...slurf([[0, 0, 0, 0.42], [0.62, 0.62, 0, 0.32], [0.62, 1.4, 0, 0.26], [0.24, 2.0, 0, 0.25], [0.46, 2.6, 0, 0.29]], wit), [ei(0.72, 2.74, 0, 0.52, 0.4, 0.4, 18), wit], [ei(1.1, 2.7, 0, 0.24, 0.28, 0.32, 12), zwart], [bol(0.17, 1.2, 2.96, 0, 1, 1, 1, 10), zwart], [ei(1.56, 2.68, 0, 0.6, 0.11, 0.24, 14, -0.06), 0xff8a1a], [ei(1.48, 2.42, 0, 0.5, 0.08, 0.2, 12, -0.34), 0xe06a10], [ei(1.3, 2.54, 0, 0.4, 0.08, 0.14, 10, -0.2), 0xd83a4a], ...twee((s) => [[bol(0.15, 0.92, 2.94, s * 0.3, 0.7, 1, 0.8, 11), wit], [bol(0.075, 1.0, 2.94, s * 0.35, 0.7, 1, 0.8, 8), zwart], [zet(new THREE.CapsuleGeometry(0.055, 0.34, 4, 8), 0.98, 3.13, s * 0.29, PI / 2 - s * 0.55), zwart]])];
  const l = [[ei(0, 1.85, 0, 1.75, 1.05, 1.12, 24), wit], [ei(0.9, 1.75, 0, 1.0, 0.92, 0.95, 18), 0xf6f9ff], ...[-0.5, -0.25, 0, 0.25, 0.5].map((z, i) => [ei(-1.85, 2.36 - Math.abs(z) * 0.3, z * 0.9, 0.85, 0.12, 0.24, 10, -0.5 + Math.abs(z) * 0.2), i % 2 ? 0xe4ecf8 : wit])];
  l.push(...twee((s) => [[rol(0.13, 0.95, 0.1, 0.62, s * 0.5, 0, 0, 0, 0.13, 8), 0x2a2a34], ...[-0.3, 0, 0.3].map((a) => [zet(new THREE.CapsuleGeometry(0.09, 0.5, 3, 7), 0.42, 0.1, s * 0.5 + a * 0.75, 0, -a, PI / 2), 0x2a2a34]), [plaat([[0, 0], [0.72, 0.32], [0.72, -0.32]], 0.06, 0.06, 0.1, s * 0.5, PI / 2), 0x3a3a46]])); void doos; return l;
}
// de grote draak. deel: 'lijf' (met nek, kop en staart), 'in' (binnenste stuk van een vleugel) of 'uit' (het stuk voorbij de pols)
export function grotedraak(THREE, M, deel) {
  const V = vormhulp(THREE, M), { zet, bol } = M, { twee, ei, slurf, dun } = V, D = DRAAK;
  if (deel === 'in' || deel === 'uit') {
    const p = deel === 'in' ? [[0.35, 0], [1.0, 2.7], [-2.3, 2.7], [-2.5, 1.7], [-2.1, 0]] : [[1.0, 0], [0.55, 1.5], [-0.5, 4.3], [-1.35, 2.7], [-2.7, 3.1], [-2.5, 1.1], [-3.3, 0.5], [-2.3, 0]], g = new THREE.ShapeGeometry(new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, z)))); g.rotateX(PI / 2);
    const l = [[g, D.vlerk]]; if (deel === 'in') l.push(...dun([[0.35, 0, 0, 0.24], [1.0, 0, 2.7, 0.15]], D.lijf), ...dun([[0.3, 0, 0.1, 0.12], [-2.35, 0, 2.5, 0.05]], D.rug)); else l.push(...dun([[1.0, 0, 0, 0.15], [0.55, 0, 1.5, 0.1], [-0.5, 0, 4.3, 0.04]], D.lijf), ...dun([[1.0, 0, 0, 0.1], [-2.7, 0, 3.1, 0.035]], D.lijf), ...dun([[1.0, 0, 0, 0.09], [-3.3, 0, 0.5, 0.035]], D.lijf), [zet(new THREE.ConeGeometry(0.12, 0.6, 6), 1.3, 0, 0.05, 0, 0, -PI / 2), D.stekel]);
    return l;
  }
  const huid = (x, y, z) => (y < -0.38 ? D.buik : Math.sin(x * 3.1 + z * 2) * Math.sin(z * 4.3 + y * 3) > 0.62 ? D.vlek : D.lijf), l = [[ei(0.55, 0, 0, 1.6, 1.05, 1.1, 24), huid], [ei(-1.15, -0.05, 0, 1.35, 0.9, 0.95, 20), huid]];
  l.push(...slurf([[-1.9, 0, 0, 0.72], [-3.1, 0.12, 0, 0.52], [-4.5, 0.42, 0, 0.36], [-5.9, 0.34, 0, 0.22], [-7.2, -0.02, 0, 0.1]], D.lijf), [zet(new THREE.ConeGeometry(0.55, 1.2, 4), -7.7, -0.12, 0, 0, 0, PI / 2 + 0.2, 0.36, 1, 1), D.stekel], ...slurf([[1.5, 0.3, 0, 0.74], [2.45, 0.92, 0, 0.56], [3.1, 1.6, 0, 0.5], [3.5, 2.0, 0, 0.5]], D.lijf), ...slurf([[1.6, -0.05, 0, 0.56], [2.62, 0.62, 0, 0.42], [3.28, 1.32, 0, 0.36]], D.buik));
  // de kop
  const kop = M.drakenkop(D.lijf, D.rug, D.stekel, 0.5); for (const [g, k] of kop) { g.scale(1.25, 1.25, 1.25); g.translate(3.75, 2.2, 0); l.push([g, k]); }
  l.push(...twee((s) => [[bol(0.2, 4.28, 2.62, s * 0.46, 0.8, 0.9, 0.8, 12), 0xffe04a], [bol(0.1, 4.4, 2.62, s * 0.54, 0.6, 1.5, 0.6, 8), 0x3a0a08], ...slurf([[0.95, -0.6, s * 0.72, 0.36], [0.5, -1.25, s * 0.95, 0.24], [1.0, -1.6, s * 0.95, 0.17]], D.lijf), ...[-0.16, 0, 0.16].map((z) => [zet(new THREE.ConeGeometry(0.08, 0.4, 5), 1.26, -1.72, s * 0.95 + z, 0, 0, -2.2), D.stekel]), ...slurf([[-1.3, -0.45, s * 0.66, 0.5], [-1.0, -1.25, s * 0.98, 0.34], [-1.7, -1.7, s * 0.98, 0.2], [-1.35, -2.0, s * 0.98, 0.17]], D.lijf), ...[-0.18, 0, 0.18].map((z) => [zet(new THREE.ConeGeometry(0.09, 0.44, 5), -1.08, -2.12, s * 0.98 + z, 0, 0, -2.1), D.stekel])]));
  // de kam over nek, rug en staart
  for (const [x, y, r] of [[3.05, 2.32, 0.3], [2.5, 1.62, 0.34], [1.86, 1.16, 0.38], [1.1, 1.14, 0.44], [0.3, 1.16, 0.46], [-0.5, 1.0, 0.42], [-1.3, 0.94, 0.4], [-2.1, 0.76, 0.34], [-2.9, 0.68, 0.3], [-3.7, 0.72, 0.25], [-4.5, 0.82, 0.2], [-5.3, 0.7, 0.16]]) l.push([zet(new THREE.ConeGeometry(r, r * 2.5, 4), x, y + r * 0.6, 0, 0, 0, 0.5, 1, 1, 0.34), D.stekel]);
  return l;
}
// mama ijsbeer. deel: 'lijf', 'kop' (draait om de nek) of 'poot' (hangt aan de heup)
export function moederbeer(THREE, M, deel) {
  const V = vormhulp(THREE, M), { zet, bol } = M, { twee, ei, slurf } = V, a = 0xfaf4e6, b = 0xe6dcc6;
  if (deel === 'poot') return [...slurf([[0, 0.1, 0, 0.5], [0.05, -0.62, 0, 0.38], [0, -1.12, 0, 0.33]], a), [ei(0.14, -1.36, 0, 0.5, 0.2, 0.4, 14), a], ...[-0.2, 0, 0.2].map((z) => [zet(new THREE.ConeGeometry(0.06, 0.24, 5), 0.62, -1.4, z, 0, 0, -PI / 2 - 0.3), 0x3a3a46])];
  if (deel === 'kop') return [...slurf([[-0.3, -0.3, 0, 0.72], [0.35, 0.1, 0, 0.6]], a), [bol(0.7, 0.72, 0.36, 0, 1.05, 0.94, 1.02, 20), a], [ei(1.36, 0.22, 0, 0.5, 0.3, 0.36, 16), a], [bol(0.15, 1.82, 0.34, 0, 0.9, 0.8, 1.2, 10), zwart], [ei(1.2, -0.16, 0, 0.44, 0.13, 0.28, 14, -0.34), b], [ei(1.22, -0.04, 0, 0.36, 0.08, 0.2, 12, -0.26), 0xe0506a], ...twee((s) => [[bol(0.2, 0.42, 0.96, s * 0.5, 0.6, 1, 1, 12), a], [bol(0.12, 0.5, 0.97, s * 0.5, 0.5, 1, 1, 9), 0xd8a0a0], [bol(0.14, 1.2, 0.62, s * 0.36, 0.7, 1, 1, 12), zwart], [bol(0.045, 1.3, 0.68, s * 0.34, 1, 1, 1, 7), wit], [zet(new THREE.CapsuleGeometry(0.05, 0.26, 4, 8), 1.18, 0.86, s * 0.36, PI / 2 + s * 0.42), 0x8a7a5e], ...[1.5, 1.68].map((x) => [M.kegel(0.05, 0.16, x, -0.0, s * 0.18, PI, 0, 0, 5), wit])])];
  return [[ei(0, 2.0, 0, 1.75, 1.0, 1.05, 24), (x, y) => (y < 1.42 ? b : a)], [ei(0.95, 2.12, 0, 0.98, 0.98, 1.02, 20), a], [ei(-1.05, 1.98, 0, 0.95, 0.98, 1.02, 20), a], [bol(0.24, -1.98, 2.3, 0, 1, 1, 1, 10), a]];
}

export function jager12({ THREE, W, M, F, mat, inst, naast, stand, glow, scene, H }) {
  if (!JAGER12.includes(W.jager)) return null;
  const { lijm } = M, V3 = (v) => [v.x, v.y, v.z], fx = () => Math.sin(F.th), fz = () => -Math.cos(F.th), ruim = (voor) => 2.8 * Math.max(0, 1 - Math.abs(voor - 1.5) / 9);   // vlak naast je houdt hij afstand: anders hangt hij voor de camera
  const groep = (delen, sc, m = mat) => { const g = new THREE.Group(); g.visible = false; g.scale.setScalar(sc); g.rotation.order = 'YXZ'; scene.add(g); const uit = delen.map((d) => { if (!d) return null; const x = new THREE.Mesh(lijm(d), m); x.castShadow = true; x.frustumCulled = false; x.rotation.order = 'YXZ'; g.add(x); return x; }); return [g, uit]; };
  const licht = (e, o = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, emissive: e, ...o });

  // ---------- de reuzenbel: hij rolt kop over kont naast je mee, en bij elke klap galmt hij ----------
  if (W.jager === 'koebel') {
    const [g, [bel]] = groep([reuzenbel(THREE, M)], 1, licht(0x4a2c06)), NR = 4, golf = Array.from({ length: NR }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffe07a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, fog: false })); m.visible = false; m.frustumCulled = false; m.rotation.order = 'YXZ'; scene.add(m); return { m, t: 9 }; });
    let hoek = 0, klap = 0, nr = 0, st = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), aan = n > 0.02; g.visible = aan;
      if (aan) {
        const P = W.paths[pl.path], k = H.kant, voor = -20 + 42 * n + H.val * 6, uit = 2.6 - 3.0 * Math.min(1, n) - H.val * 5 + ruim(voor), x = V3(naast(P, pl.s + voor, k, uit, 1.6, 1.0)); hoek += (pl.v * 0.36 + 3) * dt * 0.62; const u = frac(hoek / PI), hop = 4 * u * (1 - u) * 1.9;
        g.position.set(x[0], x[1] + 2.5 + hop, x[2]); g.rotation.set(k * 0.12 * Math.sin(t * 2.3), -F.th + PI / 2 - k * 0.25, 0); bel.rotation.z = -hoek; const nu = Math.floor(hoek / PI);
        if (nu !== klap) { klap = nu; const q = golf[nr++ % NR]; q.t = 0; q.m.position.set(x[0], x[1] + 2.6, x[2]); q.m.rotation.set(0, -F.th - k * 0.3, 0); for (let i = 0; i < 8; i++) glow(x[0] + rnd(2.4), x[1] + 0.4, x[2] + rnd(2.4), fx() * pl.v * 0.8 + rnd(6), 2 + Math.random() * 4, fz() * pl.v * 0.8 + rnd(6), 0.6, 0.6, 2.1, 0xd8e8ff, 0.7, 4, 8); for (let i = 0; i < 5; i++) glow(x[0] + rnd(1.5), x[1] + 1, x[2] + rnd(1.5), fx() * pl.v * 0.8 + rnd(9), 4 + Math.random() * 7, fz() * pl.v * 0.8 + rnd(9), 0.45, 0.14, 0.05, 0xffe07a, 1, 1, 18, 0.05); }
        if ((st += dt) > 0.05) { st = 0; glow(x[0] + rnd(1.6), x[1] + 0.4, x[2] + rnd(1.6), fx() * pl.v * 0.76, 1.5, fz() * pl.v * 0.76, 0.4, 0.5, 1.6, 0xc8dcf8, 0.5, 4, 5); }
        for (const q of golf) if (q.t < 0.6) { q.m.position.x += fx() * pl.v * dt; q.m.position.z += fz() * pl.v * dt; }
      }
      for (const q of golf) { q.t += dt; const u = q.t / 0.6; q.m.visible = u < 1; if (u >= 1) continue; q.m.scale.setScalar(2.4 + u * 6.5); q.m.material.opacity = 0.75 * (1 - u) ** 1.4; }
    };
  }

  // ---------- de boze zwaan: ze rent met open vleugels naast je mee en hapt naar je kont ----------
  if (W.jager === 'boezwaan') {
    const [g, [, nek]] = groep([zwaanboos(THREE, M, 'lijf'), zwaanboos(THREE, M, 'nek')], 1.18), vl = [-1, 1].map((s) => { const q = new THREE.Group(), m = new THREE.Mesh(lijm(zwaanboos(THREE, M, 'vlerk')), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.castShadow = true; m.frustumCulled = false; m.scale.z = s; q.add(m); q.position.set(0.15, 2.35, s * 0.85); g.add(q); return { q, s }; }); nek.position.set(1.25, 2.1, 0); let st = 0, hap = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), aan = n > 0.02; g.visible = aan; if (!aan) return; const P = W.paths[pl.path], k = H.kant, voor = -18 + 39 * n + H.val * 3, uit = 1.9 - 2.4 * Math.min(1, n) - H.val * 6 + ruim(voor), x = V3(naast(P, pl.s + voor, k, uit, 1.4, 1.0)), f = t * 11, wip = Math.abs(Math.sin(f * 0.5)) * 0.7;
      g.position.set(x[0], x[1] + wip, x[2]); g.rotation.set(Math.sin(f * 0.5) * 0.07, -F.th + PI / 2 + k * 0.16, -Math.atan(F.sl) * 0.8 + Math.sin(f) * 0.03); for (const { q, s } of vl) q.rotation.x = -s * (0.42 + 0.78 * Math.sin(f)) ;
      hap = frac(t * 0.95); const b = hap < 0.55 ? 0.06 * Math.sin(t * 9) : hap < 0.68 ? 0.32 * ss((hap - 0.55) / 0.13) : hap < 0.74 ? 0.32 - 1.32 * (hap - 0.68) / 0.06 : -1.0 * (1 - ss((hap - 0.74) / 0.26)); nek.rotation.set(0, k * 0.5 * Math.max(0, -b), b);   // naar achteren, en dan: HAP
      if ((st += dt) > 0.07) { st = 0; for (let i = 0; i < 2; i++) glow(x[0] + rnd(2.4), x[1] + 1.4 + Math.random() * 2, x[2] + rnd(2.4), fx() * pl.v * 0.7 + rnd(4), 1 + Math.random() * 3, fz() * pl.v * 0.7 + rnd(4), 0.7, 0.2, 0.14, i ? 0xffffff : 0xe0ecff, 1, 2, 5, 0.04); }
    };
  }

  // ---------- de grote draak: hij vliegt boven de rand van de piste en spuwt vuur ----------
  if (W.jager === 'vuurdraak') {
    const [g] = groep([grotedraak(THREE, M, 'lijf')], 1.12, licht(0x3a0c08)), dm = licht(0x5a2408, { side: THREE.DoubleSide }), vl = [-1, 1].map((s) => { const q = new THREE.Group(), p = new THREE.Group(), maak = (d) => { const m = new THREE.Mesh(lijm(grotedraak(THREE, M, d)), dm); m.castShadow = true; m.frustumCulled = false; return m; }; q.add(maak('in')); p.position.z = 2.7; p.add(maak('uit')); q.add(p); const w = new THREE.Group(); w.scale.z = s; w.position.set(0.5, 0.72, s * 0.62); w.add(q); g.add(w); return { q, p }; }), bek = new THREE.Vector3(), weg = new THREE.Vector3(); let st = 0, sf = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), aan = n > 0.02; g.visible = aan; if (!aan) return; const P = W.paths[pl.path], k = H.kant, voor = -26 + 52 * n + H.val * 4, uit = 1.6 - 4.6 * Math.min(1, n) - H.val * 5 + ruim(voor) * 1.6, x = V3(naast(P, pl.s + voor, k, uit, 1.2, 1.0)), f = t * 6.2, hoog = 4.9 + 0.5 * Math.sin(f + 2) - Math.min(1, H.val) * 1.4;
      g.position.set(x[0], x[1] + hoog, x[2]); g.rotation.set(k * 0.16 + Math.sin(t * 1.1) * 0.1, -F.th + PI / 2 + k * 0.34, -Math.atan(F.sl) * 0.75 + Math.sin(f + 1.2) * 0.05); for (const { q, p } of vl) { q.rotation.x = -(0.1 + 0.62 * Math.sin(f)); p.rotation.x = -(0.55 * Math.sin(f - 0.9) - 0.1); }
      // vuur: in stoten, schuin naar de piste voor je uit
      const stoot = n > 0.45 && frac(t * 0.62) < 0.5; if ((sf += dt) > 0.028) { sf = 0; if (stoot || H.val > 0) { bek.set(5.6, 1.9, 0); g.updateMatrixWorld(); g.localToWorld(bek); weg.set(7.6, 0.6, 0); g.localToWorld(weg).sub(bek).normalize(); for (let i = 0; i < 2; i++) { const v = 15 + Math.random() * 6; glow(bek.x, bek.y, bek.z, weg.x * v + fx() * pl.v + rnd(1.6), weg.y * v - pl.v * F.sl + rnd(1.6), weg.z * v + fz() * pl.v + rnd(1.6), 0.5 + Math.random() * 0.16, 0.5, 2.6, i ? 0xffc23a : 0xff6a1a, 0.85, 3, -2); } } }
      if ((st += dt) > 0.12) { st = 0; for (const s of [-1, 1]) { bek.set(5.4, 2.6, s * 0.24); g.localToWorld(bek); glow(bek.x, bek.y, bek.z, fx() * pl.v * 0.8, 1.6, fz() * pl.v * 0.8, 0.5, 0.2, 0.8, 0xd8c8d0, 0.4, 4, -2); } }
    };
  }

  // ---------- mama ijsbeer: ze galoppeert naast je mee en roept haar jong. Heeft ze je, dan krijg je een knuffel ----------
  if (W.jager === 'mamabeer') {
    const wm = licht(0x3a3040), [g, [, kop]] = groep([moederbeer(THREE, M, 'lijf'), moederbeer(THREE, M, 'kop')], 1.12, wm), poot = [[1.15, 0.58], [1.15, -0.58], [-1.15, 0.58], [-1.15, -0.58]].map(([x, z], i) => { const m = new THREE.Mesh(lijm(moederbeer(THREE, M, 'poot')), wm); m.castShadow = true; m.frustumCulled = false; m.position.set(x, 1.52, z); g.add(m); return { m, f: i < 2 ? i * 0.5 : PI + (i - 2) * 0.5 }; }); kop.position.set(1.6, 2.45, 0);
    const hs = new THREE.Shape(); hs.moveTo(0, -0.5); hs.bezierCurveTo(-0.9, 0.1, -0.5, 0.75, 0, 0.3); hs.bezierCurveTo(0.5, 0.75, 0.9, 0.1, 0, -0.5); const hart = inst(new THREE.ExtrudeGeometry(hs, { depth: 0.14, bevelEnabled: false, curveSegments: 8 }), new THREE.MeshBasicMaterial({ color: 0xff6a9a, fog: false, side: THREE.DoubleSide }), 7, false), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(); let st = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), aan = n > 0.02; g.visible = aan; hart.visible = aan && H.val > 0; if (!aan) return; const P = W.paths[pl.path], k = H.kant, voor = -20 + 42 * n + H.val * 3.4, uit = 1.8 - 2.6 * Math.min(1, n) - H.val * 5 + ruim(voor), x = V3(naast(P, pl.s + voor, k, uit, 1.5, 1.0)), f = t * 9.5, wip = Math.max(0, Math.sin(f)) * 0.85;
      g.position.set(x[0], x[1] + wip, x[2]); g.rotation.set(0, -F.th + PI / 2 + k * 0.14, -Math.atan(F.sl) * 0.85 + Math.cos(f) * 0.17); for (const { m, f: a } of poot) m.rotation.z = Math.sin(f + a) * 0.95; kop.rotation.set(0, k * (0.35 + 0.2 * Math.sin(t * 2.2)), -Math.cos(f) * 0.14 + (frac(t * 0.5) < 0.42 ? 0.32 : 0));   // ze kijkt opzij, naar jou, en brult
      if ((st += dt) > 0.05) { st = 0; for (let i = 0; i < 2; i++) glow(x[0] + rnd(1.8), x[1] + 0.3, x[2] + rnd(1.8), fx() * pl.v * 0.72 + rnd(4), 1.5 + Math.random() * 3, fz() * pl.v * 0.72 + rnd(4), 0.5, 0.5, 1.7, 0xf4ecff, 0.7, 4, 7); }
      if (hart.visible) { for (let i = 0; i < 7; i++) { const u = frac(H.val * 0.6 + gok(i)); P.at(clamp(pl.s + 3.4, 1, P.len - 2), F); P3.set(F.x + Math.cos(F.th) * (pl.d + (gok(i, 1) - 0.5) * 5), F.y + 1.2 + u * 4.2, F.z + Math.sin(F.th) * (pl.d + (gok(i, 1) - 0.5) * 5)); E.set(0, -F.th, Math.sin(t * 4 + i) * 0.3); Q.setFromEuler(E); hart.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar((0.5 + gok(i, 2) * 0.5) * Math.min(1, u * 6, (1 - u) * 5) + 0.001))); } hart.instanceMatrix.needsUpdate = true; }
    };
  }
  return null;
}
