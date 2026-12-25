// Boosts in beeld (22 dec): geen sterretjes en stippen meer. Vijf dingen, allemaal dekkend (op witte sneeuw zie je optellend licht niet):
//   stralen   twee straalvlammen achter de slee, kleur = welke boost
//   linten    twee lichtsporen die de glijders in de sneeuw trekken
//   ringen    een schokgolf: plat op de sneeuw bij een nieuw niveau van de voetslip, rechtop bij het vertrek van een boost (je schiet eruit)
//   schild    een komeet van vuur, ijs, bliksem of plasma rond de slee: bij de grote boost van de moeilijke route
//   Komeet    het item (r.star, vroeger de Ster): hetzelfde schild in alle kleuren, met een regenboog als staart. Zo zie je van ver wie onkwetsbaar is
//   korrels   één wolk deeltjes: vonkstrepen die langs hun vaart liggen, vlammen en gekleurde poedersneeuw
// Alles bestaat van bij het begin (warm() in view3d.js tekent het één keer), zodat er midden in de race geen shader bij komt.

// kern, midden, punt
export const BOOSTKL = [
  [0xfffbe0, 0xffb400, 0xff5a00],   // 0 pijlen, items, poortjes: goud
  [0xeafcff, 0x2fb4ff, 0x0a55ff],   // 1 voetslip blauw
  [0xfff4c4, 0xff8a14, 0xff3a00],   // 2 voetslip oranje
  [0xffe8ff, 0xbe48ff, 0x6410ff],   // 3 voetslip paars
  [0xf4ffd6, 0x74f02c, 0x0aa63c],   // 4 springveer en rail: groen
];
// de grote boosts van de moeilijke route; de volgorde is die van SUPER in tune.js
export const SUPERKL = [
  [0xfff7c0, 0xff8a12, 0xf02800],   // vuur
  [0xffffff, 0x8fe9ff, 0x1c8cff],   // ijs
  [0xffffff, 0xffe92e, 0x8a3cff],   // bliksem
  [0xffffff, 0xaef7ff, 0x35c8e8],   // vleugels
  [0xffffff, 0xff5a8c, 0xe0004c],   // raket
];

const RUIS = `float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float ruis(vec2 p, float per){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float x0 = mod(i.x, per), x1 = mod(i.x + 1.0, per), y = mod(i.y, 64.0), y1 = mod(i.y + 1.0, 64.0);
    return mix(mix(h2(vec2(x0, y)), h2(vec2(x1, y)), f.x), mix(h2(vec2(x0, y1)), h2(vec2(x1, y1)), f.x), f.y); }`;

const REGENBOOG = `vec3 regen(float t){ vec3 c = clamp(abs(mod(t * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); return c * c; }`;

export function maakBoostFx(THREE, scene, camera, los = [0xe4f1ff, 0xf4f9ff]) {   // los = de kleuren van wat de slee opgooit (sneeuw, zand, stro ...)
  const rnd = (a) => (Math.random() * 2 - 1) * a, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), kleur = (h) => new THREE.Color(h);
  const KL = BOOSTKL.map((q) => q.map(kleur)), SK = SUPERKL.map((q) => q.map(kleur));

  // ---------- korrels ----------
  // vorm 0 = zachte gloed (optellend), 1 = vonkstreep, 2 = zachte bol, 3 = vlam, 4 = gekleurde poedersneeuw, 5 = snipper (feest aan de finish)
  const N = 420, P = [], aPos = new Float32Array(N * 3), aVel = new Float32Array(N * 3), aCol = new Float32Array(N * 3), aSize = new Float32Array(N), aShape = new Float32Array(N);
  for (let i = 0; i < N; i++) P.push({ life: 0, max: 1, p: new THREE.Vector3(), v: new THREE.Vector3(), s0: 0, s1: 0, r: 1, g: 1, b: 1, grav: 0, vorm: 0, rek: 0 });
  const geo = new THREE.InstancedBufferGeometry(); geo.instanceCount = N;
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0], 3)); geo.setIndex([0, 1, 2, 1, 3, 2]);
  for (const [k, a, n] of [['aPos', aPos, 3], ['aVel', aVel, 3], ['aCol', aCol, 3], ['aSize', aSize, 1], ['aShape', aShape, 1]]) geo.setAttribute(k, new THREE.InstancedBufferAttribute(a, n).setUsage(THREE.DynamicDrawUsage));
  const dekkend = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ ...dekkend,
    vertexShader: `attribute vec3 aPos, aVel, aCol; attribute float aSize, aShape; varying vec2 vUv; varying vec3 vC; varying float vS, vT;
      void main(){ vS = floor(aShape + 0.001); vT = fract(aShape); vC = aCol; vUv = position.xy * 2.0; vec4 a = viewMatrix * vec4(aPos, 1.0);
        if (vS > 0.5 && vS < 1.5) { vec3 b = (viewMatrix * vec4(aPos - aVel, 1.0)).xyz, l = b - a.xyz; float n = length(l); l = n > 0.001 ? l / n : vec3(0.0, 1.0, 0.0); vec3 z = cross(l, normalize(a.xyz)); float q = length(z); z = q > 0.05 ? z / q : vec3(1.0, 0.0, 0.0);
          a.xyz += l * (position.y * (n + aSize) + n * 0.5) + z * position.x * aSize; }
        else a.xy += position.xy * aSize * (vS > 4.5 ? vec2(0.62 * (0.25 + 0.75 * abs(sin(vT * 19.0 + aCol.g * 9.0))), 1.0) : vec2(1.0));
        gl_Position = aSize > 0.0 && a.z < -0.7 ? projectionMatrix * a : vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vC; varying float vS, vT; ${RUIS}
      void main(){ float r = length(vUv), a; vec3 c = vC; bool dek = vS > 0.5; float weg = 1.0 - vT;
        if (vS < 0.5) { a = pow(max(0.0, 1.0 - r), 2.0) * weg * weg; }
        else if (vS < 1.5) { float u = vUv.y * 0.5 + 0.5, w = (1.0 - u) * smoothstep(0.0, 0.12, u) + 0.02; a = smoothstep(w, w * 0.45, abs(vUv.x)) * smoothstep(0.0, 0.35, weg); c = mix(vec3(1.0), vC, smoothstep(0.0, 0.5, abs(vUv.x) / w + u * 0.45)); }
        else if (vS < 2.5) { a = smoothstep(1.0, 0.55, r) * smoothstep(0.0, 0.5, weg); c = mix(vec3(1.0), vC, smoothstep(0.1, 0.7, r)); }
        else if (vS > 4.5) { a = smoothstep(0.0, 0.15, weg); c = vC * (0.8 + 0.2 * sin(vT * 19.0 + vC.g * 9.0)); }
        else { float n = ruis(vUv * 2.1 + vec2(vT * 1.3, -vT * 3.0) + vC.xy * 17.0, 64.0) * 0.65 + ruis(vUv * 4.7 + vC.zx * 11.0, 64.0) * 0.35, k = (1.0 - r) * 1.5 + n - 0.55 - vT * (vS < 3.5 ? 1.25 : 0.95); a = smoothstep(0.0, vS < 3.5 ? 0.14 : 0.32, k);
          if (vS < 3.5) c = mix(mix(vC, vec3(1.0, 0.95, 0.62), smoothstep(0.25, 0.9, k)), vC * 0.55, smoothstep(0.45, 1.0, vT)); else { a *= 0.82; c = mix(vC, vec3(1.0), clamp(smoothstep(-0.2, 1.1, vUv.y + n * 0.5) * 0.55, 0.0, 1.0)); } }
        if (a < 0.004) discard;
        gl_FragColor = dek ? vec4(c, a) : vec4(c * a, 1.0);
        #include <colorspace_fragment>
        gl_FragColor = dek ? vec4(gl_FragColor.rgb * a, a) : vec4(gl_FragColor.rgb, 0.0);
      }` }));
  mesh.frustumCulled = false; mesh.renderOrder = 4; scene.add(mesh);
  let ix = 0; const _c = new THREE.Color(), camV = new THREE.Vector3(), camP = new THREE.Vector3(); let camOk = false;
  function korrel(x, y, z, vx, vy, vz, life, s0, s1, hex, k = 1, vorm = 0, grav = 0, rek = 0.035) {
    const p = P[ix]; ix = (ix + 1) % N; p.p.set(x, y, z); p.v.set(vx, vy, vz); p.life = p.max = life; p.s0 = s0; p.s1 = s1; if (hex.isColor) _c.copy(hex); else _c.setHex(hex); p.r = _c.r * k; p.g = _c.g * k; p.b = _c.b * k; p.grav = grav; p.vorm = vorm; p.rek = rek;
  }

  // ---------- straalvlammen ----------
  const RAD = 14, HOOG = 9, straalGeo = (() => {
    const pos = [], idx = []; for (let j = 0; j <= HOOG; j++) for (let i = 0; i <= RAD; i++) pos.push(i / RAD, j / HOOG, 0);
    for (let j = 0; j < HOOG; j++) for (let i = 0; i < RAD; i++) { const a = j * (RAD + 1) + i, b = a + RAD + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
  })();
  const VLAM_FRAG = `varying vec3 uA, uB, uC; varying float vZ, vF, vN; void main(){ float t = vZ + (vN - 0.5) * 0.7; vec3 c = mix(uA, uB, smoothstep(0.08, 0.42, t + (1.0 - vF) * 0.25)); c = mix(c, uC, smoothstep(0.42, 0.95, t + (1.0 - vF) * 0.3)); float a = (1.0 - smoothstep(0.62, 0.86, t + (1.0 - vF) * 0.22)) * smoothstep(0.0, 0.35, vF + 0.1); if (a < 0.01) discard; gl_FragColor = vec4(c, a);
    #include <colorspace_fragment>
    }`;
  // alle vlammen van alle sleeën in één tekening (bij de start boosten er twaalf tegelijk). Elk exemplaar heeft zijn eigen stand, tijd, lengte, breedte en drie kleuren
  const NV = 64, SLEEEN = new Set(), eigen = (n) => new THREE.InstancedBufferAttribute(new Float32Array(NV * n), n).setUsage(THREE.DynamicDrawUsage), vT = eigen(3), vA = eigen(3), vB = eigen(3), vC = eigen(3), _vm = new THREE.Matrix4(), _vo = new THREE.Matrix4();
  const vlamGeo = new THREE.BufferGeometry(); vlamGeo.setAttribute('position', straalGeo.attributes.position); vlamGeo.setIndex(straalGeo.index); for (const [k, v] of [['iT', vT], ['iA', vA], ['iB', vB], ['iC', vC]]) vlamGeo.setAttribute(k, v);
  const vlammen = new THREE.InstancedMesh(vlamGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 iT, iA, iB, iC; varying float vZ, vF, vN; varying vec3 uA, uB, uC; ${RUIS}
      void main(){ float uT = iT.x, uL = iT.y, uW = iT.z; uA = iA; uB = iB; uC = iC; float t = position.y, an = position.x * 6.28318, n = ruis(vec2(position.x * 6.0, t * 4.0 - uT * 11.0), 6.0); float r = uW * mix(0.7, 1.0, smoothstep(0.0, 0.16, t)) * pow(1.0 - t, 0.95) * (0.62 + 0.75 * n);
        vec3 p = vec3(cos(an) * r + sin(uT * 31.0 + t * 5.0) * 0.05 * t, sin(an) * r + 0.10 * t * t, t * uL * (0.9 + 0.14 * sin(uT * 43.0))); vec4 mv = modelViewMatrix * instanceMatrix * vec4(p, 1.0); vec3 nn = normalize(normalMatrix * mat3(instanceMatrix) * vec3(cos(an), sin(an), 0.35)); vF = abs(dot(nn, normalize(-mv.xyz))); vZ = t; vN = n; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: VLAM_FRAG }), NV);
  vlammen.instanceMatrix.setUsage(THREE.DynamicDrawUsage); vlammen.renderOrder = 4; vlammen.frustumCulled = false; vlammen.count = 1; vlammen.visible = false; vlammen.userData.fx = true; scene.add(vlammen);
  // vlak voor het tekenen: waar hangen de vlammen nu precies? (de sleeën staan dan op hun plek van dit beeld)
  function klaar() {
    let n = 0;
    for (const q of SLEEEN) {
      if (!q.vlam || n > NV - 2) continue; let o = q.g; while (o && o.visible) o = o.parent; if (o) continue; q.g.updateWorldMatrix(true, false);
      for (const sd of [0, 1]) { vlammen.setMatrixAt(n, _vm.multiplyMatrices(q.g.matrixWorld, _vo.makeTranslation(sd ? 0.3 : -0.3, 0.2, 0.62))); vT.setXYZ(n, q.vt + sd * 3.7, q.vl, q.vw); [vA, vB, vC].forEach((v, k) => v.setXYZ(n, q.kl[k].r, q.kl[k].g, q.kl[k].b)); n++; }
    }
    vlammen.count = n; vlammen.visible = n > 0; if (n) for (const v of [vlammen.instanceMatrix, vT, vA, vB, vC]) { v.clearUpdateRanges(); v.addUpdateRange(0, n * v.itemSize); v.needsUpdate = true; }
  }

  // ---------- komeet: het schild van de grote boost ----------
  const komeetMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uK: { value: 1 }, uIJs: { value: 0 }, uReg: { value: 0 }, uA: { value: kleur(0xffffff) }, uB: { value: kleur(0xffffff) }, uC: { value: kleur(0xffffff) } },
    vertexShader: `uniform float uT, uK; varying float vZ, vF; varying vec2 vQ;
      void main(){ float t = position.y, an = position.x * 6.28318, r = 0.92 * pow(min(1.0, t * 3.4), 0.5) * (1.0 + 0.10 * t) * (0.6 + 0.4 * uK); vec3 p = vec3(cos(an) * r, 0.62 + sin(an) * r * 0.96, -1.45 + t * 3.3);
        vec4 mv = modelViewMatrix * vec4(p, 1.0); vec3 nn = normalize(normalMatrix * vec3(cos(an), sin(an), -0.9 * (1.0 - smoothstep(0.0, 0.3, t)) + 0.12)); vF = abs(dot(nn, normalize(-mv.xyz))); vZ = t; vQ = vec2(position.x, t); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uT, uK, uIJs, uReg; uniform vec3 uA, uB, uC; varying float vZ, vF; varying vec2 vQ; ${RUIS} ${REGENBOOG}
      void main(){ float n = ruis(vec2(vQ.x * 14.0, vQ.y * 3.4 - uT * 5.5), 14.0) * 0.62 + ruis(vec2(vQ.x * 30.0, vQ.y * 7.0 - uT * 9.0), 30.0) * 0.38; n = mix(n, floor(n * 5.0) / 5.0 + 0.08, uIJs);
        float rand = 1.0 - vF, k = n * 1.35 + rand * 0.5 - vZ * 1.45 - 0.22 + (1.0 - smoothstep(0.0, 0.12, vZ)) * 0.25; float a = smoothstep(0.0, 0.16, k) * uK;
        vec3 c = mix(uC, uB, smoothstep(0.05, 0.4, k)); c = mix(c, uA, smoothstep(0.5, 0.95, k)); if (uReg > 0.5) c = mix(regen(vQ.x * 2.0 + vQ.y * 0.5 - uT * 0.9), vec3(1.0), smoothstep(0.55, 1.1, k) * 0.75); a *= mix(uReg > 0.5 ? 0.34 : 0.62, 0.95, rand); if (a < 0.01) discard; gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }` });

  // ---------- ringen ----------
  // ook alle ringen in één tekening: per exemplaar een stand, een kleur en hoe doorzichtig hij is
  const RN = 8, RINGEN = Array.from({ length: RN }, () => ({ t: 1, max: 1, p: new THREE.Vector3(), q: new THREE.Quaternion(), v: new THREE.Vector3(), kl: new THREE.Color(), s0: 1, s1: 4 })), ringGeo = new THREE.RingGeometry(0.66, 1, 48, 1), rK = new THREE.InstancedBufferAttribute(new Float32Array(RN * 4), 4).setUsage(THREE.DynamicDrawUsage); ringGeo.setAttribute('iK', rK);
  const ringen = new THREE.InstancedMesh(ringGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'attribute vec4 iK; varying float vR; varying vec4 vK; void main(){ vR = length(position.xy); vK = iK; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying float vR; varying vec4 vK; void main(){ float u = (vR - 0.66) / 0.34; float a = smoothstep(0.0, 0.75, u) * smoothstep(1.0, 0.93, u) * vK.a; vec3 c = mix(vK.rgb, vec3(1.0), smoothstep(0.72, 0.95, u)); gl_FragColor = vec4(c, a);
      #include <colorspace_fragment>
    }` }), RN);
  ringen.instanceMatrix.setUsage(THREE.DynamicDrawUsage); ringen.frustumCulled = false; ringen.renderOrder = 3; ringen.count = 1; ringen.visible = false; scene.add(ringen);
  let ri = 0; const _re = new THREE.Euler(0, 0, 0, 'YXZ'), _rs = new THREE.Vector3();
  // plat = op de sneeuw, anders rechtop dwars op de rijrichting; mee = welk deel van de vaart hij houdt
  function ring(x, y, z, th, sl, v, kl, plat, s0, s1, dur, mee) {
    const q = RINGEN[ri]; ri = (ri + 1) % RN; q.t = 0; q.max = dur; q.s0 = s0; q.s1 = s1; const fx = Math.sin(th), fz = -Math.cos(th); q.v.set(fx * v * mee, -sl * v * mee, fz * v * mee);
    q.p.set(x, y, z); q.q.setFromEuler(_re.set(plat ? -Math.PI / 2 - Math.atan(sl) : -Math.atan(sl), -th, 0)); q.kl.copy(kl);
  }
  function ringTik(dt) {
    let n = 0;
    for (const q of RINGEN) if (q.t < 1) { q.t += dt / q.max; if (q.t >= 1) continue; const u = q.t, e = 1 - (1 - u) * (1 - u); q.p.addScaledVector(q.v, dt); ringen.setMatrixAt(n, _vm.compose(q.p, q.q, _rs.setScalar(q.s0 + (q.s1 - q.s0) * e))); rK.setXYZW(n++, q.kl.r, q.kl.g, q.kl.b, (1 - u) * 0.95); }
    ringen.count = n; ringen.visible = n > 0; if (n) ringen.instanceMatrix.needsUpdate = rK.needsUpdate = true;
  }

  // ---------- linten ----------
  const LN = 20, lintIdx = []; for (let b = 0; b < 2; b++) for (let i = 0; i < LN - 1; i++) { const a = b * LN * 2 + i * 2; lintIdx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const lintU = []; for (let b = 0; b < 2; b++) for (let i = 0; i < LN; i++) lintU.push(-1, i / (LN - 1), 1, i / (LN - 1));
  function maakLint() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(LN * 4 * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.Float32BufferAttribute(lintU, 2)); g.setIndex(lintIdx);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uB: { value: kleur(0xffffff) }, uC: { value: kleur(0xffffff) }, uK: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 uB, uC; uniform float uK; varying vec2 vUv; void main(){ float x = abs(vUv.x), l = 1.0 - vUv.y; float a = smoothstep(1.0, 0.55, x) * uK * l * 0.92; vec3 c = mix(vec3(1.0), mix(uB, uC, vUv.y), smoothstep(0.05, 0.6, x + vUv.y * 0.5)); if (a < 0.01) discard; gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }` }));
    m.frustumCulled = false; m.renderOrder = 3; m.visible = false; scene.add(m); return { m, punt: [], k: 0 };
  }

  // ---------- de staart van de Komeet ----------
  // een regenboog van zes banen die achter de slee blijft hangen: over de sneeuw, langs een rail en als een boog door de lucht bij een sprong
  const SN = 30, SSTAP = 0.8, staartIdx = [], staartUv = []; for (let i = 0; i < SN; i++) { staartUv.push(-1, i / (SN - 1), 1, i / (SN - 1)); if (i < SN - 1) { const a = i * 2; staartIdx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  function maakStaart() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SN * 2 * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.Float32BufferAttribute(staartUv, 2)); g.setIndex(staartIdx);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uK: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uT, uK; varying vec2 vUv; const vec3 BAAN[6] = vec3[6](vec3(0.9, 0.02, 0.03), vec3(1.0, 0.3, 0.01), vec3(1.0, 0.8, 0.03), vec3(0.06, 0.68, 0.09), vec3(0.03, 0.33, 0.98), vec3(0.38, 0.07, 0.86));
        void main(){ float x = vUv.x * 0.5 + 0.5, b = min(5.0, floor(x * 6.0)) / 6.0, u = vUv.y; vec3 c = mix(BAAN[int(b * 6.0 + 0.5)], vec3(1.0), 0.06 + 0.5 * smoothstep(0.86, 1.0, sin(u * 46.0 + uT * 26.0 + b * 9.0)) + 0.5 * smoothstep(0.12, 0.0, u));
        float a = smoothstep(1.0, 0.94, abs(vUv.x)) * (1.0 - smoothstep(0.25, 1.0, u)) * uK * 0.94; if (a < 0.01) discard; gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }` }));
    m.frustumCulled = false; m.renderOrder = 3; m.visible = false; scene.add(m); return { m, punt: [], k: 0 };
  }

  // ---------- bliksem ----------
  const BN = 5, BS = 8;
  function maakBliksem() {
    const g = new THREE.BufferGeometry(), idx = []; for (let b = 0; b < BN; b++) for (let i = 0; i < BS - 1; i++) { const a = (b * BS + i) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(BN * BS * 2 * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xfff27a, side: THREE.DoubleSide, transparent: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 5; m.visible = false; return { m, t: 0 };
  }
  function slaBliksem(q) {
    const a = q.m.geometry.attributes.position.array; let k = 0;
    for (let b = 0; b < BN; b++) {
      const an = Math.random() * 6.283, z0 = -0.8 + Math.random() * 1.6, r1 = 1.0 + Math.random() * 1.1; let x = Math.cos(an) * 0.35, y = 0.7 + Math.random() * 0.5, z = z0;
      const ex = Math.cos(an) * r1, ey = Math.random() < 0.6 ? -0.15 : 1.4 + Math.random() * 0.6, ez = z0 + 0.3 + Math.random() * 1.6;
      for (let i = 0; i < BS; i++) { const u = i / (BS - 1), px = x + (ex - x) * u + (i && i < BS - 1 ? rnd(0.17) : 0), py = y + (ey - y) * u + (i && i < BS - 1 ? rnd(0.17) : 0), pz = z + (ez - z) * u + (i && i < BS - 1 ? rnd(0.17) : 0), w = 0.045 * (1 - u * 0.75);
        a[k++] = px - w; a[k++] = py + w * 0.4; a[k++] = pz; a[k++] = px + w; a[k++] = py - w * 0.4; a[k++] = pz; }
    }
    q.m.geometry.attributes.position.needsUpdate = true;
  }

  // ---------- vleugels ----------
  const vleugelGeo = (() => {   // vijf veren per vleugel, van lang naar kort
    const pos = [], uv = [], idx = [];
    for (let i = 0; i < 6; i++) { const a = 0.62 - i * 0.24, L = 2.15 - i * 0.24, w = 0.2 + i * 0.012, dx = Math.cos(a), dy = Math.sin(a), b = pos.length / 3, z = i * 0.05;
      for (let k = 0; k <= 5; k++) { const u = k / 5, br = w * Math.sin(Math.PI * Math.min(1, 0.22 + u * 0.72)) * (u > 0.98 ? 0.25 : 1), cx = 0.18 + dx * L * u, cy = 0.12 + dy * L * u + 0.18 * Math.sin(u * 2.6), cz = z + 0.35 * u * u; pos.push(cx + dy * br, cy - dx * br, cz, cx - dy * br, cy + dx * br, cz); uv.push(-1, u, 1, u); if (k < 5) { const q = b + k * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
  })();
  const vleugelMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uK: { value: 1 }, uB: { value: kleur(SUPERKL[3][1]) }, uC: { value: kleur(SUPERKL[3][2]) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uK; uniform vec3 uB, uC; varying vec2 vUv; void main(){ float x = abs(vUv.x), u = vUv.y; vec3 c = mix(vec3(1.0), mix(uB, uC, u), smoothstep(0.25, 0.95, x * 0.75 + u * 0.5)); float a = smoothstep(1.0, 0.82, x) * (1.0 - smoothstep(0.7, 1.02, u) * 0.55) * 0.94 * uK; if (a < 0.01) discard; gl_FragColor = vec4(c, a);
      #include <colorspace_fragment>
    }` });

  // ---------- één slee ----------
  function maak(o) {   // hangt aan de slee; userData.fx = eigen materiaal (fadeNear blijft eraf)
    const g = new THREE.Group(), q = { g, vlam: false, vt: 0, vl: 1, vw: 1, lint: maakLint(), bliksem: maakBliksem(), vleugels: [], was: false, wasS: 0, slip: 0, kl: 0 };
    q.komeet = new THREE.Mesh(straalGeo, komeetMat()); q.komeet.frustumCulled = false; q.komeet.renderOrder = 5; q.komeet.visible = false; g.add(q.komeet); g.add(q.bliksem.m);
    q.staart = maakStaart();
    for (const sd of [-1, 1]) { const m = new THREE.Mesh(vleugelGeo, vleugelMat); m.scale.x = sd; m.position.set(sd * 0.12, 0.75, 0.15); m.renderOrder = 5; m.frustumCulled = false; m.visible = false; g.add(m); q.vleugels.push(m); }
    g.traverse((m) => { m.userData.fx = true; m.castShadow = false; }); o.sled.add(g); o.bfx = q; SLEEEN.add(q);
  }
  function weg(o) { if (o.bfx) SLEEEN.delete(o.bfx); if (o.bfx) for (const { m } of [o.bfx.lint, o.bfx.staart]) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); } }

  // het item Komeet: een schild in alle kleuren, een regenboog als staart en vonken; in de laatste seconde flakkert alles: dan is het zo voorbij
  const TINT = (h, l) => _t.setHSL(((h % 1) + 1) % 1, 1, l), _t = new THREE.Color();
  function komeetItem(o, r, q, aan, x, y, z, bx, bz, t, dt, me) {
    const S = q.staart; S.k = aan ? Math.min(1, S.k + dt * 7) : Math.max(0, S.k - dt * 2.2); if (!S.k) { S.m.visible = false; S.punt.length = 0; return; }
    const k = S.k * (aan && r.star < 1 ? 0.6 + 0.4 * Math.sin(t * 34) : 1), e = o.sled.matrixWorld.elements, n = Math.hypot(e[0], e[1], e[2]) || 1, nu = [x, y + 0.16, z, e[0] / n, e[1] / n, e[2] / n];
    // elke 80 cm een punt; het eerste punt hangt aan de slee en schuift mee
    if (aan) { if (!S.punt.length) S.punt.push(nu, nu); const [, p] = S.punt; S.punt[0] = nu; if (Math.hypot(nu[0] - p[0], nu[1] - p[1], nu[2] - p[2]) > SSTAP) { S.punt.unshift(nu); if (S.punt.length > SN) S.punt.pop(); } }
    const a = S.m.geometry.attributes.position.array, L = S.punt.length; let j = 0;
    for (let i = 0; i < SN; i++) { const p = S.punt[Math.min(i, L - 1)], w = 0.62 * Math.min(1, 0.55 + i * 0.12) * (1 + 0.25 * Math.sin(i * 0.9 - t * 13) * Math.min(1, i / 9)); for (const sd of [-w, w]) { a[j++] = p[0] + p[3] * sd; a[j++] = p[1] + p[4] * sd; a[j++] = p[2] + p[5] * sd; } }
    S.m.geometry.attributes.position.needsUpdate = true; S.m.material.uniforms.uT.value = t; S.m.material.uniforms.uK.value = k; S.m.visible = L > 1;
    if (!aan) return;
    const u = q.komeet.material.uniforms; u.uT.value = t; u.uK.value = k; u.uIJs.value = 0; u.uReg.value = 1;
    for (let i = Math.floor(dt * 50 * me + Math.random()); i > 0; i--) { const an = Math.random() * 6.283, rr = 0.5 + Math.random() * 0.5, f = r.v * (0.66 + Math.random() * 0.18), ach = 0.4 + Math.random() * 1.2, zij = Math.cos(an) * rr; korrel(x - bx * ach - bz * zij, y + 0.65 + Math.sin(an) * rr * 0.8, z - bz * ach + bx * zij, bx * f - bz * zij * 3, Math.sin(an) * 2.4, bz * f + bx * zij * 3, 0.3 + Math.random() * 0.25, 0.085, 0.02, TINT(Math.random(), 0.56), 1, 1, 3, 0.07); }
  }

  // F = de baan onder de slee (th, sl); x y z = de slee in de wereld
  function slee(o, r, F, x, y, z, dt, near) {
    const q = o.bfx; if (!q) return; const rijdt = r.mode === 'race' && near, sup = rijdt && r.vuur > 0, boost = rijdt && (r.boosting || sup) && !(r.sliding && !sup), t = r.time || 0;
    const bx = Math.sin(F.th), bz = -Math.cos(F.th), cx = -bz, cz = bx, vk = r.vk || 0, kl = sup ? SK[vk] || SK[0] : KL[r.bk || 0] || KL[0], me = o.isPlayer ? 1 : 0.5;
    // stralen: rekken uit bij het vertrek, krimpen weg op het eind
    q.k = (q.k || 0) + ((boost ? 1 : 0) - (q.k || 0)) * (1 - Math.exp(-(boost ? 16 : 11) * dt)); const k = q.k, groot = (sup ? 1.5 : 1 + (r.boostK > 1.3 ? 0.28 : 0)) * (boost && !sup ? 0.75 + 0.35 * Math.min(1, r.boost * 1.6) : 1);
    if (boost) q.kl = kl;
    q.vlam = k > 0.03 && rijdt; if (q.vlam) { q.vt = t; q.vl = (0.5 + 1.35 * groot) * k; q.vw = 0.15 * groot * (0.6 + 0.4 * k); }
    // vertrek: je schiet door een ring, en vonkstrepen spatten achteruit
    if (boost && (!q.was || (sup && !q.wasS))) {
      ring(x + bx * 0.4, y + 0.75, z + bz * 0.4, F.th, F.sl, r.v, kl[1], false, 0.9, sup ? 5.2 : 3.4, sup ? 0.5 : 0.38, 0.86); if (sup) ring(x, y + 0.1, z, F.th, F.sl, r.v, kl[2], true, 0.8, 6.5, 0.55, 0.92);
      for (let i = 0; i < (o.isPlayer ? 22 : 8); i++) { const a = Math.random() * 6.283, s = 2.5 + Math.random() * 3.5; korrel(x - bx * 0.5, y + 0.45, z - bz * 0.5, bx * r.v * 0.72 + cx * Math.cos(a) * s, Math.abs(Math.sin(a)) * s, bz * r.v * 0.72 + cz * Math.cos(a) * s, 0.3 + Math.random() * 0.2, 0.09, 0.03, kl[1 + (i % 2)], 1, 1, 6, 0.06); }
    }
    q.was = boost; q.wasS = sup;
    // linten in de sneeuw
    const L = q.lint; if (boost && !r.air && !r.rail) { L.k = Math.min(1, L.k + dt * 9); if (!L.punt.length || Math.hypot(x - L.punt[0][0], z - L.punt[0][2]) > 0.85) { L.punt.unshift([x, y, z, cx, cz]); if (L.punt.length > LN) L.punt.pop(); } }
    else { L.k = Math.max(0, L.k - dt * 5); if (L.k === 0) L.punt.length = 0; }
    L.m.visible = L.k > 0.01 && L.punt.length > 1 && rijdt;
    if (L.m.visible) {
      const a = L.m.geometry.attributes.position.array, w = 0.085 * (sup ? 1.5 : 1); let j = 0;
      for (const sd of [-1, 1]) for (let i = 0; i < LN; i++) { const p = i === 0 && !r.air ? [x - bx * 0.55, y, z - bz * 0.55, cx, cz] : L.punt[Math.min(i, L.punt.length - 1)], o1 = sd * 0.3 - w, o2 = sd * 0.3 + w; a[j++] = p[0] + p[3] * o1; a[j++] = p[1] + 0.05; a[j++] = p[2] + p[4] * o1; a[j++] = p[0] + p[3] * o2; a[j++] = p[1] + 0.05; a[j++] = p[2] + p[4] * o2; }
      L.m.geometry.attributes.position.needsUpdate = true; const u = L.m.material.uniforms; u.uB.value.copy(q.kl[1]); u.uC.value.copy(q.kl[2]); u.uK.value = L.k;
    }
    // de grote boost
    const uit = sup ? Math.min(1, r.vuur / 0.45) : 0; q.ks = (q.ks || 0) + (uit - (q.ks || 0)) * (1 - Math.exp(-14 * dt));
    const ster = near && r.star > 0 && r.mode !== 'done' && r.mode !== 'grid'; komeetItem(o, r, q, ster, x, y, z, bx, bz, t, dt, me);
    q.komeet.visible = (sup && vk !== 3) || ster; if (q.komeet.visible && !ster) { const u = q.komeet.material.uniforms; u.uT.value = t; u.uK.value = q.ks * (vk === 2 ? 0.55 : 1); u.uIJs.value = vk === 1 ? 1 : 0; u.uReg.value = 0; u.uA.value.copy(kl[0]); u.uB.value.copy(kl[1]); u.uC.value.copy(kl[2]); }
    q.bliksem.m.visible = near && ((sup && vk === 2) || r.zap > 0); if (q.bliksem.m.visible && (q.bliksem.t -= dt) <= 0) { q.bliksem.t = 0.045 + Math.random() * 0.03; slaBliksem(q.bliksem); }
    q.vleugels.forEach((m, i) => { m.visible = sup && vk === 3; const f = Math.sin(t * 7) * 0.32 + 0.05; m.rotation.set(0.35, 0, (i ? 1 : -1) * f); m.scale.set((i ? 1 : -1) * (0.3 + 0.7 * q.ks), 0.3 + 0.7 * q.ks, 1); });
    if (sup) {
      const n = Math.floor(dt * 44 * me + Math.random());
      for (let i = 0; i < n; i++) {
        const sd = i % 2 ? 1 : -1, ach = 0.7 + Math.random() * 0.7, px = x - bx * ach + cx * sd * (0.45 + Math.random() * 0.3), pz = z - bz * ach + cz * sd * (0.45 + Math.random() * 0.3), py = y + 0.05 + Math.random() * 0.35, f = r.v * (0.74 + Math.random() * 0.12);
                korrel(px, py, pz, bx * f + rnd(3), 0.5 + rnd(2), bz * f + rnd(3), 0.25 + Math.random() * 0.15, 0.07, 0.02, kl[1 + (i % 2)], 1, 1, 0, 0.07);
      }
    }
    if (rijdt && r.rail && Math.random() < dt * 80) for (const sd of [-1, 1]) korrel(x + cx * sd * 0.34 - bx * 0.4, y + 0.05, z + cz * sd * 0.34 - bz * 0.4, bx * r.v * 0.66 + rnd(2.5) + cx * sd * 1.5, 0.6 + Math.random() * 2.6, bz * r.v * 0.66 + rnd(2.5) + cz * sd * 1.5, 0.32, 0.075, 0.02, 0xffb21a, 1, 1, 9, 0.06);   // vonken van de rail
    // voetslip: een golf sneeuw die van de buitenste glijder wegspat, met de kleur van je niveau; bij een nieuw niveau een schokgolf op de sneeuw
    if (rijdt && r.sliding && !r.air) {
      const niv = r.boost < 0.3 ? 0 : r.boost < 0.6 ? 1 : r.boost < 0.95 ? 2 : 3, c = niv ? KL[niv][1] : los[0], uitw = -r.slideDir || 1;
      if (niv > q.slip) { ring(x, y + 0.08, z, F.th, F.sl, r.v, KL[niv][1], true, 0.7, 2.9 + niv * 0.5, 0.4, 0.95); for (let i = 0; i < (o.isPlayer ? 10 + niv * 4 : 5); i++) { const a = Math.random() * 6.283; korrel(x - bx * 0.3, y + 0.2, z - bz * 0.3, bx * r.v * 0.9 + Math.cos(a) * 4.5, 1.2 + Math.random() * 2.4, bz * r.v * 0.9 + Math.sin(a) * 4.5, 0.3, 0.08, 0.02, c, 1, 1, 6, 0.06); } }
      q.slip = niv;
      const n = Math.floor(dt * (70 + niv * 22) * me + Math.random());
      for (let i = 0; i < n; i++) { const ac = 0.5 - Math.random() * 1.3, kr = Math.random(), h = 1.0 + kr * 2.1 + niv * 0.25, f = r.v * (0.8 + Math.random() * 0.1); korrel(x + bx * ac + cx * uitw * 0.42, y + 0.05, z + bz * ac + cz * uitw * 0.42, bx * f + cx * uitw * (1.6 + kr * 2.6), h, bz * f + cz * uitw * (1.6 + kr * 2.6), 0.36 + Math.random() * 0.16, 0.3, 0.95 + niv * 0.12, i % 4 ? c : los[1], 1, 4, 6); }
      if (niv) for (let i = Math.floor(dt * 34 * niv * me + Math.random()); i > 0; i--) { const sd = Math.random() < 0.7 ? uitw : -uitw; korrel(x - bx * 0.45 + cx * sd * 0.36, y + 0.06, z - bz * 0.45 + cz * sd * 0.36, bx * r.v * 0.7 + cx * uitw * (1 + Math.random() * 3.5), 0.5 + Math.random() * 2.2, bz * r.v * 0.7 + cz * uitw * (1 + Math.random() * 3.5), 0.2 + Math.random() * 0.12, 0.06 + niv * 0.012, 0.02, KL[niv][1 + (i % 2)], 1, 1, 7, 0.05); }
    } else q.slip = 0;
  }

  function tick(dt) {
    if (dt > 0) { if (camOk) { const vx = (camera.position.x - camP.x) / dt, vy = (camera.position.y - camP.y) / dt, vz = (camera.position.z - camP.z) / dt; if (Math.hypot(vx, vy, vz) < 90) camV.lerp(_v.set(vx, vy, vz), 1 - Math.exp(-14 * dt)); } camP.copy(camera.position); camOk = true; }
    let leeft = 0;
    for (let i = 0; i < N; i++) {
      const p = P[i];
      if (p.life > 0) {
        p.life -= dt; const t = clamp(1 - p.life / p.max, 0, 0.999), j = i * 3; p.v.y -= p.grav * dt; p.p.addScaledVector(p.v, dt);
        aPos[j] = p.p.x; aPos[j + 1] = p.p.y; aPos[j + 2] = p.p.z; aSize[i] = Math.max(0.0001, p.s0 + (p.s1 - p.s0) * (p.vorm > 2 ? 1 - (1 - t) * (1 - t) : t)); aShape[i] = p.vorm + t * 0.99; aCol[j] = p.r; aCol[j + 1] = p.g; aCol[j + 2] = p.b;
        if (p.vorm === 1) { let vx = (p.v.x - camV.x) * p.rek, vy = (p.v.y - camV.y) * p.rek, vz = (p.v.z - camV.z) * p.rek; const l = Math.hypot(vx, vy, vz), m = l > 0.9 ? 0.9 / l : 1; aVel[j] = vx * m; aVel[j + 1] = vy * m; aVel[j + 2] = vz * m; }
        leeft++;
      } else aSize[i] = 0;
    }
    mesh.visible = leeft > 0; if (leeft) for (const k of ['aPos', 'aVel', 'aSize', 'aCol', 'aShape']) geo.attributes[k].needsUpdate = true;
    ringTik(dt);
  }
  const _v = new THREE.Vector3();
  return { korrel, maak, weg, slee, tick, ring, klaar };
}
