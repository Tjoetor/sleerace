// Niets in de weg (24 dec 2026). Een wereld strooit haar decor naast de baan, maar een omgevallen boom of een reuzencitroen kan toch over de rand steken, zeker op een gemaakte piste
// (pistemaker.js), waar de baan elke dag anders ligt. `zetten` (wereldhulp.js) vraagt het hier voor elk ding. Steekt het verder dan DIEP over de rand, zo laag dat je er met je slee
// dwars doorheen zou rijden, dan schuift het op tot de weg vrij is; lukt dat niet, dan blijft het weg. Wat ín de weg staat (een poort, een traptrede), hoort daar en blijft.
// test/pistemaker/gang.mjs kijkt het na.
const CEL = 16, STAP = 2, DIEP = 1.4, LAAG = 0.45, HOOG = 2.5;
export function wegvrij(W, hoogte) {
  const S = [], vak = new Map(), F = {}, G = {}, wolk = new WeakMap(), log = [];
  for (const P of W.paths || []) for (let s = 0; s < P.len; s += STAP) { P.at(s, F); const k = Math.floor(F.x / CEL) + ',' + Math.floor(F.z / CEL); if (!vak.has(k)) vak.set(k, []); vak.get(k).push(S.length); const y = F.y; P.at(Math.min(s + STAP, P.len - 0.01), G); S.push([F.x, y, F.z, Math.cos(F.th), Math.sin(F.th), F.wl, F.wr, F.bk, s, s + STAP < P.len ? (G.y - y) / STAP : 0]); }
  // alle stukjes weg binnen R meter
  const rond = (x, z, R) => { const l = [], a0 = Math.floor((x - R) / CEL), a1 = Math.floor((x + R) / CEL), b0 = Math.floor((z - R) / CEL), b1 = Math.floor((z + R) / CEL); for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const q = vak.get(a + ',' + b); if (q) for (const n of q) l.push(S[n]); } return l; };
  // hoe diep zit dit punt in de weg? (onder 0 = ernaast). laag = enkel wat zo hoog staat als een slee
  const diep = (l, x, y, z, laag) => { let q = null, bd = 1e9; for (const c of l) { const dy = y - c[1]; if (dy < -16 || dy > 20) continue; const d2 = (x - c[0]) ** 2 + (z - c[2]) ** 2; if (d2 < bd) { bd = d2; q = c; } } if (!q) return [-99]; const d = (x - q[0]) * q[3] + (z - q[2]) * q[4], langs = (x - q[0]) * q[4] - (z - q[2]) * q[3]; if (Math.abs(langs) > STAP) return [-99]; const h = y - q[1] - langs * q[9] - (q[7] > 0 ? (d - q[5]) * q[7] : q[7] < 0 ? (q[6] - d) * -q[7] : 0); return laag && (h < LAAG || h > HOOG) ? [-99] : [Math.min(d - q[5], q[6] - d), q, d]; };
  // een vorm als wolkje punten: zijn hoekpunten, een halve meter uit elkaar, en punten langs zijn lange randen
  const punten = (geo) => {
    let w = wolk.get(geo); if (w) return w; const p = geo.attributes.position, ix = geo.index, n = ix ? ix.count : p.count, had = new Set(), l = []; let R = 0;
    const bij = (x, y, z) => { const k = Math.round(x * 2) + ',' + Math.round(y * 2) + ',' + Math.round(z * 2); if (had.has(k)) return; had.add(k); l.push(x, y, z); R = Math.max(R, x * x + z * z); };
    for (let t = 0; t + 2 < n; t += 3) for (let q = 0; q < 3; q++) { const a = ix ? ix.getX(t + q) : t + q, b = ix ? ix.getX(t + (q + 1) % 3) : t + (q + 1) % 3, x = p.getX(a), y = p.getY(a), z = p.getZ(a), u = p.getX(b) - x, v = p.getY(b) - y, o = p.getZ(b) - z, k = Math.ceil(Math.hypot(u, v, o) / 1.2); for (let i = 0; i < Math.max(1, k); i++) bij(x + u * i / Math.max(1, k), y + v * i / Math.max(1, k), z + o * i / Math.max(1, k)); }
    w = { l, R: Math.sqrt(R) }; wolk.set(geo, w); return w;
  };
  // M = de matrix van dit ding (wordt aangepast)
  return Object.assign((geo, M) => {
    const e = M.elements, sc = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[8], e[9], e[10])), sy = Math.hypot(e[4], e[5], e[6]), b = geo.boundingSphere, ruw = (b.radius + Math.hypot(b.center.x, b.center.y, b.center.z)) * Math.max(sc, sy); if (ruw < DIEP) return;
    let l = rond(e[12], e[14], Math.min(ruw, 40) + 14); if (!l.length) return; const [d0, q0, zij = 0] = diep(l, e[12], e[13], e[14]); if (d0 > 0 || (d0 > -99 && -d0 > ruw)) return;   // in de weg hoort het er; ver genoeg ernaast is het goed
    const w = punten(geo); if (d0 > -99 && -d0 > w.R * sc + (sy > 0 ? Math.abs(e[4]) + Math.abs(e[6]) : 0) * 20) return;
    const hoe = () => { let m = -99, best = null; for (let i = 0; i < w.l.length; i += 3) { const x = w.l[i], y = w.l[i + 1], z = w.l[i + 2], [d, q, v] = diep(l, e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14], true); if (d > m) { m = d; best = [q, v]; } } return [m, best]; };
    let [m, waar] = hoe(); if (m < DIEP) return; const x0 = e[12], z0 = e[14], y0 = e[13], m0 = m;
    for (let k = 0; k < 5 && m > 0.2; k++) { const [q, v] = waar, uit = q0 ? Math.sign(zij - (q0[5] + q0[6]) / 2) || 1 : Math.sign(v - (q[5] + q[6]) / 2) || 1, [c, s] = q0 ? [q0[3], q0[4]] : [q[3], q[4]], hoog = hoogte(e[12], e[14]); e[12] += c * uit * (m + 0.4); e[14] += s * uit * (m + 0.4); e[13] += hoogte(e[12], e[14]) - hoog; l = rond(e[12], e[14], Math.min(ruw, 40) + 14); [m, waar] = hoe(); }
    const ver = Math.hypot(e[12] - x0, e[14] - z0); if (m >= DIEP || ver > 16 || Math.abs(e[13] - y0) > 9) for (let i = 0; i < 11; i++) e[i] = 0; log.push([+m0.toFixed(1), +ver.toFixed(1), e[0] || e[2] ? 1 : 0, geo.attributes.position.count, q0 ? q0[8] : -1, +zij.toFixed(1)]);
  }, { log });
}
