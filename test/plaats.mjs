// Jouw plaats in de wereld met de echte server-code, zonder beeld (24 dec): 400 rijders op één piste.
//   Je echte plaats, ook voorbij de vijftigste; wie er voorbijkwam (de nieuwe die het dichtst bij je zit); geen nieuws als je ver onderaan staat, behalve een vriend;
//   een rit die nooit op de server raakte, gaat alsnog mee; alles wissen; en dezelfde vragen aan een server die dit nog niet kent.
//   node test/plaats.mjs      (±5 s; sleddor-dev staat naast deze map, met `node build.mjs` gedraaid; anders WORKER=<map>)
import { spawn } from 'node:child_process';
import http from 'node:http';
const opslag = {}; globalThis.localStorage = { getItem: (k) => (k in opslag ? opslag[k] : null), setItem: (k, v) => { opslag[k] = String(v); }, removeItem: (k) => { delete opslag[k]; } };
const { createWereld } = await import('../src/wereld.js');
const worker = process.env.WORKER || new URL('../../sleddor-dev', import.meta.url).pathname, WP = 9100 + (process.pid % 90), K = 'eplaats.3000', IK = 'a'.repeat(20);
const api = spawn(process.execPath, [worker + '/tests/local.mjs', String(WP)], { stdio: ['ignore', 'pipe', 'ignore'] }); await new Promise((ok) => api.stdout.once('data', ok)); process.on('exit', () => api.kill());
// een server van vroeger: kent /2/... niet, en geeft enkel de snelste vijftig
const oud = http.createServer(async (q, s) => { if (/\/sbord\/2\//.test(q.url)) { s.writeHead(404); return s.end('{}'); } let b = ''; for await (const c of q) b += c; const r = await fetch(`http://localhost:${WP}${q.url}`, { method: q.method, headers: { 'Content-Type': q.headers['content-type'] || 'text/plain' }, body: b || undefined }); s.writeHead(r.status, { 'Content-Type': 'application/json' }); s.end(await r.text()); }).listen(0);
let fout = 0; const ok = (v, wat) => { console.log(v ? 'ok   ' : 'FOUT ', wat); if (!v) fout++; };
const rit = (t) => { const n = Math.round(t * 10), S = Array(n).fill(Math.floor(300000 / n)); let rest = 300000 - S[0] * n; for (let i = 0; rest > 0; i++, rest--) S[i % n]++; return { v: 1, k: K, t, n, S, D: Array(n).fill(0), H: [0, -(n - 1)], F: [0, -(n - 1)] }; };
const basis = `http://localhost:${WP}/api/sbord/`, dev = (i) => (i + 1).toString(16).padStart(20, '0');
const zet = async (i, t, naam = 'Dolle Das', p = 'alm') => { const r = await fetch(basis + '2/rit', { method: 'POST', headers: { 'cf-connecting-ip': '10.2.' + (i >> 7) + '.' + p.length }, body: JSON.stringify({ p, dev: dev(i), naam, t, g: rit(t) }) }); if (!r.ok) throw new Error(await r.text()); return r.json(); };
for (let i = 0; i < 400; i += 20) await Promise.all(Array.from({ length: 20 }, (_, j) => zet(i + j, 80 + (i + j) * 0.1)));   // rijder i rijdt 80 + i/10 s

const best = {}, nieuw = (api = basis, d = IK) => createWereld({ api, dev: d, mag: () => true, naam: () => 'Vlugge Vos 21', eigen: (p) => best[p] || null });
let W = nieuw(), u = await W.stuur('alm', best.alm = rit(94.95));
ok(u.naar === 151 && u.n === 401 && u.van === 0 && u.boven[2] === 94900 && u.onder[2] === 95000 && u.top[2] === 80000, `plaats ${u.naar} van ${u.n}, 0,05 s achter de volgende`);
ok(W.plaats('alm').r === 151 && W.plaats('alm').onder[2] === 95000, 'dat blijft onthouden');
u = await W.stuur('alm', best.alm = rit(85.45)); ok(u.van === 151 && u.naar === 56 && u.n === 401, `sneller: van ${u.van} naar ${u.naar}`);
let l = await W.bord('alm', K); ok(l.length === 50 && !l.some((x) => x.dev === IK) && W.plaats('alm').r === 56, 'de lijst toont de eerste vijftig, en je eigen plaats is bekend');
// iemand komt voorbij: eentje ver boven je, en eentje vlak voor je. Je krijgt de naam van wie het dichtst zit
await zet(500, 80.55, 'Gouden Aap 3'); await zet(501, 85.42, 'Koene Koe 7'); const later = () => { const s = JSON.parse(opslag['sleerace.wereld']); s.t = 0; for (const p in s.p) s.p[p].at = 0; opslag['sleerace.wereld'] = JSON.stringify(s); return nieuw(); };
W = later(); ok(await W.ronde(['alm', 'mais']) === true, 'bij het openen kijkt het spel na of er iets veranderde'); let n = W.nieuws(); ok(n.length === 1 && n[0].naam === 'Koene Koe 7' && n[0].van === 56 && n[0].naar === 58, `nieuws: ${n[0] && n[0].naam}, van ${n[0] && n[0].van} naar ${n[0] && n[0].naar}`);
ok(await W.ronde(['alm']) === false, 'niet nog eens binnen de drie minuten'); u = await W.stuur('alm', best.alm = rit(85.35)); ok(u.terug === 'Koene Koe 7' && !W.nieuws().length && u.naar === 56, 'teruggepakt: het nieuws is weg');
// ver onderaan is het geen nieuws, behalve als het een vriend is
const X = 'b'.repeat(20); const eigenX = {}; const Y = () => createWereld({ api: basis, dev: X, mag: () => true, naam: () => 'Turbo Slak', eigen: (p) => eigenX[p] || null }); delete opslag['sleerace.wereld']; let V = Y(); u = await V.stuur('alm', eigenX.alm = rit(115.05)); ok(u.naar > 300, 'iemand anders staat op plaats ' + u.naar);
const vers = (maak) => { const s = JSON.parse(opslag['sleerace.wereld']); s.t = 0; for (const p in s.p) s.p[p].at = 0; opslag['sleerace.wereld'] = JSON.stringify(s); return maak(); };
await zet(502, 115.02, 'Malle Mol 9'); V = vers(Y); ok(await V.ronde(['alm']) === true && !V.nieuws().length, 'zo ver onderaan gaat er altijd wel iemand voorbij: geen nieuws, wel je nieuwe plaats ' + V.plaats('alm').r);
await zet(503, 115.03, 'Coole Kip 4'); const pub = (await (await fetch(basis + 'alm?k=' + K)).json()).length && V.haal && (await V.haal('alm', K, 0)).boven; ok(pub[1] === 'Coole Kip 4', 'net voor hem zit nu ' + pub[1]);
opslag['sleerace.wie'] = JSON.stringify({ [pub[0]]: 'Lars' }); await zet(504, 115.04, 'Zotte Das'); V = vers(Y); await V.ronde(['alm']); ok(!V.nieuws().length, 'nog altijd geen nieuws van een onbekende');
await zet(505, 119, 'Rappe Uil 2'); const uil = (await V.haal('alm', K, 0)).onder; await zet(505, 115.045, 'Rappe Uil 2'); let s = JSON.parse(opslag['sleerace.wereld']); ok(uil && s.p.alm, 'een vriend rijdt sneller');
{ const r = (await (await fetch(basis + '2/stand', { method: 'POST', body: JSON.stringify({ dev: X, l: [['alm', K]] }) })).json())[0].boven.dev; opslag['sleerace.wie'] = JSON.stringify({ [r]: 'Mila' }); } V = vers(Y); await V.ronde(['alm']); n = V.nieuws(); ok(n.length === 1 && n[0].naam === 'Rappe Uil 2', 'een vriend die voorbijkomt is altijd nieuws');
// een rit die nooit op de server raakte
delete opslag['sleerace.wereld']; W = nieuw(); best.mais = rit(88); ok(await W.ronde(['alm', 'mais']) && W.plaats('mais').r === 1 && W.plaats('alm').r === 56, 'een rit van toen er geen internet was, gaat alsnog mee');
u = await W.uitslag('alm', K); ok(u.rijen.length === 50 && u.r === 56 && u.n === 408 && !u.meer && u.ms === 85350, `de uitslag van een dag: ${u.r}e van ${u.n}`);
// alles wissen: weg van de server, en de oude ritten komen niet terug; een nieuwe wel
ok(await W.wis([['alm', 85.35], ['mais', 88]]) === true && !W.plaats('alm'), 'alles gewist'); ok((await (await fetch(basis + 'mais?k=' + K)).json()).length === 0, 'ook op de server');
W = vers(() => nieuw(basis, 'c'.repeat(20))); await W.ronde(['alm', 'mais']); ok((await (await fetch(basis + 'mais?k=' + K)).json()).length === 0 && !W.plaats('alm'), 'de oude ritten komen niet vanzelf terug'); u = await W.stuur('mais', best.mais = rit(87)); ok(u.naar === 1, 'wat je daarna rijdt, telt weer');
// ---- een oude server
delete opslag['sleerace.wereld']; best.alm = rit(81.05); best.mais = rit(87); let O = nieuw(`http://localhost:${oud.address().port}/api/sbord/`, 'd'.repeat(20)); u = await O.stuur('alm', best.alm); ok(u.naar > 5 && u.naar < 20 && u.n === 50, 'oude server: plaats ' + u.naar + ', en er zijn er minstens ' + u.n);
l = await O.bord('alm', K); ok(l.length === 50 && l.some((x) => x.dev === 'd'.repeat(20)), 'oude server: de lijst'); await zet(506, 81.02, 'Wilde Wolf 5'); O = vers(() => nieuw(`http://localhost:${oud.address().port}/api/sbord/`, 'd'.repeat(20))); await O.ronde(['alm']); ok(O.nieuws().length === 1 && O.nieuws()[0].naam === 'Wilde Wolf 5', 'oude server: ook daar zie je wie er voorbijkwam');
u = await O.uitslag('alm', K); ok(u.meer && u.n === 50 && u.r > 5, 'oude server: de uitslag van een dag'); ok(await O.wis() === false, 'oude server: wissen kan daar nog niet');
console.log(fout ? `${fout} FOUTEN` : 'alles ok'); oud.close(); process.exit(fout ? 1 : 0);
