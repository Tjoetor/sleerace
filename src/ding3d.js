// De modellen van de expedities (expeditie.js): wat er op de baan ligt om op te rapen, wat er rondloopt, en wat er achter op je slee staat.
// Zelfde afspraken als in dieren3d.js: een figuur kijkt naar +x met de onderkant op y = 0, maten in meter. Wat je opraapt, zit rond zijn midden en is ± 1,2 m breed.
import { vormhulp } from './vormhulp.js';
const PI = Math.PI, wit = 0xffffff, zwart = 0x16181d, goud = 0xffc21a;

// ---- soorten op de baan (dieren3d.js)
export const VERSIES7 = { sneeuwman: 3 };
export function stap7(THREE, M) {
  const { lijm, zet, bol, doos, rol, kegel, viervoeter } = M, { twee, ring, slurf } = vormhulp(THREE, M);
  // de lampjes in het gewei: apart, want die geven licht (erbij7)
  const lamp = (s) => [[0.9, 2.28, 0.2], [0.8, 2.6, 0.4], [1.17, 2.66, 0.33], [0.99, 3.08, 0.56], [0.52, 3.0, 0.63], [1.08, 2.92, 0.74]].map(([x, y, z], i) => [bol(0.088, x, y, s * z, 1, 1.25, 1, 8), [0xff3b4a, 0xffe03a, 0x4aff7a, 0x4ad0ff, 0xff6ae0, 0xffa03a][(i + (s > 0 ? 0 : 3)) % 6]]);
  return {
    // een sneeuwman van de Sneeuwheks: scheve paarse punthoed, boze wenkbrauwen, een tandenlach en takken in de lucht
    sneeuwman: (v = 0) => {
      const das = [0x3ad06a, 0xff8a1f, 0x39c6f0][v % 3], sneeuw = (x, y, z) => (Math.sin(x * 9 + z * 5) * Math.sin(y * 8) > 0.6 ? 0xe2effb : 0xfdfeff), w = [[bol(0.62, 0, 0.52, 0, 1, 0.92, 1, 16), sneeuw], [bol(0.46, 0, 1.24, 0, 1, 0.95, 1, 16), sneeuw], [bol(0.36, 0.02, 1.84, 0, 1, 0.97, 1, 16), sneeuw],
        [kegel(0.075, 0.42, 0.54, 1.82, 0, 0, 0, -1.62, 8), 0xff8a1f], [ring(0.33, 0.085, 0, 1.56, 0, PI / 2), das], [doos(0.09, 0.42, 0.17, 0.36, 1.34, 0.16, 0.12, 0, 0.1), das], ...[1.06, 1.3].map((y, i) => [bol(0.05, 0.455 - i * 0.02, y, 0, 0.6, 1, 1, 7), zwart])];
      w.push(...twee((s) => [[bol(0.062, 0.33, 1.95, s * 0.14, 0.7, 1.1, 1, 8), zwart], [bol(0.02, 0.375, 1.975, s * 0.13, 1, 1, 1, 6), wit], [zet(new THREE.CapsuleGeometry(0.024, 0.13, 3, 6), 0.355, 2.045, s * 0.13, PI / 2 - s * 0.6), zwart],
        ...slurf([[0, 1.3, s * 0.4, 0.035], [0.08, 1.52, s * 0.72, 0.03], [0.06, 1.86, s * 0.88, 0.022]], 0x6a4526), ...slurf([[0.07, 1.62, s * 0.77, 0.022], [0.2, 1.8, s * 0.98, 0.014]], 0x6a4526), ...slurf([[0.07, 1.7, s * 0.8, 0.02], [-0.02, 1.92, s * 0.74, 0.013]], 0x6a4526)]));
      for (let i = -2; i < 3; i++) w.push([doos(0.03, 0.055, 0.05, 0.345 - Math.abs(i) * 0.012, 1.69 + Math.abs(i) * 0.022, i * 0.062), i % 2 ? zwart : 0x2a2d36]);
      w.push([rol(0.47, 0.05, -0.02, 2.13, 0, 0, 0, 0.12, 0.47, 20), 0x5a2aa8], [rol(0.3, 0.34, -0.04, 2.3, 0, 0, 0, 0.12, 0.2, 16), 0x6a35b8], [rol(0.305, 0.09, -0.03, 2.2, 0, 0, 0, 0.12, 0.285, 16), 0x8fe8ff], ...slurf([[-0.06, 2.45, 0, 0.2], [-0.12, 2.62, 0.02, 0.13], [-0.25, 2.74, 0.05, 0.07], [-0.4, 2.72, 0.08, 0.02]], 0x6a35b8));
      return lijm(w);
    },
    // het rendier met de kerstlichtjes in zijn gewei. Je ziet hem vooral van achteren: een witte staart, een rood dekje met bellen
    rinus: () => {
      const vacht = (x, y, z) => (y < 1.02 ? 0xe6c79a : Math.sin(x * 7 + z * 5) > 0.75 ? 0x8a5530 : 0x9c6338), huid = 0x8a5530, gewei = 0xf0d29a;
      return lijm(viervoeter({ r: 0.44, L: 0.82, h: 0.8, poot: 0.095, kr: 0.27, kx: 1.08, ky: 1.92, nek: 0.21, romp: vacht, huid, hoef: 0x2a2320, snuit: 0xf2dcb4, oor: 0.35, extra: [
        ...twee((s) => [...slurf([[0.96, 2.12, s * 0.1, 0.055], [0.88, 2.4, s * 0.29, 0.05], [0.8, 2.72, s * 0.48, 0.042], [0.98, 3.04, s * 0.54, 0.024]], gewei), ...slurf([[0.88, 2.4, s * 0.29, 0.04], [1.14, 2.62, s * 0.31, 0.022]], gewei), ...slurf([[0.8, 2.72, s * 0.48, 0.036], [0.55, 2.97, s * 0.61, 0.02]], gewei), ...slurf([[0.86, 2.84, s * 0.5, 0.03], [1.06, 2.88, s * 0.72, 0.018]], gewei),
          [doos(0.62, 0.5, 0.05, -0.08, 1.12, s * 0.45), 0xd8202a], [doos(0.66, 0.07, 0.06, -0.08, 0.87, s * 0.455), wit], ...[-0.3, -0.08, 0.14].map((x) => [bol(0.055, x, 0.8, s * 0.47, 1, 1, 1, 7), goud])]),
        [zet(new THREE.CylinderGeometry(0.47, 0.47, 0.6, 16, 1, false, PI / 2 - 1.25, 2.5), -0.08, 1.16, 0, 0, 0, PI / 2), 0xd8202a], [ring(0.3, 0.07, 0.72, 1.5, 0, 0, PI / 2, 0.55), 0xd8202a], ...[-0.18, 0, 0.18].map((z) => [bol(0.07, 0.93 - Math.abs(z) * 0.3, 1.33, z, 1, 1, 1, 8), goud]), [bol(0.15, -0.86, 1.5, 0, 0.8, 1.3, 1, 9), wit]] }));
    },
    rlamp: () => lijm(twee((s) => lamp(s))),
  };
}
export const erbij7 = (THREE, M) => ({ rinus: [['rlamp', () => M.rlamp(), () => new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false }), false]] });

// ---- wat je opraapt (muntBeeld in goud3d.js): per ding een of meer versies
export function oprapen(THREE, M) {
  const { zet, bol, doos, rol, kegel } = M, { twee, ring, slurf, plaat, ster } = vormhulp(THREE, M), lathe = (p, n = 18) => new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), n);
  const cadeau = (k, l) => [[doos(0.98, 0.78, 0.98, 0, -0.08, 0), k], [doos(1.08, 0.2, 1.08, 0, 0.34, 0), k], [doos(1.1, 1.0, 0.2, 0, -0.03, 0), l], [doos(0.2, 1.0, 1.1, 0, -0.03, 0), l], ...twee((s) => [[zet(new THREE.TorusGeometry(0.19, 0.07, 7, 14), 0, 0.6, s * 0.2, 0, PI / 2, 0, 1, 0.8, 1), l], [zet(new THREE.TorusGeometry(0.17, 0.065, 7, 14), s * 0.18, 0.58, 0, 0, 0, 0, 1, 0.8, 1), l]]), [bol(0.1, 0, 0.54, 0, 1, 1, 1, 8), l]];
  const D = {
    cadeau: [[0xe5253a, 0xffd23a], [0x14a85a, 0xffffff], [0x2f6fe8, 0xffe14a], [0x9a3ae0, 0x8ff0ff]].map(([k, l]) => () => cadeau(k, l)),
    klok: [() => [[zet(new THREE.CylinderGeometry(0.58, 0.58, 0.36, 26), 0, -0.06, 0, 0, 0, PI / 2), 0xe5253a], ...twee((s) => [[zet(new THREE.CylinderGeometry(0.47, 0.47, 0.03, 26), s * 0.185, -0.06, 0, 0, 0, PI / 2), 0xfffdf4], [ring(0.52, 0.07, s * 0.17, -0.06, 0, 0, PI / 2), goud], ...Array.from({ length: 12 }, (_, i) => { const a = i * PI / 6, r = 0.39; return [doos(0.03, i % 3 ? 0.05 : 0.1, i % 3 ? 0.03 : 0.05, s * 0.2, -0.06 + Math.cos(a) * r, Math.sin(a) * r, -a), zwart]; }),
      [zet(new THREE.BoxGeometry(0.04, 0.34, 0.06).translate(0, 0.15, 0), s * 0.215, -0.06, 0, s * -0.42), zwart], [zet(new THREE.BoxGeometry(0.04, 0.25, 0.075).translate(0, 0.11, 0), s * 0.215, -0.06, 0, s * 0.95), 0xe5253a], [bol(0.055, s * 0.22, -0.06, 0, 0.6, 1, 1, 8), goud], [zet(new THREE.SphereGeometry(0.24, 14, 8, 0, 2 * PI, 0, PI / 2), 0, 0.46, s * 0.33, s * 0.6), goud], [rol(0.05, 0.3, 0, -0.62, s * 0.36, s * -0.5), goud]]), [rol(0.03, 0.2, 0, 0.6, 0), zwart], [doos(0.09, 0.09, 0.26, 0, 0.7, 0), zwart]]],
    bel: [() => [[zet(lathe([[0, 0.42], [0.2, 0.42], [0.3, 0.32], [0.42, -0.1], [0.5, -0.42], [0.54, -0.44], [0.46, -0.44], [0.36, -0.1], [0, 0.3]]), 0, 0, 0), (x, y) => (y > 0.02 && y < 0.14 ? 0xe5352b : goud)], [bol(0.13, 0, -0.5, 0), 0x8a5a1a], [ring(0.16, 0.05, 0, 0.54, 0, 0, PI / 2), 0x6a4526], ...twee((s) => [[bol(0.1, s * 0.33, 0.08, 0, 0.5, 1, 1, 8), wit]])]],
    melk: [() => [[zet(lathe([[0, -0.6], [0.34, -0.6], [0.38, -0.54], [0.38, 0.05], [0.3, 0.2], [0.17, 0.36], [0.16, 0.5], [0.2, 0.52], [0.2, 0.58], [0, 0.58]], 20), 0, 0, 0), (x, y, z) => (y > 0.5 ? 0xe9f2ff : y < 0.0 && y > -0.42 && Math.sin(x * 11 + 1) * Math.sin(z * 11 + y * 9) > 0.28 ? 0x2b2b34 : wit)], [rol(0.2, 0.12, 0, 0.63, 0, 0, 0, 0, 0.19, 16), 0x2f8ae8], [zet(new THREE.TorusGeometry(0.385, 0.03, 6, 20), 0, 0.06, 0, PI / 2), 0x2f8ae8]]],
    kever: [() => [[bol(0.42, -0.05, 0, 0, 1.15, 0.62, 1, 16), (x, y, z) => (Math.abs(z) < 0.03 ? 0x8a5a10 : y > 0 ? goud : 0xc98a10)], [bol(0.24, 0.42, 0.02, 0, 1, 0.7, 1.15, 12), 0x1a8fd0], [bol(0.13, 0.62, 0.0, 0, 1, 0.8, 1, 9), goud], ...twee((s) => [[bol(0.05, 0.7, 0.07, s * 0.09, 1, 1, 1, 6), 0xff3a4a], ...slurf([[0.66, 0.05, s * 0.08, 0.03], [0.84, 0.2, s * 0.22, 0.02]], 0xc98a10), ...[-0.3, 0.02, 0.32].flatMap((x) => slurf([[x, -0.08, s * 0.34, 0.045], [x + 0.03, 0.02, s * 0.58, 0.04], [x - 0.03, -0.24, s * 0.7, 0.025]], 0xc98a10)), [zet(new THREE.SphereGeometry(0.16, 10, 6), -0.16, 0.2, s * 0.19, s * 0.5, 0, 0, 1.6, 0.4, 0.9), 0x2fd0e0]])]],
    juweel: [[0xff2a5a, 0xff8aa8], [0x1fc870, 0x9affc0], [0x2a8aff, 0x9ad8ff]].map(([a, b]) => () => [[zet(new THREE.ConeGeometry(0.56, 0.74, 8), 0, -0.26, 0, PI), (x, y, z) => (Math.sin(Math.atan2(z, x) * 8) > 0 ? a : b)], [zet(new THREE.CylinderGeometry(0.34, 0.56, 0.28, 8), 0, 0.25, 0), (x, y, z) => (y > 0.36 ? 0xffffff : Math.sin(Math.atan2(z, x) * 8) > 0 ? b : a)]]),
    loper: [() => [...twee((s) => [[rol(0.42, 0.1, 0, s * 0.6, 0, 0, 0, 0, 0.42, 18), 0x8a4a1c], [zet(new THREE.ConeGeometry(0.34, 0.56, 16), 0, s * 0.28, 0, s > 0 ? PI : 0), s > 0 ? 0xd8f2ff : 0xffc83a], ...[0, 1].map((i) => [rol(0.04, 1.16, s * 0.34 * (i ? 0 : 1), 0, s * 0.34 * (i ? 1 : 0)), goud])]), [rol(0.29, 0.16, 0, 0.44, 0, 0, 0, 0, 0.3, 16), 0xffc83a]]],
    blad: [0x3fb04a, 0x8acb2a].map((k) => () => [[zet(new THREE.SphereGeometry(0.62, 14, 8), 0, 0.05, 0, 0, 0, 0.35, 1, 0.12, 0.56), (x, y, z) => (Math.abs(z) < 0.05 || Math.abs(Math.sin(x * 9 + Math.abs(z) * 9)) < 0.18 ? 0xd8f08a : k)], [zet(new THREE.CylinderGeometry(0.035, 0.05, 0.5, 6), -0.72, -0.22, 0, 0, 0, -0.95), 0x5a8a2a]]),
    banaan: [() => [-0.42, 0, 0.42].flatMap((a) => slurf([[-0.05, 0.52, 0, 0.07], [0.22, 0.32, a * 0.35, 0.15], [0.32, 0, a * 0.62, 0.17], [0.2, -0.34, a * 0.75, 0.13], [0.02, -0.52, a * 0.8, 0.05]], 0xffd82a)).concat([[bol(0.12, -0.05, 0.56, 0, 1, 1, 1, 8), 0x6a4a1a]])],
    ster: [() => [[plaat(ster(0.6), 0.2, 0, 0, 0, 0, PI / 2), goud]]],
  };
  return D;
}

// ---- achter op je slee. Vooruit is -z, de rug van de rijder zit op z = 0,34 (maten van voor de vergroting van de slee)
export function lading(THREE, M) {
  const { zet, bol, doos } = M, { slurf } = vormhulp(THREE, M), klein = (l, s, x, y, z, ry = 0) => l.map(([g, k]) => [zet(g, x, y, z, 0, ry, 0, s), k]);
  // zet() verkleint eerst: kleuren die van de plek afhangen (functies) kloppen dan niet meer, dus hier alleen vaste kleuren
  const D = oprapen(THREE, M);
  return {
    // de zak van de Sneeuwheks, vol cadeaus: hij puilt uit
    zak: () => [[zet(new THREE.SphereGeometry(0.33, 18, 14), 0, 0.42, 0.66, 0, 0, 0, 1.12, 0.95, 0.92), (x, y, z) => (Math.sin(x * 26) * Math.sin(y * 22 + z * 9) > 0.72 ? 0x4a2490 : 0x6a35b8)], [zet(new THREE.TorusGeometry(0.2, 0.05, 8, 20), 0, 0.7, 0.64, PI / 2 - 0.1), 0x8fe8ff], ...slurf([[0.2, 0.7, 0.72, 0.022], [0.33, 0.56, 0.86, 0.02], [0.3, 0.4, 0.95, 0.018]], 0x8fe8ff),
      ...klein(D.cadeau[0](), 0.23, 0.02, 0.86, 0.62, 0.4), ...klein(D.cadeau[2](), 0.19, -0.19, 0.78, 0.68, -0.3), ...klein(D.cadeau[1](), 0.18, 0.2, 0.79, 0.6, 0.9)],
  };
}
