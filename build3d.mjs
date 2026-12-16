// Bouwt de 3D-proef: hetzelfde spel (src/main.js en alles wat het gebruikt), maar met src/view3d.js in de plaats van src/view.js.
// Schrijft docs/index.html: sinds 7 dec 2026 opent de gezinslink de 3D-versie. De grijze versie (build.mjs) staat op docs/grijs/.
// De modellen staan los in docs/assets/ (zie tools3d/lod.mjs). docs/3d/index.html stuurt oude /3d/-links door naar de hoofdlink.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const swap = { name: 'view3d', setup(b) { b.onResolve({ filter: /^\.\/view\.js$/ }, (a) => ({ path: resolve(a.resolveDir, 'view3d.js') })); } };
const r = await build({ define: { __STAGE__: '5' }, entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: ['safari15'], legalComments: 'none', loader: { '.mp3': 'base64' }, plugins: [swap] });
// (16 dec) Het spel start twee beeldjes na het inlezen: zo staat het laadscherm (#splash) al op het scherm vóór de zware start van de 3D-motor.
// Tests (navigator.webdriver) starten meteen; de wekker is de noodrem voor een tabblad dat op de achtergrond opent.
const boot = `(()=>{let b=0;const go=()=>{if(b++)return;${r.outputFiles[0].text}};if(navigator.webdriver)go();else{requestAnimationFrame(()=>requestAnimationFrame(go));setTimeout(go,700);}})();`;
const js = boot.replace(/<\/script/gi, '<\\/script');
const html = readFileSync('src/index.template.html', 'utf8').replace('/*BUNDLE*/', () => js);
writeFileSync('docs/index.html', html);
console.log('3D docs/index.html', (html.length / 1024).toFixed(0), 'KB');
