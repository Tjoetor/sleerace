// Online verloop met twee tabbladen via ?lokaal=1 (BroadcastChannel in plaats van de server):
// lobby, starterrol, gezamenlijke start, elkaars slee zien rijden, en remmen met twee voeten die niet precies gelijk landen.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
const html = readFileSync(process.cwd() + '/dist/index.html');
const srv = createServer((q, s) => { s.setHeader('content-type', 'text/html; charset=utf-8'); s.end(html); }).listen(0);
// node test/online.mjs 150  = dezelfde test met 150 ms vertraging tussen de tabbladen
// node test/online.mjs echt = dezelfde test over het echte netwerk: via de kamers op Cloudflare, in een eigen testkamer (niet de gezinskamer)
const REAL = process.argv[2] === 'echt', LAG = REAL ? 400 : Number(process.argv[2]) || 0;
const url = `http://localhost:${srv.address().port}/?k=` + (REAL ? 'TEST' + Math.random().toString(36).slice(2, 10).toUpperCase() : 'TEST&lokaal=1' + (LAG ? '&vertraging=' + LAG : ''));
if (REAL) console.log('over het echte netwerk'); else if (LAG) console.log(`met ${LAG} ms vertraging`);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', ...(REAL && process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const ctx = await browser.newContext({ viewport: { width: 900, height: 560 } });
await ctx.addInitScript(() => { try { localStorage.setItem('sleerace.uitleg', '1'); } catch (e) {} });   // uitleg al gezien: het welkomvenster dekt anders de knoppen af
// Een tabblad op de achtergrond krijgt geen animatieframes; in de test laten we beide tabbladen op een klok lopen.
await ctx.addInitScript(() => {
  window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 16);
  // alle meldingen bijhouden: een melding kan binnen één beeld door de volgende vervangen worden
  window.__ban = []; addEventListener('DOMContentLoaded', () => new MutationObserver(() => window.__ban.push(document.getElementById('banner').textContent)).observe(document.getElementById('banner'), { childList: true, characterData: true, subtree: true }));
});
const errs = [], fails = [];
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FOUT ') + t); if (!c) fails.push(t); };
const open = async (name) => { const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(name + ': ' + e.message)); await p.goto(url); await p.fill('#nameIn', name); await p.dispatchEvent('#nameIn', 'change'); return p; };
const A = await open('Anna'), B = await open('Bas');
await A.waitForTimeout(2600);
if (REAL) { for (const [p, n] of [[A, 'Bas'], [B, 'Anna']]) await p.waitForFunction((n) => document.getElementById('who').textContent.includes(n), n, { timeout: 20000 }).catch(() => {}); console.log('verbinding: ' + await A.evaluate(() => document.getElementById('netTxt').textContent)); }
const txt = (p, id) => p.evaluate((id) => document.getElementById(id).textContent, id);
ok((await txt(A, 'who')).includes('Bas') && (await txt(B, 'who')).includes('Anna'), 'lobby: beide zien elkaars naam — ' + await txt(A, 'who'));
await A.click('#go'); await A.waitForTimeout(2600);
if (REAL) await B.waitForFunction(() => document.getElementById('go').classList.contains('hide'), null, { timeout: 15000 }).catch(() => {});
ok((await txt(A, 'go')) === 'START' && await B.evaluate(() => document.getElementById('go').classList.contains('hide')), 'starterrol: Anna kan starten, Bas wacht — ' + await txt(B, 'roomTxt'));
await A.click('#go'); await A.waitForTimeout(400 + LAG);
ok(await A.evaluate(() => window.__game.state) === 'count' && await B.evaluate(() => window.__game.state) === 'count', 'gezamenlijke start: beide tellen af');
// remuitleg: staat er tijdens het aftellen, en is weg zodra de race start
const tipOn = (p) => p.evaluate(() => !document.getElementById('tip').classList.contains('hide'));
const tipCount = await tipOn(A) && await tipOn(B);
for (const p of [A, B]) await p.waitForFunction(() => window.__game.state === 'race', null, { timeout: 30000 }).catch(() => {});
await A.waitForTimeout(150);
ok(tipCount && !(await tipOn(A)) && !(await tipOn(B)), 'remuitleg staat er tijdens het aftellen en is weg bij de start');
// software-render is traag: wacht tot beide echt een stuk gereden hebben
for (const p of [A, B]) await p.waitForFunction(() => window.__game.player.s > 80, null, { timeout: 60000 });
await A.waitForTimeout(500);
const see = (p) => p.evaluate(() => { const g = window.__game, r = [...g.remotes.values()][0]; return { me: +g.player.s.toFixed(0), other: r ? +r.s.toFixed(0) : null, mode: r && r.mode, n: g.R.racers.length }; });
const a = await see(A), b = await see(B);
ok(a.other > 40 && b.other > 40 && Math.abs(a.other - b.me) < 25 && Math.abs(b.other - a.me) < 25, `elkaar zien rijden: Anna ${JSON.stringify(a)}, Bas ${JSON.stringify(b)}`);
// Computer-sleeën: Anna is de starter en stuurt er 10 (12 min twee mensen); Bas ziet dezelfde sleeën op dezelfde plek.
const botsOf = (p) => p.evaluate(() => { const g = window.__game; return { veld: g.R.racers.length, bots: g.bots.length, eigen: g.bots.filter((b) => !b.remote).length, s: g.bots.map((b) => Math.round(b.s)), rang: g.player.rank, letters: [...document.querySelectorAll('#map text')].length, bolletjes: document.querySelectorAll('#map g > g').length }; });
const ba = await botsOf(A), bb = await botsOf(B);
const worst = Math.max(...ba.s.map((v, i) => Math.abs(v - bb.s[i])));
ok(ba.veld === 12 && bb.veld === 12 && ba.eigen === 10 && bb.eigen === 0 && bb.bots === 10, `veld aangevuld tot 12: Anna stuurt ${ba.eigen} computer-sleeën, Bas ziet er ${bb.bots} (zelf ${bb.eigen})`);
ok(Math.max(...bb.s) > 60 && worst < 30, `computer-sleeën rijden bij Bas mee: grootste verschil met Anna ${worst} m; posities bij Bas ${bb.s.join(' ')}`);
ok(ba.letters === 1 && bb.letters === 1 && ba.bolletjes === 12 && bb.bolletjes === 12, `kaartje: 12 bolletjes, alleen de andere mens krijgt een letter (Anna ${ba.bolletjes}/${ba.letters}, Bas ${bb.bolletjes}/${bb.letters})`);
await A.evaluate(() => { for (const b of window.__game.bots) { b.path = 0; b.s = 120; b.mode = 'race'; } });   // weg van Anna voor de remproef hieronder
// Remmen op een recht stuk met de rechtervoet 80 ms na de linker: Anna mag amper opzij gaan, en Bas moet haar zien remmen.
await A.evaluate(() => { const p = window.__game.player; p.s = 700; p.d = 0; p.vd = 0; p.v = 22; p.mode = 'race'; });
await A.bringToFront(); await A.waitForTimeout(150);
// Anna eerst op een recht, vlak stuk zetten: zonder sturen ligt ze op dit moment soms al in een crash of hangt ze in de lucht (over het echte
// netwerk duurt het wachten langer), en dan remt ze niet.
await A.evaluate(() => { Object.assign(window.__game.player, { path: 0, s: 1884, d: 0, v: 15, vd: 0, h: 0, vh: 0, air: false, mode: 'race', inv: 0, wob: 0, brakeE: 1, brakeLock: false, av: null, avDone: true }); });
const d0 = await A.evaluate(() => window.__game.player.d);
await A.keyboard.down('ArrowLeft'); await A.waitForTimeout(80); await A.keyboard.down('ArrowRight');
// wachten tot het spel de tweede voet gezien heeft (onder zware belasting duurt één beeld soms langer dan de 350 ms die hier vroeger stond)
await A.waitForFunction(() => window.__game.player.braking, null, { timeout: 3000 }).catch(() => {}); await A.waitForTimeout(150);
const mid = await A.evaluate(() => { const p = window.__game.player; return { d: p.d, braking: p.braking }; });
const seen = await B.waitForFunction(() => [...window.__game.remotes.values()][0].braking === true, null, { timeout: 3000 }).then(() => true, () => false);
await A.keyboard.up('ArrowLeft'); await A.keyboard.up('ArrowRight');
ok(mid.braking && Math.abs(mid.d - d0) < 0.35, `remmen met 80 ms tussen de voeten: ${Math.abs(mid.d - d0).toFixed(2)} m opzij`);
ok(seen === true, 'Bas ziet Anna remmen');
// Crash in de shortcut: Anna komt terug vóór de splitsing, en Bas ziet haar daar ook.
await A.evaluate(() => { const p = window.__game.player; Object.assign(p, { path: 1, s: 80, d: 0, v: 10, mode: 'crash', crashT: 1.9, crashCause: 'boom', crashShort: true }); });
await A.waitForFunction(() => window.__game.player.mode === 'race', null, { timeout: 20000 }); await A.waitForTimeout(700);
const back = await A.evaluate(() => { const g = window.__game, p = g.player; return { path: p.path, voorSplitsing: +(g.W.sA - p.s).toFixed(0), tekst: document.getElementById('banner').textContent }; });
await B.waitForFunction(() => [...window.__game.remotes.values()][0].path === 0, null, { timeout: 3000 }).catch(() => {});
const backSeen = await B.evaluate(() => { const g = window.__game, r = [...g.remotes.values()][0]; return { path: r.path, voorSplitsing: +(g.W.sA - r.s).toFixed(0) }; });
ok(back.path === 0 && back.voorSplitsing > 0 && back.voorSplitsing <= 45, 'crash in de shortcut zet Anna terug: ' + JSON.stringify(back));
ok(backSeen.path === 0 && Math.abs(backSeen.voorSplitsing - back.voorSplitsing) < 30, 'Bas ziet Anna terug voor de splitsing: ' + JSON.stringify(backSeen));
// Schild: Anna zet een schild aan, Bas ziet het rond haar slee.
await A.evaluate(() => { const g = window.__game; g.player.item = 'schild'; g.fire(); });
await B.waitForFunction(() => [...window.__game.remotes.values()][0].shield === true, null, { timeout: 4000 }).catch(() => {});
ok(await A.evaluate(() => window.__game.player.shield === true && window.__game.player.item === null) && await B.evaluate(() => [...window.__game.remotes.values()][0].shield === true), 'schild: Anna heeft het aan en Bas ziet het');
// ---- Sneeuwballen online: het toestel van wie geraakt wordt beslist (zoals in Mario Kart).
// Recht stuk voor en op de tweede kam (1876–1980 m): geen schans, bocht of splitsing in de buurt. De computer-sleeën van Anna gaan uit de weg, zodat ze geen bal onderscheppen.
// De software-render is zo traag dat de twee tabbladen elk op een ander tempo lopen. Voor deze proeven tekenen we de 3D-scène niet:
// dan loopt het spel op beide op echte snelheid en blijft de afstand tussen de sleeën voorspelbaar.
for (const p of [A, B]) await p.evaluate(() => { window.__game.view.render = () => {}; });
const put = (p, o) => p.evaluate((o) => {
  const g = window.__game;
  Object.assign(g.player, { path: 0, s: o.s, d: o.d, v: 22, vd: 0, h: 0, vh: 0, air: false, mode: 'race', inv: 0, wob: 0, shield: !!o.shield, item: null, ice: 0, star: 0, storm: 0,
    av: null, avDone: true, rocks: [] });   // geen lawine op de piste tijdens deze proeven: de zone begint 12 m voorbij dit stuk, en over het echte netwerk rijden de sleeën er tijdens het wachten in
  for (const b of g.bots) if (!b.remote) Object.assign(b, { path: 0, s: 120, mode: 'race', item: null });
  for (const b of g.R.boxes) b.cd = 99;   // geen itemblokken tijdens deze proeven
  g.R.balls.length = 0; window.__ban.length = 0;
}, o);
const sawBall = (p) => p.waitForFunction(() => window.__game.R.balls.some((b) => b.cr), null, { timeout: 5000 }).then(() => true, () => false);
const throwBall = (p) => p.evaluate(() => { const g = window.__game; g.player.item = 'bal'; g.fire(); });
const waitFor = (p, f, ms = 10000) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
const st = (p) => p.evaluate(() => { const g = window.__game, q = g.player, r = [...g.remotes.values()][0]; return { wob: +q.wob.toFixed(2), schild: q.shield, tekst: window.__ban.join(' '), ballen: g.R.balls.length, anderWob: +r.wob.toFixed(2), gat: +(q.s - r.s).toFixed(1) }; });
// 1. Anna gooit recht op Bas: het toestel van Bas beslist "raak", Anna krijgt RAAK! pas na zijn bevestiging.
await put(B, { s: 1890, d: 0 }); await put(A, { s: 1878, d: 0 }); await A.waitForTimeout(350);
await B.evaluate(() => { window.__ballT = 0; const iv = setInterval(() => { if (window.__game.R.balls.some((b) => b.cr)) { window.__ballT = Date.now(); clearInterval(iv); } }, 2); });
let saw = sawBall(B); const t0 = await A.evaluate(() => { const g = window.__game; g.player.item = 'bal'; g.fire(); return Date.now(); });
let hitB = await waitFor(B, () => window.__game.player.wob > 0), okA = await waitFor(A, () => window.__ban.includes('RAAK!'));
let seenA = await waitFor(A, () => [...window.__game.remotes.values()][0].wob > 0), sa = await st(A), sb = await st(B);
console.log(`     bal onderweg van Anna naar Bas: ${await B.evaluate(() => window.__ballT) - t0} ms`);
ok(await saw && hitB && sb.tekst.includes('GERAAKT!'), `sneeuwbal van Anna vliegt bij Bas en raakt hem op zijn eigen toestel: ${JSON.stringify(sb)}`);
ok(okA && seenA && sa.ballen === 0 && sb.ballen === 0, `Anna krijgt RAAK! na de bevestiging van Bas, ziet hem wiebelen, bal weg op beide: ${JSON.stringify(sa)}`);
// 2. Bas rijdt 4 m opzij: geen treffer, en Anna krijgt geen RAAK!
await put(B, { s: 1890, d: 4 }); await put(A, { s: 1878, d: 0 }); await A.waitForTimeout(350);
saw = sawBall(B); await throwBall(A); await A.waitForTimeout(1500); sa = await st(A); sb = await st(B);
ok(await saw && sb.wob === 0 && !sb.tekst.includes('GERAAKT!') && !sa.tekst.includes('RAAK!'), `uitwijken werkt: Bas ziet de bal maar is niet geraakt (Bas "${sb.tekst}", Anna "${sa.tekst}")`);
// 3. Bas heeft een schild: het breekt op zijn toestel, Anna krijgt AFGEKETST!
await put(B, { s: 1890, d: 0, shield: true }); await put(A, { s: 1878, d: 0 }); await A.waitForTimeout(350);
await throwBall(A);
okA = await waitFor(A, () => window.__ban.includes('AFGEKETST!')); sb = await st(B);
ok(okA && sb.schild === false && sb.wob === 0 && sb.tekst.includes('GEBLOKT!'), `schild houdt de bal van Anna tegen: Bas ${JSON.stringify(sb)}`);
// 4. Een computer-slee van Anna (de starter) gooit op Bas: ook dan beslist het toestel van Bas, en Anna krijgt geen RAAK!
await put(B, { s: 1890, d: 0 }); await put(A, { s: 1500, d: 0 });
await A.evaluate(() => { const g = window.__game; Object.assign(g.bots[0], { path: 0, s: 1878, d: 0, v: 22, vd: 0, h: 0, air: false, mode: 'race', inv: 0, wob: 0 }); });
await A.waitForTimeout(350);
saw = sawBall(B);
await A.evaluate(() => { const g = window.__game, b = g.bots[0], r = [...g.remotes.values()][0]; b.s = r.s - 10; b.d = r.d; b.item = 'bal'; g.useItem(g.R, b, g.T); });
hitB = await waitFor(B, () => window.__game.player.wob > 0); sa = await st(A); sb = await st(B);
ok(await saw && hitB && sb.tekst.includes('GERAAKT!') && !sa.tekst.includes('RAAK!'), `bal van een computer-slee raakt Bas op zijn toestel: ${JSON.stringify(sb)}; Anna "${sa.tekst}"`);
// 5. Bas gooit op een computer-slee: het toestel van Anna (de starter) beslist, Bas krijgt RAAK!
await put(A, { s: 1500, d: 0 });
await A.evaluate(() => { const g = window.__game; Object.assign(g.bots[0], { path: 0, s: 1876, d: -1.2, v: 22, vd: 0, h: 0, air: false, mode: 'race', inv: 0, wob: 0, shield: false }); });
await A.waitForTimeout(600);   // de computer-slee kiest eerst haar eigen lijn; daarna komt Bas er recht achter
const bot = await A.evaluate(() => { const b = window.__game.bots[0]; return { s: b.s, d: b.d }; });
await put(B, { s: bot.s - 12, d: bot.d }); await A.waitForTimeout(350);
await throwBall(B);
const botHit = await waitFor(A, () => window.__game.bots[0].wob > 0), okB = await waitFor(B, () => window.__ban.includes('RAAK!'));
ok(botHit && okB, `Bas raakt een computer-slee: het toestel van Anna beslist (${botHit}), Bas krijgt RAAK! (${okB})`);
// ---- Nieuwe items (30 nov): ijsplek, ster, sneeuwstorm en lawine. Ook hier beslist telkens het toestel van wie het overkomt.
// 6. IJsplek: Anna legt ze achter zich, Bas rijdt erover en glijdt uit op zijn eigen toestel; Anna krijgt RAAK! en de plek is overal weg.
// (beide voorbij de bocht die op 1878 m eindigt: zonder sturen duwt die bocht een slee opzij, naast de plek)
await put(A, { s: 1900, d: 0 }); await put(B, { s: 1884, d: 0 }); await A.waitForTimeout(250);
const sawIce = waitFor(B, () => window.__game.R.balls.some((b) => b.kind === 1), 4000);
await A.evaluate(() => { const g = window.__game; g.player.item = 'ijs'; g.fire(); });
const slip = await waitFor(B, () => window.__ban.includes('UITGEGLEDEN!')), iceOk = await waitFor(A, () => window.__ban.includes('RAAK!')), iceGone = await waitFor(A, () => !window.__game.R.balls.some((b) => b.kind === 1), 3000);
ok(await sawIce && slip && iceOk && iceGone, `ijsplek van Anna: Bas ziet ze (${await sawIce}), glijdt uit op zijn toestel (${slip}), Anna krijgt RAAK! (${iceOk}), plek weg (${iceGone})`);
// 7. Ster: Anna zet ze aan, Bas ziet de gloed om haar slee.
await put(A, { s: 1880, d: 0 }); await put(B, { s: 1860, d: 3 });
await A.evaluate(() => { const g = window.__game; g.player.item = 'ster'; g.fire(); });
const starSeen = await waitFor(B, () => [...window.__game.remotes.values()][0].star > 0, 4000), starOn = await A.evaluate(() => window.__game.player.star > 0);
ok(starOn && starSeen, `ster: Anna heeft ze aan (${starOn}) en Bas ziet ze (${starSeen})`);
await A.evaluate(() => { const p = window.__game.player; p.star = 0; p.inv = 0; });
// 8. Sneeuwstorm: Bas rijdt achter Anna en laat hem los; Anna krijgt sneeuw op haar scherm, Bas zelf niet.
await put(A, { s: 1892, d: 0 }); await put(B, { s: 1870, d: 3 }); await A.waitForTimeout(350);
await B.evaluate(() => { const g = window.__game; g.player.item = 'storm'; g.fire(); });
const stormA = await waitFor(A, () => window.__game.player.storm > 0 && window.__ban.includes('SNEEUWSTORM!'), 4000), stormB = await B.evaluate(() => window.__game.player.storm > 0);
ok(stormA && !stormB, `sneeuwstorm van Bas: Anna, die voor hem rijdt, krijgt hem (${stormA}); Bas zelf niet (${!stormB})`);
await A.evaluate(() => { window.__game.player.storm = 0; });
// 9. Lawine: Bas gooit ze, ze zoekt de koploper (Anna). Anna krijgt de waarschuwing en wordt bedolven op haar eigen toestel; Bas krijgt RAAK!
await put(A, { s: 1895, d: 0 }); await put(B, { s: 1870, d: 3 }); await A.waitForTimeout(350);
await B.evaluate(() => { const g = window.__game; g.player.item = 'lawine'; g.fire(); });
const warned = await waitFor(A, () => window.__ban.includes('LAWINE KOMT!'), 4000), buried = await waitFor(A, () => window.__game.player.mode === 'crash' && window.__game.player.crashCause === 'rol', 8000), lawOk = await waitFor(B, () => window.__ban.includes('RAAK!'), 5000);
ok(warned && buried && lawOk, `lawine van Bas: Anna krijgt LAWINE KOMT! (${warned}), wordt bedolven op haar toestel (${buried}), Bas krijgt RAAK! (${lawOk})`);
// De starter valt weg: zijn computer-sleeën verdwijnen bij Bas, en Bas rijdt gewoon verder.
const sBefore = await B.evaluate(() => { const p = window.__game.player; if (p.mode !== 'race') { p.mode = 'race'; } return p.s; });
await A.close(); await B.waitForTimeout(4500);
const after = await B.evaluate(() => { const g = window.__game; return { bots: g.bots.length, veld: g.R.racers.length, s: g.player.s, state: g.state }; });
ok(after.bots === 0 && after.s > sBefore + 5 && after.state === 'race', `starter weg: computer-sleeën verdwenen bij Bas (veld ${after.veld}), Bas rijdt verder (${Math.round(sBefore)} → ${Math.round(after.s)} m)`);
console.log(errs.length ? 'PAGINAFOUTEN: ' + errs.join(' | ') : 'geen paginafouten');
console.log(fails.length ? `${fails.length} FOUT` : 'alles ok');
await browser.close(); srv.close(); process.exit(fails.length || errs.length ? 1 : 0);
