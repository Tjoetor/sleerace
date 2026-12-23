// Vuurwerk (23 dec): pijlen die opstijgen met een staart van vonken en hoog in de lucht openspatten, elke keer op een andere plek en in een andere kleur. Alles rekent de
// grafische kaart zelf uit, dus het kost bijna niets. richting = waar het afgaat (hoek van de baan, zoals F.th); breed = hoe ver het uitwaaiert, in radialen; staart = uit
// hoeveel punten elke vonk bestaat: met 5 trekt ze een sliert achter zich aan, zoals een goudregen.
export function vuurwerk({ THREE, scene, tikken }, { richting = 0, n = 10, per = 130, breed = 1.6, laag = 0.16, hoog = 0.6, ver = 260, maat = 1, staart = 1 } = {}) {
  const ri = [], bal = [], nr = [], na = []; const gok = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  for (let b = 0; b < n; b++) for (let i = 0; i < per; i++) { const y = 1 - (i + 0.5) / per * 2, a = i * 2.39996 + b, q = Math.sqrt(1 - y * y), r = 0.86 + gok(i, b) * 0.2; for (let k = 0; k < staart; k++) { ri.push(Math.cos(a) * q * r, y * r, Math.sin(a) * q * r); bal.push(b); nr.push(i / per); na.push(k / staart); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ri, 3)); g.setAttribute('bal', new THREE.Float32BufferAttribute(bal, 1)); g.setAttribute('nr', new THREE.Float32BufferAttribute(nr, 1)); g.setAttribute('na', new THREE.Float32BufferAttribute(na, 1));
  const u = { t: { value: 0 }, H: { value: 900 }, cam: { value: new THREE.Vector3() }, richt: { value: richting - Math.PI / 2 } };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float t, H, richt; uniform vec3 cam; attribute float bal, nr, na; varying vec4 kl; float h(float n){ return fract(sin(n * 127.1) * 43758.5453); }
      void main(){ float T = 2.7 + h(bal + 1.0) * 1.5, q = t / T + h(bal + 3.0), n = floor(q), u = fract(q) * T, az = richt + (h(bal * 7.0 + n * 1.7) - 0.5) * ${breed.toFixed(2)}, el = ${laag.toFixed(2)} + h(bal * 3.0 + n * 2.3) * ${(hoog - laag).toFixed(2)}, D = ${ver.toFixed(1)} * (0.85 + h(bal + n * 5.1) * 0.8), R = D * (0.12 + 0.1 * h(bal * 11.0 + n)), op = 0.75;
        vec3 c = cam + vec3(cos(az) * cos(el), sin(el), sin(az) * cos(el)) * D, p = c, tint = 0.55 + 0.45 * cos(6.2832 * (h(bal * 5.0 + n * 3.1) + vec3(0.0, 0.33, 0.67))), tint2 = 0.55 + 0.45 * cos(6.2832 * (h(bal * 9.0 + n * 1.3) + vec3(0.0, 0.33, 0.67))); float a = 0.0, s = 1.0;
        if (u < op) { float f = max(0.0, u / op - nr * 1.6); p.y -= (1.0 - f) * (1.0 - f) * D * 0.42; p.xz += position.xz * nr * 2.4; a = na > 0.0 ? 0.0 : step(nr, 0.4) * smoothstep(0.0, 0.1, f) * (1.0 - nr * 2.2); tint = vec3(1.0, 0.85, 0.5); s = 0.6; }
        else { float v0 = u - op, v = max(0.0, v0 - na * (0.2 + 0.24 * min(1.0, v0))), e = 1.0 - exp(-v * 2.7), soort = h(bal * 13.0 + n * 7.7); vec3 d = position; if (soort > 0.72) d = normalize(d) * (0.55 + 0.45 * step(0.5, nr)); else if (soort > 0.5) d.y *= 0.18; p = c + d * R * e - vec3(0.0, D * 0.018 * v * v, 0.0); a = pow(max(0.0, 1.0 - v / (T - op)), 1.2); a *= 0.7 + 0.3 * sin(t * 30.0 + nr * 900.0); a *= pow(1.0 - na, 1.4); s = 1.0 - 0.45 * na; tint = mix(soort > 0.72 && nr < 0.5 ? tint2 : tint, vec3(1.0), exp(-v * 5.0)); if (nr > 0.93) { p = c; s = 9.0 * exp(-v0 * 7.0); a = na > 0.0 ? 0.0 : exp(-v0 * 7.0) * 0.8; } }
        kl = vec4(tint, a); vec4 mvPosition = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mvPosition; gl_PointSize = clamp(H * s * ${(0.011 * maat).toFixed(4)}, 1.0, 120.0);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: `varying vec4 kl; void main(){
        #include <clipping_planes_fragment>
        float r = length(gl_PointCoord - 0.5) * 2.0, k = smoothstep(0.5, 0.1, r) + pow(max(0.0, 1.0 - r), 2.0) * 0.6; if (k * kl.a < 0.01) discard; gl_FragColor = vec4(mix(kl.rgb, vec3(1.0), smoothstep(0.35, 0.0, r) * 0.6) * k * kl.a, 1.0); }` }));
  m.frustumCulled = false; m.renderOrder = 3; m.onBeforeRender = (r) => { u.H.value = r.domElement.height; }; scene.add(m); tikken.push((t, c) => { u.t.value = t; if (c) u.cam.value.copy(c); }); return m;
}
