// Veel dezelfde dingen tekenen met weinig opdrachten (25 dec). Vroeger kostte elke vorm één opdracht per stuk berg van 180 m, en stond alles er even fijn, ook op een kilometer.
// Nu tekent elke vorm hoogstens twee keer: de fijne vorm voor wat dichtbij staat (enkel die geeft schaduw), en een eenvoudige vorm (grover) voor wat verder weg is.
// De plekken liggen vooraf in vakjes langs de berg. kijkVeel() zet bij elk beeld klaar welke vakjes te zien zijn; verandert er niets, dan kost dat bijna niets.
// Three.js komt altijd als argument binnen: dit bestand draait ook in de Node-tests.

// Een hoekje mag op afstand D zo groot zijn als D / FIJN meter: op een telefoon is dat twee tot drie beeldpunten.
const FIJN = 260, RONDE = 5, SCHADUW = 42, DOOS = 72 + 6;   // RONDE = elke vorm wordt om de zoveel beelden nagekeken; SCHADUW = zo ver achter of naast je kan iets nog een schaduw in beeld werpen; DOOS = de halve schaduwkaart (view3d.js) en wat speling

// Hoeken die op alles gelijk zijn (plek, richting, kleur) maar één keer bewaren: twee tot drie keer minder hoeken te rekenen, en geen enkel verschil in beeld.
export function lasHoeken(THREE, g) {
  const A = g.attributes, namen = Object.keys(A), n = A.position.count;
  if (g.index || n < 180 || Object.keys(g.morphAttributes).length || namen.some((k) => A[k].isInterleavedBufferAttribute || !(A[k].array instanceof Float32Array))) return g;
  const R = namen.map((k) => new Int32Array(A[k].array.buffer, A[k].array.byteOffset, A[k].array.length)), S = namen.map((k) => A[k].itemSize), K = R.length;
  let H = 1024; while (H < n * 2) H *= 2; const tab = new Int32Array(H).fill(-1), naar = new Uint32Array(n), eerst = new Uint32Array(n); let m = 0;
  for (let i = 0; i < n; i++) {
    let h = 23; for (let k = 0; k < K; k++) { const r = R[k], s = S[k]; for (let j = i * s, e = j + s; j < e; j++) { h = Math.imul(h ^ r[j], 0x5bd1e995); h ^= h >>> 15; } }
    for (h &= H - 1; ; h = (h + 1) & (H - 1)) {
      const w = tab[h]; if (w < 0) { tab[h] = m; eerst[m] = i; naar[i] = m++; break; }
      const v = eerst[w]; let zelfde = true; for (let k = 0; k < K && zelfde; k++) { const r = R[k], s = S[k]; for (let j = 0; j < s; j++) if (r[i * s + j] !== r[v * s + j]) { zelfde = false; break; } }
      if (zelfde) { naar[i] = w; break; }
    }
  }
  if (m > n * 0.85) return g;
  const u = new THREE.BufferGeometry(); namen.forEach((k, q) => { const a = A[k].array, s = S[q], b = new Float32Array(m * s); for (let i = 0; i < m; i++) for (let j = 0, o = eerst[i] * s; j < s; j++) b[i * s + j] = a[o + j]; u.setAttribute(k, new THREE.BufferAttribute(b, s, A[k].normalized)); });
  u.setIndex(new THREE.BufferAttribute(m < 65536 ? new Uint16Array(naar) : naar, 1)); for (const q of g.groups) u.addGroup(q.start, q.count, q.materialIndex); u.boundingSphere = g.boundingSphere; u.boundingBox = g.boundingBox; return u;
}

// Bomen, wolken en dieren zijn gemaakt van bollen die in elkaar steken. Wat binnenin een andere bol zit, ziet niemand ooit: die driehoeken gaan eruit (geen enkel verschil in beeld).
export function zonderBinnen(THREE, g) {
  const A = g.attributes, P = A.position.array, ix = g.index ? g.index.array : null, nv = A.position.count, nt = ((ix ? ix.length : nv) / 3) | 0; if (nt < 200 || g.groups.length || Object.keys(g.morphAttributes).length || Object.keys(A).some((k) => A[k].isInterleavedBufferAttribute)) return g;
  let H = 1024; while (H < nv * 2) H *= 2; const M = H - 1, tab = new Int32Array(H).fill(-1), punt = new Int32Array(nv), Q = new Int32Array(nv * 3); let np = 0;
  for (let i = 0; i < nv; i++) {
    const a = Math.round(P[i * 3] * 2000), b = Math.round(P[i * 3 + 1] * 2000), c = Math.round(P[i * 3 + 2] * 2000); let h = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791); h = (h ^ (h >>> 13)) & M;
    for (; ; h = (h + 1) & M) { const w = tab[h]; if (w < 0) { tab[h] = np; Q[np * 3] = a; Q[np * 3 + 1] = b; Q[np * 3 + 2] = c; punt[i] = np++; break; } if (Q[w * 3] === a && Q[w * 3 + 1] === b && Q[w * 3 + 2] === c) { punt[i] = w; break; } }
  }
  const ouder = new Int32Array(np); for (let i = 0; i < np; i++) ouder[i] = i; const top = (i) => { while (ouder[i] !== i) i = ouder[i] = ouder[ouder[i]]; return i; }, T = new Int32Array(nt * 3);
  for (let t = 0; t < nt * 3; t += 3) { const a = T[t] = ix ? ix[t] : t, b = T[t + 1] = ix ? ix[t + 1] : t + 1, c = T[t + 2] = ix ? ix[t + 2] : t + 2, p = top(punt[a]), q = top(punt[b]); if (p !== q) ouder[q] = p; const r = top(punt[c]); if (r !== p) ouder[r] = p; }
  // welke losse delen zijn een bol of een ei? midden, halve maten, en hoe groot de bol is die er helemaal in past (rho)
  const D = new Map(); for (let i = 0; i < nv; i++) { const o = top(punt[i]); let d = D.get(o); if (!d) D.set(o, d = { a: [1e9, 1e9, 1e9], b: [-1e9, -1e9, -1e9], o, goed: true, rho: 1 }); for (let k = 0; k < 3; k++) { const x = P[i * 3 + k]; if (x < d.a[k]) d.a[k] = x; if (x > d.b[k]) d.b[k] = x; } }
  if (D.size < 2) return g; for (const d of D.values()) { d.c = d.a.map((x, k) => (x + d.b[k]) / 2); d.h = d.a.map((x, k) => (d.b[k] - x) / 2); if (Math.min(...d.h) < 1e-3) d.goed = false; }
  const e2 = (d, i) => { let s = 0; for (let k = 0; k < 3; k++) { const x = (P[i * 3 + k] - d.c[k]) / d.h[k]; s += x * x; } return s; };
  for (let i = 0; i < nv; i++) { const d = D.get(top(punt[i])); if (d.goed && Math.abs(e2(d, i) - 1) > 0.14) d.goed = false; }
  const deel = new Int32Array(nt); for (let t = 0; t < nt; t++) {
    const o = deel[t] = top(punt[T[t * 3]]), d = D.get(o); if (!d.goed) continue; const v = [0, 1, 2].map((j) => [0, 1, 2].map((k) => (P[T[t * 3 + j] * 3 + k] - d.c[k]) / d.h[k])), u = v[1].map((x, k) => x - v[0][k]), w = v[2].map((x, k) => x - v[0][k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n);
    if (l > 1e-6) d.rho = Math.min(d.rho, Math.abs(n[0] * v[0][0] + n[1] * v[0][1] + n[2] * v[0][2]) / l);
  }
  const bol = [...D.values()].filter((d) => d.goed && d.rho > 0.6); if (!bol.length) return g; for (const d of bol) d.r2 = (d.rho * 0.99) ** 2;
  const blijft = []; for (let t = 0; t < nt; t++) { const i = T[t * 3], j = T[t * 3 + 1], k = T[t * 3 + 2]; if (!bol.some((d) => d.o !== deel[t] && e2(d, i) < d.r2 && e2(d, j) < d.r2 && e2(d, k) < d.r2)) blijft.push(i, j, k); }
  if (blijft.length > nt * 3 * 0.95) return g;
  const u = new THREE.BufferGeometry(); for (const k in A) { const a = A[k].array, s = A[k].itemSize; if (ix) { u.setAttribute(k, A[k]); continue; } const b = new a.constructor(blijft.length * s); blijft.forEach((i, o) => { for (let j = 0; j < s; j++) b[o * s + j] = a[i * s + j]; }); u.setAttribute(k, new THREE.BufferAttribute(b, s, A[k].normalized)); }
  if (ix) u.setIndex(blijft); u.boundingSphere = g.boundingSphere; u.boundingBox = g.boundingBox; return u;
}

// De som van alle driehoeken in vierkante meter
function vlakte(P, ix, nt) {
  let a = 0; for (let t = 0; t < nt; t++) {
    const i = (ix ? ix[t * 3] : t * 3) * 3, j = (ix ? ix[t * 3 + 1] : t * 3 + 1) * 3, k = (ix ? ix[t * 3 + 2] : t * 3 + 2) * 3;
    const ux = P[j] - P[i], uy = P[j + 1] - P[i + 1], uz = P[j + 2] - P[i + 2], vx = P[k] - P[i], vy = P[k + 1] - P[i + 1], vz = P[k + 2] - P[i + 2]; a += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2;
  } return a;
}

// Dezelfde vorm met hoekjes van ongeveer `cel` groot. Elk los deel (een poot, een oor, een hoed) krijgt zijn eigen rooster, met altijd een punt aan beide uiteinden: een dunne
// paal blijft dus een paal en een doos blijft een doos. Wat kleiner is dan een hoekje valt weg. Geeft null als het niets oplevert of als er te veel van de vorm verdwijnt.
export function grover(THREE, g, cel) {
  const A = g.attributes, P = A.position.array, N = A.normal && A.normal.array, C = A.color && A.color.itemSize === 3 ? A.color.array : null, ix = g.index ? g.index.array : null, nv = A.position.count, nt = ((ix ? ix.length : nv) / 3) | 0;
  const bij = Object.keys(A).filter((k) => k !== 'position'); if (!N || Object.keys(A).some((k) => A[k].isInterleavedBufferAttribute)) return null;
  // 1. hoeken op dezelfde plek zijn één punt
  let H = 1024; while (H < nv * 2) H *= 2; const M = H - 1, tab = new Int32Array(H).fill(-1), punt = new Int32Array(nv), Q = new Int32Array(nv * 3), waar = new Int32Array(nv), f = 64 / cel; let np = 0;
  for (let i = 0; i < nv; i++) {
    const a = Math.round(P[i * 3] * f), b = Math.round(P[i * 3 + 1] * f), c = Math.round(P[i * 3 + 2] * f); let h = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)); h = (h ^ (h >>> 13)) & M;
    for (; ; h = (h + 1) & M) { const w = tab[h]; if (w < 0) { tab[h] = np; Q[np * 3] = a; Q[np * 3 + 1] = b; Q[np * 3 + 2] = c; waar[np] = i; punt[i] = np++; break; } if (Q[w * 3] === a && Q[w * 3 + 1] === b && Q[w * 3 + 2] === c) { punt[i] = w; break; } }
  }
  // 2. losse delen
  const ouder = new Int32Array(np); for (let i = 0; i < np; i++) ouder[i] = i; const top = (i) => { while (ouder[i] !== i) i = ouder[i] = ouder[ouder[i]]; return i; }, T = new Int32Array(nt * 3);
  for (let t = 0; t < nt * 3; t += 3) { const a = T[t] = punt[ix ? ix[t] : t], b = T[t + 1] = punt[ix ? ix[t + 1] : t + 1], c = T[t + 2] = punt[ix ? ix[t + 2] : t + 2], p = top(a), q = top(b); if (p !== q) ouder[q] = p; const r = top(c); if (r !== p) ouder[r] = p; }
  // 3. de doos van elk deel, en in hoeveel stappen ze verdeeld wordt
  const D = new Float32Array(np * 6), W = new Int16Array(np * 3); for (let i = 0; i < np; i++) for (let k = 0; k < 3; k++) { D[i * 6 + k] = 1e9; D[i * 6 + 3 + k] = -1e9; }
  for (let i = 0; i < np; i++) { const o = top(i) * 6, v = waar[i] * 3; for (let k = 0; k < 3; k++) { const x = P[v + k]; if (x < D[o + k]) D[o + k] = x; if (x > D[o + 3 + k]) D[o + 3 + k] = x; } }
  for (let i = 0; i < np; i++) if (ouder[i] === i) { let gr = 0; for (let k = 0; k < 3; k++) { const e = D[i * 6 + 3 + k] - D[i * 6 + k]; gr = Math.max(gr, e); W[i * 3 + k] = Math.max(1, Math.min(200, Math.round(e / cel))); } if (gr < cel * 0.7) W[i * 3] = 0; }   // 0 = te klein om te zien
  // 4. punten die in hetzelfde hokje liggen worden één knoop
  tab.fill(-1); const knoop = new Int32Array(np).fill(-1), KQ = new Int32Array(np * 4), KP = new Float32Array(np * 3), KN = new Int32Array(np); let nk = 0;
  for (let i = 0; i < np; i++) {
    const d = top(i); if (!W[d * 3]) continue; const v = waar[i] * 3, q = [0, 0, 0]; for (let k = 0; k < 3; k++) { const e = D[d * 6 + 3 + k] - D[d * 6 + k]; q[k] = e > 0 ? Math.round((P[v + k] - D[d * 6 + k]) / e * W[d * 3 + k]) : 0; }
    let h = Math.imul(q[0], 73856093) ^ Math.imul(q[1], 19349663) ^ Math.imul(q[2], 83492791) ^ Math.imul(d, 2654435761 | 0), w; h = (h ^ (h >>> 13)) & M;
    for (; ; h = (h + 1) & M) { w = tab[h]; if (w < 0) { tab[h] = w = nk++; KQ[w * 4] = q[0]; KQ[w * 4 + 1] = q[1]; KQ[w * 4 + 2] = q[2]; KQ[w * 4 + 3] = d; break; } if (KQ[w * 4 + 3] === d && KQ[w * 4] === q[0] && KQ[w * 4 + 1] === q[1] && KQ[w * 4 + 2] === q[2]) break; }
    knoop[i] = w; const n = KN[w]++; for (let k = 0; k < 3; k++) { const x = P[v + k], o = w * 3 + k; KP[o] = !n ? x : q[k] === 0 ? Math.min(KP[o], x) : q[k] === W[d * 3 + k] ? Math.max(KP[o], x) : KP[o] + (x - KP[o]) / (n + 1); }
  }
  // 5. wat er van de driehoeken overblijft: geen platgedrukte, geen dubbele, geen binnenstebuiten
  tab.fill(-1); const uit = new Int32Array(nt * 3); let nu = 0; const E = new Int32Array(nt * 3);   // E: welke oorspronkelijke hoek erbij hoort
  for (let t = 0; t < nt * 3; t += 3) {
    let a = knoop[T[t]], b = knoop[T[t + 1]], c = knoop[T[t + 2]]; if (a < 0 || a === b || b === c || a === c) continue;
    let i = ix ? ix[t] : t, j = ix ? ix[t + 1] : t + 1, k = ix ? ix[t + 2] : t + 2; if (b < a && b < c) { const p = a, q = i; a = b; b = c; c = p; i = j; j = k; k = q; } else if (c < a && c < b) { const p = c, q = k; c = b; b = a; a = p; k = j; j = i; i = q; }
    const ux = KP[b * 3] - KP[a * 3], uy = KP[b * 3 + 1] - KP[a * 3 + 1], uz = KP[b * 3 + 2] - KP[a * 3 + 2], vx = KP[c * 3] - KP[a * 3], vy = KP[c * 3 + 1] - KP[a * 3 + 1], vz = KP[c * 3 + 2] - KP[a * 3 + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const pi = i * 3, pj = j * 3, pk = k * 3, ax = P[pj] - P[pi], ay = P[pj + 1] - P[pi + 1], az = P[pj + 2] - P[pi + 2], bx = P[pk] - P[pi], by = P[pk + 1] - P[pi + 1], bz = P[pk + 2] - P[pi + 2]; if (nx * (ay * bz - az * by) + ny * (az * bx - ax * bz) + nz * (ax * by - ay * bx) <= 0) continue;
    let h = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791), dubbel = false; h = (h ^ (h >>> 13)) & M;
    for (; ; h = (h + 1) & M) { const w = tab[h]; if (w < 0) { tab[h] = nu; break; } if (uit[w * 3] === a && uit[w * 3 + 1] === b && uit[w * 3 + 2] === c) { dubbel = true; break; } }
    if (dubbel) continue; const o = nu * 3; uit[o] = a; uit[o + 1] = b; uit[o + 2] = c; E[o] = i; E[o + 1] = j; E[o + 2] = k; nu++;
  }
  if (!nu || nu > nt * 0.72 || vlakte(KP, uit, nu) < vlakte(P, ix, nt) * 0.62) return null;
  // 6. hoeken die bijna gelijk zijn delen: zelfde knoop, bijna zelfde richting en kleur
  let G = 1024; while (G < nu * 6) G *= 2; const t2 = new Int32Array(G).fill(-1), idx = new Uint32Array(nu * 3), S1 = new Int32Array(nu * 3), S2 = new Int32Array(nu * 3), S3 = new Int32Array(nu * 3); let nh = 0;
  for (let o = 0; o < nu * 3; o++) {
    const a = uit[o], e = E[o] * 3, r = (Math.round(N[e] * 2) + 2) * 25 + (Math.round(N[e + 1] * 2) + 2) * 5 + Math.round(N[e + 2] * 2) + 2, s = r * 32768 + (C ? (Math.min(31, C[e] * 24) << 10) | (Math.min(31, C[e + 1] * 24) << 5) | Math.min(31, C[e + 2] * 24) : 0);
    let h = Math.imul(a, 73856093) ^ Math.imul(s, 19349663); h = (h ^ (h >>> 13)) & (G - 1);
    for (; ; h = (h + 1) & (G - 1)) { const w = t2[h]; if (w < 0) { t2[h] = nh; S1[nh] = a; S2[nh] = s; S3[nh] = E[o]; idx[o] = nh++; break; } if (S1[w] === a && S2[w] === s) { idx[o] = w; break; } }
  }
  const u = new THREE.BufferGeometry(), pos = new Float32Array(nh * 3); for (let i = 0; i < nh; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = KP[S1[i] * 3 + k]; u.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  for (const k of bij) { const a = A[k].array, s = A[k].itemSize, b = new a.constructor(nh * s); for (let i = 0; i < nh; i++) for (let j = 0, o = S3[i] * s; j < s; j++) b[i * s + j] = a[o + j]; u.setAttribute(k, new THREE.BufferAttribute(b, s, A[k].normalized)); }
  u.setIndex(new THREE.BufferAttribute(nh < 65536 ? new Uint16Array(idx) : idx, 1)); u.boundingSphere = g.boundingSphere; return u;
}

const nieuw = (THREE, geo, mat, n, kleur, schaduw, vang) => {
  const m = new THREE.InstancedMesh(geo, mat, n); m.count = 0; m.visible = false; m.frustumCulled = false; m.castShadow = schaduw; m.receiveShadow = vang; m.matrixAutoUpdate = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  if (kleur) { m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); } return m;
};

// Zet één vorm op veel plekken. M = alle standen na elkaar (16 getallen per stuk), K = de kleuren (3 per stuk) of null. ver = verder dan dit teken je het niet meer.
// dicht + verGeo + verMat: vanaf die afstand een andere vorm (een boom wordt een plaatje). Zonder die drie zoekt veel() zelf uit of een eenvoudigere vorm de moeite loont.
// Geeft een groep terug: die mag je gerust verschuiven (alles deint samen) of uitzetten.
export function veel(THREE, scene, { geo, mat, M, K = null, schaduw = false, vang = true, ver = 1e9, vak = 60, dicht = 0, verGeo = null, verMat = mat, tag = '' }) {
  const n = M.length / 16, groep = new THREE.Group(); if (!geo.boundingSphere) geo.computeBoundingSphere(); const bs = geo.boundingSphere, bx = bs.center.x, by = bs.center.y, bz = bs.center.z;
  // vakjes
  const per = new Map(), X = new Float32Array(n * 4); let groot = 0;
  for (let i = 0; i < n; i++) {
    const o = i * 16, s = Math.sqrt(Math.max(M[o] ** 2 + M[o + 1] ** 2 + M[o + 2] ** 2, M[o + 4] ** 2 + M[o + 5] ** 2 + M[o + 6] ** 2, M[o + 8] ** 2 + M[o + 9] ** 2 + M[o + 10] ** 2)); groot = Math.max(groot, s);
    X[i * 4] = M[o] * bx + M[o + 4] * by + M[o + 8] * bz + M[o + 12]; X[i * 4 + 1] = M[o + 1] * bx + M[o + 5] * by + M[o + 9] * bz + M[o + 13]; X[i * 4 + 2] = M[o + 2] * bx + M[o + 6] * by + M[o + 10] * bz + M[o + 14]; X[i * 4 + 3] = s * bs.radius;
    const k = Math.floor(M[o + 12] / vak) * 16384 + Math.floor(M[o + 14] / vak), l = per.get(k); if (l) l.push(i); else per.set(k, [i]);
  }
  const nb = per.size, B = new Float32Array(nb * 4), I = new Int32Array(nb * 2), M2 = new Float32Array(n * 16), K2 = K ? new Float32Array(n * 3) : null; let b = 0, q = 0;
  for (const l of per.values()) {
    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (const i of l) { const o = i * 4; x0 = Math.min(x0, X[o]); x1 = Math.max(x1, X[o]); y0 = Math.min(y0, X[o + 1]); y1 = Math.max(y1, X[o + 1]); z0 = Math.min(z0, X[o + 2]); z1 = Math.max(z1, X[o + 2]); }
    const x = (x0 + x1) / 2, y = (y0 + y1) / 2, z = (z0 + z1) / 2; let r = 0; I[b * 2] = q; I[b * 2 + 1] = l.length;
    for (const i of l) { const o = i * 4; r = Math.max(r, Math.hypot(X[o] - x, X[o + 1] - y, X[o + 2] - z) + X[o + 3]); for (let k = 0; k < 16; k++) M2[q * 16 + k] = M[i * 16 + k]; if (K) for (let k = 0; k < 3; k++) K2[q * 3 + k] = K[i * 3 + k]; q++; }
    B[b * 4] = x; B[b * 4 + 1] = y; B[b * 4 + 2] = z; B[b * 4 + 3] = r + 1; b++;
  }
  // welke vorm voor dichtbij, welke voor ver
  let fijn = geo, grof = verGeo, D = dicht; const nt = (geo.index ? geo.index.count : geo.attributes.position.count) / 3, zicht = n * Math.min(1, (Math.min(ver, 2800) + 100) / 2800), los = !Array.isArray(mat);
  if (los) fijn = lasHoeken(THREE, mat.transparent || mat.alphaTest || nt * zicht < 20000 ? geo : zonderBinnen(THREE, geo));
  if (!verGeo) {
    if (los && nt > 90 && nt * zicht > 6000) {   // de beste wissel: hoe verder, hoe grover het mag, maar ook hoe meer er nog fijn staat
      const e = Math.sqrt(vlakte(fijn.attributes.position.array, fijn.index && fijn.index.array, nt) / nt * 2.31) * groot, L = Math.min(ver, 900); D = Math.max(60, Math.cbrt(2.6 * L * (e * FIJN) ** 2)); const blijft = D / L + 1.3 * (e * FIJN / D) ** 2;
      if (blijft < 0.8 && nt * zicht * (1 - blijft) > 3500) grof = grover(THREE, fijn, D / FIJN / groot);
    }
    if (!grof) { if (schaduw && nt * zicht > 12000) { grof = fijn; D = 90; } else D = 1e9; }   // zware vorm met schaduw: toch splitsen, zodat enkel wat dichtbij staat nog eens in de schaduwkaart moet
  }
  const a = nieuw(THREE, fijn, mat, n, K, schaduw, vang), z = grof ? nieuw(THREE, grof, verMat, n, K, false, vang) : null; a.userData.tag = tag; groep.add(a); if (z) { z.userData.tag = tag; groep.add(z); }
  const v = { a, z, B, I, M: M2, K: K2, st: new Uint8Array(nb), nb, ver, D, bij: schaduw ? SCHADUW : 4, groep, deel: schaduw && los && !mat.transparent }; if (v.deel) enkelSchaduw(a, v); groep.userData.veel = v; (scene.userData.veel = scene.userData.veel || []).push(v); scene.add(groep); return groep;
}

const stuur = (m, n) => { m.count = n; m.visible = n > 0; if (!n) return; for (const [q, s] of [[m.instanceMatrix, 16], [m.instanceColor, 3]]) if (q) { q.clearUpdateRanges(); q.addUpdateRange(0, n * s); q.needsUpdate = true; } };
// In de schaduwkaart hoeft enkel wat op die kaart past: dat staat vooraan in de rij (de eerste v.ns stuks)
function enkelSchaduw(m, v) { let n = 0; m.onBeforeShadow = () => { n = m.count; m.count = Math.min(n, v.ns); }; m.onAfterShadow = () => { m.count = n; }; }
// de stand van een vakje: 0 = niet te zien, 1 = dichtbij en op de schaduwkaart, 2 = ver (grove vorm), 3 = dichtbij maar naast de schaduwkaart
function vul(v) {
  const { a, z, I, M, K, st, nb } = v; let na = 0, nz = 0;
  for (let ronde = 0; ronde < (v.deel ? 2 : 1); ronde++) {
    for (let i = 0; i < nb; i++) {
      const s = st[i]; if (!s || (ronde ? s !== 3 : s === 3)) continue; const m = s === 2 ? z : a, k = s === 2 ? nz : na, o = I[i * 2], e = I[i * 2 + 1], A = m.instanceMatrix.array; for (let p = o * 16, q = k * 16, t = (o + e) * 16; p < t; ) A[q++] = M[p++];
      if (K) { const C = m.instanceColor.array; for (let p = o * 3, q = k * 3, t = (o + e) * 3; p < t; ) C[q++] = K[p++]; } if (s === 2) nz += e; else na += e;
    }
    if (!ronde && v.deel) { v.ns = na; a.castShadow = na > 0; }
  }
  stuur(a, na); if (z) stuur(z, nz);
}
// de blik van de camera, met wat speling: een cirkelvormige kegel in de breedte en één in de hoogte
const KIJK = { x: 0, y: 0, z: 0, fx: 0, fy: 0, fz: 0, rx: 0, ry: 0, rz: 0, ux: 0, uy: 0, uz: 0, ch: 0, sh: 0, cw: 0, sw: 0 };
function blik(cam, marge) {
  cam.updateMatrixWorld(); const e = cam.matrixWorld.elements, p = cam.projectionMatrix.elements, h = Math.atan(1 / p[0]) + marge, w = Math.atan(1 / p[5]) + marge, C = KIJK;
  C.x = e[12]; C.y = e[13]; C.z = e[14]; C.fx = -e[8]; C.fy = -e[9]; C.fz = -e[10]; C.rx = e[0]; C.ry = e[1]; C.rz = e[2]; C.ux = e[4]; C.uy = e[5]; C.uz = e[6]; C.ch = Math.cos(h); C.sh = Math.sin(h); C.cw = Math.cos(w); C.sw = Math.sin(w); return C;
}
// Is de camera gesprongen (een val, het podium, een andere piste)? Dan alles tegelijk nakijken
function sprong(L, C, p0) {
  const w = L.was || (L.was = [1e9, 0, 0, 0, 0, 0, 0]), ja = Math.hypot(C.x - w[0], C.y - w[1], C.z - w[2]) > 7 || C.fx * w[3] + C.fy * w[4] + C.fz * w[5] < 0.985 || p0 !== w[6];
  w[0] = C.x; w[1] = C.y; w[2] = C.z; w[3] = C.fx; w[4] = C.fy; w[5] = C.fz; w[6] = p0; return ja;
}
// Welke vakjes zijn te zien? Elk beeld kijkt een vijfde van de vormen na; springt de camera (een val, het podium, een andere piste), dan allemaal tegelijk.
export function kijkVeel(L, cam, zon, alles = false) {
  if (!L || !L.length) return; const { x, y, z, fx, fy, fz, rx, ry, rz, ux, uy, uz, ch, sh, cw, sw } = blik(cam, 0.2); if (sprong(L, KIJK, cam.projectionMatrix.elements[0])) alles = true;
  const T = zon && zon.T, R = zon && zon.R, U = zon && zon.U;
  for (let k = 0, n = alles ? L.length : Math.ceil(L.length / RONDE); k < n; k++) {
    const v = L[L.nr = ((L.nr || 0) + 1) % L.length], { B, st, nb, ver, D, bij, deel } = v, o = v.groep.position, X = x - o.x, Y = y - o.y, Z = z - o.z, ruim = D + 8, verder = ver * 1.04; let anders = v.nieuw !== false; v.nieuw = false;
    for (let i = 0, j = 0; i < nb; i++, j += 4) {
      const dx = B[j] - X, dy = B[j + 1] - Y, dz = B[j + 2] - Z, r = B[j + 3], d = Math.sqrt(dx * dx + dy * dy + dz * dz) - r, oud = st[i]; let s = 0;
      if (d < (oud ? verder : ver)) { const f = dx * fx + dy * fy + dz * fz; if (d < bij || (f > -r && Math.abs(dx * rx + dy * ry + dz * rz) * ch - f * sh < r && Math.abs(dx * ux + dy * uy + dz * uz) * cw - f * sw < r)) s = !v.z || d < (oud & 1 ? ruim : D) ? 1 : 2; }
      if (s === 1 && deel && T) { const a = B[j] + o.x - T.x, b = B[j + 1] + o.y - T.y, c = B[j + 2] + o.z - T.z; if (Math.abs(a * R.x + b * R.y + c * R.z) > r + DOOS || Math.abs(a * U.x + b * U.y + c * U.z) > r + DOOS) s = 3; }
      if (s !== oud) { st[i] = s; anders = true; }
    }
    if (anders) vul(v);
  }
}

// ---------- alles wat los in de wereld staat of beweegt ----------
// Dieren, vlokken, lampen, kettingen, vlaggetjes: elke InstancedMesh die niet van veel() komt. De code van de wereld blijft gewoon setMatrixAt(), setColorAt(), count en visible gebruiken; wat ze schrijft
// komt in een eigen lijst terecht. Vlak voor het tekenen zet kijkLos() enkel wat te zien is vooraan in de buffers, en naLos() zet count weer goed. Zo rekent een telefoon niet meer aan bijen achter je rug.
export function maakLos(THREE, scene) {
  const L = scene.userData.los || (scene.userData.los = []);
  scene.traverse((m) => {
    const N = m.isInstancedMesh ? m.instanceMatrix.count : 0; if (N < 2 || m.userData.los || m.userData.tag !== undefined || m.morphTexture) return; const A = m.geometry.attributes; for (const k in A) if (A[k].isInstancedBufferAttribute) return;
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); const stof = [].concat(m.material), v = { m, N, M: m.instanceMatrix.array.slice(), K: m.instanceColor ? m.instanceColor.array.slice() : null, X: new Float32Array(N * 4), st: new Uint8Array(N), nieuw: true, n: 0, k: 0, ns: 0, vm: -1, vk: -1, deel: !stof.some((q) => q.transparent), beurt: L.length % 3, ver: 0 };
    m.setMatrixAt = (i, X) => { X.toArray(v.M, i * 16); v.nieuw = true; };
    m.setColorAt = (i, c) => { if (!v.K) { v.K = new Float32Array(N * 3).fill(1); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3).fill(1), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); } c.toArray(v.K, i * 3); v.nieuw = true; };
    if (v.deel) enkelSchaduw(m, v); m.frustumCulled = false; m.userData.los = v; L.push(v);
  });
}
function bollen(v, W) {   // waar hangt elk stuk, en hoe groot is het? Schaal nul = nu niet te zien. W = de stand van het ding waar hij aan hangt
  const { M, X, m, n } = v, bs = m.geometry.boundingSphere, bx = bs.center.x, by = bs.center.y, bz = bs.center.z, gr = W ? Math.sqrt(Math.max(W[0] ** 2 + W[1] ** 2 + W[2] ** 2, W[4] ** 2 + W[5] ** 2 + W[6] ** 2, W[8] ** 2 + W[9] ** 2 + W[10] ** 2)) : 1;
  for (let i = 0, o = 0, q = 0; i < n; i++, o += 16, q += 4) {
    const s = Math.sqrt(Math.max(M[o] * M[o] + M[o + 1] * M[o + 1] + M[o + 2] * M[o + 2], M[o + 4] * M[o + 4] + M[o + 5] * M[o + 5] + M[o + 6] * M[o + 6], M[o + 8] * M[o + 8] + M[o + 9] * M[o + 9] + M[o + 10] * M[o + 10]));
    const x = M[o] * bx + M[o + 4] * by + M[o + 8] * bz + M[o + 12], y = M[o + 1] * bx + M[o + 5] * by + M[o + 9] * bz + M[o + 13], z = M[o + 2] * bx + M[o + 6] * by + M[o + 10] * bz + M[o + 14];
    X[q + 3] = s * bs.radius * gr; if (W) { X[q] = W[0] * x + W[4] * y + W[8] * z + W[12]; X[q + 1] = W[1] * x + W[5] * y + W[9] * z + W[13]; X[q + 2] = W[2] * x + W[6] * y + W[10] * z + W[14]; } else { X[q] = x; X[q + 1] = y; X[q + 2] = z; }
  }
}
const kaal = (m, scene) => m.parent === scene && m.matrixAutoUpdate && !m.position.x && !m.position.y && !m.position.z && m.quaternion.w === 1 && m.scale.x === 1 && m.scale.y === 1 && m.scale.z === 1;
export function kijkLos(L, scene, cam, zon) {
  if (!L || !L.length) return; const { x, y, z, fx, fy, fz, rx, ry, rz, ux, uy, uz, ch, sh, cw, sw } = blik(cam, 0.2), alles = sprong(L, KIJK, cam.projectionMatrix.elements[0]), T = zon && zon.T, R = zon && zon.R, U = zon && zon.U; L.nr = ((L.nr || 0) + 1) % 3;
  for (const v of L) {
    const { m, X, st } = v, n = v.n = m.count; if (!m.visible || !n) { v.uit = true; continue; }
    if (m.instanceMatrix.version !== v.vm || (m.instanceColor && m.instanceColor.version !== v.vk) || n !== v.wn) v.nieuw = true;
    const los = !kaal(m, scene); if (!v.nieuw && !los && !v.uit && !alles && v.beurt !== L.nr) { m.count = v.k; continue; }   // staat stil: om de drie beelden nakijken is genoeg
    if (los) { m.updateWorldMatrix(true, false); bollen(v, m.matrixWorld.elements); } else if (v.nieuw) bollen(v); v.uit = false; v.wn = n;
    const bij = m.castShadow ? SCHADUW : 3, doos = v.deel && T; let anders = v.nieuw, k = 0, ns = 0;
    for (let i = 0, j = 0; i < n; i++, j += 4) {
      const r = X[j + 3]; let s = 0;
      if (r > 0) {
        const dx = X[j] - x, dy = X[j + 1] - y, dz = X[j + 2] - z, d = Math.sqrt(dx * dx + dy * dy + dz * dz) - r;
        if (d < bij) s = 1; else if (r > d * 0.0005) { const f = dx * fx + dy * fy + dz * fz; if (f > -r && Math.abs(dx * rx + dy * ry + dz * rz) * ch - f * sh < r && Math.abs(dx * ux + dy * uy + dz * uz) * cw - f * sw < r) s = 1; }
        if (s) { k++; if (doos) { const a = X[j] - T.x, b = X[j + 1] - T.y, c = X[j + 2] - T.z; if (Math.abs(a * R.x + b * R.y + c * R.z) > r + DOOS || Math.abs(a * U.x + b * U.y + c * U.z) > r + DOOS) s = 2; } if (s === 1) ns++; }
      }
      if (s !== st[i]) { st[i] = s; anders = true; }
    }
    if (anders) {
      const A = m.instanceMatrix.array, { M, K } = v, G = m.instanceColor && K ? m.instanceColor.array : null; let a = 0, b = ns;
      for (let i = 0; i < n; i++) { const s = st[i]; if (!s) continue; const o = s === 1 ? a++ : b++; for (let p = i * 16, q = o * 16, t = p + 16; p < t; ) A[q++] = M[p++]; if (G) { G[o * 3] = K[i * 3]; G[o * 3 + 1] = K[i * 3 + 1]; G[o * 3 + 2] = K[i * 3 + 2]; } }
      for (const [q, s] of [[m.instanceMatrix, 16], [G && m.instanceColor, 3]]) if (q) { q.clearUpdateRanges(); q.addUpdateRange(0, Math.max(1, k) * s); q.needsUpdate = true; }
      v.vm = m.instanceMatrix.version; if (m.instanceColor) v.vk = m.instanceColor.version;
    }
    v.nieuw = false; v.k = k; v.ns = ns; m.count = k;
  }
}
export function naLos(L) { for (const v of L || []) v.m.count = v.n; }

// Voor het klaarzetten van de shaders: elke vorm van veel() staat er één keer, ook wat nu nog niet te zien is. Daarna kijkt kijkVeel() alles opnieuw na.
export function toonVeel(L) { for (const v of L || []) { v.st.fill(0); v.st[0] = 1; if (v.z && v.nb > 1) v.st[1] = 2; vul(v); if (v.z && v.nb < 2) { v.z.instanceMatrix.array.set(v.M.subarray(0, 16)); stuur(v.z, 1); } v.nieuw = true; } if (L) L.was = null; }
