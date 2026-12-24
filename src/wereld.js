// Jouw plaats in de wereld (23 dec 2026). Andy: "Heeft iemand mijn tijd verbeterd? Wereldwijd. Niet enkel onderling."
// Elke piste heeft een ranking op de server (sleddor-dev, src/sbord.js: één rij per speler). Dit houdt bij waar jij staat, wie er net boven je staat en wie je voorbijging
// sinds je laatst keek.
// Sinds 24 dec telt de server iedereen: ook als je duizendste bent, krijg je je echte plaats en wie er net voor je zit (POST 2/rit en 2/stand). Een server die dat nog niet kent
// (404), geeft enkel de snelste vijftig: dan zoeken we onszelf in dat bord, zoals vroeger.
//   opslag sleerace.wereld = { p: { piste: { k, r, n, ms, boven, onder, top, g, at } }, nieuws: [{ p, dev, naam, ms, ik, van, naar, at }], t, weg: { piste: tijd } na wis() }
//     r = jouw plaats (0 = we weten ze niet), n = zoveel spelers (bij een oude server hoogstens 50), boven / onder / top = [toestel, naam, ms], g = de klok van de server toen je laatst keek
//     nieuws: van en naar = je plaats toen en nu (naar 0 = voorbij plaats vijftig, bij een oude server)
//   o: { api, dev, mag(), naam(), eigen(piste) -> je beste rit { k, t, ... } of null }
import { kennissen } from './bijnaam.js';
const KEY = 'sleerace.wereld', TOP = 50, PER_RONDE = 8, RUST = 3 * 60000, VERS = 45000, NIEUWS_TOT = 100;   // stond je lager dan NIEUWS_TOT, dan gaat er altijd wel iemand voorbij: dat is geen nieuws (een vriend wel)
const leeg = () => ({ p: {}, nieuws: [], t: 0 }), rij = (x) => (x ? [x.dev, String(x.naam).slice(0, 16), x.ms] : null);
export function createWereld(o) {
  let S; try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; } if (!S || typeof S !== 'object' || !S.p || !Array.isArray(S.nieuws)) S = leeg();
  const zet = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* geen opslag */ } };
  const goed = (l) => Array.isArray(l) && l.every((x) => x && typeof x.dev === 'string' && typeof x.ms === 'number');
  const vorig = (p, k) => (S.p[p] && S.p[p].k === k ? S.p[p] : null);
  // wat we nu weten over één piste, en wie je voorbijging -> { van, naar, n, boven, onder, top, terug }
  function boek(p, k, q, wie) {
    const oud = vorig(p, k); if (wie) S.nieuws = [{ p, dev: wie.dev, naam: String(wie.naam).slice(0, 16), ms: wie.ms, ik: oud.ms, van: oud.r, naar: q.r, at: wie.at || 0 }, ...S.nieuws.filter((x) => x.p !== p)].slice(0, 12);
    const terug = q.ms ? S.nieuws.find((x) => x.p === p && x.ms >= q.ms) : null; if (terug) S.nieuws = S.nieuws.filter((x) => x !== terug);   // jij bent weer sneller: het nieuws is voorbij
    S.p[p] = { k, ...q, ms: q.ms || (oud ? oud.ms : 0), at: Date.now() }; zet();
    return { van: oud ? oud.r : 0, naar: q.r, n: q.n, boven: q.boven, onder: q.onder, top: q.top, terug: terug ? terug.naam : '' };
  }
  // een vers bord van een oude server: waar sta ik, en ging er iemand voorbij?
  function verwerk(p, k, l) {
    const i = l.findIndex((x) => x.dev === o.dev), oud = vorig(p, k), ms = i < 0 ? 0 : l[i].ms, r = i + 1, vol = i < 0 && l.length >= TOP; let wie = null;
    if (oud && oud.r > 0 && ((vol && oud.r <= TOP) || (i >= 0 && ms === oud.ms && r > oud.r))) { const boven = vol ? l : l.slice(0, i); wie = boven.filter((x) => (x.at || 0) > oud.g).pop() || boven[boven.length - 1]; }   // wie er net boven je kwam: die is het best te pakken
    return boek(p, k, { r, n: l.length, ms, boven: rij(i > 0 ? l[i - 1] : vol ? l[TOP - 1] : null), onder: rij(i < 0 ? null : l[i + 1]), top: rij(l[0]), g: l.reduce((a, x) => Math.max(a, x.at || 0), 0) }, wie);
  }
  // een antwoord van de server van 24 dec
  function verwerkStand(u) {
    const oud = vorig(u.p, u.k), wie = oud && oud.r > 0 && u.r > oud.r && u.ms === oud.ms ? u.voorbij || u.boven : null;
    return boek(u.p, u.k, { r: u.r, n: u.n, ms: u.ms, boven: rij(u.boven), onder: rij(u.onder), top: rij(u.top), g: u.nu || 0 }, wie && (oud.r <= NIEUWS_TOT || kennissen()[wie.dev]) ? wie : null);
  }
  const vraag = async (url, body) => { const r = await fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined); if (!r.ok) throw new Error(String(r.status)); const l = await r.json(); if (!goed(l)) throw new Error('bord'); return l; };
  const lijst = (p, k) => vraag(`${o.api}${p}?k=${encodeURIComponent(k)}&ik=${o.dev}`);   // ik: zo herkent het spel je eigen rij, van de anderen geeft de server het toestel niet
  let oudeServer = false;
  // null = deze server kent het niet. Als gewone tekst: dan hoeft de browser niet eerst apart te vragen of het mag
  async function nieuw(wat, body) { if (oudeServer) return null; const r = await fetch(o.api + '2/' + wat, { method: 'POST', body: JSON.stringify({ dev: o.dev, ...body }) }); if (r.status === 404) { oudeServer = true; return null; } if (!r.ok) throw new Error(String(r.status)); return r.json(); }
  const stand = (l) => nieuw('stand', { l: l.map(([p, k]) => { const q = vorig(p, k); return q && q.r ? [p, k, q.r, q.g] : [p, k]; }) });
  // je beste rit insturen: het antwoord is meteen je nieuwe plaats. Met een naam uit de woordlijsten, nooit de naam die je zelf typte
  async function stuur(p, rit) {
    if (!o.mag() || !rit) return null; const b = { naam: o.naam(), t: rit.t, g: rit };
    try { const u = await nieuw('rit', { p, ...b }); return u ? verwerkStand(u) : verwerk(p, rit.k, await vraag(o.api + p, { dev: o.dev, ...b })); } catch (e) { return null; }
  }
  // je beste rit raakte nooit op de server (geen internet toen je binnenkwam)? Dan gaat hij nu
  const mist = (p, k, ms) => { const rit = o.eigen(p); return rit && rit.k === k && (!ms || ms > Math.round(rit.t * 1000) + 5) && !(S.weg && S.weg[p] <= rit.t) ? rit : null; };
  async function haal(p, k, vers = VERS) {
    const q = S.p[p]; if (!o.mag()) return null; if (q && q.k === k && Date.now() - q.at < vers) return { van: q.r, naar: q.r, n: q.n, boven: q.boven, onder: q.onder, top: q.top };
    try {
      const u = await stand([[p, k]]); if (u) { const uit = verwerkStand(u[0]), rit = mist(p, k, u[0].ms); return (rit && await stuur(p, rit)) || uit; }
      const l = await lijst(p, k), uit = verwerk(p, k, l), ik = l.find((x) => x.dev === o.dev), rit = mist(p, k, ik ? ik.ms : 0);
      return (rit && (ik || l.length < TOP || rit.t * 1000 < l[l.length - 1].ms) && await stuur(p, rit)) || uit;
    } catch (e) { return null; }
  }
  // de snelste vijftig, voor de lijst: altijd vers. null = geen verbinding. Je eigen plaats staat daarna in plaats(p)
  async function bord(p, k) {
    if (!o.mag()) return null;
    try { const [l, u] = await Promise.all([lijst(p, k), stand([[p, k]]).catch(() => null)]); if (!u) { if (oudeServer) verwerk(p, k, l); return l; } verwerkStand(u[0]); const rit = mist(p, k, u[0].ms); return rit && await stuur(p, rit) ? await lijst(p, k) : l; } catch (e) { return null; }
  }
  // de uitslag van een bord dat we niet volgen (de piste van gisteren): { rijen: de snelste vijftig, r: jouw plaats, ms, n: zoveel spelers, meer: er zijn er misschien nog }
  async function uitslag(p, k) {
    if (!o.mag()) return null;
    try {
      let [l, u] = await Promise.all([lijst(p, k), stand([[p, k]]).catch(() => null)]); const i = l.findIndex((x) => x.dev === o.dev), rit = u && mist(p, k, u[0].ms);
      if (rit) { const v = await nieuw('rit', { p, naam: o.naam(), t: rit.t, g: rit }).catch(() => null); if (v) { u = [v]; l = await lijst(p, k); } }
      return u ? { rijen: l, r: u[0].r, ms: u[0].ms, n: Math.max(u[0].n, l.length), meer: false } : { rijen: l, r: i + 1, ms: i < 0 ? 0 : l[i].ms, n: l.length, meer: l.length >= TOP };
    } catch (e) { return null; }
  }
  let bezig = false;
  // bij het openen en bij het terugkomen: een handvol pistes nakijken, de langst vergeten eerst. ids = alle pistes. Geeft terug of er iets veranderde
  async function ronde(ids) {
    if (bezig || !o.mag() || Date.now() - (S.t || 0) < RUST) return false; bezig = true; S.t = Date.now(); const foto = () => Object.keys(S.p).map((p) => p + S.p[p].r).join() + S.nieuws.map((x) => x.p + x.dev + x.ms).join(), was = foto();
    const l = ids.map((p) => { const q = S.p[p], rit = q && q.r ? null : o.eigen(p); return q && q.r ? [p, q.k, q.at] : rit && !(q && q.k === rit.k && Date.now() - q.at < 864e5) ? [p, rit.k, 0] : null; }).filter(Boolean).sort((a, b) => a[2] - b[2]).slice(0, PER_RONDE);
    try {
      const u = l.length ? await stand(l) : []; if (u) for (const x of u) { verwerkStand(x); const rit = mist(x.p, x.k, x.ms); if (rit) await stuur(x.p, rit); }
      else for (const [p, k] of l.slice(0, 6)) await haal(p, k, 60000);
    } catch (e) { /* geen internet: de volgende keer */ }
    bezig = false; zet(); return foto() !== was;
  }
  return {
    stuur, haal, bord, uitslag, ronde, verwerk, verwerkStand,
    // alles van dit toestel van de server halen (wie zijn account verwijdert). Wat je tot nu reed, sturen we daarna niet opnieuw in: ritten = [[piste, tijd], ...]. Wat je nog rijdt, telt wel weer
    async wis(ritten = []) { try { if (!(await nieuw('wis', {}))) return false; } catch (e) { return false; } S = { ...leeg(), weg: Object.fromEntries(ritten) }; zet(); return true; },
    plaats: (p) => { const q = S.p[p]; return q && q.r ? { r: q.r, n: q.n, ms: q.ms, boven: q.boven, onder: q.onder, top: q.top, k: q.k } : null; },
    nieuws: () => S.nieuws.slice(), nieuwsOp: (p) => S.nieuws.find((x) => x.p === p) || null,
    vers: () => S.nieuws.filter((x) => !x.z), gezien() { for (const x of S.nieuws) x.z = 1; zet(); },   // elk nieuws komt één keer groot op het scherm; daarna blijft het in de lijst staan tot je hem terugpakte
    ruim(houd) { const n = S.nieuws.length; for (const p of Object.keys(S.p)) if (!houd(p)) delete S.p[p]; S.nieuws = S.nieuws.filter((x) => houd(x.p)); if (n !== S.nieuws.length) zet(); },   // pistes die er niet meer zijn (de piste van gisteren)
    alle: () => Object.keys(S.p).filter((p) => S.p[p].r > 0),
    records: () => Object.keys(S.p).filter((p) => S.p[p].r === 1 && S.p[p].n > 1).length,
  };
}
