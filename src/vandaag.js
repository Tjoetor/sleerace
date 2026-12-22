// Het scherm VANDAAG (22 dec): de piste van de dag en je drie opdrachten. De regels staan in dag.js, hier enkel het beeld. (Het rad heeft zijn eigen scherm: rad.js.)
import { t } from './i18n.js';
import * as D from './dag.js';
const VINK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 12.500l5 5L19.500 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// h: { $, snd, hap, munt (svg), dag() -> { id, naam, regel, zin, beeld, tijd }, start(id), daag(id, knop), rank(id), verdien(n), feest(n), meld(tekst), terug() }
export function createVandaag(h) {
  const { $ } = h, pop = $('dagPop');
  function teken() {
    const d = h.dag(); $('dagKaart').style.setProperty('--f', `url(${d.beeld})`); $('dagKaart').classList.toggle('sp', !!d.spiegel);
    $('dagNaam').textContent = d.naam; $('dagRegel').textContent = d.regel; $('dagZin').textContent = d.zin; $('dagTijd').textContent = d.tijd || '';
    $('opdrLijst').innerHTML = D.opdrachten().map((q, k) => {
      const doel = D.opdrDoel(q), ok = D.opdrKlaar(q);
      return `<div class="op${ok ? ' ok' : ''}${q.op ? ' weg' : ''}"><div class="opT"><b>${D.opdrTekst(q)}</b><i style="--v:${Math.round(q.n / doel * 100)}%"></i></div>${q.op ? `<span class="opV">${VINK}</span>` : ok ? `<button data-op="${k}">${h.munt}${D.opdrPunten(q)}</button>` : `<span class="opN">${doel > 1 ? q.n + '/' + doel : h.munt + D.opdrPunten(q)}</span>`}</div>`;
    }).join('');
  }
  $('opdrLijst').addEventListener('click', (e) => {
    const b = e.target.closest('[data-op]'); if (!b) return; const r = D.opdrHaal(+b.dataset.op); if (!r) return;
    h.verdien(r.punten + r.kist); h.snd.ev(r.kist ? 'radjackpot' : 'radmunten'); h.hap.ask('goed'); h.feest(r.kist ? 90 : 30); if (r.kist) h.meld(t('Alle drie klaar! +{0}', r.kist)); teken(); h.terug();
  });
  $('dagStart').addEventListener('click', () => { pop.classList.add('hide'); h.start(h.dag().id); });
  $('dagDaag').addEventListener('click', () => h.daag(h.dag().id, $('dagDaag'))); $('dagRank').addEventListener('click', () => h.rank(h.dag().id));
  $('dagOk').addEventListener('click', () => { pop.classList.add('hide'); h.terug(); });
  return { open() { teken(); pop.classList.remove('hide'); }, teken, tel: () => D.teHalen() };
}
