// De kaartjes van de tricks (Mijn sleeër > TRICKS): je sleeër midden in de trick, met een gele pijl die zegt hoe hij draait.
//   node tools3d/trucs.mjs [id,id] [blad.png]   -> docs/assets/trucs/<id>.webp, en een blad met alles om na te kijken
// De slee komt uit het spel zelf (preview.js, foto), dus een trick ziet er hier uit zoals in de race.
import { createServer } from 'node:http'; import { readFile, writeFile } from 'node:fs/promises'; import { extname } from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL('../docs', import.meta.url).pathname, uit = root + '/assets/trucs/', mime = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png' };
// per trick: moment u, waar je staat (hoek in halve toeren, 1 = recht van voren), hoe hoog, hoe ver, en de pijl: [soort, x, y, rx, ry, van, tot, 1 = helemaal vooraan] in graden op een vlak van 100
const FOTO = {
  tol: [0.32, 1.3, 0.34, 1.32, [50, 66, 40, 15, 205, -25]], salto: [0.36, 1.46, 0.1, 1.5, [50, 51, 43, 43, 195, 385]], schroef: [0.31, 1.12, 0.12, 1.46, [50, 50, 42, 42, -30, 160]], kickflip: [0.33, 1.27, 0.12, 1.62, [27, 74, 8, 19, -130, 110, 1]],
  dubbel: [0.42, 1.3, 0.34, 1.36, [50, 60, 40, 14, 205, -25], [50, 78, 34, 12, 205, -25]], achter: [0.4, 1.46, 0.1, 1.5, [50, 51, 43, 43, -15, -205]], joepie: [0.45, 1.2, 0.1, 1.5], kurk: [0.27, 1.2, 0.2, 1.46, [50, 58, 42, 26, 205, -25]],
  keer: [0.45, 1.16, 0.2, 1.38, [50, 74, 40, 14, 190, 20]], piro: [0.42, 1.25, 0.2, 1.55, [50, 34, 34, 12, 205, -25]], dsalto: [0.58, 1.46, 0.1, 1.5, [50, 51, 44, 44, 195, 385], [50, 51, 34, 34, 195, 385]], frisbee: [0.36, 1.25, 0.24, 1.6, [50, 74, 41, 14, 205, -25]],
  dschroef: [0.42, 1.12, 0.12, 1.46, [50, 50, 44, 44, -30, 160], [50, 50, 34, 34, -30, 160]], held: [0.5, 1.36, 0.16, 1.62], wervel: [0.62, 1.1, 0.2, 1.7, [50, 34, 42, 14, 205, -25], [50, 76, 42, 14, 205, -25]],
};
const wil = process.argv[2] ? process.argv[2].split(',') : Object.keys(FOTO), blad = process.argv[3];
const srv = createServer(async (q, a) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; try { const d = await readFile(root + p); a.setHeader('Content-Type', mime[extname(p)] || 'application/octet-stream'); a.end(d); } catch (e) { a.statusCode = 404; a.end(); } });
await new Promise((k) => srv.listen(0, k));
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 400, height: 700 } }); p.on('pageerror', (e) => console.log('FOUT', e.message));
await p.addInitScript(() => { localStorage.setItem('sleerace.naam', 'Lotte'); localStorage.setItem('sleerace.uitleg', '1'); localStorage.setItem('sleerace.gereden', '{"boost":1}'); });
await p.goto(`http://localhost:${srv.address().port}/?kw=1&account=nep`); await p.waitForFunction(() => window.__game && !document.getElementById('splash'), null, { timeout: 60000 });
await p.evaluate(() => { document.getElementById('meChip').click(); return new Promise((k) => setTimeout(k, 300)); }); await p.waitForFunction(() => window.__game.prev, null, { timeout: 20000 }); await p.evaluate(() => window.__game.prev.ready);
for (const id of wil) {
  const [u, hoek, hoog, ver, ...pijlen] = FOTO[id], url = await p.evaluate(async ([id, o, u, pijlen]) => {
    const src = window.__game.prev.foto(id, u, o), im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 320; const g = c.getContext('2d'), K = 3.2;
    // de pijl: de achterkant van de ring ligt achter de slee, de voorkant ervoor
    const pijl = ([x, y, rx, ry, van, tot], voor) => {
      const R = (d) => d * Math.PI / 180, plat = ry < rx * 0.7, P = (d) => [(x + Math.cos(R(d)) * rx) * K, (y + Math.sin(R(d)) * ry) * K], n = 40, l = []; for (let i = 0; i <= n; i++) { const d = van + (tot - van) * i / n; l.push([...P(d), d]); }
      const achter = (d) => plat && Math.sin(R(d)) < -0.05, teken = (w, kl) => { g.strokeStyle = kl; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; let open = false; g.beginPath(); for (const [a, b, d] of l.slice(0, -4)) { if (achter(d) === !voor || !plat) { if (open) g.lineTo(a, b); else { g.moveTo(a, b); open = true; } } else open = false; } g.stroke(); };
      const [ex, ey] = l[n], [vx, vy] = l[n - 4], a = Math.atan2(ey - vy, ex - vx), kop = (r, kl) => { g.fillStyle = g.strokeStyle = kl; g.lineWidth = r; g.lineJoin = 'round'; g.beginPath(); const T = 34; g.moveTo(ex + Math.cos(a) * 6, ey + Math.sin(a) * 6); g.lineTo(ex + Math.cos(a + 2.45) * T, ey + Math.sin(a + 2.45) * T); g.lineTo(ex + Math.cos(a - 2.45) * T, ey + Math.sin(a - 2.45) * T); g.closePath(); g.fill(); if (r) g.stroke(); };
      teken(24, '#16284d'); if (voor) kop(12, '#16284d'); teken(13, '#ffc928'); if (voor) kop(0, '#ffc928');
    };
    for (const q of pijlen) if (q[3] < q[2] * 0.7) pijl(q, false); else if (!q[6]) pijl(q, true);
    g.drawImage(im, 0, 0, 320, 320); for (const q of pijlen) if (q[3] < q[2] * 0.7 || q[6]) pijl(q, true);
    return c.toDataURL('image/webp', 0.88);
  }, [id, { px: 640, hoek, hoog, ver }, u, pijlen]);
  await writeFile(uit + id + '.webp', Buffer.from(url.split(',')[1], 'base64'));
}
if (blad) {
  const ids = Object.keys(FOTO); await p.setViewportSize({ width: 1000, height: Math.ceil(ids.length / 5) * 230 });
  await p.setContent(`<body style="margin:0;background:#4a3aa0;display:grid;grid-template-columns:repeat(5,200px);font:700 16px sans-serif;color:#fff;text-align:center">${ids.map((i) => `<div><img width=190 src="http://localhost:${srv.address().port}/assets/trucs/${i}.webp"><br>${i}</div>`).join('')}`); await p.waitForTimeout(700); await p.screenshot({ path: blad });
}
await b.close(); srv.close(); console.log(wil.length + ' kaartjes');
