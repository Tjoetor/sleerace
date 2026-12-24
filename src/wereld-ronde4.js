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
export const strook = (D, stukken, u0, u1, h, mat, { stap = 4, NW = 2, uvS = 8, uvB = 1, ver = 520, stuk = 150 } = {}) => {
  const l = []; for (const [van, tot, kanten = [-1, 1]] of stukken) for (const k of kanten) for (const [a, b] of vrij(D, van, tot, k)) for (let s = a; s < b - 2; s += stuk) { const m = bh(D).lint(s, Math.min(b, s + stuk), (f) => (k < 0 ? f.wl - u1 : f.wr + u0), (f) => (k < 0 ? f.wl - u0 : f.wr + u1), opGrond(D, h), mat, { stap, NW, uvS, uvB }); m.receiveShadow = true; l.push(brok(D, m, ver)); } return l;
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
