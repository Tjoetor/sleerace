// Onderdelen uit de winkel als vorm op de slee en op het kind (17 dec 2026): bobkuip, brede ski's, buisframe, helmen, grote skibril, boots.
// De vormen komen uit assets/onderdelen.glb (gemaakt in Blender: tools3d/blender/onderdelen.py). Dit bestand wordt gedeeld door het spel (view3d.js)
// en door het voorbeeld in Mijn sleeër (preview.js). Alleen beeld: aan het rijden verandert dit niets (dat doet shop.js).
// Eén stof voor alle onderdelen; in de alfa van het kleurplaatje staat waar de kleur van het kind komt (kuip, ski's en zit = kleur van de slee, helm = kleur van de muts).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export * from './gear.js';
// kleine hemel om in te spiegelen (chroom, spiegelglas, lak): blauw boven, licht aan de einder, sneeuw onder, een warme zon
let envTex = null;
export function gearEnv() {
  if (envTex) return envTex;
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, '#3f6fd0'); gr.addColorStop(0.34, '#8fb4ee'); gr.addColorStop(0.485, '#fff1dc'); gr.addColorStop(0.515, '#ffffff'); gr.addColorStop(0.7, '#e6eefb'); gr.addColorStop(1, '#aebcd6');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 64);
  const sun = g.createRadialGradient(30, 22, 0, 30, 22, 16); sun.addColorStop(0, 'rgba(255,244,214,1)'); sun.addColorStop(0.3, 'rgba(255,214,150,0.75)'); sun.addColorStop(1, 'rgba(255,200,130,0)'); g.fillStyle = sun; g.fillRect(0, 0, 128, 64);
  const rim = g.createLinearGradient(0, 26, 0, 33); rim.addColorStop(0, 'rgba(70,96,128,0)'); rim.addColorStop(0.6, 'rgba(70,96,128,0.5)'); rim.addColorStop(1, 'rgba(70,96,128,0)'); g.fillStyle = rim; g.fillRect(0, 26, 128, 7);   // bergen aan de einder: geeft chroom iets om te spiegelen
  envTex = new THREE.CanvasTexture(c); envTex.mapping = THREE.EquirectangularReflectionMapping; envTex.colorSpace = THREE.SRGBColorSpace; return envTex;
}
// de stof in een kleur (gedeeld per kleur)
const tinted = new Map();
export function gearMat(base, hex) {
  const key = base.uuid + hex; let m = tinted.get(key); if (m) return m;
  m = base.clone(); const u = { uTint: { value: new THREE.Color(hex) } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = 'uniform vec3 uTint;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    #ifdef USE_MAP
      diffuseColor.rgb *= mix(vec3(1.0), uTint, clamp((1.0 - sampledDiffuseColor.a) * 2.0, 0.0, 1.0)); diffuseColor.a = opacity;
    #endif`);
  };
  m.customProgramCacheKey = () => 'gear1';
  tinted.set(key, m); return m;
}
// Het ingelezen bestand klaarzetten: per onderdeel één vorm; de boots ook gespiegeld voor de rechtervoet.
export function prepareGear(gltf, maxAniso = 1) {
  gltf.scene.updateMatrixWorld(true); const geo = {}; let mat = null;
  for (const node of gltf.scene.children) {
    const list = []; node.traverse((o) => { if (o.isMesh) { list.push(o.geometry.clone().applyMatrix4(o.matrixWorld)); if (!mat) mat = o.material; } });
    if (list.length) geo[node.name] = list.length === 1 ? list[0] : mergeGeometries(list);
  }
  if (!mat) throw new Error('onderdelen: geen vormen');
  for (const t of [mat.map, mat.normalMap, mat.roughnessMap]) if (t) t.anisotropy = maxAniso;
  mat.envMap = gearEnv(); mat.envMapIntensity = 1.0; mat.transparent = false;
  for (const id of ['boot1', 'boot2', 'boot3']) if (geo[id]) {   // rechts = spiegelbeeld (de rechtervoet staat 11 mm verder van het midden)
    const r = geo[id].clone(); r.applyMatrix4(new THREE.Matrix4().makeTranslation(-0.011, 0, 0).multiply(new THREE.Matrix4().makeScale(-1, 1, 1)));
    const ix = r.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } geo[id + 'R'] = r;
  }
  return { geo, mat, boots: new Map() };
}
// beide boots in één vorm, op hun plaats in deze houding (bones = kid2.bakeAll().bones[houding])
let bonesN = 0;
export function bootsGeo(G, id, pose, bones) {
  if (!G.geo[id] || !bones || !bones.LeftFoot || !bones.RightFoot) return null;
  const key = id + pose + (bones.gearId || (bones.gearId = ++bonesN)); let g = G.boots.get(key); if (g) return g;   // per model (fijn en licht) een eigen stel: de voeten staan niet gegarandeerd op dezelfde plek
  g = mergeGeometries([G.geo[id].clone().applyMatrix4(bones.LeftFoot), G.geo[id + 'R'].clone().applyMatrix4(bones.RightFoot)]); G.boots.set(key, g); return g;
}
// Kerstmanpak: de baard en de punt van de muts wapperen in de rijwind. De vormen staan in de rusthouding van het kind (meter, kijkt naar +z),
// dus het hoekpunt zelf zegt hoeveel het mag bewegen: de baard meer naar onderen, de muts meer naar de punt. Riem en bontranden staan stil
// (die zitten lager dan 1 m of hoger dan de kin). Elke slee met het pak heeft een eigen kopie van de stof met zijn eigen wind (0 = stil,
// 1 = hard); de shader is voor iedereen dezelfde, dus er komt geen nieuwe bij als iemand het pak aantrekt. KERST_TIME loopt voor iedereen.
export const KERST_TIME = { value: 0 };
export function kerstMat(base) {
  const m = base.clone(), u = { uWind: { value: 0.15 }, uTime: KERST_TIME };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'uniform float uWind; uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec3 p = transformed;
      float wb = clamp((1.27 - p.y) / 0.2, 0.0, 1.0) * step(1.0, p.y) * step(0.0, p.z + 0.03);           // baard: hoe lager, hoe losser
      float wh = clamp((-0.12 - p.z) / 0.25, 0.0, 1.0) * step(1.5, p.y);                                    // muts: hoe verder naar de punt, hoe losser
      float a = 0.25 + uWind, t = uTime * (5.0 + 7.0 * uWind);
      transformed.z -= wb * a * (0.035 + 0.015 * sin(t + p.y * 18.0));
      transformed.x += wb * a * 0.02 * sin(t * 1.3 + p.y * 14.0 + p.x * 9.0);
      transformed.y += wh * a * 0.05 * sin(t * 0.9 + p.z * 8.0);
      transformed.x += wh * a * 0.045 * sin(t * 1.1 + 1.7 + p.z * 6.0);
      transformed.z -= wh * a * 0.03 * (1.0 + sin(t * 1.4 + p.z * 5.0)); }`);
  };
  m.customProgramCacheKey = () => 'kerst1';
  m.userData.wind = u.uWind; return m;
}
