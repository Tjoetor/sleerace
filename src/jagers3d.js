// Wie er achter je aan zit op de pistes van stap 8 (23 dec) en niet gewoon meeloopt zoals de stier: het schip dat het ijs breekt, de zandworm, de vloedgolf en de kudde.
// (De reuzenkaas rolt zoals de reuzensteen, en het skelet rent zoals de T-rex: dieren3d.js.) De regels zijn die van de lawine in sim.js: pl.av = waar hij zit.
// Hij zit achter je, dus je zou hem niet zien. Daarom komt hij naast de piste mee tot in beeld: hoe dichter hij je op de hielen zit, hoe verder naar voren.
import { modellen } from './dieren3d.js';
import { DUIK } from './soorten8.js';

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, frac = (x) => x - Math.floor(x), gok = (i, k = 0) => frac(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453);
export const EIGENJAGER = new Set(['breker', 'worm', 'golf', 'kudde', 'zwerm', 'trein']);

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

  return null;
}
