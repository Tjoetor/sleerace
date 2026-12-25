// Wat je op het scherm ziet in een rit van een expeditie (expeditie.js), in de stijl van de race en bijna zonder woorden:
//   - op de plek van je plaats: een plaatje van wat je zoekt met de teller, je hartjes, of de klok die afloopt
//   - bij het aftellen een lint met de opdracht, en een tekstballon van de boef die voor je uit vliegt
// main.js roept begin() aan bij een nieuwe piste, start() bij het aftellen, ev() bij elke gebeurtenis en frame() elk beeld. De regels staan in expspel.js.
import { t } from './i18n.js';
import { HART } from './baashud.js';
import { tekstballon } from './tekstballon.js';

const OPDRACHT = {
  cadeau: 'RAAP {0} CADEAUS!', sneeuwman: 'RAM {0} SNEEUWMANNEN!', rinus: 'VANG HET RENDIER!', sneeuw: 'BLIJF DE LAWINE VOOR!', klok: 'WEES OP TIJD!', zak: 'VAL NIET!',
  bel: 'RAAP {0} BELLEN!', pop: 'RAM {0} VOGELVERSCHRIKKERS!', stier: 'BLIJF DE STIER VOOR!', ufo: 'VANG DE UFO!', melk: 'RAAP {0} FLESSEN MELK!', bella: 'VAL NIET!',
  kever: 'RAAP {0} GOUDEN KEVERS!', cactus: 'RAM {0} CACTUSSEN!', loper: 'WEES OP TIJD!', mumslee: 'VANG DE MUMMIE!', juweel: 'RAAP {0} EDELSTENEN!', steen: 'BLIJF DE STEEN VOOR!',
  aapei: 'VANG DE AAP!', blad: 'RAAP {0} BLADEREN!', trex: 'BLIJF DE T-REX VOOR!', ei: 'VAL NIET!', banaan: 'RAAP {0} BANANEN!',
  flespost: 'RAAP {0} FLESSEN!', visvat: 'RAM {0} TONNEN!', lorre: 'VANG DE PAPEGAAI!', luchtbel: 'HOU JE ADEM IN!', spookschip: 'BLIJF HET SCHIP VOOR!', schatkist: 'VAL NIET!',
  ticket: 'RAAP {0} KAARTJES!', lakenspook: 'RAM {0} SPOKEN!', peertje: 'WEES OP TIJD!', boefspook: 'VANG HET SPOOK!', spookkar: 'BLIJF DE KAR VOOR!', taart: 'VAL NIET!',
};
// wat de boef roept als het je begint te lukken, en als het zover is
const HALF = { tover: t('BLIJF AF!'), ruimte: t('WIEP! BLIJF AF!'), woestijn: t('DIEVEN!') }, HEET = 10;

export function createExpHud({ $, stage, basis, doe }) {   // doe = { snd, hap, groot, klein, kick }
  const doos = $('xTaak'), beeld = $('xBeeld'), tel = $('xTel'), lint = $('bNaam'), ballon = tekstballon(stage, $('bZegt'));
  let q = null, staat = '', half = false, plak = 0;
  const speel = (e, k) => { e.classList.remove(k); void e.offsetWidth; e.classList.add(k); };
  const harten = (n, max) => Array.from({ length: max }, (_, i) => `<i class="${i < n ? '' : 'weg'}">${HART}</i>`).join('');
  function toon(E) {
    const s = E.max ? E.hart + 'h' + E.max : E.taak === 'tijd' ? 't' + Math.ceil(E.tijd) : E.heb + '/' + E.n; if (s === staat) return; staat = s;
    if (E.max) tel.innerHTML = harten(E.hart, E.max); else if (E.taak === 'tijd') { const n = Math.ceil(E.tijd); tel.innerHTML = `<b>${n}</b>`; doos.classList.toggle('heet', n <= HEET && !E.klaar); } else tel.innerHTML = `<b>${E.heb}</b><u>/${E.n}</u>`;
    doos.classList.toggle('klaar', E.klaar);
  }
  return {
    begin(W) {
      q = W.exp && !W.baas ? W.exp : null; stage.classList.toggle('expG', !!q); if (!q) return; ballon.stop(); staat = '';
      beeld.src = `${basis}exp/${q.ding}.webp`; doos.className = ''; tel.className = q.taak === 'vlucht' || q.taak === 'heel' ? 'hart' : ''; lint.className = '';
    },
    start(E) {
      if (!q) return; half = false; plak = 0; doos.className = ''; toon(E); lint.innerHTML = `<b class="doek" style="--k:${E.kleur || '#e5352b'}">${t(OPDRACHT[q.ding] || '', E.n)}</b>`; speel(lint, 'toon');
      if (q.boef) { ballon.zeg(t(q.zeg), 2.95); doe.snd('baas:lach:' + q.wie); }
    },
    stop() { ballon.stop(); lint.className = ''; },
    // één gebeurtenis uit expspel.js; geeft true als main.js er niets meer mee hoeft te doen
    ev(e, E, R) {
      if (!q) return false;
      if (e === 'xpak') { plak = E.t - (E.pakT ?? -9) < 1.2 ? Math.min(9, plak + 1) : 0; E.pakT = E.t; doe.snd('goudmunt' + plak); doe.hap('tik'); speel(doos, 'hop'); }
      else if (e === 'xraak') { doe.snd('dier:' + q.ding); doe.hap('bonk'); speel(doos, 'hop'); doe.klein(t('RAAK!'), 0.6, 'go'); }
      else if (e === 'xstrike') { doe.groot(t('STRIKE!'), 1, 'go'); doe.snd('starline'); doe.kick(); }
      else if (e === 'xvang') { doe.snd('dier:' + q.ding); doe.hap('goed'); speel(doos, 'hop'); doe.kick(); if (!E.klaar) doe.groot(t(E.heb === 1 ? 'BIJNA!' : 'NOG ÉÉN KEER!'), 1, 'go'); }
      else if (e === 'xhart') { doe.hap('boem'); toon(E); const h = tel.children[E.hart]; if (h) speel(h, 'breek'); speel(doos, 'hop'); }
      else if (e === 'xklok') { doe.hap('tik'); doe.klein('+3', 0.7, 'go'); speel(doos, 'hop'); }
      else if (e === 'xtik') { doe.snd('count'); doe.hap('tik'); }
      else if (e === 'xklaar') { doe.groot(t('GELUKT!'), 1.5, 'go', t('nu naar beneden')); doe.snd('goudalles'); doe.hap('goed'); doe.kick(); }
      else return false;
      if (q.boef && !half && E.n && E.heb >= E.n * 0.55 && !E.klaar) { half = true; ballon.zeg(HALF[q.wie], 1.6, 'boos'); doe.snd('baas:boos:' + q.wie); }
      toon(E); return true;
    },
    frame(E, dt, view) { if (!q || !E) return; toon(E); ballon.frame(dt, view.exp && view.exp.boef && view.exp.boef.mond()); },
  };
}

// ---- het verhaal in zeven stappen: groen = uitgereden, geel = deze rit. Achteraan de slee die je wint. Op het startscherm kan je op een stap tikken om die rit (nog eens) te rijden
export function wegHtml({ basis, exp, nr, klaar, nieuw = 0, slee, kan = () => false }) {
  return Array.from({ length: 7 }, (_, i) => { const k = i + 1, d = k <= klaar; return `<i class="${d ? 'd' : ''}${k === nr && !nieuw ? ' n' : ''}${k === nieuw ? ' nu' : ''}"${kan(k) ? ` data-rit="x${exp}${k}"` : ''}>${d && (nieuw || k !== nr) ? '✓' : k}</i>`; }).join('') + `<img src="${basis}winkel/${slee}.webp" alt="">`;
}
// het eindscherm: zijn kop, wat hij zegt, en waar je staat in het verhaal
export function eindHtml({ basis, kleur, wie, gezicht, zegt, weg }) {
  return `${zegt ? `<p>${zegt}</p>` : ''}<div class="bK" style="--k:${kleur}"><img src="${basis}bazen/${wie}-${gezicht}.webp" alt=""></div><div class="xWeg">${weg}</div>`;
}
