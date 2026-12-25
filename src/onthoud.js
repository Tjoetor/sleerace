// Het spel op het toestel bewaren (sw.js): het opent sneller en je kan spelen zonder internet. Alles gebeurt op rustige momenten, in het menu of op het eindscherm, nooit tijdens een race.
// Wie voor het eerst komt kijken, bewaart enkel de pagina en wat hij zelf zag. Wie al twee pistes reed, krijgt stilletjes ook wat je onderweg nodig hebt (±17 MB), vanaf zes pistes ook de plaatjes van alle
// pistes en stickers (±8 MB). Met databesparing aan niet. De grote beelden van het startscherm (22 MB) komen enkel mee als je ze zelf ziet: zonder internet staat daar het kleine beeldje.
// Niet in de app (daar zit alles al in) en niet in tests, tenzij window.ONTHOUD aan staat (test/offline.mjs).
const BASIS = ['assets/fonts/', 'assets/art/', 'assets/kid2', 'assets/slee.glb', 'assets/onderdelen.glb', 'assets/beheerder.glb', 'assets/rots', '*-k.webp', 'assets/geluid/', 'assets/stem/', 'assets/muziek/', 'assets/tijd/', 'assets/kast/', 'assets/kaart/', 'assets/kist/', 'assets/bazen/', 'assets/trucs/', 'assets/exp/', 'assets/laatst/', 'assets/winkel/', 'assets/chalet.glb'];
const PLAATJES = ['assets/pistes/', 'assets/stickers/'];
export function maakOnthoud({ gereden }) {
  if (!('serviceWorker' in navigator) || !(window.ONTHOUD || (location.protocol === 'https:' && location.hostname !== 'localhost' && !navigator.webdriver))) return { frame() {} };
  let rust = false, wekker = 0, sw = null;
  const zeg = (m) => { if (sw && sw.active) sw.active.postMessage(m); };
  async function haal() {
    try { if (!sw) { await navigator.serviceWorker.register('sw.js'); sw = await navigator.serviceWorker.ready; } } catch (e) { return; }   // privévenster of een browser in een andere app: dan gewoon via internet
    if (rust) { const n = gereden(), spaar = navigator.connection && navigator.connection.saveData; zeg({ haal: n < 2 || spaar ? [] : n < 6 ? BASIS : [...BASIS, ...PLAATJES] }); }
  }
  return { frame(state) { const r = state === 'menu' || state === 'end'; if (r === rust) return; rust = r; clearTimeout(wekker); if (r) wekker = setTimeout(haal, 4000); else zeg({ stop: 1 }); } };
}
