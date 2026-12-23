// Vuurwerk (23 dec, ronde 2 van stap 8): op deze berg is het elke nacht oudjaar. Een feestvloer vol confetti, een stad vol lichtjes in het dal, vuurwerk van voor tot achter,
// en om de paar bochten een boog die aftelt: van 10 bij de start tot 1 vlak voor de finish. Op de torenklok achter de finish loopt het intussen naar twaalf uur.
import { zetten, land, langs, publiek, toeval, horizon, poorten, DIEPTE } from './wereldhulp.js';
import { klaar, naarBaan, fontein } from './wereld-berg.js';
import { vormhulp } from './vormhulp.js';
import { vuurwerk } from './vuurwerk3d.js';
import { t as tekst } from './i18n.js';

const PI = Math.PI, GOUD = 0xffcf4a, ROZE = 0xff5fb4, BLAUW = 0x5fd0ff, GROEN = 0x7dff9a, PAARS = 0x9a6aff, WIT = 0xffffff, FEEST = [GOUD, ROZE, BLAUW, GROEN, PAARS, 0xff8a3a];
const hex = (k) => '#' + k.toString(16).padStart(6, '0'), LETTER = (px) => `${px}px "Russo One", Rubik, "Arial Black", sans-serif`;

// de feestvloer: donkerblauwe tegels vol confetti en slingers, met een gouden streep vol lampjes langs elke kant (tegel van 16 bij 16 m)
const vloer = (g, w, h, gloei) => {
  const r = toeval(8), m = w / 16; g.fillStyle = gloei ? '#000' : '#5648b4'; g.fillRect(0, 0, w, h); const om = (x, y, f) => { for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { if (x + ox < -90 || x + ox > w + 90 || y + oy < -90 || y + oy > h + 90) continue; g.save(); g.translate(x + ox, y + oy); f(); g.restore(); } };
  if (!gloei) {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const k = 0.93 + r() * 0.16; g.fillStyle = `rgb(${90 * k | 0},${78 * k | 0},${190 * k | 0})`; g.fillRect(x * w / 8 + 2, y * h / 8 + 2, w / 8 - 4, h / 8 - 4); }
    for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, a = r() * 6.3, k = hex(FEEST[i % 6]); om(x, y, () => { g.rotate(a); g.strokeStyle = k; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); for (let q = 0; q < 22; q++) g.lineTo(q * 3.4 - 36, Math.sin(q * 0.8) * 6); g.stroke(); }); }   // slingers
  }
  for (let i = 0; i < 520; i++) { const x = r() * w, y = r() * h, a = r() * 6.3, k = FEEST[Math.floor(r() * 6)], b = 5 + r() * 6, l = r() < 0.4; if (gloei && i % 9) continue; om(x, y, () => { g.rotate(a); g.fillStyle = gloei ? hex(k) : r() < 0 ? '' : hex(k); g.globalAlpha = gloei ? 0.5 : 0.92; if (l) { g.beginPath(); g.arc(0, 0, b * 0.6, 0, 7); g.fill(); } else g.fillRect(-b, -b * 0.55, b * 2, b * 1.1); g.globalAlpha = 1; }); }
  for (const o of [-w / 2, w / 2]) for (const k of [-1, 1]) { const x = o + w / 2 + k * 6.2 * m; if (!gloei) { g.fillStyle = '#2a1f6a'; g.fillRect(x - 0.34 * m, 0, 0.68 * m, h); g.fillStyle = '#ffcf4a'; g.fillRect(x - 0.24 * m, 0, 0.48 * m, h); } for (let i = 0; i < 16; i++) { const y = (i + 0.5) * h / 16; g.fillStyle = gloei ? '#ffe9a0' : '#fffbe0'; g.beginPath(); g.arc(x, y, 0.15 * m, 0, 7); g.fill(); } }
};
// de stad aan de horizon: drie rijen torens vol lichtjes, met een reuzenrad en een paar kranen
const skyline = (g, w, h) => {
  const r = toeval(21), G = h * 0.94; const z = g.createLinearGradient(0, h * 0.2, 0, h); z.addColorStop(0, 'rgba(255,120,190,0)'); z.addColorStop(0.75, 'rgba(255,120,190,0.26)'); z.addColorStop(1, 'rgba(255,190,120,0.55)'); g.fillStyle = z; g.fillRect(0, h * 0.2, w, h * 0.8);
  for (const [k, H, n, dicht] of [['#4a3a94', 0.44, 40, 0.22], ['#322878', 0.36, 34, 0.36], ['#1e1a56', 0.26, 30, 0.5]]) for (let i = 0; i < n; i++) {
    const b = w / n * (0.62 + r() * 0.62), x = (i + r() * 0.5) * w / n, hh = h * H * (0.45 + r() * 0.62), top = r(); for (const o of [0, -w]) { g.fillStyle = k; g.fillRect(x + o, G - hh, b, hh + h * 0.06); if (top > 0.72) { g.beginPath(); g.moveTo(x + o, G - hh); g.lineTo(x + o + b / 2, G - hh - b * 0.8); g.lineTo(x + o + b, G - hh); g.fill(); } else if (top > 0.5) g.fillRect(x + o + b * 0.46, G - hh - b * 0.7, b * 0.08, b * 0.7); }
    const kx = Math.max(3, Math.floor(b / 13)), ky = Math.floor(hh / 15), kl = ['#ffe08a', '#ffc46a', '#fff4d0', '#9adcff', '#ff9ad0']; for (let a = 0; a < kx; a++) for (let c = 1; c < ky; c++) if (r() < dicht) { g.fillStyle = kl[r() < 0.75 ? Math.floor(r() * 3) : 3 + Math.floor(r() * 2)]; g.globalAlpha = 0.55 + r() * 0.45; for (const o of [0, -w]) g.fillRect(x + o + (a + 0.28) * b / kx, G - hh + c * 15, b / kx * 0.46, 7); g.globalAlpha = 1; }
  }
  { const x = w * 0.2, R = h * 0.2, y = G - R - 16; g.lineWidth = 4; for (const [q, k] of [[1, '#ff7ac8'], [0.62, '#7adcff']]) { g.strokeStyle = k; g.beginPath(); g.arc(x, y, R * q, 0, 7); g.stroke(); } g.strokeStyle = '#cfc4ff'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i * PI / 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); g.stroke(); g.fillStyle = hex(FEEST[i % 6]); g.beginPath(); g.arc(x + Math.cos(a) * R, y + Math.sin(a) * R, 7, 0, 7); g.fill(); } g.lineWidth = 6; g.beginPath(); g.moveTo(x - R * 0.5, G); g.lineTo(x, y); g.lineTo(x + R * 0.5, G); g.stroke(); }
};
// en onder je: straten en pleinen vol lichtjes, naar voren toe steeds groter
const straten = (g, w, h) => {
  const r = toeval(31), z = g.createLinearGradient(0, 0, 0, h); z.addColorStop(0, '#5a3a8a'); z.addColorStop(0.12, '#33287a'); z.addColorStop(0.5, '#1f1c58'); z.addColorStop(1, '#141240'); g.fillStyle = z; g.fillRect(0, 0, w, h);
  for (let j = 0; j < 34; j++) { const u = j / 33, y = h * (0.02 + u * u * 0.98), n = Math.round(130 * (1 - u) + 26); for (let i = 0; i < n; i++) { const x = r() * w, s = 1.1 + u * u * 6, k = r(); g.fillStyle = k < 0.6 ? '#ffd27a' : k < 0.8 ? '#fff2cc' : k < 0.9 ? '#ff8ac8' : '#8ad8ff'; g.globalAlpha = 0.45 + r() * 0.5; g.fillRect(x, y + (r() - 0.5) * h * 0.03, s * 1.5, s); } } g.globalAlpha = 1;
  for (let i = 0; i < 9; i++) { let x = r() * w, y = 0; const k = (r() - 0.5) * 3; g.fillStyle = '#ffb45a'; while (y < h) { const u = y / h; for (const o of [-w, 0, w]) { g.globalAlpha = 0.75; g.fillRect(x + o, y, 2 + u * 7, 1.4 + u * 4); } y += 4 + u * 20; x += k * (1 + u * 5); } } g.globalAlpha = 1;
  g.globalCompositeOperation = 'destination-in'; const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.05, 'rgba(0,0,0,1)'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
};
// staat er op deze plek niets in de weg voor een boog?
const vrij = (W, s) => s > 60 && s < W.sFinish - 24 && !(s > W.sA - 70 && s < W.sB + 40) && ![...(W.airs || []), ...(W.vallen || []), ...(W.gaps || []), ...(W.tunnels || []), ...(W.rails || [])].some((z) => (z.path || 0) === 0 && s > z.s0 - 22 && s < z.s1 + 14);

const decor = (D) => {
  const { THREE, W, F, scene, zet, tikken, bankY, plekken, lichtjes, doek } = D, H = klaar(D), { M, l, vk, dub } = H, V = vormhulp(THREE, M), P = W.main, r = toeval(77), nacht = W.licht !== 'dag', licht = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false }); vk.emissive.setHex(0x2a2450); dub.emissive.setHex(0x2a2450);
  P.at(0, F); const x0 = F.x, z0 = F.z; P.at(W.sFinish, F); const xf = F.x, zf = F.z, th = Math.atan2(xf - x0, -(zf - z0)), ver = Math.hypot(xf - x0, zf - z0);
  horizon(D, straten, { ...DIEPTE, orde: -7.1 }); horizon(D, skyline, { w: 4096, h: 512, laag: -0.05, hoog: 0.24, keer: 1, orde: -6.6 });
  vuurwerk(D, { richting: th, n: 15, per: 130, breed: 1.8, laag: 0.16, hoog: 0.62, maat: 1.35, staart: 5 }); vuurwerk(D, { richting: th + PI, n: 6, per: 100, breed: 2.4, laag: 0.2, hoog: 0.6, maat: 1.2, staart: 4 });

  // ---- slingers van gouden lampjes, van paal tot paal
  { const pos = [], kl = [], palen = [], LK = [[1, 0.82, 0.36], [1, 0.95, 0.8], [1, 0.5, 0.78]]; for (const rij of [plekken.filter((p) => !p[4]), plekken.filter((p) => p[4])]) for (let i = 0; i < rij.length; i++) { const a = rij[i], b = rij[i + 1]; palen.push([a[0], a[1], a[2], -a[3], 1]); if (!b || b[5] - a[5] > 50) continue; for (let k = 0; k < 9; k++) { const u = k / 9, zak = Math.sin(u * PI) * 1.1, c = LK[k % 3]; pos.push(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 4.3 - zak, a[2] + (b[2] - a[2]) * u); kl.push(...c); } }
    zetten(THREE, scene, l([[M.rol(0.09, 4.6, 0, 2.0, 0), 0x3a2f7a], [M.rol(0.13, 0.3, 0, 0.35, 0), GOUD], [M.bol(0.2, 0, 4.4, 0), GOUD]]), vk, palen); tikken.push(lichtjes(THREE, scene, pos, kl, 0.26)); }

  // ---- de bogen die aftellen: 10, 9, 8, ... 1
  const cijfers = new THREE.CanvasTexture(doek(1280, 512, (g) => { for (let i = 0; i < 10; i++) { const x = (i % 5) * 256 + 128, y = Math.floor(i / 5) * 256 + 128, k = hex(FEEST[i % 6]); g.fillStyle = '#1a1250'; g.beginPath(); g.arc(x, y, 122, 0, 7); g.fill(); g.strokeStyle = k; g.lineWidth = 14; g.beginPath(); g.arc(x, y, 104, 0, 7); g.stroke(); g.font = LETTER(i === 9 ? 136 : 164); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#0c0730'; g.strokeText(String(i + 1), x, y + 8); g.fillStyle = '#ffffff'; g.fillText(String(i + 1), x, y + 8); } })); cijfers.colorSpace = THREE.SRGBColorSpace; cijfers.anisotropy = 4;
  const cm = new THREE.MeshBasicMaterial({ map: cijfers, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, toneMapped: false }), lampG = [], knip = []; let vorig = 40;
  for (let n = 10; n >= 1; n--) {
    const doel = 130 + (W.sFinish - 60 - 130) * (10 - n) / 9; let s = doel; for (let q = 0; q < 60 && !(vrij(W, s) && s > vorig + 40); q++) s = doel + (q % 2 ? 1 : -1) * Math.ceil(q / 2) * 6; if (!vrij(W, s)) continue; vorig = s; P.at(s, F); const b = F.wr - F.wl + 3.2, g = new THREE.Group(), k = FEEST[(n - 1) % 6], d = [], lp = [], N = 18;
    for (const z of [-1, 1]) for (let y = 0; y < 7; y++) d.push([M.doos(0.7, 1.1, 0.7, z * b / 2, y * 1.1 + 0.2, 0), y % 2 ? GOUD : 0x4a3aa8]); for (let i = 0; i <= N; i++) { const a = PI * i / N, x = -Math.cos(a) * b / 2, y = 7.7 + Math.sin(a) * 3.0; d.push([M.doos(b / N * 1.7, 0.6, 0.6, x, y, 0, 0, 0, PI / 2 - a), i % 2 ? GOUD : 0x4a3aa8]); lp.push([M.bol(0.19, x, y, 0.42, 1, 1, 1, 7), i % 2 ? WIT : k]); }
    for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI; lp.push([M.bol(0.17, Math.cos(a) * 2.45, 10.9 + Math.sin(a) * 2.45, 0.12, 1, 1, 1, 7), i % 2 ? GOUD : k]); } const pl = new THREE.PlaneGeometry(4.9, 4.9), uv = pl.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, ((n - 1) % 5 + uv.getX(i)) / 5, (1 - Math.floor((n - 1) / 5) + uv.getY(i)) / 2);
    g.add(new THREE.Mesh(l(d), vk)); const lm = new THREE.Mesh(l(lp), licht.clone()), c = new THREE.Mesh(pl, cm); c.position.set(0, 10.9, 0.16); lm.userData.prop = true; g.add(lm, c); zet(g, s, (F.wl + F.wr) / 2); lampG.push(lm.material); knip.push(n);
  }
  tikken.push((t) => { lampG.forEach((m, i) => { m.color.setScalar(0.72 + 0.28 * Math.sin(t * 6 + i * 1.3)); }); });

  // ---- kisten met vuurpijlen langs de kant, en potten die vonken spuiten
  const kist = l([[M.doos(1.5, 0.8, 1.0, 0, 0.3, 0), 0x9a5a2a], [M.doos(1.6, 0.14, 1.1, 0, 0.72, 0), 0xc88a4a], ...[0, 1, 2, 3, 4].flatMap((i) => { const x = (i - 2) * 0.29, z = (i % 2) * 0.3 - 0.15, k = FEEST[i], a = (i - 2) * -0.12; return [[M.rol(0.12, 0.8, x - a * 0.9, 1.5, z, 0, 0, a, 0.12, 9), k], [M.kegel(0.17, 0.34, x - a * 1.45, 2.05, z, 0, 0, a, 9), WIT], [M.rol(0.02, 1.4, x - a * 0.3, 0.9, z, 0, 0, a, 0.02, 5), 0xd8b070]]; })]), rand = langs(D, 23, 2.1, { om: true, van: 30 }); zetten(THREE, scene, kist, vk, rand.filter((_, i) => i % 2 === 0).map((q) => [q[0], q[1] - 0.05, q[2], q[3] + PI / 2, 1.1]));
  const pot = l([[M.rol(0.42, 0.75, 0, 0.35, 0, 0, 0, 0, 0.3, 12), 0xc8322b], [M.rol(0.44, 0.12, 0, 0.42, 0, 0, 0, 0, 0.42, 12), GOUD]]), potten = rand.filter((_, i) => i % 2); zetten(THREE, scene, pot, vk, potten.map((q) => [q[0], q[1] - 0.05, q[2], 0, 1.2])); [[1, 0.82, 0.36], [1, 0.5, 0.8], [0.5, 0.85, 1]].forEach((k, i) => fontein(D, potten.filter((_, j) => j % 3 === i).map((q) => [q[0], q[1] + 0.9, q[2], 0, PI / 2]), { per: 26, v: 9.5, duur: 1.15, kleur: k, maat: 0.42, zwaar: 13, spreid: 0.42, alfa: 1 }));

  // ---- partytenten met een tafel, en feestvierders die juichen
  const tent = (k) => l([...[-1, 1].flatMap((x) => [-1, 1].map((z) => [M.rol(0.08, 3, x * 2.1, 1.5, z * 1.6), WIT])), [new THREE.ConeGeometry(3.5, 1.5, 4, 1).rotateY(PI / 4).scale(1, 1, 0.8).translate(0, 3.7, 0), k], ...[...Array(9)].map((_, i) => [M.bol(0.2, -2.1 + i * 0.525, 2.95, 1.75, 1, 1, 0.6, 7), i % 2 ? WIT : k]), [M.doos(3.4, 0.12, 1.1, 0, 1.0, 0), WIT], [M.doos(3.5, 0.5, 1.2, 0, 0.72, 0), 0xf2e8ff], ...[0, 1, 2, 3].flatMap((i) => [[M.rol(0.02, 0.34, -1.2 + i * 0.8, 1.25, 0.2), WIT], [M.kegel(0.11, 0.26, -1.2 + i * 0.8, 1.5, 0.2, PI, 0, 0, 8), 0xffe08a]]), [M.rol(0.15, 0.55, 0, 1.35, -0.2, 0, 0, 0, 0.15, 10), 0x1f6a3a], [M.rol(0.06, 0.35, 0, 1.75, -0.2, 0, 0, 0, 0.05, 8), GOUD]]), tn = land(D, { stap: 52, van: 6.5, tot: 10, zaad: 13, los: 0.4 }); [ROZE, 0x5a4ad8, 0x2fb8c8].forEach((k, i) => zetten(THREE, scene, tent(k), dub, tn.filter((_, j) => j % 3 === i).map((q) => [q[0], q[1] - 0.1, q[2], naarBaan(q), 1.1])));
  { const v = []; for (const q of tn) { const a = naarBaan(q), c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 1.15, z = 2.5 + (i % 2) * 0.5; v.push([q[0] + c * x + s * z, q[1] - 0.1, q[2] - s * x + c * z, a]); } } const kan = (W.cannons || [])[0], bij = [[W.sFinish - 44, W.sFinish + 6], [18, 52], ...(kan ? [[kan.s - 34, kan.s - 6]] : [])]; for (const [a, b] of bij) for (const uit of [2.0, 3.2]) for (const q of langs(D, 1.5, uit, { van: a + uit, tot: b })) v.push([q[0], q[1], q[2], q[3] + PI / 2]); publiek(D, M, v); }

  // ---- blinkende spiegelbollen en trossen ballonnen in de tuin
  const bal = M.ballon ? M.ballon() : null; if (bal) zetten(THREE, scene, bal, vk, land(D, { stap: 30, van: 4, tot: 8, zaad: 51 }).map((q) => [q[0], q[1], q[2], q[6] * 6, 1.4]));
  // struiken vol lampjes en hoge vuurkorven
  zetten(THREE, scene, l([[M.rol(0.09, 1.7, 0, 0.8, 0), 0x2a2454], [V.kom([[0.05, 0], [0.42, 0.1], [0.62, 0.5], [0.58, 0.52], [0.36, 0.16], [0.03, 0.08]], 0, 1.55, 0, 1, 1, 14), 0x2a2454]]), dub, rand.filter((_, i) => i % 4 === 0).map((q) => [q[0], q[1] - 0.05, q[2] + 0.4, 0, 1.1]));

  // ---- de torenklok achter de finish: hij loopt mee, en als je er bent, slaat hij twaalf
  { P.at(W.sFinish, F); const g = new THREE.Group(), steen = 0xb8a8e0, licht2 = 0x8a7ac8; const romp = [[M.doos(13, 46, 13, 0, 16, 0), steen], [M.doos(14.4, 1.4, 14.4, 0, 39.5, 0), WIT], [M.doos(15, 14, 15, 0, 47, 0), licht2], [M.doos(16.4, 1.4, 16.4, 0, 54.6, 0), WIT], [new THREE.ConeGeometry(11.4, 16, 4, 1).rotateY(PI / 4).translate(0, 63, 0), 0x3a2f8a], [M.bol(1.1, 0, 71.6, 0), GOUD], [M.rol(0.2, 5, 0, 74, 0), GOUD], ...[-1, 1].flatMap((x) => [-1, 1].flatMap((z) => [[M.doos(1.8, 40, 1.8, x * 6.4, 18, z * 6.4), WIT], [M.kegel(1.3, 5, x * 7.2, 57.6, z * 7.2, 0, PI / 4, 0, 4), 0x3a2f8a]])), ...[6, 14, 22, 30].flatMap((y) => [-3, 0, 3].flatMap((x) => [[M.doos(1.3, 3.6, 0.3, x, y, 6.55), 0xffe08a], [M.doos(0.3, 3.6, 1.3, -6.55, y, x), 0xffe08a]]))];
    const wijzer = (b, L, k) => { const q = new THREE.Mesh(new THREE.BoxGeometry(b, L, 0.3).translate(0, L / 2 - 0.5, 0), new THREE.MeshBasicMaterial({ color: k, toneMapped: false })); return q; }, vlak = new THREE.CanvasTexture(doek(512, 512, (c) => { c.fillStyle = '#ffcf4a'; c.beginPath(); c.arc(256, 256, 254, 0, 7); c.fill(); c.fillStyle = '#fff8e4'; c.beginPath(); c.arc(256, 256, 224, 0, 7); c.fill(); c.fillStyle = '#2a1f6a'; for (let i = 0; i < 60; i++) { c.save(); c.translate(256, 256); c.rotate(i * PI / 30); c.fillRect(i % 5 ? -3 : -9, -214, i % 5 ? 6 : 18, i % 5 ? 16 : 46); c.restore(); } })); vlak.colorSpace = THREE.SRGBColorSpace;
    const wm = new THREE.MeshBasicMaterial({ map: vlak, toneMapped: false }), W1 = [], W2 = []; g.add(new THREE.Mesh(l(romp), vk)); for (const [x, z, a] of [[0, 7.7, 0], [-7.7, 0, -PI / 2], [7.7, 0, PI / 2]]) { const f = new THREE.Group(), s = new THREE.Mesh(new THREE.CircleGeometry(6.4, 40), wm), a1 = wijzer(0.62, 3.9, 0x2a1f6a), a2 = wijzer(0.42, 5.6, 0xe5352b); a1.position.z = 0.25; a2.position.z = 0.5; f.add(s, a1, a2); f.position.set(x, 47, z); f.rotation.y = a; g.add(f); W1.push(a1); W2.push(a2); }
    zet(g, W.sFinish + 46, F.wr + 24, -6, 0.25); const pos = new THREE.Vector3(xf, 0, zf); let oud = 9; tikken.push((t, cam) => { if (!cam) return; const rest = Math.min(1, Math.hypot(cam.x - pos.x, cam.z - pos.z) / ver), min = Math.max(0, rest * 10.5 - 0.12); oud += (min - oud) * 0.1; for (const m of W2) m.rotation.z = oud * PI / 30; for (const m of W1) m.rotation.z = oud * PI / 360; }); }

  // ---- het grote bord boven de weide na de finish
  { P.at(W.sFinish, F); const zin = tekst('GELUKKIG NIEUWJAAR!'), tx = new THREE.CanvasTexture(doek(1536, 320, (g, w, h) => { g.textAlign = 'center'; g.textBaseline = 'middle'; let px = 170; g.font = LETTER(px); while (g.measureText(zin).width > w - 90) { px -= 6; g.font = LETTER(px); } g.lineJoin = 'round'; g.lineWidth = px * 0.34; g.strokeStyle = '#16104a'; g.strokeText(zin, w / 2, h / 2); g.lineWidth = px * 0.12; g.strokeStyle = '#ff5fb4'; g.strokeText(zin, w / 2, h / 2); const z = g.createLinearGradient(0, h * 0.25, 0, h * 0.75); z.addColorStop(0, '#fffbe0'); z.addColorStop(0.5, '#ffe27a'); z.addColorStop(1, '#ffb42a'); g.fillStyle = z; g.fillText(zin, w / 2, h / 2); })); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const g = new THREE.Group(), B = 34, m = new THREE.Mesh(new THREE.PlaneGeometry(B, B * 320 / 1536), new THREE.MeshBasicMaterial({ map: tx, transparent: true, side: THREE.DoubleSide, toneMapped: false })), d = [], lp = []; m.position.y = 15.5; for (const z of [-1, 1]) { for (let y = 0; y < 13; y++) d.push([M.doos(0.9, 1.4, 0.9, z * (B / 2 + 0.6), y * 1.4 - 2, 0), y % 2 ? GOUD : 0x4a3aa8]); d.push([M.bol(0.95, z * (B / 2 + 0.6), 17.2, 0), GOUD]); } for (let i = 0; i <= 34; i++) for (const y of [12.0, 19.0]) lp.push([M.bol(0.24, -B / 2 + i * B / 34, y + (y > 15 ? 1 : -1) * Math.sin(i / 34 * PI) * 0.8, 0.1, 1, 1, 1, 7), FEEST[(i + (y > 15 ? 3 : 0)) % 6]]);
    const lm = licht.clone(), lam = new THREE.Mesh(l(lp), lm); g.add(m, new THREE.Mesh(l(d), vk), lam); zet(g, W.sFinish + 34, (F.wl + F.wr) / 2); tikken.push((t) => { lm.color.setScalar(0.7 + 0.3 * Math.sin(t * 7)); m.scale.setScalar(1 + 0.015 * Math.sin(t * 3.5)); }); }
  // grote vonkenfonteinen aan de finish en bij de vuurpijl
  { const b = []; for (const s of [W.sFinish - 30, W.sFinish - 10, W.sFinish + 12, ...((W.cannons || []).map((c) => c.s - 6))]) for (const k of [-1, 1]) { P.at(s, F); const d = (k < 0 ? F.wl : F.wr) + k * 1.9; b.push([F.x + Math.cos(F.th) * d, F.y + bankY(F, k < 0 ? F.wl : F.wr) + 0.3, F.z + Math.sin(F.th) * d, 0, PI / 2]); } fontein(D, b, { per: 60, v: 17, duur: 1.5, kleur: [1, 0.84, 0.42], maat: 0.5, zwaar: 13, spreid: 0.3, alfa: 1 }); }
  poorten(D, vk, (w) => l([...[-1, 1].flatMap((k) => [0, 1, 2, 3, 4, 5].map((y) => [M.doos(0.95, 1.2, 0.95, k * w / 2, y * 1.2 + 0.3, 0), y % 2 ? GOUD : 0x5a48c8])), [M.doos(w + 2.2, 1.3, 1.1, 0, 7.6, 0), 0x3a2f8a], [M.doos(w + 2.4, 0.24, 1.2, 0, 8.3, 0), GOUD], [M.doos(w + 2.4, 0.24, 1.2, 0, 6.95, 0), GOUD], ...[...Array(11)].map((_, i) => [M.bol(0.27, (i - 5) * w / 10.4, 7.6, 0.6, 1, 1, 1, 8), FEEST[i % 6]])]));
  void r; void nacht; void V;
};

export const VUURWERK = {
  kl: { snow: 0x4f55a8, snowLo: 0x3a3f8c, under: 0x2c2f70, rock: 0x5e4aa0, rock2: 0x7c66bc, forest: 0x2f3b80, forestFar: 0x34428c, field: 0x5c62b6, piste: 0x6a5ab0 },
  los: [0xffe08a, 0xd84a9a], leeg: true, dicht: 0.42, railPaal: 0x5a48c8,
  baan: () => ({ naam: 'vuurwerk', map: (g, w, h) => vloer(g, w, h, false), gloei: (g, w, h) => vloer(g, w, h, true), ruw: 0.66, sterk: 0.9, tegel: 16 }),
  lucht: {
    nacht: { haze: 0x35246e, mist: 0.0017, hor: 0x9a4a9a, mid: 0x2c1f70, zen: 0x0a0730, warm: 0, pano: null, hemi: 0xd4c8ff, grond: 0x7a64a8, hemiK: 1.75, zon: 0xf0e4ff, zonK: 1.7, zonOp: [2.5, 0.9], geenZon: true, wolk: 0 },
    avond: { haze: 0xb06aa4, mist: 0.0007, hor: 0xffa068, mid: 0xa04aa8, zen: 0x2c2088, warm: 1.2, zon: 0xffc49c, zonK: 1.05, hemi: 0xeac8f4, grond: 0x8f78a0, wolk: 0.4 },
    dag: { haze: 0xc8d4f6, hor: 0xe6e0ff, mid: 0x7a9cf0, zen: 0x3a50c8, warm: 0.5, zon: 0xfff0d8, zonK: 1.05, hemi: 0xe0e4ff, grond: 0x8a88c0, wolk: 1 },
  },
  // hoge smalle sparren vol gouden lampjes
  boom: (THREE, { limb, partsGeo, rng }) => (seed) => {
    const q = rng(seed), parts = [[limb(0, -0.5, 0, 0, 2.2, 0, 0.3, 0.22), () => [0.34, 0.22, 0.34]]]; for (let i = 0; i < 4; i++) { const R = 2.5 - i * 0.55, y = 1.6 + i * 2.1, g = new THREE.ConeGeometry(R, 3.2, 10, 1); g.translate(0, y + 1.2, 0); parts.push([g, (yy, ny) => { const k = 0.62 + 0.4 * (ny * 0.5 + 0.5) + (yy - y) * 0.05; return [0.14 * k, 0.26 * k, 0.56 * k]; }]); for (let j = 0; j < 7; j++) { const a = j * 0.9 + i * 0.4 + q() * 0.3, b = new THREE.IcosahedronGeometry(0.16, 0), c = [[1.8, 1.3, 0.4], [1.8, 1.6, 1.1], [1.8, 0.7, 1.2]][(i + j) % 3]; b.translate(Math.cos(a) * R * 0.86, y - 0.1, Math.sin(a) * R * 0.86); parts.push([b, () => c]); } }
    const top = new THREE.IcosahedronGeometry(0.4, 1); top.translate(0, 10.6, 0); parts.push([top, () => [1.9, 1.4, 0.4]]); return partsGeo(parts);
  },
  decor,
};
