// Over de rug van iets groots (23 dec, stap 8): een schip, een ruggengraat, ... De piste zelf is daar weg (zee: ...): wat hier staat, is de baan.
// W.rug = de stukken (staart, lijf, nek, kop) uit overrug() in ronde1.js, W.rugS = de naam van de huid. Zonder huid is het een langnek (kick3d.js).
import { modellen } from './dieren3d.js';
import { vormhulp } from './vormhulp.js';
import { baanhulp } from './baanhulp.js';
import { grondbeeld, plaat } from './wereld-ronde1.js';

const PI = Math.PI, ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// de kleuren van een huid, voor de schans aan het einde: [lijf, rug, vlek, buik]
export const RUGKL = { dek: [0xe5352b, 0xfff6ea, 0xe5352b, 0x8a1e1a], graat: [0xe8dcb8, 0xf8f0d8, 0xc8b48a, 0xdccaa0] };

export function rugBeeld({ THREE, W, scene, F, bankY, surface }) {
  if (!HUIDEN[W.rugS]) return null;
  const H = baanhulp({ THREE, W, scene, F, bankY }), { P } = H, M = modellen(THREE), V = vormhulp(THREE, M), tikken = [], X = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), S = new THREE.Vector3(), K = new THREE.Color(), doek = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const vk = new THREE.MeshLambertMaterial({ vertexColors: true }), D = { THREE, W, scene, F, bankY, doek };
  // een lijf dat de baan volgt: sn(s) geeft een doorsnede als [[links/rechts, hoogte, kleur], ...]; na `uit` loopt het recht door in de lucht (een boeg die uitsteekt)
  const romp = (van, tot, stap, sn, mat = vk, uit = 1e9) => {
    const N = Math.max(2, Math.round((tot - van) / stap)), pos = [], col = [], idx = []; let n = 0;
    for (let i = 0; i <= N; i++) { const s = van + (tot - van) * i / N, o = Math.max(0, s - uit), l = sn(s); n = l.length; P.at(Math.min(s, uit), F); const c = Math.cos(F.th), q = Math.sin(F.th); for (const [x, y, k] of l) { pos.push(F.x + c * x + q * o, F.y + y, F.z + q * x - c * o); K.setHex(k); col.push(K.r, K.g, K.b); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, c = a + n; idx.push(a, c, a + 1, a + 1, c, c + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; scene.add(m); return m;
  };
  // iets op de rug zetten, mee met de helling; geo of een lijst van modellen()
  const op = (o, s, d = 0, h = 0, { draai = 0, sc = 1, mat = vk, vlak = false } = {}) => { const m = new THREE.Mesh(Array.isArray(o) ? M.lijm(o) : o, mat); m.castShadow = m.receiveShadow = true; m.position.copy(H.zet(s, d, h)); m.rotation.order = 'YXZ'; m.rotation.set(vlak ? 0 : -Math.atan(F.sl), -F.th + draai, 0); m.scale.setScalar(sc); scene.add(m); return m; };
  // veel dezelfde dingen: lijst = [s, d, h, schaal | [x, y, z], kantel links/rechts, draai]
  const veel = (geo, lijst, mat = vk) => { if (!lijst.length) return null; const im = H.inst(geo, mat, lijst.length); lijst.forEach(([s, d, h, sc = 1, rz = 0, ry = 0], i) => { const p = H.zet(s, d, h); E.set(-Math.atan(F.sl), -F.th + ry, rz); Q.setFromEuler(E); im.setMatrixAt(i, X.compose(p, Q, Array.isArray(sc) ? S.set(...sc) : S.setScalar(sc))); }); return im; };
  const beesten = []; for (const z of W.rug) { const b = beesten[beesten.length - 1]; if (b && Math.abs(b.s1 - z.s0) < 1) { b.s1 = z.s1; b[z.deel] = z; } else beesten.push({ s0: z.s0, s1: z.s1, [z.deel]: z }); }
  const T = { THREE, W, F, P, H, M, V, D, vk, scene, tikken, surface, romp, op, veel, breed: (s) => { P.at(s, F); return F.wr; } }; for (const b of beesten) if (b.staart && b.lijf && b.kop) HUIDEN[W.rugS](T, b);
  return tikken.length ? (R, t) => { for (const f of tikken) f(R, t); } : null;
}

const HUIDEN = {
  // ------------------------------------------------------------------------------ het dek van een ijsbreker die dwars over je weg ligt
  dek({ THREE, F, P, H, M, V, D, vk, scene, tikken, romp, op, veel, breed }, b) {
    const rood = 0xd8322a, dr = 0x8a1e1a, wit = 0xfff6ea, blauw = 0x1f3a63, geel = 0xffc928, oranje = 0xff8a1f, staal = 0xb8c4d2, van = b.s0 - 3, tip = b.s1 + 12, uit = b.s1, w = (s) => (breed(Math.min(s, uit)) + 0.75) * (s < uit - 6 ? 1 : Math.max(0.05, 1 - ((s - uit + 6) / 18) ** 1.7)), { slurf } = V;
    // de romp: rood, met een witte band; een vlakke achtersteven en een spitse boeg
    romp(van, tip, 2, (s) => { const q = w(s), y = s > uit - 6 ? (s - uit + 6) * 0.055 : 0, l = [[0, -0.03 + y, 0x9a6a3e], [q, -0.03 + y, 0x9a6a3e], [q, -0.03 + y, wit], [q + 0.14, -0.02 + y, wit], [q + 0.2, -0.75 + y, wit], [q + 0.2, -0.75 + y, rood], [q * 0.98 + 0.05, -2.4, rood], [q * 0.9, -4.2, dr], [q * 0.55, -6.4, dr], [0, -7.2, dr]]; return [...l.slice().reverse().map(([x, y2, k]) => [-x, y2, k]), ...l]; }, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), uit);
    { const q = w(van); op([[new THREE.BoxGeometry(q * 2 + 0.4, 6.6, 0.3).translate(0, -3.32, 0), rood], [new THREE.BoxGeometry(q * 2 + 0.46, 0.74, 0.34).translate(0, -0.36, 0), wit]], van, 0, 0); }
    // het dek: planken, een landingsplek voor de helikopter en een geel-zwarte streep voor de sprong
    const hout = plaat(D, 256, 256, (g, W2, h) => { for (let i = 0; i < 8; i++) { const k = 0.86 + (i * 5 % 4) * 0.06; g.fillStyle = `rgb(${196 * k | 0},${140 * k | 0},${84 * k | 0})`; g.fillRect(i * 32, 0, 32, h); g.fillStyle = 'rgba(70,38,16,0.8)'; g.fillRect(i * 32, 0, 2.5, h); g.fillRect(i * 32, (i * 97) % h, 32, 2.5); g.fillStyle = 'rgba(40,24,12,0.7)'; for (const y of [8, -8]) { g.beginPath(); g.arc(i * 32 + 9, ((i * 97) % h) + y, 1.7, 0, 7); g.arc(i * 32 + 24, ((i * 97) % h) + y, 1.7, 0, 7); g.fill(); } } }, [1, 1]);
    H.lint(van, b.s1, (f) => -f.wr - 0.7, (f) => f.wr + 0.7, 0, new THREE.MeshLambertMaterial({ map: hout }), { uvS: 5, NW: 10 }).receiveShadow = true;
    const heli = plaat(D, 256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.fillStyle = 'rgba(31,110,90,0.95)'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = '#fff6ea'; g.lineWidth = 13; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); g.fillStyle = '#ffc928'; g.fillRect(82, 74, 24, 108); g.fillRect(150, 74, 24, 108); g.fillRect(96, 116, 64, 24); });
    grondbeeld(D, b.s0 + 5, b.s0 + 14.4, -4.7, 4.7, heli, { h: 0.03 }); const band = plaat(D, 256, 64, (g, W2, h) => { for (let i = -2; i < 10; i++) { g.fillStyle = i % 2 ? '#15161a' : '#ffc928'; g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 32, 0); g.lineTo(i * 32 + 64, h); g.lineTo(i * 32 + 32, h); g.fill(); } }); grondbeeld(D, b.kop.s0 + 1, b.kop.s0 + 2.6, (f) => f.wl, (f) => f.wr, band, { h: 0.03 }); grondbeeld(D, b.lijf.s0 + 3, b.lijf.s0 + 4.2, (f) => f.wl, (f) => f.wr, band.clone(), { h: 0.03 });
    // relingen, reddingsboeien, patrijspoorten en sloepen
    const kt = []; for (let s = b.s0 + 2; s < b.kop.s0 + 4; s += 2) for (const k of [-1, 1]) kt.push([s, k * (breed(s) + 0.62), 0, 1, 0, 0, k]); veel(M.lijm([[M.doos(0.09, 1.05, 0.09, 0, 0.5, 0), wit], ...[0.35, 0.68, 1.04].map((y) => [M.doos(0.07, 0.07, 2.08, 0, y, -1), y > 1 ? wit : staal])]), kt);
    veel(M.lijm([[M.zet(new THREE.TorusGeometry(0.42, 0.13, 8, 18), 0, 0.62, 0, 0, PI / 2), (x, y, z) => (Math.abs(Math.sin(Math.atan2(y - 0.62, z) * 2)) > 0.72 ? oranje : wit)]]), kt.filter((_, i) => i % 10 === 5).map((q) => [q[0], q[1] - q[6] * 0.16, 0]));
    const pp = []; for (let s = b.s0 + 3; s < b.kop.s1 - 4; s += 4.4) for (const k of [-1, 1]) pp.push([s, k * (breed(s) + 0.92), -1.5]); veel(M.lijm([[M.zet(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 16), 0, 0, 0, 0, 0, PI / 2), wit], [M.zet(new THREE.CylinderGeometry(0.29, 0.29, 0.2, 14), 0, 0, 0, 0, 0, PI / 2), 0xffe7a0]]), pp);
    const sloep = M.lijm([[M.zet(new THREE.SphereGeometry(1, 18, 10, 0, 6.3, PI / 2, PI / 2), 0, 1.5, 0, 0, 0, 0, 0.95, 0.95, 2.3), oranje], [M.zet(new THREE.SphereGeometry(1, 18, 8, 0, 6.3, 0, PI / 2), 0, 1.5, 0, 0, 0, 0, 0.92, 0.7, 2.25), wit], ...[-1.3, 1.3].map((z) => [M.doos(0.12, 2.6, 0.12, 0, 1.6, z), staal])]), sl = []; for (const s of [b.staart.s0 + 26, b.staart.s0 + 34, b.lijf.s1 - 9, b.lijf.s1 - 2]) for (const k of [-1, 1]) sl.push([s, k * (breed(s) + 2.0), -0.6]); veel(sloep, sl);
    // de brug: twee torens naast het dek, en bovenop een stuurhut waar je onderdoor glijdt
    const s1 = b.lijf.s0 + 25, q = breed(s1) + 0.75, toren = [-1, 1].flatMap((k) => [[M.doos(3.2, 13.6, 9, k * (q + 1.75), 2.2, 0), wit], [M.doos(3.26, 0.7, 9.06, k * (q + 1.75), 0.4, 0), rood], [M.doos(3.26, 0.4, 9.06, k * (q + 1.75), 5.2, 0), blauw], ...[-3, 0, 3].flatMap((z) => [2.6, 6.6].map((y) => [M.doos(0.12, 0.9, 1.3, k * (q + 0.13), y, z), 0xffe7a0])), ...[2.6, 6.6].map((y) => [M.doos(1.3, 0.9, 0.12, k * (q + 1.75), y, 4.54), 0xffe7a0])]), B = q * 2 + 7.4;
    op([...toren, [M.doos(B, 4.4, 9.4, 0, 11, 0), wit], [M.doos(B + 0.1, 1.5, 9.5, 0, 11.5, 0), 0x16324a], ...[...Array(Math.round(B / 1.7))].map((_, i, l) => [M.doos(0.16, 1.5, 9.6, (i - (l.length - 1) / 2) * 1.7, 11.5, 0), wit]), [M.doos(B + 0.7, 0.5, 10, 0, 13.4, 0), rood], [M.doos(B + 0.3, 0.45, 9.7, 0, 9.0, 0), blauw], [M.doos(7.4, 2.4, 5, 0, 14.8, 0), wit], [M.doos(7.5, 0.4, 5.1, 0, 16.1, 0), rood], ...[-1, 1].flatMap((k) => [[M.rol(1.05, 4.4, k * (q - 0.6), 15.6, 1.4, 0.1), oranje], [M.rol(1.1, 0.8, k * (q - 0.6), 17.3, 1.55, 0.1), 0x15161a]]), [M.rol(0.14, 6.4, 0, 19, 0), staal], [M.doos(3, 0.12, 0.12, 0, 20.4, 0), staal]], s1, 0, 0, { vlak: true });
    const radar = op([[M.doos(3.4, 0.55, 0.35, 0, 0, 0), wit], [M.rol(0.2, 0.9, 0, -0.5, 0), staal]], s1, 0, 22.4, { vlak: true }), r0 = radar.rotation.y; tikken.push((R, t) => { radar.rotation.y = r0 + t * 2.2; });
    // rook uit de twee pijpen
    { const n = 14, g = new THREE.SphereGeometry(1, 8, 6), im = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: 0xf2f4f8, transparent: true, opacity: 0.55, depthWrite: false }), n), X = new THREE.Matrix4(); im.frustumCulled = false; scene.add(im); const A = [-1, 1].map((k) => H.zet(s1, k * (q - 0.6), 18.4).clone()); tikken.push((R, t) => { if (Math.abs(R.player.s - s1) > 420) return; for (let i = 0; i < n; i++) { const u = (t * 0.32 + i / n) % 1, a = A[i % 2], sc = 0.5 + u * 2.1; X.makeScale(sc, sc, sc).setPosition(a.x + Math.sin(t + i) * 0.4 + u * 5, a.y + u * 11, a.z + u * 6); im.setMatrixAt(i, X); } im.instanceMatrix.needsUpdate = true; }); }
    // op het voordek: ankerlieren en twee kranen naast de reling
    for (const k of [-1, 1]) { op([[M.rol(0.75, 1.5, 0, 0.7, 0, 0, 0, PI / 2, 0.75, 14), blauw], [M.doos(0.5, 1.2, 1.4, -0.8, 0.5, 0), geel], [M.doos(0.5, 1.2, 1.4, 0.8, 0.5, 0), geel]], b.nek.s0 + 12, k * (breed(b.nek.s0 + 12) + 1.9), -0.3); op([[M.zet(new THREE.TorusGeometry(0.62, 0.16, 8, 14, PI), 0, 0, 0, 0, PI / 2, PI), staal], [M.doos(0.16, 1.6, 0.2, 0, 0.5, 0), staal], [M.doos(0.18, 0.18, 0.9, 0, 1.1, 0), staal]], b.kop.s0 + 8, k * (breed(b.kop.s0 + 8) + 1.05), -2.1); }
    void slurf; void P; void F; void scene;
  },

  // ------------------------------------------------------------------------------ de ruggengraat van een reus: wervels om over te rijden, ribben tot op de bodem van het dal, en de schedel als schans
  graat({ THREE, W, F, P, H, M, V, vk, scene, tikken, surface, op, veel, breed }, b) {
    const A = 0xf4ead0, B = 0xdccaa0, C = 0xb8a47c, licht = 0x7ae8ff, { slurf, ei } = V, mat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x2a3a4a, emissiveIntensity: W.night ? 0.8 : 0.15 });
    // een blok met ronde randen (half breed 1, 1 diep onder y = 0, half lang 1)
    const blok = (e, n = 26, m = 14) => { const g = new THREE.SphereGeometry(1, n, m), p = g.attributes.position, f = (v) => Math.sign(v) * Math.abs(v) ** e; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), L = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) || 1; void L; p.setXYZ(i, f(x), f(y) * 0.5 - 0.5, f(z)); } g.computeVertexNormals(); return g; };
    const bot = (x, y, z) => { const n = Math.sin(x * 7 + z * 3) * Math.sin(z * 6 - y * 4); return y < -0.55 ? C : n > 0.62 ? B : A; };
    const L = 3.3, ws = []; for (let s = b.s0 - 1; s < b.kop.s0 - 1; s += L) ws.push(s + L / 2); veel(M.lijm([[blok(0.34), bot]]), ws.map((s) => [s, 0, 0.0, [breed(s) + 0.55, 1.7, L / 2 - 0.13]]), mat); veel(M.lijm([[blok(0.6, 14, 8), C]]), ws.map((s) => [s + L / 2, 0, -0.32, [breed(s) - 0.3, 1.1, 0.7]]), mat);
    // de uitsteeksels aan de rand: zo zie je tot waar je kan
    veel(M.lijm([[M.zet(new THREE.ConeGeometry(0.62, 2.7, 8), 0.75, 0.55, 0, 0, 0, -0.75, 1, 1, 0.75), A], [M.bol(0.7, 0.1, -0.3, 0, 1, 0.8, 1, 9), B]]), ws.flatMap((s) => [-1, 1].map((k) => [s, k * (breed(s) + 0.35), 0, 1, 0, k > 0 ? 0 : PI])), mat);
    // de staart begint in de grond
    veel(M.lijm([[M.bol(1, 0, -0.35, 0, 1, 0.62, 1.05, 12), bot]]), [0, 1, 2, 3, 4].map((i) => [b.s0 - 3 - i * 2.4, 0, -0.45 - i * 0.12, [3.4 - i * 0.62, 1.2 - i * 0.12, 1.15]]), mat);
    // ribben: van de wervels naar buiten en naar beneden, tot op de bodem
    const rib = M.lijm([-1, 1].flatMap((k) => slurf([[0, -0.9, 0, 0.55], [k * 2.6, -1.3, 0, 0.52], [k * 4.8, -4.2, 0.3, 0.48], [k * 5.4, -8.2, 0.7, 0.42], [k * 4.2, -12, 1.0, 0.34], [k * 1.8, -14.6, 1.2, 0.2]].map(([x, y, z, q]) => [x + k * 4.4, y, z, q]), A))); veel(rib, ws.filter((s) => s > b.lijf.s0 - 2 && s < b.nek.s0 + 6).map((s) => { const u = (s - b.lijf.s0) / (b.nek.s0 - b.lijf.s0); return [s, 0, 0, [1, 0.8 + 0.28 * Math.sin(PI * Math.max(0, Math.min(1, u))), 1]]; }), mat);
    // het bekken en de vier poten
    for (const [s, dik] of [[b.lijf.s0 - 3, 1.25], [b.nek.s0 + 3, 1]]) for (const k of [-1, 1]) { const S0 = {}, d = k * (breed(s) + 2.4), p = H.zet(s, d), y1 = p.y; surface(p.x, p.z, S0); const h = Math.max(7, y1 - S0.h + 0.4), kn = h * 0.52; op([[ei(0, 0.7, 0, 0.75 * dik, 2.5 * dik, 3.0 * dik, 18), A], [ei(k * 0.4, 0.5, 0, 0.6, 1.1, 1.2, 12), C], ...slurf([[0, -0.4, 0, 0.75 * dik], [k * 1.0, -kn * 0.5, -1.4, 0.6 * dik], [k * 1.2, -kn, -2.2, 0.85 * dik]], A), ...slurf([[k * 1.2, -kn, -2.2, 0.8 * dik], [k * 1.0, -(kn + h) / 2, -0.9, 0.48 * dik], [k * 0.9, -h + 0.7, 0.2, 0.62 * dik]], B), ...[-0.9, 0, 0.9].map((x) => [M.kegel(0.42, 2.4, k * 0.9 + x, -h + 0.4, -1.3, -PI / 2, x * 0.3, 0, 7), A])], s, d, 0, { mat, vlak: true }); }
    // de schedel: je rijdt over zijn kop en springt van zijn snuit. In zijn ogen brandt nog licht
    const LK = b.kop.s1 - b.kop.s0, m = (b.kop.s0 + b.kop.s1) / 2, q = breed(m) + 0.8, kop = [[blok(0.42, 34, 20).scale(q, 3.0, LK / 2 + 1.4), (x, y, z) => (y < -2.3 ? C : z < -LK * 0.4 && Math.abs(x) > 1.4 && Math.abs(x) < 2.6 && y > -0.9 ? 0x3a3040 : bot(x * 0.3, y * 0.2, z * 0.2))], [blok(0.5, 26, 14).scale(q + 1.5, 4.2, LK * 0.3).translate(0, 0.05 - 0.4, LK * 0.3), (x, y) => (y < -2.6 ? C : A)],
      ...[-1, 1].flatMap((k) => [[ei(k * (q + 1.0), -0.1, LK * 0.13, 0.9, 0.62, 2.6, 14), B], [M.zet(new THREE.SphereGeometry(1, 18, 14), k * (q + 0.85), -1.7, LK * 0.13, 0, 0, 0, 0.75, 1.15, 1.75), 0x1a1424], [ei(k * 1.9, 0.02, -LK / 2 - 0.4, 0.55, 0.16, 1.1, 12), 0x3a3040], ...[...Array(9)].map((_, i) => [M.kegel(0.36, 1.5 + (i % 3) * 0.35, k * (q - 0.15 - i * 0.03), -3.3 - (i % 3) * 0.12, LK * 0.05 - i * 1.65, PI, 0, 0, 7), 0xffffff])])];
    op(kop, m, 0, 0, { mat, vlak: true }); op([[blok(0.5, 26, 12).scale(q - 0.5, 1.7, LK / 2 - 1).translate(0, 0, 0), (x, y) => (y < -1 ? C : B)], ...[-1, 1].flatMap((k) => [...Array(8)].map((_, i) => [M.kegel(0.34, 1.3 + (i % 3) * 0.3, k * (q - 0.9), 0.55, LK * 0.12 - i * 1.65, 0, 0, 0, 7), 0xffffff]))], m, 0, -7.4, { mat, vlak: true }).rotation.x = 0.16;
    const oog = op([-1, 1].flatMap((k) => [[ei(k * (q + 1.2), -1.7, LK * 0.13, 0.5, 0.62, 0.8, 14), licht], [ei(k * (q + 1.55), -1.6, LK * 0.13, 0.2, 0.26, 0.34, 9), 0xffffff]]), m, 0, 0, { mat: new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), vlak: true }); tikken.push((R, t) => { const n = 0.8 + 0.2 * Math.sin(t * 5); oog.material.color.setScalar(Math.sin(t * 0.9) > 0.97 ? 0.05 : n); });
    void P; void F; void scene; void W;
  },
};
