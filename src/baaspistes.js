// De baaspistes (23 dec): één per berg, alleen voor het gevecht met de baas van die berg (baas.js). Ze zijn korter dan een gewone piste (±75 s) en gebouwd rond
// het vechten: brede velden waar je ziet wat hij gooit en plaats hebt om uit te wijken, een blok met munitie voor elk veld, en daartussen een val, een sprong of
// een kombocht om op adem te komen (daar gooit hij niets). De binnenweg blijft: wie hem haalt, komt met een volle boost vlak achter de baas weer op de piste.
// Een veld is de plek voor zijn truc, een ketting is de plek om hem te rammen.
import { t } from './i18n.js';
import { val, kuip, ketting, splits, start, bocht, rand, grote, veer, einde, kort, rij, recht, duinen, wig } from './bouwstenen.js';
const snel = () => kort({ mid: [...wig(-1), { len: 20, c: 'black', pads: [[4, 0]] }, ...wig(1)] });   // de binnenweg met een boostplaat in het midden: wie hem durft, haalt de baas in

const s1 = (x) => Math.sign(x) || 1;
// een veld: breed en rood, met een rij blokken en twee platen
const veld = (len, turn = 0, x = {}) => ({ len, turn, c: 'red', slope: 0.3, hw: 7.8, bank: Math.abs(turn) > 20 ? 0.24 : 0, items: [Math.round(len * 0.34)], pads: [[Math.round(len * 0.62), s1(turn) * 4.4]], ...x });
const inzet = (x = {}) => ({ len: 100, turn: 12, c: 'blue', hw: 7.6, items: [44], pads: [[20, -3.6], [20, 3.6], [84, 0]], ...x });   // vlak na de start: meteen munitie
const slot = (len, turn, x = {}) => ({ len, turn, c: 'red', slope: 0.34, hw: 7.6, items: [Math.round(len * 0.3)], pads: [[18, -3], [Math.round(len * 0.55), 3], [len - 14, 0]], ...x });   // de eindsprint
const terug = (len = 60, x = {}) => ({ len, turn: 'recht', c: 'red', hw: 7.6, ...x });   // terug recht naar beneden, voor de splitsing

export const baasPistes = () => {
  const P = {
    // ------------------------------------------------------------------------------------------- Sneeuwberg: de skischool
    bsneeuw: {
      baas: 'sneeuw', decor: 'school', railKl: [0xff5ac8, 0xffc928, 0.4, 0xffffff], vBlauw: 100, super: 'vuur', mood: 'sneeuw', licht: 'dag',
      name: t('De Skileraar'), btn: t('Baas'), sub: t('versla de baas van de Sneeuwberg'), hook: t('hij zet zijn kegels waar jij wil rijden'),
      course: [
        start({ hw: 7.6 }), inzet(),
        val(90, 0.95),
        veld(130, -40),
        bocht(55, 100),
        grote(t('SPRING!')), val(110, 1.0),
        veld(130, 30),
        kuip({ len: 110, turn: -60, slope: 0.28, pads: [[40, -5], [84, -5]] }),
        terug(70),
        ...splits({}, {}),
        ketting(110, 'red', 0.36, 3.2, { turn: -25, hw: 7.6 }),
        veld(150, 45, { items: [44, 120] }),
        rand({ gap: 12 }), val(100, 0.95),
        bocht(-60, 100, { items: [80] }),
        veld(120, 25),
        veer(), val(110, 0.85),
        slot(130, 15),
        ...einde({ torii: [20] }),
      ],
      short: snel(),
    },
    // ------------------------------------------------------------------------------------------- Boerenberg: modder, melkbussen en rollend hooi
    bboer: {
      baas: 'boer', decor: 'alm', railKl: [0x8a5a30, 0x3a1c08, 0.2, 0xfff6ea], vBlauw: 100, super: 'vuur', mood: 'boer', licht: 'avond',
      name: t('De Boze Boer'), btn: t('Baas'), sub: t('versla de baas van de Boerenberg'), hook: t('hij rolt zijn hooi recht op je af'),
      course: [
        start({ hw: 7.6 }), inzet({ torii: [10], turn: -14 }),
        val(90, 0.95),
        veld(140, 45, { dier: [...rij('bus', 100, 108, 4, -3)] }),
        bocht(-60, 100),
        ketting(110, 'red', 0.36, 3.4, { hw: 7.6, turn: 20 }),
        veld(130, 35, { hoop: [[100, 12, -4.6, 2.2, 'modder']] }),
        grote(t('OVER DE SLOOT!'), { gap: 12 }), val(110, 1.0),
        terug(90, { items: [30] }),
        ...splits({}, { a: { hoop: [[24, 12, -3.4, 2.4, 'modder']] }, c: { pads: [[30, 3]] } }),
        veld(130, -40, { dier: [...rij('bus', 96, 108, 4, 4)] }),
        kuip({ len: 120, turn: 70, slope: 0.28, pads: [[40, 5], [90, 5]] }),
        veld(140, -45, { items: [40, 116] }),
        rand(), val(100, 0.95),
        bocht(55, 100, { items: [80] }),
        veld(110, -20, { hoop: [[80, 12, 3.6, 2.4, 'modder']] }),
        slot(130, 10),
        ...einde({ torii: [20] }),
      ],
      short: snel(),
    },
    // ------------------------------------------------------------------------------------------- Toverberg: het spookbos bij volle maan
    btover: {
      baas: 'tover', decor: 'spook', railKl: [0x8dff5a, 0x4dff20, 1.1, 0x7a4fd0], vBlauw: 100, super: 'bliksem', mood: 'spook', night: true,
      name: t('De Sneeuwheks'), btn: t('Baas'), sub: t('versla de baas van de Toverberg'), hook: t('haar flesjes maken een kikker van je'),
      course: [
        start({ hw: 7.6 }), inzet({ turn: 16 }),
        val(90, 0.95),
        veld(130, -45),
        bocht(60, 100),
        rand({ gap: 12 }), val(90, 1.0),
        veld(140, 30, { items: [40, 112] }),
        kuip({ len: 110, turn: -65, slope: 0.28, pads: [[40, -5], [84, -5]] }),
        terug(80, { items: [30] }),
        ...splits({}, {}),
        veld(130, 40),
        ketting(110, 'red', 0.36, 3.2, { turn: -30, hw: 7.6 }),
        grote(t('SPRING!')), val(110, 1.0),
        bocht(-55, 100, { items: [80] }),
        veld(140, 40),
        veer(), val(110, 0.85),
        slot(130, -10),
        ...einde({}),
      ],
      short: snel(),
    },
    // ------------------------------------------------------------------------------------------- IJsberg: bevroren meren in de sneeuwstorm
    bijs: {
      baas: 'ijs', decor: 'mammoet', railKl: [0x9fe8ff, 0x3ac8ff, 0.5, 0x7a4a26], vBlauw: 100, super: 'ijs', mood: 'poolzee', licht: 'storm',
      name: t('De Yeti'), btn: t('Baas'), sub: t('versla de baas van de IJsberg'), hook: t('zijn sneeuwballen groeien terwijl ze rollen'),
      course: [
        start({ hw: 7.6 }), inzet({ turn: -14 }),
        val(90, 1.0),
        veld(140, 35, { zone: 'ijs' }),
        bocht(-60, 100),
        veld(130, 25),
        grote(t('OVER DE SPLEET!'), { gap: 16 }), val(120, 1.05),
        kuip({ len: 120, turn: 60, slope: 0.28, pads: [[40, 5], [90, 5]] }),
        terug(80, { items: [30] }),
        ...splits({}, {}),
        veld(150, -45, { zone: 'ijs', items: [44, 120] }),
        ketting(110, 'red', 0.38, 3.2, { turn: 30, hw: 7.6 }),
        rand({ gap: 14 }), val(100, 1.0),
        bocht(60, 100, { items: [80] }),
        veld(140, -40),
        bocht(-40, 80),
        slot(140, 30),
        ...einde({ torii: [20] }),
      ],
      short: snel(),
    },
    // ------------------------------------------------------------------------------------------- Woestijn: duinen bij zonsondergang
    bwoestijn: {
      baas: 'woestijn', decor: 'oase', railKl: [0xffd23a, 0xff8a10, 0.6, 0x2ad8c8], vBlauw: 105, super: 'raket', mood: 'woestijn', licht: 'avond',
      name: t('De Kamelenkoning'), btn: t('Baas'), sub: t('versla de baas van de Woestijn'), hook: t('zijn kameel spuwt recht op je scherm'),
      course: [
        start({ hw: 7.6 }), inzet({ turn: 14 }),
        val(90, 0.95),
        veld(140, -40),
        ...duinen(3, 20),
        { len: 50, c: 'red', hw: 7.6, items: [24] },
        bocht(60, 100),
        veld(130, -35),
        kuip({ len: 110, turn: 50, slope: 0.28, pads: [[40, 5], [84, 5]] }),
        terug(80, { items: [30] }),
        ...splits({}, {}),
        veld(150, 45, { zone: 'zandstorm', items: [44, 120] }),
        grote(t('OVER HET ZAND!')), val(110, 1.0),
        bocht(-65, 100, { items: [80] }),
        ketting(110, 'red', 0.36, 3.2, { hw: 7.6, turn: 15 }),
        veld(140, -20),
        rand(), val(90, 0.95),
        slot(130, 25),
        ...einde({ torii: [20] }),
      ],
      short: snel(),
    },
    // ------------------------------------------------------------------------------------------- Zwarte Berg: de graat, met de afgrond ernaast
    bzwart: {
      baas: 'zwart', decor: 'kabel', railKl: [0x23262e, 0x000000, 0, 0xffc21a], vBlauw: 105, super: 'raket', mood: 'zwart', licht: 'avond',
      name: t('De Gekke Berggeit'), btn: t('Baas'), sub: t('versla de baas van de Zwarte Berg'), hook: t('hij beukt je zo van de berg'),
      course: [
        start({ hw: 7.4 }), inzet({ turn: 0, hw: 7.4 }),
        val(90, 1.0),
        veld(150, -30, { hw: 7, cliff: 'R', pads: [[100, -4]] }),
        bocht(55, 100),
        veld(150, 25, { hw: 7, cliff: 'L', pads: [[96, 4]], items: [40, 126] }),
        grote(t('OVER DE KLOOF!'), { gap: 18 }), val(120, 1.05),
        bocht(-55, 100, { items: [80] }),
        terug(80),
        ...splits({}, {}),
        veld(160, 35, { hw: 7, cliff: 'R', pads: [[104, -4]], items: [44, 130] }),
        ketting(110, 'red', 0.38, 3.2, { turn: -20 }),
        rand({ gap: 14 }), val(110, 1.0),
        kuip({ len: 110, turn: -55, slope: 0.28, pads: [[40, -5], [84, -5]] }),
        veld(150, 45, { hw: 7, cliff: 'L', pads: [[98, 4]] }),
        slot(140, 10, { hw: 7 }),
        ...einde({}),
      ],
      short: snel(),
    },
    // ------------------------------------------------------------------------------------------- Kermis: door de botsautohal, bij nacht
    bkermis: {
      baas: 'kermis', decor: 'achtbaan', railKl: [0xff5a9e, 0xff2a7a, 0.9, 0xffd23a], vBlauw: 105, super: 'raket', mood: 'kermis', licht: 'nacht', night: true,
      name: t('De Kermisdirecteur'), btn: t('Baas'), sub: t('versla de baas van de Kermis'), hook: t('niet elk vraagteken is er een'),
      course: [
        start({ hw: 7.6 }), inzet({ turn: -16 }),
        val(90, 0.95),
        veld(140, 45),
        bocht(-60, 100),
        veld(130, 30),
        grote(t('HOOGGEËERD PUBLIEK!')), val(120, 1.0),
        ketting(110, 'red', 0.36, 3.2, { hw: 7.6, turn: -30 }),
        terug(80, { items: [30] }),
        ...splits({}, {}),
        veld(150, -40, { items: [44, 120] }),
        kuip({ len: 120, turn: 65, slope: 0.28, pads: [[40, 5], [90, 5]] }),
        veld(140, -25),
        veer(), val(120, 0.88),
        bocht(-55, 100, { items: [80] }),
        veld(130, 40),
        slot(140, 10),
        ...einde({ torii: [20] }),
      ],
      short: snel(),
    },
    // ------------------------------------------------------------------------------------------- Wereldberg: het dak van de wereld, bij zonsondergang
    bwereld: {
      baas: 'wereld', decor: 'himal', railKl: [0xc9402f, 0x5a1010, 0.2, 0xffd23a], vBlauw: 110, super: 'raket', mood: 'himal', licht: 'avond',
      name: t('De Wereldkampioen'), btn: t('Baas'), sub: t('versla de baas van de Wereldberg'), hook: t('hij kent alle vuile trucs'),
      course: [
        start({ hw: 7.6 }), inzet({ turn: 14 }),
        val(100, 1.05),
        veld(140, -45),
        bocht(60, 100),
        veld(140, 30, { hw: 7, cliff: 'R', pads: [[96, -4]], items: [40, 118] }),
        grote(t('BOVEN DE WOLKEN!'), { gap: 18 }), val(130, 1.1),
        bocht(-60, 100, { items: [80] }),
        terug(80),
        ...splits({}, {}),
        veld(150, 45, { items: [44, 120] }),
        ketting(110, 'red', 0.38, 3.2, { hw: 7.6, turn: -25 }),
        rand({ gap: 16 }), val(110, 1.0),
        kuip({ len: 120, turn: -60, slope: 0.28, pads: [[40, -5], [90, -5]] }),
        veld(150, 40, { hw: 7, cliff: 'L', pads: [[98, 4]], items: [44, 124] }),
        veer(), val(120, 0.9),
        veld(120, -20),
        slot(150, 15),
        ...einde({ torii: [20] }),
      ],
      short: snel(),
    },
  };
  for (const id in P) P[id].course = recht(P[id].course);
  return P;
};
