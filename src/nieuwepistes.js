// Dertien nieuwe pistes voor de vijf bergen die er al waren (22 dec, stap 4 van het plan): zo heeft elke berg er zes. Elke piste heeft één ding dat je navertelt.
import { t } from './i18n.js';
import { val, kuip, ketting, splits, start, bocht, rand, grote, veer, einde, kort, railstuk, rij, recht, wissels, spring } from './bouwstenen.js';

const pionnen = (o, d, n = 4) => Array.from({ length: n }, (_, i) => ['pion', o + i * 2.2, { d: d + (i % 2) * 0.9 }]);
const zee = (soort, vlot, x = {}) => ({ c: 'red', slope: 0.3, hw: 8, zee: soort, vlot, ...x });
const sporen = (k) => [[[0, 8, 0], [-4, 9, 0], [-6, 10, 0], [-4, 12, -k], [-3, 7, -k], [0, 2.6, -k]], [[0, 8, 0], [4, 9, 0], [6, 10, 0], [4, 12, k], [3, 7, k], [0, 2.6, k]]];
const kabel = (id, k, tekst, x = {}, na = {}) => { const [l, r] = sporen(0), w = wissels(id, k, tekst, [[k * 3, 0, 0], [k * 3, 6, 0], [0, 8, 0], [0, 8, 0]], l, r, x, na); for (const q of w[1].rails) Object.assign(q[3], { soort: 'kabel', kar: q[3].kar && [6, q[3].kar[1]] }); return w; };
const mijn = (g) => ({ c: 'red', slope: 0.34, hw: 7.4, zone: 'tunnel', ...g });

export const nieuwePistes = () => {
  const P = {
    // =========================================================================================== Sneeuwberg
    school: {
      railKl: [0xe5352b, 0xa01008, 0.4, 0xffc928], vBlauw: 100, super: 'vuur', mood: 'sneeuw', licht: 'dag',
      name: t('Skischool'), btn: t('Skischool'), sub: t('een slang van twintig kleine skiërs'), hook: t('niet door de les rijden'),
      course: [
        start(),
        { len: 90, turn: 20, c: 'blue', items: [70], pads: [[24, -4], [24, 4]], torii: [10], dier: [...pionnen(34, -1.4), ...pionnen(50, 1.4)] },
        val(80, 0.95),
        bocht(-60, 100, { items: [80] }),
        // 1. De eerste les: twintig kinderen in één lange slang
        { len: 130, turn: 15, c: 'red', slope: 0.28, hw: 8, dier: [['skier', 6, { n: 14, len: 124, v: 7, zwaai: 4.6, golf: 13 }]], pads: [[40, 5], [92, -5]], warn: [[2, 0, t('DE SKISCHOOL!')]] },
        bocht(55, 90, { items: [70] }),
        rand(), val(100, 0.95),
        // 2. Langs de sleeplift: links worden de skiërs naar boven getrokken
        { len: 120, turn: -40, c: 'red', slope: 0.32, hw: 8, bank: 0.25, dier: [['skier', 4, { n: 9, len: 112, v: -5, tussen: 12, zwaai: 0, d: -5.4 }], ...pionnen(40, 1), ...pionnen(78, -0.6)], pads: [[58, 4.6], [98, 4.6]], warn: [[2, -4, t('DE SLEEPLIFT!')]] },
        ...railstuk('slang', 1, 25, t('OVER DE LES HEEN!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: pionnen(16, 0, 6) }, c: { pads: [[30, 3]] } }),
        // 3. Slalom met pionnen, en daarna de grote slang
        { len: 120, turn: -30, c: 'red', slope: 0.34, dier: [...pionnen(20, 2.4), ...pionnen(48, -3.2), ...pionnen(76, 2.4)], pads: [[30, -3], [58, 3], [90, -3]], gates: [[104, 0]] },
        bocht(80, 110, { items: [90] }),
        val(90, 1.0),
        { len: 150, turn: -25, c: 'red', slope: 0.3, hw: 8.5, dier: [['skier', 6, { n: 20, len: 144, v: 8, zwaai: 5.4, golf: 16 }]], pads: [[36, 0], [80, 5], [124, -5]], items: [60], warn: [[2, 0, t('TWINTIG SKIËRS!')]] },
        kuip({ len: 120, turn: -65, slope: 0.28, pads: [[40, -5], [90, -5]] }),
        veer(), val(120, 0.85),
        bocht(60, 90, { items: [70], dier: pionnen(30, 0) }),
        ketting(110, 'red', 0.36, 3, { turn: 20 }),
        grote(t('NAAR DE SKIHUT!')), val(130, 1.05),
        { len: 100, turn: -10, c: 'red', dier: [['skier', 8, { n: 8, len: 88, v: 7, zwaai: 4, golf: 12 }]], pads: [[30, 4], [66, -4]], items: [82] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    blazer: {
      railKl: [0x5ad8ff, 0x18a8ff, 1.0, 0xffffff], vBlauw: 105, super: 'vleugels', mood: 'sneeuw', licht: 'nacht', night: true,
      name: t('Sneeuwkanonnen'), btn: t('Kanonnen'), sub: t('laat je de lucht in blazen'), hook: t('spring in de straal'),
      course: [
        start(),
        { len: 80, turn: -15, c: 'blue', items: [62], pads: [[22, -4], [22, 4]], hoop: [[12, 12, 0, 2.6], [44, 12, -3, 3], [44, 12, 3.4, 2.6]] },
        // 1. Het eerste kanon: wie in de straal rijdt, vliegt
        ...spring('blazer', [[0]], t('IN DE STRAAL!')), val(110, 0.8),
        bocht(60, 100, { items: [80] }),
        { len: 80, turn: -20, c: 'red', hoop: [[14, 14, -3, 3], [40, 14, 3, 3]], pads: [[20, 3.6], [46, -3.6]] },
        rand(), val(90, 0.95),
        // 2. Drie stralen op rij
        ...spring('blazer', [[-2.6], [2.6], [0]], t('DRIE STRALEN!')), val(120, 0.75),
        bocht(-75, 110, { items: [90] }),
        ...railstuk('toren', -1, 40, t('DE BUIS OMHOOG!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { c: { hoop: [[14, 14, 0, 2.6]] } }),
        // 3. De bully trekt de piste glad
        { len: 130, turn: 25, c: 'red', slope: 0.32, hw: 8.5, bully: [70, 8, 0], pads: [[24, -4.4], [96, 4.4]], items: [116], hoop: [[36, 14, 3, 3]] },
        kuip({ len: 130, turn: -80, slope: 0.28, pads: [[44, -5], [92, -5]] }),
        ketting(110, 'red', 0.36, 3, { turn: 20 }),
        // 4. Links laag en veilig, rechts het reuzenkanon
        ...spring('blazer', [[3.4, 2.4], [-3.4]], t('KIES JE KANON!')), val(130, 0.85),
        bocht(70, 100, { items: [80] }),
        { len: 90, turn: -40, c: 'red', bank: 0.35, hoop: [[16, 14, 0, 2.8], [50, 14, -3.4, 3], [50, 14, 3.8, 2.4]], pads: [[36, -3.6], [74, 0]] },
        rand({ gap: 14 }), val(100, 1.0),
        grote(t('BOVEN DE LICHTEN!')), val(140, 1.0),
        { len: 100, turn: 15, c: 'red', pads: [[20, -3], [60, 3]], items: [80] },
        ...einde(),
      ],
      short: kort(),
    },
    // =========================================================================================== Toverberg
    speel: {
      railKl: [0xff8a1a, 0xff4a00, 0.5, 0x2f7de1], vBlauw: 100, super: 'bliksem', mood: 'speel', licht: 'dag', jager: 'domino',
      name: t('Speelgoedkamer'), btn: t('Speelgoed'), sub: t('zo klein als een muis'), hook: t('dominostenen vallen achter je'),
      course: [
        start(),
        { len: 90, turn: 20, c: 'blue', items: [70], pads: [[24, -4], [24, 4]], dier: [['blok', 40, { d: 0 }], ['blok', 56, { d: -3 }], ['blok', 56, { d: 3 }]] },
        val(90, 0.95),
        // 1. Stuiterballen rollen van de kast
        { len: 120, turn: -55, c: 'red', slope: 0.32, hw: 8, bank: 0.3, dier: [['stuitbal', 24, { phase: 0.1 }], ['stuitbal', 50, { phase: 0.5, kant: -1 }], ['stuitbal', 78, { phase: 0.8 }], ['stuitbal', 100, { phase: 0.3, kant: -1 }]], pads: [[60, -4.4]], items: [108], warn: [[2, 0, t('STUITERBALLEN!')]] },
        bocht(60, 90),
        // 2. De trein rijdt over de piste
        { len: 100, turn: 10, c: 'red', slope: 0.3, hw: 7.5, dier: [['speeltrein', 56]], pads: [[24, 0], [80, -3.4]], items: [92], warn: [[2, 0, t('DE TREIN!')]] },
        rand(), val(100, 1.0),
        ...railstuk('lus', -1, -30, t('RACEBAAN!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['blok', 24, { d: -2 }], ['blok', 24, { d: 2 }]] }, c: { dier: [['robot', 24]] } }),
        // 3. Vijfhonderd dominostenen
        { len: 60, turn: 10, c: 'red', warn: [[2, 0, t('NIET OMSTOTEN!')]], pads: [[36, 0]] },
        { len: 130, turn: -60, c: 'red', slope: 0.36, bank: 0.35, zone: 'lawine', pads: [[36, -3.9], [92, -3.9]] },
        { len: 110, turn: 70, c: 'red', slope: 0.36, bank: 0.35, zone: 'lawine', pads: [[60, 3.9]], items: [90] },
        { len: 36, c: 'red', slope: 0, jump: 30, zone: 'lawine', pads: [[8, 0]] }, val(110, 1.0, { zone: 'lawine' }),
        { len: 110, turn: -45, c: 'red', bank: 0.35, zone: 'lawine', dier: [['blok', 40, { d: 0 }], ['blok', 74, { d: 3 }]], pads: [[56, -3.9]] },
        // 4. Robots op wacht
        { len: 120, turn: 50, c: 'red', slope: 0.32, hw: 8, bank: 0.25, dier: [['robot', 24, { phase: 0.1 }], ['robot', 52, { phase: 0.5 }], ['robot', 80, { phase: 0.8, period: 7 }]], pads: [[38, 4], [66, -4]], items: [104], warn: [[2, 0, t('ROBOTS!')]] },
        veer(), val(120, 0.85),
        { len: 100, turn: -50, c: 'red', hw: 7.5, bank: 0.35, dier: [['speeltrein', 60, { kant: -1, phase: 0.3 }]], pads: [[30, -3.6], [84, -3.6]] },
        bocht(35, 90, { items: [70], dier: [['stuitbal', 40, { phase: 0.4 }]] }),
        grote(t('VAN HET BED!')), val(130, 1.05),
        { len: 100, turn: -10, c: 'red', dier: [['blok', 30, { d: -1.2 }], ['blok', 32, { d: 1.2 }], ['robot', 70, { period: 7 }]], pads: [[46, 4]], items: [86] },
        ...einde(),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    wolken: {
      railKl: [0xff5a8a, 0xff2a6a, 0.6, 0xfff27a], vBlauw: 105, super: 'vleugels', mood: 'wolken', licht: 'ochtend', grav: 0.8, hoog: 1.4,
      name: t('Wolkenrijk'), btn: t('Wolken'), sub: t('van wolk naar wolk, boven alles'), hook: t('niet naast de wolk'),
      course: [
        start(),
        { len: 80, turn: 15, c: 'blue', items: [62], pads: [[22, -4], [22, 4]] },
        // 1. De eerste wolken
        ...spring('wolk', [[0]], t('SPRING OP DE WOLK!')), zee('lucht', [[40, 46, -3, 2.8, 'wolk'], [90, 40, 3, 2.8, 'wolk']], { len: 140, slope: 0.4, pads: [[66, -3], [112, 3]] }),
        bocht(-60, 100, { items: [80] }),
        { len: 90, turn: 20, c: 'red', slope: 0.34, dier: [['donder', 34, { d: -2.4 }], ['donder', 62, { d: 2.4, phase: 0.5 }]], pads: [[48, 2.8], [78, -2.8]], warn: [[2, 0, t('ONWEER!')]] },
        rand(), val(110, 0.85),
        bocht(55, 90, { items: [70] }),
        ...railstuk('slang', 1, -40, t('REGENBOOG!'), { rail: [4, 182, [[3, 0, 0], [3, 8, 0], [1, 15, 0], [-2, 18, 0], [-3, 16, 0], [-1, 11, 0], [2, 6, 0], [0, 2.6, 0]], { soort: 'boog' }] }),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { b: { dier: [['donder', 50, { d: 2 }]] } }),
        // 2. Wolk naar wolk
        ...spring('wolk', [[-2.6], [2.6], [-2.6]], t('WOLK, WOLK, WOLK!')), zee('lucht', [[44, 60, 0, 3.2, 'wolk']], { len: 120, slope: 0.4, pads: [[72, 0]] }),
        { len: 110, turn: 65, c: 'red', bank: 0.42, pads: [[60, 3.9]], items: [30] },
        zee('lucht', [[6, 34, -3.4, 2.6, 'wolk'], [44, 34, 3.4, 2.6, 'wolk'], [82, 34, -3.4, 2.6, 'wolk'], [120, 34, 3.4, 2.6, 'wolk']], { len: 160, turn: -20, pads: [[24, -3.4], [62, 3.4], [100, -3.4], [138, 3.4]], warn: [[2, 0, t('BLIJF OP DE WOLK!')]] }),
        bocht(-70, 110, { items: [90] }),
        ...railstuk('slang', -1, 30, t('NOG EEN REGENBOOG!'), { rail: [4, 182, [[-3, 0, 0], [-3, 9, 0], [0, 17, 0], [3, 20, 0], [3, 16, 0], [0, 10, 0], [-1, 5, 0], [0, 2.6, 0]], { soort: 'boog' }] }),
        { len: 100, turn: -20, c: 'red', dier: [['donder', 26, { d: 0 }], ['donder', 54, { d: -3, phase: 0.4 }], ['donder', 54, { d: 3, phase: 0.7 }]], pads: [[40, 3.6], [80, 0]] },
        grote(t('HET LAATSTE GAT!')), val(140, 0.95),
        { len: 90, turn: 10, c: 'red', pads: [[20, -3], [56, 3]], items: [74] },
        ...einde(),
      ],
      short: kort(),
    },
    // =========================================================================================== IJsberg
    pinguin: {
      railKl: [0x4ac8ff, 0x1a98ff, 0.6, 0xffffff], vBlauw: 105, super: 'ijs', mood: 'poolzee', licht: 'dag',
      name: t('Pinguïnparade'), btn: t('Pinguïns'), sub: t('een hele kolonie glijdt met je mee'), hook: t('ram ze als kegels'),
      course: [
        start(),
        { len: 90, turn: -20, c: 'blue', items: [72], pads: [[22, -4], [22, 4]], dier: [['pinguin', 40, { gedrag: 'staat', d: -1 }], ['pinguin', 42, { gedrag: 'staat', d: 0.4 }], ['pinguin', 42, { gedrag: 'staat', d: -2.4 }], ['pinguin', 60, { gedrag: 'staat', d: 2.6 }]] },
        val(90, 0.95),
        // 1. De eerste kolonie glijdt mee
        { len: 150, turn: 40, c: 'red', slope: 0.32, hw: 8, bank: 0.25, dier: [['pinguin', 4, { n: 14, len: 146 }]], pads: [[40, 4.6], [100, -4.6]], items: [130], warn: [[2, 0, t('DE PARADE!')]] },
        bocht(-70, 100),
        rand(), val(100, 1.0),
        // 2. Zeehonden in de zon
        { len: 110, turn: 25, c: 'red', slope: 0.3, hw: 8, dier: [['zeehond', 26, { d: -3 }], ['zeehond', 44, { d: 2.6 }], ['zeehond', 62, { d: -0.6 }], ['zeehond', 82, { d: 4 }]], pads: [[52, -4.4], [96, 0]], warn: [[2, 0, t('ZEEHONDEN!')]] },
        ...railstuk('golf', 1, 25, t('IJSGLIJBAAN!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: rij('pinguin', 12, 32, 5, 0, { gedrag: 'staat' }) }, c: { dier: [['zeehond', 24, { d: -2 }]] } }),
        kuip({ len: 130, turn: -65, slope: 0.28, pads: [[44, -5], [92, -5]], items: [70] }),
        // 3. De grote parade
        { len: 180, turn: 45, c: 'red', slope: 0.34, hw: 9, bank: 0.2, dier: [['pinguin', 4, { n: 22, len: 176, breed: 11 }]], pads: [[30, -5], [80, 5], [130, -5]], items: [156], warn: [[2, 0, t('HONDERD PINGUÏNS!')]] },
        rand({ gap: 14 }), val(110, 1.0),
        bocht(65, 100, { items: [80], dier: [['zeehond', 30, { d: -3 }]] }),
        veer(), val(120, 0.85),
        { len: 110, turn: -60, c: 'red', bank: 0.4, dier: [['pinguin', 4, { n: 10, len: 104 }]], pads: [[60, -3.9]] },
        ketting(110, 'red', 0.36, 3, { turn: 20 }),
        grote(t('DE ZEE OP!')), val(130, 1.05),
        { len: 100, turn: -10, c: 'red', dier: [['zeehond', 34, { d: 0 }], ...rij('pinguin', 58, 74, 4, -3, { gedrag: 'staat' })], pads: [[20, 3.6], [66, 3]], items: [86] },
        ...einde(),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    schots: {
      railKl: [0xffb04a, 0xff7a10, 0.7, 0xeaf8ff], vBlauw: 100, super: 'ijs', mood: 'poolzee', licht: 'avond',
      name: t('Schotsenbaai'), btn: t('Schotsen'), sub: t('van ijsschots naar ijsschots'), hook: t('ze zinken achter je'),
      course: [
        start(),
        { len: 80, turn: 15, c: 'blue', items: [62], pads: [[22, -4], [22, 4]], hoop: [[12, 12, 0, 2.6]] },
        val(80, 0.9),
        { len: 40, c: 'red', pads: [[20, 0]], warn: [[4, 0, t('BLIJF OP HET IJS!')]] },
        // 1. De eerste schotsen
        zee('zee', [[2, 24, 0, 3, 'schots'], [28, 22, -3, 2.6, 'schots'], [52, 22, 0, 2.6, 'schots'], [76, 22, 3, 2.6, 'schots'], [100, 26, 0, 3, 'schots']], { len: 130, turn: 10, pads: [[38, -3], [86, 3]] }),
        bocht(-65, 100, { items: [80] }),
        rand(), val(100, 0.95),
        // 2. De orka springt over de baan
        { len: 120, turn: 35, c: 'red', slope: 0.3, hw: 8, dier: [['orka', 50], ['orka', 84, { phase: 0.45, kant: -1 }]], pads: [[34, 0], [102, 4]], items: [112], warn: [[2, 0, t('ORKA!')]] },
        ...railstuk('kurk', -1, -30, t('OVER DE BAAI!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { c: { dier: [['zeehond', 24, { d: 2 }]] } }),
        // 3. Links snel, rechts veilig
        zee('zee', [[2, 24, 0, 6, 'schots'], [30, 20, -4.6, 2.2, 'schots'], [54, 20, -5, 2.2, 'schots'], [78, 20, -4.4, 2.2, 'schots'], [102, 20, -5, 2.2, 'schots'], [28, 44, 4, 3, 'schots'], [74, 50, 4, 3, 'schots'], [126, 30, 0, 6, 'schots']], { len: 160, turn: -30, hw: 8.5, pads: [[40, -4.6], [64, -5], [88, -4.4], [112, -5], [140, 0]], warn: [[2, 0, t('LINKS OF RECHTS?')]] }),
        bocht(75, 110, { items: [90] }),
        veer(), val(120, 0.85),
        { len: 110, turn: -60, c: 'red', bank: 0.4, dier: [['orka', 60, { phase: 0.2 }]], pads: [[64, -3.9]] },
        // 4. De lange oversteek
        { len: 40, c: 'red', pads: [[20, 0]], items: [30], warn: [[4, 0, t('DE LANGE OVERSTEEK!')]] },
        zee('zee', [[2, 22, 0, 3, 'schots'], [26, 20, 3.4, 2.4, 'schots'], [48, 20, 0, 2.4, 'schots'], [70, 20, -3.4, 2.4, 'schots'], [92, 20, -5, 2.4, 'schots'], [114, 20, -1.6, 2.4, 'schots'], [136, 20, 2, 2.4, 'schots'], [158, 30, 0, 3.4, 'schots']], { len: 190, turn: 45, pads: [[36, 3.4], [80, -3.4], [146, 2]], dier: [['orka', 100, { phase: 0.6 }]] }),
        bocht(-45, 90, { items: [70] }),
        grote(t('OVER DE ORKA!')), val(130, 1.05, { dier: [['orka', 60, { phase: 0.1, period: 3.6 }]] }),
        { len: 90, turn: 20, c: 'red', pads: [[20, -3], [56, 3]], items: [74], dier: [['zeehond', 40, { d: -2.6 }]] },
        ...einde(),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    mammoet: {
      railKl: [0xf2e6c8, 0xb89a60, 0.3, 0x6a4a34], vBlauw: 100, super: 'vuur', mood: 'poolzee', licht: 'storm',
      name: t('Mammoetvallei'), btn: t('Mammoet'), sub: t('glij onder hun buik door'), hook: t('tussen de poten van een reus'),
      course: [
        start(),
        { len: 90, turn: 20, c: 'blue', items: [72], pads: [[22, -4], [22, 4]], hoop: [[12, 12, 0, 2.6], [48, 13, 3, 3]] },
        val(90, 0.95),
        bocht(-55, 100, { items: [80] }),
        // 1. De eerste mammoet
        { len: 110, turn: 10, c: 'red', slope: 0.32, hw: 8.5, dier: [['mammoet', 60, { d: 0 }]], pads: [[30, 0], [84, 0]], warn: [[2, 0, t('ONDER DE BUIK DOOR!')]] },
        rand(), val(100, 1.0),
        // 2. Vallende ijspegels
        { len: 120, turn: 65, c: 'red', slope: 0.32, bank: 0.35, dier: [['pegel', 26], ['pegel', 46, { phase: 0.4 }], ['pegel', 66, { phase: 0.7 }], ['pegel', 86, { phase: 0.2 }]], pads: [[58, 3.9]], items: [104], warn: [[2, 0, t('IJSPEGELS!')]] },
        ...railstuk('lus', 1, -50, t('SLAGTANDRAIL!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['pegel', 20], ['pegel', 32, { phase: 0.5 }]] } }),
        // 3. De kudde
        { len: 160, turn: -20, c: 'red', slope: 0.34, hw: 9, dier: [['mammoet', 40, { d: -1.6 }], ['mammoet', 84, { d: 1.8, phase: 0.4 }], ['mammoet', 128, { d: 0, phase: 0.7 }]], pads: [[22, -1.6], [66, 1.8], [108, 0]], items: [146], warn: [[2, 0, t('DE HELE KUDDE!')]] },
        // 4. De storm brengt een lawine
        { len: 50, turn: 0, c: 'red', warn: [[2, 0, t('LAWINE!')]], pads: [[30, 0]] },
        { len: 120, turn: 75, c: 'red', bank: 0.42, zone: 'lawine', pads: [[62, 3.9]] },
        { len: 36, c: 'red', slope: 0, jump: 30, zone: 'lawine', pads: [[8, 0]] }, val(110, 1.0, { zone: 'lawine' }),
        { len: 110, turn: -60, c: 'red', bank: 0.4, zone: 'lawine', pads: [[60, -3.9]], items: [80] },
        kuip({ len: 120, turn: -40, slope: 0.28, pads: [[40, -5], [88, -5]] }),
        veer(), val(120, 0.85),
        { len: 120, turn: 45, c: 'red', slope: 0.34, hw: 8.5, bank: 0.35, dier: [['mammoet', 60, { d: 1, phase: 0.2 }], ['pegel', 96], ['pegel', 106, { phase: 0.5 }]], pads: [[40, 1], [84, 2]] },
        grote(t('OVER DE KUDDE!')), val(140, 1.05),
        { len: 100, turn: -10, c: 'red', dier: [['mammoet', 60, { d: 1 }]], pads: [[24, 0], [84, -3]], items: [90] },
        ...einde(),
      ],
      short: kort(),
    },
    // =========================================================================================== Zwarte Berg
    schans: {
      railKl: [0xffffff, 0x5fa8ff, 0.4, 0xe5352b], vBlauw: 115, super: 'vleugels', mood: 'zwart', licht: 'dag', hoog: 2,
      name: t('Reuzenschans'), btn: t('Schans'), sub: t('vier schansen, de laatste over een heel dal'), hook: t('vlieg een heel dal over'),
      course: [
        start(),
        { len: 70, turn: 10, c: 'blue', items: [54], pads: [[20, -4], [20, 4]], hoop: [[10, 11, 0, 2.6]] },
        // 1. De oefenschans
        grote(t('SCHANS EEN!')), val(130, 0.95),
        bocht(-55, 100, { items: [80] }),
        ketting(100, 'red', 0.4, 3, { turn: 20 }),
        // 2. De tweede, met zijwind
        grote(t('SCHANS TWEE: WIND!'), { zone: 'wind' }), val(150, 1.0, { zone: 'wind' }),
        { len: 60, c: 'red', zone: 'wind', pads: [[30, 0]] },
        bocht(70, 110, { items: [90] }),
        ...railstuk('toren', 1, -35, t('NAAR DE TOREN!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { c: { jump: 24 } }),
        // 3. De derde: van rand naar rand
        { len: 60, turn: -10, c: 'red', slope: 0.4, pads: [[20, 0], [44, 0]] },
        grote(t('SCHANS DRIE!'), { zone: 'wind' }), val(170, 1.05, { zone: 'wind' }),
        kuip({ len: 130, turn: 80, slope: 0.28, pads: [[44, 5], [92, 5]], items: [110] }),
        bocht(-70, 100),
        rand({ gap: 14 }), val(100, 1.0),
        { len: 100, turn: 30, c: 'red', slope: 0.34, hw: 8.5, bully: [56, 8, 2.6], pads: [[24, -4.4], [80, 4.4]], items: [92] },
        bocht(-45, 90),
        // 4. De reuzenschans: een heel dal onder je
        { len: 90, turn: 'recht', c: 'red', slope: 0.5, pads: [[20, 0], [48, 0], [76, 0]], warn: [[2, 0, t('DE REUZENSCHANS!')]] },
        { len: 60, c: 'red', slope: -0.05, pads: [[16, 0]], jump: 48, big: true, gap: 50, zone: 'wind' },
        val(230, 1.0, { zone: 'wind' }),
        { len: 110, turn: 10, c: 'red', slope: 0.4, pads: [[40, -3], [80, 3]], items: [100] },
        ...einde(),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    kabel: {
      railKl: [0x3a3f4a, 0x000000, 0, 0xffc928], vBlauw: 105, super: 'raket', mood: 'zwart', licht: 'ochtend',
      name: t('Kabelbaan'), btn: t('Kabel'), sub: t('glij over de kabel van de lift'), hook: t('pas op voor de gondels'),
      course: [
        start(),
        { len: 80, turn: -15, c: 'blue', items: [62], pads: [[22, -4], [22, 4]], hoop: [[12, 12, 0, 2.6]] },
        val(90, 1.0),
        bocht(55, 90, { items: [70] }),
        ...kabel('k1', 1, t('OP DE KABEL!')),
        bocht(-70, 100),
        rand(), val(110, 1.0),
        { len: 110, turn: 40, c: 'red', slope: 0.32, hw: 8.5, bank: 0.25, bully: [60, 8, 0.2], pads: [[26, 4.4], [84, -4.4]], items: [98] },
        ...kabel('k2', -1, t('KIES JE KABEL!'), { turn: -20 }),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits(),
        kuip({ len: 130, turn: 64, slope: 0.28, pads: [[44, 5], [92, 5]], items: [110] }),
        veer(), val(120, 0.85),
        bocht(-60, 100, { items: [30] }),
        ...kabel('k3', 1, t('HOOG BOVEN HET DAL!'), { turn: -15 }),
        rand({ gap: 14 }), val(110, 1.0),
        ketting(110, 'red', 0.38, 3, { turn: 30 }),
        bocht(-50, 90, { items: [70] }),
        grote(t('NAAR HET DALSTATION!')), val(140, 1.05),
        { len: 100, turn: 15, c: 'red', pads: [[20, 3], [60, -3]], items: [84] },
        ...einde(),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    mijn: {
      railKl: [0x8a8f9a, 0xff7a1a, 0.25, 0x6a4526], vBlauw: 105, super: 'raket', mood: 'mijn', licht: 'nacht', night: true, jager: 'lont', jagerMaat: 1.3,
      name: t('Mijnschacht'), btn: t('Mijn'), sub: t('een mijnkarrit in het donker'), hook: t('de lont brandt achter je'),
      course: [
        start(),
        { len: 80, turn: 15, c: 'blue', items: [62], pads: [[22, -4], [22, 4]], dier: [['kist', 40, { d: 0 }], ['kist', 41, { d: 2 }]] },
        mijn({ len: 120, turn: -45, bank: 0.3, pads: [[36, -3], [88, -3]], dier: [['kist', 60, { d: 2.4 }]], items: [106], warn: [[2, 0, t('DE MIJN IN!')]] }),
        rand(), val(90, 1.0),
        // 1. De eerste mijnkar
        ...wissels('m1', 1, t('IN DE MIJNKAR!'), [[3, 0, 0], [3, 5, 0], [0, 8, 0], [0, 8, 0]], sporen(0)[0], sporen(1)[1], { turn: 20, pads: [[70, -3.2], [150, -3.2], [226, 3.2]] }),
        mijn({ len: 120, turn: 55, bank: 0.35, pads: [[16, 0], [60, 3.6], [104, 3.6]], dier: [['vleer', 30], ['vleer', 52, { phase: 0.4, kant: -1 }], ['vleer', 78, { phase: 0.7 }]], items: [100], warn: [[2, 0, t('VLEERMUIZEN!')]] }),
        bocht(-60, 90),
        // 2. De lont brandt
        { len: 60, turn: 5, c: 'red', dier: [['dynamiet', 40, { d: -3 }]], pads: [[30, 2]], warn: [[2, 0, t('DE LONT BRANDT!')]] },
        { len: 110, turn: 55, c: 'red', bank: 0.4, zone: 'lawine', pads: [[60, 3.9]] },
        { len: 36, c: 'red', slope: 0, jump: 30, zone: 'lawine', pads: [[8, 0]] }, val(100, 1.0, { zone: 'lawine' }),
        { len: 70, turn: 'recht', c: 'red', zone: 'lawine', bank: 0.35 },
        ...splits(),
        ...wissels('m2', -1, t('HOOG OF LAAG?'), [[-3, 0, 0], [-3, 5, 0], [0, 8, 0], [0, 8, 0]], sporen(1)[0], sporen(0)[1], { turn: -30, zone: 'lawine' }),
        // 3. Dynamiet
        mijn({ len: 130, turn: 60, bank: 0.35, zone: 'tunnel lawine', dier: [['dynamiet', 34, { d: -2 }], ['dynamiet', 64, { d: 2.6, phase: 0.5 }], ['dynamiet', 96, { d: -1, phase: 0.2 }]], pads: [[50, -3.6], [80, 3.6]], warn: [[2, 0, t('DYNAMIET!')]] }),
        bocht(-75, 110, { items: [90] }),
        veer(), val(120, 0.9),
        ...wissels('m3', 1, t('LAATSTE WISSEL!'), [[3, 0, 0], [3, 5, 0], [0, 8, 0], [0, 8, 0]], sporen(1)[0], sporen(1)[1], { turn: 35, pads: [[70, -3.2], [150, -3.2], [226, 3.2]] }),
        mijn({ len: 110, turn: -30, pads: [[30, 0], [80, -3]], dier: [['kist', 52, { d: 0 }], ['kist', 53, { d: -2 }], ['vleer', 74]] }),
        grote(t('HET DAGLICHT IN!')), val(140, 1.05),
        { len: 100, turn: 10, c: 'red', pads: [[20, -3], [60, 3]], items: [84] },
        ...einde(),
      ],
      short: kort({ trees: [], snow: [[236, 268]] }),
    },
    // =========================================================================================== Wereldberg
    stad: {
      railKl: [0xffc928, 0xff9a00, 0.8, 0x2a2d34], vBlauw: 110, super: 'bliksem', mood: 'stad', licht: 'nacht', night: true,
      name: t('Wolkenkrabberstad'), btn: t('De stad'), sub: t('trappen, taxi\'s en de metro'), hook: t('over het dak van een taxi'),
      course: [
        start(),
        { len: 90, turn: 15, c: 'blue', items: [72], pads: [[22, -4], [22, 4]], dier: [['duif', 48, { n: 7 }]] },
        // 1. De trappen van het park
        { len: 80, c: 'red', slope: 0.4, trap: true, warn: [[2, 0, t('DE TRAPPEN AF!')]] },
        val(80, 0.9),
        bocht(-60, 100, { items: [80] }),
        // 2. Van taxi naar taxi
        ...spring('taxi', [[0]], t('OP HET DAK VAN DE TAXI!')), { len: 110, turn: 10, c: 'red', slope: 0.4, items: [90], pads: [[70, -3]] },
        rand(), val(100, 1.0),
        // 3. De metro in
        { len: 170, turn: 50, c: 'red', slope: 0.34, hw: 8, zone: 'tunnel', bank: 0.2, dier: [['metro', 6, { d: -4.2, len: 160 }]], pads: [[40, 3.6], [90, 3.6], [140, 3.6]], items: [120], warn: [[2, 0, t('DE METRO IN!')]] },
        bocht(-70, 100, { dier: [['duif', 50, { n: 6, kant: -1 }]] }),
        ...railstuk('slang', 1, 45, t('LANGS DE GEVELS!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['pion', 20, { d: -1 }], ['pion', 22, { d: 0 }], ['pion', 20, { d: 1 }]] }, c: { dier: [['duif', 24, { n: 5 }]] } }),
        // 4. Spitsuur: drie taxi's na elkaar
        { len: 30, c: 'red', pads: [[14, 0]], hoop: [[24, 11, 0, 2.6]] },
        ...spring('taxi', [[-2.6], [2.6], [-2.6]], t('SPITSUUR!')), { len: 110, turn: -15, c: 'red', slope: 0.42, items: [90], pads: [[70, 3]] },
        { len: 70, c: 'red', slope: 0.4, trap: true },
        kuip({ len: 130, turn: 80, slope: 0.28, pads: [[44, 5], [92, 5]] }),
        rand({ gap: 14 }), val(110, 1.0),
        bocht(-65, 100, { items: [80] }),
        ketting(110, 'red', 0.38, 3, { turn: 20 }),
        { len: 70, turn: -15, c: 'red', dier: [['duif', 34, { n: 8 }]], pads: [[54, 0]] },
        grote(t('VAN DAK NAAR DAK!'), { gap: 20 }), val(140, 1.0),
        { len: 100, turn: 10, c: 'red', pads: [[20, -3], [60, 3]], items: [84] },
        ...einde(),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    viking: {
      railKl: [0xd8a23a, 0x8a5a10, 0.4, 0xb8322a], vBlauw: 100, super: 'vuur', mood: 'viking', licht: 'ochtend',
      name: t('Vikingfjord'), btn: t('Vikings'), sub: t('van drakenschip naar drakenschip'), hook: t('spring van boeg naar boeg'),
      course: [
        start(),
        { len: 90, turn: -15, c: 'blue', items: [72], pads: [[22, -4], [22, 4]], torii: [10], hoop: [[36, 12, 0, 2.6]] },
        val(90, 0.95),
        bocht(55, 90, { items: [70] }),
        // 1. Het eerste schip
        { len: 40, c: 'red', slope: 0.06, pads: [[14, 0], [28, 0, 2.6, 'veer', 'schild']], warn: [[2, 0, t('AAN BOORD!')]] },
        zee('zee', [[34, 36, 0, 2.9, 'drakar'], [84, 36, 0, 2.9, 'drakar']], { len: 130, slope: 0.36, jump: 68, pads: [[50, 0], [102, 0]] }),
        bocht(-65, 100, { items: [80] }),
        // 2. Bijlen
        { len: 110, turn: 30, c: 'red', slope: 0.32, hw: 8, dier: [['bijl', 26], ['bijl', 48, { phase: 0.4, kant: -1 }], ['bijl', 70, { phase: 0.7 }], ['bijl', 90, { phase: 0.2, kant: -1 }]], pads: [[60, 4]], warn: [[2, 0, t('BIJLEN!')]] },
        rand(), val(100, 1.0),
        ...railstuk('golf', -1, -20, t('DE ZEESLANG!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['ton', 22, { d: -1.4 }], ['ton', 22, { d: 1.4 }]] } }),
        // 3. De vloot: vier schepen, om en om
        { len: 40, c: 'red', slope: 0.06, pads: [[14, 0], [28, 0, 2.6, 'veer', 'schild']], items: [8], warn: [[2, 0, t('DE HELE VLOOT!')]] },
        zee('zee', [[32, 32, -2.8, 2.8, 'drakar'], [72, 32, 2.8, 2.8, 'drakar'], [112, 32, -2.8, 2.8, 'drakar'], [152, 34, 0, 3, 'drakar']], { len: 196, turn: -15, slope: 0.36, hw: 8.5, pads: [[50, -2.8], [90, 2.8], [130, -2.8], [172, 0]] }),
        bocht(75, 110, { items: [90] }),
        { len: 120, turn: -30, c: 'red', slope: 0.34, dier: [['ton', 30, { d: 0 }], ['ton', 31, { d: 1.6 }], ['bijl', 56], ['ton', 80, { d: -3 }], ['ton', 80, { d: -1.4 }]], pads: [[44, -3.4], [96, 3]] },
        kuip({ len: 120, turn: -50, slope: 0.28, pads: [[40, -5], [88, -5]], items: [70] }),
        veer(), val(120, 0.85),
        bocht(60, 100, { dier: [['bijl', 40, { phase: 0.3 }]] }),
        grote(t('VOOR ODIN!')), val(140, 1.05),
        { len: 100, turn: -15, c: 'red', dier: [['ton', 40, { d: -1 }], ['ton', 40, { d: 0.8 }]], pads: [[20, 3], [64, -3]], items: [84] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    himal: {
      railKl: [0xe5352b, 0xffc928, 0.4, 0x2f7de1], vBlauw: 110, super: 'raket', mood: 'himal', licht: 'storm',
      name: t('Himalaya'), btn: t('Himalaya'), sub: t('een touwbrug, een yak en een lawine'), hook: t('die yak gaat niet opzij'),
      course: [
        start(),
        { len: 90, turn: 20, c: 'blue', items: [72], pads: [[22, -4], [22, 4]], torii: [10, 60], hoop: [[36, 12, 0, 2.6]] },
        val(100, 1.0),
        bocht(-65, 100, { items: [80] }),
        // 1. De yak
        { len: 100, turn: 15, c: 'red', slope: 0.34, dier: [['yak', 46, { d: 0 }], ['yak', 80, { d: -3 }]], pads: [[28, 4], [64, 3.6]], warn: [[2, 0, t('DIE GAAT NIET OPZIJ!')]] },
        bocht(60, 90),
        // 2. De touwbrug
        { len: 40, c: 'red', slope: 0.12, warn: [[2, 0, t('DE TOUWBRUG!')]], pads: [[24, 0]] },
        { len: 110, c: 'red', slope: 0.28, hw: 3.4, bridge: true, planken: true, pads: [[40, 0], [80, 0]], torii: [4, 106] },
        { len: 60, turn: -15, c: 'red', items: [40] },
        rand(), val(110, 1.0),
        ...railstuk('kurk', 1, 20, t('GEBEDSVLAGGEN!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['yak', 34, { d: 3.4 }]] } }),
        // 3. De lawine
        { len: 60, turn: -5, c: 'red', warn: [[2, 0, t('LAWINE!')]], pads: [[36, 0]] },
        { len: 120, turn: -65, c: 'red', bank: 0.42, zone: 'lawine', pads: [[62, -3.9]] },
        { len: 110, turn: 70, c: 'red', bank: 0.42, zone: 'lawine', dier: [['yak', 40, { d: -3 }]], pads: [[62, 3.9]] },
        { len: 36, c: 'red', slope: 0, jump: 30, gap: 14, zone: 'lawine', pads: [[8, 0]] }, val(120, 1.05, { zone: 'lawine' }),
        { len: 110, turn: -45, c: 'red', bank: 0.35, zone: 'lawine', dier: [['yak', 40, { d: 2.8 }], ['yak', 92, { d: 2.2 }]], pads: [[66, -3.9]], items: [104] },
        veer(), val(120, 0.85),
        bocht(55, 100, { items: [80] }),
        // 4. De smalle graat
        { len: 90, turn: -20, c: 'red', slope: 0.36, hw: 4.6, cliff: 'LR', pads: [[30, 0], [66, 0]], warn: [[2, 0, t('DE SMALLE GRAAT!')]] },
        grote(t('VAN HET DAK VAN DE WERELD!')), val(160, 1.1),
        { len: 100, turn: 10, c: 'red', dier: [['yak', 50, { d: 0 }]], pads: [[24, -3.6], [70, 3]], items: [84], torii: [90] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
  };
  for (const id in P) P[id].course = recht(P[id].course);
  return P;
};
