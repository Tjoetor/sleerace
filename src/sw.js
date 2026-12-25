// Het spel onthouden op het toestel (25 dec): sneller openen, en spelen zonder internet (in de auto, in het vliegtuig). Dit bestand draait als service worker naast de pagina; build3d.mjs zet het in docs/, onthoud.js zet het aan.
//   1. Is er een nieuwere versie, dan krijg je die altijd meteen: bij elke start vragen we de site eerst welke pagina er staat (enkel de kop, een paar honderd tekens). Is dat dezelfde als op het toestel, dan openen we van het toestel.
//   2. Geen internet, of heel traag: dan de versie die er al staat.
//   3. Plaatjes, modellen en geluid (assets/) halen we één keer. In de pagina staat van elk bestand welke inhoud het heeft (#lijst, van build3d.mjs); verandert die, dan halen we enkel dat bestand opnieuw. Klopt de inhoud niet met de lijst, dan bewaren we ze niet.
//   4. Gaat er iets mis, dan gewoon het internet op. Moet dit ooit weg: een sw.js publiceren die caches.delete() en registration.unregister() doet.
const DOOS = 'sleddor-1', THUIS = new URL('./', self.location).pathname, TRAAG = 2500, HTML = { 'content-type': 'text/html; charset=utf-8' };
const doos = () => caches.open(DOOS), wacht = (ms) => new Promise((k) => setTimeout(k, ms)), hier = (p, h) => `${THUIS}${p}?h=${h}`;
const STROOM = new Response(new ReadableStream({ start(c) { c.close(); } })).text().then((x) => x === '').catch(() => false);   // kan deze browser een antwoord al doorgeven terwijl het nog binnenkomt?
let lijst = null, beurt = 0;   // lijst: belofte van { 'assets/...': 'a1b2c3d4' }, de bestanden van de versie die nu draait

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((n) => n.startsWith('sleddor-') && n !== DOOS).map((n) => caches.delete(n)))).then(() => self.clients.claim())));

// Het merkteken van een pagina. GitHub geeft <tijd>-<grootte> (hexadecimaal) en zijn servers verschillen onderling een paar seconden: dezelfde grootte en bijna dezelfde tijd = dezelfde versie.
const merk = (r) => (r.headers.get('etag') || r.headers.get('last-modified') || '').replace(/^W\//, '').replace(/"/g, ''), GH = /^([0-9a-f]{8})-([0-9a-f]+)$/;
function zelfde(a, b) { if (!a || !b) return false; if (a === b) return true; const x = GH.exec(a), y = GH.exec(b); return !!x && !!y && x[2] === y[2] && Math.abs(parseInt(x[1], 16) - parseInt(y[1], 16)) < 100; }
// wat staat er nu online? null = geen internet of te traag; anders { merk }, met weg = de site stuurt je door of kent de pagina niet meer
const online = (ms) => Promise.race([wacht(ms).then(() => null), fetch(`${THUIS}index.html`, { method: 'HEAD', cache: 'no-store', redirect: 'manual' }).then((r) => (r.status >= 500 ? null : { weg: !r.ok, merk: merk(r) })).catch(() => null)]);

const welke = () => lijst || (lijst = doos().then((c) => c.match(THUIS + 'lijst')).then((r) => (r ? r.json() : {})).catch(() => ({})));
async function bewaar(r) {   // de pagina op het toestel zetten. Haar lijst staat vooraan: zodra dat stuk binnen is, weten we welke bestanden bij deze versie horen
  let klaar, l = null, t = '', rauw = ''; lijst = new Promise((k) => { klaar = k; });
  try {
    const lezer = r.body.getReader(), td = new TextDecoder();
    for (;;) {
      const { done, value } = await lezer.read(); if (done) break; t += td.decode(value, { stream: true });
      if (!l) { const a = t.indexOf('id="lijst">'), b = a < 0 ? -1 : t.indexOf('</script>', a); if (b > 0) { l = JSON.parse(rauw = t.slice(a + 11, b)); klaar(l); } }
    }
    if (!l || !/<\/html>\s*$/.test(t.slice(-40))) throw new Error('half');   // geen hele pagina: niet bewaren
    const c = await doos(); await c.put(THUIS + 'lijst', new Response(rauw)); await c.put(THUIS, new Response(t, { headers: { ...HTML, 'x-merk': merk(r) } }));
    for (const q of await c.keys()) { const u = new URL(q.url), h = u.searchParams.get('h'); if (h && l[decodeURIComponent(u.pathname.slice(THUIS.length))] !== h) await c.delete(q); }   // wat bij een oude versie hoort, mag weg
  } catch (x) { if (!l) { lijst = null; klaar(await welke()); } }
}
async function haalPagina(e) {
  const r = await fetch(`${THUIS}index.html`, { cache: 'no-store' }); if (!r.ok) throw new Error(String(r.status)); const k = r.clone(); e.waitUntil(bewaar(k));
  return new Response((await STROOM) ? r.body : await r.blob(), { headers: HTML });   // een nieuw antwoord: zo blijft het adres met ?k= of ?duel= staan
}
async function pagina(e) {
  const oud = await (await doos()).match(THUIS), o = await online(oud ? TRAAG : 8000);
  if (oud && o && zelfde(o.merk, oud.headers.get('x-merk'))) return oud;
  if (o ? o.weg : !oud) return fetch(e.request);
  if (o) return haalPagina(e).catch(() => oud || fetch(e.request));
  e.waitUntil(online(20000).then((w) => (w && !w.weg && !zelfde(w.merk, oud.headers.get('x-merk')) ? fetch(`${THUIS}index.html`, { cache: 'no-store' }).then((r) => (r.ok ? bewaar(r) : 0)) : 0)).catch(() => {})); return oud;   // traag internet: de nieuwe versie ligt de volgende keer klaar
}

const som = async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 4).map((x) => x.toString(16).padStart(2, '0')).join('');
async function ding(p, e) {   // een bestand uit assets/; null = staat niet op de lijst
  const h = (await welke())[p]; if (!h) return null; const c = await doos(), er = await c.match(hier(p, h)); if (er) return er; let uit;
  for (const [u, cache] of [[THUIS + p, 'default'], [hier(p, h), 'no-store']]) {
    const r = await fetch(u, { cache }); if (r.status !== 200) return r; const b = await r.arrayBuffer(), headers = { 'content-type': r.headers.get('content-type') || '' }; uit = new Response(b, { headers });
    if (await som(b) === h) { e.waitUntil(c.put(hier(p, h), new Response(b, { headers })).catch(() => {})); break; }   // vol toestel: dan niet bewaren
  }
  return uit;
}
self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(THUIS) || q.headers.has('range')) return; const p = decodeURIComponent(u.pathname.slice(THUIS.length));
  if (q.mode === 'navigate') { if (!p || p === 'index.html') e.respondWith(pagina(e).catch(() => fetch(q))); }
  else if (p.startsWith('assets/')) e.respondWith(ding(p, e).then((r) => r || fetch(q)).catch(async () => (await (await doos()).match(THUIS + p, { ignoreSearch: true })) || fetch(q)));   // zonder internet: desnoods een oudere versie van dat bestand
});

// Berichten van onthoud.js. haal = bewaar deze versie en haal rustig wat je onderweg nodig hebt, bestand na bestand; stop = er begint een race, dus even niets.
self.addEventListener('message', (e) => {
  const { haal, stop } = e.data || {}; if (!haal && !stop) return; const b = ++beurt; if (stop) return;
  e.waitUntil((async () => {
    const c = await doos(); if (!(await c.match(THUIS))) { const r = await fetch(THUIS, { cache: 'force-cache' }); if (!r.ok || r.redirected) return; await bewaar(r); }
    const l = await welke(), al = new Set((await c.keys()).map((q) => { const u = new URL(q.url); return decodeURIComponent(u.pathname.slice(THUIS.length)) + u.search; }));
    for (const x of haal) for (const p of Object.keys(l)) if ((x[0] === '*' ? p.endsWith(x.slice(1)) : p.startsWith(x)) && !al.has(`${p}?h=${l[p]}`)) { if (b !== beurt) return; const r = await ding(p, e); if (!r || !r.ok) return; await wacht(40); }
  })().catch(() => {}));
});
