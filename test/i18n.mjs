// Zoekt Nederlandse teksten in src/ die nog geen Engelse vertaling hebben: node test/i18n.mjs
import { readFileSync, readdirSync } from 'node:fs';
const d = new URL('../src/', import.meta.url).pathname, EN = readdirSync(d).filter((x) => x === 'i18n.js' || x === 'en2.js' || /^en-/.test(x)), i = EN.map((x) => readFileSync(d + x, 'utf8')).join('\n');
const have = new Set([...i.matchAll(/"((?:[^"\\]|\\.)*)"\s*:/g)].map((m) => m[1].replace(/\\"/g, '"')).concat([...i.matchAll(/'((?:[^'\\]|\\.)*)'\s*:/g)].map((m) => m[1])));
const need = new Map();
for (const f of readdirSync(d).filter((x) => x.endsWith('.js') && !EN.includes(x))) {
  const s = readFileSync(d + f, 'utf8');
  for (const m of s.matchAll(/\bt\(\s*'((?:[^'\\]|\\.)*)'/g)) { const k = m[1].replace(/\\'/g, "'"); if (/[a-z]/i.test(k) && !have.has(k)) need.set(k, f); }
  for (const m of s.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) if (m[1].trim() && !have.has(m[1])) need.set(m[1], f);
}
// t(iets ? 'één' : 'ander'): allebei de teksten tellen
for (const f of readdirSync(d).filter((x) => x.endsWith('.js') && !EN.includes(x))) for (const m of readFileSync(d + f, 'utf8').matchAll(/\bt\([^'"`;]{1,90}\?\s*'((?:[^'\\]|\\.)*)'\s*:\s*'((?:[^'\\]|\\.)*)'/g)) for (const x of [m[1], m[2]]) { const k = x.replace(/\\'/g, "'"); if (/[a-z]{2}/i.test(k) && !have.has(k)) need.set(k, f); }
// teksten die als gegevens in tabellen staan: pistes, bergen, dagregels, rad, opdrachten, stickers, dieren
const { TRACKS } = await import('../src/track.js'), { REGELS } = await import('../src/virtueel.js'), { PRIJS, POOL } = await import('../src/dag.js'), { DIEREN } = await import('../src/stickers.js'), { BERGEN } = await import('../src/beker.js'), { JAGERS } = await import('../src/dieren.js');
const { TRUC } = await import('../src/baas.js');
const wil = (k, f) => { if (typeof k === 'string' && /[a-z]{2}/i.test(k) && !have.has(k)) need.set(k, f); };
const borden = (o, f) => { if (Array.isArray(o)) o.forEach((x) => (x && x.warn ? x.warn.forEach((w) => wil(w[2], f)) : 0, borden(x, f))); else if (o && typeof o === 'object') { if (o.warn) o.warn.forEach((w) => wil(w[2], f)); Object.values(o).forEach((x) => typeof x === 'object' && borden(x, f)); } };
for (const [id, tr] of Object.entries(TRACKS)) { for (const v of ['name', 'btn', 'sub', 'hook']) wil(tr[v], id); borden([tr.course, tr.short, tr.straight], id); }
for (const b of BERGEN) { wil(b.naam, 'beker'); wil(b.name, 'beker'); }
for (const r of [...REGELS, ...Object.values(PRIJS)]) for (const k of ['naam', 'een', 'zin', 'zin1']) wil(r[k], 'dag');
for (const o of POOL) wil(o[1], 'opdracht'); for (const [, n] of Object.values(DIEREN).flat()) wil(n, 'sticker'); for (const j of Object.values(JAGERS)) { wil(j[0], 'jager'); wil(j[1], 'jager'); wil(j[2], 'jager'); }
for (const x of Object.values(TRUC)) wil(x.roep, 'baas');
{ const { HUIS, GAST } = await import('../src/pistemaker.js'), { regel } = await import('../src/virtueel.js'); for (const q of [...HUIS, ...GAST]) wil(q[1], 'pistemaker'); for (const k of ['naam', 'zin']) wil(regel('nieuw')[k], 'pistemaker'); }
const { PRIJZEN } = await import('../src/prijzen.js'); for (const q of PRIJZEN) { wil(q[1], 'prijs'); wil(q[2], 'prijs'); }
// de expedities (expeditie.js) en de opdrachten op het lint (exphud.js)
const { EXPEDITIES } = await import('../src/expeditie.js');
for (const X of Object.values(EXPEDITIES)) { wil(X.naam, 'expeditie'); for (const q of X.ritten) for (const k of ['naam', 'zeg', 'uit']) wil(q[k], 'expeditie ' + X.id); }
{ const m = readFileSync(d + 'exphud.js', 'utf8').match(/const OPDRACHT = (\{[\s\S]*?\n\});/); for (const v of Object.values(new Function('return ' + m[1])())) wil(v, 'exphud'); }
// wat de dieren roepen (main.js) en de pistedoelen (doelen.js): losse tabellen, dus uit de broncode gelezen
{ const uit = (f, naam) => { const x = readFileSync(d + f, 'utf8').match(new RegExp('const ' + naam + ' = (\\{[\\s\\S]*?\\n?\\});\\s')); return x ? new Function('return ' + x[1])() : (need.set(naam + ' niet gevonden', f), {}); };
  for (const n of ['DIERTXT', 'VELTXT', 'PLUKTXT']) for (const v of Object.values(uit('main.js', n))) wil(v, n); for (const v of Object.values(uit('doelen.js', 'TXT')).flat()) wil(v, 'doel'); }
const html = readFileSync(d + 'index.template.html', 'utf8').replace(/<div[^>]*id="tune[\s\S]*?<\/header>/i, '').replace(/<(script|style)[\s\S]*?<\/\1>/g, '');
for (const m of html.matchAll(/>([^<>]{3,})</g)) { const k = m[1].trim(); if (/[a-z]{3}/i.test(k) && !/^(SLEDDOR|START|OK|GO!)$/i.test(k)) wil(k, 'html'); }
for (const [k, f] of need) console.log(f + ': ' + k);
console.log(need.size ? need.size + ' teksten zonder vertaling' : 'alles vertaald');
