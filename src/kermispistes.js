// De Kermis (22 dec, Andy: "doe eens gek", "De rollercoasters: geeft dat voordeel als je die haalt?"): zes attracties waar je met je slee doorheen rijdt.
// Achtbaan = bijna alles is rail, met wissels en karretjes op het andere spoor; Botsauto's = een volle hal met rubberen wanden; Reuzenrad = een bakje in en
// eruit springen op het hoogste punt; Wildwaterbaan = je slee wordt een boomstam; Spiegelpaleis = maar één gang is echt; Kanonschot = over de hele kermis vliegen.
import { t } from './i18n.js';
import { val, kuip, ketting, splits, start, bocht, rand, grote, veer, einde, kort, railstuk, rij, recht, wissels, klim, reuzenrad, kanonschot, spiegels } from './bouwstenen.js';

const auto = (o, d = 0, phase = 0, x = {}) => ['botsauto', o, { d, phase, ...x }];
const hal = (g) => ({ c: 'red', slope: 0.34, hw: 8, zone: 'tunnel hal', ...g });
const paleis = (g) => ({ c: 'red', slope: 0.32, hw: 7.8, zone: 'tunnel', ...g });
const nat = (g) => ({ c: 'blue', slope: 0.36, goot: true, hw: 6.6, bank: 0.45, zone: 'water', ...g });
// de twee sporen na een wissel: links en rechts, allebei terug naar het midden
const LINKS = [[0, 8, 0], [-4, 9, 0], [-6, 10, 0], [-4, 12, -1], [-3, 7, -1], [0, 2.6, -1]], RECHTS = [[0, 8, 0], [4, 9, 0], [6, 10, 0], [4, 12, 1], [3, 7, 1], [0, 2.6, 1]];
const HOOGL = [[0, 8, 0], [-3, 14, 0], [-5, 20, 0], [-5, 10, 0], [-3, 13, 0], [0, 2.6, 0]], LAAGR = [[0, 8, 0], [4, 5, 0], [6, 3, 0], [3, 7, 1], [2, 4, 1], [0, 2.6, 1]];

export const kermisPistes = () => {
  const P = {
    // -------------------------------------------------------------------------------------------
    achtbaan: {
      railKl: [0xff3b6b, 0xff0a4a, 0.9, 0xffe26a], vBlauw: 110, super: 'raket', mood: 'kermis', licht: 'nacht', night: true,
      name: t('Achtbaan'), btn: t('Achtbaan'), sub: t('loopings, wissels en een val van veertig meter'), hook: t('leun naar het vrije spoor'),
      course: [
        start(),
        { len: 80, turn: 15, c: 'blue', items: [60], pads: [[22, -4], [22, 4]], hoop: [[12, 12, 0, 2.6]], torii: [10] },
        // 1. De eerste klim: veertig meter omhoog, en dan loodrecht
        ...klim(1, 40, 25, t('VEERTIG METER HOOG!')),
        bocht(-60, 90, { items: [70] }),
        // 2. De eerste wissel: op één van de twee sporen staat een karretje
        ...wissels('w1', 1, t('KIES JE SPOOR!'), [[3, 0, 0], [3, 5, 0], [0, 8, 0], [0, 8, 0]], LINKS, RECHTS),
        rand(), val(100, 1.0),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['clown', 24]] }, c: { pads: [[30, 3]] } }),
        // 3. Dubbele lus
        ...railstuk('lus', -1, -45, t('DE DUBBELE LUS!')),
        bocht(60, 90, { items: [66], dier: [['blik', 30, { d: -3 }], ['blik', 31, { d: -2 }], ['blik', 32, { d: -4 }]] }),
        ...wissels('w2', -1, t('HOOG OF LAAG?'), [[-3, 0, 0], [-3, 5, 0], [0, 8, 0], [0, 8, 0]], HOOGL, LAAGR, { turn: -20 }),
        veer(), val(120, 0.88),
        // 4. De grote klim met kurkentrekkers
        ...klim(-1, 34, 30, t('NOG EEN KEER!'), [[-3, 0, 0], [-3, 14, 0], [-3, 28, 0], [-2, 34, 0], [2, 20, 0], [4, 8, 1], [0, 14, 2], [-3, 6, 2], [0, 2.6, 2]]),
        ...wissels('w3', 1, t('LAATSTE WISSEL!'), [[3, 0, 0], [3, 5, 0], [0, 8, 0], [0, 8, 0]], LINKS, RECHTS, { turn: -20 }),
        grote(t('DE GROTE SPRONG!')), val(130, 1.05),
        { len: 70, turn: 10, c: 'red', pads: [[20, -3], [52, 3]], items: [60] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    botsen: {
      railKl: [0x2ad0ff, 0x0a90ff, 0.9, 0xffd23a], vBlauw: 105, super: 'vuur', mood: 'kermis', licht: 'avond',
      name: t("Botsauto's"), btn: t('Botsen'), sub: t('rubberen wanden en iedereen ramt'), hook: t('bots je naar voren'),
      course: [
        start(),
        { len: 90, turn: -20, c: 'blue', items: [72], pads: [[22, -4], [22, 4]], hoop: [[12, 12, 0, 2.6]], dier: [['blik', 46, { d: -2 }], ['blik', 47, { d: -1 }], ['blik', 46, { d: 0 }], ['blik', 47, { d: 1 }], ['blik', 46, { d: 2 }]] },
        val(80, 1.0),
        // 1. De hal in
        hal({ len: 150, turn: 30, dier: [auto(40, -3), auto(62, 3, 0.4), auto(92, 0, 0.7), auto(120, -2, 0.2)], pads: [[30, 0], [76, -3], [134, 3]], items: [106], warn: [[2, 0, t('DE BOTSHAL IN!')]] }),
        hal({ len: 130, turn: -60, bank: 0.3, dier: [auto(34, 2, 0.1), auto(56, -3, 0.5), auto(84, 1, 0.8), auto(108, 3, 0.3)], pads: [[46, -4], [96, -4]] }),
        rand(), val(100, 1.0),
        bocht(55, 90, { items: [70], dier: [['clown', 36]] }),
        ...railstuk('kurk', 1, -20, t('OVER HET DAK!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['clown', 24]] }, b: { dier: [['botsauto', 80, { as: 3 }]] } }),
        // 2. De grote hal: vol
        hal({ len: 210, turn: 40, hw: 9.5, dier: [auto(30, -5), auto(34, 4, 0.5), auto(62, 0, 0.3), auto(90, -4, 0.8), auto(94, 5, 0.1), auto(124, 1, 0.6), auto(152, -3, 0.2), auto(158, 4, 0.9), auto(186, 0, 0.45)], pads: [[46, 0], [78, 5], [110, -5], [140, 0], [174, 4]], items: [100], warn: [[2, 0, t('SPITSUUR!')]] }),
        hal({ len: 120, turn: -70, bank: 0.35, dier: [auto(40, 0, 0.2), auto(70, 3, 0.6), auto(98, -3)], pads: [[56, -4.5], [106, -4]] }),
        kuip({ len: 120, turn: 60, slope: 0.3, pads: [[40, 5], [90, 5]] }),
        veer(), val(120, 0.88),
        ketting(110, 'red', 0.36, 3, { turn: -35, dier: [['clown', 60]] }),
        // 3. Buiten botsen, zonder wanden van rubber
        { len: 130, turn: 40, c: 'red', slope: 0.34, hw: 8, dier: [auto(30, -3, 0, { as: 5 }), auto(58, 3, 0.5, { as: 5 }), auto(90, 0, 0.3, { as: 5 })], pads: [[44, 3], [76, -3], [112, 0]], items: [70], warn: [[2, 0, t('ONTSNAPT!')]] },
        hal({ len: 150, turn: -45, dier: [auto(36, -3), auto(40, 3, 0.5), auto(74, 0, 0.2), auto(108, -3, 0.7), auto(112, 3, 0.1)], pads: [[56, 0], [92, 0], [134, 0]] }),
        bocht(65, 100, { items: [80] }),
        ...railstuk('golf', -1, -30, t('DE DRAAIMOLEN!')),
        grote(t('DOOR HET DAK!')), val(130, 1.05),
        { len: 80, turn: 20, c: 'red', pads: [[24, 3], [60, -3]], items: [70] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    rad: {
      railKl: [0xffd23a, 0xffa010, 0.9, 0xff5a8a], vBlauw: 105, super: 'vleugels', mood: 'kermis', licht: 'avond',
      name: t('Reuzenrad'), btn: t('Rad'), sub: t('stap in een bakje en spring eruit op het hoogste punt'), hook: t('veertig meter hoog, en dan springen'),
      course: [
        start(),
        { len: 90, turn: 25, c: 'blue', items: [70], pads: [[24, -4], [24, 4]], hoop: [[14, 13, 0, 2.7]], dier: [['clown', 52]] },
        val(80, 1.0),
        bocht(-55, 90, { items: [70] }),
        { len: 40, turn: 'recht', c: 'red' },
        // 1. Het eerste rad
        ...reuzenrad(1, t('STAP IN HET RAD!'), [[24, 2], [52, 0], [80, -2]]),
        bocht(65, 100, { items: [80] }),
        rand({ gap: 16 }), val(100, 1.0),
        { len: 100, turn: -30, c: 'red', dier: [['ballon', 30, { d: -3 }], ['ballon', 54, { d: 3 }], ['clown', 76]], pads: [[42, 0], [88, 3]] },
        ...railstuk('golf', -1, -30, t('DE DRAKENRAIL!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['clown', 24]] }, c: { dier: [['ballon', 30, { d: 0 }]] } }),
        // 2. Twee raderen na elkaar
        ...reuzenrad(-1, t('HET GROTE RAD!'), [[24, -2], [52, -4], [80, -1]]),
        kuip({ len: 120, turn: 60, slope: 0.3, pads: [[40, 5], [90, 5]] }),
        bocht(-60, 90, { items: [70] }),
        ...reuzenrad(1, t('NOG EEN RONDJE!'), [[24, 3], [52, 1], [80, 3]]),
        ketting(110, 'red', 0.36, 3, { turn: 35 }),
        veer(), val(120, 0.88),
        bocht(-65, 100, { dier: [['clown', 80]] }),
        { len: 40, turn: 'recht', c: 'red' },
        // 3. Het laatste rad staat vlak voor de finish
        ...reuzenrad(-1, t('SPRING NAAR DE FINISH!'), [[24, -3], [52, 0], [80, 2]]),
        { len: 70, turn: 10, c: 'red', pads: [[20, -3], [52, 3]], items: [60] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    water: {
      railKl: [0x2ad8c8, 0x0a9a90, 0.6, 0xffd23a], vBlauw: 105, super: 'ijs', mood: 'kermis', licht: 'dag',
      name: t('Wildwaterbaan'), btn: t('Water'), sub: t('je slee wordt een boomstam'), hook: t('van de waterval storten'),
      course: [
        start(),
        { len: 80, turn: -20, c: 'blue', items: [62], pads: [[22, -4], [22, 4]], hoop: [[12, 12, 0, 2.6]] },
        // 1. Het water in
        nat({ len: 110, turn: 55, pads: [[40, 4], [84, 4]], warn: [[2, 0, t('IN DE BOOMSTAM!')]] }),
        nat({ len: 120, turn: -65, pads: [[44, -4.4], [90, -4.4]], items: [66] }),
        { len: 60, c: 'red', slope: 0.3, zone: 'water', dier: [['straal', 30, { d: -3, kant: 1 }], ['straal', 44, { d: 3, kant: -1, phase: 0.5 }]], pads: [[14, 0]], warn: [[2, 0, t('WATERKANONNEN!')]] },
        // 2. De eerste waterval
        rand({ zone: 'water' }), val(110, 1.05, { zone: 'water' }),
        { len: 150, turn: 25, c: 'red', slope: 0.3, hw: 8, zone: 'water', dier: [['stam', 20, { len: 120 }], ['stam', 20, { len: 120, phase: 0.5, d: 3 }]], pads: [[50, -5], [104, 5]], items: [80], warn: [[2, 0, t('BOOMSTAMMEN!')]] },
        bocht(-55, 90),
        ...railstuk('slang', 1, 20, t('BOVEN HET WATER!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({ zone: 'water' }, { a: { dier: [['straal', 24, { d: 0 }]] } }),
        // 3. De lange goot met waterkanonnen
        nat({ len: 130, turn: 75, pads: [[44, 4.6], [92, 4.6]], dier: [['straal', 70, { d: -2, kant: 1 }]] }),
        nat({ len: 130, turn: -80, pads: [[44, -4.6], [92, -4.6]], items: [66], dier: [['straal', 74, { d: 2, kant: -1, phase: 0.4 }]] }),
        veer({ zone: 'water' }), val(120, 0.9, { zone: 'water' }),
        { len: 170, turn: 40, c: 'red', slope: 0.3, hw: 8.5, zone: 'water', dier: [['stam', 10, { len: 150, d: -3 }], ['stam', 10, { len: 150, phase: 0.33, d: 3 }], ['stam', 10, { len: 150, phase: 0.66 }], ['straal', 120, { d: 0, kant: 1 }]], pads: [[44, 0], [90, -5], [140, 5]], items: [70] },
        ketting(110, 'red', 0.36, 3, { turn: -35, zone: 'water' }),
        nat({ len: 110, turn: 50, pads: [[40, 4], [84, 4]] }),
        bocht(-60, 100, { items: [80] }),
        { len: 130, turn: 15, c: 'red', slope: 0.34, dier: [['clown', 50], ['blik', 78, { d: -1 }], ['blik', 79, { d: 0 }], ['blik', 78, { d: 1 }]], pads: [[34, 3], [104, -3]] },
        rand({ gap: 16 }), val(100, 1.0),
        // 4. De grote waterval
        grote(t('DE GROTE WATERVAL!'), { zone: 'water', gap: 30 }), val(160, 1.1, { zone: 'water' }),
        { len: 90, turn: -20, c: 'red', zone: 'water', dier: [['straal', 40, { d: -3, kant: 1 }], ['straal', 56, { d: 3, kant: -1, phase: 0.5 }]], pads: [[24, 3], [70, -3]], items: [80] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    paleis: {
      railKl: [0xc07aff, 0x8a2aff, 0.9, 0xf4eaff], vBlauw: 100, super: 'bliksem', mood: 'kermis', licht: 'nacht', night: true,
      name: t('Spiegelpaleis'), btn: t('Spiegels'), sub: t('vijf keer jezelf, maar één gang is echt'), hook: t('zie je jezelf, dan zit je fout'),
      course: [
        start(),
        { len: 90, turn: 20, c: 'blue', items: [72], pads: [[22, -4], [22, 4]], hoop: [[12, 12, 0, 2.6]], dier: [['clown', 50]] },
        val(80, 1.0),
        // 1. Leren: drie spiegels, breed open
        paleis({ len: 150, dier: [...spiegels(50, [1, 2]), ...spiegels(110, [3])], pads: [[70, -1.5], [128, 3]], warn: [[2, 0, t('ZIE JE JEZELF? FOUT!')]] }),
        paleis({ len: 130, turn: -45, bank: 0.25, dier: [...spiegels(46, [0]), ...spiegels(98, [2])], pads: [[60, -6], [112, 0]], items: [80] }),
        rand(), val(100, 1.0),
        bocht(70, 100, { items: [80], dier: [['clown', 60]] }),
        ...railstuk('lus', -1, -25, t('DE SPIEGELRAIL!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['clown', 24]] }, c: { dier: [['spiegel', 24, { d: -4 }], ['spiegel', 24, { d: 4 }]] } }),
        // 2. Drie rijen vlak na elkaar
        paleis({ len: 190, turn: 35, bank: 0.2, dier: [...spiegels(44, [4]), ...spiegels(92, [2]), ...spiegels(140, [0])], pads: [[58, 6], [108, 0], [156, -6]], items: [74], warn: [[2, 0, t('HET SPIEGELPALEIS!')]] }),
        kuip({ len: 120, turn: -70, slope: 0.3, pads: [[40, -5], [90, -5]] }),
        veer(), val(120, 0.88),
        // 3. Clowns tussen de spiegels
        paleis({ len: 180, turn: 30, bank: 0.2, dier: [...spiegels(50, [1]), ['clown', 74], ...spiegels(100, [3]), ['clown', 124, { phase: 0.5 }], ...spiegels(150, [2])], pads: [[62, -3], [112, 3], [166, 0]], warn: [[2, 0, t('PAS OP VOOR DE CLOWNS!')]] }),
        ketting(110, 'red', 0.36, 3, { turn: 35 }),
        bocht(-65, 90, { items: [70] }),
        paleis({ len: 160, dier: [...spiegels(40, [0]), ...spiegels(84, [4]), ...spiegels(130, [2])], pads: [[54, -6], [98, 6], [146, 0]] }),
        grote(t('DOOR DE SPIEGEL!')), val(130, 1.05),
        { len: 80, turn: 20, c: 'red', pads: [[24, 3], [60, -3]], items: [70], dier: [['clown', 42]] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    kanon: {
      railKl: [0xff7a2a, 0xff3a00, 0.9, 0xfff1d6], vBlauw: 110, super: 'raket', mood: 'kermis', licht: 'nacht', night: true,
      name: t('Kanonschot'), btn: t('Kanon'), sub: t('in het kanon, en over de hele kermis vliegen'), hook: t('stuur in de lucht naar de ballonnen'),
      course: [
        start(),
        { len: 80, turn: 20, c: 'blue', items: [62], pads: [[22, -4], [22, 4]], hoop: [[12, 12, 0, 2.6]] },
        // 1. Het eerste kanon
        ...kanonschot(t('IN HET KANON!'), 170, [[0.3, 0], [0.45, 2], [0.6, 3.5], [0.75, 2]]),
        bocht(-60, 100, { items: [80] }),
        { len: 120, turn: 10, c: 'red', slope: 0.34, dier: [['schip', 60, { phase: 0.25 }]], pads: [[36, -3], [96, 3]], warn: [[2, 0, t('HET PIRATENSCHIP!')]] },
        rand(), val(100, 1.0),
        ...railstuk('toren', 1, 25, t('DE RAKETRAIL!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['clown', 24]] } }),
        // 2. Twee kanonnen na elkaar
        ...kanonschot(t('VUUR!'), 180, [[0.25, -2], [0.38, -4], [0.52, -2], [0.66, 1], [0.8, 3]]),
        kuip({ len: 110, turn: 55, slope: 0.3, pads: [[36, 5], [84, 5]] }),
        ...kanonschot(t('NOG EEN KEER!'), 190, [[0.25, 2], [0.38, 0], [0.52, -3], [0.66, -4], [0.8, -1]]),
        bocht(-70, 100, { dier: [['blik', 40, { d: 0 }], ['blik', 41, { d: 1 }], ['blik', 42, { d: -1 }]] }),
        { len: 150, turn: 15, c: 'red', slope: 0.34, hw: 8, dier: [['schip', 44, { phase: 0.3 }], ['schip', 104, { phase: 0.5 }]], pads: [[26, 0], [74, -4], [132, 4]], items: [80] },
        veer(), val(120, 0.88),
        ketting(110, 'red', 0.36, 3, { turn: 30 }),
        bocht(-60, 90, { items: [70] }),
        // 3. Het reuzenkanon, over de hele kermis naar de finish
        ...kanonschot(t('HET REUZENKANON!'), 230, [[0.2, 0], [0.3, 3], [0.4, 4], [0.5, 1], [0.6, -3], [0.7, -4], [0.8, -1]]),
        { len: 70, turn: 'recht', c: 'red', pads: [[20, -3], [52, 3]], items: [60] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
  };
  for (const id in P) P[id].course = recht(P[id].course);
  return P;
};
