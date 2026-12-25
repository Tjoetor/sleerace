// De expeditie van de week (stap 6, 23 dec): zeven ritten met een verhaal. Elke dag gaat er één open, en op het einde wacht een slee die je nergens anders vindt.
// Elke rit is een gewone piste met een opdracht erop (expspel.js). Het id is 'x' + expeditie + nummer (xkst1); virtueel.js maakt er een piste van.
// Niets verdwijnt: wat je uitreed, blijft uitgereden, en een oude expeditie komt terug.
//   taak: raap (raap n van de `van` dingen) · tel (rij n van de `van` dingen omver) · vang (haal wie voor je uit rent n keer in) · vlucht (blijf wie achter je zit voor, n hartjes)
//         (overal: true = hij zit de hele weg achter je aan; snel: 1.3 = wie voor je uit rent, is zoveel keer sneller dan gewoon)
//         tijd (n tellen, en klokken op de baan) · heel (breng de lading naar beneden, n hartjes) · baas (het gevecht met de baas van die berg)
//   zeg = wat er vooraf gezegd wordt, uit = als het je lukt, wie = wiens kop erbij hoort (de id van een berg: baas.js), kop = welk gezicht (lach, boos, gewoon, au), vriend = hij vraagt hulp in plaats van je uit te lachen
import { dagVan, dagNr } from './virtueel.js';
const KEY = 'sleerace.expeditie', MIS = 'sleerace.expv';

export const EXPEDITIES = {
  // 19 tot 27 december: kerst
  kst: { id: 'kst', naam: 'De Gestolen Cadeaus', kleur: '#c8202a', wie: 'tover', slee: 'rendier', ritten: [
    { p: 'kerst', naam: 'De lekke zak', taak: 'raap', ding: 'cadeau', n: 20, van: 30, zeg: 'HI HI! Al jullie cadeaus zijn van mij!', uit: 'Een gat in mijn zak?!' },
    { p: 'dorp', naam: 'Valse sneeuwmannen', taak: 'tel', ding: 'sneeuwman', n: 8, van: 20, zeg: 'Mijn sneeuwmannen houden je wel tegen!', uit: 'Mijn mooie sneeuwmannen!' },
    { p: 'nacht', naam: 'De lichtjes achterna', taak: 'vang', ding: 'rinus', n: 4, zeg: 'BOE! Kijk dat rendier eens lopen!', uit: 'Hij was van míj!' },
    { p: 'lawine', naam: 'De hele berg', taak: 'vlucht', ding: 'sneeuw', n: 3, zeg: 'Dan gooi ik de hele berg naar je hoofd!', uit: 'Ontsnapt?! Dat kan niet!' },
    { p: 'stad', naam: 'Voor middernacht', taak: 'tijd', ding: 'klok', n: 66, van: 12, zeg: 'Om middernacht is kerst voorbij!', uit: 'Net op tijd... bah!' },
    { p: 'himal', naam: 'Voorzichtig, breekbaar!', taak: 'heel', ding: 'zak', n: 4, zeg: 'Eén bots en alles is stuk!', uit: 'Alles nog heel?!' },
    { p: 'btover', naam: 'De Sneeuwheks', taak: 'baas', ding: 'zak', zeg: 'Geef die zak terug!', uit: 'Goed, goed... Vrolijk kerstfeest.' },
  ] },
  koe: { id: 'koe', naam: 'De Verdwenen Koe', kleur: '#3f9a4a', wie: 'ruimte', slee: 'bella', ritten: [
    { p: 'alm', naam: 'Het spoor van bellen', taak: 'raap', ding: 'bel', n: 20, van: 30, wie: 'boer', kop: 'boos', zeg: 'Mijn Bella is weg! Volg haar bellen!', uit: 'Goed zo! Verder, het maïsveld in!' },
    { p: 'mais', naam: 'Wie verstopt zich daar?', taak: 'tel', ding: 'pop', n: 8, van: 18, wie: 'boer', kop: 'boos', zeg: 'Kijk achter alle vogelverschrikkers!', uit: 'Een cirkel in het maïs... Aliens!' },
    { p: 'stier', naam: 'De verkeerde koe', taak: 'vlucht', ding: 'stier', n: 3, overal: true, wie: 'boer', kop: 'au', zeg: 'Dat is Bella niet! LOPEN!', uit: 'Oef. Dat was de stier.' },
    { p: 'ontvoer', naam: 'Achter de ufo aan', taak: 'vang', ding: 'ufo', n: 4, zeg: 'WIEP! Jullie krijgen haar nooit!', uit: 'Mijn mooie ufo! Een deuk!' },
    { p: 'mars', naam: 'Melk op Mars', taak: 'raap', ding: 'melk', n: 20, van: 30, zeg: 'Hier vinden jullie haar nooit!', uit: 'Ze morst ook overal, die koe.' },
    { p: 'regen', naam: 'Bella naar huis', taak: 'heel', ding: 'bella', n: 3, zeg: 'Laat haar niet vallen! Ik wil haar terug!', uit: 'Moe? Mijn ontbijt is weg!' },
    { p: 'bruimte', naam: 'De Alien', taak: 'baas', ding: 'bella', zeg: 'Dan neem ik jou maar mee!', uit: 'Mag ik dan één glas melk?' },
  ] },
  pir: { id: 'pir', naam: 'Ontsnapt uit de Piramide', kleur: '#c98a1c', wie: 'woestijn', slee: 'sarco', ritten: [
    { p: 'duin', naam: 'Gouden kevers', taak: 'raap', ding: 'kever', n: 20, van: 30, zeg: 'Van mijn kevers blijf je af!', uit: 'Dief! Die kevers zijn drieduizend jaar oud!' },
    { p: 'cactus', naam: 'Door de cactussen', taak: 'tel', ding: 'cactus', n: 10, van: 20, zeg: 'Mijn cactussen prikken je tegen!', uit: 'Wie rijdt er nu dwars door een cactus?' },
    { p: 'canyon', naam: 'De zandloper', taak: 'tijd', ding: 'loper', n: 72, van: 12, zeg: 'Als het zand op is, gaat de poort dicht!', uit: 'Eén korrel te vroeg... grr!' },
    { p: 'fata', naam: 'De mummie heeft de sleutel', taak: 'vang', ding: 'mumslee', n: 3, snel: 1.3, zeg: 'Rij, mummie, rij!', uit: 'Mijn mummie is afgewikkeld!' },
    { p: 'oase', naam: 'De schat', taak: 'raap', ding: 'juweel', n: 20, van: 30, zeg: 'MIJN EDELSTENEN! BLIJF AF!', uit: 'Mijn hele schatkist, leeg!' },
    { p: 'piramide', naam: 'De steen rolt', taak: 'vlucht', ding: 'steen', n: 3, zeg: 'Jullie komen hier nooit meer uit!', uit: 'Buiten?! Wachters!' },
    { p: 'bwoestijn', naam: 'De Kamelenkoning', taak: 'baas', ding: 'kever', zeg: 'Niemand ontsnapt aan de koning!', uit: 'Neem het goud. Ik wil alleen nog slapen.' },
  ] },
  ei: { id: 'ei', naam: 'Het Gestolen Ei', kleur: '#2f8f4a', wie: 'dino', vriend: true, slee: 'dinoei', ritten: [
    { p: 'apen', naam: 'De dief', taak: 'vang', ding: 'aapei', n: 5, kop: 'boos', zeg: 'Een aap heeft mijn ei gestolen!', uit: 'Hebbes! Maar pas op, het beweegt.' },
    { p: 'langnek', naam: 'Een warm nest', taak: 'raap', ding: 'blad', n: 20, van: 30, kop: 'gewoon', zeg: 'Een ei moet warm liggen. Raap bladeren!', uit: 'Zacht en warm. Goed zo.' },
    { p: 'trex', naam: 'Mama is boos', taak: 'vlucht', ding: 'trex', n: 3, kop: 'au', zeg: 'Mijn vrouw denkt dat jíj de dief bent!', uit: 'Ik heb het haar uitgelegd. Bijna.' },
    { p: 'piranha', naam: 'Hou het droog', taak: 'heel', ding: 'ei', n: 3, kop: 'gewoon', zeg: 'Voorzichtig! Er zit iemand in!', uit: 'KRAK... Hoorde je dat?' },
    { p: 'liaan', naam: 'Het heeft honger', taak: 'raap', ding: 'banaan', n: 20, van: 30, kop: 'lach', zeg: 'Hij is uit het ei, en hij eet ALLES!', uit: 'Hij lust ook je schoenen.' },
    { p: 'meteoor', naam: 'Voor de inslag', taak: 'tijd', ding: 'klok', n: 60, van: 12, kop: 'boos', zeg: 'De lucht valt naar beneden! VLUG!', uit: 'Oef. Dat scheelde een staart.' },
    { p: 'bdino', naam: 'Papa wil spelen', taak: 'baas', ding: 'ei', kop: 'lach', zeg: 'Nu doen wij een wedstrijd!', uit: 'Jij mag altijd terugkomen.' },
  ] },
  // de Yeti zoekt een schat, en jij mag mee
  kap: { id: 'kap', naam: 'De Schat van IJsbaard', kleur: '#2a6fb8', wie: 'ijs', vriend: true, slee: 'ijsje', ritten: [
    { p: 'schots', naam: 'Flessenpost', taak: 'raap', ding: 'flespost', n: 20, van: 30, kop: 'lach', zeg: 'Flessenpost! In het ijs ligt een schat!', uit: 'De kaart is heel! Nu de sleutel nog.' },
    { p: 'pinguin', naam: 'Alleen maar vis', taak: 'tel', ding: 'visvat', n: 10, van: 20, kop: 'gewoon', zeg: 'De sleutel zit in een ton. Ram ze allemaal!', uit: 'Vis, vis en nog eens vis. Geen sleutel!' },
    { p: 'vlieg', naam: 'De gevleugelde dief', taak: 'vang', ding: 'lorre', n: 4, kop: 'boos', zeg: 'Die papegaai heeft de sleutel! PAK HEM!', uit: 'Hebbes! Nu de kist nog.' },
    { p: 'walvis', naam: 'Hou je adem in', taak: 'tijd', ding: 'luchtbel', n: 76, van: 14, kop: 'au', zeg: 'De kist ligt in een walvis! Hou je adem in!', uit: 'Pfoe! Het stinkt daar naar vis.' },
    { p: 'mammoet', naam: 'Het spookschip', taak: 'vlucht', ding: 'spookschip', jager: 'spookschip', overal: true, n: 3, kop: 'au', zeg: 'Kapitein IJsbaard wil zijn kist terug! WEG!', uit: 'Zijn schip zit vast in het ijs. Haha!' },
    { p: 'ijspal', naam: 'Niet kijken!', taak: 'heel', ding: 'schatkist', n: 4, kop: 'gewoon', zeg: 'Niet vallen! En niet stiekem kijken!', uit: 'Ik ruik aardbei... en chocolade?' },
    { p: 'bijs', naam: 'De Yeti', taak: 'baas', ding: 'schatkist', kop: 'lach', zeg: 'Wie eerst beneden is, krijgt de schat!', uit: 'IJSJES! De mooiste schat van de wereld!' },
  ] },
  // de Kermisdirecteur vraagt hulp, maar hij weet er meer van
  spk: { id: 'spk', naam: 'Het Spook van de Kermis', kleur: '#6a2ac0', wie: 'kermis', vriend: true, slee: 'kermisspook', ritten: [
    { p: 'popcorn', naam: 'Weg zijn de kaartjes', taak: 'raap', ding: 'ticket', n: 18, van: 32, kop: 'au', zeg: 'Een spook heeft al mijn kaartjes gestolen!', uit: 'Al mijn kaartjes terug! Maar wie deed dat?' },
    { p: 'botsen', naam: 'Boe!', taak: 'tel', ding: 'lakenspook', n: 10, van: 20, kop: 'boos', zeg: 'Overal spoken! Rij er dwars door!', uit: 'Dat waren lakens. MIJN lakens!' },
    { p: 'rad', naam: 'Het licht gaat uit', taak: 'tijd', ding: 'peertje', n: 66, van: 12, kop: 'boos', zeg: 'Het spook trekt alle stekkers uit! VLUG!', uit: 'Het licht brandt weer. Dankzij jou!' },
    { p: 'paleis', naam: 'Een spook met schoenen', taak: 'vang', ding: 'boefspook', n: 4, kop: 'gewoon', zeg: 'Daar is het! Pak het bij zijn laken!', uit: 'Een spook met schoenen? En met mijn hoed?' },
    { p: 'achtbaan', naam: 'De losse kar', taak: 'vlucht', ding: 'spookkar', jager: 'spookkar', overal: true, n: 3, kop: 'au', zeg: 'Er is een kar losgeraakt! RIJ!', uit: 'Dat scheelde maar een haar!' },
    { p: 'water', naam: 'De taart', taak: 'heel', ding: 'taart', n: 4, kop: 'lach', zeg: 'Vanavond is het feest. Breng de taart!', uit: 'Nog heel! Zet hem maar klaar.' },
    { p: 'bkermis', naam: 'Wie is het spook?', taak: 'baas', ding: 'taart', kop: 'lach', zeg: 'Goed dan. IK ben het spook! Pak me dan!', uit: 'Niemand kwam nog naar mijn kermis. Nu wel!' },
  ] },
};
export const isExp = (id) => typeof id === 'string' && /^x[a-z]{2,3}[1-7]$/.test(id) && !!EXPEDITIES[id.slice(1, -1)];
export const expId = (exp, nr) => 'x' + exp + nr;
// wie er bij deze rit hoort: een vriend die hulp vraagt, of de boef zelf. Een boef met een ketel, een ufo of een tapijt vliegt voor je uit (exp3d.js)
const VLIEGT = new Set(['tover', 'ruimte', 'woestijn']);
export function wieVan(id) { const x = expVan(id), q = ritVan(id), wie = q.wie || x.wie, vriend = !!x.vriend || wie !== x.wie; return { wie, vriend, boef: !vriend && VLIEGT.has(wie) && q.taak !== 'baas' }; }
export const expVan = (id) => EXPEDITIES[id.slice(1, -1)], ritVan = (id) => expVan(id).ritten[id.slice(-1) - 1], nrVan = (id) => +id.slice(-1);

// ---- welke expeditie loopt er, en hoeveel ritten zijn er al open? Rond kerst altijd De Gestolen Cadeaus (rit 7 op kerstdag), daarna elke maandag een nieuwe
const RIJ = ['koe', 'pir', 'ei', 'kap', 'spk'], MAANDAG = 20261228;
export function week(d = new Date()) {
  const n = dagVan(d), md = n % 10000; if ((md >= 1219 && md <= 1227) || n < MAANDAG) return { exp: 'kst', dag: Math.max(1, Math.min(7, md >= 1219 && md <= 1227 ? md - 1218 : 7)) };
  const k = dagNr(n) - dagNr(MAANDAG); return { exp: RIJ[Math.floor(k / 7) % RIJ.length], dag: k % 7 + 1 };
}
const lees = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }, zet = (k, o) => { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) { /* geen opslag */ } };
export const stand = (exp) => Math.min(7, lees(KEY)[exp] | 0);   // zoveel ritten heb je er al uitgereden
export const alles = () => Object.keys(EXPEDITIES).filter((e) => stand(e) >= 7);
// mag je deze rit rijden? Wat je al uitreed altijd; de volgende zodra haar dag er is
export function expOpen(id, d) { const e = id.slice(1, -1), nr = nrVan(id), s = stand(e), w = week(d); return nr <= s || (nr === s + 1 && w.exp === e && nr <= w.dag); }
// de rit die nu aan de beurt is: de eerste die je nog niet uitreed (misschien is die nog dicht: morgen)
export function expNu(d) { const w = week(d); return expId(w.exp, Math.min(7, stand(w.exp) + 1)); }
// waar het verhaal verdergaat als dit je laatste rit was: die rit zelf als je ze nog niet uitreed, anders de volgende zodra ze open is. '' = klaar, of morgen pas
export function expVerder(id, d) { const e = id.slice(1, -1), s = stand(e), n = expNu(d); return nrVan(id) > s ? id : s < 7 && n.slice(1, -1) === e && expOpen(n, d) ? n : ''; }
export const teDoen = (d) => { const w = week(d); return Math.max(0, w.dag - stand(w.exp)); };   // zoveel ritten staan er klaar
// uitgereden. eerst = voor het eerst, slot = daarmee is het hele verhaal uit
export function expKlaar(id) { const o = lees(KEY), e = id.slice(1, -1), nr = nrVan(id), eerst = nr === (o[e] | 0) + 1; if (eerst) { o[e] = nr; zet(KEY, o); } const m = lees(MIS); if (m[id]) { delete m[id]; zet(MIS, m); } return { eerst, slot: eerst && nr === 7 }; }
// mislukt: de volgende keer wordt het stilletjes wat gemakkelijker (expspel.js)
export function expMis(id) { const m = lees(MIS); m[id] = (m[id] | 0) + 1; zet(MIS, m); return m[id]; }
export const expHulp = (id) => Math.min(6, lees(MIS)[id] | 0);
