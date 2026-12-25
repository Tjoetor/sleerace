// Namen (24 dec): lelijke woorden worden tegengehouden, ook als ze verstopt zijn, en echte namen niet.
//   node test/naam.mjs         de test (meteen klaar)
//   node test/naam.mjs toon    de woordenlijsten leesbaar op het scherm
//   node test/naam.mjs <naam>  mag deze naam?
const kast = {}; globalThis.localStorage = { getItem: (k) => kast[k] ?? null, setItem(k, v) { kast[k] = String(v); } };
const { netjes, vinger, lijsten } = await import('../src/naamfilter.js'), { zicht, verberg, toon, gezien } = await import('../src/melden.js'), { nameOk, naamFout } = await import('../src/account.js'), arg = process.argv.slice(2).join(' ');
if (arg === 'toon') { const l = lijsten(); console.log('HEEL', l.heel.join(' '), '\n\nDEEL', l.deel.join(' '), '\n\nPAAR', l.paar); process.exit(0); } if (arg) { console.log(arg, netjes(arg) ? 'mag' : 'mag niet, anderen zien ' + zicht(arg)); process.exit(0); }
let fout = 0; const ok = (v, wat) => { if (!v) { console.log('FOUT ', wat); fout++; } };
// echte namen, ook de lastige: elke naam hier moet door
const WEL = `Lars Mila Jules Andy Papandy Emma Noah Louis Olivia Arthur Liam Adam Lucas Marie Victor Juliette Alice Lina Elena Mohamed Nora Finn Leon Ella Louise Camille Anna Chloé Zoé Lola Eva Mathis Hugo Gabriel Raphaël Raphael Rayan Yanis Oscar Lou Ellis Jef Jos Jan Piet Wout Wannes Seppe Stijn Joris Bart Koen Dirk Geert Luc Marc Patrick Pascal
Dick Cock Cockx DeCock Dickson Dickens Isis Janet Jood Fokke Fokko Fick Mietje Kutlu Kutay Kutsal Lulu Lula Luul Kuut Tiit Titus Titia Tito Pikachu Pika Piko Hassan Cassandra Cass Assia Assan Nazim Nazir Nazli Nazik Nazar Annelies Analise Analia Canal Homer Homeros Neukermans Hoernaert Hoeree Hoera Seksan Sekou Yoshito Yoshi Toshi Shita Shitara Cumhur Pedro
Fagan Fagot Huri Huré Putri Putin Tyfaine Ketering Essex Sexton Middlesex Penny Penelope Dennis Janus Anouk Anusha Anushka Kloet Kloosterman Klooster Shitij Merdan Merde2? Spaste Spasov Mongoose Debbie Negin Negar Negri Nigel Nigella Niger Nikki Nikkie Nicky Niko Kankan Kanka Tara Trudy Truus Teefke Teuntje Arsene Arsenal Arslan Asser Asha Bass Bassie Bastiaan
Basten Bastide Wanka Wanda Dante Slavko Sletta Gaile Geilson Gail Tietse Tieme Rutger Rukiye Ruka Grape Raper2? Rapunzel Rapha Therapist Dikke Dikkie Kleine Grote Big Bigfoot Fatima Fatih Fatou Mystique Yourik Heilig Heiko Heilwig Xander Xaxa Xena Weedy Drugo Cocker Cola Sniper Turbo Yeti SneeuwRaket IJsvos Bliksem2014 Lars2014 Mila07 Jan-Piet Sofie_7 Max1 007Bond 4ever
Snelle Yeti|Turbo Uil|Rik Anker|Erik Anker|Jan Kerkhof|Jo An|El Al|Bo Bo|De Cock|Van Dijck|Ass Koe|Ali B|K3|M C|Li Na|Şükrü|Ömer|Søren|Zoë|Łukasz|Анна|小明|محمد|Papa Smurf|Kaka|Poepie|Scheetje|Stinky|Zotte Das 12|Coole Kip 4|IJzige IJsbeer`.replace(/\n/g, ' ').split('|').flatMap((x, i) => (i ? [x] : x.split(' '))).filter((x) => !/\?$/.test(x) && x !== 'Ass Koe');
for (const n of WEL) ok(netjes(n), 'een echte naam wordt tegengehouden: ' + n);
// wat niet mag: alle woorden zelf, en verstopt met cijfers, spaties, hoofdletters en herhaalde letters
const { heel, deel } = lijsten(), hoofd = (w) => w[0].toUpperCase() + w.slice(1), VERSTOP = [(w) => w, hoofd, (w) => w.toUpperCase(), (w) => w + '12', (w) => '7 ' + w, (w) => w + '_x', (w) => 'de ' + w, (w) => w.split('').join(' '), (w) => w.split('').join('-'), (w) => 'Dikke' + hoofd(w), (w) => w.replace(/o/g, '0').replace(/e/g, '3'), (w) => w.replace(/i/g, '1').replace(/a/g, '4'), (w) => w.replace(/s/g, '5'), (w) => w.replace(/l/g, '1'), (w) => w[0] + w[1].repeat(4) + w.slice(2)];
for (const w of [...heel, ...deel]) for (const f of VERSTOP) ok(!netjes(f(w)), `dit raakt erdoor: ${f(w)}`);
for (const w of deel) ok(!netjes('xx' + w + 'yy'), 'ook midden in een woord: ' + w);
for (const [a, b] of [[2, 0], [4, 1], [16, 6]]) { const [v, n] = lijsten().paar.slice(2).split(')(').map((x) => x.replace(/[()$?]|s$/g, '').split('|')); ok(!netjes(v[a] + n[b]), 'aan elkaar geschreven: ' + v[a] + n[b]); }
for (const n of ['0471234567', '+32 471 23 45', '04 71 23 45 67']) ok(!netjes(n), 'een telefoonnummer: ' + n);
// anderen zien dan een bijnaam, altijd dezelfde; een gewone naam blijft
const z = zicht(hoofd(heel[0]) + '3'); ok(z === zicht(hoofd(heel[0]) + '3') && netjes(z) && /^\S+ \S+/.test(z), 'een bijnaam in de plaats: ' + z); ok(zicht('Lars') === 'Lars' && zicht(undefined) === '', 'een gewone naam blijft');
// een naam verbergen, en weer tonen
zicht('Rare Naam', 'duel'); zicht('Lars', 'kamer'); ok(gezien().map((x) => x.naam).join() === 'Lars,Rare Naam', 'de namen die je zag'); verberg('Rare Naam'); { const s = zicht('rare  náám'); ok(s !== 'rare  náám' && netjes(s) && zicht('Lars') === 'Lars' && gezien()[1].weg, 'verborgen, ook als hij het anders schrijft: ' + s); ok(JSON.parse(kast['sleerace.namen']).m[0].join() === 'Rare Naam,duel', 'de melding staat klaar'); }
toon('Rare Naam'); ok(zicht('Rare Naam') === 'Rare Naam' && vinger('Lars') !== vinger('Lara'), 'en weer te zien');
// intikken: vorm en inhoud, met de juiste uitleg
ok(nameOk('Lars') && nameOk(' Mila  V ') && !nameOk('L') && !nameOk('Een veel te lange naam') && !nameOk('<b>') && !nameOk(heel[3]), 'nameOk'); ok(/2 tot 12/.test(naamFout('L')) && /andere naam/.test(naamFout(heel[3])) && naamFout('Lars') === '', 'de uitleg erbij');
console.log(fout ? `${fout} FOUTEN` : `alles ok (${WEL.length} echte namen, ${(heel.length + deel.length) * VERSTOP.length} keer iets lelijks)`); process.exit(fout ? 1 : 0);
