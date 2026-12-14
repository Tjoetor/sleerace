// Diagnose accounts (alleen lezen): instellingen van Supabase Auth, bestaan er al spelers, en accepteert Supabase het nep-adres.
import { createClient } from '@supabase/supabase-js';
import { writeFileSync, mkdirSync } from 'node:fs';
const URL_ = 'https://hicnqyecrcozvwjbxuxh.supabase.co', KEY = 'sb_publishable_2YyO0LGAc-EH65MDMuBLVw_KbngHG_h';
const out = [];
const s = await (await fetch(URL_ + '/auth/v1/settings', { headers: { apikey: KEY } })).json().catch((e) => ({ err: String(e) }));
out.push('settings: ' + JSON.stringify({ disable_signup: s.disable_signup, mailer_autoconfirm: s.mailer_autoconfirm, email: s.external && s.external.email }));
const c = createClient(URL_, KEY, { auth: { persistSession: false } });
const r1 = await c.rpc('is_eerste'); out.push('is_eerste: ' + JSON.stringify(r1.data) + ' ' + JSON.stringify(r1.error));
const hex = (n) => [...new TextEncoder().encode(n.toLowerCase())].map((b) => b.toString(16).padStart(2, '0')).join('');
if (r1.data === false) {   // er is al een speler: een aanmelding met een foute code wordt door de database geweigerd, dus dit maakt niets aan
  const r2 = await c.auth.signUp({ email: 'u' + hex('diagtest') + '@spelers.sleerace.invalid', password: 'diagtest123', options: { data: { naam: 'diagtest', uitnodiging: 'FOUT-000000' } } });
  out.push('signUp met foute code: ' + JSON.stringify(r2.error && { msg: r2.error.message, code: r2.error.code, status: r2.error.status }));
}
const w = await c.rpc('wie_nodigt', { p_code: 'X' }); out.push('wie_nodigt als gast: ' + JSON.stringify({ d: w.data, e: w.error && w.error.message }));
const nv = await c.rpc('naam_vrij', { p_naam: 'diagtest' }); out.push('naam_vrij als gast: ' + JSON.stringify({ d: nv.data, e: nv.error && nv.error.message }));
const sp = await c.from('spelers').select('naam').limit(5); out.push('spelers lezen als gast: ' + JSON.stringify({ n: sp.data && sp.data.length, e: sp.error && sp.error.message }));
out.push('tijd: ' + new Date().toISOString());
const r3 = await c.auth.signInWithPassword({ email: 'u' + hex('bestaatniet') + '@spelers.sleerace.invalid', password: 'x123456' });
out.push('login onbekend: ' + JSON.stringify(r3.error && { msg: r3.error.message, code: r3.error.code }));
mkdirSync('diag', { recursive: true }); writeFileSync('diag/accounts.txt', out.join('\n') + '\n'); console.log(out.join('\n'));
