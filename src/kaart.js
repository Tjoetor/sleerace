// De KAART (herwerkt 25 dec, Andy: "daar staan nog kisten onder. En de map is niet logisch. Je ziet niet direct waar je zit en wat er nog moet komen").
// Ontwerp dat Andy goedkeurde: /mnt/project-files/kaart/kaart-nu-en-voorstel.png (projectbestanden).
// Twee schermen in hetzelfde venster:
//  1. KAART: bovenaan een rij met alle bergen (de jouwe met JIJ, wat dicht is met het aantal sterren), daaronder ÉÉN berg met zijn pistes genummerd van 1 tot 10
//     en de baas. Je huidige piste draagt JIJ BENT HIER. Onderaan VOLGENDE OPENING: wat er het eerst opengaat en hoeveel sterren er nog ontbreken.
//  2. WAT KOMT ER NOG (tik op VOLGENDE OPENING): de ladder van het pad (pad.js), van 3 tot 72 sterren, met een lijn waar jij staat. Kisten zijn er een klein regeltje;
//     de vroegere Schatkamer (een raster van veertig kisten onder de kaart) bestaat niet meer.
// Tikken op een piste opent onderaan het kaartje: racen, een vriend uitdagen of de ranking. De goudstaven bovenaan keren de kaart om: dezelfde bergen, maar van goud (goud.js).
//   data(goud) -> [{ id, naam, kleur, beeld, open, zin, nodig, sterren: [heb je, van], kroon: { n, van, klaar }, vol, baas, pistes: [{ id, naam, beeld, los, sterren: [..], tijd, nieuw, geheim, zin }] }]
//   pad() = de piste waar je op je pad bent (JIJ BENT HIER): de volgende nieuwe piste; '' = alles gereden, dan de gekozen piste (nu())
//   ladder() -> [{ id, n, naam, zin, beeld | ico, kleur, kist, munt, open, berg }] in de volgorde van het pad; daarna(): de zin onder de ladder
import { t } from './i18n.js';
import { ik } from './iconen.js';
const SLOT = ik('slot', 'slot');   // 23 dec: icoon in logostijl
export function createKaart({ $, data, nu, start, daag, rank, ster, ico, goudKan = () => false, isGoud = () => false, flits = () => {}, kop = () => '', tel = () => 0, ladder = () => [], daarna = () => '', pad = () => '', basis = 'assets/', munt = '' }) {
  const scherm = $('kaart'), rol = $('kaartRol'), knop = $('kaartGoud'), kopTekst = scherm.querySelector('header h3'), KAART = t('Kaart');
  let kies = '', l = [], goud = false, berg = '', lad = false, hier = '';
  const bergVan = (id) => l.find((b) => b.pistes.some((p) => p.id === id) || (b.baas && b.baas.id === id)) || null;
  const tegel = (p, i, baas) => `<button class="kt${p.los ? '' : ' dicht'}${baas ? ' baas' : ''}${baas && p.n ? ' klaar' : ''}${!baas && p.los && p.sterren.some(Boolean) ? ' gedaan' : ''}${p.id === hier ? ' nu' : ''}" data-p="${p.id}" aria-label="${p.naam}">`
    + `<span style="background-image:url(${p.beeld})">${p.los ? '' : SLOT}${p.id === hier ? `<i class="jij">${t('JIJ BENT HIER')}</i>` : p.nieuw ? `<i>${t('NIEUW')}</i>` : baas ? `<i class="bs">${p.n ? '✓' : t('BAAS')}</i>` : ''}${baas ? '' : `<u class="nr">${i + 1}</u>`}${p.id === hier && kop() ? `<img class="kIk" src="${kop()}" alt="">` : ''}</span>`
    + `<b>${p.naam}</b>${p.los && !baas ? `<em>${p.sterren.map(ster).join('')}</em>` : ''}</button>`;

  // 1. de rij met bergen
  function bergen(thuis) {
    return `<div class="kBg">${l.map((b) => { const [heb, van] = b.sterren;
      return `<button class="kbg${b.id === berg ? ' aan' : ''}${b.open ? '' : ' dicht'}${b.vol ? ' vol' : ''}" data-w="${b.id}" style="--k:${b.kleur}" aria-label="${b.naam}"><i style="background-image:url(${b.beeld})">${b.open ? '' : SLOT}${b.id === thuis ? `<span class="kPin">${t('JIJ')}</span>` : ''}<em>${ster(true)}${b.open ? `${heb}/${van}` : b.nodig || ''}</em></i><b>${b.naam}</b></button>`; }).join('')}</div>`;
  }
  // de berg die je bekijkt
  function bergKaart(b) {
    const [heb, van] = b.sterren, K = b.kroon;
    const band = `<header style="--f:url(${b.beeld})"><h4>${b.naam}</h4><span class="kbS">${b.open ? `${ster(true)}${heb}/${van}` : SLOT + (b.nodig ? ster(true) + b.nodig : '')}</span>${K ? `<span class="kbS kr${K.klaar ? ' klaar' : ''}">${ico.goud}${K.klaar ? '✓' : K.n + '/' + K.van}</span>` : ''}</header>`;
    const balk = b.open ? `<div class="kbBalk"><u><s style="width:${van ? Math.round(100 * heb / van) : 0}%"></s></u>${b.vol !== undefined ? `<em class="${b.vol ? 'aan' : ''}">${b.vol ? '✓' : '+200'}</em>` : ''}</div>` : b.zin ? `<p class="kbZin">${b.zin}</p>` : '';
    const tegels = `<div class="kbP">${b.pistes.map((p, i) => tegel(p, i)).join('')}${b.baas ? tegel(b.baas, 0, true) : ''}</div>`;
    const uitleg = b.open && !goud ? `<p class="kbUit">${t('Rij een piste uit en de volgende gaat open. Na {0} pistes wacht de baas.', 4)}</p>` : '';
    return `<section class="kb${b.open ? '' : ' dicht'}${b.vol ? ' vol' : ''}" data-w="${b.id}" style="--k:${b.kleur}">${band}${balk}${tegels}${uitleg}</section>`;
  }
  // VOLGENDE OPENING: de eerste trede van de ladder die nog dicht is
  function volgende(trap) {
    const st = tel(), v = trap.find((q) => !q.open); if (!v) return '';
    const vorig = Math.max(0, ...trap.filter((q) => q.n <= st).map((q) => q.n)), deel = Math.max(0, Math.min(1, (st - vorig) / Math.max(1, v.n - vorig)));
    return `<button class="kVolg" data-lad style="--k:${v.kleur}"><i class="kVb${v.kist ? ' kist' : ''}" ${v.beeld ? `style="background-image:url(${v.beeld})"` : ''}>${v.beeld ? '' : v.ico}</i><span><small>${t('VOLGENDE OPENING')}</small><b>${v.naam}</b><u><s style="width:${Math.round(deel * 100)}%"></s></u></span><span class="kVr"><b>${t('nog {0}', Math.max(1, v.n - st))}${ster(true)}</b><em>${t('wat komt er nog')} ›</em></span></button>`;
  }
  // 2. WAT KOMT ER NOG
  function trap(rij) {
    const st = tel(); let jij = false, eerste = true; const uit = [];
    for (const q of rij) {
      if (!jij && q.n > st) { jij = true; uit.push(`<div class="kLjij"><span>${t('JIJ')}: ${st}${ster(true)}</span></div>`); }
      const vlg = !q.open && eerste; if (!q.open) eerste = false;
      const beeld = `<i class="kLb${q.kist ? ' kist' : ''}" style="--k:${q.kleur}${q.beeld ? `;background-image:url(${q.beeld})` : ''}">${q.beeld ? '' : q.ico}</i>`;
      const eind = q.open ? '<em class="ok">✓</em>' : `<em>${t('nog {0}', q.n - st)}${vlg ? ster(true) : ''}</em>`;
      uit.push(q.kist
        ? `<div class="kL kist${q.open ? ' open' : ''}${vlg ? ' volg' : ''}"><span class="kLn">${ster(true)}${q.n}</span>${beeld}<b>${t('Kist')}: ${munt}${q.munt}</b>${q.open ? eind : ''}</div>`
        : `<button class="kL${q.open ? ' open' : ''}${vlg ? ' volg' : ''}" ${q.berg ? `data-w="${q.id}"` : 'disabled'}><span class="kLn">${ster(true)}${q.n}</span>${beeld}<span class="kLt"><b>${q.naam}</b><small>${q.zin || ''}</small></span>${eind}</button>`);
    }
    if (!jij) uit.push(`<div class="kLjij"><span>${t('JIJ')}: ${st}${ster(true)}</span></div>`);
    return `<div class="kLad"><p class="kLuit">${t('Om de drie sterren gaat er iets open. Sterren haal je in RACE.')}</p><div class="kLrij">${uit.join('')}</div>${daarna() ? `<p class="kLuit klein">${daarna()}</p>` : ''}</div>`;
  }

  function teken() {
    l = data(goud); hier = (!goud && pad()) || nu(); scherm.classList.toggle('goud', goud); knop.classList.toggle('hide', !goudKan() || lad); knop.classList.toggle('aan', goud); knop.innerHTML = goud ? ico.berg : ico.goud; $('kaartTel').innerHTML = ster(true) + tel(); knop.setAttribute('aria-label', goud ? t('GEWOON') : t('GOUD'));
    scherm.classList.toggle('lad', lad); kopTekst.textContent = lad ? t('Wat komt er nog') : KAART;
    const thuis = (bergVan(hier) || l[0]).id; if (!l.some((b) => b.id === berg)) berg = thuis;
    if (lad) { rol.innerHTML = `<button class="kTerug" data-terug>‹ ${t('KAART')}</button>${trap(ladder())}`; return; }
    rol.innerHTML = bergen(thuis) + bergKaart(l.find((b) => b.id === berg)) + (goud ? '' : volgende(ladder()));
  }
  function kaartje(id) {
    kies = id; let p = null, b = null; for (const x of l) for (const q of x.baas ? [...x.pistes, x.baas] : x.pistes) if (q.id === id) { p = q; b = x; }
    $('kKies').classList.toggle('hide', !p); for (const e of rol.querySelectorAll('.kt')) e.classList.toggle('kies', e.dataset.p === id); if (!p) return;
    $('kKies').style.setProperty('--f', `url(${p.beeld})`); $('kKies').classList.toggle('dicht', !p.los);
    $('kNaam').textContent = p.naam; $('kInfo').innerHTML = p.los ? `${p.harten ? `<span class="mHart">${p.harten}</span>` : ''}${p.sterren.map(ster).join('')}${p.tijd ? `<b>${p.tijd}</b>` : ''}${p.geheim ? `<b class="gv">${t('geheime weg')} ✓</b>` : ''}` : `<b>${p.zin || b.zin || ''}</b>`;
    $('kGo').innerHTML = p.los ? 'START' : SLOT; $('kGo').disabled = !p.los; $('kDaag').classList.toggle('hide', !p.los); $('kBord').classList.toggle('hide', !p.los);
  }
  // een berg kiezen: zijn eerste piste die nog open en niet af is, anders de eerste
  function naarBerg(id) {
    berg = id; lad = false; teken(); const b = l.find((x) => x.id === id); rol.scrollTop = 0;
    const p = b && (b.pistes.find((q) => q.id === hier) || b.pistes.find((q) => q.los && !q.sterren.every(Boolean)) || b.pistes[0]); kaartje(p ? p.id : '');
  }
  rol.addEventListener('click', (e) => {
    const p = e.target.closest('[data-p]'); if (p) return kaartje(p.dataset.p);
    const w = e.target.closest('[data-w]'); if (w && !w.matches('section')) return naarBerg(w.dataset.w);
    if (e.target.closest('[data-lad]')) { lad = true; teken(); rol.scrollTop = 0; $('kKies').classList.add('hide'); return; }
    if (e.target.closest('[data-terug]')) { lad = false; teken(); rol.scrollTop = 0; kaartje(kies); }
  });
  $('kDaag').innerHTML = ico.deel; $('kBord').innerHTML = ico.podium;
  $('kGo').addEventListener('click', () => { dicht(); start(kies); }); $('kDaag').addEventListener('click', () => daag(kies, $('kDaag'))); $('kBord').addEventListener('click', () => rank(kies));
  const dicht = () => scherm.classList.add('hide'); $('kaartOk').addEventListener('click', dicht);
  // omkeren: dezelfde berg blijft in beeld
  knop.addEventListener('click', () => { goud = !goud; flits(goud); teken(); const b = l.find((x) => x.id === berg), id = kies && b && b.pistes.find((p) => p.los && isGoud(p.id) === goud && p.id.endsWith(kies.replace(/^goud/, ''))); kaartje(id ? id.id : ''); });
  return {
    open(wie) { goud = isGoud(wie || nu()) && goudKan(); lad = false; l = data(goud); hier = (!goud && pad()) || nu(); const id = wie || hier, b = bergVan(id) || bergVan(hier) || l[0]; berg = b.id; teken(); scherm.classList.remove('hide'); rol.scrollTop = 0; kaartje(rol.querySelector(`[data-p="${id}"]`) ? id : (b.pistes[0] || {}).id || ''); },
    dicht, teken,
    get lad() { return lad; },
  };
}
