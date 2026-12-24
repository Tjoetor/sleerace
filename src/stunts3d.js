// Het beeld van de eigen kicks (22 dec; de regels staan in stunts.js): echte bruggen met een schaduw en schijnbruggen die trillen in de hitte,
// een touwbrug waarvan de planken achter je naar beneden vallen, stromend water, en karretjes met een pijl aan elke wissel van de kermisrails.
import { BRUG, KAR, karOp, windOp, opStuk } from './stunts.js';
import { railAt } from './track.js';
import { RAD } from './bouwstenen.js';
import { modellen } from './dieren3d.js';
import { baanhulp } from './baanhulp.js';
import { ruimteModellen } from './ruimtemodel.js';
import { zweeft } from './zweefbaan.js';
import { peil, zeeen } from './meer.js';
import { vormhulp } from './vormhulp.js';

export function stuntsBeeld({ THREE, W, scene, F, bankY }) {
  const tikken = [], M4 = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), NUL = new THREE.Matrix4().makeScale(0, 0, 0), P = W.main;
  const { zet, lint, inst } = baanhulp({ THREE, W, scene, F, bankY, P3 });

  // ---------- bruggen over drijfzand ----------
  if (W.schijn && W.schijn.length) {
    const echt = [], nep = [], palen = [];
    for (const z of W.schijn) z.banen.forEach((d, k) => {
      for (let s = z.s0 - 2; s <= z.s1 + 2; s += 0.95) (k === z.echt ? echt : nep).push([s, d]);
      if (k === z.echt) for (let s = z.s0 - 2; s <= z.s1 + 2; s += 5.6) for (const kt of [-1, 1]) palen.push([s, d + kt * (BRUG + 0.05)]);
    });
    const plank = new THREE.BoxGeometry(BRUG * 2, 0.13, 0.8), leg = (m, l, h) => l.forEach(([s, d], i) => { zet(s, d, h); E.set(-Math.atan(F.sl), -F.th, 0); Q.setFromEuler(E); m.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar(1))); m.setColorAt(i, new THREE.Color().setHSL(0.075, 0.5, 0.36 + ((i * 37) % 9) * 0.012)); });
    leg(inst(plank, new THREE.MeshLambertMaterial(), echt.length), echt, 0.24);
    { const pg = new THREE.CylinderGeometry(0.09, 0.11, 1.5, 6), m = inst(pg, new THREE.MeshLambertMaterial({ color: 0x5a3418 }), palen.length); palen.forEach(([s, d], i) => { zet(s, d, 0.55); m.setMatrixAt(i, M4.makeTranslation(P3.x, P3.y, P3.z)); }); }
    // de schaduw: een donkere strook die naast de brug op het zand valt. Alleen een echte brug heeft er een.
    const sm = new THREE.MeshBasicMaterial({ color: 0x1a0c04, transparent: true, opacity: W.night ? 0.62 : 0.5, depthWrite: false }); for (const z of W.schijn) { const d = z.banen[z.echt]; lint(z.s0 - 2, z.s1 + 2, () => d - BRUG + 0.5, () => d + BRUG + 1.0, 0.17, sm).renderOrder = 1; }
    // de schijnbrug: dezelfde planken, maar ze trillen en je kijkt er half doorheen
    const u = { uT: { value: 0 }, uL: { value: W.night ? 0.8 : 1 } }, nm = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'uniform float uT; varying float vA; varying vec3 vK; void main(){ vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); float f = w.x * 0.9 + w.z * 0.9; w.y += 0.16 + sin(f + uT * 4.0) * 0.07; w.x += sin(f * 1.7 + uT * 5.0) * 0.06; vA = 0.72 + 0.2 * sin(f * 0.8 - uT * 3.0); vK = mix(vec3(0.34, 0.2, 0.09), vec3(0.75, 0.7, 0.8), 0.3 + 0.28 * sin(f * 0.6 - uT * 2.0)); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'uniform float uL; varying float vA; varying vec3 vK; void main(){ gl_FragColor = vec4(vK * uL, vA);\n#include <colorspace_fragment>\n}' });
    const m = inst(plank, nm, nep.length, false); m.receiveShadow = false; m.renderOrder = 2; leg(m, nep, 0.24); tikken.push((R, t) => { u.uT.value = t; });
  }

  // ---------- de touwbrug die achter je instort ----------
  if (W.planken && W.planken.length && W.jager !== 'tegels') {   // losse tegels in de ruimte: ruimte3d.js
    const l = []; for (const z of W.planken) for (let s = z.s0; s < z.s1; s += 0.92) l.push({ s, val: 0, r: ((s * 7.31) % 1) });
    P.at(l[0].s, F); const br = F.wr - F.wl, m = inst(new THREE.BoxGeometry(br + 0.5, 0.16, 0.8), new THREE.MeshLambertMaterial(), l.length), K = new THREE.Color(); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); l.forEach((q, i) => { m.setColorAt(i, K.setHSL(0.07, 0.48, 0.32 + q.r * 0.14)); P.at(q.s, F); q.w = (F.wr - F.wl + 0.5) / (br + 0.5); });   // aan het begin en het einde wordt de weg breder: de planken ook
    const leeg = new THREE.MeshBasicMaterial({ color: 0x1c0a06 }); for (const z of W.planken) lint(z.s0, z.s1, (f) => f.wl, (f) => f.wr, 0.07, leeg);   // de diepte eronder
    const touw = new THREE.MeshLambertMaterial({ color: 0xc9a262 });
    for (const z of W.planken) for (const kt of [-1, 1]) { const pts = []; for (let s = z.s0; s <= z.s1; s += 2.5) { P.at(s, F); const d = kt < 0 ? F.wl - 0.2 : F.wr + 0.2, u = ((s - z.s0) % 20) / 20; pts.push(zet(s, d, 1.25 - Math.sin(u * Math.PI) * 0.35).clone()); } const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 2, 0.07, 5), touw); t.castShadow = true; scene.add(t); }
    const zetPlank = (q, i, y, kan, sc = 1) => { zet(q.s, (() => { P.at(q.s, F); return (F.wl + F.wr) / 2; })(), 0.12 + y); E.set(kan - Math.atan(F.sl), -F.th, kan * 0.6 + Math.atan(F.bk || 0)); Q.setFromEuler(E); m.setMatrixAt(i, M4.compose(P3, Q, S3.set(sc * q.w, sc, sc))); };
    l.forEach((q, i) => zetPlank(q, i, 0, 0)); let vorig = -1;
    tikken.push((R, t, dt) => {
      const pl = R.player; if (pl.path !== 0) return; if (pl.s < vorig - 60) l.forEach((q, i) => { q.val = 0; zetPlank(q, i, 0, 0); }); vorig = pl.s;
      const front = pl.av != null ? pl.av : -1e9; let raak = false;
      l.forEach((q, i) => {
        const ver = q.s - pl.s; if (ver > 30 || ver < -90) return; raak = true;
        if (q.val || (q.s < front + 2 && q.s > front - 80) || (pl.av != null && (ver < -3.2 - q.r * 7 || (q.r > 0.9 && ver < 20)))) { q.val += dt; if (q.val > 3) { m.setMatrixAt(i, NUL); return; } zetPlank(q, i, -6.5 * q.val * q.val, q.val * (q.r - 0.5) * 5, q.val > 2 ? 3 - q.val : 1); }
        else if (pl.av != null) zetPlank(q, i, Math.sin(t * 34 + q.s * 3) * 0.06 * Math.max(0, 1 - Math.abs(ver) / 26), 0);   // vlak voor hij valt, rammelt hij
      });
      if (raak) m.instanceMatrix.needsUpdate = true;
    });
  }

  // ---------- stromend water ----------
  if (W.water && W.water.length) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#2aa6d6'; g.fillRect(0, 0, 256, 256);
    let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i++) { const x = r() * 256, y = r() * 256, L = 24 + r() * 60; g.strokeStyle = ['rgba(255,255,255,0.75)', 'rgba(150,232,255,0.7)', 'rgba(14,110,170,0.5)'][i % 3]; g.lineWidth = 1.5 + r() * 4; g.lineCap = 'round'; for (const oy of [-256, 0, 256]) { g.beginPath(); g.moveTo(x, y + oy); g.bezierCurveTo(x + 7, y + oy + L * 0.3, x - 7, y + oy + L * 0.6, x + 2, y + oy + L); g.stroke(); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const mat = new THREE.MeshPhongMaterial({ map: t, specular: 0x2a4a55, shininess: 40, emissive: 0x0a3a56, emissiveIntensity: 0.5 }), schuim = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
    for (const z of W.water) { lint(z.s0, z.s1, (f) => f.wl + 0.25, (f) => f.wr - 0.25, 0.09, mat, { uvS: 7 }).receiveShadow = true; for (const kt of [0, 1]) lint(z.s0, z.s1, (f) => (kt ? f.wr - 0.75 : f.wl + 0.2) + 0.22 * Math.sin(f.x * 1.3 + f.z), (f) => (kt ? f.wr - 0.2 : f.wl + 0.75) + 0.22 * Math.sin(f.x * 1.3 + f.z), 0.12, schuim, { NW: 1 }); }
    tikken.push((R, tt) => { t.offset.y = -tt * 1.4 % 1; });
  }

  // ---------- zee en lucht: water rond de ijsschotsen en de drakenschepen, diepe hemel onder de wolken ----------
  if (W.zeeen && W.zeeen.length) {
    const tegel = (lucht) => {   // een tegelbaar plaatje: golven met schuimkoppen, of een hemel met kleine wolkjes ver onder je
      const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); let q = 11; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, avond = W.licht === 'avond', WK = W.wereld && W.wereld.water;   // water: [grond, vijf kleuren van de golven] van deze wereld
      g.fillStyle = lucht ? '#5aa2ee' : WK ? WK[0] : avond ? '#2a6a9a' : '#1f86b8'; g.fillRect(0, 0, 512, 512);
      const rond = (f) => { for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) f(ox, oy); };
      if (lucht) for (let i = 0; i < 15; i++) { const x = r() * 512, y = r() * 512, n = 5 + Math.floor(r() * 4), b = [...Array(n)].map(() => [(r() - 0.5) * 90, (r() - 0.5) * 34, 14 + r() * 24]); for (const [dy, k] of [[5, 'rgba(150,160,225,0.55)'], [0, i % 3 ? 'rgba(255,255,255,0.95)' : 'rgba(255,226,238,0.95)']]) { g.fillStyle = k; rond((ox, oy) => { for (const [u, v, R] of b) { g.beginPath(); g.arc(x + u + ox, y + v + dy + oy, R, 0, 7); g.fill(); } }); } }
      else { for (let i = 0; i < 150; i++) { const x = r() * 512, y = r() * 512, L = 26 + r() * 80, k = i % 5; g.strokeStyle = WK ? WK[1][k] : avond ? ['rgba(255,190,120,0.55)', 'rgba(20,60,110,0.5)', 'rgba(255,225,190,0.5)', 'rgba(60,130,180,0.6)', 'rgba(14,50,96,0.5)'][k] : ['rgba(255,255,255,0.5)', 'rgba(12,92,140,0.5)', 'rgba(140,222,246,0.55)', 'rgba(60,176,214,0.7)', 'rgba(8,76,124,0.45)'][k]; g.lineWidth = 2 + r() * 5; g.lineCap = 'round'; rond((ox, oy) => { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + L / 2, y + oy - 9 - L * 0.08, x + ox + L, y + oy); g.stroke(); }); } }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
    };
    const vlak = (z, breed, h, mat, uvS) => { const m = lint(z.s0, z.s1, (f) => f.wl - breed, (f) => f.wr + breed, h, mat, { stap: 4, uvS, NW: 10 }); m.renderOrder = -1; return m; };
    const zee = zeeen(W).filter((z) => z.soort === 'zee' || z.soort === 'meer'), RUIM = W.mood === 'ruimte' || zweeft(W), lucht = W.zeeen.filter((z) => z.soort === 'lucht' && !RUIM);   // in de ruimte ligt er niets onder je
    if (zee.length) {
      const eigen = W.wereld && W.wereld.zeevel ? (W.zeevelMat = W.zeevelMat || W.wereld.zeevel(THREE)) : null, t = eigen ? eigen.map : tegel(false), mat = eigen || new THREE.MeshPhongMaterial({ map: t, specular: (W.wereld && W.wereld.water && W.wereld.water[3]) ?? 0x6a8a9a, shininess: 60, emissive: W.wereld && W.wereld.water ? W.wereld.water[2] : W.licht === 'avond' ? 0x3a2030 : 0x083a56, emissiveIntensity: 0.5 }), schuim = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 });
      for (const z of zee) { vlak(z, z.soort === 'meer' ? 58 : 44, z.soort === 'meer' ? (f, s, d) => peil(W, s).y - f.y - bankY(f, d) : -0.16 - (z.laag || 0), mat, 16).receiveShadow = true; if (z.soort === 'meer' || z.laag) continue; for (const s of [z.s0, z.s1]) lint(s - 0.9, s + 0.7, (f) => f.wl - 12, (f) => f.wr + 12, 0.06, schuim, { NW: 12, stap: 0.8 }); }
      tikken.push((R, tt) => { t.offset.set(Math.sin(tt * 0.3) * 0.02, -tt * 0.045 % 1); });
    }
    if (lucht.length) { const t = tegel(true), mat = new THREE.MeshBasicMaterial({ map: t }); for (const z of lucht) vlak({ s0: z.s0 - 3, s1: z.s1 + 3 }, 60, -17, mat, 62); tikken.push((R, tt) => { t.offset.x = tt * 0.006 % 1; }); }

    // de vlotten zelf. Zodra jij erover bent, zakt een schots weg en lost een wolk op.
    const M = modellen(THREE), vk = new THREE.MeshLambertMaterial({ vertexColors: true }), per = { schots: [], drakar: [], wolk: [], lelie: [], steen: [], dak: [], aak: [], basalt: [] }; for (const v of W.vlot) (per[v.beeld] || per.schots).push({ ...v, t: 0 });
    const klok = (v, pl, dt) => { if (pl.s < v.s0 - 40) v.t = 0; else if (pl.path === 0 && pl.s > v.s1 - (v.s1 - v.s0) * 0.35) v.t += dt; return v.t; };
    if (per.steen.length) {
      // een platte kei met mos: zo breed en zo lang als het stuk waar je op mag
      const kei = (z) => { const g = new THREE.SphereGeometry(1, 40, 22), p = g.attributes.position, f = (v) => Math.sign(v) * Math.abs(v) ** 0.5, gk = (a) => 1 + 0.05 * Math.sin(a * 3 + z) + 0.04 * Math.sin(a * 5 + z * 2); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), w = p.getZ(i), r = Math.hypot(x, w), a = Math.atan2(w, x), q = gk(a) * Math.min(1, r * 1.12); p.setXYZ(i, r < 1e-4 ? 0 : f(x / r) * q, y > 0 ? y * 0.13 + 0.03 * Math.sin(x * 7 + z) * Math.sin(w * 8) * (1 - r) : y * 1.1, r < 1e-4 ? 0 : f(w / r) * q); } g.computeVertexNormals(); return M.lijm([[g, (x, y, w) => { const r = (x ** 4 + w ** 4) ** 0.25 / gk(Math.atan2(w * Math.abs(w), x * Math.abs(x))); return y < -0.34 ? 0x37474c : y < 0 ? 0x747d78 : r > 0.941 ? 0x8d968c : r > 0.846 ? 0xb4baa8 : r > 0.733 ? 0x9fc25a : r > 0.316 ? 0x7fb040 : 0x8cbc4a; }]]); };
      for (let k = 0; k < 3; k++) { const l = per.steen.filter((_, i) => i % 3 === k); if (!l.length) continue; const m = inst(kei(k * 2.3 + 1), vk, l.length), r2 = inst(new THREE.TorusGeometry(1, 0.05, 4, 34).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xeaf8ff, transparent: true, opacity: 0.7 }), l.length, false), leg = (v, i, t) => { const s = (v.s0 + v.s1) / 2; zet(s, v.d, -0.1); E.set(-Math.atan(F.sl), -F.th, 0); Q.setFromEuler(E); const b = 1 + 0.03 * Math.sin(t * 2 + i * 2); m.setMatrixAt(i, M4.compose(P3, Q, S3.set(v.hw + 0.4, 1.15, (v.s1 - v.s0) / 2 + 0.8))); P3.y -= 0.02; r2.setMatrixAt(i, M4.compose(P3, Q, S3.set((v.hw + 0.75) * b, 0.5, ((v.s1 - v.s0) / 2 + 1.2) * b))); }; l.forEach((v, i) => leg(v, i, 0)); tikken.push((R, t) => { let raak = false; l.forEach((v, i) => { if (Math.abs(v.s0 - R.player.s) > 200) return; leg(v, i, t); raak = true; }); if (raak) r2.instanceMatrix.needsUpdate = true; }); }
    }
    if (per.lelie.length) lelies(per.lelie);
    if (per.schots.length) {
      const hoeken = (zaad) => { let q = zaad; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, sh = new THREE.Shape(), N = 17; for (let i = 0; i < N; i++) { const a = i / N * 6.2832, c = Math.cos(a), d = Math.sin(a), k = 0.93 + r() * 0.13; sh[i ? 'lineTo' : 'moveTo'](Math.sign(c) * Math.abs(c) ** 0.45 * k, Math.sign(d) * Math.abs(d) ** 0.4 * k); } sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }); g.rotateX(Math.PI / 2); return M.lijm([[g, RUIM ? (x, y) => (y > -0.02 ? 0xfff0cc : y > -0.5 ? 0xffb24a : 0x7a5aa8) : (x, y) => (y > -0.02 ? 0xf7fcff : y > -0.5 ? 0xa6e0f7 : 0x5fb8e4)]]); };
      for (let k = 0; k < 3; k++) {
        const l = per.schots.filter((_, i) => i % 3 === k); if (!l.length) continue; const m = inst(hoeken(7 + k * 31), vk, l.length), r2 = inst(new THREE.TorusGeometry(1, 0.035, 4, 30).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: RUIM ? 0xffd27a : 0xffffff, transparent: true, opacity: 0.75 }), l.length, false);
        const leg = (v, i, t) => { const s = (v.s0 + v.s1) / 2, u = Math.max(0, v.t - 0.5), dip = Math.min(5, u * u * 1.5); zet(s, v.d, 0.03 + (v.t ? 0 : Math.sin(t * 1.3 + i * 2) * 0.03) - dip); E.set(-Math.atan(F.sl) + Math.min(0.5, u * 0.22), -F.th, Math.min(0.35, u * 0.16) * (v.d > 0 ? 1 : -1)); Q.setFromEuler(E); m.setMatrixAt(i, M4.compose(P3, Q, S3.set(v.hw + 0.35, 0.85, (v.s1 - v.s0) / 2 + 0.7))); P3.y -= 0.12 - dip; r2.setMatrixAt(i, M4.compose(P3, Q, S3.set((v.hw + 0.8) * (dip > 1 ? 0.01 : 1), 0.4, (v.s1 - v.s0) / 2 + 1.3))); };
        l.forEach((v, i) => leg(v, i, 0)); tikken.push((R, t, dt) => { let raak = false; l.forEach((v, i) => { if (Math.abs(v.s0 - R.player.s) > 260) return; klok(v, R.player, dt); leg(v, i, t); raak = true; }); if (raak) m.instanceMatrix.needsUpdate = r2.instanceMatrix.needsUpdate = true; });
      }
    }
    // waterlelies: per stuk een paar grote bladeren na elkaar. Een blad zakt even door als jij erover komt; op de rand bloeit er hier en daar een bloem
    function lelies(l) {
      const { ei } = vormhulp(THREE, M), bl = [], bloem = [], NOTCH = 0.42, N = 38; for (const [vi, v] of l.entries()) { const L = v.s1 - v.s0, r = v.hw + 0.55, n = Math.max(1, Math.ceil((L - 0.6) / (r * 1.62))); for (let i = 0; i < n; i++) { const u = n === 1 ? 0.5 : i / (n - 1), s = v.s0 + r - 0.5 + (L - 2 * r + 1) * u, g = Math.sin((vi * 7 + i) * 12.9898) * 43758.5453, q = g - Math.floor(g); bl.push({ s, d: v.d, r: r * (0.97 + 0.08 * q), h: q * 6.28, k: q, u: 0 }); if ((vi + i) % 2 === 0) bloem.push([s + (q - 0.5) * r, v.d + ((vi + i) % 4 ? 1 : -1) * r * 0.93, 0.85 + q * 0.5, q]); } }
      const blad = (() => { const d = [], pt = (i, q) => { const a = NOTCH / 2 + (i / N) * (Math.PI * 2 - NOTCH); return [Math.cos(a) * q, q > 0.95 ? 0.11 : q > 0.8 ? 0.03 : 0.0, Math.sin(a) * q]; }, RI = [0, 0.42, 0.82, 1.0]; const maak = (i, j, onder) => { const g = new THREE.BufferGeometry(), A = pt(i, RI[j]), B = pt(i + 1, RI[j]), C = pt(i + 1, RI[j + 1]), H = pt(i, RI[j + 1]), z = onder ? -0.06 : 0, p = (onder ? [A, B, C, A, C, H] : [A, C, B, A, H, C]).flatMap(([x, y, w]) => [x, y + z, w]); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g; };
        for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) { d.push([maak(i, j, false), j === 2 ? 0xd6f07a : i % 5 === 2 ? 0xb4e06a : j ? 0x5cb43a : 0x6cc244]); if (j === 2) d.push([maak(i, j, true), 0x2f6a22]); } const g = M.lijm(d); return g; })();
      const m = inst(blad, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), bl.length), rk = inst(new THREE.TorusGeometry(1, 0.035, 4, 34).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd8ffd0, transparent: true, opacity: 0.55 }), bl.length, false), KL = [0xffffff, 0xe6ffd0, 0xd0f4d8, 0xf6ffb8], c1 = new THREE.Color(); bl.forEach((q, i) => m.setColorAt(i, c1.setHex(KL[Math.floor(q.k * 4) % 4])));
      const leg = (q, i, t) => { const zak = q.u * 0.34, b = 1 + 0.025 * Math.sin(t * 1.7 + q.k * 9) + q.u * 0.35; zet(q.s, q.d, 0.02 + Math.sin(t * 1.3 + q.k * 9) * 0.03 - zak); E.set(-Math.atan(F.sl) + q.u * 0.07, -F.th, 0); Q.setFromEuler(E); m.setMatrixAt(i, M4.compose(P3, Q, S3.set(q.r, 1, q.r)).multiply(M5.makeRotationY(q.h))); P3.y -= 0.1 - zak; rk.setMatrixAt(i, M4.compose(P3, Q, S3.set((q.r + 0.25) * b, 0.4, (q.r + 0.25) * b))); }, M5 = new THREE.Matrix4(); bl.forEach((q, i) => leg(q, i, 0));
      const roos = (k, k2) => { const d = [[M.bol(0.16, 0, 0.3, 0, 1, 0.8, 1, 9), 0xffd23a]]; for (let j = 0; j < 3; j++) for (let i = 0; i < 9 - j; i++) { const a = i / (9 - j) * 6.283 + j * 0.35, g = ei(0.42 - j * 0.09, 0.12 + j * 0.13, 0, 0.3 - j * 0.04, 0.055, 0.14, 9, 0.35 + j * 0.42); g.rotateY(a); d.push([g, j === 1 ? k2 : k]); } return M.lijm(d); };
      [[0xff8ac0, 0xffc4e0], [0xffffff, 0xffe8f4]].forEach(([k, k2], kn) => { const b = bloem.filter((_, i) => i % 2 === kn); if (!b.length) return; const bm = inst(roos(k, k2), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x3a1a28 }), b.length); b.forEach(([s, d, sc, q], i) => { zet(s, d, 0.03); E.set(-Math.atan(F.sl), q * 6, 0); Q.setFromEuler(E); bm.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar(sc * 1.5))); }); });
      tikken.push((R, t, dt) => { const pl = R.player; if (Math.abs(bl[0].s - pl.s) > 1500) return; let raak = false; bl.forEach((q, i) => { const ver = q.s - pl.s; if (ver > 200 || ver < -60) return; const op = pl.path === 0 && pl.h < 0.6 && Math.abs(ver) < q.r && Math.abs(pl.d - q.d) < q.r + 0.4; q.u += ((op ? 1 : 0) - q.u) * Math.min(1, dt * (op ? 14 : 2.6)); leg(q, i, t); raak = true; }); if (raak) m.instanceMatrix.needsUpdate = rk.instanceMatrix.needsUpdate = true; });
    }
    if (per.drakar.length) {
      const L = 17, B = 2.9, hout = [0x8a5426, 0x7a4820, 0x9a6230], delen = [], b = (u) => B * (1 - 0.34 * Math.abs(u) ** 3.2), top = (u) => 0.5 + 0.5 * u ** 4;
      const zij = (k, y0, y1, uit, kl) => { const pos = [], N = 16; for (let i = 0; i < N; i++) { const u0 = i / N * 2 - 1, u1 = (i + 1) / N * 2 - 1, p = (u, y) => [u * L, y < 0.9 ? y : top(u), k * (b(u) + uit * (y > 0 ? 1 : 0.55 + 0.45 * (y + 1.4) / 1.4))], A = p(u0, y0), C = p(u1, y0), D = p(u0, y1), H = p(u1, y1); if (k > 0) pos.push(...A, ...C, ...D, ...C, ...H, ...D); else pos.push(...A, ...D, ...C, ...C, ...D, ...H); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); delen.push([g, kl]); };
      for (const k of [-1, 1]) { zij(k, -1.4, -0.7, 0.1, hout[1]); zij(k, -0.7, 0, 0.14, hout[0]); zij(k, 0, 1, 0.18, hout[2]); for (let i = 0; i < 9; i++) { const x = -12 + i * 3; delen.push([M.zet(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 14), x, 0.35, k * (b(x / L) + 0.28), Math.PI / 2), i % 2 ? 0xe5352b : 0xffc928], [M.bol(0.2, x, 0.35, k * (b(x / L) + 0.36), 1, 1, 0.6, 8), 0xe8eef6], [M.rol(0.05, 4.2, x + 0.8, -0.7, k * (b(x / L) + 1.7), k * 1.15), 0xb07a3c]); }
        // aan de voorkant links en rechts een drakenkop, achteraan twee krullende staarten
        const x = L * 0.95, z = k * (b(0.95) + 0.05), nek = [[0, 0, 0.34], [0.55, 1.1, 0.32], [0.75, 2.2, 0.29], [0.5, 3.2, 0.27]]; nek.slice(1).forEach(([u, v, r0], i) => { const [a, c, r1] = nek[i], H = Math.hypot(u - a, v - c); delen.push([M.zet(new THREE.CylinderGeometry(r0, r1, H + 0.1, 9), x + (a + u) / 2, (c + v) / 2 + 0.1, z, 0, 0, -Math.atan2(u - a, v - c)), 0xc42a22]); });
        delen.push([M.bol(0.46, x + 0.72, 3.55, z, 1.25, 0.85, 0.9), 0xc42a22], [M.doos(0.85, 0.26, 0.5, x + 1.35, 3.62, z), 0xc42a22], [M.doos(0.7, 0.16, 0.44, x + 1.25, 3.3, z, 0, 0, -0.2), 0x8a1c18], ...[-1, 1].flatMap((q) => [[M.bol(0.12, x + 1.0, 3.88, z + q * 0.26), 0xffe26a], [M.bol(0.06, x + 1.09, 3.9, z + q * 0.28), 0x15161a], [M.kegel(0.1, 0.55, x + 0.35, 4.05, z + q * 0.22, 0, 0, 0.7), 0xffc928]]), ...[0, 1, 2, 3].map((i) => [M.kegel(0.14, 0.42, x + 0.1 - (i > 2 ? 0.1 : 0) + i * 0.1 - 0.32, 1.0 + i * 0.75, z, 0, 0, 1.1), 0xffc928]));
        delen.push([M.zet(new THREE.CylinderGeometry(0.16, 0.32, 2.6, 9), -x - 0.2, 1.2, z, 0, 0, 0.25), 0xc42a22], [M.zet(new THREE.TorusGeometry(0.5, 0.15, 7, 14, 4.6), -x + 0.0, 2.7, z, 0, 0, 0.4), 0xc42a22]); }
      for (let i = 0; i < 34; i++) { const u = (i + 0.5) / 34 * 2 - 1; delen.push([M.doos(0.94, 0.12, 2 * b(u) - 0.05, u * L, -0.05, 0), hout[(i * 7) % 3]]); }
      const g = M.lijm(delen), l = per.drakar, m = inst(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), l.length), leg = (v, i, t) => { zet((v.s0 + v.s1) / 2, v.d, 0.03); const op = v.t > 0 && v.t < 1 ? Math.sin(v.t * 9) * (1 - v.t) * 0.05 : 0; P3.y += op * 2; E.set(Math.sin(t * 1.1 + i) * 0.006, -F.th + Math.PI / 2, -Math.atan(F.sl) + op * 0.3); Q.setFromEuler(E); m.setMatrixAt(i, M4.compose(P3, Q, S3.set((v.s1 - v.s0) / 2 / L, 1, v.hw / B))); };
      l.forEach((v, i) => leg(v, i, 0)); tikken.push((R, t, dt) => { let raak = false; l.forEach((v, i) => { if (Math.abs(v.s0 - R.player.s) > 240) return; klok(v, R.player, dt); leg(v, i, t); raak = true; }); if (raak) m.instanceMatrix.needsUpdate = true; });
    }
    if (per.wolk.length) {
      const bl = []; per.wolk.forEach((v, vi) => { for (let s = v.s0 - 0.6; s <= v.s1 + 0.6; s += 1.75) { const h = (x) => { const q = Math.sin(x * 12.9898 + s * 78.233) * 43758.5453; return q - Math.floor(q); }; for (const k of [-0.86, -0.3, 0.3, 0.86]) { const rand = Math.abs(k) > 0.5, R0 = v.hw * (rand ? 0.42 : 0.5) + h(k) * 0.35; bl.push({ v, s: s + (h(k + 3) - 0.5) * 0.8, d: v.d + k * v.hw + (rand ? Math.sign(k) * h(k + 5) * 0.3 : 0), R: R0, h: rand ? 0.24 + h(k + 7) * 0.25 : 0.05, z: h(k + 9) }); } } });
      const m = inst(new THREE.SphereGeometry(1, 10, 7), new THREE.MeshLambertMaterial({ emissive: 0x8a7ab0, emissiveIntensity: 0.35 }), bl.length), KL = [0xffffff, 0xffeef6, 0xf6f2ff, 0xffe2ee], c1 = new THREE.Color(); bl.forEach((q, i) => m.setColorAt(i, c1.setHex(KL[Math.floor(q.z * 4) % 4])));
      const leg = (q, i, t) => { const k = Math.max(0, 1 - Math.max(0, q.v.t - 0.25 - q.z * 0.6) * 1.6); if (k <= 0) { m.setMatrixAt(i, NUL); return; } zet(q.s, q.d, q.h - q.R * 0.72 * k + Math.sin(t * 1.4 + q.z * 9) * 0.03); Q.identity(); m.setMatrixAt(i, M4.compose(P3, Q, S3.set(q.R * k, q.R * 0.72 * k, q.R * k))); };
      bl.forEach((q, i) => leg(q, i, 0)); tikken.push((R, t, dt) => { let raak = false; for (const v of per.wolk) klok(v, R.player, dt); bl.forEach((q, i) => { const ver = q.s - R.player.s; if (ver > 200 || ver < -70) return; leg(q, i, t); raak = true; }); if (raak) m.instanceMatrix.needsUpdate = true; });
    }
    // naast het vlot: in het water drijf je op een zwemband (een gele eend), in de lucht vangt een klein wolkje je op
    const band = new THREE.Mesh(M.lijm([[new THREE.TorusGeometry(1.15, 0.36, 9, 24).rotateX(Math.PI / 2), 0xffd23a], [M.rol(0.24, 0.7, 0, 0.5, -1.25), 0xffd23a], [M.bol(0.42, 0, 1.05, -1.3), 0xffd23a], [M.bol(0.2, 0, 0.98, -1.72, 1.3, 0.5, 1), 0xff7a1a], ...[-1, 1].flatMap((k) => [[M.bol(0.09, k * 0.17, 1.2, -1.62), 0x15161a], [M.bol(0.26, k * 1.35, 0.2, 0.1, 0.5, 0.6, 1.5), 0xffb81a]])]), vk), wolkje = RUIM ? new THREE.Mesh(ruimteModellen(THREE).schotel(1.25).translate(0, -0.42, 0), vk) : new THREE.Mesh(M.lijm([[0, 0, 0, 0.9], [0.9, -0.05, 0.2, 0.7], [-0.9, -0.05, 0.1, 0.7], [0.4, -0.05, 0.9, 0.7], [-0.4, -0.05, -0.9, 0.7], [0.5, -0.05, -0.8, 0.6], [-0.6, -0.05, 0.8, 0.6]].map(([x, y, z, R]) => [M.bol(R, x, y, z, 1, 0.55, 1, 10), 0xffffff])), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x8a7ab0, emissiveIntensity: 0.35 })); let kb = 0;
    for (const m of [band, wolkje]) { m.rotation.order = 'YXZ'; m.castShadow = true; m.visible = false; scene.add(m); }
    tikken.push((R, t, dt) => { const pl = R.player, h = pl.path === 0 && pl.mode === 'race' && pl.hoop, nat = h && h.soort === 'zee', lu = h && h.soort === 'lucht'; kb += ((nat || lu ? 1 : 0) - kb) * Math.min(1, dt * 12); if (nat) { band.userData.aan = true; wolkje.userData.aan = false; } if (lu) { wolkje.userData.aan = true; band.userData.aan = false; } for (const m of [band, wolkje]) { m.visible = kb > 0.05 && !!m.userData.aan; if (!m.visible) continue; P.at(pl.s, F); m.position.set(F.x + Math.cos(F.th) * pl.d, F.y + bankY(F, pl.d) + pl.h + (m === band ? 0.12 : -0.1) + Math.sin(t * 7) * 0.05, F.z + Math.sin(F.th) * pl.d); m.rotation.set(-Math.atan(F.sl), -F.th - Math.atan2(pl.vd, Math.max(pl.v, 4)), Math.sin(t * 5) * 0.06); m.scale.setScalar(kb); } });
  }

  // ---------- Speelgoedkamer: een rij dominostenen langs beide kanten die omvallen, vlak achter jou ----------
  if (W.jager === 'domino') {
    const st = []; for (const z of W.avalanches.filter((q) => q.path === 0)) for (let s = z.s0; s < z.s1; s += 3.1) for (const k of [-1, 1]) st.push({ s, k, u: 0, kl: (st.length >> 1) % 6 });
    if (st.length) {
      const M = modellen(THREE), KL = [0xe5352b, 0xff8a1f, 0xffc928, 0x2fae5a, 0x2f7de1, 0x9a5af0], g = M.lijm([[M.doos(2.1, 4.6, 0.62, 0, 2.3, 0), 0xffffff], [M.doos(1.8, 0.12, 0.68, 0, 2.3, 0), 0x2a2d34], ...[[-0.5, 3.1], [0.5, 3.9], [0, 3.5], [-0.5, 1.1], [0.5, 1.1]].flatMap(([x, y]) => [-1, 1].map((k) => [M.zet(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 12), x, y, k * 0.32, Math.PI / 2), 0x15161a]))]), m = inst(g, new THREE.MeshLambertMaterial({ vertexColors: true }), st.length), c1 = new THREE.Color();
      const leg = (q, i) => { P.at(q.s, F); const d = q.k < 0 ? F.wl - 1.3 : F.wr + 1.3, a = 1.18 * Math.min(1, q.u * q.u * 1.35) - (q.u >= 0.86 && q.u < 1.3 ? Math.sin((q.u - 0.86) * 14) * 0.03 : 0); zet(q.s, d, -0.15); E.set(-a - Math.atan(F.sl), -F.th, 0); Q.setFromEuler(E); m.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar(1))); };
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); st.forEach((q, i) => { leg(q, i); m.setColorAt(i, c1.setHex(KL[q.kl])); });
      tikken.push((R, t, dt) => { const pl = R.player, av = pl.av; let raak = false; st.forEach((q, i) => { const wil = av != null && pl.path === 0 && av > q.s - 3; if (wil && q.u < 1.4) { q.u = Math.min(1.4, q.u + dt * 2.6); leg(q, i); raak = true; } else if (q.u && (pl.s < q.s - 120)) { q.u = 0; leg(q, i); raak = true; } }); if (raak) m.instanceMatrix.needsUpdate = true; });
    }
  }

  // ---------- Reuzenschans: windzakken en witte strepen die met de wind meewaaien ----------
  if (W.wind && W.wind.length) {
    const M = modellen(THREE), vk = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), zakG = M.lijm([0, 1, 2, 3, 4].map((i) => [M.zet(new THREE.CylinderGeometry(0.42 - (i + 1) * 0.055, 0.42 - i * 0.055, 0.62, 10, 1, true), 0.31 + i * 0.6, 0, 0, 0, 0, -Math.PI / 2), i % 2 ? 0xffffff : 0xff4a1a])), paalG = M.lijm([[M.rol(0.07, 5, 0, 2.4, 0), 0xf2f5fa], [M.rol(0.1, 0.9, 0, 0.4, 0), 0xe5352b]]), pl0 = [];
    for (const z of W.wind) for (let s = z.s0 + 2; s < z.s1; s += 34) for (const k of [-1, 1]) { P.at(s, F); if ((k < 0 ? F.eL : F.eR) === 1) continue; pl0.push([s, k]); }
    if (pl0.length) {
      const palen = inst(paalG, vk, pl0.length), zak = inst(zakG, vk, pl0.length), pos = pl0.map(([s, k]) => { P.at(s, F); return { p: zet(s, (k < 0 ? F.wl : F.wr) + k * 1.4, 0).clone(), th: F.th, s }; }); pos.forEach((q, i) => palen.setMatrixAt(i, M4.makeTranslation(q.p.x, q.p.y, q.p.z))); zak.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      const N = 26, str = inst(new THREE.BoxGeometry(2.6, 0.035, 0.035), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false }), N, false); str.instanceMatrix.setUsage(THREE.DynamicDrawUsage); str.visible = false; let x0 = 0;
      tikken.push((R, t, dt) => { const pl = R.player; pos.forEach((q, i) => { const w = windOp(t, q.s), a = Math.min(1, Math.abs(w) / 4.5); P3.copy(q.p); P3.y += 4.75; E.set(0, -q.th + (w < 0 ? Math.PI : 0) + Math.sin(t * 5 + i) * 0.12, -(1 - a) * 1.25 + Math.sin(t * 9 + i * 2) * 0.07 * a); Q.setFromEuler(E); zak.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar(1.35))); }); zak.instanceMatrix.needsUpdate = true;
        const op = pl.path === 0 && !!opStuk(W.wind, pl.s); str.visible = op; if (!op) return; const w = windOp(t, pl.s); x0 += w * dt * 2.4; P.at(pl.s, F); const c = Math.cos(F.th), sn = Math.sin(F.th), y0 = F.y + bankY(F, 0) + pl.h; for (let i = 0; i < N; i++) { const a = (i * 0.618) % 1, b = (i * 0.383) % 1, d = ((((x0 + a * 34) % 34) + 34) % 34) - 17, v = 4 + b * 34; P3.set(F.x + c * (pl.d + d) + sn * v, y0 + 0.4 + ((i * 0.271) % 1) * 7 - v * 0.3, F.z + sn * (pl.d + d) - c * v); E.set(0, -F.th, 0); Q.setFromEuler(E); str.setMatrixAt(i, M4.compose(P3, Q, S3.set(Math.min(1.6, Math.abs(w) / 3.2), 1, 1))); } str.instanceMatrix.needsUpdate = true; });
    }
  }

  // ---------- wissels: een bord met een pijl boven elk spoor, en een karretje op het spoor dat bezet is ----------
  const wissels = (W.rails || []).filter((q) => q.naar), sporen = [];
  for (const w of wissels) for (const id of w.naar) { const q = W.rails.find((z) => z.id === id); if (q) sporen.push({ w, q }); }
  if (sporen.length) {
    const A = {}, op = (q, s, o) => { railAt(q, s, A); W.paths[q.path].at(s, F); o.position.set(F.x + Math.cos(F.th) * A.d, F.y + bankY(F, A.d) + A.h, F.z + Math.sin(F.th) * A.d); };
    const kist = new THREE.BoxGeometry(1.3, 0.8, 2.0), rood = new THREE.MeshLambertMaterial({ color: 0xe5352b }), geel = new THREE.MeshLambertMaterial({ color: 0xffc928 }), pijl = (() => { const sh = new THREE.Shape(); [[0, 0.75], [0.7, 0], [0.28, 0], [0.28, -0.75], [-0.28, -0.75], [-0.28, 0], [-0.7, 0]].forEach(([x, y], i) => sh[i ? 'lineTo' : 'moveTo'](x, y)); return new THREE.ShapeGeometry(sh); })();
    for (const z of sporen) {
      const eigen = W.basis === 'mijn' ? 'mijnkar' : W.basis === 'kabel' ? 'gondel' : null, kar = new THREE.Group(); if (eigen) { const M = modellen(THREE), m = new THREE.Mesh(M[eigen](), new THREE.MeshLambertMaterial({ vertexColors: true })); m.rotation.y = Math.PI / 2; if (eigen === 'gondel') { m.position.y = 1.9; m.scale.setScalar(1.25); } kar.add(m); }
      const b = new THREE.Mesh(kist, rood), n = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 2.1), geel), kop = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.3, 10).rotateZ(Math.PI / 2), geel); b.position.y = 0.6; n.position.y = 1.0; kop.position.set(0, 0.6, 1.0); if (!eigen) kar.add(b, n, kop); kar.traverse((o) => { o.castShadow = true; });
      op(z.q, z.q.s0 + (z.q.s1 - z.q.s0) * KAR, kar); kar.rotation.y = -F.th; scene.add(kar); z.kar = kar;
      const bord = new THREE.Group(), vlak = new THREE.Mesh(new THREE.CircleGeometry(1.15, 24), new THREE.MeshBasicMaterial({ color: 0x15161a, fog: false })), p = new THREE.Mesh(pijl, new THREE.MeshBasicMaterial({ color: 0x45e06a, fog: false })), x = new THREE.Group(), xm = new THREE.MeshBasicMaterial({ color: 0xff3b30, fog: false }); for (const k of [-1, 1]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 1.7), xm); s.rotation.z = k * Math.PI / 4; x.add(s); }
      p.position.z = x.position.z = 0.04; bord.add(vlak, p, x); op(z.q, z.q.s0 + 8, bord); bord.position.y += 3.4; bord.rotation.y = -F.th; scene.add(bord); z.p = p; z.x = x; z.bord = bord;
    }
    tikken.push((R, t) => { const pl = R.player; for (const z of sporen) { const ver = z.q.s0 - pl.s, dicht = z.q.vast != null && pl.s > z.q.s0 - 1 ? !!z.q.vast : karOp(z.q, t); z.kar.visible = dicht && ver < 220 && ver > -60; z.bord.visible = ver < 160 && ver > -10; z.p.visible = !dicht; z.x.visible = dicht; } });
  }
  // ---------- reuzenraderen: een groot wiel met bakjes, half in de grond. Jij zit in het gele bakje ----------
  const raden = (W.rails || []).filter((q) => q.soort === 'rad');
  if (raden.length) {
    const { R: RR, hoog, len } = RAD, NB = 14, vk = new THREE.MeshLambertMaterial({ vertexColors: true }), M = modellen(THREE), KL = [0xff3b5c, 0x2f8dff, 0x45d86a, 0xff8a2a, 0xc05aff, 0x2ad8c8, 0xff6ab0];
    const bak = (k) => M.lijm([[M.zet(new THREE.CylinderGeometry(1.5, 1.15, 1.1, 12, 1, true), 0, -0.1, 0), k], [M.zet(new THREE.CylinderGeometry(1.15, 1.15, 0.1, 12), 0, -0.62, 0), 0x3a2a4a], [M.zet(new THREE.TorusGeometry(1.5, 0.09, 6, 16), 0, 0.45, 0, Math.PI / 2), 0xfff6d8], [M.kegel(1.75, 0.9, 0, 3.1, 0, 0, 0, 0, 12), k], [M.bol(0.16, 0, 3.6, 0), 0xffd23a], ...[0, 1, 2, 3].map((i) => [M.rol(0.05, 2.3, Math.cos(i * 1.571 + 0.78) * 1.3, 1.55, Math.sin(i * 1.571 + 0.78) * 1.3), 0xfff6d8])]);
    for (const q of raden) {
      const wiel = new THREE.Group(), delen = [], kant = Math.sign(q.pts[0][0]) || 1, z0 = 1.9; for (const z of [-z0, z0]) { delen.push([new THREE.TorusGeometry(RR, 0.28, 6, 64).translate(0, 0, z), 0xff4a8a], [new THREE.TorusGeometry(RR * 0.62, 0.16, 5, 48).translate(0, 0, z), 0x45d2ff]); for (let i = 0; i < NB; i++) { const a = (i + 0.5) * 6.2832 / NB; delen.push([new THREE.CylinderGeometry(0.11, 0.11, RR, 5).translate(0, RR / 2, 0).rotateZ(a).translate(0, 0, z), i % 2 ? 0xffd23a : 0xfff6d8]); } }
      const vast = new THREE.Mesh(M.lijm(delen), vk); vast.castShadow = true; wiel.add(vast); wiel.add(new THREE.Mesh(M.lijm([[M.zet(new THREE.CylinderGeometry(1.8, 1.8, 5, 14), 0, 0, 0, Math.PI / 2), 0xffd23a]]), vk));
      { const pos = [], kl = [], c = new THREE.Color(); for (const [r2, n] of [[RR, 120], [RR * 0.62, 60]]) for (let i = 0; i < n; i++) { const a = i * 6.2832 / n; for (const z of [-z0 - 0.4, z0 + 0.4]) { pos.push(Math.cos(a) * r2, Math.sin(a) * r2, z); c.setHex([0xffe26a, 0xff5a8a, 0x6ad8ff][i % 3]); kl.push(c.r, c.g, c.b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(kl, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.75, vertexColors: true, fog: false, sizeAttenuation: true })); wiel.add(p); }
      P.at(q.s0, F); const th = F.th, y0 = F.y, k0 = q.pts[0][0]; P.at(q.s0 + len, F); const cx = F.x + Math.cos(F.th) * k0, cz = F.z + Math.sin(F.th) * k0; wiel.position.set(cx, y0 + hoog, cz); wiel.rotation.order = 'YXZ'; wiel.rotation.y = -th + Math.PI / 2; scene.add(wiel);   // het vlak van het wiel staat in de rijrichting
      const bakken = []; for (let i = 0; i < NB; i++) { const b = new THREE.Mesh(i ? bak(KL[i % 7]) : bak(0xffd23a), vk); b.castShadow = true; wiel.add(b); bakken.push(b); }
      const poten = [[M.zet(new THREE.CylinderGeometry(0.7, 0.7, 7, 12), 0, 0, kant * 4.6, Math.PI / 2), 0xe5352b]]; for (const z of [kant * 3.6, kant * 7.6]) for (const k of [-1, 1]) poten.push([M.zet(new THREE.CylinderGeometry(0.4, 0.55, 46, 8), k * 9, -20, z, 0, 0, k * 0.4), 0xfff6ea]); /* enkel aan de buitenkant: binnenin staat er niets in je lijn */ const st = new THREE.Mesh(M.lijm(poten), vk); st.position.copy(wiel.position); st.rotation.copy(wiel.rotation); st.castShadow = true; scene.add(st);
      const a0 = Math.atan2(-hoog, -len), om = 42 / 3.6 / RR * 1.15; let hoek = 0, wasOp = false;
      tikken.push((R, t, dt) => {
        const pl = R.player, op = pl.rail === q, ver = q.s0 - pl.s; wiel.visible = st.visible = ver < 620 && ver > -160 && pl.path === 0; if (!wiel.visible) return;
        if (op) { const u = Math.min(1, (pl.s - q.s0) / len), x = -len * (1 - u), a = Math.atan2(Math.sqrt(Math.max(0, RR * RR - x * x)), x), d = a > 0 && u > 0.02 ? a : a0; hoek = d; wasOp = true; } else hoek -= om * dt;
        vast.rotation.z = hoek; wiel.children[2].rotation.z = hoek;
        bakken.forEach((b, i) => { const a = hoek + i * 6.2832 / NB; b.position.set(Math.cos(a) * RR, Math.sin(a) * RR, 0); });
      });
    }
  }

  // ---------- het piratenschip: een stevig raam boven de piste waar het schip aan hangt ----------
  const schepen = W.obstacles.filter((o) => o.dier && o.dier.soort === 'schip');
  if (schepen.length) {
    const M = modellen(THREE), vk = new THREE.MeshLambertMaterial({ vertexColors: true });
    for (const o of schepen) { P.at(o.dier.s0, F); const H = o.dier.arm + 2.4, w = (F.wr - F.wl) / 2 + 2.6, L = Math.hypot(w, H + 1.5), a = Math.atan2(w, H + 1.5), d = []; for (const z of [-1.7, 1.7]) { for (const k of [-1, 1]) d.push([M.zet(new THREE.CylinderGeometry(0.3, 0.42, L, 8), k * w / 2, (H - 1.5) / 2, z, 0, 0, k * a), 0xffd23a]); } d.push([M.zet(new THREE.CylinderGeometry(0.4, 0.4, 4.6, 10), 0, H, 0, Math.PI / 2), 0xe5352b], [M.bol(0.8, 0, H, 2.3), 0xffd23a], [M.bol(0.8, 0, H, -2.3), 0xffd23a]);
      const m = new THREE.Mesh(M.lijm(d), vk); m.position.set(F.x, F.y, F.z); m.rotation.y = -F.th; m.castShadow = true; scene.add(m); }
  }

  // ---------- wildwaterbaan: op het water zit je in een uitgeholde boomstam ----------
  if (W.basis === 'water' && W.water.length) {
    const M = modellen(THREE), h = 0x8a5426, stam = new THREE.Mesh(M.lijm([[M.zet(new THREE.CylinderGeometry(0.74, 0.62, 3.1, 14, 1, true, -Math.PI / 2, Math.PI), 0, 0.62, 0, Math.PI / 2, 0, 0), h], ...[-1.55, 1.55].map((z) => [M.zet(new THREE.CylinderGeometry(0.74, 0.74, 0.16, 14, 1, false, -Math.PI / 2, Math.PI), 0, 0.62, z, Math.PI / 2), 0xd9a868]), ...[-1, 1].map((k) => [M.doos(0.14, 0.12, 3.1, k * 0.72, 0.64, 0), 0xb07a3c])]), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); stam.castShadow = true; stam.rotation.order = 'YXZ'; stam.visible = false; scene.add(stam); let k = 0;
    tikken.push((R, t, dt) => { const pl = R.player, op = pl.path === 0 && pl.mode === 'race' && !pl.rail && W.water.some((z) => pl.s > z.s0 && pl.s < z.s1); k += ((op ? 1 : 0) - k) * Math.min(1, dt * 9); stam.visible = k > 0.05 && !pl.rail; if (!stam.visible) return; P.at(pl.s, F); stam.position.set(F.x + Math.cos(F.th) * pl.d, F.y + bankY(F, pl.d) + pl.h - 0.1 + Math.sin(t * 5) * 0.04 - (1 - k) * 0.5, F.z + Math.sin(F.th) * pl.d); stam.rotation.set(-Math.atan(F.sl) * (pl.air ? 0.6 : 1), -F.th - Math.atan2(pl.vd, Math.max(pl.v, 4)) * 1.2, Math.sin(t * 3) * 0.05 - pl.vd * 0.02); stam.scale.setScalar(k); });
  }
  // ---------- Mijnschacht: op de rails zit je in een mijnkarretje, met een lamp ----------
  if (W.basis === 'mijn') {
    const M = modellen(THREE), h = 0x6a5a4a, y = 0x9aa4b0, kar = new THREE.Mesh(M.lijm([...[-1, 1].flatMap((k) => [[M.doos(0.1, 0.62, 2.5, k * 0.78, 0.45, 0), h], [M.doos(0.16, 0.1, 2.6, k * 0.78, 0.78, 0), y], ...[-0.8, 0.8].flatMap((z) => [[M.rol(0.27, 0.12, k * 0.62, 0.16, z, 0, 0, Math.PI / 2, 0.27, 14), 0x3a4250]])]), [M.doos(1.6, 0.62, 0.1, 0, 0.45, -1.25), h], [M.doos(1.7, 0.1, 0.16, 0, 0.78, -1.25), y], [M.doos(1.6, 0.62, 0.1, 0, 0.45, 1.25), h], [M.doos(1.5, 0.08, 2.4, 0, 0.18, 0), 0x4a3c30], [M.bol(0.17, 0, 0.62, -1.38), 0xfff6c8]]), new THREE.MeshLambertMaterial({ vertexColors: true })); kar.castShadow = true; kar.rotation.order = 'YXZ'; kar.visible = false; scene.add(kar); let k = 0; const A = {};
    tikken.push((R, t, dt) => { const pl = R.player, q = pl.rail; k += ((q ? 1 : 0) - k) * Math.min(1, dt * 14); kar.visible = !!q && k > 0.05; if (!kar.visible) return; railAt(q, pl.s, A); P.at(pl.s, F); kar.position.set(F.x + Math.cos(F.th) * A.d, F.y + bankY(F, A.d) + A.h + 0.04 + Math.abs(Math.sin(t * 21)) * 0.03, F.z + Math.sin(F.th) * A.d); railAt(q, Math.min(q.s1, pl.s + 1.5), A); const h1 = A.h, d1 = A.d; railAt(q, pl.s, A); kar.rotation.set(Math.atan((h1 - A.h) / 1.5 - F.sl), -F.th - Math.atan((d1 - A.d) / 1.5), -(A.rol || 0) * 6.2832); kar.scale.setScalar(k); });
  }
  return tikken.length ? (R, t, dt) => { for (const f of tikken) f(R, t, dt); } : null;
}
