// Het beeld van de nieuwe dingen uit ronde 4, tweede helft (24 dec; de regels staan in kick13.js):
//   tnt        de lont sist, en de kist springt net als je voorbijrijdt. Alles vliegt opzij, nooit voor je neus
//   helmen     wie er een pakt, zet hem op. Twee helmen op elkaar kan ook
//   popcorn    elke korrel die poft, spuwt vlokken. Vijf na elkaar en het regent popcorn
//   draak      hij danst voor je uit over een rode loper, met zes dansers onder hem. Op het eind vliegt hij echt weg, en zij hangen er nog aan
//   rotjes     een mat rode rotjes, en waar jij reed zijn ze op
//   gong       de klank rolt als gouden ringen over de piste
//   webben     ze hangen over de kloof tussen reuzengras, zakken onder je door en trillen na
//   pluis      de paardenbloem waar je aan hangt
//   lichtvis   de visjes die met je mee zwemmen, tot het er tien zijn
import { modellen } from './dieren3d.js';
import { vormhulp } from './vormhulp.js';
import { baanhulp } from './baanhulp.js';
import { DANS, HELMEN, SCHOOL, GONG, ROTJE, WEB, webOp } from './kick13.js';
import { stroomD } from './stunts.js';

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, rnd = (a) => (Math.random() - 0.5) * 2 * a, gok = (i, k = 0) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

// ---------- de modellen staan los, zo kan stickers.mjs ze ook tekenen ----------
// de dansdraak. deel: 'kop' (kijkt naar +x, de nek op (0, 0, 0)), 'staart' (de kwast, begint op (0, 0, 0) en hangt naar -x), 'danser' (v = welk been voor staat), 'parel' (wie voorop loopt)
export function dansdraak(THREE, M, deel, v = 0) {
  const V = vormhulp(THREE, M), { bol, zet, rol, kegel } = M, { twee, ei, slurf, draad, ring } = V, rood = 0xe0262a, goud = 0xffc22a, wit = 0xfffdf4, zee = 0x1fb8a8, zwart = 0x15161a;
  if (deel === 'danser' || deel === 'parel') { const p = deel === 'parel', a = [[[0, 1.26, -0.28, 0.1], [0.24, 1.42, -0.2, 0.09], [0.16, 1.9, -0.01, 0.08]], [[0, 1.26, 0.28, 0.1], [0.26, 1.24, 0.2, 0.09], [0.16, 1.6, 0.01, 0.08]]]; return [...V.mens({ jas: p ? rood : 0xffd23a, broek: p ? 0xffd23a : rood, haar: 0x1c1a20, schoen: 0x22242a, stap: v ? 0.5 : -0.5, armen: a }), [rol(0.045, p ? 2.1 : 1.7, 0.17, p ? 2.35 : 2.0, 0, 0, 0, 0, 0.045, 7), 0xf0d8a0], [ring(0.27, 0.05, 0, 0.8, 0, PI / 2, 0, 0, 14), p ? goud : zee], [ring(0.2, 0.05, 0.02, 1.62, 0, PI / 2, 0, 0, 14), p ? goud : rood], ...(p ? [[bol(0.42, 0.17, 3.7, 0, 1, 1, 1, 18), 0xfff0a0], ...Array.from({ length: 9 }, (_, i) => { const h = i / 9 * 2 * PI; return [kegel(0.12, 0.42, 0.17 + Math.cos(h) * 0.56, 3.7 + Math.sin(h) * 0.56, 0, 0, 0, h - PI / 2, 5), i % 2 ? goud : 0xff7a1a]; })] : [])]; }
  if (deel === 'staart') { const l = [...slurf([[0.2, 0, 0, 0.7], [-0.9, 0.05, 0, 0.5], [-1.8, 0.3, 0, 0.26]], [rood, goud])]; for (let i = 0; i < 9; i++) { const h = (i - 4) * 0.2; l.push([zet(new THREE.ConeGeometry(0.2, 1.7, 6), -2.3 - Math.cos(h) * 0.4, 0.45 + Math.abs(i - 4) * -0.04 + (i % 2) * 0.12, Math.sin(h) * 1.2, h * 0.9, 0, PI / 2 + 0.2), [goud, wit, 0xff7a1a][i % 3]]); } return l; }
  const l = [[ei(-0.1, 0.3, 0, 1.0, 0.86, 1.0, 24), rood], [ei(1.0, 0.26, 0, 0.92, 0.42, 0.78, 22), goud], [ei(1.0, 0.44, 0, 0.86, 0.36, 0.66, 20), rood], [ei(0.82, -0.62, 0, 0.92, 0.2, 0.62, 18, 0.24), rood], [ei(0.86, -0.5, 0, 0.8, 0.1, 0.46, 14, 0.24), 0xff6a8a], [bol(0.3, 0.1, 1.16, 0, 1, 1, 1, 14), 0xff5aa0], [ring(0.3, 0.07, 0.1, 1.0, 0, PI / 2, 0, 0, 18), goud],
    ...twee((s) => [[bol(0.25, 1.72, 0.62, s * 0.36, 1, 1, 1, 14), goud], [bol(0.1, 1.93, 0.62, s * 0.38, 0.6, 1, 1, 8), zwart], [bol(0.38, 0.72, 0.98, s * 0.5, 0.9, 1, 0.9, 18), wit], [bol(0.21, 1.0, 0.98, s * 0.54, 0.6, 1, 1, 14), zwart], [bol(0.07, 1.12, 1.07, s * 0.5, 1, 1, 1, 7), wit], [ring(0.38, 0.09, 0.7, 0.98, s * 0.5, 0, PI / 2 - s * 0.1, 0, 20), goud], ...[-0.5, 0, 0.5].map((h) => [kegel(0.1, 0.44, 0.62 - Math.abs(h) * 0.1, 1.46 - Math.abs(h) * 0.12, s * (0.52 + h * 0.5), s * 0.5 + h * 0.7, 0, 0.5, 6), wit]), ...slurf([[-0.2, 0.96, s * 0.6, 0.17], [-0.66, 1.6, s * 0.78, 0.12], [-0.6, 2.2, s * 0.66, 0.05]], goud), [ei(-0.36, 0.66, s * 1.12, 0.14, 0.42, 0.34, 12, 0.4), zee], draad([[1.5, 0.3, s * 0.6], [1.9, 0.0, s * 1.2], [1.5, -0.5, s * 1.7], [0.9, -0.5, s * 1.9]], 0.045, goud), [bol(0.09, 0.9, -0.5, s * 1.9, 1, 1, 1, 8), rood],
      ...[1.72, 1.42, 1.12, 0.82].map((x, i) => [kegel(0.085, i ? 0.24 : 0.4, x, i ? -0.06 : -0.1, s * (0.34 + i * 0.11), PI, 0, 0, 6), wit]), ...[1.4, 1.1].map((x, i) => [kegel(0.07, 0.22, x, -0.36, s * (0.3 + i * 0.1), 0, 0, 0, 6), wit])])];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 13; i++) { const h = (i + r * 0.5) / 13 * 2 * PI; l.push([zet(new THREE.ConeGeometry(0.21, 0.86, 6), -0.72 - r * 0.32, 0.3 + Math.cos(h) * 1.06, Math.sin(h) * 1.12, h, 0, 0.5), r ? [goud, 0xff7a1a][i % 2] : [wit, zee][i % 2]]); }
  for (let i = 0; i < 7; i++) l.push([zet(new THREE.ConeGeometry(0.12, 0.62, 6), 0.5 + (i % 2) * 0.3, -1.0, (i - 3) * 0.17, PI, 0, -0.3), i % 2 ? wit : 0xffe6b0]);
  return l;
}

export function kick13Beeld({ THREE, W, scene, F, bankY, glow, rijder }) {
  const heeft = (f) => W.obstacles.some((o) => o.dier && f(o.dier)), helmen = heeft((q) => q.raak === 'helm'), gongs = heeft((q) => q.raak === 'gong'), vissen = heeft((q) => q.raak === 'gloei'), pluizen = heeft((q) => q.soort === 'pluis');
  if (!W.tnt && !W.korrels && !W.dansen && !W.rotjes && !W.webben && !helmen && !gongs && !vissen && !pluizen) return null;
  const tikken = [], M = modellen(THREE), { lijm } = M, V = vormhulp(THREE, M), P3 = new THREE.Vector3(), M4 = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), S3 = new THREE.Vector3(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), NUL = new THREE.Matrix4().makeScale(0, 0, 0);
  const { P, zet: plek, lint, inst } = baanhulp({ THREE, W, scene, F, bankY, P3 }), nacht = W.night || W.licht === 'nacht', licht = (e, o = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, emissive: e, ...o });
  const doek = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; x.wrapS = x.wrapT = THREE.RepeatWrapping; return x; };
  // brokken die rondvliegen: links en rechts, met de snelheid van de slee mee (een vaste voorraad, geen nieuwe dingen onderweg)
  const brokken = (geo, mat, N, zwaar = 15) => {
    const m = inst(geo, mat, N, true), l = Array.from({ length: N }, () => ({ t: 9, d: 1, p: new THREE.Vector3(), v: new THREE.Vector3(), sc: 1, k: 0 })); let nr = 0, bezig = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < N; i++) m.setMatrixAt(i, NUL);
    return { gooi: (p, vx, vy, vz, d, sc) => { const q = l[nr++ % N]; q.t = 0; q.d = d; q.p.copy(p); q.v.set(vx, vy, vz); q.sc = sc; q.k = Math.random() * 6; bezig = true; },
      tik: (dt) => { if (!bezig) return; bezig = false; l.forEach((q, i) => { if (q.t < q.d) { q.t += dt; q.v.y -= zwaar * dt; q.p.addScaledVector(q.v, dt); bezig = true; E.set(q.t * 7 + q.k, q.t * 5, q.k); Q.setFromEuler(E); m.setMatrixAt(i, M4.compose(q.p, Q, S3.setScalar(Math.max(0.001, q.sc * Math.min(1, q.t * 16, (q.d - q.t) * 6))))); } else m.setMatrixAt(i, NUL); }); m.visible = bezig; m.instanceMatrix.needsUpdate = true; } };
  };
  const vooruit = (v) => [Math.sin(F.th) * v, -Math.cos(F.th) * v], opzij = (v) => [Math.cos(F.th) * v, Math.sin(F.th) * v];

  // =============================================================================================== het dynamiet
  if (W.tnt) {
    const plank = brokken(lijm([[M.doos(0.9, 0.09, 0.26, 0, 0, 0), 0xe5352b], [M.doos(0.3, 0.1, 0.27, 0.3, 0, 0), 0xffc21a]]), licht(0x2a1408), 26), steen = brokken(lijm([[M.steentje(0.34, 0, 0, 0, 3), 0xb8783a]]), licht(0x1c1208), 26);
    const rg = new THREE.RingGeometry(0.72, 1, 48); rg.rotateX(-PI / 2); const golven = [0, 1, 2].map(() => { const m = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: 0xffe9b0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 })); m.visible = false; m.rotation.order = 'YXZ'; m.renderOrder = 2; scene.add(m); return { m, t: 9, s: 0, d: 0 }; }); let nr = 0, st = 0; const gehad = new Map();
    tikken.push((R, t, dt) => {
      const pl = R.player, nu = W.t || 0; plank.tik(dt); steen.tik(dt); st += dt; const sis = st > 0.028; if (sis) st = 0;
      for (const o of W.tnt) {
        const q = o.dier, x = o.s - pl.s; if (o.path !== pl.path || x > 90 || x < -40) continue;
        if (q.klap == null) { gehad.delete(o); if (sis && x > 0 && x < 56) { plek(o.s, o.d - 0.33, 2.2 - 0.3 * (1 - clamp(x / 56, 0, 1))); for (let i = 0; i < (x < 26 ? 3 : 2); i++) glow(P3.x, P3.y, P3.z, rnd(3.4), 1.5 + Math.random() * 4, rnd(3.4), 0.32, 0.1, 0.03, i ? 0xffc43a : 0xfff4c0, 1, 1, 12, 0.06); glow(P3.x, P3.y, P3.z, 0, 0.6, 0, 0.1, 0.5, 0.2, 0xffb04a, 0.8); } continue; }
        if (gehad.get(o) === q.klap || nu - q.klap > 0.3) continue; gehad.set(o, q.klap); const k = Math.sign(o.d - pl.d) || 1, v = pl.v * 0.92; plek(o.s + 1, o.d + k * 0.8, 0.8); const [fx, fz] = vooruit(v), [cx, cz] = opzij(k), hx = P3.x, hy = P3.y, hz = P3.z;
        for (let i = 0; i < 13; i++) { const a = 2 + Math.random() * 9; glow(hx + rnd(0.8), hy + Math.random(), hz + rnd(0.8), fx + cx * a, 1 + Math.random() * 9, fz + cz * a, 0.5 + Math.random() * 0.25, 1.2, 4.2, [0xffe08a, 0xffa02a, 0xff5a1a][i % 3], 0.85, 3, 2); }
        for (let i = 0; i < 7; i++) { const a = 5 + Math.random() * 9; glow(hx, hy + 1, hz, fx * 0.96 + cx * a, 3 + Math.random() * 6, fz * 0.96 + cz * a, 1.1, 1.6, 5.4, 0xd8c4a8, 0.42, 4, -1); }
        for (let i = 0; i < 16; i++) { const a = rnd(1); glow(hx, hy + 0.5, hz, fx + cx * (5 + Math.random() * 12) + a * 4, 4 + Math.random() * 10, fz + cz * (5 + Math.random() * 12) + a * 4, 0.6, 0.16, 0.04, 0xffd86a, 1, 1, 18, 0.05); }
        for (let i = 0; i < 8; i++) { const a = 5 + Math.random() * 10; V1.set(hx, hy + Math.random(), hz); plank.gooi(V1, fx * 0.95 + cx * a + rnd(2), 5 + Math.random() * 8, fz * 0.95 + cz * a + rnd(2), 1.2, 0.8 + Math.random() * 0.6); steen.gooi(V1, fx * 0.9 + cx * (4 + Math.random() * 12) + rnd(2), 4 + Math.random() * 9, fz * 0.9 + cz * (4 + Math.random() * 12) + rnd(2), 1.2, 0.5 + Math.random()); }
        const g = golven[nr++ % 3]; g.t = 0; g.s = o.s; g.d = o.d; g.v = pl.v;
      }
      for (const g of golven) { g.m.visible = g.t < 0.55 && pl.path === 0; if (!g.m.visible) continue; g.t += dt; g.s += g.v * 0.7 * dt; const u = g.t / 0.55; plek(clamp(g.s, 1, P.len - 2), g.d, 0.14); g.m.position.copy(P3); g.m.rotation.set(-Math.atan(F.sl), -F.th, Math.atan(F.bk || 0)); g.m.scale.setScalar(1 + 13 * Math.sqrt(u)); g.m.material.opacity = 0.8 * (1 - u) * (1 - u); }
    });
  }

  // =============================================================================================== helmen op je hoofd
  if (helmen) {
    const hm = licht(0x3a2804), geo = lijm(M.helm(0, 0, 0, 0.27)), l = Array.from({ length: HELMEN - 1 }, () => { const m = new THREE.Mesh(geo, hm); m.castShadow = true; m.visible = false; m.rotation.order = 'YXZ'; scene.add(m); return m; }); let weg = 9;
    tikken.push((R, t, dt) => {
      const pl = R.player, n = (pl.helmN || 0) % HELMEN, o = rijder && rijder(pl.id), na = (W.t || 0) - (pl.helmT ?? -9); for (const e of pl.evB || pl.ev) if (e === 'helmop') weg = 0; weg += dt;
      l.forEach((m, i) => {
        m.visible = !!o && o.root.visible && (i < n || weg < 0.5) && pl.mode === 'race'; if (!m.visible) return; if (m.parent !== o.root) o.root.add(m); const val = i === n - 1 && na < 0.3 ? (1 - na / 0.3) ** 2 * 1.6 : 0, sp = weg < 0.5 && i >= n ? weg * 5 : 0;
        m.position.set(Math.sin(t * 3 + i) * 0.012, 1.17 + i * 0.17 + val + sp + Math.abs(Math.sin(t * 9 + i)) * 0.012, 0.04); m.rotation.set(0, PI / 2 + sp * 4, Math.sin(t * 4 + i * 2) * 0.05 * (i + 1)); m.scale.setScalar(1 - Math.min(0.95, sp * 0.4));
      });
    });
  }

  // =============================================================================================== popcorn
  if (W.korrels) {
    const vlok = brokken(lijm(M.pof(0.32, 0, 0, 0, 4, 5)), licht(0x2c2418), 90, 13);
    tikken.push((R, t, dt) => {
      const pl = R.player; vlok.tik(dt); let n = 0; for (const e of pl.evB || pl.ev) if (e === 'pof') n = Math.max(n, 7); else if (e === 'popcorn') n = 34; if (!n || !(dt > 0)) return;
      W.paths[pl.path].at(clamp(pl.s, 1, W.paths[pl.path].len - 2), F); const [fx, fz] = vooruit(pl.v * 0.93), c = Math.cos(F.th), s = Math.sin(F.th), y = F.y + bankY(F, pl.d) + pl.h + 0.2;
      for (let i = 0; i < n; i++) { const k = i % 2 ? 1 : -1, a = 2.4 + Math.random() * (n > 9 ? 9 : 5); V1.set(F.x + c * (pl.d + k * 0.9), y, F.z + s * (pl.d + k * 0.9)); vlok.gooi(V1, fx + c * k * a + rnd(1.5), 2 + Math.random() * (n > 9 ? 9 : 6), fz + s * k * a + rnd(1.5), 0.8 + Math.random() * 0.6, 0.6 + Math.random() * 0.8); }
      for (let i = 0; i < 5; i++) { const k = i % 2 ? 1 : -1; glow(F.x + c * (pl.d + k), y, F.z + s * (pl.d + k), fx + c * k * 4, 1 + Math.random() * 2, fz + s * k * 4, 0.4, 0.7, 2.2, 0xfff0d0, 0.5, 4, -1); }
    });
  }

  // =============================================================================================== de dansende draak
  if (W.dansen) {
    // de rode loper met gouden wolken: daar moet je blijven
    const lt = doek(128, 256, (g, w, h) => { g.fillStyle = '#c81c22'; g.fillRect(0, 0, w, h); for (const x of [0, w - 12]) { g.fillStyle = '#ffc93a'; g.fillRect(x, 0, 12, h); g.fillStyle = '#8a1014'; g.fillRect(x + (x ? -5 : 12), 0, 5, h); } g.strokeStyle = '#ffd45a'; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; for (const y of [54, 118]) { g.beginPath(); g.moveTo(34, y); g.lineTo(64, y - 28); g.lineTo(94, y); g.stroke(); } g.lineWidth = 6; for (const [x, y, k] of [[40, 196, 1], [88, 216, -1]]) { g.beginPath(); g.arc(x, y, 12, 0.4, 5.2); g.stroke(); g.beginPath(); g.arc(x + k * 20, y + 5, 8, 3.4, 8.2); g.stroke(); } });
    const lopers = W.dansen.map((z) => { const m = new THREE.MeshLambertMaterial({ map: lt, transparent: true, opacity: 0.93, emissive: 0xffffff, emissiveMap: lt, emissiveIntensity: nacht ? 0.4 : 0.14, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -5 }), b = (s) => (z.hw + 0.45) * Math.min(1, (s - z.s0 + 0.3) / 6, (z.s1 - s + 0.3) / 6), q = lint(z.s0, z.s1, (f, s) => stroomD(z, s) - b(s), (f, s) => stroomD(z, s) + b(s), 0.07, m, { uvS: 7, stap: 1.5, uvB: 1 }); q.receiveShadow = true; q.renderOrder = 1; return m; });
    // het lijf: één lap stof over veertig hoepels, elke tel opnieuw gelegd
    const N = 42, K = 9, LIJF = DANS.lijf, vel = doek(128, 128, (g, w, h) => { g.fillStyle = '#d8242a'; g.fillRect(0, 0, w, h); for (let r = 5; r >= -1; r--) for (let i = -1; i < 5; i++) { const x = i * 32 + (r & 1 ? 16 : 0), y = r * 26; g.fillStyle = '#ffc93a'; g.beginPath(); g.arc(x, y + 14, 17, 0, PI); g.fill(); g.fillStyle = r & 1 ? '#e8342e' : '#c81820'; g.beginPath(); g.arc(x, y + 10, 16, 0, PI); g.fill(); } }), pos = new Float32Array(N * K * 3), nor = new Float32Array(N * K * 3), uv = new Float32Array(N * K * 2), idx = [];
    for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { uv[(i * K + k) * 2] = k / (K - 1) * 3; uv[(i * K + k) * 2 + 1] = i * 0.42; if (i < N - 1 && k < K - 1) { const a = i * K + k, b = a + K; idx.push(a, b, a + 1, b, b + 1, a + 1); } }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); lg.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); lg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); lg.setIndex(idx); const lijf = new THREE.Mesh(lg, new THREE.MeshLambertMaterial({ map: vel, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: vel, emissiveIntensity: nacht ? 0.35 : 0.16 }));
    // de kam op zijn rug en de franjes onderaan: gouden punten
    const kp = new Float32Array(N * 3 * 3), kg = new THREE.BufferGeometry(), kn = new Float32Array(N * 3 * 3), ki = []; for (let i = 0; i < N - 1; i++) { ki.push(i * 3, i * 3 + 3, i * 3 + 1); } kg.setAttribute('position', new THREE.BufferAttribute(kp, 3)); kg.setAttribute('normal', new THREE.BufferAttribute(kn, 3)); kg.setIndex(ki); const kam = new THREE.Mesh(kg, new THREE.MeshLambertMaterial({ color: 0xffc22a, side: THREE.DoubleSide, emissive: 0x6a4204 }));
    const fp = new Float32Array(N * 2 * 3 * 3), fg = new THREE.BufferGeometry(), fn = new Float32Array(N * 2 * 3 * 3); for (let i = 0; i < fn.length; i += 3) fn[i + 1] = 1; for (let i = 0; i < kn.length; i += 3) kn[i + 1] = 1; fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); fg.setAttribute('normal', new THREE.BufferAttribute(fn, 3)); const franje = new THREE.Mesh(fg, new THREE.MeshLambertMaterial({ color: 0xffd24a, side: THREE.DoubleSide, emissive: 0x6a4a0a }));
    for (const m of [lijf, kam, franje]) { m.frustumCulled = false; m.visible = false; scene.add(m); } lijf.castShadow = true;
    const dm = licht(nacht ? 0x3a2a18 : 0x1a1008), los = (d, v) => { const m = new THREE.Mesh(lijm(dansdraak(THREE, M, d, v)), dm); m.castShadow = true; m.frustumCulled = false; m.visible = false; m.rotation.order = 'YXZ'; scene.add(m); return m; }, kop = los('kop'), staart = los('staart'), parel = [los('parel', 0), los('parel', 1)], ND = 6, dansers = [0, 1].map((v) => inst(lijm(dansdraak(THREE, M, 'danser', v)), dm, ND)); for (const m of dansers) { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < ND; i++) m.setMatrixAt(i, NUL); }
    const pt = Array.from({ length: N }, () => ({ x: 0, y: 0, z: 0, gx: 0, gy: 0, gz: 0, th: 0, sl: 0, op: 0 })), alles = [lijf, kam, franje, kop, staart, ...parel, ...dansers]; let st = 0, feest = 9;
    // plek op de draak: s langs de baan. Na het einde van de dans stijgt hij op, over de rand heen
    const leg = (z, s, u, t, q) => { P.at(clamp(s, 1, P.len - 2), F); const op = ss((s - z.s1 - 3) / 62), kant = Math.sign(z.a) || 1, d = stroomD(z, clamp(s, z.s0, z.s1)) * (1 - op) + op * kant * 9 + Math.sin(t * 3.1 - u * 9) * 0.22, c = Math.cos(F.th), sn = Math.sin(F.th); q.gx = F.x + c * d; q.gz = F.z + sn * d; q.gy = F.y + bankY(F, d) + op * (15 + 5 * Math.sin(s / 13)); q.x = q.gx; q.z = q.gz; q.y = q.gy + 2.75 + Math.sin(t * 6.2 - u * 11) * 0.42; q.th = F.th; q.sl = F.sl; q.op = op; return q; };
    tikken.push((R, t, dt) => {
      const pl = R.player, z = pl.path === 0 ? W.dansen.find((q) => pl.s > q.s0 - 330 && pl.s < q.s1 + 90) : null; for (const m of alles) m.visible = !!z; W.dansen.forEach((q, i) => { const m = lopers[i], wil = q.in && q === z && pl.s < q.s1 ? 0.62 + 0.14 * Math.sin(t * 7) : nacht ? 0.4 : 0.14; m.emissiveIntensity += (wil - m.emissiveIntensity) * Math.min(1, dt * 9); }); if (!z) return;
      const s0 = Math.max(z.s0 + 5, pl.s + DANS.voor); for (let i = 0; i < N; i++) leg(z, s0 + i / (N - 1) * LIJF, i / (N - 1), t, pt[i]);
      for (let i = 0; i < N; i++) {
        const q = pt[i], a = pt[Math.max(0, i - 1)], b = pt[Math.min(N - 1, i + 1)], c = Math.cos(q.th), sn = Math.sin(q.th), u = i / (N - 1), r = 0.78 * (0.62 + 0.38 * Math.min(1, u * 5)) * (1 + 0.04 * Math.sin(u * 60)), j = i * K; void a; void b;
        for (let k = 0; k < K; k++) { const h = -1.95 + k / (K - 1) * 3.9, x = Math.sin(h), y = Math.cos(h), n = (j + k) * 3; nor[n] = c * x; nor[n + 1] = y; nor[n + 2] = sn * x; pos[n] = q.x + c * x * r; pos[n + 1] = q.y + y * r * 0.92; pos[n + 2] = q.z + sn * x * r; }
        const n = i * 9, hoog = q.y + r * 0.9; kp[n] = q.x; kp[n + 1] = hoog - 0.05; kp[n + 2] = q.z; const v = pt[Math.min(N - 1, i + 1)]; kp[n + 3] = (q.x + v.x) / 2 - Math.sin(q.th) * 0.25; kp[n + 4] = hoog + 0.52; kp[n + 5] = (q.z + v.z) / 2 + Math.cos(q.th) * 0.25; kp[n + 6] = v.x; kp[n + 7] = v.y + r * 0.85; kp[n + 8] = v.z;
        for (const s of [0, 1]) { const m = (i * 2 + s) * 9, k = s ? 1 : -1, x = Math.sin(1.95) * r * k, y = Math.cos(1.95) * r * 0.92; fp[m] = q.x + c * x; fp[m + 1] = q.y + y; fp[m + 2] = q.z + sn * x; fp[m + 3] = v.x + c * x; fp[m + 4] = v.y + y; fp[m + 5] = v.z + sn * x; fp[m + 6] = (q.x + v.x) / 2 + c * x * 1.08; fp[m + 7] = (q.y + v.y) / 2 + y - 0.5; fp[m + 8] = (q.z + v.z) / 2 + sn * x * 1.08; }
      }
      for (const g of [lg, kg, fg]) { g.attributes.position.needsUpdate = true; } lg.attributes.normal.needsUpdate = true;
      const eind = pt[N - 1], voor = pt[N - 4], hv = Math.atan2(eind.y - voor.y, Math.hypot(eind.x - voor.x, eind.z - voor.z)), hh = Math.atan2(-(eind.z - voor.z), eind.x - voor.x); kop.position.set(eind.x, eind.y + 0.18, eind.z); kop.rotation.set(Math.sin(t * 3.3) * 0.2, hh + Math.sin(t * 2.1) * 0.42, hv * 0.7 + Math.sin(t * 5) * 0.16); kop.scale.setScalar(1.22);
      const eerst = pt[0], na = pt[3]; staart.position.set(eerst.x, eerst.y, eerst.z); staart.rotation.set(0, Math.atan2(-(na.z - eerst.z), na.x - eerst.x) + Math.sin(t * 8) * 0.38, Math.sin(t * 6.2) * 0.2); staart.scale.setScalar(0.92);
      // de dansers rennen eronder; is hij opgestegen, dan bengelen ze aan hun stok
      for (let i = 0; i < ND; i++) { const q = pt[Math.round((i + 0.45) / ND * (N - 1))], f = t * 3.6 + i * 0.5, b = Math.floor(f) & 1, op = q.op; V2.set(q.gx, q.gy + (op > 0.02 ? 0 : 0) + Math.abs(Math.sin(f * PI)) * 0.14 * (1 - op), q.gz); if (op > 0.01) V2.y = q.y - 2.72; E.set(op * Math.sin(t * 5 + i) * 0.6, -q.th + PI / 2, -Math.atan(q.sl) * (1 - op) + op * (0.5 + 0.3 * Math.sin(t * 6 + i))); Q.setFromEuler(E); M4.compose(V2, Q, S3.setScalar(1.12)); dansers[b].setMatrixAt(i, M4); dansers[1 - b].setMatrixAt(i, NUL); }
      for (const m of dansers) m.instanceMatrix.needsUpdate = true;
      leg(z, s0 + LIJF + 5.2, 1, t, V1.q || (V1.q = {})); { const q = V1.q, f = t * 3.6, b = Math.floor(f) & 1, op = ss((s0 + LIJF - z.s1 + 12) / 14); parel.forEach((m, i) => { m.visible = i === b && op < 0.98; m.position.set(q.gx, F.y + bankY(F, 0) + Math.abs(Math.sin(f * PI)) * 0.2, q.gz); if (op > 0) { P.at(clamp(z.s1 + 4, 1, P.len - 2), F); const d = (Math.sign(z.a) || 1) * -5.4; m.position.lerp(V2.set(F.x + Math.cos(F.th) * d, F.y + bankY(F, d) + Math.abs(Math.sin(f * PI)) * 0.5, F.z + Math.sin(F.th) * d), op); } m.rotation.set(0, -q.th + PI / 2 + Math.sin(t * 2.2) * 0.4, 0); m.scale.setScalar(1.12); }); }
      // snippers: een paar zolang je in zijn spoor zit, een hele regen als de dans lukt
      for (const e of pl.evB || pl.ev) if (e === 'drakendans') feest = 0; feest += dt; if ((st += dt) > 0.045 && (z.in && pl.s < z.s1 || feest < 1.2)) { st = 0; P.at(clamp(pl.s + 9, 1, P.len - 2), F); const [fx, fz] = vooruit(pl.v * 0.9), kl = [0xffd23a, 0xff3a3a, 0xffffff, 0xff9a2a]; for (let i = 0; i < (feest < 1.2 ? 6 : 1); i++) { const k = Math.random() < 0.5 ? -1 : 1, d = pl.d + k * (1.8 + Math.random() * 4); glow(F.x + Math.cos(F.th) * d, F.y + 3 + Math.random() * 3 + Math.max(0, pl.h), F.z + Math.sin(F.th) * d, fx + rnd(2), 1 + rnd(1.5), fz + rnd(2), 1.1, 0.2, 0.2, kl[Math.random() * 4 | 0], 1, 5, 4); } }
    });
  }

  // =============================================================================================== rotjes
  if (W.rotjes) {
    const mt = doek(128, 128, (g, w, h) => { g.fillStyle = '#7a1216'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffc93a'; g.fillRect(0, 0, 7, h); g.fillRect(w - 7, 0, 7, h); g.fillStyle = '#9a1a1e'; for (let y = 0; y < 128; y += 32) g.fillRect(8, y, w - 16, 16); }), mm = new THREE.MeshLambertMaterial({ map: mt, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -5 });
    const l = []; for (const z of W.rotjes) { lint(z.s0 - 0.6, z.s1 + 0.6, () => z.d - z.hw, () => z.d + z.hw, 0.06, mm, { uvS: 4, stap: 1.5, uvB: 1 }).receiveShadow = true; for (let s = z.s0; s < z.s1; s += 0.62) for (let i = 0; i < 6; i++) l.push({ z, k: Math.floor((s - z.s0) / ROTJE.om) + 1, s: s + (i % 2) * 0.2, d: z.d + (i - 2.5) / 3 * (z.hw - 0.24) }); }
    const rol5 = (R, L, x, y) => new THREE.CylinderGeometry(R, R, L, 5, 1, true).rotateZ(PI / 2 - 0.2).translate(x, y, 0), rg = lijm([[rol5(0.09, 0.42, 0, 0), 0xf03a30], [rol5(0.094, 0.07, 0.17, 0.034), 0xffd23a], [new THREE.CircleGeometry(0.09, 5).rotateY(PI / 2).rotateZ(0.2).translate(0.206, 0.042, 0), 0xfff4d0]]), rm = inst(rg, licht(0x4a0c0a), l.length, false), zet1 = (q, i, vol) => { if (!vol) { rm.setMatrixAt(i, NUL); return; } plek(q.s, q.d, 0.15); E.set(Math.atan(F.bk || 0), -F.th + (gok(i) - 0.5) * 0.7 + (i % 2 ? 0 : PI), 0); Q.setFromEuler(E); rm.setMatrixAt(i, M4.compose(P3, Q, S3.setScalar(1))); }; l.forEach((q, i) => { q.vol = true; zet1(q, i, true); }); rm.instanceMatrix.needsUpdate = true; let vorig = null;
    tikken.push((R, t, dt) => {
      const pl = R.player, dichtbij = pl.path === 0 && W.rotjes.some((z) => pl.s > z.s0 - 260 && pl.s < z.s1 + 40); rm.visible = dichtbij; if (!dichtbij) return; let anders = false, knal = null; for (let i = 0; i < l.length; i++) { const q = l[i], op = q.z.raak && (q.z.raak[q.k] != null || q.z.raak[q.k - 1] != null && q.k % 1 === 0 && false); if (q.vol === !!op) { q.vol = !op; zet1(q, i, q.vol); anders = true; } } if (anders) rm.instanceMatrix.needsUpdate = true;
      for (const e of pl.evB || pl.ev) if (e === 'rotje' || e === 'rotjesvol') knal = e; if (!knal || !(dt > 0) || vorig === pl.roN && knal === 'rotje') return; vorig = pl.roN; plek(clamp(pl.s, 1, P.len - 2), pl.d, 0.35); const [fx, fz] = vooruit(pl.v * 0.9), c = Math.cos(F.th), s = Math.sin(F.th), vol = knal === 'rotjesvol';
      for (let i = 0; i < (vol ? 36 : 9); i++) { const k = i % 2 ? 1 : -1, a = 2 + Math.random() * (vol ? 9 : 6); glow(P3.x + c * k * 0.8, P3.y, P3.z + s * k * 0.8, fx + c * k * a, 2 + Math.random() * (vol ? 9 : 6), fz + s * k * a, 0.6 + Math.random() * 0.4, 0.17, 0.15, [0xff3a30, 0xffd23a, 0xff6a5a][i % 3], 1, 5, 9); }
      for (let i = 0; i < 4; i++) { const k = i % 2 ? 1 : -1; glow(P3.x + c * k * 1.1, P3.y, P3.z + s * k * 1.1, fx + c * k * 5, 2 + Math.random() * 3, fz + s * k * 5, 0.24, 0.12, 0.04, 0xfff0b0, 1, 1, 10, 0.05); glow(P3.x + c * k, P3.y, P3.z + s * k, fx * 0.94 + c * k * 3, 1.4, fz * 0.94 + s * k * 3, 0.45, 0.4, 1.4, 0xf0e4dc, 0.4, 4, -1); }
    });
  }

  // =============================================================================================== de klank van de gong
  if (gongs) {
    const rg = new THREE.TorusGeometry(1, 0.062, 6, 56), l = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: 0xffbe1e, transparent: true, opacity: 0, depthWrite: false, fog: false })); m.visible = false; m.frustumCulled = false; m.rotation.order = 'YXZ'; m.renderOrder = 3; scene.add(m); return m; }); let klok = 9, s0 = 0, d0 = 0;
    tikken.push((R, t, dt) => {
      const pl = R.player; for (const e of pl.evB || pl.ev) if (e === 'gong' && dt > 0) { klok = 0; s0 = pl.s; d0 = pl.d; } klok += dt;
      l.forEach((m, i) => { const u = (klok - i * 0.13) / 1.05; m.visible = u > 0 && u < 1 && pl.path === 0; if (!m.visible) return; const s = Math.min(P.len - 2, s0 + 6 + u * (GONG.ver + 24)); plek(s, d0 * (1 - u), 2.2 + u * 2.4); m.position.copy(P3); m.rotation.set(-Math.atan(F.sl), -F.th, 0); m.scale.setScalar(1.4 + 7.4 * ss(u * 1.3)); m.material.opacity = 0.96 * (1 - u * u) * Math.min(1, u * 8); });
    });
  }

  // =============================================================================================== de webben
  if (W.webben) {
    const RS = WEB.len / 2 + 0.55, RD = 7.4, NS = 16, NR = 7, d = [], druppel = [], punt = (h, r, zak = 0) => [Math.cos(h) * RD * r, -zak, Math.sin(h) * RS * r], buis = (p, r, n = 2) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q))), n, r, 4); g.deleteAttribute('uv'); return g; };
    for (let i = 0; i < NS; i++) { const h = i / NS * 2 * PI + 0.05; d.push([buis([punt(h, 0.02), punt(h, 0.5), punt(h, 1.02)], 0.05, 8), 0xf4fdff]); for (let k = 1; k <= NR; k++) { const r = k / NR * 0.98, h2 = h + 2 * PI / NS, hm = h + PI / NS; d.push([buis([punt(h, r), punt(hm, r * 0.95), punt(h2, r)], k === NR ? 0.055 : 0.036, 4), k % 2 ? 0xd8f6ff : 0xffffff]); if ((i + k) % 2) druppel.push(punt(h, r)); } }
    const geo = lijm(d), dg = (() => { const g = new THREE.IcosahedronGeometry(0.11, 0), l = druppel.map(([x, y, z], i) => { const q = g.clone(); q.scale(0.8 + gok(i) * 0.8, 0.8 + gok(i) * 0.8, 0.8 + gok(i) * 0.8); q.translate(x, y - 0.08, z); return [q, i % 3 ? 0x9af4ff : 0xffffff]; }); return lijm(l); })();
    const webmat = (kleur, u) => { const m = new THREE.MeshBasicMaterial({ vertexColors: true, color: kleur }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uBij; uniform vec2 uTril;').replace('#include <begin_vertex>', `#include <begin_vertex>
          vec2 wq = position.xz / vec2(${RD.toFixed(2)}, ${RS.toFixed(2)}); float wr = clamp(1.0 - dot(wq, wq), 0.0, 1.0), wd = distance(position.xz, uBij.xy); transformed.y -= uBij.z * wr * uBij.w / (1.0 + wd * wd * 0.085); transformed.y += uTril.x * wr * sin(uTril.y - length(wq) * 5.0);`); }; m.customProgramCacheKey = () => 'web13'; return m; };
    // het reuzengras waar ze aan vastzitten. Voet diep in de kloof, top boven je hoofd
    const halm = []; { const p = [[0, -31, 0, 0.9], [0.5, -20, 0.3, 0.76], [0.2, -9, 0, 0.62], [-0.2, 0, 0, 0.5], [0.5, 6.4, 0.2, 0.34], [2.4, 11.6, 0.8, 0.12]]; halm.push(...V.slurf(p, [0x1c5a3a, 0x24704a, 0x2f8a52, 0x46a85a, 0x7ac84a])); const blad = (y, L, a, k) => { const n = 9, q = new THREE.PlaneGeometry(1, 1, 2, n), o = q.attributes.position; for (let i = 0; i < o.count; i++) { const u = o.getY(i) + 0.5, w = o.getX(i) * 2, b = 1.15 * Math.sin(Math.min(1, u * 1.25 + 0.12) * PI * 0.62) * (1 - u * u * 0.98), h = u * L; o.setXYZ(i, Math.cos(a) * (h * 0.72) - Math.sin(a) * w * b, y + h * 0.62 - h * h * 0.034 - Math.abs(w) * -0.16, Math.sin(a) * (h * 0.72) + Math.cos(a) * w * b); } q.computeVertexNormals(); return [q, k]; }; halm.push(blad(-14, 17, 0.4, 0x2f8a52), blad(-6, 15, -0.7, 0x46a85a), blad(1.5, 10, 0.2, 0x6ac04a)); }
    const lijst = []; for (const q of W.webben) for (let i = 0; i < q.n; i++) lijst.push({ q, i, s: q.s0 + i * (WEB.len + WEB.vlucht) + WEB.len / 2, tril: 9 }); const gm = inst(lijm(halm), licht(nacht ? 0x103028 : 0x0c2a20, { side: THREE.DoubleSide }), lijst.length * 4), kabels = []; let nr = 0;
    for (const w of lijst) {
      const u = { uBij: { value: new THREE.Vector4(0, 0, 0, 1) }, uTril: { value: new THREE.Vector2(0, 0) } }, m = new THREE.Mesh(geo, webmat(0xf0fbff, u)), n = new THREE.Mesh(dg, webmat(0xffffff, u)); m.add(n); plek(w.s, 0, 0); m.position.copy(P3); m.rotation.order = 'YXZ'; m.rotation.set(-Math.atan(F.sl), -F.th, 0); m.frustumCulled = n.frustumCulled = false; scene.add(m); m.updateMatrixWorld(); w.m = m; w.u = u;
      for (const [k, v] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { plek(w.s + v * 6.4, k * (10.4 + gok(nr) * 1.2), 0); Q.setFromEuler(E.set(0, -F.th + (k > 0 ? 0 : PI) + (gok(nr, 1) - 0.5) * 0.9, 0)); gm.setMatrixAt(nr, M4.compose(P3, Q, S3.set(1, 0.94 + gok(nr, 2) * 0.16, 1))); nr++; const top = P3.clone(); for (const [h, y] of [[Math.atan2(-v, k * 0.62), 3.2], [Math.atan2(-v * 0.35, k), 0.9]]) { V1.set(...punt(h, 1.0)).applyMatrix4(m.matrixWorld); const b = top.clone(); b.y += y; const mid = V1.clone().lerp(b, 0.5); mid.y -= 0.35; kabels.push([buis([[V1.x, V1.y, V1.z], [mid.x, mid.y, mid.z], [b.x, b.y, b.z]], 0.05, 5), 0xf0fbff]); } }
    }
    gm.instanceMatrix.needsUpdate = true; { const O = kabels[0][0].attributes.position, ox = O.getX(0), oy = O.getY(0), oz = O.getZ(0); for (const [g] of kabels) g.translate(-ox, -oy, -oz); const m = new THREE.Mesh(lijm(kabels), new THREE.MeshBasicMaterial({ vertexColors: true })); m.position.set(ox, oy, oz); m.frustumCulled = false; scene.add(m); }
    // de gouden ring op het diepste punt: hij krimpt naar je toe, en wordt goud als je moet tikken
    const rm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, fog: false }), ring = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.15, 8, 40), rm), rb = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.07, 6, 40), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.8, fog: false })), A = {}, per = WEB.len + WEB.vlucht; for (const m of [ring, rb]) { m.rotation.order = 'YXZ'; m.visible = false; m.renderOrder = 3; scene.add(m); } let knal = 0, knalK = 0, in0 = null;
    tikken.push((R, t, dt) => {
      const pl = R.player; knal = Math.max(0, knal - dt * 2.2); let schot = false; for (const e of pl.evB || pl.ev) { if (/^los\d$/.test(e)) { knal = 1; knalK = +e[3]; } if (e === 'webschot') schot = true; }
      const q = pl.path === 0 ? W.webben.find((z) => pl.s > z.s0 - 90 && pl.s < z.s1 + 30) : null, op = q && pl.rail === q && pl.wb ? webOp(q, pl.s, A) : null, nu = op && op.in ? lijst.find((w) => w.q === q && w.i === op.i) : null; if (in0 && in0 !== nu) in0.tril = 0; in0 = nu;
      for (const w of lijst) { const x = w.s - pl.s; w.m.visible = pl.path === 0 && x < 420 && x > -40; if (!w.m.visible) continue; w.tril += dt; const u = w.u; if (w === nu) { const a = -(pl.s - w.s), z = a / RS, wr = Math.max(0.06, 1 - z * z); u.uBij.value.set(0, a, op.zak, 1 / wr); u.uTril.value.set(0, 0); } else { u.uBij.value.z = 0; const na = w.tril; u.uTril.value.set(na < 3 ? 1.1 * Math.exp(-na * 1.9) : 0.05, na < 3 ? na * 24 : t * 2 + w.i); } }
      if (schot && nu && dt > 0) { plek(pl.s, pl.d, pl.h + 0.4); const [fx, fz] = vooruit(pl.v * 0.8); for (let i = 0; i < 22; i++) { const h = i / 22 * 2 * PI, v = 4 + Math.random() * 5; glow(P3.x + Math.cos(h) * 1.6, P3.y, P3.z + Math.sin(h) * 1.6, fx + Math.cos(h) * v, 4 + Math.random() * 7, fz + Math.sin(h) * v, 0.6, 0.15, 0.05, i % 3 ? 0x9af4ff : 0xffffff, 1, 1, 12, 0.05); } }
      ring.visible = rb.visible = false; if (!q) return; const x = pl.s - q.s0, i = x < 0 ? 0 : Math.min(q.n - 1, Math.floor(x / per)), los = pl.wb && pl.wb.i === i && pl.wb.los != null; let j = i; if (los || x - i * per > WEB.len) j = i + 1; const vrij = !(los && knal > 0); if (!vrij) j = i; if (j >= q.n) return;
      const S = q.s0 + j * per + WEB.len / 2, over = S - pl.s, v = Math.max(12, pl.v), dicht = vrij && pl.wb && pl.wb.i === j && Math.abs(over) / v < 0.17, sc = vrij ? 1 + Math.max(0, over) * 0.05 : 1 + (1 - knal) * 1.6; if (over < -7 || over > 120) return; plek(S, 0, -WEB.diep + 1.0);
      rm.color.setHex(vrij ? (dicht ? 0xffd23a : 0xffffff) : [0x9aa4b0, 0xffffff, 0xffd23a][knalK]); rm.opacity = vrij ? 0.95 : knal; ring.visible = true; ring.position.copy(P3); ring.rotation.set(-0.5, -F.th, 0); ring.scale.setScalar(vrij ? (dicht ? 1.15 : 1) : sc); if (vrij && over > 0) { rb.visible = true; rb.position.copy(ring.position); rb.rotation.copy(ring.rotation); rb.scale.setScalar(sc); }
    });
  }

  // plakdraden op de weg: een klein web dat plat ligt
  const plak = (W.hopen || []).filter((z) => z.soort === 'plak'); if (plak.length) {
    const pt = doek(256, 256, (g, w) => { g.clearRect(0, 0, w, w); g.translate(w / 2, w / 2); const z = g.createRadialGradient(0, 0, 10, 0, 0, w / 2); z.addColorStop(0, 'rgba(190,240,255,0.55)'); z.addColorStop(1, 'rgba(190,240,255,0.12)'); g.fillStyle = z; g.beginPath(); for (let i = 0; i <= 14; i++) { const h = i / 14 * 2 * PI, r = 122 - (i % 2) * 16; g[i ? 'lineTo' : 'moveTo'](Math.cos(h) * r, Math.sin(h) * r); } g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.lineCap = 'round'; for (let i = 0; i < 14; i++) { const h = i / 14 * 2 * PI, r = 124 - (i % 2) * 16; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(h) * r, Math.sin(h) * r); g.stroke(); } g.lineWidth = 3.6; for (let k = 1; k <= 6; k++) { g.beginPath(); for (let i = 0; i <= 14; i++) { const h = i / 14 * 2 * PI, r = (124 - (i % 2) * 16) * k / 6.3, hm = h - PI / 14; if (!i) g.moveTo(Math.cos(h) * r, Math.sin(h) * r); else g.quadraticCurveTo(Math.cos(hm) * r * 0.84, Math.sin(hm) * r * 0.84, Math.cos(h) * r, Math.sin(h) * r); } g.stroke(); } }), pm = new THREE.MeshBasicMaterial({ map: pt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
    for (const z of plak) lint(z.s0 - 0.8, z.s1 + 0.8, () => z.d - z.hw - 0.4, () => z.d + z.hw + 0.4, 0.09, pm, { uvS: z.s1 - z.s0 + 1.6, uvB: 1 }).geometry.attributes.uv.array.forEach((v, i, a) => { if (i % 2) a[i] = v - (z.s0 - 0.8) / (z.s1 - z.s0 + 1.6); });
  }

  // =============================================================================================== de paardenbloem waar je aan hangt
  if (pluizen) {
    const m = new THREE.Mesh(M.pluis(), licht(0x6a7488)); m.castShadow = true; m.visible = false; m.rotation.order = 'YXZ'; scene.add(m); let vast = false, los = 9;
    tikken.push((R, t, dt) => { const pl = R.player; for (const e of pl.evB || pl.ev) if (e === 'hoos') { vast = true; los = 0; } if (vast && !pl.air && los > 0.2) vast = false; los += dt; const o = rijder && rijder(pl.id); m.visible = !!o && o.root.visible && (vast || los < 0.01); if (!m.visible) return; if (m.parent !== o.root) o.root.add(m); m.position.set(0, 0.98, 0.05); m.scale.setScalar(0.62 * Math.min(1, 0.3 + los * 5)); m.rotation.set(-0.12 + Math.sin(t * 3) * 0.1, t * 0.8, Math.sin(t * 2.3) * 0.12); });
  }

  // =============================================================================================== visjes van licht
  if (vissen) {
    const N = SCHOOL, l = [0, 1, 2].map((v) => inst(M.gloeivis(v), licht(0x5a5a7a), Math.ceil(N / 3), false)), k = Array(N).fill(0); for (const m of l) { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < m.count; i++) m.setMatrixAt(i, NUL); } let school = 9, st = 0;
    tikken.push((R, t, dt) => {
      const pl = R.player; for (const e of pl.evB || pl.ev) if (e === 'school') school = 0; school += dt; const n = school < 3 ? N : (pl.glN || 0) % N, pad = W.paths[pl.path], samen = school < 3 ? ss(school * 2) * ss((3 - school) * 3) : 0; let zien = false;
      for (let i = 0; i < N; i++) {
        k[i] += ((i < n ? 1 : 0) - k[i]) * Math.min(1, dt * 7); const m = l[i % 3], j = i / 3 | 0; if (k[i] < 0.03 || pl.mode !== 'race') { m.setMatrixAt(j, NUL); continue; } zien = true; const kant = i % 2 ? 1 : -1, rij = i >> 1, a = t * 5 + i * 0.63, x = kant * (1.55 + rij * 0.3) * (1 - samen) + samen * Math.cos(a) * 2.3, y = (0.55 + 0.35 * Math.sin(t * 3.1 + i)) * (1 - samen) + samen * (1.3 + Math.sin(a) * 1.7), z = (2.5 - rij * 0.85) * (1 - samen) + samen * (3.4 + (i % 3) * 0.7);
        pad.at(clamp(pl.s + z, 1, pad.len - 2), F); const d = pl.d + x; P3.set(F.x + Math.cos(F.th) * d, F.y + bankY(F, d) + Math.max(0, pl.h) + y, F.z + Math.sin(F.th) * d); E.set(0, -F.th + PI / 2 + Math.sin(t * 15 + i * 1.9) * 0.28, -Math.atan(F.sl)); Q.setFromEuler(E); m.setMatrixAt(j, M4.compose(P3, Q, S3.setScalar(0.62 * k[i])));
        if (samen > 0.2 && dt > 0 && Math.random() < dt * 9) glow(P3.x, P3.y, P3.z, Math.sin(F.th) * pl.v * 0.8, 0, -Math.cos(F.th) * pl.v * 0.8, 0.35, 0.22, 0.05, [0x7af0ff, 0xffb0f0, 0xfff0a0][i % 3], 1, 0, 0);
      }
      for (const m of l) { m.visible = zien; m.instanceMatrix.needsUpdate = true; } void st;
      if ((W.t || 0) - (pl.glT ?? -9) < 0.05 && dt > 0) { pad.at(clamp(pl.s + 1, 1, pad.len - 2), F); const [fx, fz] = vooruit(pl.v * 0.85); for (let i = 0; i < 6; i++) glow(F.x + Math.cos(F.th) * pl.d, F.y + pl.h + 1, F.z + Math.sin(F.th) * pl.d, fx + rnd(4), 1 + rnd(3), fz + rnd(4), 0.4, 0.13, 0.04, i % 2 ? 0x9af4ff : 0xffc0f4, 1, 1, 5, 0.05); }
    });
  }
  return (R, t, dt) => { for (const f of tikken) f(R, t, dt); };
}
