// Het beeld van de kicks (22 dec): sterren langs de rail die je pakt door te leunen, en een rode ring om de slee die jou van de berg duwde (wraak).
// De regels staan in sim.js (railRit en ko).
import { railAt, bankY } from './track.js';

export function kicksBeeld({ THREE, W, scene, F }) {
  const st = [], A = {}, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), NUL = new THREE.Matrix4().makeScale(0, 0, 0);
  for (const q of W.rails || []) (q.sterren || []).forEach((n, i) => {
    railAt(q, n.s, A); const P = W.paths[q.path]; P.at(n.s, F);
    const c = Math.cos(F.th), sn = Math.sin(F.th), h = A.rol * Math.PI * 2, dx = n.kant * 1.35 * Math.cos(h) - 1.15 * Math.sin(h), dy = n.kant * 1.35 * Math.sin(h) + 1.15 * Math.cos(h);
    st.push({ q, i, s: n.s, x: F.x + c * (A.d + dx), y: F.y + bankY(F, A.d) + A.h + dy, z: F.z + sn * (A.d + dx), th: F.th, h, weg: 0 });
  });
  let mesh = null;
  if (st.length) {
    const sh = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.27 : 0.62; sh[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 1, curveSegments: 1 }); g.translate(0, 0, -0.07);
    mesh = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: 0xffd23a, emissive: 0xffa010, emissiveIntensity: 1.1, roughness: 0.25, metalness: 0.5 }), st.length);
    mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < st.length; i++) mesh.setMatrixAt(i, NUL); scene.add(mesh);
  }
  // wraak: een rode ring met vier pijlen naar binnen, plat rond de slee, en een pijl erboven
  const rood = new THREE.MeshBasicMaterial({ color: 0xff2a1c, transparent: true, opacity: 0.95, fog: false, depthWrite: false }), doel = new THREE.Group(), ring = new THREE.Mesh(new THREE.RingGeometry(1.35, 1.62, 28), rood); doel.add(ring);
  for (let k = 0; k < 4; k++) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.42, 3), rood), a = k * Math.PI / 2; p.position.set(Math.cos(a) * 1.95, Math.sin(a) * 1.95, 0); p.rotation.z = a + Math.PI; doel.add(p); }
  doel.visible = false; doel.renderOrder = 6; scene.add(doel); let t = 0;
  return (R, dt, camera) => {
    t += dt; const pl = R.player;
    if (mesh) {
      let zicht = false;
      st.forEach((n, i) => {
        const ver = n.s - pl.s; if (pl.path !== n.q.path || ver > 260 || ver < -25) { n.weg = 0; mesh.setMatrixAt(i, NUL); return; } zicht = true;
        if (pl.railPak && pl.rail === n.q && pl.railPak.s === n.s) n.weg = Math.max(n.weg, 0.001); if (n.weg > 0) n.weg += dt * 5;
        const k = n.weg > 0 ? Math.max(0, (1 + n.weg) * (1 - n.weg)) : 1; if (!k) { mesh.setMatrixAt(i, NUL); return; }
        E.set(0, -n.th + t * 2.4 + i * 0.5, 0); Q.setFromEuler(E); mesh.setMatrixAt(i, M4.compose(P3.set(n.x, n.y + n.weg * 0.8, n.z), Q, S3.setScalar(k)));
      });
      mesh.visible = zicht; mesh.instanceMatrix.needsUpdate = true;
    }
    const w = pl.wraak != null && !pl.finished && R.racers.find((r) => r.id === pl.wraak), ver = w ? w.prog - pl.prog : 99;
    doel.visible = !!w && Math.abs(ver) < 120 && w.mode === 'race' && w.path === pl.path;
    if (doel.visible) { const P = W.paths[w.path]; P.at(w.s, F); doel.position.set(F.x + Math.cos(F.th) * w.d, F.y + bankY(F, w.d) + (w.h || 0) + 0.8, F.z + Math.sin(F.th) * w.d); doel.quaternion.copy(camera.quaternion); ring.rotation.z = t; doel.scale.setScalar((1 + Math.sin(t * 7) * 0.08) * Math.max(1, ver / 26)); }
  };
}
