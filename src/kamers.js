// Korte namen voor kamers (16 dec 2026). tjoetor.github.io/sleerace/VANLAER komt uit in de gezinskamer:
// de echte kamercode blijft dezelfde, dus oude links en iconen op het beginscherm blijven werken.
// build3d.mjs maakt per naam docs/<NAAM>/index.html en zet de lijst in docs/404.html (voor kleine letters: /vanlaer).
export const ALIAS = { VANLAER: '9PJGJ72AKZ' };
export const roomOf = (c) => ALIAS[c] || c;                                             // korte naam of code -> kamercode
export const aliasOf = (c) => Object.keys(ALIAS).find((a) => ALIAS[a] === c) || '';     // kamercode -> korte naam ('' als er geen is)
