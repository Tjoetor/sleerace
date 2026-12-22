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
    const d = kant < 0 ? F.wl - w : F.wr + w, x = F.x + Math.cos(F.th) * d, z = F.z + Math.sin(F.th) * d, g = grond(x, z); if (g.e < van * 0.7 || g.cliff > 0.02) continue;   // niet op een andere lus van de piste of boven een afgrond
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
      P.at(s, F); const dicht = (kant < 0 ? F.eL : F.eR) !== 0 || over(s) || (s > W.sA - 110 && s < W.sB + 110 && kant < 0) || (W.gaps || []).some((g) => s > g.s0 - 8 && s < g.s1 + 8) || (W.tunnels || []).some((z) => z.path === 0 && s > z.s0 - 8 && s < z.s1 + 8);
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
