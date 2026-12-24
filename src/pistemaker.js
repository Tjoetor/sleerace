// De pistemaker (24 dec): elke nacht een nieuwe piste van de dag. Twee werelden botsen: het landschap van de ene piste (het HUIS) en wie er achter je aan zit op een andere
// (de GAST), met alles wat hij meebrengt: "De T-rex in Parijs". De baan is elke dag nieuw. Ze wordt gelegd met stukken die uit de honderd gebouwde pistes geknipt worden
// (de kicks, de dieren, de binnenweg, de finale), met daartussen verse vallen, kuipen en bochten.
// Welke piste op welke dag komt, staat in pistemaker-dagen.js: vooraf gemaakt en nagereden door test/pistemaker.mjs. Het id zegt alles (d261228mk0h3k2mini = huis 0h, gast 3k,
// worp 2, Kleintjesdag): zo blijft een oude uitdaging kloppen als er later dagen, pistes of regels bij komen. HUIS en GAST mogen dus enkel achteraan groeien.
import { t } from './i18n.js';
import { val, kuip, ketting, splits, bocht, rand, grote } from './bouwstenen.js';
import { zonderSneeuw } from './spullen.js';

// ---------- wie en waar ----------
// het landschap: [piste, waar het is]
export const HUIS = [
  ['boost', 'in de Alpen'], ['spelen', 'op de Winterspelen'], ['husky', 'bij de Husky’s'], ['fort', 'in het Sneeuwkasteel'], ['slalom', 'op de Nachtslalom'],
  ['alm', 'op de Alm'], ['varken', 'in de Modder'], ['schuur', 'op de Boerderij'], ['bijen', 'in de Bijenkorf'], ['paard', 'op de Renbaan'], ['molen', 'bij de Molens'],
  ['kerst', 'in het Kerstdorp'], ['maan', 'op de Maan'], ['snoep', 'op de Snoepberg'], ['spook', 'in het Spookbos'], ['speel', 'in de Speelkamer'], ['wolken', 'in de Wolken'], ['regenb', 'op de Regenboog'], ['kasteel', 'in het Kasteel'], ['keuken', 'in de Keuken'], ['draak', 'in het Drakenland'],
  ['nacht', 'in het Donker'], ['pinguin', 'bij de Pinguïns'], ['schots', 'op de Poolzee'], ['mammoet', 'in de IJstijd'], ['ijspal', 'in het IJspaleis'], ['ijsbeer', 'op de Noordpool'],
  ['cactus', 'in de Woestijn'], ['piramide', 'in Egypte'], ['canyon', 'in de Canyon'], ['oase', 'in de Oase'], ['trein', 'in het Wilde Westen'], ['bazaar', 'op de Bazaar'], ['lamp', 'in de Wonderlamp'],
  ['stuwdam', 'op de Stuwdam'], ['arend', 'bij de Arenden'], ['onweer', 'in het Onweer'], ['groeve', 'in de Steengroeve'], ['mijn', 'in de Mijn'],
  ['rad', 'op de Kermis'], ['flipper', 'in de Flipperkast'], ['vuurwerk', 'in het Vuurwerk'], ['circus', 'in het Circus'], ['popcorn', 'in de Popcorn'],
  ['noord', 'in Lapland'], ['japan', 'in Japan'], ['vulkaan', 'in de Vulkaan'], ['stad', 'in de Grote Stad'], ['viking', 'bij de Vikingen'], ['himal', 'in de Himalaya'], ['safari', 'op Safari'], ['nessie', 'in Schotland'], ['parijs', 'in Parijs'], ['china', 'in China'],
  ['trex', 'in de Jungle'], ['botten', 'in het Bottenravijn'], ['moeras', 'in het Moeras'], ['uitbar', 'bij de Vuurberg'], ['spin', 'in het Spinnenbos'],
  ['mars', 'op Mars'], ['saturn', 'op Saturnus'], ['station', 'in het Ruimtestation'], ['ontvoer', 'bij de Aliens'], ['gat', 'in het Zwarte Gat'], ['fabriek', 'in de Robotfabriek'], ['neon', 'in Neonstad'], ['komeet', 'op de Komeet'],
];
// wie er achter je aan zit: [piste waar hij woont, zijn naam, zijn sticker]
export const GAST = [
  ['trex', 'De T-rex', 'trex'], ['stier', 'De Stier', 'stier'], ['kaas', 'De Reuzenkaas', 'kaas'], ['bijen', 'De Bijenzwerm', 'zwerm'], ['paard', 'De Renpaarden', 'renpaard'], ['molen', 'De Boze Zwaan', 'boezwaan'], ['speel', 'De Dominostenen', 'dominos'], ['kasteel', 'De Zwarte Ridder', 'ridderz'], ['draak', 'De Vuurdraak', 'vuurdraak'], ['ijsbeer', 'Mama Beer', 'mamabeer'],
  ['piramide', 'De Reuzensteen', 'steen'], ['zandworm', 'De Zandworm', 'worm'], ['trein', 'De Stoomtrein', 'trein'], ['lamp', 'De Goudgolf', 'dukaat'], ['onweer', 'De Donderwolk', 'bui'], ['groeve', 'De Reuzentruck', 'remtruck'], ['circus', 'De Reuzenhalter', 'halter'], ['popcorn', 'De Popcornkar', 'popkar'], ['safari', 'De Olifanten', 'olifant'], ['nessie', 'Nessie', 'nessie'],
  ['parijs', 'Het Peloton', 'peloton'], ['china', 'De Stenen Leeuwen', 'steenleeuw'], ['botten', 'Het Dinoskelet', 'botrex'], ['moeras', 'De Krokodil', 'krokodil'], ['uitbar', 'De Lavagolf', 'lavagolf'], ['spin', 'De Reuzenspin', 'sokkenspin'], ['mars', 'De Marswagen', 'rover'], ['fabriek', 'De Dozenberg', 'dozen'], ['neon', 'De Politie', 'politie'], ['komeet', 'De Zonnevlam', 'zonnevlam'],
  ['slalom', 'De Reuzenkoebel', 'koebel'], ['fort', 'De Reuzensneeuwbal', 'reuzebal'], ['breker', 'De IJsbreker', 'breker'],
];

// ---------- knippen ----------
// sneeuw en ijs: dat neemt een gast niet mee naar een wereld zonder sneeuw. Zijn dieren mogen wel mee (een walrus in Egypte)
const KOUD = new Set(['ijsbrok', 'komeetbrok', 'worp', 'rolbal', 'soldaat', 'sleetje']);
const GEWOON = new Set(['len', 'turn', 'c', 'slope', 'hw', 'bank', 'pads', 'gates', 'items', 'warn', 'dier', 'goot', 'val', 'jump', 'gap', 'big', 'torii', 'hoop', 'trap', 'rail', 'stars', 'trees', 'mark', 'slalom', 'heg', 'hoepel', 'poort', 'lichtbaan', 'band', 'rotjes', 'cannon', 'air', 'lift', 'schiet', 'vang', 'zone', 'vlot', 'zee']);
const zones = (g) => (g.zone || '').split(' ').filter((z) => z && z !== 'lawine'), vel = (g) => !!g && (g.pads || []).some((p) => p[4]), buis = (g) => !!g && zones(g).includes('tunnel');
const BIJZ = ['slalom', 'heg', 'hoepel', 'poort', 'lichtbaan', 'band', 'rotjes', 'trap'];
// velden en zones die enkel in hun eigen wereld getekend worden. Een kloof waar je over slingert (liaan, web, arend) tekent zichzelf overal
const vreemd = (g) => Object.keys(g).some((k) => !GEWOON.has(k)) || zones(g).some((z) => z !== 'tunnel' && z !== 'moguls') || (g.vlot && !(g.rail && ['liaan', 'web', 'arend'].includes((g.rail[3] || {}).soort)));
// hoort dit stuk bij het vorige? Een dorp, een rivier of een duinenveld blijft in één stuk
const EIGEN = ['dorp', 'cave', 'planken', 'stroom', 'schijn', 'welp', 'wens', 'zuig', 'loper', 'dans', 'tol', 'naast', 'bridge', 'cliff', 'ruk', 'span', 'boem', 'portaal'];
const kenmerk = (g) => [...new Set(zones(g).filter((z) => z !== 'tunnel' && z !== 'moguls' && z !== 'ijs').concat(EIGEN.filter((k) => g[k] != null).map((k) => (k === 'ruk' ? 'span' : k))))].sort().join();   // het touw van de husky's en hun rukken horen samen

// welk stuk begint er op plek i, en hoeveel segmenten telt het?
function stuk(c, i) {
  const g = c[i], n = c[i + 1] || {}, extra = (n.rail && n.rail[3]) || {};
  if (n.rails) return ['wissel', 3];
  if (n.rail && !g.rail) return [extra.soort || (extra.top ? 'klim' : 'rail'), 3];
  if (g.rail || g.rails) return g.rail && g.rail[3] ? ['rad', 2] : ['rail1', 1];
  if (n.cannon) return ['kanon', 3];
  if (!g.goot && buis(n) && c[i + 3] && c[i + 3].cannon) return ['kanon', 5];   // de muil van de zandworm in, en er weer uit
  if (vel(g)) { let j = i; while (vel(c[j])) { j++; if (!vel(c[j]) && vel(c[j + 1])) j++; } if (c[j].val) j++; return ['spring', j - i]; }
  if ((g.pads || []).some((p) => p[3] === 'veer')) return ['veer', n.val ? 2 : 1];
  if (g.rug || n.rug) { let j = i + 1; while (c[j].rug) j++; if (c[j].val) j++; return ['rug', j - i]; }
  if (g.jump != null) return [g.big ? 'groot' : 'sprong', n.val ? 2 : 1];
  if (g.val) return ['val', 1];
  if (g.goot && Math.abs(g.turn || 0) > 300) { let j = i + 1; while (buis(c[j])) j++; return ['ronde', j - i]; }   // na een hele ronde hoort een buis: daar ligt de berg honderd meter hoger
  if (g.goot) return ['kuip', 1];
  if (buis(g) || (buis(n) && g.warn && g.len <= 50)) { let j = i + 1; while (buis(c[j])) j++; return ['buis', j - i]; }
  const k = kenmerk(g) || (g.warn && g.len <= 56 ? kenmerk(n) : ''); if (k) { let j = i + 1; while (kenmerk(c[j]) === k && !c[j].mark) j++; return ['wijk', j - i]; }
  const b = BIJZ.find((q) => g[q]); if (b) return [b, 1];
  if (zones(g).includes('ijs')) return ['ijs', 1]; if (zones(g).includes('moguls')) return ['moguls', 1];
  return [g.dier || g.bully ? 'dier' : Math.abs(g.turn || 0) >= 40 ? 'bocht' : 'leeg', 1];
}
const draai = (l) => l.reduce((a, g) => a + (Math.abs(g.turn || 0) >= 350 ? 0 : g.turn || 0), 0), meter = (l) => l.reduce((a, g) => a + g.len, 0);
// half een verhaal: een welpje dat je thuisbrengt, een wens, de spiraal van het zwarte gat, een ontploffing. Zonder de rest van de piste klopt dat niet
const HALF = ['welp', 'thuis', 'wens', 'zuig', 'boem', 'portaal', 'cave'];
// een piste in stukken: { opening, vork, slot, l: [{ s: soort, l: segmenten, m: meter, h: hoeveel hij draait, eigen: enkel in deze wereld, half: enkel op deze piste, bang: hoort bij de achtervolging, k: koude dingen }] }
const DOOS = {};
export function knip(id, B) {
  if (DOOS[id]) return DOOS[id];
  const c = B.course, fA = c.findIndex((g) => g.mark === 'forkA'), fB = c.findIndex((g) => g.mark === 'forkB'), fin = c.findIndex((g) => g.mark === 'finish'), l = []; let i = 1, vork = null;
  while (i < fin - 1) {
    if (i === fA) { vork = c.slice(fA, fB + 1); i = fB + 1; continue; }
    let [s, n] = stuk(c, i); n = Math.min(n, (i < fA ? fA : fin - 1) - i); const d = c.slice(i, i + n);
    l.push({ s, l: d, i, m: meter(d), h: draai(d), eigen: d.some(vreemd), half: d.some((g) => HALF.some((k) => g[k])), bang: d.some((g) => /lawine/.test(g.zone || '')), k: d.some((g) => (g.dier || []).some((q) => KOUD.has(q[0]))), w: ((d.find((g) => g.warn && g.warn.length) || {}).warn || [[0, 0, '']])[0][2] }); i += n;
  }
  return DOOS[id] = { id, begin: c[0], opening: l[0], l, vork, slot: c.slice(fin - 1, fin + 1) };
}

// ---------- leggen ----------
const toeval = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let u = Math.imul(a ^ a >>> 15, 1 | a); u = u + Math.imul(u ^ u >>> 7, 61 | u) ^ u; return ((u ^ u >>> 14) >>> 0) / 4294967296; };
const zonder = (g) => { if (!/lawine/.test(g.zone || '')) return g; const { zone, ...x } = g, z = zones(g).join(' '); return z ? { ...x, zone: z } : x; };
const bang = (g) => ({ ...g, zone: ['lawine', ...zones(g)].join(' ') });
const KICK = new Set(['spring', 'kanon', 'buis', 'liaan', 'web', 'arend', 'boog', 'wiek', 'ufo', 'klim', 'rad', 'ronde', 'wissel', 'wijk', 'rug', 'ijs', 'moguls', ...BIJZ]);
const SLOT = ['groot', 'kanon', 'rad', 'rug', 'liaan', 'web'];
// de volgorde van een dag. H = uit het huis, G = van de gast. Tussen de stukken legt de maker zelf een kuip of een bocht als de baan te ver opzij wijst
const PLAN = [
  'sprong kickH keer dierG rail recht vork kickG keer dierH jacht finale',
  'jaag keer kickH dierG rail recht vork kickG sprong keer jacht finale',
  'sprong kickG keer jaag keer rail recht vork kickH dierG jacht finale',
  'dierG sprong kickH keer kickG recht vork rail keer jacht finale',
  'sprong kickH jaag keer dierH recht vork rail kickG keer jacht finale',
  'dierH sprong kickG keer rail recht vork jaag keer kickH dierG jacht finale',
];
export function leg(h, g, worp, basis) {
  const H = knip(h, basis[h]), G = knip(g, basis[g]), B = basis[h], r = toeval(Math.imul(worp + 1, 7919) ^ Math.imul(h.length * 131 + h.charCodeAt(0) * 17 + h.charCodeAt(h.length - 1), 2654435761) ^ Math.imul(g.charCodeAt(0) * 257 + g.charCodeAt(g.length - 1) * 31 + g.length, 40503));
  const warm = zonderSneeuw({ mood: B.mood, basis: B.decor || B.beeld || h }), licht = (B.grav || 1) < 0.7;   // op de maan kloppen de springreeksen en de kanonnen van een gast niet
  const uit = [], op = new Set(), had = new Set(); let hoek = 0, vorig = '', beurt = r() < 0.5 ? 1 : 0;
  const kies = (l) => l[Math.floor(r() * l.length)], tussen = (a, b) => a + r() * (b - a), kant = () => (r() < 0.5 ? -1 : 1);
  const zet = (l, soort) => { for (const q of l) { uit.push(q); hoek += Math.abs(q.turn || 0) >= 350 ? 0 : q.turn || 0; } vorig = soort; };
  const keer = (doel) => {   // terug naar `doel` graden: om de beurt een kuip en een kombocht
    const T = Math.max(-104, Math.min(104, Math.round(doel - hoek))), k = Math.sign(T) || 1, a = Math.abs(T);
    if (a < 34) return zet([{ len: 70, turn: T, c: 'red', slope: 0.36, bank: a > 12 ? 0.2 : 0, pads: [[36, k * 2.6]] }], 'recht');
    if (beurt++ % 2) zet([kuip({ len: Math.round((104 + a * 0.2) / 2) * 2, turn: T, slope: 0.3, pads: [[40, k * 5], [82, k * 5]], items: [100] })], 'kuip'); else zet([bocht(T, Math.round((90 + a * 0.2) / 2) * 2, { slope: 0.34, items: [70] })], 'bocht');
  };
  const naam = (u) => (u.s === 'dier' ? 'dier' + u.i : u.s);
  // past dit stuk hier, dan leggen; wijst de baan daarna te ver opzij, dan eerst keren. De tunnel van een gast ziet eruit zoals bij hem thuis
  const leggen = (u, f = zonder) => { op.add(u); had.add(naam(u)); if (Math.abs(hoek + u.h) > 54 || Math.abs(hoek) > 58) keer(Math.max(-30, Math.min(30, -u.h * 0.6))); const v = G.l.includes(u); zet(u.l.map((q) => f(v && buis(q) ? { ...q, uit: g } : q)), u.s); };
  const vrij = (l) => l.filter((u) => !op.has(u) && u !== H.opening && !slotstuk.includes(u));
  const mag = (u, van) => !u.half && (van === H || (!u.eigen && !(warm && u.k) && !(licht && (u.s === 'spring' || u.s === 'kanon'))));
  // liefst iets wat er vandaag nog niet in zit, en nooit twee keer hetzelfde na elkaar
  const pak = (van, soort) => { const l = vrij(van.l).filter((u) => soort(u) && mag(u, van) && u.m <= 484 && Math.abs(u.h) <= 80 && (u.s === 'dier' || u.s !== vorig)), n = l.filter((u) => !had.has(naam(u))); return kies(n.length ? n : l) || null; };
  const isKick = (u) => KICK.has(u.s) || (u.s === 'dier' && u.w && !u.bang), isDier = (u) => u.s === 'dier' && !u.bang;
  const sprong = (f = (q) => q) => zet([rand(), val(Math.round(tussen(94, 108) / 2) * 2, Math.round(tussen(0.98, 1.04) * 100) / 100)].map(f), 'sprong');
  const jacht = (lang) => {
    zet([{ len: 46, c: 'red', slope: 0.34, pads: [[22, 0]] }].map(bang), 'jacht'); sprong(bang);
    const l = vrij(G.l).filter((u) => mag(u, G) && u.l.length === 1 && u.m <= 262 && Math.abs(hoek + u.h) <= 60 && (u.s === 'dier' || BIJZ.includes(u.s))), b = l.filter((u) => u.bang), d = b.length ? kies(b) : l.length ? kies(l) : null;
    if (d) { op.add(d); had.add(naam(d)); zet(d.l.map(bang), 'dier'); }
    if (!lang) return;
    const T = Math.round((Math.abs(hoek) > 8 ? -Math.sign(hoek) : kant()) * tussen(40, 58) - hoek), k = Math.sign(T); zet([bang(kuip({ len: 116, turn: T, slope: 0.32, pads: [[38, k * 5], [82, k * 5]], items: [100] }))], 'kuip');
    zet([bang(ketting(110, 'red', 0.38, 3, { turn: Math.round(-hoek), bank: 0.42 }))], 'ketting');
  };
  const slotstuk = (() => { const i = H.l.findLastIndex((u) => SLOT.includes(u.s)), l = i < 0 ? [{ s: 'groot', l: [grote(t('VLIEG!')), val(150, 1.06)], m: 190 }] : H.l.slice(i).filter((u) => !u.half); while (l.length > 1 && meter(l.flatMap((u) => u.l)) > 440) l.pop(); return l; })();   // de finale van het huis: van zijn laatste grote sprong tot de finish
  const doel = 2950 + r() * 260, ver = () => meter(uit) + 548 + slotstuk.reduce((a, u) => a + u.m, 0) + 130;   // zo lang wordt de piste ongeveer
  zet([H.begin], 'start'); leggen(H.opening);
  const kick = (van) => { const u = pak(van, isKick) || pak(van, isDier) || (van === G && kies(vrij(G.l).filter((q) => mag(q, G) && q.s === 'dier'))) || pak(H, isKick); if (u) leggen(u); };
  const doe = (p) => {
    if (p === 'jacht') for (let n = 0; n < 4 && ver() < doel - 60; n++) doe(['kickG', 'sprong', 'dierH', 'keer'][(n + (vorig === 'sprong' ? 2 : 0)) % 4]);   // te kort: nog een stuk erbij
    if (/^(sprong|jaag|dier)/.test(p) && ver() > doel + 120) return;   // lang genoeg: dan enkel nog wat er moet zijn
    if (p === 'sprong') sprong();
    else if (p === 'keer') { if (Math.abs(hoek) > 22) keer(kant() * tussen(4, 24)); else keer((hoek > 0 ? -1 : 1) * tussen(40, 56)); }
    else if (p === 'recht') { if (Math.abs(hoek) > 40) keer(0); zet([{ len: 60, turn: Math.round(-hoek), c: 'red', bank: Math.abs(hoek) > 12 ? 0.42 : 0, pads: [[33, hoek ? -Math.sign(hoek) * 2.6 : 0]] }], 'recht'); }
    else if (p === 'vork') zet((H.vork || splits()).map(zonder), 'vork');
    else if (p === 'jaag') jacht(false); else if (p === 'jacht') jacht(true);
    else if (p === 'rail') { const u = pak(H, (q) => q.s === 'rail') || pak(G, (q) => q.s === 'rail'); if (u) leggen(u); }
    else if (p === 'finale') for (const u of slotstuk) zet(u.l.map(zonder), u.s);
    else if (p.startsWith('kick')) kick(p.endsWith('H') ? H : G);
    else { const van = p.endsWith('H') ? H : G, u = pak(van, isDier) || pak(van, isKick); if (u) leggen(u); }
  };
  for (const p of kies(PLAN).split(' ')) doe(p);
  zet(H.slot, 'slot');
  // een poort over de piste staat recht: niet in een schuine bocht, en niet vlak ervoor of erna (zuurstokken en donuts mogen overal)
  const schuin = (q) => !!q && (Math.abs(q.bank || 0) > 0.1 || !!q.goot), poort = (q, i) => { if (!q.torii || h === 'kerst' || h === 'snoep') return q; const a = schuin(uit[i - 1]) ? 18 : 0, b = q.len - (schuin(uit[i + 1]) ? 18 : 0); return { ...q, torii: schuin(q) || b < a ? [] : [...new Set(q.torii.map((x) => Math.max(a, Math.min(b, x))))] }; };
  return { course: uit.map(poort), short: B.short };
}

// ---------- het id ----------
const tel = (n, l) => n.toString(36).padStart(l, '0');
export const maakId = (h, g, worp, regel) => 'mk' + tel(HUIS.findIndex((q) => q[0] === h), 2) + tel(GAST.findIndex((q) => q[0] === g), 2) + tel(worp, 1) + regel;
export const leesId = (x) => { const m = /^mk([0-9a-z]{2})([0-9a-z]{2})([0-9a-z])([a-z]+)$/.exec(x), h = m && HUIS[parseInt(m[1], 36)], g = m && GAST[parseInt(m[2], 36)]; return h && g ? { h, g, worp: parseInt(m[3], 36), regel: m[4] } : null; };
// de piste zelf, zoals ze in TRACKS staat. Alles van het huis (licht, lucht, rails, superboost), behalve de baan en wie er achter je aan zit
export function maakPiste({ h, g, worp }, basis) {
  const H = basis[h[0]], G = basis[g[0]]; if (!H || !G) return null;
  const { lawine, overal, jager, jagerMaat, ...B } = H;
  return { ...B, ...leg(h[0], g[0], worp, basis), name: t(g[1]) + ' ' + t(h[1]), btn: t(g[1]), sub: t(h[1]), hook: t('een gloednieuwe piste, enkel vandaag'), jager: G.jager, jagerMaat: G.jagerMaat, jachten: true, decor: H.decor || h[0], beeld: h[0], gast: g[0], sticker: g[2] };
}
