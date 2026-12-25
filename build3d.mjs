// Bouwt de 3D-proef: hetzelfde spel (src/main.js en alles wat het gebruikt), maar met src/view3d.js in de plaats van src/view.js.
// Schrijft docs/index.html: sinds 7 dec 2026 opent de gezinslink de 3D-versie. De grijze versie (build.mjs) staat op docs/grijs/.
// De modellen staan los in docs/assets/ (zie tools3d/lod.mjs). docs/3d/index.html stuurt oude /3d/-links door naar de hoofdlink.
import { build } from 'esbuild';
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { ALIAS } from './src/kamers.js';
const swap = { name: 'view3d', setup(b) { b.onResolve({ filter: /^\.\/view\.js$/ }, (a) => ({ path: resolve(a.resolveDir, 'view3d.js') })); } };
// (16 dec) createImageBitmap staat uit: de 3D-modellen laden hun plaatjes dan als gewone afbeelding. Op iPhone en iPad kwamen plaatjes die via
// createImageBitmap geladen zijn soms zwart terug (krap geheugen, of na wisselen naar een andere app): zwarte mannetjes en sleeën.
// Versiestempel (17 dec): dag en uur van deze build, Belgische tijd. Staat onderaan bij Instellingen en in de ?fps-regel: zo zie je op elk toestel welke versie er echt draait.
const STAMP = (() => { const p = Object.fromEntries(new Intl.DateTimeFormat('nl-BE', { timeZone: 'Europe/Brussels', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).map((x) => [x.type, x.value])); return `${p.day} ${String(p.month).replace('.', '')} ${p.hour}:${p.minute}`; })();
const r = await build({ define: { __STAGE__: '5', __BUILD__: JSON.stringify(STAMP), createImageBitmap: 'undefined' }, entryPoints: ['src/main.js'], bundle: true, minify: !process.env.LEES, format: 'iife', write: false, target: ['safari15'], legalComments: 'none', loader: { '.mp3': 'base64' }, plugins: [swap] });
// (16 dec) Het spel start twee beeldjes na het inlezen: zo staat het laadscherm (#splash) al op het scherm vóór de zware start van de 3D-motor.
// Tests (navigator.webdriver) starten meteen; de wekker is de noodrem voor een tabblad dat op de achtergrond opent.
const boot = `(()=>{let b=0;const go=()=>{if(b++)return;${r.outputFiles[0].text}};if(navigator.webdriver)go();else{requestAnimationFrame(()=>requestAnimationFrame(go));setTimeout(go,700);}})();`;
const js = boot.replace(/<\/script/gi, '<\\/script');
// (25 dec) Bewaren op het toestel: in de pagina staat van elk bestand in docs/assets/ welke inhoud het heeft (de eerste acht tekens van SHA-256), en docs/sw.js (src/sw.js) haalt enkel wat veranderde.
const lijst = {}; const loop = (map) => { for (const d of readdirSync(map, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) { const p = `${map}/${d.name}`; if (d.isDirectory()) loop(p); else lijst[p.slice(5)] = createHash('sha256').update(readFileSync(p)).digest('hex').slice(0, 8); } };
loop('docs/assets');
writeFileSync('docs/sw.js', (await build({ entryPoints: ['src/sw.js'], minify: true, write: false, target: ['safari15'], legalComments: 'none' })).outputFiles[0].text);
const html = readFileSync('src/index.template.html', 'utf8').replace('/*LIJST*/', () => JSON.stringify(lijst)).replace('/*BUNDLE*/', () => js);
writeFileSync('docs/index.html', html);
// Korte links (src/kamers.js): docs/<NAAM>/index.html stuurt door naar de kamer met de echte code, en docs/404.html vangt andere schrijfwijzen
// op (/vanlaer, /Vanlaer): GitHub Pages toont 404.html voor elk adres dat niet bestaat. Onbekende adressen gaan gewoon naar het spel.
const kop = '<!doctype html>\n<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Sleerace">\n<title>Sleerace</title>\n';
for (const [naam, code] of Object.entries(ALIAS)) {
  mkdirSync(`docs/${naam}`, { recursive: true });
  writeFileSync(`docs/${naam}/index.html`, `${kop}<script>(function(){var q=new URLSearchParams(location.search);q.set('k','${code}');location.replace('../?'+q+location.hash);})();</script>\n</head><body><a href="../?k=${code}">Naar Sleerace</a></body></html>\n`);
}
writeFileSync('docs/404.html', `${kop}<script>(function(){var A=${JSON.stringify(ALIAS)},s=location.pathname.split('/').filter(Boolean),n=(s[s.length-1]||'').toUpperCase().replace(/[^A-Z0-9]/g,''),base=/\\.github\\.io$/.test(location.hostname)&&s.length?'/'+s[0]+'/':'/';if(location.pathname===base)return;var q=new URLSearchParams(location.search);if(A[n])q.set('k',A[n]);var t=q.toString();location.replace(base+(t?'?'+t:'')+location.hash);})();</script>\n</head><body><a href="./">Naar Sleerace</a></body></html>\n`);
console.log('3D docs/index.html', (html.length / 1024).toFixed(0), 'KB');
