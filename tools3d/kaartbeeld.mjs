// Kaartbeelden (22 dec): van elke piste een moment midden in de actie, zonder tellers. Voor de strook op het startscherm en de lijst bij SAMEN.
//   node build3d.mjs && node tools3d/kaartbeeld.mjs [piste,piste]     -> docs/assets/pistes/<piste>.webp (640 breed) en docs/assets/start/<piste>-k.webp (228 breed)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
// waar: [soort, nummer of meter, seconden rijden, om]: rail, veer (springveer), val, of s = meter vanaf het begin
// j = zoals s, met de achtervolger vlakbij en de gewone camera
// om = { ver, op, zij, gat, naar, duur }: de camera rijdt voor je uit en kijkt achterom, zo zie je wie je achternazit (zoveel meter ervoor, omhoog en opzij; de jager zoveel meter achter je; kijkpunt zo hoog; zoveel beelden rijden, want sommige jagers komen er pas na een tel bij). ver < 0 = achter je, gewoon vooruit; lucht: 1 = omhoog en kijkpunt tellen vanaf je slee, voor wie door de lucht vliegt
const WAAR = { boost: ['rail', 0, 1.5], flachau: ['rail', 0, 1.3], bob: ['s', 330, 0.8], dorp: ['s', 650, 0.6], ijsgrot: ['rail', 0, 1.2], nacht: ['rail', 0, 1.4], vlieg: ['val', 1, 1.2], duwgraat: ['rail', 0, 1.2], lawine: ['rail', 0, 1.4], muur: ['val', 0, 0.9],
  noord: ['rail', 0, 1.4], japan: ['s', 470, 0.6], vulkaan: ['rail', 0, 1.4], kerst: ['s', 30, 0.6], maan: ['rail', 0, 1.3], snoep: ['s', 345, 0.9], spook: ['s', 1562, 0.5],
  alm: ['s', 330, 0.4], varken: ['veer', 0, 0.6], schuur: ['s', 1770, 0.9], mais: ['s', 300, 0.5], tractor: ['rail', 0, 1.3], stier: ['s', 1160, 0.8],
  duin: ['s', 560, 0.9], cactus: ['s', 640, 0.6], piramide: ['s', 640, 0.8], canyon: ['s', 700, 0.6], oase: ['s', 560, 0.7], fata: ['s', 420, 0.6],
  achtbaan: ['rail', 0, 3.4], botsen: ['s', 240, 0.9], rad: ['s', 352, 0.5], water: ['s', 200, 0.9], paleis: ['s', 390, 0.4], kanon: ['s', 2290, 0.6],
  school: ['s', 296, 0.4], blazer: ['s', 140, 0.6], speel: ['s', 1500, 0.6], wolken: ['s', 1776, 0.6], pinguin: ['s', 1146, 0.3], schots: ['s', 1480, 0.6], mammoet: ['s', 350, 0.3], schans: ['s', 512, 1.1],
  kabel: ['rail', 0, 1.4], mijn: ['rail', 0, 1.2], stad: ['s', 1714, 0.5], viking: ['s', 1640, 0.6], himal: ['s', 566, 0.6],
  bsneeuw: ['s', 420, 0.4], bboer: ['s', 420, 0.4], btover: ['s', 420, 0.4], bijs: ['s', 420, 0.4], bwoestijn: ['s', 420, 0.4], bzwart: ['s', 420, 0.4], bkermis: ['s', 420, 0.4], bwereld: ['s', 420, 0.4], bdino: ['s', 420, 0.4],
  trex: ['s', 1862, 0.5], apen: ['s', 340, 0.6], liaan: ['s', 236, 1.3], langnek: ['s', 420, 0.5], piranha: ['s', 1586, 0.6], meteoor: ['s', 322, 0.45],
  mars: ['s', 372, 0.6], saturn: ['s', 372, 0.35], station: ['s', 520, 0.6], regen: ['s', 640, 0.8], ontvoer: ['s', 366, 0.45], gat: ['s', 1700, 0.8], bruimte: ['s', 420, 0.4],   // een baas rijdt vlak voor je
  spelen: ['s', 366, 0.4], regenb: ['s', 800, 1], flipper: ['s', 326, 0.6], safari: ['s', 740, 0.7], botten: ['s', 356, 0.5], wormgat: ['s', 214, 0.2],
  vuurwerk: ['s', 790, 3.6, { ver: -9, op: -1.5, zij: -3, gat: 20, naar: 6, duur: 24, lucht: 1 }],
  walvis: ['s', 706, 0.7, { ver: -8, op: 3, zij: -1.4, gat: 0, naar: 5.2, duur: 16 }], arend: ['s', 868, 2.2, { ver: 9, op: 0.5, zij: 3, gat: 0, naar: 2.4, duur: 30, lucht: 1 }], nessie: ['s', 1112, 0.6, { ver: -9, op: 3.4, zij: 0, gat: 0, naar: 5, duur: 16 }], moeras: ['s', 878, 0.36, { ver: -6, op: 2.1, zij: -0.6, gat: 0, naar: 1.8, duur: 4 }], fabriek: ['j', 1760, 1.3],
  husky: ['s', 420, 0.5, { ver: 11, op: 2.3, zij: 3.2, gat: 0, naar: 1.6, duur: 30 }], bijen: ['s', 1010, 0.5, { ver: 7, op: 1.6, zij: 1.8, gat: 22, naar: 3.4, duur: 60 }], kasteel: ['s', 640, 2.6, { ver: -9, op: 4.4, zij: -3, gat: 20, naar: -4.5, duur: 24, lucht: 1 }], trein: ['s', 1588, 0.5, { ver: -7, op: 2.6, zij: -1.6, gat: 8, naar: 2.4, duur: 60 }],
  kaas: ['s', 700, 0.5, { ver: 7, op: 1.5, zij: 1.8, gat: 24, naar: 3.4, duur: 24 }], stuwdam: ['s', 480, 0.5, { ver: 7, op: 2.2, zij: 1.8, gat: 14, naar: 2.6, duur: 24 }],
  fort: ['s', 150, 0.5, { ver: -10, op: 4.2, zij: 0, gat: 0, naar: 5.5, duur: 14 }], paard: ['s', 142, 0.4, { ver: 8.5, op: 1.7, zij: 1.5, gat: 0, naar: 2.5, duur: 14 }], keuken: ['s', 60, 0.4, { ver: -9, op: 4.2, zij: 0, gat: 0, naar: 4.6, duur: 16 }],
  ijspal: ['s', 112, 0.5, { ver: -9, op: 4.4, zij: 0, gat: 0, naar: 3.4, duur: 16 }], bazaar: ['s', 168, 0.45, { ver: -9, op: 2.6, zij: -1, gat: 0, naar: 2, duur: 20, lucht: 1 }],
  onweer: ['s', 20, 0.6, { ver: -8, op: 3.4, zij: 0, gat: 0, naar: 6, duur: 14 }], circus: ['s', 232, 0.4, { ver: -8, op: 3.2, zij: 0, gat: 0, naar: 4.4, duur: 14 }], parijs: ['s', 2526, 0.5, { ver: -9, op: 3.2, zij: 0, gat: 0, naar: 5, duur: 14 }],
  uitbar: ['s', 2560, 0.5, { ver: 8, op: 2.2, zij: 2, gat: 14, naar: 4, duur: 40 }], neon: ['s', 160, 0.5, { ver: -8, op: 3, zij: 0, gat: 0, naar: 4.6, duur: 14 }],
  slalom: ['s', 160, 0.7, { ver: -8, op: 3.2, zij: 0, gat: 0, naar: 5, duur: 14 }], molen: ['s', 425, 0.6, { ver: -8, op: 2.4, zij: 0, gat: 0, naar: 8, duur: 14 }], draak: ['s', 1760, 0.6, { ver: -9, op: 3.6, zij: 0, gat: 0, naar: 5, duur: 14 }], ijsbeer: ['s', 1672, 0.6, { ver: -8, op: 3, zij: 0, gat: 0, naar: 8, duur: 14 }], lamp: ['s', 2545, 1.4, { ver: -9, op: 2.4, zij: 0, gat: 0, naar: 1, duur: 14, lucht: 1 }],
  groeve: ['s', 168, 0.6, { ver: -8, op: 3, zij: 0, gat: 0, naar: 6, duur: 14 }], popcorn: ['s', 150, 0.6, { ver: -8, op: 3, zij: 0, gat: 0, naar: 6, duur: 14 }], china: ['s', 300, 0.4, { ver: 52, op: 2.6, zij: 2.4, gat: 0, naar: 3, duur: 50 }], spin: ['s', 2318, 0.4, { ver: 32, op: 4.2, zij: 5.5, gat: 6, naar: 3, duur: 85 }], komeet: ['s', 20, 0.6, { ver: -8, op: 3, zij: 0, gat: 0, naar: 6, duur: 14 }],
  breker: ['s', 690, 0.5, { ver: -7, op: 2.8, zij: 1.2, gat: 11, naar: 2.2, duur: 66 }], zandworm: ['s', 610, 0.5, { ver: 9, op: 1.8, zij: 2.2, gat: 18, naar: 4.6, duur: 100 }] };
const BAAS = { bsneeuw: 1, bboer: 1, btover: 1, bijs: 1, bwoestijn: 1, bzwart: 1, bkermis: 1, bwereld: 1, bdino: 1, bruimte: 1 };   // groot en dichtbij: het beeld iets hoger uitsnijden
// een andere plek uitproberen: UIT=/tmp/k node tools3d/kaartbeeld.mjs saturn=s:420:0.6 (of achterom: kaas=s:736:0.5:7:2.4:1.6:13:2.2)
const welke = process.argv[2] ? process.argv[2].split(',').map((x) => { const [id, w] = x.split('='); if (w) { const [q, n, t, ver, op, zij, gat, naar, duur, lucht] = w.split(':'); WAAR[id] = [q, +n, +t, ver ? { ver: +ver, op: +op, zij: +zij, gat: +gat, naar: +naar, duur: +duur || 24, lucht: +lucht || 0 } : null]; } return id; }) : Object.keys(WAAR), root = process.env.ROOT || new URL('../docs', import.meta.url).pathname, uit = process.env.UIT || root + '/assets';   // ROOT = een andere kopie van het spel, UIT = een andere map voor de beelden (om te proberen)
const type = { html: 'text/html; charset=utf-8', webp: 'image/webp', png: 'image/png' };
const srv = createServer((q, s) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; const f = root + p; if (p.includes('..') || !existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', type[f.split('.').pop()] || 'model/gltf-binary'); s.end(readFileSync(f)); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: 640, height: 450 }, deviceScaleFactor: 1, locale: 'nl-BE' }); await c.route(/workers\.dev|supabase/, (r) => r.abort());
const p = await c.newPage(); p.on('pageerror', (e) => console.log('FOUT', e.message));
await c.addInitScript(() => { for (const [k, v] of [['sleerace.uitleg', '1'], ['sleerace.coach', '{"n":5}'], ['sleerace.races', '9'], ['sleerace.gast', '1'], ['sleerace.openingen', '2'], ['sleerace.gereden', '{"boost":1}'], ['sleerace.bazen', '{"sneeuw":1,"boer":1,"tover":1,"ijs":1,"woestijn":1,"zwart":1,"kermis":1,"wereld":1,"dino":1,"ruimte":1}']]) localStorage.setItem(k, v); });
for (const id of welke) {
  await p.goto(`http://localhost:${srv.address().port}/?p=${id}&kw=1`);
  await p.waitForFunction(() => window.__game && !document.getElementById('splash') && window.__game.view.quality().modellen !== 'laden', null, { timeout: 60000 });
  await p.addStyleTag({ content: '#stage > *:not(#c), #splash { display:none !important; }' });
  await p.evaluate(async ([id, [soort, n, sec, om]]) => {
    const g = window.__game; document.getElementById('go').click(); await new Promise((k) => { const w = setInterval(() => { if (g.state !== 'menu' && !g.bouwt) { clearInterval(w); k(); } }, 50); });
    g.pauze(true); for (let i = 0; i < 130; i++) g.tick(1 / 30); g.setAuto(true, true);
    const r = g.player, W = g.W; let s = n, d = 0;
    if (soort === 'rail') { const q = W.rails[n]; s = q.s0 - 4; d = q.pts[0][0]; } else if (soort === 'veer') { const q = W.pads.filter((x) => x.soort === 'veer')[n]; s = q.s - 4; d = q.d; } else if (soort === 'val') s = W.vallen[n].s0 - 26;
    Object.assign(r, { mode: 'race', path: 0, s, d, h: 0, vh: 0, air: false, v: 31, vd: 0, inv: 0, rail: null, rol: 0, boost: 0, boosting: false, sliding: false, vuur: 0, lost: null });
    let k = 0; for (const x of g.R.racers) if (x !== r) { k++; Object.assign(x, { path: 0, mode: 'race', s: Math.max(20, s + (k < 4 ? 12 + k * 7 : -60 - k * 9)), d: (k % 3 - 1) * 2.5, v: 28, air: false, h: 0, rail: null }); }
    if (g.R.baas) { const B = g.R.baas; Object.assign(B.r, { s: s + 8, d: d + 1.4, v: 31 }); B.wacht = 99; B.truc = null; B.spul.length = 0; B.boos = 9; }
    g.view.resetCamera(); const t = Math.round(sec * 60), jz = soort === 'j' ? (W.avalanches || []).findIndex((z) => z.path === 0 && s >= z.s0 && s < z.s1) : -1; for (let i = 0; i < t; i++) { if (jz >= 0) { r.avI = jz; r.av = r.s - 5; } g.tick(1 / 60); g.view.render(g.R, 1 / 60, i < t - 1); }
    if (om) {   // achterom: twee sleeën naast je (of voor je, als je vooruit kijkt), de jager vlakbij, en de camera voor je uit
      const P = W.main, A = {}, B = {}, C = {}, dicht = g.R.racers.filter((x) => x !== r).slice(0, 2), zone = (W.avalanches || []).findIndex((z) => z.path === 0 && r.s > z.s0 && r.s < z.s1); if (zone >= 0) { r.avI = zone; r.av = r.s - om.gat; }
      for (let i = 0, N = om.duur || 24; i < N; i++) {
        g.tick(1 / 60); if (r.av != null) r.av = r.s - om.gat; dicht.forEach((x, k) => Object.assign(x, { path: 0, mode: 'race', s: r.s + (om.ver > 0 ? -2.5 - k * 3.5 : 12 + k * 9), d: r.d + (k ? -2.6 : 2.7) * (om.zij > 0 ? 1 : -1), v: r.v, air: false, h: 0, rail: null, av: null }));
        P.at(r.s + om.ver, A); P.at(r.s + (om.ver > 0 ? -9 : 16), B); const dA = r.d + om.zij, dB = r.d * 0.6;
        P.at(r.s, C); const los = r.wy ?? C.y + (r.h || 0), yA = om.lucht ? los : A.y, yB = om.lucht ? los : B.y; g.view.camOver([A.x + Math.cos(A.th) * dA, yA + om.op, A.z + Math.sin(A.th) * dA, B.x + Math.cos(B.th) * dB, yB + om.naar, B.z + Math.sin(B.th) * dB]); g.view.render(g.R, 1 / 60, i < N - 1);
      }   // de camera blijft zo staan: het spel tekent door tot de foto genomen is
    }
  }, [id, WAAR[id]]);
  await p.waitForTimeout(80); const png = await p.screenshot({ type: 'png' });
  await p.evaluate(() => window.__game.pauze(false));
  const r = spawnSync('python3', ['-c', `import sys,io
from PIL import Image
a=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGB")
y=int(sys.argv[3]); a.crop((0,y,640,y+308)).save(sys.argv[1],quality=74,method=6)
a.crop((60,y//2,573,y//2+360)).resize((228,160),Image.LANCZOS).save(sys.argv[2],quality=72,method=6)`, `${uit}/pistes/${id}.webp`, `${uit}/start/${id}-k.webp`, id in BAAS ? '12' : '86'], { input: png });
  if (r.status) throw new Error(String(r.stderr)); console.log(id);
}
await b.close(); srv.close();
