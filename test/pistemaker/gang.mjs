// Staat er decor in de weg? Een wereld zet zijn mooie dingen op vaste plekken naast haar eigen baan. Op een gemaakte piste ligt de baan elke dag anders,
// en dan kan een huis of een berg eieren midden op de weg terechtkomen. Botsen doe je er niet tegen, maar je rijdt er wel dwars doorheen.
//   node test/pistemaker/gang.mjs dagen [k/n] [106,1031]     de dagen van de kalender (src/pistemaker-dagen.js)
//   node test/pistemaker/gang.mjs parijs:trex:0,boost        gemaakte pistes (huis:gast:worp[:regel]) of gewone ids
// Neemt docs/ (of ROOT=...): eerst bouwen. Kijkt naar elk hoekpunt (en langs lange randen) van elke vorm in de gang waar je slee rijdt: tussen de randen, van 0,55 tot 2,3 m hoog.
// LOG=1 zegt ook wat het spel zelf opgeschoven heeft (src/wegvrij.js). diep = hoe ver van de rand (m). Een blaadje over de rand is geen fout: pas vanaf DIEP telt het.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), DIEP = 1.8;
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
const { maakId, HUIS, GAST } = await import('../../src/pistemaker.js');
const [, , wat = 'dagen', deel = '1/1', welke = ''] = process.argv; let ids = [];
if (wat === 'dagen') {
  const { gemaakt } = await import('../../src/pistemaker-dagen.js'), [d, n] = deel.split('/').map(Number), wel = welke ? welke.split(',').map(Number) : null; let k = 0;
  [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31].forEach((dagen, m) => { for (let q = 1; q <= dagen; q++) { const md = (m + 1) * 100 + q, x = gemaakt(20280000 + md); if (x && (!wel || wel.includes(md)) && k++ % n === d - 1) ids.push([`${md} ${HUIS[parseInt(x.slice(2, 4), 36)][0]}:${GAST[parseInt(x.slice(4, 6), 36)][0]}:${parseInt(x[6], 36)}:${x.slice(7)}`, 'd280101' + x]); } });
} else ids = wat.split(',').map((x) => { if (!x.includes(':')) return [x, x]; const [h, g, w, r = 'nieuw'] = x.split(':'); return [x, 'd280101' + maakId(h, g, +w, r)]; });

const kijk = (DIEP) => {
  const g = window.__game, W = g.W, V = g.view, T = V.three, P = W.main, N = Math.floor(W.sFinish), F = {}, CEL = 8, vak = new Map(), S = [];
  for (let s = 30; s < N; s++) { P.at(s, F); const y0 = F.y; P.at(s + 1, F); const dy = F.y - y0; P.at(s, F); S.push([s, F.x, F.y, F.z, Math.cos(F.th), Math.sin(F.th), F.wl, F.wr, F.bk, dy]); const k = Math.floor(F.x / CEL) + ',' + Math.floor(F.z / CEL); if (!vak.has(k)) vak.set(k, []); vak.get(k).push(S.length - 1); }
  const rond = (x, z) => { const a = Math.floor(x / CEL), b = Math.floor(z / CEL), l = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const q = vak.get((a + i) + ',' + (b + j)); if (q) l.push(q); } return l; };
  // een punt in de gang? Dan [s, hoe ver van de rand]
  const gang = (x, y, z) => {
    let q = null, bd = 1e9; for (const l of rond(x, z)) for (const n of l) { const c = S[n], dy = y - c[2]; if (dy < -14 || dy > 16) continue; const d2 = (x - c[1]) ** 2 + (z - c[3]) ** 2; if (d2 < bd) { bd = d2; q = c; } }
    if (!q) return null; const d = (x - q[1]) * q[4] + (z - q[3]) * q[5], langs = (x - q[1]) * q[5] - (z - q[3]) * q[4]; if (Math.abs(langs) > 1.2) return null;
    const diep = Math.min(d - q[6], q[7] - d), h = y - q[2] - langs * q[9] - (q[8] > 0 ? (d - q[6]) * q[8] : q[8] < 0 ? (q[7] - d) * -q[8] : 0); return diep >= DIEP && h > 0.55 && h < 2.3 ? [q[0], diep] : null;
  };
  // waar hoort er iets te staan? Tegenstanders, blokken, rails, poorten, hagen, trappen, de binnenweg, de start en de finish
  const ok = new Uint8Array(N + 200), vrij = (a, b) => { for (let s = Math.max(0, Math.floor(a)); s <= Math.min(N + 199, b); s++) ok[s] = 1; }, op = (l, a, b) => { for (const o of l || []) if (o && !o.path) vrij((o.s0 ?? o.s) - a, (o.s1 ?? o.s) + b); };
  for (const o of W.obstacles) if (!o.path) vrij(o.s - o.r - 4, o.s + o.r + 4); op(W.itemRows, 3, 3); op(W.gates, 3, 3); op(W.rails, 6, 12); op(W.jumps, 14, 26); op((W.pads || []).filter((o) => o.vel || o.soort), 7, 9); op(W.stairs, 4, 6); op(W.buizen, 30, 30);   // de eigen tunnel van een wereld is met de hand gebouwd
  op(W.cannons, 18, 8); op(W.moguls, 4, 4); for (const l of [W.gaps, W.poorten, W.heggen, W.hoepels, W.lichtbanen, W.portalen, W.wensen, W.trappen, W.hopen, W.band, W.stroom, W.lopers, W.slalom, W.stars]) op(l, 6, 8);
  vrij(0, 60); vrij(W.sA - 14, W.sB + 14); vrij(N - 14, N + 10);
  const uit = new Map(), v = new T.Vector3(), w = new T.Vector3(), m = new T.Matrix4(), mm = new T.Matrix4(), bol = new T.Sphere(), over = new Set(); for (const [, r] of V.riders) over.add(r.g || r.group || r);
  const punt = (o, x, y, z) => { const q = gang(x, y, z); if (!q || ok[q[0]]) return; const k = Math.floor(q[0] / 4) * 4, e = uit.get(k) || {}; e[o.id] = Math.max(e[o.id] || 0, q[1]); uit.set(k, e); };
  const loop = (o) => {
    if (!o.visible || over.has(o)) return;
    const mt = o.isMesh && (Array.isArray(o.material) ? o.material[0] : o.material);
    if (mt && !o.isSkinnedMesh && o.geometry.attributes.position && mt.visible !== false && !(mt.transparent && mt.depthWrite === false)) {
      const G = o.geometry, p = G.attributes.position, ix = G.index, tel = ix ? ix.count : p.count; if (!G.boundingSphere) G.computeBoundingSphere();
      for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) {
        if (o.isInstancedMesh) { o.getMatrixAt(i, m); mm.multiplyMatrices(o.matrixWorld, m); } else mm.copy(o.matrixWorld);
        bol.copy(G.boundingSphere).applyMatrix4(mm); if (!(bol.radius > 0.01)) continue;
        if (bol.radius < 30) { const R = bol.radius + 6; let dicht = false; for (let a = -R; a <= R && !dicht; a += CEL) for (let b = -R; b <= R && !dicht; b += CEL) dicht = rond(bol.center.x + a, bol.center.z + b).length > 0; if (!dicht) continue; }
        for (let t = 0; t < tel; t += 3) {
          v.fromBufferAttribute(p, ix ? ix.getX(t) : t).applyMatrix4(mm); if (!rond(v.x, v.z).length && bol.radius < 200) continue; punt(o, v.x, v.y, v.z);
          w.fromBufferAttribute(p, ix ? ix.getX(t + 1) : t + 1).applyMatrix4(mm); const L = v.distanceTo(w); if (L > 1.5 && L < 120) { const k = Math.ceil(L); for (let q = 1; q < k; q++) punt(o, v.x + (w.x - v.x) * q / k, v.y + (w.y - v.y) * q / k, v.z + (w.z - v.z) * q / k); }
        }
      }
    }
    for (const c of o.children) loop(c);
  };
  V.scene.updateMatrixWorld(true); loop(V.scene);
  const naam = (id) => { const o = V.scene.getObjectById(+id), c = Array.isArray(o.material) ? o.material[0] : o.material; return `${o.isInstancedMesh ? o.count + '× ' : ''}${o.geometry.attributes.position.count} punten ${c.color ? c.color.getHexString() : ''}${c.map ? ' beeld' : ''}${o.name ? ' ' + o.name : ''}`; };
  const rij = []; for (const [s, e] of [...uit].sort((a, b) => a[0] - b[0])) { const [id, d] = Object.entries(e).sort((a, b) => b[1] - a[1])[0], v0 = rij[rij.length - 1]; if (v0 && s - v0[1] <= 8 && v0[2] === id) { v0[1] = s; v0[3] = Math.max(v0[3], d); } else rij.push([s, s, id, d]); }
  return rij.map(([a, b, id, d]) => `${a}-${b + 4} m: ${naam(id)}, ${d.toFixed(1)} m diep`);
};

const root = process.env.ROOT || new URL('../../docs', import.meta.url).pathname, type = { html: 'text/html; charset=utf-8', webp: 'image/webp', png: 'image/png' };
const srv = createServer((q, s) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; const f = root + p; if (p.includes('..') || !existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', type[f.split('.').pop()] || 'model/gltf-binary'); s.end(readFileSync(f)); }).listen(0);
let b = null, p = null, mis = 0;
const nieuw = async () => { if (b) await b.close().catch(() => 0); b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const c = await b.newContext({ viewport: { width: 200, height: 300 }, locale: 'nl-BE' }); await c.route(/workers\.dev|supabase/, (r) => r.abort()); p = await c.newPage(); await p.goto(`http://localhost:${srv.address().port}/?p=boost&kw=1`, { timeout: 90000 }); await p.waitForFunction(() => window.__game && window.__game.view.quality().modellen !== 'laden', null, { timeout: 90000 }); await p.evaluate(() => window.__game.pauze(true)); };
await nieuw(); const nog = [...ids], tweede = new Set();
while (nog.length) {
  const [naam, id] = nog.shift();
  try { const goed = await p.evaluate(async (x) => { const ok = await window.__game.wissel(x); window.__game.pauze(true); return ok && window.__game.W.id === x; }, id); if (!goed) { mis++; console.log(naam, 'FOUT niet geladen'); continue; } const l = await p.evaluate(`(${kijk})(${DIEP})`); if (l.length) mis++; const g = process.env.LOG ? await p.evaluate(() => { const q = window.__game.view.scene.userData.weg; return q ? q.log : []; }) : []; console.log(naam, l.length ? 'IN DE WEG\n    ' + l.join('\n    ') : 'vrij', g.length ? '\n    opgeschoven: ' + g.map((q) => `${q[3]} punten op ${q[4]} (${q[5]}): ${q[0]} m diep, ${q[1]} m opzij${q[2] ? '' : ' WEG'}`).join(' · ') : ''); }
  catch (e) { if (tweede.has(id)) { mis++; console.log(naam, 'FOUT', e.message.split('\n')[0]); } else { tweede.add(id); nog.push([naam, id]); } await nieuw(); }   // een verloren beeld door de drukte: opnieuw openen en nog één keer
}
console.log(`${ids.length} pistes, ${mis} fout`); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
