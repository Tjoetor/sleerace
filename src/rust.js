// Rustiger startscherm (23 dec, Andy: "Cleaner design van UX/UI. Nu is het rommelig"; ontwerp goedgekeurd op het canvas "Sleddor lettertype en schermen").
// De losse knoppen naast de slee (rad, dagopdrachten, goud) gaan samen achter één knop VANDAAG, met een rood bolletje als er iets klaarstaat.
// VANDAAG gaat open op je tweede dag (pad.js); tot dan staat er een slot op, met MORGEN eronder. Onder een streepje staat wat er deze week loopt: de expeditie en de competitie.
// De kaart heeft een eigen knop (padhud.js), want die is er altijd.
// De oude knoppen blijven bestaan (verborgen): main.js tekent ze zoals altijd, deze lijst kijkt mee en klikt ze aan. Zo verandert er niets aan hoe ze werken.
import { LANG } from './i18n.js';
import { SLOT } from './padhud.js';
const tt = (nl, en) => (LANG === 'en' ? en : nl);
const RIJ = [
  ['sRad', tt('Rad', 'Wheel'), tt('Elke dag draaien', 'Spin every day')],
  ['sDag', tt('Dagopdracht', 'Daily tasks'), tt('Drie per dag', 'Three a day')],
  ['sGoud', tt('Goud', 'Gold'), tt('Gouden pistes', 'Golden slopes')],
];
//   open() = mag VANDAAG al open?; dicht() = er wordt op het slot getikt; week() -> [{ id, naam, zin, beeld of ico, ga() }] wat er deze week loopt
export function createVandaagKnop({ $, open = () => true, dicht: opSlot = () => {}, week = () => [] }) {
  const scr = $('startScr'), knop = document.createElement('button'), pop = document.createElement('div');
  knop.id = 'sVandaag'; knop.className = 'zij'; knop.setAttribute('aria-label', tt('Vandaag', 'Today'));
  knop.innerHTML = '<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8.5 3v4M15.5 3v4M9 15l2 2 4-4"/></svg></span><b></b><em></em>' + SLOT;
  scr.appendChild(knop);
  pop.className = 'pop ui hide'; pop.id = 'vdPop';
  pop.innerHTML = '<div class="blad"><header><h3>' + tt('Vandaag', 'Today') + '</h3><button class="sluit ico" aria-label="' + tt('Sluiten', 'Close') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div class="in"><div id="vdLijst"></div><div id="vdWeek"></div></div></div>';
  scr.parentNode.insertBefore(pop, scr.nextSibling);
  const lijst = pop.querySelector('#vdLijst'), dicht = () => pop.classList.add('hide');
  const zichtbaar = (b) => b && !b.classList.contains('hide');
  let W = [];
  function teken() {
    const mag = open(); let n = 0; knop.classList.toggle('dicht', !mag); knop.querySelector('b').textContent = mag ? tt('VANDAAG', 'TODAY') : tt('MORGEN', 'TOMORROW');
    lijst.innerHTML = RIJ.filter(([id]) => zichtbaar($(id))).map(([id, naam, zin]) => {
      const b = $(id), em = (b.querySelector('em') || {}).textContent || '', ico = (b.querySelector('span') || {}).innerHTML || '', sub = id === 'sRad' ? b.querySelector('b').textContent : '';
      if (em) n++;
      return `<button class="vdRij${id === 'sRad' ? ' rad' : ''}" data-id="${id}"><span class="vdIco">${ico}</span><span class="vdTxt"><b>${naam}${sub ? ` <i>${sub}</i>` : ''}</b><small>${zin}</small></span>${em ? `<em>${em}</em>` : ''}</button>`;
    }).join('');
    W = week(); pop.querySelector('#vdWeek').innerHTML = W.length ? `<h4>${tt('Deze week', 'This week')}</h4><div>${W.map((q, i) => `<button class="vdRij" data-w="${i}"><span class="vdIco${q.beeld ? ' beeld' : ' los'}"${q.beeld ? ` style="background-image:url(${q.beeld})"` : ''}>${q.beeld ? '' : q.ico}</span><span class="vdTxt"><b>${q.naam}</b><small>${q.zin}</small></span></button>`).join('')}</div>` : '';
    if (!mag) n = 0; knop.querySelector('em').textContent = n || ''; knop.classList.toggle('klaar', n > 0);
  }
  knop.addEventListener('click', () => { teken(); if (!open()) { opSlot(); return; } pop.classList.remove('hide'); });
  pop.querySelector('.sluit').addEventListener('click', dicht);
  pop.addEventListener('click', (e) => { if (e.target === pop) { dicht(); return; } const w = e.target.closest('[data-w]'); if (w) { dicht(); W[+w.dataset.w].ga(); return; } const r = e.target.closest('[data-id]'); if (!r) return; dicht(); $(r.dataset.id).click(); });
  // het bolletje op de knop volgt de oude knoppen
  const kijk = new MutationObserver(() => { clearTimeout(kijk.t); kijk.t = setTimeout(teken, 50); });
  for (const [id] of RIJ) { const b = $(id); if (b) kijk.observe(b, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] }); }
  const buit = document.querySelector('#endScr .buit'); if (buit) buit.dataset.kop = RUST.kop;
  for (const [id, zin] of [['resComp', tt('punten voor de weekcompetitie', 'points for the weekly league')], ['ePrijs', tt('erbij in je prijzenkast', 'added to your trophy case')], ['eKist', tt('voor de kist van je ploeg', 'for your team’s chest')]]) { const b = $(id); if (b) b.dataset.uit = zin; }
  teken();
  return { teken };
}
// teksten op het eindscherm: elke beloning zegt waarvoor ze dient (Andy: "Rewards: duidelijker aangeven waar die voor dienen")
export const RUST = {
  nogEens: tt('NOG EENS', 'AGAIN'),
  kop: tt('JE VERDIENDE', 'YOU EARNED'),
  muntUitleg: `<small>${tt('munten: koop sleeën en onderdelen in Mijn sleeër', 'coins: buy sleds and parts in My rider')}</small>`,
  radUitleg: `<small>${tt('Het rad van vandaag staat klaar', 'Today’s wheel is ready')}</small>`,
  uitdagingen: tt('UITDAGINGEN', 'CHALLENGES'), aanZet: tt('JIJ AAN ZET', 'YOUR TURN'), stuurTerug: tt('STUUR JE TIJD TERUG', 'SEND YOUR TIME BACK'), wachten: tt('WACHTEN', 'WAITING'),
  teKloppen: tt('te kloppen', 'to beat'), jijWon: tt('jij won met', 'you won with'), jouwTijd: tt('jouw tijd', 'your time'), nogNiemand: tt('Nog niemand', 'Nobody yet'),
  nAanZet: (n) => tt(n + ' aan zet', n + ' your turn'), alle: (n) => tt('ALLE ' + n + ' ›', 'ALL ' + n + ' ›'),
  nietsAanZet: tt('Je bent nergens aan zet. Daag iemand uit!', 'It is not your turn anywhere. Challenge someone!'), niemandWacht: tt('Niemand wacht op jou.', 'Nobody is waiting on you.'),
};
