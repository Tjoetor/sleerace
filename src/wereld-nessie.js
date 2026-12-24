// Loch Ness (23 dec, ronde 2 van stap 8): de Schotse hooglanden. De piste is gras, gemaaid in een Schotse ruit. Ernaast bloeit paarse heide, tussen witte huisjes met
// een rieten dak, kringen van staande stenen en ruige koeien. In het donkere meer liggen bootjes te wachten op Nessie, en verderop staat een oude burcht waar je
// eerst doorheen rijdt en daarna overheen springt. Aan de start en de finish spelen doedelzakspelers. Hier ligt geen sneeuw.
import { zetten, land, langs, slinger, poorten, toeval, horizon, zwermen, waterdiepte, DIEPTE } from './wereldhulp.js';
import { klaar, naarBaan } from './wereld-berg.js';
import { vuur } from './wereld-ronde1.js';
import { rook } from './wereld-ronde2.js';
import { vormhulp } from './vormhulp.js';
import { peil, zeeen } from './meer.js';

const PI = Math.PI, WIT = 0xfdfbf4, BLAUW = 0x1f5fc4, ROOD = 0xc8322b, GOUD = 0xffc83a, HEIDE = 0xa86ad0, ROZE = 0xd48af0, MOS = 0x7a9a3a, STEEN = 0x8d8b98, DONKER = 0x5f5d6c, HOUT = 0x7a5232, ZWART = 0x1c1a24, HUID = 0xf2c39c;
const tijd = (W) => (W.licht === 'nacht' ? 'nacht' : 'dag');

// ---------- het wegdek: gras in een Schotse ruit (tegel van 16 m; het midden van de piste ligt op de naad, dus alles telt rond) ----------
const ruit = (g, w, h) => {
  const r = toeval(12), m = w / 16; g.fillStyle = '#8cba4a'; g.fillRect(0, 0, w, h);
  const strook = (mid, breed, kl) => { g.fillStyle = kl; for (const o of [0, 8, 16]) { const a = (o + mid - breed / 2) * m; g.fillRect(a, 0, breed * m, h); g.fillRect(0, a * h / w, w, breed * m * h / w); } };
  strook(0, 3.0, 'rgba(34,98,52,0.4)'); strook(4, 1.5, 'rgba(34,98,52,0.24)'); strook(-2.3, 0.24, 'rgba(255,248,170,0.62)'); strook(2.3, 0.24, 'rgba(255,248,170,0.62)'); strook(4, 0.42, 'rgba(168,88,204,0.72)'); strook(0, 0.2, 'rgba(255,255,230,0.42)');
  g.lineCap = 'round'; for (let i = 0; i < 5200; i++) { const x = r() * w, y = r() * h, L = 5 + r() * 12, dx = (r() - 0.5) * 6; g.strokeStyle = r() < 0.5 ? 'rgba(240,255,170,0.17)' : 'rgba(24,70,22,0.17)'; g.lineWidth = 1.4 + r() * 1.6; for (const o of [0, x < 8 ? w : -w]) { if (o && x > 8 && x < w - 8) continue; g.beginPath(); g.moveTo(x + o, y); g.lineTo(x + o + dx, y - L); g.stroke(); } }
};
// de muren van de burcht vanbinnen: ruwe stenen met mos, en vaandels in ruitjes
const muren = (g, w, h) => {
  const r = toeval(31); g.fillStyle = '#4a4856'; g.fillRect(0, 0, w, h); const n = 7, H = h / n;
  for (let j = 0; j < n; j++) { let x = -r() * 40; while (x < w) { const b = 34 + r() * 46, k = 0.84 + r() * 0.34; g.fillStyle = `rgb(${132 * k | 0},${128 * k | 0},${144 * k | 0})`; g.beginPath(); g.roundRect(x + 2, j * H + 2, b - 4, H - 4, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(x + 7, j * H + 5, b - 16, 4); if (r() < 0.24) { g.fillStyle = 'rgba(122,154,58,0.72)'; g.beginPath(); g.ellipse(x + b * 0.5, j * H + H - 4, b * 0.36, 7, 0, 0, 7); g.fill(); } x += b; } }
  for (const x of [w * 0.12, w * 0.88]) { g.fillStyle = '#b3282a'; g.fillRect(x - 34, h * 0.2, 68, h * 0.56); g.beginPath(); g.moveTo(x - 34, h * 0.75); g.lineTo(x, h * 0.9); g.lineTo(x + 34, h * 0.75); g.fill(); g.fillStyle = 'rgba(20,60,40,0.5)'; g.fillRect(x - 22, h * 0.2, 14, h * 0.6); g.fillRect(x + 8, h * 0.2, 14, h * 0.6); for (const q of [0.3, 0.48, 0.66]) g.fillRect(x - 34, h * q, 68, 13); g.fillStyle = 'rgba(255,232,130,0.9)'; g.fillRect(x - 2, h * 0.2, 4, h * 0.66); for (const q of [0.4, 0.58]) g.fillRect(x - 34, h * q, 68, 3); }
};

// ---------- de verte: drie rijen heuvels met heide, mist ertussen, een kasteel op een eiland en een regenboog ----------
const heuvels = (nacht) => (g, w, h) => {
  const Y = h * 0.84, KL = nacht ? ['#3c4a78', '#2c3a68', '#1c2a50'] : ['#93a9c4', '#8d84b4', '#5f8a52'], TOP = nacht ? ['#4a5a8a', '#4a4080', '#24385e'] : ['#aab8d0', '#b088c4', '#86a84e'], MIST = nacht ? '70,88,140' : '214,226,230', r = toeval(8);
  if (!nacht) { const x = w * 0.67, R = h * 0.74; ['255,90,90', '255,160,70', '255,232,90', '110,214,120', '90,170,250', '160,110,240'].forEach((k, i) => { g.strokeStyle = `rgba(${k},0.42)`; g.lineWidth = 9; g.beginPath(); g.arc(x, Y + 20, R - i * 8.5, PI, 2 * PI); g.stroke(); }); }
  KL.forEach((kl, j) => {
    const A = [0.46, 0.33, 0.17][j] * h, f = (x) => { const a = x / w * 2 * PI; return A * (0.52 + 0.24 * Math.sin(a * (2 + j) + j * 2.1) + 0.15 * Math.sin(a * (5 + j * 2) + j * 1.3 + 0.7) + 0.07 * Math.sin(a * (13 + j * 4) + j)); }, vorm = () => { g.beginPath(); g.moveTo(0, Y + 8); for (let x = 0; x <= w; x += 6) g.lineTo(x, Y - f(x)); g.lineTo(w, Y + 8); g.closePath(); };
    vorm(); const z = g.createLinearGradient(0, Y - A, 0, Y); z.addColorStop(0, TOP[j]); z.addColorStop(0.7, kl); g.fillStyle = z; g.fill(); g.save(); vorm(); g.clip();
    for (let i = 0; i < 90; i++) { const x = r() * w, y = Y - r() * A, b = 26 + r() * 90; g.fillStyle = i % 3 ? `rgba(30,40,70,${0.07 + j * 0.03})` : nacht ? 'rgba(120,130,200,0.1)' : j === 2 ? 'rgba(178,96,212,0.34)' : 'rgba(255,244,214,0.16)'; for (const o of [0, -w, w]) { g.beginPath(); g.ellipse(x + o, y, b, 7 + r() * 9, -0.25 + r() * 0.5, 0, 7); g.fill(); } } g.restore();
    if (j === 1) { const x = w * 0.3, y = Y - 6, k = nacht ? '#141c3a' : '#6a6480', l = nacht ? '#ffd070' : '#ffe6a4'; g.fillStyle = k; g.fillRect(x - 54, y - 66, 34, 72); g.fillRect(x - 24, y - 46, 62, 52); g.fillRect(x + 34, y - 92, 26, 98); for (let i = 0; i < 4; i++) { g.fillRect(x - 54 + i * 10, y - 73, 6, 8); g.fillRect(x + 34 + i * 7.4, y - 99, 4.6, 8); } g.beginPath(); g.ellipse(x, y + 8, 96, 14, 0, 0, 7); g.fill(); g.fillStyle = l; for (const [a, b] of [[-44, -48], [-34, -30], [0, -30], [18, -30], [44, -70], [44, -44]]) g.fillRect(x + a, y + b, 5, 9); }
    const q = g.createLinearGradient(0, Y - h * 0.13, 0, Y + 8); q.addColorStop(0, `rgba(${MIST},0)`); q.addColorStop(1, `rgba(${MIST},${[0.92, 0.72, 0.36][j]})`); g.fillStyle = q; g.fillRect(0, Y - h * 0.13, w, h * 0.13 + 8);
  });
  { const q = g.createLinearGradient(0, Y + 6, 0, h); q.addColorStop(0, `rgba(${MIST},1)`); q.addColorStop(1, `rgba(${MIST},0)`); g.fillStyle = q; g.fillRect(0, Y + 6, w, h - Y); }
};

const decor = (D) => {
  const { THREE, W, F, scene, tikken, bankY } = D, H = klaar(D), { M, l, vk, dub } = H, V = vormhulp(THREE, M), P = W.main, r = toeval(63), nacht = W.licht === 'nacht';
  horizon(D, waterdiepte(nacht ? { ver: 0x26345e, water: 0x16264c, diep: 0x0a1430, glans: 0x8aa8e0, land: 0x1c2c4a, sneeuw: 0x5a4a90, zaad: 12 } : { ver: 0xc6d6de, water: 0x4d8296, diep: 0x173c54, glans: 0xe8f6f4, land: 0x4a7044, sneeuw: 0xb07ad0, zaad: 12 }), DIEPTE);
  horizon(D, heuvels(nacht), { w: 2048, h: 512, laag: -0.05, hoog: 0.26, keer: 2, orde: -6.6 });
  zwermen(D, l([[M.bol(0.36, 0, 0, 0, 2.3, 0.8, 0.8, 8), WIT], [M.bol(0.24, 0.85, 0.08, 0, 1, 1, 1, 7), WIT], [M.kegel(0.1, 0.34, 1.2, 0.06, 0, 0, 0, -PI / 2, 5), 0xffa82a]]), 0xc8d0dc, { n: 5, zw: 2, los: true, slag: 4, ver: 80, hoog: 26 });

  // ---- heide, gras en keien met mos
  const tuil = (a, b) => l([...Array.from({ length: 8 }, (_, i) => { const q = i * 2.4, R = i ? 0.3 + (i % 3) * 0.2 : 0; return [M.zet(new THREE.IcosahedronGeometry(0.34 + (i % 3) * 0.07, 0), Math.cos(q) * R, 0.34 + (i % 4) * 0.12 - R * 0.2, Math.sin(q) * R, i, i * 2, 0, 1, 0.86, 1), (x, y) => (y < 0.22 ? 0x4f7a34 : (i % 2 ? a : b))]; })]), hei = land(D, { stap: 1.9, van: 1.9, tot: 15, zaad: 5 });
  [tuil(HEIDE, ROZE), tuil(0x8a52b8, HEIDE)].forEach((g, i) => zetten(THREE, scene, g, vk, hei.filter((_, j) => j % 2 === i).flatMap((q) => [[q[0], q[1] - 0.12, q[2], q[6] * 6, 0.95 + q[6] * 0.9], [q[0] + 1.1, q[1] - 0.14, q[2] + 0.8 * (q[6] - 0.5), q[6] * 9, 0.7 + (q[6] * 7 % 1) * 0.6]]), false));
  const kei = (() => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.8 + 0.3 * Math.abs(Math.sin(x * 3.3 + z * 2.1) * Math.cos(y * 2.9 + x)); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return l([[g, (x, y) => (y > 0.42 ? MOS : y > 0.1 ? 0xa4a2b0 : STEEN)]]); })();
  zetten(THREE, scene, kei, vk, land(D, { stap: 9, van: 2.6, tot: 26, zaad: 29 }).map((q) => [q[0], q[1] + 0.1, q[2], q[6] * 6, [0.7 + q[6] * 1.5, 0.5 + q[6] * 1.1, 0.7 + (q[6] * 5 % 1) * 1.3]]));

  // ---- staande stenen: alleen, en in een kring met een dekstuk
  const zerk = (b, hg, x = 0, z = 0, dr = 0) => { const g = new THREE.CylinderGeometry(b * 0.72, b, hg, 6, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + 0.12 * Math.sin(y * 2.3 + i * 1.7); p.setXYZ(i, p.getX(i) * k + Math.sin(y * 0.6) * 0.18, y + (y > hg * 0.45 ? p.getX(i) * 0.3 : 0), p.getZ(i) * k * 0.55); } g.computeVertexNormals(); g.rotateY(dr); g.translate(x, hg / 2 - 0.4, z); return [g, (a, y) => (y > hg - 1.1 ? 0x8fae4c : y < 0.5 ? 0x5f7a3a : 0x9a98a6)]; };
  zetten(THREE, scene, l([zerk(0.95, 4.6), zerk(0.7, 3.0, 1.9, 0.7, 0.5)]), vk, land(D, { stap: 58, van: 4.5, tot: 12, zaad: 71 }).map((q) => [q[0], q[1], q[2], naarBaan(q) + (q[6] - 0.5) * 0.8, 0.9 + q[6] * 0.5]));
  { const k = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; k.push(zerk(1.25, 6.4, Math.cos(a) * 9, Math.sin(a) * 9, -a + PI / 2)); if (i % 2 === 0 && i < 8) { const b = a + PI / 9; k.push([M.doos(7.2, 1.15, 1.5, Math.cos(b) * 8.7, 6.35, Math.sin(b) * 8.7, 0, -b + PI / 2), (x, y) => (y > 6.7 ? 0x8fae4c : 0xa4a2b0)]); } } zetten(THREE, scene, l(k), vk, land(D, { stap: 430, van: 20, tot: 26, zaad: 9, los: 0.3 }).map((q) => [q[0], q[1] - 0.3, q[2], q[6] * 6, 1])); }

  // ---- witte huisjes met een rieten dak en rook uit de schoorsteen, en dieren in de hei
  { const dak = new THREE.CylinderGeometry(4.4, 4.4, 10.6, 3, 1); dak.rotateX(PI / 2); dak.scale(1.1, 0.7, 1); dak.rotateY(PI / 2); dak.translate(0, 4.9, 0);
    const huis = l([[M.doos(9.6, 3.6, 6.2, 0, 1.6, 0), WIT], [M.doos(9.8, 0.7, 6.4, 0, 0.1, 0), STEEN], [dak, (x, y, z) => (Math.abs(Math.abs(x) - 5.2) < 0.4 ? 0xa87a3a : y < 3.6 ? 0xb88a44 : 0xd8ac5a)], [M.doos(10.7, 0.5, 0.7, 0, 7.75, 0), 0x9a6c30], [M.doos(1.3, 2.4, 0.16, 0, 1.2, 3.14), ROOD], ...[-3, 3].flatMap((x) => [[M.doos(1.7, 1.5, 0.12, x, 2.0, 3.12), HOUT], [M.doos(1.4, 1.2, 0.16, x, 2.0, 3.14), 0xffdf8a], [M.doos(0.1, 1.2, 0.2, x, 2.0, 3.15), HOUT], [M.doos(1.8, 0.4, 0.5, x, 1.1, 3.3), 0x5f8a3a], [M.bol(0.24, x - 0.4, 1.45, 3.4, 1, 1, 1, 6), ROZE], [M.bol(0.24, x + 0.35, 1.45, 3.4, 1, 1, 1, 6), 0xffe26a]]), ...[-4, 4].flatMap((x) => [[M.doos(1.1, 2.4, 1.1, x, 7.9, 0), STEEN], [M.doos(1.4, 0.3, 1.4, x, 9.1, 0), DONKER]])]);
    const hz = land(D, { stap: 190, van: 15, tot: 23, zaad: 35, los: 0.4 }), dr = hz.map((q) => naarBaan(q) + 0.35 * (q[6] - 0.5)); zetten(THREE, scene, huis, vk, hz.map((q, i) => [q[0], q[1] - 0.5, q[2], dr[i], 1.12])); rook(D, hz.map((q, i) => [q[0] + Math.cos(dr[i]) * 4.4, q[1] + 10, q[2] - Math.sin(dr[i]) * 4.4, 0.8]), { n: 4, kleur: nacht ? 0x8a94c0 : 0xf2f2f6, hoog: 9, dekt: 0.34 });
    const wei = land(D, { stap: 30, van: 7, tot: 30, zaad: 47 }); zetten(THREE, scene, M.hooglander(), vk, wei.filter((_, i) => i % 3 === 0).map((q) => [q[0], q[1] - 0.05, q[2], q[6] * 6.3, 1.1])); zetten(THREE, scene, M.schaap(), vk, wei.filter((_, i) => i % 3).flatMap((q) => [[q[0], q[1] - 0.05, q[2], q[6] * 6.3, 1], [q[0] + 2.2, q[1] - 0.05, q[2] + 1.4, q[6] * 11, 0.85]])); }

  // ---- vlaggen met het witte kruis, en slingers ertussen
  { const pl = langs(D, 22, 1.8, { van: 14 }), vl = l([[M.rol(0.09, 5.2, 0, 2.2, 0), WIT], [M.bol(0.16, 0, 4.9, 0, 1, 1, 1, 8), GOUD], [M.doos(1.9, 1.25, 0.05, 1.0, 4.1, 0), BLAUW], ...[-1, 1].map((k) => [M.doos(2.12, 0.24, 0.08, 1.0, 4.1, 0, 0, 0, k * 0.58), WIT])]); zetten(THREE, scene, vl, vk, pl.map((q) => [q[0], q[1] - 0.2, q[2], q[4] > 0 ? q[3] + PI : q[3], 1]));
    const pt = []; slinger(pl, 3.0, 11, 0.7, (q, ry, i) => pt.push([q[0], q[1], q[2], ry, 1, [0xffffff, 0x3f86f0, 0xb066e0, 0xffd84a][i % 4]])); const d = new THREE.BufferGeometry(); d.setAttribute('position', new THREE.Float32BufferAttribute([-0.34, 0, 0, 0.34, 0, 0, 0, -0.72, 0], 3)); d.computeVertexNormals(); zetten(THREE, scene, d, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: 0x333333 }), pt, false); }

  // ---- doedelzakspelers in een kilt, op een rij aan de start en de finish en waar het meer begint
  { const ruitje = (a, b, c) => (x, y, z) => { const q = Math.floor((Math.atan2(x, z) + PI) * 3.4) % 3, p = Math.floor(y * 6.5) % 3; return q === 0 && p === 0 ? c : q === 0 || p === 0 ? b : a; };
    const speler = (kilt, jas, haar) => l([...V.twee((k) => [[M.rol(0.1, 0.5, k * 0.16, 0.36, 0, 0, 0, 0, 0.12, 8), 0xf0ead8], [M.bol(0.14, k * 0.16, 0.1, 0.08, 0.9, 0.6, 1.5, 8), ZWART], [M.bol(0.1, k * 0.16, 0.62, 0, 1, 1, 1, 7), HUID]]), [V.kom([[0.5, 0.62], [0.46, 0.78], [0.38, 0.98], [0.3, 1.16], [0.02, 1.18]], 0, 0, 0, 1, 0.86, 18), kilt], [M.bol(0.12, 0, 0.84, 0.38, 1, 1.3, 0.6, 8), WIT], [M.bol(0.36, 0, 1.38, 0, 1, 1.05, 0.78, 12), jas], [M.rol(0.33, 0.1, 0, 1.13, 0, 0, 0, 0, 0.33, 14), ZWART], [M.bol(0.27, 0, 1.92, 0, 1, 1.04, 1, 14), HUID], [M.bol(0.22, 0, 1.78, 0.12, 1.05, 0.85, 0.8, 10), haar], [M.bol(0.06, 0, 1.93, 0.28, 1, 1, 1, 6), 0xf09a7a], ...V.twee((k) => [[M.bol(0.035, k * 0.1, 1.99, 0.25, 1, 1.2, 0.6, 6), ZWART], [M.bol(0.1, k * 0.36, 1.32, 0.16, 1, 1.9, 1, 8), jas], [M.bol(0.08, k * 0.26, 1.18, 0.34, 1, 1, 1, 7), HUID]]), [M.bol(0.3, 0, 2.13, -0.02, 1.12, 0.42, 1.12, 12), BLAUW], [M.bol(0.09, 0, 2.27, 0, 1, 1, 1, 7), ROOD],
      [M.bol(0.25, 0.34, 1.34, 0.12, 0.9, 0.85, 1.35, 12), kilt], ...[-0.12, 0.04, 0.2].map((x, i) => [M.rol(0.04, 1.0, 0.36 + x * 0.6, 1.98, -0.12 - i * 0.02, -0.22, 0, -x * 1.6, 0.032, 6), ZWART]), ...[-0.12, 0.04, 0.2].map((x) => [M.bol(0.06, 0.36 + x * 1.36, 2.46, -0.23, 1, 1.4, 1, 6), 0xf6ecd0]), [M.rol(0.028, 0.6, 0.12, 1.22, 0.42, 0.5, 0, 0.3, 0.03, 6), ZWART], [M.rol(0.022, 0.5, 0.17, 1.66, 0.28, 0.9, 0, 0.6, 0.022, 5), ZWART]]);
    const sp = [speler(ruitje(0xb8262a, 0x1f4a3a, GOUD), 0x24304a, 0xd8622a), speler(ruitje(0x2f7a3e, 0x1c3a7a, 0xffffff), 0x3a2a24, 0x8a5a34), speler(ruitje(0x3a62c8, 0x1a2450, 0xffd84a), 0x7a1f2a, 0xe8e2d8)], meer = zeeen(W).find((z) => z.soort === 'meer'), v = []; for (const [a, b] of [[14, 92], ...(meer ? [[meer.s0 - 56, meer.s0 - 8]] : []), [W.sFinish - 70, W.sFinish + 14]]) for (const uit of [2.9, 4.7]) for (const q of langs(D, 2.7, uit, { van: a + uit * 0.5, tot: b })) v.push(q);
    const g = sp.map((m, i) => zetten(THREE, scene, m, vk, v.filter((_, j) => j % 3 === i).map((q) => [q[0], q[1] - 0.05, q[2], q[3] + PI / 2, 1.5]), false)); tikken.push((t) => g.forEach((m, i) => { if (m) { m.position.y = Math.abs(Math.sin(t * 4.6 + i * 0.5)) * 0.24; } })); }

  // ---- op het meer: bootjes die deinen, mist en boeien
  { const bt = [], ms = [], P2 = (s, d, h) => { P.at(s, F); return [F.x + Math.cos(F.th) * d, h, F.z + Math.sin(F.th) * d]; }; for (const z of zeeen(W)) { for (let s = z.s0 + 14; s < z.s1 - 10; s += 26) for (const k of [-1, 1]) { const p = peil(W, s); P.at(s, F); const y = p ? p.y : F.y - 1.3, d = (k < 0 ? F.wl : F.wr) + k * (15 + r() * 13); if (r() < 0.62) bt.push([...P2(s, d, y - 0.1), r() * 6.3, 1.25]); ms.push([...P2(s + r() * 14, (k < 0 ? F.wl : F.wr) + k * (20 + r() * 16), y + 1.7), 0, [15 + r() * 9, 3.6 + r() * 1.6, 1], s]); } }
    const b = zetten(THREE, scene, M.bootje(), dub, bt); if (b) tikken.push((t) => { b.position.y = Math.sin(t * 1.3) * 0.16; });
    if (ms.length) { const tx = new THREE.CanvasTexture(D.doek(128, 64, (g) => { g.clearRect(0, 0, 128, 64); const q = toeval(4); for (let i = 0; i < 22; i++) { const x = 18 + q() * 92, y = 24 + q() * 22, R = 8 + q() * 14, z = g.createRadialGradient(x, y, 0, x, y, R); z.addColorStop(0, 'rgba(255,255,255,0.3)'); z.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = z; g.fillRect(x - R, y - R, 2 * R, 2 * R); } })), m = new THREE.MeshBasicMaterial({ map: tx, color: nacht ? 0x7a8cc8 : 0xe6f0f4, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide }), g = zetten(THREE, scene, new THREE.PlaneGeometry(1, 1), m, ms.map((q) => { P.at(q[5], F); return [q[0], q[1], q[2], -F.th, q[4]]; }), false); if (g) tikken.push((t) => { g.position.x = Math.sin(t * 0.12) * 5; }); } }

  // ---- de burcht: een muur met twee torens voor en achter de gang, half ingestort en met klimop
  const mk = (x, y, z) => { const q = Math.sin(Math.floor(y / 1.05) * 7.3 + Math.floor((x + z + (Math.floor(y / 1.05) % 2) * 0.9) / 1.8) * 3.7); return y < 0.9 ? 0x6f8a42 : q > 0.72 ? 0xb0aebc : q < -0.7 ? 0x77758a : 0x9694a4; };
  const torenG = (R, hg, stuk, x, z) => { const g = new THREE.CylinderGeometry(R, R * 1.1, hg, 14, 12, false), u = []; g.translate(x, hg / 2 - 1, z); u.push([g, (a, y, c) => mk(a * 1.4, y, c * 1.4)]); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; if (stuk && i > 5) continue; u.push([M.doos(R * 0.42, 1.6 - (stuk && i > 3 ? 0.8 : 0), 0.7, x + Math.cos(a) * R * 0.94, hg - 0.4, z + Math.sin(a) * R * 0.94, 0, -a + PI / 2), 0xb0aebc]); } for (const y of [hg * 0.45, hg * 0.72]) u.push([M.doos(0.5, 1.7, 0.3, x, y, z + R * 1.02), 0x2a2838], [M.doos(0.5, 1.7, 0.3, x, y, z - R * 1.02), 0x2a2838]); return u; };
  const klimop = (x, y, z, b, hg) => Array.from({ length: 12 }, (_, i) => [M.zet(new THREE.IcosahedronGeometry(0.5 + (i % 3) * 0.16, 0), x + Math.sin(i * 2.4) * b * (0.3 + i / 18), y - i / 12 * hg, z, i, i, 0, 1, 1, 0.5), i % 2 ? 0x4f8a34 : 0x6fae44]);
  const gang = (W.buizen || []).filter((q) => q.path === 0 && !q.chute); if (gang.length) for (const [s, k] of [[gang[0].s0 - 0.4, 1], [gang[gang.length - 1].s1 + 0.4, -1]]) {
    P.at(s, F); const b = F.wr - F.wl + 3.4, X = b / 2, u = [[M.doos(10, 11, 2, -X - 5, 4.5, 0), mk], [M.doos(7, 9, 2, X + 3.5, 3.5, 0), mk], [M.doos(b + 1, 4.6, 2, 0, 9.4, 0), mk], ...[...Array(8)].filter((_, i) => i !== 5).map((_, i) => [M.doos(1.5, 1.4, 2, -X - 8 + i * 3.1, 12.2 - (i === 0 ? 2 : 0), 0), 0xb0aebc]), ...torenG(3.4, 17, false, -X - 3.6, -k * 0.5), ...torenG(3.0, 12.5, true, X + 3.4, -k * 0.5), ...klimop(-X - 0.6, 11, k * 1.1, 2.2, 7), ...klimop(X + 5.8, 8, k * 2.0, 1.6, 6), ...[-1, 1].flatMap((q) => [[M.doos(1.9, 4.4, 0.14, q * (X * 0.44), 8.6, k * 1.08), BLAUW], ...[-1, 1].map((e) => [M.doos(0.42, 4.5, 0.18, q * (X * 0.44), 8.6, k * 1.1, 0, 0, e * 0.38), WIT])])];
    const g = new THREE.Group(), m = new THREE.Mesh(l(u), vk); m.castShadow = m.receiveShadow = true; g.add(m); D.zet(g, s, (F.wl + F.wr) / 2, -0.4); g.updateMatrixWorld(true);
    vuur(D, [-1, 1].map((q) => { const p = new THREE.Vector3(q * (X + 0.9), 5.6, k * 1.7).applyMatrix4(g.matrixWorld); return [p.x, p.y, p.z, 0.5]; }));
  }
  // de laatste sprong gaat over een lager stuk van de burcht: een muur met kantelen onder je, en een toren links en rechts
  { const v = (W.gaps || []).filter((q) => (q.path || 0) === 0).pop(); if (v) { const s = (v.s0 + v.s1) / 2; P.at(s, F); const X = (F.wr - F.wl) / 2, u = [[M.doos(X * 2 + 16, 12, 3, 0, -8.4, 0), mk], ...[...Array(11)].map((_, i) => [M.doos(1.5, 1.5, 3, (i - 5) * 2.9, -1.7, 0), 0xb0aebc]), ...torenG(3.6, 19, false, -X - 6.4, 0).map(([g, k]) => [g.translate(0, -8, 0), k]), ...torenG(3.6, 16, true, X + 6.4, 0).map(([g, k]) => [g.translate(0, -8, 0), k]), ...klimop(-X - 3.4, 6, 2.4, 1.2, 9)], g = new THREE.Group(), m = new THREE.Mesh(l(u), vk); m.castShadow = m.receiveShadow = true; g.add(m); D.zet(g, s, (F.wl + F.wr) / 2, 0); } }

  // ---- poorten: twee staande stenen met een deksteen, en een geruite doek ertussen
  const doekG = (w) => { const g = new THREE.PlaneGeometry(w * 0.66, 2.2, 24, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - (1 - (p.getX(i) / (w * 0.33)) ** 2) * 0.7 * (0.5 - p.getY(i) / 2.2)); return g.toNonIndexed(); };
  poorten(D, dub, (w) => l([zerk(1.7, 11, -w / 2 - 0.6, 0), zerk(1.7, 11, w / 2 + 0.6, 0, PI), [M.doos(w + 5, 1.9, 2.0, 0, 11.0, 0), (x, y) => (y > 11.5 ? 0x8fae4c : Math.sin(Math.floor(x * 0.5) * 5.1) > 0.5 ? 0xb0aebc : 0x9a98a6)], [doekG(w).translate(0, 9.1, 0.4), (x, y) => { const q = Math.floor((x + 40) / 0.5) % 4, p = Math.floor((y + 40) / 0.5) % 4; return q === 0 && p === 0 ? GOUD : q === 0 || p === 0 ? 0x1f4a3a : ROOD; }]]));
};

export const NESSIE = {
  schans: 0x8a6a44, water: ['#255a70', ['rgba(214,240,240,0.5)', 'rgba(10,40,58,0.5)', 'rgba(120,190,200,0.45)', 'rgba(58,120,140,0.7)', 'rgba(8,34,50,0.5)'], 0x0a2634, 0x1c2a30],   // de lage zon mag geen wit vel op het meer leggen
  kl: { snow: 0x6f9a40, snowLo: 0x527e36, under: 0x5a5040, rock: 0x6a6e5c, rock2: 0x84886e, forest: 0x3a6238, forestFar: 0x4f7050, field: 0xa586c4, piste: 0xa8c860 },
  los: [0xc88af0, 0x7a4aa8], leeg: true, dicht: 0.5, railPaal: 0x8a8896, leuning: 0x8a5a34, stof: [[0.86, 0.95, 0.6], [0.5, 0.56, 0.3]],
  baan: () => ({ naam: 'nessie', map: ruit, ruw: 0.96, sterk: 0.5, tegel: 16 }),
  koker: { vorm: 'blok', keer: 1, buiten: 0x8f8d9c, binnen: 0xffffff, rand: MOS, licht: 0xffb24a, teken: muren },
  // rond de kringen en de burcht geen bomen; langs het meer ook niet
  open: (W) => { const l = [[W.sFinish + 40, 12, 14]]; for (const z of (W.tunnels || []).filter((q) => q.path === 0)) for (const s of [z.s0, z.s1]) l.push([s, -7, 13], [s, 7, 13]); const v = (W.gaps || []).filter((q) => (q.path || 0) === 0).pop(); if (v) l.push([v.s0 - 6, -7, 12], [v.s0 - 6, 7, 12]); return l; },
  lucht: {
    dag: { haze: 0xc2d4dc, mist: 0.0006, hor: 0xf4efd4, mid: 0x8ab2d2, zen: 0x3a68a8, warm: 0.6, zon: 0xfff0cc, zonK: 1.06, hemi: 0xdce8f6, grond: 0x9aac6a, wolk: 1 },
    nacht: { haze: 0x26345e, mist: 0.0016, hor: 0x46588e, mid: 0x1f2c62, zen: 0x080e2c, warm: 0.05, hemi: 0xa8baf4, grond: 0x54648a, hemiK: 1.65, zon: 0xc8d6ff, zonK: 1.4, wolk: 0.15 },
  },
  // een grove den: een hoge, rossige stam met platte donkergroene wolken
  boom: (THREE, { limb, partsGeo, rng }) => (seed) => {
    const r = rng(seed), bast = (y, ny) => { const u = Math.min(1, Math.max(0, (y - 2.5) / 5)), k = 0.78 + 0.3 * ny; return [(0.3 + 0.42 * u) * k, (0.21 + 0.17 * u) * k, (0.17 + 0.03 * u) * k]; }, parts = [[limb(0, -0.6, 0, 0.35, 4.8, 0.1, 0.52, 0.36), bast], [limb(0.35, 4.7, 0.1, 0, 10.4, -0.2, 0.36, 0.15), bast], [limb(0.3, 5.6, 0, 2.0, 7.6, 0.6, 0.17, 0.08), bast], [limb(0.2, 6.4, 0, -2.0, 8.3, 0.1, 0.17, 0.08), bast]];
    for (const [x, y, z, R, q] of [[0, 11.4, -0.2, 2.3, 0.5], [1.0, 10.4, 0.9, 1.7, 0.46], [-1.2, 10.3, -0.7, 1.7, 0.46], [2.2, 8.1, 0.7, 1.75, 0.44], [3.1, 7.7, -0.3, 1.2, 0.44], [-2.2, 8.9, 0.2, 1.8, 0.44], [-3.0, 8.4, 0.8, 1.15, 0.44], [0.4, 8.0, -1.9, 1.5, 0.44]]) { const g = new THREE.IcosahedronGeometry(R, 1), t = 0.85 + r() * 0.3; g.scale(1, q, 1); g.rotateY(r() * 6); g.translate(x, y, z); parts.push([g, (yy, ny) => { const k = (0.44 + 0.64 * (ny * 0.5 + 0.5)) * t; return [0.24 * k, 0.5 * k, 0.28 * k]; }]); }
    return partsGeo(parts);
  },
  decor,
};
