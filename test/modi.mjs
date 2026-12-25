// De andere manieren van spelen, voor wie ze voor het eerst probeert (25 dec): node test/modi.mjs [beker|vrij|kristal|bowling|kroon|ballon|feest] [breed hoog] [en]     FOTO=<map> bewaart beelden
// FEEST: links de klok die afloopt, rechts je punten, je plaats zodra er iemand een punt heeft, en één regel: eerst wat je moet doen, daarna wie er voorop staat.
// BEKER: de laatste race. Gewonnen: de grote knop gaat naar de volgende beker. Vierde: er staat wie een beker wint, en je gaat verder op je pad (de baas, die eerst komt, staat in verder.mjs).
// VRIJ op een gewone piste (kristal): de klok links, in het midden hoeveel kristallen je vond, en één regel tot je er een hebt.
// VRIJ, de trickrun: de les van de trickrun (draaien, dan grabben), geen val zolang je leert, LAAT LOS! vlak voor de landing, en de doelen pas als je kan draaien.
import { createRequire } from 'node:module';
import { serve3d } from './shot3d.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), arg = process.argv.slice(2), TAAL = arg.includes('en') ? 'en' : 'nl', maat = arg.filter((x) => /^\d+$/.test(x)).map(Number), [bw, bh] = maat.length ? maat : [390, 844];
const ALLES = ['beker', 'vrij', 'kristal', 'bowling', 'kroon', 'ballon', 'feest'], WAT = arg.filter((x) => ALLES.includes(x)), alle = WAT.length ? WAT : ALLES; let fout = 0;
const ok = (g, x) => { console.log((g ? 'ok    ' : 'FOUT  ') + x); if (!g) fout++; };
const srv = serve3d(), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function open(modus, id, coach, vooraf) {
  const c = await b.newContext({ viewport: { width: bw, height: bh }, hasTouch: true, isMobile: true, deviceScaleFactor: process.env.FOTO ? 1 : 0.5, locale: TAAL === 'en' ? 'en-GB' : 'nl-BE' });
  await c.route(/workers\.dev|supabase/, (r) => (/sbord|duel/.test(r.request().url()) ? r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '[]' }) : r.abort()));
  await c.addInitScript((coach) => { const P = ['boost', 'flachau', 'bob', 'dorp', 'school']; for (const [k, v] of Object.entries({ 'sleerace.naam': 'Test', 'sleerace.gast': '1', 'sleerace.openingen': '5', 'sleerace.geveegd': '1', 'sleerace.uitleg': '1', 'sleerace.races': '12', 'sleerace.coach': coach,
    'sleerace.gereden': JSON.stringify(Object.fromEntries(P.map((x) => [x, 1]))), 'sleerace.doelen': JSON.stringify(Object.fromEntries(P.map((x) => [x, [1, 1, 1]]))), 'sleerace.pad': '{"v":1,"berg":{},"zag":["uitleg","vandaag","beker","boer","vrij","tover","feest"],"mis":{},"d1":20261201}' })) if (localStorage.getItem(k) == null) localStorage.setItem(k, v); }, coach);
  const p = await c.newPage(); p.on('pageerror', (e) => ok(false, 'fout op de pagina: ' + e.message)); p.setDefaultTimeout(60000);
  await p.goto(`http://localhost:${srv.address().port}/?account=nep&kw=0&taal=${TAAL}`); await p.waitForFunction(() => window.__game && !document.getElementById('splash') && !window.__game.bouwt);
  if (vooraf) { await p.evaluate(vooraf); await p.reload(); await p.waitForFunction(() => window.__game && !document.getElementById('splash') && !window.__game.bouwt); }
  await p.evaluate(([m, id]) => { const g = window.__game; g.naarMenu(m); if (m !== 'beker') g.keuze[m] = id; g.menu.teken(1); }, [modus, id]); await p.waitForFunction((id) => !window.__game.bouwt && window.__game.PISTE === id, id);
  const zin = await p.evaluate(() => (document.querySelector('#mKop small, .mZin, #mKop p') || {}).textContent || ''); await foto(p, id + '-menu');
  await p.evaluate(() => document.getElementById('go').click()); await p.waitForFunction(() => window.__game.state !== 'menu' && !window.__game.bouwt);
  return { c, p, zin };
}
async function foto(p, naam) { if (process.env.FOTO) await p.screenshot({ path: `${process.env.FOTO}/${naam}-${bw}.png` }); }
// staat het er, en past het? (zichtbaar, helemaal binnen het scherm)
const zie = (p, ids) => p.evaluate((ids) => ids.map((id) => { const e = document.getElementById(id), s = getComputedStyle(e), r = e.getBoundingClientRect(); return { id, aan: s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0, past: r.left >= -0.5 && r.top >= -0.5 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5, t: e.textContent.trim(), x: r.left, y: r.top, r: r.right, b: r.bottom }; }), ids);
const raakt = (a, b) => a.aan && b.aan && a.x < b.r - 1 && b.x < a.r - 1 && a.y < b.b - 1 && b.y < a.b - 1;
const DOE = { bowling: /sneeuwpoppen om|snowmen/i, ballon: /ballonnen|balloons/i, feest: /gooi raak|hit someone/i, kroon: /kroon|crown/i };

async function feest(spel) {
  const { c, p } = await open('feest', spel, '{"n":12,"start":3}'); await p.evaluate(() => window.__game.setAuto(true, false)); await p.waitForTimeout(900);
  let [klok, koers, spd, lead, prog, map, fin] = await zie(p, ['klok', 'koers', 'spd', 'lead', 'prog', 'map', 'dist']); await foto(p, spel + '-1start');
  ok(/^\d:\d\d$/.test(klok.t) && klok.aan && klok.past, `${spel}: links hoe lang het nog duurt (${klok.t})`); ok(spd.aan && spd.t === '0' && !koers.aan, `${spel}: rechts 0 punten, en nog geen plaats`); ok(!prog.aan && !fin.aan && map.aan, `${spel}: het kaartje, zonder de balk van een race`);
  if (spel !== 'kroon') ok(lead.aan && lead.past && DOE[spel].test(lead.t), `${spel}: de regel zegt wat je moet doen (${lead.t})`);
  // rijden tot er iemand een punt heeft, en daarna tot jij er een hebt
  const punt = await p.evaluate(() => { const g = window.__game; let i = 0; for (; i < 60 * 100 && !(g.R.order[0].pts > 0); i++) g.tick(1 / 60); return i / 60; }); await p.waitForTimeout(700);
  [klok, koers, spd, lead] = await zie(p, ['klok', 'koers', 'spd', 'lead']); ok(koers.aan && koers.past && /^\d+/.test(koers.t), `${spel}: na ${punt.toFixed(0)} s heeft er iemand een punt, en dan staat je plaats er (${koers.t})`); if (spel === 'kroon') ok(DOE.kroon.test(lead.t), `${spel}: de regel zegt waar de kroon is (${lead.t})`);
  await p.evaluate(() => { const g = window.__game; for (let i = 0; i < 60 * 60 && !(g.player.pts > 0); i++) g.tick(1 / 60); if (!(g.player.pts > 0)) g.player.pts = 3; }); await p.waitForTimeout(700); await foto(p, spel + '-2punt');
  const na = await zie(p, ['klok', 'koers', 'spd', 'lead', 'map', 'pauseBtn']), pt = await p.evaluate(() => window.__game.player.pts); ok(na[2].t === String(pt), `${spel}: je punten staan rechts (${na[2].t})`); if (spel !== 'kroon') ok(!DOE[spel].test(na[3].t) && na[3].past, `${spel}: na je eerste punt zegt de regel wie er voorop staat (${na[3].t})`);
  let bots = ''; for (let i = 0; i < na.length; i++) for (let k = i + 1; k < na.length; k++) if (raakt(na[i], na[k])) bots += ` ${na[i].id}+${na[k].id}`; ok(!bots, `${spel}: niets ligt over elkaar${bots}`);
  // het einde: je plaats, en daaronder je punten (of op het podium)
  await p.evaluate(() => { const g = window.__game; for (let i = 0; i < 60 * 240 && g.state === 'race'; i++) g.tick(1 / 60); }); await p.waitForFunction(() => !document.getElementById('endScr').classList.contains('hide')); await p.waitForTimeout(500); await foto(p, spel + '-3eind');
  const e = await p.evaluate(() => { const g = window.__game, m = g.R.order.indexOf(g.player) + 1, q = (s) => document.querySelector(s); return { m, pts: g.player.pts | 0, kop: q('#resPlace').textContent, tijd: getComputedStyle(q('#resTime')).display !== 'none' ? q('#resTime').textContent : '', pod: [...document.querySelectorAll('#uitPod small')].map((x) => x.textContent), onder: q('#resTime').getBoundingClientRect().top >= q('#resPlace').getBoundingClientRect().bottom - 12 && (q('#resTime').getBoundingClientRect().bottom <= q('#uitPod').getBoundingClientRect().top || q('#resTime').getBoundingClientRect().right <= q('#uitPod').getBoundingClientRect().left) }; });   // rechtop: boven het podium; liggend: ernaast
  ok(e.pod.length === 3 && (e.m <= 3 ? !e.tijd && e.pod[e.m - 1].startsWith(e.pts + ' ') : e.tijd.startsWith(e.pts + ' ') && e.onder), `${spel}: op het einde ${e.kop.trim()}, met je punten ${e.m <= 3 ? 'op het podium' : 'eronder'} (${e.tijd || e.pod[e.m - 1]})`); await c.close();
}

async function beker() {   // vijf races gereden, nog één te gaan: eerst ver voorop, dan ver achteraan
  for (const [wat, mij] of [['goud', 90], ['net niet', 0]]) {
    const { c, p } = await open('beker', 'blazer', '{"n":12,"start":3}', `(() => { const g = window.__game, me = String(g.player.id), pts = {}; g.R.racers.forEach((r, i) => { pts[String(r.id)] = 40 - i; }); pts[me] = ${mij}; localStorage.setItem('sleerace.beker', JSON.stringify({ cup: 'sneeuw', i: 5, pts, done: 4, last: [] })); localStorage.setItem('sleerace.baasv', '{"sneeuw":1}'); })()`);
    await p.evaluate(() => { const g = window.__game; g.pauze(true); g.setAuto(true, true); for (let i = 0; i < 60 * 240 && !g.player.finished; i++) { if (g.player.prog > g.W.sFinish - 40) g.setAuto(false, true); g.tick(1 / 60); } g.pauze(false); }); await p.waitForFunction(() => !document.getElementById('endScr').classList.contains('hide')); await p.waitForTimeout(600); await foto(p, 'beker-' + wat.replace(' ', '-'));
    const e = await p.evaluate(() => { const k = [...document.querySelectorAll('#konf i')].map((x) => parseFloat(x.style.getPropertyValue('--dy'))); return { knop: ['nextP', 'cupNext'].map((i) => document.getElementById(i)).find((x) => !x.classList.contains('hide')).textContent, tekst: document.getElementById('endScr').innerText.replace(/\s+/g, ' '), val: k.length ? Math.min(...k) : 0, hoog: innerHeight }; });
    if (mij) { ok(/VOLGENDE BEKER|NEXT CUP/.test(e.knop) && /GOUD|GOLD/.test(e.tekst), `beker: gewonnen, en de grote knop zegt ${e.knop}`); ok(e.val >= e.hoog, `beker: de confetti valt tot onder het scherm (${e.val} van ${e.hoog})`); }
    else ok(/VOLGENDE PISTE|NEXT SLOPE/.test(e.knop) && /eerste drie|first three/.test(e.tekst), `beker: geen beker, en er staat wie er een wint (${e.knop}; ${e.tekst.slice(0, 60)})`);
    await p.evaluate((id) => document.getElementById(id).click(), mij ? 'cupNext' : 'nextP'); await p.waitForFunction(([id, menu]) => (window.__game.state === 'menu') === menu && !window.__game.bouwt && window.__game.PISTE === id, mij ? ['alm', true] : ['spelen', false], { timeout: 25000 }).catch(() => {}); const na = await p.evaluate(() => [window.__game.modus, window.__game.PISTE]); ok(na.join() === (mij ? 'beker,alm' : 'race,spelen'), `beker: daarna ${mij ? 'staat' : 'rijd je'} ${na.join(', ')}${mij ? ' klaar' : ''}`); await c.close();
  }
}
async function kristal() {
  const { c, p } = await open('vrij', 'flachau', '{"n":12,"start":3}'); await p.waitForTimeout(900); const I = ['klok', 'krisTel', 'spd', 'lead', 'koers', 'prog', 'pauseBtn', 'klein'];
  const los = (v) => { let u = ''; for (let i = 0; i < v.length; i++) for (let k = i + 1; k < v.length; k++) if (raakt(v[i], v[k]) && (v[i].id !== 'klein' && v[k].id !== 'klein' || v[i].t && v[k].t)) u += ` ${v[i].id}+${v[k].id}`; return u; };
  let v = await zie(p, I); await foto(p, 'kristal-1start'); ok(v[0].aan && v[1].aan && v[1].t === '0/10' && Math.abs((v[1].x + v[1].r) / 2 - bw / 2) < 6 && v[2].aan && !v[4].aan, `kristal: de klok links, 0/10 in het midden, je snelheid rechts, en geen plaats (je rijdt alleen)`);
  ok(v[3].aan && v[3].past && /kristal|crystal/i.test(v[3].t), `kristal: één regel zegt wat je moet doen (${v[3].t})`); ok(!los(v), `kristal: niets ligt over elkaar${los(v)}`);
  await p.evaluate(() => { const g = window.__game; g.pauze(true); g.setAuto(false, true); for (let i = 0; i < 60 * 4; i++) g.tick(1 / 60); const q = g.R.stars.find((x) => !x.got && !x.path && !x.up), r = g.player; r.path = q.path; r.s = q.s - 14; r.d = q.d; r.vd = 0; r.v = 22; for (let i = 0; i < 90 && !q.got; i++) g.tick(1 / 60); g.pauze(false); }); await p.waitForTimeout(400); v = await zie(p, I); await foto(p, 'kristal-2een');
  ok(v[1].t === '1/10' && !v[3].aan, `kristal: na je eerste staat er ${v[1].t} en is de regel weg (${v[7].t})`); ok(!los(v), `kristal: nog altijd niets over elkaar${los(v)}`);
  await p.evaluate(() => { const g = window.__game; g.pauze(true); g.setAuto(true, false); for (let i = 0; i < 60 * 240 && g.state === 'race'; i++) g.tick(1 / 60); g.pauze(false); }); await p.waitForFunction(() => !document.getElementById('endScr').classList.contains('hide')); await p.waitForTimeout(500); await foto(p, 'kristal-3eind');
  const e = await p.evaluate(() => document.getElementById('resPlace').textContent.trim() + ' | ' + document.getElementById('endScr').textContent.replace(/\s+/g, ' ')); ok(/^1\/10/.test(e) && /nieuw kristal|new crystal/i.test(e), 'kristal: op het einde ' + e.slice(0, 90)); await c.close();
}
async function vrij() {
  // een kind dat nooit een trick deed: het leest de tip, en doet na een halve seconde wat er staat. Loslaten doet het nooit op tijd.
  const { c, p } = await open('vrij', 'vrij', '{"n":0,"start":3}'); ok(await p.evaluate(() => !document.getElementById('vrijKaart').classList.contains('on')), 'vrij: wie nog leert, ziet eerst geen doelen');
  await p.evaluate(() => { const g = window.__game; g.pauze(true); g.setAuto(false, true); window._t = g.view.render.bind(g.view); g.view.render = () => {}; });
  const rij = (stop, los) => p.evaluate(([stop, los]) => {
    const g = window.__game, W = g.W, F = {}, M = window._les = window._les || { was: '', sinds: 0, tips: [], val: 0 }, f = new Function('g', 'S', 'return ' + stop);
    for (let i = 0; i < 60 * 130; i++) {
      const r = g.player, S = g.coach.state(), lip = W.lips.find((l) => l.s > r.s - 5), k = W.main.kAt(r.s + r.v * 0.35), wil = (lip ? lip.d : 0) - r.d - (r.vd || 0) * 0.25 - k * r.v * r.v * 0.06, tk = r.air && r.tk;
      if (S.text !== M.was) { M.was = S.text; M.sinds = r.time; if (S.text && !M.tips.includes(S.text)) M.tips.push(S.text); }
      const leest = S.cur && S.cur !== 'ok' && r.time - M.sinds > 0.45, twee = /2/.test(S.text) || M.twee && tk; if (!tk) M.twee = false; else if (leest && /2/.test(S.text)) M.twee = true;
      let L = !tk && wil < -0.6, R = !tk && wil > 0.6; if (tk && (leest || M.vast)) { M.vast = true; R = true; L = !!twee; } if (!tk) M.vast = false; if (los && tk && r.tk.rest <= 0.5) L = R = false;
      g.feet.l = L; g.feet.r = R; g.tick(1 / 60); W.main.at(r.s, F); g.coach.frame(1 / 60, { state: g.state, auto: false, p: r, feet: g.feet, F, W }); if ((r.ev || []).includes('trickfail')) M.val++;
      if (f(g, g.coach.state())) return { t: +r.time.toFixed(1), tip: g.coach.state().text, tips: M.tips, val: M.val, L: g.coach.state().L, n: r.tricksN, pts: r.trickPts, crash: r.crashes };
    }
    return null;
  }, [stop, !!los]);
  const beeld = async (naam) => { await p.evaluate(() => { const g = window.__game; g.view.resetCamera(); for (let i = 0; i < 3; i++) window._t(g.R, 1 / 60); }); await p.waitForTimeout(250); await foto(p, 'vrij-' + naam); };
  const een = await rij("S.cur === 'kom' && !g.player.air"); ok(een && een.t < 14, `vrij: de les begint bij je eerste rug, na ${een && een.t} s: ${een && een.tip}`); await beeld('1tip'); { const [tip, spd, dist, stars] = await zie(p, ['tip', 'spd', 'dist', 'stars']); ok(tip.aan && tip.past, 'vrij: de tip past in beeld'); ok(dist.aan && dist.past && spd.aan && stars.aan && !raakt(dist, spd) && !raakt(dist, stars), 'vrij: je punten in het midden, je vlokken links, je snelheid rechts'); }
  const los = await rij("g.player.air && g.player.tk && g.player.tk.rest <= 0.5"); await beeld('2los'); const lb = await p.evaluate(() => { const e = document.getElementById('footR'); return [e.dataset.t || '', e.classList.contains('los')]; }); ok(los && lb[1] && /LOS|LET GO/.test(lb[0]), `vrij: een halve tel voor de landing staat er ${lb[0]} boven je duim`);
  const kan = await rij("S.L.kom >= 3 && S.L.grab >= 2"); ok(kan && kan.val === 0 && kan.crash === 0, `vrij: na ${kan && kan.t} s kan je draaien en grabben, zonder te vallen (${kan && kan.n} tricks, ${kan && kan.pts} punten)`); ok(kan && kan.tips.length >= 5, 'vrij: de tips: ' + (kan && kan.tips.join(' / ')));
  const na = await rij('g.player.time > ' + ((kan ? kan.t : 0) + 14)); ok(na && !na.tip && na.tips.length === kan.tips.length, 'vrij: daarna stopt de les');   // twee of drie ruggen verder: geen tip meer
  await c.close();
  // wie het al kan: de doelen bij de start, en te laat loslaten is weer een val
  const { c: c2, p: q } = await open('vrij', 'vrij', '{"n":9,"start":3,"kom":3,"grab":2}'); await q.waitForTimeout(700); const [k] = await zie(q, ['vrijKaart']); await foto(q, 'vrij-3doelen'); ok(k.aan && k.past && (await q.evaluate(() => document.querySelectorAll('#vrijKaart > span').length)) === 3, `vrij: wie het al kan, ziet drie doelen bij de start (${k.t})`);
  const v = await q.evaluate(() => { const g = window.__game, W = g.W; g.pauze(true); g.setAuto(false, true); g.view.render = () => {}; for (let i = 0; i < 60 * 60; i++) { const r = g.player, lip = W.lips.find((l) => l.s > r.s - 5), wil = (lip ? lip.d : 0) - r.d - (r.vd || 0) * 0.25 - W.main.kAt(r.s + r.v * 0.35) * r.v * r.v * 0.06, tk = r.air && r.tk; g.feet.l = !tk && wil < -0.6; g.feet.r = tk ? r.airT > 0.1 : wil > 0.6; g.tick(1 / 60); if (r.crashes > 0) return +r.time.toFixed(1); } return 0; }); ok(v > 0, `vrij: wie het kan en toch te laat loslaat, valt (na ${v} s)`); await c2.close();
}
for (const x of alle) await (x === 'beker' ? beker() : x === 'vrij' ? vrij() : x === 'kristal' ? kristal() : feest(x));
await b.close(); srv.close(); console.log(fout ? fout + ' fout' : `modi ${alle.join(' ')} ${bw}x${bh} 0 fout`); process.exit(fout ? 1 : 0);
