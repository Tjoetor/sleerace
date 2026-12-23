// Het dagelijkse rad in 3D (22 dec, Andy: "elke dag een wheel ... Doe beter. Ik daag je uit."). Zeven raderen, elke dag van je reeks een ander.
// Dit bestand kent geen regels en geen tekst: rad.js zegt welk rad er staat, hoe het draait en welk vak wint. De scène wordt getekend door de 3D-motor
// van het spel zelf (een tweede motor kan een iPhone niet hebben) en verdwijnt helemaal uit het geheugen als je het scherm sluit.
// Maten: het rad heeft straal 1 en staat met zijn midden op (0, 0, 0). De grond ligt op y = GROND, de camera kijkt naar -z, je sleeër staat ervoor.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { modellen } from './dieren3d.js';

export const VAK = Math.PI / 4, PINNEN = 24, PIN = Math.PI * 2 / PINNEN;   // acht even grote vakken, drie pinnen per vak
const GROND = -1.3, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const FONT = 'ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", Nunito, system-ui, sans-serif';
const GOUD = 0xffc21f, LIJN = 0x16202e;

// Per rad: de lucht (boven, midden, onder), de stralen erachter, de acht vakken, de rand, de lampjes, de tint van de bergen, de sneeuw, het licht.
// deeltjes: 0 sneeuw valt, 1 vonken stijgen, 2 confetti dwarrelt. ster / gloed = sterren aan de hemel, noorderlicht.
const G8 = '#ffc928';
export const LOOK = {
  hout: { boven: 0x3f7fd0, midden: 0xffc9a8, onder: 0xbfd3f2, straal: 0xfff0c8, sterk: 0.3, vak: ['#2f7de1', '#fff1d6', '#e5352b', '#fff1d6', '#2f7de1', '#fff1d6', '#e5352b', G8], lamp: [0xfff2c4, 0xffb02a], verte: [1.05, 1.02, 1.05], sneeuw: 0xe6eeff, zon: 0xffd9a8, lucht: 0xbcd0ff, tegen: 0xff9a5a, deel: 0, poot: 0x7a4520 },
  ijs: { boven: 0x0a1c55, midden: 0x1b7fb8, onder: 0x9fe6f5, straal: 0x7df0ff, sterk: 0.35, vak: ['#19a7e6', '#1b3aa0', '#19a7e6', '#1b3aa0', '#19a7e6', '#1b3aa0', '#e2f9ff', G8], lamp: [0xffffff, 0x6fe8ff], verte: [0.35, 0.8, 1.25], sneeuw: 0xcdefff, zon: 0xd8f4ff, lucht: 0x7fc6ff, tegen: 0x35e0ff, deel: 0, ster: 0.7, noord: 1, poot: 0x4aa6d8 },
  snoep: { boven: 0x6fb4ff, midden: 0xffb7dd, onder: 0xffe3f1, straal: 0xffffff, sterk: 0.42, vak: ['#ff4fa0', '#fff4fa', '#8b57f5', '#fff4fa', '#ff4fa0', '#fff4fa', '#22c9b2', G8], lamp: [0xffffff, 0xff7ac0], verte: [1.5, 0.95, 1.35], sneeuw: 0xffe6f3, zon: 0xfff0dc, lucht: 0xe6c8ff, tegen: 0xff6fb5, deel: 2, poot: 0xe8488e },
  kermis: { boven: 0x140a44, midden: 0x5a1f9a, onder: 0xff7fae, straal: 0xffd34a, sterk: 0.34, vak: ['#e5352b', '#ffb21f', '#2f7de1', '#23b26d', '#ff6a1a', '#8b3ff0', '#ff4f9e', G8], lamp: [0xffe27a, 0xff3b6a], verte: [0.72, 0.4, 1.15], sneeuw: 0xe0c8f8, zon: 0xffe0b0, lucht: 0x9a7cff, tegen: 0xff4fb0, deel: 2, ster: 0.6, poot: 0xd8322a },
  vuur: { boven: 0x1a0510, midden: 0x9a1c10, onder: 0xff8a1f, straal: 0xffb03a, sterk: 0.4, vak: ['#ff5a14', '#3a1a16', '#ffa31a', '#3a1a16', '#e0281c', '#3a1a16', '#ff5a14', G8], lamp: [0xffe08a, 0xff4a10], verte: [0.75, 0.2, 0.14], sneeuw: 0x5a3a38, zon: 0xffb070, lucht: 0xc04a2a, tegen: 0xff5a10, deel: 1, lava: 1, poot: 0x33201f },
  ruimte: { boven: 0x05041c, midden: 0x1d1466, onder: 0x6a2ad0, straal: 0x7a6bff, sterk: 0.34, vak: ['#6a2bff', '#141a4a', '#00b8f0', '#141a4a', '#f02fb0', '#141a4a', '#6a2bff', G8], lamp: [0x9ff6ff, 0xff5fe0], verte: [0.5, 0.42, 1.2], sneeuw: 0x9c94d8, zon: 0xe6e8ff, lucht: 0x7a6bff, tegen: 0xff3fd0, deel: 0, ster: 1, planeet: 1, poot: 0x4a4f8a },
  goud: { boven: 0x2a0a5c, midden: 0x7a1fae, onder: 0xffb03a, straal: 0xffe27a, sterk: 0.75, vak: ['#7a22c9', '#d4145f', '#4b18a8', '#d4145f', '#7a22c9', '#d4145f', '#4b18a8', G8], lamp: [0xffffff, 0xffe27a], verte: [1.05, 0.5, 1.25], sneeuw: 0xffe9b8, zon: 0xfff0c0, lucht: 0xc79bff, tegen: 0xffa020, deel: 2, ster: 0.8, poot: 0xe09a12 },
};

// ---------- kleine helpers ----------
const lin = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
function kleur(g, f) { const p = g.attributes.position, a = new Float32Array(p.count * 3), v = typeof f === 'function' ? f : null, k = v ? null : lin(f); for (let i = 0; i < p.count; i++) { const c = v ? v(p.getX(i), p.getY(i), p.getZ(i), i) : k; a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; a[i * 3 + 2] = c[2]; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
const plat = (g) => { const o = g.index ? g.toNonIndexed() : g; if (o !== g) g.dispose(); if (!o.attributes.normal) o.computeVertexNormals(); o.deleteAttribute('uv'); return o; };
const samen = (l) => mergeGeometries(l.map(plat));
const rnd = (z) => { let a = z >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
function doek(w, h, f, ruw) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (!ruw) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function letters(txt, { vul = '#fff', rand = '#16202e', maat = 150, w = 256, h = 256, dik = 0.2 } = {}) {
  return doek(w, h, (x) => { x.font = `900 ${maat}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; let m = maat; while (x.measureText(txt).width > w * 0.86 && m > 20) { m -= 6; x.font = `900 ${m}px ${FONT}`; } x.lineWidth = m * dik; x.strokeStyle = rand; x.strokeText(txt, w / 2, h * 0.53); x.fillStyle = vul; x.fillText(txt, w / 2, h * 0.53); });
}
// vijfpuntige ster als vorm
const sterVorm = (R, r = R * 0.52, n = 5) => { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, q = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q); } s.closePath(); return s; };
const dik = (vorm, d, b, seg = 2) => { const g = new THREE.ExtrudeGeometry(vorm, { depth: d, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: seg, curveSegments: 10 }); g.translate(0, 0, -d / 2); return g; };

// ---------- de prijzen als speelgoed: elk ongeveer 1 hoog, midden op (0, 0, 0), kijkt naar +z ----------
// geeft [glanzend goud, gewone verf] terug; een van de twee mag ontbreken
function prijsVormen() {
  const M = modellen(THREE), Z = M.zet, L = (l) => M.lijm(l.map(([g, k]) => [g, k]));
  const munt = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => {   // een munt met opstaande rand en een ster erop
    const p = [[0, 0.055], [0.3, 0.055], [0.32, 0.085], [0.4, 0.085], [0.425, 0.06], [0.425, -0.06], [0.4, -0.085], [0.32, -0.085], [0.3, -0.055], [0, -0.055]].reverse().map(([a, b]) => new THREE.Vector2(a, b));
    const g = new THREE.LatheGeometry(p, 28); g.rotateX(Math.PI / 2); const st = [1, -1].map((k) => { const q = dik(sterVorm(0.23), 0.03, 0.012, 1); if (k < 0) q.rotateY(Math.PI); q.translate(0, 0, k * 0.07); return q; });
    const o = samen([g, ...st]); o.computeVertexNormals(); const e = new THREE.Euler(rx, ry, rz, 'YXZ'); o.scale(s, s, s); o.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(e)); o.translate(x, y, z); return o;
  };
  const stapel = (x, y, z, n, s = 1, w = 0) => Array.from({ length: n }, (_, i) => munt(x + Math.sin(i * 2.1 + w) * 0.025, y + i * 0.155 * s, z + Math.cos(i * 1.7 + w) * 0.02, Math.PI / 2, 0, i, s));
  const P = {};
  P.munt1 = () => ({ goud: samen([...stapel(-0.2, -0.36, -0.1, 3, 0.86), munt(0.17, -0.04, 0.2, -0.06, 0.12, 0.12, 0.96)]) });
  P.munt2 = () => ({ goud: samen([...stapel(-0.4, -0.42, -0.12, 5, 0.7), ...stapel(0.4, -0.42, -0.1, 3, 0.7, 2), munt(0.02, -0.12, 0.24, -0.08, -0.1, -0.1, 1)]) });
  P.munt3 = () => {   // een zak vol munten
    const pr = [[0, -0.5], [0.3, -0.5], [0.45, -0.38], [0.48, -0.15], [0.4, 0.08], [0.24, 0.22], [0.17, 0.27], [0.27, 0.42], [0.24, 0.43], [0.12, 0.3], [0, 0.3]].map(([a, b]) => new THREE.Vector2(a, b)), z = new THREE.LatheGeometry(pr, 22);
    const q = z.attributes.position; for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getX(i), q.getZ(i)), y = q.getY(i), k = 1 + Math.sin(a * 7) * 0.05 * clamp((y + 0.1) / 0.3, 0, 1); q.setXYZ(i, q.getX(i) * k, y, q.getZ(i) * k * 0.86); } z.computeVertexNormals();
    return { verf: L([[z, 0x2f7de1], [Z(new THREE.TorusGeometry(0.185, 0.04, 8, 20), 0, 0.27, 0, Math.PI / 2, 0, 0), 0xffe08a]]), goud: samen([munt(0, -0.13, 0.43, -0.12, 0, 0, 0.72), munt(-0.42, -0.4, 0.22, -0.4, 0.5, 0.3, 0.5), munt(0.45, -0.42, 0.2, -1.2, 0, 0, 0.5), munt(0.3, -0.45, 0.36, -1.4, 0.3, 0, 0.5)]) };
  };
  P.kist = () => {   // de jackpot: een open schatkist
    const h = 0x9a4a1e, d = 0x6e3012, r = [], g = [];
    r.push([Z(new THREE.BoxGeometry(0.98, 0.42, 0.62), 0, -0.24, 0), h]); for (const y of [-0.13, -0.27]) r.push([Z(new THREE.BoxGeometry(1.0, 0.022, 0.64), 0, y, 0), d]);
    const deksel = new THREE.CylinderGeometry(0.31, 0.31, 0.98, 18, 1, false, 0, Math.PI); deksel.rotateZ(Math.PI / 2); deksel.rotateX(-0.35); r.push([Z(deksel, 0, 0.3, -0.34), h]);
    for (const x of [-0.36, 0.36]) { g.push(Z(new THREE.BoxGeometry(0.11, 0.46, 0.66), x, -0.24, 0)); const b = new THREE.CylinderGeometry(0.335, 0.335, 0.11, 18, 1, false, 0, Math.PI); b.rotateZ(Math.PI / 2); b.rotateX(-0.35); g.push(Z(b, x, 0.3, -0.34)); }
    g.push(Z(new THREE.BoxGeometry(1.02, 0.07, 0.68), 0, -0.02, 0), Z(new THREE.BoxGeometry(0.22, 0.24, 0.08), 0, -0.08, 0.34));
    r.push([Z(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 10), 0, -0.06, 0.37, Math.PI / 2), 0x2a1408], [Z(new THREE.BoxGeometry(0.03, 0.09, 0.1), 0, -0.12, 0.37), 0x2a1408]);
    const w = rnd(4); for (let i = 0; i < 26; i++) { const a = w() * TAU, q = Math.sqrt(w()); g.push(munt(Math.cos(a) * q * 0.4, 0.03 + (1 - q) * 0.17 + w() * 0.04, Math.sin(a) * q * 0.23 + 0.02, w() * 2.6, w() * 3, w(), 0.34)); }
    for (const [x, y, z, k, s] of [[-0.24, 0.17, 0.16, 0xff2f5a, 0.085], [0.22, 0.2, 0.12, 0x2fd6ff, 0.09], [0.03, 0.26, 0.06, 0x3be06a, 0.075]]) r.push([Z(new THREE.OctahedronGeometry(s, 0), x, y, z, 0.4, 0.5, 0), k]);
    return { goud: samen(g), verf: L(r) };
  };
  P.raket = () => { const r = [[0, 0.56], [0.09, 0.46], [0.18, 0.28], [0.215, 0.05], [0.2, -0.18], [0.14, -0.3], [0, -0.3]].reverse().map(([a, b]) => new THREE.Vector2(a, b)), romp = new THREE.LatheGeometry(r, 20), vin = new THREE.Shape(); vin.moveTo(0.14, 0.02); vin.lineTo(0.42, -0.26); vin.lineTo(0.4, -0.42); vin.lineTo(0.12, -0.24);
    const l = [[romp, (x, y) => (y > 0.27 ? 0xe5352b : y < -0.2 ? 0x39465a : 0xffffff)], [Z(new THREE.SphereGeometry(0.1, 14, 10), 0, 0.09, 0.19, 0, 0, 0, 1, 1, 0.4), 0x2fb8ff], [Z(new THREE.TorusGeometry(0.105, 0.028, 8, 20), 0, 0.09, 0.2), 0xffc928]];
    for (let k = 0; k < 3; k++) { const v = dik(vin, 0.05, 0.015, 1); v.rotateY(k * TAU / 3 + Math.PI / 2 + Math.PI); l.push([v, 0xe5352b]); }
    l.push([Z(new THREE.ConeGeometry(0.13, 0.32, 12), 0, -0.46, 0, Math.PI), 0xff8a1f], [Z(new THREE.ConeGeometry(0.07, 0.24, 10), 0, -0.44, 0.04, Math.PI), 0xfff08a]);
    const g = L(l); g.rotateZ(-0.5); return { verf: g }; };
  P.ster = () => {   // de Komeet: een ronde kop met drie staarten (het item heet binnenin nog 'ster')
    const staart = (r, l, x, y, k) => { const g = new THREE.ConeGeometry(r, l, 18, 1); g.translate(0, l / 2, 0); g.scale(1, 1, 0.6); g.rotateZ(Math.PI / 4); return [Z(g, x, y, -0.03), k]; };
    return { verf: L([[Z(new THREE.SphereGeometry(0.29, 24, 18), 0.19, -0.19, 0), (x, y) => (Math.hypot(x - 0.15, y + 0.15) < 0.15 ? 0xffffff : Math.hypot(x - 0.17, y + 0.17) < 0.24 ? 0xffe23a : 0xff8a14)], staart(0.27, 1.02, 0.12, -0.12, 0xff3f5e), staart(0.15, 0.82, -0.05, -0.29, 0x8a3cff), staart(0.15, 0.82, 0.29, 0.05, 0x1f8dff)]) }; };
  P.schild = () => { const s = new THREE.Shape(); s.moveTo(0, 0.5); s.quadraticCurveTo(0.24, 0.4, 0.42, 0.42); s.quadraticCurveTo(0.46, -0.2, 0, -0.52); s.quadraticCurveTo(-0.46, -0.2, -0.42, 0.42); s.quadraticCurveTo(-0.24, 0.4, 0, 0.5);
    const a = dik(s, 0.1, 0.05, 3), b = dik(s, 0.05, 0.02, 2); b.scale(0.78, 0.78, 1); b.translate(0, 0, 0.1); const l = [[a, 0xf4f8ff], [b, 0x1c86e8]];
    for (let k = 0; k < 3; k++) { l.push([Z(new THREE.BoxGeometry(0.075, 0.56, 0.05), 0, 0, 0.165, 0, 0, k * Math.PI / 3), 0xffffff]); for (const e of [1, -1]) for (const q of [1, -1]) { const t = new THREE.BoxGeometry(0.055, 0.16, 0.05); t.rotateZ(q * 0.8); t.translate(q * 0.055, 0.2 * e, 0.165); if (e < 0) t.rotateZ(0); t.rotateZ(k * Math.PI / 3); l.push([t, 0xffffff]); } }
    return { verf: L(l) }; };
  P.kris = () => { const o = (h, r, x, y, z, rz, k) => { const g = new THREE.CylinderGeometry(r * 0.94, r, h * 0.55, 6), t = new THREE.ConeGeometry(r * 0.94, h * 0.45, 6); t.translate(0, h * 0.5, 0); const s = samen([g, t]); s.computeVertexNormals(); return [Z(s, x, y, z, 0, 0.3, rz), k]; };
    return { verf: L([o(0.8, 0.17, 0, -0.08, 0, 0, 0x6fe6ff), o(0.56, 0.13, -0.24, -0.2, 0.06, 0.42, 0x3fc4f6), o(0.52, 0.12, 0.25, -0.22, 0.05, -0.46, 0xa8f3ff), o(0.34, 0.09, 0.08, -0.3, 0.22, -0.15, 0xd8fbff), o(0.3, 0.08, -0.12, -0.32, 0.22, 0.3, 0x8beaff)]) }; };
  P.sticker = () => {   // een zakje stickers met een gekartelde rand
    const s = new THREE.Shape(), n = 7, w = 0.34, h = 0.46; s.moveTo(-w, -h); for (let i = 0; i < n; i++) { s.lineTo(-w + (i + 0.5) * 2 * w / n, -h - 0.05); s.lineTo(-w + (i + 1) * 2 * w / n, -h); } s.lineTo(w, h); for (let i = 0; i < n; i++) { s.lineTo(w - (i + 0.5) * 2 * w / n, h + 0.05); s.lineTo(w - (i + 1) * 2 * w / n, h); }
    const a = dik(s, 0.06, 0.035, 2); a.rotateZ(0.12); const ba = [0.36, -0.36].map((y) => { const q = Z(new THREE.BoxGeometry(0.7, 0.07, 0.15), 0, y, 0); q.rotateZ(0.12); return [q, 0xffffff]; }), st = dik(sterVorm(0.24, 0.125), 0.05, 0.03, 2); st.rotateZ(0.12); st.translate(0, 0, 0.09);
    return { verf: L([[a, (x, y) => (y > x * 0.6 ? 0xff3f8e : 0x8b3ff0)], ...ba]), goud: st }; };
  P.dubbel = () => ({ goud: samen([munt(-0.17, 0.1, -0.06, 0, 0.25, 0, 1.02), munt(0.17, -0.1, 0.16, 0, -0.1, 0.1, 1.02)]) });
  return P;
}
// de kleuren van een cilinder: lijm() neemt een kleur per driehoek, dus een functie krijgt x en y van het midden

// ---------- het rad ----------
function wig(r0, r1, a0, a1, d, b) {   // één vak: een taartpunt zonder tip, met afgeronde kanten
  const s = new THREE.Shape(), n = 12, m = (a0 + a1) / 2, sp = b + 0.004, f = (r) => Math.asin(Math.min(0.9, sp / r)); r1 -= b; r0 += b;
  for (let i = 0; i <= n; i++) { const a = mix(a0 + f(r1), a1 - f(r1), i / n); s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r1, Math.cos(a) * r1); } for (let i = 0; i <= 5; i++) { const a = mix(a1 - f(r0), a0 + f(r0), i / 5); s.lineTo(Math.sin(a) * r0, Math.cos(a) * r0); } s.closePath(); void m;
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 4 });
}
function ring(pr, n, f) { const g = new THREE.LatheGeometry(pr.slice().reverse().map(([a, b]) => new THREE.Vector2(a, b)), n); g.rotateX(Math.PI / 2); return f ? kleur(g, f) : g; }   // profiel (straal, diepte) rond de z-as; +diepte = naar de camera
const RAND = [[0.93, -0.1], [0.93, 0.1], [0.945, 0.135], [0.98, 0.15], [1.06, 0.15], [1.1, 0.13], [1.12, 0.09], [1.12, -0.09], [1.1, -0.1], [0.93, -0.1]].map(([a, b]) => [a, b]);

export function maakRad3d(renderer, { pano = '', leeg = false } = {}) {   // leeg = alleen de lucht, de sneeuw en de deeltjes: daar zet kistscherm.js de kist in
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.5, 120), weg = [], houd = (x) => { weg.push(x); return x; };
  const T = { t: 0, u: 0, x: 0, y: 0, slot: 0, doek: 0, basis: { cx: 0, cy: 0, r: 100, w: 400, h: 800, liggend: false }, zoom: 0, tril: 0, druk: 0, flits: 0, straal: 1 };

  // ---- het licht: een omgeving vol zachte lampen (voor de glans van goud), een zon met schaduw, en tegenlicht in de kleur van het rad
  { const o = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer), bol = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 v; void main() { v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 v; void main() { float y = normalize(v).y; vec3 c = mix(vec3(.62,.42,.3), vec3(.72,.8,1.05), smoothstep(-.5,.7,y)); gl_FragColor = vec4(c, 1.); }' })); o.add(bol);
    const lamp = (x, y, z, w, h, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k * 0.95), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); o.add(m); };
    lamp(-5, 6, 4, 5, 3, 7); lamp(6, 3, 5, 2, 6, 4); lamp(0, 8, -2, 7, 3, 5); lamp(-7, -1, 2, 1.5, 6, 2.5); lamp(1, -6, 6, 7, 1.5, 1.8); lamp(-1.5, 2.4, 9, 9, 4.5, 1.9); lamp(2.5, -2.2, 9, 5, 1.6, 1.1);
    const oud = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; const rt = pm.fromScene(o, 0.03); renderer.toneMapping = oud; houd(rt); scene.environment = rt.texture; pm.dispose(); o.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); }
  const zon = new THREE.DirectionalLight(0xffffff, 2.6), lucht = new THREE.HemisphereLight(0xffffff, 0xffffff, 0.55), tegen = new THREE.DirectionalLight(0xffffff, 2.2);
  zon.position.set(-2.6, 4.2, 6); zon.castShadow = true; zon.shadow.mapSize.set(1024, 1024); { const s = zon.shadow.camera; s.left = s.bottom = -2.1; s.right = s.top = 2.1; s.near = 1; s.far = 16; } zon.shadow.bias = -0.0012; zon.shadow.normalBias = 0.012; zon.shadow.radius = 3; tegen.position.set(3.5, 2.5, -4); scene.add(zon, lucht, tegen);

  // ---- de lucht: één vel achter alles, met de stralen precies achter het midden van het rad
  const LU = { cT: { value: new THREE.Color() }, cM: { value: new THREE.Color() }, cL: { value: new THREE.Color() }, cS: { value: new THREE.Color() }, uS: { value: 0 }, uT: { value: 0 }, uC: { value: new THREE.Vector2(0.5, 0.5) }, uR: { value: 0.3 }, uA: { value: 1 }, uSter: { value: 0 }, uNo: { value: 0 }, uLa: { value: 0 }, uW: { value: 0 } };
  const vel = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: LU, depthWrite: false, depthTest: false, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 1., 1.); }', fragmentShader: `
    varying vec2 v; uniform vec3 cT, cM, cL, cS; uniform float uS, uT, uR, uA, uSter, uNo, uLa, uW; uniform vec2 uC;
    float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
    float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    void main() {
      vec2 p = (v - uC) * vec2(uA, 1.) / uR; float r = length(p), a = atan(p.x, p.y);   // p in stralen van het rad
      vec3 c = mix(cL, cM, smoothstep(-1.5, -.35, p.y)); c = mix(c, cT, smoothstep(-.4, 1.7, p.y));
      if (uSter > 0.) { vec2 g = p * 9. + 40., i = floor(g), f = fract(g) - .5; float k = h(i), z = step(.8, k) * smoothstep(.13 * k, .0, length(f + (vec2(h(i + 3.), h(i + 7.)) - .5) * .6)); c += z * uSter * (.55 + .45 * sin(uT * 2. + k * 60.)) * smoothstep(-1., .3, p.y); }
      if (uNo > 0.) { float x = p.x * 1.1, b = 0.; for (int i = 0; i < 3; i++) { float q = float(i), y = .75 + q * .42 + sin(x * 1.3 + uT * .25 + q * 2.) * .22 + n(vec2(x * 2. + q * 9., uT * .2)) * .3, d = p.y - y; b += smoothstep(0., .05, d) * exp(-max(d, 0.) * 2.6) * (.55 + .45 * n(vec2(x * 14. + q * 5., uT * .6))) * (1. - q * .22); } c += uNo * b * mix(vec3(.1, 1., .62), vec3(.35, .45, 1.), smoothstep(.5, 2., p.y)) * .6; }
      if (uLa > 0.) { float q = n(p * 2.2 + vec2(0., -uT * .35)) * n(p * 4.7 + vec2(3., -uT * .6)); c += uLa * vec3(1., .32, .05) * smoothstep(.2, .55, q) * smoothstep(1.4, -.9, p.y) * .8; }
      float s = smoothstep(-.12, .12, sin(a * 9. + uT * .22)), s2 = smoothstep(-.1, .1, sin(a * 5. - uT * .13 + 1.));
      float ver = smoothstep(4.2, .9, r); c = mix(c, cS, clamp((s * .7 + s2 * .3) * uS * ver, 0., 1.) * .75); c += cS * exp(-r * 1.15) * uS * .5;
      c = mix(c, vec3(1.), uW); c *= 1. - .28 * smoothstep(.45, 1.05, length((v - .5) * vec2(1., 1.05)) * 1.15);
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }` })); vel.frustumCulled = false; vel.renderOrder = -10; scene.add(vel);

  // ---- bergen, sneeuw en een beetje mist ertussen
  const panoM = new THREE.MeshBasicMaterial({ transparent: true, fog: false, toneMapped: false, depthWrite: false, visible: false }), panoV = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), panoM); panoV.renderOrder = -9; panoV.position.set(0, 0, -10.5); scene.add(panoV);
  if (pano) new THREE.TextureLoader().load(pano, (tx) => { if (dood) { tx.dispose(); return; } houd(tx); tx.colorSpace = THREE.SRGBColorSpace; panoM.map = tx; panoM.needsUpdate = true; panoM.visible = true; const a = tx.image.width / tx.image.height, h = 6.6; tx.wrapS = THREE.MirroredRepeatWrapping; tx.repeat.x = 3; panoV.scale.set(h * a * 3, h, 1); panoV.position.set(-1.1, GROND + h * 0.27, -10.5); });
  const grondM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, envMapIntensity: 0.55 });
  // de sneeuw: een zachte bult onder het rad, naar de zijkanten loopt ze omhoog
  const grondY = (x, z) => Math.exp(-(x * x * 0.32 + (z + 0.4) ** 2 * 0.5)) * 0.14 + (Math.sin(x * 2.1 + z) * Math.cos(z * 1.7 - x * 0.6)) * 0.018 + Math.min(leeg ? 0.3 : 9, Math.max(0, Math.abs(x) - 1.7) ** 1.6 * 0.1) - Math.max(0, z - 1.4) * 0.05 - 0.06;
  { const g = new THREE.PlaneGeometry(22, 14, 88, 56); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, grondY(x, z)); } g.computeVertexNormals(); const m = new THREE.Mesh(g, grondM); m.position.set(0, GROND, 0); m.receiveShadow = true; scene.add(m); }

  // ---- het rad zelf
  const verf = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0, envMapIntensity: 0.75 }), goud = new THREE.MeshStandardMaterial({ color: GOUD, roughness: 0.24, metalness: 0.88, envMapIntensity: 1.5, emissive: 0x6a3a00, emissiveIntensity: 0.55 }), hout = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, envMapIntensity: 0.6 });
  const rig = new THREE.Group(), wiel = new THREE.Group(), staan = new THREE.Group(); rig.add(wiel, staan); scene.add(rig); const mesh = (g, m, ouder = wiel, sch = true) => { const x = new THREE.Mesh(g, m); x.castShadow = sch; x.receiveShadow = true; ouder.add(x); return x; };
  { const g = new THREE.CylinderGeometry(1.0, 1.0, 0.1, 64); g.rotateX(Math.PI / 2); g.translate(0, 0, -0.08); mesh(g, new THREE.MeshStandardMaterial({ color: 0x141b2a, roughness: 0.7 })); }
  const vakM = [], vakken = Array.from({ length: 8 }, (_, i) => {
    const o = new THREE.Group(), m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, envMapIntensity: 0.5, emissive: 0x000000 }); vakM.push(m); const g = wig(0.2, 0.93, i * VAK, (i + 1) * VAK, 0.07, 0.014);
    kleur(g, (x, y) => { const r = Math.hypot(x, y), k = mix(0.66, 1.06, clamp((r - 0.2) / 0.7, 0, 1)); return [k, k, k]; }); const v = new THREE.Mesh(g, m); v.receiveShadow = true; v.castShadow = false; o.add(v); o.userData = { m: (i + 0.5) * VAK, uit: 0 }; wiel.add(o); return o; });
  const randM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, envMapIntensity: 0.9 }); let rand = null, sier = null, sierM = null, sierGoud = null;
  mesh(ring([[0.905, 0.02], [0.905, 0.105], [0.92, 0.125], [0.94, 0.105], [0.94, 0.02], [0.905, 0.02]], 96), goud, wiel, false);   // dun gouden randje binnenin
  // pinnen (goud) en lampjes om en om
  const pinG = new THREE.CapsuleGeometry(0.017, 0.055, 4, 10); pinG.rotateX(Math.PI / 2); const pinnen = new THREE.InstancedMesh(pinG, goud, PINNEN), lampG = new THREE.SphereGeometry(0.031, 14, 10), lampM = new THREE.MeshBasicMaterial({ toneMapped: false }), lampen = new THREE.InstancedMesh(lampG, lampM, PINNEN), M4 = new THREE.Matrix4(), KL = new THREE.Color();
  for (let i = 0; i < PINNEN; i++) { const a = i * PIN, b = (i + 0.5) * PIN; pinnen.setMatrixAt(i, M4.makeTranslation(Math.sin(a) * 1.03, Math.cos(a) * 1.03, 0.19)); lampen.setMatrixAt(i, M4.makeTranslation(Math.sin(b) * 1.03, Math.cos(b) * 1.03, 0.155)); lampen.setColorAt(i, KL.setHex(0xffffff)); } pinnen.castShadow = true; wiel.add(pinnen, lampen);
  const gloedT = houd(doek(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }));
  const lichtG = new THREE.BufferGeometry(); lichtG.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: PINNEN }, (_, i) => [Math.sin((i + 0.5) * PIN) * 1.03, Math.cos((i + 0.5) * PIN) * 1.03, 0.2]).flat(), 3)); lichtG.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(PINNEN * 3), 3));
  const licht = new THREE.Points(lichtG, new THREE.PointsMaterial({ size: 0.2, map: gloedT, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); wiel.add(licht);

  // de naaf draait niet mee: daar staat je vermenigvuldiger op
  const naaf = new THREE.Group(); naaf.position.z = 0.07; rig.add(naaf); mesh(ring([[0, 0.02], [0.2, 0.02], [0.235, 0.05], [0.25, 0.1], [0.235, 0.15], [0.205, 0.165], [0.19, 0.15], [0.185, 0.125], [0, 0.125]], 48), goud, naaf);
  const naafM = new THREE.MeshStandardMaterial({ roughness: 0.35, envMapIntensity: 0.7 }), naafV = mesh(new THREE.CircleGeometry(0.187, 40), naafM, naaf, false); naafV.position.z = 0.128;

  // de pijl bovenaan: rood met een witte rand, buigt mee met elke pin
  const pijl = new THREE.Group(); pijl.position.set(0, 1.27, 0.24); rig.add(pijl); { const s = new THREE.Shape(); s.moveTo(-0.15, 0.03); s.quadraticCurveTo(-0.15, 0.15, 0, 0.15); s.quadraticCurveTo(0.15, 0.15, 0.15, 0.03); s.quadraticCurveTo(0.13, -0.1, 0.02, -0.29); s.quadraticCurveTo(0, -0.31, -0.02, -0.29); s.quadraticCurveTo(-0.13, -0.1, -0.15, 0.03);
    const w = kleur(dik(s, 0.05, 0.022, 3), 0xffffff), r = dik(s, 0.05, 0.016, 2); r.scale(0.74, 0.74, 1); r.translate(0, 0, 0.035); kleur(r, 0xe5241c); mesh(w, verf, pijl); mesh(r, verf, pijl); const b = new THREE.SphereGeometry(0.042, 16, 12); b.scale(1, 1, 0.6); b.translate(0, 0.03, 0.085); mesh(b, goud, pijl); }

  // twee poten in de sneeuw, en hoopjes sneeuw eromheen
  const wielSpul = [], pootM = new THREE.MeshStandardMaterial({ roughness: 0.6, envMapIntensity: 0.6 }); for (const k of [-1, 1]) { const g = new THREE.BoxGeometry(0.17, 1.75, 0.13, 1, 1, 1), x = mesh(g, pootM, staan); x.position.set(k * 0.5, -0.72, -0.22); x.rotation.z = k * 0.56; }
  { const x = mesh(new THREE.BoxGeometry(0.2, 0.2, 0.34), pootM, staan); x.position.set(0, 0, -0.2); const s = []; const r = rnd(3); for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { const g = new THREE.SphereGeometry(0.12 + r() * 0.1, 14, 10); g.scale(1.3, 0.62, 1); g.translate(k * (0.92 + (r() - 0.5) * 0.4), GROND + 0.06, -0.16 + r() * 0.3); s.push(g); } wielSpul.push(mesh(samen(s), grondM, scene)); }

  const vlekG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), vlek = (x, z, w, d, k) => { const m = new THREE.Mesh(vlekG, new THREE.MeshBasicMaterial({ map: gloedT, color: 0x1a2a66, transparent: true, opacity: k, depthWrite: false, toneMapped: false })); m.position.set(x, GROND + 0.03, z); m.scale.set(w, 1, d); m.renderOrder = 1; scene.add(m); return m; };
  const vlekKind = vlek(0, 1.5, 0.95, 1.5, 0.5); vlekKind.visible = false; vlekKind.position.y = GROND - 0.005; wielSpul.push(vlek(-0.93, -0.1, 1.1, 0.7, 0.42), vlek(0.93, -0.1, 1.1, 0.7, 0.42)); vlek(0, -0.1, 2.6, 0.9, leeg ? 0.55 : 0.3);

  // ---- prijzen op de vakken
  const VORM = prijsVormen(), vormen = new Map();
  function prijs(soort) { let v = vormen.get(soort); if (!v) { v = VORM[soort](); vormen.set(soort, v); } const g = new THREE.Group(); if (v.goud) { const m = new THREE.Mesh(v.goud, goud); m.castShadow = true; g.add(m); } if (v.verf) { const m = new THREE.Mesh(v.verf, verf); m.castShadow = true; g.add(m); } return g; }

  // ---- deeltjes: sneeuw, vonken of confetti; en een regen van munten als je wint
  const ND = 150, dG = new THREE.PlaneGeometry(1, 1), dM = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, toneMapped: false }), deel = new THREE.InstancedMesh(dG, dM, ND), dl = []; deel.frustumCulled = false; deel.renderOrder = 4; scene.add(deel);
  { const r = rnd(9); for (let i = 0; i < ND; i++) dl.push({ x: (r() - 0.5) * 7, y: r() * 6 - 2.4, z: -3 + r() * 5.4, s: 0.5 + r(), f: r() * 9, k: r() }); }
  const NM = 60, muntV = samen([new THREE.CylinderGeometry(0.075, 0.075, 0.02, 14)]), regen = new THREE.InstancedMesh(muntV, goud, NM), mu = Array.from({ length: NM }, () => ({ l: 0 })); regen.frustumCulled = false; regen.visible = false; scene.add(regen);
  const NP = 26, puf = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 10, 8), grondM, NP), pu = Array.from({ length: NP }, () => ({ l: 0 })); puf.frustumCulled = false; puf.visible = false; scene.add(puf);
  const knalM = new THREE.MeshBasicMaterial({ map: gloedT, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 }), knalV = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), knalM); knalV.renderOrder = 6; scene.add(knalV);
  const DO = { uK: { value: 0 }, uT: { value: 0 }, uC: { value: new THREE.Color(0xffe27a) }, uM: { value: new THREE.Vector2() } }, doekV = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), new THREE.ShaderMaterial({ uniforms: DO, transparent: true, depthWrite: false, depthTest: false, vertexShader: 'varying vec2 v; void main() { v = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `
    varying vec2 v; uniform float uK, uT; uniform vec3 uC; uniform vec2 uM;
    void main() { vec2 p = v - uM; float r = length(p), a = atan(p.x, p.y), s = smoothstep(-.1, .1, sin(a * 8. + uT * .7)), g = exp(-r * 2.1); vec3 c = mix(vec3(.02, .03, .09), uC, clamp(g * .85 + s * exp(-r * 1.25) * .75, 0., 1.)); gl_FragColor = vec4(c, uK * mix(.74, .92, g)); 
    #include <colorspace_fragment>
    }` })); doekV.position.z = 1.2; doekV.renderOrder = 5; doekV.visible = false; scene.add(doekV);
  const planeet = new THREE.Group(); { const b = new THREE.Mesh(kleur(new THREE.SphereGeometry(0.62, 28, 20), (x, y) => { const k = 0.8 + 0.2 * Math.sin(y * 19 + x * 2); return [0.95 * k, 0.42 * k, 0.8 * k]; }), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })), r = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.16, 48), new THREE.MeshBasicMaterial({ color: 0xffd8a0, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })); r.rotation.set(1.2, 0.3, 0); planeet.add(b, r); planeet.position.set(-1.7, 2.5, -6); scene.add(planeet); }

  rig.visible = !leeg; for (const x of wielSpul) x.visible = !leeg;
  let nu = null, dood = false, naam = '', maal = 0, prijzen = [], hoek = 0, buig = 0, buigV = 0, win = -1, los = null, kind = null, sterk = 0;

  // ---- de rand en de versiering buiten de rand: hier ziet elk rad er echt anders uit
  function sieraad(id) {
    for (const m of [rand, sier, sierGoud]) if (m) { wiel.remove(m); m.geometry.dispose(); } rand = sier = sierGoud = null; const w = rnd(5), rondom = (n, f, r = 1.12, s = 0) => Array.from({ length: n }, (_, i) => { const a = (i + s) / n * TAU, g = f(i, a); g.rotateZ(-a); g.translate(Math.sin(a) * r, Math.cos(a) * r, 0); return g; });
    const kr = { hout: (x, y, z) => { const a = Math.atan2(x, y) / TAU + 0.5, p = Math.floor(a * 16), k = 0.75 + ((p * 37) % 11) / 32, n = 1 + Math.sin(a * 900 + z * 40) * 0.03; void n; return [0.42 * k, 0.2 * k, 0.075 * k]; }, ijs: (x, y, z) => { const k = 0.75 + 0.35 * Math.sin(Math.atan2(x, y) * 17 + z * 30); return [0.35 * k, 0.78 * k, 1.05 * k]; },
      snoep: (x, y, z) => { const a = Math.atan2(x, y) / TAU * 26 + z * 7 + Math.hypot(x, y) * 5, s = ((a % 1) + 1) % 1; return s < 0.5 ? [0.92, 0.06, 0.22] : [1, 0.97, 0.98]; }, kermis: (x, y, z) => { const a = Math.atan2(x, y) / TAU * 24, s = (((a + 0.25) % 1) + 1) % 1; void z; return s < 0.5 ? [0.78, 0.04, 0.04] : [1, 0.55, 0.03]; },
      vuur: (x, y, z) => { const q = Math.sin(x * 23 + z * 9) * Math.cos(y * 21 - x * 7) + Math.sin(y * 13 + x * 11) * 0.5, k = clamp(1 - Math.abs(q) * 5.5, 0, 1); return [0.06 + k * 2.4, 0.035 + k * 0.7, 0.035 + k * 0.05]; }, ruimte: (x, y, z) => { const a = Math.abs(((Math.atan2(x, y) / TAU * 12) % 1 + 1) % 1 - 0.5); void z; return a < 0.06 ? [0.1, 0.9, 1.4] : [0.09, 0.1, 0.24]; }, goud: () => [1, 1, 1] }[id];
    rand = mesh(ring(RAND, id === 'snoep' || id === 'kermis' ? 288 : 144, kr), id === 'goud' ? goud : randM); const cap = (r, l, k) => { const g = new THREE.CapsuleGeometry(r, l, 5, 12); return k == null ? g : kleur(g, k); };
    let s = [], g = [];
    if (id === 'hout') s = rondom(8, () => { const pr = [[0, 0], [0.035, 0], [0.05, 0.05], [0.032, 0.09], [0.055, 0.17], [0.046, 0.24], [0, 0.27]].map(([a, b]) => new THREE.Vector2(a, b)); return kleur(new THREE.LatheGeometry(pr, 14), 0x8a4a1c); }, 1.1);
    if (id === 'ijs') s = rondom(26, (i) => { const h = [0.24, 0.12, 0.18, 0.1][i % 4] * (0.9 + w() * 0.3), q = new THREE.ConeGeometry(0.05 + h * 0.12, h, 5); q.rotateY(w() * 3); q.translate(0, h / 2 - 0.02, (w() - 0.5) * 0.08); return kleur(q, i % 2 ? 0x9fe9ff : 0x4fc3f5); }, 1.1);
    if (id === 'snoep') s = rondom(16, (i) => { if (i % 2) return kleur(new THREE.SphereGeometry(0.062, 16, 12).translate(0, 0.035, 0), [0x22c9b2, 0x8b57f5, 0xffc928, 0xff4fa0][(i >> 1) % 4]); const st = kleur(cap(0.013, 0.09).translate(0, 0.06, 0), 0xffffff), b = new THREE.CylinderGeometry(0.085, 0.085, 0.05, 26, 1); b.rotateX(Math.PI / 2); b.translate(0, 0.17, 0); const q = samen([st, kleur(b, (x, y) => { const a = Math.atan2(x, y - 0.17), r = Math.hypot(x, y - 0.17); return ((a / TAU * 3 + r * 9) % 1 + 1) % 1 < 0.5 ? [1, 0.12, 0.42] : [1, 0.95, 0.97]; })]); return q; }, 1.1);
    if (id === 'kermis') s = rondom(24, (i) => { if (i % 2) { const v = new THREE.Shape(); v.moveTo(-0.055, 0); v.lineTo(0.055, 0); v.lineTo(0, 0.13); v.closePath(); return kleur(dik(v, 0.012, 0.004, 1), [0x2f7de1, 0x23b26d, 0xff4f9e, 0xffc928][(i >> 1) % 4]); } return kleur(new THREE.SphereGeometry(0.052, 16, 12).translate(0, 0.045, 0), 0xfff2b8); }, 1.11);
    if (id === 'vuur') s = rondom(28, (i) => { const h = 0.16 + ((i * 7) % 5) * 0.035, q = new THREE.ConeGeometry(0.058, h, 7, 3), p = q.attributes.position; for (let j = 0; j < p.count; j++) { const y = p.getY(j) / h + 0.5; p.setX(j, p.getX(j) + Math.sin(y * 4 + i) * 0.03 * y); } q.translate(0, h / 2 - 0.01, 0); return kleur(q, (x, y) => { const k = clamp(y / h, 0, 1); return [2.2, mix(1.1, 0.16, k), mix(0.2, 0.01, k)]; }); }, 1.1);
    if (id === 'ruimte') { s = rondom(8, (i) => { const q = new THREE.SphereGeometry(0.07 - (i % 2) * 0.018, 18, 12); q.translate(0, 0.1, 0); return kleur(q, [0xff7ab8, 0x5fe0ff, 0xffc928, 0x9a7cff][i % 4]); }, 1.11); g = rondom(4, () => { const q = new THREE.TorusGeometry(0.105, 0.012, 8, 30); q.scale(1, 0.32, 1); q.rotateZ(0.4); q.translate(0, 0.1, 0); return q; }, 1.11); }
    if (id === 'goud') { g = rondom(16, (i) => { const h = i % 2 ? 0.13 : 0.25, v = new THREE.Shape(); v.moveTo(-0.085, 0); v.quadraticCurveTo(-0.05, h * 0.35, 0, h); v.quadraticCurveTo(0.05, h * 0.35, 0.085, 0); v.closePath(); return dik(v, 0.05, 0.014, 2); }, 1.1); s = rondom(8, (i) => { const q = new THREE.OctahedronGeometry(0.045, 1); q.translate(0, 0.27, 0.0); return kleur(q, [0xff2f6a, 0x2fd6ff][i % 2]); }, 1.1); }
    if (s.length) { sierM = sierM || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, envMapIntensity: 0.9 }); sier = mesh(samen(s), id === 'vuur' ? (sieraad.vlam = sieraad.vlam || new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })) : sierM); }
    if (g.length) sierGoud = mesh(samen(g), goud);
  }
  // de lucht, het licht, de bergen en de sneeuw schuiven naar de kleuren van het rad dat er staat (k = 1: meteen)
  const KK = new THREE.Color(), VL = [[LU.cT.value, 'boven'], [LU.cM.value, 'midden'], [LU.cL.value, 'onder'], [LU.cS.value, 'straal'], [zon.color, 'zon'], [lucht.color, 'lucht'], [lucht.groundColor, 'onder'], [tegen.color, 'tegen'], [grondM.color, 'sneeuw']];
  function meng(k) { for (const [c, w] of VL) c.lerp(KK.setHex(nu[w]), k); panoM.color.lerp(KK.setRGB(...nu.verte), k); for (const [u, w] of [[LU.uSter, 'ster'], [LU.uNo, 'noord'], [LU.uLa, 'lava']]) u.value += ((nu[w] || 0) - u.value) * k; sterk += (nu.sterk - sterk) * k; }
  // een rad neerzetten: id uit LOOK, wat er op elk vak ligt [[soort, tekst], ...] en de vermenigvuldiger op de naaf
  function zet(id, vak, m, meteen = true) {
    naam = id; nu = LOOK[id]; if (leeg) { planeet.visible = !!nu.planeet; if (meteen) meng(1); return; } sieraad(id); pootM.color.setHex(nu.poot); planeet.visible = !!nu.planeet; if (meteen) meng(1);
    vakM.forEach((v, i) => { v.color.set(nu.vak[i]); const g = nu.vak[i] === G8; v.metalness = g ? 0.85 : 0; v.roughness = g ? 0.28 : 0.34; v.envMapIntensity = g ? 1.25 : 0.5; });
    for (const p of prijzen) p.parent && p.parent.remove(p); for (const o of vakken) for (const c of [...o.children]) if (c.userData.label) { o.remove(c); c.geometry.dispose(); c.material.map.dispose(); c.material.dispose(); }
    prijzen = vak.map(([soort, txt], i) => {
      const o = vakken[i], a = o.userData.m, p = prijs(soort), kist = soort === 'kist', r = txt ? (kist ? 0.665 : 0.69) : 0.63, s = kist ? 0.4 : txt ? 0.33 : 0.37; p.position.set(Math.sin(a) * r, Math.cos(a) * r, 0.17); p.rotation.set(0, 0, -a); p.scale.setScalar(s); p.userData = { r, a, s, z: 0.17 }; o.add(p);
      if (txt) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.15), new THREE.MeshBasicMaterial({ map: letters(txt, { w: 256, h: 128, maat: 92 }), transparent: true, depthWrite: false, toneMapped: false })); m.position.set(Math.sin(a) * 0.42, Math.cos(a) * 0.42, 0.105); m.rotation.z = -a; m.userData.label = true; o.add(m); }
      return p;
    });
    zetMaal(m); win = -1; for (const o of vakken) { o.position.set(0, 0, 0); o.scale.setScalar(1); o.userData.uit = 0; } if (los) { scene.remove(los); los = null; } vakM.forEach((v) => { v.emissive.setHex(0); });
  }
  function zetMaal(m) { maal = m; if (naafM.map) naafM.map.dispose(); naafM.map = doek(256, 256, (x) => { const g = x.createRadialGradient(128, 110, 10, 128, 128, 140); const k = m >= 7 ? ['#ffe27a', '#f0a000'] : ['#ff5a4a', '#b5121e']; g.addColorStop(0, k[0]); g.addColorStop(1, k[1]); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = '#16202e'; x.fillStyle = '#fff'; const zet2 = (tx, px, cx, cy, l) => { x.font = `900 ${px}px ${FONT}`; x.textAlign = 'center'; x.lineWidth = l; x.strokeText(tx, cx, cy); x.fillText(tx, cx, cy); }; zet2('×', 104, m > 9 ? 58 : 74, 142, 20); zet2(String(m), m > 9 ? 124 : 158, m > 9 ? 158 : 156, 136, 24); }); naafM.needsUpdate = true; }

  // het rad staat op het scherm met zijn midden op (cx, cy) en straal r, in punten van een venster van w bij h
  function kader(cx, cy, r, w, h, liggend) { T.basis = { cx, cy, r, w, h, liggend }; }
  const V = new THREE.Vector3(), N = new THREE.Vector3(), E = new THREE.Euler(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
  function camera() {
    const b = T.basis, z = T.zoom, ez = z * z * (3 - 2 * z), r = b.r * mix(1, b.liggend ? 1.75 : 1.7, ez) * (1 + T.druk * 0.03), doelY = mix(b.cy, b.cy + b.r * (b.liggend ? 1.2 : 0.95), ez), cx = b.cx;
    const D = b.h / (2 * r * Math.tan(cam.fov * Math.PI / 360)); cam.aspect = b.w / b.h; const tr = T.tril; cam.position.set(Math.sin(T.t * 0.5) * 0.06 + Math.sin(T.t * 61) * tr * 0.02, 0.28 + Math.sin(T.t * 0.37) * 0.03 + Math.sin(T.t * 47) * tr * 0.02, D); cam.lookAt(0, 0, 0);
    cam.setViewOffset(b.w, b.h, b.w / 2 - cx, b.h / 2 - doelY, b.w, b.h); cam.updateProjectionMatrix(); LU.uC.value.set(cx / b.w, 1 - doelY / b.h); LU.uR.value = r / b.h; LU.uA.value = cam.aspect;
  }
  // van een punt op het scherm naar de scène, op diepte z (de camera staat iets hoger dan het midden van het rad)
  const diep = (sx, sy, z) => { const b = T.basis, D = cam.position.z, u = 2 * Math.tan(cam.fov * Math.PI / 360) / b.h; return [(sx - b.cx) * u * (D - z), (b.cy - sy) * u * (D - z) + 0.28 * z / D, u * (D - z)]; };
  // waar iets op het scherm staat (punten van het venster)
  const punt = (x, y, z) => { cam.updateMatrixWorld(); V.set(x, y, z).project(cam); return [(V.x + 1) / 2 * T.basis.w, (1 - V.y) / 2 * T.basis.h]; };

  function beeld(dt) {
    T.t += dt; const t = T.t; rig.position.set(T.x, T.y, 0); doekV.visible = T.doek > 0.004; DO.uK.value = T.doek; DO.uT.value = t; LU.uT.value = t; T.tril *= Math.exp(-6 * dt); T.flits *= Math.exp(-5 * dt); LU.uW.value = T.flits * 0.55; meng(1 - Math.exp(-7 * dt)); LU.uS.value = sterk * T.straal * (1 + 0.12 * Math.sin(t * 1.7));
    wiel.rotation.z = -hoek; buigV += (-buig * 900 - buigV * 26) * dt; buig += buigV * dt; pijl.rotation.z = clamp(buig, -0.75, 0.75);
    // lampjes: een looplicht dat meedraait, of allemaal samen als je wint
    const a = lampen.instanceColor.array, c = lichtG.attributes.color.array, [k1, k2] = nu.lamp, q = win >= 0; for (let i = 0; i < PINNEN; i++) { const aan = q ? (Math.floor(t * 9) + i) % 2 === 0 : (i + Math.floor(t * (3 + Math.abs(T.u) * 1.2))) % 3 === 0; KL.setHex(aan ? k1 : k2); const h = (aan ? 1.5 : 0.62) * (1 - T.slot * 0.6); a[i * 3] = KL.r * h; a[i * 3 + 1] = KL.g * h; a[i * 3 + 2] = KL.b * h; const l = (aan ? 0.8 : 0.12) * (1 - T.slot); c[i * 3] = KL.r * l; c[i * 3 + 1] = KL.g * l; c[i * 3 + 2] = KL.b * l; } lampen.instanceColor.needsUpdate = true; lichtG.attributes.color.needsUpdate = true;
    // prijzen wiebelen een beetje, het winnende vak komt naar voren en de andere worden donker
    prijzen.forEach((p, i) => { if (p === los) return; const u = p.userData; p.rotation.set(Math.sin(t * 1.6 + i) * 0.1, Math.sin(t * 1.3 + i * 1.7) * 0.28, -u.a); });
    vakken.forEach((o, i) => { const d = win < 0 ? 0 : i === win ? 1 : -1, v = o.userData; v.uit += (d - v.uit) * (1 - Math.exp(-9 * dt)); const x = Math.max(0, v.uit), n = Math.max(0, -v.uit); o.position.set(Math.sin(v.m) * 0.05 * x, Math.cos(v.m) * 0.05 * x, 0.1 * x); vakM[i].color.set(nu.vak[i]).multiplyScalar(1 - n * 0.68 - T.slot * 0.32); if (i === win) vakM[i].emissive.set(nu.vak[i]).multiplyScalar(0.25 + 0.2 * Math.sin(t * 9)); });
    if (naam === 'vuur' && sier) sier.scale.set(1 + Math.sin(t * 11) * 0.012, 1 + Math.sin(t * 13 + 1) * 0.012, 1);
    planeet.rotation.y = t * 0.12;
    // deeltjes
    const s0 = nu.deel; dl.forEach((d, i) => { if (s0 === 1) { d.y += dt * (0.5 + d.s * 0.7); d.x += Math.sin(t * 1.5 + d.f) * dt * 0.3; if (d.y > 3.6) d.y = -1.6; S.setScalar(0.022 * d.s * (0.6 + 0.4 * Math.sin(t * 8 + d.f))); E.set(0, 0, d.f); KL.setHex(d.k > 0.5 ? 0xffb02a : 0xff5a10); } else { d.y -= dt * (s0 === 2 ? 0.35 + d.s * 0.3 : 0.3 + d.s * 0.35); d.x += Math.sin(t * 0.8 + d.f) * dt * 0.16; if (d.y < -2.3) d.y = 3.6; if (s0 === 2) { S.set(0.05 * d.s, 0.03 * d.s, 1); E.set(t * 2 * d.s + d.f, t * 1.4 + d.f, d.f); KL.setHex([0xff4fa0, 0xffd23a, 0x35d6ff, 0x5dff8a, 0xffffff][i % 5]); } else { S.setScalar(0.026 * d.s); E.set(0, 0, 0.8); KL.setHex(0xffffff); } } M4.compose(V.set(d.x, d.y, d.z), Q.setFromEuler(E), S); deel.setMatrixAt(i, M4); deel.setColorAt(i, KL); }); deel.instanceMatrix.needsUpdate = true; deel.instanceColor.needsUpdate = true;
    // muntenregen
    let leeft = 0; mu.forEach((m, i) => { if (m.l > 0) { m.l -= dt; m.vy -= 7.5 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; m.a += m.w * dt; if (m.y < GROND + 0.03) { m.y = GROND + 0.03; m.vy *= -0.42; m.vx *= 0.7; m.vz *= 0.7; m.w *= 0.6; } leeft++; M4.compose(V.set(m.x, m.y, m.z), Q.setFromEuler(E.set(m.a, m.a * 0.7 + i, 0)), S.setScalar(Math.min(1, m.l * 3) * m.s)); } else M4.makeScale(0, 0, 0); regen.setMatrixAt(i, M4); }); regen.visible = leeft > 0; if (leeft) regen.instanceMatrix.needsUpdate = true;
    if (puf.visible) { let n = 0; pu.forEach((m, i) => { if (m.l > 0) { m.l -= dt; m.x += m.vx * dt; m.y = Math.max(GROND, m.y + m.vy * dt); m.z += m.vz * dt; m.vy -= 2.4 * dt; m.vx *= 1 - 1.6 * dt; n++; M4.compose(V.set(m.x, m.y, m.z), Q.identity(), S.setScalar(m.s * Math.sin(Math.min(1, m.l / 0.7) * Math.PI * 0.5) * Math.min(1, (1.05 - m.l) * 6))); } else M4.makeScale(0, 0, 0); puf.setMatrixAt(i, M4); }); puf.instanceMatrix.needsUpdate = true; puf.visible = n > 0; }
    if (knalM.opacity > 0.002) { knalM.opacity *= Math.exp(-4.5 * dt); knalV.scale.multiplyScalar(1 + dt * 3.2); }
    if (kind) kind.beeld(dt, t);
    camera();
  }
  // Laag 0 = de wereld en het rad, laag 1 = wat vóór het donkere doek staat: de prijs, de munten en je sleeër. Ligt het doek er, dan wordt er in twee keer getekend.
  const voor = (o) => { o.traverse((m) => m.layers.set(1)); return o; }; for (const l of [zon, lucht, tegen]) l.layers.enable(1); for (const o of [regen, knalV]) voor(o);
  function teken() {
    const au = renderer.autoClear, sm = renderer.shadowMap.autoUpdate, be = renderer.toneMappingExposure; renderer.autoClear = true; renderer.shadowMap.autoUpdate = true; renderer.toneMappingExposure = 1; renderer.setRenderTarget(null);
    if (T.doek > 0.004) { cam.layers.set(0); renderer.render(scene, cam); renderer.autoClear = false; renderer.shadowMap.autoUpdate = false; renderer.clearDepth(); cam.layers.set(1); renderer.render(scene, cam); } else { cam.layers.enableAll(); renderer.render(scene, cam); }
    renderer.autoClear = au; renderer.shadowMap.autoUpdate = sm; renderer.toneMappingExposure = be;
  }

  return { scene, cam, T, zet, goudStof: goud, verfStof: verf, GROND, grondY, diep, zetMaal, kader, beeld, teken, punt, prijs, camera, naafPunt: () => punt(0, 0, 0.2),
    draai(h) { hoek = h; }, tikPijl(kracht) { buigV += kracht; }, duwPijl(b) { if (b > 0 ? buig < b : b < 0 ? buig > b : false) { buig = b; buigV = 0; } },   // een pin duwt de pijl opzij; laat hij los, dan veert hij terug hoek: () => hoek,
    // het vak wint: de andere vakken worden donker, dit komt naar voren
    winst(i) { win = i; T.flits = 1; T.tril = 1; },
    // de prijs komt van het rad los en zweeft naar het midden, vlak voor de camera. u = 0..1, waar = [x, y] op het scherm, maat = hoogte in punten
    pak(i) { const p = prijzen[i]; if (los) return los; p.updateWorldMatrix(true, false); p.getWorldPosition(V); const v0 = V.clone(), q0 = new THREE.Quaternion(); p.getWorldQuaternion(q0); const s0 = p.userData.s; p.parent.remove(p); scene.add(p); p.position.copy(v0); p.quaternion.copy(q0); los = p; p.userData.v0 = v0; p.userData.q0 = q0; p.userData.s0 = s0; return voor(p); },
    zweef(u, waar, maat, wiebel = 0) {
      if (!los) return; const z = 1.9, d = los.userData, [zx, zy, m] = diep(waar[0], waar[1], z), q = diep(waar[0], waar[1], 1.2); DO.uM.value.set(q[0], q[1]);
      los.position.set(mix(d.v0.x, zx, u), mix(d.v0.y, zy, u) + Math.sin(u * Math.PI) * 0.25, mix(d.v0.z, z, u)); los.scale.setScalar(mix(d.s0, maat * m, u)); los.quaternion.copy(d.q0).slerp(Q.setFromEuler(E.set(0.14 * u, u * TAU * 2 + wiebel, 0)), Math.min(1, u * 1.4)); },
    gloed(sx, sy) { const q = diep(sx, sy, 1.2); DO.uM.value.set(q[0], q[1]); },   // het midden van de stralen op het donkere doek
    // waar het mannetje moet staan om op het scherm met zijn slee op (sx, sy) te staan en hoog punten groot te zijn
    plaats(sx, sy, hoog, z = 1.5) { const q = diep(sx, sy, z); return { x: q[0], op: q[1] - GROND, z, s: hoog * q[2] / kind.lang }; },
    // hetzelfde, maar dan op de sneeuw: zoek hoe ver naar achteren de sneeuw op dat punt van het scherm ligt
    opSneeuw(sx, sy, hoog) { let z = 0.8, b = 9; for (let q = 0.8; q > -5; q -= 0.05) { const p = diep(sx, sy, q), v = Math.abs(GROND + grondY(p[0], q) - p[1]); if (v < b) { b = v; z = q; } } const p = diep(sx, sy, z); return { x: p[0], z, s: hoog * p[2] / kind.lang }; },
    weg() { if (los) { scene.remove(los); los = null; } },
    knal(x, y, z, hex = 0xffffff, s = 1) { knalM.color.setHex(hex); knalM.opacity = 1; knalV.scale.setScalar(s); knalV.position.set(x, y, z); },
    wolk() { puf.visible = true; pu.forEach((m, i) => { const k = i % 2 ? 1 : -1, a = Math.random(); Object.assign(m, { l: 0.65 + a * 0.4, x: k * (0.25 + Math.random() * 0.75), y: GROND + 0.05, z: Math.random() * 0.8 - 0.3, vx: k * (0.6 + Math.random() * 1.9), vy: 0.5 + Math.random() * 1.1, vz: 0.3 + Math.random() * 0.9, s: 0.7 + Math.random() * 1.1 }); }); },
    munten(n = NM, x = 0, y = 0, z = 1.2) { for (let i = 0; i < Math.min(n, NM); i++) { const a = Math.random() * TAU, v = 0.4 + Math.random() * 1.5; Object.assign(mu[i], { l: 1.6 + Math.random() * 1.2, x, y, z, vx: Math.cos(a) * v, vy: 1.6 + Math.random() * 2.6, vz: Math.sin(a) * v * 0.6 + 0.3, a: Math.random() * 6, w: 6 + Math.random() * 12, s: 0.8 + Math.random() * 0.8 }); } },
    // je eigen sleeër voor het rad (een kopie uit de wereld van het spel): staat op de sneeuw, kijkt naar het rad
    zetKind(g) { if (kind) scene.remove(kind.g); kind = null; if (!g) return; const o = new THREE.Group(); o.add(g); scene.add(voor(o)); g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); kind = { g: o, in: g, x: 0, z: 1.5, s: 0.6, v: 0, y: 0, kijk: 0, draai: 0, rol: 0, op: 0, plat: 0, lang: new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()).y || 1.6, beeld(dt, t) { this.v -= 9 * dt; this.y = Math.max(0, this.y + this.v * dt); if (this.y === 0) this.v = 0; this.rol *= Math.exp(-3 * dt); const gy = grondY(this.x, this.z); this.plat += ((this.op ? 1 : 0) - this.plat) * (this.op ? 1 : 1 - Math.exp(-9 * dt)); o.position.set(this.x, GROND + (this.op ? 0 : gy) + this.y + this.op, this.z);
      o.quaternion.setFromUnitVectors(V.set(0, 1, 0), N.set((gy - grondY(this.x + 0.3, this.z)) / 0.3 * (1 - this.plat), 1, (gy - grondY(this.x, this.z + 0.3)) / 0.3 * (1 - this.plat)).normalize()); o.scale.setScalar(this.s); vlekKind.visible = !this.op; vlekKind.position.x = this.x; vlekKind.position.z = this.z; vlekKind.position.y = GROND + gy + 0.03; vlekKind.quaternion.copy(o.quaternion); vlekKind.scale.set(1.6 * this.s, 1, 2.5 * this.s); vlekKind.material.opacity = 0.5 / (1 + this.y * 3); g.rotation.set(0, this.kijk + this.draai, Math.sin(t * 1.4) * 0.012 + this.rol); } }; return kind; },
    kind: () => kind, look: () => nu,
    dispose() { dood = true; if (kind) scene.remove(kind.g); const ms = new Set(); scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material) ms.add(o.material); if (o.isLight && o.dispose) o.dispose(); }); for (const m of ms) { if (m.map) m.map.dispose(); m.dispose(); } for (const v of vormen.values()) for (const k in v) v[k].dispose(); for (const x of weg) x.dispose(); scene.clear(); } };
}
