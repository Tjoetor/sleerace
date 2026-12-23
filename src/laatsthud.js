// De strook van Laatste Slee (23 dec), boven in beeld: elke slee een bolletje in de kleur van haar jas, de eerste links. Boven het laatste bolletje hangt de grijper met de
// tellen; hij zakt, en op nul pakt hij het en vliegt ermee weg. Ben jij de laatste, dan kleurt de rand van het beeld rood en klopt hij mee. De regels staan in laatst.js.
import { LAATST, nogIn } from './laatst.js';
import { t } from './i18n.js';

const KLAUW = '<svg viewBox="0 0 48 60" aria-hidden="true"><path d="M24-60V10" stroke="#16202e" stroke-width="5"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M13 30C2 36 1 47 9 57M35 30c11 6 12 17 4 27" stroke="#16202e" stroke-width="9.500"/><path d="M13 30C2 36 1 47 9 57M35 30c11 6 12 17 4 27" stroke="#dfe6f0" stroke-width="4.500"/></g><circle cx="24" cy="22" r="17.500" class="k" stroke="#16202e" stroke-width="3.500"/></svg>';
const hex = (r) => { const l = r.look, k = Array.isArray(l) ? l[0] : l && l.jas; return typeof k === 'number' ? '#' + k.toString(16).padStart(6, '0') : k || '#39c6f0'; };

export function createLaatstHud($) {
  const el = $('laatst'), rij = $('lRij'), klauw = $('lKlauw'), rand = $('lRand'); let L = null, tel = '', wie = null, stand = '', eng = 0; const chip = new Map();
  klauw.innerHTML = KLAUW + '<b></b>'; const cijfer = klauw.querySelector('b'), uit = (e, k, v) => { if (e.dataset[k] !== v) e.dataset[k] = v; };
  const leeg = () => { rij.textContent = ''; chip.clear(); L = null; tel = stand = ''; wie = null; eng = 0; rand.style.opacity = 0; klauw.className = ''; };
  return {
    aan(ja) { el.classList.toggle('hide', !ja); leeg(); },
    frame(R, speelt) {
      if (!R.laatst) return; if (R.laatst !== L) { leeg(); L = R.laatst; }
      const pl = R.player, nog = nogIn(R).sort((a, b) => (a.rank || 0) - (b.rank || 0)), n = nog.length, start = pl.mode === 'grid';
      // de rij: alleen iets doen als de volgorde anders is
      const s = nog.map((r) => r.id).join() + '|' + L.k; if (s !== stand) {
        stand = s; const stap = Math.min(3.5, 27 / Math.max(1, n - 1));
        nog.forEach((r, i) => { let c = chip.get(r.id); if (!c) { c = document.createElement('i'); c.style.setProperty('--j', hex(r)); if (r === pl) c.className = 'ik'; else if (r.remote && !r.bot) { c.className = 'mens'; c.textContent = (r.name || '?').charAt(0).toUpperCase(); } rij.appendChild(c); chip.set(r.id, c); } c.style.left = ((i - (n - 1) / 2) * stap).toFixed(2) + 'em'; });
        for (const [id, c] of chip) if (!nog.some((r) => r.id === id)) { c.classList.add('weg'); chip.delete(id); setTimeout(() => c.remove(), 700); if (!start) { klauw.classList.remove('pak'); void klauw.offsetWidth; klauw.classList.add('pak'); } }
      }
      const laatste = nog[n - 1], x = laatste && chip.get(laatste.id); if (x && laatste !== wie) { wie = laatste; klauw.style.left = x.style.left; } else if (x && klauw.style.left !== x.style.left) klauw.style.left = x.style.left;
      klauw.classList.toggle('hide', L.klaar || !x); const over = Math.max(0, L.over), txt = String(Math.max(1, Math.ceil(over))); if (txt !== tel) { tel = txt; cijfer.textContent = txt; }
      const heet = !start && over < LAATST.WENK; uit(klauw, 'heet', heet ? '1' : ''); klauw.style.transform = `translate(-50%, ${(-2.1 * Math.min(1, over / LAATST.ELKE)).toFixed(2)}em)`;
      // de rand: rood en kloppend zolang jij de laatste bent
      const doel = speelt && !L.klaar && !pl.weg && L.wie === pl && heet ? 0.55 + 0.45 * Math.abs(Math.sin(over * Math.PI * (over < 1.5 ? 3 : 2))) : 0; eng += (doel - eng) * 0.35; if (eng < 0.01) eng = 0; const o = eng.toFixed(2); if (rand.style.opacity !== o) rand.style.opacity = o;
      uit($('koers'), 'laatst', doel ? '1' : '');
    },
    stop() { rand.style.opacity = 0; eng = 0; uit($('koers'), 'laatst', ''); },
  };
}
export const overTxt = (n) => (n === 2 ? t('NOG TWEE!') : t('NOG {0} SLEEËN', n));
