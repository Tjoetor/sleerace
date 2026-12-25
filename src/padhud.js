// Eén pad met sterren op het scherm (23 dec 2026). Andy: "Duidelijke journey aangeven. Wat unlocked wanneer.", "Waar dienen de sterren voor?", "ik begrijp het spel zelf niet meer".
//   startscherm  links de knop KAART met een beeld van je verste berg, en hoeveel sterren je al hebt van wat er voor het volgende nodig zijn
//   sloten       alles wat nog dicht is, zegt in dezelfde woorden hoeveel sterren er nog ontbreken
//   eindscherm   de drie sterren van deze piste, hoeveel je tekortkomt voor de gouden tijd, en daarna de kroon van de baas
//   NIEUW        wat opengaat, zie je één keer groot: één zin en één knop die er meteen heen gaat
//   MOMENTEN     op hetzelfde scherm (deel 3): een volle berg met zijn 200 munten, en de trofee van je eerste overwinning in een feestspel. Een kist opent in 3D (kistscherm.js)
// De regels en de getallen staan in pad.js, de sterren in doelen.js; hier staat alleen wat je ziet.
import { t, dec } from './i18n.js';
import * as PAD from './pad.js';
import { starsOf, totalStars, sterTekst, kroonOp, STAR } from './doelen.js';
import { nogTot, tijden } from './ladder.js';
import { ik } from './iconen.js';
export const SLOT = ik('slot', 'slot');
const esc = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const sec = (d) => dec(d) + ' s';

//   h: { $, basis, snd, hap, ico, munt (svg), fmt, berg(id) -> { id, naam, kleur, pistes } of null, bergVan(piste), vol(berg) -> alle sterren?, bergen(), baas(piste) -> { id, naam }, feest(n), meld(tekst), kaart(),
//        naar(id), vandaag() -> de dag van vandaag, tricks() -> hoeveel tricks er open zijn, verdien(n), kist(o), bezig() -> staat er al een ander scherm open? }
export function createPadHud(h) {
  const { $, snd, hap } = h;
  // alles wat op het pad ligt: hoe het heet, hoe het eruitziet, en wat het is in één zin
  const MODI = {
    beker: { naam: t('BEKER'), ico: h.ico.beker, kleur: '#ffb21f', grond: '#2a7de1', zin: t('Rij de pistes van een berg na elkaar en win de beker.') },
    vrij: { naam: t('VRIJ'), ico: h.ico.vrij, kleur: '#2fb8ff', zin: t('Rij zonder tegenstanders en zoek de kristallen.') },
    feest: { naam: t('FEEST'), ico: h.ico.feest, kleur: '#ff5a9e', zin: t('Sneeuwballen, ballonnen, bowling en Laatste Slee.') },
    week: { naam: t('DEZE WEEK'), ico: h.ico.week, kleur: '#8a6bff', zin: t('Elke week een expeditie en een competitie. Je vindt ze bij VANDAAG.') },
    ster: { naam: t('Sterrenbeker'), ico: h.ico.beker, kleur: '#ffb21f', grond: '#5b46c9', zin: t('De geheime beker, tegen de snelste sleeën.') },
    vandaag: { naam: t('VANDAAG'), ico: h.ico.vandaag, kleur: '#e5352b', zin: t('Elke dag een rad, een nieuwe piste en drie opdrachten.') },
    truc: { naam: t('TRICKS'), ico: `<img class="tk" src="${h.basis}trucs/salto.webp" alt="">`, kleur: '#2fb8ff', zin: t('Met kristallen uit VRIJ krijg je nieuwe tricks en sporen. Kies ze in Mijn sleeër.') },
    uitleg: { naam: t('JE EERSTE STER!'), ico: STAR(true), kleur: '#2f8cf0', zin: t('Elke piste heeft er drie. Met sterren open je nieuwe bergen en spellen.'), knop: 'OK' },
    oud: { naam: t('STERREN OPENEN HET PAD'), ico: STAR(true), kleur: '#2f8cf0', zin: t('Elke piste heeft er drie: het podium, winnen en de gouden tijd. Alles wat je had, blijft open.'), knop: 'OK' },
  };
  const KIST = (n) => `<img class="kI" src="${h.basis}kist/${n}.webp" alt="">`, soortKist = (n) => (n >= 78 ? 3 : n >= 60 ? 2 : 1);
  function wat(id) {
    if (PAD.isKist(id)) { const q = PAD.PAD.find((x) => x.id === id); return { id, naam: t('Kist met munten'), lid: t('een kist'), ico: KIST(soortKist(q.n)), kleur: '#ffb21f', munt: q.munt, kist: soortKist(q.n) }; }
    if (MODI[id]) return { id, lid: MODI[id].naam, knop: t('PROBEREN!'), ...MODI[id] }; const b = h.berg(id), q = h.baas(b.pistes[0]);
    return { id, naam: b.naam, lid: t('de {0}', b.naam), kleur: b.kleur, beeld: `${h.basis}kaart/${id}.webp`, zin: t('{0} nieuwe pistes, en bovenaan wacht {1}.', b.pistes.length, q.naam), knop: t('ERHEEN!'), berg: true };
  }
  const nogTekst = (n) => t(n === 1 ? 'Nog 1 ster' : 'Nog {0} sterren', n);

  // ---- sloten
  const nog = (id) => (PAD.padOpen(id, totalStars()) ? 0 : Math.max(1, PAD.nodig(id) - totalStars()));   // zoveel sterren ontbreken er nog; 0 = open
  const stand = (id) => `<span class="mSter">${STAR(true)}</span><b>${totalStars()}/${PAD.nodig(id)}</b>`;   // op het startscherm, bij wat dicht is
  function zeg(id) { const q = wat(id); h.meld(t('{0} gaat open met {1} sterren. {2}!', q.naam, PAD.nodig(id), nogTekst(nog(id)))); snd.ev('kopKwijt'); hap.ask('bonk'); }

  // ---- het startscherm: de knop KAART, met wat er het eerst opengaat
  const knop = $('sPad'); knop.addEventListener('click', () => h.kaart());
  function teken() {
    // het beeld is de verste berg die open is. Vroeger stond hier wat er het eerst opengaat, met een slot erop: naast het woord KAART las dat alsof de kaart zelf dicht was (25 dec)
    const st = totalStars(), v = PAD.volgende(st), q = v && wat(v.id), berg = h.bergen().filter((b) => PAD.padOpen(b.id, st)).pop() || h.bergen()[0];
    knop.innerHTML = `<span style="--k:${berg.kleur};background-image:url(${h.basis}kaart/${berg.id}.webp)"><i>${STAR(true)}${v ? `${st}/${v.n}` : st}</i></span><b>${t('KAART')}</b>`;
    knop.setAttribute('aria-label', t('KAART') + (v ? ': ' + nogTekst(v.nog) + ', ' + q.naam : ''));
  }

  // ---- het eindscherm: de drie sterren, en daaronder de kroon. s = wat raceSter teruggaf (doelen.js); null = deze rit telt niet voor sterren
  let nr = 0;
  function eind(piste, s, tijd) {
    const el = $('resDoel'), rij = $('resSter'), wie = ++nr; el.classList.add('hide'); rij.classList.add('hide'); if (!s) return; const q = h.baas(piste);
    const klok = (x) => h.fmt(x), mist = nogTot(piste, 3, tijd), tekort = nogTot(piste, 4, tijd), kroon = kroonOp(piste);
    el.innerHTML = [0, 1, 2].map((k) => `<span class="${s.nu[k] ? 'on' : ''}${s.nieuw.includes(k) ? ' new' : ''}">${STAR(s.nu[k])}<b>${sterTekst(piste, k, klok)}</b>${k === 2 && !s.nu[2] && mist ? `<small>${t('nog {0}', sec(mist))}</small>` : ''}</span>`).join('')
      + (s.nu[2] && q && tijden(piste) ? `<p class="${kroon ? 'on' : ''}${s.kroon ? ' new' : ''}">${h.ico.kroon}<b>${t('Sneller dan {0}', esc(q.naam))}</b>${kroon ? '' : `<small>${t('nog {0}', sec(tekort))}</small>`}</p>` : '');
    el.className = '';
    // elke nieuwe ster ploft er apart in: één, twee, drie
    s.nieuw.forEach((k, i) => { const e = el.children[k]; e.style.setProperty('--w', 0.45 + i * 0.38 + 's'); setTimeout(() => { if (wie !== nr) return; snd.ev('goudmunt' + (4 + i * 2)); hap.ask('bonk'); }, 520 + i * 380); });
    if (s.kroon) setTimeout(() => { if (wie !== nr) return; snd.ev('baas:boos:' + q.id); snd.ev('radwin'); h.feest(90); hap.ask('boem'); }, 620 + s.nieuw.length * 380);
    if (!s.nieuw.length) return;
    // en waarvoor ze dienen: de rij in de kaart JE VERDIENDE
    const st = totalStars(), los = PAD.PAD.filter((x) => x.n <= st && x.n > st - s.nieuw.length && !PAD.gezien(x.id)).pop(), v = PAD.volgende(st), b = h.bergVan(piste), vol = b && h.vol(b) && !PAD.gezien('vol-' + b.id);
    rij.innerHTML = `${STAR(true)}<b>+${s.nieuw.length}</b><small>${vol ? t('{0}: alle sterren!', esc(b.naam)) : los ? (PAD.isKist(los.id) ? t('Er staat een kist klaar!') : t('{0} is open!', esc(wat(los.id).naam))) : v ? t(v.nog === 1 ? 'nog 1 ster voor {0}' : 'nog {0} sterren voor {1}', ...(v.nog === 1 ? [esc(wat(v.id).lid)] : [v.nog, esc(wat(v.id).lid)])) : t('samen {0} sterren', st)}</small>`; rij.classList.remove('hide');
  }
  $('resSter').addEventListener('click', () => h.kaart());

  // ---- NIEUW: één scherm per ding dat opengaat
  const pop = document.createElement('div'); pop.id = 'nieuwScr'; pop.className = 'pop ui hide'; pop.innerHTML = '<div class="nS" aria-hidden="true"></div><div class="nI"></div>'; $('endScr').parentNode.insertBefore(pop, $('endScr').nextSibling);
  let rij = [], nu = '', klaar = null, kisten = [];
  const dicht = () => { pop.classList.add('hide'); nu = ''; teken(); };
  // alle kisten die klaarstaan, gaan samen open: één kist met alles erin. Wie al veel sterren had, krijgt dus geen rij schermen
  function kistOpen() {
    const l = kisten.map(wat); kisten = []; if (!l.length) return false; PAD.zag(...l.map((q) => q.id));
    h.kist({ naam: t('KIST!'), roep: t('VOOR JOU!'), kist: Math.max(...l.map((q) => q.kist)), munt: l.reduce((n, q) => n + q.munt, 0), slee: false, leden: [] }); return true;
  }
  function toon() {
    nu = rij.shift() || ''; if (!nu) { dicht(); if (kistOpen()) { klaar = null; return; } const k = klaar; klaar = null; if (k) k(); return; }
    const los = typeof nu !== 'string', q = los ? nu : wat(nu), geen = nu === 'uitleg' || nu === 'oud'; if (los) { if (q.zag) PAD.zag(...q.zag); if (q.munt) h.verdien(q.munt); } else PAD.zag(nu); pop.style.setProperty('--k', q.kleur); pop.style.setProperty('--g', q.grond || q.kleur);
    pop.querySelector('.nI').innerHTML = `${geen ? '' : `<span class="doek">${los ? q.doek : t('NIEUW')}</span>`}<div class="nB${q.beeld ? ' beeld' : ''}${q.img ? ' los' : ''}${q.goud ? ' goud' : ''}"${q.beeld ? ` style="background-image:url(${q.beeld})"` : ''}>${q.img ? `<img src="${q.img}" alt="">` : q.beeld ? '' : q.ico}<em>${SLOT}</em></div><h2 style="--w:${Math.max(9, ...q.naam.replace(/-/g, '- ').split(' ').map((x) => x.length))}">${esc(q.naam)}</h2><p>${esc(q.zin)}</p>${q.munt ? `<div class="nM">${h.munt}<b>+${q.munt}</b></div>` : ''}<button class="groot" data-n="ja">${q.knop}</button>${los || q.knop === 'OK' ? '' : `<button class="nL" data-n="nee">${t('Later')}</button>`}`;
    pop.classList.toggle('open', geen || los); pop.classList.remove('hide'); pop.style.animation = 'none'; pop.getBoundingClientRect(); pop.style.animation = '';
    snd.ev('starline'); hap.ask('goed'); const wie = nu; setTimeout(() => { if (nu === wie && !pop.classList.contains('hide')) { snd.ev(q.munt ? 'radjackpot' : 'radwin'); hap.ask('boem'); if (los) h.feest(q.munt ? 90 : 60); } }, 620);
  }
  pop.addEventListener('click', (e) => { const b = e.target.closest('[data-n]'); if (!b) return; const id = nu, ga = typeof id === 'string' && b.dataset.n === 'ja' && wat(id).knop !== 'OK'; if (ga) { rij = []; klaar = null; kisten = []; dicht(); h.naar(id); } else toon(); });
  // is er iets opengegaan dat je nog niet zag? Dan komt het nu; na = wat er daarna mag gebeuren. Geeft terug of er iets te zien is
  function nieuw(na = null) {
    if (!pop.classList.contains('hide') || h.bezig()) return true; const st = totalStars(), o = PAD.lees(), l = PAD.nieuw(st), vol = h.bergen().filter((b) => h.vol(b) && !PAD.gezien('vol-' + b.id)); rij = l.filter((id) => !PAD.isKist(id)); kisten = l.filter(PAD.isKist);
    if (!PAD.gezien('uitleg') && (o.oud || st > 0)) {
      PAD.zag('uitleg'); if (!o.oud) { rij = ['uitleg']; kisten = []; klaar = na; toon(); return true; }   // je eerste ster: alleen dat. Wat er al openging, komt de volgende keer
      rij.unshift('oud');
    }
    if (!o.oud && !PAD.gezien('vandaag') && PAD.vandaagOpen(h.vandaag())) rij.push('vandaag');
    if (!PAD.gezien('truc') && h.tricks() > 1) rij.push('truc');   // wie al kristallen had toen de tricks erbij kwamen
    if (vol.length) rij.push({ doek: t('VOLLE BERG'), naam: vol.length > 1 ? t('{0} volle bergen', vol.length) : vol[0].naam, kleur: vol[0].kleur, beeld: `${h.basis}kaart/${vol[0].id}.webp`, goud: true, munt: PAD.VOL * vol.length, zag: vol.map((b) => 'vol-' + b.id), knop: t('PAK!'),
      zin: vol.length > 1 ? t('Al hun sterren zijn van jou. Ze staan nu met een gouden rand op de kaart.') : t('Alle {0} sterren zijn van jou. De berg staat nu met een gouden rand op de kaart.', vol[0].pistes.length * 3) });
    if (!rij.length) return kistOpen(); klaar = na; toon(); return true;
  }
  // één moment op zichzelf: q = { doek, naam, zin, img, kleur, grond, knop }
  function moment(q) { if (!pop.classList.contains('hide')) { rij.push(q); return; } rij = [q]; kisten = []; toon(); }
  return { wat, nog, nogTekst, stand, zeg, teken, eind, nieuw, moment, leeg: () => { nr++; $('resSter').classList.add('hide'); }, get open() { return !pop.classList.contains('hide'); }, sterren: (id) => starsOf(id).map(STAR).join('') };
}
