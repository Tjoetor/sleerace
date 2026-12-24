// Van 60 naar 100 pistes, ronde 3, eerste helft (24 dec). Wat je van elke piste navertelt:
// Sneeuwkasteel = ram de poort van het sneeuwfort open; Paardenren = over de heggen, samen met de paarden; Reuzenkeuken = het broodrooster schiet je eruit, en je eindigt in de taart;
// IJspaleis = door de balzaal, langs de trapleuning en dan door het raam; Bazaar = van zeil naar zeil, en een tapijt dat voor je uit rolt.
// De regels van het nieuwe staan in kick10.js, wie er loopt in soorten10.js, de werelden in wereld-fort.js, wereld-paard.js, wereld-keuken.js, wereld-ijspal.js en wereld-bazaar.js.
import { t } from './i18n.js';
import { val, kuip, ketting, splits, start, bocht, rand, grote, veer, einde, kort, railstuk, recht, kanonschot, spring } from './bouwstenen.js';
import { rood, bang, ijs, zee, pijp, driehoek, dwars } from './ronde1.js';

// springen: een rij heggen, elk met zijn springplank 12 m ervoor. l = per heg [zijwaarts van de plank, soort]; om = afstand tussen de heggen, van = de eerste
export const heggen = (tekst, l, { om = 54, van = 44, na = 34, pads = [], ...x } = {}) => rood({
  len: Math.ceil((van + (l.length - 1) * om + na) / 2) * 2, slope: 0.3, hw: 8, heg: l.map(([, soort], i) => [van + i * om, soort]), pads: [...l.map(([d, , w = 2.8], i) => [van + i * om - 12, d, w, 'sprong']), ...pads], warn: [[2, 0, tekst]], ...x });
// van zeil naar zeil: lage trampolines vlak na elkaar, je hoeft de grond niet te raken. ds = zijwaarts per zeil
const zeilen = (tekst, ds, x = {}, om = 46) => rood({ len: 44 + ds.length * om, slope: 0.34, hw: 8, pads: ds.map((d, i) => [34 + i * om, d, 2.4, 'veer', 'zeil']), warn: [[2, 0, tekst]], ...x });

export const ronde3 = () => {
  const P = {
    // =========================================================================================== Sneeuwberg
    fort: {
      railKl: [0x8a5a30, 0x3a2210, 0.15, 0xff5a4a], vBlauw: 105, super: 'raket', mood: 'fort', licht: 'dag', jager: 'reuzebal',
      name: t('Sneeuwkasteel'), btn: t('Fort'), sub: t('een sneeuwballengevecht zonder einde'), hook: t('ram de poort open'),
      course: [
        start(),
        { len: 84, turn: 14, c: 'blue', torii: [10], items: [66], pads: [[22, -4], [22, 4]], dier: [...dwars('soldaat', 42, [-5.2, -2.8, 2.8, 5.2]), ...dwars('soldaat', 56, [-1.3, 1.3])] },
        // 1. De poort: raak de plaat en je knalt erdoor
        rood({ len: 80, slope: 0.36, hw: 7.5, pads: [[30, 0, 3.4]], poort: [[56, 'sneeuw']], warn: [[2, 0, t('RAM DE POORT!')]] }),
        rood({ len: 116, turn: -34, slope: 0.28, hw: 9, dier: [...driehoek('soldaat', 34, 0, 4, 1.7), ['worp', 58, { phase: 0.1 }], ['worp', 72, { phase: 0.55, kant: -1 }], ['choco', 84, { d: 3 }]], pads: [[18, 0], [64, -4.4]], items: [102], warn: [[2, 0, t('SNEEUWBALLEN!')]] }),
        // 2. De glijbaan van de toren
        rand(), val(80, 0.98),
        kuip({ len: 120, turn: -56, slope: 0.44, pads: [[40, -5], [86, -5]], warn: [[2, 0, t('DE GLIJBAAN!')]] }),
        kuip({ len: 130, turn: 96, slope: 0.42, pads: [[44, 5], [94, 5]], items: [116] }),
        rood({ len: 150, turn: -30, slope: 0.33, hw: 8, dier: [['worp', 26, { phase: 0.2 }], ['worp', 40, { phase: 0.7, kant: -1 }], ['rolbal', 20, { n: 2, d: 2, phase: 0.3 }], ['worp', 78, { phase: 0.45 }], ['sleetje', 96, { phase: 0.2 }], ['worp', 112, { phase: 0.9, kant: -1 }], ['choco', 126, { d: -2.6 }]], pads: [[32, -4], [88, 4], [136, -2.6]], items: [142], warn: [[2, 0, t('BUKKEN!')]] }),
        ...railstuk('toren', 1, 10, t('ROND DE TOREN!')),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6]] }, c: { dier: dwars('soldaat', 24, [-3, -1.2, 1.2, 3]) } }),
        // 3. De geheime gang onder de muur
        rood({ len: 30, slope: 0.32, pads: [[14, 0]], warn: [[2, 0, t('DE GEHEIME GANG!')]] }),
        pijp({ len: 140, turn: -52, dier: [...dwars('soldaat', 30, [-3.4, -1.6]), ...dwars('soldaat', 58, [1.6, 3.4]), ['choco', 76, { d: -2.4 }], ...dwars('soldaat', 96, [-0.9, 0.9]), ['choco', 118, { d: 2.4 }]], pads: [[44, 2.4], [84, -2.4]], items: [128] }),
        // 4. Bovenaan duwen ze hem los
        bang(rood({ len: 44, slope: 0.34, pads: [[22, 0]] })), bang(rand()), bang(val(110, 1.02)),
        bang(rood({ len: 130, turn: 50, slope: 0.35, hw: 8, bank: 0.2, dier: [['worp', 24, { phase: 0.3 }], ...dwars('soldaat', 46, [2, 4.2]), ['worp', 60, { phase: 0.8, kant: -1 }]], pads: [[30, -4], [78, 0, 3.4]], poort: [[104, 'sneeuw']], items: [122] })),
        bang(kuip({ len: 130, turn: -70, slope: 0.32, pads: [[44, -5], [94, -5]] })),
        bang(ketting(110, 'red', 0.38, 3, { turn: 20 })),
        // 5. Over de muur, en recht door het hele leger
        veer({ warn: [[2, 0, t('OVER DE MUUR!')]] }), val(120, 0.88),
        bocht(58, 100, { items: [80] }),
        rood({ len: 130, turn: 'recht', slope: 0.33, hw: 8.5, dier: [...driehoek('soldaat', 52, -2.6, 4, 1.6), ...driehoek('soldaat', 84, 2.6, 4, 1.6)], pads: [[30, -2.4], [70, 2.4]], items: [116], warn: [[2, 0, t('HET HELE LEGER!')]] }),
        grote(t('VAN DE HOOGSTE TOREN!'), { gap: 20 }), val(150, 1.06),
        rood({ len: 100, hw: 8, slope: 0.34, pads: [[34, 0, 3.4]], poort: [[62, 'sneeuw']], dier: [['choco', 18, { d: 0 }], ['choco', 82, { d: 0 }]] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Boerenberg
    paard: {
      railKl: [0xf4f0e6, 0x2a7a3a, 0.15, 0xffc928], vBlauw: 106, super: 'vleugels', mood: 'paard', licht: 'dag', jager: 'ren',
      name: t('Paardenren'), btn: t('Paarden'), sub: t('jij, je slee en twintig renpaarden'), hook: t('spring over alle heggen'),
      course: [
        start(),
        { len: 76, turn: -12, c: 'blue', torii: [10], items: [60], pads: [[22, -4], [22, 4]], dier: [['jockey', 44, { phase: 0.2 }]] },
        // 1. Drie heggen om het te leren, recht voor je
        heggen(t('SPRING!'), [[0, 'heg', 3.4], [0, 'balk', 3.4], [0, 'heg', 3.4]], { turn: 10 }),
        rand(), val(90, 0.98),
        bocht(-62, 100, { items: [80] }),
        // 2. Het parcours: ze springen met je mee
        heggen(t('SAMEN MET DE PAARDEN!'), [[-3], [3, 'balk'], [-2.4, 'muur'], [2.6, 'water']], { turn: 24, hw: 8.5, dier: [['renpaard', 6, { n: 1, len: 222, d: -6.6, zwaai: 0.3, hop: [38, 92, 146, 200] }], ['renpaard', 6, { n: 1, len: 222, d: 6.6, zwaai: 0.3, phase: 0.45, hop: [38, 92, 146, 200] }]] }),
        kuip({ len: 130, turn: 66, slope: 0.3, pads: [[44, 5], [94, 5]], items: [112] }),
        // 3. Dressuur: witte paarden met hoge benen
        rood({ len: 150, turn: -50, slope: 0.32, hw: 8.5, bank: 0.2, dier: [['dressuur', 44, { phase: 0.1 }], ['veulen', 68, { phase: 0.3 }], ['dressuur', 98, { phase: 0.55, kant: -1 }], ['hoefijzer', 124, { d: 2.6 }]], pads: [[24, -4.4], [72, 4.4], [128, -3]], items: [138], warn: [[2, 0, t('DRESSUUR!')]] }),
        ...railstuk('golf', -1, 16, t('OVER DE STALLEN!')),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6, 'modder']] }, c: { dier: [['veulen', 22, { phase: 0.4 }]] } }),
        // 4. Door de stal
        rood({ len: 30, slope: 0.32, pads: [[14, 0]], warn: [[2, 0, t('DOOR DE STAL!')]] }),
        pijp({ len: 136, turn: 58, dier: [['hooi', 28, { d: -2.4 }], ['bus', 50, { d: 2 }], ['bus', 50, { d: 3 }], ['jockey', 66, { phase: 0.1 }], ['hooi', 90, { d: 2.4 }], ['hoefijzer', 112, { d: -1.8 }]], pads: [[42, 2.4], [80, -2.4]], items: [124] }),
        rood({ len: 130, turn: -64, slope: 0.33, hw: 8, bank: 0.35, dier: [['veulen', 34, { phase: 0.1 }], ['hoefijzer', 58, { d: -3.4 }], ['veulen', 74, { phase: 0.6 }], ['hoefijzer', 104, { d: 1 }]], pads: [[44, -3.9], [92, -3.9]], items: [118] }),
        // 5. De startboxen springen open
        bang(rood({ len: 50, slope: 0.34, pads: [[24, 0]] })), bang(rand()), bang(val(110, 1.02)),
        bang(heggen(t('ZE HALEN JE IN!'), [[0], [-3, 'balk'], [3], [0, 'muur']], { turn: 28, om: 58, van: 50 })),
        bang(kuip({ len: 130, turn: -76, slope: 0.3, pads: [[44, -5], [94, -5]] })),
        bang(ketting(110, 'red', 0.38, 3, { turn: 24 })),
        // 6. De laatste rechte lijn
        grote(t('DE WATERSPRONG!'), { gap: 24 }), val(150, 1.06),
        heggen(t('DE LAATSTE HEG!'), [[0, 'goud', 3.4]], { turn: 'recht', van: 60, na: 60, dier: [['hoefijzer', 90, { d: -2.4 }], ['hoefijzer', 100, { d: 0 }], ['hoefijzer', 110, { d: 2.4 }]] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Toverberg
    keuken: {
      railKl: [0xffd87a, 0xe0962a, 0.25, 0xff4a3a], vBlauw: 105, super: 'vuur', mood: 'keuken', licht: 'dag',
      name: t('Reuzenkeuken'), btn: t('Keuken'), sub: t('jij bent zo klein als een suikerklontje'), hook: t('het broodrooster schiet je eruit'),
      course: [
        start(),
        { len: 78, turn: -12, c: 'blue', torii: [10], items: [60], pads: [[22, -4], [22, 4]], dier: [['koekje', 44, { phase: 0.1 }]] },
        // 1. Van de bovenste plank op het aanrecht
        rand({ warn: [[2, 0, t('VAN DE PLANK!')]] }), val(100, 1.04),
        rood({ len: 150, turn: 54, slope: 0.32, hw: 8.5, bank: 0.2, dier: [['keukenei', 14, { n: 3 }], ['peper', 46, { d: 3.2 }], ['spiegelei', 74, { d: -2.6 }], ['peper', 108, { d: -3 }], ['koekje', 126, { phase: 0.5 }]], pads: [[30, 0], [88, 4.4]], items: [138], warn: [[2, 0, t('DE EIEREN ROLLEN!')]] }),
        // 2. De kraan lekt, de gootsteen draait, en je gaat mee
        rood({ len: 90, turn: -20, slope: 0.3, hw: 8.5, dier: [['druppel', 30, { phase: 0.1 }], ['druppel', 46, { phase: 0.6 }], ['druppel', 62, { phase: 0.3 }]], pads: [[20, -3], [76, 0]], warn: [[2, 0, t('DE GOOTSTEEN!')]] }),
        kuip({ len: 330, turn: 360, slope: 0.3, hw: 8.5, pads: [[60, 5.6], [140, 5.6], [220, 5.6], [300, 5.6]], items: [180], dier: [['bes', 100, { d: 5 }], ['bes', 188, { d: 2 }], ['bes', 262, { d: 5 }]] }),
        pijp({ len: 130, turn: -58, slope: 0.46, dier: [['bes', 40, { d: 0 }], ['spiegelei', 72, { d: 2.4 }], ['bes', 104, { d: -2.2 }]], pads: [[26, 0], [58, -2.6], [92, 2.6]] }),
        { len: 30, c: 'red' },
        // 3. TING
        ...kanonschot(t('HET BROODROOSTER!'), 190, [[0.24, 0], [0.38, -2.8], [0.52, 0], [0.66, 2.8], [0.82, 0]], { lift: 132, slope: 0.46, schiet: 'rooster', vang: 'bes' }),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6]] }, c: { dier: [['koekje', 22, { phase: 0.3 }]] } }),
        // 4. Van pan naar pan
        ...spring('pan', [[-2.6], [2.6], [0, 2.4]], t('VAN PAN NAAR PAN!')), val(120, 0.84),
        rood({ len: 160, turn: -56, slope: 0.33, hw: 8.5, bank: 0.25, dier: [['garde', 36, { phase: 0.1 }], ['spiegelei', 60, { d: 3 }], ['deegrol', 88, { phase: 0.4 }], ['peper', 112, { d: -3.4 }], ['garde', 132, { phase: 0.6 }]], pads: [[48, -4.4], [76, 4.4], [146, -4]], items: [152], warn: [[2, 0, t('DE KLOPPER!')]] }),
        ...railstuk('kurk', 1, 10, t('DE SPAGHETTI!')),
        bocht(64, 110, { items: [84], pads: [[30, 3]], dier: [['koekje', 50, { phase: 0.7 }], ['bes', 66, { d: 1.5 }], ['bes', 104, { d: -1.5 }]] }),
        ketting(110, 'red', 0.38, 3, { turn: 'recht', dier: [['bes', 38, { d: 2 }], ['bes', 74, { d: -2 }]] }),
        // 5. Recht in de slagroomtaart
        grote(t('IN DE TAART!'), { gap: 22 }), val(150, 1.06),
        rood({ len: 130, hw: 8, slope: 0.32, pads: [[26, 0], [104, 0]], dier: [['bes', 40, { d: -2.4 }], ['bes', 50, { d: 0 }], ['bes', 60, { d: 2.4 }]], poort: [[84, 'taart']] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== IJsberg
    ijspal: {
      railKl: [0xffe6a8, 0xb8862a, 0.3, 0x7ad8ff], vBlauw: 105, super: 'ijs', mood: 'ijspal', licht: 'avond', jager: 'vorst',
      name: t('IJspaleis'), btn: t('Paleis'), sub: t('er is bal vannacht'), hook: t('glij door de balzaal'),
      course: [
        start(),
        { len: 72, turn: 10, c: 'blue', torii: [10], items: [56], pads: [[22, -4], [22, 4]], dier: [['butler', 42, { phase: 0.1 }]] },
        // 1. De grote trap af, recht het bal in
        rood({ len: 104, slope: 0.42, hw: 8, trap: true, dier: [['muiltje', 44, { d: -3 }], ['muiltje', 66, { d: 3 }]], items: [92], warn: [[2, 0, t('DE TRAP AF!')]] }),
        ijs({ len: 196, turn: -16, slope: 0.26, hw: 9.5, dier: [['dansers', 34, { d: -3.4, phase: 0 }], ['dansers', 58, { d: 3.6, phase: 0.4, kant: -1 }], ['dansers', 84, { d: 0, phase: 0.7 }], ['butler', 104, { phase: 0.3 }], ['dansers', 124, { d: -4, phase: 0.2, kant: -1 }], ['dansers', 124, { d: 4, phase: 0.6 }], ['dansers', 158, { d: 0, phase: 0.1, wijd: 3.4 }]], pads: [[46, 0], [104, -5], [140, 0], [182, 0]], items: [172], warn: [[2, 0, t('MAG IK DEZE DANS?')]] }),
        rand(), val(100, 1.0),
        // 2. Tussen de standbeelden
        pijp({ len: 150, turn: -52, zone: 'ijs', dier: [...dwars('ijsbeeld', 32, [-3, 3]), ['muiltje', 32, { d: 0 }], ['ijsbeeld', 60, { d: -0.6 }], ...dwars('ijsbeeld', 88, [-3.4, 1.2]), ['muiltje', 104, { d: 3 }], ['ijsbeeld', 122, { d: 1.6 }]], pads: [[46, 0], [74, 3], [108, -3]], items: [138] }),
        kuip({ len: 130, turn: 88, slope: 0.34, pads: [[44, 5], [94, 5]] }),
        // 3. De kroonluchters zwaaien
        rood({ len: 150, turn: -38, slope: 0.33, hw: 8, dier: [['luster', 38, { phase: 0 }], ['muiltje', 56, { d: -3 }], ['luster', 78, { phase: 0.45 }], ['butler', 98, { phase: 0.6 }], ['luster', 120, { phase: 0.2 }]], pads: [[56, 3.6], [98, -3.6], [134, 0]], items: [142], warn: [[2, 0, t('KROONLUCHTERS!')]] }),
        ...railstuk('slang', -1, 12, t('OVER DE TRAPLEUNING!')),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6]] }, c: { dier: [['butler', 22, { phase: 0.2 }]] } }),
        // 4. Het paleis vriest dicht
        bang(rood({ len: 44, slope: 0.34, pads: [[22, 0]] })), bang(rand()), bang(val(110, 1.02)),
        bang(ijs({ len: 140, turn: 40, slope: 0.32, hw: 8.5, dier: [['dansers', 34, { d: -3, phase: 0.2 }], ['ijsbeeld', 62, { d: 3 }], ['ijsbeeld', 62, { d: -4 }], ['dansers', 96, { d: 2.6, phase: 0.6, kant: -1 }]], pads: [[22, 3], [62, -0.6], [118, 0]], items: [130] })),
        bang(kuip({ len: 130, turn: -80, slope: 0.32, pads: [[44, -5], [94, -5]] })),
        bang(rood({ len: 130, turn: 50, slope: 0.35, hw: 8, bank: 0.3, dier: [['luster', 40, { phase: 0.3 }], ['ijsbeeld', 72, { d: -3 }], ['luster', 100, { phase: 0.8 }]], pads: [[28, 3.9], [72, 3.6], [118, 0]] })),
        bang(ketting(110, 'red', 0.38, 3, { turn: 'recht' })),
        // 5. Er is geen deur
        grote(t('DOOR HET RAAM!'), { gap: 26, poort: [[23, 'raam']], warn: [], zone: 'lawine' }), val(160, 1.08),
        rood({ len: 110, turn: 10, hw: 8, slope: 0.34, dier: [['muiltje', 26, { d: -2.6 }], ['muiltje', 44, { d: 0 }], ['muiltje', 62, { d: 2.6 }], ['ijsbeeld', 84, { d: -4 }], ['ijsbeeld', 84, { d: 4 }]], pads: [[18, 0], [84, 0]], items: [98] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
    // =========================================================================================== Woestijn
    bazaar: {
      railKl: [0xe8c89a, 0x8a5a2a, 0.15, 0xff3a6a], vBlauw: 105, super: 'vleugels', mood: 'bazaar', licht: 'avond',
      name: t('Bazaar'), btn: t('Bazaar'), sub: t('duizend kramen en één slee'), hook: t('spring van zeil naar zeil'),
      course: [
        start(),
        { len: 84, turn: 14, c: 'blue', hw: 6.6, torii: [10], items: [66], pads: [[22, -3.6], [22, 3.6]], dier: [['koopman', 44, { phase: 0.1 }], ...dwars('kruik', 56, [-4.4, -3.4, 3.4, 4.4])] },
        // 1. Van zeil naar zeil, zonder de grond te raken
        zeilen(t('VAN ZEIL NAAR ZEIL!'), [0, -2.8, 2.6, -1.4, 2.8], { turn: -16 }),
        val(90, 0.95),
        rood({ len: 140, turn: 60, slope: 0.32, hw: 7.5, bank: 0.3, dier: [['handkar', 36, { phase: 0.2 }], ...dwars('kruik', 58, [-3.4, -2.3, -1.2]), ['koopman', 76, { phase: 0.5 }], ['handkar', 104, { phase: 0.65 }], ['straatkat', 116, { phase: 0.3 }]], pads: [[50, 3.6], [84, 3.6]], items: [126], warn: [[2, 0, t('OPZIJ, OPZIJ!')]] }),
        // 2. Een koopman gooit zijn tapijt uit
        rood({ len: 216, turn: -64, slope: 0.33, hw: 8.5, loper: [[12, 204, 3.6, 96, 0, 2.3]], dier: [['koopman', 60, { phase: 0.1 }], ['kruiden', 84, { d: -3.4 }], ['handkar', 110, { phase: 0.4 }], ['kruiden', 156, { d: 0 }], ['koopman', 176, { phase: 0.7 }]], items: [206], warn: [[2, 0, t('VOLG HET TAPIJT!')]] }),
        rand(), val(100, 1.0),
        // 3. De slangenbezweerder
        rood({ len: 140, turn: 40, slope: 0.33, hw: 8, dier: [['cobra', 32, { d: -2.8, phase: 0 }], ['cobra', 32, { d: 2.8, phase: 0.5 }], ['kruiden', 50, { d: 0 }], ['cobra', 72, { d: 0, phase: 0.25 }], ['cobra', 104, { d: -3, phase: 0.6 }], ['cobra', 104, { d: 3, phase: 0.1 }], ['kruiden', 120, { d: 0 }]], pads: [[50, -4], [88, 4]], items: [130], warn: [[2, 0, t('DE FLUIT SPEELT!')]] }),
        kuip({ len: 120, turn: -70, slope: 0.3, pads: [[40, -5], [86, -5]] }),
        { len: 60, turn: 'recht', c: 'red' },
        ...splits({}, { a: { hoop: [[24, 12, 0, 2.6]] }, c: { dier: dwars('kruik', 24, [-3, -2, 2, 3]) } }),
        // 4. Over de daken, met de straat diep onder je
        zee([[2, 30, 0, 3.6, 'dak'], [38, 26, -3.4, 3, 'dak'], [70, 26, 1.6, 3, 'dak'], [102, 26, 4, 3, 'dak'], [134, 34, 0, 3.8, 'dak']], { len: 170, turn: 30, slope: 0.34, zee: 'dal', naast: 'doek', pads: [[24, 0], [58, -3.4], [90, 1.6], [122, 4]], dier: [['straatkat', 50, { phase: 0.2 }], ['kruiden', 82, { d: 1.6 }], ['kruiden', 114, { d: 4 }]], warn: [[2, 0, t('OVER DE DAKEN!')]] }),
        rand(), val(110, 1.02),
        // 5. De overdekte markt
        pijp({ len: 150, turn: -66, dier: [...dwars('kruik', 28, [-3.4, -2.4]), ['kruiden', 48, { d: 2 }], ['koopman', 64, { phase: 0.3 }], ...dwars('kruik', 86, [2.4, 3.4]), ['kruiden', 104, { d: -2 }], ['straatkat', 124, { phase: 0.6 }]], pads: [[40, 2.6], [76, -2.6], [116, 0]], items: [138] }),
        ...railstuk('laag', 1, 20, t('OVER DE WASLIJN!')),
        rood({ len: 150, turn: 60, slope: 0.33, hw: 9, bank: 0.25, dier: [['karavaan', 14, { d: -3.4, len: 120 }], ['kruiden', 60, { d: 4 }], ['handkar', 92, { phase: 0.1 }], ['kruiden', 122, { d: 0 }]], pads: [[34, 4.6], [74, 4.6], [110, 3]], items: [138], warn: [[2, 0, t('EEN KARAVAAN!')]] }),
        ketting(110, 'red', 0.38, 3, { turn: 'recht' }),
        // 6. Over de stadsmuur, de woestijn in
        grote(t('OVER DE STADSMUUR!'), { gap: 22 }), val(150, 1.06),
        rood({ len: 100, turn: -8, hw: 8, dier: [['kruiden', 28, { d: -3 }], ['kruiden', 48, { d: 0 }], ['kruiden', 66, { d: 3 }]], pads: [[18, 0], [82, 0]], items: [88] }),
        ...einde({ torii: [20] }),
      ],
      short: kort(),
    },
  };
  for (const id in P) P[id].course = recht(P[id].course);
  return P;
};
