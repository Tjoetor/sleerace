// Laadt elke virtuele versie van een piste zonder fouten? Een piste met een ander licht (goud, LICHT UIT!) of andere regels bouwt haar hele wereld opnieuw op,
// en één kleur die ontbreekt, is genoeg om op het startscherm te blijven hangen. Rijdt ook een stukje, met één beeld halverwege.
//   node test/laadt.mjs goud|nacht|<regel>|gewoon|laatst|exp [deel/van] [piste,piste]       bv. node test/laadt.mjs goud 1/2, of node test/laadt.mjs exp 1/1 kst
// Neemt docs/ (of ROOT=...): eerst bouwen.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const { PISTES } = await import('../src/beker.js'), { REGELS } = await import('../src/virtueel.js'), { LAATST_PISTES } = await import('../src/laatst.js'), { EXPEDITIES, expId } = await import('../src/expeditie.js');
const [, , soort = 'goud', deel = '1/1', welke = ''] = process.argv, [d, n] = deel.split('/').map(Number), regel = REGELS.find((r) => r.id === soort);
const alle = (soort === 'exp' ? (welke ? welke.split(',') : Object.keys(EXPEDITIES)).flatMap((e) => EXPEDITIES[e].ritten.map((q, i) => expId(e, i + 1))) : welke ? welke.split(',') : soort === 'laatst' ? Object.values(LAATST_PISTES) : PISTES.filter((p) => !regel || !(regel.niet || []).includes(p))).filter((_, i) => i % n === d - 1);
const ids = alle.map((p) => (soort === 'gewoon' || soort === 'exp' ? p : soort === 'goud' || soort === 'laatst' ? soort + p : 'd261224' + p + soort));
const root = process.env.ROOT || new URL('../docs', import.meta.url).pathname, type = { html: 'text/html; charset=utf-8', webp: 'image/webp', png: 'image/png' };
const srv = createServer((q, s) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; const f = root + p; if (p.includes('..') || !existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', type[f.split('.').pop()] || 'model/gltf-binary'); s.end(readFileSync(f)); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: 200, height: 300 }, locale: 'nl-BE' }); await c.route(/workers\.dev|supabase/, (r) => r.abort());
let fouten = [], mis = 0, p;
// een wereld die halverwege stopt, meldt zich enkel met 'wissel:' in de console, en wissel() geeft dan false
const nieuw = async () => { if (p) await p.close(); p = await c.newPage(); p.on('pageerror', (e) => fouten.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && m.text().startsWith('wissel:')) fouten.push(m.text().split('\n').slice(0, 3).join(' ')); }); await p.goto(`http://localhost:${srv.address().port}/?p=boost&kw=0`); await p.waitForFunction(() => window.__game && window.__game.view.quality().modellen !== 'laden', null, { timeout: 60000 }); };
await nieuw();
for (const id of ids) {
  fouten = []; let r = '';
  try { r = await p.evaluate(async (id) => { const g = window.__game, ok = await g.wissel(id); if (!ok || g.W.id !== id) return 'niet geladen (' + g.W.id + ')'; g.pauze(true); g.view.render(g.R, 1 / 30); const P = g.player; P.s = g.W.main.len * 0.45; P.prog = P.s; g.view.render(g.R, 1 / 30); g.pauze(false); return ''; }, id); } catch (e) { r = e.message.split('\n')[0]; }
  if (r || fouten.length) { mis++; console.log(id, 'FOUT', r, [...new Set(fouten)].join(' | ')); await nieuw(); }
}
console.log(`${soort} ${deel}: ${ids.length} pistes, ${mis} fout`); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
