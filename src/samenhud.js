// Wat je ziet van het samen-doel (samen.js): het tellertje tijdens de race, de strook met de kist op het eindscherm, en de kisten van je ploegen bij SAMEN.
// Het openen zelf is een eigen scherm (kistscherm.js). main.js geeft hier alles mee wat van buiten komt: de lijst met ploegen, het adres van het bord, delen en een naam vragen.
import { t } from './i18n.js';
import * as S from './samen.js';

const esc = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const ERBIJ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M12 4.500v15M4.500 12h15"/></svg>';
const hop = (e, k) => { e.classList.remove(k); void e.offsetWidth; e.classList.add(k); };

// h: { $, basis, snd, hap, ico (deel-knop), api, dev, naam(), net() (mag er verkeer zijn?), favs(), setFavs(l), vraag(kop, hint, klaar), deel(tekst, link), meld(tekst, goed), wortel(), naar() (naar SAMEN), open(uitslag, code) }
export function createSamenHud(h) {
  const { $, snd, hap } = h, vak = $('shKist'), strook = $('eKist'), tel = $('sPak');
  let ding = '', n = 0, koN = 0, dicht = 0, rij = 0, haalT = 0, vorigT = 0, klok = 0;
  const beeld = (x) => `${h.basis}${x}.webp`, ploegen = () => h.favs().slice(0, S.MAX_PLOEG), stand = (code, w) => S.stand(code, h.dev, h.naam(), w), dingNu = () => S.weekVan().ding;

  // ---- het bord: je stand naar elke ploeg, en terug krijg je die van de anderen
  async function stuur(codes = ploegen().map((p) => p.code), w) {
    if (!h.net()) return; await Promise.all(codes.map(async (code) => {
      const id = S.bordId(code, w); try { const r = await fetch(h.api + id, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dev: h.dev, naam: h.naam(), ...S.rit(S.mijn(w)) }) }); if (r.ok) S.bewaar(id, await r.json()); } catch (e) { /* geen internet: je stand blijft op dit toestel staan en gaat de volgende keer mee */ }
    }));
  }
  async function haal(code, w) { if (!h.net()) return; const id = S.bordId(code, w); try { const r = await fetch(h.api + id + S.bordVraag); if (r.ok) S.bewaar(id, await r.json()); } catch (e) { /* geen internet */ } }
  // hoe staat het? Bij het openen, bij SAMEN en als je terugkomt. Staat er bij de server minder dan hier (eerder geen internet), dan sturen we meteen
  async function kijk(nu) {
    const l = ploegen(); if (!l.length || (!nu && Date.now() - haalT < 15000)) return false; haalT = Date.now(); const was = aantal();
    await Promise.all(l.map(async ({ code }) => { await haal(code); const s = stand(code), ik = s.rij.find((r) => r[0] === h.dev); if (!ik || ik[2] < S.mijn()) await stuur([code]); }));   // sta je er deze week nog niet bij, dan zien de anderen je zo ook staan
    if (Date.now() - vorigT > 36e5) { vorigT = Date.now(); const v = S.vorigeWeek().id; if (S.mijn(v)) await Promise.all(l.map(({ code }) => haal(code, v))); }   // raakte er op het einde van vorige week nog een kist vol?
    teken(); return aantal() > was;
  }
  const kisten = () => { const v = S.vorigeWeek().id; return ploegen().flatMap((p) => { const o = S.mijn(v) ? stand(p.code, v) : null; return [...(o && o.klaar ? [{ ...p, s: o, oud: true }] : []), { ...p, s: stand(p.code) }]; }); };
  const aantal = () => kisten().filter((k) => k.s.klaar).length;

  // ---- een kist als kaart: de balk met drie kisten erop, en wie er al hoeveel in deed
  const balk = (s, ding = dingNu()) => { const d = S.deel(s.tot) * 100; return `<div class="kkB"><u><i style="width:${d.toFixed(1)}%"></i></u><b class="kkT"><img src="${beeld('exp/' + ding)}" alt="">${s.tot}</b>${S.KIST.map((k, i) => `<span class="kkK${i < s.op ? ' los' : i < s.vol ? ' vol' : ''}" style="left:${((i + 1) / S.KIST.length * 100).toFixed(1)}%"><img src="${beeld('kist/' + (i + 1) + (i < s.op ? 'o' : ''))}" alt=""><small>${k.n}</small></span>`).join('')}</div>`; };
  function kaart({ naam, code, s, oud }) {
    const over = S.weekVan().over, wacht = oud ? t('VORIGE WEEK') : s.op >= S.KIST.length ? t('VOL!') : over ? t('NOG {0} DAGEN', over + 1) : t('LAATSTE DAG'), l = s.leden.filter((x) => x.n || !x.ik || s.leden.length > 1).slice(0, 6), meer = s.leden.length - 6;
    const wie = `<div class="kkL">${l.map((x) => `<span${x.ik ? ' class="ik"' : ''}>${x.ik ? t('JIJ') : esc(x.naam)}<b>${x.n}</b></span>`).join('')}${meer > 0 ? `<span>+${meer}</span>` : ''}${s.leden.length < 2 || s.wacht ? `<button class="kkP" data-deel>${ERBIJ}${t('VRIEND')}</button>` : ''}</div>`;
    return `<div class="kk${s.klaar ? ' klaar' : ''}" data-code="${esc(code)}" data-week="${s.w}"><header><b${naam.length > 10 ? ' class="lang"' : ''}>${esc(naam)}</b><em>${wacht}</em>${oud ? '' : `<button class="ico" data-deel aria-label="${t('DEEL LINK')}">${h.ico}</button>`}</header>${balk(s, oud ? S.vorigeWeek().ding : undefined)}${s.klaar ? `<button class="groot" data-open>${t('OPEN DE KIST!')}</button>` : s.wacht ? `<p>${t('Vol! Haal er nog één vriend bij, dan gaat ze open.')}</p>${wie}` : s.tot ? wie : `<p><img src="${beeld('exp/' + dingNu())}" alt="">${t('Raap ze op in elke race')}</p>${s.leden.length > 1 ? wie : ''}`}</div>`;
  }
  function teken() {
    const l = kisten(), s = l.length ? null : stand('');
    vak.innerHTML = l.length ? l.map(kaart).join('') : `<div class="kk leeg"><header><b>${t('VUL SAMEN DE KIST')}</b></header>${balk({ ...s, op: 0, vol: 0 })}<button class="groot" data-maak>${t('MAAK EEN PLOEG')}</button></div>`;
  }
  vak.addEventListener('click', (e) => {
    const k = e.target.closest('.kk'), b = e.target.closest('button'); if (!k) return; const code = k.dataset.code, p = ploegen().find((x) => x.code === code);
    if (b && 'maak' in b.dataset) { maak(); return; } if (b && 'deel' in b.dataset) { if (p) deel(p); return; }
    if (k.classList.contains('klaar') && p) openen(code, k.dataset.week, p.naam);
  });

  // ---- een ploeg maken, iemand erbij halen, of zelf ergens bij komen via een link (?ploeg=CODE&n=naam)
  function maak() {
    h.vraag(t('Hoe heet jullie ploeg?'), t('bv. De Sneeuwberen'), (naam) => {
      const code = Array.from({ length: 12 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join(''), p = { naam: naam.slice(0, 16), code }; h.setFavs([p, ...h.favs()]); teken(); stuur([code]); deel(p);
    });
  }
  const deel = (p) => h.deel(t('Vul samen met mij de kist van {0} in Sleddor!', p.naam), `${h.wortel()}?ploeg=${p.code}&n=${encodeURIComponent(p.naam)}`);
  async function erin(code, naam) {
    const l = h.favs(), had = l.find((x) => x.code === code); if (!had) h.setFavs([{ naam: String(naam || t('Vrienden')).trim().slice(0, 16) || t('Vrienden'), code }, ...l].slice(0, 12));
    h.naar(); teken(); h.meld(t(had ? 'Je zit al bij {0}!' : 'Je zit bij {0}!', (had || h.favs()[0]).naam), true); snd.ev('starline'); await stuur([code]); teken();
  }
  function openen(code, w, naam) { const r = S.openKist(code, h.dev, h.naam(), w); if (!r) { teken(); return; } h.open({ ...r, naam }, code); teken(); }

  // ---- tijdens de race: iets opgeraapt, of iemand van de berg geduwd (die laat er een vallen)
  function start(W) { ding = W.samen || ''; n = koN = 0; rij = 0; clearTimeout(dicht); tel.className = 'hide'; if (ding) tel.querySelector('img').src = beeld('exp/' + ding); }
  function pak(k) {
    if (!ding) return; n += k; rij++; tel.querySelector('b').textContent = '+' + n; tel.className = ''; hop(tel, 'hop'); snd.ev('goudmunt' + Math.min(9, 1 + rij)); hap.ask('tik'); clearTimeout(dicht); dicht = setTimeout(() => tel.classList.add('weg'), 1700);
  }
  function duw() { if (!ding || koN >= S.KO_MAX) return; koN++; pak(1); }

  // ---- op het eindscherm: wat je opraapte, gaat in de kist (mee = je reed zelf, niet de automaat)
  function eind(mee) {
    tel.className = 'hide'; strook.className = 'hide'; if (!ding || !mee) return; const eerst = ploegen(), voor = eerst.map((p) => stand(p.code)), extra = n; n = 0;
    if (extra) { S.erbij(extra); stuur().then(() => { if (!strook.classList.contains('hide')) toon(false); teken(); }); }
    // de ploeg die het dichtst bij haar volgende kist zit
    const l = eerst.map((p, i) => ({ p, was: voor[i], s: stand(p.code) })).sort((a, b) => b.s.klaar - a.s.klaar || nog(a.s) - nog(b.s)), q = l[0] || { p: null, was: stand(''), s: stand('') }; if (!extra && !q.s.klaar) return;
    const toon = (anim) => {
      const s = q.p ? stand(q.p.code) : stand(''), k = Math.min(S.KIST.length, (s.klaar ? s.vol : s.vol + 1)), doel = S.KIST[k - 1].n, van = k > 1 ? S.KIST[k - 2].n : 0, pct = (x) => Math.max(0, Math.min(100, (x - van) / (doel - van) * 100));
      strook.className = s.klaar ? 'klaar' : ''; strook.innerHTML = `<img class="ekK" src="${beeld('kist/' + k)}" alt=""><span><b>${s.klaar ? t('OPEN DE KIST!') : q.p ? esc(q.p.naam) : t('VUL SAMEN DE KIST')}</b><u><i style="width:${pct(anim ? s.tot - extra : s.tot).toFixed(1)}%"></i><em>${Math.min(s.tot, doel)}/${doel}</em></u></span>${extra ? `<strong><img src="${beeld('exp/' + ding)}" alt="">+${extra}</strong>` : ''}`;
      if (anim) { clearTimeout(klok); klok = setTimeout(() => { const i = strook.querySelector('i'); if (i) i.style.width = pct(s.tot) + '%'; if (extra) { snd.ev('munt'); hop(strook, 'plof'); } if (s.klaar) snd.ev('starline'); }, 700); }
    };
    toon(true);
    strook.onclick = () => { const s = q.p && stand(q.p.code); if (s && s.klaar) { openen(q.p.code, s.w, q.p.naam); toon(false); } else h.naar(); };
  }
  const nog = (s) => (s.op >= S.KIST.length ? 1e6 : s.volgende.n - s.tot);

  return { start, pak, duw, eind, teken, kijk, erin, aantal, maak, get n() { return n; }, stand };
}
