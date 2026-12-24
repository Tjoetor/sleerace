// Het beeld van de nieuwe dingen uit ronde 3 (24 dec; de regels staan in kick10.js):
//   poort    een sneeuwpoort met twee houten deuren (Sneeuwkasteel), een glasraam (IJspaleis), een slagroomtaart (Reuzenkeuken) en een tentdoek (Circus). Je knalt erdoor: de stukken vliegen met je mee
//   heg      een hindernis over de hele breedte met een springplank ervoor (Paardenren). Raak je hem, dan vliegen de stukken bij jou eruit
//   loper    een tapijt dat voor je uit rolt (Bazaar)
import { modellen } from './dieren3d.js';
import { vormhulp } from './vormhulp.js';
import { baanhulp } from './baanhulp.js';
import { blokje, toeval } from './wereldhulp.js';
import { stroomD } from './stunts.js';

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, rnd = (a) => (Math.random() - 0.5) * 2 * a;
const klap = (t) => (t < 0 || t > 0.42 ? 0 : t < 0.08 ? ss(t / 0.08) : t < 0.2 ? 1 : 1 - ss((t - 0.2) / 0.22));   // klapdeuren: na een computer-slee slaan ze meteen weer dicht, zo is de poort dicht als jij komt
export const SNEEUWBLOK = [0xffffff, 0xf4faff, 0xe6f1fb, 0xd8e8f8];

export function kick10Beeld({ THREE, W, scene, F, bankY, glow }) {
  const poorten = W.poorten || [], heggen = W.heggen || [], lopers = W.lopers || []; if (!poorten.length && !heggen.length && !lopers.length) return null;
  const tikken = [], M = modellen(THREE), V = vormhulp(THREE, M), { lijm, zet, bol, doos, rol, kegel } = M, { twee, ring, plaat, ei } = V, nacht = W.night || W.licht === 'nacht', P3 = new THREE.Vector3(), M4 = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), S3 = new THREE.Vector3(), NUL = new THREE.Matrix4().makeScale(0, 0, 0), KL = new THREE.Color();
  const { P, zet: plek, lint, inst } = baanhulp({ THREE, W, scene, F, bankY, P3 }), vk = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: nacht ? 0x20242f : 0 }), vk2 = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: nacht ? 0x20242f : 0 });
  const vlieger = (geo, mat, n, schaduw = true) => { const m = inst(geo, mat, n, schaduw); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < n; i++) m.setMatrixAt(i, NUL); m.visible = false; return m; };
  const mesh = (geo, mat, ouder, schaduw = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = schaduw; m.receiveShadow = true; ouder.add(m); return m; };
  // een poort staat in een groep: +x is rechts, −z is bergaf, y = 0 is de piste in het midden
  const groepOp = (q) => { const g = new THREE.Group(); P.at(q.s, F); const p = plek(q.s, 0, 0), th = F.th, wl = F.wl, wr = F.wr, sl = F.sl; g.position.copy(p); g.rotation.y = -th; scene.add(g); g.userData = { th, wl, wr, sl }; g.visible = false; return g; };
  // stukken die wegvliegen (in de assen van de groep). v = [x, y, z] per tel, w = draaisnelheid
  const zwerm = (n) => Array.from({ length: n }, () => ({ t: 9, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, sc: 1, zw: 12 }));
  const vliegen = (m, l, dt, duur) => { let op = false; l.forEach((q, i) => { if (q.t > duur) { m.setMatrixAt(i, NUL); return; } q.t += dt; op = true; const t = q.t, k = Math.min(1, (duur - t) * 4); E.set(q.wx * t, q.wy * t + (q.ry || 0), q.wz * t); Q.setFromEuler(E); m.setMatrixAt(i, M4.compose(S3.set(q.x + q.vx * t, q.y + q.vy * t - q.zw * t * t / 2, q.z + q.vz * t), Q, P3.setScalar(Math.max(0.001, q.sc * k)))); }); m.visible = op; m.instanceMatrix.needsUpdate = true; return op; };
  const zicht = (g, q, pl, ver = 340, na = 70) => { const a = q.s - pl.s; return (g.visible = pl.path === 0 ? a < ver && a > -na : Math.abs(a) < 200); };

  // =============================================================================================== de sneeuwpoort
  const sneeuw = poorten.filter((q) => q.soort === 'sneeuw');
  if (sneeuw.length) {
    const blok = blokje(THREE, 1.46, 0.84, 1.1, 0.14), hout = [0x9c6b3e, 0x8a5c33, 0xa97747, 0x7d522d], r = toeval(17), kl = () => SNEEUWBLOK[Math.floor(r() * 4)];
    // de kop van de sneeuwman op de deuren: over de twee deuren heen
    const doek = document.createElement('canvas'); doek.width = doek.height = 256; { const g = doek.getContext('2d'), SP = W.spiegel ? -1 : 1; g.translate(128, 128); g.scale(SP, 1); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#7a4a24'; g.lineWidth = 15; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(-104 * k, 104); g.lineTo(100 * k, -92); g.stroke(); } g.fillStyle = '#d8a24a'; for (const [x, y, a] of [[-104, 104, 0.75], [104, 104, -0.75]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-10, -26); g.lineTo(10, -26); g.lineTo(26, 20); g.lineTo(-26, 20); g.fill(); g.restore(); } g.fillStyle = '#ffffff'; g.strokeStyle = '#20406e'; g.lineWidth = 9; g.beginPath(); g.arc(0, 14, 74, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#17243c'; for (const x of [-27, 27]) { g.beginPath(); g.ellipse(x, -4, 10, 14, 0, 0, 7); g.fill(); } g.fillStyle = '#ff7a1a'; g.beginPath(); g.moveTo(-10, 14); g.lineTo(46, 26); g.lineTo(-8, 34); g.fill(); g.strokeStyle = '#17243c'; g.lineWidth = 8; g.beginPath(); g.arc(0, 26, 40, 0.5, 2.6); g.stroke(); g.fillStyle = '#e5352b'; g.beginPath(); g.moveTo(-58, -40); g.lineTo(58, -40); g.lineTo(44, -104); g.lineTo(-44, -104); g.fill(); g.fillStyle = '#ffc928'; g.fillRect(-60, -54, 120, 15); }
    const tx = new THREE.CanvasTexture(doek); tx.colorSpace = THREE.SRGBColorSpace; const embleem = new THREE.MeshLambertMaterial({ map: tx, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });
    const splint = lijm([[doos(0.2, 1.7, 0.1, 0, 0, 0), hout[0]]]);
    for (const q of sneeuw) {
      const g = groepOp(q), { wl, wr } = g.userData, mid = (wl + wr) / 2, B = (wr - wl) / 2 + 0.35, boogY = (x) => 4.7 + 2.3 * Math.sqrt(Math.max(0, 1 - (x / B) ** 2)), lb = [];   // boogY = hoe hoog de opening is op x meter van het midden
      const zetB = (x, y, z, ry = 0, sc = 1) => lb.push([mid + x, y, z, ry, sc, kl()]);
      // twee torens
      for (const k of [-1, 1]) for (let h = 0; h < 15; h++) for (let i = 0; i < 11; i++) { const a = (i + (h % 2) * 0.5) / 11 * PI * 2, R = 2.35 + (h > 12 ? 0.35 : 0), y = -3.1 + h * 0.86; if (h === 14 && i % 2) continue; zetB(k * (B + 2.2) + Math.cos(a) * R, y, Math.sin(a) * R, -a + PI / 2, h === 14 ? [0.95, 1.25, 0.9] : 1); }
      // de muur ertussen, boven de boog, met kantelen
      for (let h = 0; h < 6; h++) { const y = 5.1 + h * 0.86; for (let x = -B - 0.6 + (h % 2) * 0.75; x < B + 0.7; x += 1.5) { if (h < 5 && y - 0.25 < boogY(clamp(Math.abs(x) - 0.55, 0, B))) continue; if (h === 5) { if (Math.round((x + B) / 1.5) % 2) continue; zetB(x, y + 0.12, 0, 0, [1.02, 1.3, 1.25]); } else zetB(x, y, 0, 0, [1.02, 1, 1.35]); } }
      // de boog zelf: wigvormige blokken
      const n = Math.round(B * 1.55); for (let i = 0; i <= n; i++) { const a = PI * i / n, x = -Math.cos(a) * (B + 0.1), y = 4.7 + 2.3 * Math.sin(a) + 0.2, hoek = Math.atan2(2.3 * Math.cos(a), (B + 0.1) * Math.sin(a) + 1e-3); lb.push([mid + x, y, 0.12, [0, 0, clamp(hoek, -1.2, 1.2)], [0.98, 0.95, 1.6], 0xffffff]); }
      const im = new THREE.InstancedMesh(blok, new THREE.MeshLambertMaterial({ emissive: nacht ? 0x1a2440 : 0x1c2a44, emissiveIntensity: 0.55 }), lb.length); lb.forEach(([x, y, z, ry, sc, k], i) => { if (Array.isArray(ry)) E.set(...ry); else E.set(0, ry, 0); Q.setFromEuler(E); im.setMatrixAt(i, M4.compose(P3.set(x, y, z), Q, Array.isArray(sc) ? S3.set(...sc) : S3.setScalar(sc))); im.setColorAt(i, KL.setHex(k)); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; g.add(im);
      // vulling van de torens, ijspegels aan de boog, vlaggen erop
      const los = [...twee((k) => [[rol(2.2, 12.6, mid + k * (B + 2.2), 3.0, 0, 0, 0, 0, 2.2, 14), 0xc4d8ee], [rol(0.07, 4.2, mid + k * (B + 2.2), 11.0, 0), 0x6a4424], [bol(0.16, mid + k * (B + 2.2), 13.1, 0), 0xffc928]]), ...Array.from({ length: 13 }, (_, i) => { const x = (i - 6) / 6.6 * B, L = 0.45 + ((i * 7) % 5) * 0.14; return [kegel(0.1, L, mid + x, boogY(x) - L / 2 + 0.12, 0.75, PI, 0, 0, 6), 0xbfe6ff]; })];
      mesh(lijm(los), vk, g); const vlag = [0, 1].map((i) => { const v = mesh(lijm([[plaat([[0, 0], [2.3, 0.55], [0, 1.1]], 0.05), i ? 0x2f8fe8 : 0xff5a2a]]), vk2, g); v.position.set(mid + (i ? 1 : -1) * (B + 2.2), 11.9, 0); return v; });
      // de deuren: planken met een schuine balk, touw en een ring. k = -1 links, 1 rechts; de spil staat aan de buitenkant
      const deur = [-1, 1].map((k) => {
        const l = [], N = Math.round(B / 1.05), w = B / N; for (let i = 0; i < N; i++) { const x = -(i + 0.5) * w * k, X = k * B + x, h = boogY(X) - 0.12, y0 = -1.1; l.push([doos(w - 0.05, h - y0, 0.2, x, (h + y0) / 2, 0), hout[(i * 3 + (k > 0 ? 1 : 0)) % 4]]); if (i % 2) l.push([doos(w - 0.02, 0.5, 0.26, x, y0 + 0.5 + (i % 3) * 0.12, 0.03), 0xf4faff]); }
        const L = B - 0.15; l.push([doos(L, 0.42, 0.16, -k * L / 2, 1.0, 0.17), hout[3]], [doos(L, 0.42, 0.16, -k * L / 2, 3.9, 0.17), hout[3]], [doos(Math.hypot(L, 2.9) - 0.5, 0.36, 0.13, -k * L / 2, 2.45, 0.16, 0, 0, k * Math.atan2(2.9, L)), hout[3]]);
        for (const y of [1.0, 3.9]) l.push([doos(0.3, 0.56, 0.4, -k * 0.35, y, 0.12), 0xd8c08a], [doos(0.3, 0.56, 0.4, -k * (L - 0.5), y, 0.12), 0xd8c08a]);
        const spil = new THREE.Group(); spil.position.set(mid + k * B, 0, 0); g.add(spil); const blad = new THREE.Group(); spil.add(blad); mesh(lijm(l), vk, blad);
        const half = new THREE.PlaneGeometry(1.75, 3.5), uv = half.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) / 2 + (k > 0 ? 0.5 : 0)); const e = new THREE.Mesh(half, embleem); e.position.set(-k * (B - 0.875), 3.1, 0.28); blad.add(e); return { k, spil, blad };
      });
      const NS = 26, sm = new THREE.InstancedMesh(splint, vk, NS), sl = zwerm(NS); sm.frustumCulled = false; sm.visible = false; sm.castShadow = true; g.add(sm); let was = null, puf = 0;
      tikken.push((R, t, dt) => {
        const pl = R.player; if (!zicht(g, q, pl)) { was = q.t; return; } vlag.forEach((v, i) => { v.rotation.y = -0.5 + Math.sin(t * 3 + i * 2) * 0.4; v.rotation.z = Math.sin(t * 5 + i) * 0.06; });
        if (q.t != null && was == null) {   // net geraakt
          puf = q.hard ? 0.5 : 0; const v = q.hard || 0; if (v) { sl.forEach((z, i) => { const x = (i / (NS - 1) - 0.5) * 2 * B * 0.9; Object.assign(z, { t: 0, x: mid + x, y: 0.6 + Math.random() * 4.6, z: 0, vx: (x - (q.d - mid)) * 0.9 + rnd(3), vy: 3 + Math.random() * 8, vz: -v * (0.8 + Math.random() * 0.8), wx: rnd(9), wy: rnd(9), wz: rnd(9), sc: 0.7 + Math.random() * 0.9, zw: 15 }); });
            const { th } = g.userData, f = v * 0.95; for (let i = 0; i < 34; i++) { const x = mid + rnd(B), y = Math.random() * 5.5; glow(g.position.x + Math.cos(th) * x, g.position.y + y, g.position.z + Math.sin(th) * x, Math.sin(th) * f * (0.5 + Math.random() * 0.6) + Math.cos(th) * x * 1.4, 1 + Math.random() * 4, -Math.cos(th) * f * (0.5 + Math.random() * 0.6) + Math.sin(th) * x * 1.4, 0.4 + Math.random() * 0.45, 0.6, 2.4, 0xf4faff, 0.75, 4, 5); } }
        }
        was = q.t; const u = q.t == null ? -1 : W.t - q.t, bot = q.t == null && q.tb != null ? klap(W.t - q.tb) : 0; puf = Math.max(0, puf - dt); g.position.y += 0; im.position.x = puf ? Math.sin(t * 70) * puf * 0.12 : 0;
        for (const { k, spil, blad } of deur) {
          if (u >= 0 && q.hard) {   // weggeslagen: ze vliegen met je mee en buitelen naar de kant
            blad.visible = u < 1.6; const v = q.hard; blad.position.set(k * B / 2, -2.7, 0); spil.position.set(mid + k * (B / 2 + 5 * u + 4 * u * u), 2.7 + 7 * u - 7.5 * u * u, -v * 1.75 * u + 20 * u * u); spil.rotation.set(-u * 4.2, k * u * 2.2, k * u * 2.4);
          } else { blad.visible = true; blad.position.set(0, 0, 0); spil.position.set(mid + k * B, 0, 0); const h = u >= 0 ? 1.95 * ss(u / 0.55) + 0.12 * Math.sin(u * 9) * Math.exp(-u * 2.5) * (u > 0.5 ? 1 : 0) : 1.75 * bot; spil.rotation.set(0, k * h, 0); }
        }
        if (sm.visible || (q.hard && u >= 0 && u < 0.1)) vliegen(sm, sl, dt, 1.5);
      });
    }
  }

  // =============================================================================================== het glasraam
  const ramen = poorten.filter((q) => q.soort === 'raam');
  if (ramen.length) {
    const kleuren = ['#2f6bff', '#39c6ff', '#8a5cff', '#ff6ac8', '#ffd24a', '#5ff0d8', '#4a48e8', '#ff9a5a'];
    // een roosvenster: een ijsbloem in het midden, ringen van ruitjes eromheen, met lood ertussen
    const doek = document.createElement('canvas'); doek.width = 1024; doek.height = 640; { const g = doek.getContext('2d'); let z = 5; const r = () => (z = (z * 16807) % 2147483647) / 2147483647; g.fillStyle = '#2a2466'; g.fillRect(0, 0, 1024, 640); g.translate(512, 340); g.scale(1, 1); g.lineJoin = 'round';
      const vak = (a0, a1, r0, r1, k) => { g.beginPath(); g.arc(0, 0, r1, a0, a1); g.arc(0, 0, r0, a1, a0, true); g.closePath(); const f = g.createRadialGradient(0, 0, r0, 0, 0, r1); f.addColorStop(0, '#ffffff'); f.addColorStop(0.25, k); f.addColorStop(1, k); g.fillStyle = f; g.fill(); g.strokeStyle = '#1a1440'; g.lineWidth = 6; g.stroke(); };
      for (const [n, r0, r1, k0] of [[24, 330, 640, 0], [24, 236, 330, 3], [12, 150, 236, 1], [12, 86, 150, 4]]) for (let i = 0; i < n; i++) vak(i / n * PI * 2 + (n > 12 ? 0 : 0.26), (i + 1) / n * PI * 2 + (n > 12 ? 0 : 0.26), r0, r1, kleuren[(i * (n > 12 ? 1 : 3) + k0 + (r() < 0.2 ? 1 : 0)) % 8]);
      g.fillStyle = '#eaf8ff'; g.beginPath(); g.arc(0, 0, 86, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); g.strokeStyle = '#2f8fe8'; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * PI / 3); g.lineWidth = 11; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -70); g.moveTo(-20, -56); g.lineTo(0, -38); g.lineTo(20, -56); g.stroke(); g.restore(); }
      const u = g.createRadialGradient(0, 0, 40, 0, 0, 620); u.addColorStop(0, 'rgba(255,255,255,0.35)'); u.addColorStop(1, 'rgba(20,10,70,0.35)'); g.fillStyle = u; g.fillRect(-512, -340, 1024, 640); }
    const tx = new THREE.CanvasTexture(doek); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    for (const q of ramen) {
      const g = groepOp(q), { wl, wr } = g.userData, mid = (wl + wr) / 2, B = (wr - wl) / 2 + 1.1, H = 9.6, boog = (x) => 5.4 + (H - 5.4) * Math.sqrt(Math.max(0, 1 - (x / B) ** 2)), goud = 0xe8b84a, licht = 0xffe6a0, muur = 0xc8d8f8, y0 = -1.2;
      const vorm = (b, extra) => { const s = new THREE.Shape(); s.moveTo(-b, y0); s.lineTo(b, y0); for (let i = 0; i <= 30; i++) { const a = PI * i / 30; s.lineTo(Math.cos(a) * b, 5.4 + (H - 5.4 + extra) * Math.sin(a)); } s.lineTo(-b, y0); return s; };
      const glas = new THREE.ShapeGeometry(vorm(B, 0), 1); { const p = glas.attributes.position, uv = glas.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / (B * 2.05), clamp((p.getY(i) + 1.2) / (H + 1.4), 0, 1)); }
      const ruit = new THREE.Mesh(glas, new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.96, side: THREE.DoubleSide, toneMapped: false, fog: false })); ruit.position.set(mid, 0, 0); g.add(ruit);
      // de muur eromheen met een gouden lijst en blauwe gordijnen
      const mw = new THREE.Shape([[-B - 13, y0 - 3], [B + 13, y0 - 3], [B + 13, 17], [-B - 13, 17]].map(([a, b]) => new THREE.Vector2(a, b))); mw.holes.push(vorm(B, 0)); const wand = new THREE.ExtrudeGeometry(mw, { depth: 1.0, bevelEnabled: false }); wand.translate(mid, 0, -1.1);
      const pt = []; for (let i = 0; i <= 28; i++) { const a = PI * i / 28; pt.push(new THREE.Vector3(mid - Math.cos(a) * (B + 0.15), 5.4 + (H - 5.25) * Math.sin(a), 0.1)); } pt.unshift(new THREE.Vector3(mid - B - 0.15, y0, 0.1)); pt.push(new THREE.Vector3(mid + B + 0.15, y0, 0.1)); const lijst = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt, false, 'catmullrom', 0.1), 60, 0.36, 8);
      const gordijn = (k) => { const l = []; for (let i = 0; i < 7; i++) l.push([zet(new THREE.CylinderGeometry(0.42, 0.62, 12, 8), mid + k * (B + 1.2 + i * 0.72), 4.9, 0.35 + (i % 2) * 0.16), i % 2 ? 0x3a56c8 : 0x2c44a8]); l.push([doos(5.6, 0.5, 0.9, mid + k * (B + 3.4), 3.6, 0.5), goud]); return l; };
      mesh(lijm([[wand, muur], [lijst, goud], ...gordijn(-1), ...gordijn(1), [doos(2 * B + 15, 0.9, 1.4, mid, 11.6, 0.4), goud], [doos(2 * B + 15, 0.35, 1.6, mid, 12.3, 0.4), licht], ...Array.from({ length: 11 }, (_, i) => [ei(mid + (i - 5) * (B * 2 + 8) / 10, 10.7, 0.7, 1.3, 0.95, 0.4, 12), i % 2 ? 0x3a56c8 : 0x4a6ae0])]), vk, g, false);
      // het gat: scherven die in de lijst blijven staan
      const rand = []; for (let i = 0; i < 44; i++) { const a = PI * (i + 0.5) / 44 * 1.36 - 0.18 * PI, x = -Math.cos(a) * B, y = a < 0 || a > PI ? lerpY(a) : 5.4 + (H - 5.4) * Math.sin(a), L = 0.8 + ((i * 37) % 10) * 0.16; function lerpY(b) { return 5.4 - (b < 0 ? -b : b - PI) / (0.18 * PI) * 5.6; } const xx = clamp(x, -B, B), cx = -xx / B, cy = (4.2 - y) / 6, m = Math.hypot(cx, cy) || 1, nx = cx / m, ny = cy / m, s = new THREE.Shape([[xx - ny * 0.55, y + nx * 0.55], [xx + ny * 0.55, y - nx * 0.55], [xx + nx * L, y + ny * L]].map(([a2, b2]) => new THREE.Vector2(a2, b2))); rand.push([new THREE.ShapeGeometry(s), new THREE.Color(kleuren[i % 8]).getHex()]); }
      const rest = new THREE.Mesh(lijm(rand), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.95, fog: false })); rest.position.set(mid, 0, 0); rest.visible = false; g.add(rest);
      const gat = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(Array.from({ length: 18 }, (_, i) => { const a = i / 18 * PI * 2, R = i % 2 ? 1.0 : 1.55 + ((i * 5) % 4) * 0.12; return new THREE.Vector2(Math.cos(a) * R, Math.sin(a) * R); }))), new THREE.MeshBasicMaterial({ color: 0x0c1440, fog: false })); gat.visible = false; g.add(gat);
      const NS = 150, sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.36, 0, 0.55, -0.3, 0, 0.05, 0.6, 0], 3)); sg.computeVertexNormals(); const sm = new THREE.InstancedMesh(sg, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0.92, fog: false, toneMapped: false }), NS), sl = zwerm(NS); for (let i = 0; i < NS; i++) sm.setColorAt(i, KL.set(kleuren[i % 8])); sm.frustumCulled = false; sm.visible = false; g.add(sm); let was = null, wasB = null;
      const breek = (d, v, n) => { let k = 0; for (const z of sl) { if (k >= n) break; if (z.t < 1.6 && n < NS) continue; k++; const x = (Math.random() * 2 - 1) * (n < NS ? 1.6 : B * 0.95), y = n < NS ? 0.4 + Math.random() * 3 : Math.random() * (boog(x) - 0.4), dx = (n < NS ? d - mid : 0) + x; Object.assign(z, { t: 0, x: mid + dx, y, z: -0.2, vx: (mid + dx - d) * (0.9 + Math.random()) + rnd(2), vy: (y - 1.4) * 1.1 + 2 + rnd(3), vz: -v * (0.55 + Math.random() * 0.75), wx: rnd(8), wy: rnd(8), wz: rnd(8), sc: 0.35 + Math.random() * 1.05, zw: 10 }); } sm.visible = true; };
      tikken.push((R, t, dt) => {
        const pl = R.player; if (!zicht(g, q, pl, 340, 30)) { was = q.t; wasB = q.tb; return; }
        if (q.t != null && was == null) breek(q.d, q.hard || 30, NS); else if (q.tb != null && q.tb !== wasB && q.t == null) breek(q.db || 0, 26, 26); was = q.t; wasB = q.tb;
        const b = q.t == null && q.tb != null ? klap(W.t - q.tb) : 0; ruit.visible = q.t == null; rest.visible = q.t != null; gat.visible = b > 0.02; if (gat.visible) { gat.position.set(q.db || 0, 1.5, 0.06); gat.scale.setScalar(b * 1.25); }
        if (sm.visible) vliegen(sm, sl, dt, 2.3);
      });
    }
  }

  // =============================================================================================== de slagroomtaart
  const taarten = poorten.filter((q) => q.soort === 'taart');
  if (taarten.length) {
    const cake = 0xf0c070, cake2 = 0xe2aa58, room = 0xfffaf0, jam = 0xe23a5a, roze = 0xff9ac0, rood = 0xe5253a, blad = 0x3fa84a, NK = 13;
    for (const q of taarten) {
      const g = groepOp(q), { wl, wr } = g.userData, mid = (wl + wr) / 2, B = (wr - wl) / 2 + 2.2, w = 2 * B / NK, H1 = 4.6, H2 = 8.3, H3 = 11.6, D = 3.4;
      // een punt van de taart: twee verdiepingen, met room, jam en glazuur dat eraf druipt. i = de hoeveelste
      const punt = (i) => {
        const x = (i - (NK - 1) / 2) * w, hoog = Math.abs(x) < B * 0.7, top = Math.abs(x) < B * 0.4, l = [], b = w + 0.02, laag = (y0, y1, z, k) => l.push([doos(b, y1 - y0, D * 2 * z, 0, (y0 + y1) / 2, 0), k]);
        laag(-2.4, 0.5, 1, cake2); laag(0.5, 0.95, 1.01, room); laag(0.95, 2.2, 1, cake); laag(2.2, 2.55, 1.01, jam); laag(2.55, 3.75, 1, cake2); laag(3.75, H1, 1.05, room);
        for (let j = 0; j < 2; j++) { const u = (j - 0.5) * w * 0.5, L = 0.5 + ((i * 5 + j * 3) % 4) * 0.28; l.push([zet(new THREE.CapsuleGeometry(w * 0.24, L, 4, 9), u, 3.9 - L / 2, D * 1.02, 0, 0, 0, 1, 1, 0.5), room]); l.push([bol(0.55, u, H1 + 0.18, D * 0.86, 1, 0.8, 1, 10), roze], [kegel(0.3, 0.5, u, H1 + 0.65, D * 0.86), roze]); }
        if (hoog) { const y = H1; l.push([doos(b, 1.2, D * 1.15, 0, y + 0.6, -0.4), cake], [doos(b, 0.35, D * 1.17, 0, y + 1.35, -0.4), jam], [doos(b, 1.1, D * 1.15, 0, y + 2.05, -0.4), cake2], [doos(b, 0.95, D * 1.24, 0, y + 3.0, -0.4), roze]); for (let j = 0; j < 2; j++) { const u = (j - 0.5) * w * 0.5, L = 0.35 + ((i * 3 + j * 5) % 4) * 0.22; l.push([zet(new THREE.CapsuleGeometry(w * 0.23, L, 4, 9), u, y + 2.75 - L / 2, D * 0.6 - 0.36, 0, 0, 0, 1, 1, 0.5), roze]); }
          if (top) { l.push([doos(b, 1.2, D * 0.86, 0, H2 + 0.5, -0.6), cake2], [doos(b, 0.35, D * 0.88, 0, H2 + 1.2, -0.6), jam], [doos(b, 1.0, D * 0.86, 0, H2 + 1.85, -0.6), cake], [doos(b, 0.9, D * 0.95, 0, H2 + 2.75, -0.6), room]); for (let j = 0; j < 2; j++) l.push([zet(new THREE.CapsuleGeometry(w * 0.23, 0.3 + ((i * 7 + j * 3) % 4) * 0.2, 4, 9), (j - 0.5) * w * 0.5, H2 + 2.3, D * 0.47 - 0.6, 0, 0, 0, 1, 1, 0.5), room]); }
          const y2 = top ? H3 : H2, z2 = top ? -0.4 : 0.4; if (i % 2 === 0) l.push([ei(0, y2 + 0.85, z2, 0.62, 0.85, 0.62, 14), rood], [zet(new THREE.ConeGeometry(0.5, 0.34, 6), 0, y2 + 1.6, z2), blad]); else l.push([bol(0.7, 0, y2 + 0.1, z2, 1, 0.75, 1, 12), room], [kegel(0.4, 0.7, 0, y2 + 0.75, z2), room], ...(top ? [[rol(0.15, 2.0, 0, y2 + 1.7, -1.0), i % 4 === 1 ? 0x2fc4ff : 0xffd23a], [bol(0.24, 0, y2 + 3.0, -1.0, 0.8, 1.6, 0.8, 8), 0xffa21a]] : [])); }
        return { m: null, x, geo: lijm(l) };
      };
      const l = Array.from({ length: NK }, (_, i) => punt(i)); for (const p of l) { p.m = mesh(p.geo, vk, g); p.m.position.set(mid + p.x, 0, 0); p.op = 0; }
      const NB = 70, bm = new THREE.InstancedMesh(blokje(THREE, 0.9, 0.7, 0.8, 0.16), new THREE.MeshLambertMaterial(), NB), bl = zwerm(NB), BK = [cake, room, cake2, jam, room, roze]; for (let i = 0; i < NB; i++) bm.setColorAt(i, KL.setHex(BK[i % 6])); bm.frustumCulled = false; bm.visible = false; bm.castShadow = true; g.add(bm); let was = null, wasB = null;
      const spat = (d, v, n, breed) => { let k = 0; for (const z of bl) { if (k >= n) break; if (z.t < 1.2 && n < NB) continue; k++; const x = rnd(breed), y = 0.4 + Math.random() * (n < NB ? 3 : 7); Object.assign(z, { t: 0, x: d + x, y, z: rnd(1.5), vx: x * (2.2 + Math.random() * 2) + rnd(2), vy: 4 + Math.random() * 9, vz: -v * (0.4 + Math.random() * 0.7), wx: rnd(8), wy: rnd(8), wz: rnd(8), sc: 0.5 + Math.random() * 0.9, zw: 17 }); } bm.visible = true;
        const { th } = g.userData; for (let i = 0; i < n * 0.6; i++) { const x = d + rnd(breed), y = 0.6 + Math.random() * 6; glow(g.position.x + Math.cos(th) * x, g.position.y + y, g.position.z + Math.sin(th) * x, Math.sin(th) * v * (0.5 + Math.random() * 0.55) + Math.cos(th) * (x - d) * 2.4, 3 + Math.random() * 6, -Math.cos(th) * v * (0.5 + Math.random() * 0.55) + Math.sin(th) * (x - d) * 2.4, 0.5 + Math.random() * 0.4, 0.35, 0.9, i % 3 ? 0xfffaf0 : 0xffb0cc, 0.95, 2, 12); } };
      tikken.push((R, t, dt) => {
        const pl = R.player; if (!zicht(g, q, pl)) { was = q.t; wasB = q.tb; return; }
        if (q.t != null && was == null) spat(q.d, q.hard || 34, NB, 3.2); else if (q.t == null && q.tb != null && q.tb !== wasB) spat(q.db || 0, 24, 16, 1.4); was = q.t; wasB = q.tb;
        const u = q.t == null ? -1 : W.t - q.t, b = q.t == null && q.tb != null ? klap(W.t - q.tb) : 0;
        for (const p of l) { const dx = mid + p.x - (u >= 0 ? q.d : q.db || 0), raak = u >= 0 ? Math.abs(dx) < 3.1 : b > 0 && Math.abs(dx) < 1.5; if (raak) { p.op = u >= 0 ? 1 : b; } else p.op *= Math.exp(-dt * 6); const wg = u >= 0 && !raak ? Math.exp(-u * 2.6) * Math.sin(u * 15 - Math.abs(dx) * 0.5) * 0.1 : 0; p.m.visible = p.op < 0.97; p.m.scale.set(1, Math.max(0.03, 1 - p.op) * (1 + wg), 1); p.m.rotation.z = u >= 0 && !raak ? -Math.sign(dx) * 0.1 * ss(u * 4) + wg * 0.6 : 0; }
        if (bm.visible) vliegen(bm, bl, dt, 1.6);
      });
    }
  }

  // =============================================================================================== het tentdoek (Circus, 24 dec): recht door de mond van de geschilderde clown
  const doeken = poorten.filter((q) => q.soort === 'tentdoek');
  if (doeken.length) {
    const ROOD = 0xd8242e, ROOM = 0xfff0d2, BR = 8, Y0 = -3, Y1 = 13, BV = 46, TOP = 44, SP = W.spiegel ? -1 : 1, doek = document.createElement('canvas'); doek.width = doek.height = 1024; { const g = doek.getContext('2d'), k = 64; for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff0d2' : '#d8242e'; g.fillRect(i * 128, 0, 128, 1024); const u = g.createLinearGradient(i * 128, 0, i * 128 + 128, 0); u.addColorStop(0, 'rgba(60,0,10,0.28)'); u.addColorStop(0.3, 'rgba(60,0,10,0)'); u.addColorStop(1, 'rgba(60,0,10,0.16)'); g.fillStyle = u; g.fillRect(i * 128, 0, 128, 1024); }
      // de clown: het midden van zijn mond op 1,9 m boven de piste
      g.translate(512, 1024 - (1.9 - Y0) * k); g.scale(SP, 1); g.lineJoin = g.lineCap = 'round'; const vlek = (x, y, a, b, kl, r = 0, lw = 9) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fillStyle = kl; g.fill(); if (lw) { g.strokeStyle = '#2a1420'; g.lineWidth = lw; g.stroke(); } };
      for (const q of [-1, 1]) for (const [x, y, r] of [[300, -300, 92], [352, -196, 92], [334, -78, 80], [226, -392, 80]]) vlek(q * x, y, r, r, '#ff8a1a'); vlek(0, -150, 318, 322, '#fff6ec'); for (const q of [-1, 1]) { vlek(q * 128, -262, 62, 92, '#4ab8ff', 0, 0); vlek(q * 128, -258, 40, 56, '#ffffff', 0, 7); vlek(q * 120, -246, 20, 30, '#1c1420', 0, 0); vlek(q * 112, -258, 7, 10, '#ffffff', 0, 0); vlek(q * 226, -96, 50, 40, '#ff9ab0', 0, 0); }
      vlek(0, -10, 236, 158, '#e02430', 0, 11); vlek(0, 2, 176, 112, '#3a0814', 0, 8); g.save(); g.beginPath(); g.ellipse(0, 2, 176, 112, 0, 0, 7); g.clip(); g.fillStyle = '#ffffff'; for (let i = -3; i < 3; i++) g.fillRect(i * 52 + 3, -116, 46, 42); vlek(0, 112, 96, 60, '#ff6a7a', 0, 0); g.restore(); vlek(0, -166, 66, 62, '#ff2a36', 0, 10); vlek(-20, -188, 16, 12, '#ffc0c4', 0, 0);
      g.fillStyle = '#2f6fe0'; g.strokeStyle = '#2a1420'; g.lineWidth = 9; g.beginPath(); g.moveTo(-96, -462); g.lineTo(96, -462); g.lineTo(34, -668); g.lineTo(-34, -668); g.closePath(); g.fill(); g.stroke(); vlek(0, -462, 150, 24, '#ffc928'); for (const [x, y] of [[-24, -520], [26, -580], [0, -640]]) vlek(x, y, 13, 13, '#ffffff', 0, 0); }
    const tx = new THREE.CanvasTexture(doek); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const mt = new THREE.MeshLambertMaterial({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.42, side: THREE.DoubleSide }), mr = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x5a2a28, emissiveIntensity: 0.8 }), uvs = (g) => { const p = g.attributes.position, a = []; for (let i = 0; i < p.count; i++) a.push((p.getX(i) + BR) / (2 * BR), (p.getY(i) - Y0) / (Y1 - Y0)); g.setAttribute('uv', new THREE.Float32BufferAttribute(a, 2)); return g; };
    const gm = new THREE.MeshBasicMaterial({ color: 0x140a24, fog: false }), sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute([-0.6, -0.4, 0, 0.6, -0.3, 0, 0.1, 0.7, 0], 3)); sg.computeVertexNormals();
    for (const q of doeken) {
      const g = groepOp(q), { wl, wr, th } = g.userData, mid = (wl + wr) / 2, midden = new THREE.Group(), rand = []; midden.position.set(mid, 0, 0); g.add(midden);
      // het doek links, rechts en erboven: banen van 2 m breed, met een plooi
      const baan = (x, y0, y1, k) => { const p = new THREE.PlaneGeometry(2.02, y1 - y0, 2, 1), a = p.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.abs(a.getX(i)) < 0.1 ? -0.35 : 0); p.computeVertexNormals(); return [p.translate(x, (y0 + y1) / 2, 0), k]; }; for (let i = 0; i < BV; i++) { const x = -BV + 1 + i * 2, k = i % 2 ? ROOM : ROOD, naast = Math.abs(x) > BR; rand.push(baan(x, naast ? Y0 - 12 : Y1, TOP, k)); if (!naast) rand.push(baan(x, Y0 - 12, Y0, k)); }
      for (const y of [Y1 + 0.4, 26]) rand.push([doos(2 * BV, 0.5, 0.3, 0, y, 0.12), 0xffc928]); for (let i = 0; i < 24; i++) rand.push([ei(-BV + 2 + i * 4, 25, 0.2, 1.9, 1.3, 0.2, 12), i % 2 ? 0x2f6fe0 : 0xffc928]); mesh(lijm(rand), mr, midden, false);
      const heelG = uvs(new THREE.PlaneGeometry(2 * BR, Y1 - Y0, 16, 16).translate(0, (Y0 + Y1) / 2, 0)); { const p = heelG.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / BR, v = (p.getY(i) - 1.9) / 7; p.setZ(i, -1.1 * Math.max(0, 1 - u * u) * Math.max(0, 1 - v * v)); } heelG.computeVertexNormals(); } const heel = mesh(heelG, mt, midden, false), stuk = new THREE.Mesh(new THREE.BufferGeometry(), mt); stuk.visible = false; midden.add(stuk);
      const gat = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * PI * 2, R = i % 2 ? 0.7 : 1.7; return new THREE.Vector2(Math.cos(a) * R * 0.7, Math.sin(a) * R); }))), gm); gat.visible = false; midden.add(gat);
      const NS = 70, sm = new THREE.InstancedMesh(sg, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: 0x4a2020 }), NS), sl = zwerm(NS); for (let i = 0; i < NS; i++) sm.setColorAt(i, KL.setHex(i % 2 ? ROOM : ROOD)); sm.frustumCulled = false; sm.visible = false; g.add(sm); let was = null, wasB = null;
      // gescheurd: een gat met flappen die naar buiten wapperen
      const scheur = (d) => {
        const n = 13, cx = clamp(d - mid, -5, 5), cy = 2.2, bin = Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI + 0.2; return [cx + Math.cos(a) * (3.3 + ((i * 5) % 4) * 0.22), cy + Math.sin(a) * (3.4 + ((i * 7) % 4) * 0.25)]; }), sh = new THREE.Shape([[-BR, Y0], [BR, Y0], [BR, Y1], [-BR, Y1]].map(([a, b]) => new THREE.Vector2(a, b))); sh.holes.push(new THREE.Path(bin.map(([a, b]) => new THREE.Vector2(clamp(a, -BR + 0.1, BR - 0.1), Math.max(Y0 + 0.1, b))))); const vlak = uvs(new THREE.ShapeGeometry(sh)).toNonIndexed(), pos = [...vlak.attributes.position.array], uv = [...vlak.attributes.uv.array];
        bin.forEach(([x, y], i) => { const [x2, y2] = bin[(i + 1) % n], mx = (x + x2) / 2, my = (y + y2) / 2, L = 2.3 + (i % 3) * 0.5, nx = (mx - cx) / 3.4, ny = (my - cy) / 3.4; pos.push(x, y, 0, x2, y2, 0, mx + nx * L * 0.42, my + ny * L * 0.42 - 0.35, -L * 0.86); const u = (a, b) => uv.push((a + BR) / (2 * BR), (b - Y0) / (Y1 - Y0)); u(x, y); u(x2, y2); u(mx - nx * L, my - ny * L); });
        const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gg.computeVertexNormals(); stuk.geometry.dispose(); stuk.geometry = gg;
      };
      const snipper = (d, v, n) => { let k = 0; for (const z of sl) { if (k >= n) break; if (z.t < 1.4 && n < NS) continue; k++; const x = rnd(3.4), y = 0.3 + Math.random() * 5; Object.assign(z, { t: 0, x: d + x, y, z: -0.4, vx: (Math.sign(x) || 1) * (3.5 + Math.random() * 8), vy: 2 + Math.random() * 7, vz: -v * (0.45 + Math.random() * 0.75), wx: rnd(9), wy: rnd(9), wz: rnd(9), sc: 0.45 + Math.random() * 1.1, zw: 6 }); } sm.visible = true; };
      tikken.push((R, t, dt) => {
        const pl = R.player; if (!zicht(g, q, pl, 420, 34)) { was = q.t; wasB = q.tb; return; }
        if (q.t != null && was == null) { scheur(q.d); snipper(q.d, q.hard || 32, NS); for (let i = 0; i < 26; i++) { const x = rnd(3.4), y = 0.4 + Math.random() * 5; glow(g.position.x + Math.cos(th) * (q.d + x), g.position.y + y, g.position.z + Math.sin(th) * (q.d + x), Math.sin(th) * (q.hard || 30) * 0.8 + Math.cos(th) * x * 3, rnd(4) + 2, -Math.cos(th) * (q.hard || 30) * 0.8 + Math.sin(th) * x * 3, 0.5 + Math.random() * 0.4, 0.16, 0.05, [0xffe07a, 0xff6a7a, 0xffffff][i % 3], 1, 1, 7, 0.05); } } else if (q.t == null && q.tb != null && q.tb !== wasB) snipper(q.db || 0, 26, 12); was = q.t; wasB = q.tb;
        const u = q.t == null ? -1 : W.t - q.t, b = q.t == null && q.tb != null ? klap(W.t - q.tb) : 0; heel.visible = q.t == null; stuk.visible = q.t != null; heel.scale.z = 1 + 0.45 * Math.sin(t * 1.7) + b * 0.8 * Math.sin(t * 30); stuk.scale.z = u < 0 ? 1 : 1 + 0.35 * Math.sin(u * 17) * Math.exp(-u * 1.6) + 0.12 * Math.sin(t * 5); gat.visible = b > 0.02; if (gat.visible) { gat.position.set((q.db || 0) - mid, 1.7, 0.15); gat.scale.setScalar(b); }
        if (sm.visible) vliegen(sm, sl, dt, 1.9);
      });
    }
  }

  // =============================================================================================== de heggen
  if (heggen.length) {
    const wit = 0xffffff, rood = 0xe5352b, blauw = 0x2f6bd8, groen = 0x3c9a3a, groen2 = 0x4fb446, goud = 0xffc928, W1 = 1.5, WISSEL = [[rood, wit], [blauw, wit], [0xffc928, wit]];
    const bl = (x, y, z, k, sc = 1) => [bol(0.13 * sc, x, y, z, 1, 0.8, 1, 6), k];
    const struik = (a, b, bloem) => lijm([[blokje(THREE, W1 * 1.02, 0.86, 0.8, 0.2).translate(0, 0.4, 0), a], ...[[-0.5, 0.86, 0.1, 0.36], [0.02, 0.9, -0.05, 0.42], [0.52, 0.85, 0.08, 0.36], [-0.25, 0.8, 0.3, 0.3], [0.3, 0.8, -0.25, 0.32], [-0.5, 0.35, 0.36, 0.34], [0.15, 0.4, 0.38, 0.36], [0.6, 0.3, 0.34, 0.3]].map(([x, y, z, r], i) => [bol(r, x, y, z, 1, 0.75, 1, 8), i % 2 ? a : b]), ...bloem.flatMap((k, i) => [bl(-0.55 + i * 0.4, 1.02 + (i % 2) * 0.12, 0.28, k), bl(-0.4 + i * 0.42, 0.55 + (i % 3) * 0.12, 0.68, k)])]);
    const STUK = {
      heg: struik(groen, groen2, [0xffffff, 0xff8ac0, 0xffe05a]), water: struik(groen2, groen, [0xffffff, 0x8ad0ff, 0xffffff]), goud: struik(0xe8a81a, goud, [0xffffff, 0xfff0a0, 0xffffff]),
      muur: lijm([...[0, 1, 2].flatMap((h) => [0, 1].map((i) => [doos(W1 / 2 - 0.03, 0.3, 0.56, (i - 0.5) * W1 / 2 + (h % 2 ? W1 / 4 : 0) * (i ? -1 : 1) * 0, 0.16 + h * 0.32, 0), [(h + i) % 2 ? 0xe8543a : 0xf4f0e8, (h + i) % 2 ? 0xf4f0e8 : 0xe8543a][h % 2]])), [zet(new THREE.CapsuleGeometry(0.24, W1 - 0.5, 5, 10), 0, 1.12, 0, 0, 0, PI / 2), 0xf4f0e8]]),
    };
    const l = []; heggen.forEach((q, qi) => { P.at(q.s, F); const a = F.wl + 0.5, b = F.wr - 0.5, n = Math.round((b - a) / W1), w = (b - a) / n; q.th = F.th; q.sl = F.sl; for (let i = 0; i < n; i++) l.push({ q, qi, d: a + (i + 0.5) * w, w: w / W1, f: Math.random() }); });
    const sets = Object.keys(STUK).map((k) => { const z = l.filter((p) => p.q.soort === k); return z.length ? { m: inst(STUK[k], vk, z.length), z } : null; }).filter(Boolean);
    const leg = (m, i, p, dx = 0, dy = 0, dz = 0, rx = 0, ry = 0, rz = 0, sc = 1) => { plek(p.q.s, p.d, dy - 0.05); const th = p.q.th; P3.x += Math.cos(th) * dx + Math.sin(th) * dz; P3.z += Math.sin(th) * dx - Math.cos(th) * dz; Q.setFromEuler(E.set(rx, -th + ry, rz)); m.setMatrixAt(i, M4.compose(P3, Q, S3.set(p.w * sc, sc, sc))); };
    for (const { m, z } of sets) { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); z.forEach((p, i) => leg(m, i, p)); }
    // balken: drie gestreepte bomen boven elkaar over de volle breedte, in lepels. Geraakt? Dan rollen ze eraf
    const balk = heggen.filter((q) => q.soort === 'balk'), paal = (k) => lijm(Array.from({ length: 12 }, (_, i) => [zet(new THREE.CylinderGeometry(0.115, 0.115, 1 / 12, 9), (i + 0.5) / 12 - 0.5, 0, 0, 0, 0, PI / 2, 1, 1, 1), WISSEL[k % 3][i % 2]])), bomen = balk.length ? [0, 1, 2].map((k) => { const g = paal(k); return inst(g, vk, balk.length); }) : [];
    const legBoom = (h, i, q, u) => { P.at(q.s, F); const b = F.wr - F.wl - 0.7, val = u >= 0 && h > 0 ? u : -1, y = 0.32 + h * 0.4, yy = val < 0 ? y : Math.max(0.12, y + 2.4 * val - 6 * val * val), dz = val < 0 ? 0 : (2.5 + h * 2.2) * Math.min(1, val * 1.5) * 1.6; plek(q.s + dz, (F.wl + F.wr) / 2, yy); Q.setFromEuler(E.set(val < 0 ? 0 : -val * 5 * Math.max(0, 1 - val), -F.th + (val < 0 ? 0 : (h - 1.5) * 0.22 * Math.min(1, val * 2)), val < 0 ? 0 : 0.03)); bomen[h].setMatrixAt(i, M4.compose(P3, Q, S3.set(b, 1, 1))); };
    balk.forEach((q, i) => { for (let h = 0; h < 3; h++) legBoom(h, i, q, -1); });
    // de staanders links en rechts: een wit hek met een bloembak en een wimpel
    const staander = (k, bloem) => lijm([...[-0.32, 0.32].map((z) => [doos(0.16, 2.3, 0.16, 0, 1.0, z), wit]), ...[0.3, 0.75, 1.2, 1.65].map((y) => [doos(0.1, 0.13, 0.7, 0, y, 0), k]), [bol(0.16, 0, 2.24, -0.32), k], [bol(0.16, 0, 2.24, 0.32), k], [doos(0.62, 0.42, 1.5, 0.52, 0.16, 0), 0x8a5a34], ...Array.from({ length: 7 }, (_, i) => [bol(0.21, 0.42 + (i % 2) * 0.22, 0.5 + (i % 3) * 0.07, -0.6 + i * 0.2, 1, 0.9, 1, 7), bloem[i % bloem.length]]), [rol(0.035, 1.5, 0, 2.95, 0), wit], [plaat([[0, 0], [0.95, 0.24], [0, 0.48]], 0.03, 0.02, 3.2, 0), k]]), SK = [[rood, [0xff5a8a, 0xffffff, 0xffd23a]], [blauw, [0x8ab8ff, 0xffffff, 0xff8ac0]], [goud, [0xffffff, 0xffe89a]]];
    SK.forEach(([k, bloem], j) => { const z = heggen.filter((q) => (q.soort === 'goud' ? 2 : q.i % 2) === j); if (!z.length) return; const m = inst(staander(k, bloem), vk, z.length * 2); z.forEach((q, i) => [-1, 1].forEach((kt, n) => { P.at(q.s, F); plek(q.s, kt < 0 ? F.wl + 0.1 : F.wr - 0.1, -0.1); Q.setFromEuler(E.set(0, -F.th + (kt < 0 ? PI : 0), 0)); m.setMatrixAt(i * 2 + n, M4.compose(P3, Q, S3.setScalar(1.12))); })); });
    // het water achter de heg
    const nat = heggen.filter((q) => q.soort === 'water'); if (nat.length) { const wm = new THREE.MeshPhongMaterial({ color: 0x2f9ae0, specular: 0x9ad0f0, shininess: 60, emissive: 0x0a3a66, emissiveIntensity: 0.6 }), rw = new THREE.MeshLambertMaterial({ color: 0xf6f8fb }); for (const q of nat) { lint(q.s + 0.5, q.s + 4.4, (f) => f.wl + 0.5, (f) => f.wr - 0.5, 0.06, wm, { stap: 1.3 }); for (const s of [q.s + 0.4, q.s + 4.4]) lint(s, s + 0.35, (f) => f.wl + 0.3, (f) => f.wr - 0.3, 0.1, rw, { stap: 0.35, NW: 8 }); } }
    // de springplank: een schuin plateau met pijlen
    const planken = (W.pads || []).filter((p) => p.soort === 'sprong'); if (planken.length) {
      const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 256); g.fillStyle = '#e5352b'; for (let y = -1; y < 4; y++) { g.beginPath(); g.moveTo(0, y * 86 + 60); g.lineTo(64, y * 86); g.lineTo(128, y * 86 + 60); g.lineTo(128, y * 86 + 103); g.lineTo(64, y * 86 + 43); g.lineTo(0, y * 86 + 103); g.fill(); } g.strokeStyle = '#ffc928'; g.lineWidth = 12; g.strokeRect(4, 4, 120, 248); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
      const top = new THREE.MeshLambertMaterial({ map: tx, emissive: 0x443018, emissiveIntensity: 0.6 }), zij = new THREE.MeshLambertMaterial({ color: 0x9a6a3c, side: THREE.DoubleSide });
      for (const p of planken) { const h = (f, s) => 0.05 + 0.62 * ss((s - p.s + 5) / 5) * 0.92; const m = lint(p.s - 5, p.s, () => p.d - p.hw, () => p.d + p.hw, h, top, { uvB: 1, uvS: 5, stap: 0.8, NW: 3 }); { const uv = m.geometry.attributes.uv; const v0 = (p.s - 5) / 5; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) - v0); } m.receiveShadow = true; for (const k of [-1, 1]) lint(p.s - 5, p.s, () => p.d + k * p.hw, () => p.d + k * p.hw + 0.001 * k, h, zij, { NW: 1 }); P.at(p.s, F); const kop = new THREE.Mesh(new THREE.BoxGeometry(p.hw * 2, 0.75, 0.12), zij); kop.position.copy(plek(p.s, p.d, 0.26)); kop.rotation.set(0, -F.th, 0); scene.add(kop); }
    }
    const NL = 60, blad = vlieger(new THREE.PlaneGeometry(0.26, 0.2), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: 0x14300c }), NL, false), BL = [0x3c9a3a, 0x5cc04a, 0xffffff, 0xff8ac0, 0x4fb446]; for (let i = 0; i < NL; i++) blad.setColorAt(i, KL.setHex(BL[i % 5])); const bls = zwerm(NL), was = new Map(), wasB = new Map();
    const dwarrel = (q, d, v, n, breed) => { let k = 0; const th = q.th; for (const z of bls) { if (k >= n) break; if (z.t < 0.8) continue; k++; const x = rnd(breed); plek(q.s, d + x, 0.3 + Math.random() * 0.8); const f = v * (0.55 + Math.random() * 0.6), z2 = x * 3 + rnd(2); Object.assign(z, { t: 0, x: P3.x, y: P3.y, z: P3.z, vx: Math.sin(th) * f + Math.cos(th) * z2, vy: 3 + Math.random() * 5, vz: -Math.cos(th) * f + Math.sin(th) * z2, wx: rnd(12), wy: rnd(12), wz: rnd(12), sc: 0.8 + Math.random(), zw: 9 }); } blad.visible = true; };
    tikken.push((R, t, dt) => {
      const pl = R.player; if (pl.path !== 0) return;
      for (const q of heggen) { if (Math.abs(q.s - pl.s) > 120) continue; if (q.t != null && was.get(q) == null) dwarrel(q, q.d, pl.v, 34, 1.6); if (q.tb != null && wasB.get(q) !== q.tb) dwarrel(q, q.db || 0, 24, 8, 1); was.set(q, q.t); wasB.set(q, q.tb); }
      const inZicht = (q) => q.s > pl.s - 40 && q.s < pl.s + 340;   // verder weg zie je geen heg: dan hoeft de videochip haar niet te tekenen
      for (const { m, z } of sets) { m.visible = z.some((p) => inZicht(p.q)); let anders = false; z.forEach((p, i) => {
        const q = p.q; if (Math.abs(q.s - pl.s) > 130 && !p.weg) return; const u = q.t == null ? -1 : W.t - q.t, dx = p.d - (q.d || 0);
        if (u >= 0 && Math.abs(dx) < 1.9) {   // links en rechts van je weg, nooit recht voor de camera omhoog
          p.weg = true; anders = true; const kt = Math.abs(dx) > 0.3 ? Math.sign(dx) : p.f < 0.5 ? -1 : 1;
          if (u > 0.95) m.setMatrixAt(i, NUL); else leg(m, i, p, kt * (6 + Math.abs(dx) * 1.6 + p.f * 2.5) * u, (4 + p.f * 2.4) * u - 8.5 * u * u, pl.v * (0.85 + p.f * 0.3) * u * (1 - u * 0.2), -u * 7, u * 4 * (p.f - 0.5), -kt * u * 5, Math.min(1, (0.95 - u) * 3));
        }
        else if (p.weg) { p.weg = false; anders = true; leg(m, i, p); }
        else if (u >= 0 && u < 0.8) { anders = true; leg(m, i, p, 0, 0, 0, Math.sin(u * 22 - Math.abs(dx)) * 0.16 * (0.8 - u)); }
      }); if (anders) m.instanceMatrix.needsUpdate = true; }
      if (bomen.length) { const op = balk.some(inZicht); for (const m of bomen) m.visible = op; }
      balk.forEach((q, i) => { const u = q.t == null ? -1 : Math.min(1.2, W.t - q.t); if (u === (q.boomU ?? -1)) return; q.boomU = u; for (let h = 0; h < 3; h++) { legBoom(h, i, q, u); bomen[h].instanceMatrix.needsUpdate = true; } });
      if (blad.visible) vliegen(blad, bls, dt, 1.5);
    });
  }

  // =============================================================================================== het tapijt dat voor je uit rolt
  if (lopers.length) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 512; { const g = c.getContext('2d'); g.fillStyle = '#a3162e'; g.fillRect(0, 0, 256, 512); const rn = (x, w, k) => { g.fillStyle = k; g.fillRect(x, 0, w, 512); g.fillRect(256 - x - w, 0, w, 512); }; rn(0, 9, '#ffd27a'); rn(9, 26, '#1f3a7a'); rn(35, 5, '#ffd27a'); rn(40, 12, '#c8283f');
      for (let y = 0; y < 512; y += 32) for (const x of [22, 234]) { g.fillStyle = y % 64 ? '#ffd27a' : '#ff8a4a'; g.save(); g.translate(x, y + 16); g.rotate(PI / 4); g.fillRect(-7, -7, 14, 14); g.restore(); }
      for (const y of [-256, 0, 256, 512]) { g.save(); g.translate(128, y + 128); for (const [R, k] of [[92, '#ffd27a'], [84, '#1f3a7a'], [66, '#ffb04a'], [58, '#c8283f'], [38, '#ffe6b0'], [28, '#1f6a6a'], [13, '#ffd27a']]) { g.fillStyle = k; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, q = R * (i % 2 ? 0.84 : 1); g.lineTo(Math.cos(a) * q * 0.72, Math.sin(a) * q * 1.18); } g.fill(); } g.restore(); g.fillStyle = '#ffd27a'; for (const x of [76, 180]) for (const dy of [-6, 262]) { g.beginPath(); g.arc(x, y + dy, 9, 0, 7); g.fill(); } } }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.anisotropy = 4; const mat = new THREE.MeshLambertMaterial({ map: tx, emissive: 0x3a0a10, emissiveIntensity: 0.7 }), rand = new THREE.MeshLambertMaterial({ color: 0xffd27a, emissive: 0x5a3a08 });
    const rolG = (() => { const cg = new THREE.CylinderGeometry(1, 1, 1, 26, 1); cg.rotateZ(PI / 2); return lijm([[cg, (x, y, z) => { const r = Math.hypot(y, z); if (Math.abs(x) > 0.49) return Math.floor(r * 7) % 2 ? 0x7a1022 : 0xffb04a; const q = Math.abs(x); return q > 0.46 ? 0xffd27a : q > 0.36 ? 0x1f3a7a : Math.floor(Math.atan2(y, z) * 2.2 + 9) % 2 ? 0xa3162e : 0xc8283f; }]]); })();
    for (const z of lopers) {
      const L = z.s1 - z.s0, stap = 1.2, n = Math.ceil(L / stap), NW = 6, m = lint(z.s0, z.s1, (f, s) => stroomD(z, s) - z.hw, (f, s) => stroomD(z, s) + z.hw, 0.075, mat, { uvB: 1, uvS: 9.2, stap, NW }); m.receiveShadow = true; const seg = m.geometry.index.count / NW / 6, fr = [-1, 1].map((k) => lint(z.s0, z.s1, (f, s) => stroomD(z, s) + k * z.hw - 0.08, (f, s) => stroomD(z, s) + k * z.hw + 0.08, 0.13, rand, { stap, NW: 1 })); void n;
      const kw = lint(z.s0 - 0.7, z.s0, () => stroomD(z, z.s0) - z.hw, () => stroomD(z, z.s0) + z.hw, 0.08, rand, { stap: 0.35, NW: 24 }); kw.material = new THREE.MeshLambertMaterial({ color: 0xffe6b0 });
      const rolM = new THREE.Mesh(rolG, vk); rolM.castShadow = true; rolM.rotation.order = 'YXZ'; scene.add(rolM); let voor = 5, hoek = 0, st = 0;
      tikken.push((R, t, dt) => {
        const pl = R.player, hier = pl.path === 0, a = z.s0 - pl.s, op = hier ? a < 330 && pl.s < z.s1 + 30 : false; m.visible = rolM.visible = kw.visible = op; for (const f of fr) f.visible = op; if (!op) { if (hier && a > 60) voor = 5; return; }
        if (a > 60) voor = 5; const wil = clamp(pl.s + 25 + pl.v * 0.12 - z.s0, 5, L), oud = voor; if (a < 34) voor = Math.max(voor, Math.min(wil, voor + Math.max(pl.v * 1.9, 30) * dt + 0.05)); const k = Math.floor(clamp(voor / L, 0, 1) * seg); m.geometry.setDrawRange(0, k * NW * 6); for (const f of fr) f.geometry.setDrawRange(0, k * 6);
        const s = Math.min(z.s1, z.s0 + voor), r = 0.3 + 1.05 * Math.sqrt(Math.max(0, 1 - voor / L)); hoek += (voor - oud) / r; P.at(s, F); const th = F.th, sl = F.sl, wd = (stroomD(z, s + 1) - stroomD(z, s - 1)) / 2; plek(s, stroomD(z, s), r + 0.05); rolM.position.copy(P3); rolM.rotation.set(-Math.atan(sl), -th - Math.atan(wd), 0); rolM.rotateX(-hoek); rolM.scale.set(z.hw * 2 + 0.1, r, r); rolM.visible = voor < L - 0.5;
        // stof onder de rol
        if (voor > oud + 0.01 && (st += dt) > 0.04) { st = 0; const kt = Math.random() < 0.5 ? -1 : 1; glow(P3.x + Math.cos(th) * kt * z.hw, P3.y - r, P3.z + Math.sin(th) * kt * z.hw, Math.cos(th) * kt * 3 + Math.sin(th) * pl.v * 0.7, 1.5, Math.sin(th) * kt * 3 - Math.cos(th) * pl.v * 0.7, 0.5, 0.4, 1.4, 0xf0c890, 0.55, 4, 2); }
      });
    }
  }
  return (R, t, dt) => { for (const f of tikken) f(R, t, dt); };
}
