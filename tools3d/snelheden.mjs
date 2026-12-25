// De server houdt ritten tegen die niemand echt kan rijden: sneller dan 1,2 keer de baas van die piste (tabel SNEL in sleddor-dev, src/sbord.js).
// Dit maakt die tabel uit de ritten van de bazen, en kijkt of de server nog hetzelfde weet als het spel (ook de woordenlijsten van de bijnamen).
//   node tools3d/snelheden.mjs         de tabel, klaar om in sbord.js te plakken
//   node tools3d/snelheden.mjs kijk    klopt de server nog? Doen na nieuwe pistes, na tools3d/tijden.mjs en na een wijziging aan bijnaam.js (sleddor-dev staat naast deze map; anders WORKER=<map>)
import { readFileSync } from 'node:fs';
globalThis.localStorage = { getItem: () => null, setItem() {} }; globalThis.location = { search: '' };
const { TIJDEN } = await import('../src/tijden.js'), hier = new URL('..', import.meta.url).pathname;
const SNEL = Object.fromEntries(Object.keys(TIJDEN).map((p) => { const { g } = JSON.parse(readFileSync(`${hier}docs/assets/tijd/${p}.json`, 'utf8')); return [p, Math.round(Number(g.k.split('.').pop()) / g.t * 10)]; }));   // meter per baan gedeeld door de tijd van de baas, in dm/s
if (process.argv[2] !== 'kijk') { console.log(`const SNEL={${Object.entries(SNEL).map(([p, v]) => p + ':' + v).join(',')}}`); process.exit(0); }

let fout = 0; const ok = (v, wat) => { console.log((v ? 'ok    ' : 'FOUT  ') + wat); if (!v) fout++; };
const bron = readFileSync((process.env.WORKER || hier + '../sleddor-dev') + '/src/sbord.js', 'utf8');
const daar = Object.fromEntries([...bron.match(/const SNEL=\{([^}]*)\}/)[1].matchAll(/(\w+):(\d+)/g)].map((m) => [m[1], Number(m[2])]));
const weg = Object.keys(SNEL).filter((p) => !daar[p]), oud = Object.keys(daar).filter((p) => !SNEL[p]), anders = Object.keys(SNEL).filter((p) => daar[p] && Math.abs(daar[p] / SNEL[p] - 1) > 0.03);
ok(!weg.length, `elke piste staat in de tabel van de server${weg.length ? ': niet ' + weg.join(' ') : ` (${Object.keys(SNEL).length})`}`); ok(!oud.length, 'geen pistes die niet meer bestaan' + (oud.length ? ': ' + oud.join(' ') : ''));
ok(!anders.length, 'de bazen rijden nog even snel' + (anders.length ? ': ' + anders.map((p) => `${p} ${daar[p]} is nu ${SNEL[p]}`).join(', ') : ''));
const spel = [...readFileSync(hier + 'src/bijnaam.js', 'utf8').match(/const WOORD = \{[\s\S]*?\n\};/)[0].matchAll(/'([^']+)'\.split/g)].map((m) => m[1]), server = [...bron.match(/const WOORD=\[[\s\S]*?\.map\(/)[0].matchAll(/'([^']{20,})'/g)].map((m) => m[1]);
ok(spel.length === 4 && spel.every((s, i) => s === server[i]), 'de server kent dezelfde bijnamen als het spel');
const stuk = (s) => s.slice(s.indexOf('\n', s.indexOf('// >>>')), s.indexOf('// <<<')).trim(), namen = [hier + 'src/naamfilter.js', (process.env.WORKER || hier + '../sleddor-dev') + '/src/namen.js'].map((p) => stuk(readFileSync(p, 'utf8')));
ok(namen[0].length > 1000 && namen[0] === namen[1], 'de server houdt dezelfde namen tegen als het spel');
console.log(fout ? `${fout} FOUTEN` : 'alles ok'); process.exit(fout ? 1 : 0);
