// De tijdladder en jouw plaats in de wereld op het scherm (23 dec 2026). Andy: "Heeft iemand mijn tijd verbeterd? Wereldwijd. Niet enkel onderling."
//   na een race   een balk met brons, zilver, goud en het hoofd van de baas: jouw hoofd rijdt naar je plaats en er staat hoeveel er nog ontbreekt. Daaronder je plaats in
//                 de wereld en wie er net voor je staat: één tik en je rijdt tegen zijn rit
//   startscherm   je medaille en je plaats naast je tijd, en een rode knop als iemand je voorbijging
//   de ranking    spelers en treden door elkaar (ook als er nog niemand reed, is er dus iemand om te pakken), en een blad met al je plaatsen
//   nieuws        ging er iemand voorbij terwijl je weg was, dan staat dat één keer groot op het scherm, met één knop: PAK TERUG
// De regels staan in ladder.js (treden), wereld.js (plaatsen) en bijnaam.js (namen); hier staat alleen wat je ziet.
import { t, dec } from './i18n.js';
import { tijden, trede, volgende, plek, klim, medailles, TREDE } from './ladder.js';
import { bijnaam, nieuweBijnaam, kennissen } from './bijnaam.js';

const esc = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const DOBBEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4.500" fill="currentColor"/><g fill="#fff"><circle cx="8" cy="8" r="1.900"/><circle cx="16" cy="8" r="1.900"/><circle cx="12" cy="12" r="1.900"/><circle cx="8" cy="16" r="1.900"/><circle cx="16" cy="16" r="1.900"/></g></svg>';
export const WERELD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.200"/><path d="M3 12h18M12 2.800c-5 5-5 13.400 0 18.400M12 2.800c5 5 5 13.400 0 18.400"/></svg>';
const sec = (d) => dec(Math.max(0.1, Math.round(d * 10) / 10)) + ' s';

//   h: { $, basis, snd, hap, ico, medal(0 goud, 1 zilver, 2 brons), fmt, kop() -> je eigen hoofd, naam(piste), beeld(piste), baas(piste) -> { id, naam, slee, kleur },
//        wereld, sleutel(piste), record(piste), kan(piste), rivaal(piste, toestel, naam), baasRace(piste), feest(n), prijs(id), pas() = past alles nog op het scherm }
export function createWereldHud(h) {
  const { $, snd, hap } = h, W = h.wereld;
  const naamVan = (dev, naam) => kennissen()[dev] || naam, vriend = (dev) => !!kennissen()[dev];
  const kopBaas = (q, g) => `<img src="${h.basis}bazen/${q.id}-${g}.webp" alt="">`;
  const munt = (m, q, dicht) => (m < 4 ? h.medal(3 - m) : kopBaas(q, dicht ? 'boos' : 'au'));   // het teken van een trede: 1 brons, 2 zilver, 3 goud, 4 het hoofd van de baas

  // ---- na een race: de balk
  let nr = 0, raf = 0, pak = null;
  function leeg() { nr++; cancelAnimationFrame(raf); pak = null; $('eTrap').classList.add('hide'); $('eWereld').classList.add('hide'); }
  // een rit is binnen: { munt, regel } = wat je ermee verdiende, en wat er groot bij je tijd staat
  function einde(id, tijd, beste) {
    const l = tijden(id), q = h.baas(id); if (!l || !q) return { munt: 0, treden: 0, regel: '' };
    const k = klim(id, Math.min(tijd, beste || tijd)), naar = plek(id, tijd), e = $('eTrap'), wie = nr, doel = k.nu < 4 ? k.nu + 1 : 0;
    e.innerHTML = `<u><i></i></u>${[1, 2, 3, 4].map((m) => `<span class="tM m${m}${m <= k.was ? ' ja' : ''}" style="left:${m * 25}%">${munt(m, q, m > k.nu)}</span>`).join('')}
      <span class="tIk"><img src="${esc(h.kop())}" alt=""></span><b class="tNog${naar > 0.5 ? ' links' : ''}">${doel ? t('nog {0}', sec(tijd - l[doel - 1])) : ''}</b>`;
    e.className = ''; const ik = e.querySelector('.tIk'), vul = e.querySelector('u i'), nog = e.querySelector('.tNog'), M = [...e.querySelectorAll('.tM')], nieuw = new Set([1, 2, 3, 4].filter((m) => m > k.was && m <= k.nu)); let t0 = 0;
    const zet = (x) => { ik.style.left = nog.style.left = x * 100 + '%'; vul.style.width = x * 100 + '%'; };
    const plof = (m) => { nieuw.delete(m); M[m - 1].classList.add('ja', 'plof'); if (m === 4) { snd.ev('baas:boos:' + q.id); snd.ev('radwin'); h.feest(90); } else snd.ev('radstempel'); hap.ask(m > 2 ? 'boem' : 'bonk'); };
    zet(0); const stap = (nu) => {
      if (wie !== nr) return; if (!t0) t0 = nu + 450; const u = Math.max(0, Math.min(1, (nu - t0) / (500 + 900 * naar))), x = naar * (1 - (1 - u) ** 3); zet(x);
      for (const m of [...nieuw]) if (x >= m / 4 - 0.004 || (u === 1 && naar < m / 4)) plof(m);   // een trede die je al had met je record, maar waar je nog niets voor kreeg, komt op het einde
      if (u < 1) raf = requestAnimationFrame(stap); else { nog.classList.toggle('aan', !!doel); if (doel) M[doel - 1].classList.add('doel'); }
    };
    raf = requestAnimationFrame(stap);
    return { munt: k.munt, treden: Math.max(0, k.nu - k.was), regel: k.nu > k.was ? (k.nu === 4 ? t('SNELLER DAN {0}!', q.naam.toUpperCase()) : t(TREDE[k.nu - 1]) + '!') : '' };
  }
  // je plaats in de wereld, zodra de server antwoordt. belofte -> { van, naar, n, boven }
  async function wereldRij(id, belofte) {
    const wie = nr, e = $('eWereld'), rust = new Promise((k) => setTimeout(k, 1500)); if (navigator.onLine === false) return;
    e.className = 'wacht'; e.disabled = true; e.innerHTML = `<strong>${WERELD}</strong><span><b>. . .</b></span>`;   // de plek is er al terwijl de server antwoordt: dan verspringt er niets
    const w = await belofte; await rust; if (wie !== nr) return; if (!w || !w.n) { e.classList.add('hide'); h.pas(); return; }
    const eerst = w.naar === 1, b = w.boven, o = eerst && w.onder, d = b ? h.record(id) - b[2] / 1000 : 0, omhoog = w.van > w.naar && w.naar > 0;
    pak = b ? { p: id, dev: b[0], naam: naamVan(b[0], b[1]) } : null;
    const zin = eerst ? (w.n > 1 ? t('SNELSTE VAN DE WERELD!') : t('JIJ BENT DE EERSTE!')) : t('PAK {0}!', pak.naam.toUpperCase());
    e.className = eerst && w.n > 1 ? 'top' : ''; e.disabled = !pak;
    e.innerHTML = `<strong>${eerst ? h.ico.kroon : WERELD}<b>${w.naar || '50+'}</b></strong><span><b${zin.length > (pak ? 13 : 20) ? ' class="lang"' : ''}>${esc(zin)}</b>${pak ? `<small>${t('{0} voor je', sec(d))}</small>` : o ? `<small>${t('{0} zit {1} achter je', esc(naamVan(o[0], o[1])), sec(o[2] / 1000 - h.record(id)))}</small>` : ''}</span>${pak ? `<i>${h.ico.vlag}</i>` : ''}`;
    if (w.terug) h.prijs('terug'); if (eerst && w.n > 1) h.prijs('record');
    if (eerst && w.n > 1 && w.van !== 1) { snd.ev('radjackpot'); h.feest(120); hap.ask('goed'); } else snd.ev(omhoog || eerst ? 'starline' : 'count');
    if (omhoog) {   // je gaat omhoog: het getal telt af naar je nieuwe plaats
      const g = e.querySelector('strong b'), n = Math.min(12, w.van - w.naar); for (let i = 0; i <= n; i++) setTimeout(() => { if (wie === nr) { g.textContent = Math.round(w.van + (w.naar - w.van) * i / n); if (i === n) e.classList.add('hop'); } }, i * 70);
      g.textContent = w.van;
    }
    h.pas();
  }
  $('eWereld').addEventListener('click', () => { if (pak) race(pak); });
  let bezig = false;
  const race = async (d) => { if (bezig) return; bezig = true; for (const id of ['rankPop', 'nieuwsPop']) $(id).classList.add('hide'); try { await (d.baas ? h.baasRace(d.p) : h.rivaal(d.p, d.dev, d.naam)); } finally { bezig = false; } };

  // ---- het startscherm: je medaille voor je tijd, je plaats erachter, en eronder een rode knop als iemand je voorbijging
  const hoogst = (id, rec) => Math.max(medailles()[id] | 0, trede(id, rec));
  const medaille = (id, rec) => { const m = rec ? hoogst(id, rec) : 0, q = h.baas(id); return m && q ? `<span class="mMed m${m}">${munt(m, q)}</span>` : ''; };
  const plaats = (id) => { const w = W.plaats(id); return w ? `<button class="mWer${w.r === 1 ? ' top' : ''}" data-wereld="${id}" aria-label="${t('Ranking')}">${w.r === 1 ? h.ico.kroon : WERELD}${w.r}</button>` : ''; };
  const terug = (id) => { const x = W.nieuwsOp(id); return x ? `<button class="mPak" data-pak="${id}">${t('PAK {0} TERUG!', esc(naamVan(x.dev, x.naam).toUpperCase()))}</button>` : ''; };
  $('mKop').addEventListener('click', (e) => { const a = e.target.closest('[data-pak]'), b = e.target.closest('[data-wereld]'), x = a && W.nieuwsOp(a.dataset.pak); if (x) race({ p: x.p, dev: x.dev, naam: naamVan(x.dev, x.naam) }); else if (b) open(b.dataset.wereld); });

  // ---- de ranking. Blad 1: deze piste; blad 2: al je plaatsen
  let piste = '', blad = 'piste', rijen = null;
  const tab = () => { for (const b of $('rankPop').querySelectorAll('.tabs button')) { b.classList.toggle('on', b.dataset.t === blad); } $('rankPop').querySelector('.tabs em').textContent = W.nieuws().length || ''; };
  function tekenPiste() {
    const l = tijden(piste), q = h.baas(piste), rec = h.record(piste), m0 = rec ? hoogst(piste, rec) : 0, R = rijen || [], ikErin = R.some((r) => r.dev === h.dev), uit = [];
    R.forEach((r, i) => { const ik = r.dev === h.dev, s = r.ms / 1000, v = vriend(r.dev);
      uit.push([s, 0, ik ? ikRij(i + 1, s) : `<button class="rk${v ? ' vr' : ''}" data-dev="${esc(r.dev)}"><span>${i ? i + 1 : h.ico.kroon}</span><b>${esc(naamVan(r.dev, r.naam))}</b>${v ? h.ico.samen : ''}<em>${h.fmt(s)}</em><i>${h.ico.vlag}</i></button>`]); });
    if (!ikErin && rec) uit.push([rec, 0, ikRij('', rec)]);
    if (l && q) for (let m = 1; m <= 4; m++) { const op = m <= m0, w = `<span>${munt(m, q, !op)}</span><b>${m < 4 ? t(TREDE[m - 1]) : q.naam}</b><em>${h.fmt(l[m - 1])}</em>`;
      uit.push([l[m - 1], 1, m < 4 ? `<div class="rk tr m${m}${op ? ' ja' : ''}">${w}<i>${op ? h.ico.vink : ''}</i></div>` : `<button class="rk tr m4${op ? ' ja' : ''}" data-baas="1" style="--k:${q.kleur}">${w}<i>${h.ico.vlag}</i></button>`]); }
    uit.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    $('rankList').innerHTML = (uit.map((x) => x[2]).join('') || `<p class="leeg">${rijen ? t('Nog niemand. Jij eerst?') : ''}</p>`) + (rijen === false ? `<p class="leeg klein">${t('Geen verbinding')}</p>` : '');
    const me = $('rankList').querySelector('.me'), vak = $('rankList').closest('.in'); vak.scrollTop = me && me.offsetTop + me.offsetHeight > vak.clientHeight ? me.offsetTop - vak.clientHeight / 2 : 0;
  }
  const ikRij = (r, s) => `<div class="rk me"><span>${r === 1 ? h.ico.kroon : r}</span><b>${esc(bijnaam())}</b><button class="dob" aria-label="${t('Een andere bijnaam')}">${DOBBEL}</button><em>${h.fmt(s)}</em><i></i></div>`;
  function tekenPlaatsen() {
    const nw = W.nieuws().filter((x) => h.kan(x.p)), l = W.alle().filter(h.kan).map((p) => ({ p, ...W.plaats(p), nw: nw.find((x) => x.p === p) })); for (const x of nw) if (!l.some((y) => y.p === x.p)) l.push({ p: x.p, r: 0, nw: x });
    l.sort((a, b) => !!b.nw - !!a.nw || (a.nw && b.nw ? vriend(b.nw.dev) - vriend(a.nw.dev) : 0) || a.r - b.r);
    const m = [0, 0, 0, 0, 0], M = medailles(); for (const p in M) if (h.kan(p)) m[M[p] | 0]++;
    const top = l.filter((x) => x.r === 1).length, tel = [[h.ico.kroon, top], ['<img src="' + h.basis + 'bazen/sneeuw-au.webp" alt="">', m[4]], [h.medal(0), m[3]], [h.medal(1), m[2]], [h.medal(2), m[1]]];
    $('rankList').innerHTML = `<div class="wT">${tel.map(([ik, n]) => `<span class="${n ? '' : 'nul'}">${ik}<b>${n}</b></span>`).join('')}</div>` + (l.map((x) => `<button class="dg wP${x.nw ? ' weg' : ''}" data-p="${x.p}" style="--f:url(${h.beeld(x.p)})"><span>${x.r === 1 ? h.ico.kroon : WERELD}${x.r || '50+'}</span><b>${esc(h.naam(x.p))}${x.nw ? `<small>${esc(naamVan(x.nw.dev, x.nw.naam))} −${sec((x.nw.ik - x.nw.ms) / 1000)}</small>` : ''}</b>${x.nw ? `<i>${t('PAK TERUG')}</i>` : `<em>${x.ms ? h.fmt(x.ms / 1000) : ''}</em>`}</button>`).join('')
      || `<p class="leeg">${t('Rij een race uit, dan zie je hier waar je staat in de wereld.')}</p>`);
    $('rankList').closest('.in').scrollTop = 0;
  }
  const teken = () => { tab(); $('rankTitle').textContent = blad === 'piste' ? h.naam(piste) : t(blad === 'comp' ? 'COMPETITIE' : 'MIJN PLAATSEN'); if (blad === 'piste') tekenPiste(); else if (blad === 'comp') tekenComp(); else tekenPlaatsen(); };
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
    $('nwKaart').innerHTML = `<div class="du race" style="--f:url(${h.beeld(x.p)})"><span class="duN">${esc(h.naam(x.p))}</span><span class="nwP">${WERELD}<b>${x.van}</b>${h.ico.pijl}<b>${x.naar > 50 ? '50+' : x.naar}</b></span><div class="duV">${h.vs(x.ik / 1000, x.ms / 1000, naamVan(x.dev, x.naam))}</div></div>`;
    $('nwMeer').textContent = t(meer === 1 ? 'NOG 1 PISTE' : 'NOG {0} PISTES', meer); $('nwMeer').classList.toggle('hide', meer < 1);
    $('nieuwsPop').classList.remove('hide'); snd.ev('kopKwijt'); hap.ask('bonk'); return true;
  }
  $('nwX').addEventListener('click', () => $('nieuwsPop').classList.add('hide'));
  $('nwGo').addEventListener('click', () => { if (kaart) race({ p: kaart.p, dev: kaart.dev, naam: naamVan(kaart.dev, kaart.naam) }); });
  $('nwMeer').addEventListener('click', () => { $('nieuwsPop').classList.add('hide'); open(kaart.p, 'plaatsen'); });

  return { leeg, einde, wereldRij, medaille, plaats, terug, open, nieuws, race, aantal: () => W.nieuws().filter((x) => h.kan(x.p)).length, volgende };
}
