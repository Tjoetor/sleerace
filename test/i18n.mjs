// Zoekt Nederlandse teksten in src/ die nog geen Engelse vertaling hebben: node test/i18n.mjs
import { readFileSync, readdirSync } from 'node:fs';
const d = new URL('../src/', import.meta.url).pathname, i = readFileSync(d + 'i18n.js', 'utf8') + readFileSync(d + 'en2.js', 'utf8');
const have = new Set([...i.matchAll(/"((?:[^"\\]|\\.)*)"\s*:/g)].map((m) => m[1].replace(/\\"/g, '"')).concat([...i.matchAll(/'((?:[^'\\]|\\.)*)'\s*:/g)].map((m) => m[1])));
const need = new Map();
for (const f of readdirSync(d).filter((x) => x.endsWith('.js') && x !== 'i18n.js' && x !== 'en2.js')) {
  const s = readFileSync(d + f, 'utf8');
  for (const m of s.matchAll(/\bt\(\s*'((?:[^'\\]|\\.)*)'/g)) { const k = m[1].replace(/\\'/g, "'"); if (/[a-z]/i.test(k) && !have.has(k)) need.set(k, f); }
  for (const m of s.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) if (m[1].trim() && !have.has(m[1])) need.set(m[1], f);
}
for (const [k, f] of need) console.log(f + ': ' + k);
console.log(need.size ? need.size + ' teksten zonder vertaling' : 'alles vertaald');
