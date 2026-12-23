// De poorten van het Wormgat (23 dec): door de ring zie je de volgende wereld al liggen, met haar eigen hemel, eilanden en wegdek. Rond de ring blijft het de wereld waar
// je nu bent. Het is geen prent: elke stof van deze piste kijkt per beeldpunt of ze door de ring gezien wordt (knip). Ga je erdoor, dan ben je er gewoon.
// De regels staan in kick8.js (portaalStap), de werelden zelf in wereld-wormgat.js.
import { wereldNr } from './kick8.js';

const PI = Math.PI, RING = 12, HOOG = 4;   // straal van de ring, en hoe hoog haar midden boven de baan staat
export const NIEUW = 0, BAAN = 1, HIER = 2;   // wat een stof is: van de volgende wereld (enkel door de ring te zien), van de baan (voorbij de ring enkel erdoor), van de wereld waar je bent

// de stof m laten kijken naar de poort waar je op afrijdt
export function knip(m, soort, U) {
  if (!m || m.userData.poort) return; m.userData.poort = true; const f = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    f.call(m, sh, r); Object.assign(sh.uniforms, U, { uPoortSoort: soort });
    sh.vertexShader = 'varying vec3 vPoort;\n' + sh.vertexShader.replace('#include <logdepthbuf_vertex>', '#include <logdepthbuf_vertex>\n vPoort = mvPosition.xyz;');
    sh.fragmentShader = 'varying vec3 vPoort; uniform vec4 uPoort; uniform vec3 uPoortN; uniform float uPoortAan, uPoortSoort;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      if (uPoortAan > 0.5) { float pn = dot(uPoortN, vPoort), pc = dot(uPoortN, uPoort.xyz); bool voorbij = pn > pc; vec3 pq = vPoort * (pc / max(pn, 1e-3)) - uPoort.xyz; bool inRing = pn > 0.0 && dot(pq, pq) < uPoort.w * uPoort.w;
        if (uPoortSoort < 1.5) { if (voorbij ? !inRing : uPoortSoort < 0.5) discard; } else if (voorbij && inRing) discard; }`);
  };
  m.customProgramCacheKey = () => key + '|poort';
}
// alles wat al in de scène staat en niet van een van de werelden is: het wegdek, de matten, de dieren, de poortjes... (blijf = wat tussen de pistes door bewaard wordt: daar blijven we af)
export function knipBaan({ scene, W, blijf }) {
  const { U, groepen } = W.poort, soort = { value: BAAN }, over = new Set(groepen);
  for (const c of scene.children) if (!over.has(c) && !c.userData.geenPoort) c.traverse((o) => { if (!o.isMesh || o.renderOrder < 0 || o.frustumCulled === false && !o.isInstancedMesh) return; for (const m of [].concat(o.material)) if (!m.isShaderMaterial && !blijf.has(m)) knip(m, soort, U); });
}

export function portaalBeeld({ THREE, W, scene, F, bankY }) {
  if (!W.poort) return null;
  const { U, KLEUR } = W.poort, P = W.main, V3 = THREE.Vector3, licht = (o) => new THREE.MeshBasicMaterial({ fog: false, ...o }), los = (o) => { o.userData.geenPoort = true; scene.add(o); return o; };
  const poorten = W.portalen.map((q) => {
    P.at(q.s, F); const mid = (F.wl + F.wr) / 2, g = los(new THREE.Group()), k = KLEUR[q.k], N = new V3(Math.sin(F.th), -F.sl, -Math.cos(F.th)).normalize();
    g.position.set(F.x + Math.cos(F.th) * mid, F.y + bankY(F, mid) + HOOG, F.z + Math.sin(F.th) * mid); g.rotation.order = 'YXZ'; g.rotation.set(-Math.atan(F.sl), -F.th, 0);
    // de ring zelf: donker metaal in stukken, een lichtende binnenrand en twee kransen van lampen die elkaar achternazitten
    const ring = new THREE.InstancedMesh(new THREE.BoxGeometry(2.5, 1.7, 2.2), new THREE.MeshLambertMaterial({ emissive: 0x1a1440 }), 36), M4 = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), S = new V3(1, 1, 1), kl = new THREE.Color();
    for (let i = 0; i < 36; i++) { const a = i / 36 * 2 * PI, dik = i % 3 ? 1 : 1.32; E.set(0, 0, a + PI / 2); Q.setFromEuler(E); ring.setMatrixAt(i, M4.compose(new V3(Math.cos(a) * (RING + 0.95), Math.sin(a) * (RING + 0.95), 0), Q, S.set(1, dik, dik))); ring.setColorAt(i, kl.setHex(i % 3 ? 0x4a3f8a : 0x8a7ad8)); } g.add(ring);
    const rand = new THREE.Mesh(new THREE.TorusGeometry(RING + 0.02, 0.26, 8, 84), licht({ color: k[0] })); g.add(rand);
    const lampen = [0, 1, 2].map((j) => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 10, 8), licht({ color: k[1] }), 12); for (let i = 0; i < 12; i++) { const a = (i * 3 + j) / 36 * 2 * PI + PI / 36; m.setMatrixAt(i, M4.compose(new V3(Math.cos(a) * (RING + 1), Math.sin(a) * (RING + 1), 1.25), Q.identity(), S.set(1, 1, 0.6))); } g.add(m); return m; });
    // een wervel van licht langs de binnenkant, en vonken die ernaartoe draaien
    const u = { t: { value: 0 }, a: { value: new THREE.Color(k[0]).convertLinearToSRGB() }, b: { value: new THREE.Color(k[1]).convertLinearToSRGB() }, uH: { value: 900 } };
    const wervel = new THREE.Mesh(new THREE.RingGeometry(RING * 0.62, RING, 90, 1), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 p; uniform float t; uniform vec3 a, b; void main(){ float r = length(p) / ${RING.toFixed(1)}, h = atan(p.y, p.x), n = 0.5 + 0.5 * sin(h * 5.0 + r * 24.0 - t * 5.2), m = 0.5 + 0.5 * sin(h * 8.0 - r * 17.0 + t * 3.4), k = smoothstep(0.64, 1.0, r); gl_FragColor = vec4(mix(a, b, m) * k * k * (0.3 + 0.95 * n * n) + vec3(1.0) * pow(k, 9.0) * 0.55, 1.0); }` })); wervel.renderOrder = 5; g.add(wervel);
    const n = 110, pos = [], fa = []; for (let i = 0; i < n; i++) { const v = (q2) => { const w = Math.sin(i * 12.9 + q2 * 78.2) * 43758.5; return w - Math.floor(w); }; pos.push(v(1) * 2 * PI, v(2), v(3)); fa.push(v(4)); }
    const vg = new THREE.BufferGeometry(); vg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); vg.setAttribute('fa', new THREE.Float32BufferAttribute(fa, 1));
    const vonk = new THREE.Points(vg, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute float fa; uniform float t, uH; varying float vA; varying float vB; void main(){ float q = fract(t * (0.32 + 0.3 * position.y) + fa), r = ${RING.toFixed(1)} * (1.75 - 0.83 * q), h = position.x + q * 2.6 + t * 0.5; vec4 mv = modelViewMatrix * vec4(cos(h) * r, sin(h) * r, (1.0 - q) * (2.0 + position.z * 11.0), 1.0); gl_Position = projectionMatrix * mv; vA = smoothstep(0.0, 0.25, q) * (1.0 - q * 0.4); vB = position.z; gl_PointSize = clamp(uH * (0.3 + 0.5 * position.z) / max(2.0, -mv.z), 1.0, 60.0); }`,
      fragmentShader: 'varying float vA, vB; uniform vec3 a, b; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0, k = pow(max(0.0, 1.0 - r), 1.8) * vA; if (k < 0.01) discard; gl_FragColor = vec4(mix(a, b, vB) * k + vec3(k * k * 0.7), 1.0); }' })); vonk.frustumCulled = false; vonk.renderOrder = 5; vonk.onBeforeRender = (r) => { u.uH.value = r.domElement.height; }; g.add(vonk);
    return { ...q, C: g.position.clone(), N, g, u, rand, lampen, k: q.k, kl: k.map((h) => new THREE.Color(h)) };
  });
  // een flits in de kleur van de nieuwe wereld op het moment dat je erdoor gaat
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const fu = { a: { value: 0 }, k: { value: new THREE.Color() }, b: { value: 1 } };
  const flits = los(new THREE.Mesh(fg, new THREE.ShaderMaterial({ uniforms: fu, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'varying vec2 p; uniform float a, b; uniform vec3 k; void main(){ float r = length(vec2(p.x * b, p.y + 0.1)); gl_FragColor = vec4(mix(vec3(1.0), k, smoothstep(0.1, 1.1, r)), a * (0.35 + 0.65 * smoothstep(0.0, 1.2, r))); }' }))); flits.frustumCulled = false; flits.renderOrder = 999;

  const wit = new THREE.Color(0xffffff), v = new V3(), m3 = new THREE.Matrix3(); let kracht = 0, nr = -9;
  const diep = (q, cam) => q.N.dot(v.copy(q.C).sub(cam.position));   // hoe ver de poort nog voor de camera staat
  const tik = (R, t, dt, cam) => {
    const pl = R.player, s = pl.path === 0 ? pl.s : W.sA; cam.updateMatrixWorld();
    let i = poorten.findIndex((q) => q.s > s); if (i < 0) i = poorten.length; if (i > 0 && s - poorten[i - 1].s < 45 && diep(poorten[i - 1], cam) > 0.05) i--;   // jij bent er al door, de camera nog niet
    const q = poorten[i], hier = i ? poorten[i - 1].k : 0, zicht = q && q.s - s < 330 && diep(q, cam) > 0.05; if (nr === i - 1 && dt > 0) { kracht = 1; fu.k.value.copy(poorten[nr].kl[0]).convertLinearToSRGB(); } nr = i;
    W.poort.zet(hier, zicht ? q.k : -1); W.poort.volgende = zicht ? q : null; W.poort.s = s; U.uPoortAan.value = zicht ? 1 : 0;
    if (zicht) { v.copy(q.C).applyMatrix4(cam.matrixWorldInverse); U.uPoort.value.set(v.x, v.y, v.z, RING); m3.setFromMatrix4(cam.matrixWorldInverse); U.uPoortN.value.copy(q.N).applyMatrix3(m3).normalize(); }
    poorten.forEach((p, j) => { p.g.visible = j === i && p.s - s < 460; if (!p.g.visible) return; p.u.t.value = t; p.rand.material.color.copy(p.kl[0]).lerp(wit, 0.35 + 0.35 * Math.sin(t * 5)); p.lampen.forEach((l, w) => l.material.color.copy(p.kl[1]).lerp(wit, Math.max(0, Math.sin((t * 1.6 - w / 3) * 2 * PI))).multiplyScalar(0.55 + 0.45 * Math.max(0, Math.sin((t * 1.6 - w / 3) * 2 * PI)))); });
    kracht = Math.max(0, kracht - dt * 2.4); flits.visible = kracht > 0; fu.a.value = kracht * 0.8; fu.b.value = cam.aspect;
  };
  // een slee die al een eind in de volgende wereld zit, zie je niet meer naast de ring
  W.poort.weg = (r) => { const q = W.poort.volgende; return !!q && r.path === 0 && r.s > q.s + 26 && r.s - W.poort.s > 34; };
  void wereldNr; return tik;
}
