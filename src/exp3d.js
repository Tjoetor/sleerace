// Wat je in een rit van een expeditie ziet (expeditie.js): wat er op de baan ligt, de boef die voor je uit vliegt en je uitlacht, de lading achter op je slee en de
// lichtjes van het rendier. view3d.js maakt dit één keer per wereld aan en roept elk beeld tik() op. De modellen staan in ding3d.js, de boeven in bazen3d.js.
import { BAZEN } from './baas.js';
import { bazen } from './bazen3d.js';
import { sleeen } from './sleeen3d.js';
import { modellen } from './dieren3d.js';
import { oprapen, lading } from './ding3d.js';
import { muntBeeld } from './goud3d.js';
import { MAAT2, VONK2 } from './ding3db.js';

const PI = Math.PI, KOP = 1.24, klem = (v, a, b) => Math.max(a, Math.min(b, v));
const MAAT = { klok: 1.4, loper: 1.4, kever: 1.5, blad: 1.4, ...MAAT2 };
const VONK = { cadeau: [0xff4a5a, 0x3ad07a, 0x5a9aff, 0xffd23a], klok: [0xffd23a, 0xff5a4a, 0xffffff], bel: [0xffd23a, 0xfff0a0], melk: [0xffffff, 0xd8ecff], kever: [0xffd23a, 0x4ae0f0], juweel: [0xff6a8a, 0x5af0a0, 0x7ac0ff], loper: [0xffd23a, 0xffe9a0], blad: [0x7ae05a, 0xd8f08a], banaan: [0xffe04a, 0xfff3a0], ...VONK2 };
// voor de dingen van het samen-doel (samen.js): hetzelfde model, dezelfde vonken
export const dingBeeld = (THREE, ding, k = 1) => ({ vormen: oprapen(THREE, modellen(THREE))[ding], groot: (MAAT[ding] || 1.15) * k, vonk: VONK[ding] });
const LICHT = [0xff4a55, 0xffe24a, 0x4aff8a, 0x4ad0ff, 0xff7ae6];
// de stapel achter op je slee: elk hoopje dat je opraapt, zie je liggen
const STAPEL = [[-0.2, 0.37, 0.64, 0.2], [0.2, 0.37, 0.64, -0.3], [0, 0.37, 0.93, 0.6], [-0.11, 0.63, 0.7, 0.9], [0.14, 0.63, 0.76, 0.1], [0.01, 0.89, 0.73, 0.5]];

export function expBeeld({ THREE, W, scene, F, bankY, glow, RS }) {
  const q = W.exp, M = modellen(THREE), L = lading(THREE, M), stof = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }), D = q.ding ? oprapen(THREE, M)[q.ding] : null;
  const munt = W.munten ? muntBeeld({ THREE, W, scene, F, bankY, glow, vormen: D, groot: MAAT[q.ding] || 1.15, vonk: VONK[q.ding] }) : null;
  const boef = q.boef ? boefBeeld({ THREE, M, L, W, scene, F, bankY, glow, RS, stof }) : null, stapel = [], P = {}; let slee = null, lampT = 0, heb = 0;
  const speler = (o) => {   // achter op je eigen slee: de lading, of een stapel die groeit
    slee = o; stapel.length = 0;
    if (q.taak === 'heel' && L[q.ding]) { const m = new THREE.Mesh(M.lijm(L[q.ding]()), stof); m.castShadow = true; o.sled.add(m); o.lading = m; }
    else if (q.taak === 'raap') { const g = D.map((f) => M.lijm(f())); STAPEL.forEach(([x, y, z, a], i) => { const m = new THREE.Mesh(g[i % g.length], stof); m.position.set(x, y, z); m.rotation.y = a; m.scale.setScalar(0.001); m.castShadow = true; m.userData.k = 0; o.sled.add(m); stapel.push(m); }); }
  };
  function tik(R, dt, camera) {
    const pl = R.player, E = R.exp, t = W.t || 0; if (!pl) return; if (munt) munt.tik(t, pl); if (boef) boef.tik(R, dt, camera);
    if (E && stapel.length) { heb = E.heb; const n = Math.min(STAPEL.length, Math.ceil(heb / Math.max(1, E.n) * STAPEL.length)); stapel.forEach((m, i) => { const u = m.userData; u.k += ((i < n ? 1 : 0) - u.k) * Math.min(1, dt * 9); m.scale.setScalar(Math.max(0.001, 0.27 * u.k * (1 + 0.5 * Math.sin(Math.min(1, u.k) * PI)))); }); }
    if (slee && slee.lading) slee.lading.rotation.z = Math.sin(t * 9) * 0.03 - klem(pl.vd * 0.03, -0.2, 0.2);
    // wie voor je uit rent, laat een spoor achter: zo zie je ook in het donker waar hij heen ging. Het rendier kerstlichtjes, de ufo licht, en rook na elke deuk
    const o = W.haas; if (!o || o.s - pl.prog > 240) return; lampT -= dt; if (lampT > 0) return; lampT = 0.045; W.main.at(Math.max(0, o.s), P); const soort = o.dier.soort, hang = o.dier.op || 0;
    const uit = (d, h, ...r) => glow(P.x + Math.cos(P.th) * d, P.y + bankY(P, d) + h + hang, P.z + Math.sin(P.th) * d, ...r), w = (k = 1) => (Math.random() - 0.5) * k;
    if (soort === 'ufo') {
      for (const k of [-1, 1]) uit(o.d + k * 1.3 + w(0.4), 1.7, w(2), 0.3, w(2), 0.7, 0.75, 0.1, k > 0 ? 0x7dffb0 : 0xff7af0, 0.9, 0, 0);
      if (Math.random() < o.dier.vang * 0.3) uit(o.d + w(1.4), 2.4, w(2), 2.2, w(2), 1.1, 0.5, 1.5, 0x59606c, 0.55, 4, -0.6);
      if (o.dier.vang && Math.random() < 0.3) uit(o.d + w(2), 2.1, w(9), 3 + Math.random() * 3, w(9), 0.4, 0.18, 0.05, 0xffe27a, 1, 1, 9);
    }
    // de mummie laat zand opstuiven, en hoe vaker je hem pakt, hoe meer windsels er losraken
    if (soort === 'mumslee') {
      for (const k of [-1, 1]) if (Math.random() < 0.6) uit(o.d + k * 0.5 + w(0.3), 0.2, k * (1.6 + Math.random() * 1.8), 0.7 + Math.random(), w(1.5), 0.5, 0.3, 0.8, W.night ? 0xd9a95e : 0xecd09a, 0.45, 4, 2.5);
      if (Math.random() < 0.6) uit(o.d + 0.95 + w(0.3), 2.9 + Math.random() * 0.8, w(0.8), 0.3 + Math.random() * 0.5, w(0.8), 1.1, 0.3, 0.08, 0xffd23a, 1, W.night ? 0 : 1, 0.8);   // de sleutel flonkert: zo zie je hem ook in het donker
      const n = o.dier.vl > 0 ? 3 : Math.random() < 0.12 + o.dier.vang * 0.12 ? 1 : 0; for (let i = 0; i < n; i++) uit(o.d + w(1.4), 1.4 + Math.random() * 2, w(6), 1.5 + Math.random() * 3.5, w(6), 1.3, 0.42, 0.36, [0xfff6dd, 0xeadbb4, 0xffffff][i % 3], 1, 5, 6);
    }
    // onder het rollende ei vliegen bladeren en aarde op
    if (soort === 'aapei') {
      if (Math.random() < 0.7) uit(o.d + w(1), 0.25, w(4), 1.6 + Math.random() * 2, w(3), 0.6, 0.45, 0.95, 0x9a7a52, 0.5, 4, 2);
      const n = o.dier.vl > 0 ? 3 : Math.random() < 0.5 ? 1 : 0; for (let i = 0; i < n; i++) uit(o.d + w(1.6), 0.4 + Math.random() * (o.dier.vl > 0 ? 2.4 : 0.6), w(7), 3 + Math.random() * 3.5, w(6), 1, 0.36, 0.3, [0x4fae4a, 0x8ad05a, 0xd8c05a][Math.floor(Math.random() * 3)], 1, 5, 9);
    }
    // de papegaai verliest veren, en de sleutel blinkt
    if (soort === 'lorre') {
      if (Math.random() < 0.55) uit(o.d + w(0.8), 0.95, w(0.8), 0.3 + Math.random() * 0.5, w(0.8), 0.9, 0.28, 0.06, 0xffd84a, 1, W.night ? 0 : 1, 0.6);
      const n = o.dier.vl > 0 ? 3 : Math.random() < 0.2 + o.dier.vang * 0.08 ? 1 : 0; for (let i = 0; i < n; i++) uit(o.d + w(1.8), 1.4 + Math.random() * 1.2, w(6), 1 + Math.random() * 2.5, w(6), 1.3, 0.34, 0.24, [0xe5253a, 0xffd02a, 0x2470e0][Math.floor(Math.random() * 3)], 1, 5, 4);
    }
    // het spook sleept een sliert mist achter zich aan; wordt het gepakt, dan vliegt er confetti rond
    if (soort === 'boefspook') {
      if (Math.random() < 0.6) uit(o.d + w(0.9), 0.35, w(1.5), 0.5 + Math.random() * 0.7, w(1.5), 0.8, 0.6, 1.5, W.night ? 0xb8a0ff : 0xe8e0ff, 0.5, 4, -0.3);
      const n = o.dier.vl > 0 ? 3 : 0; for (let i = 0; i < n; i++) uit(o.d + w(1.4), 1.2 + Math.random() * 2, w(7), 2 + Math.random() * 3.5, w(7), 1.2, 0.3, 0.26, [0xff5a9e, 0xffd23a, 0x5af0c0, 0x8a5af0][Math.floor(Math.random() * 4)], 1, 5, 6);
    }
    if (soort !== 'rinus') return;
    for (const k of [-1, 1]) { const d = o.d + k * (0.4 + Math.random() * 0.5), h = 2.6 + Math.random() * 0.9 + (o.dier.op || 0); glow(P.x + Math.cos(P.th) * d, P.y + bankY(P, d) + h, P.z + Math.sin(P.th) * d, Math.random() - 0.5, 0.4 + Math.random() * 0.6, Math.random() - 0.5, 1.5, 0.34, 0.1, LICHT[Math.floor(Math.random() * 5)], 1, W.night ? 0 : 2, 0.6); }
  }
  // een hartje kwijt: een deel van de lading vliegt in het rond
  const verlies = () => { if (!slee) return; const p = slee.root.position; for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, v = 2 + Math.random() * 6; glow(p.x, p.y + 1.1, p.z, Math.cos(a) * v, 3 + Math.random() * 5, Math.sin(a) * v, 0.9 + Math.random() * 0.6, 0.34, 0.3, (VONK[q.ding] || VONK.cadeau)[i % (VONK[q.ding] || VONK.cadeau).length], 1, 5, 11); } };
  return { speler, tik, verlies, boef };
}

// De boef: hij zit achterstevoren op zijn vliegende slee, een eind voor je uit, boven wat er op de baan ligt. Hij lacht je uit als je valt, schrikt als jij iets pakt,
// wordt boos als het je begint te lukken, en is het gelukt (of hoort hij niet bij deze rit), dan vliegt hij weg, de lucht in.
function boefBeeld({ THREE, M, L, W, scene, F, bankY, glow, RS, stof }) {
  const id = W.exp.wie, q = BAZEN[id], D = bazen(THREE, M)[id](), maat = q.maat * 1.12, dstof = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), blijft = W.exp.taak === 'raap' || W.exp.taak === 'tel';
  const root = new THREE.Group(), fig = new THREE.Group(), romp = new THREE.Group(), kop = new THREE.Group(), arm = {}, gez = {}, V = new THREE.Vector3();
  const maak = (d, naar, m = stof) => { const x = new THREE.Mesh(d.isBufferGeometry ? d : M.lijm(d), m); x.castShadow = true; naar.add(x); return x; };
  maak(sleeen(THREE, M)[q.slee](), root); fig.rotation.y = -PI / 2; fig.position.y = 0.24; root.add(fig); fig.add(romp); romp.add(kop); maak(D.lijf, romp, dstof); kop.position.set(...D.hals); maak(D.kop, kop);
  for (const k of ['tand', 'tong', 'bril']) if (D[k]) maak(D[k], kop); for (const k in D.gezicht) { gez[k] = maak(D.gezicht[k](), kop); gez[k].castShadow = false; }
  for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(D.schouder[0], D.schouder[1], s * D.schouder[2]); romp.add(a); maak(s > 0 ? D.armR : D.armL, a); arm[s] = a; }
  if (W.exp.exp === 'kst') { const z = maak(L.zak(), root); z.position.set(-0.78, -0.05, -0.35); z.rotation.z = 0.22; }   // de zak met het gat erin
  root.scale.setScalar(RS * maat); root.rotation.order = 'YXZ'; scene.add(root);
  const H = { y: 0, sq: 1, rx: 0, rz: 0, kx: 0, ky: 0, kz: 0, Ru: 0.12, Rt: 1.4, Lu: -0.35, Lt: 0.85 }; let t = 0, lead = 13, d = 0, h = 1.1, weg = 0, valN = 0, hebN = 0, lachT = 0, auT = 0, spoorT = 0, tijd = 0, mond = null, gezNu = '', vd = 0;
  function pose(g, dt) {
    const adem = Math.sin(t * 2.6), sch = Math.sin(t * 24), l = Math.abs(Math.sin(t * 10)), G = g === 'lach' ? { y: l * 0.07, sq: 1 - l * 0.05, kz: 0.3 + l * 0.08, rz: 0.12, Ru: 0.12, Rt: 1.42 + l * 0.12, Lu: -0.35, Lt: 0.85, kx: 0 } : g === 'au' ? { y: 0, sq: 1, kz: -0.1, rz: -0.2, Ru: 1.5 + sch * 0.3, Rt: 0.6, Lu: 1.5 - sch * 0.3, Lt: 0.6, kx: sch * 0.06 }
      : g === 'boos' ? { y: 0, sq: 1, kz: -0.1, rz: 0.05, Ru: 0.55, Rt: 2.2 + sch * 0.35, Lu: 0.55, Lt: 2.2 - sch * 0.35, kx: sch * 0.05 } : { y: 0, sq: 1, kz: 0.02, rz: 0.02 + adem * 0.03, Ru: 0.5 + adem * 0.08, Rt: 0.45 + adem * 0.06, Lu: 0.55 - adem * 0.08, Lt: 0.15, kx: adem * 0.05 };
    G.rx = klem(-vd * 0.05, -0.35, 0.35); G.ky = klem(-d * 0.05, -0.5, 0.5); const k = 1 - Math.exp(-14 * dt); for (const n in G) H[n] += (G[n] - H[n]) * k;
    if (g !== gezNu) { for (const n in gez) gez[n].visible = n === g; gezNu = g; }
    romp.position.y = H.y; romp.rotation.set(H.rx, 0, H.rz); romp.scale.set(2 - H.sq, H.sq, 2 - H.sq); kop.rotation.set(H.kx, H.ky, H.kz); kop.scale.setScalar(KOP); arm[1].rotation.set(-H.Ru, 0, H.Rt); arm[-1].rotation.set(H.Lu, 0, H.Lt);
  }
  function tik(R, dt, camera) {
    const pl = R.player, E = R.exp, start = pl.mode === 'grid' || pl.mode === 'wait'; t += dt; lachT -= dt; auT -= dt;
    if (start) { lead = 13; d = 0; h = 1.1; weg = 0; tijd = 0; valN = pl.crashes || 0; hebN = 0; lachT = auT = 0; root.visible = true; } else tijd += dt;
    if (!root.visible) { mond = null; return; }
    if ((pl.crashes || 0) > valN) { valN = pl.crashes; lachT = 2.2; } if (E && E.heb > hebN) { hebN = E.heb; auT = 0.55; }
    if (!start && !weg && (E && E.klaar || !blijft && tijd > 2.4)) weg = 0.01; if (weg) weg += dt;
    // waarheen? Boven het volgende ding dat hij verloor (of neerzette): zo wijst hij je zonder het te willen de weg
    lead += ((start ? 13 : 27 + 5 * Math.sin(t * 0.6)) - lead) * (1 - Math.exp(-1.5 * dt)) + weg * dt * 26; const s = Math.min(pl.prog + lead, W.main.len - 3); W.main.at(s, F);
    let wil = (F.wl + F.wr) / 2 + Math.sin(t * 0.9) * (F.wr - F.wl) * 0.2; if (!start && !weg) { const l = W.munten || (W.exp.taak === 'tel' ? W.obstacles.filter((o) => o.dier && o.dier.soort === W.exp.ding) : []); let x = null; for (const m of l) if (m.path === 0 && m.s > s - 2 && m.s < s + 70 && (!x || m.s < x.s)) x = m; if (x) wil = x.d * 0.9; } else if (start) wil = 0;
    const d0 = d; d += (wil - d) * (1 - Math.exp(-2.4 * dt)); vd = dt ? (d - d0) / dt : 0; h += ((start ? 1.1 : 1.7 + klem((pl.h || 0) * 0.8, 0, 60)) - h) * (1 - Math.exp(-2.2 * dt)); const y = h + 0.3 * Math.sin(t * 2.1) + weg * weg * 9;
    root.position.set(F.x + Math.cos(F.th) * d, F.y + bankY(F, d) + y, F.z + Math.sin(F.th) * d); root.rotation.set(-Math.atan(F.sl) * 0.6 + (weg ? 0.35 : 0), -F.th, klem(-vd * 0.045, -0.4, 0.4)); if (weg > 3.2) { root.visible = false; mond = null; return; }
    pose(weg || auT > 0 ? 'au' : start || lachT > 0 ? 'lach' : E && E.n && E.heb > E.n * 0.55 ? 'boos' : 'gewoon', dt);
    // wat er uit het gat in de zak valt, en de toverdamp onder de ketel
    spoorT -= dt; if (spoorT <= 0) { spoorT = 0.05; const p = root.position, r = () => (Math.random() - 0.5) * 2, kl = VONK[W.exp.ding] || VONK.cadeau, fx = Math.sin(F.th) * pl.v * 0.8, fz = -Math.cos(F.th) * pl.v * 0.8; glow(p.x + r() * 0.6, p.y + 0.1, p.z + r() * 0.6, fx + r(), -1.5, fz + r(), 0.5, 0.7, 0.15, id === 'tover' ? 0xb07aff : id === 'ruimte' ? 0x7dffb0 : 0xffd27a, 0.9, 2, 0); if (blijft && Math.random() < 0.6) glow(p.x + r(), p.y + 0.6, p.z + r(), fx + r() * 1.5, 1.5, fz + r() * 1.5, 0.9, 0.32, 0.3, kl[Math.floor(Math.random() * kl.length)], 1, 5, 11); }
    kop.getWorldPosition(V); V.y += 0.95 * KOP * maat * RS * 0.62; V.project(camera); mond = { x: V.x, y: V.y, zicht: V.z < 1 && Math.abs(V.x) < 1.25 && V.y > -1.2 && !weg };
  }
  return { tik, mond: () => mond, root };
}
