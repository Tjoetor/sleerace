// Twee voeten: linker- en rechterhelft van het scherm, meerdere vingers tegelijk. Toetsenbord voor testen op de computer.
export function createInput(stage) {
  const feet = { l: false, r: false };
  const ptr = new Map(), keys = { l: false, r: false };
  const sync = () => {
    let l = keys.l, r = keys.r;
    for (const side of ptr.values()) { if (side === 'l') l = true; else r = true; }
    feet.l = l; feet.r = r;
  };
  const isUi = (e) => !!(e.target && e.target.closest && e.target.closest('button, .ui'));
  stage.addEventListener('pointerdown', (e) => {
    if (isUi(e)) return;
    const b = stage.getBoundingClientRect();
    ptr.set(e.pointerId, e.clientX - b.left < b.width / 2 ? 'l' : 'r'); sync();
  });
  const up = (e) => { if (ptr.delete(e.pointerId)) sync(); };
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  const clear = () => { ptr.clear(); keys.l = keys.r = false; sync(); };
  window.addEventListener('blur', clear);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });
  // geen scrollen, zoomen, selecteren of contextmenu tijdens het spelen
  for (const ev of ['touchstart', 'touchmove', 'touchend']) stage.addEventListener(ev, (e) => { if (!isUi(e)) e.preventDefault(); }, { passive: false });
  for (const ev of ['gesturestart', 'gesturechange', 'contextmenu', 'selectstart', 'dblclick']) document.addEventListener(ev, (e) => e.preventDefault());
  const key = (down) => (e) => {
    if (e.target && e.target.tagName === 'INPUT') return;
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') keys.l = down; else if (k === 'arrowright' || k === 'd') keys.r = down; else return;
    e.preventDefault(); sync();
  };
  window.addEventListener('keydown', key(true)); window.addEventListener('keyup', key(false));
  return feet;
}
