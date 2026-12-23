// De bazen als 3D-figuur, en alles wat ze gooien (23 dec). De regels van het gevecht staan in baas.js, het bewegen in baas3d.js.
// Een figuur kijkt naar +x en staat op y = 0; de hele groep wordt in baas3d.js omgedraaid, zodat hij achterstevoren op zijn slee staat en jou recht aankijkt.
// Losse delen: lijf, kop (draait om de hals), twee armen (draaien om de schouder, hangen naar beneden) en vier gezichten waarvan er telkens één te zien is.
// Zijn rechterhand is de kant +z. Maten: een gewoon kind zit 0,95 hoog; een baas staat 1,9 hoog en wordt nog eens met BAZEN.maat vergroot.
import { modellen } from './dieren3d.js';
import { vormhulp } from './vormhulp.js';

const PI = Math.PI, zwart = 0x16181d, wit = 0xffffff, goud = 0xf2b01e, geel = 0xffc928, rood = 0xe5352b;

export function bazen(THREE, M = modellen(THREE)) {
  const { lijm, zet, bol, doos, rol, kegel } = M, { twee, ring, slurf, plaat, ster } = vormhulp(THREE, M);
  const cap = (r, L, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => zet(new THREE.CapsuleGeometry(r, L, 6, 14), x, y, z, rx, ry, rz, sx, sy, sz);
  const ei = (x, y, z, sx, sy, sz, n = 18) => zet(new THREE.SphereGeometry(1, n, Math.round(n * 0.7)), x, y, z, 0, 0, 0, sx, sy, sz);
  const lathe = (p, x, y, z, sx = 1, sz = 1, n = 22) => zet(new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), n), x, y, z, 0, 0, 0, sx, 1, sz);
  const regenboog = [0xff4a4a, 0xff9a2a, 0xffe03a, 0x3ecf6a, 0x3aa0ff, 0x9a5af0];

  // Vier gezichten. x, y, z, r = de ogen; m = [x, y, halve breedte] van de mond; R = hoe rond het gezicht daar is (de mond buigt mee).
  const gezicht = ({ x, y, z, r, m: [mx, my, mb], R = 0.32, wenk = 0x3a2418, iris = zwart, dik = 1, tand = 0xfffdf4, oy = 1.12, scheel = 0, lid = null, schuin = 0.16 }) => {
    const buig = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) - p.getZ(i) ** 2 / (2 * R)); g.computeVertexNormals(); return g; };
    const boog = (w, t, a, dx = 0, dy = 0, rx = 0, plat = 0.6) => { const g = new THREE.TorusGeometry(w, t, 7, 18, a); g.rotateZ(-PI / 2 - a / 2); g.rotateY(PI / 2); g.scale(plat, 1, 1); if (rx) g.rotateX(rx); g.translate(0, 0, 0); buig(g); g.translate(mx + dx, my + dy, 0); return g; };
    const vlak = (dx, dy, a, b, dz = 0) => { const g = new THREE.SphereGeometry(1, 18, 10); g.scale(0.055, a, b); g.translate(0, 0, dz); buig(g); g.translate(mx + dx, my + dy, 0); return g; };
    const oog = (pr, k = iris, dy = 0) => twee((s) => { const q = s > 0 ? 1 + scheel * 0.45 : 1 - scheel * 0.2, rr = r * q, py = y + dy * r + (scheel ? s * scheel * r * 0.45 : 0), pz = s * (z - r * (scheel ? -0.1 : 0.16)); return [[bol(rr, x, y, s * z, 0.55, oy, 1, 14), wit], [bol(rr * pr, x + rr * 0.42, py, pz, 0.42, 1, 1, 10), k], [bol(rr * 0.17, x + rr * 0.66, py + rr * 0.24, pz + rr * 0.18, 0.5, 1, 1, 6), wit], ...(lid ? [[zet(new THREE.SphereGeometry(rr * 1.12, 14, 8, 0, PI * 2, 0, PI * 0.42), x, y, s * z, 0, 0, -0.35, 0.62, oy, 1.02), lid]] : [])]; });
    const brauw = (a, dy = 0) => twee((s) => [[zet(new THREE.CapsuleGeometry(r * 0.27 * dik, r * 1.7, 4, 8), x + r * 0.5, y + r * (1.42 + dy), s * z, PI / 2 + s * a), wenk]]);
    return {
      gewoon: () => [...oog(0.56), ...brauw(-0.42), [boog(mb, mb * 0.3, 2.1, 0, mb * 0.55, schuin), 0x4a1420], [boog(mb, mb * 0.19, 1.95, 0.022, mb * 0.55, schuin), tand]],
      lach: () => [...twee((s) => [[zet(new THREE.TorusGeometry(r * 0.85, r * 0.25, 7, 14, PI), x + r * 0.25, y - r * 0.3, s * z, 0, PI / 2), zwart]]), ...brauw(-0.12, 0.45), [vlak(0, -mb * 0.12, mb * 0.82, mb * 1.12), 0x5a1020], [vlak(0.022, mb * 0.36, mb * 0.26, mb * 0.86), tand], [vlak(0.026, -mb * 0.55, mb * 0.3, mb * 0.62), 0xff7a8a]],
      au: () => [...twee((s) => [[bol(r, x, y, s * z, 0.55, oy, 1, 14), wit], ...[-1, 1].map((k) => [zet(new THREE.CapsuleGeometry(r * 0.17, r * 1.25, 3, 6), x + r * 0.52, y, s * z, k * PI / 4), zwart])]), ...brauw(0.5, 0.3), [vlak(0, -mb * 0.1, mb * 0.62, mb * 0.55), 0x5a1020], [vlak(0.03, -mb * 0.36, mb * 0.3, mb * 0.36), 0xff7a8a]],
      boos: () => [...oog(0.36, 0xd8201a, -0.12), ...brauw(-0.68, -0.32), [vlak(0, 0, mb * 0.5, mb * 1.08), 0x4a1420], [vlak(0.02, 0, mb * 0.36, mb * 0.94), tand], ...[-0.55, -0.18, 0.18, 0.55].map((u) => [(() => { const g = new THREE.BoxGeometry(0.03, mb * 0.62, mb * 0.07); g.translate(0.055, 0, u * mb); buig(g); g.translate(mx + 0.012, my, 0); return g; })(), 0x4a1420]), [(() => { const g = new THREE.BoxGeometry(0.03, mb * 0.07, mb * 1.7, 1, 1, 8); g.translate(0.058, 0, 0); buig(g); g.translate(mx + 0.012, my, 0); return g; })(), 0x4a1420]],
    };
  };
  const hand = (k, y, r = 0.095) => [[bol(r, 0, y, 0, 1, 1.05, 0.9, 10), k], [bol(r * 0.42, r * 0.75, y + r * 0.15, 0, 1, 1.3, 1, 7), k]];
  const mouw = (k, L = 0.42, r = 0.1, r2 = 0.085) => [[bol(r * 1.12, 0, 0, 0, 1, 1, 1, 10), k], [rol(r, L, 0, -L / 2, 0, 0, 0, 0, r2, 12), k], [bol(r * 0.95, 0, -L, 0, 1, 1, 1, 9), k]];

  return {
    // ---------- Sneeuwberg: de Skileraar. Bruin gebrand, wit rond de ogen van zijn skibril, een kuif die blijft zitten bij 100 km/u ----------
    sneeuw: () => {
      const jas = 0x19a3e0, broek = 0x20304c, huid = 0xd98648, licht = 0xffcb9c, haar = 0xffd34d;
      return {
        lijf: [...twee((s) => [[doos(0.36, 0.2, 0.17, 0.05, 0.1, s * 0.17), 0xeef2f6], [doos(0.05, 0.05, 0.19, 0.22, 0.15, s * 0.17), rood], [doos(0.05, 0.05, 0.19, 0.22, 0.07, s * 0.17), rood], [cap(0.1, 0.24, 0, 0.36, s * 0.15), broek]]),
          [cap(0.21, 0.1, 0, 0.6, 0, 0, 0, 0, 0.85, 1, 1.15), broek], [ei(0, 0.88, 0, 0.24, 0.3, 0.35), jas], [ei(0.02, 1.0, 0, 0.25, 0.2, 0.38), jas], [ei(0.045, 0.9, 0, 0.225, 0.07, 0.345), geel], [doos(0.03, 0.42, 0.035, 0.245, 0.84, 0), 0xe8f4ff],
          [zet(new THREE.TorusGeometry(0.13, 0.055, 8, 18), 0, 1.16, 0, PI / 2), 0x0f7fb8], [plaat(ster(0.075), 0.02, 0.235, 1.03, -0.19, 0, PI / 2), goud],
          ...slurf([[0.1, 1.17, 0.13, 0.013], [0.22, 1.02, 0.09, 0.013], [0.27, 0.93, 0.05, 0.013]], rood), [rol(0.04, 0.07, 0.29, 0.9, 0.05, PI / 2), goud], [doos(0.09, 0.035, 0.04, 0.3, 0.93, 0.05), goud]],
        hals: [0, 1.17, 0],
        kop: [[ei(0, 0.3, 0, 0.29, 0.33, 0.28), huid], [ei(0.11, 0.12, 0, 0.2, 0.13, 0.2), huid], [ei(0.2, 0.36, 0, 0.115, 0.115, 0.235), licht], [bol(0.062, 0.31, 0.26, 0, 1.25, 0.95, 0.95), wit], ...twee((s) => [[bol(0.07, -0.02, 0.29, s * 0.28, 0.6, 1.1, 0.6), huid], [bol(0.045, 0.22, 0.2, s * 0.17, 0.5, 0.7, 1), 0xe86a48]]),
          [ei(-0.05, 0.47, 0, 0.27, 0.19, 0.285), haar], ...[[0.17, 0.62, 0.02, 0.15, 0.4], [0.1, 0.68, -0.08, 0.14, 0.1], [0.05, 0.69, 0.1, 0.13, -0.1], [-0.08, 0.66, 0, 0.15, -0.5], [0.24, 0.6, -0.06, 0.09, 0.9]].map(([x, y, z, r, a]) => [zet(new THREE.SphereGeometry(r, 10, 8), x, y, z, 0, 0, a, 0.75, 1.3, 0.85), haar]),
          [zet(new THREE.TorusGeometry(0.285, 0.035, 7, 24), 0, 0.5, 0, PI / 2 - 0.0, 0, 0.12), zwart], [cap(0.075, 0.2, 0.27, 0.535, 0, PI / 2, 0, 0, 0.7, 1, 1), 0x1c2630], [cap(0.056, 0.2, 0.298, 0.535, 0, PI / 2, 0, 0, 0.7, 1, 1), 0xff8a2a], [zet(new THREE.SphereGeometry(0.03, 8, 6), 0.335, 0.555, 0.09, 0, 0, 0, 0.4, 1, 1.8), 0xffe0a8]],
        gezicht: gezicht({ x: 0.262, y: 0.37, z: 0.108, r: 0.078, m: [0.285, 0.135, 0.125], R: 0.24, wenk: 0xc9962a, iris: 0x1c6fb0 }),
        schouder: [0, 1.04, 0.36],
        armR: [...mouw(jas), [rol(0.1, 0.07, 0, -0.43, 0), 0x0f7fb8], ...hand(zwart, -0.52), [rol(0.018, 1.35, 0.05, -0.2, 0.03, 0, 0, 0.12, 0.022), 0xd8e0ea], [zet(new THREE.TorusGeometry(0.075, 0.016, 6, 14), 0.125, -0.8, 0.03, PI / 2), zwart], [rol(0.036, 0.2, 0.0, 0.42, 0.03, 0, 0, 0.12), rood]],
        armL: [...mouw(jas), [rol(0.1, 0.07, 0, -0.43, 0), 0x0f7fb8], ...hand(zwart, -0.52)],
        hoog: 1.98,
      };
    },
    // ---------- Boerenberg: de Boze Boer ----------
    boer: () => {
      const blauw = 0x2f62b5, huid = 0xf4a688, snor = 0x9a5a26, ruit = (x, y, z) => { const a = Math.floor((y + 9) * 9) % 2, b = Math.floor((Math.atan2(z, x) + 9) * 3.2) % 2; return a && b ? 0x9c1c18 : a || b ? 0xd8362c : 0xf6e8dc; };
      return {
        lijf: [...twee((s) => [[cap(0.11, 0.16, 0.05, 0.1, s * 0.2, 0, 0, PI / 2, 1, 1, 0.95), 0x3f8a3c], [rol(0.12, 0.3, 0, 0.26, s * 0.19), 0x3f8a3c], [rol(0.13, 0.05, 0, 0.41, s * 0.19), 0x2c6a2c], [cap(0.13, 0.12, 0, 0.48, s * 0.17), blauw]]),
          [ei(0.04, 0.78, 0, 0.4, 0.36, 0.42), blauw], [ei(0, 0.98, 0, 0.33, 0.3, 0.38), ruit], [zet(new THREE.SphereGeometry(1, 16, 12, -PI / 2 - 0.75, 1.5, PI * 0.26, PI * 0.3), 0.035, 0.86, 0, 0, PI, 0, 0.405, 0.42, 0.44), blauw], [doos(0.02, 0.15, 0.2, 0.425, 0.83, 0), 0x24509a], [doos(0.022, 0.02, 0.2, 0.43, 0.9, 0), 0xffd87a],
          ...twee((s) => [...slurf([[0.31, 1.02, s * 0.17, 0.035], [0.17, 1.2, s * 0.19, 0.035], [-0.05, 1.24, s * 0.19, 0.035], [-0.25, 1.05, s * 0.15, 0.035]], blauw), [bol(0.042, 0.345, 1.02, s * 0.17, 0.6, 1, 1, 9), goud]]), [zet(new THREE.TorusGeometry(0.15, 0.05, 7, 16), 0, 1.2, 0, PI / 2), rood], [kegel(0.09, 0.16, 0.16, 1.13, 0, 0, 0, 0.35), rood]],
        hals: [0.02, 1.17, 0],
        kop: [[ei(0, 0.28, 0, 0.31, 0.31, 0.32), huid], [ei(0.08, 0.13, 0, 0.27, 0.16, 0.29), huid], [bol(0.105, 0.33, 0.26, 0, 1.05, 0.95, 1), 0xe2503c], ...twee((s) => [[bol(0.08, -0.02, 0.27, s * 0.31, 0.6, 1.1, 0.6), 0xee967a], [bol(0.085, 0.23, 0.19, s * 0.2, 0.5, 0.8, 1), 0xe8705a], [cap(0.075, 0.12, 0.31, 0.165, s * 0.085, PI / 2 + s * 0.45, 0, 0, 0.9, 1, 1), snor], [bol(0.05, 0.27, 0.11, s * 0.2, 1, 1.1, 1), snor], [ei(-0.01, 0.17, s * 0.27, 0.1, 0.17, 0.06), snor]]),
          // strohoed
          [lathe([[0, 0.02], [0.3, 0.02], [0.52, 0.03], [0.56, 0.06], [0.52, 0.07], [0.29, 0.06], [0.27, 0.24], [0.2, 0.3], [0, 0.31]], 0, 0.43, 0, 1, 1, 26), (x, y, z) => (Math.sin(Math.hypot(x, z) * 60 + Math.atan2(z, x) * 3) > 0.35 ? 0xd9a93c : 0xf2cd62)], [rol(0.295, 0.08, 0, 0.53, 0, 0, 0, 0, 0.285, 26), rood], ...[0.4, 1.4, 2.6, 3.9, 5.1].map((a) => [zet(new THREE.CylinderGeometry(0.01, 0.012, 0.2, 4), Math.cos(a) * 0.56, 0.49, Math.sin(a) * 0.56, a * 2, 0, 1.2), 0xf2cd62]),
          ...slurf([[0.3, 0.08, -0.1, 0.012], [0.46, 0.1, -0.2, 0.012], [0.56, 0.17, -0.26, 0.012]], 0xe8c050), [cap(0.025, 0.09, 0.6, 0.22, -0.28, 0.3, 0, -0.5), 0xd8a030]],
        gezicht: gezicht({ x: 0.265, y: 0.35, z: 0.115, r: 0.076, m: [0.285, 0.055, 0.115], R: 0.3, wenk: snor, dik: 1.5 }),
        schouder: [0, 1.06, 0.38],
        armR: [...mouw(ruit, 0.36, 0.115, 0.1), [rol(0.115, 0.07, 0, -0.36, 0), 0xf6e8dc], [rol(0.075, 0.12, 0, -0.43, 0), huid], ...hand(huid, -0.53, 0.105), [rol(0.024, 1.5, 0.06, -0.3, 0.03, 0, 0, 0.1), 0xa8703a], ...[-1, 0, 1].map((k) => [rol(0.014, 0.34, -0.055, 0.68, 0.03 + k * 0.09, k * 0.04, 0, 0.1), 0xc8d0da]), [rol(0.018, 0.22, -0.028, 0.5, 0.03, PI / 2), 0xc8d0da]],
        armL: [...mouw(ruit, 0.36, 0.115, 0.1), [rol(0.115, 0.07, 0, -0.36, 0), 0xf6e8dc], [rol(0.075, 0.12, 0, -0.43, 0), huid], ...hand(huid, -0.53, 0.105)],
        hoog: 1.95,
      };
    },
    // ---------- Toverberg: de Sneeuwheks. Ze steekt uit haar ketel, met haar kat op de rand ----------
    tover: () => {
      const paars = 0x6a35b8, diep = 0x43207e, huid = 0xa9e0ea, haar = 0xf2f8ff, ijs = 0x8fe8ff;
      return {
        lijf: [[lathe([[0, 0.1], [0.36, 0.12], [0.33, 0.35], [0.24, 0.62], [0.22, 0.75], [0.27, 0.92], [0.2, 1.06], [0.1, 1.12], [0, 1.13]], 0, 0.05, 0, 0.95, 1.08), (x, y, z) => (y < 0.3 && Math.sin(Math.atan2(z, x) * 7) > 0.2 ? ijs : paars)], [zet(new THREE.TorusGeometry(0.225, 0.045, 8, 22), 0, 0.76, 0, PI / 2, 0, 0, 0.97, 1, 1.08), zwart], [doos(0.04, 0.12, 0.14, 0.235, 0.76, 0), goud], [doos(0.045, 0.07, 0.085, 0.24, 0.76, 0), zwart],
          ...[[0.23, 0.93, 0.1], [0.24, 0.9, -0.09], [0.235, 0.58, 0.05]].map(([x, y, z]) => [plaat(ster(0.045), 0.012, x, y, z, 0, PI / 2), 0xffe27a]),
          // hoge kraag van ijs
          ...Array.from({ length: 9 }, (_, i) => { const a = -1.35 + i * 0.3375; return [zet(new THREE.ConeGeometry(0.07, 0.46 - Math.abs(i - 4) * 0.035, 5), -Math.cos(a) * 0.27 - 0.02, 1.27, Math.sin(a) * 0.36, Math.sin(a) * 0.5, 0, 0.45 * Math.cos(a), 0.6, 1, 1), i % 2 ? ijs : 0xd8f7ff]; }),
          // de kat
          [ei(-0.02, 0.62, -0.52, 0.12, 0.16, 0.12), 0x1c1a26], [bol(0.115, 0.05, 0.82, -0.52, 1, 0.92, 1.05), 0x1c1a26], ...[-1, 1].flatMap((s) => [[kegel(0.04, 0.09, 0.03, 0.93, -0.52 + s * 0.06, 0, 0, 0, 5), 0x1c1a26], [bol(0.032, 0.14, 0.84, -0.52 + s * 0.05, 0.6, 1.1, 1, 8), 0xd8ff4a], [bol(0.014, 0.16, 0.84, -0.52 + s * 0.05, 0.6, 1.9, 0.8, 6), zwart]]), [bol(0.017, 0.165, 0.8, -0.52), 0xff8ab0], ...slurf([[-0.1, 0.55, -0.56, 0.035], [-0.24, 0.66, -0.66, 0.032], [-0.22, 0.86, -0.7, 0.03], [-0.12, 0.95, -0.7, 0.03]], 0x1c1a26)],
        hals: [0, 1.13, 0],
        kop: [[ei(0, 0.26, 0, 0.26, 0.29, 0.25), huid], [kegel(0.12, 0.3, 0.15, 0.03, 0, 0, 0, -2.5, 10), huid], ...slurf([[0.24, 0.28, 0, 0.062], [0.38, 0.25, 0, 0.05], [0.49, 0.18, 0, 0.034], [0.53, 0.11, 0, 0.02]], 0x92d2e0), [bol(0.026, 0.41, 0.29, 0.03), 0x5aa06a], ...twee((s) => [[bol(0.05, 0.19, 0.18, s * 0.17, 0.5, 0.8, 1), 0xff9ac8]]),
          ...twee((s) => [...slurf([[-0.02, 0.42, s * 0.22, 0.1], [0.02, 0.22, s * 0.29, 0.09], [-0.02, 0.0, s * 0.31, 0.075], [0.05, -0.2, s * 0.33, 0.05], [0.02, -0.34, s * 0.31, 0.02]], haar)]), [ei(-0.09, 0.2, 0, 0.22, 0.34, 0.27), haar],
          // de hoed: brede rand met sneeuw erop, en een punt die knikt
          [lathe([[0, 0], [0.3, 0.0], [0.5, 0.0], [0.54, 0.03], [0.5, 0.06], [0.3, 0.06], [0, 0.06]], 0, 0.43, 0), paars], [lathe([[0.27, 0.05], [0.42, 0.055], [0.46, 0.085], [0.38, 0.12], [0.26, 0.13]], 0, 0.43, 0), wit], [rol(0.275, 0.3, 0, 0.62, 0, 0, 0, 0, 0.2, 20), paars], [rol(0.285, 0.08, 0, 0.58, 0, 0, 0, 0, 0.265, 20), ijs], [doos(0.03, 0.11, 0.13, 0.275, 0.585, 0), goud], ...slurf([[0, 0.76, 0, 0.2], [-0.04, 0.9, 0, 0.145], [-0.1, 1.03, 0.02, 0.095], [-0.21, 1.11, 0.04, 0.055], [-0.33, 1.1, 0.06, 0.025]], paars), [bol(0.062, -0.35, 1.09, 0.06), 0xd8f7ff]],
        gezicht: gezicht({ x: 0.222, y: 0.325, z: 0.105, r: 0.074, m: [0.2, 0.085, 0.1], R: 0.17, wenk: 0xd8ecff, iris: 0x7a1fd0 }),
        schouder: [0, 0.97, 0.27],
        armR: [[bol(0.1, 0, 0, 0), paars], [zet(new THREE.CylinderGeometry(0.08, 0.15, 0.42, 14, 1, false), 0, -0.21, 0), paars], [zet(new THREE.CylinderGeometry(0.152, 0.155, 0.05, 14), 0, -0.41, 0), ijs], [rol(0.045, 0.12, 0, -0.46, 0), huid], ...hand(huid, -0.54, 0.08), [rol(0.016, 0.62, 0.05, -0.56, 0.02, 0, 0, 1.15), 0x6a4526], [zet(new THREE.OctahedronGeometry(0.1, 0), 0.38, -0.42, 0.02, 0, 0, 0, 0.9, 1.35, 0.9), 0xbdf6ff], ...[0, 1, 2].map((k) => [zet(new THREE.BoxGeometry(0.018, 0.34, 0.018), 0.38, -0.42, 0.02, k * PI / 3), 0xeaffff])],
        armL: [[bol(0.1, 0, 0, 0), paars], [zet(new THREE.CylinderGeometry(0.08, 0.15, 0.42, 14), 0, -0.21, 0), paars], [zet(new THREE.CylinderGeometry(0.152, 0.155, 0.05, 14), 0, -0.41, 0), ijs], [rol(0.045, 0.12, 0, -0.46, 0), huid], ...hand(huid, -0.54, 0.08), ...[-1, 0, 1].map((k) => [kegel(0.018, 0.09, 0.02, -0.65, k * 0.045, 0, 0, PI, 5), 0x5ab8d0])],
        hoog: 2.2,
      };
    },
    // ---------- IJsberg: de Yeti ----------
    ijs: () => {
      const vacht = (x, y, z) => (Math.sin(x * 21 + y * 7) * Math.sin(z * 19 - y * 11) > 0.45 ? 0xcfe4f6 : 0xf6fbff), huid = 0x62b2ea, donker = 0x3f86c4;
      const pluk = (l, k = vacht) => l.map(([x, y, z, r, h, a, b]) => [zet(new THREE.ConeGeometry(r, h, 6), x, y, z, a, 0, b), k]);
      const rand = (R, y, n, r, h, sz = 1.1, uit = 0.5) => Array.from({ length: n }, (_, i) => { const a = i * 2 * PI / n; return [zet(new THREE.ConeGeometry(r, h, 5), Math.cos(a) * R, y, Math.sin(a) * R * sz, 0, -a, PI + uit), vacht]; });
      return {
        lijf: [...twee((s) => [[ei(0.1, 0.09, s * 0.26, 0.25, 0.1, 0.17), huid], ...[-1, 0, 1].map((k) => [bol(0.062, 0.33, 0.08, s * 0.26 + k * 0.1), donker]), [cap(0.17, 0.1, 0, 0.28, s * 0.24), vacht]]),
          [ei(0, 0.72, 0, 0.42, 0.44, 0.5), vacht], [ei(0, 1.02, 0, 0.36, 0.32, 0.46), vacht], ...rand(0.38, 0.45, 13, 0.1, 0.26, 1.15), ...rand(0.4, 0.75, 14, 0.09, 0.22, 1.15, 0.35), ...rand(0.35, 1.05, 13, 0.09, 0.22, 1.2, 0.3), [ei(0.26, 0.7, 0, 0.21, 0.28, 0.3), 0xd6ecfb], [bol(0.025, 0.465, 0.62, 0), donker]],
        hals: [0.02, 1.16, 0],
        kop: [[ei(-0.03, 0.27, 0, 0.36, 0.38, 0.4), vacht], [ei(0.17, 0.25, 0, 0.2, 0.25, 0.27), huid], ...rand(0.33, 0.12, 12, 0.09, 0.24, 1.15, 0.4), ...pluk([[0, 0.7, 0, 0.09, 0.3, 0, 0.25], [0.08, 0.66, 0.1, 0.08, 0.26, 0.35, -0.1], [0.06, 0.66, -0.1, 0.08, 0.26, -0.35, -0.1], [-0.12, 0.66, 0.08, 0.09, 0.26, 0.2, 0.6], [-0.12, 0.66, -0.08, 0.09, 0.26, -0.2, 0.6]]),
          ...twee((s) => [...slurf([[0.02, 0.5, s * 0.33, 0.085], [0.03, 0.56, s * 0.47, 0.075], [0.05, 0.7, s * 0.55, 0.055], [0.06, 0.84, s * 0.53, 0.02]], [0x8a765e, 0x6e5c48]), [ei(0.02, 0.27, s * 0.39, 0.08, 0.1, 0.05), donker]]), [ei(0.38, 0.27, 0, 0.055, 0.045, 0.075), 0x2c5f94]],
        gezicht: gezicht({ x: 0.335, y: 0.37, z: 0.12, r: 0.082, m: [0.355, 0.12, 0.15], R: 0.26, wenk: wit, dik: 1.8, iris: 0x1a3a6a }),
        tand: twee((s) => [[kegel(0.034, 0.13, 0.36, 0.17, s * 0.1, 0, 0, 0, 7), 0xfffbe8]]),
        schouder: [0, 1.0, 0.46],
        armR: [[ei(0, -0.05, 0, 0.17, 0.18, 0.16), vacht], [cap(0.13, 0.36, 0, -0.28, 0), vacht], ...rand(0.12, -0.42, 8, 0.07, 0.2, 1, 0.3), [ei(0, -0.62, 0, 0.15, 0.15, 0.13), huid], ...[-1, 0, 1].map((k) => [cap(0.045, 0.08, 0.05, -0.75, k * 0.08), huid]), [cap(0.045, 0.07, 0.15, -0.6, 0, 0, 0, -0.9), huid]],
        armL: [[ei(0, -0.05, 0, 0.17, 0.18, 0.16), vacht], [cap(0.13, 0.36, 0, -0.28, 0), vacht], ...rand(0.12, -0.42, 8, 0.07, 0.2, 1, 0.3), [ei(0, -0.62, 0, 0.15, 0.15, 0.13), huid], ...[-1, 0, 1].map((k) => [cap(0.045, 0.08, 0.05, -0.75, k * 0.08), huid]), [cap(0.045, 0.07, 0.15, -0.6, 0, 0, 0, -0.9), huid]],
        hoog: 2.05,
      };
    },
    // ---------- Woestijn: de Kamelenkoning. Een kameel met een kroon, in kleermakerszit op zijn tapijt ----------
    woestijn: () => {
      const vel = 0xdca45c, snoet = 0xefc68c, hoef = 0x6a4628, mantel = 0xc21f3a, hermelijn = (x, y, z) => (Math.sin(x * 31 + 1) * Math.sin(z * 27) * Math.sin(y * 29 + 2) > 0.32 ? zwart : 0xfffdf6);
      return {
        lijf: [...twee((s) => [[cap(0.12, 0.42, 0.14, 0.13, s * 0.27, PI / 2 - s * 0.5, 0, 0), vel], [cap(0.1, 0.34, 0.3, 0.1, s * -0.1, PI / 2 + s * 0.3, 0, 0), vel], [bol(0.115, 0.36, 0.1, s * -0.34, 1.1, 0.8, 1), hoef]]),
          [ei(0, 0.46, 0, 0.31, 0.38, 0.36), vel], [ei(0.12, 0.44, 0, 0.23, 0.3, 0.27), snoet], [ei(-0.05, 0.62, 0, 0.32, 0.3, 0.4), mantel], [ei(-0.14, 0.4, 0, 0.32, 0.38, 0.44), mantel], [ei(0.13, 0.52, 0, 0.225, 0.33, 0.2), snoet],
          [zet(new THREE.TorusGeometry(0.27, 0.085, 9, 24), 0.0, 0.83, 0, PI / 2, 0, -0.12, 0.95, 1, 1.15), hermelijn], ...twee((s) => slurf([[0.2, 0.8, s * 0.2, 0.06], [0.2, 0.6, s * 0.24, 0.055], [0.16, 0.36, s * 0.3, 0.055], [0.12, 0.14, s * 0.37, 0.05]], hermelijn)), ...Array.from({ length: 9 }, (_, i) => { const a = -0.8 + i * 0.2; return [bol(0.022, 0.235 + Math.cos(a) * 0.05, 0.74 - Math.cos(a) * 0.12, Math.sin(a) * 0.17, 1, 1, 1, 6), goud]; }), [zet(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 16), 0.34, 0.58, 0, 0, 0, PI / 2), goud], [zet(new THREE.OctahedronGeometry(0.045, 0), 0.36, 0.58, 0), 0x2fd0e0]],
        hals: [0.02, 0.82, 0],
        kop: [...slurf([[-0.02, -0.02, 0, 0.17], [0.05, 0.16, 0, 0.145], [0.04, 0.34, 0, 0.125], [0.0, 0.52, 0, 0.13]], vel), [ei(0.04, 0.66, 0, 0.23, 0.21, 0.2), vel], [cap(0.13, 0.2, 0.24, 0.6, 0, 0, 0, PI / 2 + 0.12, 1, 1, 1.05), vel], [ei(0.4, 0.58, 0, 0.13, 0.13, 0.15), snoet], [ei(0.37, 0.485, 0, 0.12, 0.075, 0.12), snoet],
          ...twee((s) => [[bol(0.02, 0.51, 0.63, s * 0.045, 1, 0.7, 1.2, 6), 0x6a4030], [zet(new THREE.SphereGeometry(0.09, 9, 7), -0.05, 0.78, s * 0.19, s * 0.7, 0, 0, 0.55, 0.45, 1.1), vel], [bol(0.07, 0.17, 0.72, s * 0.13, 1, 1, 1), vel]]), [ei(-0.05, 0.84, 0, 0.14, 0.09, 0.13), 0xa96f36], [ei(0.32, 0.41, 0, 0.05, 0.08, 0.05), 0xa96f36],
          // de kroon
          [lathe([[0.13, 0], [0.165, 0], [0.185, 0.12], [0.15, 0.12], [0.13, 0.02]], 0, 0.86, 0), goud], ...Array.from({ length: 7 }, (_, i) => { const a = i * 2 * PI / 7; return [[zet(new THREE.ConeGeometry(0.055, 0.16, 4), Math.cos(a) * 0.172, 1.03, Math.sin(a) * 0.172, 0, -a, -0.12), goud], [bol(0.026, Math.cos(a) * 0.185, 1.12, Math.sin(a) * 0.185, 1, 1, 1, 7), i % 2 ? 0x2fd0e0 : 0xff4a6a]]; }).flat(), [bol(0.035, 0.18, 0.92, 0, 0.7, 1.2, 1, 8), 0xff3a5a], [ei(0, 0.96, 0, 0.13, 0.13, 0.13), mantel]],
        gezicht: gezicht({ x: 0.215, y: 0.755, z: 0.115, r: 0.075, m: [0.47, 0.51, 0.095], R: 0.12, wenk: 0x7a4a20, iris: 0x3a2010, lid: 0xc98f48, schuin: 0.3 }),
        schouder: [0, 0.72, 0.38],
        armR: [...mouw(mantel, 0.3, 0.115, 0.13), [zet(new THREE.TorusGeometry(0.125, 0.045, 7, 16), 0, -0.32, 0, PI / 2), hermelijn], [rol(0.07, 0.18, 0, -0.42, 0), vel], [ei(0, -0.55, 0, 0.095, 0.085, 0.085), hoef], [rol(0.02, 0.85, 0.07, -0.38, 0.02, 0, 0, 0.1), goud], [bol(0.07, 0.03, 0.08, 0.02), 0xff3a5a], ...[0, 1, 2, 3].map((i) => [zet(new THREE.TorusGeometry(0.08, 0.013, 5, 14), 0.03, 0.08, 0.02, 0, i * PI / 4), goud])],
        armL: [...mouw(mantel, 0.3, 0.115, 0.13), [zet(new THREE.TorusGeometry(0.125, 0.045, 7, 16), 0, -0.32, 0, PI / 2), hermelijn], [rol(0.07, 0.18, 0, -0.42, 0), vel], [ei(0, -0.55, 0, 0.095, 0.085, 0.085), hoef]],
        hoog: 1.98,
      };
    },
    // ---------- Zwarte Berg: de Gekke Berggeit. Scheel, tong uit de mond, hoorns als een achtbaan ----------
    zwart: () => {
      const wol = (x, y, z) => (Math.sin(x * 17 + y * 13) * Math.sin(z * 19 - y * 9) > 0.4 ? 0xd9d2c4 : 0xf7f3ea), poot = 0x8f8478, hoef = 0x23201f, hoorn = [0xcdb588, 0xa98d5e], snoet = 0xe9d3bd;
      const lok = (n, R, y, r, h, sz = 1.1, uit = 0.35) => Array.from({ length: n }, (_, i) => { const a = i * 2 * PI / n + y; return [zet(new THREE.ConeGeometry(r, h, 6), Math.cos(a) * R, y, Math.sin(a) * R * sz, 0, -a, PI + uit), wol]; });
      return {
        lijf: [...twee((s) => [[rol(0.085, 0.34, 0.02, 0.24, s * 0.18, 0, 0, 0, 0.1), poot], [cap(0.09, 0.06, 0.05, 0.06, s * 0.18, 0, 0, PI / 2, 1, 1, 0.95), hoef], [cap(0.14, 0.1, 0, 0.44, s * 0.17), wol]]),
          [ei(0, 0.72, 0, 0.32, 0.38, 0.37), wol], [ei(0, 0.98, 0, 0.27, 0.24, 0.33), wol], ...lok(12, 0.29, 0.52, 0.09, 0.24), ...lok(12, 0.31, 0.76, 0.09, 0.22), ...lok(11, 0.26, 1.0, 0.08, 0.2, 1.2), [ei(0.17, 0.8, 0, 0.17, 0.27, 0.2), 0xfffcf4],
          [zet(new THREE.TorusGeometry(0.175, 0.045, 8, 20), 0.02, 1.13, 0, PI / 2, 0, -0.15), rood], [zet(new THREE.CylinderGeometry(0.06, 0.1, 0.14, 12), 0.22, 1.0, 0), goud], [bol(0.035, 0.22, 0.92, 0), 0x8a5a14]],
        hals: [0.02, 1.13, 0],
        kop: [[cap(0.15, 0.12, 0, 0.06, 0), wol], [ei(0.0, 0.32, 0, 0.23, 0.25, 0.22), wol], [cap(0.13, 0.16, 0.2, 0.22, 0, 0, 0, PI / 2 + 0.28, 1, 1, 1.05), wol], [ei(0.34, 0.17, 0, 0.12, 0.115, 0.135), snoet], [ei(0.445, 0.2, 0, 0.035, 0.032, 0.05), 0x3a2a26],
          ...twee((s) => [[zet(new THREE.SphereGeometry(0.13, 9, 7), -0.02, 0.36, s * 0.31, s * 0.25, 0, 0, 0.45, 0.35, 1.05), 0xe6dccb], [zet(new THREE.SphereGeometry(0.09, 8, 6), 0.02, 0.36, s * 0.31, s * 0.25, 0, 0, 0.3, 0.25, 1.05), 0xe8a898],
            ...slurf(Array.from({ length: 11 }, (_, i) => { const a = 0.5 + i * 0.46; return [-0.12 - Math.sin(a) * 0.3 + 0.1, 0.62 - Math.cos(a) * 0.27 + 0.12, s * (0.11 + i * 0.032), 0.098 - i * 0.0082]; }), hoorn)]),
          [zet(new THREE.ConeGeometry(0.075, 0.26, 7), 0.28, -0.02, 0, 0, 0, PI + 0.12), 0xefe7d8], [zet(new THREE.ConeGeometry(0.045, 0.2, 6), 0.25, -0.02, 0.05, 0.2, 0, PI), 0xd9d2c4],
          // zijn tirolerhoedje, scheef
          [zet(new THREE.CylinderGeometry(0.2, 0.21, 0.03, 20), 0.05, 0.565, 0.03, 0.18, 0, -0.1), 0x2f7a3a], [zet(new THREE.CylinderGeometry(0.08, 0.135, 0.16, 16), 0.045, 0.65, 0.045, 0.18, 0, -0.1), 0x2f7a3a], [zet(new THREE.CylinderGeometry(0.132, 0.14, 0.035, 16), 0.05, 0.6, 0.035, 0.18, 0, -0.1), rood], [zet(new THREE.CapsuleGeometry(0.028, 0.2, 4, 8), 0.0, 0.76, 0.14, 0.45, 0, 0.3, 0.45, 1, 1), 0xffe27a]],
        gezicht: gezicht({ x: 0.195, y: 0.385, z: 0.115, r: 0.085, m: [0.43, 0.115, 0.085], R: 0.13, wenk: 0x8f8478, scheel: 0.85, schuin: 0.35 }),
        tong: [[cap(0.036, 0.12, 0.46, 0.035, 0.05, 0.25, 0, 0.35, 0.55, 1, 1.1), 0xff6a86]],
        schouder: [0.02, 0.98, 0.3],
        armR: [[ei(0, -0.02, 0, 0.13, 0.15, 0.12), wol], [cap(0.09, 0.2, 0, -0.16, 0), wol], [rol(0.07, 0.24, 0, -0.38, 0), poot], [ei(0.015, -0.53, 0, 0.09, 0.08, 0.085), hoef]],
        armL: [[ei(0, -0.02, 0, 0.13, 0.15, 0.12), wol], [cap(0.09, 0.2, 0, -0.16, 0), wol], [rol(0.07, 0.24, 0, -0.38, 0), poot], [ei(0.015, -0.53, 0, 0.09, 0.08, 0.085), hoef]],
        hoog: 2.05,
      };
    },
    // ---------- Kermis: de Kermisdirecteur ----------
    kermis: () => {
      const jas = 0xd81f34, huid = 0xffd2b4, streep = (x, y, z) => (Math.floor((Math.atan2(z - Math.sign(z) * 0.15, x) + 9) * 2.6) % 2 ? 0xffffff : 0x2a2440), haar = 0x221a22;
      return {
        lijf: [...twee((s) => [[cap(0.085, 0.16, 0.06, 0.07, s * 0.15, 0, 0, PI / 2, 1, 0.9, 1), zwart], [bol(0.075, 0.01, 0.12, s * 0.15, 1.1, 0.8, 1), wit], [zet(new THREE.CylinderGeometry(0.12, 0.095, 0.42, 14, 1), 0, 0.34, s * 0.15), streep]]),
          [ei(0, 0.62, 0, 0.27, 0.2, 0.31), 0x2a2440], [ei(0.02, 0.86, 0, 0.33, 0.35, 0.36), jas], [zet(new THREE.SphereGeometry(1, 14, 12, -0.5, 1.0, PI * 0.2, PI * 0.55), 0.03, 0.86, 0, 0, PI, 0, 0.345, 0.36, 0.375), 0xfff6e6], [zet(new THREE.SphereGeometry(1, 14, 12, -0.42, 0.84, PI * 0.5, PI * 0.28), 0.035, 0.86, 0, 0, PI, 0, 0.352, 0.365, 0.38), 0xffb52e],
          ...[0.98, 0.87, 0.76].flatMap((y) => twee((s) => [[bol(0.026, 0.355 - Math.abs(y - 0.86) * 0.3, y, s * 0.165, 0.7, 1, 1, 8), goud]])), ...twee((s) => [[bol(0.11, 0, 1.08, s * 0.35, 1, 0.5, 1), goud], ...[0, 1, 2, 3, 4].map((i) => [rol(0.014, 0.1, Math.cos(i * 0.8 - 1.6) * 0.1, 1.02, s * 0.36 + Math.sin(i * 0.8 - 1.6) * 0.1 * s), goud]), [plaat([[0, 0], [0.2, 0.02], [0.16, -0.5], [0.05, -0.56]], 0.05, -0.12, 0.72, s * 0.17, 0, PI, 0.1), jas]]),
          [plaat([[0, 0.02], [0.13, 0.09], [0.13, -0.09], [0, -0.02], [-0.13, -0.09], [-0.13, 0.09]], 0.05, 0.27, 1.13, 0, 0, PI / 2), 0x8a3ad0], [bol(0.035, 0.31, 1.13, 0), 0xb86af0], [zet(new THREE.CylinderGeometry(0.13, 0.15, 0.09, 16), 0.02, 1.17, 0), wit]],
        hals: [0.02, 1.18, 0],
        kop: [[ei(0, 0.28, 0, 0.29, 0.32, 0.28), huid], [ei(0.1, 0.1, 0, 0.19, 0.13, 0.2), huid], [bol(0.062, 0.31, 0.27, 0, 1.2, 0.95, 1), 0xff9a86], ...twee((s) => [[bol(0.065, 0, 0.27, s * 0.28, 0.6, 1.1, 0.6), 0xf6bd9c], [bol(0.06, 0.225, 0.19, s * 0.18, 0.5, 0.8, 1), 0xff8a8a], [ei(-0.03, 0.3, s * 0.255, 0.1, 0.17, 0.05), haar],
            // de krulsnor
            ...slurf([[0.33, 0.185, s * 0.015, 0.036], [0.33, 0.165, s * 0.1, 0.034], [0.3, 0.17, s * 0.19, 0.027], [0.27, 0.225, s * 0.25, 0.021], [0.27, 0.285, s * 0.235, 0.016], [0.285, 0.28, s * 0.19, 0.012]], haar)]),
          // de hoge hoed
          [lathe([[0, 0], [0.24, 0], [0.4, 0.02], [0.43, 0.06], [0.4, 0.065], [0.24, 0.05]], 0, 0.47, 0, 1, 1.0), 0x1e1826], [zet(new THREE.CylinderGeometry(0.285, 0.235, 0.5, 24), 0, 0.74, 0), 0x1e1826], [zet(new THREE.CylinderGeometry(0.248, 0.242, 0.1, 24), 0, 0.565, 0), goud], [plaat(ster(0.085), 0.03, 0.262, 0.68, 0, 0, PI / 2), geel], ...slurf([[-0.05, 0.56, 0.25, 0.025], [-0.08, 0.8, 0.31, 0.055], [-0.14, 1.02, 0.34, 0.06], [-0.24, 1.14, 0.36, 0.03]], 0xff5a9e)],
        gezicht: gezicht({ x: 0.262, y: 0.355, z: 0.108, r: 0.078, m: [0.275, 0.085, 0.105], R: 0.24, wenk: haar, iris: 0x5a2a9a }),
        bril: [[zet(new THREE.TorusGeometry(0.1, 0.014, 6, 20), 0.315, 0.355, 0.108, 0, PI / 2), goud], ...slurf([[0.31, 0.26, 0.13, 0.008], [0.3, 0.1, 0.2, 0.008], [0.2, -0.05, 0.2, 0.008]], goud)],
        schouder: [0, 1.03, 0.36],
        armR: [...mouw(jas, 0.4, 0.105, 0.09), [rol(0.105, 0.08, 0, -0.4, 0), goud], ...hand(wit, -0.51, 0.1), [rol(0.02, 0.95, 0.05, -0.34, 0.02, 0, 0, 0.14), 0x1e1826], [plaat(ster(0.13), 0.05, -0.02, 0.2, 0.02, 0, PI / 2), geel], [rol(0.024, 0.05, 0.115, -0.79, 0.02, 0, 0, 0.14), goud]],
        armL: [...mouw(jas, 0.4, 0.105, 0.09), [rol(0.105, 0.08, 0, -0.4, 0), goud], ...hand(wit, -0.51, 0.1)],
        hoog: 2.35,
      };
    },
    // ---------- Dinojungle: de T-rex. Een geruit slabbetje om, vork en mes in zijn veel te kleine armpjes, en een muil die echt opengaat ----------
    dino: () => {
      const a = 0xe0572a, b = 0x9a2c1c, c = 0xffe0a6, klauw = 0xfffbea, streep = (x, y, z) => (Math.sin(x * 12 + Math.abs(z) * 9 + y * 5) > 0.6 ? b : a), buik = (x, y, z) => (x > 0.14 ? c : streep(x, y, z)), staal = 0xd8e0ea;
      const ruit = (x, y, z) => ((Math.floor((y + 9) * 11) + Math.floor((Math.atan2(z, x) + 9) * 4.2)) % 2 ? 0xffffff : rood), g = gezicht({ x: 0.13, y: 0.53, z: 0.175, r: 0.1, m: [0, 0, 0.1], R: 0.3, wenk: 0x5a160c, dik: 1.5, iris: 0x1f5a1a });
      const arm = [[bol(0.085, 0, 0, 0), a], ...slurf([[0, 0, 0, 0.075], [0.03, -0.14, 0, 0.062], [0.11, -0.24, 0, 0.055]], a), [bol(0.066, 0.12, -0.25, 0, 1.1, 0.9, 1.1, 9), a], ...[-1, 1].map((k) => [kegel(0.022, 0.09, 0.19, -0.27, k * 0.035, 0, 0, -1.9, 5), klauw])];
      return {
        lijf: [...twee((s) => [[ei(0.1, 0.09, s * 0.27, 0.27, 0.1, 0.18), a], ...[-1, 0, 1].map((k) => [kegel(0.042, 0.15, 0.37, 0.07, s * 0.27 + k * 0.105, 0, 0, -PI / 2, 6), klauw]), [ei(0, 0.32, s * 0.27, 0.21, 0.29, 0.18), a]]),
          [ei(0, 0.68, 0, 0.4, 0.43, 0.43, 26), buik], [ei(0.03, 1.0, 0, 0.32, 0.3, 0.34, 22), streep],
          ...slurf([[-0.26, 0.5, 0, 0.25], [-0.58, 0.4, 0.1, 0.19], [-0.9, 0.48, 0.24, 0.125], [-1.14, 0.7, 0.33, 0.075], [-1.24, 0.96, 0.35, 0.03]], [a, b, a, b, a]), ...[[-0.36, 0.86], [-0.34, 1.06], [-0.62, 0.62], [-0.9, 0.62]].map(([x, y], i) => [kegel(0.08 - i * 0.008, 0.2, x, y, i > 1 ? 0.12 * (i - 1) : 0, 0, 0, i > 1 ? 0.2 : 1.0, 4), b]),
          // zijn slabbetje, met een knoop in de nek
          [zet(new THREE.SphereGeometry(1, 20, 14, PI - 0.9, 1.8, PI * 0.14, PI * 0.42), 0.02, 0.8, 0, 0, 0, 0, 0.45, 0.47, 0.45), ruit], [zet(new THREE.TorusGeometry(0.235, 0.036, 7, 22), 0.02, 1.17, 0, PI / 2, 0.1), rood], ...twee((s) => [[ei(-0.25, 1.17, s * 0.07, 0.05, 0.045, 0.075, 9), rood]])],
        hals: [0.03, 1.18, 0],
        kop: [[cap(0.2, 0.1, -0.02, 0.05, 0), streep], [ei(-0.05, 0.34, 0, 0.31, 0.28, 0.31, 22), streep], [ei(0.27, 0.31, 0, 0.36, 0.19, 0.275, 24), (x, y) => (Math.sin(x * 17) > 0.45 && y > 0.4 ? b : a)], ...twee((s) => [[bol(0.034, 0.58, 0.38, s * 0.085, 1, 0.8, 1, 8), 0x5a160c], [ei(0.04, 0.5, s * 0.18, 0.15, 0.13, 0.135, 14), a]]),
          ...Array.from({ length: 11 }, (_, i) => { const w = -1.3 + i * 0.26; return [kegel(i % 2 ? 0.032 : 0.042, i % 2 ? 0.1 : 0.15, 0.25 + Math.cos(w) * 0.335, 0.2 - (i % 2 ? 0 : 0.015), Math.sin(w) * 0.25, PI, 0, 0, 6), klauw]; }),
          [ei(0.23, 0.2, 0, 0.3, 0.05, 0.22, 16), 0x7a1220], ...[[-0.02, 0.64, 0.1], [-0.17, 0.57, 0.7], [-0.29, 0.44, 1.1], [-0.33, 0.26, 1.4]].map(([x, y, w]) => [kegel(0.075, 0.2, x, y, 0, 0, 0, w, 4), b])],
        // de onderkaak: hij draait om het scharnier achteraan en hapt echt
        kaakOp: [-0.02, 0.15, 0],
        kaak: [[ei(0.27, -0.04, 0, 0.34, 0.095, 0.24, 20), (x, y) => (y < -0.05 ? c : a)], [ei(0.27, 0.012, 0, 0.285, 0.055, 0.19, 16), 0x7a1220], [ei(0.33, 0.045, 0, 0.21, 0.042, 0.115, 14), 0xff6a7a], ...Array.from({ length: 9 }, (_, i) => { const w = -1.15 + i * 0.2875; return [kegel(0.03, 0.1, 0.27 + Math.cos(w) * 0.3, 0.06, Math.sin(w) * 0.21, 0, 0, 0, 6), klauw]; })],
        gezicht: { gewoon: () => g.gewoon().slice(0, 8), lach: () => g.lach().slice(0, 4).map(([q, k], i) => [i > 1 ? q.translate(0, -0.075, 0) : q, k]), au: () => g.au().slice(0, 8).map(([q, k], i) => [i > 5 ? q.translate(0, -0.05, 0) : q, k]), boos: () => g.boos().slice(0, 8) },   // zijn mond is zijn muil: alleen ogen en wenkbrauwen
        schouder: [0.2, 0.95, 0.27],
        armR: [...arm, [rol(0.017, 0.42, 0.17, -0.12, 0), staal], [rol(0.016, 0.13, 0.17, 0.09, 0, PI / 2), staal], ...[-1, 0, 1].map((k) => [rol(0.013, 0.17, 0.17, 0.18, k * 0.055), staal])],
        armL: [...arm, [rol(0.024, 0.2, 0.17, -0.23, 0), 0x5a3a22], [doos(0.02, 0.34, 0.075, 0.17, 0.04, 0.012), staal]],
        hoog: 2.0,
      };
    },
    // ---------- Ruimte: de Alien. Drie ogen, vier armen, een veel te grote kraag en een afstandsbediening voor de zwaartekracht ----------
    ruimte: () => {
      const a = 0x86e84a, b = 0x4fb82e, mantel = 0x6a35d8, mantel2 = 0x48209a, roze = 0xff5ac8, zilver = 0xd8e0ea, donker = 0x262a44;
      // donkere vlekken op zijn schedel: platte schijfjes die net boven het vel uitkomen
      const vlekken = [[-0.5, 0.75, 0.5, 0.11], [-0.75, 0.55, -0.45, 0.13], [0.1, 0.95, 0.35, 0.07], [0.15, 0.9, -0.5, 0.085], [-0.9, 0.1, 0.3, 0.12], [-0.6, 0.0, -0.8, 0.1], [-0.35, 0.95, -0.05, 0.08], [-0.3, 0.2, 0.95, 0.09]].map(([x, y, z, r]) => { const L = Math.hypot(x, y, z), n = new THREE.Vector3(x / L, y / L, z / L), q = new THREE.SphereGeometry(r, 14, 8); q.scale(1, 0.16, 1); q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n)); q.translate(-0.04 + n.x * 0.315, 0.42 + n.y * 0.305, n.z * 0.365); return [q, b]; });
      const g = gezicht({ x: 0.235, y: 0.3, z: 0.165, r: 0.105, m: [0.235, 0.09, 0.105], R: 0.3, wenk: 0x2f7a1a, iris: 0x4a1a9a, dik: 0.9 }), o3 = [0.262, 0.545, 0], R3 = 0.1;
      const oog3 = { gewoon: () => [[bol(R3, ...o3, 0.6, 1.1, 1, 14), wit], [bol(R3 * 0.56, o3[0] + R3 * 0.46, o3[1], 0, 0.42, 1, 1, 10), 0x4a1a9a], [bol(R3 * 0.18, o3[0] + R3 * 0.7, o3[1] + R3 * 0.25, 0.02, 0.5, 1, 1, 6), wit]],
        lach: () => [[zet(new THREE.TorusGeometry(R3 * 0.8, R3 * 0.24, 7, 14, PI), o3[0] + R3 * 0.3, o3[1] - R3 * 0.3, 0, 0, PI / 2), zwart]],
        au: () => [[bol(R3, ...o3, 0.6, 1.1, 1, 14), wit], ...[-1, 1].map((k) => [zet(new THREE.CapsuleGeometry(R3 * 0.17, R3 * 1.2, 3, 6), o3[0] + R3 * 0.56, o3[1], 0, k * PI / 4), zwart])],
        boos: () => [[bol(R3, ...o3, 0.6, 1.1, 1, 14), wit], [bol(R3 * 0.38, o3[0] + R3 * 0.5, o3[1] - 0.012, 0, 0.42, 1, 1, 10), 0xd8201a], [zet(new THREE.SphereGeometry(R3 * 1.14, 14, 8, 0, PI * 2, 0, PI * 0.42), ...o3, 0, 0, -0.4, 0.66, 1.1, 1.02), b]] };
      const arm = [...mouw(mantel, 0.36, 0.11, 0.085), [rol(0.1, 0.06, 0, -0.38, 0), roze], ...hand(a, -0.48, 0.095), ...[-1, 1].map((k) => [cap(0.032, 0.08, 0.05, -0.56, k * 0.05, 0, 0, 0.3), a])];
      return {
        lijf: [...twee((s) => [[cap(0.1, 0.14, 0.05, 0.09, s * 0.17, 0, 0, PI / 2, 1, 1, 0.95), donker], [rol(0.09, 0.3, 0, 0.27, s * 0.15), zilver], [rol(0.1, 0.05, 0, 0.36, s * 0.15), roze]]),
          [ei(0.02, 0.62, 0, 0.29, 0.26, 0.31, 24), zilver], [ei(0.0, 0.88, 0, 0.26, 0.28, 0.33, 24), mantel], [zet(new THREE.TorusGeometry(0.285, 0.045, 8, 28), 0.01, 0.68, 0, PI / 2, 0, 0, 1, 1.08, 1), donker], [doos(0.05, 0.13, 0.17, 0.3, 0.68, 0), geel], [bol(0.035, 0.335, 0.68, 0, 0.6, 1, 1, 8), 0x7dff4a],
          // een planeet met een ring op zijn borst
          [bol(0.085, 0.245, 0.93, 0, 0.5, 1, 1, 14), roze], [zet(new THREE.TorusGeometry(0.125, 0.017, 6, 26), 0.27, 0.93, 0, 0, PI / 2 - 0.25, 0.35, 1, 0.42, 1), geel],
          // het tweede paar armen: in zijn zij
          ...twee((s) => [...slurf([[0, 0.86, s * 0.28, 0.062], [-0.03, 0.72, s * 0.5, 0.055], [0.09, 0.62, s * 0.33, 0.05]], a), [bol(0.075, 0.11, 0.61, s * 0.31, 1, 1, 1, 9), a]]),
          // de kraag: een waaier rond zijn achterhoofd, van binnen roze, en een cape
          ...[[0.5, 0.0, mantel2], [0.485, 0.012, roze]].map(([R, dx, k], i) => { const q = new THREE.CylinderGeometry(R, 0.2, 0.56, 26, 1, true, PI * 0.9 + (i ? 0.03 : 0), PI * 1.2 - (i ? 0.06 : 0)); q.scale(0.92, 1, 1.16); q.translate(dx - 0.05, 1.3, 0); return [q, k]; }),
          [zet(new THREE.CylinderGeometry(0.27, 0.6, 0.86, 18, 4, true, PI * 1.12, PI * 0.76), -0.06, 0.62, 0, 0, 0, 0, 0.72, 1, 1), mantel2]],
        hals: [0.02, 1.13, 0],
        kop: [[rol(0.09, 0.14, 0, -0.01, 0), a], [ei(-0.04, 0.42, 0, 0.32, 0.31, 0.37, 26), a], ...vlekken, [ei(0.05, 0.16, 0, 0.215, 0.17, 0.235, 22), a], ...twee((s) => [[ei(0.17, 0.13, s * 0.15, 0.05, 0.035, 0.05, 9), 0xb8ff7a], ...slurf([[-0.05, 0.66, s * 0.16, 0.032], [-0.07, 0.84, s * 0.25, 0.026], [0.02, 0.97, s * 0.31, 0.022]], b), [bol(0.075, 0.04, 1.03, s * 0.33, 1, 1, 1, 12), roze], [bol(0.026, 0.09, 1.06, s * 0.35, 1, 1, 1, 7), wit]])],
        gezicht: { gewoon: () => [...g.gewoon(), ...oog3.gewoon()], lach: () => [...g.lach(), ...oog3.lach()], au: () => [...g.au(), ...oog3.au()], boos: () => [...g.boos(), ...oog3.boos()] },
        schouder: [0, 1.0, 0.33],
        // rechts de afstandsbediening met de grote rode knop, links zijn straalpistool
        armR: [...arm, [doos(0.12, 0.3, 0.17, 0.11, -0.46, 0), donker], [doos(0.02, 0.09, 0.12, 0.175, -0.4, 0), 0x7dffe0], [rol(0.05, 0.04, 0.18, -0.52, 0, 0, 0, PI / 2), rood], [rol(0.012, 0.26, 0.11, -0.2, 0.05), zilver], [bol(0.035, 0.11, -0.06, 0.05, 1, 1, 1, 8), geel]],
        armL: [...arm, [doos(0.08, 0.2, 0.08, 0.03, -0.55, 0, 0, 0, 0.25), donker], [rol(0.075, 0.3, 0.05, -0.74, 0, 0, 0, 0, 0.055), zilver], ...[-0.68, -0.78].map((y) => [ring(0.085, 0.018, 0.05, y, 0, PI / 2), roze]), [bol(0.055, 0.05, -0.92, 0, 1, 1, 1, 10), 0x7dff4a]],
        hoog: 2.08,
      };
    },
    // ---------- Wereldberg: de Wereldkampioen ----------
    wereld: () => {
      const pak = 0x1b3a94, huid = 0xe8a070, cape = 0xff4a3a;
      return {
        lijf: [...twee((s) => [[doos(0.34, 0.2, 0.17, 0.04, 0.1, s * 0.18), wit], [doos(0.35, 0.05, 0.18, 0.04, 0.12, s * 0.18), cape], [cap(0.115, 0.22, 0, 0.34, s * 0.16), pak], [doos(0.06, 0.32, 0.02, 0, 0.36, s * 0.278), geel]]),
          [ei(0, 0.6, 0, 0.2, 0.18, 0.25), pak], [zet(new THREE.SphereGeometry(1, 26, 20), 0, 0.88, 0, 0, 0, 0, 0.25, 0.32, 0.37), pak], [zet(new THREE.SphereGeometry(1, 26, 16), 0.01, 1.0, 0, 0, 0, 0, 0.27, 0.2, 0.42), pak], ...regenboog.map((k, i) => [zet(new THREE.TorusGeometry(0.395, 0.032, 6, 40), 0.005, 0.8 + i * 0.042, 0.05 - i * 0.022, PI / 2 - 0.48, 0, 0, 0.66, 0.92, 1.0), k]), [zet(new THREE.TorusGeometry(0.215, 0.04, 8, 22), 0, 0.62, 0, PI / 2, 0, 0, 0.95, 1, 1.15), goud], [doos(0.04, 0.11, 0.15, 0.215, 0.62, 0), goud],
          // drie medailles
          ...[[-0.13, 0.72], [0.02, 0.78], [0.16, 0.7]].flatMap(([z, y], i) => [[doos(0.012, 0.28, 0.035, 0.265, y + 0.16, z * 0.85, z * 0.5), [rood, 0x2f7de1, 0x2fae5a][i]], [zet(new THREE.CylinderGeometry(0.07, 0.07, 0.025, 18), 0.275, y, z, 0, 0, PI / 2), goud], [plaat(ster(0.045), 0.01, 0.295, y, z, 0, PI / 2), 0xfff2b0]]),
          // de cape: hij kijkt achteruit, dus die wappert langs hem heen naar jou toe
          ...twee((s) => slurf([[-0.06, 1.12, s * 0.16, 0.05], [0.12, 1.14, s * 0.13, 0.045]], cape)), [(() => { const g = new THREE.CylinderGeometry(0.34, 0.62, 0.98, 18, 6, true, PI * 0.14, PI * 0.72), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i); p.setX(i, p.getX(i) + Math.sin(z * 11 + y * 3) * 0.03 * (0.5 - y)); } g.rotateY(PI); g.scale(0.75, 1, 1.05); g.translate(0.02, 0.62, 0); const b = g.clone(), ix = b.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } b.computeVertexNormals(); g.computeVertexNormals(); const G = [g, b]; return G[0]; })(), cape]],
        hals: [0, 1.15, 0],
        kop: [[ei(0, 0.3, 0, 0.27, 0.32, 0.26), huid], [doos(0.24, 0.2, 0.33, 0.09, 0.1, 0), huid], [ei(0.12, 0.05, 0, 0.17, 0.11, 0.18), huid], [bol(0.035, 0.27, 0.02, 0, 0.5, 1.4, 0.5), 0xcf8656], [bol(0.06, 0.29, 0.27, 0, 1.2, 1, 0.95), 0xdf9462], ...twee((s) => [[bol(0.05, 0.2, 0.17, s * 0.18, 0.5, 0.8, 1), 0xe87a58]]),
          // gouden helm met regenboogband, een ster en een bril erop
          [zet(new THREE.SphereGeometry(0.335, 24, 12, 0, PI * 2, 0, PI * 0.54), -0.02, 0.4, 0, 0, 0, 0.16, 1, 1, 0.98), goud], ...regenboog.map((k, i) => [zet(new THREE.TorusGeometry(0.334, 0.018, 6, 30, PI * 0.84), -0.02, 0.4, (i - 2.5) * 0.032, 0, 0, 0.42), k]), [ei(-0.12, 0.28, 0, 0.23, 0.2, 0.29), goud], [zet(new THREE.TorusGeometry(0.32, 0.03, 7, 26), -0.01, 0.485, 0, PI / 2, 0, 0.16), zwart], [cap(0.08, 0.24, 0.275, 0.535, 0, PI / 2, 0, 0, 0.7, 1, 1), zwart], [cap(0.06, 0.24, 0.303, 0.535, 0, PI / 2, 0, 0, 0.7, 1, 1), 0x4ad0ff], [zet(new THREE.SphereGeometry(0.032, 8, 6), 0.342, 0.555, 0.1, 0, 0, 0, 0.4, 1, 1.9), 0xeafcff], [plaat(ster(0.1), 0.04, 0.05, 0.76, 0, 0, PI / 2, 0.9), 0xfff2b0]],
        gezicht: gezicht({ x: 0.248, y: 0.365, z: 0.1, r: 0.072, m: [0.262, 0.115, 0.12], R: 0.3, wenk: 0x2a1c14, iris: 0x1b3a94, dik: 1.25 }),
        schouder: [0, 1.03, 0.41],
        armR: [...mouw(pak, 0.4, 0.12, 0.095), [rol(0.1, 0.1, 0, -0.4, 0), wit], ...hand(wit, -0.52, 0.1), // zijn beker
          [lathe([[0, 0], [0.1, 0], [0.1, 0.04], [0.035, 0.07], [0.03, 0.14], [0.1, 0.2], [0.15, 0.34], [0.15, 0.38], [0.13, 0.37], [0.09, 0.24], [0, 0.2]], 0.04, -0.62, 0.0), goud], ...twee((s) => [[ring(0.07, 0.016, 0.04, -0.34, s * 0.16, 0, PI / 2, 0, 14), goud]])],
        armL: [...mouw(pak, 0.4, 0.12, 0.095), [rol(0.1, 0.1, 0, -0.4, 0), wit], ...hand(wit, -0.52, 0.1)],
        hoog: 1.98,
      };
    },
  };
}

// alles wat ze gooien, rollen of loslaten, plus de munten en de kikker. Eén model per ding, onderkant op y = 0 (of rond het midden als het rolt: zie MIDDEN in baas3d.js)
export function baasSpul(THREE, M = modellen(THREE)) {
  const { zet, bol, doos, rol, kegel } = M, { twee, ring, slurf, plaat, ster } = vormhulp(THREE, M);
  const cap = (r, L, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => zet(new THREE.CapsuleGeometry(r, L, 6, 14), x, y, z, rx, ry, rz, sx, sy, sz);
  const ei = (x, y, z, sx, sy, sz, n = 18) => zet(new THREE.SphereGeometry(1, n, Math.round(n * 0.7)), x, y, z, 0, 0, 0, sx, sy, sz);
  return {
    kegel: () => [[doos(1.0, 0.1, 1.0, 0, 0.05, 0), 0xff5a10], [zet(new THREE.CylinderGeometry(0.1, 0.38, 1.15, 18, 5), 0, 0.66, 0), (x, y) => (Math.floor((y - 0.085) / 0.23) % 2 ? wit : 0xff6a13)]],
    vlag: () => [[doos(1.0, 0.1, 1.0, 0, 0.05, 0), 0x1f9a4a], [zet(new THREE.CylinderGeometry(0.1, 0.38, 1.15, 18, 5), 0, 0.66, 0), (x, y) => (Math.floor((y - 0.085) / 0.23) % 2 ? wit : 0x2fcf5a)], [rol(0.035, 1.3, 0, 1.7, 0), wit], [plaat([[0, 0], [0.85, -0.28], [0, -0.56]], 0.04, 0, 2.34, 0, 0, PI / 2), 0x2fcf5a]],
    pop: () => [...twee((s) => [[doos(1.5, 0.05, 0.16, 0.1, 0.03, s * 0.2), 0x2f7de1], [doos(0.24, 0.05, 0.16, 0.9, 0.12, s * 0.2, 0, 0, 0.7), 0x2f7de1]]), [bol(0.45, 0, 0.45, 0, 1, 0.95, 1), wit], [bol(0.33, 0.02, 1.02, 0), wit], [kegel(0.06, 0.3, 0.42, 1.04, 0, 0, 0, -PI / 2), 0xff7a1a], ...twee((s) => [[bol(0.05, 0.3, 1.14, s * 0.12, 1, 1, 1, 7), zwart], [rol(0.022, 0.6, 0.1, 0.72, s * 0.56, s * -1.0, 0, -0.3), 0x6a4526]]), [zet(new THREE.TorusGeometry(0.3, 0.075, 8, 18), 0, 0.8, 0, PI / 2), rood], [zet(new THREE.SphereGeometry(0.335, 14, 7, 0, PI * 2, 0, PI * 0.45), 0, 1.09, 0), rood], [bol(0.09, 0, 1.46, 0), wit], [ring(0.12, 0.02, 0.29, 1.0, 0, 0, PI / 2, -PI / 2 - 1, 10, 2), zwart]],
    baal: () => { const h = (x, y, z) => (Math.sin(Math.hypot(x, y) * 26) > 0.2 ? 0xe8c050 : 0xc99a34); return [[zet(new THREE.CylinderGeometry(1, 1, 1.7, 22, 6), 0, 0, 0, PI / 2), (x, y, z) => (Math.abs(z) > 0.8 ? h(x, y, z) : Math.sin(Math.atan2(y, x) * 24 + z * 9) > 0.1 ? 0xf0cc60 : 0xd8a83c)], ...[-0.45, 0.45].map((z) => [ring(1.012, 0.028, 0, 0, z), 0xe5352b])]; },
    ei: () => [[ei(0, 0, 0, 0.32, 0.42, 0.32), 0xfff4e2], ...[[0.2, 0.15, 0.2], [-0.24, 0.1, 0.12], [0.05, -0.2, -0.26], [0.1, 0.3, -0.14], [-0.12, -0.05, 0.28]].map(([x, y, z]) => [bol(0.05, x, y, z, 1, 1, 1, 6), 0xe0b48a])],
    fles: () => [[bol(0.34, 0, -0.08, 0, 1, 0.92, 1), 0x7dff5a], [rol(0.12, 0.32, 0, 0.32, 0), 0xd8fbe0], [rol(0.145, 0.06, 0, 0.46, 0), 0xeafff0], [rol(0.1, 0.16, 0, 0.56, 0), 0xa8703a], ...[[0.2, 0, 0.2], [-0.2, -0.12, 0.2], [0.1, -0.2, -0.24]].map(([x, y, z]) => [bol(0.09, x, y, z, 1, 1, 1, 7), 0xd8ffc8]), [ring(0.13, 0.035, 0, 0.18, 0, PI / 2), 0x8a3ad0]],
    pompoen: () => [...Array.from({ length: 8 }, (_, i) => { const a = i * PI / 4; return [ei(Math.cos(a) * 0.3, 0.6, Math.sin(a) * 0.3, 0.42, 0.56, 0.42, 12), i % 2 ? 0xff8a1a : 0xf57408]; }), ...slurf([[0, 1.1, 0, 0.1], [-0.04, 1.28, 0.03, 0.075], [-0.12, 1.38, 0.05, 0.05]], 0x4f8a2f), ...twee((s) => [[plaat([[-0.16, -0.08], [0.16, -0.08], [0, 0.16]], 0.1, 0.62, 0.76, s * 0.24, 0, PI / 2), 0xfff27a]]), [plaat([[-0.36, 0.1], [-0.18, 0.02], [-0.09, 0.09], [0, 0.0], [0.09, 0.09], [0.18, 0.02], [0.36, 0.1], [0.2, -0.17], [0.07, -0.1], [-0.05, -0.2], [-0.2, -0.17]], 0.1, 0.64, 0.45, 0, 0, PI / 2), 0xfff27a]],
    reus: () => [[zet(new THREE.IcosahedronGeometry(1, 4), 0, 0, 0), (x, y, z) => (Math.sin(x * 9 + y * 4) * Math.sin(z * 8 - y * 5) > 0.35 ? 0xc6dcf2 : 0xf8fcff)], ...[[0.7, 0.5, 0.45], [-0.6, 0.6, -0.5], [0.2, -0.85, 0.45], [-0.75, -0.4, 0.5], [0.5, 0.1, -0.85], [-0.1, 0.9, 0.4]].map(([x, y, z], i) => [bol(0.17 + (i % 3) * 0.04, x, y, z, 1, 1, 1, 8), 0xe8f4ff]), [cap(0.05, 0.4, 0.25, 0.86, -0.4, 0.8, 0, 0.6), 0x6a4526], [doos(0.5, 0.06, 0.12, -0.5, -0.1, 0.86, 0.4, 0.3, 0.6), rood]],
    pegel: () => [[zet(new THREE.ConeGeometry(0.42, 2.6, 7), 0, 1.3, 0, PI), (x, y, z) => (Math.sin(Math.atan2(z, x) * 3 + y * 2) > 0.1 ? 0xd2f6ff : 0x86d6fa)], [zet(new THREE.ConeGeometry(0.2, 1.3, 6), 0.32, 1.9, 0.14, PI), 0xb4ecff], [zet(new THREE.ConeGeometry(0.17, 1.1, 6), -0.26, 2.0, -0.2, PI), 0xe6fbff]],
    spuug: () => [[ei(0, 0, 0, 0.42, 0.34, 0.38), 0x9be02e], [bol(0.2, -0.36, 0.1, 0.1), 0xb8f04a], [bol(0.14, -0.58, 0.16, -0.05), 0x9be02e], [bol(0.09, -0.74, 0.22, 0.08), 0xb8f04a], ...[[0.2, 0.22, 0.12], [-0.05, 0.26, -0.14], [0.28, 0.02, -0.18]].map(([x, y, z]) => [bol(0.08, x, y, z, 1, 1, 1, 7), 0xe6ff9a])],
    kokos: () => [[bol(0.42, 0, 0, 0, 1.05, 1, 1, 14), (x, y, z) => (Math.sin(x * 31 + z * 17) * Math.sin(y * 27) > 0.15 ? 0x8a5a34 : 0x5f3a1e)], ...[[0.4, 0.12, 0.1], [0.4, 0.12, -0.1], [0.42, -0.05, 0]].map(([x, y, z]) => [bol(0.055, x, y, z, 1, 1, 1, 7), 0x23150c])],
    kei: () => { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + Math.sin(x * 4.1 + 1) * 0.1 + Math.sin(y * 5.3 + z * 3.1) * 0.09; p.setXYZ(i, x * q, y * q * 0.92, z * q); } g.computeVertexNormals(); return [[g, (x, y, z) => (y > 0.5 ? 0xf2f7ff : Math.sin(x * 7 + y * 3) * Math.sin(z * 6) > 0.2 ? 0x707a88 : 0x8f99a8)], [doos(0.3, 0.05, 0.05, 0.9, 0.1, 0.1, 0.4, 0, 0.5), 0x434c5a], [doos(0.26, 0.05, 0.05, 0.92, -0.12, -0.05, -0.6, 0, 0.3), 0x434c5a]]; },
    taart: () => [[zet(new THREE.CylinderGeometry(0.46, 0.34, 0.2, 20), 0, -0.12, 0), 0xe8a850], ...Array.from({ length: 14 }, (_, i) => [bol(0.075, Math.cos(i * 0.449) * 0.45, 0, Math.sin(i * 0.449) * 0.45, 1, 1, 1, 7), 0xf2bd68]), [ei(0, 0.06, 0, 0.42, 0.22, 0.42), 0xfffaf0], [ei(0.05, 0.22, 0.02, 0.28, 0.17, 0.28), wit], [ei(0, 0.34, 0, 0.14, 0.13, 0.14), 0xfffaf0], [bol(0.095, 0.02, 0.47, 0), 0xe5203a], ...slurf([[0.03, 0.54, 0, 0.014], [0.1, 0.66, 0.02, 0.012]], 0x3f8a3c)],
    bal: () => [[zet(new THREE.SphereGeometry(0.75, 24, 16), 0, 0, 0), (x, y, z) => { const k = Math.floor((Math.atan2(z, x) + PI) / (PI / 3)); return Math.abs(y) > 0.62 ? 0xffc928 : [rood, wit, 0x2f7de1, wit, 0x2fae5a, wit][k % 6]; }], [plaat(ster(0.2), 0.06, 0, 0.75, 0, PI / 2), wit]],
    kluif: () => [[rol(0.13, 1.0, 0, 0, 0, 0, 0, PI / 2, 0.13, 10), 0xfff6dc], ...[-1, 1].flatMap((k) => [-1, 1].map((s) => [bol(0.2, k * 0.54, 0, s * 0.14, 1, 0.95, 1, 10), 0xfff2d0]))],
    kuiken: () => M.trex().scale(0.44, 0.44, 0.44),   // zijn kinderen: precies hun vader, maar dan klein
    boom: () => M.boomval(),
    schotel: () => [[zet(new THREE.SphereGeometry(0.82, 24, 10), 0, 0.5, 0, 0, 0, 0, 1, 0.24, 1), 0xc4cee0], [zet(new THREE.TorusGeometry(0.8, 0.085, 8, 28), 0, 0.5, 0, PI / 2), 0x7a4ae0], [zet(new THREE.SphereGeometry(0.42, 18, 10, 0, PI * 2, 0, PI / 2), 0, 0.6, 0, 0, 0, 0, 1, 1.05, 1), 0x9af0ff], [bol(0.2, 0, 0.74, 0, 1, 1.1, 1, 12), 0x86e84a], ...twee((s) => [[bol(0.055, 0.15, 0.8, s * 0.09, 0.7, 1.2, 1, 8), zwart]]), ...Array.from({ length: 8 }, (_, i) => [bol(0.085, Math.cos(i * PI / 4) * 0.62, 0.36, Math.sin(i * PI / 4) * 0.62, 1, 0.8, 1, 8), i % 2 ? 0x7dff4a : 0xff5af0]), [zet(new THREE.CylinderGeometry(0.26, 0.4, 0.1, 18), 0, 0.29, 0), 0x7dffe0]],
    koe: () => M.koe(),
    munt: () => [[zet(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 26), 0, 0, 0, 0, 0, PI / 2), 0xffc21a], [zet(new THREE.TorusGeometry(0.58, 0.075, 8, 28), 0.0, 0, 0, 0, PI / 2), 0xffdf5a], ...[-1, 1].map((s) => [plaat(ster(0.36), 0.05, s * 0.08, 0, 0, 0, PI / 2), 0xfff0a0])],
    ster: () => [[plaat(ster(0.3, 0.14), 0.09, 0, 0, 0, 0, PI / 2), 0xffe03a]],
    // jij, als je in de kikkerdrank belandt: hij zit op je slee en kijkt vooruit (+x), dus je ziet zijn rug
    kikker: () => { const g = 0x4fc33a, l = 0x2f9a2c; return [[ei(0, 0.5, 0, 0.36, 0.3, 0.37), (x, y, z) => (Math.sin(x * 11 + 1) * Math.sin(z * 9) > 0.55 ? l : g)], [ei(0.1, 0.44, 0, 0.3, 0.24, 0.32), 0xc9f08a], [ei(0.12, 0.78, 0, 0.3, 0.2, 0.34), g], ...twee((s) => [[ei(-0.06, 0.4, s * 0.36, 0.26, 0.19, 0.13), l], [cap(0.07, 0.34, 0.12, 0.31, s * 0.42, 0, 0, PI / 2 - 0.1), g], [ei(0.36, 0.3, s * 0.45, 0.15, 0.035, 0.12), l], [rol(0.05, 0.26, 0.26, 0.4, s * 0.24, s * 0.25), g], [ei(0.32, 0.29, s * 0.28, 0.11, 0.03, 0.09), l], [bol(0.135, 0.1, 0.96, s * 0.2), g], [bol(0.1, 0.17, 0.98, s * 0.2), 0xfff6d0], [bol(0.05, 0.25, 0.99, s * 0.2), zwart]]), [ring(0.24, 0.02, 0.2, 0.76, 0, 0, PI / 2, -PI / 2 - 1.1, 14, 2.2), 0x1f6a20]]; },
  };
}
