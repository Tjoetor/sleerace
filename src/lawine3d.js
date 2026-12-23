// De lawine in beeld (23 dec, Andy: "De lawine is niet leuk meer"). Ze zit achter je en de camera kijkt vooruit: rechtop zag je er dus niets van. Daarom loopt ze nu
// met twee armen van rollende sneeuw langs de piste mee naar voren. Hoe dichter ze je op de hielen zit, hoe verder die armen voor je uit komen, hoe hoger ze worden
// en hoe dichter ze naar je toe krullen (rond de camera blijft het vrij: `vrij`). Bij het begin stort ze langs beide kanten naar beneden. Heeft ze je, dan rol je even mee als een sneeuwbal met benen.
// De regels staan in lawine.js. (Wie op andere pistes achter je aan zit, staat in dieren3d.js en jagers3d.js.)
import { LAW, meerollen } from './lawine.js';
const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, frac = (x) => x - Math.floor(x), gok = (i, k = 0) => frac(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453);

const lijmer = (THREE) => (g) => { const n = g.reduce((a, b) => a + b.attributes.position.count, 0), p = new Float32Array(n * 3), q = new Float32Array(n * 3); let o = 0; for (const b of g) { p.set(b.attributes.position.array, o); q.set(b.attributes.normal.array, o); o += b.attributes.position.array.length; b.dispose(); }
  const u = new THREE.BufferGeometry(); u.setAttribute('position', new THREE.BufferAttribute(p, 3)); u.setAttribute('normal', new THREE.BufferAttribute(q, 3)); return u; };
// een klomp opgewervelde sneeuw, bobbelig als een bloemkool: een kern met zestien kleine bollen erop, elk wat anders van maat
const klompVorm = (THREE) => { const g = [new THREE.IcosahedronGeometry(0.74, 1)]; for (let i = 0; i < 16; i++) { const y = 1 - (i + 0.5) / 8, a = i * 2.399963, c = Math.sqrt(1 - y * y), r = 0.27 + gok(i, 20) * 0.2, d = 0.66 + gok(i, 21) * 0.1, b = new THREE.IcosahedronGeometry(r, i % 3 ? 1 : 2); b.translate(Math.cos(a) * c * d, y * d, Math.sin(a) * c * d); g.push(b); } return lijmer(THREE)(g); };

export function lawineBeeld({ THREE, W, scene, F, bankY, surface }) {
  if (W.jager || !(W.avalanches || []).length) return null;
  const NUL = new THREE.Matrix4().makeScale(0, 0, 0), M4 = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), S = {}, V = new THREE.Vector3();
  const goud = !!W.goud, wit = goud ? 0xfff1c4 : 0xffffff, schaduw = goud ? 0xffb52e : W.night ? 0x3a4a78 : 0x6f8db8;
  const lijm = lijmer(THREE), klomp = klompVorm(THREE);
  // tekenfilmsneeuw: wit waar het licht op valt, helder blauw aan de onderkant, hoe de klomp ook rolt
  const stof = new THREE.MeshLambertMaterial({ color: wit, emissive: schaduw, emissiveIntensity: goud ? 0.62 : 0.42 });
  const inst = (geo, m, n, sch) => { const x = new THREE.InstancedMesh(geo, m, n); x.frustumCulled = false; x.castShadow = !!sch; x.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < n; i++) x.setMatrixAt(i, NUL); x.visible = false; x.userData.prop = true; scene.add(x); return x; };
  const NL = 84, NB = 30, arm = inst(klomp, stof, NL), brok = inst(new THREE.IcosahedronGeometry(1, 1), stof, NB);
  // wat ze onderweg meesleurt: dennen, een sneeuwpop en een waarschuwingsbord tuimelen mee in de armen
  const verf = (l) => { const u = lijm(l.map(([g]) => (g.index ? g.toNonIndexed() : g))), kl = [], K = new THREE.Color(); for (const [g, h] of l) { K.setHex(h); const n = g.index ? g.index.count : g.attributes.position.count; for (let i = 0; i < n; i++) kl.push(K.r, K.g, K.b); } u.setAttribute('color', new THREE.Float32BufferAttribute(kl, 3)); return u; };
  const op = (g, x, y, z) => (g.translate(x, y, z), g), bol = (r, y) => op(new THREE.SphereGeometry(r, 12, 9), 0, y, 0), kleur = new THREE.MeshLambertMaterial({ vertexColors: true });
  const DING = [[verf([[op(new THREE.CylinderGeometry(0.22, 0.3, 1.6, 7), 0, -1.6, 0), 0x6b4526], [op(new THREE.ConeGeometry(1.5, 2.2, 9), 0, -0.2, 0), goud ? 0xd99a1a : 0x1f6b45], [op(new THREE.ConeGeometry(1.15, 1.9, 9), 0, 0.9, 0), goud ? 0xf0b429 : 0x2a8053], [op(new THREE.ConeGeometry(0.8, 1.6, 9), 0, 1.9, 0), goud ? 0xffd86a : 0xf4f9ff]]), 7],
    [verf([[bol(0.85, -0.7), 0xffffff], [bol(0.62, 0.45), 0xffffff], [bol(0.45, 1.3), 0xffffff], [op(new THREE.ConeGeometry(0.09, 0.6, 7).rotateX(PI / 2), 0, 1.3, 0.6), 0xff8a1f], [op(new THREE.CylinderGeometry(0.33, 0.33, 0.5, 12), 0, 1.9, 0), 0x1c2028], [op(new THREE.CylinderGeometry(0.55, 0.55, 0.07, 12), 0, 1.66, 0), 0x1c2028], [op(new THREE.TorusGeometry(0.5, 0.13, 7, 14).rotateX(PI / 2), 0, 0.95, 0), 0xe5352b]]), 2],
    [verf([[op(new THREE.CylinderGeometry(0.09, 0.09, 3, 7), 0, -0.6, 0), 0x6b4526], [op(new THREE.CylinderGeometry(0.95, 0.95, 0.1, 3).rotateX(PI / 2), 0, 1.0, 0), 0xffc928], [op(new THREE.BoxGeometry(0.14, 0.55, 0.16), 0, 1.1, 0), 0x16181d]]), 2]].map(([g, n]) => ({ m: inst(g, kleur, n, true), n }));
  // stuifwolken boven de armen
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; { const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 3, 32, 32, 31); const k = goud ? '255,236,180' : '255,255,255'; g.addColorStop(0, `rgba(${k},0.95)`); g.addColorStop(0.5, `rgba(${k},0.55)`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }
  const wolkM = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.8, depthWrite: false }), wolken = Array.from({ length: 22 }, () => { const s = new THREE.Sprite(wolkM); s.visible = false; s.userData.prop = true; scene.add(s); return s; });
  let dicht = -1, t0 = 0, weg = 0;
  return (R, t, dt) => {
    const pl = R.player, mis = pl.mode === 'crash' && pl.crashCause === 'lawine', aan = pl.av != null || mis;
    if (aan && dicht < 0) { t0 = 0; dicht = 1.25; }   // het begin: links en rechts storten twee muren naar beneden, ver voor je uit; pas daarna zakt ze terug tot achter je
    if (aan) t0 += dt;
    const gap = pl.av != null ? pl.s - pl.av : 0, wil = mis ? 1.1 : aan ? clamp(1 - (gap - 5) / 27, 0, 1) : -0.7; dicht = dicht < -0.6 && !aan ? -1 : dicht + (wil - dicht) * Math.min(1, dt * (mis ? 5 : aan ? (t0 < 1.3 ? 0.08 : t0 < 2.8 ? 0.9 : 2.6) : 2.2)); weg = aan ? 0 : weg + dt;
    const toon = dicht > -0.6; arm.visible = brok.visible = toon; for (const q of DING) q.m.visible = toon; if (!toon) { for (const s of wolken) s.visible = false; return; }
    const P = W.paths[pl.path], z = (W.avalanches[pl.avI || 0] || {}), groot = z.groot || 1, n = Math.max(0, dicht), sluit = mis ? ss(pl.crashT / 0.35) * (1 - ss((pl.crashT - LAW.sleur + 0.35) / 0.35)) : 0;
    const kop = 17 + 46 * dicht, L = 74, neer = 1 - ss(t0 / 1.1);   // kop = hoeveel meter voor je de armen eindigen
    for (let i = 0; i < NL; i++) {
      const k = i % 2 ? 1 : -1, rij = (i >> 1) % 4, u = frac(gok(i) + t * 0.16), x = u * L, s = pl.s + kop - x + gok(i, 5) * 3;   // ze rollen naar achter weg over de kop heen, dus van voren af zie je steeds nieuwe sneeuw opduiken
      const R0 = (0.9 + 1.7 * ss(x / 30) + gok(i, 1) * 1.2 + rij * 0.25) * (0.75 + 0.45 * n) * groot * Math.min(1, x / 5) * Math.min(1, (L - x) / 6);
      if (s < 1 || s > P.len - 2 || R0 < 0.05) { arm.setMatrixAt(i, NUL); continue; }
      P.at(s, F); const vrij = 1 - ss((Math.abs(s - pl.s + 5) - 5) / 6), rand = k < 0 ? F.wl : F.wr, uit = [0.3, 1.9, 3.8, 6.2][rij] + R0 * 0.62 - 1.6 * n * ss(x / 24) + vrij * n * (0.7 + 0.45 * R0) - sluit * 4.5 * (1 - vrij) + neer * 26, d = rand + k * uit, y0 = F.y + bankY(F, rand); V.set(F.x + Math.cos(F.th) * d, 0, F.z + Math.sin(F.th) * d); surface(V.x, V.z, S);
      const hop = Math.abs(Math.sin(t * (4 + gok(i, 2) * 2) + i)) * 1.1, y = clamp(S.h, y0 - 3, y0 + 3) + R0 * 0.5 + hop + [0, 1.3, 2.9, 4.4][rij] * (0.45 + n) * ss(x / 16) + neer * 15; P3.set(V.x, y, V.z);
      E.set(-t * (3 + gok(i, 3) * 2) + i, -F.th, gok(i, 4) * 6); arm.setMatrixAt(i, M4.compose(P3, Q.setFromEuler(E), S3.setScalar(R0)));
    }
    let nd = 0; for (const { m, n: aantal } of DING) { for (let i = 0; i < aantal; i++, nd++) {
      const k = nd % 2 ? 1 : -1, u = frac(gok(nd, 30) + t * 0.13), x = 4 + u * 52, s = pl.s + kop - x; if (s < 1 || s > P.len - 2) { m.setMatrixAt(i, NUL); continue; }
      P.at(s, F); const rand = k < 0 ? F.wl : F.wr, d = rand + k * (1.6 + gok(nd, 31) * 3.4 - n + neer * 26), hop = Math.abs(Math.sin(t * 2.1 + nd * 1.7)); P3.set(F.x + Math.cos(F.th) * d, F.y + bankY(F, rand) + 1.2 + (1.4 + 3.2 * n) * ss(x / 20) + hop * 2.6 + neer * 15, F.z + Math.sin(F.th) * d);
      E.set(-t * (2.4 + gok(nd, 32) * 2) + nd, -F.th + nd, nd * 1.3); m.setMatrixAt(i, M4.compose(P3, Q.setFromEuler(E), S3.setScalar(Math.max(0.01, (0.7 + 0.35 * gok(nd, 33)) * Math.min(1, u * 8) * Math.min(1, (1 - u) * 8)))));
    } m.instanceMatrix.needsUpdate = true; }
    // losse brokjes stuiteren van de armen de piste op (ze doen niets, ze horen er gewoon bij)
    for (let i = 0; i < NB; i++) {
      const k = i % 2 ? 1 : -1, u = frac(gok(i, 7) + t * (0.5 + gok(i, 8) * 0.35)), s = pl.s + kop - 4 - gok(i, 9) * Math.max(10, kop + 8) + u * 14; if (s < 1 || s > P.len - 2 || n < 0.05) { brok.setMatrixAt(i, NUL); continue; }
      P.at(s, F); const rand = k < 0 ? F.wl : F.wr, d = rand + k * (1.6 - u * (2.6 + 1.6 * gok(i, 10))), r = (0.16 + gok(i, 11) * 0.34) * Math.sin(u * PI) ** 0.4 * (0.6 + n); P3.set(F.x + Math.cos(F.th) * d, F.y + bankY(F, clamp(d, F.wl, F.wr)) + r * 0.7 + Math.abs(Math.sin(u * PI * 3)) * 1.5 * (1 - u), F.z + Math.sin(F.th) * d); E.set(-t * 9 + i, -F.th, i); brok.setMatrixAt(i, M4.compose(P3, Q.setFromEuler(E), S3.setScalar(r)));
    }
    arm.instanceMatrix.needsUpdate = brok.instanceMatrix.needsUpdate = true;
    wolken.forEach((q, i) => {
      const k = i % 2 ? 1 : -1, u = frac(gok(i, 12) + t * 0.22), x = u * 60, s = pl.s + kop + 4 - x; q.visible = s > 1 && s < P.len - 2 && dicht > -0.3; if (!q.visible) return; P.at(s, F); const rand = k < 0 ? F.wl : F.wr, d = rand + k * (3 + gok(i, 13) * 5 - sluit * 6 + neer * 26), r = (3.4 + 4 * gok(i, 14)) * (0.6 + 0.6 * n) * Math.sin(u * PI) ** 0.5 * (1 - 0.8 * sluit * (Math.abs(s - pl.s + 5) < 9 ? 1 : 0));
      q.position.set(F.x + Math.cos(F.th) * d, F.y + (2.6 + 4 * gok(i, 15)) * (0.5 + 0.7 * n) + neer * 15, F.z + Math.sin(F.th) * d); q.scale.setScalar(r);
    });
  };
}
// de koprol van wie in de sneeuwbal zit: hoek, hoogte van het midden en de stuiters (view3d.js zet het kind er net zo in)
export const ROLHOOG = 1.25, rolhoek = (u) => u * 9.5, hopje = (u) => Math.abs(Math.sin(u * 7)) * 0.55;
export const rolt = (r, W) => r.mode === 'crash' && meerollen(r, W);
// Wie gepakt is, rolt mee als een bal van het losse spul van deze wereld: sneeuw, zand, hooi (view3d.js laat het kind mee koprollen, armen en benen steken eruit).
// Jij, en ook wie er voor je bedolven raakt. los = [licht, schaduw]
export function rolBeeld({ THREE, W, scene, F, bankY, los }) {
  const stof = new THREE.MeshLambertMaterial({ color: los[0], emissive: los[1], emissiveIntensity: 0.34 }), vorm = klompVorm(THREE), bal = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(vorm, stof); m.castShadow = true; m.visible = false; m.rotation.order = 'YXZ'; m.userData.prop = true; scene.add(m); return m; });
  return (R) => {
    let n = 0; for (const r of R.racers) if (n < bal.length && rolt(r, W) && Math.abs(r.s - R.player.s) < 160) {
      const b = bal[n++], g = Math.min(1, r.crashT / 0.3) * (1 - 0.7 * ss((r.crashT - LAW.sleur + 0.12) / 0.12)); W.paths[r.path].at(r.s, F); b.visible = true;
      b.scale.setScalar(1.12 * g); b.position.set(F.x + Math.cos(F.th) * r.d, F.y + bankY(F, r.d) + ROLHOOG + hopje(r.crashT), F.z + Math.sin(F.th) * r.d); b.rotation.set(-rolhoek(r.crashT), -F.th, 0);
    }
    for (; n < bal.length; n++) bal[n].visible = false;
  };
}
