// Rustiger startscherm (23 dec, Andy: "Cleaner design van UX/UI. Nu is het rommelig"; ontwerp goedgekeurd op het canvas "Sleddor lettertype en schermen").
// De losse knoppen naast de slee (rad, opdrachten, kaart, goud) gaan samen achter één knop VANDAAG, met een rood bolletje als er iets klaarstaat.
// De oude knoppen blijven bestaan (verborgen): main.js tekent ze zoals altijd, deze lijst kijkt mee en klikt ze aan. Zo verandert er niets aan hoe ze werken.
import { LANG } from './i18n.js';
const tt = (nl, en) => (LANG === 'en' ? en : nl);
const RIJ = [
  ['sRad', tt('Rad', 'Wheel'), tt('Elke dag draaien', 'Spin every day')],
  ['sDag', tt('Opdrachten', 'Quests'), tt('3 per dag', '3 a day')],
  ['sGoud', tt('Goud', 'Gold'), tt('Gouden pistes', 'Golden slopes')],
  ['sKaart', tt('Kaart', 'Map'), tt('Alle pistes', 'All slopes')],
];
export function createVandaagKnop({ $ }) {
  const scr = $('startScr'), knop = document.createElement('button'), pop = document.createElement('div');
  knop.id = 'sVandaag'; knop.className = 'zij'; knop.setAttribute('aria-label', tt('Vandaag', 'Today'));
  knop.innerHTML = '<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8.5 3v4M15.5 3v4M9 15l2 2 4-4"/></svg></span><b>' + tt('VANDAAG', 'TODAY') + '</b><em></em>';
  scr.appendChild(knop);
  pop.className = 'pop ui hide'; pop.id = 'vdPop';
  pop.innerHTML = '<div class="blad"><header><h3>' + tt('Vandaag', 'Today') + '</h3><button class="sluit ico" aria-label="' + tt('Sluiten', 'Close') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div class="in"><div id="vdLijst"></div></div></div>';
  scr.parentNode.insertBefore(pop, scr.nextSibling);
  const lijst = pop.querySelector('#vdLijst'), dicht = () => pop.classList.add('hide');
  const zichtbaar = (b) => b && !b.classList.contains('hide');
  function teken() {
    let n = 0;
    lijst.innerHTML = RIJ.filter(([id]) => zichtbaar($(id))).map(([id, naam, zin]) => {
      const b = $(id), em = (b.querySelector('em') || {}).textContent || '', ico = (b.querySelector('span') || {}).innerHTML || '', sub = id === 'sRad' ? b.querySelector('b').textContent : '';
      if (em) n++;
      return `<button class="vdRij${id === 'sRad' ? ' rad' : ''}" data-id="${id}"><span class="vdIco">${ico}</span><span class="vdTxt"><b>${naam}${sub ? ` <i>${sub}</i>` : ''}</b><small>${zin}</small></span>${em ? `<em>${em}</em>` : ''}</button>`;
    }).join('');
    knop.querySelector('em').textContent = n || ''; knop.classList.toggle('klaar', n > 0);
  }
  knop.addEventListener('click', () => { teken(); pop.classList.remove('hide'); });
  pop.querySelector('.sluit').addEventListener('click', dicht);
  pop.addEventListener('click', (e) => { if (e.target === pop) { dicht(); return; } const r = e.target.closest('[data-id]'); if (!r) return; dicht(); $(r.dataset.id).click(); });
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
  dagUitleg: `<small>${tt('Opdracht van vandaag klaar. Je beloning wacht bij Vandaag.', 'Today’s quest done. Your reward waits under Today.')}</small>`,
};
