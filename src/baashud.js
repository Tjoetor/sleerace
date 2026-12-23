// Wat je op het scherm ziet in een gevecht met een baas (23 dec). Alles in de stijl van de race, en bijna geen woorden:
//   - zijn kop met zijn hartjes, op de plek waar anders je plaats staat (daarna: de munten die je opraapt)
//   - een tekstballon die met hem meebeweegt: daar roept hij zijn truc, lacht hij je uit en jammert hij als je hem raakt
//   - ei, spuug of taart op je scherm, dat naar beneden glijdt
//   - de eerste keren een korte wenk in de pil van de coach: gooien, uitwijken, remmen voor de geit
// main.js roept begin() aan bij een nieuwe piste, start() bij het aftellen, ev() in elke rekenstap en frame() elk beeld.
import { t } from './i18n.js';
import { BAZEN, TRUC, pantser, MUNT } from './baas.js';

// start = aan de start, au = geraakt (om de beurt), lach = jij bent geraakt, boos = hij komt terug, eind = de laatste sprint, ko = terwijl hij wegvliegt
const ZIN = {
  sneeuw: { start: t('LES ÉÉN: VALLEN!'), au: [t('MIJN KAPSEL!'), t('AUW! MIJN NEUS!')], lach: t('GOED OEFENEN, HÉ!'), boos: t('STRAFLES!'), eind: t('TOT BENEDEN!'), ko: t('MIJN KAPSEEEL!') },
  boer: { start: t('VAN MIJN VELD!'), au: [t('MIJN HOED!'), t('AUW! MIJN SNOR!')], lach: t('RECHT IN DE MEST!'), boos: t('NU BEN IK BOOS!'), eind: t('IK MOET NOG MELKEN!'), ko: t('MIJN KOEIEEEN!') },
  tover: { start: t('JIJ WORDT EEN KIKKER!'), au: [t('MIJN WRAT!'), t('AUW! MIJN NEUS!')], lach: t('HI HI HI!'), boos: t('NU WORDT HET ERG!'), eind: t('IK VLIEG AL!'), ko: t('MIJN BEZEEEM!') },
  ijs: { start: t('GRRR! MIJN BERG!'), au: [t('WAAAH!'), t('AUW! MIJN HOORN!')], lach: t('HAR HAR HAR!'), boos: t('YETI BOOS!'), eind: t('YETI SNEL!'), ko: t('MAMAAAA!') },
  woestijn: { start: t('BUIG VOOR DE KONING!'), au: [t('MIJN KROON!'), t('AUW! MIJN BULT!')], lach: t('KONINKLIJK RAAK!'), boos: t('HOOGVERRAAD!'), eind: t('DE KONING GAAT VOOR!'), ko: t('MIJN KROOOON!') },
  zwart: { start: t('BÈÈÈH! AAN DE KANT!'), au: [t('BÈÈÈ... AUW!'), t('MIJN SIKJE!')], lach: t('BÈ-HÈ-HÈ!'), boos: t('BÈÈÈÈÈH!'), eind: t('BÈÈÈDANKT!'), ko: t('BÈÈÈÈÈÈÈÈ!') },
  kermis: { start: t('KOM DAT ZIEN!'), au: [t('MIJN HOED!'), t('NIET MIJN SNOR!')], lach: t('APPLAUS VOOR MIJ!'), boos: t('EXTRA VOORSTELLING!'), eind: t('DE GROTE FINALE!'), ko: t('UITVERKOOOCHT!') },
  wereld: { start: t('IK WIN ALTIJD.'), au: [t('ONMOGELIJK!'), t('AUW! MIJN MEDAILLE!')], lach: t('TE MAKKELIJK!'), boos: t('NU ECHT!'), eind: t('GOUD IS VOOR MIJ!'), ko: t('MIJN GOOOUD!') },
  dino: { start: t('IK HEB HONGER!'), au: [t('MIJN TAND!'), t('AUW! MIJN STAART!')], lach: t('LEKKER MALS!'), boos: t('NU MET SAUS!'), eind: t('MIJN TOETJE LOOPT WEG!'), ko: t('MIJN ETEEEN!') },
  ruimte: { start: t('IK KOM IN VREDE. NIET!'), au: [t('MIJN ANTENNE!'), t('AUW! MIJN DERDE OOG!')], lach: t('WIEP WIEP WIEP!'), boos: t('NU ZIE IK GROEN!'), eind: t('MIJN UFO IS SNELLER!'), ko: t('NAAR HUIIIS!') },
};
// wat er met jou gebeurt, in een klein regeltje
const RAAK = { ei: t('PLETS!'), spuug: t('BAH!'), taart: t('TAART!'), kikker: t('KWAAK! JE BENT EEN KIKKER'), ijs: t('GLAD!'), boe: t('NEP!'), wiebel: t('BONK!'), schok: t('BZZZT!') };
const HART = '<svg viewBox="0 0 24 23" aria-hidden="true"><path d="M12 21.500C5 16 1.500 12.300 1.500 7.900A5.600 5.600 0 0 1 12 5.200a5.600 5.600 0 0 1 10.500 2.700c0 4.400-3.500 8.100-10.500 13.600z" stroke="#16202e" stroke-width="2" stroke-linejoin="round"/><path d="M5 8a2.600 2.600 0 0 1 2.600-2.700" fill="none" stroke="#fff" stroke-width="1.900" stroke-linecap="round" opacity=".85"/></svg>';
// een spat: een ronde vlek met uitlopers en drie druppels die langer worden. binnen = wat er middenin ligt
const vlek = (kl, kl2, binnen) => `<svg viewBox="0 0 200 230" aria-hidden="true"><g fill="${kl}"><path d="M99 22c13-19 38-10 38 12 0 7 5 9 11 5 19-12 37 9 24 27-4 6-2 11 6 11 24 0 28 33 5 39-8 2-9 8-3 14 16 17-3 40-24 30-7-3-12 0-12 8 0 22-31 27-39 6-3-8-9-8-13-1-12 20-42 11-40-13 1-8-4-12-11-8-22 11-39-15-21-31 6-6 4-11-4-13C-8 103-1 70 24 74c8 1 11-4 7-11-11-19 10-38 28-25 7 5 12 2 13-6 3-20 18-24 27-10z"/>
<rect class="dr" x="52" y="120" width="17" height="82" rx="8.500"/><rect class="dr" x="92" y="128" width="21" height="98" rx="10.500"/><rect class="dr" x="139" y="118" width="15" height="70" rx="7.500"/></g><path d="M44 74c6-15 19-22 34-23" fill="none" stroke="${kl2}" stroke-width="9" stroke-linecap="round"/>${binnen}</svg>`;
const SPAT = {
  ei: vlek('#fffdf6', '#ffffff', '<ellipse cx="102" cy="99" rx="37" ry="34" fill="#ffb81a"/><path d="M80 88c4-9 11-13 20-13" fill="none" stroke="#ffe9a0" stroke-width="8" stroke-linecap="round"/>'),
  spuug: vlek('#9be02e', '#e4ff9c', '<circle cx="82" cy="112" r="10" fill="#c9f56a"/><circle cx="122" cy="84" r="14" fill="#c9f56a"/><circle cx="116" cy="124" r="6" fill="#c9f56a"/>'),
  taart: vlek('#fff6ea', '#ffffff', '<path d="M60 118c12-14 20 6 32-6s20 8 32-4 14 2 20-2" fill="none" stroke="#ff8ab0" stroke-width="13" stroke-linecap="round"/><circle cx="101" cy="80" r="17" fill="#e5352b"/><circle cx="95" cy="74" r="5" fill="#fff"/><path d="M101 63c2-10 8-15 16-17" fill="none" stroke="#3b7a2a" stroke-width="5" stroke-linecap="round"/>'),
};
const TIPKEY = 'sleerace.baastip';

export function createBaasHud({ $, stage, basis, munt, doe }) {   // doe = { snd, hap, groot, klein, kick, traag }: wat main.js laat horen, voelen en zien
  const doos = $('baasP'), kop = $('bKop'), hart = $('bHart'), zegt = $('bZegt'), tekst = zegt.firstElementChild, splat = $('bSplat'), lint = $('bNaam'), tip = $('tip'), hud = tip.parentElement;
  let B = null, q = null, gez = '', hartN = -1, zinT = 0, splatNr = 0, muntN = -1, auN = 0, tipNu = '', open = false, eind = false, wasOpen = false, ketstT = 0, maat = [0, 0], geleerd = {};
  try { geleerd = JSON.parse(localStorage.getItem(TIPKEY)) || {}; } catch (e) { /* geen opslag */ }
  const leer = (k) => { geleerd[k] = (geleerd[k] || 0) + 1; try { localStorage.setItem(TIPKEY, JSON.stringify(geleerd)); } catch (e) { /* geen opslag */ } };
  const speel = (e, k) => { e.classList.remove(k); void e.offsetWidth; e.classList.add(k); };
  function zeg(txt, secs = 1.3, soort = '') { if (!txt) return; tekst.textContent = txt; zinT = secs; zegt.className = 'aan ' + soort; zegt.style.animation = 'none'; void zegt.offsetWidth; zegt.style.animation = ''; }
  const stem = (wat) => doe.snd('baas:' + wat + ':' + q.id);
  function gezicht(g) { if (g === gez) return; gez = g; kop.src = `${basis}bazen/${q.id}-${g}.webp`; }
  function wenk(k, txt = '', pols = '') { if (k === tipNu) return; tipNu = k; tip.textContent = txt; tip.classList.toggle('hide', !txt); tip.classList.remove('ok'); for (const [kl, l] of [['wijsL', 'l'], ['wijsR', 'r'], ['wijsI', 'i'], ['wijsV', 'v']]) hud.classList.toggle(kl, pols.includes(l)); }
  const hartjes = (n, b = q) => Array.from({ length: b.hart }, (_, i) => `<i class="${i < n ? '' : 'weg'}">${HART}</i>`).join(''), harten = (n) => { hartN = n; hart.innerHTML = hartjes(n); };

  const api = {
    // een nieuwe piste: is het er een met een baas, dan komt zijn kop in beeld en worden zijn vier gezichten alvast geladen
    begin(W) {
      q = W.baas ? BAZEN[W.baas] : null; stage.classList.toggle('baasG', !!q); splat.textContent = ''; zegt.className = ''; wenk(''); if (!q) return;
      doos.style.setProperty('--k', q.kleur); for (const g of ['gewoon', 'lach', 'au', 'boos']) new Image().src = `${basis}bazen/${q.id}-${g}.webp`;
      gez = ''; gezicht('lach'); harten(q.hart); doos.classList.remove('munt'); lint.innerHTML = `<b class="doek" style="--k:${q.kleur}">${q.naam}</b>`; lint.className = '';
    },
    start() { if (!q) return; B = null; hartN = -1; muntN = -1; auN = 0; splatNr = 0; eind = false; open = wasOpen = false; ketstT = 0; splat.textContent = ''; harten(q.hart); doos.className = 'baasP'; gezicht('lach'); wenk(''); speel(lint, 'toon'); zeg(ZIN[q.id].start, 3.2); doe.snd('baas:intro'); setTimeout(() => q && stem('lach'), 900); },
    hartjes,
    stop() { zegt.className = ''; splat.textContent = ''; wenk(''); lint.className = ''; },
    zin: (k) => { const z = q && ZIN[q.id][k]; return Array.isArray(z) ? z[0] : z || ''; },
    // één rekenstap: wat er net gebeurde. B.ev is een rij namen; na 'raak' en 'truc' volgt welke soort
    ev(R) {
      const b = R.baas; if (!b || !q || !b.ev.length) return;
      for (let i = 0; i < b.ev.length; i++) {
        const e = b.ev[i];
        if (e === 'truc') { const id = b.ev[++i]; zeg(t(TRUC[id].roep), 1.5, 'roep'); stem('roep'); }
        else if (e === 'raak') { const d = b.ev[++i], s = { ei: 'ei', spuug: 'spuug', taart: 'taart', fles: 'kikker', pegel: 'ijs', doos: 'boe', laser: 'schok' }[d] || 'wiebel'; doe.klein(RAAK[s], 1.1, 'crash'); doe.snd(s === 'schok' ? 'schok' : 'baas:' + (s === 'kikker' ? 'kikker' : s === 'wiebel' || s === 'boe' ? 'bonk' : 'spat')); setTimeout(() => q && stem('lach'), 260); zeg(ZIN[q.id].lach, 1.6); doe.hap('bonk'); }
        else if (e === 'au') { doe.snd('baas:au'); if (b.hart > 0) { stem('au'); const l = ZIN[q.id].au; zeg(l[auN++ % l.length], 1.7, 'au'); doe.groot(t('RAAK!'), 0.8, 'go zij'); doe.traag(0.32); } doe.kick(); doe.hap('bonk'); if (b.laatst === 'bal') leer('gooi'); else if (b.laatst === 'ram') leer('ram'); }
        else if (e === 'ko') { doe.snd('baas:ko'); stem('ko'); zeg(ZIN[q.id].ko, 1.4, 'au'); doe.groot(t('K.O.!'), 2, 'go zij ko'); doe.traag(0.95); doe.hap('boem'); splat.textContent = ''; }
        else if (e === 'ketst') { doe.snd('baas:ketst'); ketstT = 1.8; if (zinT <= 0.2) zeg(t('KETST AF!'), 0.8); }
        else if (e === 'terug') { doe.snd('baas:terug'); doe.klein(t('TERUG NAAR AFZENDER!'), 1.1, 'go'); doe.hap('tik'); }
        else if (e === 'duik') { zeg(t('MIS!'), 0.7); doe.snd('duik'); }
        else if (e === 'boos') { stem('boos'); zeg(ZIN[q.id].boos, 1.4, 'boos'); }
        else if (e === 'kantel') { doe.snd('baas:kantel'); doe.klein(t('STUUR TEGEN!'), 1.4, 'crash'); doe.hap('bonk'); }
        else if (e === 'mis') { doe.snd('baas:mis'); doe.klein(t('GEMIST!'), 1, 'go'); if (q.id === 'zwart') leer('geit'); }
        else if (e === 'gestoot') { doe.snd('baas:bonk'); doe.klein(t('BEUK!'), 1, 'crash'); zeg(ZIN[q.id].lach, 1.4); }
        else if (e === 'gehapt') { doe.snd('baas:bonk'); doe.klein(t('HAP!'), 1, 'crash'); zeg(ZIN[q.id].lach, 1.4); setTimeout(() => q && stem('lach'), 260); doe.hap('boem'); }
        else if (e === 'kwaak') doe.snd('baas:kwaak'); else if (e === 'ontkikker') { doe.snd('baas:ontkikker'); doe.klein(t('WEER MENS!'), 0.9, 'go'); }
        else if (e === 'munt') doe.snd('munt'); else doe.snd('baas:' + e);   // gooi, plons, spulstuk, snuif, stoot, bots
      }
    },
    // elk beeld: zijn gezicht, de ballon boven zijn hoofd, de spatten en de wenken
    frame(R, dt, view, state, auto) {
      if (!q) return; const b = R.baas; if (!b) return; B = b; const pl = R.player, race = state === 'race';
      const m = view.baas && view.baas.mond && view.baas.mond(), w = stage.clientWidth, h = stage.clientHeight;
      if (zinT > 0) {
        zinT -= dt; const zie = m && m.zicht; if (zinT <= 0 || !zie) { if (zinT <= 0) zegt.classList.remove('aan'); zegt.style.visibility = zie ? '' : 'hidden'; }
        if (zie) { zegt.style.visibility = ''; if (zegt.dataset.z !== tekst.textContent || maat[2] !== w) { zegt.dataset.z = tekst.textContent; maat = [zegt.offsetWidth, zegt.offsetHeight, w]; } const em = maat[1] / 2, half = maat[0] / 2, x = (m.x + 1) / 2 * w, y = (1 - m.y) / 2 * h, bov = maat[1] + h * (w < h ? 0.115 : 0.06), py = Math.max(bov, y), naast = y < bov - 6 ? (x > w * 0.62 ? -1 : 1) * (half + h * 0.1) : 0, px = Math.max(half + 8, Math.min(w - half - 8, x + naast));   // geen plaats boven zijn hoofd: dan ernaast
          zegt.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -100%)`; zegt.style.setProperty('--p', Math.max(-half + em, Math.min(half - em, x - px)).toFixed(1) + 'px'); }
      }
      if (b.ko) { if (!doos.classList.contains('munt') && b.koT > 0.7) { doos.classList.add('munt'); hart.innerHTML = munt() + '<b>0</b>'; muntN = 0; speel(doos, 'plop'); } if (muntN >= 0 && muntN !== b.muntN) { muntN = b.muntN; hart.lastElementChild.textContent = muntN * MUNT; speel(doos, 'plop'); } }
      else if (hartN !== b.hart) { const min = b.hart < hartN; harten(b.hart); if (min) { const x = hart.children[b.hart]; if (x) speel(x, 'breek'); speel(doos, 'plop'); } }
      const dicht = race && !b.ko && pantser(b); gezicht(b.ko || b.dom > 0 || b.af > 0 ? 'au' : b.lach > 0 || !race && !pl.finished ? 'lach' : b.boos > 0 || b.stoot || dicht ? 'boos' : 'gewoon');
      open = race && !b.ko && !dicht && !(b.dom > 0) && !(b.af > 0) && !b.stoot && b.t > 1.2 && !b.r.finished; if (open !== wasOpen) { wasOpen = open; doos.classList.toggle('open', open); if (open) doe.snd('baas:klaar'); }
      if (race && !eind && !b.ko && pl.prog > R.W.sFinish * 0.86 && !(b.dom > 0)) { eind = true; if (b.r.prog > pl.prog - 4) zeg(ZIN[q.id].eind, 1.5); }
      if (b.splat && b.splat.nr !== splatNr) { splatNr = b.splat.nr; splat.innerHTML = `<div style="--r:${Math.round(Math.random() * 50 - 25)}deg">${SPAT[b.splat.soort]}</div>`; } else if (!b.splat && splat.firstChild) splat.textContent = '';
      ketstT = Math.max(0, ketstT - dt);
      if (auto || !race || b.ko || pl.mode !== 'race') { wenk(''); return; }
      const bal = pl.item === 'bal' || pl.item === 'bal3', dichtbij = Math.abs(b.r.prog - pl.prog) < 40;
      if (b.stoot && b.stoot.soort === 'hap') wenk('hap', b.stoot.f === 'aan' ? t('STUUR WEG!') : '', b.stoot.f === 'aan' ? 'lr' : '');
      else if (b.stoot && b.stoot.f !== 'los' && (geleerd.geit || 0) < 3) wenk('geit', t('REM OF BOOST!'), 'lr');
      else if (open && bal && dichtbij && (geleerd.gooi || 0) < 4) wenk('gooi', t('VEEG OMHOOG: GOOI!'), 'iv');
      else if (open && !bal && dichtbij && pl.boost > 0.25 && (geleerd.ram || 0) < 2) wenk('ram', t('RAM DE BAAS MET JE BOOST!'));
      else if (dicht && ketstT > 0) wenk('wacht', t('WACHT TOT DE RING GEEL IS'));
      else if (b.truc && (geleerd.wijk || 0) < 5) { if (tipNu !== 'wijk') leer('wijk'); wenk('wijk', t('WIJK UIT!')); }
      else if (!b.truc) wenk('');
    },
  };
  return api;
}
