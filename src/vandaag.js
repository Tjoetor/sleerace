// Het scherm VANDAAG (22 dec): de piste van de dag en je drie dagopdrachten. De regels staan in dag.js, hier enkel het beeld. (Het rad heeft zijn eigen scherm: rad.js.)
// Een opdracht betaalt zichzelf uit aan de finish (main.js): hier zie je wat er nog te doen is en wat het opbrengt.
import { t } from './i18n.js';
import * as D from './dag.js';
const VINK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 12.500l5 5L19.500 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// h: { $, munt (svg), dag() -> { id, naam, regel, zin, beeld, tijd, sticker (wie er achter je aan zit) }, start(id), daag(id, knop), rank(id), terug() }
export function createVandaag(h) {
  const { $ } = h, pop = $('dagPop');
  function teken() {
    const d = h.dag(); $('dagKaart').style.setProperty('--f', `url(${d.beeld})`); $('dagKaart').classList.toggle('sp', !!d.spiegel);
    $('dagNaam').textContent = d.naam; $('dagRegel').textContent = d.regel; $('dagZin').textContent = d.zin; $('dagTijd').textContent = d.tijd || ''; $('dagGast').src = d.sticker || ''; $('dagGast').classList.toggle('hide', !d.sticker); $('dagKaart').classList.toggle('gast', !!d.sticker);
    const l = D.opdrachten(), alle = l.length === 3 && l.every(D.opdrKlaar);
    $('opdrLijst').innerHTML = l.map((q) => {
      const doel = D.opdrDoel(q), ok = D.opdrKlaar(q);
      return `<div class="op${ok ? ' ok weg' : ''}"><div class="opT"><b>${D.opdrTekst(q)}</b><i style="--v:${Math.round(q.n / doel * 100)}%"></i></div>${ok ? `<span class="opV">${VINK}</span>` : `<span class="opN">${doel > 1 ? `<small>${q.n}/${doel}</small>` : ''}${h.munt}${D.opdrPunten(q)}</span>`}</div>`;
    }).join('') + (l.length === 3 ? `<div class="op kist${alle ? ' ok weg' : ''}"><div class="opT"><b>${t('Alle drie klaar')}</b></div>${alle ? `<span class="opV">${VINK}</span>` : `<span class="opN">${h.munt}${D.KIST}</span>`}</div>` : '');
  }
  $('dagStart').addEventListener('click', () => { pop.classList.add('hide'); h.start(h.dag().id); });
  $('dagDaag').addEventListener('click', () => h.daag(h.dag().id, $('dagDaag'))); $('dagRank').addEventListener('click', () => h.rank(h.dag().id));
  $('dagOk').addEventListener('click', () => { pop.classList.add('hide'); h.terug(); });
  return { open() { teken(); pop.classList.remove('hide'); }, teken };
}
