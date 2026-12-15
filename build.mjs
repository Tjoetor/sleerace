import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const STAGE = Number(process.argv[2] || 5);
const r = await build({ define: { __STAGE__: String(STAGE) }, entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: ['safari15'], legalComments: 'none', loader: { '.mp3': 'base64' } });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = readFileSync('src/index.template.html', 'utf8').replace('/*BUNDLE*/', () => js).replace(/<title>([^<]*)<\/title>/, (m, t) => `<title>${t} · grijs</title>`);
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html);
mkdirSync('docs/grijs', { recursive: true }); writeFileSync('docs/grijs/index.html', html.replace(/href="(favicon|apple-touch-icon)\.png"/g, 'href="../$1.png"'));   // de iconen staan in docs/, niet in docs/grijs/   // grijze versie op /grijs/ (de gezinslink opent sinds 7 dec de 3D-versie)
console.log('stap', 'abcde'[STAGE - 1], 'dist/index.html', (html.length / 1024).toFixed(0), 'KB');
