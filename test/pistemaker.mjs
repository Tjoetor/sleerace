// De kalender van de pistemaker (src/pistemaker-dagen.js): elke dag een gemaakte piste, vooraf nagereden.
//   node test/pistemaker.mjs                       klopt de kalender nog? Zegt ook welke dagen anders werden doordat iemand een gewone piste veranderde
//   node test/pistemaker.mjs meet [k/n] [dagen]     rijdt de dagen opnieuw (bv. meet 1/4, of meet 1/1 105,1031) en zegt wat er mis is
//   node test/pistemaker.mjs maak <k/n> <map>       zoekt voor elke dag de eerste baan die goed is (rekent lang: verdeel over n processen; wat klaar is, blijft bewaard in <map>)
//   node test/pistemaker.mjs schrijf <map>          zet het resultaat in src/pistemaker-dagen.js en test/pistemaker/stand.json
import fs from 'node:fs';
import { meet, mis, TRACKS } from './pistemaker/meet.mjs';
import { VAST, SEIZOEN, PAREN, NOOIT, ANDERS, RUIL } from './pistemaker/kalender.mjs';
const { HUIS, GAST, maakId, maakPiste } = await import('../src/pistemaker.js'), { bergVan } = await import('../src/beker.js'), { REGELS, dagNr } = await import('../src/virtueel.js'), { zonderSneeuw } = await import('../src/spullen.js');
const [, , wat = 'kijk', a1 = '', a2 = ''] = process.argv, STAND = new URL('./pistemaker/stand.json', import.meta.url), BRON = new URL('../src/pistemaker-dagen.js', import.meta.url);
const FEEST = [1224, 1225, 1231, 101], EERSTE = 20261226;   // op een feestdag ligt de piste al vast (virtueel.js)
const LETTER = { nieuw: 'n', koe: 'k', turbo: 't', spiegel: 's', reus: 'r', platen: 'p', nacht: 'd', bal: 'b', mini: 'm', ram: 'a', glad: 'g', ster: 'c' };
const huizen = HUIS.map((q) => q[0]), gasten = GAST.map((q) => q[0]), pad = (n) => String(n).padStart(2, '0');
const warm = (h) => zonderSneeuw({ mood: TRACKS[h].mood, basis: TRACKS[h].decor || TRACKS[h].beeld || h });
const mag = (h, g) => !(NOOIT[g] || []).includes(h) && !((g === 'fort' || g === 'breker') && warm(h));
// een vingerafdruk van de baan, zonder de borden (die hangen van de taal af) en de poorten (enkel beeld)
const vinger = (h, g, w) => { const s = JSON.stringify(maakPiste({ h: HUIS[huizen.indexOf(h)], g: GAST[gasten.indexOf(g)], worp: w }, TRACKS), (k, v) => (['warn', 'name', 'btn', 'sub', 'hook', 'sticker', 'torii'].includes(k) ? undefined : v)); let x = 5381; for (let i = 0; i < s.length; i++) x = (Math.imul(x, 33) ^ s.charCodeAt(i)) | 0; return (x >>> 0).toString(36); };

// ---------- wie op welke dag ----------
function kies() {
  let z = 20261224; const r = () => { z |= 0; z = z + 0x6D2B79F5 | 0; let u = Math.imul(z ^ z >>> 15, 1 | z); u = u + Math.imul(u ^ u >>> 7, 61 | u) ^ u; return ((u ^ u >>> 14) >>> 0) / 4294967296; };
  const dagen = []; for (let i = 0; i < 365; i++) { const d = new Date(Date.UTC(2026, 11, 28 + i)); dagen.push({ i, md: (d.getUTCMonth() + 1) * 100 + d.getUTCDate(), jmd: d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(), week: d.getUTCDay() }); }
  dagen.push({ i: 365, md: 229, jmd: 20280229, week: 2 });   // 29 februari: enkel in een schrikkeljaar
  const vast = new Map(VAST.map(([md, h, g]) => [md, [h, g]])), op = dagen.map((d) => (FEEST.includes(d.md) ? null : vast.get(d.md))), paar = new Set(VAST.map(([, h, g]) => h + g)), keer = {};
  const bij = (i, v, k, n) => { for (let j = Math.max(0, i - n); j <= Math.min(364, i + n); j++) if (op[j] && op[j][k] === v) return true; return false; }, laatst = (i, h) => { for (let j = i - 1; j >= 0; j--) if (op[j] && op[j][0] === h) return i - j; return 400; };
  const seizoen = (h, md) => { const s = SEIZOEN[h]; return !s || md >= s[0] || md <= s[1]; };
  for (const o of op) if (o) keer[o[1]] = (keer[o[1]] || 0) + 1;
  for (const d of dagen) {
    if (op[d.i] !== undefined) continue; const gister = d.i && op[d.i - 1] ? bergVan(op[d.i - 1][0]).id : '';
    let best = null;
    for (const ver of [44, 30, 18]) {
      for (const h of huizen) {
        if (!seizoen(h, d.md) || SEIZOEN[h] || bij(d.i, h, 0, ver) || bergVan(h).id === gister) continue; const l = PAREN[h].split(' '), oud = laatst(d.i, h);
        for (const g of [...l, ...gasten.filter((x) => !l.includes(x) && bergVan(x).id !== bergVan(h).id)]) {
          if (paar.has(h + g) || !mag(h, g) || bij(d.i, g, 1, 8)) continue; const n = l.indexOf(g), punt = (n < 0 ? 9 : n * 0.8) + (keer[g] || 0) * 0.55 - Math.min(80, oud) * 0.06 + r() * 2;
          if (!best || punt < best[2]) best = [h, g, punt];
        }
      }
      if (best) break;
    }
    if (!best) throw new Error('geen paar voor ' + d.jmd); op[d.i] = best.slice(0, 2); paar.add(best[0] + best[1]); keer[best[1]] = (keer[best[1]] || 0) + 1;
  }
  // de gekke regel: op woensdag, zaterdag en zondag, vanaf 2 januari. Elke regel komt even vaak langs
  const regels = REGELS.filter((q) => LETTER[q.id]), teller = Object.fromEntries(regels.map((q) => [q.id, 0])); let vorige = [];
  const uit = dagen.map((d) => {
    const o = op[d.i]; if (!o) return { ...d, vrij: true }; let regel = 'nieuw';
    if ([0, 3, 6].includes(d.week) && d.jmd >= 20270102) { const l = regels.filter((q) => !(q.niet || []).includes(o[0]) && !(q.niet || []).includes(o[1]) && !vorige.includes(q.id)).sort((x, y) => teller[x.id] - teller[y.id] || (x.id < y.id ? -1 : 1)); regel = l[Math.floor(r() * Math.min(3, l.length))].id; teller[regel]++; vorige = [regel, ...vorige].slice(0, 3); }
    const [an, gast] = (ANDERS[d.md] || regel).split(':'); return { ...d, h: o[0], g: gast || o[1], regel: an };
  });
  for (const [x, y] of RUIL) { const a = uit.find((d) => d.md === x), b = uit.find((d) => d.md === y), [h, g, regel] = [a.h, a.g, a.regel]; Object.assign(a, { h: b.h, g: b.g, regel: b.regel }); Object.assign(b, { h, g, regel }); }
  return uit;
}
const plek = (md) => { const D = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335]; return D[Math.floor(md / 100) - 1] + md % 100 - 1; };   // de hoeveelste dag van het jaar, met 29 februari erbij
const idVan = (d, w) => 'd' + String(d.jmd).slice(2) + maakId(d.h, d.g, w, d.regel), deel = (a) => (a || '1/1').split('/').map(Number);
const lees = async () => { const { DAGEN } = await import('../src/pistemaker-dagen.js'); return kies().map((d) => ({ ...d, w: d.vrij ? -1 : parseInt(DAGEN.slice(plek(d.md) * 6 + 4, plek(d.md) * 6 + 5), 36), code: DAGEN.slice(plek(d.md) * 6, plek(d.md) * 6 + 6) })); };

if (wat === 'lijst') { for (const d of kies()) console.log(d.jmd, d.vrij ? 'feestdag' : `${d.h}:${d.g} ${d.regel}`); }
if (wat === 'maak') {
  const [k, n] = deel(a1), f = `${a2}/dag-${k}-${n}.json`, klaar = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}, l = kies().filter((d, i) => !d.vrij && i % n === k - 1);
  for (const d of l) {
    const o = klaar[d.md]; if (o && o.h === d.h && o.g === d.g && o.regel === d.regel && o.vinger === vinger(d.h, d.g, o.w)) continue;
    let best = null, w = 0;
    for (; w < 36; w++) { const id = idVan(d, w); let q = meet(id, { ritten: 2, kind: false }), u = mis(q); if (!u.length) { q = meet(id); u = mis(q); if (!u.length) { best = { w, u, q }; break; } } if (!best || u.length < best.u.length) best = { w, u, q }; }
    klaar[d.md] = { h: d.h, g: d.g, regel: d.regel, w: best.w, vinger: vinger(d.h, d.g, best.w), mis: best.u, m: best.q.m, t: +best.q.t.toFixed(1) }; fs.writeFileSync(f, JSON.stringify(klaar)); console.log(d.jmd, `${d.h}:${d.g}:${best.w}:${d.regel}`, best.u.join(' · ') || 'goed', `${best.q.m} m, ${best.q.t.toFixed(0)} s`);
  }
  console.log('KLAAR', Object.keys(klaar).length);
}
if (wat === 'schrijf') {
  const klaar = Object.assign({}, ...fs.readdirSync(a1).filter((f) => /^dag-/.test(f)).map((f) => JSON.parse(fs.readFileSync(`${a1}/${f}`, 'utf8')))), code = Array(366).fill('------'), stand = {}; let fout = 0;
  for (const d of kies()) { if (d.vrij) continue; const o = klaar[d.md]; if (!o || o.h !== d.h || o.g !== d.g || o.regel !== d.regel) { console.log('nog niet gemaakt:', d.jmd); fout++; continue; } if (o.mis.length) console.log('niet helemaal goed:', d.jmd, `${o.h}:${o.g}:${o.w}`, o.mis.join(' · ')); code[plek(d.md)] = maakId(d.h, d.g, o.w, '').slice(2) + LETTER[d.regel]; stand[d.md] = o.vinger; }
  const rijen = []; for (let i = 0; i < 366; i += 20) rijen.push("  '" + code.slice(i, i + 20).join('') + "'");
  fs.writeFileSync(BRON, `// De kalender van de pistemaker: voor elke dag van het jaar (1 januari eerst, met 29 februari erbij) zes tekens: huis, gast, worp en regel (pistemaker.js).
// Gemaakt en nagereden door test/pistemaker.mjs, nooit met de hand. Elk jaar komt dezelfde piste op dezelfde dag terug, met een nieuwe ranking.
export const EERSTE = ${EERSTE};   // vanaf deze dag is de piste van de dag gemaakt; daarvoor was het een gewone piste met een gekke regel
const LETTER = { ${Object.entries(LETTER).map(([k, v]) => `${v}: '${k}'`).join(', ')} };
export const DAGEN = [
${rijen.join(',\n')},
].join('');
const BEGIN = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335];
// de piste van deze dag zonder de datum ervoor (mk1g001nieuw), of null als er geen gemaakte piste is
export function gemaakt(jjjjmmdd) {
  if (jjjjmmdd < EERSTE) return null;
  const n = (BEGIN[Math.floor(jjjjmmdd / 100) % 100 - 1] + jjjjmmdd % 100 - 1) * 6, c = DAGEN.slice(n, n + 6); return LETTER[c[5]] ? 'mk' + c.slice(0, 5) + LETTER[c[5]] : null;
}
`); fs.writeFileSync(STAND, JSON.stringify(stand)); console.log(`geschreven: ${Object.keys(stand).length} dagen${fout ? `, ${fout} ontbreken` : ''}`);
}
if (wat === 'meet') {
  const [k, n] = deel(a1), wel = a2 ? a2.split(',').map(Number) : null; let fout = 0, m = 0;
  for (const d of (await lees()).filter((q) => !q.vrij && (!wel || wel.includes(q.md))).filter((q, i) => i % n === k - 1)) { m++; const u = mis(meet(idVan(d, d.w))); if (u.length) { fout++; console.log('FOUT', d.jmd, `${d.h}:${d.g}:${d.w}:${d.regel}`, u.join(' · ')); } }
  console.log(`${m} dagen nagereden, ${fout} niet goed`); process.exit(fout ? 1 : 0);
}
if (wat === 'kijk') {
  const stand = JSON.parse(fs.readFileSync(STAND, 'utf8')), l = await lees(), anders = [], fout = []; let n = 0;
  for (const d of l) { if (d.vrij) { if (d.code !== '------') fout.push(d.jmd + ' is een feestdag'); continue; } n++; if (d.code !== maakId(d.h, d.g, d.w, '').slice(2) + LETTER[d.regel]) { fout.push(`${d.jmd}: ${d.code} is niet ${d.h}:${d.g}`); continue; } if (idVan(d, d.w).length > 24) fout.push(d.jmd + ': id te lang'); if (stand[d.md] !== vinger(d.h, d.g, d.w)) anders.push(d.md); }
  if (fout.length) console.log('FOUT\n  ' + fout.slice(0, 20).join('\n  ')); if (anders.length) console.log(`FOUT ${anders.length} dagen hebben een andere baan dan toen ze nagereden werden (een gewone piste is veranderd). Rij ze opnieuw: node test/pistemaker.mjs meet 1/1 ${anders.slice(0, 40).join(',')}\nMaak daarna een nieuwe kalender met maak en schrijf.`);
  console.log(`${n} dagen, ${fout.length + anders.length} fout`); process.exit(fout.length || anders.length ? 1 : 0);
}
