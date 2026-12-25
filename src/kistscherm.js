// Het scherm waarop een kist opengaat: die van je ploeg (samen-doel, samen.js), en die op het pad met sterren (padhud.js: geen leden, wel een eigen roep). De kist valt in de sneeuw, iedereen die meehielp gooit zijn deel erin, jij opent ze, en de munten
// vliegen eruit. Bij de derde kist klimt er de eerste keer ook een slee uit die je alleen samen kan winnen.
// De lucht, de sneeuw en de munten komen van het dagelijkse rad (rad3d.js, zonder het rad). Alles beweegt op beeld(dt): main.js roept dat bij elk beeld op, een test kan de tijd zelf zetten.
import * as THREE from 'three';
import { t } from './i18n.js';
import { maakRad3d } from './rad3d.js';
import { modellen } from './dieren3d.js';
import { kistModel, RAND } from './kistmodel.js';

const TAU = Math.PI * 2, klem = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, zacht = (u) => u * u * (3 - 2 * u), uit3 = (u) => 1 - (1 - u) ** 3, veer = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
const stuit = (u) => { const n = 7.5625, d = 2.75; return u < 1 / d ? n * u * u : u < 2 / d ? n * (u -= 1.5 / d) * u + 0.75 : u < 2.5 / d ? n * (u -= 2.25 / d) * u + 0.9375 : n * (u -= 2.625 / d) * u + 0.984375; };
const LUCHT = ['hout', 'ijs', 'goud'], MAAT = 1.02, esc = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');

// h: { $, stage, snd, hap, munt (svg), pano, renderer(), munten(), verdien(n), slee(id of true) -> { naam, beeld, id } | null, rijErmee(id), basis, open(aan) }
export function createKist(h) {
  const { $, stage } = h, el = $('kistScr'), kop = $('kiKop'), knop = $('kiKnop'), uitEl = $('kiUit'), lucht = $('kiVlieg'), snd = (n) => h.snd.ev(n), tril = (k) => h.hap.ask(k);
  let R = null, K = null, U = null, fase = '', acts = [], ft = 0, toon = 0, cx = 0, cy = 0, r = 100, W = 1, H = 1, hoek = 0, hop = 0, hopV = 0, schud = 0, klaarMet = null;
  $('kiMunt').querySelector('.coin').outerHTML = h.munt;

  const tween = (d, f, na, wacht = 0) => { acts.push({ t: -wacht, d, f, na }); }, straks = (w, na) => tween(0, null, na, w);
  function stap(dt) { const l = acts; acts = []; for (const a of l) { a.t += dt; if (a.t < 0) { acts.push(a); continue; } const u = a.d ? Math.min(1, a.t / a.d) : 1; if (a.f) a.f(u); if (u < 1) acts.push(a); else if (a.na) a.na(); } }
  const zegKop = (tx, kl = '') => { kop.textContent = tx; kop.className = (tx.length > 15 ? 'kl2 ' : tx.length > 9 ? 'kl1 ' : '') + kl; kop.style.animation = 'none'; kop.getBoundingClientRect(); kop.style.animation = ''; };
  const zetKnop = (tx, kl = '') => { knop.textContent = tx || '\u00a0'; knop.className = 'groot ' + kl + (tx ? '' : ' weg'); };
  const zetFase = (f) => { fase = f; ft = 0; el.dataset.f = f; }, telToon = () => { $('kiMunt').querySelector('b').textContent = Math.round(toon); };

  // de kist zelf: een bak, een deksel dat rond zijn scharnier draait, de schat erin en een straal licht die eruit komt
  function bouwKist(soort) {
    const M = modellen(THREE), D = kistModel(THREE, M), verf = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, envMapIntensity: 0.6 }), metaal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: soort === 1 ? 0.55 : 0.8, envMapIntensity: 1.35 }), goud = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.26, metalness: 0.75, envMapIntensity: 1.4, emissive: 0x6a3a00, emissiveIntensity: 0.5 }), steen = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12, metalness: 0.1, envMapIntensity: 1.6, flatShading: true });
    const g = new THREE.Group(), b = D.bak(soort), d = D.deksel(soort), s = D.schat(soort), op = new THREE.Group(), schat = new THREE.Group(), zet = (l, m, o) => { const x = new THREE.Mesh(M.lijm(l), m); x.castShadow = x.receiveShadow = true; o.add(x); };
    zet(b.hout, verf, g); zet(b.metaal, metaal, g); zet(d.hout, verf, op); zet(d.metaal, metaal, op); zet(s.goud, goud, schat); zet(s.steen, steen, schat); op.position.set(...RAND); schat.position.y = -0.42; schat.visible = false; g.add(op, schat);
    const straalM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 }, uT: { value: 0 } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; uniform float uK, uT; void main() { float a = pow(1. - v.y, 1.6) * (.62 + .38 * sin(v.x * 50. + uT * 1.7) * sin(v.x * 31. - uT)); gl_FragColor = vec4(vec3(1., .86, .42), a * uK * .55);\n#include <colorspace_fragment>\n}' });
    const straal = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 0.5, 2.6, 40, 1, true).translate(0, 1.3, 0), straalM); straal.position.set(0, 0.7, 0); straal.scale.z = 0.7; straal.visible = false; g.add(straal);
    const rig = new THREE.Group(); rig.add(g); g.rotation.y = -0.32; R.scene.add(rig); return { rig, g, op, schat, straal, straalM, open: 0 };
  }
  // waar de kist staat: midden in beeld; liggend links, met de letters en de knop rechts
  function maat() {
    if (!R) return; W = stage.clientWidth; H = stage.clientHeight; const s = stage.getBoundingClientRect(), a = $('kiTop').getBoundingClientRect(), b = $('kiOnder').getBoundingClientRect(), st = stage.classList.contains('staand');
    if (st) { const top = a.bottom - s.top, vrij = b.top - s.top - top; r = Math.min(W * 0.36, vrij / 3.1); cx = W / 2; cy = top + vrij * 0.46; } else { r = Math.min(H * 0.3, W * 0.2); cx = W * 0.3; cy = H * 0.5; }
    R.kader(cx, cy, r, W, H, !st); R.camera(); const st2 = uitEl.style; if (st) { st2.left = '50%'; st2.top = cy + r * 1.42 + 'px'; } else { st2.left = (a.left + a.right) / 2 - s.left + 'px'; st2.top = H * 0.36 + 'px'; }
  }

  // ---------- openen: u = { naam (van de ploeg), kist (1 tot 3), munt, slee, leden: [{ naam, n, ik }], roep } ----------
  function open(u) {
    if (fase) return; U = u; acts = []; hoek = hop = hopV = schud = 0; toon = h.munten(); telToon(); klaarMet = null;
    // meteen geboekt: ook wie nu het spel sluit, heeft zijn munten en zijn slee. Op het scherm komen ze straks
    h.verdien(u.munt); U.prijs = u.slee ? h.slee(u.slee) : null;
    el.classList.remove('hide'); stage.classList.add('kistAan'); $('kiDoek').style.opacity = 1; uitEl.innerHTML = lucht.innerHTML = ''; zetKnop(''); zegKop(u.naam); h.open(true); zetFase('laden');
  }
  function bouw() {   // één beeld later: eerst staat het doek er, dan pas het zware werk
    R = maakRad3d(h.renderer(), { pano: h.pano, leeg: true }); R.zet(LUCHT[U.kist - 1]); K = bouwKist(U.kist); maat(); K.rig.position.y = 4.5; R.beeld(0.001); R.teken(); tween(0.35, (u) => { $('kiDoek').style.opacity = 1 - u; });
    zetFase('in'); tween(0.62, (u) => { K.val = 4.5 * (1 - stuit(u)); }, () => straks(0.25, erin), 0.12); straks(0.12 + 0.62 / 2.75, () => { snd('radplof'); tril('boem'); R.T.tril = 1; R.wolk(); });
  }
  // iedereen die meehielp, gooit zijn deel in de kist
  function erin() {
    zetFase('erin'); const l = U.leden.filter((x) => x.n > 0).slice(0, 6), stapT = l.length > 4 ? 0.34 : 0.46; hoek = 0;
    tween(0.25, (u) => { K.open = 0.38 * zacht(u); });
    l.forEach((x, i) => {
      const e = document.createElement('b'); e.className = 'kiN' + (x.ik ? ' ik' : ''); e.innerHTML = `${x.ik ? t('JIJ') : esc(x.naam)}<i>${x.n}</i>`; lucht.appendChild(e); const kant = i % 2 ? 1 : -1, van = [cx + kant * Math.min(W * 0.62, r * 2.6), cy - r * (0.9 + (i % 3) * 0.22)]; e.style.opacity = 0;
      tween(0.62, (u) => { const z = zacht(u), [kx, ky] = R.punt(0, R.GROND + 0.95 * MAAT, 0.1); e.style.opacity = Math.min(1, u * 5); e.style.transform = `translate(${mix(van[0], kx, z).toFixed(1)}px, ${(mix(van[1], ky, u * u) - Math.sin(u * Math.PI) * r * 0.55).toFixed(1)}px) translate(-50%, -50%) scale(${(u < 0.72 ? 1.15 : mix(1.15, 0.15, (u - 0.72) / 0.28)).toFixed(3)}) rotate(${(kant * -14 * (1 - u)).toFixed(1)}deg)`; }, () => { e.remove(); hopV = 2.3; snd('goudmunt' + Math.min(9, i * 2)); tril('bonk'); R.knal(0, R.GROND + 0.95, 0.7, 0xffe27a, 1.1); }, 0.1 + i * stapT);
    });
    straks(0.1 + (l.length - 1) * stapT + 0.95, () => { tween(0.16, (u) => { K.open = 0.38 * (1 - u); }, () => { snd('radstempel'); tril('bonk'); hopV = 1.2; zegKop(U.roep || t('SAMEN GELUKT!'), 'gl'); zetKnop(t('OPEN!'), 'puls'); zetFase('klaar'); }); });
  }
  function maakOpen() {
    if (fase !== 'klaar') return; zetFase('open'); zetKnop(''); snd('radtrek');
    tween(0.85, (u) => { schud = u; }, () => {
      schud = 0; K.schat.visible = true; K.straal.visible = true; snd(U.kist === 3 ? 'radjackpot' : 'radwin'); tril('goed'); R.T.flits = 0.8; R.T.tril = 1.4; R.T.straal = 2; hopV = 2.2;
      tween(0.42, (u) => { K.open = veer(u) * 1.95; K.schat.position.y = mix(-0.42, 0, uit3(u)); }); R.knal(0, R.GROND + 1.1, 0.8, 0xffe27a, 3.2);
      for (const [w, n] of [[0.08, 60], [0.75, 40], [1.3, 40]]) straks(w, () => { R.munten(n, 0, R.GROND + 1.0, 0.25); snd('radmunten'); });
      zegKop(U.naam); uitEl.innerHTML = `<div class="kiM">${h.munt}<b>0</b></div>`; uitEl.classList.add('toon'); const b = uitEl.querySelector('b'); let was = 0;
      tween(1.0, (u) => { b.textContent = Math.round(U.munt * uit3(u)); const k = Math.floor(u * 10); if (k !== was) { was = k; snd('munt'); } }, () => { if (U.prijs) straks(0.35, slee); else pakKnop(); }, 0.35);
    });
  }
  // de derde kist, de eerste keer: de schatkist-slee stijgt eruit op
  function slee() {
    const im = document.createElement('img'); im.src = U.prijs.beeld; im.className = 'kiS'; im.alt = ''; lucht.appendChild(im); snd('radscheur'); const [kx, ky] = R.punt(0, R.GROND + 0.9, 0), st = stage.classList.contains('staand'), g = st ? r * 2.1 : r * 1.9, naar = [cx, cy - r * (st ? 0.62 : 0.3)]; im.style.width = im.style.height = g + 'px';
    tween(0.75, (u) => { const z = uit3(u); im.style.transform = `translate(${mix(kx, naar[0], z).toFixed(1)}px, ${mix(ky, naar[1], z).toFixed(1)}px) translate(-50%, -50%) scale(${veer(u).toFixed(3)}) rotate(${((1 - z) * -40).toFixed(1)}deg)`; }, () => { snd('toet:' + U.prijs.id); tril('goed'); R.knal(0, 0, 1.2, 0xffffff, 2.6); zegKop(t('NIEUWE SLEE!'), 'gl'); uitEl.insertAdjacentHTML('beforeend', `<em>${U.prijs.naam}</em>`); zetFase('slee'); zetKnop(t('RIJ ERMEE!'), 'puls'); klaarMet = () => { h.rijErmee(U.prijs.id); im.remove(); pak(); }; });
  }
  function pakKnop() { zetFase('pak'); zetKnop(t('PAK!'), 'puls'); klaarMet = pak; }
  function pak() {   // een zwerm munten naar je teller
    zetFase('pakken'); zetKnop(''); const s = stage.getBoundingClientRect(), c = $('kiMunt').getBoundingClientRect(), naar = [c.left - s.left + c.height / 2, c.top - s.top + c.height / 2], q = uitEl.getBoundingClientRect(), van = [q.left - s.left + q.width / 2, q.top - s.top + q.height / 2], N = 14, b0 = toon; let er = 0; uitEl.innerHTML = '';
    for (let i = 0; i < N; i++) { const e = document.createElement('i'); e.className = 'rC'; e.innerHTML = h.munt; lucht.appendChild(e); const a = Math.random() * TAU, w = 20 + Math.random() * r * 0.6, m = [van[0] + Math.cos(a) * w, van[1] + Math.sin(a) * w];
      e.style.opacity = 0; tween(0.7, (u) => { const x = u < 0.3 ? mix(van[0], m[0], uit3(u / 0.3)) : mix(m[0], naar[0], zacht((u - 0.3) / 0.7)), y = u < 0.3 ? mix(van[1], m[1], uit3(u / 0.3)) : mix(m[1], naar[1], ((u - 0.3) / 0.7) ** 2); e.style.opacity = 1; e.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`; }, () => { e.remove(); er++; toon = b0 + U.munt * er / N; telToon(); snd('munt'); if (er % 4 === 1) tril('tik'); if (er === N) { toon = h.munten(); telToon(); straks(0.35, sluit); } }, i * 0.045); }
  }
  function sluit() {
    if (!fase) return; fase = ''; acts = []; if (K) { K.rig.traverse((o) => { if (o.material) o.material.dispose(); }); K = null; } if (R) { R.dispose(); R = null; } el.classList.add('hide'); stage.classList.remove('kistAan'); uitEl.innerHTML = lucht.innerHTML = ''; uitEl.classList.remove('toon'); h.open(false);
  }

  function beeld(dt) {
    if (!fase) return; if (fase === 'laden') { if (++ft > 2) { ft = 0; bouw(); } return; }
    ft += dt; stap(dt); if (!R || !K) return; const tt = R.T.t;
    hopV -= 13 * dt; hop = Math.max(0, hop + hopV * dt); if (hop === 0 && hopV < 0) hopV = hopV < -1.2 ? -hopV * 0.3 : 0;
    const tr = fase === 'klaar' ? Math.max(0, Math.sin(ft * 2.1)) ** 8 * 0.5 : schud, wieg = Math.sin(tt * 46) * tr;
    K.rig.position.set(wieg * 0.03, R.GROND + 0.05 + (K.val || 0) + hop * 0.5, 0); K.rig.rotation.set(0, 0, wieg * 0.055); const pl = klem(1 - hopV * 0.05, 0.86, 1.12); K.rig.scale.set(MAAT * (2 - pl), MAAT * pl, MAAT); K.g.rotation.y = -0.32 + Math.sin(tt * 0.6) * 0.12;
    K.op.rotation.x = -(K.open + (fase === 'klaar' ? tr * 0.06 * (1 + Math.sin(tt * 40)) : schud * 0.1 * (1 + Math.sin(tt * 52)))); K.straalM.uniforms.uT.value = tt; const doel = K.straal.visible ? 1 : 0; K.straalM.uniforms.uK.value += (doel - K.straalM.uniforms.uK.value) * Math.min(1, dt * 5);
    R.T.straal += (1 - R.T.straal) * Math.min(1, dt * 0.6); R.beeld(dt); R.teken();
  }
  knop.addEventListener('click', () => { if (fase === 'klaar') maakOpen(); else if (klaarMet) { const f = klaarMet; klaarMet = null; f(); } });
  el.addEventListener('pointerdown', (e) => { if (fase === 'klaar' && !e.target.closest('button')) maakOpen(); });
  $('kiX').addEventListener('click', () => { snd('tik'); sluit(); });
  return { open, sluit, beeld, maat, get aan() { return !!fase; }, get fase() { return fase; }, knop: () => knop.click() };
}
