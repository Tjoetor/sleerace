// Van 60 naar 100 pistes, ronde 4, eerste helft (24 dec). Wat je van elke piste navertelt:
// Nachtslalom = veertig poorten in één keten, en bij de laatste word je een raket; Molens = de wiek van een reuzenmolen grijpt je en zwaait je naar de volgende;
// Draak = over een slapende draak, tot hij moet niezen; IJsbeer = een welpje springt achterop, en mama wil het terug; Wonderlamp = drie wensen, en je vliegt door de tuit naar buiten.
// De regels van het nieuwe staan in kick12.js, wie er loopt in soorten12.js, de werelden in wereld-slalom.js, wereld-molen.js, wereld-draak.js, wereld-ijsbeer.js en wereld-lamp.js.
import { t } from './i18n.js';
import { val, kuip, ketting, splits, start, bocht, rand, grote, veer, einde, kort, railstuk, recht, duinen, kanonschot, spring } from './bouwstenen.js';
import { rood, bang, ijs, zee, pijp, dwars } from './ronde1.js';
import { WIEK_LEN } from './kick12.js';

// n poorten, om de `om` meter, telkens `a` meter naar de andere kant. k = aan welke kant de eerste staat (1 rechts)
const poorten = (n, van, om, a, k = 1) => Array.from({ length: n }, (_, i) => [van + i * om, (i % 2 ? -k : k) * a]);
// van wiek naar wiek: n molens in het water, en na de laatste zwaai land je op de dijk
const wieken = (n, tekst, x = {}, na = {}) => [
  { len: 36, c: 'red', slope: 0.14, hw: 8, warn: [[2, 0, tekst]] },
  { len: Math.ceil(WIEK_LEN(n) / 2) * 2 + 14, c: 'red', slope: 0.2, hw: 8, vlot: [], zee: 'meer', rail: [4, WIEK_LEN(n), [[0, 0, 0], [0, 0, 0]], { soort: 'wiek', n, sl: 0.2 }], ...x },
  { len: 90, c: 'red', slope: 0.5, hw: 8.5, ...na },
];
// over een slapende draak: de staart op, tussen de stekels door over zijn rug, de nek op, en van zijn neus springen. Hij moet niezen
const opDraak = (tekst, na = {}) => { const x = { c: 'red', bridge: true, vlot: [], zee: 'dal' }; return [
  { len: 30, c: 'red', slope: 0.2, hw: 6, warn: [[2, 0, tekst]] },
  { len: 46, slope: 0.26, hw: 4.8, rug: 'staart', pads: [[28, 0, 2]], ...x },
  { len: 84, slope: 0.1, hw: 6.2, rug: 'lijf', items: [44], dier: [['stekel', 8, { d: 0 }], ['stekel', 22, { d: 0.7 }], ['stekel', 36, { d: -0.7 }], ['stekel', 52, { d: 0.7 }], ['stekel', 66, { d: -0.7 }], ['stekel', 80, { d: 0 }]], pads: [[30, -3.8], [60, 3.8]], ...x },
  { len: 44, slope: -0.04, hw: 4.8, rug: 'nek', pads: [[34, 0, 2]], dier: [['stekel', 10, { d: 0 }], ['stekel', 22, { d: 0 }]], ...x },
  { len: 26, slope: 0, hw: 4.6, jump: 20, big: true, rug: 'kop', ...x },
  val(110, 1.0, na),
]; };

export const ronde4 = () => {
  const P = {
    // =========================================================================================== Sneeuwberg
    slalom: {
      railKl: [0xff5a3a, 0x7a1a14, 0.55, 0xffd23a], vBlauw: 104, super: 'ijs', mood: 'slalom', licht: 'avond', jager: 'koebel',
      name: t('Nachtslalom'), btn: t('Slalom'), sub: t('veertig poorten onder de lampen'), hook: t('haal veertig poorten na elkaar'),
      course: [
        start(),
        { len: 84, turn: 12, c: 'blue', torii: [12], items: [70], pads: [[22, -4], [22, 4]], dier: [['camman', 30, { len: 90, v: 17, zwaai: 1.2 }], ['tinkel', 56, { d: 0 }]] },
        // 1. De eerste acht: rood, blauw, rood, blauw
        { len: 240, turn: -24, c: 'blue', slope: 0.21, slalom: poorten(8, 20, 28, 2.4, 1), pads: [[118, 0]], warn: [[0, 0, t('VEERTIG POORTEN!')]] },
        rand(), val(100, 1.02),
        // 2. De steile helling, en acht poorten waar je harder gaat
        kuip({ len: 116, turn: 74, slope: 0.3, pads: [[40, 5], [84, 5]], items: [104], dier: [['mascotte', 70, { phase: 0.2 }]] }),
        { len: 240, turn: -46, c: 'red', slope: 0.31, bank: 0.18, slalom: poorten(8, 18, 28, 2.7, -1), pads: [[116, 0]] },
        // 3. De tribune zit vol, en jij glijdt eroverheen
        ...railstuk('golf', 1, -24, t('OVER DE TRIBUNE!'), { dier: [['fakkel', 40]] }),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['tinkel', 24, { d: 0 }]] }, b: { dier: [['fakkel', 0, { len: 96 }]] }, c: { dier: [['trainer', 28, { phase: 0.3 }]] } }),
        // 4. De krappe poorten
        { len: 230, turn: 30, c: 'red', slope: 0.3, slalom: poorten(8, 16, 27, 3.0, 1), pads: [[110, 0]], warn: [[0, 0, t('DE KRAPPE POORTEN!')]] },
        ...spring('luchtkussen', [[-2.6], [2.8], [-1]], t('OP DE KUSSENS!')),
        // 5. Hij hing boven het stadion. Hing
        bang(rood({ len: 46, slope: 0.34, pads: [[22, 0]] })), bang(rand()), bang(val(110, 1.04)),
        bang(rood({ len: 184, turn: -40, slope: 0.34, bank: 0.18, slalom: poorten(6, 14, 28, 2.8, -1), pads: [[84, 0]] })),
        bang(kuip({ len: 112, turn: 84, slope: 0.32, pads: [[36, 5], [80, 5]], items: [98], dier: [['valmat', 60, { d: -4 }], ['valmat', 92, { d: -3 }]] })),
        bang(ketting(110, 'red', 0.38, 3, { turn: 'recht' })),
        // 6. Het stadion in: de laatste tien
        grote(t('HET STADION IN!')), val(150, 1.06),
        { len: 296, turn: 0, c: 'red', slope: 0.28, slalom: poorten(10, 24, 27, 2.6, 1), pads: [[14, 0], [146, 0]], items: [130] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Boerenberg
    molen: {
      railKl: [0xff8a2a, 0x1a4a8a, 0.4, 0xffe07a], vBlauw: 104, super: 'vleugels', mood: 'molen', licht: 'dag', jager: 'boezwaan',
      name: t('Molens'), btn: t('Molens'), sub: t('tussen de tulpen en over de dijk'), hook: t('laat je grijpen door een wiek'),
      course: [
        start(),
        { len: 84, turn: -14, c: 'blue', torii: [10], items: [68], pads: [[22, -4], [22, 4]], dier: [['fietser', 46, { phase: 0.1 }]] },
        { len: 96, turn: 30, c: 'blue', slope: 0.21, dier: [['zwanen', 34, { phase: 0.4 }], ['tulp', 62, { d: -3 }], ['tulp', 76, { d: 3 }]], pads: [[48, 4]] },
        rand(), val(100, 1.0),
        // 1. Drie molens staan met hun poten over de weg
        { len: 216, turn: -36, c: 'red', slope: 0.3, hw: 7.5, dier: [['reuzemolen', 44, { kant: 1 }], ['reuzemolen', 112, { kant: -1, phase: 0.09 }], ['reuzemolen', 180, { kant: 1, phase: 0.17 }], ['tulp', 78, { d: 0 }], ['meelzak', 146, { d: -3 }], ['meelzak', 146, { d: 3, phase: 0.5 }]], pads: [[92, -4], [128, 0], [160, 4]], items: [128], warn: [[2, 0, t('PAS OP DE WIEKEN!')]] },
        kuip({ len: 110, turn: -46, slope: 0.28, pads: [[38, -5], [80, -5]], dier: [['tulp', 22, { d: 0 }], ['tulp', 60, { d: -4 }], ['tulp', 98, { d: 1 }]] }), kuip({ len: 120, turn: 92, slope: 0.3, pads: [[42, 5], [88, 5]], items: [108], dier: [['wafel', 0]] }),
        // 2. Over de dijk
        ...railstuk('slang', -1, -26, t('OVER DE DIJK!'), { dier: [['fietser', 70, { phase: 0.5 }], ['zwanen', 126]] }),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['meelzak', 24, { d: 0 }]] }, b: { dier: [['wafel', 0, { len: 98 }]] }, c: { dier: [['kaasduo', 28, { phase: 0.3 }]] } }),
        // 3. Van wiek naar wiek over het meer
        ...wieken(4, t('GRIJP DE WIEK!')),
        { len: 112, turn: 34, c: 'red', slope: 0.3, dier: [['kaasduo', 26], ['meelzak', 52, { d: -2 }], ['tulp', 74, { d: 3 }], ['ooievaar', 92, { phase: 0.4 }]], pads: [[38, 4], [84, -4]], items: [104] },
        // 4. Je reed langs haar nest
        bang(rood({ len: 46, slope: 0.34, pads: [[22, 0]] })), bang(rand()), bang(val(110, 1.02)),
        bang(rood({ len: 120, turn: -30, slope: 0.34, bank: 0.28, dier: [['reuzemolen', 72, { kant: -1, phase: 0.05 }]], pads: [[44, -3], [104, 4]] })),
        bang(kuip({ len: 116, turn: 64, slope: 0.32, pads: [[38, 5], [82, 5]], items: [100], dier: [['klomp', 0, { len: 110 }]] })),
        bang(ketting(110, 'red', 0.38, 3, { turn: 'recht' })),
        grote(t('OVER DE OPHAALBRUG!'), { gap: 20 }), val(150, 1.06),
        // 5. Door het tulpenveld naar het dorp
        { len: 124, turn: 0, c: 'red', slope: 0.3, dier: [['tulp', 20, { d: -3 }], ['tulp', 44, { d: 0 }], ['tulp', 68, { d: 3 }], ['klomp', 30, { len: 90 }], ['fietser', 104, { phase: 0.3 }]], pads: [[32, -3], [56, 3], [84, 0]], items: [116] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Toverberg
    draak: {
      railKl: [0xffc04a, 0x6a2a1a, 0.5, 0x4af0c8], vBlauw: 105, super: 'vuur', mood: 'draak', licht: 'avond', jager: 'vuurdraak', rug: 'draak',
      name: t('Draak'), btn: t('Draak'), sub: t('stil, hij slaapt'), hook: t('laat een draak niezen'),
      course: [
        start(),
        { len: 86, turn: 16, c: 'blue', torii: [12], items: [70], pads: [[22, -4], [22, 4]], dier: [['geitje', 44, { phase: 0.2 }], ['drakenei', 60, { d: 3 }]] },
        rand(), val(96, 1.0),
        // 1. De koppen aan de poort spuwen nog altijd vuur
        { len: 150, turn: -58, c: 'red', slope: 0.3, bank: 0.3, dier: [['vuurkop', 34, { d: -4.4 }], ['drakenei', 34, { d: 3.4 }], ['vuurkop', 72, { d: 4.4, phase: 0.35 }], ['schub', 72, { d: -3.2 }], ['vuurkop', 110, { d: -4.4, phase: 0.7 }], ['drakenei', 128, { d: 0 }]], pads: [[54, 0], [92, -3.6]], items: [140], warn: [[2, 0, t('VUURKOPPEN!')]] },
        kuip({ len: 116, turn: 86, slope: 0.3, pads: [[40, 5], [84, 5]], items: [104], dier: [['draakje', 64, { phase: 0.4 }]] }),
        // 2. Van nest naar nest, van rots naar rots
        ...spring('drakennest', [[-2.6], [2.6], [0]], t('VAN NEST NAAR NEST!')),
        { len: 70, c: 'red', slope: 0.34, turn: -20, dier: [['draakje', 40]] },
        ...railstuk('lus', -1, -24, t('ROND DE ROTS!'), { dier: [['geitje', 80], ['draakje', 130]] }),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['schub', 24, { d: 0 }]] }, b: { dier: [['pilaar', 60, { kant: 1 }]] }, c: { dier: [['drakenei', 28, { d: 0 }]] } }),
        // 3. Dat is geen brug
        { len: 60, c: 'red', slope: 0.3, turn: 16, dier: [['drakenei', 30, { d: -3 }], ['drakenei', 46, { d: 3 }]], pads: [[38, 0]] },
        ...opDraak(t('SSST... HIJ SLAAPT!'), { turn: -16 }),
        // 4. En nu niet meer
        bang(rood({ len: 60, slope: 0.36, pads: [[20, -3], [44, 3]] })),
        bang(rood({ len: 130, turn: 40, slope: 0.36, bank: 0.25, dier: [['vuurbal', 36, { d: -2.4 }], ['pilaar', 74, { kant: -1 }], ['vuurbal', 106, { d: 3.2 }]], pads: [[56, 4], [92, -0.4]], items: [122] })),
        bang(rand()), bang(val(110, 1.04)),
        bang(kuip({ len: 116, turn: -84, slope: 0.32, pads: [[38, -5], [82, -5]], items: [100] })),
        bang(rood({ len: 104, turn: 'recht', slope: 0.36, bank: 0.3, dier: [['vuurbal', 34, { d: 0 }], ['pilaar', 70, { kant: 1 }]], pads: [[22, -3], [54, -4], [92, 0]] })),
        grote(t('HET RAVIJN OVER!'), { gap: 26 }), val(150, 1.06),
        // 5. Beneden wonen er kleintjes
        { len: 116, turn: 0, c: 'red', slope: 0.3, dier: [['draakje', 24, { phase: 0.1 }], ['drakenei', 44, { d: -3 }], ['drakenei', 58, { d: 0 }], ['drakenei', 72, { d: 3 }], ['draakje', 92, { phase: 0.6 }]], pads: [[34, 3], [84, -3]], items: [108] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== IJsberg
    ijsbeer: {
      railKl: [0x8adcff, 0x2a5a9a, 0.4, 0xffb0c8], vBlauw: 104, super: 'ijs', mood: 'ijsbeer', licht: 'avond', jager: 'mamabeer', jachten: true,
      name: t('IJsbeer'), btn: t('IJsbeer'), sub: t('er zit iets zachts achterop'), hook: t('breng een welpje naar huis'),
      course: [
        start(),
        { len: 84, turn: -12, c: 'blue', torii: [12], items: [70], pads: [[22, -4], [22, 4]], dier: [['puffin', 48, { phase: 0.2 }]] },
        // 1. Hé, wie zit daar?
        { len: 70, turn: 12, c: 'blue', slope: 0.22, welp: 44, dier: [['vis', 30, { d: 0 }]], warn: [[0, 0, t('KIJK UIT, EEN WELPJE!')]] },
        rand(), val(96, 1.0),
        ijs({ len: 150, turn: 34, dier: [['vis', 24, { d: -3.4 }], ['vis', 48, { d: 3 }], ['walrus', 74, { phase: 0.1 }], ['vis', 100, { d: -2 }], ['wak', 118, { d: 3.4 }], ['poolvos', 134]], pads: [[60, -4], [90, 4]], items: [142], warn: [[2, 0, t('VIS!')]] }),
        // 2. Mama heeft het gezien
        bang(rood({ len: 46, slope: 0.34, pads: [[22, 0]] })), bang(rand()), bang(val(96, 1.02)), bang(kuip({ len: 116, turn: -80, slope: 0.32, pads: [[38, -5], [82, -5]], items: [100] })), bang(rood({ len: 94, turn: 44, bank: 0.3, slope: 0.36, dier: [['ijsbrok', 34, { d: -3 }], ['ijsbrok', 34, { d: 3 }], ['vis', 58, { d: 0 }]], pads: [[20, 0], [74, 0]] })),
        // 3. De schotsen
        zee([[6, 20, -2.6, 2.6, 'schots'], [30, 20, 2.4, 2.6, 'schots'], [54, 20, -2, 2.6, 'schots'], [78, 22, 2.2, 2.6, 'schots']], { len: 104, slope: 0.26, dier: [['vis', 40, { d: 2.4 }], ['narwal', 66]], warn: [[0, 0, t('VAN SCHOTS NAAR SCHOTS!')]] }),
        ...railstuk('toren', 1, -26, t('OVER DE IJSBOOG!'), { dier: [['walrus', 80], ['puffin', 130]] }),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['vis', 24, { d: 0 }]] }, b: { dier: [['wak', 40, { d: 3 }], ['poolvos', 70]] }, c: { dier: [['vis', 28, { d: 2.6 }]] } }),
        // 4. Door de iglo's
        pijp({ len: 140, turn: 40, slope: 0.36, dier: [['vis', 34, { d: -2 }], ['vis', 62, { d: 2 }], ['puffin', 90, { phase: 0.5 }]], pads: [[48, 0], [112, 0]], items: [126], warn: [[-38, 0, t("DOOR DE IGLO'S!")]] }),
        { len: 104, turn: -24, c: 'red', slope: 0.3, dier: [['walrus', 40, { phase: 0.4 }], ['vis', 62, { d: 3 }], ['poolvos', 84, { phase: 0.3 }]], pads: [[24, 0], [74, -3]] },
        veer(), val(120, 0.9),
        bang(rood({ len: 46, slope: 0.34, pads: [[22, 0]] })), bang(rand()), bang(val(110, 1.04)),
        bang(ijs({ len: 120, turn: -36, slope: 0.34, dier: [['ijsbrok', 34, { d: 0 }], ['vis', 56, { d: 3 }], ['ijsbrok', 80, { d: -4.6 }], ['ijsbrok', 80, { d: 4.6 }]], pads: [[22, 0], [64, 0], [104, 0]] })),
        bang(ketting(110, 'red', 0.38, 3, { turn: 'recht' })),
        // 5. Naar de overkant, want daar is thuis
        grote(t('NAAR DE OVERKANT!'), { gap: 26 }), val(150, 1.06),
        { len: 130, turn: 0, c: 'red', slope: 0.3, thuis: 26, dier: [['vis', 52, { d: -3 }], ['vis', 68, { d: 0 }], ['vis', 84, { d: 3 }], ['puffin', 104, { phase: 0.3 }]], pads: [[42, 0], [94, 0]], items: [120] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Woestijn
    lamp: {
      railKl: [0xffc83a, 0x7a3a0a, 0.5, 0xc86aff], vBlauw: 105, super: 'vuur', mood: 'lamp', licht: 'avond', jager: 'goudgolf',
      name: t('Wonderlamp'), btn: t('Lamp'), sub: t('drie wensen en een berg goud'), hook: t('door welke wens rij jij?'),
      course: [
        start(),
        { len: 84, turn: 14, c: 'blue', torii: [12], items: [70], pads: [[22, -4], [22, 4]], dier: [['gouddief', 46, { phase: 0.2 }], ['lampje', 60, { d: 0 }]] },
        // 1. De eerste wens: alles staat in de weg, dus wie groot is, heeft pret
        { len: 70, c: 'blue', slope: 0.21, wens: [[48, ['vlieg', 'reus', 'snel']]], warn: [[4, 0, t('DOE EEN WENS!')]] },
        { len: 124, turn: -30, c: 'red', slope: 0.3, dier: [...dwars('goudzuil', 30, [-4, 0, 4]), ...dwars('goudzuil', 52, [-2, 2]), ['hapkist', 72, { phase: 0.2 }], ...dwars('goudzuil', 92, [-4, 0, 4])], pads: [[40, -3], [64, 3], [106, 0]], warn: [[84, 0, t('DE KIST IN!')]] },
        rand(), val(100, 1.02),
        // 2. De grot met de schat, en duinen van goud
        pijp({ len: 130, turn: -34, slope: 0.36, dier: [['hapkist', 40], ['lampje', 62, { d: -2.4 }], ['dukaat', 0, { len: 124 }]], pads: [[28, 0], [84, 0]], items: [112] }),
        ...duinen(3, 60, {}, [[{ dier: [['lampje', 24, { d: 2.4 }]] }, { pads: [[36, -3]] }], [{}, { pads: [[36, 3]], dier: [['gouddief', 40]] }], [{ dier: [['lampje', 24, { d: -2.4 }]] }, { pads: [[36, 0]], items: [44] }]]),
        ...railstuk('kurk', -1, -24, t('OVER DE SCHATTEN!'), { dier: [['dukaat', 30], ['hapkist', 130]] }, { dier: [['lampje', 38, { d: 2 }]] }),
        { len: 60, turn: 'recht', c: 'red', dier: [['gouddief', 26, { phase: 0.4 }]] },
        ...splits({}, { a: { dier: dwars('goudzuil', 24, [-3, 0, 3]) }, b: { dier: [['dukaat', 0, { len: 98 }]] }, c: { dier: [['zandgeest', 28]] } }),
        // 3. De tweede wens, en van tapijt naar tapijt
        { len: 70, c: 'red', slope: 0.26, wens: [[48, ['reus', 'snel', 'vlieg']]], warn: [[4, 0, t('NOG EEN WENS!')]] },
        { len: 110, turn: 30, c: 'red', slope: 0.32, dier: [['hapkist', 34], ...dwars('goudzuil', 58, [-3, 3]), ['zandgeest', 84]], pads: [[22, 3], [72, -3]], items: [100] },
        ...spring('zweefkleed', [[2.6], [-2.6], [1]], t('VAN TAPIJT NAAR TAPIJT!')),
        // 4. Wie te veel wenst, krijgt al het goud. Achter zich
        bang(rood({ len: 46, slope: 0.34, pads: [[22, 0]] })), bang(rand()), bang(val(110, 1.04)),
        bang(rood({ len: 70, slope: 0.32, wens: [[46, ['snel', 'reus', 'vlieg']]], warn: [[4, 0, t('DE LAATSTE WENS!')]] })),
        bang(kuip({ len: 116, turn: -84, slope: 0.32, pads: [[38, -5], [82, -5]], items: [100] })),
        bang(ketting(110, 'red', 0.38, 3, { turn: 'recht' })),
        // 5. Er is maar één weg naar buiten
        ...kanonschot(t('DE TUIT IN!'), 190, [[0.3, 0], [0.42, -4], [0.54, 4], [0.66, -2], [0.78, 2]], { schiet: 'lamp', vang: 'lampje' }),
        { len: 110, turn: 0, c: 'red', slope: 0.3, dier: [...dwars('goudzuil', 34, [-4, 4]), ['lampje', 34, { d: 0 }], ['gouddief', 70, { phase: 0.5 }]], pads: [[20, 0], [56, -3], [84, 3]], items: [102] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
  };
  for (const id in P) P[id].course = recht(P[id].course);
  return P;
};
