// Hulpjes om iets op of langs de baan te tekenen (stunts3d.js en kick3d.js). s = afstand langs de baan, d = zijwaarts, h = hoogte boven de piste.
export function baanhulp({ THREE, W, scene, F, bankY, P3 = new THREE.Vector3() }) {
  const P = W.main;
  // de plek (s, d, h) in de wereld. Let op: geeft telkens dezelfde vector terug.
  const zet = (s, d, h = 0) => { P.at(s, F); return P3.set(F.x + Math.cos(F.th) * d, F.y + bankY(F, d) + h, F.z + Math.sin(F.th) * d); };
  // een lint over de baan van s0 tot s1, tussen d0(F, s) en d1(F, s); h = een getal of h(F, s, d)
  const lint = (s0, s1, d0, d1, h, mat, { stap = 2, uvS = 8, NW = 6, uvB = 0 } = {}) => {
    const pos = [], uv = [], idx = [], n = Math.max(2, Math.ceil((s1 - s0) / stap)); for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n; P.at(s, F); const a = d0(F, s), b = d1(F, s); for (let k = 0; k <= NW; k++) { const d = a + (b - a) * k / NW; pos.push(F.x + Math.cos(F.th) * d, F.y + bankY(F, d) + (typeof h === 'function' ? h(F, s, d) : h), F.z + Math.sin(F.th) * d); uv.push(uvB ? k / NW * uvB : d / uvS, s / uvS); } }
    for (let i = 0; i < n; i++) for (let k = 0; k < NW; k++) { const a = i * (NW + 1) + k, c = a + NW + 1; idx.push(a, a + 1, c, c, a + 1, c + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); scene.add(m); return m;
  };
  const inst = (geo, mat, n, schaduw = true) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = schaduw; m.receiveShadow = true; scene.add(m); return m; };
  return { P, zet, lint, inst };
}
