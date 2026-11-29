// Bouwt de 3D-proef: hetzelfde spel (src/main.js en alles wat het gebruikt), maar met src/view3d.js in de plaats van src/view.js.
// Schrijft alleen docs/3d/index.html; de grijze versie (build.mjs → dist/ en docs/index.html) blijft onaangeroerd.
// De modellen staan los in docs/3d/assets/ (zie tools3d/lod.mjs).
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const swap = { name: 'view3d', setup(b) { b.onResolve({ filter: /^\.\/view\.js$/ }, (a) => ({ path: resolve(a.resolveDir, 'view3d.js') })); } };
const r = await build({ define: { __STAGE__: '5' }, entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: ['safari15'], legalComments: 'none', plugins: [swap] });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = readFileSync('src/index.template.html', 'utf8').replace('/*BUNDLE*/', () => js).replace(/<title>([^<]*)<\/title>/, (m, t) => `<title>${t} · 3D-proef</title>`);
mkdirSync('docs/3d', { recursive: true });
writeFileSync('docs/3d/index.html', html);
console.log('3D-proef docs/3d/index.html', (html.length / 1024).toFixed(0), 'KB');
