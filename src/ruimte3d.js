// Het beeld van de eigen kicks van de Ruimte (23 dec; de regels staan in ruimte.js):
//   de lichtstralen van de ufo's (groen omhoog, paars foppen), tegels die achter je de ruimte in vallen,
//   het stuk zonder zwaartekracht, en het zwarte gat waar het licht uitgaat en je er aan de andere kant weer uitkomt.
import { railAt } from './track.js';
import { baanhulp } from './baanhulp.js';
import { ruimteModellen } from './ruimtemodel.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), glad = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
export const TEGEL = 1.78;   // straal van een zeshoekige tegel, even groot als op het wegdek van de Meteorenregen (wereld-ruimte.js)
export function ruimteBeeld({ THREE, W, scene, F, bankY }) {
  if (W.mood !== 'ruimte') return null;
  const tikken = [], P = W.main, M4 = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), NUL = new THREE.Matrix4().makeScale(0, 0, 0), { zet, inst } = baanhulp({ THREE, W, scene, F, bankY, P3 }), M = ruimteModellen(THREE), vk = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x24243c });
  const licht = (o) => new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, ...o });

  // ---------- de tegels die achter je wegvallen (de baan zelf wordt daar niet getekend, zie tegelAt in view3d.js) ----------
  if (W.planken && W.planken.length && W.jager === 'tegels') {
    const l = [], R = TEGEL, H = R * Math.sqrt(3); for (const z of W.planken) { let k = 0; for (let d0 = -9; d0 <= 9.01; d0 += R * 1.5, k++) for (let s = z.s0 + (k % 2 ? H / 2 : 0) - H * 0.2; s < z.s1 + H * 0.3; s += H) { P.at(clamp(s, z.s0, z.s1), F); const m = (F.wl + F.wr) / 2; if (Math.abs(d0) > (F.wr - F.wl) / 2 + 0.25) continue; l.push({ s, d: m + d0, rand: Math.abs(d0) > (F.wr - F.wl) / 2 - R, val: 0, gloed: 0, r: ((s * 7.31 + d0 * 3.7) % 1 + 1) % 1 }); } }
    const zes = (r0, r1, y0, y1) => { const g = new THREE.CylinderGeometry(r1, r0, y1 - y0, 6, 1); g.rotateY(Math.PI / 6); g.translate(0, (y0 + y1) / 2, 0); return g; }, g = M.lijm([[zes(R * 0.8, R * 0.95, -0.62, -0.05), 0x54408c], [zes(R * 0.955, R * 0.955, -0.07, 0.0), 0xff7ae8], [zes(R * 0.86, R * 0.86, 0, 0.035), 0x9a80dc]]);
    const m = inst(g, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x3a1f5c }), l.length, false), K = new THREE.Color(), basis = l.map((q) => 0.84 + q.r * 0.34); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const kleur = (q, i) => { const g2 = q.gloed; K.setRGB(basis[i] + g2 * 1.1, basis[i] + g2 * 0.7, basis[i] + g2 * 0.9); m.setColorAt(i, K); };
    const leg = (q, i, y, kan, sc = 1) => { zet(q.s, q.d, y); const bk = Math.atan(bankY(F, q.d + 0.5) - bankY(F, q.d - 0.5)); E.set(kan - Math.atan(F.sl), -F.th, bk + kan * 0.6); Q.setFromEuler(E); m.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar(sc))); };
    const terug = () => l.forEach((q, i) => { q.val = q.gloed = 0; leg(q, i, 0, 0); kleur(q, i); }); terug(); let vorig = -1;
    tikken.push((R2, t, dt) => {
      const pl = R2.player; if (pl.path !== 0) return; if (pl.s < vorig - 60) { terug(); m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; } vorig = pl.s; const front = pl.av != null ? pl.av : -1e9; let raak = false;
      l.forEach((q, i) => {
        const ver = q.s - pl.s; if (ver > 26 || ver < -110) return;
        const onder = Math.abs(ver) < 1.7 && Math.abs(q.d - pl.d) < 1.7 && pl.h < 0.6, g0 = q.gloed; q.gloed = onder ? 1 : Math.max(0, q.gloed - dt * 1.6); if (g0 !== q.gloed) { kleur(q, i); raak = true; }
        if (q.val || (q.s < front + 2 && q.s > front - 90) || (pl.av != null && (ver < -3 - q.r * 8 || (q.rand && q.r > 0.84 && ver < 18)))) { q.val += dt; raak = true; if (q.val > 3) { m.setMatrixAt(i, NUL); return; } leg(q, i, -0.4 * q.val - 5.6 * q.val * q.val, q.val * (q.r - 0.5) * 4.4, q.val > 2 ? 3 - q.val : 1); }
      });
      if (raak) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
    });
  }

  // ---------- twee ufo's naast elkaar, elk met een lichtstraal. Groen (pijlen omhoog) schiet je vooruit, paars (kruisjes) laat je vallen ----------
  if (W.ufos) {
    const GROEN = new THREE.Color(0x7dff4a), PAARS = new THREE.Color(0xc03aff), n = W.ufos.length, schip = inst(M.schotel(2.9, { n: 14 }), vk, n), H0 = 15;
    const wit = M.bundel(1.0, 2.35, 1, 0xffffff, 26), straal = inst(wit, licht({ vertexColors: true, opacity: 0.5, blending: THREE.NormalBlending }), n, false), vlek = inst(new THREE.CircleGeometry(2.35, 30).rotateX(-Math.PI / 2), licht({ opacity: 0.55, blending: THREE.NormalBlending }), n, false);
    // drie tekens per straal die omhoog (groen: een dubbele pijl) of omlaag (paars: een kruis) lopen: zo zie je het ook zonder de kleuren
    const pijl = (() => { const s = new THREE.Shape(); for (const [x, y] of [[-1.15, -0.5], [0, 0.55], [1.15, -0.5], [1.15, 0.12], [0, 1.15], [-1.15, 0.12]]) s.lineTo(x, y); return new THREE.ShapeGeometry(s); })(), kruis = (() => { const s = new THREE.Shape(), a = 0.24, L = 0.95; for (const [x, y] of [[-a, a], [-a, L], [a, L], [a, a], [L, a], [L, -a], [a, -a], [a, -L], [-a, -L], [-a, -a], [-L, -a], [-L, a]]) s.lineTo(x, y); const g = new THREE.ShapeGeometry(s); g.rotateZ(Math.PI / 4); return g; })();
    const tk = [pijl, kruis].map((g) => { const m = inst(g, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false, transparent: true, opacity: 0.95 }), n * 3, false); m.renderOrder = 3; return m; }), RA = {}, st = W.ufos.map(() => ({ g: 1, x: 0, weg: 0 }));
    tikken.push((R, t, dt) => {
      const pl = R.player; let zicht = false; W.ufos.forEach((q, i) => {
        const z = st[i], ver = q.s0 - pl.s, aan = pl.rail === W.rails.indexOf(q), nul = () => { for (const m of [schip, straal, vlek]) m.setMatrixAt(i, NUL); for (const m of tk) for (let k = 0; k < 3; k++) m.setMatrixAt(i * 3 + k, NUL); };
        if (ver > 330 || (ver < -20 && !aan && z.x > 60) || (ver < -260 && !aan)) { nul(); if (ver > 60) { z.x = 0; z.weg = 0; } return; } zicht = true;
        const goed = aan ? pl.ufoG : q.groen !== false; z.g += ((goed ? 1 : 0) - z.g) * Math.min(1, dt * 9); K.copy(PAARS).lerp(GROEN, z.g);
        // aan boord vliegt hij met je mee; daarna schiet hij weg
        let s = q.s0 + 2.5, d, h = H0; if (aan) { s = pl.s; d = pl.d; h = pl.h + 6.4; z.weg = 0.01; z.laatst = [s, d, h]; } else if (z.weg) { z.weg += dt; z.x = z.weg * 60; [s, d, h] = z.laatst; h += z.weg * z.weg * 60; s += z.weg * 26; } else { railAt(q, q.s0, RA); d = RA.d; }
        zet(Math.min(s, P.len - 2), d, h); const x = P3.x, y = P3.y + Math.sin(t * 1.9 + i * 2) * 0.3, zz = P3.z; E.set(Math.sin(t * 1.3 + i) * 0.07, t * 0.9 + i, Math.cos(t * 1.1 + i) * 0.07); Q.setFromEuler(E); schip.setMatrixAt(i, M4.compose(P3.set(x, y, zz), Q, S3.setScalar(1)));
        if (z.weg > 0.02) { for (const m of [straal, vlek]) m.setMatrixAt(i, NUL); for (const m of tk) for (let k = 0; k < 3; k++) m.setMatrixAt(i * 3 + k, NUL); return; }
        const L = aan ? 6.6 : H0 - 0.6, w = aan ? 0.72 : 1; Q.identity(); straal.setMatrixAt(i, M4.compose(P3.set(x, y - 0.8, zz), Q, S3.set(w, L, w))); straal.setColorAt(i, K);
        P.at(q.s0 + 2.5, F); E.set(-Math.atan(F.sl), -F.th, 0); Q.setFromEuler(E); if (aan) vlek.setMatrixAt(i, NUL); else vlek.setMatrixAt(i, M4.compose(P3.set(x, y - L - 0.42, zz), Q, S3.setScalar(1 + Math.sin(t * 6) * 0.05))); vlek.setColorAt(i, K);
        E.set(0, -F.th, goed ? 0 : t * 2); Q.setFromEuler(E); for (let k = 0; k < 3; k++) { const f = (((goed ? t : -t) * 0.55 + k / 3) % 1 + 1) % 1, yy = y - L + f * (L - 1.6), sc = (0.72 - f * 0.28) * Math.min(1, f * 6, (1 - f) * 6); tk[goed ? 0 : 1].setMatrixAt(i * 3 + k, M4.compose(P3.set(x, yy, zz), Q, S3.setScalar(Math.max(0.001, sc)))); tk[goed ? 1 : 0].setMatrixAt(i * 3 + k, NUL); }
      });
      for (const m of [schip, straal, vlek, ...tk]) { m.visible = zicht; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    }); const K = new THREE.Color(); for (const m of [straal, vlek]) for (let i = 0; i < n; i++) m.setColorAt(i, GROEN);
  }

  // ---------- gewichtloos: een ring die zindert bij het begin en het einde, en alles wat losraakt zweeft rond ----------
  if (W.zweef && W.zweef.length) {
    const ringen = W.zweef.flatMap((z) => [z.s0, z.s1]), n = 46, u = { t: { value: 0 } }, scherm = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 vP; uniform float t; void main() { float r = length(vP), w = sin(r * 1.7 - t * 6.0) * 0.5 + 0.5, k = 0.10 + 0.16 * w * w + smoothstep(6.5, 9.0, r) * 0.35; gl_FragColor = vec4(vec3(0.25, 0.95, 0.85) * k, 1.0); }' });
    for (const s of ringen) { const m = new THREE.Mesh(new THREE.CircleGeometry(9.2, 40), scherm); P.at(s, F); m.position.set(F.x + Math.cos(F.th) * (F.wl + F.wr) / 2, F.y + 2.4, F.z + Math.sin(F.th) * (F.wl + F.wr) / 2); m.rotation.y = -F.th; m.renderOrder = 3; scene.add(m); }
    const druppel = inst(M.lijm([[M.bol(0.16, 0, 0, 0, 1, 1, 1, 8), 0x8fe8ff]]), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x2a7a9a }), n, false), moer = inst(M.lijm([[M.rol(0.2, 0.14, 0, 0, 0, 0, 0, 0, 0.2, 6), 0xffc23a]]), vk, n, false), l = Array.from({ length: n }, (_, i) => { const z = W.zweef[i % W.zweef.length], r = (k) => { const v = Math.sin(i * 12.9 + k * 78.2) * 43758.5; return v - Math.floor(v); }; return [z.s0 + r(1) * (z.s1 - z.s0), (r(2) - 0.5) * 13, 0.8 + r(3) * 5, r(4) * 6.3, 0.6 + r(5) * 1.2]; });
    tikken.push((R, t) => { u.t.value = t; const zicht = W.zweef.some((z) => R.player.s > z.s0 - 260 && R.player.s < z.s1 + 30); druppel.visible = moer.visible = zicht; if (!zicht) return; l.forEach(([s, d, h, f, sc], i) => { zet(s, d + Math.sin(t * 0.5 + f) * 0.5, h + Math.sin(t * 0.8 + f) * 0.4); E.set(t + f, t * 0.7, f); Q.setFromEuler(E); (i % 2 ? moer : druppel).setMatrixAt(i, M4.compose(P3, Q, S3.setScalar(sc))); (i % 2 ? druppel : moer).setMatrixAt(i, NUL); }); druppel.instanceMatrix.needsUpdate = moer.instanceMatrix.needsUpdate = true; });
  }

  // ---------- het licht gaat uit, en aan de andere kant is alles anders ----------
  if (W.duister && W.duister.length) {
    const z = W.duister[W.duister.length - 1], u = { r: { value: 2 }, wit: { value: 0 }, b: { value: 1 }, t: { value: 0 } }, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'varying vec2 vP; uniform float r, wit, b, t; void main() { vec2 p = vec2(vP.x * b, vP.y + 0.16); float d = length(p), a = atan(p.y, p.x), q = r + 0.05 * sin(a * 5.0 + d * 9.0 - t * 5.0); float k = smoothstep(q, q + 0.34, d), rand = smoothstep(q - 0.12, q + 0.06, d) * (1.0 - smoothstep(q + 0.06, q + 0.34, d)); vec3 c = vec3(1.0, 0.52, 0.16) * rand * 0.9; gl_FragColor = vec4(mix(c, vec3(1.0), step(0.002, wit)), max(max(k, rand * 0.6) * step(r, 1.9), wit)); }' })); m.frustumCulled = false; m.renderOrder = 999; scene.add(m);
    let flits = 0, was = 0;
    tikken.push((R, t, dt, cam) => {
      const pl = R.player, s = pl.path === 0 ? pl.s : 0, x = (s - z.s0) / (z.s1 - z.s0), over = s >= z.s1 ? 1 : 0; if (over && !was) flits = 1; was = over; flits = Math.max(0, flits - dt * 1.5); u.t.value = t; if (cam) u.b.value = cam.aspect;
      u.wit.value = flits > 0 ? Math.min(1, flits * 1.3) : 0; u.r.value = x <= 0 || x >= 1 ? 2 : x < 0.9 ? 1.9 - 1.42 * glad(0, 0.55, x) : 0.48 * (1 - glad(0.9, 0.985, x)) - 0.4 * glad(0.9, 0.985, x); m.visible = R.t < 0.2 || (x > -0.05 && x < 1) || flits > 0; if (W.andereKant) W.andereKant(over);
    });
  }
  if (!tikken.length) return null; return (R, t, dt, cam) => { for (const f of tikken) f(R, t, dt, cam); };
}
