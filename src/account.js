// Accounts (8 dec 2026): naam + wachtwoord, geen e-mail. Supabase wil een e-mailadres, dus het spel maakt er zelf een uit de naam
// (hex van de naam in kleine letters @ NEPDOMEIN). Er wordt nooit mail naar gestuurd ("Confirm email" staat uit in Supabase).
// Een account maken kan alleen met een uitnodigingscode; de regels staan in supabase/accounts.sql.
// ?account=nep: alles blijft op dit toestel (localStorage), om de schermen te testen zonder Supabase.
import { sb } from './sb.js';
import { cleanLook } from './look.js';
import { cleanShop } from './shop.js';
const NEPDOMEIN = 'spelers.sleerace.invalid';
export const cleanName = (n) => n.normalize('NFC').trim().replace(/\s+/g, ' ');
const mail = (naam) => 'u' + [...new TextEncoder().encode(cleanName(naam).toLowerCase())].map((b) => b.toString(16).padStart(2, '0')).join('') + '@' + NEPDOMEIN;
export const nameOk = (n) => /^[\p{L}\p{N}][\p{L}\p{N} _-]{1,11}$/u.test(cleanName(n));

// foutmeldingen van Supabase in gewone taal
function nl(e) {
  const m = String((e && e.message) || e || '');
  if (/invalid login credentials/i.test(m)) return 'Naam of wachtwoord klopt niet.';
  if (/password.*(at least|short|characters)/i.test(m)) return 'Kies een wachtwoord van minstens 6 tekens.';
  if (/database error saving new user|uitnodiging ongeldig/i.test(m)) return 'Die uitnodigingscode werkt niet (meer). Vraag een nieuwe.';
  if (/already registered|already exists/i.test(m)) return 'Die naam is al bezet. Kies een andere.';
  if (/email.*(invalid|not authorized)|signups not allowed/i.test(m)) return 'Aanmelden staat nog niet aan in Supabase (' + m + ').';
  if (/fetch|network|load failed/i.test(m)) return 'Geen internet. Probeer opnieuw.';
  return m || 'Er ging iets mis.';
}

function real() {
  const c = sb();
  const me = async () => {
    const { data } = await c.auth.getSession(); const u = data.session && data.session.user; if (!u) return null;
    const { data: s } = await c.from('spelers').select('naam,beheerder').eq('id', u.id).maybeSingle();
    return { id: u.id, naam: (s && s.naam) || (u.user_metadata && u.user_metadata.naam) || 'Speler', beheerder: !!(s && s.beheerder), look: cleanLook(u.user_metadata && u.user_metadata.look), winkel: cleanShop(u.user_metadata && u.user_metadata.winkel) };
  };
  const rpc = async (f, a) => { const { data, error } = await c.rpc(f, a); if (error) throw new Error(nl(error)); return data; };
  return {
    me,
    first: () => rpc('is_eerste'),
    inviter: (code) => rpc('wie_nodigt', { p_code: code }),
    nameFree: (naam) => rpc('naam_vrij', { p_naam: cleanName(naam) }),
    async signUp(code, naam, pw) {
      const { error } = await c.auth.signUp({ email: mail(naam), password: pw, options: { data: { naam: cleanName(naam), uitnodiging: code.trim().toUpperCase() } } });
      if (error) throw new Error(nl(error));
      const { data } = await c.auth.getSession();
      if (!data.session) throw new Error('Account gemaakt, maar inloggen lukt niet: "Confirm email" moet uit staan in Supabase.');
      return me();
    },
    async logIn(naam, pw) { const { error } = await c.auth.signInWithPassword({ email: mail(naam), password: pw }); if (error) throw new Error(nl(error)); return me(); },
    logOut: () => c.auth.signOut(),
    async deleteMe() {
      const { error } = await c.rpc('verwijder_mijn_account');
      if (error) throw new Error(/function|does not exist|schema cache/i.test(error.message) ? 'Account verwijderen staat nog niet aan. Vraag het aan de beheerder van Sleerace.' : nl(error));
      await c.auth.signOut();
    },
    invite: () => rpc('nieuwe_uitnodiging'),
    setPassword: (naam, pw) => rpc('zet_wachtwoord', { p_naam: cleanName(naam), p_wachtwoord: pw }),
    async saveLook(look) { const { error } = await c.auth.updateUser({ data: { look } }); if (error) throw new Error(nl(error)); },
    async saveShop(winkel) { const { error } = await c.auth.updateUser({ data: { winkel } }); if (error) throw new Error(nl(error)); },
    // vers van de server: een ander toestel met hetzelfde account kan intussen punten verdiend hebben
    async loadShop() { const { data, error } = await c.auth.getUser(); if (error || !data.user) return null; return cleanShop(data.user.user_metadata && data.user.user_metadata.winkel); },
  };
}

// nep-versie voor tests: zelfde regels, maar alles in localStorage
function fake() {
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem('nep.' + k)) ?? d; } catch (e) { return d; } };
  const put = (k, v) => localStorage.setItem('nep.' + k, JSON.stringify(v));
  const wait = () => new Promise((r) => setTimeout(r, 150));
  const find = (naam) => get('spelers', []).find((s) => s.naam.toLowerCase() === cleanName(naam).toLowerCase());
  const meNow = () => { const s = find(get('sessie', '') || '\u0000'); return s ? { id: s.naam, naam: s.naam, beheerder: s.beheerder, look: cleanLook(s.look), winkel: cleanShop(s.winkel) } : null; };
  return {
    me: async () => meNow(),
    first: async () => get('spelers', []).length === 0,
    inviter: async (code) => { await wait(); const u = get('codes', {})[code.trim().toUpperCase()]; return u && !u.door ? u.van : null; },
    nameFree: async (naam) => !find(naam),
    async signUp(code, naam, pw) {
      await wait(); const sp = get('spelers', []), codes = get('codes', {}), k = code.trim().toUpperCase();
      if (pw.length < 6) throw new Error(nl('password at least 6'));
      if (find(naam)) throw new Error(nl('already registered'));
      if (sp.length && !(codes[k] && !codes[k].door)) throw new Error(nl('uitnodiging ongeldig'));
      sp.push({ naam: cleanName(naam), pw, beheerder: !sp.length }); put('spelers', sp);
      if (codes[k]) { codes[k].door = naam; put('codes', codes); }
      put('sessie', cleanName(naam)); return meNow();
    },
    async logIn(naam, pw) { await wait(); const s = find(naam); if (!s || s.pw !== pw) throw new Error(nl('invalid login credentials')); put('sessie', s.naam); return meNow(); },
    logOut: async () => put('sessie', ''),
    async deleteMe() { const m = meNow(); if (!m) throw new Error('niet ingelogd'); put('spelers', get('spelers', []).filter((x) => x.naam !== m.naam)); put('sessie', ''); },
    async invite() { const m = meNow(); if (!m) throw new Error('niet ingelogd'); const c = 'SNEEUW-' + String(Math.floor(Math.random() * 1e6)).padStart(6, '0'); const codes = get('codes', {}); codes[c] = { van: m.naam }; put('codes', codes); return c; },
    async loadShop() { const m = meNow(); return m ? m.winkel : null; },
    async saveShop(winkel) { const sp = get('spelers', []), m = meNow(), s = m && sp.find((x) => x.naam === m.naam); if (!s) throw new Error('niet ingelogd'); s.winkel = winkel; put('spelers', sp); },
    async saveLook(look) { const sp = get('spelers', []), m = meNow(), s = m && sp.find((x) => x.naam === m.naam); if (!s) throw new Error('niet ingelogd'); s.look = look; put('spelers', sp); },
    async setPassword(naam, pw) { const sp = get('spelers', []), s = sp.find((x) => x.naam.toLowerCase() === cleanName(naam).toLowerCase()); if (!s) throw new Error('speler niet gevonden'); s.pw = pw; put('spelers', sp); },
  };
}

export const createAccounts = (nep) => (nep ? fake() : real());
