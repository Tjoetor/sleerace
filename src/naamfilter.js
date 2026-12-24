// Lelijke woorden in namen tegenhouden (24 dec 2026): bij het intikken van je eigen naam, en bij de namen die van anderen komen (kamers, uitdagingen, ploegen).
// De lijsten staan in rot13, zodat er in de broncode van een kinderspel geen scheldwoorden te lezen staan. Lezen: node test/naam.mjs toon
//   HEEL   enkel als heel woord: een kort lelijk woord zit ook in echte namen (Kutlu, Lulu, Hassan, Pikachu, Neukermans)
//   DEEL   ook midden in een woord
//   VOOR en NA   aan elkaar geschreven: een bijvoeglijk naamwoord met een lelijk woord erachter
// Bewust niet op de lijst, omdat het echte namen zijn: Dick, Cock, Isis, Janet, Jood, Fokke, Fick, Mietje.
import { verzin } from './bijnaam.js';
const rot = (s) => s.replace(/[a-z]/g, (c) => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97)).split(' ');
const HEEL = new Set(rot(`xhg xhgwr xhgwrf xhggra yhy yhyyra yhyyrgwr yhyyrgwrf yhyunaarf cvx cvrzry cvrzryf cvrzrygwr gvrg gvrgra gvrgwrf ubre ubrera ubregwr fyrg fyrggra fyrgwr syvxxre syvxxref ubzb ubzbf arhx arhxra arhxre arhxref arhxg arhxgr trarhxg trvy trvyr trvynneq orssra orssre cvwcra cvwcre cvwcorheg gehg gehggra grrs zbatbby zbatbyra zbatby zbatbyf qrovry qrovryra fcnfg fcnfgra fcnfgvfpu ergneq ergneqf ergneqrq artre artref artregwr avxxre avxxref znxnx znxnxra znxnxxra grevat xybgr xybgra xybbg tiq fuvg fuvgf fuvggl fuvgr frk frxf frkl frxfv frkra frxfra kkk nanny nany nahf cbea anmv anmvf xxx phag phagf phz phzf phzzvat qvpxf gvg gvgf gvggvrf gvggra obbo obbof obbovrf snt sntf fyhg fyhgf fyhggl juber juberf ubrevt encr encrq encvfg encre encvfgf cevpx cevpxf chffl chffvrf gjng gjngf jnax jnaxre jnaxref jnaxvat onfgneq onfgneqf nefr nff nffrf arteb artebf arter arterf chgr chgrf chgnva fnybcr fnybcrf pbaaneq pbaaneqf pbaanffr zreqr pbhvyyr pbhvyyrf avdhr avdhre agz sqc svpxra svpxre trsvpxg sbgmr sbgmra uhera fpurvffr fpurvff fpuynzcr fpuynzcra crqb crqbf cnrqb cnrqbf fhvpvqr xlf greebevfg greebevfgra greebevfgf uragnv zvys zvysf oqfz qehtf pbpnvar jvrg jrrq tnawn kgp zqzn urvy`));
const DEEL = rot(`shpx cuhpx xnaxre xybbgmnx xhgjvws xhgubre xhgxvaq xhgxbc xhgwbat xhgfcry xhgmbbv ubrerambba ubrerawbat ubrermbba ubrerxvaq ubreraxvaq zbrqrearhx zbgures ovgpu ohyyfuvg fuvgurnq fuvgsnpr qvpxurnq qvpxsnpr ovtqvpx fhpxzl pbpxfhpx nffubyr nefrubyr nffyvpx wnpxnff qhzonff oybjwbo unaqwbo evzwbo avttre avttn snttbg cbeab cbeauho cravf intvan pyvgbevf znfgheo betnfz fcrezn qvyqb uvgyre urvyu fvrturvy ubybpnhfg nhfpujvgm wbqraunng xyreryvw grevatyvw glshf tbqireq crqbsv crqbcuv cnrqbcu irexenpug mryszbbeq xvyylbhe xvyyhefrys uherafbua nefpuybpu jvpufre raphyr obhtabhy svyfqrchgr baylsnaf kivqrbf kakk phzfubg tnatonat pernzcvr qrrcguebng xhgznebx`);
const PAAR = new RegExp(`^(${rot('xyrva xyrvar qvx qvxxr tebbg tebgr ihvy ihvyr ivrf ivrmr fgbz fgbzzr wbhj zvwa wr ovt sng zl lbhe fznyy gval yvx mhvt fhpx yvpx rng').join('|')})(${rot('yhy cvx xhg ubre fyrg gvrgra cvrzry qvpx pbpx nff gvgf chffl cravf').join('|')})s?$`);
export const lijsten = () => ({ heel: [...HEEL], deel: DEEL, paar: PAAR.source });
const plat = (s) => s.replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ß/g, 'ss');
const LEET = { 0: 'o', 3: 'e', 4: 'a', 5: 's', 6: 'g', 7: 't', 8: 'b', 9: 'g', $: 's', '@': 'a' }, leet = (s, een) => s.replace(/[0-9$@!]/g, (c) => (c === '1' || c === '!' ? een : LEET[c] || ' '));
function vies(w) {   // w = één woord in kleine letters. Wie een letter drie keer of meer herhaalt, wil iets verstoppen
  return ['$&', '$1', '$1$1', '$1$1$1'].map((k) => w.replace(/(.)\1{2,}/g, k)).some((x) => HEEL.has(x) || DEEL.some((d) => x.includes(d)) || PAAR.test(x)) || DEEL.some((d) => w.replace(/(.)\1+/g, '$1').includes(d));
}
// mag deze naam?
export function netjes(naam) {
  const s = plat(String(naam || '')); if ((s.match(/\d/g) || []).length >= 7) return false;   // een telefoonnummer hoort niet in een naam
  for (const x of [s, leet(s, 'i'), leet(s, 'l')]) { const l = x.split(/[^a-z]+/).filter(Boolean); if (l.length > 1 && l.every((w) => w.length < 3)) l.push(l.join('')); if (l.some(vies)) return false; }
  return true;
}
// de naam van een ander op jouw scherm: is hij niet netjes, dan krijgt hij een bijnaam (altijd dezelfde)
export function zicht(naam) {
  const s = String(naam == null ? '' : naam); if (netjes(s)) return s; let a = 7; for (const c of s) a = (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0; return verzin(undefined, () => (a = (Math.imul(a, 1103515245) + 12345) >>> 0) / 4294967296);
}
