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
const SKIP = /^sleerace\.(tel|bezig|konto|kontoLater|kamer|host|herlaad|nav|meteen|gast|account|kistst|ploegin|wereld|compb)$|^sleerace\.(kop|spook)\./;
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
  try { const r = await call('GET', 'me', undefined, who.token); if (me !== who) return; me.admin = !!r.admin; me.ways = r.ways || me.ways || []; me.password = !!r.password; samen(r); if (me.dirty) push(); }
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
// 24 dec: echt inloggen met Apple, Google of een code van 6 cijfers per mail (Andy: "Login scherm zoals het hoort"). Wie zo inlogt en nog geen
// account heeft, krijgt van de server een ticket en kiest daarmee een spelersnaam (claim). Wie nog een oud account met naam + wachtwoord heeft,
// logt daar één keer mee in en koppelt dan Apple, Google of e-mail (link). me.ways = de gekoppelde manieren, me.password = heeft nog een wachtwoord.
function zet(r) {   // nieuw ingelogd = een nieuw me; hetzelfde account (koppelen, naam wijzigen) = me bijwerken, zodat een lopende bewaring geldig blijft
  const nu = { name: r.name, admin: !!r.admin, ways: r.ways || [], password: !!r.password };
  if (me && !r.token) Object.assign(me, nu, { rev: Math.max(me.rev || 0, r.rev || 0) });
  else me = { ...nu, token: r.token, rev: r.rev, dirty: false };
  put(LATER, null);
}
function neem(r) {   // ingelogd met gegevens van de server: staat er al iets op je account, dan neemt dit toestel dat over (en herlaadt)
  zet(r);
  if (r.data && Object.keys(r.data).length) {
    const mijn = (() => { try { return JSON.parse(get(DUELS)) || []; } catch (e) { return []; } })();   // wie via een uitdaging binnenkwam en dan pas inlogt, houdt die uitdaging
    apply(r.data); keep(); if (mijn.length) LS.setItem(DUELS, JSON.stringify(duelsSamen(mijn, (() => { try { return JSON.parse(get(DUELS)) || []; } catch (e) { return []; } })())));
    return { reload: true };
  }
  keep(); me.dirty = true; push();
  return { reload: false };
}
let cfg = null;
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
  // welke manieren staan aan? (de server zegt het; zonder internet: geen)
  config() { return cfg || (cfg = call('GET', 'config').catch(() => { cfg = null; return { mail: false, google: null, apple: null }; })); },
  // Nieuw account met naam + wachtwoord (enkel zolang Apple, Google en e-mail nog niet aan staan): alles wat al op dit toestel staat, gaat mee.
  async signup(name, pw) {
    const r = await call('POST', 'signup', { name, password: pw, data: snapshot() });
    zet(r); keep();
    return { reload: false };
  },
  async login(name, pw) { return neem(await call('POST', 'login', { name, password: pw })); },
  // na Apple, Google of de mailcode: { known: true, ...account } of { known: false, ticket, provider, hint }
  mailStart(email, lang) { return call('POST', 'mail/start', { email, lang }); },
  mailVerify(email, code) { return call('POST', 'mail/verify', { email, code }); },
  google(credential, nonce) { return call('POST', 'google', { credential, nonce }); },
  apple(id_token, nonce) { return call('POST', 'apple', { id_token, nonce }); },
  binnen(r) { return neem(r); },
  async claim(ticket, name) { const r = await call('POST', 'claim', { ticket, name, data: snapshot() }); zet(r); keep(); return { reload: false }; },
  naamVrij(n) { return call('GET', 'name?n=' + encodeURIComponent(n)); },
  async link(ticket) { const r = await call('POST', 'link', { ticket }, me && me.token); zet(r); keep(); return r; },
  async unlink(provider) { const r = await call('POST', 'unlink', { provider }, me && me.token); zet(r); keep(); return r; },
  async rename(name) { const r = await call('POST', 'rename', { name }, me && me.token); zet(r); keep(); try { LS.setItem('sleerace.naam', r.name); } catch (e) { /* geen opslag */ } return r; },
  async wis(name) { await call('POST', 'delete', { name }, me && me.token); logoutLocal(); },
  async ververs() { if (!me) return; try { const r = await call('GET', 'me', undefined, me.token); me.ways = r.ways || []; me.password = !!r.password; me.admin = !!r.admin; keep(); } catch (e) { /* later */ } },
  async logout() { const t = me && me.token; await push().catch(() => {}); logoutLocal(); if (t) call('POST', 'logout', {}, t).catch(() => {}); },
  list() { return call('GET', 'list', undefined, me && me.token); },
  reset(name, pw) { return call('POST', 'reset', { name, password: pw }, me && me.token); },
  flush: push,
};

// ---- het inlogscherm (24 dec, ontwerp "Sleddor loginscherm – voorbeelden" dat Andy goedkeurde): ligt in #acct over de prent van het spel.
// Stappen: welkom (Apple, Google, e-mail, eerst spelen, oud account), mail, code, naam (eerste keer), oud (naam + wachtwoord, daarna koppelen),
// koppel, account (Instellingen > Account: gekoppeld, naam wijzigen, uitloggen, verwijderen), wis, reset (beheerder) en pw (oud aanmelden
// met naam + wachtwoord, alleen zolang er nog geen enkele echte manier aan staat).
// Google tekent zijn eigen knop (Google Identity Services), Apple gebruikt het venster van Apple JS. In de iOS-app werken die twee pas met een
// eigen plugin; daar staat voorlopig alleen e-mail.
const ICO = {
  apple: '<svg aria-hidden="true" viewBox="0 0 22 24" width="18" height="20"><path fill="currentColor" d="M16.37 1.43c0 1.14-.42 2.2-1.25 3.06-.99 1.02-2.18 1.6-3.48 1.5a3.4 3.4 0 0 1-.03-.41c0-1.1.48-2.27 1.33-3.2.43-.47.97-.86 1.63-1.17.66-.31 1.28-.48 1.87-.51.02.25.03.5.03.73zM20.5 17.2c-.4.92-.87 1.77-1.42 2.55-.75 1.07-1.36 1.8-1.83 2.21-.73.67-1.52 1.01-2.36 1.03-.6 0-1.33-.17-2.18-.52-.85-.35-1.63-.52-2.35-.52-.75 0-1.56.17-2.42.52-.86.35-1.56.53-2.09.55-.81.04-1.62-.32-2.42-1.06-.51-.45-1.15-1.21-1.92-2.29-.82-1.15-1.49-2.49-2.02-4.01C.92 14.02.65 12.43.65 10.9c0-1.76.38-3.28 1.14-4.55a6.7 6.7 0 0 1 2.39-2.42 6.43 6.43 0 0 1 3.23-.91c.64 0 1.47.2 2.5.58 1.03.39 1.69.58 1.98.58.22 0 .95-.23 2.19-.69 1.17-.42 2.16-.6 2.97-.53 2.2.18 3.85 1.04 4.95 2.6-1.97 1.19-2.94 2.86-2.92 5 .02 1.67.62 3.06 1.81 4.16.54.51 1.14.91 1.81 1.19-.15.42-.3.82-.46 1.2z"/></svg>',
  google: '<svg aria-hidden="true" viewBox="0 0 48 48" width="20" height="20"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>',
  mail: '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/></svg>',
  terug: '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  vink: '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
};
const CSS = `
#acKonto.ac { max-width:26em; gap:0; justify-content:flex-start; font-family:"Rubik", system-ui, sans-serif; }
#acct.konto .art::after { background:linear-gradient(to bottom, rgba(22,40,77,0) 46%, rgba(22,40,77,.9) 62%, #16284d 72%); }
#acct.konto.kVol .art::after { background:#16284d; }
#acKonto .kStap { display:flex; flex-direction:column; flex:1; gap:.8em; }
#acKonto .kStap.hide { display:none; }
#acKonto .kLogo { display:block; width:72%; margin:1vh auto 0; filter:drop-shadow(0 .4em .5em rgba(20,14,60,.4)); }
#acKonto .kLogo svg { display:block; width:100%; height:auto; }
#acKonto h2.kH { margin:0; font-size:1.95em; line-height:1.12; color:#fff; text-shadow:0 .07em 0 var(--diep, #101f46); transform:skewX(-6deg); text-wrap:balance; }
#acKonto .kWelkom h2.kH { text-align:center; }
#acKonto p.kP { margin:0; font-size:1em; font-weight:600; line-height:1.45; color:#c9d3f2; }
#acKonto .kWelkom p.kP { text-align:center; }
#acKonto .kKl { margin:0; font-size:.85em; font-weight:600; line-height:1.45; color:#9eabd4; }
#acKonto .kKl.mid { text-align:center; }
#acKonto label { display:block; font-size:.9em; font-weight:800; color:#c9d3f2; margin:0 0 .45em; opacity:1; }
#acKonto input, #acKonto select { font:inherit; font-size:1.12em; font-weight:700; width:100%; box-sizing:border-box; height:3.4em; padding:0 1em; border-radius:.9em; color:#fff; background:rgba(255,255,255,.08); border:2px solid rgba(255,255,255,.2); -webkit-appearance:none; appearance:none; }
#acKonto input::placeholder { color:rgba(255,255,255,.45); }
#acKonto input.goed { border-color:#4fd18b; }
#acKonto .kVrij { margin:.45em 0 0; font-size:.85em; font-weight:800; min-height:1.2em; }
#acKonto .kVrij.goed { color:#4fd18b; } #acKonto .kVrij.fout { color:#ffb4a8; }
#acKonto .kKnoppen { display:flex; flex-direction:column; gap:.75em; }
#acKonto button.kM { display:flex; align-items:center; justify-content:center; gap:.6em; width:100%; height:3.5em; margin:0; padding:0 1em; border-radius:1em; font-family:"Rubik", system-ui, sans-serif; font-size:1.06em; font-weight:800; letter-spacing:0; text-transform:none; box-shadow:none; border:0; }
#acKonto button.kM.apple { background:#000; color:#fff; }
#acKonto button.kM.mail { background:rgba(255,255,255,.08); color:#fff; border:2px solid rgba(255,255,255,.35); }
#acKonto .kG { position:relative; height:3.5em; border-radius:1em; background:#fff; display:flex; align-items:center; justify-content:center; overflow:hidden; }
#acKonto .kG > div { display:flex; justify-content:center; }
#acKonto button.kGo { font-size:1.35em; margin:0; padding:.7em 1em; width:100%; }
#acKonto button.kLink { width:auto; align-self:center; margin:0; padding:.55em .8em; min-height:44px; font-family:"Rubik", system-ui, sans-serif; font-size:1em; font-weight:800; letter-spacing:0; text-transform:none; background:none; border:0; box-shadow:none; color:#ffd23f; }
#acKonto button.kLink.klein { font-size:.88em; font-weight:700; color:#c9d3f2; text-decoration:underline; padding-top:.1em; }
#acKonto button.kTerug { width:2.75em; height:2.75em; min-height:44px; padding:0; margin:0; border-radius:50%; display:grid; place-items:center; color:#fff; background:rgba(255,255,255,.06); border:2px solid rgba(255,255,255,.25); box-shadow:none; flex:0 0 auto; }
#acKonto .kKop { display:flex; align-items:center; gap:.8em; margin-bottom:.8em; }
#acKonto .kKop h2.kH { font-size:1.7em; }
#acKonto .kCode { display:flex; gap:.45em; justify-content:space-between; }
#acKonto .kCode input { flex:1; min-width:0; height:3.6em; padding:0; text-align:center; font-family:"Russo One", "Rubik", sans-serif; font-weight:400; font-size:1.7em; }
#acKonto .kCode input:focus { border-color:#ffce1d; outline:none; }
#acKonto .kChips { display:flex; flex-wrap:wrap; gap:.5em; }
#acKonto .kChips button { width:auto; margin:0; padding:.55em .95em; min-height:44px; border-radius:2em; font-family:"Rubik", system-ui, sans-serif; font-size:.9em; font-weight:800; text-transform:none; letter-spacing:0; color:#fff; background:rgba(255,255,255,.1); border:0; box-shadow:none; }
#acKonto .kOk2 { display:flex; gap:.6em; align-items:flex-start; font-size:.92em; font-weight:700; color:#e4e9fa; line-height:1.4; }
#acKonto .kOk2 input { width:1.5em; height:1.5em; flex:0 0 auto; padding:0; margin:.05em 0 0; border-radius:.35em; -webkit-appearance:auto; appearance:auto; accent-color:#ffce1d; }
#acKonto .kNoot { border-radius:1em; background:rgba(255,206,29,.12); padding:1em; }
#acKonto .kNoot b { display:block; color:#ffe27a; margin-bottom:.3em; }
#acKonto .kWijs { display:flex; align-items:center; gap:.9em; }
#acKonto .kAv { width:3.6em; height:3.6em; border-radius:50%; background:#6ba6de; border:3px solid #fff; display:grid; place-items:center; font-family:"Russo One", sans-serif; font-size:1.6em; color:#16284d; flex:0 0 auto; }
#acKonto .kWijs .kNm { font-family:"Russo One", sans-serif; font-size:1.5em; color:#fff; }
#acKonto .kLijst { border-radius:1.1em; background:rgba(255,255,255,.06); overflow:hidden; }
#acKonto .kRij { display:flex; align-items:center; gap:.75em; padding:.8em 1em; border-top:1px solid rgba(255,255,255,.08); }
#acKonto .kRij:first-child { border-top:0; }
#acKonto .kRij .ic { width:2.25em; height:2.25em; border-radius:.6em; display:grid; place-items:center; flex:0 0 auto; color:#fff; background:rgba(255,255,255,.1); }
#acKonto .kRij .ic.apple { background:#000; } #acKonto .kRij .ic.google { background:#fff; }
#acKonto .kRij .tx { flex:1; min-width:0; } #acKonto .kRij .tx b { display:block; color:#fff; } #acKonto .kRij .tx span { display:block; font-size:.82em; font-weight:600; color:#9eabd4; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
#acKonto .kRij .aan { display:flex; align-items:center; gap:.3em; color:#4fd18b; font-weight:800; font-size:.92em; }
#acKonto .kRij button { width:auto; margin:0; padding:.45em 1em; min-height:44px; border-radius:.75em; font-family:"Rubik", system-ui, sans-serif; font-size:.92em; font-weight:800; text-transform:none; letter-spacing:0; color:#fff; background:transparent; border:2px solid rgba(255,255,255,.3); box-shadow:none; }
#acKonto button.kZacht { margin:0; width:100%; height:3.4em; padding:0; border-radius:1em; font-family:"Rubik", system-ui, sans-serif; font-size:1.02em; font-weight:800; text-transform:none; letter-spacing:0; color:#fff; background:rgba(255,255,255,.08); border:2px solid rgba(255,255,255,.25); box-shadow:none; }
#acKonto button.kRood { color:#ff9c9c; background:transparent; border:0; }
#acKonto button.kRood.vol { color:#fff; background:#d8394a; border:0; }
#acKonto .err { color:#ffb4a8; font-weight:800; font-size:.95em; text-align:left; }
#acKonto .ok { color:#c9ffb8; font-weight:800; text-align:center; margin:0; } #acKonto .ok:empty { display:none; }
#acKonto .kNames { display:flex; flex-wrap:wrap; gap:.35em; max-height:9.5em; overflow-y:auto; }
#acKonto .kNames button { width:auto; margin:0; font-size:.9em; padding:.45em .8em; background:rgba(255,255,255,.16); color:#fff; box-shadow:none; border:0; text-transform:none; }
#acKonto .kPw { display:flex; gap:.4em; } #acKonto .kPw input { flex:1; min-width:0; } #acKonto .kPw button { width:auto; flex:0 0 auto; margin:0; font-size:.9em; padding:0 .9em; }
#acKonto .kTabs { display:flex; gap:.4em; } #acKonto .kTabs button { flex:1; margin:0; font-size:1em; padding:.65em .4em; background:rgba(255,255,255,.14); color:#fff; box-shadow:none; } #acKonto .kTabs button.on { background:#fff; color:#2a2d5e; }
#acKonto .grow { flex:1; min-height:.5em; }
@media (orientation: landscape) and (max-height: 560px) { #acKonto.ac { max-width:32em; font-size:min(15px, 3.6vh); } #acKonto .kLogo { width:40%; } }
#setPop .seg.kRow button.me { pointer-events:none; }
`;
const KIDS = ['Snelle Yeti', 'Turbo Uil', 'Sneeuwraket', 'IJsvos', 'Bliksem Bob', 'Pinguïn Max', 'Rodelkoning', 'Wilde Wolk', 'Poedersnuit'];
const NATIVE = () => { try { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); } catch (e) { return false; } };
const laad = (src) => new Promise((ok, nee) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = ok; s.onerror = () => nee(new Error('Geen internet. Probeer opnieuw.')); document.head.appendChild(s); });
const nonce = () => [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join('');
let gisLaden = null, appleLaden = null;

export function kontoScherm(host, { t, nameOk, cleanName, logo, lang }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = document.createElement('div'); el.className = 'ac hide'; el.id = 'acKonto'; host.appendChild(el);
  const terug = (s) => `<button class="kTerug" type="button" data-terug="${s}" aria-label="${t('Terug')}">${ICO.terug}</button>`;
  el.innerHTML = `
  <div class="kStap kWelkom" data-s="welkom">
    <div class="kLogo">${logo}</div>
    <div class="grow"></div>
    <h2 class="kH kWTitel"></h2>
    <p class="kP kWTekst"></p>
    <div class="kKnoppen">
      <button class="kM apple hide" type="button" data-doe="apple">${ICO.apple}<span>${t('Doorgaan met Apple')}</span></button>
      <div class="kG hide"><div class="kGbtn"></div></div>
      <button class="kM mail hide" type="button" data-doe="mail">${ICO.mail}<span>${t('Doorgaan met e-mail')}</span></button>
      <button class="kM mail kPwNieuw hide" type="button" data-doe="pwnieuw"><span>${t('Maak een account met naam en wachtwoord')}</span></button>
    </div>
    <p class="err kWErr"></p>
    <button class="kLink kLater" type="button"></button>
    <button class="kLink klein kOud" type="button" data-doe="oud">${t('Al een account met naam en wachtwoord?')}</button>
    <p class="kKl mid">${t('Jonger dan 13? Laat een ouder je helpen.')}</p>
  </div>
  <div class="kStap hide" data-s="mail">
    <div class="kKop">${terug('welkom')}</div>
    <h2 class="kH">${t('Wat is je e-mailadres?')}</h2>
    <p class="kP">${t('We sturen je een code van 6 cijfers. Je hoeft geen wachtwoord te onthouden.')}</p>
    <div><label for="kMail">${t('E-mailadres')}</label><input id="kMail" type="email" inputmode="email" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="naam@voorbeeld.be"></div>
    <p class="kKl">${t('Jonger dan 13? Gebruik het adres van je mama of papa. Zij krijgen de code.')}</p>
    <p class="err kMErr"></p>
    <div class="grow"></div>
    <button class="kGo kMGo" type="button">${t('STUUR CODE')}</button>
  </div>
  <div class="kStap hide" data-s="code">
    <div class="kKop">${terug('mail')}</div>
    <h2 class="kH">${t('Kijk in je mail')}</h2>
    <p class="kP">${t('We stuurden een code naar')}<br><b class="kNaar" style="color:#fff"></b></p>
    <div class="kCode">${[0, 1, 2, 3, 4, 5].map((i) => `<input inputmode="numeric" pattern="[0-9]*" maxlength="${i ? 1 : 6}" autocomplete="${i ? 'off' : 'one-time-code'}" aria-label="${t('Cijfer {0}', i + 1)}">`).join('')}</div>
    <p class="err kCErr"></p>
    <p class="kP" style="font-size:.92em">${t('Niets gekregen? Kijk bij spam of')} <button class="kLink kOpnieuw" type="button" style="display:inline;padding:0 .2em;min-height:0;font-size:1em"></button></p>
    <div class="grow"></div>
    <button class="kGo kCGo" type="button">${t('VERDER')}</button>
  </div>
  <div class="kStap hide" data-s="naam">
    <h2 class="kH">${t('Kies je spelersnaam')}</h2>
    <p class="kP">${t('Deze naam zien andere spelers in de rankings en bij uitdagingen.')}</p>
    <div><label for="kNm">${t('Spelersnaam')}</label><input id="kNm" maxlength="12" autocomplete="nickname" autocapitalize="words" autocorrect="off" spellcheck="false"><p class="kVrij"></p></div>
    <div><label>${t('Of kies er een')}</label><div class="kChips"></div></div>
    <div><label for="kJaar">${t('Geboortejaar')}</label><select id="kJaar"></select><p class="kKl" style="margin-top:.45em">${t('Alleen om te weten of een ouder moet meekijken. We bewaren het niet.')}</p></div>
    <label class="kOk2 hide"><input type="checkbox" class="kOuder"><span>${t('Mijn mama of papa kijkt mee en vindt het goed.')}</span></label>
    <p class="err kNErr"></p>
    <div class="grow"></div>
    <p class="kKl mid">${t('Geen echte achternaam. Gekke namen zijn welkom.')}</p>
    <button class="kGo kNGo" type="button">${t('NAAR MIJN SLEEËR')}</button>
  </div>
  <div class="kStap hide" data-s="oud">
    <div class="kKop">${terug('welkom')}</div>
    <h2 class="kH">${t('Je oude account meenemen')}</h2>
    <p class="kP">${t('Log één keer in met je naam en wachtwoord. Je sterren, munten en sleeër gaan mee.')}</p>
    <div><label for="kON">${t('Naam')}</label><input id="kON" maxlength="12" autocomplete="username" autocapitalize="words" autocorrect="off" spellcheck="false"></div>
    <div><label for="kOP">${t('Wachtwoord')}</label><input id="kOP" type="password" maxlength="64" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false"></div>
    <p class="err kOErr"></p>
    <div class="kNoot kONoot"><b>${t('Daarna')}</b><p class="kP" style="color:#e4e9fa;font-size:.95em">${t('Kies Apple, Google of e-mail. Vanaf dan log je zo in. Je spelersnaam blijft dezelfde.')}</p></div>
    <p class="kKl">${t('Wachtwoord vergeten? Vraag Papandy om een nieuw.')}</p>
    <div class="grow"></div>
    <button class="kGo kOGo" type="button">${t('ZET OVER')}</button>
  </div>
  <div class="kStap hide" data-s="koppel">
    <h2 class="kH">${t('Hoe wil je voortaan inloggen?')}</h2>
    <p class="kP">${t('Kies er een. Dan heb je je wachtwoord niet meer nodig.')}</p>
    <div class="kKnoppen kKoppelKn"></div>
    <p class="err kKErr"></p>
    <div class="grow"></div>
    <button class="kLink kKLater" type="button">${t('Later')}</button>
  </div>
  <div class="kStap hide" data-s="account">
    <div class="kKop">${terug('spel')}<h2 class="kH">${t('Account')}</h2></div>
    <div class="kWijs"><div class="kAv"></div><div><div class="kNm"></div><button class="kLink klein kHernoem" type="button" style="padding:0;min-height:32px;align-self:flex-start">${t('naam wijzigen')}</button></div></div>
    <div class="kHer hide"><label for="kHN">${t('Nieuwe spelersnaam')}</label><div class="kPw"><input id="kHN" maxlength="12" autocapitalize="words" autocorrect="off" spellcheck="false"><button class="kHOk" type="button">${t('OK')}</button></div></div>
    <label style="margin-top:.6em">${t('Inloggen met')}</label>
    <div class="kLijst"></div>
    <p class="kKl">${t('Koppel er meer dan één. Zo kom je altijd terug in je account, ook op een nieuw toestel.')}</p>
    <p class="err kAErr"></p><p class="ok kAOk"></p>
    <div class="grow"></div>
    <button class="kZacht kReset hide" type="button">${t('Wachtwoord resetten (beheerder)')}</button>
    <button class="kZacht kUit" type="button">${t('Uitloggen')}</button>
    <button class="kZacht kRood kWis" type="button">${t('Account verwijderen')}</button>
  </div>
  <div class="kStap hide" data-s="wis">
    <div class="kKop">${terug('account')}</div>
    <h2 class="kH">${t('Account verwijderen?')}</h2>
    <p class="kP">${t('Je account en alles wat erop bewaard staat, verdwijnt voorgoed: je spelersnaam, je sterren, munten en je sleeër op andere toestellen.')}</p>
    <div><label for="kWN"></label><input id="kWN" maxlength="12" autocapitalize="words" autocorrect="off" spellcheck="false"></div>
    <p class="err kWisErr"></p>
    <div class="grow"></div>
    <button class="kZacht kRood vol kWisGo" type="button">${t('Verwijder mijn account')}</button>
  </div>
  <div class="kStap hide" data-s="pw">
    <div class="kKop">${terug('welkom')}</div>
    <h2 class="kH kPwH"></h2>
    <div class="kTabs hide"><button data-k="nieuw">${t('NIEUW ACCOUNT')}</button><button data-k="in">${t('INLOGGEN')}</button></div>
    <div class="kNames hide"></div>
    <div><label for="kName">${t('Naam')}</label><input id="kName" maxlength="12" autocomplete="username" autocapitalize="words" autocorrect="off" spellcheck="false" placeholder="${t('bv. Lotte')}"></div>
    <div><label for="kPw" class="kPwL"></label><div class="kPw"><input id="kPw" type="text" maxlength="64" autocomplete="off" spellcheck="false" autocapitalize="none" autocorrect="off"></div></div>
    <p class="err kErr"></p><p class="ok kOk"></p>
    <p class="kKl kTip"></p>
    <div class="grow"></div>
    <button class="kGo kPGo" type="button"></button>
  </div>`;
  const q = (s) => el.querySelector(s), qa = (s) => [...el.querySelectorAll(s)];
  const api = { onDone: null, onClose: null };
  let stap = 'welkom', inGame = false, busy = false, conf = { mail: false, google: null, apple: null };
  let ticket = null, koppelen = false, mail = '', wachtTot = 0, tik = 0, pwMode = 'nieuw';
  const fout = (e) => { const w = e.info && e.info.wait; return w ? t('Wacht nog {0} seconden.', w) : t(e.message, e.info && e.info.other); };
  const toon = (s) => {
    stap = s; for (const d of qa('.kStap')) d.classList.toggle('hide', d.dataset.s !== s);
    host.classList.toggle('kVol', s !== 'welkom');
    for (const e of qa('.err')) e.textContent = '';
    const f = { mail: '#kMail', oud: '#kON', naam: '#kNm' }[s]; if (f) setTimeout(() => { try { q(f).focus({ preventScroll: true }); } catch (e) { /* */ } }, 60);
    window.scrollTo(0, 0); host.scrollTop = 0;
  };
  const klaar = (r) => { for (const i of qa('input')) i.blur(); window.scrollTo(0, 0); if (api.onDone) api.onDone(r, inGame); };
  const bezig = async (knop, f) => { if (busy) return; busy = true; if (knop) knop.disabled = true; try { await f(); } finally { busy = false; if (knop) knop.disabled = false; } };

  // ---- welke manieren staan aan
  const heeft = () => ({ apple: !!conf.apple && !NATIVE(), google: !!conf.google && !NATIVE(), mail: !!conf.mail });
  function knoppen() {
    const h = heeft(), iets = h.apple || h.google || h.mail;
    q('[data-doe=apple]').classList.toggle('hide', !h.apple);
    q('.kG').classList.toggle('hide', !h.google);
    q('[data-doe=mail]').classList.toggle('hide', !h.mail);
    q('.kPwNieuw').classList.toggle('hide', iets);   // zolang er nog niets aan staat: het oude aanmelden met naam en wachtwoord
    if (h.google) googleKnop(q('.kGbtn'));
  }
  // na Apple, Google of de code: wat nu?
  async function na(r) {
    if (r.known) {
      if (koppelen && konto.me) { q('.kAErr').textContent = t('Dit hoort al bij een ander account ({0}).', r.name); toon('account'); return; }
      klaar(konto.binnen(r)); return;
    }
    if (konto.me) {   // ingelogd (oud account of Instellingen): deze manier erbij
      await konto.link(r.ticket);
      if (stap === 'koppel' || !inGame) { klaar({ reload: false }); return; }
      tekenAccount(); toon('account'); q('.kAOk').textContent = t('Gekoppeld!'); return;
    }
    ticket = r.ticket; naamOpen();
  }
  const metFout = (plek) => async (f) => { try { await f(); } catch (e) { q(plek).textContent = fout(e); } };

  // ---- Google: Google tekent de knop zelf; die komt in een witte strook zodat hij er uitziet als de andere knoppen
  let gNonce = '', gPlek = '.kWErr';
  function googleKnop(box) {
    if (!gisLaden) gisLaden = laad('https://accounts.google.com/gsi/client');
    gisLaden.then(() => {
      const g = window.google && window.google.accounts && window.google.accounts.id; if (!g) return;
      if (!gNonce) {
        gNonce = nonce();
        g.initialize({ client_id: conf.google, nonce: gNonce, ux_mode: 'popup', use_fedcm_for_button: true, auto_select: false, cancel_on_tap_outside: true, itp_support: true,
          callback: (res) => bezig(null, () => metFout(gPlek)(async () => na(await konto.google(res.credential, gNonce)))) });
      }
      box.innerHTML = '';
      const w = Math.max(200, Math.min(400, Math.round((box.parentElement.clientWidth || 320) - 8)));
      g.renderButton(box, { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'rectangular', logo_alignment: 'center', width: w, locale: lang });
    }).catch(() => { gisLaden = null; });
  }
  // ---- Apple: het venster van Apple (Apple JS), zonder naam of e-mail te vragen
  async function apple(plek) {
    await bezig(q('[data-doe=apple]'), () => metFout(plek)(async () => {
      if (!appleLaden) appleLaden = laad('https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/' + (lang === 'en' ? 'en_US' : 'nl_NL') + '/appleid.auth.js').catch((e) => { appleLaden = null; throw e; });
      await appleLaden;
      const n = nonce();
      window.AppleID.auth.init({ clientId: conf.apple, scope: '', redirectURI: location.origin + location.pathname, usePopup: true, nonce: n, state: n.slice(0, 8) });
      let res; try { res = await window.AppleID.auth.signIn(); } catch (e) { if (e && e.error === 'popup_closed_by_user') return; throw new Error('Inloggen mislukt. Probeer opnieuw.'); }
      na(await konto.apple(res.authorization.id_token, n));
    }));
  }

  // ---- welkom
  q('[data-doe=apple]').addEventListener('click', () => { gPlek = '.kWErr'; apple('.kWErr'); });
  q('[data-doe=mail]').addEventListener('click', () => { koppelen = false; q('#kMail').value = mail; toon('mail'); });
  q('[data-doe=oud]').addEventListener('click', () => { q('#kON').value = cleanName(get('sleerace.naam') || ''); q('#kOP').value = ''; q('.kONoot').classList.toggle('hide', !(heeft().apple || heeft().google || heeft().mail)); toon('oud'); });
  q('.kPwNieuw').addEventListener('click', () => pwOpen('nieuw'));
  q('.kLater').addEventListener('click', () => { for (const i of qa('input')) i.blur(); window.scrollTo(0, 0); if (api.onClose) api.onClose(inGame); });
  for (const b of qa('[data-terug]')) b.addEventListener('click', () => { const s = b.dataset.terug; if (s === 'spel') { if (api.onClose) api.onClose(true); return; } if (s === 'welkom' && koppelen) { toon('account'); return; } toon(s); });

  // ---- e-mail en code
  const tikOpnieuw = () => {
    clearInterval(tik); const b = q('.kOpnieuw');
    const verf = () => { const s = Math.ceil((wachtTot - Date.now()) / 1000); b.disabled = s > 0; b.textContent = s > 0 ? t('stuur opnieuw ({0})', `0:${String(s).padStart(2, '0')}`) : t('stuur opnieuw'); if (s <= 0) clearInterval(tik); };
    verf(); tik = setInterval(verf, 1000);
  };
  async function stuur(knop, plek) {
    const m = q('#kMail').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) { q(plek).textContent = t('Dat e-mailadres klopt niet.'); return; }
    await bezig(knop, () => metFout(plek)(async () => {
      const r = await konto.mailStart(m, lang); mail = m; wachtTot = Date.now() + 45000;
      q('.kNaar').textContent = m; for (const i of qa('.kCode input')) i.value = '';
      if (stap !== 'code') toon('code'); tikOpnieuw(); setTimeout(() => qa('.kCode input')[0].focus(), 80);
      void r;
    }));
  }
  q('.kMGo').addEventListener('click', () => stuur(q('.kMGo'), '.kMErr'));
  q('#kMail').addEventListener('keydown', (e) => { if (e.key === 'Enter') stuur(q('.kMGo'), '.kMErr'); });
  q('.kOpnieuw').addEventListener('click', () => stuur(q('.kOpnieuw'), '.kCErr'));
  const vakjes = qa('.kCode input');
  const code = () => vakjes.map((i) => i.value).join('');
  async function check() {
    const c = code(); if (c.length !== 6) { q('.kCErr').textContent = t('Tik de 6 cijfers in.'); return; }
    await bezig(q('.kCGo'), () => metFout('.kCErr')(async () => { const r = await konto.mailVerify(mail, c); clearInterval(tik); await na(r); }));
    if (q('.kCErr').textContent) { for (const i of vakjes) i.value = ''; vakjes[0].focus(); }
  }
  vakjes.forEach((v, i) => {
    v.addEventListener('input', () => {
      const d = v.value.replace(/\D/g, '');
      if (d.length > 1) { d.slice(0, 6).split('').forEach((x, j) => { if (vakjes[j]) vakjes[j].value = x; }); vakjes[Math.min(5, d.length - 1)].focus(); }   // geplakt of door iOS ingevuld
      else { v.value = d; if (d && vakjes[i + 1]) vakjes[i + 1].focus(); }
      if (code().length === 6) check();
    });
    v.addEventListener('keydown', (e) => { if (e.key === 'Backspace' && !v.value && vakjes[i - 1]) { vakjes[i - 1].value = ''; vakjes[i - 1].focus(); } if (e.key === 'Enter') check(); });
  });
  q('.kCGo').addEventListener('click', check);

  // ---- spelersnaam (eerste keer)
  const jaar = new Date().getFullYear();
  q('#kJaar').innerHTML = `<option value="">${t('Kies')}</option>` + Array.from({ length: 80 }, (_, i) => jaar - 4 - i).map((y) => `<option>${y}</option>`).join('');
  const kind = () => { const y = Number(q('#kJaar').value); return !!y && jaar - y < 13; };
  let vrijT = 0, vrijN = '';
  function vrij() {
    const n = cleanName(q('#kNm').value), p = q('.kVrij'), inp = q('#kNm');
    clearTimeout(vrijT); inp.classList.remove('goed'); p.className = 'kVrij'; p.textContent = '';
    if (!n) return; if (!nameOk(n)) { p.classList.add('fout'); p.textContent = t('2 tot 12 letters of cijfers'); return; }
    vrijT = setTimeout(async () => { vrijN = n; try { const r = await konto.naamVrij(n); if (vrijN !== n) return; p.classList.add(r.free ? 'goed' : 'fout'); inp.classList.toggle('goed', !!r.free); p.textContent = r.free ? t('Deze naam is nog vrij') : t('Die naam is al bezet'); } catch (e) { /* zonder internet: bij het bevestigen */ } }, 350);
  }
  q('#kNm').addEventListener('input', vrij);
  q('.kChips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { q('#kNm').value = b.textContent; vrij(); } });
  q('#kJaar').addEventListener('change', () => q('.kOk2').classList.toggle('hide', !kind()));
  function naamOpen() {
    q('#kNm').value = cleanName(get('sleerace.naam') || ''); q('#kJaar').value = ''; q('.kOuder').checked = false; q('.kOk2').classList.add('hide');
    const k = [...KIDS].sort(() => Math.random() - 0.5).slice(0, 3); q('.kChips').innerHTML = k.map((n) => `<button type="button">${n}</button>`).join('');
    toon('naam'); vrij();
  }
  async function naamGo() {
    const n = cleanName(q('#kNm').value);
    if (!nameOk(n)) { q('.kNErr').textContent = t('Kies een naam van 2 tot 12 letters of cijfers.'); return; }
    if (!q('#kJaar').value) { q('.kNErr').textContent = t('Kies je geboortejaar.'); return; }
    if (kind() && !q('.kOuder').checked) { q('.kNErr').textContent = t('Vraag je mama of papa om het vakje aan te tikken.'); return; }
    await bezig(q('.kNGo'), () => metFout('.kNErr')(async () => { const r = await konto.claim(ticket, n); ticket = null; try { LS.setItem('sleerace.naam', n); } catch (e) { /* */ } klaar(r); }));
    if (/opnieuw met inloggen/.test(q('.kNErr').textContent)) setTimeout(() => toon('welkom'), 1800);
  }
  q('.kNGo').addEventListener('click', naamGo);
  q('#kNm').addEventListener('keydown', (e) => { if (e.key === 'Enter') q('#kNm').blur(); });

  // ---- oud account: één keer naam + wachtwoord, daarna een manier koppelen
  async function oudGo() {
    const n = cleanName(q('#kON').value), p = q('#kOP').value;
    if (!nameOk(n) || !p) { q('.kOErr').textContent = t('Vul je naam en je wachtwoord in.'); return; }
    await bezig(q('.kOGo'), () => metFout('.kOErr')(async () => {
      const r = await konto.login(n, p); q('#kOP').value = '';
      const h = heeft();
      if (r.reload || !(h.apple || h.google || h.mail)) { if (r.reload && (h.apple || h.google || h.mail)) { try { sessionStorage.setItem('sleerace.koppel', '1'); } catch (e) { /* */ } } klaar(r); return; }
      koppelOpen();
    }));
  }
  q('.kOGo').addEventListener('click', oudGo);
  q('#kOP').addEventListener('keydown', (e) => { if (e.key === 'Enter') oudGo(); });
  q('#kON').addEventListener('keydown', (e) => { if (e.key === 'Enter') q('#kOP').focus(); });
  function koppelKnoppen(box, plek) {
    const h = heeft(); box.innerHTML = '';
    if (h.apple) { const b = document.createElement('button'); b.type = 'button'; b.className = 'kM apple'; b.innerHTML = `${ICO.apple}<span>${t('Doorgaan met Apple')}</span>`; b.addEventListener('click', () => { gPlek = plek; apple(plek); }); box.appendChild(b); }
    if (h.google) { const d = document.createElement('div'); d.className = 'kG'; d.innerHTML = '<div></div>'; box.appendChild(d); gPlek = plek; googleKnop(d.firstChild); }
    if (h.mail) { const b = document.createElement('button'); b.type = 'button'; b.className = 'kM mail'; b.innerHTML = `${ICO.mail}<span>${t('Doorgaan met e-mail')}</span>`; b.addEventListener('click', () => { koppelen = true; q('#kMail').value = mail; toon('mail'); }); box.appendChild(b); }
  }
  function koppelOpen() { koppelen = true; koppelKnoppen(q('.kKoppelKn'), '.kKErr'); toon('koppel'); }
  q('.kKLater').addEventListener('click', () => klaar({ reload: false }));

  // ---- Instellingen > Account
  const NAMEN = { apple: 'Apple', google: 'Google', mail: t('E-mail') };
  function tekenAccount() {
    const me = konto.me; if (!me) return;
    q('.kAv').textContent = (me.name || '?').slice(0, 1).toUpperCase(); q('.kWijs .kNm').textContent = me.name;
    q('.kReset').classList.toggle('hide', !me.admin); q('.kHer').classList.add('hide');
    const h = heeft(), lijst = q('.kLijst'); lijst.innerHTML = '';
    for (const p of ['apple', 'google', 'mail']) {
      const w = (me.ways || []).find((x) => x.provider === p);
      if (!w && !h[p]) continue;
      const rij = document.createElement('div'); rij.className = 'kRij';
      rij.innerHTML = `<span class="ic ${p}">${ICO[p]}</span><div class="tx"><b>${NAMEN[p]}</b><span>${w ? (w.hint || (p === 'apple' ? t('Verborgen e-mailadres') : t('Gekoppeld'))) : t('Niet gekoppeld')}</span></div>`;
      if (w) { const s = document.createElement('span'); s.className = 'aan'; s.innerHTML = ICO.vink + t('Gekoppeld'); rij.appendChild(s); }
      else { const b = document.createElement('button'); b.type = 'button'; b.textContent = t('Koppel'); b.addEventListener('click', () => koppelEen(p, rij)); rij.appendChild(b); }
      lijst.appendChild(rij);
    }
    if (me.password) { const rij = document.createElement('div'); rij.className = 'kRij'; rij.innerHTML = `<span class="ic"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span><div class="tx"><b>${t('Naam en wachtwoord')}</b><span>${t('Het oude inloggen')}</span></div>`; lijst.appendChild(rij); }
    if (!lijst.children.length) lijst.innerHTML = `<div class="kRij"><div class="tx"><span>${t('Inloggen met Apple, Google of e-mail komt binnenkort.')}</span></div></div>`;
  }
  function koppelEen(p, rij) {
    koppelen = true; q('.kAOk').textContent = '';
    if (p === 'mail') { q('#kMail').value = mail; toon('mail'); return; }
    if (p === 'apple') { gPlek = '.kAErr'; apple('.kAErr'); return; }
    // Google: de knop van Google komt in de plaats van "Koppel"
    const d = document.createElement('div'); d.className = 'kG'; d.style.cssText = 'flex:0 0 13em;height:2.9em'; d.innerHTML = '<div></div>';
    rij.lastChild.replaceWith(d); gPlek = '.kAErr'; googleKnop(d.firstChild);
  }
  q('.kHernoem').addEventListener('click', () => { q('.kHer').classList.toggle('hide'); q('#kHN').value = konto.me ? konto.me.name : ''; q('#kHN').focus(); });
  const hernoem = () => bezig(q('.kHOk'), () => metFout('.kAErr')(async () => { const n = cleanName(q('#kHN').value); if (!nameOk(n)) throw new Error('Kies een naam van 2 tot 12 letters of cijfers.'); await konto.rename(n); tekenAccount(); q('.kAOk').textContent = t('Je heet nu {0}.', n); if (api.onNaam) api.onNaam(n); }));
  q('.kHOk').addEventListener('click', hernoem); q('#kHN').addEventListener('keydown', (e) => { if (e.key === 'Enter') hernoem(); });
  q('.kUit').addEventListener('click', () => bezig(q('.kUit'), async () => { await konto.logout(); if (api.onClose) api.onClose(true); }));
  q('.kReset').addEventListener('click', () => pwOpen('reset'));
  q('.kWis').addEventListener('click', () => { q('label[for=kWN]').textContent = t('Typ {0} om te bevestigen', konto.me ? konto.me.name : ''); q('#kWN').value = ''; toon('wis'); });
  q('.kWisGo').addEventListener('click', () => bezig(q('.kWisGo'), () => metFout('.kWisErr')(async () => {
    const n = cleanName(q('#kWN').value); if (!konto.me || n.toLowerCase() !== konto.me.name.toLowerCase()) throw new Error('Typ je spelersnaam om te bevestigen.');
    await konto.wis(n); if (api.onWis) api.onWis();
  })));

  // ---- het oude formulier: naam + wachtwoord (aanmelden zolang er niets anders aan staat, en de beheerder die een wachtwoord reset)
  function pwTeken() {
    const reset = pwMode === 'reset';
    q('.kPwH').textContent = reset ? t('Wachtwoord resetten') : t('Maak een account');
    q('.kNames').classList.toggle('hide', !reset);
    q('.kPwL').textContent = reset ? t('Nieuw wachtwoord') : t('Wachtwoord');
    q('.kPGo').textContent = reset ? t('ZET NIEUW WACHTWOORD') : t('MAAK ACCOUNT');
    q('.kTip').textContent = reset ? t('Tik een naam aan of tik hem in. De speler logt daarna in met het nieuwe wachtwoord.') : t('Zo blijven je sleeër, je punten en je sterren bewaard, ook op een nieuw toestel. Onthoud je wachtwoord goed!');
    q('[data-s=pw] [data-terug]').dataset.terug = reset ? 'account' : 'welkom';
  }
  function pwOpen(m) {
    pwMode = m; q('#kName').value = m === 'reset' ? '' : cleanName(get('sleerace.naam') || ''); q('#kPw').value = ''; q('.kOk').textContent = ''; q('.kNames').innerHTML = '';
    if (m === 'reset') konto.list().then((l) => { q('.kNames').innerHTML = ''; for (const a of l) { const b = document.createElement('button'); b.type = 'button'; b.textContent = a.name; q('.kNames').appendChild(b); } }).catch((e) => { q('.kErr').textContent = fout(e); });
    pwTeken(); toon('pw');
  }
  q('.kNames').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { q('#kName').value = b.textContent; q('#kPw').focus(); } });
  async function pwGo() {
    const n = cleanName(q('#kName').value), p = q('#kPw').value; q('.kErr').textContent = ''; q('.kOk').textContent = '';
    if (!nameOk(n)) { q('.kErr').textContent = t('Kies een naam van 2 tot 12 letters of cijfers.'); return; }
    if (p.length < 4) { q('.kErr').textContent = t('Kies een wachtwoord van minstens 4 tekens.'); return; }
    await bezig(q('.kPGo'), () => metFout('.kErr')(async () => {
      if (pwMode === 'reset') { await konto.reset(n, p); q('.kOk').textContent = t('Klaar: {0} logt nu in met het nieuwe wachtwoord.', n); q('#kName').value = ''; q('#kPw').value = ''; }
      else klaar(await konto.signup(n, p));
    }));
  }
  q('.kPGo').addEventListener('click', pwGo);
  q('#kPw').addEventListener('keydown', (e) => { if (e.key === 'Enter') pwGo(); });

  // m: 'welkom' (of 'nieuw'/'in', van vroeger), 'account', 'reset', 'koppel'; fromGame: geopend vanuit het spel (dan is "later" gewoon terug)
  api.open = async (m, fromGame, msg) => {
    inGame = !!fromGame; koppelen = false; ticket = null;
    if (m === 'nieuw' || m === 'in') m = konto.me ? 'account' : 'welkom';
    q('.kWTitel').textContent = inGame ? t('Bewaar je sleeër en je records') : t('Bewaar je sleeër en je records');
    q('.kWTekst').textContent = t('Speel verder op elk toestel en race tegen je vrienden.');
    q('.kLater').textContent = inGame ? t('Nu niet') : t('Eerst spelen zonder account');
    if (m === 'reset') pwOpen('reset'); else toon(m === 'koppel' ? 'welkom' : m);
    if (msg) q('.kWErr').textContent = msg;
    conf = await konto.config(); knoppen();
    if (m === 'account') { tekenAccount(); konto.ververs().then(() => { if (stap === 'account') tekenAccount(); }); }
    if (m === 'koppel') koppelOpen();
  };
  // de rij "Account" bij Instellingen: één knop naar het accountscherm (of naar inloggen)
  api.row = (setHost, open) => {
    const row = document.createElement('div'); row.className = 'seg kRow'; setHost.appendChild(row);
    const paint = () => {
      row.innerHTML = ''; const l = document.createElement('span'); l.textContent = t('Account'); row.appendChild(l);
      const btn = (txt, f, cls) => { const b = document.createElement('button'); b.textContent = txt; if (cls) b.className = cls; if (f) b.addEventListener('click', f); row.appendChild(b); };
      if (konto.me) btn(konto.me.name, () => open('account'), 'sel');
      else btn(t('INLOGGEN'), () => open('welkom'));
    };
    paint(); return paint;
  };
  return api;
}
