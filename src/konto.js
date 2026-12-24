// Accounts (20 dec 2026): naam + wachtwoord, zonder e-mail. Eén account per toestel: iedereen heeft zijn eigen telefoon of tablet.
// Het spel blijft alles in localStorage bewaren zoals altijd; dit bestand stuurt een kopie van de sleutels 'sleerace.*' naar de server
// (Cloudflare Worker "sleddor", routes /api/acc/, code in de repo sleddor-dev: src/accounts.js). Op een nieuw toestel inloggen = alles terug.
// - Bewaren: elke setItem op een gedeelde sleutel zet een vlag; 4 tellen later (of als de app naar de achtergrond gaat) gaat alles mee.
// - rev: de server telt elke bewaring. Bij het openen, bij het terugkomen en als een ander toestel intussen iets bewaarde, worden de twee kopieën
//   samengevoegd (voegsamen.js): per sleutel de nieuwste, en sterren, tijden en punten van beide kanten. (Tot 22 dec won wie het laatst openging.)
// - Wachtwoord vergeten: de beheerder (Papandy) zet een nieuw wachtwoord bij Instellingen > Account. Daarna moet je opnieuw inloggen.
// - ?kontoapi=http://localhost:8799/api/acc/ = een andere server (tests).
import { TIJDEN, DUELS, voegSamen, verschil, duelsSamen } from './voegsamen.js';
const API = new URLSearchParams(location.search).get('kontoapi') || 'https://sleddor.andy-636.workers.dev/api/acc/';
const K = 'sleerace.konto', LATER = 'sleerace.kontoLater';
// niet mee: dingen van dit toestel of dit moment (kamer, wie host, herladen), de kopjes-cache en spookritten (groot)
const SKIP = /^sleerace\.(konto|kontoLater|kamer|host|herlaad|nav|meteen|gast|account|kistst|ploegin|wereld|compb)$|^sleerace\.(kop|spook)\./;
const synced = (k) => typeof k === 'string' && k.startsWith('sleerace.') && !SKIP.test(k);
const LS = window.localStorage, P = Storage.prototype, rawSet = P.setItem, rawRemove = P.removeItem;
const get = (k) => { try { return LS.getItem(k); } catch (e) { return null; } };
const put = (k, v) => { try { if (v === null) rawRemove.call(LS, k); else rawSet.call(LS, k, v); } catch (e) { /* geen opslag */ } };

let me = null;   // { name, token, rev, admin, dirty }
try { me = JSON.parse(get(K) || 'null'); if (!me || !me.token) me = null; } catch (e) { me = null; }
const keep = () => put(K, me ? JSON.stringify(me) : null);

export function snapshot() {
  const o = {};
  for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (synced(k)) o[k] = LS.getItem(k); }
  return o;
}
function apply(data) {   // de gegevens van de server op dit toestel zetten (alles wat gedeeld wordt, wordt vervangen)
  const gone = [];
  for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (synced(k) && !(k in data)) gone.push(k); }
  for (const k of gone) put(k, null);
  for (const [k, v] of Object.entries(data)) if (synced(k) && typeof v === 'string') put(k, v);
}

async function call(method, path, body, token) {
  const h = {}; if (body !== undefined) h['Content-Type'] = 'application/json'; if (token) h.Authorization = 'Bearer ' + token;
  let r;
  try { r = await fetch(API + path, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body), keepalive: body !== undefined && JSON.stringify(body).length < 60000 && path === 'data' }); }
  catch (e) { const err = new Error('Geen internet. Probeer opnieuw.'); err.offline = true; throw err; }
  let j = {}; try { j = await r.json(); } catch (e) { /* leeg */ }
  if (!r.ok) { const err = new Error(j.error || 'Er ging iets mis.'); err.status = r.status; err.info = j; throw err; }
  return j;
}

// ---- bewaren
let timer = 0, busy = null;
function dirty() { if (!me) return; if (!me.dirty) { me.dirty = true; keep(); } clearTimeout(timer); timer = setTimeout(push, 4000); }
async function push() {
  clearTimeout(timer); if (!me || !me.dirty) return; if (busy) { timer = setTimeout(push, 1500); return; }
  const who = me;
  busy = (async () => {
    for (let n = 0; n < 3; n++) {
      try { me.dirty = false; const r = await call('PUT', 'data', { data: snapshot(), rev: who.rev }, who.token); if (me === who) { me.rev = r.rev; keep(); } return; }
      catch (e) {
        if (me === who) { me.dirty = true; keep(); }
        if (e.status === 409) { try { const r = await call('GET', 'me', undefined, who.token); if (me !== who) return; samen(r); me.dirty = true; continue; } catch (e2) { return; } }   // een ander toestel bewaarde intussen iets: eerst samenvoegen
        if (e.status === 401) { logoutLocal(); if (onLost) onLost(); }
        return;   // geen internet: de vlag blijft staan en gaat bij de volgende kans mee
      }
    }
  })();
  try { await busy; } finally { busy = null; }
}
// de kopie van de server en die van dit toestel samenvoegen; wat hier verandert, wordt meteen getoond (onNieuw)
function samen(r) {
  const hier = snapshot(), daar = r.data || {}, uit = voegSamen(hier, daar, r.rev > me.rev), nieuw = verschil(hier, uit).filter((k) => k !== TIJDEN);
  if (nieuw.length) apply(uit); else if (uit[TIJDEN]) put(TIJDEN, uit[TIJDEN]);
  me.rev = r.rev; if (verschil(daar, uit).length) me.dirty = true; keep();
  if (nieuw.length && onNieuw) onNieuw(nieuw);
}
let keekT = 0, kijkt = 0;
async function kijk() {   // is er op een ander toestel (of in de browser) iets veranderd?
  if (!me || Date.now() - keekT < 4000) return; keekT = kijkt = Date.now(); const who = me;
  try { const r = await call('GET', 'me', undefined, who.token); if (me !== who) return; me.admin = !!r.admin; samen(r); if (me.dirty) push(); }
  catch (e) { if (e.status === 401 && me === who) { logoutLocal(); if (onLost) onLost(); } }
  finally { kijkt = 0; }
}
const merk = (k) => { const o = (() => { try { return JSON.parse(get(TIJDEN)) || {}; } catch (e) { return {}; } })(); o[k] = Date.now(); put(TIJDEN, JSON.stringify(o)); dirty(); };   // wanneer veranderde deze sleutel?
const telt = (o, k) => o === LS && synced(k) && k !== TIJDEN;
P.setItem = function (k, v) { const was = telt(this, k) ? LS.getItem(k) : null; rawSet.call(this, k, v); if (telt(this, k) && was !== String(v)) merk(k); };
P.removeItem = function (k) { const was = telt(this, k) ? LS.getItem(k) : null; rawRemove.call(this, k); if (was !== null) merk(k); };
document.addEventListener('visibilitychange', () => { if (document.hidden) push(); else kijk(); });
window.addEventListener('pagehide', () => push());

function logoutLocal() { me = null; keep(); }
let onLost = null, onNieuw = null;

// ---- wat main.js gebruikt
export const konto = {
  get me() { return me; },
  get bezig() { return kijkt > 0 && Date.now() - kijkt < 6000; },   // de server wordt net gevraagd of er iets nieuws is (het dagelijkse rad wacht daarop, anders ziet het een oude reeks)
  // Bij het opstarten: ingelogd = meteen verder (en op de achtergrond kijken of de server iets nieuwers heeft).
  // Niet ingelogd = het accountscherm, tenzij je eerder "zonder account" koos.
  start({ show, ready, lost, nieuw }) {
    onLost = lost; onNieuw = nieuw;
    if (me) {
      ready(); kijk();
      return;
    }
    if (get(LATER)) ready(); else show();
  },
  later() { put(LATER, '1'); },
  get vraag() { return !me && !get(LATER); },   // nog geen account en het aanbod nog niet weggetikt
  // Nieuw account: alles wat al op dit toestel staat, gaat mee.
  async signup(name, pw) {
    const r = await call('POST', 'signup', { name, password: pw, data: snapshot() });
    me = { name: r.name, token: r.token, rev: r.rev, admin: !!r.admin, dirty: false }; put(LATER, null); keep();
    return { reload: false };
  },
  // Inloggen: staat er al iets op je account, dan neemt dit toestel dat over (en herlaadt). Anders gaat dit toestel mee naar je account.
  async login(name, pw) {
    const r = await call('POST', 'login', { name, password: pw });
    me = { name: r.name, token: r.token, rev: r.rev, admin: !!r.admin, dirty: false }; put(LATER, null);
    if (r.data && Object.keys(r.data).length) {
      const mijn = (() => { try { return JSON.parse(get(DUELS)) || []; } catch (e) { return []; } })();   // wie via een uitdaging binnenkwam en dan pas inlogt, houdt die uitdaging
      apply(r.data); keep(); if (mijn.length) LS.setItem(DUELS, JSON.stringify(duelsSamen(mijn, (() => { try { return JSON.parse(get(DUELS)) || []; } catch (e) { return []; } })())));
      return { reload: true };
    }
    keep(); me.dirty = true; push();
    return { reload: false };
  },
  async logout() { const t = me && me.token; await push().catch(() => {}); logoutLocal(); if (t) call('POST', 'logout', {}, t).catch(() => {}); },
  list() { return call('GET', 'list', undefined, me && me.token); },
  reset(name, pw) { return call('POST', 'reset', { name, password: pw }, me && me.token); },
  flush: push,
};

// ---- het accountscherm: ligt in #acct naast het welkomscherm (zelfde prent en stijl), en de rij "Account" bij Instellingen
const CSS = `
#acKonto.ac { justify-content:space-between; }
#acKonto .kLogo { display:block; width:86%; margin:3vh auto 0; transform:rotate(-4deg); filter:drop-shadow(0 .5em .5em rgba(20,14,60,.45)); }
#acKonto .kLogo svg { display:block; width:100%; height:auto; }
@media (orientation: landscape) { #acKonto.ac { max-width:none; margin:0; width:min(27em, 46vw); margin-left:max(2em, env(safe-area-inset-left)); justify-content:center; font-size:min(16px, 3.9vh); } #acKonto .kLogo { width:70%; margin:0; } }
#acKonto .kTabs { display:flex; gap:.4em; }
#acKonto .kTabs button { flex:1; font-size:1em; padding:.65em .4em; background:rgba(255,255,255,.14); color:#fff; box-shadow:none; }
#acKonto .kTabs button.on { background:#fff; color:#2a2d5e; }
#acKonto .kPw { display:flex; gap:.4em; align-items:stretch; }
#acKonto .kPw input { flex:1; min-width:0; }
#acKonto .kPw button { width:auto; flex:0 0 auto; font-size:.9em; padding:0 .9em; }
#acKonto h3 { text-align:center; }
#acKonto .kNames { display:flex; flex-wrap:wrap; gap:.35em; max-height:9.5em; overflow-y:auto; }
#acKonto .kNames button { width:auto; font-size:.9em; padding:.45em .8em; background:rgba(255,255,255,.16); color:#fff; box-shadow:none; }
#acKonto .ok { color:#c9ffb8; font-weight:800; text-align:center; margin:0; }
#acKonto .ok:empty { display:none; }
/* een telefoon liggend: naam en wachtwoord naast elkaar, zo staat ook TERUG zonder schuiven in beeld */
@media (orientation: landscape) and (max-height: 560px) {
  #acKonto.ac { width:min(36em, 64vw); gap:.55em; padding-top:max(.6em, env(safe-area-inset-top)); padding-bottom:max(.6em, env(safe-area-inset-bottom)); }
  #acKonto .kLogo { width:34%; }
  #acKonto .form { display:grid; grid-template-columns:1fr 1fr; gap:.5em .8em; padding:.9em; }
  #acKonto .form > * { grid-column:1 / -1; }
  #acKonto label[for=kName] { grid-area:3 / 1; } #acKonto #kName { grid-area:4 / 1; } #acKonto .kPwL { grid-area:3 / 2; } #acKonto .kPw { grid-area:4 / 2; }
  #acKonto .kErr { grid-row:5; } #acKonto .kOk { grid-row:6; } #acKonto .kTip { grid-row:7; } #acKonto .kLater { grid-area:8 / 1; } #acKonto .kGo { grid-area:8 / 2; }
}
#setPop .seg.kRow button.me { pointer-events:none; }
`;
export function kontoScherm(host, { t, nameOk, cleanName, logo }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = document.createElement('div'); el.className = 'ac hide'; el.id = 'acKonto'; host.appendChild(el);
  el.innerHTML = `<div class="kLogo">${logo}</div><div class="form">
    <h3 class="kH hide"></h3>
    <div class="kTabs"><button data-k="nieuw">${t('NIEUW ACCOUNT')}</button><button data-k="in">${t('INLOGGEN')}</button></div>
    <div class="kNames hide"></div>
    <label for="kName">${t('Naam')}</label><input id="kName" maxlength="12" autocomplete="username" autocapitalize="words" autocorrect="off" spellcheck="false" placeholder="${t('bv. Lotte')}">
    <label for="kPw" class="kPwL"></label><div class="kPw"><input id="kPw" type="password" maxlength="64" autocomplete="off" spellcheck="false" autocapitalize="none" autocorrect="off"><button class="ghost kEye" type="button">${t('TOON')}</button></div>
    <p class="err kErr"></p><p class="ok kOk"></p>
    <button class="kGo"></button>
    <p class="sm kTip"></p>
    <button class="ghost kLater"></button>
  </div>`;
  const q = (s) => el.querySelector(s), name = q('#kName'), pw = q('#kPw'), err = q('.kErr'), ok = q('.kOk'), go = q('.kGo');
  let mode = 'nieuw', inGame = false, busy = false;
  const api = { onDone: null, onClose: null };
  function draw() {
    const reset = mode === 'reset';
    for (const b of el.querySelectorAll('.kTabs button')) b.classList.toggle('on', b.dataset.k === mode);
    q('.kTabs').classList.toggle('hide', reset); q('.kH').classList.toggle('hide', !reset); q('.kNames').classList.toggle('hide', !reset);
    q('.kH').textContent = t('Wachtwoord resetten');
    q('.kPwL').textContent = reset ? t('Nieuw wachtwoord') : t('Wachtwoord');
    // Nieuw account: het wachtwoord staat zichtbaar en zonder 'new-password', anders vult de iPhone zelf een sterk wachtwoord in
    // (gele balk) en klopt het wachtwoord dat je onthoudt niet. Inloggen: verborgen, de sleutelhanger mag invullen.
    pw.autocomplete = mode === 'in' ? 'current-password' : 'off';
    pw.type = mode === 'in' ? 'password' : 'text';
    q('.kEye').classList.toggle('hide', mode !== 'in'); q('.kEye').textContent = t('TOON');
    go.textContent = reset ? t('ZET NIEUW WACHTWOORD') : mode === 'in' ? t('INLOGGEN') : t('MAAK ACCOUNT');
    q('.kTip').textContent = reset ? t('Tik een naam aan of tik hem in. De speler logt daarna in met het nieuwe wachtwoord.')
      : mode === 'in' ? t('Wachtwoord vergeten? Vraag Papandy om een nieuw.')
        : t('Zo blijven je sleeër, je punten en je sterren bewaard, ook op een nieuw toestel. Onthoud je wachtwoord goed!');
    q('.kLater').textContent = inGame || reset ? t('TERUG') : t('SPELEN ZONDER ACCOUNT');
  }
  for (const b of el.querySelectorAll('.kTabs button')) b.addEventListener('click', () => { mode = b.dataset.k; err.textContent = ''; draw(); });
  q('.kEye').addEventListener('click', () => { pw.type = pw.type === 'password' ? 'text' : 'password'; q('.kEye').textContent = pw.type === 'password' ? t('TOON') : t('VERBERG'); });
  q('.kNames').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { name.value = b.textContent; pw.focus(); } });
  async function submit() {
    if (busy) return;
    const n = cleanName(name.value), p = pw.value; err.textContent = ''; ok.textContent = '';
    if (!nameOk(n)) { err.textContent = t('Kies een naam van 2 tot 12 letters of cijfers.'); return; }
    if (p.length < 4) { err.textContent = t('Kies een wachtwoord van minstens 4 tekens.'); return; }
    busy = true; go.disabled = true;
    try {
      if (mode === 'reset') { await konto.reset(n, p); ok.textContent = t('Klaar: {0} logt nu in met het nieuwe wachtwoord.', n); name.value = ''; pw.value = ''; }
      else { const r = mode === 'in' ? await konto.login(n, p) : await konto.signup(n, p); name.blur(); pw.blur(); window.scrollTo(0, 0); if (api.onDone) api.onDone(r, inGame); }
    } catch (e) {
      const w = e.info && e.info.wait;
      err.textContent = w ? t('Te veel pogingen. Probeer opnieuw over {0} seconden.', w) : t(e.message);
    } finally { busy = false; go.disabled = false; }
  }
  go.addEventListener('click', submit);
  pw.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
  name.addEventListener('keydown', (e) => { if (e.key === 'Enter') pw.focus(); });
  q('.kLater').addEventListener('click', () => { name.blur(); pw.blur(); window.scrollTo(0, 0); if (api.onClose) api.onClose(inGame || mode === 'reset'); });
  // mode: 'nieuw', 'in' of 'reset'; fromGame: geopend vanuit Instellingen (dan is "terug" gewoon terug naar het spel)
  api.open = (m, fromGame, msg) => {
    mode = m; inGame = !!fromGame; err.textContent = msg || ''; ok.textContent = ''; pw.value = '';
    name.value = m === 'reset' ? '' : (konto.me && konto.me.name) || cleanName(get('sleerace.naam') || '');
    q('.kNames').innerHTML = '';
    if (m === 'reset') konto.list().then((l) => { q('.kNames').innerHTML = ''; for (const a of l) { const b = document.createElement('button'); b.type = 'button'; b.textContent = a.name; q('.kNames').appendChild(b); } }).catch((e) => { err.textContent = t(e.message); });
    draw();
  };
  // de rij "Account" bij Instellingen
  api.row = (setHost, open) => {
    const row = document.createElement('div'); row.className = 'seg kRow'; setHost.appendChild(row);
    const paint = () => {
      row.innerHTML = ''; const l = document.createElement('span'); l.textContent = t('Account'); row.appendChild(l);
      const btn = (txt, f, cls) => { const b = document.createElement('button'); b.textContent = txt; if (cls) b.className = cls; if (f) b.addEventListener('click', f); row.appendChild(b); };
      if (konto.me) {
        btn('✓ ' + konto.me.name, null, 'sel me');
        if (konto.me.admin) btn(t('RESET'), () => open('reset'));
        btn(t('UITLOGGEN'), async () => { await konto.logout(); paint(); });
      } else { btn(t('INLOGGEN'), () => open('in')); btn(t('MAAK ACCOUNT'), () => open('nieuw')); }
    };
    paint(); return paint;
  };
  return api;
}
