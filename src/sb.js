// Eén Supabase-verbinding voor het hele spel (online kamers en accounts). De sleutel is de publieke sleutel: die mag in de pagina staan.
import { createClient } from '@supabase/supabase-js';
const URL_ = 'https://hicnqyecrcozvwjbxuxh.supabase.co', KEY = 'sb_publishable_2YyO0LGAc-EH65MDMuBLVw_KbngHG_h';
let c = null;
export const sb = () => c || (c = createClient(URL_, KEY, { realtime: { params: { eventsPerSecond: 30 } }, auth: { persistSession: true, storageKey: 'sleerace.account' } }));
