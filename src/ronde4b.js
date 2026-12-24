// Van 60 naar 100 pistes, ronde 4, tweede helft (24 dec). Hiermee zijn het er honderd. Wat je van elke piste navertelt:
// Steengroeve = tussen de wielen van een reuzentruck door, en een graafmachine gooit je over het meer; Popcorn = korrels die onder je slee poffen, tot de hele pan ontploft;
// Chinese Muur = dansen met een draak; Reuzenspin = van web naar web geschoten worden, zo klein als een mier; Komeet = surfen op zijn staart terwijl de ruimte om je heen draait.
// De regels van het nieuwe staan in kick13.js, wie er loopt in soorten13.js, de werelden in wereld-groeve.js, wereld-popcorn.js, wereld-china.js, wereld-spin.js en wereld-komeet.js.
import { t } from './i18n.js';
import { val, kuip, ketting, splits, start, rand, grote, einde, kort, railstuk, recht, duinen, kanonschot, spring } from './bouwstenen.js';
import { rood, bang, ijs, pijp, dwars } from './ronde1.js';
import { WEB_LEN } from './kick13.js';

// n maïskorrels, om de `om` meter, telkens `a` meter naar de andere kant. k = aan welke kant de eerste ligt (1 rechts)
const korrels = (n, van, a, k = 1, om = 21) => Array.from({ length: n }, (_, i) => ['korrel', van + i * om, { d: (i % 2 ? -k : k) * a }]);
// kisten dynamiet om en om: [plek, kant]
const tnt = (l, a = 3.6) => l.map(([o, k]) => ['tnt', o, { d: k * a }]);
// van web naar web over de kloof: n webben, en uit het laatste vlieg je naar de overkant
const webben = (n, tekst, x = {}, na = {}) => [
  { len: 36, c: 'red', slope: 0.14, hw: 8, warn: [[2, 0, tekst]] },
  { len: Math.ceil(WEB_LEN(n) / 2) * 2 + 12, c: 'red', slope: 0.2, hw: 8, vlot: [], zee: 'kloof', rail: [4, WEB_LEN(n), [[0, 0, 0], [0, 0, 0]], { soort: 'web', n, sl: 0.2 }], ...x },
  { len: 100, c: 'red', slope: 0.55, hw: 8.5, ...na },
];

export const ronde4b = () => {
  const P = {
    // =========================================================================================== Zwarte Berg
    groeve: {
      railKl: [0xffc21a, 0x2a2622, 0.4, 0xff7a1a], vBlauw: 104, super: 'raket', mood: 'groeve', licht: 'dag', jager: 'remtruck',
      name: t('Steengroeve'), btn: t('Groeve'), sub: t('tussen de wielen van een reuzentruck'), hook: t('laat je drie keer lanceren door dynamiet'),
      course: [
        start(),
        { len: 84, turn: 12, c: 'blue', torii: [12], items: [70], pads: [[22, -4], [22, 4]], dier: [['drilboor', 46, { d: 0 }], ['bouwhelm', 62, { d: -3 }]] },
        // 1. Zo groot als een huis, en jij kan eronderdoor
        { len: 126, turn: -26, c: 'blue', slope: 0.21, hw: 8.5, dier: [['mijntruck', 86, {}], ['bouwhelm', 40, { d: 0 }]], pads: [[56, 0]], warn: [[0, 0, t('TUSSEN DE WIELEN!')]] },
        rand(), val(100, 1.02),
        // 2. De lont brandt: wie dicht genoeg durft, vliegt
        { len: 156, turn: 30, c: 'red', slope: 0.3, hw: 8, dier: tnt([[40, -1], [80, 1], [120, -1]]), items: [146], warn: [[2, 0, t('DYNAMIET! BLIJF DICHTBIJ!')]] },
        kuip({ len: 116, turn: -84, slope: 0.3, pads: [[40, -5], [84, -5]], items: [104], dier: [['mol', 62, { d: -2 }], ['mol', 76, { d: 1, phase: 0.4 }]] }),
        // 3. De loopband op, en aan het eind houdt hij op
        { len: 112, turn: 22, c: 'red', slope: 0.16, hw: 7, band: [[6, 102, -2.6, 2.4, 1], [6, 102, 2.6, 2.4, 1]], dier: [['bouwhelm', 60, { d: -2.6 }], ['rotsblok', 84, {}]], warn: [[2, 0, t('DE LOOPBAND OP!')]] },
        rand(), val(96, 0.98),
        ...railstuk('toren', 1, 24, t('OVER DE KRAAN!'), { dier: [['shovel', 70, { phase: 0.2 }], ['losband', 128]] }),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['bouwhelm', 24, { d: 0 }]] }, b: { dier: [['losband', 50, { phase: 0.3 }]] }, c: { dier: [['drilboor', 26, { d: -2 }], ['drilboor', 26, { d: 2 }]] } }),
        // 4. Van band naar band, en twee trucks na elkaar
        ...spring('bandstapel', [[-2.6], [2.6], [0]], t('VAN BAND NAAR BAND!')),
        { len: 164, turn: -24, c: 'red', slope: 0.3, hw: 8.5, dier: [['mijntruck', 56, { d: -2 }], ['mijntruck', 128, { d: 2 }], ['mol', 92, { d: 0 }]], pads: [[28, -2], [100, 2]], items: [152] },
        // 5. En achter je toetert er een die niet meer kan remmen
        bang(rood({ len: 46, slope: 0.34, pads: [[22, 0]] })), bang(rand()), bang(val(110, 1.04)),
        bang(rood({ len: 130, turn: 36, slope: 0.35, bank: 0.28, hw: 8, dier: [...tnt([[44, 1], [84, -1]]), ['losband', 112]], pads: [[22, 0], [104, 0]] })),
        bang(kuip({ len: 116, turn: -70, slope: 0.32, pads: [[38, -5], [82, -5]], items: [100] })),
        bang(ketting(110, 'red', 0.38, 3, { turn: 'recht' })),
        // 6. De bak in
        ...kanonschot(t('DE BAK IN!'), 200, [[0.3, 0], [0.43, -4], [0.56, 4], [0.69, 0]], { schiet: 'graver', vang: 'bouwhelm' }),
        { len: 118, turn: 0, c: 'red', slope: 0.3, hw: 8.5, dier: [['mol', 26, { d: -3 }], ['mol', 40, { d: 0, phase: 0.3 }], ['mol', 54, { d: 3, phase: 0.6 }], ['mijntruck', 88, {}]], pads: [[18, 0], [66, 0]], items: [108] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Kermis
    popcorn: {
      railKl: [0xff3a3a, 0xfff2e0, 0.45, 0xffd23a], vBlauw: 104, super: 'vuur', mood: 'popcorn', licht: 'dag', jager: 'popkar',
      name: t('Popcorn'), btn: t('Popcorn'), sub: t('warm, zout en overal tegelijk'), hook: t('laat vijf korrels na elkaar poffen'),
      course: [
        start(),
        { len: 84, turn: -14, c: 'blue', torii: [12], items: [70], pads: [[22, -4], [22, 4]], dier: [['kaartje', 46, { d: 0 }], ['popdoos', 62, { phase: 0.2 }]] },
        // 1. POF. POF. POF
        { len: 146, turn: 22, c: 'blue', slope: 0.21, dier: korrels(5, 30, 2, 1), warn: [[0, 0, t('RIJ OVER DE KORRELS!')]] },
        rand(), val(98, 1.0),
        // 2. Boter
        ijs({ len: 150, turn: -34, dier: [['cola', 40, { d: -3 }], ['kaartje', 40, { d: 3 }], ['cola', 78, { d: 3, phase: 0.5 }], ['kaartje', 104, { d: -2 }], ['zoutvat', 124]], pads: [[60, -4], [92, 4]], items: [140], warn: [[2, 0, t('BOTER! GLAD!')]] }),
        kuip({ len: 116, turn: 80, slope: 0.3, pads: [[40, 5], [84, 5]], items: [104], dier: [['filmrol', 0, { len: 110 }]] }),
        // 3. De beste plaatsen van de zaal
        ...spring('klapstoel', [[2.6], [-2.6], [0]], t('VAN STOEL NAAR STOEL!')),
        { len: 76, turn: -22, c: 'red', slope: 0.34, dier: [['hotdog', 40, { phase: 0.2 }]] },
        ...railstuk('slang', -1, -20, t('OVER HET RIETJE!'), { dier: [['popdoos', 70, { phase: 0.4 }], ['cola', 128, { d: 2 }]] }),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['kaartje', 24, { d: 0 }]] }, b: { dier: [['filmrol', 0, { len: 98 }]] }, c: { dier: [['zoutvat', 28, { phase: 0.3 }]] } }),
        // 4. Tien korrels, en de machine heeft het gehoord
        { len: 236, turn: 26, c: 'red', slope: 0.27, dier: [...korrels(10, 26, 2.5, -1)], items: [228], warn: [[0, 0, t('TIEN OP EEN RIJ?')]] },
        bang(rood({ len: 46, slope: 0.34, pads: [[22, 0]] })), bang(rand()), bang(val(110, 1.04)),
        bang(rood({ len: 126, turn: -40, slope: 0.35, bank: 0.28, dier: [['plof', 38], ['plof', 66, { phase: 0.5 }], ['popdoos', 92, { phase: 0.6 }]], pads: [[22, 0], [58, -4], [106, 0]], items: [118] })),
        bang(ketting(110, 'red', 0.38, 3, { turn: 'recht' })),
        // 5. De pan in: helemaal rond, en dan gaat het deksel eraf
        kuip({ len: 330, turn: 360, slope: 0.3, hw: 8.5, pads: [[56, 5.4], [140, 5.4], [224, 5.4], [300, 5.4]], dier: [...korrels(4, 80, 1.6, 1, 20), ...korrels(4, 180, 1.6, 1, 20)], items: [168], warn: [[4, -4, t('DE MACHINE IN!')]] }),
        // door een rietje de machine uit: zo ligt de pan ver genoeg van de ronde, want daar is de berg honderd meter hoog
        pijp({ len: 134, turn: -26, slope: 0.36, hw: 7, dier: [['kaartje', 38, { d: -2.4 }], ['kaartje', 58, { d: 2.4 }], ['kaartje', 78, { d: -2.4 }], ['kaartje', 98, { d: 2.4 }]], pads: [[22, 0], [112, 0]], warn: [[-34, 0, t('DOOR HET RIETJE!')]] }),
        ...kanonschot(t('HET DEKSEL VLIEGT ERAF!'), 190, [[0.3, 0], [0.42, 4], [0.54, -4], [0.66, 2], [0.78, -2]], { schiet: 'pan', vang: 'kaartje' }),
        { len: 112, turn: 26, c: 'red', slope: 0.3, dier: [['hotdog', 30, { phase: 0.5 }], ['kaartje', 56, { d: 0 }], ['popdoos', 84, { phase: 0.1 }]], pads: [[20, 0], [70, -3]], items: [102] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Wereldberg
    china: {
      railKl: [0xd8262a, 0x5a1a12, 0.4, 0xffd23a], vBlauw: 104, super: 'bliksem', mood: 'china', licht: 'dag', jager: 'steenleeuw',
      name: t('Chinese Muur'), btn: t('China'), sub: t('dans mee met de draak'), hook: t('blijf in het spoor van de draak'),
      course: [
        start(),
        { len: 84, turn: 14, c: 'blue', torii: [10], items: [70], pads: [[22, -4], [22, 4]], dier: [['kraanv', 46, { phase: 0.2 }], ['lantaarn', 60, { d: 0 }]] },
        rand(), val(96, 1.0),
        // 1. Hij danst voor je uit
        { len: 216, turn: -28, c: 'red', slope: 0.28, hw: 8.5, zee: 'dal', vlot: [], dans: [[14, 206, 3.2, 66]], pads: [[8, 0]], torii: [4], warn: [[0, 0, t('DANS MEE MET DE DRAAK!')]] },
        rood({ len: 104, slope: 0.42, hw: 8, trap: true, dier: [['panda', 6, { len: 94 }], ['lantaarn', 44, { d: -3 }], ['lantaarn', 72, { d: 3 }]], items: [94], warn: [[2, 0, t('DE TREDEN AF!')]] }),
        kuip({ len: 116, turn: 84, slope: 0.3, pads: [[40, 5], [84, 5]], items: [104], dier: [['vliegeraar', 66]] }),
        { len: 96, turn: -20, c: 'red', slope: 0.33, hw: 8, torii: [10], dier: [['leeuwdans', 44, { phase: 0.1 }], ['lantaarn', 66, { d: -3 }], ['kraanv', 82, { phase: 0.6 }]], pads: [[30, 0], [74, 3]], items: [90] },
        // 2. Een mat van rotjes, en dan de gong
        { len: 132, turn: -26, c: 'red', slope: 0.3, hw: 8, rotjes: [[16, 49, -3], [62, 98, 3]], dier: [['gong', 122, { d: 0 }]], pads: [[110, 0]], warn: [[2, 0, t('ROTJES!')]] },
        ...railstuk('golf', -1, -20, t('OVER DE DAKEN!'), { dier: [['kraanv', 80], ['leeuwdans', 130]] }),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['lantaarn', 24, { d: 0 }]] }, b: { dier: [['panda', 0, { len: 98 }]] }, c: { dier: [['vliegeraar', 28, { phase: 0.4 }]] } }),
        // 3. De draak nog een keer, en dan de lampions
        { len: 250, turn: 26, c: 'red', slope: 0.3, hw: 8.5, zee: 'dal', vlot: [], dans: [[16, 240, 3.7, 62]], pads: [[10, 0]], torii: [4], warn: [[0, 0, t('DAAR IS HIJ WEER!')]] },
        ...spring('lampion', [[2.6], [-2.6], [1]], t('VAN LAMPION NAAR LAMPION!')),
        // 4. De leeuwen aan de poort waren van steen. Waren
        bang(rood({ len: 46, slope: 0.34, pads: [[22, 0]] })), bang(rand()), bang(val(110, 1.04)),
        bang(kuip({ len: 116, turn: -80, slope: 0.32, pads: [[10, 0], [46, -5], [84, -5]], items: [100], dier: [['leeuwdans', 66]] })),
        bang(rood({ len: 104, turn: 'recht', slope: 0.36, bank: 0.3, rotjes: [[14, 47, 0]], dier: [['gong', 72, { d: -3.4 }]], pads: [[58, -3], [94, 0]] })),
        // 5. Er is een stuk uit
        grote(t('DE MUUR IS STUK!'), { gap: 26 }), val(150, 1.06),
        { len: 126, turn: 0, c: 'red', slope: 0.3, hw: 8, rotjes: [[18, 42, -3], [48, 72, 3], [78, 102, -3]], dier: [['leeuwdans', 58, { phase: 0.3 }], ['gong', 116, { d: 0 }]], pads: [[10, 0]], items: [110] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Dinojungle
    spin: {
      railKl: [0xe8f6ff, 0x5a7a9a, 0.5, 0x7affd0], vBlauw: 104, super: 'vleugels', mood: 'spin', licht: 'avond', jager: 'sokkenspin',
      name: t('Reuzenspin'), btn: t('Spin'), sub: t('je bent zo klein als een mier'), hook: t('schiet van web naar web'),
      course: [
        start(),
        { len: 84, turn: -12, c: 'blue', torii: [12], items: [70], pads: [[22, -4], [22, 4]], dier: [['lichtworm', 44, { d: 0 }], ['mier', 60, { phase: 0.3 }]] },
        { len: 100, turn: 26, c: 'blue', slope: 0.21, dier: [['duizendp', 0, { len: 96 }], ['lichtworm', 60, { d: 3 }]], pads: [[52, 4]] },
        rand(), val(98, 1.0),
        // 1. Plof, plof, plof over het bos
        ...spring('gloeizwam', [[-2.6], [2.6], [0]], t('VAN ZWAM NAAR ZWAM!')),
        { len: 104, turn: -30, c: 'red', slope: 0.32, dier: [['kever', 34, { phase: 0.1 }], ['lichtworm', 56, { d: -3 }], ['kever', 80, { phase: 0.55 }]], pads: [[22, 0], [66, -3]], items: [94] },
        // 2. Zij heeft de hele kloof volgehangen
        ...webben(3, t('TIK ALS JE DIEP ZIT!')),
        kuip({ len: 116, turn: 82, slope: 0.3, pads: [[40, 5], [84, 5]], items: [104], dier: [['pluis', 60, { phase: 0.3 }]] }),
        ...railstuk('lus', 1, -20, t('OVER DE ZIJDEN DRAAD!'), { dier: [['duizendp', 40, { len: 120 }], ['mot', 130]] }),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['lichtworm', 24, { d: 0 }]] }, b: { dier: [['slak', 50, { phase: 0.2 }]] }, c: { dier: [['mot', 28, { phase: 0.3 }]] } }),
        // 3. De holle stam
        pijp({ len: 140, turn: -34, slope: 0.36, dier: [['mier', 34, { phase: 0.4 }], ['lichtworm', 56, { d: 2 }], ['duizendp', 60, { len: 74, n: 12 }], ['lichtworm', 104, { d: -2 }]], pads: [[44, 0], [112, 0]], items: [126], warn: [[-38, 0, t('DOOR DE HOLLE STAM!')]] }),
        { len: 104, turn: 26, c: 'red', slope: 0.3, hoop: [[20, 16, -3.2, 2.6, 'plak'], [56, 16, 3.2, 2.6, 'plak']], dier: [['lichtworm', 28, { d: 3 }], ['lichtworm', 64, { d: -3 }], ['kever', 90, { phase: 0.4 }]], pads: [[40, 0], [80, 0]], warn: [[2, 0, t('PLAKDRADEN!')]] },
        // 4. Ze heeft acht sokken aan, en ze wil je leren kennen
        bang(rood({ len: 46, slope: 0.34, pads: [[22, 0]] })), bang(rand()), bang(val(110, 1.04)),
        bang(rood({ len: 104, turn: 'recht', slope: 0.37, bank: 0.3, hoop: [[36, 16, 3, 2.6, 'plak']], dier: [['kever', 80, { phase: 0.7 }]], pads: [[14, 0], [56, -3], [94, 0]] })),
        bang(kuip({ len: 116, turn: 64, slope: 0.4, pads: [[22, 3], [54, 5], [86, 5]], items: [106] })),
        // 5. Het grootste web hangt voor het laatst
        ...webben(4, t('NOG VIER WEBBEN!'), {}, { dier: [['pluis', 70, { phase: 0.6 }]] }),
        { len: 116, turn: 0, c: 'red', slope: 0.3, dier: [['mier', 26, { phase: 0.1 }], ['lichtworm', 48, { d: 0 }], ['slak', 74, { phase: 0.3 }], ['lichtworm', 96, { d: 3 }]], pads: [[36, 0], [62, -3], [86, 3]], items: [106] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Ruimte
    komeet: {
      railKl: [0x6af0ff, 0x4a2ab8, 0.55, 0xffb0f0], vBlauw: 105, super: 'raket', mood: 'komeet', licht: 'avond', jager: 'zonnevlam', grav: 0.82,
      name: t('Komeet'), btn: t('Komeet'), sub: t('zijn staart is langer dan de wereld'), hook: t('laat tien lichtvisjes met je mee zwemmen'),
      course: [
        start(),
        { len: 84, turn: 14, c: 'blue', torii: [12], items: [70], pads: [[22, -4], [22, 4]], dier: [['sonde', 46, { d: 0 }], ['kwijt', 62, { d: 2 }]] },
        rand(), val(98, 1.0),
        // 1. De staart golft
        ...duinen(3, -30, {}, [[{}, { dier: [['gloeivis', 0, { n: 5, len: 60 }]] }], [{}, { pads: [[36, 3]] }], [{}, { items: [44], pads: [[36, 0]] }]]),
        // 2. En hij draait om zijn as
        { len: 270, turn: 24, c: 'red', slope: 0.29, hw: 8.5, tol: [[14, 260, 1]], dier: [['gloeivis', 20, { len: 110 }], ['gloeivis', 130, { len: 120, phase: 0.4 }], ['sonde', 84, { d: 3 }], ['kwijt', 200, { d: -3 }]], pads: [[60, 3], [120, 0], [180, -3], [236, 0]], items: [150], warn: [[0, 0, t('DE STAART DRAAIT!')]] },
        kuip({ len: 116, turn: -76, slope: 0.3, pads: [[40, -5], [84, -5]], items: [104], dier: [['kwijt', 64, { d: -2 }]] }),
        ...spring('ruimtekwal', [[2.6], [-2.6], [0]], t('VAN KWAL NAAR KWAL!')),
        { len: 70, turn: 22, c: 'red', slope: 0.32, dier: [['gloeivis', 6, { n: 5, len: 60 }]] },
        ...railstuk('kurk', 1, 20, t('OVER DE LICHTBOOG!'), { dier: [['kwijt', 70, { d: -3 }], ['sonde', 130, { d: 3 }]] }),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['sonde', 24, { d: 0 }]] }, b: { dier: [['gloeivis', 0, { len: 96 }]] }, c: { dier: [['kwijt', 28, { d: 2 }]] } }),
        // 3. Er breken stukken af
        { len: 170, turn: -20, c: 'red', slope: 0.31, hw: 8.5, dier: [['komeetbrok', 10, {}], ['gloeivis', 30, { len: 130 }]], pads: [[34, 0], [84, -3], [130, 3]], items: [158], warn: [[0, 0, t('IJSBROKKEN!')]] },
        // 4. De zon krijgt honger
        bang(rood({ len: 46, slope: 0.34, pads: [[22, 0]] })), bang(rand()), bang(val(110, 1.04)),
        bang(rood({ len: 210, turn: 34, slope: 0.365, bank: 0.2, hw: 8.5, tol: [[10, 200, -1]], dier: [['gloeivis', 10, { len: 180, n: 8 }]], pads: [[12, 0], [48, -2], [84, 2], [120, 0], [156, -2], [190, 2]] })),
        bang(ketting(110, 'red', 0.38, 3, { turn: 'recht' })),
        // 5. De staart zwiept je op zijn kop
        ...kanonschot(t('OP DE KOMEET!'), 210, [[0.3, 0], [0.42, -4], [0.54, 4], [0.66, -2], [0.78, 2]], { schiet: 'zwiep', vang: 'sonde' }),
        { len: 116, turn: 0, c: 'red', slope: 0.3, dier: [...dwars('ijsbrok', 30, [-4, 4]), ['gloeivis', 40, { len: 70 }], ...dwars('ijsbrok', 66, [0]), ['sonde', 92, { d: 0 }]], pads: [[20, 0], [52, -3], [84, 3]], items: [106] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
  };
  for (const id in P) P[id].course = recht(P[id].course);
  return P;
};
