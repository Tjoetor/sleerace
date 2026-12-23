// Het beeld van de nieuwe dingen uit ronde 2 (23 dec; de regels staan in kick9.js; de arend staat in arend3d.js).
// Het hondenspan (Huskyrit): zes husky's in drie paren aan een touw voor je slee, en de haas die oversteekt.
// De sleeën van de anderen krijgen vier honden. Aan het einde van het stuk laten ze los en rennen ze links en rechts het bos in.
import { opStuk } from './stunts.js';
import { SPAN, haasPlek } from './kick9.js';
import { modellen } from './dieren3d.js';
import { baanhulp } from './baanhulp.js';
import { arendBeeld } from './arend3d.js';

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export function kick9Beeld({ THREE, W, scene, F, bankY, glow }) {
  const tikken = [], M4 = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), N3 = new THREE.Vector3(), ZZ = new THREE.Vector3(0, 0, 1);

  if (W.span && W.span.length) {
    const M = modellen(THREE), { P, zet, inst } = baanhulp({ THREE, W, scene, F, bankY, P3 }), nacht = W.night || W.licht === 'nacht', mat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: nacht ? 0x1c2230 : 0 });
    const NM = 40, SC = 1.32, honden = Array.from({ length: 6 }, (_, v) => inst(M.husky(v), mat, NM)), touw = inst(new THREE.CylinderGeometry(0.028, 0.028, 1, 6).rotateX(PI / 2), new THREE.MeshLambertMaterial({ color: 0xc8322b }), 60, false), haas = [0, 1].map((v) => inst(M.haasje(v), mat, 1)), n = new Array(6).fill(0), st = new Map(); let nt = 0;
    for (const m of [...honden, touw, ...haas]) { m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); }
    const lijn = (a, b, dik = 1) => { if (nt >= 60) return; N3.subVectors(b, a); const L = N3.length(); if (L < 0.01) return; Q.setFromUnitVectors(ZZ, N3.multiplyScalar(1 / L)); touw.setMatrixAt(nt++, M4.compose(P3.addVectors(a, b).multiplyScalar(0.5), Q, S3.set(dik, dik, L))); };
    // één hond: x meter voor de slee, z opzij, kijkrichting `h` t.o.v. de baan
    const hond = (vacht, fase, s, d, y, h, sc) => { P.at(clamp(s, 0, P.len - 2), F); const g = Math.floor(fase) % 2, v = vacht * 2 + g; if (n[v] >= NM) return null; const p = zet(clamp(s, 0, P.len - 2), d, y + (g ? 0.1 : 0.03) * sc), knik = Math.sin(fase * PI) * 0.07; E.set(0, -F.th + PI / 2 - h, -Math.atan(F.sl) + knik, 'YXZ'); Q.setFromEuler(E); honden[v].setMatrixAt(n[v]++, M4.compose(p, Q, S3.setScalar(sc))); return p; };
    tikken.push((R, t, dt) => {
      n.fill(0); nt = 0; const pl = R.player;
      for (const r of R.racers) {
        if (r.path !== 0 || Math.abs(r.s - pl.s) > 150 || (r !== pl && r.s < pl.s - 12)) { st.delete(r); continue; }
        const z = r.mode === 'race' ? opStuk(W.span, r.s) : null; let q = st.get(r); if (z && (!q || q.z !== z)) { q = { z, t: 0, uit: 0, k: 0, fase: Math.random() * 2, v: r.v }; st.set(r, q); } if (!q) continue;
        q.t += dt; if (!z) q.uit += dt; else { q.uit = 0; q.v = r.v; q.s = r.s; q.d = r.d; } if (q.uit > 1.7) { st.delete(r); continue; }
        const eig = r === pl, paren = eig ? 3 : 2, in_ = ss(q.t / 0.55), ruk = r.rukT > 0 ? r.rukK * Math.min(1, r.rukT * 4) : 0; q.k += ((ruk * 1.5 + clamp((r.vd || 0) * 0.13, -0.9, 0.9)) - q.k) * Math.min(1, dt * 7); q.fase += dt * (7 + r.v * 0.09);
        if (q.uit) { q.s += q.v * 1.02 * dt; } const los = q.uit, sc = SC * (los ? Math.min(1, (1.7 - los) * 4) : 0.6 + 0.4 * in_), hier = Math.max(0, r.air ? 0 : 0); void hier;
        // het lange touw loopt van de slee naar het voorste paar; elk paar hangt er met twee korte touwen aan
        const kop = zet(clamp(r.s + 1.15, 0, P.len - 2), r.d, 0.42 + Math.max(0, r.h)).clone(); let vorig = kop;
        for (let i = 0; i < paren; i++) {
          const x = 2.75 + i * 1.75, wijd = eig ? [1.42, 1.2, 0.86][i] : 0.5, buig = q.k * ((x / 6.4) ** 1.3), s = q.s + x * (0.35 + 0.65 * in_), d0 = clamp(q.d + buig, -99, 99), midden = zet(clamp(s - 0.75, 0, P.len - 2), d0, 0.72).clone();
          if (!los && in_ > 0.8) { lijn(vorig, midden, 1.25); vorig = midden; }
          for (const k of [-1, 1]) { const zij = k * (wijd + (1 - in_) * 5 + los * los * 7 + los * 2.6), f = q.fase + i * 0.7 + (k > 0 ? 0.45 : 0), h = clamp(buig * 0.22 + (los ? k * Math.min(1.1, los * 1.6) : 0) - (1 - in_) * k * 0.7, -1.2, 1.2); const p = hond((i + (k > 0 ? 1 : 0) + (eig ? 0 : 1)) % 3, f, s + (k > 0 ? 0.18 : 0), d0 + zij, los ? 0 : 0, h, sc); if (p && !los && in_ > 0.8) { A.copy(p); A.y += 0.86; lijn(midden, A, 0.8); } }
          // sneeuw die onder hun poten opspat: laag, aan de buitenkant en bijna even snel als zij, anders waait ze in de camera en zie je de honden niet meer
          if (eig && !los && Math.random() < dt * 13) { const k = Math.random() < 0.5 ? -1 : 1, p = zet(s - 0.5, d0 + k * (wijd + 0.25), 0.08), mee = r.v * 0.84; glow(p.x, p.y, p.z, Math.sin(F.th) * mee + Math.cos(F.th) * k * 1.6, 0.9 + Math.random() * 1.1, -Math.cos(F.th) * mee + Math.sin(F.th) * k * 1.6, 0.26, 0.12, 0.4, 0xeaf4ff, 0.6, 4, 6); }
        }
      }
      honden.forEach((m, i) => { m.count = n[i]; m.visible = n[i] > 0; if (n[i]) m.instanceMatrix.needsUpdate = true; }); touw.count = nt; touw.visible = nt > 0; if (nt) touw.instanceMatrix.needsUpdate = true;
      // de haas: hij rent vlak voor de honden over de hele breedte
      const h = pl.path === 0 ? (W.ruk || []).find((q) => pl.s > q.s - 36 && pl.s < q.s + 9) : null; haas.forEach((m) => { m.count = 0; m.visible = false; });
      if (h) { const u = haasPlek(h.s - pl.s), s = h.s + 13; P.at(s, F); const van = h.k > 0 ? F.wl - 1.4 : F.wr + 1.4, naar = h.k > 0 ? F.wr + 1.4 : F.wl - 1.4, g = Math.floor(t * 9) % 2, m = haas[g], p = zet(s + Math.sin(u * 9) * 0.6, van + (naar - van) * u, Math.abs(Math.sin(t * 14)) * 0.55); if (u > 0 && u < 1) { E.set(0, -F.th + (h.k > 0 ? 0 : PI), 0, 'YXZ'); Q.setFromEuler(E); m.setMatrixAt(0, M4.compose(p, Q, S3.setScalar(1.75))); m.count = 1; m.visible = true; m.instanceMatrix.needsUpdate = true; } }
    });
    void SPAN;
  }

  // ---------- lopende banden (Robotfabriek): rubber dat onder je door loopt, met pijlen ----------
  if (W.banden && W.banden.length) {
    const { lint } = baanhulp({ THREE, W, scene, F, bankY, P3 }), doek = (mee) => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'); g.fillStyle = mee ? '#1f5a4a' : '#6a2a2a'; g.fillRect(0, 0, 128, 128); g.fillStyle = mee ? '#2a7a62' : '#8a3a34'; for (let y = 0; y < 128; y += 16) g.fillRect(0, y, 128, 7); g.strokeStyle = mee ? '#7dffb0' : '#ffb03a'; g.lineWidth = 15; g.lineJoin = g.lineCap = 'round'; const a = mee ? [84, 40] : [40, 84]; g.beginPath(); g.moveTo(30, a[0]); g.lineTo(64, a[1]); g.lineTo(98, a[0]); g.stroke(); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 4; return x; }, tx = [doek(true), doek(false)], ms = tx.map((map) => new THREE.MeshLambertMaterial({ map, emissive: 0x222222 }));
    for (const z of W.banden) { const m = ms[z.k > 0 ? 0 : 1]; lint(z.s0, z.s1, () => z.d - z.hw, () => z.d + z.hw, 0.045, m, { uvS: 3, NW: 2 }).receiveShadow = true; for (const k of [-1, 1]) lint(z.s0, z.s1, () => z.d + k * z.hw - 0.16, () => z.d + k * z.hw + 0.16, 0.09, new THREE.MeshLambertMaterial({ color: 0xffc928 }), { NW: 1 }); }
    tikken.push((R, t) => { tx[0].offset.y = -t * 3.4; tx[1].offset.y = t * 3.4; });
  }
  if (W.arenden) tikken.push(arendBeeld({ THREE, W, scene, F, bankY, glow }));
  return tikken.length ? (R, t, dt) => { for (const f of tikken) f(R, t, dt); } : null;
}
