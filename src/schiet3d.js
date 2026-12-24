// Waar je mee weggeschoten wordt op de pistes van ronde 2 (23 dec). De boog is die van het gewone kanon (sim.js, W.cannons); het veld `soort` zegt wat er staat:
//   pijl       een rij vuurpijlen: je rijdt er een op, ze neemt je mee de lucht in, en voorbij het hoogste punt ontploft ze onder je in een bol van vonken
//   katapult   een grote katapult op rails: ze schuift mee naar waar jij aankomt, en slingert je over de muur
//   spuit      het spuitgat van een walvis: een zuil van water
//   rooster    een reuzenbroodrooster (Reuzenkeuken): je rijdt erin, TING, en je vliegt op een snee toast de keuken door
//   afleider   de bliksemafleider (Onweer): een reuzenspoel met een punt erop. De bliksem slaat in, en jij schiet weg op de straal
//   lamp       een wonderlamp zo groot als een huis (Wonderlamp): je rijdt erin, en de tuit gooit je op een vliegend tapijt de lucht in
import { modellen } from './dieren3d.js';
import { vormhulp } from './vormhulp.js';
import { baanhulp } from './baanhulp.js';

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export function schietBeeld({ THREE, W, scene, F, bankY, glow }) {
  const lijst = (W.cannons || []).filter((c) => c.soort); if (!lijst.length) return null;
  const tikken = [], M = modellen(THREE), H = vormhulp(THREE, M), { lijm, zet, bol, doos, rol, kegel } = M, { twee, plaat, ster, kom, slurf } = H, M4 = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), V = new THREE.Vector3(), NUL = new THREE.Matrix4().makeScale(0, 0, 0);
  const { P, zet: plek, inst } = baanhulp({ THREE, W, scene, F, bankY, P3 }), nacht = W.night || W.licht === 'nacht', vk = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: nacht ? 0x2a2434 : 0 }), rnd = (a) => (Math.random() - 0.5) * 2 * a, i3 = (t) => Math.floor(t * 30) % 2;
  const nk = (r) => clamp(Math.atan2(r.wvy, Math.max(4, r.v)), -0.8, 1.1) * 0.75;   // zoveel wijst de neus van de slee omhoog in de boog (zelfde regel als in view3d.js)

  // ---------- vuurpijlen ----------
  const pijlen = lijst.filter((c) => c.soort === 'pijl');
  if (pijlen.length) {
    const rood = 0xe5352b, goud = 0xffc928, blauw = 0x2438a8, wit = 0xffffff, hout = 0xc89a5a, R0 = 0.76;
    // de pijl ligt langs x, de neus op +x. Je zit net achter het midden, dus ze steekt vooral voor je uit
    const model = () => { const l = [[rol(R0, 3.0, 1.6, 0, 0, 0, 0, PI / 2, R0, 26), rood], [rol(R0 + 0.02, 1.7, -0.75, 0, 0, 0, 0, PI / 2, R0 + 0.02, 26), blauw], [rol(R0, 0.6, -1.9, 0, 0, 0, 0, PI / 2, R0, 26), rood], ...[-2.2, -1.62, 0.12, 3.02].map((x) => [rol(R0 + 0.06, 0.16, x, 0, 0, 0, 0, PI / 2, R0 + 0.06, 26), goud]),
      [zet(new THREE.ConeGeometry(R0 + 0.12, 1.7, 26), 3.95, 0, 0, 0, 0, -PI / 2), goud], [zet(new THREE.CylinderGeometry(0.3, R0 + 0.02, 0.62, 26), 4.46, 0, 0, 0, 0, -PI / 2, 1.02), rood], [bol(0.2, 4.92, 0, 0, 1, 1, 1, 12), wit], [rol(0.5, 0.4, -2.45, 0, 0, 0, 0, -PI / 2, 0.36, 18), 0x2a2030], [rol(0.075, 6.2, -1.6, -R0 - 0.08, 0, 0, 0, PI / 2, 0.075, 8), hout]];
      for (let i = 0; i < 16; i++) l.push([zet(new THREE.CylinderGeometry(0.17, 0.17, 0.07, 14).translate(0, R0 + 0.03, 0).rotateX(i / 8 * PI * 2 + (i % 2) * 0.39 + (i > 7 ? 0.39 : 0)), i > 7 ? -0.32 : -1.18, 0, 0), i % 2 ? wit : goud]);   // stippen rond het blauwe stuk
      for (let i = 0; i < 4; i++) { const g = plaat([[0, 0], [-1.25, 0.95], [-1.45, 0.95], [-1.1, 0]], 0.09); g.translate(-1.2, R0 - 0.06, 0); g.rotateX(i * PI / 2 + PI / 4); l.push([g, goud]); }
      return lijm(l); };
    const N = Math.max(6, Math.min(10, (W.racers || 8) + 2)), NW = pijlen.length * 3, geo = model(), vlieg = inst(geo, vk, N), wacht = inst(geo, vk, NW), PLEK = [-4.3, 0, 4.3];
    // het rek waar ze op liggen, met een rood-witte rand en een hendel
    const rek = lijm([...twee((s) => [[doos(3.6, 0.16, 0.16, 0.2, 0.5, s * 0.55, 0, 0, 0.3), 0x8a5a34], [doos(0.16, 1.2, 0.16, 1.7, 0.55, s * 0.55), 0x6a4424], [doos(0.16, 0.6, 0.16, -1.0, 0.2, s * 0.55), 0x6a4424]]), [doos(0.18, 0.18, 1.3, 1.7, 1.02, 0), rood], [doos(0.18, 0.18, 1.3, -1.0, 0.3, 0), rood]]), rekken = inst(rek, vk, NW);
    const st = []; for (const c of pijlen) for (const d of PLEK) st.push({ c, d, weg: 0 });
    // de staart van vuur: een kegel die flakkert, plus vonken
    const vlamG = (() => { const a = new THREE.ConeGeometry(0.55, 3.4, 14, 1, true), b = new THREE.ConeGeometry(0.3, 2.1, 12, 1, true); a.rotateZ(PI / 2); a.translate(-4.2, 0, 0); b.rotateZ(PI / 2); b.translate(-3.6, 0, 0); return lijm([[a, 0xff7a1a], [b, 0xfff0a0]]); })(), vlam = inst(vlamG, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }), N, false);
    const lig = (i, sc) => { const q = st[i], s = q.c.s + 1.4; P.at(s, F); plek(s, q.d, 1.42); E.set(0.3 - Math.atan(F.sl), -F.th + PI / 2, 0); Q.setFromEuler(E.set(0, -F.th + PI / 2, 0.3 - Math.atan(F.sl))); wacht.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar(Math.max(0.001, sc)))); plek(s, q.d, 0); Q.setFromEuler(E.set(0, -F.th + PI / 2, -Math.atan(F.sl))); rekken.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar(1))); };
    st.forEach((_, i) => lig(i, 1)); wacht.instanceMatrix.needsUpdate = rekken.instanceMatrix.needsUpdate = true;

    // ---------- de ontploffing: een grote bol om je heen, een wilg van goud en drie kleinere ernaast ----------
    const DEEL = [[0, 0, 0, 1, 620, 0], [-26, 9, -34, 0.62, 260, 0.22], [27, 3, -44, 0.7, 260, 0.42], [4, 22, -62, 0.8, 300, 0.66]], ri = [], mid = [], nr = [], uit = []; DEEL.forEach(([x, y, z, gr, n, v], b) => { for (let i = 0; i < n; i++) { const h = 1 - (i + 0.5) / n * 2, a = i * 2.39996 + b, q = Math.sqrt(1 - h * h), k = b === 0 && i % 5 === 0 ? 0.55 : 0.88 + ((i * 7919) % 100) / 420; ri.push(Math.cos(a) * q * k, h * k, Math.sin(a) * q * k); mid.push(x, y, z); nr.push(i / n); uit.push(b, gr, v); } });
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(ri, 3)); bg.setAttribute('mid', new THREE.Float32BufferAttribute(mid, 3)); bg.setAttribute('nr', new THREE.Float32BufferAttribute(nr, 1)); bg.setAttribute('uit', new THREE.Float32BufferAttribute(uit, 3));
    const u = { v: { value: 9 }, H: { value: 900 }, c: { value: new THREE.Vector3() }, richt: { value: 0 } }, bal = new THREE.Points(bg, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
      vertexShader: `uniform float v, H, richt; uniform vec3 c; attribute vec3 mid, uit; attribute float nr; varying vec4 kl; vec3 regen(float h){ return 0.55 + 0.45 * cos(6.2832 * (h + vec3(0.0, 0.33, 0.67))); }
        void main(){ float t = max(0.0, v - uit.z), e = 1.0 - exp(-t * 2.4), aan = step(uit.z, v), wilg = step(uit.x, 0.5) * step(fract(nr * 620.0 / 5.0 + 0.001), 0.19); vec3 m = vec3(cos(richt) * mid.x - sin(richt) * mid.z, mid.y, sin(richt) * mid.x + cos(richt) * mid.z);
          vec3 p = c + m + position * 30.0 * uit.y * e - vec3(0.0, (1.6 + wilg * 1.6) * t * t, 0.0); float a = aan * pow(max(0.0, 1.0 - t / (2.3 + wilg * 0.8)), 1.3) * (0.72 + 0.28 * sin(v * 31.0 + nr * 900.0)); vec3 k = uit.x < 0.5 ? mix(vec3(1.0, 0.42, 0.75), vec3(1.0, 0.78, 0.3), step(0.5, fract(nr * 310.0))) : regen(uit.x * 0.37 + 0.1); k = mix(k, vec3(1.0, 0.8, 0.4), wilg); k = mix(k, vec3(1.0), exp(-t * 6.0)); kl = vec4(k, a);
          vec4 mvPosition = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mvPosition; gl_PointSize = clamp(H * 0.62 / max(1.0, -mvPosition.z), 1.5, 26.0) * (1.0 - 0.4 * e);
          #include <logdepthbuf_vertex>
        }`,
      fragmentShader: 'varying vec4 kl; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0, k = smoothstep(0.55, 0.1, r) + pow(max(0.0, 1.0 - r), 2.0) * 0.6; if (k * kl.a < 0.01) discard; gl_FragColor = vec4(mix(kl.rgb, vec3(1.0), smoothstep(0.35, 0.0, r) * 0.6) * k * kl.a, 1.0); }' }));
    bal.frustumCulled = false; bal.renderOrder = 3; bal.visible = false; bal.onBeforeRender = (r) => { u.H.value = r.domElement.height; }; scene.add(bal);
    const vaart = new THREE.Vector3(), klaar = new WeakMap();
    tikken.push((R, t, dt) => {
      const pl = R.player, dicht = pl.path === 0 && pijlen.some((c) => pl.s > c.s - 340 && pl.s < (c.s1 || c.s) + 120); vlieg.visible = vlam.visible = wacht.visible = rekken.visible = dicht;
      if (u.v.value < 4) { u.v.value += dt; vaart.multiplyScalar(Math.exp(-1.1 * dt)); u.c.value.addScaledVector(vaart, dt); bal.visible = u.v.value < 4; }
      if (!dicht) return; let n = 0;
      st.forEach((q) => { q.bezet = false; });
      for (const r of R.racers) {
        if (r.path !== 0) continue; const c = pijlen.find((z) => r.s > z.s - 2 && r.s < (z.s1 || z.s) + 20); if (!c) { klaar.delete(r); continue; }
        if (r.schiet === 'pijl' && r.air && n < N) {
          if (!klaar.has(r)) { klaar.set(r, { t: 0, boem: false }); const q = st.filter((z) => z.c === c).sort((a, b) => Math.abs(a.d - r.d) - Math.abs(b.d - r.d))[0]; if (q) q.weg = 2.4; }
          const k = klaar.get(r); k.t += dt; const p = nk(r), voor = 1.9 * Math.exp(-k.t * 9); P.at(r.s, F); plek(r.s, r.d, r.h); const c2 = Math.cos(p), s2 = Math.sin(p), sn = Math.sin(F.th), cs = Math.cos(F.th), laag = -R0 - 0.1;
          // onder de slee, in de lijn van de vlucht
          const lx = voor * c2 - laag * s2, ly = voor * s2 + laag * c2; P3.x += sn * lx; P3.z -= cs * lx; P3.y += ly; Q.setFromEuler(E.set(Math.sin(k.t * 31) * 0.02, -F.th + PI / 2, p)); vlieg.setMatrixAt(n, M4.compose(P3, Q, S3.setScalar(1))); vlam.setMatrixAt(n, M4.compose(P3, Q, S3.set(1, 0.85 + 0.25 * Math.random(), 0.85 + 0.25 * Math.random()))); n++;
          const eig = r === pl, x = P3.x - sn * c2 * 2.7, y = P3.y - s2 * 2.7, z = P3.z + cs * c2 * 2.7; for (let i = Math.floor(dt * (eig ? 95 : 26) + Math.random()); i > 0; i--) { const f = r.v * (0.25 + Math.random() * 0.4); glow(x + rnd(0.2), y + rnd(0.2), z + rnd(0.2), sn * f + rnd(2.2), r.wvy * 0.3 - 2 - Math.random() * 5, -cs * f + rnd(2.2), 0.4 + Math.random() * 0.5, 0.11, 0.03, [0xffe07a, 0xffa23a, 0xff5ab0][i % 3], 1, 1, 5, 0.05); }
          if (eig ? Math.random() < dt * 26 : Math.random() < dt * 8) glow(x, y, z, sn * r.v * 0.2, r.wvy * 0.12, -cs * r.v * 0.2, 0.9, 0.8, 2.8, 0x9a86b8, 0.45, 4, -0.5);
        } else if (r.schiet === 'los' && r.pijlT != null && r.time - r.pijlT < 0.5) {
          const k = klaar.get(r) || { t: 0 }; if (k.boem) continue; k.boem = true; klaar.set(r, k); P.at(r.s, F); plek(r.s, r.d, r.h - 1); const sn = Math.sin(F.th), cs = Math.cos(F.th);
          if (r === pl) { u.v.value = 0; bal.visible = true; u.richt.value = F.th; vaart.set(sn * r.v * 1.02, r.wvy * 0.5, -cs * r.v * 1.02); u.c.value.copy(P3).addScaledVector(vaart, 0.12); glow(P3.x, P3.y, P3.z, vaart.x, 0, vaart.z, 0.45, 5, 26, 0xffd8a0, 0.75); }
          for (let i = 0; i < (r === pl ? 40 : 22); i++) { const a = Math.random() * 6.283, h = Math.random() * 2 - 1, q = Math.sqrt(1 - h * h), v = 9 + Math.random() * 9; glow(P3.x, P3.y, P3.z, sn * r.v * 0.9 + Math.cos(a) * q * v, h * v, -cs * r.v * 0.9 + Math.sin(a) * q * v, 0.6 + Math.random() * 0.6, 0.14, 0.04, [0xffe07a, 0xff6ab8, 0x7ad8ff][i % 3], 1, 1, 7, 0.05); }
        }
      }
      for (let i = 0; i < N; i++) if (i >= n) { vlieg.setMatrixAt(i, NUL); vlam.setMatrixAt(i, NUL); }
      vlieg.instanceMatrix.needsUpdate = vlam.instanceMatrix.needsUpdate = true;
      let anders = false; st.forEach((q, i) => { if (q.weg > 0) { q.weg -= dt; anders = true; lig(i, q.weg > 0.3 ? 0 : 1 - Math.max(0, q.weg) / 0.3); } }); if (anders) wacht.instanceMatrix.needsUpdate = true;
      // de lont van een pijl die klaarligt, sputtert
      if (Math.random() < dt * 30) { const q = st[Math.floor(Math.random() * st.length)]; if (q.weg <= 0 && Math.abs(q.c.s - pl.s) < 120) { P.at(q.c.s - 1.2, F); plek(q.c.s - 1.3, q.d, 0.7); glow(P3.x, P3.y, P3.z, rnd(1.6), 1.5 + Math.random() * 2.4, rnd(1.6), 0.4, 0.1, 0.03, 0xffd870, 1, 1, 7, 0.05); } }
    });
  }

  // ---------- katapulten ----------
  const kats = lijst.filter((c) => c.soort === 'katapult');
  for (const c of kats) {
    const hout = 0x9a6a3c, hout2 = 0x7a4f2a, ijzer = 0x4a505c, rood = 0xc8322b, goud = 0xffc23a, AS = 2.35, VER = 4.2, L = 5.5, RUST = -0.36;   // de as staat VER meter voorbij de lepel; de arm is L lang en ligt in rust RUST radialen onder de horizon
    // het onderstel: twee schuine schragen, een dwarsbalk, vier wielen op rails. Voor (-z) is bergaf, dus het model kijkt naar +x en wordt gedraaid zoals een dier
    const voet = lijm([...twee((s) => [[doos(7.4, 0.36, 0.34, 0.2, 0.62, s * 2.05), hout], [doos(0.3, 3.1, 0.3, 1.1, 1.65, s * 2.05, 0, 0, 0.5), hout2], [doos(0.3, 3.1, 0.3, -1.1 + 0.0, 1.65, s * 2.05, 0, 0, -0.5), hout2], [rol(0.24, 0.5, 0, AS, s * 2.05, PI / 2, 0, 0, 0.24, 14), ijzer], ...[-2.7, 2.9].flatMap((x) => [[M.zet(new THREE.CylinderGeometry(0.62, 0.62, 0.28, 18), x, 0.62, s * 2.42, PI / 2), 0x5a3a20], [M.zet(new THREE.CylinderGeometry(0.2, 0.2, 0.34, 12), x, 0.62, s * 2.45, PI / 2), goud], [M.zet(new THREE.TorusGeometry(0.62, 0.07, 6, 20), x, 0.62, s * 2.42), ijzer]]), [doos(0.14, 2.5, 0.14, 3.6, 2.0, s * 2.05), hout2], [zet(new THREE.BoxGeometry(0.05, 0.85, 1.0), 3.6, 2.75, s * 2.6), rood], [bol(0.13, 3.6, 3.3, s * 2.05), goud]]), [rol(0.17, 4.3, 0, AS, 0, PI / 2, 0, 0, 0.17, 14), ijzer], [doos(0.34, 0.34, 4.1, 3.5, 0.62, 0), hout], [doos(0.5, 0.5, 3.8, 1.9, 2.95, 0), hout2], [rol(0.32, 3.6, 1.62, 3.0, 0, PI / 2, 0, 0, 0.32, 12), 0xb8302a]]);
    // de arm: twee balken naast elkaar met de lepel ertussen, zo vliegt de camera er tussendoor. De lepel ligt op -x, het tegengewicht op +x
    const arm = lijm([...twee((s) => [[doos(L + 1.9, 0.3, 0.26, -L / 2 + 0.95, 0, s * 1.42), hout], ...[-4.2, -2.4, -0.6].map((x) => [doos(0.18, 0.36, 0.32, x, 0, s * 1.42), ijzer])]), [doos(1.5, 1.4, 2.5, 2.1, -0.35, 0), 0x6a7080], [doos(1.56, 0.18, 2.56, 2.1, 0.1, 0), ijzer], [doos(1.56, 0.18, 2.56, 2.1, -0.75, 0), ijzer],
      [kom([[0.02, -0.42], [0.9, -0.38], [1.6, -0.12], [1.95, 0.3], [2.02, 0.32], [1.9, 0.36], [1.5, 0.02], [0.8, -0.24], [0.02, -0.28]], -L, 0.12, 0, 1.02, 1.02, 28), hout], [M.zet(new THREE.TorusGeometry(1.98, 0.1, 8, 32), -L, 0.45, 0, PI / 2), goud]]);
    const g1 = new THREE.Mesh(voet, vk), g2 = new THREE.Mesh(arm, vk), groep = new THREE.Group(), draai = new THREE.Group(); draai.add(g2); draai.position.y = AS; groep.add(g1, draai); groep.rotation.order = 'YXZ'; for (const m of [g1, g2]) { m.castShadow = m.receiveShadow = true; } scene.add(groep);
    // twee rails dwars over de piste
    const railG = new THREE.BoxGeometry(0.22, 0.12, 1), rm = inst(railG, vk.clone(), 2, false); rm.material.vertexColors = false; rm.material.color.setHex(ijzer); [-2.7, 2.9].forEach((x, i) => { const s = c.s + VER + x; P.at(s, F); const w = F.wr - F.wl; plek(s, (F.wl + F.wr) / 2, 0.05); Q.setFromEuler(E.set(0, -F.th + PI / 2, 0)); rm.setMatrixAt(i, M4.compose(P3, Q, S3.set(1, 1, w))); });
    let d = 0, slag = 9, vorig = new Map();
    tikken.push((R, t, dt) => {
      const pl = R.player, ver = c.s - pl.s, zicht = pl.path === 0 && ver < 360 && ver > -90; groep.visible = rm.visible = zicht; if (!zicht) { slag = 9; return; }
      // ze schuift mee naar de slee die eraan komt: jij gaat voor
      let doel = 0, bij = 70; for (const r of R.racers) { const v = c.s - r.s; if (r.path === 0 && v > -1 && v < (r === pl ? 90 : 46) && (r === pl || v < bij) && !(bij < 0)) { doel = r.d; bij = r === pl ? -1 : v; } const w = vorig.get(r); if (w != null && w < c.s && r.s >= c.s && r.s < c.s + 12 && (r === pl || slag > 1.1)) slag = 0; vorig.set(r, r.s); }
      doel = clamp(doel, -3.9, 3.9); if (slag > 0.5) d += clamp(doel - d, -dt * 9, dt * 9); slag += dt;
      // slaan in 0,2 tel, even natrillen, dan traag terug
      const open = slag < 0.2 ? ss(slag / 0.2) ** 0.7 : slag < 1.1 ? 1 + 0.05 * Math.sin((slag - 0.2) * 28) * Math.exp(-(slag - 0.2) * 5) : 1 - ss((slag - 1.1) / 0.8), hoek = RUST - (PI * 0.56 - RUST * 0) * open;
      P.at(c.s + VER, F); plek(c.s + VER, d, 0); groep.position.copy(P3); groep.rotation.set(0, -F.th + PI / 2, -Math.atan(F.sl)); g1.position.y = 0; draai.rotation.z = -hoek * 1; draai.rotation.z = -hoek;
      if (slag < 0.12) { plek(c.s, d, 0.4); for (let i = 0; i < 5; i++) glow(P3.x + rnd(1.6), P3.y, P3.z + rnd(1.6), rnd(3), 2 + Math.random() * 4, rnd(3), 0.7, 0.5, 1.7, 0xcbb089, 0.6, 4, 5); }
    });
  }

  // ---------- een zuil van water uit het spuitgat ----------
  for (const c of lijst.filter((q) => q.soort === 'spuit')) {
    const kan = document.createElement('canvas'); kan.width = 128; kan.height = 256; { const g = kan.getContext('2d'); g.clearRect(0, 0, 128, 256); for (let i = 0; i < 90; i++) { const x = (i * 47) % 128, y = (i * 91) % 256, h = 30 + (i * 13) % 70; g.strokeStyle = i % 3 ? 'rgba(255,255,255,0.75)' : 'rgba(150,226,255,0.7)'; g.lineWidth = 2 + i % 5; g.lineCap = 'round'; for (const oy of [-256, 0, 256]) { g.beginPath(); g.moveTo(x, y + oy); g.lineTo(x + (i % 5) - 2, y + h + oy); g.stroke(); } } }
    const tx = new THREE.CanvasTexture(kan); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; const wm = new THREE.MeshLambertMaterial({ map: tx, transparent: true, depthWrite: false, side: THREE.DoubleSide, emissive: 0x4a7a90 }), zuil = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 1.5, 1, 22, 1, true).translate(0, 0.5, 0), wm), kop = inst(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x5a7a8a }), 22, false); zuil.renderOrder = 3; scene.add(zuil); let slag = 9; const vorig = new Map();
    tikken.push((R, t, dt) => {
      const pl = R.player, ver = c.s - pl.s, zicht = pl.path === 0 && ver < 330 && ver > -160; zuil.visible = kop.visible = zicht; if (!zicht) return; for (const r of R.racers) { const w = vorig.get(r); if (w != null && w < c.s && r.s >= c.s && r.s < c.s + 12) slag = 0; vorig.set(r, r.s); } slag += dt; tx.offset.y = -t * 2.4; tx.repeat.set(3, 1.5);
      // elke paar tellen een pufje, en een volle straal als er iemand op zit
      const rust = Math.max(0, Math.sin(t * 1.3)) * 4 + 0.6, hoog = slag < 2.4 ? 34 * ss(slag * 4) * (1 - ss((slag - 1.5) / 0.9)) + rust : rust, br = slag < 2.4 ? 1.25 : 0.7; P.at(c.s, F); plek(c.s + 0.6, 0, -0.3); zuil.position.copy(P3); zuil.scale.set(br, Math.max(0.05, hoog), br); const x = P3.x, y = P3.y, z = P3.z;
      for (let i = 0; i < 22; i++) { const a = i * 2.4 + t * 3, r = (1.4 + (i % 4) * 0.8) * br * (0.6 + hoog / 40), h = hoog + Math.sin(t * 9 + i * 1.7) * 0.7 - (i % 3) * 0.8; Q.identity(); kop.setMatrixAt(i, M4.compose(P3.set(x + Math.cos(a) * r, y + h, z + Math.sin(a) * r), Q, S3.setScalar((0.5 + (i % 5) * 0.16) * br))); } kop.instanceMatrix.needsUpdate = true;
    });
  }
  // ---------- het broodrooster ----------
  for (const c of lijst.filter((q) => q.soort === 'rooster')) {
    const chroom = 0xdfe8f2, chroom2 = 0xaebccd, rand = 0xffffff, zwart = 0x2a2e3a, rood = 0xe5352b, korst = 0xb86e2c, kruim = 0xf6d79a, B0 = 7.7, B1 = 10.8, H0 = 7.4, H1 = 11.6, D = 6.4;
    // het lijf: een boog van chroom met ronde hoeken. x = links/rechts, z = −bergaf
    const vorm = new THREE.Shape(); { const r = 2.6; vorm.moveTo(-B1, -3); vorm.lineTo(-B1, H1 - r); vorm.absarc(-B1 + r, H1 - r, r, PI, PI / 2, true); vorm.lineTo(B1 - r, H1); vorm.absarc(B1 - r, H1 - r, r, PI / 2, 0, true); vorm.lineTo(B1, -3); vorm.lineTo(B0, -3); vorm.lineTo(B0, H0 - 1.8); vorm.absarc(B0 - 1.8, H0 - 1.8, 1.8, 0, PI / 2, false); vorm.lineTo(-B0 + 1.8, H0); vorm.absarc(-B0 + 1.8, H0 - 1.8, 1.8, PI / 2, PI, false); vorm.lineTo(-B0, -3); }
    const lijf = new THREE.ExtrudeGeometry(vorm, { depth: D, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.4, bevelSegments: 3, curveSegments: 10 }); lijf.translate(0, 0, -D / 2);
    const kl = (x, y, z) => (Math.abs(z) > D / 2 + 0.36 ? chroom : Math.abs(z) > D / 2 ? rand : y > H1 - 0.2 ? 0xc6d2e0 : chroom2), groep = new THREE.Group(), RZ = D / 2 + 0.42;
    const vast = lijm([[lijf, kl], ...twee((k) => [[doos(2 * B1 - 6.4, 0.34, 0.12, 0, k > 0 ? H1 - 1.0 : H0 + 0.75, RZ - 0.02), k > 0 ? rand : 0x8fa2b8], [doos(0.3, 4.6, 0.12, k * (B1 - 0.75), 5.6, RZ - 0.02), rand]]), ...[[-3.6, 1.6], [-1.5, 0.5], [0.2, 1.1], [2.6, 2.2]].map(([x, b]) => [doos(b, 1.5, 0.12, x, (H0 + H1) / 2 + 0.1, RZ - 0.02, 0, 0, -0.42), 0xf6faff]), ...twee((k) => [[doos(3.7, 1.5, D + 1.6, k * (B0 + 1.55), -0.2, 0), zwart], [doos(3.5, 0.24, D + 1.7, k * (B0 + 1.55), 0.72, 0), 0xffc928]]), [doos(2 * B1 - 7, 0.5, 1.5, 0, H1 + 0.32, 1.5), zwart], [doos(2 * B1 - 7, 0.5, 1.5, 0, H1 + 0.32, -1.5), zwart], [doos(0.5, 5.4, 0.2, B0 + 1.55, 5.0, RZ), zwart], [rol(0.95, 0.5, -B0 - 1.55, 4.6, RZ, PI / 2, 0, 0, 0.95, 22), zwart], [rol(0.72, 0.7, -B0 - 1.55, 4.6, RZ, PI / 2, 0, 0, 0.72, 22), 0xf4f7fb], [doos(0.16, 0.72, 0.2, -B0 - 1.4, 4.9, RZ + 0.36, 0, 0, -0.5), rood], ...Array.from({ length: 7 }, (_, i) => { const a = -2.2 + i * 0.73; return [bol(0.12, -B0 - 1.55 + Math.sin(a) * 1.25, 4.6 + Math.cos(a) * 1.25, RZ + 0.05), i > 4 ? rood : 0xffb02a]; })]);
    const lijfM = new THREE.Mesh(vast, new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x8a9ab0, shininess: 70, emissive: nacht ? 0x20242f : 0x10141c })); lijfM.castShadow = lijfM.receiveShadow = true; groep.add(lijfM);
    // de gloeidraden aan de binnenkant: hoe dichter je komt, hoe feller
    const gl = new THREE.MeshBasicMaterial({ color: 0xff6a1a, fog: false, toneMapped: false }), draad = []; for (const k of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -D / 2 + 0.6 + i * (D - 1.2) / 5; draad.push([doos(0.14, 6.0, 0.16, k * (B0 - 0.12), 2.9, z), 0xffffff]); if (i < 5) draad.push([doos(0.14, 0.16, (D - 1.2) / 5, k * (B0 - 0.12), i % 2 ? 0.1 : 5.7, z + (D - 1.2) / 10), 0xffffff]); } const draden = new THREE.Mesh(lijm(draad), gl); groep.add(draden);
    const hendel = new THREE.Mesh(lijm([[doos(1.7, 0.75, 0.9, 0, 0, 0.35), rood], [doos(1.72, 0.2, 0.92, 0, 0.12, 0.36), 0xff8a7a]]), vk); hendel.position.set(B0 + 1.55, 7, RZ + 0.1); groep.add(hendel);
    // een snee brood: korst en kruim, met een gezicht. Ligt in het vlak (x, y), het midden op 0
    const brood = (S, met) => { const p = []; for (let i = 0; i <= 14; i++) { const a = PI * i / 14; p.push([Math.cos(a) * 0.56 * S + (i < 7 ? 0.0 : 0), 0.3 * S + Math.sin(a) * 0.26 * S]); } const sn = (k, z, d) => { const sh = new THREE.Shape(); const q = S * k; sh.moveTo(-0.46 * q, -0.5 * q); sh.lineTo(0.46 * q, -0.5 * q); sh.quadraticCurveTo(0.5 * q, -0.5 * q, 0.5 * q, -0.44 * q); sh.lineTo(0.48 * q, 0.1 * q); sh.bezierCurveTo(0.68 * q, 0.2 * q, 0.62 * q, 0.5 * q, 0.34 * q, 0.5 * q); sh.lineTo(-0.34 * q, 0.5 * q); sh.bezierCurveTo(-0.62 * q, 0.5 * q, -0.68 * q, 0.2 * q, -0.48 * q, 0.1 * q); sh.lineTo(-0.5 * q, -0.44 * q); sh.quadraticCurveTo(-0.5 * q, -0.5 * q, -0.46 * q, -0.5 * q); const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: 0.02 * S, bevelThickness: 0.02 * S, bevelSegments: 2, curveSegments: 7 }); g.translate(0, 0, z - d / 2); return g; };
      const T = 0.11 * S, l = [[sn(1, 0, T), korst], [sn(0.86, 0, T + 0.05 * S), kruim], ...[[-0.2, -0.16, 0.05], [0.26, 0.3, 0.045], [-0.3, 0.28, 0.035], [0.1, -0.34, 0.04], [0.33, -0.12, 0.03]].flatMap(([x, y, r]) => [-1, 1].map((k) => [bol(r * S, x * S, y * S, k * (T / 2 + 0.045 * S), 1.2, 0.9, 0.2, 8), 0xe0b468]))];
      if (met) for (const k of [-1, 1]) l.push(...twee((h) => [[bol(0.085 * S, h * 0.17 * S, 0.2 * S, k * (T / 2 + 0.05 * S), 0.85, 1.2, 0.3, 12), 0xffffff], [bol(0.05 * S, h * 0.165 * S, 0.2 * S, k * (T / 2 + 0.07 * S), 0.9, 1.2, 0.3, 10), 0x2a1a10], [bol(0.05 * S, h * 0.32 * S, 0.06 * S, k * (T / 2 + 0.045 * S), 1.2, 0.8, 0.2, 8), 0xff9a7a]]), [zet(new THREE.TorusGeometry(0.1 * S, 0.02 * S, 6, 14, PI), 0, 0.1 * S, k * (T / 2 + 0.05 * S), 0, 0, PI), 0x6a3a1a]);
      return lijm(l); };
    const bm = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x6a4420, emissiveIntensity: 0.55 }), toast = brood(8.6, true), sneden = [1.5, -1.5].map((z, i) => { const m = new THREE.Mesh(toast, bm); m.castShadow = true; groep.add(m); return { m, z, i }; }); groep.rotation.order = 'YXZ'; scene.add(groep); { P.at(c.s, F); groep.position.copy(plek(c.s - 0.6, 0, 0)); groep.rotation.y = -F.th; }
    // de snee waar je zelf op vliegt, met boter erop
    const N = Math.max(6, Math.min(10, (W.racers || 8) + 2)), onderG = (() => { const a = brood(3.1, false); a.rotateX(-PI / 2); a.rotateY(-PI / 2); return a; })(), onder = inst(onderG, bm, N), boter = inst(lijm([[doos(0.72, 0.16, 0.72, 0.75, 0.3, 0.5, 0, 0.4), 0xffe05a], [bol(0.62, 0.75, 0.24, 0.5, 1, 0.12, 1, 12), 0xffd23a]]), bm, N), op = new Map(); let slag = 9, eigen = false; const vorig = new Map();
    tikken.push((R, t, dt) => {
      const pl = R.player, ver = c.s - pl.s, zicht = pl.path === 0 && ver < 380 && ver > -260; groep.visible = zicht && ver > -60; onder.visible = boter.visible = zicht; if (!zicht) { slag = 9; eigen = false; op.clear(); return; }
      for (const r of R.racers) { const w = vorig.get(r); if (w != null && w < c.s && r.s >= c.s && r.s < c.s + 12) { slag = 0; eigen = r === pl; } vorig.set(r, r.s); } slag += dt;
      const bij = clamp(1 - (ver - 6) / 70, 0, 1), heet = 0.45 + 0.55 * Math.max(bij, slag < 0.6 ? 1 : 0) + 0.06 * Math.sin(t * 23); gl.color.setRGB(1 * heet, 0.4 * heet * heet, 0.08 * heet); hendel.position.y = slag < 0.9 ? 3.0 + 4.4 * ss(slag / 0.09) + 0.5 * Math.sin(slag * 34) * Math.exp(-slag * 7) : 7.4 - 4.4 * ss(bij * 1.6);
      for (const q of sneden) {   // ze springen eruit: bij jou hoog de lucht in, bij de anderen een klein sprongetje
        const u = slag - q.i * 0.05, hoog = eigen && slag < 3; q.m.visible = !(hoog && u > 2.6); if (u > 0 && hoog) { q.m.position.set(q.i ? 4.6 * u : -4.6 * u, H1 - 0.7 + 26 * u - 9.5 * u * u, q.z - (17 + q.i * 7) * u); q.m.rotation.set(-u * (1.6 + q.i), (q.i ? -1 : 1) * u * 0.9, (q.i ? 1 : -1) * u * 1.1); } else { const hop = u > 0 && u < 0.7 ? Math.sin(u / 0.7 * PI) * 3.4 : 0, zak = ss(bij * 1.6) * (slag > 1 ? 1 : 0); q.m.position.set(0, H1 - 0.7 + hop - zak * 3.6 + Math.sin(t * 2 + q.i) * 0.08, q.z); q.m.rotation.set(0, 0, 0); } }
      if (slag < 0.16) { P.at(c.s, F); for (let i = 0; i < 7; i++) { plek(c.s + rnd(3), rnd(7), 1 + Math.random() * 6); glow(P3.x, P3.y, P3.z, Math.sin(F.th) * 24 + rnd(9), 4 + Math.random() * 12, -Math.cos(F.th) * 24 + rnd(9), 0.7, 0.13, 0.05, [0xffe07a, 0xffa23a, 0xfff6d0][i % 3], 1, 1, 9, 0.05); } }
      let n = 0; for (const r of R.racers) {
        if (r.path !== 0) continue; const vliegt = r.schiet === 'rooster' && r.air; let k = op.get(r); if (vliegt && !k) op.set(r, k = { t: 0 }); if (!k) continue; const eig = r === pl;
        if (!vliegt) { op.delete(r); P.at(r.s, F); plek(r.s, r.d, 0.4); for (let i = 0; i < (eig ? 30 : 12); i++) glow(P3.x + rnd(1.2), P3.y, P3.z + rnd(1.2), Math.sin(F.th) * r.v * 0.8 + rnd(6), 2 + Math.random() * 5, -Math.cos(F.th) * r.v * 0.8 + rnd(6), 0.5 + Math.random() * 0.4, 0.14, 0.12, [korst, kruim, 0xd8954a][i % 3], 0.95, 2, 14); continue; }
        if (n >= N) continue; k.t += dt; const p = nk(r), g = ss(k.t / 0.12); P.at(r.s, F); plek(r.s, r.d, r.h - 0.3 + 0.5 * (1 - g)); Q.setFromEuler(E.set(Math.sin(k.t * 3.1) * 0.09, -F.th + PI / 2, p + Math.sin(k.t * 2.3) * 0.05)); onder.setMatrixAt(n, M4.compose(P3, Q, S3.setScalar(Math.max(0.05, g)))); boter.setMatrixAt(n, M4); n++;
        if (Math.random() < dt * (eig ? 34 : 10)) { const f = r.v * (0.5 + Math.random() * 0.3); glow(P3.x + rnd(1.2), P3.y - 0.2, P3.z + rnd(1.2), Math.sin(F.th) * f + rnd(2), r.wvy * 0.5 - 1, -Math.cos(F.th) * f + rnd(2), 0.7, 0.11, 0.09, i3(k.t) ? korst : kruim, 0.9, 2, 9); }
      }
      for (let i = n; i < N; i++) { onder.setMatrixAt(i, NUL); boter.setMatrixAt(i, NUL); } onder.instanceMatrix.needsUpdate = boter.instanceMatrix.needsUpdate = true;
    });
  }

  // ---------- de bliksemafleider ----------
  for (const c of lijst.filter((q) => q.soort === 'afleider')) {
    const koper = 0xd07a3c, koper2 = 0x8a4418, staal = 0x8a96aa, zilver = 0xe2eaf4, donker = 0x2a3040, geel = 0xffc628, R0 = 8.6, MY = 3.4, TOP = MY + R0, PUNT = TOP + 15, groep = new THREE.Group(); groep.rotation.order = 'YXZ'; P.at(c.s, F); groep.position.copy(plek(c.s, 0, 0)); groep.rotation.y = -F.th; scene.add(groep); const th0 = F.th, cs0 = Math.cos(th0), sn0 = Math.sin(th0);
    // de ring: een koperen spoel waar je door rijdt, met dikke isolatoren links en rechts en een punt op de top
    const l = [], NR = 46; for (let i = 0; i < NR; i++) { const a = -0.62 + i / (NR - 1) * (PI + 1.24); l.push([zet(new THREE.TorusGeometry(0.74, 0.2, 7, 14), Math.cos(a) * R0, MY + Math.sin(a) * R0, 0, PI / 2, 0, a - PI / 2 + PI / 2 * 0), i % 2 ? koper : koper2]); }
    l.push([zet(new THREE.TorusGeometry(R0, 0.62, 10, 60, PI + 1.24).rotateZ(-0.62), 0, MY, 0), 0x5a3018]);
    for (const k of [-1, 1]) { const x = k * (R0 + 0.35); l.push([doos(3.4, 3.2, 4.2, k * (R0 - 0.3), -2.2, 0), donker], [doos(3.6, 0.3, 4.4, k * (R0 - 0.3), -0.6, 0), geel]); for (let i = 0; i < 5; i++) l.push([rol(0.95 - i * 0.05, 0.5, x + k * 1.9, 0.4 + i * 0.62, 0, 0, 0, 0, 0.66 - i * 0.04, 18), i % 2 ? 0xf4f0e6 : 0xb85a3a]); l.push([rol(0.2, 8.6, x + k * 1.9, 6.6, 0), staal], [bol(0.95, x + k * 1.9, 11.4, 0, 1, 1, 1, 20), zilver], [zet(new THREE.TorusGeometry(0.95, 0.12, 8, 24), x + k * 1.9, 11.4, 0, PI / 2), koper]); for (let i = 0; i < 7; i++) l.push([doos(0.5, 0.32, 0.06, k * (R0 - 0.3) - 1.44 + i * 0.48, -1.0, 2.14, 0, 0, 0.6), i % 2 ? 0x15161a : geel]); }
    for (let i = 0; i < 4; i++) l.push([rol(0.9 - i * 0.12, 0.5, 0, TOP + 0.7 + i * 0.62, 0, 0, 0, 0, 0.6 - i * 0.1, 16), i % 2 ? 0xf4f0e6 : 0xb85a3a]); l.push([zet(new THREE.CylinderGeometry(0.07, 0.3, 11.5, 12), 0, TOP + 8.6, 0), koper], [bol(0.5, 0, TOP + 6.6, 0, 1, 1, 1, 16), zilver], [zet(new THREE.TorusGeometry(1.3, 0.12, 8, 28), 0, TOP + 5.2, 0, PI / 2), koper], [zet(new THREE.TorusGeometry(0.9, 0.1, 8, 24), 0, TOP + 8.4, 0, PI / 2), koper]);
    const lijf = new THREE.Mesh(lijm(l), new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x9a8a7a, shininess: 60, emissive: 0x3a2416, emissiveIntensity: 0.6 })); lijf.castShadow = lijf.receiveShadow = true; groep.add(lijf);
    // een zigzag tussen twee punten: elke keer als hij flitst, wordt hij opnieuw getrokken
    const bm = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false }), bh = new THREE.MeshBasicMaterial({ color: 0x6ad4ff, fog: false, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), stukG = new THREE.CylinderGeometry(1, 1, 1, 5, 1, true).translate(0, 0.5, 0), NB = 150, ba = new THREE.InstancedMesh(stukG, bm, NB), bb = new THREE.InstancedMesh(stukG, bh, NB), OP = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(); for (const m of [ba, bb]) { m.frustumCulled = false; m.renderOrder = 4; scene.add(m); } let nb = 0;
    const straal = (x0, y0, z0, x1, y1, z1, n, uit, dik) => { A.set(x0, y0, z0); for (let i = 1; i <= n && nb < NB; i++) { const u = i / n, w = i < n ? uit : 0; B.set(x0 + (x1 - x0) * u + rnd(w), y0 + (y1 - y0) * u + rnd(w * 0.6), z0 + (z1 - z0) * u + rnd(w)); C.copy(B).sub(A); const L = C.length(); Q.setFromUnitVectors(OP, C.normalize()); ba.setMatrixAt(nb, M4.compose(A, Q, S3.set(dik, L, dik))); bb.setMatrixAt(nb, M4.compose(A, Q, S3.set(dik * 3.4, L, dik * 3.4))); nb++; A.copy(B); } };
    // de straal waar je op wegvliegt: een grote gele bliksemschicht onder je slee
    const vorm = (d, k, sc) => { const g = plaat([[3.0, 0.1], [0.5, 0.86], [0.75, 0.2], [-2.9, 0.62], [-0.55, -0.5], [-0.8, 0.02], [1.0, -0.42]].map(([x, z]) => [x * sc, z * sc * 1.2]), d); g.rotateX(PI / 2); return [g, k]; }, N = Math.max(6, Math.min(10, (W.racers || 8) + 2)), onder = inst(lijm([vorm(0.24, 0xffd21a, 1), vorm(0.34, 0xfff6b0, 0.72)]), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false }), N), gloed = inst(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: 0x5ac8ff, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), N, false), op = new Map(), vorig = new Map(); let slag = 9, eigen = false, tik = 0;
    const wereld = (x, y) => C.set(groep.position.x + cs0 * x, groep.position.y + y, groep.position.z + sn0 * x);
    tikken.push((R, t, dt) => {
      const pl = R.player, ver = c.s - pl.s, zicht = pl.path === 0 && ver < 420 && ver > -280; groep.visible = zicht && ver > -70; onder.visible = gloed.visible = ba.visible = bb.visible = zicht; if (!zicht) { slag = 9; eigen = false; op.clear(); return; }
      for (const r of R.racers) { const w = vorig.get(r); if (w != null && w < c.s && r.s >= c.s && r.s < c.s + 12 && (r === pl || slag > 0.8)) { slag = 0; eigen = r === pl; } vorig.set(r, r.s); } slag += dt; tik += dt; lijf.material.emissiveIntensity = 0.6 + 2.6 * Math.exp(-slag * 5);
      if (tik > 0.045) { tik = 0; nb = 0; const bij = clamp(1 - (ver - 10) / 150, 0, 1), px = groep.position.x, py = groep.position.y, pz = groep.position.z;
        if (slag < 0.5 && !(slag > 0.16 && slag < 0.22)) { const h = PUNT + 90, x = Math.sin(slag * 40) * 4; straal(px + cs0 * x * 5, py + h, pz + sn0 * x * 5, px, py + PUNT - 1, pz, 13, 4.2, eigen ? 0.42 : 0.24); for (let i = 0; i < 3; i++) { const a = -0.3 + Math.random() * 3.7; wereld(Math.cos(a) * R0, MY + Math.sin(a) * R0); straal(px, py + TOP + 3, pz, C.x, C.y, C.z, 5, 0.9, 0.09); } }
        else if (ver > -20 && Math.random() < 0.35 + bij * 0.65) { const k = Math.random() < 0.5 ? -1 : 1; wereld(k * (R0 + 2.25), 11.4); const x = C.x, y = C.y, z = C.z; straal(x, y, z, px, py + TOP + 5.2, pz, 6, 0.8, 0.08); if (Math.random() < bij) { const a = 0.3 + Math.random() * 2.5; wereld(Math.cos(a) * (R0 - 0.7), MY + Math.sin(a) * (R0 - 0.7)); straal(px, py + PUNT - 1, pz, C.x, C.y, C.z, 7, 1.1, 0.07); } }
        // en om jou heen, zolang je op de straal zit
        if (op.has(pl)) { P.at(pl.s, F); plek(pl.s, pl.d, pl.h + 0.4); const x = P3.x, y = P3.y, z = P3.z, sn = Math.sin(F.th), cs = Math.cos(F.th); for (let i = 0; i < 3; i++) { const a = Math.random() * 6.3, rr = 1.6 + Math.random() * 1.1; straal(x + cs * Math.cos(a) * 0.7, y + Math.sin(a) * 0.5, z + sn * Math.cos(a) * 0.7, x + cs * Math.cos(a) * rr + sn * rnd(1.4), y + Math.sin(a) * rr, z + sn * Math.cos(a) * rr - cs * rnd(1.4), 3, 0.22, 0.03); } }
        for (let i = nb; i < NB; i++) { ba.setMatrixAt(i, NUL); bb.setMatrixAt(i, NUL); } ba.instanceMatrix.needsUpdate = bb.instanceMatrix.needsUpdate = true; }
      if (slag < 0.14 && dt > 0) { const f = eigen ? pl.v * 0.6 : 20; for (let i = 0; i < 9; i++) { const a = -0.4 + Math.random() * 3.9; wereld(Math.cos(a) * R0, MY + Math.sin(a) * R0); glow(C.x, C.y, C.z, sn0 * f + cs0 * Math.cos(a) * 12, Math.sin(a) * 12, -cs0 * f + sn0 * Math.cos(a) * 12, 0.5, 0.16, 0.04, [0xffffff, 0x9ae8ff, 0xfff2a0][i % 3], 1, 1, 6, 0.05); } if (eigen && slag < 0.03) { P.at(pl.s, F); plek(pl.s, pl.d, 1); glow(P3.x, P3.y, P3.z, sn0 * pl.v, pl.wvy || 0, -cs0 * pl.v, 0.3, 4, 26, 0xd8f4ff, 0.85); } }
      let n = 0; for (const r of R.racers) {
        if (r.path !== 0) continue; const vliegt = r.schiet === 'afleider' && r.air, eig = r === pl; let k = op.get(r); if (vliegt && !k) op.set(r, k = { t: 0 }); if (!k) continue;
        if (!vliegt) { op.delete(r); P.at(r.s, F); plek(r.s, r.d, 0.4); for (let i = 0; i < (eig ? 34 : 12); i++) { const a = Math.random() * 6.3, v = 4 + Math.random() * 7; glow(P3.x, P3.y, P3.z, Math.sin(F.th) * r.v * 0.85 + Math.cos(a) * v, 1 + Math.random() * 5, -Math.cos(F.th) * r.v * 0.85 + Math.sin(a) * v, 0.45 + Math.random() * 0.3, 0.15, 0.04, [0xffffff, 0x9ae8ff, 0xffe27a][i % 3], 1, 1, 8, 0.06); } continue; }
        if (n >= N) continue; k.t += dt; const p = nk(r), g = ss(k.t / 0.14), tr = 1 + 0.12 * Math.sin(k.t * 37); P.at(r.s, F); plek(r.s, r.d, r.h - 0.28); Q.setFromEuler(E.set(Math.sin(k.t * 3.3) * 0.1, -F.th + PI / 2, p + Math.sin(k.t * 2.6) * 0.05)); onder.setMatrixAt(n, M4.compose(P3, Q, S3.set(g * tr, g, g * (2 - tr)))); gloed.setMatrixAt(n, M4.compose(P3, Q, S3.set(3.4 * g * tr, 1.0 * g, 2.0 * g * tr))); n++;
        const sn = Math.sin(F.th), cs = Math.cos(F.th); for (let i = Math.floor(dt * (eig ? 80 : 22) + Math.random()); i > 0; i--) { const f = r.v * (0.35 + Math.random() * 0.4); glow(P3.x - sn * 2.4 + rnd(0.5), P3.y + rnd(0.3), P3.z + cs * 2.4 + rnd(0.5), sn * f + rnd(3), r.wvy * 0.4 + rnd(3), -cs * f + rnd(3), 0.4 + Math.random() * 0.3, 0.13, 0.03, [0xffffff, 0x8ae0ff, 0xffe27a][i % 3], 1, 1, 3, 0.06); }
      }
      for (let i = n; i < N; i++) { onder.setMatrixAt(i, NUL); gloed.setMatrixAt(i, NUL); } onder.instanceMatrix.needsUpdate = gloed.instanceMatrix.needsUpdate = true;
    });
  }

  // ---------- de wonderlamp ----------
  for (const c of lijst.filter((q) => q.soort === 'lamp')) {
    const goud = 0xffb81e, licht = 0xffe07a, donker = 0xc87a10, paars = 0x7a3ae0, zee = 0x2ad0a8, rz = 0xe0386a, groep = new THREE.Group(); P.at(c.s, F); groep.position.copy(plek(c.s, 0, 0)); groep.rotation.y = -F.th; scene.add(groep); const th0 = F.th, cs0 = Math.cos(th0), sn0 = Math.sin(th0), l = [];
    // x = links/rechts, z = -bergaf. De buik, de voet, het deksel, de tuit vooruit en het oor naar jou toe
    l.push([zet(new THREE.SphereGeometry(1, 40, 22), 0, 4.4, -8.6, 0, 0, 0, 12, 6.6, 9.6), (x, y) => (y > 9.2 ? licht : y > 5.2 && y < 6.3 ? licht : y < 1.2 ? donker : goud)], [zet(new THREE.LatheGeometry([[0, 0], [8.6, 0.2], [8.8, 1.3], [4.2, 3.0], [3.2, 5.4], [5.4, 8.0]].map(([a, b]) => new THREE.Vector2(a, b)), 30), 0, -8.6, -8.6), (x, y) => (y < -7 ? licht : donker)], [zet(new THREE.SphereGeometry(1, 30, 9, 0, PI * 2, 0, PI / 2), 0, 10.2, -8.6, 0, 0, 0, 5.4, 3.2, 5.0), licht], [zet(new THREE.TorusGeometry(5.4, 0.5, 8, 40), 0, 10.3, -8.6, PI / 2, 0, 0, 1, 0.94, 1), goud], [bol(1.1, 0, 14.0, -8.6, 1, 1.2, 1, 16), paars], [zet(new THREE.TorusGeometry(0.7, 0.22, 7, 18), 0, 13.0, -8.6, PI / 2), goud]);
    l.push(...slurf([[0, 5.0, -15.0, 4.2], [0, 6.6, -20.5, 3.0], [0, 9.4, -25.5, 2.4], [0, 12.6, -29.5, 2.2]], [goud, goud, licht]), [zet(new THREE.TorusGeometry(2.5, 0.5, 9, 28), 0, 13.6, -30.6, 0.7), licht]);
    for (let i = 0; i < 18; i++) { const a = -PI / 2 + (i + 0.5) / 18 * 2 * PI, X = Math.cos(a), Z = Math.sin(a), r = Math.sqrt(1 - ((5.75 - 4.4) / 6.6) ** 2) + 0.012; if (Z > 0.55) continue; l.push([bol(0.5, X * 12 * r, 5.75, -8.6 + Z * 9.6 * r, 1, 1, 1, 9), [zee, rz, paars][i % 3]]); }
    // de poort waar je in rijdt: een kraag met een dikke gouden rand en stenen erop
    const boog = (r1, r2) => { const sh = new THREE.Shape(); sh.moveTo(-r1, -1.6); sh.lineTo(-r1, 1.6); sh.absellipse(0, 1.6, r1, r1 * 0.82, PI, 0, true); sh.lineTo(r1, -1.6); sh.lineTo(r2, -1.6); sh.lineTo(r2, 1.6); sh.absellipse(0, 1.6, r2, r2 * 0.8, 0, PI, false); sh.lineTo(-r2, -1.6); return sh; }; const kraag = new THREE.ExtrudeGeometry(boog(8.7, 7.4), { depth: 4.6, bevelEnabled: false, curveSegments: 22 }); kraag.translate(0, 0, -2.4); l.push([kraag, goud]); const rand = new THREE.ExtrudeGeometry(boog(9.2, 7.5), { depth: 0.7, bevelEnabled: false, curveSegments: 22 }); rand.translate(0, 0, 2.0); l.push([rand, licht]);
    for (let i = 0; i < 11; i++) { const a = PI * (0.04 + 0.92 * i / 10); l.push([bol(0.46, Math.cos(a) * 8.36, 1.6 + Math.sin(a) * 6.75, 2.75, 1, 1, 0.6, 10), [zee, rz, paars][i % 3]]); } for (const k of [-1, 1]) l.push([doos(1.7, 0.5, 1.2, k * 8.36, 0.1, 2.5), licht]);
    // het oor: een grote krul boven de poort
    l.push(...slurf([[0, 9.4, -2.6, 0.9], [0, 13.6, 0.6, 0.85], [0, 16.4, -1.8, 0.8], [0, 15.6, -5.4, 0.75], [0, 12.6, -6.0, 0.7]], [goud, licht]));
    const lijf = new THREE.Mesh(lijm(l), new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0xfff0b0, shininess: 50, emissive: 0x5a3204, emissiveIntensity: nacht ? 0.9 : 0.6 })); lijf.castShadow = true; groep.add(lijf);
    // de draaikolk in de poort
    const doek = document.createElement('canvas'); doek.width = doek.height = 256; { const g = doek.getContext('2d'); const z = g.createRadialGradient(128, 128, 6, 128, 128, 180); z.addColorStop(0, '#fff2ff'); z.addColorStop(0.16, '#e0a0ff'); z.addColorStop(0.5, '#8a3ae8'); z.addColorStop(1, '#2a0a5a'); g.fillStyle = z; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.lineCap = 'round'; for (let k = 0; k < 5; k++) for (let i = 0; i < 60; i++) { const u = i / 60, a = u * 4.6 + k * 1.2566, r = 12 + u * 165; g.fillStyle = `rgba(255,${200 + 40 * (k % 2)},255,${0.5 * (1 - u * 0.6)})`; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 3 + u * 9, 0, 7); g.fill(); } }
    const kt = new THREE.CanvasTexture(doek); kt.colorSpace = THREE.SRGBColorSpace; const kolk = new THREE.Mesh(new THREE.CircleGeometry(11, 40), new THREE.MeshBasicMaterial({ map: kt, fog: false })), masker = new THREE.Group(); { const sh = new THREE.Shape(); sh.moveTo(-7.5, -1.6); sh.lineTo(-7.5, 1.6); sh.absellipse(0, 1.6, 7.5, 6.1, PI, 0, true); sh.lineTo(7.5, -1.6); const mg = new THREE.ShapeGeometry(sh, 24), uv = mg.attributes.uv, ps = mg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i), ps.getY(i)); kolk.geometry.dispose(); kolk.geometry = mg; kt.center.set(0.5, 0.5); } kolk.position.set(0, 0, 1.2); masker.add(kolk); groep.add(masker); const uvB = kolk.geometry.attributes.uv.array.slice(), draai = (h) => { const u = kolk.geometry.attributes.uv, q = Math.cos(h) / 20, v = Math.sin(h) / 20; for (let i = 0; i < u.count; i++) { const x = uvB[i * 2], y = uvB[i * 2 + 1] - 2.6; u.setXY(i, 0.5 + x * q - y * v, 0.5 + x * v + y * q); } u.needsUpdate = true; };
    // het tapijt waar je op vliegt
    const N = Math.max(6, Math.min(10, (W.racers || 8) + 2)), kleed = inst(M.zweefkleed(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x3a1a2a }), N), op = new Map(), vorig = new Map(), C = new THREE.Vector3(); let slag = 9, st = 0;
    const wereld = (x, y, z) => C.set(groep.position.x + cs0 * x - sn0 * z, groep.position.y + y, groep.position.z + sn0 * x + cs0 * z);
    tikken.push((R, t, dt) => {
      const pl = R.player, ver = c.s - pl.s, zicht = pl.path === 0 && ver < 420 && ver > -280; groep.visible = zicht && ver > -4; kleed.visible = zicht; if (!zicht) { slag = 9; op.clear(); return; } draai(-t * 1.9);
      for (const r of R.racers) { const w = vorig.get(r); if (w != null && w < c.s && r.s >= c.s && r.s < c.s + 12 && r === pl) slag = 0; vorig.set(r, r.s); } slag += dt; const bij = clamp(1 - (ver - 6) / 80, 0, 1); lijf.material.emissiveIntensity = (nacht ? 0.9 : 0.6) + bij * 0.35 * (0.5 + 0.5 * Math.sin(t * 9)); lijf.scale.setScalar(1 + bij * 0.012 * Math.sin(t * 21));
      if ((st += dt) > 0.05 && groep.visible) { st = 0; for (let i = 0; i < 2; i++) { wereld(rnd(1.4), 14.6, -31.6); glow(C.x, C.y, C.z, sn0 * 4 + rnd(1.4), 4 + Math.random() * 3, -cs0 * 4 + rnd(1.4), 1.6, 1.2, 4.6, i ? 0xb06aff : 0xe0a8ff, 0.5, 4, -2); } }
      if (slag < 0.18 && dt > 0) for (let i = 0; i < 6; i++) { const k = i % 2 ? 1 : -1; P.at(pl.s, F); plek(pl.s, pl.d + k * (2.2 + Math.random() * 3), 1 + Math.random() * 3); glow(P3.x, P3.y, P3.z, Math.sin(F.th) * pl.v * 0.9 + Math.cos(F.th) * k * 6, (pl.wvy || 0) * 0.8 + rnd(3), -Math.cos(F.th) * pl.v * 0.9 + Math.sin(F.th) * k * 6, 0.8, 1.2, 4.2, [0xb06aff, 0xe0a8ff, 0xffe07a][i % 3], 0.6, 4, -1); }
      let n = 0; for (const r of R.racers) {
        if (r.path !== 0) continue; const vliegt = r.schiet === 'lamp' && r.air, eig = r === pl; let k = op.get(r); if (vliegt && !k) op.set(r, k = { t: 0 }); if (!k) continue; P.at(r.s, F);
        if (!vliegt) { op.delete(r); plek(r.s, r.d, 0.4); for (let i = 0; i < (eig ? 26 : 10); i++) { const a = Math.random() * 6.3, v = 4 + Math.random() * 7; glow(P3.x, P3.y, P3.z, Math.sin(F.th) * r.v * 0.85 + Math.cos(a) * v, 1 + Math.random() * 5, -Math.cos(F.th) * r.v * 0.85 + Math.sin(a) * v, 0.5 + Math.random() * 0.3, 0.16, 0.05, [0xffe07a, 0xff7ac0, 0xb06aff][i % 3], 1, 1, 9, 0.06); } continue; }
        if (n >= N) continue; k.t += dt; const g = ss(k.t / 0.16); plek(r.s, r.d, r.h - 0.55); Q.setFromEuler(E.set(Math.sin(k.t * 3.1) * 0.1, -F.th + PI / 2, nk(r) + Math.sin(k.t * 5) * 0.06)); kleed.setMatrixAt(n, M4.compose(P3, Q, S3.set(1.75 * g, 1.3 + 0.5 * Math.sin(k.t * 9), 1.6 * g))); n++;
        if (Math.random() < dt * (eig ? 40 : 10)) { const f = r.v * (0.5 + Math.random() * 0.3), sn = Math.sin(F.th), cs = Math.cos(F.th); glow(P3.x - sn * 1.8 + rnd(1.2), P3.y, P3.z + cs * 1.8 + rnd(1.2), sn * f + rnd(2), r.wvy * 0.5 - 1, -cs * f + rnd(2), 0.6, 0.15, 0.04, [0xffe07a, 0xff9ad0, 0xc08aff][Math.random() * 3 | 0], 1, 1, 2, 0.06); }
      }
      for (let i = n; i < N; i++) kleed.setMatrixAt(i, NUL); kleed.instanceMatrix.needsUpdate = true;
    });
  }

  // ---------- wie een vonkenbal pakt, rijdt door een klein vuurwerk ----------
  const ballen = W.obstacles.filter((o) => o.dier && o.dier.soort === 'vonkbal'), gehad = new Map();
  if (ballen.length) tikken.push((R) => {
    const pl = R.player, t = W.t; for (const o of ballen) {
      if (o.wegT == null || !(o.weg > t) || gehad.get(o) === o.wegT || t < o.wegT) continue; gehad.set(o, o.wegT); if (t - o.wegT > 0.2 || Math.abs(o.s - pl.s) > 70) continue;
      const q = o.dier; P.at(o.s, F); plek(o.s, o.d, q.hang ? q.op || 0 : 1.25); const f = Math.abs(o.s - pl.s) < 8 ? pl.v : 24, sn = Math.sin(F.th) * f, cs = -Math.cos(F.th) * f, vy = q.hang ? pl.wvy || 0 : -F.sl * f;
      for (let i = 0; i < 34; i++) { const a = i * 2.39996, h = 1 - (i + 0.5) / 34 * 2, z = Math.sqrt(1 - h * h), v = 5 + Math.random() * 6; glow(P3.x, P3.y, P3.z, sn * 0.95 + Math.cos(a) * z * v, vy * 0.9 + h * v + 1.5, cs * 0.95 + Math.sin(a) * z * v, 0.45 + Math.random() * 0.4, 0.13, 0.03, [0xffe07a, 0xffb02a, 0xff7ac0, 0xffffff][i % 4], 1, 1, 6, 0.05); }
    }
  });
  return (R, t, dt) => { for (const f of tikken) f(R, t, dt); };
}
