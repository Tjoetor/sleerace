// Draaiend 3D-voorbeeld van je sleeër in de karaktermaker (eigen kleine renderer, los van het spel).
// Sinds 16 dec: het nieuwe mannetje (kid2) op de slee, in het warme avondlicht van het welkomscherm.
// Sinds 17 dec: met de onderdelen uit de winkel (gear3d.js). setGear toont wat je draagt of wat je in de winkel aantikt, focus zoomt in op slee, boots of hoofd.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { lookMaterial2, sledMaterial, lookKey, DEFAULT } from './look.js';
import { bakeAll, hatless, REF } from './kid2.js';
import { prepareGear, gearMat, bootsGeo, GEAR_FILE, NO_GEAR, SLED_KEEP, cleanGear, gearTint, wearsHelmet, KERST_FILE, KERST_PARTS, KERST_TIME, kerstMat, kerstLook, wearsSanta } from './gear3d.js';
import { sleeen } from './sleeen3d.js';
export function createPreview(canvas) {
  const base = location.pathname.includes('/grijs/') ? '../assets/' : 'assets/';
  let r = null, kid = null, kidBase = null, mask = null, sled = [], raf = 0, look = DEFAULT, gear = NO_GEAR, ang = Math.PI * 1.15, drag = null, last = 0, R = 2;
  let G = null, K = null, kmat = null, B = null, bare = null, parts = [], foc = 'alles';
  const center = new THREE.Vector3(), cNow = new THREE.Vector3(), cache = new Map(), gekGeo = new Map(), gekMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.05, 20), root = new THREE.Group(); scene.add(root);
  let rNow = 2, gekS = null, blij = 0;
  const gek = (id) => { if (!id || id === 'vorm0') return null; if (!gekS) gekS = sleeen(THREE); if (!gekS[id]) return null; let g = gekGeo.get(id); if (!g) { g = gekS[id](); gekGeo.set(id, g); } return g; };   // de gekke sleeën (sleeen3d.js)
  scene.add(new THREE.HemisphereLight(0xb9c8ff, 0xf3d9d0, 1.7));
  const sun = new THREE.DirectionalLight(0xffc48a, 3.4); sun.position.set(-3, 2.2, -2.5); scene.add(sun);      // lage warme zon van voren-links
  const rim = new THREE.DirectionalLight(0xa9b8ff, 1.3); rim.position.set(3, 3, 3.5); scene.add(rim);           // koel tegenlicht
  const loader = new GLTFLoader();
  const ready = Promise.all([loader.loadAsync(base + 'kid2_hi.glb'), loader.loadAsync(base + 'slee.glb'), new THREE.TextureLoader().loadAsync(base + 'kid2_mask.png'), loader.loadAsync(base + GEAR_FILE).catch(() => null), loader.loadAsync(base + KERST_FILE).catch(() => null)]).then(([k, s, m, og, kg]) => {
    m.flipY = false; m.magFilter = m.minFilter = THREE.NearestFilter; m.generateMipmaps = false; m.colorSpace = THREE.NoColorSpace; m.needsUpdate = true; mask = m;
    s.scene.traverse((o) => { if (o.isMesh) sled.push([o, o.material]); });
    B = bakeAll(k); kidBase = B.mat; kid = new THREE.Mesh(B.geo.S, kidBase); root.add(s.scene, kid);
    if (og) {
      try {
        G = prepareGear(og, 4);
        const c = document.createElement('canvas'); c.width = m.image.width; c.height = m.image.height; const x = c.getContext('2d'); x.drawImage(m.image, 0, 0);
        bare = new THREE.BufferGeometry(); for (const a of ['position', 'normal', 'uv']) bare.setAttribute(a, B.geo.S.attributes[a]); bare.setIndex(hatless(B.rest, { data: x.getImageData(0, 0, c.width, c.height).data, size: c.width }));
      } catch (e) { G = null; }
      if (kg && G) try { K = prepareGear(kg, 4); kmat = kerstMat(K.mat); kmat.userData.wind.value = 0.1; } catch (e) { K = null; }
    }
    const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3()); box.getCenter(center); center.y += size.y * 0.04; R = size.length() * 1.3; cNow.copy(center); rNow = R;
    apply();
  }).catch(() => { /* geen model: dan geen voorbeeld */ });
  const metVorm = () => foc === 'alles' || foc === 'vorm';   // bij de boots, de muts of de slee zelf zou een gekke slee alleen maar in de weg zitten
  function apply() {
    if (!kid) return;
    const g = G ? gear : NO_GEAR, santa = wearsSanta(g) && !!K && !!bare, lk = santa ? kerstLook(look) : look;
    const k = lookKey(lk); let m = cache.get(k); if (!m) { m = lookMaterial2(kidBase, lk, mask, REF); cache.set(k, m); } kid.material = m;
    const vorm = metVorm() ? gek(gear.vorm) : null;
    for (const [o, b] of sled) { o.visible = !vorm && SLED_KEEP[g.slee].test(b.name); o.material = look.slee === DEFAULT.slee || !/wood/i.test(b.name) ? b : sledMaterial(b, look.slee, /dark/i.test(b.name)); }
    for (const p of parts) p.parent.remove(p); parts = [];
    kid.geometry = (wearsHelmet(g) || santa) && bare ? bare : B.geo.S;
    const add = (mesh, parent) => { parent.add(mesh); parts.push(mesh); };
    if (vorm) add(new THREE.Mesh(vorm, gekMat), root);
    if (!G) return;
    if (!vorm && g.slee !== 'slee0' && G.geo[g.slee]) add(new THREE.Mesh(G.geo[g.slee], gearMat(G.mat, gearTint(g.slee, look))), root);
    if (g.hoofd !== 'hoofd0' && G.geo[g.hoofd]) { const h = new THREE.Mesh(G.geo[g.hoofd], gearMat(G.mat, gearTint(g.hoofd, look))); h.matrixAutoUpdate = false; h.matrix.copy(B.bones.S.Head); add(h, kid); }
    if (g.boots !== 'boot0') { const bg = bootsGeo(G, g.boots, 'S', B.bones.S); if (bg) add(new THREE.Mesh(bg, gearMat(G.mat, '#ffffff')), kid); }
    if (santa) for (const name in KERST_PARTS) { const b = B.bones.S[KERST_PARTS[name]]; if (!b || !K.geo[name] || (wearsHelmet(g) && name === 'kmuts')) continue; const x = new THREE.Mesh(K.geo[name], kmat); x.matrixAutoUpdate = false; x.matrix.copy(b); add(x, kid); }
  }
  function mk() { if (!r) { r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.outputColorSpace = THREE.SRGBColorSpace; } }
  // waar de camera naar kijkt: alles, of dichter op het hoofd of op de voeten (winkel)
  const FOC = { alles: [0, 0, 0, 1], slee: [0, -0.12, -0.05, 1], vorm: [0, -0.1, 0, 1.4], hoofd: [0, 0.42, 0.14, 0.62], boots: [0, -0.1, -0.5, 0.62], pak: [0, 0.2, 0.05, 0.85] };
  function frame(t) {
    raf = requestAnimationFrame(frame); if (!kid || !r) return;
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    if (canvas.width !== Math.round(w * r.getPixelRatio())) { r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    const dt = Math.min(0.05, (t - last) / 1000); if (!drag) ang += dt * 0.5; last = t; if (blij > 0) { blij = Math.max(0, blij - dt * 0.85); ang += dt * 13 * blij * blij; root.position.y = Math.abs(Math.sin(blij * 9)) * 0.22 * blij; } KERST_TIME.value = (KERST_TIME.value + dt * 0.5) % 1000;   // baard en muts bewegen zacht mee
    const f = FOC[foc === 'alles' && gear.vorm && gear.vorm !== 'vorm0' ? 'vorm' : foc] || FOC.alles, e = 1 - Math.exp(-dt * 5);   // een gekke slee is groter dan een gewone
    cNow.x += (center.x + f[0] - cNow.x) * e; cNow.y += (center.y + f[1] - cNow.y) * e; cNow.z += (center.z + f[2] - cNow.z) * e; rNow += (R * f[3] - rNow) * e;
    const Rk = rNow * Math.max(1, 1.22 / cam.aspect);   // smal venster: verder weg, zodat de hele slee erop staat
    cam.position.set(cNow.x + Math.sin(ang) * Rk, cNow.y + Rk * 0.3, cNow.z + Math.cos(ang) * Rk); cam.lookAt(cNow); r.render(scene, cam);
  }
  canvas.addEventListener('pointerdown', (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (drag === null) return; ang -= (e.clientX - drag) * 0.012; drag = e.clientX; });
  for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, () => { drag = null; });
  return {
    ready,
    set(l) { look = l; apply(); },
    setGear(g) { gear = cleanGear(g); apply(); },
    focus(what, turn) { const v = metVorm(); foc = FOC[what] ? what : 'alles'; if (metVorm() !== v) apply(); if (turn) ang = what === 'hoofd' || what === 'pak' ? Math.PI * 1.13 : what === 'boots' ? Math.PI * 1.02 : ang; },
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
        look = keep; gear = keepG; apply(); return url;
      } catch (e) { return ''; }
    },
    info: () => ({ onderdelen: !!G, kerst: !!K, delen: parts.length, zonderMuts: !!kid && kid.geometry === bare, foc }),
    stop() { cancelAnimationFrame(raf); raf = 0; },   // de renderer blijft bestaan (een tweede keer openen op hetzelfde canvas kan niet na forceContextLoss)
  };
}
