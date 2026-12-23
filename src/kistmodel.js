// De kist van het samen-doel (samen.js) in drie soorten: hout met ijzer, blauw met zilver, rood met goud. Eén model voor het scherm waarop ze opengaat (kist3d.js),
// de plaatjes (tools3d/kist.mjs) en de slee die je ermee wint (sleeen3d.js).
// Maten: 1,5 breed (x), 1 diep (z, de voorkant kijkt naar +z), onderkant op y = 0. Het deksel draait rond zijn eigen nulpunt: dat komt op RAND, achteraan bovenop de bak.
const PI = Math.PI;
export const RAND = [0, 0.74, -0.5];
export const KLEUR = [
  { hout: 0xa8642c, naad: 0x6b3914, metaal: 0x8d9bb0, slot: 0xffc21a, steen: null, binnen: 0x4a240c },
  { hout: 0x2b74d8, naad: 0x164896, metaal: 0xe6eef8, slot: 0xffc21a, steen: 0x4ff0e0, binnen: 0x0e2c62 },
  { hout: 0xc01f58, naad: 0x7c0f3c, metaal: 0xffbe1a, slot: 0xfff0a8, steen: 0x3ad0ff, binnen: 0x4e0a2a },
];
// soort = 1, 2 of 3. Geeft lijsten [vorm, kleur]; het metaal apart, want dat mag blinken
export function kistModel(THREE, M) {
  const { zet, bol, doos } = M, half = (r, b, x) => zet(new THREE.CylinderGeometry(r, r, b, 22, 1, false, 0, PI).rotateZ(PI / 2), x, 0, 0.5, 0, 0, 0, 1, 0.8, 1);
  const munt = (x, y, z, a, b, r = 0.13) => zet(new THREE.CylinderGeometry(r, r, 0.035, 14), x, y, z, a, b, 0);
  return {
    bak(soort) {
      const k = KLEUR[soort - 1], hout = [[doos(1.5, 0.7, 1, 0, 0.36, 0), k.hout]], metaal = []; for (const y of [0.24, 0.46]) hout.push([doos(1.508, 0.02, 1.008, 0, y, 0), k.naad]);
      for (const x of [-0.22, 0.2]) hout.push([doos(0.02, 0.62, 1.006, x, 0.36, 0), k.naad]);
      metaal.push([doos(1.58, 0.11, 1.08, 0, 0.055, 0), k.metaal], ...[-1, 1].flatMap((s) => [[doos(1.58, 0.09, 0.1, 0, 0.7, s * 0.49), k.metaal], [doos(0.1, 0.09, 1.08, s * 0.74, 0.7, 0), k.metaal]])); hout.push([doos(1.4, 0.02, 0.9, 0, 0.712, 0), k.binnen]);
      for (const x of [-0.52, 0.52]) { metaal.push([doos(0.17, 0.72, 1.07, x, 0.37, 0), k.metaal]); for (const y of [0.2, 0.37, 0.54]) metaal.push([bol(0.036, x, y, 0.54, 1, 1, 0.6, 8), soort === 3 ? 0xfff0a8 : k.slot]); }
      for (const s of [-1, 1]) metaal.push([zet(new THREE.TorusGeometry(0.15, 0.035, 8, 16, PI), s * 0.82, 0.42, 0, PI, PI / 2, 0), k.metaal], ...[-1, 1].map((q) => [bol(0.06, s * 0.79, 0.42, q * 0.15, 0.7, 1, 1, 8), k.slot]));
      metaal.push([doos(0.4, 0.34, 0.07, 0, 0.55, 0.53), k.slot]); hout.push([bol(0.055, 0, 0.56, 0.565, 1, 1, 0.4, 10), 0x23130a], [doos(0.045, 0.12, 0.03, 0, 0.49, 0.565), 0x23130a]);
      return { hout, metaal };
    },
    deksel(soort) {
      const k = KLEUR[soort - 1], hout = [[half(0.5, 1.5, 0), k.hout], [doos(1.48, 0.02, 0.98, 0, 0.005, 0.5), k.binnen]], metaal = [];
      for (const a of [0.62, 1.2, 1.94, 2.52]) hout.push([zet(new THREE.BoxGeometry(1.506, 0.022, 0.022), 0, Math.sin(a) * 0.4, 0.5 + Math.cos(a) * 0.5, -a), k.naad]);
      for (const x of [-0.52, 0.52]) { metaal.push([half(0.535, 0.17, x), k.metaal]); for (const a of [0.45, 1.05, PI / 2, 2.1]) metaal.push([bol(0.036, x, Math.sin(a) * 0.43, 0.5 + Math.cos(a) * 0.54, 1, 1, 1, 8), soort === 3 ? 0xfff0a8 : k.slot]); }
      metaal.push([doos(1.58, 0.08, 1.08, 0, 0.045, 0.5), k.metaal], [doos(0.22, 0.2, 0.08, 0, 0.0, 1.04), k.slot]);
      if (k.steen) { hout.push([zet(new THREE.OctahedronGeometry(0.13, 0), 0, 0.36, 0.72, 0.6, 0.3, 0, 1.15, 0.8, 1), k.steen]); metaal.push([zet(new THREE.TorusGeometry(0.15, 0.03, 8, 20), 0, 0.345, 0.715, -0.9, 0, 0), k.slot]); }
      return { hout, metaal };
    },
    // wat erin zit: een berg munten met een paar edelstenen; hoe mooier de kist, hoe hoger de berg
    schat(soort) {
      const goud = [[bol(0.66, 0, 0.6, 0, 1.06, 0.3 + soort * 0.07, 0.7, 18), 0xffb81a]], steen = [], top = (x, z) => 0.6 + 0.66 * (0.3 + soort * 0.07) * Math.sqrt(Math.max(0, 1 - (x / 0.7) ** 2 - (z / 0.46) ** 2));
      for (let i = 0; i < 34; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 34), x = Math.cos(a) * q * 0.66, z = Math.sin(a) * q * 0.42; goud.push([munt(x, top(x, z) + 0.02, z, Math.sin(i * 1.7) * 0.7, i, 0.12 + (i % 3) * 0.012), i % 3 ? 0xffc928 : 0xffe07a]); }
      for (const [x, z, k, r] of [[-0.34, 0.18, 0xff2f5a, 0.13], [0.3, 0.2, 0x2fd6ff, 0.14], [0.02, 0.06, 0x3be06a, 0.12], [0.46, -0.1, 0xb05aff, 0.11], [-0.1, -0.2, 0xff8a2a, 0.12]].slice(0, soort + 2)) steen.push([zet(new THREE.OctahedronGeometry(r, 0), x, top(x, z) + 0.09, z, 0.5, x * 4, 0.2), k]);
      return { goud, steen };
    },
  };
}
// alles in één vorm: de bak, het deksel (hoek = hoe ver open, in radialen) en eventueel de schat
export function kistVorm(THREE, M, soort, hoek = 0) {
  const K = kistModel(THREE, M), b = K.bak(soort), d = K.deksel(soort), l = [...b.hout, ...b.metaal], D = [...d.hout, ...d.metaal];
  for (const [g] of D) { g.rotateX(-hoek); g.translate(...RAND); } l.push(...D); if (hoek) { const s = K.schat(soort); l.push(...s.goud, ...s.steen); }
  return M.lijm(l);
}
