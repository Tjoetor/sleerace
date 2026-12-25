// Onderdelen uit de winkel die je ziet (17 dec 2026): welke er bestaan, hoe ze over het net gaan en wat de computer-sleeën dragen.
// Los van three: ook het rekenwerk (sim.js) en de tests gebruiken dit. De vormen zelf staan in gear3d.js.
export const GEAR_FILE = 'onderdelen.glb';
export const NO_GEAR = { slee: 'slee0', boots: 'boot0', hoofd: 'hoofd0', pak: 'pak0', vorm: 'vorm0' };
// De gekke sleeën (23 dec; vormen: sleeen3d.js). Alleen uiterlijk: wat je slee kan, blijft van het onderdeel dat je draagt.
// De volgorde ligt vast, want online gaat enkel de plaats in deze rij mee (één letter). Een nieuwe komt altijd achteraan.
export const VORMEN = ['doos', 'donut', 'banaan', 'hotdog', 'pizza', 'eend', 'bad', 'slak', 'bed', 'haai', 'kroko', 'arren', 'auto', 'piano', 'raket', 'eenhoorn', 'piraat', 'draak', 'monster', 'koets',
  'skislee', 'kruiwagen', 'ketel', 'ijsblok', 'tapijt', 'hoorn', 'zwaan', 'kampioen', 'bot', 'ufo',
  'rendier', 'schat', 'bella', 'sarco', 'dinoei', 'ijsje', 'kermisspook'];
const LETTER = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const OK = { slee: /^slee[0-3]$/, boots: /^boot[0-3]$/, hoofd: /^hoofd[0-3]$/, pak: /^pak[01]$/, vorm: new RegExp(`^(vorm0|${VORMEN.join('|')})$`) };
// alleen geldige onderdelen doorlaten (komt ook van andere toestellen binnen)
export const cleanGear = (g) => { const o = { ...NO_GEAR }; if (g && typeof g === 'object') for (const k in OK) if (typeof g[k] === 'string' && OK[k].test(g[k])) o[k] = g[k]; return o; };
export const gearKey = (g) => (g ? g.slee + g.boots + g.hoofd + (g.pak || 'pak0') + (g.vorm || 'vorm0') : '');
// kort over het net: drie cijfers ("203" = slee2, boot0, hoofd3), met het kerstpak een vierde ("2031"). Zonder pak blijven het er drie,
// zodat een toestel met een oudere versie je onderdelen nog ziet. Op een gekke slee komt daar nog een letter achter ("2030j" = haai).
export const gearCode = (g) => { const c = cleanGear(g); const v = VORMEN.indexOf(c.vorm); return c.slee.slice(-1) + c.boots.slice(-1) + c.hoofd.slice(-1) + (v >= 0 ? c.pak.slice(-1) + LETTER[v] : c.pak === 'pak1' ? '1' : ''); };
export const gearFromCode = (s) => (typeof s === 'string' && /^[0-3]{3}([01][a-zA-Z]?)?$/.test(s) ? { slee: 'slee' + s[0], boots: 'boot' + s[1], hoofd: 'hoofd' + s[2], pak: 'pak' + (s[3] || '0'), vorm: VORMEN[LETTER.indexOf(s[4] || ' ')] || 'vorm0' } : null);
// computer-sleeën: vast uit hun nummer, zodat elk toestel hetzelfde ziet. Ongeveer de helft heeft iets bijzonders per soort.
const BOTVORM = ['bad', 'haai', 'banaan', 'bed', 'auto', 'eend', 'doos', 'piraat', 'pizza', 'monster', 'raket'];   // wat je bij de computer-sleeën ziet rijden (lichte vormen), en dus zelf wil hebben
export function botGear(n) {
  const h = (k) => { let x = Math.imul((n + 1) * 2654435761 >>> 0, k) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return x >>> 0; };
  const pick = (k) => { const x = h(k) % 7; return x < 3 ? x + 1 : 0; };
  return { slee: 'slee' + pick(3), boots: 'boot' + pick(5), hoofd: 'hoofd' + pick(7), pak: 'pak0', vorm: n % 3 === 1 ? BOTVORM[Math.floor(n / 3) % BOTVORM.length] : 'vorm0' };
}
// welke stukken van de houten slee blijven bij welke slee (naam van de stof in slee.glb): het touw blijft altijd
export const SLED_KEEP = { slee0: /./, slee1: /rope/i, slee2: /wood|rope/i, slee3: /rope/i };
export const wearsHelmet = (g) => !!g && (g.hoofd === 'hoofd1' || g.hoofd === 'hoofd2');
// Kerstmanpak (17 dec): kerstmuts, baard met krulsnor, riem en bontranden (kerst.glb, tools3d/blender/kerst.py), jas en broek rood, sjaal wit.
// Alleen uiterlijk. Met een helm op blijft de helm en valt de kerstmuts weg; de muts van het kind gaat altijd af.
export const KERST_FILE = 'kerst.glb';
export const wearsSanta = (g) => !!g && g.pak === 'pak1';
export const KERST_PARTS = { kmuts: 'Head', kbaard: 'Head', kriem: 'Spine02', kmouwL: 'LeftForeArm', kmouwR: 'RightForeArm' };   // vorm -> bot (kid2.js GEAR_BONES)
export const kerstLook = (look) => ({ ...(look || {}), jas: '#c8202a', broek: '#b51c26', sjaal: '#f4f2ec' });
// de kleur die een onderdeel krijgt: die van het kind (slee, muts), of als het niets koos de kleur van het plaatje in de winkel
// (rode bob, blauwe latten, gele lichte slee, blauwe aero-helm, rode crashhelm): je krijgt wat je op de kaart ziet.
const SLED_DEF = { slee1: '#d8322a', slee2: '#3b7fd4', slee3: '#ffc928' }, HELM_DEF = { hoofd1: '#2f74dc', hoofd2: '#d8322a' }, WOOD0 = '#c98a4b', MUTS0 = '#e8b54a';
export function gearTint(id, look) {
  if (id.startsWith('slee')) { const c = look && look.slee; return c && c !== WOOD0 ? c : SLED_DEF[id] || '#ffffff'; }
  if (id.startsWith('hoofd')) { const c = look && look.muts; return c && c !== MUTS0 ? c : HELM_DEF[id] || '#ffffff'; }
  return '#ffffff';
}
