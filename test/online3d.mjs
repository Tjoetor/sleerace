// Zelfde controle als online.mjs, maar op de 3D-proef (docs/3d, na `node build3d.mjs`). Met ?geenbeeld=1: alles loopt, alleen het tekenen zelf wordt overgeslagen, want software-render is hier te traag voor twee tabbladen in echte tijd.
// lobby, starterrol, gezamenlijke start, elkaars slee zien rijden, en remmen met twee voeten die niet precies gelijk landen.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const srv = serve3d();   // de 3D-proef: docs/3d met de modellen als losse bestanden
const url = `http://localhost:${srv.address().port}/?k=TEST&lokaal=1&kw=0&geenbeeld=1`;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const ctx = await browser.newContext({ viewport: { width: 900, height: 560 } });
// Een tabblad op de achtergrond krijgt geen animatieframes; in de test laten we beide tabbladen op een klok lopen.
await ctx.addInitScript(() => { window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 16); });
const errs = [], fails = [];
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FOUT ') + t); if (!c) fails.push(t); };
const open = async (name) => { const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(name + ': ' + e.message)); await p.goto(url); await p.fill('#nameIn', name); await p.dispatchEvent('#nameIn', 'change'); return p; };
const A = await open('Anna'), B = await open('Bas');
await A.waitForTimeout(2600);
const txt = (p, id) => p.evaluate((id) => document.getElementById(id).textContent, id);
ok((await txt(A, 'who')).includes('Bas') && (await txt(B, 'who')).includes('Anna'), 'lobby: beide zien elkaars naam — ' + await txt(A, 'who'));
await A.click('#go'); await A.waitForTimeout(2600);
ok((await txt(A, 'go')) === 'START' && await B.evaluate(() => document.getElementById('go').classList.contains('hide')), 'starterrol: Anna kan starten, Bas wacht — ' + await txt(B, 'roomTxt'));
await A.click('#go'); await A.waitForTimeout(400);
ok(await A.evaluate(() => window.__game.state) === 'count' && await B.evaluate(() => window.__game.state) === 'count', 'gezamenlijke start: beide tellen af');
// software-render is traag: wacht tot beide echt een stuk gereden hebben
for (const p of [A, B]) await p.waitForFunction(() => window.__game.player.s > 80, null, { timeout: 240000 });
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
const d0 = await A.evaluate(() => window.__game.player.d);
await A.keyboard.down('ArrowLeft'); await A.waitForTimeout(80); await A.keyboard.down('ArrowRight'); await A.waitForTimeout(350);
const mid = await A.evaluate(() => { const p = window.__game.player; return { d: p.d, braking: p.braking }; });
const seen = await B.evaluate(() => [...window.__game.remotes.values()][0].braking);
await A.keyboard.up('ArrowLeft'); await A.keyboard.up('ArrowRight');
ok(mid.braking && Math.abs(mid.d - d0) < 0.35, `remmen met 80 ms tussen de voeten: ${Math.abs(mid.d - d0).toFixed(2)} m opzij`);
ok(seen === true, 'Bas ziet Anna remmen');
// Crash in de shortcut: Anna komt terug vóór de splitsing, en Bas ziet haar daar ook.
await A.evaluate(() => { const p = window.__game.player; Object.assign(p, { path: 1, s: 80, d: 0, v: 10, mode: 'crash', crashT: 1.9, crashCause: 'boom', crashShort: true }); });
await A.waitForFunction(() => window.__game.player.mode === 'race', null, { timeout: 20000 }); await A.waitForTimeout(700);
const back = await A.evaluate(() => { const g = window.__game, p = g.player; return { path: p.path, voorSplitsing: +(g.W.sA - p.s).toFixed(0), tekst: document.getElementById('banner').textContent }; });
const backSeen = await B.evaluate(() => { const g = window.__game, r = [...g.remotes.values()][0]; return { path: r.path, voorSplitsing: +(g.W.sA - r.s).toFixed(0) }; });
ok(back.path === 0 && back.voorSplitsing > 0 && back.voorSplitsing <= 45, 'crash in de shortcut zet Anna terug: ' + JSON.stringify(back));
ok(backSeen.path === 0 && Math.abs(backSeen.voorSplitsing - back.voorSplitsing) < 30, 'Bas ziet Anna terug voor de splitsing: ' + JSON.stringify(backSeen));
// Schild: Anna zet een schild aan, Bas ziet het rond haar slee.
await A.evaluate(() => { const g = window.__game; g.player.item = 'schild'; g.fire(); });
await A.waitForTimeout(700);
ok(await A.evaluate(() => window.__game.player.shield === true && window.__game.player.item === null) && await B.evaluate(() => [...window.__game.remotes.values()][0].shield === true), 'schild: Anna heeft het aan en Bas ziet het');
// De starter valt weg: zijn computer-sleeën verdwijnen bij Bas, en Bas rijdt gewoon verder.
const sBefore = await B.evaluate(() => { const p = window.__game.player; if (p.mode !== 'race') { p.mode = 'race'; } return p.s; });
await A.close(); await B.waitForTimeout(4500);
const after = await B.evaluate(() => { const g = window.__game; return { bots: g.bots.length, veld: g.R.racers.length, s: g.player.s, state: g.state }; });
ok(after.bots === 0 && after.s > sBefore + 5 && after.state === 'race', `starter weg: computer-sleeën verdwenen bij Bas (veld ${after.veld}), Bas rijdt verder (${Math.round(sBefore)} → ${Math.round(after.s)} m)`);
console.log(errs.length ? 'PAGINAFOUTEN: ' + errs.join(' | ') : 'geen paginafouten');
console.log(fails.length ? `${fails.length} FOUT` : 'alles ok');
await browser.close(); srv.close(); process.exit(fails.length || errs.length ? 1 : 0);
