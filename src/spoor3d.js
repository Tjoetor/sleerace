// Vormpjes achter je slee (23 dec, "Eén pad met sterren" deel 3): hartjes, badeendjes, planeten. Je opent ze met kristallen (kristal.js), enkel voor de looks.
// Ze vliegen een eindje met je mee, laag en naar buiten, zodat de piste voor je vrij blijft. Per vorm één tekenbeurt; alleen de platte voorkant (vlokken.js).
import { vlokVorm } from './vlokken.js';
const PER = 60, STRAAL = 0.18, LEVEN = 0.95, PER_S = 10;
export function spoorBeeld({ THREE, scene, camera }) {
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true }), per = new Map(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), R = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), P = new THREE.Vector3(), S = new THREE.Vector3();
  function maak(vorm) {   // vooraf, terwijl je nog niet rijdt: een nieuwe vorm midden in een race hapert
    if (!vorm || per.has(vorm)) return per.get(vorm);
    const m = new THREE.InstancedMesh(vlokVorm(THREE, vorm, STRAAL, 0.03), mat, PER); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.renderOrder = 3; scene.add(m);
    const q = { m, l: [] }; per.set(vorm, q); return q;
  }
  return {
    maak,
    // (x, y, z) = de slee, (rx, rz) = opzij, (vx, vz) = vooruit; v = hoe snel, val = hoe snel de slee zelf daalt of stijgt (m/s)
    slee(o, vorm, x, y, z, rx, rz, vx, vz, v, val, dt) {
      const q = maak(vorm); o.sv = (o.sv || 0) + dt * PER_S * Math.min(1, v / 14);
      while (o.sv >= 1) {
        o.sv -= 1; o.sk = (o.sk || 0) + 1; if (q.l.length >= PER) q.l.shift(); const k = o.sk % 2 ? 1 : -1, r = Math.random(), uit = k * (0.9 + r * 1.5);
        q.l.push({ x: x - vx * 0.7 + rx * k * 0.45, y: y + 0.25 + r * 0.2, z: z - vz * 0.7 + rz * k * 0.45, vx: vx * v * 0.86 + rx * uit, vy: 1.3 + Math.random() * 1.5, vz: vz * v * 0.86 + rz * uit, val: val * 0.86, t: 0, d: Math.random() * 6.28, w: (Math.random() - 0.5) * 5, g: 0.75 + Math.random() * 0.5 });
      }
    },
    tik(dt) {
      for (const q of per.values()) {
        let n = 0; q.l = q.l.filter((k) => (k.t += dt) < LEVEN);
        for (const k of q.l) {
          k.vy -= 3.2 * dt; k.x += k.vx * dt; k.y += (k.vy + k.val) * dt; k.z += k.vz * dt; const u = k.t / LEVEN, g = k.g * Math.min(1, k.t * 9) * (u > 0.7 ? (1 - u) / 0.3 : 1);
          Q.copy(camera.quaternion).multiply(R.setFromAxisAngle(Z, Math.sin(k.d) * 0.5 + k.w * k.t)); q.m.setMatrixAt(n++, M.compose(P.set(k.x, k.y, k.z), Q, S.setScalar(Math.max(0.001, g))));
        }
        q.m.count = n; q.m.visible = n > 0; if (n) q.m.instanceMatrix.needsUpdate = true;
      }
    },
    leeg() { for (const q of per.values()) { q.l.length = 0; q.m.count = 0; } },
    aantal: () => [...per.values()].reduce((a, q) => a + q.l.length, 0),
  };
}
