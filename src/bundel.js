// Dingen die nooit bewegen (verse sneeuw, poortjes, railpalen, boostplaten) tekenen we samen in plaats van één voor één.
// Dat scheelt op elke piste honderd tot tweehonderd opdrachten per beeld: op een iPad weegt dat zwaarder dan het aantal driehoeken.
// doos(mesh): een losse balk of buis (BoxGeometry, CylinderGeometry). lap(mesh): een vlak met een tekening erop (positie + uv).
// Ze komen niet zelf in de scène: klaar() maakt er één mesh per soort van. Tot dan mag je ze nog verzetten of een ander materiaal geven.
export function bundelaar(THREE, scene) {
  const dozen = [], lappen = [];
  const groepeer = (l, sleutel) => { const g = new Map(); for (const m of l) { const k = sleutel(m); if (!g.has(k)) g.set(k, []); g.get(k).push(m); } return g.values(); };
  const effen = (m) => m.type === 'MeshLambertMaterial' && !m.map && !m.vertexColors && !m.transparent && !m.emissive.getHex();
  return {
    doos: (m) => { dozen.push(m); return m; },
    lap: (m) => { lappen.push(m); return m; },
    klaar() {
      const M = new THREE.Matrix4(), S = new THREE.Matrix4();
      const maat = (g) => { const p = g.parameters; return g.type === 'BoxGeometry' ? [p.width, p.height, p.depth] : [1, p.height, 1]; };
      const vorm = (g) => { const p = g.parameters; return g.type === 'BoxGeometry' ? 'doos' : `buis ${p.radiusTop} ${p.radiusBottom} ${p.radialSegments}`; };
      for (const l of groepeer(dozen, (m) => `${vorm(m.geometry)}|${m.castShadow}|${m.receiveShadow}|${effen(m.material) ? 'effen' : m.material.uuid}`)) {
        const a = l[0], p = a.geometry.parameters, kleur = effen(a.material);
        const im = new THREE.InstancedMesh(a.geometry.type === 'BoxGeometry' ? new THREE.BoxGeometry(1, 1, 1) : new THREE.CylinderGeometry(p.radiusTop, p.radiusBottom, 1, p.radialSegments), kleur ? new THREE.MeshLambertMaterial() : a.material, l.length);
        l.forEach((m, i) => { m.updateMatrix(); im.setMatrixAt(i, M.multiplyMatrices(m.matrix, S.makeScale(...maat(m.geometry)))); if (kleur) im.setColorAt(i, m.material.color); });
        im.castShadow = a.castShadow; im.receiveShadow = a.receiveShadow; im.frustumCulled = false; scene.add(im);
      }
      for (const l of groepeer(lappen, (m) => `${m.material.uuid}|${m.renderOrder}`)) {
        const pos = [], uv = [], idx = [], v = new THREE.Vector3();
        for (const m of l) {
          m.updateMatrix(); const P = m.geometry.attributes.position, U = m.geometry.attributes.uv, n = pos.length / 3;
          for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrix); pos.push(v.x, v.y, v.z); uv.push(U.getX(i), U.getY(i)); }
          for (const i of m.geometry.index.array) idx.push(n + i);
        }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
        const m = new THREE.Mesh(g, l[0].material); m.renderOrder = l[0].renderOrder; m.frustumCulled = false; scene.add(m);
      }
      dozen.length = lappen.length = 0;
    },
  };
}
