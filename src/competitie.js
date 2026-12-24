// De weekcompetitie (stap 7, 23 dec 2026). Andy: "Het gaat nu over dynamics, spelers laten terugkeren ... Wereldwijd. Niet enkel onderling."
// Elke race geeft punten, een week lang, tegen hoogstens negentien andere spelers. Daarna gaat de top vijf naar de volgende divisie, van pinguïn tot yeti, en krijgt iedereen
// munten voor zijn plaats. In de eerste twee divisies kan je nooit zakken, en in een kleine groep ook niet. De week loopt gelijk met de expeditie en de kist (samen.js).
//
// Bewaren zonder nieuwe server, zoals de kist van je ploeg: een groep is een bord in de gewone ranking ('l' + week + divisie + nummer), je punten staan in de tijd.
// Groepen lopen een voor een vol: we zoeken de eerste met plaats (verdubbelen en dan halveren, dus ook bij duizenden groepen maar een handvol vragen).
//   opslag sleerace.comp = { w: week, d: divisie 0 tot 4, g: groep (0 = nog geen), n: punten, oud: { w, d, g, n } | null, af: laatste week waarvan je de uitslag kreeg, hoog: hoogste divisie, win: zo vaak eerste }
//          sleerace.compb = { id, r: [[toestel, naam, punten], ...] }   het laatst geziene bord, om meteen iets te kunnen tonen
import { weekVan, rit, telVan, bordVraag } from './samen.js';

export const DIVISIES = [
  { id: 'pinguin', naam: 'DE PINGUÏNS', kl: '#d98a4a' }, { id: 'zeehond', naam: 'DE ZEEHONDEN', kl: '#b9c8da' }, { id: 'yak', naam: 'DE YAKS', kl: '#ffc21f' }, { id: 'mammoet', naam: 'DE MAMMOETEN', kl: '#3fd0ff' }, { id: 'yeti', naam: "DE YETI'S", kl: '#c77dff' },
];
export const GROEP = 20, OMHOOG = 5, OMLAAG = 5, VAST = 2, ZAK_VANAF = 15, TOP = 3900;   // VAST = zoveel divisies waaruit je nooit zakt; ZAK_VANAF = een kleinere groep laat niemand zakken
const KEY = 'sleerace.comp', BORD = 'sleerace.compb', PRIJS = [300, 200, 150, 100, 100];
// wat een race oplevert. plaats telt altijd, de piste van de dag dubbel, en wie iets bijzonders doet krijgt er wat bij
export const PLAATS = [10, 8, 6, 5, 4];
export function punten({ plaats = 9, uit = true, dag = false, record = false, treden = 0, geklopt = false, baas = false, gelukt = false }) {
  if (!uit) return 1; return (PLAATS[plaats - 1] || 3) * (dag ? 2 : 1) + (record ? 2 : 0) + treden * 3 + (geklopt ? 5 : 0) + (baas ? 10 : 0) + (gelukt ? 7 : 0);
}
export const munten = (r, n, d) => { const x = n < 2 ? 100 : PRIJS[r - 1] || (r && r <= 10 ? 50 : 25); return Math.round(x * (1 + d * 0.25) / 5) * 5; };
export const zone = (r, n, d) => (r && r <= OMHOOG && d < DIVISIES.length - 1 ? 1 : d >= VAST && n >= ZAK_VANAF && (!r || r > n - OMLAAG) ? -1 : 0);   // 1 = je gaat omhoog, -1 = je zakt
export const bordId = (w, d, g) => 'l' + w + 'abcde'[d] + g.toString(36);

//   o: { api, dev, mag(), naam() }
export function createCompetitie(o) {
  const lees = (k, leeg) => { try { const x = JSON.parse(localStorage.getItem(k)); return x && typeof x === 'object' ? x : leeg; } catch (e) { return leeg; } }, zet = (k, x) => { try { localStorage.setItem(k, JSON.stringify(x)); } catch (e) { /* geen opslag */ } };
  // de stand, met de week van nu. Begon er een nieuwe week, dan schuift de vorige naar `oud`: daarvan krijg je nog een uitslag
  function nu(d = new Date()) {
    const w = weekVan(d).id, s = { w: '', d: 0, g: 0, n: 0, oud: null, af: '', hoog: 0, win: 0, ...lees(KEY, {}) }; if (s.w === w) return s;
    if (s.w && s.w < w && s.n > 0 && s.g) s.oud = { w: s.w, d: s.d, g: s.g, n: s.n }; if (!s.w || s.w < w) { s.w = w; s.n = 0; s.g = 0; zet(KEY, s); } return s;
  }
  const goed = (l) => Array.isArray(l) && l.every((x) => x && typeof x.dev === 'string' && typeof x.ms === 'number'), vraag = async (url, body) => { const r = await fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined); if (!r.ok) throw new Error(String(r.status)); const l = await r.json(); if (!goed(l)) throw new Error('bord'); return l; };
  const haal = (id) => vraag(o.api + id + bordVraag + '&ik=' + o.dev), rijen = (l) => l.map((x) => [x.dev, String(x.naam).slice(0, 16), telVan(x.ms)]).sort((a, b) => b[2] - a[2]);
  async function zoekGroep(w, d) {   // de eerste groep met plaats, of die waar je al in zit
    const vol = async (g) => { const l = await haal(bordId(w, d, g)); return l.length >= GROEP && !l.some((x) => x.dev === o.dev); }; let laag = 0, g = 1; while (g < 4096 && await vol(g)) { laag = g; g *= 2; }
    while (g - laag > 1) { const m = (laag + g) >> 1; if (await vol(m)) laag = m; else g = m; } return g;
  }
  const bewaar = (id, l) => { const r = rijen(l), ik = r.find((x) => x[0] === o.dev); zet(BORD, { id, r }); return ik ? ik[2] : 0; };
  let bezig = null;
  // je punten insturen (of kijken als er niets nieuws is). Wacht er nog een uitslag van vorige week, dan eerst die: je divisie kan veranderen
  function ververs() {
    if (bezig) return bezig; if (!o.mag()) return Promise.resolve(false);
    return bezig = (async () => {
      let s = nu(); if (s.oud) return false; if (!s.n) return false; const { w, d } = s;
      if (!s.g) { const g = await zoekGroep(w, d); s = nu(); if (s.w !== w) return false; s.g = g; zet(KEY, s); }
      const id = bordId(w, d, s.g), r = rit(s.n), l = await vraag(o.api + id, { dev: o.dev, naam: o.naam(), t: r.t, g: r.g }), ik = bewaar(id, l); s = nu(); if (s.w === w && ik > s.n) { s.n = ik; zet(KEY, s); } return true;   // een ander toestel van jou stond verder
    })().catch(() => false).finally(() => { bezig = null; });
  }
  // Hoe staat het? rijen = [{ dev, naam, n, ik }], plaats = jouw plaats (0 = nog geen punten, of we kennen de groep nog niet), over = zoveel dagen komen er nog na vandaag
  function stand(dag = new Date()) {
    const s = nu(dag), b = lees(BORD, {}), id = s.g ? bordId(s.w, s.d, s.g) : '', kent = !!id && b.id === id, l = (kent ? b.r : []).filter((x) => x[0] !== o.dev).map(([dev, naam, n]) => ({ dev, naam, n, ik: false }));
    if (s.n) l.push({ dev: o.dev, naam: o.naam(), n: s.n, ik: true }); l.sort((a, c) => c.n - a.n || (a.ik ? -1 : 1)); const p = kent ? l.findIndex((x) => x.ik) + 1 : 0;
    return { d: s.d, div: DIVISIES[s.d], n: s.n, plaats: p, rijen: l, kent, over: weekVan(dag).over, zone: zone(p, l.length, s.d), wacht: !!s.oud, hoog: s.hoog, win: s.win };
  }
  function erbij(n, dag = new Date()) { const s = nu(dag), was = stand(dag).plaats; s.n = Math.min(TOP, s.n + n); zet(KEY, s); return { n, was, nu: stand(dag).plaats }; }
  // de uitslag van vorige week: null = niets te tonen of geen verbinding. Pas na boek() staat je nieuwe divisie vast
  async function uitslag() {
    const s = nu(), q = s.oud; if (!q || !o.mag()) return null; if (s.af >= q.w) { s.oud = null; zet(KEY, s); return null; }
    try { const l = rijen(await haal(bordId(q.w, q.d, q.g))); if (!l.some((x) => x[0] === o.dev)) l.push([o.dev, o.naam(), q.n]); l.sort((a, b) => b[2] - a[2]); const r = l.findIndex((x) => x[0] === o.dev) + 1, z = zone(r, l.length, q.d);
      return { w: q.w, d: q.d, naar: q.d + z, z, r, n: l.length, munt: munten(r, l.length, q.d), rijen: l.map(([dev, naam, n]) => ({ dev, naam, n, ik: dev === o.dev })) }; } catch (e) { return null; }
  }
  function boek(u) { const s = nu(); if (s.af >= u.w) return false; s.af = u.w; s.oud = null; s.d = Math.max(0, Math.min(DIVISIES.length - 1, u.naar)); s.hoog = Math.max(s.hoog, s.d); if (u.r === 1 && u.n > 1) s.win++; zet(KEY, s); return true; }
  return { stand, erbij, ververs, uitslag, boek, wacht: () => !!nu().oud };
}
