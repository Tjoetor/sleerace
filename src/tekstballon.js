// Een tekstballon die met een figuur in de wereld meebeweegt: voor een baas (baashud.js) en voor de boef van een expeditie (exphud.js).
// m = waar zijn mond op het scherm staat ({ x, y, zicht }, van -1 tot 1), zoals view.baas.mond() en view.boef.mond() dat geven.
export function tekstballon(stage, el) {
  const tekst = el.firstElementChild; let over = 0, maat = [0, 0, 0];
  return {
    get over() { return over; },
    zeg(txt, secs = 1.3, soort = '') { if (!txt) return; tekst.textContent = txt; over = secs; el.className = 'aan ' + soort; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; },
    stop() { el.className = ''; over = 0; },
    frame(dt, m) {
      if (over <= 0) return; const w = stage.clientWidth, h = stage.clientHeight, zie = !!(m && m.zicht); over -= dt; if (over <= 0) el.classList.remove('aan');
      if (!zie) { el.style.visibility = 'hidden'; return; } el.style.visibility = '';
      if (el.dataset.z !== tekst.textContent || maat[2] !== w) { el.dataset.z = tekst.textContent; maat = [el.offsetWidth, el.offsetHeight, w]; }
      const em = maat[1] / 2, half = maat[0] / 2, x = (m.x + 1) / 2 * w, y = (1 - m.y) / 2 * h, bov = maat[1] + h * (w < h ? 0.115 : 0.06), py = Math.max(bov, y), naast = y < bov - 6 ? (x > w * 0.62 ? -1 : 1) * (half + h * 0.1) : 0, px = Math.max(half + 8, Math.min(w - half - 8, x + naast));   // geen plaats boven zijn hoofd: dan ernaast
      el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -100%)`; el.style.setProperty('--p', Math.max(-half + em, Math.min(half - em, x - px)).toFixed(1) + 'px');
    },
  };
}
