// De Woestijn (22 dec, Andy: "woestijn (doe eens gek)"): zes pistes van zand. Elke piste heeft één ding dat je navertelt:
// Duinenrit = duin op, duin af, duik op het juiste moment; Cactusvallei = een postkoets op hol; Piramide = een reuzensteen rolt achter je aan;
// Canyon = een touwbrug die achter je instort; Oase = een waterglijbaan over krokodillenruggen; Fata Morgana = sommige bruggen bestaan niet.
import { t } from './i18n.js';
import { val, kuip, ketting, splits, start, bocht, rand, grote, veer, einde, kort, railstuk, rij, recht, duinen } from './bouwstenen.js';

const kroko = (o, d) => [o, d, 1.9, 'veer', 'kroko'];
const water = (g) => ({ c: 'red', slope: 0.36, bank: 0.35, zone: 'water', ...g });
const gang = (g) => ({ c: 'red', slope: 0.36, hw: 6, ...g, zone: 'tunnel' + (g.zone ? ' ' + g.zone : '') });

export const woestijnPistes = () => {
  const P = {
    // -------------------------------------------------------------------------------------------
    duin: {
      railKl: [0xffb02a, 0xc86a08, 0.4, 0x7a4a26], vBlauw: 100, super: 'vuur', mood: 'woestijn', licht: 'dag',
      name: t('Duinenrit'), btn: t('Duinen'), sub: t('duin op, duin af, onder een blakende zon'), hook: t('duik en surf over de duinen'),
      course: [
        start(),
        { len: 90, turn: 25, c: 'blue', torii: [10], items: [70], pads: [[24, -4], [24, 4]], dier: [['kameel', 62, { phase: 0.1 }]], hoop: [[14, 13, 0, 2.7]], warn: [[40, 0, t('KAMEEL!')]] },
        val(80, 0.95),
        bocht(-60, 100, { items: [80] }),
        // 1. De eerste duinen: over de top kom je los, twee voeten = duiken
        { len: 44, c: 'red', slope: 0.16, pads: [[30, 0]], warn: [[4, 0, t('DUIK MET 2 VOETEN!')]] },
        ...duinen(4, 25),
        bocht(65, 100, { items: [30] }),
        rand(), val(100, 1.0),
        // 2. Een karavaan steekt over
        { len: 100, turn: -45, c: 'red', bank: 0.35, dier: [['kameel', 50, { gedrag: 'kudde', n: 5, v: 2.1, tussen: 3.4, gat: 8 }]], pads: [[22, -3.6], [78, -3.6]], warn: [[2, 0, t('EEN KARAVAAN!')]] },
        ...railstuk('golf', 1, 30, t('OVER HET KAMP!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['tuimel', 24]] }, c: { pads: [[30, 3]] } }),
        // 3. Een kuip tussen de rotsen, en meteen vijf duinen
        kuip({ len: 120, turn: 60, slope: 0.28, pads: [[40, 5], [90, 5]] }),
        ...duinen(5, -40, {}, [[], [], [{ items: [14] }]]),
        bocht(-70, 100, { dier: [['kameel', 84, { d0: 3 }]] }),
        ketting(110, 'red', 0.36, 3, { turn: 25 }),
        veer(), val(120, 0.85),
        bocht(55, 90, { items: [70] }),
        // 4. Het grote duinenveld, tot aan de finish
        { len: 40, c: 'red', slope: 0.1, pads: [[24, 0]], warn: [[2, 0, t('HET GROTE DUINENVELD!')]] },
        ...duinen(7, 30, {}, [[], [], [], [{ items: [14] }]]),
        grote(t('OVER DE TENTEN!')),
        val(130, 1.05),
        { len: 90, turn: -25, c: 'red', dier: [['kameel', 46, { period: 9 }]], pads: [[20, -3], [66, 3]], items: [76] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    cactus: {
      railKl: [0x3aa04a, 0x0f6a20, 0.4, 0x6a4526], vBlauw: 105, super: 'raket', mood: 'woestijn', licht: 'avond',
      name: t('Cactusvallei'), btn: t('Cactus'), sub: t('cactussen, tuimelkruid en een postkoets op hol'), hook: t('tussen de wielen van de postkoets'),
      course: [
        start(),
        { len: 96, turn: -25, c: 'blue', items: [80], pads: [[20, 4.2], [58, -4.2]], dier: [['cactus', 34, { d: -2 }], ['cactus', 34, { d: 2.6 }], ['cactus', 52, { d: 1 }], ['cactus', 72, { d: -1.5 }]], hoop: [[10, 13, -1, 2.7]] },
        val(80, 0.95),
        bocht(65, 100, { items: [80] }),
        // 1. Tuimelkruid waait over de baan
        { len: 90, turn: 15, c: 'red', slope: 0.34, dier: [['tuimel', 26], ['tuimel', 46, { phase: 0.4, kant: -1 }], ['tuimel', 68, { phase: 0.7 }]], pads: [[36, -3.4], [80, 3.4]], warn: [[2, 0, t('TUIMELKRUID!')]] },
        bocht(-75, 100, { items: [30] }),
        rand({ gap: 14 }), val(100, 1.0),
        // 2. De postkoets op hol: rij erachter en laat je meezuigen, of glip erlangs
        { len: 200, turn: 35, c: 'red', slope: 0.3, hw: 8.5, dier: [['koets', 8, { len: 190, zwaai: 3 }], ['cactus', 110, { d: 7 }], ['cactus', 140, { d: -7 }]], pads: [[60, -5.2], [130, 5.2]], items: [170], warn: [[2, 0, t('DE POSTKOETS IS OP HOL!')]] },
        bocht(-60, 90),
        // 3. De cactusslalom, met een ketting
        ketting(120, 'red', 0.36, 3.2, { turn: 20, dier: [...rij('cactus', 32, 42, 5, 3.2), ...rij('cactus', 72, 84, 6, -3.2), ['cactus', 104, { d: 0 }]] }),
        ...railstuk('kurk', -1, 35, t('CACTUSRAIL!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['cactus', 22, { d: -2 }], ['cactus', 26, { d: 2 }]] }, b: { dier: [['tuimel', 80]] }, c: { gates: [[30, 0]] } }),
        // 4. Twee koetsen tegelijk: jij ertussen
        { len: 200, turn: -35, c: 'red', slope: 0.3, hw: 9.5, dier: [['koets', 8, { len: 190, d: -4.4, zwaai: 1.4 }], ['koets', 8, { len: 190, d: 4.4, zwaai: 1.4, phase: 0.08 }]], pads: [[50, 0], [110, 0], [170, 0]], items: [140], warn: [[2, 0, t('ERTUSSENDOOR!')]] },
        kuip({ len: 130, turn: 80, slope: 0.28, pads: [[44, 5], [96, 5]], items: [70] }),
        veer(), val(120, 0.85),
        bocht(-65, 100, { dier: [['tuimel', 80, { phase: 0.3 }]] }),
        // 5. Het dorpje: vaten en gieren
        { len: 110, turn: 20, c: 'red', dier: [['gier', 30], ['gier', 62, { phase: 0.5 }], ['cactus', 84, { d: 3 }], ['cactus', 84, { d: -3 }]], pads: [[44, 3], [96, 0]], items: [74], warn: [[2, 0, t('GIEREN!')]] },
        grote(t('OVER DE POSTKOETS!')),
        val(140, 1.05, { dier: [['koets', 30, { len: 100, zwaai: 0 }]] }),
        bocht(50, 90, { items: [30] }),
        { len: 90, turn: -20, c: 'red', dier: [['cactus', 26, { d: -2 }], ['cactus', 44, { d: 2.4 }], ['cactus', 62, { d: -0.6 }]], pads: [[34, 4], [76, -3]] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    piramide: {
      railKl: [0xffc928, 0xffa010, 0.8, 0x7a5a30], vBlauw: 105, super: 'raket', mood: 'woestijn', licht: 'dag', jager: 'steen', jagerMaat: 2.4,
      name: t('Piramide'), btn: t('Piramide'), sub: t('valluiken, mummies en een reuzensteen'), hook: t('blijf voor de reuzensteen'),
      course: [
        start(),
        { len: 90, turn: 20, c: 'blue', items: [74], pads: [[22, -4], [22, 4]], hoop: [[14, 13, 0, 2.7]], dier: [['kameel', 54, { phase: 0.2 }]] },
        val(90, 1.0),
        bocht(-60, 100, { items: [80] }),
        // 1. Naar binnen: de valluiken gaan open en dicht
        gang({ len: 130, turn: 25, slope: 0.34, dier: [['luik', 40, { d: -3 }], ['luik', 40, { d: 3, phase: 0.5 }], ['luik', 78, { d: 0, phase: 0.25 }], ['mummie', 104, { phase: 0.3 }]], pads: [[58, 3], [96, -3]], warn: [[2, 0, t('DE PIRAMIDE IN!')]] }),
        gang({ len: 100, turn: -40, slope: 0.36, bank: 0.3, pads: [[52, -3.4]], items: [80], dier: [['deur', 30, { d: -3.2 }]] }),
        // 2. De steen komt los
        gang({ len: 60, slope: 0.3, warn: [[2, 0, t('WAT ROMMELT DAAR?')]], pads: [[34, 0]] }),
        gang({ len: 120, turn: 70, bank: 0.42, zone: 'lawine', pads: [[62, 3.6]] }),
        gang({ len: 110, turn: -30, slope: 0.4, zone: 'lawine', dier: [['luik', 40, { d: 2.6 }], ['luik', 62, { d: -2.6, phase: 0.5 }], ['deur', 92, { d: 3.2, phase: 0.2 }]], pads: [[26, -2.6], [78, 2.6]], items: [54] }),
        { len: 36, c: 'red', slope: 0, jump: 30, zone: 'lawine', pads: [[8, 0]] },
        val(110, 1.0, { zone: 'lawine' }),
        bocht(-65, 100, { zone: 'lawine', items: [70] }),
        { len: 60, turn: 'recht', c: 'red', zone: 'lawine' },
        ...splits({}, { a: { dier: [['rots', 24, { d: -2.6 }], ['rots', 24, { d: 3 }]] } }),
        // 3. De schatkamer: een rail langs het goud
        ...railstuk('lus', 1, 40, t('DE SCHATKAMER!'), { zone: 'lawine' }),
        // 4. Mummies in de gang
        gang({ len: 140, turn: -60, slope: 0.34, bank: 0.3, zone: 'lawine', dier: [['mummie', 26], ['mummie', 48, { phase: 0.4 }], ['mummie', 66, { phase: 0.7 }], ['mummie', 90, { phase: 0.2 }], ['luik', 116, { d: -2.4 }]], pads: [[38, -3.4], [100, 3]], items: [74], warn: [[2, 0, t('DE MUMMIES LEVEN!')]] }),
        kuip({ len: 120, turn: 75, slope: 0.3, zone: 'lawine', pads: [[40, 5], [90, 5]] }),
        veer({ zone: 'lawine' }), val(120, 0.88, { zone: 'lawine' }),
        // 5. Drie deuren na elkaar
        gang({ len: 150, turn: -35, slope: 0.38, zone: 'lawine', dier: [['deur', 34, { d: -3.2 }], ['deur', 78, { d: 3.2, phase: 0.35 }], ['deur', 122, { d: -3.2, phase: 0.7 }]], pads: [[54, 0], [100, 0]], items: [140], warn: [[2, 0, t('ONDER DE DEUREN DOOR!')]] }),
        bocht(45, 90, { zone: 'lawine', items: [30] }),
        grote(t('UIT DE PIRAMIDE!'), { zone: 'lawine' }),
        val(140, 1.05, { zone: 'lawine' }),
        { len: 100, turn: -25, c: 'red', zone: 'lawine', dier: [['schorp', 34], ['schorp', 60, { phase: 0.5 }]], pads: [[22, 3], [74, -3]], items: [86] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    canyon: {
      railKl: [0xe0562a, 0x9a2a08, 0.4, 0x5a3a22], vBlauw: 105, super: 'vleugels', mood: 'woestijn', licht: 'dag', jager: 'brug',
      name: t('Canyon'), btn: t('Canyon'), sub: t('richels, gieren en een brug die instort'), hook: t('de brug breekt achter je'),
      course: [
        start(),
        { len: 90, turn: -20, c: 'blue', items: [72], pads: [[20, 4], [54, -4]], dier: [['gier', 46]], hoop: [[12, 13, 1, 2.7]] },
        val(100, 1.0),
        // 1. De eerste richel: rechts de rotswand, links de diepte
        { len: 110, turn: 60, c: 'red', bank: 0.4, cliff: 'L', pads: [[60, 3.9]], items: [90], warn: [[2, 3, t('PAS OP DE RAND!')]] },
        rand({ gap: 20 }), val(100, 1.0),
        bocht(-75, 110, { cliff: 'R', items: [90] }),
        { len: 90, turn: 20, c: 'red', slope: 0.36, dier: [['gier', 24], ['gier', 46, { phase: 0.4 }], ['rots', 66, { d: 3 }], ['rots', 72, { d: -3.4 }]], pads: [[36, -3], [80, 0]] },
        // 2. De touwbrug: ze breekt achter je
        { len: 30, c: 'red', slope: 0.3, warn: [[2, 0, t('DE TOUWBRUG!')]], pads: [[16, 0]] },
        { len: 170, turn: 12, c: 'red', slope: 0.32, hw: 4.4, bridge: true, planken: true, zone: 'lawine', pads: [[50, -1.6], [96, 1.6], [140, 0]] },
        { len: 30, c: 'red' },
        rand({ gap: 16 }), val(90, 1.0),
        ...railstuk('toren', -1, 30, t('LANGS DE ROTSNAALD!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { b: { dier: [['gier', 80]] }, a: { dier: [['rots', 24, { d: 3.6 }]] } }),
        // 3. Smal tussen de wanden
        { len: 70, c: 'red', hw: 5, slope: 0.44, pads: [[36, 0]], warn: [[2, 0, t('SMAL!')]] },
        bocht(-60, 80, { hw: 5, pads: [[44, -2.6]] }),
        { len: 60, c: 'red', hw: 5, slope: 0.44, items: [40] },
        bocht(65, 90, { hw: 5.5, pads: [[50, 3]] }),
        grote(t('OVER DE KLOOF!'), { gap: 34 }),
        val(150, 1.05),
        bocht(-70, 100, { cliff: 'R', items: [30] }),
        // 4. De tweede brug: langer, en met een bocht
        { len: 190, turn: 60, c: 'red', slope: 0.34, hw: 4.6, bridge: true, planken: true, zone: 'lawine', pads: [[44, -1.8], [92, 1.8], [146, 0]], items: [120], warn: [[2, 0, t('NOG EEN BRUG!')]] },
        { len: 30, c: 'red' },
        veer(), val(120, 0.88),
        kuip({ len: 130, turn: -65, slope: 0.3, pads: [[44, -5], [96, -5]] }),
        ketting(110, 'red', 0.38, 3, { turn: 30, dier: [['gier', 60]] }),
        bocht(55, 90, { items: [70] }),
        grote(t('VLIEG!')),
        val(140, 1.08),
        { len: 90, turn: -20, c: 'red', dier: [['rots', 30, { d: -3 }], ['rots', 52, { d: 2.6 }]], pads: [[40, 0], [72, -3]], items: [80] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    oase: {
      railKl: [0x2ab8e8, 0x0a78c0, 0.5, 0x7a5230], vBlauw: 105, super: 'vuur', mood: 'woestijn', licht: 'ochtend',
      name: t('Oase'), btn: t('Oase'), sub: t('een waterglijbaan tussen de palmen'), hook: t('over de rug van een krokodil'),
      course: [
        start(),
        { len: 90, turn: 25, c: 'blue', items: [70], pads: [[24, -4], [24, 4]], hoop: [[14, 13, 0, 2.7]], dier: [['kokos', 44], ['kokos', 58, { phase: 0.5 }]] },
        val(90, 1.0),
        // 1. Het water in: je glijdt sneller, maar je hebt minder grip
        water({ len: 110, turn: -60, items: [84], pads: [[60, -3.9]], warn: [[2, 0, t('HET WATER IN!')]] }),
        water({ len: 60, turn: 10, slope: 0.3, pads: [[30, 3]] }),
        // 2. De krokodil gooit je omhoog
        { len: 40, c: 'red', slope: 0.06, zone: 'water', pads: [kroko(28, 0)], warn: [[2, -3, t('SPRING OP DE KROKODIL!')]] },
        { len: 100, c: 'red', slope: 0.46, zone: 'water', items: [86] },
        bocht(70, 100, { dier: [['kokos', 78]] }),
        { len: 100, turn: -15, c: 'red', slope: 0.34, dier: [['kokos', 20], ['kokos', 40, { phase: 0.3 }], ['kokos', 60, { phase: 0.6 }], ['kokos', 80, { phase: 0.15 }]], pads: [[30, -3], [70, 3]], warn: [[2, 0, t('KOKOSNOTEN!')]] },
        rand({ gap: 18 }), val(100, 1.0),
        ...railstuk('slang', 1, -45, t('TUSSEN DE PALMEN!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { b: { zone: 'water' }, a: { dier: [['kokos', 24, { d: 0 }]] } }),
        // 3. De lange waterglijbaan
        { len: 130, turn: 75, c: 'blue', slope: 0.36, goot: true, hw: 7.5, bank: 0.5, zone: 'water', pads: [[44, 5], [92, 5]], warn: [[2, 0, t('DE GROTE GLIJBAAN!')]] },
        { len: 130, turn: -85, c: 'blue', slope: 0.36, goot: true, hw: 7.5, bank: 0.5, zone: 'water', pads: [[44, -5], [92, -5]], items: [66] },
        // 4. Drie krokodillen op rij
        { len: 40, c: 'red', slope: 0.05, zone: 'water', pads: [kroko(28, 0)], warn: [[2, -3, t('DRIE KROKODILLEN!')]] },
        { len: 84, c: 'red', slope: 0.46, zone: 'water' },
        { len: 40, c: 'red', slope: 0.1, zone: 'water', pads: [kroko(14, -2.4), [14, 4]] },
        { len: 84, c: 'red', slope: 0.46, zone: 'water' },
        { len: 40, c: 'red', slope: 0.1, zone: 'water', pads: [kroko(14, 2.4), [14, -4]] },
        { len: 100, c: 'red', slope: 0.46, zone: 'water', items: [88] },
        bocht(65, 100, { dier: [['kameel', 80]] }),
        ketting(110, 'red', 0.36, 3, { turn: -30 }),
        // 5. De waterval
        grote(t('DE WATERVAL!'), { zone: 'water' }),
        val(150, 1.1, { zone: 'water' }),
        water({ len: 100, turn: 45, pads: [[24, -3], [64, 4]], items: [84], dier: [['kokos', 44]] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    fata: {
      railKl: [0x9a7aff, 0x5a2aff, 0.9, 0x3a2a5a], vBlauw: 105, super: 'bliksem', mood: 'woestijn', licht: 'nacht', night: true,
      name: t('Fata Morgana'), btn: t('Morgana'), sub: t('sommige bruggen bestaan niet'), hook: t('alleen een echte brug heeft een schaduw'),
      course: [
        start(),
        { len: 90, turn: -25, c: 'blue', items: [72], pads: [[22, -4], [22, 4]], dier: [['schorp', 50], ['schorp', 60, { phase: 0.5 }]], hoop: [[14, 13, 0, 2.7]] },
        val(90, 1.0),
        bocht(65, 100, { items: [80] }),
        // 1. De eerste keuze: twee bruggen, één is echt
        { len: 110, c: 'red', slope: 0.3, hw: 8, schijn: [[44, 40, 0, [-4, 4]]], pads: [[92, -4]], warn: [[2, 0, t('ZOEK DE SCHADUW!')]] },
        bocht(-70, 100, { items: [80] }),
        rand(), val(100, 1.0),
        // 2. De zandstorm
        { len: 120, turn: 35, c: 'red', slope: 0.34, zone: 'zandstorm', dier: [['schorp', 40], ['cactus', 58, { d: -2 }], ['cactus', 80, { d: 2.6 }]], pads: [[24, 3], [66, 3], [104, -3]], warn: [[2, 0, t('ZANDSTORM!')]] },
        { len: 140, turn: -15, c: 'red', slope: 0.3, hw: 9.5, schijn: [[54, 46, 1, [-6, 0, 6]]], pads: [[116, 0]], items: [30], warn: [[4, 0, t('DRIE BRUGGEN!')]] },
        ...railstuk('kurk', 1, 35, t('EEN RAIL VAN LICHT!')),
        { len: 50, turn: 'recht', c: 'red' },
        ...splits({}, { a: { dier: [['schorp', 24]] } }),
        kuip({ len: 130, turn: 70, slope: 0.28, pads: [[44, 5], [92, 5]] }),
        // 3. Duinen in het maanlicht
        ...duinen(4, -30, {}, [[], [{ items: [14] }]]),
        bocht(-75, 110, { items: [90] }),
        // 4. Twee keuzes na elkaar
        { len: 190, turn: 20, c: 'red', slope: 0.32, hw: 9.5, schijn: [[44, 40, 2, [-6, 0, 6]], [128, 40, 0, [-6, 0, 6]]], pads: [[100, 5], [178, -5]], warn: [[2, 0, t('KIES GOED!')]] },
        veer(), val(120, 0.88),
        bocht(60, 90, { zone: 'zandstorm' }),
        ketting(110, 'red', 0.36, 3, { turn: -25, zone: 'zandstorm' }),
        grote(t('NAAR DE STERREN!')),
        val(140, 1.05),
        { len: 130, turn: 25, c: 'red', slope: 0.32, hw: 8, schijn: [[50, 36, 1, [-4, 4]]], pads: [[106, 3]], items: [28] },
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
  };
  for (const id in P) P[id].course = recht(P[id].course);
  return P;
};
