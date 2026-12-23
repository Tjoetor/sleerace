// De weekcompetitie op het scherm (stap 7, 23 dec 2026). De regels staan in competitie.js; hier staat alleen wat je ziet:
//   startscherm   de knop links van START toont het schild van je divisie, met je plaats erop
//   na een race   een pil met de punten die je won; ging je iemand voorbij, dan staat je nieuwe plaats erbij
//   de ranking    blad COMPETITIE: de vijf divisies op een rij, en je groep met een groene streep onder wie er omhoog gaat
import { t } from './i18n.js';
import { DIVISIES, OMHOOG, OMLAAG, VAST, ZAK_VANAF } from './competitie.js';

const esc = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const SCHILD = '<svg viewBox="0 0 48 52" aria-hidden="true"><path d="M24 2.500 44.500 8.500v17.500c0 12.500-9 20-20.500 24C12.500 46 3.500 38.500 3.500 26V8.500Z" fill="var(--k)" stroke="#16202e" stroke-width="3.500" stroke-linejoin="round"/><path d="M24 7 40.300 11.700v14.300c0 9.800-6.800 15.900-16.300 19.500C14.500 41.900 7.700 35.800 7.700 26V11.700Z" fill="#fff" fill-opacity=".28"/><path d="M24 7 40.300 11.700v14.300c0 3-.6 5.700-1.800 8L10 12.300l-2.300-.6Z" fill="#fff" fill-opacity=".25"/></svg>';
const PIJL = '<svg class="cpP" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 21.500 13.500H15.800V21H8.200v-7.500H2.500Z" fill="currentColor" stroke="#16202e" stroke-width="1.800" stroke-linejoin="round"/></svg>';

//   h: { basis, comp, ord(n), naam(dev, naam) -> hoe een vriend heet, ico }
export function createCompetitieHud(h) {
  const beeld = (d) => `${h.basis}${DIVISIES[d].id === 'yeti' ? 'bazen/ijs-gewoon' : 'stickers/' + DIVISIES[d].id}.webp`;
  const schild = (d, kl = '') => `<span class="cpS ${kl}" style="--k:${DIVISIES[d].kl}">${SCHILD}<img src="${beeld(d)}" alt=""></span>`;
  const tijd = (over) => (over > 0 ? t(over === 1 ? 'NOG 1 DAG' : 'NOG {0} DAGEN', over) : t('LAATSTE DAG!'));
  const knop = () => { const s = h.comp.stand(); return schild(s.d) + (s.plaats ? `<b class="cpN">${s.plaats}</b>` : ''); };
  // de pil op het eindscherm. b = { n, was, nu } uit erbij(); x = de stand als het nieuwe bord binnen is
  const pil = (n, was, nu) => { const s = h.comp.stand(); return `${schild(s.d)}<b>+${n}</b>${nu ? `<i class="${was && nu < was ? 'stijg' : ''}">${was && nu < was ? PIJL : ''}${h.ord(nu)}</i>` : ''}`; };
  function blad() {
    const s = h.comp.stand(), n = s.rijen.length, op = s.d < DIVISIES.length - 1 ? OMHOOG : 0, neer = s.d >= VAST && n >= ZAK_VANAF ? n - OMLAAG : 1e9;
    const streep = (kl, tx) => `<p class="cpL ${kl}">${PIJL}<span>${tx}</span></p>`;
    const lijst = s.rijen.map((x, i) => `<div class="rk cp${x.ik ? ' me' : ''}${i < op ? ' omhoog' : i >= neer ? ' omlaag' : ''}"><span>${!s.kent ? '…' : i ? i + 1 : h.ico.kroon}</span><b>${esc(x.ik ? x.naam : h.naam(x.dev, x.naam))}</b><em>${x.n}</em></div>${i === op - 1 && n > op ? streep('groen', t('TOP {0} GAAT OMHOOG', op)) : ''}${i === neer - 1 ? streep('rood', t('DE LAATSTE {0} ZAKKEN', OMLAAG)) : ''}`).join('');
    return `<div class="cpR">${DIVISIES.map((q, i) => schild(i, i === s.d ? 'nu' : i > s.d ? 'dicht' : '')).join('')}</div><p class="cpT"><b>${t(DIVISIES[s.d].naam)}</b><span>${tijd(s.over)}</span></p>`
      + (s.n ? lijst + (n <= op ? streep('groen', t('TOP {0} GAAT OMHOOG', op)) : '') : `<p class="leeg">${t('Rij een race. Elke race geeft punten, en de top {0} gaat maandag omhoog.', OMHOOG)}</p>`);
  }
  return { schild, knop, pil, blad, beeld, PIJL };
}
