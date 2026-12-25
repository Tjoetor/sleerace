// Coach (16 dec 2026): de eerste races leren het spel aan met korte tips op het moment zelf, in plaats van een uitlegvenster dat een kind
// niet leest. Eén tip tegelijk, hoogstens vier woorden, in de pil onderaan; de voetknop die je moet gebruiken pulseert. De tip verdwijnt
// zodra je het doet ("GOED ZO!"). Wat je een paar keer goed deed, komt niet meer terug (bewaard op het toestel, sleutel sleerace.coach).
// Ontwerp nagekeken door de game-developer-thread:
// - De lessen zijn gespreid: race 1 raketstart, sturen, een hele rij vlokken en item; race 2 remmen en powerslide; race 3 trick en shortcut.
// - Remmen leg je uit vóór het misgaat (te snel voor de bocht die eraan komt), sturen pas als de wand echt dichtbij komt.
// - Rust: hoogstens één tip per 8 s, niets in de eerste 3 s na GO (behalve de raketstart, en in je allereerste race de eerste rij vlokken), in de lucht alleen de trick.
// - De stuurautomaat krijgt nooit tips. Online is het dezelfde coach.
const KEY = 'sleerace.coach';
const NEED = { start: 3, stuur: 3, sliert: 2, item: 2, rem: 2, slide: 3, trick: 2, split: 1, kom: 3, grab: 2 };   // zo vaak goed gedaan = geleerd
const FROM = { start: 0, stuur: 0, sliert: 0, item: 0, rem: 1, slide: 1, trick: 2, split: 2 };   // vanaf de hoeveelste race (0 = de eerste)
const MAXSEEN = { stuur: 5, sliert: 2, item: 3, rem: 3, slide: 4, trick: 3, split: 1 };          // zo vaak per race mag een tip terugkomen
const GAP = 8, QUIET = 3;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function createCoach({ tip, hud, t, T, ervaren }) {
  let L = null;
  try { L = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* geen opslag */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) { /* geen opslag */ } };
  if (!L || typeof L !== 'object') { L = { n: ervaren ? 2 : 0 }; save(); }   // wie al speelde vóór de coach, krijgt meteen alle lessen (alleen waar het misgaat)
  const known = (k) => (L[k] || 0) >= NEED[k];
  let nRace = L.n || 0;   // de hoeveelste race dit is (ligt vast bij de start: een les gaat niet halverwege een race open)
  const open = (k) => !known(k) && nRace >= FROM[k];

  let cur = '', text = '', pulse = '', okT = 0, curT = 0, lastEnd = -99, clock = 0, raceT = 0, counted = false;
  let itemT = -1, remT = 0, crashRem = false, early = 0, slideWas = 0, jumpNear = false, fastAgo = 9, brakeWas = false;
  const seen = {};   // per race: hoe vaak een tip getoond is
  function draw(key, txt, pl, ok) {
    if (key === cur && txt === text && pl === pulse) return;
    if (key !== cur) { if (cur) lastEnd = clock; if (key) { seen[key] = (seen[key] || 0) + 1; curT = 0; } }
    cur = key; text = txt; pulse = pl;
    tip.textContent = txt; tip.classList.toggle('hide', !txt); tip.classList.toggle('ok', !!ok);
    hud.classList.toggle('wijsL', pl.includes('l')); hud.classList.toggle('wijsR', pl.includes('r')); hud.classList.toggle('wijsI', pl.includes('i')); hud.classList.toggle('wijsV', pl.includes('v'));
  }
  const clear = () => { if (cur) draw('', '', ''); };
  // Goed gedaan: het telt altijd mee (ook zonder tip: wat je al kan, komt niet meer). Stond de tip er, dan krijg je een schouderklopje.
  function good(k) {
    if (known(k)) return;
    L[k] = (L[k] || 0) + 1; save();
    if (cur === k && k !== 'start') { draw('ok', t('GOED ZO!'), '', true); okT = 0.9; }   // de raketstart heeft zijn eigen banner
  }
  const maxK = (P, s, look) => { let kA = 0; for (let ds = 0; ds <= look; ds += 4) { const k = P.kAt(s + ds); if (Math.abs(k) > Math.abs(kA)) kA = k; } return kA; };
  // De trickrun (25 dec): daar is een trick alles, dus die les komt meteen, eerst draaien en dan grabben. Vlak voor een rug zegt de tip wat je straks doet,
  // in de lucht wat je nu doet. Zolang de les loopt, telt een duim die je al vasthield en kost te laat loslaten geen val (r.trickHulp in trick.js).
  function kom(p, W) {
    const les = !known('kom') ? 'kom' : !known('grab') ? 'grab' : '', k = p.air && p.tk; p.trickHulp = !!les; if (okT > 0) return;
    if (!les || p.mode !== 'race' || !(k || (!p.air && W.lips.some((l) => l.s > p.s - 2 && l.s - p.s < Math.max(24, p.v * 1.4) && Math.abs(p.d - l.d) < l.ld)))) { clear(); return; }
    if (k && (les === 'kom' ? k.spin >= 0.5 : k.grab >= 0.5)) draw(les, t('LAAT LOS!'), '');
    else if (les === 'kom') draw(les, k ? t('HOU 1 DUIM VAST!') : t('SPRING EN HOU 1 DUIM VAST'), 'r');
    else draw(les, k ? t('HOU 2 DUIMEN VAST!') : t('NU MET 2 DUIMEN: GRAB'), 'lr');
  }
  const can = (k) => open(k) && ((seen[k] || 0) < MAXSEEN[k] || cur === k);

  const api = {
    // een nieuwe race begint (aftellen)
    start() { nRace = L.n || 0; for (const k in seen) delete seen[k]; itemT = -1; remT = 0; crashRem = false; early = 0; slideWas = 0; jumpNear = false; fastAgo = 9; brakeWas = false; raceT = 0; counted = false; lastEnd = -99; okT = 0; clear(); },
    stop() { okT = 0; clear(); },
    // de race telt mee voor de spreiding van de lessen zodra je finisht of lang genoeg gereden hebt
    raced() { if (!counted) { counted = true; L.n = (L.n || 0) + 1; save(); } },
    first() { return !(L.n > 0); },
    kent: known,
    state() { return { cur, text, pulse, L: { ...L }, seen: { ...seen } }; },
    // gebeurtenissen van de eigen slee (uit de sim) en 'use' (item gebruikt)
    ev(e, p) {
      if (e === 'rocket') good('start');
      else if (e === 'item') itemT = 0;
      else if (e === 'use') { itemT = -1; good('item'); }
      // Een boost uit een bocht, een trick en een hele rij vlokken lukken ook per ongeluk (voet toevallig lang vast, toevallig een tik op de schans):
      // die tellen pas als de tip erbij stond. De rest doe je niet per ongeluk.
      else if (e === 'boost') { if (cur === 'slide') good('slide'); early = 0; }
      else if (e === 'trick') { if (cur === 'trick') good('trick'); }
      else if (e === 'tricknet') { const k = p && p.trickLast; if (k && k.halves) good('kom'); if (k && k.grab) good('grab'); }   // een nette landing in de trickrun
      else if (e === 'shortcut') good('split');
      else if (e === 'sliert') { if (cur === 'sliert') good('sliert'); }
      else if (e === 'crash') crashRem = !!p && (p.crashCause === 'boom' || p.crashCause === 'wand');
      else if (e === 'respawn') { if (crashRem && open('rem')) remT = 2.6; crashRem = false; }   // tweede kans: na de crash komt de remtip terug
      else if (e === 'finish') api.raced();
    },
    // elk beeld: c = { state, auto, p (eigen slee), feet, F (piste onder de slee), W }
    frame(dt, c) {
      if (c.auto || c.state === 'menu') { okT = 0; clear(); return; }
      if (!dt) return;   // pauze: laat staan wat er staat
      clock += dt; curT += dt;
      const p = c.p, f = c.feet, W = c.W, F = c.F;
      if (okT > 0) { okT -= dt; if (okT <= 0) clear(); }
      // ---- aftellen: de raketstart. De tekst volgt wat je doet.
      if (c.state === 'count') {
        if (okT > 0) return;
        if (!open('start')) clear(); else if (f.l && f.r) draw('start', t('LOS OP GO!'), ''); else draw('start', t('HOU BEIDE DUIMEN VAST'), 'lr');
        return;
      }
      if (cur === 'start') { clear(); lastEnd = -99; }
      if (c.state !== 'race') { clear(); return; }
      raceT += dt; if (raceT > 40) api.raced();
      if (W.free) { kom(p, W); return; }
      if (itemT >= 0) { if (p.item) itemT += dt; else itemT = -1; }
      if (remT > 0) remT -= dt;
      const P = W.paths[p.path], v = p.v, bend = Math.abs(F.k) > T.slideMinK, riding = p.mode === 'race' && !p.air;
      // te snel: de bocht die binnen 2 s komt kan de slee niet houden, en je zit boven de crashgrens
      const kA = Math.abs(maxK(P, p.s, clamp(v * 2, 14, 70)));
      const fast = riding && v * 3.6 > T.crashSpeed && kA > 1e-4 && v > Math.sqrt(T.steerSpeed / (T.drift * kA)) * 1.05;
      fastAgo = fast ? 0 : fastAgo + dt;
      if (p.braking && !brakeWas && (fastAgo < 1 || cur === 'rem')) good('rem');   // geremd toen het te snel ging (of op de tip)
      brakeWas = !!p.braking;
      // powerslide: te vroeg lossen in een lange bocht tellen (de bocht loopt door, de voet is weg, er kwam geen boost)
      if (slideWas > 0.2 && !p.slideT && riding && !p.braking && !(p.boost > 0) && bend && Math.abs(P.kAt(p.s + v * 1.2)) > T.slideMinK) early++;
      slideWas = p.slideT || 0;
      if (okT > 0) return;   // net een schouderklopje gekregen
      if (p.mode !== 'race') { clear(); return; }

      // ---- welke tips passen nu? In volgorde van belang.
      const cand = [];
      if (can('trick')) {   // vlak voor de schans en net na het vertrek
        let near = false;
        if (!p.air) for (const j of W.jumps || []) { if (j.path !== p.path || Math.abs(p.d - j.d) >= j.hw + 0.5) continue; const dist = j.s + j.len / 2 - p.s; if (dist > 0 && dist < Math.max(12, v * 0.9)) { near = true; break; } }
        if (near) jumpNear = true; else if (!p.air || (p.airT || 0) >= T.trickWin) jumpNear = false;
        if (jumpNear && !p.trick) cand.push(['trick', t('TIK = TRICK!'), 'r']);
      }
      // Zolang de tip er staat, telt ook een tik net vóór de schans (sim.js): de schans zelf duurt maar een kwart seconde, te kort om op een tip te reageren.
      p.trickEasy = cur === 'trick';
      if (!p.air) {   // in de lucht alleen de trick
        if (can('rem') && (fast || remT > 0 || (cur === 'rem' && curT < 1.4)) && !p.braking) cand.push(['rem', t('TE SNEL? BEIDE DUIMEN'), 'lr']);
        const eerstRij = W.slierten && !nRace && seen.stuur && !seen.sliert && raceT < 25 && cur !== 'stuur';   // in je eerste race komt na één stuurtip eerst de tip over de rijen: wie de vlokken volgt, leert vanzelf sturen
        if (can('stuur') && !eerstRij) {   // binnen anderhalve seconde tegen de wand (lezen en reageren kost een kind al een seconde), en je stuurt er niet van weg
          const vd = p.vd || 0, tw = vd > 0.6 ? (F.wr - 0.9 - p.d) / vd : vd < -0.6 ? (p.d - F.wl - 0.9) / -vd : 9, side = vd > 0 ? 'l' : 'r';
          if (cur === 'stuur') { if (pulse === 'l' ? f.l && !f.r : f.r && !f.l) { good('stuur'); return; } if (curT < 2.5) cand.push(['stuur', text, pulse]); }
          else {
            // Wie zelf naar de kant stuurt (inhalen, een item pakken) krijgt de tip pas als het echt te laat wordt; wie niets doet en afdrijft, vroeger.
            const away = side === 'l' ? f.l && !f.r : f.r && !f.l, toward = side === 'l' ? f.r && !f.l : f.l && !f.r;
            if (v > 6 && !away && tw < (toward ? 0.6 : 1.5)) cand.push(['stuur', side === 'l' ? t('STUUR LINKS!') : t('STUUR RECHTS!'), side]);
          }
        }
        if (can('slide')) {   // "LAAT LOS = BOOST" zodra er genoeg geladen is; "BLIJF VASTHOUDEN" pas na twee keer te vroeg lossen
          if (p.sliding && (p.slipN >= 2 || (p.slipN === 1 && Math.abs(P.kAt(p.s + v * 0.5)) <= T.slideMinK))) cand.push(['slide', t('LAAT LOS = BOOST!'), '']);
          else if (p.slipN === 1) cand.push(['slide', t('HOU VAST: ORANJE!'), p.slideDir > 0 ? 'r' : 'l']);
          else if (early >= 2 && bend && (p.slideT > 0.12 || p.sliding)) cand.push(['slide', t('BLIJF VASTHOUDEN…'), (p.sliding ? p.slideDir > 0 : f.r) ? 'r' : 'l']);
        }
        // de shortcut ligt altijd links van de hoofdpiste
        if (can('split') && ((L.splitN || 0) < 3 || cur === 'split') && W.sA > 0 && p.path === 0 && p.s > W.sA - Math.max(70, v * 3.5) && p.s < W.sA - 12) cand.push(['split', t('LINKS = BINNENWEG'), 'l']);
        if (W.slierten && can('sliert')) {   // een rij vlokken voor je: zolang je er geen miste, blijft de tip staan. Midden in een rij begint hij niet meer: dan is er geen tijd om te lezen
          const q = W.slierten.find((x) => x.path === p.path && x.s > p.s && !x.weg), staat = cur === 'sliert';
          if ((staat && curT < 1.8) || (q && !W.sl.mis[q.sl] && q.s < p.s + (staat ? 60 : 45) && (staat || !W.sl.had[q.sl]))) cand.push(['sliert', t('HELE RIJ = BOOST!'), '']);   // mis je er meteen een, dan blijft hij toch staan tot je hem gelezen hebt
        }
        if (can('item') && itemT > 1.5 && itemT < 7 && p.item) cand.push(['item', t('VEEG OMHOOG = ITEM!'), 'iv']);   // v = een ring die van je rechterduim omhoog schuift; tikken op het vakje blijft ook werken
      }
      // Eén tegelijk. Wat er staat blijft staan zolang het past; daarna rust: niets in de eerste seconden na GO, hoogstens één tip per GAP s.
      const same = cur && cand.find((w) => w[0] === cur);
      if (same) { draw(same[0], same[1], same[2]); return; }
      clear();
      if (cand.length && raceT >= (cand[0][0] === 'sliert' && !nRace ? 1.8 : QUIET) && clock - lastEnd >= GAP) {   // in je allereerste race mag de tip over de rijen meteen na GO: de eerste rij ligt daar vlak voor je
        if (cand[0][0] === 'split') { L.splitN = (L.splitN || 0) + 1; save(); }   // de shortcut-tip komt hoogstens drie keer, over alle races
        draw(cand[0][0], cand[0][1], cand[0][2]);
      }
    },
  };
  return api;
}
