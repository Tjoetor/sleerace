// Losse dingen op en boven de piste die in beide tekenlagen gelijk zijn: ijskoker, buckelpiste, pistenbully, kanon en lawine,
// en de items die op de piste liggen of rollen: ijsplek, lawine-item en de gloed van de ster.
// Eenvoudige vormen, zodat de spelregels zichtbaar zijn; mooier tekenwerk kan later per onderdeel.
// buildProps(THREE, scene, W, mat) -> { update(R, dt) }   mat(hex) geeft een materiaal van de tekenlaag terug.
import { bankY } from './track.js';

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

export function buildProps(THREE, scene, W, mat) {
  const F = {};
  const at = (P, s, d, h = 0) => { P.at(s, F); return [F.x + Math.cos(F.th) * d, F.y + h + bankY(F, d), F.z + Math.sin(F.th) * d]; };
  const add = (m, shadow = true) => { m.userData.prop = true; m.castShadow = shadow; scene.add(m); return m; };
  const box = (w, h, d, hex) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(hex));

  // ---- ijskoker: een halve buis van ijs over de piste. Buiten licht, binnen donker met lichtbogen.
  for (const t of W.tunnels || []) {
    const P = W.paths[t.path], SEG = 14, idx = [];
    const shell = (off) => {   // posities van de buis, 'off' meter naar binnen
      const pos = [];
      for (let s = t.s0; s <= t.s1 + 0.01; s += 2) {
        P.at(s, F); const mid = (F.wl + F.wr) / 2, rad = (F.wr - F.wl) / 2 + (t.cave ? 2.6 : 1.7) - off, cx = Math.cos(F.th), sx = Math.sin(F.th), hy = t.cave ? 1.0 : 0.82;
        for (let k = 0; k <= SEG; k++) { const a = Math.PI * k / SEG, d = mid - Math.cos(a) * rad, bump = t.cave ? Math.sin(s * 0.37 + k * 1.9) * 0.35 + Math.sin(s * 0.11 + k) * 0.5 : 0; pos.push(F.x + cx * d, F.y - 0.4 + Math.sin(a) * (rad + bump) * hy, F.z + sx * d); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
    };
    const n = Math.floor((t.s1 - t.s0) / 2) + 1;
    for (let r = 0; r < n - 1; r++) for (let k = 0; k < SEG; k++) { const a = r * (SEG + 1) + k, b = a + 1, c = a + SEG + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const ice = mat(0xcfe6f4); ice.side = THREE.DoubleSide;
    const outer = add(new THREE.Mesh(shell(0), ice)); outer.receiveShadow = true;
    if (!t.cave) add(new THREE.Mesh(shell(0.2), new THREE.MeshBasicMaterial({ color: 0x2f4d66, side: THREE.DoubleSide })), false);
    else {
      // grot: binnenkant van gloeiend ijs, lichter onderaan, dieper blauw bovenaan (kleur per hoekpunt, geen licht nodig)
      const g = shell(0.25), cols = [], pa = g.getAttribute('position');
      for (let i = 0; i < pa.count; i++) { const k = i % (SEG + 1), up = Math.sin(Math.PI * k / SEG), n = Math.sin(i * 12.9898) * 0.5 + 0.5; cols.push(0.35 - up * 0.25 + n * 0.1, 0.75 - up * 0.35 + n * 0.1, 0.98 - up * 0.2); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })), false);
      // ijspegels aan het plafond en kristallen langs de wand
      const peg = new THREE.ConeGeometry(0.35, 1, 5); peg.rotateX(Math.PI); peg.translate(0, -0.5, 0);
      const kri = new THREE.OctahedronGeometry(0.6, 0); kri.scale(0.6, 1.6, 0.6);
      const pegs = [], kris = [], dm = new THREE.Object3D();
      let q = 7;
      const rnd = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
      for (let s = t.s0 + 3; s < t.s1 - 3; s += 2.2) {
        P.at(s, F); const mid = (F.wl + F.wr) / 2, rad = (F.wr - F.wl) / 2 + 2.6 - 0.35, cx = Math.cos(F.th), sx = Math.sin(F.th);
        for (let j = 0; j < 2; j++) {
          const a = Math.PI * (0.25 + rnd() * 0.5), d = mid - Math.cos(a) * rad, len = 0.8 + rnd() * 2.2;
          dm.position.set(F.x + cx * d, F.y - 0.4 + Math.sin(a) * rad, F.z + sx * d); dm.rotation.set(0, rnd() * 6, 0); dm.scale.set(0.6 + rnd() * 0.8, len, 0.6 + rnd() * 0.8); dm.updateMatrix(); pegs.push(dm.matrix.clone());
        }
        if (rnd() < 0.6) { const sd = rnd() < 0.5 ? -1 : 1, d = sd > 0 ? F.wr + 1.2 + rnd() : F.wl - 1.2 - rnd(); dm.position.set(F.x + cx * d, F.y + 0.3, F.z + sx * d); dm.rotation.set((rnd() - 0.5) * 0.8, rnd() * 6, -sd * (0.3 + rnd() * 0.4)); const k = 0.7 + rnd() * 1.4; dm.scale.set(k, k, k); dm.updateMatrix(); kris.push(dm.matrix.clone()); }
      }
      for (const [geo, list, m] of [[peg, pegs, new THREE.MeshBasicMaterial({ color: 0xd9f6ff })], [kri, kris, new THREE.MeshBasicMaterial({ color: 0x7fe3ff })]]) {
        const im = new THREE.InstancedMesh(geo, m, list.length); list.forEach((mx, i) => im.setMatrixAt(i, mx)); im.frustumCulled = false; add(im, false);
      }
    }
    // ingang, uitgang en lichtbogen: blokjes langs de boog, als twee verzamelingen (weinig tekenopdrachten)
    const ends = [], lights = [], dummy = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const s = t.s0 + i * 2, end = i === 0 || i === n - 1, lit = i % (t.cave ? 12 : 8) === 4; if (!end && !lit) continue;
      P.at(s, F); const mid = (F.wl + F.wr) / 2, rad = (F.wr - F.wl) / 2 + (t.cave ? 2.6 : 1.7), cx = Math.cos(F.th), sx = Math.sin(F.th);
      for (let k = 0; k < SEG; k++) {
        const a = Math.PI * (k + 0.5) / SEG, r2 = rad + (end ? 0.3 : -0.45), d = mid - Math.cos(a) * r2;
        dummy.position.set(F.x + cx * d, F.y - 0.4 + Math.sin(a) * r2 * (t.cave ? 1.0 : 0.82), F.z + sx * d); dummy.lookAt(F.x + cx * mid, F.y - 0.4, F.z + sx * mid);
        dummy.scale.set(end ? 1.3 : 0.5, Math.PI * rad / SEG * 1.08, 0.45); dummy.updateMatrix(); (end ? ends : lights).push(dummy.matrix.clone());
      }
    }
    const unit = new THREE.BoxGeometry(1, 1, 1);
    for (const [list, m] of [[ends, mat(0x39c6f0)], [lights, new THREE.MeshBasicMaterial({ color: 0xbff2ff })]]) {
      const im = new THREE.InstancedMesh(unit, m, list.length); list.forEach((mx, i) => im.setMatrixAt(i, mx)); im.frustumCulled = false; add(im, false);
    }
  }

  // ---- optakeling (IJsgrot): een ketting van donkere latjes in het midden en twee rails, zoals bij een rollercoaster
  for (const l of W.lifts || []) {
    const P = W.paths[l.path], lat = new THREE.BoxGeometry(1.6, 0.12, 0.28), rail = new THREE.BoxGeometry(0.22, 0.2, 2.05), lats = [], rails = [], dm = new THREE.Object3D();
    for (let s = l.s0; s < l.s1; s += 1) { const p = at(P, s, 0, 0.04); P.at(s, F); dm.position.set(p[0], p[1], p[2]); dm.rotation.set(-Math.atan(F.sl), -F.th, 0, 'YXZ'); dm.scale.set(1, 1, 1); dm.updateMatrix(); lats.push(dm.matrix.clone()); }
    for (let s = l.s0; s < l.s1; s += 2) for (const sd of [-1.1, 1.1]) { const p = at(P, s + 1, sd, 0.08); P.at(s + 1, F); dm.position.set(p[0], p[1], p[2]); dm.rotation.set(-Math.atan(F.sl), -F.th, 0, 'YXZ'); dm.updateMatrix(); rails.push(dm.matrix.clone()); }
    for (const [geo, list, hex] of [[lat, lats, 0x2b3340], [rail, rails, 0x8d99a6]]) { const im = new THREE.InstancedMesh(geo, mat(hex), list.length); list.forEach((mx, i) => im.setMatrixAt(i, mx)); im.frustumCulled = false; add(im, false); }
  }

  // ---- buckelpiste: rijen bobbels, om en om verschoven
  if ((W.moguls || []).length) {
    const geo = new THREE.IcosahedronGeometry(1, 1), m = mat(0xf2f6fc), list = [];
    for (const z of W.moguls) { const P = W.paths[z.path]; let row = 0; for (let s = z.s0 + z.step; s < z.s1; s += z.step, row++) { P.at(s, F); const w = F.wr - F.wl; for (let k = 0; k < 5; k++) { const d = F.wl + (k + 0.5 + (row % 2 ? 0.22 : -0.22)) * w / 5; list.push([at(P, s, d, -0.15), -F.th]); } } }
    const im = new THREE.InstancedMesh(geo, m, list.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1.5, 0.5, 2.0), V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
    list.forEach(([p, yaw], i) => { Q.setFromAxisAngle(Y, yaw); M.compose(V.set(p[0], p[1], p[2]), Q, S); im.setMatrixAt(i, M); });
    im.receiveShadow = true; add(im);
  }

  // ---- pistenbully: steekt heen en weer de piste over (de plek komt uit W.obstacles, die de spelcode bijwerkt)
  const bullies = [];
  for (const o of W.obstacles) {
    if (!o.mover) continue;
    const g = new THREE.Group();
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
    const P = W.paths[c.path], p = at(P, c.s, c.d), g = new THREE.Group();
    const tube = new THREE.CylinderGeometry(1.55, 1.8, 5.6, 18, 1, true), dark = mat(0x2b2f38); dark.side = THREE.DoubleSide;
    const barrel = new THREE.Mesh(tube, dark); barrel.position.set(0, 1.9, 0); barrel.rotation.x = -(Math.PI / 2 - 0.6); g.add(barrel);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.5, 18, 1, true), mat(0xd8322a)); ring.material.side = THREE.DoubleSide; ring.position.set(0, 1.9 + Math.sin(0.6) * 2.5, -Math.cos(0.6) * 2.5); ring.rotation.x = barrel.rotation.x; g.add(ring);
    for (const sd of [-1, 1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.35, 14), mat(0x4a3626)); wh.rotation.z = Math.PI / 2; wh.position.set(sd * 2.0, 1.2, 0.6); g.add(wh); }
    g.position.set(p[0], p[1], p[2]); g.rotation.y = -F.th;
    g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.userData.prop = true; } }); g.userData.prop = true; scene.add(g);
  }

  // ---- lawine: een rollende muur van sneeuwbrokken achter de speler
  const av = new THREE.Group(), lumps = [];
  {
    const geo = new THREE.IcosahedronGeometry(1, 1), white = mat(0xf7fbff), grey = mat(0xdbe6f2);
    for (let i = 0; i < 22; i++) { const m = new THREE.Mesh(geo, i % 3 ? white : grey); m.userData.prop = true; av.add(m); lumps.push({ m, u: (i * 0.618) % 1, r: 1.6 + (i * 37 % 10) / 10 * 2.6, ph: i * 1.7, back: (i * 53 % 10) / 10 * 7 }); }
    av.visible = false; av.userData.prop = true; scene.add(av);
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
    const pm = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.75, depthWrite: false });
    for (let i = 0; i < 20; i++) { const m = new THREE.Sprite(pm); m.userData.prop = true; m.visible = false; scene.add(m); puffs.push({ m, u: (i * 0.618) % 1, ph: (i * 0.377) % 1, h: 0.3 + (i * 29 % 10) / 10 * 2.2, r: 1.1 + (i * 13 % 10) / 10 * 1.6 }); }
  }
  let avT = 0, tailS = null, tailT = 0;

  // ---- items: ijsplek (platte lichtblauwe schijf met een witte rand), lawine-item (grote rollende sneeuwbal met brokken), ster (gouden gloed om de slee)
  const icePool = [], lawPool = [], starPool = [];
  for (let i = 0; i < 12; i++) {
    const g = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.95, 0.05, 22), new THREE.MeshBasicMaterial({ color: 0xffffff })), ice = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 0.08, 22), new THREE.MeshBasicMaterial({ color: 0x7fd4ff }));
    rim.userData.prop = ice.userData.prop = true; g.add(rim, ice); g.rotation.order = 'YXZ'; g.visible = false; g.userData.prop = true; scene.add(g); icePool.push(g);
  }
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group(), core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 1), mat(0xf4f8ff)); core.userData.prop = true; core.castShadow = true; g.add(core);
    for (let k = 0; k < 7; k++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55 + (k % 3) * 0.2, 0), mat(k % 2 ? 0xffffff : 0xdfe9f4)); const a = k * 0.9; l.position.set(Math.cos(a) * 1.7, Math.sin(a * 1.7) * 1.2, Math.sin(a) * 1.7); l.userData.prop = true; g.add(l); }
    g.visible = false; g.userData.prop = true; scene.add(g); lawPool.push(g);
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
  for (const g of icePool) { const tw = new THREE.Group(); for (const r of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.09, 0.09), new THREE.MeshBasicMaterial({ color: 0xffffff })); b.rotation.z = r; b.userData.prop = true; tw.add(b); } tw.position.y = 1.0; tw.userData.prop = true; g.add(tw); g.userData.tw = tw; }

  function update(R, dt) {
    for (const b of bullies) {
      const P = W.paths[b.o.path]; P.at(b.o.s, F);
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
        const g = lawPool[nl++], p = at(W.paths[b.path], b.s + up * 3, b.d, 1.9 + up * 4.2); g.position.set(p[0], p[1] + Math.abs(Math.sin(avT * 9)) * 0.5 * (1 - up), p[2]); g.rotation.y = -F.th; g.rotation.z = -avT * 14; g.visible = true;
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
      const gap = pl.av != null ? pl.s - pl.av : 99, near = pl.av != null ? Math.min(1, Math.max(0.3, 1 - (gap - 6) / 28)) : 0, n = Math.round(puffs.length * near);
      puffs.forEach((q, i) => {
        q.m.visible = i < n; if (i >= n) return;
        const f = (avT * 0.9 + q.ph) % 1, s = pl.s + 1 + f * 40; P.at(Math.max(0, s), F);
        let d = F.wl + 0.5 + q.u * (F.wr - F.wl - 1); if (Math.abs(d - pl.d) < 2.2) d = pl.d + (d < pl.d ? -2.2 : 2.2);   // niet in het spoor van de speler: daar moeten de brokken te zien zijn
        const sc = q.r * Math.min(1, f * 6) * (1.4 - f);
        q.m.position.set(F.x + Math.cos(F.th) * d, F.y + q.h + Math.sin(avT * 3 + i) * 0.4 + bankY(F, d), F.z + Math.sin(F.th) * d); q.m.scale.setScalar(sc);
      });
    }
    // na het bedelven rolt de lawine nog even door, over de speler heen
    if (pl.mode === 'crash' && pl.crashCause === 'lawine') { if (tailS == null) { tailS = pl.s - 2; tailT = 0; } tailT += dt; tailS += 24 * dt; } else if (pl.av == null) tailS = null;
    const s = pl.av != null ? pl.av : tailS != null && tailT < 2.2 ? tailS : null;
    av.visible = s != null;
    if (av.visible) {
      const P = W.paths[pl.path];
      for (const l of lumps) {
        P.at(Math.max(0, s - l.back), F); const d = F.wl + l.u * (F.wr - F.wl), hop = Math.abs(Math.sin(avT * 5 + l.ph)) * 1.6;
        l.m.position.set(F.x + Math.cos(F.th) * d, F.y + l.r * 0.7 + hop, F.z + Math.sin(F.th) * d); l.m.scale.setScalar(l.r); l.m.rotation.set(avT * 3 + l.ph, l.ph, avT * 2);
      }
    }
  }
  return { update };
}
