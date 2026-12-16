// Draaiend 3D-voorbeeld van je sleeër in de karaktermaker (eigen kleine renderer, los van het spel).
// Sinds 16 dec: het nieuwe mannetje (kid2) op de slee, in het warme avondlicht van het welkomscherm.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { lookMaterial2, sledMaterial, lookKey, DEFAULT } from './look.js';
import { bakeAll, REF } from './kid2.js';
export function createPreview(canvas) {
  const base = location.pathname.includes('/grijs/') ? '../assets/' : 'assets/';
  let r = null, kid = null, kidBase = null, mask = null, woods = [], raf = 0, look = DEFAULT, ang = Math.PI * 1.15, drag = null, last = 0, center = new THREE.Vector3(), R = 2;
  const cache = new Map(), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.05, 20), root = new THREE.Group(); scene.add(root);
  scene.add(new THREE.HemisphereLight(0xb9c8ff, 0xf3d9d0, 1.7));
  const sun = new THREE.DirectionalLight(0xffc48a, 3.4); sun.position.set(-3, 2.2, -2.5); scene.add(sun);      // lage warme zon van voren-links
  const rim = new THREE.DirectionalLight(0xa9b8ff, 1.3); rim.position.set(3, 3, 3.5); scene.add(rim);           // koel tegenlicht
  const loader = new GLTFLoader();
  const ready = Promise.all([loader.loadAsync(base + 'kid2_hi.glb'), loader.loadAsync(base + 'slee.glb'), new THREE.TextureLoader().loadAsync(base + 'kid2_mask.png')]).then(([k, s, m]) => {
    m.flipY = false; m.magFilter = m.minFilter = THREE.NearestFilter; m.generateMipmaps = false; m.colorSpace = THREE.NoColorSpace; m.needsUpdate = true; mask = m;
    s.scene.traverse((o) => { if (o.isMesh && /wood/i.test(o.material.name)) woods.push([o, o.material]); });
    const b = bakeAll(k); kidBase = b.mat; kid = new THREE.Mesh(b.geo.S, kidBase); root.add(s.scene, kid);
    const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3()); box.getCenter(center); center.y += size.y * 0.04; R = size.length() * 1.3;
    apply();
  }).catch(() => { /* geen model: dan geen voorbeeld */ });
  function apply() {
    if (!kid) return;
    const k = lookKey(look); let m = cache.get(k); if (!m) { m = lookMaterial2(kidBase, look, mask, REF); cache.set(k, m); } kid.material = m;
    for (const [o, b] of woods) o.material = look.slee === DEFAULT.slee ? b : sledMaterial(b, look.slee, /dark/i.test(b.name));
  }
  function mk() { if (!r) { r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.outputColorSpace = THREE.SRGBColorSpace; } }
  function frame(t) {
    raf = requestAnimationFrame(frame); if (!kid || !r) return;
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    if (canvas.width !== Math.round(w * r.getPixelRatio())) { r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    if (!drag) ang += Math.min(0.05, (t - last) / 1000) * 0.5; last = t;
    const Rk = R * Math.max(1, 1.22 / cam.aspect);   // smal venster: verder weg, zodat de hele slee erop staat
    cam.position.set(center.x + Math.sin(ang) * Rk, center.y + Rk * 0.3, center.z + Math.cos(ang) * Rk); cam.lookAt(center); r.render(scene, cam);
  }
  canvas.addEventListener('pointerdown', (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (drag === null) return; ang -= (e.clientX - drag) * 0.012; drag = e.clientX; });
  for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, () => { drag = null; });
  return {
    ready,
    set(l) { look = l; apply(); },
    start() {
      mk();
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    },
    // De kop van je sleeër als plaatje (voor je naamknop op het startscherm): zelfde model, zelfde licht, van schuin voor.
    portrait(l, px = 200) {
      if (!kid) return '';
      try {
        mk(); const keep = look; look = l; apply();
        const box = new THREE.Box3().setFromObject(kid), h = box.max.y - box.min.y, c = new THREE.Vector3((box.min.x + box.max.x) / 2, box.max.y - h * 0.3, (box.min.z + box.max.z) / 2);
        const pc = new THREE.PerspectiveCamera(26, 1, 0.05, 20), a = Math.PI * 1.13, d = h * 1.55;
        pc.position.set(c.x + Math.sin(a) * d, c.y + d * 0.1, c.z + Math.cos(a) * d); pc.lookAt(c);
        r.setPixelRatio(1); r.setSize(px, px, false); r.render(scene, pc);
        const url = canvas.toDataURL('image/webp', 0.9);
        r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); canvas.width = 1;   // de volgende keer dat het voorbeeld loopt, zet het zijn eigen maat weer
        look = keep; apply(); return url;
      } catch (e) { return ''; }
    },
    stop() { cancelAnimationFrame(raf); raf = 0; },   // de renderer blijft bestaan (een tweede keer openen op hetzelfde canvas kan niet na forceContextLoss)
  };
}
