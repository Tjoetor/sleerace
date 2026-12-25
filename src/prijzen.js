// Prijzenkast (20 dec, uit Sleddor): grappige prestaties die je verdient door te spelen. Niets te koop, niets te verliezen: een prijs blijft,
// en geen enkele maakt je slee sneller. Bewaard per toestel in localStorage sleerace.prijzen = { won: { id: 1 }, n: { teller: aantal }, p: [pistes] }
// (de accounts sturen een kopie naar de server, zoals alle sleutels 'sleerace.*').
import { t } from './i18n.js';
import { laatstBergen, laatstLees } from './laatst.js';

const KEY = 'sleerace.prijzen';
export const WERELDEN = ['noord', 'japan', 'vulkaan'];
// [id, naam, hoe, teller (optioneel), doel]
export const PRIJZEN = [
  ['eerste', 'Eerste afdaling', 'Kom één keer over de finish.'],
  ['winst', 'Eerste overwinning', 'Win een race.'],
  ['comeback', 'Van laatste naar eerste', 'Lig ergens laatste en win toch.'],
  ['schoon', 'Foutloos', 'Win zonder één crash.'],
  ['raket', 'Raket', 'Haal 150 km/u.'],
  ['vlieger', 'Vliegenier', 'Spring 90 meter ver.'],
  ['duwer', 'Bergbewaker', 'Duw 10 sleeën van de berg.', 'duw', 10],
  ['werper', 'Scherpschutter', 'Raak 10 sleeën met een bal.', 'raak', 10],
  ['vanger', 'Sleevanger', 'Pak 5 keer je weggeschoten slee terug.', 'gepakt', 5],
  ['lifter', 'Liftje', 'Lift 3 keer mee achterop een andere slee.', 'achterop', 3],
  ['durfal', 'Durfal', 'Neem 10 keer de binnenweg.', 'short', 10],
  ['spook', 'Spookjager', 'Versla je eigen spookrit.'],
  ['duel', 'Uitdaging gewonnen', 'Versla de rit die een vriend je stuurde.'],
  ['duel10', 'Schrik van de familie', 'Versla 10 ritten van vrienden.', 'duels', 10],
  ['beker', 'Bekerwinnaar', 'Win een beker in het kampioenschap.'],
  ['reiziger', 'Wereldreiziger', 'Finish in Lapland, Japan en op de Vulkaan.', 'werelden', 3],
  ['kenner', 'Pistekenner', 'Finish op elke piste.', 'pistes', 0],
  ['baas', 'Baas over de baas', 'Versla een baas.', 'bazen', 1],
  ['bazen4', 'Bazenschrik', 'Versla vier bazen.', 'bazen', 4],
  ['bazen8', 'Koning van de bergen', 'Versla acht bazen.', 'bazen', 8],
  ['bazen10', 'Baas boven baas', 'Versla tien bazen.', 'bazen', 10],
  ['goud', 'Goudkoorts', 'Finish op een gouden piste.', 'goud', 1],
  ['munten', 'Geen munt gemist', 'Pak alle munten op een gouden piste.'],
  ['goudberg', 'Gouden berg', 'Finish op alle gouden pistes van een berg.', 'goudberg', 1],
  ['goud60', 'Alles wat blinkt', 'Finish op zestig gouden pistes.', 'goud', 60],
  ['laatst', 'Niemand krijgt je beet', 'Win Laatste Slee.', 'laatst', 1],
  ['laatst3', 'Glad als een aal', 'Win Laatste Slee drie keer op rij.', 'laatstrij', 3],
  ['laatst10', 'De allerlaatste slee', 'Win Laatste Slee op tien bergen.', 'laatst', 10],
  ['goud10', 'Goudhamster', 'Rij op tien pistes onder de gouden tijd.', 'medgoud', 10],
  ['baastijd', 'Sneller dan de baas', 'Rij op vijf pistes sneller dan de baas.', 'medbaas', 5],
  ['record', 'Wereldrecord', 'Word op een piste de snelste van de wereld.'],
  ['terug', 'Teruggepakt', 'Pak je plaats terug van wie je voorbijging.'],
  ['dagwin', 'Dagwinnaar', 'Wees de snelste op de piste van de dag.'],
  ['week', 'Kampioen van de week', 'Word eerste in de weekcompetitie.'],
  ['yeti', "Bij de yeti's", 'Bereik de hoogste divisie.'],
];
// een trofee per feestspel (deel 3 van het pad, 23 dec): je eerste overwinning. Bewaard bij de prijzen als won['tro-' + id]; beelden: docs/assets/kast/<id>.webp
export const TROFEEEN = ['feest', 'ballon', 'kroon', 'bowling', 'massa', 'laatst'];
const load = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && typeof o === 'object') return { won: o.won && typeof o.won === 'object' ? o.won : {}, n: o.n && typeof o.n === 'object' ? o.n : {}, p: Array.isArray(o.p) ? o.p : [] }; } catch (e) { /* kapot */ } return { won: {}, n: {}, p: [] }; };
const save = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* geen opslag */ } };
const bazen = () => { try { return Object.values(JSON.parse(localStorage.getItem('sleerace.bazen')) || {}).filter((n) => n > 0).length; } catch (e) { return 0; } };   // hoeveel verschillende bazen je al versloeg (beker.js)
const goudbergen = () => { try { return Object.keys(JSON.parse(localStorage.getItem('sleerace.goudberg')) || {}).length; } catch (e) { return 0; } };
const treden = (m) => { try { return Object.values(JSON.parse(localStorage.getItem('sleerace.medailles')) || {}).filter((x) => x >= m).length; } catch (e) { return 0; } };   // op hoeveel pistes haalde je minstens deze trede van de tijdladder (ladder.js)
const verslagen = (o) => Math.max(o.n.duels || 0, o.won.duel ? 1 : 0);   // zoveel ritten van vrienden versloeg je (duels.js zegt welke nieuw zijn)
const heeftTro = (o, id) => !!o.won['tro-' + id] || (id === 'laatst' && (!!o.won.laatst || laatstBergen() > 0));
const count = (o, k, ids) => (k === 'duels' ? verslagen(o) : k === 'bazen' ? bazen() : k === 'medgoud' ? treden(3) : k === 'medbaas' ? treden(4) : k === 'laatst' ? laatstBergen() : k === 'laatstrij' ? laatstLees().top || 0 : k === 'goud' ? o.p.filter((p) => /^goud/.test(p)).length : k === 'goudberg' ? goudbergen() : k === 'werelden' ? WERELDEN.filter((w) => o.p.includes(w)).length : k === 'pistes' ? o.p.filter((p) => ids.includes(p)).length : o.n[k] || 0);

// raceIds: alle racepistes (voor Pistekenner). Tijdens een race: ev(naam) bij elke gebeurtenis van de speler; aan de finish: einde(ctx).
export function createPrijzen(raceIds) {
  const ids = () => (typeof raceIds === 'function' ? raceIds() : raceIds), doel = (id, g) => (id === 'kenner' ? ids().length : g);
  let race = null;
  return {
    start() { race = { duw: 0, raak: 0, gepakt: 0, achterop: 0, laatst: false }; },
    ev(e) { if (!race) return; if (e === 'pushOff') race.duw++; else if (e === 'raak') race.raak++; else if (e === 'gepakt') race.gepakt++; else if (e === 'achterop') race.achterop++; },
    // elk beeld tijdens de race: lag je ergens laatste (voor Van laatste naar eerste)
    plaats(rank, of, sec) { if (race && sec > 3 && of > 2 && rank >= of) race.laatst = true; },
    // ctx: { piste, place, of, finished, crashes, topKmh, jump, short, spook: spookEnd, cupWon }. Geeft de namen van de nieuwe prijzen.
    einde(c) {
      if (!race) return [];
      const o = load(), r = race, fresh = []; race = null;
      for (const k of ['duw', 'raak', 'gepakt', 'achterop']) o.n[k] = (o.n[k] || 0) + r[k];
      if (c.short) o.n.short = (o.n.short || 0) + 1;
      if (c.finished && c.piste && !o.p.includes(c.piste)) o.p.push(c.piste);
      const won = c.finished && c.place === 1 && c.of > 1;
      const now = { eerste: c.finished, winst: won, comeback: won && r.laatst, schoon: won && !c.crashes, raket: c.topKmh >= 150, vlieger: c.jump >= 90,
        spook: !!(c.spook && c.spook.versla && !c.spook.duel), duel: !!(c.spook && c.spook.versla && c.spook.duel), beker: !!c.cupWon, munten: !!c.alleMunten };
      for (const [id, naam, , k, g] of PRIJZEN) {
        if (o.won[id]) continue;
        if (k ? count(o, k, ids()) >= doel(id, g) : now[id]) { o.won[id] = Date.now(); fresh.push(t(naam)); }
      }
      save(o); return fresh;
    },
    // na een gevecht met een baas: welke bazenprijzen komen erbij
    bazen() { const o = load(), fresh = []; for (const [id, naam, , k, g] of PRIJZEN) if (((k === 'bazen' && bazen() >= g) || (k === 'goudberg' && goudbergen() >= g)) && !o.won[id]) { o.won[id] = Date.now(); fresh.push(t(naam)); } if (fresh.length) save(o); return fresh; },
    // één prijs los geven (de beker: pas bekend na de laatste race van het kampioenschap)
    geef(id) { const o = load(), pr = PRIJZEN.find((x) => x[0] === id); if (!pr || o.won[id]) return null; o.won[id] = Date.now(); save(o); return t(pr[1]); },
    // n nieuwe gewonnen uitdagingen: telt ze op, en geeft de namen van de prijzen die erbij komen
    duels(n) { const o = load(), fresh = []; o.n.duels = verslagen(o) + n; for (const [id, naam, , k, g] of PRIJZEN) if (k === 'duels' && !o.won[id] && o.n.duels >= g) { o.won[id] = Date.now(); fresh.push(t(naam)); } save(o); return fresh; },
    verslagen: () => verslagen(load()),
    // je eerste overwinning in een feestspel: true = de trofee is nieuw
    trofee(id) { const o = load(); if (!TROFEEEN.includes(id) || heeftTro(o, id)) return false; o.won['tro-' + id] = Date.now(); save(o); return true; },
    trofeeen: () => { const o = load(); return TROFEEEN.map((id) => ({ id, op: heeftTro(o, id) })); },
    aantal: () => { const o = load(); return PRIJZEN.filter(([id]) => o.won[id]).length; },
    rijen() {
      const o = load();
      return PRIJZEN.map(([id, naam, hoe, k, g]) => ({ id, naam: t(naam), hoe: t(hoe), won: !!o.won[id], stand: k && !o.won[id] ? Math.min(doel(id, g), count(o, k, ids())) + '/' + doel(id, g) : '' }));
    },
  };
}
