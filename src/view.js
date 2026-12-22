// Beeld: grijs prototype. Blokjes, baan in pistekleur, geen mooie graphics.
import * as THREE from 'three';
import { DS, bankY, bankYi } from './track.js';
import { buildProps, makeFlame, tickFlame, makeSparks, tickSparks } from './props.js';
import { T } from './tune.js';

const BAND = [0x2f7de1, 0xe5352b, 0x16181d];
const SURF_A = [0xdde8f6, 0xf4dfdc, 0xc6cad1];
const SURF_B = [0xcfdcee, 0xe9cfcb, 0xb7bcc5];
const WALL = 0x9aa5b3, SNOW = 0xeef2f6, SKY = 0xcfe0ee, WARN = 0xffc928, DROP = 0x5f6e83, RAIL = 0x6b4a2b;
const F = {}, G = {};
const col = new THREE.Color();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

class Quads {
  constructor() { this.p = []; this.c = []; }
  quad(a, b, c, d, hex) { // a,b = links/rechts dichtbij; c,d = links/rechts verder
    col.setHex(hex);
    for (const v of [a, b, c, b, d, c]) { this.p.push(v[0], v[1], v[2]); this.c.push(col.r, col.g, col.b); }
  }
  mesh(mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeVertexNormals();
    return new THREE.Mesh(g, mat);
  }
}

// wereldpunt op pad P bij sample i, offset d, hoogte h
function pt(P, i, d, h = 0) { return [P.x[i] + Math.cos(P.th[i]) * d, P.y[i] + h + bankYi(P, i, d), P.z[i] + Math.sin(P.th[i]) * d]; }   // met de schuinte van een kombocht

function label(text, bg, fg = '#fff') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160;
  const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, 512, 160);
  x.strokeStyle = '#fff'; x.lineWidth = 10; x.strokeRect(5, 5, 502, 150);
  x.fillStyle = fg; x.font = '900 84px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, 256, 86, 468);   // een lange tekst wordt smaller gezet in plaats van afgesneden
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map: t });
}

export function createView(canvas, W) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(SKY);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(SKY, 90, 420);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8fa3b8, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(-0.5, 1, 0.3); scene.add(sun);
  const camera = new THREE.PerspectiveCamera(62, 1, 0.3, 700);
  const lam = new THREE.MeshLambertMaterial({ vertexColors: true });
  const flat = (hex) => new THREE.MeshLambertMaterial({ color: hex });

  // ---- afstand tussen paden rond de splitsing: daar mag de sneeuwrand niet over de andere baan vallen
  const isleMain = [], isleShort = [];
  for (let i = W.iA; i <= W.iB; i++) isleMain.push(pt(W.main, i, i === W.iB ? W.main.wlP[i] : W.main.wl[i]));
  for (let i = 0; i < W.short.n; i++) isleShort.push(pt(W.short, i, W.short.wr[i]));
  const gapTo = (pts, p) => { let m = 1e9; for (const q of pts) { const d = Math.hypot(p[0] - q[0], p[2] - q[2]); if (d < m) m = d; } return m; };
  const APRON = 42, RISE = 0.17;
  const apronW = [new Float32Array(W.main.n * 2).fill(APRON), new Float32Array(W.short.n * 2).fill(APRON)];
  for (let i = W.iA; i < W.iB; i++) apronW[0][i * 2] = clamp(gapTo(isleShort, pt(W.main, i, W.main.wl[i])) / 2 - 0.8, 0, APRON);
  for (let i = 0; i < W.short.n; i++) apronW[1][i * 2 + 1] = clamp(gapTo(isleMain, pt(W.short, i, W.short.wr[i])) / 2 - 0.8, 0, APRON);

  // ---- baan, wallen en sneeuwrand
  const gapAt = (pi, i) => (W.gaps || []).some((g) => g.path === pi && i * DS >= g.s0 - 0.1 && (i + 1) * DS <= g.s1 + 0.1);   // hier is de piste weg: het ravijn
  W.paths.forEach((P, pi) => {
    const q = new Quads();
    for (let i = 0; i < P.n - 1; i++) {
      if (gapAt(pi, i)) continue;
      const j = i + 1, c = P.col[i];
      const l0 = P.wl[i], l1 = P.wlP[j], r0 = P.wr[i], r1 = P.wrP[j], b = 1.1;
      const surf = (Math.floor(i / 4) % 2 ? SURF_A : SURF_B)[c];
      const eL = P.eL[i], eR = P.eR[i];   // 0 wal, 1 open afgrond, 2 leuning boven afgrond
      q.quad(pt(P, i, l0, 0.02), pt(P, i, l0 + b, 0.02), pt(P, j, l1, 0.02), pt(P, j, l1 + b, 0.02), eL === 1 ? WARN : BAND[c]);
      q.quad(pt(P, i, l0 + b), pt(P, i, r0 - b), pt(P, j, l1 + b), pt(P, j, r1 - b), surf);
      q.quad(pt(P, i, r0 - b, 0.02), pt(P, i, r0, 0.02), pt(P, j, r1 - b, 0.02), pt(P, j, r1, 0.02), eR === 1 ? WARN : BAND[c]);
      // wal (schuin) + sneeuwrand die oploopt
      const aL0 = apronW[pi][i * 2], aL1 = pi === 0 && j === W.iA ? aL0 : pi === 0 && j === W.iB ? 0 : apronW[pi][j * 2], aR0 = apronW[pi][i * 2 + 1], aR1 = apronW[pi][j * 2 + 1];
      if (eL !== 1) q.quad(pt(P, i, l0 - 0.8, 1.1), pt(P, i, l0), pt(P, j, l1 - 0.8, 1.1), pt(P, j, l1), eL ? RAIL : WALL);
      if (eR !== 1) q.quad(pt(P, i, r0), pt(P, i, r0 + 0.8, 1.1), pt(P, j, r1), pt(P, j, r1 + 0.8, 1.1), eR ? RAIL : WALL);
      // afgrond: steile helling naar beneden in plaats van een sneeuwrand
      if (eL) { const o = eL === 1 ? 0 : 0.8, h = eL === 1 ? 0 : 1.1; q.quad(pt(P, i, l0 - o - 22, -34), pt(P, i, l0 - o, h), pt(P, j, l1 - o - 22, -34), pt(P, j, l1 - o, h), DROP); }
      if (eR) { const o = eR === 1 ? 0 : 0.8, h = eR === 1 ? 0 : 1.1; q.quad(pt(P, i, r0 + o, h), pt(P, i, r0 + o + 22, -34), pt(P, j, r1 + o, h), pt(P, j, r1 + o + 22, -34), DROP); }
      if (!eL && (aL0 > 0.1 || aL1 > 0.1)) {
        q.quad(pt(P, i, l0 - 0.8 - aL0, 1.1 + aL0 * RISE), pt(P, i, l0 - 0.8, 1.1), pt(P, j, l1 - 0.8 - aL1, 1.1 + aL1 * RISE), pt(P, j, l1 - 0.8, 1.1), SNOW);
      }
      if (!eR && (aR0 > 0.1 || aR1 > 0.1)) {
        q.quad(pt(P, i, r0 + 0.8, 1.1), pt(P, i, r0 + 0.8 + aR0, 1.1 + aR0 * RISE), pt(P, j, r1 + 0.8, 1.1), pt(P, j, r1 + 0.8 + aR1, 1.1 + aR1 * RISE), SNOW);
      }
    }
    scene.add(q.mesh(lam));
  });

  // ---- pistepaaltjes en bomen (instanced)
  const R = rng(7), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const poles = [], trees = [];
  W.paths.forEach((P, pi) => {
    for (let i = 0; i < P.n; i += 4) for (const side of [0, 1]) {
      if (apronW[pi][i * 2 + side] < 0.5 || (side ? P.eR[i] : P.eL[i]) === 1) continue;
      poles.push({ p: pt(P, i, side ? P.wr[i] + 0.3 : P.wl[i] - 0.3, 1.0), c: BAND[P.col[i]] });
    }
    for (let i = 0; i < P.n; i += 2) for (const side of [0, 1]) {
      const lim = (side ? P.eR[i] : P.eL[i]) ? 0 : apronW[pi][i * 2 + side];
      for (let n = 0; n < 2; n++) {
        const off = 3 + R() * 38; if (off > lim - 1.5 || R() < 0.45) continue;
        const d = side ? P.wr[i] + 0.8 + off : P.wl[i] - 0.8 - off;
        trees.push({ p: pt(P, i, d, 1.1 + off * RISE), s: 0.8 + R() * 0.9 });
      }
    }
  });
  const poleMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 2.2, 0.22), new THREE.MeshLambertMaterial(), poles.length);
  poles.forEach((o, i) => { M.makeTranslation(o.p[0], o.p[1], o.p[2]); poleMesh.setMatrixAt(i, M); poleMesh.setColorAt(i, col.setHex(o.c)); });
  scene.add(poleMesh);
  const treeGeo = new THREE.ConeGeometry(2.2, 7, 6); treeGeo.translate(0, 3.5, 0);
  const treeMesh = new THREE.InstancedMesh(treeGeo, flat(0x6f8279), trees.length);
  trees.forEach((o, i) => { S.setScalar(o.s); M.compose(V.set(o.p[0], o.p[1], o.p[2]), Q.identity(), S); treeMesh.setMatrixAt(i, M); });
  scene.add(treeMesh);

  // ---- bomen in de rijlijn (shortcut): donker met een oranje voet, duidelijk een hindernis
  for (const o of W.obstacles) {
    if (o.mover || o.dier) continue;   // de pistenbully tekent props.js; hier stond vroeger ook nog een boom op zijn middenplek
    const P = W.paths[o.path]; P.at(o.s, F);
    const g = new THREE.Group();
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.5, 6, 6), flat(0x3f5a4c)); cone.position.y = 3.6;
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(o.r, o.r, 1.2, 8), flat(0xff8a1f)); foot.position.y = 0.6;
    g.add(cone, foot); g.position.set(F.x + Math.cos(F.th) * o.d, F.y, F.z + Math.sin(F.th) * o.d); scene.add(g);
  }

  // ---- schansen
  for (const j of W.jumps) {
    const P = W.paths[j.path]; P.at(j.s, F);   // de schans ligt rond j.s, van j.s - len/2 tot de lip op j.s + len/2, net als in sim.js (stond een halve schans te vroeg)
    const jw = Math.min(j.hw, (F.wr - F.wl) / 2 - 0.3);   // een schans voor een ravijn is zo breed als de piste
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(j.len, 0); sh.lineTo(j.len, j.h); sh.lineTo(0, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: jw * 2, bevelEnabled: false }); g.translate(-j.len / 2, 0, -jw);
    const m = new THREE.Mesh(g, flat(0xff8a1f));
    m.position.set(F.x + Math.cos(F.th) * j.d, F.y - F.sl * 0, F.z + Math.sin(F.th) * j.d);
    m.rotation.order = 'YXZ'; m.rotation.y = Math.PI / 2 - F.th; m.rotation.z = -Math.atan(F.sl);
    scene.add(m);
  }


  // ---- boostplaten, poortjes en diepe sneeuw (eenvoudige vormen, in beide tekenlagen gelijk)
  const strip = (P, s, d, w, len, h, hex) => {
    P.at(s, F); const m = new THREE.Mesh(new THREE.BoxGeometry(len, h, w), flat(hex));
    m.position.set(F.x + Math.cos(F.th) * d, F.y + h / 2, F.z + Math.sin(F.th) * d);
    m.rotation.order = 'YXZ'; m.rotation.y = Math.PI / 2 - F.th; m.rotation.z = -Math.atan(F.sl); scene.add(m); return m;
  };
  for (const p of W.pads || []) {   // boostplaat: blauwe strook met drie witte pijlstrepen
    const P = W.paths[p.path]; strip(P, p.s, p.d, p.hw * 2, p.len, 0.06, 0x39c6f0);
    for (const k of [-1.8, 0, 1.8]) strip(P, p.s + k, p.d, p.hw * 1.3, 0.45, 0.1, 0xffffff);
  }
  (W.gates || []).forEach((q, i) => {   // poortje: twee stokken met een vlagje, om en om rood en blauw
    const P = W.paths[q.path]; P.at(q.s, F); const hex = i % 2 ? 0x2f7de1 : 0xe5352b;
    for (const sd of [-1, 1]) {
      const d = q.d + sd * q.hw, x = F.x + Math.cos(F.th) * d, z = F.z + Math.sin(F.th) * d;
      const pole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.3, 0.16), flat(hex)); pole.position.set(x, F.y + 1.15, z); scene.add(pole);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.75), flat(hex)); flag.position.set(x - Math.cos(F.th) * sd * 0.4, F.y + 2.0, z - Math.sin(F.th) * sd * 0.4); flag.rotation.y = -F.th; scene.add(flag);
    }
  });
  for (const zn of W.snow || []) {   // diepe sneeuw: een dikke ruwe laag over de hele breedte
    const P = W.paths[zn.path];
    for (let s = zn.s0; s < zn.s1; s += 4) {
      P.at(s + 2, F); const mid = (F.wl + F.wr) / 2, w = F.wr - F.wl - 0.3;
      strip(P, s + 2, mid, w, 4.2, 0.22, 0xe3ecf7);
      for (let k = 0; k < 4; k++) { const lump = strip(P, s + 0.6 + k, mid + ((k * 37 + s * 13) % 100 / 100 - 0.5) * (w - 1.2), 0.9 + (k % 2) * 0.5, 1.1, 0.5 + (k % 3) * 0.12, 0xf7fbff); lump.rotation.y += k * 0.7; }
    }
  }
  // ---- poorten en borden
  const gate = (s, text, bg) => {
    W.main.at(s, F);
    const g = new THREE.Group(), w = F.wr - F.wl + 2;
    for (const sd of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.7, 7, 0.7), flat(0x4a5361)); p.position.set(sd * w / 2, 3.5, 0); g.add(p); }
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, 2.2, 0.4), [flat(0x4a5361), flat(0x4a5361), flat(0x4a5361), flat(0x4a5361), label(text, bg), label(text, bg)]);
    b.position.y = 6.4; g.add(b);
    g.position.set(F.x + Math.cos(F.th) * (F.wl + F.wr) / 2, F.y, F.z + Math.sin(F.th) * (F.wl + F.wr) / 2); g.rotation.y = -F.th; scene.add(g);
  };
  gate(W.sGate, 'START', '#2f7de1'); gate(W.sFinish, 'FINISH', '#16181d');
  const board = (s, d, text, bg, w = 9) => { // bord hoog boven de baan, zonder paal in de rijlijn
    W.main.at(s, F);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 160 / 512), label(text, bg));
    m.position.set(F.x + Math.cos(F.th) * d, F.y + 7.2, F.z + Math.sin(F.th) * d); m.rotation.y = -F.th; scene.add(m);
  };
  board(W.sA - 6, W.dB0, '← SHORTCUT', '#16181d', 9);
  board(W.sA - 6, 1.5, 'VEILIG →', '#e5352b', 9);
  for (const g of W.signs || []) board(g.s, g.d, g.text, '#ff8a1f', 11);   // waarschuwing voor een hindernis achter een blinde rand
  { // neus van het eiland
    W.main.at(W.sA + 1, F);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 3, 10), flat(0xffc928));
    m.position.set(F.x + Math.cos(F.th) * W.dSplit, F.y + 1.5, F.z + Math.sin(F.th) * W.dSplit); scene.add(m);
  }

  // ---- slee + blokfiguur. Figuur los van de slee: bij een crash vliegt alleen de figuur.
  function makeRider(jacket, hat) {
    const root = new THREE.Group(), sled = new THREE.Group(), fig = new THREE.Group();
    const box = (w, h, d, hex, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(hex)); m.position.set(x, y, z); parent.add(m); return m; };
    box(0.62, 0.1, 1.5, 0xb5793c, 0, 0.3, 0, sled);
    box(0.08, 0.26, 1.6, 0x5b4630, -0.27, 0.13, 0, sled); box(0.08, 0.26, 1.6, 0x5b4630, 0.27, 0.13, 0, sled);
    box(0.5, 0.6, 0.36, jacket, 0, 0.7, 0.25, fig);           // romp
    box(0.5, 0.48, 0.48, 0xf0c9a0, 0, 1.28, 0.22, fig);       // hoofd (bewust groot)
    box(0.56, 0.2, 0.54, hat, 0, 1.6, 0.22, fig);             // muts
    box(0.16, 0.4, 0.16, jacket, -0.34, 0.72, 0.2, fig); box(0.16, 0.4, 0.16, jacket, 0.34, 0.72, 0.2, fig);
    const legs = [-1, 1].map((sd) => {
      const hip = new THREE.Group(); hip.position.set(sd * 0.17, 0.46, 0.1); fig.add(hip);
      box(0.19, 0.19, 0.72, 0x34404f, 0, 0, -0.36, hip);
      box(0.2, 0.26, 0.3, 0x1b222c, 0, -0.03, -0.78, hip);    // schoen
      return hip;
    });
    const flame = makeFlame(THREE); flame.position.set(0, 0.3, 0.8); sled.add(flame);   // boost: straalvlam (props.js)
    const sparks = makeSparks(THREE); sled.add(sparks);   // powerslide: kleur = hoe vol
    // sneeuwpop-schild: een doorzichtige sneeuwbol rond slee en figuur, zichtbaar zolang het schild heel is
    const shield = new THREE.Mesh(new THREE.SphereGeometry(1.25, 14, 10), new THREE.MeshBasicMaterial({ color: 0x39c6f0, transparent: true, opacity: 0.32, depthWrite: false }));
    shield.position.set(0, 0.85, 0.1); shield.visible = false;
    root.add(sled, fig, shield);
    root.scale.setScalar(1.25);
    return { root, sled, fig, legs, flame, sparks, shield, foot: [0, 0], lean: 0, yaw: 0 };
  }
  const shadowGeo = new THREE.CircleGeometry(0.95, 16); shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({ color: 0x1b2430, transparent: true, opacity: 0.28, depthWrite: false });

  const riders = new Map();
  function addRider(r) {
    const [jacket, hat] = Array.isArray(r.look) ? r.look : r.look ? [parseInt(r.look.jas.slice(1), 16), parseInt(r.look.muts.slice(1), 16)] : [0xd8322a, 0xffc928];
    const o = makeRider(jacket, hat); o.shadow = new THREE.Mesh(shadowGeo, shadowMat);
    scene.add(o.root, o.shadow); riders.set(r.id, o); return o;
  }

  function removeRider(id) { const o = riders.get(id); if (o) { scene.remove(o.root, o.shadow); if (o.tag) { scene.remove(o.tag); o.tag.material.map.dispose(); o.tag.material.dispose(); } riders.delete(id); } }

  // ---- naam boven de slee van een andere speler: een bordje dat altijd naar de camera kijkt en van ver leesbaar blijft
  function nameTag(o, name) {
    if (o.tag) { scene.remove(o.tag); o.tag.material.map.dispose(); o.tag.material.dispose(); }
    const cv = document.createElement('canvas'); cv.width = 384; cv.height = 96;
    const g = cv.getContext('2d');
    g.font = '900 54px system-ui, -apple-system, "Segoe UI", sans-serif';
    const w = Math.min(360, g.measureText(name).width + 56), x0 = (384 - w) / 2;
    g.fillStyle = 'rgba(18,28,44,.82)'; g.beginPath(); g.roundRect(x0, 8, w, 80, 40); g.fill();
    g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, 192, 50, 320);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    o.tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    o.tag.renderOrder = 10; o.tagName = name; scene.add(o.tag);
  }

  // ---- sneeuwspray
  const NP = 70, parts = [];
  const pMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), new THREE.MeshBasicMaterial({ color: 0xffffff }), NP);
  pMesh.frustumCulled = false; scene.add(pMesh);
  for (let i = 0; i < NP; i++) parts.push({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3() });
  let pi = 0;
  function spray(x, y, z, vx, vy, vz) { const p = parts[pi]; pi = (pi + 1) % NP; p.life = 0.45; p.p.set(x, y, z); p.v.set(vx, vy, vz); }

  // plaats één slee in de wereld
  function place(r, dt, near, far) {
    const o = riders.get(r.id); if (!o) return;
    if (far) { o.root.visible = o.shadow.visible = false; if (o.tag) o.tag.visible = false; return; }
    o.shadow.visible = true;
    const P = W.paths[r.path]; P.at(r.s, F);
    const cx = Math.cos(F.th), sx = Math.sin(F.th);
    const x = F.x + cx * r.d, z = F.z + sx * r.d, y = F.y + bankY(F, r.d);
    const k = 1 - Math.exp(-10 * dt);
    const yawT = clamp(Math.atan2(r.vd, Math.max(r.v, 4)) * 1.6 + (r.sliding ? r.slideDir * 0.5 : 0), -0.95, 0.95);
    o.yaw += (yawT - o.yaw) * k;
    o.lean += (clamp(-r.vd * 0.045, -0.35, 0.35) - o.lean) * k;
    o.root.position.set(x, y + r.h, z);
    if (r.remote && !r.bot && r.name) {
      if (o.tagName !== r.name) nameTag(o, r.name);
      const dist = camera.position.distanceTo(o.root.position), k2 = clamp(dist / 16, 1, 6);   // verder weg = groter bordje, zodat het leesbaar blijft
      o.tag.visible = true; o.tag.position.set(x, y + r.h + 2.7 + k2 * 0.35, z); o.tag.scale.set(4 * k2, 1 * k2, 1);
    }
    o.root.rotation.order = 'YXZ';
    const sp = r.air && r.spin ? r.spin * r.spin * (3 - 2 * r.spin) : 0;   // trick: één volle draai in de lucht
    o.root.rotation.y = -F.th - o.yaw + sp * Math.PI * 2;
    o.root.rotation.x = -Math.atan(F.sl) + (r.air ? clamp(-r.vh * 0.03, -0.3, 0.3) : 0);
    o.root.rotation.z = o.lean + (r.wob > 0 ? Math.sin(r.time * 22) * 0.28 : 0) + Math.atan(F.bk || 0);
    o.shield.visible = !!r.shield && r.mode !== 'done'; if (o.shield.visible) o.shield.scale.setScalar(1 + Math.sin(r.time * 6) * 0.04);
    o.flame.visible = r.boosting && r.mode === 'race'; if (o.flame.visible) tickFlame(o.flame, dt);
    o.sparks.visible = r.sliding && r.mode === 'race'; if (o.sparks.visible) tickSparks(o.sparks, dt, r.boost);   // powerslide: kleur = hoe vol
    o.shadow.position.set(x, y + 0.04, z); o.shadow.scale.setScalar(1 / (1 + r.h * 0.5));
    // voeten: been draait naar buiten en zakt in de sneeuw
    const down = [r.footL && !r.air ? 1 : 0, r.footR && !r.air ? 1 : 0];
    [-1, 1].forEach((sd, i) => {
      o.foot[i] += (down[i] - o.foot[i]) * (1 - Math.exp(-18 * dt));
      o.legs[i].rotation.y = -sd * o.foot[i] * 0.55; o.legs[i].rotation.x = -o.foot[i] * 0.42;
      if (near && down[i] && r.mode === 'race' && r.v > 3 && Math.random() < dt * (r.sliding ? 200 : 60)) {
        const fx = x + cx * sd * 0.75 + sx * 0.6, fz = z + sx * sd * 0.75 - cx * 0.6;
        spray(fx, y + 0.15, fz, cx * sd * (1.5 + Math.random() * 2) - sx * r.v * 0.2, 1.5 + Math.random() * 2.5, sx * sd * (1.5 + Math.random() * 2) + cx * r.v * 0.2);
      }
    });
    // crash: figuur tuimelt van de slee, slee glijdt door
    const f = o.fig;
    if (r.mode === 'crash' && (r.crashCause === 'afgrond' || r.crashCause === 'ravijn')) {
      // de afgrond in: slee en figuur vallen samen weg, de camera blijft boven
      o.root.position.y -= Math.min(70, r.crashT * r.crashT * 10); o.root.rotation.x += r.crashT * 2.2; o.root.rotation.z += r.crashDir * -r.crashT * 1.5; o.shadow.visible = false;
      f.position.set(0, 0, 0); f.rotation.set(0, 0, 0);
    } else if (r.mode === 'crash') {
      const t = clamp(r.crashT / 1.5, 0, 1), back = clamp((r.crashT - 1.5) / 0.4, 0, 1);
      const hop = Math.abs(Math.sin(t * Math.PI * 2.5)) * (1 - t) * 2.4;
      f.position.set(r.crashDir * -1.6 * Math.sin(t * Math.PI / 2) * (1 - back), hop + 0.15 * (1 - back), -2.2 * t * (1 - back));
      f.rotation.set(-t * Math.PI * 4 * (1 - back), 0, r.crashDir * t * Math.PI * 2 * (1 - back));
      o.sled.rotation.y = Math.sin(r.crashT * 9) * 0.5 * (1 - t);
    } else {
      f.position.set(0, 0, 0); f.rotation.set(r.braking ? 0.18 : 0, 0, 0); o.sled.rotation.y = 0;
    }
    o.root.visible = !(r.inv > 0 && !(r.star > 0) && Math.floor(r.inv * 12) % 2 === 0);   // knipperen na een crash, niet met een ster
    return { x, y, z, th: F.th, sl: F.sl };
  }

  // ---- camera achter de speler
  const cam = { th: 0, sl: 0.06, d: 0, init: false };
  const look = new THREE.Vector3();
  function follow(r, at, dt) {
    const P = W.paths[r.path]; P.at(r.s + 9, G);
    if (!cam.init) { cam.th = G.th; cam.sl = at.sl; cam.init = true; }
    cam.th += (G.th - cam.th) * (1 - Math.exp(-5 * dt));
    // Aan een kam (de piste wordt plots steiler) blijft de blik even achter: je kijkt eerst het dal in en kantelt dan pas mee. Wordt het vlakker, dan volgt de camera vlug.
    cam.sl += (at.sl - cam.sl) * (1 - Math.exp(-(at.sl > cam.sl ? 1.8 : 3.5) * dt));
    const fx = Math.sin(cam.th), fz = -Math.cos(cam.th);
    const back = 6.0, up = 2.6, ahead = 14;
    // De camera hangt 'up' boven de sneeuw 6 m achter de slee. Aan een kam ligt de piste achter je hoger dan de slee: dan telt die hoogte, anders zakt de camera in de rand.
    P.at(Math.max(0, r.s - back), G);
    // Een klein sprongetje zie je doordat de slee in beeld omhoog komt (de camera gaat maar voor een derde mee). Bij een lange vlucht
    // (meer dan 3 m boven de piste) vliegt de camera mee, anders verdwijnt de slee boven uit beeld.
    const hc = r.h <= 3 ? r.h * 0.35 : 1.05 + (r.h - 3) * 0.95, hl = r.h <= 3 ? r.h * 0.3 : 0.9 + (r.h - 3) * 0.95;
    camera.position.set(at.x - fx * back, Math.max(at.y + cam.sl * back, G.y) + up + hc, at.z - fz * back);
    // Tot 35% kantelt de blik helemaal mee (de piste lijkt vlak). Wat steiler is, volgt de blik maar voor 40%: zwart en zeker een muur vallen dan voor je weg.
    const cs = cam.sl <= 0.35 ? cam.sl : 0.35 + (cam.sl - 0.35) * 0.4;
    // T.camSlope = hoeveel de blik meekantelt met de helling. 1 = helemaal: de piste lijkt dan vlak. Lager = de camera kijkt
    // vlakker en de piste valt voor je weg. De camera zelf blijft altijd even hoog boven de sneeuw.
    look.set(at.x + fx * ahead, at.y + 1.0 - cs * ahead * T.camSlope + hl, at.z + fz * ahead);
    // lawine vlak achter je: het beeld trilt, harder naarmate ze dichterbij komt
    if (r.av != null) { const c = clamp(1 - (r.s - r.av) / 45, 0.15, 1), tt = performance.now() / 1000; camera.position.y += Math.sin(tt * 47) * 0.2 * c; camera.position.x += Math.sin(tt * 39) * 0.14 * c; }
    camera.lookAt(look);
    const fov = 60 + clamp(r.v / 30, 0, 1.3) * 16 + (r.boosting ? 7 : 0);
    if (Math.abs(fov - camera.fov) > 0.05) { camera.fov += (fov - camera.fov) * (1 - Math.exp(-4 * dt)); camera.updateProjectionMatrix(); }
  }

  function resize(w, h) {
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }

  // ---- itemblokken en sneeuwballen
  let boxMesh = null, boxes = null, spin = 0;
  function setBoxes(list) {
    boxes = list; if (!list.length) return;
    boxMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1.3, 1.3, 1.3), flat(0xffc928), list.length); boxMesh.frustumCulled = false; scene.add(boxMesh);
    for (const b of list) { W.paths[b.path].at(b.s, F); b.w = [F.x + Math.cos(F.th) * b.d, F.y + 1.2, F.z + Math.sin(F.th) * b.d]; }
  }
  const ballPool = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), flat(0xffffff)); m.visible = false; scene.add(m); ballPool.push(m); }
  const YAX = new THREE.Vector3(0, 1, 0);

  const props = buildProps(THREE, scene, W, (hex) => flat(hex));   // ijskoker, bobbels, pistenbully, kanon, lawine
  function render(R, dt) {
    props.update(R, dt);
    const player = R.player; let at = null;
    for (const r of R.racers) { const gap = Math.abs(r.prog - player.prog); const a = place(r, dt, gap < 45, gap > 280); if (r === player) at = { ...a }; }
    if (at) follow(player, at, dt);
    if (boxMesh) {
      spin += dt * 2;
      boxes.forEach((b, i) => { S.setScalar(b.cd > 0.3 ? 0.0001 : b.cd > 0 ? 1 - b.cd / 0.3 * 0.999 : 1);   /* groeit zichtbaar terug in de laatste 0,3 s */ Q.setFromAxisAngle(YAX, spin + i); M.compose(V.set(b.w[0], b.w[1], b.w[2]), Q, S); boxMesh.setMatrixAt(i, M); });
      boxMesh.instanceMatrix.needsUpdate = true;
    }
    const snowballs = R.balls.filter((b) => !b.kind);   // ijsplekken en lawines tekent props.js
    ballPool.forEach((m, i) => {
      const b = snowballs[i]; m.visible = !!b; if (!b) return;
      W.paths[b.path].at(b.s, F); m.position.set(F.x + Math.cos(F.th) * b.d, F.y + 0.9, F.z + Math.sin(F.th) * b.d);
    });
    for (let i = 0; i < NP; i++) {
      const p = parts[i];
      if (p.life > 0) { p.life -= dt; p.v.y -= 9 * dt; p.p.addScaledVector(p.v, dt); S.setScalar(Math.max(0.01, p.life * 2.4)); M.compose(p.p, Q.identity(), S); }
      else { S.setScalar(0.0001); M.compose(p.p, Q.identity(), S); }
      pMesh.setMatrixAt(i, M);
    }
    pMesh.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  }

  return { addRider, removeRider, setLook: () => {}, setBoxes, render, resize, resetCamera: () => { cam.init = false; }, renderer, scene, camera };
}
// eslint-disable-next-line require-yield
export function* bouwView(canvas, W) { return createView(canvas, W); }   // zie view3d.js: wisselen van piste zonder herladen
