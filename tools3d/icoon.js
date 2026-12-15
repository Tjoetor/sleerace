// App-icoon (15 dec 2026): de echte sleeër uit het spel, schuin van voren, op een blauwe lucht met besneeuwde berg en poeder.
// node tools3d/icoon.mjs → docs/icon-1024.png, docs/apple-touch-icon.png (180), docs/favicon.png (64)
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
const S = 1024;
const bg = document.createElement('canvas'); bg.width = bg.height = S; const g = bg.getContext('2d');
// lucht
let gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, '#0d4fb8'); gr.addColorStop(0.55, '#4aa3f0'); gr.addColorStop(0.75, '#cfe8fb'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
// zon
const sun = g.createRadialGradient(S * 0.8, S * 0.2, 0, S * 0.8, S * 0.2, S * 0.35); sun.addColorStop(0, 'rgba(255,244,214,1)'); sun.addColorStop(0.12, 'rgba(255,236,190,.9)'); sun.addColorStop(1, 'rgba(255,236,190,0)'); g.fillStyle = sun; g.fillRect(0, 0, S, S);
// bergen
const peak = (pts, c) => { g.beginPath(); g.moveTo(0, S); for (const [x, y] of pts) g.lineTo(x * S, y * S); g.lineTo(S, S); g.closePath(); g.fillStyle = c; g.fill(); };
peak([[0, .55], [.12, .42], [.22, .5], [.36, .3], [.5, .46], [.62, .38], [.78, .52], [.9, .4], [1, .5]], '#e9f3fc');
peak([[0, .62], [.18, .52], [.3, .6], [.48, .5], [.66, .62], [.84, .55], [1, .64]], '#bcd6ee');
// piste: een schuine witte helling
g.beginPath(); g.moveTo(0, S * .66); g.quadraticCurveTo(S * .5, S * .58, S, S * .72); g.lineTo(S, S); g.lineTo(0, S); g.closePath();
gr = g.createLinearGradient(0, S * .6, 0, S); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#d9e9f7'); g.fillStyle = gr; g.fill();
const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(S, S); r.setClearColor(0, 0);
r.toneMapping = THREE.NeutralToneMapping; r.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
scene.add(new THREE.HemisphereLight(0xcfe4ff, 0xffffff, 1.6)); const dl = new THREE.DirectionalLight(0xffe7c4, 3.2); dl.position.set(3, 4, 2); scene.add(dl);
const fill = new THREE.DirectionalLight(0x9cc8ff, 0.9); fill.position.set(-3, 1, 2); scene.add(fill);
new GLTFLoader().loadAsync('/assets/kid_sled_hi.glb').then((m) => {
  const o = m.scene; scene.add(o);
  const box = new THREE.Box3().setFromObject(o), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  o.rotation.y = Number(new URLSearchParams(location.search).get('ry') ?? -1.2); o.rotation.z = 0.05;   // schuin, een beetje overhellend in de bocht
  const R = size.length();
  cam.position.set(c.x + R * 1.45, c.y + R * 0.38, c.z + R * 0.75); cam.lookAt(c.x, c.y + size.y * 0.02, c.z); cam.setViewOffset(S, S, 0, -S * 0.07, S, S);
  r.render(scene, cam);
  g.drawImage(r.domElement, 0, 0);
  // poeder achter de slee
  for (let i = 0; i < 140; i++) { const a = Math.random(), x = S * (0.02 + a * 0.3) + Math.random() * 50, y = S * (0.6 + a * 0.12 + Math.random() * 0.14), rad = 8 + Math.random() * 40 * (1 - a);
    const p = g.createRadialGradient(x, y, 0, x, y, rad); p.addColorStop(0, 'rgba(255,255,255,.85)'); p.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = p; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); }
  const out = {}; out.i1024 = bg.toDataURL('image/png');
  for (const [k, n] of [['i180', 180], ['i64', 64], ['i512', 512]]) { const c2 = document.createElement('canvas'); c2.width = c2.height = n; const x = c2.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(bg, 0, 0, n, n); out[k] = c2.toDataURL('image/png'); }
  window.OUT = out;
});
