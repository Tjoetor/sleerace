// Instellingen, Privacy (25 dec 2026, klaar voor de lancering): anoniem meetellen aan of uit (tel.js), de namen van anderen verbergen en melden (melden.js), en alles wissen wat het spel van je weet.
// Een naam in een uitdaging, een ploeg of een kamer kan je ook meteen aantikken: elk stukje pagina met data-wie opent hetzelfde venstertje.
// Wissen: je tijden en uitdagingen gaan van de server en dit toestel begint opnieuw, alsof je hier nooit speelde. Lukt de server niet meteen (geen internet), dan bewaart het spel enkel de nummers
// die weg moeten (sleerace.wisnog) en probeert het elke keer dat het opent opnieuw.
//   h: { $, esc, tel, hap, dev, sbord, duel (adressen), ids() (mijn uitdagingen op de server), mag() (mag er verkeer zijn?), konto() (ingelogd?), naarKonto(), nieuw() (namen opnieuw tekenen) }
import { LANG } from './i18n.js';
import { IK } from './iconen.js';
import { gezien, verberg, toon, verborgen } from './melden.js';
const tt = (nl, en) => (LANG === 'en' ? en : nl), NOG = 'sleerace.wisnog', HOU = 2200;
const WAAR = { kamer: tt('kamer', 'room'), duel: tt('uitdaging', 'challenge'), ploeg: tt('ploeg', 'team') };
export function createPrivacy(h) {
  const blad = (id, kop) => { const e = document.createElement('div'); e.className = 'pop ui hide'; e.id = id; e.innerHTML = `<div class="blad"><header><h3>${kop}</h3><button class="sluit ico" aria-label="${tt('Sluiten', 'Close')}">${IK.sluiten}</button></header><div class="in"></div></div>`; h.$('setPop').after(e); e.querySelector('.sluit').addEventListener('click', () => e.classList.add('hide')); return e; };
  const P = blad('privPop', 'Privacy'), N = blad('naamPop', ''), inP = P.querySelector('.in'), inN = N.querySelector('.in'), open = (e, aan = true) => e.classList.toggle('hide', !aan);

  function teken() {
    const l = gezien(), ik = h.konto();
    inP.innerHTML = (h.tel.aan ? `<section><div class="pvR"><b>${tt('Anoniem meetellen', 'Anonymous statistics')}</b><span class="seg"><button data-tel="0"${h.tel.telt ? '' : ' class="sel"'}>${tt('Uit', 'Off')}</button><button data-tel="1"${h.tel.telt ? ' class="sel"' : ''}>${tt('Aan', 'On')}</button></span></div><p>${tt('Zo zien we waar het spel hapert. Zonder je naam.', 'This shows us where the game stutters. Without your name.')}</p></section>` : '')
      + `<section><b>${tt('Namen van anderen', 'Names of others')}</b><p>${l.length ? tt('Geen leuke naam? Verberg hem. Wij kijken er dan ook naar.', 'Not a nice name? Hide it. We will look at it too.') : tt('Je speelde nog niet met anderen.', 'You have not played with others yet.')}</p>
        <div class="pvL">${l.map((x, i) => `<div class="pvR"><span${x.weg ? ' class="weg"' : ''}>${h.esc(x.weg ? x.schuil : x.naam)} <small>${x.weg ? tt('verborgen', 'hidden') : WAAR[x.waar] || ''}</small></span><button class="ghost" data-n="${i}">${x.weg ? tt('TOON', 'SHOW') : tt('VERBERG', 'HIDE')}</button></div>`).join('')}</div></section>`
      + `<section><b>${tt('Alles wissen', 'Erase everything')}</b><p>${ik ? tt('Je hebt een account. Verwijder dat eerst.', 'You have an account. Delete that first.') : tt('Je sterren, munten, sleeën, tijden en uitdagingen. Dat kan niet terug.', 'Your stars, coins, sleds, times and challenges. This cannot be undone.')}</p>
        ${ik ? `<button class="ghost breed" data-konto>${tt('NAAR MIJN ACCOUNT', 'GO TO MY ACCOUNT')}</button>` : `<button class="breed pvW"><i></i><span>${tt('HOUD INGEDRUKT', 'PRESS AND HOLD')}</span></button>`}</section>`;
    const w = inP.querySelector('.pvW'); if (w) houd(w);
  }
  inP.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.tel) { h.tel.zetAan(b.dataset.tel === '1'); teken(); }
    else if (b.dataset.n) { const x = gezien()[+b.dataset.n]; if (!x) return; if (x.weg) toon(x.naam); else verberg(x.naam, x.waar); h.nieuw(); teken(); }
    else if ('konto' in b.dataset) { open(P, false); h.naarKonto(); }
  });

  // ---- een naam aantikken
  document.addEventListener('click', (ev) => {
    const e = ev.target.closest && ev.target.closest('[data-wie]'); if (!e || ev.target.closest('button') || !e.dataset.wie || verborgen(e.dataset.wie)) return; ev.stopPropagation(); ev.preventDefault();
    const naam = e.dataset.wie, waar = e.dataset.waar || ''; N.querySelector('h3').textContent = naam; N.querySelector('h3').className = naam.length > 20 ? 'lang2' : naam.length > 16 ? 'lang' : '';
    inN.innerHTML = `<p>${tt('Geen leuke naam? Dan zie jij voortaan een andere, en wij kijken er ook naar.', 'Not a nice name? You will see another one from now on, and we will look at it too.')}</p><button class="breed">${tt('VERBERG DEZE NAAM', 'HIDE THIS NAME')}</button>`;
    inN.querySelector('button').addEventListener('click', () => { verberg(naam, waar); open(N, false); h.nieuw(); }); open(N);
  }, true);

  // ---- wissen: ruim twee tellen ingedrukt houden, want een kind tikt overal op
  function houd(b) {
    let t = 0; const los = () => { clearTimeout(t); t = 0; b.classList.remove('nu'); };
    b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); los(); b.classList.add('nu'); t = setTimeout(() => { b.disabled = true; b.querySelector('span').textContent = tt('GEWIST', 'ERASED'); h.hap.ask('bonk'); wis(); }, HOU); });
    for (const k of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(k, () => { if (!b.disabled) los(); }); b.addEventListener('contextmenu', (ev) => ev.preventDefault());
  }
  async function server(l) {   // wat weg moet: [{ dev, ids }]. Geeft terug wat nog niet lukte
    const rest = []; for (const x of l) { try { const v = (u, b) => fetch(u, { method: 'POST', body: JSON.stringify(b) }).then((r) => r.ok), ok = await v(h.sbord + '2/wis', { dev: x.dev }) && (!x.ids.length || await v(h.duel + 'wis', { ids: x.ids })); if (!ok) rest.push(x); } catch (e) { rest.push(x); } } return rest;
  }
  async function wis() {
    const l = [...nog(), { dev: h.dev, ids: h.ids() }], rest = h.mag() ? await Promise.race([server(l), new Promise((k) => setTimeout(k, 4000, l))]) : l;
    try {
      const uit = localStorage.getItem('sleerace.teluit'), taal = localStorage.getItem('sleerace.taal'); for (const k of Object.keys(localStorage)) if (k.startsWith('sleerace.')) localStorage.removeItem(k); sessionStorage.clear();
      if (uit) localStorage.setItem('sleerace.teluit', uit); if (taal) localStorage.setItem('sleerace.taal', taal); if (rest.length) localStorage.setItem(NOG, JSON.stringify(rest));
    } catch (e) { /* geen opslag: dan stond er ook niets */ }
    location.replace(location.pathname);
  }
  const nog = () => { try { const l = JSON.parse(localStorage.getItem(NOG)); return Array.isArray(l) ? l.filter((x) => x && /^[a-f0-9]{20}$/.test(x.dev) && Array.isArray(x.ids)) : []; } catch (e) { return []; } };
  if (nog().length && h.mag()) setTimeout(async () => { const rest = await server(nog()); try { if (rest.length) localStorage.setItem(NOG, JSON.stringify(rest)); else localStorage.removeItem(NOG); } catch (e) { /* geen opslag */ } }, 8000);
  return { open() { h.$('setPop').classList.add('hide'); teken(); open(P); } };
}
