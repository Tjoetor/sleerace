// Wat je tegenkomt op de pistes van ronde 4, eerste helft (24 dec, stap 8). De afspraken staan bovenaan dieren.js; het beeld staat in dieren12.js en jagers12.js. 'broed', 'visje', 'klap' en het gedrag 'wiek' staan in kick12.js.
export const SOORTEN12 = {
  // Nachtslalom
  fakkel: { r: 0.42, l: 0.42, h: 1.6, raak: 'licht', gedrag: 'slang', n: 9, v: 9, len: 124, tussen: 4.2, zwaai: 4.2, golf: 15 },   // skiërs met een fakkel, op een slinger naar beneden
  tinkel: { r: 0.95, l: 0.9, h: 2.6, raak: 'pluk', gedrag: 'staat' },                                                         // een koebel met een strik: TINGELING
  camman: { r: 0.6, l: 0.9, h: 2.0, raak: 'zacht', gedrag: 'rol', v: 19, len: 130, zwaai: 2.4 },                               // de cameraman skiet achterstevoren voor je uit
  mascotte: { r: 0.7, l: 0.6, h: 2.3, raak: 'blij', gedrag: 'spring', period: 7 },                                           // een marmot met een muts: HIGH FIVE
  valmat: { r: 1.5, l: 0.6, h: 1.5, raak: 'stuiter', gedrag: 'staat' },                                                      // een dikke valmat naast een poort: BOING
  trainer: { r: 0.5, l: 0.5, h: 1.9, raak: 'licht', gedrag: 'steek', period: 7 },                                            // met een fluitje en een zak ballen
  // Molens
  reuzemolen: { r: 0.85, l: 0.5, h: 9, raak: 'klap', gedrag: 'wiek', period: 9, H: 18, L: 17.3 },                              // een molen dwars over de weg: de wieken zwaaien voor de poort langs
  fietser: { r: 0.5, l: 0.9, h: 2.0, raak: 'licht', gedrag: 'kudde', n: 4, v: 4.4, gat: 10, tussen: 3.6 },                    // TRING TRING
  zwanen: { r: 0.5, l: 0.6, h: 1.2, raak: 'licht', gedrag: 'kudde', n: 6, v: 1.9, gat: 7, tussen: 1.7 },                       // moeder zwaan en haar vijf grijze kuikens
  tulp: { r: 0.95, l: 0.9, h: 2.6, raak: 'pluk', gedrag: 'staat' },                                                          // een bos tulpen met een strik
  kaasduo: { r: 1.5, l: 0.7, h: 2.0, raak: 'zacht', gedrag: 'steek', period: 11 },                                            // twee kaasdragers met een berrie vol kazen
  meelzak: { r: 0.8, l: 0.75, h: 1.5, raak: 'zacht', gedrag: 'val', period: 3.4 },                                            // uit de molen gegooid: POEF
  klomp: { r: 1.0, l: 1.7, h: 1.6, raak: 'stuiter', gedrag: 'rol', v: 16, len: 130, zwaai: 2.4 },                            // een klomp zo groot als een boot, met een muis aan het roer
  wafel: { r: 0.9, l: 0.9, h: 1.7, raak: 'licht', gedrag: 'rol', n: 3, v: 14, len: 120, zwaai: 2.2, rolt: true },               // stroopwafels op hun kant
  ooievaar: { r: 0.45, l: 0.45, h: 2.0, raak: 'licht', gedrag: 'steek', period: 10 },
  // Draak
  drakenei: { r: 0.95, l: 0.9, h: 2.4, raak: 'broed', gedrag: 'staat' },                                                      // drie eieren, en er komen drie draakjes uit
  vuurkop: { r: 2.4, l: 1.1, h: 3, raak: 'zacht', gedrag: 'straal', period: 3.4, aanDeel: 0.45 },                            // een stenen drakenkop die vuur spuwt
  pilaar: { r: 3, l: 0.7, h: 1.4, raak: 'zacht', gedrag: 'omval', lokaal: true, ver: 84, deel: 0.52, duur: 1.15 },              // een zuil die omvalt
  draakje: { r: 0.6, l: 0.6, h: 1.4, raak: 'blij', gedrag: 'spring', period: 6 },                                            // een jong draakje dat wil spelen: HAPSJOE
  vuurbal: { r: 1.2, l: 1.2, h: 1.1, raak: 'zacht', gedrag: 'inslag', lokaal: true, ver: 122, voor: 38 },
  schub: { r: 0.95, l: 0.9, h: 2.6, raak: 'pluk', gedrag: 'staat' },                                                         // een drakenschub zo groot als een schild
  stekel: { r: 0.62, l: 0.7, h: 9, raak: 'stuiter', gedrag: 'staat' },                                                       // de stekels op de rug van de draak
  geitje: { r: 0.45, l: 0.45, h: 1.1, raak: 'licht', gedrag: 'kudde', n: 5, v: 2.6, gat: 7.5, tussen: 1.8 },                    // berggeitjes met een belletje
  // IJsbeer
  vis: { r: 0.95, l: 0.9, h: 2.4, raak: 'visje', gedrag: 'staat' },                                                          // spartelt op het ijs: hap
  walrus: { r: 1.25, l: 1.2, h: 1.6, raak: 'stuiter', gedrag: 'steek', period: 14 },                                          // een buik als een springkasteel
  wak: { r: 1.35, l: 1.35, h: 0.35, raak: 'plons', gedrag: 'staat' },                                                          // een gat in het ijs
  narwal: { r: 1.0, l: 1.3, h: 1.6, raak: 'zwaar', gedrag: 'boog', period: 5.4, hoog: 5.5 },
  poolvos: { r: 0.42, l: 0.5, h: 0.9, raak: 'licht', gedrag: 'spring', period: 6 },                                           // hij heeft een vis gestolen
  puffin: { r: 0.4, l: 0.4, h: 0.9, raak: 'licht', gedrag: 'kudde', n: 7, v: 2.8, gat: 7, tussen: 1.5 },
  ijsbrok: { r: 1.1, l: 1.0, h: 1.9, raak: 'breek', gedrag: 'staat' },                                                       // met een boost knal je erdoor
  // Wonderlamp
  hapkist: { r: 0.85, l: 0.7, h: 1.7, raak: 'zacht', gedrag: 'spring', period: 6 },                                           // een schatkist die naar je hapt
  dukaat: { r: 1.0, l: 0.95, h: 1.9, raak: 'licht', gedrag: 'rol', n: 3, v: 14, len: 120, zwaai: 2.4, rolt: true },              // munten zo groot als een wiel
  lampje: { r: 0.95, l: 0.9, h: 2.6, raak: 'pluk', gedrag: 'staat' },                                                        // een olielampje: wrijf erover
  zandgeest: { r: 1.1, l: 1.1, h: 6, raak: 'hoos', gedrag: 'waai', v: 4.2 },                                                 // een geest van zand: hij tilt je op
  gouddief: { r: 0.45, l: 0.5, h: 1.2, raak: 'licht', gedrag: 'steek', period: 6 },                                           // een aapje met een zak goud
  goudzuil: { r: 0.6, l: 0.6, h: 3.4, raak: 'licht', gedrag: 'staat' },                                                      // een toren van munten: RINKELDEKINKEL
};
// [het vakje bovenaan, wat er staat als hij vertrekt, wat er staat als hij je heeft]
export const JAGERS12 = {
  koebel: ['KOEBEL', 'DE REUZENBEL ROLT!', 'BIM BAM!'], boezwaan: ['ZWAAN', 'BLIJF VAN HAAR NEST!', 'GEKNEPEN!'], vuurdraak: ['DRAAK', 'DE DRAAK IS WAKKER!', 'GEROOSTERD!'],
  mamabeer: ['MAMA BEER', 'MAMA WIL HAAR JONG TERUG!', 'KNUFFEL!'], goudgolf: ['GOUD', 'HET GOUD STORT IN!', 'BEDOLVEN!'],
};
