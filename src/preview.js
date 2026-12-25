// Draaiend 3D-voorbeeld van je sleeër in de karaktermaker (eigen kleine renderer, los van het spel).
// Sinds 16 dec: het nieuwe mannetje (kid2) op de slee, in het warme avondlicht van het welkomscherm.
// Sinds 23 dec: tricks (de slee springt en draait) en sporen (de vormpjes stromen achter hem aan), zie kristal.js.
// Sinds 17 dec: met de onderdelen uit de winkel (gear3d.js). setGear toont wat je draagt of wat je in de winkel aantikt, focus zoomt in op slee, boots of hoofd.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { uitpak } from './uitpak.js';
import { lookMaterial2, sledMaterial, lookKey, DEFAULT } from './look.js';
import { bakeAll, hatless, REF } from './kid2.js';
import { prepareGear, gearMat, bootsGeo, GEAR_FILE, NO_GEAR, SLED_KEEP, cleanGear, gearTint, wearsHelmet, KERST_FILE, KERST_PARTS, KERST_TIME, kerstMat, kerstLook, wearsSanta } from './gear3d.js';
import { sleeen } from './sleeen3d.js';
import { TRUCS } from './trucs.js';
import { trucBeeld } from './truc3d.js';
import { vlokVorm } from './vlokken.js';
export function createPreview(canvas) {
  const base = location.pathname.includes('/grijs/') ? '../assets/' : 'assets/';
  let r = null, kid = null, kidBase = null, mask = null, sled = [], raf = 0, look = DEFAULT, gear = NO_GEAR, ang = Math.PI * 1.15, drag = null, last = 0, R = 2;
  let G = null, K = null, kmat = null, B = null, bare = null, parts = [], foc = 'alles';
  const center = new THREE.Vector3(), cNow = new THREE.Vector3(), cache = new Map(), gekGeo = new Map(), gekMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.05, 20), root = new THREE.Group(); scene.add(root);
  // root > hop (de sprong en de trick) > slee en kind: zo doet een trick hier precies hetzelfde als in de race (truc3d.js)
  const hop = new THREE.Group(), sledG = new THREE.Group(), figG = new THREE.Group(), TB = trucBeeld(THREE), po = { root: hop, sled: sledG, fig: figG, seat: null }; hop.rotation.order = 'YXZ'; hop.add(sledG, figG); root.add(hop);
  let truc = '', tt = 0, pz = 'S', kaal = {}, spoorV = null;
  let rNow = 2, gekS = null, blij = 0;
  const gek = (id) => { if (!id || id === 'vorm0') return null; if (!gekS) gekS = sleeen(THREE); if (!gekS[id]) return null; let g = gekGeo.get(id); if (!g) { g = gekS[id](); gekGeo.set(id, g); } return g; };   // de gekke sleeën (sleeen3d.js)
  scene.add(new THREE.HemisphereLight(0xb9c8ff, 0xf3d9d0, 1.7));
  const sun = new THREE.DirectionalLight(0xffc48a, 3.4); sun.position.set(-3, 2.2, -2.5); scene.add(sun);      // lage warme zon van voren-links
  const rim = new THREE.DirectionalLight(0xa9b8ff, 1.3); rim.position.set(3, 3, 3.5); scene.add(rim);           // koel tegenlicht
  const loader = new GLTFLoader(), haal = (f) => loader.loadAsync(base + f).then(uitpak);
  const ready = Promise.all([haal('kid2_hi.glb'), haal('slee.glb'), new THREE.TextureLoader().loadAsync(base + 'kid2_mask.png'), haal(GEAR_FILE).catch(() => null), haal(KERST_FILE).catch(() => null)]).then(([k, s, m, og, kg]) => {
    m.flipY = false; m.magFilter = m.minFilter = THREE.NearestFilter; m.generateMipmaps = false; m.colorSpace = THREE.NoColorSpace; m.needsUpdate = true; mask = m;
    s.scene.traverse((o) => { if (o.isMesh) sled.push([o, o.material]); });
    B = bakeAll(k); kidBase = B.mat; kid = new THREE.Mesh(B.geo.S, kidBase); po.seat = B.seat; sledG.add(s.scene); figG.add(kid);
    if (og) {
      try {
        G = prepareGear(og, 4);
        const c = document.createElement('canvas'); c.width = m.image.width; c.height = m.image.height; const x = c.getContext('2d'); x.drawImage(m.image, 0, 0);
        const ix = hatless(B.rest, { data: x.getImageData(0, 0, c.width, c.height).data, size: c.width });
        for (const k in B.geo) { const q = new THREE.BufferGeometry(); for (const a of ['position', 'normal', 'uv']) q.setAttribute(a, B.geo[k].attributes[a]); q.setIndex(ix); kaal[k] = q; } bare = kaal.S;
      } catch (e) { G = null; }
      if (kg && G) try { K = prepareGear(kg, 4); kmat = kerstMat(K.mat); kmat.userData.wind.value = 0.1; } catch (e) { K = null; }
    }
    sledG.position.y = figG.position.y = 0.06; const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3()); box.getCenter(center); center.y += size.y * 0.04; R = size.length() * 1.3; cNow.copy(center); rNow = R; B.voet = box.min.y;
    apply();
  }).catch(() => { /* geen model: dan geen voorbeeld */ });
  const metVorm = () => foc === 'alles' || foc === 'vorm' || foc === 'truc' || foc === 'spoor';   // bij de boots, de muts of de slee zelf zou een gekke slee alleen maar in de weg zitten
  function apply() {
    if (!kid) return;
    const g = G ? gear : NO_GEAR, santa = wearsSanta(g) && !!K && !!bare, lk = santa ? kerstLook(look) : look;
    const k = lookKey(lk); let m = cache.get(k); if (!m) { m = lookMaterial2(kidBase, lk, mask, REF); cache.set(k, m); } kid.material = m;
    const vorm = metVorm() ? gek(gear.vorm) : null;
    for (const [o, b] of sled) { o.visible = !vorm && SLED_KEEP[g.slee].test(b.name); o.material = look.slee === DEFAULT.slee || !/wood/i.test(b.name) ? b : sledMaterial(b, look.slee, /dark/i.test(b.name)); }
    for (const p of parts) p.parent.remove(p); parts = [];
    kid.geometry = (wearsHelmet(g) || santa) && bare ? kaal[pz] : B.geo[pz]; const bot = B.bones[pz];
    const add = (mesh, parent) => { parent.add(mesh); parts.push(mesh); };
    if (vorm) add(new THREE.Mesh(vorm, gekMat), sledG);
    if (!G) return;
    if (!vorm && g.slee !== 'slee0' && G.geo[g.slee]) add(new THREE.Mesh(G.geo[g.slee], gearMat(G.mat, gearTint(g.slee, look))), sledG);
    if (g.hoofd !== 'hoofd0' && G.geo[g.hoofd]) { const h = new THREE.Mesh(G.geo[g.hoofd], gearMat(G.mat, gearTint(g.hoofd, look))); h.matrixAutoUpdate = false; h.matrix.copy(bot.Head); add(h, kid); }
    if (g.boots !== 'boot0') { const bg = bootsGeo(G, g.boots, pz, bot); if (bg) add(new THREE.Mesh(bg, gearMat(G.mat, '#ffffff')), kid); }
    if (santa) for (const name in KERST_PARTS) { const b = bot[KERST_PARTS[name]]; if (!b || !K.geo[name] || (wearsHelmet(g) && name === 'kmuts')) continue; const x = new THREE.Mesh(K.geo[name], kmat); x.matrixAutoUpdate = false; x.matrix.copy(b); add(x, kid); }
  }
  function mk() { if (!r) { r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.outputColorSpace = THREE.SRGBColorSpace; } }
  // waar de camera naar kijkt: alles, of dichter op het hoofd of op de voeten (winkel)
  const FOC = { alles: [0, 0, 0, 1], slee: [0, -0.12, -0.05, 1], vorm: [0, -0.1, 0, 1.4], hoofd: [0, 0.42, 0.14, 0.62], boots: [0, -0.1, -0.5, 0.62], pak: [0, 0.2, 0.05, 0.85], truc: [0, 0.34, 0, 1.42], spoor: [0, -0.05, 0.55, 1.3] };
  // ---- tricks: om de anderhalve seconde een sprong met de trick erin
  const SPRONG = 0.6, houding = (k) => { k = B.geo[k] ? k : 'S'; if (k !== pz) { pz = k; apply(); } };
  function stand(u, y, neus) {   // u = hoever de trick is; y = hoe hoog; neus = de slee kijkt omhoog bij het vertrek en omlaag bij de landing
    hop.position.set(0, y, 0); hop.rotation.set(neus, 0, 0); TB.vul(truc, u); TB.root(po); TB.delen(po); houding(TB.T.pose || 'S');
  }
  function rust() { hop.position.set(0, 0, 0); hop.rotation.set(0, 0, 0); TB.recht(po); figG.position.set(0, 0.06, 0); figG.rotation.set(0, 0, 0); if (B) houding('S'); }
  function trucTik(dt) {
    const D = TRUCS[truc].duur, vl = D + 0.14; tt = (tt + dt) % (vl + 0.75); const q = (tt - 0.45) / vl; if (q <= 0 || q >= 1) { rust(); if (q > 1 && q < 1.2) hop.position.y = -0.035 * Math.sin((q - 1) / 0.2 * Math.PI); return; }
    stand((q * vl - 0.06) / D, 4 * SPRONG * q * (1 - q), 0.3 * (0.5 - q));
  }
  // ---- sporen: de slee staat stil, dus stroomt alles van hem weg
  const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), R4 = new THREE.Quaternion(), ZA = new THREE.Vector3(0, 0, 1), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), KL = new THREE.Color(), lijn = new THREE.BoxGeometry(0.05, 0.02, 0.2), lijnMat = new THREE.MeshBasicMaterial(), vormMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  function spoorZet(s) {
    if (spoorV) { for (const m of spoorV.m) scene.remove(m); if (spoorV.m[1]) spoorV.m[1].geometry.dispose(); spoorV = null; } if (!s) return;
    const a = new THREE.InstancedMesh(lijn, lijnMat, 24), b = s.vorm ? new THREE.InstancedMesh(vlokVorm(THREE, s.vorm, 0.14, 0.02), vormMat, 14) : null; for (let i = 0; i < 24; i++) a.setColorAt(i, KL.setHex(s.kl[(i >> 1) % s.kl.length]));
    spoorV = { m: b ? [a, b] : [a], t: 0 }; for (const m of spoorV.m) { m.frustumCulled = false; scene.add(m); }
  }
  function spoorTik(dt) {
    const [a, b] = spoorV.m, t = spoorV.t += dt, vast = (x) => x - Math.floor(x), y0 = -0.02 + B.voet;
    for (let i = 0; i < 24; i++) { const u = vast((i >> 1) / 12 + t * 0.7); a.setMatrixAt(i, M4.compose(P3.set(i % 2 ? 0.21 : -0.21, y0, 0.45 + u * 2.5), Q4.identity(), S3.setScalar(1 - u * 0.75))); } a.instanceMatrix.needsUpdate = true;
    if (b) { for (let i = 0; i < 14; i++) { const u = vast(i / 14 + t * 0.55), k = i % 2 ? 1 : -1, j = (i * 0.618) % 1; Q4.copy(cam.quaternion).multiply(R4.setFromAxisAngle(ZA, Math.sin(i * 2.3) * 0.5 + (j - 0.5) * u * 3)); b.setMatrixAt(i, M4.compose(P3.set(k * (0.2 + u * (0.35 + j * 0.4)), y0 + 0.16 + Math.sin(u * 2.6) * (0.25 + j * 0.3), 0.4 + u * 2.3), Q4, S3.setScalar(Math.min(1, u * 8) * (u > 0.75 ? (1 - u) * 4 : 1) * (0.8 + j * 0.45)))); } b.instanceMatrix.needsUpdate = true; }
  }
  function frame(t) {
    raf = requestAnimationFrame(frame); if (!kid || !r) return;
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    if (canvas.width !== Math.round(w * r.getPixelRatio())) { r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    const dt = Math.min(0.05, (t - last) / 1000); if (!drag) ang += dt * (truc || spoorV ? 0.22 : 0.5); last = t; if (blij > 0) { blij = Math.max(0, blij - dt * 0.85); ang += dt * 13 * blij * blij; root.position.y = Math.abs(Math.sin(blij * 9)) * 0.22 * blij; }
    if (truc) trucTik(dt); if (spoorV) spoorTik(dt); KERST_TIME.value = (KERST_TIME.value + dt * 0.5) % 1000;   // baard en muts bewegen zacht mee
    const f = FOC[foc === 'alles' && gear.vorm && gear.vorm !== 'vorm0' ? 'vorm' : foc] || FOC.alles, e = 1 - Math.exp(-dt * 5);   // een gekke slee is groter dan een gewone
    cNow.x += (center.x + f[0] - cNow.x) * e; cNow.y += (center.y + f[1] - cNow.y) * e; cNow.z += (center.z + f[2] - cNow.z) * e; rNow += (R * f[3] - rNow) * e;
    const Rk = rNow * Math.max(1, 1.22 / cam.aspect);   // smal venster: verder weg, zodat de hele slee erop staat
    cam.position.set(cNow.x + Math.sin(ang) * Rk, cNow.y + Rk * 0.3, cNow.z + Math.cos(ang) * Rk); cam.lookAt(cNow); r.render(scene, cam);
  }
  // Dicht is dicht: alles van dit voorbeeld gaat dan van de videokaart (ruim honderd megabyte, die het spel zelf nodig heeft). Open je het opnieuw, dan zet three het er vanzelf weer op.
  function leeg() {
    if (!r || raf) return; const T = new Set(mask ? [mask] : []);
    for (const m of [kidBase, kmat, G && G.mat, K && K.mat, ...sled.map((q) => q[1]), ...cache.values()]) if (m) for (const k in m) if (m[k] && m[k].isTexture && k !== 'envMap') T.add(m[k]);   // envMap deelt hij met het spel
    for (const t of T) t.dispose(); scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); r.setSize(1, 1, false);
  }
  canvas.addEventListener('pointerdown', (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (drag === null) return; ang -= (e.clientX - drag) * 0.012; drag = e.clientX; });
  for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, () => { drag = null; });
  return {
    ready,
    set(l) { look = l; apply(); },
    setGear(g) { gear = cleanGear(g); apply(); },
    focus(what, turn) { const v = metVorm(); foc = FOC[what] ? what : 'alles'; if (metVorm() !== v) apply(); if (turn) ang = what === 'hoofd' || what === 'pak' ? Math.PI * 1.13 : what === 'boots' ? Math.PI * 1.02 : ang; },
    // een trick tonen (id uit trucs.js, '' = gewoon zitten) of een spoor ({ kl, vorm }, null = geen)
    truc(id) { id = TRUCS[id] ? id : ''; if (id !== truc) { truc = id; tt = 0.2; if (!id && kid) rust(); if (id) ang = Math.PI * 1.32; } else if (id) tt = 0.4; },
    spoor(s) { if ((spoorV && spoorV.id) === (s && s.id)) return; spoorZet(s); if (spoorV) spoorV.id = s.id; if (s) ang = Math.PI * 1.36; },
    juich() { blij = 1; },   // net gekocht: een rondje draaien en springen
    start() {
      mk();
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    },
    // De kop van je sleeër als plaatje (voor je naamknop op het startscherm): zelfde model, zelfde licht, van schuin voor. g = wat hij draagt (helm, bril).
    portrait(l, px = 200, g = null) {
      if (!kid) return '';
      try {
        mk(); const keep = look, keepG = gear; look = l; gear = cleanGear(g); apply();
        const box = new THREE.Box3().setFromBufferAttribute(B.geo.S.attributes.position), h = box.max.y - box.min.y, c = new THREE.Vector3((box.min.x + box.max.x) / 2, box.max.y - h * 0.3, (box.min.z + box.max.z) / 2);
        const pc = new THREE.PerspectiveCamera(26, 1, 0.05, 20), a = Math.PI * 1.13, d = h * 1.55;
        pc.position.set(c.x + Math.sin(a) * d, c.y + d * 0.1, c.z + Math.cos(a) * d); pc.lookAt(c);
        r.setPixelRatio(1); r.setSize(px, px, false); r.render(scene, pc);
        const url = canvas.toDataURL('image/webp', 0.9);
        r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); canvas.width = 1;   // de volgende keer dat het voorbeeld loopt, zet het zijn eigen maat weer
        look = keep; gear = keepG; apply(); leeg(); return url;
      } catch (e) { return ''; }
    },
    // een kaartje met de slee midden in een trick (tools3d/trucs.mjs maakt er de plaatjes van)
    foto(id, u, { px = 400, hoek = 1.32, ver = 1.2, hoog = 0.16, l = DEFAULT, y = 0 } = {}) {
      mk(); const keep = [look, gear, truc]; look = l; gear = cleanGear(null); truc = id; apply(); stand(u, y, 0);
      const pc = new THREE.PerspectiveCamera(26, 1, 0.05, 20), d = R * ver, a = Math.PI * hoek; pc.position.set(center.x + Math.sin(a) * d, center.y + d * hoog, center.z + Math.cos(a) * d); pc.lookAt(center.x, center.y + 0.02, center.z);
      r.setPixelRatio(1); r.setSize(px, px, false); r.render(scene, pc); const url = canvas.toDataURL('image/png'); r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); canvas.width = 1; [look, gear, truc] = keep; rust(); apply(); return url;
    },
    info: () => ({ onderdelen: !!G, kerst: !!K, delen: parts.length, zonderMuts: !!kid && kid.geometry === bare, foc }),
    stop() { cancelAnimationFrame(raf); raf = 0; leeg(); },   // de renderer blijft bestaan (een tweede keer openen op hetzelfde canvas kan niet na forceContextLoss)
  };
}
