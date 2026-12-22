// Het beeld van de eigen kicks (22 dec; de regels staan in stunts.js): echte bruggen met een schaduw en schijnbruggen die trillen in de hitte,
// een touwbrug waarvan de planken achter je naar beneden vallen, stromend water, en karretjes met een pijl aan elke wissel van de kermisrails.
import { BRUG, KAR, karOp } from './stunts.js';
import { railAt } from './track.js';
import { RAD } from './bouwstenen.js';
import { modellen } from './dieren3d.js';

export function stuntsBeeld({ THREE, W, scene, F, bankY }) {
  const tikken = [], M4 = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), NUL = new THREE.Matrix4().makeScale(0, 0, 0), P = W.main;
  const zet = (s, d, h = 0) => { P.at(s, F); return P3.set(F.x + Math.cos(F.th) * d, F.y + bankY(F, d) + h, F.z + Math.sin(F.th) * d); };
  // een lint over de baan van s0 tot s1, tussen d0(F) en d1(F)
  const lint = (s0, s1, d0, d1, h, mat, { stap = 2, uvS = 8, NW = 6 } = {}) => {
    const pos = [], uv = [], idx = [], n = Math.max(2, Math.ceil((s1 - s0) / stap)); for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n; P.at(s, F); const a = d0(F), b = d1(F); for (let k = 0; k <= NW; k++) { const d = a + (b - a) * k / NW; pos.push(F.x + Math.cos(F.th) * d, F.y + bankY(F, d) + h, F.z + Math.sin(F.th) * d); uv.push(d / uvS, s / uvS); } }
    for (let i = 0; i < n; i++) for (let k = 0; k < NW; k++) { const a = i * (NW + 1) + k, c = a + NW + 1; idx.push(a, a + 1, c, c, a + 1, c + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); scene.add(m); return m;
  };
  const inst = (geo, mat, n, schaduw = true) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = schaduw; m.receiveShadow = true; scene.add(m); return m; };

  // ---------- bruggen over drijfzand ----------
  if (W.schijn && W.schijn.length) {
    const echt = [], nep = [], palen = [];
    for (const z of W.schijn) z.banen.forEach((d, k) => {
      for (let s = z.s0 - 2; s <= z.s1 + 2; s += 0.95) (k === z.echt ? echt : nep).push([s, d]);
      if (k === z.echt) for (let s = z.s0 - 2; s <= z.s1 + 2; s += 5.6) for (const kt of [-1, 1]) palen.push([s, d + kt * (BRUG + 0.05)]);
    });
    const plank = new THREE.BoxGeometry(BRUG * 2, 0.13, 0.8), leg = (m, l, h) => l.forEach(([s, d], i) => { zet(s, d, h); E.set(-Math.atan(F.sl), -F.th, 0); Q.setFromEuler(E); m.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar(1))); m.setColorAt(i, new THREE.Color().setHSL(0.075, 0.5, 0.36 + ((i * 37) % 9) * 0.012)); });
    leg(inst(plank, new THREE.MeshLambertMaterial(), echt.length), echt, 0.24);
    { const pg = new THREE.CylinderGeometry(0.09, 0.11, 1.5, 6), m = inst(pg, new THREE.MeshLambertMaterial({ color: 0x5a3418 }), palen.length); palen.forEach(([s, d], i) => { zet(s, d, 0.55); m.setMatrixAt(i, M4.makeTranslation(P3.x, P3.y, P3.z)); }); }
    // de schaduw: een donkere strook die naast de brug op het zand valt. Alleen een echte brug heeft er een.
    const sm = new THREE.MeshBasicMaterial({ color: 0x1a0c04, transparent: true, opacity: W.night ? 0.62 : 0.5, depthWrite: false }); for (const z of W.schijn) { const d = z.banen[z.echt]; lint(z.s0 - 2, z.s1 + 2, () => d - BRUG + 0.5, () => d + BRUG + 1.0, 0.17, sm).renderOrder = 1; }
    // de schijnbrug: dezelfde planken, maar ze trillen en je kijkt er half doorheen
    const u = { uT: { value: 0 }, uL: { value: W.night ? 0.8 : 1 } }, nm = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'uniform float uT; varying float vA; varying vec3 vK; void main(){ vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); float f = w.x * 0.9 + w.z * 0.9; w.y += 0.16 + sin(f + uT * 4.0) * 0.07; w.x += sin(f * 1.7 + uT * 5.0) * 0.06; vA = 0.72 + 0.2 * sin(f * 0.8 - uT * 3.0); vK = mix(vec3(0.34, 0.2, 0.09), vec3(0.75, 0.7, 0.8), 0.3 + 0.28 * sin(f * 0.6 - uT * 2.0)); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'uniform float uL; varying float vA; varying vec3 vK; void main(){ gl_FragColor = vec4(vK * uL, vA);\n#include <colorspace_fragment>\n}' });
    const m = inst(plank, nm, nep.length, false); m.receiveShadow = false; m.renderOrder = 2; leg(m, nep, 0.24); tikken.push((R, t) => { u.uT.value = t; });
  }

  // ---------- de touwbrug die achter je instort ----------
  if (W.planken && W.planken.length) {
    const l = []; for (const z of W.planken) for (let s = z.s0; s < z.s1; s += 0.92) l.push({ s, val: 0, r: ((s * 7.31) % 1) });
    P.at(l[0].s, F); const br = F.wr - F.wl, m = inst(new THREE.BoxGeometry(br + 0.5, 0.16, 0.8), new THREE.MeshLambertMaterial(), l.length), K = new THREE.Color(); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); l.forEach((q, i) => { m.setColorAt(i, K.setHSL(0.07, 0.48, 0.32 + q.r * 0.14)); });
    const leeg = new THREE.MeshBasicMaterial({ color: 0x1c0a06 }); for (const z of W.planken) lint(z.s0, z.s1, (f) => f.wl, (f) => f.wr, 0.07, leeg);   // de diepte eronder
    const touw = new THREE.MeshLambertMaterial({ color: 0xc9a262 });
    for (const z of W.planken) for (const kt of [-1, 1]) { const pts = []; for (let s = z.s0; s <= z.s1; s += 2.5) { P.at(s, F); const d = kt < 0 ? F.wl - 0.2 : F.wr + 0.2, u = ((s - z.s0) % 20) / 20; pts.push(zet(s, d, 1.25 - Math.sin(u * Math.PI) * 0.35).clone()); } const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 2, 0.07, 5), touw); t.castShadow = true; scene.add(t); }
    const zetPlank = (q, i, y, kan, sc = 1) => { zet(q.s, (() => { P.at(q.s, F); return (F.wl + F.wr) / 2; })(), 0.12 + y); E.set(kan - Math.atan(F.sl), -F.th, kan * 0.6); Q.setFromEuler(E); m.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar(sc))); };
    l.forEach((q, i) => zetPlank(q, i, 0, 0)); let vorig = -1;
    tikken.push((R, t, dt) => {
      const pl = R.player; if (pl.path !== 0) return; if (pl.s < vorig - 60) l.forEach((q, i) => { q.val = 0; zetPlank(q, i, 0, 0); }); vorig = pl.s;
      const front = pl.av != null ? pl.av : -1e9; let raak = false;
      l.forEach((q, i) => {
        const ver = q.s - pl.s; if (ver > 30 || ver < -90) return; raak = true;
        if (q.val || (q.s < front + 2 && q.s > front - 80) || (pl.av != null && (ver < -3.2 - q.r * 7 || (q.r > 0.9 && ver < 20)))) { q.val += dt; if (q.val > 3) { m.setMatrixAt(i, NUL); return; } zetPlank(q, i, -6.5 * q.val * q.val, q.val * (q.r - 0.5) * 5, q.val > 2 ? 3 - q.val : 1); }
        else if (pl.av != null) zetPlank(q, i, Math.sin(t * 34 + q.s * 3) * 0.06 * Math.max(0, 1 - Math.abs(ver) / 26), 0);   // vlak voor hij valt, rammelt hij
      });
      if (raak) m.instanceMatrix.needsUpdate = true;
    });
  }

  // ---------- stromend water ----------
  if (W.water && W.water.length) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#2aa6d6'; g.fillRect(0, 0, 256, 256);
    let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i++) { const x = r() * 256, y = r() * 256, L = 24 + r() * 60; g.strokeStyle = ['rgba(255,255,255,0.75)', 'rgba(150,232,255,0.7)', 'rgba(14,110,170,0.5)'][i % 3]; g.lineWidth = 1.5 + r() * 4; g.lineCap = 'round'; for (const oy of [-256, 0, 256]) { g.beginPath(); g.moveTo(x, y + oy); g.bezierCurveTo(x + 7, y + oy + L * 0.3, x - 7, y + oy + L * 0.6, x + 2, y + oy + L); g.stroke(); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const mat = new THREE.MeshPhongMaterial({ map: t, specular: 0x2a4a55, shininess: 40, emissive: 0x0a3a56, emissiveIntensity: 0.5 }), schuim = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
    for (const z of W.water) { lint(z.s0, z.s1, (f) => f.wl + 0.25, (f) => f.wr - 0.25, 0.09, mat, { uvS: 7 }).receiveShadow = true; for (const kt of [0, 1]) lint(z.s0, z.s1, (f) => (kt ? f.wr - 0.75 : f.wl + 0.2) + 0.22 * Math.sin(f.x * 1.3 + f.z), (f) => (kt ? f.wr - 0.2 : f.wl + 0.75) + 0.22 * Math.sin(f.x * 1.3 + f.z), 0.12, schuim, { NW: 1 }); }
    tikken.push((R, tt) => { t.offset.y = -tt * 1.4 % 1; });
  }

  // ---------- wissels: een bord met een pijl boven elk spoor, en een karretje op het spoor dat bezet is ----------
  const wissels = (W.rails || []).filter((q) => q.naar), sporen = [];
  for (const w of wissels) for (const id of w.naar) { const q = W.rails.find((z) => z.id === id); if (q) sporen.push({ w, q }); }
  if (sporen.length) {
    const A = {}, op = (q, s, o) => { railAt(q, s, A); W.paths[q.path].at(s, F); o.position.set(F.x + Math.cos(F.th) * A.d, F.y + bankY(F, A.d) + A.h, F.z + Math.sin(F.th) * A.d); };
    const kist = new THREE.BoxGeometry(1.3, 0.8, 2.0), rood = new THREE.MeshLambertMaterial({ color: 0xe5352b }), geel = new THREE.MeshLambertMaterial({ color: 0xffc928 }), pijl = (() => { const sh = new THREE.Shape(); [[0, 0.75], [0.7, 0], [0.28, 0], [0.28, -0.75], [-0.28, -0.75], [-0.28, 0], [-0.7, 0]].forEach(([x, y], i) => sh[i ? 'lineTo' : 'moveTo'](x, y)); return new THREE.ShapeGeometry(sh); })();
    for (const z of sporen) {
      const kar = new THREE.Group(), b = new THREE.Mesh(kist, rood), n = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 2.1), geel), kop = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.3, 10).rotateZ(Math.PI / 2), geel); b.position.y = 0.6; n.position.y = 1.0; kop.position.set(0, 0.6, 1.0); kar.add(b, n, kop); kar.traverse((o) => { o.castShadow = true; });
      op(z.q, z.q.s0 + (z.q.s1 - z.q.s0) * KAR, kar); kar.rotation.y = -F.th; scene.add(kar); z.kar = kar;
      const bord = new THREE.Group(), vlak = new THREE.Mesh(new THREE.CircleGeometry(1.15, 24), new THREE.MeshBasicMaterial({ color: 0x15161a, fog: false })), p = new THREE.Mesh(pijl, new THREE.MeshBasicMaterial({ color: 0x45e06a, fog: false })), x = new THREE.Group(), xm = new THREE.MeshBasicMaterial({ color: 0xff3b30, fog: false }); for (const k of [-1, 1]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 1.7), xm); s.rotation.z = k * Math.PI / 4; x.add(s); }
      p.position.z = x.position.z = 0.04; bord.add(vlak, p, x); op(z.q, z.q.s0 + 8, bord); bord.position.y += 3.4; bord.rotation.y = -F.th; scene.add(bord); z.p = p; z.x = x; z.bord = bord;
    }
    tikken.push((R, t) => { const pl = R.player; for (const z of sporen) { const ver = z.q.s0 - pl.s, dicht = z.q.vast != null && pl.s > z.q.s0 - 1 ? !!z.q.vast : karOp(z.q, t); z.kar.visible = dicht && ver < 220 && ver > -60; z.bord.visible = ver < 160 && ver > -10; z.p.visible = !dicht; z.x.visible = dicht; } });
  }
  // ---------- reuzenraderen: een groot wiel met bakjes, half in de grond. Jij zit in het gele bakje ----------
  const raden = (W.rails || []).filter((q) => q.soort === 'rad');
  if (raden.length) {
    const { R: RR, hoog, len } = RAD, NB = 14, vk = new THREE.MeshLambertMaterial({ vertexColors: true }), M = modellen(THREE), KL = [0xff3b5c, 0x2f8dff, 0x45d86a, 0xff8a2a, 0xc05aff, 0x2ad8c8, 0xff6ab0];
    const bak = (k) => M.lijm([[M.zet(new THREE.CylinderGeometry(1.5, 1.15, 1.1, 12, 1, true), 0, -0.1, 0), k], [M.zet(new THREE.CylinderGeometry(1.15, 1.15, 0.1, 12), 0, -0.62, 0), 0x3a2a4a], [M.zet(new THREE.TorusGeometry(1.5, 0.09, 6, 16), 0, 0.45, 0, Math.PI / 2), 0xfff6d8], [M.kegel(1.75, 0.9, 0, 3.1, 0, 0, 0, 0, 12), k], [M.bol(0.16, 0, 3.6, 0), 0xffd23a], ...[0, 1, 2, 3].map((i) => [M.rol(0.05, 2.3, Math.cos(i * 1.571 + 0.78) * 1.3, 1.55, Math.sin(i * 1.571 + 0.78) * 1.3), 0xfff6d8])]);
    for (const q of raden) {
      const wiel = new THREE.Group(), delen = [], kant = Math.sign(q.pts[0][0]) || 1, z0 = 1.9; for (const z of [-z0, z0]) { delen.push([new THREE.TorusGeometry(RR, 0.28, 6, 64).translate(0, 0, z), 0xff4a8a], [new THREE.TorusGeometry(RR * 0.62, 0.16, 5, 48).translate(0, 0, z), 0x45d2ff]); for (let i = 0; i < NB; i++) { const a = (i + 0.5) * 6.2832 / NB; delen.push([new THREE.CylinderGeometry(0.11, 0.11, RR, 5).translate(0, RR / 2, 0).rotateZ(a).translate(0, 0, z), i % 2 ? 0xffd23a : 0xfff6d8]); } }
      const vast = new THREE.Mesh(M.lijm(delen), vk); vast.castShadow = true; wiel.add(vast); wiel.add(new THREE.Mesh(M.lijm([[M.zet(new THREE.CylinderGeometry(1.8, 1.8, 5, 14), 0, 0, 0, Math.PI / 2), 0xffd23a]]), vk));
      { const pos = [], kl = [], c = new THREE.Color(); for (const [r2, n] of [[RR, 120], [RR * 0.62, 60]]) for (let i = 0; i < n; i++) { const a = i * 6.2832 / n; for (const z of [-z0 - 0.4, z0 + 0.4]) { pos.push(Math.cos(a) * r2, Math.sin(a) * r2, z); c.setHex([0xffe26a, 0xff5a8a, 0x6ad8ff][i % 3]); kl.push(c.r, c.g, c.b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(kl, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.75, vertexColors: true, fog: false, sizeAttenuation: true })); wiel.add(p); }
      P.at(q.s0, F); const th = F.th, y0 = F.y, k0 = q.pts[0][0]; P.at(q.s0 + len, F); const cx = F.x + Math.cos(F.th) * k0, cz = F.z + Math.sin(F.th) * k0; wiel.position.set(cx, y0 + hoog, cz); wiel.rotation.order = 'YXZ'; wiel.rotation.y = -th + Math.PI / 2; scene.add(wiel);   // het vlak van het wiel staat in de rijrichting
      const bakken = []; for (let i = 0; i < NB; i++) { const b = new THREE.Mesh(i ? bak(KL[i % 7]) : bak(0xffd23a), vk); b.castShadow = true; wiel.add(b); bakken.push(b); }
      const poten = [[M.zet(new THREE.CylinderGeometry(0.7, 0.7, 7, 12), 0, 0, kant * 4.6, Math.PI / 2), 0xe5352b]]; for (const z of [kant * 3.6, kant * 7.6]) for (const k of [-1, 1]) poten.push([M.zet(new THREE.CylinderGeometry(0.4, 0.55, 46, 8), k * 9, -20, z, 0, 0, k * 0.4), 0xfff6ea]); /* enkel aan de buitenkant: binnenin staat er niets in je lijn */ const st = new THREE.Mesh(M.lijm(poten), vk); st.position.copy(wiel.position); st.rotation.copy(wiel.rotation); st.castShadow = true; scene.add(st);
      const a0 = Math.atan2(-hoog, -len), om = 42 / 3.6 / RR * 1.15; let hoek = 0, wasOp = false;
      tikken.push((R, t, dt) => {
        const pl = R.player, op = pl.rail === q, ver = q.s0 - pl.s; wiel.visible = st.visible = ver < 620 && ver > -160 && pl.path === 0; if (!wiel.visible) return;
        if (op) { const u = Math.min(1, (pl.s - q.s0) / len), x = -len * (1 - u), a = Math.atan2(Math.sqrt(Math.max(0, RR * RR - x * x)), x), d = a > 0 && u > 0.02 ? a : a0; hoek = d; wasOp = true; } else hoek -= om * dt;
        vast.rotation.z = hoek; wiel.children[2].rotation.z = hoek;
        bakken.forEach((b, i) => { const a = hoek + i * 6.2832 / NB; b.position.set(Math.cos(a) * RR, Math.sin(a) * RR, 0); });
      });
    }
  }

  // ---------- het piratenschip: een stevig raam boven de piste waar het schip aan hangt ----------
  const schepen = W.obstacles.filter((o) => o.dier && o.dier.soort === 'schip');
  if (schepen.length) {
    const M = modellen(THREE), vk = new THREE.MeshLambertMaterial({ vertexColors: true });
    for (const o of schepen) { P.at(o.dier.s0, F); const H = o.dier.arm + 2.4, w = (F.wr - F.wl) / 2 + 2.6, L = Math.hypot(w, H + 1.5), a = Math.atan2(w, H + 1.5), d = []; for (const z of [-1.7, 1.7]) { for (const k of [-1, 1]) d.push([M.zet(new THREE.CylinderGeometry(0.3, 0.42, L, 8), k * w / 2, (H - 1.5) / 2, z, 0, 0, k * a), 0xffd23a]); } d.push([M.zet(new THREE.CylinderGeometry(0.4, 0.4, 4.6, 10), 0, H, 0, Math.PI / 2), 0xe5352b], [M.bol(0.8, 0, H, 2.3), 0xffd23a], [M.bol(0.8, 0, H, -2.3), 0xffd23a]);
      const m = new THREE.Mesh(M.lijm(d), vk); m.position.set(F.x, F.y, F.z); m.rotation.y = -F.th; m.castShadow = true; scene.add(m); }
  }

  // ---------- wildwaterbaan: op het water zit je in een uitgeholde boomstam ----------
  if (W.basis === 'water' && W.water.length) {
    const M = modellen(THREE), h = 0x8a5426, stam = new THREE.Mesh(M.lijm([[M.zet(new THREE.CylinderGeometry(0.74, 0.62, 3.1, 14, 1, true, -Math.PI / 2, Math.PI), 0, 0.62, 0, Math.PI / 2, 0, 0), h], ...[-1.55, 1.55].map((z) => [M.zet(new THREE.CylinderGeometry(0.74, 0.74, 0.16, 14, 1, false, -Math.PI / 2, Math.PI), 0, 0.62, z, Math.PI / 2), 0xd9a868]), ...[-1, 1].map((k) => [M.doos(0.14, 0.12, 3.1, k * 0.72, 0.64, 0), 0xb07a3c])]), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); stam.castShadow = true; stam.rotation.order = 'YXZ'; stam.visible = false; scene.add(stam); let k = 0;
    tikken.push((R, t, dt) => { const pl = R.player, op = pl.path === 0 && pl.mode === 'race' && !pl.rail && W.water.some((z) => pl.s > z.s0 && pl.s < z.s1); k += ((op ? 1 : 0) - k) * Math.min(1, dt * 9); stam.visible = k > 0.05 && !pl.rail; if (!stam.visible) return; P.at(pl.s, F); stam.position.set(F.x + Math.cos(F.th) * pl.d, F.y + bankY(F, pl.d) + pl.h - 0.1 + Math.sin(t * 5) * 0.04 - (1 - k) * 0.5, F.z + Math.sin(F.th) * pl.d); stam.rotation.set(-Math.atan(F.sl) * (pl.air ? 0.6 : 1), -F.th - Math.atan2(pl.vd, Math.max(pl.v, 4)) * 1.2, Math.sin(t * 3) * 0.05 - pl.vd * 0.02); stam.scale.setScalar(k); });
  }
  return tikken.length ? (R, t, dt) => { for (const f of tikken) f(R, t, dt); } : null;
}
