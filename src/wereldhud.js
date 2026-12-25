// Jouw plaats in de wereld op het scherm (23 dec 2026). Andy: "Heeft iemand mijn tijd verbeterd? Wereldwijd. Niet enkel onderling."
//   na een race   je plaats in de wereld en wie er net voor je staat: één tik en je rijdt tegen zijn rit. (De sterren en de kroon van de piste tekent padhud.js.)
//   startscherm   je kroon en je plaats naast je tijd, en een rode knop als iemand je voorbijging
//   de ranking    spelers, de gouden tijd en de baas door elkaar (ook als er nog niemand reed, is er dus iemand om te pakken), en een blad met al je plaatsen
//   nieuws        ging er iemand voorbij terwijl je weg was, dan staat dat één keer groot op het scherm, met één knop: PAK TERUG
// Een kroon betekent overal hetzelfde: sneller dan de baas. De snelste van de wereld krijgt een gouden wereldbol.
// De regels staan in ladder.js (tijden), wereld.js (plaatsen) en bijnaam.js (namen); hier staat alleen wat je ziet.
import { t, dec, big } from './i18n.js';
import { tijden, trede, medailles } from './ladder.js';
import { STAR } from './doelen.js';
import { zetKop } from './hud.js';
import { bijnaam, nieuweBijnaam, kennissen } from './bijnaam.js'; import { vrienden } from './melden.js';

const esc = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const DOBBEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4.500" fill="currentColor"/><g fill="#fff"><circle cx="8" cy="8" r="1.900"/><circle cx="16" cy="8" r="1.900"/><circle cx="12" cy="12" r="1.900"/><circle cx="8" cy="16" r="1.900"/><circle cx="16" cy="16" r="1.900"/></g></svg>';
export const WERELD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.200"/><path d="M3 12h18M12 2.800c-5 5-5 13.400 0 18.400M12 2.800c5 5 5 13.400 0 18.400"/></svg>';
const sec = (d) => dec(Math.max(0.1, Math.round(d * 10) / 10)) + ' s';
const plek = (r) => (r ? big(r) : '50+'), ver = (r) => (r > 99 ? ' class="ver"' : '');   // 12.840; een oude server weet het niet meer voorbij plaats vijftig. ver = een lang getal krijgt meer plaats

//   h: { $, basis, snd, hap, ico, fmt, naam(piste), beeld(piste), baas(piste) -> { id, naam, slee, kleur },
//        wereld, sleutel(piste), record(piste), kan(piste), rivaal(piste, toestel, naam), baasRace(piste), feest(n), prijs(id), pas() = past alles nog op het scherm }
export function createWereldHud(h) {
  const { $, snd, hap } = h, W = h.wereld;
  const naamVan = (dev, naam) => vrienden()[dev] || naam, vriend = (dev) => !!kennissen()[dev];
  const kopBaas = (q, g) => `<img src="${h.basis}bazen/${q.id}-${g}.webp" alt="">`;

  // ---- na een race
  let nr = 0, pak = null;
  function leeg() { nr++; pak = null; $('eWereld').classList.add('hide'); }
  // je plaats in de wereld, zodra de server antwoordt. belofte -> { van, naar, n, boven }
  async function wereldRij(id, belofte) {
    const wie = nr, e = $('eWereld'), rust = new Promise((k) => setTimeout(k, 1500)); if (navigator.onLine === false) return;
    e.className = 'wacht'; e.disabled = true; e.innerHTML = `<strong>${WERELD}</strong><span><b>. . .</b></span>`;   // de plek is er al terwijl de server antwoordt: dan verspringt er niets
    const w = await belofte; await rust; if (wie !== nr) return; if (!w || !w.n) { e.classList.add('hide'); h.pas(); return; }
    const eerst = w.naar === 1, b = w.boven, o = eerst && w.onder, d = b ? h.record(id) - b[2] / 1000 : 0, omhoog = w.van > w.naar && w.naar > 0;
    pak = b ? { p: id, dev: b[0], naam: naamVan(b[0], b[1]) } : null; if (!eerst && !pak) { e.classList.add('hide'); h.pas(); return; }   // je rit raakte niet op het bord
    const zin = eerst ? (w.n > 1 ? t('SNELSTE VAN DE WERELD!') : t('JIJ BENT DE EERSTE!')) : t('PAK {0}!', pak.naam.toUpperCase());
    e.className = eerst && w.n > 1 ? 'top' : ''; e.disabled = !pak;
    e.innerHTML = `<strong>${WERELD}<b${ver(Math.max(w.naar, omhoog ? w.van : 0))}>${plek(w.naar)}</b></strong><span><b${zin.length > (pak ? 13 : 20) ? ' class="lang"' : ''}>${esc(zin)}</b>${pak ? `<small>${t('{0} voor je', sec(d))}</small>` : o ? `<small>${t('{0} zit {1} achter je', esc(naamVan(o[0], o[1])), sec(o[2] / 1000 - h.record(id)))}</small>` : ''}</span>${pak ? `<i>${h.ico.vlag}</i>` : ''}`;
    if (w.terug) h.prijs('terug'); if (eerst && w.n > 1) h.prijs('record');
    if (eerst && w.n > 1 && w.van !== 1) { snd.ev('radjackpot'); h.feest(120); hap.ask('goed'); } else snd.ev(omhoog || eerst ? 'starline' : 'count');
    if (omhoog) {   // je gaat omhoog: het getal telt af naar je nieuwe plaats
      const g = e.querySelector('strong b'), n = Math.min(12, w.van - w.naar); for (let i = 0; i <= n; i++) setTimeout(() => { if (wie === nr) { g.textContent = plek(Math.round(w.van + (w.naar - w.van) * i / n)); if (i === n) e.classList.add('hop'); } }, i * 70);
      g.textContent = plek(w.van);
    }
    h.pas();
  }
  $('eWereld').addEventListener('click', () => { if (pak) race(pak); });
  let bezig = false;
  const race = async (d) => { if (bezig) return; bezig = true; for (const id of ['rankPop', 'nieuwsPop']) $(id).classList.add('hide'); try { await (d.baas ? h.baasRace(d.p) : h.rivaal(d.p, d.dev, d.naam)); } finally { bezig = false; } };

  // ---- het startscherm: een kroon voor je tijd als je sneller was dan de baas, je plaats erachter, en eronder een rode knop als iemand je voorbijging
  const hoogst = (id, rec) => Math.max(medailles()[id] | 0, trede(id, rec));
  const medaille = (id, rec) => (rec && hoogst(id, rec) >= 4 ? `<span class="mMed">${h.ico.kroon}</span>` : '');
  const plaats = (id) => { const w = W.plaats(id); return w ? `<button class="mWer${w.r === 1 ? ' top' : ''}" data-wereld="${id}" aria-label="${t('Ranking')}">${WERELD}${plek(w.r)}</button>` : ''; };
  const terug = (id) => { const x = W.nieuwsOp(id); return x ? `<button class="mPak" data-pak="${id}">${t('PAK {0} TERUG!', esc(naamVan(x.dev, x.naam).toUpperCase()))}</button>` : ''; };
  $('mKop').addEventListener('click', (e) => { const a = e.target.closest('[data-pak]'), b = e.target.closest('[data-wereld]'), x = a && W.nieuwsOp(a.dataset.pak); if (x) race({ p: x.p, dev: x.dev, naam: naamVan(x.dev, x.naam) }); else if (b) open(b.dataset.wereld); });

  // ---- de ranking. Blad 1: deze piste; blad 2: al je plaatsen
  let piste = '', blad = 'piste', rijen = null;
  const tab = () => { for (const b of $('rankPop').querySelectorAll('.tabs button')) { b.classList.toggle('on', b.dataset.t === blad); } $('rankPop').querySelector('.tabs em').textContent = W.nieuws().length || ''; };
  function tekenPiste() {
    const l = tijden(piste), q = h.baas(piste), rec = h.record(piste), m0 = rec ? hoogst(piste, rec) : 0, R = rijen || [], ikErin = R.some((r) => r.dev === h.dev), uit = [];
    const ander = (i, dev, naam, ms) => { const s = ms / 1000, v = vriend(dev); uit.push([s, 0, `<button class="rk${v ? ' vr' : ''}" data-dev="${esc(dev)}"><span${ver(i)}>${i > 1 ? big(i) : `<u class="rk1">1</u>`}</span><b>${esc(naamVan(dev, naam))}</b>${v ? h.ico.samen : ''}<em>${h.fmt(s)}</em><i>${h.ico.vlag}</i></button>`]); };
    R.forEach((r, i) => { if (r.dev === h.dev) uit.push([r.ms / 1000, 0, ikRij(i + 1, r.ms / 1000)]); else ander(i + 1, r.dev, r.naam, r.ms); });
    // sta je niet bij de eerste vijftig, dan staat onder de lijst waar je wel staat, met wie er net voor en net achter je zit
    const P = ikErin ? null : W.plaats(piste), ver50 = P && R.length >= 50 && P.r > R.length;
    if (ver50) { const b = P.r > R.length + 1 && P.boven; if (P.r > R.length + 1) uit.push([(b ? b[2] : P.ms) / 1000, 0, '<p class="rkGat">· · ·</p>']); if (b) ander(P.r - 1, ...b); }
    if (!ikErin && (rec || ver50)) uit.push(ver50 ? [P.ms / 1000, 0, ikRij(P.r, P.ms / 1000)] : [rec, 0, ikRij('', rec)]);
    if (ver50 && P.onder) ander(P.r + 1, ...P.onder);
    if (l && q) {   // de gouden tijd (je derde ster) en de baas (een kroon) staan tussen de spelers: ook als er nog niemand reed, is er dus iemand om te pakken
      uit.push([l[2], 1, `<div class="rk tr${m0 >= 3 ? ' ja' : ''}"><span>${STAR(m0 >= 3)}</span><b>${t('Gouden tijd')}</b><em>${h.fmt(l[2])}</em><i>${m0 >= 3 ? h.ico.vink : ''}</i></div>`]);
      uit.push([l[3], 1, `<button class="rk tr m4${m0 >= 4 ? ' ja' : ''}" data-baas="1" style="--k:${q.kleur}"><span>${kopBaas(q, m0 >= 4 ? 'au' : 'boos')}</span><b>${q.naam}${m0 >= 4 ? h.ico.kroon : ''}</b><em>${h.fmt(l[3])}</em><i>${h.ico.vlag}</i></button>`]);
    }
    uit.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    $('rankList').innerHTML = (uit.map((x) => x[2]).join('') || `<p class="leeg">${rijen ? t('Nog niemand. Jij eerst?') : ''}</p>`) + (rijen === false ? `<p class="leeg klein">${t('Geen verbinding')}</p>` : '') + (R.length >= 50 && W.plaats(piste) && W.plaats(piste).n > 50 ? `<p class="leeg klein">${t('{0} spelers', big(W.plaats(piste).n))}</p>` : '');
    const me = $('rankList').querySelector('.me'), vak = $('rankList').closest('.in'); vak.scrollTop = me && me.offsetTop + me.offsetHeight > vak.clientHeight ? me.offsetTop - vak.clientHeight / 2 : 0;
  }
  const ikRij = (r, s) => `<div class="rk me"><span${ver(r)}>${r === 1 ? '<u class="rk1">1</u>' : r && big(r)}</span><b>${esc(bijnaam())}</b><button class="dob" aria-label="${t('Een andere bijnaam')}">${DOBBEL}</button><em>${h.fmt(s)}</em><i></i></div>`;
  function tekenPlaatsen() {
    const nw = W.nieuws().filter((x) => h.kan(x.p)), l = W.alle().filter(h.kan).map((p) => ({ p, ...W.plaats(p), nw: nw.find((x) => x.p === p) })); for (const x of nw) if (!l.some((y) => y.p === x.p)) l.push({ p: x.p, r: 0, nw: x });
    l.sort((a, b) => !!b.nw - !!a.nw || (a.nw && b.nw ? vriend(b.nw.dev) - vriend(a.nw.dev) : 0) || a.r - b.r);
    const m = [0, 0, 0, 0, 0], M = medailles(); for (const p in M) if (h.kan(p)) m[M[p] | 0]++;
    const top = l.filter((x) => x.r === 1).length, tel = [[WERELD, top], [h.ico.kroon, m[4]], [STAR(true), m[3] + m[4]]];   // hoe vaak de snelste van de wereld, sneller dan de baas, onder de gouden tijd
    $('rankList').innerHTML = `<div class="wT">${tel.map(([ik, n]) => `<span class="${n ? '' : 'nul'}">${ik}<b>${n}</b></span>`).join('')}</div>` + (l.map((x) => `<button class="dg wP${x.nw ? ' weg' : ''}" data-p="${x.p}" style="--f:url(${h.beeld(x.p)})"><span${x.r === 1 ? ' class="top"' : ''}>${WERELD}${plek(x.r)}</span><b>${esc(h.naam(x.p))}${x.nw ? `<small>${esc(naamVan(x.nw.dev, x.nw.naam))} −${sec((x.nw.ik - x.nw.ms) / 1000)}</small>` : ''}</b>${x.nw ? `<i>${t('PAK TERUG')}</i>` : `<em>${x.ms ? h.fmt(x.ms / 1000) : ''}</em>`}</button>`).join('')
      || `<p class="leeg">${t('Rij een race uit, dan zie je hier waar je staat in de wereld.')}</p>`);
    $('rankList').closest('.in').scrollTop = 0;
  }
  const teken = () => { tab(); zetKop($('rankTitle'), blad === 'piste' ? h.naam(piste) : t(blad === 'comp' ? 'COMPETITIE' : 'MIJN PLAATSEN')); if (blad === 'piste') tekenPiste(); else if (blad === 'comp') tekenComp(); else tekenPlaatsen(); };
  function tekenComp() { $('rankList').innerHTML = h.comp.blad(); const me = $('rankList').querySelector('.me'), vak = $('rankList').closest('.in'); vak.scrollTop = me && me.offsetTop + me.offsetHeight > vak.clientHeight ? me.offsetTop - vak.clientHeight / 2 : 0; }
  const compVers = () => h.comp.ververs().then((ja) => { if (ja && blad === 'comp' && !$('rankPop').classList.contains('hide')) teken(); });
  async function open(id, b = 'piste') {
    piste = id; blad = b; rijen = null; $('rankPop').classList.remove('hide'); teken(); if (b === 'piste') laad(); if (b === 'comp') compVers();
  }
  async function laad() { const id = piste, l = await W.bord(id, h.sleutel(id)); if (piste !== id) return; rijen = l || false; if (blad === 'piste' && !$('rankPop').classList.contains('hide')) teken(); }
  $('rankPop').querySelector('.tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b || b.dataset.t === blad) return; blad = b.dataset.t; teken(); if (blad === 'piste' && !rijen) laad(); if (blad === 'comp') compVers(); });
  $('rankOk').addEventListener('click', () => $('rankPop').classList.add('hide'));
  $('rankList').addEventListener('click', (e) => {
    if (e.target.closest('.dob')) { nieuweBijnaam(); snd.ev('radtik'); hap.ask('tik'); teken(); return; }
    const a = e.target.closest('.rk'), b = e.target.closest('.wP');
    if (a && a.dataset.baas) race({ p: piste, baas: true }); else if (a && a.dataset.dev) race({ p: piste, dev: a.dataset.dev, naam: a.querySelector('b').textContent });
    if (b) { const x = W.nieuwsOp(b.dataset.p); if (x) race({ p: x.p, dev: x.dev, naam: naamVan(x.dev, x.naam) }); else { piste = b.dataset.p; blad = 'piste'; rijen = null; teken(); laad(); } }
  });

  // ---- iemand ging je voorbij terwijl je weg was: één kaart, één knop
  let kaart = null;
  function nieuws() {
    const l = W.vers().filter((x) => h.kan(x.p)); if (!l.length) return false; W.gezien(); const x = kaart = l.find((y) => vriend(y.dev)) || l[0], meer = W.nieuws().filter((y) => h.kan(y.p)).length - 1;
    $('nwKaart').innerHTML = `<div class="du race" style="--f:url(${h.beeld(x.p)})"><span class="duN">${esc(h.naam(x.p))}</span><span class="nwP">${WERELD}<b>${plek(x.van)}</b>${h.ico.pijl}<b>${plek(x.naar)}</b></span><div class="duV">${h.vs(x.ik / 1000, x.ms / 1000, naamVan(x.dev, x.naam))}</div></div>`;
    $('nwMeer').textContent = t(meer === 1 ? 'NOG 1 PISTE' : 'NOG {0} PISTES', meer); $('nwMeer').classList.toggle('hide', meer < 1);
    $('nieuwsPop').classList.remove('hide'); snd.ev('kopKwijt'); hap.ask('bonk'); return true;
  }
  $('nwX').addEventListener('click', () => $('nieuwsPop').classList.add('hide'));
  $('nwGo').addEventListener('click', () => { if (kaart) race({ p: kaart.p, dev: kaart.dev, naam: naamVan(kaart.dev, kaart.naam) }); });
  $('nwMeer').addEventListener('click', () => { $('nieuwsPop').classList.add('hide'); open(kaart.p, 'plaatsen'); });

  return { leeg, wereldRij, medaille, plaats, terug, open, nieuws, race, aantal: () => W.nieuws().filter((x) => h.kan(x.p)).length };
}
