import { DS, progress } from './track.js';
import { feestWoord, koningZone, koningT, ringDs, KONING, kroonX, BOWL } from './feest.js';
import { STAGE, SLIP } from './tune.js';
import { t, ord, ordSuf, dec, big, LANG, setLang } from './i18n.js';
import { spullen, vlokVan } from './spullen.js';
import { vlokSvg } from './vlokken.js';
const $ = (id) => document.getElementById(id);
const CSSCOL = ['var(--blue)', 'var(--red)', 'var(--black)'];
const NAME = [t('BLAUW'), t('ROOD'), t('ZWART')];
const ICON = {
  bal: '<svg viewBox="0 0 48 48"><circle cx="24" cy="25" r="17" fill="#fff"/><circle cx="18" cy="19" r="5" fill="#e3eefb"/><circle cx="30" cy="31" r="3.5" fill="#e3eefb"/></svg>',
  bal3: '<svg viewBox="0 0 48 48"><circle cx="15" cy="31" r="11" fill="#fff"/><circle cx="33" cy="31" r="11" fill="#fff"/><circle cx="24" cy="16" r="11" fill="#fff"/><circle cx="20" cy="12" r="3" fill="#e3eefb"/><circle cx="11" cy="27" r="3" fill="#e3eefb"/><circle cx="29" cy="27" r="3" fill="#e3eefb"/></svg>',
  schild: '<svg viewBox="0 0 48 48"><circle cx="24" cy="31" r="13" fill="#fff"/><circle cx="24" cy="13" r="9" fill="#fff"/><circle cx="21" cy="11" r="1.6" fill="#16202e"/><circle cx="27" cy="11" r="1.6" fill="#16202e"/><path d="M24 14l7 2-7 2z" fill="#ff8a1f"/><circle cx="24" cy="27" r="1.6" fill="#16202e"/><circle cx="24" cy="34" r="1.6" fill="#16202e"/></svg>',
  thermos: '<svg viewBox="0 0 48 48"><rect x="16" y="12" width="16" height="30" rx="4" fill="#e5352b"/><rect x="18" y="5" width="12" height="9" rx="2" fill="#fff"/><path d="M27 20l-7 9h5l-3 8 8-10h-5z" fill="#ffc928"/></svg>',
  ijs: '<svg viewBox="0 0 48 48"><ellipse cx="24" cy="30" rx="20" ry="11" fill="#bfe9ff" stroke="#fff" stroke-width="2.5"/><path d="M12 30l8-5M22 34l10-7M30 26l6-3" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>',
  ster: '<svg viewBox="0 0 48 48"><g stroke="#fff" stroke-width="5" stroke-linejoin="round"><path d="M3 3C17 6 32 12 43 24L24 43C12 32 6 17 3 3z" fill="#fff"/></g><path d="M3 3C17 6 32 12 43 24L24 43C12 32 6 17 3 3z" fill="#8b4dff"/><path d="M8 8C19 11 31 16 40 25L25 40C16 31 11 19 8 8z" fill="#ff4a9e"/><path d="M14 14C22 17 31 21 37 27L27 37C21 31 17 22 14 14z" fill="#ffb21f"/><circle cx="32" cy="32" r="11.5" fill="#fff3a8" stroke="#fff" stroke-width="2.500"/><circle cx="32" cy="32" r="8" fill="#ffe04a"/><circle cx="29" cy="28.500" r="2.800" fill="#fff"/></svg>',   // de Komeet: het item heet binnenin nog 'ster' (online en oude toestellen)
  storm: '<svg viewBox="0 0 48 48"><path d="M13 27a8 8 0 0 1 1.5-15.800A11 11 0 0 1 35 13.5 7 7 0 0 1 35 27z" fill="#fff"/><g fill="#fff"><circle cx="14" cy="34" r="2.6"/><circle cx="24" cy="37" r="2.6"/><circle cx="34" cy="34" r="2.6"/><circle cx="19" cy="43" r="2.2"/><circle cx="30" cy="43" r="2.2"/></g></svg>',
  lawine: '<svg viewBox="0 0 48 48"><path d="M3 44L27 8l18 36z" fill="#5b6b7c"/><path d="M27 8l-7 10.5 5 3 4-3 5 3z" fill="#fff"/><circle cx="15" cy="34" r="9" fill="#fff"/><circle cx="28" cy="39" r="6" fill="#fff"/><circle cx="12" cy="31" r="2.5" fill="#e3eefb"/></svg>',
};

// korte naam boven het itemvak (de lange zinnen vielen rechtop uit het vak); hoe je het gebruikt, leert de coach
const ITEMNAAM = { bal: t('Sneeuwbal'), bal3: t('Sneeuwbal'), schild: t('Schild'), thermos: t('Thermos'), ijs: t('IJsplek'), ster: t('Komeet'), storm: t('Sneeuwstorm'), lawine: t('Lawine') };
// de titel van een venster: een lange (Sneeuwpoppen-bowling, HOE HEET JULLIE PLOEG?) wordt kleiner in plaats van afgesneden
export const zetKop = (e, s) => { e.textContent = s; e.classList.toggle('lang', s.length > 16 && s.length < 22); e.classList.toggle('lang2', s.length > 21); };
export function fmtTime(t) { const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s < 10 ? '0' : ''}${s.toFixed(1)}`; }

let pill0 = null;
// alles wat een vorige piste of een feestspel aan het vaste beeld veranderde, terug naar het begin
function begin(W) {
  $('map').textContent = ''; $('balHud').className = 'hide'; $('balHud').textContent = '';
  for (const [id, uit] of [['piste', !!(W.free || W.arena)], ['time', !!W.arena], ['gain', true], ['av', true], ['combo', true], ['doel', true]]) $(id).classList.toggle('hide', uit);
  $('stage').classList.toggle('vrij', !!W.free); $('stage').classList.remove('eind'); $('fin').classList.remove('laatst');
  $('dist').nextElementSibling.textContent = W.free ? t('trickpunten') : W.arena ? t('nog te gaan') : t('tot de finish');
  for (const id of ['footL', 'footR']) { delete $(id).dataset.t; $(id).classList.remove('on'); } for (const id of ['ringL', 'ringR']) $(id).style.opacity = 0;
  $('banner').classList.remove('show'); $('klein').className = ''; $('koers').className = 'koers'; $('klok').className = 'klok'; $('avfog').style.opacity = 0; $('storm').classList.add('hide');
}
export function createHud(W, R) {
  begin(W); pill0 = pill0 || $('piste').parentElement;
  const spul = spullen(W);   // een wereld zonder sneeuw heeft haar eigen spullen (spullen.js)
  { const q = spul && spul.doek, s = $('storm'); s.className = 'storm hide' + (!q ? '' : ' ' + (typeof q === 'string' ? q : q.waai ? 'waai' : 'val')); s.style.backgroundImage = q && q.beeld ? q.beeld : ''; }
  // ---- kaartje van de afdaling: de echte vorm van de baan van boven, gedraaid zodat de start boven staat en de finish onder.
  // De baan is lang en smal; zijwaarts tekenen we ze 2,4 keer breder, anders is het een rechte streep (schematisch, zoals een circuitkaartje).
  const NS = 'http://www.w3.org/2000/svg', mk = (tag, at, parent) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; };
  const mapEl = $('map'), svg = mk('svg', {}, mapEl), gTrack = mk('g', {}, svg), gDots = mk('g', {}, svg);
  const mn = W.main, ang = Math.atan2(mn.x[mn.n - 1] - mn.x[0], mn.z[mn.n - 1] - mn.z[0]), ca = Math.cos(ang), sa = Math.sin(ang);
  const rx = (x, z) => x * ca - z * sa, ry = (x, z) => x * sa + z * ca;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  const nRing = W.arena ? Math.round(W.arena.L / DS) : 0;   // sneeuwbalfeest: het kaartje toont alleen de ring, niet de weg erheen
  for (const P of W.arena ? [mn] : W.paths) for (let i = 0; i < (W.arena ? nRing + 1 : P.n); i++) { const x = rx(P.x[i], P.z[i]), y = ry(P.x[i], P.z[i]); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  let sx = 1, sy = 1, ox = 0, oy = 0, em = 16;
  const HEX = ['#2f7de1', '#e5352b', '#16181d'], MF = {};
  const line = (P, a, b) => { let d = ''; for (let i = a; i <= b; i++) d += (i === a ? 'M' : 'L') + (ox + rx(P.x[i], P.z[i]) * sx).toFixed(1) + ' ' + (oy + ry(P.x[i], P.z[i]) * sy).toFixed(1); return d; };
  const dots = new Map();   // één bolletje per slee; mensen groter, in de kleur van hun jas en met hun beginletter
  let spDot = null, spOn = false;
  let zoneEl = null, zoneI = -1;   // koning van de heuvel: de gouden zone als een stuk goud op de ring   // de spookrijder (spook.js): een ijsblauw stipje met een witte rand, apart van het veld
  function layout() {
    const stage = $('stage'); em = parseFloat(getComputedStyle(stage).fontSize) || 16;
    const hEm = stage.clientHeight / em, compact = stage.clientWidth >= stage.clientHeight * 2;   // laag scherm (iPhone): pistekleur verhuist naar het midden
    const pill = $('piste'), home = compact ? $('fin') : pill0; if (pill.parentElement !== home) { const dl = compact && $('doel'); if (dl) home.insertBefore(pill, dl); else home.appendChild(pill); }   // de pistekleur komt vóór de teller van het pistedoel
    const staand = stage.clientHeight > stage.clientWidth * 1.05;   // rechtop: een smal kaartje links, het midden van het beeld blijft vrij
    const top = compact ? 11.2 : staand ? 14.6 : 15.2, w = compact ? 10 : staand ? 6.4 : 12, h = staand ? (W.arena ? w + 0.6 : Math.min(30, hEm - top - 22)) : Math.max(9, hEm - top - 13.9);
    mapEl.style.top = top + 'em'; mapEl.style.width = w + 'em'; mapEl.style.height = h + 'em';
    const bw = w * em, bh = h * em, pad = 1.3 * em;
    svg.setAttribute('width', bw); svg.setAttribute('height', bh);
    sy = (bh - 2 * pad) / (y1 - y0); sx = Math.min(sy * 2.4, (bw - 2 * pad) / (x1 - x0));
    if (W.arena) { sx = sy = Math.min((bh - 2 * pad) / (y1 - y0), (bw - 2 * pad) / (x1 - x0)); oy = (bh - (y1 - y0) * sy) / 2 - y0 * sy; }   // een ring blijft rond
    ox = (bw - (x1 - x0) * sx) / 2 - x0 * sx; if (!W.arena) oy = pad - y0 * sy;
    gTrack.textContent = '';
    const round = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    if (W.arena) { mk('path', { ...round, d: line(mn, 0, nRing) + 'Z', stroke: '#fff', 'stroke-width': 0.95 * em }, gTrack); mk('path', { ...round, d: line(mn, 0, nRing) + 'Z', stroke: HEX[0], 'stroke-width': 0.55 * em }, gTrack); zoneEl = W.spel === 'koning' ? mk('path', { ...round, stroke: '#ffc928', 'stroke-width': 0.8 * em }, gTrack) : null; zoneI = -1; gDots.textContent = ''; dots.clear(); spDot = null; return; }
    mk('path', { ...round, d: line(mn, 0, mn.n - 1), stroke: '#fff', 'stroke-width': 0.95 * em }, gTrack);
    const sh = W.short; if (sh) { mk('path', { ...round, d: line(sh, 0, sh.n - 1), stroke: '#fff', 'stroke-width': 0.6 * em }, gTrack); mk('path', { fill: 'none', d: line(sh, 0, sh.n - 1), stroke: '#16181d', 'stroke-width': 0.26 * em, 'stroke-dasharray': `${0.3 * em} ${0.3 * em}` }, gTrack); }
    for (let i = 1, from = 0; i < mn.n; i++) if (i === mn.n - 1 || mn.col[i] !== mn.col[from]) { mk('path', { ...round, d: line(mn, from, i), stroke: HEX[mn.col[from]], 'stroke-width': 0.55 * em }, gTrack); from = i; }
    // finishvlag
    const fx = ox + rx(mn.x[mn.n - 1], mn.z[mn.n - 1]) * sx, fy = oy + ry(mn.x[mn.n - 1], mn.z[mn.n - 1]) * sy;
    mk('rect', { x: fx - 0.75 * em, y: fy - 0.2 * em, width: 1.5 * em, height: 0.75 * em, fill: '#fff', stroke: '#16202e', 'stroke-width': 1.5 }, gTrack);
    for (let k = 0; k < 6; k++) mk('rect', { x: fx + (-0.75 + (k % 3) * 0.5 + (k > 2 ? 0.25 : 0)) * em, y: fy + (-0.2 + (k > 2 ? 0.375 : 0)) * em, width: 0.25 * em, height: 0.375 * em, fill: '#16202e' }, gTrack);
    gDots.textContent = ''; dots.clear(); spDot = null;
  }
  function dot(o) {
    let d = dots.get(o.id);
    const human = o.isPlayer || (o.remote && !o.bot);
    if (!d) {
      d = { g: mk('g', {}, null), human };
      if (o.isPlayer) { mk('circle', { r: 1.25 * em, fill: 'none', stroke: '#ffc928', 'stroke-width': 0.14 * em, opacity: 0.7 }, d.g); mk('circle', { r: 0.85 * em, fill: '#ffc928', stroke: '#fff', 'stroke-width': 0.2 * em }, d.g); }
      else if (human) { mk('circle', { r: 0.78 * em, fill: '#' + o.look[0].toString(16).padStart(6, '0'), stroke: '#fff', 'stroke-width': 0.16 * em }, d.g); d.t = mk('text', { y: 0.34 * em, 'font-size': 0.95 * em }, d.g); }
      else mk('circle', { r: 0.34 * em, fill: '#eef3f8', stroke: '#16202e', 'stroke-width': 1.6 }, d.g);
      // tekenvolgorde: computer-sleeën onderaan, dan de mensen, jij bovenop
      if (o.isPlayer) gDots.appendChild(d.g); else if (human) gDots.insertBefore(d.g, meG()); else gDots.insertBefore(d.g, gDots.firstChild);
      dots.set(o.id, d);
    }
    if (d.t) { const c = (o.name || '?').charAt(0).toUpperCase(); if (d.c !== c) { d.c = c; d.t.textContent = c; } }
    const P = W.paths[o.path]; P.at(o.s, MF);
    const wx = MF.x + Math.cos(MF.th) * o.d, wz = MF.z + Math.sin(MF.th) * o.d;
    d.g.setAttribute('transform', `translate(${(ox + rx(wx, wz) * sx).toFixed(1)},${(oy + ry(wx, wz) * sy).toFixed(1)})`);
  }
  const meG = () => { const d = dots.get(R.player.id); return d ? d.g : null; };
  function ghostDot(g) {
    const on = !!(g && g.on);
    if (!on) { if (spOn) { spOn = false; if (spDot) spDot.setAttribute('display', 'none'); } return; }
    if (!spDot) { const kr = W.spel === 'kroon'; spDot = mk('g', {}, null); mk('circle', { r: (kr ? 0.62 : 0.46) * em, fill: kr ? '#ffc928' : '#7de8ff', stroke: kr ? '#7a4a00' : '#fff', 'stroke-width': 0.16 * em }, spDot); if (kr) gDots.appendChild(spDot); else gDots.insertBefore(spDot, meG()); spOn = false; }   // kroon: een gouden bol bovenop
    if (!spOn) { spOn = true; spDot.removeAttribute('display'); }
    const P = W.paths[g.path]; P.at(g.s, MF);
    const wx = MF.x + Math.cos(MF.th) * g.d, wz = MF.z + Math.sin(MF.th) * g.d;
    spDot.setAttribute('transform', `translate(${(ox + rx(wx, wz) * sx).toFixed(1)},${(oy + ry(wx, wz) * sy).toFixed(1)})`);
  }
  layout();
  const el = {};
  for (const id of ['spd', 'time', 'dist', 'piste', 'footL', 'footR', 'banner', 'hint', 'rank', 'rankOf', 'gain', 'pos', 'meters', 'remBar', 'remTxt', 'remLbl', 'boostBar', 'boostTxt', 'item', 'itemLbl']) el[id] = $(id);
  el.pos.classList.toggle('hide', STAGE < 3 || !!W.free); el.meters.classList.toggle('hide', STAGE < 2); el.hint.classList.toggle('hide', STAGE >= 2); el.item.classList.toggle('hide', STAGE < 4 || !!W.free);
  // free ride: geen plaats, geen pistekleur, geen itemvak; wel een sterrenteller
  const starEl = $('stars'), starN = $('starN');
  if (starEl) { starEl.classList.toggle('hide', !W.free); if (W.free) starEl.firstElementChild.outerHTML = vlokSvg(vlokVan(W)); }
  
  // rustig beeld (gewone race): een voortgangsbalk in plaats van het kaartje, en de rem en de voetslip als ring rond de voeten
  const rustig = !W.arena && !W.free, pMe = $('progMe'), pSp = $('progSp'), ringL = $('ringL'), ringR = $('ringR'), kleinEl = $('klein'); let kleinT = 0, itemT = 0;
  const RING = ['#ffffff', '#2f8dff', '#ff8a1f', '#a93dff'];
  function ring(node, key, pct, col) { const v = pct == null ? '' : pct + col; if (last[key] === v) return; last[key] = v; node.style.opacity = pct == null ? '0' : '1'; if (pct != null) node.style.background = `conic-gradient(${col} ${pct}%, rgba(255,255,255,.22) 0)`; }
  // Boostmeter: elk vakje is een niveau van de voetslip. Tijdens de boost loopt de balk leeg in de kleur van je niveau (geel = een boostplaat of een thermos).
  const bm = $('bm'), bmTxt = $('bmTxt'), vakken = [...bm.querySelectorAll('b')], BMC = ['', '#2f8dff', '#ff8a1f', '#a93dff'];
  function boostmeter(r, slip) {
    const boost = r.boosting && r.mode === 'race', v = [0, 0, 0]; let kl = null;
    if (slip) for (let n = 1; n <= 3; n++) { const a = n > 1 ? SLIP[n - 1].van : 0; v[n - 1] = Math.min(1, Math.max(0, (r.lading - a) / (SLIP[n].van - a))); }
    else if (boost) { for (let n = 0; n < 3; n++) v[n] = Math.min(1, Math.max(0, r.boost * 3 - n)); kl = r.boostK !== 1 && r.boostN ? BMC[r.boostN] : '#ffc928'; }
    for (let n = 0; n < 3; n++) { const w = Math.round(v[n] * 25) / 25, c = kl || BMC[n + 1]; if (last['bm' + n] !== w) { last['bm' + n] = w; vakken[n].style.transform = `scaleX(${w})`; } if (last['bc' + n] !== c) { last['bc' + n] = c; vakken[n].style.background = c; } }
    const st = (slip ? 'on' + (r.slipN >= 3 ? ' vol' : '') : boost ? 'on' : ''); if (last.bms !== st) { last.bms = st; bm.className = 'bm ' + st; }
    set('bmt', bmTxt, slip ? (r.slipN >= 3 ? t('LAAT LOS!') : t('HOU VAST')) : boost ? t('BOOST!') : '');
  }
  // Je plaats in het midden bovenaan, je tijd links (22 dec, Andy: "Staat die normaal niet centraal bovenaan? Ook met effecten"). Een plaats winnen springt groen op,
  // een plaats verliezen schudt rood, eerste rijden is goud met een kroontje. In het gedrang wisselt je plaats soms tien keer per seconde: ze telt pas als ze even blijft.
  const koers = $('koers'), kPijl = $('kPijl'), klok = $('klok'), rand = $('goudrand'), stage = $('stage'); let plek = 0, nieuwP = 0, nieuwT = 0, kopT = -99, eindAan = false, eindSec = 0;
  const speel = (e, k) => { e.classList.remove('win', 'verlies', 'op', 'neer', 'aan', 'rood'); void e.offsetWidth; if (k) e.classList.add(...k.split(' ')); };
  function plaats(R, r, dt) {
    if (r.rank !== nieuwP) { nieuwP = r.rank; nieuwT = 0; } else nieuwT += dt;
    if (plek === r.rank || (plek && nieuwT < 0.22 && !r.finished)) return;
    const was = plek; plek = r.rank; $('kRank').textContent = plek; $('kSup').textContent = ordSuf(plek);
    const race = r.mode !== 'grid' && r.time > 1.5; koers.classList.toggle('eerste', plek === 1 && race);
    if (!was || !race || r.finished) return;
    const op = plek < was; speel(koers, op ? 'win' : 'verlies'); kPijl.textContent = (op ? '▲ ' : '▼ ') + Math.abs(plek - was); speel(kPijl, op ? 'op' : 'neer');
    if (plek === 1 && r.time - kopT > 6) { kopT = r.time; speel(rand, 'aan'); uit.op('kop'); } else if (was === 1) { speel(rand, 'aan rood'); uit.op('kopKwijt'); } else uit.op(op ? 'plaatsOp' : 'plaatsNeer');
  }
  function eindspurt(R, r) {   // de laatste 450 meter: de klok klopt elke seconde
    const aan = r.mode !== 'grid' && !r.finished && W.total - r.prog < 450 && r.time > 5;
    if (aan !== eindAan) { eindAan = aan; stage.classList.toggle('eind', aan); if (aan) { eindSec = Math.floor(r.time); uit.op('eind'); } }
    if (aan && Math.floor(r.time) !== eindSec) { eindSec = Math.floor(r.time); uit.op('tik'); }
  }
  // De binnenweg (23 dec): eerst een pijl die bleef kloppen tot aan de splitsing; Andy 17u50: "too obvious. Ik zou gewoon een flash geven:
  // shortcut ahead. Dan weg." Dus 260 m ervoor één keer BINNENWEG IN ZICHT, 1,8 s lang, en dan niets meer.
  const kortJa = !W.arena && !W.free && W.sA < W.sFinish && !(W.airs || []).some((a) => a.path === 1), kortEl = $('kortWijs'); let kortT = 0, kortGezien = false;
  if (kortEl) { kortEl.querySelector('span').textContent = t('BINNENWEG IN ZICHT'); kortEl.classList.add('hide'); }
  function kortWijs(r, dt) {
    if (!kortEl) return; const ver = W.sA - r.s;
    if (!kortGezien && kortJa && r.path === 0 && !r.noShort && r.mode !== 'grid' && ver > 60 && ver < 260) { kortGezien = true; kortT = 1.8; kortEl.classList.remove('hide'); }
    if (kortT > 0 && ((kortT -= dt) <= 0 || r.path !== 0 || r.finished)) { kortT = 0; kortEl.classList.add('hide'); }
  }
  // Een rail komt eraan (23 dec, Andy: "altijd aangeven"): vanaf 260 m ervoor RAIL met een pijl naar waar hij begint (◀ ▶ of ▲ als je goed zit),
  // geel de laatste 70 m. Niet voor de geheime rail achter de ijsmuur en niet voor een rail die boven je hangt.
  const railEl = $('railWijs'), railL = (W.rails || []).filter((q) => !q.geheim && !q.hang && q.soort !== 'liaan' && q.soort !== 'arend' && q.soort !== 'wiek' && q.soort !== 'web' && q.pts && q.pts.length); if (railEl) { railEl.classList.add('hide'); railEl.querySelector('span').textContent = t('RAIL'); }
  function railWijs(r) {
    if (!railEl) return; let q = null; if (!r.rail && !r.finished && r.mode !== 'grid') for (const x of railL) if (x.path === r.path && x.s0 > r.s - 1 && x.s0 - r.s < 260) { q = x; break; }
    const ver = q ? q.s0 - r.s : 0, dd = q ? q.pts[0][0] - r.d : 0, pijl = !q ? '' : dd < -1.2 ? '◀' : dd > 1.2 ? '▶' : '▲', st = q ? pijl + (ver < 70 ? 2 : 1) : '';
    if (last.rw !== st) { last.rw = st; railEl.classList.toggle('hide', !q); if (q) { railEl.classList.toggle('dicht', ver < 70); railEl.querySelector('b').textContent = pijl; } }
  }
  function rustigHud(R, r, dt) {
    kortWijs(r, dt); railWijs(r);
    set('kt', $('kTime'), fmtTime(r.time)); plaats(R, r, dt); eindspurt(R, r);
    if ((mapT -= dt) <= 0) {
      mapT = 0.1; const pos = (o) => Math.round(Math.min(1, Math.max(0, (o.prog - W.sStart) / (W.total - W.sStart))) * 1000) / 10;
      const a = pos(r); if (last.pm !== a) { last.pm = a; pMe.style.left = a + '%'; $('progBar').style.width = a + '%'; }
      const g = R.ghost, on = !!(g && g.on); if (last.ps !== on) { last.ps = on; pSp.classList.toggle('hide', !on); } if (on) pSp.style.left = pos({ prog: progress(W, g.path, g.s) }) + '%';
    }
    // voetslip: de ring vult zich naar het volgende niveau en neemt de kleur aan van het niveau dat je hebt
    const slip = r.sliding && r.mode === 'race', vol = slip ? Math.round(Math.min(1, r.lading / SLIP[3].van) * 50) * 2 : 0, rem = Math.round(r.brakeE * 50) * 2, remAan = r.brakeLock || rem < 98;
    const rr = remAan ? [rem, r.brakeLock ? '#ff5a4f' : '#6fd8ff'] : [null], bo = r.boosting ? [Math.round(r.boost * 50) * 2, '#ffc928'] : null;
    const L = slip && r.slideDir < 0 ? [vol, RING[r.slipN]] : bo || rr, Q = slip && r.slideDir > 0 ? [vol, RING[r.slipN]] : bo || rr;
    ring(ringL, 'rl', L[0], L[1]); ring(ringR, 'rr', Q[0], Q[1]);
    boostmeter(r, slip);
    if (kleinT > 0 && (kleinT -= dt) <= 0) kleinEl.classList.remove('on');
  }
  let bannerT = 0, mapT = 0, splitT = 0; const last = {}, spk = $('spk');
  const set = (k, node, v) => { if (last[k] !== v) { last[k] = v; node.textContent = v; return true; } return false; };
  const pct = (v) => Math.round(v * 100);
  // Sneeuwbalfeest: groot je eigen treffers, daaronder wie er voorop staat; rechts de klok die naar 0 loopt.
  const feest = { left: 0, name: (r) => '' };
  
  function feestHud(R, r) {
    const left = Math.max(0, Math.ceil(feest.left)); set('dist', el.dist, Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'));
    const laatst = left > 0 && left <= 10; if (last.laatst !== laatst) { last.laatst = laatst; el.dist.parentElement.classList.toggle('laatst', laatst); }
    if (set('rank', el.rank, String(r.pts || 0))) { const sp = el.rank.nextElementSibling; if (sp && sp.tagName === 'SUP') sp.textContent = ''; }
    const [een, veel] = feestWoord(R.W.spel); set('rankOf', el.rankOf, t((r.pts || 0) === 1 ? een : veel));
    const top = R.order && R.order[0];
    let rood = false, lead = !top || !(top.pts > 0) ? '' : top === r ? t('Jij staat voorop!') : t('Voorop: {0} ({1})', feest.name(top), top.pts);
    if (zoneEl) {   // de zone op het kaartje (alleen bijwerken als ze een stukje opgeschoven is)
      const zc = koningZone(R.W.arena.L, koningT(R)), i0 = Math.floor((zc - KONING.ZL / 2) / DS);
      if (i0 !== zoneI) { zoneI = i0; const n = Math.round(KONING.ZL / DS), a = ((i0 % nRing) + nRing) % nRing, b = a + n;
        zoneEl.setAttribute('d', b <= nRing ? line(mn, a, b) : line(mn, a, nRing) + line(mn, 0, b - nRing)); }
    }
    if (R.W.spel === 'koning' && r.mode === 'race') {   // koning: zeg waar de zone is (voor je: doorglijden, achter je: remmen)
      const z = ringDs(R.W.arena.L, r.s, koningZone(R.W.arena.L, koningT(R)));
      lead = r.inZone ? t('In de zone!') : z > 0 ? t('Zone voor je: glijden!') : t('Zone achter je: remmen!'); rood = !r.inZone;
    }
    if (R.W.spel === 'kroon' && R.kroon && r.mode === 'race') {   // wie heeft de kroon: waar hij is (afstand vooruit langs de baan), en remmen als de drager achter je zit
      const K = R.kroon, L = R.W.arena.L, ds = ringDs(L, r.s, K.s), m = Math.round(((ds % L) + L) % L / 5) * 5;
      if (K.r === r) lead = t('Jij hebt de kroon! +{0} per seconde', kroonX(R));
      else if (!K.r) lead = t('Pak de kroon! {0} m', m);
      else if (ds < -1 && ds > -90) { lead = t('{0} heeft de kroon, achter je: remmen!', feest.name(K.r)); rood = true; }
      else lead = t('{0} heeft de kroon: {1} m', feest.name(K.r), m);
    }
    if (R.W.spel === 'bowling' && R.pops && r.mode === 'race') {   // bowling: de reeks, en de reus voor je
      const tt = R.t || 0, rs = R.pops.find((p) => p.reus), ds = rs ? ringDs(R.W.arena.L, r.s, rs.s) : -1;
      if (r.reeks >= 1 && tt - r.reeksT <= BOWL.REEKS && r.reeks >= 2) lead = r.reeks >= 3 ? t('Reeks {0}: x2!', r.reeks) : t('Reeks {0}: nog {1} voor x2!', r.reeks, 3 - r.reeks);
      else if (rs && rs.up && ds > 0 && ds < 90) { const b = r.boosting || r.star > 0; lead = b ? t('Boost! Ram de reuzensneeuwpop!') : t('Reuzensneeuwpop: eerst een boostplaat!'); rood = !b; }
    }
    if (R.W.spel === 'ballon') {   // ballonnengevecht: je ballonnen als icoontjes; alles kwijt = drie doorzichtige (zo terug)
      const n = r.out > 0 ? -1 : (r.bal ?? 3);
      if (last.bal !== n) { last.bal = n; const b = document.getElementById('balHud'), cols = ['#e5352b', '#ffc928', '#2f7de1', '#3fb45a', '#ff7a1a'];
        b.classList.remove('hide'); b.classList.toggle('weg', n < 0);
        b.innerHTML = Array.from({ length: n < 0 ? 3 : n }, (_, i) => `<svg viewBox="0 0 20 28"><path d="M10 1C5 1 2 5 2 10c0 5 4 9 8 10 4-1 8-5 8-10 0-5-3-9-8-9z" fill="${cols[i % 5]}" stroke="#fff" stroke-width="1.4"/><path d="M8.6 20.5h2.8L10 23z" fill="${cols[i % 5]}"/><path d="M10 23c-1 2 1 3 0 5" fill="none" stroke="#fff" stroke-width="1"/><ellipse cx="7" cy="7" rx="2" ry="3" fill="#fff" opacity=".45"/></svg>`).join(''); }
      if (r.out > 0) { lead = t('Zo terug bovenaan…'); rood = true; }
    }
    if (last.lead !== lead) { last.lead = lead; el.gain.classList.toggle('hide', !lead); el.gain.classList.toggle('down', rood); el.gain.textContent = lead; }
  }
  let vT = 0, vWas = '', avNaam = '', avT = 0;
  const uit = {
    feest, op: () => {},   // op(naam): main.js hangt hier geluid en letters aan
    // het verschil met je spookrit (of met wie je uitdaagde), onder de klok; vijf keer per seconde is genoeg
    verschil(d) {
      if (d == null) { if (vWas) { vWas = ''; klok.className = 'klok'; } return; }
      const nu = performance.now(); if (nu - vT < 200) return; vT = nu; const a = Math.round(d * 10) / 10, x = (a > 0 ? '+' : a < 0 ? '−' : '') + dec(Math.abs(a)); if (x === vWas) return;
      vWas = x; $('kDelta').textContent = x; klok.className = 'klok ' + (a <= 0 ? 'voor' : 'na');
    },
    update(R, feet, P, dt) {
      const r = R.player;
      set('spd', el.spd, String(Math.round(r.v * 3.6)));
      if (W.free && starN && set('stars', starN, String(R.starN || 0))) { starEl.classList.remove('tik'); void starEl.offsetWidth; starEl.classList.add('tik'); }
      set('time', el.time, fmtTime(r.time));
      { const on = r.av != null; if (last.av !== on) { last.av = on; document.getElementById('av').classList.toggle('hide', !on); } if (on) set('avM', document.getElementById('avM'), String(Math.max(0, Math.round(r.s - r.av)))); }
      if (avT > 0 && (avT -= dt) <= 0) uit.achter(avNaam);
      // lawine dichtbij: het beeld sneeuwt dicht van onder en van opzij, en de meter wordt rood onder 12 m
      { const gap = r.av != null ? r.s - r.av : 99, fog = r.av != null ? Math.round(Math.min(1, Math.max(0, 1 - gap / 20)) * 0.8 * 20) / 20 : 0; if (last.fog !== fog) { last.fog = fog; const f = document.getElementById('avfog'); if (f) { f.classList.toggle('jager', !!W.jager); f.style.opacity = String(fog); } } const close = gap < 12; if (last.avClose !== close) { last.avClose = close; document.getElementById('av').classList.toggle('close', close); } }
      if (W.arena) feestHud(R, r);
      else if (W.free) {   // free ride (trickrun): de score groot bovenaan, de combo eronder, en boven je duimen wat ze in de lucht doen
        if (set('dist', el.dist, big(r.trickPts || 0)) && r.trickPts) { el.dist.classList.remove('tik'); void el.dist.offsetWidth; el.dist.classList.add('tik'); }
        const c = r.combo ? Math.min(5, r.combo + 1) : 0;
        if (last.combo !== c) { const up = c > (last.combo || 0); last.combo = c; const ce = $('combo'); ce.classList.toggle('hide', !c); if (c) { ce.textContent = t('COMBO x{0}', c); ce.classList.remove('up'); if (up) { void ce.offsetWidth; ce.classList.add('up'); } } }
        const tk = r.tk && r.air, n = tk ? (feet.l ? 1 : 0) + (feet.r ? 1 : 0) : 0, tl = n === 2 ? t('GRAB') : n === 1 ? t('DRAAIEN') : '';
        const lt = feet.l && tl ? tl : '', rt = feet.r && tl ? tl : '';
        if (last.ftl !== lt) { last.ftl = lt; if (lt) el.footL.dataset.t = lt; else delete el.footL.dataset.t; }
        if (last.ftr !== rt) { last.ftr = rt; if (rt) el.footR.dataset.t = rt; else delete el.footR.dataset.t; }
      }
      else set('dist', el.dist, dec(Math.max(0, W.total - r.prog) / 1000) + ' km');
      // het kaartje 10x per seconde bijwerken is genoeg: elk beeld 12 bolletjes verplaatsen laat Safari het hele kaartje telkens opnieuw tekenen
      if (rustig) rustigHud(R, r, dt);
      else if ((mapT -= dt) <= 0 || dots.size !== R.racers.length) { mapT = 0.1; dot(r); for (const o of R.racers) if (!o.isPlayer) dot(o); ghostDot(R.kroon ? { on: true, path: R.kroon.path || 0, s: R.kroon.s, d: R.kroon.d } : R.ghost); }   // kroon: waar hij ligt of wie hem draagt
      if (dots.size > R.racers.length) for (const [id, d] of dots) if (!R.racers.some((o) => o.id === id)) { d.g.remove(); dots.delete(id); }
      if (last.col !== P.col) { last.col = P.col; el.piste.textContent = NAME[P.col]; el.piste.style.background = CSSCOL[P.col]; }
      el.footL.classList.toggle('on', feet.l); el.footR.classList.toggle('on', feet.r);
      const both = feet.l && feet.r;
      if (last.both !== both) { last.both = both; el.hint.classList.toggle('on', both); }
      if (STAGE >= 2 && !rustig) {
        const b = pct(r.brakeE), o = pct(r.boost);
        if (last.b !== b) { last.b = b; el.remBar.style.width = b + '%'; el.remTxt.textContent = b + '%'; }
        if (last.o !== o) { last.o = o; el.boostBar.style.width = o + '%'; el.boostTxt.textContent = o + '%'; }
        if (last.lock !== r.brakeLock) { last.lock = r.brakeLock; el.meters.classList.toggle('lock', r.brakeLock); el.remLbl.textContent = r.brakeLock ? t('REM LEEG') : t('REM'); }
        const st = r.sliding ? 'slide' : r.boosting ? 'boost' : '';
        if (last.st !== st) { last.st = st; el.meters.classList.toggle('slide', st === 'slide'); el.meters.classList.toggle('boost', st === 'boost'); }
      }
      if (STAGE >= 3 && !W.arena) {
        if (set('rank', el.rank, String(r.rank))) { const sp = el.rank.nextElementSibling; if (sp && sp.tagName === 'SUP') sp.textContent = ordSuf(r.rank); } set('rankOf', el.rankOf, t('van {0} sleeën', R.racers.length));
        const g = R.gainT > 0 ? R.gain : 0;
        if (last.g !== g) { last.g = g; el.gain.classList.toggle('hide', g === 0); el.gain.classList.toggle('down', g < 0); el.gain.textContent = g > 0 ? t(g === 1 ? '▲ {0} plaats' : '▲ {0} plaatsen', g) : t(g === -1 ? '▼ {0} plaats' : '▼ {0} plaatsen', -g); }
      }
      const itemKey = r.item ? r.item + r.itemN : '';
      if (STAGE >= 4 && last.item !== itemKey) {
        last.item = itemKey; el.item.classList.toggle('empty', !r.item);
        el.item.firstElementChild.innerHTML = r.item ? (spul && spul.icoon[r.item]) || ICON[r.item] : '';
        el.itemLbl.textContent = r.item ? ((spul && spul.naam[r.item]) || ITEMNAAM[r.item]) + (r.item === 'bal3' ? ' x' + r.itemN : '') : '';
      }
      // sneeuwstorm: sneeuw over het scherm, het midden blijft half zichtbaar; de laatste halve seconde trekt hij weg
      { const o = r.storm > 0 ? Math.min(1, r.storm / 0.5) : 0; if (last.storm !== o) { last.storm = o; const s = document.getElementById('storm'); if (s) { s.style.opacity = o.toFixed(2); s.classList.toggle('hide', o === 0); } } }
      if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) el.banner.classList.remove('show'); }
      if (splitT > 0) { splitT -= dt; if (splitT <= 0 && spk) spk.classList.remove('on'); }
    },
    layout,
    banner(text, secs = 1.1, cls = '', sub = '') { el.banner.textContent = text; if (sub) { const s = document.createElement('small'); s.textContent = sub; el.banner.appendChild(s); } el.banner.className = 'banner show ' + cls; bannerT = secs;
      // past de tekst niet op het scherm, dan wordt ze kleiner (rechtop vielen lange banners van het beeld)
      el.banner.style.fontSize = ''; const max = $('stage').clientWidth * 0.92, w = el.banner.offsetWidth; if (w > max) el.banner.style.fontSize = Math.floor(parseFloat(getComputedStyle(el.banner).fontSize) * max / w) + 'px'; },
    // klein regeltje onder de voortgangsbalk: nieuws dat geen grote letters verdient
    // het bordje van wie achter je aan zit: 'LAWINE 24 m'. Komt ze met een stoot, dan staat er even 'ZE KOMT!' (één bordje, geen twee teksten door elkaar)
    achter(naam) { avNaam = naam; avT = 0; $('av').firstChild.nodeValue = naam + ' '; $('av').classList.remove('stoot'); },
    achterRoep(text, secs, rood) { avT = secs; $('av').firstChild.nodeValue = text + ' '; $('av').classList.toggle('stoot', !!rood); },
    klein(text, secs = 1, cls = '', ico = '') { if (!kleinEl) return; kleinEl.textContent = text; if (ico) kleinEl.insertAdjacentHTML('afterbegin', ico); kleinEl.className = 'on ' + cls; kleinT = Math.max(1, secs); },
    // tussentijd tegen je spookrijder: een pilletje naast de klok, groen = jij bent sneller, rood = trager. Alleen de tekst en de klasse wisselen.
    split(text, snel, secs = 3) { if (!spk) return; spk.textContent = text; spk.className = 'on' + (snel ? '' : ' traag'); splitT = secs; },
    splitOff() { splitT = 0; if (spk) spk.classList.remove('on'); },
  };
  return uit;
}
