// Het stickerboek (22 dec): per berg een bladzijde. Een ronde sticker met een bliksem krijg je voor de geheime weg van elke piste (geheim.js), een dier krijg je
// door het voor het eerst tegen te komen (rakelings, beuken, erop springen, eraan ontsnappen) of van het Toverrad. Niets verdwijnt, dubbele bestaan niet.
// Beelden: docs/assets/stickers/<naam>.webp (tools3d/stickers.mjs maakt ze van de modellen uit dieren3d.js).
import { BERGEN } from './beker.js';
import { geheimGevonden } from './geheim.js';
import { BAZEN } from './baas.js';
const KEY = 'sleerace.stickers', PRIJS = 'sleerace.boekprijs';
export const BLAD_PRIJS = 500;   // punten voor een volle bladzijde
export const DIEREN = {
  sneeuw: [['skier', 'Kleine skiër'], ['pion', 'Kegel'], ['blazer', 'Sneeuwkanon'], ['curl', 'Curlingsteen'], ['hockey', 'Hockeyspeler'], ['schaatser', 'Schaatser'], ['husky', 'Husky'], ['hondenslee', 'Hondenslee'], ['haasje', 'Haasje'], ['worst', 'Worsten'], ['eland', 'Eland'], ['ijsvisser', 'IJsvisser'], ['soldaat', 'Sneeuwsoldaat'], ['choco', 'Chocomelk'], ['sleetje', 'Kind met slee'], ['reuzebal', 'Reuzensneeuwbal']],
  tover: [['stuitbal', 'Stuiterbal'], ['robot', 'Robot'], ['speeltrein', 'Speelgoedtrein'], ['blok', 'Letterblok'], ['donder', 'Onweerswolk'], ['wolk', 'Springwolk'], ['valster', 'Vallende ster'], ['eenhoorn', 'Eenhoorn'], ['potgoud', 'Pot goud'], ['ridder', 'Ridder'], ['kwintijn', 'Draaipop'], ['wacht', 'Wachter'], ['valhek', 'Valhek'], ['harnas', 'Harnas'], ['ridderz', 'Zwarte Ridder'], ['spiegelei', 'Spiegelei'], ['deegrol', 'Deegrol'], ['peper', 'Pepermolen'], ['garde', 'Garde'], ['bes', 'Aardbei'], ['koekje', 'Peperkoekmannetje']],
  ijs: [['pinguin', 'Pinguïn'], ['zeehond', 'Zeehond'], ['orka', 'Orka'], ['mammoet', 'Mammoet'], ['pegel', 'IJspegel'], ['breker', 'IJsbreker'], ['boei', 'Boei'], ['goudvis', 'Goudvis'], ['kwal', 'Kwal'], ['krab', 'Krab'], ['meeuw', 'Meeuw'], ['walkind', 'Kleine walvis'], ['vin', 'Walvisstaart'], ['dansers', 'Dansende pinguïns'], ['ijsbeeld', 'IJsbeeld'], ['luster', 'Kroonluchter'], ['butler', 'Butler'], ['muiltje', 'Glazen muiltje']],
  zwart: [['kist', 'Kist'], ['vleer', 'Vleermuis'], ['dynamiet', 'Dynamiet'], ['badkuip', 'Badkuip'], ['lek', 'Lek'], ['geit', 'Berggeit'], ['marmot', 'Marmot'], ['steenslag', 'Vallende steen'], ['arendsei', 'Arendsei'], ['kuiken', 'Arendskuiken'], ['arend', 'Arend']],
  wereld: [['taxi', 'Taxi'], ['metro', 'Metro'], ['duif', 'Duif'], ['drakar', 'Drakenschip'], ['bijl', 'Vikingbijl'], ['ton', 'Ton'], ['yak', 'Yak'], ['giraf', 'Giraf'], ['zebra', 'Zebra'], ['neushoorn', 'Neushoorn'], ['leeuw', 'Leeuw'], ['struisvogel', 'Struisvogel'], ['flamingo', 'Flamingo'], ['olifant', 'Olifant'], ['hooglander', 'Schotse hooglander'], ['haggis', 'Haggis'], ['doedel', 'Doedelzak'], ['paal', 'Paalwerper'], ['bootje', 'Bootje'], ['nessie', 'Nessie']],
  boer: [['koe', 'Koe'], ['schaap', 'Schaap'], ['varken', 'Varken'], ['kip', 'Kip'], ['gans', 'Gans'], ['pop', 'Vogelverschrikker'], ['tractor', 'Tractor'], ['stier', 'Stier'], ['kaas', 'Reuzenkaas'], ['kaasdrager', 'Kaasdragers'], ['muis', 'Muis'], ['muizenval', 'Muizenval'], ['bij', 'Bij'], ['rups', 'Rups'], ['lieveheer', 'Lieveheersbeestje'], ['mier', 'Mier'], ['dauw', 'Dauwdruppel'], ['beer', 'Beer'], ['zwerm', 'Bijenzwerm'], ['renpaard', 'Renpaard'], ['dressuur', 'Dressuurpaard'], ['veulen', 'Veulen'], ['hoefijzer', 'Hoefijzer'], ['jockey', 'Jockey']],
  woestijn: [['kameel', 'Kameel'], ['cactus', 'Cactus'], ['tuimel', 'Tuimelkruid'], ['koets', 'Postkoets'], ['mummie', 'Mummie'], ['schorp', 'Schorpioen'], ['gier', 'Gier'], ['kroko', 'Krokodil'], ['kokos', 'Kokosnoot'], ['steen', 'Reuzensteen'], ['worm', 'Zandworm'], ['wormpje', 'Zandwormpje'], ['bizon', 'Bizon'], ['bandiet', 'Bandiet'], ['buit', 'Zak geld'], ['drasine', 'Handkar'], ['trein', 'Stoomtrein'], ['koopman', 'Koopman'], ['kruik', 'Kruik'], ['handkar', 'Meloenkar'], ['cobra', 'Cobra'], ['kruiden', 'Kruiden'], ['straatkat', 'Straatkat']],
  kermis: [['botsauto', 'Botsauto'], ['ballon', 'Ballonnen'], ['clown', 'Clown'], ['spiegel', 'Lachspiegel'], ['stam', 'Boomstam'], ['straal', 'Waterkanon'], ['schip', 'Piratenschip'], ['blik', 'Blikken'], ['bumper', 'Bumper'], ['doelwit', 'Doelwit'], ['kogel', 'Flipperbal'], ['vuurfontein', 'Vuurfontein'], ['zonwiel', 'Zonnewiel'], ['gil', 'Gillende keukenmeid'], ['grondbloem', 'Grondbloem'], ['vonkbal', 'Vonkenbal'], ['kurk', 'Kurk']],
  dino: [['trex', 'T-rex'], ['tricera', 'Triceratops'], ['baby', 'Babydino'], ['raptor', 'Raptor'], ['ptero', 'Vliegende dino'], ['brachio', 'Langnek'], ['dinoei', 'Dino-ei'], ['aap', 'Aap'], ['papegaai', 'Papegaai'], ['piranha', 'Piranha'], ['bot', 'Bot'], ['schedel', 'Schedel'], ['raptorbot', 'Skeletraptor'], ['botrex', 'Skelet-rex'], ['kikker', 'Reuzenkikker'], ['kikkertje', 'Kikkertje'], ['libel', 'Libel'], ['vuurvlieg', 'Vuurvliegje'], ['vleesplant', 'Vleesetende plant'], ['schildpad', 'Schildpad'], ['krokodil', 'Moeraskrokodil']],
  ruimte: [['hoos', 'Stofhoos'], ['rover', 'Marswagen'], ['ijsblok', 'Ruimte-ijs'], ['satelliet', 'Satelliet'], ['astro', 'Astronaut'], ['zuurstof', 'Zuurstoffles'], ['zwerf', 'Ruimtekist'], ['ufolicht', 'Ufo'], ['zweefkoe', 'Zweefkoe'], ['wormgat', 'Wormgat'], ['robotje', 'Robotje'], ['robotarm', 'Robotarm'], ['pers', 'Pers'], ['magneet', 'Magneet'], ['karton', 'Kartonnen doos'], ['dozen', 'Berg dozen']],
};
for (const b in BAZEN) if (DIEREN[b]) DIEREN[b].push([BAZEN[b].piste, BAZEN[b].naam]);   // de baas zelf: alleen te krijgen door hem te verslaan (beeld: tools3d/bazen.mjs)
const VAN_BAAS = new Set(Object.values(BAZEN).map((q) => q.piste));
const lees = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
const zet = (k, o) => { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) { /* geen opslag */ } };
const ALLE = () => Object.values(DIEREN).flat();
export const naamVan = (id) => (ALLE().find((x) => x[0] === id) || [])[1] || '';
export const heeft = (id) => !!lees(KEY)[id];
// true = nieuw in het boek
export function vind(id) { if (!naamVan(id)) return false; const o = lees(KEY); if (o[id]) return false; o[id] = Date.now(); zet(KEY, o); return true; }
// het Toverrad geeft een sticker die je nog niet hebt; '' = alles al gevonden
export function willekeurig(x = Math.random()) { const l = ALLE().filter(([id]) => !heeft(id) && !VAN_BAAS.has(id)); if (!l.length) return ''; const id = l[Math.floor(x * l.length)][0]; vind(id); return id; }
export function bladzijden() {
  return BERGEN.map((b) => { const s = b.pistes.map((p) => ({ soort: 'weg', id: p, op: geheimGevonden(p) })).concat((DIEREN[b.id] || []).map(([id, naam]) => ({ soort: 'dier', id, naam, op: heeft(id) }))); return { id: b.id, naam: b.naam, kleur: b.kleur, stickers: s, n: s.filter((x) => x.op).length }; });
}
// volle bladzijden waarvoor je nog niets kreeg: geeft de namen, en markeert ze
export function volleBladen() { const o = lees(PRIJS), uit = []; for (const b of bladzijden()) if (b.n === b.stickers.length && !o[b.id]) { o[b.id] = 1; uit.push(b.naam); } if (uit.length) zet(PRIJS, o); return uit; }
export const totaal = () => { const l = bladzijden(); return [l.reduce((a, b) => a + b.n, 0), l.reduce((a, b) => a + b.stickers.length, 0)]; };
export const geheim = geheimGevonden;
