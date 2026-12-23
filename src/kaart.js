// De wereldkaart (22 dec): alle bergen onder elkaar, van de eerste (boven) naar de laatste, elk als een kaart met zijn pistes (sinds 23 dec, zie teken). Tikken op een piste opent een kaartje:
// racen, een vriend uitdagen of de ranking. Zo vind je zestig pistes terug zonder eindeloos te vegen.
// Het pad (23 dec, pad.js): een berg op slot zegt hoeveel sterren er nog ontbreken, een berg die open is hoeveel van zijn sterren je hebt. Onder elke berg staan de
// manieren van spelen die daar opengaan, en je eigen hoofd staat bij de piste waar je bent.
// De goudstaven bovenaan keren de kaart om: dezelfde bergen, maar van goud (goud.js). Een gouden berg telt zijn kroon (n/van) in de band.
//   kisten: [{ id, n, munt, beeld (1 tot 3), open, leeg }] = wat er tussen deze berg en de volgende ligt (deel 3, pad.js); vol = alle sterren van deze berg: gouden rand
//   data(goud) -> [{ id, naam, kleur, beeld, open, zin, nodig, sterren: [heb je, van], borden: [{ naam, ico, kleur, n, open }], kroon: { n, van, klaar }, pistes: [{ id, naam, beeld, los, sterren: [..], tijd, nieuw, geheim }], dieren: [url] }] van de eerste berg naar de laatste
import { t } from './i18n.js';
import { ik } from './iconen.js';
const SLOT = ik('slot', 'slot');   // 23 dec: icoon in logostijl
export function createKaart({ $, data, nu, start, daag, rank, ster, ico, goudKan = () => false, isGoud = () => false, flits = () => {}, kop = () => '', tel = () => 0, basis = 'assets/', munt = '' }) {
  const scherm = $('kaart'), rol = $('kaartRol'), knop = $('kaartGoud'); let kies = '', l = [], goud = false;
  // 23 dec (Andy: "dat design is echt slecht. Dat past totaal niet in de game"): geen slingerweg met stickers meer, maar elke berg als een kaart in de stijl
  // van het spel: een band met de naam en je sterren, een balk, de pistes als tegels (zoals de strook op het startscherm) en wat er bij die berg opengaat.
  // Tussen twee bergen een stippellijn met wat je nodig hebt voor de volgende; de kisten op het pad staan daar ook, en na de laatste berg de rest in de Schatkamer.
  const tegel = (p, baas) => `<button class="kt${p.los ? '' : ' dicht'}${baas ? ' baas' : ''}${baas && p.n ? ' klaar' : ''}${p.id === hier ? ' nu' : ''}" data-p="${p.id}" aria-label="${p.naam}"><span style="background-image:url(${p.beeld})">${p.los ? '' : SLOT}${p.nieuw ? `<i>${t('NIEUW')}</i>` : baas ? `<i class="bs">${p.n ? '✓' : t('BAAS')}</i>` : ''}${p.id === hier && kop() ? `<img class="kIk" src="${kop()}" alt="">` : ''}</span><b>${p.naam}</b>${p.los && !baas ? `<em>${p.sterren.map(ster).join('')}</em>` : ''}</button>`;
  let hier = '';
  function teken() {
    l = data(goud); hier = nu(); scherm.classList.toggle('goud', goud); knop.classList.toggle('hide', !goudKan()); knop.classList.toggle('aan', goud); knop.innerHTML = goud ? ico.berg : ico.goud; $('kaartTel').innerHTML = ster(true) + tel(); knop.setAttribute('aria-label', goud ? t('GEWOON') : t('GOUD'));
    rol.innerHTML = l.map((b, k) => {
      const [heb, van] = b.sterren, K = b.kroon, modi = b.borden || [], kisten = b.kisten || [], volg = l[k + 1];
      const band = `<header style="--f:url(${b.beeld})"><h4>${b.naam}</h4><span class="kbS">${b.open ? `${ster(true)}${heb}/${van}` : SLOT + (b.nodig ? ster(true) + b.nodig : '')}</span>${K ? `<span class="kbS kr${K.klaar ? ' klaar' : ''}">${ico.goud}${K.klaar ? '✓' : K.n + '/' + K.van}</span>` : ''}</header>`;
      const balk = b.open ? `<div class="kbBalk"><u><s style="width:${van ? Math.round(100 * heb / van) : 0}%"></s></u>${b.vol !== undefined ? `<em class="${b.vol ? 'aan' : ''}">${b.vol ? '✓' : '+200'}</em>` : ''}</div>` : b.zin ? `<p class="kbZin">${b.zin}</p>` : '';
      const tegels = `<div class="kbP">${b.pistes.map((p) => tegel(p)).join('')}${b.baas ? tegel(b.baas, true) : ''}</div>`;
      const borden = modi.length ? `<div class="kbB">${modi.map((q) => `<span class="${q.open ? 'aan' : ''}" style="--c:${q.kleur}">${q.open ? q.ico : SLOT}<b>${q.naam}</b>${q.open ? '' : `<em>${ster(true)}${q.n}</em>`}</span>`).join('')}</div>` : '';
      const kist = (q) => `<span class="kist${q.leeg ? ' leeg' : q.open ? ' aan' : ''}"><img src="${basis}kist/${q.beeld}${q.leeg ? 'o' : ''}.webp" alt=""><b>${q.leeg ? '✓' : ster(true) + q.n}</b><small>${munt}${q.munt}</small></span>`;
      // na de laatste berg: alle kisten die nog volgen, tot je elke ster hebt
      const tussen = volg ? `<div class="kbTus">${kisten.map(kist).join('')}</div>` : kisten.length ? `<div class="kbTus"></div><section class="kb kbK" style="--k:#ffb21f"><header><h4>${t('Schatkamer')}</h4><span class="kbS">${ster(true)}${tel()}/${kisten[kisten.length - 1].n}</span></header><div class="kbKi">${kisten.map(kist).join('')}</div></section>` : '';
      return `<section class="kb${b.open ? '' : ' dicht'}${b.vol ? ' vol' : ''}" data-w="${b.id}" style="--k:${b.kleur}">${band}${balk}${tegels}${borden}</section>${tussen}`;
    }).join('');
  }
  function kaartje(id) {
    kies = id; let p = null, b = null; for (const x of l) for (const q of x.baas ? [...x.pistes, x.baas] : x.pistes) if (q.id === id) { p = q; b = x; }
    $('kKies').classList.toggle('hide', !p); for (const e of rol.querySelectorAll('.kt')) e.classList.toggle('kies', e.dataset.p === id); if (!p) return;
    $('kKies').style.setProperty('--f', `url(${p.beeld})`); $('kKies').classList.toggle('dicht', !p.los);
    $('kNaam').textContent = p.naam; $('kInfo').innerHTML = p.los ? `${p.harten ? `<span class="mHart">${p.harten}</span>` : ''}${p.sterren.map(ster).join('')}${p.tijd ? `<b>${p.tijd}</b>` : ''}${p.geheim ? `<b class="gv">${t('geheime weg')} ✓</b>` : ''}` : `<b>${p.zin || b.zin || ''}</b>`;
    $('kGo').innerHTML = p.los ? 'START' : SLOT; $('kGo').disabled = !p.los; $('kDaag').classList.toggle('hide', !p.los); $('kBord').classList.toggle('hide', !p.los);
  }
  rol.addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (b) kaartje(b.dataset.p); });
  $('kDaag').innerHTML = ico.deel; $('kBord').innerHTML = ico.podium;
  $('kGo').addEventListener('click', () => { dicht(); start(kies); }); $('kDaag').addEventListener('click', () => daag(kies, $('kDaag'))); $('kBord').addEventListener('click', () => rank(kies));
  const dicht = () => scherm.classList.add('hide'); $('kaartOk').addEventListener('click', dicht);
  // omkeren: dezelfde plek op de kaart blijft in beeld
  knop.addEventListener('click', () => { goud = !goud; const y = rol.scrollTop; flits(goud); teken(); rol.scrollTop = y; const id = kies && l.flatMap((b) => b.pistes).find((p) => p.los && isGoud(p.id) === goud && p.id.endsWith(kies.replace(/^goud/, ''))); kaartje(id ? id.id : ''); });
  return { open(wie) { goud = isGoud(wie || nu()) && goudKan(); teken(); scherm.classList.remove('hide'); const id = wie || nu(), e = rol.querySelector(`[data-p="${id}"]`) || rol.querySelector('.kt'); kaartje(e.dataset.p); rol.scrollTop = 0; rol.scrollTop = e.closest('section').getBoundingClientRect().top - rol.getBoundingClientRect().top - rol.clientHeight * 0.18; }, dicht, teken };
}
