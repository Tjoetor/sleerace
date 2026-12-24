// Namen van spelers: 2 tot 12 letters, cijfers, spaties, _ of -, en niets lelijks (naamfilter.js). De accounts zelf zitten in konto.js.
import { netjes } from './naamfilter.js';
export const cleanName = (n) => n.normalize('NFC').trim().replace(/\s+/g, ' ');
export const naamVorm = (n) => /^[\p{L}\p{N}][\p{L}\p{N} _-]{1,11}$/u.test(cleanName(n));   // enkel de vorm: genoeg om met een oud account in te loggen
export const nameOk = (n) => naamVorm(n) && netjes(n);
export const naamFout = (n) => (!naamVorm(n) ? 'Kies een naam van 2 tot 12 letters of cijfers.' : netjes(n) ? '' : 'Kies een andere naam.');   // wat is er mis? ('' = niets)
