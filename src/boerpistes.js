// De Boerenberg (22 dec, Andy: "Met niet enkel snow plowers in de weg. Ook koeien."): zes pistes door de weiden. Elke piste heeft één ding dat je navertelt:
// Koeienalm = een koe op de landing van de grote sprong; Varkensmodder = van varken naar varken springen; Hooischuur = dwars door de schuren en van de hooizolder;
// Maïsdoolhof = drie wegen door het maïs; Tractorrace = in het zog van een tractor; Nacht van de Stier = de stier zit achter je aan tot aan de finish.
import { t } from './i18n.js';
import { val, kuip, ketting, splits, start, bocht, rand, grote, veer, einde, kort, railstuk, rij, recht } from './bouwstenen.js';

const varken = (o, d) => [o, d, 1.9, 'veer', 'varken'];
const modder = (o, l, d = 0, w = 7) => [o, l, d, w, 'modder'];

export const boerPistes = () => {
  const P = {
    // -------------------------------------------------------------------------------------------
    alm: {
      railKl: [0x8a5a30, 0x3a1c08, 0.2, 0xfff6ea], vBlauw: 100, super: 'vuur', mood: 'boer', licht: 'ochtend',
      name: t('Koeienalm'), btn: t('Koeien'), sub: t('koeien, melkbussen en een ochtendzon'), hook: t('een koe op de landing'),
      course: [
        start(),
        // 1. Door de poort de wei in: melkbussen om omver te rijden, en de eerste koe
        { len: 90, turn: 25, c: 'blue', torii: [10], items: [70], pads: [[24, -4], [24, 4]], dier: [...rij('bus', 34, 42, 4, 0), ['bus', 38, { d: 1.4 }], ['bus', 38, { d: -1.4 }], ['koe', 64, { d0: 1, phase: 0.1 }]], warn: [[40, 0, t('KOE!')]] },
        val(90, 0.95),
        bocht(-65, 100, { items: [80] }),
        { len: 70, c: 'red', dier: [['koe', 34, { phase: 0.55 }]], pads: [[18, 4.2], [52, -3]], gates: [[52, -3]] },
        bocht(70, 100, { dier: [['bus', 80, { d: -2 }], ['bus', 83, { d: -3.4 }], ['bus', 86, { d: -2.6 }]] }),
        // 2. De grote sprong: op de landing staat er een koe. Kies in de lucht links of rechts
        grote(t('KOE OP DE LANDING!')),
        val(110, 0.95, { dier: [['koe', 74, { gedrag: 'staat', d: 0 }], ['koe', 92, { gedrag: 'staat', d: -4.6 }]], pads: [[100, 4]] }),
        { len: 60, c: 'red', items: [30], gates: [[46, 2.4]] },
        // 3. De eerste kudde schapen
        { len: 90, turn: -50, c: 'red', bank: 0.35, dier: [['schaap', 46, { n: 8 }]], pads: [[20, -3.6], [70, -3.6]], warn: [[2, 0, t('SCHAPEN!')]] },
        // 4. De rail over het dak van de stal
        ...railstuk('slang', 1, 20, t('OVER HET DAK!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['koe', 24, { phase: 0.3 }]] }, c: { pads: [[30, 3]] } }),
        // 5. Drie koeien na elkaar, elk op een eigen tempo
        { len: 130, turn: 30, c: 'red', slope: 0.3, dier: [['koe', 24, { phase: 0 }], ['koe', 64, { phase: 0.4, period: 11 }], ['koe', 104, { phase: 0.7, period: 9 }]], pads: [[44, -4], [84, 4]], items: [116], warn: [[2, 0, t('DRIE KOEIEN!')]] },
        val(90, 1.0),
        bocht(-80, 110, { items: [30] }),
        kuip({ len: 120, turn: 70, slope: 0.28, pads: [[40, 5], [90, 5]] }),
        // 6. De melkbussenslalom, met een ketting
        ketting(120, 'red', 0.36, 3.2, { turn: -30, dier: [...rij('bus', 34, 40, 3, 3), ...rij('bus', 76, 82, 3, -3)] }),
        rand({ gap: 14 }),
        val(100, 0.95),
        bocht(65, 100, { items: [80], dier: [['schaap', 30, { kant: -1, n: 6 }]] }),
        veer(),
        val(120, 0.85, { dier: [['koe', 104, { d0: 2 }]] }),
        bocht(-60, 90, { items: [70] }),
        // 7. Recht naar de windmolen
        grote(t('NAAR DE MOLEN!')),
        val(130, 1.05),
        { len: 110, turn: 15, c: 'red', dier: [['koe', 40, { phase: 0.2, period: 9 }], ['schaap', 84, { n: 7 }]], pads: [[20, -3], [62, 3]], items: [70] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    varken: {
      railKl: [0xf08aa0, 0xd84a70, 0.3, 0x6a4526], vBlauw: 100, super: 'bliksem', mood: 'boer', licht: 'dag',
      name: t('Varkensmodder'), btn: t('Varkens'), sub: t('spring van varken naar varken'), hook: t('niet in de modder vallen'),
      course: [
        start(),
        { len: 96, turn: -25, c: 'blue', hoop: [modder(8, 16, -2.6, 3.4), modder(46, 16, 2.6, 3.4)], pads: [[18, 4.4], [56, -4.2]], items: [78], dier: [['kip', 34], ['kip', 72, { phase: 0.4 }]] },
        val(80, 0.95),
        bocht(60, 90, { dier: [['varken', 74, { phase: 0.2 }]] }),
        // 1. De eerste modderpoel: het varken gooit je eroverheen
        { len: 40, c: 'red', slope: 0.06, pads: [varken(28, 0)], hoop: [modder(33, 8)], warn: [[2, -3, t('SPRING OP HET VARKEN!')]] },
        { len: 100, c: 'red', slope: 0.42, hoop: [modder(0, 46)], items: [84] },
        bocht(-65, 100, { items: [30] }),
        { len: 70, c: 'red', dier: [['varken', 26, { phase: 0.1 }], ['varken', 52, { phase: 0.6, period: 7 }]], pads: [[40, 0]] },
        // 2. Drie varkens op rij: in de lucht stuur je naar het volgende
        { len: 40, c: 'red', slope: 0.04, pads: [varken(28, 0)], hoop: [modder(33, 8)], warn: [[2, -3, t('DRIE VARKENS!')]] },
        { len: 84, c: 'red', slope: 0.45, hoop: [modder(0, 50)] },
        { len: 40, c: 'red', slope: 0.1, pads: [varken(14, -2.4), [14, 4]], hoop: [modder(20, 20)] },
        { len: 84, c: 'red', slope: 0.45, hoop: [modder(0, 50)] },
        { len: 40, c: 'red', slope: 0.1, pads: [varken(14, 2.4), [14, -4]], hoop: [modder(20, 20)] },
        { len: 100, c: 'red', slope: 0.45, hoop: [modder(0, 46)], items: [88] },
        bocht(75, 110),
        // 3. De krulstaartrail
        ...railstuk('kurk', -1, -55, t('KRULSTAART!')),
        { len: 50, turn: 'recht', c: 'red', dier: [['kip', 14], ['kip', 24, { phase: 0.5 }], ['kip', 34, { phase: 0.2 }]] },
        ...splits({}, { a: { hoop: [modder(20, 16, 0, 3.4)] }, b: { dier: [['varken', 78, { phase: 0.4 }]] } }),
        // 4. Door het kippenhok
        { len: 120, turn: -35, c: 'red', slope: 0.36, zone: 'tunnel', bank: 0.25, pads: [[36, -3], [84, -3]], dier: [['kip', 24], ['kip', 46, { phase: 0.3 }], ['kip', 62, { phase: 0.7 }], ['kip', 98, { phase: 0.1 }]], warn: [[2, 0, t('HET KIPPENHOK!')]] },
        bocht(70, 100, { items: [80] }),
        rand(),
        val(110, 1.0),
        kuip({ len: 130, turn: -80, slope: 0.28, items: [100], pads: [[44, -5], [92, -5]] }),
        // 5. De grote modderpoel: twee varkens naast elkaar, links hoog en rechts met een plaat
        { len: 44, c: 'red', slope: 0.04, pads: [varken(30, -3), varken(30, 3)], hoop: [modder(36, 8)], warn: [[2, 0, t('KIES JE VARKEN!')]] },
        { len: 110, c: 'red', slope: 0.45, hoop: [modder(0, 60)], pads: [[84, 0]] },
        bocht(65, 100, { items: [30], dier: [['varken', 82, { phase: 0.7 }]] }),
        ketting(110, 'red', 0.36, 3, { turn: -20 }),
        // 6. De slotsprong
        grote(t('BUIK VOORUIT!')),
        val(130, 1.05),
        { len: 100, turn: 30, c: 'red', hoop: [modder(20, 14, -3, 3.4), modder(56, 14, 3, 3.4)], pads: [[26, 4], [62, -4]], items: [84] },
        ...einde({ torii: [20] }),
      ],
      short: kort({ snow: [[16, 42], [236, 276]] }),
    },
    // -------------------------------------------------------------------------------------------
    schuur: {
      railKl: [0xe9c25a, 0xb07a10, 0.4, 0x7a4a26], vBlauw: 100, super: 'raket', mood: 'boer', licht: 'dag',
      name: t('Hooischuur'), btn: t('Schuur'), sub: t('dwars door de schuren, over het hooi'), hook: t('van de hooizolder springen'),
      course: [
        start(),
        { len: 80, turn: 20, c: 'blue', dier: [['hooi', 18, { d: 0 }], ['hooi', 52, { d: -3 }], ['hooi', 52, { d: 3 }]], pads: [[24, -4], [24, 4], [58, 0]], items: [66] },
        // 1. De eerste schuur: balen in de weg, met boost knal je erdoor
        { len: 130, turn: -40, c: 'red', slope: 0.36, zone: 'tunnel', pads: [[30, 0], [78, -3]], dier: [['hooi', 48, { d: 0 }], ['hooi', 51, { d: 2 }], ['hooi', 90, { d: 3.4 }], ['hooi', 104, { d: -3.4 }]], warn: [[2, 0, t('DE SCHUUR IN!')]] },
        bocht(65, 100, { items: [30], dier: [['kip', 78], ['kip', 84, { phase: 0.5 }]] }),
        rand(), val(90, 0.95),
        bocht(-75, 100, { items: [70] }),
        // 2. Rollende hooibalen: ze komen met je mee naar beneden
        { len: 130, turn: 25, c: 'red', slope: 0.33, dier: [['baal', 20, { len: 100, d: -2.6 }], ['baal', 20, { len: 100, d: 2.6, phase: 0.5 }]], pads: [[36, 0], [96, 0]], items: [66], warn: [[2, 0, t('ROLLENDE BALEN!')]] },
        // 3. De hooizolder: door de schuur, en dan van de rand de lucht in
        { len: 110, turn: -30, c: 'red', slope: 0.3, zone: 'tunnel', pads: [[40, 0]], dier: [['hooi', 66, { d: -3 }], ['hooi', 66, { d: 3 }]], warn: [[2, 0, t('DE HOOIZOLDER!')]] },
        { len: 44, c: 'red', slope: 0, jump: 38, big: true, pads: [[14, 0]] },
        val(130, 1.0, { dier: [['hooi', 98, { d: -4 }], ['hooi', 98, { d: 4 }]] }),
        bocht(80, 110, { items: [90] }),
        // 4. De takelrail: omhoog langs de silo en in één ruk naar beneden
        ...railstuk('toren', 1, -50, t('OMHOOG LANGS DE SILO!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['hooi', 24, { d: -2 }], ['hooi', 24, { d: 2 }]] }, c: { dier: [['kip', 20], ['kip', 30, { phase: 0.4 }]] } }),
        // 5. Drie schuren na elkaar, smal, met telkens een bocht ertussen
        { len: 64, c: 'red', hw: 5, slope: 0.42, zone: 'tunnel', pads: [[34, 0]], warn: [[2, 0, t('DRIE SCHUREN!')]] },
        bocht(-55, 60, { hw: 5, pads: [[34, -2.6]] }),
        { len: 64, c: 'red', hw: 5, slope: 0.42, zone: 'tunnel', items: [40] },
        bocht(60, 64, { hw: 5, pads: [[36, 2.6]] }),
        { len: 64, c: 'red', hw: 5, slope: 0.42, zone: 'tunnel', pads: [[34, 0]] },
        rand({ gap: 14 }), val(100, 1.0),
        kuip({ len: 130, turn: -80, slope: 0.28, pads: [[44, -5], [96, -5]], items: [70] }),
        { len: 120, turn: 35, c: 'red', slope: 0.34, dier: [['baal', 14, { len: 96, d: 0, zwaai: 3 }], ['hooi', 60, { d: 4 }], ['hooi', 90, { d: -4 }]], pads: [[40, 3.4], [80, -3]], items: [106] },
        veer(), val(120, 0.85),
        bocht(65, 100),
        grote(t('IN HET HOOI!')),
        val(130, 1.05),
        { len: 90, turn: -25, c: 'red', dier: [['hooi', 36, { d: -2.2 }], ['hooi', 36, { d: 0 }], ['hooi', 36, { d: 2.2 }]], pads: [[14, 0], [60, -3.4]], items: [76] },
        ...einde(),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    mais: {
      railKl: [0x74a838, 0x2f6a10, 0.4, 0xffc928], vBlauw: 100, super: 'bliksem', mood: 'boer', licht: 'dag',
      name: t('Maïsdoolhof'), btn: t('Maïs'), sub: t('drie wegen door het hoge maïs'), hook: t('waar is de snelste weg?'),
      course: [
        start({ zone: 'mais' }),
        // 1. De eerste rij: links of rechts, enkel aan één kant ligt er een plaat
        { len: 96, turn: 15, c: 'blue', zone: 'mais', hw: 7.5, dier: rij('mais', 14, 80, 2.3, 0), pads: [[30, 3.8], [66, -3.8]], items: [90], warn: [[2, 0, t('LINKS OF RECHTS?')]] },
        val(90, 0.95),
        bocht(-70, 100, { zone: 'mais', items: [80] }),
        { len: 60, c: 'red', zone: 'mais', dier: [['pop', 20, { d: -2 }], ['pop', 34, { d: 2 }], ['pop', 48, { d: -1 }]], gates: [[34, -2.4]], pads: [[54, 2]] },
        // 2. Drie wegen: links platen, in het midden een schans, rechts items
        { len: 130, turn: 40, c: 'red', slope: 0.32, hw: 10, zone: 'mais', dier: [...rij('mais', 10, 116, 2.3, -3.4), ...rij('mais', 10, 116, 2.3, 3.4)], pads: [[26, -6.8], [62, -6.8], [98, -6.8], [80, 0]], items: [50], gates: [[40, 6.8], [90, 6.8]], warn: [[2, 0, t('DRIE WEGEN!')]] },
        { len: 40, c: 'red', zone: 'mais', pads: [[24, 0]] },
        rand(), val(100, 1.0),
        bocht(55, 90, { items: [70] }),
        // 3. De rail boven het maïs
        ...railstuk('golf', -1, -60, t('OVER HET MAÏS!'), { zone: 'mais' }),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: rij('mais', 4, 36, 2.3, 0) }, c: { dier: [['pop', 24, { d: 0 }]], gates: [[30, -3]] } }),
        // 4. Het echte doolhof: schuine rijen, telkens zit het gat aan de andere kant
        { len: 150, turn: -20, c: 'red', slope: 0.28, hw: 8.5, zone: 'mais', dier: [30, 66, 102, 138].flatMap((o, i) => [-7.4, -5.4, -3.4, -1.4, 0.6, 2.6].map((d, k) => ['mais', o + k * 0.5, { d: i % 2 ? -d : d }])), pads: [[34, 5.6], [70, -5.6], [106, 5.6], [142, -5.6]], warn: [[2, 0, t('HET DOOLHOF!')]] },
        bocht(75, 110, { items: [90] }),
        { len: 44, c: 'red', slope: 0.03, pads: [[30, 0, 2.6, 'veer']], warn: [[2, -3, t('SPRINGVEER!')]] },
        val(120, 0.85),
        // 5. De maaidorser rijdt vóór je uit
        { len: 150, turn: -75, c: 'red', slope: 0.33, hw: 8.5, bank: 0.3, zone: 'mais', bully: [60, 8, 0], pads: [[30, -4.5], [92, 4.5]], items: [130], dier: rij('mais', 96, 140, 2.3, 0), warn: [[20, 0, t('PAS OP!')]] },
        kuip({ len: 130, turn: 85, slope: 0.28, pads: [[44, 5], [92, 5]] }),
        ketting(110, 'red', 0.36, 3, { turn: -25, zone: 'mais' }),
        bocht(-60, 90, { items: [30] }),
        grote(t('HOOG BOVEN HET VELD!')),
        val(130, 1.05),
        { len: 110, turn: 20, c: 'red', hw: 8.5, zone: 'mais', dier: rij('mais', 16, 80, 2.3, 0), pads: [[30, -4.4], [62, 4.4]], items: [94] },
        ...einde(),
      ],
      short: kort({ trees: [[84, 2.3], [208, -2.3]] }),
    },
    // -------------------------------------------------------------------------------------------
    tractor: {
      railKl: [0xe5352b, 0xa01008, 0.4, 0x2a2d34], vBlauw: 105, super: 'raket', mood: 'boer', licht: 'avond',
      name: t('Tractorrace'), btn: t('Tractor'), sub: t('in het zog van een tractor, bij zonsondergang'), hook: t('laat je meetrekken'),
      course: [
        start(),
        { len: 100, turn: -20, c: 'blue', pads: [[20, -4.2], [20, 4.2], [66, -2]], hoop: [[14, 14, 0, 2.8]], items: [88], dier: [['gans', 56, { n: 6 }]] },
        val(80, 0.95),
        bocht(65, 100, { items: [80] }),
        // 1. De eerste tractor: rij in zijn zog, dan schiet je er voorbij
        { len: 190, turn: -35, c: 'red', slope: 0.3, hw: 8, dier: [['tractor', 10, { len: 180, d: 0, zwaai: 2 }]], pads: [[60, 5], [130, -5]], items: [160], warn: [[2, 0, t('IN ZIJN ZOG!')]] },
        bocht(-50, 90),
        rand({ gap: 14 }), val(100, 1.0),
        // 2. Ganzen op stap
        { len: 100, turn: 55, c: 'red', bank: 0.35, dier: [['gans', 30, { n: 7 }], ['gans', 72, { n: 7, kant: -1, phase: 0.4 }]], pads: [[52, 3.9]], warn: [[2, 0, t('GANZEN!')]] },
        ...railstuk('lus', 1, -15, t('TRACTORRAIL!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { b: { dier: [['baal', 6, { len: 88, d: 3 }]] } }),
        // 3. Twee tractoren naast elkaar: door het midden of eromheen
        { len: 200, turn: 30, c: 'red', slope: 0.3, hw: 9, dier: [['tractor', 10, { len: 190, d: -3.6, zwaai: 1.2 }], ['tractor', 10, { len: 190, d: 3.6, zwaai: 1.2, phase: 0.1 }], ['tractor', 10, { len: 190, d: 0, zwaai: 1.2, phase: 0.55 }]], pads: [[70, 0], [140, 0]], items: [40], warn: [[2, 0, t('DRIE TRACTOREN!')]] },
        bocht(-85, 110, { items: [90] }),
        veer(), val(120, 0.85),
        // 4. De balenregen
        { len: 140, turn: 70, c: 'red', slope: 0.34, hw: 8, bank: 0.3, dier: [['baal', 10, { len: 124, d: -4, n: 2 }], ['baal', 10, { len: 124, d: 0, n: 2, phase: 0.25 }], ['baal', 10, { len: 124, d: 4, n: 2, phase: 0.12 }]], pads: [[50, -2], [100, 2]], warn: [[2, 0, t('BALENREGEN!')]] },
        kuip({ len: 120, turn: -75, slope: 0.28, pads: [[40, -5], [88, -5]], items: [66] }),
        ketting(110, 'red', 0.36, 3, { turn: 25 }),
        bocht(60, 90),
        grote(t('OVER DE TRACTOR!')),
        val(140, 1.05, { dier: [['tractor', 40, { len: 90, d: 0, zwaai: 0 }]] }),
        { len: 110, turn: -30, c: 'red', dier: [['gans', 40, { n: 6 }]], pads: [[64, -3.4]], items: [90] },
        ...einde(),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    stier: {
      railKl: [0xff8a2a, 0xff4a00, 0.9, 0x3a2018], vBlauw: 105, super: 'vuur', mood: 'boer', licht: 'nacht', night: true, jager: 'stier', jagerMaat: 1.7,
      name: t('Nacht van de Stier'), btn: t('Stier'), sub: t('de stier zit achter je aan'), hook: t('ren voor je leven'),
      course: [
        start(),
        { len: 90, turn: 25, c: 'blue', items: [70], pads: [[22, -4], [22, 4]], hoop: [[16, 13, 0, 2.7]], dier: [['schaap', 54, { n: 6 }]] },
        val(90, 1.0),
        bocht(-70, 100, { items: [80] }),
        // 1. Slapende schapen op de baan
        { len: 90, turn: 20, c: 'red', slope: 0.32, dier: [['schaap', 18, { gedrag: 'staat', d: -2 }], ['schaap', 34, { gedrag: 'staat', d: 2.4 }], ['schaap', 36, { gedrag: 'staat', d: 0.8 }], ['schaap', 54, { gedrag: 'staat', d: -3 }], ['schaap', 70, { gedrag: 'staat', d: 0 }]], pads: [[28, -4], [62, 3.4]], warn: [[2, 0, t('SST, ZE SLAPEN!')]] },
        bocht(65, 100, { items: [30] }),
        rand(), val(100, 1.0),
        // 2. De stier breekt los
        { len: 60, turn: 5, c: 'red', dier: [['hooi', 40, { d: -4.4 }], ['hooi', 40, { d: 4.4 }]], warn: [[2, 0, t('DE STIER IS LOS!')]], pads: [[34, 0]] },
        { len: 110, turn: -75, c: 'red', bank: 0.42, zone: 'lawine', pads: [[60, -3.9]] },
        { len: 90, turn: 35, c: 'red', zone: 'lawine', slope: 0.36, dier: [['hooi', 34, { d: 0 }], ['hooi', 64, { d: -3.4 }], ['hooi', 64, { d: 3.4 }]], pads: [[18, -2.6], [50, 2.6]], items: [80] },
        { len: 36, c: 'red', slope: 0, jump: 30, zone: 'lawine', pads: [[8, 0]] },
        val(100, 1.0, { zone: 'lawine' }),
        { len: 60, turn: 'recht', c: 'red', zone: 'lawine' },
        ...splits({}, { a: { dier: [['koe', 24, { phase: 0.4, period: 9 }]] } }),
        // 3. De vuurrail: fakkels langs beide kanten
        ...railstuk('kurk', 1, -40, t('VUURRAIL!'), { zone: 'lawine' }),
        bocht(75, 100, { zone: 'lawine', items: [80] }),
        // 4. Door de schuur met de stier op je hielen
        { len: 130, turn: -45, c: 'red', slope: 0.42, zone: 'tunnel', bank: 0.25, pads: [[34, -3], [88, -3]], dier: [['hooi', 60, { d: 3.4 }], ['hooi', 104, { d: 3.4 }]], warn: [[2, 0, t('DOOR DE SCHUUR!')]] },
        { len: 90, turn: 50, c: 'red', bank: 0.35, zone: 'lawine', dier: [['schaap', 44, { n: 8 }]], pads: [[66, 3.6]] },
        { len: 44, c: 'red', slope: 0.03, zone: 'lawine', pads: [[30, 0, 2.6, 'veer']], warn: [[2, -3, t('SPRINGVEER!')]] },
        val(120, 0.9, { zone: 'lawine' }),
        kuip({ len: 120, turn: -80, slope: 0.3, zone: 'lawine', pads: [[40, -5], [90, -5]] }),
        ketting(110, 'red', 0.38, 3, { turn: 30, zone: 'lawine' }),
        bocht(55, 90, { zone: 'lawine', items: [30] }),
        grote(t('OVER DE OMHEINING!'), { zone: 'lawine' }),
        val(140, 1.05, { zone: 'lawine' }),
        { len: 110, turn: -25, c: 'red', zone: 'lawine', dier: [['koe', 50, { period: 8, phase: 0.3 }]], pads: [[22, 3], [74, -3]], items: [90] },
        ...einde(),
      ],
      short: kort(),
    },
  };
  for (const id in P) P[id].course = recht(P[id].course);
  return P;
};
