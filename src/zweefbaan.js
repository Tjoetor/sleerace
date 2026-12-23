// Een piste die los in de ruimte hangt (23 dec, stap 5): geen berg, geen sneeuwwal, maar een lichtgevende rand, een romp eronder en een dicht einde bij elke kloof.
// view3d.js slaat voor zo'n wereld (W.wereld.zweef) het terrein, de wallen, de bomen en de paaltjes over en roept dit op.
// kleuren: { rand, rand2, romp, romp2 } = de twee kleuren van de lichtrand (om en om, zo zie je hoe snel je gaat) en de lichte en donkere kant van de romp.
export const zweeft = (W) => !!(W.wereld && W.wereld.zweef && W.wereld.zweef(W));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function zweefbaan({ THREE, W, scene, pt, gapAt, zeeAt, apronW, splitMesh, bandOf }, { rand, rand2, romp, romp2, per }) {
  const C = (h) => new THREE.Color(h); let R1 = C(rand), R2 = C(rand2), H1 = C(romp), H2 = C(romp2);
  // per(s, baan) = eigen kleuren voor een stuk van de baan (Wormgat): { rand, rand2, romp, romp2 }
  const bak = new Map(), kies = (i, pi) => { if (!per) return; const q = per(i * 2, pi); if (!bak.has(q)) bak.set(q, [q.rand, q.rand2, q.romp, q.romp2].map(C)); [R1, R2, H1, H2] = bak.get(q); };
  const WIT = C(0xffffff), GEEL = C(0xffd22e), c = new THREE.Color(), mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  // doorsnede van de rand, van de piste naar buiten en dan onder de romp terug: [zijwaarts, hoogte, kleur]
  const WAL = [[0, 0, 0], [0.14, 0.5, 1], [0.3, 0.66, 2], [0.62, 0.64, 2], [0.84, 0.46, 1], [1.0, -0.35, 3], [0.55, -1.15, 4], [-2.4, -2.1, 5]], OPEN = [[-0.42, 0.03, 6], [0, 0.03, 6], [0.12, -0.05, 6], [0.16, -0.3, 3], [0.18, -0.5, 3], [0.2, -0.7, 4], [0, -1.15, 4], [-2.4, -2.1, 5]], K = WAL.length;
  W.paths.forEach((P, pi) => {
    const rings = []; for (let i = 0; i < P.n; i++) { if (Math.abs(P.wlP[i] - P.wl[i]) > 0.01 || Math.abs(P.wrP[i] - P.wr[i]) > 0.01) rings.push([i, P.wlP[i], P.wrP[i]]); rings.push([i, P.wl[i], P.wr[i]]); }
    const dicht = (i) => gapAt(pi, i) || zeeAt(pi, i);
    for (const kant of [0, 1]) {
      const pos = [], col = [], idx = [];
      for (const [i, wl, wr] of rings) {
        kies(i, pi);
        const open = (kant ? P.eR[i] : P.eL[i]) === 1, f = clamp(apronW[pi][i * 2 + kant] / 1.1, 0.03, 1), E = open ? OPEN : WAL, sg = kant ? 1 : -1, w0 = kant ? wr : wl, blok = Math.floor(i / 4) % 2, half = (wr - wl) / 2;
        for (const [e, h, k] of E) {
          const v = pt(P, i, w0 + sg * (e < 0 ? Math.max(e, -half * 0.8) : e * f), h * (h > 0 ? 0.35 + 0.65 * f : 1)); pos.push(v[0], v[1], v[2]);
          if (k === 0) c.copy(H2); else if (k === 1) c.copy(blok ? R1 : R2).multiplyScalar(0.62); else if (k === 2) c.copy(blok ? R1 : R2).lerp(WIT, 0.25); else if (k === 3) c.copy(H1); else if (k === 4) c.copy(H1).lerp(H2, 0.5); else if (k === 5) c.copy(H2); else c.copy(blok ? GEEL : R1).lerp(GEEL, 0.6);
          col.push(c.r, c.g, c.b);
        }
      }
      for (let r = 0; r < rings.length - 1; r++) { if (dicht(rings[r][0])) continue; for (let k = 0; k < K - 1; k++) { const a = r * K + k, b = a + 1, e = a + K, d = e + 1; idx.push(a, b, e, b, d, e); } }
      maak(pos, col, idx, 'pisterand');
    }
    // de buik van de romp, van links naar rechts
    { const pos = [], col = [], idx = []; for (const [i, wl, wr] of rings) { kies(i, pi); const half = (wr - wl) / 2, a = Math.min(2.4, half * 0.8), rib = Math.floor(i / 5) % 2; for (const [d, h] of [[wl + a, -2.1], [(wl + wr) / 2, -2.5], [wr - a, -2.1]]) { const v = pt(P, i, d, h); pos.push(...v); c.copy(H2).lerp(R1, rib ? 0.16 : 0); col.push(c.r, c.g, c.b); } }
      for (let r = 0; r < rings.length - 1; r++) { if (dicht(rings[r][0])) continue; for (let k = 0; k < 2; k++) { const a = r * 3 + k; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } } maak(pos, col, idx, 'pisterand'); }
    // het afgesneden einde bij een kloof: een plaat met een lichte bovenrand
    { const pos = [], col = [], idx = []; for (let i = 1; i < P.n; i++) { if (dicht(i) === dicht(i - 1) || (!!dicht(i) === !!dicht(i - 1))) continue; kies(i, pi); const wl = P.wl[i], wr = P.wr[i], o = pos.length / 3; for (const [d, h, k] of [[wl, 0.02, 0], [wr, 0.02, 0], [wl, -0.35, 0], [wr, -0.35, 0], [wl + 0.4, -1.15, 1], [wr - 0.4, -1.15, 1], [wl + 2.4, -2.1, 2], [wr - 2.4, -2.1, 2]]) { const v = pt(P, i, d, h); pos.push(...v); c.copy(k === 0 ? R1 : k === 1 ? H1 : H2); col.push(c.r, c.g, c.b); } for (let k = 0; k < 3; k++) { const a = o + k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      if (idx.length) maak(pos, col, idx, 'pisterand'); }
  });
  function maak(pos, col, idx, tag) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); splitMesh(new THREE.Mesh(g, mat), (x, z) => bandOf(z), tag); }
}
