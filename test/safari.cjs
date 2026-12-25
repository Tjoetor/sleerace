// De tests in de motor van Safari (25 dec 2026). Alle iPhones en iPads gebruiken WebKit, ook in Chrome, en de gewone tests draaien in Chromium. Dit bestand
// doet zich voor als Playwright en stuurt WebKitGTK aan, zodat bijna elke test zonder wijziging ook daarin kan draaien:
//   apt-get install -y --no-install-recommends webkit2gtk-driver libwebkit2gtk-4.1-0 gstreamer1.0-plugins-good gstreamer1.0-libav
//   node build3d.mjs && node -r ./test/safari.cjs test/menu.mjs 390 844 1
// Hoe het werkt: de pagina staat in een iframe van precies de gevraagde maat, de test zijn eigen server krijgt er een stukje code bij (startscripts, fouten, afgeleide
// verzoeken), en klikken en toetsen gaan langs WebDriver, dus als echte muiskliks. Wat niet kan: CDP (geheugen meten), offline zetten, de crash van een pagina.
// Het is niet Safari op een iPhone zelf: geen aanraakscherm, geen balken van het toestel, geen Metal. Wel dezelfde indeling, lettertypes, CSS, JavaScript en WebGL-lagen.
const { spawn, spawnSync } = require('node:child_process'), http = require('node:http'), net = require('node:net'), fs = require('node:fs'), Module = require('node:module');
const wacht = (ms) => new Promise((r) => setTimeout(r, ms)), BINNEN = [];   // BINNEN: alle contexten, nummer = plaats
const MINI = '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser';

// ---- de server van de test: html krijgt de startscripts van zijn context mee (welke context: een koekje), en onder /__wk/ zitten onze eigen adressen
const echtMaak = http.createServer;
http.createServer = function (...a) {
  const doe = a.find((x) => typeof x === 'function'), rest = a.filter((x) => typeof x !== 'function');
  return echtMaak(...rest, (q, s) => {
    const c = BINNEN[+((/wkctx=(\d+)/.exec(q.headers.cookie || '') || [])[1] ?? -1)], u = q.url || '/';
    if (u.startsWith('/__wk/')) return eigen(q, s, u);
    if (!c) return doe(q, s);
    let soort = ''; const kop = s.setHeader.bind(s), klaar = s.end.bind(s), hoofd = s.writeHead.bind(s);
    s.setHeader = (k, v) => { if (/^content-type$/i.test(k)) soort = String(v); return /^(content-length|etag)$/i.test(k) && /html/.test(soort) ? s : kop(k, v); };
    s.writeHead = (st, h, h2) => { const o = { ...(typeof h === 'object' ? h : h2 || {}) }; for (const k in o) { if (/^content-type$/i.test(k)) soort = String(o[k]); } if (/html/.test(soort)) for (const k in o) if (/^content-length$/i.test(k)) delete o[k]; return hoofd(st, o); };
    s.end = (d, ...r) => { if (d && /html/.test(soort)) { let t = d.toString(); const x = '<script>' + c.voor() + '</script>'; t = /<head[^>]*>/i.test(t) ? t.replace(/<head[^>]*>/i, (m) => m + x) : x + t; return klaar(t, ...r); } return klaar(d, ...r); };
    return doe(q, s);
  });
};
Module.syncBuiltinESMExports();
const lijf = (q) => new Promise((k) => { let d = ''; q.on('data', (x) => { d += x; }); q.on('end', () => k(d)); });
async function eigen(q, s, u) {
  const m = /^\/__wk\/(\w+)\/?(\d+)?/.exec(u), c = BINNEN[+m[2]]; s.setHeader('content-type', 'text/html; charset=utf-8');
  if (m[1] === 'huis') { s.setHeader('set-cookie', `wkctx=${m[2]}; path=/`); return s.end(`<!doctype html><style>*{margin:0;border:0}body{overflow:hidden;background:#000}iframe{position:fixed;left:0;top:0}</style><iframe id="f" allow="autoplay; fullscreen; clipboard-read; clipboard-write" style="width:${c.maat.width}px;height:${c.maat.height}px"></iframe>`); }
  const d = JSON.parse(await lijf(q) || '{}'); s.setHeader('content-type', 'application/json');
  if (m[1] === 'meld') { for (const p of c.paginas) p.meld(d); return s.end('{}'); }
  if (m[1] === 'vraag') {   // een verzoek dat de test misschien zelf wil beantwoorden (route)
    const r = [...c.routes].reverse().find((x) => x.past(d.url)); if (!r) return s.end(JSON.stringify(/^https?:\/\/(localhost|127\.)/.test(d.url) ? { door: 1 } : { weg: 1 }));   // naar buiten gaat er nooit iets
    let uit = null; const req = { url: () => d.url, method: () => d.method || 'GET', postData: () => d.body || null, postDataJSON: () => JSON.parse(d.body || 'null'), headers: () => d.headers || {}, resourceType: () => 'fetch' };
    const route = { request: () => req, abort: async () => { uit = { weg: 1 }; }, continue: async () => { uit = { door: 1 }; }, fallback: async () => { uit = { door: 1 }; }, fulfill: async (o) => { uit = { status: o.status || 200, headers: { ...(o.contentType ? { 'content-type': o.contentType } : {}), ...(o.headers || {}) }, body: o.json !== undefined ? JSON.stringify(o.json) : String(o.body ?? '') }; } };
    await r.doe(route, req); for (let i = 0; i < 400 && !uit; i++) await wacht(25); return s.end(JSON.stringify(uit || { weg: 1 }));
  }
  s.end('{}');
}
// ---- wat elke pagina meekrijgt, voor alles anders
const VOOR = (nr, regels, dpr) => `(() => { const post = (p, o) => { try { const x = new XMLHttpRequest(); x.open('POST', '/__wk/' + p + '/${nr}'); x.send(JSON.stringify(o)); } catch (e) { /* weg */ } };
  addEventListener('error', (e) => { if (e.message) post('meld', { soort: 'pageerror', tekst: e.message, stack: (e.error && e.error.stack) || '' }); });
  addEventListener('unhandledrejection', (e) => post('meld', { soort: 'pageerror', tekst: String((e.reason && e.reason.message) || e.reason), stack: (e.reason && e.reason.stack) || '' }));
  for (const k of ['log', 'warn', 'error', 'info']) { const o = console[k]; console[k] = (...a) => { post('meld', { soort: 'console', type: k === 'warn' ? 'warning' : k, tekst: a.map((x) => (x && x.message ? x.message : typeof x === 'object' ? JSON.stringify(x) : String(x))).join(' ').slice(0, 2000) }); o.apply(console, a); }; }
  try { Object.defineProperty(window, 'devicePixelRatio', { get: () => ${dpr} }); } catch (e) { /* vast */ }
  try { if (navigator.clipboard) navigator.clipboard.read = navigator.clipboard.readText = () => Promise.reject(new DOMException('geen toegang', 'NotAllowedError')); if (navigator.share) navigator.share = undefined; } catch (e) { /* vast */ }   // die openen hier een venster van het systeem en dan staat alles stil
  const R = ${JSON.stringify(regels)}.map(([s, f]) => new RegExp(s, f)), echt = window.fetch.bind(window), buiten = (u) => new URL(u, location.href).origin !== location.origin;
  const moet = (u) => buiten(u) || R.some((r) => r.test(new URL(u, location.href).href));
  window.fetch = async (i, o = {}) => { const u = new URL(typeof i === 'string' ? i : i.url || String(i), location.href).href; if (!/^http/.test(u) || !moet(u)) return echt(i, o);
    const a = await (await echt('/__wk/vraag/${nr}', { method: 'POST', body: JSON.stringify({ url: u, method: o.method, headers: o.headers, body: typeof o.body === 'string' ? o.body : undefined }) })).json();
    if (a.door) return echt(i, o); if (a.weg) throw new TypeError('Load failed'); return new Response(a.status === 204 ? null : a.body, { status: a.status, headers: a.headers }); };
  const WS = window.WebSocket; window.WebSocket = function (u, p) { if (/^wss?:\\/\\/(localhost|127\\.)/.test(u)) return p ? new WS(u, p) : new WS(u); const t = new EventTarget(); t.readyState = 0; t.url = u; t.send = () => {}; t.close = () => {}; setTimeout(() => { t.readyState = 3; for (const n of ['error', 'close']) { const e = new Event(n); t.dispatchEvent(e); if (t['on' + n]) t['on' + n](e); } }, 60); return t; }; Object.assign(window.WebSocket, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3 });
  const B = navigator.sendBeacon && navigator.sendBeacon.bind(navigator); if (B) navigator.sendBeacon = (u, d) => { if (!moet(u)) return B(u, d); const s = (b) => post('vraag', { url: new URL(u, location.href).href, method: 'POST', body: b }); if (d && d.text) d.text().then(s); else s(String(d || '')); return true; };
})();`;

// ---- één browservenster met WebDriver ervoor
const vrijePoort = () => new Promise((k) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => k(p)); }); });
let scherm = null; const kinderen = new Set();
process.on('exit', () => { for (const k of kinderen) try { k.kill(); } catch (e) { /* al weg */ } });
async function display() {
  if (scherm) return scherm; const n = 100 + (process.pid % 800); const X = spawn('Xvfb', [':' + n, '-screen', '0', '1700x1500x24', '+extension', 'GLX', '-nolisten', 'tcp'], { stdio: 'ignore' }); kinderen.add(X); X.unref(); await wacht(900); return (scherm = ':' + n);
}
class Driver {
  static async open(maat) {
    const d = new Driver(), D = await display(), map = fs.mkdtempSync('/tmp/wk-'); d.poort = await vrijePoort();
    d.kind = spawn('WebKitWebDriver', ['--port=' + d.poort, '--host=127.0.0.1'], { stdio: 'ignore', env: { ...process.env, DISPLAY: D, GDK_BACKEND: 'x11', NO_AT_BRIDGE: '1', XDG_RUNTIME_DIR: map, HOME: map, LIBGL_ALWAYS_SOFTWARE: '1', WEBKIT_DISABLE_DMABUF_RENDERER: '1', WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS: '1' } }); kinderen.add(d.kind); d.kind.unref();   // software-tekenen: er is hier geen videokaart
    for (let i = 0; ; i++) { try { await d.doe('GET', '/status'); break; } catch (e) { if (i > 60) throw e; await wacht(100); } }
    const v = await d.doe('POST', '/session', { capabilities: { alwaysMatch: { 'webkitgtk:browserOptions': { binary: process.env.MINIBROWSER || MINI, args: ['--automation'] } } } }); d.S = '/session/' + v.sessionId;
    await d.doe('POST', d.S + '/timeouts', { script: 115000, pageLoad: 115000 }); await d.doe('POST', d.S + '/window/rect', { width: Math.max(520, maat.width + 20), height: maat.height + 90 }).catch(() => {}); return d;
  }
  async doe(m, p, b) { const r = await fetch(`http://127.0.0.1:${this.poort}${p}`, { method: m, headers: { 'content-type': 'application/json' }, body: b === undefined ? undefined : JSON.stringify(b) }), j = await r.json().catch(() => ({})); if (j.value && j.value.error) { const e = new Error(j.value.error + ': ' + (j.value.message || '')); e.soort = j.value.error; throw e; } return j.value; }
  async dicht() { await this.doe('DELETE', this.S).catch(() => {}); this.kind.kill(); kinderen.delete(this.kind); }
}

const TOETS = { Enter: '\uE007', Escape: '\uE00C', Tab: '\uE004', Backspace: '\uE003', Delete: '\uE017', Shift: '\uE008', Control: '\uE009', ArrowLeft: '\uE012', ArrowUp: '\uE013', ArrowRight: '\uE014', ArrowDown: '\uE015', Space: ' ' }, TIJD = 30000;
// de zoeker in de pagina: css, met ' >> text=...' of ' >> css' erachter zoals Playwright het kent
const ZOEK = `const zoek = (d) => { let l = [document]; for (const s of d) { if (s.nth !== undefined) { l = l.slice(s.nth, s.nth + 1); continue; } if (s.met !== undefined) { l = l.filter((e) => e.textContent.toLowerCase().includes(s.met.toLowerCase())); continue; } if (s.tekst !== undefined) { const w = s.tekst.toLowerCase(), k = l.flatMap((e) => [...(e.matches ? [e] : []), ...e.querySelectorAll('*')]).filter((e) => e.textContent.trim().toLowerCase().includes(w)); l = k.filter((e) => !k.some((o) => o !== e && e.contains(o))); continue; } l = l.flatMap((e) => [...e.querySelectorAll(s.css)]); } return [...new Set(l)]; }, zicht = (e) => { const s = getComputedStyle(e), q = e.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && q.width > 0 && q.height > 0; };`;
const delen = (sel) => (Array.isArray(sel) ? sel : String(sel).split('>>').map((x) => x.trim()).map((x) => (/^text=/.test(x) ? { tekst: x.slice(5).replace(/^["']|["']$/g, '') } : /^nth=/.test(x) ? { nth: +x.slice(4) } : { css: x })));
class Loc {
  constructor(p, d) { this.p = p; this.d = d; }
  locator(sel, o = {}) { return new Loc(this.p, [...this.d, ...delen(sel), ...(o.hasText ? [{ met: String(o.hasText) }] : [])]); }
  filter(o) { return new Loc(this.p, [...this.d, { met: String(o.hasText) }]); } first() { return this.nth(0); } nth(n) { return new Loc(this.p, [...this.d, { nth: n }]); }
  count() { return this.p.bron(`${ZOEK} return zoek(${JSON.stringify(this.d)}).length;`); }
  async evaluate(f, arg, o = {}) { await this.p.waitForSelector(this.d, { state: 'attached', timeout: o.timeout }); return this.p.bron(`${ZOEK} return (${f})(zoek(${JSON.stringify(this.d)})[0], ${JSON.stringify(arg) ?? 'undefined'});`); }
  evaluateAll(f, arg) { return this.p.bron(`${ZOEK} return (${f})(zoek(${JSON.stringify(this.d)}), ${JSON.stringify(arg) ?? 'undefined'});`); }
  click(o) { return this.p.click(this.d, o); } tap(o) { return this.p.click(this.d, o); } fill(t, o) { return this.p.fill(this.d, t, o); }
  textContent(o) { return this.evaluate((e) => e.textContent, null, o); } innerText(o) { return this.evaluate((e) => e.innerText, null, o); } getAttribute(n, o) { return this.evaluate((e, n) => e.getAttribute(n), n, o); } inputValue(o) { return this.evaluate((e) => e.value, null, o); }
  isVisible() { return this.p.isVisible(this.d); } boundingBox() { return this.evaluate((e) => { const q = e.getBoundingClientRect(); return { x: q.x, y: q.y, width: q.width, height: q.height }; }); }
  async screenshot(o = {}) { return this.p.screenshot({ ...o, clip: await this.boundingBox() }); } waitFor(o) { return this.p.waitForSelector(this.d, o); } scrollIntoViewIfNeeded() { return this.evaluate((e) => e.scrollIntoView({ block: 'nearest' })); }
  dispatchEvent(n, o) { return this.evaluate((e, [n, o]) => { e.dispatchEvent(new Event(n, { bubbles: true, ...o })); }, [n, o || {}]); }
}
class Pagina {
  constructor(c, d, greep) { Object.assign(this, { _c: c, _d: d, _greep: greep, _oor: {}, _adres: 'about:blank', _basis: '', _T: TIJD });   // met een streepje: tests hangen zelf ook dingen aan een pagina
    this.mouse = { move: (x, y) => this.muis([{ type: 'pointerMove', duration: 0, x: Math.round(x), y: Math.round(y) }]), down: () => this.muis([{ type: 'pointerDown', button: 0 }]), up: () => this.muis([{ type: 'pointerUp', button: 0 }]), click: (x, y, o = {}) => this.muis([{ type: 'pointerMove', duration: 0, x: Math.round(x), y: Math.round(y) }, { type: 'pointerDown', button: 0 }, ...(o.delay ? [{ type: 'pause', duration: o.delay }] : []), { type: 'pointerUp', button: 0 }]), wheel: (x, y) => this.bron(`document.elementFromPoint(innerWidth / 2, innerHeight / 2).dispatchEvent(new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaX: ${x}, deltaY: ${y} }));`) };
    this.touchscreen = { tap: (x, y) => this.mouse.click(x, y) }; this.keyboard = { press: (k) => this.toets([k], true, true), down: (k) => this.toets([k], true, false), up: (k) => this.toets([k], false, true), type: (t) => this.toets([...t], true, true), insertText: (t) => this.toets([...t], true, true) }; }
  // alles naar één browser gaat na elkaar: eerst het juiste venster, dan het juiste frame
  rij(f) { const n = (this._d.staart || Promise.resolve()).then(f, f); this._d.staart = n.catch(() => {}); return n; }
  async venster() { if (this._d.nu !== this._greep) { await this._d.doe('POST', this._d.S + '/window', { handle: this._greep }); this._d.nu = this._greep; this._d.frame = false; } }
  async frame() { await this.venster(); if (this._d.frame !== this._greep) { await this._d.doe('POST', this._d.S + '/frame', { id: null }); await this._d.doe('POST', this._d.S + '/frame', { id: 0 }); this._d.frame = this._greep; } }
  async kort(js, pog = 0) {   // js = de inhoud van een functie, mag await gebruiken
    try { let r = await this.rij(async () => { await this.frame(); return this._d.doe('POST', this._d.S + '/execute/async', { script: `const __k = arguments[arguments.length - 1]; (async () => { ${js} })().then((v) => { let t; try { t = JSON.stringify({ v: v === undefined ? null : v, u: location.href }); } catch (e) { t = JSON.stringify({ v: String(v), u: location.href }); } __k(t); }).catch((e) => __k(JSON.stringify({ f: String((e && e.message) || e), s: String((e && e.stack) || '').slice(0, 400) })));`, args: [] }); });
      if (typeof r === 'string') r = JSON.parse(r);   // als tekst: WebDriver struikelt over een antwoord waar twee keer hetzelfde in zit
      if (!r) throw Object.assign(new Error('leeg antwoord'), { soort: 'javascript error' }); if (r.f !== undefined) { const e = new Error('page.evaluate: ' + r.f + '\n' + r.s); e.pagina = true; throw e; } if (r.u && r.u !== 'about:blank') this._adres = r.u; return r.v;
    } catch (e) { if (e.pagina || pog > 2 || /session|unknown command/.test(e.soort || '')) throw e; this._d.frame = false; await wacht(250); return this.kort(js, pog + 1); }   // de pagina laadde net opnieuw
  }
  bron(js) { return this.kort(js); }
  evaluate(f, arg) { return this.bron(typeof f === 'function' ? `return (${f})(${JSON.stringify(arg) ?? 'undefined'});` : `return (0, eval)(${JSON.stringify(String(f))});`); }
  async waitForFunction(f, arg, o = {}) { const t = o.timeout ?? this._T, t0 = Date.now(); let laatst = ''; for (;;) { try { const v = await this.evaluate(f, arg); if (v) return { jsonValue: async () => v, dispose: async () => {} }; } catch (e) { laatst = e.message; if (e.pagina && !/undefined|null|not an object/.test(e.message)) throw e; } if (Date.now() - t0 > t) throw new Error(`page.waitForFunction: Timeout ${t}ms exceeded. ${laatst}`); await wacht(80); } }
  waitForTimeout(ms) { return wacht(ms); }
  async waitForSelector(sel, o = {}) { const d = delen(sel), st = o.state || 'visible', t = o.timeout ?? this._T, t0 = Date.now(); for (;;) { const v = await this.bron(`${ZOEK} const l = zoek(${JSON.stringify(d)}); return ${st === 'attached' ? 'l.length > 0' : st === 'detached' ? 'l.length === 0' : st === 'hidden' ? '!l.length || !zicht(l[0])' : 'l.length > 0 && zicht(l[0])'};`); if (v) return new Loc(this, d); if (Date.now() - t0 > t) throw new Error(`waitForSelector ${JSON.stringify(sel)}: Timeout ${t}ms exceeded.`); await wacht(80); } }
  // zoals Playwright: wachten tot de knop zichtbaar is, stilstaat, aan staat en bovenaan ligt, dan een echte klik
  async click(sel, o = {}) { const d = delen(sel), t = o.timeout ?? this._T, t0 = Date.now(); let r = null, waarom = ''; for (;;) { r = await this.bron(`${ZOEK} const e = zoek(${JSON.stringify(d)})[0]; if (!e) return { w: 'bestaat niet' }; if (!zicht(e)) return { w: 'niet zichtbaar' }; if (e.disabled) return { w: 'staat uit' }; const a = e.getBoundingClientRect(); if (a.top < 0 || a.bottom > innerHeight || a.left < 0 || a.right > innerWidth) e.scrollIntoView({ block: 'center', inline: 'center' }); const p = e.getBoundingClientRect(); await new Promise((k) => setTimeout(k, 45)); const q = e.getBoundingClientRect(); if (Math.abs(p.x - q.x) + Math.abs(p.y - q.y) > 1.5) return { w: 'beweegt' }; const x = q.left + ${o.position ? o.position.x : 'q.width / 2'}, y = q.top + ${o.position ? o.position.y : 'q.height / 2'}, b = document.elementFromPoint(x, y); if (${!o.force} && !(b && (b === e || e.contains(b) || b.contains(e) && b.tagName === 'LABEL'))) return { w: 'ligt achter ' + (b ? b.id || b.className || b.tagName : 'niets') }; return { x, y };`); if (r.x !== undefined) break; waarom = r.w; if (Date.now() - t0 > t) throw new Error(`page.click: Timeout ${t}ms exceeded. ${JSON.stringify(sel)} ${waarom}`); await wacht(90); } await this.mouse.click(r.x, r.y, o); }
  tap(sel, o) { return this.click(sel, o); }
  async fill(sel, tekst, o) { await this.waitForSelector(sel, o); return this.bron(`${ZOEK} const e = zoek(${JSON.stringify(delen(sel))})[0]; e.focus(); const z = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set; z.call(e, ${JSON.stringify(String(tekst))}); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true }));`); }
  async type(sel, tekst) { await this.click(sel); return this.keyboard.type(tekst); } async press(sel, k) { await this.locator(sel).evaluate((e) => e.focus()); return this.keyboard.press(k); }
  locator(sel, o = {}) { return new Loc(this, []).locator(sel, o); } getByText(t) { return new Loc(this, [{ tekst: String(t) }]); }
  textContent(s, o) { return this.locator(s).textContent(o); } innerText(s, o) { return this.locator(s).innerText(o); } innerHTML(s, o) { return this.locator(s).evaluate((e) => e.innerHTML, null, o); } getAttribute(s, n, o) { return this.locator(s).getAttribute(n, o); } inputValue(s, o) { return this.locator(s).inputValue(o); }
  isVisible(s) { return this.bron(`${ZOEK} const e = zoek(${JSON.stringify(delen(s))})[0]; return !!e && zicht(e);`); } async isHidden(s) { return !(await this.isVisible(s)); } dispatchEvent(s, n, o) { return this.locator(s).dispatchEvent(n, o); }
  $eval(s, f, a) { return this.locator(s).evaluate(f, a); } $$eval(s, f, a) { return this.locator(s).evaluateAll(f, a); } async $(s) { return (await this.locator(s).count()) ? this.locator(s).first() : null; }
  muis(acties) { return this.rij(async () => { await this.frame(); await this._d.doe('POST', this._d.S + '/actions', { actions: [{ type: 'pointer', id: 'muis', parameters: { pointerType: 'mouse' }, actions: acties }] }); }); }
  toets(l, neer, op) { const k = l.flatMap((x) => { const v = TOETS[x] || (x === 'Shift' ? TOETS.Shift : x.length > 1 && /^Key./.test(x) ? x[3].toLowerCase() : x); return [...(neer ? [{ type: 'keyDown', value: v }] : []), ...(op ? [{ type: 'keyUp', value: v }] : [])]; }); return this.rij(async () => { await this.frame(); await this._d.doe('POST', this._d.S + '/actions', { actions: [{ type: 'key', id: 'toets', actions: k }] }); }); }
  async goto(url) { const u = new URL(url), oorsprong = u.origin; await this.rij(async () => { await this.venster(); await this._d.doe('POST', this._d.S + '/frame', { id: null }).catch(() => {}); this._d.frame = false; if (this._basis !== oorsprong) { await this._d.doe('POST', this._d.S + '/url', { url: `${oorsprong}/__wk/huis/${this._c.nr}` }); this._basis = oorsprong; } await this._d.doe('POST', this._d.S + '/execute/async', { script: `const k = arguments[1], f = document.getElementById('f'); f.onload = () => { if (f.contentWindow.location.href === 'about:blank') { f.src = arguments[0]; return; } f.onload = null; k(1); }; f.src = 'about:blank';`, args: [url] }); }); this._adres = url; this.stuur('load'); this.stuur('domcontentloaded'); return { status: () => 200, ok: () => true }; }
  async reload() { return this.goto(await this.bron('return location.href;')); }
  async waitForEvent(n, o = {}) { if (n !== 'load' && n !== 'domcontentloaded') return new Promise((k, mis) => { const t = setTimeout(() => mis(new Error(`waitForEvent ${n}: Timeout`)), o.timeout || this._T); this.once(n, (x) => { clearTimeout(t); k(x); }); }); const merk = 'm' + Math.random().toString(36).slice(2); await this.bron(`window.${merk} = 1;`); await this.waitForFunction(`!window.${merk} && document.readyState === 'complete'`, null, o); }
  async waitForLoadState() { await this.waitForFunction(`document.readyState === 'complete'`); } async waitForURL(u, o) { const ok = (x) => (u instanceof RegExp ? u.test(x) : typeof u === 'function' ? u(new URL(x)) : x === u || x.includes(String(u).replace(/\*/g, ''))); const t0 = Date.now(); while (!ok(await this.bron('return location.href;'))) { if (Date.now() - t0 > ((o || {}).timeout ?? this._T)) throw new Error('waitForURL: Timeout'); await wacht(100); } }
  async screenshot(o = {}) { const b = Buffer.from(await this.rij(async () => { await this.frame(); return this._d.doe('GET', this._d.S + '/screenshot'); }), 'base64'), k = o.clip || { x: 0, y: 0, width: this._c.maat.width, height: this._c.maat.height }, r = spawnSync('python3', ['-c', 'import sys,io\nfrom PIL import Image\ni=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGB")\nx,y,w,h=map(round,map(float,sys.argv[1:5]))\ni=i.crop((x,y,min(i.width,x+w),min(i.height,y+h)))\no=io.BytesIO();i.save(o,sys.argv[5]);sys.stdout.buffer.write(o.getvalue())', k.x, k.y, k.width, k.height, /jpe?g/.test(o.type || o.path || '') ? 'JPEG' : 'PNG'].map(String), { input: b, maxBuffer: 6e7 }); const uit = r.status === 0 ? r.stdout : b; if (o.path) { fs.mkdirSync(require('node:path').dirname(o.path), { recursive: true }); fs.writeFileSync(o.path, uit); } return uit; }
  async setViewportSize(m) { this._c.maat = m; await this.rij(async () => { await this.venster(); await this._d.doe('POST', this._d.S + '/frame', { id: null }); this._d.frame = false; await this._d.doe('POST', this._d.S + '/window/rect', { width: Math.max(520, m.width + 20), height: m.height + 90 }).catch(() => {}); await this._d.doe('POST', this._d.S + '/execute/sync', { script: `const f = document.getElementById('f'); f.style.width = arguments[0] + 'px'; f.style.height = arguments[1] + 'px';`, args: [m.width, m.height] }); }); }
  viewportSize() { return this._c.maat; } url() { return this._adres; } title() { return this.bron('return document.title;'); } context() { return this._c; } setDefaultTimeout(t) { this._T = t; } setDefaultNavigationTimeout() {} async bringToFront() {} async emulateMedia() {} isClosed() { return !!this._weg; }
  on(n, f) { (this._oor[n] ||= []).push(f); return this; } once(n, f) { const g = (x) => { this._oor[n] = this._oor[n].filter((q) => q !== g); f(x); }; return this.on(n, g); } off(n, f) { this._oor[n] = (this._oor[n] || []).filter((q) => q !== f); return this; } removeListener(n, f) { return this.off(n, f); } stuur(n, x) { for (const f of [...(this._oor[n] || [])]) f(x); }
  meld(d) { if (d.soort === 'pageerror') { const e = new Error(d.tekst); e.stack = d.stack || e.stack; this.stuur('pageerror', e); } else this.stuur('console', { type: () => d.type, text: () => d.tekst, args: () => [], location: () => ({}) }); }
  async addInitScript(f, a) { return this._c.addInitScript(f, a); } async route(u, f) { return this._c.route(u, f); } async routeWebSocket() {} async unroute() {} async exposeFunction() { throw new Error('safari.cjs kent exposeFunction niet'); }
  async close() { this._weg = true; this._c.paginas = this._c.paginas.filter((p) => p !== this); if (!this._c.paginas.length) return; await this.rij(async () => { await this.venster(); await this._d.doe('DELETE', this._d.S + '/window').catch(() => {}); this._d.nu = ''; this._d.frame = false; }); }
}
class Context {
  constructor(b, o) { this.b = b; this.o = o; this.maat = o.viewport || { width: 1280, height: 720 }; this.scripts = []; this.routes = []; this.paginas = []; this.nr = BINNEN.push(this) - 1; }
  voor() { return VOOR(this.nr, this.routes.filter((r) => r.regel).map((r) => r.regel), this.o.deviceScaleFactor || 1) + (this.o.userAgent ? `Object.defineProperty(navigator, 'userAgent', { get: () => ${JSON.stringify(this.o.userAgent)} });` : '') + (this.o.locale ? `Object.defineProperty(navigator, 'language', { get: () => ${JSON.stringify(this.o.locale)} }); Object.defineProperty(navigator, 'languages', { get: () => [${JSON.stringify(this.o.locale)}] });` : '') + this.scripts.map((s) => `\n;try { ${s} } catch (e) { console.error('startscript: ' + e.message); }`).join('').replace(/<\/script/gi, '<\\/script'); }
  async addInitScript(f, a) { this.scripts.push(typeof f === 'function' ? `(${f})(${JSON.stringify(a) ?? 'undefined'});` : f.content || (f.path ? fs.readFileSync(f.path, 'utf8') : String(f))); }
  async route(u, doe) { const glob = (g) => new RegExp('^' + g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '\u0001').replace(/\*/g, '[^/]*').replace(/\u0001/g, '.*').replace(/\?/g, '\\?') + '$'), r = u instanceof RegExp ? u : typeof u === 'string' ? glob(u) : null; this.routes.push({ past: (x) => (r ? new RegExp(r.source, r.flags.replace('g', '')).test(x) : !!u(new URL(x))), doe, regel: r ? [r.source, r.flags.replace('g', '')] : null }); }
  async unroute() {} async routeWebSocket() {} async grantPermissions() {} async clearPermissions() {} async setOffline() { throw new Error('safari.cjs kan niet offline'); } async newCDPSession() { throw new Error('safari.cjs kent geen CDP'); } setDefaultTimeout(t) { this.T = t; } pages() { return this.paginas; } browser() { return this.b; } on() { return this; } async storageState() { return {}; } async cookies() { return []; }
  async newPage() { if (!this.d) { this.d = await Driver.open(this.maat); this.d.nu = await this.d.doe('GET', this.d.S + '/window'); } const greep = this.paginas.length ? (await this.d.doe('POST', this.d.S + '/window/new', { type: 'window' })).handle : this.d.nu, p = new Pagina(this, this.d, greep); if (this.T) p._T = this.T; this.paginas.push(p); if (this.paginas.length > 1) await p.rij(async () => { await p.venster(); await p._d.doe('POST', p._d.S + '/window/rect', { width: Math.max(520, this.maat.width + 20), height: this.maat.height + 90 }).catch(() => {}); }); return p; }
  async close() { if (this.d) await this.d.dicht(); this.d = null; this.b.contexten.delete(this); }
}
class Browser { constructor() { this.contexten = new Set(); } async newContext(o = {}) { const c = new Context(this, o); this.contexten.add(c); return c; } async newPage(o) { return (await this.newContext(o)).newPage(); } version() { return 'WebKitGTK'; } contexts() { return [...this.contexten]; } isConnected() { return true; } on() { return this; } async close() { for (const c of [...this.contexten]) await c.close(); } }
const motor = { launch: async () => new Browser(), name: () => 'webkit', executablePath: () => MINI }, nep = { chromium: motor, webkit: motor, firefox: motor, devices: new Proxy({}, { get: () => ({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }) }) };
const laad = Module._load; Module._load = function (r, ...a) { return r === 'playwright' || r === 'playwright-core' ? nep : laad.call(this, r, ...a); };
