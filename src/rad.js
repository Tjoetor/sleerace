// Het scherm van het dagelijkse rad (22 dec, Andy: "De mechanic is: elke dag een wheel. Vergeet je een dag, terug naar af. Zelfde als Candy Crush en Two Dots. Doe beter.").
// Eén scherm, één grote knop. Bovenaan een sneeuwhelling met zeven treden: elke dag klim je er één hoger, sla je een dag over, dan glijd je helemaal naar beneden.
// Het rad zelf staat in rad3d.js, de regels (reeks, kansen, prijzen) in dag.js. Alles beweegt op beeld(dt): main.js roept dat bij elk beeld op, een test kan de tijd zelf zetten.
// Vegen aan het rad draait het ook, naar links of naar rechts. Waar het stopt, ligt vast zodra je draait; het rad doet nooit alsof je iets nét miste.
import { t } from './i18n.js';
import * as D from './dag.js';
import { LOOK, maakRad3d, VAK, PIN } from './rad3d.js';

const TAU = Math.PI * 2, G = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u;
const uit3 = (u) => 1 - (1 - u) ** 3, veer = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2, zacht = (u) => u * u * (3 - 2 * u);
const stuit = (u) => { const n = 7.5625, d = 2.75; return u < 1 / d ? n * u * u : u < 2 / d ? n * (u -= 1.5 / d) * u + 0.75 : u < 2.5 / d ? n * (u -= 2.25 / d) * u + 0.9375 : n * (u -= 2.625 / d) * u + 0.984375; };

// ---------- een rad als klein tekeningetje: voor de knop op het startscherm en de treden van de helling ----------
const P = (r, g) => [50 + r * Math.sin(g * G), 50 - r * Math.cos(g * G)].map((v) => v.toFixed(1)).join(' ');
const tanden = (n, r, b, kl) => Array.from({ length: n }, (_, i) => `<path d="M${P(40, i / n * 360 - b)}L${P(r, i / n * 360)}L${P(40, i / n * 360 + b)}Z" fill="${kl}"/>`).join('');
const bollen = (n, r, m, kl, s = 0) => Array.from({ length: n }, (_, i) => { const [x, y] = P(r, (i + s) / n * 360).split(' '); return `<circle cx="${x}" cy="${y}" r="${m}" fill="${kl[i % kl.length]}"/>`; }).join('');
const MINI = {   // [rand, strepen op de rand, aantal strepen, versiering]
  hout: ['#a8602a', '#7a3f16', 24, bollen(8, 46, 3.8, ['#8a4a1c'])], ijs: ['#a5ebff', '#5cc8f5', 14, tanden(14, 50, 7, '#7fdcff')], snoep: ['#ff4f9e', '#ffffff', 16, bollen(8, 45.5, 4.2, ['#22c9b2', '#ffc928'])],
  kermis: ['#e5352b', '#ffc928', 12, bollen(12, 45.5, 3.4, ['#fff2b8', '#ff7ab8'])], vuur: ['#45201a', '#ff7a1a', 10, tanden(14, 50, 8, '#ff9a2a')], ruimte: ['#2d347e', '#4fe6ff', 8, bollen(4, 45.5, 4.6, ['#ff7ab8', '#ffc928'], 0.5)], goud: ['#ffb81c', '#fff0a0', 16, tanden(12, 50, 9, '#ffc928')],
};
export function miniRad(id, tekst = '') {
  const [a, b, n, sier] = MINI[id], om = TAU * 38, vak = LOOK[id].vak.map((kl, i) => `<path d="M50 50L${P(34, i * 45)}A34 34 0 0 1 ${P(34, i * 45 + 45)}Z" fill="${kl}"/>`).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${sier}<circle cx="50" cy="50" r="43" fill="#16202e"/><circle cx="50" cy="50" r="38" fill="none" stroke="${a}" stroke-width="7.500"/><circle cx="50" cy="50" r="38" fill="none" stroke="${b}" stroke-width="7.500" stroke-dasharray="${(om / n / 2).toFixed(2)}" opacity="${n > 20 ? 0.45 : 0.9}"/>${vak}${tekst ? `<circle cx="50" cy="50" r="21" fill="#e5352b" stroke="#ffc928" stroke-width="5"/><text x="50" y="59.500" text-anchor="middle" font-size="27" font-weight="900" fill="#fff" stroke="#16202e" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${tekst}</text>` : '<circle cx="50" cy="50" r="10" fill="#fff" stroke="#16202e" stroke-width="4"/>'}</svg>`;
}
const VINK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 12.500l5 5L19.500 7" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SLEE = '<svg viewBox="0 0 60 22" aria-hidden="true"><path d="M4 18.500h42c6 0 9-3.500 9-8" fill="none" stroke="#16202e" stroke-width="7" stroke-linecap="round"/><path d="M6 6.500h40" stroke="#16202e" stroke-width="10" stroke-linecap="round"/><path d="M14 8v9M38 8v9" stroke="#16202e" stroke-width="7"/><path d="M4 18.500h42c6 0 9-3.500 9-8" fill="none" stroke="#c9d6e6" stroke-width="3" stroke-linecap="round"/><path d="M14 8v9M38 8v9" stroke="#c98a4b" stroke-width="3"/><path d="M6 6.500h40" stroke="#e5352b" stroke-width="5.500" stroke-linecap="round"/></svg>';

// de zeven treden, in em: x en de hoogte van de sneeuw daar
const X = (k) => 3.1 + k * 5.35, Y = (k) => 2.2 + k * 0.62, BREED = 38.6, HOOG = 13.2;

// h: { $, stage, snd, hap, munt (svg), pano, renderer(), kind(), kop(), munten(), verdien(n), sticker() -> [id, naam, url] | null, goud(week) -> { naam } | null, open(aan) }
export function createRad(h) {
  const { $, stage } = h, el = $('rad'), knop = $('radKnop'), kop = $('radKop'), pad = $('radPad'), uitEl = $('radUit'), lucht = $('radVlieg');
  let R = null, S = null, fase = '', acts = [], hoek = 0, rust = 0, ft = 0, sleep = null, tikte = 0, uit = null, kijk = 0, toon = 0, plek = 0, cx = 0, cy = 0, r = 100, W = 1, H = 1, klok = 0, wachtKind = 0, mijn = null;
  $('radMunt').querySelector('.coin').outerHTML = h.munt;
  const snd = (n) => h.snd.ev(n), tril = (k) => h.hap.ask(k);

  // ---- tijd: alles wat beweegt staat in één lijst
  const tween = (d, f, na, wacht = 0) => { acts.push({ t: -wacht, d, f, na }); }, straks = (w, na) => tween(0, null, na, w);
  function stap(dt) { const l = acts; acts = []; for (const a of l) { a.t += dt; if (a.t < 0) { acts.push(a); continue; } const u = a.d ? Math.min(1, a.t / a.d) : 1; if (a.f) a.f(u); if (u < 1) acts.push(a); else if (a.na) a.na(); } }

  // ---- letters en knoppen
  const zegKop = (tx, kl = '') => { if (kop.textContent === tx) return; kop.textContent = tx; kop.className = (tx.length > 10 ? 'kl2 ' : tx.length > 7 ? 'kl1 ' : '') + kl; kop.style.animation = 'none'; kop.getBoundingClientRect(); kop.style.animation = ''; };
  const zetKnop = (tx, kl = '') => { knop.textContent = tx || '\u00a0'; knop.className = 'groot ' + kl + (tx ? '' : ' weg'); };
  const zin = (tx) => { $('radZin').textContent = tx; };
  const zetFase = (f) => { fase = f; ft = 0; el.dataset.f = f; };
  const telToon = () => { $('radMunt').querySelector('b').textContent = Math.round(toon); };

  // ---- de helling met de zeven treden. eind = tot welke dag je al gedraaid hebt, nu = de trede waar je sleeër staat (dag van de reeks)
  const week0 = (dag) => Math.floor((dag - 1) / D.WEEK) * D.WEEK;
  function richel() {   // een richel van sneeuw die omhoog loopt, met druppels eraan zoals op het logo. Rechtop loopt ze van rand tot rand, liggend begint ze met een ronde neus
    const st = stage.classList.contains('staand'), hoog = (x) => (HOOG - Y((x / 10 - 3.1) / 5.35)) * 10, x0 = st ? -160 : 4, x1 = st ? 560 : 520, dik = 31, w = [30, 19, 38, 24, 33, 17, 27], d = [15, 5, 21, 8, 13, 4, 18]; let x = x1, i = 0, p = '', q = '';
    while (x > x0 + (st ? 0 : 26)) { const b = Math.min(w[i % 7], x - x0), y = hoog(x) + dik, y2 = hoog(x - b) + dik; p += `C${(x - b * 0.05).toFixed(1)} ${(y + d[i % 7]).toFixed(1)} ${(x - b * 0.95).toFixed(1)} ${(y2 + d[i % 7]).toFixed(1)} ${(x - b).toFixed(1)} ${y2.toFixed(1)}`; q += `M${(x - b * 0.62).toFixed(1)} ${(y + d[i % 7] * 0.42).toFixed(1)}q${(b * 0.12).toFixed(1)} 2.500 ${(b * 0.24).toFixed(1)} -1`; x -= b; i++; }
    const kop = st ? `M${x0} ${hoog(x0)}` : `M${x} ${hoog(x) + dik}C${x0 - 6} ${hoog(x0) + dik - 2} ${x0 - 6} ${hoog(x0) + 4} ${x0 + 16} ${hoog(x0 + 16)}`, vorm = `${kop}L${x1} ${hoog(x1)}L${x1} ${hoog(x1) + dik}${p}Z`;
    return `<svg class="rH" viewBox="0 0 ${BREED * 10} ${HOOG * 10}" aria-hidden="true"><defs><linearGradient id="rSn" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".62" stop-color="#fff"/><stop offset="1" stop-color="#bcdcff"/></linearGradient></defs><path d="${vorm}" fill="none" stroke="#16202e" stroke-width="7" stroke-linejoin="round"/><path d="${vorm}" fill="url(#rSn)"/><path d="${q}" fill="none" stroke="#9cc6f5" stroke-width="2.500" stroke-linecap="round"/></svg>`;
  }
  function tekenPad(dag, klaarTot) {
    const w0 = week0(dag); pad.innerHTML = richel() +
      Array.from({ length: 7 }, (_, k) => { const d = w0 + k + 1, z = k === 6; return `<button class="rT${z ? ' top' : ''}${d <= klaarTot ? ' af' : ''}${d === dag ? ' nu' : ''}" data-dag="${d}" style="left:${X(k)}em;bottom:${Y(k)}em" aria-label="${t('Dag {0}', d)}"><i>${miniRad(D.radVan(d).id)}</i><b>×${D.maal(d)}</b><em>${VINK}</em></button>`; }).join('') + `<div id="radPion"><span>${h.kop() ? `<img src="${h.kop()}" alt="">` : ''}</span>${SLEE}</div>`;
    pionNaar((dag - 1) % 7);
  }
  // de sleeër op de helling: p = 0..6, ook ertussenin; op = hoeveel em boven de sneeuw, dr = gekanteld
  function pionNaar(p, op = 0, dr = -6.6) { plek = p; const e = $('radPion'); if (e) e.style.transform = `translate(${(X(p) - 2.1).toFixed(2)}em, ${(-Y(p) - (p > 5 ? 2.9 + (p - 5) : 2.9) - op).toFixed(2)}em) rotate(${dr}deg)`; }

  // ---- waar het rad staat: tussen de helling en de knop; liggend links, met de helling en de knop rechts
  function maat() {
    if (!R) return; W = stage.clientWidth; H = stage.clientHeight; const s = stage.getBoundingClientRect(), a = $('radTop').getBoundingClientRect(), b = $('radOnder').getBoundingClientRect(), k = R.kind(), st = stage.classList.contains('staand');
    if (st) { const top = a.bottom - s.top, vrij = b.top - s.top - top; r = Math.min(W * 0.4, vrij / 3.0); cx = W / 2; cy = top + 1.46 * r + Math.max(0, vrij - 3.0 * r) * 0.32; } else { r = Math.min(H * 0.337, W * 0.23); cx = Math.min(W * 0.29, r * 1.75 + 20); cy = H * 0.525; }
    R.kader(cx, cy, r, W, H, !st); R.camera(); if (k) { k.op = 0; if (st) { const y = Math.min(cy + r * 1.67, b.top - s.top - 2); Object.assign(k, R.opSneeuw(cx, y, Math.min(r, y - cy - r * 0.42))); k.kijk = 0; } else { const y = knop.getBoundingClientRect().top - s.top - 5; Object.assign(k, R.opSneeuw(a.left - s.left + a.width * 0.18, y, clamp(y - (a.bottom - s.top) - 4, 56, r * 0.8))); k.kijk = 0.95; } if (fase === 'goud' || fase === 'goudkomt') Object.assign(k, podium()); }
  }

  // een volle week: je sleeër staat groot in het licht, met zijn nieuwe gouden stuk
  const podium = () => (stage.classList.contains('staand') ? R.plaats(cx, cy + r * 1.3, r * 1.75) : R.plaats(cx, H * 0.88, H * 0.6));

  // ---- het rad neerzetten: de prijzen van dag d van je reeks
  const vakVan = (d) => D.radVan(d).vak.map((v) => (typeof v === 'number' ? [v >= 150 ? 'munt3' : v >= 100 ? 'munt2' : 'munt1', String(v)] : v === 'kist' ? ['kist', String(D.JACKPOT)] : [v, '']));
  const zetRad = (d, meteen, m = D.maal(d)) => R.zet(D.radVan(d).id, vakVan(d), m, meteen);

  // ---------- openen ----------
  function open() {
    if (fase) return; S = D.radStand(); acts = []; uit = null; kijk = 0; tikte = 0; hoek = rust = VAK / 2; toon = h.munten(); telToon(); mijn = null;
    el.classList.remove('hide'); stage.classList.add('radAan'); $('radDoek').style.background = '#' + LOOK[S.rad.id].midden.toString(16).padStart(6, '0'); $('radDoek').style.opacity = 1; uitEl.innerHTML = ''; lucht.innerHTML = ''; zin(''); zetKnop(''); h.open(true); zetFase('laden');
  }
  function bouw() {   // één beeld later: eerst staat het gekleurde doek er, dan pas het zware werk
    R = maakRad3d(h.renderer(), { pano: h.pano }); const d = S.klaar ? S.dag : S.dag + 1;
    zetRad(d, true, S.klaar && S.dag > 1 && !S.kwijt ? D.maal(S.dag - 1) : D.maal(d)); neemKind(); if (S.kwijt) tekenPad(S.kwijt, S.kwijt); else tekenPad(S.dag, S.klaar ? S.dag - 1 : S.dag); maat(); R.T.y = 4.5; R.draai(hoek); R.beeld(0.001); R.teken();
    tween(0.35, (u) => { $('radDoek').style.opacity = 1 - u; });
    if (!S.klaar) { morgen(false); return; }
    if (S.kwijt) terug(); else binnen(S.dag > 1);
  }
  function neemKind() { const g = h.kind(); if (g) { R.zetKind(g); wachtKind = 0; } else wachtKind = 0.4; }
  // het rad valt in de sneeuw, je sleeër klimt een trede, en de vermenigvuldiger van die trede springt naar het midden van het rad
  function valIn(na) { tween(0.62, (u) => { R.T.y = 4.5 * (1 - stuit(u)); }, na, 0.12); straks(0.12 + 0.62 / 2.75, () => { snd('radplof'); tril('boem'); R.T.tril = 1; R.wolk(); const k = R.kind(); if (k) k.v = 1.5; }); }
  function binnen(klim) {
    zetFase('in'); zegKop(t('DAG {0}', S.dag)); const p = (S.dag - 1) % 7; if (klim && p > 0) pionNaar(p - 1);
    valIn(() => { if (!klim || !p) { if (klim) spring(S.dag); else klaar(); return; } snd('hop'); tween(0.42, (u) => pionNaar(p - 1 + zacht(u), Math.sin(u * Math.PI) * 2.2, -6.6 - Math.sin(u * TAU) * 14), () => spring(S.dag)); });
  }
  function spring(d) {   // ×3 vliegt van de trede naar de naaf
    const b = pad.querySelector(`[data-dag="${d}"] b`), s = stage.getBoundingClientRect(), q = b ? b.getBoundingClientRect() : { left: W / 2, top: 100, width: 0, height: 0 }, e = document.createElement('b'); e.className = 'rX'; e.textContent = '×' + D.maal(d); lucht.appendChild(e); snd('radzwiep');
    const v = [q.left - s.left + q.width / 2, q.top - s.top + q.height / 2], n = R.naafPunt();
    tween(0.45, (u) => { const z = zacht(u); e.style.transform = `translate(${mix(v[0], n[0], z)}px, ${mix(v[1], n[1], z) - Math.sin(u * Math.PI) * 30}px) translate(-50%, -50%) scale(${1 + Math.sin(u * Math.PI) * 1.3})`; }, () => { e.remove(); R.zetMaal(D.maal(d)); R.knal(0, 0, 0.5, 0xffe27a, 1.4); snd('radstempel'); tril('bonk'); R.T.tril = 0.7; klaar(); });
  }
  // een dag gemist: je glijdt van je trede helemaal naar beneden
  function terug() {
    zetFase('terug'); const van = (S.kwijt - 1) % 7; zegKop(t('DAG GEMIST!'), 'mis'); D.radGezien(); R.T.y = 4.5;
    straks(0.75, () => { snd('radterug'); zegKop(t('TERUG NAAR AF!'), 'mis'); let laatst = 9; const d = 0.55 + van * 0.16;
      tween(d, (u) => { const p = van * (1 - u ** 1.7); pionNaar(p, 0, -6.6 + Math.sin(u * 40) * 7 * (1 - u)); const n = Math.ceil(p); if (n < laatst) { laatst = n; const tr = pad.querySelectorAll('.rT'); for (let i = Math.max(0, n); i < 7; i++) tr[i].classList.add('kwijt'); snd('radtik'); } }, () => { snd('radplof'); tril('boem'); pad.classList.add('klap'); straks(0.75, () => { pad.classList.remove('klap'); S.kwijt = 0; tekenPad(1, 0); zetRad(1, true); binnen(false); }); }); });
  }

  // ---------- klaar om te draaien ----------
  function klaar() { zetFase('klaar'); rust = hoek; zetKnop(t('DRAAI!'), 'puls'); }
  function draai(v0 = 0, x = Math.random(), y = Math.random()) {
    if (fase !== 'klaar' && fase !== 'sleep') return; uit = D.radDraai(x); if (!uit) { opnieuw(); return; }
    // meteen geboekt: ook wie nu het spel sluit, heeft zijn prijs. Op het scherm komt hij straks.
    if (uit.munt) h.verdien(uit.n); else if (uit.soort === 'sticker') { uit.st = []; for (let i = 0; i < uit.n; i++) { const s = h.sticker(); if (s) uit.st.push(s); } uit.rest = (uit.n - uit.st.length) * 100; if (uit.rest) h.verdien(uit.rest); }
    if (uit.week) uit.goud = h.goud(uit.week);
    zetFase('draai'); zetKnop(''); zin('');
    // waar het stopt: ergens in het vak, elke plek even waarschijnlijk. Drukt daar een pin tegen de pijl, dan veert het rad daarvan terug.
    const ri = v0 < 0 ? -1 : 1, q = 0.06 + y * 2.88, n = Math.round(q), g = q - n; let top = q, eind = q; if (g > -0.22 && g < 0.27) { if (n === 0) top = eind = 0.3; else { top = Math.min(q, n - 0.02); eind = n - 0.24; } }
    const van = hoek, rand = ri > 0 ? -(uit.k + 1) * VAK : -uit.k * VAK, snel = clamp(Math.abs(v0) || 15.5, 12, 20), pw = 2.7, ver = snel * 5.3 / pw; let doel = rand + ri * top * PIN; doel += ri * Math.ceil((ver - ri * (doel - van)) / TAU) * TAU;
    const af = Math.abs(doel - van), duur = pw * af / snel, los = ri * (eind - top) * PIN, k = R.kind();
    const loop = () => { snd('radzwiep'); if (k) k.v = 1.2; tween(duur, (u) => { const o = hoek; hoek = van + ri * af * (1 - (1 - u) ** pw); R.T.u = Math.abs(hoek - o) * 60; pinnen(o, ri); const rest = af * (1 - u) ** pw, z = clamp((3.6 - rest) / 2.9, 0, 1); if (z > 0 && !uit.zoom) { uit.zoom = 1; el.classList.add('dicht'); } R.T.zoom = z; }, () => { R.T.u = 0; tween(los ? 0.5 : 0.18, (u) => { hoek = doel + los * (1 - Math.cos(u * 9) * (1 - u) ** 2); }, gestopt); }); };
    if (v0) loop(); else { snd('radtrek'); tween(0.42, (u) => { hoek = van - ri * 0.3 * zacht(u); R.T.druk = Math.sin(u * Math.PI); }, () => { const h0 = hoek; tween(0.16, (u) => { hoek = h0 + (van - h0) * u * u; }, loop); }); }
  }
  // de pinnen duwen de pijl opzij en tikken als ze erlangs zijn
  function pinnen(oud, ri) {
    const a = ri * oud / PIN - 0.25, b = ri * hoek / PIN - 0.25; if (Math.floor(a) !== Math.floor(b)) { snd('radtik'); if (R.T.u < 5) tril('tik'); tikte++; }
    const g = ((ri * hoek / PIN + 0.5) % 1 + 1) % 1 - 0.5; if (g > -0.2 && g < 0.25) R.duwPijl(ri * (g + 0.2) / 0.45 * 0.62); else if (R.T.u > 9) R.duwPijl(ri * 0.3);
  }

  // ---------- gewonnen ----------
  function gestopt() {
    zetFase('stop'); R.winst(uit.k); snd(uit.soort === 'kist' ? 'radjackpot' : 'radwin'); tril('goed'); const k = R.kind(); if (k) { k.v = 2.6; tween(0.6, (u) => { k.draai = uit3(u) * TAU; }, () => { k.draai = 0; }); }
    tween(0.5, (u) => { R.T.zoom = 1 - zacht(u); }, () => { el.classList.remove('dicht'); prijsKomt(); }, 0.45);
  }
  const hoogte = () => (stage.classList.contains('staand') ? 0.62 : 0.38), waar = () => [cx, cy - r * hoogte()], groot = () => r * (uit.soort === 'kist' ? 1.25 : 1.12);
  function prijsKomt() {
    zetFase('prijs'); R.pak(uit.k); snd('radzwiep');
    tween(0.7, (u) => { const e = zacht(u); R.zweef(e, waar(), groot(), 0); R.T.doek = e; R.T.straal = 1 + e; }, () => {
      R.knal(0, 0, 1.9, uit.soort === 'kist' ? 0xffe27a : 0xffffff, 2.2); if (uit.munt) R.munten(uit.soort === 'kist' ? 60 : 30, 0, 0.1, 1.7); snd(uit.munt ? 'radmunten' : 'starline'); tril('bonk'); uit.zweeft = 1; prijsTekst(uit.basis, 1);
      if (uit.maal > 1) straks(0.5, stempel); else straks(0.55, pakKnop);
    });
  }
  // de naam en het aantal onder de prijs
  function prijsTekst(n, m) {
    const p = D.PRIJS[uit.soort] || {}, een = m === 1 && uit.soort !== 'munt'; uitEl.style.top = cy + r * (0.62 - hoogte()) + 'px'; uitEl.style.left = cx + 'px';
    const zinnen = uit.munt ? '' : p.zin1 ? (m > 1 ? t(p.zin, m) : t(p.zin1)) : uit.rest && m === uit.maal ? t('je boek is vol: +{0}', uit.rest) : t(p.zin);
    uitEl.innerHTML = `${uit.soort === 'kist' ? `<em>${t('JACKPOT!')}</em>` : ''}<div class="rN">${uit.munt ? h.munt + `<b>${n}</b>` : `${een ? '' : `<b>${m}×</b>`}`}</div>${uit.munt ? '' : `<span>${t(een && p.een ? p.een : p.naam)}</span>`}${zinnen ? `<small>${zinnen}</small>` : ''}`;
  }
  function stempel() {   // ×3 komt uit het rad en stempelt op je prijs
    const e = document.createElement('b'); e.className = 'rX vol'; e.textContent = '×' + uit.maal; lucht.appendChild(e); const n = R.naafPunt(), q = uitEl.getBoundingClientRect(), s = stage.getBoundingClientRect(), d = [q.left - s.left + q.width / 2, q.top - s.top + q.height * 0.35]; snd('radzwiep');
    tween(0.34, (u) => { const z = u * u; e.style.transform = `translate(${mix(n[0], d[0], z)}px, ${mix(n[1], d[1], z) - Math.sin(u * Math.PI) * r * 0.5}px) translate(-50%, -50%) scale(${mix(0.6, 1, u) + Math.sin(u * Math.PI) * 1.4}) rotate(${(1 - u) * -30}deg)`; }, () => {
      snd('radstempel'); tril('boem'); R.T.tril = 1.3; R.T.flits = 0.5; el.classList.add('schud'); straks(0.3, () => el.classList.remove('schud')); tween(0.35, (u) => { e.style.opacity = 1 - u; e.style.transform = `translate(${d[0]}px, ${d[1]}px) translate(-50%, -50%) scale(${1 + u * 1.6})`; }, () => e.remove());
      if (!uit.munt) { prijsTekst(uit.basis, uit.maal); straks(0.6, pakKnop); return; }
      prijsTekst(uit.basis, uit.maal); const b = uitEl.querySelector('.rN b'); let vorig = 0; tween(0.75, (u) => { b.textContent = Math.round(mix(uit.basis, uit.n, uit3(u))); const k = Math.floor(u * 9); if (k !== vorig) { vorig = k; snd('munt'); } }, () => { uitEl.classList.add('bons'); straks(0.3, () => uitEl.classList.remove('bons')); pakKnop(); });
    });
  }
  function pakKnop() { zetFase('pak'); zetKnop(t('PAK!'), 'puls'); }
  function pak() {
    zetFase('pakken'); zetKnop(''); const s = stage.getBoundingClientRect(), c = $('radMunt').getBoundingClientRect(), naar = [c.left - s.left + c.height / 2, c.top - s.top + c.height / 2], van = waar(), winst = uit.munt ? uit.n : uit.rest || 0;
    const verder = () => { uitEl.innerHTML = ''; if (uit.goud) goud(); else morgen(true); };
    const weg = (na, w = 0) => tween(0.3, (u) => { R.zweef(1, waar(), groot() * (1 - u) + 1, R.T.t * 0.9); }, () => { uit.zweeft = 0; R.weg(); if (na) na(); }, w);
    if (uit.soort === 'sticker' && uit.st.length) {   // het zakje scheurt open: je nieuwe stickers waaieren uit
      snd('radscheur'); R.knal(0, 0, 1.9, 0xff7ad0, 2.4); weg(); const n = uit.st.length; uitEl.innerHTML = `<div class="rS n${Math.min(n, 4)}">${uit.st.map((x) => `<img src="${x[2]}" alt="">`).join('')}</div><span>${n === 1 ? t(uit.st[0][1]) : t('{0} NIEUWE STICKERS', n)}</span>${uit.rest ? `<small>${t('je boek is vol: +{0}', uit.rest)}</small>` : ''}`; uitEl.style.top = Math.max(stage.classList.contains('staand') ? 0 : 8, van[1] - uitEl.firstElementChild.offsetHeight / 2) + 'px';
      const l = [...uitEl.querySelectorAll('img')]; l.forEach((im, i) => { const a = n > 3 ? [-7, 5, -4, 8, 6, -6, 4][i % 7] : (i - (n - 1) / 2) * 14; im.style.transform = 'scale(0)'; tween(0.4, (u) => { im.style.transform = `rotate(${a * u}deg) scale(${veer(u)})`; }, null, 0.1 + i * 0.12); straks(0.1 + i * 0.12, () => snd('munt')); });
      straks(0.7 + n * 0.12, () => { zetFase('stickers'); zetKnop(t('TOP!'), 'puls'); uit.dan = () => { zetKnop(''); if (winst) munten(winst, van, naar, verder); else verder(); }; }); return;
    }
    if (winst) { munten(winst, van, naar, verder); weg(); } else { snd('starline'); const k = R.kind(); if (k) k.v = 2; weg(verder); }
  }
  function munten(n, van, naar, na) {   // een zwerm munten naar je teller
    const N = 14, b0 = toon; let er = 0; for (let i = 0; i < N; i++) { const e = document.createElement('i'); e.className = 'rC'; e.innerHTML = h.munt; lucht.appendChild(e); const a = Math.random() * TAU, q = 30 + Math.random() * r * 0.7, m = [van[0] + Math.cos(a) * q, van[1] + Math.sin(a) * q];
      e.style.opacity = 0; tween(0.75, (u) => { const x = u < 0.3 ? mix(van[0], m[0], uit3(u / 0.3)) : mix(m[0], naar[0], zacht((u - 0.3) / 0.7)), y = u < 0.3 ? mix(van[1], m[1], uit3(u / 0.3)) : mix(m[1], naar[1], ((u - 0.3) / 0.7) ** 2); e.style.opacity = 1; e.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${u > 0.85 ? 1 - (u - 0.85) * 3 : 1})`; }, () => { e.remove(); er++; toon = b0 + n * er / N; telToon(); snd('munt'); if (er % 4 === 1) tril('tik'); const c = $('radMunt'); c.style.animation = 'none'; c.getBoundingClientRect(); c.style.animation = 'radTel .2s'; if (er === N) { toon = h.munten(); telToon(); if (na) straks(0.25, na); } }, i * 0.045); }
  }
  // een volle week: een onderdeel van je sleeër wordt van goud
  function goud() {
    const g = uit.goud; uit.goud = null; zetFase('goudkomt'); zegKop(t('WEEK VOL!'), 'gl'); snd('radjackpot'); tril('goed'); const st = stage.classList.contains('staand'), k0 = R.kind(), p = podium(), d0 = R.T.doek, a0 = k0 && k0.kijk;
    // hij springt naar voren terwijl hij ronddraait, en midden in die sprong wordt het goud
    const zet = (k, u) => { const z = zacht(u); for (const q of ['x', 'z', 's']) k[q] = mix(R0[q], p[q], z); k.op = mix(R0.op, p.op, z) + Math.sin(u * Math.PI) * 0.5; k.kijk = a0 * (1 - z); k.draai = z * Math.PI * 3; }, R0 = k0 ? { x: k0.x, z: k0.z, s: k0.s, op: k0.op } : p; let om = false; const [gx, gy] = st ? [cx, cy + r * 0.5] : [cx, H * 0.62], [g0x, g0y] = waar();
    tween(0.95, (u) => { R.T.doek = Math.max(d0, u); R.gloed(mix(g0x, gx, zacht(u)), mix(g0y, gy, zacht(u))); if (u > 0.55 && !om) { om = true; g.toon(); neemKind(); R.T.flits = 1; tril('bonk'); snd('starline'); } if (R.kind()) zet(R.kind(), u); }, () => {
      toon = h.munten(); telToon(); R.T.tril = 1; R.munten(60, 0, -0.4, 1.8); snd('radmunten'); const a = $('radTop').getBoundingClientRect(), sr = stage.getBoundingClientRect(); uitEl.innerHTML = `<em>${g.naam}</em><small>${t('een week lang geen dag gemist')}</small>`; uitEl.style.top = (st ? cy - r * 1.02 : (a.bottom + knop.getBoundingClientRect().top - uitEl.offsetHeight) / 2 - sr.top + 2) + 'px'; if (!st) uitEl.style.left = (a.left + a.right) / 2 - sr.left + 'px'; straks(0.9, () => { zetFase('goud'); zetKnop(t('TOP!'), 'puls'); });
    });
  }

  // en weer op zijn plaats voor het rad
  function weerTerug() { const k = R.kind(); if (!k) return; const v = { x: k.x, z: k.z, s: k.s, op: k.op, draai: k.draai - Math.PI * 2 }; maat(); const n = { x: k.x, z: k.z, s: k.s, kijk: k.kijk }; tween(0.5, (u) => { const z = zacht(u); for (const q of ['x', 'z', 's']) k[q] = mix(v[q], n[q], z); k.kijk = n.kijk * z; k.op = u < 1 ? v.op * (1 - z) + 0.001 : 0; k.draai = v.draai * (1 - z); }); }

  // ---------- morgen: het volgende rad rolt binnen, je ziet al wat er te winnen is ----------
  function rolNaar(d, na, slot = 0.35) {
    const ver = Math.max(cx, W - cx) / r + 1.4, h0 = hoek; snd('radrol'); R.T.straal = 1;
    tween(0.5, (u) => { const x = ver * u * u; R.T.x = -x; hoek = h0 - x / 1.12; R.T.doek *= 0.8; }, () => { R.T.doek = 0; zetRad(d, false); R.T.slot = slot; const h1 = VAK / 2; tween(0.75, (u) => { const x = ver * (1 - veer(u)); R.T.x = x; hoek = h1 + x / 1.12; }, () => { rust = hoek = h1; snd('radplof'); R.T.tril = 0.5; if (na) na(); }); });
  }
  function morgen(rol) {
    S = D.radStand(); tekenPad(S.dag, S.dag); const d = S.dag + 1; if (week0(d) !== week0(S.dag)) straks(rol ? 0.6 : 0, () => { tekenPad(d, S.dag); $('radPion').remove(); });
    const er = () => { zetFase('wacht'); zegKop(t('MORGEN ×{0}', D.maal(d))); const tr = pad.querySelector(`[data-dag="${d}"]`); if (tr) tr.classList.add('straks'); zetKnop(t('VERDER')); aftel(); };
    if (rol) { zetFase('rolt'); zegKop(t('MORGEN')); rolNaar(d, er); } else { R.T.slot = 0.35; valIn(er); zetFase('in'); zegKop(t('MORGEN ×{0}', D.maal(d))); }
  }
  function aftel() { const nu = new Date(), m = Math.max(1, Math.ceil((new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() + 1) - nu) / 6e4)); zin(m >= 60 ? t('nog {0} u {1} min', Math.floor(m / 60), m % 60) : t('nog {0} min', m)); }
  // op een trede tikken: even kijken wat er op die dag te winnen is
  function kijkNaar(d) {
    if (!['klaar', 'wacht', 'kijk'].includes(fase)) return; const thuis = S.klaar ? S.dag : S.dag + 1, nu = kijk || thuis; if (d === nu) return; kijk = d === thuis ? 0 : d;
    zetFase('rolt'); zetKnop(''); zin(''); for (const e of pad.querySelectorAll('.rT')) e.classList.toggle('kijk', +e.dataset.dag === d && !!kijk);
    zegKop(kijk ? t('DAG {0}', d) : S.klaar ? t('DAG {0}', d) : t('MORGEN ×{0}', D.maal(d))); rolNaar(d, () => { if (kijk) { zetFase('kijk'); zetKnop(t('TERUG'), 'stil'); } else if (S.klaar) klaar(); else { zetFase('wacht'); zetKnop(t('VERDER')); aftel(); } }, kijk || !S.klaar ? 0.35 : 0);
  }

  // op een ander toestel al gedraaid (het account kwam net binnen): opnieuw beginnen met de juiste reeks
  function opnieuw() { sluit(); open(); }
  function ververs() { if (fase !== 'klaar' && fase !== 'wacht') return; const n = D.radStand(); if (n.dag !== S.dag || n.klaar !== S.klaar) opnieuw(); }

  // ---------- sluiten ----------
  function sluit() {
    if (!fase) return; fase = ''; acts = []; sleep = null; if (uit && uit.goud) { uit.goud.toon(); uit.goud = null; } if (R) { R.dispose(); R = null; } el.classList.add('hide'); el.classList.remove('dicht', 'schud'); stage.classList.remove('radAan'); pad.innerHTML = ''; uitEl.innerHTML = ''; lucht.innerHTML = ''; h.open(false);
  }

  // ---- elk beeld
  function beeld(dt) {
    if (!fase) return; if (fase === 'laden') { if (++ft > 2) { ft = 0; bouw(); } return; }
    ft += dt; stap(dt); if (!R) return;
    if (fase === 'goud') { const k = R.kind(); if (k) k.draai = Math.PI * 3 + Math.sin(ft * 1.1) * 0.8; }
    if (fase === 'klaar' || fase === 'wacht' || fase === 'kijk') hoek = rust + Math.sin(ft * 1.5) * (fase === 'klaar' ? 0.075 : 0.03);
    if (uit && uit.zweeft) R.zweef(1, waar(), groot() * (1 + Math.sin(R.T.t * 3) * 0.02), Math.sin(R.T.t * 1.3) * 0.45);
    if (wachtKind) { wachtKind -= dt; if (wachtKind <= 0) { neemKind(); maat(); } }
    if (fase === 'wacht' && (klok += dt) > 5) { klok = 0; if (D.radStand().klaar) { sluit(); open(); return; } aftel(); }   // middernacht voorbij: het volgende rad mag meteen
    R.draai(hoek); R.beeld(dt); R.teken();
  }

  // ---- aan het rad zelf draaien: vastpakken en zwiepen
  const hoekVan = (e) => { const s = stage.getBoundingClientRect(); return [Math.atan2(e.clientX - s.left - cx, -(e.clientY - s.top - cy)), Math.hypot(e.clientX - s.left - cx, e.clientY - s.top - cy) / r]; };
  el.addEventListener('pointerdown', (e) => { if (fase !== 'klaar' || e.target.closest('button')) return; const [a, q] = hoekVan(e); if (q > 1.5) return; sleep = { id: e.pointerId, a, v: 0, t: e.timeStamp, ver: 0, h0: hoek }; zetFase('sleep'); try { el.setPointerCapture(e.pointerId); } catch (x) { /* oud toestel */ } });
  el.addEventListener('pointermove', (e) => { if (!sleep || e.pointerId !== sleep.id || fase !== 'sleep') return; const [a] = hoekVan(e); let d = a - sleep.a; d -= Math.round(d / TAU) * TAU; const dt = Math.max(1, e.timeStamp - sleep.t) / 1000, o = hoek; hoek += d; sleep.ver += Math.abs(d); sleep.v = mix(sleep.v, d / dt, 0.4); sleep.a = a; sleep.t = e.timeStamp; if (d) pinnen(o, Math.sign(d)); });
  const los = (e) => { if (!sleep || e.pointerId !== sleep.id) return; const s = sleep; sleep = null; if (fase !== 'sleep') return; const v = e.timeStamp - s.t > 90 ? 0 : s.v; if (Math.abs(v) > 2.2 && s.ver > 0.12) draai(v); else if (s.ver < 0.06) draai(); else { const h0 = hoek, d = (Math.round((hoek - VAK / 2) / VAK) + 0.5) * VAK; tween(0.3, (u) => { hoek = mix(h0, d, zacht(u)); }, () => { zetFase('klaar'); rust = d; }); } };
  el.addEventListener('pointerup', los); el.addEventListener('pointercancel', los);
  knop.addEventListener('click', () => { if (fase === 'klaar') draai(); else if (fase === 'pak') pak(); else if (fase === 'stickers' && uit.dan) { const f = uit.dan; uit.dan = null; f(); } else if (fase === 'goud') { uitEl.innerHTML = ''; zetKnop(''); zetFase('rolt'); weerTerug(); morgen(true); } else if (fase === 'wacht') sluit(); else if (fase === 'kijk') kijkNaar(S.klaar ? S.dag : S.dag + 1); });
  pad.addEventListener('click', (e) => { const b = e.target.closest('[data-dag]'); if (b) kijkNaar(+b.dataset.dag); });
  $('radX').addEventListener('click', () => { snd('tik'); sluit(); });

  return { open, sluit, ververs, beeld, maat, draai, get fase() { return fase; }, get aan() { return !!fase; }, get uitslag() { return uit; }, get R() { return R; }, get getikt() { return tikte; } };
}
