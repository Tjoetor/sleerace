// De modellen van expeditie 5 en 6 (25 dec): De Schat van Kapitein IJsbaard en Het Spook van de Kermis. ding3d.js neemt ze op bij de andere, met dezelfde afspraken:
// een figuur kijkt naar +x met de onderkant op y = 0 (maten in meter), wat je opraapt zit rond zijn midden en is ± 1,2 m breed, en de lading op je slee staat rond (0, 0.5, 0.68).
import { vormhulp } from './vormhulp.js';
const PI = Math.PI, wit = 0xffffff, zwart = 0x16181d, goud = 0xffc21a, laken = 0xf7f8ff;
const lathe = (THREE, p, n = 20) => new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), n);
// een laken over een bol hoofd: rond bovenaan, onderaan wijder en met golven. r = straal, h = hoogte van de zoom onder het hoofd, golf = hoe diep de plooien zijn
function doek(THREE, r, h, wijd = 1.35, golven = 7, golf = 0.1, n = 42, m = 16) {
  const g = new THREE.CylinderGeometry(1, 1, 1, n, m, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i)), u = 0.5 - p.getY(i), k = u * (h + r * PI / 2), top = r * PI / 2;   // u: 0 = kruin, 1 = zoom
    const R = k < top ? r * Math.sin(k / r) : r * (1 + (wijd - 1) * ((k - top) / h) ** 1.3), y = k < top ? r * Math.cos(k / r) : -(k - top), z = k < top ? 0 : ((k - top) / h) ** 1.5;
    p.setXYZ(i, Math.cos(a) * (R + golf * z * Math.sin(a * golven)), y - 0.07 * z * Math.cos(a * golven), Math.sin(a) * (R + golf * z * Math.sin(a * golven)));
  }
  g.computeVertexNormals(); return g;
}

export const VERSIES7B = { lakenspook: 3, lorre: 2, boefspook: 4 };
export const WISSEL7B = { lorre: (q, t) => Math.floor(t * (q.v > 3 ? 9 : 5)) % 2, boefspook: (q) => Math.min(3, q.vang) };
export function stap7b(THREE, M) {
  const { lijm, zet, bol, doos, rol, kegel } = M, { twee, ring, slurf, plaat, ei, oog } = vormhulp(THREE, M);
  return {
    // een houten ton: de bolle duigen, twee ijzeren banden, en bovenaan steekt een vissenstaart uit (er zit alleen vis in)
    visvat: () => {
      const duig = (x, y, z) => { const n = Math.floor((Math.atan2(z, x) + PI) / (2 * PI) * 14); return n % 2 ? 0xb9763a : 0xa56530; };
      return lijm([[zet(lathe(THREE, [[0, 0], [0.42, 0], [0.5, 0.22], [0.545, 0.52], [0.545, 0.68], [0.5, 0.98], [0.43, 1.2], [0.37, 1.2], [0.37, 1.08], [0, 1.08]], 28), 0, 0, 0), (x, y, z) => (y > 1.05 && Math.hypot(x, z) < 0.4 ? 0x9fd8f0 : duig(x, y, z))], ...[[0.535, 0.36], [0.535, 0.84], [0.445, 1.13]].map(([r, y]) => [rol(r, 0.085, 0, y, 0, 0, 0, 0, r, 28), 0x5a6472]),
        ...slurf([[0.02, 1.02, 0, 0.2], [0.05, 1.3, 0.02, 0.15], [0.02, 1.52, 0.03, 0.09]], [0x3f9fe0, 0x5ab8f0]), [plaat([[0, 0], [0.36, 0.44], [0.12, 0.34], [0, 0.42], [-0.12, 0.34], [-0.36, 0.44]], 0.05, 0.02, 1.5, 0.03, 0, 0.5, 0.08), 0x2f86d0],
        ...[[0.2, 1.24, 0.16], [-0.22, 1.32, 0.1], [0.12, 1.42, -0.26]].map(([x, y, z], i) => [bol(0.05 - i * 0.008, x, y, z, 1, 1.25, 1, 7), 0xd8f4ff])]);
    },
    // een laken met twee gaten: het spookje dat overal opduikt. Drie gezichten: BOE, verbaasd en slaperig
    lakenspook: (v = 0) => {
      const k = [laken, 0xe4fff2, 0xffe9fa][v % 3], w = [[zet(doek(THREE, 0.5, 0.98), 0, 1.3, 0), k]];
      // armpjes in de lucht, onder het laken
      w.push(...twee((s) => [...slurf([[0.05, 1.12, s * 0.42, 0.17], [0.16, 1.4, s * 0.72, 0.13], [0.2, 1.62, s * 0.8, 0.1]], k)]));
      if (v === 2) w.push(...twee((s) => [[ring(0.09, 0.026, 0.475, 1.42, s * 0.17, 0, PI / 2, 0, 14, PI, 6), zwart]]), [ei(0.5, 1.14, 0, 0.05, 0.07, 0.07, 12), zwart]);
      else w.push(...twee((s) => [[ei(0.455, 1.44, s * 0.17, 0.05, v ? 0.12 : 0.15, 0.085, 14), zwart], [bol(0.03, 0.5, 1.5, s * 0.15, 1, 1, 1, 6), wit]]), [ei(0.49, 1.13, 0, 0.05, v ? 0.08 : 0.16, v ? 0.08 : 0.13, 14), zwart], ...(v ? [] : [[ei(0.515, 1.05, 0, 0.04, 0.07, 0.08, 10), 0xff6a8a]]));
      w.push(...twee((s) => [[ei(0.45, 1.24, s * 0.29, 0.03, 0.045, 0.07, 10), 0xffa8c0]])); return lijm(w);
    },
    // Lorre, de papegaai van de kapitein: hij vliegt voor je uit met de gouden sleutel in zijn poten, en kijkt achterom. v = de stand van zijn vleugels
    lorre: (v = 0) => {
      const r = 0xe5253a, b = 0x2470e0, g = 0xffd02a, y0 = 1.5, sla = v ? -0.62 : 0.72, w = [[ei(0, y0, 0, 0.62, 0.36, 0.36, 20, 0.2), r], [ei(0.16, y0 - 0.13, 0, 0.42, 0.24, 0.27, 16, 0.2), 0xff7a3a], [bol(0.33, 0.44, y0 + 0.42, 0, 1, 1, 0.98, 20), r]];
      // de kop is naar jou gedraaid: twee witte wangen, een ooglapje en een dikke snavel
      w.push(...twee((s) => [[ei(0.24, y0 + 0.45, s * 0.16, 0.13, 0.17, 0.12, 14), wit]]), [bol(0.075, 0.13, y0 + 0.5, 0.17, 0.6, 1.1, 1, 12), wit], [bol(0.05, 0.095, y0 + 0.5, 0.165, 0.6, 1.1, 1, 9), zwart], [bol(0.017, 0.07, y0 + 0.525, 0.155, 1, 1, 1, 5), wit], [ei(0.12, y0 + 0.5, -0.17, 0.05, 0.1, 0.1, 12), zwart], [zet(new THREE.TorusGeometry(0.325, 0.022, 6, 26), 0.44, y0 + 0.52, 0, 0.42, PI / 2 - 0.1, 0), zwart],
        [zet(new THREE.SphereGeometry(0.17, 14, 10), 0.1, y0 + 0.34, 0, 0, 0, 0, 0.95, 0.85, 0.72), 0x2a2620], [kegel(0.1, 0.24, -0.04, y0 + 0.24, 0, 0, 0, PI - 0.35, 9), 0x2a2620]);
      // een rode kapiteinsdoek met witte stippen en een knoop
      w.push([zet(new THREE.SphereGeometry(0.35, 22, 10, 0, 2 * PI, 0, PI * 0.42), 0.45, y0 + 0.47, 0, 0, 0, -0.12), (x, y, z) => (Math.sin(x * 26) * Math.sin(z * 26) * Math.sin(y * 24) > 0.42 ? wit : 0x1f2a5a)], [bol(0.08, 0.76, y0 + 0.6, 0.05, 1, 1, 1, 8), 0x1f2a5a], ...twee((s) => [[plaat([[0, 0], [0.3, 0.07], [0.27, -0.1]], 0.03, 0.78, y0 + 0.56, 0.05, s * 0.5, s * 0.35, -0.35), 0x1f2a5a]]));
      // vleugels: rood, geel en blauw, in drie rijen veren
      w.push(...twee((s) => [[0, r, 0.36, 0.62], [0.5, g, 0.3, 0.5], [0.86, b, 0.26, 0.52]].flatMap(([a, k, br, l]) => [-1, 0, 1].map((i) => { const q = new THREE.SphereGeometry(0.5, 12, 8); q.scale(br * 0.95, 0.09, l * 1.3); q.translate(i * br * 0.55 - a * 0.2, 0, 0.3 + a + (1 - Math.abs(i)) * 0.06); q.rotateY(-i * 0.16); q.scale(1, 1, s); q.rotateX(-s * sla); return [q.translate(0.06, y0 + 0.16, s * 0.2), k]; }))));
      // de staart: lange veren naar achteren
      w.push(...[-0.2, -0.07, 0.07, 0.2].map((z, i) => { const q = new THREE.SphereGeometry(0.5, 10, 8); q.scale(1.35, 0.08, 0.24); q.rotateZ(0.3); q.rotateY(z * 1.6); return [q.translate(-1.02, y0 - 0.3, z * 1.7), [b, r, g, b][i]]; }));
      // poten met de sleutel
      w.push(...twee((s) => [...slurf([[0.0, y0 - 0.3, s * 0.12, 0.05], [-0.06, y0 - 0.56, s * 0.1, 0.045]], 0x5a5648), [bol(0.08, -0.06, y0 - 0.62, s * 0.1, 1.3, 0.7, 1, 8), 0x5a5648]]), [ring(0.2, 0.062, -0.42, y0 - 0.74, 0, 0, 0, 0, 22), 0xffd84a], [rol(0.055, 0.86, 0.2, y0 - 0.74, 0, 0, 0, PI / 2, 0.055, 10), 0xffd84a], ...[0.36, 0.56].map((x) => [doos(0.1, 0.24, 0.08, x, y0 - 0.88, 0), 0xffd84a]), [bol(0.075, -0.65, y0 - 0.74, 0, 1, 1, 1, 8), 0xffe88a]);
      return lijm(w).translate(0, -0.55, 0).scale(1.45, 1.45, 1.45);   // groter dan echt: anders is hij in de verte maar een stipje
    },
    // het spook van de kermis. Elke keer dat je het pakt, schuift het laken wat hoger: eerst zie je niets (0), dan schoenen (1), dan een gestreepte broek (2), en op het laatst een krulsnor en een hoge hoed (3).
    // Het loopt van je weg en kijkt achterom, naar jou
    boefspook: (v = 0) => {
      const zoom = [1.62, 1.2, 0.78, 0.5][v], y = 1.95, w = [[zet(doek(THREE, 0.56, zoom, v > 2 ? 1.25 : 1.42, 8, 0.12, 48, 18), 0, y, 0), laken]];
      w.push(...twee((s) => [...slurf([[0, y - 0.18, s * 0.46, 0.2], [-0.12, y + 0.16, s * 0.86, 0.15], [-0.18, y + 0.44, s * 0.96, 0.11]], laken)]), ...twee((s) => [[ei(-0.505, y + 0.12, s * 0.2, 0.06, 0.19, 0.11, 16), zwart], [bol(0.036, -0.565, y + 0.2, s * 0.17, 1, 1, 1, 7), wit]]));
      if (v < 3) w.push([ei(-0.55, y - 0.24, 0, 0.055, 0.17, 0.15, 16), zwart], [ei(-0.585, y - 0.32, 0, 0.04, 0.075, 0.09, 10), 0xff6a8a]);
      const been = v > 0, broek = (x, h, z) => (Math.floor((Math.atan2(z - Math.sign(z) * 0.24, x) + 9) * 2.6) % 2 ? wit : 0x2a2440);
      if (been) w.push(...twee((s) => [[zet(new THREE.CylinderGeometry(0.17, 0.13, 0.92, 16, 1), s * 0.16, 0.62, s * 0.24, 0, 0, s * 0.3), broek], [zet(new THREE.CapsuleGeometry(0.13, 0.24, 5, 12), 0.08 + s * 0.3, 0.13, s * 0.24, 0, 0, PI / 2, 1, 1, 1.05), zwart], [bol(0.12, s * 0.3 - 0.02, 0.2, s * 0.24, 1.1, 0.85, 1, 11), wit]]));
      if (v > 1) w.push([ei(0, 1.12, 0, 0.36, 0.3, 0.42, 18), 0x2a2440], [ei(0, 1.42, 0, 0.42, 0.4, 0.47, 18), 0xd81f34], ...twee((s) => [[plaat([[0, 0], [0.24, 0.02], [0.2, -0.62], [0.06, -0.7]], 0.05, 0.24, 1.18, s * 0.2, 0, 0, 0), 0xd81f34]]));
      if (v > 2) w.push(...twee((s) => slurf([[-0.55, y - 0.2, s * 0.03, 0.055], [-0.56, y - 0.24, s * 0.17, 0.05], [-0.52, y - 0.22, s * 0.31, 0.04], [-0.47, y - 0.12, s * 0.39, 0.03], [-0.48, y - 0.02, s * 0.35, 0.022]], 0x221a22)), [bol(0.1, -0.6, y - 0.08, 0, 1.1, 0.95, 1, 12), 0xff9a86],
        [rol(0.62, 0.06, 0.04, y + 0.42, 0, 0, 0, -0.14, 0.62, 26), 0x1e1826], [rol(0.42, 0.66, 0.09, y + 0.76, 0, 0, 0, -0.14, 0.35, 24), 0x1e1826], [rol(0.375, 0.13, 0.055, y + 0.52, 0, 0, 0, -0.14, 0.37, 24), goud], ...slurf([[0.02, y + 0.54, 0.36, 0.035], [-0.02, y + 0.88, 0.46, 0.08], [-0.1, y + 1.18, 0.5, 0.085], [-0.24, y + 1.34, 0.52, 0.04]], 0xff5a9e));
      return lijm(w);
    },
  };
}

// ---- wat je opraapt
export const MAAT2 = { flespost: 1.45, luchtbel: 1.3, ticket: 1.45, peertje: 1.4 };
export const VONK2 = { flespost: [0x8affe0, 0xfff0c0, 0xffffff], luchtbel: [0xbff4ff, 0xffffff, 0x7ad8ff], ticket: [0xff6a9a, 0xffe04a, 0x6ac8ff], peertje: [0xffe04a, 0xfff6c0, 0xff8a4a], schatkist: [0xffd23a, 0xbff0ff, 0xffffff], taart: [0xff9ac8, 0xffffff, 0xe5253a] };
export function oprapen2(THREE, M) {
  const { zet, bol, doos, rol } = M, { twee, ring, plaat, ster, ei } = vormhulp(THREE, M);
  // een kaartje met happen eruit en een ster in het midden, van twee kanten te lezen
  const kaart = (k, l) => { const p = [], hap = (x, y, a0) => { for (let i = 0; i <= 5; i++) { const a = a0 + i / 5 * PI; p.push([x + Math.cos(a) * 0.12, y + Math.sin(a) * 0.12]); } }; p.push([-0.62, -0.36]); hap(0, -0.36, PI); p[p.length - 1] = [0.12, -0.36]; p.push([0.62, -0.36]); for (const y of [-0.12, 0.12]) p.push([0.62, y - 0.07], [0.54, y], [0.62, y + 0.07]); p.push([0.62, 0.36], [0.12, 0.36], [0.06, 0.26], [-0.06, 0.26], [-0.12, 0.36], [-0.62, 0.36]); for (const y of [0.12, -0.12]) p.push([-0.62, y + 0.07], [-0.54, y], [-0.62, y - 0.07]); return [[plaat([[-0.62, -0.36], [-0.12, -0.36], [-0.06, -0.26], [0.06, -0.26], [0.12, -0.36], ...p.slice(p.findIndex(([x, y]) => x === 0.62 && y === -0.36))], 0.1, 0, 0, 0), k], ...twee((s) => [[plaat(ster(0.22), 0.05, 0, 0, s * 0.06), l], ...[-0.4, 0.4].map((x) => [doos(0.035, 0.46, 0.03, x, 0, s * 0.075), l]), ...[-0.2, 0.2].flatMap((x) => [doos(0.14, 0.05, 0.03, x * 1.3, -0.24, s * 0.075)].map((g) => [g, l]))])]; };
  return {
    // flessenpost: een groene fles met een brief erin, een kurk erop en een rood lint
    flespost: [() => [[zet(lathe(THREE, [[0, -0.62], [0.27, -0.62], [0.33, -0.56], [0.33, 0.12], [0.28, 0.26], [0.13, 0.4], [0.115, 0.6], [0.15, 0.61], [0.15, 0.67], [0, 0.67]], 24), 0, 0, 0), (x, y) => (y > 0.36 ? 0x2fc49a : y < -0.5 ? 0x25a884 : 0x5fe8c0)], [rol(0.105, 0.2, 0, 0.74, 0, 0, 0, 0, 0.085, 14), 0xb9803f],
      // de brief schemert door het glas: een lichte rol met regels, en een zegel
      [zet(new THREE.CylinderGeometry(0.336, 0.336, 0.5, 26, 9, true), 0, -0.2, 0), (x, y, z) => (Math.abs(((y + 0.4) * 9) % 1 - 0.5) < 0.17 && Math.abs(Math.sin(Math.atan2(z, x) * 2)) > 0.28 && y > -0.38 && y < 0 ? 0x9a7a4a : 0xfff3d2)], [ring(0.337, 0.035, 0, -0.2, 0, PI / 2, 0, 0, 26), 0xe5253a], ...twee((s) => [[bol(0.09, 0, -0.2, s * 0.35, 1, 1, 0.5, 10), 0xe5253a]]), [zet(new THREE.CapsuleGeometry(0.028, 0.34, 4, 8), 0.2, -0.05, 0.27, 0, 0, 0), wit]].map(([g, k]) => { const c = typeof k === 'function' ? k : null; if (!c) return [g.rotateZ(-0.32), k]; const co = Math.cos(0.32), si = Math.sin(0.32); return [g.rotateZ(-0.32), (x, y, z) => c(x * co - y * si, x * si + y * co, z)]; })],
    // een luchtbel met een glans, en twee kleine ernaast: in de walvis heb je lucht nodig
    luchtbel: [() => [[bol(0.5, -0.05, -0.02, 0, 1, 1, 1, 34), (x, y) => (y > 0.3 ? 0xe2faff : y > 0.1 ? 0xc0f0ff : y > -0.16 ? 0x9ce4fd : 0x7ad4f7)], ...twee((s) => [[ei(0.0, 0.2, s * 0.41, 0.15, 0.09, 0.06, 14, 0.5), wit], [bol(0.045, -0.2, 0.06, s * 0.45, 1, 1, 0.6, 8), wit]]), [bol(0.19, 0.5, 0.36, 0.06, 1, 1, 1, 16), (x, y) => (y > 0.42 ? 0xe2faff : 0xa8e8ff)], [bol(0.12, 0.42, -0.46, -0.1, 1, 1, 1, 13), 0xc8f2ff]]],
    ticket: [[0xff4a7e, 0xfff3c0], [0x35a8f5, 0xffffff], [0xffc928, 0xd8242f]].map(([k, l]) => () => kaart(k, l)),
    // een gloeipeer van het reuzenrad, in drie kleuren
    peertje: [[0xffe24a, 0xfffbd0], [0xff6a5a, 0xffd0c0], [0x5ae08a, 0xd8ffe0]].map(([k, l]) => () => [[bol(0.43, 0, 0.2, 0, 1, 1, 1, 30), k], [zet(lathe(THREE, [[0.4, 0.05], [0.33, -0.09], [0.24, -0.22], [0.195, -0.36], [0, -0.36]], 30), 0, 0, 0), k], ...twee((s) => [[ei(0.03, 0.38, s * 0.365, 0.13, 0.085, 0.05, 14, 0.5), l], [bol(0.04, -0.15, 0.25, s * 0.385, 1, 1, 0.6, 8), l]]), ...[0, 1, 2].map((i) => [rol(0.2 - i * 0.012, 0.085, 0, -0.38 - i * 0.095, 0, 0, 0, 0.07, 0.2 - i * 0.012, 18), i % 2 ? 0x8a94a2 : 0xc3ccd8]), [bol(0.12, 0, -0.65, 0, 1, 0.6, 1, 10), zwart]]),
  };
}

// ---- achter op je slee
export function lading2(THREE, M) {
  const { zet, bol, doos, rol, kegel } = M, { twee, ring, slurf, ster, plaat } = vormhulp(THREE, M);
  return {
    // de kist van Kapitein IJsbaard: hout met gouden banden, het deksel op een kier, en overal ijspegels (nu weet je nog niet waarom)
    schatkist: () => { const b = 0x8a4f26, y = 0.27, z = 0.68, l = [[doos(0.74, 0.34, 0.46, 0, y + 0.17, z), b]];
      for (let i = 0; i < 9; i++) { const a = i / 9 * PI, q = new THREE.BoxGeometry(0.76, 0.05, 0.092); q.translate(0, 0.235, 0); q.rotateX(PI / 2 - a - PI / 18); q.rotateX(-0.24); l.push([q.translate(0, y + 0.395, z), i % 2 ? 0x9a5a2c : 0x85491f]); }
      l.push([doos(0.7, 0.05, 0.4, 0, y + 0.365, z), 0xbff4ff], ...[-0.3, 0, 0.3].flatMap((x) => [[doos(0.075, 0.36, 0.49, x, y + 0.17, z), goud], [zet(new THREE.CylinderGeometry(0.268, 0.268, 0.075, 18, 1, false, 0, PI), x, y + 0.4, z, 0.24, 0, PI / 2), goud]]), [doos(0.17, 0.2, 0.05, 0, y + 0.3, z + 0.245), 0xffe07a], [bol(0.035, 0, y + 0.32, z + 0.275, 1, 1, 0.5, 9), zwart], [doos(0.025, 0.07, 0.02, 0, y + 0.27, z + 0.272), zwart], ...twee((s) => [[ring(0.085, 0.022, s * 0.385, y + 0.2, z, 0, PI / 2), goud]]));
      // pegels aan het deksel en rijp op de hoeken
      l.push(...[-0.34, -0.22, -0.13, 0.13, 0.21, 0.35].map((x, i) => [kegel(0.028, 0.13 + (i % 3) * 0.05, x, y + 0.31 - (i % 3) * 0.025, z + 0.25, PI, 0, 0, 7), 0xc8f4ff]), ...twee((s) => [[bol(0.075, s * 0.35, y + 0.02, z + 0.22, 1.2, 0.6, 1, 9), 0xeefbff], [bol(0.06, s * 0.33, y + 0.42, z + 0.2, 1.3, 0.6, 1, 9), 0xeefbff]])); void ster; void plaat; return l; },
    // de feesttaart: drie lagen, slagroom, kersen en één kaarsje
    taart: () => { const z = 0.68, l = [[rol(0.42, 0.035, 0, 0.27, z, 0, 0, 0, 0.42, 26), 0xdfe6f0]];
      [[0.355, 0.2, 0.385, 0xff9ac8, 0xfff4fa], [0.265, 0.18, 0.575, 0xfff1d8, 0xff7ab4], [0.175, 0.16, 0.745, 0x9ae8d0, 0xffffff]].forEach(([r, h, y, k, room], i) => { l.push([rol(r, h, 0, y, z, 0, 0, 0, r, 28), k], [rol(r + 0.012, 0.045, 0, y + h / 2 - 0.005, z, 0, 0, 0, r + 0.012, 28), room]); const n = 14 - i * 3; for (let j = 0; j < n; j++) { const a = j / n * 2 * PI; l.push([bol(0.036, Math.cos(a) * r, y + h / 2 - 0.05 - (j % 3) * 0.022, z + Math.sin(a) * r, 1, 1.5, 1, 7), room]); if (i < 2 && j % 2) l.push([bol(0.043, Math.cos(a) * (r - 0.05), y + h / 2 + 0.05, z + Math.sin(a) * (r - 0.05), 1, 1, 1, 9), 0xe5253a]); } });
      l.push([rol(0.026, 0.2, 0, 0.93, z, 0, 0, 0, 0.026, 9), (x, y) => (Math.floor(y * 28) % 2 ? wit : 0x3a9af0)], [zet(new THREE.SphereGeometry(0.045, 10, 8), 0, 1.075, z, 0, 0, 0, 0.8, 1.6, 0.8), 0xffc21a], [bol(0.02, 0, 1.06, z, 1, 1.4, 1, 6), 0xfffbe0]); void slurf; return l; },
  };
}
