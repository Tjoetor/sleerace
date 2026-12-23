// Freeride op een gewone piste (22 dec, Andy: "Elke race die je vrijspeelt kan je dan ook freeriden. Er moet een verschillend rewardsysteem zijn tussen races en free rides").
// Je rijdt alleen, zonder tegenstanders, items of klok, en zoekt 10 kristallen. Elk kristal vind je één keer; wat je hebt, blijft weg.
// Freeride geeft kristallen: elk nieuw kristal is vijf munten waard, en samen openen ze tricks en sporen (de ladder hieronder).
// De trickrun-kom (vrij.js) telt mee: elk doel dat je er ooit haalde en elke medaille is één kristal waard.
// Bewaard per toestel: sleerace.kristal = { piste: bitmasker }, sleerace.spoor en sleerace.truc = wat je koos.
import { t } from './i18n.js';
import { PLEK } from './kristallen.js';
export const PER = 10;
const KEY = 'sleerace.kristal', SPOOR = 'sleerace.spoor';
const lees = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const alles = () => { const o = lees(KEY); return o && typeof o === 'object' ? o : {}; };
const bits = (m) => { let n = 0; for (let i = 0; i < PER; i++) if (m >> i & 1) n++; return n; };
export const heeft = (piste, i) => !!((alles()[piste] | 0) >> i & 1);
export const aantal = (piste) => bits(alles()[piste] | 0);
export function pak(piste, i) { const o = alles(); if ((o[piste] | 0) >> i & 1) return false; o[piste] = (o[piste] | 0) | 1 << i; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* geen opslag */ } return true; }
export const komAantal = () => { const v = lees('sleerace.vrij'); let m = 0; try { m = Number(localStorage.getItem('sleerace.medaille')) || 0; } catch (e) { /* geen opslag */ } return (v && v.done && typeof v.done === 'object' ? Object.values(v.done).filter((n) => n > 0).length : 0) + m; };
export const totaal = () => { const o = alles(); let n = komAantal() + ((lees('sleerace.bonus') || {}).kris | 0);   // kristallen van het Toverrad tellen mee
  for (const id in o) n += bits(o[id] | 0); return n; };

// De ladder: om de tien kristallen een trick voor in de lucht (trucs.js) of een spoor achter je slee, enkel voor de looks. Een spoor = twee gekleurde lijnen,
// en meestal ook vormpjes die achter je aan vliegen (vorm: een naam uit vlokken.js; spoor3d.js tekent ze).
const spoor = (n, id, naam, kl, vorm = '') => ({ n, id, naam, soort: 'spoor', kl, vorm }), truc = (n, id, naam) => ({ n, id, naam, soort: 'truc' });
export const LADDER = [
  truc(0, 'tol', t('Tol')),
  spoor(5, 'ijs', t('IJs'), [0x7de8ff, 0x2f8dff], 'vlok'), truc(10, 'salto', t('Salto')), spoor(15, 'roze', t('Bloesem'), [0xff8ad0, 0xff4fa8], 'bloem'), spoor(20, 'hart', t('Hartjes'), [0xff6a86, 0xff2a4a], 'hart'),
  spoor(30, 'groen', t('Noorderlicht'), [0x5dffb0, 0x28c8ff]), truc(40, 'schroef', t('Schroef')), spoor(50, 'vuur', t('Vuur'), [0xffb000, 0xff3a12], 'vlam'), truc(60, 'kickflip', t('Kickflip')),
  spoor(70, 'klaver', t('Klavertjes'), [0x9df05a, 0x2fae2a], 'klaver'), spoor(80, 'regen', t('Regenboog'), [0xff4040, 0xffa020, 0xffe640, 0x40e070, 0x30a0ff, 0xb050ff], 'regenboog'), truc(90, 'dubbel', t('Dubbele tol')),
  spoor(100, 'eend', t('Badeendjes'), [0xffe04a, 0xff9a1a], 'eend'), truc(110, 'achter', t('Backflip')), spoor(120, 'snoep', t('Snoepjes'), [0xff6ab0, 0x58d8ff], 'snoepje'), truc(130, 'joepie', t('Joepie')),
  spoor(140, 'geest', t('Spookjes'), [0xf0f4ff, 0xb09aff], 'geest'), truc(150, 'kurk', t('Kurkentrekker')), spoor(160, 'lolly', t("Lolly's"), [0xff4a68, 0xffd0da], 'lolly'), truc(170, 'keer', t('Achterstevoren')),
  spoor(180, 'poot', t('Pootjes'), [0xffbe5c, 0xf07a24], 'poot'), truc(190, 'piro', t('Pirouette')), spoor(200, 'bliksem', t('Bliksems'), [0xfff66a, 0xb05aff], 'bliksem'), truc(210, 'frisbee', t('Frisbee')),
  spoor(220, 'zon', t('Zonnetjes'), [0xffe66a, 0xff9216], 'zon'), truc(230, 'dsalto', t('Dubbele salto')), spoor(240, 'planeet', t('Planeten'), [0xffa04a, 0xe03a94], 'planeet'), truc(250, 'dschroef', t('Dubbele schroef')),
  spoor(260, 'schelp', t('Schelpjes'), [0xffe4ae, 0xe0a258], 'schelp'), truc(270, 'held', t('Superheld')), spoor(280, 'puzzel', t('Puzzelstukjes'), [0x58c4ff, 0xffc21a], 'puzzel'), spoor(290, 'aarde', t('Wereldbollen'), [0x58c4ff, 0x4fd05a], 'aarde'),
  truc(300, 'wervel', t('Wervelwind')),
];
export const SPOREN = LADDER.filter((x) => x.soort === 'spoor'), TRICKS = LADDER.filter((x) => x.soort === 'truc');
export const MUNT = 5;   // zoveel munten per kristal dat je voor het eerst vindt
export const open = (s, n = totaal()) => n >= s.n;
export const volgend = (n = totaal()) => LADDER.find((s) => n < s.n) || null;
export const erbij = (voor, na = totaal()) => LADDER.filter((x) => x.n > voor && x.n <= na);   // wat er tussen twee standen openging
const BEWAAR = { spoor: SPOOR, truc: 'sleerace.truc' }, kies1 = (soort) => { let id = ''; try { id = localStorage.getItem(BEWAAR[soort]) || ''; } catch (e) { /* geen opslag */ } const s = LADDER.find((x) => x.id === id && x.soort === soort); return s && open(s) ? s : null; };
export const gekozenSpoor = () => kies1('spoor'), gekozenTruc = () => kies1('truc') || TRICKS[0];
export const kies = (x) => { try { localStorage.setItem(BEWAAR[x.soort], x.id); } catch (e) { /* geen opslag */ } };
export const spoorUit = () => { try { localStorage.removeItem(SPOOR); } catch (e) { /* geen opslag */ } };
export const vind = (id) => LADDER.find((x) => x.id === id) || null;
// wat de anderen in een kamer van je zien, in één woord: "salto.hart"
export const code = () => { const s = gekozenSpoor(); return gekozenTruc().id + '.' + (s ? s.id : ''); };
export function uitCode(c) { const [a, b] = String(c || '').split('.'), p = vind(a), s = vind(b); return { truc: p && p.soort === 'truc' ? p.id : 'tol', spoor: s && s.soort === 'spoor' ? s : null }; }

// Waar de kristallen liggen: vast, voor iedereen op dezelfde plek (src/kristallen.js, gemaakt en nagereden door test/kristal.mjs).
export const leg = (W, plek = PLEK[W.id] || []) => plek.map(([path, s, d, up], i) => ({ path, s, d, up, line: 900 + i, big: true, kristal: true, nr: i }));
export const KRIS = '<svg class="kris" viewBox="0 0 24 28" aria-hidden="true"><path d="M12 1l9 9-9 17L3 10z" fill="#5fdcff" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 10h18M12 1L8.500 10 12 27l3.500-17z" fill="none" stroke="#fff" stroke-width="1.300" stroke-linejoin="round" opacity=".85"/></svg>';
