// Waar je mee weggeschoten wordt op de pistes van ronde 2 (23 dec). De boog is die van het gewone kanon (sim.js, W.cannons); het veld `soort` zegt wat er staat:
//   pijl       een rij vuurpijlen: je rijdt er een op, ze neemt je mee de lucht in, en voorbij het hoogste punt ontploft ze onder je in een bol van vonken
//   katapult   een grote katapult op rails: ze schuift mee naar waar jij aankomt, en slingert je over de muur
//   spuit      het spuitgat van een walvis: een zuil van water
import { modellen } from './dieren3d.js';
import { vormhulp } from './vormhulp.js';
import { baanhulp } from './baanhulp.js';

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export function schietBeeld({ THREE, W, scene, F, bankY, glow }) {
  const lijst = (W.cannons || []).filter((c) => c.soort); if (!lijst.length) return null;
  const tikken = [], M = modellen(THREE), H = vormhulp(THREE, M), { lijm, zet, bol, doos, rol, kegel } = M, { twee, plaat, ster, kom, slurf } = H, M4 = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), V = new THREE.Vector3(), NUL = new THREE.Matrix4().makeScale(0, 0, 0);
  const { P, zet: plek, inst } = baanhulp({ THREE, W, scene, F, bankY, P3 }), nacht = W.night || W.licht === 'nacht', vk = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: nacht ? 0x2a2434 : 0 }), rnd = (a) => (Math.random() - 0.5) * 2 * a;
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
