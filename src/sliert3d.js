// Het beeld van de slierten vlokken op de baan (regels: sliert.js). Dezelfde vorm als langs de rails (vlokken.js), dus in een wereld zonder sneeuw iets van die wereld.
// Eén tekening voor alle vlokken samen en één voor de gloed erachter. Zolang je niets miste, is de laatste vlok van de sliert groot: daar wacht de boost. Mis je er een, dan worden de rest klein en flets.
import { vlokVorm, VLOKKEN } from './vlokken.js';
import { vlokVan } from './spullen.js';

const NIVKL = [0x7fd0ff, 0x4cc4ff, 0xffa02a, 0xc060ff];   // blauw, oranje, paars: zoals de vlammen van de boost die eruit komt
export function sliertBeeld({ THREE, W, scene, F, bankY, glow }) {
  const L = W.slierten, N = L.length, V = VLOKKEN[vlokVan(W)] || VLOKKEN.vlok, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), P = new THREE.Vector3(), S = new THREE.Vector3(), NUL = new THREE.Matrix4().makeScale(0, 0, 0);
  const mesh = new THREE.InstancedMesh(vlokVorm(THREE, vlokVan(W), 0.62, 0.16), new THREE.MeshBasicMaterial({ vertexColors: true }), N); mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < N; i++) mesh.setMatrixAt(i, NUL); scene.add(mesh);
  const plek = L.map((q) => { W.paths[q.path].at(q.s, F); return { x: F.x + Math.cos(F.th) * q.d, y: F.y + bankY(F, q.d) + 0.95, z: F.z + Math.sin(F.th) * q.d, th: F.th }; }), eind = L.map((q, i) => !L[i + 1] || L[i + 1].sl !== q.sl);
  // de gloed: een zachte bol achter elke vlok, altijd naar de camera gekeerd
  const gg = new THREE.InstancedBufferGeometry(), aP = new Float32Array(N * 3), aK = new Float32Array(N), aC = new Float32Array(N * 3), kl = new THREE.Color(); gg.instanceCount = N;
  gg.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0], 3)); gg.setIndex([0, 1, 2, 1, 3, 2]);
  const bP = new THREE.InstancedBufferAttribute(aP, 3).setUsage(THREE.DynamicDrawUsage), bK = new THREE.InstancedBufferAttribute(aK, 1).setUsage(THREE.DynamicDrawUsage), bC = new THREE.InstancedBufferAttribute(aC, 3).setUsage(THREE.DynamicDrawUsage); gg.setAttribute('aP', bP); gg.setAttribute('aK', bK); gg.setAttribute('aC', bC);
  const gloed = new THREE.Mesh(gg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    vertexShader: 'attribute vec3 aP, aC; attribute float aK; varying vec2 vU; varying vec3 vC; void main(){ vec4 mv = viewMatrix * vec4(aP, 1.0); mv.xy += position.xy * aK; mv.z -= 0.35; vU = position.xy; vC = aC; gl_Position = aK == 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv; }',
    fragmentShader: `varying vec2 vU; varying vec3 vC; void main(){ float r = length(vU) * 2.0, a = pow(max(0.0, 1.0 - r), 1.7) * 0.72; gl_FragColor = vec4(vC, a);
      #include <colorspace_fragment>
    }` })); gloed.frustumCulled = false; gloed.renderOrder = 2; scene.add(gloed);
  const was = new Uint8Array(N), klein = new Float32Array(N).fill(1);
  return {
    tik(t, dt, pl) {
      const st = W.sl, niv = NIVKL[Math.min(3, st.reeks + 1)], x = pl.s, zin = Math.sin(t * 7) * 0.5 + 0.5; let zicht = false;
      for (let i = 0; i < N; i++) {
        const q = L[i], p = plek[i], ver = q.path === pl.path ? q.s - x : Math.hypot(p.x - pl.x, p.z - pl.z), u = q.weg ? (t - q.weg) / 0.22 : 0;
        if (u >= 1 || ver < -8 || ver > 210) { if (was[i]) { mesh.setMatrixAt(i, NUL); aK[i] = 0; was[i] = 0; } if (ver > 210) klein[i] = 1; continue; } zicht = true;
        // verderop tekenen we ze wat groter: op een telefoon moet je op tijd zien welke kant de sliert op gaat
        const mis = !q.weg && st.mis[q.sl], y = p.y + q.h, top = eind[i] && !mis; klein[i] += ((mis ? 0.55 : top ? 1.45 : 1) - klein[i]) * Math.min(1, dt * 8);
        if (q.weg && was[i] !== 2) { const vx = Math.sin(p.th) * pl.v * 0.8, vz = -Math.cos(p.th) * pl.v * 0.8, n = eind[i] && pl.sliertK && st.vol && W.slLen[q.sl] === st.had[q.sl] ? 22 : 7;   // vonken; bij de laatste een hele krans in de kleur van je boost
          for (let k = 0; k < n; k++) { const a = k / n * 6.283 + i, g = n > 7 ? 7.5 : 3.6; glow(p.x, y, p.z, vx + Math.cos(p.th) * Math.cos(a) * g, 0.8 + Math.sin(a) * g, vz + Math.sin(p.th) * Math.cos(a) * g, n > 7 ? 0.5 : 0.34, 0.26, 0.05, n > 7 ? NIVKL[pl.sliertK] : V.vonk[k % 2], 1, 4, 5); } }
        const op = q.weg ? 1 + u * 0.9 : 1, gr = klein[i] * (1 + Math.min(0.6, Math.max(0, ver - 16) * 0.011)) * (q.weg ? op * (1 - u * u) : 1), golf = Math.sin(t * 5 - q.s * 0.16), vx = q.weg ? pl.v * u * 0.2 : 0;
        E.set(0, -p.th + Math.sin(t * 2.4 - q.s * 0.2) * 0.55, golf * 0.12); Q.setFromEuler(E); P.set(p.x + Math.sin(p.th) * vx, y + golf * 0.1 + (q.weg ? u * 1.1 : 0), p.z - Math.cos(p.th) * vx); mesh.setMatrixAt(i, M4.compose(P, Q, S.setScalar(Math.max(0.001, gr)))); was[i] = q.weg ? 2 : 1;
        aP[i * 3] = P.x; aP[i * 3 + 1] = P.y; aP[i * 3 + 2] = P.z; aK[i] = mis ? 0 : gr * (top ? 2.9 + zin * 0.7 : 2.5) * (q.weg ? 1 - u : 1); kl.setHex(top ? niv : V.gloed); aC[i * 3] = kl.r; aC[i * 3 + 1] = kl.g; aC[i * 3 + 2] = kl.b;
      }
      mesh.visible = gloed.visible = zicht; if (zicht) { mesh.instanceMatrix.needsUpdate = true; bP.needsUpdate = bK.needsUpdate = bC.needsUpdate = true; }
    },
  };
}
