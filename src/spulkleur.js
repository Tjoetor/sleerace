// de muur voor de geheime weg: blauw ijs wordt hooi, baksteen, bamboe, ... De gouden bliksem blijft. [donker, licht]
export function kleurMuur(THREE, geo, [a, b]) {
  const c = geo.attributes.color, A = new THREE.Color(a), B = new THREE.Color(b); if (!c) return;
  for (let i = 0; i < c.count; i++) { const r = c.getX(i), g = c.getY(i), q = c.getZ(i); if (r > q * 1.15) continue; const l = Math.min(1, Math.max(0, ((r + g + q) / 3 - 0.12) / 0.75)); c.setXYZ(i, A.r + (B.r - A.r) * l, A.g + (B.g - A.g) * l, A.b + (B.b - A.b) * l); }
  c.needsUpdate = true;
}
