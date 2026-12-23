// De grijper van Laatste Slee (23 dec): een reuzengrijper zoals op de kermis, aan een kabel uit de wolken. Hij heeft een gezicht: sluw als hij jaagt, tevreden als hij
// iemand beet heeft, en een hoed die bij de berg past. De regels staan in laatst.js; view3d.js maakt dit één keer per wereld aan en roept elk beeld tik() op.
//   op het startscherm en tijdens het aftellen hangt hij voor het veld en klapt met zijn vingers      na GO zweeft hij een eind voor je uit en houdt iedereen in het oog
//   in de laatste tellen hangt hij boven wie als laatste rijdt, met een rood zoeklicht op de sneeuw      op nul slaat hij toe, vliegt over je hoofd en verdwijnt in de wolken
// Er zijn er drie: terwijl de ene nog draagt, zoekt de volgende al.
import { modellen } from './dieren3d.js';
import { vormhulp } from './vormhulp.js';
import { LAATST, laatstBerg } from './laatst.js';

const PI = Math.PI, klem = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const u = klem((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const HANG = 3.3;   // zo hoog hangt zijn kop boven de slee die hij draagt: de vingers sluiten er net onder

// een hoed per berg, bovenop een kop met de kruin op y = 0,95
const HOED = {
  sneeuw: (M, H) => [[H.kom([[0.98, 0], [0.98, 0.3], [0.86, 0.72], [0.45, 1.05], [0.001, 1.12]], 0, 0.5, 0), 0xe5352b], [H.ring(0.93, 0.2, 0, 0.58, 0, PI / 2), 0xffffff], [M.bol(0.34, 0, 1.66, 0), 0xffffff]],
  boer: (M, H) => [[M.rol(1.6, 0.09, 0, 0.62, 0, 0, 0, 0, 1.6, 26), 0xf0cc60], [H.kom([[0.92, 0], [0.86, 0.5], [0.6, 0.72], [0.001, 0.76]], 0, 0.62, 0), 0xf6d878], [H.ring(0.92, 0.1, 0, 0.72, 0, PI / 2), 0xe5352b]],
  tover: (M, H) => [[M.rol(1.65, 0.09, 0, 0.6, 0, 0, 0, 0, 1.65, 24), 0x5a2f96], ...H.slurf([[0, 0.62, 0, 0.86], [0.02, 1.25, 0.05, 0.56], [0.16, 1.8, 0.05, 0.3], [0.5, 2.15, 0, 0.12], [0.86, 2.1, 0, 0.03]], 0x6f3cb8), [H.ring(0.84, 0.1, 0, 0.72, 0, PI / 2), 0xffd23a]],
  ijs: (M, H) => [[H.ring(0.95, 0.14, 0, 0.62, 0, PI / 2), 0xbfeaff], ...Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 2 * PI; return [M.kegel(0.2, i % 2 ? 0.6 : 0.95, Math.cos(a) * 0.93, 0.72 + (i % 2 ? 0.3 : 0.47), Math.sin(a) * 0.93, 0, 0, 0, 5), i % 2 ? 0x7fd0ff : 0xd8f6ff]; })],
  woestijn: (M, H) => [[M.zet(new H.Kegel(1.75, 0.75, 16, 1, true), 0, 1.35, 0), (x, y, z) => (Math.floor((Math.atan2(z, x) + PI) / (2 * PI) * 8 + 0.001) % 2 ? 0xffffff : 0xff6a3a)], [M.bol(0.14, 0, 1.78, 0), 0xffd23a]],
  zwart: (M, H) => [[H.kom([[1.16, 0], [1.02, 0.08], [0.98, 0.4], [0.7, 0.74], [0.001, 0.86]], 0, 0.55, 0), 0xf4f6fa], [M.doos(0.24, 0.12, 1.9, 0, 1.28, 0), 0xe5352b], [M.rol(0.26, 0.24, 0, 0.98, 0.9, PI / 2 - 0.25), 0x2a303c], [M.bol(0.22, 0, 1.0, 0.99, 1, 1, 0.6), 0xfff2a0]],
  kermis: (M, H) => [[M.rol(1.4, 0.1, 0, 0.62, 0, 0, 0, 0, 1.4, 26), 0x2a1c3c], [M.rol(0.8, 1.15, 0, 1.2, 0, 0, 0, 0, 0.92, 24), 0x34234a], [M.rol(0.83, 0.26, 0, 0.8, 0, 0, 0, 0, 0.84, 24), 0xff3f7a]],
  wereld: (M, H) => [[H.kom([[1.04, 0], [0.98, 0.38], [0.7, 0.74], [0.001, 0.9]], 0, 0.52, 0), 0xaeb8c8], [H.ring(1.03, 0.11, 0, 0.58, 0, PI / 2), 0xd89a2a], ...H.twee((s) => H.slurf([[s * 0.95, 0.78, 0, 0.24], [s * 1.4, 0.95, 0, 0.2], [s * 1.62, 1.35, 0, 0.13], [s * 1.55, 1.75, 0, 0.03]], 0xfff3da))],
  dino: (M, H) => [[H.kom([[1.04, 0], [1.0, 0.36], [0.74, 0.7], [0.001, 0.84]], 0, 0.42, 0), 0x55b84a], ...[-0.72, -0.36, 0, 0.36, 0.72].map((z) => [H.plaat([[-0.32, 0], [0.32, 0], [0, 0.62]], 0.12, 0, 1.24 - z * z * 0.7, z, 0, PI / 2), 0xffa02a])],
  ruimte: (M, H) => H.twee((s) => [...H.slurf([[s * 0.4, 0.8, 0, 0.07], [s * 0.62, 1.3, 0, 0.06], [s * 0.95, 1.65, 0, 0.05]], 0xb8bfe0), [M.bol(0.2, s * 0.98, 1.74, 0), s > 0 ? 0xff5ab0 : 0x5af0ff]]),
};

// de grijper als model: maak() geeft er telkens een, met dezelfde vormen. Hij kijkt naar +z (naar de camera achter je), zijn vingers hangen naar beneden. Ook voor tools3d/grijper.mjs
export function grijperModel(THREE, berg) {
  const M = modellen(THREE), H = { ...vormhulp(THREE, M), Kegel: THREE.ConeGeometry }, stof = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x2a2620 }), geel = 0xffc21f, zwart = 0x1b1e28, staal = 0xd3dbe8;
  const streep = (x, y, z) => (Math.floor((Math.atan2(z, x) + PI) / (2 * PI) * 24 + 0.001) % 2 ? zwart : geel), lat = (p) => new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), 24);
  const kopG = M.lijm([[lat([[0.001, -0.62], [0.6, -0.62], [1.0, -0.44]]), 0x3a4254], [lat([[1.0, -0.44], [1.13, -0.32], [1.15, -0.16]]), streep], [lat([[1.15, -0.16], [1.14, 0.12], [1.08, 0.45], [0.84, 0.8], [0.45, 0.98], [0.001, 1.02]]), geel], [M.rol(0.2, 1.7, 0, 1.6, 0), 0x3a4254],
    ...H.twee((s) => [[M.bol(0.38, s * 0.41, 0.5, 0.82, 1, 1.08, 0.6, 16), 0xffffff]]), [H.ring(0.27, 0.065, 0, 0.14, 1.1, 0.1, 0, PI, 16, PI), zwart], ...(HOED[berg] || HOED.kermis)(M, H)]);
  const pupilG = M.lijm(H.twee((s) => [[M.bol(0.2, s * 0.38, 0.5, 1.0, 1, 1.12, 0.45, 12), zwart], [M.bol(0.07, s * 0.38 + 0.07, 0.6, 1.08, 1, 1, 0.5, 8), 0xffffff]]));
  const wenkG = M.lijm([[M.zet(new THREE.CapsuleGeometry(0.085, 0.5, 4, 8), 0, 0, 0, 0, 0, PI / 2), zwart]]);
  const vingerG = M.lijm([[M.bol(0.27, 0, 0, 0), zwart], ...H.slurf([[0, 0, 0, 0.2], [0.62, -0.34, 0, 0.2], [0.98, -1.1, 0, 0.18]], staal), ...H.slurf([[0.98, -1.1, 0, 0.18], [0.92, -1.62, 0, 0.17]], geel), ...H.slurf([[0.92, -1.62, 0, 0.17], [0.78, -2.05, 0, 0.16]], zwart), ...H.slurf([[0.78, -2.05, 0, 0.16], [0.52, -2.5, 0, 0.15]], geel), ...H.slurf([[0.52, -2.5, 0, 0.17], [0.14, -2.84, 0, 0.13], [-0.12, -2.94, 0, 0.03]], 0xe5352b)]);
  const kabelG = new THREE.CylinderGeometry(0.085, 0.085, 90, 6).translate(0, 47, 0), kabelM = new THREE.MeshLambertMaterial({ color: 0x39404e });
  return () => {
    const eigen = stof.clone(); eigen.transparent = true;   // vlak voor de camera wordt hij doorzichtig (altijd al 'transparent': anders moet er midden in de race een nieuwe shader komen)
    const g = new THREE.Group(), kop = new THREE.Group(), m = (geo, naar, mat = eigen) => { const x = new THREE.Mesh(geo, mat); x.castShadow = geo !== kabelG; x.frustumCulled = false; naar.add(x); return x; }; g.rotation.order = 'YXZ'; g.add(kop);
    m(kopG, kop); m(kabelG, g, kabelM); const pupil = m(pupilG, kop), wenk = [1, -1].map((s) => { const x = m(wenkG, kop); x.position.set(s * 0.42, 1.0, 1.0); return x; });
    const vingers = [0, 1, 2, 3].map((i) => { const h = new THREE.Group(); h.rotation.y = PI / 4 + i * PI / 2; const v = m(vingerG, h); v.position.set(0.66, -0.46, 0); g.add(h); return v; });
    return { g, kop, pupil, wenk, vingers, stof: eigen };
  };
}
// boos = 0 (tevreden) tot 1 (sluw)
export const grijperKijk = (c, boos, kx, ky) => { c.wenk.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (0.52 * boos - 0.2 * (1 - boos)); w.position.y = 1.08 - 0.19 * boos; }); c.pupil.position.set(kx, ky, 0); };

export function grijperBeeld({ THREE, W, scene, F, bankY, riders, glow, burst, schud }) {
  const bouw = grijperModel(THREE, laatstBerg(W.id)), maak = () => { const c = bouw(); c.g.visible = false; scene.add(c.g); return { ...c, open: 0.5, off: new THREE.Vector3(), draagt: null, u: 0, boos: 0 }; };
  const alle = [maak(), maak(), maak()], V = new THREE.Vector3(), V2 = new THREE.Vector3(), Q = new THREE.Quaternion(), OM = new THREE.Vector3(0, -1, 0); let jager = alle[0], rol = '', wieWas = null, k = 0, tt = 0, laatst = null;

  // het zoeklicht: een kegel van licht van zijn kop tot op de sneeuw, en een rode ring die krimpt tot hij toeslaat
  const kegel = (() => {
    const g = new THREE.CylinderGeometry(0.16, 1, 1, 26, 5, true).toNonIndexed(), p = g.attributes.position, l = []; g.translate(0, -0.5, 0); for (let i = 0; i < p.count; i++) { const u = 1 + p.getY(i); l.push(1, 0.2 + 0.25 * u, 0.12, 0.15 + 0.85 * u * u); } g.setAttribute('color', new THREE.Float32BufferAttribute(l, 4));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, opacity: 0.3 })); m.frustumCulled = false; m.renderOrder = 4; m.visible = false; scene.add(m); return m;
  })();
  const ringM = new THREE.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: 0.95, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), ring = new THREE.Group(); ring.rotation.order = 'YXZ';
  { const plat = (g) => { g.rotateX(-PI / 2); const m = new THREE.Mesh(g, ringM); m.frustumCulled = false; m.renderOrder = 3; ring.add(m); }; plat(new THREE.RingGeometry(0.88, 1, 44)); for (let i = 0; i < 4; i++) { const g = new THREE.CircleGeometry(0.2, 3), a = i * PI / 2 + PI / 4; g.rotateZ(a + PI); g.translate(Math.cos(a) * 1.16, Math.sin(a) * 1.16, 0); plat(g); } ring.visible = false; scene.add(ring); }

  const op = (path, s, d, h, uit) => { const P = W.paths[path]; P.at(klem(s, 0, P.len - 1), F); uit.set(F.x + Math.cos(F.th) * d, F.y + bankY(F, d) + h, F.z + Math.sin(F.th) * d); return F.th; };
  const draai = (c, th, dt) => { let q = -th - c.g.rotation.y; q -= Math.round(q / (2 * PI)) * 2 * PI; c.g.rotation.y += q * (1 - Math.exp(-6 * dt)); };
  const gezicht = (c, boos, kx, ky, dt) => { c.boos += (boos - c.boos) * (1 - Math.exp(-9 * dt)); grijperKijk(c, c.boos, kx, ky); };
  const vingers = (c, doel, snel, dt) => { c.open += (doel - c.open) * (1 - Math.exp(-snel * dt)); for (const v of c.vingers) v.rotation.z = c.open; };

  const helder = (c, cam, mag) => { const p = c.g.position, a = Math.hypot(p.x - cam.position.x, p.y - 1.5 - cam.position.y, p.z - cam.position.z); c.stof.opacity = mag ? klem((a - 2.2) / 4.2, 0.12, 1) : 1; };
  function tik(R, dt, cam) {
    const L = R.laatst; tt += dt; if (!L) { for (const c of alle) c.g.visible = false; ring.visible = kegel.visible = false; return; }
    if (L !== laatst) { laatst = L; k = 0; wieWas = null; rol = ''; for (const c of alle) { c.draagt = null; c.g.visible = false; } }   // een nieuwe rit
    const pl = R.player, t = (R.t || 0) - (R.t0 || 0), start = pl.mode === 'grid' || (t < 1.1 && !L.k);
    // toeslaan: wie jaagt, draagt nu; een andere neemt de jacht over
    while (k < L.rij.length) {
      const r = L.rij[k++], o = riders.get(r.id), c = jager; c.draagt = r; c.u = 0; jager = alle.find((q) => q !== c && !q.draagt) || alle.find((q) => q !== c && q.draagt !== pl) || c; if (jager !== c) { jager.draagt = null; jager.g.visible = false; } rol = '';
      if (o) { const p = o.root.position; c.off.subVectors(c.g.position, V.copy(p).setY(p.y + HANG)); if (c.off.length() > 9 || !c.g.visible) c.off.set(0, 6, 0); if (burst) burst(p.x, p.y + 0.4, p.z, 26, 4, 1.4); for (let i = 0; i < 16; i++) { const a = Math.random() * 6.283; glow(p.x, p.y + 1.2, p.z, Math.cos(a) * 6, 2 + Math.random() * 5, Math.sin(a) * 6, 0.4 + Math.random() * 0.3, 0.2, 0.05, i % 2 ? 0xffd23a : 0xff5a2a, 1, 4, 12); } }
      if (r === pl && schud) schud(1);
    }
    for (const c of alle) {
      const r = c.draagt; if (!r) continue; const o = riders.get(r.id); c.u += dt;
      if (!o || r.mode === 'weg' || (r.mode !== 'greep' && c.u > 1.5)) { c.draagt = null; c.g.visible = false; continue; }
      c.g.visible = o.root.visible; c.off.multiplyScalar(Math.exp(-26 * dt)); const q = o.root; V2.set(0, HANG, 0).applyQuaternion(q.quaternion); c.g.position.copy(q.position).add(V2).add(c.off); c.g.rotation.set(q.rotation.x * 0.6, q.rotation.y, q.rotation.z); vingers(c, -0.1, 24, dt); gezicht(c, 0, Math.sin(tt * 2) * 0.05, -0.13, dt);
    }
    // de jager
    for (const q of alle) if (q.g.visible) helder(q, cam, q.draagt !== pl && !(L.wie === pl && q === jager));
    const c = jager, jacht = !start && !L.klaar && L.wie && L.over < LAATST.WENK + 0.5, feest = L.klaar && L.win === pl, nu = start ? 'start' : jacht ? 'jacht' : feest ? 'feest' : L.klaar ? 'weg' : 'zweef'; if (c.draagt) { ring.visible = kegel.visible = false; return; }
    let th, hub = 0; const w = L.wie;
    if (nu === 'start') th = op(0, pl.s + 15, Math.sin(tt * 0.7) * 1.1, 5.6 + Math.sin(tt * 1.3) * 0.35, V);
    else if (nu === 'feest') th = op(pl.path, pl.s + 13, Math.sin(tt * 1.6) * 2, 6.2 + Math.abs(Math.sin(tt * 5)) * 0.9, V);
    else if (nu === 'weg') th = op(0, pl.prog + 34, 0, 60, V);
    else if (nu === 'zweef') th = op(0, pl.prog + 36, Math.sin(tt * 0.55) * 7, 14.5 + Math.sin(tt * 0.9) * 1.2, V);
    else { hub = HANG + 1.9 + 8.5 * ss(0, LAATST.WENK, L.over) + (w.h || 0); const o = riders.get(w.id); if (o && o.root.visible) { V.copy(o.root.position); V.y += hub - (w.h || 0); W.paths[w.path].at(w.s, F); th = F.th; } else th = op(w.path, w.s, w.d, hub, V); }
    if (nu !== rol || (nu === 'jacht' && w !== wieWas)) {   // een ander doel: hij vliegt er vloeiend heen vanwaar hij is
      if (!c.g.visible || rol === '') { c.off.set(0, nu === 'start' ? 0 : 45, 0); c.g.rotation.set(0, -th, 0); } else { c.off.subVectors(c.g.position, V); if (c.off.length() > 90) c.off.setLength(90); }
      rol = nu; wieWas = w;
    }
    c.off.multiplyScalar(Math.exp(-(nu === 'jacht' ? 3.4 : 1.6) * dt)); c.g.position.copy(V).add(c.off); c.g.visible = nu !== 'weg' || c.off.length() > 3; draai(c, th, dt); c.g.rotation.x = 0; c.g.rotation.z = Math.sin(tt * 1.7) * 0.07;
    const hap = nu === 'start' ? 0.32 + 0.34 * Math.sin(tt * 3.2) : nu === 'feest' ? 0.3 + 0.35 * Math.sin(tt * 13) : nu === 'jacht' ? 0.5 + 0.16 * Math.sin(tt * (9 + 10 * (1 - L.over / LAATST.WENK))) : 0.35 + 0.12 * Math.sin(tt * 2); vingers(c, hap, 14, dt);
    gezicht(c, nu === 'feest' ? 0 : 1, nu === 'jacht' ? 0 : Math.sin(tt * 0.9) * 0.1, nu === 'jacht' ? -0.16 : -0.08, dt);
    // zoeklicht en ring
    const doel = nu === 'jacht' && L.over < LAATST.WENK && riders.get(w.id); ring.visible = kegel.visible = !!doel;
    if (doel) {
      const u = klem(L.over / LAATST.WENK, 0, 1), straal = 1.5 + 2.1 * u, P = W.paths[w.path]; P.at(klem(w.s, 0, P.len - 1), F); const y = F.y + bankY(F, w.d) + 0.1, x = F.x + Math.cos(F.th) * w.d, z = F.z + Math.sin(F.th) * w.d;
      ring.position.set(x, y, z); ring.rotation.set(-Math.atan(F.sl), -F.th, Math.atan(F.bk || 0)); ring.scale.setScalar(straal * (1 + 0.05 * Math.sin(tt * 18))); ringM.opacity = 0.55 + 0.4 * Math.sin(tt * (10 + 16 * (1 - u)));
      kegel.position.copy(c.g.position); kegel.position.y -= 0.4; V2.set(x, y, z).sub(kegel.position); const lang = V2.length(); kegel.quaternion.copy(Q.setFromUnitVectors(OM, V2.normalize())); kegel.scale.set(straal, lang, straal); kegel.material.opacity = (w === pl ? 0.2 : 0.42) * (0.75 + 0.25 * Math.sin(tt * 14));
    }
  }
  return { tik, HANG };
}
