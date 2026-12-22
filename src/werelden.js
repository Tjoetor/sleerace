// De nieuwe werelden (22 dec, Andy: "Ga gewoon all-in. Wees bijzonder creatief."). Per wereld: kleuren van het land, de lucht per moment van de dag, bomen,
// de koker (schuur, piramide, ...) en het decor langs de piste. De pistes zelf staan in <wereld>pistes.js, wat er op de baan rondloopt in dieren.js.
// track.js zet W.wereld = WERELDEN[mood]; toverdecor.js geeft de bouw hieraan door. Hier geen import van Three.js: dit bestand draait ook in de Node-tests.
import { modellen } from './dieren3d.js';

const mix = (a, b, f) => a + (b - a) * f;

// ---------- lucht ----------
// L: haze, mist (dichtheid), hor/mid/zen (lucht van horizon tot boven), warm (gloed aan de kant van de zon), pano (tint van de Alpen, of null),
// berg [soort 1..3, ver, dicht, kleur], zon, zonK, hemi, grond, hemiK, wolk
export function wereldLucht({ THREE, sky, scene, HAZE, sun, hemi, richting, sunDir }, L) {
  const u = sky.material.uniforms, c = (h) => new THREE.Color(h);
  if (L.haze != null) { HAZE.setHex(L.haze); scene.fog.color.copy(HAZE); } if (L.mist) scene.fog.density = L.mist;
  if (L.hor != null) u.cHor.value = c(L.hor); if (L.mid != null) u.cMid.value.setHex(L.mid); if (L.zen != null) u.cZen.value.setHex(L.zen); if (L.warm != null) u.uWarm.value = L.warm; if (L.wolk != null) u.uCloud.value = L.wolk;
  if (L.pano) u.uPanoTint.value.setRGB(...L.pano);
  if (L.berg) { const [soort, ver, dicht, berg] = L.berg; u.uWorld.value = soort; u.uLmAz.value = richting - 0.12; u.cVer.value.setHex(ver); u.cDicht.value.setHex(dicht); if (berg != null) u.cBerg.value.setHex(berg); }
  if (L.zon != null) sun.color.setHex(L.zon); if (L.zonK) sun.intensity *= L.zonK; if (L.hemi != null) hemi.color.setHex(L.hemi); if (L.grond != null) hemi.groundColor.setHex(L.grond); if (L.hemiK) hemi.intensity *= L.hemiK;
}

// ---------- hulpjes voor het decor ----------
// hekken, huizen, dieren in de wei: alles als één geïnstantieerde mesh per vorm. lijst = [x, y, z, draai, schaal, kleur]
const zetten = (THREE, scene, geo, mat, lijst, schaduw = true) => {
  if (!lijst.length) return null; const im = new THREE.InstancedMesh(geo, mat, lijst.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  lijst.forEach(([x, y, z, ry = 0, sc = 1, kl], i) => { Q.setFromAxisAngle(Y, ry); M.compose(V.set(x, y, z), Q, Array.isArray(sc) ? S.set(...sc) : S.setScalar(sc)); im.setMatrixAt(i, M); if (kl != null) im.setColorAt(i, c.setHex(kl)); });
  im.castShadow = schaduw; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); return im;
};
const toeval = (zaad) => { let q = zaad; return () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; };
// plekken in het land naast de piste: om de `stap` meter, `van` tot `tot` meter buiten de rand. Geeft [x, y, z, richting van de piste, kant, s].
function land({ W, F, grond }, { stap, van, tot, zaad, los = 0.6 }) {
  const P = W.main, r = toeval(zaad), uit = [];
  for (let s = 40; s < W.sFinish + 40; s += stap * (1 - los / 2 + r() * los)) {
    const kant = r() < 0.5 ? -1 : 1, w = van + r() * (tot - van); P.at(Math.min(s, P.len - 1), F); if ((kant < 0 ? F.eL : F.eR) === 1) continue;
    const d = kant < 0 ? F.wl - w : F.wr + w, x = F.x + Math.cos(F.th) * d, z = F.z + Math.sin(F.th) * d, g = grond(x, z); if (g.e < van * 0.7 || g.cliff > 0.02) continue;   // niet op een andere lus van de piste of boven een afgrond
    uit.push([x, g.h, z, F.th, kant, s, r()]);
  }
  return uit;
}
// een hek langs de piste: palen om de 5 m met twee latten ertussen
function hek({ THREE, W, scene, F, bankY }, { hout, sneeuw, over = () => false }) {
  const P = W.main, palen = [], latten = [], M = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3();
  for (const kant of [-1, 1]) {
    let vorig = null;
    for (let s = 4; s < P.len - 4; s += 5) {
      P.at(s, F); const dicht = (kant < 0 ? F.eL : F.eR) !== 0 || over(s) || (s > W.sA - 110 && s < W.sB + 110 && kant < 0) || (W.gaps || []).some((g) => s > g.s0 - 8 && s < g.s1 + 8) || (W.tunnels || []).some((z) => z.path === 0 && s > z.s0 - 8 && s < z.s1 + 8);
      if (dicht) { vorig = null; continue; } const rand = kant < 0 ? F.wl : F.wr, d = rand + kant * 1.7, p = [F.x + Math.cos(F.th) * d, F.y + bankY(F, rand), F.z + Math.sin(F.th) * d];
      palen.push([p[0], p[1] - 0.4, p[2], -F.th]); if (vorig) latten.push([vorig, p]); vorig = p;
    }
  }
  const pg = new THREE.BoxGeometry(0.18, 1.7, 0.18); pg.translate(0, 0.85, 0); zetten(THREE, scene, pg, new THREE.MeshLambertMaterial({ color: hout }), palen);
  const lg = new THREE.BoxGeometry(1, 0.14, 0.07), im = new THREE.InstancedMesh(lg, new THREE.MeshLambertMaterial({ color: sneeuw }), latten.length * 2);
  latten.forEach(([a, b], i) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz); E.set(0, -Math.atan2(dz, dx), Math.asin(dy / L)); Q.setFromEuler(E); [0.55, 1.0].forEach((h, k) => im.setMatrixAt(i * 2 + k, M.compose(V.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + h, (a[2] + b[2]) / 2), Q, S.set(L, 1, 1)))); });
  im.castShadow = true; im.frustumCulled = false; scene.add(im);
}

// planken met kieren waar het licht door valt: de binnenkant van een schuur
const planken = (g, w, h) => { const r = toeval(5); for (let i = 0; i < 16; i++) { const k = 0.78 + r() * 0.35; g.fillStyle = `rgb(${134 * k | 0},${82 * k | 0},${42 * k | 0})`; g.fillRect(i * w / 16, 0, w / 16 + 1, h); g.fillStyle = 'rgba(40,20,8,0.75)'; g.fillRect(i * w / 16, 0, 3, h); if (r() < 0.3) { g.fillStyle = 'rgba(255,226,150,0.9)'; g.fillRect(i * w / 16 + 1, h * r() * 0.6, 2, h * 0.35); } g.fillStyle = 'rgba(60,30,12,0.5)'; g.fillRect(i * w / 16, h * r(), w / 16, 3); } };

export const WERELDEN = {
  woestijn: { kl: {}, lucht: { dag: {} } },
  // ------------------------------------------------------------------------------------------- Boerenberg
  boer: {
    kl: { snow: 0x93c95c, snowLo: 0x6fae45, under: 0x5b8f3c, rock: 0x7a7468, rock2: 0x948d7e, forest: 0x3f7a35, forestFar: 0x4b8a3e, field: 0xa5d468 },
    los: [0xf6faff, 0xdbe7f6],
    koker: { vorm: 'schuur', buiten: 0xb8322a, binnen: 0xffffff, rand: 0xfff6ea, licht: 0x4a2a14, teken: planken },
    lucht: {
      dag: { haze: 0xcfe6f5, hor: 0xd9f0ff, mid: 0x6db8f2, zen: 0x2470d0, warm: 0.45, pano: [0.98, 1.06, 1.02], zon: 0xfff2d6, zonK: 1.05, hemi: 0xcfe6ff, grond: 0x9cc46a, wolk: 1 },
      ochtend: { haze: 0xf3dccb, mist: 0.0006, hor: 0xffd9b0, mid: 0xb9d3f2, zen: 0x5f97e0, warm: 1, pano: [1.12, 0.96, 0.9], zon: 0xffdcae, hemi: 0xe6dcff, grond: 0xa9c27a, wolk: 1 },
      avond: { haze: 0xf2b48c, mist: 0.0004, hor: 0xff9a4a, mid: 0xe0709a, zen: 0x4a3aa0, warm: 1.3, pano: [1.12, 0.76, 0.68], zon: 0xffc08a, zonK: 1.0, hemi: 0xe9d0e6, grond: 0x9a8a6a, wolk: 1 },
      nacht: { haze: 0x18263f, mist: 0.0026, mid: 0x10204a, zen: 0x050a1c, pano: [0.1, 0.13, 0.22], hemi: 0x8aa2e0, grond: 0x3a5a34, hemiK: 1.5, zon: 0xb8ccff, zonK: 1.3 },
    },
    // appelboom: een ronde kruin met rode appels
    boom: (THREE, { limb, partsGeo, rng }) => (seed) => {
      const r = rng(seed), parts = [], bast = (y, ny) => { const k = 0.8 + 0.3 * ny; return [0.3 * k, 0.19 * k, 0.11 * k]; };
      parts.push([limb(0, -0.5, 0, 0.1, 4.4, 0, 0.5, 0.32), bast]); for (let k = 0; k < 3; k++) { const a = k * 2.1 + r(); parts.push([limb(0.1, 3.6, 0, Math.cos(a) * 1.9, 6, Math.sin(a) * 1.9, 0.24, 0.12), bast]); }
      const kruin = [[0, 8.4, 0, 2.7], [1.9, 6.8, 0.5, 2.1], [-1.7, 6.9, 0.9, 2.1], [0.2, 6.7, -1.9, 2.1], [-0.3, 6.6, 1.9, 1.9]];
      for (const [x, y, z, R] of kruin) { const g = new THREE.IcosahedronGeometry(R, 1); g.scale(1, 0.86, 1); g.translate(x, y, z); const t = 0.85 + r() * 0.35; parts.push([g, (yy, ny) => { const k = (0.5 + 0.55 * (ny * 0.5 + 0.5)) * t; return [0.24 * k, 0.56 * k, 0.12 * k]; }]); }
      for (let i = 0; i < 15; i++) { const [x, y, z, R] = kruin[i % 5], a = r() * 6.283, b = -0.5 + r() * 1.1, g = new THREE.IcosahedronGeometry(0.27, 0); g.translate(x + Math.cos(a) * Math.cos(b) * R, y + Math.sin(b) * R * 0.86, z + Math.sin(a) * Math.cos(b) * R); parts.push([g, () => [0.95, 0.09, 0.06]]); }
      return partsGeo(parts);
    },
    decor(D) {
      const { THREE, W, scene, lam, zet, F, tikken } = D, M = modellen(THREE), vk = new THREE.MeshLambertMaterial({ vertexColors: true }), wei = land(D, { stap: 17, van: 9, tot: 30, zaad: 41 });
      const mais = (s) => (W.mais || []).some((z) => s > z.s0 - 3 && s < z.s1 + 3);
      hek(D, { hout: 0x6b4526, sneeuw: 0x9a6a3c, over: mais });
      // in de wei: koeien, schapen en hooibalen
      const soort = (a, b) => wei.filter((q) => !mais(q[5]) && q[6] >= a && q[6] < b).map((q) => [q[0], q[1] - 0.05, q[2], q[6] * 40, 1]);
      zetten(THREE, scene, M.koe(), vk, soort(0, 0.34)); zetten(THREE, scene, M.schaap(), vk, soort(0.34, 0.62)); zetten(THREE, scene, M.baal(), vk, soort(0.62, 1));
      // rode schuren met een wit kruis op de deur, en een silo ernaast
      const l = M.lijm, muur = 0xb8322a, wit = 0xfff6ea, dak = new THREE.CylinderGeometry(4.9, 4.9, 12.4, 3, 1); dak.rotateX(Math.PI / 2); dak.scale(1, 0.62, 1); dak.rotateY(Math.PI / 2); dak.translate(0, 6.9, 0);
      const schuur = l([[M.doos(12, 6, 7.6, 0, 3, 0), muur], [dak, 0x4a4f5c], [M.doos(3, 3.8, 0.12, 0, 1.9, 3.84), 0x8c241e], [M.doos(3.3, 0.24, 0.16, 0, 3.86, 3.86), wit], ...[-1, 1].flatMap((k) => [[M.doos(0.24, 3.9, 0.16, k * 1.55, 1.95, 3.86), wit], [M.doos(0.2, 4.7, 0.16, 0, 1.9, 3.92, 0, 0, k * 0.67), wit], [M.doos(1.3, 1.3, 0.14, k * 4, 3.2, 3.84), 0xffd98a]]),
        [M.rol(1.9, 10, 9, 5, -0.5, 0, 0, 0, 1.9, 16), 0xc9d3de], [M.bol(1.95, 9, 10, -0.5, 1, 0.7, 1), 0xe5352b]]);
      const erf = land(D, { stap: 210, van: 19, tot: 26, zaad: 7, los: 0.3 });
      zetten(THREE, scene, schuur, vk, erf.map((q) => [q[0], q[1] - 0.6, q[2], -q[3] + (q[4] > 0 ? -Math.PI / 2 : Math.PI / 2) + 0.3 * (q[6] - 0.5), 1.05]));
      // maïs: rijen hoge stengels aan beide kanten van de doolhofstukken
      const stengel = M.maisrand(), rij = []; const r = toeval(99);
      for (const z of W.mais || []) for (let s = z.s0; s < z.s1; s += 1.5) for (const k of [-1, 1]) for (const w of [0.9, 2.5, 4.3]) { W.main.at(s + r(), F); const d = (k < 0 ? F.wl : F.wr) + k * (w + r() * 0.8); rij.push([F.x + Math.cos(F.th) * d, F.y + D.bankY(F, k < 0 ? F.wl : F.wr) - 0.2, F.z + Math.sin(F.th) * d, r() * 6.3, 0.95 + r() * 0.35]); }
      zetten(THREE, scene, stengel, vk, rij, false);
      // boerenpoorten over de piste: twee palen, een balk en een bord met een koeienkop
      for (const s of W.torii) { W.main.at(s, F); const w = F.wr - F.wl + 2.6, g = new THREE.Group(), hout = lam(0x7a5230); for (const k of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 7, 8), hout); p.position.set(k * w / 2, 3.2, 0); g.add(p); } const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, w + 1.6, 8), hout); b.rotation.z = Math.PI / 2; b.position.y = 6.4; const bord = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.7, 0.2), new THREE.MeshLambertMaterial({ color: 0xfff6ea, emissive: 0xfff6ea, emissiveIntensity: 0.35 })); bord.position.set(0, 5.5, 0.1); g.add(b, bord);
        const kop = new THREE.Mesh(M.lijm([[M.bol(0.5, 0, 0, 0, 1, 1.15, 0.4), 0xfbf7f0], [M.bol(0.36, 0, -0.4, 0.14, 1.1, 0.7, 0.4), 0xf4a9a8], [M.bol(0.2, 0.28, 0.24, 0.12, 1, 1, 0.5), 0x2b2320], ...[-1, 1].flatMap((k) => [[M.bol(0.2, k * 0.62, 0.22, 0, 1.3, 0.6, 0.4), 0x2b2320], [M.bol(0.06, k * 0.2, 0.06, 0.2), 0x15161a], [M.kegel(0.09, 0.3, k * 0.28, 0.68, 0, 0, 0, -k * 0.4), 0xf2e6c8]])]), vk); kop.position.set(0, 5.5, 0.28); g.add(kop); zet(g, s, (F.wl + F.wr) / 2); }
      // de windmolen aan de finish draait
      const mol = new THREE.Group(), romp = new THREE.Mesh(M.lijm([[M.rol(3.4, 13, 0, 6.5, 0, 0, 0, 0, 2.2, 10), 0xfff6ea], [M.kegel(2.7, 3, 0, 14.4, 0, 0, 0, 0, 10), 0xb8322a], [M.doos(1.5, 2.6, 0.3, 0, 1.3, 3.2), 0x7a5230], ...[5, 9].map((y) => [M.doos(1, 1.2, 0.3, 0, y, 3.05 - y * 0.09), 0x5fa8e0])]), vk), wiek = new THREE.Group();
      for (let k = 0; k < 4; k++) { const a = new THREE.Mesh(M.lijm([[M.doos(0.28, 8.4, 0.2, 0, 4.2, 0), 0x7a5230], [M.doos(1.6, 6.4, 0.08, 0.85, 5, 0), 0xfffdf6]]), vk); a.rotation.z = k * Math.PI / 2; wiek.add(a); }
      wiek.position.set(0, 13, 3.2); mol.add(romp, wiek); W.main.at(W.sFinish + 30, F); zet(mol, W.sFinish + 30, F.wr + 14, -1); tikken.push((t) => { wiek.rotation.z = t * 0.7; });
    },
  },
};
