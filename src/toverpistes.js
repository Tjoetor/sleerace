// De Toverberg (22 dec, Andy: "Maak meer pistes"): vier pistes die op geen gewone berg kunnen liggen. Elke piste heeft één ding dat je nergens anders vindt:
// Kerstnacht = lichtjes, zuurstokbogen en een pakjesregen; Maanpiste = halve zwaartekracht, dus vluchten van vijf seconden;
// Snoepberg = donuts om door te vliegen en drie trampolines na elkaar; Spookbos = spoken die de piste oversteken.
// De bouwstenen (val, kuip, ketting, splits) komen uit track.js; het decor en de lucht staan in toverdecor.js.
import { t } from './i18n.js';

export const toverPistes = ({ val, kuip, ketting, splits }) => ({
  // ---------------------------------------------------------------------------
  KERST: [
    { len: 44, c: 'blue', mark: 'start' },
    // 1. Onder de zuurstokbogen: bij elke boog ligt de vrije weg aan de andere kant
    { len: 100, turn: 30, c: 'blue', torii: [12, 46, 80], items: [62], hoop: [[8, 13, -3.2, 3.4], [42, 13, 3.2, 3.4], [76, 12, -3.4, 3]], pads: [[16, 3.6], [50, -3.6], [84, 3.6]] },
    val(90, 0.95),
    { len: 100, turn: -65, c: 'red', bank: 0.4, items: [76], pads: [[48, -3.9]] },
    { len: 36, c: 'red', slope: 0, jump: 30, pads: [[8, 0]] },
    val(100, 0.9),
    { len: 90, turn: 55, c: 'red', bank: 0.4, pads: [[52, 3.9]] },
    // 2. Het kerstdorp: smalle straatjes vol lichtjes
    { len: 80, turn: -45, c: 'red', hw: 5, dorp: true, torii: [10, 60], items: [36], bank: 0.3, pads: [[62, -2.4]], warn: [[2, 0, t('HET KERSTDORP!')]] },
    { len: 60, c: 'red', hw: 5, dorp: true, brug: 30, pads: [[44, 0]] },
    { len: 80, turn: 50, c: 'red', hw: 5, dorp: true, items: [40], bank: 0.35, gates: [[22, 1.8]], pads: [[58, 2.6]] },
    // 3. De zuurstokrail: rood en wit, twee keer rond
    { len: 40, c: 'blue', slope: 0.12, warn: [[4, 3.5, t('ZUURSTOKRAIL!')]] },
    { len: 190, turn: -40, c: 'red', slope: 0.42, bank: 0.2, items: [90], pads: [[60, 3.2], [130, -3.2]], rail: [4, 178, [[-3, 0, 0], [-3, 4, 0], [2, 8, 0], [5, 10, 1], [1, 11, 1], [-4, 9, 1], [-2, 11, 2], [3, 8, 2], [2, 5, 2], [0, 2.6, 2]]] },
    { len: 60, turn: 15, c: 'red' },
    { len: 50, c: 'red' },   // na de rail tijd om je weg te kiezen
    ...splits({}, { c: { torii: [20], pads: [[30, 0]] } }),
    // 4. De pakjesregen: drie rijen pakjes na elkaar, met een ketting ertussen
    { len: 130, turn: 25, c: 'red', slope: 0.32, items: [20, 62, 104], pads: [[38, -3], [80, 3], [118, -3]], warn: [[2, 0, t('PAKJESREGEN!')]] },
    { len: 100, turn: -70, c: 'red', bank: 0.45, pads: [[54, -3.9]] },
    // 5. De springveer over het dal, zoals een arrenslee
    { len: 44, c: 'red', slope: 0.03, pads: [[30, 0, 2.6, 'veer']], warn: [[2, -3, t('SPRINGVEER!')]] },
    val(130, 0.85),
    kuip({ len: 120, turn: 75, c: 'red', slope: 0.3, items: [80], pads: [[40, 5], [96, 5]] }),
    { len: 80, turn: -45, c: 'red', trees: [[30, 2.6], [64, -2.6]], bank: 0.3, pads: [[50, -4]] },
    { len: 36, c: 'red', slope: 0, jump: 30, gap: 14, pads: [[8, 0]] },
    val(100, 0.95),
    { len: 100, turn: 60, c: 'red', bank: 0.4, items: [40], pads: [[58, 3.9]] },
    { len: 90, turn: -60, c: 'red', bank: 0.35, gates: [[24, -3]], pads: [[54, -3.9]] },
    // 6. De laan met bogen: van de rand af, recht naar de grote kerstboom aan de finish
    { len: 40, c: 'red', slope: 0, jump: 34, big: true, torii: [6], warn: [[2, 0, t('NAAR DE KERSTBOOM!')]] },
    val(140, 1.05),
    { len: 120, turn: 20, c: 'red', slope: 0.3, torii: [16, 56, 96], pads: [[18, 3], [58, -3], [98, 3]] },
    { len: 50, c: 'red', items: [24] },
    { len: 40, c: 'blue', torii: [20] },
    { len: 90, c: 'blue', slope: 0.02, mark: 'finish' },
  ],
  // ---------------------------------------------------------------------------
  // Alles duurt hier anderhalf keer zo lang in de lucht (TR.grav): na elke rand volgt dus een lang recht stuk om te landen.
  MAAN: [
    { len: 44, c: 'blue', mark: 'start' },
    { len: 70, turn: 20, c: 'blue', items: [44], hoop: [[8, 13, 2.6, 3.2], [48, 13, -2.6, 3.2]], pads: [[16, -4.4], [56, 4.2]] },
    { len: 36, c: 'red', slope: 0, jump: 30, pads: [[8, 0]], warn: [[2, 0, t('JE WEEGT BIJNA NIETS!')]] },
    val(110, 0.75),
    { len: 70, c: 'red', slope: 0.45, items: [50] },
    // 1. De eerste krater: hoge wanden
    kuip({ len: 140, turn: -80, c: 'red', slope: 0.3, pads: [[44, -5], [92, -5]], warn: [[2, 0, t('DE KRATER!')]] }),
    { len: 90, turn: 65, c: 'red', bank: 0.4, trees: [[80, -4]], items: [30], pads: [[52, 3.9]] },
    // 2. Over de kloof: een sprong van honderd meter
    { len: 56, c: 'red', slope: 0, pads: [[16, 0]], jump: 44, big: true, gap: 40, warn: [[2, 0, t('OVER DE KLOOF!')]] },
    val(150, 0.65),
    { len: 90, c: 'red', slope: 0.4, items: [70] },
    { len: 100, turn: 60, c: 'red', bank: 0.45, pads: [[54, 3.9]] },
    // 3. De maanrail: hoger dan waar ook
    { len: 40, turn: -10, c: 'blue', slope: 0.12, warn: [[4, -3.5, t('MAANRAIL!')]] },
    { len: 200, turn: -50, c: 'red', slope: 0.45, bank: 0.2, items: [90], pads: [[60, -3.2], [130, -3.2]], rail: [4, 188, [[3, 0, 0], [3, 5, 0], [-2, 11, 0], [-6, 14, 1], [0, 16, 1], [6, 14, 2], [2, 12, 2], [-3, 9, 2], [0, 5, 2], [0, 2.6, 2]]] },
    { len: 60, turn: -4, c: 'red', gates: [[40, -2]] },
    { len: 50, c: 'red' },   // na de rail tijd om je weg te kiezen
    ...splits({}, { c: { jump: 24 } }),
    // 4. De hinkstapsprong: drie randen na elkaar, telkens raak je de grond maar even
    { len: 34, c: 'red', slope: 0, jump: 28, warn: [[2, 0, t('HINK, STAP, SPRONG!')]] },
    val(80, 0.6), { len: 40, c: 'red', slope: 0.25, pads: [[24, 0]] },
    { len: 34, c: 'red', slope: 0, jump: 28 },
    val(80, 0.6), { len: 40, c: 'red', slope: 0.25, items: [24] },
    { len: 34, c: 'red', slope: 0, jump: 28 },
    val(90, 0.65), { len: 60, c: 'red', slope: 0.35, items: [40] },
    { len: 110, turn: -70, c: 'red', bank: 0.45, pads: [[60, -3.9]] },
    kuip({ len: 130, turn: 85, c: 'red', slope: 0.3, items: [90], pads: [[40, 5], [104, 5]] }),
    { len: 90, turn: -40, c: 'red', trees: [[34, -3], [70, 3]], bank: 0.3, pads: [[52, 0]] },
    // 5. De lancering: een springveer op halve zwaartekracht
    { len: 44, c: 'red', slope: 0.03, pads: [[30, 0, 2.8, 'veer']], warn: [[2, -3, t('LANCERING!')]] },
    val(130, 0.6),
    { len: 100, c: 'red', slope: 0.4, items: [80] },
    { len: 100, turn: 65, c: 'red', bank: 0.45, pads: [[56, 3.9]] },
    { len: 100, turn: -65, c: 'red', bank: 0.45, items: [30], pads: [[60, -3.9]] },
    // 6. De laatste rand: vlieg naar de raket aan de finish
    { len: 40, c: 'red', slope: 0, jump: 34, big: true, pads: [[10, 0]], warn: [[2, 0, t('NAAR DE RAKET!')]] },
    val(140, 0.8),
    { len: 100, c: 'red', slope: 0.35, items: [70], gates: [[84, 0]] },
    { len: 40, c: 'blue' },
    { len: 90, c: 'blue', slope: 0.02, mark: 'finish' },
  ],
  // ---------------------------------------------------------------------------
  SNOEP: [
    { len: 44, c: 'blue', mark: 'start' },
    { len: 90, turn: -30, c: 'blue', items: [52], torii: [30], hoop: [[8, 13, 0, 2.8], [62, 13, -3, 3.2]], pads: [[14, -4.8], [14, 4.8], [68, 3.4]] },
    val(90, 0.95, { torii: [70] }),
    { len: 100, turn: 65, c: 'red', bank: 0.45, items: [80], pads: [[50, 3.9]] },
    // 1. Trampolines: drie na elkaar, en in de lucht stuur je naar de volgende
    { len: 40, c: 'red', slope: 0.03, pads: [[28, 0, 3, 'veer']], warn: [[2, -3, t('TRAMPOLINES!')]] },
    { len: 110, c: 'red', slope: 0.5, torii: [30] },
    { len: 40, c: 'red', slope: 0.1, pads: [[14, -2.4, 2.6, 'veer'], [14, 3.4]] },
    { len: 110, c: 'red', slope: 0.5, torii: [30] },
    { len: 40, c: 'red', slope: 0.1, pads: [[14, 2.4, 2.6, 'veer'], [14, -3.4]] },
    { len: 120, c: 'red', slope: 0.5, items: [100], torii: [30] },
    { len: 100, turn: -65, c: 'red', bank: 0.4, pads: [[54, -3.9]] },
    // 2. De chocoladerivier: langs beide kanten, en dan erover
    { len: 90, turn: 35, c: 'red', slope: 0.35, zone: 'lava', items: [30], gates: [[56, 2.4]] },
    { len: 60, c: 'red', slope: 0.05, pads: [[16, 0]], jump: 46, gap: 16, warn: [[2, 0, t('CHOCOLADE! SPRINGEN')]] },
    val(90, 0.9, { zone: 'lava' }),
    { len: 100, turn: -55, c: 'red', bank: 0.4, items: [40], pads: [[56, -3.9]] },
    // 3. De droprail: een lint van snoep in een grote krul
    { len: 40, c: 'blue', slope: 0.12, warn: [[4, -3.5, t('SNOEPRAIL!')]] },
    { len: 200, turn: 45, c: 'red', slope: 0.42, bank: 0.2, items: [100], pads: [[60, -3.2], [130, -3.2]], rail: [4, 188, [[3, 0, 0], [4, 4, 0], [0, 9, 0.5], [-5, 8, 1], [-1, 10, 1.5], [5, 11, 2], [2, 8, 2.5], [-4, 7, 3], [-2, 4, 3], [0, 2.6, 3]]] },
    { len: 60, turn: 5, c: 'red' },
    { len: 50, c: 'red' },   // na de rail tijd om je weg te kiezen
    ...splits({}, { b: { torii: [50] } }),
    // 4. Slalom tussen de lolly's, met een ketting als je de lijn vindt
    { len: 130, turn: -25, c: 'red', slope: 0.32, trees: [[24, 0], [62, -3], [62, 3], [100, 0]], pads: [[26, -3.6], [62, 0], [102, 3.6]], warn: [[2, 0, t('LOLLYSLALOM!')]] },
    { len: 90, turn: 60, c: 'red', bank: 0.4, items: [30], pads: [[52, 3.9]] },
    { len: 36, c: 'red', slope: 0, jump: 30, pads: [[8, 0]], torii: [34] },
    val(120, 1.0, { torii: [60] }),
    kuip({ len: 130, turn: -85, c: 'red', slope: 0.3, zone: 'lava', pads: [[44, -5], [92, -5]] }),
    { len: 80, turn: 50, c: 'red', bank: 0.35, items: [30], pads: [[50, 3.9]] },
    ketting(110, 'red', 0.35, 3, { turn: 20, warn: [[2, 0, t('PIJLKETTING!')]] }),
    { len: 90, turn: -50, c: 'red', bank: 0.4, items: [30], pads: [[54, -3.9]] },
    // 5. Door de donuts: van de rand af vlieg je er recht doorheen
    { len: 40, c: 'red', slope: 0, jump: 34, big: true, torii: [36], warn: [[2, 0, t('DOOR DE DONUTS!')]] },
    val(150, 1.0, { torii: [30, 70, 110] }),
    { len: 90, turn: 25, c: 'red', items: [60], bank: 0.3, pads: [[36, 3.4]] },
    { len: 60, c: 'red', gates: [[24, 0]] },
    { len: 40, c: 'blue', torii: [20] },
    { len: 90, c: 'blue', slope: 0.02, mark: 'finish' },
  ],
  // ---------------------------------------------------------------------------
  SPOOK: [
    { len: 44, c: 'blue', mark: 'start' },
    { len: 90, turn: 30, c: 'blue', items: [66], trees: [[20, 0], [50, 3.6]], pads: [[22, -3.8], [22, 3.8], [54, -1.5]] },
    val(90, 1.0),
    { len: 90, turn: -60, c: 'red', bank: 0.4, items: [70], pads: [[48, -3.9]] },
    // 1. De eerste spoken: ze zweven heen en weer over de piste
    { len: 100, turn: 20, c: 'red', slope: 0.3, bully: [40, 6.5, 0], pads: [[24, -3], [70, 3]], warn: [[2, 0, t('SPOKEN!')]] },
    { len: 80, turn: 45, c: 'red', bank: 0.35, items: [30], pads: [[50, 3.9]] },
    { len: 36, c: 'red', slope: 0, jump: 30, gap: 14, pads: [[8, 0]], warn: [[2, 0, t('DE DIEPE KUIL!')]] },
    val(100, 1.0),
    // 2. Tussen de bomen door: smal en kronkelend
    { len: 80, turn: -70, c: 'red', hw: 5, slope: 0.4, bank: 0.45, pads: [[44, -2.6]] },
    { len: 80, turn: 75, c: 'red', hw: 5, slope: 0.4, bank: 0.45, items: [66], pads: [[42, 2.6]] },
    { len: 80, turn: -70, c: 'red', hw: 5, slope: 0.4, bank: 0.45, pads: [[44, -2.6]] },
    // 3. De spookrail: groen licht boven de bomen
    { len: 40, c: 'blue', slope: 0.12, warn: [[4, 3.5, t('SPOOKRAIL!')]] },
    { len: 200, turn: 30, c: 'red', slope: 0.44, bank: 0.2, items: [100], pads: [[60, 3.2], [140, 3.2]], rail: [4, 188, [[-3, 0, 0], [-4, 5, 0], [1, 7, -1], [5, 10, -1], [0, 12, -2], [-5, 9, -2], [-1, 6, -2], [4, 9, -3], [1, 5, -3], [0, 2.6, -3]]] },
    { len: 60, turn: 0, c: 'red' },
    { len: 50, c: 'red' },   // na de rail tijd om je weg te kiezen
    ...splits({}, { a: { bully: [28, 7, 2] } }),
    // 4. Het spookslot: door de poort, de donkere gang in
    { len: 50, c: 'red', items: [20], warn: [[2, 0, t('HET SPOOKSLOT!')]] },
    { len: 130, turn: -45, c: 'red', slope: 0.4, zone: 'tunnel', bank: 0.3, pads: [[40, -3], [90, -3]] },
    { len: 90, turn: 80, c: 'red', bank: 0.45, items: [70], pads: [[48, 3.9]] },
    { len: 44, c: 'red', slope: 0.03, pads: [[30, 0, 2.6, 'veer']], warn: [[2, -3, t('SPRINGVEER!')]] },
    val(130, 0.9),
    // 5. De spokenparade: drie spoken na elkaar, elk op een eigen tempo
    { len: 140, turn: -35, c: 'red', slope: 0.3, hw: 8.5, bully: [40, 7, 0], pads: [[24, 0], [100, -4]], items: [70], warn: [[2, 0, t('SPOKENPARADE!')]] },
    { len: 60, c: 'red', hw: 8.5, bully: [30, 6, 2], pads: [[50, 4]] },
    { len: 80, turn: -40, c: 'red', hw: 8.5, bully: [30, 5.5, 4], bank: 0.25, pads: [[56, -4.6]] },
    { len: 36, c: 'black', slope: 0, jump: 32 },
    val(90, 1.1),
    { len: 100, turn: 85, c: 'black', slope: 0.45, bank: 0.5, items: [70], pads: [[50, 3.9]] },
    kuip({ len: 110, turn: -70, c: 'red', slope: 0.3, pads: [[36, -5], [80, -5]] }),
    { len: 70, turn: 35, c: 'red', trees: [[30, -2.6], [30, 3.2]], items: [54], pads: [[34, 0]] },
    // 6. De laatste val, de mist in
    { len: 40, c: 'red', slope: 0, jump: 34, big: true, pads: [[10, 0]], warn: [[2, 0, t('DE MIST IN!')]] },
    val(160, 1.15),
    { len: 90, turn: 40, c: 'red', bank: 0.35, items: [60], pads: [[48, 3.9]] },
    { len: 60, c: 'red', gates: [[20, -2], [44, 2]] },
    { len: 40, c: 'blue' },
    { len: 90, c: 'blue', slope: 0.02, mark: 'finish' },
  ],
});
