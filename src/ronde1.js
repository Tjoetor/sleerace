// Van 60 naar 100 pistes, ronde 1 (23 dec, Andy: "Daar moet je voorbij kijken en nog meer pistes maken"): elke berg krijgt er één bij. Elke piste heeft één ding dat je navertelt:
// Winterspelen = vijf sporten in één afdaling; Kaasrace = een reuzenkaas rolt achter je aan; Regenboog = zeven kleuren tussen de sterren; IJsbreker = een schip breekt het ijs achter je;
// Zandworm = door zijn muil; Stuwdam = de dam breekt; Flipperkast = jij bent de bal; Safari = vlucht voor de kudde; Bottenravijn = het skelet wordt wakker; Wormgat = elke poort een andere wereld.
// Wie er achter je aan zit, staat in jagers3d.js; wat er op de baan loopt in dieren.js en dieren7.js; het decor per piste in wereld-ronde1.js.
import { t } from './i18n.js';
import { val, kuip, ketting, splits, start, bocht, rand, grote, veer, einde, kort, railstuk, rij, recht, duinen, kanonschot, spring } from './bouwstenen.js';

export const rood = (g) => ({ c: 'red', ...g });
export const met = (zone) => (g) => ({ ...g, zone: zone + (g.zone ? ' ' + g.zone : '') });
export const bang = met('lawine');                                                    // de jager zit achter je aan
export const ijs = (g) => rood({ slope: 0.28, hw: 8, zone: 'ijs', ...g });
export const zee = (vlot, x = {}) => ({ c: 'red', slope: 0.3, hw: 8, zee: 'zee', vlot, ...x });
export const pijp = (g) => rood({ slope: 0.38, hw: 6.6, ...g, zone: 'tunnel' + (g.zone ? ' ' + g.zone : '') });
// kegels in een driehoek, met de punt naar jou: n rijen, `om` meter uit elkaar
export const driehoek = (soort, o, d, n, om = 1.25, x = {}) => Array.from({ length: n }, (_, i) => Array.from({ length: i + 1 }, (__, j) => [soort, o + i * om * 0.9, { d: d + (j - i / 2) * om, ...x }])).flat();
// een rij dwars over de piste
export const dwars = (soort, o, ds, x = {}) => ds.map((d) => [soort, o, { d, ...x }]);
// over een lang ding rijden dat de baan volgt (een schip, een ruggengraat): aanloop, het lijf, en eraf springen. De huid staat in rug3d.js (TR.rug)
export const overrug = (tekst, x = {}, na = {}, midden = {}) => [
  { len: 30, c: 'red', slope: 0.2, hw: 6, warn: [[2, 0, tekst]] },
  { len: 44, c: 'red', slope: 0.3, hw: 4.6, bridge: true, vlot: [], rug: 'staart', pads: [[26, 0, 2]], ...x },
  { len: 60, c: 'red', slope: 0.08, hw: 5, bridge: true, vlot: [], rug: 'lijf', items: [34], ...x, ...midden },
  { len: 30, c: 'red', slope: -0.06, hw: 4.6, bridge: true, vlot: [], rug: 'nek', pads: [[10, 0, 2]], ...x },
  { len: 26, c: 'red', slope: 0, hw: 4.4, jump: 20, big: true, bridge: true, vlot: [], rug: 'kop', ...x },
  val(110, 1.0, na),
];

export const ronde1 = () => {
  const P = {
    // =========================================================================================== Sneeuwberg
    spelen: {
      railKl: [0x4ab8ff, 0x1a6ae0, 0.5, 0xffc928], vBlauw: 105, super: 'raket', mood: 'sneeuw', licht: 'dag',
      name: t('Winterspelen'), btn: t('Spelen'), sub: t('vijf sporten in één afdaling'), hook: t('gooi een strike op het ijs'),
      course: [
        start(),
        { len: 90, turn: 20, c: 'blue', torii: [10], items: [72], pads: [[22, -4], [22, 4]], hoop: [[42, 13, 0, 2.7]], gates: [[60, 3.6]] },
        val(80, 0.95),
        bocht(-60, 100, { items: [80] }),
        // 1. Curling: tien stenen op het doel, en jij bent de worp
        ijs({ len: 124, turn: 10, pads: [[34, 0], [58, 0]], dier: driehoek('curl', 78, 0, 4), warn: [[2, 0, t('CURLING!')]] }),
        bocht(70, 100, { items: [80] }),
        rand(), val(100, 1.0),
        // 2. IJshockey: om de spelers heen, en langs de keeper
        ijs({ len: 140, turn: -10, hw: 8.5, dier: [['hockey', 26, { phase: 0.1 }], ['hockey', 48, { phase: 0.55 }], ['hockey', 70, { phase: 0.3 }], ['keeper', 112], ['goal', 116]], pads: [[36, -4], [88, 0]], items: [130], warn: [[2, 0, t('IJSHOCKEY!')]] }),
        // 3. De halfpipe: links hoog, rechts hoog
        kuip({ len: 116, turn: -72, slope: 0.3, pads: [[40, -5], [84, -5]], warn: [[2, 0, t('DE HALFPIPE!')]] }),
        kuip({ len: 116, turn: 84, slope: 0.3, pads: [[40, 5], [84, 5]], items: [104] }),
        ...railstuk('slang', 1, -20, t('DE BOBBAAN!')),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6]] }, c: { dier: [['curl', 24, { d: -2 }], ['curl', 24, { d: 2 }]] } }),
        // 4. Schaatsers: de achtervolging
        ijs({ len: 170, turn: -35, hw: 8.5, bank: 0.25, dier: [['schaatser', 4, { n: 7, len: 164 }]], pads: [[34, -5], [80, 5], [128, -5]], items: [60], warn: [[2, 0, t('SCHAATSERS!')]] }),
        bocht(70, 100),
        { len: 120, c: 'red', slope: 0.36, turn: -20, gates: [[18, -4.4], [44, 4.4], [70, -4.4], [96, 4.4]], pads: [[31, 0], [83, 0]], items: [112], warn: [[2, 0, t('SLALOM!')]] },
        veer(), val(120, 0.86),
        bocht(-60, 100, { items: [80] }),
        // 5. De schans, en onderaan een laatste strike
        grote(t('SCHANSSPRINGEN!')), val(150, 1.06),
        ijs({ len: 120, turn: -20, slope: 0.3, pads: [[26, 0], [50, 0]], dier: driehoek('curl', 74, 0, 5), warn: [[4, 0, t('VIJFTIEN STENEN!')]] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Boerenberg
    kaas: {
      railKl: [0xffc928, 0xff9a10, 0.6, 0xb8322a], vBlauw: 106, super: 'raket', mood: 'boer', licht: 'ochtend', jager: 'kaas', jagerMaat: 3.1,
      name: t('Kaasrace'), btn: t('Kaas'), sub: t('een reuzenkaas rolt achter je aan'), hook: t('blijf voor de kaas'),
      course: [
        start(),
        { len: 96, turn: -20, c: 'blue', torii: [10], items: [78], pads: [[22, -4], [22, 4]], dier: [['kaasdrager', 58, { phase: 0.2 }]], hoop: [[14, 13, 0, 2.6]] },
        val(80, 0.95),
        bocht(60, 100, { items: [80] }),
        // 1. De kaasmarkt
        rood({ len: 130, turn: -15, slope: 0.3, hw: 8, dier: [['kaasdrager', 26, { phase: 0.1 }], ['kaasdrager', 60, { phase: 0.6 }], ['kaasje', 6, { n: 2, len: 116, d: 3.6, zwaai: 1.2 }], ['kaasdrager', 96, { phase: 0.35 }]], pads: [[42, -4.2], [78, 4.2]], items: [116], warn: [[2, 0, t('DE KAASMARKT!')]] }),
        // 2. Oei: de grootste kaas is los
        bang(rand({ warn: [[2, 0, t('DE GROOTSTE KAAS IS LOS!')]] })), bang(val(120, 1.05)),
        bang(bocht(-70, 110, { items: [84] })),
        bang(rood({ len: 120, turn: 30, slope: 0.36, hw: 7.5, dier: [['muis', 34, { phase: 0.2 }], ['muis', 78, { phase: 0.6, kant: -1 }]], pads: [[20, 3.4], [58, -3.4], [100, 0]], warn: [[2, 0, t('MUIZEN!')]] })),
        // 3. Dwars door een kaas vol gaten
        bang(rood({ len: 30, slope: 0.3, pads: [[14, 0]], warn: [[2, 0, t('DOOR DE KAAS!')]] })),
        pijp({ len: 140, turn: 55, zone: 'lawine', pads: [[34, 2.6], [96, 2.6]], items: [120], dier: [['muis', 66, { phase: 0.4 }]] }),
        bang(rood({ len: 40, slope: 0.34 })),
        ...railstuk('golf', -1, -20, t('DE KAASRAND!'), { zone: 'lawine' }).map((g) => ({ ...g, zone: 'lawine' })),
        bang(rood({ len: 60, turn: 'recht' })),
        ...splits({ zone: 'lawine' }, { a: { hoop: [[24, 12, 0, 2.6]] }, c: { dier: [['muis', 24, { phase: 0.3 }]] } }),
        // 4. Van kaas naar kaas: het zijn net trampolines
        ...spring('kaasvel', [[0, 2.4], [-2.8], [2.8]], t('SPRING OP DE KAAS!')), val(120, 0.8),
        bocht(-65, 100, { items: [80] }),
        // 5. Muizenvallen: rij erdoor als ze openstaan
        rood({ len: 130, turn: 20, slope: 0.34, hw: 8, dier: [['muizenval', 30, { d: -3, phase: 0 }], ['muizenval', 30, { d: 2.6, phase: 0.5 }], ['muizenval', 64, { d: 0, phase: 0.25 }], ['muizenval', 98, { d: -3, phase: 0.6 }], ['muizenval', 98, { d: 2.6, phase: 0.1 }]], pads: [[46, 4], [80, -4]], items: [118], warn: [[2, 0, t('MUIZENVALLEN!')]] }),
        kuip({ len: 130, turn: 70, slope: 0.29, pads: [[44, 5], [94, 5]] }),
        ketting(110, 'red', 0.37, 3, { turn: -30 }),
        rand({ gap: 14 }), val(110, 1.0),
        rood({ len: 150, turn: -30, slope: 0.33, hw: 8, bank: 0.2, dier: [['kaasje', 4, { n: 5, len: 144, zwaai: 3.6 }]], pads: [[36, -4.4], [84, 4.4], [126, -4.4]], items: [60], warn: [[2, 0, t('HET REGENT KAAS!')]] }),
        grote(t('NAAR DE KAASBOER!')), val(140, 1.06),
        rood({ len: 90, turn: -10, dier: [['muis', 34, { phase: 0.5 }], ['kaasdrager', 62, { phase: 0.4 }]], pads: [[22, 3.4], [74, -3.4]], items: [80] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Toverberg
    regenb: {
      railKl: [0xff5ac8, 0xb04aff, 0.8, 0xffffff], vBlauw: 110, super: 'vleugels', mood: 'regenboog', licht: 'nacht', grav: 0.85,
      name: t('Regenboog'), btn: t('Regenboog'), sub: t('zeven kleuren tussen de sterren'), hook: t('vang een vallende ster'),
      course: [
        start(),
        { len: 90, turn: 25, c: 'blue', torii: [10], items: [72], pads: [[22, -4], [22, 4]], hoop: [[42, 13, 0, 2.7]] },
        val(90, 1.0),
        bocht(-75, 110, { items: [90] }),
        // 1. Vallende sterren: rijd erheen en pak ze
        rood({ len: 130, turn: 15, slope: 0.32, hw: 8, dier: [['valster', 40, { d: -2 }], ['valster', 76, { d: 2.4 }], ['valster', 112, { d: -1 }]], pads: [[22, 3.6], [92, -3.6]], warn: [[2, 0, t('VANG DE STERREN!')]] }),
        // 2. Eenhoorns galopperen mee
        rood({ len: 160, turn: 55, slope: 0.32, hw: 8.5, bank: 0.3, dier: [['eenhoorn', 4, { n: 3, len: 154 }]], pads: [[40, 5], [100, 5]], items: [142], warn: [[2, 0, t('EENHOORNS!')]] }),
        rand({ gap: 18 }), val(110, 0.95),
        // 3. De regenboog krult helemaal rond
        kuip({ len: 330, turn: 360, slope: 0.3, hw: 8.5, pads: [[50, 5.4], [120, 5.4], [190, 5.4], [262, 5.4]], items: [160, 300], warn: [[4, -4, t('HELEMAAL ROND!')]] }),
        ...railstuk('slang', -1, -40, t('DUBBELE REGENBOOG!'), { rail: [4, 182, [[-3, 0, 0], [-3, 8, 0], [-1, 15, 0], [2, 18, 0], [3, 16, 0], [1, 11, 0], [-2, 6, 0], [0, 2.6, 0]], { soort: 'boog' }] }),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { b: { dier: [['valster', 60, { d: -3 }]] } }),
        // 4. Wolken om op te springen
        ...spring('wolk', [[-2.6], [2.6], [0, 2.4]], t('SPRING VAN WOLK NAAR WOLK!')), val(120, 0.76),
        bocht(-80, 110, { items: [90] }),
        rood({ len: 130, turn: 30, slope: 0.34, hw: 8, dier: [['donder', 30, { d: -2.6 }], ['donder', 62, { d: 2.6, phase: 0.5 }], ['valster', 100, { d: 0 }]], pads: [[46, 3], [80, -3]], items: [118], warn: [[2, 0, t('ONWEER!')]] }),
        kuip({ len: 200, turn: -190, slope: 0.3, hw: 8, pads: [[44, -5.2], [104, -5.2], [160, -5.2]] }),
        ketting(110, 'red', 0.38, 3, { turn: 30 }),
        rand({ gap: 20 }), val(110, 1.0),
        rood({ len: 170, turn: 60, slope: 0.33, hw: 9, bank: 0.25, dier: [['eenhoorn', 4, { n: 5, len: 164, zwaai: 3.4 }], ['valster', 60, { d: 3 }], ['valster', 120, { d: -3 }]], pads: [[34, 5], [90, 5], [140, 5]], items: [152], warn: [[2, 0, t('DE HELE KUDDE!')]] }),
        grote(t('NAAR DE POT MET GOUD!'), { gap: 20 }), val(140, 1.0),
        rood({ len: 90, hw: 8, dier: [...dwars('potgoud', 40, [-3, 3]), ['potgoud', 66, { d: 0 }]], pads: [[20, 0], [78, -3]], warn: [[2, 0, t('GOUD!')]] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== IJsberg
    breker: {
      railKl: [0xff5a2a, 0xc22a10, 0.6, 0xffffff], vBlauw: 105, super: 'ijs', mood: 'poolzee', licht: 'dag', jager: 'breker', jagerMaat: 1, jachten: true, rug: 'dek',
      name: t('IJsbreker'), btn: t('IJsbreker'), sub: t('een schip breekt het ijs achter je'), hook: t('blijf voor het schip'),
      course: [
        start(),
        { len: 90, turn: 20, c: 'blue', items: [74], pads: [[22, -4], [22, 4]], dier: [['zeehond', 44, { d: 0 }], ['pinguin', 60, { gedrag: 'staat', d: -2.8 }], ['pinguin', 62, { gedrag: 'staat', d: -1.4 }]], warn: [[28, 0, t('HOOR JE DAT?')]] },
        val(90, 0.95),
        bocht(-65, 100, { items: [80] }),
        // 1. De ijsbreker komt eraan
        bang(rood({ len: 130, turn: 20, slope: 0.32, hw: 8, dier: [['zeehond', 32, { d: -3 }], ['zeehond', 54, { d: 2.6 }], ['pinguin', 6, { n: 8, len: 118, breed: 8 }]], pads: [[44, 0], [88, -4]], items: [112], warn: [[2, 0, t('WEG VAN HET IJS!')]] })),
        bang(bocht(70, 110)),
        bang(rand({ gap: 14 })), bang(val(110, 1.0)),
        // 2. Het ijs breekt in stukken
        bang(zee([[10, 40, -3, 3], [46, 40, 3, 3], [84, 40, -2, 3], [122, 34, 2.4, 3]], { len: 160, turn: -10, pads: [[28, -3], [64, 3], [102, -2], [138, 2.4]], warn: [[2, 0, t('VAN SCHOTS NAAR SCHOTS!')]] })),
        bang(rood({ len: 110, turn: -50, bank: 0.35, slope: 0.34, dier: [['orka', 50, { phase: 0.2 }], ['orka', 88, { phase: 0.7, kant: -1 }]], pads: [[28, -3.8], [70, -3.8]], items: [98] })),
        ...railstuk('toren', 1, 25, t('LANGS DE KRAAN!'), { zone: 'lawine' }).map((g) => ({ ...g, zone: 'lawine' })),
        bang(rood({ len: 60, turn: 'recht' })),
        ...splits({ zone: 'lawine' }, { a: { hoop: [[24, 12, 0, 2.6]] }, c: { dier: [['zeehond', 24, { d: 0 }]] } }),
        // 3. Er ligt een schip dwars: over het dek
        ...overrug(t('OVER HET DEK!'), { zee: 'zee' }, {}, { dier: [['kist', 20, { d: -3 }], ['kist', 20, { d: -1.7 }], ['kist', 40, { d: 3 }], ['kist', 40, { d: 1.7 }]] }),
        bocht(-70, 110, { items: [90] }),
        kuip({ len: 120, turn: 75, slope: 0.29, pads: [[42, 5], [88, 5]] }),
        // 4. Hij geeft niet op
        bang(rood({ len: 130, turn: -25, slope: 0.34, hw: 8, dier: [['boei', 24, { d: -3 }], ['boei', 46, { d: 2.4 }], ['boei', 68, { d: -1 }], ['boei', 92, { d: 4 }]], pads: [[34, 4], [80, -4]], items: [116], warn: [[2, 0, t('HIJ IS ER WEER!')]] })),
        bang(zee([[8, 44, 3, 2.8], [48, 36, -3, 2.8], [84, 36, 3, 2.8]], { len: 124, pads: [[28, 3], [64, -3], [100, 3]] })),
        bang(bocht(60, 100)),
        bang(veer()), bang(val(120, 0.86)),
        bang(ketting(110, 'red', 0.37, 3, { turn: -35 })),
        grote(t('HET LAND OP!'), { gap: 22, zone: 'lawine' }), val(140, 1.05),
        rood({ len: 90, turn: 10, dier: [['zeehond', 34, { d: 0 }], ...rij('pinguin', 56, 68, 4, -3, { gedrag: 'staat' })], pads: [[20, 3.6], [70, 3]], items: [82] }),
        ...einde(),
      ],
      short: kort(),
    },
    // =========================================================================================== Woestijn
    zandworm: {
      railKl: [0xffd23a, 0xff8a1a, 0.7, 0x7a4a2a], vBlauw: 105, super: 'raket', mood: 'woestijn', licht: 'avond', jager: 'worm', jagerMaat: 1, jachten: true,
      name: t('Zandworm'), btn: t('Zandworm'), sub: t('het zand beweegt, en het heeft tanden'), hook: t('door zijn muil en er weer uit'),
      course: [
        start(),
        { len: 96, turn: -20, c: 'blue', items: [78], pads: [[22, -4], [22, 4]], dier: [['wormpje', 44, { d: -1.6 }], ['wormpje', 62, { d: 2.2, phase: 0.5 }]], warn: [[26, 0, t('HET ZAND BEWEEGT!')]] },
        val(90, 0.95),
        bocht(65, 100, { items: [80] }),
        ...duinen(3, -20, {}, [[{}, { pads: [[30, 0]] }], [{ dier: [['wormpje', 14, { d: 2.6 }]] }, {}], [{}, { pads: [[30, -3]] }]]),
        // 1. Daar is hij: rijden!
        bang(rood({ len: 140, turn: -20, slope: 0.34, hw: 8, dier: [['worm', 84, { phase: 0.1 }], ['wormpje', 40, { d: -3 }], ['wormpje', 58, { d: 2.4, phase: 0.4 }]], pads: [[24, 3.6], [100, -3.6]], items: [124], warn: [[2, 0, t('DE ZANDWORM!')]] })),
        bang(bocht(60, 110)),
        bang(rand({ gap: 16 })), bang(val(110, 1.02)),
        bang(rood({ len: 130, turn: -60, slope: 0.34, bank: 0.35, zone: 'zandstorm', dier: [['worm', 70, { phase: 0.6, kant: -1 }], ['rots', 100, { d: 3.4 }]], pads: [[46, -3.9], [96, -3.9]], items: [118] })),
        // 2. Er is maar één weg: door zijn muil
        rood({ len: 40, turn: 15, slope: 0.34, hw: 7, pads: [[12, 0], [30, 0]], warn: [[2, 0, t('IN ZIJN MUIL!')]] }),
        pijp({ len: 170, turn: 40, slope: 0.4, dier: [['tand', 40, { d: -3 }], ['tand', 40, { d: 3 }], ['tand', 84, { d: 0 }], ['tand', 124, { d: -3 }], ['tand', 124, { d: 3 }]], pads: [[22, 2.6], [62, -2.6], [106, 2.6]], items: [146] }),
        ...kanonschot(t('UITGESPUUGD!'), 170, [[0.3, -2.6], [0.52, 1], [0.74, 3]], {}, { dier: [['wormpje', 36, { d: -2.6 }], ['wormpje', 56, { d: 2.4, phase: 0.5 }]], pads: [[46, 0]] }),
        { len: 80, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6]], dier: [['wormpje', 12, { d: 3 }]] }, b: { dier: [['worm', 66, { phase: 0.3 }]] } }),
        // 3. Een veld vol kleintjes
        rood({ len: 140, turn: 25, slope: 0.33, hw: 8.5, dier: [...dwars('wormpje', 26, [-3.4, 1.2]), ...dwars('wormpje', 48, [-1, 4], { phase: 0.5 }), ...dwars('wormpje', 70, [-4.4, 0.4], { phase: 0.2 }), ...dwars('wormpje', 92, [-1.6, 3.4], { phase: 0.7 })], pads: [[38, -5], [82, 5], [112, -3]], items: [126], warn: [[2, 0, t('HET NEST!')]] }),
        kuip({ len: 130, turn: -65, slope: 0.29, pads: [[44, -5], [94, -5]] }),
        ...railstuk('kurk', 1, 35, t('OVER ZIJN RUG!')),
        bocht(-42, 100, { items: [80] }),
        // 4. Hij wil je terug
        ...duinen(3, 25, { zone: 'duin lawine' }, [[{}, { pads: [[30, 2]] }], [{}, { dier: [['worm', 26, { phase: 0.4 }]] }], [{}, { pads: [[30, -2]] }]]),
        bang(ketting(110, 'red', 0.37, 3)),
        grote(t('NOG ÉÉN SPRONG!'), { gap: 24, zone: 'lawine' }), val(140, 1.05),
        rood({ len: 90, turn: 20, dier: [['cactus', 34, { d: -3 }], ['cactus', 50, { d: 2.4 }]], pads: [[42, 0], [72, -3]], items: [80] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Zwarte Berg
    stuwdam: {
      railKl: [0x6ac8ff, 0x1a7ae0, 0.5, 0x8a94a4], vBlauw: 108, super: 'raket', mood: 'zwart', licht: 'dag', jager: 'golf', jagerMaat: 1,
      name: t('Stuwdam'), btn: t('Stuwdam'), sub: t('de dam breekt, het water komt'), hook: t('blijf voor de golf'),
      course: [
        // boven op de dam: links het meer, rechts de diepte
        start({ hw: 6, bridge: true }),
        { len: 120, c: 'blue', hw: 6, slope: 0.1, bridge: true, items: [92], pads: [[20, -3], [54, 3], [96, 0]], dier: [['lek', 40, { kant: 1 }], ['lek', 72, { kant: -1, phase: 0.45 }], ['lek', 102, { kant: 1, phase: 0.2 }]], warn: [[10, 0, t('DE DAM LEKT!')]] },
        rand({ hw: 7, warn: [[2, 0, t('VAN DE DAM!')]] }), val(150, 1.3),
        // 1. Hij breekt
        bang(rood({ len: 120, turn: 25, slope: 0.34, hw: 8, dier: [['ton', 40, { d: -2.4 }], ['ton', 42, { d: -1 }], ['stam', 6, { n: 2, len: 108, v: 16, raak: 'zacht' }]], pads: [[24, 0], [70, 4]], items: [106], warn: [[2, 0, t('HIJ BREEKT!')]] })),
        bang(bocht(-75, 110)),
        bang(rood({ len: 130, turn: 20, slope: 0.34, hw: 7.5, dier: [['badkuip', 6, { len: 120, d: 2, zwaai: 1.8 }], ['stam', 6, { len: 120, d: -3, phase: 0.4, raak: 'zacht' }]], pads: [[36, -3.6], [86, 3.6]], items: [116] })),
        bang(rand({ gap: 16 })), bang(val(120, 1.05)),
        bang(kuip({ len: 130, turn: 80, slope: 0.3, pads: [[44, 5], [94, 5]] })),
        ...railstuk('golf', 1, -25, t('DE WATERBUIS!'), { zone: 'lawine' }).map((g) => ({ ...g, zone: 'lawine' })),
        bang(rood({ len: 60, turn: 'recht' })),
        ...splits({ zone: 'lawine' }, { a: { dier: [['ton', 20, { d: -1.4 }], ['ton', 20, { d: 1.4 }]] }, b: { dier: [['stam', 6, { len: 90, raak: 'zacht' }]] } }),
        // 2. Het hele dal komt mee
        bang(rood({ len: 150, turn: -30, slope: 0.33, hw: 8.5, dier: [['badkuip', 4, { n: 2, len: 144, zwaai: 3 }], ['stam', 4, { n: 3, len: 144, zwaai: 2.6, phase: 0.2, raak: 'zacht' }]], pads: [[34, -5], [80, 5], [124, -5]], items: [60], warn: [[2, 0, t('ALLES DRIJFT MEE!')]] })),
        bang(bocht(70, 110, { items: [90] })),
        bang(rood({ len: 80, slope: 0.42, hw: 5, pads: [[26, 0], [58, 0]], warn: [[2, 0, t('SMAL!')]] })),
        bang(bocht(-75, 100, { hw: 6, pads: [[52, -3]] })),
        bang(rand({ gap: 14 })), bang(val(110, 1.0)),
        bang(rood({ len: 130, turn: 45, slope: 0.35, bank: 0.3, dier: [['lek', 40, { kant: -1 }], ['lek', 72, { kant: 1, phase: 0.5 }], ['ton', 96, { d: -2 }], ['ton', 98, { d: -0.6 }]], pads: [[56, 3.9], [112, 3.9]], items: [120] })),
        bang(veer()), bang(val(120, 0.9)),
        bang(ketting(120, 'red', 0.38, 3, { turn: -20 })),
        // 3. Droge voeten
        grote(t('NAAR DE KANT!'), { gap: 28, zone: 'lawine' }), val(150, 1.08),
        rood({ len: 90, turn: -10, pads: [[20, -3], [60, 3]], items: [78], dier: [['ton', 40, { d: 0 }]] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Kermis
    flipper: {
      railKl: [0xe8f0ff, 0x9ab4ff, 0.7, 0xff3a7a], vBlauw: 114, super: 'bliksem', mood: 'flipper', licht: 'nacht',
      name: t('Flipperkast'), btn: t('Flipper'), sub: t('jij bent de bal'), hook: t('bots tegen alles wat oplicht'),
      course: [
        // de veer schiet je de kast in
        start({ hw: 4.4 }),
        { len: 90, c: 'blue', hw: 4.4, slope: 0.2, pads: [[14, 0, 2.6], [34, 0, 2.6], [54, 0, 2.6], [74, 0, 2.6]], warn: [[2, 0, t('AFGESCHOTEN!')]] },
        val(80, 1.0),
        bocht(-65, 110, { hw: 8, items: [90] }),
        // 1. Bumpers: elke bots geeft je vaart
        rood({ len: 130, turn: 10, slope: 0.3, hw: 9, dier: [['bumper', 36, { d: -3.6 }], ['bumper', 36, { d: 3.6 }], ['bumper', 54, { d: 0 }], ['bumper', 74, { d: -4 }], ['bumper', 74, { d: 4 }], ['bumper', 94, { d: 0 }]], pads: [[16, 0], [45, 0], [84, 0]], items: [118], warn: [[2, 0, t('BUMPERS!')]] }),
        // 2. Flippers langs de kant slaan je vooruit
        rood({ len: 130, turn: 45, slope: 0.33, hw: 7.5, bank: 0.25, dier: [['flip', 34, { kant: 1 }], ['flip', 66, { kant: -1 }], ['flip', 98, { kant: 1 }]], pads: [[50, 0], [82, 0], [116, 0]], warn: [[2, 0, t('FLIPPERS!')]] }),
        rand({ gap: 12 }), val(100, 1.0),
        rood({ len: 110, turn: -45, slope: 0.32, hw: 8.5, bank: 0.25, dier: [['draaikruis', 40, { d: -4.4 }], ['draaikruis', 40, { d: 4.4 }], ...dwars('doelwit', 76, [-4.8, -2.4, 0, 2.4, 4.8])], pads: [[22, 0], [56, 0]], items: [98] }),
        ...railstuk('lus', 1, 25, t('DE RAMP OP!')),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({ hw: 9 }, { a: { dier: [['bumper', 14, { d: 0 }], ['bumper', 28, { d: -3.4 }], ['bumper', 28, { d: 3.4 }]] }, b: { dier: [['flip', 78, { kant: 1 }]] }, c: { dier: [['bumper', 26, { d: -3 }], ['bumper', 26, { d: 3 }]] } }),
        // 3. Multiball
        rood({ len: 180, turn: -40, slope: 0.32, hw: 9, bank: 0.2, dier: [['kogel', 4, { n: 6, len: 174, zwaai: 4.4 }], ['bumper', 60, { d: 0 }], ['bumper', 118, { d: -4 }], ['bumper', 118, { d: 4 }]], pads: [[30, -5], [88, 5], [146, -5]], items: [80, 160], warn: [[2, 0, t('MULTIBALL!')]] }),
        kuip({ len: 130, turn: 80, slope: 0.3, pads: [[44, 5], [94, 5]] }),
        rood({ len: 130, turn: -15, slope: 0.33, hw: 8.5, dier: [...dwars('doelwit', 30, [-4.8, -2.4, 0, 2.4, 4.8]), ['flip', 56, { kant: 1 }], ['flip', 80, { kant: -1 }], ...dwars('doelwit', 104, [-4.8, -2.4, 0, 2.4, 4.8])], pads: [[14, 0], [66, 0]], warn: [[2, 0, t('ALLES OMVER!')]] }),
        bocht(-70, 110, { hw: 8, items: [90] }),
        ...railstuk('kurk', -1, 35, t('NOG EEN RAMP!')),
        // 4. De jackpot
        rood({ len: 170, turn: 'recht', bank: 0.1, slope: 0.33, hw: 9.5, dier: [['bumper', 30, { d: -5 }], ['bumper', 30, { d: 0 }], ['bumper', 30, { d: 5 }], ['bumper', 52, { d: -2.6 }], ['bumper', 52, { d: 2.6 }], ['bumper', 74, { d: -5 }], ['bumper', 74, { d: 0 }], ['bumper', 74, { d: 5 }], ['flip', 100, { kant: 1 }], ['flip', 100, { kant: -1 }], ['draaikruis', 128, { d: 0 }]], pads: [[14, -2.5], [14, 2.5], [146, 0]], items: [116], warn: [[2, 0, t('ALLES LICHT OP!')]] }),
        veer(), val(120, 0.88),
        grote(t('JACKPOT!')), val(140, 1.06),
        rood({ len: 90, hw: 8, dier: [['kogel', 4, { n: 2, len: 84, zwaai: 3 }], ...dwars('doelwit', 60, [-3.6, -1.2, 1.2, 3.6])], pads: [[30, 0]], items: [80] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Wereldberg
    safari: {
      railKl: [0xff9a2a, 0xc25a10, 0.5, 0x5a7a2a], vBlauw: 106, super: 'raket', mood: 'savanne', licht: 'avond', jager: 'kudde', jagerMaat: 1,
      name: t('Safari'), btn: t('Safari'), sub: t('olifanten, giraffen en een kudde op hol'), hook: t('vlucht voor de kudde'),
      course: [
        start(),
        { len: 96, turn: 20, c: 'blue', torii: [10], items: [78], pads: [[22, -4], [22, 4]], dier: [['zebra', 60, { phase: 0.2 }]], hoop: [[14, 13, 0, 2.6]] },
        val(80, 0.95),
        bocht(-60, 100, { items: [80] }),
        // 1. Onder de giraffen door
        rood({ len: 130, turn: 15, slope: 0.32, hw: 8, dier: [['giraf', 40, { d: -1 }], ['giraf', 88, { d: 1.4, phase: 0.5 }]], pads: [[40, -1], [88, 1.4]], items: [116], warn: [[2, 0, t('ONDER DE GIRAF DOOR!')]] }),
        // 2. Een neushoorn komt recht op je af
        rood({ len: 140, turn: 40, slope: 0.33, hw: 8.5, bank: 0.2, dier: [['neushoorn', 6, { phase: 0.45 }], ['leeuw', 96, { d: -3 }]], pads: [[30, 5], [78, -4.6]], items: [126], warn: [[2, 0, t('EEN NEUSHOORN!')]] }),
        rand(), val(110, 1.0),
        // 3. Van nijlpaard naar nijlpaard, over de rivier
        ...spring('nijlpaard', [[0, 2.4], [-2.6], [2.6]], t('SPRING OP DE NIJLPAARDEN!'), { zone: 'water' }), val(110, 0.8),
        ...railstuk('slang', -1, -30, t('LANGS DE SLURF!')),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6]] }, b: { dier: [['struisvogel', 4, { n: 2, len: 92 }]] } }),
        // 4. De grond dreunt: de kudde is op hol
        bang(rood({ len: 130, turn: -25, slope: 0.34, hw: 8, dier: [['zebra', 40, { phase: 0.4 }], ['termiet', 74, { d: -3 }], ['termiet', 96, { d: 3 }]], pads: [[24, 0], [84, 0]], items: [116], warn: [[2, 0, t('DE KUDDE IS OP HOL!')]] })),
        bang(bocht(75, 110)),
        bang(rand({ gap: 16 })), bang(val(110, 1.02)),
        bang(rood({ len: 150, turn: -50, slope: 0.34, hw: 8.5, bank: 0.3, dier: [['struisvogel', 4, { n: 3, len: 144 }], ['olifant', 100, { phase: 0.3, d0: 3.6 }]], pads: [[34, -5], [76, -5], [124, -5]], items: [60], warn: [[2, 0, t('STRUISVOGELS!')]] })),
        bang(kuip({ len: 130, turn: 65, slope: 0.29, pads: [[44, 5], [94, 5]] })),
        // 5. De olifanten
        bang(rood({ len: 140, turn: -20, slope: 0.33, hw: 8.5, dier: [['olifant', 36, { phase: 0.1, d0: -3.6 }], ['olifant', 80, { phase: 0.55, d0: 3.6 }], ['flamingo', 112, { phase: 0.4 }]], pads: [[52, 4.6], [94, -4.6]], items: [126], warn: [[2, 0, t('OLIFANTEN!')]] })),
        bang(ketting(110, 'red', 0.37, 3, { turn: -30 })),
        grote(t('OVER DE KLOOF!'), { gap: 28, zone: 'lawine' }), val(150, 1.05),
        rood({ len: 100, turn: 20, dier: [['flamingo', 34, { phase: 0.2 }], ['leeuw', 66, { d: 2.6 }]], pads: [[20, 3], [80, -3]], items: [88] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Dinojungle
    botten: {
      railKl: [0xf4ead0, 0xc8b48a, 0.4, 0x7ae8ff], vBlauw: 108, super: 'vuur', mood: 'botten', licht: 'nacht', night: true, jager: 'botrex', jagerMaat: 3.4, rug: 'graat',
      name: t('Bottenravijn'), btn: t('Botten'), sub: t('het skelet wordt wakker'), hook: t('rij door de ribben van een reus'),
      course: [
        start(),
        { len: 96, turn: -20, c: 'blue', torii: [10], items: [78], pads: [[22, -4], [22, 4]], dier: [['bot', 44, { d: -1 }], ['bot', 46, { d: 0.6 }], ['bot', 62, { d: 2.8 }]], hoop: [[14, 13, 0, 2.6]] },
        val(80, 0.95),
        bocht(60, 100, { items: [80] }),
        // 1. Door de ribbenkast
        rood({ len: 30, slope: 0.3, pads: [[14, 0]], warn: [[2, 0, t('DOOR DE RIBBEN!')]] }),
        pijp({ len: 150, turn: -50, dier: [['schedel', 6, { len: 136, zwaai: 2 }]], pads: [[34, -2.6], [80, -2.6], [122, -2.6]], items: [100] }),
        rood({ len: 40, slope: 0.34 }),
        rand(), val(110, 1.0),
        // 2. Over een ruggengraat zo lang als een trein
        ...overrug(t('OVER DE RUGGENGRAAT!'), { zee: 'dal' }),
        bocht(70, 110, { items: [90] }),
        ...railstuk('toren', -1, -15, t('LANGS DE STAART!')),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6]], dier: dwars('bot', 10, [2.4, 3.8]) }, b: { dier: [['raptorbot', 6, { n: 2, len: 90 }]] } }),
        // 3. Zijn ogen gaan aan
        rood({ len: 90, turn: 10, slope: 0.3, hw: 8, dier: [...driehoek('bot', 46, 0, 3)], pads: [[24, 0]], warn: [[2, 0, t('BEWOOG HIJ NU?')]] }),
        bang(bocht(-75, 110, { items: [84] })),
        bang(rand({ gap: 18 })), bang(val(120, 1.05)),
        bang(rood({ len: 150, turn: 60, slope: 0.35, bank: 0.25, dier: [['fossiel', 30, { phase: 0.1 }], ['fossiel', 58, { phase: 0.5 }], ['schedel', 6, { n: 2, len: 136, zwaai: 3 }], ['fossiel', 92, { phase: 0.8 }]], pads: [[44, 3.9], [108, 3.9]], items: [130], warn: [[2, 0, t('ALLES RAMMELT!')]] })),
        bang(kuip({ len: 130, turn: -60, slope: 0.29, pads: [[44, -5], [94, -5]] })),
        // 4. De roedel
        bang(rood({ len: 160, turn: 50, slope: 0.34, hw: 8.5, bank: 0.2, dier: [['raptorbot', 4, { n: 4, len: 154 }]], pads: [[36, 5], [84, -5], [132, 5]], items: [146], warn: [[2, 0, t('SKELETRAPTORS!')]] })),
        bang(veer()), bang(val(120, 0.88)),
        bang(ketting(110, 'red', 0.38, 3, { turn: -20 })),
        // 5. En dan ligt er alleen nog zijn eigen muil in de weg
        grote(t('DOOR ZIJN KAKEN!'), { gap: 26, zone: 'lawine' }), val(150, 1.06),
        rood({ len: 100, turn: 10, dier: [...driehoek('bot', 40, 0, 4)], pads: [[18, 0], [80, 3]], items: [88] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Ruimte
    wormgat: {
      railKl: [0x5affd0, 0x1ac8ff, 0.9, 0xc8a0ff], vBlauw: 112, super: 'vleugels', mood: 'wormgat', licht: 'nacht',
      name: t('Wormgat'), btn: t('Wormgat'), sub: t('elke poort is een andere wereld'), hook: t('duik van wereld naar wereld'),
      course: [
        start(),
        { len: 90, turn: 25, c: 'blue', torii: [10], items: [72], pads: [[22, -4], [22, 4]], dier: [['satelliet', 56]], hoop: [[14, 13, 0, 2.7]] },
        val(90, 1.0),
        // 1. Snoepland: alles stuitert
        rood({ len: 150, turn: -60, slope: 0.32, hw: 8, bank: 0.3, portaal: 1, dier: [['stuitbal', 50, { phase: 0.1 }], ['stuitbal', 78, { phase: 0.5, kant: -1 }], ['stuitbal', 106, { phase: 0.8 }]], pads: [[34, -4], [90, -4]], items: [136], warn: [[2, 0, t('EEN WORMGAT!')]] }),
        ...spring('kaasvel', [[2.4], [-2.4]], t('ALLES STUITERT!')), val(110, 0.82),
        // 2. Onder water
        rood({ len: 160, turn: 70, slope: 0.32, hw: 8.5, bank: 0.3, portaal: 2, dier: [['orka', 60, { phase: 0.2 }], ['orka', 104, { phase: 0.7, kant: -1 }], ['zeehond', 82, { d: -3 }], ['zeehond', 130, { d: 2 }]], pads: [[40, 5], [94, 5]], items: [144] }),
        kuip({ len: 290, turn: -300, slope: 0.3, hw: 8, pads: [[50, -5.2], [110, -5.2], [170, -5.2], [232, -5.2]], items: [264] }),
        ...railstuk('golf', 1, -60, t('GRIJP DE STROOM!')),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6]] }, c: { dier: [['zeehond', 26, { d: 0 }]] } }),
        // 3. De dinotijd
        rood({ len: 160, turn: -35, slope: 0.33, hw: 8.5, portaal: 3, dier: [['raptor', 60, { n: 2, len: 96 }], ['tricera', 44, { phase: 0.2, d0: 3 }]], pads: [[36, -4.6], [92, 4.6]], items: [144] }),
        rand({ gap: 20 }), val(110, 1.0),
        // 4. De boerderij, maar dan ondersteboven
        rood({ len: 170, turn: 55, slope: 0.32, hw: 8.5, bank: 0.25, portaal: 4, dier: [['zweefkoe', 50, { phase: 0.1 }], ['koe', 78, { phase: 0.3 }], ['zweefkoe', 104, { phase: 0.6 }], ['baal', 30, { n: 2, len: 130, zwaai: 3 }]], pads: [[36, 5], [90, 5], [140, 5]], items: [154] }),
        kuip({ len: 130, turn: -85, slope: 0.3, pads: [[44, -5], [94, -5]] }),
        // 5. De kermis
        rood({ len: 170, turn: 40, slope: 0.33, hw: 9, portaal: 5, dier: [['botsauto', 44, { phase: 0.1 }], ['botsauto', 70, { phase: 0.5 }], ['ballon', 92, { d: 0 }], ['botsauto', 118, { phase: 0.8 }], ['ballon', 144, { d: -3 }]], pads: [[30, 5], [80, -5], [130, 5]], items: [156] }),
        ketting(110, 'red', 0.38, 3, { turn: -30 }),
        // 6. En weer naar huis
        grote(t('NAAR HUIS!'), { gap: 22, portaal: 0 }), val(150, 1.05),
        rood({ len: 90, turn: 'recht', dier: [['satelliet', 34], ['astro', 60, { d: 2 }]], pads: [[20, -3], [74, 3]], items: [80] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
  };
  for (const id in P) P[id].course = recht(P[id].course);
  return P;
};
