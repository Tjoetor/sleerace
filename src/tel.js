// Anonieme tellingen (24 dec 2026): hoe vaak een piste gereden, uitgereden of verlaten wordt, hoe vlot het spel loopt, hoe lang het laden duurt en wat er misgaat.
// Er gaan enkel aantallen naar de server (sleddor-dev, src/tel.js), die ze bij de aantallen van die dag optelt: geen naam, geen toestelnummer, niets over wie er speelt.
// Wat al geteld is en nog niet weg kon, blijft op dit toestel staan (sleerace.tel). Lezen: `node tools/tel.mjs` in sleddor-dev.
//   alg  dag (toestellen die vandaag speelden), nieuw (eerste keer), terug.1/2/3/7/14/30 (zoveel dagen na de eerste keer terug), race.1/2/3/5/10/20/50/100 (zoveelste race van een nieuwe
//        speler uitgereden), start.1, naam, account, tijd (seconden in beeld), rit.<soort> en doe.<soort> (ritten, en toestellen die het vandaag deden), open.<hoe>, link.<soort>, deel.<soort>,
//        laad.<toestel>.<hoogstens zoveel s> / laadn / laadms, fps.<toestel>.<minstens zoveel>, hik.<toestel>.<beelden boven 100 ms>, kw.<toestel>.<kwaliteit>, beeldweg.<toestel>,
//        crash.<laad|bouw|race>.<toestel> (het spel was nog in beeld en bezig toen het verdween), weg.<laad>.<toestel> (weggegaan voor het spel er stond)
//   pis  <piste>.  s gestart, f uitgereden, x0 tot x9 verlaten in dat tiende van de baan, r halverwege opnieuw begonnen, n meteen nog eens na het einde, t seconden, p plaats, w gewonnen,
//        c keer gevallen, h schokkerige rit, k spel verdwenen. Alle gouden pistes samen heten goud, de gemaakte piste van de dag dagmk, een gewone piste van de dag dag, en zo ook exp en laatst.
const KEY = 'sleerace.tel', BEZIG = 'sleerace.bezig', OM = 10 * 60000, DELEN = ['alg', 'pis', 'fout'], TERUG = [1, 2, 3, 7, 14, 30], RACES = [1, 2, 3, 5, 10, 20, 50, 100];
const LAAD = [2, 3, 5, 8, 13, 20, 30], FPS = [60, 50, 40, 30, 20], HIK = [0, 1, 3, 10];
export const toestel = (u = navigator.userAgent, vingers = navigator.maxTouchPoints || 0) => (/iPhone|iPod/.test(u) ? 'iphone' : /iPad/.test(u) || (/Macintosh/.test(u) && vingers > 1) ? 'ipad' : /Android/.test(u) ? (/Mobile/.test(u) ? 'android' : 'andtab') : /Macintosh/.test(u) ? 'mac' : /Windows/.test(u) ? 'win' : 'anders');
const dagNu = (d = new Date()) => d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(), dagNr = (n) => Math.round(Date.UTC(Math.floor(n / 1e4), Math.floor(n / 100) % 100 - 1, n % 100) / 864e5);
const lees = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, schrijf = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* geen opslag */ } };

//   o: { api, aan, versie, hoe: 'app' | 'icoon' | 'web', bekend: speelde hier al iemand voor er geteld werd }
export function createTel(o) {
  const T = toestel(), niets = () => {}; if (!o.aan) return { aan: false, n: niets, p: niets, dag: niets, een: niets, fout: niets, klaar: niets, beeld: niets, stuur: niets, toestel: T };
  let S; try { S = JSON.parse(lees(KEY)); } catch (e) { S = null; } const eerste = !S || typeof S !== 'object'; if (eerste) S = {};
  for (const k of [...DELEN, 'dag', 'een']) if (!S[k] || typeof S[k] !== 'object') S[k] = {};
  const zet = () => schrijf(KEY, JSON.stringify(S)), bij = (d, k, x) => { if (x > 0) d[k] = Math.round(((d[k] || 0) + x) * 10) / 10; };
  const n = (k, x = 1) => bij(S.alg, k, x), p = (id, k, x = 1) => bij(S.pis, id + '.' + k, x);
  const dag = (k) => { if (!S.dag[k]) { S.dag[k] = 1; n(k); } }, een = (k) => { if (S.d0 && !S.een[k]) { S.een[k] = 1; n(k); } };   // een: enkel van wie begon toen er al geteld werd, anders klopt de trechter niet

  // ---- vandaag al hier geweest? En hoeveel dagen na de eerste keer is dat (enkel voor wie begon toen er al geteld werd)
  function vandaag() {
    const d = dagNu(); if (S.d === d) return; S.d = d; S.dag = {}; if (eerste && !S.d0) { S.d0 = o.bekend ? 0 : d; een('nieuw'); }
    dag('dag'); const na = S.d0 ? dagNr(d) - dagNr(S.d0) : 0; if (TERUG.includes(na)) een('terug.' + na);
  }
  // ---- versturen: bij het weggaan, en om de tien minuten. Lukt het niet, dan blijft het staan voor de volgende keer
  function stuur() {
    zet(); if (navigator.onLine === false) return false; const uit = {};
    for (const d of DELEN) { const l = Object.entries(S[d]).slice(0, d === 'fout' ? 3 : 110); if (l.length) uit[d] = Object.fromEntries(l); } if (!Object.keys(uit).length) return false;
    let ok = false; try { const b = JSON.stringify(uit); if (navigator.sendBeacon) ok = navigator.sendBeacon(o.api, b); else { fetch(o.api, { method: 'POST', body: b, keepalive: true }).catch(niets); ok = true; } } catch (e) { /* dan de volgende keer */ }
    if (!ok) return false; for (const d in uit) for (const k in uit[d]) delete S[d][k]; vorigT = Date.now(); zet(); return true;
  }
  let vorigT = Date.now(), zichtT = document.hidden ? 0 : Date.now();

  // ---- verdween het spel terwijl het in beeld was en bezig? Dan staat dit briefje er de volgende keer nog
  let brief = ''; const bezig = (w, id) => { const x = w && !document.hidden ? w + ' ' + (id || '') : ''; if (x !== brief) { brief = x; schrijf(BEZIG, x || null); } };
  let nu = ['laad', ''];   // waar we mee bezig zijn, ook als het spel even niet in beeld is
  { const [w, id] = (lees(BEZIG) || '').split(' '); if (/^(laad|bouw|race)$/.test(w)) { n(`crash.${w}.${T}`); if (/^[a-z0-9]{2,8}$/.test(id || '')) p(id, 'k'); } bezig(...nu); }

  // ---- fouten in de code: de boodschap en waar, zonder adressen
  const mee = new Set(); const fout = (m, waar = '') => { const s = (String(m).replace(/https?:\S+/g, '').slice(0, 80) + (waar ? ' op ' + waar : '') + (o.versie ? ' v ' + o.versie : '')).slice(0, 118); if (!m || /^Script error|ResizeObserver/.test(m) || mee.has(s) || mee.size >= 3) return; mee.add(s); bij(S.fout, s, 1); zet(); };
  const plek = (e) => ((e && e.stack) || '').split('\n').map((r) => /:(\d+:\d+)\)?$/.exec(r)).filter(Boolean).slice(0, 2).map((r) => r[1]).join(' ');
  addEventListener('error', (e) => { if (e.message) fout(e.message, plek(e.error) || `${e.lineno}:${e.colno}`); });
  addEventListener('unhandledrejection', (e) => { const r = e.reason; if (r && r.name !== 'AbortError') fout(r.message || r, plek(r)); });

  // ---- het spel staat er: hoe lang duurde dat?
  let geladen = false, ooitWeg = document.hidden;
  function klaar() {
    if (geladen) return; geladen = true; nu = ['', '']; bezig(''); if (ooitWeg) return; const ms = performance.now(), s = LAAD.find((x) => ms <= x * 1000) || 99;
    n(`laad.${T}.${s}`); n('laadn.' + T); n('laadms.' + T, Math.round(ms)); zet();
  }
  const uitBeeld = () => { if (!zichtT) return; ooitWeg = true; if (!geladen) n(`weg.laad.${T}`); n('tijd', Math.min(1800, Math.round((Date.now() - zichtT) / 1000))); zichtT = 0; bezig(''); stuur(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) uitBeeld(); else { zichtT = Date.now(); vorig = 0; vandaag(); bezig(...nu); } });
  addEventListener('pagehide', uitBeeld);

  // ---- elk beeld: in welke stand zijn we, en loopt het vlot? waar = hoe ver op de baan (0 tot 1), q() -> { id (zoals hierboven), soort, uit, plaats, tijd, val, kw }
  let was = '', wasId = '', beelden = 0, ms = 0, hik = 0, vorig = 0, ver = 0, rit = null;
  function beeld(t, stand, bouwt, waar, q) {
    const d = t - vorig; vorig = t; if (stand === 'race' && was === 'race') { ver = waar; if (d > 0 && d < 1500) { beelden++; ms += d; if (d > 100) hik++; } }
    if (stand === was && !bouwt === (nu[0] !== 'bouw')) return;
    if (stand !== was) {
      if (stand === 'race' && was === 'count') { const x = q(); rit = x.eigen ? x : null; beelden = ms = hik = ver = 0; if (rit) { p(x.id, 's'); n('rit.' + x.soort); dag('doe.' + x.soort); een('start.1'); } }
      else if (was === 'race' && rit) {
        const x = q(), id = rit.id; rit = null;
        if (stand === 'menu') p(id, 'x' + Math.min(9, Math.max(0, Math.floor(ver * 10)))); else if (stand === 'count') p(id, 'r');
        else if (x.uit) { p(id, 'f'); p(id, 't', x.tijd); p(id, 'p', x.plaats); if (x.plaats === 1) p(id, 'w'); p(id, 'c', x.val); S.r = (S.r || 0) + 1; if (RACES.includes(S.r)) een('race.' + S.r); }
        if (ms > 15000) { const f = beelden / ms * 1000, h = hik / ms * 60000; n(`fps.${T}.${FPS.find((k) => f >= k - 2) || 0}`); n(`hik.${T}.${HIK.filter((k) => h >= k).pop()}`); n(`kw.${T}.${x.kw}`); if (f < 28 || h > 10) p(id, 'h'); }
        wasId = stand === 'menu' ? '' : id; zet();
      } else if (stand === 'count' && was === 'end' && wasId) { const x = q(); if (x.id === wasId) p(wasId, 'n'); wasId = ''; }
      was = stand;
    }
    nu = !geladen ? nu : bouwt ? ['bouw', q().id] : stand === 'race' || stand === 'count' ? ['race', q().id] : ['', '']; bezig(...nu);
    if (stand === 'menu' && Date.now() - vorigT > OM) stuur();
  }
  vandaag(); n('open.' + (o.hoe || 'web')); zet();
  return { aan: true, n, p, dag, een, fout, klaar, beeld, stuur, toestel: T, get stand() { return S; } };
}
