// Uiterlijk van de sleeër (8 dec 2026): kleuren voor jas, muts, haar, huid, ogen, broek, sjaal en slee op het bestaande 3D-model.
// Het model is één stuk met één beschilderde textuur (Meshy). De shader herkent de vlakken aan hun kleur (in sRGB, zoals geschilderd)
// en aan de hoogte in het model (cm, voeten ±38, muts ±135): hoofd boven 97, benen onder 70, iris tussen 101 en 106 in het midden.
import * as THREE from 'three';
import { t, ord, ordSuf, dec, LANG, setLang } from './i18n.js';
export const PARTS = ['jas', 'muts', 'haar', 'huid', 'ogen', 'broek', 'sjaal', 'slee'];
export const LABEL = { jas: t('Jas'), muts: t('Muts'), haar: t('Haar'), huid: t('Huid'), ogen: t('Ogen'), broek: t('Broek'), sjaal: t('Sjaal'), slee: t('Slee') };
export const PALETTE = {
  jas: ['#d8322a', '#2f7de1', '#e91e8c', '#23b26d', '#ff8a1f', '#8e44ad', '#ffc928', '#16181d'],
  muts: ['#e8b54a', '#e5352b', '#ffffff', '#16181d', '#2f7de1', '#e91e8c', '#23b26d', '#ff8a1f'],
  haar: ['#5a3a22', '#f0d27a', '#1a1410', '#b4532a', '#8a6a4a', '#d9d9d9', '#e91e8c', '#2f7de1'],
  huid: ['#f6d7c3', '#f1c3a6', '#dca484', '#c99372', '#a66e4e', '#8d5a3c', '#6b4129', '#4a2c1c'],
  ogen: ['#6b4226', '#2f7de1', '#3f9b5a', '#7a8794', '#9c7a3c', '#16181d', '#8e44ad', '#39c6f0'],
  broek: ['#1c2740', '#16181d', '#3b3f46', '#5b2a86', '#a3262a', '#ffffff', '#2f7de1', '#23b26d'],
  sjaal: ['#3f7d4f', '#ffffff', '#ffc928', '#ff8a1f', '#2f7de1', '#e91e8c', '#e5352b', '#16181d'],
  slee: ['#c98a4b', '#7a4a28', '#e5352b', '#ffffff', '#2f7de1', '#16181d', '#23b26d', '#ffc928'],
};
export const DEFAULT = Object.fromEntries(PARTS.map((k) => [k, PALETTE[k][0]]));
export const randomLook = () => Object.fromEntries(PARTS.map((k) => [k, PALETTE[k][Math.floor(Math.random() * PALETTE[k].length)]]));
// alleen geldige kleuren doorlaten (komt ook van andere toestellen binnen)
export function cleanLook(l) {
  if (!l || typeof l !== 'object') return null;
  const o = {}; for (const k of PARTS) o[k] = typeof l[k] === 'string' && /^#[0-9a-f]{6}$/i.test(l[k]) ? l[k].toLowerCase() : DEFAULT[k];
  return o;
}
export const lookKey = (l) => PARTS.map((k) => l[k]).join('');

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
  const m = base.clone(); const c = new THREE.Color(hex); if (dark) c.multiplyScalar(0.55);
  m.color = c; if (m.map) m.color.multiplyScalar(1.15); return m;
}
