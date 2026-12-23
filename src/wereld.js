// Jouw plaats in de wereld (23 dec 2026). Andy: "Heeft iemand mijn tijd verbeterd? Wereldwijd. Niet enkel onderling."
// Elke piste heeft al een ranking op de server (sleddor-dev, src/sbord.js: één rij per speler, de snelste vijftig). Dit houdt bij waar jij staat, wie er net boven
// je staat en wie je voorbijging sinds je laatst keek. Daarvoor hoeft de server niets nieuws te kunnen: het spel vraagt telkens een handvol borden na.
//   opslag sleerace.wereld = { p: { piste: { k, r, n, ms, boven, onder, top, g, at } }, nieuws: [{ p, dev, naam, ms, ik, van, naar, at }], t }
//     r = jouw plaats (0 = niet bij de eerste vijftig), n = zoveel rijen (50 = er zijn er misschien meer), boven / onder / top = [toestel, naam, ms], g = de nieuwste rij die je al zag
//   o: { api, dev, mag(), naam(), eigen(piste) -> je beste rit { k, t, ... } of null }
const KEY = 'sleerace.wereld', TOP = 50, PER_RONDE = 6, RUST = 3 * 60000, VERS = 45000;
const leeg = () => ({ p: {}, nieuws: [], t: 0 }), rij = (x) => (x ? [x.dev, String(x.naam).slice(0, 16), x.ms] : null);
export function createWereld(o) {
  let S; try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; } if (!S || typeof S !== 'object' || !S.p || !Array.isArray(S.nieuws)) S = leeg();
  const zet = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* geen opslag */ } };
  const goed = (l) => Array.isArray(l) && l.every((x) => x && typeof x.dev === 'string' && typeof x.ms === 'number');
  // een vers bord van de server: waar sta ik, en ging er iemand voorbij? -> { van, naar, n, boven, top }
  function verwerk(p, k, l) {
    const i = l.findIndex((x) => x.dev === o.dev), oud = S.p[p] && S.p[p].k === k ? S.p[p] : null, ms = i < 0 ? 0 : l[i].ms, r = i + 1, g = l.reduce((a, x) => Math.max(a, x.at || 0), 0);
    if (oud && oud.r > 0) {
      const weg = i < 0 && l.length >= TOP, zelfde = i >= 0 && ms === oud.ms;
      if (weg || (zelfde && r > oud.r)) {
        const boven = weg ? l : l.slice(0, i), wie = boven.filter((x) => (x.at || 0) > oud.g).pop() || boven[boven.length - 1];   // wie er net boven je kwam: die is het best te pakken
        S.nieuws = [{ p, dev: wie.dev, naam: String(wie.naam).slice(0, 16), ms: wie.ms, ik: oud.ms, van: oud.r, naar: weg ? TOP + 1 : r, at: wie.at || 0 }, ...S.nieuws.filter((x) => x.p !== p)].slice(0, 12);
      }
    }
    const terug = ms ? S.nieuws.find((x) => x.p === p && x.ms >= ms) : null; if (terug) S.nieuws = S.nieuws.filter((x) => x !== terug);   // jij bent weer sneller: het nieuws is voorbij
    S.p[p] = { k, r, n: l.length, ms: ms || (oud ? oud.ms : 0), boven: rij(i > 0 ? l[i - 1] : i < 0 && l.length >= TOP ? l[TOP - 1] : null), onder: rij(i < 0 ? null : l[i + 1]), top: rij(l[0]), g, at: Date.now() }; zet();
    return { van: oud ? oud.r : 0, naar: r, n: l.length, boven: S.p[p].boven, onder: S.p[p].onder, top: S.p[p].top, terug: terug ? terug.naam : '', rijen: l };
  }
  const vraag = async (url, body) => { const r = await fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined); if (!r.ok) throw new Error(String(r.status)); const l = await r.json(); if (!goed(l)) throw new Error('bord'); return l; };
  // je beste rit insturen: het antwoord is meteen het nieuwe bord. Met een naam uit de woordlijsten, nooit de naam die je zelf typte
  async function stuur(p, rit) { if (!o.mag() || !rit) return null; try { return verwerk(p, rit.k, await vraag(o.api + p, { dev: o.dev, naam: o.naam(), t: rit.t, g: rit })); } catch (e) { return null; } }
  async function haal(p, k, vers = VERS) {
    const q = S.p[p]; if (!o.mag()) return null; if (q && q.k === k && Date.now() - q.at < vers) return { van: q.r, naar: q.r, n: q.n, boven: q.boven, onder: q.onder, top: q.top };
    try {
      const l = await vraag(`${o.api}${p}?k=${encodeURIComponent(k)}`), rit = o.eigen(p), ik = l.find((x) => x.dev === o.dev), uit = verwerk(p, k, l);
      if (rit && rit.k === k && (!ik ? l.length < TOP || rit.t * 1000 < l[l.length - 1].ms : ik.ms > Math.round(rit.t * 1000) + 5)) return (await stuur(p, rit)) || uit;   // je beste rit raakte nooit op de server (geen internet toen je binnenkwam)
      return uit;
    } catch (e) { return null; }
  }
  // het hele bord, voor de lijst: altijd vers. null = geen verbinding
  async function bord(p, k) { if (!o.mag()) return null; try { const l = await vraag(`${o.api}${p}?k=${encodeURIComponent(k)}`); verwerk(p, k, l); return l; } catch (e) { return null; } }
  const ruw = async (p, k) => { if (!o.mag()) return null; try { return await vraag(`${o.api}${p}?k=${encodeURIComponent(k)}`); } catch (e) { return null; } };   // een bord dat we niet volgen (de piste van gisteren)
  let bezig = false;
  // bij het openen en bij het terugkomen: een handvol borden nakijken, de langst vergeten eerst. ids = alle pistes. Geeft terug of er iets veranderde
  async function ronde(ids) {
    if (bezig || !o.mag() || Date.now() - (S.t || 0) < RUST) return false; bezig = true; S.t = Date.now(); const foto = () => Object.keys(S.p).map((p) => p + S.p[p].r).join() + S.nieuws.map((x) => x.p + x.dev + x.ms).join(), was = foto();
    const l = ids.map((p) => { const q = S.p[p], rit = q && q.r ? null : o.eigen(p); return q && q.r ? [p, q.k, q.at] : rit && !(q && q.k === rit.k && Date.now() - q.at < 864e5) ? [p, rit.k, 0] : null; }).filter(Boolean).sort((a, b) => a[2] - b[2]).slice(0, PER_RONDE);
    for (const [p, k] of l) await haal(p, k, 60000);
    bezig = false; zet(); return foto() !== was;
  }
  return {
    stuur, haal, bord, ruw, ronde, verwerk,
    plaats: (p) => { const q = S.p[p]; return q && q.r ? { r: q.r, n: q.n, ms: q.ms, boven: q.boven, top: q.top, k: q.k } : null; },
    nieuws: () => S.nieuws.slice(), nieuwsOp: (p) => S.nieuws.find((x) => x.p === p) || null,
    vers: () => S.nieuws.filter((x) => !x.z), gezien() { for (const x of S.nieuws) x.z = 1; zet(); },   // elk nieuws komt één keer groot op het scherm; daarna blijft het in de lijst staan tot je hem terugpakte
    ruim(houd) { const n = S.nieuws.length; for (const p of Object.keys(S.p)) if (!houd(p)) delete S.p[p]; S.nieuws = S.nieuws.filter((x) => houd(x.p)); if (n !== S.nieuws.length) zet(); },   // pistes die er niet meer zijn (de piste van gisteren)
    alle: () => Object.keys(S.p).filter((p) => S.p[p].r > 0),
    records: () => Object.keys(S.p).filter((p) => S.p[p].r === 1 && S.p[p].n > 1).length,
  };
}
