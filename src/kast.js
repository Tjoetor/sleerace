// Eén prijzenkast (23 dec 2026, deel 3 van "Eén pad met sterren"): alles wat je bijhoudt op één plek. Andy: "Rewards: duidelijker aangeven waar die voor dienen."
//   BEKERS     per berg een plank met de beker (goud, zilver of brons), de slee van de baas en de berg zelf (alle sterren = gouden rand)
//   TROFEEËN   per feestspel een beeldje voor je eerste overwinning, hoeveel ritten van vrienden je versloeg, en de badges (prijzen.js)
//   STICKERS   het stickerboek (stickers.js)
// Wat je nog niet hebt, staat er als schaduw. Een tik zegt in één zin hoe je het krijgt, en ERHEEN! brengt je er meteen.
// De regels staan bij de spelvormen zelf; main.js geeft wat er te zien is, hier staat alleen hoe het eruitziet.
import { t } from './i18n.js';
import { ik } from './iconen.js';
import { vlokSvg } from './vlokken.js';

// elke badge zijn eigen plaatje, uit wat het spel al heeft: een icoon, een vlokje of een beeld uit assets
const BADGE = { eerste: ik('race'), winst: ik('ranking'), comeback: ik('komeet'), schoon: vlokSvg('hart'), raket: 'winkel/raket', vlieger: 'trucs/held', duwer: 'stickers/stier', werper: 'stickers/doelwit', vanger: 'winkel/doos', lifter: 'stickers/speeltrein', durfal: ik('spoor'), spook: vlokSvg('geest'),
  duel: ik('daag'), duel10: ik('samen'), beker: ik('beker'), reiziger: vlokSvg('aarde'), kenner: ik('kaart'), baas: 'bazen/sneeuw-au', bazen4: 'bazen/woestijn-au', bazen8: 'bazen/wereld-au', bazen10: 'bazen/ruimte-au', goud: ik('goud'), munten: 'stickers/potgoud', goudberg: ik('vrij'), goud60: 'winkel/schat',
  laatst: 'kast/laatst', laatst3: 'winkel/slak', laatst10: 'winkel/sarco', goud10: 'stickers/muis', baastijd: ik('kroon'), record: ik('opdrachten'), terug: 'stickers/kroko', dagwin: ik('vandaag'), week: ik('week'), yeti: 'bazen/ijs-lach' };

//   h: { $, basis, data(), klik(), stop() }
//   data() -> { bekers: [plank], trofeeen: [plank], badges: [{ id, naam, hoe, won, stand }], boek: [{ naam, kleur, n, stickers: [ding] }], tel: { bekers: [n, van], trofeeen: [n, van], stickers: [n, van] } }
//   plank = { naam, kleur, rechts (html), dingen: [ding] }; ding = { op, beeld (html), label, naam, zin, ga (of null), knop (anders ERHEEN!) }
export function createKast(h) {
  const { $ } = h, scherm = $('prijsPop'), rol = $('kastRol'), zeg = $('kastZeg'), tabs = scherm.querySelector('.tabs'); let tab = 'bekers', D = null, dingen = [], kies = -1;
  const img = (x) => `<img src="${h.basis}${x}.webp" alt="" loading="lazy" draggable="false">`, badge = (id) => { const b = BADGE[id] || ik('beker'); return b[0] === '<' ? b : img(b); };
  const nr = (q) => dingen.push(q) - 1;
  const vak = (q) => `<button class="kv${q.op ? ' op' : ''}${q.kl ? ' ' + q.kl : ''}" data-i="${nr(q)}" aria-label="${q.naam}"><span>${q.beeld}</span><b>${q.label || ''}</b></button>`;
  const rijen = (l) => { let s = ''; for (let i = 0; i < l.length; i += 3) s += `<div class="pl${l.length === 1 ? ' een' : ''}">${l.slice(i, i + 3).map(vak).join('')}</div>`; return s; };
  const kast = (naam, kleur, rechts, binnen, kl = '') => `<section class="kk ${kl}" style="--k:${kleur}"><header><h4>${naam}</h4>${rechts || ''}</header>${binnen}</section>`;
  const telt = (n, van) => `<span class="kbS">${n}/${van}</span>`;
  const BLAD = {
    bekers: () => D.bekers.map((p) => kast(p.naam, p.kleur, p.rechts, rijen(p.dingen))).join(''),
    trofeeen: () => D.trofeeen.map((p) => kast(p.naam, p.kleur, p.rechts, rijen(p.dingen), p.kl)).join('')
      + kast(t('Badges'), '#2f8cf0', telt(D.badges.filter((b) => b.won).length, D.badges.length), `<div class="kbg">${D.badges.map((b) => `<button class="bg${b.won ? ' op' : ''}" data-i="${nr({ op: b.won, beeld: badge(b.id), naam: b.naam, zin: b.hoe + (b.stand ? ' ' + b.stand : '') })}"><span>${badge(b.id)}</span><b>${b.naam}</b></button>`).join('')}</div>`, 'heel'),
    stickers: () => D.boek.map((b) => kast(b.naam, b.kleur, telt(b.n, b.stickers.length), `<div class="bl">${b.stickers.map((s) => `<button class="st0${s.op ? ' op' : ''}" data-i="${nr(s)}" aria-label="${s.naam}">${s.beeld}</button>`).join('')}</div>`, 'heel')).join(''),
  };
  function teken() {
    D = h.data(); dingen = []; kies = -1; zeg.classList.add('hide');
    for (const b of tabs.children) { const [n, van] = D.tel[b.dataset.t]; b.classList.toggle('on', b.dataset.t === tab); b.innerHTML = `${{ bekers: t('BEKERS'), trofeeen: t('TROFEEËN'), stickers: t('STICKERS') }[b.dataset.t]}<small>${n}/${van}</small>`; }
    rol.className = tab; rol.innerHTML = BLAD[tab]();
  }
  function toon(i) {
    const q = dingen[i]; if (!q) return; kies = i; for (const e of rol.querySelectorAll('[data-i]')) e.classList.toggle('kies', +e.dataset.i === i);
    zeg.innerHTML = `<span class="kzB${q.op ? ' op' : ''}">${q.beeld}</span><p><b>${q.naam}</b>${q.zin || ''}</p>${q.ga ? `<button>${q.knop || t('ERHEEN!')}</button>` : ''}`; zeg.classList.remove('hide'); h.klik();
  }
  const dicht = () => { scherm.classList.add('hide'); rol.innerHTML = ''; };
  rol.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) toon(+b.dataset.i); });
  zeg.addEventListener('click', (e) => { const q = dingen[kies]; if (e.target.closest('button') && q && q.ga) { dicht(); q.ga(); } });
  tabs.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b) return; tab = b.dataset.t; teken(); rol.scrollTop = 0; });
  $('prijsOk').addEventListener('click', dicht);
  return { open(w) { if (w) tab = w; teken(); scherm.classList.remove('hide'); rol.scrollTop = 0; }, dicht };
}
