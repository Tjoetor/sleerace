// Het beeld van de nieuwe dingen uit ronde 4, eerste helft (24 dec; de regels staan in kick12.js):
//   slalom      veertig genummerde poorten, rood en blauw om en om. De stokken plooien om als je ze raakt, de laatste poort is van goud
//   wiek        molens in het water: hun wieken grijpen je en gooien je door (de gouden ring zegt wanneer je tikt, zoals bij de lianen)
//   welp        een ijsbeertje dat achterop springt, meeeet en bij mama weer afstapt
//   broed       de draakjes uit de eieren vliegen met je mee. Met drie spuwen ze vuur
//   wens        drie deuren van rook met een teken erin, en de geest die erboven hangt
import { modellen } from './dieren3d.js';
import { vormhulp } from './vormhulp.js';
import { baanhulp } from './baanhulp.js';
import { WIEK, wiekOp, WENS, EIEREN } from './kick12.js';
import { DRAAKJES } from './dieren12.js';
import { t as tl } from './i18n.js';

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, rnd = (a) => (Math.random() - 0.5) * 2 * a, gok = (i, k = 0) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

// ---------- de modellen staan los, zo kan stickers.mjs ze ook tekenen ----------
// het ijsbeertje: zit rechtop, kijkt naar +x. dik = 0 tot 1: hoe vol zijn buikje is
export function welpje(THREE, M, dik = 0.3) {
  const V = vormhulp(THREE, M), { bol, zet } = M, { twee, ei, oog } = V, a = 0xfdf8ec, b = 0xeadfc8;
  return [[ei(0, 0.4, 0, 0.32 + dik * 0.06, 0.38, 0.35 + dik * 0.07, 16), a], [ei(0.12 + dik * 0.05, 0.36, 0, 0.25 + dik * 0.06, 0.29 + dik * 0.03, 0.27 + dik * 0.07, 14), b], [bol(0.33, 0.05, 0.98, 0, 1.02, 0.92, 1.06, 18), a], [ei(0.33, 0.9, 0, 0.17, 0.13, 0.17, 12), b], [bol(0.065, 0.49, 0.94, 0, 0.9, 0.8, 1.2, 8), 0x15161a], ...oog(0.3, 1.05, 0.145, 0.07, 0x15161a), ...twee((s) => [[bol(0.115, -0.04, 1.24, s * 0.24, 0.6, 1, 1, 10), a], [bol(0.065, 0.02, 1.24, s * 0.24, 0.5, 1, 1, 8), 0xf0a8b8], [ei(0.36, 0.12, s * 0.24, 0.22, 0.13, 0.14, 10), a], [bol(0.06, 0.56, 0.13, s * 0.24, 0.5, 1, 1, 7), 0xf0a8b8], [ei(0.24, 0.52, s * 0.34, 0.2, 0.09, 0.1, 9, -0.3), a], [bol(0.06, 0.34, 0.84, s * 0.2, 0.5, 0.7, 1, 7), 0xffb0c0]]), [zet(new THREE.TorusGeometry(0.08, 0.018, 5, 10, PI), 0.48, 0.85, 0, 0, PI / 2, PI), 0x15161a], [zet(new THREE.TorusGeometry(0.24, 0.07, 7, 18), 0.02, 0.72, 0, PI / 2), 0xe5352b], [M.doos(0.05, 0.22, 0.12, 0.24, 0.6, 0.12, 0, 0, 0.2), 0xe5352b]];
}
// de geest: een vrolijke dikkerd van violette rook met een tulband en een snor. Het midden van zijn borst op (0, 0, 0), hij kijkt naar +x
export function geest(THREE, M) {
  const V = vormhulp(THREE, M), { bol, zet } = M, { twee, ei, slurf, ring, oog } = V, h = 0x9a5af0, d = 0x6a32c0, l = 0xc09aff, g = 0xffc22a, D = [[ei(0, 0, 0, 1.5, 1.35, 1.9, 24), h], [ei(0.5, -0.2, 0, 1.2, 1.05, 1.4, 20), l]];
  for (let i = 0; i < 11; i++) { const u = i / 10, r = 1.5 * (1 - u) ** 0.9 + 0.1; D.push([zet(new THREE.TorusGeometry(r, 0.42 * (1 - u) + 0.12, 7, 20), -Math.sin(u * 4.2) * 0.9 * u, -1.0 - u * 4.6, Math.sin(u * 5.5) * 0.9 * u, PI / 2), i % 3 === 0 ? l : i % 3 === 1 ? h : d]); }
  D.push([bol(1.05, 0.25, 2.15, 0, 1, 1, 1.05, 24), h], ...oog(1.08, 2.42, 0.36, 0.24, 0x2a1050), [ei(1.3, 2.05, 0, 0.26, 0.22, 0.26, 12), 0xb07aff], ...twee((s) => [[bol(0.27, 0.15, 2.0, s * 1.08, 0.6, 1, 0.8, 10), h], [ring(0.24, 0.06, 0.2, 1.6, s * 1.14, 0, 0, 0, 16), g], ...slurf([[1.24, 1.8, s * 0.1, 0.16], [1.22, 1.74, s * 0.5, 0.14], [1.0, 1.96, s * 0.86, 0.05]], 0x3a1a6a), [zet(new THREE.CapsuleGeometry(0.08, 0.36, 4, 9), 1.08, 2.86, s * 0.38, PI / 2 - s * 0.2), 0x3a1a6a],
    ...slurf([[0, 0.75, s * 1.6, 0.62], [0.5, 0.0, s * 2.5, 0.48], [1.4, 0.3, s * 3.0, 0.4]], h), [zet(new THREE.TorusGeometry(0.46, 0.13, 7, 18), 1.12, 0.2, s * 2.86, 0, PI / 2 - s * 0.55), g], [bol(0.44, 1.7, 0.42, s * 3.12, 1, 1, 0.9, 12), h], ...[-0.24, 0, 0.24].map((z) => [zet(new THREE.CapsuleGeometry(0.12, 0.4, 4, 8), 2.1, 0.5 - Math.abs(z) * 0.4, s * 3.16 + z, 0, 0, PI / 2 + 0.1), h]), ...slurf([[0.9, 0.95, s * 0.7, 0.34], [0.2, 1.1, s * 1.2, 0.34], [-0.7, 0.7, s * 1.3, 0.3]], g)]));
  D.push([zet(new THREE.TorusGeometry(0.36, 0.13, 6, 16, PI), 1.16, 1.72, 0, 0, PI / 2, PI), 0xffffff], [ei(0.12, 3.02, 0, 1.12, 0.46, 1.16, 20, 0.1), g], [ei(0.02, 3.42, 0, 0.9, 0.42, 0.92, 18, 0.1), 0xffe07a], [ei(-0.05, 3.76, 0, 0.56, 0.3, 0.56, 14, 0.1), g], [bol(0.24, 1.16, 3.08, 0, 0.7, 1.1, 1, 12), 0xff4a9a], ...slurf([[1.0, 3.3, 0, 0.1], [0.95, 4.1, 0, 0.2], [0.65, 4.7, 0, 0.05]], 0xff8ac0)); return D;
}
// een molen in het water: de as steekt naar +x uit, de naaf zit op (7,4, 0, 0). v = kleur
export function ritmolen(THREE, M, v = 0) {
  const { zet, doos, rol } = M, [a, b, c] = [[0xfff4e0, 0xe5352b, 0x3a4a6a], [0xffe08a, 0x2a7de8, 0x7a3a1a], [0xf4f8ff, 0x2a9a5a, 0x8a4a22], [0xffd8c0, 0xff8a1a, 0x4a3a6a]][v % 4], l = [], N = 8, H0 = -26, R0 = 6.2, R1 = 3.5, H = 8, dh = (0 - H0) / H;
  for (let i = 0; i < H; i++) { const u0 = i / H, u1 = (i + 1) / H; l.push([zet(new THREE.CylinderGeometry(R0 + (R1 - R0) * u1, R0 + (R1 - R0) * u0, dh, N, 1, true), 0, H0 + (i + 0.5) * dh, 0, 0, PI / 8), i % 2 ? b : a]); }
  l.push([zet(new THREE.CylinderGeometry(R1 + 0.5, R1 + 0.5, 0.4, 20), 0, 0.1, 0), c], [zet(new THREE.SphereGeometry(1, 20, 9, 0, 2 * PI, 0, PI / 2), 0, 0.3, 0, 0, 0, 0, 3.9, 3.6, 3.7), c], [rol(0.42, 4.8, 5.0, 0, 0, 0, 0, PI / 2, 0.42, 12), 0x5a3a20], [doos(1.6, 1.9, 1.9, 3.2, 0.1, 0), 0x7a5230], [zet(new THREE.TorusGeometry(R0 - 1.0, 0.16, 6, 24), 0, -16, 0, PI / 2), 0x7a5230], [zet(new THREE.CylinderGeometry(R0 + 0.5, R0 + 0.3, 0.5, 24), 0, -16.3, 0), 0x9a6a3a]);
  for (let i = 0; i < 4; i++) { const h = i * PI / 2 + 0.6; for (const y of [-6.5, -12.5]) { const r = R0 + (R1 - R0) * ((y - H0) / -H0); l.push([zet(new THREE.BoxGeometry(0.4, 1.9, 1.3), Math.cos(h) * r * 0.97, y, Math.sin(h) * r * 0.97, 0, -h), 0xffe9a8], [zet(new THREE.BoxGeometry(0.36, 2.3, 1.7), Math.cos(h) * r * 0.955, y, Math.sin(h) * r * 0.955, 0, -h), 0xffffff]); } }
  return l;
}
// zijn wieken, met aan elke punt een gouden handvat. Draaien om de x-as
export function ritwiek(THREE, M, v = 0) {
  const { zet, bol, doos, rol } = M, k = [0xe5352b, 0x2a7de8, 0x2a9a5a, 0xff8a1a][v % 4], l = [[zet(new THREE.CylinderGeometry(0.8, 1.0, 1.0, 14), 0, 0, 0, 0, 0, -PI / 2), k], [bol(0.55, 0.6, 0, 0, 0.8, 1, 1, 12), 0xffd23a]];
  for (let i = 0; i < 4; i++) { const d = [[doos(0.3, 11.8, 0.36, 0, -6.1, 0), 0xffffff], [doos(0.36, 1.5, 0.44, 0, -11.4, 0), k], [doos(0.06, 5.4, 1.7, 0.02, -5.9, 1.05), 0xfff0d0], [doos(0.07, 2.2, 1.7, 0.02, -9.7, 1.05), k], [doos(0.12, 7.9, 0.12, 0, -7.0, 1.95), 0x8a5a30], ...Array.from({ length: 6 }, (_, j) => [doos(0.12, 0.1, 2.0, 0.05, -3.2 - j * 1.5, 1.0), 0x8a5a30]), ...[-0.7, 0.7].map((x) => [rol(0.05, 0.9, x, -12.4, 0, 0, 0, x * 0.4, 0.05, 6), 0xffe07a]), [rol(0.11, 1.9, 0, -12.8, 0, 0, 0, PI / 2, 0.11, 10), 0xffc22a], ...[-1, 1].map((s) => [bol(0.19, s * 0.95, -12.8, 0, 1, 1, 1, 9), 0xffe27a])]; for (const [g, c] of d) { g.rotateX(i * PI / 2); l.push([g, c]); } }
  return l;
}

export function kick12Beeld({ THREE, W, scene, F, bankY, glow, rijder }) {
  const heeft = (f) => W.obstacles.some((o) => o.dier && f(o.dier)), eieren = heeft((q) => q.raak === 'broed'), draak = W.rugS === 'draak'; if (!W.slalom && !W.wieken && !W.welpen && !W.wensen && !eieren && !draak) return null;
  const tikken = [], M = modellen(THREE), V = vormhulp(THREE, M), { lijm, zet, bol, doos, rol } = M, { ring } = V, P3 = new THREE.Vector3(), M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), S3 = new THREE.Vector3(), V1 = new THREE.Vector3(), NUL = new THREE.Matrix4().makeScale(0, 0, 0), SP = W.spiegel ? -1 : 1;
  const { P, zet: plek, inst } = baanhulp({ THREE, W, scene, F, bankY, P3 }), vk = new THREE.MeshLambertMaterial({ vertexColors: true }), doek = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; return x; };
  const LET = '400 "Russo One", "Arial Black", sans-serif', letter = (g, px) => { g.font = LET.replace('400 ', '400 ' + px + 'px '); g.textAlign = 'center'; g.textBaseline = 'middle'; };

  // =============================================================================================== de slalompoorten
  if (W.slalom) {
    const L = W.slalom, N = L.length, KOL = 8, RIJ = 8, CW = 128, CH = 96, KL = [['#e5282f', '#ffffff'], ['#1f6fe8', '#ffffff'], ['#ffc21a', '#8a3a08']];
    const vel = doek(KOL * CW, RIJ * CH, (g) => { for (let i = 0; i < N; i++) { const [a, b] = KL[i === N - 1 ? 2 : i % 2], x = (i % KOL) * CW, y = (i / KOL | 0) * CH; g.fillStyle = a; g.fillRect(x, y, CW, CH); g.fillStyle = b; g.fillRect(x, y + 5, CW, 7); g.fillRect(x, y + CH - 12, CW, 7); g.save(); g.translate(x + CW / 2, y + CH / 2 + 3); g.scale(SP, 1); letter(g, 58); g.fillText(String(i + 1), 0, 0); g.restore(); } });
    // één kant van een poort: twee stokken met een bol erop. De binnenste staat op (0, 0, 0)
    const stok = (x) => [[rol(0.07, 2.9, x, 1.45, 0, 0, 0, 0, 0.055, 8), 0xffffff], [bol(0.11, x, 2.95, 0, 1, 1, 1, 9), 0xfff4c0], [rol(0.12, 0.3, x, 0.15, 0, 0, 0, 0, 0.09, 8), 0x22304a]], sg = lijm([...stok(0), ...stok(1.62), [doos(1.6, 0.05, 0.05, 0.81, 2.78, 0), 0xffffff], [doos(1.6, 0.05, 0.05, 0.81, 1.5, 0), 0xffffff]]);
    const sm = inst(sg, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x3a3a3a }), N * 2), vg = new THREE.PlaneGeometry(1.5, 1.2); { const uv = vg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / KOL, uv.getY(i) / RIJ); }
    const uvo = new Float32Array(N * 4); L.forEach((q, i) => { for (const k of [0, 1]) { uvo[(i * 2 + k) * 2] = (i % KOL) / KOL; uvo[(i * 2 + k) * 2 + 1] = 1 - ((i / KOL | 0) + 1) / RIJ; } }); vg.setAttribute('uvo', new THREE.InstancedBufferAttribute(uvo, 2));
    const vm = new THREE.MeshBasicMaterial({ map: vel, side: THREE.DoubleSide }); vm.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 uvo;').replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv += uvo;\n#endif'); }; vm.customProgramCacheKey = () => 'slalomvlag';
    const vlag = inst(vg, vm, N * 2, false), KR = new THREE.Color(0xff3a40), KB = new THREE.Color(0x3a8aff), KG = new THREE.Color(0xffc81a); L.forEach((q, i) => { for (const k of [0, 1]) sm.setColorAt(i * 2 + k, i === N - 1 ? KG : i % 2 ? KB : KR); });
    // een streep verf op de sneeuw tussen de stokken: zo zie je van ver waar je door moet
    const strp = doek(64, 32, (g) => { const z = g.createLinearGradient(0, 0, 0, 32); z.addColorStop(0, 'rgba(255,255,255,0)'); z.addColorStop(0.3, 'rgba(255,255,255,1)'); z.addColorStop(0.7, 'rgba(255,255,255,1)'); z.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = z; g.fillRect(0, 0, 64, 32); }), lg = new THREE.PlaneGeometry(1, 1); lg.rotateX(-PI / 2); const lm = inst(lg, new THREE.MeshBasicMaterial({ map: strp, transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }), N, false); L.forEach((q, i) => { lm.setColorAt(i, i === N - 1 ? KG : i % 2 ? KB : KR); });
    for (const m of [sm, vlag, lm]) m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); const was = L.map(() => null);
    tikken.push((R, t) => {
      const pl = R.player; let volg = null; if (pl.path === 0) for (const q of L) if (q.s > pl.s) { volg = q; break; }
      L.forEach((q, i) => {
        const x = q.s - pl.s, aan = x < 240 && x > -16; if (!aan) { for (const k of [0, 1]) { sm.setMatrixAt(i * 2 + k, NUL); vlag.setMatrixAt(i * 2 + k, NUL); } lm.setMatrixAt(i, NUL); was[i] = q.t; return; }
        const u = q.tik != null ? (W.t || 0) - q.tik : 99, ok = q.t != null && q.ok ? (W.t || 0) - q.t : 99, groei = volg === q ? 1.08 + 0.05 * Math.sin(t * 8) : 1, plof = ok < 0.5 ? 1 + 0.35 * Math.sin(ok / 0.5 * PI) : 1;
        for (const k of [0, 1]) {
          const s = k ? 1 : -1, hier = plek(q.s, q.d + s * q.hw, -0.05), geraakt = u < 3 && q.tikK === s, buig = geraakt ? -1.32 * Math.min(1, u / 0.05) * Math.exp(-u * 2.3) * Math.cos(Math.max(0, u - 0.05) * 9) : Math.sin(t * 2 + i + k) * 0.03; E.set(buig, -F.th, geraakt ? -s * 0.25 * Math.exp(-u * 2.3) : 0); Q.setFromEuler(E); M4.compose(hier, Q, S3.set(s * groei, groei, groei)); sm.setMatrixAt(i * 2 + k, M4);
          M4.compose(hier, Q, S3.setScalar(groei)); vlag.setMatrixAt(i * 2 + k, M4.multiply(M5.makeTranslation(s * 0.81, 2.14, 0.03)).multiply(M5.makeScale(plof, plof, 1)));
        }
        plek(q.s, q.d, 0.07); E.set(-Math.atan(F.sl), -F.th, Math.atan(F.bk || 0)); Q.setFromEuler(E); lm.setMatrixAt(i, M4.compose(P3, Q, S3.set(q.hw * 2, 1, volg === q ? 2.4 : 1.5)));
        if (q.t != null && was[i] == null && q.ok) { const f = pl.v * 0.8; for (const s of [-1, 1]) { plek(q.s + 1, q.d + s * (q.hw + 0.4), 1.9); for (let j = 0; j < 7; j++) glow(P3.x, P3.y, P3.z, Math.sin(F.th) * f + Math.cos(F.th) * s * (2 + Math.random() * 6), 2 + Math.random() * 5, -Math.cos(F.th) * f + Math.sin(F.th) * s * (2 + Math.random() * 6), 0.45, 0.15, 0.05, i === N - 1 ? 0xffe07a : i % 2 ? 0x7ab8ff : 0xff7a80, 1, 1, 12, 0.06); } } was[i] = q.t;
      });
      sm.instanceMatrix.needsUpdate = vlag.instanceMatrix.needsUpdate = lm.instanceMatrix.needsUpdate = true;
    });
  }

  // =============================================================================================== de molens die je grijpen
  if (W.wieken) {
    const { R, draai, laag } = WIEK, c = Math.cos(draai), sn = Math.sin(draai), l = []; let nr = 0; const N = W.wieken.reduce((a, q) => a + q.n, 0), torens = [0, 1, 2, 3].map((v) => inst(lijm(ritmolen(THREE, M, v)), vk, Math.ceil(N / 4))), wielen = [0, 1, 2, 3].map((v) => inst(lijm(ritwiek(THREE, M, v)), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x1a1208 }), Math.ceil(N / 4))); for (const m of [...torens, ...wielen]) { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < m.count; i++) m.setMatrixAt(i, NUL); }
    for (const q of W.wieken) { wiekOp(q, q.s0, {}); for (const m of q.plan.l) { const v = nr % 4, j = nr / 4 | 0; nr++; plek(q.s0 + m.hub, 0, laag + R); const hub = P3.clone(), ry = -F.th + Math.atan2(-sn, m.k * c), as = new THREE.Vector3(Math.cos(ry), 0, -Math.sin(ry)); E.set(0, ry, 0); Q.setFromEuler(E); torens[v].setMatrixAt(j, M4.compose(V1.copy(hub).addScaledVector(as, -7.4), Q, S3.set(1, 1, 1))); l.push({ q, m, v, j, hub, qy: Q.clone(), vrij: gok(nr) * 1.5 }); } }
    // de gouden ring waarin je loslaat krimpt naar je toe, zoals bij de lianen
    const rm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, fog: false }), rg = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.15, 8, 40), rm), rb = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.07, 6, 40), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.8, fog: false })), A = {}; for (const m of [rg, rb]) { m.rotation.order = 'YXZ'; m.visible = false; m.renderOrder = 3; scene.add(m); } let knal = 0, knalK = 0;
    tikken.push((Rs, t, dt) => {
      const pl = Rs.player; knal = Math.max(0, knal - dt * 2.4); for (const e of pl.evB || pl.ev) if (/^los\d$/.test(e)) { knal = 1; knalK = +e[3]; }
      for (const o of l) {
        const x = pl.path === 0 ? pl.s - o.q.s0 : -999, m = o.m, ver = x < m.s0 ? m.s0 - x : x > m.s1 ? x - m.s1 : 0, f = ss((ver - 70) / 110); o.vrij += dt * 0.5 * f; if (f < 0.4) { const wil = Math.round(o.vrij / (PI / 2)) * (PI / 2); o.vrij += (wil - o.vrij) * Math.min(1, dt * 2.5); }   // ver weg draait hij rustig door, dichtbij wacht er precies op tijd een wiek op je
        const a = x < m.s0 ? m.a - 0.078 * 60 * (1 - Math.exp(-ver / 60)) : x > m.s1 ? m.b + 0.078 * 60 * (1 - Math.exp(-ver / 60)) : Math.asin(clamp((x - m.hub) / (R * c), -1, 1)); E.set(m.k * (a + o.vrij), 0, 0); Q.setFromEuler(E); M4.compose(o.hub, o.qy, S3.set(1, 1, 1)); M5.makeRotationFromQuaternion(Q); wielen[o.v].setMatrixAt(o.j, M4.multiply(M5));
      }
      for (const m of wielen) m.instanceMatrix.needsUpdate = true;
      rg.visible = rb.visible = false; const q = W.wieken.find((z) => pl.path === 0 && pl.s > z.s0 - 70 && pl.s < z.s1 + 4); if (!q) return; const op = pl.rail === q && pl.wk ? pl.wk : null, x = pl.s - q.s0, i = op ? Math.max(0, op.i) : 0, m = q.plan.l[i], over = m.s1 - WIEK.ring - x, vrij = !(op && op.los != null && op.i === i); if (!vrij && knal <= 0) return; if (over < -14) return;
      const v = Math.max(16, pl.v), dichtB = vrij && Math.abs(over) / v < 0.17, sc = vrij ? 1 + Math.max(0, over) * 0.055 : 1 + (1 - knal) * 1.6; const S = q.s0 + m.s1 - WIEK.ring; wiekOp(q, S, A); plek(S, A.d, A.h + 0.95); const hel = A.hoek * c - Math.atan(F.sl) * 0.3;
      rm.color.setHex(vrij ? (dichtB ? 0xffd23a : 0xffffff) : [0x9aa4b0, 0xffffff, 0xffd23a][knalK]); rm.opacity = vrij ? 0.95 : knal; rg.visible = true; rg.position.copy(P3); rg.rotation.set(hel, -F.th - m.k * draai * 0.6, 0); rg.scale.setScalar(vrij ? (dichtB ? 1.12 : 1) : sc); if (vrij && over > 0) { rb.visible = true; rb.position.copy(rg.position); rb.rotation.copy(rg.rotation); rb.scale.setScalar(sc); }
    });
  }

  // =============================================================================================== het ijsbeertje achterop
  if (W.welpen) {
    const wm = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x3a3440 }), dier = [0, 0.5, 1].map((d) => { const m = new THREE.Mesh(lijm(welpje(THREE, M, d)), wm); m.castShadow = true; m.visible = false; m.rotation.order = 'YXZ'; m.frustumCulled = false; scene.add(m); return m; }), vis = new THREE.Mesh(M.vis(1), wm); vis.visible = false; vis.rotation.order = 'YXZ'; scene.add(vis); let los = null, was = null;
    tikken.push((R, t, dt) => {
      const pl = R.player, dik = clamp((pl.visN || 0) % 3 + ((pl.visN || 0) && (pl.visN % 3 === 0) && t - (pl.visT || -9) < 5 ? 2 : 0), 0, 2), m = dier[dik], o = rijder && rijder(pl.id), w0 = W.welpen.find((s) => s > pl.s - 6), nu = W.t || 0; for (const q of dier) q.visible = false; vis.visible = false; void dt;
      if (pl.welp && o && o.root.visible) {   // achterop: met zijn rug tegen je aan, dus hij kijkt naar ons
        if (m.parent !== o.root) { for (const q of dier) o.root.add(q); o.root.add(vis); } const op = clamp((nu - (pl.welpT ?? -9)) / 0.35, 0, 1), hap = nu - (pl.visT ?? -9), kauw = hap < 1.1 ? Math.abs(Math.sin(hap * 16)) * 0.1 * (1 - hap / 1.1) : 0; m.visible = true; m.position.set(0, 0.24 + Math.abs(Math.sin(t * 5.2)) * 0.03, 0.62); m.rotation.set(0, -PI / 2 + Math.sin(t * 1.4) * 0.35, Math.sin(t * 3.1) * 0.07); m.scale.setScalar(0.62 * (0.4 + 0.6 * op)); m.scale.y *= 1 + kauw;
        if (hap < 0.7) { vis.visible = true; vis.position.set(0, 0.42 + Math.max(0, 0.35 - hap) * 2.2, 0.9); vis.rotation.set(0, Math.sin(t * 30) * 0.3, hap * 3); vis.scale.setScalar(0.42 * (1 - hap / 0.7) + 0.01); }
        if (hap < 0.06 && was !== pl.visT) { was = pl.visT; plek(pl.s, pl.d, pl.h + 1.6); for (let i = 0; i < 9; i++) glow(P3.x, P3.y, P3.z, Math.sin(F.th) * pl.v * 0.85 + rnd(4), 1 + Math.random() * 3, -Math.cos(F.th) * pl.v * 0.85 + rnd(4), 0.5, 0.16, 0.06, i % 2 ? 0xffffff : 0xff9a4a, 1, 2, 8, 0.05); }
        los = null; return;
      }
      if (m.parent !== scene) { for (const q of dier) scene.add(q); scene.add(vis); }
      if (W.thuis != null && pl.thuisT != null && nu - pl.thuisT < 6 && nu >= pl.thuisT) {   // thuis: een grote sprong naar mama, en dan zwaaien
        const u = nu - pl.thuisT; if (!los) { plek(pl.s, pl.d, pl.h + 1); los = P3.clone(); } plek(W.thuis + 26, F.wr + 2.4, 0); const k = clamp(u / 1.1, 0, 1); m.visible = true; m.position.lerpVectors(los, P3, k); m.position.y += Math.sin(k * PI) * 4 + (k >= 1 ? Math.abs(Math.sin(t * 7)) * 0.4 : 0); m.rotation.set(0, -F.th - PI / 2 - 0.5 + (k < 1 ? k * 6.283 : 0), k >= 1 ? Math.sin(t * 9) * 0.16 : 0); m.scale.setScalar(1.25); return;
      } los = null;
      if (w0 != null && w0 - pl.s < 150 && pl.path === 0) {   // hij staat op de piste te springen, en komt naar je toe
        const x = w0 - pl.s, k = ss((40 - x) / 34), d = pl.d * k, sp = x < 9 ? Math.sin(clamp(1 - x / 9, 0, 1) * PI) * 1.6 : 0; plek(w0, d, 0); m.visible = x > -1; m.position.set(P3.x, P3.y + Math.abs(Math.sin(t * 6.5)) * 0.55 + sp, P3.z); m.rotation.set(0, -F.th - PI / 2 + Math.sin(t * 2.6) * 0.3, Math.sin(t * 6.5) * 0.1); m.scale.setScalar(1.3);
      }
    });
  }

  // =============================================================================================== draakjes die meevliegen
  if (eieren) {
    const dm = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x181410 }), vm = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x3a1c08, side: THREE.DoubleSide }), l = DRAAKJES.map((_, i) => { const g = new THREE.Group(), b = new THREE.Mesh(M.draakje(i), dm); b.castShadow = true; g.add(b); const vl = [-1, 1].map((s) => { const q = new THREE.Group(), m = new THREE.Mesh(M.dvlerk(), vm); m.scale.set(1.35, 1.35, s * 1.35); q.position.set(-0.2, 0.98, s * 0.26); q.add(m); g.add(q); return { q, s }; }); g.visible = false; g.rotation.order = 'YXZ'; scene.add(g); return { g, vl, k: 0 }; }), PLEK = [[-2.7, 1.5, 1.4], [2.7, 1.7, 1.0], [0.0, 3.3, 0.2]]; let vuur = 9, st = 0;
    tikken.push((R, t, dt) => {
      const pl = R.player; for (const e of pl.evB || pl.ev) if (e === 'draakjes') vuur = 0; vuur += dt; const n = vuur < 4 ? EIEREN : (pl.eiN || 0) % EIEREN, weg = vuur >= 4 && vuur < 5.2 ? (vuur - 4) / 1.2 : 0; st += dt; const adem = st > 0.03; if (adem) st = 0;
      l.forEach(({ g, vl }, i) => {
        const o = l[i], wil = i < n || weg > 0 ? 1 : 0; o.k += (wil - o.k) * Math.min(1, dt * 6); g.visible = o.k > 0.03 && pl.path != null; if (!g.visible) return; const [x, y, z] = PLEK[i], f = t * 17 + i * 2; const s = clamp(pl.s + z + 1.2 + (weg ? weg * 26 : 0) + Math.sin(t * 1.7 + i) * 0.5, 1, W.paths[pl.path].len - 2); W.paths[pl.path].at(s, F); const d = pl.d + x + Math.sin(t * 2.3 + i * 2) * 0.35;
        g.position.set(F.x + Math.cos(F.th) * d, F.y + bankY(F, d) + Math.max(pl.h, 0) + y + Math.sin(f) * 0.12 + (weg ? weg * weg * 14 : 0), F.z + Math.sin(F.th) * d); g.rotation.set(Math.sin(t * 2.1 + i) * 0.2, -F.th + PI / 2, -Math.atan(F.sl) + 0.1); g.scale.setScalar(0.72 * o.k); for (const { q, s: k } of vl) q.rotation.x = -k * (0.35 + 0.85 * Math.sin(f));
        if (vuur < 4 && adem) for (let j = 0; j < 2; j++) glow(g.position.x + Math.sin(F.th) * 0.7, g.position.y + 0.8, g.position.z - Math.cos(F.th) * 0.7, Math.sin(F.th) * (pl.v + 11) + rnd(1.6), 0.6 + rnd(1) - pl.v * F.sl, -Math.cos(F.th) * (pl.v + 11) + rnd(1.6), 0.34, 0.24, 1.0, j ? 0xffc83a : 0xff6a1a, 0.85, 3, -2);
        else if (adem && Math.random() < 0.04) glow(g.position.x, g.position.y + 1, g.position.z, Math.sin(F.th) * pl.v, 1, -Math.cos(F.th) * pl.v, 0.4, 0.12, 0.4, 0xffa84a, 0.6, 4, -2);
      });
    });
  }

  // =============================================================================================== HAAAAPSJOE: het vuur uit de neus van de draak
  if (draak) {
    let nies = 9, st = 0;
    tikken.push((R, t, dt) => {
      const pl = R.player; for (const e of pl.evB || pl.ev) if (e === 'draaknies') nies = 0; nies += dt; if (nies > 1.0 || (st += dt) < 0.02) return; st = 0; P.at(clamp(pl.s, 1, P.len - 2), F); const fx = Math.sin(F.th), fz = -Math.cos(F.th), c = Math.cos(F.th), s = Math.sin(F.th), y = F.y + Math.max(0, pl.h);
      for (let i = 0; i < 4; i++) { const k = i % 2 ? 1 : -1, d = pl.d + k * (2.4 + Math.random() * 3.4), v = pl.v + 6 + Math.random() * 14; glow(F.x + c * d + fx * 2, y + 0.4 + rnd(1), F.z + s * d + fz * 2, fx * v + c * k * 3, 2 + rnd(3), fz * v + s * k * 3, 0.55, 0.8, 3.2, i < 2 ? 0xffb82a : 0xff5a14, 0.8, 3, -3); }
      if (nies < 0.5) for (const k of [-1, 1]) { const d = pl.d + k * (4 + Math.random() * 3); glow(F.x + c * d + fx * 6, y + 1 + Math.random() * 2, F.z + s * d + fz * 6, fx * pl.v * 1.1 + c * k * 5, 2, fz * pl.v * 1.1 + s * k * 5, 0.8, 0.9, 3.4, 0xf4ecff, 0.5, 4, -1); }
    });
  }

  // =============================================================================================== drie wensen en een geest
  if (W.wensen) {
    const SOORT = { snel: [0xffc22a, '#ffc22a', tl('SNEL')], vlieg: [0x2ae0c8, '#2ae0c8', tl('VLIEG')], reus: [0xff5aa0, '#ff5aa0', tl('REUS')] };
    // het teken in de deur: een bliksem, twee vleugels, of een klein kereltje dat groot wordt
    const teken = (soort) => doek(256, 256, (g) => {
      g.translate(128, 104); g.lineJoin = g.lineCap = 'round'; const inkt = '#2a1050', vorm = (p, k, dicht = true) => { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); if (dicht) g.closePath(); g.lineWidth = 16; g.strokeStyle = inkt; g.stroke(); g.fillStyle = k; g.fill(); };
      if (soort === 'snel') vorm([[14, -88], [-52, 14], [-8, 14], [-26, 84], [54, -26], [8, -26], [34, -88]], '#ffd23a');
      else if (soort === 'vlieg') for (const k of [-1, 1]) { g.save(); g.scale(k, 1); g.beginPath(); g.moveTo(8, 34); g.quadraticCurveTo(20, -58, 100, -74); g.quadraticCurveTo(104, -40, 84, -30); g.quadraticCurveTo(92, -6, 66, 4); g.quadraticCurveTo(66, 30, 40, 32); g.quadraticCurveTo(28, 52, 8, 34); g.closePath(); g.lineWidth = 16; g.strokeStyle = inkt; g.stroke(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#8ae8dc'; g.beginPath(); g.moveTo(30, 6); g.quadraticCurveTo(50, -34, 84, -46); g.moveTo(34, 22); g.quadraticCurveTo(54, -4, 72, -12); g.stroke(); g.restore(); }
      else { const ventje = (x, y, k) => { g.save(); g.translate(x, y); g.scale(k, k); for (const f of [0, 1]) { g.lineWidth = f ? 15 : 29; g.strokeStyle = f ? '#ffffff' : inkt; g.beginPath(); g.moveTo(0, -22); g.lineTo(0, 10); g.moveTo(-26, -30); g.lineTo(0, -14); g.lineTo(26, -30); g.moveTo(-16, 40); g.lineTo(0, 10); g.lineTo(16, 40); g.stroke(); g.beginPath(); g.arc(0, -46, f ? 15 : 22, 0, 7); g.fillStyle = f ? '#ffffff' : inkt; g.fill(); } g.restore(); }; ventje(-62, 48, 0.62); ventje(34, 10, 1.55); }
      g.translate(0, 118); g.scale(SP, 1); letter(g, 50); g.lineWidth = 14; g.strokeStyle = inkt; const w = SOORT[soort][2]; g.strokeText(w, 0, 0); g.fillStyle = '#ffffff'; g.fillText(w, 0, 0);
    });
    const draaikolk = doek(256, 256, (g) => { g.translate(128, 128); for (let i = 0; i < 260; i++) { const u = i / 260, a = u * 15, r = u * 118; for (const k of [0, 2.094, 4.189]) { g.fillStyle = `rgba(255,255,255,${0.16 + 0.3 * (1 - u)})`; g.beginPath(); g.arc(Math.cos(a + k) * r, Math.sin(a + k) * r, 5 + u * 11, 0, 7); g.fill(); } } g.globalCompositeOperation = 'destination-in'; const z = g.createRadialGradient(0, 0, 60, 0, 0, 128); z.addColorStop(0, 'rgba(0,0,0,1)'); z.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = z; g.fillRect(-128, -128, 256, 256); });
    // de deurpost: een boog van rookwolkjes, met een gouden rand eromheen
    const boogG = (kl) => { const d = [], n = 17, a = new THREE.Color(kl), b = a.clone().lerp(new THREE.Color(0xffffff), 0.45).getHex(); for (let i = 0; i < n; i++) { const u = i / (n - 1), h = -0.18 + u * (PI + 0.36), x = Math.cos(h) * 2.3, y = Math.sin(h) > 0 ? 2.5 + Math.sin(h) * 2.3 : 2.5 + Math.sin(h) * 6; d.push([zet(new THREE.IcosahedronGeometry(0.42 + 0.14 * Math.sin(i * 2.1), 1), x, y, Math.sin(i * 1.7) * 0.12), i % 2 ? kl : b]); } for (const s of [-1, 1]) for (let i = 0; i < 6; i++) d.push([zet(new THREE.IcosahedronGeometry(0.4 + 0.12 * Math.sin(i * 2.7 + s), 1), s * 2.32 + Math.sin(i * 2) * 0.1, 0.15 + i * 0.42, Math.cos(i * 2) * 0.12), i % 2 ? kl : b]); d.push([ring(2.02, 0.07, 0, 2.5, 0.1, 0, 0, 0, 30, PI), 0xffe88a], ...[-1, 1].map((s) => [rol(0.07, 2.5, s * 2.02, 1.25, 0.1), 0xffe88a])); return lijm(d); };
    const gg = lijm(geest(THREE, M)), gm = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x4a2a7a }), l = W.wensen.map((q) => {
      const deuren = q.keuzes.map(({ d, soort }) => { const [kl] = SOORT[soort], g = new THREE.Group(), post = new THREE.Mesh(boogG(kl), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: kl, emissiveIntensity: 0.32 })), kolk = new THREE.Mesh(new THREE.CircleGeometry(2.15, 32), new THREE.MeshBasicMaterial({ map: draaikolk, color: kl, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide, fog: false })), bordje = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.1), new THREE.MeshBasicMaterial({ map: teken(soort), transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false })); kolk.position.set(0, 2.45, 0); kolk.scale.y = 1.16; bordje.position.set(0, 2.75, 0.3); bordje.renderOrder = 3; kolk.renderOrder = 2; post.castShadow = true; plek(q.s, d, 0); g.position.copy(P3); g.rotation.y = -F.th; g.add(post, kolk, bordje); g.visible = false; scene.add(g); return { g, post, kolk, bordje, kl, d }; });
      const m = new THREE.Mesh(gg, gm); plek(q.s + 7, 0, 11.4); m.position.copy(P3); m.userData.y = P3.y; m.rotation.order = 'YXZ'; m.userData.ry = -F.th - PI / 2; m.visible = false; m.castShadow = true; scene.add(m); return { q, deuren, m, was: null };
    }); let st = 0;
    tikken.push((R, t, dt) => {
      const pl = R.player; st += dt; const puf = st > 0.045; if (puf) st = 0;
      for (const o of l) {
        const x = o.q.s - pl.s, zicht = pl.path === 0 && x < 300 && x > -20; o.m.visible = zicht; for (const d of o.deuren) d.g.visible = zicht; if (!zicht) { o.was = o.q.t; continue; } const u = o.q.t != null ? (W.t || 0) - o.q.t : -1;
        o.m.position.y = o.m.userData.y + Math.sin(t * 1.5) * 0.5 + (u > 0 ? u * u * 6 : 0); o.m.rotation.set(0, o.m.userData.ry + Math.sin(t * 0.9) * 0.16, Math.sin(t * 1.3) * 0.05); o.m.scale.setScalar(ss((150 - x) / 60) * (u > 0 ? Math.max(0.01, 1 - u * 0.6) : 1) + 0.001);   // de geest komt pas uit zijn lamp als je eraan komt
        o.deuren.forEach((d, i) => { const g = o.q.k === i && u >= 0, f = g ? Math.max(0, 1 - u * 1.6) : 0; d.kolk.rotation.z = t * (g ? 9 : 1.6) * (i % 2 ? -1 : 1); d.kolk.material.opacity = 0.5 + 0.12 * Math.sin(t * 4 + i) + f * 0.5; d.bordje.position.y = 2.75 + Math.sin(t * 2.6 + i * 1.3) * 0.12; d.bordje.scale.setScalar(1 + f * 0.8 + 0.05 * Math.sin(t * 5 + i)); d.bordje.material.opacity = u >= 0 ? (g ? f : Math.max(0, 1 - u * 5)) : x < 5 ? clamp((x - 0.5) / 4, 0, 1) : 1; d.post.material.emissiveIntensity = 0.32 + 0.08 * Math.sin(t * 5 + i) + f; });
        if (puf && x < 90 && x > 2) { const d = o.deuren[Math.random() * 3 | 0], a = Math.random() * PI; plek(o.q.s, d.d + Math.cos(a) * 2.4, 2.5 + Math.sin(a) * 2.4); glow(P3.x, P3.y, P3.z, rnd(0.5), 0.8 + Math.random(), rnd(0.5), 0.9, 0.4, 1.3, d.kl, 0.5, 4, -1); }
        if (o.q.t != null && o.was == null && o.q.k != null) { const d = o.deuren[o.q.k], f = pl.v * 0.85; for (let j = 0; j < 40; j++) { const a = j / 40 * 2 * PI, X = Math.cos(a), Y = Math.sin(a); plek(o.q.s + 1, d.d + X * 2.1, 2.4 + Y * 2.1); glow(P3.x, P3.y, P3.z, Math.sin(F.th) * f + Math.cos(F.th) * X * 7, Y * 6 + 1.5, -Math.cos(F.th) * f + Math.sin(F.th) * X * 7, 0.6, 0.2, 0.06, j % 3 ? d.kl : 0xffffff, 1, j % 2 ? 1 : 0, 6, 0.06); } } o.was = o.q.t;
      }
    });
  }
  return tikken.length ? (R, t, dt) => { for (const f of tikken) f(R, t, dt); } : null;
}
