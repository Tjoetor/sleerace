// Het beeld van de nieuwe dingen uit ronde 3, tweede helft (24 dec; de regels staan in kick11.js):
//   hoepel      een brandende hoepel (Circus): vlammen rond een gouden ring. Je springt erdoor en het vuur slaat uit
//   lichtbaan   rijstroken van licht (Neonstad): één groene met pijlen die vooruit lopen, en borden erboven zoals op de snelweg
//   lading      de bliksems die je al ving (Onweer) draaien rond je slee, tot je er drie hebt
//   geiser      stoom en een straal water als je erop springt (Uitbarsting)
import { modellen } from './dieren3d.js';
import { vormhulp } from './vormhulp.js';
import { baanhulp } from './baanhulp.js';
import { lichtNu, LADINGEN } from './kick11.js';

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, rnd = (a) => (Math.random() - 0.5) * 2 * a, gok = (i, k = 0) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

export function kick11Beeld({ THREE, W, scene, F, bankY, glow }) {
  const hoepels = W.hoepels || [], banen = W.lichtbanen || [], laadt = W.obstacles.some((o) => o.dier && o.dier.raak === 'laad'), geisers = (W.pads || []).filter((p) => p.vel === 'geiser'); if (!hoepels.length && !banen.length && !laadt && !geisers.length) return null;
  const tikken = [], M = modellen(THREE), V = vormhulp(THREE, M), { lijm, zet, bol, doos, rol } = M, { twee, ring } = V, P3 = new THREE.Vector3(), M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), S3 = new THREE.Vector3(), NUL = new THREE.Matrix4().makeScale(0, 0, 0);
  const { P, zet: plek, lint, inst } = baanhulp({ THREE, W, scene, F, bankY, P3 }), vk = new THREE.MeshLambertMaterial({ vertexColors: true });

  // =============================================================================================== brandende hoepels
  if (hoepels.length) {
    const NV = 30, n = hoepels.length, gm = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x7a3a08 }), ringG = lijm([[ring(1, 0.052, 0, 0, 0, 0, 0, 0, 40, PI * 2, 8), 0xffc93a], ...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 2 * PI; return [zet(new THREE.CylinderGeometry(0.075, 0.075, 0.17, 10), Math.cos(a), Math.sin(a), 0, 0, 0, a + PI / 2), i % 2 ? 0xe0282f : 0xfff2d8]; })]), rm = inst(ringG, gm, n);
    // de paal eronder (hoepels op de grond) of de twee touwen erboven (hoepels in de lucht)
    const voet = inst(lijm([...twee((s) => [[doos(0.16, 1, 0.16, s * 0.72, 0.5, 0), 0xe0282f], [rol(0.5, 0.05, s * 0.72, 0.02, 0, 0, 0, 0, 0.44, 14), 0xffc93a]])]), vk, n), touw = inst(lijm(twee((s) => [[rol(0.035, 1, s * 0.62, 0.5, 0), 0xf0e0c0]])), vk, n, false);
    // een vlam: buiten oranje, binnen geel. Ze wijst naar +y
    const vlam = (() => { const pr = [[0, 0], [0.2, 0.1], [0.27, 0.32], [0.2, 0.62], [0.08, 0.9], [0, 1.1]].map(([a, b]) => new THREE.Vector2(a, b)); return lijm([[new THREE.LatheGeometry(pr, 7), (x, y) => (y > 0.62 ? 0xff5a12 : y > 0.3 ? 0xff9a1a : 0xffd23a)], [new THREE.LatheGeometry(pr, 6).scale(0.62, 0.66, 0.62).translate(0, -0.02, 0.12), 0xfff6b0]]); })(), vm = inst(vlam, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false }), n * NV, false);
    const krans = inst(new THREE.TorusGeometry(1, 0.2, 6, 34), new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), n, false), GR = new THREE.Matrix4(), TN = hoepels.map(() => null); for (const m of [rm, voet, touw, vm, krans]) m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); let st = 0;
    tikken.push((R, t, dt) => {
      const pl = R.player; let zicht = false; st += dt; const vonk = st > 0.05; if (vonk) st = 0;
      hoepels.forEach((q, i) => {
        const x = q.s - pl.s, aan = pl.path === 0 && x < 300 && x > -14; if (!aan) { rm.setMatrixAt(i, NUL); voet.setMatrixAt(i, NUL); touw.setMatrixAt(i, NUL); krans.setMatrixAt(i, NUL); for (let j = 0; j < NV; j++) vm.setMatrixAt(i * NV + j, NUL); TN[i] = q.t; return; } zicht = true;
        const u = q.t != null ? W.t - q.t : -1, wijd = u >= 0 ? 1 + 0.34 * Math.sin(clamp(u / 0.5, 0, 1) * PI) : 1, r = (q.r + 0.28) * wijd, zw = q.zoek ? Math.sin(t * 1.7 + i) * 0.05 : 0; plek(q.s, q.d, q.h); const px = P3.x, py = P3.y, pz = P3.z, th = F.th, by = py - q.h, c = Math.cos(th), sn = Math.sin(th); E.set(0, -th, zw); Q.setFromEuler(E); GR.compose(P3, Q, S3.set(r, r, r)); rm.setMatrixAt(i, GR); krans.setMatrixAt(i, GR);
        if (q.zoek) { voet.setMatrixAt(i, NUL); touw.setMatrixAt(i, M4.compose(P3.set(px, py + r * 0.74, pz), Q, S3.set(r, 14, 1))); } else { touw.setMatrixAt(i, NUL); E.set(0, -th, 0); Q.setFromEuler(E); voet.setMatrixAt(i, M4.compose(P3.set(px, by, pz), Q, S3.set(r, Math.max(0.1, q.h - r * 0.66), 1))); }
        for (let j = 0; j < NV; j++) { const a = (j + 0.5 * (j % 2)) / NV * 2 * PI + 0.1, op = Math.sin(a), k = 0.62 + 0.34 * Math.sin(t * 17 + j * 2.1 + i) + 0.2 * Math.sin(t * 29 + j * 3.7), uit = a - PI / 2, naarOp = Math.atan2(Math.sin(uit) * 0.62, Math.cos(uit) * 0.62 + 0.55), L = (0.62 + 0.38 * Math.max(0, op)) * (u >= 0 && u < 0.5 ? 1.9 : 1) * Math.max(0.3, k) * 1.25; E.set(0, 0, naarOp); Q.setFromEuler(E); M5.compose(P3.set(Math.cos(a), op, 0), Q, S3.set(0.62 / r * 1.3, L / r, 0.62 / r * 1.3)); vm.setMatrixAt(i * NV + j, M4.multiplyMatrices(GR, M5)); }
        if (vonk && x < 90) { const a = Math.random() * 2 * PI, X = Math.cos(a) * r; glow(px + c * X, py + Math.sin(a) * r, pz + sn * X, rnd(1.2), 2 + Math.random() * 3, rnd(1.2), 0.6, 0.12, 0.03, Math.random() < 0.5 ? 0xffc83a : 0xff7a1a, 1, 1, -1, 0.06); if (Math.random() < 0.5) glow(px + c * X, py + r, pz + sn * X, rnd(0.5), 1.6, rnd(0.5), 0.9, 0.3, 1.0, 0x5a4038, 0.3, 4, -1); }
        if (q.t != null && TN[i] == null) { const f = pl.v * 0.86; for (let j = 0; j < 40; j++) { const a = j / 40 * 2 * PI, X = Math.cos(a), Y2 = Math.sin(a); glow(px + c * X * r, py + Y2 * r, pz + sn * X * r, sn * f + c * X * (5 + Math.random() * 6), Y2 * (4 + Math.random() * 6) + 1, -c * f + sn * X * (5 + Math.random() * 6), 0.45 + Math.random() * 0.4, 0.17, 0.05, [0xffe07a, 0xffa21a, 0xff6a1a][j % 3], 1, 1, 8, 0.05); } } TN[i] = q.t;
      });
      for (const m of [rm, voet, touw, vm, krans]) { m.visible = zicht; if (zicht) m.instanceMatrix.needsUpdate = true; }
    });
  }

  // =============================================================================================== rijstroken van licht
  if (banen.length) {
    const doek = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 4; return x; };
    // de strook: een lichte rand links en rechts, en pijlen naar voren (boven in het beeld = vooruit)
    const strook = doek(128, 256, (g) => { const z = g.createLinearGradient(0, 0, 128, 0); for (const [u, a] of [[0, 0.95], [0.07, 0.95], [0.1, 0.3], [0.5, 0.18], [0.9, 0.3], [0.93, 0.95], [1, 0.95]]) z.addColorStop(u, `rgba(255,255,255,${a})`); g.fillStyle = z; g.fillRect(0, 0, 128, 256); g.fillStyle = 'rgba(255,255,255,0.95)'; for (const y of [0, 128]) { g.beginPath(); g.moveTo(24, y + 92); g.lineTo(64, y + 44); g.lineTo(104, y + 92); g.lineTo(104, y + 66); g.lineTo(64, y + 18); g.lineTo(24, y + 66); g.closePath(); g.fill(); } }), dwars = doek(128, 256, (g) => { const z = g.createLinearGradient(0, 0, 128, 0); for (const [u, a] of [[0, 0.8], [0.05, 0.8], [0.08, 0.16], [0.5, 0.1], [0.92, 0.16], [0.95, 0.8], [1, 0.8]]) z.addColorStop(u, `rgba(255,255,255,${a})`); g.fillStyle = z; g.fillRect(0, 0, 128, 256); g.fillStyle = 'rgba(255,255,255,0.34)'; for (const y of [30, 158]) g.fillRect(22, y, 84, 22); });
    const bord = (f) => doek(128, 128, (g) => { g.lineCap = g.lineJoin = 'round'; g.lineWidth = 17; f(g); }), pijl = bord((g) => { g.strokeStyle = '#5affa0'; g.beginPath(); g.moveTo(64, 20); g.lineTo(64, 104); g.moveTo(28, 70); g.lineTo(64, 106); g.lineTo(100, 70); g.stroke(); }), kruis = bord((g) => { g.strokeStyle = '#ff4a5a'; g.beginPath(); g.moveTo(32, 32); g.lineTo(96, 96); g.moveTo(96, 32); g.lineTo(32, 96); g.stroke(); });
    const KG = new THREE.Color(0x2aff8a), KR = new THREE.Color(0xff2a4a), KW = new THREE.Color(0xffe03a), bm = { p: new THREE.MeshBasicMaterial({ map: pijl, transparent: true, fog: false, toneMapped: false }), k: new THREE.MeshBasicMaterial({ map: kruis, transparent: true, fog: false, toneMapped: false }) }, kast = lijm([[doos(2.5, 2.5, 0.24, 0, 0, 0), 0x12182c], [doos(2.7, 0.12, 0.34, 0, 1.3, 0), 0x2ae8ff], [doos(2.7, 0.12, 0.34, 0, -1.3, 0), 0xff2ad0], [doos(0.12, 1.4, 0.12, 0, 2.0, 0), 0x4a5678]]), pm = new THREE.PlaneGeometry(2.0, 2.0);
    for (const z of banen) {
      const groen = strook.clone(), rood = dwars.clone(), stroken = z.banen.map((d) => { const m = new THREE.MeshBasicMaterial({ map: rood, transparent: true, depthWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), l = lint(z.s0, z.s1, () => d - 2.2, () => d + 2.2, 0.075, m, { stap: 2, uvS: 9, uvB: 1, NW: 2 }); l.renderOrder = 1; return { m, l }; });
      // portalen met een bord boven elke strook
      const portalen = []; for (let s = z.s0 + 6; s < z.s1 - 30; s += 84) { const g = new THREE.Group(); plek(s, 0, 0); g.position.copy(P3); g.rotation.y = -F.th; const wl = F.wl - 1.4, wr = F.wr + 1.4, y = 9.6, a = new THREE.Mesh(lijm([...[wl, wr].map((x) => [doos(0.5, y + 5, 0.5, x, y / 2 - 2.0, 0), 0x2a3454]), [doos(wr - wl, 0.34, 0.5, (wl + wr) / 2, y + 0.4, 0), 0x2a3454], [doos(wr - wl, 0.08, 0.54, (wl + wr) / 2, y + 0.62, 0), 0x2ae8ff], [doos(wr - wl, 0.08, 0.54, (wl + wr) / 2, y + 0.18, 0), 0xff2ad0]]), vk); g.add(a); const bl = z.banen.map((d) => { const k = new THREE.Mesh(kast, vk), b = new THREE.Mesh(pm, bm.k); k.position.set(d, y - 2.1, 0); b.position.set(d, y - 2.1, 0.14); g.add(k, b); return b; }); scene.add(g); portalen.push({ s, g, bl }); }
      tikken.push((R, t) => {
        const pl = R.player, zicht = pl.path === 0 && pl.s > z.s0 - 330 && pl.s < z.s1 + 40; for (const { l } of stroken) l.visible = zicht; for (const p of portalen) p.g.visible = zicht && p.s - pl.s < 330 && p.s - pl.s > -30; if (!zicht) return;
        const l = lichtNu(z, W.t || 0), knip = l.over < 0.75 && Math.floor(l.over / 0.19) % 2 === 0;   // rustig knipperen, hoogstens drie keer per tel
        groen.offset.y = -(t * 2.6) % 1; rood.offset.y = 0;
        stroken.forEach(({ m }, i) => { const g = i === l.nu; if (m.map !== (g ? groen : rood)) { m.map = g ? groen : rood; m.needsUpdate = true; } m.color.copy(g ? KG : i === l.straks && l.over < 0.75 ? (knip ? KW : KR) : KR); m.opacity = g ? 0.95 : i === l.straks && knip ? 0.95 : 0.5; for (const p of portalen) p.bl[i].material = g || (i === l.straks && knip) ? bm.p : bm.k; });
        if (Math.random() < 0.5 && Math.abs(pl.d - z.banen[l.nu]) < 2.4 && pl.s > z.s0 && pl.s < z.s1) { P.at(pl.s + 1, F); plek(pl.s + 1, z.banen[l.nu] + (Math.random() < 0.5 ? -2.1 : 2.1), 0.2); glow(P3.x, P3.y, P3.z, Math.sin(F.th) * pl.v * 0.7, 3 + Math.random() * 3, -Math.cos(F.th) * pl.v * 0.7, 0.4, 0.14, 0.04, 0x7affb8, 1, 1, 3, 0.06); }
      });
    }
  }

  // =============================================================================================== gevangen bliksems
  if (laadt) {
    const mini = inst(M.lading().translate(0, -1, 0).scale(0.4, 0.4, 0.4), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), LADINGEN - 1, false); let was = 0, vol = 0;
    tikken.push((R, t, dt) => {
      const pl = R.player, n = (pl.laadN || 0) % LADINGEN; mini.visible = n > 0 && pl.path === 0; vol = Math.max(0, vol - dt);
      if ((pl.laadN || 0) > was) { P.at(pl.s, F); plek(pl.s, pl.d, 1.0); const f = pl.v * 0.92, dol = n === 0; if (dol) vol = 0.5; for (let i = 0; i < (dol ? 46 : 22); i++) { const a = Math.random() * 6.3, v = 4 + Math.random() * (dol ? 11 : 6); glow(P3.x, P3.y + rnd(0.8), P3.z, Math.sin(F.th) * f + Math.cos(a) * v, rnd(6) + 2, -Math.cos(F.th) * f + Math.sin(a) * v, 0.3 + Math.random() * 0.35, 0.15, 0.04, [0xffffff, 0x9ae8ff, 0xfff2a0][i % 3], 1, 1, 6, 0.06); } glow(P3.x, P3.y, P3.z, Math.sin(F.th) * pl.v, 0, -Math.cos(F.th) * pl.v, 0.22, 2, dol ? 9 : 5, 0xbfeaff, 0.85); }
      was = pl.laadN || 0; if (!mini.visible) return; P.at(pl.s, F); for (let i = 0; i < LADINGEN - 1; i++) { if (i >= n) { mini.setMatrixAt(i, NUL); continue; } const a = t * 4.4 + i * PI; plek(pl.s, pl.d, 1.15 + (pl.h || 0) + Math.sin(t * 6 + i * 2) * 0.16); P3.x += Math.cos(a) * 1.25; P3.z += Math.sin(a) * 1.25; E.set(gok(Math.floor(t * 20) + i) * 6, gok(Math.floor(t * 20) + i, 1) * 6, 0); Q.setFromEuler(E); mini.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar(1 + 0.2 * Math.sin(t * 13 + i)))); } mini.instanceMatrix.needsUpdate = true;
    });
  }

  // =============================================================================================== geisers: stoom, en een zuil van water als je springt
  if (geisers.length) {
    let st = 0; const spuit = geisers.map(() => 9);
    tikken.push((R, t, dt) => {
      const pl = R.player; st += dt; const nu = st > 0.05; if (nu) st = 0;
      geisers.forEach((p, i) => {
        const x = p.s - pl.s; spuit[i] += dt; if (x > 110 || x < -30 || pl.path !== 0) return; for (const r of R.racers) if (r.path === 0 && r.air && Math.abs(r.s - p.s) < 1.6 && Math.abs(r.d - p.d) < p.hw + 0.5 && r.h < 2 && spuit[i] > 0.5) spuit[i] = 0; if (!nu) return; plek(p.s, p.d, 0.3);
        const eig = spuit[i] < 0.6, mee = eig && Math.abs(x) < 30 ? pl.v * 0.7 : 0; if (eig) for (let k = 0; k < 5; k++) glow(P3.x + rnd(1.2), P3.y, P3.z + rnd(1.2), Math.sin(F.th) * mee + rnd(2.4), 13 + Math.random() * 9, -Math.cos(F.th) * mee + rnd(2.4), 0.6 + Math.random() * 0.4, 0.4, 1.3, k % 2 ? 0xdff8ff : 0x9ae4ff, 0.85, 2, 20); else if (x > 8 && Math.random() < 0.7) glow(P3.x + rnd(0.8), P3.y + 0.3, P3.z + rnd(0.8), rnd(0.6), 3.4 + Math.random() * 2, rnd(0.6), 0.9, 0.7, 2.2, 0xf4fbff, 0.4, 4, -1);
      });
    });
  }
  void ss; return (R, t, dt) => { for (const f of tikken) f(R, t, dt); };
}
