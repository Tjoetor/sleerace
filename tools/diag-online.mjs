// Diagnose: werkt Supabase Realtime, en wie staat er nu in de gezinskamer? (kijkt alleen, meldt zich niet aan)
import { createClient } from '@supabase/supabase-js';
const URL_ = 'https://hicnqyecrcozvwjbxuxh.supabase.co', KEY = 'sb_publishable_2YyO0LGAc-EH65MDMuBLVw_KbngHG_h';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const sub = (ch) => new Promise((res) => ch.subscribe((s, e) => { console.log('  status', s, e ? e.message : ''); if (s !== 'SUBSCRIBED' && s !== 'CLOSED') return; res(s); }));
// 1) twee klanten in een testkamer
const room = 'sleerace-DIAG' + Math.random().toString(36).slice(2, 8).toUpperCase();
const a = createClient(URL_, KEY).channel(room, { config: { broadcast: { self: false }, presence: { key: 'A' } } });
const b = createClient(URL_, KEY).channel(room, { config: { broadcast: { self: false }, presence: { key: 'B' } } });
for (const c of [a, b]) c.on('presence', { event: 'sync' }, () => {});
console.log('testkamer', room); await sub(a); await sub(b);
await a.track({ name: 'A' }); await b.track({ name: 'B' }); await wait(4000);
console.log('A ziet', Object.keys(a.presenceState()), ' B ziet', Object.keys(b.presenceState()));
// 2) gezinskamer: alleen kijken
for (const code of ['9PJGJ72AKZ']) {
  const g = createClient(URL_, KEY).channel('sleerace-' + code, { config: { broadcast: { self: false }, presence: { key: 'diag' } } });
  g.on('presence', { event: 'sync' }, () => {}); let n = 0; g.on('broadcast', { event: 'm' }, () => n++);
  await sub(g); await wait(5000);
  console.log('gezinskamer', code, JSON.stringify(g.presenceState()), 'berichten', n);
}
process.exit(0);
