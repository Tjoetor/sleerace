// Van 60 naar 100 pistes, de tweede helft van ronde 2 (23 dec). Wat je van elke piste navertelt:
// Walvis = zijn bek in, door zijn buik en met het water uit zijn spuitgat; Arendsnest = een arend grijpt je vast en laat je los boven haar nest; Loch Ness = over de bulten van het monster, en dan wil
// ze spelen; Kikkermoeras = van kikker naar kikker; Robotfabriek = de lopende band loopt achteruit.
// De regels van het nieuwe staan in kick9.js, wie er loopt in soorten9.js, de werelden in wereld-walvis.js, wereld-arend.js, wereld-nessie.js, wereld-moeras.js en wereld-fabriek.js.
import { t } from './i18n.js';
import { val, kuip, ketting, splits, start, bocht, rand, grote, veer, einde, kort, railstuk, recht, kanonschot, spring, duinen } from './bouwstenen.js';
import { rood, bang, zee, pijp, overrug } from './ronde1.js';

// aan de klauwen van een arend: aanloop, de vlucht (iedereen gaat mee: er ligt niets onder je) en het stuk waar je neerkomt
const arendvlucht = (tekst, len, x = {}, na = {}) => [
  { len: 40, c: 'red', slope: 0.08, hw: 7, pads: [[14, 0]], warn: [[2, 0, tekst]] },
  { len, c: 'red', slope: 0.36, hw: 8, vlot: [], zee: 'dal', rail: [4, len - 16, [[0, 0, 0], [0, 10, 0], [0, 19, 0], [0, 24, 0], [0, 24, 0], [0, 23, 0], [0, 17, 0], [0, 8, 0]], { soort: 'arend', fase: 0.4 }], ...x },
  { len: 110, c: 'red', slope: 0.3, hw: 8.5, ...na },
];
// over het monster van Loch Ness: de staart op, n bulten (een duin die uit het water steekt), de nek op en van haar kop springen. per = extra's per bult: [omhoog, omlaag]
const op = (deel, x = {}) => ({ bridge: true, vlot: [], zee: 'meer', rug: deel, ...x });
const bulten = (tekst, n, turn, per = [], na = {}) => [
  { len: 30, c: 'red', slope: 0.2, hw: 6, warn: [[2, 0, tekst]] },
  op('staart', { len: 44, c: 'red', slope: 0.3, hw: 4.8, pads: [[26, 0, 2]] }),
  ...duinen(n, turn, op('bult', { hw: 5.4 }), per),
  op('nek', { len: 40, c: 'red', slope: -0.1, hw: 4.2, pads: [[8, 0, 2], [26, 0, 2]] }),
  op('kop', { len: 28, c: 'red', slope: 0, hw: 4.2, jump: 22, big: true }),
  val(120, 1.0, na),
];

// papa walvis ligt in zee: de piste is daar zijn tong en de bodem van zijn buik (getekend in wereld-walvis.js)
const BUIK = { zee: 'zee', laag: 1.6, vlot: [] };

export const ronde2b = () => {
  const P = {
    // =========================================================================================== IJsberg
    walvis: {
      railKl: [0x3ad0e8, 0x0a5a8a, 0.4, 0xffffff], vBlauw: 105, super: 'ijs', mood: 'poolzee', licht: 'dag', rug: 'walvis',
      name: t('Walvis'), btn: t('Walvis'), sub: t('door de buik van een walvis'), hook: t('hij spuit je eruit'),
      course: [
        start(),
        { len: 92, turn: 18, c: 'blue', torii: [10], items: [74], pads: [[22, -4], [22, 4]], dier: [['krab', 46, { phase: 0.1 }], ['krab', 62, { phase: 0.55 }]] },
        val(80, 0.96),
        bocht(-60, 100, { items: [80] }),
        // 1. Een staart zo groot als een huis klapt op de baan
        rood({ len: 150, turn: 24, slope: 0.32, hw: 8, dier: [['vin', 44, { kant: 1 }], ['meeuw', 66, { phase: 0.3 }], ['vin', 98, { kant: -1 }], ['meeuw', 122, { phase: 0.7, kant: -1 }]], pads: [[28, -4], [82, 4], [128, 0]], items: [138], warn: [[2, 0, t('PAS OP, EEN STAART!')]] }),
        rand(), val(100, 0.98),
        // 2. Van schots naar schots, tussen de kwallen
        zee([[2, 26, 0, 3.2, 'schots'], [30, 24, -3, 2.8, 'schots'], [56, 24, 1, 2.8, 'schots'], [82, 24, 4, 2.8, 'schots'], [108, 24, 0, 3.4, 'schots']], { len: 134, turn: 40, pads: [[40, -3], [92, 4]], dier: [['goudvis', 68, { d: 1 }], ['kwal', 74, { d: -3.4 }], ['kwal', 118, { d: 4.4, phase: 0.5 }]], warn: [[2, 0, t('IN DE BEK!')]] }),
        // 3. Er is maar één weg: zijn bek in
        rood({ len: 40, slope: 0.34, hw: 7, pads: [[12, 0], [30, 0]] }),
        pijp({ ...BUIK, len: 140, turn: -62, dier: [['goudvis', 34, { d: 0 }], ['kwal', 62, { d: -2.2 }], ['ton', 84, { d: 2.4 }], ['ton', 85, { d: 1.2 }], ['kwal', 112, { d: 1.8, phase: 0.4 }]], pads: [[48, 2.6], [98, -2.6]], items: [128] }),
        pijp({ ...BUIK, len: 130, turn: 84, dier: [['krab', 24, { phase: 0.2 }], ['kwal', 54, { d: 0, phase: 0.2 }], ['goudvis', 82, { d: 2.6 }], ['ton', 104, { d: -1 }]], pads: [[36, -2.6], [70, 2.6]] }),
        // 4. En eruit langs boven
        ...kanonschot(t('UIT ZIJN SPUITGAT!'), 196, [[0.26, 0], [0.42, -2.8], [0.56, 0], [0.7, 2.8], [0.86, 0]], { lift: 130, slope: 0.46, schiet: 'spuit', vang: 'goudvis' }).map((g, i) => (i < 2 ? { ...BUIK, ...g } : g)),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6]] }, c: { dier: [['krab', 22, { phase: 0.3 }]] } }),
        // 5. De kleintjes springen over je heen
        rood({ len: 160, turn: -44, slope: 0.33, hw: 8.5, bank: 0.25, dier: [['walkind', 38, { phase: 0.1 }], ['meeuw', 60, { phase: 0.5 }], ['walkind', 84, { phase: 0.5, kant: -1 }], ['walkind', 126, { phase: 0.85 }]], pads: [[24, -4.4], [70, 4.4], [112, -4.4]], items: [146], warn: [[2, 0, t('ZE SPRINGEN!')]] }),
        ...railstuk('golf', 1, 20, t('OVER DE GOLVEN!'), { zee: 'zee', laag: 0.9, vlot: [] }),
        bocht(66, 110, { items: [84] }),
        // 6. Over de rug van mama
        ...overrug(t('OVER MAMA HAAR RUG!'), { zee: 'zee', laag: 1.7 }, {}, { dier: [['krab', 16, { phase: 0.4 }], ['goudvis', 44, { d: 0 }]] }),
        kuip({ len: 130, turn: -72, slope: 0.3, pads: [[44, -5], [94, -5]] }),
        ketting(110, 'red', 0.38, 3, { turn: 26 }),
        grote(t('SPLASH!'), { gap: 20 }), val(150, 1.05),
        rood({ len: 100, turn: 10, hw: 8, dier: [['krab', 34, { phase: 0.2 }], ['meeuw', 52, { phase: 0.1 }], ['goudvis', 70, { d: -3 }]], pads: [[20, 0], [82, 3.4]], items: [90] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Zwarte Berg
    arend: {
      railKl: [0xa8794a, 0x4a2a10, 0.2, 0xffe08a], vBlauw: 106, super: 'vleugels', mood: 'arend', licht: 'dag',
      name: t('Arendsnest'), btn: t('Arend'), sub: t('hoog tussen de toppen'), hook: t('een arend grijpt je vast'),
      course: [
        start(),
        { len: 92, turn: -20, c: 'blue', torii: [10], items: [74], pads: [[22, -4], [22, 4]], dier: [['marmot', 46, { phase: 0.1 }], ['marmot', 62, { phase: 0.6 }]] },
        val(80, 0.98),
        bocht(58, 100, { items: [80] }),
        // 1. Geiten springen van rots naar rots
        rood({ len: 150, turn: -24, slope: 0.33, hw: 8, dier: [['geit', 30, { phase: 0.1 }], ['geit', 58, { phase: 0.6 }], ['steenslag', 80, { phase: 0.2 }], ['geit', 106, { phase: 0.35 }], ['steenslag', 126, { phase: 0.7 }]], pads: [[42, -4], [92, 4]], items: [138], warn: [[2, 0, t('GEITEN!')]] }),
        rand({ gap: 16 }), val(110, 1.03),
        // 2. De hangbrug: smal, en de wind duwt
        rood({ len: 130, turn: 26, slope: 0.28, hw: 4.8, bridge: true, vlot: [], zee: 'dal', planken: true, zone: 'wind', dier: [['geit', 62, { phase: 0.3 }], ['arendsei', 96, { d: 0 }]], pads: [[26, 0], [80, 1.6]], items: [116], warn: [[2, 0, t('DE HANGBRUG!')]] }),
        kuip({ len: 120, turn: -70, slope: 0.3, pads: [[40, -5], [86, -5]] }),
        // 3. Daar is ze: ze grijpt je vast, en laat je los boven haar nest
        ...arendvlucht(t('EEN AREND!'), 260, {}, { turn: 30, dier: [['kuiken', 34, { d: -3 }], ['arendsei', 52, { d: 1.6 }], ['kuiken', 66, { d: 3.4 }], ['kuiken', 88, { d: -1.4 }]], pads: [[24, 2.6], [76, -3.6]], items: [100] }),
        { len: 60, turn: 'recht', c: 'red', pads: [[24, 0]] },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6]] }, c: { dier: [['marmot', 22, { phase: 0.3 }]] } }),
        // 4. Steenslag
        rood({ len: 150, turn: -42, slope: 0.34, hw: 8.5, bank: 0.25, dier: [['steenslag', 28, { phase: 0.1 }], ['steenslag', 48, { phase: 0.6 }], ['steenslag', 70, { phase: 0.35 }], ['steenslag', 94, { phase: 0.85 }], ['marmot', 118, { phase: 0.2 }]], pads: [[38, -4.4], [82, 4.4], [130, -4]], items: [140], warn: [[2, 0, t('STEENSLAG!')]] }),
        ...railstuk('toren', 1, 10, t('ROND DE ROTSNAALD!')),
        rood({ len: 130, turn: 64, slope: 0.32, hw: 8, bank: 0.35, zone: 'wind', dier: [['geit', 40, { phase: 0.2 }], ['geit', 84, { phase: 0.7 }]], pads: [[60, 3.9], [108, 3.9]], items: [118], warn: [[2, 0, t('HOU JE VAST!')]] }),
        veer(), val(120, 0.88),
        rood({ len: 120, turn: -62, slope: 0.34, hw: 8, bank: 0.35, dier: [['marmot', 26, { phase: 0.1 }], ['marmot', 38, { phase: 0.4 }], ['geit', 62, { phase: 0.5 }], ['marmot', 88, { phase: 0.7 }]], pads: [[48, -3.9], [100, -3.9]], items: [108] }),
        ketting(110, 'red', 0.39, 3, { turn: 26 }),
        // 5. Van de top
        grote(t('VAN DE TOP!'), { gap: 28 }), val(150, 1.08),
        rood({ len: 90, turn: 'recht', hw: 8, dier: [['geit', 30, { phase: 0.4 }], ['arendsei', 50, { d: 2.6 }], ['marmot', 66, { phase: 0.2 }]], pads: [[18, 0], [78, -3]], items: [84] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Wereldberg
    nessie: {
      railKl: [0x4ab87a, 0x0a4a34, 0.2, 0xd8b0ff], vBlauw: 106, super: 'bliksem', mood: 'nessie', licht: 'dag', jager: 'nessie', rug: 'nessie',
      name: t('Loch Ness'), btn: t('Nessie'), sub: t('er zit iets in het meer'), hook: t('over de bulten van het monster'),
      course: [
        start(),
        { len: 92, turn: 20, c: 'blue', torii: [10], items: [74], pads: [[22, -4], [22, 4]], dier: [['schaap', 54, { n: 5, phase: 0.1 }]] },
        val(80, 0.96),
        bocht(-62, 100, { items: [80] }),
        // 1. De Hooglandspelen: paalwerpen
        rood({ len: 156, turn: 28, slope: 0.32, hw: 8, dier: [['paal', 40, { kant: 1 }], ['haggis', 66, { phase: 0.2 }], ['paal', 96, { kant: -1 }], ['hooglander', 128, { phase: 0.3 }]], pads: [[26, -4], [80, 4], [112, 4]], items: [142], warn: [[2, 0, t('PAALWERPEN!')]] }),
        rand(), val(100, 0.98),
        // 2. Een doedelzak blaast je opzij
        rood({ len: 120, turn: -46, slope: 0.33, hw: 8, bank: 0.25, dier: [['doedel', 32, { d: -2.4, phase: 0 }], ['doedel', 62, { d: 2.4, phase: 0.5 }], ['doedel', 92, { d: -1, phase: 0.25 }]], pads: [[46, -4.2], [78, -4.2]], items: [108], warn: [[2, 0, t('DOEDELZAKKEN!')]] }),
        bocht(68, 110, { items: [84] }),
        // 3. Dat zijn geen eilanden
        ...bulten(t('DAT ZIJN GEEN EILANDEN!'), 3, -14, [[{}, { pads: [[34, 0]] }], [{ items: [12] }, { pads: [[34, -2]] }], [{}, { pads: [[34, 2]] }]]),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6]] }, c: { dier: [['schaap', 22, { n: 4, phase: 0.4 }]] } }),
        // 4. Ze wil spelen
        bang(rood({ len: 40, slope: 0.34, pads: [[20, 0]] })),
        bang(zee([[2, 24, 0, 3.2, 'steen'], [30, 22, 3, 2.6, 'steen'], [54, 22, 0, 2.6, 'steen'], [78, 22, -3.4, 2.6, 'steen'], [102, 22, -1, 2.6, 'steen'], [126, 22, 0, 3.4, 'steen']], { len: 150, turn: 34, pads: [[40, 3], [88, -3.4]], dier: [['bootje', 66, { d: -4.6 }], ['bootje', 112, { d: 4.4 }]] })),
        bang(rand()), bang(val(110, 1.02)),
        bang(rood({ len: 120, turn: -66, slope: 0.35, hw: 8, bank: 0.35, dier: [['hooglander', 44, { phase: 0.1 }], ['haggis', 84, { phase: 0.5, kant: -1 }]], pads: [[30, -4], [66, -4]], items: [106] })),
        ...railstuk('slang', -1, 16, t('OVER HAAR STAART!'), { zone: 'lawine' }).map((g) => ({ ...g, zone: 'lawine' })),
        // 5. Door de ruïne van de burcht
        rood({ len: 30, slope: 0.3, pads: [[14, 0]], warn: [[2, 0, t('DE OUDE BURCHT!')]] }),
        pijp({ len: 120, turn: 56, dier: [['ton', 30, { d: -2 }], ['ton', 31, { d: -0.8 }], ['harnas', 58, { d: 2.2 }], ['harnas', 58, { d: 0.8 }], ['ton', 88, { d: 0 }]], pads: [[44, -2.4], [100, 2.4]], items: [110] }),
        rood({ len: 130, turn: -50, slope: 0.33, hw: 8.5, bank: 0.25, dier: [['hooglander', 34, { phase: 0.6 }], ['schaap', 66, { phase: 0.3 }], ['hooglander', 98, { phase: 0.2 }]], pads: [[50, -4.4], [82, 4.4]], items: [118], warn: [[2, 0, t('HOOGLANDERS!')]] }),
        ketting(110, 'red', 0.38, 3, { turn: 24 }),
        grote(t('OVER DE BURCHT!'), { gap: 22 }), val(150, 1.05),
        rood({ len: 100, turn: 'recht', hw: 8, dier: [['haggis', 34, { phase: 0.1 }], ['doedel', 60, { d: 0 }]], pads: [[20, 0], [46, 3.4], [82, -3]], items: [90] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Dinojungle
    moeras: {
      railKl: [0x6ad82a, 0x1a5a0a, 0.3, 0xffe85a], vBlauw: 105, super: 'bliksem', mood: 'moeras', licht: 'avond', jager: 'krokodil', jachten: true,
      name: t('Kikkermoeras'), btn: t('Kikkers'), sub: t('het borrelt en het kwaakt'), hook: t('spring van kikker naar kikker'),
      course: [
        start(),
        { len: 92, turn: -18, c: 'blue', torii: [10], items: [74], pads: [[22, -4], [22, 4]], dier: [['kikkertje', 46, { phase: 0.1 }], ['kikkertje', 60, { phase: 0.6 }]] },
        val(80, 0.95),
        bocht(62, 100, { items: [80] }),
        // 1. Over de waterlelies
        zee([[2, 26, 0, 3.2, 'lelie'], [32, 24, 3, 2.8, 'lelie'], [58, 24, -1, 2.8, 'lelie'], [84, 24, -4, 2.8, 'lelie'], [110, 26, 0, 3.4, 'lelie']], { len: 142, turn: -40, pads: [[42, 3], [94, -4]], dier: [['libel', 50, { phase: 0.2 }], ['vuurvlieg', 70, { d: -1 }], ['libel', 100, { phase: 0.6, kant: -1 }], ['vuurvlieg', 122, { d: 0 }]], warn: [[2, -3, t('OVER DE LELIES!')]] }),
        rand(), val(100, 0.98),
        // 2. Vleesetende planten happen naar je
        rood({ len: 150, turn: -42, slope: 0.33, hw: 8.5, bank: 0.2, dier: [['vleesplant', 36, { kant: 1, phase: 0 }], ['kikkertje', 56, { phase: 0.3 }], ['vleesplant', 78, { kant: -1, phase: 0.4 }], ['vleesplant', 118, { kant: 1, phase: 0.7 }]], pads: [[24, -4.4], [64, 4.4], [104, -4.4]], items: [138], warn: [[2, 0, t('ZE HEBBEN HONGER!')]] }),
        kuip({ len: 120, turn: 74, slope: 0.3, pads: [[40, 5], [86, 5]] }),
        // 3. Van kikker naar kikker
        ...spring('kikker', [[2.6], [-2.6], [0, 2.4]], t('SPRING OP DE KIKKER!')), val(120, 0.82, { dier: [['vuurvlieg', 74, { d: 0 }]] }),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6, 'modder']] }, c: { dier: [['kikkertje', 22, { phase: 0.4 }]] } }),
        // 4. Modder en schildpadden
        rood({ len: 140, turn: 34, slope: 0.32, hw: 8.5, dier: [['schildpad', 30, { phase: 0.1 }], ['schildpad', 66, { phase: 0.5 }], ['libel', 88, { phase: 0.3 }], ['schildpad', 108, { phase: 0.75 }]], hoop: [[44, 14, -4, 2.4, 'modder'], [86, 14, 4, 2.4, 'modder']], pads: [[20, 4.4], [56, 4.4], [96, -4.4]], items: [126], warn: [[2, 0, t('SCHILDPADDEN!')]] }),
        // 5. Dat was geen boomstam
        bang(rood({ len: 40, slope: 0.34, warn: [[2, 0, t('DAT IS GEEN BOOMSTAM!')]] })), bang(rand()), bang(val(110, 1.02)),
        bang(rood({ len: 130, turn: -62, slope: 0.35, hw: 8, bank: 0.35, dier: [['schildpad', 40, { phase: 0.4 }], ['stam', 8, { n: 2, len: 112, zwaai: 2 }]], pads: [[30, -4], [72, -4]], items: [116] })),
        ...railstuk('slang', 1, 10, t('OVER DE LIAAN!'), { zone: 'lawine' }).map((g) => ({ ...g, zone: 'lawine' })),
        bang(kuip({ len: 120, turn: 64, slope: 0.3, pads: [[40, 5], [86, 5]] })),
        bang(ketting(110, 'red', 0.38, 3, { turn: -30 })),
        // 6. De kikkerkoning
        grote(t('OVER DE KIKKERKONING!'), { gap: 20, zone: 'lawine' }), val(150, 1.05),
        rood({ len: 100, turn: 'recht', hw: 8, dier: [['vuurvlieg', 28, { d: -3 }], ['vuurvlieg', 46, { d: 0 }], ['vuurvlieg', 64, { d: 3 }], ['kikkertje', 80, { phase: 0.2 }]], pads: [[18, 0], [88, -3]], items: [94] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Ruimte
    fabriek: {
      railKl: [0xff9a2a, 0xc23a10, 0.5, 0x7dffb0], vBlauw: 106, super: 'raket', mood: 'fabriek', licht: 'nacht', jager: 'dozen',
      name: t('Robotfabriek'), btn: t('Fabriek'), sub: t('hier maken robots speelgoed'), hook: t('de lopende band loopt achteruit'),
      course: [
        start(),
        { len: 92, turn: 20, c: 'blue', torii: [10], items: [74], pads: [[22, -4], [22, 4]], dier: [['robotje', 54, { n: 5, phase: 0.2 }]] },
        val(80, 0.96),
        bocht(-60, 100, { items: [80] }),
        // 1. Kies de juiste band: groen loopt mee, rood loopt achteruit
        rood({ len: 164, turn: 20, slope: 0.32, hw: 8, band: [[14, 66, -4.2, 2.6, -1], [14, 66, 3.6, 2.6, 1], [88, 64, 4.2, 2.6, -1], [88, 64, -3.6, 2.6, 1]], dier: [['robotje', 82, { n: 5, phase: 0.6 }], ['karton', 90, { n: 2, len: 60, d: 4 }]], pads: [[50, 3.6], [120, -3.6]], items: [154], warn: [[2, 0, t('DE BAND LOOPT ACHTERUIT!')]] }),
        rand(), val(100, 0.98),
        // 2. De persen
        rood({ len: 30, slope: 0.3, pads: [[14, 0]], warn: [[2, 0, t('DE PERSEN!')]] }),
        pijp({ len: 156, turn: 58, dier: [['pers', 32, { d: -2.8, phase: 0 }], ['pers', 32, { d: 2.8, phase: 0.5 }], ['pers', 74, { d: 0, phase: 0.2 }], ['pers', 116, { d: -2.8, phase: 0.6 }], ['pers', 116, { d: 2.8, phase: 0.1 }]], pads: [[52, 0], [94, 3]], items: [142] }),
        // 3. Robotarmen zwaaien over de baan
        rood({ len: 140, turn: -66, slope: 0.33, hw: 8, bank: 0.3, dier: [['robotarm', 34, { phase: 0.1 }], ['robotarm', 72, { phase: 0.5 }], ['robotarm', 110, { phase: 0.8 }]], pads: [[50, -4], [92, -4]], items: [128], warn: [[2, 0, t('ROBOTARMEN!')]] }),
        ...railstuk('lus', -1, 14, t('DE MONTAGELIJN!')),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6]] }, c: { dier: [['robotje', 22, { n: 5, phase: 0.1 }]] } }),
        // 4. De stapel dozen valt om
        bang(rood({ len: 40, slope: 0.34, warn: [[2, 0, t('DE STAPEL WIEBELT!')]] })), bang(rand()), bang(val(110, 1.02)),
        bang(rood({ len: 150, turn: -44, slope: 0.35, hw: 8, bank: 0.2, band: [[18, 54, 3.6, 2.6, -1], [18, 54, -3.6, 2.6, 1], [84, 54, -3.6, 2.6, -1], [84, 54, 3.6, 2.6, 1]], dier: [['karton', 20, { n: 2, len: 110, zwaai: 3 }]], pads: [[40, -3.6], [108, 3.6]], items: [138] })),
        bang(kuip({ len: 120, turn: 72, slope: 0.3, pads: [[40, 5], [86, 5]] })),
        // 5. De magneet tilt je op, en daarna de lasers
        rood({ len: 150, turn: -40, slope: 0.33, hw: 8.5, dier: [['magneet', 34, { phase: 0.1 }], ['laser', 74, { d: -4, phase: 0 }], ['laser', 74, { d: 4, phase: 0.5 }], ['laser', 100, { d: 0, phase: 0.25 }], ['magneet', 128, { phase: 0.6 }]], pads: [[50, 4.4], [88, -4.4]], items: [116], warn: [[2, 0, t('PAS OP DE MAGNEET!')]] }),
        veer(), val(120, 0.86),
        bocht(56, 100, { dier: [['robotje', 40, { n: 6, phase: 0.4 }]] }),
        ketting(110, 'red', 0.38, 3, { turn: -24 }),
        // 6. Klaar, en op transport
        grote(t('OP TRANSPORT!'), { gap: 26 }), val(150, 1.06),
        rood({ len: 90, turn: 'recht', hw: 8, dier: [['karton', 10, { n: 2, len: 70, zwaai: 2 }], ['robotje', 56, { n: 5, phase: 0.7 }]], pads: [[18, 0], [78, -3]], items: [84] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
  };
  for (const id in P) P[id].course = recht(P[id].course);
  return P;
};
