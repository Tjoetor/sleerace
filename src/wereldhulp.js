// Hulpjes voor het decor van de nieuwe werelden (werelden.js en wereld-*.js). Three.js komt altijd als argument binnen: dit bestand draait ook in de Node-tests.
// hekken, huizen, dieren in de wei: alles als één geïnstantieerde mesh per vorm. lijst = [x, y, z, draai, schaal, kleur]
export const zetten = (THREE, scene, geo, mat, lijst, schaduw = true) => {
  if (!lijst.length) return null; const im = new THREE.InstancedMesh(geo, mat, lijst.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  lijst.forEach(([x, y, z, ry = 0, sc = 1, kl], i) => { Q.setFromAxisAngle(Y, ry); M.compose(V.set(x, y, z), Q, Array.isArray(sc) ? S.set(...sc) : S.setScalar(sc)); im.setMatrixAt(i, M); if (kl != null) im.setColorAt(i, c.setHex(kl)); });
  im.castShadow = schaduw; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); return im;
};
export const toeval = (zaad) => { let q = zaad; return () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; };
// plekken in het land naast de piste: om de `stap` meter, `van` tot `tot` meter buiten de rand. Geeft [x, y, z, richting van de piste, kant, s].
export function land({ W, F, grond }, { stap, van, tot, zaad, los = 0.6 }) {
  const P = W.main, r = toeval(zaad), uit = [];
  for (let s = 40; s < W.sFinish + 40; s += stap * (1 - los / 2 + r() * los)) {
    const kant = r() < 0.5 ? -1 : 1, w = van + r() * (tot - van); P.at(Math.min(s, P.len - 1), F); if ((kant < 0 ? F.eL : F.eR) === 1) continue;
    const d = kant < 0 ? F.wl - w : F.wr + w, x = F.x + Math.cos(F.th) * d, z = F.z + Math.sin(F.th) * d, g = grond(x, z); if (g.e < van * 0.7 || g.cliff > 0.02 || (g.zee > 0.02 && g.e < 42)) continue;   // niet op een andere lus van de piste of boven een afgrond
    uit.push([x, g.h, z, F.th, kant, s, r()]);
  }
  return uit;
}
// een hek langs de piste: palen om de 5 m met twee latten ertussen
export function hek({ THREE, W, scene, F, bankY }, { hout, sneeuw, over = () => false }) {
  const P = W.main, palen = [], latten = [], M = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3();
  for (const kant of [-1, 1]) {
    let vorig = null;
    for (let s = 4; s < P.len - 4; s += 5) {
      P.at(s, F); const dicht = (kant < 0 ? F.eL : F.eR) !== 0 || over(s) || (W.zeeen || []).some((z) => s > z.s0 - 6 && s < z.s1 + 6) || (s > W.sA - 110 && s < W.sB + 110 && kant < 0) || (W.gaps || []).some((g) => s > g.s0 - 8 && s < g.s1 + 8) || (W.tunnels || []).some((z) => z.path === 0 && s > z.s0 - 8 && s < z.s1 + 8);
      if (dicht) { vorig = null; continue; } const rand = kant < 0 ? F.wl : F.wr, d = rand + kant * 1.7, p = [F.x + Math.cos(F.th) * d, F.y + bankY(F, rand), F.z + Math.sin(F.th) * d];
      palen.push([p[0], p[1] - 0.4, p[2], -F.th]); if (vorig) latten.push([vorig, p]); vorig = p;
    }
  }
  const pg = new THREE.BoxGeometry(0.18, 1.7, 0.18); pg.translate(0, 0.85, 0); zetten(THREE, scene, pg, new THREE.MeshLambertMaterial({ color: hout }), palen);
  const lg = new THREE.BoxGeometry(1, 0.14, 0.07), im = new THREE.InstancedMesh(lg, new THREE.MeshLambertMaterial({ color: sneeuw }), latten.length * 2);
  latten.forEach(([a, b], i) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz); E.set(0, -Math.atan2(dz, dx), Math.asin(dy / L)); Q.setFromEuler(E); [0.55, 1.0].forEach((h, k) => im.setMatrixAt(i * 2 + k, M.compose(V.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + h, (a[2] + b[2]) / 2), Q, S.set(L, 1, 1)))); });
  im.castShadow = true; im.frustumCulled = false; scene.add(im);
}
// een ronde tent met banen in twee kleuren: 2,75 m straal, 4,3 m hoog
export const tent = (THREE, M, hex, wit = 0xfff2d8, n = 8) => {
  const w = [], a = 6.2832 / n; for (let k = 0; k < n; k++) { const c = k % 2 ? wit : hex; w.push([new THREE.ConeGeometry(2.6, 2.3, n, 1, true, k * a, a).translate(0, 3.0, 0), c], [new THREE.CylinderGeometry(2.6, 2.75, 1.9, n, 1, true, k * a, a).translate(0, 0.95, 0), k === 0 ? 0x3a2214 : c]); }
  w.push([M.bol(0.22, 0, 4.25, 0), 0xffc928], [M.rol(0.05, 1.2, 0, 4.7, 0), 0x6a4526], [M.doos(0.7, 0.4, 0.04, 0.38, 5.1, 0), hex]); return M.lijm(w);
};
// punten langs de rand van de piste: om de `stap` meter, `uit` meter buiten de rand, aan allebei de kanten (of enkel kant -1 of 1). Geeft [x, y, z, draai (kijkt naar de baan), kant, s]
export function langs({ W, F, bankY }, stap, uit, { van = 10, tot = W.sFinish, kanten = [-1, 1], om = false } = {}) {
  const P = W.main, l = []; let n = 0;
  for (let s = van; s < tot; s += stap, n++) for (const k of kanten) {
    if (om && (n + (k > 0 ? 1 : 0)) % 2) continue; P.at(s, F); if ((k < 0 ? F.eL : F.eR) !== 0 || (s > W.sA - 60 && s < W.sB + 60 && k < 0) || (W.gaps || []).some((g) => s > g.s0 - 6 && s < g.s1 + 6) || (W.zeeen || []).some((z) => s > z.s0 - 3 && s < z.s1 + 3) || (W.tunnels || []).some((z) => z.path === 0 && s > z.s0 - 6 && s < z.s1 + 6)) continue;
    const rand = k < 0 ? F.wl : F.wr, d = rand + k * uit; l.push([F.x + Math.cos(F.th) * d, F.y + bankY(F, rand), F.z + Math.sin(F.th) * d, -F.th + (k > 0 ? Math.PI : 0), k, s]);
  }
  return l;
}
// een slinger tussen palen die elkaar opvolgen: f(u, i) voor elk punt ertussen. palen = uitvoer van langs(); zak = hoe diep hij doorhangt
export function slinger(palen, hoog, n, zak, f) {
  for (const k of [-1, 1]) { const rij = palen.filter((p) => p[4] === k); for (let i = 0; i < rij.length - 1; i++) { const a = rij[i], b = rij[i + 1]; if (b[5] - a[5] > 40) continue; const ry = -Math.atan2(b[2] - a[2], b[0] - a[0]); for (let j = 0; j < n; j++) { const u = (j + 0.5) / n; f([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + hoog - Math.sin(u * Math.PI) * zak, a[2] + (b[2] - a[2]) * u], ry, i * n + j); } } }
}
// iets dat over de piste staat (een poort): maak(breedte) geeft een geometrie met het midden van de piste op x = 0
export function poorten(D, mat, maak) { const { THREE, W, F, zet } = D; for (const s of W.torii) { W.main.at(s, F); const g = new THREE.Group(), m = new THREE.Mesh(maak(F.wr - F.wl + 2.8), mat); m.castShadow = true; g.add(m); zet(g, s, (F.wl + F.wr) / 2); } }
// dansende opblaasmannen: buizen die in de wind wapperen
export function dansers({ THREE, scene, tikken }, plekken, kleuren) {
  if (!plekken.length) return; const N = 8, g = new THREE.CylinderGeometry(0.5, 0.5, 0.95, 12), m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), plekken.length * (N + 5)), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler(), c = new THREE.Color(); m.frustumCulled = false; m.castShadow = true; scene.add(m); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  plekken.forEach((p, i) => { for (let j = 0; j < N + 5; j++) m.setColorAt(i * (N + 5) + j, c.setHex(j === N ? 0xffe26a : j > N ? kleuren[i % kleuren.length] : kleuren[i % kleuren.length])); });
  const leg = (t) => { plekken.forEach(([x0, y0, z0, sc = 1], i) => { let x = x0, y = y0, z = z0, a = 0, b = 0; const top = {}; for (let j = 0; j < N; j++) { a = Math.sin(t * 5 + i * 1.7 - j * 0.7) * 0.085 * j; b = Math.cos(t * 3.7 + i * 2.3 - j * 0.6) * 0.07 * j; const L = 0.82 * sc, dx = Math.sin(a) * L, dz = Math.sin(b) * L, dy = Math.sqrt(Math.max(0.05, L * L - dx * dx - dz * dz)); E.set(b, 0, -a); Q.setFromEuler(E); m.setMatrixAt(i * (N + 5) + j, M.compose(V.set(x + dx / 2, y + dy / 2, z + dz / 2), Q, S.setScalar(sc))); x += dx; y += dy; z += dz; if (j === 5) Object.assign(top, { x, y, z }); }
    E.set(b, 0, -a); Q.setFromEuler(E); m.setMatrixAt(i * (N + 5) + N, M.compose(V.set(x, y + 0.45 * sc, z), Q, S.set(sc * 1.25, sc * 1.1, sc * 1.25)));   // de kop
    for (let k = 0; k < 4; k++) { const kt = k < 2 ? -1 : 1, q = k % 2, w = Math.sin(t * 7 + i + k * 1.9) * 0.9 + 0.5; E.set(0, 0, kt * (-1.1 + w * 0.6)); Q.setFromEuler(E); const r = 0.55 + q * 0.75; m.setMatrixAt(i * (N + 5) + N + 1 + k, M.compose(V.set(top.x + kt * r * sc * Math.cos(w * 0.6 - 0.4), top.y + (r - 0.3) * Math.sin(w) * sc, top.z), Q, S.set(sc * 0.42, sc * 0.95, sc * 0.42))); } }); m.instanceMatrix.needsUpdate = true; };
  leg(0); tikken.push(leg);
}
// publiek op een rij: kleine figuurtjes die juichen. lijst = [x, y, z, draai]
export function publiek({ THREE, scene, tikken }, M, lijst) {
  if (!lijst.length) return; const KL = [0xe5352b, 0x2f7de1, 0xffc928, 0x2fae5a, 0xff6ab0, 0xff8a1f, 0x8a4af0, 0x35c8c0], g = M.lijm([[M.bol(0.3, 0, 0.62, 0, 1, 1.35, 0.85, 8), 0xffffff], [M.bol(0.02, 0, 0, 0), 0xffffff]]), kop = M.lijm([[M.bol(0.21, 0, 1.2, 0, 1, 1, 1, 8), 0xf0c29a], [M.bol(0.225, 0, 1.3, -0.03, 1, 0.75, 1, 8), 0x3a3f4a]]), arm = M.lijm([-1, 1].map((k) => [M.rol(0.07, 0.6, k * 0.38, 1.25, 0, 0, 0, k * -0.45, 0.06, 5), 0xffffff])), vk = new THREE.MeshLambertMaterial({ vertexColors: true }), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), X = new THREE.Matrix4(), c = new THREE.Color();
  for (let groep = 0; groep < 3; groep++) { const l = lijst.filter((_, i) => i % 3 === groep); if (!l.length) continue; const ms = [g, kop, arm].map((q) => { const m = new THREE.InstancedMesh(q, vk, l.length); m.frustumCulled = false; scene.add(m); return m; }); l.forEach(([x, y, z, ry], i) => { Q.setFromAxisAngle(Y, ry); X.compose(V.set(x, y, z), Q, S); ms.forEach((m, k) => { m.setMatrixAt(i, X); if (k !== 1) m.setColorAt(i, c.setHex(KL[(i * 5 + groep * 3) % 8])); }); }); tikken.push((t) => { const h = Math.abs(Math.sin(t * 4.2 + groep * 1.1)) * 0.38; for (const m of ms) m.position.y = h; }); }
}
