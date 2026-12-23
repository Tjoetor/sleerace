// De look van een gouden piste (goud.js). Op elke berg hetzelfde herkenbare licht: een lage gouden zon, een oranje horizon, paars bovenin en paarse schaduwen.
// Alle bomen zijn van goud (de sneeuw erop blijft wit), net als de paaltjes en de startpoort. En op de baan liggen de munten.
import { baasSpul } from './bazen3d.js';
import { modellen } from './dieren3d.js';
import { zweeft } from './zweefbaan.js';

export const PAAL = 0xffb81a, POORT = '#d98a00';
// het licht: hier staan volle waarden, want de wereld van deze piste heeft haar eigen lucht al gezet. Komt dus na alle andere luchten.
export function goudLicht({ THREE, W, scene, sky, HAZE, sun, hemi }) {
  const u = sky.material.uniforms, ruimte = zweeft(W);   // de ruimte, de regenboog en het wormgat hebben hun eigen hemel
  HAZE.setHex(0xffc58c); scene.fog.color.copy(HAZE); if (!ruimte) scene.fog.density = Math.max(0.0003, Math.min(scene.fog.density, 0.0012));
  u.cHor.value = new THREE.Color(0xffbe55); u.cMid.value.setHex(0xff8f5e); u.cZen.value.setHex(0x6b35ad); u.uWarm.value = 1; u.uCloud.value = ruimte ? 0 : 1; u.uPanoTint.value.setRGB(1.3, 0.86, 0.6);
  u.cVer.value.setHex(0xe08a5a); u.cDicht.value.setHex(0xa8553c); u.cBerg.value.setHex(0xc86a3a); u.cTop.value.setHex(0xffe9b0);
  sun.color.setHex(0xffc24a); sun.intensity = 10; hemi.color.setHex(0xc090e8); hemi.groundColor.setHex(0xffb45a); hemi.intensity = 1.12;
  if (W.basis === 'mijn') {   // onder de grond schijnt geen zon: dit is een goudmijn, donker met een warme gloed
    HAZE.setHex(0x5a3210); scene.fog.color.copy(HAZE); scene.fog.density = 0.003; u.cHor.value = HAZE; u.cMid.value.setHex(0x3a1c08); u.cZen.value.setHex(0x140803); u.uWarm.value = 0; u.uCloud.value = 0;
    sun.color.setHex(0xffc060); sun.intensity = 1.5; hemi.color.setHex(0xffd488); hemi.groundColor.setHex(0xb0641c); hemi.intensity = 2.7;
  }
}
// de bomen: wat niet wit is, wordt goud met licht en donker. Ook de verre bomen: die zijn een foto van deze stof
export function goudBoom(m) {
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 k = diffuseColor.rgb; float wit = min(k.r, min(k.g, k.b)), l = dot(k, vec3(0.3, 0.55, 0.15)); vec3 g = mix(vec3(0.5, 0.19, 0.01), vec3(1.25, 0.8, 0.1), clamp(l * 5.0 + 0.1, 0.0, 1.0));
        diffuseColor.rgb = mix(g, k, smoothstep(0.42, 0.72, wit)); }`);
  };
  m.customProgramCacheKey = () => key + '|goud'; return m;
}
// de achtergrond van een wereld (nevels, planeten, het land in de verte) is een tekening zonder licht: die kleurt mee
export function goudVer({ THREE, scene }) {
  const g = new THREE.Color(1.28, 0.9, 0.62);
  scene.traverse((o) => { const m = o.material; if (!m || Array.isArray(m) || !(o.renderOrder <= -3.5) || !m.color || m.isShaderMaterial || m.userData.goud) return; m.userData.goud = true; m.color.multiply(g); });
}

// de munten: één model, honderd plekken. Ze draaien en wippen in een golf, zodat een sliert op je af rolt.
// vormen = iets anders dan munten (de cadeaus en klokken van een expeditie, ding3d.js): een of meer modellen, om de beurt
export function muntBeeld({ THREE, W, scene, F, bankY, glow, vormen, groot = 0.98, vonk = [0xffe27a, 0xffb01a] }) {
  const M = modellen(THREE), N = W.munten.length, NUL = new THREE.Matrix4().makeScale(0, 0, 0), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), V = new THREE.Vector3(), S = new THREE.Vector3();
  // de munt geeft zelf wat licht in haar eigen geel: anders verdwijnt ze in al dat oranje. En er loopt een glans over
  const stof = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0 }), uT = { value: 0 }, eigen = vormen ? 0.42 : 0.6;
  stof.onBeforeCompile = (sh) => { sh.uniforms.uT = uT; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPl = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPl; uniform float uT;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += vColor.rgb * ${vormen ? 'vec3(0.42)' : 'vec3(0.62, 0.6, 0.5)'}; { float b = vPl.y + vPl.x * 0.5 + vPl.z * 0.5 + 1.6 - mod(uT * 2.4, 5.0); totalEmissiveRadiance += vec3(1.0, 0.9, 0.6) * smoothstep(0.24, 0.0, abs(b)) * 0.9; }`); };
  stof.customProgramCacheKey = () => 'goudmunt' + eigen;
  const lijst = vormen || [baasSpul(THREE, M).munt], K = lijst.length, ims = lijst.map((v, k) => { const im = new THREE.InstancedMesh(M.lijm(v()), stof, Math.ceil((N - k) / K)); im.frustumCulled = false; im.castShadow = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(im); for (let i = 0; i < im.count; i++) im.setMatrixAt(i, NUL); return im; });
  const zet = (i, m) => { const im = ims[i % K]; im.setMatrixAt(Math.floor(i / K), m); im.instanceMatrix.needsUpdate = true; };
  // elke munt ligt vast op haar plek: die rekenen we één keer uit
  const plek = W.munten.map((m) => { W.paths[m.path].at(m.s, F); return { x: F.x + Math.cos(F.th) * m.d, y: F.y + bankY(F, m.d) + 1.05, z: F.z + Math.sin(F.th) * m.d, th: F.th }; });
  const was = new Uint8Array(N);
  return {
    tik(t, pl) {   // pl = de slee van de speler
      uT.value = t;
      for (let i = 0; i < N; i++) {
        const m = W.munten[i], p = plek[i], y = p.y + m.h, u = m.weg ? (t - m.weg) / 0.28 : 0, ver = m.path === pl.path ? m.s - pl.s : Math.hypot(p.x - pl.x, p.z - pl.z);
        if (u >= 1 || ver < -9 || ver > 190) { if (was[i]) { zet(i, NUL); was[i] = 0; } continue; }
        if (m.weg && was[i] !== 2) { for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + i; glow(p.x, y, p.z, Math.sin(p.th) * pl.v * 0.85 + Math.cos(a) * 3.4, 1.5 + Math.sin(a) * 3.4, -Math.cos(p.th) * pl.v * 0.85, 0.38, 0.22, 0.05, vonk[(k + i) % vonk.length], 1, 4, 6); } }
        const f = m.weg ? u : 0, wip = Math.sin(t * 4.2 - m.s * 0.32) * 0.13, gr = groot * (1 - f * f);
        // opgepakt: ze vliegt nog even met je mee, omhoog
        E.set(0, -p.th - Math.PI / 2 + t * (vormen ? 1.7 : 2.6) - m.s * 0.16 + f * 9, 0); zet(i, M4.compose(V.set(p.x + Math.sin(p.th) * pl.v * f * 0.24, y + wip + f * 2.3, p.z - Math.cos(p.th) * pl.v * f * 0.24), Q.setFromEuler(E), S.setScalar(gr))); was[i] = m.weg ? 2 : 1;
      }
    },
  };
}
