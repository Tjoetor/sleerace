// Het startscherm (22 dec, Andy: "Té veel info. Té veel tekst. Niet in het design van de races zelf ... Het zou 1 vloeiende ervaring moeten zijn").
// Je staat gewoon op de berg, aan de start. Vegen = een andere piste, onderaan kies je wat je doet, en er is één grote knop.
// Een andere piste schuift binnen als beeld (assets/start/<piste>-p.webp staand, -l.webp liggend: dezelfde camera als aan de echte start, tools3d/startbeeld.mjs).
// Achter dat beeld bouwt main.js de echte wereld (wissel) en dan vloeit het beeld erin over: geen laadscherm, geen herladen.
// Vegen moet je zíén (22 dec, Andy: "onduidelijk dat je moet swipen"): onder de naam een strook met alle pistes, ronde pijlen, en zolang je nog nooit
// veegde schuift de volgende piste even een stukje in beeld.
//   data(modus)  -> { n, i, tegel(k): [piste, dicht, nieuwe berg, nieuw, merk, eigen beeld, sticker erop], stuk(k) } ; stuk = { wereld: [id, vr], naam, doek, kleur, rij, zin, dicht, go, goUit, links, rechts }
//   kies(modus, k) = de speler koos dit; vast() = true: vegen kan nu niet (een ander kiest de piste)
import { t } from './i18n.js';
import { ik } from './iconen.js';
const SLOT = ik('slot', 'slot');   // 23 dec: icoon in logostijl
// een naam staat op één of twee regels, zo groot als past; drie regels zouden op de knoppen links en rechts vallen. -> [letterhoogte in em, html]
export function titel(naam) {
  if (Array.isArray(naam)) return [Math.min(6.4, 49.5 / Math.max(...naam.map((x) => x.length))).toFixed(2), naam.join(' <br>')];   // de regels liggen vast (De T-rex / in Parijs)
  const w = naam.replace(/([^\s-]{3,}-)(?=\S)/g, '$1 ').split(/\s+/).filter(Boolean), plak = (l) => l.join(' ').replace(/- /g, '-'), langst = (r) => Math.max(...r.map((x) => x.length)), maat = (r) => Math.min(6.4, 49.5 / langst(r));
  let best = [plak(w)];
  for (let i = 1; i < w.length; i++) { const r = [plak(w.slice(0, i)), plak(w.slice(i))]; if (best.length > 1 ? langst(r) < langst(best) : maat(r) > maat(best) * 1.15) best = r; }
  return [maat(best).toFixed(2), best.join(' <br>')];
}
// beeld(id) -> { p: de piste waarvan het beeld is, sp: gespiegeld, nacht } (een virtuele piste heeft geen eigen beelden)
//   slot(modus) = zoveel sterren kost het voor deze manier van spelen opengaat (0 = open): dan staat er een slotje met het getal op de knop
export function createMenu({ $, stage, basis, modi, data, kies, modus, vast, wereld, slot = () => 0, beeld: van = (id) => ({ p: id }) }) {
  const el = $('startScr'), kop = $('mKop'), doos = $('beeld'), cv = $('c'), dock = $('mModi'), rij = $('mStrook');
  let mode = '', k = 0, n = 0, lagen = [...doos.children], nu = null, wacht = 0, sleep = null, stil = false, strook = '', hintT = 0, hints = 0;   // nu = het beeld dat er staat ('' of een piste), null = de echte wereld
  const plaatjes = new Map(), url = (id) => basis + 'start/' + van(id).p + (stage.classList.contains('staand') ? '-p' : '-l') + '.webp';
  const laad = (id) => { const u = url(id); let p = plaatjes.get(u); if (!p) { const im = new Image(); im.src = u; p = (im.decode ? im.decode() : new Promise((ok) => { im.onload = ok; })).catch(() => {}); plaatjes.set(u, p); } return p; };
  const zetX = (e, x, tijd) => { e.style.transition = tijd ? `transform ${tijd}ms cubic-bezier(.22,.8,.3,1)` : 'none'; e.style.transform = x ? `translate3d(${e.dataset.sp ? -x : x}%,0,0)` : ''; };   // sp: gespiegeld met css scale, dan schuift ook de andere kant op
  // onder het grote beeld ligt het kleine uit de strook: dat zie je zolang het grote nog laadt, of als er geen internet is
  const vul = (e, id) => { const b = van(id); e.style.backgroundImage = `url(${url(id)}),url(${basis}start/${b.p}-k.webp)`; e.dataset.id = id; e.dataset.sp = b.sp ? '1' : ''; e.style.scale = b.sp ? '-1 1' : ''; e.style.filter = b.nacht ? 'brightness(.42) saturate(.7)' : ''; };
  dock.innerHTML = modi.map(([id, naam, svg]) => `<button data-m="${id}">${svg}<span>${naam}</span><u>${SLOT}<b></b></u></button>`).join('');
  dock.addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (!b || b.dataset.m === mode) return; if (slot(b.dataset.m)) { const u = b.querySelector('u'); u.style.animation = 'none'; u.getBoundingClientRect(); u.style.animation = 'slotNee .45s'; } modus(b.dataset.m); });

  // het beeld van een piste over de wereld leggen; ri = van welke kant het binnenschuift (0 = gewoon erover faden)
  function beeld(id, ri = 0) {
    wenkUit(); if (nu === id) return; const oud = nu === null ? cv : lagen[0], nieuw = lagen[1]; lagen = [nieuw, lagen[0]];
    vul(nieuw, id); nieuw.style.zIndex = 2; lagen[1].style.zIndex = 1; nu = id;
    if (ri) {
      nieuw.style.transition = 'none'; nieuw.style.opacity = 1; if (!sleep) zetX(nieuw, 100 * ri); nieuw.getBoundingClientRect();
      zetX(nieuw, 0, 300); zetX(oud, -100 * ri, 300);
      setTimeout(() => { if (lagen[0] === nieuw && nu === id) { lagen[1].style.opacity = 0; zetX(lagen[1], 0); } if (oud === cv) zetX(cv, 0); }, 320);
    } else { zetX(nieuw, 0); nieuw.style.transition = 'opacity .22s'; nieuw.style.opacity = 1; setTimeout(() => { if (lagen[0] === nieuw && nu === id) lagen[1].style.opacity = 0; }, 260); }
  }
  const bedekt = () => Promise.race([Promise.all([nu ? laad(nu) : 0, new Promise((ok) => setTimeout(ok, 330))]), new Promise((ok) => setTimeout(ok, 1500))]);   // het beeld staat er echt, en is klaar met schuiven
  function toonWereld() { if (nu === null) return; nu = null; zetX(cv, 0); const e = lagen[0]; e.style.transition = 'opacity .45s'; e.style.opacity = 0; lagen[1].style.opacity = 0; }

  function kopTeken(q, ri) {
    const [g, naam] = titel(q.naam);
    kop.innerHTML = `${q.doek ? `<span class="doek" style="--k:${q.kleur || '#2f8dff'}">${q.doek}</span>` : ''}<h1 style="--g:${g}em">${naam}</h1>${q.rij ? `<div class="mRij">${q.rij}</div>` : ''}${q.zin ? `<p${q.gast ? ' class="praat"' : ''}>${q.gast ? `<img class="mGast" src="${q.gast}" alt="">` : ''}${q.zin}</p>` : ''}`;
    kop.classList.toggle('kaal', !q.doek);   // zonder lint schuift de titel omlaag, anders ligt hij over de knop KAART
    kop.style.animation = 'none'; if (ri != null) { kop.getBoundingClientRect(); kop.style.setProperty('--van', ri * 3 + 'em'); kop.style.animation = ''; }
  }
  const knop = (e, q) => { e.classList.toggle('hide', !q); delete e.dataset.zeker; if (q) { e.innerHTML = q[0]; e.onclick = q[1]; e.setAttribute('aria-label', q[2] || ''); } };
  // alles opnieuw tekenen (sterren veranderd, iemand kwam in de kamer ...); ri = de kant waar de nieuwe keuze vandaan komt
  function teken(ri = null) {
    wenkUit(); const d = data(mode); n = d.n; k = d.i; const q = d.stuk(k);
    el.dataset.m = mode; kopTeken(q, ri);
    el.classList.toggle('hub', !!q.hub); el.classList.toggle('dicht', !!q.dicht); doos.classList.toggle('dicht', !!q.dicht);
    $('go').innerHTML = q.dicht ? SLOT : q.go; $('go').disabled = !!q.dicht || !!q.goUit;
    knop($('mL'), q.links); knop($('mR'), q.rechts);
    const pijl = !vast() && n > 1; $('mVor').classList.toggle('hide', !pijl); $('mVol').classList.toggle('hide', !pijl);
    rij.classList.toggle('hide', !pijl); if (pijl) strookTeken(d, ri);
    clearTimeout(hintT); if (pijl && !q.dicht && !geveegd() && hints < 3) hintT = setTimeout(hint, 1600);
    for (const b of dock.children) { const s = slot(b.dataset.m); b.classList.toggle('on', b.dataset.m === mode); b.classList.toggle('dicht', !!s); b.querySelector('u b').textContent = s || ''; }
    // welke wereld hoort hierbij? Staat die er al, dan is er niets te doen; anders het beeld nu en de bouw zodra je even stilstaat
    const [id, vr] = q.wereld; clearTimeout(wacht);
    if (wereld.is(id, vr)) { if (nu !== null && !wereld.bezig()) toonWereld(); }
    else { if (id !== nu && !(nu === null && wereld.nu() === id)) beeld(id, ri || 0); if (!stil) wacht = setTimeout(() => wereld.wissel(id, vr), ri ? 700 : 260); }
    for (const x of [1, -1]) if (n > 1 && !vast()) laad(d.stuk((k + x + n) % n).wereld[0]);
  }
  // de strook: elke piste een beeldje, de gekozen piste in het midden. Tikken kiest, de strook zelf schuift met je vinger
  function strookTeken(d, ri) {
    const l = Array.from({ length: n }, (_, i) => d.tegel(i)), wie = mode + l.map((x) => x[0]).join();
    if (wie !== strook) { strook = wie; ri = null; rij.innerHTML = l.map(([id, , berg, , merk, eigen, sticker], i) => `<button data-i="${i}" class="${berg ? 'berg' : ''}${eigen ? ' baas' : ''}" style="background-image:url(${eigen || `${basis}start/${van(id).p}-k.webp`})" aria-label="${d.stuk(i).naam}" data-nw="${merk || t('NIEUW')}">${sticker ? `<img class="gast" src="${sticker}" alt="">` : ''}${SLOT}</button>`).join(''); }
    l.forEach((x, i) => { const b = rij.children[i]; if (x[4] !== undefined) b.dataset.nw = x[4] || t('NIEUW'); b.classList.toggle('on', i === k); b.classList.toggle('dicht', !!x[1]); b.classList.toggle('nieuw', !!x[3]); });
    const b = rij.children[k]; rij.scrollTo({ left: b.offsetLeft - (rij.clientWidth - b.offsetWidth) / 2, behavior: ri == null ? 'auto' : 'smooth' });
  }
  rij.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'), i = b ? +b.dataset.i : k; if (i === k) return; const ri = i > k ? 1 : -1; kies(mode, i); teken(ri); });
  const geveegd = () => { try { return !!localStorage.getItem('sleerace.geveegd'); } catch (e) { return true; } };
  // nog nooit geveegd: de volgende piste schuift even een stukje binnen en gaat weer weg
  // Alles wat het beeld verandert (een andere piste of manier van spelen, je vinger, de start) zet eerst recht wat de wenk verschoof. Tot 25 dec bleef het beeld
  // een vijfde opzij staan, ook in de race, als je net op SAMEN tikte terwijl de wenk bezig was. Het rad, een kist of het podium doet dat ook (recht(true): later nog eens).
  let wenk = null; const wenkUit = () => { if (!wenk) return; const [hier, buur] = wenk; wenk = null; zetX(hier, 0); if (buur === lagen[1]) buur.style.opacity = 0; zetX(buur, 0); };
  const bezet = () => stage.matches('.radAan, .kistAan, .podAan');   // het rad, de kist of het podium gebruikt het beeld: dan schuift er niets
  async function hint() {
    if (bezet()) { clearTimeout(hintT); hintT = setTimeout(hint, 5000); return; } if (el.classList.contains('hide') || sleep || vast() || n < 2) return; const hierK = k, hierM = mode, d = data(mode), id = d.stuk((k + 1) % n).wereld[0]; await laad(id);
    if (sleep || k !== hierK || mode !== hierM || vast() || el.classList.contains('hide') || bezet()) return; hints++;
    const hier = nu === null ? cv : lagen[0], buur = lagen[1]; vul(buur, id); buur.style.opacity = 1; buur.style.zIndex = 3; zetX(buur, 100); buur.getBoundingClientRect(); zetX(hier, -20, 480); zetX(buur, 80, 480); const deze = wenk = [hier, buur];
    setTimeout(() => { if (wenk !== deze) return; wenk = null; terug(1, 420); hintT = setTimeout(hint, 5000); }, 760);
  }
  function ga(ri) { if (vast() || n < 2) return; const naar = (k + ri + n) % n; try { localStorage.setItem('sleerace.geveegd', '1'); } catch (e) { /* geen opslag */ } kies(mode, naar); teken(ri); }
  $('mVor').addEventListener('click', () => ga(-1)); $('mVol').addEventListener('click', () => ga(1));

  // vegen: het beeld volgt je vinger, de volgende piste hangt er al naast
  el.addEventListener('pointerdown', (e) => { if (e.target.closest('button, .pop, input, .doek') || vast() || n < 2) return; wenkUit(); sleep = { x: e.clientX, t: performance.now(), dx: 0, kant: 0 }; });
  const beweeg = (e) => {
    if (!sleep) return; const b = stage.clientWidth, dx = sleep.dx = e.clientX - sleep.x, kant = dx < -6 ? 1 : dx > 6 ? -1 : sleep.kant;
    if (!kant) return; const buur = lagen[1], hier = nu === null ? cv : lagen[0], d = data(mode), id = d.stuk((k + kant + n) % n).wereld[0];
    if (kant !== sleep.kant || buur.dataset.id !== id) { sleep.kant = kant; vul(buur, id); buur.style.opacity = 1; buur.style.zIndex = 3; }
    zetX(hier, dx / b * 100); zetX(buur, dx / b * 100 + 100 * kant); kop.style.opacity = Math.max(0, 1 - Math.abs(dx) / b * 2.4);
  };
  const los = () => {
    if (!sleep) return; const { dx, t, kant } = sleep, b = stage.clientWidth, vlug = Math.abs(dx) / Math.max(1, performance.now() - t) > 0.45; kop.style.opacity = '';
    if (kant && (Math.abs(dx) > b * 0.22 || (vlug && Math.abs(dx) > 24))) { const zelfde = data(mode).stuk((k + kant + n) % n).wereld[0] === (nu === null ? wereld.nu() : nu); ga(kant); sleep = null; if (zelfde) terug(kant, 0); return; }
    sleep = null; if (kant) terug(kant, 220);
  };
  function terug(kant, tijd) { const hier = nu === null ? cv : lagen[0], buur = lagen[1]; zetX(hier, 0, tijd); zetX(buur, 100 * kant, tijd); setTimeout(() => { if (!sleep && buur === lagen[1]) { buur.style.opacity = 0; zetX(buur, 0); } }, tijd + 20); }
  window.addEventListener('pointermove', beweeg); window.addEventListener('pointerup', los); window.addEventListener('pointercancel', los);
  window.addEventListener('keydown', (e) => { if (el.classList.contains('hide') || e.target.tagName === 'INPUT') return; if (e.key === 'ArrowLeft') ga(-1); else if (e.key === 'ArrowRight') ga(1); });

  return { beeld: (id) => beeld(id, 0), bedekt, toonWereld, teken, ga, get mode() { return mode; }, set mode(m) { mode = m; }, recht: (weer) => { clearTimeout(hintT); wenkUit(); if (weer && !geveegd() && hints < 3) hintT = setTimeout(hint, 5000); }, wacht: (aan) => { stil = aan; clearTimeout(wacht); }, draai: () => { if (nu !== null) vul(lagen[0], nu); } };
}
