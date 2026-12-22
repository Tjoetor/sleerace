// De Toverberg (22 dec): lucht, licht en decor van Kerstnacht, de Maanpiste, de Snoepberg en het Spookbos. view3d.js roept dit aan tijdens de bouw;
// op een gewone piste gebeurt hier niets. Alles is geïnstantieerd of één puntenwolk, zodat een iPhone er weinig van merkt.
import { wereldLucht } from './werelden.js';
import { bankY } from './track.js';
const MOODS = ['kerst', 'maan', 'snoep', 'spook'];
export const isTover = (W) => MOODS.includes(W.mood) || !!W.wereld;   // W.wereld: de werelden uit werelden.js (Boerenberg, ...)
const LAMP = [0xff3b3b, 0xffc928, 0x3bff6a, 0x3aa0ff, 0xff6ad5];   // kerstlampjes

// sneeuwkleuren van deze wereld (vóór het landschap gebouwd wordt)
export function toverKleuren(W, COL) {
  const z = W.wereld ? { ...W.wereld.kl, ...(W.wereld.klId || {})[W.basis], ...(W.wereld.klLicht || {})[W.licht] } : { maan: { snow: 0x9da2ae, snowLo: 0x777d8b, under: 0x535864, rock: 0x4a4e59, rock2: 0x686c77, forest: 0x7c818d, forestFar: 0x7c818d, piste: 0xa4a9b6, field: 0x8c919c },
    snoep: { snow: 0xffe3f1, snowLo: 0xffc6e0, under: 0xf7a8cf, rock: 0x8a5436, rock2: 0xa9704a, forest: 0x8fd8c4, forestFar: 0x9fe0cf, piste: 0xfff4fb, field: 0xffdcec } }[W.mood];
  if (z) for (const k in z) COL[k].setHex(z[k]);
}

// ---------- bomen ----------
// limb en partsGeo komen uit view3d.js: buizen en een samengevoegde boom met vertexkleuren. Takken beginnen boven 3,4 m: je rijdt eronderdoor.
export function toverBoom(THREE, W, { limb, partsGeo, rng }) {
  if (W.wereld) return W.wereld.boom ? W.wereld.boom(THREE, { limb, partsGeo, rng }, W) : null;
  if (W.mood === 'snoep') return (seed) => {   // een lolly: wit stokje, een grote schijf met een draaikolk, en een kleinere erachter
    const r = rng(seed), parts = [], stok = () => [1, 0.97, 0.98];
    const lolly = (x, z, h, R, a, k1, k2) => {
      parts.push([limb(x, -0.5, z, x, h, z, 0.2, 0.2), stok]);
      const N = 18, J = 5, pos = [], kl = [];   // ringen om en om: van ver leest dat als een lolly, en het kost weinig driehoeken
      for (const kant of [-1, 1]) for (let i = 0; i < N; i++) for (let j = 0; j < J; j++) {
        const p = (ii, jj) => { const rr = R * jj / J, an = ii / N * 6.2832; return [Math.cos(an) * rr, Math.sin(an) * rr, kant * 0.42 * Math.sqrt(1 - (jj / J) ** 2 * 0.82)]; };
        const q = [p(i, j), p(i + 1, j), p(i, j + 1), p(i + 1, j + 1)], om = kant > 0 ? [0, 2, 1, 1, 2, 3] : [0, 1, 2, 1, 3, 2], c = j % 2 ? k2 : k1;
        for (const o of om) { const [u, v, w] = q[o]; pos.push(x + u * Math.cos(a) + w * Math.sin(a), h + R * 0.86 + v, z - u * Math.sin(a) + w * Math.cos(a)); kl.push(c); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); let n = 0; parts.push([g, () => kl[n++]]);
    };
    lolly(0, 0, 6.4, 2.9, r() * 1.2 - 0.6, [1.5, 0.3, 0.72], [1.45, 1.35, 1.4]);
    lolly(2.6, 1.2, 4.6, 1.7, r() * 1.4, [0.3, 1.15, 1.3], [1.5, 1.4, 0.7]);
    return partsGeo(parts);
  };
  if (W.mood === 'maan') return (seed) => {   // geen bomen op de maan: brokken steen
    const r = rng(seed), parts = [], grijs = (y, ny) => { const k = 0.3 + 0.34 * (ny * 0.5 + 0.5); return [k, k * 1.01, k * 1.07]; };
    for (const [x, z, R] of [[0, 0, 2.3], [1.9, 0.8, 1.3], [-1.5, 1.2, 1.0]]) { const g = new THREE.IcosahedronGeometry(R, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getY(i), c = P.getZ(i), k = 0.86 + 0.24 * Math.sin(a * 2.3 + seed) * Math.cos(b * 2.9 + c * 1.7); P.setXYZ(i, a * k, b * k * 1.25, c * k); } g.rotateY(r() * 6); g.translate(x, R * 0.8, z); parts.push([g, grijs]); }
    return partsGeo(parts);
  };
  if (W.mood === 'spook') return (seed) => {   // kromme kale bomen met klauwen van takken
    const r = rng(seed), parts = [], hout = (y, ny) => { const k = 0.8 + 0.5 * Math.max(0, ny); return [0.17 * k, 0.12 * k, 0.2 * k]; };
    let x = 0, z = 0, y = -0.5; const st = [];
    for (let k = 0; k < 5; k++) { const nx = x + (r() - 0.45) * 1.1, nz = z + (r() - 0.5) * 0.9, ny = y + 2.2; parts.push([limb(x, y, z, nx, ny, nz, 0.62 - k * 0.11, 0.51 - k * 0.11), hout]); x = nx; z = nz; y = ny; if (k) st.push([x, y, z]); }
    st.forEach(([sx, sy, sz], k) => { for (let j = 0; j < 2; j++) { const a = k * 2.1 + j * 3.1 + r(), L = 2.5 - k * 0.3, mx = sx + Math.cos(a) * L * 0.6, mz = sz + Math.sin(a) * L * 0.6, my = sy + 0.9, ex = sx + Math.cos(a + 0.4) * L, ez = sz + Math.sin(a + 0.4) * L, ey = my - 0.3 + r() * 1.2;
      parts.push([limb(sx, sy, sz, mx, my, mz, 0.2, 0.13), hout], [limb(mx, my, mz, ex, ey, ez, 0.13, 0.03), hout], [limb(mx, my, mz, mx + Math.cos(a - 0.7) * 1.1, my + 1.3, mz + Math.sin(a - 0.7) * 1.1, 0.1, 0.03), hout]); } });
    return partsGeo(parts);
  };
  return null;
}

// ---------- lucht en licht ----------
export function toverLucht({ THREE, W, scene, sky, HAZE, sun, hemi, sunDir, rng, richting }) {
  if (W.wereld) { wereldLucht({ THREE, sky, scene, HAZE, sun, hemi, richting, sunDir }, W.wereld.lucht[W.licht] || W.wereld.lucht.dag); return; }
  const u = sky.material.uniforms, hor = (h) => { u.cHor.value = new THREE.Color(h); };
  const wereld = (soort, ver, dicht, berg) => { u.uWorld.value = soort; u.uLmAz.value = richting - 0.12; u.cVer.value.setHex(ver); u.cDicht.value.setHex(dicht); if (berg != null) u.cBerg.value.setHex(berg); };
  if (W.mood === 'snoep') {   // suikerspin: munt boven, roze onder, en voor je uit een berg van aardbeienijs met slagroom
    HAZE.setHex(0xffd3ea); scene.fog.color.copy(HAZE); wereld(1, 0xffb3dc, 0xc79bff, 0xff6fb5);
    hor(0xffc2e2); u.cMid.value.setHex(0xa9dcff); u.cZen.value.setHex(0x55b9f0); u.uWarm.value = 0.7; sun.color.setHex(0xfff0d8); hemi.color.setHex(0xc8b8ff); hemi.groundColor.setHex(0xffd9ec); hemi.intensity *= 1.05;
  }
  if (W.mood === 'maan') {   // een zwarte lucht vol sterren, hard zonlicht en de aarde boven de horizon
    HAZE.setHex(0x23262f); scene.fog.color.copy(HAZE); scene.fog.density = 0.0006; wereld(3, 0x3c404b, 0x24272f);
    hor(0x0b0d14); u.cMid.value.setHex(0x05060b); u.cZen.value.setHex(0x010103); u.uWarm.value = 0; u.uCloud.value = 0;
    sun.color.setHex(0xfff6e6); sun.intensity *= 0.92; hemi.color.setHex(0x7f93c8); hemi.groundColor.setHex(0x50535e); hemi.intensity *= 0.62;
    sterren(THREE, sky, rng, 1800); sky.add(aarde(THREE, richting));
  }
  if (W.mood === 'kerst') { HAZE.setHex(0x1a1c3c); scene.fog.color.copy(HAZE); u.cMid.value.setHex(0x141a48); u.cZen.value.setHex(0x060a22); u.uPanoTint.value.setRGB(0.1, 0.1, 0.22); hemi.color.setHex(0x8f8ce0); hemi.groundColor.setHex(0x4a3550); hemi.intensity = 0.55; sun.color.setHex(0xb8c2ff); sun.intensity = 0.8; }
  if (W.mood === 'spook') {   // groene mist en een veel te grote maan
    HAZE.setHex(0x17261f); scene.fog.color.copy(HAZE); scene.fog.density = 0.0042; u.cMid.value.setHex(0x1b2440); u.cZen.value.setHex(0x0a0618); u.uPanoTint.value.setRGB(0.05, 0.1, 0.08);
    hemi.color.setHex(0x7fd89a); hemi.groundColor.setHex(0x3a2a52); hemi.intensity = 0.5; sun.color.setHex(0xa9f0c0); sun.intensity = 0.7; sky.add(maan(THREE, richting));
  }
}
function sterren(THREE, sky, rng, n) {
  const pos = new Float32Array(n * 3), rr = rng(77); for (let i = 0; i < n; i++) { const a = rr() * Math.PI * 2, y = 0.03 + rr() * 0.97, c = Math.sqrt(1 - y * y); pos.set([Math.cos(a) * c * 20000, y * 20000, Math.sin(a) * c * 20000], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const st = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.9, depthWrite: false })); st.renderOrder = -9; st.frustumCulled = false; sky.add(st);
}
const doek = (w, h, teken) => { const c = document.createElement('canvas'); c.width = w; c.height = h; teken(c.getContext('2d'), w, h); return c; };
function schijf(THREE, az, el, maat, c) {   // een schijf ver weg in de lucht, met de voorkant naar je toe
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false })), R = 18000;
  s.position.set(Math.cos(az) * Math.cos(el) * R, Math.sin(el) * R, Math.sin(az) * Math.cos(el) * R); s.scale.setScalar(maat); s.renderOrder = -7; s.frustumCulled = false; return s;
}
function aarde(THREE, az) {
  return schijf(THREE, az + 0.2, 0.3, 5200, doek(512, 512, (g, w) => {
    const m = w / 2, R = w * 0.4; const gl = g.createRadialGradient(m, m, R * 0.95, m, m, R * 1.22); gl.addColorStop(0, 'rgba(120,190,255,0.75)'); gl.addColorStop(1, 'rgba(120,190,255,0)'); g.fillStyle = gl; g.fillRect(0, 0, w, w);
    g.save(); g.beginPath(); g.arc(m, m, R, 0, 6.3); g.clip(); const z = g.createLinearGradient(m - R, m - R, m + R, m + R); z.addColorStop(0, '#4fb4ff'); z.addColorStop(0.6, '#1763d6'); z.addColorStop(1, '#0a2f86'); g.fillStyle = z; g.fillRect(0, 0, w, w);
    let q = 9; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; const vlek = (x, y, s, kl, n) => { g.fillStyle = kl; for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(x + (r() - 0.5) * s * 1.6, y + (r() - 0.5) * s * 1.2, s * (0.2 + r() * 0.3), s * (0.14 + r() * 0.22), r() * 3, 0, 6.3); g.fill(); } };
    vlek(m - 70, m - 60, 110, '#4caf5a', 12); vlek(m - 40, m + 80, 80, '#5fbd62', 9); vlek(m + 95, m - 20, 90, '#7cc36a', 9); vlek(m + 90, m - 25, 50, '#d9c27a', 5); vlek(m, m - R + 8, 90, '#ffffff', 7); vlek(m, m + R - 6, 90, '#ffffff', 7);
    g.globalAlpha = 0.8; for (let i = 0; i < 16; i++) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(m + (r() - 0.5) * R * 1.8, m + (r() - 0.5) * R * 1.7, 24 + r() * 50, 5 + r() * 9, -0.25 + r() * 0.3, 0, 6.3); g.fill(); } g.globalAlpha = 1;
    const sch = g.createRadialGradient(m - R * 0.5, m - R * 0.5, R * 0.5, m - R * 0.2, m - R * 0.2, R * 1.35); sch.addColorStop(0, 'rgba(0,0,20,0)'); sch.addColorStop(1, 'rgba(0,0,20,0.75)'); g.fillStyle = sch; g.fillRect(0, 0, w, w); g.restore();
  }));
}
function maan(THREE, az) {
  return schijf(THREE, az + 0.06, 0.24, 8200, doek(512, 512, (g, w) => {
    const m = w / 2, R = w * 0.33, gl = g.createRadialGradient(m, m, R * 0.9, m, m, w / 2); gl.addColorStop(0, 'rgba(214,255,190,0.6)'); gl.addColorStop(1, 'rgba(150,255,170,0)'); g.fillStyle = gl; g.fillRect(0, 0, w, w);
    g.save(); g.beginPath(); g.arc(m, m, R, 0, 6.3); g.clip(); const z = g.createRadialGradient(m - 50, m - 50, 10, m, m, R * 1.2); z.addColorStop(0, '#fffbe0'); z.addColorStop(1, '#d7e8a8'); g.fillStyle = z; g.fillRect(0, 0, w, w);
    g.fillStyle = 'rgba(150,170,110,0.35)'; for (const [x, y, r] of [[-60, -40, 34], [40, 30, 44], [70, -70, 22], [-30, 80, 26], [-100, 40, 18], [10, -100, 16]]) { g.beginPath(); g.arc(m + x, m + y, r, 0, 6.3); g.fill(); } g.restore();
    g.strokeStyle = '#120c1c'; g.lineWidth = 6; g.lineCap = 'round'; for (const [x, y, k] of [[m - 60, m + 40, 1], [m + 10, m + 78, 0.8], [m + 86, m + 10, 0.7]]) { g.beginPath(); g.moveTo(x - 26 * k, y - 10 * k); g.quadraticCurveTo(x - 10 * k, y - 20 * k, x, y); g.quadraticCurveTo(x + 10 * k, y - 20 * k, x + 26 * k, y - 10 * k); g.stroke(); }   // vleermuizen
  }));
}

// ---------- decor langs de piste ----------
// plekken = punten naast de piste [x, y, z, richting, kant (0 links, 1 rechts), s]; bomen = sparren vlak naast de piste. Geeft een functie tik(t) terug die elk beeld loopt.
export function toverDecor({ THREE, W, scene, lam, inst, plekken, bomen, F, grond }) {
  const tikken = [], P = W.main, plek = (s, d, h = 0) => { P.at(s, F); return [F.x + Math.cos(F.th) * d, F.y + h, F.z + Math.sin(F.th) * d]; };
  const zet = (m, s, d, h = 0, draai = 0) => { const p = plek(s, d, h); m.position.set(p[0], p[1], p[2]); m.rotation.y = -F.th + draai; m.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(m); return m; };
  if (W.wereld) { if (W.wereld.decor) W.wereld.decor({ THREE, W, scene, lam, inst, plekken, bomen, F, grond, bankY, zet, plek, tikken, doek, schijf, lichtjes }); return (t) => { for (const f of tikken) f(t); }; }
  if (W.mood === 'kerst') {
    // lichtslingers langs de hele piste, van paal tot paal, en lampjes in de bomen vlak ernaast: samen één puntenwolk
    const pos = [], kl = [], c = new THREE.Color(); let n = 0;
    const lamp = (x, y, z) => { pos.push(x, y, z); c.setHex(LAMP[n++ % LAMP.length]); kl.push(c.r, c.g, c.b); };
    for (const kant of [0, 1]) { const l = plekken.filter((q) => q[4] === kant); for (let i = 0; i + 1 < l.length; i++) { const a = l[i], b = l[i + 1]; if (b[5] - a[5] > 30) continue; const N = 11; for (let k = 0; k < N; k++) { const f = k / N, zak = 4 * f * (1 - f) * 0.75; lamp(a[0] + (b[0] - a[0]) * f, a[1] + 2.2 + (b[1] - a[1]) * f - zak, a[2] + (b[2] - a[2]) * f); } } }
    for (const [x, y, z, sc, rot] of bomen) for (let k = 0; k < 16; k++) { const h = 2.4 + k * 0.62, R = Math.max(0.3, (13.4 - h) * 0.27) * sc, a = k * 2.4 + rot; lamp(x + Math.cos(a) * R, y + h * sc, z + Math.sin(a) * R); }
    tikken.push(lichtjes(THREE, scene, pos, kl, 0.17));
    // zuurstokbogen
    const streep = new THREE.CanvasTexture(doek(64, 64, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e2202e'; g.beginPath(); g.moveTo(0, 0); g.lineTo(32, 0); g.lineTo(64, 64); g.lineTo(32, 64); g.fill(); })); streep.wrapS = streep.wrapT = THREE.RepeatWrapping; streep.repeat.set(9, 1); streep.colorSpace = THREE.SRGBColorSpace;
    const stok = new THREE.MeshStandardMaterial({ map: streep, emissive: 0xffffff, emissiveMap: streep, emissiveIntensity: 0.4, roughness: 0.35 });
    const bocht = new THREE.CatmullRomCurve3([[0, -0.4, 0], [0, 3, 0], [0, 5.4, 0], [0.5, 6.7, 0], [1.7, 7.2, 0], [2.9, 6.6, 0], [3.2, 5.5, 0]].map((v) => new THREE.Vector3(...v))), geo = new THREE.TubeGeometry(bocht, 36, 0.34, 9);
    for (const s of W.torii) for (const k of [-1, 1]) { P.at(s, F); const m = new THREE.Mesh(geo, stok); m.scale.x = -k; zet(m, s, k < 0 ? F.wl - 1.2 : F.wr + 1.2); m.material.side = THREE.DoubleSide; }
    // de grote kerstboom naast de finish
    const boom = new THREE.Group(), groen = new THREE.MeshStandardMaterial({ color: 0x1f6b3c, roughness: 0.9, flatShading: true }), wit = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.9, flatShading: true }), lp = [], lk = [];
    for (let k = 0; k < 6; k++) { const R = 9 - k * 1.45, y = 4 + k * 4.1, a = new THREE.Mesh(new THREE.ConeGeometry(R, 7, 14), groen), b = new THREE.Mesh(new THREE.ConeGeometry(R * 0.72, 5.1, 14), wit); a.position.y = y + 3.5; b.position.y = y + 4.6; boom.add(a, b); for (let i = 0; i < 26 - k * 3; i++) { const an = i / (26 - k * 3) * 6.283; lp.push([Math.cos(an) * R * 0.98, y + 0.2, Math.sin(an) * R * 0.98]); } }
    const stam = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.5, 6, 8), lam(0x4a3020)); stam.position.y = 2; boom.add(stam);
    const ster = new THREE.Mesh(new THREE.OctahedronGeometry(2, 0), new THREE.MeshBasicMaterial({ color: 0xffd84a, fog: false })); ster.position.y = 32.6; boom.add(ster); tikken.push((t) => { ster.rotation.y = t * 1.2; });
    P.at(W.sFinish + 34, F); zet(boom, W.sFinish + 34, F.wr + 15, -1); for (const _ of lp) { c.setHex(LAMP[n++ % LAMP.length]); lk.push(c.r, c.g, c.b); }
    tikken.push(lichtjes(THREE, scene, lp.flatMap(([x, y, z]) => [boom.position.x + x, boom.position.y + y, boom.position.z + z]), lk, 0.6));
  }
  if (W.mood === 'snoep') {
    // donuts over de piste: je rijdt of vliegt door het gat
    const R = 12.4, deeg = new THREE.MeshStandardMaterial({ color: 0xd99a55, roughness: 0.7 }), ring = new THREE.TorusGeometry(R, 2.1, 12, 40), glazuur = new THREE.TorusGeometry(R, 2.08, 12, 40).translate(0, 0, 0.4);   // het glazuur ligt aan de kant waar jij vandaan komt
    const GLAZUUR = [0xff6fb5, 0x7a4424, 0x8fe3d0, 0xfff0a8];   // aardbei, chocolade, munt, vanille; licht een beetje op, want je kijkt tegen de zon in
    const spr = [], KL = [0xffffff, 0xfff27a, 0x5fd8ff, 0xff4f7d, 0x7dff9a], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), E = new THREE.Vector3(1, 1, 1), c = new THREE.Color();
    W.torii.forEach((s, i) => {
      const g = new THREE.Group(); g.add(new THREE.Mesh(ring, deeg), new THREE.Mesh(glazuur, new THREE.MeshStandardMaterial({ color: GLAZUUR[i % 4], emissive: GLAZUUR[i % 4], emissiveIntensity: 0.38, roughness: 0.3 }))); zet(g, s, 0, 5); g.updateMatrixWorld();
      for (let k = 0; k < 70; k++) { const a = k * 2.399, b = 0.45 + ((k * 0.618) % 1) * 2.0, q = R + Math.cos(b) * 2.2; Q.setFromAxisAngle(V.set(0, 0, 1), k * 1.7); M.compose(V.set(Math.cos(a) * q, Math.sin(a) * q, Math.sin(b) * 2.2 + 0.4), Q, E); spr.push(M.clone().premultiply(g.matrixWorld)); }
    });
    if (spr.length) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.62, 0.17, 0.17), new THREE.MeshBasicMaterial({ color: 0xffffff }), spr.length); spr.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, c.setHex(KL[i % 5])); }); im.frustumCulled = false; scene.add(im); }
    // gomballen en suikerspinnen langs de rand
    const bal = new THREE.SphereGeometry(1, 14, 10); bal.scale(1, 0.86, 1); inst(bal, new THREE.MeshStandardMaterial({ roughness: 0.25 }), plekken.map((q, i) => [q[0] + Math.cos(q[3]) * (q[4] ? 1 : -1) * 1.6, q[1] + 0.35, q[2] + Math.sin(q[3]) * (q[4] ? 1 : -1) * 1.6, 0.6 + (i * 0.37 % 1) * 0.6, [0xff5fa8, 0x5fd0ff, 0xffd84a, 0x8be36b, 0xb58bff][i % 5]]));
  }
  if (W.mood === 'maan') {
    // kraters: ringen van opgestoven stof naast de baan, een lander, en de raket aan de finish
    const krat = new THREE.TorusGeometry(1, 0.26, 6, 22); krat.rotateX(Math.PI / 2); krat.scale(1, 0.7, 1);
    inst(krat, lam(0xffffff), plekken.filter((q, i) => i % 3 === 0).map((q, i) => { const w = 5 + (i * 0.618 % 1) * 9, k = q[4] ? 1 : -1; return [q[0] + Math.cos(q[3]) * k * w, q[1] - 0.25, q[2] + Math.sin(q[3]) * k * w, 1.4 + (i * 0.37 % 1) * 3, 0x9ca1ad]; }));
    const raket = new THREE.Group(), wit = new THREE.MeshStandardMaterial({ color: 0xf2f4f8, roughness: 0.35 }), rood = new THREE.MeshStandardMaterial({ color: 0xe5352b, roughness: 0.4 }), blauw = new THREE.MeshStandardMaterial({ color: 0x4fb4ff, emissive: 0x2a7fd0, emissiveIntensity: 0.7 });
    const romp = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [2.4, 0], [3.1, 4], [3.3, 9], [2.8, 15], [1.7, 19.5]].map((v) => new THREE.Vector2(...v)), 20), wit), neus = new THREE.Mesh(new THREE.ConeGeometry(1.75, 5, 20), rood); romp.position.y = 4; neus.position.y = 26; raket.add(romp, neus);
    for (const y of [12, 17]) { const r = new THREE.Mesh(new THREE.SphereGeometry(1.1, 14, 10), blauw); r.position.set(0, y, 2.7); raket.add(r); }
    for (let k = 0; k < 3; k++) { const v = new THREE.Mesh(new THREE.BoxGeometry(0.5, 8, 4.4), rood); v.position.set(Math.sin(k * 2.094) * 3.8, 4, Math.cos(k * 2.094) * 3.8); v.rotation.y = k * 2.094; raket.add(v); }
    P.at(W.sFinish + 30, F); zet(raket, W.sFinish + 30, F.wr + 13, -1);
    for (const [s, kant] of [[W.sStart + 60, -1], [W.sFinish * 0.45, 1]]) {
      const l = new THREE.Group(), goud = new THREE.MeshStandardMaterial({ color: 0xffc23a, metalness: 0.6, roughness: 0.35 }), b = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.4, 1.6, 8), goud), k2 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7, 0), wit); b.position.y = 2.6; k2.position.y = 4.6; l.add(b, k2);
      for (let k = 0; k < 4; k++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.6, 5), wit); p.position.set(Math.cos(k * 1.571 + 0.785) * 2.4, 1.3, Math.sin(k * 1.571 + 0.785) * 2.4); p.rotation.set(-Math.sin(k * 1.571 + 0.785) * 0.4, 0, Math.cos(k * 1.571 + 0.785) * 0.4); l.add(p); }
      P.at(s, F); zet(l, s, kant < 0 ? F.wl - 8 : F.wr + 8, 0);
    }
  }
  if (W.mood === 'spook') {
    // het slot: twee torens en een muur met een boog, vlak voor de donkere gang
    for (const z of W.tunnels || []) {
      if (z.path !== 0 || z.chute || z.cave) continue; P.at(z.s0 - 6, F); const w = F.wr - F.wl, steen = lam(0x3b3548), dak = lam(0x1d1630), licht = new THREE.MeshBasicMaterial({ color: 0xffb02e }), g = new THREE.Group();
      for (const k of [-1, 1]) { const x = k * (w / 2 + 3.4), t = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.4, 17, 10), steen), d = new THREE.Mesh(new THREE.ConeGeometry(4, 8, 10), dak); t.position.set(x, 7, 0); d.position.set(x, 19.4, 0); g.add(t, d); for (const [y, a] of [[8, -0.35], [12, 0.35]]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.8), licht); r.position.set(x + Math.sin(a) * 3.3, y, Math.cos(a) * 3.3); r.rotation.y = a; g.add(r); } }
      const muur = new THREE.Mesh(new THREE.BoxGeometry(w + 3, 4.4, 2.2), steen); muur.position.y = 10.4; g.add(muur); for (let k = 0; k < 6; k++) { const kan = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.4, 2.2), steen); kan.position.set((k - 2.5) * (w + 2) / 6, 13.2, 0); g.add(kan); }
      zet(g, z.s0 - 6, (F.wl + F.wr) / 2);
    }
    // spoken die in het bos meezweven: ze komen op als jij in de buurt bent
    const geo = spookGeo(THREE), mat = spookMat(THREE), los = plekken.filter((q, i) => i % 9 === 4).map((q, i) => { const m = new THREE.Mesh(geo, mat); const k = q[4] ? 1 : -1, w = 4 + (i * 0.618 % 1) * 6; m.position.set(q[0] + Math.cos(q[3]) * k * w, q[1] + 2.6, q[2] + Math.sin(q[3]) * k * w); m.rotation.y = -q[3] - k * 0.9; m.scale.setScalar(1.1 + (i * 0.37 % 1) * 0.7); m.userData.y = m.position.y; m.renderOrder = 3; scene.add(m); return m; });
    tikken.push((t) => { los.forEach((m, i) => { m.position.y = m.userData.y + Math.sin(t * 1.3 + i * 1.7) * 0.7; m.rotation.z = Math.sin(t * 0.9 + i) * 0.12; }); });
  }
  return (t) => { for (const f of tikken) f(t); };
}
// pompoen als lantaarn: oranje bol met een gloeiend gezicht (in het Spookbos in plaats van een fakkel)
export function pompoen(THREE) {
  const t = new THREE.CanvasTexture(doek(256, 128, (g, w, h) => {
    const z = g.createLinearGradient(0, 0, 0, h); z.addColorStop(0, '#ff9a2a'); z.addColorStop(1, '#c84a08'); g.fillStyle = z; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,40,0,0.45)'; g.lineWidth = 3; for (let x = 0; x < w; x += 21) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (const ox of [64, 192]) { g.fillStyle = '#fff6a0'; g.beginPath(); g.moveTo(ox - 26, 58); g.lineTo(ox - 8, 58); g.lineTo(ox - 17, 40); g.moveTo(ox + 26, 58); g.lineTo(ox + 8, 58); g.lineTo(ox + 17, 40); g.fill(); g.beginPath(); g.moveTo(ox - 30, 74); g.lineTo(ox - 18, 80); g.lineTo(ox - 10, 72); g.lineTo(ox, 80); g.lineTo(ox + 10, 72); g.lineTo(ox + 18, 80); g.lineTo(ox + 30, 74); g.quadraticCurveTo(ox, 112, ox - 30, 74); g.fill(); }
  })); t.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.SphereGeometry(0.95, 14, 10); g.scale(1.12, 0.85, 1.12); return [g, new THREE.MeshBasicMaterial({ map: t, fog: false })];
}
export function spookGeo(THREE) {   // een laken: rond hoofd, golvende zoom, en twee ogen en een mond als donkere gaten (vertexkleur)
  const pr = [[0, 1.75], [0.45, 1.66], [0.8, 1.35], [0.95, 0.9], [0.98, 0.3], [1.05, -0.4], [1.22, -1.2]].map((v) => new THREE.Vector2(...v)).reverse(), g = new THREE.LatheGeometry(pr, 32).toNonIndexed(), p = g.attributes.position, kl = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = Math.max(0, -y) / 1.2; p.setXYZ(i, x * (1 + Math.sin(a * 6) * 0.13 * k), y - Math.abs(Math.sin(a * 3)) * 0.45 * k, z * (1 + Math.sin(a * 6) * 0.13 * k)); const d = 0.72 + 0.28 * Math.min(1, (y + 1.2) / 2.2); kl.push(d * 0.86, d, d * 0.93); }
  const deel = [], put = (geo, r, gg, b) => { geo = geo.index ? geo.toNonIndexed() : geo; const q = geo.attributes.position; deel.push(...q.array); for (let i = 0; i < q.count; i++) kl.push(r, gg, b); };
  for (const x of [-0.34, 0.34]) { const e = new THREE.SphereGeometry(0.17, 8, 8); e.scale(0.85, 1.35, 0.5); e.translate(x, 1.02, 0.86); put(e, 0.02, 0.02, 0.05); } { const e = new THREE.SphereGeometry(0.2, 8, 8); e.scale(0.9, 1.3, 0.5); e.translate(0, 0.45, 0.93); put(e, 0.02, 0.02, 0.05); }
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute([...p.array, ...deel], 3)); h.setAttribute('color', new THREE.Float32BufferAttribute(kl, 3)); h.computeVertexNormals(); return h;
}
export const spookMat = (THREE) => new THREE.MeshBasicMaterial({ vertexColors: true, color: 0xdfffe9, transparent: true, opacity: 0.86, side: THREE.DoubleSide, fog: false });

// een puntenwolk van lampjes: een felle kern met een zachte gloed eromheen, elk lampje fonkelt op zijn eigen tempo
function lichtjes(THREE, scene, pos, kl, maat) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('kl', new THREE.Float32BufferAttribute(kl, 3)); const u = { uT: { value: 0 }, uM: { value: maat }, uH: { value: 900 } };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute vec3 kl; uniform float uT, uM, uH; varying vec3 vK; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; float d = -mv.z, f = 0.72 + 0.28 * sin(uT * 3.0 + position.x * 7.0 + position.z * 3.0); vK = kl * f * smoothstep(260.0, 90.0, d); gl_PointSize = clamp(uM * 6.0 * uH / d, 2.0, 90.0); }',
    fragmentShader: 'varying vec3 vK; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(0.34, 0.16, r) * 1.3 + pow(max(0.0, 1.0 - r), 2.4) * 0.5; if (a < 0.01) discard; gl_FragColor = vec4(mix(vK, vec3(1.0), smoothstep(0.24, 0.05, r) * 0.6) * a, 1.0); }' }));
  m.frustumCulled = false; m.renderOrder = 4; m.onBeforeRender = (r) => { u.uH.value = r.domElement.height * 0.9; }; scene.add(m); return (t) => { u.uT.value = t; };
}
