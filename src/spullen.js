// De spullen van elke wereld (23 dec, Andy: "In werelden zonder sneeuw is het raar dat er sneeuwdingen zijn."). De regels zijn overal dezelfde: sim.js kent enkel
// bal, ijs (de gladde plek), storm en lawine (de grote rollende bal). Hier staat hoe die dingen per wereld heten en eruitzien in het itemvak; het beeld op de
// piste (blok, bal, plek, rollende bal, muur) staat in spullen3d.js. Een wereld die hier niet in staat, heeft gewoon sneeuw.
import { t } from './i18n.js';

// per wereld (mood): wat je gooit, wat je achterlaat, welke storm, wat er naar de koploper rolt, hoe een plek met los spul heet, wat er langs de rails hangt in plaats
// van sneeuwvlokjes (vlokken.js), en de muur voor de geheime weg [donker, licht]
const SET = {
  boer: { bal: 'tomaat', plas: 'modder', storm: 'stro', rol: 'hooi', los: 'HOOI!', vlok: 'klaver', muur: [0x9a6a1c, 0xf3cf62] },
  woestijn: { bal: 'cactus', plas: 'zand', storm: 'zand', rol: 'rots', los: 'MUL ZAND!', vlok: 'zon', muur: [0xa8672c, 0xf0c27c] },
  kermis: { bal: 'taart', plas: 'knikkers', storm: 'confetti', rol: 'circus', los: 'POPCORN!', vlok: 'lolly', muur: [0xa81f3c, 0xff8a9c] },
  flipper: { bal: 'flipper', plas: 'olie', storm: 'confetti', rol: 'flipper', los: 'KNIKKERS!', vlok: 'bliksem', muur: [0x5a1fa8, 0xd08aff] },
  jungle: { bal: 'kokos', plas: 'modder', storm: 'blad', rol: 'ei', los: 'BLADEREN!', vlok: 'bloem', muur: [0x5a4a34, 0xb8a982] },
  botten: { bal: 'bot', plas: 'slijm', storm: 'stof', rol: 'rots', los: 'BEENDEREN!', vlok: 'schelp', muur: [0x4a3f6a, 0xb4a8d8] },
  savanne: { bal: 'meloen', plas: 'modder', storm: 'zand', rol: 'rots', los: 'MUL ZAND!', vlok: 'poot', muur: [0x8a4a22, 0xe09a5c] },
  ruimte: { bal: 'slijm', plas: 'slijm', storm: 'ster', rol: 'meteoor', los: 'STERRENSTOF!', vlok: 'planeet', muur: [0x2a3a7a, 0x9ab4ff] },
  maan: { bal: 'maan', plas: 'slijm', storm: 'ster', rol: 'meteoor', los: 'MAANSTOF!', vlok: 'aarde', muur: [0x4a4f5e, 0xb4bac8] },
  snoep: { bal: 'tover', plas: 'stroop', storm: 'spikkel', rol: 'tover', los: 'POEDERSUIKER!', vlok: 'snoepje', muur: [0x5a2c16, 0xb06a3a] },
  spook: { bal: 'pompoen', plas: 'slijm', storm: 'blad', rol: 'pompoen', los: 'SPINRAG!', vlok: 'geest', muur: [0x3a3048, 0x8c80a4] },
  speel: { bal: 'stuiter', plas: 'knikkers', storm: 'confetti', rol: 'skippy', los: 'DIK TAPIJT!', vlok: 'puzzel', muur: [0xb4541c, 0xffb45c] },
  wolken: { bal: 'water', plas: 'regen', storm: 'regen', rol: 'wolk', los: 'DIKKE WOLK!', vlok: 'regenboog', muur: [0xc490c8, 0xffeefc] },
  regenboog: { bal: 'verf', plas: 'verf', storm: 'ster', rol: 'verf', los: 'GLITTER!', vlok: 'hart', muur: [0x8a5cd8, 0xf0d0ff] },
  mijn: { bal: 'kool', plas: 'olie', storm: 'stof', rol: 'rots', los: 'GRUIS!', vlok: 'houweel', muur: [0x4a2f1a, 0xa8743e] },
  vulkaan: { bal: 'lava', plas: 'lava', storm: 'as', rol: 'lava', los: 'AS!', vlok: 'vlam', muur: [0x241a1c, 0x74584e] },
  vuurwerk: { bal: 'oliebol', plas: 'limonade', storm: 'confetti', rol: 'disco', los: 'SLINGERS!', vlok: 'klok', muur: [0x3a1a6a, 0xb06aff] },
  bijen: { bal: 'pollen', plas: 'honing', storm: 'pollen', rol: 'appel', los: 'DIK MOS!', vlok: 'raat', muur: [0xb86a06, 0xffd24a] },
  kasteel: { bal: 'bout', plas: 'soep', storm: 'blad', rol: 'kanon', los: 'STRO!', vlok: 'sleutel', muur: [0x555b6c, 0xb8c0d0] },
  water: { bal: 'water', plas: 'sop', storm: 'confetti', rol: 'strand', los: 'POPCORN!', vlok: 'eend', muur: [0x0f7f9a, 0x8ae8f0] },
};
// Kleuren die erbij horen, voor zover de wereld (werelden.js) ze niet zelf heeft: stof achter de slee [licht, schaduw], een plek of hoop los spul [licht, donker], de piste,
// de wand en de rand van een goot, de daken van het dorp in het dal, en een eigen koker (de vorm en de velden staan in werelden.js)
const KL = {
  boer: { goot: [0xc98a4a, 0x8a4a1c], dak: 0xb8482e }, woestijn: { goot: [0xe0a860, 0xa8622a], dak: 0xe2b272 }, savanne: { goot: [0xc97a48, 0x8a4a22], dak: 0xb0763c }, mijn: { goot: [0x8a6444, 0x4a2f1a] },
  kermis: { goot: [0xffd9e8, 0xe5352b], dak: 0xe5352b, stof: [[1.1, 0.98, 0.72], [0.82, 0.58, 0.4]] }, water: { goot: [0x8ae8f0, 0xff8a2a], dak: 0x1cc0c4, stof: [[0.92, 0.98, 1.0], [0.35, 0.68, 0.86]] },
  flipper: { glinster: 1, goot: [0xb4a0ff, 0xff3ab0] }, jungle: { goot: [0xa89a6c, 0x5a4a34], dak: 0x8a6a34 }, botten: { glinster: 1, goot: [0xd8cdb8, 0x6a5a9a] },
  ruimte: { glinster: 1, goot: [0xaab4cc, 0xffb42a], koker: { vorm: 'blok', keer: 1, buiten: 0x8f9ab4, binnen: 0xffffff, rand: 0xffb42a, licht: 0x35f0d8, teken: (g, w, h) => plaatwand(g, w, h, '#5c6884', '#8a97b8', '#35f0d8') } },
  maan: { goot: [0x9aa2b6, 0xffb42a], glinster: 0.12, stof: [[0.74, 0.73, 0.76], [0.36, 0.36, 0.42]], hoop: [0x9c9da4, 0x66686f], piste: 0x86868c, koker: { vorm: 'blok', keer: 1, buiten: 0x8f9ab4, binnen: 0xffffff, rand: 0xffb42a, licht: 0x7ae8ff, teken: (g, w, h) => plaatwand(g, w, h, '#5a6274', '#8a92a6', '#7ae8ff') } },
  snoep: { glinster: 1, goot: [0xff9ccc, 0xffffff], dak: 0xff7ab8, stof: [[1.12, 0.9, 1.0], [0.88, 0.5, 0.7]], hoop: [0xffeef7, 0xffb0d6], piste: 0xffd2e6, koker: { buiten: 0xff8ac4, binnen: 0xffffff, rand: 0xffffff, licht: 0xfff0b8, teken: (g, w, h) => schuin(g, w, h, ['#ff6fae', '#fff4fa']) } },
  spook: { goot: [0x6f5f8e, 0xff8a1f], dak: 0x4a3a5e, stof: [[0.86, 0.78, 1.02], [0.42, 0.34, 0.62]], hoop: [0xd8d0e6, 0x8f82aa], piste: 0xb39a80, koker: { vorm: 'blok', buiten: 0x4c4260, binnen: 0xffffff, rand: 0xff8a1f, licht: 0xffa63a, teken: (g, w, h) => keien(g, w, h) } },
  speel: { goot: [0xffc24a, 0xe5352b], dak: 0xe5352b, stof: [[1.05, 0.94, 0.76], [0.76, 0.56, 0.4]] }, wolken: { goot: [0xffe4f2, 0xffb42a], dak: 0xffb0d8 },
  regenboog: { glinster: 1, goot: [0xfff2fb, 0xff5fa8], koker: { keer: 1, buiten: 0xfff4ff, binnen: 0xffffff, rand: 0xffd65a, licht: 0xffffff, teken: (g, w, h) => ['#ff4a5a', '#ff9a2a', '#ffd83a', '#4ad868', '#3aa8ff', '#9a5cff'].forEach((k, i) => { g.fillStyle = k; g.fillRect(i * w / 6, 0, w / 6 + 1, h); }) } },
  vuurwerk: { glinster: 1, goot: [0xffd76a, 0xff4fa8], dak: 0x3a2a6a, stof: [[1.15, 0.95, 0.6], [0.8, 0.4, 0.7]], hoop: [0xffe08a, 0xd84a9a], piste: 0x6a5ab0 },
  bijen: { goot: [0xffc83a, 0xa8620a], dak: 0xc88a1a, stof: [[1.12, 1.0, 0.5], [0.72, 0.62, 0.2]], hoop: [0x9ad84a, 0x4a9a2a], piste: 0xc8e07a }, kasteel: { goot: [0xa8b0c0, 0xc8322b], dak: 0x5a4a8a, stof: [[1.0, 0.9, 0.7], [0.6, 0.48, 0.34]], hoop: [0xf0cf72, 0xb8862e], piste: 0xb8a888 },
  vulkaan: { goot: [0x5c4a48, 0xff6a1a], dak: 0x4a3432, stof: [[0.66, 0.6, 0.6], [0.3, 0.25, 0.27]], hoop: [0x9a8c88, 0x5e524f], piste: 0xa08c84 },
};
function plaatwand(g, w, h, a, b, l) { g.fillStyle = a; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let k = 0; k < 2; k++) { const x = i * w / 8, y = k * h / 2; g.fillStyle = b; g.fillRect(x + 4, y + 4, w / 8 - 8, h / 2 - 8); g.fillStyle = a; for (const [p, q] of [[10, 10], [w / 8 - 14, 10], [10, h / 2 - 14], [w / 8 - 14, h / 2 - 14]]) g.fillRect(x + p, y + q, 4, 4); if ((i + k) % 3 === 0) { g.fillStyle = l; g.fillRect(x + w / 16 - 14, y + h / 4 - 3, 28, 6); } } }
function schuin(g, w, h, kl) { g.fillStyle = kl[1]; g.fillRect(0, 0, w, h); g.fillStyle = kl[0]; for (let i = -4; i < 8; i++) { g.beginPath(); const x = i * w / 4; g.moveTo(x, 0); g.lineTo(x + w / 8, 0); g.lineTo(x + w / 8 + w / 4, h); g.lineTo(x + w / 4, h); g.fill(); } }
function keien(g, w, h) { g.fillStyle = '#2a2238'; g.fillRect(0, 0, w, h); for (let r = 0; r < 6; r++) for (let i = -1; i < 9; i++) { const u = 0.8 + 0.4 * gok(i * 3 + r, r), x = (i + (r % 2) * 0.5) * w / 8; g.fillStyle = `rgb(${92 * u | 0},${80 * u | 0},${116 * u | 0})`; g.fillRect(x + 3, r * h / 6 + 3, w / 8 - 6, h / 6 - 6); } g.strokeStyle = 'rgba(230,224,245,.5)'; g.lineWidth = 2; for (const [x, y] of [[0, 0], [w, 0], [w / 2, h]]) for (let k = 1; k < 6; k++) { g.beginPath(); g.arc(x, y, k * 16, 0, 6.3); g.stroke(); } }
for (const k in KL) Object.assign(SET[k], KL[k]); SET.wormgat = { ...SET.ruimte, goot: [0xc4b0ff, 0x5affe0] };
const PISTE = { water: 'water' };   // deze piste wijkt af van haar wereld: in het waterpark liggen waterdingen
export const thema = (W) => { const k = PISTE[W.basis] || W.mood; return !W.arena && Object.hasOwn(SET, k) ? k : null; };
export const zonderSneeuw = (W) => !!thema(W);
export const set = (W) => SET[thema(W)] || null;
export const vlokVan = (W) => (set(W) || {}).vlok || 'vlok';   // wat er langs de rails hangt

// ---------- namen ----------
const BAL = { tomaat: 'Tomaat', cactus: 'Cactusbal', taart: 'Taart', flipper: 'Flipperbal', kokos: 'Kokosnoot', bot: 'Bot', meloen: 'Meloen', slijm: 'Slijmbal', maan: 'Maansteen', tover: 'Toverbal', pompoen: 'Pompoen', stuiter: 'Stuiterbal', water: 'Waterballon', verf: 'Verfbal', kool: 'Steenkool', lava: 'Lavabal', oliebol: 'Oliebol', pollen: 'Stuifmeelbal', bout: 'Kippenbout' };
const PLAS = { modder: 'Modder', zand: 'Drijfzand', knikkers: 'Knikkers', olie: 'Olie', slijm: 'Slijm', stroop: 'Stroop', regen: 'Regenplas', verf: 'Verf', lava: 'Lava', sop: 'Zeepsop', limonade: 'Limonade', honing: 'Honing', soep: 'Erwtensoep' };
const STORM = { stro: 'Strostorm', zand: 'Zandstorm', confetti: 'Confetti', blad: 'Bladerstorm', stof: 'Stofstorm', ster: 'Sterrenstorm', spikkel: 'Spikkelstorm', regen: 'Plensbui', as: 'Asregen', pollen: 'Pollenstorm' };
const ROL = { hooi: 'Hooibaal', rots: 'Rotsblok', circus: 'Reuzenbal', flipper: 'Flipperbal', ei: 'Reuzenei', meteoor: 'Meteoor', tover: 'Snoepbal', pompoen: 'Pompoen', skippy: 'Skippybal', wolk: 'Donderwolk', verf: 'Verfbal', lava: 'Lavabrok', strand: 'Strandbal', disco: 'Discobal', appel: 'Reuzenappel', kanon: 'Kanonskogel' };

// ---------- plaatjes voor het itemvak (48 bij 48) ----------
const svg = (x) => `<svg viewBox="0 0 48 48">${x}</svg>`, drie = (x) => [[12, 22], [22, 22], [17, 4]].map(([a, b]) => `<g transform="translate(${a - 10} ${b}) scale(.5)">${x}</g>`).join('');
const cirkel = (k, x = '') => `<circle cx="24" cy="24" r="17" fill="${k}"/>${x}`, glans = '<ellipse cx="17" cy="15.500" rx="5" ry="3.200" fill="#fff" opacity=".75" transform="rotate(-28 17 15.500)"/>';
const BROK = 'M10 17l9-10 14 2 8 12-4 14-13 7-14-6-4-10z';
const TEKEN = {
  tomaat: '<ellipse cx="24" cy="27" rx="17.500" ry="15" fill="#e2331f"/><ellipse cx="16" cy="22" rx="4.500" ry="3" fill="#ff9a84"/><path d="M24 15l-9-4 4 7-4 5 9-3 9 3-4-5 4-7z" fill="#3f9b2e"/><path d="M24 15V7" stroke="#3f9b2e" stroke-width="3.200" stroke-linecap="round"/>',
  cactus: '<path d="M24 2v6M24 40v6M2 24h6M40 24h6M8.400 8.400l4.300 4.300M35.300 35.300l4.300 4.300M39.600 8.400l-4.300 4.300M12.700 35.300l-4.300 4.300" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/>' + cirkel('#4fa23f', '<path d="M17 9q-6 15 0 30M24 8v32M31 9q6 15 0 30" fill="none" stroke="#2f7a2c" stroke-width="2.300"/><circle cx="24" cy="10" r="5.500" fill="#ff6fb0"/><circle cx="24" cy="10" r="2.200" fill="#ffd23a"/>'),
  taart: '<path d="M6 29h36v9q0 4-4 4H10q-4 0-4-4z" fill="#e7a45a"/><path d="M6 27h36v6q-3 5-6 0-3 5-6 0-3 5-6 0-3 5-6 0-3 5-6 0-3 5-6 0z" fill="#fff"/><path d="M6 28q0-11 18-11t18 11z" fill="#fff"/><circle cx="24" cy="12" r="6.500" fill="#e5352b"/><circle cx="21.500" cy="10" r="1.900" fill="#ffb0a8"/>',
  flipper: cirkel('#aeb9c9', '<path d="M8.200 18a17 17 0 0 1 31.600 0q-15.800 7-31.600 0z" fill="#f2f7fd"/><path d="M8 30a17 17 0 0 0 32 0q-16 6-32 0z" fill="#6c7890"/>' + glans),
  kokos: cirkel('#8a5a34', '<path d="M12 14q12-6 24 0M9 21q15-7 30 0M9 30q15 6 30 0M13 36q11 5 22 0" fill="none" stroke="#6b4224" stroke-width="2"/><g fill="#33200f"><circle cx="18.500" cy="21" r="3"/><circle cx="29.500" cy="21" r="3"/><circle cx="24" cy="29.500" r="3"/></g>'),
  bot: '<g transform="rotate(-42 24 24)" fill="#fff3d8"><rect x="9" y="19.500" width="30" height="9" rx="3"/><circle cx="8" cy="18.500" r="6"/><circle cx="8" cy="29.500" r="6"/><circle cx="40" cy="18.500" r="6"/><circle cx="40" cy="29.500" r="6"/><path d="M12 26.500h24" stroke="#e0c794" stroke-width="2" stroke-linecap="round"/></g>',
  meloen: '<ellipse cx="24" cy="24" rx="19" ry="15.500" fill="#55b23f"/><path d="M12 13q-7 11 0 22M19 9.500q-4 14 0 29M29 9.500q4 14 0 29M36 13q7 11 0 22" fill="none" stroke="#23701f" stroke-width="3.200" stroke-linecap="round"/><ellipse cx="17" cy="15" rx="4.500" ry="2.200" fill="#d4f5bd" opacity=".8"/>',
  slijm: '<path d="M7 27Q7 9 24 9t17 18q0 6-3 8-2.500 6-5.500 0-3 6-6 0-3 8-6 0-3 5-6 0-7.500 0-7.500-8z" fill="#6ee04a"/><circle cx="17.500" cy="22" r="5" fill="#fff"/><circle cx="30.500" cy="22" r="5" fill="#fff"/><circle cx="18.500" cy="23" r="2.300" fill="#16202e"/><circle cx="29.500" cy="23" r="2.300" fill="#16202e"/><path d="M20 30q4 3 8 0" stroke="#2f8a1c" stroke-width="2.400" fill="none" stroke-linecap="round"/>',
  maan: cirkel('#c3c9d6', '<g fill="#98a0b2"><circle cx="17" cy="19" r="5"/><circle cx="31" cy="16" r="3"/><circle cx="29.500" cy="30" r="5.500"/><circle cx="16" cy="32" r="2.600"/></g>'),
  tover: cirkel('#ff5fa8', '<g fill="none" stroke="#fff" stroke-width="4.600" stroke-linecap="round">' + [0, 72, 144, 216, 288].map((a) => `<path d="M24 24q1-9 9-12" transform="rotate(${a} 24 24)"/>`).join('') + '</g>' + glans),
  pompoen: '<ellipse cx="24" cy="28" rx="19" ry="14.500" fill="#f57c14"/><ellipse cx="24" cy="28" rx="9" ry="14.500" fill="#ffa03c"/><path d="M24 15q0-6 5-9" stroke="#4a8a2e" stroke-width="4.200" fill="none" stroke-linecap="round"/><path d="M12.500 26l6-5 2.500 7zM35.500 26l-6-5-2.500 7zM12 32q12 10 24 0l-4 .800-2.500-2.200-3 2.600-2.500-2.400-2.500 2.400-3-2.600-2.500 2.200z" fill="#3a1a08"/>',
  stuiter: cirkel('#ff4a4a', '<path d="M8 18q16 9 32 0v6q-16 9-32 0z" fill="#ffd23a"/><path d="M7.200 25q16.800 9 33.600 0-.200 3-1.200 6-15.600 8-31.200 0-1-3-1.200-6z" fill="#2f8cff"/>' + glans),
  water: '<path d="M24 41c10 0 15.500-7.500 15.500-17S33 6 24 6 8.500 14.500 8.500 24 14 41 24 41z" fill="#34b4ff"/><path d="M19.500 45h9L24 39z" fill="#1c8fe0"/><path d="M15 21q1-8 8-10" stroke="#e2f6ff" stroke-width="3.800" fill="none" stroke-linecap="round"/>',
  verf: cirkel('#8a5cff', '<path d="M7 24A17 17 0 0 1 24 7q3 8-3 10.500t-4 8Q12 28 7 24z" fill="#ff5fa8"/><path d="M41 24a17 17 0 0 1-17 17q-3-8 3-10t5-8q6-2 9 1z" fill="#ffc928"/><circle cx="31" cy="14.500" r="4.400" fill="#45d86a"/>' + glans),
  kool: `<path d="${BROK}" fill="#2b2f38"/><path d="M19 7l4 11 10-9zM23 18l18 3-4 14zM23 18L10 36l14 6z" fill="#474d5c"/><path d="M19 7l4 11-13-1z" fill="#6a7284"/>`,
  lava: `<path d="${BROK}" fill="#3a2422"/><path d="M19 7l4 11-8 8 5 14M23 18l10 5-2 10 6 2" stroke="#ff7a1a" stroke-width="3.400" fill="none" stroke-linejoin="round"/><path d="M19 7l4 11-8 8" stroke="#ffd23a" stroke-width="1.400" fill="none"/>`,
  oliebol: '<path d="M8 27q-3-9 5-13 3-8 12-7 8-3 12 5 7 4 4 13 1 10-9 12-7 7-15 2-9-1-9-12z" fill="#b8702a"/><path d="M13 18q8-11 22-3 5 5 3 8-7-5-12-2-8-4-13-3z" fill="#fff8ee"/><g fill="#5a2c10"><ellipse cx="17" cy="29" rx="2.600" ry="2"/><ellipse cx="29" cy="27" rx="2.600" ry="2"/><ellipse cx="24" cy="36" rx="2.600" ry="2"/><ellipse cx="35" cy="33" rx="2" ry="1.600"/></g><g fill="#fff"><circle cx="13" cy="24" r="1.200"/><circle cx="22" cy="25" r="1.200"/><circle cx="34" cy="26" r="1.200"/><circle cx="20" cy="33" r="1.100"/></g>',
  pollen: '<circle cx="38.5" cy="24.0" r="4.6" fill="#f0a818"/><circle cx="36.6" cy="31.2" r="4.6" fill="#f0a818"/><circle cx="31.2" cy="36.6" r="4.6" fill="#f0a818"/><circle cx="24.0" cy="38.5" r="4.6" fill="#f0a818"/><circle cx="16.8" cy="36.6" r="4.6" fill="#f0a818"/><circle cx="11.4" cy="31.2" r="4.6" fill="#f0a818"/><circle cx="9.5" cy="24.0" r="4.6" fill="#f0a818"/><circle cx="11.4" cy="16.8" r="4.6" fill="#f0a818"/><circle cx="16.7" cy="11.4" r="4.6" fill="#f0a818"/><circle cx="24.0" cy="9.5" r="4.6" fill="#f0a818"/><circle cx="31.2" cy="11.4" r="4.6" fill="#f0a818"/><circle cx="36.6" cy="16.7" r="4.6" fill="#f0a818"/><circle cx="24" cy="24" r="14.5" fill="#ffc21a"/><circle cx="36.1" cy="27.2" r="3.4" fill="#fff0a0"/><circle cx="32.9" cy="32.8" r="3.4" fill="#ffd83a"/><circle cx="27.3" cy="36.1" r="3.4" fill="#ffd83a"/><circle cx="20.8" cy="36.1" r="3.4" fill="#fff0a0"/><circle cx="15.2" cy="32.9" r="3.4" fill="#ffd83a"/><circle cx="11.9" cy="27.3" r="3.4" fill="#ffd83a"/><circle cx="11.9" cy="20.8" r="3.4" fill="#fff0a0"/><circle cx="15.1" cy="15.2" r="3.4" fill="#ffd83a"/><circle cx="20.7" cy="11.9" r="3.4" fill="#ffd83a"/><circle cx="27.2" cy="11.9" r="3.4" fill="#fff0a0"/><circle cx="32.8" cy="15.1" r="3.4" fill="#ffd83a"/><circle cx="36.1" cy="20.7" r="3.4" fill="#ffd83a"/><circle cx="31.0" cy="24.0" r="3.4" fill="#ffd83a"/><circle cx="28.4" cy="29.5" r="3.4" fill="#ffd83a"/><circle cx="22.4" cy="30.8" r="3.4" fill="#fff0a0"/><circle cx="17.7" cy="27.0" r="3.4" fill="#ffd83a"/><circle cx="17.7" cy="21.0" r="3.4" fill="#ffd83a"/><circle cx="22.4" cy="17.2" r="3.4" fill="#fff0a0"/><circle cx="28.4" cy="18.5" r="3.4" fill="#ffd83a"/><circle cx="24.0" cy="24.0" r="3.4" fill="#fff0a0"/>',
  bout: '<g transform="rotate(-42 24 24)"><rect x="29" y="20.500" width="13" height="7" rx="3" fill="#fff3d8"/><circle cx="42" cy="20" r="4.400" fill="#fff3d8"/><circle cx="42" cy="28" r="4.400" fill="#fff3d8"/><path d="M4 24q0-14 13-14 10 0 17 10v8q-7 10-17 10-13 0-13-14z" fill="#c4641c"/><path d="M9 21q2-8 10-7 5 1 9 5" stroke="#f0a85a" stroke-width="3.600" fill="none" stroke-linecap="round"/></g>',
  // de grote rollers
  hooi: '<path d="M4 20l6 2M3 31l7-1M11 41l4-5M24 47v-6M44 18l-6 3M45 30l-7-2" stroke="#d9a62e" stroke-width="2.400" stroke-linecap="round"/><circle cx="24" cy="24" r="18" fill="#edbf45"/><path d="M24 24q3-4 6 0t-4 7-11-3 0-14 17 1 1 20-22 1" fill="none" stroke="#a97718" stroke-width="2.600" stroke-linecap="round"/>',
  rots: '<path d="M8 20L18 6l15 1 9 13-2 15-13 8-15-4-6-10z" fill="#8d8478"/><path d="M18 6l5 12 10-11zM23 18l19 2-2 15zM23 18l-9 21 13 4z" fill="#a89e90"/><path d="M18 6l5 12-15 2z" fill="#c6bdaf"/>',
  circus: cirkel('#e5352b', '<path d="M24 7a17 17 0 0 1 14.700 8.500L24 24zM41 24a17 17 0 0 1-8.500 14.700L24 24zM15.500 38.700A17 17 0 0 1 7 24h17z" fill="#ffd23a"/><circle cx="24" cy="24" r="6.500" fill="#2f6bff"/>' + glans),
  ei: '<ellipse cx="24" cy="25" rx="14.500" ry="19" fill="#fff4dc"/><g fill="#58b56c"><circle cx="18" cy="17" r="4"/><circle cx="30" cy="24" r="4.800"/><circle cx="19" cy="33" r="4.200"/><circle cx="28" cy="11" r="2.200"/></g><ellipse cx="16.500" cy="25" rx="2" ry="4" fill="#fff"/>',
  meteoor: '<path d="M20 30Q28 6 46 3 40 12 44 20q-6 0-8 8z" fill="#ff8a1f"/><path d="M22 30q6-14 17-20-2 7 0 12-5 2-7 9z" fill="#ffd23a"/><circle cx="19" cy="30" r="14" fill="#5a4a52"/><g fill="#3c3038"><circle cx="14" cy="27" r="3.600"/><circle cx="24" cy="33" r="4.200"/><circle cx="15" cy="37" r="2.200"/></g>',
  skippy: '<path d="M16 12Q12 2 16 2t4 9zM32 12q4-10 0-10t-4 9z" fill="#ff8a1f" stroke="#c85e0a" stroke-width="1.600"/><circle cx="24" cy="27" r="17.500" fill="#ff8a1f"/><circle cx="17.500" cy="23" r="2.800" fill="#3a1a08"/><circle cx="30.500" cy="23" r="2.800" fill="#3a1a08"/><path d="M15 30q9 9 18 0" stroke="#3a1a08" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="15" cy="17" rx="4" ry="2.400" fill="#ffd0a0" transform="rotate(-30 15 17)"/>',
  wolk: '<path d="M12 30a9 9 0 0 1 1.700-17.800A12.500 12.500 0 0 1 37 15a8 8 0 0 1 0 15z" fill="#7a86a8"/><path d="M12 30a9 9 0 0 1-4-3q16 4 34-1.500a8 8 0 0 1-5 4.500z" fill="#58638a"/><path d="M26 24l-9 12h6l-3 10 11-14h-6l4-8z" fill="#ffd23a"/>',
  disco: cirkel('#9aa8d8', '<g fill="#ffffff"><rect x="13" y="14" width="6" height="6"/><rect x="27" y="20" width="6" height="6"/><rect x="20" y="27" width="6" height="6"/></g><g fill="#ff6ab8"><rect x="20" y="14" width="6" height="6"/><rect x="13" y="27" width="6" height="6"/><rect x="34" y="20" width="5" height="6"/></g><g fill="#6ad8ff"><rect x="27" y="13" width="6" height="6"/><rect x="13" y="20.500" width="6" height="6"/><rect x="27" y="27" width="6" height="6"/></g><g fill="#ffd83a"><rect x="20" y="20.500" width="6" height="6"/><rect x="20" y="34" width="6" height="5"/><rect x="34" y="27" width="5" height="6"/></g><path d="M8 24h32M10 17h28M10 31h28M14 11h20M14 37h20M24 7v34M17 9v30M31 9v30" stroke="#4a5690" stroke-width="1.200" opacity=".7"/>') + '<path d="M24 1v6" stroke="#dfe6f6" stroke-width="3"/>',
  appel: '<path d="M24 15q5-6 12-4 9 4 7 16-3 16-13 17-3 0-6-2-3 2-6 2Q8 43 5 27 3 15 12 11q7-2 12 4z" fill="#e8312a"/><path d="M12 15q-5 5-3 13" stroke="#ffb0a0" stroke-width="3.600" fill="none" stroke-linecap="round"/><path d="M24 15q0-7 3-11" stroke="#6a3a14" stroke-width="3.400" fill="none" stroke-linecap="round"/><path d="M27 9q5-7 13-6-3 8-13 6z" fill="#5ab82a"/>',
  kanon: cirkel('#2b303c', '<circle cx="24" cy="24" r="17" fill="none" stroke="#4d5566" stroke-width="3"/><ellipse cx="17" cy="15.500" rx="5" ry="3.200" fill="#aab6cc" transform="rotate(-28 17 15.500)"/><path d="M9.500 31q14 8 29 0" stroke="#171a22" stroke-width="3" fill="none"/>'),
  strand: cirkel('#fff', '<path d="M24 24L24 7a17 17 0 0 1 14.700 8.500zM24 24l14.700 8.500A17 17 0 0 1 24 41zM24 24L9.300 32.500a17 17 0 0 1 0-17z" fill="#ff4a4a"/><path d="M24 24l14.700-8.500a17 17 0 0 1 0 17z" fill="#ffd23a"/><path d="M24 24L9.300 15.500A17 17 0 0 1 24 7z" fill="#2f8cff"/><circle cx="24" cy="24" r="3.500" fill="#fff"/>'),
};
const plas = (k, rand, x) => svg(`<ellipse cx="24" cy="29" rx="20.500" ry="12" fill="${k}" stroke="${rand}" stroke-width="2.500"/>${x}`), stip = (l) => l.map(([x, y, r, k]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${k}"/>`).join('');
const PLASICOON = {
  modder: plas('#7a4a22', '#a56a36', stip([[16, 27, 3.4, '#96602e'], [29, 32, 4.2, '#96602e'], [33, 25, 2.2, '#96602e'], [15, 26, 1.2, '#d6a878'], [28, 30.5, 1.4, '#d6a878']])),
  zand: plas('#d99a4a', '#ffe0a8', '<path d="M24 29q3-3 6 0t-6 4.500-12-4.500 10-7.500 18 5" fill="none" stroke="#a8682a" stroke-width="2.600" stroke-linecap="round"/>'),
  knikkers: svg(stip([[11, 32, 6, '#e5352b'], [23, 36, 6, '#2f8cff'], [36, 32, 6, '#ffc928'], [17, 22, 6, '#45d86a'], [30, 22, 6, '#b45cff'], [9.5, 30, 1.7, '#fff'], [21.5, 34, 1.7, '#fff'], [34.5, 30, 1.7, '#fff'], [15.5, 20, 1.7, '#fff'], [28.500, 20, 1.7, '#fff']])),
  olie: plas('#1b1d28', '#565d74', '<path d="M12 29q6-7 14-5t10 6" fill="none" stroke="#b45cff" stroke-width="2.600" stroke-linecap="round"/><path d="M16 33q8-5 16 0" fill="none" stroke="#3ad0c0" stroke-width="2.200" stroke-linecap="round"/>'),
  slijm: plas('#6ee04a', '#c6ff9a', stip([[15, 27, 3, '#a8f57c'], [29, 32, 3.8, '#a8f57c'], [33, 24, 2, '#a8f57c']])),
  stroop: plas('#a8521a', '#f0a04a', '<path d="M13 27q8-5 15-2" fill="none" stroke="#ffd29a" stroke-width="3" stroke-linecap="round"/>'),
  regen: plas('#4aa8f0', '#d6f0ff', '<ellipse cx="24" cy="29" rx="11" ry="6" fill="none" stroke="#d6f0ff" stroke-width="2"/><path d="M24 6q5 7 0 11-5-4 0-11z" fill="#d6f0ff"/>'),
  verf: plas('#ff5fa8', '#ffffff', '<ellipse cx="15" cy="30" rx="7" ry="4.500" fill="#ffc928"/><ellipse cx="31" cy="26" rx="7.500" ry="4.500" fill="#4ab8ff"/><ellipse cx="27" cy="35" rx="5" ry="2.800" fill="#45d86a"/>'),
  lava: plas('#ff6a1a', '#ffd23a', '<path d="M11 28l7-3 5 4 8-4 6 4" fill="none" stroke="#fff0a8" stroke-width="2.800" stroke-linejoin="round"/>'),
  limonade: plas('#ffb42a', '#fff0b0', stip([[14, 28, 3, '#fff6d0'], [23, 32, 3.600, '#fff6d0'], [32, 27, 2.800, '#fff6d0'], [27, 23, 1.800, '#fff'], [36, 32, 1.800, '#fff'], [18, 23, 1.600, '#fff']])), honing: plas('#f09a12', '#ffe08a', '<path d="M12 28q7-6 15-3" fill="none" stroke="#fff0b0" stroke-width="3.400" stroke-linecap="round"/><path d="M20 34q7 3 15-2" fill="none" stroke="#b86a06" stroke-width="2.400" stroke-linecap="round"/>'), soep: plas('#7ab82a', '#d8c08a', stip([[15, 27, 3, '#a8dc5a'], [27, 32, 3.400, '#a8dc5a'], [33, 25, 2.600, '#a8dc5a'], [22, 25, 2.600, '#ff9a5a'], [19, 33, 2, '#ff9a5a'], [36, 31, 1.800, '#ff9a5a']])),
  sop: plas('#8ae0ff', '#ffffff', stip([[14, 24, 6, '#fff'], [23, 20, 7, '#fff'], [33, 25, 5.500, '#fff'], [21, 18, 2, '#cdeeff'], [32, 23.500, 1.600, '#cdeeff']])),
};
const wolkje = (k, x) => svg(`<path d="M13 27a8 8 0 0 1 1.500-15.800A11 11 0 0 1 35 13.500 7 7 0 0 1 35 27z" fill="${k}"/>${x}`), veeg = (k) => `<path d="M6 32h30q5 0 5-4M10 38h22q5 0 5 4M4 25h9" fill="none" stroke="${k}" stroke-width="3" stroke-linecap="round"/>`, blaadje = (x, y, a, k) => `<path d="M0 0q6-6 12 0-6 6-12 0" transform="translate(${x} ${y}) rotate(${a})" fill="${k}"/>`;
const vijf = (x, y, r) => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; return `${i ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; }).join('')}z"/>`;
const STORMICOON = {
  stro: wolkje('#ffe9a8', '<path d="M8 33l9 3M20 32l10 2M33 32l7 4M12 41l10 1M27 40l9 3" stroke="#f2c23c" stroke-width="3" stroke-linecap="round"/>'),
  zand: wolkje('#f0c27c', veeg('#e0a04a')), stof: wolkje('#c9b8a4', veeg('#a08a72')),
  confetti: wolkje('#ffffff', [[9, 32, 20, '#ff4a4a'], [19, 34, -25, '#2f8cff'], [29, 31, 35, '#ffc928'], [38, 34, -15, '#45d86a'], [14, 41, 40, '#b45cff'], [25, 41, 10, '#ff8a2a'], [34, 41, -35, '#ff5fa8']].map(([x, y, a, k]) => `<rect x="${x}" y="${y}" width="6" height="4" rx="1" fill="${k}" transform="rotate(${a} ${x + 3} ${y + 2})"/>`).join('')),
  blad: wolkje('#a8d87c', blaadje(6, 34, 20, '#4fa23f') + blaadje(20, 33, -20, '#8fd24a') + blaadje(32, 34, 30, '#ff8a3a') + blaadje(12, 42, -10, '#8fd24a') + blaadje(27, 42, 15, '#4fa23f')),
  ster: wolkje('#8a7cff', `<g fill="#ffe45c">${vijf(12, 35, 5)}${vijf(24, 38, 6)}${vijf(37, 35, 5)}</g>`),
  spikkel: wolkje('#ffc6e0', '<g stroke-width="3.400" stroke-linecap="round"><path d="M10 33l4 3" stroke="#ff4a8a"/><path d="M21 32l-3 5" stroke="#4ab8ff"/><path d="M29 33l5 2" stroke="#ffc928"/><path d="M39 32l-2 5" stroke="#45d86a"/><path d="M13 42l5 1" stroke="#b45cff"/><path d="M27 41l-2 4" stroke="#ff8a2a"/></g>'),
  regen: wolkje('#8fa8d0', '<path d="M12 31l-4 9M21 31l-4 11M30 31l-4 9M38 31l-4 11" stroke="#5cc0ff" stroke-width="3.400" stroke-linecap="round"/>'),
  pollen: wolkje('#fff0a0', stip([[11, 34, 3.200, '#ffc21a'], [22, 38, 3.600, '#ffd83a'], [33, 34, 3.200, '#ffc21a'], [16, 43, 2.200, '#ffe88a'], [28, 44, 2.600, '#ffc21a'], [39, 41, 2.400, '#ffd83a']])),
  as: wolkje('#6a5c5c', stip([[12, 34, 2.8, '#ff8a3a'], [22, 38, 2.6, '#b8a8a0'], [32, 34, 2.8, '#ff8a3a'], [17, 43, 2.2, '#b8a8a0'], [28, 44, 2.2, '#ff8a3a'], [38, 40, 2.2, '#b8a8a0']])),
};
const BEL = svg('<circle cx="24" cy="24" r="18" fill="#7fd4ff" opacity=".42"/><circle cx="24" cy="24" r="18" fill="none" stroke="#fff" stroke-width="3"/><path d="M12.500 21q2-8 9.500-10" stroke="#fff" stroke-width="3.600" fill="none" stroke-linecap="round"/><path d="M31 37q3.500-2 5-5.500" stroke="#fff" stroke-width="2.600" fill="none" stroke-linecap="round"/>');
const vaart = '<path d="M1 44h11M4 38h5" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".85"/>';

// ---------- alles bij elkaar ----------
const HOOFD = (x) => t(x).toUpperCase();
// { bal, bal3, ijs, storm, lawine: naam en plaatje; roep: wat er in grote letters staat; los: een plek met los spul; doek: de storm over het beeld }, of null in een wereld met sneeuw
export function spullen(W) {
  const s = set(W); if (!s) return null; const N = { bal: BAL[s.bal], ijs: PLAS[s.plas], storm: STORM[s.storm], lawine: ROL[s.rol] };
  return {
    ...s, naam: { bal: t(N.bal), bal3: t(N.bal), ijs: t(N.ijs), storm: t(N.storm), lawine: t(N.lawine) },
    icoon: { bal: svg(TEKEN[s.bal]), bal3: svg(drie(TEKEN[s.bal])), ijs: PLASICOON[s.plas], storm: STORMICOON[s.storm], lawine: svg(`<g transform="translate(3 -1) scale(.94)">${TEKEN[s.rol]}</g>${vaart}`), schild: BEL },
    kreeg: { bal: HOOFD(N.bal) + '!', bal3: HOOFD(N.bal) + ' x3!', ijs: HOOFD(N.ijs) + '!', storm: HOOFD(N.storm) + '!', lawine: HOOFD(N.lawine) + '!' },
    gebruikt: { ijs: t('{0} GELEGD!', HOOFD(N.ijs)), storm: t('{0} LOS!', HOOFD(N.storm)), lawine: t('{0} LOS!', HOOFD(N.lawine)) }, komt: t('{0} KOMT!', HOOFD(N.lawine)), losTekst: t(s.los), doek: STORMDOEK[s.storm],
  };
}

// ---------- de storm over het beeld: twee lagen deeltjes die voorbijwaaien, en een waas langs de randen ----------
function gok(i, k) { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }
const laag = (n, k, deel) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">${Array.from({ length: n }, (_, i) => deel(12 + gok(i, k) * 216, 12 + gok(i, k + 1) * 216, gok(i, k + 2), i)).join('')}</svg>`)}")`;
const waas = (k, uit) => `radial-gradient(ellipse at 50% 46%, rgba(${k},.1) 0 22%, rgba(${k},${uit}) 84%)`;
const streep = (kl, w, l) => (x, y, r, i) => `<path d="M${x.toFixed(0)} ${y.toFixed(0)}l${(l * (0.6 + r * 0.6)).toFixed(0)} ${(-l * 0.2).toFixed(0)}" stroke="${kl[i % kl.length]}" stroke-width="${w}" stroke-linecap="round"/>`, bolletje = (kl, m) => (x, y, r, i) => `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(m * (0.6 + r * 0.8)).toFixed(1)}" fill="${kl[i % kl.length]}"/>`;
const STORMDOEK = {   // [lagen, 'waai' = opzij of 'val' = schuin naar beneden]; een woord = de klasse in de opmaak (zand, confetti, bladeren)
  zand: 'zand', confetti: 'confetti', blad: 'bladeren',
  get stro() { return { beeld: [laag(30, 1, streep(['#ffe08a', '#e8b93c', '#c9921e'], 3, 26)), laag(24, 5, streep(['#fff0b8', '#f2c23c'], 2, 18)), waas('214,164,60', 0.8)].join(','), waai: true }; },
  get stof() { return { beeld: [laag(30, 1, streep(['#d8c8b4', '#a08a72'], 2.4, 34)), laag(26, 5, bolletje(['#c9b8a4', '#8a7862'], 2.4)), waas('110,90,72', 0.86)].join(','), waai: true }; },
  get ster() { return { beeld: [laag(16, 1, (x, y, r) => `<g fill="#ffe45c">${vijf(x, y, 5 + r * 7)}</g>`), laag(18, 5, (x, y, r) => `<g fill="#ffffff">${vijf(x, y, 3 + r * 4)}</g>`), waas('66,44,150', 0.84)].join(','), waai: false }; },
  get spikkel() { return { beeld: [laag(34, 1, streep(['#ff4a8a', '#4ab8ff', '#ffc928', '#45d86a', '#b45cff', '#ffffff'], 5, 11)), laag(26, 5, streep(['#ff8ac0', '#8ad8ff', '#ffe07a'], 3.6, 8)), waas('255,176,216', 0.82)].join(','), waai: false }; },
  get regen() { return { beeld: [laag(34, 1, (x, y, r) => `<path d="M${x.toFixed(0)} ${y.toFixed(0)}l${(-6 - r * 5).toFixed(0)} ${(22 + r * 16).toFixed(0)}" stroke="#d6f0ff" stroke-width="2.600" stroke-linecap="round" opacity=".9"/>`), laag(30, 5, (x, y, r) => `<path d="M${x.toFixed(0)} ${y.toFixed(0)}l${(-4 - r * 3).toFixed(0)} ${(14 + r * 10).toFixed(0)}" stroke="#8accff" stroke-width="2" stroke-linecap="round"/>`), waas('70,104,160', 0.82)].join(','), waai: false }; },
  get pollen() { return { beeld: [laag(30, 1, bolletje(['#ffd83a', '#ffb81a', '#fff0a0'], 4.6)), laag(30, 5, bolletje(['#ffe88a', '#ffc21a'], 2.8)), waas('214,160,20', 0.78)].join(','), waai: true }; },
  get as() { return { beeld: [laag(30, 1, bolletje(['#ff8a3a', '#b8a8a0', '#ffb45c', '#8a7a76'], 3.4)), laag(30, 5, bolletje(['#d8c8c0', '#6a5c5c'], 2.4)), waas('60,38,36', 0.86)].join(','), waai: false }; },
};
