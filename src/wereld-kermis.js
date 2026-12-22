// De Kermis (22 dec, Andy: "doe eens gek"): een berg vol attracties. Een loper in twee kleuren als piste, lichtslingers van paal tot paal, draaimolens,
// reuzenraderen, kraampjes en circustenten, en 's nachts vuurwerk boven je hoofd.
import { modellen } from './dieren3d.js';
import { zetten, land, toeval, tent } from './wereldhulp.js';

// de binnenkant van de botsautohal: gekleurde panelen met lampen, en onderaan een geel-zwarte rubberen rand
const halmuur = (g, w, h) => {
  const kl = ['#2a3f9a', '#5a2a9a', '#1f6aa8', '#8a2a7a']; for (let i = 0; i < 8; i++) { g.fillStyle = kl[i % 4]; g.fillRect(i * w / 8, 0, w / 8, h); g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(i * w / 8, 0, 6, h); }
  g.fillStyle = '#ffe26a'; for (let y = 0; y < 4; y++) for (let x = 0; x < 16; x++) { g.fillStyle = ['#ffe26a', '#ff7ab8', '#7ae8ff'][(x + y) % 3]; g.beginPath(); g.arc(x * w / 16 + 16, y * h / 4 + 32, 5, 0, 7); g.fill(); }
  for (const x0 of [0, w - 46]) { g.fillStyle = '#ffc928'; g.fillRect(x0, 0, 46, h); g.fillStyle = '#15161a'; for (let y = -46; y < h; y += 42) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + 46, y + 46); g.lineTo(x0 + 46, y + 66); g.lineTo(x0, y + 20); g.fill(); } }
};
// het spiegelpaleis: ruiten in paars en roze, met glans zoals glas
const ruiten = (g, w, h) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) { const cx = x * 32 + (y % 2) * 16, cy = y * 32; g.fillStyle = ['#6a3ad8', '#c04ad0', '#3a2a9a', '#8a5af0'][(x * 3 + y * 5) % 4]; for (const oy of [0, -h, h]) for (const ox of [0, -w]) { g.beginPath(); g.moveTo(cx + ox, cy - 32 + oy); g.lineTo(cx + 16 + ox, cy + oy); g.lineTo(cx + ox, cy + 32 + oy); g.lineTo(cx - 16 + ox, cy + oy); g.fill(); } }
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(i * 47, 0); g.lineTo(i * 47 + 60, h); g.stroke(); }
};
const LAMPEN = [[1, 0.86, 0.3], [1, 0.35, 0.6], [0.35, 0.85, 1], [0.5, 1, 0.5], [0.8, 0.5, 1]];

export const KERMIS = {
  kl: { snow: 0x62bd86, snowLo: 0x469c74, under: 0x378262, rock: 0x7a5a9a, rock2: 0x9a78b8, forest: 0x3c8e68, forestFar: 0x3a8a70, field: 0x78cc92, piste: 0xfff0da },
  los: [0xffe9f2, 0xf3c3d8], railPaal: 0xfff6ea, leeg: true, dicht: 0.4,
  // de loper: om de zes meter een andere kleur
  strook: (s, W) => (Math.floor(s / 6) % 2 ? (W.basis === 'botsen' ? [0.72, 0.84, 1] : W.basis === 'paleis' ? [0.84, 0.72, 1] : [1, 0.72, 0.78]) : [1, 1, 1]),
  koker: (W) => (W.basis === 'botsen' ? { vorm: 'blok', keer: 1, buiten: 0xe5352b, binnen: 0xffffff, rand: 0xffc928, licht: 0xfff1b8, teken: halmuur } : { vorm: 'schuur', buiten: 0x8a3ad8, binnen: 0xffffff, rand: 0xff5aa8, licht: 0xffe26a, teken: ruiten }),
  lucht: {
    dag: { haze: 0xd3ecfa, hor: 0xe2f5ff, mid: 0x6fc0f6, zen: 0x2878de, warm: 0.5, pano: [1, 1.05, 1.06], zon: 0xfff3d8, zonK: 1.05, hemi: 0xe0f0ff, grond: 0x9ac4a0, wolk: 1 },
    avond: { haze: 0xd98fb4, mist: 0.0005, hor: 0xff9f6c, mid: 0xc65cae, zen: 0x3e2c98, warm: 1.3, berg: [3, 0x9a5aa2, 0x6a3c8c], zon: 0xffc49c, zonK: 1.05, hemi: 0xf2cdf0, grond: 0x8f78a0, wolk: 0.8 },
    nacht: { haze: 0x2c1f60, mist: 0.0021, mid: 0x2c1c70, zen: 0x0a0628, berg: [3, 0x2f2066, 0x1e1448], hemi: 0xb8a4ff, grond: 0x6a5a98, hemiK: 2.3, zon: 0xd8c8ff, zonK: 1.9 },
  },
  // ronde boompjes vol lampjes
  boom: (THREE, { limb, partsGeo, rng }) => (seed) => {
    const r = rng(seed), parts = [[limb(0, -0.5, 0, 0, 4.2, 0, 0.36, 0.26), () => [0.42, 0.26, 0.3]]], kruin = [[0, 5.2, 0, 2.0], [0, 7.6, 0, 1.5], [0, 9.4, 0, 0.95]];
    for (const [x, y, z, R] of kruin) { const g = new THREE.IcosahedronGeometry(R, 2); g.translate(x, y, z); parts.push([g, (yy, ny) => { const k = 0.55 + 0.5 * (ny * 0.5 + 0.5); return [0.16 * k, 0.56 * k, 0.4 * k]; }]); }
    for (let i = 0; i < 26; i++) { const [x, y, z, R] = kruin[i % 3], a = r() * 6.283, b = -0.6 + r() * 1.5, g = new THREE.IcosahedronGeometry(0.17, 0), c = LAMPEN[i % 5]; g.translate(x + Math.cos(a) * Math.cos(b) * R, y + Math.sin(b) * R, z + Math.sin(a) * Math.cos(b) * R); parts.push([g, () => c.map((q) => q * 1.6)]); }
    return partsGeo(parts);
  },
  decor(D) {
    const { THREE, W, scene, zet, F, tikken, plekken, lichtjes } = D, M = modellen(THREE), vk = new THREE.MeshLambertMaterial({ vertexColors: true }), dub = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), l = M.lijm, id = W.basis, nacht = W.licht !== 'dag', r = toeval(31);
    // lichtslingers langs de piste: een paal om de 22 m, en lampjes die ertussen doorhangen
    { const pos = [], kl = [], palen = [], per = [plekken.filter((p) => !p[4]), plekken.filter((p) => p[4])]; for (const rij of per) for (let i = 0; i < rij.length; i++) { const a = rij[i], b = rij[i + 1]; palen.push([a[0], a[1], a[2], -a[3], 1]); if (!b || b[5] - a[5] > 50) continue; for (let k = 0; k < 9; k++) { const u = k / 9, zak = Math.sin(u * Math.PI) * 1.0, c = LAMPEN[k % 5]; pos.push(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 4.1 - zak, a[2] + (b[2] - a[2]) * u); kl.push(...c.map((q) => q * (nacht ? 1 : 0.55))); } }
      zetten(THREE, scene, l([[M.rol(0.09, 4.4, 0, 1.9, 0), 0xfff6ea], ...[0.4, 1.5, 2.6, 3.6].map((y) => [M.rol(0.1, 0.45, 0, y, 0), 0xe5352b]), [M.bol(0.17, 0, 4.2, 0), 0xffd23a]]), vk, palen); tikken.push(lichtjes(THREE, scene, pos, kl, 0.24)); }
    // kraampjes: een toonbank, een gestreepte luifel en prijzen op de plank
    const kraam = (h) => l([[M.doos(4.4, 1.1, 0.5, 0, 0.55, 1.4), h], [M.doos(4.6, 0.12, 0.8, 0, 1.12, 1.4), 0xfff6ea], [M.doos(4.4, 3.2, 0.2, 0, 1.6, -1.2), 0x5a3a8a], [M.doos(0.18, 3.2, 2.6, -2.2, 1.6, 0), h], [M.doos(0.18, 3.2, 2.6, 2.2, 1.6, 0), h], ...[...Array(8)].map((_, k) => [M.doos(0.6, 0.1, 3.4, -2.1 + k * 0.6, 3.45, 0.5, 0.28), k % 2 ? 0xfff6ea : h]), ...[...Array(8)].map((_, k) => [M.bol(0.3, -2.1 + k * 0.6, 2.98, 2.12, 1, 0.8, 0.3, 8), k % 2 ? 0xfff6ea : h]), ...[...Array(10)].map((_, k) => [M.bol(0.26, -1.7 + (k % 5) * 0.85, 1.7 + Math.floor(k / 5) * 0.8, -0.8, 1, 1.15, 1, 7), [0xff7ab8, 0xffd23a, 0x7ad8ff, 0x9af07a, 0xc89aff][(k * 3) % 5]])]);
    const rijK = land(D, { stap: 34, van: 7, tot: 12, zaad: 17, los: 0.3 }), naarBaan = (q) => -q[3] + (q[4] > 0 ? -Math.PI / 2 : Math.PI / 2); [0xe5352b, 0x2f7de1, 0x2fae5a, 0xff8a2a].forEach((h, k) => zetten(THREE, scene, kraam(h), dub, rijK.filter((_, i) => i % 4 === k).map((q) => [q[0], q[1] - 0.15, q[2], naarBaan(q), 1])));
    // circustenten en tenten met een punt
    const verK = land(D, { stap: 58, van: 20, tot: 44, zaad: 23 }); [0xe5352b, 0x8a3ad8, 0x2f7de1].forEach((h, k) => zetten(THREE, scene, tent(THREE, M, h, 0xfff6ea, 12), dub, verK.filter((_, i) => i % 3 === k).map((q) => [q[0], q[1] - 0.6, q[2], q[6] * 6, 2.0 + q[6] * 1.6])));
    // trossen ballonnen aan de rand
    zetten(THREE, scene, M.ballon(), vk, land(D, { stap: 40, van: 4, tot: 7, zaad: 51 }).map((q) => [q[0], q[1], q[2], q[6] * 6, 1.3]));
    // draaimolens: een vloer, paardjes op en neer, en een gestreept dak met lampen. Ze draaien echt.
    { const n = 10, delen = [[M.zet(new THREE.CylinderGeometry(5.4, 5.6, 0.5, 24), 0, 0.3, 0), 0xffc928], [M.rol(1.1, 5, 0, 2.8, 0, 0, 0, 0, 1.1, 12), 0xfff6ea], [M.rol(1.14, 0.5, 0, 1.6, 0, 0, 0, 0, 1.14, 12), 0xe5352b], [M.rol(1.14, 0.5, 0, 3.4, 0, 0, 0, 0, 1.14, 12), 0x2f7de1]];
      for (let k = 0; k < 12; k++) delen.push([new THREE.ConeGeometry(5.9, 2.2, 12, 1, false, k * 0.5236, 0.5236).translate(0, 6.3, 0), k % 2 ? 0xfff6ea : 0xe5352b], [M.bol(0.34, Math.cos(k * 0.5236) * 5.8, 5.1, Math.sin(k * 0.5236) * 5.8, 1, 1, 1, 7), [0xffe26a, 0xff7ab8, 0x7ae8ff][k % 3]]); delen.push([M.bol(0.5, 0, 7.6, 0), 0xffd23a]);
      for (let k = 0; k < n; k++) { const a = k * 6.2832 / n, x = Math.cos(a) * 4.2, z = Math.sin(a) * 4.2, y = 1.7 + (k % 2) * 0.5, c = [0xffffff, 0x9a6a3a, 0xffb8d8, 0xb8d8ff, 0x4a3a34][k % 5]; delen.push([M.rol(0.06, 4.6, x, 2.8, z), 0xffd23a], [M.zet(new THREE.SphereGeometry(0.4, 8, 6), x, y, z, 0, -a - Math.PI / 2, 0, 1.7, 0.85, 0.75), c], [M.bol(0.28, x + Math.sin(a) * 0.75, y + 0.55, z - Math.cos(a) * 0.75), c], [M.doos(0.4, 0.14, 0.5, x, y + 0.36, z, 0, -a - Math.PI / 2), 0xe5352b]); }
      const g = l(delen), alle = land(D, { stap: 290, van: 13, tot: 18, zaad: 5, los: 0.35 }).map((q) => { const m = new THREE.Mesh(g, dub); m.position.set(q[0], q[1] - 0.2, q[2]); m.castShadow = true; m.frustumCulled = true; scene.add(m); return m; }); tikken.push((t) => { for (const m of alle) m.rotation.y = t * 0.7; }); }
    // reuzenraderen in de verte, en een zweefmolen
    { const d = [], R = 15; for (const z of [-0.8, 0.8]) { d.push([new THREE.TorusGeometry(R, 0.2, 5, 40).translate(0, 0, z), 0xff5aa8], [new THREE.TorusGeometry(R * 0.6, 0.13, 5, 30).translate(0, 0, z), 0x45d2ff]); for (let k = 0; k < 12; k++) d.push([new THREE.CylinderGeometry(0.08, 0.08, R, 4).translate(0, R / 2, 0).rotateZ(k * 0.5236).translate(0, 0, z), 0xfff6ea]); } for (let k = 0; k < 12; k++) d.push([M.bol(1.1, Math.cos(k * 0.5236) * R, Math.sin(k * 0.5236) * R, 0, 1, 1, 1, 8), [0xe5352b, 0xffc928, 0x2f7de1, 0x2fae5a][k % 4]]);
      const g = l(d), voet = l([-1, 1].flatMap((z) => [-1, 1].map((k) => [M.zet(new THREE.CylinderGeometry(0.28, 0.4, 19, 6), k * 4.4, -8.4, z * 1.5, 0, 0, k * 0.48), 0xfff6ea]))), alle = (id === 'rad' ? [] : land(D, { stap: 420, van: 34, tot: 50, zaad: 77, los: 0.3 })).map((q) => { const m = new THREE.Mesh(g, vk), v = new THREE.Mesh(voet, vk), y = -q[3] + 0.35 * q[4]; m.position.set(q[0], q[1] + 16.5, q[2]); m.rotation.order = 'YXZ'; m.rotation.y = v.rotation.y = y; v.position.copy(m.position); m.castShadow = v.castShadow = true; scene.add(m, v); return m; }); tikken.push((t) => { alle.forEach((m, i) => { m.rotation.z = t * 0.22 * (i % 2 ? -1 : 1); }); }); }
    // poorten vol lampen met een ster
    const ster = (() => { const sh = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? 0.55 : 1.25; sh[k ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } sh.closePath(); return new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }); })();
    for (const s of W.torii) { W.main.at(s, F); const w = F.wr - F.wl + 2.8, g = new THREE.Group(), d = [], N = 14; for (const k of [-1, 1]) for (let y = 0; y < 6; y++) d.push([M.doos(0.9, 1.0, 0.9, k * w / 2, y + 0.1, 0), y % 2 ? 0xfff6ea : 0xe5352b]); for (let k = 0; k <= N; k++) { const a = Math.PI * k / N; d.push([M.doos(w / N * 1.75, 0.8, 0.8, -Math.cos(a) * w / 2, 5.7 + Math.sin(a) * 2.4, 0, 0, 0, Math.PI / 2 - a), k % 2 ? 0xfff6ea : 0xe5352b], [M.bol(0.2, -Math.cos(a) * w / 2, 5.7 + Math.sin(a) * 2.4, 0.5, 1, 1, 1, 6), 0xffe26a]); } d.push([ster.clone().translate(0, 9.4, 0), 0xffd23a]);
      const m = new THREE.Mesh(l(d), vk); m.castShadow = true; g.add(m); zet(g, s, (F.wl + F.wr) / 2); }
    // de finish: een circustent zo groot als een huis
    { W.main.at(W.sFinish + 34, F); const m = new THREE.Mesh(tent(THREE, M, 0xe5352b, 0xffd23a, 16), dub); m.scale.setScalar(4.4); const g = new THREE.Group(); g.add(m); zet(g, W.sFinish + 40, F.wr + 20, -0.6); }
    // vuurwerk: vijf pijlen om beurten, altijd een eind voor je uit. De vonken worden in de shader berekend.
    if (nacht) {
      const N = 5, V = 90, dir = [], bi = [], kl = []; for (let b = 0; b < N; b++) for (let i = 0; i < V; i++) { const u = r() * 2 - 1, a = r() * 6.2832, q = Math.sqrt(1 - u * u), v = 0.75 + r() * 0.25; dir.push(q * Math.cos(a) * v, u * v, q * Math.sin(a) * v); bi.push(b); kl.push(...(i % 4 ? LAMPEN[(b * 2 + 1) % 5] : [1, 1, 0.85])); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(dir, 3)); g.setAttribute('bi', new THREE.Float32BufferAttribute(bi, 1)); g.setAttribute('kl', new THREE.Float32BufferAttribute(kl, 3));
      const u = { uC: { value: [...Array(N)].map(() => new THREE.Vector3(0, -1e4, 0)) }, uA: { value: new Float32Array(N).fill(9) }, uH: { value: 900 } }, m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
        vertexShader: `uniform vec3 uC[${N}]; uniform float uA[${N}], uH; attribute float bi; attribute vec3 kl; varying vec3 vK; void main(){ int b = int(bi + 0.5); float t = uA[b]; float e = 1.0 - exp(-t * 2.6); vec3 p = uC[b] + position * 26.0 * e - vec3(0.0, 5.0 * t * t, 0.0); vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; vK = kl * smoothstep(2.1, 0.7, t) * (0.7 + 0.6 * sin(t * 40.0 + position.x * 90.0) * smoothstep(0.8, 1.6, t)); gl_PointSize = uH * 1.15 / max(4.0, -mv.z) * (1.0 - t * 0.25); }`,
        fragmentShader: 'varying vec3 vK; void main(){ float q = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, q); if (a < 0.02) discard; gl_FragColor = vec4(vK * a * 1.7, 1.0); }' })); m.frustumCulled = false; m.renderOrder = -7; m.onBeforeRender = (rr, s, cam) => { u.uH.value = rr.domElement.height; C.setFromMatrixPosition(cam.matrixWorld); cam.getWorldDirection(K); }; scene.add(m);
      const C = new THREE.Vector3(), K = new THREE.Vector3(0, 0, -1); const duur = 2.6, los = [...Array(N)].map((_, i) => ({ k: -1, f: i / N }));
      tikken.push((t) => { los.forEach((b, i) => { const c = t / duur + b.f, k = Math.floor(c), a = (c - k) * duur; if (k !== b.k) { b.k = k; const h = Math.sin(k * 12.9 + i * 78.2) * 43758.5453, z = h - Math.floor(h), h2 = z * 97.13 % 1, w = (z - 0.5) * 1.1, x = K.x * Math.cos(w) - K.z * Math.sin(w), zz = K.x * Math.sin(w) + K.z * Math.cos(w), L = 110 + h2 * 90; u.uC.value[i].set(C.x + x * L, C.y + 34 + z * 34, C.z + zz * L); } u.uA.value[i] = a; }); });
    }
  },
};
