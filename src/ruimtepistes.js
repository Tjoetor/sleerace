// De Ruimte (23 dec): zes pistes buiten de dampkring. Elke piste heeft één ding dat je navertelt:
// Marsbaan = reuzensprongen over kraters, met een marswagen op je hielen; Ringen van Saturnus = racen op de ring, dwars door ijsblokken zo groot als huizen;
// Ruimtestation = de deuren schuiven dicht en je past er nog net door; Meteorenregen = achter je verdwijnt de baan tegel na tegel;
// Ufo-ontvoering = een lichtstraal zuigt je op (groen zet je vooraan neer, paars foppert je); Zwart Gat = één spiraal naar het midden, tot het licht uitgaat.
// Op vier van de zes ligt er geen berg onder de baan (W.wereld.zweef, zweefbaan.js): daar mag een bocht dus helemaal rond gaan.
import { t } from './i18n.js';
import { val, kuip, splits, start, bocht, rand, grote, veer, einde, kort, railstuk, rij, kanonschot, recht } from './bouwstenen.js';

const rood = (g) => ({ c: 'red', ...g });
const met = (zone) => (g) => ({ ...g, zone: zone + (g.zone ? ' ' + g.zone : '') });
const bang = met('lawine');                                                      // er zit iets achter je aan
const gang = (g) => met('tunnel')({ c: 'red', slope: 0.36, hw: 6.6, ...g });      // binnen in het ruimtestation
const los = (g) => met('zweef')({ c: 'red', hw: 7.5, slope: 0.3, ...g });          // geen zwaartekracht: iedereen zweeft (ruimte.js)
const tegel = (g) => bang({ c: 'red', slope: 0.34, hw: 6, planken: true, ...g });   // tegels die achter je wegvallen
// twee deuren die dichtschuiven terwijl jij eraan komt: er blijft een gat van 4,6 m op plek d
const schuif = (o, d) => [['schuif', o, { d, kant: -1 }], ['schuif', o, { d, kant: 1 }]];

// de spiraal van het zwarte gat: `n` stukken van 120°, telkens met een kleinere straal en steiler
const spiraal = (kant, stralen, per) => stralen.map((R, i) => ({ len: Math.round(R * 2.0944 / 2) * 2, turn: kant * 120, c: i > 3 ? 'black' : 'red', slope: 0.34 + i * 0.022, hw: 7.4 - i * 0.12, bank: 0.46, ...(per[i] || {}) }));

export const ruimtePistes = () => {
  const P = {
    // -------------------------------------------------------------------------------------------
    mars: {
      railKl: [0xff8a3a, 0xc2401a, 0.6, 0xaab2bc], vBlauw: 106, super: 'raket', mood: 'ruimte', licht: 'dag', grav: 0.5, hoog: 1.6, jager: 'rover', jagerMaat: 1.7,
      name: t('Marsbaan'), btn: t('Mars'), sub: t('reuzensprongen over rode kraters'), hook: t('laat je optillen door een stofhoos'),
      course: [
        start(),
        { len: 96, turn: 25, c: 'blue', torii: [10], items: [74], pads: [[22, -4], [22, 4]], hoop: [[14, 13, 0, 2.7]], dier: [['hoos', 62, { phase: 0.3 }]], warn: [[38, 0, t('EEN STOFHOOS!')]] },
        val(80, 0.9),
        bocht(-60, 100, { items: [80] }),
        // 1. stofhozen: rij erin en je vliegt over alles heen
        rood({ len: 150, slope: 0.32, hw: 8, dier: [['hoos', 40, { phase: 0.05 }], ['rots', 74, { d: -3 }], ['rots', 80, { d: 4.8 }], ['hoos', 100, { phase: 0.55, kant: -1 }], ['rover', 6, { n: 1, d: 3.4, zwaai: 0.6 }]], pads: [[26, 3.4], [88, -3.4]], items: [136], warn: [[2, 0, t('VLIEG MEE!')]] }),
        // 2. de eerste krater
        grote(t('OVER DE KRATER!'), { gap: 40 }),
        val(150, 0.9),
        bocht(65, 110, { items: [84] }),
        // 3. de marswagen op je hielen
        rood({ len: 70, slope: 0.3, dier: [['robot', 44, { phase: 0.2 }]], warn: [[2, 0, t('WAT ROMMELT DAAR?')]], pads: [[24, 0]] }),
        bang(rood({ len: 120, turn: -20, slope: 0.36, dier: [['rots', 46, { d: 3 }], ['rots', 70, { d: -2.6 }], ['rots', 96, { d: 2.4 }]], pads: [[30, -3.4], [84, 3.4]], items: [112] })),
        bang(kuip({ len: 120, turn: -50, slope: 0.28, pads: [[40, -5], [90, -5]] })),
        bang(rand({ gap: 20 })), bang(val(120, 0.95)),
        ...railstuk('toren', 1, 45, t('DE RAKETBAAN!'), { zone: 'lawine' }).map(met('lawine')).map((g) => ({ ...g, zone: 'lawine' })),
        rood({ len: 60, turn: 'recht' }),
        ...splits({}, { a: { dier: [['hoos', 24, { phase: 0.6 }]] }, c: { pads: [[30, 3]] } }),
        // 4. racen tegen de marswagens
        rood({ len: 140, turn: 30, slope: 0.34, hw: 8.5, dier: [['rover', 4, { n: 2, zwaai: 2.4 }], ['hoos', 110, { phase: 0.4 }]], pads: [[30, -4], [84, 4]], items: [126], warn: [[2, 0, t('RACE DE MARSWAGENS!')]] }),
        bocht(-70, 110),
        veer(), val(130, 0.8),
        rood({ len: 90, turn: 40, slope: 0.3, dier: [['hoos', 50, { phase: 0.8 }]], pads: [[24, 3.4]], items: [72] }),
        // 5. de grootste krater
        grote(t('DE REUZENKRATER!'), { gap: 56 }),
        val(170, 0.92),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    saturn: {
      railKl: [0x8adfff, 0x2a8ad0, 0.9, 0x8f86b8], vBlauw: 106, super: 'ijs', mood: 'ruimte', licht: 'nacht',
      name: t('Ringen van Saturnus'), btn: t('Saturnus'), sub: t('ijsblokken zo groot als huizen'), hook: t('knal met een boost door het ijs'),
      course: [
        start(),
        { len: 96, turn: 25, c: 'blue', torii: [10], items: [74], pads: [[22, -4], [22, 4]], hoop: [[14, 13, 0, 2.7]], dier: [['satelliet', 60, { phase: 0.3 }]] },
        val(90, 0.95),
        bocht(-60, 110, { items: [88] }),
        // 1. de ijsblokken
        rood({ len: 160, turn: 20, slope: 0.32, hw: 9, dier: [['ijsblok', 46, { phase: 0.12, d0: -3.4 }], ['ijsblok', 94, { phase: 0.5, d0: 3.4 }], ['ijsblok', 140, { phase: 0.86, d0: -3.4 }]], pads: [[26, 3.6], [74, -3.6], [120, 3.6]], items: [152], warn: [[2, 0, t('IJSBLOKKEN!')]] }),
        // 2. dwars door een ijsblok, en over de kloof in de ring
        rood({ len: 40, warn: [[4, 0, t('DWARS ERDOOR!')]], pads: [[26, 0]] }),
        { len: 96, turn: 15, c: 'black', slope: 0.5, hw: 6.4, zone: 'tunnel', cave: true, bank: 0.3, pads: [[60, 3]] },
        rood({ len: 40, slope: 0.3 }),
        grote(t('DE KLOOF VAN CASSINI!'), { gap: 26 }),
        val(140, 1.0),
        bocht(60, 110, { dier: [['satelliet', 90, { phase: 0.7, kant: -1 }]] }),
        // 3. een rondje om de ring
        ...railstuk('lus', -1, -30, t('RONDJE OM DE RING!')),
        rood({ len: 60, turn: 'recht' }),
        ...splits({}, { a: { dier: [['satelliet', 24, { phase: 0.1 }]] }, c: { dier: [['ijsblok', 28, { phase: 0.3, d0: 3 }]] } }),
        // 4. van plaat naar plaat
        rood({ len: 36, warn: [[2, 0, t('VAN PLAAT NAAR PLAAT!')]], pads: [[20, 0]] }),
        rood({ len: 150, slope: 0.4, hw: 8, zee: 'lucht', vlot: [[0, 40, 0, 4.4, 'plaat'], [36, 44, -3.4, 3, 'plaat'], [66, 44, 3.2, 3, 'plaat'], [100, 50, 0, 3.8, 'plaat']], pads: [[20, 0], [56, -3.4], [86, 3.2]] }),
        rood({ len: 50, slope: 0.4, items: [34] }),
        bocht(-65, 110),
        // 5. satellieten en astronauten
        rood({ len: 140, turn: 30, slope: 0.34, hw: 8, dier: [['satelliet', 40, { phase: 0.2 }], ['astro', 64, { d: -3.4 }], ['satelliet', 84, { phase: 0.65, kant: -1 }], ['astro', 108, { d: 3.4 }], ['astro', 126, { d: 0 }]], pads: [[24, 3.4], [96, -3.4]], warn: [[2, 0, t('RED DE ASTRONAUTEN!')]] }),
        veer(), val(150, 0.9),
        bocht(70, 100, { items: [84] }),
        rood({ len: 120, turn: -35, slope: 0.34, hw: 9.5, dier: [['ijsblok', 44, { phase: 0.3, d0: 3.8 }], ['ijsblok', 96, { phase: 0.75, d0: -3.8 }]], pads: [[22, -3.6], [72, 3.6]] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    station: {
      railKl: [0x4affc8, 0x0a8a78, 0.9, 0x9aa6b8], vBlauw: 108, super: 'bliksem', mood: 'ruimte', licht: 'nacht',
      name: t('Ruimtestation'), btn: t('Station'), sub: t('deuren, lasers en robots'), hook: t('rij erdoor voor de deur dicht is'),
      course: [
        start(),
        { len: 90, turn: -20, c: 'blue', torii: [10], items: [72], pads: [[22, -4], [22, 4]], hoop: [[14, 13, 0, 2.7]] },
        val(80, 0.95),
        rood({ len: 50, slope: 0.3, warn: [[4, 0, t('HET STATION IN!')]], pads: [[30, 0]] }),
        // 1. de deuren gaan dicht
        gang({ len: 130, turn: 20, dier: [...schuif(46, -3), ['sluis', 104, {}]], pads: [[26, -3], [80, 3]], items: [122] }),
        gang({ len: 120, turn: -50, bank: 0.42, dier: [['robot', 40, { phase: 0.1 }], ...schuif(92, 3)], pads: [[62, -3.6]] }),
        gang({ len: 130, slope: 0.4, dier: [['laser', 34, { d: -3.2, phase: 0 }], ['laser', 60, { d: 3.2, phase: 0.5 }], ['laser', 86, { d: -3.2, phase: 0.25 }], ['sluis', 118, {}]], pads: [[22, 2.8], [72, -2.8]] }),
        // 2. de luchtsluis schiet je naar buiten
        ...kanonschot(t('DE LUCHTSLUIS!'), 170, [[0.3, -3], [0.46, 0], [0.62, 3], [0.78, 0]], { dier: [['ballon', 52, { d: -3 }], ['ballon', 78, { d: 0 }], ['ballon', 106, { d: 3 }], ['ballon', 132, { d: 0 }]] }, { pads: [[50, 0]] }),
        bocht(60, 100, { items: [80] }),
        ...railstuk('slang', 1, -30, t('OVER DE ZONNEPANELEN!')),
        rood({ len: 60, turn: 'recht' }),
        ...splits({}, { a: { dier: [['satelliet', 24, { phase: 0.2 }]] }, c: { dier: [['robot', 24, { phase: 0.5 }]] } }),
        // 3. gewichtloos
        rood({ len: 50, slope: 0.3, warn: [[4, 0, t('GEWICHTLOOS!')]], pads: [[30, 0]] }),
        gang(los({ len: 150, turn: 25, hw: 8, slope: 0.36, dier: [['zuurstof', 30, { d: -3.4 }], ['zwerf', 44, { d: 2.6 }], ['zuurstof', 58, { d: 0 }], ['zwerf', 72, { d: -3 }], ['zuurstof', 86, { d: 3.4 }], ['zwerf', 100, { d: 0.4 }], ['zuurstof', 114, { d: -2.4 }], ['zwerf', 128, { d: 3.4 }]] })),
        gang({ len: 60, slope: 0.4, pads: [[30, 0]], items: [44] }),
        // 4. alles tegelijk
        gang({ len: 160, turn: -45, slope: 0.4, bank: 0.3, dier: [...schuif(40, 3), ['laser', 70, { d: -3, phase: 0.1 }], ['laser', 70, { d: 3, phase: 0.6 }], ['robot', 100, { phase: 0.4 }], ['sluis', 140, {}]], pads: [[22, 3], [84, -3.4]] }),
        rood({ len: 40, slope: 0.3 }),
        grote(t('SPRING VAN HET STATION!'), { gap: 28 }),
        val(150, 1.0),
        bocht(50, 100, { items: [80] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    regen: {
      railKl: [0xff6ad0, 0x8a2ae0, 1.0, 0x6a62a0], vBlauw: 110, super: 'vuur', mood: 'ruimte', licht: 'nacht', jager: 'tegels',
      name: t('Meteorenregen'), btn: t('Meteoren'), sub: t('achter je verdwijnt de baan'), hook: t('rij sneller dan de baan valt'),
      course: [
        start(),
        { len: 96, turn: -25, c: 'blue', torii: [10], items: [74], pads: [[22, -4], [22, 4]], hoop: [[14, 13, 0, 2.7]], dier: [['inslag', 64, {}]], warn: [[34, 0, t('EEN METEOOR!')]] },
        val(90, 1.0),
        bocht(60, 100, { items: [80] }),
        // 1. gaten in de baan
        rood({ len: 140, slope: 0.32, hw: 8, dier: [['put', 44, { d: -3.6 }], ['put', 78, { d: 3.4 }], ['inslag', 104, { d: 1 }], ['put', 126, { d: 3 }]], pads: [[30, 3.4], [66, -3.4], [112, -4]], items: [136], warn: [[2, 0, t('GATEN IN DE BAAN!')]] }),
        bocht(-70, 110),
        // 2. de baan verdwijnt achter je
        rood({ len: 40, slope: 0.3, warn: [[4, 0, t('NIET OMKIJKEN!')]], pads: [[26, 0]] }),
        tegel({ len: 130, turn: 25, pads: [[30, -3], [84, 3]], dier: [['put', 58, { d: 3 }], ['put', 112, { d: -3 }]] }),
        tegel({ len: 120, turn: 40, bank: 0.36, pads: [[60, 3]], items: [104] }),
        bang(grote(t('SPRING!'), { gap: 22 })), bang(val(120, 1.0)),
        ...railstuk('kurk', 1, -40, t('DOOR DE METEOREN!')),
        rood({ len: 60, turn: 'recht' }),
        ...splits({}, { a: { dier: [['inslag', 28, { d: 2 }]] }, c: { dier: [['put', 24, { d: 3 }]] } }),
        // 3. het regent
        rood({ len: 170, turn: 30, slope: 0.34, hw: 8.5, dier: [['inslag', 40, {}], ['inslag', 74, { d: 2.4 }], ['put', 96, { d: -3.4 }], ['inslag', 122, { d: -2.4 }], ['inslag', 150, {}]], pads: [[24, -3.6], [60, 3.6], [108, 3.6]], items: [160], warn: [[2, 0, t('HET REGENT METEOREN!')]] }),
        veer(), val(130, 0.95),
        // 4. nog sneller: smalle tegels
        bocht(-55, 100),
        rood({ len: 30, slope: 0.3, pads: [[16, 0]] }),
        tegel({ len: 150, turn: 35, slope: 0.38, hw: 5.4, pads: [[30, 2.6], [78, -2.6], [126, 2.6]], dier: [['put', 56, { d: 2.9 }], ['put', 104, { d: -2.9 }]] }),
        bang(grote(t('DE LAATSTE TEGEL!'), { gap: 26 })),
        val(140, 1.0),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    ontvoer: {
      railKl: [0x8dff5a, 0x2ac23a, 1.1, 0x7a8a9a], vBlauw: 106, super: 'vleugels', mood: 'ruimte', licht: 'nacht', decor: 'ontvoer',
      name: t('Ufo-ontvoering'), btn: t('Ufo'), sub: t("ufo's boven de maïs"), hook: t('groen is vooruit, paars is foppen'),
      course: [
        start(),
        { len: 96, turn: 25, c: 'blue', torii: [10], items: [74], pads: [[22, -4], [22, 4]], hoop: [[14, 13, 0, 2.7]], dier: [['zweefkoe', 62, { phase: 0.2 }]], warn: [[36, 0, t('VLIEGENDE KOEIEN?')]] },
        val(80, 0.95),
        bocht(-55, 100, { items: [80] }),
        // 1. de eerste straal: groen of paars
        rood({ len: 60, slope: 0.3, hw: 8, warn: [[2, 0, t('KIES DE GROENE STRAAL!')]], pads: [[30, 0]] }),
        rood({ len: 190, slope: 0.36, hw: 8, rails: straal(6, 0.0), dier: [['zweefkoe', 70, { phase: 0.1 }], ['koe', 104, { phase: 0.4 }], ['zweefkoe', 140, { phase: 0.6 }]], pads: [[60, 0], [120, 3.4]] }),
        rood({ len: 40, slope: 0.36 }),
        bocht(60, 110, { items: [88] }),
        // 2. door de graancirkels
        rood({ len: 130, turn: 15, slope: 0.32, hw: 7, zone: 'mais', dier: [...rij('mais', 8, 44, 2.6, -3.6), ...rij('mais', 8, 44, 2.6, 3.6), ['ufolicht', 62, { phase: 0.2 }], ...rij('mais', 82, 122, 2.6, -1), ...rij('mais', 82, 122, 2.6, 5)], pads: [[26, 0], [100, -4.6]], warn: [[2, 0, t('EEN GRAANCIRKEL!')]] }),
        rand({ gap: 14 }), val(110, 1.0),
        rood({ len: 120, turn: -45, slope: 0.32, hw: 8, dier: [['ufolicht', 36, { phase: 0.6 }], ['zweefkoe', 60, { phase: 0.5 }], ['ufolicht', 88, { phase: 0.1 }]], pads: [[22, -3.6], [74, 3.6]], items: [108], warn: [[2, 0, t('ZE ZOEKEN JOU!')]] }),
        ...railstuk('golf', -1, 0, t('SPRING OP DE UFOBAAN!')),
        rood({ len: 60, turn: 'recht' }),
        ...splits({}, { a: { dier: [['zweefkoe', 24, { phase: 0.3 }]] }, c: { dier: [['ufolicht', 26, { phase: 0.4 }]] } }),
        // 3. de tweede straal
        rood({ len: 50, slope: 0.3, hw: 8, warn: [[2, 0, t('NOG EEN STRAAL!')]], pads: [[26, 0]] }),
        rood({ len: 190, slope: 0.38, hw: 8, rails: straal(6, 0.5), dier: [['koe', 70, { phase: 0.2 }], ['zweefkoe', 100, { phase: 0.8 }], ['zweefkoe', 138, { phase: 0.3 }]], pads: [[52, -3.4], [110, 3.4], [160, 0]] }),
        rood({ len: 40, slope: 0.36 }),
        bocht(65, 110),
        // 4. de hele vloot
        rood({ len: 150, turn: -30, slope: 0.34, hw: 8.5, dier: [['ufolicht', 34, { phase: 0 }], ['ufolicht', 70, { phase: 0.35 }], ['zweefkoe', 90, { phase: 0.2 }], ['ufolicht', 112, { phase: 0.7 }]], pads: [[22, 3.6], [58, -3.6], [130, 0]], items: [140], warn: [[2, 0, t('DE HELE VLOOT!')]] }),
        veer(), val(130, 0.95),
        bocht(-35, 90),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // -------------------------------------------------------------------------------------------
    gat: {
      railKl: [0xffb84a, 0xff5a1a, 1.1, 0x6a5a90], vBlauw: 110, super: 'raket', mood: 'ruimte', licht: 'nacht',
      name: t('Zwart Gat'), btn: t('Zwart Gat'), sub: t('één spiraal, tot het licht uitgaat'), hook: t('stuur weg van het zwarte gat'),
      course: [
        start(),
        { len: 96, turn: 25, c: 'blue', torii: [10], items: [74], pads: [[22, -4], [22, 4]], hoop: [[14, 13, 0, 2.7]], dier: [['puin', 50, { phase: 0.2, n: 5 }]] },
        val(90, 1.0),
        bocht(-60, 110, { items: [88] }),
        rood({ len: 130, turn: 20, slope: 0.34, hw: 8, dier: [['puin', 20, { phase: 0.5 }], ['astro', 60, { d: 3.4 }], ['satelliet', 92, { phase: 0.4 }]], pads: [[26, 3.4], [74, -3.4]], items: [118], warn: [[2, 0, t('ALLES WORDT OPGEZOGEN!')]] }),
        ...railstuk('toren', -1, 15, t('HOGER!')),
        rood({ len: 60, turn: 'recht' }),
        ...splits({}, { a: { dier: [['puin', 6, { n: 5 }]] }, c: { pads: [[30, 3]] } }),
        rood({ len: 40, slope: 0.3, warn: [[4, 0, t('DE SPIRAAL!')]], pads: [[26, 0]] }),
        grote(t('ERIN!'), { gap: 24 }),
        val(110, 0.95),
        // negen stukken van 120°: drie keer rond, telkens dichter en sneller
        ...spiraal(1, [98, 92, 86, 78, 70, 62, 55, 48, 42], [
          { zuig: 2.2, dier: [['puin', 40, { n: 6 }]], pads: [[60, 3.6], [140, -3.4]] },
          { zuig: 2.6, dier: [['puin', 90, { phase: 0.5, n: 6 }]], pads: [[50, 4], [130, 4]], items: [170] },
          { zuig: 3.0, cliff: 'R', pads: [[44, 3.4], [110, 3.4]], warn: [[6, 0, t('PAS OP DE RAND!')]] },
          { zuig: 3.0, dier: [['puin', 30, { phase: 0.2, n: 6 }]], pads: [[60, -3], [130, 4]] },
          { zuig: 3.4, pads: [[40, 4], [100, 4]], items: [128] },
          { zuig: 3.6, cliff: 'R', dier: [['puin', 20, { phase: 0.7, n: 5 }]], pads: [[50, 3], [104, 3]] },
          { zuig: 3.8, pads: [[30, 4], [80, 4]] },
          { zuig: 4.0, zone: 'duister', pads: [[30, 3], [70, 3]] },
          { zuig: 4.0, zone: 'duister', pads: [[24, 0], [58, 0]] },
        ]),
        rood({ len: 60, slope: 0.3, pads: [[20, 0]] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
  };
  for (const id in P) P[id].course = recht(P[id].course);
  return P;
};
// twee lichtstralen naast elkaar: de ene is groen (ver vooruit), de andere paars (gefopt). Ze wisselen om de zoveel tijd van kleur (sim.js, ruimte.js)
function straal(o, fase) {
  const pad = (k) => [[k * 3.4, 0, 0], [k * 3, 7, 0], [k * 1, 12, 0], [-k * 4, 14, 0], [k * 5, 13, 0], [-k * 2, 11, 0], [0, 5, 0], [0, 2.4, 0]];
  return [-1, 1].map((k) => [o, 176, pad(k), { soort: 'ufo', greep: 2.1, wisselt: [5, fase + (k > 0 ? 0.5 : 0)] }]);
}
