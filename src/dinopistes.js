// De Dinojungle (23 dec): zes pistes tussen dino's. Elke piste heeft één ding dat je navertelt:
// T-rexvlucht = hij zit achter je aan en de bomen vallen om; Apentempel = vang de banaan en gooi hem terug; Lianenbaan = van liaan naar liaan over een kloof;
// Langnekrug = over de staart, de rug en de nek van een langnek; Piranharivier = je slee is een vlot en de waterval komt dichterbij;
// Meteorietennacht = inslagen verlichten de weg en slaan nieuwe wegen open.
import { t } from './i18n.js';
import { val, kuip, ketting, splits, start, bocht, rand, grote, veer, einde, kort, railstuk, rij, recht, lianen, langnek } from './bouwstenen.js';

const rood = (g) => ({ c: 'red', ...g });
const stroom = (g) => ({ c: 'red', slope: 0.34, bank: 0.3, hw: 7.5, zone: 'water', ...g });
const tempel = (g) => ({ c: 'red', slope: 0.36, hw: 6.6, ...g, zone: 'tunnel' + (g.zone ? ' ' + g.zone : '') });
const bang = (g) => ({ ...g, zone: 'lawine' + (g.zone ? ' ' + g.zone : '') });   // de T-rex zit achter je aan
// een muur van basalt in de lengte (een gang afschermen), op `d` meter van het midden
const muur = (van, tot, d, om = 4.4) => rij('zuil', van, tot, om, d);
// de ingang van een gang, dicht met blokken die openspringen
const dicht = (o, a, b) => { const uit = []; for (let d = a; d <= b + 0.01; d += 2.6) uit.push(['bres', o, { d }]); return uit; };

export const dinoPistes = () => {
  const P = {
    // -------------------------------------------------------------------------------------------
    trex: {
      railKl: [0xff7a2a, 0xc23a08, 0.6, 0x5a4a2a], vBlauw: 108, super: 'raket', mood: 'jungle', licht: 'dag', jager: 'trex', jagerMaat: 3.4,
      name: t('T-rexvlucht'), btn: t('T-rex'), sub: t('de grond trilt, en hij heeft honger'), hook: t('blijf voor de T-rex'),
      course: [
        start(),
        { len: 96, turn: 25, c: 'blue', torii: [10], items: [74], pads: [[22, -4], [22, 4]], dier: [['tricera', 60, { phase: 0.15 }]], hoop: [[14, 13, 0, 2.7]], warn: [[38, 0, t('EEN DINO!')]] },
        val(80, 0.95),
        bocht(-60, 100, { items: [80] }),
        // 1. De grond trilt: bomen vallen om
        rood({ len: 130, slope: 0.32, hw: 7.5, dier: [['boomval', 52, { kant: 1 }], ['boomval', 104, { kant: -1 }]], pads: [[28, 0], [80, 3.4]], warn: [[2, 0, t('WAT TRILT DAAR?')]] }),
        // 2. Hij is los: rennen!
        bang(bocht(70, 110, { items: [84] })),
        bang(rand({ gap: 14 })), bang(val(110, 1.02)),
        bang(rood({ len: 120, turn: -30, slope: 0.36, dier: [['boomval', 58, { kant: -1, deel: 0.62 }], ['baby', 100, { phase: 0.3 }]], pads: [[24, 3.6], [84, 3.6]], items: [112], warn: [[4, 0, t('SNELLER!')]] })),
        bang(kuip({ len: 120, turn: -65, slope: 0.28, pads: [[40, -5], [90, -5]] })),
        ...railstuk('kurk', 1, 30, t('SPRING OP DE RUG!'), { zone: 'lawine' }).map(bang).map((g) => ({ ...g, zone: 'lawine' })),
        bang(rood({ len: 60, turn: 'recht' })),
        ...splits({ zone: 'lawine' }, { a: { dier: [['raptor', 6, { n: 2, len: 110, zwaai: 2.2 }]] }, c: { pads: [[30, 3]] } }),
        // 3. Dwars door het nest
        rood({ len: 110, turn: 20, slope: 0.3, hw: 8, zone: 'lawine', dier: [['dinoei', 34, { d: -3.4 }], ['dinoei', 52, { d: 0 }], ['dinoei', 70, { d: 3.4 }], ['baby', 88, { phase: 0.6, kant: -1 }]], items: [100], pads: [[14, -3.4]], warn: [[2, 0, t('HET NEST!')]] }),
        bang(bocht(-75, 110, { dier: [['tricera', 86, { d0: 3, phase: 0.4 }]] })),
        bang(veer()), bang(val(120, 0.88)),
        // 4. Alles valt om
        rood({ len: 190, turn: 35, slope: 0.36, hw: 7.5, zone: 'lawine', dier: [['boomval', 54, { kant: 1 }], ['boomval', 104, { kant: -1 }], ['boomval', 154, { kant: 1, deel: 0.64 }]], pads: [[30, -3.4], [80, 3.4], [130, -3.4]], items: [176], warn: [[2, 0, t('ALLES VALT OM!')]] }),
        bang(bocht(40, 90)),
        grote(t('SPRING, HIJ KAN DAT NIET!'), { gap: 24, zone: 'lawine' }),
        val(140, 1.05),
        { len: 90, turn: -25, c: 'red', dier: [['ptero', 30], ['ptero', 58, { phase: 0.5, kant: -1 }]], pads: [[20, 3], [70, -3]], items: [80] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    apen: {
      railKl: [0xffc928, 0xffa010, 0.8, 0x4a6a3a], vBlauw: 105, super: 'bliksem', mood: 'jungle', licht: 'avond', decor: 'apen',
      name: t('Apentempel'), btn: t('Apen'), sub: t('apen, valkuilen en draaiende beelden'), hook: t('vang de banaan en gooi hem terug'),
      course: [
        start(),
        { len: 100, turn: -25, c: 'blue', torii: [10], items: [84], pads: [[22, 4], [22, -4]], dier: [['aap', 62, { kant: -1 }]], hoop: [[12, 12, 0, 2.7]], warn: [[2, 0, t('VANG DE BANAAN!')]] },
        val(80, 0.95),
        bocht(65, 100, { items: [80] }),
        rood({ len: 90, slope: 0.32, dier: [['aap', 44, { kant: 1 }], ['aap', 78, { kant: -1 }]], pads: [[20, 0], [60, 3.4]] }),
        // 1. De tempel in: valkuilen
        tempel({ len: 130, turn: -30, dier: [['luik', 40, { d: -3.4, phase: 0.37 }], ['luik', 40, { d: 0.4, phase: 0.87 }], ['luik', 82, { d: -3.2, phase: 0.2 }], ['luik', 82, { d: 0.6, phase: 0.7 }], ['aap', 112, { kant: 1 }]], pads: [[26, 4], [60, 4], [98, 3]], warn: [[2, 0, t('DE TEMPEL IN!')]] }),
        // 2. Het draaiende beeld
        tempel({ len: 100, turn: 50, bank: 0.35, hw: 7.5, dier: [['totem', 50, { phase: 0 }]], pads: [[24, 4.4], [76, 4.4]], items: [90], warn: [[2, 0, t('HET BEELD DRAAIT!')]] }),
        tempel({ len: 90, turn: -20, slope: 0.4, dier: [['aap', 40, { kant: -1, goed: false }], ['aap', 70, { kant: 1, goed: false }]], pads: [[20, 0], [56, 0]], warn: [[2, 0, t('KOKOSNOTEN!')]] }),
        rand({ gap: 14 }), val(100, 1.0),
        ...railstuk('golf', -1, -20, t('DE SLANGENRAIL!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['aap', 24, { kant: 1 }]] }, b: { dier: [['papegaai', 80]] }, c: { gates: [[30, 0]] } }),
        // 3. Drie beelden na elkaar
        tempel({ len: 170, turn: -45, bank: 0.3, hw: 7.5, dier: [['totem', 40, { d: -2 }], ['totem', 86, { d: 2, kant: -1, phase: 0.3 }], ['totem', 132, { d: -2, phase: 0.6 }]], pads: [[20, 4.4], [64, -4.4], [110, 4.4], [154, 0]], items: [104], warn: [[2, 0, t('DRIE BEELDEN!')]] }),
        kuip({ len: 120, turn: 75, slope: 0.28, pads: [[40, 5], [90, 5]], items: [66] }),
        veer(), val(120, 0.85),
        bocht(-55, 100, { dier: [['aap', 88, { kant: 1 }]] }),
        // 4. De apen worden boos
        rood({ len: 150, turn: 25, slope: 0.36, dier: [['aap', 36, { kant: 1, goed: false }], ['aap', 62, { kant: -1 }], ['aap', 88, { kant: 1, goed: false }], ['aap', 114, { kant: -1, goed: false }], ['aap', 140, { kant: 1 }]], pads: [[24, -3], [74, 3], [126, 0]], items: [50], warn: [[2, 0, t('DE APEN ZIJN BOOS!')]] }),
        grote(t('OVER DE TEMPEL!')),
        val(130, 1.05),
        ketting(100, 'red', 0.36, 3, { turn: 30, dier: [['papegaai', 50], ['papegaai', 76, { phase: 0.5, kant: -1 }]] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    liaan: {
      railKl: [0x58c83a, 0x1f8a1a, 0.5, 0x5a4a2a], vBlauw: 108, super: 'vleugels', mood: 'jungle', licht: 'ochtend', decor: 'liaan',
      name: t('Lianenbaan'), btn: t('Lianen'), sub: t('van liaan naar liaan over de kloof'), hook: t('laat los in de gouden ring'),
      course: [
        start(),
        { len: 90, turn: 20, c: 'blue', torii: [10], items: [70], pads: [[24, -4], [24, 4]], dier: [['papegaai', 50]], hoop: [[12, 12, 0, 2.7]] },
        val(80, 0.95),
        // 1. De eerste lianen: drie keer slingeren
        ...lianen(3, [1, 0, 1], t('TIK = LOSLATEN!'), {}, { dier: [['dinoei', 78, { d: 0 }]] }),
        bocht(-60, 100, { items: [80] }),
        rood({ len: 90, slope: 0.34, dier: [['papegaai', 26], ['papegaai', 46, { phase: 0.4, kant: -1 }], ['aap', 74, { kant: 1 }]], pads: [[16, 3.4], [60, -3.4]] }),
        kuip({ len: 120, turn: 70, slope: 0.28, pads: [[40, 5], [90, 5]] }),
        // 2. Vier lianen boven de rivier
        ...lianen(4, [2, 1, 0, 1], t('VOLG HET GOUD!'), {}, { dier: [['dinoei', 70, { d: -3 }], ['dinoei', 84, { d: 3 }]] }),
        bocht(30, 100, { dier: [['tricera', 82, { phase: 0.55 }]], items: [24] }),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['papegaai', 22]] }, b: { dier: [['aap', 82, { kant: -1 }]] } }),
        ketting(110, 'red', 0.36, 3, { turn: -40, items: [96] }),
        rand(), val(110, 1.0),
        ...railstuk('slang', -1, 30, t('DE SLANG!')),
        bocht(-55, 100, { items: [70] }),
        veer(), val(120, 0.85),
        // 3. Vijf lianen, tot aan de finish
        ...lianen(5, [1, 2, 1, 0, 1], t('VIJF LIANEN!'), {}, { dier: [['dinoei', 76, { d: 0 }]] }),
        { len: 90, turn: 25, c: 'red', dier: [['papegaai', 24], ['papegaai', 40, { phase: 0.5 }], ['papegaai', 60, { phase: 0.2, kant: -1 }]], pads: [[16, 3], [70, -3]], items: [80] },
        ...einde({ torii: [20] }),
      ],
      short: kort({ snow: [[16, 26], [240, 260]] }),
    },
    // -------------------------------------------------------------------------------------------
    langnek: {
      railKl: [0x4aa8d8, 0x1a5a9a, 0.4, 0x5a4a2a], vBlauw: 108, super: 'vleugels', mood: 'jungle', licht: 'dag', decor: 'langnek',
      name: t('Langnekrug'), btn: t('Langnek'), sub: t("over de rug van een langnek"), hook: t('spring van zijn kop'),
      course: [
        start(),
        { len: 100, turn: -25, c: 'blue', torii: [10], items: [80], pads: [[22, 4], [22, -4]], dier: [['tricera', 58, { phase: 0.15 }]], hoop: [[12, 12, 0, 2.7]] },
        val(80, 0.95),
        bocht(55, 100, { items: [80] }),
        // 1. De eerste langnek
        ...langnek(t('DE LANGNEK OP!')),
        bocht(-70, 110, { items: [84], dier: [['baby', 60, { phase: 0.4 }]] }),
        rood({ len: 90, slope: 0.34, dier: [['ptero', 30], ['ptero', 56, { phase: 0.5, kant: -1 }]], pads: [[18, 3.4], [70, -3.4]], warn: [[2, 0, t('VLIEGENDE DINO’S!')]] }),
        kuip({ len: 120, turn: 60, slope: 0.28, pads: [[40, 5], [90, 5]] }),
        // 2. De tweede draait terwijl je erop rijdt
        ...langnek(t('NOG EENTJE!'), { turn: 12 }),
        ...railstuk('toren', 1, -30, t('LANGS DE NEKKEN!')),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['ptero', 24]] }, c: { pads: [[30, 3]] } }),
        // 3. Onder de buik door
        rood({ len: 130, turn: 20, slope: 0.3, hw: 9, dier: [['brachio', 40, { phase: 0.4 }], ['brachio', 92, { phase: 0.2 }]], pads: [[22, 0], [68, 0], [112, 0]], items: [120], warn: [[2, 0, t('TUSSEN DE POTEN DOOR!')]] }),
        bocht(-75, 110, { dier: [['tricera', 88, { d0: -3, phase: 0.31 }]] }),
        veer(), val(120, 0.88),
        ketting(100, 'red', 0.36, 3, { turn: 25, dier: [['ptero', 60, { phase: 0.3 }]] }),
        // 4. De grootste van allemaal
        ...langnek(t('DE GROOTSTE!'), {}, { len: 130 }),
        { len: 90, turn: -20, c: 'red', dier: [['dinoei', 30, { d: -2.6 }], ['dinoei', 50, { d: 2.6 }], ['baby', 66]], pads: [[18, 2.6], [76, 0]], items: [82] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    piranha: {
      railKl: [0xff9a2a, 0xc85a08, 0.6, 0x4a5a5a], vBlauw: 112, super: 'bliksem', mood: 'jungle', licht: 'avond', decor: 'piranha',
      name: t('Piranharivier'), btn: t('Piranha'), sub: t('je slee is een vlot en de waterval komt dichterbij'), hook: t('blijf in de stroomversnelling'),
      course: [
        start(),
        { len: 80, turn: 20, c: 'blue', torii: [10], items: [62], pads: [[22, -4], [22, 4]], hoop: [[12, 12, 0, 2.7]] },
        val(70, 0.9),
        // 1. Het water op: de stroomversnelling
        stroom({ len: 140, turn: -30, stroom: [[10, 134, 3.6, 62]], dier: [['rots', 44, { d: -5 }], ['rots', 78, { d: 5 }], ['piranha', 104, { d: 1 }]], pads: [[70, -3.6]], items: [126], warn: [[2, 0, t('VOLG DE STROOM!')]] }),
        stroom({ len: 110, turn: 60, bank: 0.42, dier: [['piranha', 28, { d: 3 }], ['piranha', 40, { d: 0, phase: 0.4 }], ['piranha', 52, { d: -3, phase: 0.7 }], ['kolk', 86, { d: -2.4 }]], pads: [[70, 4]], warn: [[2, 0, t("PIRANHA’S!")]] }),
        // 2. De eerste waterval
        stroom({ len: 36, slope: 0, bank: 0, jump: 30, pads: [[8, 0]], warn: [[2, 0, t('EEN WATERVAL!')]] }), val(90, 0.95, { zone: 'water' }),
        stroom({ len: 150, turn: -60, bank: 0.4, stroom: [[8, 146, 3.4, 74]], dier: [['stam', 4, { len: 140 }], ['kolk', 76, { d: 3.4 }], ['rots', 112, { d: 5.8 }]], pads: [[54, -4]], items: [134] }),
        ...railstuk('laag', 1, 30, t('DE BOOMBRUG!'), { zone: 'water' }),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({ zone: 'water' }, { a: { dier: [['piranha', 20, { d: -2 }], ['piranha', 28, { d: 2, phase: 0.5 }]] }, c: { pads: [[30, 3]] } }),
        // 3. De tweede waterval: groter
        stroom({ len: 140, turn: 25, stroom: [[8, 136, 3.8, 58]], dier: [['kolk', 40, { d: 4 }], ['kolk', 84, { d: -4 }], ['piranha', 62, { d: 0 }], ['piranha', 104, { d: 2, phase: 0.5 }]], items: [118], pads: [[24, 0]], warn: [[2, 0, t('HOOR JE DAT?')]] }),
        stroom({ len: 40, slope: 0, bank: 0, jump: 34, pads: [[10, 0]] }), val(120, 1.05, { zone: 'water' }),
        kuip({ len: 130, turn: -80, slope: 0.28, zone: 'water', pads: [[44, -5], [96, -5]], items: [70] }),
        veer({ zone: 'water' }), val(120, 0.85, { zone: 'water' }),
        stroom({ len: 110, turn: 55, bank: 0.42, dier: [['kroko', 60, { phase: 0.2 }], ['piranha', 84, { d: 2 }], ['piranha', 94, { d: -1, phase: 0.5 }]], pads: [[40, 4]], items: [96] }),
        // 4. De grote waterval
        stroom({ len: 120, turn: -20, slope: 0.4, stroom: [[6, 116, 3, 50]], dier: [['rots', 40, { d: 4 }], ['rots', 40, { d: -4 }], ['rots', 80, { d: 0 }]], pads: [[60, 0], [100, 0]], warn: [[2, 0, t('DE GROTE WATERVAL!')]] }),
        stroom({ len: 40, slope: 0, bank: 0, jump: 34, big: true, pads: [[10, 0]] }), val(160, 1.1, { zone: 'water' }),
        { len: 80, turn: 'recht', c: 'red', zone: 'water', items: [66] },
        ...einde({ torii: [20] }),
      ],
      short: kort({ snow: [[16, 26], [240, 260]] }),
    },
    // -------------------------------------------------------------------------------------------
    meteoor: {
      railKl: [0xff5a1a, 0xff2a00, 0.9, 0x3a3436], vBlauw: 108, super: 'vuur', mood: 'jungle', licht: 'nacht', night: true, decor: 'meteoor',
      name: t('Meteorietennacht'), btn: t('Meteoor'), sub: t('inslagen verlichten de weg'), hook: t('neem de weg die openspringt'),
      course: [
        start(),
        { len: 100, turn: 25, c: 'blue', torii: [10], items: [84], pads: [[22, -4], [22, 4]], dier: [['inslag', 66]], hoop: [[12, 12, 0, 2.7]] },
        val(80, 0.95),
        bocht(-65, 100, { items: [80] }),
        // 1. Het regent vuur
        rood({ len: 120, slope: 0.34, dier: [['inslag', 30], ['inslag', 62, { d: 2 }], ['inslag', 96, { d: -2 }]], pads: [[16, 3.4], [80, -3.4]], warn: [[2, 0, t('HET REGENT VUUR!')]] }),
        // 2. De eerste muur springt open
        rood({ len: 150, slope: 0.36, hw: 10, dier: [...dicht(36, 3.6, 8.9), ...muur(40, 124, 1.6), ['rots', 70, { d: -6 }], ['raptor', 24, { n: 2, len: 110, d: -4.4, zwaai: 2 }]], pads: [[60, 5.8], [88, 5.8], [116, 5.8]], items: [140], warn: [[2, 5, t('NIEUWE WEG!')]] }),
        bocht(70, 110, { items: [84] }),
        rand({ gap: 14 }), val(110, 1.02),
        // 3. De roedel
        rood({ len: 160, turn: -40, slope: 0.34, hw: 8, dier: [['raptor', 6, { n: 4, len: 150 }], ['inslag', 90], ['inslag', 134]], pads: [[34, -3.6], [110, -3.6]], items: [70], warn: [[2, 0, t('RAPTORS!')]] }),
        ...railstuk('lus', 1, 35, t('OVER DE KRATER!')),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['inslag', 24]] }, b: { dier: [['raptor', 10, { n: 2, len: 90 }]] } }),
        // 4. De lavavelden
        rood({ len: 130, turn: -30, slope: 0.34, zone: 'lava', dier: [['inslag', 40], ['inslag', 84, { d: 2 }]], pads: [[22, 0], [62, 3.4], [106, -3.4]], items: [120] }),
        kuip({ len: 130, turn: 80, slope: 0.28, pads: [[44, 5], [96, 5]] }),
        veer(), val(120, 0.88, { dier: [['inslag', 90]] }),
        // 5. Twee muren: links en rechts
        rood({ len: 230, turn: -20, slope: 0.36, hw: 10, dier: [...dicht(34, 3.6, 8.9), ...muur(38, 96, 1.6), ...dicht(134, -8.9, -3.6), ...muur(138, 200, -1.6), ['inslag', 70, { d: -4 }], ['raptor', 120, { n: 2, len: 100, d: 5, zwaai: 1.6 }]], pads: [[56, 5.8], [84, 5.8], [156, -5.8], [184, -5.8]], items: [114], warn: [[2, 5, t('KIES JE WEG!')]] }),
        grote(t('OVER DE KRATER!')),
        val(140, 1.05),
        { len: 90, turn: -25, c: 'red', dier: [['inslag', 30], ['inslag', 60]], pads: [[20, -3], [70, 3]], items: [82] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
  };
  for (const id in P) P[id].course = recht(P[id].course);
  return P;
};
