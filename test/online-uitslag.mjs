// Online afwerken (stap 4, 17 dec), met drie en vier tabbladen in dezelfde kamer (?lokaal=1, zonder tekenen):
// itemblokken per speler, computer-sleeën die doorrijden als de starter wegvalt, de uitslag met podium voor iedereen, "TIJD!" voor wie te lang wegblijft,
// te laat binnenkomen, en terugkomen uit de achtergrond (zelfde race, of een race gemist).
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const srv = serve3d();
const LAG = Number(process.argv[2]) || 0;
const url = `http://localhost:${srv.address().port}/?k=TEST&lokaal=1&kw=0&geenbeeld=1&taal=nl&wacht=8` + (LAG ? '&vertraging=' + LAG : '');
if (LAG) console.log(`met ${LAG} ms vertraging`);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const ctx = await browser.newContext({ viewport: { width: 852, height: 393 } });
await ctx.addInitScript(() => {
  try { localStorage.setItem('sleerace.uitleg', '1'); } catch (e) {}
  // elk tabblad op een eigen klok; window.__frozen = de app staat op de achtergrond: geen beelden, en er komt of gaat geen enkel bericht
  const held = []; window.__frozen = false;
  window.requestAnimationFrame = (f) => setTimeout(() => { if (window.__frozen) held.push(f); else f(performance.now()); }, 16);
  window.__thaw = () => { window.__frozen = false; const h = held.splice(0); if (h.length) h[h.length - 1](performance.now()); };
  const BC = window.BroadcastChannel;
  window.BroadcastChannel = class extends BC {
    constructor(n) { super(n); let h = null; BC.prototype.addEventListener.call(this, 'message', (ev) => { if (!window.__frozen && h) h(ev); }); Object.defineProperty(this, 'onmessage', { set(f) { h = f; }, get() { return h; } }); }
    postMessage(m) { if (!window.__frozen) super.postMessage(m); }
  };
  window.__ban = []; addEventListener('DOMContentLoaded', () => new MutationObserver(() => { for (const id of ['banner', 'klein']) window.__ban.push(document.getElementById(id).textContent); }).observe(document.querySelector('.hud'), { childList: true, characterData: true, subtree: true }));
});
const errs = [], fails = [];
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FOUT ') + t); if (!c) fails.push(t); };
const open = async (name) => { const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(name + ': ' + e.message)); await p.goto(url); await p.fill('#nameIn', name); await p.dispatchEvent('#nameIn', 'change'); await p.waitForFunction(() => window.__game, null, { timeout: 60000 }); await p.evaluate(() => { window.__game.view.render = () => {}; }); return p; };
const txt = (p, id) => p.evaluate((id) => document.getElementById(id).textContent, id);
const hidden = (p, id) => p.evaluate((id) => document.getElementById(id).classList.contains('hide'), id);
const st = (p) => p.evaluate(() => { const g = window.__game, o = g.online; return { state: g.state, veld: g.R.racers.length, bots: g.bots.length, eigen: g.bots.filter((b) => !b.remote).length, host: o.raceHost === o.me, epoch: o.botEpoch, me: o.me, no: o.raceNo, final: o.resFinal, res: o.resOn }; });
const waitFor = (p, f, ms = 10000, arg) => p.waitForFunction(f, arg, { timeout: ms }).then(() => true, () => false);
// naar vlak voor de streep, in het midden van de baan: zonder sturen ben je er in een paar tellen
const toFinish = (p, back = 30) => p.evaluate((back) => { const g = window.__game, q = g.player, f = {}; g.W.paths[0].at(g.W.sFinish - back, f); Object.assign(q, { path: 0, s: g.W.sFinish - back, d: (f.wl + f.wr) / 2, v: 20, vd: 0, h: 0, vh: 0, air: false, mode: 'race', inv: 3, wob: 0, av: null, avDone: true, rocks: [] }); }, back);
const raced = async (ps, s = 60) => { for (const p of ps) await p.waitForFunction((s) => window.__game.state === 'race' && window.__game.player.s > s, s, { timeout: 60000 }); };
const uit = (p) => p.evaluate(() => ({ kop: document.getElementById('resPlace').textContent, info: document.getElementById('resInfo').textContent, pod: [...document.querySelectorAll('#uitPod .podS')].map((e) => e.className.replace('podS ', '') + ':' + e.textContent.trim()), rijen: [...document.querySelectorAll('#uitList div')].map((e) => e.textContent.trim()), mens: document.querySelectorAll('#uitList .mens, #uitList .me').length, zicht: !document.getElementById('endScr').classList.contains('hide') && document.getElementById('endScr').classList.contains('uit'), again: !document.getElementById('again').classList.contains('hide'), back: !document.getElementById('uitBack').classList.contains('hide'), konf: document.querySelectorAll('#konf i').length }));

const A = await open('Anna'), B = await open('Bas'), C = await open('Cas');
await A.waitForTimeout(2600);
ok(['Bas', 'Cas'].every((n) => true) && (await txt(A, 'who')).includes('Bas') && (await txt(A, 'who')).includes('Cas'), 'lobby met drie: ' + await txt(A, 'who'));
await A.click('#go'); await A.waitForTimeout(2600); await A.click('#go'); await A.waitForTimeout(500 + LAG);
ok((await Promise.all([A, B, C].map(st))).every((s) => s.state === 'count'), 'gezamenlijke start: alle drie tellen af');
await raced([A, B, C]);
let sa = await st(A), sb = await st(B), sc = await st(C);
ok(sa.veld === 12 && sb.veld === 12 && sc.veld === 12 && sa.eigen === 9 && sb.eigen === 0 && sc.eigen === 0 && sa.no > 0 && sb.no === sa.no && sc.no === sa.no, `veld van 12 op elk toestel: Anna rijdt ${sa.eigen} computer-sleeën, Bas en Cas zien er ${sb.bots} en ${sc.bots}; zelfde racenummer`);

// ---- Itemblokken per speler (op het toestel van Anna, dat de computer-sleeën rijdt)
const box = await A.evaluate(async () => {
  const g = window.__game, R = g.R, b = R.boxes.find((x) => x.path === 0), bot = g.bots[0], wait = (ms) => new Promise((r) => setTimeout(r, ms));
  for (const x of R.boxes) { x.cd = 0; x.bcd = 0; }
  for (const o of g.bots) Object.assign(o, { path: 0, s: 40, item: null, mode: 'race' });
  Object.assign(bot, { path: b.path, s: b.s - 0.5, d: b.d, v: 6, vd: 0, h: 0, air: false, mode: 'race', item: null }); await wait(250);
  const na = { botItem: !!bot.item, cd: b.cd, bcd: b.bcd };
  Object.assign(g.player, { path: b.path, s: b.s - 0.5, d: b.d, v: 6, vd: 0, h: 0, vh: 0, air: false, mode: 'race', item: null, inv: 3 }); await wait(250);
  return { ...na, mijnItem: !!g.player.item, cdNa: b.cd };
});
ok(box.botItem && box.cd <= 0 && box.bcd > 0 && box.mijnItem && box.cdNa > 0, `itemblok per speler: de computer-slee kreeg een item (${box.botItem}) maar het blok bleef staan voor Anna (cd ${box.cd}); Anna pakte het daarna zelf (${box.mijnItem}) en alleen dan is het even weg (cd ${box.cdNa.toFixed(2)})`);
const boxB = await B.evaluate(async () => {
  const g = window.__game, R = g.R, b = R.boxes.find((x) => x.path === 0), wait = (ms) => new Promise((r) => setTimeout(r, ms)), an = [...g.remotes.values()][0];
  for (const x of R.boxes) { x.cd = 0; x.bcd = 0; }
  Object.assign(an, { item: null }); await wait(600);   // Anna staat (op haar toestel) nog op dat blok en heeft hier geen item
  return { cd: b.cd, dicht: Math.abs(an.s - b.s) < 3 && Math.abs(an.d - b.d) < 2 };
});
ok(boxB.cd <= 0, `een ander kind neemt jouw blok niet weg: bij Bas staat het blok waar Anna op rijdt er nog (cd ${boxB.cd}, Anna dichtbij: ${boxB.dicht})`);

// ---- De starter valt weg: een ander toestel neemt de computer-sleeën over, zonder sprong
await A.evaluate(() => { const g = window.__game; g.bots.forEach((b, i) => Object.assign(b, { path: 0, s: 300 + i * 12, d: 0, v: 18, mode: 'race', h: 0, air: false })); });
await B.waitForTimeout(700);
const low = sb.me < sc.me ? B : C, high = low === B ? C : B, lowN = low === B ? 'Bas' : 'Cas';
// op het andere toestel elke 50 ms de plek van de computer-sleeën bijhouden
await high.evaluate(() => { window.__log = []; window.__iv = setInterval(() => { const g = window.__game; window.__log.push([performance.now(), g.bots.length, ...g.bots.map((b) => b.s)]); }, 50); });
await A.close(); await B.waitForTimeout(3200);
const log = await high.evaluate(() => { clearInterval(window.__iv); return window.__log; });
let jump = 0, still = 0, gone = 0;
for (let i = 1; i < log.length; i++) { if (log[i][1] !== 9) gone++; for (let k = 2; k < log[i].length; k++) { const d = log[i][k] - log[i - 1][k]; if (Math.abs(d) > jump) jump = Math.abs(d); } }
for (let i = 4; i < log.length; i++) { let moved = 0; for (let k = 2; k < log[i].length; k++) moved += Math.abs(log[i][k] - log[i - 4][k]); if (moved < 0.5) still++; }
sb = await st(B); sc = await st(C);
const sl = low === B ? sb : sc, sh = low === B ? sc : sb;
ok(sl.eigen === 9 && sl.host && sl.epoch === 1 && sh.eigen === 0 && sh.bots === 9 && sh.epoch === 1 && sb.veld === 11 && sc.veld === 11, `starter weg: ${lowN} (laagste nummer) rijdt nu de 9 computer-sleeën, de ander ziet ze; veld 11 op beide`);
ok(gone === 0 && jump < 6 && still < 3, `…en ze rijden gewoon door: nooit weg (${gone}), grootste sprong per 50 ms ${jump.toFixed(1)} m, stilgestaan ${still}x (van ${log.length} metingen)`);
const adv = await high.evaluate(async () => { const g = window.__game, s0 = g.bots.map((b) => b.s); await new Promise((r) => setTimeout(r, 1500)); return g.bots.filter((b, i) => b.s > s0[i] + 3 || b.mode === 'crash').length; });
ok(adv >= 8, `computer-sleeën rijden verder na de overname (${adv} van 9 schoven op in 1,5 s)`);

// ---- Te laat binnenkomen: je rijdt de volgende mee
const D = await open('Dré'); await D.waitForTimeout(2800);
let sd = await st(D);
ok(sd.state === 'menu' && (await txt(D, 'roomTxt')).includes('Race bezig') && await hidden(D, 'go') && sd.bots === 0, `te laat binnen: "${await txt(D, 'roomTxt')}", geen startknop, niet halverwege in de race`);

// ---- De uitslag: Bas komt binnen, Cas rijdt nog
await B.waitForFunction(() => window.__game.player.time > 16 || window.__game.state !== 'race', null, { timeout: 30000 });
await C.evaluate(() => { window.__ban.length = 0; });
await toFinish(B);
ok(await waitFor(B, () => window.__game.online.resOn, 12000), 'Bas is binnen en krijgt de uitslag');
await B.waitForTimeout(600);
let ub = await uit(B);
ok(ub.zicht && /van 11/.test(ub.kop) && ub.info.includes('Wachten op Cas') && ub.rijen.length === 11 && ub.rijen.some((r) => r.includes('Cas') && r.includes('rijdt nog')) && ub.pod.length === 0 && !ub.again && ub.back, `uitslag terwijl Cas nog rijdt: "${ub.kop}" · "${ub.info}" · ${ub.rijen.length} rijen`);
ok(await waitFor(C, () => window.__ban.includes('BAS IS BINNEN!'), 4000), 'Cas krijgt "BAS IS BINNEN!"');
await toFinish(C);
ok(await waitFor(C, () => window.__game.online.resFinal, 12000) && await waitFor(B, () => window.__game.online.resFinal, 6000), 'Cas is binnen: het podium staat er op beide toestellen');
await B.waitForTimeout(900);
ub = await uit(B); let uc = await uit(C);
ok(ub.kop === 'JIJ WINT!' && uc.kop === 'BAS WINT!' && ub.pod.length === 2 && uc.pod.length === 2 && ub.pod[0].startsWith('p0 me:Bas') && uc.pod[0].startsWith('p0:Bas') && uc.pod[1].startsWith('p1 me:Cas'), `podium van de kinderen: Bas "${ub.kop}" ${JSON.stringify(ub.pod)} · Cas "${uc.kop}" ${JSON.stringify(uc.pod)}`);
ok(ub.pod.every((x) => /van 11/.test(x) && /\+\d+/.test(x)) && uc.pod.every((x) => /van 11/.test(x) && /\+\d+/.test(x)) && ub.mens === 2 && ub.rijen.length === 11, 'elk kind met zijn echte plaats in het veld en zijn punten, op beide toestellen; het hele veld eronder');
ok(ub.konf > 0 && uc.konf > 0 && !ub.again && !uc.again, `confetti op beide (${ub.konf}/${uc.konf}); geen "NOG EEN RACE" want de starter is weg`);
await D.waitForTimeout(1500);
ok(!(await txt(D, 'roomTxt')).includes('Race bezig') && !(await hidden(D, 'go')), `de race is gedaan: Dré kan een nieuwe klaarzetten ("${await txt(D, 'roomTxt')}")`);

// ---- Nieuwe race met Bas als starter; Bas is snel binnen, Cas en Dré krijgen "TIJD!"
await B.click('#uitBack'); await B.waitForTimeout(300);
ok((await st(B)).state === 'menu' && await hidden(B, 'endScr'), 'Bas: terug naar de kamer');
await B.click('#go'); await B.waitForTimeout(2600); await B.click('#go'); await B.waitForTimeout(600 + LAG);
{ const ss = await Promise.all([B, C, D].map(st)); ok(ss.every((s) => s.state === 'count') && await hidden(C, 'endScr'), 'nieuwe race: ook Cas (stond nog op de uitslag) en Dré starten mee — ' + ss.map((s) => s.state).join(' ') + ' · knop bij Bas: ' + await txt(B, 'go') + ' · ' + await txt(B, 'roomTxt')); }
await raced([B, C, D]);
sb = await st(B); sc = await st(C); sd = await st(D);
ok(sb.veld === 12 && sc.veld === 12 && sd.veld === 12 && sb.eigen === 9 && sc.no === sb.no && sd.no === sb.no && sb.epoch === 0, `race 2: veld 12, Bas rijdt de computer-sleeën, nieuw racenummer overal`);
await B.waitForFunction(() => window.__game.player.time > 16, null, { timeout: 30000 });
for (const p of [C, D]) await p.evaluate(() => { window.__ban.length = 0; });
await toFinish(B);
await waitFor(B, () => window.__game.online.resOn, 12000);
ok(await waitFor(C, () => window.__ban.includes('TIJD!'), 14000) && await waitFor(D, () => window.__ban.includes('TIJD!'), 6000), 'Cas en Dré krijgen na 8 s "TIJD!" (in het echt 25 s)');
ok(await waitFor(C, () => window.__game.online.resFinal, 6000) && await waitFor(D, () => window.__game.online.resFinal, 6000) && await waitFor(B, () => window.__game.online.resFinal, 6000), 'podium op alle drie');
await B.waitForTimeout(900);
ub = await uit(B); uc = await uit(C); const ud = await uit(D);
ok(ub.pod.length === 3 && uc.pod.length === 3 && ud.pod.length === 3 && ub.kop === 'JIJ WINT!' && uc.kop === 'BAS WINT!' && JSON.stringify(ub.pod.map((x) => x.split(':')[1].slice(0, 3))) === JSON.stringify(uc.pod.map((x) => x.split(':')[1].slice(0, 3))), `zelfde podium op elk toestel: ${JSON.stringify(uc.pod)}`);
ok(ub.again && !uc.again && !ud.again && uc.info.includes('niet binnen'), `alleen de starter (Bas) heeft "NOG EEN RACE"; Cas: "${uc.info}"`);

// ---- NOG EEN RACE neemt iedereen mee; daarna gaat het toestel van Bas (rijdt de computer-sleeën) 4 s naar de achtergrond en komt terug
await B.click('#again'); await B.waitForTimeout(600 + LAG);
ok((await Promise.all([B, C, D].map(st))).every((s) => s.state === 'count'), '"NOG EEN RACE": alle drie tellen weer af');
await raced([B, C, D]);
await B.evaluate(() => { const g = window.__game; g.bots.forEach((b, i) => Object.assign(b, { path: 0, s: 300 + i * 12, d: 0, v: 18, mode: 'race', h: 0, air: false })); });
await C.waitForTimeout(600);
await B.evaluate(() => { window.__frozen = true; });
await C.waitForTimeout(4000);
sc = await st(C); sd = await st(D);
const low2 = sc.me < sd.me ? sc : sd;
ok(low2.eigen === 9 && low2.epoch === 1 && sc.veld === 12 && sd.veld === 12, `Bas op de achtergrond: ${sc.me < sd.me ? 'Cas' : 'Dré'} nam de computer-sleeën over, Bas staat stil in beeld (veld blijft 12)`);
await B.evaluate(() => window.__thaw()); await B.waitForTimeout(1500);
sb = await st(B); sc = await st(C); sd = await st(D);
ok(sb.state === 'race' && sb.eigen === 0 && sb.bots === 9 && sb.epoch === 1 && !sb.host && [sc, sd].filter((s) => s.eigen === 9).length === 1 && sb.veld === 12, `Bas komt terug in dezelfde race en geeft de computer-sleeën af (geen dubbele: veld ${sb.veld}, niemand springt terug)`);

// ---- Een race gemist: Cas op de achtergrond, Bas (starter) start opnieuw, Cas komt terug en rijdt de volgende mee
await C.evaluate(() => { window.__frozen = true; });
await B.waitForFunction(() => window.__game.player.time > 16, null, { timeout: 30000 });
await toFinish(B); await toFinish(D);
await waitFor(B, () => window.__game.online.resFinal, 20000);
ub = await uit(B);
ok(ub.again, `Bas ziet "NOG EEN RACE" (Cas zwijgt en telt als gestopt): "${ub.kop}" · "${ub.info}"`);
await B.click('#again'); await B.waitForTimeout(700 + LAG);
await raced([B, D]);
await C.evaluate(() => window.__thaw());
ok(await waitFor(C, () => window.__game.state === 'menu', 5000) && (await txt(C, 'roomTxt')).includes('Race bezig'), `Cas komt terug en heeft de start gemist: terug in de kamer met "${await txt(C, 'roomTxt')}"`);
sb = await st(B);
ok(sb.veld === 12 || sb.veld === 11, `Bas en Dré rijden gewoon door (veld ${sb.veld})`);
console.log(errs.length ? 'PAGINAFOUTEN: ' + errs.join(' | ') : 'geen paginafouten');
console.log(fails.length ? `${fails.length} FOUT` : 'alles ok');
await browser.close(); srv.close(); process.exit(fails.length || errs.length ? 1 : 0);
