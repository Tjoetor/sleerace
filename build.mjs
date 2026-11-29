import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const STAGE = Number(process.argv[2] || 5);
const r = await build({ define: { __STAGE__: String(STAGE) }, entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: ['safari15'], legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = readFileSync('src/index.template.html', 'utf8').replace('/*BUNDLE*/', () => js);
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html);
mkdirSync('docs', { recursive: true }); writeFileSync('docs/index.html', html);   // docs/ is wat de website toont
console.log('stap', 'abcde'[STAGE - 1], 'dist/index.html', (html.length / 1024).toFixed(0), 'KB');
