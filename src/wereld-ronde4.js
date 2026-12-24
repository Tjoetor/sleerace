// Gereedschap voor de werelden van ronde 4 (24 dec): stroken langs de piste die de grond volgen (water, tulpen, een dijk, een kade), gevels op één tekenvel, en gloeiende puntjes.
import { baanhulp } from './baanhulp.js';

const PI = Math.PI;
export const bh = (D) => D.bh || (D.bh = baanhulp({ THREE: D.THREE, W: D.W, scene: D.scene, F: D.F, bankY: D.bankY }));
// zet een mesh uit die te ver weg is (view3d.js kijkt elk beeld in deze lijst)
export const brok = ({ scene }, m, ver = 520) => { m.geometry.computeBoundingSphere(); const c = m.geometry.boundingSphere; (scene.userData.brokken = scene.userData.brokken || []).push({ m, x: c.center.x, y: c.center.y, z: c.center.z, r: c.radius, ver }); return m; };
// een hoogte boven de grond in plaats van boven de baan, voor lint(). h = een getal of h(uit, s, kant)
export const opGrond = ({ W, F, bankY, grond }, h) => (f, s, d) => { const y = f.y + bankY(f, d), x = f.x + Math.cos(f.th) * d, z = f.z + Math.sin(f.th) * d, g = grond(x, z).h; W.main.at(s, F); return g - y + (typeof h === 'function' ? (d < 0 ? h(F.wl - d, s, -1) : h(d - F.wr, s, 1)) : h); };
// de vrije stukken van een kant tussen van en tot: zonder spleten, water, tunnels en de binnenweg
export const vrij = ({ W }, van, tot, kant, m = 6) => {
  const weg = [...(W.gaps || []).filter((q) => !(q.path || 0)).map((q) => [q.s0 - 8, q.s1 + 8]), ...(W.zeeen || []).map((q) => [q.s0 - m, q.s1 + m]), ...(W.tunnels || []).filter((q) => !(q.path || 0)).map((q) => [q.s0 - m, q.s1 + m]), ...(kant < 0 ? [[W.sA - 62, W.sB + 62]] : [])];
  let l = [[van, tot]]; for (const [a, b] of weg) l = l.flatMap(([p, q]) => (b <= p || a >= q ? [[p, q]] : [[p, a], [b, q]].filter(([x, y]) => y - x > 8))); return l;
};
// een strook van u0 tot u1 meter buiten de rand. stukken = [[van, tot, kanten], ...]; h = hoogte boven de grond, een getal of h(uit, s, kant)
// klem = [laagst, hoogst] tegenover de baan: dan hangt een strook nooit langs een steile wand omlaag
export const strook = (D, stukken, u0, u1, h, mat, { stap = 4, NW = 2, uvS = 8, uvB = 1, ver = 520, stuk = 150, klem = null } = {}) => {
  const l = [], g = opGrond(D, h), hoog = klem ? (f, s, d) => Math.max(klem[0], Math.min(klem[1], g(f, s, d))) : g; for (const [van, tot, kanten = [-1, 1]] of stukken) for (const k of kanten) for (const [a, b] of vrij(D, van, tot, k)) for (let s = a; s < b - 2; s += stuk) { const m = bh(D).lint(s, Math.min(b, s + stuk), (f) => (k < 0 ? f.wl - u1 : f.wr + u0), (f) => (k < 0 ? f.wl - u0 : f.wr + u1), hoog, mat, { stap, NW, uvS, uvB }); m.receiveShadow = true; l.push(brok(D, m, ver)); } return l;
};
// een muurtje op u meter buiten de rand, van h0 tot h1 boven de grond
export const muur = (D, stukken, u, h0, h1, mat, o = {}) => strook(D, stukken, u, u + 0.03, (uit) => (uit > u + 0.015 ? h1 : h0), mat, { NW: 1, ...o });
// gloeiende puntjes (lampen, sterren, vonken): pos en kl zijn platte rijen
let gloedT = null;
export const lichtpunten = ({ THREE, scene }, pos, kl, maat = 1.4, mist = true) => {
  if (!gloedT) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), z = g.createRadialGradient(32, 32, 0, 32, 32, 32); z.addColorStop(0, 'rgba(255,255,255,1)'); z.addColorStop(0.25, 'rgba(255,255,255,0.75)'); z.addColorStop(0.55, 'rgba(255,255,255,0.22)'); z.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = z; g.fillRect(0, 0, 64, 64); gloedT = new THREE.CanvasTexture(c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(kl, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ size: maat, map: gloedT, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: mist })); m.frustumCulled = false; scene.add(m); return m;
};
// een draaiend rad, een molenkruis: plekken = [[x, y, z, ry, schaal, begin]], as langs de x van het model. Geeft een tick
export const draaiers = ({ THREE, scene, tikken }, geo, mat, plekken, snel = 0.5) => {
  if (!plekken.length) return null; const m = new THREE.InstancedMesh(geo, mat, plekken.length), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), V = new THREE.Vector3(), S = new THREE.Vector3(); m.frustumCulled = false; m.castShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m);
  const leg = (t) => { plekken.forEach(([x, y, z, ry, sc = 1, a = 0, v = 1], i) => m.setMatrixAt(i, M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(a + t * snel * v, ry, 0, 'YXZ')), S.setScalar(sc)))); m.instanceMatrix.needsUpdate = true; }; leg(0); tikken.push(leg); return m;
};
// een plek naast de baan voor een model met zijn voorkant op +x: [x, y, z, ry]. schuin = hoeveel hij naar wie eraan komt draait (0..1,2)
export const kijkend = (q, k, schuin = 0) => -q[3] + (k > 0 ? PI : 0) + k * schuin;
// dikke, zachte wolken die heel traag drijven. lijst = [[x, y, z, draai, [breed, hoog, diep]], ...]; `fijn` = hoe rond de bollen zijn (1 of 2)
export const wolken = ({ THREE, scene, tikken, W }, zetten, lijst, { kleur = 0xffffff, gloed = 0x8a727c, fijn = 1, tempo = 1 } = {}) => {
  if (!lijst.length) return; const p = [], n = [], k = []; for (const [x, y, z, R] of [[0, 0.3, 0, 1], [1.15, 0.1, 0.2, 0.74], [-1.2, 0.12, -0.1, 0.8], [0.45, 0.15, 0.95, 0.68], [-0.5, 0.12, -0.95, 0.66], [2.0, -0.05, -0.1, 0.45], [-2.05, -0.05, 0.25, 0.48]]) { const g = new THREE.IcosahedronGeometry(R, fijn + 1), a = g.attributes.position; for (let i = 0; i < a.count; i++) { p.push(a.getX(i) + x, a.getY(i) * 0.8 + y, a.getZ(i) + z); n.push(a.getX(i) / R, a.getY(i) / R, a.getZ(i) / R); k.push(1, 1, 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(k, 3)); const m = new THREE.MeshLambertMaterial({ color: kleur, emissive: gloed });
  const l = [0, 1].map((i) => zetten(THREE, scene, g, m, lijst.filter((_, j) => j % 2 === i), false)); tikken.push((t) => l.forEach((q, i) => { if (q) { q.position.x = Math.sin(t * 0.16 * tempo + i * 2) * 3.2; q.position.y = Math.sin(t * 0.3 * tempo + i) * 0.4; } })); void W;
};
// vormen met kleur aan elkaar plakken, elk met een eigen matrix: [[geometrie, Matrix4 of null], ...]. Een spiegeling draait de driehoeken terug om
export const samen = (THREE, l) => {
  const uit = { position: [], normal: [], color: [] };
  for (const [g0, m] of l) { const g = g0.index ? g0.toNonIndexed() : g0.clone(); if (m) g.applyMatrix4(m); const om = m && m.determinant() < 0, n = g.attributes.position.count; for (const k of ['position', 'normal', 'color']) { const a = g.attributes[k]; for (let i = 0; i < n; i += 3) for (const j of om ? [i, i + 2, i + 1] : [i, i + 1, i + 2]) uit[k].push(a.getX(j), a.getY(j), a.getZ(j)); } }
  const g = new THREE.BufferGeometry(); for (const k in uit) g.setAttribute(k, new THREE.Float32BufferAttribute(uit[k], 3)); return g;
};
// teken een groep van zetten() enkel tot `ver` meter: voor kleine dingen waar er honderden van staan
export const totVer = ({ scene }, groep, ver) => { if (groep) for (const b of scene.userData.brokken || []) if (b.m.parent === groep) b.ver = Math.min(b.ver, ver); return groep; };
