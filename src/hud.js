import { DS } from './track.js';
import { STAGE } from './tune.js';
const $ = (id) => document.getElementById(id);
const CSSCOL = ['var(--blue)', 'var(--red)', 'var(--black)'];
const NAME = ['BLAUW', 'ROOD', 'ZWART'];
const ICON = {
  bal: '<svg viewBox="0 0 48 48"><circle cx="24" cy="25" r="17" fill="#fff"/><circle cx="18" cy="19" r="5" fill="#e3eefb"/><circle cx="30" cy="31" r="3.5" fill="#e3eefb"/></svg>',
  bal3: '<svg viewBox="0 0 48 48"><circle cx="15" cy="31" r="11" fill="#fff"/><circle cx="33" cy="31" r="11" fill="#fff"/><circle cx="24" cy="16" r="11" fill="#fff"/><circle cx="20" cy="12" r="3" fill="#e3eefb"/><circle cx="11" cy="27" r="3" fill="#e3eefb"/><circle cx="29" cy="27" r="3" fill="#e3eefb"/></svg>',
  schild: '<svg viewBox="0 0 48 48"><circle cx="24" cy="31" r="13" fill="#fff"/><circle cx="24" cy="13" r="9" fill="#fff"/><circle cx="21" cy="11" r="1.6" fill="#16202e"/><circle cx="27" cy="11" r="1.6" fill="#16202e"/><path d="M24 14l7 2-7 2z" fill="#ff8a1f"/><circle cx="24" cy="27" r="1.6" fill="#16202e"/><circle cx="24" cy="34" r="1.6" fill="#16202e"/></svg>',
  thermos: '<svg viewBox="0 0 48 48"><rect x="16" y="12" width="16" height="30" rx="4" fill="#e5352b"/><rect x="18" y="5" width="12" height="9" rx="2" fill="#fff"/><path d="M27 20l-7 9h5l-3 8 8-10h-5z" fill="#ffc928"/></svg>',
};

export function fmtTime(t) { const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s < 10 ? '0' : ''}${s.toFixed(1)}`; }

export function createHud(W, R) {
  // routebalk uit de echte kleurstukken van het parcours
  const bar = $('bar'), n = Math.round(W.total / DS);
  let from = 0;
  for (let i = 1; i <= n; i++) {
    if (i === n || W.main.col[i] !== W.main.col[from]) {
      const el = document.createElement('i'); el.style.width = ((i - from) / n * 100) + '%'; el.style.background = CSSCOL[W.main.col[from]];
      bar.insertBefore(el, $('me')); from = i;
    }
  }
  const fork = document.createElement('s'); fork.style.left = (W.sA / W.total * 100) + '%'; fork.style.width = ((W.sB - W.sA) / W.total * 100) + '%'; bar.appendChild(fork);
  const dots = new Map();   // één bolletje per andere slee; mensen krijgen hun beginletter
  const el = {};
  for (const id of ['spd', 'time', 'me', 'dist', 'piste', 'footL', 'footR', 'banner', 'hint', 'rank', 'rankOf', 'gain', 'pos', 'meters', 'remBar', 'remTxt', 'remLbl', 'boostBar', 'boostTxt', 'item', 'itemLbl']) el[id] = $(id);
  el.pos.classList.toggle('hide', STAGE < 3); el.meters.classList.toggle('hide', STAGE < 2); el.hint.classList.toggle('hide', STAGE >= 2); el.item.classList.toggle('hide', STAGE < 4);
  let bannerT = 0; const last = {};
  const set = (k, node, v) => { if (last[k] !== v) { last[k] = v; node.textContent = v; } };
  const pct = (v) => Math.round(v * 100);
  return {
    update(R, feet, P, dt) {
      const r = R.player;
      set('spd', el.spd, String(Math.round(r.v * 3.6)));
      set('time', el.time, fmtTime(r.time));
      set('dist', el.dist, (Math.max(0, W.total - r.prog) / 1000).toFixed(1).replace('.', ',') + ' km tot de finish');
      el.me.style.left = (Math.min(1, r.prog / W.total) * 100) + '%';
      for (const o of R.racers) {
        if (o.isPlayer) continue;
        let d = dots.get(o.id);
        if (!d) { d = document.createElement('u'); d.style.background = '#' + o.look[0].toString(16).padStart(6, '0'); if (o.remote && !o.bot) d.className = 'hum'; bar.insertBefore(d, el.me); dots.set(o.id, d); }
        if (o.remote && !o.bot) { const c = (o.name || '?').charAt(0).toUpperCase(); if (d.textContent !== c) d.textContent = c; }
        d.style.left = (Math.min(1, Math.max(0, o.prog / W.total)) * 100) + '%';
      }
      if (dots.size > R.racers.length - 1) for (const [id, d] of dots) if (!R.racers.some((o) => o.id === id)) { d.remove(); dots.delete(id); }
      if (last.col !== P.col) { last.col = P.col; el.piste.textContent = NAME[P.col]; el.piste.style.background = CSSCOL[P.col]; }
      el.footL.classList.toggle('on', feet.l); el.footR.classList.toggle('on', feet.r);
      const both = feet.l && feet.r;
      if (last.both !== both) { last.both = both; el.hint.classList.toggle('on', both); }
      if (STAGE >= 2) {
        const b = pct(r.brakeE), o = pct(r.boost);
        if (last.b !== b) { last.b = b; el.remBar.style.width = b + '%'; el.remTxt.textContent = b + '%'; }
        if (last.o !== o) { last.o = o; el.boostBar.style.width = o + '%'; el.boostTxt.textContent = o + '%'; }
        if (last.lock !== r.brakeLock) { last.lock = r.brakeLock; el.meters.classList.toggle('lock', r.brakeLock); el.remLbl.textContent = r.brakeLock ? 'REM LEEG' : 'REM'; }
        const st = r.sliding ? 'slide' : r.boosting ? 'boost' : '';
        if (last.st !== st) { last.st = st; el.meters.classList.toggle('slide', st === 'slide'); el.meters.classList.toggle('boost', st === 'boost'); }
      }
      if (STAGE >= 3) {
        set('rank', el.rank, String(r.rank)); set('rankOf', el.rankOf, `van ${R.racers.length} sleeën`);
        const g = R.gainT > 0 ? R.gain : 0;
        if (last.g !== g) { last.g = g; el.gain.classList.toggle('hide', g === 0); el.gain.classList.toggle('down', g < 0); el.gain.textContent = g > 0 ? `▲ ${g} ${g === 1 ? 'plaats' : 'plaatsen'}` : `▼ ${-g} ${g === -1 ? 'plaats' : 'plaatsen'}`; }
      }
      const itemKey = r.item ? r.item + r.itemN : '';
      if (STAGE >= 4 && last.item !== itemKey) {
        last.item = itemKey; el.item.classList.toggle('empty', !r.item);
        el.item.firstElementChild.innerHTML = r.item ? ICON[r.item] : '';
        el.itemLbl.textContent = r.item === 'bal' ? 'Sneeuwbal · tik om te gooien' : r.item === 'bal3' ? `Sneeuwbal x${r.itemN} · tik om te gooien` : r.item === 'schild' ? 'Sneeuwpop-schild · tik om aan te zetten' : r.item === 'thermos' ? 'Turbo-thermos · tik voor boost' : '';
      }
      if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) el.banner.classList.remove('show'); }
    },
    banner(text, secs = 1.1, cls = '') { el.banner.textContent = text; el.banner.className = 'banner show ' + cls; bannerT = secs; },
  };
}
