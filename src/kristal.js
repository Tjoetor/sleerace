// Freeride op een gewone piste (22 dec, Andy: "Elke race die je vrijspeelt kan je dan ook freeriden. Er moet een verschillend rewardsysteem zijn tussen races en free rides").
// Je rijdt alleen, zonder tegenstanders, items of klok, en zoekt 10 kristallen. Elk kristal vind je één keer; wat je hebt, blijft weg.
// Races geven sterren, bekers en winkelpunten. Freeride geeft alleen kristallen, en kristallen openen gekleurde sporen achter je slee (alleen voor de looks).
// De trickrun-kom (vrij.js) telt mee: elk doel dat je er ooit haalde en elke medaille is één kristal waard.
// Bewaard per toestel: sleerace.kristal = { piste: bitmasker }, sleerace.spoor = gekozen spoor.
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

// sporen: vanaf hoeveel kristallen, en de kleuren die elkaar afwisselen
export const SPOREN = [
  { id: 'ijs', n: 5, naam: t('IJs'), kl: [0x7de8ff, 0x2f8dff] },
  { id: 'roze', n: 15, naam: t('Bloesem'), kl: [0xff8ad0, 0xff4fa8] },
  { id: 'groen', n: 30, naam: t('Noorderlicht'), kl: [0x5dffb0, 0x28c8ff] },
  { id: 'vuur', n: 55, naam: t('Vuur'), kl: [0xffb000, 0xff3a12] },
  { id: 'regen', n: 90, naam: t('Regenboog'), kl: [0xff4040, 0xffa020, 0xffe640, 0x40e070, 0x30a0ff, 0xb050ff] },
];
export const open = (s, n = totaal()) => n >= s.n;
export const volgend = (n = totaal()) => SPOREN.find((s) => n < s.n) || null;
export const gekozenSpoor = () => { let id = ''; try { id = localStorage.getItem(SPOOR) || ''; } catch (e) { /* geen opslag */ } const s = SPOREN.find((x) => x.id === id); return s && open(s) ? s : null; };
export const kiesSpoor = (id) => { try { localStorage.setItem(SPOOR, id); } catch (e) { /* geen opslag */ } };

// Waar de kristallen liggen: vast, voor iedereen op dezelfde plek (src/kristallen.js, gemaakt en nagereden door test/kristal.mjs).
export const leg = (W, plek = PLEK[W.id] || []) => plek.map(([path, s, d, up], i) => ({ path, s, d, up, line: 900 + i, big: true, kristal: true, nr: i }));
export const KRIS = '<svg class="kris" viewBox="0 0 24 28" aria-hidden="true"><path d="M12 1l9 9-9 17L3 10z" fill="#5fdcff" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 10h18M12 1L8.500 10 12 27l3.500-17z" fill="none" stroke="#fff" stroke-width="1.300" stroke-linejoin="round" opacity=".85"/></svg>';
