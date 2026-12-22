// Het scherm VANDAAG (22 dec): het Toverrad, de piste van de dag en je drie opdrachten. De regels staan in dag.js, hier enkel het beeld.
import { t } from './i18n.js';
import * as D from './dag.js';
const G = Math.PI / 180, px = (r, a) => `${(50 + r * Math.sin(a * G)).toFixed(2)} ${(50 - r * Math.cos(a * G)).toFixed(2)}`;
const RAKET = '<path d="M0-5.600c2.300 1.800 3 4.300 2.700 7.300h-5.400c-.3-3 .4-5.500 2.700-7.300zM-2.800.600l-2 3.400 2.300-.6zM2.800.600l2 3.400-2.300-.6zM-1.300 2.700h2.600L0 6z" fill="#fff" stroke="#16202e" stroke-width=".7" stroke-linejoin="round"/>';
const STER = '<path d="M0-5l1.500 3.100 3.500.500-2.500 2.400.6 3.500L0 2.900-3.100 4.500l.6-3.500L-5-1.400l3.500-.5z" fill="#ffd23a" stroke="#16202e" stroke-width=".7" stroke-linejoin="round"/>';
const KRIS = '<path d="M0-5l3.700 3.500L0 5.500-3.700-1.500z" fill="#d9f6ff" stroke="#16202e" stroke-width=".7" stroke-linejoin="round"/><path d="M-3.700-1.500h7.400M0-5v10.500" stroke="#16202e" stroke-width=".4"/>';
// het rad als tekening: elk vak zo breed als de kans die het heeft. mini = het knopje op het startscherm
export function radSvg(mini) {
  const som = D.VAKKEN.reduce((a, v) => a + v.kans, 0); let a = 0, vak = '', teken = '';
  for (const v of D.VAKKEN) {
    const b = a + v.kans / som * 360, m = (a + b) / 2; vak += `<path d="M50 50L${px(46, a)}A46 46 0 ${b - a > 180 ? 1 : 0} 1 ${px(46, b)}Z" fill="${v.kl}"${mini ? '' : ' stroke="#16202e" stroke-width=".9"'}/>`;
    if (!mini) { const smal = b - a < 20, r = smal ? 35 : 33, [x, y] = px(r, m).split(' '); teken += `<g transform="translate(${x} ${y}) rotate(${m.toFixed(1)})">${v.id === 'raket' ? RAKET : v.id === 'sticker' ? STER : v.id === 'kris' ? KRIS : smal ? `<text transform="rotate(-90)" y="1.900" font-size="6.200">${v.txt}</text>` : `<text y="2.600" font-size="${v.txt.length > 2 ? 7.400 : 9}">${v.txt}</text>`}</g>`; }
    a = b;
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="${mini ? '#fff' : '#16202e'}"/>${mini ? '' : '<circle cx="50" cy="50" r="48" fill="#ffc928"/>'}${vak}${teken}${mini ? '' : Array.from({ length: 16 }, (_, i) => { const [x, y] = px(47, i * 22.5).split(' '); return `<circle cx="${x}" cy="${y}" r="1.100" fill="#fff"/>`; }).join('')}<circle cx="50" cy="50" r="${mini ? 11 : 8}" fill="#fff" stroke="#16202e" stroke-width="${mini ? 5 : 1.600}"/></svg>`;
}
const VINK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 12.500l5 5L19.500 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// h: { $, snd, hap, munt (svg), deel (svg), podium (svg), dag() -> { id, naam, regel, zin, beeld, tijd }, start(id), daag(id, knop), rank(id), verdien(n), sticker() -> [id, naam], terug() }
export function createVandaag(h) {
  const { $ } = h, pop = $('dagPop'); let draait = false, hoek = 0;
  $('radWiel').innerHTML = radSvg();
  const klaar = () => D.draaien() > 0;
  function teken() {
    const n = D.draaien(), nog = !D.radVandaag();
    $('radKnop').disabled = draait || !n; $('radKnop').textContent = n ? (n > 1 ? t('DRAAI! ({0}x)', n) : t('DRAAI!')) : nog ? t('RIJ EEN RACE') : t('MORGEN WEER');
    pop.classList.toggle('vol', n > 0 && !draait);
    const d = h.dag(); $('dagKaart').style.setProperty('--f', `url(${d.beeld})`); $('dagKaart').classList.toggle('sp', !!d.spiegel);
    $('dagNaam').textContent = d.naam; $('dagRegel').textContent = d.regel; $('dagZin').textContent = d.zin; $('dagTijd').textContent = d.tijd || '';
    $('opdrLijst').innerHTML = D.opdrachten().map((q, k) => {
      const doel = D.opdrDoel(q), ok = D.opdrKlaar(q);
      return `<div class="op${ok ? ' ok' : ''}${q.op ? ' weg' : ''}"><div class="opT"><b>${D.opdrTekst(q)}</b><i style="--v:${Math.round(q.n / doel * 100)}%"></i></div>${q.op ? `<span class="opV">${VINK}</span>` : ok ? `<button data-op="${k}">${h.munt}${D.opdrPunten(q)}</button>` : `<span class="opN">${doel > 1 ? q.n + '/' + doel : h.munt + D.opdrPunten(q)}</span>`}</div>`;
    }).join('');
  }
  const zeg = (kop, zin, beeld) => { $('radPrijs').innerHTML = `${beeld || ''}<b>${kop}</b>${zin ? `<small>${zin}</small>` : ''}`; $('radPrijs').classList.remove('hide'); $('radPrijs').style.animation = 'none'; $('radPrijs').getBoundingClientRect(); $('radPrijs').style.animation = ''; };
  function draai() {
    if (draait || !klaar()) return; const k = D.radDraai(); if (k < 0) return; draait = true; $('radPrijs').classList.add('hide'); teken();
    const som = D.VAKKEN.reduce((a, v) => a + v.kans, 0); let a = 0; for (let i = 0; i < k; i++) a += D.VAKKEN[i].kans / som * 360; const b = D.VAKKEN[k].kans / som * 360;
    const doel = 360 - (a + b * (0.2 + Math.random() * 0.6)), van = hoek % 360, eind = van + 360 * 5 + ((doel - van) % 360 + 360) % 360, t0 = performance.now(), T = 4200; let vorig = 0;
    const stap = (nu) => {
      const u = Math.min(1, (nu - t0) / T), e = 1 - (1 - u) ** 3.4; hoek = van + (eind - van) * e; $('radWiel').style.transform = `rotate(${hoek.toFixed(2)}deg)`;
      const tik = Math.floor(hoek / 22.5); if (tik !== vorig) { vorig = tik; h.snd.ev('rakel'); $('radPijl').style.transform = `rotate(${-14 * (1 - u) - 4}deg)`; if (u > 0.4) h.hap.ask('tik'); }
      if (u < 1) { requestAnimationFrame(stap); return; }
      $('radPijl').style.transform = ''; setTimeout(() => uit(D.VAKKEN[k]), 260);
    }; requestAnimationFrame(stap);
  }
  function uit(v) {
    draait = false; h.snd.ev(v.goud ? 'finish' : 'starline'); h.hap.ask('goed');
    if (v.punten) { h.verdien(v.punten); zeg(h.munt + '+' + v.punten, v.goud ? t('JACKPOT!') : ''); }
    else if (v.sticker) { const s = h.sticker(); if (s) zeg(t(s[1]), t('nieuwe sticker'), `<img src="${s[2]}" alt="">`); else { h.verdien(100); zeg(h.munt + '+100', t('je hebt alle stickers al')); } }
    else zeg(t(v.naam) + '!', t(v.zin));
    h.feest(v.goud ? 90 : 40); teken(); h.terug();
  }
  $('radKnop').addEventListener('click', draai); $('radWiel').addEventListener('click', draai);
  $('opdrLijst').addEventListener('click', (e) => {
    const b = e.target.closest('[data-op]'); if (!b) return; const r = D.opdrHaal(+b.dataset.op); if (!r) return;
    h.verdien(r.punten); h.snd.ev('starline'); h.hap.ask('goed'); h.feest(30); if (r.rad) zeg(t('EXTRA DRAAI!'), t('alle drie de opdrachten klaar')); teken(); h.terug();
  });
  $('dagStart').addEventListener('click', () => { pop.classList.add('hide'); h.start(h.dag().id); });
  $('dagDaag').addEventListener('click', () => h.daag(h.dag().id, $('dagDaag'))); $('dagRank').addEventListener('click', () => h.rank(h.dag().id));
  $('dagOk').addEventListener('click', () => { if (!draait) { pop.classList.add('hide'); h.terug(); } });
  return { open() { $('radPrijs').classList.add('hide'); teken(); pop.classList.remove('hide'); }, teken, tel: () => D.draaien() + D.teHalen() };
}
