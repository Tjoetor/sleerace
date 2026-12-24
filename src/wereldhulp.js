// Hulpjes voor het decor van de nieuwe werelden (werelden.js en wereld-*.js). Three.js komt altijd als argument binnen: dit bestand draait ook in de Node-tests.
// hekken, huizen, dieren in de wei: alles geïnstantieerd. lijst = [x, y, z, draai, schaal, kleur]
// 23 dec: per vorm in brokken langs de berg, zodat enkel getekend wordt wat in beeld en dichtbij genoeg is (view3d.js zet brokken uit die te ver zijn: hoe groter het ding, hoe verder je het ziet).
// Geeft een groep terug: verschuif die gerust een beetje om alles samen te laten deinen.
export const zetten = (THREE, scene, geo, mat, lijst, schaduw = true) => {
  if (!lijst.length) return null; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), V = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), c = new THREE.Color(), groep = new THREE.Group(), per = new Map();
  const weg = [].concat(mat).every((m) => m.transparent && m.depthWrite === false) ? null : scene.userData.weg;   // wegvrij.js: niets in de weg (licht en gloed mogen er wel over)
  if (!geo.boundingSphere) geo.computeBoundingSphere(); let gr = 0; for (const [, , , , sc = 1] of lijst) gr = Math.max(gr, Array.isArray(sc) ? Math.max(...sc) : sc); gr *= geo.boundingSphere.radius + geo.boundingSphere.center.length();
  const ver = Math.min(3200, Math.max(300, gr * 150)), stuk = Math.min(900, Math.max(180, ver * 0.45)); for (const q of lijst) { const k = Math.floor(q[2] / stuk); per.has(k) ? per.get(k).push(q) : per.set(k, [q]); }
  for (const l of per.values()) {
    const im = new THREE.InstancedMesh(geo, mat, l.length); l.forEach(([x, y, z, ry = 0, sc = 1, kl], i) => { if (Array.isArray(ry)) Q.setFromEuler(E.set(ry[0], ry[1], ry[2], 'YXZ')); else Q.setFromAxisAngle(Y, ry); M.compose(V.set(x, y, z), Q, Array.isArray(sc) ? S.set(...sc) : S.setScalar(sc)); if (weg) weg(geo, M); im.setMatrixAt(i, M); if (kl > 1) im.setColorAt(i, c.setHex(kl)); });   // 1 en -1 zijn geen kleur maar de kant van de baan (strooi)
    im.castShadow = schaduw; im.receiveShadow = true; im.computeBoundingSphere(); const b = im.boundingSphere; b.radius += 3; groep.add(im); (scene.userData.brokken = scene.userData.brokken || []).push({ m: im, x: b.center.x, y: b.center.y, z: b.center.z, r: b.radius, ver });
  }
  scene.add(groep); return groep;
};
// een blok met afgeronde randen (44 driehoeken): sneeuwblokken, ijsblokken, kisten
export function blokje(THREE, b, h, d, r = 0.08) {
  const p = [], ix = [], K = {}, H = [b / 2, h / 2, d / 2], id = (t, a) => { const k = t.join() + a; if (!(k in K)) { K[k] = p.length / 3; p.push(...t.map((q, i) => q * (H[i] - (i === a ? 0 : r)))); } return K[k]; };
  const vlak = (l) => { const v = l.map((i) => p.slice(i * 3, i * 3 + 3)), u = v[1].map((q, i) => q - v[0][i]), w = v[2].map((q, i) => q - v[0][i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], m = [0, 1, 2].map((i) => v.reduce((a, q) => a + q[i], 0)), om = n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0; const o = om ? [...l].reverse() : l; for (let i = 1; i < o.length - 1; i++) ix.push(o[0], o[i], o[i + 1]); };
  const T = (a, s, x, y) => { const t = [0, 0, 0]; t[a] = s; t[(a + 1) % 3] = x; t[(a + 2) % 3] = y; return t; };
  for (let a = 0; a < 3; a++) for (const s of [-1, 1]) vlak([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => id(T(a, s, x, y), a)));
  for (let a = 0; a < 3; a++) for (const x of [-1, 1]) for (const y of [-1, 1]) { const b1 = (a + 1) % 3, b2 = (a + 2) % 3; vlak([id(T(a, -1, x, y), b1), id(T(a, 1, x, y), b1), id(T(a, 1, x, y), b2), id(T(a, -1, x, y), b2)]); }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) vlak([0, 1, 2].map((a) => id([x, y, z], a)));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
export const toeval = (zaad) => { let q = zaad; return () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; };
// een wereld leest haar hellingen soms op nummer (de tweede, de derde). Een gemaakte piste heeft er minder: dan telt de laatste nog eens mee
export const minstens = (l, n) => { const u = [...l]; while (u.length < n) u.push(u[u.length - 1] || { s0: 400, s1: 500 }); return u; };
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
  const lg = new THREE.BoxGeometry(1, 0.14, 0.07), lm = new THREE.MeshLambertMaterial({ color: sneeuw });
  for (let n0 = 0; n0 < latten.length; n0 += 60) { const deel = latten.slice(n0, n0 + 60), im = new THREE.InstancedMesh(lg, lm, deel.length * 2); deel.forEach(([a, b], i) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz); E.set(0, -Math.atan2(dz, dx), Math.asin(dy / L)); Q.setFromEuler(E); [0.55, 1.0].forEach((h, k) => im.setMatrixAt(i * 2 + k, M.compose(V.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + h, (a[2] + b[2]) / 2), Q, S.set(L, 1, 1)))); });
    im.castShadow = true; im.computeBoundingSphere(); const q = im.boundingSphere; (scene.userData.brokken = scene.userData.brokken || []).push({ m: im, x: q.center.x, y: q.center.y, z: q.center.z, r: q.radius, ver: 420 }); scene.add(im); }
}
// een pol gras van n losse sprieten (één driehoek per spriet, van twee kanten te zien): R = straal, L = lengte, kl = [voet, top, andere top]
export const sprieten = (THREE, n, R, L, kl, zaad = 3) => {
  const r = toeval(zaad), pos = [], nor = [], col = [], c = kl.map((k) => new THREE.Color(k));
  for (let i = 0; i < n; i++) {
    const a = r() * 6.2832, q = Math.sqrt(r()) * R, x = Math.cos(a) * q, z = Math.sin(a) * q, h = L * (0.55 + r() * 0.6), d = r() * 6.2832, b = 0.045 + L * 0.035, lx = Math.cos(a) * h * (0.1 + r() * 0.3), lz = Math.sin(a) * h * (0.1 + r() * 0.3), A = [x - Math.cos(d) * b, 0, z - Math.sin(d) * b], B = [x + Math.cos(d) * b, 0, z + Math.sin(d) * b], T = [x + lx, h, z + lz], t = c[1 + i % (c.length - 1)];
    for (const [p, k] of [[A, c[0]], [B, c[0]], [T, t], [B, c[0]], [A, c[0]], [T, t]]) { pos.push(...p); nor.push(0, 1, 0); col.push(k.r, k.g, k.b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
};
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
export function poorten(D, mat, maak) { const { THREE, W, F, zet } = D; for (const s of W.torii) { W.main.at(s, F); const g = new THREE.Group(), m = new THREE.Mesh(maak(F.wr - F.wl + 2.8), mat); m.castShadow = true; m.rotation.z = Math.atan(F.bk || 0); g.add(m); zet(g, s, (F.wl + F.wr) / 2); } }   // in een schuine bocht helt de poort mee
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
  if (!lijst.length) return; const KL = [0xe5352b, 0x2f7de1, 0xffc928, 0x2fae5a, 0xff6ab0, 0xff8a1f, 0x8a4af0, 0x35c8c0], g = M.lijm([[M.bol(0.3, 0, 0.68, 0, 1, 1.25, 0.85, 8), 0xffffff], ...[-1, 1].map((k) => [M.rol(0.1, 0.46, k * 0.13, 0.2, 0, 0, 0, 0, 0.09, 5), 0x4a4a58])]), kop = M.lijm([[M.bol(0.21, 0, 1.2, 0, 1, 1, 1, 8), 0xf0c29a], [M.bol(0.225, 0, 1.3, -0.03, 1, 0.75, 1, 8), 0x3a3f4a]]), arm = M.lijm([-1, 1].map((k) => [M.rol(0.07, 0.6, k * 0.38, 1.25, 0, 0, 0, k * -0.45, 0.06, 5), 0xffffff])), vk = new THREE.MeshLambertMaterial({ vertexColors: true });
  for (let groep = 0; groep < 3; groep++) { const l = lijst.filter((_, i) => i % 3 === groep); if (!l.length) continue; const ms = [g, kop, arm].map((q, k) => zetten(THREE, scene, q, k === 1 ? vk : vk.clone(), l.map((p, i) => [p[0], p[1], p[2], p[3], 1, k === 1 ? null : KL[(i * 5 + groep * 3) % 8]]), false)); tikken.push((t) => { const h = Math.abs(Math.sin(t * 4.2 + groep * 1.1)) * 0.38; for (const m of ms) m.position.y = h; }); }
}
// zwermen vogels (of vleermuizen) die voor je uit door de lucht trekken: `zw` groepen van `n`, in een V of los door elkaar. lijf = een model dat naar +x kijkt; de vleugels slaan zelf
export function zwermen({ THREE, W, F, scene, tikken }, lijf, kleur, { n = 9, zw = 3, maat = 1.15, slag = 6, los = false, breed = 2.5, ver = 95, hoog = 34, gloed = 0, vlinder = false } = {}) {
  const P = W.main; P.at(0, F); const x0 = F.x, z0 = F.z; P.at(W.sFinish, F); const az = Math.atan2(F.z - z0, F.x - x0), c = Math.cos(az), s = Math.sin(az), vg = new THREE.BufferGeometry(); pt = [], kl = [];
  if (vlinder) for (const k of [1, -1]) for (const [mx, mz, rand] of [[0.52, 0.55, [[0.3, 0.02], [0.95, 0.3], [1.5, 0.72], [1.52, 1.0], [1.1, 1.06], [0.5, 0.9], [0.05, 0.62], [0.0, 0.04]]], [-0.42, 0.42, [[0.05, 0.04], [0.06, 0.6], [-0.3, 0.84], [-0.78, 0.8], [-1.06, 0.52], [-0.86, 0.24], [-0.3, 0.02]]]]) {   // een vlinder: aan elke kant een grote en een kleine vleugel met een donkere rand
    const n = rand.length; for (let i = 0; i < n; i++) { const a = rand[i], b = rand[(i + 1) % n], bin = ([x, z]) => [mx + (x - mx) * 0.76, mz + (z - mz) * 0.76], A = bin(a), B = bin(b); for (const [q, d] of [[[mx, mz], 1], [A, 1], [B, 1], [A, 0.16], [a, 0.16], [b, 0.16], [A, 0.16], [b, 0.16], [B, 0.16]]) { pt.push(q[0] * breed * 0.62, 0, q[1] * breed * k); kl.push(d, d, d); } }
  } else for (const k of [1, -1]) for (const [x, z] of [[0.5, 0], [-0.6, 0], [-0.1, breed * k]]) { pt.push(x, 0, z); kl.push(1, 1, 1); }
  vg.setAttribute('position', new THREE.Float32BufferAttribute(pt, 3)); vg.setAttribute('color', new THREE.Float32BufferAttribute(kl, 3)); vg.setAttribute('normal', new THREE.Float32BufferAttribute(pt.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); const uit = Float32Array.from({ length: pt.length / 3 }, (_, i) => Math.abs(pt[i * 3 + 2]) / breed);
  const a = new THREE.InstancedMesh(lijf, new THREE.MeshLambertMaterial({ vertexColors: true, fog: false, emissive: gloed }), n * zw), b = new THREE.InstancedMesh(vg, new THREE.MeshLambertMaterial({ color: kleur, vertexColors: true, side: THREE.DoubleSide, fog: false, emissive: gloed }), n * zw), X = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), U = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); for (const m of [a, b]) { m.frustumCulled = false; scene.add(m); }
  tikken.push((t, cam) => {
    if (!cam) return; for (let j = 0; j < zw; j++) { const u = (t / (26 + j * 7) + j * 0.37) % 1, kt = j % 2 ? 1 : -1, D0 = ver * (1 + j * 0.47), zij = (u - 0.5) * 2.4 * ver * kt, hg = hoog * (1 + j * 0.38), ry = Math.atan2(-c * kt, -s * kt); for (let i = 0; i < n; i++) { const r = Math.ceil(i / 2), k = i % 2 ? 1 : -1, lx = los ? Math.sin(i * 2.4 + t * 0.7) * 6 + Math.sin(i * 7.1) * 7 : -r * 3.1, lz = los ? Math.cos(i * 3.7 + t * 0.9) * 5 + Math.cos(i * 5.3) * 7 : r * k * 2.6; U.set(cam.x + c * D0 - s * zij + Math.cos(ry) * lx + Math.sin(ry) * lz, cam.y + hg + Math.sin(t * (los ? 2.6 : 1.4) + i) * (los ? 2.4 : 0.5) + (los ? Math.sin(i * 9) * 5 : 0), cam.z + s * D0 + c * zij - Math.sin(ry) * lx + Math.cos(ry) * lz); Q.setFromAxisAngle(Y, ry); a.setMatrixAt(j * n + i, X.compose(U, Q, S.setScalar(maat))); b.setMatrixAt(j * n + i, X); } }
    a.instanceMatrix.needsUpdate = b.instanceMatrix.needsUpdate = true; const p = vg.attributes.position, h = Math.sin(t * slag) * breed * 0.44; for (let i = 0; i < uit.length; i++) p.setY(i, h * uit[i]); p.needsUpdate = true;
  });
}
// een beeld rond de hele horizon dat met de camera meereist (behang van een kamer, een skyline, een rotswand): binnenkant van een grote ton of bol.
// teken(g, w, h) tekent één stuk; `keer` stukken rond; het midden van een stuk ligt in de rijrichting. laag en hoog = tangens van de hoek onder en boven de horizon
export function horizon({ THREE, W, F, scene, doek }, teken, { w = 2048, h = 512, laag = -0.12, hoog = 0.5, keer = 1, bol = false, orde = -6, draai = 0, straal = 19000, dim = 0 } = {}) {
  const t = new THREE.CanvasTexture(doek(w, h, teken)), R = straal, P = W.main; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = keer; t.offset.x = keer % 2 ? 0 : 0.5; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; P.at(0, F); const x0 = F.x, z0 = F.z; P.at(W.sFinish, F);
  const g = bol ? new THREE.SphereGeometry(R, 48, 28) : new THREE.CylinderGeometry(R, R, (hoog - laag) * R, 60, 1, true); if (!bol) g.translate(0, (hoog + laag) / 2 * R, 0); else g.rotateY(-Math.PI / 2); g.scale(-1, 1, 1);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false, depthWrite: false, toneMapped: false })); if (W.night && W.wereld && (dim || !W.wereld.lucht.nacht)) m.material.color.setHex(dim || 0x3a4670); m.rotation.y = -Math.PI / 2 - Math.atan2(F.z - z0, F.x - x0) + draai; m.renderOrder = orde; m.frustumCulled = false; m.matrixAutoUpdate = true;
  m.onBeforeRender = (r, s, cam) => { m.position.setFromMatrixPosition(cam.matrixWorld); m.updateMatrixWorld(true); }; scene.add(m); return m;
}
// een toren met ramen: blokken [breed, hoog, diep, x, y (onderkant), z, tint]. De uv telt in meters (één herhaling = `maat` m), zodat elk raam overal even groot is; daken krijgen de effen hoek
export function toren(THREE, blokken, maat = 24) {
  const pos = [], nor = [], uv = [], kl = [], v = (a, n, u, c) => { pos.push(...a); nor.push(...n); uv.push(...u); kl.push(...c); };
  for (const [b, h, d, x, y, z, tint = [1, 1, 1], blind] of blokken) { const X = b / 2, Z = d / 2, vlak = (p, n, L) => { const q = [[p[0], 0, 0], [p[1], L, 0], [p[2], L, h], [p[3], 0, h]], o = Math.floor((x + n[0] * 3 + n[2] * 5 + 40) * 3) % 6 * maat / 6; for (const i of [0, 1, 2, 0, 2, 3]) { const [a, s, t] = q[i]; v([x + a[0], y + t, z + a[1]], n, blind ? [0.002, 0.002] : [(s + o) / maat, (t + y) / maat], tint); } };
    vlak([[-X, Z], [X, Z], [X, Z], [-X, Z]], [0, 0, 1], b); vlak([[X, -Z], [-X, -Z], [-X, -Z], [X, -Z]], [0, 0, -1], b); vlak([[X, Z], [X, -Z], [X, -Z], [X, Z]], [1, 0, 0], d); vlak([[-X, -Z], [-X, Z], [-X, Z], [-X, -Z]], [-1, 0, 0], d);
    for (const [a, c] of [[-X, Z], [X, Z], [X, -Z], [-X, Z], [X, -Z], [-X, -Z]]) v([x + a, y + h, z + c], [0, 1, 0], [0.002, 0.002], tint); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(kl, 3)); return g;
}
// ---- schilders voor horizon(): wat er in de diepte ligt, van net onder de bergen tot vlak voor je (hoog 0.012, laag -0.6; de bovenrand loopt over in de nevel)
const rgba = (k, a) => `rgba(${(k >> 16) & 255},${(k >> 8) & 255},${k & 255},${a})`, meng = (a, b, u) => [16, 8, 0].reduce((s, q) => s | (Math.round(((a >> q) & 255) * (1 - u) + ((b >> q) & 255) * u) << q), 0);
const vervaag = (g, w, h, tot = 0.045) => { g.globalCompositeOperation = 'destination-in'; const z = g.createLinearGradient(0, 0, 0, h); z.addColorStop(0, 'rgba(0,0,0,0)'); z.addColorStop(tot, 'rgba(0,0,0,1)'); z.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = z; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; };
export const DIEPTE = { w: 2048, h: 640, laag: -0.6, hoog: 0.012, keer: 2, orde: -7, straal: 2300 };   // als een gordijn op 2,3 km: het land daarachter zou toch enkel nog een egale nevel zijn
// een zee van wolken onder je
export const wolkzee = (ver, licht, schaduw, zaad = 6) => (g, w, h) => {
  const r = toeval(zaad), z = g.createLinearGradient(0, 0, 0, h); z.addColorStop(0, rgba(ver, 1)); z.addColorStop(0.35, rgba(meng(ver, schaduw, 0.6), 1)); z.addColorStop(1, rgba(schaduw, 1)); g.fillStyle = z; g.fillRect(0, 0, w, h);
  for (let j = 0; j < 14; j++) { const u = j / 13, y = h * (0.045 + Math.pow(u, 1.5) * 0.98), R = 9 + Math.pow(u, 1.4) * 120, n = Math.ceil(w / (R * 0.8)), a = meng(ver, licht, 0.6 + u * 0.4), b = meng(ver, schaduw, 0.55 + u * 0.45); for (let i = 0; i < n; i++) { const x = (i + r() * 0.8) / n * w, q = R * (0.7 + r() * 0.75), yy = y + (r() - 0.5) * R * 0.9; for (const o of [0, -w, w]) { if (x + o < -q || x + o > w + q) continue; const k = g.createRadialGradient(x + o - q * 0.15, yy - q * 0.42, q * 0.08, x + o, yy, q); k.addColorStop(0, rgba(a, 0.95)); k.addColorStop(0.45, rgba(meng(a, b, 0.22), 0.85)); k.addColorStop(0.8, rgba(meng(a, b, 0.55), 0.4)); k.addColorStop(1, rgba(b, 0)); g.fillStyle = k; g.beginPath(); g.ellipse(x + o, yy, q * 1.35, q * 0.72, 0, 0, 7); g.fill(); } } }
  vervaag(g, w, h);
};
// een zee of een fjord: water met glinsters, landtongen met sneeuw, en ijsschotsen of zeilschepen
export const waterdiepte = ({ ver, water, diep, glans, land = null, sneeuw = 0xf4f8fc, schotsen = 0, bergen = 0, zeilen = 0, zaad = 4 }) => (g, w, h) => {
  const r = toeval(zaad), z = g.createLinearGradient(0, 0, 0, h); z.addColorStop(0, rgba(ver, 1)); z.addColorStop(0.07, rgba(meng(ver, water, 0.6), 1)); z.addColorStop(0.3, rgba(water, 1)); z.addColorStop(1, rgba(diep, 1)); g.fillStyle = z; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 620; i++) { const u = r(), y = h * (0.03 + u * u * 0.97), L = 5 + u * 70, x = r() * w; g.fillStyle = rgba(glans, 0.1 + r() * 0.34); g.fillRect(x, y, L * (0.5 + r()), 1 + u * 3.2); }
  if (land != null) for (let j = 0; j < 5; j++) { const u = j / 4, y = h * (0.075 + u * u * 0.6), H = 18 + u * 120, B = 200 + u * 460, kant = j % 2, n = 2; for (let i = 0; i < n; i++) { const x0 = (i + kant * 0.5 + r() * 0.2) / n * w, k = meng(ver, land, 0.3 + u * 0.62), p = []; for (let q = 0; q <= 22; q++) { const a = q / 22, t = Math.pow(Math.sin(a * Math.PI), 0.6) * H * (0.62 + 0.38 * Math.sin(a * 11 + j * 3) + r() * 0.1); p.push([(a - 0.5) * B, -t]); } for (const o of [0, -w, w]) { g.save(); g.translate(x0 + o, y); g.fillStyle = rgba(k, 0.35); g.beginPath(); g.moveTo(-B / 2, 0); for (const [a, b] of p) g.lineTo(a, -b * 0.55); g.fill(); g.fillStyle = rgba(k, 1); g.beginPath(); g.moveTo(-B / 2, 2); for (const [a, b] of p) g.lineTo(a, b); g.lineTo(B / 2, 2); g.fill(); g.fillStyle = rgba(meng(ver, sneeuw, 0.4 + u * 0.6), 0.95); g.beginPath(); p.forEach(([a, b], q) => g[q ? 'lineTo' : 'moveTo'](a, b)); for (let q = 22; q >= 0; q--) g.lineTo(p[q][0], p[q][1] + H * (0.1 + 0.16 * Math.abs(Math.sin(q * 2.3)))); g.fill(); g.restore(); } } }
  const schots = (x, y, R, k, k2) => { for (const o of [0, -w, w]) for (const [dy, c] of [[R * 0.13, k2], [0, k]]) { g.fillStyle = c; g.beginPath(); for (let q = 0; q < 7; q++) { const a = q * 0.8976 + (x * 13 % 1); g.lineTo(x + o + Math.cos(a) * R * (0.78 + (q * 5 % 3) * 0.14), y + dy + Math.sin(a) * R * 0.3 * (0.8 + (q * 3 % 4) * 0.1)); } g.fill(); } };
  for (let i = 0; i < schotsen; i++) { const u = (i + r()) / schotsen, y = h * (0.05 + u * u * 0.95); for (let q = 0; q < 5; q++) schots(r() * w, y + (r() - 0.5) * (8 + u * 24), 6 + u * 84 * (0.5 + r()), rgba(meng(ver, sneeuw, 0.45 + u * 0.55), 1), rgba(meng(ver, water, 0.5), 1)); }
  for (let i = 0; i < bergen; i++) { const u = (i + r()) / bergen, y = h * (0.08 + u * u * 0.6), x = r() * w, H = 20 + u * 110, B = H * (1 + r() * 0.8), k = meng(ver, sneeuw, 0.5 + u * 0.5), k2 = meng(ver, water, 0.35 + u * 0.4), t = [0.2 + r() * 0.2, 0.55 + r() * 0.2]; for (const o of [0, -w, w]) { g.fillStyle = rgba(k2, 0.4); g.beginPath(); g.moveTo(x + o - B / 2, y); g.lineTo(x + o - B * 0.2, y + H * 0.4); g.lineTo(x + o + B * 0.25, y + H * 0.34); g.lineTo(x + o + B / 2, y); g.fill(); g.fillStyle = rgba(k, 1); g.beginPath(); g.moveTo(x + o - B / 2, y); g.lineTo(x + o - B * (0.5 - t[0]), y - H); g.lineTo(x + o + B * 0.02, y - H * 0.62); g.lineTo(x + o + B * (t[1] - 0.42), y - H * 0.84); g.lineTo(x + o + B / 2, y); g.fill(); g.fillStyle = rgba(meng(k, k2, 0.55), 1); g.beginPath(); g.moveTo(x + o - B * (0.5 - t[0]), y - H); g.lineTo(x + o + B * 0.02, y - H * 0.62); g.lineTo(x + o + B * 0.1, y); g.lineTo(x + o - B * 0.12, y); g.fill(); } }
  for (let i = 0; i < zeilen; i++) { const u = (i + 0.5) / zeilen, y = h * (0.1 + u * u * 0.4), x = r() * w, s = 0.5 + u * 1.9; g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#4a2a14'; g.beginPath(); g.moveTo(-15, -4); g.quadraticCurveTo(0, 5, 15, -4); g.lineTo(12, 2); g.lineTo(-12, 2); g.fill(); for (let q = 0; q < 5; q++) { g.fillStyle = q % 2 ? '#fff4ea' : i % 2 ? '#e5352b' : '#2f7de1'; g.fillRect(-9 + q * 3.6, -22, 3.7, 15); } g.fillStyle = '#4a2a14'; g.fillRect(-0.6, -26, 1.4, 24); g.restore(); }
  vervaag(g, w, h);
};
