// Kleine bouwhulpjes voor modellen met vertexkleuren (sleeën, bazen): bovenop die van dieren3d.js. Alles geeft [vorm, kleur]-paren of een vorm terug.
export function vormhulp(THREE, M) {
  const { zet, bol } = M, PI = Math.PI, sg = M.sg || ((n) => n);   // sg: minder hoekjes binnen M.grof()
  const twee = (f) => [-1, 1].flatMap(f);
  const ring = (R, r, x, y, z, rx = 0, ry = 0, rz = 0, n = 20, boog = PI * 2, m = 8) => zet(new THREE.TorusGeometry(R, r, sg(m, 4), sg(n, 8), boog), x, y, z, rx, ry, rz);
  // een slurf, hals of staart langs punten [x, y, z, r]
  const slurf = (p, k) => p.slice(1).flatMap(([x, y, z, r], i) => { const [a, b, c, q] = p[i], v = new THREE.Vector3(x - a, y - b, z - c), g = new THREE.CylinderGeometry(r, q, v.length(), sg(10)); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize())); g.translate((x + a) / 2, (y + b) / 2, (z + c) / 2);
    const kl = Array.isArray(k) ? k[i % k.length] : k; return [[g, kl], [bol(r, x, y, z, 1, 1, 1, 9), kl]]; });
  // een platte vorm met dikte (vin, vleugel, punt): punten [x, y]
  const plaat = (pts, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const s = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))), g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 2 }); g.translate(0, 0, -d / 2); return zet(g, x, y, z, rx, ry, rz); };
  // een kom: buiten- en binnenkant in één draai. profiel = [straal, hoogte] van onder buiten, over de rand, naar onder binnen
  const kom = (p, x, y, z, sx = 1, sz = 1, n = 26) => { const g = new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), n); return zet(g, x, y, z, 0, 0, 0, sx, 1, sz); };
  // een ei (bol met drie eigen stralen), ogen met wit, pupil en glans (boos = wenkbrauwen), en een rij tanden aan beide kanten van een bek
  const ei = (x, y, z, sx, sy, sz, n = 20, rz = 0) => zet(new THREE.SphereGeometry(1, sg(n, 6), Math.max(4, Math.round(sg(n, 6) * 0.7))), x, y, z, 0, 0, rz, sx, sy, sz);
  const oog = (x, y, z, r, pk = 0x15161a, boos = 0) => twee((s) => [[bol(r, x, y, s * z, 0.8, 1, 1, 12), 0xffffff], [bol(r * 0.55, x + r * 0.62, y - r * 0.05, s * (z + r * 0.12), 0.6, 1, 1, 10), pk], [bol(r * 0.2, x + r * 0.98, y + r * 0.2, s * (z + r * 0.02), 1, 1, 1, 6), 0xffffff], ...(boos ? [[zet(new THREE.CapsuleGeometry(r * 0.3, r * 1.7, 4, 7), x + r * 0.35, y + r * 0.95, s * z, PI / 2 + s * 0.55 * boos), boos > 1 ? 0x5a160c : 0x3a2a1a]] : [])]);
  const tanden = (x0, x1, n, y, z0, z1, h, op) => twee((s) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return [M.kegel(h * 0.32, h, x0 + (x1 - x0) * u, y, s * (z0 + (z1 - z0) * u), op ? 0 : PI, 0, 0, 5), 0xfffbea]; }));
  const ster = (R, r = R * 0.45) => Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + i * PI / 5, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; });
  return { twee, ring, slurf, plaat, kom, ster, ei, oog, tanden };
}
