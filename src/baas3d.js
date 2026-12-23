// Het beeld van een baasgevecht (23 dec): de baas achterstevoren op zijn slee, wat hij gooit, de ringen waar het neerkomt, de munten na een K.O. en jij als kikker.
// Figuren en dingen: bazen3d.js. Regels: baas.js. view3d.js maakt dit één keer per wereld aan en roept elk beeld tik() op, na de camera.
//   rode bel om hem heen = hij is woest, alles ketst af      bel weg en een gele ring = nu raken      sterren rond zijn kop = hij ziet er twee van jou
import { BAZEN, SPUL, TRUC, pantser } from './baas.js';
import { bazen, baasSpul } from './bazen3d.js';
import { modellen } from './dieren3d.js';
import { sleeen } from './sleeen3d.js';

const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), KOP = 1.24;   // zijn kop is een kwart groter dan getekend: zo zie je van twintig meter ver wat hij denkt
// wat er bij elke truc in de lucht of op de sneeuw kan liggen: alleen dat wordt klaargezet
const NODIG = { kegels: ['kegel', 'vlag'], klas: ['pop'], baal: ['baal'], ei: ['ei'], fles: ['fles'], pompoen: ['pompoen'], reus: ['reus'], pegels: ['pegel'], spuug: ['spuug'], kokos: ['kokos'], keien: ['kei'], taart: ['taart'], dozen: ['doos', 'echt'], ballen: ['bal'], stoot: [], kluif: ['kluif'], kroost: ['kuiken'], bomen: ['boom'], hap: [], schotels: ['schotel'], kantel: ['kei'], laser: ['laser'], koeien: ['koe'] };
const MIDDEN = new Set(['kluif', 'baal', 'reus', 'kokos', 'kei', 'bal', 'ei', 'fles', 'spuug', 'taart', 'doos', 'echt']);   // het model staat rond zijn midden: het ligt dus een straal boven de sneeuw
const ROLT = new Set(['kluif', 'baal', 'reus', 'kokos', 'kei', 'bal', 'pompoen']);
const MAAT = { baal: 1, reus: 1, kei: 1, kokos: 1.15, bal: 1, pompoen: 1.05, kegel: 1.05, vlag: 1.05, pop: 1.05, ei: 1.5, fles: 1.35, spuug: 1.6, taart: 1.5, pegel: 1.25, doos: 1, echt: 1, kluif: 1.25, kuiken: 1, boom: 0.4, schotel: 1.05, koe: 1.05, laser: 1 };
const KL = { kegel: [0xff6a13, 0xffffff], vlag: [0x2fcf5a, 0xffffff], pop: [0xffffff, 0xe5352b], baal: [0xf0cc60, 0xd8a83c], ei: [0xffffff, 0xffb81a], fles: [0x7dff5a, 0xc8a0ff], pompoen: [0xff8a1a, 0xfff27a], reus: [0xffffff, 0xc6dcf2], pegel: [0xd2f6ff, 0x86d6fa], spuug: [0x9be02e, 0xe6ff9a], kokos: [0x8a5a34, 0xfffaf0], kei: [0x8f99a8, 0x707a88], taart: [0xfffaf0, 0xff5a7a], doos: [0xff5a9e, 0xffc928], echt: [0x63d2ff, 0xffffff], bal: [0xe5352b, 0xffc928], bal0: [0xffffff, 0xd8ecff], munt: [0xffd23a, 0xfff0a0], kluif: [0xfff6dc, 0xd6c9a8], kuiken: [0xe0572a, 0xffe0a6], boom: [0x9a6a3a, 0x5cc24a], tand: [0xffffff, 0xfff0c0], schotel: [0x7dff4a, 0xff5af0], laser: [0xff4a8a, 0xffe0f0], koe: [0xffffff, 0x2b2320] };
const BLIJFT = new Set(['pegel', 'koe']);   // wat uit de lucht valt en dan blijft staan

export function baasBeeld({ THREE, W, scene, F, bankY, spray, burst, glow, riders, RS, blok, schud }) {
  const q = BAZEN[W.baas]; if (!q) return null; const maat = q.maat * 1.25;
  const M = modellen(THREE), D = bazen(THREE, M)[q.id](), S = baasSpul(THREE, M), stof = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.68 }), dstof = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide });
  const maak = (d, naar, m = stof) => { const x = new THREE.Mesh(M.lijm(d), m); x.castShadow = true; naar.add(x); return x; };
  const V = new THREE.Vector3(), V2 = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), M4 = new THREE.Matrix4(), SC = new THREE.Vector3(), NUL = new THREE.Matrix4().makeScale(0, 0, 0), Yas = new THREE.Vector3(0, 1, 0), KOPQ = new THREE.Quaternion().setFromAxisAngle(Yas, -PI / 2);

  // ---------- de figuur ----------
  const fig = new THREE.Group(), romp = new THREE.Group(), kop = new THREE.Group(), arm = {}, gez = {};
  fig.add(romp); romp.add(kop); maak(D.lijf, romp, dstof); kop.position.set(...D.hals); kop.scale.setScalar(KOP); maak(D.kop, kop);
  for (const k of ['tand', 'tong', 'bril']) if (D[k]) maak(D[k], kop); for (const k in D.gezicht) { gez[k] = maak(D.gezicht[k](), kop); gez[k].castShadow = false; }
  const kaak = D.kaak ? new THREE.Group() : null; if (kaak) { kaak.position.set(...D.kaakOp); maak(D.kaak, kaak); kop.add(kaak); }   // een onderkaak die echt opengaat (de T-rex)
  for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(D.schouder[0], D.schouder[1], s * D.schouder[2]); romp.add(a); maak(s > 0 ? D.armR : D.armL, a); arm[s] = a; }
  const sterren = new THREE.InstancedMesh(M.lijm(S.ster()), new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0xffb020, emissiveIntensity: 0.5, roughness: 0.4 }), 5); sterren.frustumCulled = false; sterren.instanceMatrix.setUsage(THREE.DynamicDrawUsage); fig.add(sterren);
  const belStof = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uK: { value: 1 }, uT: { value: 0 } },
    vertexShader: 'varying float vF; varying vec3 vP; void main() { vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vF = 1.0 - abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uK, uT; varying float vF; varying vec3 vP; void main() { float r = pow(vF, 2.6), g = 0.5 + 0.5 * sin(vP.y * 9.0 - uT * 7.0); gl_FragColor = vec4(mix(vec3(1.0, 0.12, 0.05), vec3(1.0, 0.72, 0.3), r), (0.04 + r * 0.95 + g * 0.05 * r) * uK);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const bel = new THREE.Mesh(new THREE.SphereGeometry(1.28, 26, 18), belStof); bel.position.set(0, 1.08, 0); bel.renderOrder = 5; fig.add(bel);
  let o = null;   // zijn plek in de lijst van sleeën (addRider in view3d.js)
  const slee = (x) => {   // de slee van de baas: zijn eigen vorm, hijzelf erop, achterstevoren
    o = x; o.baas = true; o.geenTouw = true; const g = new THREE.Mesh(sleeen(THREE, M)[q.slee](), stof); g.castShadow = g.receiveShadow = true; o.sled.add(g); o.sled.scale.setScalar(maat); fig.rotation.y = -PI / 2; const h = new THREE.Group(); h.add(fig); h.scale.setScalar(maat); h.position.y = 0.24 * maat; o.fig.add(h); o.houder = h;
  };
  // jij als kikker: hij zit op jouw slee, met jouw muts op
  const kikker = new THREE.Group(), muts = new THREE.MeshStandardMaterial({ color: 0xffc928, roughness: 0.8 }); maak(S.kikker(), kikker);
  { const m = new THREE.Mesh(M.lijm([[new THREE.SphereGeometry(0.21, 14, 8, 0, PI * 2, 0, PI * 0.5), 0xffffff], [new THREE.TorusGeometry(0.2, 0.05, 7, 18).rotateX(PI / 2), 0xffffff], [new THREE.SphereGeometry(0.075, 9, 7).translate(0, 0.24, 0), 0xffffff]]), muts); m.position.set(-0.08, 0.92, 0); m.rotation.z = 0.25; m.castShadow = true; kikker.add(m); }
  kikker.rotation.y = PI / 2; kikker.visible = false; let po = null, kikWas = false, kikT = 0;
  const speler = (x) => { po = x; const l = x.lookObj && x.lookObj.muts; if (l) muts.color.set(l); else if (x.look) muts.color.set(x.look[1]); x.root.add(kikker); };

  // ---------- zijn spul ----------
  // een lichtlijn: drie stralen boven elkaar met een paaltje aan elk uiteinde. De stralen rekken mee met de lengte, de paaltjes niet
  function laserLijn() {
    const g = [], kl = []; for (const [y, r, k] of [[0.35, 0.065, 1], [0.8, 0.065, 1], [1.25, 0.065, 1], [0.35, 0.13, 0.55], [0.8, 0.13, 0.55], [1.25, 0.13, 0.55], [0.35, 0.24, 0.3], [0.8, 0.24, 0.3], [1.25, 0.24, 0.3]]) { const c = new THREE.CylinderGeometry(r, r, 2, 8, 1, true); c.rotateZ(PI / 2); c.translate(0, y, 0); const n = c.attributes.position.count; for (let i = 0; i < n; i++) kl.push(...(k === 1 ? [1, 0.9, 0.96, 1] : [1, 0.05, 0.4, k])); g.push(c); }
    const pos = [], idx = []; let b = 0; for (const c of g) { pos.push(...c.attributes.position.array); for (const i of c.index.array) idx.push(i + b); b += c.attributes.position.count; } const G2 = new THREE.BufferGeometry(); G2.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G2.setAttribute('color', new THREE.Float32BufferAttribute(kl, 4)); G2.setIndex(idx);
    const m = new THREE.InstancedMesh(G2, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide }), 8), p = new THREE.InstancedMesh(M.lijm([[M.rol(0.16, 1.5, 0, 0.75, 0, 0, 0, 0, 0.12, 10), 0x4a4f7a], [M.rol(0.26, 0.14, 0, 0.07, 0), 0x262a44], [M.bol(0.2, 0, 1.6, 0, 1, 1, 1, 10), 0xff5a9a], ...[0.35, 0.8, 1.25].map((y) => [M.rol(0.2, 0.12, 0, y, 0), 0xffc928])]), stof, 16);
    for (const x of [m, p]) { x.frustumCulled = false; x.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < x.count; i++) x.setMatrixAt(i, NUL); x.userData.n = 0; scene.add(x); } m.renderOrder = 4; m.userData.palen = p; return m;
  }
  const soorten = new Set(q.trucs.flat().flatMap((t) => NODIG[t.replace(/\d/, '')] || [])), meshes = {};
  for (const k of soorten) {
    if (k === 'laser') { meshes[k] = laserLijn(); continue; }
    const vorm = k === 'doos' || k === 'echt' ? new THREE.BoxGeometry(1.35, 1.35, 1.35) : S[k](), g = vorm.isBufferGeometry ? vorm : M.lijm(vorm), m = new THREE.InstancedMesh(g, k === 'doos' || k === 'echt' ? blok(k === 'doos') : stof, 16);
    m.frustumCulled = false; m.castShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < 16; i++) m.setMatrixAt(i, NUL); m.userData.n = 0; scene.add(m); meshes[k] = m;
  }
  const munt = new THREE.InstancedMesh(M.lijm(S.munt()), new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0xd88a10, emissiveIntensity: 0.45, roughness: 0.3, metalness: 0.25 }), 30); munt.frustumCulled = false; munt.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < 30; i++) munt.setMatrixAt(i, NUL); scene.add(munt);
  // de ring op de sneeuw waar iets neerkomt: de schijf erin groeit, en is hij vol dan is het BOEM
  const vlakM = (hex, op) => new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: op, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
  const plat = (g, hex, op) => { g.rotateX(-PI / 2); const m = new THREE.InstancedMesh(g, vlakM(hex, op), 10); m.frustumCulled = false; m.renderOrder = 3; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < 10; i++) m.setMatrixAt(i, NUL); scene.add(m); return m; };
  const ringen = plat(new THREE.RingGeometry(0.84, 1, 34), 0xff3a1c, 0.95), schijf = plat(new THREE.CircleGeometry(1, 30), 0xff5a2a, 0.42);
  const balk = soorten.has('boom') ? plat(new THREE.PlaneGeometry(1, 1), 0xff3a1c, 0.5) : null;   // waar een boom over de baan valt
  // de plas die blijft liggen: een vlek met uitlopers
  const vlek = (() => { const s = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = i / 40 * PI * 2, r = 0.78 + Math.sin(a * 5 + 0.6) * 0.16 + Math.sin(a * 8 + 2) * 0.09; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return new THREE.ShapeGeometry(s, 2); })();
  const plassen = plat(vlek, 0xffffff, 0.97), plasL = []; plassen.setColorAt(0, new THREE.Color(1, 1, 1)); const kern = plat(new THREE.CircleGeometry(0.4, 20), 0xffb81a, 1); kern.renderOrder = 4;
  // het doel: een gele ring met vier pijlen naar binnen, om hem heen zolang hij open is
  const geel = new THREE.MeshBasicMaterial({ color: 0xffe02a, transparent: true, opacity: 0.95, fog: false, depthWrite: false, depthTest: false }), doel = new THREE.Group(), rg = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.68, 40), geel); doel.add(rg);
  const pijlen = new THREE.Group(); for (let k = 0; k < 4; k++) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.42, 3), geel), a = k * PI / 2 + PI / 4; p.position.set(Math.cos(a) * 1.98, Math.sin(a) * 1.98, 0); p.rotation.z = a + PI; pijlen.add(p); } doel.add(pijlen); doel.renderOrder = 6; doel.traverse((m) => { m.renderOrder = 6; }); doel.visible = false; scene.add(doel);

  // waar iets op de baan ligt
  const T = {}, op = (s, d, h = 0) => { W.main.at(s, F); T.x = F.x + Math.cos(F.th) * d; T.y = F.y + bankY(F, d) + h; T.z = F.z + Math.sin(F.th) * d; T.th = F.th; T.sl = F.sl; T.bk = F.bk || 0; return T; };
  const plek = (m, i, x, y, z, rx, ry, rz, sx, sy = sx, sz = sx) => { E.set(rx, ry, rz); m.setMatrixAt(i, M4.compose(V.set(x, y, z), Q.setFromEuler(E), SC.set(sx, sy, sz))); };
  const vonken = (k, p, n, v, y = 0.8, meeV = 0) => { const kl = KL[k] || KL.reus, fx = Math.sin(p.th) * meeV, fz = -Math.cos(p.th) * meeV; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, u = v * (0.4 + Math.random() * 0.8); glow(p.x, p.y + y, p.z, Math.cos(a) * u + fx, 1.5 + Math.random() * v * 0.8, Math.sin(a) * u + fz, 0.45 + Math.random() * 0.4, 0.2, 0.08, kl[i % 2], 1, 5, 14); } };

  // ---------- bewegen ----------
  const H = { bek: 0.1, rx: 0, rz: 0, ry: 0, y: 0, sq: 1, kz: 0, ky: 0, kx: 0, Ru: 0.4, Rt: 0.3, Lu: 0.4, Lt: 0.1, wang: 1 }; let t = 0, worp = 0, houding = '', openT = 0, belK = 0, gezNu = '', stoom = 0, draai = 0, tol = 0, koWeg = false, lachWas = 0; const weg = { d: 0, p: 0, a: 0, k: 1 };
  const G = {}, zet = (x) => Object.assign(G, x);
  function pose(R, B, r, pl, dt) {
    const s7 = Math.sin(t * 7), adem = Math.sin(t * 2.6), sch = Math.sin(t * 24), lead = r.prog - pl.prog; let g = 'gewoon', snel = 13;
    zet({ bek: 0.14 + adem * 0.05, rx: clamp(-r.vd * 0.03, -0.3, 0.3), rz: 0.02 + adem * 0.03, ry: 0, y: 0, sq: 1, kz: 0.02, ky: clamp(Math.atan2(pl.d - r.d, Math.max(4, lead)), -1.1, 1.1), kx: adem * 0.05, Ru: 0.5 + adem * 0.08, Rt: 0.45 + s7 * 0.06, Lu: 0.55 - adem * 0.08, Lt: 0.15 - s7 * 0.06, wang: 1 });
    const lach = () => { g = 'lach'; const h = Math.abs(Math.sin(t * 10)); zet({ bek: 0.3 + h * 0.3, y: h * 0.07, sq: 1 - h * 0.05, kz: 0.3 + h * 0.08, rz: 0.12, Ru: 0.12, Rt: 1.42 + h * 0.12, Lu: -0.35, Lt: 0.85, kx: 0 }); };
    if (r.mode === 'grid' || r.mode === 'wait') lach();
    else if (B.ko) { g = 'au'; zet({ bek: 0.7, Ru: 1.7 + sch * 0.4, Rt: 0.3, Lu: 1.7 - sch * 0.4, Lt: 0.3 }); }
    else if (r.finished || pl.finished) { if (r.finished && (!pl.finished || r.time < pl.time)) { const h = Math.abs(Math.sin(t * 6)); g = 'lach'; zet({ y: h * 0.3, Ru: -0.25, Rt: 2.9, Lu: -0.25, Lt: 2.9, kz: 0.2 }); } else { g = 'au'; zet({ rz: -0.25, kz: -0.45, Ru: 0.1, Rt: 0.2, Lu: 0.1, Lt: 0.2 }); } }
    else if (B.dom > 0 || B.af > 0) { g = 'au'; zet({ bek: 0.5 + s7 * 0.12, rx: Math.sin(t * 6) * 0.2, rz: Math.cos(t * 6) * 0.16, kx: Math.sin(t * 6 + 1) * 0.35, kz: 0.15, ky: 0, Ru: 0.9 + s7 * 0.3, Rt: 0.5, Lu: 0.9 - s7 * 0.3, Lt: 0.5 }); }
    else if (B.stoot && B.stoot.soort === 'hap') {   // de T-rex: hij likkebaardt, spert zijn muil open, en HAP
      const u = B.stoot.u || 0; if (B.stoot.f === 'zij') { g = 'lach'; zet({ bek: 0.24 + Math.abs(s7) * 0.2, y: Math.abs(s7) * 0.06, Ru: 0.2, Rt: 2.1 + s7 * 0.25, Lu: 0.2, Lt: 2.1 - s7 * 0.25 }); }
      else if (B.stoot.f === 'aan') { g = 'boos'; zet({ bek: 0.35 + 0.6 * u, rz: 0.3 * u, kz: 0.5 * u, kx: sch * 0.04, wang: 1 + 0.06 * u, Ru: -0.2, Rt: 2.5, Lu: -0.2, Lt: 2.5 }); }
      else { g = 'boos'; snel = 40; zet({ bek: 0, rz: -0.95, kz: -0.35, y: 0.2, Ru: 0.6, Rt: 1.2, Lu: 0.6, Lt: 1.2 }); }
    }
    else if (B.stoot) { g = 'boos'; const st = B.stoot; if (st.f === 'zij') zet({ rz: -0.15, kz: -0.15 }); else { snel = 18; zet({ rz: -0.55, kz: -0.75, rx: st.f === 'los' ? st.kant * 0.5 : Math.sin(t * 20) * 0.08, y: st.f === 'aan' ? Math.abs(Math.sin(t * 13)) * 0.08 : 0, Ru: 0.7, Rt: 1.1, Lu: 0.7, Lt: 1.1, ky: st.kant < 0 ? 1.2 : -1.2 }); } }
    else if (B.truc) {
      const u = clamp(B.truc.t / TRUC[B.truc.id].aan, 0, 1), e = u * (2 - u); houding = TRUC[B.truc.id].houding; worp = 0.42; snel = 16;
      if (houding === 'gooi') zet({ rz: 0.2 * e, ry: 0.35 * e, Ru: 0.25, Rt: -2.7 * e, Lu: 0.3, Lt: 1.3 * e, kz: 0.05 });
      else if (houding === 'fluit') zet({ Ru: -0.45, Rt: 2.25, kz: 0.12, wang: 1 + 0.1 * Math.abs(Math.sin(t * 16)), Lu: 0.9, Lt: 0.3 });
      else if (houding === 'zwaai') zet({ Ru: -0.35, Rt: 2.75 + s7 * 0.15, Lu: -0.35, Lt: 2.75 - s7 * 0.15, rz: 0.12, kz: 0.15 });
      else if (houding === 'stamp') { const w = clamp((u - 0.35) / 0.65, 0, 1); zet({ y: u < 0.35 ? -0.12 : Math.sin(w * PI) * 0.95, sq: u < 0.35 ? 0.86 : 1.08, Ru: -0.3, Rt: 2.8, Lu: -0.3, Lt: 2.8 }); snel = 30; }
      else if (houding === 'spuug') zet({ rz: 0.22 * e, kz: 0.55 * e, wang: 1 + 0.13 * e, Ru: 0.8, Rt: 0.2, Lu: 0.8, Lt: 0.2 });
      else if (houding === 'knop') zet({ Ru: -0.15, Rt: 2.5 + s7 * 0.08, Lu: 0.7, Lt: 0.3, rz: 0.1, kz: 0.2, kx: Math.sin(t * 9) * 0.12 });   // zijn afstandsbediening omhoog
      else if (houding === 'schiet') zet({ Lu: 0.02, Lt: 1.55 + 0.1 * (1 - e), Ru: 0.8, Rt: 0.4, rz: -0.12 * e, kz: -0.05 });   // hij mikt met zijn straalpistool
      else zet({ rz: -0.3, kz: -0.3 });
    } else if (worp > 0) {   // net gegooid: doorzwaaien
      worp -= dt; snel = 26;
      if (houding === 'gooi') zet({ rz: -0.3, ry: -0.3, Ru: 0.1, Rt: -5.05, Lu: 0.6, Lt: -0.4, kz: -0.1 }); else if (houding === 'fluit') zet({ Ru: 0.2, Rt: 1.6, Lu: 0.6, Lt: 0.2 }); else if (houding === 'zwaai') zet({ Ru: 1.25, Rt: 0.7, Lu: 1.25, Lt: 0.7, rz: -0.25 }); else if (houding === 'stamp') zet({ sq: 0.78, rz: -0.1, Ru: 1.1, Rt: 0.4, Lu: 1.1, Lt: 0.4 }); else if (houding === 'spuug') zet({ rz: -0.3, kz: -0.45 }); else if (houding === 'knop') zet({ Ru: 0.1, Rt: 1.5, sq: 0.94, kz: -0.1 }); else if (houding === 'schiet') zet({ Lu: 0.1, Lt: 2.3, rz: 0.22, Ru: 0.9, Rt: 0.3 });
    } else if (B.lach > 0) lach();
    else if (B.boos > 0) { g = 'boos'; zet({ Ru: 0.55, Rt: 2.2 + sch * 0.35, Lu: 0.55, Lt: 2.2 - sch * 0.35, rx: sch * 0.04, kz: -0.1, kx: sch * 0.05 }); }
    else if (B.duik > 0) zet({ rx: B.duikK * 0.55, kx: B.duikK * -0.2, y: -0.08, Ru: 1.2, Lu: 1.2 });
    else if (pantser(B)) g = 'boos';
    if (worp <= 0 && H.Rt < -3.2) H.Rt += PI * 2;
    const k = 1 - Math.exp(-snel * dt); for (const n in G) H[n] += (G[n] - H[n]) * k;
    if (g !== gezNu) { for (const n in gez) gez[n].visible = n === g; gezNu = g; }
    romp.position.y = H.y; romp.rotation.set(H.rx, H.ry, H.rz); romp.scale.set(2 - H.sq, H.sq, 2 - H.sq); kop.rotation.set(H.kx, H.ky, H.kz); kop.scale.set(KOP * (2 - H.wang), KOP, KOP * H.wang); if (kaak) kaak.rotation.z = -H.bek; arm[1].rotation.set(-H.Ru, 0, H.Rt); arm[-1].rotation.set(H.Lu, 0, H.Lt);
  }

  // ---------- elk beeld ----------
  function tik(R, dt, camera) {
    const B = R.baas; if (!B || !o) return; t += dt; const r = B.r, pl = R.player, wx = o.root.position;
    pose(R, B, r, pl, dt);
    // in de laatste rechte lijn draait hij zich om en rijdt hij voluit; verdwaasd tolt hij rond
    const eind = !B.ko && r.mode === 'race' && pl.prog > W.sFinish * 0.86 && !(B.dom > 0) && !B.truc && !(B.lach > 0) && !r.finished; draai += ((eind ? 1 : 0) - draai) * Math.min(1, dt * 5); tol = B.dom > 0 ? tol + dt * 9 * clamp(B.dom, 0.25, 1) : tol + (Math.round(tol / (PI * 2)) * PI * 2 - tol) * Math.min(1, dt * 8);
    o.fig.rotation.y = tol + draai * PI; o.sled.rotation.y = tol; if (!B.ko) { o.houder.position.set(0, 0.24 * maat, 0); o.houder.rotation.set(0, 0, 0); o.houder.visible = true; }
    if (B.af > 0) { const u = 1.6 - B.af; o.fig.rotation.z = -B.afKant * u * 5; o.sled.rotation.z = -B.afKant * u * 3.4; } else o.sled.rotation.z = 0;
    // K.O.: hij schiet als een vuurpijl de lucht in, tollend, tot er alleen nog een twinkeling te zien is. Gemeten vanaf de camera: zo vliegt hij nooit uit beeld
    if (B.ko) {
      const u = B.koT, h = o.houder; if (h.parent !== scene) { scene.attach(h); V2.subVectors(h.position, camera.position); camera.getWorldDirection(V); weg.d = Math.hypot(V2.x, V2.z); weg.p = Math.atan2(V2.y, weg.d); weg.a = Math.atan2(V2.x, -V2.z) - Math.atan2(V.x, -V.z); weg.a -= Math.round(weg.a / (PI * 2)) * PI * 2; weg.k = weg.a >= 0 ? 1 : -1; koWeg = false; }
      h.visible = u < 1.9; camera.getWorldDirection(V); const e = 1 - Math.exp(-2.6 * u), a = Math.atan2(V.x, -V.z) + weg.a + (weg.k * 0.2 - weg.a) * e, st = weg.p + (0.27 - weg.p) * e, d = weg.d + 9 * u + 26 * u * u; h.position.set(camera.position.x + Math.sin(a) * d, camera.position.y + Math.tan(st) * d, camera.position.z - Math.cos(a) * d); h.rotation.set(-u * 8, -a, weg.k * u * 4);
      if (h.visible && Math.random() < dt * 60) glow(h.position.x + (Math.random() - 0.5) * 1.5, h.position.y, h.position.z, 0, -1, 0, 0.6, 0.6, 0.1, Math.random() < 0.5 ? 0xffc928 : 0xffffff, 1, 5, 0);
      if (!h.visible && !koWeg) { koWeg = true; const p = h.position; for (let i = 0; i < 26; i++) { const b = i / 26 * 6.283, v = 7 + (i % 3) * 8; glow(p.x, p.y, p.z, Math.cos(b) * v, Math.sin(b) * v, 0, 0.8, i % 2 ? 1.1 : 1.9, 0.1, i % 3 ? 0xfff6c0 : 0xffffff, 1.4, 5, 0); } glow(p.x, p.y, p.z, 0, 0, 0, 0.8, 2, 15, 0xfff2a0, 1.5, 5, 0); }
    } else if (o.houder.parent !== o.fig) { o.fig.add(o.houder); o.houder.scale.setScalar(maat); koWeg = false; }
    // de bel, het doel en de sterren
    const dicht = r.mode === 'race' && !B.ko && !r.finished && !pl.finished && !(B.dom > 0) && !(B.af > 0) && pantser(B); if (belK > 0.6 && !dicht && !B.ko && !(B.dom > 0)) { V2.copy(wx); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; glow(V2.x + Math.cos(a) * 2, V2.y + 2.2 + Math.sin(a) * 2, V2.z, Math.cos(a) * 6 + Math.sin(F.th) * r.v, Math.sin(a) * 6, -Math.cos(F.th) * r.v, 0.4, 0.22, 0.05, i % 2 ? 0xff6a2a : 0xffd23a, 1, 5, 0); } }
    belK += ((dicht ? 1 : 0) - belK) * Math.min(1, dt * (dicht ? 9 : 22)); bel.visible = belK > 0.02; belStof.uniforms.uK.value = belK; belStof.uniforms.uT.value = t; bel.scale.setScalar(0.7 + 0.3 * belK + Math.sin(t * 9) * 0.012);
    const open = r.mode === 'race' && !B.ko && !dicht && belK < 0.3 && !(B.dom > 0) && !(B.af > 0) && !r.finished && !pl.finished && Math.abs(r.prog - pl.prog) < 60 && B.t > 1.2 && !B.stoot && r.prog > pl.prog - 1; openT = open ? openT + dt : 0; doel.visible = open;
    if (open) { doel.position.set(wx.x, wx.y + 1.05 * maat * RS, wx.z); doel.quaternion.copy(camera.quaternion); pijlen.rotation.z = t * 1.6; const inn = 1 + Math.max(0, 1 - openT * 5) * 0.7; doel.scale.setScalar(inn * (1 + Math.sin(t * 8) * 0.06) * maat * 1.12); }
    sterren.visible = B.dom > 0 && !B.ko; if (sterren.visible) { for (let i = 0; i < 5; i++) { const a = t * 5 + i * 1.2566; plek(sterren, i, Math.cos(a) * 0.62, D.hoog * 1.06 + Math.sin(a * 2) * 0.05, Math.sin(a) * 0.62, 0, -a + t * 6, 0, 0.8); } sterren.instanceMatrix.needsUpdate = true; }
    // stoom uit zijn oren zolang hij woest is, en een pluim als hij voluit gaat
    const kw = kop.getWorldPosition(V2); if ((B.boos > 0 || dicht || (B.stoot && B.stoot.f === 'aan')) && o.root.visible && (stoom -= dt) <= 0) { stoom = B.boos > 0 ? 0.045 : 0.16; for (const s of [-1, 1]) spray(kw.x + Math.cos(F.th) * s * 0.7 * maat, kw.y + 0.9, kw.z + Math.sin(F.th) * s * 0.7 * maat, Math.cos(F.th) * s * 3 + Math.sin(F.th) * r.v * 0.9, 2.2, Math.sin(F.th) * s * 3 - Math.cos(F.th) * r.v * 0.9, 1, 0.55); }
    if (B.lach > 0 && lachWas <= 0 && schud) schud(0.12); lachWas = B.lach;

    // zijn spul
    for (const k in meshes) meshes[k].userData.i = 0; let ni = 0, nb = 0;
    if (B.stoot && B.stoot.soort === 'hap' && B.stoot.f !== 'zij') { const p = op(pl.s + 1.6, B.stoot.mik, 0.14), g = 1.75 * (1 + 0.06 * Math.sin(t * 20)); plek(ringen, 0, p.x, p.y, p.z, -Math.atan(p.sl), -p.th, Math.atan(p.bk), g); plek(schijf, 0, p.x, p.y, p.z, -Math.atan(p.sl), -p.th, Math.atan(p.bk), Math.max(0.05, 1.75 * Math.min(1, B.stoot.u))); ni = 1; }   // hier bijt hij
    for (const x of B.spul) {
      if (x.vlucht && x.t < 0) continue; const k = x.k === 'kegel' && x.vlag ? 'vlag' : x.k, m = meshes[k]; if (!m) continue; const i = m.userData.i; if (i >= 16) continue;
      if (k === 'boom' && x.terug == null) {   // een boom aan de kant: hij helt, en valt dan dwars over de baan
        const u = clamp(x.t / x.vlucht, 0, 1), na = x.t - x.vlucht, hoek = PI / 2 * (u ** 2.6 - (na > 0 && na < 0.4 ? Math.abs(Math.sin(na * 7.8)) * 0.07 * (1 - na / 0.4) : 0)), L = (2 * x.r + 1.2) / 9.4; W.main.at(x.s, F); const p = op(x.s, x.kant > 0 ? F.wr + 1 : F.wl - 1, 0.2);
        E.set(0, -p.th, x.kant * hoek); m.setMatrixAt(i, M4.compose(V.set(p.x, p.y, p.z), Q.setFromEuler(E), SC.set(Math.max(0.9, L), L, Math.max(0.9, L)))); m.userData.i = i + 1;
        if (!x.neer && nb < 10) { const b = op(x.s, x.d, 0.14); plek(balk, nb++, b.x, b.y, b.z, -Math.atan(b.sl), -b.th, Math.atan(b.bk), 2 * x.r, 1, 1.5 + 0.2 * Math.sin(t * 16)); }
        if (x.neer && !x.gez) { x.gez = true; if (schud) schud(0.22); burst(p.x - Math.cos(p.th) * x.kant * x.r, p.y + 0.4, p.z - Math.sin(p.th) * x.kant * x.r, 14, 4, 1.5); } continue;
      }
      if (k === 'laser') {   // de lijn ligt dwars over de baan; teruggeslagen krimpt ze tot een schicht
        if (i >= 8) continue; const p = op(x.s, x.d, x.terug != null ? x.h - 0.6 : 0.06), L = x.terug != null ? 0.6 : x.r * Math.min(1, x.t / 0.3), f = 0.92 + 0.08 * Math.sin(t * 40 + i); E.set(-Math.atan(p.sl), -p.th, Math.atan(p.bk)); Q.setFromEuler(E); m.setMatrixAt(i, M4.compose(V.set(p.x, p.y, p.z), Q, SC.set(L, f, f)));
        for (const k2 of [0, 1]) { if (x.terug != null) { m.userData.palen.setMatrixAt(i * 2 + k2, NUL); continue; } const u = (k2 ? 1 : -1) * L; m.userData.palen.setMatrixAt(i * 2 + k2, M4.compose(V.set(p.x + Math.cos(p.th) * u, p.y + Math.sin(Math.atan(p.bk)) * u, p.z + Math.sin(p.th) * u), Q, SC.setScalar(1))); }
        m.userData.i = i + 1; continue;
      }
      let s = x.s, d = x.d, y = x.h, rx = 0, ry = -PI / 2, rz = 0, sc = MAAT[k] || 1;
      if (x.vlucht && !x.neer) {   // onderweg door de lucht: van zijn hand naar de ring
        const u = clamp(x.t / x.vlucht, 0, 1); if (!x.lucht) { s = r.s + (x.s - r.s) * u; d = x.d0 + (x.d - x.d0) * u; }
        if (ni < 10) { const p = op(x.s, x.d, 0.14), g = x.r * (1 + 0.05 * Math.sin(t * 16)); plek(ringen, ni, p.x, p.y, p.z, -Math.atan(p.sl), -p.th, Math.atan(p.bk), g); plek(schijf, ni, p.x, p.y, p.z, -Math.atan(p.sl), -p.th, Math.atan(p.bk), Math.max(0.05, x.r * u)); ni++; }
        rx = x.lucht ? 0 : -t * 7 - i;
      }
      const p = op(s, d, 0), mid = MIDDEN.has(k), basis = SPUL[x.k].r, maat = x.groei ? x.r : k === 'baal' || k === 'kei' ? x.r : k === 'bal' ? 1 : sc;
      if (k === 'pegel' && x.neer) y = -0.35; if (mid) y += k === 'doos' || k === 'echt' ? 1.05 + Math.sin(t * 5 + i) * 0.1 : x.vlucht ? 0.5 : k === 'bal' ? 0.75 : k === 'kokos' ? 0.45 : k === 'kluif' ? 0.7 : maat;
      if (ROLT.has(k) && !x.terug) rx = -(x.t * (x.v || 20) / Math.max(0.5, k === 'bal' ? 0.75 : k === 'kokos' ? 0.5 : maat)) * (k === 'pompoen' ? 0 : 1); if (x.terug != null) rx = t * 16;
      if (k === 'schotel') { ry = t * 4 + i; rz = Math.sin(t * 3 + i * 2) * 0.2; } if (k === 'koe') { ry = x.neer ? -PI / 2 + Math.sin(i * 7) * 0.9 : t * 5 + i; rx = x.neer ? 0 : Math.sin(t * 6 + i) * 0.5; }
      if (k === 'pop') { ry = PI / 2; rz = Math.sin(t * 6 + i) * 0.12; } if (k === 'doos' || k === 'echt') ry = t * 1.3 + i;
      const groei = x.uit ? clamp(x.t / 0.25, 0.3, 1) : 1; E.set(-Math.atan(p.sl) + rx, -p.th, Math.atan(p.bk) + rz); Q.setFromEuler(E); Q2.setFromAxisAngle(Yas, ry); Q.multiply(Q2); m.setMatrixAt(i, M4.compose(V.set(p.x, p.y + y, p.z), Q, SC.setScalar(maat * groei * (k === 'pompoen' && y < 0.3 ? 1 + 0 * basis : 1)))); m.userData.i = i + 1;
      if (x.neer && !x.gez) { x.gez = true; if (!BLIJFT.has(x.k)) { plasL.push({ s: x.s, d: x.d, r: x.r, k: x.k, t: 0 }); if (plasL.length > 10) plasL.shift(); } }
      if (x.neer && !BLIJFT.has(x.k)) { m.setMatrixAt(i, NUL); }
      if ((k === 'reus' || k === 'baal' || k === 'kei') && Math.random() < dt * 22) spray(p.x + (Math.random() - 0.5) * maat, p.y + 0.2, p.z, Math.sin(p.th) * 9, 1.4, -Math.cos(p.th) * 9, 1, 0.8);
    }
    for (const k in meshes) { const m = meshes[k], n = m.userData.i; for (let i = n; i < m.userData.n; i++) m.setMatrixAt(i, NUL); if (n || m.userData.n) m.instanceMatrix.needsUpdate = true; m.userData.n = n; m.visible = n > 0; const q2 = m.userData.palen; if (q2) { for (let i = n * 2; i < (q2.userData.n || 0); i++) q2.setMatrixAt(i, NUL); q2.instanceMatrix.needsUpdate = true; q2.userData.n = n * 2; q2.visible = n > 0; } }
    if (balk) { for (let i = nb; i < (balk.userData.n || 0); i++) balk.setMatrixAt(i, NUL); if (nb || balk.userData.n) balk.instanceMatrix.needsUpdate = true; balk.userData.n = nb; balk.visible = nb > 0; }
    for (const m of [ringen, schijf]) { for (let i = ni; i < (m.userData.n || 0); i++) m.setMatrixAt(i, NUL); if (ni || m.userData.n) m.instanceMatrix.needsUpdate = true; m.userData.n = ni; m.visible = ni > 0; }
    // plassen op de sneeuw
    for (let i = plasL.length - 1; i >= 0; i--) { plasL[i].t += dt; if (plasL[i].t > 5) plasL.splice(i, 1); }
    for (let i = 0; i < 10; i++) { const x = plasL[i]; if (!x) { plassen.setMatrixAt(i, NUL); kern.setMatrixAt(i, NUL); continue; } const p = op(x.s, x.d, 0.09), g = x.r * Math.min(1, 0.4 + x.t * 7); plek(plassen, i, p.x, p.y, p.z, -Math.atan(p.sl), -p.th + i, Math.atan(p.bk), g); plassen.setColorAt(i, KLEUR.set(KL[x.k][0])); if (x.k === 'ei') plek(kern, i, p.x, p.y + 0.02, p.z, -Math.atan(p.sl), -p.th, Math.atan(p.bk), g); else kern.setMatrixAt(i, NUL); }
    plassen.visible = kern.visible = plasL.length > 0; if (plasL.length) { plassen.instanceMatrix.needsUpdate = kern.instanceMatrix.needsUpdate = true; if (plassen.instanceColor) plassen.instanceColor.needsUpdate = true; }
    // munten
    munt.visible = B.munten.length > 0; if (munt.visible) { for (let i = 0; i < 30; i++) { const m = B.munten[i]; if (!m || m.s < pl.s - 12 || (m.weg && B.t - m.weg > 0.22)) { munt.setMatrixAt(i, NUL); continue; } const p = op(m.s, m.d, 1.15 + Math.sin(t * 4 + i) * 0.1), u = m.weg ? (B.t - m.weg) / 0.22 : 0, in0 = clamp((B.koT - i * 0.03) * 4, 0, 1); plek(munt, i, p.x, p.y + u * 1.6, p.z, 0, -p.th - PI / 2 + t * 3 + i * 0.4, 0, in0 * (1 - u) * 1.1); } munt.instanceMatrix.needsUpdate = true; }
    // wat er net gebeurde: vonken, wolkjes, klappen
    for (const e of B.fx) {
      const p = op(e.s, e.d, e.h);
      if (e.soort === 'stuk') { vonken(e.k, p, 16, 6, 0.7, B.vp * 0.55); burst(p.x, p.y, p.z, 7, 3.2, 1, Math.sin(p.th) * B.vp * 0.5, -Math.cos(p.th) * B.vp * 0.5); }
      else if (e.soort === 'plons') { vonken(e.k, p, 14, 5, 0.3, B.vp * 0.3); if (e.k === 'fles') for (let i = 0; i < 12; i++) glow(p.x + (Math.random() - 0.5) * 2, p.y + 0.4, p.z + (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, 1.5 + Math.random() * 2, (Math.random() - 0.5) * 2, 0.9, 0.6, 1.6, 0x7dff5a, 0.55, 0, -0.5); if (e.k === 'pegel') burst(p.x, p.y, p.z, 9, 3.6, 1.1); }
      else if (e.soort === 'au') { const vx = Math.sin(p.th) * r.v, vz = -Math.cos(p.th) * r.v; for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, v = 5 + (i % 3) * 3.5; glow(p.x, p.y + 1, p.z, Math.cos(a) * v * Math.cos(p.th) + vx, Math.sin(a) * v, Math.cos(a) * v * Math.sin(p.th) + vz, 0.5, i % 2 ? 0.5 : 0.28, 0.06, [0xffe03a, 0xffffff, 0xff7a1a][i % 3], 1.2, 5, 0); } glow(p.x, p.y + 1, p.z, vx, 0, vz, 0.28, 1.5, 6.5, 0xfff2b0, 0.9, 0, 0); burst(p.x, p.y - 1, p.z, 16, 5, 1.4, vx * 0.6, vz * 0.6); if (schud) schud(0.3); }
      else if (e.soort === 'ketst') { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; glow(p.x, p.y + 0.6, p.z, Math.cos(a) * 5 + Math.sin(p.th) * r.v, Math.sin(a) * 5, -Math.cos(p.th) * r.v, 0.32, 0.18, 0.05, i % 2 ? 0xff5a2a : 0xffd0a0, 1, 1, 0); } }
      else if (e.soort === 'wand') { burst(p.x, p.y, p.z, 34, 6, 1.9, Math.sin(p.th) * 6, -Math.cos(p.th) * 6); vonken('kei', p, 18, 8); if (schud) schud(0.45); }
      else if (e.soort === 'tand') { vonken('tand', p, 22, 8, 0.3, r.v * 0.6); burst(p.x, p.y, p.z, 16, 4, 1.4, Math.sin(p.th) * r.v * 0.5, -Math.cos(p.th) * r.v * 0.5); if (schud) schud(0.4); }   // hij beet in de grond
      else if (e.soort === 'munt') vonken('munt', p, 7, 3.5, 0.4, pl.v * 0.8);
      else if (e.soort === 'pak') vonken('echt', p, 16, 5, 1, pl.v * 0.7);
    }
    B.fx.length = 0;
    // jij als kikker
    if (po) { const k = pl.kikker > 0 && pl.mode !== 'crash'; if (k !== kikWas) { kikWas = k; kikker.visible = k; const p = po.root.position; for (let i = 0; i < 22; i++) glow(p.x + (Math.random() - 0.5) * 1.6, p.y + 0.5 + Math.random() * 1.4, p.z + (Math.random() - 0.5) * 1.6, Math.sin(F.th) * pl.v + (Math.random() - 0.5) * 4, 1 + Math.random() * 3, -Math.cos(F.th) * pl.v + (Math.random() - 0.5) * 4, 0.5 + Math.random() * 0.3, 0.7, 1.5, i % 2 ? 0x7dff5a : 0xc8a0ff, 0.75, 0, 0); } po.fig.visible = !k; if (k) { kikT += dt; const v = pl.air ? 1.16 : 0.86 + Math.abs(Math.sin(kikT * 9)) * 0.1; kikker.scale.set(2 - v, v, 2 - v); kikker.position.y = 0.06; } }
    // waar zijn mond op het scherm staat (voor de tekstballon in baashud.js)
    kop.getWorldPosition(V2); V2.y += 0.95 * KOP * maat * RS * 0.62; V2.project(camera); tik.mond = { x: V2.x, y: V2.y, zicht: V2.z < 1 && Math.abs(V2.x) < 1.25 && V2.y > -1.2 && !(B.ko && B.koT > 0.9) };
  }
  const KLEUR = new THREE.Color();
  return { slee, speler, tik, mond: () => tik.mond || null, q, H, G, arm /* voor tests */ };
}
