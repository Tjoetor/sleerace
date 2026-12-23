// De wereldkaart (22 dec): alle bergen onder elkaar, van beneden naar boven, met een pad langs elke piste. Tikken op een piste opent een kaartje:
// racen, een vriend uitdagen of de ranking. Zo vind je zestig pistes terug zonder eindeloos te vegen.
// Het pad (23 dec, pad.js): een berg op slot zegt hoeveel sterren er nog ontbreken, een berg die open is hoeveel van zijn sterren je hebt. Langs het pad staan wegwijzers met de
// manieren van spelen die daar opengaan, en je eigen hoofd staat bij de piste waar je bent.
// De goudstaven bovenaan keren de kaart om: dezelfde bergen, maar van goud (goud.js). Bovenaan een gouden berg staat een ring die volloopt.
//   data(goud) -> [{ id, naam, kleur, beeld, open, zin, nodig, sterren: [heb je, van], borden: [{ naam, ico, kleur, n, open }], kroon: { n, van, klaar }, pistes: [{ id, naam, beeld, los, sterren: [..], tijd, nieuw, geheim }], dieren: [url] }] van de eerste berg naar de laatste
import { t } from './i18n.js';
const X = [26, 62, 76, 44, 20, 54, 78, 40], STAP = 9.6, VOET = 2.4;   // plek van elke piste: van links naar rechts slingeren (in %), en zoveel em per stap omhoog; onderaan plaats voor de sterren van de berg
const SLOT = '<svg viewBox="0 0 24 24" class="slot" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.500" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.600"/></svg>';
export function createKaart({ $, data, nu, start, daag, rank, ster, ico, goudKan = () => false, isGoud = () => false, flits = () => {}, kop = () => '', tel = () => 0 }) {
  const scherm = $('kaart'), rol = $('kaartRol'), knop = $('kaartGoud'); let kies = '', l = [], goud = false;
  function teken() {
    l = data(goud); const hier = nu(); scherm.classList.toggle('goud', goud); knop.classList.toggle('hide', !goudKan()); knop.classList.toggle('aan', goud); knop.innerHTML = goud ? ico.berg : ico.goud; $('kaartTel').innerHTML = ster(true) + tel(); knop.setAttribute('aria-label', goud ? t('GEWOON') : t('GOUD'));
    rol.innerHTML = [...l].reverse().map((b) => {
      const n = b.pistes.length, B = b.baas, K = b.kroon, h = n * STAP + VOET + (B || K ? 26 : 12), y = (i) => h - VOET - 9.5 - i * STAP, pt = (i) => [X[i % X.length], y(i)], top = 13.5;   // bovenaan de berg staat de baas
      let pad = `M50 ${h}`; for (let i = 0; i < n; i++) { const [x, yy] = pt(i), [, vy] = i ? pt(i - 1) : [50, h]; pad += `C${i ? pt(i - 1)[0] : 50} ${(vy - STAP * 0.55).toFixed(1)} ${x} ${(yy + STAP * 0.55).toFixed(1)} ${x} ${yy.toFixed(1)}`; } pad += B || K ? `C${pt(n - 1)[0]} ${(y(n - 1) - 5).toFixed(1)} 50 ${top + 7} 50 ${top}V0` : `C${pt(n - 1)[0]} ${(y(n - 1) - 5).toFixed(1)} 50 5 50 0`;
      return `<section class="kW${b.open ? '' : ' dicht'}" data-w="${b.id}" style="--k:${b.kleur};height:${h}em"><div class="kF" style="--f:url(${b.beeld})"></div><svg class="kPad" viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${pad}"/><path d="${pad}" class="s"/></svg>
        ${(b.dieren || []).map((u, i) => { const k = Math.floor((i + 0.5) * n / b.dieren.length), x = pt(k)[0]; return `<img class="kD" src="${u}" alt="" loading="lazy" style="left:${x > 50 ? 6 + i % 2 * 8 : 74 + i % 2 * 8}%;top:${(y(k) - (k === n - 1 ? -1 : 3)).toFixed(1)}em">`; }).join('')}
        ${b.pistes.map((p, i) => `<button class="kP${p.los ? '' : ' dicht'}${p.id === hier ? ' nu' : ''}" data-p="${p.id}" aria-label="${p.naam}" style="left:${X[i % X.length]}%;top:${y(i).toFixed(1)}em"><span style="background-image:url(${p.beeld})">${p.los ? '' : SLOT}</span>${p.los ? `<em>${p.sterren.map(ster).join('')}</em>` : ''}${p.nieuw ? `<i>${t('NIEUW')}</i>` : ''}${p.id === hier && kop() ? `<img class="kIk" src="${kop()}" alt="">` : ''}</button>`).join('')}
        ${(b.borden || []).map((q, i) => `<div class="kBo${q.open ? '' : ' dicht'}${i % 2 ? ' r' : ''}" style="--c:${q.kleur};top:${(B || K ? 5.2 : 3) + i * 5}em"><span>${q.open ? q.ico : SLOT}</span><b>${q.naam}</b>${q.open ? '' : `<em>${ster(true)}${q.n}</em>`}</div>`).join('')}
        ${B ? `<button class="kP baas${B.los ? '' : ' dicht'}${B.n ? ' klaar' : ''}${B.id === hier ? ' nu' : ''}" data-p="${B.id}" aria-label="${B.naam}" style="left:50%;top:${top}em"><span style="background-image:url(${B.beeld})">${B.los ? '' : SLOT}</span><i>${B.n ? '✓' : t('BAAS')}</i></button>` : ''}
        ${K ? `<div class="kKr${K.klaar ? ' klaar' : ''}" style="top:${top}em;--n:${K.n / K.van}"><span>${ico.goud}</span><i>${K.klaar ? '✓' : K.n + '/' + K.van}</i></div>` : ''}
        <h4 class="doek">${b.naam}</h4><p class="kTel${b.open ? '' : ' dicht'}">${b.open ? `${ster(true)}${b.sterren[0]}/${b.sterren[1]}` : SLOT + (b.nodig ? ster(true) + b.nodig : b.zin)}</p></section>`;
    }).join('');
  }
  function kaartje(id) {
    kies = id; let p = null, b = null; for (const x of l) for (const q of x.baas ? [...x.pistes, x.baas] : x.pistes) if (q.id === id) { p = q; b = x; }
    $('kKies').classList.toggle('hide', !p); for (const e of rol.querySelectorAll('.kP')) e.classList.toggle('kies', e.dataset.p === id); if (!p) return;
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
  return { open(wie) { goud = isGoud(wie || nu()) && goudKan(); teken(); scherm.classList.remove('hide'); const id = wie || nu(), e = rol.querySelector(`[data-p="${id}"]`) || rol.querySelector('.kP'); kaartje(e.dataset.p); rol.scrollTop = e.closest('section').offsetTop + e.offsetTop - rol.clientHeight * 0.5; }, dicht, teken };
}
