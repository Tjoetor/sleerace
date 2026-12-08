// Draaiend 3D-voorbeeld van je sleeër in de karaktermaker (eigen kleine renderer, los van het spel).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { lookMaterial, sledMaterial, lookKey, DEFAULT } from './look.js';
export function createPreview(canvas) {
  const base = location.pathname.includes('/grijs/') ? '../assets/' : 'assets/';
  let r = null, kid = null, woods = [], raf = 0, look = DEFAULT, ang = Math.PI * 0.85, drag = null, last = 0, center = new THREE.Vector3(), R = 2;
  const cache = new Map(), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.05, 20);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 2.2)); const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(2, 4, 3); scene.add(dl);
  const ready = new GLTFLoader().loadAsync(base + 'kid_sled_hi.glb').then((g) => {
    g.scene.traverse((o) => { if (!o.isMesh) return; if (o.material.map) kid = o; else if (/wood/i.test(o.material.name)) woods.push([o, o.material]); });
    kid.userData.base = kid.material; scene.add(g.scene);
    const box = new THREE.Box3().setFromObject(g.scene), size = box.getSize(new THREE.Vector3()); box.getCenter(center); center.y += size.y * 0.04; R = size.length() * 1.3;
    apply();
  }).catch(() => { /* geen model: dan geen voorbeeld */ });
  function apply() {
    if (!kid) return;
    const k = lookKey(look); let m = cache.get(k); if (!m) { m = lookMaterial(kid.userData.base, look, 1, 0); cache.set(k, m); } kid.material = m;
    for (const [o, b] of woods) o.material = look.slee === DEFAULT.slee ? b : sledMaterial(b, look.slee, /dark/i.test(b.name));
  }
  function frame(t) {
    raf = requestAnimationFrame(frame); if (!kid || !r) return;
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    if (canvas.width !== Math.round(w * r.getPixelRatio())) { r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    if (!drag) ang += Math.min(0.05, (t - last) / 1000) * 0.5; last = t;
    cam.position.set(center.x + Math.sin(ang) * R, center.y + R * 0.32, center.z + Math.cos(ang) * R); cam.lookAt(center); r.render(scene, cam);
  }
  canvas.addEventListener('pointerdown', (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (drag === null) return; ang -= (e.clientX - drag) * 0.012; drag = e.clientX; });
  for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, () => { drag = null; });
  return {
    ready,
    set(l) { look = l; apply(); },
    start() {
      if (!r) { r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.outputColorSpace = THREE.SRGBColorSpace; }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    },
    stop() { cancelAnimationFrame(raf); raf = 0; },   // de renderer blijft bestaan (een tweede keer openen op hetzelfde canvas kan niet na forceContextLoss)
  };
}
