// Netwerklaag, los van het spel: een kamer, wie er is, en berichten naar de anderen.
// Nu via Supabase Realtime (Broadcast + Presence). ?lokaal=1 gebruikt BroadcastChannel tussen tabbladen, om te testen;
// met &vertraging=150 komen de berichten 150 ms later aan.
import { sb as client } from './sb.js';

import { t, ord, ordSuf, dec, LANG, setLang } from './i18n.js';
export function joinRoom(room, meta, local, on) {   // meta() = wat de anderen over jou zien; on = { peers(lijst), msg(event, data, van), status(tekst) }
  const id = Math.random().toString(36).slice(2, 10), since = Date.now();
  const me = () => ({ id, since, ...meta() });
  if (local) {
    const bc = new BroadcastChannel('sleerace-' + room), peers = new Map();
    const hello = () => bc.postMessage({ e: '_hi', d: me(), f: id });
    const lag = Number(new URLSearchParams(location.search).get('vertraging')) || 0;   // alleen voor tests: berichten komen zoveel ms later aan, zoals tussen twee echte toestellen
    const got = ({ data: m }) => {
      if (m.e === '_hi') { const isNew = !peers.has(m.f); peers.set(m.f, { ...m.d, seen: Date.now() }); on.peers([...peers.values()]); if (isNew) hello(); }
      else if (m.e === '_bye') { peers.delete(m.f); on.peers([...peers.values()]); }
      else on.msg(m.e, m.d, m.f);
    };
    bc.onmessage = (ev) => { if (lag) setTimeout(() => got(ev), lag); else got(ev); };
    hello(); setInterval(hello, 2000); addEventListener('pagehide', () => bc.postMessage({ e: '_bye', f: id }));
    on.status(t('verbonden (lokale test)'));
    return { id, send: (e, d) => bc.postMessage({ e, d, f: id }), rename: hello };
  }
  const sb = client();
  const ch = sb.channel('sleerace-' + room, { config: { broadcast: { self: false }, presence: { key: id } } });
  let ready = false;
  ch.on('broadcast', { event: 'm' }, ({ payload: m }) => on.msg(m.e, m.d, m.f));
  ch.on('presence', { event: 'sync' }, () => {
    const st = ch.presenceState(), list = [];
    for (const k in st) if (k !== id && st[k][0]) list.push({ ...st[k][0], id: k });
    on.peers(list);
  });
  ch.subscribe((s) => {
    ready = s === 'SUBSCRIBED';
    on.status(ready ? t('verbonden') : s === 'CHANNEL_ERROR' ? t('geen verbinding') : s === 'TIMED_OUT' ? t('verbinding duurt te lang') : t('verbinden…'));
    if (ready) ch.track(me());
  });
  // Terug uit de achtergrond (iPhone, iPad): de verbinding kan dood zijn zonder dat de pagina het al weet. We sturen meteen een hartslag; komt daar binnen
  // 2,5 s geen antwoord op, dan merkt de tweede dat en verbindt de bibliotheek opnieuw (kamer en aanwezigen komen dan vanzelf terug).
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    try { const rt = sb.realtime; rt.sendHeartbeat(); setTimeout(() => { try { if (rt.pendingHeartbeatRef) rt.sendHeartbeat(); } catch (e) { /* niets */ } }, 2500); } catch (e) { /* wachten op de gewone hartslag */ }
  });
  return { id, send: (e, d) => { if (ready) ch.send({ type: 'broadcast', event: 'm', payload: { e, d, f: id } }); }, rename: () => { if (ready) ch.track(me()); } };
}
