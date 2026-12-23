// Alle instelbare waarden op één plek. Het tuning-paneel (stap e) leest FIELDS.
// Snelheden in km/u, afstanden in meter, tijden in seconden.

// Bouwstap: 1 = a (baan + besturing) … 5 = e (alles). Wordt bij het bundelen ingevuld.
export const STAGE = typeof __STAGE__ === 'undefined' ? 5 : __STAGE__;

export const DEFAULTS = {
  vBlue: 70, vRed: 100, vBlack: 130, // topsnelheid per pistekleur (7 dec, Andy: "het moet sneller": alles +25%, was 55/80/105; sturen, remmen en crashgrens mee omhoog)
  accel: 0.5,         // hoe snel je naar de topsnelheid van de piste toe versnelt
  accelMax: 5.6,      // maximale versnelling (m/s²)
  decay: 0.30,        // hoe snel te veel snelheid wegvloeit (zwart -> blauw)
  steerSpeed: 8.5,    // zijwaartse snelheid bij één voet (m/s)
  steerResp: 7.0,     // hoe direct de slee reageert (hoger = directer)
  steerDrag: 0.7,     // vertraging door één slepende voet (m/s²)
  drift: 0.65,         // bochtgrip: hoe hard een bocht je naar buiten duwt (lager = meer grip)
  brake: 12.5,          // remkracht beide voeten (m/s²)
  brakeGrip: 0.3,     // tijdens het remmen duwt de bocht je maar zoveel naar buiten (1 = geen hulp): remmen is ook je lijn houden
  brakeGrace: 0.15,   // speling: zoveel seconden mag er tussen je twee voeten zitten zonder dat je opzij gaat
  swipeUndo: 0.35,    // veeg voor een item: zo lang na het neerkomen van de duim draaien we zijn sturen of remmen nog terug
  vmin: 2,
  brakeDrain: 0.4,    // remenergie die je per seconde remmen verbruikt (1 = volle meter)
  brakeRegen: 0.07,   // remenergie die per seconde terugkomt
  brakeRegenBlue: 3,  // op blauw laadt de rem zoveel keer sneller
  brakeUnlock: 0.3,   // na "rem leeg" pas weer remmen vanaf dit niveau
  slideDelay: 0.35,   // zo lang voet houden in een bocht voor de powerslide begint
  slideCharge: 0.55,  // boost die een powerslide per seconde oplaadt
  // Drie niveaus (22 dec, Andy koos 'betere race'): blauw, oranje, paars. Hoe langer je voet in de bocht sleept, hoe sterker de boost als je loslaat.
  // Blauw (22 dec, Andy: "het boosten lukt bijna niet op blauwe stukken"): je rijdt er traag, dus duwt de bocht je amper naar buiten en stond je tegen de
  // binnenwand vóór er iets geladen was. Op blauw begint de slide vroeger, laadt ze sneller en snijd je minder naar binnen.
  slideBlue: 1.25, slideDelayBlue: 0.2, slideInBlue: 1.7,
  slideAhead: 0.35,   // je voet mag al zo lang (s) vóór de bocht slepen: dan telt het al mee
  slideMax: 3.3,      // zo lang (s) na het begin van de slide breekt de slee uit: lading weg en je schuift naar buiten
  slideIn: 3.6,       // tijdens de slide snijd je hoogstens zo snel naar binnen (m/s): je glijdt met de bocht mee in plaats van tegen de binnenwand
  slideOut: 5,        // uitbreken: zo hard (m/s) schuif je naar buiten
  slideMinK: 0.004,   // hoe scherp een bocht minstens moet zijn (1/straal)
  boostV: 38,         // extra snelheid tijdens boost (km/u)
  boostDrain: 0.55,   // boostmeter die per seconde leegloopt
  boostAccel: 9,
  boostGrip: 0.3,     // tijdens de boost duwt de bocht je maar zoveel naar buiten (1 = geen extra grip)
  boostMin: 0.25,     // korter geslide dan dit = geen boost
  crashSpeed: 75,     // boven deze snelheid is de wand raken een crash (km/u)
  fallTime: 3.0,      // een val in de afgrond duurt langer dan een crash
  pushPower: 11,      // zijwaartse snelheid die je iemand geeft door ertegenaan te sturen (m/s)
  pushTime: 0.55,     // zo lang glijdt wie geduwd is weg zonder te kunnen sturen
  crashTime: 2.0, invTime: 1.5, respawnV: 9, crashSlide: 4,
  // slee kwijt (20 dec): 1 = aan. Op je buik glij je door met buikV (m/s) en stuur je met buikSteer (m/s opzij); de slee schiet buikGap m vooruit en
  // zwalkt buikDrift m opzij; pakken kan vanaf buikFrom s als je binnen buikReach m achter de slee ligt; mis = buikExtra s later dan een gewone crash.
  ijsGrip: 0.3,       // op een bevroren meer reageert de slee zoveel trager op sturen (1 = gewoon)
  lift: 1, liftTime: 2.2, liftKick: 3,   // achterop een andere slee: 1 = aan, zo lang lift je mee (s), zoveel sneller spring je over (m/s)
  buik: 1, buikV: 11, buikSteer: 5.5, buikDrift: 2.4, buikGap: 5, buikFrom: 0.8, buikReach: 0.9, buikExtra: 0.6,
  jumpK: 0.3, jumpBoost: 1.5, grav: 16, airSteer: 0.3,
  airHoog: 3, airTrek: 6, airZak: 15,   // vliegen (vlucht.js): vanaf zoveel meter boven de baan trekt ze je naar zich toe, zoveel m/s² per meter hoger, tot je zo snel zakt (m/s)
  crestAir: 1,        // 1 = wie snel over een kam rijdt, komt vanzelf los; 0 = alleen een schans laat je vliegen
  assist: 0.6,        // sterkte van de stuurhulp (0..1)
  rubber: 0.12,       // elastiek: hoe sterk tegenstanders ver voor je vertragen en ver achter je versnellen (22 dec: was 0,3; je plaats hangt nu af van hoe je rijdt)
  shortBack: 1,       // 1 = wie in de shortcut crasht of valt, begint opnieuw vóór de splitsing; 0 = uit
  shortBackDist: 45,  // zoveel meter vóór de splitsing kom je terug
  boxTime: 1.5,       // een genomen itemblok komt na zoveel seconden terug (zoals in Mario Kart)
  camSlope: 1,        // camera kantelt mee met de helling: 1 = helemaal (piste lijkt vlak), lager = de piste valt voor je weg
  rocketWin: 0.3,     // raketstart: los je beide voeten binnen zoveel seconden na GO, dan krijg je de volle boost
  rocketLate: 0.8,    // tot hier krijg je nog een kleinere boost
  falseStart: 0.5,    // te vroeg gelost: zo lang hapert je slee bij de start
  padBoost: 0.5,      // boostplaat: zoveel boost krijg je (1 = volle meter)
  // achtbaan (22 dec, Andy: "De start is traag", "Meer boost types. De boosts zelf unieker.")
  startTrek: 1.7,     // de eerste 130 m trekt de piste je zoveel harder op gang
  valV: 150, valA: 15, valSteer: 0.75,   // een val: tot zoveel km/u, met hoogstens zoveel m/s²
  kettingV: 0.35,     // pijlketting: elke volgende plaat binnen 2,5 s duwt zoveel harder
  veerUp: 11, veerV: 5, veerGrav: 0.85, veerSteer: 0.9,   // springveer: zo steil omhoog (m/s), zoveel sneller vooruit, je zweeft (minder zwaartekracht) en kan in de lucht sturen
  kortV: 34, kortK: 1.6,   // binnenweg: extra snelheid (km/u), en hoe hard de boost duwt als je eruit komt
  railSter: 11,             // rail: zoveel km/u sneller per ster waar je naar leunde
  railV: 150, railGreep: 1.7,   // rail: snelheid (km/u), en hoe dicht (m) je bij het begin moet zijn
  gateBoost: 0.2,     // poortje: zoveel boost per poortje
  starBoost: 0.06,    // free ride: zoveel boost per ster (een hele sliert van 9 = volle meter)
  snowV: 60,          // diepe sneeuw: zo traag ga je erdoor zonder boost (km/u)
  hoopV: 30, hoopDrag: 15,   // sneeuwhoop (22 dec): zo traag ploeg je erdoor zonder boost (km/u), en hoe hard hij je afremt (m/s²)
  walV: 62, walDrag: 9,      // losse sneeuw hoog tegen de buitenwand van een kuip
  snowDrag: 14,       // diepe sneeuw: hoe hard ze je afremt (m/s²)
  draftV: 15,         // slipstream: extra snelheid vlak achter een andere slee (km/u)
  draftDist: 16,      // slipstream: tot zoveel meter achter de ander
  draftTime: 0.8,     // slipstream: zo lang moet je erachter blijven voor hij helemaal werkt (s)
  trickBoost: 0.6,    // trick op de schans: boost bij de landing
  trickWin: 0.35,     // trick: tot zoveel seconden na het vertrek telt een tik nog
  bankGrip: 0.75,     // kombocht: zoveel van de duw naar buiten vangt de schuine piste op
  cannonV: 40,        // kanon: snelheid waarmee je wegschiet (m/s)
  cannonUp: 24,       // kanon: hoe steil omhoog (m/s)
  liftV: 25,         // optakeling (IJsgrot): zo traag word je omhoog getrokken (km/u)
  avLead: 28,         // lawine: zoveel meter achter je begint ze
  avGap: 32,          // lawine: verder dan dit raak je niet van haar weg (m)
  avRockEvery: 2.8,   // lawine: om de zoveel seconden gooit ze een sneeuwbrok voor je uit (0 = geen brokken)
  avRockFall: 0.9,    // lawine: zo lang zie je de schaduw voor de brok neerkomt (s)
  ballSpeed: 28,      // sneeuwbal vliegt zoveel m/s sneller dan de gooier
  wobbleTime: 1.3,    // zo lang wiebel je na een treffer
  iceTime: 1.2,       // ijsplek: zo lang heb je geen sturing (s)
  iceLife: 25,        // ijsplek: zo lang blijft ze liggen (s)
  starTime: 5,        // ster: zo lang ben je onkwetsbaar en sneller (s)
  shieldTime: 8,      // schild: houdt één sneeuwbal tegen, maar hoogstens zo lang (s) (Andy, 17 dec)
  starV: 20,          // ster: extra snelheid (km/u)
  stormTime: 3,       // sneeuwstorm: zo lang zit er sneeuw op het scherm van wie voor je rijdt (s)
  stormSlow: 0.85,    // sneeuwstorm: computer-sleeën rijden zolang maar op dit deel van hun snelheid
  lawV: 55,           // lawine-item: zo snel rolt ze naar de koploper (m/s)
  lawHang: 0.9,       // lawine-item: zo lang hangt ze boven de koploper voor ze valt (s)
};
// voetslip: vanaf hoeveel lading (slideCharge per seconde) een niveau begint, hoe vol de boostmeter dan is, en hoeveel extra snelheid (x boostV)
// De grote boosts (22 dec, Andy: "Op de moeilijke piste een unieke boost. Die krijg je nooit op de makkelijker route."). Elke piste heeft er één (super in
// track.js), en die ligt alleen op de moeilijke route. t = hoelang (s), v = zoveel sneller (km/u), max = nooit sneller dan dat. Alle vijf: niet te stoppen.
//   vuur      je ramt iedereen opzij            ijs       geen centimeter slip, en wie je passeert bevriest
//   bliksem   drie stoten, elke stoot raakt wie voor je rijdt
//   vleugels  je vliegt een paar meter boven de piste en stuurt gewoon door            raket     de snelste, de kortste, stuurt zwaar
export const SUPER = [{ id: 'vuur', t: 4, v: 60, max: 180 }, { id: 'ijs', t: 4.5, v: 48, max: 170 }, { id: 'bliksem', t: 4, v: 25, max: 195 }, { id: 'vleugels', t: 4, v: 55, max: 170 }, { id: 'raket', t: 3, v: 100, max: 215 }];
export const SUPERNR = Object.fromEntries(SUPER.map((q, i) => [q.id, i]));
export const SLIP = [null, { van: 0.3, boost: 0.35, v: 0.75 }, { van: 0.55, boost: 0.7, v: 1.1 }, { van: 0.95, boost: 1, v: 1.45 }];
export const slipNiveau = (lading) => (lading >= SLIP[3].van ? 3 : lading >= SLIP[2].van ? 2 : lading >= SLIP[1].van ? 1 : 0);
export const T = { ...DEFAULTS };

// [sleutel, label, min, max, stap]
export const FIELDS = [
  ['vBlue', 'Blauw: topsnelheid (km/u)', 25, 100, 1], ['vRed', 'Rood: topsnelheid (km/u)', 40, 130, 1], ['vBlack', 'Zwart: topsnelheid (km/u)', 50, 160, 1],
  ['accel', 'Versnellen', 0.2, 1.2, 0.05],
  ['steerSpeed', 'Sturen: zijwaartse snelheid', 3, 14, 0.5], ['steerResp', 'Sturen: directheid', 2, 14, 0.5], ['steerDrag', 'Sturen: vertraging door voet', 0, 3, 0.1],
  ['drift', 'Bochtgrip (lager = meer grip)', 0.3, 1.8, 0.05],
  ['brake', 'Remkracht', 4, 18, 0.5], ['brakeGrip', 'Rem: naar buiten gedrukt in de bocht (1 = geen hulp)', 0, 1, 0.05], ['brakeGrace', 'Rem: speling tussen twee voeten (s)', 0, 0.3, 0.01], ['brakeDrain', 'Rem: verbruik per seconde', 0.1, 1, 0.05], ['brakeRegen', 'Rem: opladen per seconde', 0.02, 0.3, 0.01], ['brakeRegenBlue', 'Rem: sneller opladen op blauw (x)', 1, 6, 0.5],
  ['slideDelay', 'Powerslide: start na (s)', 0.1, 1.2, 0.05], ['slideCharge', 'Powerslide: opladen per seconde', 0.2, 1.5, 0.05],
  ['boostV', 'Boost: extra snelheid (km/u)', 10, 60, 1], ['boostGrip', 'Boost: naar buiten gedrukt (1 = geen hulp)', 0, 1, 0.05], ['boostMin', 'Powerslide: minimum voor een boost', 0, 0.6, 0.05], ['boostDrain', 'Boost: leeglopen per seconde', 0.2, 1.5, 0.05],
  ['crashSpeed', 'Crash vanaf snelheid (km/u)', 20, 120, 1], ['crashTime', 'Crash: duur (s)', 0.8, 4, 0.1], ['fallTime', 'Afgrond: duur van een val (s)', 1.5, 6, 0.1],
  ['pushPower', 'Duwen: kracht', 0, 16, 0.5], ['pushTime', 'Duwen: wegglijden (s)', 0.1, 1, 0.05],
  ['iceTime', 'IJsplek: geen sturing (s)', 0.4, 3, 0.1], ['starTime', 'Ster: duur (s)', 2, 10, 0.5], ['stormTime', 'Sneeuwstorm: duur (s)', 1, 6, 0.5], ['lawV', 'Lawine-item: snelheid (m/s)', 35, 90, 5],
  ['jumpK', 'Spronghoogte', 0.1, 0.6, 0.02], ['crestAir', 'Loskomen op een kam (1 = aan)', 0, 1, 1],
  ['shortBack', 'Shortcut: crash = terug naar de splitsing (1 = aan)', 0, 1, 1],
  ['boxTime', 'Itemblok: komt terug na (s)', 0.5, 6, 0.1],
  ['bankGrip', 'Kombocht: houvast (1 = geen duw naar buiten)', 0, 1, 0.05], ['cannonUp', 'Kanon: hoogte', 10, 40, 1], ['avLead', 'Lawine: voorsprong voor jou (m)', 15, 90, 5], ['avGap', 'Lawine: grootste voorsprong (m)', 10, 60, 1], ['avRockEvery', 'Lawine: sneeuwbrok om de … s (0 = geen)', 0, 3, 0.1],
  ['rocketWin', 'Raketstart: venster na GO (s)', 0.1, 0.6, 0.05], ['padBoost', 'Boostplaat: sterkte', 0.1, 1, 0.05], ['gateBoost', 'Poortje: boost', 0, 0.5, 0.05],
  ['snowV', 'Diepe sneeuw: snelheid zonder boost (km/u)', 10, 80, 5], ['draftV', 'Slipstream: extra snelheid (km/u)', 0, 30, 1], ['trickBoost', 'Trick: boost bij de landing', 0, 1, 0.05],
  ['camSlope', 'Camera: kantelt mee met de helling (1 = helemaal)', 0, 1, 0.05],
  ['assist', 'Stuurhulp: sterkte', 0, 1, 0.05], ['rubber', 'Tegenstanders: elastiek (0 = uit)', 0, 0.5, 0.02],
];

// Moeilijkheid per speler (geen tuning: dit kiest de speler zelf op het startscherm)
export const SET_DEFAULTS = { assist: false, ai: 1, fastRegen: false, spook: true, tril: true };   // spook: je beste rit rijdt mee in een solorace (spook.js); tril: trillen (haptics.js)
export const S = { ...SET_DEFAULTS };
// traag / normaal / snel: topsnelheid en durf in de bochten. Niet te traag op de rechte stukken, anders zie je nooit iemand voor je.
// Geijkt op 17 dec met volle races van een "kind-automaat" (trage reactie, slordige lijn, te laat remmen: test/balans/niveau.mjs):
// traag: een kind van 6 staat ruim de helft van de races op het podium (was 84%, het won driekwart); normaal: top 3 vraagt een nette rit
// (was 30% podium voor een nette rit, nu rond 45%); snel: winnen vraagt durf, de shortcut en tricks.
// plek = hoeveel meter het hele veld naar voren (+) of naar achteren (-) schuift t.o.v. de speler (elke tegenstander zoekt een eigen plek, zie sim.js).
export const AI_LEVEL = [{ spd: 0.90, nerve: 0.7, plek: 0 }, { spd: 0.96, nerve: 0.85, plek: -30 }, { spd: 1.0, nerve: 1.0, plek: 0 }];
export const AI_EASY = { spd: 0.9, nerve: 0.6, plek: 0 };   // de allereerste solorace van een nieuwe speler: die moet je kunnen winnen

const KT = 'sleerace.tune.v2', KS = 'sleerace.set.v1';
export function loadStored() {
  try {
    const t = JSON.parse(localStorage.getItem(KT) || '{}'); for (const k in t) if (k in DEFAULTS && typeof t[k] === 'number') T[k] = t[k];
    const s = JSON.parse(localStorage.getItem(KS) || '{}'); for (const k in s) if (k in SET_DEFAULTS) S[k] = s[k];
  } catch (e) { /* geen opslag: standaardwaarden */ }
}
export function saveStored() {
  try {
    const d = {}; for (const k in DEFAULTS) if (T[k] !== DEFAULTS[k]) d[k] = T[k];
    localStorage.setItem(KT, JSON.stringify(d)); localStorage.setItem(KS, JSON.stringify(S));
  } catch (e) { /* geen opslag */ }
}
