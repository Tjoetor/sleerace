// Het beeld van de kicks uit de Dinojungle (23 dec; de regels staan in stunts.js): lianen over een kloof, de rug van een langnek om op te rijden,
// een rivier met een stroomversnelling en watervallen, en het vlot waarop je vaart.
import { LIAAN, LIAAN_TOP, liaanOp, stroomD } from './stunts.js';
import { modellen } from './dieren3d.js';
import { baanhulp } from './baanhulp.js';
import { toeval } from './wereldhulp.js';
import { rugBeeld, RUGKL } from './rug3d.js';

const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

// de langnekken: lijf, rug, vlekken en buik. huidVan = de kleuren van de langnek waar je op afstand `s` op rijdt (voor de schans op zijn kop)
const VEL = [[0x3aa8a0, 0x7ad8c0, 0x1f7a78, 0xf2ead0], [0x6ab03a, 0xb0dc5a, 0x3f7a24, 0xfff0c0], [0x9a6ad0, 0xc8a0f0, 0x6a3f9a, 0xffe8d8]];
export const huidVan = (W, s) => { if (W.rugS) return (W.rug || []).some((z) => s > z.s0 - 2 && s < z.s1 + 2) ? RUGKL[W.rugS] : null; let nr = -1, vorig = -9; for (const z of W.rug || []) { if (Math.abs(vorig - z.s0) > 1) nr++; vorig = z.s1; if (s > z.s0 - 2 && s < z.s1 + 2) return VEL[nr % 3]; } return null; };

export function kickBeeld({ THREE, W, scene, F, bankY, surface, nearCut = (m) => m }) {
  const tikken = [], M4 = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), V1 = new THREE.Vector3(), K = new THREE.Color();
  const { P, zet, lint, inst } = baanhulp({ THREE, W, scene, F, bankY, P3 }), PI = Math.PI, vk = new THREE.MeshLambertMaterial({ vertexColors: true });
  const vlek = (w, h, teken) => { const c = document.createElement('canvas'); c.width = w; c.height = h; teken(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  // stromend water als tegel: strepen in de stroomrichting. kl = [achtergrond, drie kleuren strepen]
  const stroomTegel = (kl, n, dik, zaad = 7) => { const t = vlek(256, 256, (g) => { const r = toeval(zaad); g.fillStyle = kl[0]; g.fillRect(0, 0, 256, 256); g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = r() * 256, y = r() * 256, L = 30 + r() * 80; g.strokeStyle = kl[1 + i % 3]; g.lineWidth = dik * (0.5 + r()); for (const oy of [-256, 0, 256]) for (const ox of [-256, 0, 256]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.bezierCurveTo(x + ox + 6, y + oy + L * 0.3, x + ox - 6, y + oy + L * 0.6, x + ox + 2, y + oy + L); g.stroke(); } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const nacht = W.night || W.licht === 'nacht', avond = W.licht === 'avond';

  // ---------- een kloof: rotswanden aan het begin en het einde, en een rivier in de diepte ----------
  const kloven = (W.zeeen || []).filter((z) => z.soort === 'kloof');
  if (kloven.length) {
    const kl = W.wereld ? W.wereld.kl : { rock: 0x7a6a52, rock2: 0x9a8a66 }, KR = [new THREE.Color(kl.rock), new THREE.Color(kl.rock2), new THREE.Color(kl.under)], mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true });
    for (const z of kloven) for (const [s0, uit] of [[z.s0 + 0.2, 1], [z.s1 - 0.2, -1]]) {
      // een muur van 76 m breed: bovenaan volgt hij de rand van de piste en het land ernaast, naar beneden toe staat hij vol richels
      const NX = 52, NY = 12, B = 38, pos = [], col = [], idx = [], r = toeval(Math.round(s0) + 3), bult = Array.from({ length: (NX + 1) * (NY + 1) }, () => r()); P.at(s0, F); const w = Math.max(-F.wl, F.wr), S = {};
      for (let i = 0; i <= NX; i++) {
        const d = (i / NX * 2 - 1) * B, in_ = Math.abs(d) < w + 1.6; zet(s0 - uit * 3.5, d); surface(P3.x, P3.z, S); const top = zet(s0, d).y - 0.06, y1 = in_ ? top : Math.min(top + 1.6, Math.max(S.h + 0.5, top - 26));
        for (let k = 0; k <= NY; k++) { const u = k / NY, b = bult[k * (NX + 1) + i], naar = uit * (k === 0 ? 0 : 0.5 + b * 2.4 + (k % 3 === 1 ? 1.2 : 0) + u * 2.5); zet(s0 + naar, d); pos.push(P3.x, y1 + (top - 33 - y1) * u, P3.z); K.copy(KR[k < 1 ? 2 : (k + (b > 0.6 ? 1 : 0)) % 2]).multiplyScalar(0.72 + b * 0.36 - u * 0.25); col.push(K.r, K.g, K.b); }
      }
      for (let i = 0; i < NX; i++) for (let k = 0; k < NY; k++) { const a = i * (NY + 1) + k, c = a + NY + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m);
    }
    const t = stroomTegel(nacht ? ['#0e3a4a', 'rgba(120,220,255,0.5)', 'rgba(40,140,170,0.6)', 'rgba(8,40,60,0.6)'] : ['#1f8f9a', 'rgba(255,255,255,0.75)', 'rgba(120,226,220,0.7)', 'rgba(8,86,104,0.55)'], 90, 5), wm = new THREE.MeshPhongMaterial({ map: t, specular: 0x4a7a80, shininess: 50, emissive: 0x0a4a50, emissiveIntensity: 0.45 }), schuim = new THREE.MeshBasicMaterial({ color: 0xe8fffa, transparent: true, opacity: 0.55, depthWrite: false });
    for (const z of kloven) {
      const mid = (s) => Math.sin(s / 31) * 5, br = (s) => 11 + Math.sin(s / 17) * 2.4; lint(z.s0 + 1, z.s1 - 1, (f, s) => mid(s) - br(s), (f, s) => mid(s) + br(s), -28.4, wm, { stap: 5, uvS: 15, NW: 4 }).receiveShadow = true;
      for (const k of [-1, 1]) lint(z.s0 + 1, z.s1 - 1, (f, s) => mid(s) + k * br(s) - 0.9, (f, s) => mid(s) + k * br(s) + 0.9 + Math.sin(s * 0.9) * 0.5, -28.25, schuim, { stap: 4, NW: 1 });
    }
    tikken.push((R, tt) => { t.offset.y = -tt * 0.34 % 1; });
  }

  // ---------- lianen: reuzenbomen met een tak over de kloof, en aan elke tak drie lianen. De gouden is de snelste weg ----------
  // In het Circus (look 'trapeze') zijn het trapezes: een stok aan twee touwen, aan een brug met lampen in de nok van de tent
  if (W.lianen) {
    const TRAP = W.lianen.some((q) => q.look === 'trapeze');
    const M = modellen(THREE), { L, half, vlucht, ring, banen } = LIAAN, U = 2 * half + vlucht, touw = [], bomen = [], r = toeval(41), hoek0 = Math.asin(half / L);
    for (const q of W.lianen) for (let i = 0; i < q.n; i++) {
      const s = q.s0 + i * U + half, h = LIAAN_TOP + q.sl * half; banen.forEach((d, k) => touw.push({ q, i, k, s, p: zet(s, d, h).clone(), goud: q.goud && q.goud[i] === k, a: 0, los: -99 })); bomen.push({ s, h, kant: i % 2 ? -1 : 1 });
    }
    // de liaan: een touw met blaadjes, en onderaan een lus om vast te houden. Het hangt naar beneden vanaf y = 0
    const trapG = (goud) => { const t0 = goud ? 0xffd23a : 0xf4e8d0, t1 = goud ? 0xfff2a8 : 0xd8c49a, d = [], N = 22; for (const k of [-0.86, 0.86]) { for (let j = 0; j < N; j++) d.push([M.zet(new THREE.CylinderGeometry(0.05, 0.05, L / N, 6), k, -(j + 0.5) * L / N, 0), j % 2 ? t0 : t1]); d.push([M.bol(0.13, k, -L + 0.02, 0, 1, 1, 1, 8), goud ? 0xffb81a : 0xe0282f]); }
      d.push([M.rol(0.075, 2.3, 0, -L - 0.12, 0, 0, 0, PI / 2, 0.075, 10), goud ? 0xffc22a : 0xc8d4e2], ...[-1, 1].map((k) => [M.rol(0.1, 0.5, k * 0.34, -L - 0.12, 0, 0, 0, PI / 2, 0.1, 10), goud ? 0xfff2a8 : 0xe0282f]), ...[-1, 1].map((k) => [M.bol(0.14, k * 1.18, -L - 0.12, 0, 1, 1, 1, 9), goud ? 0xffe27a : 0xffc928]));
      if (goud) for (const k of [-0.86, 0.86]) for (let j = 0; j < 3; j++) d.push([M.zet(new THREE.ConeGeometry(0.2, 0.42, 5), k, -L + 3.2 + j * 0.34, 0, PI), [0xffb81a, 0xffe27a, 0xe0282f][j]]); return M.lijm(d); };
    const liaanG = (goud) => { if (TRAP) return trapG(goud); const d = [], K1 = goud ? 0xffd23a : 0x6a8a2a, K2 = goud ? 0xfff09a : 0x4aa838; for (let j = 0; j < 11; j++) { const y0 = -j * L / 11, y1 = -(j + 1) * L / 11, x0 = Math.sin(j * 1.9) * 0.16, x1 = Math.sin((j + 1) * 1.9) * 0.16 * (j < 10 ? 1 : 0), H = Math.hypot(x1 - x0, y1 - y0); d.push([M.zet(new THREE.CylinderGeometry(0.09, 0.085, H + 0.08, 6), (x0 + x1) / 2, (y0 + y1) / 2, 0, 0, 0, -Math.atan2(x1 - x0, y0 - y1) * -1), K1]);
        if (j > 0 && j < 10) for (const k of [-1, 1]) d.push([M.zet(new THREE.SphereGeometry(0.21, 7, 5), x0 + k * 0.22, y0 - 0.2, 0.05 * k, 0, 0, k * -0.5, 1.25, 0.24, 0.7), K2]); }
      d.push([M.zet(new THREE.TorusGeometry(0.3, 0.1, 7, 16), 0, -L - 0.18, 0), goud ? 0xffb81a : 0x8a5a2a]); return M.lijm(d); };
    const gewoon = touw.filter((o) => !o.goud), goud = touw.filter((o) => o.goud), gm = nearCut(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xffa81a, emissiveIntensity: 0.55 }), 1.3, 2.2), im = [inst(liaanG(false), nearCut(vk.clone(), 1.3, 2.2), gewoon.length), inst(liaanG(true), gm, Math.max(1, goud.length))]; for (const m of im) m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    // o.z: de liaan waar jij aan hangt loopt schuin naar boven (het ophangpunt schuift over de tak), anders hangt ze vlak voor de camera
    const hang = (o, m, i) => { P.at(o.s, F); const z = o.z || 0; E.set(o.a, -F.th, z); Q.setFromEuler(E); V1.copy(o.p); if (z) { const u = -L * Math.sin(z); V1.x += Math.cos(F.th) * u; V1.z += Math.sin(F.th) * u; V1.y -= L * (1 - Math.cos(z)) * Math.cos(o.a); } m.setMatrixAt(i, M4.compose(V1, Q, S3.setScalar(1))); };
    gewoon.forEach((o, i) => hang(o, im[0], i)); goud.forEach((o, i) => hang(o, im[1], i));
    // de kapokbomen: een stam van 50 m hoog in de kloof, plankwortels, en een kroon als een parasol. De tak ligt dwars over de baan
    const bast = 0x8a6a48, bast2 = 0x6e5236, mos = 0x5a8a34;
    // de brug in de nok: twee masten met strepen, een vakwerk ertussen, en een rij lampen
    if (TRAP) {
      const B = 15.5, rood = 0xe0282f, room = 0xfff2d8, goud = 0xffc928, staal = 0x6a7a94, d = []; for (const k of [-1, 1]) { for (let j = 0; j < 24; j++) d.push([M.zet(new THREE.CylinderGeometry(0.42, 0.42, 1.7, 12), k * B, 1.8 - j * 1.7, 0), j % 2 ? rood : room]); d.push([M.bol(0.75, k * B, 3.1, 0, 1, 1, 1, 12), goud], [M.zet(new THREE.ConeGeometry(0.16, 3.2, 6), k * B, 5.0, 0), goud]); }
      for (const y of [0.35, 1.75]) for (const z of [-0.6, 0.6]) d.push([M.zet(new THREE.BoxGeometry(2 * B, 0.14, 0.14), 0, y, z), y > 1 ? goud : staal]); for (let j = 0; j < 20; j++) for (const z of [-0.6, 0.6]) d.push([M.doos(0.1, 2.1, 0.1, -B + (j + 0.5) * B / 10, 1.05, z, 0, 0, j % 2 ? 0.8 : -0.8), staal]);
      for (const b of banen) d.push([M.doos(2.1, 0.3, 0.9, b, 0.05, 0), rood], ...[-0.86, 0.86].map((k) => [M.zet(new THREE.TorusGeometry(0.16, 0.05, 6, 12), b + k, -0.1, 0), goud])); const brug = inst(M.lijm(d), vk, bomen.length), lg = []; for (let j = 0; j < 11; j++) lg.push([M.bol(0.24, -B + 1.5 + j * (2 * B - 3) / 10, 0.05, 0.72, 1, 1, 0.8, 9), j % 2 ? 0xffe08a : 0xfff6d8]);
      const lamp = inst(M.lijm(lg), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false }), bomen.length, false); bomen.forEach((b, i) => { zet(b.s, 0, b.h); E.set(0, -F.th, 0); Q.setFromEuler(E); M4.compose(P3, Q, S3.set(1, 1, 1)); brug.setMatrixAt(i, M4); lamp.setMatrixAt(i, M4); });
    }
    const boomG = TRAP ? null : (() => {
      const d = [[M.zet(new THREE.CylinderGeometry(1.5, 2.6, 52, 11), 0, -8, 0), (x, y, z) => (Math.sin(Math.atan2(z, x) * 5 + y * 0.12) > 0.35 ? bast2 : bast)]]; for (let k = 0; k < 6; k++) { const a = k * PI / 3; d.push([M.zet(new THREE.ConeGeometry(1.5, 12, 4), Math.cos(a) * 2.4, -28, Math.sin(a) * 2.4, 0, -a, 0, 1.6, 1, 0.35), bast2]); }
      // de tak: van de stam over de drie banen (x van 0 tot -24), licht gebogen, met mos en varens
      for (let k = 0; k < 9; k++) { const x = -k * 2.8, y = 0.45 + Math.sin(k * 0.5) * 0.5; d.push([M.zet(new THREE.CylinderGeometry(0.85 - k * 0.06, 0.9 - k * 0.06, 3.1, 9), x - 1.4, y, 0, 0, 0, PI / 2 + Math.cos(k * 0.5) * 0.16), k % 3 === 1 ? mos : bast]); if (k > 1) d.push([M.bol(1.1, x - 1, y + 0.8, (k % 2 ? 1 : -1) * 0.8, 1.4, 0.5, 1.2, 7), k % 2 ? 0x3f9a3a : 0x5ab84a]); }
      const kroon = [[0, 17, 0, 9.5], [7, 15.5, 4, 6.5], [-7.5, 15.8, 3, 7], [2, 15.2, -8, 6.6], [-6, 15, -6.5, 6], [6.5, 15.4, -5, 5.8], [-13, 11, 0, 4.6], [-1, 15, 8.5, 6]]; kroon.forEach(([x, y, z, R0], i) => { d.push([M.zet(new THREE.IcosahedronGeometry(R0, 2), x, y, z, 0, i, 0, 1, 0.42, 1), (px, py) => (py > y + R0 * 0.12 ? [0x5cc24a, 0x4ab040, 0x6ccc50][i % 3] : 0x2a7a34)]); });
      return M.lijm(d);
    })(), tm = TRAP ? null : inst(boomG, vk, bomen.length); if (tm) bomen.forEach((b, i) => { zet(b.s, b.kant * 15.5, b.h); E.set(0, -F.th + (b.kant > 0 ? 0 : PI), 0); Q.setFromEuler(E); tm.setMatrixAt(i, M4.compose(P3, Q, S3.set(1, 1, 1))); });
    // de gouden ring waarin je loslaat, met een pijl naar de gouden liaan. Hij krimpt naar je toe: is hij klein, tik dan
    const rm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, fog: false }), rg = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.15, 8, 40), rm), rb = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.07, 6, 40), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.8, fog: false }));
    const ps = new THREE.Shape(); [[0, 0.85], [0.75, 0], [0.32, 0], [0.32, -0.7], [-0.32, -0.7], [-0.32, 0], [-0.75, 0]].forEach(([x, y], i) => ps[i ? 'lineTo' : 'moveTo'](x, y)); const pm = new THREE.MeshBasicMaterial({ color: 0xffd23a, side: THREE.DoubleSide, transparent: true, opacity: 0.95, fog: false }), pijl = new THREE.Mesh(new THREE.ShapeGeometry(ps), pm);
    for (const m of [rg, rb, pijl]) { m.rotation.order = 'YXZ'; m.visible = false; m.renderOrder = 3; scene.add(m); } pijl.renderOrder = 4;
    const A = {}, NAT = 1.15; let knal = 0, knalK = 0;
    const plaats = (q, i, k, x, h) => { liaanOp(q, q.s0 + i * U + x, A); return zet(q.s0 + i * U + x, banen[k], A.h + h); };
    tikken.push((R, t, dt) => {
      const pl = R.player, dichtbij = W.lianen.find((q) => pl.path === 0 && pl.s > q.s0 - 170 && pl.s < q.s1 + 90); knal = Math.max(0, knal - dt * 2.4);
      for (const e of pl.evB || pl.ev) if (/^los\d$/.test(e)) { knal = 1; knalK = +e[3]; }
      rg.visible = rb.visible = pijl.visible = false; if (!dichtbij) return;
      const q = dichtbij, v = Math.max(16, pl.v), op = pl.rail === q && pl.lia ? pl.lia : null;
      for (const o of touw) {   // elk touw slingert: naar jou toe als je eraan komt, met jou mee als je eraan hangt, en dan nog wat na
        if (o.q !== q) continue; const x = pl.s - (o.s - half), vast = op && op.i === o.i && op.van === o.k && x >= 0 && x <= 2 * half; o.z = (o.z || 0) + ((vast ? (o.k ? -1 : 1) * LIAAN.schuin : 0) - (o.z || 0)) * Math.min(1, dt * 9);   // x = hoever je voorbij het grijppunt bent
        if (x < 0) { const tt = -x / v; o.a = hoek0 * Math.cos(tt * NAT) * (1 - ss(1.4, 4.2, tt)) + Math.sin(t * 0.8 + o.s + o.k) * 0.03; }
        else { const tt = Math.max(0, x - 2 * half) / v, mee = x <= 2 * half ? Math.asin((x - half) / L) : hoek0 * Math.cos(tt * NAT) * Math.exp(-tt * 0.5); o.a = -mee; }
      }
      for (const b of R.racers) { if (b === pl || b.path !== 0 || !(b.s > q.s0 && b.s < q.s1)) continue; liaanOp(q, b.s, A); if (!A.hang) continue; let best = null; for (const o of touw) if (o.q === q && o.i === A.i && (!best || Math.abs(banen[o.k] - b.d) < Math.abs(banen[best.k] - b.d))) best = o; if (best && !(op && op.i === best.i && op.van === best.k)) best.a = -A.hoek; }
      let g0 = false, g1 = false; gewoon.forEach((o, i) => { if (o.q === q) { hang(o, im[0], i); g0 = true; } }); goud.forEach((o, i) => { if (o.q === q) { hang(o, im[1], i); g1 = true; } }); if (g0) im[0].instanceMatrix.needsUpdate = true; if (g1) im[1].instanceMatrix.needsUpdate = true;
      gm.emissiveIntensity = 0.55 + 0.3 * Math.sin(t * 7);
      // de ring
      const i = op ? op.i : 0, k = op ? op.van : 1, x = pl.s - q.s0 - i * U; if (i >= q.n || pl.s < q.s0 - 60 || (op && op.los != null && knal <= 0) || x > ring + 14) return;
      const over = ring - x, vrij = !(op && op.los != null), dichtB = vrij && Math.abs(over) / v < 0.17, sc = vrij ? 1 + Math.max(0, over) * 0.055 : 1 + (1 - knal) * 1.6; plaats(q, i, k, ring, 0.95); const x0 = P3.x, y0 = P3.y, z0 = P3.z; liaanOp(q, q.s0 + i * U + ring - 0.5, A); const h1 = A.h, w0 = P.at(q.s0 + i * U + ring, F), hel = Math.atan((liaanOp(q, q.s0 + i * U + ring + 0.5, A).h - h1) - (w0, F.sl));
      rm.color.setHex(vrij ? (dichtB ? 0xffd23a : 0xffffff) : [0x9aa4b0, 0xffffff, 0xffd23a][knalK]); rm.opacity = vrij ? 0.95 : knal; rg.visible = true; rg.position.set(x0, y0, z0); rg.rotation.set(hel, -F.th, 0); rg.scale.setScalar(vrij ? (dichtB ? 1.12 : 1) : sc); if (vrij && over > 0) { rb.visible = true; rb.position.copy(rg.position); rb.rotation.copy(rg.rotation); rb.scale.setScalar(sc); }
      const naar = q.goud && i + 1 < q.n ? Math.sign(q.goud[i + 1] - k) : 0; if (vrij && i + 1 < q.n) { pijl.visible = true; pijl.position.set(x0 + Math.cos(F.th) * naar * 1.1, y0 + 2.9, z0 + Math.sin(F.th) * naar * 1.1); pijl.rotation.set(hel, -F.th, -naar * PI / 2); pijl.scale.setScalar(1 + 0.12 * Math.sin(t * 9)); }
    });
  }

  // ---------- een langnek om over te rijden: het lijf volgt de baan, de rug is de piste ----------
  if (W.rug && W.rug.length && W.rugS) { const f = rugBeeld({ THREE, W, scene, F, bankY, surface }); if (f) tikken.push(f); }   // over een schip, een ruggengraat, ...
  else if (W.rug && W.rug.length) {
    const M = modellen(THREE), beesten = []; for (const z of W.rug) { const b = beesten[beesten.length - 1]; if (b && Math.abs(b.s1 - z.s0) < 1) { b.s1 = z.s1; b[z.deel] = z; } else beesten.push({ s0: z.s0, s1: z.s1, [z.deel]: z }); }
    const KL = VEL, kleur = new THREE.Color();
    beesten.forEach((b, nr) => {
      const [k1, k2, k3, k4] = KL[nr % 3].map((h) => new THREE.Color(h)), kop = b.kop || { s0: b.s1 - 26, s1: b.s1 }, van = b.s0 - 13, tot = kop.s0 + 3, N = Math.round((tot - van) / 1.6), NR = 26, pos = [], col = [], idx = [];
      const lijf = (s) => ss(b.staart.s0 - 6, b.lijf.s0 + 10, s) * (1 - ss(b.lijf.s1 - 10, b.nek.s0 + 14, s));   // 0 = dun (staart of nek), 1 = de dikke buik
      for (let i = 0; i <= N; i++) {
        const s = van + (tot - van) * i / N; P.at(s, F); const punt = ss(van, b.s0 + 3, s), w = (Math.min(4.6, F.wr) + 1.15) * punt + 0.15, B = lijf(s), hoog = (1.3 + B * 3.9) * punt + 0.1, y0 = F.y - (1 - punt) * 0.35;
        for (let j = 0; j <= NR; j++) {   // een doorsnede: bovenaan plat (daar rijd je), onderaan een ronde buik
          const a = j / NR * 2 * PI - PI / 2, c = Math.cos(a), sn = Math.sin(a), op = sn > 0, e = op ? 2 / 5 : 2 / 2.3, x = Math.sign(c) * Math.abs(c) ** e * w * (1 + (op ? 0 : B * 0.12)), y = op ? sn ** (2 / 5) * 0.9 - 0.94 : -0.94 - Math.abs(sn) ** (2 / 2.3) * (hoog * 1.75 - 0.9) * 0.9;
          pos.push(F.x + Math.cos(F.th) * x, y0 + y, F.z + Math.sin(F.th) * x);
          const streep = op && Math.abs(x) < w * 0.8, st = Math.sin(s * 0.55 + Math.abs(x) * 0.5) > 0.72; if (streep) kleur.copy(k2).multiplyScalar(st ? 0.86 : 1); else if (y < -hoog * 1.25) kleur.copy(k4); else { kleur.copy(k1); if (Math.sin(s * 0.9) * Math.sin(y * 1.3 + s * 0.35) > 0.45) kleur.copy(k3); } col.push(kleur.r, kleur.g, kleur.b);
        }
      }
      for (let i = 0; i < N; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, c = a + NR + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; scene.add(m);
      const hx = (c) => c.getHex(), delen = (o, fn) => { const x = new THREE.Mesh(M.lijm(o), vk); x.castShadow = x.receiveShadow = true; fn(x); scene.add(x); return x; };
      // vier poten, tot op de bodem van het dal
      for (const [u, q] of [[0.12, 1], [0.86, 0]]) for (const k of [-1, 1]) { const s = b.lijf.s0 + (b.lijf.s1 - b.lijf.s0) * u, S = {}; P.at(s, F); const d = k * (F.wr + 0.6), y1 = F.y; zet(s, d); surface(P3.x, P3.z, S); const H = Math.max(6, y1 - S.h + 0.6); delen([[M.zet(new THREE.CylinderGeometry(2.0, 1.75, H - 2.5, 14), 0, -2.2 - (H - 2.5) / 2, 0), hx(k1)], [M.zet(new THREE.SphereGeometry(2.5, 14, 10), 0, -2.9, 0, 0, 0, 0, 1, 1.25, 1.1), hx(k1)], [M.zet(new THREE.CylinderGeometry(1.85, 2.15, 1.3, 14), 0, -H + 0.6, 0), hx(k3)], ...[-0.9, 0, 0.9].map((x) => [M.bol(0.5, x, -H + 0.45, -1.8, 1, 0.9, 0.7, 8), 0xfff2d8])], (x) => { x.position.set(P3.x, y1, P3.z); x.rotation.y = -F.th; }); }
      // kammen langs de rand van zijn rug: zo zie je tot waar je kan
      { const l = []; for (let s = b.s0 + 5; s < kop.s0 + 1; s += 3.4) for (const k of [-1, 1]) l.push([s, k]); const kg = M.lijm([[M.zet(new THREE.ConeGeometry(0.62, 1.5, 4), 0, 0.5, 0, 0, PI / 4, 0, 0.45, 1, 1), hx(k3)], [M.zet(new THREE.ConeGeometry(0.4, 0.8, 4), 0, 1.0, 0, 0, PI / 4, 0, 0.5, 1, 1), 0xff8a4a]]), im = inst(kg, vk, l.length); l.forEach(([s, k], i) => { P.at(s, F); const d = k * (F.wr + 0.55); zet(s, d, -0.18); E.set(-Math.atan(F.sl), -F.th, -k * 0.25); Q.setFromEuler(E); im.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar(0.85 + 0.25 * Math.sin(s))))}); }
      // de kop: een lange snuit om van te springen, en twee ogen bovenop die naar je omkijken
      const mid = (kop.s0 + kop.s1) / 2, H0 = {}; P.at(mid, H0); const Lk = kop.s1 - kop.s0 + 5;
      const kopM = delen([[M.zet(new THREE.SphereGeometry(1, 26, 18), 0, -2.3, 0, 0, 0, 0, 4.9, 2.36, Lk / 2), (x, y, z) => (y > -0.45 && Math.abs(x) < 3.6 ? hx(k2) : y < -3 ? hx(k4) : hx(k1))], [M.zet(new THREE.SphereGeometry(1, 20, 12), 0, -3.3, -Lk * 0.26, 0, 0, 0, 5.3, 1.9, Lk * 0.27), (x, y) => (y < -3.4 ? hx(k4) : hx(k1))], ...[-1, 1].flatMap((k) => [[M.bol(0.42, k * 1.7, -1.3, -Lk * 0.5, 1, 0.8, 0.5, 9), hx(k3)], [M.bol(1.75, k * 4.6, 0.5, Lk * 0.24, 0.85, 1, 1, 14), hx(k1)]])], (x) => { x.position.set(H0.x, H0.y, H0.z); x.rotation.order = 'YXZ'; x.rotation.set(-Math.atan(H0.sl), -H0.th, 0); });
      const ogen = [-1, 1].map((k) => { const o = new THREE.Group(), wit = new THREE.Mesh(new THREE.SphereGeometry(1.35, 18, 14), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x9a9a9a, emissiveIntensity: 0.4 })), pup = new THREE.Mesh(new THREE.SphereGeometry(0.66, 14, 10), new THREE.MeshBasicMaterial({ color: 0x15161a })), glans = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })), lid = new THREE.Mesh(new THREE.SphereGeometry(1.42, 18, 10, 0, 2 * PI, 0, PI / 2), new THREE.MeshLambertMaterial({ color: k3 })); pup.position.set(0, 0.1, 0.92); glans.position.set(0.24, 0.4, 1.42); lid.rotation.x = -0.35; o.add(wit, pup, glans, lid); o.position.set(k * 4.9, 1.0, Lk * 0.29); kopM.add(o); return { o, lid, pup, glans, k }; });
      tikken.push((R, t) => { const pl = R.player, ver = kop.s0 - pl.s; if (pl.path !== 0 || ver > 260 || ver < -60) return; const kn = Math.sin(t * 0.9 + nr) > 0.985 || (ver < 6 && ver > -30) ? 1 : 0, dd = Math.max(-1, Math.min(1, pl.d / 5)); for (const q of ogen) { q.lid.rotation.x += ((kn ? 1.35 : -0.35) - q.lid.rotation.x) * 0.4; q.pup.position.x = dd * 0.35; q.glans.position.x = 0.24 + dd * 0.35; } });
    });
  }

  // ---------- Piranharivier: een snelle streep in het water, watervallen, en jouw slee op een vlot ----------
  const stromen = (W.stroom || []).filter((z) => !z.band && !z.tapijt && !z.dans);
  if (stromen.length) {
    const t = stroomTegel(['rgba(120,255,240,0.55)', 'rgba(255,255,255,0.95)', 'rgba(210,255,250,0.9)', 'rgba(60,220,220,0.8)'], 60, 7, 23), pt = vlek(64, 128, (g) => { g.clearRect(0, 0, 64, 128); g.strokeStyle = '#ffffff'; g.lineWidth = 11; g.lineCap = g.lineJoin = 'round'; for (const y of [34, 98]) { g.beginPath(); g.moveTo(12, y - 16); g.lineTo(32, y + 6); g.lineTo(52, y - 16); g.stroke(); } }); pt.wrapS = pt.wrapT = THREE.RepeatWrapping;
    const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.72, depthWrite: false }), pm = new THREE.MeshBasicMaterial({ map: pt, transparent: true, opacity: 0.9, depthWrite: false }), rand = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false });
    for (const z of stromen) { const b = (s) => z.hw * Math.min(1, (s - z.s0) / 9, (z.s1 - s) / 9); lint(z.s0, z.s1, (f, s) => stroomD(z, s) - b(s), (f, s) => stroomD(z, s) + b(s), 0.15, mat, { uvS: 6, stap: 1.6, uvB: 1 }).renderOrder = 1; lint(z.s0 + 4, z.s1 - 4, (f, s) => stroomD(z, s) - 0.8, (f, s) => stroomD(z, s) + 0.8, 0.17, pm, { uvS: 6.4, stap: 1.6, NW: 1, uvB: 1 }).renderOrder = 2; for (const k of [-1, 1]) lint(z.s0, z.s1, (f, s) => stroomD(z, s) + k * b(s) - 0.12, (f, s) => stroomD(z, s) + k * b(s) + 0.12 + Math.sin(s * 1.7) * 0.07, 0.17, rand, { stap: 1.6, NW: 1 }).renderOrder = 2; }
    tikken.push((R, tt) => { t.offset.y = -tt * 3.2 % 1; pt.offset.y = -tt * 2.2 % 1; });
  }
  if (W.basis === 'piranha' && W.water.length) {
    const M = modellen(THREE), t = stroomTegel(['#dff6ff', '#ffffff', 'rgba(120,206,236,0.9)', 'rgba(56,150,196,0.75)'], 120, 9, 31), mat = new THREE.MeshLambertMaterial({ map: t, emissive: 0x5a8aa0, emissiveIntensity: 0.45 }), val = W.vallen.filter((z) => W.water.some((q) => z.s0 > q.s0 && z.s1 < q.s1 + 2)), wolk = [], steen = [], r = toeval(5);
    for (const z of val) {   // het steile stuk zelf is de waterval: wit, razend snel water, met rotsen ernaast en een wolk nevel aan de voet
      lint(z.s0 - 3, z.s1 - 6, (f) => f.wl + 0.2, (f) => f.wr - 0.2, (f, s, d) => 0.13 + 0.42 * ss(z.s0 - 3, z.s0 + 9, s) * (1 - ss(z.s1 - 16, z.s1 - 6, s)) + Math.sin(d * 2.3 + s * 0.4) * 0.05, mat, { uvS: 9 }).receiveShadow = true;
      for (let i = 0; i < 26; i++) { const u = r(), d = (r() * 2 - 1) * 8; wolk.push({ s: z.s1 - 9 + u * 9, d, R: 0.9 + r() * 1.5, f: r() * 6.28 }); } for (let i = 0; i < 9; i++) for (const k of [-1, 1]) steen.push([z.s0 - 2 + i * (z.s1 - z.s0) / 8, k, 1.4 + r() * 1.9, r() * 6]);
    }
    if (val.length) {
      const sm = inst(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0x5a6a5c, flatShading: true }), steen.length); steen.forEach(([s, k, R, a], i) => { P.at(s, F); zet(s, (k < 0 ? F.wl : F.wr) + k * (R * 0.55 + 0.3), 0.3); E.set(a, a * 2, a); Q.setFromEuler(E); sm.setMatrixAt(i, M4.compose(P3, Q, S3.set(R, R * 1.3, R))); });
      const wm = inst(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.62, emissive: avond ? 0x9a6a5a : 0x7a96a0, emissiveIntensity: 0.5, depthWrite: false }), wolk.length, false); const zw = wolk.map((q) => zet(q.s, q.d, 0.3).clone()); wm.instanceMatrix.setUsage(THREE.DynamicDrawUsage); Q.identity();
      const leg = (tt) => { Q.identity(); wolk.forEach((q, i) => { const u = (tt * 0.7 + q.f) % 1; P3.copy(zw[i]); P3.y += u * 2.6; wm.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar(q.R * Math.sin(Math.PI * u) ** 0.7 + 0.01))); }); wm.instanceMatrix.needsUpdate = true; }; leg(0);
      tikken.push((R, tt) => { t.offset.y = -tt * 2.6 % 1; if (val.some((z) => Math.abs(z.s1 - R.player.s) < 260)) leg(tt); });
    }
    // het vlot: vijf stammen met touw, een vlaggetje van een blad
    const hout = [0xa8703a, 0x94602e, 0xb67e46], vlot = new THREE.Mesh(M.lijm([...[-2, -1, 0, 1, 2].flatMap((k) => [[M.zet(new THREE.CylinderGeometry(0.25, 0.25, 3.0 - Math.abs(k) * 0.18, 10), k * 0.47, 0.12, 0, PI / 2), hout[(k + 2) % 3]], ...[-1, 1].map((q) => [M.zet(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 10), k * 0.47, 0.12, q * (1.5 - Math.abs(k) * 0.09), PI / 2), 0xf0d2a0])]), ...[-0.95, 0.95].map((z) => [M.zet(new THREE.CylinderGeometry(0.3, 0.3, 2.42, 8), 0, 0.12, z, 0, 0, PI / 2, 1, 1, 0.34), 0xe8dcb0]), [M.rol(0.045, 1.5, 1.05, 0.85, -1.25), 0x7a4a22], [M.zet(new THREE.SphereGeometry(0.4, 10, 6), 0.68, 1.35, -1.25, 0, 0, 0, 1.0, 0.62, 0.1), 0x6fd04e]]), vk); vlot.castShadow = true; vlot.rotation.order = 'YXZ'; vlot.visible = false; scene.add(vlot); let k = 0;
    tikken.push((R, tt, dt) => { const pl = R.player, op = pl.path === 0 && pl.mode === 'race' && !pl.rail && W.water.some((z) => pl.s > z.s0 && pl.s < z.s1); k += ((op ? 1 : 0) - k) * Math.min(1, dt * 9); vlot.visible = k > 0.05 && !pl.rail; if (!vlot.visible) return; P.at(pl.s, F); vlot.position.set(F.x + Math.cos(F.th) * pl.d, F.y + bankY(F, pl.d) + pl.h - 0.16 + Math.sin(tt * 5) * 0.04 - (1 - k) * 0.5, F.z + Math.sin(F.th) * pl.d); vlot.rotation.set(-Math.atan(F.sl) * (pl.air ? 0.6 : 1) + Math.sin(tt * 4) * 0.03, -F.th - Math.atan2(pl.vd, Math.max(pl.v, 4)) * 1.2, Math.sin(tt * 3) * 0.05 - pl.vd * 0.02); vlot.scale.setScalar(k); });
  }
  return tikken.length ? (R, t, dt) => { for (const f of tikken) f(R, t, dt); } : null;
}
