// Beeld: 3D-proef. Zelfde functies als view.js (grijze versie), maar in de echte look:
// het kind van Meshy op de slee, sneeuw, sparren, bergen en dal. De spelregels, de baan en het scherm eromheen zijn ongewijzigd;
// build3d.mjs bundelt het spel met dit bestand in de plaats van view.js en schrijft alleen docs/3d/.
// Alles behalve de vier modellen in docs/3d/assets/ wordt bij het laden uitgerekend of getekend (geen andere bestanden).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { uitpak } from './uitpak.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { lookMaterial, lookMaterial2, pairLook, sledMaterial, lookKey, DEFAULT as LOOK0 } from './look.js';
import { bakeAll, REF as KREF, CRASH , hatless } from './kid2.js';
import { prepareGear, gearMat, bootsGeo, GEAR_FILE, NO_GEAR, SLED_KEEP, cleanGear, gearKey, gearTint, wearsHelmet, KERST_FILE, KERST_PARTS, KERST_TIME, kerstMat, kerstLook, wearsSanta } from './gear3d.js';
import { DS, bankY, bankYi, reliefH, mogulH, pipeH, railAt } from './track.js';
import { buildProps } from './props.js';
import { dierenBeeld } from './dieren3d.js';
import { kicksBeeld } from './kicks3d.js';
import { stuntsBeeld } from './stunts3d.js';
import { kickBeeld, huidVan } from './kick3d.js';
import { RUGVEL } from './rug3d.js';
import { peil } from './meer.js';
import { EIGENRAND } from './rug3d.js';
import { ruimteBeeld } from './ruimte3d.js';
import { portaalBeeld, knipBaan } from './portaal3d.js';
import { jagerBeeld } from './jagers3d.js'; import { schietBeeld } from './schiet3d.js'; import { kick9Beeld } from './kick9beeld.js'; import { kick10Beeld } from './kick10beeld.js'; import { kick11Beeld } from './kick11beeld.js'; import { kick12Beeld } from './kick12beeld.js'; import { kick13Beeld } from './kick13beeld.js'; import { webOp } from './kick13.js'; import { WIEK, wiekOp, WENS, reusNu } from './kick12.js'; import { weerBeeld } from './weer.js';
import { lawineBeeld, rolBeeld, rolt, ROLHOOG, rolhoek, hopje } from './lawine3d.js'; import { meerollen } from './lawine.js';
import { LIAAN, liaanOp } from './stunts.js';
import { baasBeeld } from './baas3d.js';
import { wegvrij } from './wegvrij.js';
import { isTover, toverKleuren, toverBoom, toverLucht, toverDecor, pompoen } from './toverdecor.js';
import { maakBoostFx } from './boostfx.js';
import { luchtVan } from './werelden.js';
import { bundelaar } from './bundel.js';
import { thema, set as spulSet, vlokVan } from './spullen.js';
import { VLOKKEN, vlokVorm } from './vlokken.js';
import { trucKlok, botTruc } from './trucs.js';
import { trucBeeld } from './truc3d.js';
import { spoorBeeld } from './spoor3d.js';
import { spullen3d, blokGrond, blokTeken, blokGloed } from './spullen3d.js';
import { sliertBeeld } from './sliert3d.js';
import { goudLicht, goudBoom, goudVer, muntBeeld, PAAL, POORT } from './goud3d.js';
import { expBeeld, dingBeeld } from './exp3d.js';
import { grijperBeeld } from './grijper3d.js';
import { zweeft, zweefbaan } from './zweefbaan.js';
import { T } from './tune.js';
import { sleeen } from './sleeen3d.js';
import { PB, pbWanted, pbSeen, isFall, fallDur, pbVariant, pbAct, pbAlpha, pbCurve, pbSigma, pbVeer } from './beheerder.js';
import { PB_FILE, PB_LOOK, prepareBeheerder, bakeBeheerder } from './beheerder3d.js';

import { t, ord, ordSuf, dec, LANG, setLang } from './i18n.js';
import { veel, kijkVeel, toonVeel, maakLos, kijkLos, naLos } from './veel.js';
import { KONING, JACHT, koningZone, koningT, wrapS, BALLON } from './feest.js';
// Sfeer (dec 2026): verre dingen worden eerst blauwer en pas dan wit in de nevel (luchtperspectief). Geldt voor alle materialen van deze versie;
// de mistkleur blijft de basis, dus nacht en grot kleuren gewoon mee.
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
  #ifdef FOG_EXP2
    float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
  #else
    float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
  #endif
  gl_FragColor.rgb = mix( gl_FragColor.rgb, mix( fogColor * vec3( 0.66, 0.8, 1.0 ), fogColor, fogFactor * fogFactor ), fogFactor );
#endif`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const YAXIS = new THREE.Vector3(0, 1, 0);
const smooth01 = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- ruis ----------
function hash2(ix, iz) { let h = Math.imul(ix | 0, 374761393) ^ Math.imul(iz | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz), b = hash2(ix + 1, iz), c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, z, oct = 4) { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < oct; i++) { s += a * vnoise(x * f + i * 13.7, z * f - i * 7.3); n += a; f *= 2.03; a *= 0.5; } return s / n; }
function ridged(x, z, oct = 4) { const wx = (vnoise(x * 0.7 + 31, z * 0.7 - 12) - 0.5) * 0.5, wz = (vnoise(x * 0.7 - 5, z * 0.7 + 44) - 0.5) * 0.5; x += wx; z += wz; let s = 0, a = 0.5, f = 1, w = 1, n = 0; for (let i = 0; i < oct; i++) { let v = 1 - Math.abs(vnoise(x * f + i * 17.3, z * f - i * 9.1) * 2 - 1); v *= v; s += v * a * w; n += a; w = clamp(v * 1.8, 0.15, 1); f *= 2.1; a *= 0.5; } return s / n; }

// ---------- wisselen van wereld zonder de pagina te herladen (22 dec, Andy: "Het zou 1 vloeiende ervaring moeten zijn") ----------
// Wat bij elke piste hetzelfde is, blijft hier staan: de 3D-motor (met al zijn shaders), de modellen, de grote texturen. bouwView is een generator:
// main.js laat hem in kleine hapjes werken, zodat het scherm intussen blijft bewegen en je vinger meteen antwoord krijgt.
const GL = { renderer: null, level: 2, files: new Map(), tex: new Map(), blijf: new Set(), model: null, fps: null, beurt: 0, tekent: false, stof: new Map(), shader: new Map(), los: null, laatst: new Map() };
// Wie veel pistes na elkaar rijdt, mag het geheugen niet laten vollopen: een iPhone sluit de pagina dan zonder iets te zeggen. Elke wereld heeft een nummer (GL.beurt).
// Staat er een nieuwe wereld, dan gaan alle stoffen van de vorige weg (GL.stof), en daarmee ook alles waar ze nog naar keken. Shaders maken duurt lang: die houden we zelf vast (GL.shader),
// net als de getekende plaatjes met een naam (GL.laatst), tot het er te veel worden; dan gaat weg wat het langst niet meer gebruikt werd. Test: test/geheugen.mjs.
{ const P = THREE.Material.prototype, E = THREE.EventDispatcher.prototype;   // three luistert naar 'dispose' zodra een stof haar shader krijgt, en houdt daarmee op als ze opgeruimd is
  P.addEventListener = function (t, f) { if (t === 'dispose' && GL.tekent) { GL.stof.set(this, GL.beurt); if (!GL.los && !this.alphaTest && !this.alphaToCoverage && !this.displacementMap) GL.los = f; } E.addEventListener.call(this, t, f); };   // GL.los: zo laat three een shader los
  P.removeEventListener = function (t, f) { if (t === 'dispose') GL.stof.delete(this); E.removeEventListener.call(this, t, f); }; }
const SHADERS = 150, DOEKEN = 64e6;   // zoveel shaders en zoveel bytes aan getekende plaatjes mogen er blijven staan
const doekMaat = (t) => (t && t.image ? t.image.width * t.image.height * 5.4 : 0);   // met de kleinere versies erbij
function houVast(p) {   // een lege stof die alleen deze shader vasthoudt: gooi je haar weg, dan laat three hem los
  const h = new THREE.Material(); GL.renderer.properties.get(h).programs = new Map([[p.cacheKey, p]]); p.usedTimes++; h.addEventListener('dispose', GL.los); GL.shader.set(p, [h, GL.beurt]);
}
function ruimOp(nu) {   // nu = de stoffen van de wereld die er staat
  const L = GL.renderer.info.programs;
  if (GL.los) for (const p of L) if (!GL.shader.has(p) && !/Shader/.test(p.type)) houVast(p);   // een eigen shader (ShaderMaterial) kent three niet meer terug: die mag gewoon weg
  for (const [m, b] of [...GL.stof]) if (nu.has(m)) GL.stof.set(m, GL.beurt); else if (b < GL.beurt && !GL.blijf.has(m)) m.dispose();
  for (const [p, v] of GL.shader) if (p.usedTimes > 1) v[1] = GL.beurt;
  const over = L.length - SHADERS; if (over > 0) for (const [p, v] of [...GL.shader].filter(([p]) => p.usedTimes === 1).sort((a, b) => a[1][1] - b[1][1]).slice(0, over)) { GL.shader.delete(p); v[0].dispose(); }
  const l = [...GL.laatst].sort((a, b) => a[1] - b[1]); let som = 0; for (const [k] of l) som += doekMaat(GL.tex.get(k));
  for (const [k, b] of l) { if (som <= DOEKEN || b >= GL.beurt) break; const t = GL.tex.get(k); som -= doekMaat(t); GL.tex.delete(k); GL.laatst.delete(k); GL.blijf.delete(t); t.dispose(); }
}
export const motor = () => GL.renderer;   // de ene 3D-motor van het spel (het dagelijkse rad tekent ermee, rad.js)
const bestand = (f, haal) => { let p = GL.files.get(f); if (!p) { p = haal(); GL.files.set(f, p); p.catch(() => GL.files.delete(f)); } return p; };
const texBlijf = (m) => { for (const k in m) if (m[k] && m[k].isTexture) GL.blijf.add(m[k]); return m; };   // plaatjes uit een model: gedeeld door alle werelden
// de gekke sleeën: elke vorm één keer gemaakt, pas als iemand erop zit; gedeeld door alle werelden en door het rad
const GEK = { S: null, geo: new Map(), mat: null };
function gekkeVorm(id) {
  if (!id || id === 'vorm0') return null; if (!GEK.S) { GEK.S = sleeen(THREE); GEK.mat = new THREE.MeshLambertMaterial({ vertexColors: true }); GL.blijf.add(GEK.mat); }
  if (!GEK.S[id]) return null; let g = GEK.geo.get(id); if (!g) { g = GEK.S[id](); GEK.geo.set(id, g); GL.blijf.add(g); } return g;
}
// een plaatje uit assets: staat het er al, dan meteen (geen beeld zonder)
function plaatjeG(url, cb) {
  const t = GL.tex.get(url); if (t && t.klaar) { cb(t.tx); return; }
  if (t) { t.wacht.push(cb); return; }
  const o = { klaar: false, tx: null, wacht: [cb] }; GL.tex.set(url, o);
  new THREE.TextureLoader().load(url, (tx) => { o.tx = tx; o.klaar = true; GL.blijf.add(tx); for (const f of o.wacht) f(tx); o.wacht = []; }, undefined, () => GL.tex.delete(url));
}
export function createView(canvas, W) { const g = bouwView(canvas, W); let r; do r = g.next(); while (!r.done); return r.value; }
export function* bouwView(canvas, W, bezig = {}) {
  // Wat uit het geheugen komt, is er meteen, dus soms vóór deze bouw klaar is. Alles wat iets in de wereld zet, wacht daarom tot de laatste regel (af).
  let af; const klaar = new Promise((ok) => { af = ok; }), plaatje = (url, cb) => plaatjeG(url, (tx) => klaar.then(() => { if (!dood) cb(tx); }));
  let dood = false; const beurt = ++GL.beurt, rommel = [];   // rommel = wat niet in de scène hangt en toch opgeruimd moet worden
  bezig.weg = weg;
  // de hele wereld uit het geheugen van de videokaart. De shaders blijven nog even (de materialen worden hier niet weggegooid): de volgende wereld gebruikt er veel van. Wat zij niet gebruikt, ruimt ruimOp later op.
  function weg() {
    if (dood) return; dood = true; af();
    const tex = new Set(), mats = new Set();
    scene.traverse((o) => { if (o.geometry && !GL.blijf.has(o.geometry)) o.geometry.dispose(); if (o.isInstancedMesh || (o.isLight && o.dispose)) o.dispose(); if (o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) mats.add(m); });
    for (const m of mats) { for (const k in m) if (m[k] && m[k].isTexture) tex.add(m[k]); if (m.uniforms) for (const k in m.uniforms) { const v = m.uniforms[k] && m.uniforms[k].value; if (v && v.isTexture) tex.add(v); } }
    for (const t of tex) if (!GL.blijf.has(t)) t.dispose();
    for (const x of rommel) x.dispose();
    scene.clear(); renderer.renderLists.dispose();
  }
  // ---------- de baan ----------
  const MAIN = W.main;
  const ZWEEFT = zweeft(W), BAAN = W.wereld && W.wereld.baan ? W.wereld.baan(W) : null;   // Ruimte: de piste hangt los in het heelal (zweefbaan.js); BAAN = een eigen getekend wegdek
  const F0 = {};
  const pt = (P, i, d, h = 0) => [P.x[i] + Math.cos(P.th[i]) * d, P.y[i] + h + bankYi(P, i, d), P.z[i] + Math.sin(P.th[i]) * d];   // met de schuinte van een kombocht
  // Het ravijn: een rechthoekig gat van RV_SIDE m links en rechts naast de piste, met rotswanden (zie 'ravijn' verderop). Terrein dat erin valt, wordt weggelaten.
  const RV_SIDE = 14;
  const RAV = (W.gaps || []).map((g) => { const P = W.paths[g.path], i = Math.round((g.s0 + g.s1) / 2 / DS), fx = P.x[i + 1] - P.x[i - 1], fz = P.z[i + 1] - P.z[i - 1], l = Math.hypot(fx, fz);
    return { x: P.x[i], z: P.z[i], fx: fx / l, fz: fz / l, lx: Math.cos(P.th[i]), lz: Math.sin(P.th[i]), h: (g.s1 - g.s0) / 2, l0: P.wl[i] - RV_SIDE, l1: P.wr[i] + RV_SIDE }; });
  const inRavine = (x, z, pad = 0) => RAV.some((r) => { const dx = x - r.x, dz = z - r.z, a = dx * r.fx + dz * r.fz, b = dx * r.lx + dz * r.lz; return Math.abs(a) < r.h + pad && b > r.l0 - pad && b < r.l1 + pad; });
  const airAt = (pi, i) => (W.airs || []).some((g) => g.path === pi && i * DS >= g.s0 + 4 && i * DS <= g.s1 - 2);   // Sneeuwballenberg: de klim van het kanon is lucht (geen piste, het terrein volgt de berg)
  const gapAt = (pi, i) => airAt(pi, i) || (W.gaps || []).some((g) => g.path === pi && i * DS >= g.s0 - 0.1 && (i + 1) * DS <= g.s1 + 0.1);   // hier is de piste weg: het ravijn

  const SMP = [];
  // zee en lucht (stunts.js, vlotten): 1 = water, 2 = niets dan lucht. De piste zelf is daar weg: je rijdt over ijsschotsen, schepen of wolken (stunts3d.js)
  const ZEENR = { zee: 1, lucht: 2, kloof: 3, dal: 4, meer: 5, vlakte: 6 };   // 3 = een kloof (Lianenbaan), 4 = een ondiep dal waar een langnek in staat (Langnekrug), 5 = een meer onder bulten (meer.js)
  const zeeAt = (pi, i) => { if (pi || !W.zeeen || !W.zeeen.length) return 0; const s = i * DS + 0.1; for (const z of W.zeeen) if (s >= z.s0 && s < z.s1) return ZEENR[z.soort] || 1; return 0; }, DIEP = [0, 0, -30, -30, -13.5, -2.6, 0];   // DIEP: zo ver ligt het land onder de baan
  // 6 = de vlakte onder de toren van Parijs: daar ligt het land helemaal beneden, op de hoogte waar de piste de grond weer raakt. Links en rechts en verderop loopt het vlak door.
  const VLAK = (() => { const l = (W.zeeen || []).filter((z) => z.soort === 'vlakte'); if (!l.length) return null; const s0 = l[0].s0, s1 = l[l.length - 1].s1, a = {}, b = {}; MAIN.at((s0 + s1) / 2, a); MAIN.at(s1, b); return (W.vlakte = { s0, s1, x: a.x, z: a.z, y: b.y - 0.9, z1: b.z, R: 215 }); })();
  // Meteorenregen: waar losse tegels liggen, tekent ruimte3d.js de baan. Er is daar dus geen dek en geen rand
  const tegelAt = (pi, i) => pi === 0 && W.jager === 'tegels' && (W.planken || []).some((z) => i * DS >= z.s0 - 0.1 && (i + 1) * DS <= z.s1 + 0.1), leegAt = (pi, i) => gapAt(pi, i) || tegelAt(pi, i);
  W.paths.forEach((P, pi) => { for (let i = 0; i < P.n; i++) if (!airAt(pi, i) || zeeAt(pi, i)) { const zee = zeeAt(pi, i), water = zee === 5 ? peil(W, i * DS) : null, laag = zee === 1 ? ((W.zeeen.find((z) => i * DS + 0.1 >= z.s0 && i * DS + 0.1 < z.s1) || {}).laag || 0) : 0; SMP.push({ pi, i, zee, x: P.x[i], y: water ? water.y : zee === 6 ? VLAK.y : P.y[i] - laag, z: P.z[i], c: Math.cos(P.th[i]), s: Math.sin(P.th[i]), sl: water ? water.sl : zee === 6 ? 0 : P.sl[i], wl: P.wl[i], wr: P.wr[i], eL: P.eL[i], eR: P.eR[i] }); } });
  const CELL = 50, cells = new Map();
  const ckey = (cx, cz) => cx * 100003 + cz;
  for (const q of SMP) { const k = ckey(Math.floor(q.x / CELL), Math.floor(q.z / CELL)); let a = cells.get(k); if (!a) cells.set(k, a = []); a.push(q); }

  // middenlijn als functie van z (de baan loopt steeds naar -z), plus een sterk afgevlakte versie voor de grote bergvorm
  // De wereld (dal, overkant, boomgrens) was afgesteld op de eerste baan, die eindigde op z = -2120 en y = -895. Wordt de baan langer of dieper,
  // dan schuift alles mee: ZSH = zoveel verder ligt het einde, YSH = zoveel dieper.
  const ZSH = Math.min(0, Math.round((MAIN.z[MAIN.n - 1] + 2120) / 100) * 100), YSH = Math.max(0, -895 - MAIN.y[MAIN.n - 1]);
  const Z0 = 900, ZN = -3400 + ZSH, ZSTEP = 10, NT = Math.round((Z0 - ZN) / ZSTEP) + 1;
  const rawX = new Float32Array(NT), rawY = new Float32Array(NT);
  {
    let j = 0; const zEnd = MAIN.z[MAIN.n - 1];
    for (let k = 0; k < NT; k++) {
      const z = Z0 - k * ZSTEP;
      if (z >= 0) { rawX[k] = 0; rawY[k] = 55 * (1 - Math.exp(-z / 260)); }
      else if (z <= zEnd) { rawX[k] = MAIN.x[MAIN.n - 1] + (zEnd - z) * 0.4; rawY[k] = MAIN.y[MAIN.n - 1] - 4 * ss(0, 200, zEnd - z); }
      else { while (j < MAIN.n - 2 && MAIN.z[j + 1] > z) j++; const t = clamp((MAIN.z[j] - z) / Math.max(1e-6, MAIN.z[j] - MAIN.z[j + 1]), 0, 1); rawX[k] = lerp(MAIN.x[j], MAIN.x[j + 1], t); rawY[k] = lerp(MAIN.y[j], MAIN.y[j + 1], t); }
    }
  }
  function boxSmooth(a, r) { const o = new Float32Array(a.length); let s = 0; const pre = new Float64Array(a.length + 1); for (let i = 0; i < a.length; i++) pre[i + 1] = pre[i] + a[i]; for (let i = 0; i < a.length; i++) { const lo = Math.max(0, i - r), hi = Math.min(a.length - 1, i + r); o[i] = (pre[hi + 1] - pre[lo]) / (hi - lo + 1); } return o; }
  const smX = boxSmooth(boxSmooth(rawX, 22), 22), smY = boxSmooth(boxSmooth(rawY, 14), 14);
  function tab(a, z) { const f = clamp((Z0 - z) / ZSTEP, 0, NT - 1.001), i = Math.floor(f); return lerp(a[i], a[i + 1], f - i); }
  const Z_END = MAIN.z[MAIN.n - 1], Y_FLOOR = MAIN.y[MAIN.n - 1] - 4;

  const riverZ = (x) => Z_END - 880 + Math.sin(x / 900 + 1) * 230 + Math.sin(x / 370) * 90;
  // grote vorm: onze bergflank, het dal dwars voor ons, de bergketen aan de overkant
  // 16 dec: in de gouden-uur-look staan de verre bergen in het panorama van de lucht; de grove bergen aan de overkant worden dan lage heuvels (FARK)
  const FARK = new URLSearchParams(location.search).get('look') === 'oud' ? 1 : 0.1;
  // Ballonnenberg (17 dec): rond de lus valt het terrein weg naar een dal, binnen de lus blijft de berg vol. BIN = binnen de lus (raster van 2 m).
  const BERG = W.arena && W.arena.berg && !W.arena.lus ? (() => {
    const A = W.arena, poly = [], F = {}; for (let s = 0; s < A.L; s += 3) { MAIN.at(s, F); poly.push([F.x, F.z]); }
    const inside = (x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
    const G = 2, x0 = A.x - A.R - 4, z0 = A.z - A.R - 4, NX = Math.ceil((2 * A.R + 8) / G), grid = new Uint8Array(NX * NX);
    for (let i = 0; i < NX; i++) for (let k = 0; k < NX; k++) grid[k * NX + i] = inside(x0 + i * G, z0 + k * G) ? 1 : 0;
    MAIN.at(0, F);
    let lo = F.y; for (let s = 0; s < A.L; s += 4) { MAIN.at(s, F); lo = Math.min(lo, F.y); } MAIN.at(0, F);
    return { top: F.y, floor: lo - 34, drop: F.y - lo + 40, x: A.x, z: A.z, R: A.R, in: (x, z) => { const i = Math.round((x - x0) / G), k = Math.round((z - z0) / G); return i >= 0 && k >= 0 && i < NX && k < NX && grid[k * NX + i] === 1; } };
  })() : null;
  function macro(x, z) {
    if (BERG) { const m = macro0(x, z), d = Math.hypot(x - BERG.x, z - BERG.z); return lerp(Math.min(m, BERG.floor + (fbm(x / 90, z / 90) - 0.5) * 6), m, ss(BERG.R + 110, BERG.R + 420, d)); }
    if (VLAK) { const k = 1 - ss(VLAK.R, VLAK.R + 150, Math.hypot(x - VLAK.x, z > VLAK.z ? z - VLAK.z : Math.min(0, z - VLAK.z + 330))); if (k > 0) return lerp(macro0(x, z), (z > VLAK.z1 ? VLAK.y : Math.min(VLAK.y, tab(rawY, z))) + (fbm(x / 60, z / 60) - 0.5) * 2, k); }
    return macro0(x, z);
  }
  function macro0(x, z) {
    const u = x - tab(smX, z), au = Math.abs(u);
    let h = tab(smY, z);
    const face = ss(Z_END - 700, Z_END + 500, z);                       // onze flank loopt uit in het dal
    const side = ss(140, 1300, au);
    h += (fbm(x / 260, z / 260) - 0.5) * 46 * ss(40, 320, au) * face;
    h += (fbm(x / 64, z / 64, 3) - 0.5) * 9 * ss(14, 90, au) * (0.12 + 0.88 * face);
    h += side * face * (ridged(x / 1100 + 3.1, z / 1100 + 7.7) * 520 - 40 + ss(600, 2600, au) * 260);
    // dalbodem en overkant
    const opp = ss(-3700 + ZSH, -8200 + ZSH, z);
    h += opp * (FARK * 180 + ridged(x / 2600 + 1.3, z / 2600 + 4.2) * 2500 * FARK) + ss(-3300 + ZSH, -4700 + ZSH, z) * fbm(x / 420, z / 420) * 150;
    // het dal zelf sluit links en rechts in de verte met bergen
    h += ss(4200, 8500, au) * (1 - opp) * (ridged(x / 2300 - 2.2, z / 2300 + 1.1) * 1800 * FARK) * (1 - face);
    return h;
  }

  // profiel naast de piste: wal met sneeuwrand, of afgrond
  function profile(e, edge, x, z, zee) {
    if (zee === 6) return (vnoise(x / 7, z / 7) - 0.5) * 0.5;
    if (zee === 5) return -2.6 * (1 - ss(20, 46, e)) + 5.4 * ss(34, 62, e) + (vnoise(x / 6, z / 6) - 0.5) * 2.2 * ss(18, 40, e);   // het meer: ondiep, en verderop een oever
    if (zee > 2) return zee === 3 ? -30 * (1 - ss(30, 64, e)) + (vnoise(x / 6, z / 6) - 0.5) * 3.2 * ss(4, 14, e) : -13.5 * (1 - ss(34, 72, e)) + (vnoise(x / 7, z / 7) - 0.5) * 1.6;
    if (zee) return zee === 2 ? -46 * ss(0, 18, e) : -1.9 * ss(0, 4, e) + 5.6 * ss(26, 50, e) + (vnoise(x / 5, z / 5) - 0.5) * 1.6 * ss(24, 34, e);   // kust: het water loopt een eind naast de baan door
    if (edge) return -62 * ss(0, 26, e) - e * 0.25;
    if (BERG) return BERG.in(x, z) ? 0.9 * ss(0, 1.5, e) + 0.12 * Math.min(e, 12) + (vnoise(x / 3.1, z / 3.1) - 0.5) * 0.5 * ss(0.5, 3, e)   // binnen de lus: de berg zelf, een lage wal en dan iets hoger
      : 1.15 * ss(0, 1.7, e) - 0.45 * ss(1.7, 7, e) - Math.min(BERG.drop, 0.7 * Math.max(0, e - 6)) + (vnoise(x / 3.1, z / 3.1) - 0.5) * 0.5 * ss(0.5, 3, e);   // buiten: na de wal valt de flank weg
    if (W.free) return 0.7 * ss(0, 9, e) + 0.11 * Math.min(e, 70) + (vnoise(x / 4.3, z / 4.3) - 0.5) * 0.7 * ss(1, 6, e);   // free ride: geen wal, de kom loopt glooiend op naar het bos
    return 1.15 * ss(0, 1.7, e) - 0.45 * ss(1.7, 7, e) + 0.05 * Math.min(e, 60) + (vnoise(x / 3.1, z / 3.1) - 0.5) * 0.5 * ss(0.5, 3, e);
  }

  // het oppervlak rond de baan: dichtbij volgt het de baan, verder weg gaat het over in de grote vorm
  const S_OUT = { h: 0, e: 0, cliff: 0, low: 0 };   // low = de laagste piste binnen 13 m (of h als er geen is)
  function surface(x, z, out = S_OUT) {
    if (ZWEEFT) { out.h = out.low = -1e4; out.e = 20; out.cliff = 1; out.zee = 0; return out; }   // er ligt geen land onder
    const m = macro(x, z);
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
    let sw = 0, sh = 0, emin = 1e9, cl = 0, low = 1e9, sz = 0;
    for (let ax = cx - 3; ax <= cx + 3; ax++) for (let az = cz - 3; az <= cz + 3; az++) {
      const a = cells.get(ckey(ax, az)); if (!a) continue;
      for (const q of a) {
        const dx = x - q.x, dz = z - q.z, d2 = dx * dx + dz * dz; if (d2 > 150 * 150) continue;
        const d = dx * q.c + dz * q.s, al = dx * q.s - dz * q.c;
        const e = d > q.wr ? d - q.wr : d < q.wl ? q.wl - d : 0;
        const edge = d > q.wr ? q.eR : d < q.wl ? q.eL : 0;
        const local = q.y - q.sl * clamp(al, -30, 30) + (e > 0 ? profile(e, edge, x, z, q.zee) : DIEP[q.zee]);
        const w6 = d2 + 6, w = 1 / (w6 * w6 * w6);
        sw += w; sh += w * local; if (edge) cl += w; if (q.zee) sz += w;
        const eo = Math.hypot(e, Math.max(0, Math.abs(al) - DS)); if (eo < emin) emin = eo;
        if (eo < 13) low = Math.min(low, q.y - q.sl * clamp(al, -30, 30) - (q.zee === 2 ? 40 : -DIEP[q.zee]));
      }
    }
    if (!sw) { out.h = out.low = m; out.e = 999; out.cliff = out.zee = 0; return out; }
    const t = ss(16, 125, emin);
    out.h = lerp(sh / sw, m, t); out.e = emin; out.cliff = cl / sw; out.zee = sz / sw; out.low = Math.min(low, out.h);
    return out;
  }

  // ---------- renderer ----------
  const QS = new URLSearchParams(location.search), tBuild = performance.now();
  const renderer = GL.renderer || (GL.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }));
  const tekenWereld = (s, c) => { GL.tekent = true; renderer.render(s, c); GL.tekent = false; };   // alles van deze wereld tekent hierlangs: zo weten we welke stoffen van haar zijn
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const GOUD = QS.get('look') !== 'oud';   // 16 dec: gouden-uur-look (lage zon, perzik-lila lucht, geschilderde bergen). ?look=oud toont de oude middaglucht.
  const HAZE = new THREE.Color(GOUD ? 0xdcd3e2 : 0xd8e6f3), CAVE_FOG = new THREE.Color(W.goud ? 0x8a3f12 : 0x0f3a5e);
  let caveK = 0, caveWas = false;
  scene.fog = new THREE.FogExp2(HAZE, GOUD ? 0.00024 : 0.00019);
  const camera = new THREE.PerspectiveCamera(62, 1, 0.5, 26000);
  const MAXA = renderer.capabilities.getMaxAnisotropy();

  yield;
  // ---------- texturen (in de browser getekend, geen bestanden) ----------
  function canvasTex(w, h, draw, opt = {}) {   // opt.k = een naam: dit plaatje is in elke wereld hetzelfde en wordt maar één keer getekend
    if (opt.k) GL.laatst.set(opt.k, beurt); if (opt.k && GL.tex.has(opt.k)) return GL.tex.get(opt.k);
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = MAXA;
    if (opt.srgb !== false) t.colorSpace = THREE.SRGBColorSpace; if (opt.k) { GL.tex.set(opt.k, t); GL.blijf.add(t); } return t;
  }
  // normal map uit een hoogtefunctie die naadloos herhaalt
  function normalTex(n, height, strength, k) {
    return canvasTex(n, n, (g) => {
      const img = g.createImageData(n, n), H = new Float32Array(n * n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) H[y * n + x] = height(x / n, y / n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const dx = (H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n]) * strength, dy = (H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x]) * strength;
        const l = Math.hypot(dx, dy, 1), o = (y * n + x) * 4;
        img.data[o] = (-dx / l * 0.5 + 0.5) * 255; img.data[o + 1] = (-dy / l * 0.5 + 0.5) * 255; img.data[o + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[o + 3] = 255;
      }
      g.putImageData(img, 0, 0);
    }, { srgb: false, k });
  }
  const tileNoise = (u, v, f) => { // naadloze ruis via vier gemengde hoeken
    const a = fbm(u * f, v * f), b = fbm((u - 1) * f, v * f), c = fbm(u * f, (v - 1) * f), d = fbm((u - 1) * f, (v - 1) * f);
    return lerp(lerp(a, b, u), lerp(c, d, u), v);
  };
  const snowNormal = normalTex(256, (u, v) => tileNoise(u, v, 6) + 0.4 * tileNoise(u, v, 19), 26, 'sneeuwN');
  // piste: geprepareerde ribbels in de rijrichting + sleesporen
  const pisteMap = canvasTex(1024, 2048, (g, w, h) => {
    g.fillStyle = '#fbfdff'; g.fillRect(0, 0, w, h);
    const r = rng(5);
    for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, rad = 30 + r() * 140; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(196,214,236,${0.05 + r() * 0.07})`); gr.addColorStop(1, 'rgba(196,214,236,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    for (let x = 0; x < w; x += 8) { g.fillStyle = 'rgba(160,188,222,0.05)'; g.fillRect(x, 0, 3, h); }
    // sleesporen: paren dunne lijnen die licht slingeren en naadloos doorlopen
    for (let k = 0; k < 9; k++) {
      const x0 = 60 + r() * (w - 120), a1 = 20 + r() * 60, a2 = 8 + r() * 26, p1 = r() * 6.28, p2 = r() * 6.28, n1 = 1 + Math.floor(r() * 2), n2 = 3 + Math.floor(r() * 3), al = 0.2 + r() * 0.22;
      for (const off of [-13, 13]) {
        g.beginPath();
        for (let y = 0; y <= h; y += 8) { const t = y / h * 6.2832, x = x0 + off + Math.sin(t * n1 + p1) * a1 + Math.sin(t * n2 + p2) * a2; if (y) g.lineTo(x, y); else g.moveTo(x, y); }
        g.strokeStyle = `rgba(120,156,204,${al})`; g.lineWidth = 3.2; g.stroke();
        g.strokeStyle = `rgba(255,255,255,${al * 1.4})`; g.lineWidth = 1.6; g.translate(3, 0); g.stroke(); g.translate(-3, 0);
      }
    }
  }, { k: 'pisteMap' });
  const pisteNormal = normalTex(64, (u, v) => Math.sin(u * Math.PI * 2 * 4) * 0.5 + 0.12 * Math.sin(v * Math.PI * 2 * 3 + u * 40), 3.2, 'pisteN');

  yield;
  // ---------- materialen ----------
  const snowMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, normalMap: snowNormal, normalScale: new THREE.Vector2(0.55, 0.55) });
  const pisteMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0, map: pisteMap, normalMap: pisteNormal, normalScale: new THREE.Vector2(0.09, 0.09) });
  const powderMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, normalMap: snowNormal, normalScale: new THREE.Vector2(0.2, 0.2) });   // free ride: verse poeder, glad en zacht (geen vlekken bij lage zon)
  sparkle(snowMat, 9, GOUD ? { macro: 0.8, cav: 0.35, dune: 0.6 } : null); sparkle(pisteMat, 7, GOUD ? { macro: 0, cav: 0.55 } : null); sparkle(powderMat, 11, { macro: 0.8, cav: 0.35, dune: 1 });
  if (GOUD) {
    const prep = (tx, rx, ry) => { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(rx, ry); tx.anisotropy = MAXA; tx.colorSpace = THREE.NoColorSpace; return tx; };
    plaatje('assets/art/sneeuw_n.webp', (tx) => { prep(tx, 4.25, 4.25); for (const m of [snowMat, powderMat]) { m.normalMap = tx; m.needsUpdate = true; } snowMat.normalScale.set(1, 1); powderMat.normalScale.set(1, 1); });   // 1 tegel = 4 m
    plaatje('assets/art/duin_n.webp', (tx) => { prep(tx, 1, 1); DUNE.value = tx; });
    if (!BAAN) plaatje('assets/art/ribbel_n.webp', (tx) => { prep(tx, 8, 16); pisteMat.normalMap = tx; pisteMat.normalScale.set(0.8, 0.8); pisteMat.needsUpdate = true; });   // 1 tegel = 2 m, 16 ribbels
  }
  pisteNormal.repeat.set(32, 16);
  // Glinstering: kleine fonkelende puntjes in de sneeuw waar de zon op schijnt. Per cel van 14 cm een kristalletje met een eigen schuine stand;
  // het licht op als de zon er precies naar de camera in weerkaatst, dus het flonkert vanzelf terwijl je rijdt. Alleen rekenwerk in de pixel, geen extra tekenopdracht.
  // 's Nachts weerkaatst het de koplamp (die zit bij de camera).
  const sunDir = new THREE.Vector3();   // richting naar de zon (of 's nachts de maan); wordt bij het licht ingesteld
  // een wereld zonder sneeuw: eigen blokken, eigen dingen om te gooien, eigen stof, stenen en daken (spullen.js)
  const THEMA = thema(W), SPUL = spulSet(W), V3 = SPUL && spullen3d(THREE);
  const GLINT = { sun: { value: sunDir }, head: { value: W.night ? 1 : 0 }, k: { value: SPUL && !W.goud ? SPUL.glinster ?? 0.25 : 1 } };   // sneeuw fonkelt, stro en maanstof bijna niet
  // Detail (16 dec, Andy: "texturen, details"): de sneeuw krijgt een echte korrel. De normaalkaart (assets/art/sneeuw_n.webp of ribbel_n.webp,
  // gemaakt met tools3d/sneeuw.py) wordt op twee schalen gelezen: fijn (korrel, klontjes) en zeven keer groter (bobbels), zodat je de herhaling niet ziet.
  // In het alfakanaal zitten de holtes: die worden iets donkerder en blauwer, zoals schaduw tussen sneeuwklontjes.
  const DETAIL = THREE.ShaderChunk.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;', `vec4 dA = texture2D( normalMap, vNormalMapUv ), dB = DETAIL_MACRO > 0.0 ? texture2D( normalMap, vNormalMapUv * 0.143 + 0.37 ) : vec4(0.5, 0.5, 1.0, 1.0);
      vec3 mapN = vec3((dA.xy * 2.0 - 1.0) + (dB.xy * 2.0 - 1.0) * DETAIL_MACRO, 1.0);
      { float cav = mix(1.0, dA.a, DETAIL_CAV) * mix(1.0, dB.a, DETAIL_CAV * 0.6 * step(0.001, DETAIL_MACRO)); diffuseColor.rgb *= mix(HOLTE, vec3(1.0), cav); }`);
  const WARM = !!(W.wereld && W.wereld.warm), HOLTE = WARM || THEMA === 'boer' ? 'vec3(0.86, 0.68, 0.5)' : THEMA ? 'vec3(0.74, 0.72, 0.76)' : 'vec3(0.66, 0.76, 1.0)', KOM = WARM ? 'vec3(0.93, 0.8, 0.66)' : THEMA ? 'vec3(0.88, 0.87, 0.89)' : 'vec3(0.8, 0.87, 1.0)';   // zand: de schaduw in een kuiltje is bruin, niet blauw
  if (DETAIL === THREE.ShaderChunk.normal_fragment_maps) console.warn('detail: normaalkaart-stuk niet gevonden');
  // Diepsneeuw (16 dec, Andy: "die diepsneeuw van de still"): de poederkom krijgt windgevormde duinen. Een aparte kaart (assets/art/duin_n.webp, tools3d/duin.py)
  // wordt in wereldmaten gelezen op twee schalen (23 m en 57 m per tegel, de tweede gedraaid), bovenop de echte golving van de kom. De korrel blijft fijn en zwak:
  // verse poeder is glad, het licht-donker komt van de vormen. Kammen iets lichter en warmer, kommen blauwer.
  const DUNE = { value: flatNormal() };
  function flatNormal() { const t = new THREE.DataTexture(new Uint8Array([128, 128, 255, 128]), 1, 1); t.needsUpdate = true; return t; }
  const DETAIL_DUNE = THREE.ShaderChunk.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;', `vec4 dA = texture2D( normalMap, vNormalMapUv ), d1 = texture2D( uDune, vGW.xz / 23.0 ), d2 = texture2D( uDune, vGW.zx / 57.0 + 0.37 );
      float dNear = smoothstep(60.0, 12.0, length(vViewPosition));
      vec3 mapN = vec3((dA.xy * 2.0 - 1.0) * 0.16 * dNear + ((d1.xy * 2.0 - 1.0) * 0.75 + (d2.yx * 2.0 - 1.0)) * DUNE_K, 1.0);
      { float hh = d1.a * 0.4 + d2.a * 0.6; diffuseColor.rgb *= mix(KOM, vec3(1.0, 0.99, 0.97), smoothstep(0.2, 0.75, hh)); }`);
  function sparkle(mat, amount, det = null) {
    mat.onBeforeCompile = (sh) => {
      if (det && det.dune) { sh.uniforms.uDune = DUNE; sh.fragmentShader = 'uniform sampler2D uDune;\n' + sh.fragmentShader.replace('#include <normal_fragment_maps>', DETAIL_DUNE.replace(/DUNE_K/g, det.dune.toFixed(2)).replace('KOM', KOM)); }
      else if (det) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', DETAIL.replace(/DETAIL_MACRO/g, det.macro.toFixed(2)).replace(/DETAIL_CAV/g, det.cav.toFixed(2)).replace('HOLTE', HOLTE));
      sh.uniforms.uGlL = GLINT.sun; sh.uniforms.uGlHead = GLINT.head; sh.uniforms.uGlK = GLINT.k;
      sh.vertexShader = 'varying vec3 vGW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vGW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'varying vec3 vGW; uniform vec3 uGlL; uniform float uGlHead, uGlK;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `{
        float dist = length(vViewPosition);
        if (dist < 70.0 && uGlK > 0.0) {
          vec2 q = vGW.xz * 11.0, cell = floor(q);
          float h1 = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453), h2 = fract(h1 * 91.17 + 0.31), h3 = fract(h1 * 47.31 + 0.73), h4 = fract(h1 * 13.7 + 0.5);
          float d = length(fract(q) - vec2(0.2 + 0.6 * h2, 0.2 + 0.6 * h3)) / 7.0, rad = max(0.02, dist * 0.0034);
          vec3 V = normalize(vViewPosition), L = normalize(mix((viewMatrix * vec4(uGlL, 0.0)).xyz, V, uGlHead));
          vec3 n = normalize(normal + (vec3(h2, h4, h3) * 2.0 - 1.0) * 1.3);
          float g = pow(max(dot(reflect(-V, n), L), 0.0), 50.0);
          float lit = smoothstep(0.08, 0.35, dot(reflectedLight.directDiffuse, vec3(0.333)) / max(dot(diffuseColor.rgb, vec3(0.333)), 0.05));
          float keep = step(fract(h1 * 7.13 + h3 * 3.7), mix(1.0, 0.16, smoothstep(5.0, 26.0, dist)));
          outgoingLight += mix(vec3(1.0, 0.95, 0.85), vec3(0.75, 0.92, 1.0), h4) * g * lit * keep * smoothstep(rad, rad * 0.2, d) * smoothstep(70.0, 25.0, dist) * ${amount.toFixed(2)} * uGlK;
        } }
      #include <opaque_fragment>`);
    };
    mat.customProgramCacheKey = () => (WARM || THEMA === 'boer' ? 'zand' : THEMA ? 'kaal' : '') + 'glinster' + amount + (det ? 'd' + det.macro + '_' + det.cav + (det.dune ? 'duin' + det.dune : '') : '');
  }
  // verre hellingen: bos als vlekjes bomen in de sneeuw, in plaats van een egaal donker vlak
  const dapple = canvasTex(256, 256, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w, v = y / h, o = (y * w + x) * 4; img.data[o] = ss(0.47, 0.6, tileNoise(u, v, 23) * 0.7 + tileNoise(u, v, 7) * 0.3) * 255; img.data[o + 1] = tileNoise(u, v, 4) * 255; img.data[o + 2] = 0; img.data[o + 3] = 255; }
    g.putImageData(img, 0, 0);
  }, { srgb: false, k: 'dapple' });
  dapple.repeat.set(17 / 320, 17 / 320);
  const farMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, map: dapple });
  farMat.customProgramCacheKey = () => 'ver' + VLEK;   // zand, gras en sneeuw krijgen elk hun eigen shader, ook als je van wereld wisselt (VLEK staat bij de kleuren)
  farMat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '').replace('#include <color_fragment>', `#include <color_fragment>
      { vec4 dp = texture2D(map, vMapUv); float fo = 1.0 - smoothstep(0.3, 0.8, diffuseColor.r);
        diffuseColor.rgb = mix(diffuseColor.rgb, ${VLEK}, fo * dp.r * 0.7);
        diffuseColor.rgb *= 0.9 + 0.1 * texture2D(map, vMapUv * 0.145 + 0.4).g; }`);
  };
  const C = (hex) => new THREE.Color(hex);
  const COL = { snow: C(0xf6faff), snowLo: C(0xdbe7f6), under: C(0xc4d3e6), rock: C(0x5d6677), rock2: C(0x7b7f88), forest: C(0x2c4a40), forestFar: C(0x22423d), piste: C(0xffffff), field: C(0xeef4fb) };
  toverKleuren(W, COL); const LOS = W.wereld && W.wereld.los ? W.wereld.los.map(C) : SPUL && SPUL.hoop ? SPUL.hoop.map(C) : [COL.snow, COL.snowLo]; if (W.wereld && W.wereld.kl.piste) pisteMat.color.copy(COL.piste); else if (SPUL && SPUL.piste && !W.goud) pisteMat.color.set(SPUL.piste); if (BAAN) wegdek(pisteMat, BAAN);   // LOS = losse sneeuw op de baan (hopen, spoor): op de Boerenberg wit, al is het land groen; op de Toverberg maanstof of suikerglazuur
  const VLEK = W.wereld && W.wereld.vlek ? `vec3(${W.wereld.vlek.map((v) => v.toFixed(3)).join(', ')})` : WARM ? 'vec3(0.72, 0.42, 0.2)' : THEMA ? `vec3(${[COL.field.r, COL.field.g, COL.field.b].map((v) => v.toFixed(3)).join(', ')})` : 'vec3(0.93, 0.96, 1.0)';   // wat er tussen de verre bomen doorschijnt: zand, gras (de kleur van het veld) of sneeuw
  // een baan die onderweg van wegdek verandert (Wormgat): dekken = de andere wegdekken, dekVan(s, baan) = welk er ligt (0 = het gewone)
  const DEKKEN = BAAN && BAAN.dekken ? [pisteMat, ...BAAN.dekken.map((b) => { const m = pisteMat.clone(); wegdek(m, { ...BAAN, ...b }); return m; })] : null;
  const tmpC = new THREE.Color(), _rk = new THREE.Color();
  // een eigen wegdek in plaats van sneeuw: map en gloei tekenen één tegel van `breed` (16) bij `tegel` (16) meter, met het midden van de piste op de naad (gloei = wat licht geeft)
  function wegdek(m, b) {
    const tx = (f, k, n = b.maat || 1024) => { const t = canvasTex(n, n, f, { k: k && 'dek' + k }); t.repeat.set(16 / (b.breed || 16), 32 / (b.tegel || 16)); return t; };
    m.color.setHex(b.kleur ?? 0xffffff); m.normalMap = null; m.map = tx(b.map, b.naam); m.roughness = b.ruw ?? 0.55; m.metalness = b.metaal ?? 0; if (b.gloei) { m.emissive.setHex(0xffffff); m.emissiveMap = tx(b.gloei, b.naam && b.naam + 'g', b.maatG); m.emissiveIntensity = b.sterk ?? 1; } m.onBeforeCompile = () => {}; m.customProgramCacheKey = () => 'wegdek'; m.needsUpdate = true;
  }

  function gridMesh(nx, nz, fn, mat) { // fn(ix, iz) -> [x, y, z, r, g, b]
    const pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2), idx = new Uint32Array((nx - 1) * (nz - 1) * 6);
    for (let iz = 0; iz < nz; iz++) for (let ix = 0; ix < nx; ix++) {
      const o = iz * nx + ix, v = fn(ix, iz);
      pos[o * 3] = v[0]; pos[o * 3 + 1] = v[1]; pos[o * 3 + 2] = v[2]; col[o * 3] = v[3]; col[o * 3 + 1] = v[4]; col[o * 3 + 2] = v[5]; uv[o * 2] = v[0] / 17; uv[o * 2 + 1] = v[2] / 17;
    }
    let k = 0;
    for (let iz = 0; iz < nz - 1; iz++) for (let ix = 0; ix < nx - 1; ix++) { const a = iz * nx + ix, b = a + 1, c = a + nx, d = c + 1; idx[k++] = a; idx[k++] = c; idx[k++] = b; idx[k++] = b; idx[k++] = c; idx[k++] = d; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
    return new THREE.Mesh(g, mat);
  }
  // kleur achteraf volgens de helling (rots waar het steil is)
  function shadeBySlope(mesh, fn) {
    const g = mesh.geometry, p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color;
    for (let i = 0; i < p.count; i++) { fn(p.getX(i), p.getY(i), p.getZ(i), n.getY(i), tmpC.setRGB(c.getX(i), c.getY(i), c.getZ(i))); c.setXYZ(i, tmpC.r, tmpC.g, tmpC.b); }
  }
  const LAND = W.wereld && W.wereld.land && !W.free ? W.wereld.land(W) : null;   // een wereld kan het land per plek kleuren: (x, z, kleur, afstand tot de baan)
  const forestMask = (x, z) => ss(0.44, 0.56, fbm(x / 150 + 5.5, z / 150 + 9.1, 3) * 0.75 + fbm(x / 520 + 2, z / 520 - 4, 2) * 0.25);

  yield;
  // ---------- stukken: de wereld in banden langs de afdaling, zodat alleen getekend wordt wat in beeld is ----------
  const BANDLEN = 180, bandOf = (z) => Math.floor((220 - z) / BANDLEN);
  function splitMesh(mesh, keyFn, tag) {
    const g = mesh.geometry, p = g.attributes.position, ix = g.index.array, groups = new Map(), v = new THREE.Vector3();
    for (let i = 0; i < ix.length; i += 3) {
      const a = ix[i], b = ix[i + 1], c = ix[i + 2], k = keyFn((p.getX(a) + p.getX(b) + p.getX(c)) / 3, (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3);
      if (k == null) continue; let arr = groups.get(k); if (!arr) groups.set(k, arr = []); arr.push(a, b, c);
    }
    for (const arr of groups.values()) {
      const ng = new THREE.BufferGeometry(); for (const name in g.attributes) ng.setAttribute(name, g.attributes[name]); ng.setIndex(arr);
      const box = new THREE.Box3(); for (const i of arr) box.expandByPoint(v.fromBufferAttribute(p, i)); ng.boundingBox = box; ng.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
      const m = new THREE.Mesh(ng, mesh.material); m.receiveShadow = mesh.receiveShadow; m.castShadow = mesh.castShadow; m.userData.tag = tag; scene.add(m);
    }
  }
  // één vorm op veel plekken (veel.js): fill(im, o, i) zet de stand en de kleur van elk ding
  function menigte(geo, mat, list, fill, opt) {
    if (!list.length) return null; const n = list.length, M = new Float32Array(n * 16); let K = null;
    const im = { setMatrixAt: (i, m) => m.toArray(M, i * 16), setColorAt: (i, c) => { if (!K) K = new Float32Array(n * 3).fill(1); c.toArray(K, i * 3); } }; list.forEach((o, i) => fill(im, o, i)); return veel(THREE, scene, { geo, mat, M, K, vang: false, ...opt });
  }
  const CORR = 275, offAxis = (x, z) => Math.abs(x - tab(rawX, z));

  yield;
  // ---------- terrein dichtbij ----------
  let minX = 1e9, maxX = -1e9;
  for (let i = 0; i < MAIN.n; i++) { minX = Math.min(minX, MAIN.x[i]); maxX = Math.max(maxX, MAIN.x[i]); }
  const NEAR = { x0: minX - CORR - 20, x1: maxX + CORR + 20, z0: Z_END - 330, z1: 200, cell: 7 };
  if (!ZWEEFT) {
    const nx = Math.round((NEAR.x1 - NEAR.x0) / NEAR.cell) + 1, nz = Math.round((NEAR.z1 - NEAR.z0) / NEAR.cell) + 1, s = {};
    const mesh = gridMesh(nx, nz, (ix, iz) => {
      const x = NEAR.x0 + ix * NEAR.cell, z = NEAR.z0 + iz * NEAR.cell; if (Math.min(offAxis(x, z - 8), offAxis(x, z), offAxis(x, z + 8)) > CORR + 12) return [x, macro(x, z) - 20, z, 1, 1, 1]; surface(x, z, s);
      // Vlak bij een piste ligt dit grove terrein onder de rand verstopt. Waar twee banen op verschillende hoogte naast elkaar lopen (voor de samenkomst na de shortcut)
      // volgde het de hoogste: het stak dan als een muur door de lagere piste en het mannetje zakte erin. Daarom telt hier de laagste piste in de buurt.
      const near = ss(9, 13, s.e), y = lerp(s.low, s.h, near) - 1.7 * (1 - near);
      const f = forestMask(x, z) * ss(6, 30, s.e), lo = ss(0.35, 0.65, fbm(x / 40, z / 40, 2));
      tmpC.copy(COL.snowLo).lerp(COL.snow, lo).lerp(COL.under, f * 0.55); if (LAND) LAND(x, z, tmpC, offAxis(x, z));
      return [x, y, z, tmpC.r, tmpC.g, tmpC.b];
    }, snowMat);
    // Sneeuwballenberg: de wand onder de vlucht van het kanon is steil, maar besneeuwd (anders een kale bruine plaat)
    const airPts = []; for (const a of W.airs || []) if (a.s1 - a.s0 < 300) for (let sv = a.s0; sv <= a.s1; sv += 6) { MAIN.at(sv, F0); airPts.push([F0.x, F0.z]); }
    const nearAir = (x, z) => airPts.length ? ss(70, 35, Math.min(...airPts.map(([ax, az]) => Math.hypot(x - ax, z - az)))) : 0;
    shadeBySlope(mesh, (x, y, z, ny, c) => { const r = ss(0.80, 0.62, ny) * (1 - 0.8 * nearAir(x, z)); if (r > 0) c.lerp(tmpRock(x, y, z), r); });
    mesh.receiveShadow = true; splitMesh(mesh, (x, z) => (offAxis(x, z) > CORR || inRavine(x, z, 4.5) ? null : bandOf(z)), 'terrein dichtbij');
  }
  function tmpRock(x, y, z) { return _rk.copy(COL.rock).lerp(COL.rock2, fbm(x / 9, (z + y) / 9, 2)); }

  yield;
  // ---------- bergen en dal (grof, ver weg) ----------
  if (!ZWEEFT) {
    const X0 = -9500, X1 = 9500, ZA = -12800 + ZSH, ZB = 1700, cell = 100;
    const nx = Math.round((X1 - X0) / cell) + 1, nz = Math.round((ZB - ZA) / cell) + 1;
    const mesh = gridMesh(nx, nz, (ix, iz) => {
      const x = X0 + ix * cell, z = ZA + iz * cell;
      const inside = Math.min(CORR - 30 - offAxis(x, z), z - NEAR.z0, NEAR.z1 - z);
      const y = macro(x, z) - 16 * ss(0, 130, inside);
      return [x, y, z, 1, 1, 1];
    }, farMat);
    shadeBySlope(mesh, (x, y, z, ny, c) => {
      const rel = y - Y_FLOOR, n = fbm(x / 420 + 1.7, z / 420 - 3.3, 3), n2 = fbm(x / 1500 + 8, z / 1500 + 2, 2);
      c.copy(COL.snow).lerp(COL.snowLo, ss(0.98, 0.8, ny) * 0.6); if (LAND) LAND(x, z, c, 999);
      const line = 700 + YSH + n2 * 520;                                                    // boomgrens
      const onSlope = ss(line, line - 280, rel) * ss(0.45, 0.7, ny) * ss(0.34, 0.5, n * 0.55 + ss(20, 260, rel) * 0.5);
      const dz = z - riverZ(x), bank = ss(210, 60, Math.abs(dz)) * ss(0.4, 0.55, n) * ss(60, 10, rel);   // bosstroken langs de rivier
      const flat = ss(40, 5, rel) * ss(0.56, 0.66, fbm(x / 260 - 4, z / 260 + 6, 2));                    // bosjes op de dalbodem
      c.lerp(COL.forestFar, Math.max(onSlope, bank, flat) * 0.94 * (GOUD ? ss(500, 1500, offAxis(x, z)) : 1));   // vlak naast de baan geen vlekkenbos: daar staan echte bomen
      const r = ss(0.86, 0.6, ny) * (0.35 + 0.65 * fbm(x / 300, z / 300, 2)) * (0.3 + 0.7 * ss(line - 350, line + 150, rel));
      if (r > 0) c.lerp(tmpRock(x / 12, y / 12, z / 12), r * 0.95);
    });
    // Rond de baan ligt het terrein van dichtbij; het grove model is daar overbodig. Waar het hoogteprofiel knikt (finish, onderaan een zwart stuk)
    // stak het er zelfs bovenuit en zakte het mannetje in een grijze plaat. Elke driehoek met een hoekpunt diep in die strook gaat eruit; de overlap aan de rand blijft.
    {
      const p = mesh.geometry.attributes.position, ix = mesh.geometry.index.array, keep = [];
      const deep = (i) => Math.min(CORR - 30 - offAxis(p.getX(i), p.getZ(i)), p.getZ(i) - NEAR.z0, NEAR.z1 - p.getZ(i)) > 130;
      for (let i = 0; i < ix.length; i += 3) if (!deep(ix[i]) && !deep(ix[i + 1]) && !deep(ix[i + 2])) keep.push(ix[i], ix[i + 1], ix[i + 2]);
      mesh.geometry.setIndex(keep);
    }
    scene.add(mesh);
  }

  yield;
  // ---------- piste en randen ----------
  const BAND = [0x2f7de1, 0xe5352b, 0x16181d];
  const isleMain = [], isleShort = [];
  for (let i = W.iA; i <= W.iB; i++) isleMain.push(pt(MAIN, i, i === W.iB ? MAIN.wlP[i] : MAIN.wl[i]));
  for (let i = 0; i < W.short.n; i++) isleShort.push(pt(W.short, i, W.short.wr[i]));
  const gapTo = (pts, p) => { let m = 1e9; for (const q of pts) { const d = Math.hypot(p[0] - q[0], p[2] - q[2]); if (d < m) m = d; } return m; };
  const APRON = 14;
  const apronW = [new Float32Array(MAIN.n * 2).fill(APRON), new Float32Array(W.short.n * 2).fill(APRON)];
  for (let i = W.iA; i < W.iB; i++) apronW[0][i * 2] = clamp(gapTo(isleShort, pt(MAIN, i, MAIN.wl[i])) / 2 - 0.4, 0, APRON);
  for (let i = 0; i < W.short.n; i++) apronW[1][i * 2 + 1] = clamp(gapTo(isleMain, pt(W.short, i, W.short.wr[i])) / 2 - 0.4, 0, APRON);

  const E_WALL = [0, 0.8, 1.9, 4.5, 9, 14], E_CLIFF = [0, 0.5, 3, 9, 18, 32], WARN = 0xffc928;
  const bandC = new THREE.Color(), STROOK = W.wereld && W.wereld.strook;
  W.paths.forEach((P, pi) => {
    // ringen dwars op de baan; waar de breedte verspringt (splitsing) een dubbele ring
    const rings = [];
    for (let i = 0; i < P.n; i++) { if (Math.abs(P.wlP[i] - P.wl[i]) > 0.01 || Math.abs(P.wrP[i] - P.wr[i]) > 0.01) rings.push([i, P.wlP[i], P.wrP[i]]); rings.push([i, P.wl[i], P.wr[i]]); }
    const s = {};
    // Free ride: geen gewalste piste maar één brede poederkom. Dicht raster (om de 2 m) dat de deining en de sneeuwlippen van de baan volgt (reliefH,
    // dezelfde hoogte als waar de slee op rijdt), in poedersneeuw: lichter op de ruggen, blauwer in de kommen.
    if (W.free && pi === 0) {
      const KP = 47, pos = [], col = [], uv = [], idx = [];
      rings.forEach(([i, wl, wr]) => {
        for (let k = 0; k < KP; k++) {
          const d = wl + (wr - wl) * k / (KP - 1), h = reliefH(W, i * DS, d), v = pt(P, i, d, h); pos.push(v[0], v[1], v[2]); uv.push(v[0] / 17, v[2] / 17);
          const lo = ss(0.3, 0.7, fbm(v[0] / 40, v[2] / 40, 2)), hi = ss(0.2, 2.4, h);
          tmpC.copy(COL.snowLo).lerp(COL.snow, 0.35 + 0.4 * lo + 0.25 * hi); col.push(tmpC.r, tmpC.g, tmpC.b);
        }
      });
      for (let r = 0; r < rings.length - 1; r++) for (let k = 0; k < KP - 1; k++) { const a = r * KP + k, b = a + 1, c = a + KP, d = c + 1; idx.push(a, b, c, b, d, c); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, powderMat); m.receiveShadow = true; splitMesh(m, (x, z) => bandOf(z), 'piste');
    } else
    // piste, met aan elke rand een gekleurde band in de pistekleur (geel = open afgrond), zoals in de grijze versie
    {
      const rel = W.rel && pi === 0, NI = rel ? 41 : 1;   // ballonnenberg: dicht raster over de breedte, voor de halfpipe in de rechterbaan
      const perDek = [], pos = [], col = [], uv = [], idx = [], IN = [0, 0.1, 0.2, 0.72, 0.84], KP = IN.length * 2 + NI;
      rings.forEach(([i, wl, wr]) => {
        const f = clamp((wr - wl) / 10, 0.25, 1), cols = [];
        IN.forEach((e, k) => cols.push([wl + e * f, k === 2 || k === 3 ? (P.eL[i] === 1 ? WARN : BAND[P.col[i]]) : -1]));
        if (rel) for (let k = 1; k <= NI; k++) cols.push([lerp(wl + 0.84 * f, wr - 0.84 * f, k / (NI + 1)), -1]); else cols.push([(wl + wr) / 2, -1]);
        [...IN].reverse().forEach((e, k) => cols.push([wr - e * f, k === 1 || k === 2 ? (P.eR[i] === 1 ? WARN : BAND[P.col[i]]) : -1]));
        for (const [d, hex] of cols) {
          const v = pt(P, i, d, rel ? reliefH(W, i * DS, d) : 0.0); pos.push(v[0], v[1], v[2]); uv.push(d / 16, i * DS / 32);
          const sh = 0.94 + 0.06 * vnoise(v[0] / 11, v[2] / 11);
          if (hex < 0 && STROOK) { const q = STROOK(i * DS, W, pi); col.push(sh * q[0], sh * q[1], sh * q[2]); }   // de kermis: banen in twee kleuren, zoals een loper
          else if (hex < 0) col.push(sh, sh, sh); else { bandC.setHex(hex); const k = !GOUD ? 1 : hex === WARN ? 0.6 : 0; col.push(lerp(sh, bandC.r, k), lerp(sh, bandC.g, k), lerp(sh, bandC.b, k)); }   // gouden-uur-look: de kleurband is een zweem in de sneeuw, geen geverfde streep
        }
      });
      for (let r = 0; r < rings.length - 1; r++) for (let k = 0; k < KP - 1; k++) { if (leegAt(pi, rings[r][0]) || zeeAt(pi, rings[r][0])) continue; const a = r * KP + k, b = a + 1, c = a + KP, d = c + 1; idx.push(a, b, c, b, d, c); if (DEKKEN) { const q = BAAN.dekVan(rings[r][0] * DS, pi); (perDek[q] = perDek[q] || []).push(a, b, c, b, d, c); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, pisteMat); m.receiveShadow = true;
      if (DEKKEN) DEKKEN.forEach((dek, k) => { if (!perDek[k]) return; m.material = dek; g.setIndex(perDek[k]); splitMesh(m, (x, z) => bandOf(z), 'piste'); }); else splitMesh(m, (x, z) => bandOf(z), 'piste');
    }
    // randen links en rechts
    for (const side of ZWEEFT ? [] : [0, 1]) {
      const pos = [], col = [], uv = [], idx = [], KE = E_WALL.length;
      rings.forEach(([i, wl, wr]) => {
        const edge = side ? P.eR[i] : P.eL[i], lim = apronW[pi][i * 2 + side], f = edge ? 1 : clamp(lim / APRON, 0.02, 1), E = edge ? E_CLIFF : E_WALL;
        for (let k = 0; k < KE; k++) {
          const e = E[k] * f, d = side ? wr + e : wl - e, v = pt(P, i, d);
          const be = bankYi(P, i, side ? wr : wl);   // de rand van een kombocht ligt hoog; de sneeuw loopt er vanaf naar het terrein
          let y = P.y[i] + be;
          if (k > 0) {
            surface(v[0], v[2], s);
            const local = P.y[i] + profile(e, edge, v[0], v[2]) * (edge ? 1 : Math.min(1, f * 1.6));
            y = lerp(local, s.h, ss(2.5, edge ? 30 : 9, E[k]));
            if (k === KE - 1) y -= edge ? 6 : 2.4;
            y += be * (1 - ss(0.5, 8, E[k]));
          }
          pos.push(v[0], y, v[2]); uv.push(v[0] / 17, v[2] / 17);
          if (edge && k > 0) { tmpC.copy(tmpRock(v[0], y, v[2])); if (k === 1) tmpC.lerp(COL.snow, 0.8); }
          else { tmpC.copy(COL.snowLo).lerp(COL.snow, k === 0 ? 1 : ss(0.3, 0.7, fbm(v[0] / 40, v[2] / 40, 2))); if (LAND) LAND(v[0], v[2], tmpC, Math.max(0, e)); }
          col.push(tmpC.r, tmpC.g, tmpC.b);
        }
      });
      for (let r = 0; r < rings.length - 1; r++) for (let k = 0; k < KE - 1; k++) { if (gapAt(pi, rings[r][0]) || zeeAt(pi, rings[r][0])) continue; const a = r * KE + k, b = a + 1, c = a + KE, d = c + 1; if (side) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, W.free ? powderMat : snowMat); m.receiveShadow = true; m.castShadow = true; splitMesh(m, (x, z) => bandOf(z), 'pisterand');
    }
  });
  if (ZWEEFT) zweefbaan({ THREE, W, scene, pt, gapAt: leegAt, zeeAt, apronW, splitMesh, bandOf }, BAAN);

  yield;
  // ---------- ravijn: rotswanden met sneeuwrand en ijspegels, naar onder donker (zo lijkt het bodemloos) ----------
  // Piste, rand en terrein laten het gat open (gapAt, inRavine); deze wanden sluiten het af. Een strook sneeuw rond de bovenrand dekt het grove terrein af.
  if (!ZWEEFT) {
    const rockM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, flatShading: true, side: THREE.DoubleSide });
    const iceM = new THREE.MeshStandardMaterial({ color: 0xbfe3f7, roughness: 0.25, metalness: 0, transparent: true, opacity: 0.85, flatShading: true });
    const deep = C(WARM ? 0x2a0c08 : 0x050a14), ice = C(0x9fd0ee), strata = C(0x2e323b), warm = C(0x5a4f48);
    const DEP = 58, ROWS = 26, icicles = [], ir = rng(23), sh = {};
    const addMesh = (pos, col, idx, mat, flat) => {
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(pos.flatMap((v, n) => (n % 3 === 1 ? [] : [v / 17])), 2)); geo.setIndex(idx); geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.userData.prop = true; scene.add(m); return m;
    };
    // pts: bovenrand van de wand, [x, y, z, nx, nz, sneeuwbreedte] met n = naar het ravijn toe
    const snowM2 = snowMat.clone(); snowM2.side = THREE.DoubleSide;
    const wall = (pts, rim = [], vast = null) => {
      const pos = [], col = [], idx = [], NC = pts.length;
      for (let r = 0; r < ROWS; r++) {
        const f = r / (ROWS - 1), dy = -Math.pow(f, 1.6) * DEP;
        for (let k = 0; k < NC; k++) {
          const [x, y, z, nx, nz] = pts[k];
          const n1 = fbm(x / 6 + r * 0.31, z / 6 + y / 9, 3) - 0.5, n2 = fbm(x / 2.2, (y + dy) / 2.2, 2) - 0.5;
          const out = r === 0 ? 0.6 : (r === 1 ? 0.3 : -0.4) + n1 * 3.2 + n2 * 1.1 + f * 1.5;   // sneeuw steekt over, ruwe rots, naar onder iets smaller
          pos.push(x + nx * out, y + dy + (r === 0 ? 0.35 : 0), z + nz * out);
          if (r === 0) tmpC.copy(COL.snow);
          else {
            tmpC.copy(tmpRock(x, y + dy, z)).multiplyScalar(0.42).lerp(warm, 0.3);
            tmpC.lerp(strata, (0.5 + 0.5 * Math.sin((y + dy) * 1.3 + n1 * 4)) * 0.35);   // lagen in de rots
            if (r === 1) tmpC.lerp(ice, 0.55);
            tmpC.lerp(deep, ss(1, 22, -dy));                                            // dieper = donkerder
          }
          col.push(tmpC.r, tmpC.g, tmpC.b);
        }
      }
      for (let r = 0; r < ROWS - 1; r++) for (let k = 0; k < NC - 1; k++) { const a = r * NC + k, b = a + 1, c = a + NC, d = c + 1; idx.push(a, b, c, b, d, c); }
      addMesh(pos, col, idx, rockM);
      // sneeuwstrook van de bovenrand naar buiten, op terreinhoogte (rim loopt voorbij de hoeken door)
      const sp = [], sc = [], si = [];
      for (let k = 0; k < rim.length; k++) {
        const [x, y, z, nx, nz, w] = rim[k], ix = x + nx * 0.6, iz = z + nz * 0.6, ox = x - nx * w, oz = z - nz * w;
        surface(ox, oz, sh);
        sp.push(ix, y + 0.35, iz, ox, w > 0.5 ? sh.h + 0.15 : y + 0.35, oz);
        for (let n = 0; n < 2; n++) { tmpC.copy(COL.snowLo).lerp(COL.snow, n ? ss(0.3, 0.7, fbm(ox / 40, oz / 40, 2)) : 1); sc.push(tmpC.r, tmpC.g, tmpC.b); }
      }
      for (let k = 0; k < rim.length - 1; k++) { const a = k * 2, b = a + 1, c = a + 2, d = a + 3; si.push(a, b, c, b, d, c); }
      if (si.length) addMesh(sp, sc, si, snowM2);
      // de overkant ligt op een steile helling: zonder dit strookje keek je tussen de wand en de weg door naar de lucht
      if (vast) { const p2 = [], c2 = [], i2 = []; for (let k = 0; k < NC; k++) { const [x, y, z, nx, nz] = pts[k]; p2.push(x + nx * 0.6, y + 0.35, z + nz * 0.6, ...vast[k]); for (const c of [COL.snow, COL.snowLo]) c2.push(c.r, c.g, c.b); if (k) { const a = k * 2 - 2; i2.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); } } addMesh(p2, c2, i2, snowM2); }
      if (!WARM && !THEMA) for (let k = 0; k < NC; k++) if (ir() < 0.55) { const [x, y, z, nx, nz] = pts[k]; icicles.push([x + nx * (0.5 + ir() * 0.3), y - 0.3, z + nz * (0.5 + ir() * 0.3), 0.5 + ir() * ir() * 2.4]); }
    };
    for (const g of (W.gaps || [])) {
      const P = W.paths[g.path], i0 = Math.round(g.s0 / DS), i1 = Math.round(g.s1 / DS), SNOW = 10;
      const fw = (i) => { const fx = P.x[i + 1] - P.x[i - 1], fz = P.z[i + 1] - P.z[i - 1], l = Math.hypot(fx, fz); return [fx / l, fz / l]; };
      for (const [i, sg] of [[i0, 1], [i1, -1]]) {                       // dwarswand bij de afzet en bij de landing
        const [fx, fz] = fw(i), pts = [], vast = sg < 0 ? [] : null;
        for (let d = P.wl[i] - RV_SIDE; d <= P.wr[i] + RV_SIDE + 0.01; d += 1) { const v = pt(P, i, d), e = Math.max(P.wl[i] - d, d - P.wr[i], 0), k = ss(0, 4, e); surface(v[0], v[2], sh); pts.push([v[0], lerp(v[1], sh.h, k) - 0.15, v[2], fx * sg, fz * sg]); if (vast) { const q = pt(P, i + 1, d); surface(q[0], q[2], sh); vast.push([q[0], lerp(q[1], sh.h, k) - 0.12, q[2]]); } }
        wall(pts, [], vast);
      }
      for (const sd of [0, 1]) {                                         // zijwanden links en rechts
        const pts = [], rim = [];
        for (let i = i0 - 6; i <= i1 + 6; i++) {
          const d = sd ? P.wr[i] + RV_SIDE : P.wl[i] - RV_SIDE, v = pt(P, i, d), c = Math.cos(P.th[i]), s = Math.sin(P.th[i]); surface(v[0], v[2], sh);
          const q = [v[0], sh.h - 0.15, v[2], sd ? -c : c, sd ? -s : s, SNOW];
          if (i >= i0 && i <= i1) pts.push(q); else { q[0] += q[3] * 0.6; q[2] += q[4] * 0.6; q[1] += 0.1; }   // voorbij de hoek: alleen de sneeuwstrook
          rim.push(q);
        }
        wall(pts, rim);
      }
      const mid = pt(P, Math.round((i0 + i1) / 2), (P.wl[i0] + P.wr[i0]) / 2);
      const bot = new THREE.Mesh(new THREE.PlaneGeometry(P.wr[i0] - P.wl[i0] + 2 * RV_SIDE + 8, g.s1 - g.s0 + 10), new THREE.MeshBasicMaterial({ color: deep }));   // bodem: zwart, niet groter dan het ravijn: na een ravijn kan een val van 100 m komen, en dan steekt een grote bodem uit de helling
      bot.rotation.set(-Math.PI / 2, 0, -P.th[Math.round((i0 + i1) / 2)]); bot.position.set(mid[0], P.y[i0] - DEP + 3, mid[2]); bot.userData.prop = true; scene.add(bot);
    }
    if (icicles.length) {
      const cone = new THREE.ConeGeometry(0.16, 1, 5); cone.rotateX(Math.PI); cone.translate(0, -0.5, 0);
      const inst = new THREE.InstancedMesh(cone, iceM, icicles.length), mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
      icicles.forEach(([x, y, z, l], n) => { ps.set(x, y, z); sc.set(0.6 + l * 0.3, l, 0.6 + l * 0.3); mtx.compose(ps, q, sc); inst.setMatrixAt(n, mtx); });
      inst.userData.prop = true; scene.add(inst);
    }
  }

  yield;
  // ---------- bomen ----------
  // Dichtbij: een spar uit takken (vlakken met een getekende dennentak met sneeuw erop) rond een donkere kern.
  // Verder weg: dezelfde boom als plaatje op drie gekruiste vlakken (12 driehoeken per boom).
  const SNOWY = GOUD ? 1.25 : 0.82;   // 16 dec: zwaarder besneeuwde takken in de gouden-uur-look
  const boughTex = canvasTex(GOUD ? 1024 : 512, GOUD ? 1024 : 512, (g, w, h) => {
    if (w > 512) { g.scale(w / 512, h / 512); w = h = 512; }   // 16 dec: dubbel zo scherp (de camera zit dichter op de bomen)
    const r = rng(77), greens = ['#132b1c', '#193724', '#20452b', '#285233', '#1b3a26', '#31613a'], snow = [];
    g.clearRect(0, 0, w, h); g.lineCap = 'round';
    (function twig(x, y, ang, len, depth) {
      const ca = Math.cos(ang), sa = Math.sin(ang), n = Math.max(3, Math.floor(len / 3));
      for (let i = 0; i <= n; i++) {
        const t = i / n, px = x + ca * len * t, py = y + sa * len * t, nl = (11 + r() * 9) * (1 - t * 0.4) * (depth === 2 ? 0.75 : 1);
        for (const sg of [-1, 1]) for (let q = 0; q < (GOUD ? 2 : 1); q++) { const a = ang + sg * (0.7 + r() * 0.5), ox = q ? ca * 1.5 : 0, oy = q ? sa * 1.5 : 0, l2 = nl * (q ? 0.8 : 1); g.strokeStyle = greens[Math.floor(r() * greens.length)]; g.lineWidth = GOUD ? 1.5 : 2.6; g.beginPath(); g.moveTo(px + ox, py + oy); g.lineTo(px + ox + Math.cos(a) * l2, py + oy + Math.sin(a) * l2); g.stroke(); if (GOUD && r() < 0.35) { g.strokeStyle = '#4c8a50'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(px + ox + Math.cos(a) * l2 * 0.55, py + oy + Math.sin(a) * l2 * 0.55); g.lineTo(px + ox + Math.cos(a) * l2, py + oy + Math.sin(a) * l2); g.stroke(); } }
        if (depth < 2 && t > (depth ? 0.1 : 0.03) && r() < (depth ? 0.5 : 0.85) * SNOWY) snow.push([px, py, (depth ? 10 : 18) * (1.2 - t * 0.55) * (0.8 + r() * 0.5) * (SNOWY > 1 ? 1.15 : 1)]);
      }
      g.strokeStyle = '#33261a'; g.lineWidth = depth === 0 ? 5 : depth === 1 ? 2.5 : 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + ca * len, y + sa * len); g.stroke();
      if (depth < 2) { const k = Math.max(2, Math.floor(len / (depth ? 30 : 36))); for (let i = 1; i <= k; i++) { const t = i / (k + 1); for (const sg of [-1, 1]) twig(x + ca * len * t, y + sa * len * t, ang + sg * (0.62 + r() * 0.25), len * (depth ? 0.34 : 0.5 - t * 0.27) * (0.8 + r() * 0.4), depth + 1); } }
    })(256, 506, -Math.PI / 2, 480, 0);
    if (GOUD) for (const [x, y, rad] of snow) { g.fillStyle = 'rgba(150,172,214,0.55)'; g.beginPath(); g.ellipse(x, y + rad * 0.3, rad * 0.95, rad * 0.8, 0, 0, 6.3); g.fill(); }   // schaduwrand onder elk pak sneeuw
    for (const [x, y, rad] of snow) { const gr = g.createRadialGradient(x - rad * 0.15, y - rad * 0.25, rad * 0.1, x, y, rad); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(240,246,254,1)'); gr.addColorStop(0.85, GOUD ? 'rgba(190,208,238,1)' : 'rgba(206,222,242,0.95)'); gr.addColorStop(1, GOUD ? 'rgba(170,190,228,0)' : 'rgba(206,222,242,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 6.3); g.fill(); }
    if (GOUD) for (const [x, y, rad] of snow) { if (rad < 9) continue; for (let k = 0; k < 3; k++) { const a = r() * 6.283, d = r() * rad * 0.6; g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7 - rad * 0.1, rad * (0.18 + r() * 0.2), 0, 6.3); g.fill(); } }   // klontjes op de sneeuwlast
    g.fillStyle = '#fff'; g.fillRect(0, h - 60, 60, 60);        // effen hoekje voor stam en kern
  }, { k: 'tak' });
  boughTex.wrapS = boughTex.wrapT = THREE.ClampToEdgeWrapping;
  // Wat tussen de camera en de slee komt (boomtak, valmat, rots) lost op in puntjes. De camera hangt 5 m achter de slee en vloog er
  // anders dwars doorheen: dan vulde één boom het hele beeld (16 dec). Schaduwen blijven: enkel het gewone beeld knipt.
  function nearCut(m, a = 3.6, b = 4.6) {
    const prev = m.onBeforeCompile, base = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey() : prev ? prev.toString() : '';
    m.onBeforeCompile = (sh, rr) => {
      if (prev) prev(sh, rr);
      sh.fragmentShader = sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      { float nd = vViewPosition.z; if (nd < ${b.toFixed(2)}) { float nk = smoothstep(${a.toFixed(2)}, ${b.toFixed(2)}, nd); if (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) >= nk) discard; } }`);
    };
    m.customProgramCacheKey = () => base + '|dichtbij' + a;
    return m;
  }
  const treeMat = new THREE.MeshLambertMaterial({ map: boughTex, vertexColors: true, alphaTest: 0.4, side: THREE.DoubleSide });
  treeMat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n if (!gl_FrontFacing) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.02, 0.05, 0.032), 0.82);'); };   // onderkant van een tak: donker, geen sneeuw
  nearCut(treeMat); if (W.goud) goudBoom(treeMat);   // een gouden piste heeft gouden bomen
  function heroTreeGeo(seed, trim = false) {   // trim: boom óp de piste, onderaan zonder takken (je rijdt eronderdoor tot tegen de valmat, zoals de slee het voelt)
    const r = rng(seed), pos = [], uv = [], col = [], idx = [];
    const V = (x, y, z, u, v, c) => { pos.push(x, y, z); uv.push(u, v); col.push(c, c, c); return pos.length / 3 - 1; };
    const VC = (x, y, z, u, v, c) => { pos.push(x, y, z); uv.push(u, v); col.push(c[0], c[1], c[2]); return pos.length / 3 - 1; };
    const tri = (a, b, c, radial) => { // voorkant = bovenkant (takken) of buitenkant (stam, kern)
      const ax = pos[a * 3], ay = pos[a * 3 + 1], az = pos[a * 3 + 2], ux = pos[b * 3] - ax, uy = pos[b * 3 + 1] - ay, uz = pos[b * 3 + 2] - az, vx = pos[c * 3] - ax, vy = pos[c * 3 + 1] - ay, vz = pos[c * 3 + 2] - az;
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const ok = radial ? nx * (ax + pos[b * 3] + pos[c * 3]) + nz * (az + pos[b * 3 + 2] + pos[c * 3 + 2]) > 0 : ny > 0;
      if (ok) idx.push(a, b, c); else idx.push(a, c, b);
    };
    const ring = (rad, y, c, seg = 6) => { const a = []; for (let i = 0; i < seg; i++) { const an = i / seg * 6.2832; a.push(VC(Math.cos(an) * rad, y, Math.sin(an) * rad, 0.05, 0.05, c)); } return a; };
    const band = (A, B) => { for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length; tri(A[i], B[i], A[j], true); tri(A[j], B[i], B[j], true); } };
    const bark = [0.3, 0.21, 0.15], dark = [0.03, 0.075, 0.05];
    band(ring(0.3, -0.5, bark), ring(0.2, 3.2, bark));
    const stem = [0.1, 0.085, 0.06], c0 = trim ? ring(0.9, 3.4, dark, 7) : ring(2.0, 1.4, dark, 7), c1 = ring(0.9, 5.8, dark, 7), c1b = ring(0.26, 8.6, stem, 7), c2 = ring(0.1, 12.8, stem, 7); band(c0, c1); band(c1, c1b); band(c1b, c2);
    const N = 13;
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1), y = 1.9 + i * 0.89 + (r() - 0.5) * 0.12, L0 = lerp(4.0, 0.95, Math.pow(t, 1.12)), n = Math.round(lerp(9, 5, t));
      for (let k = 0; k < n; k++) {
        const az = (k / n) * 6.2832 + i * 0.83 + (r() - 0.5) * 0.45, L = L0 * (0.8 + r() * 0.4), wd = L * 0.5, droop = (0.3 + r() * 0.24) * (1 - t * 0.3) + (i === 0 ? 0.12 : 0), ca = Math.cos(az), sa = Math.sin(az), st = [];
        if (trim && y - L * (droop + 0.16) < 3.1) continue;
        for (const [q, sh] of [[0, 0.55], [1, 1]]) {
          const rad = 0.1 + L * q * 0.95, yy = y - L * droop * q, sag = 0.16 * L;
          st.push([V(ca * rad + sa * wd, yy - sag, sa * rad - ca * wd, 0.08, 0.012 + q * 0.95, sh), V(ca * rad, yy, sa * rad, 0.5, 0.012 + q * 0.95, sh), V(ca * rad - sa * wd, yy - sag, sa * rad + ca * wd, 0.92, 0.012 + q * 0.95, sh)]);
        }
        for (const h of [0, 1]) { tri(st[0][h], st[0][h + 1], st[1][h]); tri(st[0][h + 1], st[1][h + 1], st[1][h]); }
      }
    }
    band(ring(0.34, 12.75, [0.95, 0.97, 1], 5), ring(0.02, 13.75, [0.97, 0.98, 1], 5));     // besneeuwde punt
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }
  // 16 dec: getekende boom voor de gouden-uur-look: gladde lagen met een dikke sneeuwkap, daaronder een donkergroene rand. Geen takjes-textuur:
  // rustig van vorm, zoals de bergen en de lucht. Elke laag is een kegel sneeuw met een golvende rand, met eronder een groene rok en een donkere onderkant.
  function styTreeGeo(seed, trim = false) {
    const r = rng(seed), pos = [], col = [], idx = [], SEG = 11;
    const V = (x, y, z, c) => { pos.push(x, y, z); col.push(c[0], c[1], c[2]); return pos.length / 3 - 1; };
    const snowHi = [1.0, 0.99, 0.97], snowLo = [0.88, 0.9, 0.99], green = [0.12, 0.3, 0.25], greenLo = [0.07, 0.2, 0.17], under = [0.02, 0.07, 0.06], bark = [0.26, 0.17, 0.13];
    const cone = (yTop, yRim, rad, cTop, cRim, wob, droop, up) => {   // kegel met gedeelde top; up = bovenkant zichtbaar (anders onderkant)
      const top = V(0, yTop, 0, cTop), ring = [];
      for (let i = 0; i < SEG; i++) { const a = i / SEG * 6.2832, k = 1 + (wob ? wob[i] : 0); ring.push(V(Math.cos(a) * rad * k, yRim - (droop ? droop[i] : 0), Math.sin(a) * rad * k, cRim)); }
      for (let i = 0; i < SEG; i++) { const j = (i + 1) % SEG; if (up) idx.push(top, ring[j], ring[i]); else idx.push(top, ring[i], ring[j]); }
    };
    // stam
    { const a = [], b = []; for (let i = 0; i < 6; i++) { const an = i / 6 * 6.2832; a.push(V(Math.cos(an) * 0.34, -0.5, Math.sin(an) * 0.34, bark)); b.push(V(Math.cos(an) * 0.22, 4.2, Math.sin(an) * 0.22, bark)); }
      for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; idx.push(a[i], b[i], a[j], a[j], b[i], b[j]); } }
    const N = 6;
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1), yb = lerp(trim ? 3.6 : 1.7, 10.4, t), rad = lerp(trim ? 2.6 : 3.7, 1.05, Math.pow(t, 0.9)) * (0.94 + r() * 0.12), ht = lerp(3.6, 2.6, t);
      const wob = [], droop = []; for (let k = 0; k < SEG; k++) { wob.push((r() - 0.5) * 0.22 + (k % 2 ? 0.07 : -0.05)); droop.push(r() * 0.35 + (k % 2 ? 0.28 : 0)); }
      const d2 = droop.map((d) => d + 0.34);
      cone(yb + ht * 0.72, yb, rad * 0.98, green, greenLo, wob, d2, true);          // groene rok: steekt onder de sneeuw uit
      cone(yb + 0.5, yb, rad * 0.98, under, under, wob, d2, false);                 // donkere onderkant
      cone(yb + ht, yb + 0.1, rad * 0.95, snowHi, snowLo, wob, droop, true);         // sneeuwkap
    }
    cone(14.1, 12.4, 0.5, snowHi, snowHi, null, null, true);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2).fill(0.05), 2)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }
  // 21 dec: eigen bomen per wereld. Japan: kersenbloesem (roze bollen op een donkere stam), Vulkaan: verbrande kale bomen met as op de takken.
  // Allebei beginnen de takken pas boven 3,4 m, dus dezelfde boom staat ook óp de piste (je rijdt eronderdoor tot tegen de valmat).
  function partsGeo(parts) {   // [geo, kleur(y, ny) -> [r,g,b]] samen tot één boom met vertexkleuren en een uv in het effen hoekje van de takkentextuur
    const gs = parts.map(([g, col]) => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); const P = g.attributes.position, N = g.attributes.normal, c = [];
      for (let i = 0; i < P.count; i++) c.push(...col(P.getY(i), N.getY(i)));
      g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.count * 2).fill(0.05), 2)); return g; });
    return mergeGeometries(gs);
  }
  const limb = (x0, y0, z0, x1, y1, z1, r0, r1) => { const L = Math.hypot(x1 - x0, y1 - y0, z1 - z0), g = new THREE.CylinderGeometry(r1, r0, L, 5, 1, true); g.translate(0, L / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0).normalize())); g.translate(x0, y0, z0); return g; };
  function sakuraGeo(seed) {
    const r = rng(seed), parts = [], bark = () => [0.22, 0.12, 0.12];
    parts.push([limb(0, -0.5, 0, 0.15, 3.6, 0.1, 0.36, 0.24), bark]);
    const tips = [];
    for (let k = 0; k < 4; k++) { const a = k / 4 * 6.283 + r() * 0.8, L = 2.4 + r() * 0.8, x = Math.cos(a) * L, z = Math.sin(a) * L, y = 5.6 + r() * 1.2; parts.push([limb(0.15, 3.4, 0.1, x, y, z, 0.2, 0.08), bark]); tips.push([x, y, z]); }
    tips.push([0, 7.6, 0]);
    for (const [x, y, z] of tips) for (let j = 0; j < 3; j++) {
      const rad = 1.3 + r() * 0.9, g = new THREE.IcosahedronGeometry(rad, 1), pk = r();
      g.scale(1, 0.78, 1); g.translate(x + (r() - 0.5) * 1.8, y + (r() - 0.2) * 1.2, z + (r() - 0.5) * 1.8);
      const base = pk < 0.3 ? [1.0, 0.8, 0.88] : pk < 0.75 ? [0.98, 0.64, 0.78] : [0.93, 0.52, 0.7];
      parts.push([g, (yy, ny) => { const k = 0.62 + 0.38 * (ny * 0.5 + 0.5); return [Math.min(1, base[0] * k + 0.04), base[1] * k, base[2] * k]; }]);
    }
    return partsGeo(parts);
  }
  function deadTreeGeo(seed) {
    const r = rng(seed), parts = [], burnt = (y, ny) => ny > 0.55 ? [0.62, 0.6, 0.6] : [0.09, 0.06, 0.06];   // as op alles wat naar boven kijkt
    parts.push([limb(0, -0.5, 0, 0.2, 9.5, -0.1, 0.42, 0.06), burnt]);
    for (let k = 0; k < 7; k++) { const y0 = 3.6 + k * 0.8 + r() * 0.4, a = k * 2.4 + r(), L = 2.6 - k * 0.25 + r() * 0.6, x = Math.cos(a) * L, z = Math.sin(a) * L, y1 = y0 + 1.1 + r() * 1.4;
      parts.push([limb(0, y0, 0, x, y1, z, 0.16 - k * 0.012, 0.03), burnt]);
      if (k < 4) parts.push([limb(x * 0.6, y0 + (y1 - y0) * 0.6, z * 0.6, x * 0.6 + Math.cos(a + 1) * 0.9, y1 + 0.9, z * 0.6 + Math.sin(a + 1) * 0.9, 0.06, 0.02), burnt]); }
    return partsGeo(parts);
  }
  const STY = QS.get('boom') === 'glad', WT = W.mood === 'japan' ? sakuraGeo : W.mood === 'vulkaan' ? deadTreeGeo : toverBoom(THREE, W, { limb, partsGeo, rng });
  const heroGeo = WT ? WT(21) : STY ? styTreeGeo(21) : heroTreeGeo(21), pisteTreeGeo = WT ? heroGeo : STY ? styTreeGeo(21, true) : heroTreeGeo(21, true);   // Andy 16 dec: de echte bomen blijven (gladde boom alleen met ?boom=glad)
  // plaatje van de boom voor de verre bomen
  const impostorTex = (() => {
    const rt = new THREE.WebGLRenderTarget(256, 512, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    const sc = new THREE.Scene(); sc.add(new THREE.AmbientLight(0xffffff, 2.0)); const dl = new THREE.DirectionalLight(0xffffff, 1.1); dl.position.set(0.5, 1, 0.7); sc.add(dl); sc.add(new THREE.Mesh(heroGeo, treeMat));
    const cam = new THREE.OrthographicCamera(-4.6, 4.6, 14.2, -0.5, 0.1, 60); cam.position.set(0, 0, 25);
    const old = renderer.getClearAlpha(); renderer.setRenderTarget(rt); renderer.setClearColor(0x16301f, 0); renderer.clear(); tekenWereld(sc, cam); renderer.setRenderTarget(null); renderer.setClearColor(0x000000, old);
    rt.texture.anisotropy = MAXA; rommel.push(rt); return rt.texture;
  })();
  const impostorMat = new THREE.MeshLambertMaterial({ map: impostorTex, alphaTest: 0.33, color: new THREE.Color(1.22, 1.22, 1.22) });
  const impostorGeo = (() => {
    const pos = [], uv = [], nor = [], idx = [], W2 = 4.6, H0 = -0.5, H1 = 14.2;
    for (let k = 0; k < 3; k++) for (const face of [1, -1]) {
      const a = k * Math.PI / 3 + 0.2, dx = Math.cos(a), dz = Math.sin(a), b = pos.length / 3;
      for (const [sx, y, u, v] of [[-1, H0, 0, 0], [1, H0, 1, 0], [-1, H1, 0, 1], [1, H1, 1, 1]]) { pos.push(dx * W2 * sx, y, dz * W2 * sx); uv.push(u, v); const l = Math.hypot(0.62, 0.78); nor.push(dx * sx * 0.62 / l, 0.78 / l, dz * sx * 0.62 / l); }
      if (face > 0) idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); else idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    return g;
  })();
  const obstacleSpots = [], lichtBomen = [];   // lichtBomen: vlak naast de piste, krijgen op Kerstnacht lampjes
  {
    const DICHT = (W.wereld && W.wereld.dicht) || 1, TINT = W.wereld && W.wereld.tint, r = rng(3), near = [], far = [], s = {}, step = 6.2, stepF = 8.6, HERO_E = 30;
    // free ride: rond elke chalet naast de kom een open plek met een inham bergop, zodat je hem van ver ziet staan (een doel in free ride, vrij.js)
    const open = [], ruim = [];
    if (W.free) for (const c of W.chalets) { if (c.vast) continue; const pt = (sAt) => { MAIN.at(clamp(sAt, 0, MAIN.len - 4), F0); const d = c.side < 0 ? F0.wl - c.off : F0.wr + c.off; return [F0.x + Math.cos(F0.th) * d, F0.z + Math.sin(F0.th) * d]; }; open.push([pt(c.s), pt(c.s - 45)]); }
    const AR = W.arena && !W.arena.lus ? W.arena : null, inArena = (px, pz) => (!!AR && Math.hypot(px - AR.x, pz - AR.z) < AR.R + AR.hw + 13) || (W.spel === 'kroon' && Math.hypot(px - W.arena.x, pz - W.arena.z) < 27);   // kroonvallei: geen bomen rond het paleis   // sneeuwbalfeest: het plein rond de ring blijft open
    if (W.wereld && W.wereld.open) for (const [sA, uit, R] of W.wereld.open(W)) { MAIN.at(clamp(sA, 0, MAIN.len - 4), F0); const d = uit < 0 ? F0.wl + uit : F0.wr + uit, x = F0.x + Math.cos(F0.th) * d, z = F0.z + Math.sin(F0.th) * d; ruim.push([x, z, R * R]); }   // rond iets groots (een podium, een huis) staan er geen bomen
    const ZP = W.wereld && W.wereld.zeepeil ? W.wereld.zeepeil(W) : null, inZee = (h, pz) => !!ZP && pz < ZP.z && h < ZP.y + 0.8;   // een zee achter de finish: geen bomen in het water
    // soms zijn dat duizend plekken: een rooster van 32 m, zodat elke boom enkel de plekken in zijn buurt bekijkt
    const vakken = new Map(); for (const p of ruim) { const R = Math.sqrt(p[2]); for (let i = Math.floor((p[0] - R) / 32); i <= Math.floor((p[0] + R) / 32); i++) for (let j = Math.floor((p[1] - R) / 32); j <= Math.floor((p[1] + R) / 32); j++) { const k = i * 65536 + j, l = vakken.get(k); if (l) l.push(p); else vakken.set(k, [p]); } }
    const inRuim = (px, pz) => { const l = vakken.get(Math.floor(px / 32) * 65536 + Math.floor(pz / 32)); return !!l && l.some(([x, z, R2]) => (px - x) ** 2 + (pz - z) ** 2 < R2); };
    const inOpen = (px, pz) => inRuim(px, pz) || open.some(([a, b]) => { const vx = b[0] - a[0], vz = b[1] - a[1], u = clamp(((px - a[0]) * vx + (pz - a[1]) * vz) / (vx * vx + vz * vz), 0, 1), dx = px - a[0] - vx * u, dz = pz - a[1] - vz * u; return dx * dx + dz * dz < 196; });
    if (!ZWEEFT) for (let z = NEAR.z0 + 20; z < NEAR.z1 - 10; z += step) for (let x = NEAR.x0 + 20; x < NEAR.x1 - 20; x += step) {
      const px = x + (r() - 0.5) * step * 0.95, pz = z + (r() - 0.5) * step * 0.95, pick = r(), sc = 0.7 + r() * 0.8, rot = r() * 6.283, tone = 0.8 + r() * 0.3;
      if (offAxis(px, pz) > 120 || inOpen(px, pz) || inArena(px, pz)) continue;
      surface(px, pz, s); if (s.e > HERO_E || s.e < 4.8 || s.cliff > 0.02 || (s.zee > 0.02 && s.e < 42) || inRavine(px, pz, 4) || inZee(s.h, pz)) continue;
      if (pick > (forestMask(px, pz) * 0.8 + 0.08) * (s.e < 11 ? 0.3 : 1) * DICHT) continue;
      near.push([px, s.h - 0.3, pz, sc * (s.e < 11 ? 0.8 : 1), rot, tone]); if (W.mood === 'kerst' && s.e < 17) lichtBomen.push(near[near.length - 1]);
    }
    if (!ZWEEFT) for (let z = NEAR.z0 + 20; z < NEAR.z1 - 10; z += stepF) for (let x = NEAR.x0 + 20; x < NEAR.x1 - 20; x += stepF) {
      const px = x + (r() - 0.5) * stepF, pz = z + (r() - 0.5) * stepF, pick = r(), sc = 0.75 + r() * 0.85, rot = r() * 6.283, tone = 0.8 + r() * 0.3;
      if (offAxis(px, pz) > CORR - 14 || inOpen(px, pz) || inArena(px, pz)) continue;
      surface(px, pz, s); if (s.e <= HERO_E || s.cliff > 0.02 || (s.zee > 0.02 && s.e < 42) || inRavine(px, pz, 4) || inZee(s.h, pz)) continue;
      if (pick > (forestMask(px, pz) * 0.9 + 0.05) * DICHT) continue;
      far.push([px, s.h - 0.3, pz, sc, rot, tone]);
    }
    const pisteTrees = [], freeTrees = [];
    const inCave = (o) => (W.tunnels || []).some((z) => z.cave && z.path === o.path && o.s > z.s0 && o.s < z.s1);
    for (const o of W.obstacles) { if (o.mover || o.dier || inCave(o)) continue; const P = W.paths[o.path]; P.at(o.s, F0); const x = F0.x + Math.cos(F0.th) * o.d, z = F0.z + Math.sin(F0.th) * o.d; if (W.free && o.path === 0) { const q = hash2(Math.round(x * 7), Math.round(z * 7)); freeTrees.push([x, F0.y + reliefH(W, o.s, o.d) - 0.35, z, 0.55 + q * 0.55, q * 6.283, 0.86 + q * 0.2]); continue; } pisteTrees.push([x, F0.y - 0.2, z, 0.72, 1.3, 0.95]); obstacleSpots.push([x, F0.y, z, o.r]); }
    const M = new THREE.Matrix4(), Qn = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), YA = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
    const fill = (im, t, i) => { Qn.setFromAxisAngle(YA, t[4]); Sc.set(t[3], t[3] * (0.9 + (i % 7) * 0.04), t[3]); M.compose(V.set(t[0], t[1], t[2]), Qn, Sc); im.setMatrixAt(i, M); if (TINT) { const q = TINT(hash2(Math.round(t[0] * 7), Math.round(t[2] * 7))); im.setColorAt(i, c.setRGB(t[5] * q[0], t[5] * q[1], t[5] * q[2])); } else im.setColorAt(i, c.setRGB(t[5], t[5], Math.min(1, t[5] * 1.03))); };
    const BOOM = { schaduw: true, dicht: 140, verGeo: impostorGeo, verMat: impostorMat, vak: 50, tag: 'bomen' };   // dezelfde bomen in twee versies: dichtbij de echte, verderop het plaatje
    menigte(heroGeo, treeMat, near, fill, BOOM); menigte(impostorGeo, impostorMat, far, fill, { vak: 90, tag: 'bomen ver' });
    menigte(heroGeo, treeMat, freeTrees, fill, BOOM);
    if (pisteTrees.length) { const im = new THREE.InstancedMesh(pisteTreeGeo, treeMat, pisteTrees.length); pisteTrees.forEach((t, i) => fill(im, t, i)); im.castShadow = true; im.frustumCulled = false; scene.add(im); }   // bomen op de piste: altijd de echte boom
  }
  // ijspilaar in de grot: van vloer tot plafond, in plaats van een boom
  for (const o of W.obstacles) {
    if (o.mover || o.dier || !(W.tunnels || []).some((z) => z.cave && z.path === o.path && o.s > z.s0 && o.s < z.s1)) continue;
    const P = W.paths[o.path]; P.at(o.s, F0); const x = F0.x + Math.cos(F0.th) * o.d, z = F0.z + Math.sin(F0.th) * o.d, hgt = (F0.wr - F0.wl) / 2 + 2.6;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(o.r * 0.75, o.r, hgt + 1, 7), new THREE.MeshStandardMaterial({ color: 0x9fe6ff, roughness: 0.15, metalness: 0.1, emissive: 0x2a8fc0, emissiveIntensity: 0.6 }));
    m.position.set(x, F0.y + hgt / 2 - 0.5, z); m.castShadow = true; scene.add(m);
  }
  // valmat rond een boom op de piste (zoals op echte pistes)
  for (const [x, y, z, rad] of obstacleSpots) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.04, 1.5, 14), nearCut(new THREE.MeshStandardMaterial({ color: 0xff7a1a, roughness: 0.7 })));
    m.position.set(x, y + 0.7, z); m.castShadow = true; m.receiveShadow = true; scene.add(m);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(rad * 1.02, rad * 1.02, 0.22, 14), nearCut(new THREE.MeshStandardMaterial({ color: 0xffe14d, roughness: 0.7 }))); b.position.set(x, y + 1.05, z); scene.add(b);
  }

  yield;
  // ---------- pistepaaltjes ----------
  if (!ZWEEFT) {
    const list = [];
    W.paths.forEach((P, pi) => { for (let i = 0; i < P.n; i += 6) for (const side of [0, 1]) { if (apronW[pi][i * 2 + side] < 1.2 || (side ? P.eR[i] : P.eL[i]) !== 0 || gapAt(pi, i) || (W.free && pi === 0 && i * DS < W.sFinish - 110) || (pi === 0 && (W.arenden || []).some((q) => i * DS > q.s0 - 6 && i * DS < q.s1 + 6))) continue; const v = pt(P, i, side ? P.wr[i] + 0.9 : P.wl[i] - 0.9); list.push({ p: v, y: P.y[i] + 0.75, th: P.th[i], c: W.goud ? PAAL : BAND[P.col[i]] }); } });
    const tint = (g, k) => { g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count * 3).fill(k), 3)); return g; };   // de stok iets donkerder dan de schijf
    const poleG = new THREE.CylinderGeometry(0.05, 0.06, 2.3, 5); poleG.translate(0, 1.15, 0);
    const discG = new THREE.CylinderGeometry(0.3, 0.3, 0.05, 10); discG.rotateX(Math.PI / 2); discG.translate(0, 2.25, 0);
    const M = new THREE.Matrix4(), Qn = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(1, 1, 1), YA = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
    const fill = (im, o, i) => { Qn.setFromAxisAngle(YA, -o.th); M.compose(V.set(o.p[0], o.y, o.p[2]), Qn, Sc); im.setMatrixAt(i, M); im.setColorAt(i, c.setHex(o.c)); };
    menigte(mergeGeometries([tint(poleG, 0.85), tint(discG, 1)]), new THREE.MeshLambertMaterial({ vertexColors: true }), list, fill, { schaduw: true, ver: 560, vak: 70, tag: 'paaltjes' });
  }

  yield;
  // ---------- bevroren meer in het dal (free ride, 16 dec): het doel van de afdaling, zoals op het referentiebeeld ----------
  // Een groot vlak ijs op de dalbodem, lichtblauw met barsten en sneeuwvlekken; glad, zodat de lage zon er een gouden baan op legt.
  const LAKE = { x: MAIN.x[MAIN.n - 1] - 150, z: Z_END - 1040, rx: 1900, rz: 560 };
  if (W.free) {
    const iceTex = canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#3f86ad'; g.fillRect(0, 0, w, h); const r = rng(12);
      for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h, rad = 40 + r() * 120, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(${r() < 0.35 ? '225,238,250' : r() < 0.5 ? '40,96,140' : '96,160,200'},${0.25 + r() * 0.3})`); gr.addColorStop(1, 'rgba(120,170,205,0)'); g.fillStyle = gr; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) g.fillRect(x - rad + ox, y - rad + oy, rad * 2, rad * 2); }
      g.lineCap = 'round';
      for (let i = 0; i < 26; i++) { let x = r() * w, y = r() * h, a = r() * 6.283; g.strokeStyle = `rgba(255,255,255,${0.35 + r() * 0.4})`; g.lineWidth = 0.8 + r() * 1.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { a += (r() - 0.5) * 1.1; x += Math.cos(a) * (14 + r() * 26); y += Math.sin(a) * (14 + r() * 26); g.lineTo(x, y); } g.stroke(); }
    });
    iceTex.repeat.set(1, 1);
    const pos = [], col = [], uv = [], idx = [], NS = 72, RINGS = [0, 0.55, 0.86, 1.0, 1.12], c0 = new THREE.Color(0xffffff), c1 = new THREE.Color(0.9, 0.9, 0.9);
    const yL = Y_FLOOR + 2.6;
    RINGS.forEach((f, ri) => { for (let k = 0; k < NS; k++) { const a = k / NS * 6.2832, wob = ri < 2 ? 1 : 1 + 0.16 * Math.sin(a * 5 + 1.3) + 0.09 * Math.sin(a * 11 + 0.4) + 0.05 * Math.sin(a * 23), x = LAKE.x + Math.cos(a) * LAKE.rx * f * wob, z = LAKE.z + Math.sin(a) * LAKE.rz * f * wob;
      pos.push(x, yL + (ri === 4 ? -1.5 : 0), z); uv.push(x / 260, z / 260); const cc = ri >= 3 ? c1 : c0; col.push(cc.r, cc.g, cc.b); } });
    for (let ri = 0; ri < RINGS.length - 1; ri++) for (let k = 0; k < NS; k++) { const a = ri * NS + k, b = ri * NS + (k + 1) % NS, c = a + NS, d = b + NS; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const ice = new THREE.MeshStandardMaterial({ map: iceTex, vertexColors: true, roughness: 0.16, metalness: 0, emissive: 0x1f5a86, emissiveIntensity: 0.3 });
    // de buitenste rand is sneeuw: daar verdwijnt het ijs onder de oever
    ice.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n { float sn = smoothstep(0.98, 0.91, vColor.g); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.97, 1.0), sn); roughnessFactor = mix(roughnessFactor, 0.95, sn); }'); };
    const m = new THREE.Mesh(g, ice); m.receiveShadow = false; m.userData.tag = 'meer'; scene.add(m);
  }

  yield;
  // ---------- dorp, gehuchten en rivier in het dal ----------
  if (W.mood !== 'maan' && !(W.wereld && W.wereld.leeg)) {
    const r = rng(31), wallG = new THREE.BoxGeometry(1, 1, 1), roofG = new THREE.ConeGeometry(0.8, 0.62, 4, 1); wallG.translate(0, 0.5, 0); roofG.rotateY(Math.PI / 4); roofG.translate(0, 1.3, 0);
    const ex = MAIN.x[MAIN.n - 1], ez = Z_END, H = [];
    const inLake = (x, z) => W.free && ((x - LAKE.x) / (LAKE.rx + 60)) ** 2 + ((z - LAKE.z) / (LAKE.rz + 60)) ** 2 < 1;
    for (const [cx, cz, n, rad] of [[ex + 140, ez - 430, 190, 560], [-950, ez - 560, 80, 380], [-2100, ez - 470, 60, 330], [-3400, ez - 640, 70, 420], [1500, ez - 520, 60, 350], [-1500, ez - 1250, 40, 300]])
      for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.pow(r(), 0.7) * rad, x = cx + Math.cos(a) * d * 1.5, z = cz + Math.sin(a) * d * 0.7; if (Math.abs(z - riverZ(x)) < 40 || inLake(x, z)) continue; H.push([x, z, 13 + r() * 12, 8 + r() * 6, r() * 3.14, Math.floor(r() * 5), 0.8 + r() * 0.6]); }
    const walls = new THREE.InstancedMesh(wallG, new THREE.MeshStandardMaterial({ roughness: 0.9 }), H.length), roofs = new THREE.InstancedMesh(roofG, new THREE.MeshStandardMaterial({ color: THEMA ? SPUL.dak || 0xb9553a : 0xf7fbff, roughness: 0.9 }), H.length);
    const M = new THREE.Matrix4(), Qn = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), YA = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
    H.forEach(([x, z, w, h, rot, ci, dp], i) => { Qn.setFromAxisAngle(YA, rot); Sc.set(w, h, w * dp); M.compose(V.set(x, macro(x, z) - 1, z), Qn, Sc); walls.setMatrixAt(i, M); roofs.setMatrixAt(i, M); walls.setColorAt(i, c.setHex([0xe9dcc3, 0x8a5c3c, 0xd9c7a8, 0x6f4a34, 0xf0e6d2][ci])); });
    walls.frustumCulled = roofs.frustumCulled = false; scene.add(walls, roofs);
    const tw = new THREE.Mesh(new THREE.BoxGeometry(11, 40, 11), new THREE.MeshStandardMaterial({ color: 0xefe6d4 })), sp = new THREE.Mesh(new THREE.ConeGeometry(9, 30, 4), new THREE.MeshStandardMaterial({ color: 0x7a3b2a }));
    const cx = ex + 170, cz = ez - 470, cy = macro(cx, cz); tw.position.set(cx, cy + 20, cz); sp.position.set(cx, cy + 55, cz); sp.rotation.y = Math.PI / 4; scene.add(tw, sp);
    // rivier
    const pos = [], idx = []; let k = 0;
    for (let x = -9000; x <= 9000; x += 60) { const z = riverZ(x), y = Y_FLOOR + 2.2; pos.push(x, y, z - 17, x, y, z + 17); if (k) { const a = k * 2; idx.push(a - 2, a - 1, a, a - 1, a + 1, a); } k++; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    scene.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x5d86b3, roughness: 0.35, side: THREE.DoubleSide })));
  }

  yield;
  // ---------- lucht ----------
  let skyRef = null;
  {
    const sky = new THREE.Mesh(new THREE.SphereGeometry(24000, 32, 20), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { sunDir: { value: sunDir }, cHor: { value: GOUD ? new THREE.Color(0xffc49a) : HAZE }, cMid: { value: new THREE.Color(GOUD ? 0x8fb0f0 : 0x5ea2ea) }, cZen: { value: new THREE.Color(GOUD ? 0x2f58c4 : 0x0e3f9e) }, uWarm: { value: 1 },
        tPano: { value: null }, uPano: { value: 0 }, uPanoTint: { value: new THREE.Color(0xffffff) }, cMist: { value: HAZE }, tNoise: { value: null }, uCloud: { value: GOUD && !W.night ? 1 : 0 }, uZon: { value: 1 }, uWorld: { value: 0 }, uLmAz: { value: 0 }, cVer: { value: new THREE.Color().setRGB(W.mood === 'japan' ? 0.78 : 0.3, W.mood === 'japan' ? 0.66 : 0.1, W.mood === 'japan' ? 0.86 : 0.12) }, cDicht: { value: new THREE.Color().setRGB(W.mood === 'japan' ? 0.56 : 0.1, W.mood === 'japan' ? 0.48 : 0.04, W.mood === 'japan' ? 0.74 : 0.06) }, cTop: { value: new THREE.Color().setRGB(0.98, 0.95, 1.0) }, cBerg: { value: new THREE.Color().setRGB(W.mood === 'japan' ? 0.42 : 0.08, W.mood === 'japan' ? 0.42 : 0.035, W.mood === 'japan' ? 0.7 : 0.045) } },   // bergkleuren per wereld: ver, dichtbij, de grote berg
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 vDir; uniform vec3 sunDir, cHor, cMid, cZen, uPanoTint, cMist, cVer, cDicht, cBerg, cTop; uniform float uWarm, uPano, uCloud, uZon, uWorld, uLmAz; uniform sampler2D tPano, tNoise;
        float cl(vec2 p) { return texture2D(tNoise, p).r * 0.55 + texture2D(tNoise, p * 2.17 + 0.37).r * 0.3 + texture2D(tNoise, p * 4.9 + 0.11).r * 0.15; }
        void main(){ vec3 d = normalize(vDir); float h = d.y;
          // heldere nevel aan de horizon, diep blauw naar boven; aan de kant van de zon een warme gloed laag bij de horizon
          vec3 c = mix(cHor, cMid, smoothstep(-0.02, 0.2, h)); c = mix(c, cZen, smoothstep(0.1, 0.7, h));
          float sd = max(dot(d, sunDir), 0.0), az = max(dot(normalize(vec2(d.x, d.z) + 1e-5), normalize(vec2(sunDir.x, sunDir.z) + 1e-5)), 0.0);
          c = mix(c, vec3(1.0, 0.74, 0.44), uWarm * pow(az, 2.5) * (1.0 - smoothstep(0.0, 0.34, h)) * 0.7);
          vec3 glow = vec3(1.0, 0.8, 0.52) * (pow(sd, 6.0) * 0.4 + pow(sd, 48.0) * 0.7) * mix(0.5, 1.0, uWarm) * (uWorld > 2.5 ? 0.25 : 1.0) * (uZon + uWarm < 0.01 ? 0.0 : 1.0);   // op de maan is er geen lucht die gloeit, en in de nacht is er geen zon
          c += glow + vec3(1.0, 0.96, 0.86) * smoothstep(0.99925, 0.99965, sd) * 9.0 * uZon;
          // wolken (16 dec): een laag sluiers hoog in de lucht, oranje waar de zon erdoor schijnt, lila in de schaduw
          if (uCloud > 0.0 && h > 0.015) {
            vec2 q = d.xz / (h + 0.16) * 0.11; float n = cl(q + 0.3) * 0.75 + cl(q * 0.37 + 0.71) * 0.45;
            float cov = smoothstep(0.56, 0.86, n) * smoothstep(0.015, 0.14, h) * (1.0 - smoothstep(0.5, 0.95, h)) * uCloud;
            vec3 lit = mix(vec3(0.74, 0.66, 0.86), vec3(1.0, 0.66, 0.4), clamp(pow(sd, 1.6) * 1.5 + pow(az, 3.0) * 0.35, 0.0, 1.0)) + vec3(1.0, 0.86, 0.6) * pow(sd, 10.0) * 0.6;
            c = mix(c, lit, cov * 0.85);
          }
          // bergpanorama rond de horizon (4x gespiegeld rondom, dus zonder naad). Het beeld heeft een uitgesneden lucht: de zon en de wolken staan erachter.
          if (uPano > 0.0) {
            float el = asin(clamp(h, -1.0, 1.0)), v = (el + 0.168) / 0.672;
            if (v < 1.0) {
              float u = atan(d.z, d.x) / 6.2831853 * 4.0; u = abs(fract(u * 0.5) * 2.0 - 1.0);
              vec4 px = texture2D(tPano, vec2(u, clamp(v, 0.02, 0.995))); vec3 pc = pow(px.rgb, vec3(2.2)) * uPanoTint;
              pc *= mix(vec3(0.86, 0.9, 1.06), vec3(1.2, 1.0, 0.8), pow(az, 1.5) * uWarm);             // tegen de zon in warmer, ervan weg koeler
              pc = mix(cMist * uPanoTint, pc, smoothstep(0.05, 0.3, v));
              c = mix(c, pc, uPano * px.a) + glow * 0.45 * px.a * uPano;
            }
          }
          // 21 dec: eigen bergen per wereld in plaats van de Alpen. Twee lagen heuvelkammen en één grote berg voor je uit:
          // Japan = een Fuji met sneeuwkap, Vulkaan = een donkere vulkaan met een gloeiende krater, lavastromen en een rookpluim.
          if (uWorld > 0.5) {
            float el = asin(clamp(h, -1.0, 1.0)), a = atan(d.z, d.x), J = uWorld < 1.5 ? 1.0 : 0.0;
            float da = abs(mod(a - uLmAz + 3.14159, 6.28318) - 3.14159);
            vec3 cFar = cVer, cNear = cDicht;
            float r1 = 0.04 + 0.022 * sin(a * 5.0 + 1.3) + 0.014 * sin(a * 11.0 + 0.4) + 0.006 * sin(a * 23.0 + 2.0);
            if (el < r1) c = mix(c, mix(cHor, cFar, 0.75), smoothstep(-0.03, 0.03, el) * 0.95 + 0.05);
            // de grote berg
            float top = J > 0.5 ? 0.15 : 0.14, w = J > 0.5 ? 0.42 : 0.4, pk = (J > 0.5 ? 0.2 : 0.19) * pow(max(0.0, 1.0 - da / w), J > 0.5 ? 1.7 : 1.25), lm = min(pk, top);
            if (el < lm && uWorld < 2.5) {
              vec3 body = cBerg;
              body = mix(mix(cHor, cFar, 0.6), body, smoothstep(0.0, 0.07, el));
              if (J > 0.5) { float sn = lm - 0.05 - 0.018 * sin(da * 90.0) * smoothstep(0.0, 0.2, da) - 0.012 * sin(da * 37.0); body = mix(body, cTop, smoothstep(sn - 0.004, sn + 0.004, el)); }
              else { float cr = smoothstep(top * 0.97, top, pk), st = pow(max(0.0, sin(da * 90.0 + sin(el * 160.0) * 0.8 + 1.0)), 40.0) * smoothstep(lm - 0.07, lm, el) * smoothstep(0.14, 0.03, da) + smoothstep(lm - 0.01, lm, el) * cr;
                body += vec3(1.0, 0.36, 0.08) * st * 1.6; }
              c = body;
            }
            if (J < 0.5 && uWorld < 2.5) {   // gloed boven de krater en een rookpluim die naar rechts waait
              float up = el - top; c += vec3(1.0, 0.4, 0.12) * exp(-da * da * 600.0) * exp(-max(up, 0.0) * 30.0) * step(0.0, up) * 0.8;
              float wid = 0.05 + max(up, 0.0) * 0.8, off = a - uLmAz - max(up, 0.0) * 1.2;
              float pl = smoothstep(wid, wid * 0.3, abs(off)) * step(0.0, up) * smoothstep(0.5, 0.05, up);
              float n = texture2D(tNoise, vec2(off * 2.0, up * 3.0)).r;
              c = mix(c, mix(vec3(0.16, 0.08, 0.09), vec3(0.5, 0.22, 0.16), exp(-up * 25.0)), pl * smoothstep(0.25, 0.65, n) * 0.92);
            }
            float r2 = 0.018 + 0.013 * sin(a * 7.0 + 2.1) + 0.009 * sin(a * 17.0 + 0.9) + 0.004 * sin(a * 41.0);
            if (el < r2) c = mix(c, mix(cHor, cNear, 0.85), smoothstep(-0.03, 0.02, el) * 0.9 + 0.1);
          }
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky); skyRef = sky;
    { const nt = canvasTex(256, 256, (g, w, h) => { const img = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4, n = tileNoise(x / w, y / h, 5) * 0.6 + tileNoise(x / w, y / h, 11) * 0.4; img.data[o] = img.data[o + 1] = img.data[o + 2] = n * 255; img.data[o + 3] = 255; } g.putImageData(img, 0, 0); }, { srgb: false });
      nt.wrapS = nt.wrapT = THREE.RepeatWrapping; sky.material.uniforms.tNoise.value = nt; }
    if (GOUD && !['japan', 'vulkaan', 'maan', 'snoep'].includes(W.mood) && !(W.wereld && !luchtVan(W).pano)) plaatje('assets/art/pano.webp', (tx) => { tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping; tx.minFilter = THREE.LinearFilter; tx.generateMipmaps = false; sky.material.uniforms.tPano.value = tx; sky.material.uniforms.uPano.value = 1; });
  }
  const sky = skyRef;

  // =====================================================================================================
  // Vanaf hier: het spel tekenen. Zelfde functies en zelfde regels als view.js (grijze versie).
  // =====================================================================================================
  const F = {}, G = {}, buildMs = Math.round(performance.now() - tBuild);
  const lam = (hex, o) => new THREE.MeshLambertMaterial({ color: hex, ...o });

  yield;
  // ---------- licht: de zon staat vast; de schaduwkaart schuift mee met de speler ----------
  // zon schuin voor je (links), 26 graden hoog: tegenlicht, lange schaduwen naar je toe, glinsterende sneeuw, warm goudgeel zonlicht tegen koel blauwe schaduw (de hemel vult de schaduw blauw)
  const SUN_AZ = Number(QS.get('zaz') || (GOUD ? -0.62 : -1.78)), SUN_EL = Number(QS.get('zel') || (GOUD ? 0.25 : 0.55));   // ?zaz=&zel= om andere zonnestanden te proberen
  sunDir.set(Math.sin(SUN_AZ) * Math.cos(SUN_EL), Math.sin(SUN_EL), -Math.cos(SUN_AZ) * Math.cos(SUN_EL)).normalize();
  const hemi = new THREE.HemisphereLight(GOUD ? 0x86a8ff : 0x96bfff, GOUD ? 0xe9e4ee : 0xdde7f5, GOUD ? 1.5 : 1.05); scene.add(hemi);
  const HEMI_C = hemi.color.clone(), CAVE_HEMI = new THREE.Color(W.goud ? 0xffd9a0 : 0xc4e2ff);   // in de grot: lichter ijsblauw schijnsel
  const sun = new THREE.DirectionalLight(GOUD ? 0xffc988 : 0xffe4bd, GOUD ? 7.6 : 4.0); let SUN_I = sun.intensity, HEMI_I = hemi.intensity, MIST = 0.00019;   // het gewone licht van deze piste: daar keert het naar terug na een grot (vastgelegd zodra lucht en nacht klaar zijn)
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -72, right: 72, top: 72, bottom: -72, near: 20, far: 620 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.35; sun.shadow.radius = 2.5;
  scene.add(sun, sun.target);
  const lightR = new THREE.Vector3().crossVectors(sunDir, new THREE.Vector3(0, 1, 0)).normalize(), lightU = new THREE.Vector3().crossVectors(lightR, sunDir).normalize(), sunT = new THREE.Vector3(), ZON = { T: sun.target.position, R: lightR, U: lightU };   // ZON = welk stuk van de berg op de schaduwkaart past (veel.js)
  function aimSun(x, y, z) { // doel op hele schaduwpixels, anders flikkeren de schaduwranden tijdens het rijden
    sunT.set(x, y, z); const px = 144 / sun.shadow.mapSize.x, a = Math.round(sunT.dot(lightR) / px) * px, b = Math.round(sunT.dot(lightU) / px) * px, c = sunT.dot(sunDir);
    sunT.set(0, 0, 0).addScaledVector(lightR, a).addScaledVector(lightU, b).addScaledVector(sunDir, c);
    sun.target.position.copy(sunT); sun.position.copy(sunT).addScaledVector(sunDir, 300);
  }

  yield;
  // ---------- Nachtpiste (8 dec): donkere lucht met sterren en een maan, mist die alles verder dan een bocht inslikt,
  // een koplamp die met de camera meedraait en fakkels langs de piste (vlam + gloed op de sneeuw, geen echte lampen: dat blijft vlot op een iPad)
  yield;
  // ---------- werelden (20 dec, uit Sleddor): een eigen lucht en licht per wereld, op dezelfde bergen ----------
  if (W.mood === 'japan' || W.mood === 'vulkaan') {   // de grote berg staat een beetje rechts van de richting van start naar finish
    const P = W.paths[0], A = {}, B = {}; P.at(0, A); P.at(P.len - 1, B); const u = sky.material.uniforms;
    u.uWorld.value = W.mood === 'japan' ? 1 : 2; u.uLmAz.value = Math.atan2(B.z - A.z, B.x - A.x) - 0.12;
  }
  const toverArg = isTover(W) && (() => { const P = W.paths[0], A = {}, B = {}; P.at(0, A); P.at(P.len - 1, B); return { THREE, W, scene, sky, HAZE, sun, hemi, sunDir, rng, richting: Math.atan2(B.z - A.z, B.x - A.x) }; })();
  if (toverArg && !W.night) { toverLucht(toverArg); lightR.crossVectors(sunDir, new THREE.Vector3(0, 1, 0)).normalize(); lightU.crossVectors(lightR, sunDir).normalize(); }   // 's nachts na de gewone nacht, zie verder. Een wereld mag haar zon verzetten (zonOp): de schaduwkaart kijkt mee
  const GEENZON = !!(W.wereld && luchtVan(W).geenZon);
  if (W.mood === 'japan') {   // Japan: een roze ochtend
    HAZE.setHex(0xf2cbd9); scene.fog.color.copy(HAZE); const u = sky.material.uniforms;
    u.cHor.value = new THREE.Color(0xffb9c9); u.cMid.value.setHex(0xf0a8d2); u.cZen.value.setHex(0x7a6fd2); u.uPanoTint.value.setRGB(1.0, 0.84, 0.92); sun.color.setHex(0xffddd2);
  }
  if (W.mood === 'vulkaan') {   // Vulkaan: schemer onder een gloeiende lucht
    HAZE.setHex(0x54262a); scene.fog.color.copy(HAZE); scene.fog.density = 0.0011; const u = sky.material.uniforms;
    u.cHor.value = new THREE.Color(0xff6a1e); u.cMid.value.setHex(0x7c2434); u.cZen.value.setHex(0x1b0e1c); u.uWarm.value = 0.6; u.uPanoTint.value.setRGB(0.6, 0.32, 0.3); sun.color.setHex(0xff9a5c); sun.intensity *= 0.85;
    scene.traverse((o) => { if (o.isHemisphereLight) { o.color.setHex(0xffa27a); o.groundColor.setHex(0x3a1a20); o.intensity *= 0.8; } });
  }
  if (W.goud) goudLicht({ THREE, W, scene, sky, HAZE, sun, hemi });   // een gouden piste: overal hetzelfde goudgele licht (goud3d.js)
  let headlamp = null, hemi0 = null, toverTik = null, brokI = 0;
  if (W.night) {
    HAZE.setHex(0x101a33); scene.fog.color.copy(HAZE); scene.fog.density = 0.0034;
    sky.material.uniforms.cMid.value.setHex(0x0a1330); sky.material.uniforms.cZen.value.setHex(0x03060f); sky.material.uniforms.uWarm.value = 0; sky.material.uniforms.cHor.value = HAZE; sky.material.uniforms.uPanoTint.value.setRGB(0.05, 0.075, 0.17);
    sunDir.set(-0.35, 0.55, -0.76).normalize();   // de maan: dezelfde schijf in de lucht, nu wit en hoog
    lightR.crossVectors(sunDir, new THREE.Vector3(0, 1, 0)).normalize(); lightU.crossVectors(lightR, sunDir).normalize();   // schaduwkaart richten volgens de maan (stond nog op de zon: de schaduw lag dan naast de slee)
    sun.color.setHex(0x9fb8ff); sun.intensity = 0.55;
    scene.traverse((o) => { if (o.isHemisphereLight) { o.intensity = 0.32; o.color.setHex(0x6d86c8); o.groundColor.setHex(0x22304f); hemi0 = o; } });
    // sterren
    { const n = 1400, pos = new Float32Array(n * 3), rr = rng(77); for (let i = 0; i < n; i++) { const a = rr() * Math.PI * 2, y = 0.08 + rr() * 0.92, c = Math.sqrt(1 - y * y); pos.set([Math.cos(a) * c * 20000, y * 20000, Math.sin(a) * c * 20000], i * 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const st = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85, depthWrite: false }));
      st.renderOrder = -9; st.frustumCulled = false; sky.add(st); }
    // noorderlicht (Lapland): een band van groen en paars licht rond de hemel die traag golft, en een iets lichtere nacht met een groene zweem
    if (W.aurora) {
      if (hemi0) { hemi0.intensity = 0.5; hemi0.color.setHex(0x74cfae); }
      const au = { uT: { value: 0 } };
      const am = new THREE.Mesh(new THREE.CylinderGeometry(15000, 15000, 9000, 96, 1, true), new THREE.ShaderMaterial({ uniforms: au, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'varying vec2 vUv; uniform float uT; void main(){ float x = vUv.x * 6.2832; float w = sin(x * 3.0 + uT * 0.11) * 0.5 + sin(x * 7.0 - uT * 0.07) * 0.25; float y = vUv.y - 0.18 - w * 0.12; float band = smoothstep(0.0, 0.07, y) * pow(max(0.0, 1.0 - y / 0.7), 2.2); float rays = 0.55 + 0.45 * sin(x * 61.0 + sin(x * 9.0 + uT * 0.3) * 3.0 + uT * 0.5); float env = 0.35 + 0.65 * smoothstep(-0.2, 0.6, sin(x * 2.0 + uT * 0.05) + 0.4 * sin(x * 5.0 - uT * 0.08)); vec3 c = mix(vec3(0.15, 1.0, 0.5), vec3(0.6, 0.25, 1.0), smoothstep(0.1, 0.6, y)); gl_FragColor = vec4(c * band * rays * env * 0.9, 1.0); }' }));
      am.position.y = 5200; am.renderOrder = -8; am.frustumCulled = false; am.onBeforeRender = () => { au.uT.value = performance.now() / 1000; }; sky.add(am);
    }
    if (isTover(W)) toverLucht(toverArg);
    // koplamp
    headlamp = new THREE.SpotLight(0xfff1d6, 260 * ((W.wereld && W.wereld.lamp) || 1), 130, 0.55, 0.6, 1.4); headlamp.castShadow = false; scene.add(headlamp, headlamp.target);
    // fakkels: om de 22 m aan beide kanten, om en om verschoven
    const flames = [], poles = [], glowsN = [];
    W.paths.forEach((P, pi) => { for (let i = 0; i < P.n; i += 11) for (const side of [0, 1]) {
      if ((W.mood !== 'kerst' && (i / 11 + side) % 2) || (side ? P.eR[i] : P.eL[i]) === 1 || gapAt(pi, i) || zeeAt(pi, i)) continue;
      const d = side ? P.wr[i] + 1.3 : P.wl[i] - 1.3, x = P.x[i] + Math.cos(P.th[i]) * d, z = P.z[i] + Math.sin(P.th[i]) * d, y = P.y[i] + bankYi(P, i, side ? P.wr[i] : P.wl[i]);
      poles.push([x, y, z]); flames.push([x, y + 2.25, z]); glowsN.push([x, y + 0.05, z]);
    } });
    const M4 = new THREE.Matrix4(), V3 = new THREE.Vector3(), Q0 = new THREE.Quaternion(), S1 = new THREE.Vector3(1, 1, 1);
    const inst = (geo, m, list, shadow) => { const im = new THREE.InstancedMesh(geo, m, list.length); list.forEach((p, i) => { M4.compose(V3.set(p[0], p[1], p[2]), Q0, S1); im.setMatrixAt(i, M4); }); im.castShadow = shadow; im.frustumCulled = false; scene.add(im); return im; };
    const poleG = new THREE.CylinderGeometry(0.06, 0.08, 2.1, 5); poleG.translate(0, 1.05, 0);
    if (W.mood !== 'spook') inst(poleG, lam(0x2a2018), poles, false);
    const flameG = new THREE.ConeGeometry(0.2, 0.75, 7); flameG.translate(0, 0.3, 0);
    if (W.mood === 'spook') { const [g, m] = pompoen(THREE); inst(g, m, poles.map(([x, y, z]) => [x, y + 0.6, z]), false).instanceMatrix.needsUpdate = true; for (const f of flames) f[1] -= 1.7; }   // Spookbos: pompoenen met een gloeiend gezicht
    else if (W.mood !== 'kerst') inst(flameG, new THREE.MeshBasicMaterial({ color: 0xffb347, fog: false }), flames, false);   // Kerstnacht: lichtslingers (toverdecor.js)
    // gloed: een zachte oranje vlek op de sneeuw en een halo rond de vlam (optellend licht)
    const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,200,120,1)'); g.addColorStop(0.35, 'rgba(255,150,60,0.45)'); g.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const spotG = new THREE.PlaneGeometry(9, 9); spotG.rotateX(-Math.PI / 2);
    inst(spotG, new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.7 }), glowsN, false);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9, fog: false }));
    const haloPool = []; for (let i = 0; i < 40; i++) { const h = halo.clone(); h.scale.set(2.6, 2.6, 1); h.visible = false; scene.add(h); haloPool.push(h); }
    headlamp.userData.halos = { pool: haloPool, flames };
  }
  SUN_I = sun.intensity; HEMI_I = hemi.intensity; HEMI_C.copy(hemi.color); MIST = scene.fog.density;
  const weerTik = weerBeeld({ THREE, W, sky, HAZE, sun, hemi, mist: MIST });   // bliksem en een lucht die omslaat (weer.js)

  yield;
  // ---------- vaste dingen op de baan: schansen, poorten, borden, brugleuning ----------
  function label(text, bg, fg = '#fff') {
    const c = document.createElement('canvas'); c.width = 512; c.height = 160;
    const x = c.getContext('2d'); if (W.spiegel) { x.translate(512, 0); x.scale(-1, 1); }   // spiegelpiste: het hele beeld wordt gespiegeld, dus de borden schrijven we andersom
    x.fillStyle = bg; x.fillRect(0, 0, 512, 160);
    x.strokeStyle = '#fff'; x.lineWidth = 10; x.strokeRect(5, 5, 502, 150);
    x.fillStyle = fg; x.font = '900 84px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(text, 256, 86, 468);   // een lange tekst wordt smaller gezet in plaats van afgesneden
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAXA;
    return new THREE.MeshBasicMaterial({ map: t });
  }
  const woodD = lam(0x4a3626), orange = lam(0xff7a1a), snowL = lam(0xeef4fc);
  const jumpTex = canvasTex(256, 128, (g, w, h) => {   // drie pijlen naar de lip toe (rechts in het plaatje = vooruit), wat verweerd zoals verf op sneeuw
    g.clearRect(0, 0, w, h); g.lineJoin = 'miter';
    for (let k = 0; k < 3; k++) { const x = 28 + k * 78; g.beginPath(); g.moveTo(x, 12); g.lineTo(x + 50, h / 2); g.lineTo(x, h - 12); g.lineWidth = 22; g.strokeStyle = `rgba(255,${112 + k * 14},26,${0.6 + k * 0.16})`; g.stroke(); }
    g.globalCompositeOperation = 'destination-out'; let sd = 9; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * 0.5})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 1.5); }
  });
  const SCHANS = W.wereld && W.wereld.schans ? (typeof W.wereld.schans === 'function' ? W.wereld.schans(W) : W.wereld.schans) : null;   // elke wereld mag zijn schansen een eigen kleur geven
  const velM = ([teken, kleur, meter]) => { const c = document.createElement('canvas'); c.width = c.height = 256; teken(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / meter, 1 / meter); t.rotation = -Math.PI / 2; t.anisotropy = 4; return new THREE.MeshLambertMaterial({ map: t, color: kleur }); };
  for (const j of W.jumps) { // schans: sneeuw met oranje zijkanten en een oranje rand op de lip
    const P = W.paths[j.path]; P.at(j.s, F);   // de schans ligt rond j.s, van j.s - len/2 tot de lip op j.s + len/2, net als in sim.js (stond een halve schans te vroeg)
    const jw = Math.min(j.hw, (F.wr - F.wl) / 2 - 0.3);   // een schans voor een ravijn is zo breed als de piste
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(j.len, 0); sh.lineTo(j.len, j.h); sh.lineTo(0, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: jw * 2, bevelEnabled: false }); g.translate(-j.len / 2, 0, -jw);
    const huid = huidVan(W, j.s), vel = huid && RUGVEL[W.rugS], m = new THREE.Mesh(g, huid ? [lam(huid[2]), vel ? velM(vel) : lam(huid[1])] : [orange, SCHANS ? lam(SCHANS) : snowL]); m.castShadow = true; m.receiveShadow = true;   // op de kop van een langnek: zijn vel
    const lip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, jw * 2), orange); lip.position.set(j.len / 2 - 0.22, j.h + 0.02, 0); lip.rotation.z = Math.atan(j.h / j.len); m.add(lip);
    { // pijlen in oranje sneeuwverf op de aanloop (16 dec): geen losse planken meer
      const L = Math.hypot(j.len, j.h), tx = jumpTex.clone(); tx.needsUpdate = true; tx.repeat.set(1, Math.max(1, Math.round(jw * 2 / 3.6)));
      const pg = new THREE.PlaneGeometry(L * 0.8, jw * 2 - 0.3); pg.rotateX(-Math.PI / 2);
      const st = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      st.position.set(-L * 0.06, j.h / 2 + 0.03 - j.h * 0.06, 0); st.rotation.z = Math.atan(j.h / j.len); m.add(st);
    }
    m.position.set(F.x + Math.cos(F.th) * j.d, F.y, F.z + Math.sin(F.th) * j.d);
    m.rotation.order = 'YXZ'; m.rotation.y = Math.PI / 2 - F.th; m.rotation.z = -Math.atan(F.sl);
    scene.add(m);
  }

  // ---- boostplaten, poortjes en diepe sneeuw (eenvoudige vormen, in beide tekenlagen gelijk)
  const iceMat = new THREE.MeshPhongMaterial({ color: 0x8fd6f4, emissive: 0x0d3a52, specular: 0xffffff, shininess: 90 });
  const bundel = bundelaar(THREE, scene);   // alles wat hierna met bundel.doos of bundel.lap gemaakt wordt, tekenen we samen
  // een plat of hoog blok op de weg: d = opzij, op = hoeveel meter erboven. In een schuine bocht kantelt het mee met de weg (24 dec: de rode poorten van Japan hingen daar half in de grond)
  const strip = (P, s, d, w, len, h, hex, op = 0) => {
    P.at(s, F); const T = Math.atan(F.bk || 0), c = Math.cos(T), z = d - Math.sin(T) * (op + h / 2), m = new THREE.Mesh(new THREE.BoxGeometry(len, h, w / c), lam(hex));
    m.position.set(F.x + Math.cos(F.th) * z, F.y + bankY(F, Math.max(F.wl, Math.min(F.wr, d))) + c * (op + h / 2) + (W.rel && P === W.main ? reliefH(W, s, d) + 0.12 : 0), F.z + Math.sin(F.th) * z);
    m.rotation.order = 'YXZ'; m.rotation.y = Math.PI / 2 - F.th; m.rotation.x = -T; m.rotation.z = -Math.atan(F.sl); return bundel.doos(m);
  };
  // bevroren meer (Noorderlicht): platen van blauw ijs over de hele breedte van de piste
  for (const z of W.wereld && W.wereld.eigenijs ? [] : W.ijs || []) for (let sv = z.s0; sv < z.s1; sv += 4) { W.main.at(sv + 2, F); const m = strip(W.main, sv + 2, (F.wl + F.wr) / 2, F.wr - F.wl + 1.5, 4.4, 0.07, 0x7fd2f2); m.material = iceMat; m.receiveShadow = true; }
  // Japan: rode poorten over de piste. De palen staan buiten de rand, de balken hangen 5 m hoog: je rijdt er altijd onderdoor.
  for (const sv of isTover(W) ? [] : W.torii || []) {
    W.main.at(sv, F); const wl = F.wl - 1.1, wr = F.wr + 1.1, mid = (wl + wr) / 2, w = wr - wl, RED = 0xd23a2e;
    strip(W.main, sv, wl, 0.6, 0.6, 6.2, RED); strip(W.main, sv, wr, 0.6, 0.6, 6.2, RED);
    strip(W.main, sv, mid, w + 0.8, 0.5, 0.45, RED, 4.6);
    strip(W.main, sv, mid, w + 3.2, 0.7, 0.55, RED, 5.7);
    strip(W.main, sv, mid, w + 3.8, 0.9, 0.25, 0x23191c, 6.25);
  }
  // de Toverberg: slingers, zuurstokken, donuts, kraters en spoken
  if (isTover(W)) {
    const plekken = [], Mx = new THREE.Matrix4(), Vx = new THREE.Vector3(), Qx = new THREE.Quaternion(), Sx = new THREE.Vector3(), cx = new THREE.Color(), P = W.main;
    for (let i = 0; i < P.n; i += 11) for (const kant of [0, 1]) { if ((W.mood !== 'kerst' && (i / 11 + kant) % 2) || (kant ? P.eR[i] : P.eL[i]) === 1 || gapAt(0, i) || zeeAt(0, i)) continue; const d = kant ? P.wr[i] + 1.3 : P.wl[i] - 1.3; plekken.push([P.x[i] + Math.cos(P.th[i]) * d, P.y[i] + bankYi(P, i, kant ? P.wr[i] : P.wl[i]), P.z[i] + Math.sin(P.th[i]) * d, P.th[i], kant, i * DS]); }
    const inst = (geo, m, list) => { const im = new THREE.InstancedMesh(geo, m, list.length); list.forEach(([x, y, z, sc, kl], i) => { Mx.compose(Vx.set(x, y, z), Qx, Sx.setScalar(sc)); im.setMatrixAt(i, Mx); im.setColorAt(i, cx.setHex(kl)); }); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); return im; };
    scene.userData.weg = wegvrij(W, (x, z) => surface(x, z, {}).h);
    toverTik = toverDecor({ THREE, W, scene, lam, inst, plekken, bomen: lichtBomen, F, grond: (x, z) => surface(x, z, {}) });
  }
  // Vulkaan: een stroom gloeiende lava langs beide randen van de piste (buiten de baan: je kan er niet in rijden)
  if (W.lava && W.lava.length) { const lavaMat = W.mood === 'snoep' ? new THREE.MeshStandardMaterial({ color: 0x5a2d14, roughness: 0.18 }) : new THREE.MeshBasicMaterial({ color: 0xff7a1a, fog: false });   // op de Snoepberg stroomt er chocolade
    for (const z of W.lava) for (let sv = z.s0; sv < z.s1; sv += 4) { W.main.at(sv + 2, F); for (const d of [F.wl - 1.9, F.wr + 1.9]) { const m = strip(W.main, sv + 2, d, 2.2 + Math.sin(sv * 0.37 + d) * 0.6, 4.4, 1.3, 0xff7a1a); m.material = lavaMat; } } }
  // boostplaat (16 dec, naar still 2): een plaat van blauw ijs met een gouden rand die op de sneeuw ligt en de grond volgt (ook de duinen van de
  // free ride), met gouden pijlen die naar voren lopen en een warme gloed eromheen. Geen licht, geen schaduw: het kost het toestel bijna niets.
  const padFlow = [], flowEigen = []; let padT = 0, flowTexRef = null;
  {
    const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const baseTex = canvasTex(256, 448, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      rr(g, 18, 18, w - 36, h - 36, 30);
      const ice = g.createLinearGradient(0, h, 0, 0); ice.addColorStop(0, '#12309c'); ice.addColorStop(0.45, '#1f6fe6'); ice.addColorStop(1, '#49c4ff'); g.fillStyle = ice; g.fill();
      g.save(); g.clip();
      let sd = 77; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
      for (let i = 0; i < 7; i++) { const x = rnd() * w, gr = g.createLinearGradient(x, 0, x + 60, 0); gr.addColorStop(0, 'rgba(160,225,255,0)'); gr.addColorStop(0.5, 'rgba(160,225,255,0.22)'); gr.addColorStop(1, 'rgba(160,225,255,0)'); g.fillStyle = gr; g.save(); g.transform(1, 0, -0.5, 1, 0, 0); g.fillRect(x - 40, 0, 60, h); g.restore(); }   // schuine lichtbanen in het ijs
      for (let i = 0; i < 260; i++) { const a = rnd(); g.fillStyle = `rgba(235,250,255,${0.25 + a * 0.6})`; const r = a > 0.93 ? 2.2 : 1; g.fillRect(rnd() * w, rnd() * h, r, r); }   // ijskristallen
      const mid = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, h * 0.55); mid.addColorStop(0, 'rgba(120,215,255,0.35)'); mid.addColorStop(1, 'rgba(120,215,255,0)'); g.fillStyle = mid; g.fillRect(0, 0, w, h);
      g.restore();
      const gold = g.createLinearGradient(0, 0, w, h); gold.addColorStop(0, '#fff3b0'); gold.addColorStop(0.35, '#ffc83a'); gold.addColorStop(0.7, '#ff9a1c'); gold.addColorStop(1, '#ffe07a');
      rr(g, 18, 18, w - 36, h - 36, 30); g.shadowColor = 'rgba(255,170,30,0.9)'; g.shadowBlur = 16; g.lineWidth = 13; g.strokeStyle = gold; g.stroke(); g.shadowBlur = 0;
      rr(g, 15, 15, w - 30, h - 30, 32); g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,252,225,0.9)'; g.stroke();
    });
    const flowTex = canvasTex(256, 128, (g, w, h) => {   // één pijl per tegel; de tegel herhaalt zich over de lengte en schuift naar voren
      g.clearRect(0, 0, w, h); g.lineJoin = 'miter'; g.lineCap = 'butt';
      const arrow = (dy) => { g.beginPath(); g.moveTo(26, 92 + dy); g.lineTo(128, 30 + dy); g.lineTo(230, 92 + dy); };
      for (const dy of [0, h, -h]) {   // ook de buren, zodat de gloed over de naad van de tegel doorloopt
        arrow(dy); g.shadowColor = 'rgba(255,150,20,0.95)'; g.shadowBlur = 14; g.lineWidth = 30; g.strokeStyle = '#ffab1f'; g.stroke(); g.shadowBlur = 0;
        arrow(dy); g.lineWidth = 19; g.strokeStyle = '#ffd95a'; g.stroke();
        arrow(dy - 4); g.lineWidth = 6; g.strokeStyle = 'rgba(255,253,230,0.95)'; g.stroke();
      }
    });
    const haloTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, 'rgba(255,205,110,0.5)'); gr.addColorStop(0.45, 'rgba(255,170,70,0.2)'); gr.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
    const beamTex = canvasTex(64, 256, (g) => {   // lichtzuil (alleen free ride): zo zie je de plaat liggen in de brede kom
      const up = g.createLinearGradient(0, 256, 0, 0); up.addColorStop(0, 'rgba(255,215,130,0.55)'); up.addColorStop(0.35, 'rgba(255,200,110,0.22)'); up.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = up; g.fillRect(0, 0, 64, 256);
      const side = g.createLinearGradient(0, 0, 64, 0); side.addColorStop(0, 'rgba(0,0,0,1)'); side.addColorStop(0.5, 'rgba(0,0,0,0)'); side.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = side; g.fillRect(0, 0, 64, 256);
    });
    const baseMat = new THREE.MeshBasicMaterial({ map: baseTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const flowMat = new THREE.MeshBasicMaterial({ map: flowTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    const haloMat = new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    const beamMat = new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0.6 });
    // een lap die de grond volgt: s0..s1 langs de baan, d0..d1 dwars; (u0..u1, v0..v1) = het stuk van de textuur
    const lap = (P, s0, s1, d0, d1, lift, mat, u1 = 1, v1 = 1, order = 1) => {
      const NS = Math.max(2, Math.ceil((s1 - s0) / 0.8)), NW = Math.max(2, Math.ceil((d1 - d0) / 0.8)), pos = [], uv = [], idx = [], rel = W.rel && P === W.main;
      for (let i = 0; i <= NS; i++) {
        const s = s0 + (s1 - s0) * i / NS; P.at(s, F); const cx = Math.cos(F.th), sx = Math.sin(F.th);
        for (let j = 0; j <= NW; j++) { const d = d0 + (d1 - d0) * j / NW; pos.push(F.x + cx * d, F.y + bankY(F, d) + (rel ? reliefH(W, s, d) : 0) + lift, F.z + sx * d); uv.push(u1 * j / NW, v1 * i / NS); }
      }
      for (let i = 0; i < NS; i++) for (let j = 0; j < NW; j++) { const a = i * (NW + 1) + j, b = a + 1, c = a + NW + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
      const m = new THREE.Mesh(g, mat); m.renderOrder = order; return bundel.lap(m);
    };
    // eigen platen (22 dec): de grote boosts van de moeilijke route en de springveer. Elk een eigen kleur, een eigen teken, en een lichtzuil die je van ver ziet.
    const PLAAT = {   // [onder, midden, boven, rand, zuil (r,g,b), teken]; teken(g) tekent in een vak van 200 x 200 rond (0, 0)
      veer: ['#06451f', '#0f9a48', '#5df08c', '#eafff1', '70,255,140'],
      vuur: ['#5a0a00', '#c42a04', '#ff7a12', '#ffe08a', '255,110,20', (g) => { for (const [k, c] of [[1, '#ffb21a'], [0.7, '#ffe45c'], [0.4, '#fffbe0']]) { g.save(); g.translate(0, 98); g.scale(k * 0.88, k * 0.88); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-92, -8, -92, -96, -44, -140); g.bezierCurveTo(-40, -104, -18, -104, -14, -122); g.bezierCurveTo(-8, -170, 0, -196, 26, -226); g.bezierCurveTo(26, -170, 88, -130, 84, -62); g.bezierCurveTo(82, -22, 48, 0, 0, 0); g.fillStyle = c; g.fill(); g.restore(); } }],
      ijs: ['#05306e', '#1277d8', '#7fe0ff', '#f2fdff', '90,200,255', (g) => { g.strokeStyle = '#f6feff'; g.lineWidth = 17; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -94); g.moveTo(-28, -84); g.lineTo(0, -56); g.lineTo(28, -84); g.stroke(); g.restore(); } }],
      bliksem: ['#2c0a72', '#6a2be0', '#b98bff', '#ffef5a', '255,236,80', (g) => { g.beginPath(); for (const [x, y] of [[22, -104], [-58, 14], [-8, 14], [-26, 104], [60, -22], [10, -22]]) g.lineTo(x, y); g.closePath(); g.fillStyle = '#fff04a'; g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.fill(); g.stroke(); }],
      vleugels: ['#0b5f7a', '#25b3cf', '#b6f6ff', '#ffffff', '170,245,255', (g) => { g.fillStyle = '#ffffff'; for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { g.save(); g.scale(sd, 1); g.translate(10, 40); g.rotate(-1.15 + i * 0.36); g.beginPath(); g.ellipse(54 - i * 4, 0, 54 - i * 6, 13, 0, 0, 6.3); g.fill(); g.restore(); } }],
      raket: ['#5e0030', '#d4145a', '#ff7aa2', '#fff0c8', '255,80,140', (g) => { g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(-20, 52); g.lineTo(0, 108); g.lineTo(20, 52); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, -108); g.bezierCurveTo(46, -62, 38, 6, 30, 58); g.lineTo(-30, 58); g.bezierCurveTo(-38, 6, -46, -62, 0, -108); g.fill(); g.beginPath(); g.moveTo(-32, 10); g.lineTo(-66, 66); g.lineTo(-28, 52); g.moveTo(32, 10); g.lineTo(66, 66); g.lineTo(28, 52); g.fill(); g.fillStyle = '#d4145a'; g.beginPath(); g.arc(0, -30, 16, 0, 6.3); g.fill(); }],
    };
    const eigen = {}; const plaat = (soort) => {
      if (eigen[soort]) return eigen[soort]; const [k0, k1, k2, rand, rgb, teken] = PLAAT[soort] || PLAAT.vuur;
      const base = canvasTex(256, 384, (g, w, h) => {
        const f = g.createLinearGradient(0, h, 0, 0); for (const [o, c] of [[0, k0], [0.5, k1], [1, k2]]) f.addColorStop(o, c);
        rr(g, 14, 14, w - 28, h - 28, 34); g.fillStyle = f; g.fill(); g.lineWidth = 14; g.strokeStyle = rand; g.shadowColor = `rgb(${rgb})`; g.shadowBlur = 18; g.stroke(); g.shadowBlur = 0;
        if (teken) { g.lineJoin = 'round'; g.lineCap = 'round'; g.translate(w / 2, h / 2); teken(g); }
      });
      const m = (map, f, extra = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: f, polygonOffsetUnits: f, ...extra });
      const pijl = teken ? null : canvasTex(256, 128, (g, w) => { g.lineWidth = 26; g.strokeStyle = '#f2fff6'; g.shadowColor = '#0c5a2c'; g.shadowBlur = 8; for (const dy of [0, 128, -128]) { g.beginPath(); g.moveTo(40, 96 + dy); g.lineTo(w / 2, 30 + dy); g.lineTo(w - 40, 96 + dy); g.stroke(); } });
      const kl = `rgba(${rgb},`;
      const zuil = canvasTex(64, 256, (g) => { const u = g.createLinearGradient(0, 256, 0, 0); u.addColorStop(0, kl + '0.75)'); u.addColorStop(0.4, kl + '0.28)'); u.addColorStop(1, kl + '0)'); g.fillStyle = u; g.fillRect(0, 0, 64, 256); const q = g.createLinearGradient(0, 0, 64, 0); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(0.5, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = q; g.fillRect(0, 0, 64, 256); });
      return eigen[soort] = { base: m(base, -2), flow: pijl && m(pijl, -3), pijl, zuil: new THREE.MeshBasicMaterial({ map: zuil, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.8 }) };
    };
    for (const p of W.pads || []) {
      if (p.vel || p.soort === 'sprong') continue;   // een varken als trampoline: dieren3d.js tekent het; de springplank van een heg: kick10beeld.js
      if (p.soort) {
        const E = plaat(p.soort), P = W.paths[p.path], s0 = p.s - p.len / 2 - 1, s1 = p.s + p.len / 2 + 1; lap(P, s0, s1, p.d - p.hw, p.d + p.hw, 0.07, E.base, 1, 1, 2);
        if (E.flow) { padFlow.push(lap(P, s0 + 0.8, s1 - 0.8, p.d - p.hw * 0.8, p.d + p.hw * 0.8, 0.09, E.flow, 1, 3, 3)); flowEigen.push(E.pijl); }
        P.at(p.s, F); const x = F.x + Math.cos(F.th) * p.d, z = F.z + Math.sin(F.th) * p.d, y = F.y + bankY(F, p.d);
        for (const a of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(p.hw * 2, 13), E.zuil); b.position.set(x, y + 6.5, z); b.rotation.y = -F.th + a; b.renderOrder = 4; bundel.lap(b); }
        continue;
      }
      const P = W.paths[p.path], n = Math.max(1, Math.round(p.hw / 2.6)), lift = W.free && P === W.main ? 0.1 : 0.05, s0 = p.s - p.len / 2, s1 = p.s + p.len / 2;   // een brede plaat = platen naast elkaar
      lap(P, s0 - 2.2, s1 + 2.2, p.d - p.hw - 2.2, p.d + p.hw + 2.2, lift * 0.6, haloMat, 1, 1, 1);
      for (let k = 0; k < n; k++) {
        const d0 = p.d - p.hw + 2 * p.hw * k / n, d1 = p.d - p.hw + 2 * p.hw * (k + 1) / n, w = d1 - d0;
        lap(P, s0, s1, d0, d1, lift, baseMat, 1, 1, 2);
        padFlow.push(lap(P, s0 + p.len * 0.075, s1 - p.len * 0.075, d0 + w * 0.13, d1 - w * 0.13, lift + 0.01, flowMat, 1, 3, 3)); flowTexRef = flowTex;
      }
      if (W.free && P === W.main) {   // lichtzuil: twee gekruiste vlakken
        P.at(p.s, F); const y = F.y + reliefH(W, p.s, p.d), x = F.x + Math.cos(F.th) * p.d, z = F.z + Math.sin(F.th) * p.d;
        for (const a of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(p.hw * 2, 15), beamMat); b.position.set(x, y + 7.5, z); b.rotation.y = -F.th + a; b.renderOrder = 4; bundel.lap(b); }
      }
    }
  }
  // het spiegelpaleis: je eigen slee van voren, in een klein beeld dat op elke spiegel staat
  let spiegelTik = null; const spiegelbeeld = W.obstacles.some((o) => o.dier && o.dier.soort === 'spiegel') ? (() => {
    const rt = new THREE.WebGLRenderTarget(192, 256, { samples: 2 }), cam = new THREE.PerspectiveCamera(40, 0.77, 0.1, 30), v = new THREE.Vector3(), l = W.obstacles.filter((o) => o.dier && o.dier.soort === 'spiegel').map((o) => o.s); cam.layers.set(3); rt.texture.colorSpace = THREE.SRGBColorSpace; rommel.push(rt); let n = 0, klaar = false;
    spiegelTik = (root, pl, nu) => {   // nu = alvast één keer, bij het klaarzetten: een spiegelbeeld heeft eigen shaders
      if (!nu && (n++ % 5 || !l.some((s) => s > pl.s && s < pl.s + 80))) return; if (!klaar) { klaar = true; scene.traverse((o) => { if (o.isLight) o.layers.enable(3); }); }
      root.traverse((o) => o.layers.enable(3)); W.main.at(pl.s, F); v.copy(root.position); cam.position.set(v.x + Math.sin(F.th) * 4.4, v.y + 1.5, v.z - Math.cos(F.th) * 4.4); cam.lookAt(v.x, v.y + 1.0, v.z);
      const oud = renderer.getClearAlpha(), au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(rt); renderer.setClearColor(0x8a7ac8, 1); renderer.clear(); tekenWereld(scene, cam); renderer.setRenderTarget(null); renderer.setClearColor(0x000000, oud); renderer.shadowMap.autoUpdate = au;
    };
    return new THREE.MeshBasicMaterial({ map: rt.texture, color: 0xe8e4ff });
  })() : null;
  const dierTik = dierenBeeld({ THREE, W, scene, F, bankY, spiegelbeeld }), kicksTik = kicksBeeld({ THREE, W, scene, F }), stuntsTik = stuntsBeeld({ THREE, W, scene, F, bankY }), kickTik = kickBeeld({ THREE, W, scene, F, bankY, surface, nearCut }), ruimteTik = ruimteBeeld({ THREE, W, scene, F, bankY }), poortTik = portaalBeeld({ THREE, W, scene, F, bankY }), jagerTik = jagerBeeld({ THREE, W, scene, F, bankY, surface, glow: (...a) => glow(...a) }), lawTik = lawineBeeld({ THREE, W, scene, F, bankY, surface }), schietTik = schietBeeld({ THREE, W, scene, F, bankY, glow: (...a) => glow(...a) }), kick9Tik = kick9Beeld({ THREE, W, scene, F, bankY, glow: (...a) => glow(...a) }), kick10Tik = kick10Beeld({ THREE, W, scene, F, bankY, glow: (...a) => glow(...a) }), kick11Tik = kick11Beeld({ THREE, W, scene, F, bankY, glow: (...a) => glow(...a) }), kick12Tik = kick12Beeld({ THREE, W, scene, F, bankY, glow: (...a) => glow(...a), rijder: (id) => riders.get(id) }), kick13Tik = kick13Beeld({ THREE, W, scene, F, bankY, glow: (...a) => glow(...a), rijder: (id) => riders.get(id) }),
    rolTik = rolBeeld({ THREE, W, scene, F, bankY, los: W.goud ? [0xfff1c4, 0xffb52e] : W.wereld && W.wereld.los || THEMA ? [LOS[0].getHex(), LOS[1].getHex()] : [0xffffff, W.night ? 0x3a4a78 : 0x6f8db8] });   // koeien en tractoren (dieren3d.js), sterren langs de rail en de wraakring (kicks3d.js)
  // rails (22 dec): twee buizen met dwarsliggers op houten palen, met de kurkentrekker erin. Zelfde lijn als de sim (railAt).
  for (const q of (W.rails || []).filter((z) => z.soort !== 'rad' && z.soort !== 'liaan' && z.soort !== 'ufo' && z.soort !== 'arend' && z.soort !== 'wiek' && z.soort !== 'web')) {   // een reuzenrad heeft geen rail (stunts3d.js)
    const P = W.paths[q.path], A = {}, L = [[], []], liggers = [], palen = [], M4 = new THREE.Matrix4(), EU = new THREE.Euler(0, 0, 0, 'YXZ');
    for (let s = q.s0; s <= q.s1 + 0.01; s += 1.5) {
      railAt(q, s, A); P.at(s, F); const c = Math.cos(F.th), sn = Math.sin(F.th), x = F.x + c * A.d, z = F.z + sn * A.d, y0 = F.y + bankY(F, A.d), y = y0 + A.h, hoek = A.rol * Math.PI * 2, cr = Math.cos(hoek) * 0.34, sr = Math.sin(hoek) * 0.34;
      L[0].push(new THREE.Vector3(x - c * cr, y - sr + 0.02, z - sn * cr)); L[1].push(new THREE.Vector3(x + c * cr, y + sr + 0.02, z + sn * cr));
      EU.set(0, -F.th, hoek); liggers.push(M4.clone().makeRotationFromEuler(EU).setPosition(x, y - 0.06, z));
      if (A.h > 0.9 && Math.round((s - q.s0) / 1.5) % 8 === 0) { const kL = F.eL ? F.wl + 0.25 : F.wl - 0.45, kR = F.eR ? F.wr - 0.25 : F.wr + 0.45, k = A.d - kL < kR - A.d ? 1 : -1, d = k > 0 ? kL : kR; palen.push([x, y0, z, A.h, c, sn, A.h > 4.4 && A.d > F.wl + 0.4 && A.d < F.wr - 0.4 ? [F.x + c * d, F.y + bankY(F, d), F.z + sn * d, k, Math.abs(A.d - d)] : null]); }
    }
    const [kb, kg, kk, kl] = W.railKl || [0xff6a13, 0xff4a00, 0.35, 0xfff1d6];   // elke piste haar eigen rail: buis, gloed, hoe hard hij gloeit, dwarsliggers
    if (q.soort === 'boog') {   // een regenboog: zeven banen kleur naast elkaar, zonder palen
      const pos = [], col = [], idx = [], RB = [0xff3b3b, 0xff8a1f, 0xffdd2a, 0x3fd84a, 0x2fc4ff, 0x4a6aff, 0xb04aff], c1 = new THREE.Color(), n = L[0].length; for (let i = 0; i < n; i++) { const a = L[0][i], b = L[1][i]; for (let k = 0; k < 7; k++) for (const u of [k / 7, (k + 1) / 7]) { const w = (u - 0.5) * 3.2 + 0.5; pos.push(a.x + (b.x - a.x) * w, a.y + (b.y - a.y) * w - 0.03, a.z + (b.z - a.z) * w); c1.setHex(RB[k]); col.push(c1.r, c1.g, c1.b); } }
      for (let i = 0; i < n - 1; i++) for (let k = 0; k < 7; k++) { const a = i * 14 + k * 2, b = a + 14; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.94, fog: false })); m.castShadow = true; scene.add(m); continue;
    }
    const oranje = new THREE.MeshStandardMaterial({ color: kb, metalness: 0.35, roughness: 0.35, emissive: kg, emissiveIntensity: kk });
    if (q.soort === 'kabel') {   // de dikke staalkabel van de lift: geen dwarsliggers, stalen masten
      const mid = L[0].map((a, i) => a.clone().add(L[1][i]).multiplyScalar(0.5)), m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mid), mid.length * 2, 0.1, 7), oranje); m.castShadow = true; scene.add(m); liggers.length = 0;
    } else
    for (const pts of L) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 2, 0.085, 6), oranje); m.castShadow = true; scene.add(m); }
    const lg = new THREE.InstancedMesh(new THREE.BoxGeometry(0.95, 0.08, 0.2), new THREE.MeshLambertMaterial({ color: kl }), liggers.length); lg.visible = liggers.length > 0; liggers.forEach((m, i) => lg.setMatrixAt(i, m)); lg.castShadow = true; lg.frustumCulled = false; scene.add(lg);
    const pm = lam((W.wereld && W.wereld.railPaal) ?? 0x8a5a34), paal = (x0, y0, z0, x1, y1, z1) => { const a = new THREE.Vector3(x0, y0, z0), b = new THREE.Vector3(x1, y1, z1), v = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, v.length(), 7), pm); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); m.castShadow = true; bundel.doos(m); };
    if (!ZWEEFT) for (const [x, y, z, h, c, sn, kant] of palen) {
      if (h < 3) paal(x, y - 1.5, z, x, y + h - 0.12, z);
      else if (kant) {   // hoog boven de baan: één paal aan de dichtste rand, met een arm tot onder de rail. Zo blijft de baan zelf vrij (24 dec: de poten stonden er middenin)
        const [ex, ey, ez, k, ver] = kant, top = y + h - 0.24, neer = Math.min(2.4, h * 0.4), af = Math.min(ver * 0.7, neer * 1.1); paal(ex, ey - 1.5, ez, ex, top + 0.12, ez); paal(ex, top, ez, x + c * k * 0.45, top, z + sn * k * 0.45); paal(ex, top - neer, ez, ex + c * k * af, top - 0.05, ez + sn * k * af);
      }
      else for (const k of [-1, 1]) { const u = 1.9 + h * 0.12; paal(x + c * k * u, y - 1.5, z + sn * k * u, x + c * k * 0.4, y + h - 0.12, z + sn * k * 0.4); }
    }   // wat naast de baan loopt, staat op twee schuine poten: wie eronderdoor rijdt, heeft geen paal voor zijn neus
  }
  (W.gates || []).forEach((q, i) => {   // poortje: twee stokken met een vlagje, om en om rood en blauw
    const P = W.paths[q.path]; P.at(q.s, F); const hex = i % 2 ? 0x2f7de1 : 0xe5352b;
    for (const sd of [-1, 1]) {
      const d = q.d + sd * q.hw, x = F.x + Math.cos(F.th) * d, z = F.z + Math.sin(F.th) * d;
      const pole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.3, 0.16), lam(hex)); pole.position.set(x, F.y + 1.15, z); pole.castShadow = true; bundel.doos(pole);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.75), lam(hex)); flag.position.set(x - Math.cos(F.th) * sd * 0.4, F.y + 2.0, z - Math.sin(F.th) * sd * 0.4); flag.rotation.y = -F.th; bundel.doos(flag);
    }
  });
  for (const zn of W.snow || []) {   // diepe sneeuw: een dikke ruwe laag over de hele breedte
    const P = W.paths[zn.path];
    for (let s = zn.s0; s < zn.s1; s += 4) {
      P.at(s + 2, F); const mid = (F.wl + F.wr) / 2, w = F.wr - F.wl - 0.3;
      strip(P, s + 2, mid, w, 4.2, 0.22, W.wereld || THEMA ? LOS[1].getHex() : 0xe3ecf7);
      for (let k = 0; k < 4; k++) { const lump = strip(P, s + 0.6 + k, mid + ((k * 37 + s * 13) % 100 / 100 - 0.5) * (w - 1.2), 0.9 + (k % 2) * 0.5, 1.1, 0.5 + (k % 3) * 0.12, W.wereld || THEMA ? LOS[0].getHex() : 0xf7fbff); lump.rotation.y += k * 0.7; }
    }
  }
  // sneeuwhopen (22 dec): zachte bergen losse sneeuw, en in een kuip de losse sneeuw hoog tegen de buitenwand. Eén geometrie voor de hele piste.
  // De slee botst er niet op maar zakt erin. Een oranje paaltje op de kop, zoals op een echte piste, maakt hem van ver zichtbaar.
  const hopenNet = (hopen, mat, UV = 3) => {
    const POEL = { modder: 0x5b3a1e, drijfzand: 0x8a5a2c, honing: 0xf09a12, slijm: 0x6ad02a, room: 0xfff4de, lava: 0xff5a10 }, pos = [], col = [], uv = [], idx = [], NX = 8, hash = (a, b) => { const q = Math.sin(a * 12.99 + b * 78.23) * 43758.5453; return q - Math.floor(q); };
    const paal = new THREE.BoxGeometry(0.13, 2.1, 0.13), vlag = new THREE.BoxGeometry(0.07, 0.42, 0.7), oranje = lam(0xff6a13), donker = lam(0x23262e);
    for (const z of hopen) {
      const L = z.s1 - z.s0, ns = Math.max(6, Math.round(L / 1.1)), poel = POEL[z.soort], H = poel ? 0.13 : z.wal ? 0.62 : 0.95, b0 = pos.length / 3, buiten = Math.sign(z.d);
      for (let i = 0; i <= ns; i++) {
        const u = i / ns, s = z.s0 + u * L; W.main.at(s, F);
        const kop = Math.min(1, Math.min(u, 1 - u) * L / 3.2), lang = Math.sin(kop * Math.PI / 2);
        for (let k = 0; k <= NX; k++) {
          const v = k / NX * 2 - 1, breed = z.hw * (z.wal ? 1.05 : 0.72 + 0.28 * lang) * (0.94 + hash(i, z.s0) * 0.12), d = z.d + v * breed;
          const dwars = z.wal ? Math.pow(Math.max(0, (v * buiten + 1) / 2), 0.8) : Math.pow(Math.max(0, 1 - v * v), 0.62);
          const bult = 0.8 + 0.4 * hash(i * 0.71 + k, z.s0 + k * 3), h = H * lang * dwars * bult - (dwars * lang < 0.02 ? 0.06 : 0);
          pos.push(F.x + Math.cos(F.th) * d, F.y + bankY(F, d) + h, F.z + Math.sin(F.th) * d); uv.push(d / UV, s / UV);
          tmpC.copy(LOS[1]).lerp(LOS[0], clamp(dwars * lang * 1.25 - 0.1, 0, 1)).multiplyScalar(0.86 + 0.16 * bult * dwars); if (poel) tmpC.setHex(poel).multiplyScalar(0.7 + 0.5 * hash(i * 0.9, k * 2.3)); col.push(tmpC.r, tmpC.g, tmpC.b);
        }
      }
      for (let i = 0; i < ns; i++) for (let k = 0; k < NX; k++) { const a = b0 + i * (NX + 1) + k, c = a + NX + 1; idx.push(a, a + 1, c, c, a + 1, c + 1); }
      if (z.wal || poel) continue;
      W.main.at(z.s0 + 1.2, F); const x = F.x + Math.cos(F.th) * z.d, zz = F.z + Math.sin(F.th) * z.d, y = F.y + bankY(F, z.d);
      const m = new THREE.Mesh(paal, donker); m.position.set(x, y + 1.05, zz); m.castShadow = true; bundel.doos(m);
      for (const [q, h] of [[1, 1.86], [-1, 1.86]]) { const f = new THREE.Mesh(vlag, oranje); f.position.set(x + Math.cos(F.th) * q * 0.36, y + h, zz + Math.sin(F.th) * q * 0.36); f.rotation.y = Math.PI / 2 - F.th; bundel.doos(f); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = true; scene.add(m);
  };
  { const nat = (z) => z.soort === 'honing' || z.soort === 'slijm' || z.soort === 'room' || z.soort === 'lava', l = (W.hopen || []).filter((z) => z.soort !== 'zee' && z.soort !== 'lucht' && z.soort !== 'band' && z.soort !== 'doek' && z.soort !== 'plak'); if (l.some((z) => !nat(z))) hopenNet(l.filter((z) => !nat(z)), powderMat); const eigen = W.wereld && W.wereld.zeevel && l.some((z) => z.soort === 'lava') ? (W.zeevelMat = W.zeevelMat || W.wereld.zeevel(THREE)) : null; if (eigen) hopenNet(l.filter((z) => z.soort === 'lava'), eigen, 16); else if (l.some(nat)) hopenNet(l.filter(nat), new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0xfff2c0, shininess: 90, emissive: l.some((z) => z.soort === 'lava') ? 0xb03a00 : 0x3a1c00 })); }   // honing en slijm glanzen
  bundel.klaar();
  const gate = (s, text, bg) => {
    W.main.at(s, F);
    const g = new THREE.Group(), w = F.wr - F.wl + 2;
    const bw = Math.min(w, 17), balk = (x, y, a, b, c) => new THREE.BoxGeometry(a, b, c).translate(x, y, 0);   // op een brede weide hangt het bord in het midden aan een balk (uitgerekt was het onleesbaar)
    const hout = [balk(-w / 2, 3.5, 0.7, 7.4, 0.7), balk(w / 2, 3.5, 0.7, 7.4, 0.7), balk(0, 6.4, bw, 2.2, 0.38), ...(bw < w ? [balk(0, 7.2, w, 0.5, 0.35)] : [])], bord = [0, Math.PI].map((ry) => new THREE.PlaneGeometry(bw, 2.2).translate(0, 0, 0.2).rotateY(ry).translate(0, 6.4, 0));
    const h = new THREE.Mesh(mergeGeometries(hout), woodD); h.castShadow = true; g.add(h, new THREE.Mesh(mergeGeometries(bord), label(text, bg)));   // het hout in één tekening, het opschrift voor en achter in één
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.35, 0.9), lam(W.wereld || THEMA ? LOS[0].getHex() : 0xf7fbff)); cap.position.y = 7.65; g.add(cap);   // sneeuw op de balk
    g.position.set(F.x + Math.cos(F.th) * (F.wl + F.wr) / 2, F.y, F.z + Math.sin(F.th) * (F.wl + F.wr) / 2); g.rotation.y = -F.th; scene.add(g);
  };
  if (!W.arena) { gate(W.sGate, t('START'), W.goud ? POORT : '#2f7de1'); gate(W.sFinish, 'FINISH', '#16181d'); }
  const board = (s, d, text, bg, w = 9) => { // bord hoog boven de baan, zonder paal in de rijlijn
    W.main.at(s, F);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 160 / 512), label(text, bg));
    m.position.set(F.x + Math.cos(F.th) * d, F.y + 7.2 + Math.max(bankY(F, d - w / 2), bankY(F, d), bankY(F, d + w / 2)), F.z + Math.sin(F.th) * d); m.rotation.y = -F.th; scene.add(m);   // helt de baan (bocht vlak voor de splitsing), dan hangt het bord mee hoger, anders kijkt de camera ertegenaan
    // in de grot: het bord hangt onder het ijsplafond (anders steekt het door de boog of hangt het erboven) en is hooguit zo breed dat het past
    if ((W.tunnels || []).some((z) => z.cave && z.path === 0 && s > z.s0 && s < z.s1)) {
      const R = (F.wr - F.wl) / 2 + 2.35, off = Math.abs(d - (F.wl + F.wr) / 2);
      let k = 1, y = 7.2;
      for (; k > 0.45; k -= 0.05) { const hw = w * k / 2, hh = w * k * 160 / 512 / 2; y = Math.min(7.2, Math.sqrt(Math.max(0, R * R - (off + hw) ** 2)) - 0.4 - 0.4 - hh); if (y >= 3.8) break; }
      m.scale.set(k, k, 1); m.position.y = F.y + Math.max(3.8, y);
    }
  };
  if (!W.free && !W.arena) board(W.sA - 6, W.dB0, t('← BINNENWEG'), '#16181d', 9);   // free ride: de splitsing ligt voorbij de finish, geen bord
  if (!W.arena) board(W.sA - 6, 1.5, t('VEILIG →'), '#e5352b', 9);
  for (const g of W.signs || []) board(g.s, g.d, g.text, '#ff8a1f', 11);   // waarschuwing voor een hindernis achter een blinde rand
  if (!W.arena) { // neus van het eiland: gele valmat
    W.main.at(W.sA + 1, F);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 3, 12), lam(0xffc928));
    m.position.set(F.x + Math.cos(F.th) * W.dSplit, F.y + 1.5, F.z + Math.sin(F.th) * W.dSplit); m.castShadow = true; scene.add(m);
  }
  if (W.arena && !W.arena.berg) { // Sneeuwbalfeest (17 dec): midden op het eiland een reuzensneeuwpop, rond de ring palen met vlaggetjes
    const A = W.arena, snowM = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.85 }), coal = lam(0x1b1b20), A0 = {};
    W.main.at(0, A0); const gy = A0.y;
    const ball = (r, y) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), snowM); m.position.set(A.x, gy + y, A.z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
    ball(3.4, 2.6); ball(2.5, 7.3); ball(1.75, 10.9);
    const face = new THREE.Group(); face.position.set(A.x, gy + 10.9, A.z); face.rotation.y = Math.atan2(A0.x - A.x, A0.z - A.z); scene.add(face);   // kijkt naar de start
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.8, 10), lam(0xff7a1a)); nose.rotation.x = Math.PI / 2; nose.position.set(0, -0.1, 2.5); face.add(nose);
    for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), coal); e.position.set(sd * 0.6, 0.55, 1.6); face.add(e); }
    for (let k = -3; k <= 3; k++) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), coal); const a = k * 0.16; e.position.set(Math.sin(a) * 1.1, -0.75 + Math.abs(k) * 0.08, Math.cos(a) * 1.45); face.add(e); }
    for (let k = 0; k < 3; k++) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), coal), y = -4.4 + k * 1.05, rr = Math.sqrt(Math.max(0, 2.5 * 2.5 - (y + 3.6) * (y + 3.6))); e.position.set(0, y, rr + 0.02); face.add(e); }   // knopen op de middelste bol
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 1.9, 24), coal); hat.position.set(0, 2.2, 0); hat.rotation.z = 0.12; face.add(hat);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.18, 24), coal); rim.position.set(0, 1.35, 0); rim.rotation.z = 0.12; face.add(rim);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.17, 1.17, 0.35, 24), lam(0xe5352b)); band.position.set(0, 1.65, 0); band.rotation.z = 0.12; face.add(band);
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.42, 10, 28), lam(0xe5352b)); scarf.rotation.x = Math.PI / 2; scarf.position.set(A.x, gy + 9.3, A.z); scene.add(scarf);
    for (const sd of [-1, 1]) { // takken als armen
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 4.2, 6), woodD); arm.position.set(A.x + Math.cos(face.rotation.y) * sd * 3.6, gy + 8.4, A.z - Math.sin(face.rotation.y) * sd * 3.6);
      arm.rotation.set(0, face.rotation.y, sd * 1.0); arm.castShadow = true; scene.add(arm); }
    // palen met vlaggetjes rond de buitenrand, een slinger van paal tot paal
    const N = 16, Ro = A.R + A.hw + 2.2, poleM = lam(0xf2f2f2), cols = [0xe5352b, 0xffc928, 0x2f7de1, 0x3fb45a, 0xff7a1a];
    const tops = [];
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, x = A.x + Math.cos(a) * Ro, z = A.z + Math.sin(a) * Ro; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 7, 6), poleM); p.position.set(x, gy + 3.5, z); p.castShadow = true; scene.add(p); tops.push([x, gy + 7, z]); }
    const fg = new THREE.ConeGeometry(0.32, 0.7, 3); fg.rotateX(Math.PI); const flags = new THREE.InstancedMesh(fg, lam(0xffffff), N * 14), M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), c4 = new THREE.Color(); let fi = 0;
    for (let i = 0; i < N; i++) { const a = tops[i], b = tops[(i + 1) % N]; for (let k = 1; k <= 14; k++) { const u = k / 15, sag = Math.sin(u * Math.PI) * 1.2; Q4.setFromAxisAngle(YAXIS, Math.atan2(b[0] - a[0], b[2] - a[2])); M4.compose(new THREE.Vector3(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag - 0.35, lerp(a[2], b[2], u)), Q4, new THREE.Vector3(1, 1, 0.25)); flags.setMatrixAt(fi, M4); flags.setColorAt(fi, c4.setHex(cols[fi % cols.length])); fi++; } }
    scene.add(flags);
  }
  let bergTap = null;   // de band van de tovertapijten schuift mee naar boven (render)
  if (W.arena && W.arena.berg) { // Ballonnengevecht (17 dec): drie tovertapijten naar boven, drie reuzenballonnen op het plateau, vlaggetjes tussen de banen
    const Fb = {}, at = (sv, d, h = 0) => { MAIN.at(sv, Fb); return [Fb.x + Math.cos(Fb.th) * d, Fb.y + bankY(Fb, d) + reliefH(W, sv, d) + h, Fb.z + Math.sin(Fb.th) * d]; };
    const band = (s0, s1, d0, d1, h, mat) => {   // een vlakke strook op de piste
      const pos = [], idx = [], uv = [], NS = Math.ceil((s1 - s0) / 1);
      for (let i = 0; i <= NS; i++) { const sv = s0 + (s1 - s0) * i / NS; for (const [j, d] of [[0, d0], [1, d1]]) { pos.push(...at(sv, d, h)); uv.push(j, sv / 2.2); } }
      for (let i = 0; i < NS; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m); return m;
    };
    const tapTex = canvasTex(64, 64, (c) => { c.fillStyle = '#353a4a'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#4b5266'; for (let y = 0; y < 64; y += 16) c.fillRect(0, y, 64, 7); c.fillStyle = '#7fd0ff'; c.fillRect(0, 0, 4, 64); c.fillRect(60, 0, 4, 64); });
    tapTex.wrapS = tapTex.wrapT = THREE.RepeatWrapping; bergTap = tapTex;
    const tapM = new THREE.MeshStandardMaterial({ map: tapTex, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }), railM = new THREE.MeshStandardMaterial({ color: 0xffc928, roughness: 0.4, metalness: 0.3 });
    const rods = [], rod = (a, b) => rods.push([a, b]);
    for (const L0 of W.lifts.filter((l) => !(W.airs || []).some((a) => a.path === l.path && l.s0 < a.s1 && l.s1 > a.s0))) for (const dc of [-6, 0, 6]) {   // elk tapijt (de kroonvallei heeft er vier)
      band(L0.s0 - 3, L0.s1 + 2, dc - 1.15, dc + 1.15, 0.05, tapM);
      for (const sd of [-1.5, 1.5]) { let prev = null; for (let sv = L0.s0 - 3; sv <= L0.s1 + 2.01; sv += 3) { const top = at(sv, dc + sd, 0.75); rod(at(sv, dc + sd, 0), top); if (prev) rod(prev, top); prev = top; } }
    }
    const rodG = new THREE.CylinderGeometry(0.06, 0.06, 1, 6); rodG.translate(0, 0.5, 0);
    const rim = new THREE.InstancedMesh(rodG, railM, rods.length), M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
    rods.forEach(([a, b], i) => { const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), dir = vb.clone().sub(va), l = dir.length(); Q4.setFromUnitVectors(UP, dir.normalize()); M4.compose(va, Q4, new THREE.Vector3(1, l, 1)); rim.setMatrixAt(i, M4); });
    rim.castShadow = true; scene.add(rim);
    // drie reuzenballonnen aan touwtjes in de binnenbocht van het plateau: van overal op de berg te zien
    if (W.spel === 'ballon') {
    const A = W.arena; MAIN.at(A.top + A.topLen / 2, Fb); const Rk = A.topLen / Math.PI, cx = Fb.x + Math.cos(Fb.th) * Rk, cz = Fb.z + Math.sin(Fb.th) * Rk, cy = Fb.y;
    for (const [k, hex] of [[0, 0xe5352b], [1, 0xffc928], [2, 0x2f7de1]]) {
      const a = k / 3 * Math.PI * 2, bx = cx + Math.cos(a) * 2.2, bz = cz + Math.sin(a) * 2.2, by = cy + 9 + k * 1.4;
      const m = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.25, metalness: 0.05, emissive: hex, emissiveIntensity: 0.15 });
      const b = new THREE.Mesh(new THREE.SphereGeometry(2.1, 28, 20), m); b.scale.set(1, 1.18, 1); b.position.set(bx, by, bz); b.castShadow = true; scene.add(b);
      const knot = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.5, 10), m); knot.position.set(bx, by - 2.55, bz); knot.rotation.x = Math.PI; scene.add(knot);
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, by - 2.8 - cy, 4), lam(0xf2f2f2)); str.position.set((bx + cx) / 2, (by - 2.8 + cy) / 2, (bz + cz) / 2); str.lookAt(cx, cy, cz); str.rotateX(Math.PI / 2); scene.add(str);
    }
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 0.8, 10), lam(0x8a5a2b)); peg.position.set(cx, cy + 0.4, cz); scene.add(peg);
    }
  }
  // Koning van de heuvel en sneeuwpoppenjacht (17 dec, Andy: ok). Alles staat van bij de bouw in de scène, zodat warm() de shaders vooraf maakt.
  let koningV = null, jachtV = null, kroonV = null, bowlV = null;
  const goldM = W.spel ? new THREE.MeshStandardMaterial({ color: 0xffc928, metalness: 0.75, roughness: 0.28, emissive: 0x6a4200, emissiveIntensity: 0.6 }) : null;
  const crownOf = (sz) => {   // een gouden kroon met vijf punten en gekleurde steentjes
    const c = new THREE.Group(), band = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * sz, 0.36 * sz, 0.32 * sz, 16, 1, true), goldM.clone()); band.material.side = THREE.DoubleSide; c.add(band);
    const jm = [0xe5352b, 0x2f7de1, 0x3fb45a].map((h) => new THREE.MeshStandardMaterial({ color: h, roughness: 0.2, metalness: 0.3 }));
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, tp = new THREE.Mesh(new THREE.ConeGeometry(0.11 * sz, 0.34 * sz, 6), goldM); tp.position.set(Math.cos(a) * 0.39 * sz, 0.3 * sz, Math.sin(a) * 0.39 * sz); c.add(tp);
      const j = new THREE.Mesh(new THREE.SphereGeometry(0.07 * sz, 8, 6), jm[k % 3]); j.position.set(Math.cos(a) * 0.43 * sz, 0.02, Math.sin(a) * 0.43 * sz); c.add(j); }
    c.rotation.z = 0.18; return c;
  };
  if (W.spel === 'kroon') {   // Kroonvallei: een ijspaleis in het midden van de kom, de kroon met een lichtstraal (van ver te zien, ook achter een graat)
    const A = W.arena, S0 = {}; surface(A.x, A.z, S0);
    const ice = new THREE.MeshStandardMaterial({ color: 0xcfeaff, roughness: 0.14, metalness: 0.05, emissive: 0x2f5f9e, emissiveIntensity: 0.45 });
    const roof = new THREE.MeshStandardMaterial({ color: 0x8fc4ff, roughness: 0.2, metalness: 0.1, emissive: 0x24508a, emissiveIntensity: 0.5 });
    const win = new THREE.MeshBasicMaterial({ color: 0xffcf73 });
    const pal = new THREE.Group(); pal.position.set(A.x, S0.h - 0.4, A.z);
    const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; pal.add(o); return o; };
    add(new THREE.BoxGeometry(30, 2.4, 30), ice, 0, 1.2, 0);                                   // sokkel
    add(new THREE.BoxGeometry(19, 10, 19), ice, 0, 7.4, 0);                                    // grote zaal
    add(new THREE.CylinderGeometry(4.2, 4.6, 22, 12), ice, 0, 13.4, 0);                        // middentoren
    add(new THREE.ConeGeometry(5.4, 10, 12), roof, 0, 29.4, 0);
    for (const [x, z] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) { add(new THREE.CylinderGeometry(2.6, 3, 16, 10), ice, x, 10.4, z); add(new THREE.ConeGeometry(3.4, 7, 10), roof, x, 21.9, z); }
    const wg = new THREE.BoxGeometry(1.3, 2.4, 0.3);
    for (let k = 0; k < 4; k++) for (const u of [-5, 0, 5]) { const o = add(wg, win, 0, 7.6, 0), a = k * Math.PI / 2; o.position.set(Math.cos(a) * 9.6 - Math.sin(a) * u, 7.6, Math.sin(a) * 9.6 + Math.cos(a) * u); o.rotation.y = -a + Math.PI / 2; o.castShadow = false; }
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, o = add(wg, win, Math.cos(a) * 4.5, 17, Math.sin(a) * 4.5); o.rotation.y = -a + Math.PI / 2; o.castShadow = false; }
    const top = crownOf(2.2); top.position.set(0, 35.6, 0); top.rotation.z = 0; pal.add(top);
    scene.add(pal);
    const crown = crownOf(1); scene.add(crown);
    const beamG = new THREE.CylinderGeometry(1.5, 0.7, 70, 16, 1, true); beamG.translate(0, 35, 0);
    const beam = new THREE.Mesh(beamG, new THREE.MeshBasicMaterial({ color: 0xffc94a, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    beam.frustumCulled = false; beam.renderOrder = 20; scene.add(beam);
    kroonV = { crown, beam, spin: 0, pal };
  }
  if (W.spel === 'bowling') {   // Sneeuwpoppenwand: alle sneeuwpoppen in één getekende vorm (één tekenopdracht), de reuzensneeuwpop apart, '+1/+2/+5' dat opstijgt
    const kleur = (g, hex) => { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
    const parts = [];
    for (const [r, y] of [[0.62, 0.55], [0.45, 1.42], [0.32, 2.05]]) { const g = new THREE.SphereGeometry(r, 16, 12); g.translate(0, y, 0); parts.push(kleur(g, 0xf4f8ff)); }
    { const g = new THREE.ConeGeometry(0.07, 0.42, 8); g.rotateX(Math.PI / 2); g.translate(0, 2.05, 0.42); parts.push(kleur(g, 0xff7a1a)); }
    for (const sd of [-1, 1]) { const g = new THREE.SphereGeometry(0.05, 8, 6); g.translate(sd * 0.12, 2.15, 0.28); parts.push(kleur(g, 0x1b1b20)); }
    { const g = new THREE.TorusGeometry(0.36, 0.09, 8, 18); g.rotateX(Math.PI / 2); g.translate(0, 1.78, 0); parts.push(kleur(g, 0xe5352b)); }
    { const g = new THREE.CylinderGeometry(0.2, 0.2, 0.36, 14); g.translate(0, 2.45, 0); parts.push(kleur(g, 0x1b1b20)); const h = new THREE.CylinderGeometry(0.32, 0.32, 0.04, 14); h.translate(0, 2.28, 0); parts.push(kleur(h, 0x1b1b20)); }
    const geo = mergeGeometries(parts.map((g) => g.toNonIndexed())), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
    const N = W.pins.length, inst = new THREE.InstancedMesh(geo, mat, Math.max(1, N)); inst.castShadow = true; inst.receiveShadow = true; inst.frustumCulled = false; scene.add(inst);
    const Fp = {}, plek = (q) => { W.main.at(q.s, Fp); return { x: Fp.x + Math.cos(Fp.th) * q.d, y: Fp.y + bankY(Fp, q.d) + reliefH(W, q.s, q.d) - 0.05, z: Fp.z + Math.sin(Fp.th) * q.d, ry: -Fp.th - Math.PI / 2 }; };
    const st = W.pins.map((q) => ({ ...plek(q), sc: 1, up: true }));
    const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), V4 = new THREE.Vector3(), S4 = new THREE.Vector3(), YA = new THREE.Vector3(0, 1, 0);
    const zet = (k) => { const o = st[k]; Q4.setFromAxisAngle(YA, o.ry); const sc = o.up ? 0.2 + 0.8 * o.sc * (1.15 - 0.15 * o.sc) : 0.0001; M4.compose(V4.set(o.x, o.y, o.z), Q4, S4.setScalar(sc)); inst.setMatrixAt(k, M4); };
    st.forEach((_, k) => zet(k)); inst.instanceMatrix.needsUpdate = true;
    let reus = null;
    if (W.reus) { const q = plek(W.reus); reus = new THREE.Mesh(geo, mat); reus.position.set(q.x, q.y, q.z); reus.rotation.y = q.ry; reus.scale.setScalar(3.4); reus.castShadow = true; scene.add(reus); reus.userData = { sc: 1, up: true }; }
    const label = (txt, kl) => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const cx = cv.getContext('2d'); cx.font = '900 96px system-ui, sans-serif'; cx.textAlign = 'center'; cx.lineWidth = 14; cx.strokeStyle = '#16202e'; cx.strokeText(txt, 128, 100); cx.fillStyle = kl; cx.fillText(txt, 128, 100);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false, transparent: true })); sp.scale.set(1.8, 0.9, 1); sp.renderOrder = 5; sp.visible = false; scene.add(sp); return { sp, life: 0, txt }; };
    bowlV = { inst, st, zet, reus, spr: [label('+1', '#ffffff'), label('+1', '#ffffff'), label('+2', '#ffc928'), label('+2', '#ffc928'), label('+5', '#ffc928')] };
  }
  if (W.spel === 'koning') {   // een gouden zone over de hele breedte, gebouwd rond Z0 en elk beeld rond het midden van de ring gedraaid naar waar ze nu ligt
    const A = W.arena, Fz = {}, hw = A.hw - 0.6, ND = 7, s0 = KONING.Z0 - KONING.ZL / 2, s1 = KONING.Z0 + KONING.ZL / 2;
    const at = (s, d, h = 0) => { W.main.at(wrapS(A.L, s), Fz); return new THREE.Vector3(Fz.x + Math.cos(Fz.th) * d - A.x, Fz.y + bankY(Fz, d) + h, Fz.z + Math.sin(Fz.th) * d - A.z); };
    const g = new THREE.Group(); g.position.set(A.x, 0, A.z);
    const pos = [], idx = [], col = [];
    for (let s2 = s0; s2 <= s1 + 1e-6; s2 += 1) for (let j = 0; j < ND; j++) { const d = -hw + j / (ND - 1) * 2 * hw, q = at(s2, d, 0.1); pos.push(q.x, q.y, q.z); const e = Math.min(1, Math.min(s2 - s0, s1 - s2) / 3); col.push(1, 0.74, 0.08, 0.2 + 0.26 * e); }
    const ns = Math.round(s1 - s0) + 1; for (let i = 0; i < ns - 1; i++) for (let j = 0; j < ND - 1; j++) { const a = i * ND + j, b = a + ND; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); geo.setIndex(idx);
    const zoneM = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }), zone = new THREE.Mesh(geo, zoneM); zone.renderOrder = 2; g.add(zone);
    const banM = new THREE.MeshStandardMaterial({ color: 0xffd84a, emissive: 0x6a4200, emissiveIntensity: 0.4, roughness: 0.5 });
    for (const sg of [s0, s1]) {   // poortjes: hoge gouden palen met een kroon erop, aan beide kanten van de baan (geen band erover: de camera rijdt erdoor)
      for (const q of [at(sg, -hw - 0.5), at(sg, hw + 0.5)]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 5.2, 8), goldM); pole.position.set(q.x, q.y + 2.6, q.z); pole.castShadow = true; g.add(pole);
        const vl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.8, 1.3), banM); vl.position.set(q.x, q.y + 4.5, q.z); vl.rotation.y = -Fz.th; g.add(vl);
        const cr = crownOf(1.1); cr.position.set(q.x, q.y + 5.35, q.z); g.add(cr);
      }
    }
    scene.add(g);
    const c0 = at(KONING.Z0, 0), crown = crownOf(0.8); crown.position.set(0, -50, 0); scene.add(crown);
    koningV = { g, a0: Math.atan2(c0.z, c0.x), zoneM, crown, spin: 0 };
  }
  if (W.spel === 'jacht') {   // JACHT.N sneeuwpoppen (wit en goud allebei klaar), een wolkje bij het omgooien en een +1 / +3 dat opstijgt
    const snowM2 = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.85 }), coal = lam(0x1b1b20), orange = lam(0xff7a1a);
    const glowM = new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: 0.2, depthWrite: false });
    const scarfM = [0xe5352b, 0x2f7de1, 0x3fb45a, 0xffc928].map((h) => lam(h)), ballG = [[0.62, 0.55], [0.45, 1.42], [0.32, 2.05]].map(([r, y]) => [new THREE.SphereGeometry(r, 20, 14), y]);
    const pops = [];
    for (let k = 0; k < JACHT.N; k++) {
      const g = new THREE.Group(), wit = new THREE.Group(), goud = new THREE.Group();
      for (const [geo, y] of ballG) { const a = new THREE.Mesh(geo, snowM2), b = new THREE.Mesh(geo, goldM); a.position.y = b.position.y = y; a.castShadow = b.castShadow = true; wit.add(a); goud.add(b); }
      const glow = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 12), glowM); glow.position.y = 1.3; goud.add(glow);
      const n = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.42, 8), orange); n.rotation.x = Math.PI / 2; n.position.set(0, 2.05, 0.42); g.add(n);
      for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), coal); e.position.set(sd * 0.12, 2.15, 0.28); g.add(e); }
      const sj = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.09, 8, 18), scarfM[k % 4]); sj.rotation.x = Math.PI / 2; sj.position.y = 1.78; g.add(sj);
      if (k % 3 === 0) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.36, 14), coal); h.position.y = 2.45; g.add(h); const rm = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 14), coal); rm.position.y = 2.28; g.add(rm); }
      g.add(wit, goud); g.visible = false; scene.add(g); pops.push({ g, wit, goud, gen: -1, up: false, grow: 1 });
    }
    const label = (txt) => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const cx = cv.getContext('2d'); cx.font = '900 96px system-ui, sans-serif'; cx.textAlign = 'center'; cx.lineWidth = 14; cx.strokeStyle = '#3a1d05'; cx.strokeText(txt, 128, 100); cx.fillStyle = '#ffd84a'; cx.fillText(txt, 128, 100);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false, transparent: true })); sp.scale.set(1.8, 0.9, 1); sp.renderOrder = 5; sp.visible = false; scene.add(sp); return { sp, life: 0 }; };
    jachtV = { pops, spr: [label('+1'), label('+1'), label('+3')], Fp: {} };
  }
  W.paths.forEach((P) => { // brug: houten leuning aan beide kanten
    for (const side of [0, 1]) {
      const pos = [], idx = []; let run = 0;
      for (let i = 0; i < P.n; i++) {
        const on = (side ? P.eR[i] : P.eL[i]) === 2 && !(EIGENRAND.has(W.rugS) && P === W.main && W.rug.some((z) => i * DS >= z.s0 - 1 && i * DS < z.s1 + 1));
        if (!on) { run = 0; continue; }
        const d = side ? P.wr[i] + 0.12 : P.wl[i] - 0.12, a = pt(P, i, d, 0.75), b = pt(P, i, d, -0.3), n = pos.length / 3;
        pos.push(a[0], a[1], a[2], b[0], b[1], b[2]);
        if (run) idx.push(n - 2, n - 1, n, n - 1, n + 1, n);
        run++;
      }
      if (!idx.length) continue;
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, lam((W.wereld && W.wereld.leuning) || 0x6b4a2b, { side: THREE.DoubleSide })); m.castShadow = true; scene.add(m);
    }
  });

  yield;
  // ---------- figuren: het echte kind op de slee ----------
  // Speler = volledig model; de anderen een lichtere versie met eigen jas- en mutskleur.
  // Houdingen zijn gebakken: zitten, één voet uit (de andere kant is het spiegelbeeld), en beide voeten uit (twee gespiegelde helften).
  const RS = 1.6, riders = new Map(), MODEL = { state: 'laden', hi: null, lo: null }, tints = new Map();
  const shieldMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    vertexShader: 'varying float vF; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vF = 1.0 - abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying float vF; void main() { float r = pow(vF, 2.4); gl_FragColor = vec4(mix(vec3(0.16, 0.66, 0.95), vec3(0.82, 0.97, 1.0), r), 0.06 + r * 0.8);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  function tintMat(base, look) { // kleurt het rood van de jas en het geel van de muts om; gezicht en broek blijven
    const key = base.uuid + look[0] + '_' + look[1]; let m = tints.get(key); if (m) return m;
    m = base.clone(); const cj = new THREE.Color(look[0]), ch = new THREE.Color(look[1]);
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uJacket = { value: cj }; sh.uniforms.uHat = { value: ch };
      sh.fragmentShader = 'uniform vec3 uJacket, uHat;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 t = diffuseColor.rgb; float rr = t.r + 0.0001, gr = t.g / rr, br = t.b / rr;
          float red = smoothstep(0.72, 0.86, (t.r - t.g) / rr) * smoothstep(0.6, 0.8, (t.r - t.b) / rr) * smoothstep(0.06, 0.12, t.r);
          float hat = smoothstep(0.36, 0.46, gr) * (1.0 - smoothstep(0.8, 0.92, gr)) * (1.0 - smoothstep(0.2, 0.32, br)) * smoothstep(0.12, 0.22, t.r);
          float lum = dot(t, vec3(0.62, 0.28, 0.1)), hl = dot(t, vec3(0.3, 0.6, 0.1)) / 0.45;
          diffuseColor.rgb = mix(t, uJacket * (0.25 + lum * 2.1), red);
          diffuseColor.rgb = mix(diffuseColor.rgb, (uHat * 0.82 + 0.03) * hl, hat); }`);
    };
    m.customProgramCacheKey = () => 'looktint';
    tints.set(key, m); return m;
  }
  function bothFeet(g, side) { // de helft met de voet uit, plus haar spiegelbeeld
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, ix = g.index ? g.index.array : null, cnt = ix ? ix.length : p.count;
    const pos = [], nor = [], uv = [], idx = [], seen = new Map();
    const vert = (i, mir) => { const key = i * 2 + mir; let v = seen.get(key); if (v !== undefined) return v; v = pos.length / 3; const sx = mir ? -1 : 1; pos.push(p.getX(i) * sx, p.getY(i), p.getZ(i)); nor.push(n.getX(i) * sx, n.getY(i), n.getZ(i)); uv.push(u.getX(i), u.getY(i)); seen.set(key, v); return v; };
    for (let t = 0; t < cnt; t += 3) {
      const a = ix ? ix[t] : t, b = ix ? ix[t + 1] : t + 1, c = ix ? ix[t + 2] : t + 2;
      if ((p.getX(a) + p.getX(b) + p.getX(c)) / 3 * side < -0.004) continue;
      idx.push(vert(a, 0), vert(b, 0), vert(c, 0), vert(a, 1), vert(c, 1), vert(b, 1));
    }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); o.setIndex(idx);
    return o;
  }
  function prepare(sit, foot) {
    const grab = (gltf) => {
      gltf.scene.updateMatrixWorld(true); const out = { kid: null, sled: [], rope: [] };
      gltf.scene.traverse((o) => { if (!o.isMesh) return; const g = o.geometry.clone().applyMatrix4(o.matrixWorld); if (o.material.map) { o.material.map.anisotropy = MAXA; out.kid = { g, m: o.material }; } else (/rope/i.test(o.material.name) ? out.rope : out.sled).push({ g, m: o.material }); });
      return out;
    };
    const a = grab(sit), b = grab(foot);
    a.kid.g.computeBoundingBox(); b.kid.g.computeBoundingBox();
    const side = b.kid.g.boundingBox.min.x < a.kid.g.boundingBox.min.x - 0.03 ? -1 : 1;       // aan welke kant de voet uitsteekt
    return { sit: a.kid.g, foot: b.kid.g, both: bothFeet(b.kid.g, side), side, mat: a.kid.m, sled: a.sled, rope: a.rope };
  }
  // uiterlijk: een account-uiterlijk (object, zie look.js) of het oude kleurenpaar [jas, muts] van de computer-sleeën
  const lookMats = new Map();
  function kidLookMat(set, lk) { const key = set.mat.uuid + lookKey(lk); let m = lookMats.get(key); if (!m) { m = lookMaterial2(set.mat, lk, set.mask, KREF); lookMats.set(key, m); } return m; }
  function kidMat(o, set) {
    if (set.v2) {   // nieuw mannetje: kleurzones uit het masker; zonder keuze de textuur zoals ze is
      const lk = o.lookObj || (o.tint ? pairLook(o.look) : null); if (!lk) return set.mat;
      const key = set.mat.uuid + lookKey(lk); let m = lookMats.get(key); if (!m) { m = lookMaterial2(set.mat, lk, set.mask, KREF); lookMats.set(key, m); } return m;
    }
    if (o.lookObj) { const key = set.mat.uuid + lookKey(o.lookObj); let m = lookMats.get(key); if (!m) { m = lookMaterial(set.mat, o.lookObj, 100, 10.2); lookMats.set(key, m); } return m; }
    return o.tint ? tintMat(set.mat, o.look) : set.mat;
  }
  function woodMat(o, base) {
    const c = o.lookObj && o.lookObj.slee; if (!c || c === LOOK0.slee || !/wood/i.test(base.name)) return base;
    const key = base.uuid + c; let m = lookMats.get(key); if (!m) { m = sledMaterial(base, c, /dark/i.test(base.name)); lookMats.set(key, m); } return m;
  }
  function setLook(r) {   // ander uiterlijk voor een slee die al bestaat (je eigen keuze, of een vriend online)
    const o = riders.get(r.id); if (!o || o.baas) return;
    const lk = r.look && !Array.isArray(r.look) ? r.look : null;
    if ((lk && o.lookObj && lookKey(lk) === lookKey(o.lookObj)) || (!lk && !o.lookObj && o.look === r.look)) return;
    o.lookObj = lk; if (!lk && Array.isArray(r.look)) { o.look = r.look; o.tint = !(r.look[0] === 0xd8322a && r.look[1] === 0xffc928); }
    if (o.faded) { for (const [m, orig] of o.ghosts) m.material = orig; o.faded = false; }
    o.ghosts = null;
    if (MODEL.state !== 'klaar') return;
    const set = o.isPlayer ? MODEL.hi : MODEL.lo, mat = kidMat(o, set);
    o.fig.traverse((x) => { if (x.isMesh && !x.userData.gear) x.material = mat; });
    o.sled.traverse((x) => { if (x.isMesh && x.userData.wood) x.material = woodMat(o, x.userData.wood); });
    gearBuild(o);   // kuip, ski's, zit en helm nemen de kleur van het kind over
  }
  yield;
  // ---------- onderdelen uit de winkel op de slee en op het kind (17 dec; vormen en stof: gear3d.js) ----------
  // Slee: de houten slee (of een deel ervan) maakt plaats voor de kuip, de ski's of het buisframe. Hoofd en boots hangen per houding op hun bot
  // (kid2.js geeft per houding waar hoofd en voeten staan). Een helm vervangt de muts: het kind krijgt dan de vorm zonder muts.
  // Alles wordt klaargezet vóór de race (warm): komt het bestand pas binnen tijdens een race, dan wacht het tot die voorbij is.
  const GEAR = { G: null, K: null, due: false, busy: false };   // G = onderdelen.glb, K = kerst.glb (kerstmanpak)
  function gearBuild(o) {
    if (o.gearMeshes) for (const m of o.gearMeshes) if (m.parent) m.parent.remove(m);
    o.gearMeshes = [];
    if (o.faded) { for (const [m, orig] of o.ghosts) m.material = orig; o.faded = false; }
    o.ghosts = null;
    const set = o.isPlayer ? MODEL.hi : MODEL.lo; if (MODEL.state !== 'klaar' || !set.v2 || !o.pose || !o.sledBase) return;
    const G = GEAR.G, g = (G && o.gear) || NO_GEAR, lk = o.lookObj || (o.tint ? pairLook(o.look) : null);
    const add = (m, parent) => { m.castShadow = true; m.receiveShadow = true; m.userData.gear = true; parent.add(m); o.gearMeshes.push(m); };
    const gek = gekkeVorm(o.isPlayer && W.exp && W.exp.taak === 'heel' ? 'vorm0' : (o.gear || NO_GEAR).vorm); o.geenTouw = !!gek;   // een gekke slee (sleeen3d.js) komt in de plaats van de hele houten slee, ook van het touw. Moet er iets heel beneden geraken (exp3d.js), dan rij je op de houten slee: daar past het op
    for (const x of o.sledBase) x.visible = !gek && SLED_KEEP[g.slee].test(x.userData.wood.name);
    if (o.ropes) for (const x of o.ropes) x.visible = !gek && !o.simple;
    if (gek) add(new THREE.Mesh(gek, GEK.mat), o.sled); else if (g.slee !== 'slee0' && G.geo[g.slee]) add(new THREE.Mesh(G.geo[g.slee], gearMat(G.mat, gearTint(g.slee, lk))), o.sled);
    const helm = wearsHelmet(g) && !!G.geo[g.hoofd], K = wearsSanta(g) && GEAR.K, body = K ? kidLookMat(set, kerstLook(lk || LOOK0)) : kidMat(o, set);
    if (K && !o.kmat) o.kmat = kerstMat(K.mat);   // eigen stof per slee: eigen wind voor baard en muts
    for (const k in o.pose) {
      const pm = o.pose[k]; pm.geometry = helm || K ? set.poseNoHat[k] : set.pose[k]; pm.material = body;
      if (K) for (const name in KERST_PARTS) { const b = set.bones[k][KERST_PARTS[name]]; if (!b || !K.geo[name] || (helm && name === 'kmuts')) continue; const x = new THREE.Mesh(K.geo[name], o.kmat); x.matrixAutoUpdate = false; x.matrix.copy(b); add(x, pm); }
      if (g.hoofd !== 'hoofd0' && G.geo[g.hoofd]) { const h = new THREE.Mesh(G.geo[g.hoofd], gearMat(G.mat, gearTint(g.hoofd, lk))); h.matrixAutoUpdate = false; h.matrix.copy(set.bones[k].Head); add(h, pm); }
      if (g.boots !== 'boot0') { const bg = bootsGeo(G, g.boots, k, set.bones[k]); if (bg) add(new THREE.Mesh(bg, gearMat(G.mat, '#ffffff')), pm); }
    }
  }
  function setGear(r) {   // wat deze slee draagt (r.gear = { slee, boots, hoofd }, zie shop.js); niets = de gewone houten slee, muts en boots
    const o = riders.get(r.id); if (!o) return;
    const g = r.gear ? cleanGear(r.gear) : null; if (gearKey(g) === gearKey(o.gear)) return;
    o.gear = g; if (GEAR.busy) GEAR.due = true; else gearBuild(o);   // midden in een race wacht het: niets nieuws naar de grafische kaart terwijl je rijdt
  }
  const gearAll = () => { GEAR.due = false; for (const o of riders.values()) gearBuild(o); };
  function buildModel(o) {
    if (o.baas) return;   // de baas heeft zijn eigen figuur (baas3d.js)
    const set = o.isPlayer ? MODEL.hi : MODEL.lo, mat = kidMat(o, set);
    const mesh = (g, m, parent) => { const x = new THREE.Mesh(g, m); x.castShadow = true; x.receiveShadow = true; parent.add(x); return x; }, dun = (x) => { x.castShadow = false; x.userData.dun = true; };   // dun: een touwtje of een ijzertje van een ander werpt geen schaduw die je ziet
    o.sledBase = []; for (const s of set.sled) { const x = mesh(s.g, woodMat(o, s.m), o.sled); x.userData.wood = s.m; o.sledBase.push(x); if (!o.isPlayer && /Runner/.test(s.m.name)) dun(x); }
    o.ropes = set.rope.map((s) => mesh(s.g, s.m, o.sled)); if (!o.isPlayer) o.ropes.forEach(dun);
    if (set.v2) { o.pose = {}; for (const k in set.pose) o.pose[k] = mesh(set.pose[k], mat, o.fig); o.seat = set.seat; o.ragP = new THREE.Vector3(); o.ragBack = 0; }   // S, L, R, B en de vier crashhoudingen (kid2.js)
    else {
      const mir = new THREE.Group(); mir.scale.x = -1; o.fig.add(mir);
      const sit = mesh(set.sit, mat, o.fig), one = mesh(set.foot, mat, o.fig), both = mesh(set.both, mat, o.fig); mesh(set.foot, mat, mir);
      o.pose = set.side < 0 ? { S: sit, L: one, R: mir, B: both } : { S: sit, L: mir, R: one, B: both };
    }
    for (const k in o.pose) o.pose[k].visible = k === 'S'; o.poseNow = 'S';
    gearBuild(o);
  }
  // een kopie van je eigen sleeër (zelfde vormen en stoffen, niets nieuws in het geheugen) om op een ander podium te zetten: voor het dagelijkse rad (rad3d.js)
  function mannetje(houding = 'S') {
    const o = [...riders.values()].find((x) => x.isPlayer); if (!o || MODEL.state !== 'klaar' || !o.pose) return null;
    const g = new THREE.Group(), neem = (c, naar) => { const n = c.isMesh ? new THREE.Mesh(c.geometry, c.material) : new THREE.Group(); if (c.matrixAutoUpdate) { n.position.copy(c.position); n.quaternion.copy(c.quaternion); n.scale.copy(c.scale); } else { n.matrixAutoUpdate = false; n.matrix.copy(c.matrix); } naar.add(n); for (const k of c.children) if (k.isMesh) neem(k, n); return n; };
    for (const c of o.sled.children) if (c.isMesh && c.visible) neem(c, g); neem(o.pose[houding] || o.pose.S, g); return g;
  }
  // een sleeër die nergens op de piste staat: eigen kleuren (look.js) en een eigen slee (vorm uit gear.js), voor de anderen op het podium (podiumscherm.js)
  function figuur(look, vorm, houding = 'S') {
    const set = MODEL.lo; if (MODEL.state !== 'klaar' || !set || !set.v2) return null; const g = new THREE.Group(), gek = gekkeVorm(vorm);
    if (gek) g.add(new THREE.Mesh(gek, GEK.mat)); else for (const q of set.sled) g.add(new THREE.Mesh(q.g, woodMat({ lookObj: look }, q.m)));
    g.add(new THREE.Mesh(set.pose[houding] || set.pose.S, kidLookMat(set, look))); return g;
  }
  function buildFallback(o) { // als de modellen niet laden: de blokfiguur van de grijze versie, zodat het spel speelbaar blijft
    if (o.baas) return;
    const box = (w, h, d, hex, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(hex)); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
    const k = 0.8, [jacket, hat] = o.lookObj ? [new THREE.Color(o.lookObj.jas).getHex(), new THREE.Color(o.lookObj.muts).getHex()] : o.look;
    box(0.62 * k, 0.1 * k, 1.5 * k, 0xb5793c, 0, 0.3 * k, 0, o.sled); box(0.08 * k, 0.26 * k, 1.6 * k, 0x5b4630, -0.27 * k, 0.13 * k, 0, o.sled); box(0.08 * k, 0.26 * k, 1.6 * k, 0x5b4630, 0.27 * k, 0.13 * k, 0, o.sled);
    box(0.5 * k, 0.6 * k, 0.36 * k, jacket, 0, 0.7 * k, 0.25 * k, o.fig); box(0.5 * k, 0.48 * k, 0.48 * k, 0xf0c9a0, 0, 1.28 * k, 0.22 * k, o.fig); box(0.56 * k, 0.2 * k, 0.54 * k, hat, 0, 1.6 * k, 0.22 * k, o.fig);
    box(0.19 * k, 0.19 * k, 0.72 * k, 0x34404f, -0.17 * k, 0.46 * k, -0.26 * k, o.fig); box(0.19 * k, 0.19 * k, 0.72 * k, 0x34404f, 0.17 * k, 0.46 * k, -0.26 * k, o.fig);
  }
  // nieuw mannetje (16 dec): het model heeft een skelet; hier wordt het één keer in de vier houdingen gezet (kid2.js). De slee komt uit een eigen bestand.
  function prepare2(kid, sled, mask) {
    sled.scene.updateMatrixWorld(true); const out = { v2: true, sled: [], rope: [], mask };
    sled.scene.traverse((o) => { if (!o.isMesh) return; const g = o.geometry.clone().applyMatrix4(o.matrixWorld); (/rope/i.test(o.material.name) ? out.rope : out.sled).push({ g, m: o.material }); });
    const b = bakeAll(kid); if (b.mat.map) b.mat.map.anisotropy = MAXA; out.pose = b.geo; out.mat = b.mat; out.seat = b.seat; out.bones = b.bones;
    // dezelfde houdingen zonder muts (voor onder een helm): zelfde punten, alleen een kortere lijst driehoeken
    const idx = hatless(b.rest, maskPx(mask)), ia = new THREE.BufferAttribute(b.rest.attributes.position.count > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1); out.poseNoHat = {};
    for (const k in out.pose) { const g = new THREE.BufferGeometry(); for (const a of ['position', 'normal', 'uv']) g.setAttribute(a, out.pose[k].attributes[a]); g.setIndex(ia); out.poseNoHat[k] = g; }
    return out;
  }
  let maskData = null;
  const maskPx = (mask) => { if (!maskData) { const c = document.createElement('canvas'), im = mask.image; c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); maskData = { data: x.getImageData(0, 0, c.width, c.height).data, size: c.width }; } return maskData; };
  const loader = new GLTFLoader(), load = (f) => bestand(f, () => loader.loadAsync('assets/' + f).then(uitpak).then((g) => { g.scene.traverse((o) => { if (o.isMesh) { GL.blijf.add(o.geometry); texBlijf(o.material); } }); return g; })).then((g) => klaar.then(() => g));
  // (25 dec) Eerst wat je nodig hebt om te starten: het mannetje en de slee. Rotsen, chalets, onderdelen en het kerstpak haalt een nieuwe speler pas daarna, dan staat het spel er op een mobiel netwerk veel vroeger.
  // Zijn ze er heel snel (bewaard op het toestel), dan wacht het laadscherm er nog even op; anders komen ze erbij zodra je niet aan het racen bent.
  let modelAf; const modelKlaar = new Promise((k) => { modelAf = k; }), REST = { n: 0, nieuw: false, wacht: [] };
  const modelIn = (st) => { MODEL.state = st; MODEL.t = performance.now(); modelAf(); }, daarna = (f) => { REST.n++; return modelKlaar.then(() => load(f)).finally(() => { if (!--REST.n) REST.nieuw = true; }); };
  const rustig = (doe) => { if (GEAR.busy) REST.wacht.push(doe); else doe(); };
  yield;
  // ---------- rotsen met sneeuwkap en chalets (16 dec) ----------
  // De rotsen zijn in Blender gemaakt (tools3d/blender/rots.py: hoekige vorm, barsten en sneeuwkap gebakken in plaatjes), het chalet komt van Higgsfield.
  // Ze staan naast de baan (nooit erop): het spel botst er niet tegen. In de free ride kom staan er meer.
  const smokeSpots = [];
  if (GOUD && !W.night && !ZWEEFT) {
    const r = rng(41), s = {}, spots = [[], [], []], step = 21;
    for (let z = NEAR.z0 + 20; z < NEAR.z1 - 10; z += step) for (let x = NEAR.x0 + 20; x < NEAR.x1 - 20; x += step) {
      const px = x + (r() - 0.5) * step, pz = z + (r() - 0.5) * step, pick = r(), big = r() * r(), rot = r() * 6.283, type = Math.floor(r() * 3);
      if (offAxis(px, pz) > 120 || pick > (W.free ? 0.2 : 0.09)) continue;
      surface(px, pz, s); if (s.e < 2.2 || s.e > 48 || s.cliff > 0.02 || inRavine(px, pz, 6)) continue;
      const sc = Math.min(1.0 + big * 3.4 + Math.min(1.2, s.e * 0.03), Math.max(0.9, (s.e - 0.4) / 1.6));   // een rots tegen de rand blijft klein: een grote stak drie meter over de weg
      spots[type].push([px, s.h - 0.2 * sc, pz, sc, rot]);
    }
    const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), V4 = new THREE.Vector3(), S4 = new THREE.Vector3(), YA = new THREE.Vector3(0, 1, 0);
    const fill = (im, t, i) => { Q4.setFromAxisAngle(YA, t[4]); S4.set(t[3], t[3] * (0.85 + (i % 5) * 0.06), t[3]); M4.compose(V4.set(t[0], t[1], t[2]), Q4, S4); im.setMatrixAt(i, M4); };
    const first = (g) => { let m = null; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o.isMesh && !m) m = o; }); const geo = m.geometry.clone().applyMatrix4(m.matrixWorld); if (m.material.map) m.material.map.anisotropy = MAXA; return [geo, m.material.clone()]; };
    // zonder sneeuw: kale rotsen in de kleur van de wereld, en geen chalets met een wit dak (elke wereld heeft haar eigen decor)
    if (THEMA) spots.forEach((l, i) => { if (!l.length) return; const kl = (c, k = 1) => c.clone().multiplyScalar(k); menigte(V3.rots(i, [COL.rock, COL.rock2, kl(LOS[1], 0.9)]), nearCut(new THREE.MeshLambertMaterial({ vertexColors: true })), l, fill, { schaduw: true, ver: 900, vak: 80, tag: 'rotsen' }); });
    else Promise.all(['rots1.glb', 'rots2.glb', 'rots3.glb'].map(daarna)).then((gs) => rustig(() => gs.forEach((g, i) => { if (dood || !spots[i].length) return; const [geo, mat] = first(g); mat.roughness = 0.9; nearCut(mat); menigte(geo, mat, spots[i], fill, { schaduw: true, vang: true, ver: 900, vak: 80, tag: 'rotsen' }); }))).catch((e) => console.warn('rotsen niet geladen:', e && e.message));
    // chalets: bij de finish (free ride: het doel aan het meer) en hier en daar naast de baan
    const ch = [];
    const putChalet = (sAt, side, off, size) => { MAIN.at(clamp(sAt, 0, MAIN.len - 4), F0); const d = side < 0 ? F0.wl - off : F0.wr + off, x = F0.x + Math.cos(F0.th) * d, z = F0.z + Math.sin(F0.th) * d; surface(x, z, s); if (s.cliff > 0.02 || inRavine(x, z, 14)) return; ch.push([x, s.h + size * 0.9, z, size, -F0.th + (side < 0 ? -Math.PI / 2 : Math.PI / 2)]); };
    if (!W.arena && !THEMA) { putChalet(W.sFinish + 22, 1, 17, 5.4); putChalet(W.sFinish - 60, -1, 19, 4.6); }
    if (W.free) { for (const c of W.chalets) if (!c.vast) putChalet(c.s, c.side, c.off, c.size); putChalet(W.sFinish + 70, -1, 24, 5); }
    if (W.spel === 'bowling' && W.reus) { const r0 = W.reus.s; for (const [sAt, side, size] of [[r0 - 30, -1, 5.2], [r0 - 8, -1, 4.6], [r0 + 16, -1, 5.4], [r0 - 22, 1, 4.8], [r0 + 4, 1, 5.2], [r0 + 26, 1, 4.6], [r0 + 70, -1, 5], [r0 + 100, -1, 4.8]]) putChalet(sAt, side, 8, size); }   // Sneeuwpoppenwand: een dorp rond het plein
    if (W.spel === 'ballon') { const b = W.lifts[0].s0 - W.arena.topLen; for (const [sAt, side, size] of [[b + 25, -1, 5.2], [b + 60, -1, 4.6], [b + 92, -1, 5], [W.sB + 14, 1, 4.8]]) putChalet(sAt, side, 10, size); }   // Sneeuwballenberg: een dorpje rond het dalplein, een hut op het plein halverwege
    else if (W.arena) for (const [sAt, size] of W.arena.berg ? [[168, 4.8], [196, 5.2]] : [[30, 4.6], [72, 5.2], [116, 4.8], [150, 5]]) putChalet(sAt, -1, 9, size);   // sneeuwbalfeest: chalets rond het plein
    if (ch.length) daarna('chalet.glb').then((g) => rustig(() => { if (dood) return; const [geo, mat] = first(g); mat.roughness = 0.85; const im = new THREE.InstancedMesh(geo, mat, ch.length); ch.forEach((t, i) => { Q4.setFromAxisAngle(YA, t[4]); S4.setScalar(t[3]); M4.compose(V4.set(t[0], t[1], t[2]), Q4, S4); im.setMatrixAt(i, M4); smokeSpots.push([t[0], t[1] + t[3] * 1.0, t[2]]); }); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.userData.tag = 'chalets'; scene.add(im); })).catch((e) => console.warn('chalet niet geladen:', e && e.message));
  }
  const modelFail = (e) => { console.warn('3D-modellen niet geladen, blokfiguren in de plaats:', e && e.message); modelIn('mislukt'); for (const o of riders.values()) buildFallback(o); };
  const loadOld = () => Promise.all(['kid_sled_hi.glb', 'kid_foot_hi.glb', 'kid_sled_lo.glb', 'kid_foot_lo.glb'].map(load)).then(([a, b, c, d]) => {
    MODEL.hi = prepare(a, b); MODEL.lo = prepare(c, d); modelIn('klaar'); for (const o of riders.values()) buildModel(o);
  }).catch(modelFail);
  if (QS.get('kind') === 'oud') loadOld();   // het mannetje van vóór 16 dec
  else if (GL.model) { MODEL.hi = GL.model.hi; MODEL.lo = GL.model.lo; modelIn('klaar'); load(PB_FILE).then((g) => { if (!dood) pbPending = () => pbBuild(g, GL.model.l, GL.model.mask, MODEL.lo.mat); }).catch(() => {}); }
  else Promise.all([load('kid2_hi.glb'), load('kid2_lo.glb'), load('slee.glb'), new THREE.TextureLoader().loadAsync('assets/kid2_mask.png')]).then(([h, l, sl, mask]) => {
    mask.flipY = false; mask.magFilter = mask.minFilter = THREE.NearestFilter; mask.generateMipmaps = false; mask.colorSpace = THREE.NoColorSpace; mask.needsUpdate = true;
    MODEL.hi = prepare2(h, sl, mask); MODEL.lo = prepare2(l, sl, mask); modelIn('klaar'); for (const o of riders.values()) buildModel(o);
    GL.model = { hi: MODEL.hi, lo: MODEL.lo, l, mask }; GL.blijf.add(mask);
    for (const set of [MODEL.hi, MODEL.lo]) { for (const k of ['pose', 'poseNoHat']) for (const q in set[k]) GL.blijf.add(set[k][q]); for (const q of [...set.sled, ...set.rope]) { GL.blijf.add(q.g); texBlijf(q.m); } texBlijf(set.mat); }
    load(PB_FILE).then((g) => { if (!dood) pbPending = () => pbBuild(g, l, mask, MODEL.lo.mat); }).catch((e) => console.warn('pistebeheerder niet geladen:', e && e.message));
  }).catch((e) => { console.warn('nieuw mannetje niet geladen, het oude in de plaats:', e && e.message); loadOld(); });
  if (QS.get('kind') !== 'oud') bestand('onderdelen', () => daarna(GEAR_FILE).then((g) => { const q = prepareGear(g, MAXA); for (const k in q.geo) GL.blijf.add(q.geo[k]); texBlijf(q.mat); return q; })).then((q) => klaar.then(() => q)).then((q) => { if (dood) return; GEAR.G = q; if (GEAR.busy) GEAR.due = true; else gearAll(); }).catch((e) => console.warn('onderdelen niet geladen:', e && e.message));
  if (QS.get('kind') !== 'oud') bestand('kerst', () => daarna(KERST_FILE).then((g) => { const q = prepareGear(g, MAXA); for (const k in q.geo) GL.blijf.add(q.geo[k]); texBlijf(q.mat); return q; })).then((q) => klaar.then(() => q)).then((q) => { if (dood) return; GEAR.K = q; if (GEAR.busy) GEAR.due = true; else gearAll(); }).catch((e) => console.warn('kerstpak niet geladen:', e && e.message));

  // zachte vlek onder de slee voor toestellen zonder echte schaduwen: donker in het midden, uitlopend naar niets (geen harde schijf)
  const shadowGeo = new THREE.CircleGeometry(1.5, 16); shadowGeo.rotateX(-Math.PI / 2);
  const shadowTex = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const shadowMat = new THREE.MeshBasicMaterial({ color: 0x24344d, map: shadowTex, transparent: true, opacity: 0.4, depthWrite: false });
  const fxBox = (w, h, d, hex, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: hex })); m.position.set(x, y, z); m.visible = false; parent.add(m); return m; };
  const balGeo = new THREE.SphereGeometry(0.3, 18, 14), balStr = new THREE.CylinderGeometry(0.012, 0.012, 1, 4).translate(0, 0.5, 0), balStrM = new THREE.MeshBasicMaterial({ color: 0xf2f2f2 }), balMats = {}, balW = new THREE.Vector3();
  const baasV = W.baas ? baasBeeld({ THREE, W, scene, F, bankY, spray, burst, glow: (...a) => glow(...a), riders, RS, blok: (nep) => blokStof(nep), schud: (k) => { camKick = Math.max(camKick, k); } }) : null;   // een baasgevecht (baas3d.js)
  const muntV = W.munten && !W.exp ? muntBeeld({ THREE, W, scene, F, bankY, glow: (...a) => glow(...a), ...(W.samen ? dingBeeld(THREE, W.samen, 1.32) : {}) }) : null;   // de munten van een gouden piste (goud3d.js), of de dingen voor de kist van je ploeg (samen.js)
  const sliertV = W.slierten && W.slierten.length ? sliertBeeld({ THREE, W, scene, F, bankY, glow: (...a) => glow(...a) }) : null;   // slierten vlokken op de baan (sliert.js)
  const expV = W.exp ? expBeeld({ THREE, W, scene, F, bankY, RS, glow: (...a) => glow(...a) }) : null;   // een rit van een expeditie (exp3d.js)
  const grijpV = W.laatst ? grijperBeeld({ THREE, W, scene, F, bankY, riders, glow: (...a) => glow(...a), burst: (...a) => burst(...a), schud: (k) => { camKick = Math.max(camKick, k); } }) : null;   // Laatste Slee (grijper3d.js)
  const bfx = maakBoostFx(THREE, scene, camera, SPUL && !W.goud ? [LOS[0], LOS[0].clone().lerp(new THREE.Color(0xffffff), 0.3)] : undefined), glow = bfx.korrel, fxTick = bfx.tick;   // boosts, voetslip en vonken (22 dec)
  const TB = trucBeeld(THREE), spoorV = spoorBeeld({ THREE, scene, camera });   // tricks in de lucht en vormpjes achter je slee (kristal.js)
  function addRider(r) {
    const lookObj = r.look && !Array.isArray(r.look) ? r.look : null, look = lookObj ? [0xd8322a, 0xffc928] : r.look || [0xd8322a, 0xffc928];
    const o = { root: new THREE.Group(), sled: new THREE.Group(), fig: new THREE.Group(), look, lookObj, isPlayer: !!r.isPlayer, tint: !(look[0] === 0xd8322a && look[1] === 0xffc928), yaw: 0, lean: 0, pose: null, poseNow: '', ropes: null, tag: null, tagName: '', gear: r.gear ? cleanGear(r.gear) : null, gearMeshes: null, sledBase: null };
    o.sled.position.y = o.fig.position.y = 0.06;
    bfx.maak(o); if (r.spoorVorm) spoorV.maak(r.spoorVorm);
    o.shield = new THREE.Mesh(new THREE.SphereGeometry(1.08, 24, 16), shieldMat);   // 16 dec: een bel met een lichte rand (was een egale blauwe bol)
    o.shield.position.set(0, 0.72, 0.02); o.shield.visible = false;
    o.root.add(o.sled, o.fig, o.shield); o.root.scale.setScalar(RS * (W.schaal || 1));
    if (W.spel === 'ballon') {   // ballonnengevecht: de ballonnen zweven aan touwtjes achter de slee (hoogstens BALLON.MAX)
      o.bals = []; o.balN = BALLON.N;
      for (let i = 0; i < BALLON.MAX; i++) {
        const hex = [0xe5352b, 0xffc928, 0x2f7de1, 0x3fb45a, 0xff7a1a][(i + (r.isPlayer ? 0 : (String(r.id).length + i) % 2)) % 5];
        const g = new THREE.Group(), b = new THREE.Mesh(balGeo, balMats[hex] || (balMats[hex] = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.25, emissive: hex, emissiveIntensity: 0.2 })));
        const a = (i - (BALLON.MAX - 1) / 2) * 0.55, me = !!r.isPlayer, sc = me ? 0.55 : 1;   // je eigen ballonnen: klein en laag aan de zijkant, anders hangen ze voor de camera
        const top = me ? [(i % 2 ? 1 : -1) * (0.62 + Math.floor(i / 2) * 0.16), 1.25 + Math.floor(i / 2) * 0.2, 0.35 + Math.floor(i / 2) * 0.12] : [Math.sin(a) * 0.55, 2.05 + (i % 2) * 0.22, 0.75 + Math.cos(a) * 0.25];
        b.position.set(top[0], top[1], top[2]); b.scale.set(sc, sc * 1.2, sc); g.add(b);
        const str = new THREE.Mesh(balStr, balStrM), from = new THREE.Vector3(0, 0.55, 0.62), to = new THREE.Vector3(top[0], top[1] - 0.36 * sc, top[2]);
        str.position.copy(from); str.scale.set(1, from.distanceTo(to), 1); str.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()); g.add(str);
        g.userData.top = b; g.visible = i < BALLON.N; o.root.add(g); o.bals.push(g);
      }
    }
    o.shadow = new THREE.Mesh(shadowGeo, shadowMat); if (baasV) { if (r.isPlayer) baasV.speler(o); else if (r.ai) baasV.slee(o); } if (expV && r.isPlayer) expV.speler(o);
    if (MODEL.state === 'klaar') buildModel(o); else if (MODEL.state === 'mislukt') buildFallback(o);
    scene.add(o.root, o.shadow); riders.set(r.id, o); return o;
  }
  function removeRider(id) { const o = riders.get(id); if (o) { scene.remove(o.root, o.shadow); bfx.weg(o); if (o.trail) { scene.remove(o.trail.m); o.trail.g.dispose(); o.trail.m.material.dispose(); } if (o.tag) { scene.remove(o.tag); o.tag.material.map.dispose(); o.tag.material.dispose(); } riders.delete(id); } }

  yield;
  // ---------- publiek aan de finish (22 dec): twee rijen kinderen en ouders langs de laatste zestig meter, die springen als jij eraan komt ----------
  const pub = { im: [], pl: [], t: 0 };
  if (!W.arena && !W.free && !ZWEEFT) {
    const r = rng(77), jas = [[0.86, 0.16, 0.14], [0.13, 0.45, 0.86], [1, 0.72, 0.1], [0.14, 0.62, 0.36], [0.55, 0.25, 0.7], [0.93, 0.35, 0.55]], sf = {}, V8 = [];
    const kleur = (c) => (y, ny) => c.map((v) => v * (0.7 + 0.3 * (ny * 0.5 + 0.5)));
    for (const c of jas) {
      const parts = [], bal = (rad, y, x = 0, z = 0) => { const g = new THREE.IcosahedronGeometry(rad, 1); g.translate(x, y, z); return g; };
      for (const sd of [-1, 1]) { parts.push([limb(sd * 0.13, 0, 0, sd * 0.13, 0.62, 0, 0.11, 0.13), kleur([0.12, 0.15, 0.24])]); parts.push([limb(sd * 0.24, 1.12, 0, sd * 0.52, 1.72, 0.05, 0.1, 0.08), kleur(c)]); parts.push([bal(0.11, 1.78, sd * 0.54, 0.05), kleur([1, 0.95, 0.9])]); }
      parts.push([limb(0, 0.55, 0, 0, 1.25, 0, 0.3, 0.22), kleur(c)], [bal(0.23, 1.47), kleur([0.95, 0.74, 0.6])]);
      const muts = new THREE.SphereGeometry(0.255, 8, 5, 0, 6.2832, 0, 1.45); muts.translate(0, 1.52, 0); parts.push([muts, kleur([c[1], c[2], c[0]])], [bal(0.09, 1.82), kleur([1, 1, 1])]);
      V8.push(partsGeo(parts));
    }
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), lijst = jas.map(() => []);
    for (const sd of [-1, 1]) for (let row = 0; row < 2; row++) for (let q = -62; q < 16; q += 1.5 + r() * 1.1) {
      W.main.at(W.sFinish + q, F); if (q > -3 && q < 3) continue;   // de poort blijft vrij
      const d = (sd < 0 ? F.wl - 1.3 - row * 1.3 : F.wr + 1.3 + row * 1.3) + (r() - 0.5) * 0.5 * sd, x = F.x + Math.cos(F.th) * d, z = F.z + Math.sin(F.th) * d;
      if ((sd < 0 ? F.eL : F.eR) === 1) continue; surface(x, z, sf); if (sf.cliff > 0.02 || Math.abs(sf.h - F.y) > 6) continue;
      lijst[Math.floor(r() * jas.length)].push([x, sf.h - 0.05, z, -F.th + (sd < 0 ? -1 : 1) * 1.2 + (r() - 0.5) * 0.5, 0.78 + r() * 0.34, r() * 6.28]);
    }
    lijst.forEach((l, i) => { if (!l.length) return; const im = new THREE.InstancedMesh(V8[i], mat, l.length); im.frustumCulled = false; im.visible = false; scene.add(im); pub.im.push(im); pub.pl.push(l); });
  }
  const pubM = new THREE.Matrix4(), pubQ = new THREE.Quaternion(), pubV = new THREE.Vector3(), pubS = new THREE.Vector3(), pubY = new THREE.Vector3(0, 1, 0);
  function pubTick(p, dt) {
    const aan = Math.abs(W.sFinish - p.prog) < 420; if (!aan) { if (pub.aan) for (const im of pub.im) im.visible = false; pub.aan = false; return; }
    const juich = p.finished || W.sFinish - p.prog < 150 ? 1 : 0.25; pub.t += dt * 7; pub.aan = true;
    pub.im.forEach((im, k) => { im.visible = true; pub.pl[k].forEach((q, i) => { const h = Math.max(0, Math.sin(pub.t + q[5])) * 0.42 * juich; pubQ.setFromAxisAngle(pubY, q[3]); pubM.compose(pubV.set(q[0], q[1] + h, q[2]), pubQ, pubS.setScalar(q[4])); im.setMatrixAt(i, pubM); }); im.instanceMatrix.needsUpdate = true; });
  }
  // confetti uit de finishpoort zodra je binnen bent
  const FEESTHEX = [0xffc928, 0xe5352b, 0x39c6f0, 0x23b26d, 0xff8a1f, 0xe91e8c];
  function confetti(n = 120) {
    W.main.at(W.sFinish + 6, F); const fx = Math.sin(F.th), fz = -Math.cos(F.th);
    for (let k = 0; k < n; k++) { const sd = k % 2 ? 1 : -1, d = sd < 0 ? F.wl + 0.5 : F.wr - 0.5; glow(F.x + Math.cos(F.th) * d, F.y + 1 + Math.random() * 2, F.z + Math.sin(F.th) * d, -Math.cos(F.th) * sd * Math.random() * 7 + fx * (2 + Math.random() * 14), 5 + Math.random() * 8, -Math.sin(F.th) * sd * Math.random() * 7 + fz * (2 + Math.random() * 14), 1.1 + Math.random() * 1.1, 0.3, 0.3, FEESTHEX[k % 6], 1, 5, 7); }
  }
  // herhaling van je beste val: een camera schuin voor je die met je meedraait
  function valCamera(r, u) {
    const P = W.paths[r.path], kant = r.d > (P.at(r.s, F), (F.wl + F.wr) / 2) ? -1 : 1; P.at(r.s + 9 - u * 4, G);
    const y0 = F.y, fall = r.mode === 'crash' && (r.crashCause === 'afgrond' || r.crashCause === 'ravijn') ? Math.min(12, r.crashT * r.crashT * 3) : 0;
    const x = F.x + Math.cos(F.th) * r.d, z = F.z + Math.sin(F.th) * r.d, cd = r.d + kant * 4.5;
    return [G.x + Math.cos(G.th) * cd, Math.max(G.y, y0) + 2.6, G.z + Math.sin(G.th) * cd, x, y0 + r.h + 0.7 - fall, z];
  }

  yield;
  // ---------- naam boven de slee van een andere speler ----------
  function nameTag(o, name, ijs) {   // ijs = het bordje van de spookrijder: ijsblauw in plaats van donker
    if (o.tag) { scene.remove(o.tag); o.tag.material.map.dispose(); o.tag.material.dispose(); }
    const cv = document.createElement('canvas'); cv.width = 384; cv.height = 96;
    const g = cv.getContext('2d');
    g.font = '900 54px system-ui, -apple-system, "Segoe UI", sans-serif';
    const w = Math.min(360, g.measureText(name).width + 56), x0 = (384 - w) / 2;
    g.fillStyle = ijs ? 'rgba(38,150,205,.86)' : 'rgba(18,28,44,.82)'; g.beginPath(); g.roundRect(x0, 8, w, 80, 40); g.fill();
    g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke();
    if (W.spiegel) { g.translate(384, 0); g.scale(-1, 1); } g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, 192, 50, 320);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    o.tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, fog: false }));
    o.tag.renderOrder = 10; o.tagName = name; scene.add(o.tag);
  }

  yield;
  // ---------- sneeuwspray ----------
  // Poedersneeuw (sfeer, dec 2026): zachte wolkjes die opstuiven achter de slee, groeien en uitdoven, plus kleine brokjes die terugvallen.
  // Eén puntenwolk = één tekenopdracht. Het plaatje van een wolkje is boven licht (zon) en onder blauwig (schaduw), zodat het ook op witte sneeuw te zien is.
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), YAX = new THREE.Vector3(0, 1, 0);
  const NP = W.free ? 820 : 420, parts = [];
  const pPos = new Float32Array(NP * 3), pSize = new Float32Array(NP), pAlpha = new Float32Array(NP), pKind = new Float32Array(NP);
  for (let i = 0; i < NP; i++) parts.push({ life: 0, max: 1, p: new THREE.Vector3(), v: new THREE.Vector3(), s0: 0, s1: 0, a0: 0, drag: 0, grav: 0 });
  // twee plaatjes naast elkaar: links een wolkje, rechts een handvol losse sneeuwbrokjes (diepsneeuw: de slee gooit ze opzij)
  const puffTex = canvasTex(512, 256, (g, W2, h) => {
    const w = W2 / 2, img = g.createImageData(W2, h), rr = rng(9);
    const blobs = []; for (let k = 0; k < 7; k++) { const a = rr() * 6.283, d = rr() * 0.32; blobs.push([0.5 + Math.cos(a) * d, 0.5 + Math.sin(a) * d, 0.16 + rr() * 0.16]); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / w, v = (y + 0.5) / h; let a = 0;
      for (const [bx, by, br] of blobs) { const q = Math.hypot(u - bx, v - by) / br; a += Math.max(0, 1 - q * q) ** 2; }
      a = Math.min(1, a * 0.8) * ss(0.5, 0.3, Math.hypot(u - 0.5, v - 0.5)) * (0.75 + 0.25 * tileNoise(u, v, 5));
      const o = (y * W2 + x) * 4; img.data[o] = 255; img.data[o + 1] = clamp(1.15 - v * 0.9 + (0.5 - u) * 0.3, 0, 1) * 255; img.data[o + 2] = 0; img.data[o + 3] = a * 255;
    }
    // brokjes: veel kleine korrels en een paar klontjes, dichter in het midden; de meeste vol in de zon, sommige in de schaduw van de rest
    const dots = []; for (let k = 0; k < 300; k++) { const a = rr() * 6.283, d = Math.pow(rr(), 0.8) * 0.45, big = rr() < 0.1; dots.push([0.5 + Math.cos(a) * d, 0.5 + Math.sin(a) * d, big ? 0.012 + rr() * 0.01 : 0.004 + rr() * 0.007, 0.66 + rr() * 0.34]); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / w, v = (y + 0.5) / h; let a = 0, lit = 0;
      for (const [bx, by, br, bl] of dots) { const q = Math.hypot(u - bx, v - by) / br; if (q < 1) { const k = ss(1, 0.55, q); if (k > a) { a = k; lit = bl; } } }
      const rc = Math.hypot(u - 0.5, v - 0.5), haze = 0.07 * ss(0.5, 0.05, rc) + 0.5 * ss(0.3, 0.0, rc) * (0.55 + 0.45 * tileNoise(u, v, 9));   // een dichte witte kern (de massa sneeuw) die naar buiten uiteenvalt in korrels
      const o = (y * W2 + x + w) * 4; img.data[o] = 255; img.data[o + 1] = (a > haze ? lit : clamp(1.05 - v * 0.55, 0, 1)) * 255; img.data[o + 2] = 0; img.data[o + 3] = Math.max(a, haze) * 255;
    }
    g.putImageData(img, 0, 0);
  }, { srgb: false, k: 'wolk' });
  puffTex.wrapS = puffTex.wrapT = THREE.ClampToEdgeWrapping;
  // vlakjes die altijd naar de camera kijken (geen gl.POINTS: die verdwijnen in hun geheel zodra hun midden net buiten beeld valt, en zijn op sommige toestellen klein begrensd)
  const pGeo = new THREE.InstancedBufferGeometry(); pGeo.instanceCount = NP;
  pGeo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0], 3)); pGeo.setIndex([0, 1, 2, 1, 3, 2]);
  pGeo.setAttribute('aPos', new THREE.InstancedBufferAttribute(pPos, 3).setUsage(THREE.DynamicDrawUsage));
  pGeo.setAttribute('aSize', new THREE.InstancedBufferAttribute(pSize, 1).setUsage(THREE.DynamicDrawUsage));
  pGeo.setAttribute('aAlpha', new THREE.InstancedBufferAttribute(pAlpha, 1).setUsage(THREE.DynamicDrawUsage));
  pGeo.setAttribute('aKind', new THREE.InstancedBufferAttribute(pKind, 1).setUsage(THREE.DynamicDrawUsage));   // heel getal = welk plaatje, rest = draaiing
  const puffU = { map: { value: puffTex }, uLit: { value: new THREE.Color(1.0, 0.97, 0.92) }, uShade: { value: new THREE.Color(0.5, 0.6, 0.8) } };
  const pMesh = new THREE.Mesh(pGeo, new THREE.ShaderMaterial({
    uniforms: puffU, transparent: true, depthWrite: false,
    vertexShader: `attribute vec3 aPos; attribute float aSize, aAlpha, aKind; varying float vA; varying vec2 vUv;
      void main(){ vec4 mv = viewMatrix * vec4(aPos, 1.0); float sz = aSize * clamp(-mv.z / 2.0, 0.15, 1.0);   // vlak voor de lens kleiner: geen wit scherm
        float rot = fract(aKind) * 6.2832, cr = cos(rot), sr = sin(rot);
        mv.xy += vec2(position.x * cr - position.y * sr, position.x * sr + position.y * cr) * sz; vA = aAlpha * smoothstep(0.6, 2.0, -mv.z) * (aKind >= 1.0 ? smoothstep(1.3, 2.7, -mv.z) : 1.0); vUv = vec2((position.x + 0.5 + floor(aKind)) * 0.5, position.y + 0.5); gl_Position = aSize > 0.0 ? projectionMatrix * mv : vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 uLit, uShade; varying float vA; varying vec2 vUv;
      void main(){ vec4 t = texture2D(map, vec2(vUv.x, 1.0 - vUv.y)); float a = t.a * vA; if (a < 0.004) discard;
        gl_FragColor = vec4(mix(uShade, uLit, t.g), a);
        #include <colorspace_fragment>
      }`,
  }));
  pMesh.frustumCulled = false; pMesh.renderOrder = 2; scene.add(pMesh);
  // poedersneeuw, of stof in de kleur van de wereld (zand, stro, as, ...). 's Nachts is alleen wat de koplamp raakt licht; op het water spat het.
  const STOF = (W.wereld && W.wereld.stof) || (SPUL && SPUL.stof) || null, NACHT = [0.62, 0.7, 0.9];
  const stof = (nat = false, k = 1) => { const q = nat ? [[0.92, 0.98, 1.0], [0.35, 0.68, 0.86]] : STOF ? (W.night ? STOF.map((l) => l.map((x, i) => x * NACHT[i])) : STOF) : W.night ? [[0.62, 0.68, 0.85], [0.22, 0.27, 0.42]] : [[1.0, 0.97, 0.92], [0.5, 0.6, 0.8]]; puffU.uLit.value.setRGB(...q[0]).multiplyScalar(k); puffU.uShade.value.setRGB(...q[1]); };
  stof();
  let pi = 0, puffMul = 1, wasNat = false;
  // kind: 0 = brokjes (klein, vallen terug), 1 = poederwolk (groeit, blijft hangen)
  // kind 2 = een handvol brokjes (diepsneeuw): vliegt uiteen en valt terug; al = dekking
  function spray(x, y, z, vx, vy, vz, kind = 0, big = 1, al = 1, lk = 1) {
    const p = parts[pi]; pKind[pi] = kind === 2 ? 1 + Math.random() * 0.999 : 0; pi = (pi + 1) % NP; p.p.set(x, y, z); p.v.set(vx, vy, vz);
    if (kind === 2) { p.max = p.life = (0.24 + Math.random() * 0.26) * lk; p.s0 = 0.3 * big; p.s1 = (0.6 + Math.random() * 0.4) * big; p.a0 = al; p.drag = 1.2; p.grav = 9; }
    else if (kind) { p.max = p.life = (0.7 + Math.random() * 0.6) * (0.8 + big * 0.2); p.s0 = 0.35 * big; p.s1 = (1.5 + Math.random() * 1.4) * big; p.a0 = (0.8 + Math.random() * 0.2) * al; p.drag = 2.6; p.grav = -0.4; }
    else { p.max = p.life = 0.45 + Math.random() * 0.3; p.s0 = p.s1 = 0.1 + Math.random() * 0.09; p.a0 = 1; p.drag = 0.6; p.grav = 9; }
  }
  const rnd = (a) => (Math.random() * 2 - 1) * a;
  function burst(x, y, z, n, spd, big, fx = 0, fz = 0) {   // een wolk poeder in alle richtingen (landing, crash)
    n = Math.round(n * puffMul);
    for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, v = spd * (0.4 + Math.random() * 0.6); spray(x + rnd(0.6), y + 0.2 + Math.random() * 0.4, z + rnd(0.6), Math.cos(a) * v + fx, 0.6 + Math.random() * spd * 0.5, Math.sin(a) * v + fz, 1, big); }
    for (let k = 0; k < n * 0.7; k++) { const a = Math.random() * 6.283, v = spd * (0.6 + Math.random()); spray(x, y + 0.2, z, Math.cos(a) * v + fx, 2 + Math.random() * 3.5, Math.sin(a) * v + fz, 0); }
  }

  yield;
  yield;
  // ---------- spoor in de sneeuw (16 dec): achter de slee blijft een geul liggen ----------
  // Een lint van TN stukjes dat in een kring wordt hergebruikt, met een echt profiel: links en rechts een opgeworpen randje sneeuw, ertussen de platgedrukte
  // bodem met de twee glijderlijnen. Het krijgt hetzelfde licht en dezelfde schaduwen als de sneeuw eromheen. In de free ride poeder is de geul breed en diep
  // (de slee ploegt erdoor), op de piste smal en ondiep.
  const TN = 150, TW = W.free ? 0.66 : 0.5, TBERM = W.free ? 0.15 : 0.03, TPROF = [[-1, 0], [-0.9, 0.7], [-0.76, 1], [-0.62, 0.75], [-0.52, 0.08], [0.52, 0.08], [0.62, 0.75], [0.76, 1], [0.9, 0.7], [1, 0]], TK = TPROF.length;
  const trailTex = canvasTex(128, 128, (g, w, h) => {
    const im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / w, v = (y + 0.5) / h, e = Math.abs(u - 0.5) * 2, n = tileNoise(u, v * 0.25, 22), n2 = tileNoise(u, v, 17);
      const floor = ss(0.58, 0.5, e), run = Math.max(0, 1 - Math.abs(e - 0.36) / 0.07), berm = 1 - floor;
      // kleur: de bodem is samengedrukte sneeuw in de schaduw van de rand (blauwig), de glijderlijnen donkerder, de rand losse witte brokjes
      const k = floor * (0.8 + 0.12 * n) + berm * (0.84 + 0.16 * n2) - run * 0.2, o = (y * w + x) * 4;
      im.data[o] = 255 * clamp(k * (1 - 0.1 * floor), 0, 1); im.data[o + 1] = 255 * clamp(k * (1 - 0.04 * floor), 0, 1); im.data[o + 2] = 255 * clamp(k + floor * 0.08, 0, 1);
      // dekking: de buitenrand rafelt uit in brokjes, de bodem laat de sneeuw eronder nog wat door
      const edge = ss(1.0, 0.84 - 0.34 * tileNoise(u, v, 5), e);
      im.data[o + 3] = 255 * clamp(edge * (floor * (W.free ? 0.42 : 0.3) + berm * (W.free ? 0.92 : 0.45) + run * 0.4), 0, 1);
    }
    g.putImageData(im, 0, 0);
  });
  function trailMaterial() {
    const head = { value: 0 };
    const m = new THREE.MeshStandardMaterial({ map: trailTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 0.95, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uHead = head;
      sh.vertexShader = 'attribute float aAge; uniform float uHead; varying float vTA;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n { float age = uHead - aAge; vTA = smoothstep(${TN - 2}.0, ${Math.round(TN * 0.45)}.0, age) * smoothstep(0.0, 1.5, age); }`);
      sh.fragmentShader = 'varying float vTA;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a *= vTA; if (diffuseColor.a < 0.004) discard;');
    };
    m.color.copy(LOS[1]).lerp(LOS[0], 0.75);   // dezelfde tint als de poeder eromheen
    m.customProgramCacheKey = () => 'spoor';
    return { m, head };
  }
  const FT = {};
  function trailMake(o) {   // het lint van één slee; vooraf gemaakt (warm), anders maakt het spel er twaalf net na de start en dat hapert
    const g = new THREE.BufferGeometry(), pos = new Float32Array(TN * TK * 3), nor = new Float32Array(TN * TK * 3), uv = new Float32Array(TN * TK * 2), age = new Float32Array(TN * TK).fill(-1e6), idx = [];
    for (let i = 0; i < TN; i++) for (let k = 0; k < TK; k++) { uv[(i * TK + k) * 2] = (TPROF[k][0] + 1) / 2; uv[(i * TK + k) * 2 + 1] = i * 0.37; }
    for (let i = 0; i < TN - 1; i++) for (let k = 0; k < TK - 1; k++) { const a = i * TK + k, b = a + TK; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('aAge', new THREE.BufferAttribute(age, 1).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
    const tm = trailMaterial(), m = new THREE.Mesh(g, tm.m); m.frustumCulled = false; m.renderOrder = 1; m.receiveShadow = true; scene.add(m);
    return (o.trail = { m, g, head: tm.head, n: 0, lx: 1e9, lz: 1e9, gap: true });
  }
  function trailStep(o, r, x, y, z, fwx, fwz) {
    const tr = o.trail || trailMake(o);
    const on = r.mode === 'race' && !r.air && r.v > 2 && !r.inCave;
    if (!on) { tr.gap = true; return; }
    const dx = x - tr.lx, dz = z - tr.lz, d2 = dx * dx + dz * dz;
    if (d2 < 0.49 && !tr.gap) return;
    // in de lucht geweest of verplaatst: het lint begint opnieuw (twee punten met leeftijd "oud" ertussen, zodat er geen streep door de lucht loopt)
    const P = tr.g.attributes.position, N = tr.g.attributes.normal, A = tr.g.attributes.aAge, l = Math.hypot(fwx, fwz) || 1, nx = -fwz / l, nz = fwx / l;
    const Pt = W.paths[r.path], rel = W.rel && r.path === 0; Pt.at(r.s, FT);
    // elk punt van het profiel ligt op de sneeuw eronder (de kom golft, ook dwars), de randjes zijn brokkelig: elke stap iets anders
    const put = (px, py, pz, old) => { const i = tr.n % TN; for (let k = 0; k < TK; k++) {
      const pr = TPROF[k], a = i * TK + k, w = pr[0] * TW * (Math.abs(pr[0]) > 0.7 ? 0.82 + Math.random() * 0.36 : 1), hh = pr[1] * TBERM * (pr[1] > 0.5 ? 0.7 + Math.random() * 0.6 : 1);
      const gy = old ? py : FT.y + bankY(FT, r.d + w) + (rel ? reliefH(W, r.s, r.d + w) : 0);
      P.setXYZ(a, px + nx * w, gy + 0.03 + hh, pz + nz * w); A.setX(a, old ? -1e6 : tr.n);
      // ronde randjes: de normaal volgt de helling van het profiel (zacht licht-donker in plaats van harde vlakjes)
      const p0 = TPROF[Math.max(0, k - 1)], p1 = TPROF[Math.min(TK - 1, k + 1)], sl = (p1[1] - p0[1]) * TBERM / ((p1[0] - p0[0]) * TW), il = 1 / Math.hypot(sl, 1);
      N.setXYZ(a, -sl * nx * il, il, -sl * nz * il); } tr.n++; };
    if (tr.gap || d2 > 36) { if (tr.lx < 1e8) put(tr.lx, tr.ly, tr.lz, true); put(x, y, z, true); tr.gap = false; }   // onzichtbare punten op het oude en het nieuwe eind: geen streep ertussen
    put(x, y, z, false); tr.lx = x; tr.ly = y; tr.lz = z;
    // de naad van de kring: het stukje tussen het nieuwste en het oudste punt mag niet getekend worden
    const nxt = tr.n % TN; for (let k = 0; k < TK; k++) A.setX(nxt * TK + k, -1e6);
    P.needsUpdate = true; N.needsUpdate = true; A.needsUpdate = true; tr.head.value = tr.n - 1;   // het nieuwste punt is nog onzichtbaar: zo is ook het stuk van het nieuwste naar het oudste punt (de naad van de kring) nooit te zien
  }

  yield;
  // ---------- één slee in de wereld zetten ----------
  const LIA = {};
  let shadowsOn = true, camKick = 0, borden = true;   // borden = staan de namen van je vrienden boven hun slee?
  function place(r, dt, near, far) {
    const o = riders.get(r.id); if (!o) return;
    const P = W.paths[r.path]; P.at(r.s, F);
    const cx = Math.cos(F.th), sx = Math.sin(F.th);
    const x = F.x + cx * r.d, z = F.z + sx * r.d, yb = F.y + bankY(F, r.d), rel = W.rel && r.path === 0 ? reliefH(W, r.s, r.d) : 0, y = yb + rel;   // y = de sneeuw onder de slee (free ride: met de deining)
    if (far || (W.poort && W.poort.weg(r))) { o.root.visible = o.shadow.visible = false; if (o.tag) o.tag.visible = false; return { x, y, z, th: F.th, sl: F.sl }; }
    const k = 1 - Math.exp(-10 * dt);
    const yawT = clamp(Math.atan2(r.vd, Math.max(r.v, 4)) * 1.6 + (r.sliding ? r.slideDir * 0.5 : 0), -0.95, 0.95);
    o.yaw += (yawT - o.yaw) * k;
    const lq = (W.lianen || W.wieken) && r.path === 0 && r.mode === 'race' ? (W.lianen || W.wieken).find((q) => r.s > q.s0 && r.s < q.s1) : null, wq = lq && lq.soort === 'wiek';   // aan een liaan of een molenwiek (of ertussen): armen omhoog, en het lijf hangt schuin mee
    if (lq) (wq ? wiekOp : liaanOp)(lq, r.s, LIA); o.lia = (o.lia || 0) + ((wq ? LIA.hoek * 0.85 : lq && LIA.hang ? LIA.hoek : 0) - (o.lia || 0)) * Math.min(1, dt * 12); o.liaZ = (o.liaZ || 0) + ((wq ? -LIA.k * Math.sin(WIEK.draai) * LIA.hoek : lq && LIA.hang ? (r.d < -2 ? -1 : 1) * LIAAN.schuin : 0) - (o.liaZ || 0)) * Math.min(1, dt * 9);
    const wbq = W.webben && r.path === 0 && r.mode === 'race' ? W.webben.find((q) => r.s > q.s0 && r.s < q.s1) : null; let juich = false;   // van web naar web: de neus volgt de boog, en in de lucht gaan de armen omhoog
    if (wbq) { webOp(wbq, r.s, LIA); const h0 = LIA.h; juich = !LIA.in; webOp(wbq, r.s + 0.7, LIA); o.webK = (o.webK || 0) + (clamp(Math.atan((LIA.h - h0) / 0.7), -0.9, 0.9) * 0.75 - (o.webK || 0)) * Math.min(1, dt * 14); } else if (o.webK) o.webK = Math.abs(o.webK) < 0.01 ? 0 : o.webK * Math.exp(-dt * 7);
    const rk = reusNu(r) ? 1 : 0; if (rk || o.reusK > 0.002) { o.reusK = (o.reusK || 0) + (rk - (o.reusK || 0)) * Math.min(1, dt * 5); o.root.scale.setScalar(RS * (W.schaal || 1) * (1 + (WENS.schaal - 1) * o.reusK)); }   // Wonderlamp: een wens lang ben je een reus
    if (o.kmat) { const w = o.kmat.userData.wind; w.value += (clamp(r.v / 32, 0, 1) + (r.air ? 0.25 : 0) + (r.boosting ? 0.2 : 0) - w.value) * k; }   // kerstpak: de baard wappert harder met de snelheid
    o.lean += (clamp(-r.vd * 0.045, -0.35, 0.35) - o.lean) * k;
    // diepsneeuw: op de grond zakt de slee een handbreed in de poeder (de glijders verdwijnen erin)
    o.sink = (o.sink || 0) + ((W.free && r.path === 0 && !r.air && r.mode === 'race' ? 0.17 : 0) - (o.sink || 0)) * k;
    o.root.position.set(x, yb + r.h - o.sink, z);
    if (r.remote && !r.bot && r.name) {   // enkel echte spelers dragen een naam (22 dec, Andy: één computerspeler met een naam was vreemd)
      if (o.tagName !== r.name) nameTag(o, r.name);
      const dist = camera.position.distanceTo(o.root.position), k2 = clamp(dist / 16, 0.3, 6), zicht = borden ? clamp((dist - 3.5) / 2, 0, 1) : 0;   // even groot op je scherm, dichtbij en ver weg; vlak voor de camera vervaagt het, anders vult het je hele beeld
      o.tag.visible = zicht > 0.02; o.tag.material.opacity = zicht; o.tag.position.set(x, yb + r.h + 2 + k2 * 0.62, z); o.tag.scale.set(4 * k2, 1 * k2, 1);
    }
    o.root.rotation.order = 'YXZ';
    const sp = W.free && r.air && r.spin ? r.spin : 0;   // free ride: zoveel draaien als je duim vasthoudt, al in toeren
    // trick op een piste (trucs.js): de sim zegt dat er een loopt, het beeld speelt de trick die deze speler koos. Computersleeën doen er op een grote sprong soms ook een.
    const zw = T.grav * (W.grav || 1) * (r.zweef ? T.veerGrav : 1); if (!r.air) o.botT = ''; else if (r.ai && !o.wasAir && !W.free) o.botT = botTruc(r, zw);
    const tr = !W.free && !o.baas && trucKlok(o, r, dt, zw, r.air && (r.spin > 0 || !!o.botT), o.botT || r.truc);
    if (tr) TB.vul(o.tid, o.tu); else if (o.trWas) TB.recht(o); o.trWas = tr;
    const grab = W.free && r.air && (r.grab || (r.remote && r.footL && r.footR));   // free ride: twee duimen = grab, de neus van de slee omhoog
    o.grabK = (o.grabK || 0) + ((grab ? 1 : 0) - (o.grabK || 0)) * Math.min(1, dt * 14);
    o.root.rotation.y = -F.th - o.yaw + sp * Math.PI * 2;
    o.root.rotation.x = r.kanon && r.wvy != null ? clamp(Math.atan2(r.wvy, Math.max(4, r.v)), -0.8, 1.1) * 0.75 : -Math.atan(F.sl) + (r.air ? clamp(-r.vh * 0.03, -0.3, 0.3) : 0) + o.grabK * 0.45 + o.lia + (o.webK || 0);   // kanon: de slee volgt de boog (neus omhoog, dan omlaag), niet de klim eronder
    const pg = W.pipes && r.path === 0 && !r.air ? (pipeH(W, r.s, r.d + 0.3) - pipeH(W, r.s, r.d - 0.3)) / 0.6 : 0;   // halfpipe: op de wand ligt de slee schuin
    o.root.rotation.z = (r.rol || 0) * Math.PI * 2 + o.lean + (r.wob > 0 ? Math.sin(r.time * 22) * 0.28 : 0) + Math.atan(F.bk || 0) + Math.atan(pg) - o.liaZ;
    if (tr) TB.root(o);
    const gr = r.mode === 'greep'; o.gu = gr ? (o.gu || 0) + dt : 0;
    if (gr) {   // Laatste Slee: hij slingert onder de grijper (grijper3d.js), en wie erin hangt, spartelt
      const u = o.gu, zw = Math.sin(u * 2.7) * (0.13 + 0.42 * Math.exp(-u * 0.7)), kn = 0.1 + Math.sin(u * 2.1) * 0.34 * Math.exp(-u * 0.5); o.root.rotation.z = zw; o.root.rotation.x = kn; o.root.rotation.y = -F.th + (r === pbMe ? 0 : Math.max(0, u - 0.8) * 1.3);
      o.root.position.x += Math.cos(F.th) * Math.sin(zw) * 3.3; o.root.position.z += Math.sin(F.th) * Math.sin(zw) * 3.3; o.root.position.y += (1 - Math.cos(zw)) * 3.3;
    }
    if (o.bals) {   // ballonnengevecht: zoveel ballonnen als de slee heeft; wie er een verliest, ziet hem knallen
      const n = r.out > 0 ? 0 : Math.max(0, Math.min(BALLON.MAX, r.bal ?? BALLON.N));
      if (n < o.balN && near) for (let i = n; i < o.balN; i++) { o.bals[i].userData.top.getWorldPosition(balW); for (let k = 0; k < 14; k++) spray(balW.x, balW.y, balW.z, (Math.random() - 0.5) * 7, (Math.random() - 0.2) * 6, (Math.random() - 0.5) * 7, 0); spray(balW.x, balW.y, balW.z, 0, 0.5, 0, 2, 0.8); }
      o.balN = n; o.bals.forEach((g, i) => { g.visible = i < n; if (i < n) g.rotation.z = Math.sin(r.time * 1.7 + i * 1.3) * 0.08; });
    }
    o.shield.visible = !!r.shield && r.mode !== 'done' && !(r.shieldT > 0 && r.shieldT < 2 && Math.sin(r.time * 18) < 0);   // de laatste 2 s knippert het schild: het is bijna op if (o.shield.visible) o.shield.scale.setScalar(1 + Math.sin(r.time * 6) * 0.04);
    bfx.slee(o, r, F, x, y + r.h, z, dt, near);
    // Gouden spoor (17 dec): wie alle free ride-doelen ooit haalde, laat twee lijntjes van gouden glinsters achter in het spoor van zijn glijders.
    // Dezelfde deeltjes als de boost (al klaargezet door warm()): er komt geen nieuwe shader bij.
    if (r.spoorVorm && near && r.mode === 'race' && r.v > 5) spoorV.slee(o, r.spoorVorm, x, yb + r.h, z, cx, sx, sx, -cx, r.v, r.air && r.wvy != null ? r.wvy : -F.sl * r.v, dt);   // hartjes, badeendjes, planeten (spoor3d.js)
    if (r.goudSpoor && near && r.mode === 'race' && !r.air && r.v > 4) {
      // Je ziet alleen de vijf meter tussen de slee en de camera: daar ligt om de 30 cm een gouden stip in elk glijderspoor (±40 deeltjes, hoe snel je ook gaat).
      const bx = sx, bz = -cx, ry = yb + r.h + 0.1, life = clamp(6 / r.v, 0.2, 0.6);
      o.gs = (o.gs || 0) + r.v * dt / 0.3;
      for (let k = 0; o.gs >= 1 && k < 6; k++, o.gs -= 1) for (const sd of [-1, 1]) { const back = 0.45 + k * 0.3; glow(x - bx * back + cx * sd * 0.34, ry + back * F.sl, z - bz * back + sx * sd * 0.34, 0, 0.05, 0, life, 0.15, 0.1, r.spoorKl ? r.spoorKl[(o.sk = (o.sk || 0) + 1) % r.spoorKl.length] : sd > 0 ? 0xffc82e : 0xffb300, 1, 1, 0, 0.36 / r.v); }   // bergop ligt de sneeuw hoger: F.sl
      if (o.gs > 6) o.gs = 0;
      // en glinsters die een eindje met de slee meevliegen
      if (Math.random() < dt * 13) glow(x - bx + cx * rnd(0.5), ry + F.sl + 0.1 + Math.random() * 0.25, z - bz + sx * rnd(0.5), bx * r.v * 0.9 + rnd(0.6), 0.3 + Math.random() * 0.8, bz * r.v * 0.9 + rnd(0.6), 0.4 + Math.random() * 0.2, 0.08, 0.03, r.spoorKl ? r.spoorKl[0] : 0xffc82e, 1, 1, 1.2);
    }
    // zachte vlek onder de slee waar de echte schaduw niet komt (ver weg, of als schaduwen uit staan)
    const dcam = Math.hypot(x - camera.position.x, z - camera.position.z);
    o.shadow.visible = (!shadowsOn || dcam > 55) && !(r.mode === 'crash' && (r.crashCause === 'afgrond' || r.crashCause === 'ravijn'));
    if (o.shadow.visible) { o.shadow.position.set(x, y + 0.05, z); o.shadow.scale.setScalar((o.baas ? 1.8 : 1) / (1 + Math.max(0, r.h - rel) * 0.5)); }
    // voeten: de houding wisselt; sneeuw spuit op waar een voet sleept
    const down = [r.footL && !r.air, r.footR && !r.air];
    if (o.pose) {
      // crash als lappenpop: in de lucht wisselen vier houdingen elkaar snel af (armen en benen zwaaien), in de sneeuw trappelen de benen
      let want = (lq || juich) && o.pose.H ? 'H' : (down[0] && down[1]) || r.braking ? 'B' : down[0] ? 'L' : down[1] ? 'R' : 'S';
      if (r.mode === 'crash') {
        const u = r.crashT / (r.crashDur || 2), fall = r.crashCause === 'afgrond' || r.crashCause === 'ravijn';
        if (r.hitch) want = 'S'; else if (rolt(r, W)) want = o.pose.X ? CRASH[Math.floor(r.crashT / 0.13) % 4] : 'S'; else if (r.lost && o.pose.X) want = r.lost.t < 0.4 ? CRASH[Math.floor(r.crashT / 0.11) % 4] : LIEPOSE[Math.floor(r.crashT / 0.19) % 4]; else
        want = !o.pose.X ? 'S' : fall || u < 0.5 ? CRASH[Math.floor(r.crashT / 0.11) % 4] : u < 0.84 ? LIEPOSE[Math.floor(r.crashT / 0.19) % 4] : 'S';
      }
      if (gr) { const u = o.gu; want = !o.pose.X ? 'S' : r === pbMe && u > 2.6 ? (o.pose.H ? 'H' : 'S') : CRASH[Math.floor(u / (u < 1.6 ? 0.12 : 0.22)) % 4]; }
      if (tr && o.pose[TB.T.pose]) want = TB.T.pose;
      if (want !== o.poseNow) { for (const key in o.pose) o.pose[key].visible = key === want; o.poseNow = want; }
      for (const m of o.ropes) m.visible = r.mode !== 'crash' && !o.geenTouw && want !== 'H' && !(tr && TB.T.pose);
    }
    // sneeuw: brokjes en poeder waar een voet sleept (meer bij remmen en powerslide), een pluim achter een snelle slee,
    // een wolk bij de landing en een grote bij een crash
    const fwx = sx, fwz = -cx, dtk = dt * puffMul;
    if (near && r.mode === 'race' && !r.air && r.v > 3) {
      const hard = r.braking ? 1 : r.sliding ? 0.2 : 0;   // voetslip: de gekleurde golf komt uit boostfx.js, het gewone poeder houdt zich in
      [-1, 1].forEach((sd, i) => {
        if (!down[i]) return;
        const fx = x + cx * sd * 0.8 + sx * 0.5, fz = z + sx * sd * 0.8 - cx * 0.5, out = r.sliding ? (sd === -r.slideDir ? 1.6 : 0.5) : 1;
        if (Math.random() < dt * (r.sliding ? 90 : 60) * (W.free ? 0.35 : 1)) spray(fx, y + 0.15, fz, cx * sd * (1.5 + Math.random() * 2) * out + fwx * r.v * 0.25, 1.5 + Math.random() * 2.5, sx * sd * (1.5 + Math.random() * 2) * out + fwz * r.v * 0.25);
        if (Math.random() < dtk * (14 + hard * 40 + r.v * 0.6)) spray(fx + rnd(0.3), y + 0.25, fz + rnd(0.3), cx * sd * (1 + Math.random() * 2.2) * out + fwx * r.v * 0.35, 0.8 + Math.random() * 1.6, sx * sd * (1 + Math.random() * 2.2) * out + fwz * r.v * 0.35, 1, (0.8 + hard * (GOUD ? 0.45 : 0.9) + r.v * 0.012) * (W.free ? 0.6 : 1), W.free ? 0.5 : GOUD ? 0.55 : 1);
      });
      if (W.free && r.path === 0 && r.v > 4) {   // diepsneeuw: de slee ploegt erdoor. Links en rechts stuift een lage waaier van korrels op, het meest aan de kant waar je naartoe schuift
        const sp = clamp(r.v / 22, 0.3, 1.6);
        for (const sd of [-1, 1]) {
          const push = clamp(sd * r.vd / 5, -0.6, 2), rate = dtk * (30 + r.v * 3) * (1 + Math.max(0, push)) * (r.sliding || r.braking ? 1.6 : 1);
          for (let n = Math.floor(rate) + (Math.random() < rate % 1 ? 1 : 0); n > 0; n--) {
            // twee pluimen naast de slee: de korrels vliegen bijna even snel mee, een eindje opzij en omhoog, en vallen een meter verder terug
            const al = 0.55 - Math.random() * 0.9, out = (0.7 + Math.random() * 2.0) * (1 + Math.max(0, push) * 0.9) * (0.6 + sp * 0.5), fw = r.v * (0.84 + Math.random() * 0.12);
            spray(x + cx * sd * 0.46 + fwx * al, y + 0.03 + Math.random() * 0.08, z + sx * sd * 0.46 + fwz * al, cx * (sd * out + r.vd * 0.8) + fwx * fw, (0.9 + Math.random() * 1.6) * (0.75 + sp * 0.2), sx * (sd * out + r.vd * 0.8) + fwz * fw, 2, 0.62 + sp * 0.14 + Math.random() * 0.2, 1, 1.15);
          }
          // schuim langs de glijder: waar de slee de sneeuw raakt kolkt het wit op (je ziet de glijder er niet meer in staan)
          for (let n = Math.random() < dtk * 55 ? 2 : 0; n > 0; n--) { const al = 0.75 - Math.random() * 1.3; spray(x + cx * sd * (0.4 + Math.random() * 0.12) + fwx * al, y + 0.02 + Math.random() * 0.06, z + sx * sd * (0.4 + Math.random() * 0.12) + fwz * al, cx * (sd * (0.2 + Math.random() * 0.6) + r.vd) + fwx * r.v * 0.96, 0.25 + Math.random() * 0.5, sx * (sd * (0.2 + Math.random() * 0.6) + r.vd) + fwz * r.v * 0.96, 2, 0.42, 1, 0.5); }
          // fijn stuifsel dat laag in het spoor blijft hangen
          if (Math.random() < dtk * (4 + r.v * 0.4)) spray(x + cx * sd * 0.5 - fwx * 0.9, y + 0.1, z + sx * sd * 0.5 - fwz * 0.9, cx * sd * (0.6 + Math.random() * 1.2) + fwx * r.v * 0.5, 0.2 + Math.random() * 0.5, sx * sd * (0.6 + Math.random() * 1.2) + fwz * r.v * 0.5, 1, 0.4 + sp * 0.2, 0.3);
        }
      }
      if (r.hoop) {   // door een sneeuwhoop: een golf poeder links en rechts, en een wolk op de kop
        if (o.hoop !== r.hoop) burst(x + fwx * 0.6, y, z + fwz * 0.6, r.hoop.wal ? 6 : 16, 3.4, 1.05, fwx * r.v * 0.55, fwz * r.v * 0.55);
        for (const sd of [-1, 1]) if (Math.random() < dtk * 60) spray(x + cx * sd * 0.5 + fwx * 0.4, y + 0.25, z + sx * sd * 0.5 + fwz * 0.4, cx * sd * (1.5 + Math.random() * 2.5) + fwx * r.v * 0.7, 1.4 + Math.random() * 2, sx * sd * (1.5 + Math.random() * 2.5) + fwz * r.v * 0.7, 1, 0.75);
      }
      o.hoop = r.hoop;
      if (r.v > 16 && Math.random() < dtk * (r.v - 14) * 0.9) {   // pluim achter de slee
        const bx = x - fwx * 1.2 + rnd(0.5) * cx, bz = z - fwz * 1.2 + rnd(0.5) * sx;
        spray(bx, y + 0.2, bz, fwx * r.v * 0.45 + rnd(1.2), 0.5 + Math.random() * 1.2, fwz * r.v * 0.45 + rnd(1.2), 1, (0.55 + r.v * 0.015) * (W.free ? 0.6 : 1), W.free ? 0.35 : 1);
      }
    }
    if (o.isPlayer && o.wasAir && !r.air && r.mode === 'race') camKick = Math.max(camKick, clamp(-o.vhAir * 0.035, 0.08, 0.4));   // landing: korte schok in het beeld
    if (o.isPlayer && r.mode === 'crash' && o.wasMode !== 'crash') camKick = 0.45;
    if (r.mode === 'crash' && o.wasMode !== 'crash') { o.crashV = r.v; o.ragHit = 0; o.ragZ = 0; }
    if (near && o.wasAir && !r.air && r.mode === 'race') burst(x, y, z, 10 + clamp(-o.vhAir * 1.5, 0, 14), 2.5 + clamp(-o.vhAir * 0.2, 0, 3), 1.1, fwx * r.v * 0.4, fwz * r.v * 0.4);
    if (near && r.mode === 'crash' && r.crashCause !== 'afgrond' && r.crashCause !== 'ravijn') {   // crash: een grote wolk, en zolang het kind tuimelt blijft het stuiven
      // lappenpop: een kleinere wolk die bij de slee blijft hangen, anders verdwijnt het vliegende kind in het wit
      if (o.wasMode !== 'crash') { if (o.pose && o.pose.X) burst(x + fwx * 0.5, y, z + fwz * 0.5, 12, 3.4, 0.95, fwx * (r.v * 0.25 + 1), fwz * (r.v * 0.25 + 1)); else burst(x + fwx * 1.5, y, z + fwz * 1.5, 18, 4.5, 1.6, fwx * (r.v * 0.6 + 2), fwz * (r.v * 0.6 + 2)); }
      else if (o.pose && o.pose.X) {   // lappenpop: een wolk bij elke stuiter, en stuiven zolang het kind door de sneeuw schuift
        const u = r.crashT / (r.crashDur || 2), hit = u >= 0.5 ? 3 : u >= 0.41 ? 2 : u >= 0.26 ? 1 : 0, kx = x + fwx * o.ragZ, kz = z + fwz * o.ragZ;
        if (hit > o.ragHit) { o.ragHit = hit; burst(kx, y, kz, [0, 11, 7, 5][hit], [0, 3.6, 2.8, 2.2][hit], [0, 1, 0.85, 0.75][hit], fwx * 3, fwz * 3); }
        if (u > 0.5 && u < 0.8 && Math.random() < dtk * 26) spray(kx + rnd(0.5), y + 0.25, kz + rnd(0.5), fwx * 2 + rnd(1.2), 0.5 + Math.random() * 1.2, fwz * 2 + rnd(1.2), 1, 1);
      }
      else if (r.crashT < 1.2 && Math.random() < dtk * 34) { const k = clamp(r.crashT / 1.5, 0, 1) * 1.7 * RS; spray(x + fwx * k + rnd(0.5), y + 0.3, z + fwz * k + rnd(0.5), fwx * r.v * 0.5 + rnd(1.5), 0.6 + Math.random() * 1.5, fwz * r.v * 0.5 + rnd(1.5), 1, 1.2); }
    }
    if (r.air) o.vhAir = Math.min(o.vhAir || 0, r.vh || 0); else o.vhAir = 0;
    o.wasAir = r.air; o.wasMode = r.mode;
    // crash: figuur tuimelt van de slee, slee glijdt door
    const f = o.fig;
    o.sled.position.x = 0; o.sled.position.z = 0; if (o.noSled) { o.sled.visible = true; o.noSled = false; }
    if (r.mode === 'crash' && r.hitch) {   // achterop: het kind zit laag achter op de slee voor hem, zijn eigen slee is even weg
      f.position.set(0, 0.2, 0.15); f.rotation.set(0.12, 0, Math.sin(r.crashT * 11) * 0.05); o.sled.visible = false; o.noSled = true; o.ragBack = 1; if (o.ragP) o.ragP.set(0, 0.2, 0);
    } else if (r.mode === 'crash' && r.lost && o.pose && o.pose.X) {
      // Slee kwijt (20 dec): het kind tuimelt van de slee en glijdt plat op zijn buik; de slee glijdt los voor hem uit (r.lost uit de sim) tot hij ze pakt.
      const lo = r.lost, seat = o.seat, LIE = 0.15, q = clamp(lo.t / 0.4, 0, 1), e = Math.sin(q * Math.PI / 2);
      f.position.set(seat.x, lerp(0.06 + seat.y, LIE, q) + 4 * 0.5 * q * (1 - q), seat.z);
      f.rotation.set(-(Math.PI / 2 + Math.PI * 2) * e, 0, q < 1 ? r.crashDir * 0.5 * Math.sin(q * Math.PI) : Math.sin(r.crashT * 13) * 0.07 - clamp(r.vd / 5.5, -1, 1) * 0.28);
      o.sled.position.x = (lo.x - r.d) / RS; o.sled.position.z = -lo.gap / RS;
      o.sled.rotation.y = Math.sin(r.crashT * 7) * 0.35 * (0.4 + 0.6 * (1 - q));
      o.ragBack = 1; o.ragP.set(0, LIE, 0); o.ragZ = 0;
    } else if (rolt(r, W)) {   // door de lawine gepakt: het kind rolt mee in een sneeuwbal (lawine3d.js), met zijn slee nog onder zich
      const a = rolhoek(r.crashT), h = -0.95; o.root.position.set(x - fwx * -h * Math.sin(a), y + ROLHOOG + hopje(r.crashT) + h * Math.cos(a), z - fwz * -h * Math.sin(a)); o.root.rotation.x = -a; o.root.rotation.z = 0;
      f.position.set(o.seat ? o.seat.x : 0, 0.06 + (o.seat ? o.seat.y : 0), o.seat ? o.seat.z : 0); f.rotation.set(0, 0, 0); o.ragBack = 1;
    } else if (r.mode === 'crash' && (r.crashCause === 'afgrond' || r.crashCause === 'ravijn')) {
      o.root.position.y -= Math.min(70, r.crashT * r.crashT * 10); o.root.rotation.x += r.crashT * 2.2; o.root.rotation.z += r.crashDir * -r.crashT * 1.5;
      if (o.pose && o.pose.X) {   // het kind komt los van de slee en spartelt
        const k = Math.min(1, r.crashT * 1.4);
        f.position.set(o.seat.x + r.crashDir * 0.5 * k, 0.06 + o.seat.y + 1.1 * k, o.seat.z - 0.4 * k); f.rotation.set(-r.crashT * 3.1, 0, r.crashDir * r.crashT * 1.3);
      } else { f.position.set(0, 0.06, 0); f.rotation.set(0, 0, 0); }
    } else if (r.mode === 'crash' && o.pose && o.pose.X) {
      // Lappenpop (16 dec): het kind vliegt over de voorkant van de slee, tuimelt, stuitert drie keer en blijft op zijn buik in de sneeuw liggen.
      // De slee glijdt door tot bij het kind, dat er weer op springt. Alles hangt af van de tijd in de crash (u = 0..1): geen eigen natuurkunde,
      // dus op elk toestel en online ziet het er hetzelfde uit. Maten in het frame van de slee (1 = 1,6 m in de wereld).
      const u = clamp(r.crashT / (r.crashDur || 2), 0, 1), v0 = o.crashV || 15, seat = o.seat, LIE = 0.15;
      const A = clamp(v0 * 0.14, 1.6, 3.4), H = clamp(v0 * 0.038, 0.6, 1.2), turns = v0 > 18 ? 2 : 1, side = r.crashDir * -0.5, flat = -(Math.PI / 2 + turns * Math.PI * 2);
      if (u < 0.5) {
        const fl = u / 0.5, e = Math.sin(fl * Math.PI / 2), arc = (a, b, h) => { const q = (u - a) / (b - a); return 4 * h * q * (1 - q); };
        const up = u < 0.26 ? arc(0, 0.26, H) : u < 0.41 ? arc(0.26, 0.41, H * 0.35) : arc(0.41, 0.5, H * 0.12);
        f.position.set(seat.x + side * e, lerp(0.06 + seat.y, LIE, fl) + up, seat.z - A * e);
        f.rotation.set(flat * e, r.crashDir * 0.7 * Math.sin(fl * Math.PI), r.crashDir * 0.5 * Math.sin(fl * Math.PI * 2));
        o.ragZ = A * e * RS;
      } else if (u < 0.84) {   // op zijn buik, de slee komt aangegleden
        const q = (u - 0.5) / 0.34, zz = lerp(A, 0.55, q);
        f.position.set(seat.x + side * (1 - q * 0.6), LIE, seat.z - zz); f.rotation.set(-Math.PI / 2, 0, Math.sin(r.crashT * 13) * 0.08);
        o.ragZ = zz * RS;
      } else {   // terug op de slee: een sprongetje, in zithouding
        const q = (u - 0.84) / 0.16, e = q * q * (3 - 2 * q);
        f.position.set(side * 0.4 * (1 - e), lerp(LIE, 0.06, e) + 4 * 0.3 * q * (1 - q), -0.55 * (1 - e)); f.rotation.set(-0.5 * (1 - e), 0, 0);
        o.ragZ = 0;
      }
      o.sled.rotation.y = Math.sin(r.crashT * 9) * 0.5 * (1 - Math.min(1, u * 2));
      o.ragBack = u < 0.84 ? 1 : 0; if (o.ragBack) o.ragP.set(f.position.x - seat.x, f.position.y, f.position.z - seat.z);
    } else if (r.mode === 'crash') {
      const t = clamp(r.crashT / 1.5, 0, 1), back = clamp((r.crashT - 1.5) / 0.4, 0, 1);
      const hop = Math.abs(Math.sin(t * Math.PI * 2.5)) * (1 - t) * 1.9;
      f.position.set(r.crashDir * -1.3 * Math.sin(t * Math.PI / 2) * (1 - back), 0.06 + hop + 0.4 * Math.sin(t * Math.PI) * (1 - back), -1.7 * t * (1 - back));
      f.rotation.set(-t * Math.PI * 4 * (1 - back), 0, r.crashDir * t * Math.PI * 2 * (1 - back));
      o.sled.rotation.y = Math.sin(r.crashT * 9) * 0.5 * (1 - t);
    } else if (o.ragBack > 0) {
      // De crash is vroeger voorbij dan de animatie (een andere speler met een crashhelm: zijn toestel stuurt de duur niet mee): in een sprongetje terug op de slee.
      o.ragBack = Math.max(0, o.ragBack - dt / 0.28); const q = 1 - o.ragBack, e = q * q * (3 - 2 * q);
      f.position.set(o.ragP.x * (1 - e), lerp(o.ragP.y, 0.06, e) + 4 * 0.3 * q * (1 - q), o.ragP.z * (1 - e)); f.rotation.set(-0.5 * (1 - e), 0, 0); o.sled.rotation.y = 0;
    } else {
      f.position.set(0, 0.06, 0); f.rotation.set(r.braking ? 0.09 : 0, 0, 0); o.sled.rotation.y = 0;
      if (tr) TB.delen(o);
    }
    const pbc = pbStep(r, o, dt, near, pbMe);   // de pistebeheerder na een val: neemt de slee over zolang hij hem naar boven trekt
    o.root.visible = o.baas || !(r.inv > 0 && !(r.star > 0) && !(r.vuur > 0) && !meerollen(r, W) && Math.floor(r.inv * 12) % 2 === 0);   // knipperen na een crash, niet met een ster
    if (o.isPlayer || (r.remote && !r.bot)) trailStep(o, r, x, y, z, fwx, fwz);
    if (pbc && pbc.b > 0) {   // de camera schuift tijdens de val al naar de plek waar je weer verder rijdt: geen knip in het beeld
      const b = pbc.b, E = pbc.E; let dth = E.th - F.th; dth -= Math.round(dth / (Math.PI * 2)) * Math.PI * 2;
      return { x: lerp(x, E.x, b), y: lerp(yb, E.y, b), z: lerp(z, E.z, b), th: F.th + dth * b, sl: lerp(F.sl, E.sl, b), rel };
    }
    return { x, y: yb, z, th: F.th, sl: F.sl, rel, bk: F.bk };
  }

  yield;
  // ---------- pistebeheerder (17 dec 2026, beheerder.js) ----------
  // Een mopperende man op een sneeuwscooter haalt je slee na een val boven en trekt hem aan een touw terug naar waar je verder rijdt.
  // Alleen beeld, binnen de tijd die een val al duurde. Twee exemplaren, allebei al in de scène voor de start (warm() zet hun shaders klaar);
  // hun stoffen zijn altijd doorzichtig, zodat ze kunnen opkomen, wegvagen en vlak voor de camera vervagen zonder van shader te wisselen.
  const PBN = 2, pbPool = [], pbHook = { snd: null }, PF = {}, PBC = {}, PBV = new THREE.Vector3(), PBV2 = new THREE.Vector3();
  let pbFrame = 0, pbPending = null, pbMe = null, camOver = null, inMenu = false, schuif = -1, schuifNu = 0;
  const PB_ROPE = new THREE.CylinderGeometry(0.035, 0.035, 1, 6, 1, true); PB_ROPE.rotateX(Math.PI / 2); PB_ROPE.translate(0, 0, 0.5);
  const PB_HITCH = new THREE.Vector3(0, 0.345, 1.67), PB_BACK = new THREE.Vector3(0, 0.7, 1.16), SLEE_NEUS = new THREE.Vector3(0, 0.3, -0.92);
  function pbBuild(gltf, kid, mask, kidBase) {
    const B = prepareBeheerder(gltf, MAXA), baked = bakeBeheerder(kid, B);
    const see = (m) => { const c = m.clone(); c.transparent = true; c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; return c; };
    const body0 = lookMaterial2(kidBase, PB_LOOK, mask, KREF), sco0 = gearMat(B.mat, '#ffffff'), rope0 = new THREE.MeshStandardMaterial({ color: 0x1e1e22, roughness: 0.85 });
    for (let i = 0; i < PBN; i++) {
      const g = new THREE.Group(); g.scale.setScalar(RS); g.rotation.order = 'YXZ'; g.visible = false;
      const bm = see(body0), sm = see(sco0), rm = see(rope0), mk = (geo, m) => { const x = new THREE.Mesh(geo, m); x.castShadow = true; x.receiveShadow = true; g.add(x); return x; };
      mk(B.geo.scooter, sm); const pose = {}, kop = {};
      for (const k in baked.lijf) { pose[k] = mk(baked.lijf[k], bm); pose[k].visible = k === 'rij'; kop[k] = baked.kop[k] ? mk(baked.kop[k], sm) : null; if (kop[k]) kop[k].visible = k === 'rij'; }
      const rope = new THREE.Mesh(PB_ROPE, rm); rope.castShadow = true; rope.visible = false;
      scene.add(g, rope); pbPool.push({ g, pose, kop, rope, mats: [bm, sm, rm], owner: null, seen: 0, now: 'rij' });
    }
  }
  function pbFree(inst) { if (inst.owner) inst.owner.pb = null; inst.owner = null; inst.g.visible = false; inst.rope.visible = false; }
  // waar de slee straks weer rijdt (zoals sim.js het aan het einde van de val beslist), met de richtingen daar
  function pbTarget(r) {
    const P = W.paths[r.path]; P.at(r.s, PF);
    const m = Math.min(2.2, (PF.wr - PF.wl) * 0.3), d = clamp(r.d, PF.wl + m, PF.wr - m); let s = r.s;
    if (r.crashCause === 'ravijn') for (const g of W.gaps || []) if (g.path === r.path && r.s > g.s0 - 12 && r.s < g.s1 + 3) s = g.s1 + 4;
    if (s !== r.s) P.at(s, PF);
    const c = Math.cos(PF.th), sn = Math.sin(PF.th);
    return { x: PF.x + c * d, y: PF.y + bankY(PF, d), z: PF.z + sn * d, fx: sn, fz: -c, lx: c, lz: sn, sl: PF.sl, th: PF.th, d, mid: (PF.wl + PF.wr) / 2 };
  }
  // een punt van de weg (a vooruit, l opzij, h omhoog t.o.v. E) in de wereld zetten, met de richting erbij
  function pbPut(E, q, obj) {
    obj.position.set(E.x + E.fx * q.a + E.lx * q.l, E.y - E.sl * q.a + q.h, E.z + E.fz * q.a + E.lz * q.l);
    const dx = E.fx * q.ta + E.lx * q.tl, dz = E.fz * q.ta + E.lz * q.tl, hz = Math.hypot(dx, dz) || 1;
    obj.rotation.order = 'YXZ'; obj.rotation.set(Math.atan2(q.th - E.sl * q.ta, hz), -Math.atan2(dx, -dz), 0);
  }
  function pbStep(r, o, dt, near, me) {
    const fall = isFall(r); let st = o.pb;
    if (!st && pbPool.length && pbWanted(r) && (o.isPlayer || (near && me && pbSeen(r, me))) && r.crashT / fallDur(r) < PB.IN) {
      let inst = pbPool.find((p) => !p.owner);
      if (!inst && o.isPlayer) { inst = pbPool.find((p) => !p.owner.isPlayer); if (inst) pbFree(inst); }   // je eigen slee gaat voor
      if (inst) { o.pbN = (o.pbN || 0) + 1; st = o.pb = { inst, v: pbVariant(r.id, o.pbN), kind: r.crashCause, side: r.crashDir || 1, w: null, uWas: -1, E: null }; inst.owner = o; }
    }
    if (!st) return null;
    const inst = st.inst;
    if (st.w == null && !fall) st.w = 0; else if (st.w != null) { if (fall) { pbFree(inst); return null; } st.w += dt; }
    if ((st.w != null && st.w > PB.WEG) || (st.w == null && !pbWanted(r))) { pbFree(inst); return null; }
    inst.seen = pbFrame;
    let u = 1; if (st.w == null) { st.E = pbTarget(r); u = clamp(r.crashT / fallDur(r), 0, 1); }
    const E = st.E, w = st.w; if (!E) { pbFree(inst); return null; }
    const act = pbAct(st.v, u, w, st.uWas), C = pbCurve(st.kind, st.side), sg = pbSigma(C.L, u, w); st.uWas = u;
    if (act.snd && o.isPlayer && pbHook.snd) pbHook.snd(act.snd);
    const on = w != null || u >= PB.IN, b = w == null ? smooth01((u - 0.3) / 0.3) : 0;   // na het terugzetten volgt de camera gewoon de slee weer
    if (!on) { inst.g.visible = inst.rope.visible = false; return { E, b }; }
    // de scooter: op de weg, na het terugzetten rijdt hij door en draait weg naar de rand
    C.at(sg.scooter, PBC);
    if (w != null) { const vs = st.kind === 'afgrond' ? st.side : Math.sign(E.d - E.mid) || 1; PBC.l += vs * pbVeer(w); PBC.tl = vs * 14 * w / (T.respawnV + 16 * w); const n = Math.hypot(PBC.ta, PBC.tl); PBC.ta /= n; PBC.tl /= n; }
    pbPut(E, PBC, inst.g); inst.g.updateMatrixWorld(true);
    if (act.pose !== inst.now && inst.pose[act.pose]) { for (const k in inst.pose) { inst.pose[k].visible = k === act.pose; if (inst.kop[k]) inst.kop[k].visible = k === act.pose; } inst.now = act.pose; }
    camera.getWorldDirection(CF); const depth = CD.subVectors(inst.g.position, camera.position).dot(CF), t = clamp((depth - 2.5) / 3.5, 0, 1);
    const a = pbAlpha(u, w) * (0.22 + 0.78 * t * t * (3 - 2 * t));
    inst.g.visible = a > 0.01; for (const m of inst.mats) m.opacity = a;
    if (w != null) { inst.rope.visible = false; return { E, b }; }
    // de slee hangt aan het touw: zijn plaats komt nu van de weg, niet meer van de val
    C.at(sg.slee, PBC); pbPut(E, PBC, o.root); o.root.updateMatrixWorld(true);
    if (o.ropes) for (const m of o.ropes) m.visible = !o.geenTouw;
    o.sled.rotation.y = 0;
    const f = o.fig;
    if (o.pose && o.seat) {
      let want = 'S';
      if (act.kind === 'slee') { f.position.set(0, 0.06, 0); f.rotation.set(0, 0, 0); }
      else {
        // het kind achter hem op de scooter (benen opzij), of in de lucht van de scooter naar de slee
        o.root.worldToLocal(inst.g.localToWorld(PBV.copy(PB_BACK))).sub(o.seat);
        if (act.kind === 'scooter') { f.position.copy(PBV); f.rotation.set(0, 0, 0); want = 'B'; }
        else {
          const q = act.q, e = q * q * (3 - 2 * q); PBV2.set(0, 0.06, 0);
          f.position.lerpVectors(PBV, PBV2, e); f.position.y += 4 * 1.1 * q * (1 - q); f.rotation.set(-q * Math.PI * 2, 0, 0);
          want = q < 0.92 ? CRASH[Math.floor(r.crashT / 0.11) % 4] : 'S';
        }
      }
      if (want !== o.poseNow && o.pose[want]) { for (const key in o.pose) o.pose[key].visible = key === want; o.poseNow = want; }
    }
    // het touw: van de trekhaak van de scooter naar de neus van de slee
    if (act.kind !== 'vlucht' || act.q < 1) {
      inst.g.localToWorld(PBV.copy(PB_HITCH)); o.root.localToWorld(PBV2.copy(SLEE_NEUS));
      inst.rope.position.copy(PBV); inst.rope.lookAt(PBV2); inst.rope.scale.set(1, 1, PBV.distanceTo(PBV2)); inst.rope.visible = inst.g.visible;
      for (const m of [inst.mats[2]]) m.opacity = a;
    }
    return { E, b };
  }

  const LIEPOSE = ['Y', 'Z', 'Y', 'W'];   // languit in de sneeuw, om beurten een been omhoog
  yield;
  // ---------- sleeën vlak voor de camera (tussen camera en speler) worden doorzichtig, zodat ze het beeld niet vullen ----------
  const CF = new THREE.Vector3(), CD = new THREE.Vector3();
  function ghostList(o) { // per slee eigen kopieën van de materialen; de gewone blijven gedeeld
    if (o.ghosts && o.ghosts.length) return o.ghosts;
    o.ghosts = [];
    for (const part of [o.sled, o.fig]) part.traverse((m) => {
      if (!m.isMesh || m.userData.fx) return;
      const g = m.material.clone(); g.transparent = true; g.onBeforeCompile = m.material.onBeforeCompile; g.customProgramCacheKey = m.material.customProgramCacheKey;
      o.ghosts.push([m, m.material, g]);
    });
    return o.ghosts;
  }
  function fadeNear(r) {
    const o = riders.get(r.id); if (!o) return;
    camera.getWorldDirection(CF); const depth = CD.subVectors(o.root.position, camera.position).dot(CF);
    const t = clamp((depth - 2.5) / 3.5, 0, 1), a = o.root.visible ? 0.22 + 0.78 * t * t * (3 - 2 * t) : 1;
    if (a > 0.99) { if (o.faded) { for (const [m, orig] of o.ghosts) m.material = orig; o.faded = false; } return; }
    for (const [m, , g] of ghostList(o)) { m.material = g; g.opacity = a; }
    o.faded = o.ghosts.length > 0;
  }
  yield;
  // ---------- spookrijder (spook.js): je beste rit als doorzichtige, ijsblauwe slee. Hij zit niet in het veld: geen schaduw, geen sneeuw, geen vlam.
  // Hij vervaagt vlak voor de camera (zoals de andere sleeën) en waar hij met jouw slee samenvalt, anders flikkert hij door je eigen slee heen. ----------
  function spook(g, player, dt) {
    const o = riders.get(g.id); if (!o) return;
    if (!o.tag && g.name) { nameTag(o, g.name, true); o.tag.visible = false; }   // het bordje bestaat al voor de start: dan zit het bij het klaarzetten van de shaders (warm)
    if (!g.on) { o.root.visible = o.shadow.visible = false; if (o.tag) o.tag.visible = false; return; }
    place(g, dt, false, Math.abs(g.prog - player.prog) > 280); o.shadow.visible = false;
    if (o.tag) o.tag.visible = false;
    if (!o.root.visible) return;
    const po = riders.get(player.id), pd = po ? o.root.position.distanceTo(po.root.position) : 99;
    camera.getWorldDirection(CF); const depth = CD.subVectors(o.root.position, camera.position).dot(CF);
    const t = clamp((depth - 2.5) / 4.5, 0, 1), u = clamp((pd - 1.6) / 3, 0, 1);
    const a = 0.62 * t * t * (3 - 2 * t) * u;
    if (a < 0.03) { o.root.visible = false; return; }
    const gl = ghostList(o);
    if (o.spookN !== gl.length) {   // eerste keer (of na het laden van de modellen): geen schaduw werpen, en zelf licht geven zodat hij ook in de schaduw en tegen de sneeuw opvalt
      o.spookN = gl.length; o.root.traverse((m) => { if (m.isMesh) m.castShadow = false; });
      for (const [, , gm] of gl) if (gm.emissive) { gm.emissive.setHex(0x18aee6); gm.emissiveIntensity = 0.9; }
    }
    for (const [m, , gm] of gl) { m.material = gm; gm.opacity = a; }
    o.faded = gl.length > 0;
    // een klein ijsblauw bordje boven zijn hoofd, zodat je hem herkent tussen de andere sleeën; niet als hij vlak bij je rijdt (dan staat het in de weg)
    if (o.tag && depth > 0 && pd > 7) {
      const dist = camera.position.distanceTo(o.root.position), k2 = clamp(dist / 16, 1, 5) * 0.6, p = o.root.position;
      o.tag.visible = true; o.tag.position.set(p.x, p.y + 2.9 + k2 * 0.4, p.z); o.tag.scale.set(4 * k2, 1 * k2, 1); o.tag.material.opacity = clamp((pd - 7) / 5, 0, 1) * 0.92;
    }
  }

  yield;
  // ---------- camera achter de speler (zelfde regels als de grijze versie) ----------
  const RL = {};
  const cam = { th: 0, sl: 0.06, init: false };
  const look = new THREE.Vector3();
  let kantelRol = 0;   // de Alien kantelt de zwaartekracht: de camera rolt mee (radialen)
  function follow(r, at, dt) {
    // ring (feestspellen, ballonnenberg): vooruit en achteruit kijken loopt rond de ring, niet de uitrijweg op of voor de start
    const ringS = (sv) => (W.arena && r.path === 0 ? wrapS(W.arena.L, sv) : Math.max(0, sv));
    const P = W.paths[r.path]; P.at(r.path === 0 && W.arena ? ringS(r.s + 9) : r.s + 9, G);
    const rel = at.rel || 0, ha = Math.max(0, r.h - rel);   // ha = hoogte boven de sneeuw (free ride: de deining telt niet als sprong)
    if (!cam.init) { cam.th = G.th; cam.sl = at.sl; cam.rel = rel; cam.init = true; }
    cam.rel += (rel - cam.rel) * (1 - Math.exp(-7 * dt));
    let dth = G.th - cam.th; dth -= Math.round(dth / (Math.PI * 2)) * Math.PI * 2;   // de kortste kant op: rond de ring springt de koers 360° (anders draait de camera een hele toer rond het kind)
    cam.th += dth * (1 - Math.exp(-5 * dt));
    // Aan een kam (de piste wordt plots steiler) blijft de blik even achter: je kijkt eerst het dal in en kantelt dan pas mee. Wordt het vlakker, dan volgt de camera vlug.
    cam.sl += (at.sl - cam.sl) * (1 - Math.exp(-(at.sl > cam.sl ? 1.8 : 3.5) * dt));
    const fx = Math.sin(cam.th), fz = -Math.cos(cam.th);
    // 16 dec nacht: vlak achter het kind (3 m). 16 dec middag, Andy: "het mannetje komt dichter bij het camerastandpunt, ik zou dat terug verder doen":
    // terug op 5 m zoals vroeger, wel nog licht naar beneden kijkend (horizon hoog, veel sneeuw en dal zoals op de stills).
    // Staand (20 dec): het beeld is hoog en smal. De camera blijft op 5 m, kijkt iets hoger (het kind zakt naar het onderste derde, je ziet ver de piste af) en het beeld is breder.
    const ST = camera.aspect < 0.95;
    const back = GOUD ? 5.0 : 5.0, up = (GOUD ? 2.35 : 2.2) + (ST ? 0.45 : 0), ahead = 14, lookY = (GOUD ? -0.35 : 1.0) + (ST ? 1.5 : 0);
    // De camera hangt 'up' boven de sneeuw 6 m achter de slee. Aan een kam ligt de piste achter je hoger dan de slee: dan telt die hoogte, anders zakt de camera in de rand.
    P.at(ringS(r.s - back), G);
    // Een klein sprongetje zie je doordat de slee in beeld omhoog komt (de camera gaat maar voor een derde mee). Bij een lange vlucht
    // (meer dan 3 m boven de piste) vliegt de camera mee, anders verdwijnt de slee boven uit beeld.
    const hc = ha <= 3 ? ha * 0.35 : 1.05 + (ha - 3) * 0.95, hl = ha <= 3 ? ha * 0.3 : 0.9 + (ha - 3) * 0.95;
    const relB = W.rel && r.path === 0 ? reliefH(W, ringS(r.s - back), r.d) : 0;   // de sneeuw onder de camera kan hoger liggen dan onder de slee
    camera.position.set(at.x - fx * back, Math.max(at.y + cam.sl * back, G.y) + Math.max(cam.rel, relB) + up + hc, at.z - fz * back);
    // Tot 35% kantelt de blik helemaal mee (de piste lijkt vlak). Wat steiler is, volgt de blik maar voor 40%: zwart en zeker een muur vallen dan voor je weg.
    const cs = cam.sl <= 0.35 ? cam.sl : 0.35 + (cam.sl - 0.35) * 0.4;
    look.set(at.x + fx * ahead, at.y + cam.rel + lookY - cs * ahead * T.camSlope + hl, at.z + fz * ahead);
    // lawine vlak achter je: het beeld trilt, harder naarmate ze dichterbij komt
    if (r.av != null) { const c = clamp(1 - (r.s - r.av) / 45, 0.15, 1), tt = performance.now() / 1000; camera.position.y += Math.sin(tt * 47) * 0.2 * c; camera.position.x += Math.sin(tt * 39) * 0.14 * c; }
    // Kanon (Sneeuwballenberg): in de boog hangt de camera achter en boven het kind en kijkt vooruit naar de top waar je landt (anders zie je
    // alleen de lucht en de zolen van de slee). Erin en eruit glijdt ze in ±0,4 s.
    cam.kb = clamp((cam.kb || 0) + (r.kanon ? dt * 2.5 : -dt * 2.5), 0, 1);
    if (cam.kb > 0) {
      const k = ss(0, 1, cam.kb), ry = at.y + Math.max(0, r.h);
      camera.position.set(lerp(camera.position.x, at.x - fx * 10, k), lerp(camera.position.y, ry + 4.5, k), lerp(camera.position.z, at.z - fz * 10, k));
      look.set(lerp(look.x, at.x + fx * 40, k), lerp(look.y, ry - 9, k), lerp(look.z, at.z + fz * 40, k));
    }
    // Laatste Slee: hang je in de klauw, dan gaat de camera wat verder achteruit en kijkt ze naar beneden, naar wie er nog rijdt
    cam.gb = r.mode === 'greep' ? Math.min(1, (cam.gb || 0) + dt * 1.1) : 0;
    if (cam.gb > 0) {
      const k = ss(0, 1, cam.gb), ry = at.y + Math.max(0, r.h);
      camera.position.set(lerp(camera.position.x, at.x - fx * 9.5, k), lerp(camera.position.y, ry + 3.4, k), lerp(camera.position.z, at.z - fz * 9.5, k)); look.set(lerp(look.x, at.x + fx * 34, k), lerp(look.y, ry - 11, k), lerp(look.z, at.z + fz * 34, k));
    }
    // door de lawine gepakt: de camera gaat wat achteruit en omhoog, zodat je de sneeuwbal met het kind erin ziet rollen
    cam.sb = clamp((cam.sb || 0) + (rolt(r, W) ? dt * 4 : -dt * 2.2), 0, 1);
    if (cam.sb > 0) { const k = ss(0, 1, cam.sb); camera.position.set(lerp(camera.position.x, at.x - fx * 8, k), camera.position.y + 1.5 * k, lerp(camera.position.z, at.z - fz * 8, k)); look.y -= 1.6 * k; }
    cam.rail = clamp((cam.rail || 0) + (r.rail ? dt * 3 : -dt * 2), 0, 1);   // op de rail: hoog genoeg om niet door de buizen te kijken
    if (r.rail) { railAt(r.rail, ringS(r.s - back), RL); cam.railUp = Math.max(0, G.y + bankY(G, RL.d) + RL.h + 1.9 - camera.position.y) + 0.9; }
    if (cam.rail > 0) camera.position.y += (cam.railUp || 0) * cam.rail;
    // Arendsnest: aan haar klauwen gaat de camera twee meter achteruit, dan zie je de arend boven je en de ringen voor je
    cam.ab = clamp((cam.ab || 0) + (r.rail && (r.rail.soort === 'arend' || r.rail.soort === 'wiek' || r.rail.soort === 'web') || reusNu(r) ? dt * 1.4 : -dt * 1.8), 0, 1);   // ook aan een molenwiek, en als reus
    if (cam.ab > 0) { const k = ss(0, 1, cam.ab) * (W.arenden ? 2.3 : 3.4); if (!W.arenden && !W.wieken) camera.position.y += k * 0.4; camera.position.x -= fx * k; camera.position.z -= fz * k; camera.position.y += cam.sl * k; }
    camera.lookAt(look);
    // achtbaan (22 dec): in een kuip en op de rail kantelt het beeld mee
    cam.rol = (cam.rol || 0) + ((r.rail ? Math.sin(r.rol * Math.PI * 2) * 0.3 : W.vBlauw && !r.air ? Math.atan(at.bk || 0) * 0.45 : 0) + kantelRol - (cam.rol || 0)) * (1 - Math.exp(-4 * dt)); if (Math.abs(cam.rol) > 0.002) camera.rotateZ(cam.rol);
    // snelheidsgevoel (7 dec): breder beeld, vanaf ±90 km/u een lichte tril en witte strepen aan de randen
    const fast = clamp((r.v * 3.6 - 85) / 50, 0, 1);
    if (fast > 0 && !r.air) { const tt = performance.now() / 1000; camera.position.y += Math.sin(tt * 53) * 0.05 * fast; camera.position.x += Math.sin(tt * 41) * 0.04 * fast; }
    if (camKick > 0.002) { const tt = performance.now() / 1000; camera.position.y += Math.sin(tt * 38) * camKick * 0.45; camera.position.x += Math.sin(tt * 29 + 1) * camKick * 0.25; camKick *= Math.exp(-7 * dt); }
    speedFx(fast + (r.boosting ? 0.35 : 0) + (r.vuur > 0 ? 0.4 : 0));
    windK = clamp((r.v * 3.6 - 55) / 50, 0, 1) * 0.8 + (r.boosting ? 0.5 : 0); windV = r.v + (r.boosting ? 8 : 0);
    const fov = ST ? 80 + clamp(r.v / 32, 0, 1.3) * 9 + (r.boosting ? 5 : 0) + (r.vuur > 0 ? 7 : 0) : GOUD ? 55 + clamp(r.v / 32, 0, 1.3) * 13 + (r.boosting ? 7 : 0) : 60 + clamp(r.v / 32, 0, 1.3) * 20 + (r.boosting ? 8 : 0);
    // in de grot: blauwe mist, minder zon; buiten weer de gewone lucht
    let caveIn = 0; for (const z of W.tunnels || []) if (z.cave && z.path === r.path && r.s > z.s0 + 2 && r.s < z.s1 - 8) caveIn = 1;
    caveK = cam.snapCave ? caveIn : caveK + (caveIn - caveK) * (1 - Math.exp(-3 * dt)); cam.snapCave = false;
    W.kijkS = r.path === 0 ? r.s : W.sB || 0;   // waar je rijdt, voor decors die met je meegaan
    const nu = weerTik && weerTik(W.kijkS, W.t || 0); if (nu) { SUN_I = nu.zon; HEMI_I = nu.hemi; HEMI_C.copy(nu.hemiKleur); MIST = nu.mist; }
    if (nu || caveK > 0.002 || caveWas) { scene.fog.color.copy(HAZE).lerp(CAVE_FOG, caveK); scene.fog.density = MIST + caveK * 0.0045; sun.intensity = SUN_I * (1 - caveK * 0.5); if (!W.night) { hemi.color.copy(HEMI_C).lerp(CAVE_HEMI, caveK); hemi.intensity = HEMI_I * (1 + caveK * 0.3); stof(wasNat, 1 - caveK * 0.35); } caveWas = caveK > 0.002; }
    if (Math.abs(fov - camera.fov) > 0.05) { camera.fov += (fov - camera.fov) * (1 - Math.exp(-4 * dt)); camera.updateProjectionMatrix(); }
    aimSun(at.x + fx * 30, at.y - 8, at.z + fz * 30);
  }

  // ---------- kwaliteit: past zich aan het toestel aan (minder scherp, dan schaduwen uit) ----------
  let level = QS.has('kw') ? clamp(Number(QS.get('kw')) | 0, 0, 2) : GL.level, vw = 2, vh = 2, ft = 16, lastT = 0, cool = 4, slow = 0, shadowClear = false;
  const levelFixed = QS.has('kw');
  function applyLevel() {
    GL.level = level;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, [1, 1.25, 1.5][level])); renderer.setSize(vw, vh, false);
    // Schaduwen uit = de schaduwkaart één keer leeg tekenen en daarna niet meer bijwerken. De zon zelf blijft een schaduwlamp: zet je die uit,
    // dan moet elk materiaal een nieuwe shader krijgen, midden in de race (seconden haperen op een toestel dat al moeite had).
    shadowsOn = level > 0; renderer.shadowMap.autoUpdate = shadowsOn;
    if (!shadowsOn) { shadowClear = true; renderer.shadowMap.needsUpdate = true; }
    puffMul = [0.5, 0.75, 1][level];   // minder poederwolkjes op een trager toestel
    const ms = level === 2 ? 2048 : 1024;
    if (sun.shadow.mapSize.x !== ms) { sun.shadow.mapSize.set(ms, ms); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  }
  function resize(w, h) { vw = w; vh = h; schuifNu = schuif = -1; camera.clearViewOffset(); applyLevel(); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  let fpsEl = null;
  if (GL.fps) GL.fps.remove();
  if (QS.has('fps')) { GL.fps = fpsEl = document.createElement('div'); fpsEl.style.cssText = 'position:fixed;left:50%;bottom:4px;transform:translateX(-50%);z-index:99;font:700 12px system-ui;color:#fff;background:rgba(0,0,0,.55);padding:2px 8px;border-radius:8px;pointer-events:none'; document.body.appendChild(fpsEl); Object.assign(fpsEl, { worst: 0, hik: 0, hikAll: 0, shownWorst: 0, shownHik: 0, t0: 0 }); }

  yield;
  // ---------- power-ups (sneeuwvlokken) en sneeuwballen ----------
  function flakeGeo() {
    const parts2 = [], Tk = 0.36;
    for (let a = 0; a < 6; a++) {
      const add = (g) => { g.rotateZ(a * Math.PI / 3); parts2.push(g); };
      const arm = new THREE.BoxGeometry(0.19, 0.98, Tk); arm.translate(0, 0.49, 0); add(arm);
      for (const [at2, len, sgn] of [[0.44, 0.4, 1], [0.44, 0.4, -1], [0.72, 0.24, 1], [0.72, 0.24, -1]]) { const b = new THREE.BoxGeometry(0.14, len, Tk * 0.86); b.translate(0, len / 2, 0); b.rotateZ(sgn * 0.95); b.translate(0, at2, 0); add(b); }
    }
    const hub = new THREE.CylinderGeometry(0.25, 0.25, Tk * 1.15, 6); hub.rotateX(Math.PI / 2); parts2.push(hub);
    return mergeGeometries(parts2);
  }
  const GLOED = THEMA ? blokGloed(THEMA) : 'rgba(130,212,255,';
  const glowTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, GLOED + '0.85)'); gr.addColorStop(0.35, GLOED + '0.3)'); gr.addColorStop(1, GLOED + '0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const glowMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  // itemblok (16 dec, naar still 2): een blok blauw ijs met een gouden rand en op elke kant een sneeuwvlok; het gloeit van binnenuit.
  // De gouden rand is overal dezelfde (zo herken je het blok); in een wereld zonder sneeuw zijn het spul en het teken van die wereld.
  function blokStof(nep) {
    const iceTex = canvasTex(256, 256, (g, w, h) => {
      if (W.mood === 'kerst') {   // Kerstnacht: een pakje met een gouden lint
        g.fillStyle = '#d3202f'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.85)'; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { g.beginPath(); g.arc(x * 48 + (y % 2) * 24, y * 48 + 8, 7, 0, 6.3); g.fill(); }
        g.fillStyle = '#ffd23a'; g.fillRect(w / 2 - 26, 0, 52, h); g.fillRect(0, h / 2 - 26, w, 52); g.fillStyle = '#fff0a8'; g.fillRect(w / 2 - 18, 0, 8, h); g.fillRect(0, h / 2 - 18, w, 8); return;
      }
      if (THEMA) blokGrond(g, w, h, THEMA); else {
      const bg = g.createLinearGradient(0, h, w, 0); bg.addColorStop(0, '#1746c4'); bg.addColorStop(0.55, '#2b8cf2'); bg.addColorStop(1, '#63d2ff'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
      const mid = g.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, 150); mid.addColorStop(0, 'rgba(170,235,255,0.75)'); mid.addColorStop(1, 'rgba(170,235,255,0)'); g.fillStyle = mid; g.fillRect(0, 0, w, h);
      let sd = 41; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
      for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(240,252,255,${0.2 + rnd() * 0.6})`; g.fillRect(rnd() * w, rnd() * h, 1.6, 1.6); } }
      g.save(); g.translate(w / 2, h / 2); g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.shadowColor = 'rgba(255,255,255,0.9)'; g.shadowBlur = 10;
      if (nep) {   // nepblok: in plaats van de sneeuwvlok een grijns met de tong eruit
        g.lineWidth = 12; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 62, -52); g.lineTo(k * 26, -34); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(k * 38, -12, 13, 0, 6.3); g.fill(); }
        g.beginPath(); g.arc(0, 6, 58, 0.25, Math.PI - 0.25); g.closePath(); g.stroke(); g.fillStyle = '#ff5a7a'; g.beginPath(); g.ellipse(14, 60, 20, 26, 0, 0, 6.3); g.fill(); g.lineWidth = 6; g.stroke();
      } else if (THEMA) { g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 9; g.shadowOffsetY = 3; blokTeken(g, THEMA); } else for (let a = 0; a < 6; a++) {
        g.save(); g.rotate(a * Math.PI / 3); g.lineWidth = 11; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -80); g.stroke();
        g.lineWidth = 8; for (const [r, l] of [[-36, 22], [-58, 16]]) { g.beginPath(); g.moveTo(0, r); g.lineTo(-l, r - l); g.moveTo(0, r); g.lineTo(l, r - l); g.stroke(); }
        g.restore();
      }
      g.restore(); g.shadowBlur = 0;
      const gold = g.createLinearGradient(0, 0, w, h); gold.addColorStop(0, '#fff3b0'); gold.addColorStop(0.4, '#ffc83a'); gold.addColorStop(0.75, '#ff9a1c'); gold.addColorStop(1, '#ffe07a');
      g.lineWidth = 22; g.strokeStyle = gold; g.strokeRect(0, 0, w, h); g.lineWidth = 2; g.strokeStyle = 'rgba(255,253,230,0.85)'; g.strokeRect(13, 13, w - 26, h - 26);
    });
    return new THREE.MeshStandardMaterial({ map: iceTex, emissive: 0xffffff, emissiveMap: iceTex, emissiveIntensity: 0.6, roughness: 0.2, metalness: 0.05 });
  }
  let boxMesh = null, boxes = null, boxGloed = null, spin = 0;
  function setBoxes(list) {
    boxes = list; if (!list.length) return;
    boxMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1.3, 1.3, 1.3), blokStof(), list.length);
    boxMesh.frustumCulled = false; boxMesh.castShadow = true; scene.add(boxMesh);
    boxGloed = new THREE.InstancedMesh(new THREE.PlaneGeometry(3.6, 3.6), glowMat, list.length); boxGloed.frustumCulled = false; boxGloed.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(boxGloed);   // altijd naar de camera gekeerd
    for (const b of list) { W.paths[b.path].at(b.s, F); b.w = [F.x + Math.cos(F.th) * b.d, F.y + bankY(F, b.d) + mogulH(W, b.path, b.s, b.d) + 1.45, F.z + Math.sin(F.th) * b.d]; b.th = F.th; }   // op de sneeuw: ook in een kombocht (Andy, 17 dec: "de boost packs zitten in de sneeuw")
  }
  yield;
  // ---------- free ride: sneeuwvlokjes in slierten (in de kom) en kristallen; ze draaien en gloeien, en spatten uiteen als je ze pakt ----------
  let vlokMesh = null, krisMesh = null, starGlow = null, starList = null, starK = null, starSeen = null;
  const VLOK = VLOKKEN[vlokVan(W)], KRISVONK = [0xdff8ff, 0x2fb4ff];
  function setStars(list) {
    starList = list; const N = list.length; if (!N) return;
    const nK = list.filter((q) => q.big).length, inst = (g, m, n) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(o); return o; };
    if (nK < N) vlokMesh = inst(vlokVorm(THREE, vlokVan(W), 0.76, 0.18), new THREE.MeshBasicMaterial({ vertexColors: true }), N - nK);
    if (nK) krisMesh = inst(new THREE.OctahedronGeometry(0.55, 0).scale(0.8, 1.35, 0.8), new THREE.MeshStandardMaterial({ color: 0x8fe9ff, emissive: 0x1fa8ff, emissiveIntensity: 0.9, roughness: 0.12, metalness: 0.2, flatShading: true }), nK);
    const aPos = new Float32Array(N * 3), aKl = new Float32Array(N * 3), kl = new THREE.Color(); starK = new Float32Array(N); starSeen = new Uint8Array(N);
    list.forEach((q, i) => { W.paths[q.path].at(q.s, F); q.w = [F.x + Math.cos(F.th) * q.d, F.y + (q.kristal ? bankY(F, q.d) + mogulH(W, q.path, q.s, q.d) + 0.35 : reliefH(W, q.s, q.d)) + 1.15 + (q.up || 0), F.z + Math.sin(F.th) * q.d]; q.th = F.th; aPos.set(q.w, i * 3); kl.setHex(q.big ? 0x4cbcff : VLOK.gloed).toArray(aKl, i * 3); });
    const gg = new THREE.InstancedBufferGeometry(); gg.instanceCount = N;
    gg.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0], 3)); gg.setIndex([0, 1, 2, 1, 3, 2]);
    gg.setAttribute('aPos', new THREE.InstancedBufferAttribute(aPos, 3)); gg.setAttribute('aKl', new THREE.InstancedBufferAttribute(aKl, 3)); gg.setAttribute('aK', new THREE.InstancedBufferAttribute(starK, 1).setUsage(THREE.DynamicDrawUsage));
    starGlow = new THREE.Mesh(gg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 } },
      vertexShader: `attribute vec3 aPos, aKl; attribute float aK; uniform float uT; varying vec2 vUv; varying vec3 vKl;
        void main(){ vec4 mv = viewMatrix * vec4(aPos, 1.0); float pulse = 1.0 + 0.12 * sin(uT * 5.0 + aPos.x * 0.7 + aPos.z * 0.5); mv.xy += position.xy * aK * 3.4 * pulse; vUv = position.xy; vKl = aKl;
          gl_Position = aK == 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv; }`,
      fragmentShader: `varying vec2 vUv; varying vec3 vKl;
        void main(){ float r = length(vUv) * 2.0, a = pow(max(0.0, 1.0 - r), 2.2) * 0.75 + max(0.0, 1.0 - 14.0 * abs(vUv.x)) * max(0.0, 1.0 - r) * 0.25 + max(0.0, 1.0 - 14.0 * abs(vUv.y)) * max(0.0, 1.0 - r) * 0.25;
          gl_FragColor = vec4(vKl * a, a);
          #include <colorspace_fragment>
        }` }));
    starGlow.frustumCulled = false; starGlow.renderOrder = 3; scene.add(starGlow);
  }
  function starFx(dt, player) {
    if (!starGlow) return;
    spin += starList && !boxMesh ? dt * 2 : 0;
    const cz = camera.position.z; let nv = 0, nk = 0;
    starList.forEach((q, i) => {
      if (q.got && !starSeen[i]) {   // net opgeraapt: vonken
        starSeen[i] = 1; const [licht, donker] = q.big ? KRISVONK : VLOK.vonk;
        W.paths[q.path].at(q.s, F); const fvx = Math.sin(F.th) * (player ? player.v : 0) * 0.7, fvz = -Math.cos(F.th) * (player ? player.v : 0) * 0.7;
        for (let n = 0; n < 12; n++) { const an = Math.random() * 6.283, up = Math.random(); glow(q.w[0], q.w[1], q.w[2], Math.cos(an) * 4.5 * (1 - up * 0.5) + fvx, 1.5 + up * 5, Math.sin(an) * 4.5 * (1 - up * 0.5) + fvz, 0.45 + Math.random() * 0.35, 0.13, 0.04, n % 3 ? donker : licht, 1, 1, 9, 0.05); }
        glow(q.w[0], q.w[1], q.w[2], fvx, 0, fvz, 0.22, 1.2, 3.4, q.big ? 0x7fd8ff : VLOK.gloed, 0.8);
      } else if (!q.got && starSeen[i]) starSeen[i] = 0;
      const on = !q.got && Math.abs(q.w[2] - cz) < 420; starK[i] = on ? (q.big ? 2 : 1) : 0; if (!on) return;   // een kristal is twee keer zo groot
      Q.setFromAxisAngle(YAX, (q.big ? spin * 1.4 + i * 0.7 : Math.sin(spin * 1.3 + i * 0.7) * 0.8) - q.th); M.compose(V.set(q.w[0], q.w[1] + Math.sin(spin * 1.5 + i) * 0.12, q.w[2]), Q, S.setScalar(q.big ? 2.1 : 1)); if (q.big) krisMesh.setMatrixAt(nk++, M); else vlokMesh.setMatrixAt(nv++, M);
    });
    for (const [m, n] of [[vlokMesh, nv], [krisMesh, nk]]) if (m) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; }
    starGlow.geometry.attributes.aK.needsUpdate = true; starGlow.material.uniforms.uT.value = spin;
  }
  const DRAAIT = !SPUL || V3.draait(SPUL.bal), ballGeo = SPUL ? V3.bal(SPUL.bal) : new THREE.IcosahedronGeometry(0.46, 2);
  const ballMat = SPUL ? new THREE.MeshLambertMaterial({ vertexColors: true }) : lam(0xf4f8ff), ballPool = [];
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(ballGeo, ballMat); m.rotation.order = 'YXZ'; m.visible = false; m.castShadow = true; scene.add(m); ballPool.push(m); }

  yield;
  // ---------- lucht om je heen (sfeer, dec 2026) ----------
  // Windstrepen: dunne lichte lijnen die bij hoge snelheid of boost langs de camera schieten. Ze staan in camerakoordinaten, dus de vertex shader doet alles;
  // de processor telt alleen de afgelegde weg op. 90 smalle strookjes, één tekenopdracht.
  let windK = 0, windV = 0, windDist = 0;
  const wind = (() => {
    const N = 70, seed = [], corner = [], idx = [], rr = rng(41);
    for (let i = 0; i < N; i++) {
      const a = rr() * 6.283, rad = 1.6 + rr() * 3.4, sx = Math.cos(a) * rad, sy = Math.sin(a) * rad * 0.75, ph = rr(), w = rr();
      for (const [u, v] of [[0, -1], [0, 1], [1, -1], [1, 1]]) { seed.push(sx, sy, ph, w); corner.push(u, v); }
      const b = i * 4; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 12), 3)); g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 4)); g.setAttribute('aCorner', new THREE.Float32BufferAttribute(corner, 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { uDist: { value: 0 }, uLen: { value: 1 }, uK: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec4 aSeed; attribute vec2 aCorner; uniform float uDist, uLen, uK; varying float vA;
        void main(){ float R = 46.0, z = -1.0 - mod(aSeed.z * R - uDist * (0.8 + aSeed.w * 0.5), R);
          vec2 t = normalize(vec2(-aSeed.y, aSeed.x)); float w = 0.012 + aSeed.w * 0.014;
          vec3 p = vec3(aSeed.xy + t * aCorner.y * w, z - aCorner.x * uLen * (0.6 + aSeed.w));
          vA = uK * (1.0 - aCorner.x) * smoothstep(-R, -R * 0.6, z) * smoothstep(-1.0, -5.0, z) * (0.35 + 0.65 * fract(aSeed.w * 7.3));
          gl_Position = projectionMatrix * vec4(p, 1.0); vA *= smoothstep(0.35, 0.75, length(gl_Position.xy / gl_Position.w)); }`,
      fragmentShader: 'varying float vA; void main(){ gl_FragColor = vec4(vec3(0.9, 0.95, 1.0) * vA * 0.3, 1.0); }',
    }));
    m.frustumCulled = false; m.visible = false; m.renderOrder = 5; scene.add(m); return m;
  })();
  // Lichtende sneeuwkristallen in de lucht (diamantstof) die fonkelen in de zon; 's nachts vallende vlokken in het licht van de koplamp.
  // Een doos van 26 m die met de camera meeschuift: elke vlok komt aan de andere kant terug.
  const dust = (() => {
    const N = W.night ? 700 : W.mood ? 520 : 320, pos = new Float32Array(N * 3), rr = rng(57), B = 26;
    for (let i = 0; i < N * 3; i++) pos[i] = rr() * B;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uB: { value: B }, uSun: { value: sunDir }, uNight: { value: WARM && !W.goud ? 0 : W.mood === 'mijn' || W.goud ? 3 : W.night && !THEMA ? 1 : W.mood === 'japan' ? 2 : W.mood === 'vulkaan' ? 3 : 0 }, uPx: { value: 1 }, uK: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `uniform float uT, uB, uNight, uPx, uK; uniform vec3 uSun; varying float vA; varying vec3 vC;
        void main(){ vec3 s = position / uB, drift = uNight > 2.5 ? vec3(sin(uT * 0.9 + s.x * 13.0) * 0.3, 0.9 + s.y * 0.7, 0.2) : uNight > 1.5 ? vec3(0.7 + sin(uT * 0.8 + s.z * 9.0) * 0.6, -0.55 - s.y * 0.3, 0.3 + cos(uT * 0.6 + s.x * 7.0) * 0.4) : uNight > 0.5 ? vec3(sin(uT * 0.7 + s.x * 9.0) * 0.4, -1.3 - s.y * 0.6, 0.3) : vec3(0.35 + sin(uT * 0.3 + s.z * 7.0) * 0.25, -0.12 + sin(uT * 0.5 + s.x * 11.0) * 0.12, 0.2);
          vec3 w = mod(position + drift * uT - cameraPosition + uB * 0.5, uB) + cameraPosition - uB * 0.5;
          vec4 mv = viewMatrix * vec4(w, 1.0); float d = -mv.z; gl_Position = projectionMatrix * mv;
          vec3 V = normalize(w - cameraPosition); float back = pow(max(dot(V, uSun), 0.0), 3.0);
          float tw = pow(0.5 + 0.5 * sin(uT * (2.0 + s.y * 5.0) + s.x * 40.0), 10.0);
          vC = uNight > 2.5 ? vec3(1.0, 0.45 + 0.25 * s.x, 0.12) : uNight > 1.5 ? vec3(1.0, 0.62 + 0.2 * s.y, 0.78) : vec3(1.0, 0.98, 0.94);
          vA = uK * smoothstep(1.0, 2.5, d) * smoothstep(uB * 0.5, uB * 0.3, d) * (uNight > 2.5 ? (0.5 + tw * 0.8) * smoothstep(20.0, 4.0, d) : uNight > 1.5 ? 0.75 * smoothstep(20.0, 4.0, d) : uNight > 0.5 ? 0.85 * smoothstep(18.0, 4.0, d) : (0.15 + tw * 0.9 + back * 0.8));
          gl_PointSize = uPx * (uNight > 2.5 ? clamp(26.0 / d, 1.5, 5.0) : uNight > 1.5 ? clamp(44.0 / d, 2.0, 8.0) : uNight > 0.5 ? clamp(70.0 / d, 2.0, 16.0) : clamp(9.0 / d, 1.0, 3.2) * (1.0 + tw)); }`,
      fragmentShader: `varying float vA; varying vec3 vC; void main(){ vec2 c = gl_PointCoord - 0.5; float r = length(c) * 2.0; float a = vA * (1.0 - smoothstep(0.3, 1.0, r)); if (a < 0.01) discard; gl_FragColor = vec4(vC * a, 1.0); }`,
    }));
    m.frustumCulled = false; m.renderOrder = 4; scene.add(m); return m;
  })();
  // Zonneglans: een zachte warme gloed rond de zon die achter bergen en bomen verdwijnt (gewone dieptetest), en een lichte waas over het hele beeld als je naar de zon kijkt.
  const glare = (() => {
    const t = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,250,235,1)'); gr.addColorStop(0.06, 'rgba(255,240,205,0.85)'); gr.addColorStop(0.2, 'rgba(255,220,170,0.28)'); gr.addColorStop(0.5, 'rgba(255,205,150,0.07)'); gr.addColorStop(1, 'rgba(255,200,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, opacity: W.night ? 0.35 : 0.85 }));
    sp.renderOrder = -8; sp.frustumCulled = false; if (W.night) sp.material.color.setHex(0xaac4ff); scene.add(sp); return sp;
  })();
  const SUNV = new THREE.Vector3();
  // Vignet: donkerblauwe randen (diepte, de blik blijft op de piste) en bij tegenlicht een warme waas. Rechtstreeks in schermcoördinaten getekend:
  // het vignet is een ring langs de randen (het midden wordt niet beschilderd), de waas een vlak dat alleen aan staat als je naar de zon kijkt.
  const screenMat = (frag) => new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 }, uAsp: { value: 1 } }, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform float uK, uAsp; varying vec2 vP; ' + frag });
  const vig = (() => {
    const pos = [], idx = [], N = 40;
    for (let k = 0; k < N; k++) { const a = k / N * 6.2832, c = Math.cos(a), s2 = Math.sin(a); pos.push(c * 0.62, s2 * 0.62, 0, c * 1.5, s2 * 1.5, 0); const i = k * 2, j = ((k + 1) % N) * 2; idx.push(i, i + 1, j, j, i + 1, j + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, screenMat('void main(){ float r = length(vP * vec2(1.0, 0.92)); gl_FragColor = vec4(0.03, 0.1, 0.24, smoothstep(0.62, 1.42, r) * uK); }'));
    m.material.uniforms.uK.value = W.night ? 0.55 : 0.36; m.frustumCulled = false; m.renderOrder = 30; scene.add(m); return m;
  })();
  const veil = (() => {
    const g = new THREE.PlaneGeometry(2, 2);
    const m = new THREE.Mesh(g, screenMat('void main(){ float r = length((vP - vec2(0.0, 0.45)) * vec2(1.0, 1.3)); gl_FragColor = vec4(1.0, 0.92, 0.78, (0.10 + 0.22 * smoothstep(1.3, 0.0, r)) * uK); }'));
    m.frustumCulled = false; m.renderOrder = 31; m.visible = false; scene.add(m); return m;
  })();

  // ---------- één beeld ----------
  let first = true;
  const noDraw = QS.has('geenbeeld');   // alleen voor de automatische test met twee tabbladen: software-render is te traag om in echte tijd te tekenen
  const props = buildProps(THREE, scene, W, (hex) => lam(hex), nearCut);   // ijskoker, bobbels, pistenbully, kanon, lawine
  // witte strepen aan de randen van het beeld: een laag boven het spel, alleen transform en doorzichtigheid veranderen (goedkoop op de iPad)
  // Snelheidsstrepen (7 dec; 16 dec in het 3D-beeld zelf getekend). Vroeger was dit een schermgroot vlak bovenop het spelbeeld dat elk beeld
  // draaide: op iPhone moet Safari zo'n laag telkens opnieuw over het spel leggen, en dat hapert. Nu is het één doorzichtige rechthoek in WebGL.
  const spdMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    uniforms: { uK: { value: 0 }, uRot: { value: 0 }, uAsp: { value: 2 } },
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `varying vec2 vP; uniform float uK, uRot, uAsp;
      void main() { vec2 p = vec2(vP.x * uAsp, vP.y); float dh = sqrt(uAsp * uAsp + 1.0), r = length(p);
        float a = (atan(p.y, p.x) + uRot) / 0.10471976, f = fract(a), w = fwidth(a) * 0.75;   // 60 strepen, elk 0,7 van 6 graden breed
        float ln = smoothstep(0.0, w, f) * (1.0 - smoothstep(0.1167, 0.1167 + w, f));
        gl_FragColor = vec4(1.0, 1.0, 1.0, uK * 0.9 * ln * smoothstep(0.45 * dh, 0.87 * dh, r)); }` }));
  spdMesh.frustumCulled = false; spdMesh.renderOrder = 9999; spdMesh.visible = false; scene.add(spdMesh);
  function speedFx(k) {
    const o = Math.round(clamp(k, 0, 1) * 0.4 * 100) / 100, u = spdMesh.material.uniforms;
    spdMesh.visible = o > 0; if (!spdMesh.visible) return;
    u.uK.value = o; u.uRot.value = Math.random() * 0.122; u.uAsp.value = camera.aspect;
  }
  // ---------- shaders vooraf klaarzetten (16 dec) ----------
  // Een shader wordt pas gemaakt bij het eerste beeld waarin iets te zien is: de eerste sneeuwpluim, het eerste schild, de eerste doorzichtige slee,
  // de eerste snelheidsstrepen... Op een iPhone duurt dat telkens tot een tiende seconde: het spel hapert bij alles wat voor het eerst gebeurt.
  // warm() tekent één keer alles wat bestaat, ook wat nog verborgen is, zodat alles klaar is voor de start. Het beeld zelf zie je niet:
  // in hetzelfde beeld komt het gewone beeld er meteen overheen.
  // Schaduwen: three tekent bijna alles met één gedeeld dieptemateriaal en past daar per voorwerp de kant (voor, achter, dubbel) op aan. Welke
  // shader dan gekozen wordt, hangt af van wat er net vóór getekend is: zo dook er midden in de race toch nog een nieuwe op. Daarom krijgt elk
  // voorwerp hier een vast dieptemateriaal volgens zijn eigen soort; dan liggen alle shaders vast en maakt warm() ze allemaal vooraf.
  const depthMats = new Map(), SHADOW_SIDE = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide };
  function depthFor(o) {
    const m = o.material; if (!o.isMesh || !o.castShadow || !m || Array.isArray(m) || (o.customDepthMaterial && !o.userData.dk)) return;
    if (m.alphaToCoverage || (m.displacementMap && m.displacementScale !== 0) || ((m.map || m.alphaMap) && m.alphaTest > 0)) { if (o.userData.dk) { o.customDepthMaterial = undefined; o.userData.dk = ''; } return; }   // uitgeknipte blaadjes: daar houdt three zelf een kopie per materiaal bij
    const k = 'd' + (m.shadowSide !== null ? m.shadowSide : SHADOW_SIDE[m.side]) + (m.map ? 'm' : '') + (m.alphaMap ? 'a' : '') + (m.alphaTest > 0 ? 't' : '');
    if (o.userData.dk === k) return;
    let d = depthMats.get(k); if (!d) depthMats.set(k, d = new THREE.MeshDepthMaterial());
    o.customDepthMaterial = d; o.userData.dk = k;
  }
  let warmDue = false, warmN = 0, warmMs = 0;
  function warm() {
    warmDue = false; const t0 = performance.now(), n0 = renderer.info.programs.length, hid = [], cull = [], swap = [];
    if (GEAR.due) gearAll(); if (!REST.n) REST.nieuw = false;
    for (const o of riders.values()) if (!o.trail && o.isPlayer) trailMake(o);
    const stof = new Set(), noteer = (m) => { if (Array.isArray(m)) m.forEach(noteer); else if (m) stof.add(m); };
    scene.traverse((o) => { depthFor(o); noteer(o.material); noteer(o.customDepthMaterial); if (!o.visible) { hid.push(o); o.visible = true; } if (o.frustumCulled) { cull.push(o); o.frustumCulled = false; } });
    try {
      tekenWereld(scene, camera); if (spiegelTik) for (const o of riders.values()) if (o.isPlayer) spiegelTik(o.root, { s: 0 }, true);
      // tweede keer: alleen de sleeën, met hun doorzichtige materialen (een slee vlak voor de camera)
      const off = []; for (const c of scene.children) if (!c.isLight && c.visible) { off.push(c); c.visible = false; }
      for (const o of riders.values()) { o.root.visible = true; for (const [m, , g] of ghostList(o)) { swap.push([m, m.material]); m.material = g; noteer(g); } }
      tekenWereld(scene, camera);
      for (const c of off) c.visible = true;
    } catch (e) { console.warn('warm:', e && e.message); }
    for (const [m, orig] of swap) m.material = orig;
    for (const o of hid) o.visible = false; for (const o of cull) o.frustumCulled = true;
    warmN = renderer.info.programs.length - n0; ruimOp(stof); warmMs = performance.now() - t0;
    lastT = 0;   // dit ene lange beeld telt niet mee in de meting
  }
  // Eenvoudig tekenen (massastart): geen schaduw in de schaduwkaart, geen touwtjes. Dezelfde stoffen en vormen: er komt geen shader bij.
  const LOD_FULL = 14; let lodT = 0;
  function simple(o, on) {
    if (!o) return; o.simple = on;   // telkens opnieuw (4x per seconde): gearBuild maakt bij het klaarzetten nieuwe vormen met schaduw
    o.root.traverse((m) => { if (m.isMesh && !m.userData.fx) m.castShadow = !on && !m.userData.dun; });
    if (o.ropes) for (const m of o.ropes) m.visible = !on && !o.geenTouw;
  }
  function render(R, dt, stil) {
    { const br = scene.userData.brokken; if (br && br.length) for (let k = 0, n = Math.ceil(br.length / 6), c = camera.position; k < n; k++) { const b = br[brokI = (brokI + 1) % br.length]; b.m.visible = Math.hypot(b.x - c.x, b.y - c.y, b.z - c.z) - b.r < b.ver; } }   // decor dat te ver weg is niet tekenen (zetten() in wereldhulp.js): elk beeld een zesde nakijken
    props.update(R, dt); if (toverTik) toverTik(R.t || 0, camera.position, camera); if (dierTik) dierTik(R, W.t || 0, dt); kicksTik(R, dt, camera); if (stuntsTik) stuntsTik(R, W.t || 0, dt); if (kickTik) kickTik(R, W.t || 0, dt); if (schietTik) schietTik(R, W.t || 0, dt); if (kick9Tik) kick9Tik(R, W.t || 0, dt); if (kick10Tik) kick10Tik(R, W.t || 0, dt); if (kick11Tik) kick11Tik(R, W.t || 0, dt); if (kick12Tik) kick12Tik(R, W.t || 0, dt); if (kick13Tik) kick13Tik(R, W.t || 0, dt); if (ruimteTik) ruimteTik(R, W.t || 0, dt, camera); if (poortTik) poortTik(R, W.t || 0, dt, camera); if (lawTik) lawTik(R, W.t || 0, dt); rolTik(R); if (jagerTik) jagerTik(R, W.t || 0, dt); if (R.player.evB) R.player.evB.length = 0;   // wat er sinds het vorige beeld gebeurde, is nu getekend
    if (W.water.length || W.zeeen.length) { const inZ = (z) => R.player.path === 0 && R.player.s > z.s0 && R.player.s < z.s1, nat = W.water.some(inZ) || W.zeeen.some((z) => z.soort === 'zee' && inZ(z)); if (nat !== wasNat) { wasNat = nat; stof(nat); } }   // op het water spat het
    if (first) { // de teksten van het startscherm komen uit het gedeelde spel; hier alleen het label van deze versie
      first = false; const el = (id) => document.getElementById(id), tag = el('tag'), sub = el('sub'), tips = el('tips');
      if (tag) tag.textContent = ''; if (sub) sub.textContent = sub.textContent.replace(/ · grijs prototype.*$/i, ''); if (tips) tips.innerHTML = tips.innerHTML.replace('pak een gele blok', 'pak een sneeuwvlok');
    }
    const player = R.player; let at = null;
    GEAR.busy = player.mode === 'race' || player.mode === 'crash'; if (GEAR.due && !GEAR.busy) gearAll();
    if (REST.wacht.length && !GEAR.busy) for (const doe of REST.wacht.splice(0)) doe();
    if (pbPending && !GEAR.busy) { pbPending(); pbPending = null; }   // nooit midden in een race iets nieuws in de scène
    pbFrame++; pbMe = player; KERST_TIME.value = (KERST_TIME.value + dt) % 1000;
    const many = R.racers.length > 16;   // massastart (30 sleeën): wie ver is, valt sneller weg, en buiten de dichtste 14 tekenen we eenvoudig
    for (const r of R.racers) { const gap = Math.abs(r.prog - player.prog); const a = place(r, dt, gap < 45, gap > (many ? 150 : 280)); if (r === player) at = { ...a }; }
    if (many && (lodT -= dt) <= 0) {
      lodT = 0.25; let k = 0;
      for (const [, r] of R.racers.filter((r) => r !== player).map((r) => [Math.abs(r.prog - player.prog), r]).sort((a, b) => a[0] - b[0])) simple(riders.get(r.id), k++ >= LOD_FULL);
    }
    for (const p of pbPool) if (p.owner && p.seen !== pbFrame) pbFree(p);   // die slee is uit beeld (of weg)
    kantelRol = R.baas && R.baas.kantel ? R.baas.kantel.kant * (R.baas.kantel.k || 0) * 0.42 : 0;
    if (at) follow(player, at, dt);
    if (pub.im.length) pubTick(player, dt);
    // staand op het startscherm hangt de titel precies voor het gezicht van een baas: het beeld schuift daar een stuk naar beneden (meer lucht), en bij het aftellen terug
    if (W.baas || W.exp && W.exp.boef) { const wil = inMenu && camera.aspect < 0.95 ? 0.2 : 0; schuif = schuif < 0 || !dt ? wil : schuif + (wil - schuif) * (1 - Math.exp(-4 * dt)); if (Math.abs(schuif - schuifNu) > 0.0005) { schuifNu = schuif; if (schuif > 0.001) camera.setViewOffset(vw, vh, 0, -schuif * vh, vw, vh); else camera.clearViewOffset(); } }
    if (camOver) { camera.position.set(camOver[0], camOver[1], camOver[2]); camera.lookAt(camOver[3], camOver[4], camOver[5]); }   // vaste camera, alleen voor beelden (tests)
    if (headlamp && at) {   // koplamp: van net boven de camera naar 30 m voor de slee; halo's alleen rond de dichtstbijzijnde fakkels
      headlamp.position.set(camera.position.x, camera.position.y + 0.6, camera.position.z);
      const P = W.paths[player.path]; P.at(player.s + 34, G); headlamp.target.position.set(G.x + Math.cos(G.th) * player.d * 0.5, G.y, G.z + Math.sin(G.th) * player.d * 0.5);
      const { pool, flames } = headlamp.userData.halos; let k = 0;
      for (const f of flames) { if (k >= pool.length) break; const dx = f[0] - camera.position.x, dz = f[2] - camera.position.z; if (dx * dx + dz * dz < 140 * 140) { pool[k].position.set(f[0], f[1] + 0.35, f[2]); pool[k].visible = true; k++; } }
      for (; k < pool.length; k++) pool[k].visible = false;
    }
    if (baasV) baasV.tik(R, dt, camera);
    if (muntV) { const p = R.racers.find((r) => r.isPlayer); if (p) muntV.tik(W.t || 0, p); }
    if (sliertV) sliertV.tik(W.t || 0, dt, R.player);
    if (expV) expV.tik(R, dt, camera);
    if (grijpV) grijpV.tik(R, dt, camera);
    if (at) for (const r of R.racers) if (r !== player) fadeNear(r);
    if (at && R.ghost) spook(R.ghost, player, dt);
    sky.position.copy(camera.position);
    if (padFlow.length) { padT = (padT + dt * 1.6) % 1; if (flowTexRef) flowTexRef.offset.y = -padT; for (const x of flowEigen) x.offset.y = -padT; }
    if (boxMesh) {
      spin += dt * 2; let nb = 0, ng = 0; const c = camera.position;
      boxes.forEach((b, i) => {
        const sc = b.cd > 0.3 ? 0 : b.cd > 0 ? 1 - b.cd / 0.3 * 0.999 : 1, ver = Math.hypot(b.w[0] - c.x, b.w[2] - c.z); if (!sc || ver > 420) return;   // groeit zichtbaar terug in de laatste 0,3 s
        S.setScalar(sc * 1.05); Q.setFromAxisAngle(YAX, spin * 0.6 + i - b.th); M.compose(V.set(b.w[0], b.w[1] + Math.sin(spin * 1.2 + i * 1.7) * 0.1, b.w[2]), Q, S); boxMesh.setMatrixAt(nb++, M);   // het blok draait traag en deint
        if (sc > 0.5 && ver < 320) boxGloed.setMatrixAt(ng++, M.compose(V.set(b.w[0], b.w[1], b.w[2]), camera.quaternion, S.setScalar(1)));
      });
      for (const [m, n] of [[boxMesh, nb], [boxGloed, ng]]) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; }
    }
    if (bergTap) bergTap.offset.y -= dt * 7 / 2.2;   // tovertapijt: ±25 km/u bergop
    if (koningV) {   // de zone draait mee rond de ring; de kroon zweeft boven wie voorop staat
      const A = W.arena; W.main.at(koningZone(A.L, koningT(R)), G); koningV.g.rotation.y = koningV.a0 - Math.atan2(G.z - A.z, G.x - A.x);
      koningV.zoneM.opacity = player.inZone ? 0.95 + 0.05 * Math.sin(performance.now() / 120) : 0.75;
      const top = R.order && R.order[0], o = top && top.pts > 0 && riders.get(top.id);
      if (o) { const p = o.root.position; W.paths[top.path].at(top.s, G); koningV.spin += dt * 1.5; koningV.crown.position.set(p.x + Math.sin(G.th) * 0.25, p.y + 1.85 + Math.sin(koningV.spin * 2) * 0.05, p.z - Math.cos(G.th) * 0.25); koningV.crown.rotation.y = koningV.spin; }
      else koningV.crown.position.y = -50;
    }
    if (kroonV && R.kroon) {   // de kroon: boven het hoofd van wie hem draagt, anders groot en draaiend op de sneeuw waar hij rolt
      const K = R.kroon, o = K.r && riders.get(K.r.id); kroonV.spin += dt * (K.r ? 1.5 : 2.4); let x, y, z;
      if (o) { const p = o.root.position; W.paths[K.r.path].at(K.r.s, G); x = p.x + Math.sin(G.th) * 0.25; y = p.y + 1.85 + Math.sin(kroonV.spin * 2) * 0.05; z = p.z - Math.cos(G.th) * 0.25; kroonV.crown.scale.setScalar(1); kroonV.crown.rotation.set(0, kroonV.spin, 0.18); }
      else { W.paths[K.path || 0].at(K.s, G); x = G.x + Math.cos(G.th) * K.d; z = G.z + Math.sin(G.th) * K.d; y = G.y + bankY(G, K.d) + reliefH(W, K.s, K.d) + 0.55 + Math.abs(Math.sin(kroonV.spin * 1.5)) * 0.25; kroonV.crown.scale.setScalar(1.9); kroonV.crown.rotation.set(0, kroonV.spin, 0.12); }
      kroonV.crown.position.set(x, y, z); kroonV.beam.position.set(x, y - 0.5, z);
      kroonV.beam.material.opacity = 0.16 + 0.06 * Math.sin(performance.now() / 260);
    }
    if (bowlV && R.pops) {   // bowling: omgereden = wolkje en '+1/+2/+5', terug = groeit weer op
      let vuil = false;
      for (const p of R.pops) {
        const o = p.reus ? (bowlV.reus && bowlV.reus.userData) : bowlV.st[p.k]; if (!o) continue;
        if (!p.up && o.up) {
          const q = p.reus ? bowlV.reus.position : o; burst(q.x, q.y + (p.reus ? 2.5 : 0.6), q.z, p.reus ? 60 : 16, p.reus ? 6 : 3.2, p.reus ? 2.2 : 1.1);
          const t2 = p.reus ? '+5' : (R.racers.find((r) => !r.remote && r.reeks >= 3 && (R.t || 0) - r.reeksT < 0.1) ? '+2' : '+1'), sp = bowlV.spr.find((x) => x.txt === t2 && x.life <= 0) || bowlV.spr.find((x) => x.txt === t2);
          sp.life = 1; sp.sp.position.set(q.x, q.y + (p.reus ? 8.5 : 2.6), q.z); sp.sp.scale.set(p.reus ? 4 : 1.8, p.reus ? 2 : 0.9, 1); sp.sp.visible = true; o.up = false; o.sc = 0; vuil = true;
        } else if (p.up && !o.up) { o.up = true; o.sc = 0; vuil = true; }
        if (p.up && o.sc < 1) { o.sc = Math.min(1, o.sc + dt * 3); vuil = true; }
        if (vuil && p.reus) { const r = bowlV.reus; r.visible = o.up; r.scale.setScalar(3.4 * (o.up ? 0.2 + 0.8 * o.sc : 0.0001)); }
        else if (vuil) bowlV.zet(p.k);
      }
      if (vuil) bowlV.inst.instanceMatrix.needsUpdate = true;
      for (const x of bowlV.spr) if (x.life > 0) { x.life -= dt; x.sp.position.y += dt * 1.6; x.sp.material.opacity = Math.min(1, x.life * 2.5); if (x.life <= 0) x.sp.visible = false; }
    }
    if (jachtV && R.pops) {   // sneeuwpoppen: neerzetten waar ze staan; net genomen = een wolkje sneeuw en een +1 of +3
      for (const p of R.pops) {
        const o = jachtV.pops[p.k]; if (!o) continue;
        if (p.up && o.gen !== p.gen) { W.main.at(p.s, G); o.g.position.set(G.x + Math.cos(G.th) * p.d, G.y + bankY(G, p.d), G.z + Math.sin(G.th) * p.d); o.g.rotation.y = -G.th - Math.PI / 2; o.wit.visible = !p.gold; o.goud.visible = p.gold; o.gen = p.gen; o.grow = o.up === false && p.gen > 0 ? 0 : 1; }
        if (!p.up && o.up) {
          const q = o.g.position; burst(q.x, q.y + 0.6, q.z, 16, 3.2, 1.1);
          const sp = jachtV.spr.find((x, i) => (p.gold ? i === 2 : i < 2) && x.life <= 0) || jachtV.spr[p.gold ? 2 : 0]; sp.life = 1; sp.sp.position.set(q.x, q.y + 2.6, q.z); sp.sp.visible = true;
        }
        o.up = p.up; o.g.visible = p.up;
        if (p.up && o.grow < 1) { o.grow = Math.min(1, o.grow + dt * 3); o.g.scale.setScalar(0.2 + 0.8 * o.grow * (1.15 - 0.15 * o.grow)); }
      }
      for (const x of jachtV.spr) if (x.life > 0) { x.life -= dt; x.sp.position.y += dt * 1.6; x.sp.material.opacity = Math.min(1, x.life * 2.5); if (x.life <= 0) x.sp.visible = false; }
    }
    if (R.stars && R.stars.length && !starList) setStars(R.stars);
    starFx(dt, player);
    const snowballs = R.balls.filter((b) => !b.kind);   // ijsplekken en lawines tekent props.js
    ballPool.forEach((m, i) => {
      const b = snowballs[i]; m.visible = !!b; if (!b) return;
      W.paths[b.path].at(b.s, F); m.position.set(F.x + Math.cos(F.th) * b.d, F.y + bankY(F, b.d) + 0.95, F.z + Math.sin(F.th) * b.d);
      if (SPUL && DRAAIT) m.rotation.set(-spin * 7 - i, -F.th - Math.PI / 2, 0); else m.rotation.set(0, -F.th, 0);
    });
    let live = 0;
    for (let i = 0; i < NP; i++) {
      const p = parts[i];
      if (p.life > 0) {
        p.life -= dt; const t = 1 - Math.max(0, p.life) / p.max, dr = Math.exp(-p.drag * dt);
        p.v.x *= dr; p.v.z *= dr; p.v.y = p.v.y * (p.grav < 0 ? dr : 1) - p.grav * dt; p.p.addScaledVector(p.v, dt);
        pPos[i * 3] = p.p.x; pPos[i * 3 + 1] = p.p.y; pPos[i * 3 + 2] = p.p.z;
        pSize[i] = p.s0 + (p.s1 - p.s0) * Math.sqrt(t); pAlpha[i] = pKind[i] >= 1 ? p.a0 * Math.min(1, t * 10) * Math.min(1, (1 - t) * 2.2) : p.a0 * Math.min(1, t * 8) * (1 - t) * (1 - t * 0.3); live++;
      } else pSize[i] = 0;
    }
    for (const q of smokeSpots) { const dx = q[0] - camera.position.x, dz = q[2] - camera.position.z; if (dx * dx + dz * dz < 520 * 520 && Math.random() < dt * 7) spray(q[0] + rnd(0.3), q[1], q[2] + rnd(0.3), 0.9 + rnd(0.3), 1.6 + Math.random() * 0.8, 0.3 + rnd(0.3), 1, 2.6); }   // rook uit de schoorsteen van een chalet
    pMesh.visible = live > 0;
    fxTick(dt); spoorV.tik(dt);
    if (live) for (const k of ['aPos', 'aSize', 'aAlpha', 'aKind']) pGeo.attributes[k].needsUpdate = true;
    // sfeer: wind, glinsterende lucht en zonneglans bijwerken
    windDist += windV * dt; wind.visible = windK > 0.02 && caveK < 0.5;
    if (wind.visible) { const u = wind.material.uniforms; u.uDist.value = windDist % 4600; u.uK.value = Math.min(1, windK); u.uLen.value = clamp(windV * 0.07, 1, 3.5); }
    const du = dust.material.uniforms; du.uT.value = (du.uT.value + dt) % 2000; du.uPx.value = renderer.getPixelRatio(); du.uK.value = 1 - caveK; dust.visible = caveK < 0.98;
    glare.position.copy(camera.position).addScaledVector(sunDir, 20000); glare.scale.setScalar(W.night ? 4000 : 13000);
    camera.getWorldDirection(SUNV); const face = clamp((SUNV.dot(sunDir) - 0.55) / 0.4, 0, 1);
    glare.material.opacity = (W.night ? 0.35 : 0.6 + face * 0.4) * (1 - caveK); glare.visible = caveK < 0.98 && !GEENZON;
    const vk = face * face * (1 - caveK) * (W.night || GEENZON ? 0 : 1); veil.visible = vk > 0.01; veil.material.uniforms.uK.value = vk;
    if (shadowClear) { sun.position.y += 1e5; sun.target.position.y += 1e5; }   // schaduwkaart leeg: de zon kijkt één beeld naar een plek waar niets staat
    if (!noDraw && !stil) { if (warmDue) { maakLos(THREE, scene); toonVeel(scene.userData.veel); warm(); } kijkVeel(scene.userData.veel, camera, ZON); kijkLos(scene.userData.los, scene, camera, ZON); bfx.klaar(); if (spiegelTik && riders.get(player.id)) spiegelTik(riders.get(player.id).root, player); tekenWereld(scene, camera); naLos(scene.userData.los); }
    if (shadowClear && !noDraw) { shadowClear = false; sun.position.y -= 1e5; sun.target.position.y -= 1e5; }
    // meten hoe vlot het loopt; blijft het te traag, dan een stap lager in kwaliteit
    const now = performance.now();
    if (lastT && dt > 0) {
      const d = Math.min(100, now - lastT); ft += (d - ft) * 0.05; cool -= d / 1000;
      slow += ((d > 21 ? 1 : 0) - slow) * 0.02;   // welk deel van de beelden te traag is; één hik (een shader, opruimen van geheugen) telt als één beeld
      if (fpsEl) { if (d > fpsEl.worst) fpsEl.worst = d; if (d > ft * 1.6 + 2) { fpsEl.hik++; fpsEl.hikAll++; } }
      if (!levelFixed && cool <= 0 && ft > 23 && slow > 0.4 && level > 0) { level--; applyLevel(); cool = 4; ft = 16; slow = 0; }
    }
    lastT = now;
    // ?fps: gemiddeld tempo, het traagste beeld van de laatste 2 seconden en hoe vaak een beeld bleef hangen (hik = meer dan 1,6x zo lang als gewoon)
    if (fpsEl && (fpsEl.n = (fpsEl.n || 0) + 1) % 20 === 0) {
      if (now - fpsEl.t0 > 2000) { fpsEl.shownWorst = fpsEl.worst; fpsEl.shownHik = fpsEl.hik; fpsEl.worst = 0; fpsEl.hik = 0; fpsEl.t0 = now; }
      fpsEl.textContent = `${Math.round(1000 / ft)} beelden/s · traagste ${Math.round(fpsEl.shownWorst)} ms · hik ${fpsEl.shownHik} (samen ${fpsEl.hikAll}) · kw ${level} · ${Math.round(renderer.info.render.triangles / 1000)}k · ${renderer.info.render.calls} opdr · ${renderer.info.programs.length} shaders${typeof __BUILD__ !== 'undefined' ? ' · v ' + __BUILD__ : ''}`;
    }
  }

  af();
  if (W.poort) knipBaan({ scene, W, blijf: GL.blijf }); if (W.goud) goudVer({ THREE, scene });   // nevels, planeten en het land in de verte kleuren mee
  return { weg, spoorVorm: (v) => { spoorV.maak(v); }, spoorN: spoorV.aantal, baas: baasV, exp: expV, menu: (aan) => { inMenu = aan; }, borden: (aan) => { borden = aan; }, three: THREE /* voor test/zak3d.mjs */, pb: pbHook, camOver: (c) => { camOver = c; }, confetti, valCamera, publiek: () => pub.pl.reduce((a, l) => a + l.length, 0), hoogte: (x, z) => { const o = {}; surface(x, z, o); return o; }, arena: () => W.arena, pbWaar: () => ({ pool: pbPool.map((p) => [p.g.position.x, p.g.position.y, p.g.position.z, p.mats[0].opacity].map((v) => +v.toFixed(2))), cam: camera.position.toArray(), shaders: renderer.info.programs.length, opdr: renderer.info.render.calls }), pbInfo: () => ({ klaar: pbPool.length, bezig: pbPool.filter((p) => p.owner).map((p) => ({ speler: !!p.owner.isPlayer, variant: p.owner.pb && p.owner.pb.v, zichtbaar: p.g.visible, pose: p.now })) }), addRider, removeRider, setLook, setGear, mannetje, figuur, gearInfo: () => ({ klaar: !!GEAR.G, wacht: GEAR.due }), riders /* voor tests */, setBoxes, render, resize, warm: () => { warmDue = true; }, warmInfo: () => ({ n: warmN, ms: Math.round(warmMs) }), resetCamera: () => { cam.init = false; cam.snapCave = true; }, renderer, scene, camera, quality: () => ({ driehoeken: renderer.info.render.triangles, opdrachten: renderer.info.render.calls, level, ms: ft, modellen: MODEL.state === 'klaar' && REST.n && performance.now() - MODEL.t < 700 ? 'laden' : MODEL.state, opbouwMs: buildMs }),
    restNieuw: () => { const r = REST.nieuw && !warmDue; if (r) REST.nieuw = false; return r; } };   // de rest kwam binnen na het laadscherm: main.js laat dan nog één keer alle shaders vooraf klaarzetten
}
