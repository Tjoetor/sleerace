// Modellen die tools3d/licht.py lichter maakte (kortere getallen, zodat ze sneller binnen zijn): na het laden weer gewone getallen ervan maken. De rest van het spel merkt er niets van.
import { BufferAttribute } from 'three';
export function uitpak(gltf) {
  const klaar = new Set();
  gltf.scene.traverse((o) => {
    const q = o.isMesh && o.userData.q, geo = o.geometry; if (!q || klaar.has(geo)) return; klaar.add(geo);
    for (const k in geo.attributes) {
      const a = geo.attributes[k], w = a.itemSize; if (!a.normalized) continue; const r = new Float32Array(a.count * w);
      for (let i = 0, p = 0; i < a.count; i++) {
        for (let c = 0; c < w; c++, p++) r[p] = k === 'position' ? a.getComponent(i, c) * q[0] + q[1 + c] : a.getComponent(i, c);
        if (k === 'normal') { const l = Math.hypot(r[p - 3], r[p - 2], r[p - 1]) || 1; r[p - 3] /= l; r[p - 2] /= l; r[p - 1] /= l; }
      }
      geo.setAttribute(k, new BufferAttribute(r, w));
    }
    geo.boundingBox = geo.boundingSphere = null;
  });
  return gltf;
}
