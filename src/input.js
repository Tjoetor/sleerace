// Twee voeten: linker- en rechterhelft van het scherm, meerdere vingers tegelijk. Toetsenbord voor testen op de computer.
// Veeg: een duim die neerkomt en binnen SWIPE_MS minstens 45 px omhoog of omlaag schuift (en minstens twee keer zoveel als opzij),
// gebruikt je item. feet.onSwipe(richting) beslist (main.js: alleen als je een item hebt); zegt die ja, dan telt de duim niet meer als voet
// en draait de sim zijn korte sturen of remmen terug (feet.swipe, zie stepRacer). Landen beide duimen samen (remmen), dan veegt geen van de twee.
const SWIPE_MS = 250, TWIN_MS = 150;
export function createInput(stage) {
  const feet = { l: false, r: false, swipe: false, onSwipe: null };
  const ptr = new Map(), keys = { l: false, r: false }, sw = new Map();
  let lastDown = -1e9;
  const now = (e) => e.timeStamp || performance.now();
  const need = () => Math.max(45, Math.min(innerHeight, innerWidth) * 0.08);   // iPhone liggend: 45 px; iPad: 61 px
  const swipe = (e) => {
    const g = sw.get(e.pointerId); if (!g) return;
    if (g.no || now(e) - g.t > SWIPE_MS) { sw.delete(e.pointerId); return; }
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (Math.abs(dy) < need() || Math.abs(dy) < 2 * Math.abs(dx)) return;
    sw.delete(e.pointerId);
    if (feet.onSwipe && feet.onSwipe(dy < 0 ? 'op' : 'neer')) { feet.swipe = true; if (ptr.delete(e.pointerId)) sync(); }
  };
  const sync = () => {
    let l = keys.l, r = keys.r;
    for (const side of ptr.values()) { if (side === 'l') l = true; else r = true; }
    feet.l = l; feet.r = r;
  };
  const isUi = (e) => !!(e.target && e.target.closest && e.target.closest('button, input, .ui'));
  stage.addEventListener('pointerdown', (e) => {
    if (isUi(e)) return;
    const b = stage.getBoundingClientRect();
    ptr.set(e.pointerId, e.clientX - b.left < b.width / 2 ? 'l' : 'r'); sync();
    const t = now(e), twin = t - lastDown < TWIN_MS;
    if (twin) for (const g of sw.values()) if (t - g.t < TWIN_MS) g.no = true;
    sw.set(e.pointerId, { x: e.clientX, y: e.clientY, t, no: twin }); lastDown = t;
  });
  window.addEventListener('pointermove', swipe);
  const up = (e) => { if (e.type === 'pointerup') swipe(e); sw.delete(e.pointerId); if (ptr.delete(e.pointerId)) sync(); };   // een snelle veeg geeft soms maar één beweging: ook bij het loslaten kijken
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  const clear = () => { ptr.clear(); sw.clear(); keys.l = keys.r = false; sync(); };
  window.addEventListener('blur', clear);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });
  // geen scrollen, zoomen, selecteren of contextmenu tijdens het spelen
  for (const ev of ['touchstart', 'touchmove', 'touchend']) stage.addEventListener(ev, (e) => { if (!isUi(e)) e.preventDefault(); }, { passive: false });
  for (const ev of ['gesturestart', 'gesturechange', 'contextmenu', 'selectstart', 'dblclick']) document.addEventListener(ev, (e) => { if (!(e.target && e.target.closest && e.target.closest('input'))) e.preventDefault(); });   // in een tekstveld moet lang drukken en plakken blijven werken
  const key = (down) => (e) => {
    if (e.target && e.target.tagName === 'INPUT') return;
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') keys.l = down; else if (k === 'arrowright' || k === 'd') keys.r = down; else return;
    e.preventDefault(); sync();
  };
  window.addEventListener('keydown', key(true)); window.addEventListener('keyup', key(false));
  return feet;
}
