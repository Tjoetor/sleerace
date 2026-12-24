// Trillen (17 dec, vijfde extraatje): één laag voor alles wat je in je handen voelt. Vier soorten:
//   tik (licht), bonk (middel), boem (zwaar) en goed (gelukt: kort, stil, iets langer).
// Waar het kan: in de app (de Haptics-plugin van Capacitor = de Taptic Engine van de iPhone) en op Android in de browser (navigator.vibrate).
// Waar het niet kan: Safari op iPhone en iPad. Een webpagina mag daar niet trillen; het trucje met een verborgen schakelaar werkt alleen
// als je vinger die schakelaar zelf raakt (dan vangt hij ook het sturen op) en Apple sloot het in iOS 26.5. Daar geeft `hapticOut` null
// en doet alles hier niets (de schakelaar bij Instellingen staat er dan ook niet).
// Regels van de ontwerpcheck: alleen je eigen slee, nooit doorlopend, minstens 80 ms rust tussen twee trillingen, hoogstens 6 per seconde,
// en van wat tegelijk komt wint de zwaarste. Te veel trillen voelt als lawaai en dan zet een kind het uit: bij twijfel trilt er niets.

export const WEIGHT = { tik: 1, bonk: 2, goed: 2, boem: 3 };
export const VIB = { tik: 10, bonk: 25, boem: 50, goed: [15, 60, 30] };   // Android: milliseconden (een rij = aan, uit, aan)
const LEN = { tik: 0.01, bonk: 0.025, boem: 0.05, goed: 0.105 };         // hoe lang een trilling duurt (s)
const APP = { tik: ['impact', { style: 'LIGHT' }], bonk: ['impact', { style: 'MEDIUM' }], boem: ['impact', { style: 'HEAVY' }], goed: ['notification', { type: 'SUCCESS' }] };
export const GAP = 0.08, PER_S = 6, STALE = 0.2, ECHO = 0.15;   // rust tussen twee, hoogstens zoveel per seconde, wat langer wacht vervalt, de nadreun van een crash

// Wat één gebeurtenis van je slee wordt. Wat hier niet staat, trilt niet: gewone sterren, diepe sneeuw, slipstream, poortjes,
// een trick, te vroeg vertrekken, de rem die leeg is, je eigen worp, en alles wat een ander overkomt.
const EV = {
  hit: 'bonk', slip: 'bonk', rock: 'bonk',           // sneeuwbal, ijsplek, brok van de lawine
  boost: 'tik', pad: 'tik', veer: 'tik', rail: 'tik', super: 'tik', flits: 'tik', ram: 'tik', surf: 'tik', wissel: 'tik', pluk: 'tik', stuiter: 'bonk', nat: 'bonk', kar: 'boem', vang: 'tik', liaan: 'tik', los2: 'bonk', kolk: 'bonk', nek: 'bonk', zweef: 'tik', ufo: 'bonk', ufoLos: 'bonk', ufoVal: 'bonk', hoos: 'tik', til: 'tik', schok: 'bonk', sluis: 'tik', dicht: 'bonk', bumper: 'bonk', flip: 'bonk', goal: 'goed', kruis: 'tik', blij: 'tik', portaal: 'boem', bigstar: 'tik', pijlboem: 'bonk', span: 'bonk', ruk: 'bonk', arend: 'bonk', arendring: 'tik', arendLos: 'bonk', bandMee: 'tik',          // één tik als de boost begint, niet zolang hij duurt
  poort: 'bonk', poortbonk: 'boem', heg: 'tik', hegmis: 'bonk', foutloos: 'goed', zeil: 'tik', zeilrij: 'goed', tapijt: 'tik', rooster: 'bonk', doek: 'bonk', dans: 'tik', nies: 'bonk', hoepel: 'tik', applaus: 'goed', laad: 'tik', opgeladen: 'goed', afleider: 'bonk', groen: 'tik', splat: 'bonk', boem: 'boem', heet: 'bonk',   // ronde 3 (kick10.js, kick11.js)
  slalomstrak: 'tik', slalomrij: 'goed', slalomvol: 'goed', wiek: 'bonk', klapmolen: 'boem', broed: 'tik', draakjes: 'goed', draaknies: 'boem', welp: 'tik', visje: 'tik', buikvol: 'goed', welpthuis: 'goed', wens: 'goed', kleiner: 'tik', lamp: 'bonk',   // ronde 4 (kick12.js)
  dyna: 'boem', dynarij: 'boem', helm: 'tik', helmop: 'goed', graver: 'bonk', pof: 'tik', popcorn: 'goed', pan: 'bonk', drakenspoor: 'tik', drakendans: 'goed', rotje: 'tik', rotjesvol: 'goed', gong: 'boem', web: 'bonk', webtop: 'goed', plak: 'bonk', gloei: 'tik', school: 'goed', zwiep: 'bonk',   // ronde 4 (kick13.js)
  item: 'tik', push: 'tik', pushed: 'tik', bump: 'tik',
  alarm: 'bonk', nipt: 'goed', gegrepen: 'boem', laatst: 'goed',   // Laatste Slee: de tellen als jij de laatste bent
  rocket: 'goed', finish: 'goed', starline: 'goed', drieop: 'goed',  // raketstart, over de streep, een hele sliert sterren, drie hele rijen vlokken na elkaar
  fall: 'boem', ravine: 'boem', buried: 'boem', drukgolf: 'tik', uitgespuwd: 'goed',      // de afgrond in, bedolven: één dreun
};

// Wat in een drukke race aan de lopende band gebeurt, trilt hoogstens één keer per zoveel seconden (per groep). Gemeten (17 dec):
// in een veld van twaalf duw je 15 tot 25 keer per race en in de lawine raken je tot 17 brokken; elk een trilling is lawaai.
const COOL = { bump: ['wand', 0.5], push: ['duw', 4], pushed: ['duw', 4], rock: ['brok', 1.5], drukgolf: ['golf', 8], slalomstrak: ['slalom', 1.5], pof: ['pof', 1.5], rotje: ['rotje', 1.5], gloei: ['gloei', 1.5], hoepel: ['hoepel', 2] };   // drukgolf: om de andere stoot (een stoot van wie achter je zit, zie en hoor je al)

// De landing: hoe langer je vloog, hoe harder. Een bobbel van een buckelpiste ('hop') en een hupje voel je niet.
// Gemeten (23 dec, alle pistes, sinds je mee de val in duikt: vlucht.js): een gewone sprong 1,5 tot 2 s, een grote 2 tot 2,5 s, enkel op de maan en Mars langer.
export function landKind(fly, air) {
  if (fly === 'kanon') return 'boem';
  if (fly !== 'sprong' || air < 0.4) return null;
  return air >= 2.2 ? 'boem' : air >= 1.5 ? 'bonk' : 'tik';
}

// Waarmee dit toestel kan trillen: { soort: 'app' | 'web', fire(soort) } of null.
export function hapticOut(win) {
  try {
    const c = win.Capacitor, n = win.navigator || {};
    if (c && typeof c.nativePromise === 'function' && (c.PluginHeaders || []).some((h) => h.name === 'Haptics')) {
      if (/iPad/.test(n.userAgent || '') || (n.platform === 'MacIntel' && n.maxTouchPoints > 1)) return null;   // een iPad heeft geen trilmotor: dan ook geen schakelaar
      return { soort: 'app', fire(k) { const a = APP[k]; try { const p = c.nativePromise('Haptics', a[0], a[1]); if (p && p.catch) p.catch(() => {}); } catch (e) {} } };
    }
    // een computer met Chrome heeft de functie ook, maar geen trilmotor: alleen op een aanraakscherm
    if (n && typeof n.vibrate === 'function' && n.maxTouchPoints > 0) return { soort: 'web', fire(k) { try { n.vibrate(VIB[k]); } catch (e) {} } };
  } catch (e) {}
  return null;
}

// out: van hapticOut (of null). isOn(): de instelling. clock(): seconden.
export function createHaptics(out, isOn, clock = () => performance.now() / 1000) {
  let want = null, wantAt = 0;       // de zwaarste vraag die nog wacht
  let lastEnd = -9;                  // wanneer de vorige trilling ophield
  let fly = null, flyT = 0;
  const cool = {};                   // per groep (wand, duw, brok): wanneer het voor het laatst trilde, op de klok van de race
  const fired = [], later = [];      // tijdstippen van het laatste tel; [tijd, soort] voor de nadreun
  const live = () => !!out && !!isOn();
  function ask(k) { if (!live() || !WEIGHT[k]) return; if (!want || WEIGHT[k] > WEIGHT[want]) { want = k; wantAt = clock(); } }
  return {
    kan: !!out, soort: out ? out.soort : '',
    ask,
    // een nieuwe rit: niets van de vorige blijft hangen
    reset() { want = null; fly = null; later.length = 0; for (const k in cool) delete cool[k]; },
    // een gebeurtenis van je eigen slee; t = de klok van de race (voor de vluchtduur en de wand)
    ev(name, t) {
      if (!out) return;
      if (name === 'jump' || name === 'crest') { fly = 'sprong'; flyT = t; }
      else if (name === 'cannon' || name === 'pijl' || name === 'katapult' || name === 'spuit') { fly = 'kanon'; flyT = t; if (name !== 'cannon') ask('bonk'); }
      else if (name === 'hop') { if (!fly) { fly = 'hop'; flyT = t; } }
      else if (name === 'land' || name === 'hopland') { const k = landKind(fly, t - flyT); fly = null; if (k) ask(k); }
      else if (name === 'crash') { fly = null; ask('boem'); if (live()) later.push([clock() + ECHO, 'bonk']); }   // de klap, en meteen daarna de stuiter
      else if (EV[name]) {
        const c = COOL[name]; if (c) { const was = cool[c[0]]; if (was != null && t >= was && t - was < c[1]) return; cool[c[0]] = t; }   // langs de wand schuren, duwen in het pak, brokken van de lawine
        if (EV[name] === 'boem') fly = null; ask(EV[name]);
      }
    },
    // één keer per beeld: wat wacht gaat eruit, als het mag
    frame() {
      if (!out) return;
      const now = clock();
      while (later.length && later[0][0] <= now) { const l = later.shift(); if (now - l[0] <= STALE) ask(l[1]); }
      if (!want) return;
      if (!live() || now - wantAt > STALE) { want = null; return; }   // een trilling die naijlt, voelt fout
      if (now < lastEnd + GAP) return;                                  // nog even rust; de zwaarste blijft wachten
      while (fired.length && now - fired[0] >= 1) fired.shift();
      if (fired.length >= PER_S) { want = null; return; }
      const k = want; want = null; fired.push(now); lastEnd = now + LEN[k]; out.fire(k);
    },
  };
}
