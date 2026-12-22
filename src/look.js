// Uiterlijk van de sleeër (8 dec 2026): kleuren voor jas, muts, haar, huid, ogen, broek, sjaal en slee op het bestaande 3D-model.
// Het model is één stuk met één beschilderde textuur (Meshy). De shader herkent de vlakken aan hun kleur (in sRGB, zoals geschilderd)
// en aan de hoogte in het model (cm, voeten ±38, muts ±135): hoofd boven 97, benen onder 70, iris tussen 101 en 106 in het midden.
import * as THREE from 'three';
import { t, ord, ordSuf, dec, LANG, setLang } from './i18n.js';
export const PARTS = ['jas', 'muts', 'haar', 'huid', 'ogen', 'broek', 'sjaal', 'slee'];
export const LABEL = { jas: t('Jas'), muts: t('Muts'), haar: t('Haar'), huid: t('Huid'), ogen: t('Bril'), broek: t('Broek'), sjaal: t('Sjaal'), slee: t('Slee') };
export const PALETTE = {
  jas: ['#d8322a', '#2f7de1', '#e91e8c', '#23b26d', '#ff8a1f', '#8e44ad', '#ffc928', '#16181d'],
  muts: ['#e8b54a', '#e5352b', '#ffffff', '#16181d', '#2f7de1', '#e91e8c', '#23b26d', '#ff8a1f'],
  haar: ['#5a3a22', '#f0d27a', '#1a1410', '#b4532a', '#8a6a4a', '#d9d9d9', '#e91e8c', '#2f7de1'],
  huid: ['#f6d7c3', '#f1c3a6', '#dca484', '#c99372', '#a66e4e', '#8d5a3c', '#6b4129', '#4a2c1c'],
  ogen: ['#ff7a3d', '#2f7de1', '#3f9b5a', '#c3ccd6', '#ffc928', '#16181d', '#8e44ad', '#e91e8c'],   // sinds 16 dec: het glas van de skibril
  broek: ['#3b3f46', '#1c2740', '#16181d', '#5b2a86', '#a3262a', '#ffffff', '#2f7de1', '#23b26d'],
  sjaal: ['#3f7d4f', '#ffffff', '#ffc928', '#ff8a1f', '#2f7de1', '#e91e8c', '#e5352b', '#16181d'],
  slee: ['#c98a4b', '#7a4a28', '#e5352b', '#ffffff', '#2f7de1', '#16181d', '#23b26d', '#ffc928'],
};
// Sterrenkleuren (17 dec): twee extra kleuren per onderdeel die je met sterren opent (doelen.js). Alleen uiterlijk, dus online blijft eerlijk.
// Ze staan niet in PALETTE: computer-sleeën en "willekeurig" krijgen ze niet. Ijsblauw en limoen komen in geen enkel gewoon palet voor.
export const STAR_COLORS = ['#7de8ff', '#c6ff3a'];
export const STAR_STEPS = [[5, ['slee']], [10, ['muts']], [15, ['sjaal']], [20, ['jas', 'broek']], [25, ['haar', 'ogen']]];   // [sterren nodig, onderdelen]
export const starNeed = (part) => { const s = STAR_STEPS.find(([, p]) => p.includes(part)); return s ? s[0] : 0; };   // 0 = geen sterrenkleuren (huid)
// Goud (22 dec): elke volle week aan het dagelijkse rad (dag.js) maakt één onderdeel van goud, in deze volgorde. Niet te koop, niet met sterren te krijgen: wie van goud is, kwam
// weken na elkaar elke dag terug. Eén vaste kleur die in geen enkel palet staat; de shader geeft haar de glans, dus ook een vriend online ziet het.
export const GOUD = '#ffc52e', GOUDEN = ['slee', 'muts', 'sjaal', 'jas', 'broek', 'ogen', 'haar'];
const GLANS = `{ vec3 gV = normalize(vViewPosition), gR = reflect(-gV, normal); float gB = smoothstep(.15, .95, sin(gR.y * 5. + gR.x * 3.) * .5 + .5); totalEmissiveRadiance += goudZ * vec3(1., .62, .1) * (gB * .5 + pow(1. - max(dot(normal, gV), 0.), 3.) * .45); }`;
export const DEFAULT = Object.fromEntries(PARTS.map((k) => [k, PALETTE[k][0]]));
export const randomLook = () => Object.fromEntries(PARTS.map((k) => [k, PALETTE[k][Math.floor(Math.random() * PALETTE[k].length)]]));
// alleen geldige kleuren doorlaten (komt ook van andere toestellen binnen)
export function cleanLook(l) {
  if (!l || typeof l !== 'object') return null;
  const o = {}; for (const k of PARTS) o[k] = typeof l[k] === 'string' && /^#[0-9a-f]{6}$/i.test(l[k]) ? l[k].toLowerCase() : DEFAULT[k];
  return o;
}
export const lookKey = (l) => PARTS.map((k) => l[k]).join('');
// de standaardkleuren van vóór 16 dec (oude model) tellen ook als "niet gekozen"
const LEGACY = { ogen: '#6b4226', broek: '#1c2740' };
export const isDefault = (l, k) => !l || l[k] === DEFAULT[k] || l[k] === LEGACY[k];

// het oude kleurenpaar [jas, muts] van computer-sleeën en gasten als volledig uiterlijk; haar, huid, bril, broek en sjaal volgen vast uit het paar
export function pairLook(pair) {
  const hex = (n) => '#' + n.toString(16).padStart(6, '0'), k = (pair[0] * 7 + pair[1] * 13) >>> 0, pick = (part, n, step) => PALETTE[part][Math.floor(k / step) % n];
  return { jas: hex(pair[0]), muts: hex(pair[1]), haar: pick('haar', 5, 1), huid: pick('huid', 6, 5), ogen: pick('ogen', 8, 3), broek: pick('broek', 5, 11), sjaal: pick('sjaal', 8, 17), slee: DEFAULT.slee };
}

// Nieuw mannetje (16 dec 2026): de zones staan in een maskertextuur (zelfde uv als het model; rood = zone × 32:
// 1 jas, 2 muts, 3 haar, 4 huid, 5 bril, 6 broek, 7 sjaal). Een gekozen kleur vervangt de kleur van de zone, de lichte en donkere plekken
// van de geschilderde textuur (plooien, breisel, glans) blijven. Niet gekozen = de textuur zoals ze is. ref = hoe licht elke zone van zichzelf is.
export const ZONES = ['jas', 'muts', 'haar', 'huid', 'ogen', 'broek', 'sjaal'];
export function lookMaterial2(base, look, mask, ref) {
  const m = base.clone(), lk = ZONES.map((k) => { const c = new THREE.Color(look[k]).convertLinearToSRGB(); return new THREE.Vector4(c.r, c.g, c.b, isDefault(look, k) ? 0 : look[k] === GOUD ? 2 : 1); });
  const u = { tMask: { value: mask }, uLk: { value: lk }, uRf: { value: ZONES.map((k) => ref[k] || 0.4) } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = 'uniform sampler2D tMask; uniform vec4 uLk[7]; uniform float uRf[7]; float goudZ = 0.;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + GLANS).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, .3, goudZ);').replace('#include <map_fragment>', `#include <map_fragment>
    { int ci = int(texture2D(tMask, vMapUv).r * 7.96875 + 0.5);
      if (ci > 0 && ci < 8) { vec4 k = uLk[ci - 1];
        if (k.a > 0.5) { vec3 t = pow(max(diffuseColor.rgb, 0.0), vec3(1.0 / 2.2)); float f = dot(t, vec3(0.3, 0.59, 0.11)) / uRf[ci - 1];
          vec3 o = k.rgb * min(f, 1.25) + vec3(max(f - 1.25, 0.0) * 0.3);
          if (k.a > 1.5) { goudZ = 1.; o = mix(vec3(.52, .24, .02), vec3(1., .8, .2), clamp(f * .85, 0., 1.)); }
          diffuseColor.rgb = pow(clamp(o, 0.0, 1.0), vec3(2.2)); } } }`);
  };
  m.customProgramCacheKey = () => 'look4';
  return m;
}

// scale/yoff: hoe de posities in de geometrie zich verhouden tot het model in cm (in het spel: meter, verschoven; zie view3d prepare)
export function lookMaterial(base, look, scale = 1, yoff = 0) {
  const m = base.clone(), u = {};
  for (const k of PARTS) if (k !== 'slee') u['u_' + k] = { value: new THREE.Color(look[k]) };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'varying vec3 vLP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLP = position;');
    sh.fragmentShader = 'varying vec3 vLP; uniform vec3 ' + Object.keys(u).join(', ') + ';\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    { vec3 t = pow(max(diffuseColor.rgb, 0.0), vec3(1.0 / 2.2));
      float mx = max(t.r, max(t.g, t.b)), mn = min(t.r, min(t.g, t.b)), d = mx - mn + 1e-4, sat = d / (mx + 1e-4), h;
      if (mx == t.r) h = mod((t.g - t.b) / d, 6.0); else if (mx == t.g) h = (t.b - t.r) / d + 2.0; else h = (t.r - t.g) / d + 4.0; h /= 6.0;
      float L = dot(t, vec3(0.3, 0.59, 0.11)), y = vLP.y * ${scale.toFixed(4)} + ${yoff.toFixed(4)}, ax = abs(vLP.x) * ${scale.toFixed(4)}; vec3 o = t;
      float head = smoothstep(96.0, 99.0, y), legs = 1.0 - smoothstep(66.0, 72.0, y);
      float redh = step(h, 0.035) + step(0.95, h);
      float red = redh * step(0.12, mx) * max(step(0.86, sat), step(0.7, sat) * (1.0 - smoothstep(88.0, 92.0, y)));
      float yel = step(0.075, h) * step(h, 0.16) * step(0.38, sat) * step(0.5, mx);
      float skin = step(h, 0.09) * step(0.12, sat) * step(sat, 0.55) * step(0.6, mx);
      float brown = step(h, 0.12) * step(0.18, sat) * step(mx, 0.6) * step(0.1, mx) * (1.0 - red);
      float navy = step(0.5, h) * step(h, 0.75) * step(mx, 0.45);
      float green = step(0.22, h) * step(h, 0.45) * step(0.15, sat);
      float eye = step(101.0, y) * step(y, 106.0) * step(ax, 10.0) * brown;
      #define TO(c, ref, hi) (pow(c, vec3(1.0 / 2.2)) * clamp(L / ref, 0.0, hi))
      o = mix(o, TO(u_jas, 0.25, 1.8), red * (1.0 - head));
      o = mix(o, TO(u_muts, 0.70, 1.3), yel * head);
      o = mix(o, TO(u_huid, 0.77, 1.2), skin);
      o = mix(o, TO(u_haar, 0.29, 1.8), brown * head * (1.0 - skin) * (1.0 - eye));
      o = mix(o, TO(u_ogen, 0.29, 1.8), eye);
      o = mix(o, TO(u_broek, 0.115, 2.4), max(navy, brown * (1.0 - head)) * legs * (1.0 - skin));
      o = mix(o, TO(u_sjaal, 0.38, 1.6), green * (1.0 - legs));
      diffuseColor.rgb = pow(clamp(o, 0.0, 1.0), vec3(2.2)); }`);
  };
  m.customProgramCacheKey = () => 'look2_' + scale + '_' + yoff;
  return m;
}
// hout van de slee in de gekozen kleur (de kleur vermenigvuldigt de houtnerf; donkere delen blijven donkerder)
export function sledMaterial(base, hex, dark) {
  const m = base.clone();
  if (hex === GOUD) { m.map = null; m.color = new THREE.Color(dark ? 0xc27a08 : 0xffb51e); m.roughness = 0.3; m.metalness = 0.15; m.onBeforeCompile = (sh) => { sh.fragmentShader = 'const float goudZ = 1.;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + GLANS); }; m.customProgramCacheKey = () => 'goudslee'; return m; }
  const c = new THREE.Color(hex); if (dark) c.multiplyScalar(0.55);
  m.color = c; if (m.map) m.color.multiplyScalar(1.15); return m;
}
