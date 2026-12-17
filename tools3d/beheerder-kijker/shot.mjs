// node pb/shot.mjs "<query>,<uit>" ...   (beelden in /home/user/work/pb/out; bron pb/v.js)
import { createRequire } from 'node:module'; import { createServer } from 'node:http'; import { readFileSync, existsSync, mkdirSync } from 'node:fs'; import { execSync } from 'node:child_process';
const W = +(process.env.W || 1600), H = +(process.env.H || 460), DSF = +(process.env.DSF || 1);
execSync(`NODE_PATH=/home/user/sleerace/node_modules npx esbuild /home/user/work/pb/v.js --bundle --outfile=/home/user/work/pb/bundle.js --log-level=error`, { cwd: '/home/user/sleerace', stdio: 'inherit' });
const require = createRequire('/opt/npm-tools/node_modules/'); const { chromium } = require('playwright');
mkdirSync('/home/user/work/pb/out', { recursive: true });
const srv = createServer((q, s) => { const p = q.url.split('?')[0]; const f = p.startsWith('/assets/') ? '/home/user/sleerace/docs' + p : p.startsWith('/bl/') ? '/home/user/work/pb' + p : p === '/bundle.js' ? '/home/user/work/pb/bundle.js' : null;
  if (p === '/') { s.setHeader('content-type', 'text/html'); return s.end('<!DOCTYPE html><html><body style="margin:0;overflow:hidden"><script src="bundle.js"></script></body></html>'); }
  if (!f || !existsSync(f)) { s.statusCode = 404; return s.end(); } s.end(readFileSync(f)); }).listen(0);
const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: DSF }); pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => { if (m.type() === 'error' || m.text().startsWith('#')) console.log('CE', m.text()); });
for (const spec of process.argv.slice(2)) { const [qs, out] = spec.split(','); await pg.goto(`http://localhost:${srv.address().port}/?${qs}`); await pg.waitForFunction(() => window.done, null, { timeout: 120000 }); await pg.screenshot({ path: `/home/user/work/pb/out/${out}.png` }); }
await br.close(); srv.close();
