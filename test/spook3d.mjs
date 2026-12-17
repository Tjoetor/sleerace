// Spookrijder in het spel: de eerste eigen rit wordt de spookrit, de tweede race rijdt hij mee (tussentijden, stipje op het kaartje, eindscherm),
// hij zit niet in het veld, hij staat uit in een beker, in free ride en als de instelling uit staat. node test/spook3d.mjs
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { serve3d } from './shot3d.mjs';
const srv = serve3d();
const base = `http://localhost:${srv.address().port}/?kw=0&geenbeeld=1&taal=nl`;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errs = [], fails = [];
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FOUT ') + t); if (!c) fails.push(t); };
async function device(q, store = {}) {
  const ctx = await browser.newContext({ viewport: { width: 852, height: 393 } });
  await ctx.addInitScript((store) => { try { if (!localStorage.getItem('sleerace.uitleg')) { localStorage.setItem('sleerace.uitleg', '1'); for (const k in store) localStorage.setItem(k, typeof store[k] === 'string' ? store[k] : JSON.stringify(store[k])); } } catch (e) {} window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 16); }, store);
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base + q); await p.waitForFunction(() => window.__game, null, { timeout: 60000 }); await p.evaluate(() => { window.__game.view.render = () => {}; });
  return p;
}
// een hele race rijden: de automaat stuurt (als "eigen rit"), vlak voor de finish neemt de speler over. wacht = zoveel seconden remmen na GO.
const race = (p, opt = {}) => p.evaluate((opt) => {
  const g = window.__game, spk = document.getElementById('spk'), out = { splits: [], aan: 0, stappen: 0, veld: 0, inVeld: false, pil: '' }; let lastTxt = '';
  const mo = new MutationObserver(() => {}); mo.observe(spk, { childList: true });   // elke nieuwe tussentijd zet de tekst opnieuw (ook als ze dezelfde is als de vorige)
  g.start(); g.setAuto(true, opt.automaat ? false : true);
  for (let i = 0; i < 60000 && document.getElementById('endScr').classList.contains('hide'); i++) {
    const rem = !!opt.wacht && g.state === 'race' && g.player.time < opt.wacht; g.feet.l = g.feet.r = rem;   // wacht: met beide voeten remmen, dan sta je stil
    if (rem) g.setAuto(false, true); else if (g.player.s < g.W.sFinish - 30) g.setAuto(true); else g.setAuto(false);
    g.tick(1 / 120);
    if (g.state === 'race') { out.stappen++; if (g.R.ghost && g.R.ghost.on) out.aan++; out.veld = g.R.racers.length; if (g.R.racers.includes(g.R.ghost)) out.inVeld = true; }
    if (spk.classList.contains('on') && spk.textContent !== lastTxt) { lastTxt = spk.textContent; out.splits.push([spk.textContent, spk.classList.contains('traag') ? 'rood' : 'groen', +g.player.time.toFixed(1)]); }
  }
  out.keer = mo.takeRecords().length; mo.disconnect();
  out.tijd = +g.player.time.toFixed(2); out.plaats = g.player.rank; out.rec = document.getElementById('resRec').textContent; out.recNew = document.getElementById('resRec').classList.contains('new');
  out.spook = g.spook ? g.spook.time() : null; out.rankOf = document.getElementById('rankOf').textContent; out.banner = document.getElementById('banner').textContent;
  const raw = localStorage.getItem('sleerace.spook.' + g.PISTE); out.kb = raw ? +(raw.length / 1024).toFixed(1) : 0;
  return out;
}, opt);

// ---- nieuw toestel op de Vliegende Schans (kortste piste)
let P = await device('&p=vlieg');
ok(await P.evaluate(() => !!window.__game.spook && !window.__game.spook.has() && window.__game.S.spook === true), 'nieuw toestel: spookrijder staat aan, maar er is nog geen rit');
const r1 = await race(P);
ok(r1.aan === 0 && r1.keer === 0, `eerste race (${r1.tijd} s): geen spook in beeld, geen tussentijden`);
ok(r1.kb > 2 && r1.kb < 26 && Math.abs(r1.spook - r1.tijd) < 0.011, `eerste eigen rit bewaard als spookrit: ${r1.kb} KB, ${r1.spook} s`);
ok(/Volgende keer rijdt je spook mee!/.test(r1.rec), `eindscherm zegt het: "${r1.rec}"`);
// ---- tweede race: de spookrijder rijdt mee. Eerst 3 s remmen: dan loop je achter (rode tussentijden) en versla je hem niet.
await P.evaluate(() => { document.getElementById('menu').click(); });
const r2 = await race(P, { wacht: 3 });
// het spook rijdt zijn eigen rit uit en verdwijnt dan: een tragere tweede race (een crash meer) mag deze controle niet laten vallen
ok(r2.aan > Math.min(r2.stappen, r1.spook * 120) * 0.95 && !r2.inVeld && r2.veld === 12 && /12/.test(r2.rankOf), `tweede race: spook in beeld (${r2.aan} van ${r2.stappen} stappen, zijn rit duurt ${Math.round(r1.spook * 120)}), niet in het veld (${r2.rankOf})`);
ok(r2.keer === 4 && r2.splits.every((s) => /^SPOOK [−+]?\d+,\d s$/.test(s[0])), `drie tussentijden en de eindstand (${r2.keer} keer): ${r2.splits.map((s) => s[0] + ' ' + s[1] + ' @' + s[2] + 's').join(' | ')}`);
ok(r2.splits[0][1] === 'rood' && /^SPOOK \+/.test(r2.splits[0][0]), 'na 3 s stilstaan is de eerste tussentijd rood met een plus');
if (r2.tijd > r2.spook) {
  ok(/achter je spook/.test(r2.rec) && !r2.recNew && r2.banner === 'FINISH!' && Math.abs(r2.spook - r1.tijd) < 0.011, `trager dan de spook (${r2.tijd} s tegen ${r2.spook} s): "${r2.rec}", de spookrit blijft`);
} else ok(/verslagen/i.test(r2.rec) && r2.recNew, `toch sneller dan de spook (${r2.tijd} s): "${r2.rec}"`);
// het stipje op het kaartje (het kaartje wordt 10x per seconde bijgewerkt door het gewone beeld)
await P.evaluate(() => { const g = window.__game; g.start(); for (let i = 0; i < 120 * 9; i++) { g.setAuto(g.player.time > 2, true); g.tick(1 / 120); } });
await P.waitForTimeout(500);
const dot = await P.evaluate(() => { const c = [...document.querySelectorAll('#map svg circle')].filter((x) => x.getAttribute('fill') === '#7de8ff'); return { n: c.length, zichtbaar: c.length ? c[0].parentNode.getAttribute('display') !== 'none' : false, aan: window.__game.R.ghost.on }; });
ok(dot.n === 1 && dot.zichtbaar && dot.aan, 'kaartje: één ijsblauw stipje voor de spookrijder');
// pauze en stoppen: terug in het menu is de spookrijder weg
await P.evaluate(() => { const g = window.__game; document.getElementById('pauseBtn').click(); });
await P.waitForTimeout(300);
const stopBtn = await P.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /STOP/i.test(x.textContent) && x.offsetParent); if (b) b.click(); return !!b; });
await P.waitForTimeout(400);
ok(stopBtn && await P.evaluate(() => window.__game.state === 'menu' && !window.__game.R.ghost.on), 'gestopt via pauze: terug in het menu, spookrijder weg');
// ---- sneller dan de spook: de spookrit 4 s trager maken (zelfde punten, latere tijd kan niet: dus de opgeslagen rit vertragen door elk punt te verdubbelen)
await P.evaluate(() => { const k = 'sleerace.spook.vlieg', o = JSON.parse(localStorage.getItem(k)); const S = [], D = []; for (let i = 0; i < o.n; i++) { S.push(o.S[i]); D.push(o.D[i]); if (i % 10 === 9) { S.push(0); D.push(0); } } o.S = S; o.D = D; o.n = S.length; o.t = +(o.n / 10).toFixed(2); o.H = [0, -(o.n - 1)]; o.F = [0, -(o.n - 1)]; o.C = []; localStorage.setItem(k, JSON.stringify(o)); });
await P.reload(); await P.waitForFunction(() => window.__game, null, { timeout: 60000 }); await P.evaluate(() => { window.__game.view.render = () => {}; });
const t3 = await P.evaluate(() => window.__game.spook.time());
const r3 = await race(P);
ok(r3.tijd < t3 && /verslagen/i.test(r3.rec) && r3.recNew && r3.banner === 'SPOOK VERSLAGEN!', `sneller dan de spook (${r3.tijd} s tegen ${t3} s): banner "${r3.banner}", eindscherm "${r3.rec}"`);
{ const e = r3.splits[r3.splits.length - 1]; ok(r3.keer === 4 && e[1] === 'groen' && /^SPOOK −/.test(e[0]) && Math.abs(r3.spook - r3.tijd) < 0.011, `eindstand groen met een min (${e[0]}), en deze rit is nu de spookrit (${r3.spook} s)`); }
// ---- de stuurautomaat (demo, testen) laat geen spookrit achter en krijgt geen spook te zien
await P.evaluate(() => { document.getElementById('menu').click(); });
const r4 = await race(P, { automaat: true });
ok(Math.abs(r4.spook - r3.spook) < 0.011, `een rit waarin de stuurautomaat meereed telt niet: spookrit blijft ${r4.spook} s`);
// ---- instelling uit: geen spook, geen tussentijden; de rit wordt wel nog opgenomen
await P.evaluate(() => { document.getElementById('menu').click(); const b = [...document.querySelectorAll('#settings .seg')].find((x) => /Spookrijder/.test(x.textContent)); b.querySelectorAll('button')[0].click(); });
ok(await P.evaluate(() => window.__game.S.spook === false && JSON.parse(localStorage.getItem('sleerace.set.v1')).spook === false), 'Instellingen: Spookrijder uit, en dat wordt bewaard');
const r5 = await race(P);
ok(r5.aan === 0 && r5.keer === 0 && !/spook/i.test(r5.rec), `instelling uit: geen spook in beeld, geen tussentijden ("${r5.rec}")`);
await P.context().close();

// ---- in een beker rijdt hij niet mee (ook al is er een spookrit voor die piste); free ride heeft er geen
P = await device('&p=boost');
const b1 = await race(P);
ok(b1.kb > 2, `Blauwe Boostbaan: eigen rit bewaard (${b1.kb} KB, ${b1.tijd} s)`);
await P.evaluate(() => { document.getElementById('menu').click(); document.getElementById('cupBtn').click(); });
await P.waitForTimeout(300); await P.click('#cups [data-c="sneeuw"]'); await P.waitForTimeout(500);
ok(await P.evaluate(() => !!window.__game.cup && window.__game.PISTE === 'boost'), 'Sneeuwbeker gestart op de Blauwe Boostbaan');
const b2 = await race(P);
ok(b2.aan === 0 && b2.keer === 0, `race in de beker: geen spook in beeld (${b2.tijd} s)`);
await P.context().close();
P = await device('&p=vrij');
ok(await P.evaluate(() => window.__game.spook === null && !window.__game.R.ghost), 'free ride: geen spookrijder');
await P.context().close();

ok(errs.length === 0, 'geen paginafouten' + (errs.length ? ': ' + errs.join(' | ') : ''));
await browser.close(); srv.close();
console.log(fails.length ? `\n${fails.length} FOUT` : '\nalles ok'); process.exitCode = fails.length ? 1 : 0;
