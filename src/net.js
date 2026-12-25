// Netwerklaag, los van het spel: een kamer, wie er is, en berichten naar de anderen.
// Via onze eigen kamers op Cloudflare (23 dec 2026; tot dan Supabase Realtime). ?lokaal=1 gebruikt BroadcastChannel tussen tabbladen, om te testen;
// met &vertraging=150 komen de berichten 150 ms later aan.
import { t } from './i18n.js';
import { zicht } from './melden.js';
const schoon = (l) => l.map((p) => (p && p.name ? { ...p, name: zicht(p.name, 'kamer') } : p));   // een lelijke of verborgen naam wordt een bijnaam
const KAMER_API = new URLSearchParams(location.search).get('kamerapi') || 'wss://sleddor.andy-636.workers.dev/api/kamer/';
export function joinRoom(room, meta, local, on) {   // meta() = wat de anderen over jou zien; on = { peers(lijst), msg(event, data, van), status(tekst) }
  const id = Math.random().toString(36).slice(2, 10), since = Date.now();
  const me = () => ({ id, since, ...meta() });
  if (local) {
    const bc = new BroadcastChannel('sleerace-' + room), peers = new Map();
    const hello = () => bc.postMessage({ e: '_hi', d: me(), f: id });
    const lag = Number(new URLSearchParams(location.search).get('vertraging')) || 0;   // alleen voor tests: berichten komen zoveel ms later aan, zoals tussen twee echte toestellen
    const got = ({ data: m }) => {
      if (m.e === '_hi') { const isNew = !peers.has(m.f); peers.set(m.f, { ...m.d, seen: Date.now() }); on.peers(schoon([...peers.values()])); if (isNew) hello(); }
      else if (m.e === '_bye') { peers.delete(m.f); on.peers(schoon([...peers.values()])); }
      else on.msg(m.e, m.d, m.f);
    };
    bc.onmessage = (ev) => { if (lag) setTimeout(() => got(ev), lag); else got(ev); };
    const dag = () => bc.postMessage({ e: '_bye', f: id }), klop = setInterval(hello, 2000);
    hello(); addEventListener('pagehide', dag);
    setTimeout(() => on.status('', true));
    return { id, send: (e, d) => bc.postMessage({ e, d, f: id }), rename: hello, weg() { dag(); clearInterval(klop); removeEventListener('pagehide', dag); bc.onmessage = null; bc.close(); } };
  }
  // De kamer is een webSocket naar onze eigen server op Cloudflare (sleddor-dev, src/kamer.js). Wij sturen 'I'+wie ik ben, 'p' (elke 10 s: ik ben er nog)
  // en {e, d}; de kamer stuurt 'P'+iedereen die er is, 'p' terug, en {e, d, f} met f = het toestel van wie het komt.
  const geheim = Array.from({ length: 3 }, () => Math.random().toString(36).slice(2, 10)).join('').slice(0, 32).padEnd(8, '0');   // alleen wie dit kent, mag onder dezelfde id opnieuw verbinden
  const adres = `${KAMER_API}${encodeURIComponent(room)}?id=${id}&s=${geheim}`;
  let ws = null, ready = false, dicht = false, poging = 0, opnieuw = 0, stil = 0;
  const stand = (s, ok) => { ready = ok; if (!dicht) on.status(s, ok); };
  const weg = () => { const w = ws; ws = null; ready = false; clearTimeout(stil); if (w) { w.onopen = w.onmessage = w.onclose = null; try { w.close(); } catch (e) { /* al dicht */ } } };
  const straks = () => { weg(); if (dicht) return; stand(t(poging > 1 ? 'geen verbinding' : 'verbinden…'), false); clearTimeout(opnieuw); opnieuw = setTimeout(verbind, Math.min(8000, 400 * 2 ** poging++) * (0.8 + Math.random() * 0.4)); };
  const wacht = (ms) => { clearTimeout(stil); stil = setTimeout(straks, ms); };   // komt er zo lang niets binnen, dan is de verbinding dood
  function verbind() {
    clearTimeout(opnieuw); weg(); if (dicht) return;
    const w = ws = new WebSocket(adres); wacht(8000);
    w.onopen = () => w.send('I' + JSON.stringify(me()));
    w.onmessage = ({ data }) => {
      if (typeof data !== 'string') return; if (ready) wacht(25000);
      if (data === 'p') return;
      let m; try { m = JSON.parse(data[0] === 'P' ? data.slice(1) : data); } catch (e) { return; }
      if (data[0] !== 'P') { on.msg(m.e, m.d, m.f); return; }
      if (!ready) { poging = 0; stand('', true); wacht(25000); }   // de eerste lijst: we staan in de kamer
      on.peers(schoon(m.filter((p) => p.id !== id)));
    };
    w.onclose = straks;
  }
  const klop = setInterval(() => { if (ready) ws.send('p'); }, 10000);
  // Terug uit de achtergrond (iPhone, iPad): de verbinding kan dood zijn zonder dat de pagina het al weet. Komt er binnen 4 s geen antwoord, dan verbinden we opnieuw.
  const wakker = () => { if (document.hidden) return; if (ready && ws.readyState === 1) { ws.send('p'); wacht(4000); } else { poging = 0; verbind(); } };
  document.addEventListener('visibilitychange', wakker); addEventListener('online', wakker); addEventListener('pagehide', weg);
  const terug = (e) => { if (e.persisted) wakker(); }; addEventListener('pageshow', terug);   // teruggekeerd met de terugknop: de pagina leeft nog, de verbinding niet
  verbind();
  return { id,
    send: (e, d) => { if (ready && ws.readyState === 1 && !(e === 's' && ws.bufferedAmount > 20000)) ws.send(JSON.stringify({ e, d })); },   // op een traag netwerk slaan we oude posities over in plaats van ze op te stapelen
    rename: () => { if (ready && ws.readyState === 1) ws.send('I' + JSON.stringify(me())); },
    weg() { dicht = true; clearInterval(klop); clearTimeout(opnieuw); document.removeEventListener('visibilitychange', wakker); removeEventListener('online', wakker); removeEventListener('pagehide', weg); removeEventListener('pageshow', terug); weg(); } };   // de kamer uit, zonder de pagina te herladen
}
