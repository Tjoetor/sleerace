// De Ruimte (23 dec). Eén wereld met zeven gezichten: W.basis kiest welk (ruimteWereld onderaan, via `per` in werelden.js).
//   mars      een rood woestijnland met kraters, glazen koepels en een raket aan de finish
//   saturn    de baan ís de ring: onder je schuiven de banden voorbij, voor je uit komt de planeet op
//   station   metalen dek met de aarde onder je
//   regen     gloeiende tegels in een paarse nevel vol vallende sterren
//   ontvoer   de Boerenberg 's nachts, met graancirkels en een moederschip
//   gat       alles draait om het zwarte gat; de gloeiende schijf ligt onder de spiraal
//   bruimte   het baaslevel van de Alien, boven zijn eigen planeet
// saturn, station, regen, gat en bruimte zweven (zweefbaan.js): geen land, wel een hemel rondom, ook onder je.
import { ruimteModellen } from './ruimtemodel.js';
import { zetten, land, langs, toeval, horizon, poorten, DIEPTE } from './wereldhulp.js';
import { WERELDEN } from './werelden.js';

const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rgb = (k, a = 1) => `rgba(${(k >> 16) & 255},${(k >> 8) & 255},${k & 255},${a})`, meng = (a, b, u) => [16, 8, 0].reduce((s, q) => s | (Math.round(((a >> q) & 255) * (1 - u) + ((b >> q) & 255) * u) << q), 0);
const rond = (x, w, R, f) => { for (const o of [-w, 0, w]) if (x + o > -R && x + o < w + R) f(x + o); };   // het beeld loopt rond: wat over de rand valt, komt aan de andere kant terug

// ---------- hemel ----------
// een nevel rondom (ook onder je): een band van gekleurde wolken met donker stof erin en een veld van kleine sterren
const nevel = ({ boven, midden, onder, wolken, zaad = 3, n = 120, breed = 0.24, golf = 0.13, sterk = 1 }) => (g, w, h) => {
  const r = toeval(zaad * 7 + 3), z = g.createLinearGradient(0, 0, 0, h); z.addColorStop(0, rgb(boven)); z.addColorStop(0.5, rgb(midden)); z.addColorStop(1, rgb(onder)); g.fillStyle = z; g.fillRect(0, 0, w, h);
  const wolk = (x, y, R, k, a) => rond(x, w, R, (X) => { const q = g.createRadialGradient(X, y, 0, X, y, R); q.addColorStop(0, rgb(k, a)); q.addColorStop(0.45, rgb(k, a * 0.5)); q.addColorStop(1, rgb(k, 0)); g.fillStyle = q; g.fillRect(X - R, y - R, R * 2, R * 2); }), Y = (u) => h * (0.47 + golf * Math.sin(u * 2 * PI + zaad) + golf * 0.4 * Math.sin(u * 4 * PI + zaad * 2));
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const u = r(); wolk(u * w, Y(u) + (r() + r() - 1) * breed * h, h * (0.04 + r() * 0.17), wolken[i % wolken.length], (0.06 + r() * 0.12) * sterk); }
  g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 46; i++) { const u = r(); wolk(u * w, Y(u) + (r() - 0.5) * breed * h * 0.7, h * (0.015 + r() * 0.06), onder, 0.14 + r() * 0.22); }
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 1700; i++) { const u = r(), v = r() < 0.6 ? Y(u) / h + (r() + r() - 1) * 0.2 : r(), q = r() < 0.92 ? 1 : 2; g.fillStyle = `rgba(255,255,255,${0.12 + r() * 0.5})`; g.fillRect(u * w, v * h, q, q); }
  g.globalCompositeOperation = 'source-over';
};
// alles van de hemel wordt vóór de baan getekend (in de ronde van de dichte dingen, met eigen menging), dus het kan er nooit overheen vallen
const achter = (THREE, o = {}) => ({ transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false, fog: false, toneMapped: false, ...o });
// een rond, zacht stipje voor sterren en stof
const stip = (THREE, doek) => new THREE.CanvasTexture(doek(32, 32, (g) => { const z = g.createRadialGradient(16, 16, 0, 16, 16, 16); z.addColorStop(0, 'rgba(255,255,255,1)'); z.addColorStop(0.35, 'rgba(255,255,255,0.95)'); z.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = z; g.fillRect(0, 0, 32, 32); }));
// iets dat met de camera meereist (een planeet, sterren, een vlak onder je)
const volg = (THREE, m, x = 0, y = 0, z = 0) => { const v = new THREE.Vector3(x, y, z); m.frustumCulled = false; m.onBeforeRender = (r, s, cam) => { m.position.setFromMatrixPosition(cam.matrixWorld).add(v); m.updateMatrixWorld(true); }; return m; };
function sterren({ THREE, scene, doek }, n, maat, { zaad = 7, onder = -1 } = {}) {
  const pos = [], kl = [], r = toeval(zaad), K = [[1, 1, 1], [0.72, 0.85, 1], [1, 0.86, 0.68], [1, 0.75, 0.92]];
  for (let i = 0; i < n; i++) { const a = r() * 2 * PI, y = onder + r() * (1 - onder), c = Math.sqrt(1 - y * y), k = 0.45 + r() * 0.55; pos.push(Math.cos(a) * c * 19500, y * 19500, Math.sin(a) * c * 19500); kl.push(...K[i % 4].map((v) => v * k)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(kl, 3));
  const p = volg(THREE, new THREE.Points(g, new THREE.PointsMaterial(achter(THREE, { vertexColors: true, size: maat * (maat > 3 ? 1.5 : 1.1), sizeAttenuation: false, map: stip(THREE, doek) })))); p.renderOrder = -7.6; scene.add(p);
}
// een schijf ver weg: az = links/rechts van de rijrichting (rad, rechts is plus), el = hoogte boven de horizon, straal in rad
// vast = az en el zijn die van de zon (zonOp): zo hangt de maan precies waar haar licht vandaan komt
function schijf(D, az, el, straal, maat, teken, orde = -7, vast = false) {
  const { THREE, W, F, scene, doek } = D, P = W.main; P.at(0, F); const x0 = F.x, z0 = F.z; P.at(W.sFinish, F); const a = vast ? az - PI / 2 : Math.atan2(F.z - z0, F.x - x0) + az, R = 18500;
  const t = new THREE.CanvasTexture(doek(maat, maat, teken)); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial(achter(THREE, { map: t })));
  volg(THREE, s, Math.cos(a) * Math.cos(el) * R, Math.sin(el) * R, Math.sin(a) * Math.cos(el) * R); s.scale.setScalar(Math.tan(straal) * R * 2 / 0.8); s.renderOrder = orde; scene.add(s); return { a, s };
}
// een planeet tekenen: straal = 0,8 van het halve doek. kl = kleuren van boven naar onder; vlek = kraters of wolken; licht = vanwaar de zon komt
const planeet = ({ kl, schuin = 0, lx = -0.5, ly = -0.55, gloed = 0xffffff, kraters = 0, stormen = 0, zaad = 4, fijn = 70, nacht = 0x05030f }) => (g, w) => {
  const m = w / 2, R = w * 0.4, r = toeval(zaad), q = g.createRadialGradient(m, m, R * 0.94, m, m, R * 1.22); q.addColorStop(0, rgb(gloed, 0.55)); q.addColorStop(0.35, rgb(gloed, 0.2)); q.addColorStop(1, rgb(gloed, 0)); g.fillStyle = q; g.fillRect(0, 0, w, w);
  g.save(); g.beginPath(); g.arc(m, m, R, 0, 6.3); g.clip(); g.translate(m, m); g.rotate(schuin);
  if (kl.length > 1) for (let i = 0; i < fijn; i++) { const u = i / fijn, f = u * (kl.length - 1), a = Math.floor(f), k = meng(kl[a], kl[Math.min(kl.length - 1, a + 1)], f - a), s = 0.9 + r() * 0.2; g.fillStyle = rgb([16, 8, 0].reduce((v, o) => v | (Math.min(255, Math.round(((k >> o) & 255) * s)) << o), 0)); g.beginPath(); g.ellipse(0, (u * 2 - 1) * R * 1.02 + R * 0.5, R * 1.3, R * 0.56, 0, 0, 6.3); g.fill(); }   // elke band is een ellips: zo buigen ze mee met de bol
  else { g.fillStyle = rgb(kl[0]); g.fillRect(-R, -R, R * 2, R * 2); }
  for (let i = 0; i < stormen; i++) { const x = (r() - 0.5) * R * 1.3, y = (r() - 0.5) * R * 1.2, L = R * (0.06 + r() * 0.12); g.fillStyle = rgb(kl[0], 0.7); g.beginPath(); g.ellipse(x, y, L, L * 0.45, 0, 0, 6.3); g.fill(); g.fillStyle = rgb(kl[kl.length - 1], 0.6); g.beginPath(); g.ellipse(x, y, L * 0.6, L * 0.24, 0, 0, 6.3); g.fill(); }
  for (let i = 0; i < kraters; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * R * 0.95, L = R * (0.03 + r() * r() * 0.16), k = Math.sqrt(1 - (d / R) ** 2); g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(a); g.scale(Math.max(0.3, k), 1); g.fillStyle = 'rgba(0,0,0,0.2)'; g.beginPath(); g.arc(0, 0, L, 0, 6.3); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = L * 0.18; g.beginPath(); g.arc(0, 0, L, 0, 6.3); g.stroke(); g.restore(); }
  g.rotate(-schuin); const s = g.createRadialGradient(lx * R * 0.8, ly * R * 0.8, R * 0.25, lx * R * 0.35, ly * R * 0.35, R * 1.45); s.addColorStop(0, 'rgba(255,255,255,0.22)'); s.addColorStop(0.3, 'rgba(255,255,255,0)'); s.addColorStop(0.62, rgb(nacht, 0.42)); s.addColorStop(1, rgb(nacht, 0.96)); g.fillStyle = s; g.fillRect(-R * 1.1, -R * 1.1, R * 2.2, R * 2.2); g.restore();
};

// ---------- wat er onder je ligt ----------
// een stuk van een planeet: een kap van een bol, met de getekende kaart recht van boven. De horizon ligt `zak` rad onder ooghoogte. draai = rad per seconde
function bolkap({ THREE, scene, doek }, teken, { zak = 0.42, draai = 0.004, maat = 1024 } = {}) {
  const R = 9000, r0 = R * Math.sin(zak), H = R / Math.cos(zak) - R, N = 40, J = 10, pos = [0, 0, 0], uv = [0.5, 0.5], idx = [];
  for (let j = 1; j <= J; j++) for (let i = 0; i < N; i++) { const th = zak * j / J, a = i / N * 2 * PI, q = R * Math.sin(th); pos.push(Math.cos(a) * q, R * Math.cos(th) - R, Math.sin(a) * q); uv.push(0.5 + Math.cos(a) * q / r0 / 2, 0.5 + Math.sin(a) * q / r0 / 2); }
  for (let i = 0; i < N; i++) idx.push(0, 1 + (i + 1) % N, 1 + i); for (let j = 0; j < J - 1; j++) for (let i = 0; i < N; i++) { const a = 1 + j * N + i, b = 1 + j * N + (i + 1) % N; idx.push(a, b, a + N, b, b + N, a + N); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const t = new THREE.CanvasTexture(doek(maat, maat, teken)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial(achter(THREE, { map: t, side: THREE.DoubleSide }))), t0 = performance.now(), v = -H; m.renderOrder = -6; m.frustumCulled = false; scene.add(m);
  m.onBeforeRender = (r, s, cam) => { m.position.setFromMatrixPosition(cam.matrixWorld); m.position.y += v; m.rotation.y = (performance.now() - t0) / 1000 * draai; m.updateMatrixWorld(true); }; return m;
}
// de aarde van bovenaf: oceaan, land, woestijn en wolken in krullen; aan de rand de blauwe dampkring
const aardkaart = ({ zee = 0x1a63c8, diep = 0x0d3a96, ondiep = 0x35b0e0, land1 = 0x4fae4a, land2 = 0xc9b06a, land3 = 0x2f8a44, wolk = 0xffffff, lucht = 0x9fe6ff, zaad = 5, wolken = 60, steden = null } = {}) => (g, w) => {
  const r = toeval(zaad), m = w / 2, z = g.createRadialGradient(m, m, 0, m, m, m); z.addColorStop(0, rgb(zee)); z.addColorStop(1, rgb(diep)); g.fillStyle = z; g.fillRect(0, 0, w, w);
  const vlek = (x, y, s, k, n, a = 1) => { g.fillStyle = rgb(k, a); for (let i = 0; i < n; i++) { const b = r() * 6.3, d = Math.sqrt(r()) * s; g.beginPath(); g.ellipse(x + Math.cos(b) * d, y + Math.sin(b) * d * 0.8, s * (0.12 + r() * 0.3), s * (0.1 + r() * 0.2), r() * 3, 0, 6.3); g.fill(); } };
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + r(), d = m * (0.18 + r() * 0.72), x = m + Math.cos(a) * d, y = m + Math.sin(a) * d, s = w * (0.06 + r() * 0.09), q = r() * 1e6; vlek(x, y, s * 1.16, ondiep, 26, 0.42); for (let j = 0; j < 5; j++) { const b = r() * 6.3; vlek(x + Math.cos(b) * s * 0.6, y + Math.sin(b) * s * 0.5, s * 0.55, land1, 26); } vlek(x + s * 0.2, y, s * 0.6, i % 2 ? land2 : land3, 14, 0.85); vlek(x - s * 0.3, y + s * 0.2, s * 0.45, land3, 8, 0.8); if (steden) for (let j = 0; j < 40; j++) { const b = r() * 6.3, e = Math.sqrt(r()) * s * 0.9; g.fillStyle = rgb(steden, 0.5 + r() * 0.5); const L = 1 + r() * 2.4; g.fillRect(x + Math.cos(b) * e, y + Math.sin(b) * e * 0.8, L, L); } }
  for (let i = 0; i < wolken; i++) { const x = r() * w, y = r() * w, L = w * (0.03 + r() * 0.1), a = r() * 0.8 - 0.4; for (let j = 0; j < 9; j++) { const u = j / 8 - 0.5; g.fillStyle = rgb(wolk, 0.16 + r() * 0.34); g.beginPath(); g.ellipse(x + u * L * 2.4, y + Math.sin(u * 3 + i) * L * 0.3 + (r() - 0.5) * L * 0.2, L * (0.18 + r() * 0.2), L * (0.07 + r() * 0.1), a, 0, 6.3); g.fill(); } }
  for (let i = 0; i < 2; i++) { const a = i * 2.7 + 0.7, x = m + Math.cos(a) * m * 0.52, y = m + Math.sin(a) * m * 0.52; for (let arm = 0; arm < 3; arm++) for (let j = 0; j < 26; j++) { const b = arm * 2.09 + j * 0.13, q = w * 0.004 + j * w * 0.0034, L = w * (0.012 + j * 0.0007) * (0.7 + r() * 0.7); g.save(); g.translate(x + Math.cos(b) * q, y + Math.sin(b) * q); g.rotate(b + 1.9); g.fillStyle = rgb(wolk, 0.5 - j * 0.013); g.beginPath(); g.ellipse(0, 0, L, L * 0.42, 0, 0, 6.3); g.fill(); g.restore(); } }   // twee cyclonen
  const l = g.createRadialGradient(m, m, m * 0.55, m, m, m); l.addColorStop(0, rgb(lucht, 0)); l.addColorStop(0.72, rgb(lucht, 0.34)); l.addColorStop(1, rgb(meng(lucht, 0xffffff, 0.35), 0.95)); g.fillStyle = l; g.fillRect(0, 0, w, w);
};
// de gloed van de dampkring net boven die horizon
const damprand = (D, zak, k, hoog = 0.12) => Object.assign(horizon(D, (g, w, h) => { const z = g.createLinearGradient(0, 0, 0, h); z.addColorStop(0, rgb(k, 0)); z.addColorStop(0.55, rgb(k, 0.18)); z.addColorStop(0.9, rgb(meng(k, 0xffffff, 0.4), 0.75)); z.addColorStop(1, rgb(0xffffff, 0.95)); g.fillStyle = z; g.fillRect(0, 0, w, h); }, { w: 4, h: 128, laag: -Math.tan(zak + 0.004), hoog: -Math.tan(zak) + hoog, orde: -5.9 }).material, achter(D.THREE));

// de ringen van Saturnus als een vlak onder je. De banden liggen vast in de ruimte, dus je ziet ze onder je door schuiven
function ringvlak({ THREE, W, F, scene, doek }, az, { diep = 60, D0 = 9000, dicht = 0x241a48 } = {}) {
  const P = W.main; P.at(0, F); const x0 = F.x, z0 = F.z; P.at(W.sFinish, F); const a = Math.atan2(F.z - z0, F.x - x0) + az, r = toeval(12), KL = [0xf4dcae, 0xe2b98a, 0xfff0d2, 0xc99a8a, 0xb58ab0, 0xf0cfa0, 0xd8a878, 0xe9c7c0];
  const band = new THREE.CanvasTexture(doek(1024, 4, (g, w, h) => { let x = 0, i = 0; while (x < w) { const b = 5 + r() * r() * 60, gat = i % 9 === 6; if (!gat) { g.fillStyle = rgb(KL[(i * 3 + (r() * 2 | 0)) % 8], 0.72 + r() * 0.28); g.fillRect(x, 0, b, h); for (let k = 0; k < b / 3; k++) { g.fillStyle = r() < 0.5 ? 'rgba(80,50,90,0.2)' : 'rgba(255,250,235,0.25)'; g.fillRect(x + r() * b, 0, 1 + r() * 1.6, h); } } x += gat ? 10 + r() * 14 : b; i++; } }));
  const korrel = new THREE.CanvasTexture(doek(256, 256, (g, w, h) => { g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 520; i++) { const x = r() * w, y = r() * h, R = 1.5 + r() * r() * 9, k = r(); rond(x, w, R, (X) => { for (const o of [-h, 0, h]) { g.fillStyle = 'rgba(40,30,60,0.55)'; g.beginPath(); g.ellipse(X + R * 0.35, y + o + R * 0.45, R, R * 0.8, 0, 0, 6.3); g.fill(); g.fillStyle = `rgb(${170 + k * 85 | 0},${170 + k * 85 | 0},${180 + k * 75 | 0})`; g.beginPath(); for (let j = 0; j < 7; j++) g.lineTo(X + Math.cos(j * 0.9) * R * (0.8 + (j * 5 % 3) * 0.12), y + o + Math.sin(j * 0.9) * R * 0.85); g.fill(); } }); } }));
  for (const t of [band, korrel]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; }
  const g = new THREE.CircleGeometry(14000, 48); g.rotateX(-PI / 2); const mid = new THREE.Vector2(x0 + Math.cos(a) * D0, z0 + Math.sin(a) * D0);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...achter(THREE), uniforms: { tB: { value: band }, tK: { value: korrel }, mid: { value: mid }, nevel: { value: new THREE.Color(dicht).convertLinearToSRGB() }, diep: { value: diep } },
    vertexShader: 'varying vec2 vP; varying vec2 vL; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xz; vL = position.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 vP; varying vec2 vL; uniform sampler2D tB, tK; uniform vec2 mid; uniform vec3 nevel; uniform float diep;
      void main() { float r = length(vP - mid), d = length(vL), b = r / 1500.0; float fp = fwidth(r); vec4 G = vec4(0.88, 0.75, 0.66, 0.92), c = mix(texture2D(tB, vec2(b, 0.5)), G, smoothstep(3.0, 26.0, fp)), c2 = mix(texture2D(tB, vec2(b * 0.137 + 0.3, 0.5)), G, smoothstep(26.0, 210.0, fp)), c3 = mix(texture2D(tB, vec2(b * 0.021 + 0.62, 0.5)), G, smoothstep(170.0, 1300.0, fp));
        float k = texture2D(tK, vP / 46.0).r, k2 = texture2D(tK, vP / 171.0 + 0.4).r; vec3 q = c.rgb * mix(vec3(1.0), c2.rgb * 1.25, 0.5) * mix(vec3(1.0), c3.rgb * 1.25, 0.4); q *= 0.72 + ((k - 0.54) * exp(-d / 260.0) * 0.75 + (k2 - 0.54) * exp(-d / 900.0) * 0.5 + 0.54) * 0.52;
        float ver = exp(-d / 5200.0); q = mix(nevel * 1.6, q, 0.25 + 0.75 * ver); float al = c.a * smoothstep(2300.0, 2800.0, r) * smoothstep(14000.0, 9000.0, d) * 0.96;  gl_FragColor = vec4(q, al); }` }));
  m.renderOrder = -5.5; volg(THREE, m, 0, -diep, 0); scene.add(m); return m;
}

// ---------- het zwarte gat ----------
// de zon aan de andere kant lacht je toe
const lachzon = (g, w) => {
  const m = w / 2, R = w * 0.19, z = g.createRadialGradient(m, m, R * 0.9, m, m, m); z.addColorStop(0, 'rgba(255,250,214,0.95)'); z.addColorStop(0.4, 'rgba(255,240,170,0.35)'); z.addColorStop(1, 'rgba(255,230,150,0)'); g.fillStyle = z; g.fillRect(0, 0, w, w);
  g.fillStyle = '#ffb52e'; for (let i = 0; i < 12; i++) { const a = i * PI / 6; g.beginPath(); g.moveTo(m + Math.cos(a - 0.15) * R * 1.1, m + Math.sin(a - 0.15) * R * 1.1); g.lineTo(m + Math.cos(a) * R * 1.55, m + Math.sin(a) * R * 1.55); g.lineTo(m + Math.cos(a + 0.15) * R * 1.1, m + Math.sin(a + 0.15) * R * 1.1); g.fill(); }
  const b = g.createRadialGradient(m - R * 0.3, m - R * 0.35, R * 0.1, m, m, R); b.addColorStop(0, '#fff3a0'); b.addColorStop(0.7, '#ffd640'); b.addColorStop(1, '#ffb72e'); g.fillStyle = b; g.beginPath(); g.arc(m, m, R, 0, 6.3); g.fill();
  g.fillStyle = 'rgba(255,120,90,0.55)'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(m + k * R * 0.58, m + R * 0.2, R * 0.17, R * 0.11, 0, 0, 6.3); g.fill(); }
  g.fillStyle = '#5a2a12'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(m + k * R * 0.32, m - R * 0.12, R * 0.1, R * 0.16, 0, 0, 6.3); g.fill(); } g.strokeStyle = '#5a2a12'; g.lineWidth = R * 0.09; g.lineCap = 'round'; g.beginPath(); g.arc(m, m + R * 0.08, R * 0.42, 0.35, PI - 0.35); g.stroke();
  g.fillStyle = '#fff'; for (const k of [-1, 1]) { g.beginPath(); g.arc(m + k * R * 0.32 - R * 0.03, m - R * 0.19, R * 0.045, 0, 6.3); g.fill(); }
};
// het midden van de spiraal: het gemiddelde van de draaipunten van de laatste vijf stukken. Zonder spiraal (de pistemaker) ligt het gat recht voorbij de finish
export function gatPlek(W, F) {
  const P = W.main; if (!(W.zuig || []).length) { P.at(W.sFinish, F); return { x: F.x + Math.sin(F.th) * 330, z: F.z - Math.cos(F.th) * 330, y: F.y }; }
  let x = 0, z = 0, n = 0; for (const q of W.zuig.slice(-5)) for (let s = q.s0 + 10; s < q.s1 - 10; s += 14) { P.at(s, F); const R = clamp(1 / (F.k || 1e-3), -160, 160); x += F.x + Math.cos(F.th) * R; z += F.z + Math.sin(F.th) * R; n++; }
  P.at(W.zuig[W.zuig.length - 1].s1, F); return { x: x / n, z: z / n, y: F.y };
}
function zwartGat(D) {
  const { THREE, W, F, scene, tikken, doek } = D, q = gatPlek(W, F), y = q.y - 46, r = toeval(21);
  const ruis = new THREE.CanvasTexture(doek(256, 256, (g, w, h) => { g.fillStyle = '#777'; g.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const x = r() * w, yy = r() * h, L = 20 + r() * 90, b = 2 + r() * 9, k = r() < 0.5 ? 0 : 255; rond(x, w, L, (X) => { for (const o of [-h, 0, h]) { const z = g.createLinearGradient(X - L, 0, X + L, 0); z.addColorStop(0, `rgba(${k},${k},${k},0)`); z.addColorStop(0.5, `rgba(${k},${k},${k},0.3)`); z.addColorStop(1, `rgba(${k},${k},${k},0)`); g.fillStyle = z; g.fillRect(X - L, yy + o - b / 2, L * 2, b); } }); } })); ruis.wrapS = ruis.wrapT = THREE.RepeatWrapping; ruis.anisotropy = 4;
  const g = new THREE.RingGeometry(24, 1150, 96, 14); g.rotateX(-PI / 2); const u = { t: { value: 0 }, tR: { value: ruis } };
  const schijf = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vP; uniform float t; uniform sampler2D tR;
      void main() { float r = length(vP), a = atan(vP.y, vP.x) / 6.28318, l = log(r / 24.0); vec2 p = vec2(a * 3.0 + l * 0.9 + t * 0.09, l * 0.95 + t * 0.055), p2 = vec2(a * 5.0 + l * 1.6 + t * 0.16, l * 2.3 + t * 0.12);
        float n = texture2D(tR, p).r * 0.62 + texture2D(tR, p2).r * 0.38, arm = 0.5 + 0.5 * sin((a * 2.0 + l * 0.8 + t * 0.09) * 6.28318), h = clamp((n - 0.28) * 1.7, 0.0, 1.0) * (0.55 + arm * 0.6), w = exp(-l * 0.75);
        vec3 c = mix(vec3(0.28, 0.1, 0.62), vec3(0.95, 0.22, 0.5), smoothstep(0.05, 0.5, w + h * 0.22)); c = mix(c, vec3(1.0, 0.56, 0.16), smoothstep(0.2, 0.75, w + h * 0.3)); c = mix(c, vec3(1.0, 0.95, 0.74), smoothstep(0.7, 1.25, w + h * 0.4));
        float al = smoothstep(1150.0, 420.0, r) * (0.3 + h * 0.85) * smoothstep(24.0, 30.0, r); gl_FragColor = vec4(c * (0.5 + h * 0.75 + w * 0.35), clamp(al, 0.0, 1.0)); }` }));
  schijf.position.set(q.x, y, q.z); schijf.renderOrder = -4; schijf.frustumCulled = false; scene.add(schijf);
  const zwart = new THREE.Mesh(new THREE.SphereGeometry(23, 28, 20), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false })); zwart.position.set(q.x, y + 6, q.z); scene.add(zwart);
  const halo = new THREE.CanvasTexture(doek(512, 512, (g2, w) => { const m = w / 2, R = w * 0.31; for (const [b, a, k] of [[60, 0.16, 0xff7a2a], [34, 0.3, 0xff9a3a], [17, 0.7, 0xffd08a], [7, 1, 0xfffbe8]]) { g2.strokeStyle = rgb(k, a); g2.lineWidth = b; g2.beginPath(); g2.arc(m, m, R, 0, 6.3); g2.stroke(); } })); halo.colorSpace = THREE.SRGBColorSpace;
  const ring = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending })); ring.scale.setScalar(46 / 0.62); ring.position.copy(zwart.position); ring.renderOrder = 2; scene.add(ring);
  // de straal licht die recht uit het midden omhoog schiet: van overal te zien, dus je weet altijd waar je heen gaat
  const straal = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 9, 1500, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xffc46a, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false })), kern = new THREE.Mesh(new THREE.CylinderGeometry(1, 2.6, 1500, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff4d8, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }));
  for (const m of [straal, kern]) { m.position.set(q.x, y + 770, q.z); scene.add(m); }
  tikken.push((t) => { u.t.value = t; straal.material.opacity = 0.26 + 0.08 * Math.sin(t * 5); straal.scale.x = straal.scale.z = 1 + 0.12 * Math.sin(t * 3.1); }); return { ...q, y, delen: [schijf, zwart, ring, straal, kern] };
}

// ---------- het wegdek ----------
const DEK = {
  // de ring zelf: banden in de rijrichting, met steentjes en ijs
  saturn: (g, w, h, gloei) => {
    const r = toeval(5), KL = [0xf0d3a2, 0xfbe9c4, 0xe3b888, 0xf6d8ae, 0xeac0b4, 0xd2b0c6, 0xfff3da, 0xe8c79a]; if (gloei) { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (const x of [0.2, 0.8]) { g.fillStyle = '#5a3a18'; g.fillRect(w * x - 4, 0, 8, h); } return; }
    let x = 0, i = 0; while (x < w) { const b = w * (0.018 + r() * 0.05); g.fillStyle = rgb(KL[(i++ * 3) % 8]); g.fillRect(x, 0, b + 1, h); x += b; }
    for (let k = 0; k < 130; k++) { g.fillStyle = r() < 0.5 ? `rgba(120,70,100,${0.06 + r() * 0.16})` : `rgba(255,252,240,${0.08 + r() * 0.24})`; g.fillRect(r() * w, 0, 1 + r() * 6, h); }
    for (let k = 0; k < 230; k++) { const X = r() * w, Y = r() * h, R = 2 + r() * r() * 13; rond(X, w, R, (a) => { for (const o of [-h, 0, h]) { g.fillStyle = 'rgba(110,70,90,0.34)'; g.beginPath(); g.ellipse(a + R * 0.25, Y + o + R * 0.35, R, R * 0.72, 0, 0, 6.3); g.fill(); g.fillStyle = k % 3 ? '#fff6e2' : '#cfeaff'; g.beginPath(); for (let j = 0; j < 6; j++) g.lineTo(a + Math.cos(j * 1.05 + k) * R * (0.75 + (j * 5 % 3) * 0.14), Y + o + Math.sin(j * 1.05 + k) * R * 0.7); g.fill(); } }); }
  },
  // metalen platen met naden en klinknagels, en twee lichtlijnen in de rijrichting
  station: (g, w, h, gloei) => {
    const r = toeval(9), n = 4, q = w / n; g.fillStyle = gloei ? '#1b2436' : '#8794ac'; g.fillRect(0, 0, w, h);
    if (!gloei) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = 0.9 + r() * 0.2, X = i * q, Y = j * q + (i % 2) * q / 2; for (const o of [0, -h]) { g.fillStyle = `rgb(${132 * k | 0},${146 * k | 0},${172 * k | 0})`; g.fillRect(X + 3, Y + o + 3, q - 6, q - 6); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(X + 5, Y + o + 5, q - 10, 5); g.fillRect(X + 5, Y + o + 5, 5, q - 10); g.fillStyle = 'rgba(30,40,70,0.4)'; g.fillRect(X + 3, Y + o + q - 10, q - 6, 7); g.fillRect(X + q - 10, Y + o + 3, 7, q - 6);
      g.fillStyle = 'rgba(40,52,84,0.6)'; for (const a of [22, q - 26]) for (const b of [22, q - 26]) { g.beginPath(); g.arc(X + a, Y + o + b, 6, 0, 6.3); g.fill(); } if ((i + j) % 3 === 0) { g.fillStyle = 'rgba(40,52,84,0.35)'; for (let k2 = 0; k2 < 5; k2++) g.fillRect(X + 60, Y + o + 74 + k2 * 24, q - 120, 9); } } }
    for (const [x, k, b] of [[0.17, '#23e6cf', 11], [0.83, '#23e6cf', 11], [0.5, '#ffb02a', 9]]) { if (x === 0.5) { g.fillStyle = k; for (let j = 0; j < 4; j++) g.fillRect(w * x - b / 2, j * h / 4 + 20, b, h / 8); } else { if (!gloei) { g.fillStyle = 'rgba(20,30,56,0.8)'; g.fillRect(w * x - b * 1.5, 0, b * 3, h); } g.fillStyle = k; g.fillRect(w * x - b / 2, 0, b, h); } }
  },
  // zeshoekige tegels met licht tussen de naden
  regen: (g, w, h, gloei) => {
    const n = 6, R = w / (n * 1.5), H = h / 5, r = toeval(14); g.fillStyle = gloei ? '#d23ad8' : '#ff8af0'; g.fillRect(0, 0, w, h); const zes = (x, y, k) => { g.beginPath(); for (let j = 0; j < 6; j++) g.lineTo(x + Math.cos(j * PI / 3) * R * k, y + Math.sin(j * PI / 3) * H * 0.577 * k); g.closePath(); };
    for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const u = r(), x0 = (i + 0.5) * R * 1.5, y0 = (j + 0.5 + (i % 2) * 0.5) * H; for (const a of [-w, 0, w]) for (const b of [-h, 0, h]) { const x = x0 + a, y = y0 + b; if (x < -R || x > w + R || y < -H || y > h + H) continue; zes(x, y, 0.93); if (gloei) { g.fillStyle = '#000'; g.fill(); if (u < 0.12) { zes(x, y, 0.8); g.fillStyle = '#4a1a78'; g.fill(); } continue; }
      const k = 0.86 + u * 0.3; g.fillStyle = `rgb(${104 * k | 0},${74 * k | 0},${164 * k | 0})`; g.fill(); zes(x, y, 0.78); g.fillStyle = `rgb(${126 * k | 0},${92 * k | 0},${190 * k | 0})`; g.fill(); g.strokeStyle = 'rgba(255,220,255,0.35)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - R * 0.78, y); g.lineTo(x - R * 0.39, y - H * 0.45); g.lineTo(x + R * 0.39, y - H * 0.45); g.stroke(); } }
  },
  // stromen van licht die naar het gat vloeien
  gat: (g, w, h, gloei) => {
    const r = toeval(23); if (gloei) { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); } else { const z = g.createLinearGradient(0, 0, w, 0); z.addColorStop(0, '#4a3a92'); z.addColorStop(0.5, '#5d47ac'); z.addColorStop(1, '#4a3a92'); g.fillStyle = z; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.fillStyle = r() < 0.5 ? 'rgba(20,10,70,0.16)' : 'rgba(170,140,255,0.14)'; g.fillRect(r() * w, 0, 8 + r() * 60, h); } }
    const KL = ['255,176,64', '255,96,140', '150,110,255', '255,220,150']; g.lineCap = 'butt';
    for (let i = 0; i < 26; i++) { const x0 = r() * w, a1 = 10 + r() * 34, n1 = 1 + (r() * 2 | 0), p = r() * 6.3, b = 2 + r() * 7, a = (0.2 + r() * 0.55) * (gloei ? 0.75 : 1); g.strokeStyle = `rgba(${KL[i % 4]},${a})`; g.lineWidth = b; for (const o of [-w, 0, w]) { g.beginPath(); for (let y = -8; y <= h + 8; y += 16) { const x = x0 + o + Math.sin(y / h * 6.2832 * n1 + p) * a1; if (y < 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); } }
  },
  // het dek van de Alien: paarse cellen met groen licht
  bruimte: (g, w, h, gloei) => {
    const r = toeval(31), l = []; g.fillStyle = gloei ? '#000' : '#5a4590'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900 && l.length < 70; i++) { const R = 26 + r() * r() * 78, x = r() * w, y = r() * h; if (l.every(([a, b, q]) => { const dx = Math.min(Math.abs(a - x), w - Math.abs(a - x)), dy = Math.min(Math.abs(b - y), h - Math.abs(b - y)); return Math.hypot(dx, dy) > q + R + 7; })) l.push([x, y, R, r()]); }
    for (const [x, y, R, u] of l) rond(x, w, R, (X) => { for (const o of [-h, 0, h]) { if (gloei) { g.strokeStyle = u < 0.3 ? 'rgba(130,255,90,0.95)' : 'rgba(90,220,120,0.5)'; g.lineWidth = 6; g.beginPath(); g.arc(X, y + o, R, 0, 6.3); g.stroke(); if (u < 0.14) { g.fillStyle = 'rgba(60,170,60,0.8)'; g.beginPath(); g.arc(X, y + o, R * 0.62, 0, 6.3); g.fill(); } continue; }
      g.fillStyle = u < 0.5 ? '#6d55aa' : '#7c62bd'; g.beginPath(); g.arc(X, y + o, R, 0, 6.3); g.fill(); g.fillStyle = 'rgba(255,255,255,0.14)'; g.beginPath(); g.arc(X - R * 0.2, y + o - R * 0.22, R * 0.62, 0, 6.3); g.fill(); g.strokeStyle = u < 0.3 ? '#a6ff6a' : '#63c98a'; g.lineWidth = 6; g.beginPath(); g.arc(X, y + o, R, 0, 6.3); g.stroke(); } });
  },
};
const STIJL = {
  saturn: { rand: 0xffc256, rand2: 0xff7fc0, romp: 0x7a68b4, romp2: 0x231a4c, ruw: 0.85, sterk: 1 },
  station: { rand: 0x2ff0d8, rand2: 0x2a94ff, romp: 0x93a2c0, romp2: 0x1d2644, ruw: 0.8, sterk: 0.9 },
  regen: { rand: 0xff52d0, rand2: 0x8b4cff, romp: 0x5f4096, romp2: 0x1a0d36, ruw: 0.8, sterk: 0.9, tegel: 15.4 },
  gat: { rand: 0xffa838, rand2: 0xff4f74, romp: 0x46338a, romp2: 0x0f0928, ruw: 0.8, sterk: 0.8 },
  bruimte: { rand: 0x8dff4a, rand2: 0xc45cff, romp: 0x55428e, romp2: 0x150c30, ruw: 0.8, sterk: 0.9 },
};
const HEMEL = {
  saturn: { boven: 0x0b0d2c, midden: 0x35205e, onder: 0x1c123c, wolken: [0xff9a5a, 0xff6aa8, 0x7a5aff, 0xffc88a], zaad: 3, sterk: 0.72 },
  station: { boven: 0x040a22, midden: 0x0d2456, onder: 0x07112e, wolken: [0x2a6aff, 0x35c8ff, 0x7a5aff, 0x2ae0c0], zaad: 8, sterk: 0.8 },
  regen: { boven: 0x13062e, midden: 0x431460, onder: 0x210a42, wolken: [0xff3a9a, 0xa03aff, 0xff7a4a, 0x5a3aff], zaad: 5, sterk: 1.05 },
  gat: { boven: 0x05041a, midden: 0x170d40, onder: 0x0b0726, wolken: [0xff8a2a, 0xff4a7a, 0x5a3aff, 0x2a7aff], zaad: 11, sterk: 0.75 },
  bruimte: { boven: 0x0a1030, midden: 0x143c4c, onder: 0x0b1c30, wolken: [0x5aff6a, 0x2ae0b0, 0xb04aff, 0x7aff3a], zaad: 14, sterk: 0.7 },
};


// ---------- langs de zwevende baan ----------
// punten op beide banen, om te weten waar er nog plaats is; bij een rail ruimer, want die zwaait uit
const baanpunten = (W, F) => { const l = []; for (const P of W.paths) for (let s = 0; s < P.len; s += 8) { P.at(s, F); l.push([F.x, F.y, F.z, P === W.main && (W.rails || []).some((q) => s > q.s0 - 10 && s < q.s1 + 10) ? 26 : 11]); } return l; };
const vrij = (l, x, y, z, R) => l.every(([a, b, c, e]) => { const dy = y - b; return (a - x) ** 2 + (c - z) ** 2 > (R + e) ** 2 || dy < -(R + 9) || dy > R + 28; });
// losse dingen rond de baan: om de `stap` meter aan elke kant, tussen `van` en `tot` meter buiten de rand, `laag` tot `hoog` meter tegenover de baan. Geeft [x, y, z, draai, schaal, kant, s]
function strooi({ W, F }, punten, { stap, van, tot, laag, hoog, maat, zaad, s0 = 10, s1 = W.sFinish + 150 }) {
  const P = W.main, r = toeval(zaad), uit = [];
  for (let s = s0; s < s1; s += stap) for (const k of [-1, 1]) for (let p = 0; p < 4; p++) {
    P.at(Math.min(P.len - 1, s + r() * stap), F); const m = maat[0] + r() * r() * (maat[1] - maat[0]), w = van + m + r() * (tot - van), d = k < 0 ? F.wl - w : F.wr + w, x = F.x + Math.cos(F.th) * d, z = F.z + Math.sin(F.th) * d, y = F.y + laag + r() * (hoog - laag);
    if (vrij(punten, x, y, z, m)) { uit.push([x, y, z, r() * 6.3, m, k, s]); break; }
  }
  return uit;
}
// lichtbogen over de baan, in de bochten en op het rechte stuk: ze gaan een voor een aan, van jou weg, dus je voelt hoe hard je gaat
function bogen(D, { rand, rand2, romp }, stap = 34, van = 70) {
  const { THREE, W, F, scene, bankY, tikken } = D, P = W.main, druk = (s) => (W.gaps || []).some((q) => s > q.s0 - 12 && s < q.s1 + 95) || (W.rails || []).some((q) => s > q.s0 - 26 && s < q.s1 + 34) || (W.zeeen || []).some((q) => s > q.s0 - 8 && s < q.s1 + 8) || (W.tunnels || []).some((q) => q.path === 0 && s > q.s0 - 14 && s < q.s1 + 8) || (s > W.sA - 40 && s < W.sB + 60) || (W.torii || []).some((q) => Math.abs(q - s) < 26) || (W.hopen || []).some((q) => Math.abs(q.s0 - s) < 24) || (W.vallen || []).some((q) => s > q.s0 - 6 && s < q.s1 + 6) || (W.jumps || []).some((j) => j.path === 0 && s > j.s - 16 && s < j.s + 70);
  const l = [[], [], []]; let n = 0; for (let s = van; s < W.sFinish - 40; s += stap) { if (druk(s)) continue; P.at(s, F); const mid = (F.wl + F.wr) / 2, d = (F.wr - F.wl) / 2 + 2.5; l[n++ % 3].push([F.x + Math.cos(F.th) * mid, F.y + bankY(F, mid) - 0.4, F.z + Math.sin(F.th) * mid, -F.th, [d, d * 1.02, d]]); }
  const g = new THREE.TorusGeometry(1, 0.03, 5, 14, PI + 0.5); g.rotateZ(-0.25); const h = new THREE.TorusGeometry(1.042, 0.036, 5, 14, PI + 0.5); h.rotateZ(-0.25); const hm = new THREE.MeshBasicMaterial({ color: romp });
  const ms = l.map((q, i) => { const m = new THREE.MeshBasicMaterial({ color: i % 2 ? rand2 : rand }); zetten(THREE, scene, g, m, q, false); zetten(THREE, scene, h, hm, q, false); return [m, m.color.clone()]; }), wit = new THREE.Color(0xffffff);
  tikken.push((t) => ms.forEach(([m, c], i) => { const u = Math.max(0, Math.sin((t * 1.5 - i / 3) * 2 * PI)) ** 2; m.color.copy(c).lerp(wit, u * 0.75); }));
}
// een poort van het heelal over de piste: twee pijlers, een lichtbalk en een bol met een ring erom
function sterpoort(D, M, { rand, rand2, romp, romp2 }) {
  const vk = new D.THREE.MeshLambertMaterial({ vertexColors: true }), gl = new D.THREE.MeshBasicMaterial({ vertexColors: true }), { lijm, doos, rol, bol, zet } = M, ringen = (R, r, y) => zet(new D.THREE.TorusGeometry(R, r, 6, 22), 0, y, 0, 1.25, 0, 0.3);
  poorten(D, vk, (b) => lijm([...[-1, 1].flatMap((k) => [[doos(1.5, 9.4, 1.5, k * (b / 2 + 0.5), 3.9, 0, 0, 0, k * 0.08), romp], [doos(2.3, 1.2, 2.3, k * (b / 2 + 0.75), -0.4, 0), romp2]]), [doos(b + 1.4, 1.5, 1.3, 0, 8.9, 0), romp], [doos(b - 2, 0.5, 1.5, 0, 9.85, 0), romp2]]));
  poorten(D, gl, (b) => lijm([...[-1, 1].flatMap((k) => [[doos(0.3, 7.2, 1.6, k * (b / 2 - 0.05), 4.3, 0, 0, 0, k * 0.08), rand], [bol(0.42, k * (b / 2 + 0.12), 9.9, 0, 1, 1, 1, 9), rand2]]), [doos(b - 1.6, 0.3, 1.5, 0, 8.4, 0), rand], ...Array.from({ length: 5 }, (_, i) => [doos(0.7, 0.34, 1.42, (i - 2) * b * 0.14, 8.95, 0), i % 2 ? rand : rand2]), [bol(1.15, 0, 11.3, 0, 1, 1, 1, 14), rand2], [ringen(1.95, 0.13, 11.3), rand]]));
}
// aliens op zweefschijven die staan te juichen, in kleine groepjes naast de baan
function toeschouwers(D, M, vk, { stap = 34, uit = 5.5, hoog = 1.4, van = 12, tot } = {}) {
  const { THREE, scene, tikken } = D, KL = [[0x7be04a, 0x4fae34], [0xff8ad0, 0xc24a98], [0x5ad8ff, 0x2a90c8], [0xffb83a, 0xd07a1a]], l = [[], [], [], []], r = toeval(77); let n = 0;
  for (const [x, y, z, ry, k] of langs(D, stap, uit, { van, tot, om: true })) { const m = 1 + (r() * 3 | 0); for (let i = 0; i < m; i++) { const a = -ry + (k > 0 ? PI : 0) + PI / 2, e = (i - (m - 1) / 2) * 2.1; l[n++ % 4].push([x + Math.cos(a) * e, y + hoog + r() * 0.8, z + Math.sin(a) * e, ry + (r() - 0.5) * 0.7, 1.15 + r() * 0.3]); } }
  l.forEach((q, i) => { if (!q.length) return; const a = zetten(THREE, scene, M.alien(...KL[i]), vk, q, false), b = zetten(THREE, scene, M.zweefschijf([0x5af0ff, 0xff5ab0, 0xffd23a, 0x8dff5a][i]), vk, q, false); tikken.push((t) => { a.position.y = b.position.y = Math.sin(t * 2.1 + i * 1.6) * 0.35; a.position.y += Math.abs(Math.sin(t * 5.4 + i)) * 0.3; }); });
}
// ufo's die rondvliegen: elk een eigen rondje, met een lichtbundel eronder als er land onder ligt
function vloot(D, M, plekken, { R = 3.4, bundel = 0, kl = 0x8dff5a, draai = 0.5 } = {}) {
  if (!plekken.length) return; const { THREE, scene, tikken } = D, n = plekken.length, a = new THREE.InstancedMesh(M.schotel(R, { lamp: kl }), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x2a2a44 }), n), b = bundel ? new THREE.InstancedMesh(M.bundel(R * 0.4, R * 1.5, bundel, kl), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, opacity: 0.5 }), n) : null;
  const X = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1); for (const m of [a, b]) if (m) { m.frustumCulled = false; scene.add(m); }
  tikken.push((t) => { plekken.forEach(([x, y, z, f, , , ], i) => { const u = t * (0.35 + (i % 3) * 0.12) + f; V.set(x + Math.sin(u) * 7, y + Math.sin(u * 1.7) * 1.6, z + Math.cos(u * 0.8) * 7); E.set(Math.cos(u) * 0.14, t * draai + i, Math.sin(u) * 0.14); Q.setFromEuler(E); a.setMatrixAt(i, X.compose(V, Q, S)); if (b) { V.y -= R * 0.3; Q.identity(); b.setMatrixAt(i, X.compose(V, Q, S)); } }); a.instanceMatrix.needsUpdate = true; if (b) b.instanceMatrix.needsUpdate = true; });
}
// vallende sterren: strepen licht die schuin door de hemel trekken
function sterrenregen({ THREE, scene, tikken }, n, KL = [0xffb04a, 0xff6ad0, 0xfff0c0]) {
  const g = new THREE.CylinderGeometry(0.02, 1, 1, 5, 1, true), p = g.attributes.position, kl = []; g.translate(0, 0.5, 0); for (let i = 0; i < p.count; i++) { const k = p.getY(i) < 0.5 ? 1 : 0; kl.push(k, k, k); } g.setAttribute('color', new THREE.Float32BufferAttribute(kl, 3));
  const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide }), n), X = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), op = new THREE.Vector3(0.52, 0.72, -0.46).normalize(), c = new THREE.Color(); Q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), op);
  m.frustumCulled = false; for (let i = 0; i < n; i++) m.setColorAt(i, c.setHex(KL[i % KL.length])); scene.add(m); const r = toeval(41), l = Array.from({ length: n }, () => [r(), r() * 2 - 1, r(), 2.2 + r() * 2.6, r()]);
  tikken.push((t, cam) => { l.forEach(([f, x, z, duur, k], i) => { const u = (t / duur + f) % 1, D0 = 260 + z * 900, a = x * 1.15 - PI / 2 + Math.floor(t / duur + f) * 1.7 % 1; V.set(Math.cos(a) * D0, 260 + z * 260, Math.sin(a) * D0).addScaledVector(op, -u * (700 + k * 300)); if (cam) V.add(cam); const L = 60 + k * 110, d = (1.1 + k * 1.6) * Math.sin(u * PI) ** 0.4 * (0.6 + z); m.setMatrixAt(i, X.compose(V, Q, S.set(d, L, d))); }); m.instanceMatrix.needsUpdate = true; });
}
// sterrenstof vlak rond de camera: een doos vol stipjes die aan de andere kant terugkomen. Zo voel je de snelheid, ook als er niets naast je ligt
function sterrenstof({ THREE, scene, tikken, doek }, kleur, n = 240) {
  const B = [70, 36, 150], r = toeval(19), p = new Float32Array(n * 3), q = Array.from({ length: n }, () => [r() * B[0], r() * B[1], r() * B[2]]), g = new THREE.BufferGeometry(), a = new THREE.BufferAttribute(p, 3); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', a);
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: kleur, map: stip(THREE, doek), size: 0.3, transparent: true, opacity: 0.9, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); m.frustumCulled = false; scene.add(m); const wrap = (v, c, b) => c + ((((v - c) % b) + b * 1.5) % b) - b / 2;
  tikken.push((t, cam) => { if (!cam) return; q.forEach((v, i) => { p[i * 3] = wrap(v[0], cam.x, B[0]); p[i * 3 + 1] = wrap(v[1], cam.y - 3, B[1]); p[i * 3 + 2] = wrap(v[2], cam.z - 30, B[2]); }); a.needsUpdate = true; });
}

// ---------- de vijf zwevende decors ----------
const ZWEVEND = {
  saturn(D, M, vk, st) {
    const { THREE, W, F, scene } = D, pt = baanpunten(W, F), az = -0.42; ringvlak(D, az);
    schijf(D, az, 0.05, 0.4, 1024, planeet({ kl: [0xe8c890, 0xfbe6b8, 0xd8a070, 0xf6dcae, 0xc88a68, 0xf4d6a6, 0xb87a70, 0xe6c094], gloed: 0xffd8a0, stormen: 3, lx: 0.55, ly: -0.5, nacht: 0x1a0f34 }), -6.5);
    schijf(D, 0.42, 0.42, 0.045, 256, planeet({ kl: [0xcfd4ee], kraters: 14, gloed: 0xcfd8ff, lx: -0.6 })); schijf(D, 0.72, 0.2, 0.026, 256, planeet({ kl: [0xe8b98a], kraters: 8, gloed: 0xffd8a8, lx: -0.6, zaad: 9 })); schijf(D, 0.1, 0.62, 0.02, 128, planeet({ kl: [0x9ad8ff], kraters: 5, gloed: 0x9ad8ff, lx: -0.6, zaad: 6 }));
    const ijs = (n, q) => (n > 0.66 ? (q < 0.5 ? 0xffffff : 0xeaf7ff) : n > 0.4 ? (q < 0.5 ? 0xbfe4ff : 0xa8d2fa) : q < 0.5 ? 0x86aef0 : 0x9a90e6), l = strooi(D, pt, { stap: 11, van: 4, tot: 40, laag: -16, hoog: 7, maat: [0.7, 9], zaad: 31 }), ver = strooi(D, pt, { stap: 46, van: 45, tot: 150, laag: -60, hoog: 26, maat: [7, 26], zaad: 32 });
    const im = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x7c90c8 }); for (let i = 0; i < 3; i++) zetten(THREE, scene, M.brok(i + 2, ijs), im, l.concat(ver).filter((_, j) => j % 3 === i));
    zetten(THREE, scene, M.kristal(4, 1, [0x2a78e0, 0x7fd8ff, 0xffffff], 6), im, strooi(D, pt, { stap: 40, van: 2, tot: 9, laag: -3, hoog: -1, maat: [3, 7], zaad: 33 }));
    zetten(THREE, scene, M.schaal ? M.schaal() : M.module(), vk, strooi(D, pt, { stap: 330, van: 26, tot: 50, laag: -4, hoog: 16, maat: [0.5, 0.8], zaad: 35 }));
  },
  station(D, M, vk, st) {
    const { THREE, W, F, scene, tikken } = D, pt = baanpunten(W, F), zak = 0.4; bolkap(D, aardkaart(), { zak }); damprand(D, zak, 0x5ac8ff);
    schijf(D, 0.5, 0.36, 0.06, 512, planeet({ kl: [0xd8d6e4], kraters: 22, gloed: 0xe6ecff, lx: -0.6 })); 
    zetten(THREE, scene, M.module(), vk, strooi(D, pt, { stap: 74, van: 16, tot: 46, laag: -14, hoog: 16, maat: [0.8, 1.5], zaad: 51 }).map((q) => [q[0], q[1], q[2], q[3], q[4]]));
    // het grote wiel van het station: een ring met spaken die traag draait, waar de baan dwars doorheen rijdt
    const t0 = (W.buizen || []).find((q) => q.path === 0 && !q.cave && !q.chute); if (t0) { W.main.at(t0.s0 - 4, F); const g = new THREE.Group(), R = 34, l = [[new THREE.TorusGeometry(R, 3.4, 10, 36), 0xe4e9f4], [new THREE.TorusGeometry(R, 3.55, 6, 36, PI * 2).scale(1, 1, 0.22), 0xff8a2a]]; for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; l.push([M.rol(0.9, R - 12, Math.cos(a) * (R / 2 + 5), Math.sin(a) * (R / 2 + 5), 0, 0, 0, a + PI / 2), 0x9aa6bd]); } for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI; l.push([M.bol(0.8, Math.cos(a) * (R - 2.6), Math.sin(a) * (R - 2.6), 2.2, 1, 1, 0.6, 7), 0xffe08a]); } l.push([new THREE.TorusGeometry(11.6, 1.3, 8, 26), 0x7f8ca8]);
      const m = new THREE.Mesh(M.lijm(l), vk); g.add(m); g.position.set(F.x + Math.cos(F.th) * (F.wl + F.wr) / 2, F.y + 2.6, F.z + Math.sin(F.th) * (F.wl + F.wr) / 2); g.rotation.set(-Math.atan(F.sl), -F.th, 0, 'YXZ'); scene.add(g); tikken.push((t) => { m.rotation.z = t * 0.12; }); }
    zetten(THREE, scene, M.brok(8, (n, q) => (q < 0.3 ? 0xff9a3a : n > 0.5 ? 0xd8e0ee : 0x8794ac), { deuk: 0.6 }), vk, strooi(D, pt, { stap: 24, van: 5, tot: 26, laag: -8, hoog: 8, maat: [0.25, 1.1], zaad: 53 }));
  },
  regen(D, M, vk, st) {
    const { THREE, W, F, scene } = D, pt = baanpunten(W, F); schijf(D, 0.36, 0.3, 0.17, 512, planeet({ kl: [0x6a2a8a, 0xa03aa8, 0x7a2f98, 0xd0559a, 0x8a3aa0], kraters: 9, gloed: 0xff7ad8, lx: -0.6, nacht: 0x12041f })); schijf(D, -0.55, 0.46, 0.05, 256, planeet({ kl: [0xff9a6a], kraters: 12, gloed: 0xffb08a, lx: 0.6, zaad: 7 }));
    const steen = (n, q) => (q < 0.1 ? 0xff8a3a : q < 0.16 ? 0xffc04a : n > 0.6 ? 0xa078c0 : n > 0.35 ? 0x74509a : 0x4a3272), l = strooi(D, pt, { stap: 12, van: 4, tot: 44, laag: -18, hoog: 9, maat: [0.7, 8], zaad: 61 }), ver = strooi(D, pt, { stap: 52, van: 48, tot: 170, laag: -70, hoog: 40, maat: [7, 24], zaad: 62 }), sm = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x4c2470 });
    for (let i = 0; i < 3; i++) zetten(THREE, scene, M.brok(i + 11, steen, { deuk: 0.44 }), sm, l.concat(ver).filter((_, j) => j % 3 === i));
    zetten(THREE, scene, M.kristal(7, 1, [0x5a2ac0, 0xff5ad2, 0xffe0fa], 6), sm, strooi(D, pt, { stap: 32, van: 2, tot: 9, laag: -3, hoog: -1, maat: [3, 7.5], zaad: 63 })); sterrenregen(D, 26);
  },
  gat(D, M, vk, st) {
    const { THREE, W, F, scene, tikken } = D, pt = baanpunten(W, F), q = zwartGat(D);
    schijf(D, -0.5, 0.34, 0.09, 512, planeet({ kl: [0x3a6ae0, 0x5a9aff, 0x2f52c8, 0x86c0ff, 0x3a6ae0], gloed: 0x7ab0ff, lx: 0.5, stormen: 2 })); schijf(D, 0.6, 0.5, 0.04, 256, planeet({ kl: [0xe07a5a], kraters: 10, gloed: 0xffa080, lx: -0.5, zaad: 8 }));
    const steen = (n, k) => (n > 0.6 ? 0x8a78c8 : n > 0.35 ? 0x5f4f9e : 0x3a2f70), l = strooi(D, pt, { stap: 13, van: 4, tot: 40, laag: -16, hoog: 9, maat: [0.6, 6.5], zaad: 71, s1: (W.zuig[0] || { s0: W.sFinish + 60 }).s0 }), sm = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x352a66 }); for (let i = 0; i < 2; i++) zetten(THREE, scene, M.brok(i + 21, steen), sm, l.filter((_, j) => j % 2 === i));
    // alles wat het gat al te pakken heeft, draait mee: koeien, schuren vol hooi, ufo's, satellieten, een hele ton van een ruimtestation
    const soorten = [[M.koe(), 2.2, 9], [M.baal(), 2.4, 7], [M.brok(23, steen), 6, 26], [M.schotel(2.6), 1.6, 5], [M.module(), 1, 4], [M.alien(), 2.4, 6], [M.kist ? M.kist() : M.baal(), 2.6, 7]], r = toeval(73), X = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
    for (const [g, maat, n] of soorten) { const im = new THREE.InstancedMesh(g, sm, n), z = Array.from({ length: n }, () => [r(), 26 + r() * 330, r() * 6.3, (0.6 + r() * 0.8) * maat, r()]); im.frustumCulled = false; scene.add(im); q.delen.push(im);
      tikken.push((t) => { if (!im.visible) return; z.forEach(([f, h, a0, sc, k], i) => { const u = (f + t * 0.011) % 1, R = 128 + (1 - u) * (1 - u) * 330, a = a0 + t * 0.09 + 5 * u * u, e = Math.min(1, u * 9, (1 - u) * 9); V.set(q.x + Math.cos(a) * R, q.y + 30 + h * (1 - u * 0.4), q.z + Math.sin(a) * R); E.set(t * (0.3 + k * 0.5), t * 0.4 + i, k * 6); Q.setFromEuler(E); im.setMatrixAt(i, X.compose(V, Q, S.setScalar(sc * e))); }); im.instanceMatrix.needsUpdate = true; }); }
    // aan de andere kant van het gat is het klaarlichte dag, in suikerspinkleuren: een tweede hemel over de eerste. ruimte3d.js wisselt ze tijdens de witte flits
    const dag = horizon(D, nevel({ boven: 0x2f8cf0, midden: 0xff8fcb, onder: 0xffd88a, wolken: [0xff5ab4, 0xffc04a, 0x4ab8ff, 0xb06aff], zaad: 17, sterk: 0.42, n: 90 }), { w: 1024, h: 512, bol: true, orde: -3.9 }), licht = scene.children.find((o) => o.isHemisphereLight), k0 = licht && licht.intensity, mist = scene.fog.color.clone(); dag.material.transparent = false;
    const zon2 = schijf(D, 0.1, 0.3, 0.34, 512, lachzon, -3.8).s; let was = -1;
    W.andereKant = (over) => { if (over === was) return; was = over; dag.visible = zon2.visible = !!over; for (const m of q.delen) m.visible = !over; if (licht) licht.intensity = k0 * (over ? 1.7 : 1); scene.fog.color.copy(mist); if (over) scene.fog.color.setHex(0xffa8d8); }; W.andereKant(0);
  },
  bruimte(D, M, vk, st) {
    const { THREE, W, F, scene } = D, pt = baanpunten(W, F), zak = 0.44; bolkap(D, aardkaart({ zee: 0x5a2a9a, diep: 0x2a1060, ondiep: 0x9a5aff, land1: 0x3fbf6a, land2: 0xa8ff5a, land3: 0x1f8a6a, wolk: 0xd8ffc8, lucht: 0xa6ff7a, zaad: 9, wolken: 34, steden: 0xffe86a }), { zak, draai: -0.006 }); damprand(D, zak, 0x8dff6a);
    schijf(D, 0.44, 0.34, 0.12, 512, planeet({ kl: [0x2ac0a0, 0x5af0c0, 0x1f9a90, 0x9affd0, 0x2ab0a0], schuin: 0.4, gloed: 0x7affd8, lx: -0.5, stormen: 3 })); schijf(D, -0.5, 0.42, 0.05, 256, planeet({ kl: [0xffb0e0], kraters: 12, gloed: 0xffb0e0, lx: 0.5 }));
    vloot(D, M, strooi(D, pt, { stap: 44, van: 14, tot: 46, laag: 2, hoog: 24, maat: [3, 3.1], zaad: 81 }), { R: 3.2, bundel: 16 }); const p = strooi(D, pt, { stap: 26, van: 3, tot: 11, laag: -3, hoog: -1, maat: [3, 7], zaad: 82 }), sm = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x14302a });
    zetten(THREE, scene, M.kristal(9, 1, [0x1f6a4a, 0x7aff5a, 0xf0ffd0], 6), sm, p); for (let i = 0; i < 2; i++) zetten(THREE, scene, M.brok(i + 31, (n, k) => (k < 0.12 ? 0x9aff5a : n > 0.55 ? 0x8a70c8 : 0x54408e)), sm, strooi(D, pt, { stap: 26, van: 6, tot: 60, laag: -26, hoog: 8, maat: [1, 9], zaad: 83 + i }));
  },
};
// ---------- Mars ----------
const mesas = (g, w, h) => {   // tafelbergen in de verte, drie lagen diep
  const r = toeval(27); for (let j = 0; j < 3; j++) { const k = [0xe28a78, 0xc85e46, 0x9e3f28][j], k2 = [0xf0a48c, 0xdc7858, 0xbc5836][j], y0 = h * (0.62 + j * 0.1), n = 7 + j * 2; for (let i = 0; i < n; i++) { const x = (i + r() * 0.8) / n * w, B = w * (0.02 + r() * 0.05), H = h * (0.12 + r() * (0.34 - j * 0.05)), t = B * (0.55 + r() * 0.3); rond(x, w, B * 2.4, (X) => { g.fillStyle = rgb(k); g.beginPath(); g.moveTo(X - B * 2, y0 + 4); g.lineTo(X - B, y0 - H * 0.36); g.lineTo(X - t, y0 - H); g.lineTo(X + t, y0 - H * 0.97); g.lineTo(X + B, y0 - H * 0.34); g.lineTo(X + B * 2, y0 + 4); g.fill(); g.fillStyle = rgb(k2); for (let q = 0; q < 3; q++) g.fillRect(X - t, y0 - H * (0.92 - q * 0.17), t * 2, H * 0.05); }); } g.fillStyle = rgb(k); g.fillRect(0, y0, w, h - y0); }
  g.globalCompositeOperation = 'destination-in'; const z = g.createLinearGradient(0, h * 0.8, 0, h); z.addColorStop(0, 'rgba(0,0,0,1)'); z.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = z; g.fillRect(0, h * 0.8, w, h * 0.2); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, 2);
};
const RAKET = (THREE, M) => {
  const { lijm, rol, bol, doos } = M, V = (x, y) => new THREE.Vector2(x, y), romp = new THREE.LatheGeometry([V(1.6, 2.4), V(2.9, 5), V(3.3, 9), V(2.9, 13.5), V(1.7, 17.6), V(0.5, 20), V(0.02, 21)], 20), l = [[romp, (x, y, z) => (y > 16.6 ? 0xe5352b : y < 3.6 ? 0x8a94a8 : (Math.floor(y / 2.9) + (Math.atan2(z, x) > 0 ? 1 : 0)) % 2 ? 0xfff6ea : 0xe5352b)], [rol(1.5, 1.6, 0, 1.8, 0, 0, 0, 0, 1.2, 14), 0x4a5164], [bol(1.15, 2.6, 11.6, 0, 0.5, 1, 1, 12), 0x8fe4ff], [M.zet(new THREE.TorusGeometry(1.2, 0.2, 7, 18), 2.95, 11.6, 0, 0, PI / 2, 0), 0xffc928], [rol(0.08, 2, 0, 21.8, 0), 0xaab4c8], [bol(0.3, 0, 22.8, 0), 0xffc928]];
  for (let i = 0; i < 4; i++) { const s = new THREE.Shape([V(2.2, 7.4), V(5.4, 2.6), V(5.6, 0), V(4.4, 0), V(2.0, 3.4)]), g = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false }); g.translate(0, 0, -0.25); g.rotateY(i * PI / 2 + PI / 4); l.push([g, 0xe5352b]); } return lijm(l);
};
// de rode vlakte in de diepte, vol kraters die naar de horizon toe platter en kleiner worden (een gordijn, zie DIEPTE in wereldhulp.js)
const kratervlakte = (g, w, h) => {
  const r = toeval(77), z = g.createLinearGradient(0, 0, 0, h), y0 = h * 0.02; z.addColorStop(0, rgb(0xffcf9a)); z.addColorStop(0.05, rgb(0xeda070)); z.addColorStop(0.2, rgb(0xd4703f)); z.addColorStop(1, rgb(0xb04a24)); g.fillStyle = z; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 150; i++) { const v = Math.pow(r(), 1.7), y = y0 + v * (h - y0), L = (0.05 + v) * w * (0.05 + r() * 0.12), a = 0.06 + r() * 0.1; rond(r() * w, w, L, (X) => { g.fillStyle = i % 2 ? `rgba(120,40,20,${a})` : `rgba(255,190,130,${a})`; g.beginPath(); g.ellipse(X, y, L, L * (0.04 + v * 0.2), 0, 0, 6.3); g.fill(); }); }
  const l = Array.from({ length: 120 }, () => [Math.pow(r(), 1.8), r(), r()]).sort((a, b) => a[0] - b[0]);
  for (const [v, u, k] of l) { const y = y0 + (0.012 + v * 0.98) * (h - y0), R = (0.03 + v) * w * (0.012 + k * k * 0.05), q = 0.07 + v * 0.4, nevel0 = Math.min(1, v * 9 + 0.1); rond(u * w, w, R * 1.6, (X) => { const E = (dx, dy, m, kl, a) => { g.fillStyle = rgb(kl, a * nevel0); g.beginPath(); g.ellipse(X + dx * R, y + dy * R * q, R * m, R * m * q, 0, 0, 6.3); g.fill(); }; E(0.1, 0.16, 1.32, 0x8a3018, 0.3); E(0, 0, 1.16, 0xe88a54, 0.95); E(-0.03, -0.06, 1.02, 0xf6ac74, 0.9); E(0.02, 0.05, 0.92, 0x8c341a, 0.95); E(0.08, 0.22, 0.72, 0xb4522c, 0.9); E(0.16, 0.34, 0.46, 0xcc683c, 0.8); }); }
  g.globalCompositeOperation = 'destination-in'; const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.03, 'rgba(0,0,0,1)'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
};
function mars(D, M, vk) {
  const { THREE, W, F, scene, tikken, zet } = D; horizon(D, kratervlakte, { ...DIEPTE, orde: -7.1 }); horizon(D, mesas, { w: 2048, h: 256, laag: -0.06, hoog: 0.115, keer: 2, orde: -7.2 });
  schijf(D, -0.36, 0.42, 0.05, 256, planeet({ kl: [0xf0e0d0], kraters: 14, gloed: 0xfff0e0, lx: 0.6, nacht: 0xb06a4a })); schijf(D, 0.3, 0.52, 0.03, 256, planeet({ kl: [0xe8cdb8], kraters: 10, gloed: 0xfff0e0, lx: 0.6, zaad: 8, nacht: 0xb06a4a })); schijf(D, 0.56, 0.3, 0.02, 128, planeet({ kl: [0x3a8ae0, 0x6ab8ff, 0x3a8ae0], gloed: 0xbfe6ff, lx: 0.5, stormen: 3, nacht: 0x6a4a6a }));
  const a = land(D, { stap: 46, van: 13, tot: 44, zaad: 5 }), b = land(D, { stap: 20, van: 5, tot: 26, zaad: 15 }), s = (l, v) => l.map((q) => [q[0], q[1] + v, q[2], -q[3] + (q[4] > 0 ? PI : 0), 1]);
  // kraters: een wal met een donkere bodem; koepels met een tuin erin; zonnepanelen; karretjes
  const kr = new THREE.LatheGeometry([[0.01, 0.12], [0.62, 0.1], [0.8, 0.34], [1, 0.5], [1.18, 0.3], [1.5, -0.2], [1.7, -1.4]].map(([x, y]) => new THREE.Vector2(x, y)), 22), koepel = M.lijm([[M.rol(3.3, 3, 0, -0.7, 0, 0, 0, 0, 3.3, 20), 0xe8ebf4], [M.rol(3.4, 0.5, 0, 0.75, 0, 0, 0, 0, 3.4, 20), 0xff8a2a], ...[0, 1, 2, 3, 4, 5].map((i) => [M.bol(0.8, Math.cos(i) * 1.7, 1.5 + (i % 3) * 0.3, Math.sin(i) * 1.7, 1, 1.2, 1, 7), i % 2 ? 0x4fb83a : 0x78d048]), [M.doos(1.4, 1.8, 0.4, 3.2, 0.5, 0, 0, PI / 2), 0x4a5164]]);
  zetten(THREE, scene, M.lijm([[kr, (x, y, z) => { const R = Math.hypot(x, z); return R < 0.75 ? 0x8a341c : R < 1.02 ? 0xf09a64 : 0xc85c34; }]]), vk, a.filter((_, i) => i % 3 === 0).map((q) => [q[0], q[1] - 0.1, q[2], q[6] * 6, 3.4 + q[6] * 3.6]));
  const kp = a.filter((_, i) => i % 6 === 1); zetten(THREE, scene, koepel, vk, s(kp, 0.6)); const glas = new THREE.SphereGeometry(3.15, 20, 8, 0, 2 * PI, 0, PI / 2); glas.translate(0, 0.9, 0); zetten(THREE, scene, glas, new THREE.MeshStandardMaterial({ color: 0xc8f4ff, transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false }), s(kp, 0.6), false);
  zetten(THREE, scene, M.lijm([[M.rol(0.14, 3, 0, 0.6, 0), 0xaab4c8], ...[-1, 0, 1].flatMap((i) => [[M.doos(2.4, 0.12, 1.7, 0, 2.2, i * 1.8, 0, 0, 0.5), i ? 0x2a6ae0 : 0x3f8aff], [M.doos(2.5, 0.08, 0.1, 0, 2.24, i * 1.8 + 0.88, 0, 0, 0.5), 0xe8ebf4]])]), vk, s(a.filter((_, i) => i % 6 === 4), 0).flatMap((q) => [0, 1, 2].map((i) => [q[0] + i * 3.4 * Math.sin(q[3]), q[1], q[2] + i * 3.4 * Math.cos(q[3]), q[3], 1])));
  const st = (n, q) => (n > 0.6 ? 0xe58a58 : n > 0.35 ? 0xbf5a32 : 0x8a3a20); for (let i = 0; i < 3; i++) zetten(THREE, scene, M.brok(i + 41, st, { plat: 0.7 }), vk, b.filter((_, j) => j % 3 === i).map((q) => [q[0], q[1] + 0.1, q[2], q[6] * 9, 0.5 + q[6] * q[6] * 2.2]));
  // vlaggen en aliens die staan te kijken, en de raket aan de finish
  toeschouwers(D, M, vk, { stap: 58, uit: 5.2, hoog: 0.55 }); const r = new THREE.Mesh(RAKET(THREE, M), vk), g = new THREE.Group(); g.add(r); zet(g, W.sFinish + 26, -26, -2); W.main.at(W.sFinish - 260, F); const r2 = new THREE.Mesh(r.geometry, vk), g2 = new THREE.Group(); g2.add(r2); r2.scale.setScalar(0.62); zet(g2, W.sFinish - 260, 24, -2);
  sterpoort(D, M, { rand: 0xffc256, rand2: 0x5af0ff, romp: 0xe8ebf4, romp2: 0xc2401a }); void tikken;
}

// ---------- Ufo-ontvoering ----------
const GRAAN = [   // graancirkels, zoals je ze op foto's ziet
  (g, m) => { for (const [R, b] of [[0.42, 0.05], [0.28, 0.07]]) { g.lineWidth = m * b * 2; g.beginPath(); g.arc(m, m, m * R * 2, 0, 6.3); g.stroke(); } g.beginPath(); g.arc(m, m, m * 0.26, 0, 6.3); g.fill(); for (let i = 0; i < 6; i++) { const a = i * PI / 3; g.beginPath(); g.arc(m + Math.cos(a) * m * 0.84, m + Math.sin(a) * m * 0.84, m * 0.11, 0, 6.3); g.fill(); } },
  (g, m) => { for (let i = 0; i < 26; i++) { const a = i * 0.46, q = m * (0.08 + i * 0.031); g.beginPath(); g.arc(m + Math.cos(a) * q, m + Math.sin(a) * q, m * (0.03 + i * 0.0038), 0, 6.3); g.fill(); } },
  (g, m) => { g.beginPath(); for (let i = 0; i < 12; i++) { const a = i * PI / 6, q = m * (i % 2 ? 0.34 : 0.9); g.lineTo(m + Math.cos(a) * q, m + Math.sin(a) * q); } g.closePath(); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(m, m, m * 0.22, 0, 6.3); g.fill(); g.globalCompositeOperation = 'source-over'; g.lineWidth = m * 0.07; g.beginPath(); g.arc(m, m, m * 0.93, 0, 6.3); g.stroke(); },
];
const MAAN = [0.42, 0.44];   // waar de maan staat bij de Ufo-ontvoering
function ontvoer(D, M, vk) {
  const { THREE, W, F, scene, tikken, grond, doek } = D; WERELDEN.boer.decor(D); sterren(D, 1500, 2.4, { onder: 0.02 }); sterren(D, 160, 4.2, { zaad: 17, onder: 0.05 });
  schijf(D, ...MAAN, 0.085, 512, planeet({ kl: [0xf4f0d8], kraters: 22, gloed: 0xe8ffd8, lx: -0.5, nacht: 0x4a5a6a }), -7, true);
  // graancirkels in de velden: een plaat die met de helling mee ligt
  const l = land(D, { stap: 58, van: 15, tot: 30, zaad: 23 }), g = new THREE.PlaneGeometry(2, 2); g.rotateX(-PI / 2); const X = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), N = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  GRAAN.forEach((teken, k) => { const q = l.filter((_, i) => i % 3 === k); if (!q.length) return; const t = new THREE.CanvasTexture(doek(256, 256, (c, w) => { c.fillStyle = c.strokeStyle = '#fff'; teken(c, w / 2); })); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, color: [0xd8ff8a, 0xbfffd0, 0xffe88a][k], opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), q.length); m.frustumCulled = false; m.renderOrder = 1;
    q.forEach(([x, , z, , , , u], i) => { const R = 6.5 + u * 2.5, h = (a, b) => grond(x + a, z + b).h; N.set((h(-R, 0) - h(R, 0)) / (2 * R), 1, (h(0, -R) - h(0, R)) / (2 * R)).normalize(); Q.setFromUnitVectors(Y, N); m.setMatrixAt(i, X.compose(V.set(x, (h(0, 0) * 2 + h(R, 0) + h(-R, 0) + h(0, R) + h(0, -R)) / 6 + 0.35, z), Q, S.setScalar(R))); }); scene.add(m); });
  // schotels boven de velden, en het moederschip boven de finish
  vloot(D, M, land(D, { stap: 88, van: 18, tot: 46, zaad: 29 }).map((q) => [q[0], q[1] + 19 + q[6] * 8, q[2], q[6] * 6]), { R: 3.6, bundel: 26 });
  W.main.at(W.sFinish - 30, F); const moeder = new THREE.Group(), schip = new THREE.Mesh(M.schotel(30, { n: 30 }), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x3a3a5a })), licht = new THREE.Mesh(M.bundel(11, 26, 62, 0x8dff5a, 28), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, opacity: 0.42 })); moeder.add(schip, licht); licht.position.y = -9;
  const x0 = F.x + Math.cos(F.th) * 4, y0 = F.y + 60, z0 = F.z + Math.sin(F.th) * 4; moeder.position.set(x0, y0, z0); scene.add(moeder); tikken.push((t) => { schip.rotation.y = t * 0.16; moeder.position.set(x0 + Math.sin(t * 0.3) * 6, y0 + Math.sin(t * 0.7) * 1.6, z0 + Math.cos(t * 0.23) * 6); licht.material.opacity = 0.36 + 0.1 * Math.sin(t * 4); });
}

// ---------- de wereld per piste ----------
const dek = (naam) => { const s = STIJL[naam]; return { ...s, map: (g, w, h) => DEK[naam](g, w, h, false), gloei: (g, w, h) => DEK[naam](g, w, h, true) }; };
const heelal = (naam, haze, extra = {}) => ({ haze, mist: 0.00085, hor: haze, mid: haze, zen: haze, warm: 0, zon: 0xfff2dc, zonK: 0.62, hemi: 0xb4b8ff, grond: 0x7a6ab0, hemiK: 1.25, wolk: 0, ...extra });
// kristallen in plaats van bomen (op de zwevende pistes staan ze enkel op de baan zelf)
const kristalboom = (kl) => (THREE, { partsGeo }) => { const M = ruimteModellen(THREE); return (seed) => { const g = M.kristal(seed, 8.4, kl, 7), k = g.attributes.color, p = g.attributes.position; let n = 0; const l = []; for (let i = 0; i < p.count; i++) l.push([k.getX(i), k.getY(i), k.getZ(i)]); g.deleteAttribute('color'); g.deleteAttribute('normal'); return partsGeo([[g, () => l[n++] || l[0]]]); }; };
const zwevend = (naam, lucht, kl, boom, extra = {}) => ({
  zweef: () => true, baan: () => dek(naam), kl, los: extra.los || [0xbfe8ff, 0x7f9aff], stof: extra.stof || [[0.8, 0.86, 1.1], [0.42, 0.4, 0.8]], leeg: true, storm: 'ster', railPaal: STIJL[naam].romp, schans: STIJL[naam].romp, boom: kristalboom(boom), lucht: { nacht: lucht, dag: lucht }, ...extra,
  decor(D) {
    const { THREE, tikken } = D, M = ruimteModellen(THREE), vk = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x2c2c4a }), st = STIJL[naam]; horizon(D, nevel(HEMEL[naam]), { w: 2048, h: 1024, bol: true, orde: -8 }).material.transparent = false;
    sterren(D, 1900, 2.3); sterren(D, 260, 4.4, { zaad: 27 }); ZWEVEND[naam](D, M, vk, st); bogen(D, st); sterpoort(D, M, st); toeschouwers(D, M, vk, { stap: 46 }); sterrenstof(D, 0xdfe8ff); void tikken;
  },
});
const GRIJS = { snow: 0x8a80c0, snowLo: 0x5a4f90, under: 0x3a3068, rock: 0x4a3f7a, rock2: 0x6a5ea0, forest: 0x5a4f90, forestFar: 0x4a3f7a, field: 0x8a80c0, piste: 0xffffff };
export const RUIMTE = {
  saturn: () => zwevend('saturn', heelal('saturn', 0x3a2560, { zon: 0xffe8c4, zonOp: [0.86, 0.72], hemi: 0xd8c4ff, grond: 0xb08a90 }), GRIJS, [0x2a78e0, 0x7fd8ff, 0xffffff], { los: [0xfff2dc, 0xe2b98a], stof: [[1.05, 0.95, 0.86], [0.66, 0.5, 0.62]] }),
  station: () => zwevend('station', heelal('station', 0x123064, { zonOp: [-0.6, 0.72], hemi: 0xb8d4ff, grond: 0x5a86c0 }), GRIJS, [0x1f8a90, 0x4af0d8, 0xf0fffc], {
    koker: { vorm: 'blok', keer: 1, buiten: 0xa4b0c8, binnen: 0xffffff, rand: 0xffb42a, licht: 0x35f0d8, teken: gangwand } }),
  regen: () => zwevend('regen', heelal('regen', 0x3c1256, { zonOp: [0.5, 0.9], geenZon: true, hemi: 0xe0b4ff, grond: 0x8a4a9a }), GRIJS, [0x5a2ac0, 0xff5ad2, 0xffe0fa], { los: [0xffc0f4, 0xb06aff], stof: [[1.0, 0.72, 1.05], [0.5, 0.28, 0.72]] }),
  gat: () => zwevend('gat', heelal('gat', 0x1a1044, { zonOp: [0.4, 1.0], geenZon: true, hemi: 0xc4b8ff, grond: 0xa06a70, zonK: 0.56 }), GRIJS, [0x7a3a1a, 0xffa838, 0xfff0c8], { los: [0xffd8a0, 0xa07aff], stof: [[1.05, 0.84, 0.66], [0.5, 0.34, 0.66]] }),
  bruimte: () => zwevend('bruimte', heelal('bruimte', 0x14384a, { zonOp: [0.6, 0.8], geenZon: true, hemi: 0xb8ffd8, grond: 0x6a5aa8 }), GRIJS, [0x1f6a4a, 0x7aff5a, 0xf0ffd0], { los: [0xc8ffb0, 0x8a6aff], stof: [[0.8, 1.05, 0.8], [0.4, 0.34, 0.7]] }),
  mars: () => ({
    kl: { snow: 0xcc5a30, snowLo: 0xa03f20, under: 0x84341c, rock: 0x7a2f1e, rock2: 0xa84e2e, forest: 0xb4522e, forestFar: 0xa84c30, field: 0xd87444, piste: 0xffd6a2 },
    los: [0xe8925e, 0xb85a34], stof: [[1.0, 0.72, 0.5], [0.66, 0.34, 0.2]], warm: true, storm: 'zand', vlek: [0.78, 0.4, 0.22], dicht: 0.22, leeg: true, railPaal: 0x9aa4b4, schans: 0xc05a34,
    lucht: { dag: { haze: 0xf6b48a, mist: 0.0005, hor: 0xffcf9a, mid: 0xe07c84, zen: 0x45296e, warm: 0.8, berg: [1, 0xdc8a78, 0xb85a44, 0xb0553e, 0xffd9bc], zon: 0xfff0d8, zonK: 0.95, zonOp: [-0.6, 0.42], hemi: 0xffdcc8, grond: 0xc87a52, hemiK: 1.15, wolk: 0.25 } },
    // een pilaar van rode steen: laag op laag, met een bredere kop
    boom: (THREE, { partsGeo, rng }) => (seed) => { const r = rng(seed), parts = [], K = (y, ny) => { const b = Math.sin(y * 2.1 + seed) * 0.5 + 0.5, k = 0.72 + 0.34 * (ny * 0.5 + 0.5); return [(0.78 + b * 0.16) * k, (0.32 + b * 0.16) * k, (0.17 + b * 0.1) * k]; }; for (const [x, z, h, R] of [[0, 0, 8.6, 1.5], [1.9, 0.9, 5.2, 1.0], [-1.5, 1.3, 3.4, 0.9]]) { let y = -0.6; for (let i = 0; y < h; i++) { const H = 0.8 + r() * 1.1, q = R * (1.1 - y / h * 0.45) * (i % 2 ? 0.78 : 1) * (y > h * 0.72 ? 1.45 : 1), g = new THREE.CylinderGeometry(q * 0.92, q, H, 8); g.rotateY(r() * 3); g.translate(x + (r() - 0.5) * 0.24, y + H / 2, z + (r() - 0.5) * 0.24); parts.push([g, K]); y += H * 0.96; } } return partsGeo(parts); },
    decor(D) { const M = ruimteModellen(D.THREE); mars(D, M, new D.THREE.MeshLambertMaterial({ vertexColors: true })); },
  }),
  ontvoer: () => ({
    ...WERELDEN.boer, kl: { snow: 0x4c9a72, snowLo: 0x2f7560, under: 0x285a4c, rock: 0x4a5a6a, rock2: 0x64788a, forest: 0x2a6a58, forestFar: 0x265c54, field: 0x5fae82, piste: 0xa8c8c0 }, storm: null, los: [0xc8f0e0, 0x7fc0b8], stof: [[0.7, 0.95, 0.9], [0.3, 0.5, 0.56]], railPaal: 0x6a7a90,
    lucht: { nacht: { haze: 0x1c4450, mist: 0.0014, hor: 0x2f8a74, mid: 0x143a5e, zen: 0x070f2c, warm: 0, pano: null, berg: [3, 0x1f5a60, 0x163e4a], zon: 0xc4e4ff, zonK: 0.42, zonOp: MAAN, geenZon: true, hemi: 0x9ad8e8, grond: 0x3f7a68, hemiK: 1.15, wolk: 0 } },
    // dezelfde appelbomen, in het blauwgroene licht van de maan
    boom: (THREE, h, W) => { const f = WERELDEN.boer.boom(THREE, h, W); return (seed) => { const g = f(seed), c = g.attributes.color; for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * 0.62, c.getY(i) * 0.72, c.getZ(i) * 1.5 + 0.1); return g; }; },
    decor(D) { const M = ruimteModellen(D.THREE); ontvoer(D, M, new D.THREE.MeshLambertMaterial({ vertexColors: true })); },
  }),
};
// de gang van het ruimtestation: platen, leidingen, ramen met sterren en een lichtstrook. x = van de vloer over het plafond naar de andere vloer, y = langs de baan
function gangwand(g, w, h) {
  const r = toeval(3); g.fillStyle = '#c4cde0'; g.fillRect(0, 0, w, h); for (let x = 0; x < 12; x++) for (let y = 0; y < 4; y++) { const k = 0.88 + r() * 0.18, X = x * w / 12, Y = y * h / 4; g.fillStyle = `rgb(${186 * k | 0},${198 * k | 0},${220 * k | 0})`; g.fillRect(X + 2, Y + 2, w / 12 - 4, h / 4 - 4); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(X + 3, Y + 3, w / 12 - 6, 3); g.fillStyle = 'rgba(40,54,92,0.35)'; g.fillRect(X + 2, Y + h / 4 - 6, w / 12 - 4, 4); }
  for (const kant of [0, 1]) { const X = (u) => (kant ? w * (1 - u) : w * u); g.fillStyle = '#ff8a2a'; g.fillRect(X(0.075) - 5, 0, 10, h); g.fillStyle = '#5a6a90'; g.fillRect(X(0.11) - 4, 0, 8, h); g.fillStyle = '#16204a'; g.beginPath(); g.ellipse(X(0.205), h * 0.5, w * 0.042, h * 0.3, 0, 0, 6.3); g.fill(); g.strokeStyle = '#e8eefc'; g.lineWidth = 7; g.stroke(); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.6})`; const a = r() * 6.3, d = Math.sqrt(r()) * 0.85; g.fillRect(X(0.205) + Math.cos(a) * d * w * 0.042, h * 0.5 + Math.sin(a) * d * h * 0.3, 2, 2); } g.fillStyle = '#2ff0d8'; g.fillRect(X(0.3) - 6, 0, 12, h); }
  g.fillStyle = '#7f8cab'; g.fillRect(w * 0.42, 0, w * 0.16, h); g.fillStyle = '#d8fff8'; for (const y of [0.1, 0.6]) g.fillRect(w * 0.485, h * y, w * 0.03, h * 0.3); g.fillStyle = 'rgba(47,240,216,0.6)'; for (const x of [0.43, 0.56]) g.fillRect(w * x, 0, w * 0.01, h);
}
export { STIJL, HEMEL, DEK, nevel, planeet, aardkaart, rgb, meng, rond, achter, stip, volg, sterren, schijf, bolkap, damprand, baanpunten, strooi, bogen, sterrenregen, sterrenstof, kristalboom, toeschouwers, sterpoort, lachzon };
