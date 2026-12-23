// Kleine bouwhulpjes voor modellen met vertexkleuren (sleeën, bazen): bovenop die van dieren3d.js. Alles geeft [vorm, kleur]-paren of een vorm terug.
export function vormhulp(THREE, M) {
  const { zet, bol } = M, PI = Math.PI;
  const twee = (f) => [-1, 1].flatMap(f);
  const ring = (R, r, x, y, z, rx = 0, ry = 0, rz = 0, n = 20, boog = PI * 2, m = 8) => zet(new THREE.TorusGeometry(R, r, m, n, boog), x, y, z, rx, ry, rz);
  // een slurf, hals of staart langs punten [x, y, z, r]
  const slurf = (p, k) => p.slice(1).flatMap(([x, y, z, r], i) => { const [a, b, c, q] = p[i], v = new THREE.Vector3(x - a, y - b, z - c), g = new THREE.CylinderGeometry(r, q, v.length(), 10); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize())); g.translate((x + a) / 2, (y + b) / 2, (z + c) / 2);
    const kl = Array.isArray(k) ? k[i % k.length] : k; return [[g, kl], [bol(r, x, y, z, 1, 1, 1, 9), kl]]; });
  // een platte vorm met dikte (vin, vleugel, punt): punten [x, y]
  const plaat = (pts, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const s = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))), g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 2 }); g.translate(0, 0, -d / 2); return zet(g, x, y, z, rx, ry, rz); };
  // een kom: buiten- en binnenkant in één draai. profiel = [straal, hoogte] van onder buiten, over de rand, naar onder binnen
  const kom = (p, x, y, z, sx = 1, sz = 1, n = 26) => { const g = new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), n); return zet(g, x, y, z, 0, 0, 0, sx, 1, sz); };
  const ster = (R, r = R * 0.45) => Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + i * PI / 5, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; });
  return { twee, ring, slurf, plaat, kom, ster };
}
