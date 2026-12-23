// Losse dingen op en boven de piste die in beide tekenlagen gelijk zijn: ijskoker, buckelpiste, pistenbully, kanon en lawine,
// en de items die op de piste liggen of rollen: ijsplek, lawine-item en de gloed van de ster.
// Eenvoudige vormen, zodat de spelregels zichtbaar zijn; mooier tekenwerk kan later per onderdeel.
// buildProps(THREE, scene, W, mat) -> { update(R, dt) }   mat(hex) geeft een materiaal van de tekenlaag terug.
import { bankY, mogulH, MOG } from './track.js';
import { spookGeo, spookMat } from './toverdecor.js';
import { LAW } from './lawine.js';
import { set as spulSet } from './spullen.js';
import { spullen3d } from './spullen3d.js';

// Boostvlam: twee straalmotoren achter de slee, één boven elke glijder. Van achter gezien (zo kijkt de camera) zie je per motor een blauwe ring
// met een geelwitte kern en een oranje mantel; de staarten wijzen schuin omhoog en naar buiten en flakkeren, met vonken die wegspatten.
// Geen optellende kleuren: op witte sneeuw zou alles wit worden. Beide tekenlagen hangen de vlam aan de slee (+z is achteruit) en roepen
// elk beeld tickFlame aan zolang de boost brandt.
export function makeFlame(THREE) {
  const g = new THREE.Group(), layers = [], embers = [], rings = [];
  const basic = (hex, op) => new THREE.MeshBasicMaterial({ color: hex, transparent: op < 1, opacity: op, depthWrite: op >= 1, side: THREE.DoubleSide });
  const cone = (r, len, hex, op, parent) => { const geo = new THREE.ConeGeometry(r, len, 10, 1, true); geo.rotateX(Math.PI / 2); geo.translate(0, 0, len / 2); const m = new THREE.Mesh(geo, basic(hex, op)); m.userData.prop = true; parent.add(m); return m; };
  for (const sd of [-1, 1]) {
    const jet = new THREE.Group(); jet.position.set(sd * 0.33, 0, 0); jet.rotation.set(-0.42, sd * 0.07, 0);   // staart schuin omhoog, een beetje naar buiten
    layers.push({ m: cone(0.25, 1.9, 0xe5352b, 0.38, jet), k: 1.0 }, { m: cone(0.18, 1.4, 0xff8a1f, 0.6, jet), k: 0.8 }, { m: cone(0.12, 1.0, 0xfff6c8, 0.999, jet), k: 0.6 });
    layers.slice(-3).forEach((l, i) => { l.m.renderOrder = 5 + i; });   // staart, mantel, kern: in die volgorde over elkaar, zodat de kern bovenop ligt
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 6, 14), basic(0x39c6f0, 1)); ring.userData.prop = true; jet.add(ring); rings.push(ring);
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.22, 10), basic(0x2b3340, 1)); nozzle.rotation.x = Math.PI / 2; nozzle.position.z = -0.1; nozzle.userData.prop = true; jet.add(nozzle);
    g.add(jet);
  }
  const eGeo = new THREE.OctahedronGeometry(0.05, 0);
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(eGeo, basic(i % 2 ? 0xffc928 : 0xff6a1f, 0.99)); m.userData.prop = true; g.add(m); embers.push({ m, ph: i / 8, a: i * 2.4, sd: i % 2 ? 1 : -1 }); }
  g.userData = { prop: true, layers, rings, embers, t: Math.random() * 9 };
  g.visible = false;
  return g;
}
export function tickFlame(g, dt) {
  const u = g.userData; u.t += dt;
  for (const l of u.layers) l.m.scale.set(0.88 + Math.random() * 0.24, 0.88 + Math.random() * 0.24, (0.7 + Math.random() * 0.55) * (0.85 + 0.15 * Math.sin(u.t * 40 * l.k)));
  for (const r of u.rings) r.scale.setScalar(1 + Math.sin(u.t * 30) * 0.1);
  for (const e of u.embers) { const q = (u.t * 2.2 + e.ph) % 1; e.m.position.set(e.sd * (0.33 + q * 0.5) + Math.cos(e.a) * 0.08, q * 0.7 + Math.sin(e.a + q * 5) * 0.08, 0.5 + q * 1.5); e.m.material.opacity = 1 - q; e.m.scale.setScalar(1.3 - q); }
}

// Vonken van de powerslide: een gloeiende kern op elke glijder en een waaier van scherven die naar achter, opzij en omhoog wegspatten.
// De kleur toont hoe vol de lading is (wit, geel, oranje, blauw = vol), en hoe voller, hoe verder ze spatten.
export function makeSparks(THREE) {
  const g = new THREE.Group(), bits = [], geo = new THREE.TetrahedronGeometry(0.09, 0); geo.scale(0.55, 0.55, 2.6);   // langgerekte scherf
  for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.userData.prop = true; g.add(m); bits.push({ m, sd, ph: i / 7, a: (i * 0.618) % 1 }); }
  const cores = [-1, 1].map((sd) => { const c = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); c.position.set(sd * 0.3, 0.06, 0.85); c.userData.prop = true; g.add(c); return c; });
  g.userData = { prop: true, bits, cores, t: Math.random() * 9 }; g.visible = false;
  return g;
}
export function tickSparks(g, dt, boost) {
  const u = g.userData, hex = boost < 0.25 ? 0xffffff : boost < 0.6 ? 0xffc928 : boost < 1 ? 0xff8a1f : 0x39c6f0, reach = 0.5 + boost * 0.6; u.t += dt;
  for (const c of u.cores) { c.material.color.setHex(hex); c.scale.setScalar(0.6 + boost * 0.45 + Math.random() * 0.25); }
  for (const b of u.bits) {
    const q = (u.t * 3.2 + b.ph) % 1;
    b.m.position.set(b.sd * (0.3 + q * reach * (0.1 + b.a * 0.4)), 0.06 + q * (1 - q) * 4 * (0.12 + b.a * 0.4) * reach, 0.85 + q * reach * 1.2);
    b.m.rotation.set(-0.7 + q * 1.2, b.sd * 0.5, u.t * 9 + b.ph * 6); b.m.material.color.setHex(hex); b.m.material.opacity = 1 - q * q; b.m.scale.setScalar(0.55 + boost * 0.35);
  }
}

export function buildProps(THREE, scene, W, mat, near = (m) => m) {   // near(materiaal): lost op vlak voor de camera (lawine en grote sneeuwbal vulden anders het beeld)
  const F = {};
  const at = (P, s, d, h = 0) => { P.at(s, F); return [F.x + Math.cos(F.th) * d, F.y + h + bankY(F, d), F.z + Math.sin(F.th) * d]; };
  const add = (m, shadow = true) => { m.userData.prop = true; m.castShadow = shadow; scene.add(m); return m; };
  const box = (w, h, d, hex) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(hex));

  // ---- ijskoker: een halve buis van ijs over de piste. Buiten licht, binnen donker met lichtbogen.
  // Grot (IJsgrot, 7 dec, Andy: "je sleet doorheen elementen"): wat je ziet, volgt nu wat de slee voelt.
  // - de boog loopt mee met de kombocht (anders zakt het plafond aan de hoge kant tot op je hoofd);
  // - aan een open rand (ijsbrug, ijsrand) loopt de wand diep de kloof in, zodat je er niet doorheen valt;
  // - bij de splitsing krijgt elke baan haar eigen boog die op de wal tussen de banen landt, met een ijswand ervoor en erachter.
  const caveFork = (W.tunnels || []).some((t) => (t.cave || t.chute) && t.path === 1);   // ook de bobsleegoot splitst in twee goten
  const pieces = [];
  for (const t of W.tunnels || []) {
    if (caveFork && (t.cave || t.chute) && t.path === 0 && t.s0 < W.sA && t.s1 > W.sB) {
      pieces.push({ t, s0: t.s0, s1: W.sA - 0.01, e0: true }, { t, s0: W.sA, s1: W.sB - 0.01, fork: true }, { t, s0: W.sB, s1: t.s1, e1: true });
    } else pieces.push({ t, s0: t.s0, s1: t.s1, e0: true, e1: true, fork: caveFork && (t.cave || t.chute) && t.path === 1 });
  }
  // afstand van een randpunt tot de andere baan (alleen tussen de splitsing en het samenkomen)
  const other = (p) => {
    const P = W.paths[p], pts = [];
    if (p === 1) for (let s = 0; s <= P.len; s += 2) { P.at(s, F); pts.push([F.x, F.z, (F.wr - F.wl) / 2, F.x + Math.cos(F.th) * (F.wl + F.wr) / 2, F.z + Math.sin(F.th) * (F.wl + F.wr) / 2]); }
    else for (let s = W.sA; s < W.sB; s += 2) { P.at(s, F); pts.push([F.x, F.z, (F.wr - F.wl) / 2, F.x + Math.cos(F.th) * (F.wl + F.wr) / 2, F.z + Math.sin(F.th) * (F.wl + F.wr) / 2]); }
    return pts;
  };
  const others = caveFork ? [other(0), other(1)] : null;
  const gapTo = (pts, x, z) => { let g = 99; for (const q of pts) g = Math.min(g, Math.hypot(x - q[3], z - q[4]) - q[2]); return g; };
  const SEG = 14, RING = SEG + 3;
  const rings = (pc) => {
    const { t } = pc, P = W.paths[t.path], base = t.cave ? 2.6 : t.chute ? 2.2 : 1.7, out = [], ss = [];
    for (let s = pc.s0; s < pc.s1 - 0.5; s += 2) ss.push(s); ss.push(pc.s1);
    for (const s of ss) {
      P.at(s, F); const cx = Math.cos(F.th), sx = Math.sin(F.th);
      let mL = base, mR = base;
      if (pc.fork) {
        const pts = others[1 - t.path];
        mL = Math.max(0.25, Math.min(base, gapTo(pts, F.x + cx * F.wl, F.z + sx * F.wl) / 2));
        mR = Math.max(0.25, Math.min(base, gapTo(pts, F.x + cx * F.wr, F.z + sx * F.wr) / 2));
      }
      if (t.cave && F.eL === 1) mL = 7;   // boven een kloof is de grot breder: wie valt (en de camera erachter) blijft binnen het ijs
      if (t.cave && F.eR === 1) mR = 7;
      const dL = F.wl - mL, dR = F.wr + mR;
      out.push({ s, x: F.x, y: F.y, z: F.z, cx, sx, wl: F.wl, wr: F.wr, bk: F.bk, mid: (dL + dR) / 2, rad: (dR - dL) / 2, mL, mR, openL: t.cave && F.eL === 1, openR: t.cave && F.eR === 1 });
    }
    return out;
  };
  const floorY = (R, d) => R.y + bankY(R, Math.min(R.wr, Math.max(R.wl, d)));
  // Elke wereld haar eigen koker (22 dec): ijs, een houten schuur met een puntdak, een gang van steen, ... De kleuren en de vorm staan in werelden.js.
  const AU = W.goud, SPL = spulSet(W), KOKER = (W.wereld && W.wereld.koker) || (SPL && SPL.koker), HUID = (typeof KOKER === 'function' ? KOKER(W) : KOKER) || {}, GOOT = !AU && SPL && SPL.goot;
  const VORMEN = { schuur: [[-1, 0], [-1, 0.62], [-0.55, 0.9], [0, 1.12], [0.55, 0.9], [1, 0.62], [1, 0]], blok: [[-1, 0], [-1, 0.72], [-0.92, 0.8], [0, 0.8], [0.92, 0.8], [1, 0.72], [1, 0]] };
  const profiel = (R, f, off) => { const l = VORMEN[HUID.vorm], n = l.length - 1, i = Math.min(n - 1, Math.floor(f * n)), u = f * n - i, a = l[i], b = l[i + 1], H = Math.max(7.4, R.rad * 0.82); return [R.mid + (a[0] + (b[0] - a[0]) * u) * (R.rad - off), (a[1] + (b[1] - a[1]) * u) * (H - off)]; };
  // punt k op de boog van ring R, 'off' meter naar binnen; k = -1 en SEG + 1 zijn de voeten (diep de kloof in aan een open rand)
  const vtx = (R, t, k, off) => {
    const hy = t.cave ? 1.0 : 0.82;
    if (k < 0 || k > SEG) {
      const left = k < 0, open = left ? R.openL : R.openR, edge = left ? R.mid - R.rad + off : R.mid + R.rad - off;
      const d = open ? edge + (left ? -16 : 16) : edge;
      return [R.x + R.cx * d, open ? R.y - 80 : floorY(R, edge) - 1.6, R.z + R.sx * d];
    }
    if (!t.cave && HUID.vorm) { const [d, h] = profiel(R, k / SEG, off); return [R.x + R.cx * d, floorY(R, d) - 0.4 + h, R.z + R.sx * d]; }
    const a = Math.PI * k / SEG, rr = R.rad - off, d = R.mid - Math.cos(a) * rr, bump = t.cave ? Math.sin(R.s * 0.37 + k * 1.9) * 0.35 + Math.sin(R.s * 0.11 + k) * 0.5 : 0;
    return [R.x + R.cx * d, floorY(R, d) - 0.4 + Math.sin(a) * (rr + bump) * hy, R.z + R.sx * d];
  };
  const tubeGeo = (rs, t, off) => {
    const pos = [], idx = [];
    for (const R of rs) for (let k = -1; k <= SEG + 1; k++) pos.push(...vtx(R, t, k, off));
    for (let r = 0; r < rs.length - 1; r++) for (let k = 0; k < RING - 1; k++) { const a = r * RING + k, b = a + 1, c = a + RING, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  // bobsleegoot: aan elke rand een ijswand die als een kwartpijp omhoog buigt (straal = de marge van de ring, op de wal tussen twee goten kleiner),
  // met een vlakke rand bovenop. De slee botst onderaan tegen de wand (sim.js), dus ze rijdt er nooit doorheen.
  const iceWall = new THREE.MeshStandardMaterial({ color: AU ? 0xffd05a : GOOT ? GOOT[0] : 0xbfe2f6, roughness: GOOT ? 0.55 : 0.18, metalness: 0.05, side: THREE.DoubleSide });   // ijs, of het spul van de wereld
  const lipMat = mat(AU ? 0xd98a00 : GOOT ? GOOT[1] : 0x2f7de1); lipMat.side = THREE.DoubleSide;
  function chuteWalls(rs) {
    const K = 6;
    for (const sd of [-1, 1]) {
      const pos = [], idx = [], lip = [], lidx = [];
      for (const R of rs) {
        const edge = sd < 0 ? R.wl : R.wr, r = sd < 0 ? R.mL : R.mR, y0 = floorY(R, edge);
        for (let k = 0; k <= K; k++) { const th = (k / K) * Math.PI / 2, d = edge + sd * r * Math.sin(th); pos.push(R.x + R.cx * d, y0 + r - r * Math.cos(th), R.z + R.sx * d); }
        const d1 = edge + sd * r, d2 = d1 + sd * 0.45;   // blauwe rand bovenop, dan recht naar beneden
        for (const [d, y] of [[d1 - sd * 0.05, y0 + r + 0.02], [d2, y0 + r + 0.02], [d2, y0 - 1.5]]) lip.push(R.x + R.cx * d, y, R.z + R.sx * d);
      }
      for (let r = 0; r < rs.length - 1; r++) {
        for (let k = 0; k < K; k++) { const a = r * (K + 1) + k, b = a + 1, c = a + K + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
        for (let k = 0; k < 2; k++) { const a = r * 3 + k, b = a + 1, c = a + 3, d = c + 1; lidx.push(a, c, b, b, c, d); }
      }
      for (const [P3, I, m] of [[pos, idx, iceWall], [lip, lidx, lipMat]]) {
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); g.setIndex(I); g.computeVertexNormals();
        const mesh = add(new THREE.Mesh(g, m)); mesh.receiveShadow = true;
      }
    }
  }
  const RS = new Map();
  const GROT = !AU && SPL && SPL.muur.map((c) => new THREE.Color(c)), GK = new THREE.Color();   // een grot zonder ijs: de steen van de wereld
  const iceOut = mat(AU ? 0xffd98a : GROT ? SPL.muur[1] : 0xcfe6f4); iceOut.side = THREE.DoubleSide;
  const caveIn = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  for (const pc of pieces) {
    const { t } = pc, P = W.paths[t.path], rs = rings(pc); RS.set(pc, rs);
    if (t.chute) { chuteWalls(rs); continue; }
    if (HUID.geen && !t.cave) continue;   // de wereld tekent haar eigen gang (een ribbenkast)
    const outer = add(new THREE.Mesh(tubeGeo(rs, t, 0), t.cave || HUID.buiten == null ? iceOut : new THREE.MeshLambertMaterial({ color: HUID.buiten, side: THREE.DoubleSide }))); outer.receiveShadow = true;
    if (!t.cave) {
      const g = tubeGeo(rs, t, 0.2), m = new THREE.MeshBasicMaterial({ color: HUID.binnen ?? 0x2f4d66, side: THREE.DoubleSide });
      if (HUID.teken) {   // een eigen beeld op de binnenkant: de boog rond één keer, langs de baan om de 8 m opnieuw
        const c = document.createElement('canvas'); c.width = 512; c.height = 256; HUID.teken(c.getContext('2d'), 512, 256); m.map = new THREE.CanvasTexture(c); m.map.colorSpace = THREE.SRGBColorSpace; m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.anisotropy = 4;
        const uv = []; for (const R of rs) for (let k = -1; k <= SEG + 1; k++) uv.push(Math.min(1, Math.max(0, k / SEG)) * (HUID.keer || 2), R.s / 8); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      }
      add(new THREE.Mesh(g, m), false);
    }
    else {
      // grot: binnenkant van gloeiend ijs, lichter onderaan, dieper blauw bovenaan (kleur per hoekpunt, geen licht nodig)
      const g = tubeGeo(rs, t, 0.25), cols = [], pa = g.getAttribute('position');
      for (let i = 0; i < pa.count; i++) { const kk = (i % RING) - 1, k = Math.min(SEG, Math.max(0, kk)), up = kk < 0 || kk > SEG ? 0.9 : Math.sin(Math.PI * k / SEG), n = Math.sin(i * 12.9898) * 0.5 + 0.5; if (GROT) { GK.copy(GROT[0]).lerp(GROT[1], 0.75 - up * 0.5 + n * 0.3); cols.push(GK.r, GK.g, GK.b); } else AU ? cols.push(1.0 - up * 0.2, 0.7 - up * 0.42 + n * 0.12, 0.2 - up * 0.16 + n * 0.05) : cols.push(0.35 - up * 0.25 + n * 0.1, 0.75 - up * 0.35 + n * 0.1, 0.98 - up * 0.2); }   // op een gouden piste is de grot van goud
      g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      add(new THREE.Mesh(g, caveIn), false);
      // ijspegels aan het plafond en kristallen langs de wand. Een pegel hangt nooit lager dan 4,3 m boven de sneeuw
      // (hoofd en camera blijven eronder) en niet boven een schans of spleet, waar je hoger vliegt.
      const peg = new THREE.ConeGeometry(0.35, 1, 5); peg.rotateX(Math.PI); peg.translate(0, -0.5, 0);
      const kri = new THREE.OctahedronGeometry(0.6, 0); kri.scale(0.6, 1.6, 0.6);
      const pegs = [], kris = [], dm = new THREE.Object3D();
      let q = 7 + Math.round(pc.s0);
      const rnd = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
      const nearJump = (s) => W.jumps.some((j) => j.path === t.path && s > j.s - j.len && s < j.s + 60);
      for (let i = 1; i < rs.length - 1; i++) {
        const R = rs[i]; if (R.s < t.s0 + 3 || R.s > t.s1 - 3) continue;
        const jump = nearJump(R.s);
        for (let j = 0; j < 2; j++) {
          const a = Math.PI * (0.3 + rnd() * 0.4), rr = R.rad - 0.35, d = R.mid - Math.cos(a) * rr, y = floorY(R, d) - 0.4 + Math.sin(a) * rr, sxz = 0.6 + rnd() * 0.8, sz2 = 0.6 + rnd() * 0.8, rot = rnd() * 6;
          const len = Math.min(0.6 + rnd() * 1.1, y - floorY(R, d) - 4.3);
          if (jump || len < 0.35) continue;
          dm.position.set(R.x + R.cx * d, y, R.z + R.sx * d); dm.rotation.set(0, rot, 0); dm.scale.set(sxz, len, sz2); dm.updateMatrix(); pegs.push(dm.matrix.clone());
        }
        if (rnd() < 0.6) {
          const sd = rnd() < 0.5 ? -1 : 1, open = sd > 0 ? R.openR : R.openL, m = sd > 0 ? R.mR : R.mL, d = sd > 0 ? R.wr + 1.2 + rnd() * 0.8 : R.wl - 1.2 - rnd() * 0.8;
          const tilt = (rnd() - 0.5) * 0.8, rot = rnd() * 6, lean = 0.3 + rnd() * 0.4, k = 0.7 + rnd() * 1.4;
          if (open || m < 2.4) continue;   // geen kristal boven de kloof of op de wal tussen twee banen
          dm.position.set(R.x + R.cx * d, floorY(R, d) + 0.3, R.z + R.sx * d); dm.rotation.set(tilt, rot, -sd * lean); dm.scale.set(k, k, k); dm.updateMatrix(); kris.push(dm.matrix.clone());
        }
      }
      for (const [geo, list, m] of [[peg, pegs, new THREE.MeshBasicMaterial({ color: AU ? 0xffedb0 : GROT ? SPL.muur[1] : 0xd9f6ff })], [kri, kris, new THREE.MeshBasicMaterial({ color: AU ? 0xffc21a : GROT ? SPL.goot[1] : 0x7fe3ff })]]) {
        if (!list.length) continue;
        const im = new THREE.InstancedMesh(geo, m, list.length); list.forEach((mx, i) => im.setMatrixAt(i, mx)); im.frustumCulled = false; add(im, false);
      }
    }
    // ingang, uitgang en lichtbogen: blokjes langs de boog, als twee verzamelingen (weinig tekenopdrachten)
    const ends = [], lights = [], dummy = new THREE.Object3D();
    rs.forEach((R, i) => {
      const end = (i === 0 && pc.e0) || (i === rs.length - 1 && pc.e1), lit = Math.round((R.s - t.s0) / 2) % (t.cave ? 12 : 8) === 4; if (!end && !lit) return;
      for (let k = 0; k < SEG; k++) {
        if (!t.cave && HUID.vorm) {   // balken langs een rechte wand of een puntdak: van punt tot punt
          const [d0, h0] = profiel(R, k / SEG, end ? -0.3 : 0.45), [d1, h1] = profiel(R, (k + 1) / SEG, end ? -0.3 : 0.45), dm = (d0 + d1) / 2, dh = floorY(R, d1) + h1 - floorY(R, d0) - h0, L = Math.hypot(d1 - d0, dh);
          dummy.position.set(R.x + R.cx * dm, (floorY(R, d0) + floorY(R, d1) + h0 + h1) / 2 - 0.4, R.z + R.sx * dm); dummy.rotation.set(0, -Math.atan2(R.sx, R.cx), Math.atan2(dh, d1 - d0), 'YXZ'); dummy.scale.set(L * 1.06, end ? 0.5 : 0.35, end ? 1.2 : 0.45); dummy.updateMatrix(); (end ? ends : lights).push(dummy.matrix.clone()); continue;
        }
        const a = Math.PI * (k + 0.5) / SEG, r2 = R.rad + (end ? 0.3 : -0.45), d = R.mid - Math.cos(a) * r2, fy = floorY(R, d);
        dummy.position.set(R.x + R.cx * d, fy - 0.4 + Math.sin(a) * r2 * (t.cave ? 1.0 : 0.82), R.z + R.sx * d); dummy.lookAt(R.x + R.cx * R.mid, fy - 0.4, R.z + R.sx * R.mid);
        dummy.scale.set(end ? 1.3 : 0.5, Math.PI * R.rad / SEG * 1.08, 0.45); dummy.updateMatrix(); (end ? ends : lights).push(dummy.matrix.clone());
      }
    });
    const unit = new THREE.BoxGeometry(1, 1, 1);
    for (const [list, m] of [[ends, mat(AU ? 0xe09a08 : HUID.rand ?? 0x39c6f0)], [lights, new THREE.MeshBasicMaterial({ color: AU ? 0xfff0b8 : HUID.licht ?? 0xbff2ff })]]) {
      if (!list.length) continue;
      const im = new THREE.InstancedMesh(unit, m, list.length); list.forEach((mx, i) => im.setMatrixAt(i, mx)); im.frustumCulled = false; add(im, false);
    }
  }
  // splitsing in de grot: een ijswand tussen de grote boog (voor de splitsing) en de twee kleinere bogen erachter, en net zo bij het samenkomen
  if (caveFork) {
    const main = pieces.filter((pc) => pc.t.path === 0 && pc.t.cave), sc = pieces.find((pc) => pc.t.path === 1 && pc.t.cave);
    const capAt = (big, mn, sr, t) => {
      const pts = [];
      for (let k = 0; k <= SEG; k++) pts.push(vtx(big, t, k, 0.1));          // grote boog, van links over de top naar rechts
      for (let k = SEG; k >= 0; k--) pts.push(vtx(mn, t, k, 0.1));           // terug over de boog van de gewone baan (rechts)
      for (let k = SEG; k >= 0; k--) pts.push(vtx(sr, t, k, 0.1));           // en over die van de shortcut (links)
      const ox = big.x, oz = big.z, flat = [], P3 = [];
      for (const p of pts) { const u = (p[0] - ox) * big.cx + (p[2] - oz) * big.sx; if (flat.length && Math.hypot(u - flat[flat.length - 1].x, p[1] - flat[flat.length - 1].y) < 0.05) continue; flat.push(new THREE.Vector2(u, p[1])); P3.push(p); }
      if (flat.length > 3 && flat[0].distanceTo(flat[flat.length - 1]) < 0.05) { flat.pop(); P3.pop(); }
      const tri = THREE.ShapeUtils.triangulateShape(flat, []), pos = [];
      for (const [a, b, c] of tri) pos.push(...P3[a], ...P3[b], ...P3[c]);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: GROT ? SPL.muur[0] : 0x5f9fd0, side: THREE.DoubleSide })), false);
    };
    if (main.length === 3 && sc) {
      const [a, m, b] = main.map((pc) => RS.get(pc)), s = RS.get(sc);
      capAt(a[a.length - 1], m[0], s[0], sc.t);
      capAt(b[0], m[m.length - 1], s[s.length - 1], sc.t);
    }
  }

  // ---- trap (Dorpsafdaling): stenen treden met sneeuw erop. Elke trede is vlak en ligt precies waar de slee ze voelt (mogulH):
  // de bovenkant op de hoogte van de piste aan de rand van de trede, de voorkant valt naar de volgende.
  if ((W.stairs || []).length) {
    const G0 = {}, G1 = {}, list = [];
    for (const z of W.stairs) {
      const P = W.paths[z.path];
      for (let a = z.s0; a < z.s1 - 0.1; a += z.step) {
        const b = Math.min(a + z.step, z.s1); P.at(a, G0); P.at(b, G1); const mid = (a + b) / 2; P.at(mid, F);
        const top = G0.y, bot = G1.y - 0.6, w = G0.wr - G0.wl + 0.8, cd = (G0.wl + G0.wr) / 2;
        list.push([F.x + Math.cos(F.th) * cd, top, bot, F.z + Math.sin(F.th) * cd, F.th, b - a + 0.02, w]);
      }
    }
    // twee verzamelingen (steen en de sneeuw bovenop): weinig tekenopdrachten
    const box = new THREE.BoxGeometry(1, 1, 1), stone = new THREE.InstancedMesh(box, mat(0x8d949c), list.length), snow = new THREE.InstancedMesh(box, mat(0xf4f8fc), list.length);
    const M = new THREE.Matrix4(), Qn = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
    list.forEach(([x, top, bot, z, th, len, w], i) => {
      Qn.setFromAxisAngle(Y, Math.PI / 2 - th);
      M.compose(V.set(x, (top - 0.12 + bot) / 2, z), Qn, Sc.set(len, top - 0.12 - bot, w)); stone.setMatrixAt(i, M);
      M.compose(V.set(x, top - 0.06, z), Qn, Sc.set(len - 0.08, 0.12, w)); snow.setMatrixAt(i, M);
    });
    for (const m of [stone, snow]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; add(m); }
  }

  // ---- dorp (Dorpsafdaling): chalets langs de straatjes, met verlichte ramen naar de piste toe; een stenen brug over de piste;
  // en op het dorpsplein onder de reuzenschans liggen de daken diep onder je in het ravijn.
  if ((W.village || []).length) {
    let q = 11; const rnd = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
    const H = [];   // [x, y, z, yaw, breedte (langs de piste), diepte, hoogte, kleur]
    const WALLS = [0xe9dcc3, 0x8a5c3c, 0xd9c7a8, 0x6f4a34, 0xf0e6d2, 0xc9b08a];
    for (const z of W.village) {
      const P = W.paths[z.path];
      for (let s = z.s0 + 6; s < z.s1 - 4; s += 12 + rnd() * 3) for (const sd of [-1, 1]) {
        P.at(s, F); if ((sd < 0 ? F.eL : F.eR) === 1) continue;
        if ((W.overpasses || []).some((o) => Math.abs(o.s - s) < 9) || (W.gaps || []).some((g) => s > g.s0 - 6 && s < g.s1 + 6)) continue;
        const wd = 8 + rnd() * 2, dp = 7 + rnd() * 2, hg = 6 + rnd() * 3, d = sd < 0 ? F.wl - 4 - dp / 2 : F.wr + 4 + dp / 2;
        H.push([F.x + Math.cos(F.th) * d, F.y - 1.2, F.z + Math.sin(F.th) * d, F.th, wd, dp, hg + 1.2, WALLS[Math.floor(rnd() * WALLS.length)], sd]);
      }
    }
    // dorpsplein in het ravijn: daken die je onder je ziet als je over de reuzenschans vliegt
    for (const g of W.gaps || []) {
      if (!(W.village || []).some((z) => g.s0 > z.s0 - 20 && g.s0 < z.s1 + 20)) continue;
      const P = W.paths[g.path]; P.at(g.s0, F); const yTop = F.y - 3;
      for (const [o, d] of [[7, -4.5], [9, 4.5], [21, -4], [23, 5]]) { P.at(g.s0 + o, F); H.push([F.x + Math.cos(F.th) * d, yTop - 26, F.z + Math.sin(F.th) * d, F.th + (rnd() - 0.5) * 0.3, 7.5, 7, 26 - 3.4, WALLS[Math.floor(rnd() * WALLS.length)], 0]); }
    }
    const wallG = new THREE.BoxGeometry(1, 1, 1); wallG.translate(0, 0.5, 0);
    const roofG = new THREE.CylinderGeometry(0, 0.78, 0.5, 4, 1); roofG.rotateY(Math.PI / 4); roofG.translate(0, 0.25, 0);   // vierkante piramide met sneeuw
    const winG = new THREE.PlaneGeometry(1.1, 1.3);
    const walls = new THREE.InstancedMesh(wallG, new THREE.MeshStandardMaterial({ roughness: 0.9 }), H.length);
    const roofs = new THREE.InstancedMesh(roofG, new THREE.MeshStandardMaterial({ color: 0xf6f9fd, roughness: 0.85 }), H.length);
    const wins = new THREE.InstancedMesh(winG, new THREE.MeshBasicMaterial({ color: 0xffcf73 }), H.length * 2);
    const M = new THREE.Matrix4(), Qn = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
    H.forEach(([x, y, z, th, wd, dp, hg, col, sd], i) => {
      Qn.setFromAxisAngle(Y, Math.PI / 2 - th);
      M.compose(V.set(x, y, z), Qn, Sc.set(wd, hg, dp)); walls.setMatrixAt(i, M); walls.setColorAt(i, c.setHex(col));
      M.compose(V.set(x, y + hg, z), Qn, Sc.set(wd * 1.25, 4.2, dp * 1.25)); roofs.setMatrixAt(i, M);
      // twee ramen in de gevel naar de piste toe
      const nx = -Math.cos(th) * sd, nz = -Math.sin(th) * sd, fx = Math.sin(th), fz = -Math.cos(th);
      for (let k = 0; k < 2; k++) {
        const o = (k ? 1 : -1) * wd * 0.22, px = x + nx * (dp / 2 + 0.03) + fx * o, pz = z + nz * (dp / 2 + 0.03) + fz * o;
        Qn.setFromAxisAngle(Y, Math.atan2(nx, nz)); M.compose(V.set(px, y + Math.min(hg - 1.5, 3.4), pz), Qn, Sc.set(sd ? 1 : 0, sd ? 1 : 0, 1)); wins.setMatrixAt(i * 2 + k, M);
      }
    });
    for (const m of [walls, roofs]) { m.castShadow = true; m.receiveShadow = true; add(m); }
    add(wins, false);
    // stenen brug: een boog over de straat, de pijlers staan naast de piste en het dek hangt hoog genoeg (6 m) om onderdoor te rijden
    const brugM = mat(0x9b8f83);
    for (const o of W.overpasses || []) {
      const P = W.paths[o.path]; P.at(o.s, F); const w = F.wr - F.wl, mid = (F.wl + F.wr) / 2;
      const deck = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, w + 12), brugM); deck.position.set(F.x + Math.cos(F.th) * mid, F.y + 6.6, F.z + Math.sin(F.th) * mid); deck.rotation.y = Math.PI / 2 - F.th; add(deck);
      const snowL = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.3, w + 12), mat(0xf6f9fd)); snowL.position.copy(deck.position); snowL.position.y += 0.82; snowL.rotation.copy(deck.rotation); add(snowL);
      for (const sd of [-1, 1]) {
        const d = sd < 0 ? F.wl - 3.2 : F.wr + 3.2, pil = new THREE.Mesh(new THREE.BoxGeometry(3.0, 9, 2.6), brugM);
        pil.position.set(F.x + Math.cos(F.th) * d, F.y + 6 - 4.5 - 0.1, F.z + Math.sin(F.th) * d); pil.rotation.y = Math.PI / 2 - F.th; add(pil);
      }
    }
  }

  // ---- optakeling (IJsgrot): een ketting van donkere latjes in het midden en twee rails, zoals bij een rollercoaster
  for (const l of W.lifts || []) {
    if (l.v || (W.arena && W.arena.berg)) continue;   // het turbotapijt en de vlucht van het kanon (Sneeuwballenberg) zijn geen optakeling
    const P = W.paths[l.path], lat = new THREE.BoxGeometry(1.6, 0.12, 0.28), rail = new THREE.BoxGeometry(0.22, 0.2, 2.05), lats = [], rails = [], dm = new THREE.Object3D();
    for (let s = l.s0; s < l.s1; s += 1) { const p = at(P, s, 0, 0.04); P.at(s, F); dm.position.set(p[0], p[1], p[2]); dm.rotation.set(-Math.atan(F.sl), -F.th, 0, 'YXZ'); dm.scale.set(1, 1, 1); dm.updateMatrix(); lats.push(dm.matrix.clone()); }
    for (let s = l.s0; s < l.s1; s += 2) for (const sd of [-1.1, 1.1]) { const p = at(P, s + 1, sd, 0.08); P.at(s + 1, F); dm.position.set(p[0], p[1], p[2]); dm.rotation.set(-Math.atan(F.sl), -F.th, 0, 'YXZ'); dm.updateMatrix(); rails.push(dm.matrix.clone()); }
    for (const [geo, list, hex] of [[lat, lats, 0x2b3340], [rail, rails, 0x8d99a6]]) { const im = new THREE.InstancedMesh(geo, mat(hex), list.length); list.forEach((mx, i) => im.setMatrixAt(i, mx)); im.frustumCulled = false; add(im, false); }
  }

  // ---- buckelpiste: zachte bobbels, precies de vorm waar de slee over rijdt (mogulH in track.js)
  if ((W.moguls || []).length) {
    const N = 10, pos = [], idx = [];
    for (const z of W.moguls) {
      const P = W.paths[z.path];
      for (const b of z.bumps) {
        const o = pos.length / 3;
        for (let i = 0; i <= N; i++) for (let k = 0; k <= N; k++) {
          const u = i / N * 2.2 - 1.1, v = k / N * 2.2 - 1.1, s = b.s + u * MOG.ls, d = b.d + v * MOG.ld, edge = Math.abs(u) > 1 || Math.abs(v) > 1;
          const p = at(P, s, d, edge ? -0.06 : mogulH(W, z.path, s, d) + 0.01); pos.push(p[0], p[1], p[2]);
        }
        for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) { const a = o + i * (N + 1) + k, c = a + N + 1; idx.push(a, a + 1, c, a + 1, c + 1, c); }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = mat(0xe4edf8); m.side = THREE.DoubleSide;   // iets blauwer dan de piste, anders zie je de bobbels niet
    const mesh = add(new THREE.Mesh(g, m)); mesh.receiveShadow = true;
  }

  // ---- pistenbully: steekt heen en weer de piste over (de plek komt uit W.obstacles, die de spelcode bijwerkt)
  const bullies = [];
  for (const o of W.obstacles) {
    if (!o.mover) continue;
    const g = new THREE.Group();
    if (W.mood === 'spook') { const m = new THREE.Mesh(spookGeo(THREE), spookMat(THREE)); m.scale.setScalar(1.5); m.position.y = 2.3; m.userData.prop = true; m.renderOrder = 3; g.add(m); g.userData.prop = true; scene.add(g); bullies.push({ o, g, last: 0, spook: m }); continue; }   // in het Spookbos steekt er een spook over
    const body = box(3.6, 1.3, 2.3, 0xd8322a); body.position.y = 1.25; g.add(body);
    const cab = box(1.7, 1.25, 2.0, 0x1f2c38); cab.position.set(-0.5, 2.5, 0); g.add(cab);
    const roof = box(1.9, 0.18, 2.2, 0xf7fbff); roof.position.set(-0.5, 3.2, 0); g.add(roof);
    for (const sd of [-1, 1]) { const tr = box(4.0, 0.75, 0.6, 0x16181d); tr.position.set(0, 0.38, sd * 1.05); g.add(tr); }
    const blade = box(0.35, 1.0, 3.0, 0xffc928); blade.position.set(2.15, 0.6, 0); g.add(blade);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), new THREE.MeshBasicMaterial({ color: 0xff8a1f })); lamp.position.set(-0.5, 3.45, 0); g.add(lamp);
    g.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.userData.prop = true; } }); g.userData.prop = true; scene.add(g);
    bullies.push({ o, g, last: 0 });
  }

  // ---- kanon: een schuine loop waar je inrijdt
  for (const c of W.cannons || []) {
    const P = W.paths[c.path], p = at(P, c.s, c.d), g = new THREE.Group(), big = c.s1 != null;   // big: het reuzenkanon onderaan de Sneeuwballenberg, schiet je steil terug naar de top
    const tube = new THREE.CylinderGeometry(1.55, 1.8, 5.6, 18, 1, true), dark = mat(0x2b2f38); dark.side = THREE.DoubleSide;
    const barrel = new THREE.Mesh(tube, dark); barrel.position.set(0, 1.9, 0); barrel.rotation.x = -(Math.PI / 2 - 0.6); g.add(barrel);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.5, 18, 1, true), mat(0xd8322a)); ring.material.side = THREE.DoubleSide; ring.position.set(0, 1.9 + Math.sin(0.6) * 2.5, -Math.cos(0.6) * 2.5); ring.rotation.x = barrel.rotation.x; g.add(ring);
    for (const sd of [-1, 1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.35, 14), mat(0x4a3626)); wh.rotation.z = Math.PI / 2; wh.position.set(sd * 2.0, 1.2, 0.6); g.add(wh); }
    if (big) { barrel.rotation.x = ring.rotation.x = -(Math.PI / 2 - 1.15); ring.position.set(0, 1.9 + Math.sin(1.15) * 2.5, -Math.cos(1.15) * 2.5); g.scale.setScalar(3.4); }
    g.position.set(p[0], p[1] + (big ? -1.2 : 0), p[2] + 0); g.rotation.y = -F.th;
    g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.userData.prop = true; } }); g.userData.prop = true; scene.add(g);
  }

  // sneeuwbrokken die de lawine voor de speler uit gooit (r.rocks): een rode ring en een schaduw waar er een neerkomt, dan de brok zelf
  const rockPool = [];
  {
    // een bobbelige sneeuwklomp: een fijne bol waarvan elk punt wat naar binnen of buiten schuift; de normalen wijzen van het midden weg, zodat hij rond oogt
    const lump = (r, seed) => { const g2 = new THREE.IcosahedronGeometry(r, 2), p = g2.attributes.position, n = g2.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.13 * Math.sin(x * 4.1 / r + seed) * Math.cos(y * 3.7 / r + seed * 2) + 0.09 * Math.sin(z * 6.3 / r + seed * 3), l = Math.hypot(x, y, z); p.setXYZ(i, x * k, y * k * 0.88, z * k); n.setXYZ(i, x / l, y / l, z / l); } return g2; };
    const ringGeo = new THREE.RingGeometry(1.45, 1.95, 28), shGeo = new THREE.CircleGeometry(1.4, 20);
    ringGeo.rotateX(-Math.PI / 2); shGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 5; i++) {
      const rock = new THREE.Group(), body = new THREE.Mesh(lump(1.2, i * 1.7), mat(0xe9f1fa)); body.castShadow = true; body.userData.prop = true; rock.add(body);
      for (let k = 0; k < 3; k++) { const a = k * 2.1 + i, m = new THREE.Mesh(lump(0.5 + (k % 2) * 0.15, k + i), mat(k % 2 ? 0xd3e1f1 : 0xf6faff)); m.position.set(Math.cos(a) * 0.95, -0.25 + k * 0.3, Math.sin(a) * 0.95); m.userData.prop = true; rock.add(m); }
      const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xe5352b, transparent: true, opacity: 0.85, depthWrite: false }));
      const sh = new THREE.Mesh(shGeo, new THREE.MeshBasicMaterial({ color: 0x1c2a40, transparent: true, opacity: 0.35, depthWrite: false }));
      for (const m of [rock, ring, sh]) { m.userData.prop = true; m.visible = false; scene.add(m); }
      ring.rotation.order = sh.rotation.order = 'YXZ';
      rockPool.push({ rock, ring, sh });
    }
  }
  // stuifsneeuw: wolkjes die van achter de camera langs de slee naar voren jagen; hoe dichter de lawine, hoe meer
  const puffs = [];
  {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    { const c = cv.getContext('2d'), gr = c.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); }
    const pm = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.6, depthWrite: false });
    for (let i = 0; i < 20; i++) { const m = new THREE.Sprite(pm); m.userData.prop = true; m.visible = false; scene.add(m); puffs.push({ m, u: (i * 0.618) % 1, ph: (i * 0.377) % 1, h: 0.3 + (i * 29 % 10) / 10 * 2.2, r: 1.1 + (i * 13 % 10) / 10 * 1.6 }); }
  }
  let avT = 0;

  // ---- items: ijsplek (platte lichtblauwe schijf met een witte rand), lawine-item (grote rollende sneeuwbal met brokken), ster (gouden gloed om de slee)
  // In een wereld zonder sneeuw is dat modder, knikkers, een hooibaal, ... (spullen3d.js)
  const icePool = [], lawPool = [], starPool = [], SP = SPL, V3 = SP && spullen3d(THREE), plasG = SP && V3.plas(SP.plas), rolG = SP && V3.rol(SP.rol), eigenM = SP && new THREE.MeshLambertMaterial({ vertexColors: true }), rolM = SP && near(new THREE.MeshLambertMaterial({ vertexColors: true })), letopG = SP && V3.letop(), letopM = SP && new THREE.MeshBasicMaterial({ vertexColors: true });
  for (let i = 0; i < 12; i++) {
    const g = new THREE.Group();
    if (SP) { const m = new THREE.Mesh(plasG, eigenM), tw = new THREE.Mesh(letopG, letopM); m.userData.prop = tw.userData.prop = true; m.receiveShadow = true; tw.position.y = 1.0; g.userData.tw = tw; g.add(m, tw); g.rotation.order = 'YXZ'; g.visible = false; g.userData.prop = true; scene.add(g); icePool.push(g); continue; }
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.95, 0.05, 22), new THREE.MeshBasicMaterial({ color: 0xffffff })), ice = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 0.08, 22), new THREE.MeshBasicMaterial({ color: 0x7fd4ff }));
    rim.userData.prop = ice.userData.prop = true; g.add(rim, ice); g.rotation.order = 'YXZ'; g.visible = false; g.userData.prop = true; scene.add(g); icePool.push(g);
  }
  for (let i = 0; i < 3; i++) {
    if (SP) { const g = new THREE.Group(), m = new THREE.Mesh(rolG, rolM); m.userData.prop = true; m.castShadow = true; g.add(m); g.visible = false; g.userData.prop = true; g.rotation.order = 'YXZ'; scene.add(g); lawPool.push(g); continue; }
    const g = new THREE.Group(), core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 1), near(mat(0xf4f8ff))); core.userData.prop = true; core.castShadow = true; g.add(core);
    for (let k = 0; k < 7; k++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55 + (k % 3) * 0.2, 0), near(mat(k % 2 ? 0xffffff : 0xdfe9f4))); const a = k * 0.9; l.position.set(Math.cos(a) * 1.7, Math.sin(a * 1.7) * 1.2, Math.sin(a) * 1.7); l.userData.prop = true; g.add(l); }
    g.visible = false; g.userData.prop = true; g.rotation.order = 'YXZ'; scene.add(g); lawPool.push(g);
  }
  {
    const shape = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 + Math.PI / 2, rr = k % 2 ? 0.13 : 0.3; shape[k ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
    const sGeo = new THREE.ShapeGeometry(shape), hGeo = new THREE.SphereGeometry(1.35, 14, 10);
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group(), halo = new THREE.Mesh(hGeo, new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.16, depthWrite: false })), bits = [];
      halo.userData.prop = true; g.add(halo);
      for (let k = 0; k < 10; k++) { const m = new THREE.Mesh(sGeo, new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, side: THREE.DoubleSide })); m.userData.prop = true; g.add(m); bits.push(m); }
      g.userData = { prop: true, halo, bits }; g.visible = false; scene.add(g); starPool.push(g);
    }
  }
  // ijsplek: een fonkeling erboven, zodat je ze van ver ziet liggen
  if (!SP) for (const g of icePool) { const tw = new THREE.Group(); for (const r of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.09, 0.09), new THREE.MeshBasicMaterial({ color: 0xffffff })); b.rotation.z = r; b.userData.prop = true; tw.add(b); } tw.position.y = 1.0; tw.userData.prop = true; g.add(tw); g.userData.tw = tw; }

  function update(R, dt) {
    for (const b of bullies) {
      const P = W.paths[b.o.path]; P.at(b.o.s, F);
      if (b.spook) { const v = b.o.d - b.last; b.last = b.o.d; b.g.position.set(F.x + Math.cos(F.th) * b.o.d, F.y + Math.sin(avT * 2.3 + b.o.s) * 0.35, F.z + Math.sin(F.th) * b.o.d); b.g.rotation.y = -F.th; const op = R.player.s - b.o.s; b.g.visible = !(R.player.path === b.o.path && op > 0.4 && op < 14);   // ben je erdoor, dan is het weg: anders vult het laken even het hele beeld
        b.spook.rotation.z += (Math.max(-0.35, Math.min(0.35, -v * 3)) - b.spook.rotation.z) * 0.1; continue; }
      b.g.position.set(F.x + Math.cos(F.th) * b.o.d, F.y, F.z + Math.sin(F.th) * b.o.d);
      const dir = b.o.d >= b.last ? 1 : -1; if (Math.abs(b.o.d - b.last) > 1e-4) b.g.rotation.y = -F.th + (dir > 0 ? 0 : Math.PI); b.last = b.o.d;
    }
    const pl = R.player; avT += dt;
    // items op de piste
    let ni = 0, nl = 0, ns = 0;
    for (const b of R.balls) {
      if (b.kind === 1 && ni < icePool.length) {
        const g = icePool[ni++], P = W.paths[b.path]; P.at(b.s, F);
        g.position.set(F.x + Math.cos(F.th) * b.d, F.y + 0.07 + bankY(F, b.d), F.z + Math.sin(F.th) * b.d); g.rotation.y = Math.PI / 2 - F.th; g.rotation.z = -Math.atan(F.sl); g.visible = true;
        g.userData.tw.rotation.y = avT * 3; g.userData.tw.scale.setScalar(0.8 + Math.abs(Math.sin(avT * 4 + ni)) * 0.7);
      } else if (b.kind === 2 && nl < lawPool.length) {
        const up = b.hang ? Math.min(1, b.hang / 0.5) : 0;   // boven haar doel springt ze op, zodat wie voorop rijdt ze ziet komen
        const g = lawPool[nl++], p = at(W.paths[b.path], b.s + up * 3, b.d, 1.9 + up * 4.2); g.position.set(p[0], p[1] + Math.abs(Math.sin(avT * 9)) * 0.5 * (1 - up), p[2]); g.rotation.y = -F.th; g.rotation.x = -avT * 9; g.visible = true;   // rolt naar voren, naar haar doel toe
      }
    }
    for (const r of R.racers) if (r.star > 0 && r.mode !== 'done' && ns < starPool.length) {
      const g = starPool[ns++], p = at(W.paths[r.path], r.s, r.d, (r.h || 0) + 1.1), u = g.userData; g.position.set(p[0], p[1], p[2]); g.visible = true;
      const fade = Math.min(1, r.star / 0.6);   // de laatste halve seconde dooft ze uit
      u.halo.material.opacity = 0.16 * fade; u.halo.scale.setScalar(1 + Math.sin(avT * 12) * 0.08);
      u.bits.forEach((m, k) => { const a = avT * (k % 2 ? 5 : -4) + k * 0.63, rr = 1.25 + Math.sin(avT * 3 + k) * 0.25; m.position.set(Math.cos(a) * rr, Math.sin(avT * 2.3 + k * 1.3) * 0.9, Math.sin(a) * rr); m.rotation.set(0, avT * 5 + k, Math.sin(avT * 4 + k) * 0.5); m.material.color.setHSL((avT * 0.6 + k / 10) % 1, 1, 0.55); m.material.opacity = fade; m.scale.setScalar(0.8 + Math.abs(Math.sin(avT * 9 + k * 2)) * 0.9); });
    }
    for (let i = ni; i < icePool.length; i++) icePool[i].visible = false;
    for (let i = nl; i < lawPool.length; i++) lawPool[i].visible = false;
    for (let i = ns; i < starPool.length; i++) starPool[i].visible = false;
    // sneeuwbrokken en stuifsneeuw van de lawine achter de speler
    {
      const rocks = pl.av != null && pl.rocks ? pl.rocks : [], P = W.paths[pl.path];
      rockPool.forEach((o, i) => {
        const k = rocks[i]; o.rock.visible = o.ring.visible = o.sh.visible = false; if (!k) return;
        P.at(k.s, F); const x = F.x + Math.cos(F.th) * k.d, y = F.y + bankY(F, k.d), z = F.z + Math.sin(F.th) * k.d, fall = Math.max(0, k.t);
        o.rock.visible = true; o.rock.position.set(x, y + 1.0 + fall * fall * 22, z); o.rock.rotation.set(avT * 4 + i, i, avT * 3);
        if (fall > 0) { for (const m of [o.ring, o.sh]) { m.visible = true; m.position.set(x, y + 0.09, z); m.rotation.y = Math.PI / 2 - F.th; m.rotation.z = -Math.atan(F.sl); } o.sh.scale.setScalar(1 - fall * 0.6); o.ring.scale.setScalar(1 + (Math.sin(avT * 16) + 1) * 0.08); }
      });
      const gap = pl.av != null ? pl.s - pl.av : 99, near = pl.av != null && !W.jager ? Math.min(1, Math.max(0, 1 - (gap - 5) / (LAW.druk - 2))) : 0, n = Math.round(puffs.length * near);   // de drukgolf: hoe dichter ze zit, hoe meer er langs je heen jaagt
      puffs.forEach((q, i) => {
        q.m.visible = i < n; if (i >= n) return;
        const f = (avT * 1.5 + q.ph) % 1, s = pl.s + 1 + f * 44; P.at(Math.max(0, s), F);
        let d = F.wl + 0.5 + q.u * (F.wr - F.wl - 1); if (Math.abs(d - pl.d) < 3) d = pl.d + (d < pl.d ? -3 : 3);   // niet in het spoor van de speler: daar moeten de brokken te zien zijn
        const sc = q.r * Math.min(1, f * 6) * (1.4 - f);
        q.m.position.set(F.x + Math.cos(F.th) * d, F.y + q.h + Math.sin(avT * 3 + i) * 0.4 + bankY(F, d), F.z + Math.sin(F.th) * d); q.m.scale.setScalar(sc);
      });
    }
  }
  return { update };
}
