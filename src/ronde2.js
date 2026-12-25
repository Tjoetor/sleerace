// Van 60 naar 100 pistes, ronde 2 (23 dec). Wat je van elke piste navertelt:
// Vuurwerk = op een vuurpijl de lucht in en ze ontploft onder je; Huskyrit = zes honden trekken je slee; Bijenkorf = door de honingraat met de hele zwerm achter je; Ridderkasteel = de katapult
// schiet je over de muur; Westerntrein = over het dak van een trein, en daarna komt diezelfde trein achter je aan.
// De regels van het nieuwe staan in kick9.js, wie er loopt in soorten9.js, het decor in wereld-vuurwerk.js en wereld-ronde2.js.
import { t } from './i18n.js';
import { val, kuip, ketting, splits, start, bocht, rand, grote, veer, einde, kort, railstuk, recht, kanonschot, spring } from './bouwstenen.js';
import { rood, bang, ijs, pijp } from './ronde1.js';

// het dak van een trein: elke wagon is een stuk van 44 m met een schansje op het einde, zo spring je van wagon naar wagon. x = wat er op elke wagon staat
const wagon = (x = {}) => ({ len: 44, c: 'red', slope: 0.1, hw: 4.7, jump: 36, bridge: true, vlot: [], zee: 'dal', rug: 'lijf', ...x });
const treindak = (tekst, wagons, na = {}) => [
  { len: 30, c: 'red', slope: 0.2, hw: 6, warn: [[2, 0, tekst]] },
  { len: 40, c: 'red', slope: 0.3, hw: 4.7, bridge: true, vlot: [], zee: 'dal', rug: 'staart', pads: [[26, 0, 2]] },
  ...wagons.map(wagon),
  { len: 26, c: 'red', slope: 0.06, hw: 4.7, bridge: true, vlot: [], zee: 'dal', rug: 'nek', pads: [[8, 0, 2]] },
  { len: 34, c: 'red', slope: 0, hw: 4.2, jump: 28, big: true, bridge: true, vlot: [], zee: 'dal', rug: 'kop' },
  val(120, 1.0, na),
];

export const ronde2 = () => {
  const P = {
    // =========================================================================================== Kermis
    vuurwerk: {
      railKl: [0xffd23a, 0xff8a10, 1.2, 0xff4fd8], vBlauw: 110, super: 'raket', mood: 'vuurwerk', licht: 'nacht', jager: 'lont',
      name: t('Vuurwerk'), btn: t('Vuurwerk'), sub: t('het is hier elke nacht oudjaar'), hook: t('vlieg mee op een vuurpijl'),
      course: [
        start(),
        { len: 92, turn: 22, c: 'blue', torii: [10], items: [74], pads: [[22, -4], [22, 4]], dier: [['vuurfontein', 52, { d: -2.8, phase: 0 }], ['vuurfontein', 52, { d: 2.8, phase: 0.5 }]] },
        val(80, 0.98),
        bocht(-62, 100, { items: [80] }),
        // 1. Een laan van fonteinen: om en om aan en uit
        rood({ len: 130, turn: 18, slope: 0.32, hw: 8, dier: [['vuurfontein', 30, { d: 0, phase: 0 }], ['vuurfontein', 56, { d: -3.4, phase: 0.5 }], ['vuurfontein', 56, { d: 3.4, phase: 0 }], ['vuurfontein', 84, { d: 0, phase: 0.5 }], ['vonkbal', 106, { d: 0 }]], pads: [[42, -4.4], [70, 4.4]], items: [120], warn: [[2, 0, t('DOOR DE VONKEN!')]] }),
        // 2. De lont brandt: blijf hem voor tot aan de vuurpijl
        bang(bocht(64, 110, { items: [84] })),
        bang(rand()), bang(val(110, 1.02)),
        bang(rood({ len: 130, turn: -46, slope: 0.35, hw: 8, bank: 0.2, dier: [['gil', 30, { phase: 0.1 }], ['gil', 66, { phase: 0.5, kant: -1 }], ['gil', 100, { phase: 0.8 }]], pads: [[34, -4], [84, 4]], items: [116] })),
        // 3. Erop en eraan: de pijl neemt je mee, en boven alles ontploft ze
        ...kanonschot(t('OP DE VUURPIJL!'), 236, [[0.2, 0], [0.3, -2.6], [0.4, 0], [0.5, 2.6], [0.62, 0], [0.74, -2.6], [0.86, 1]], { lift: 125, slope: 0.4, schiet: 'pijl', vang: 'vonkbal' }),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6]] }, c: { dier: [['grondbloem', 22, { phase: 0.2 }]] } }),
        // 4. Zonnewielen
        rood({ len: 150, turn: -44, slope: 0.33, hw: 8.5, bank: 0.25, dier: [['zonwiel', 34, { d: -3 }], ['zonwiel', 72, { d: 3, phase: 0.4, kant: -1 }], ['zonwiel', 110, { d: -2.4, phase: 0.2 }]], pads: [[34, 4.6], [72, -4.4], [110, 4.6]], items: [136], warn: [[2, 0, t('ZONNEWIELEN!')]] }),
        // 5. De kurken knallen
        ...spring('kurk', [[-2.6], [2.6], [0, 2.4]], t('DE KURKEN KNALLEN!')), val(120, 0.8),
        kuip({ len: 130, turn: 76, slope: 0.3, pads: [[44, 5], [94, 5]], dier: [['vonkbal', 70, { d: 4.4 }], ['vonkbal', 112, { d: 4.4 }]] }),
        ...railstuk('lus', -1, -30, t('DE VUURSLANG!')),
        // 6. Gillende keukenmeiden
        rood({ len: 160, turn: -36, slope: 0.34, hw: 8.5, bank: 0.2, dier: [['gil', 26, { phase: 0.2 }], ['gil', 50, { phase: 0.7, kant: -1 }], ['grondbloem', 76, { phase: 0.4 }], ['gil', 98, { phase: 0.45 }], ['gil', 122, { phase: 0.9, kant: -1 }]], pads: [[38, 4.4], [88, -4.4], [138, 4.4]], items: [148], warn: [[2, 0, t('GILLENDE KEUKENMEIDEN!')]] }),
        ketting(110, 'red', 0.38, 3, { turn: 30 }),
        // 7. Aftellen, en dan alles tegelijk
        grote(t('BIJNA TWAALF UUR!')), val(150, 1.06),
        rood({ len: 100, turn: 10, hw: 8, dier: [['vuurfontein', 30, { d: -4.4, phase: 0 }], ['vuurfontein', 30, { d: 4.4, phase: 0 }], ['vonkbal', 44, { d: 0 }], ['vuurfontein', 62, { d: -4.4, phase: 0.3 }], ['vuurfontein', 62, { d: 4.4, phase: 0.3 }], ['vonkbal', 78, { d: 0 }]], pads: [[18, 0], [90, 0]] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Sneeuwberg
    husky: {
      railKl: [0x9a5a2a, 0x3a1e0a, 0.15, 0xfff2d8], vBlauw: 104, super: 'ijs', mood: 'sneeuw', licht: 'avond',
      name: t('Huskyrit'), btn: t('Husky'), sub: t('zes honden trekken je slee'), hook: t('hou je goed vast'),
      course: [
        start(),
        { len: 84, turn: -16, c: 'blue', torii: [10], items: [66], pads: [[22, -4], [22, 4]], hoop: [[40, 13, 0, 2.6]] },
        val(80, 0.95),
        // 1. Zes husky's voor je slee: harder dan een zwarte piste
        rood({ len: 120, turn: 20, slope: 0.28, hw: 8, span: [[16, 456]], gates: [[70, 3.4], [100, -3.4]], warn: [[2, 0, t('PAK HET TOUW!')]] }),
        rood({ len: 130, turn: -66, slope: 0.3, hw: 8.5, bank: 0.35, ruk: [[34, 1], [96, -1]], dier: [['worst', 66, { d: -3 }]], pads: [[66, 4]], items: [116] }),
        rood({ len: 130, turn: 56, slope: 0.32, hw: 8.5, bank: 0.3, ruk: [[50, -1]], dier: [['worst', 74, { d: 3 }], ['worst', 108, { d: 3.4 }]], pads: [[30, 4.4]] }),
        rood({ len: 96, turn: -10, slope: 0.3, hw: 8, dier: [['worst', 30, { d: 0 }]], pads: [[62, 0]] }),
        rand({ gap: 16 }), val(110, 1.02),
        // 2. Het meer: ijsvissers met hun wakken
        ijs({ len: 150, turn: 20, hw: 9, dier: [['ijsvisser', 30, { d: -4.2 }], ['wak', 30, { d: -1.9 }], ['ijsvisser', 62, { d: 4.4 }], ['wak', 62, { d: 2.1 }], ['wak', 92, { d: -2.6 }], ['ijsvisser', 92, { d: -4.9 }], ['ijsvisser', 122, { d: 3.2 }], ['wak', 122, { d: 0.9 }]], pads: [[44, 3.6], [78, -3.6], [108, 4]], items: [138], warn: [[2, 0, t('IJSVISSERS!')]] }),
        kuip({ len: 130, turn: -74, slope: 0.3, pads: [[44, -5], [94, -5]] }),
        ...railstuk('slang', 1, 14, t('OVER DE BOOMSTAM!')),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6]] }, b: { dier: [['hondenslee', 6, { n: 1, len: 92, zwaai: 1.4 }]] } }),
        // 3. De andere spannen
        rood({ len: 176, turn: -40, slope: 0.33, hw: 9, bank: 0.25, dier: [['hondenslee', 6, { n: 3, len: 168 }]], pads: [[36, -5], [84, 5], [134, -5]], items: [160], warn: [[2, 0, t('ZIJ HEBBEN OOK HONDEN!')]] }),
        ...[veer(), val(120, 0.86)],
        bocht(66, 110, { items: [84] }),
        rood({ len: 130, turn: -20, slope: 0.34, hw: 8, dier: [['eland', 40, { phase: 0.1 }], ['eland', 74, { phase: 0.6 }], ['stam', 6, { n: 2, len: 116, zwaai: 2 }]], pads: [[24, 3.6], [94, -3.6]], items: [118], warn: [[2, 0, t('ELANDEN!')]] }),
        ketting(110, 'red', 0.38, 3, { turn: 24 }),
        // 4. En met de honden naar huis
        rood({ len: 130, turn: -60, slope: 0.31, hw: 8.5, bank: 0.35, span: [[14, 330]], ruk: [[74, 1]], dier: [['worst', 52, { d: -3.4 }], ['worst', 108, { d: 2.8 }]], pads: [[92, -4.4]], warn: [[2, 0, t('NOG EEN KEER!')]] }),
        rood({ len: 120, turn: 64, slope: 0.33, hw: 8.5, bank: 0.35, ruk: [[30, -1], [84, 1]], dier: [['worst', 58, { d: 3.6 }]], pads: [[100, 4.4]] }),
        rood({ len: 96, turn: -10, slope: 0.3, hw: 8, dier: [['worst', 30, { d: 0 }], ['worst', 60, { d: -2 }]] }),
        grote(t('SPRING, HONDEN!')), val(140, 1.04),
        rood({ len: 80, turn: 'recht', pads: [[20, -3], [64, 3]], items: [70] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Boerenberg
    bijen: {
      railKl: [0x5ab82a, 0x1a4a0a, 0.25, 0xffe85a], vBlauw: 106, super: 'vleugels', mood: 'bijen', licht: 'dag', jager: 'zwerm', jachten: true, jachtK: 0.85,
      name: t('Bijenkorf'), btn: t('Bijen'), sub: t('zo klein als een mier tussen de bloemen'), hook: t('blijf uit de honing'),
      course: [
        start(),
        { len: 92, turn: 20, c: 'blue', torii: [10], items: [74], pads: [[22, -4], [22, 4]], dier: [['lieveheer', 54, { phase: 0.2 }]] },
        val(80, 0.96),
        bocht(-52, 100, { items: [80] }),
        // 1. Onder de bloemen door: rupsen, mieren en dauwdruppels
        rood({ len: 146, turn: 24, slope: 0.32, hw: 8, dier: [['rups', 30, { phase: 0.1 }], ['dauw', 48, { d: -3.2 }], ['mier', 72, { phase: 0.4, kant: -1 }], ['dauw', 92, { d: 3.2 }], ['rups', 116, { phase: 0.6, kant: -1 }]], pads: [[16, 3.6], [60, -3.8], [104, 3.8]], items: [134], warn: [[2, 0, t('RUPSEN!')]] }),
        rand(), val(100, 0.98),
        // 2. De korf in: de honing plakt
        rood({ len: 30, slope: 0.3, pads: [[14, 0]], warn: [[2, 0, t('DE KORF IN!')]] }),
        pijp({ len: 140, turn: -62, hoop: [[34, 15, -2.6, 2.4, 'honing'], [66, 15, 2.6, 2.4, 'honing'], [100, 15, -2.6, 2.4, 'honing']], dier: [['dauw', 122, { d: 0 }]], pads: [[28, 2.8], [60, -2.8], [94, 2.8]], items: [130] }),
        pijp({ len: 130, turn: 86, hoop: [[22, 15, 2.6, 2.4, 'honing'], [56, 15, -2.6, 2.4, 'honing'], [90, 15, 2.4, 2.4, 'honing']], pads: [[16, -2.8], [50, 2.8], [84, -2.8]] }),
        // 3. Oei: ze hebben je gezien
        bang(rood({ len: 40, slope: 0.34 })),
        bang(rand()), bang(val(120, 1.04)),
        bang(rood({ len: 130, turn: -50, slope: 0.35, hw: 8, bank: 0.25, dier: [['bij', 30, { phase: 0.2 }], ['bij', 62, { phase: 0.6, kant: -1 }], ['bij', 96, { phase: 0.9 }]], pads: [[38, -4.2], [84, 4.2]], items: [116] })),
        ...railstuk('slang', 1, 0, t('OVER DE GRASSPRIET!'), { zone: 'lawine' }).map((g) => ({ ...g, zone: 'lawine' })),
        bang(rood({ len: 60, turn: 'recht' })),
        ...splits({ zone: 'lawine' }, { a: { hoop: [[24, 12, 4, 2.4, 'honing']] }, c: { dier: [['mier', 22, { phase: 0.3 }]] } }),
        // 4. In het water raken ze je kwijt
        rood({ len: 84, turn: 14, slope: 0.3, hw: 8.5, zone: 'lawine water', dier: [['dauw', 40, { d: 0 }]], pads: [[26, -3]], warn: [[2, 0, t('ONDERDUIKEN!')]] }),
        // 5. Van bloem naar bloem
        ...spring('bloem', [[-2.6], [2.6], [0, 2.4]], t('VAN BLOEM NAAR BLOEM!')), val(120, 0.8),
        bocht(-70, 110, { items: [84] }),
        // 6. Een beer wil ook honing
        rood({ len: 140, turn: 30, slope: 0.33, hw: 8.5, dier: [['beer', 40, { phase: 0.1 }], ['lieveheer', 72, { phase: 0.4 }], ['mier', 104, { phase: 0.6 }]], hoop: [[58, 13, -4.4, 2, 'honing'], [118, 13, 4.4, 2, 'honing']], pads: [[22, 4.4], [86, -4.4]], items: [132], warn: [[2, 0, t('EEN BEER!')]] }),
        kuip({ len: 130, turn: 76, slope: 0.3, pads: [[44, 5], [94, 5]] }),
        // 7. Aan een pluisje naar beneden
        rood({ len: 44, slope: 0.03, pads: [[30, 0, 2.6, 'veer', 'pluis']], warn: [[2, -3, t('PAK EEN PLUISJE!')]] }), val(130, 0.86, { dier: [['dauw', 70, { d: -3 }], ['dauw', 104, { d: 3 }]] }),
        ketting(110, 'red', 0.38, 3, { turn: -40 }),
        grote(t('VAN HET BLAD!'), { gap: 18 }), val(150, 1.05),
        rood({ len: 90, turn: 'recht', dier: [['rups', 30, { phase: 0.3 }], ['dauw', 52, { d: 3 }], ['mier', 70, { phase: 0.7 }]], pads: [[18, 0], [80, -3]], items: [84] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Toverberg
    kasteel: {
      railKl: [0xc8322b, 0x8a1010, 0.4, 0xffd76a], vBlauw: 106, super: 'bliksem', mood: 'kasteel', licht: 'avond', jager: 'ridderz',
      name: t('Ridderkasteel'), btn: t('Kasteel'), sub: t('over de slotgracht en door de ridderzaal'), hook: t('de katapult schiet je over de muur'),
      course: [
        start(),
        { len: 92, turn: -20, c: 'blue', torii: [10], items: [74], pads: [[22, -4], [22, 4]], dier: [['wacht', 50, { d: -2 }], ['wacht', 50, { d: 2 }]] },
        val(80, 0.96),
        bocht(62, 100, { items: [80] }),
        // 1. Het toernooi: ridders met een lans komen recht op je af
        rood({ len: 176, turn: -24, slope: 0.32, hw: 8.5, dier: [['ridder', 14, { d: -4, zwaai: 0.5 }], ['ridder', 14, { d: 4, zwaai: 0.5, phase: 0.5 }], ['kwintijn', 62, { d: 0 }], ['kwintijn', 116, { d: 0 }]], pads: [[34, 0], [88, 0], [138, 0]], items: [162], warn: [[2, 0, t('HET TOERNOOI!')]] }),
        kuip({ len: 120, turn: -62, slope: 0.3, pads: [[40, -5], [86, -5]] }),
        // 2. De katapult, en je ziet het kasteel van boven
        ...kanonschot(t('IN DE KATAPULT!'), 184, [[0.24, 0], [0.4, -3], [0.56, 2.4], [0.72, 0], [0.88, -2]], { lift: 140, slope: 0.5, schiet: 'katapult' }),
        // 3. De binnenplaats: hekken die op en neer gaan
        rood({ len: 130, turn: 44, slope: 0.31, hw: 7.5, dier: [['valhek', 40, { phase: 0.1 }], ['wacht', 62, { d: -3 }], ['wacht', 62, { d: 3 }], ['valhek', 96, { phase: 0.6 }]], pads: [[22, 0], [76, 0], [112, 0]], items: [124], warn: [[2, 0, t('ONDER HET HEK DOOR!')]] }),
        bocht(-56, 100, { dier: [['wacht', 42, { d: -1.7 }], ['wacht', 45, { d: 0 }], ['wacht', 42, { d: 1.7 }]] }),
        { len: 60, turn: 'recht', c: 'red', pads: [[24, 0]] },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6]] }, c: { dier: [['wacht', 24, { d: -2 }], ['wacht', 24, { d: 2 }]] } }),
        // 4. Tussen de torens
        ...railstuk('toren', -1, 0, t('TUSSEN DE TORENS!')),
        // 5. De ridderzaal: harnassen op een rij, en eentje komt tot leven
        rood({ len: 30, slope: 0.3, pads: [[14, 0]], warn: [[2, 0, t('DE RIDDERZAAL!')]] }),
        pijp({ len: 150, turn: 56, dier: [['harnas', 26, { d: -2.4 }], ['harnas', 26, { d: 2.4 }], ['harnas', 58, { d: 0 }], ['harnas', 88, { d: -2.4 }], ['harnas', 88, { d: 2.4 }], ['harnas', 116, { d: 0 }]], pads: [[40, 2.4], [102, 2.4]], items: [138] }),
        bang(rood({ len: 40, slope: 0.34 })), bang(rand()), bang(val(120, 1.04)),
        bang(rood({ len: 130, turn: -56, slope: 0.35, hw: 8, bank: 0.3, dier: [['wacht', 34, { d: 0 }], ['kwintijn', 66, { d: 2.6 }], ['wacht', 98, { d: -2 }], ['wacht', 98, { d: 2 }]], pads: [[46, -4.2], [84, 4.2]], items: [116] })),
        bang(kuip({ len: 130, turn: 66, slope: 0.3, pads: [[44, 5], [94, 5]] })),
        bang(ketting(110, 'red', 0.38, 3, { turn: -24 })),
        // 6. Van de hoogste toren
        grote(t('VAN DE KASTEELMUUR!'), { gap: 24, zone: 'lawine' }), val(150, 1.06),
        rood({ len: 100, turn: 10, hw: 8, dier: [['kwintijn', 36, { d: -3 }], ['kwintijn', 36, { d: 3 }], ['wacht', 60, { d: 0 }], ['wacht', 64, { d: -1.2 }], ['wacht', 64, { d: 1.2 }]], pads: [[20, 0], [80, 3.4]], items: [88] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Woestijn
    trein: {
      railKl: [0x6a4a2e, 0x1a0e06, 0.12, 0xd8dce4], vBlauw: 106, super: 'raket', mood: 'woestijn', licht: 'avond', jager: 'trein', rug: 'trein',
      name: t('Westerntrein'), btn: t('Western'), sub: t('bandieten, bizons en een trein op hol'), hook: t('rij over het dak van de trein'),
      course: [
        start(),
        { len: 96, turn: 20, c: 'blue', torii: [10], items: [78], pads: [[22, -4], [22, 4]], dier: [['ton', 50, { d: -1.4 }], ['ton', 51, { d: 0 }], ['ton', 50, { d: 1.4 }], ['tuimel', 70, { phase: 0.3 }]] },
        val(80, 0.96),
        bocht(-60, 100, { items: [80] }),
        // 1. Bizons op de prairie
        rood({ len: 146, turn: 26, slope: 0.32, hw: 8.5, dier: [['bizon', 32, { phase: 0.1 }], ['bizon', 60, { phase: 0.5 }], ['tuimel', 78, { phase: 0.4, kant: -1 }], ['bizon', 100, { phase: 0.8 }]], pads: [[46, -4.4], [84, 4.4]], items: [132], warn: [[2, 0, t('BIZONS!')]] }),
        // 2. Een overval: over het dak van de trein, van wagon naar wagon
        ...treindak(t('OP HET DAK!'), [
          { dier: [['buit', 24, { d: 0 }]] },
          { dier: [['bandiet', 24, { phase: 0.1 }]], pads: [[26, 0]] },
          { dier: [['buit', 22, { d: -2.4 }], ['buit', 28, { d: 2.4 }]], items: [14] },
          { dier: [['bandiet', 22, { phase: 0.6 }]], pads: [[24, -2.4]] },
        ], {}),
        bocht(66, 110, { items: [84] }),
        rood({ len: 110, turn: -30, slope: 0.33, hw: 8, dier: [['bandiet', 30, { phase: 0.2 }], ['buit', 46, { d: 3.2 }], ['bandiet', 66, { phase: 0.7 }], ['buit', 84, { d: -3.2 }]], pads: [[56, 0]], warn: [[2, 0, t('BANDIETEN!')]] }),
        { len: 60, turn: 'recht', c: 'red', pads: [[22, -2.4]], dier: [['buit', 42, { d: 2.2 }]] },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6]] }, c: { dier: [['tuimel', 22, { phase: 0.6 }]] } }),
        // 3. En dan zet de trein zich in gang: jij zit op zijn spoor
        bang(rood({ len: 110, turn: -30, slope: 0.32, hw: 7.5, dier: [['drasine', 20, { len: 84 }]], pads: [[30, -3.6], [84, 3.6]], items: [98], warn: [[2, 0, t('RACE TEGEN DE TREIN!')]] })),
        bang(rand()), bang(val(110, 1.02)),
        bang(rood({ len: 130, turn: 30, slope: 0.3, hw: 5.2, bridge: true, vlot: [], zee: 'dal', rug: 'brug', dier: [['ton', 40, { d: -2 }], ['ton', 78, { d: 2 }], ['ton', 104, { d: 0 }]], pads: [[24, 0], [90, -2.6]], items: [62], warn: [[2, 0, t('DE HOGE BRUG!')]] })),
        bang(rood({ len: 30, slope: 0.32, pads: [[14, 0]] })),
        pijp({ len: 130, turn: -70, zone: 'lawine', dier: [['vleer', 40, { phase: 0.2 }], ['vleer', 84, { phase: 0.6 }]], pads: [[34, -2.6], [92, -2.6]], items: [112] }),
        bang(rood({ len: 40, slope: 0.34 })),
        ...railstuk('kurk', 1, 30, t('OP DE MIJNRAIL!')),
        // 4. Dynamiet op de brug
        rood({ len: 140, turn: 40, slope: 0.34, hw: 8.5, bank: 0.2, dier: [['dynamiet', 34, { d: -3, phase: 0 }], ['dynamiet', 62, { d: 2.6, phase: 0.5 }], ['dynamiet', 92, { d: -1, phase: 0.25 }]], pads: [[34, 4.4], [76, -4.4], [116, 4.4]], items: [128], warn: [[2, 0, t('DYNAMIET!')]] }),
        kuip({ len: 120, turn: -68, slope: 0.3, pads: [[40, -5], [86, -5]] }),
        ketting(110, 'red', 0.38, 3, { turn: 20 }),
        grote(t('OVER DE CANYON!'), { gap: 28 }), val(150, 1.06),
        rood({ len: 90, turn: 'recht', dier: [['buit', 30, { d: -3 }], ['buit', 46, { d: 0 }], ['buit', 62, { d: 3 }]], pads: [[18, 0], [78, -3]], items: [84] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
  };
  for (const id in P) P[id].course = recht(P[id].course);
  return P;
};
