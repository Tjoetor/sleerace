// Van 60 naar 100 pistes, ronde 3, tweede helft (24 dec). Wat je van elke piste navertelt:
// Onweer = vang drie bliksems en je wordt er zelf een; Circus = de dieren kijken hoe jij door de brandende hoepels springt; Parijs = je glijdt van de Eiffeltoren;
// Uitbarsting = de vulkaan barst uit, iedereen vlucht mee, en de vloer is lava; Neonstad = volg het groene licht, en neem een vliegende taxi.
// De regels van het nieuwe staan in kick11.js, wie er loopt in soorten11.js, de werelden in wereld-onweer.js, wereld-circus.js, wereld-parijs.js, wereld-uitbar.js en wereld-neon.js.
import { t } from './i18n.js';
import { val, kuip, ketting, splits, start, bocht, rand, grote, veer, einde, kort, railstuk, recht, kanonschot, spring, lianen } from './bouwstenen.js';
import { rood, bang, zee, pijp, dwars } from './ronde1.js';

// van trommel naar trommel, met een brandende hoepel boven elke sprong. ds = per sprong [zijwaarts, halve breedte van de trommel]
const trommels = (tekst, ds) => ds.flatMap(([d, w = 2.2], i) => [
  { len: 40, c: 'red', slope: 0.06, pads: [[28, d, w, 'veer', 'trommel']], ...(i ? {} : { warn: [[2, d > 0 ? -3 : 3, tekst]] }) },
  ...(i < ds.length - 1 ? [{ len: 84, c: 'red', slope: 0.45, hoepel: [[16, d, 2.7]] }] : []),
]);
// een trapeze is een liaan met een ander uiterlijk (stunts3d.js): ze hangt boven het net in plaats van boven een kloof
const trapeze = (n, goud, tekst) => lianen(n, goud, tekst, { zee: 'dal' }).map((g) => (g.rail ? { ...g, rail: [...g.rail.slice(0, 3), { ...g.rail[3], look: 'trapeze' }] } : g));
// een luchttaxi pikt je op: dezelfde regels als de arend (kick9.js), met poorten van licht in plaats van gouden ringen
const taxi = (tekst, len, x = {}, na = {}) => [
  { len: 40, c: 'red', slope: 0.08, hw: 7, pads: [[14, 0]], warn: [[2, 0, tekst]] },
  { len, c: 'red', slope: 0.36, hw: 8, vlot: [], zee: 'dal', rail: [4, len - 16, [[0, 0, 0], [0, 11, 0], [0, 20, 0], [0, 25, 0], [0, 21, 0], [0, 25, 0], [0, 17, 0], [0, 8, 0]], { soort: 'arend', fase: 2.1, look: 'taxi' }], ...x },
  { len: 110, c: 'red', slope: 0.3, hw: 8.5, ...na },
];
// een stuk stalen baan van de Eiffeltoren: de wereld tekent de vloer en het ijzer (wereld-parijs.js)
const ijzer = (g) => ({ c: 'red', bridge: true, vlot: [], zee: 'vlakte', ...g });

export const ronde3b = () => {
  const P = {
    // =========================================================================================== Zwarte Berg
    onweer: {
      railKl: [0xc8743a, 0x6a3418, 0.6, 0x7ad8ff], vBlauw: 106, super: 'bliksem', mood: 'onweer', licht: 'avond', jager: 'bui',
      name: t('Onweer'), btn: t('Onweer'), sub: t('in het donker wijst elke flits je de weg'), hook: t('vang drie bliksems'),
      course: [
        start(),
        { len: 84, turn: -12, c: 'blue', torii: [10], items: [66], pads: [[22, -4], [22, 4]], dier: [['dakpan', 44, { phase: 0.2 }]] },
        // 1. Drie bliksems, telkens vlak voor je neus: elke lading is een stoot, en de derde maakt je zelf een bliksem
        rood({ len: 176, turn: 20, slope: 0.32, hw: 8.5, dier: [['lading', 46], ['lading', 92, { d: 2.6 }], ['lading', 138, { d: -2.6 }]], pads: [[20, 0], [68, 3.4], [114, -3.4]], items: [164], warn: [[2, 0, t('VANG DE BLIKSEM!')]] }),
        rand(), val(100, 1.0),
        bocht(-64, 116, { slope: 0.31, items: [96], dier: [['paraplu', 40, { phase: 0.3 }], ['dakpan', 66, { phase: 0.7 }], ['paraplu', 88, { phase: 0.8, kant: -1 }]] }),
        // 2. Het lab van de professor
        rood({ len: 30, slope: 0.32, pads: [[14, 0]], warn: [[2, 0, t('HET LAB!')]] }),
        pijp({ len: 164, turn: 56, hw: 7, dier: [['tesla', 34, { d: -3.4, phase: 0 }], ['vat', 50, { d: 2.4 }], ['vat', 50, { d: 3.6 }], ['professor', 66, { phase: 0.2 }], ['tesla', 86, { d: 3.4, phase: 0.5 }], ['gloeilamp', 100, { d: -2.4 }], ['tesla', 122, { d: -3.4, phase: 0.25 }], ['vat', 140, { d: 3.4 }]], pads: [[48, -2.6], [104, -2.4], [136, 2]], items: [152] }),
        kuip({ len: 130, turn: -62, slope: 0.32, pads: [[44, -5], [94, -5]] }),
        rood({ len: 150, turn: 64, slope: 0.33, hw: 8.5, bank: 0.25, zone: 'wind', dier: [['windhoos', 40, { phase: 0.1 }], ['dakpan', 58, { phase: 0.5 }], ['windhoos', 82, { phase: 0.5, kant: -1 }], ['lading', 116, { d: 2 }]], pads: [[24, 4.4], [70, 4.4], [132, 0]], items: [140], warn: [[2, 0, t('WINDHOZEN!')]] }),
        // 3. Over de draden
        ...railstuk('laag', 1, 18, t('OVER DE HOOGSPANNING!')),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6, 'modder']] }, c: { dier: [['dakpan', 22, { phase: 0.4 }]] } }),
        // 4. Koning Bliksem schiet je weg
        ...kanonschot(t('DE BLIKSEMAFLEIDER!'), 190, [[0.24, 0], [0.38, 2.8], [0.52, 0], [0.66, -2.8], [0.82, 0]], { lift: 138, slope: 0.46, schiet: 'afleider', vang: 'gloeilamp' }),
        rood({ len: 160, turn: 44, slope: 0.32, hw: 8.5, bank: 0.25, zone: 'wind', dier: [['lading', 36, { d: 1.6 }], ['paraplu', 62, { phase: 0.1 }], ['lading', 84, { d: -2.4 }], ['dakpan', 104, { phase: 0.5 }], ['lading', 134, { d: 2.4 }]], pads: [[22, 4.4], [70, 4.4], [118, 4]], items: [148], warn: [[2, 0, t('HOU JE VAST!')]] }),
        // 5. De donderwolk heeft je gezien
        bang(rood({ len: 44, slope: 0.34, pads: [[22, 0]] })), bang(rand()), bang(val(110, 1.02)),
        bang(rood({ len: 140, turn: -60, slope: 0.35, hw: 8, bank: 0.25, dier: [['tesla', 40, { d: 3.4, phase: 0.1 }], ['lading', 66, { d: -2 }], ['tesla', 100, { d: -3.4, phase: 0.6 }]], pads: [[26, -3.9], [84, 3.4], [122, 0]], items: [130] })),
        bang(kuip({ len: 130, turn: 68, slope: 0.32, pads: [[44, 5], [94, 5]] })),
        bang(ketting(110, 'red', 0.38, 3, { turn: 'recht' })),
        // 6. Boven je scheurt de lucht open
        grote(t('UIT DE WOLKEN!'), { gap: 24 }), val(150, 1.06),
        rood({ len: 110, turn: 10, hw: 8, slope: 0.33, dier: [['gloeilamp', 30, { d: -2.4 }], ['gloeilamp', 48, { d: 0 }], ['gloeilamp', 66, { d: 2.4 }], ['paraplu', 86, { phase: 0.3 }]], pads: [[18, 0], [84, 3]], items: [98] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Kermis
    circus: {
      railKl: [0xffd24a, 0xe0282f, 0.2, 0xffffff], vBlauw: 105, super: 'raket', mood: 'circus', licht: 'avond', jager: 'halter',
      name: t('Circus'), btn: t('Circus'), sub: t('de dieren zitten op de tribune en kijken naar jou'), hook: t('spring door de brandende hoepels'),
      course: [
        start(),
        { len: 84, turn: 12, c: 'blue', torii: [10], items: [66], pads: [[22, -4], [22, 4]], dier: [['eenwieler', 44, { phase: 0.1 }], ['neus', 58, { d: -2.4 }]] },
        // 1. De tent in, en meteen door de eerste drie hoepels
        rood({ len: 30, slope: 0.32, pads: [[14, 0]], warn: [[2, 0, t('DE TENT IN!')]] }),
        pijp({ len: 56, turn: -10, slope: 0.36, pads: [[34, 0]] }),
        rood({ len: 170, turn: -24, slope: 0.32, hw: 8.5, hoepel: [[52, 0, 2.5, 2.4], [92, -3, 2.5, 2.4], [132, 3, 2.5, 2.4]], dier: [['jongleur', 72, { d: 4.6 }], ['jongleur', 112, { d: -4.6 }]], pads: [[36, 0], [76, -3], [116, 3]], items: [152], warn: [[2, 0, t('DOOR DE HOEPELS!')]] }),
        rand({ warn: [[2, 0, t('SPRING!')]] }), val(100, 1.0, { hoepel: [[14, 0, 2.9]] }),
        kuip({ len: 130, turn: 74, slope: 0.32, pads: [[44, 5], [94, 5]], items: [114] }),
        // 2. Van trommel naar trommel, met vuur erboven
        ...trommels(t('VAN TROMMEL NAAR TROMMEL!'), [[-2.6], [2.6], [0, 2.5]]), val(120, 0.84, { hoepel: [[16, 0, 2.7]] }),
        rood({ len: 150, turn: -58, slope: 0.33, hw: 8.5, bank: 0.25, dier: [['roomtaart', 28, { phase: 0.1 }], ['clownauto', 10], ['roomtaart', 58, { phase: 0.6, kant: -1 }], ['eenwieler', 82, { phase: 0.4 }], ['roomtaart', 104, { phase: 0.35 }], ['neus', 124, { d: -3 }]], pads: [[40, -4.4], [90, 4.4], [132, -4]], items: [140], warn: [[2, 0, t('TAARTENGEVECHT!')]] }),
        rood({ len: 130, turn: 56, slope: 0.33, hw: 8, bank: 0.35, dier: [['acrobaat', 34, { phase: 0.1 }], ['neus', 52, { d: 3 }], ['acrobaat', 78, { phase: 0.5, kant: -1 }], ['eenwieler', 104, { phase: 0.3 }]], pads: [[44, 3.9], [94, 3.9]], items: [118] }),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6, 'room']] }, c: { dier: [['jongleur', 24, { d: -2.4 }], ['jongleur', 24, { d: 2.4 }]] } }),
        // 3. Hoog in de nok, met het net onder je
        ...trapeze(3, [0, 2, 1], t('DE TRAPEZE!')),
        // 4. Tussen de stelten door
        rood({ len: 150, turn: 50, slope: 0.33, hw: 8.5, bank: 0.2, dier: [['steltman', 38, { phase: 0.1 }], ['neus', 56, { d: 2.8 }], ['steltman', 78, { phase: 0.55 }], ['eenwieler', 98, { phase: 0.2 }], ['steltman', 120, { phase: 0.8 }]], pads: [[24, 0], [58, -3.6], [98, 3.6]], items: [138], warn: [[2, 0, t('TUSSEN DE STELTEN!')]] }),
        // 5. De sterke man laat zijn halter los
        bang(rood({ len: 44, slope: 0.34, pads: [[22, 0]] })), bang(rand()), bang(val(110, 1.02, { hoepel: [[14, 0, 2.9]] })),
        bang(rood({ len: 130, turn: -52, slope: 0.35, hw: 8, bank: 0.3, dier: [['clownauto', 14], ['roomtaart', 60, { phase: 0.2 }], ['jongleur', 88, { d: 3.4 }]], pads: [[34, -3.9], [96, -3.9]], items: [118] })),
        bang(kuip({ len: 130, turn: 78, slope: 0.32, pads: [[44, 5], [94, 5]] })),
        bang(ketting(110, 'red', 0.38, 3, { turn: 'recht' })),
        // 6. Er is geen uitgang
        grote(t('DOOR HET TENTDAK!'), { gap: 22, poort: [[23, 'tentdoek']], zone: 'lawine' }), val(150, 1.06),
        rood({ len: 110, turn: -10, hw: 8, slope: 0.33, hoepel: [[40, 0, 2.5, 2.4], [84, 0, 2.5, 2.4]], dier: [['neus', 58, { d: -2.6 }], ['neus', 66, { d: 2.6 }]], pads: [[20, 0], [70, 0]], items: [98] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Wereldberg
    parijs: {
      railKl: [0x3f5a4e, 0x26382f, 0.4, 0xffc85a], vBlauw: 105, super: 'vleugels', mood: 'parijs', licht: 'avond', jager: 'peloton', rug: 'toren',
      name: t('Parijs'), btn: t('Parijs'), sub: t('ooh la la, wat een afdaling'), hook: t('glij van de Eiffeltoren'),
      course: [
        start(),
        { len: 84, turn: 14, c: 'blue', torii: [10], items: [66], pads: [[22, -4], [22, 4]], dier: [['duiven', 44, { d: 0 }], ['ober', 60, { phase: 0.2 }]] },
        // 1. De trappen van Montmartre
        rood({ len: 104, slope: 0.42, hw: 8, trap: true, dier: [['schilder', 40, { d: -4.4 }], ['croissant', 40, { d: 0 }], ['schilder', 68, { d: 4.4 }], ['croissant', 68, { d: 0 }]], items: [92], warn: [[2, 0, t('DE TRAPPEN AF!')]] }),
        rood({ len: 160, turn: -58, slope: 0.31, hw: 8, bank: 0.25, dier: [['terras', 30, { d: 4.8 }], ['ober', 46, { phase: 0.1 }], ['poedel', 70, { phase: 0.3 }], ['terras', 92, { d: -5 }], ['terras', 92, { d: 5 }], ['duiven', 112, { d: 0 }], ['ober', 134, { phase: 0.6 }]], pads: [[20, 0], [60, -3.9], [100, -2]], items: [148], warn: [[2, 0, t('PARDON, MONSIEUR!')]] }),
        rand(), val(100, 1.0),
        // 2. Over de Seine
        zee([[2, 36, 0, 3.8, 'aak'], [44, 34, -3.4, 3.2, 'aak'], [84, 34, 2.6, 3.2, 'aak'], [124, 40, -0.6, 3.6, 'aak']], { len: 170, turn: 24, slope: 0.26, zee: 'meer', pads: [[28, 0], [70, -3.4], [110, 2.6]], dier: [['croissant', 56, { d: -3.4 }], ['croissant', 98, { d: 2.6 }], ['duiven', 142, { d: -0.6 }]], warn: [[2, 0, t('VAN BOOT NAAR BOOT!')]] }),
        kuip({ len: 130, turn: 82, slope: 0.32, pads: [[44, 5], [94, 5]], items: [114] }),
        // 3. De passage: een overdekte winkelstraat
        rood({ len: 30, slope: 0.32, pads: [[14, 0]], warn: [[2, 0, t('DE PASSAGE!')]] }),
        pijp({ len: 150, turn: -64, hw: 7, dier: [['mime', 34, { phase: 0.1 }], ['macaron', 20, { n: 2 }], ['croissant', 62, { d: 2.4 }], ['mime', 86, { phase: 0.6 }], ['poedel', 108, { phase: 0.2 }], ['croissant', 126, { d: -2.4 }]], pads: [[48, -2.6], [98, 2.6]], items: [138] }),
        ...railstuk('golf', -1, 10, t('OVER DE DAKEN!')),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6, 'modder']] }, c: { dier: [['ober', 22, { phase: 0.2 }]] } }),
        rood({ len: 150, turn: -40, slope: 0.33, hw: 8.5, bank: 0.25, dier: [['macaron', 6, { n: 5, len: 140, breed: 6 }], ['croissant', 52, { d: -3 }], ['schilder', 74, { d: 4.6 }], ['croissant', 96, { d: 3 }], ['ober', 118, { phase: 0.4 }]], pads: [[28, -4.4], [84, 4.4], [134, -4]], items: [142], warn: [[2, 0, t('MACARONS!')]] }),
        // 4. De Champs-Élysées, met het peloton achter je
        bang(rood({ len: 44, slope: 0.34, pads: [[22, 0]] })), bang(rand()), bang(val(110, 1.02)),
        bang(rood({ len: 150, turn: 62, slope: 0.34, hw: 8.5, bank: 0.2, dier: [['brommer', 20, { phase: 0.1 }], ['duiven', 48, { d: -3 }], ['mime', 76, { phase: 0.3 }], ['duiven', 104, { d: 3 }], ['macaron', 40, { phase: 0.5 }]], pads: [[34, 4.4], [90, 4.4], [132, 0]], items: [140] })),
        bang(kuip({ len: 130, turn: -80, slope: 0.32, pads: [[44, -5], [94, -5]] })),
        bang(ketting(110, 'red', 0.38, 3, { turn: 'recht' })),
        // 5. Over de brug de toren in, en langs zijn poot naar beneden
        rood({ len: 30, slope: 0.2, hw: 6, warn: [[2, 0, t('NAAR DE TOREN!')]] }),
        ijzer({ len: 100, slope: 0.12, hw: 5.4, rug: 'brug', pads: [[30, 0, 2.2], [70, 0, 2.2]], dier: [['croissant', 50, { d: 0 }]] }),
        ijzer({ len: 40, slope: 0.02, hw: 6, rug: 'plein', pads: [[20, 0, 2.6]] }),
        ijzer({ len: 116, c: 'black', slope: 1.06, val: true, hw: 5.4, rug: 'poot' }),
        rood({ len: 130, turn: 12, hw: 8.5, slope: 0.3, dier: [['duiven', 34, { d: 0 }], ['croissant', 56, { d: -2.6 }], ['croissant', 72, { d: 0 }], ['croissant', 88, { d: 2.6 }], ['ober', 106, { phase: 0.4 }]], pads: [[22, 0], [98, 0]], items: [118] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Dinojungle
    uitbar: {
      railKl: [0x9a6a3a, 0x4a2c14, 0.1, 0xffa02a], vBlauw: 106, super: 'vuur', mood: 'uitbar', licht: 'dag', jager: 'lavagolf', jachten: true,
      name: t('Uitbarsting'), btn: t('Vulkaan!'), sub: t('ren voor je leven, samen met de dino\'s'), hook: t('de vloer is lava'),
      course: [
        start(),
        { len: 84, turn: 14, c: 'blue', torii: [10], items: [66], pads: [[22, -4], [22, 4]], dier: [['dreumes', 50, { d: 0 }]] },
        rood({ len: 90, turn: -18, slope: 0.3, hw: 8.5, dier: [['compy', 10, { n: 8, v: 9, len: 80 }], ['dreumes', 56, { d: -2.6 }]], pads: [[34, 3]], items: [78] }),
        // 1. BOEM
        rand({ boem: 6 }), val(110, 1.02),
        rood({ len: 160, turn: 52, slope: 0.33, hw: 8.5, bank: 0.25, dier: [['compy', 8], ['lavabom', 40, { phase: 0.1 }], ['vluchter', 20, { d: -3, phase: 0.2 }], ['lavabom', 78, { phase: 0.6 }], ['dreumes', 98, { d: 3 }], ['lavabom', 124, { phase: 0.3 }]], pads: [[30, 4.4], [88, 4.4], [138, 4]], items: [148], warn: [[2, 0, t('VLUCHT!')]] }),
        kuip({ len: 130, turn: -80, slope: 0.32, pads: [[44, -5], [94, -5]] }),
        // 2. De grond spuit
        ...spring('geiser', [[-2.6], [2.6], [0, 2.4]], t('GEISERS!')), val(120, 0.84),
        // 3. De eerste golf
        bang(rood({ len: 60, slope: 0.34, pads: [[30, 0]] })),
        bang(rood({ len: 130, turn: 56, slope: 0.35, hw: 8, bank: 0.35, dier: [['compy', 6, { len: 120 }], ['dreumes', 58, { d: 2.4 }], ['boomval', 96, { kant: -1 }]], pads: [[34, 3.9], [84, 3.9]], items: [118] })),
        bang(kuip({ len: 120, turn: -72, slope: 0.34, pads: [[40, -5], [86, -5]] })),
        ...railstuk('slang', 1, 14, t('OVER DE LAVA!')),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6, 'lava']] }, c: { dier: [['lavabom', 24, { phase: 0.4 }]] } }),
        // 4. De vloer is lava
        zee([[2, 30, 0, 3.7, 'basalt'], [40, 24, -3.4, 2.9, 'basalt'], [72, 24, 1.8, 2.9, 'basalt'], [104, 24, -2.4, 2.9, 'basalt'], [136, 24, 3.2, 2.9, 'basalt'], [168, 30, 0, 3.7, 'basalt']], { len: 204, turn: -26, slope: 0.3, zee: 'meer', naast: 'lava', pads: [[24, 0], [58, -3.4], [90, 1.8], [122, -2.4], [154, 3.2]], dier: [['dreumes', 84, { d: 1.8 }], ['dreumes', 148, { d: 3.2 }]], warn: [[2, 0, t('DE VLOER IS LAVA!')]] }),
        rood({ len: 130, turn: 60, slope: 0.33, hw: 8, bank: 0.35, dier: [['vluchter', 6, { d: 2, n: 1 }], ['lavabom', 34, { phase: 0.2 }], ['lavabom', 62, { phase: 0.7 }], ['dreumes', 84, { d: 3 }], ['lavabom', 106, { phase: 0.45 }]], pads: [[44, 3.9], [94, 3.9]], items: [118] }),
        // 5. En nog een, veel hoger
        bang(rood({ len: 44, slope: 0.34, pads: [[22, 0]] })), bang(rand()), bang(val(110, 1.02)),
        bang(kuip({ len: 130, turn: -86, slope: 0.32, pads: [[44, -5], [94, -5]] })),
        bang(ketting(110, 'red', 0.38, 3, { turn: 'recht', dier: [['compy', 4, { len: 104 }]] })),
        // 6. Over de lavarivier, het strand op
        grote(t('OVER DE LAVARIVIER!'), { gap: 28 }), val(150, 1.06),
        rood({ len: 110, turn: 10, hw: 8.5, slope: 0.33, dier: [['dreumes', 34, { d: -2.4 }], ['dreumes', 54, { d: 0 }], ['dreumes', 74, { d: 2.4 }]], pads: [[18, 0], [88, 0]], items: [98] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Ruimte
    neon: {
      railKl: [0x2ae8ff, 0xff2ad0, 0.2, 0xffffff], vBlauw: 106, super: 'raket', mood: 'neon', licht: 'avond', jager: 'politie',
      name: t('Neonstad'), btn: t('Neon'), sub: t('een stad van licht, in het jaar 3000'), hook: t('volg het groene licht'),
      course: [
        start(),
        { len: 84, turn: -12, c: 'blue', torii: [10], items: [66], pads: [[22, -4], [22, 4]], dier: [['robohond', 46, { phase: 0.1 }], ['koerier', 60, { phase: 0.4 }]] },
        // 1. Telkens is er één strook groen
        rood({ len: 260, turn: 34, slope: 0.32, hw: 9, lichtbaan: [[10, 246, [-5.6, 0, 5.6]]], items: [250], warn: [[2, 0, t('VOLG HET GROENE LICHT!')]] }),
        rand(), val(100, 1.02),
        // 2. Het drukste kruispunt van het heelal
        rood({ len: 160, turn: -60, slope: 0.32, hw: 8.5, bank: 0.2, dier: [['zweefauto', 36, { phase: 0.1 }], ['zweefauto', 68, { phase: 0.4, kant: -1 }], ['noedels', 86, { d: -2.6 }], ['zweefauto', 108, { phase: 0.7 }], ['koerier', 130, { phase: 0.2 }]], pads: [[20, 0], [52, -4.4], [124, -4.4]], items: [146], warn: [[2, 0, t('DRUK KRUISPUNT!')]] }),
        kuip({ len: 130, turn: 82, slope: 0.32, pads: [[44, 5], [94, 5]] }),
        // 3. TAXI
        ...taxi(t('TAXI!'), 260, {}, { turn: -30, dier: [['robohond', 40, { phase: 0.3 }], ['noedels', 66, { d: 2.6 }], ['veegbot', 20]], pads: [[24, -2.6], [84, 3]], items: [100] }),
        { len: 60, turn: 'recht', c: 'red', pads: [[24, 0]] },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6, 'modder']] }, c: { dier: [['koerier', 22, { phase: 0.3 }]] } }),
        // 4. De neonbuis
        rood({ len: 30, slope: 0.32, pads: [[14, 0]], warn: [[2, 0, t('DE NEONBUIS!')]] }),
        pijp({ len: 156, turn: 60, dier: [['noedels', 34, { d: 2.2 }], ['koerier', 54, { phase: 0.2 }], ['noedels', 74, { d: -2.2 }], ['robohond', 96, { phase: 0.5 }], ['koerier', 118, { phase: 0.7, kant: -1 }], ['noedels', 136, { d: 2.2 }]], pads: [[44, 2.6], [84, -2.6], [126, 0]], items: [146] }),
        // 5. Van drone naar drone
        ...spring('drone', [[-2.6], [2.6], [0, 2.4]], t('VAN DRONE NAAR DRONE!')), val(120, 0.84),
        // 6. Je rijdt te snel. Veel te snel
        bang(rood({ len: 44, slope: 0.34, pads: [[22, 0]] })), bang(rand()), bang(val(110, 1.02)),
        bang(rood({ len: 200, turn: -56, slope: 0.34, hw: 9, bank: 0.2, lichtbaan: [[8, 190, [-5.6, 0, 5.6], 2.6, 0.5]], items: [190] })),
        bang(rood({ len: 140, turn: 40, slope: 0.35, hw: 8.5, dier: [['tegenauto', 0, { d: -3.2 }], ['tegenauto', 0, { d: 3.2, phase: 0.5 }], ['noedels', 70, { d: 0 }]], pads: [[34, 0], [96, 0]], items: [126] })),
        bang(ketting(110, 'red', 0.38, 3, { turn: 'recht' })),
        // 7. Van het dak van de wolkenkrabber
        grote(t('VAN DE WOLKENKRABBER!'), { gap: 26 }), val(150, 1.08),
        rood({ len: 120, turn: -8, hw: 9, slope: 0.33, lichtbaan: [[6, 114, [-3, 3], 2.2]], items: [106] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
  };
  for (const id in P) P[id].course = recht(P[id].course);
  return P;
};
