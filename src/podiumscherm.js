// Het podium (stap 7, 23 dec 2026): de uitslag van de piste van gisteren (dagstand.js) en van de weekcompetitie (competitie.js).
// Drie blokken komen uit de sneeuw, eerst drie, dan twee, dan een, en op elk blok landt een slee. Sta je er zelf op, dan is dat jouw eigen sleeër. Daarna zie je je plaats,
// en de munten vliegen naar je teller. De lucht, de sneeuw en de munten komen van het dagelijkse rad (rad3d.js, zonder het rad). Alles beweegt op beeld(dt), zoals de kist.
import * as THREE from 'three';
import { t, ordSuf, big } from './i18n.js';
import { maakRad3d } from './rad3d.js';
import { modellen } from './dieren3d.js';
import { PALETTE, PARTS } from './look.js';

const TAU = Math.PI * 2, mix = (a, b, u) => a + (b - a) * u, zacht = (u) => u * u * (3 - 2 * u), uit3 = (u) => 1 - (1 - u) ** 3, veer = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
const stuit = (u) => { const n = 7.5625, d = 2.75; return u < 1 / d ? n * u * u : u < 2 / d ? n * (u -= 1.5 / d) * u + 0.75 : u < 2.5 / d ? n * (u -= 2.25 / d) * u + 0.9375 : n * (u -= 2.625 / d) * u + 0.984375; };
const esc = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const BLOK = [{ x: 0, h: 1.0, k: 0xf5a800, rand: 0xffe79c, cijfer: '#ffb200' }, { x: -0.87, h: 0.7, k: 0x1c62cc, rand: 0xdfe9f7, cijfer: '#8fa3bd' }, { x: 0.87, h: 0.46, k: 0xcc1f16, rand: 0xffc98f, cijfer: '#c9742f' }];
const SLEE = ['vorm0', 'bad', 'haai', 'banaan', 'vorm0', 'bed', 'eend', 'pizza', 'vorm0', 'raket', 'piraat', 'doos'];   // op welke slee iemand anders zit: hoort bij zijn toestel, dus altijd dezelfde
const vinger = (s) => { let a = 0x811c9dc5; for (let i = 0; i < s.length; i++) a = Math.imul(a ^ s.charCodeAt(i), 0x01000193); return a >>> 0; };
export function uiterlijk(dev) { let h = vinger('kleur:' + dev); const l = {}; for (const k of PARTS) { l[k] = PALETTE[k][h % PALETTE[k].length]; h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0; } return { look: l, vorm: SLEE[h % SLEE.length] }; }

// h: { $, stage, snd, hap, munt (svg), pano, renderer(), munten(), verdien(n), kop() -> je eigen hoofd, ikzelf(houding), figuur(look, vorm, houding) -> THREE.Group of null, open(aan) }
export function createPodium(h) {
  const { $, stage } = h, el = $('podScr'), kop = $('poKop'), lint = $('poLint'), knop = $('poKnop'), ikEl = $('poIk'), namen = $('poNamen'), lucht = $('poVlieg'), snd = (n) => h.snd.ev(n), tril = (k) => h.hap.ask(k);
  let R = null, P = null, U = null, fase = '', acts = [], ft = 0, toon = 0, snel = 1, cx = 0, cy = 0, r = 100, W = 1, H = 1;
  $('poMunt').querySelector('.coin').outerHTML = h.munt;

  const tween = (d, f, na, wacht = 0) => { acts.push({ t: -wacht, d, f, na }); }, straks = (w, na) => tween(0, null, na, w);
  function stap(dt) { const l = acts; acts = []; for (const a of l) { a.t += dt; if (a.t < 0) { acts.push(a); continue; } const u = a.d ? Math.min(1, a.t / a.d) : 1; if (a.f) a.f(u); if (u < 1) acts.push(a); else if (a.na) a.na(); } }
  const zegKop = (tx, kl = '') => { kop.innerHTML = tx; const n = kop.textContent.length; kop.className = (n > 15 ? 'kl2 ' : n > 9 ? 'kl1 ' : '') + kl; kop.style.animation = 'none'; kop.getBoundingClientRect(); kop.style.animation = ''; };
  const zetKnop = (tx, kl = '') => { knop.textContent = tx || '\u00a0'; knop.className = 'groot ' + kl + (tx ? '' : ' weg'); };
  const zetFase = (f) => { fase = f; ft = 0; el.dataset.f = f; }, telToon = () => { $('poMunt').querySelector('b').textContent = Math.round(toon); };

  // ---------- het podium: drie blokken met een kussen sneeuw erop en een medaille met het cijfer ervoor ----------
  function bouwPodium() {
    const M = modellen(THREE), rig = new THREE.Group(), eigen = [], houd = (x) => { eigen.push(x); return x; }, sneeuw = houd(new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.85, envMapIntensity: 0.6 })), glans = houd(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0, envMapIntensity: 0.45 }));
    const rond = (w, hg, d, k) => { const s = new THREE.Shape(), a = w / 2; s.moveTo(-a + k, 0); s.lineTo(a - k, 0); s.quadraticCurveTo(a, 0, a, k); s.lineTo(a, hg - k); s.quadraticCurveTo(a, hg, a - k, hg); s.lineTo(-a + k, hg); s.quadraticCurveTo(-a, hg, -a, hg - k); s.lineTo(-a, k); s.quadraticCurveTo(-a, 0, -a + k, 0); const g = new THREE.ExtrudeGeometry(s, { depth: d - 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, -(d - 0.06) / 2); return g; };
    const cijfer = (n, kl) => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.font = '900 214px ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", Nunito, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 34; x.strokeStyle = '#16202e'; x.strokeText(n, 128, 136); x.fillStyle = kl; x.fillText(n, 128, 136); const tx = houd(new THREE.CanvasTexture(c)); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return houd(new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false })); };
    const blok = BLOK.map((b, i) => {
      const g = new THREE.Group(), voeg = (geo, m, y = 0, z = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(0, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
      const schijf = (s, d, z) => { const c = new THREE.CylinderGeometry(s, s, d, 40); c.rotateX(Math.PI / 2); c.translate(0, 0, z); return c; };
      voeg(M.lijm([[rond(0.8, b.h, 0.72, 0.05), b.k], ...[-1, 1].flatMap((s) => [[M.zet(new THREE.BoxGeometry(0.05, b.h - 0.02, 0.03), s * 0.33, b.h / 2, 0.365), b.rand]])]), glans); voeg(rond(0.88, 0.1, 0.8, 0.045), sneeuw, b.h - 0.03);
      const y = Math.max(0.23, b.h * 0.5); voeg(M.lijm([[schijf(0.2, 0.05, 0.38), b.rand], [schijf(0.165, 0.06, 0.385), 0xffffff]]), glans, y); const n = voeg(new THREE.PlaneGeometry(0.34, 0.34), cijfer(String(i + 1), b.cijfer), y, 0.425); n.castShadow = false;
      g.position.set(b.x, -b.h - 0.6, 0); rig.add(g); return { g, b, y: -b.h - 0.6, fig: null, hop: 0, hopV: 0, juich: false };
    });
    const kr = new THREE.Group(), tand = []; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, q = new THREE.ConeGeometry(0.052, 0.15, 4); q.translate(Math.sin(a) * 0.13, 0.12, Math.cos(a) * 0.13); tand.push([q, 0xffc21f], [M.bol(0.026, Math.sin(a) * 0.13, 0.2, Math.cos(a) * 0.13, 1, 1, 1, 8), i % 2 ? 0xff3f6e : 0x35c6ff]); }
    const band = new THREE.CylinderGeometry(0.15, 0.14, 0.085, 28, 1, true), bandM = houd(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.6, envMapIntensity: 1.4, emissive: 0x5a3200, emissiveIntensity: 0.6, side: THREE.DoubleSide })); const k = new THREE.Mesh(M.lijm([[band, 0xffb91c], ...tand]), bandM); k.castShadow = true; kr.add(k); kr.visible = false; rig.add(kr);
    R.scene.add(rig); return { rig, blok, kr, krY: 0, figs: [], weg() { for (const f of this.figs) f.parent && f.parent.remove(f); for (const x of eigen) x.dispose(); } };
  }
  // een slee op een blok: eerst zittend (hij valt erop), daarna met de armen in de lucht. De vormen zijn die van het spel zelf: ze gaan van het podium af voor het wordt weggegooid
  function zetFiguur(i, wie) {
    const maak = (s) => { if (wie.ik) return h.ikzelf(s); const u = uiterlijk(wie.dev || wie.naam); return h.figuur(u.look, u.vorm, s); }, q = P.blok[i], o = new THREE.Group(), zit = maak('S'), juich = maak('H') || zit; if (!zit) return;
    for (const f of new Set([zit, juich])) { f.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); o.add(f); P.figs.push(f); } if (juich !== zit) juich.visible = false;
    o.scale.setScalar(0.53); o.rotation.y = Math.PI + [0, -0.3, 0.3][i]; o.position.y = 9; q.g.add(o); q.fig = { o, zit, juich, y: 9, a: o.rotation.y };
  }
  // waar het podium staat: rechtop midden in beeld, liggend links met de letters rechts
  function maat() {
    if (!R) return; W = stage.clientWidth; H = stage.clientHeight; const s = stage.getBoundingClientRect(), a = $('poTop').getBoundingClientRect(), b = ikEl.getBoundingClientRect(), st = stage.classList.contains('staand');
    if (st) { const top = a.bottom - s.top, vrij = b.top - s.top - top; r = Math.min(W * 0.36, vrij / 2.72); cx = W / 2; cy = top + vrij * 0.5 - r * 0.46; } else { r = Math.min(H * 0.335, W * 0.18); cx = W * 0.29; cy = H * 0.5 - r * 0.42; }
    R.kader(cx, cy, r, W, H, !st); R.camera(); zetNamen();
  }
  function zetNamen() { for (const e of namen.children) { const i = +e.dataset.i, [x, y] = R.punt(BLOK[i].x * 1.04, R.GROND - 0.02, 0.62); e.style.left = x.toFixed(1) + 'px'; e.style.top = y.toFixed(1) + 'px'; e.style.width = (r * 0.84).toFixed(1) + 'px'; } }

  // ---------- tonen: u = { lint, kop, look, rijen: [{ dev, naam, ik, sub }], r (0 = we weten het niet: voorbij plaats vijftig op een oude server), n, meer (er zijn er misschien nog), munt, regel, teken (html), feest, na() } ----------
  function open(u) {
    if (fase) return; U = u; acts = []; snel = 1; toon = h.munten(); telToon(); h.verdien(u.munt);   // meteen geboekt: ook wie nu het spel sluit, heeft zijn munten
    el.classList.remove('hide'); stage.classList.add('podAan'); $('poDoek').style.opacity = 1; ikEl.innerHTML = ''; ikEl.className = ''; namen.innerHTML = lucht.innerHTML = ''; zetKnop(''); lint.textContent = u.lint; zegKop(esc(u.kop)); h.open(true); zetFase('laden');
  }
  const plaatsTxt = () => (U.r ? big(U.r) + `<sup>${ordSuf(U.r)}</sup>` : '50+') + (U.n > 1 ? ' ' + t('VAN {0}', big(U.n) + (U.meer ? '+' : '')) : '');
  function bouw() {
    R = maakRad3d(h.renderer(), { pano: h.pano, leeg: true }); R.zet(U.look || (U.r === 1 ? 'goud' : 'kermis')); P = bouwPodium(); maat(); R.beeld(0.001); R.teken(); tween(0.35, (u) => { $('poDoek').style.opacity = 1 - u; });
    zetFase('op'); const l = U.rijen.slice(0, 3); let w = 0.35;
    for (let i = Math.min(2, l.length - 1); i >= 0; i--) { blokOp(i, l[i], w); w += i === 1 ? 1.15 : 0.95; }   // voor de eerste plaats net iets langer wachten
    straks(w + (l.length ? 0.35 : 0), uitslag);
  }
  function blokOp(i, wie, w) {
    const q = P.blok[i], van = q.y; zetFiguur(i, wie); const e = document.createElement('div'); e.dataset.i = i; e.className = wie.ik ? 'ik' : ''; e.innerHTML = `<b${wie.naam.length > 11 && !wie.ik ? ' class="lang"' : ''}>${wie.ik ? t('JIJ') : esc(wie.naam)}</b><small>${esc(wie.sub)}</small>`; e.style.visibility = 'hidden'; namen.appendChild(e); zetNamen();
    straks(w, () => { snd('radtik'); if (i === 0) snd('starline'); }); tween(0.38, (u) => { q.y = mix(van, 0, veer(u)); }, () => { snd('radstempel'); tril('bonk'); R.T.tril = Math.max(R.T.tril, 0.6); R.wolk(); }, w);
    if (q.fig) tween(0.5, (u) => { q.fig.y = mix(3.2, 0, stuit(u)); }, null, w + 0.3);
    straks(w + 0.3 + 0.5 / 2.75, () => { snd(i === 0 ? 'radplof' : 'goudmunt' + (6 - i * 2)); tril(i === 0 ? 'boem' : 'bonk'); }); straks(w + 0.62, () => { e.style.visibility = ''; e.classList.add('toon'); q.juich = true; q.hopV = 1.9; if (i === 0) kroon(); if (wie.ik) { snd(i === 0 ? 'radjackpot' : 'radwin'); tril('goed'); R.T.flits = 0.6; R.T.straal = 2; R.munten(50, BLOK[i].x, R.GROND + BLOK[i].h + 0.6, 0.4); R.knal(BLOK[i].x, R.GROND + BLOK[i].h + 0.4, 0.5, 0xffe27a, 2.6); } });
  }
  function kroon() { P.kr.visible = true; tween(0.55, (u) => { P.krY = mix(2.4, 0, stuit(u)); }, () => { snd('goudmunt9'); R.knal(0, R.GROND + BLOK[0].h + 0.8, 0.4, 0xfff0b8, 1.3); }); }
  // jouw plaats: het grote nieuws van dit scherm
  function uitslag() {
    zetFase('uitslag'); const top = U.r > 0 && U.r <= 3; zegKop(plaatsTxt(), top ? 'gl' : ''); snd(top ? 'radwin' : 'starline'); tril('goed'); if (top && U.r === 1) R.T.straal = 2.2;
    ikEl.innerHTML = `${U.teken ? '' : `<img src="${esc(h.kop())}" alt="">`}<span>${U.teken || ''}<b>${esc(U.regel || t('JOUW PLAATS'))}</b></span><strong>${h.munt}<u>0</u></strong>`; ikEl.className = 'toon'; const g = ikEl.querySelector('u'); let was = 0; if (U.feest) { snd('radjackpot'); R.T.flits = 0.5; R.munten(50, 0, R.GROND + 1.4, 0.6); }
    tween(0.7, (u) => { g.textContent = '+' + Math.round(U.munt * uit3(u)); const k = Math.floor(u * 8); if (k !== was) { was = k; snd('munt'); } }, () => { zetFase('pak'); zetKnop(t('PAK!'), 'puls'); }, 0.25);
  }
  function pak() {   // een zwerm munten naar je teller
    zetFase('pakken'); zetKnop(''); const s = stage.getBoundingClientRect(), c = $('poMunt').getBoundingClientRect(), naar = [c.left - s.left + c.height / 2, c.top - s.top + c.height / 2], q = ikEl.querySelector('strong').getBoundingClientRect(), van = [q.left - s.left + q.width / 2, q.top - s.top + q.height / 2], N = 12, b0 = toon; let er = 0;
    for (let i = 0; i < N; i++) { const e = document.createElement('i'); e.className = 'rC'; e.innerHTML = h.munt; lucht.appendChild(e); const a = Math.random() * TAU, w = 20 + Math.random() * r * 0.5, m = [van[0] + Math.cos(a) * w, van[1] + Math.sin(a) * w];
      e.style.opacity = 0; tween(0.65, (u) => { const x = u < 0.3 ? mix(van[0], m[0], uit3(u / 0.3)) : mix(m[0], naar[0], zacht((u - 0.3) / 0.7)), y = u < 0.3 ? mix(van[1], m[1], uit3(u / 0.3)) : mix(m[1], naar[1], ((u - 0.3) / 0.7) ** 2); e.style.opacity = 1; e.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`; }, () => { e.remove(); er++; toon = b0 + U.munt * er / N; telToon(); snd('munt'); if (er % 4 === 1) tril('tik'); if (er === N) { toon = h.munten(); telToon(); straks(0.3, sluit); } }, i * 0.04); }
  }
  function sluit() {
    if (!fase) return; const na = U && U.na; fase = ''; acts = []; U = null; if (P) { P.weg(); P = null; } if (R) { R.dispose(); R = null; } el.classList.add('hide'); stage.classList.remove('podAan'); namen.innerHTML = lucht.innerHTML = ikEl.innerHTML = ''; h.open(false); if (na) na();
  }

  function beeld(dt) {
    if (!fase) return; if (fase === 'laden') { if (++ft > 2) { ft = 0; bouw(); } return; }
    dt *= snel; ft += dt; stap(dt); if (!R || !P) return; const tt = R.T.t, gy = R.GROND + 0.02;
    P.blok.forEach((q, i) => {
      q.g.position.y = gy + q.y; if (!q.fig) return; q.hopV -= 9 * dt; q.hop = Math.max(0, q.hop + q.hopV * dt); if (q.hop === 0 && q.juich && Math.sin(tt * 1.3 + i * 2.1) > 0.55) q.hopV = 1.1 + (i === 0 ? 0.35 : 0);
      q.fig.zit.visible = !q.juich || q.fig.zit === q.fig.juich; if (q.fig.juich !== q.fig.zit) q.fig.juich.visible = q.juich; q.fig.o.position.y = q.b.h + 0.06 + q.fig.y + q.hop; q.fig.o.rotation.y = q.fig.a + (q.juich ? Math.sin(tt * 2.2 + i * 2) * 0.12 : 0);
    });
    if (P.kr.visible) { const q = P.blok[0]; P.kr.position.set(0, gy + q.y + q.b.h + 0.71 + P.krY + q.hop, -0.02); P.kr.rotation.y = tt * 1.1; }
    R.T.straal += (1 - R.T.straal) * Math.min(1, dt * 0.6); R.beeld(dt); R.teken();
  }
  knop.addEventListener('click', () => { if (fase === 'pak') { snel = 1; pak(); } });
  el.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; if (fase === 'pak') { snel = 1; pak(); } else snel = 3.5; });   // tikken = sneller
  $('poX').addEventListener('click', () => { snd('tik'); sluit(); });
  return { open, sluit, beeld, maat, get aan() { return !!fase; }, get fase() { return fase; } };
}
