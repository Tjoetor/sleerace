// Wie er achter je aan zit op de pistes van stap 8 (23 dec) en niet gewoon meeloopt zoals de stier: het schip dat het ijs breekt, de zandworm, de vloedgolf en de kudde.
// (De reuzenkaas rolt zoals de reuzensteen, en het skelet rent zoals de T-rex: dieren3d.js.) De regels zijn die van de lawine in sim.js: pl.av = waar hij zit.
// Hij zit achter je, dus je zou hem niet zien. Daarom komt hij naast de piste mee tot in beeld: hoe dichter hij je op de hielen zit, hoe verder naar voren.
import { modellen } from './dieren3d.js';
import { DUIK } from './soorten8.js';
import { vormhulp } from './vormhulp.js';
import { spoorOp, inTunnel } from './spoor.js';
import { jager9 } from './jagers9.js';
import { jager10, JAGER10 } from './jagers10.js';

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, frac = (x) => x - Math.floor(x), gok = (i, k = 0) => frac(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453);
export const EIGENJAGER = new Set(['breker', 'worm', 'golf', 'kudde', 'zwerm', 'trein', 'nessie', 'krokodil', 'dozen', ...JAGER10]);

export function jagerBeeld({ THREE, W, scene, F, bankY, surface, glow }) {
  if (!EIGENJAGER.has(W.jager)) return null;
  const M = modellen(THREE), mat = new THREE.MeshLambertMaterial({ vertexColors: true }), M4 = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), NUL = new THREE.Matrix4().makeScale(0, 0, 0), S = {}, V = new THREE.Vector3();
  const inst = (geo, m2, n, schaduw = true) => { const m = new THREE.InstancedMesh(geo, m2, n); m.castShadow = schaduw; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < n; i++) m.setMatrixAt(i, NUL); m.visible = false; scene.add(m); return m; };
  // de plek naast de piste: `uit` meter buiten de rand aan kant k. y = de grond, maar nooit ver boven of onder de piste
  const naast = (P, s, k, uit, laag = 2.6, op = 1.6) => { P.at(clamp(s, 1, P.len - 2), F); const d = (k < 0 ? F.wl : F.wr) + k * uit, rand = F.y + bankY(F, k < 0 ? F.wl : F.wr); V.set(F.x + Math.cos(F.th) * d, rand, F.z + Math.sin(F.th) * d); surface(V.x, V.z, S); V.y = clamp(S.h, rand - laag, rand + op); return V; };
  // near: 0 = ver achter je, 1 = op je hielen. toon: om de negen tellen komt hij sowieso even in beeld
  let jt = 0, dicht = 0, kant = 1, val = 0; const stand = (pl, dt) => {
    const mis = pl.mode === 'crash' && pl.crashCause === 'lawine', aan = pl.av != null || mis; if (!aan) { jt = 0; dicht = 0; val = 0; return -1; }
    const u = (jt % 9) / 4.2; if (u < dt) kant = pl.d > 0 ? -1 : 1; jt += dt; val = mis ? val + dt : 0; const gap = pl.av != null ? pl.s - pl.av : 0, near = clamp(1 - (gap - 7) / 20, 0, 1), toon = u < 1 ? Math.sin(u * PI) ** 0.5 * 0.85 : 0, wil = mis ? 1.25 : Math.max(near, toon); dicht += (wil - dicht) * Math.min(1, dt * (wil > dicht ? 2.6 : 1.5)); return dicht;
  };

  // ---------- de ijsbreker: 34 meter rood staal, met ogen op de boeg ----------
  if (W.jager === 'breker') {
    const { lijm, zet, bol, doos, rol, kegel } = M, L0 = -24, L1 = 13, wit = 0xf6f8fb, rood = 0xd8322a, donker = 0x7a1a18, blauw = 0x1c3a5e;
    // de romp: doorsneden van achter naar voor; bovenaan steekt de boeg verder naar voren dan onderaan, zo duwt hij het ijs plat
    const NS = 18, HH = [[-1.5, 0.74, donker], [1.3, 0.84, donker], [1.34, 0.85, rood], [3.4, 0.93, rood], [5.3, 1, rood], [5.34, 1.01, wit], [6.3, 1.05, wit]], pos = [], kl = [], idx = [], K = new THREE.Color();
    const punt = (i, j, k) => { const u = i / NS, [h, b] = HH[j], voor = ss((u - 0.55) / 0.45), x = L0 + u * (L1 - L0 - (6.3 - h) * 1.05), w = 4.5 * b * (1 - Math.max(0, (u - 0.58) / 0.42) ** 2.3) * (0.82 + 0.18 * Math.min(1, u * 6)); return [x, h + voor * voor * 1.1 * Math.max(0, h) / 6.3, k * Math.max(0.02, w)]; };
    for (const k of [-1, 1]) { const b0 = pos.length / 3; for (let i = 0; i <= NS; i++) for (let j = 0; j < HH.length; j++) { pos.push(...punt(i, j, k)); K.setHex(HH[j][2]); kl.push(K.r, K.g, K.b); } const n = HH.length; for (let i = 0; i < NS; i++) for (let j = 0; j < n - 1; j++) { const a = b0 + i * n + j, c = a + n; if (k > 0) idx.push(a, c, a + 1, a + 1, c, c + 1); else idx.push(a, a + 1, c, a + 1, c + 1, c); } }
    { const b0 = pos.length / 3; for (let i = 0; i <= NS; i++) for (const k of [-1, 1]) { const p = punt(i, HH.length - 1, k); pos.push(p[0], p[1] - 0.35, p[2] * 0.97); K.setHex(0x9a6a3a); kl.push(K.r, K.g, K.b); } for (let i = 0; i < NS; i++) { const a = b0 + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const n = HH.length, c0 = pos.length / 3; for (let j = 0; j < n; j++) for (const k of [-1, 1]) { pos.push(...punt(0, j, k)); K.setHex(HH[j][2]); kl.push(K.r, K.g, K.b); } for (let j = 0; j < n - 1; j++) { const a = c0 + j * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const romp = new THREE.BufferGeometry(); romp.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); romp.setAttribute('color', new THREE.Float32BufferAttribute(kl, 3)); romp.setIndex(idx); romp.computeVertexNormals();
    const y = 6.0, d = [[doos(12, 3.0, 6.8, -11, y + 1.5, 0), wit], [doos(12.06, 0.7, 6.86, -11, y + 1.9, 0), blauw], [doos(8.4, 2.5, 6.0, -9.8, y + 4.2, 0), wit], [doos(8.46, 0.75, 6.06, -9.8, y + 4.6, 0), blauw], [doos(5.4, 2.4, 7.6, -7.6, y + 6.6, 0), wit], [doos(5.5, 1.0, 7.7, -7.6, y + 6.9, 0), blauw], [doos(6.0, 0.3, 8.2, -7.6, y + 7.9, 0), 0xff8a1f],
      [rol(1.25, 3.8, -13.2, y + 6.8, 0, 0, 0, 0.1, 1.1, 16), rood], [rol(1.2, 0.8, -13.35, y + 8.3, 0, 0, 0, 0.1, 1.12, 16), 0x1c2028], [rol(1.29, 0.6, -13.1, y + 6.9, 0, 0, 0, 0.1, 1.27, 16), wit], [rol(0.14, 6.5, -7.6, y + 11, 0), 0xdfe6ee], [rol(0.08, 3.4, -7.6, y + 12.6, 0, PI / 2), 0xdfe6ee], [bol(0.4, -7.6, y + 14.3, 0), 0xffe85a],
      // de kraan op het voordek, de reddingsboten en de reling
      [rol(0.5, 3.6, 1.2, y + 1.8, 0), 0xffc21a], [zet(new THREE.BoxGeometry(9.5, 0.6, 0.6), 5.0, y + 5.0, 0, 0, 0, 0.32), 0xffc21a], [doos(1.6, 1.5, 1.6, 1.2, y + 3.6, 0), 0xffc21a], [rol(0.06, 3.0, 9.3, y + 4.9, 0), 0x2a2f3a], ...[-1, 1].flatMap((k) => [[M.zet(new THREE.CapsuleGeometry(0.75, 2.6, 5, 12), -12.4, y + 3.9, k * 4.0, 0, 0, PI / 2), 0xff8a1f], [doos(3.6, 0.2, 1.2, -12.4, y + 4.1, k * 4.0), wit]])];
    // ogen op de boeg: boze wenkbrauwen, en een tandenrij van ijs. En twee ankers
    for (const k of [-1, 1]) { const w = (x) => 4.5 * (1 - Math.max(0, ((x - L0) / (L1 - L0) - 0.58) / 0.42) ** 2.3); const x = 5.2, z = k * (w(x) + 0.1), h = -k * 0.52; d.push([zet(new THREE.SphereGeometry(1.15, 18, 12), x, 4.4, z, 0, h, 0, 1, 1, 0.42), 0xffffff], [zet(new THREE.SphereGeometry(0.6, 14, 10), x + 0.45, 4.3, z + k * 0.28 - k * 0.2, 0, h, 0, 1, 1, 0.42), 0x15161a], [bol(0.2, x + 0.66, 4.62, z + k * 0.36, 1, 1, 0.6), 0xffffff], [zet(new THREE.CapsuleGeometry(0.26, 2.3, 4, 8), x + 0.1, 5.75, z, 0, h, PI / 2 - 0.34), donker], [doos(0.4, 1.7, 0.3, 1.0, 3.3, k * 4.55), 0x2a2f3a], [zet(new THREE.TorusGeometry(0.75, 0.18, 6, 14, PI), 1.0, 2.9, k * 4.6, 0, 0, PI), 0x2a2f3a]); }
    const schip = new THREE.Group(), m1 = new THREE.Mesh(romp, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), m2 = new THREE.Mesh(lijm(d), mat); for (const m of [m1, m2]) { m.castShadow = true; m.frustumCulled = false; schip.add(m); } schip.rotation.order = 'YXZ'; schip.visible = false; scene.add(schip);
    const NB = 34, blok = inst(M.lijm([[M.zet(new THREE.BoxGeometry(1.5, 0.5, 1.1), 0, 0, 0), 0xe8f7ff], [M.zet(new THREE.BoxGeometry(1.36, 0.3, 0.96), 0, -0.32, 0), 0x6ac4ea]]), mat, NB); let spat = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt); schip.visible = blok.visible = n > 0.02; if (!schip.visible) return;
      const P = W.paths[pl.path], voor = -34 + 72 * n + (val ? val * 16 : 0), s = pl.s + voor - L1, uit = 7.4 - 3.2 * Math.min(1, n) - (val ? val * 5 : 0); naast(P, s, kant, uit, 3.4, 0.4); const th = F.th, sl = F.sl, y = V.y - 1.7; schip.position.set(V.x, y + Math.sin(t * 2.2) * 0.22, V.z); schip.rotation.set(Math.sin(t * 1.7) * 0.03, -th + PI / 2, -Math.atan(sl) * 0.9 + Math.sin(t * 2.2 + 1) * 0.022);
      // brokken ijs vliegen aan weerszijden van de boeg weg
      const c = Math.cos(th), sn = Math.sin(th); for (let i = 0; i < NB; i++) { const u = frac(t * 0.85 + gok(i)), k2 = i % 2 ? 1 : -1, x = 9 - gok(i, 2) * 9 - u * 5, z = k2 * (2.6 + (9 - x) * 0.25 + u * (2.5 + gok(i, 3) * 3)), h = 1.6 + u * (7 + gok(i, 4) * 6) - u * u * (10 + gok(i, 4) * 6); P3.set(schip.position.x + sn * x + c * z, y + h - x * sl * 0.9, schip.position.z - c * x + sn * z); E.set(u * 6 + i, i, u * 5); Q.setFromEuler(E); blok.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar((0.55 + gok(i, 5) * 1.1) * Math.min(1, u * 8, (1 - u) * 5)))); } blok.instanceMatrix.needsUpdate = true;
      if ((spat += dt) > 0.05) { spat = 0; for (const k2 of [-1, 1]) glow(schip.position.x + sn * 9 + c * k2 * 2.4, y + 2 - 9 * sl * 0.9, schip.position.z - c * 9 + sn * k2 * 2.4, c * k2 * 5 + sn * 6, 4 + Math.random() * 3, sn * k2 * 5 - c * 6, 0.8, 0.7, 2.6, 0xf2fbff, 0.7, 4, 8); }
    };
  }

  // ---------- de zandworm: springt naast de piste uit het zand, over je heen gebogen, en duikt er weer in ----------
  if (W.jager === 'worm') {
    const K = 1.75, w = [0, 1].map(() => { const m = new THREE.Mesh(M.worm(), mat); m.castShadow = true; m.frustumCulled = false; m.visible = false; m.rotation.order = 'YXZ'; scene.add(m); return { m, u: 9, x: 0, y: 0, z: 0, th: 0, sl: 0 }; }), stof = (q, v) => { const a = v ? 1 : -1, R2 = DUIK.R * K, x = q.x + Math.sin(q.th) * a * R2, z = q.z - Math.cos(q.th) * a * R2, y = q.y - q.sl * a * R2; for (let i = 0; i < 5; i++) glow(x + (Math.random() - 0.5) * 3, y + 0.4, z + (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 9, 4 + Math.random() * 6, (Math.random() - 0.5) * 9, 0.9, 0.9, 3.2, 0xe8b46a, 0.75, 4, 9); };
    let wacht = 0, nr = 0, st = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt); wacht -= dt; st += dt; const T0 = 2.3;
      if (n > 0 && wacht <= 0) { const q = w[nr++ % 2], P = W.paths[pl.path], k = nr % 2 ? 1 : -1, s = pl.s + (val ? 3 : pl.v * 0.95 + 5); wacht = val ? 9 : 3.1 - 1.4 * Math.min(1, n); if (val) { P.at(s, F); V.set(F.x + Math.cos(F.th) * pl.d, F.y + bankY(F, pl.d), F.z + Math.sin(F.th) * pl.d); } else naast(P, s, k, 4.6 - 1.4 * Math.min(1, n)); Object.assign(q, { u: 0, x: V.x, y: V.y - 0.6, z: V.z, th: F.th, sl: F.sl }); }
      for (const q of w) { q.u += dt / T0; q.m.visible = q.u < 1; if (q.u >= 1) continue; const h = PI * (1 - q.u / 0.56), a = -Math.atan(q.sl); q.m.position.set(q.x, q.y, q.z); q.m.rotation.set(0, -q.th + PI / 2, h + a); q.m.scale.setScalar(K); if (st > 0.045) { if (q.u < 0.5) stof(q, 0); if (q.u > 0.5 && q.u < 0.97) stof(q, 1); } } if (st > 0.045) st = 0;
    };
  }

  // ---------- de vloedgolf: twee armen water die langs de piste naar voren lopen en naar je toe krullen ----------
  if (W.jager === 'golf') {
    const N = 42, PROF = [[14, -0.4], [10.5, 0.14], [7.6, 0.45], [5.2, 0.74], [3.4, 0.94], [2.0, 1.03], [0.9, 1.01], [0.15, 0.9], [-0.1, 0.76], [0.35, 0.58], [1.0, 0.38], [1.6, 0.18], [1.9, -0.02]], NP = PROF.length, pos = new Float32Array(2 * (N + 1) * NP * 3), uv = [], idx = [];   // [zo ver buiten de rand, hoogte], van buiten over de kop naar de piste
    for (const z of [0, 1]) { const b0 = z * (N + 1) * NP; for (let i = 0; i <= N; i++) for (let j = 0; j < NP; j++) uv.push(i / 5, j / (NP - 1)); for (let i = 0; i < N; i++) for (let j = 0; j < NP - 1; j++) { const a = b0 + i * NP + j, c = a + NP; idx.push(a, c, a + 1, a + 1, c, c + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    // water als in een tekenfilm: donker aan de voet, licht waar de zon erdoor valt, een dikke rand schuim op de kop en strepen die naar boven gezogen worden
    const doek = document.createElement('canvas'); doek.width = 256; doek.height = 512; { const q = doek.getContext('2d'), z = q.createLinearGradient(0, 512, 0, 0); for (const [u, k] of [[0, '#0f4f86'], [0.22, '#1a78b4'], [0.38, '#36b6dc'], [0.44, '#e8fbff'], [0.56, '#ffffff'], [0.62, '#bff2fb'], [0.68, '#4cc8e4'], [0.86, '#1f8cc4'], [0.95, '#d8f6ff'], [1, '#ffffff']]) z.addColorStop(u, k); q.fillStyle = z; q.fillRect(0, 0, 256, 512); for (let i = 0; i < 70; i++) { const x = gok(i) * 256, b = 2 + gok(i, 1) * 7, onder = i % 2, y0 = onder ? 300 + gok(i, 2) * 90 : 26 + gok(i, 2) * 60, L = 50 + gok(i, 3) * 90; q.fillStyle = i % 3 ? 'rgba(255,255,255,0.4)' : 'rgba(10,70,130,0.3)'; for (const o of [-256, 0, 256]) { q.beginPath(); q.ellipse(x + o, y0 + L / 2, b, L / 2, 0, 0, 7); q.fill(); } } q.fillStyle = '#ffffff'; for (let i = 0; i < 46; i++) for (const o of [-256, 0, 256]) { q.beginPath(); q.arc(gok(i, 5) * 256 + o, (i % 2 ? 214 : 292) + (gok(i, 6) - 0.5) * 34, 8 + gok(i, 7) * 17, 0, 7); q.fill(); } }
    const water = new THREE.CanvasTexture(doek); water.colorSpace = THREE.SRGBColorSpace; water.wrapS = THREE.RepeatWrapping; water.anisotropy = 4;
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: water, side: THREE.DoubleSide, emissive: 0x1a4a62 })); m.frustumCulled = false; m.visible = false; scene.add(m);
    const NS = 56, schuim = inst(new THREE.SphereGeometry(1, 9, 7), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x6a8a9a }), NS, false); let st = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt); m.visible = schuim.visible = n > 0.02; if (!m.visible) return; const P = W.paths[pl.path], top = -10 + 70 * n + val * 40, L = 84; let o = 0, si = 0;
      const H = (x, k, s) => (8.2 + val * 5) * ss(x / 34) * (1 + 0.1 * Math.sin(s * 0.42 - t * 5 + k) + 0.05 * Math.sin(s * 1.1 + t * 7));
      for (const k of [-1, 1]) for (let i = 0; i <= N; i++) {
        const x = i / N * L, s = clamp(pl.s + top - x, 1, P.len - 2), h = H(x, k, s); water.offset.x = t * 0.7; const dc = 1.8 * (1 - ss(x / 30)) - val * 6; P.at(s, F); const rand = k < 0 ? F.wl : F.wr, c = Math.cos(F.th), sn = Math.sin(F.th), y0 = F.y + bankY(F, rand);
        for (const [a, b] of PROF) { const d = rand + k * (a + dc + 0.35 * Math.sin(s * 0.7 + t * 4 + b * 3)); pos[o++] = F.x + c * d; pos[o++] = y0 + b * h - 0.25; pos[o++] = F.z + sn * d; }
        if (si < NS && i % 1 === 0) { const d = rand + k * (1.4 + dc + Math.sin(t * 6 + i) * 0.3), q = (0.25 + 0.16 * Math.sin(t * 9 + i * 2.4)) * Math.min(1, h / 2.5) * (1 + (i % 3) * 0.55); P3.set(F.x + c * d, y0 + h * 1.0 - 0.2 + Math.sin(t * 8 + i * 1.7) * 0.2, F.z + sn * d); Q.identity(); schuim.setMatrixAt(si++, M4.compose(P3, Q, S3.setScalar(Math.max(0.01, q * 1.7)))); }
      }
      g.attributes.position.needsUpdate = true; g.computeVertexNormals(); schuim.instanceMatrix.needsUpdate = true;
      if ((st += dt) > 0.06) { st = 0; for (const k of [-1, 1]) { const x = 4 + Math.random() * 22, s = pl.s + top - x; naast(P, s, k, 1.2); glow(V.x, V.y + H(x, k, s), V.z, -Math.cos(F.th) * k * 3 + Math.sin(F.th) * 14, 1 + Math.random() * 3, -Math.sin(F.th) * k * 3 - Math.cos(F.th) * 14, 0.7, 0.35, 1.3, 0xeaffff, 0.7, 4, 12); } }
    };
  }

  // ---------- de kudde: zebra's, struisvogels, neushoorns en olifanten langs beide kanten, in een wolk van stof ----------
  if (W.jager === 'kudde') {
    const SRT = [['zebra', 7, 1.12, 9], ['struisvogel', 5, 1.05, 11], ['neushoorn', 4, 1.15, 7.5], ['olifant', 4, 1.0, 5]], leden = SRT.map(([srt, aantal, maat, g]) => ({ m: inst(M[srt](), mat, aantal), aantal, maat, g })), l = []; let nr = 0;
    leden.forEach((q, qi) => { for (let i = 0; i < q.aantal; i++, nr++) l.push({ q, i, k: nr % 2 ? 1 : -1, x: (nr * 5.3) % 34 - 12, uit: [2.0, 1.6, 3.2, 5.2][qi] + gok(nr) * 2.2 + (nr % 3) * 1.1, f: gok(nr, 2) * 6 }); }); let st = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), op = n > 0.02; for (const q of leden) q.m.visible = op; if (!op) return; const P = W.paths[pl.path], top = -26 + 50 * n + val * 12;
      l.forEach(({ q, i, k, x, uit, f }) => { const s = pl.s + top + x + Math.sin(t * 0.7 + f) * 2, g = t * q.g + f; naast(P, s, k, Math.max(0.9, uit - Math.max(0, n - 0.6) * 1.6 - val * 3)); P3.set(V.x, V.y + Math.abs(Math.sin(g)) * 0.4 * q.maat, V.z); E.set(0, -F.th + PI / 2, Math.sin(g * 2) * 0.09 - Math.atan(F.sl)); Q.setFromEuler(E); q.m.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar(q.maat))); if (st > 0.05 && Math.random() < 0.16 && s < pl.s + 26) glow(V.x, V.y + 0.3, V.z, (Math.random() - 0.5) * 3, 1.5 + Math.random() * 2, (Math.random() - 0.5) * 3, 1.1, 0.7, 3.0, 0xe0b070, 0.5, 4, 1); });
      st = st > 0.05 ? 0 : st + dt; for (const q of leden) q.m.instanceMatrix.needsUpdate = true;
    };
  }
  // ---------- de zwerm: tachtig boze bijen die langs allebei de kanten om elkaar heen draaien; pakken ze je, dan draaien ze een paar tellen rond je hoofd ----------
  if (W.jager === 'zwerm') {
    const NB = 80, lijf = inst(M.bij(), mat, NB, false), vl = inst(M.bijvleugel(), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false, emissive: 0x4a5a5a }), NB, false), wit = new THREE.Vector3(), l = Array.from({ length: NB }, (_, i) => ({ k: i % 2 ? 1 : -1, x: -Math.pow(gok(i, 1), 1.3) * 40, r: 0.7 + gok(i, 2) * 2.7, a: gok(i, 3) * 6.3, w: (2.2 + gok(i, 4) * 2.6) * (i % 3 ? 1 : -1), m: 0.62 + gok(i, 5) * 0.5 })); vl.renderOrder = 2; let st = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), op = n > 0.02; lijf.visible = vl.visible = op; if (!op) return; const P = W.paths[pl.path], top = -24 + 48 * n + val * 6, om = val ? Math.min(1, val * 1.8) : 0; if (om) { P.at(pl.s, F); wit.set(F.x + Math.cos(F.th) * pl.d, F.y + bankY(F, pl.d) + 1.5 + (pl.h || 0), F.z + Math.sin(F.th) * pl.d); }
      l.forEach((q, i) => {
        const a = q.a + t * q.w, s = pl.s + top + q.x + Math.sin(t * 1.3 + q.a) * 2.5; naast(P, s, q.k, 2.7 - Math.max(0, n - 0.6) * 1.8, 2.2, 1.4); const z = Math.cos(a) * q.r; P3.set(V.x + Math.cos(F.th) * z, V.y + 2.5 + Math.sin(a) * q.r * 0.72 + Math.sin(t * 9 + i) * 0.12, V.z + Math.sin(F.th) * z); let ry = -F.th + PI / 2 - Math.sin(a) * 0.45 * Math.sign(q.w);
        if (om) { const b = a * 1.7, R2 = 1.0 + q.r * 0.75; V.set(wit.x + Math.cos(b) * R2, wit.y + Math.sin(b * 1.7 + i) * 1.5, wit.z + Math.sin(b) * R2); P3.lerp(V, om); ry += (-b - PI / 2 - ry) * om; }
        E.set(0, ry, Math.sin(t * 3 + i) * 0.16 - Math.atan(F.sl) * 0.6 * (1 - om)); Q.setFromEuler(E); lijf.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar(q.m))); S3.y = q.m * (0.35 + 0.65 * Math.abs(Math.sin(t * 46 + i * 1.9))); vl.setMatrixAt(i, M4.compose(P3, Q, S3)); if (st > 0.09 && i % 9 === Math.floor(t * 9) % 9) glow(P3.x, P3.y, P3.z, 0, -0.6, 0, 0.7, 0.12, 0.3, 0xffe27a, 0.6, 2, 1);
      });
      st = st > 0.09 ? 0 : st + dt; lijf.instanceMatrix.needsUpdate = vl.instanceMatrix.needsUpdate = true;
    };
  }

  // ---------- de trein: hij heeft zijn eigen spoor naast de piste (spoor.js). In de tunnel zie je enkel het licht van zijn lamp en de stoom ----------
  if (W.jager === 'trein') {
    const V3 = vormhulp(THREE, M), D = locomotief(THREE, M, V3), maak = (l) => { const m = new THREE.Mesh(M.lijm(l), mat); m.castShadow = true; m.frustumCulled = false; m.rotation.order = 'YXZ'; m.visible = false; scene.add(m); return m; }, lok = maak(D.lok), bak = [maak(D.tender), maak(D.wagon)], lamp = new THREE.Mesh(M.lijm(D.licht), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); lok.add(lamp);
    const kegel = new THREE.ConeGeometry(3.4, 34, 20, 4, true); kegel.translate(0, -17, 0); kegel.rotateZ(PI / 2 + 0.07); kegel.translate(7.6, 2.9, 0); { const p = kegel.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const u = clamp((p.getX(i) - 7.6) / 34, 0, 1), q = 0.13 * (1 - u) * Math.min(1, 0.35 + u * 4); c.push(q, q * 0.86, q * 0.55); } kegel.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); } const straal = new THREE.Mesh(kegel, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); straal.renderOrder = 4; straal.frustumCulled = false; lok.add(straal);
    const groot = [-3.7, -1.3, 1.1].flatMap((x) => [-1, 1].map((k) => [x, 1.02, k * 1.5, 1.02])), klein = [4.1, 5.7].flatMap((x) => [-1, 1].map((k) => [x, 0.55, k * 1.4, 0.55])), wielen = [...groot, ...klein], wm = new THREE.InstancedMesh(M.lijm(D.wiel), mat, wielen.length), stang = [-1, 1].map((k) => { const m = new THREE.Mesh(M.lijm([[M.doos(5.4, 0.2, 0.12, 0, 0, 0), 0xdfe6ee], ...[-2.4, 0, 2.4].map((x) => [M.rol(0.2, 0.18, x, 0, 0, PI / 2), 0xffc928])]), mat); m.userData.k = k; lok.add(m); return m; }); wm.frustumCulled = false; lok.add(wm);
    // het licht op de piste voor je: een strook die de baan volgt
    const NL = 14, lg = new THREE.BufferGeometry(), lp = new Float32Array(NL * 2 * 3), lu = [], li = []; for (let i = 0; i < NL; i++) { lu.push(0, i / (NL - 1), 1, i / (NL - 1)); if (i) { const a = i * 2; li.push(a - 2, a - 1, a, a, a - 1, a + 1); } } lg.setAttribute('position', new THREE.BufferAttribute(lp, 3).setUsage(THREE.DynamicDrawUsage)); lg.setAttribute('uv', new THREE.Float32BufferAttribute(lu, 2)); lg.setIndex(li);
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; { const g = c.getContext('2d'), z = g.createRadialGradient(32, 78, 4, 32, 70, 60); z.addColorStop(0, 'rgba(255,240,200,1)'); z.addColorStop(0.45, 'rgba(255,214,130,0.55)'); z.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = z; g.scale(0.5, 1); g.translate(32, 0); g.fillRect(-32, 0, 128, 128); } const plek = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 })); plek.frustumCulled = false; plek.visible = false; plek.renderOrder = 2; scene.add(plek);
    const A = [0, 0, 0], B2 = [0, 0, 0], zetOp = (m, s) => { spoorOp(W, F, bankY, s, 0, 0.42, A); const th = F.th, sl = F.sl; m.position.set(A[0], A[1], A[2]); m.rotation.set(0, -th + PI / 2, -Math.atan(sl)); m.visible = !inTunnel(W, s, 7); return th; }; let st = 0, rol = 0;
    return (R, t, dt) => {
      const pl = R.player, n = stand(pl, dt), op = n > 0.02; for (const m of [lok, ...bak]) m.visible = op; plek.visible = op; if (!op) return; rol += dt * pl.v * 0.95; const s = pl.s - 20 + 54 * n + val * 34, th = zetOp(lok, s - 7 + Math.sin(t * 1.3) * 0.4); lok.position.y += Math.abs(Math.sin(rol * 0.9)) * 0.07; const sl = F.sl, ry = lok.rotation.y; zetOp(bak[0], s - 19); zetOp(bak[1], s - 29.6); void th;
      // wielen en drijfstangen
      wielen.forEach(([x, y, z, r], i) => { E.set(0, 0, -rol / r); Q.setFromEuler(E); wm.setMatrixAt(i, M4.compose(P3.set(x, y, z), Q, S3.setScalar(r))); }); wm.instanceMatrix.needsUpdate = true; for (const m of stang) { const a = -rol / 1.02 + (m.userData.k > 0 ? PI / 2 : 0); m.position.set(-1.3 + Math.cos(a) * 0.5, 1.02 + Math.sin(a) * 0.5, m.userData.k * 1.68); }
      // het licht voor je uit, en het flikkert mee met de rails
      { const sterk = Math.min(1, n * 1.2) * (0.72 + 0.12 * Math.sin(t * 23)); plek.material.color.setRGB(sterk, sterk * 0.9, sterk * 0.62); const P = W.paths[pl.path]; for (let i = 0; i < NL; i++) { P.at(clamp(pl.s - 3 + i * 2.3, 1, P.len - 2), F); const mid = pl.d * 0.7 + (F.wr - 1.5 - pl.d * 0.7) * Math.max(0, 1 - i / 7) * 0.35, hb = 1.6 + i * 0.3; for (const k of [0, 1]) { const d = clamp(mid + (k ? hb : -hb), F.wl, F.wr), o = (i * 2 + k) * 3; lp[o] = F.x + Math.cos(F.th) * d; lp[o + 1] = F.y + bankY(F, d) + 0.07; lp[o + 2] = F.z + Math.sin(F.th) * d; } } lg.attributes.position.needsUpdate = true; }
      // stoom: uit de schoorsteen, en onderaan aan weerszijden. In de tunnel waait ze langs je heen
      if ((st += dt) > 0.045) { st = 0; const c2 = Math.cos(ry), s2 = Math.sin(ry), v = pl.v * 0.55; if (lok.visible) { const x = 5.2, y = 8.0, px = lok.position.x + c2 * x, pz = lok.position.z - s2 * x, py = lok.position.y + y - x * sl * 0.9; for (let i = 0; i < 2; i++) glow(px + (Math.random() - 0.5) * 0.8, py + i * 0.5, pz + (Math.random() - 0.5) * 0.8, c2 * v * (0.8 + Math.random() * 0.3) + (Math.random() - 0.5) * 3, 5 + Math.random() * 4, -s2 * v * (0.8 + Math.random() * 0.3) + (Math.random() - 0.5) * 3, 1.3 + Math.random() * 0.5, 1.5, 6.5, i ? 0xfff4ea : 0xe4d6d0, 0.5, 4, -1); if (Math.random() < 0.5) { const k = Math.random() < 0.5 ? -1 : 1; glow(lok.position.x + c2 * 4.4 + s2 * k * 2, lok.position.y + 0.8 - 4.4 * sl * 0.9, lok.position.z - s2 * 4.4 + c2 * k * 2, c2 * v + s2 * k * 5, 0.8, -s2 * v + c2 * k * 5, 0.8, 0.5, 2.4, 0xffffff, 0.6, 2, 0); } }
        else { const P = W.paths[pl.path], k = Math.random() < 0.5 ? -1 : 1; P.at(clamp(pl.s - 4, 1, P.len - 2), F); const d = k * (3.5 + Math.random() * 3); glow(F.x + Math.cos(F.th) * d, F.y + 1.5 + Math.random() * 4, F.z + Math.sin(F.th) * d, Math.sin(F.th) * pl.v * 1.35, 0.6, -Math.cos(F.th) * pl.v * 1.35, 1.1, 0.8, 3.4, 0xf0e8e0, 0.55, 2, 0); } } void B2;
    };
  }

  naast.V = V; const los = { THREE, W, M, F, mat, inst, naast, stand, glow, scene, H: { get val() { return val; }, get kant() { return kant; } } }; return jager10(los) || jager9(los);
}

// de locomotief van de Westerntrein, met een gezicht op zijn ketel en een koevanger als gebit. Kijkt naar +x, y = 0 op de rails
export function locomotief(THREE, M, V) {
  const { rol, doos, bol, zet, kegel } = M, { slurf, kom, ring, twee } = V, KETEL = 0x2c3345, NACHT = 0x191e2b, GOUD = 0xffc02e, ROOD = 0xd8322a, GROEN = 0x24804e, WIT = 0xffffff, X = (r, L, x, y, k, n = 22) => [rol(r, L, x, y, 0, 0, 0, PI / 2, r, n), k];
  const lok = [[doos(13.2, 0.55, 2.7, 0, 1.6, 0), ROOD], [doos(0.5, 1.0, 3.7, 6.7, 1.55, 0), ROOD], X(1.55, 8.4, 1.4, 3.2, KETEL), ...[-2.2, 0.3, 2.8].map((x) => X(1.62, 0.24, x, 3.2, GOUD)), X(1.66, 1.9, 6.0, 3.2, NACHT), X(1.7, 0.28, 5.0, 3.2, GOUD), [rol(1.46, 0.3, 7.05, 3.2, 0, 0, 0, PI / 2, 1.46, 26), 0x4a5570], [ring(1.46, 0.13, 7.18, 3.2, 0, 0, PI / 2, 0, 26), GOUD],
    // het gezicht: boze ogen, dikke wenkbrauwen, de lamp als neus
    ...twee((k) => [[zet(new THREE.SphereGeometry(0.56, 16, 12), 7.2, 3.72, k * 0.62, 0, 0, 0, 0.45, 1.05, 1), WIT], [zet(new THREE.SphereGeometry(0.28, 12, 10), 7.42, 3.66, k * 0.5, 0, 0, 0, 0.4, 1.1, 1), 0x15161a], [bol(0.09, 7.54, 3.8, k * 0.42, 0.5, 1, 1, 7), WIT], [zet(new THREE.CapsuleGeometry(0.17, 1.0, 4, 8), 7.34, 4.4, k * 0.66, PI / 2 + k * 0.42), ROOD]]), [rol(0.5, 0.5, 7.3, 2.72, 0, 0, 0, PI / 2, 0.5, 18), GOUD],
    // de koevanger
    ...[-4, -3, -2, -1, 0, 1, 2, 3, 4].flatMap((i) => slurf([[6.95, 1.75, i * 0.33, 0.1], [8.75 - Math.abs(i) * 0.34, 0.28, i * 0.44, 0.12]], i % 2 ? 0xfff2e0 : ROOD)), ...twee((k) => slurf([[8.85, 0.26, 0, 0.13], [7.3, 0.26, k * 1.86, 0.13], [6.9, 0.3, k * 1.86, 0.13]], ROOD)),
    // schoorsteen, bel, stoomkoepel
    [kom([[0.52, 0], [0.5, 1.2], [1.42, 2.5], [1.15, 3.1], [0.66, 3.4], [0.5, 3.4], [0.4, 2.4]], 5.2, 4.5, 0, 1, 1, 20), NACHT], [ring(1.38, 0.13, 5.2, 7.0, 0, PI / 2, 0, 0, 22), ROOD], [ring(0.55, 0.1, 5.2, 4.95, 0, PI / 2, 0, 0, 18), GOUD], [rol(0.72, 0.9, 1.4, 5.0, 0, 0, 0, 0, 0.72, 16), GOUD], [bol(0.72, 1.4, 5.45, 0, 1, 0.8, 1, 14), GOUD], ...twee((k) => [[rol(0.07, 1.3, 3.4, 5.2, k * 0.42), 0xb8c4d2]]), [kom([[0.42, 0], [0.34, 0.2], [0.24, 0.55], [0.02, 0.66]], 3.4, 4.95, 0, 1, 1, 14), GOUD],
    // de cabine met verlichte ramen, en de machinist die uit het raam hangt
    [doos(3.9, 3.5, 3.6, -4.5, 3.6, 0), GROEN], [doos(3.96, 0.24, 3.66, -4.5, 2.5, 0), GOUD], [doos(4.9, 0.3, 4.3, -4.5, 5.5, 0), ROOD], [zet(new THREE.CylinderGeometry(3.2, 3.2, 4.7, 18, 1, false, -0.62, 1.24), -4.5, 3.12, 0, 0, 0, PI / 2, 1, 1, 1), ROOD], ...twee((k) => [[bol(0.42, -3.3, 4.05, k * 2.0, 1, 1.1, 1, 12), 0xf4b98e], [bol(0.45, -3.32, 4.3, k * 2.0, 1, 0.65, 1, 12), 0x2f5fc8], [doos(0.5, 0.08, 0.5, -2.9, 4.28, k * 2.0), 0x2f5fc8], [bol(0.3, -3.0, 3.88, k * 2.02, 0.7, 0.5, 1.1, 8), 0x7a4a26], ...slurf([[-3.5, 3.45, k * 1.8, 0.17], [-3.0, 3.35, k * 2.3, 0.15], [-2.5, 3.8, k * 2.4, 0.14]], ROOD)])];
  const licht = [[bol(0.42, 7.5, 2.72, 0, 0.5, 1, 1, 14), 0xfff2b8], ...twee((k) => [-5.3, -3.6].map((x) => [doos(1.15, 1.15, 0.05, x, 4.1, k * 1.82), 0xffd070]))], raam = (x, y, z, b, h) => [doos(b, h, 0.05, x, y, z), 0xffd884];
  const wiel = [[zet(new THREE.TorusGeometry(0.86, 0.14, 7, 22), 0, 0, 0), ROOD], ...[0, 1, 2, 3].map((i) => [doos(1.7, 0.13, 0.1, 0, 0, 0, 0, 0, i * PI / 4), ROOD]), [rol(0.24, 0.3, 0, 0, 0, PI / 2, 0, 0, 0.24, 12), GOUD]], as = (x) => twee((k) => [[rol(0.62, 0.24, x, 0.62, k * 1.35, PI / 2, 0, 0, 0.62, 16), 0x2a2f3c], [rol(0.3, 0.3, x, 0.62, k * 1.37, PI / 2, 0, 0, 0.3, 12), GOUD]]);
  const tender = [[doos(6.4, 0.5, 2.8, 0, 1.5, 0), 0x2a2f3c], [doos(6.2, 2.3, 3.4, 0, 2.8, 0), GROEN], [doos(6.26, 0.24, 3.46, 0, 3.5, 0), GOUD], [doos(6.26, 0.24, 3.46, 0, 2.0, 0), GOUD], ...Array.from({ length: 16 }, (_, i) => [zet(new THREE.DodecahedronGeometry(0.62 + (i % 3) * 0.16), -2.5 + (i % 6) * 1.0, 4.0 + (i % 4 === 1 ? 0.4 : 0), ((i * 5) % 3 - 1) * 0.95, i, i * 2, 0), i % 3 ? 0x20242e : 0x343a48]), ...as(-2), ...as(2)];
  const wagon = [[doos(10.4, 0.5, 2.8, 0, 1.5, 0), 0x2a2f3c], [doos(10, 3.3, 3.5, 0, 3.4, 0), ROOD], [doos(10.06, 1.5, 3.54, 0, 3.7, 0), 0xfff0d4], ...twee((k) => [-3.8, -1.9, 0, 1.9, 3.8].map((x) => raam(x, 3.7, k * 1.79, 1.2, 1.15))), [zet(new THREE.CylinderGeometry(3.0, 3.0, 10.8, 18, 1, false, -0.68, 1.36), 0, 2.95, 0, 0, 0, PI / 2), 0x3a4258], [doos(10.06, 0.2, 3.6, 0, 2.2, 0), GOUD], ...as(-3.8), ...as(-2.4), ...as(2.4), ...as(3.8)]; void kegel;
  return { lok, licht, wiel, tender, wagon };
}
