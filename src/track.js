// Parcours als spline: positie langs de baan (s) + zijwaartse offset (d).
// Geen Three.js hier: dit draait ook in Node voor de simulatietest.
import { t, ord, ordSuf, dec, LANG, setLang } from './i18n.js';
import { toverPistes } from './toverpistes.js';
import { maakDier } from './dieren.js';
import { wereldVan } from './werelden.js';
import { val, kuip, ketting, splits, wig } from './bouwstenen.js';
import { legMunten } from './goud.js';
import { platenOpzij } from './platen.js';
import { virtueel } from './virtueel.js';
import { geheimeWeg } from './geheim.js';
import { boerPistes } from './boerpistes.js';
import { woestijnPistes } from './woestijnpistes.js';
import { nieuwePistes } from './nieuwepistes.js';
import { schijnbrug, vlotten, liaanOp } from './stunts.js';
import { kermisPistes } from './kermispistes.js';
import { dinoPistes } from './dinopistes.js';
import { ruimtePistes } from './ruimtepistes.js';
import { baasPistes } from './baaspistes.js';
import { ronde1 } from './ronde1.js';
import { ronde2 } from './ronde2.js'; import { ronde2b } from './ronde2b.js';
import { ronde3 } from './ronde3.js';
import { ronde3b } from './ronde3b.js';
import { ronde4 } from './ronde4.js';
import { ronde4b } from './ronde4b.js';
import { HOEPEL, LICHT } from './kick11.js';
import { SLALOM, WENS, wiekOp } from './kick12.js';
import { ROTJE, webOp } from './kick13.js';
import { banden, arendRingen } from './kick9.js';

export const DS = 2;          // afstand tussen samples (m)
export const HW = 7;          // halve pistebreedte (m)
export const COL = { blue: 0, red: 1, black: 2 };
const SLOPE = [0.14, 0.30, 0.50];   // helling zoals op echte pistes: blauw ±14%, rood ±30%, zwart ±50%
const DEG = Math.PI / 180;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ss = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

function smooth(a, r, passes = 2) {
  let src = a;
  for (let p = 0; p < passes; p++) {
    const out = new Float32Array(src.length);
    for (let i = 0; i < src.length; i++) {
      let sum = 0, c = 0;
      for (let j = -r; j <= r; j++) { sum += src[clamp(i + j, 0, src.length - 1)]; c++; }
      out[i] = sum / c;
    }
    src = out;
  }
  return src;
}

// Kombocht: de piste ligt schuin. bk > 0 = de rechterkant ligt hoger, bk < 0 = de linkerkant. Geeft de extra hoogte op afstand d van de middenlijn.
export function bankY(o, d) { return o.bk > 0 ? (d - o.wl) * o.bk : o.bk < 0 ? (o.wr - d) * -o.bk : 0; }
export function bankYi(P, i, d) { const b = P.bk[i]; return b > 0 ? (d - P.wl[i]) * b : b < 0 ? (P.wr[i] - d) * -b : 0; }
export class Path {
  constructor(n) {
    this.n = n;
    this.len = (n - 1) * DS;
    for (const k of ['x', 'y', 'z', 'th', 'k', 'sl', 'wl', 'wr', 'wlP', 'wrP', 'bk']) this[k] = new Float32Array(n);   // bk = kombocht (helling dwars op de piste)
    this.col = new Uint8Array(n);
    this.eL = new Uint8Array(n); this.eR = new Uint8Array(n);   // rand: 0 = wal, 1 = open afgrond, 2 = leuning boven een afgrond (brug)
  }
  // Frame op afstand s. Vult en geeft `o` terug.
  at(s, o) {
    s = clamp(s, 0, this.len - 1e-4);
    const f0 = s / DS, i = Math.floor(f0), f = f0 - i, j = i + 1;
    o.x = lerp(this.x[i], this.x[j], f); o.y = lerp(this.y[i], this.y[j], f); o.z = lerp(this.z[i], this.z[j], f);
    o.th = lerp(this.th[i], this.th[j], f); o.k = lerp(this.k[i], this.k[j], f); o.sl = lerp(this.sl[i], this.sl[j], f);
    o.wl = lerp(this.wl[i], this.wlP[j], f); o.wr = lerp(this.wr[i], this.wrP[j], f);
    o.col = this.col[i]; o.eL = this.eL[i]; o.eR = this.eR[i]; o.bk = lerp(this.bk[i], this.bk[j], f);
    return o;
  }
  kAt(s) { const i = clamp(Math.round(s / DS), 0, this.n - 1); return this.k[i]; }
}

// Bouwt een pad uit segmenten {len, turn (graden, + = rechts), c, hw?, mark?, jump?}
function build(segs, start) {
  const k = [], sl = [], col = [], hw = [], eL = [], eR = [], bk = [];
  const zones = [], gaps = [], cannons = [], bullies = [], caves = [], lifts = [], chutes = [], dorp = [], stairs = [], overpasses = [], airs = [], softs = [], vallen = [], rails = [], hopen = [], dieren = [], schijn = [], planken = [], vlot = [], zeeen = [], stroom = [], rug = [], zuig = [], portalen = [], span = [], ruk = [], band = [], poorten = [], heggen = [], hoepels = [], lichtbanen = [], boem = [], slalom = [], wensen = [], welpen = [], rotjes = [], tollen = []; let thuis = null;
  const marks = {}, jumps = [], trees = [], items = [], pads = [], gates = [], signs = [], stars = [], pins = [], reus = [];
  let s = 0; const ring = [];
  for (const g of segs) {
    if (g.mark) marks[g.mark] = s;
    const n = Math.round(g.len / DS);
    if (g.ring) ring.push([k.length, k.length + n]);   // een ring (sneeuwbalfeest): de bocht niet afvlakken, anders sluit hij niet
    const c = COL[g.c];
    for (let j = 0; j < n; j++) {
      k.push((g.turn || 0) * DEG / (n * DS)); sl.push(g.slope ?? SLOPE[c]); col.push(c); hw.push(g.hw || HW);
      eL.push(g.bridge ? 2 : (g.cliff || '').includes('L') ? 1 : 0); eR.push(g.bridge ? 2 : (g.cliff || '').includes('R') ? 1 : 0);
      bk.push(g.bank ? (g.turn > 0 ? -g.bank : g.bank) : 0);   // de buitenkant van de bocht ligt hoger
    }
    if (g.jump != null) jumps.push({ s: s + g.jump, gap: g.gap || 0, big: !!g.big, d: g.jumpD || 0 });   // big = reuzenschans (Vliegpiste)
    if (g.gap) { const o = g.big ? 10 : 4; gaps.push({ s0: s + g.jump + o, s1: s + g.jump + o + g.gap }); }   // ravijn vlak achter de lip van de schans (een reuzenschans is langer)
    // grot en optakeling: aansluitende segmenten vormen één stuk (een grot van 1 km is één buis, zonder naden)
    if (g.trap) stairs.push({ s0: s + 2, s1: s + n * DS - 2 });   // trap: treden van steen, je stuitert ervan af
    for (const o of g.torii || []) zones.push({ kind: 'torii', s0: s + o, s1: s + o });   // Japan: een rode poort over de piste
    if (g.brug != null) overpasses.push({ s: s + g.brug });       // stenen brug over de piste: je rijdt eronderdoor
    for (const q of g.rail ? [g.rail] : g.rails || []) rails.push({ ...(q[3] || {}), s0: s + q[0], s1: s + q[0] + q[1], pts: q[2] });   // vierde waarde: extra's, zie stunts.js (wissel, karretje, eigen snelheid)
    // rail: [begin, lengte, [[zijwaarts, hoogte, toeren], ...], extra's]
    for (const [flag, list] of [[g.val, vallen], [g.cave, caves], [g.lift, lifts], [g.goot, chutes], [g.dorp, dorp], [g.air, airs], [g.zacht, softs], [g.planken, planken]]) if (flag) { const last = list[list.length - 1]; if (last && Math.abs(last.s1 - s) < 0.01 && last.v === (typeof flag === 'number' ? flag : null)) last.s1 = s + n * DS; else list.push({ s0: s, s1: s + n * DS, v: typeof flag === 'number' ? flag : null }); }   // lift: true of een snelheid (km/u); air: daar vlieg je (kanon), geen piste; zacht: verse sneeuw die remt
    for (const zone of g.zone ? g.zone.split(' ') : []) zones.push({ kind: zone, uit: g.uit || null, s0: s + (zone === 'tunnel' ? 6 : 2), s1: s + n * DS - (zone === 'tunnel' ? 6 : 2), lane: g.lane || null, div: g.div || null });   // lane [midden, halve breedte]: een halfpipe in één baan (ballonnenberg)
    if (g.cannon) cannons.push({ s: s + g.cannon[0], d: g.cannon[1], hw: g.cannon[2] || 1.5, s1: g.air ? s + n * DS : null, soort: g.schiet || null });   // een kanon voor een klim (air): het schiet je tot over de top
    if (g.bully != null) { const [o, period = 7, phase = 0] = [].concat(g.bully); bullies.push({ s: s + o, amp: (g.hw || HW) - 2.2, period, phase }); }   // bully: plek, of [plek, tijd voor heen en terug (s), fase]
    // sneeuwhoop (22 dec, Andy: "in het begin kan je een tijdje gewoon loslaten"): een berg losse sneeuw op de baan [plek, lengte, zijwaarts, halve breedte].
    // Je botst er niet, maar je zakt erin en verliest vaart; met een boost knal je erdoor. In een kuip ligt de sneeuw vanzelf hoog tegen de buitenwand.
    for (const [o, l, d, w, soort] of g.hoop || []) hopen.push({ s0: s + o, s1: s + o + l, d, hw: w, soort });   // soort 'modder': een vlakke poel in plaats van een berg sneeuw
    if ((g.goot || g.cave) && g.bank && Math.abs(g.turn || 0) >= 40) hopen.push({ s0: s + g.len * 0.15, s1: s + g.len - 4, d: -Math.sign(g.turn) * ((g.hw || HW) - 1.1), hw: 1.1, wal: true });
    for (const z of g.schijn || []) hopen.push(...schijnbrug(s, z, g.hw || HW, schijn));   // schijnbruggen over drijfzand (stunts.js)
    for (const [a, b, uit, golf, d, w] of g.stroom || []) stroom.push({ s0: s + a, s1: s + b, a: uit, g: golf || 60, d: d || 0, hw: w || 1.9 });   // stroomversnelling (stunts.js)
    if (g.portaal != null) portalen.push({ s: s + 2, k: g.portaal });   // een poort naar een andere wereld (kick8.js)
    for (const [o, l] of g.span || []) span.push({ s0: s + o, s1: s + o + l });   // een span husky's trekt je voort, en soms opzij (kick9.js)
    for (const [o, k] of g.ruk || []) ruk.push({ s: s + o, k });
    if (g.band) banden(s, g.band, stroom, hopen, band);   // lopende banden in de Robotfabriek (kick9.js)
    for (const [o, soort] of g.poort || []) poorten.push({ s: s + o, soort });   // een poort, een raam of een taart over de hele breedte (kick10.js)
    (g.heg || []).forEach(([o, soort], i, l) => heggen.push({ s: s + o, soort: soort || 'heg', i, n: l.length, reeks: s }));   // springen: elke heg van dit stuk hoort bij dezelfde reeks
    for (const [a, b, uit, golf, d, w] of g.loper || []) stroom.push({ s0: s + a, s1: s + b, a: uit, g: golf || 60, d: d || 0, hw: w || 1.9, tapijt: true });   // een tapijt dat voor je uit rolt
    (g.hoepel || []).forEach(([o, d, r, h]) => hoepels.push({ s: s + o, d: d || 0, r: r || HOEPEL.straal, h: h ?? null, zoek: h == null }));   // een brandende hoepel (kick11.js); zonder hoogte hangt hij in de boog van de sprong ervoor
    for (const [a, b, banen, per, fase] of g.lichtbaan || []) lichtbanen.push({ s0: s + a, s1: s + b, banen, per: per || LICHT.per, fase: fase || 0, hw: LICHT.hw });   // rijstroken die om de beurt groen worden (kick11.js)
    if (g.boem != null) boem.push(s + g.boem);   // hier barst de vulkaan uit
    for (const [o, d, w] of g.slalom || []) slalom.push({ s: s + o, d, hw: w || SLALOM.hw, i: slalom.length });   // de genummerde poorten van de Nachtslalom (kick12.js), rood en blauw om en om
    for (const [o, keuzes] of g.wens || []) wensen.push({ s: s + o, i: wensen.length, keuzes: keuzes.map((soort, i) => ({ d: WENS.plek[i], soort })) });   // drie wensen naast elkaar (kick12.js)
    for (const [a, b, uit, golf, d, w] of g.dans || []) stroom.push({ s0: s + a, s1: s + b, a: uit, g: golf || 60, d: d || 0, hw: w || 1.9, dans: true });   // een draak danst voor je uit (kick13.js)
    for (const [a, b, d, w] of g.rotjes || []) rotjes.push({ s0: s + a, s1: s + b, d: d || 0, hw: w || ROTJE.hw });   // een mat van rotjes
    for (const [a, b, n] of g.tol || []) tollen.push({ s0: s + a, s1: s + b, n: n || 1 });   // hier draait de staart van de komeet om zijn as
    if (g.welp != null) welpen.push(s + g.welp); if (g.thuis != null) thuis = s + g.thuis;   // hier springt het ijsbeertje achterop, en hier is het weer thuis
    if (g.zuig) zuig.push({ s0: s, s1: s + n * DS, v: g.zuig });   // het zwarte gat trekt je naar de binnenkant van de bocht (ruimte.js)
    if (g.rug) rug.push({ s0: s, s1: s + n * DS, deel: g.rug });   // over de rug van een langnek: 'staart', 'lijf' of 'nek'
    if (g.vlot) { hopen.push(...vlotten(s, g, g.hw || HW, vlot)); zeeen.push({ s0: s, s1: s + n * DS, soort: g.zee, laag: g.laag || 0 }); }   // ijsschotsen, drakenschepen, wolken; laag: zoveel meter ligt het water lager dan de baan
    for (const [o, d] of g.trees || []) trees.push({ s: s + o, d });
    for (const [o, d] of g.pins || []) pins.push({ s: s + o, d });   // sneeuwpoppen-bowling: vaste plekken
    if (g.reus != null) reus.push({ s: s + g.reus, d: 0 });
    for (const [soort, o, x] of g.dier || []) dieren.push(...maakDier(soort, s + o, x || {}, g.hw || HW));   // koeien, tractoren, ... (dieren.js)
    for (const o of g.items || []) items.push(s + o);
    for (const [o, d, hw, soort, vel] of g.pads || []) pads.push({ s: s + o, d, hw, soort, vel });   // hw: een brede boostbalk (bowling: voor de reus)
    for (const [o, d] of g.gates || []) gates.push({ s: s + o, d });
    for (const [o, d] of g.stars || []) stars.push({ s: s + o, d });
    for (const [o, d, text] of g.warn || []) signs.push({ s: s + o, d, text });
    s += n * DS;
  }
  const N = k.length + 1;
  const ks = smooth(Float32Array.from(k), 5), sls = smooth(Float32Array.from(sl), 8), hws = smooth(Float32Array.from(hw), 6), bks = smooth(Float32Array.from(bk), 7);
  for (const [a, b] of ring) for (let i = a; i < b; i++) { ks[i] = k[i]; bks[i] = bk[i]; }
  const p = new Path(N);
  p.x[0] = start.x; p.y[0] = start.y; p.z[0] = start.z; p.th[0] = start.th;
  for (let i = 0; i < N - 1; i++) {
    const tm = p.th[i] + ks[i] * DS / 2;
    p.x[i + 1] = p.x[i] + Math.sin(tm) * DS;
    p.z[i + 1] = p.z[i] - Math.cos(tm) * DS;
    p.y[i + 1] = p.y[i] - sls[i] * DS;
    p.th[i + 1] = p.th[i] + ks[i] * DS;
  }
  for (let i = 0; i < N; i++) {
    const a = clamp(i - 1, 0, N - 2), b = clamp(i, 0, N - 2);
    p.k[i] = (ks[a] + ks[b]) / 2; p.sl[i] = (sls[a] + sls[b]) / 2; p.bk[i] = (bks[a] + bks[b]) / 2;
    const w = (hws[a] + hws[b]) / 2;
    p.wl[i] = p.wlP[i] = -w; p.wr[i] = p.wrP[i] = w;
    p.col[i] = col[b]; p.eL[i] = eL[b]; p.eR[i] = eR[b];
  }
  return { path: p, marks, jumps, trees, dieren, items, pads, gates, signs, stars, zones, gaps, cannons, bullies, caves, lifts, chutes, dorp, stairs, overpasses, airs, softs, pins, reus, vallen, rails, hopen, schijn, planken, vlot, zeeen, stroom, rug, zuig, portalen, span, ruk, band, poorten, heggen, hoepels, lichtbanen, boem, slalom, wensen, welpen, thuis, rotjes, tollen };
}


// ---------------------------------------------------------------------------
// Afdaling Kemahdhöhe -> Altenmarkt. Naam en grove route echt, bochten verzonnen.
// Kleurvolgorde is in dit prototype op ritme gekozen, niet van de pistekaart.
// ---------------------------------------------------------------------------
const FLACHAU = [
  // 1. Blauw: de slalomstart. Rechtdoor ligt een sneeuwhoop, daarna drie poortjes om en om (22 dec: van bij GO moet je sturen)
  { len: 70, c: 'blue', mark: 'start', hoop: [[42, 13, 0, 2.6]], pads: [[48, -4.6], [48, 4.6]] },
  { len: 76, turn: 30, c: 'blue', items: [40], hoop: [[8, 13, -2.2, 3], [54, 13, 2.2, 3]], gates: [[14, 3.8], [60, -3.8]] },
  // 2. De eerste val, en meteen een kombocht en de graat
  { len: 30, c: 'red', slope: 0.05, pads: [[8, 3.6]] },
  val(80, 1.0),
  { len: 110, turn: -75, c: 'red', bank: 0.35, items: [30], pads: [[62, -3.9]], trees: [[96, 3.5]] },
  { len: 70, c: 'red', slope: 0.6, cliff: 'LR', hw: 5, pads: [[40, 0]] },          // graat: smal, afgrond aan beide kanten, het veld zit hier nog dicht op elkaar
  { len: 100, turn: 90, c: 'red', bank: 0.35, trees: [[86, -3.5]], items: [20], pads: [[56, 3.9]] },
  // 3. De lawinerail: over het dak van de sneeuwschutting, met een lus over de piste
  { len: 40, c: 'blue', slope: 0.12, warn: [[4, -3.5, t('PAK DE RAIL!')]] },
  { len: 150, turn: -45, c: 'red', slope: 0.42, bank: 0.2, items: [60], rail: [4, 138, [[3, 0, 0], [3, 3.5, 0], [-2, 7, 0], [-4, 6, 0], [1, 8, 0], [3, 3.5, 0], [0, 2, 0]]] },
  // Schans op de rand van een kam: 36 m vlak met de schans aan het eind, daarachter valt de piste weg (de muur) en vlieg je eroverheen.
  { len: 36, c: 'red', slope: 0, jump: 32, pads: [[12, 0]] },
  val(100, 0.95),
  // 4. Zwart: steil en snel, met de ijskoker en de buckels
  { len: 110, turn: 50, c: 'black', items: [40], pads: [[70, 3.9]] },
  { len: 110, turn: -80, c: 'black', zone: 'tunnel', items: [100], pads: [[40, -3], [72, -3]] },   // ijskoker: tegen de wand rijden is hier geen crash
  { len: 50, c: 'black', zone: 'moguls' },                         // buckelpiste: bobbels geven kleine sprongetjes
  { len: 90, turn: 75, c: 'black', bank: 0.4, pads: [[50, 3.9]] },   // kombocht: de buitenkant ligt hoog, je kan er zonder remmen door
  { len: 60, turn: -45, c: 'red', items: [14], gates: [[24, -2.5], [48, 2.5]] },
  // 5. Splitsing: veilige brede lus (rood) of smalle shortcut door het bos (zwart), waar de vleugels liggen
  ...splits({}, { a: { items: [8], bully: [33, 8, 2.2] }, c: { jump: 26 } }),               // pistenbully steekt de veilige route over
  { len: 50, c: 'blue', hw: 1.3, bridge: true },                 // smalle brug: één slee breed, leuning, afgrond eronder
  { len: 70, turn: -25, c: 'blue', gates: [[14, -2.5], [38, 2.5]] },
  { len: 50, turn: 25, c: 'blue', items: [20] },
  // 6. De kam met de springveer: de piste houdt op aan een rand en je ziet alleen het dal. Daarachter de muur
  { len: 44, c: 'blue', slope: 0, pads: [[30, 0, 2.6, 'veer']], warn: [[2, -3, t('SPRINGVEER!')]] },
  val(110, 0.95),
  { len: 90, turn: -65, c: 'black', cliff: 'R', zone: 'lawine', items: [30], bank: 0.35, pads: [[60, -4]] }, // afgrond aan de buitenkant: te snel of geduwd = vallen. Vanaf hier zit de lawine achter je
  { len: 40, c: 'black', cliff: 'R', zone: 'lawine', gates: [[22, -1.5]] },
  { len: 90, turn: 90, c: 'black', zone: 'lawine', bank: 0.3, pads: [[50, 3.9]] },
  { len: 50, c: 'black', zone: 'lawine', items: [26] },
  // Derde kam: wie aan de lawine ontsnapt, schiet over een rand en valt 90 m. Geen schans: met zwarte snelheid kom je vanzelf los.
  { len: 36, c: 'black', slope: 0 },
  val(90, 1.05),
  // 7. Rood: laatste bochten en schans, het dorp in
  { len: 40, c: 'red', cannon: [20, 4.6] },           // kanon aan de rechterkant: schiet je over de twee bochten
  { len: 70, turn: -45, c: 'red', trees: [[40, 3]], pads: [[52, -3.6]] },
  { len: 70, turn: 40, c: 'red', items: [46], bank: 0.2 },                    // net voorbij de landing van het kanon
  { len: 70, c: 'red', jump: 30, gap: 16 },                        // ravijnsprong: te traag = erin
  { len: 30, c: 'blue' },
  // 8. Pistenbully-plein: breed rood stuk waar er twee oversteken, elk op een eigen tempo
  { len: 80, turn: -50, c: 'red', hw: 9, bank: 0.25, items: [20], pads: [[52, -5]] },
  { len: 60, c: 'red', hw: 9, bully: [24, 8.5, 1.4], pads: [[40, -4], [40, 4]] },
  { len: 80, turn: 30, c: 'red', hw: 9, bully: [44, 7.5, 2.8] },
  // 9. De trap: drie keer een vlak stuk met een rand en daarachter een val, kaarsrecht. Op de eerste en de derde rand staat een schans;
  // over de middelste kom je vanzelf los als je snel genoeg bent (T.crestAir).
  { len: 40, c: 'black', pads: [[24, 0]] },
  { len: 40, c: 'black', slope: 0, jump: 36 },
  val(60, 1.0),
  { len: 40, c: 'black', slope: 0, items: [8] },
  val(60, 1.0),
  { len: 40, c: 'black', slope: 0, jump: 36 },
  val(70, 1.0),
  { len: 110, turn: 60, c: 'black', slope: 0.6, bank: 0.4, items: [40], pads: [[70, 3.9]] },   // steile kombocht: uitrijden zonder remmen
  { len: 90, turn: -45, c: 'red', bank: 0.3, pads: [[50, -3.9]] },
  // 10. De Grote Muur: de langste en steilste val van de baan, met een schans op de rand. Daarna recht naar de finish.
  ketting(90, 'red', 0.3),
  { len: 40, c: 'red', slope: 0, jump: 36, warn: [[2, 0, t('DE GROTE MUUR!')]] },
  val(150, 1.2),
  { len: 70, c: 'red', items: [30], gates: [[50, 0]] },
  { len: 40, c: 'blue' },
  // uitloop na de finish
  { len: 90, c: 'blue', slope: 0.02, mark: 'finish' },
];

// ---------------------------------------------------------------------------
// Rode Duwgraat (7 dec, Andy: "afgronden waar je iemand in kan duwen, bruggetjes waar maar één slee door kan").
// Bijna alles rood. Graten met afgrond links en rechts, bochten met de afgrond aan de buitenkant, drie bruggen van één slee breed
// en een shortcut die zelf een smalle graat is. Geen lawine, kanon of pistenbully: hier draait het om duwen en als eerste op de brug zijn.
// ---------------------------------------------------------------------------
const DUWGRAAT = [
  // 1. Blauw: de trechterstart. Een sneeuwwal van links, dan een van rechts: iedereen moet door dezelfde opening, dus meteen duwen
  { len: 70, c: 'blue', mark: 'start', hoop: [[38, 12, -3, 3.9]], pads: [[44, 4.6]] },
  { len: 60, turn: 20, c: 'blue', items: [34], hoop: [[2, 12, 3, 3.9], [44, 12, -3, 3.9]], pads: [[8, -4.6]] },
  // 2. Van de rand af, en onderaan is de graat al smal: het hele veld moet er samen op
  { len: 30, c: 'red', slope: 0.05 },
  val(70, 0.95),
  { len: 90, turn: -25, c: 'red', hw: 4.5, cliff: 'LR', pads: [[50, -1.8]] },
  { len: 70, turn: 30, c: 'red', hw: 4.5, cliff: 'LR', items: [30], pads: [[52, 1.8]] },
  // 3. Kom: breed, en hoog langs de rand kan je iedereen voorbij
  kuip({ len: 110, turn: 45, c: 'red', slope: 0.3, bank: 0.4, items: [30], pads: [[60, 4.8]] }),
  // 4. De brug: één slee breed, met leuning. Links ervan loopt een rail over de afgrond
  { len: 40, c: 'red', slope: 0.12, hw: 6, cliff: 'LR', warn: [[2, 1.5, t('BRUG: 1 SLEE!')]], rail: [22, 88, [[-4, 0, 0], [-5, 2.2, 0], [-7, 3.4, 0], [-5, 3, 0], [-2, 2.2, 0]]] },
  { len: 50, c: 'red', slope: 0.1, hw: 1.3, bridge: true },
  { len: 34, c: 'red', slope: 0.12, hw: 6, cliff: 'LR', items: [28] },
  // 5. Zigzag langs de rand: in elke bocht ligt de afgrond aan de buitenkant. Duwen = iemand eruit duwen
  { len: 80, turn: -70, c: 'red', cliff: 'R', pads: [[46, -4]] },
  { len: 80, turn: 70, c: 'red', cliff: 'L', items: [70], pads: [[46, 4]] },
  { len: 70, turn: -60, c: 'red', cliff: 'R', pads: [[40, -4]] },
  // 6. De springveer over de tweede val
  { len: 40, c: 'red', slope: 0, pads: [[28, 0, 2.6, 'veer']], warn: [[2, -3, t('SPRINGVEER!')]] },
  val(100, 0.9),
  { len: 40, c: 'red', items: [20] },
  // 7. Splitsing: brede veilige lus (rood) of de smalle graat (zwart, afgrond aan beide kanten) met de vuurboost
  ...splits(),
  // 8. Blauw met de tweede brug, de langste
  { len: 70, c: 'blue', hw: 1.3, bridge: true },
  { len: 80, turn: -30, c: 'blue', gates: [[14, -2.5], [38, 2.5], [62, -2.5]] },
  // 9. Lange graat: smal, afgrond aan beide kanten, zacht slingerend, met een ketting erop en een val erachter
  { len: 40, c: 'red', items: [20] },
  { len: 130, turn: 40, c: 'red', hw: 4.2, cliff: 'LR', pads: [[30, 1.6], [66, -1.6], [102, 1.6]], warn: [[2, 0, t('PIJLKETTING!')]] },
  { len: 36, c: 'red', slope: 0, jump: 30 },
  val(90, 1.0),
  { len: 90, turn: -45, c: 'red', hw: 5, cliff: 'LR', bank: 0.15, items: [40], pads: [[66, -1.8]] },
  // 10. Kom en derde brug
  kuip({ len: 110, turn: 50, c: 'red', slope: 0.3, bank: 0.45, pads: [[60, 4.8]] }),
  { len: 40, c: 'red', slope: 0.12, hw: 6, cliff: 'LR', warn: [[2, -1.5, t('BRUG: 1 SLEE!')]], rail: [22, 88, [[4, 0, 0], [5, 2.5, 0], [7, 4, 0], [5, 3.5, 0], [2, 2.2, 0]]] },
  { len: 44, c: 'red', slope: 0.1, hw: 1.3, bridge: true },
  { len: 40, turn: -20, c: 'red', hw: 6, cliff: 'LR' },
  // 11. Ravijnsprong en de laatste graat naar de finish
  { len: 70, c: 'red', pads: [[20, 0]], jump: 50, gap: 14 },
  { len: 50, c: 'red', items: [36] },
  val(110, 0.95, { hw: 5.5, cliff: 'LR' }),
  { len: 60, c: 'red', gates: [[20, -2], [44, 2]] },
  { len: 40, c: 'blue' },
  { len: 90, c: 'blue', slope: 0.02, mark: 'finish' },
];

// ---------------------------------------------------------------------------
// IJsgrot (7 dec, Andy: "eentje waar je start zoals een rollercoaster en in een ijscave duikt waar je pas op het laatste uitkomt").
// Optakeling zoals een rollercoaster, een steile duik de gletsjer in, en dan bijna de hele afdaling in een grot van ijs:
// kombochten, een ijsspiraal, een spleet om over te springen, een ijsbrug over een kloof en een smalle zijgang als shortcut.
// Op het eind spring je met een schans uit de grot het daglicht in, naar de finish. cave = in de grot, lift = optakeling.
// ---------------------------------------------------------------------------
const IJSGROT = [
  { len: 30, c: 'blue', slope: 0.15, mark: 'start' },
  { len: 32, c: 'blue', slope: -0.4, lift: 60 },                               // optakeling: iedereen wordt even omhoog getrokken (22 dec: korter en vlotter)
  { len: 12, c: 'red', slope: 0 },                                             // de top: even stil...
  val(120, 1.25),                                                              // ...en dan de duik: je vliegt, en in de lucht kies je waar je landt
  { len: 70, c: 'black', slope: 0.5, cave: true, items: [66], pads: [[44, -3.9], [44, 3.9]], hoop: [[38, 16, 0, 2.6]] },   // de mond van de gletsjer: ijspuin in het midden
  { len: 120, turn: 70, c: 'black', bank: 0.4, cave: true, pads: [[40, 3.9], [84, 3.9]] },                   // kombocht van ijs
  { len: 80, turn: -50, c: 'red', cave: true, items: [60], bank: 0.25, pads: [[40, -3.9]] },
  { len: 50, c: 'red', zone: 'moguls', cave: true },                           // ijsbobbels
  // de ijsrail: laag onder het plafond door, met een kurkentrekker
  { len: 34, c: 'red', slope: 0.15, cave: true, warn: [[4, 3.5, t('PAK DE RAIL!')]] },
  { len: 130, turn: 25, c: 'red', slope: 0.35, cave: true, items: [60], trees: [[40, 3.4], [70, 4.2]], rail: [2, 120, [[-3, 0, 0], [-3, 2, 0], [0, 3.6, 0], [1.5, 3.4, 0.5], [0, 3.6, 1], [-1, 2, 1]]] },
  { len: 90, turn: 50, c: 'red', cliff: 'L', cave: true, items: [70], pads: [[46, 4]] },         // ijsrand: in de bocht ligt de afgrond aan de buitenkant
  { len: 80, turn: -70, c: 'red', cliff: 'R', cave: true, pads: [[40, -4]] },
  { len: 70, c: 'red', jump: 40, gap: 12, pads: [[18, 0]], cave: true, warn: [[2, 0, t('SPLEET! SPRINGEN')]] },   // spleet in het ijs
  { len: 40, c: 'red', cave: true, items: [30] },
  { len: 70, turn: -25, c: 'red', hw: 4, cliff: 'LR', cave: true, pads: [[40, -1.4]] },             // ijsbrug over een kloof: geen leuning
  { len: 40, c: 'red', cave: true, gates: [[20, 0]] },
  // splitsing: brede grot (rood) of een smalle zijgang (zwart) met de ijskomeet
  ...splits({ cave: true }),
  { len: 90, turn: 70, c: 'blue', gates: [[14, -2.5], [38, 2.5], [62, -2.5]], cave: true },   // lichtpoortjes
  val(60, 0.85, { cave: true }),
  { len: 50, c: 'red', hw: 3.5, cliff: 'LR', cave: true, warn: [[2, 0, t('SMALLE IJSBRUG')]] },   // tweede ijsbrug, nog smaller
  { len: 30, c: 'red', cave: true },
  { len: 220, turn: 340, c: 'red', bank: 0.45, cave: true, items: [170], pads: [[40, 3.6], [84, 3.6], [128, 3.6]], warn: [[2, 0, t('PIJLKETTING!')]] },      // ijsspiraal: bijna een volle draai naar beneden, met een ketting langs de binnenkant
  { len: 40, c: 'red', cave: true },
  { len: 90, turn: -50, c: 'black', bank: 0.35, cave: true, items: [70], pads: [[46, -3.9]] },
  { len: 50, c: 'red', slope: 0, pads: [[20, 0]], jump: 44, cave: true },      // schans in de uitgang: je vliegt de grot uit, het daglicht in
  val(110, 1.05),
  { len: 60, c: 'red', items: [30], gates: [[44, 0]] },
  { len: 40, c: 'blue' },
  { len: 90, c: 'blue', slope: 0.02, mark: 'finish' },
];

// ---------------------------------------------------------------------------
// Vliegpiste (7 dec): vijf schansen die groter worden, met twee reuzenschansen (big) en een sprong over een kloof van 40 m.
// Achter een reuzenschans valt de piste steil weg: je vliegt seconden lang en stuurt in de lucht naar de boostplaten op de landing.
// De laatste vlucht gaat over het dal, met het dorp voor je.
// ---------------------------------------------------------------------------
const VLIEG = [
  // de schansstart: links een schans, dan rechts een. Wie rechtdoor blijft, ploegt door de sneeuw terwijl de rest erover vliegt
  { len: 44, c: 'blue', mark: 'start' },
  { len: 42, c: 'red', slope: 0.3, jump: 14, jumpD: -3.8, hoop: [[8, 14, 2.4, 2.6]] },
  { len: 42, c: 'red', slope: 0.3, jump: 20, jumpD: 3.8, hoop: [[14, 14, -2.4, 2.6]] },
  { len: 42, turn: 20, c: 'red', items: [28] },
  { len: 36, c: 'red', slope: 0, jump: 30 },                                   // opwarmer
  val(80, 0.95),
  { len: 90, turn: -50, c: 'red', items: [30], bank: 0.35, pads: [[54, -3.9]] },
  { len: 56, c: 'red', slope: 0, pads: [[18, 0]], jump: 46, big: true, warn: [[2, 0, t('REUZENSCHANS!')]] },   // eerste reuzenschans
  val(150, 0.85, { pads: [[95, -3.5], [118, 3.5]] }),      // landing: stuur in de lucht naar een boostplaat
  { len: 100, turn: 60, c: 'red', items: [40], bank: 0.35, pads: [[62, 3.9]] },
  // de trampoline: drie veren na elkaar. Land je op de volgende, dan stuiter je door
  { len: 40, c: 'red', slope: 0.05, pads: [[28, 0, 2.8, 'veer']], warn: [[2, -3, t('TRAMPOLINE!')]] },
  { len: 110, c: 'red', slope: 0.42, pads: [[72, -2.5, 3.2, 'veer']] },
  { len: 120, c: 'red', slope: 0.5, pads: [[74, 2.5, 3.2, 'veer']] },
  val(110, 0.8),
  { len: 60, turn: -30, c: 'red', items: [30] },
  // splitsing: veilige lus of de shortcut door het bos, waar de vleugels liggen
  ...splits({}, { a: { jump: 28 }, c: { jump: 26 } }),
  { len: 70, c: 'red', pads: [[20, 0]], jump: 56, gap: 40, big: true, warn: [[4, 0, t('KLOOF: VOLLE BOOST!')]] },   // reuzenschans over een kloof van 40 m
  { len: 60, c: 'red', items: [40] },
  kuip({ len: 110, turn: 60, c: 'red', slope: 0.3, pads: [[60, 4.8]] }),
  // de luchtrail: hoog boven de piste, en op het eind word je eraf geschoten
  { len: 40, c: 'blue', slope: 0.1, warn: [[4, -3.5, t('PAK DE RAIL!')]] },
  { len: 160, turn: -60, c: 'red', slope: 0.45, bank: 0.2, items: [70], rail: [4, 148, [[3, 0, 0], [3, 4, 0], [0, 9, 0], [-4, 11, 0], [-2, 9, 1], [1, 11, 1], [2, 7, 1], [0, 6, 1]]] },
  { len: 36, c: 'red', slope: 0 },                                             // dubbele kam: twee keer los
  val(60, 1.0),
  { len: 36, c: 'red', slope: 0, items: [20] },
  val(70, 1.0),
  { len: 60, turn: 20, c: 'red' },
  { len: 74, c: 'blue', slope: 0, pads: [[8, -2.6], [30, 2.6], [50, 0]], jump: 66, big: true, warn: [[2, 0, t('DE VLIEGSCHANS')]] },   // de finale: over het dal
  val(230, 0.9, { pads: [[150, -4], [175, 4], [200, 0]] }),
  { len: 70, c: 'red', items: [30], gates: [[50, 0]] },
  { len: 40, c: 'blue' },
  { len: 90, c: 'blue', slope: 0.02, mark: 'finish' },
];

// ---------------------------------------------------------------------------
// Lawinevlucht (7 dec): vanaf de start rolt een lawine achter het hele veld aan, ook achter de computer-sleeën.
// Wie bedolven wordt, staat even later weer op en heeft ze meteen weer op de hielen. Brede zwarte en rode stukken,
// bomen, twee smalle doorgangen tussen rotsen waar iedereen tegelijk door wil, kammen om over te vliegen.
// ---------------------------------------------------------------------------
// Drie golven (23 dec): de eerste bij de start, de tweede vanaf de springveer tot voorbij de splitsing, de derde en grootste vanaf de rail. Daartussen kan je even ademen.
const LAWINE = [
  { len: 60, c: 'blue', mark: 'start', hoop: [[40, 12, 0, 2.6]], pads: [[45, -4.6], [45, 4.6]] },   // de sneeuw van de vorige lawine ligt er nog
  { len: 60, c: 'red', zone: 'lawine', warn: [[4, 0, t('LAWINE! RIJDEN!')]], hoop: [[14, 12, 2.4, 3], [42, 12, -2.4, 3]], pads: [[20, -3.8], [48, 3.8]] },
  val(80, 0.95, { zone: 'lawine', hw: 9 }),
  { len: 100, turn: 30, c: 'black', hw: 9, zone: 'lawine', items: [30], trees: [[70, -4]], pads: [[56, 3.9]] },
  { len: 90, turn: -50, c: 'black', hw: 9, zone: 'lawine', trees: [[34, 4.6], [64, 2]], pads: [[50, -5]] },
  { len: 50, c: 'red', hw: 4.5, zone: 'lawine', warn: [[2, 0, t('SMALLE DOORGANG')]], pads: [[34, 0]] },   // tussen de rotsen: één of twee tegelijk
  { len: 50, c: 'red', zone: 'lawine', items: [30] },
  { len: 36, c: 'red', slope: 0, zone: 'lawine', jump: 30 },
  val(90, 1.05, { zone: 'lawine' }),                         // kam: vliegen, de lawine komt er gewoon achteraan
  { len: 100, turn: 65, c: 'black', hw: 9, items: [40], trees: [[64, -1]], bank: 0.4, pads: [[52, 5]] },
  { len: 90, turn: -70, c: 'red', cliff: 'R', bank: 0.25, pads: [[48, -4]] },
  // de springveer: over de brokken heen
  { len: 50, c: 'red', slope: 0.05, zone: 'lawine', items: [14], pads: [[38, 0, 2.6, 'veer']], warn: [[2, -3, t('SPRINGVEER!')]] },
  val(100, 0.8, { zone: 'lawine' }),
  { len: 50, turn: 25, c: 'red', zone: 'lawine' },
  // splitsing: veilige lus of een smalle bosweg met de raket
  ...splits({ zone: 'lawine' }),
  { len: 90, turn: 40, c: 'black', hw: 9, trees: [[36, -3], [66, -2.4]], pads: [[52, 5]] },
  { len: 50, c: 'red', hw: 4.5, warn: [[2, 0, t('SMALLE DOORGANG')]], pads: [[34, 0]] },
  { len: 80, turn: -40, c: 'black', items: [40], pads: [[60, -4]] },
  // de rail over de lawinegalerij
  { len: 34, c: 'red', slope: 0.15, zone: 'lawine', warn: [[4, 3.5, t('PAK DE RAIL!')]] },
  { len: 150, turn: 40, c: 'red', slope: 0.45, bank: 0.2, hw: 9, zone: 'lawine', items: [70], trees: [[84, 5]], rail: [2, 140, [[-3, 0, 0], [-4, 4, 0], [-1, 7, 0], [3, 7, 0.5], [0, 8, 1], [-3, 4, 1], [0, 2.5, 1]]] },
  { len: 90, turn: -60, c: 'black', cliff: 'L', zone: 'lawine', bank: 0.2, pads: [[46, -4]] },
  { len: 36, c: 'red', slope: 0, zone: 'lawine', items: [14] },
  val(100, 1.1, { zone: 'lawine' }),
  { len: 100, turn: 60, c: 'black', hw: 9, bank: 0.35, zone: 'lawine', items: [70], pads: [[50, 5]] },
  ketting(120, 'red', 0.35, 3, { zone: 'lawine', warn: [[2, 0, t('PIJLKETTING!')]] }),
  { len: 60, c: 'red', zone: 'lawine', jump: 40, gap: 16 },                      // laatste sprong: daarna ben je veilig
  val(80, 0.9),
  { len: 60, c: 'red', items: [30], gates: [[44, 0]] },
  { len: 40, c: 'blue' },
  { len: 90, c: 'blue', slope: 0.02, mark: 'finish' },
];

// De splitsing van de nieuwe pistes (8 dec): zelfde lus als op de andere pistes, met extra vlaggen (bv. goot) op elk stuk
const forkLoop = (x = {}) => [
  { len: 24, c: 'red', hw: 8.5, mark: 'forkA' }, { len: 60, turn: 50, c: 'red', hw: 8.5 }, { len: 40, c: 'red', hw: 8.5, items: [20] },
  { len: 100, turn: -100, c: 'red', hw: 8.5 }, { len: 40, c: 'red', hw: 8.5, items: [20] }, { len: 60, turn: 50, c: 'red', hw: 8.5 },
  { len: 24, c: 'red', hw: 8.5 }, { len: 40, c: 'blue', mark: 'forkB', items: [30] },
].map((g) => ({ ...g, ...x }));

// ---------------------------------------------------------------------------
// Bobsleebaan (8 dec, Andy: "maak ze allemaal"): een smalle ijsgoot met muurhoge kombochten en twee kreisels (hoefijzerbochten). Je kan er niet af:
// tegen de ijswand botsen kost snelheid, geen crash. Het spel zit in de lijn: hoog in de bocht, laag op het rechte stuk.
// ---------------------------------------------------------------------------
const goot = (g) => ({ hw: 5, goot: true, ...g });
const BOB = [
  { len: 44, c: 'blue', mark: 'start' },
  goot({ len: 56, c: 'red', items: [44], slope: 0.4, hoop: [[2, 12, -1.6, 2.4], [28, 12, 1.6, 2.4]], pads: [[8, 3], [34, -3]] }),                                    // de goot in
  goot(val(70, 0.95)),                                                                             // en meteen een val, tussen twee ijswanden
  goot({ len: 80, turn: 65, c: 'black', bank: 0.6, pads: [[42, 3]] }),
  goot({ len: 40, c: 'black', slope: 0.55, hoop: [[14, 12, -1.8, 2.2]], pads: [[20, 3]] }),
  goot({ len: 90, turn: -100, c: 'black', bank: 0.6, items: [70], pads: [[34, -3], [62, -3]] }),
  goot(val(60, 0.9)),
  goot({ len: 100, turn: 105, c: 'black', bank: 0.6, pads: [[50, 3]], hoop: [[84, 12, -1, 2]] }),
  goot({ len: 40, c: 'black', slope: 0.5, items: [20] }),
  goot({ len: 180, turn: -140, c: 'black', slope: 0.4, bank: 0.65, warn: [[2, 0, t('KREISEL!')]], pads: [[44, -3], [88, -3], [132, -3]] }),   // kreisel: een lange hoefijzerbocht met een muur als bodem, en een ketting langs de binnenkant. Nooit verder dan 70° opzij: het landschap errond loopt bergaf
  goot({ len: 50, c: 'black', items: [25] }),
  goot({ len: 80, turn: 70, c: 'black', bank: 0.55, pads: [[42, 3]] }),
  // de sprong van goot naar goot
  goot({ len: 44, c: 'red', slope: 0.03, pads: [[30, 0, 2.4, 'veer']], warn: [[2, -2, t('SPRINGVEER!')]] }),
  goot(val(110, 0.8)),
  ...splits({ goot: true }),
  // de rail over de rand van de goot
  goot({ len: 34, c: 'red', slope: 0.15, items: [14], warn: [[4, 2, t('PAK DE RAIL!')]] }),
  goot({ len: 130, c: 'red', slope: 0.4, rail: [2, 122, [[-2, 0, 0], [-2, 3, 0], [2, 6, 0], [4, 5, 0], [0, 7, 1], [-2, 4, 1], [0, 2.4, 1]]], pads: [[60, 2.4], [96, -2.4]] }),
  goot({ len: 90, turn: -65, c: 'black', bank: 0.6, pads: [[48, -3]] }),
  goot(val(70, 0.95)),
  goot({ len: 180, turn: 135, c: 'black', slope: 0.4, bank: 0.65, items: [150], warn: [[2, 0, t('KREISEL!')]], pads: [[44, 3], [88, 3], [132, 3]] }),   // tweede kreisel, de andere kant op
  goot({ len: 80, turn: -70, c: 'black', bank: 0.55, items: [60], pads: [[42, -3]] }),
  goot(val(70, 1.0)),
  goot({ len: 80, turn: -60, c: 'red', bank: 0.55, pads: [[44, -3]] }),
  goot({ len: 90, turn: 60, c: 'black', bank: 0.55, items: [30], pads: [[52, 3]] }),
  // de goot uit: de laatste schans gooit je over het publiek
  { len: 40, c: 'red', slope: 0, pads: [[10, 0]], jump: 34 },
  val(90, 0.85),
  { len: 60, c: 'blue', items: [24], gates: [[44, 0]] },
  { len: 40, c: 'blue' },
  { len: 90, c: 'blue', slope: 0.02, mark: 'finish' },
];

// ---------------------------------------------------------------------------
// Nachtpiste (8 dec): dezelfde soort afdaling, maar in het donker. Je ziet wat je koplamp en de fakkels langs de piste verlichten,
// dus een bocht of een boom zie je pas laat. De sneeuwvlokken (items) gloeien.
// ---------------------------------------------------------------------------
const NACHT = [
  { len: 60, c: 'blue', mark: 'start', hoop: [[38, 13, 1.6, 3]], gates: [[44, -3.8]] },   // slalom in het donker: je koplamp vindt het poortje pas laat
  { len: 80, turn: 30, c: 'blue', bank: 0.25, items: [36], hoop: [[10, 13, 1.6, 3], [52, 13, -1.6, 3]], gates: [[16, -3.4], [58, 3.4]] },
  { len: 30, c: 'red', slope: 0.05, pads: [[10, 0]] },
  val(90, 0.95),                                                                // het zwarte gat: je ziet niet waar je landt
  { len: 100, turn: -65, c: 'red', trees: [[80, 3]], items: [30], bank: 0.3, pads: [[52, -3.9]] },
  { len: 50, c: 'red', hw: 5, cliff: 'R', gates: [[26, -1.5]] },
  { len: 90, turn: 70, c: 'red', items: [30], trees: [[78, -3]], bank: 0.4, pads: [[52, 3.9]] },
  { len: 36, c: 'red', slope: 0, jump: 30, pads: [[8, 0]] },
  val(90, 1.0),
  { len: 100, turn: -75, c: 'red', items: [40], bank: 0.35, trees: [[24, 3], [88, 1]], pads: [[56, -3.9]] },
  { len: 50, c: 'red', zone: 'moguls' },
  // de lichtrail
  { len: 36, c: 'blue', slope: 0.12, warn: [[4, 3.5, t('PAK DE RAIL!')]] },
  { len: 160, turn: 40, c: 'red', slope: 0.45, bank: 0.2, items: [70], rail: [4, 148, [[-3, 0, 0], [-4, 4, 0], [0, 8, 0], [4, 7, 0], [1, 9, 0.5], [-2, 8, 1], [-3, 4, 1], [0, 2.4, 1]]] },
  { len: 40, c: 'red' },
  { len: 50, c: 'red' },   // na de rail tijd om je weg te kiezen
  ...splits({}, { b: { trees: [[84, 3]] } }),
  { len: 90, turn: -60, c: 'black', trees: [[45, 2]], pads: [[62, -4]], items: [20] },
  { len: 44, c: 'red', slope: 0.03, pads: [[30, 0, 2.6, 'veer']], warn: [[2, -3, t('SPRINGVEER!')]] },
  val(120, 0.85),
  { len: 110, turn: 75, c: 'red', bank: 0.5, items: [30], pads: [[60, 3.9]] },
  ketting(120, 'red', 0.35, 3, { turn: -20, warn: [[2, 0, t('PIJLKETTING!')]] }),
  { len: 90, turn: 40, c: 'black', items: [45], trees: [[25, 3], [70, -3]] },
  { len: 36, c: 'red', slope: 0, jump: 30, gap: 14, pads: [[8, 0]] },
  val(90, 1.0),
  { len: 100, turn: -55, c: 'red', items: [30], trees: [[84, 3]], bank: 0.3, pads: [[54, -3.9]] },
  { len: 90, turn: 20, c: 'red', gates: [[20, 2.5], [44, -2.5], [68, 2.5]] },
  val(80, 0.9),
  { len: 60, c: 'red', items: [30] },
  { len: 40, c: 'blue' },
  { len: 90, c: 'blue', slope: 0.02, mark: 'finish' },
];

// ---------------------------------------------------------------------------
// Dorpsafdaling (8 dec): door twee bergdorpjes. Smalle straatjes tussen de huizen, trappen waar je van trede naar trede stuitert,
// een stenen brug waar je onderdoor rijdt, en een reuzenschans die je over de daken van het dorpsplein laat vliegen.
// ---------------------------------------------------------------------------
const DORP = [
  { len: 60, c: 'blue', mark: 'start', hoop: [[38, 12, 2.2, 3.4]], pads: [[44, -4.2]] },   // de straat is geruimd: de sneeuw ligt in hopen, links en rechts
  { len: 70, turn: -20, c: 'blue', items: [34], hoop: [[8, 12, -2.2, 3.4], [50, 12, 2.2, 3.4]], pads: [[14, 4.2], [56, -4.2]] },
  val(60, 0.9),
  { len: 70, c: 'red', hw: 5, dorp: true, pads: [[40, -2.4]], gates: [[60, 2]] },                                   // het eerste straatje
  { len: 60, turn: 60, c: 'red', hw: 5, dorp: true, items: [30], bank: 0.4, pads: [[40, 2.6]] },
  { len: 40, c: 'red', slope: 0.5, hw: 5, dorp: true, trap: true, warn: [[0, 0, t('TRAP!')]] },
  { len: 50, c: 'red', hw: 6, dorp: true, brug: 24, pads: [[40, 0]] },                         // onder de brug door
  // de dakrail: over de daken van het dorp
  { len: 34, c: 'red', slope: 0.15, hw: 6, dorp: true, items: [12], warn: [[4, 2.5, t('DAKRAIL!')]] },
  { len: 160, turn: -75, c: 'red', slope: 0.4, hw: 6, dorp: true, bank: 0.2, trees: [[72, 3.4]], pads: [[40, -3], [104, -3]], rail: [2, 150, [[-3, 0, 0], [-4, 6, 0], [-7, 12, 0], [-1, 13, 0], [6, 12.5, 0], [4, 12, 0], [-2, 7, 0], [0, 2.6, 0]]] },
  { len: 56, c: 'red', slope: 0, hw: 6, dorp: true, pads: [[18, 0]], jump: 46, big: true, gap: 30, warn: [[2, 0, t('OVER DE DAKEN!')]] },
  val(140, 0.8, { items: [110] }),                         // landing onder het dorp
  { len: 100, turn: 55, c: 'red', items: [30], bank: 0.35, pads: [[58, 3.9]] },
  { len: 60, turn: -20, c: 'red', gates: [[20, -2.5], [44, 2.5]] },
  ...splits({}, { c: { jump: 26 } }),
  { len: 60, c: 'red', hw: 5, dorp: true, items: [30], pads: [[46, 0]] },                      // het tweede dorp
  { len: 50, c: 'red', slope: 0.5, hw: 5, dorp: true, trap: true, warn: [[0, 0, t('TRAP!')]] },
  { len: 70, turn: 60, c: 'red', hw: 5, dorp: true, brug: 35, bank: 0.2 },
  { len: 60, c: 'red', hw: 7, dorp: true, trees: [[30, 0]], pads: [[36, -4.2], [36, 4.2]] },                 // de boom op het dorpsplein
  { len: 80, turn: -60, c: 'red', hw: 5, dorp: true, items: [30], bank: 0.25, pads: [[52, -2.6]] },
  { len: 40, c: 'red', slope: 0.5, hw: 5, dorp: true, trap: true },
  // van het balkon af
  { len: 44, c: 'red', slope: 0.03, pads: [[30, 0, 2.6, 'veer']], warn: [[2, -3, t('SPRINGVEER!')]] },
  val(120, 0.85),
  { len: 100, turn: -55, c: 'red', items: [50], bank: 0.35, trees: [[86, 3]], pads: [[56, -3.9]] },
  ketting(120, 'red', 0.35, 3, { warn: [[2, 0, t('PIJLKETTING!')]] }),
  { len: 110, turn: 80, c: 'black', bank: 0.5, items: [30], pads: [[60, 3.9]] },
  { len: 36, c: 'red', slope: 0, jump: 30 },
  val(100, 1.0),
  { len: 90, turn: -35, c: 'red', trees: [[50, 3]], pads: [[60, -3.6]] },
  { len: 60, c: 'red', items: [30], gates: [[46, 0]] },
  { len: 40, c: 'blue' },
  { len: 90, c: 'blue', slope: 0.02, mark: 'finish' },
];

// ---------------------------------------------------------------------------
// Blauwe Boostbaan (14 dec): lang en snel, bijna alles blauw. Hier draait alles om boost: lange golvende bochten waarin je een powerslide
// kan volhouden (laden), boostplaten en poortjes op elke uitgang, een boostrij van drie platen en twee middelgrote schansen.
// Op blauw laadt de rem snel op, dus remmen kost weinig; wie wint, is wie de meeste boost pakt.
// ---------------------------------------------------------------------------
// 22 dec, Andy: "De start is traag. Ik zou liever een rollercoastergevoel hebben. Meer boost types." Volledig hertekend: meteen een val van 90 m, kuipen
// waar je voluit door mag, een rail, een springveer, een pijlketting en op het eind een reuzensprong. De vuurboost ligt alleen op de zwarte route.
// Hoog tegen de buitenwand van elke kuip ligt een plaat: de snelle lijn vraagt durf, de lage lijn is veilig.
// Let op: de baan moet altijd bergaf (naar -z) blijven lopen, nooit meer dan ±70° opzij: het landschap errond rekent daarop.
const BOOST = [
  // 1. De val: 18 m na het startpoortje valt de piste weg
  { len: 44, c: 'blue', slope: 0.08, mark: 'start' },
  { len: 90, c: 'black', slope: 1.05, val: true },                              // je vliegt eroverheen, en in een val stuur je ook in de lucht: kies waar je landt
  { len: 40, c: 'red', slope: 0.1, pads: [[25, -4.6], [25, 4.6]], hoop: [[22, 14, 0, 2.8]] },
  { len: 40, c: 'red', slope: 0.02, pads: [[10, 3.6]], jump: 32, jumpD: 3.6, hoop: [[24, 12, -2, 2]] },
  { len: 90, c: 'red', slope: 0.6 },
  // 2. Twee kuipen: hoge wanden, je mag er voluit door en slidet er je eerste boost bij
  kuip({ len: 120, turn: -65, warn: [[4, 0, 'SLIDEN = BOOST']], pads: [[70, -4.8]], items: [105], hoop: [[34, 13, 0.4, 2.4], [84, 13, 1.5, 2.4]] }),
  kuip({ len: 140, turn: 115, pads: [[70, 4.8]], hoop: [[22, 13, 0.8, 2.4], [90, 13, -1.5, 2.6]] }),
  kuip({ len: 60, turn: -50, bank: 0.35, slope: 0.2, gates: [[30, 0]] }),
  // 3. De springveer: hoog over de tweede val
  { len: 50, c: 'red', slope: 0.05, pads: [[34, 0, 2.6, 'veer']], warn: [[2, -3, t('SPRINGVEER!')]] },
  { len: 130, c: 'black', slope: 0.75, val: true },
  { len: 60, c: 'red', slope: 0.2, items: [30] },
  { len: 40, c: 'red', slope: 0.2 },
  kuip({ len: 110, turn: 60, slope: 0.3, pads: [[60, 4.8]] }),
  // 4. De rail: links op de rug. Wie hem pakt, rijdt een achtbaan met een kurkentrekker; wie hem mist, rijdt eronder door.
  { len: 60, c: 'blue', slope: 0.1, warn: [[8, 3.5, t('PAK DE RAIL!')]] },
  { len: 190, turn: -110, c: 'blue', slope: 0.3, bank: 0.25, rail: [6, 180, [[-3, 0, 0], [-3, 3, 0], [0, 7, 0], [3.5, 5, 0], [2, 8, 0.5], [-1, 8, 1], [-2, 3.5, 1], [0, 2.5, 1]]] },
  kuip({ len: 70, turn: 50, bank: 0.35, c: 'red', slope: 0.35, items: [50] }),
  { len: 80, c: 'black', slope: 0.7, val: true },
  { len: 70, c: 'red', slope: 0.2, warn: [[10, -3, t('← VUUR')]] },
  // 5. Splitsing: links de zwarte route. Smal en met bomen, maar alleen daar ligt de vuurboost.
  ...forkLoop(),
  // 6. De pijlketting: drie platen om en om. Elke volgende duwt harder.
  { len: 50, c: 'blue', slope: 0.2, warn: [[4, 0, t('PIJLKETTING!')]] },
  { len: 120, c: 'red', slope: 0.3, pads: [[14, -3], [54, 3], [94, -3]] },
  kuip({ len: 110, turn: 65, slope: 0.28, pads: [[60, 4.8]] }),
  { len: 36, c: 'red', slope: 0.1, jump: 20 },
  { len: 50, c: 'red', slope: 0.5, items: [40] },
  kuip({ len: 150, turn: -125, slope: 0.28, pads: [[65, -4.8]] }),
  kuip({ len: 70, turn: 60, bank: 0.35, slope: 0.15, gates: [[20, -2.5], [50, 2.5]] }),
  // 7. De reuzensprong: de derde val, dan over de kloof
  { len: 110, c: 'black', slope: 1.1, val: true, warn: [[4, 0, t('KLOOF: VOLUIT!')]] },
  { len: 46, c: 'red', slope: 0.05, pads: [[12, 0, 2.6]], jump: 30, big: true, gap: 34 },
  { len: 170, c: 'black', slope: 0.8 },
  { len: 60, c: 'red', slope: 0.25, items: [40] },
  // 8. Eindsprint: nog twee kuipen, een laatste rail langs het publiek, een steile finish
  kuip({ len: 110, turn: -60, slope: 0.3, pads: [[65, -4.8]] }),
  { len: 50, c: 'black', slope: 0.8, val: true },
  kuip({ len: 140, turn: 120, slope: 0.3, pads: [[65, 4.8]] }),
  { len: 50, c: 'blue', slope: 0.15, warn: [[4, 3.5, t('PAK DE RAIL!')]] },
  { len: 130, turn: -60, c: 'red', slope: 0.35, bank: 0.25, rail: [4, 118, [[3, 0, 0], [3, 3.5, 0], [-1, 6, 0], [-3, 3, 0], [0, 2, 0]]] },
  { len: 90, c: 'red', slope: 0.5, gates: [[30, 0], [60, 0]] },
  { len: 90, c: 'blue', slope: 0.02, mark: 'finish' },
];

// ---------------------------------------------------------------------------
// Zwarte Muur (14 dec): bijna alles zwart en steil. Na elke muur (100–130%) komt een haarspeldbocht met de afgrond aan de buitenkant:
// wie daar te snel aankomt, vliegt eruit. De rem raakt leeg en laadt op zwart traag op: wie op elke muur remt, heeft niets meer
// voor de laatste bocht. Alleen op de korte blauwe stukjes laadt hij snel bij.
// ---------------------------------------------------------------------------
const MUUR = [
  { len: 44, c: 'blue', mark: 'start' },
  { len: 86, turn: -45, c: 'black', slope: 0.75, items: [56], hoop: [[6, 14, 0, 2.6], [66, 14, 3, 3]], pads: [[12, -4.6], [72, -3.6]] },   // na het startpoortje valt de piste meteen weg, en de bocht duwt je naar de sneeuw buiten
  // 1. De eerste muur en een haarspeld naar rechts
  { len: 30, c: 'black', slope: 0, warn: [[2, 0, t('DE MUUR!')]] },
  val(120, 1.2),
  { len: 56, c: 'black', slope: 0.3, warn: [[4, 0, t('REMMEN!')]] },
  { len: 64, turn: 100, c: 'black', slope: 0.15, bank: 0.3, cliff: 'L', pads: [[50, 3.6]] },               // haarspeld: afgrond aan de buitenkant; wie de binnenbocht haalt, vindt een plaat
  // 2. Tweede muur en een kombocht als haarspeld: voluit
  { len: 34, c: 'blue', slope: 0.05, items: [14], jump: 30 },
  val(100, 1.1),
  { len: 100, turn: -105, c: 'black', slope: 0.25, bank: 0.55, pads: [[44, -3.9], [80, -3.9]] },
  // 3. De graat: smal, afgrond aan beide kanten, steil
  { len: 40, c: 'black', slope: 0.6, items: [20] },
  { len: 140, turn: 75, c: 'black', slope: 0.6, hw: 5, cliff: 'LR', bank: 0.2, pads: [[50, 2], [100, 2]] },
  // 4. Derde muur, met de springveer op de rand
  { len: 40, c: 'black', slope: 0, pads: [[28, 0, 2.6, 'veer']], warn: [[2, -3, t('SPRINGVEER!')]] },
  val(130, 1.1),
  { len: 50, c: 'black', slope: 0.35, items: [30], warn: [[4, 0, t('REMMEN!')]] },
  { len: 64, turn: -100, c: 'black', slope: 0.15, bank: 0.3, cliff: 'R', pads: [[50, -3.6]] },
  // 5. De rail langs de rotswand
  { len: 40, c: 'blue', slope: 0.1, warn: [[4, -3.5, t('PAK DE RAIL!')]] },
  { len: 150, turn: 75, c: 'black', slope: 0.5, bank: 0.25, items: [60], rail: [4, 98, [[3, 0, 0], [4, 3, 0], [0, 7, 0], [-4, 9, 0], [-1, 10, 1], [2, 5, 1], [0, 2.4, 1]]] },
  { len: 50, c: 'red', slope: 0.3, items: [36] },
  // 6. Splitsing
  ...splits(),
  ketting(120, 'blue', 0.18, 3, { turn: -50, warn: [[2, 0, t('PIJLKETTING!')]] }),              // blauw: de rem even opladen voor de dubbele haarspeld
  // 7. Vierde muur met een dubbele haarspeld: de rem moet twee keer
  { len: 30, c: 'black', slope: 0 },
  val(110, 1.25),
  { len: 60, c: 'black', slope: 0.3, warn: [[4, 0, t('DUBBELE HAARSPELD')]], items: [30] },
  { len: 60, turn: 100, c: 'black', slope: 0.15, bank: 0.3, cliff: 'L', pads: [[48, 3.6]] },
  { len: 40, c: 'blue', slope: 0.15 },
  { len: 64, turn: -100, c: 'black', slope: 0.15, bank: 0.3, cliff: 'R', items: [50], pads: [[40, -3.6]] },
  // 8. Rotswand: afgrond links, steile bocht
  { len: 110, turn: 80, c: 'black', slope: 0.7, cliff: 'L', bank: 0.35, pads: [[60, 4]] },
  { len: 44, c: 'black', slope: 0.4, items: [20], gates: [[34, 0]] },
  // 9. De Zwarte Muur: de langste en steilste val van het spel (200 m op 130%), en onderaan nog één haarspeld voor de finish
  { len: 40, c: 'black', slope: 0, warn: [[2, 0, t('DE ZWARTE MUUR')]], jump: 34, big: true },
  val(200, 1.3),
  { len: 70, c: 'black', slope: 0.3, warn: [[4, 0, t('REMMEN!')]] },
  { len: 90, turn: -80, c: 'black', slope: 0.2, cliff: 'R', bank: 0.2, items: [70], pads: [[56, -4]] },
  { len: 70, turn: 50, c: 'red', gates: [[24, 2], [50, -2]] },
  { len: 40, c: 'blue' },
  { len: 90, c: 'blue', slope: 0.02, mark: 'finish' },
];

// ---------------------------------------------------------------------------
// Free ride (16 dec, Andy: "1 free ride wereld waarin je gewoon los kan gaan"): geen piste maar één brede poederkom van 4 km, zonder tegenstanders
// en zonder klok die telt. De kom is 50 tot 90 m breed, golft (W.relief), heeft sneeuwlippen om van te springen, losse sparren om omheen te
// sturen en slierten sterren die een mooie lijn aanwijzen. Steile stukken en vlakke stukken wisselen af: spannend en ontspannend.
// De splitsing met de shortcut (die elke wereld nodig heeft) ligt voorbij de finish, waar niemand komt.
// ---------------------------------------------------------------------------
// (17 dec, Andy koos "snelle trickrun": "enkel leuk als het snel gaat") De kom is korter (±2,6 km, ±90 s), overal steiler (geen vlakke rustpauzes
// meer), heeft brede sneeuwruggen die je niet kan missen (elke 5 tot 8 s een sprong), twee natuurlijke halfpipes en een boslijn.
const VRIJ_GROOT = [[420, -1], [820, 1], [1330, -1], [1960, 1], [2560, -1]];   // [meter, kant]: kristallen aan de bosrand (niet in een halfpipe)
const VRIJ_CHALETS = [[1240, -1, 15, 5], [2180, 1, 15, 5.2]];                   // [meter, kant, meter buiten de rand, grootte]
const fr = (len, turn, slope, hw, x = {}) => ({ len, turn, c: slope > 0.36 ? 'black' : slope > 0.24 ? 'red' : 'blue', slope, hw, ...x });
const VRIJ = [
  { len: 60, c: 'blue', hw: 16, slope: 0.12, mark: 'start' },
  fr(120, 10, 0.26, 30), fr(220, -30, 0.32, 40), fr(160, 18, 0.28, 44), fr(200, 30, 0.38, 38),
  fr(140, -14, 0.42, 32), fr(220, -24, 0.3, 26, { zone: 'pipe' }), fr(180, 24, 0.34, 42), fr(200, 26, 0.36, 40),
  fr(160, -30, 0.4, 34), fr(220, -14, 0.3, 26, { zone: 'pipe' }), fr(200, 30, 0.34, 44), fr(150, 10, 0.42, 34),
  fr(200, -24, 0.32, 40), fr(140, 12, 0.24, 30), fr(100, 0, 0.1, 22),
  { len: 110, c: 'blue', hw: 16, slope: 0.01, mark: 'finish' },
  { len: 40, c: 'blue', slope: 0 }, ...forkLoop({ slope: 0 }), { len: 30, c: 'blue', slope: 0 },
];
// boslijn: een gang van sparren (twee rijen, 9 m uit elkaar) die slingert, met een sliert sterren erin. [begin, lengte, kant]
const VRIJ_BOS = [[1310, 150, 1], [2000, 140, -1]];
// halfpipe: de randen lopen op tot een wand van PIPE.h meter over de buitenste PIPE.w meter
export const BERG_PIPE = { h: 2.4, flat: 1.2, back: 2.2 };   // ballonnenberg: halfpipe in de rechterbaan (hoogte, halve vlakke bodem, afloop achter de wand)
export const PIPE = { h: 5, w: 11 };

// ---------------------------------------------------------------------------
// Noorderlicht (20 dec, Lapland, baanideeën uit Sleddor): een nachtpiste onder het noorderlicht met drie bevroren meren. Op het ijs heeft de slee
// weinig grip: je glijdt door de bocht (zone 'ijs', zie stepRacer) en je powerslide laadt er sneller. Tussen de meren: een muur met een haarspeld
// waar je moet remmen. Eén splitsing zoals overal.
// ---------------------------------------------------------------------------
const NOORD = [
  { len: 44, c: 'blue', mark: 'start' },
  { len: 106, turn: 35, c: 'blue', hw: 9, zone: 'ijs', items: [48], hoop: [[8, 14, 0, 2.8], [70, 16, -4.6, 3.4]], pads: [[14, 5], [76, 4]] },   // van bij de start op het ijs: op tijd beginnen sturen, want de slee glijdt door
  val(80, 0.9),
  // 1. Het grote meer: snel, breed en spekglad
  { len: 36, c: 'blue', slope: 0.12, hw: 9, warn: [[4, 0, t('IJS!')]] },
  { len: 130, turn: -75, c: 'blue', slope: 0.16, hw: 10, zone: 'ijs', items: [100], pads: [[34, -4], [76, -5.5]] },
  { len: 110, turn: 60, c: 'blue', slope: 0.16, hw: 10, zone: 'ijs', gates: [[24, 3], [80, 4]], pads: [[52, 5.5]] },
  { len: 36, c: 'red', slope: 0, jump: 30, pads: [[8, 0]] },
  val(100, 0.95),
  { len: 100, turn: 45, c: 'red', bank: 0.4, items: [40], pads: [[60, 3.9]] },
  { len: 90, turn: -65, c: 'red', trees: [[30, 3], [80, 1]], bank: 0.25, pads: [[56, -4.2]] },
  // 2. De noorderlichtrail: hoog de lucht in, met twee kurkentrekkers
  { len: 40, c: 'blue', slope: 0.12, warn: [[4, -3.5, t('PAK DE RAIL!')]] },
  { len: 190, turn: 40, c: 'red', slope: 0.42, bank: 0.2, items: [90], pads: [[60, -3], [130, 3]], rail: [4, 178, [[3, 0, 0], [3, 4, 0], [-1, 9, 0], [-5, 10, 0], [-2, 9, 1], [2, 12, 1], [5, 11, 1], [0, 9, 2], [-2, 5, 2], [0, 2.6, 2]]] },
  { len: 50, turn: -40, c: 'red' },
  { len: 50, c: 'red' },   // na de rail tijd om je weg te kiezen
  ...splits(),
  // 3. Het tweede meer: een slalom op het ijs
  { len: 36, c: 'blue', slope: 0.12, hw: 9, warn: [[4, 0, t('IJS!')]] },
  { len: 90, turn: 50, c: 'blue', slope: 0.16, hw: 9, zone: 'ijs', items: [45], pads: [[66, 5]] },
  { len: 90, turn: -90, c: 'blue', slope: 0.16, hw: 9, zone: 'ijs', gates: [[20, -2.5], [56, -4]], pads: [[76, -5]] },
  { len: 90, turn: 60, c: 'blue', slope: 0.16, hw: 9, zone: 'ijs', items: [70], pads: [[44, 5]] },
  // 4. De springveer over de gletsjer
  { len: 44, c: 'red', slope: 0.03, pads: [[30, 0, 2.6, 'veer']], warn: [[2, -3, t('SPRINGVEER!')]] },
  val(130, 0.85),
  { len: 56, c: 'black', slope: 0.3, warn: [[4, 0, t('REMMEN!')]] },
  { len: 64, turn: -90, c: 'black', slope: 0.15, cliff: 'R', items: [50], pads: [[48, -3.6]] },
  ketting(110, 'red', 0.35, 3, { turn: 30, warn: [[2, 0, t('PIJLKETTING!')]] }),
  { len: 110, turn: 80, c: 'red', bank: 0.45, items: [50], trees: [[100, -3]], pads: [[60, 3.9]] },
  { len: 150, turn: -70, c: 'blue', slope: 0.16, hw: 10, zone: 'ijs', items: [30], pads: [[60, -4], [120, 0]] },
  { len: 36, c: 'red', slope: 0, jump: 30, gap: 14 },
  val(100, 1.0),
  { len: 110, turn: 70, c: 'red', bank: 0.45, items: [40], pads: [[60, 3.9]] },
  // 5. Het laatste meer
  { len: 36, c: 'blue', slope: 0.12, hw: 9, warn: [[4, 0, t('IJS!')]] },
  { len: 120, turn: -70, c: 'blue', slope: 0.16, hw: 10, zone: 'ijs', items: [90], pads: [[34, -4], [74, -5.5]] },
  { len: 100, turn: 60, c: 'blue', slope: 0.16, hw: 10, zone: 'ijs', gates: [[26, 2.5], [70, 4]] },
  { len: 36, c: 'red', slope: 0, pads: [[12, 0]], jump: 30, big: true },
  val(120, 1.0),
  { len: 90, turn: -25, c: 'red', trees: [[40, 3]], items: [70], pads: [[52, -4]] },
  { len: 60, c: 'red', gates: [[20, -2], [44, 2]] },
  { len: 40, c: 'blue' },
  { len: 90, c: 'blue', slope: 0.02, mark: 'finish' },
];

// ---------------------------------------------------------------------------
// Kersenbloesem (20 dec, Japan): een ochtend met een roze lucht. Rode poorten (torii) over de piste, twee dorpjes met straatjes, trappen
// en een brug, een reuzenschans over de daken, en lange snelle bochten ertussen.
// ---------------------------------------------------------------------------
const JAPAN = [
  { len: 60, c: 'blue', mark: 'start', torii: [46], hoop: [[42, 12, -1.6, 3]], gates: [[47, 3.8]] },   // onder elke rode poort ligt de weg aan de andere kant
  { len: 90, turn: -30, c: 'blue', bank: 0.25, items: [38], torii: [20, 62], hoop: [[15, 12, -1.6, 3], [57, 12, 1.6, 3]], gates: [[21, 3.4], [63, -3.4]] },
  val(80, 0.9),
  { len: 100, turn: 75, c: 'red', items: [40], trees: [[94, 5.4]], bank: 0.4, pads: [[56, 3.9]] },
  // de poortenlaan: onder elke rode poort ligt een plaat, en elke volgende duwt harder
  { len: 120, turn: -20, c: 'red', slope: 0.3, torii: [16, 56, 96], pads: [[18, -3], [58, 3], [98, -3]], warn: [[2, 0, t('POORTENLAAN!')]] },
  { len: 100, turn: -65, c: 'red', bank: 0.4, items: [60], pads: [[52, -3.9]] },
  { len: 70, turn: 20, c: 'red', hw: 5, dorp: true, torii: [6], pads: [[44, 0]] },
  { len: 60, turn: 60, c: 'red', hw: 5, dorp: true, items: [30], bank: 0.4 },
  { len: 40, c: 'red', slope: 0.5, hw: 5, dorp: true, trap: true, warn: [[0, 0, t('TRAP!')]] },
  { len: 60, c: 'red', hw: 6, dorp: true, brug: 30, pads: [[48, 0]] },
  { len: 80, turn: -70, c: 'red', hw: 5, dorp: true, items: [40], bank: 0.35, pads: [[56, -2.6]] },
  { len: 56, c: 'red', slope: 0, hw: 6, dorp: true, pads: [[18, 0]], jump: 46, big: true, gap: 30, warn: [[2, 0, t('OVER DE DAKEN!')]] },
  val(140, 0.8, { items: [110] }),
  { len: 90, turn: 30, c: 'red', bank: 0.3, torii: [30, 60], pads: [[45, 4]] },
  ...splits({}, { c: { torii: [20], pads: [[30, 0]] } }),
  // de drakenrail: hij kronkelt drie keer om zichzelf heen
  { len: 40, c: 'blue', slope: 0.1, torii: [20], warn: [[4, 3.5, t('DRAKENRAIL!')]] },
  { len: 220, turn: -70, c: 'red', slope: 0.42, bank: 0.2, items: [100], pads: [[60, -3.4], [140, -3.4]], rail: [2, 210, [[-3, 0, 0], [-4, 4, 0], [0, 8, 0.5], [5, 6, 1], [1, 9, 1], [-5, 10, 1.5], [-2, 7, 2], [4, 9, 2], [5, 6, 2.5], [0, 7, 3], [-3, 4, 3], [0, 2.6, 3]]] },
  { len: 36, c: 'red', slope: 0, jump: 30 },
  val(100, 0.95),
  { len: 100, turn: 75, c: 'red', items: [30], trees: [[86, 0]], bank: 0.4, pads: [[56, 3.9]] },
  { len: 60, c: 'red', hw: 5, dorp: true, torii: [6], items: [30], pads: [[44, 0]] },
  { len: 50, c: 'red', slope: 0.5, hw: 5, dorp: true, trap: true, warn: [[0, 0, t('TRAP!')]] },
  { len: 70, turn: -70, c: 'red', hw: 5, dorp: true, brug: 35, bank: 0.35, pads: [[54, -2.6]] },
  { len: 60, c: 'red', hw: 7, dorp: true, trees: [[30, 0]], pads: [[36, -4.2], [36, 4.2]] },
  // de kraanvogelsprong: een veer, en dan zweven boven de bloesems
  { len: 44, c: 'red', slope: 0.03, pads: [[30, 0, 2.6, 'veer']], torii: [40], warn: [[2, -3, t('SPRINGVEER!')]] },
  val(130, 0.85),
  { len: 110, turn: 95, c: 'red', bank: 0.5, items: [40], torii: [20, 50, 80], pads: [[60, 3.9]] },
  { len: 100, turn: -65, c: 'red', bank: 0.35, items: [70], gates: [[24, -3]], pads: [[54, -3.9]] },
  { len: 36, c: 'red', slope: 0, jump: 30, gap: 14, pads: [[8, 0]] },
  val(100, 0.95),
  { len: 110, turn: 60, c: 'red', items: [40], trees: [[104, -5]], bank: 0.35, pads: [[60, 3.9]] },
  { len: 50, c: 'red', zone: 'moguls' },
  { len: 100, turn: -75, c: 'black', bank: 0.4, items: [30], pads: [[56, -3.9]] },
  // de laatste poortenlaan, van de rand af tot aan de finish
  { len: 36, c: 'red', slope: 0, torii: [30] },
  val(110, 1.0),
  { len: 120, turn: 30, c: 'red', slope: 0.3, torii: [16, 56, 96], pads: [[18, 3], [58, -3], [98, 3]] },
  { len: 60, c: 'red', items: [30] },
  { len: 40, c: 'blue', torii: [20] },
  { len: 90, c: 'blue', slope: 0.02, mark: 'finish' },
];

// ---------------------------------------------------------------------------
// Vulkaan (20 dec): schemer onder een gloeiende lucht, lava langs de randen. Steil en snel: ravijnen waar je over moet springen,
// smalle graten met afgronden, muren met haarspelden waar je moet remmen, en een kloof met een reuzenschans.
// ---------------------------------------------------------------------------
const VULKAAN = [
  { len: 44, c: 'blue', mark: 'start' },
  { len: 96, turn: 30, c: 'red', slope: 0.4, items: [44], zone: 'lava', hoop: [[8, 14, 0, 2.8], [64, 14, -3, 3]], pads: [[14, 4.8], [70, 3.4]] },   // van bij de start tussen de lava
  val(90, 0.95, { zone: 'lava', pads: [[24, -4], [62, 4]], hoop: [[56, 14, -0.6, 2.6]] }),
  { len: 100, turn: -70, c: 'red', items: [40], zone: 'lava', bank: 0.4, pads: [[56, -3.9]] },
  { len: 70, c: 'red', pads: [[20, 0]], jump: 50, gap: 16, warn: [[2, 0, t('LAVA! SPRINGEN')]] },
  { len: 50, c: 'red', items: [30] },
  { len: 120, turn: 75, c: 'red', hw: 5, cliff: 'LR', slope: 0.4, bank: 0.2, pads: [[40, 1.8], [84, 1.8]] },
  { len: 34, c: 'black', slope: 0, warn: [[2, 0, t('REMMEN!')]] },
  val(110, 1.2, { zone: 'lava' }),
  { len: 56, c: 'black', slope: 0.3, items: [30] },
  { len: 64, turn: -90, c: 'black', slope: 0.15, cliff: 'R', pads: [[48, -3.6]] },
  // de lavarail: over de gloeiende rivier
  { len: 40, c: 'blue', slope: 0.12, warn: [[4, 3.5, t('LAVARAIL!')]] },
  { len: 170, turn: 55, c: 'red', slope: 0.45, bank: 0.2, zone: 'lava', items: [80], pads: [[70, 3.4], [130, 3.4]], rail: [4, 158, [[-3, 0, 0], [-4, 3, 0], [0, 8, 0], [4, 10, 0], [2, 8, 1], [-3, 9, 1], [-4, 5, 1], [0, 2.6, 1]]] },
  { len: 50, c: 'red' },
  { len: 50, c: 'red' },   // na de rail tijd om je weg te kiezen
  ...splits(),
  { len: 90, turn: -50, c: 'red', items: [30], zone: 'lava', bank: 0.3, pads: [[52, -3.9]] },
  { len: 70, c: 'red', pads: [[20, 0]], jump: 56, gap: 40, big: true, warn: [[4, 0, t('KLOOF: VOLLE BOOST!')]] },
  val(150, 0.85, { items: [120] }),
  { len: 100, turn: 100, c: 'red', bank: 0.5, pads: [[54, 3.9]] },
  { len: 34, c: 'black', slope: 0, items: [14] },
  val(110, 1.15, { zone: 'lava' }),
  { len: 56, c: 'black', slope: 0.3, warn: [[4, 0, t('REMMEN!')]] },
  { len: 64, turn: -100, c: 'black', slope: 0.15, cliff: 'R', items: [50], pads: [[48, -3.6]] },
  // de uitbarsting: een veer gooit je over de kraterrand
  { len: 44, c: 'red', slope: 0.03, pads: [[30, 0, 2.6, 'veer']], warn: [[2, -3, t('UITBARSTING!')]] },
  val(130, 0.9, { zone: 'lava' }),
  { len: 130, turn: 95, c: 'black', slope: 0.5, hw: 6, cliff: 'LR', bank: 0.4, pads: [[44, 2.4], [92, 2.4]] },
  { len: 70, c: 'red', jump: 30, gap: 16, pads: [[12, 0]] },
  { len: 50, c: 'red', items: [30] },
  ketting(120, 'red', 0.35, 3, { turn: -35, zone: 'lava', warn: [[2, 0, t('PIJLKETTING!')]] }),
  { len: 90, turn: -60, c: 'red', bank: 0.4, items: [30], pads: [[50, -3.9]] },
  val(90, 0.95, { zone: 'lava' }),
  { len: 110, turn: 80, c: 'red', bank: 0.45, items: [55], pads: [[60, 3.9]] },
  { len: 70, c: 'red', pads: [[20, 0]], jump: 50, gap: 16, warn: [[2, 0, t('LAVA! SPRINGEN')]] },
  { len: 50, c: 'red', items: [30] },
  { len: 130, turn: -80, c: 'black', slope: 0.5, hw: 5.5, cliff: 'LR', bank: 0.3, pads: [[60, -2]] },
  // de laatste duik, de kraterwand af
  { len: 40, c: 'red', slope: 0, jump: 34, big: true, pads: [[10, 0]], warn: [[2, 0, t('DE KRATERWAND!')]] },
  val(170, 1.15, { zone: 'lava' }),
  { len: 100, turn: 50, c: 'red', items: [60], bank: 0.35, pads: [[60, 3.9]] },
  { len: 60, c: 'red', gates: [[20, -2], [44, 2]] },
  { len: 40, c: 'blue' },
  { len: 90, c: 'blue', slope: 0.02, mark: 'finish' },
];

const { KERST, MAAN, SNOEP, SPOOK } = toverPistes({ val, kuip, ketting, splits });   // de Toverberg (toverpistes.js)

const FUNNEL = 100, EASE = 40, MOUTH = 17, SPLIT = 5.5, RIDGE = 1.6; // RIDGE = wal tussen de twee banen

// Elke piste: de baan (segmenten) plus hoe de shortcut eruitziet. buildWorld(id) bouwt er één; de rest van het spel leest alleen W.
// short.mid = de segmenten tussen de twee rechte stukken; halfN = halve breedte; trees/snow/item in meter vanaf het begin van de shortcut.
const BASIS = {
  flachau: {
    vBlauw: 100, super: 'vleugels',
    name: t('Lawinepiste'), btn: t('Lawinepiste'), sub: 'Kemahdhöhe → Altenmarkt', hook: t('alles erin: lawine, kanon, schansen'),
    course: FLACHAU,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 3.6, trees: [[84, 2.3], [208, -2.3]], snow: [[16, 42], [232, 280]], item: 146 },
  },
  duwgraat: {
    railKl: [0xe02a2a, 0xc00000, 0.3, 0xffffff], vBlauw: 100, super: 'vuur',
    name: t('Rode Duwgraat'), btn: t('Duwgraat'), sub: t('graten, afgronden en smalle bruggen'), hook: t('duw ze de afgrond in'),
    course: DUWGRAAT,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)].map((g) => ({ ...g, cliff: 'LR' })), halfN: 2.2, trees: [], snow: [], item: null },   // smalle graat met slingers, geen diepe sneeuw (de brokken leken een muur)
  },
  ijsgrot: {
    railKl: [0x8ff0ff, 0x2fd8ff, 0.7, 0xdffaff], vBlauw: 100, super: 'ijs',
    name: t('IJsgrot'), btn: t('IJsgrot'), sub: t('optakeling, duik en een grot van ijs'), hook: t('rollercoaster-start, de hele race onder het ijs'),
    course: IJSGROT,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 2.8, trees: [], snow: [], item: 150, cave: true },   // smalle zijgang, ook onder het ijs
  },
  vlieg: {
    railKl: [0xfff4d0, 0xffb000, 0.45, 0x4aa8ff], vBlauw: 100, super: 'vleugels', hoog: 1.8,
    name: t('Vliegpiste'), btn: t('Vliegpiste'), sub: t('reuzenschansen, vliegen over het dal'), hook: t('seconden lang vliegen'),
    course: VLIEG,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 3.6, trees: [[84, 2.3], [208, -2.3]], snow: [[16, 42], [232, 280]], item: 146 },
  },
  lawine: {
    railKl: [0xffd21a, 0xffa800, 0.4, 0x3a3f4a], vBlauw: 100, super: 'raket',
    name: t('Lawinevlucht'), btn: t('Lawine'), sub: t('de lawine zit iedereen op de hielen'), hook: t('vluchten voor de lawine'), lawine: true,
    course: LAWINE,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 3.6, trees: [[84, 2.3], [208, -2.3]], snow: [[16, 42], [232, 280]], item: 146 },
  },
};
// Vraagt iemand naar een id dat er niet in staat (d261222schuurmini), dan wordt die piste ter plekke gemaakt uit een gewone (virtueel.js)
export const TRACKS = new Proxy(BASIS, { get(o, k) { if (typeof k !== 'string' || k in o) return o[k]; const v = virtueel(k, o); if (v) o[k] = v; return v || undefined; } });
Object.assign(TRACKS, {
  bob: {
    railKl: [0x37b6ff, 0x0a7dff, 0.4, 0xeaf8ff], vBlauw: 100, super: 'ijs',
    name: t('Bobsleebaan'), btn: t('Bobslee'), sub: t('een ijsgoot met muurhoge bochten'), hook: t('je kan er niet af: puur snelheid en lijn'),
    course: BOB,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)].map((g) => ({ ...g, hw: 3 })), halfN: 2.8, trees: [], snow: [], item: 146, goot: true },   // smalle zijgoot
  },
  nacht: {
    railKl: [0xff4fd8, 0xff1fc0, 1.1, 0x9fd8ff], vBlauw: 100, super: 'bliksem',
    name: t('Nachtpiste'), btn: t('Nacht'), sub: t('in het donker, met koplamp en fakkels'), hook: t('je ziet de bocht pas als je erin zit'), night: true,
    course: NACHT,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 3.6, trees: [[84, 2.3], [208, -2.3]], snow: [[16, 42], [232, 280]], item: 146 },
  },
  dorp: {
    vBlauw: 100, super: 'raket',
    name: t('Dorpsafdaling'), btn: t('Dorp'), sub: t('straatjes, trappen en over de daken'), hook: t('door het dorp, over het plein'),
    course: DORP,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 3.6, trees: [[84, 2.3], [208, -2.3]], snow: [[16, 42], [232, 280]], item: 146 },
  },
  noord: {
    railKl: [0x5dffb0, 0x18f08a, 1.0, 0xc9a8ff], vBlauw: 100, super: 'bliksem',
    name: t('Noorderlicht'), btn: t('Noorderlicht'), sub: t('Lapland: bevroren meren onder het noorderlicht'), hook: t('glij door de bocht op het ijs'), night: true, aurora: true,
    course: NOORD,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 3.6, trees: [[84, 2.3], [208, -2.3]], snow: [[16, 42], [232, 280]], item: 146 },
  },
  japan: {
    railKl: [0xd81e2c, 0xa00010, 0.35, 0xffd76a], vBlauw: 100, super: 'vleugels',
    name: t('Kersenbloesem'), btn: t('Japan'), sub: t('Japan: rode poorten, dorpjes en een roze ochtend'), hook: t('onder de poorten door, over de daken'), mood: 'japan',
    course: JAPAN,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 3.6, trees: [[84, 2.3], [208, -2.3]], snow: [[16, 42], [232, 280]], item: 146 },
  },
  vulkaan: {
    railKl: [0xff7a1a, 0xff3a00, 1.2, 0x2a2224], vBlauw: 100, super: 'vuur',
    name: t('Vulkaan'), btn: t('Vulkaan'), sub: t('lava, ravijnen en een gloeiende lucht'), hook: t('spring over de lava'), mood: 'vulkaan',
    course: VULKAAN,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)].map((g) => ({ ...g, cliff: 'LR' })), halfN: 2.6, trees: [], snow: [], item: null },
  },
  boost: {
    super: 'vuur',
    name: t('Blauwe Boostbaan'), btn: 'Boost', sub: t('drie vallen, kuipen, rails en een kloof'), hook: t('de achtbaan van de berg'), vBlauw: 110,
    course: BOOST,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 3.6, trees: [[84, 2.3], [208, -2.3]], snow: [[16, 42], [232, 280]], item: 146 },
  },
  // de Toverberg (22 dec): kerst, de maan, snoep en spoken
  kerst: {
    railKl: [0xe8202c, 0xc00010, 0.45, 0xffffff], vBlauw: 100, super: 'raket',
    name: t('Kerstnacht'), btn: t('Kerst'), sub: t('lichtjes, zuurstokken en een pakjesregen'), hook: t('naar de grote kerstboom'), mood: 'kerst', night: true,
    course: KERST,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 3.6, trees: [[84, 2.3], [208, -2.3]], snow: [[16, 42], [232, 280]], item: 146 },
  },
  maan: {
    railKl: [0xe9edf5, 0x5fa8ff, 0.5, 0xffb020], vBlauw: 100, super: 'raket', grav: 0.5, hoog: 2.2,
    name: t('Maanpiste'), btn: t('Maan'), sub: t('halve zwaartekracht, dubbele sprongen'), hook: t('je weegt bijna niets'), mood: 'maan',
    course: MAAN,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 3.6, trees: [[84, 2.3], [208, -2.3]], snow: [[16, 42], [232, 280]], item: 146 },
  },
  snoep: {
    railKl: [0xff5fb4, 0xff2f9a, 0.45, 0xfff27a], vBlauw: 100, super: 'vleugels',
    name: t('Snoepberg'), btn: t('Snoep'), sub: t("donuts, lolly's en een chocoladerivier"), hook: t('drie trampolines na elkaar'), mood: 'snoep',
    course: SNOEP,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 3.6, trees: [[84, 2.3], [208, -2.3]], snow: [[16, 42], [232, 280]], item: 146 },
  },
  spook: {
    railKl: [0x8dff5a, 0x4dff20, 1.1, 0x7a4fd0], vBlauw: 100, super: 'bliksem',
    name: t('Spookbos'), btn: t('Spook'), sub: t('spoken, pompoenen en een donker slot'), hook: t('de spoken steken over'), mood: 'spook', night: true,
    course: SPOOK,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 3.6, trees: [[84, 2.3], [208, -2.3]], snow: [[16, 42], [232, 280]], item: 146 },
  },
  muur: {
    railKl: [0x23262e, 0x000000, 0, 0xffc21a], vBlauw: 100, super: 'bliksem',
    name: t('Zwarte Muur'), btn: t('Muur'), sub: t('steile muren en haarspeldbochten'), hook: t('steil: zuinig met je rem'),
    course: MUUR,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 3.6, trees: [[84, 2.3], [208, -2.3]], snow: [[16, 42], [232, 280]], item: 146 },
  },
});
// Sneeuwbalfeest (17 dec, schets): een ronde arena op het dorpsplein, een ring van ±28 m straal waar je blijft rondglijden.
const FEEST = [
  { len: 176, turn: 360, c: 'blue', hw: 9, slope: 0.0, mark: 'start', bank: 0.25, items: [22, 66, 110, 154], ring: true },
  { len: 20, c: 'blue', hw: 9, slope: 0.0, mark: 'finish' },
  { len: 40, c: 'blue', slope: 0 }, ...forkLoop({ slope: 0 }), { len: 30, c: 'blue', slope: 0 },
];
// Sneeuwballenberg (18 dec, Andy over de eerste berg: "Te traag. Te beperkt."). Een echte berg van ±120 m: bovenop een plateau met
// itemblokken (een halve draai), dan een zwarte afdaling aan 40 tot 50% met drie routes: links door een ijstunnel (pad 1), in het
// midden boostplaten en poortjes, rechts een halfpipe in een kombocht. Halverwege komen ze samen op een plein, dan een sprong over het
// dal, een brug met leuningen en een slingerstuk naar beneden. Onderaan het dalplein (halve draai), een turbotapijt van ±4 s en een kanon
// dat je in één schot terug naar de top schiet. De lus sluit vanzelf: lus() rekent de lengte en de helling van de klim uit.
const LUS_TOP = 110;   // de halve draai bovenaan en onderaan (m): straal ±35 m, een kombocht (je komt er aan 100+ km/u in)
function lus(daling, o) {
  const top = { len: LUS_TOP, turn: 180, c: 'blue', hw: 12, slope: 0.05, bank: 0.3, mark: 'top', items: o.topItems, ring: true };
  const bodem = { len: LUS_TOP, turn: 180, c: 'blue', hw: o.bodemHw || 13, slope: 0, bank: 0.35, items: o.bodemItems, ring: true };
  const tapijt = { len: o.tapijt, c: 'blue', hw: o.tapijtHw || 11, slope: o.tapijtSl, lift: o.tapijtV, items: [3], ring: true };
  const uitloop = (n) => ({ len: n, c: 'red', hw: 12, slope: o.uitloopSl, ring: true, zacht: true });   // landing van het kanon in verse sneeuw (remt), licht dalend naar het plateau
  const kanon = (len, sl) => ({ len, c: 'red', hw: 12, slope: sl, lift: 110, air: true, cannon: [1, 0, 13], ring: true });   // lift: zo snel vlieg je (vooruit) in de boog van het kanon
  // De afdaling komt eerst (s = 0 is de top van de afdaling): zo loopt ze, zoals elke piste, naar -z en past de wereld eromheen
  // (dal, bos, bergen) zonder meer. De halve draai bovenaan sluit de lus.
  const ring = (k, u, sl) => [...daling, bodem, tapijt, kanon(k, sl), uitloop(u), top];
  // eerste ronde: hoe ver ligt het einde van het tapijt nog van de top (terug, naar +z), en hoe hoog
  const p0 = build([...daling, bodem, tapijt], { x: 0, y: 0, z: 0, th: 0 }).path, i = p0.n - 1;
  const rest = Math.round(-p0.z[i] / DS) * DS, k = Math.round(rest * o.kanonDeel / DS) * DS, u = rest - k;
  let sl = (p0.y[i] - u * o.uitloopSl - LUS_TOP * 0.05) / k;   // hoogte terug te winnen over de klim van het kanon (y is negatief: sl < 0 = bergop)
  for (let n = 0; n < 3; n++) {   // de helling wordt afgevlakt in build(): bijsturen tot de lus ook in de hoogte sluit
    const p = build(ring(k, u, sl), { x: 0, y: 0, z: 0, th: 0 }).path; sl += p.y[p.n - 1] / k;
  }
  if (o.weg) return [...ring(k, u, sl), { len: 20, c: 'blue', hw: 10, slope: 0, mark: 'finish', air: true }, { len: 60, c: 'blue', slope: 0.9, air: true }, ...forkLoop({ slope: 0.9, air: true }), { len: 100, c: 'blue', slope: 0.45, air: true }];   // geen shortcut: de vork ligt diep onder de grond (SC.weg)
  return [...ring(k, u, sl), { len: 20, c: 'blue', hw: 10, slope: 0, mark: 'finish', air: true }, { len: 400, c: 'blue', slope: 0.45, air: true }];   // de uitrijweg (niemand rijdt hem, niet getekend) daalt het dal in: daar legt de wereld haar dal
}
const BERG = lus([
  { len: 40, c: 'red', hw: 13, slope: 0.15, ring: true },
  { len: 24, c: 'red', hw: 14, slope: 0.3, ring: true },
  { len: 24, c: 'black', hw: 14, slope: 0.42, ring: true, pads: [[8, 4]] },
  // drie routes: links de tunnel (pad 1), midden boostplaten en poortjes, rechts een halfpipe. De bochten zijn kombochten (aan 115 km/u
  // duwt een gewone bocht je in de wand) en heffen elkaar zijdelings op: de lus sluit.
  { len: 40, turn: 30, c: 'black', hw: 14, slope: 0.45, ring: true, bank: 0.3, pads: [[20, -3]], mark: 'forkA' },
  { len: 40, turn: -30, c: 'black', hw: 14, slope: 0.45, ring: true, bank: 0.3, gates: [[22, -3]] },
  { len: 60, c: 'black', hw: 14, slope: 0.47, ring: true, zone: 'pipe', lane: [8.5, 4.5], pads: [[14, -4]], gates: [[38, -3]] },
  { len: 40, turn: -30, c: 'black', hw: 14, slope: 0.45, ring: true, bank: 0.3, pads: [[20, -3]] },
  { len: 40, turn: 30, c: 'black', hw: 14, slope: 0.45, ring: true, bank: 0.3, gates: [[18, -3]] },
  { len: 30, c: 'red', hw: 16, slope: 0.1, ring: true, mark: 'forkB', items: [16] },   // het plein halverwege: hier komen de drie routes samen
  { len: 36, c: 'black', hw: 12, slope: 0.45, ring: true, jump: 22, gap: 14 },       // sprong over het dal
  { len: 36, c: 'black', hw: 9, slope: 0.42, ring: true, bridge: true },             // brug met leuningen
  { len: 30, c: 'red', hw: 12, slope: 0.3, ring: true, pads: [[10, 3]] },
], { topItems: [20, 55, 90], bodemItems: [40, 80], tapijt: 66, tapijtSl: -0.3, tapijtV: 60, kanonDeel: 0.55, uitloopSl: 0.25 });
// Sneeuwpoppenwand (18 dec, ontwerpcheck game-developer-thread): één brede, steile bergwand (48 m breed, 45%) met bosgangen: rijen bomen
// delen de wand in drie en later vier gangen, met daartussen een open stuk om van gang te wisselen. In elke gang staan sneeuwpoppen als
// kegels (drie dicht bij elkaar = een reeks). Onderaan een dorpsplein met de reuzensneeuwpop (alleen met boost kapot), dan om het dorp
// heen, het turbotapijt en het kanon terug naar de top. Overdag, met lichte sneeuwval.
const rij = (len, ds, step = 5) => ds.flatMap((d) => Array.from({ length: Math.floor((len - 8) / step) + 1 }, (_, i) => [4 + i * step, d]));
const kegels = (o, d) => [[o, d], [o + 3.5, d - 1.7], [o + 3.5, d + 1.7]];   // drie sneeuwpoppen in een driehoek: rijd erdoor voor een reeks
const WAND = lus([
  { len: 30, c: 'red', hw: 16, slope: 0.25, ring: true, pins: [[16, -6], [16, 6]] },
  { len: 30, c: 'black', hw: 24, slope: 0.4, ring: true, pins: [[18, -16], [18, 0], [18, 16]] },
  { len: 84, c: 'black', hw: 24, slope: 0.45, ring: true, zone: 'bos', div: [-8, 8], trees: rij(84, [-8, 8]), pins: [...kegels(14, -16), ...kegels(14, 0), ...kegels(14, 16), [52, -18], [56, -14], [52, 2], [60, 16]] },
  { len: 34, c: 'black', hw: 24, slope: 0.42, ring: true, pads: [[12, -12], [12, 12]], pins: [[22, -4], [22, 4], [26, 0]] },
  { len: 84, c: 'black', hw: 24, slope: 0.45, ring: true, zone: 'bos', div: [-12, 0, 12], trees: rij(84, [-12, 0, 12]), pins: [...kegels(16, -18), ...kegels(16, -6), ...kegels(16, 6), ...kegels(16, 18), [58, -6], [62, 18]] },
  { len: 40, c: 'red', hw: 22, slope: 0.25, ring: true, pins: [[10, -12], [10, 12], [24, -6], [24, 6]] },
  { len: 56, c: 'blue', hw: 16, slope: 0.02, ring: true, reus: 26, pads: [[10, 0, 5]] },   // het dorpsplein met de reuzensneeuwpop, en recht ervoor een brede boostbalk
], { topItems: [20, 55, 90], bodemItems: [40, 80], bodemHw: 16, tapijt: 66, tapijtSl: -0.3, tapijtV: 60, tapijtHw: 15, kanonDeel: 0.55, uitloopSl: 0.25, weg: true });
// Kroonvallei (18 dec, ontwerpcheck game-developer-thread): een diepe kom met een ijspaleis op de bodem en vier graten rondom. Je duikt van
// een graat naar de bodem, draait om het paleis en een turbotapijt brengt je de volgende graat op: vier bladen van een klaver. Elk blad
// draait 90° (halve draai rechts op de graat, kwart draai links om het paleis): na vier bladen sluit de lus vanzelf. klaver() past de helling van de
// duik aan zodat ook de hoogte sluit. Wat een blad anders maakt (schans, buckels, halfpipe, poortjes) verandert de vorm niet.
function klaver(bladen, o) {
  const blad = (b, sl) => [
    { len: o.tapijt, c: 'blue', hw: 12.5, slope: o.tapijtSl, lift: 60, items: [3], ring: true },   // even breed als het plein ervoor: wie aan de rand rijdt, botst niet tegen de hoek
    { len: 14, c: 'blue', hw: 12.5, slope: 0, ring: true, items: [8] },
    { len: o.graat, turn: 180, c: 'blue', hw: 12, slope: 0.03, bank: 0.3, ring: true },
    { len: 20, c: 'red', hw: 12, slope: 0.25, ring: true },
    { len: o.duik, c: 'black', hw: 12, slope: sl, ring: true, ...b },
    { len: o.bodem, turn: -90, c: 'blue', hw: 13, slope: 0.02, bank: 0.35, ring: true },
    { len: o.plein, c: 'blue', hw: 13, slope: 0, ring: true, items: [o.plein / 2] },   // langs het paleis, naar het volgende tapijt
  ];
  let sl = 0.5;
  for (let n = 0; n < 4; n++) {   // de duik zo steil dat elk blad even hoog eindigt als het begon (build() vlakt de hellingen af)
    const p = build(bladen.flatMap((b) => blad(b, sl)), { x: 0, y: 0, z: 0, th: 0 }).path; sl += p.y[p.n - 1] / (4 * o.duik);
  }
  const ring = bladen.flatMap((b) => blad(b, sl)); ring[0].mark = 'start';
  // geen shortcut in de kom: de vork ligt op de uitrijweg, diep onder de grond en zonder piste (lucht; zie SC.weg in buildWorld)
  return [...ring, { len: 20, c: 'blue', hw: 10, slope: 0, mark: 'finish', air: true }, { len: 60, c: 'blue', slope: 0.9, air: true }, ...forkLoop({ slope: 0.9, air: true }), { len: 100, c: 'blue', slope: 0.45, air: true }];
}
const KROON = klaver([
  { pads: [[20, 0]], jump: 46, jumpD: 0 },                                         // graat 1: boost en een schans
  { gates: [[14, -3], [30, 3], [46, -3]], pads: [[56, 4]] },                       // graat 2: slalompoortjes
  { zone: 'moguls', pads: [[10, -4]] },                                            // graat 3: buckels
  { zone: 'pipe', lane: [0, 7], pads: [[50, 0]] },                                 // graat 4: halfpipe over de hele breedte
], { tapijt: 64, tapijtSl: -0.62, graat: 56, duik: 70, bodem: 52, plein: 60 });

// Massastart (17 dec): de Blauwe Boostbaan met een startweide ervoor. 30 sleeën naast elkaar op een weide van ±56 m breed, die na ±160 m
// trechtert naar de gewone piste: dat gedrang in de trechter is de lol (ontwerpcheck van de game-developer-thread).
const MASSA = [
  { len: 70, c: 'blue', hw: 28, slope: 0.1, mark: 'start' },
  { len: 90, c: 'blue', hw: 28, slope: 0.14, items: [60] },
  { len: 30, c: 'blue', hw: 22 }, { len: 30, c: 'blue', hw: 15 }, { len: 30, c: 'blue', hw: 10 },
  ...BOOST.slice(1),
];
Object.assign(TRACKS, {
  massa: {
    super: 'vuur',
    name: t('Massastart'), btn: t('Massa'), sub: t('30 sleeën tegelijk de Blauwe Boostbaan af'), hook: t('30 sleeën, één trechter'),
    course: MASSA, massa: true,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 3.6, trees: [[84, 2.3], [208, -2.3]], snow: [[16, 42], [232, 280]], item: 146 },
  },
  feest: {
    name: t('Sneeuwbalfeest'), btn: t('Feest'), sub: t('één arena, twee minuten, gooien maar'), hook: t('gooi de meeste sneeuwballen raak'),
    course: FEEST, arena: true,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 3.6, trees: [], snow: [], item: null },
  },
  // Koning van de heuvel en Sneeuwpoppenjacht (17 dec, Andy: "Die zijn OK."): dezelfde ring, ander spel (src/feest.js)
  koning: {
    name: t('Koning van de heuvel'), btn: t('Koning'), sub: t('blijf in de gouden zone'), hook: t('rem en blijf in de zone'),
    course: FEEST, arena: true, spel: 'koning', uit: true,   // uit (18 dec): vervangen door Wie heeft de kroon? (Kroonvallei); met ?p=koning speel je hem nog
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 3.6, trees: [], snow: [], item: null },
  },
  jacht: {
    name: t('Sneeuwpoppenjacht'), btn: t('Jacht'), sub: t('rijd door de sneeuwpoppen of gooi ze om'), hook: t('goud is 3 punten'),
    course: FEEST, arena: true, spel: 'jacht', uit: true,   // uit (18 dec): vervangen door Sneeuwpoppen-bowling (Sneeuwpoppenwand)
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 3.6, trees: [], snow: [], item: null },
  },
  ballon: {
    name: t('Ballonnengevecht'), btn: t('Ballon'), sub: t('drie ballonnen, één berg, drie minuten'), hook: t('knal ballonnen, steel er van achteren'),
    course: BERG, arena: true, spel: 'ballon', berg: true,
    short: { mid: [{ len: 30, turn: -20, c: 'black' }, { len: 60, turn: 40, c: 'black' }, { len: 30, turn: -20, c: 'black' }], halfN: 4.2, trees: [], snow: [], item: null, cave: true },   // de linkerroute: een ijstunnel
  },
  bowling: {
    name: t('Sneeuwpoppen-bowling'), btn: t('Bowling'), sub: t('één wand, drie minuten, gooi ze om'), hook: t('rij zo veel mogelijk sneeuwpoppen om'),
    course: WAND, arena: true, spel: 'bowling', berg: true,
    short: { mid: [{ len: 30, c: 'black' }], halfN: 3.6, trees: [], snow: [], item: null, weg: true },
  },
  kroon: {
    name: t('Wie heeft de kroon?'), btn: t('Kroon'), sub: t('één kroon, vier graten, drie minuten'), hook: t('pak de kroon en hou hem vast'),
    course: KROON, arena: true, spel: 'kroon', berg: true, kom: true, night: true,
    short: { mid: [{ len: 30, c: 'black' }], halfN: 3.6, trees: [], snow: [], item: null, weg: true },   // weg: geen shortcut (hij ligt onder de grond en telt als lucht)
  },
  vrij: {
    name: t('Free ride'), btn: t('Free ride'), sub: t('snelle poederkom vol sprongen en halfpipes'), hook: t("tricks, combo's en een medaille"), free: true,
    course: VRIJ,
    short: { mid: [...wig(-1), { len: 20, c: 'black' }, ...wig(1)], halfN: 3.6, trees: [], snow: [], item: null },
  },
});
Object.assign(TRACKS, boerPistes(), woestijnPistes(), kermisPistes(), nieuwePistes(), dinoPistes(), ruimtePistes(), ronde1(), ronde2(), ronde2b(), ronde3(), ronde3b(), ronde4(), ronde4b(), baasPistes());   // de werelden van 22 dec: elk in een eigen bestand; de baaspistes staan in geen enkele lijst (baas.js)
export const TRACK_IDS = Object.keys(TRACKS).filter((k) => !TRACKS[k].bouw && !TRACKS[k].uit && !TRACKS[k].baas);   // een arena in aanbouw (bouw) of vervangen (uit) staat niet in het menu (wel met ?p=)

// alle dingen van één soort, in de volgorde van de baan (of null): de regels van kick13.js zoeken er de volgende in
const soortenOp = (l, soort) => { const uit = l.filter((o) => o.dier.soort === soort).sort((a, b) => a.s - b.s); return uit.length ? uit : null; };
const GRIJPT = new Set(['liaan', 'arend', 'wiek', 'web']);
export function buildWorld(id = 'flachau') {
  const TR = TRACKS[id] || TRACKS.flachau, SC = TR.short;
  const { path: main, marks, jumps, trees, dieren, items, pads, gates, signs, stars, zones, gaps, cannons, bullies, caves, lifts, chutes, dorp, stairs, overpasses, airs, softs, pins, reus, vallen, rails, hopen, schijn, planken, vlot, zeeen, stroom, rug, zuig, portalen, span, ruk, band, poorten, heggen, hoepels, lichtbanen, boem, slalom, wensen, welpen, thuis, rotjes, tollen } = build(TR.course, { x: 0, y: 0, z: 0, th: 0 });
  const sA = marks.forkA, sB = marks.forkB, iA = sA / DS, iB = sB / DS;
  if (TR.berg) {   // de lus sluit op een paar decimeter na (alles ligt op een raster van 2 m): die rest verdwijnt over de uitloop (of het laatste plein)
    const ring = TR.course.filter((g) => g.ring), iL = ring.reduce((a, g) => a + Math.round(g.len / DS), 0), i0 = softs.length ? Math.round(softs[softs.length - 1].s0 / DS) : iL - Math.round(ring[ring.length - 1].len / DS);
    const ex = main.x[0] - main.x[iL], ez = main.z[0] - main.z[iL], ey = main.y[0] - main.y[iL];
    for (let i = i0 + 1; i < main.n; i++) { const f = Math.min(1, (i - i0) / (iL - i0)); main.x[i] += ex * f; main.z[i] += ez * f; main.y[i] += ey * f; }
  }

  // Linkerrand van de hoofdpiste rond de splitsing (trechter open, daarna smal langs het eiland)
  const baseL = Float32Array.from(main.wl, (v) => -v);
  const leftW = (s, i) => {
    const b = baseL[i];
    if (s < sA - FUNNEL) return b;
    if (s < sA) return lerp(b, MOUTH, ss((s - (sA - FUNNEL)) / FUNNEL));
    if (s < sA + EASE) return lerp(SPLIT, b, ss((s - sA) / EASE));
    if (s < sB - EASE) return b;
    if (s < sB) return lerp(b, SPLIT, ss((s - (sB - EASE)) / EASE));
    if (s < sB + FUNNEL) return lerp(MOUTH, b, ss((s - sB) / FUNNEL));
    return b;
  };
  for (let i = 0; i < main.n; i++) {
    main.wl[i] = -leftW(i * DS, i);
    main.wlP[i] = -leftW(i * DS - 1e-3, i);
  }

  // Shortcut: start en einde liggen links naast de hoofdpiste, daartussen twee slingers
  const dB0 = -(MOUTH + SPLIT + RIDGE) / 2, half0 = (MOUTH - SPLIT - RIDGE) / 2, halfN = SC.halfN;
  const A = {}, B = {};
  main.at(sA, A); main.at(sB, B);
  const P0 = { x: A.x + Math.cos(A.th) * dB0, z: A.z + Math.sin(A.th) * dB0 };
  const P1 = { x: B.x + Math.cos(B.th) * dB0, z: B.z + Math.sin(B.th) * dB0 };
  const chord = Math.hypot(P1.x - P0.x, P1.z - P0.z);
  const mid = SC.mid;
  const probe = build(mid, { x: 0, y: 0, z: 0, th: 0 }).path;
  const fwd = -probe.z[probe.n - 1];
  const pad = Math.max(24, Math.round((chord - fwd) / 2 / DS) * DS);
  const sh = build([{ len: pad, c: 'black' }, ...mid, { len: pad, c: 'black' }], { x: P0.x, y: A.y, z: P0.z, th: A.th }).path;
  // restfout wegwerken zodat het einde exact aansluit; hoogte lineair tussen begin en einde
  const ex = P1.x - sh.x[sh.n - 1], ez = P1.z - sh.z[sh.n - 1];
  for (let i = 0; i < sh.n; i++) {
    const t = i / (sh.n - 1);
    sh.x[i] += ex * t; sh.z[i] += ez * t;
    sh.y[i] = lerp(A.y, B.y, t); sh.sl[i] = (A.y - B.y) / sh.len;
    const s = i * DS;
    const h = s < EASE ? lerp(half0, halfN, ss(s / EASE)) : s > sh.len - EASE ? lerp(halfN, half0, ss((s - (sh.len - EASE)) / EASE)) : halfN;
    sh.wl[i] = sh.wlP[i] = -h; sh.wr[i] = sh.wrP[i] = h;
  }

  // De shortcut is een zwarte piste, geen hindernisbaan (kids, 30 nov: de zes bomen waren te moeilijk): nog twee bomen,
  // elk aan de binnenkant van een van de twee grote bochten. De bocht duwt je naar buiten, dus van de boom weg.
  const obstacles = trees.map((o) => ({ path: 0, s: o.s, d: o.d, r: 0.7 }));
  // pistenbully: een hindernis die heen en weer de piste oversteekt (de spelcode zet elke stap zijn plek)
  for (const b of bullies) obstacles.push({ path: 0, s: b.s, d: 0, r: 1.7, mover: { amp: b.amp, period: b.period, phase: b.phase } });
  for (const o of dieren) obstacles.push(o);   // koeien, schapen, tractoren, ... (dieren.js)
  for (const [s, d] of SC.trees) obstacles.push({ path: 1, s, d, r: 0.7 });
  // de geheime weg achter een muur van ijs (geheim.js): op elke gewone racepiste één
  const geheim = TR.free || TR.arena || TR.massa || TR.baas ? null : geheimeWeg(main, { pads, gaps, jumps, zones, vallen, chutes, caves, rails, dieren, dorp: [...dorp, ...rug], lifts, airs, sA, sB, van: 260, tot: marks.finish - 60, hw: (s) => { main.at(s, A); return A.wr; } });
  if (geheim) { obstacles.push(geheim.muur); rails.push(geheim.rail); rails.sort((a, b) => a.s0 - b.s0); }
  const mouth = {}; sh.at(8, mouth);
  // free ride: de kom vullen met sparren, sneeuwlippen, sterren en een paar boostplaten. Vast patroon (zelfde wereld voor iedereen, ook online).
  const lips = [], free = !!TR.free;
  if (free) {
    let seed = 20261217; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, F = {};
    const end = marks.finish - 60, pipes = zones.filter((z) => z.kind === 'pipe');
    const inPipe = (s, m = 0) => pipes.some((z) => s > z.s0 - m && s < z.s1 + m);
    const bosC = (b, s) => { main.at(s, F); return b[2] * (Math.min(F.wr, -F.wl) - 17) + Math.sin((s - b[0]) / 22) * 4; };   // midden van de boslijn
    const inBos = (s, d, m) => VRIJ_BOS.some((b) => s > b[0] - 8 && s < b[0] + b[1] + 8 && Math.abs(d - bosC(b, s)) < m);
    // losse sparren: minder dan vroeger (je rijdt nu veel sneller), niet in een halfpipe en niet in de boslijn
    for (let s = 150; s < end; s += 26 + rnd() * 30) {
      main.at(s, F); const d = (rnd() * 2 - 1) * (F.wr - 6), n = rnd() < 0.3 ? 2 : 1;
      if (inPipe(s, 10)) continue;
      for (let k = 0; k < n; k++) { const dd = clamp(d + k * (rnd() < 0.5 ? -4 : 4), F.wl + 4, F.wr - 4); if (!inBos(s, dd, 11)) obstacles.push({ path: 0, s: s + k * (3 + rnd() * 3), d: dd, r: 0.7 }); }
    }
    // de boslijn: twee rijen sparren, om de 9 tot 12 m, een gang van 13 m breed die slingert (smaller: de camera zat in de takken)
    for (const b of VRIJ_BOS) for (let s = b[0]; s < b[0] + b[1]; s += 9 + rnd() * 3) { const c = bosC(b, s); for (const o of [-6.5, 6.5]) obstacles.push({ path: 0, s: s + rnd() * 2, d: c + o + (rnd() - 0.5) * 0.8, r: 0.7 }); }
    // sneeuwruggen: breed (je mist ze niet), om de 150 tot 210 m = elke 5 tot 8 s een sprong. Om de drie een dropje: lang oplopen, hoog, steil af.
    for (let s = 200, k = 0; s < end - 40; s += 150 + rnd() * 60, k++) {
      const pz = pipes.find((z) => s > z.s0 - 25 && s < z.s1 + 25);
      if (pz) {   // in een halfpipe: één rug in het midden, tussen de wanden
        const sm = (pz.s0 + pz.s1) / 2; main.at(sm, F); const half = (F.wr - F.wl) / 2;
        lips.push({ s: Math.round(sm / DS) * DS, d: (F.wr + F.wl) / 2, ls: 12, ld: half - PIPE.w - 1, h: 1.8, drop: false });
        s = sm + 150 - 150 + rnd() * 20; continue;
      }
      main.at(s, F); let half = (F.wr - F.wl) / 2, mid = (F.wr + F.wl) / 2; const drop = k % 3 === 2;
      const bos = VRIJ_BOS.find((b) => s > b[0] - 30 && s < b[0] + b[1] + 15);
      if (bos) { mid -= bos[2] * half * 0.4; half *= 0.5; }   // naast de boslijn: een smallere rug aan de andere kant
      lips.push({ s: Math.round(s / DS) * DS, d: mid + (rnd() * 2 - 1) * half * 0.15, ls: drop ? 20 : 10 + Math.round(rnd() * 2) * 2, ld: half * (0.7 + rnd() * 0.15), h: drop ? 2.1 + rnd() * 0.4 : 1.5 + rnd() * 0.5, drop });
    }
    // sterren: slierten van 9 die slingeren; elke derde sliert loopt over een sneeuwrug, en door elke boslijn loopt er een
    let k = 0;
    for (let s = 110; s < end - 60; s += 70 + rnd() * 45, k++) {
      main.at(s, F); const lip = k % 3 === 2 && lips.find((l) => l.s > s && l.s < s + 140), amp = 3 + rnd() * 4, d0 = lip ? lip.d : (rnd() * 2 - 1) * (F.wr - 14), s0 = lip ? lip.s - 40 : s, ph = rnd() * 6.28;
      if (VRIJ_BOS.some((b) => s0 + 60 > b[0] && s0 < b[0] + b[1])) continue;
      for (let i = 0; i < 9; i++) stars.push({ s: s0 + i * 7, d: lip ? d0 : clamp(d0 + Math.sin(ph + i * 0.3) * amp, F.wl + 5, F.wr - 5), line: k, up: lip ? 2.6 * Math.max(0, 1 - Math.abs(i - 6.6) / 2.6) : 0 });   // boven een rug hangen de sterren in de boog van je sprong
    }
    for (const b of VRIJ_BOS) { k++; for (let i = 0; i < 12; i++) { const s = b[0] + 10 + i * (b[1] - 20) / 11; stars.push({ s, d: bosC(b, s), line: k, up: 0 }); } }
    for (let s = 420; s < end; s += 450 + rnd() * 150) { if (inPipe(s, 10)) continue; main.at(s, F); pads.push({ s, d: (rnd() * 2 - 1) * (F.wr - 14) }); }
    // vijf kristallen, verstopt langs de bosrand: om te ontdekken (nr = welk kristal van de kom het is, kristal.js)
    VRIJ_GROOT.forEach(([s, side], nr) => { main.at(s, F); stars.push({ s, d: side < 0 ? F.wl + 7 : F.wr - 7, line: 900 + stars.length, up: 0.5, big: true, nr }); });
    // geen boom op een rug, een ster of een plaat, en geen boom vlak na een rug (daar land je)
    const near = (o, q, ds, dd) => q.s - o.s < ds[1] && q.s - o.s > ds[0] && Math.abs(o.d - q.d) < dd;
    for (let i = obstacles.length - 1; i >= 0; i--) { const o = obstacles[i]; if (lips.some((l) => near(l, o, [-10, 55], l.ld + 2)) || stars.some((q) => near(q, o, [-6, 6], 3.2)) || pads.some((q) => near(q, o, [-10, 16], 5.5))) obstacles.splice(i, 1); }
  }

  const railsW = rails.map((z) => ({ path: 0, ...z, sterren: z.soort === 'liaan' || z.soort === 'ufo' || z.soort === 'arend' || z.soort === 'wiek' || z.soort === 'web' ? [] : railSterren(z), ringen: z.soort === 'arend' ? arendRingen(z) : null }));
  const WR = {
    main, short: sh, paths: [main, sh],
    sA, sB, iA, iB, dB0, dSplit: -(SPLIT + RIDGE / 2),
    jumps: jumps.map((j) => (j.big ? { path: 0, s: j.s, d: 0, hw: 99, len: 16, h: 3, gap: j.gap, up: 14 } : { path: 0, s: j.s, d: j.d, hw: j.gap ? 99 : 3.6, len: 7, h: 1.1, gap: j.gap })),   // een schans voor een ravijn is zo breed als de piste
    gaps: gaps.map((g) => ({ path: 0, s0: g.s0, s1: g.s1 })),
    tunnels: zones.filter((z) => z.kind === 'tunnel').map((z) => ({ path: 0, s0: z.s0, s1: z.s1, huid: z.uit ? huidVan(z.uit) : null }))
      .concat(caves.map((c) => ({ path: 0, s0: c.s0 + 4, s1: c.s1 - 4, cave: true })))
      .concat(SC.cave ? [{ path: 1, s0: 0, s1: sh.len, cave: true }] : [])
      .concat(chutes.map((c) => ({ path: 0, s0: c.s0, s1: c.s1, chute: true })))
      .concat(SC.goot ? [{ path: 1, s0: 0, s1: sh.len, chute: true }] : []),   // bobsleegoot: ijswanden zonder dak, tegen de wand botsen is geen crash   // grot = een lange ijskoker: tegen de wand rijden is geen crash
    get buizen() { return this.tunnels.filter((q) => !q.huid); },   // de tunnels van het landschap zelf, zonder die van de gast (pistemaker.js): enkel daar staat zijn eigen bouwwerk omheen
    lifts: lifts.map((l) => ({ path: 0, s0: l.s0, s1: l.s1, v: l.v })), airs: airs.map((l) => ({ path: 0, s0: l.s0, s1: l.s1 })).concat(SC.weg ? [{ path: 1, s0: -20, s1: 1e5 }] : []), softs: softs.map((l) => ({ path: 0, s0: l.s0, s1: l.s1 })),
    moguls: zones.filter((z) => z.kind === 'moguls').map((z) => mogulZone(main, z.s0, z.s1)),
    // achtbaan (22 dec): vallen (de zwaartekracht sleurt je mee), rails, en een eigen snelheid op blauw
    vallen: vallen.map((z) => ({ path: 0, s0: z.s0, s1: z.s1 })), rails: railsW, trek: dieren.filter((o) => o.dier.soort === 'tractor'), hopen: hopen.map((z) => ({ path: 0, ...z })), vBlauw: TR.vBlauw || 0, railKl: TR.railKl || null,
    stairs: stairs.map((z) => ({ path: 0, s0: z.s0, s1: z.s1, step: 1.2 })),
    village: dorp.map((z) => ({ path: 0, s0: z.s0, s1: z.s1 })), overpasses: overpasses.map((o) => ({ path: 0, s: o.s })),
    geheim: geheim ? geheim.muur : null, mood: TR.mood || null, wereld: wereldVan(TR.mood, TR.decor || TR.beeld || id), licht: TR.licht || 'dag', jager: TR.jager || null, jagerMaat: TR.jagerMaat || 0, mais: zones.filter((z) => z.kind === 'mais'), grav: TR.grav || 1, hoog: TR.hoog || 1,   // grav: op de maan weeg je de helft; hoog: zoveel hoger en verder mag je hier vliegen (vlucht.js)
    torii: zones.filter((z) => z.kind === 'torii').map((z) => z.s0), lava: zones.filter((z) => z.kind === 'lava').map((z) => ({ s0: z.s0 - 2, s1: z.s1 + 2 })),
    aurora: !!TR.aurora, ijs: zones.filter((z) => z.kind === 'ijs').map((z) => ({ s0: z.s0 - 2, s1: z.s1 + 2 })),   // bevroren meren: weinig grip
    // eigen kicks (stunts.js): duinvelden en water als aaneengesloten stukken, schijnbruggen, een houten brug die achter je instort, en een zandstorm
    duinen: aaneen(zones, 'duin'), water: aaneen(zones, 'water'), zand: aaneen(zones, 'zandstorm'), hal: aaneen(zones, 'hal'), schijn, planken, vlot, zeeen, wind: aaneen(zones, 'wind'), stroom, rug, rugS: TR.rug || null, zuig, portalen, zweef: aaneen(zones, 'zweef'), duister: aaneen(zones, 'duister'), ufos: railsW.some((q) => q.soort === 'ufo') ? railsW.filter((q) => q.soort === 'ufo') : null, lianen: railsW.some((q) => q.soort === 'liaan') ? railsW.filter((q) => q.soort === 'liaan') : null,
    arenden: railsW.some((q) => q.soort === 'arend') ? railsW.filter((q) => q.soort === 'arend') : null, grijp: railsW.some((q) => GRIJPT.has(q.soort)) ? railsW.filter((q) => GRIJPT.has(q.soort)) : null, span, ruk, banden: band, poorten, heggen, lopers: stroom.filter((z) => z.tapijt), hoepels, lichtbanen, boem: boem.length ? boem[0] : null, slalom: slalom.length ? slalom : null, wensen: wensen.length ? wensen : null, welpen: welpen.length ? welpen : null, thuis, wieken: railsW.some((q) => q.soort === 'wiek') ? railsW.filter((q) => q.soort === 'wiek') : null, webben: railsW.some((q) => q.soort === 'web') ? railsW.filter((q) => q.soort === 'web') : null, rotjes: rotjes.length ? rotjes : null, tollen: tollen.length ? tollen : null, dansen: stroom.some((z) => z.dans) ? stroom.filter((z) => z.dans) : null, tnt: soortenOp(dieren, 'tnt'), korrels: soortenOp(dieren, 'korrel'),   // grijp: wat je over de hele breedte vastgrijpt, ook in de lucht
    night: !!TR.night, free, lips, pipes: zones.filter((z) => z.kind === 'pipe').map((z) => ({ s0: z.s0, s1: z.s1, lane: z.lane })), rel: free || !!TR.berg,   // rel: de piste heeft eigen vormen (reliefH): free ride en de ballonnenberg
    massa: !!TR.massa, laatst: !!TR.laatst, exp: TR.exp || null,   // exp: een rit van een expeditie (expeditie.js)
   
    spel: TR.spel || null,   // feestspel in de ring: null = sneeuwbalfeest, 'koning' of 'jacht'
    arena: TR.arena ? (TR.berg ? (() => {   // ballonnenberg: de ring is een lus over de berg; midden en straal = van alle punten van de lus
      const L = TR.course.filter((g) => g.ring).reduce((a, g) => a + Math.round(g.len / DS) * DS, 0), A = {}; let x = 0, z = 0, n = 0, R = 0;
      for (let s = 0; s < L; s += 4) { main.at(s, A); x += A.x; z += A.z; n++; } x /= n; z /= n;
      for (let s = 0; s < L; s += 4) { main.at(s, A); R = Math.max(R, Math.hypot(A.x - x, A.z - z)); }
      return { L, R, hw: 10, x, z, berg: true, lus: true, top: marks.top ?? 0, topLen: LUS_TOP };   // top: waar het plateau bovenaan begint (daar start iedereen)
    })() : (() => { const L = FEEST[0].len, R = L / (2 * Math.PI), A = {}; main.at(0, A); return { L, R, hw: FEEST[0].hw, x: A.x + Math.cos(A.th) * R, z: A.z + Math.sin(A.th) * R }; })()) : null,
    stars: stars.map((q) => ({ path: 0, s: q.s, d: q.d, line: q.line || 0, up: q.up || 0, big: !!q.big, nr: q.nr })),
    chalets: free ? [...VRIJ_CHALETS.map(([s, side, off, size]) => ({ s, side, off, size })), { s: marks.finish - 60, side: -1, off: 19, size: 4.6, vast: true }] : [],   // free ride: twee chalets naast de kom en die aan de finish (view3d zet ze neer, vrij.js maakt er een ontdekdoel van)
    avalanches: !TR.overal && TR.lawine ? avZones(zones).map((z, i, l) => ({ ...z, k: [1.05, 1.2, 1.5][i] || 1, groot: [1, 1.1, 1.35][i] || 1, nr: i, slot: i === l.length - 1 })) : !TR.overal && TR.jachten ? avZones(zones).map((z) => ({ ...z, k: TR.jachtK || 1 })) : [TR.overal ? { path: 0, s0: 260, s1: marks.finish - 60, all: true, v: 75 } : avZone(zones, TR.jager)].filter(Boolean).map((z) => (TR.jachtK ? { ...z, k: TR.jachtK } : z)),   // jachtK: hoe hard de achtervolger aanzet (1 = gewoon)
    regel: TR.regel || null, spiegel: !!TR.spiegel, schaal: TR.schaal || 1, alleen: TR.alleen || null, beeld: TR.beeld || id, baas: TR.baas || null,   // baas: het gevecht met de baas van deze berg (baas.js)
    cannons: cannons.map((c) => ({ path: 0, s: c.s, d: c.d, hw: c.hw, s1: c.s1, soort: c.soort })),
    pins, reus: reus[0] || null,   // sneeuwpoppen-bowling: de vaste plekken van de sneeuwpoppen en de reuzensneeuwpop op het dorpsplein
    lanes: zones.filter((z) => z.kind === 'bos').map((z) => ({ s0: z.s0, s1: z.s1, div: z.div })),   // bosgangen: rijen bomen die de wand in gangen delen   // s1: een kanon dat je tot over een klim schiet (Sneeuwballenberg): de sim rekent de boog uit
    obstacles,
    // boostplaat: eroverheen rijden geeft boost. De laatste ligt in de mond van de shortcut, vlak voor de diepe sneeuw, over de volle breedte: je kan ze niet missen.
    pads: pads.map((p) => ({ path: 0, s: p.s, d: p.d, hw: p.hw || (free ? 3 : 1.7), len: free ? 8 : 6, soort: p.soort, vel: p.vel })).concat(TR.super ? [{ path: 1, s: SC.snow.length === 2 ? SC.snow[1][0] - 9 : 160, d: SC.snow.length === 2 ? 1.1 : 0, hw: 1.5, len: 6, soort: TR.super }] : []).concat([{ path: 1, s: 8, d: 0, hw: (mouth.wr - mouth.wl) / 2 - 0.15, len: 5 }]),
    // poortje: ertussendoor rijden geeft een beetje boost
    gates: gates.map((g) => ({ path: 0, s: g.s, d: g.d, hw: 1.6 })),
    // diepe sneeuw (de shortcut is een ongeprepareerde zwarte piste): zonder boost zak je naar T.snowV. Door het eerste veld draagt de boostplaat je;
    // het tweede, op het eind, kost tijd. Dat veld houdt de winst van een goede rit op hoogstens ±2 s (Andy, 30 nov); zonder zou het 4 s zijn.
    snow: SC.snow.map(([s0, s1]) => ({ path: 1, s0, s1 })),
    // waarschuwingsbord vóór een blinde rand met een hindernis erachter
    signs: signs.map((g) => ({ path: 0, s: g.s, d: g.d, text: g.text })),
    // 22 dec: de helft van de rijen in een gewone race (van ±14 naar ±7 items): minder toeval. De eerste rij blijft, daarna om de andere.
    itemRows: (free || TR.arena || TR.massa || TR.baas ? items : items.slice().sort((a, b) => a - b).filter((_, i) => i % 2 === 0)).map((s) => ({ path: 0, s })).concat(SC.item != null ? [{ path: 1, s: SC.item }] : []),   // de laatste ligt midden in de shortcut
    sStart: 20, sGate: 38, sFinish: marks.finish, total: marks.finish, id: TRACKS[id] ? id : 'flachau', basis: TR.decor || TR.beeld || id, name: TR.name, sub: TR.sub, goud: !!TR.goud,
  };
  { const z = WR.pads.filter((q) => q.vel === 'zeil'); WR.zeilen = z.length ? z : null; }
  platenOpzij(WR);   // geen gewone boostplaat midden op de weg: je moet ernaartoe sturen (platen.js)
  if (WR.goud) WR.munten = legMunten(WR);   // de gouden versie van een piste (goud.js): honderd munten op de baan
  return WR;
}

// de tunnel van een gast (pistemaker.js) ziet eruit zoals op zijn eigen piste. Een ribbenkast tekent enkel haar eigen wereld: elders een donkere gang met botten
function huidVan(id) { const Q = TRACKS[id], b = Q && (Q.decor || Q.beeld || id), w = Q && wereldVan(Q.mood, b), k = w && (typeof w.koker === 'function' ? w.koker({ basis: b }) : w.koker); return k && k.geen ? { buiten: 0xcfc09a, binnen: 0x3a3226, rand: 0xf4ead0, licht: 0xf4ead0 } : k || null; }
// stukken met dezelfde zone die op elkaar aansluiten, worden één stuk. zone kan ook een lijst zijn: zone: 'lawine duin'
function aaneen(zones, kind) { const uit = []; for (const z of zones) if (z.kind === kind) { const l = uit[uit.length - 1]; if (l && z.s0 - l.s1 < 14) l.s1 = z.s1 + 2; else uit.push({ s0: z.s0 - 2, s1: z.s1 + 2 }); } return uit; }
// De lawine loopt over alle aaneengesloten stukken met zone 'lawine'
// lawine: van de eerste tot de laatste lawinezone. Met een jager (all): ook de computer-sleeën worden achtervolgd, en wie gepakt is, krijgt hem opnieuw achter zich
function avZone(zones, all) { const a = zones.filter((z) => z.kind === 'lawine'); return a.length ? { path: 0, s0: a[0].s0 + 6, s1: a[a.length - 1].s1 - 6, all: !!all, v: all ? 75 : 0 } : null; }   // v: hoe fel de stoten zijn (lawine.js), 100 = gewoon

// jachten: meer dan één achtervolging op dezelfde piste. Zones die op elkaar aansluiten zijn samen één jacht; daartussen heb je rust (IJsbreker, Zandworm, Lawinevlucht)
function avZones(zones) { const uit = []; for (const z of zones) if (z.kind === 'lawine') { const l = uit[uit.length - 1]; if (l && z.s0 - l.s1 < 40) l.s1 = z.s1; else uit.push({ path: 0, s0: z.s0, s1: z.s1, all: true, v: 75 }); } return uit.map((z) => ({ ...z, s0: z.s0 + 6, s1: z.s1 - 6 })); }

// Buckelpiste: rijen zachte bobbels (om en om verschoven). Eén vorm voor de slee en de tekening: de slee rijdt erover, en wie snel
// genoeg is, komt op de top los (7 dec, Andy: "de moguls, daar slee je door"). Hoogte boven de piste: MOG.h * c(ds / MOG.ls) * c(dd / MOG.ld).
export const MOG = { h: 0.6, ls: 3.6, ld: 1.55, step: 9 };
const lerpArr = (A, f) => { const i = Math.min(A.length - 2, Math.max(0, Math.floor(f))), t = f - i; return A[i] + (A[i + 1] - A[i]) * t; };
// zit (s) in een stuk waar de piste een eigen vorm heeft (bobbels of een trap)?
export function shapedAt(W, path, s) { return (W.free && path === 0 && s < W.sFinish) || (W.rel && !W.free && path === 0 && (W.pipes || []).some((z) => s > z.s0 - 2 && s < z.s1 + 2)) || (W.moguls || []).some((z) => z.path === path && s > z.s0 && s < z.s1 + 4) || (W.stairs || []).some((z) => z.path === path && s > z.s0 - 1 && s < z.s1 + 1); }
const cbump = (x) => (Math.abs(x) >= 1 ? 0 : Math.cos(x * Math.PI / 2) ** 2);
function mogulZone(P, s0, s1) {
  const bumps = [], F = {}; let row = 0;
  for (let s = s0 + MOG.step; s < s1; s += MOG.step, row++) { P.at(s, F); const w = F.wr - F.wl; for (let k = 0; k < 5; k++) bumps.push({ s, d: F.wl + (k + 0.5 + (row % 2 ? 0.22 : -0.22)) * w / 5 }); }
  return { path: 0, s0, s1, step: MOG.step, bumps };
}
// Free ride: de kom golft zacht (lange deining, geen sprong) en heeft hier en daar een sneeuwlip (kort en steil: daar kom je los).
// Aan de rand en bij start en finish loopt alles uit naar vlak. Hoogte boven de baanlijn, altijd >= 0.
export function reliefH(W, s, d) {
  if (!W.free) return pipeH(W, s, d);   // ballonnenberg: alleen de halfpipe in de rechterbaan
  const P = W.main, i = clamp(Math.round(s / DS), 0, P.n - 1), wr = P.wr[i], wl = P.wl[i];
  const fade = ss((Math.min(d - wl, wr - d)) / 9) * ss((s - 70) / 60) * ss((W.sFinish - 30 - s) / 80);
  if (fade <= 0) return 0;
  let h = 0.55 * (1 + Math.sin(s / 19 + Math.sin(d / 13) * 1.6)) + 0.4 * (1 + Math.sin(s / 41 - d / 23 + 1.7)) + 0.3 * (1 + Math.sin(d / 9.5 + s / 67));
  // diepsneeuw (16 dec): duinen. Ruggen die met de helling mee kronkelen (dwars 19 m breed: daar valt het lage licht op) en ronde kussens.
  // In de rijrichting blijft alles lang en flauw: je deint erover, je wordt er niet af gegooid.
  h += 0.5 * (1 + Math.sin(d / 3.1 + 2.4 * Math.sin(s / 37) + 0.9 * Math.sin(d / 12 + s / 90))) + 0.32 * (1 + Math.sin(s / 9.5 + d / 6.3) * Math.sin(d / 5.2 - s / 26 + 0.8));
  for (const l of W.lips) { const u = (s - l.s) / l.ls; if (u <= -1 || u >= 0.45) continue; const v = (d - l.d) / l.ld; if (v <= -1 || v >= 1) continue; h += l.h * (u < 0 ? (1 + u) * (1 + u) : cbump(u / 0.45)) * cbump(v); }   // hol oplopen (je blijft aan de grond tot op de rand), dan kort afbreken: een schansje van sneeuw
  return h * fade + pipeH(W, s, d);
}
// Natuurlijke halfpipe (17 dec): in een smal stuk van de kom lopen beide randen hol op tot een wand van PIPE.h meter. sim.js duwt je ervan terug.
export function pipeH(W, s, d) {
  for (const z of W.pipes || []) {
    if (s <= z.s0 || s >= z.s1) continue;
    if (z.lane) {   // halfpipe in één baan: vlakke bodem in het midden, wanden van BERG_PIPE.h aan beide kanten; de binnenwand zakt erachter weer af
      const [c, hl] = z.lane, x = Math.abs(d - c), f = BERG_PIPE.flat, k = ss((s - z.s0) / 14) * ss((z.s1 - s) / 14);
      if (x <= f) return 0;
      if (x <= hl) { const u = (x - f) / (hl - f); return BERG_PIPE.h * u * u * k; }
      return BERG_PIPE.h * Math.max(0, 1 - (x - hl) / BERG_PIPE.back) ** 2 * k;
    }
    const P = W.main, i = clamp(Math.round(s / DS), 0, P.n - 1), wr = P.wr[i], wl = P.wl[i], half = (wr - wl) / 2, mid = (wr + wl) / 2;
    const x = clamp((Math.abs(d - mid) - (half - PIPE.w)) / PIPE.w, 0, 1);
    return PIPE.h * x * x * ss((s - z.s0) / 35) * ss((z.s1 - s) / 35);
  }
  return 0;
}
export function mogulH(W, path, s, d) {
  let h = W.rel && path === 0 ? reliefH(W, s, d) : 0;
  // trap: elke trede is vlak (in de wereld), de piste eronder daalt. Hoogte boven de piste = hoe ver de piste al gezakt is sinds de rand van de trede.
  for (const z of W.stairs || []) {
    if (z.path !== path || s < z.s0 || s >= z.s1) continue;
    const P = W.paths[path], a = z.s0 + Math.floor((s - z.s0) / z.step) * z.step, i0 = a / DS, i1 = s / DS;
    const ya = lerpArr(P.y, i0), y = lerpArr(P.y, i1); h = Math.max(h, ya - y);
  }
  for (const z of W.moguls || []) {
    if (z.path !== path || s < z.s0 || s > z.s1 + MOG.ls) continue;
    for (const b of z.bumps) { const u = (s - b.s) / MOG.ls; if (u <= -1 || u >= 1) continue; const v = (d - b.d) / MOG.ld; if (v <= -1 || v >= 1) continue; h = Math.max(h, MOG.h * cbump(u) * cbump(v)); }
  }
  return h;
}

// Rail (22 dec): waar ligt hij op afstand s? d = zijwaarts, h = hoogte boven de piste, rol = toeren om de rail. Vloeiend door de punten (Catmull-Rom).
// sterren naast de rail: om de 20 m links of rechts, in een vast patroon (je leunt ernaar, sim.js railRit)
function railSterren(z) { const uit = []; let k = Math.round(z.s0) % 2 ? 1 : -1, i = 0; for (let s = z.s0 + 26; s < z.s1 - 8; s += 20, i++) { if ((i * 5 + Math.round(z.s0)) % 3) k = -k; uit.push({ s, kant: k }); } return uit; }
export function railAt(q, s, o) {
  if (q.soort === 'liaan') return liaanOp(q, s, o); if (q.soort === 'wiek') return wiekOp(q, s, o); if (q.soort === 'web') return webOp(q, s, o);
  const n = q.pts.length - 1, u = clamp((s - q.s0) / (q.s1 - q.s0), 0, 1) * n, i = Math.min(n - 1, Math.floor(u)), f = u - i, p = (k) => q.pts[clamp(k, 0, n)];
  const cr = (c) => { const a = p(i - 1)[c], b = p(i)[c], d = p(i + 1)[c], e = p(i + 2)[c]; return b + 0.5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a))); };
  o.d = cr(0); o.h = Math.max(0, cr(1)); const r0 = p(i)[2], r1 = p(i + 1)[2]; o.rol = r0 + (r1 - r0) * f; return o;
}

// Voortgang 0..total, ook als je in de shortcut zit (voor klassement en HUD)
export function progress(W, path, s) {
  return path === 0 ? s : W.sA + clamp(s / W.short.len, 0, 1) * (W.sB - W.sA);
}
