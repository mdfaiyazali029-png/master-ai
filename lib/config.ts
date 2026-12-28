// master-ai/lib/config.ts
// Sirf PUBLIC cheezein. Gemini jaisi secret key kabhi yahan nahi.
// Supabase dashboard -> Project Settings -> API se COPY-PASTE karo (haath se type mat karo).
const RAW_URL = 'https://PASTE_PROJECT_REF_HERE.supabase.co';
const RAW_ANON_KEY = 'PASTE_ANON_OR_PUBLISHABLE_KEY_HERE';

// Space/newline/aakhri slash apne-aap saaf
const clean = (s: string) => s.replace(/\s+/g, '').trim();

export const SUPABASE_URL = clean(RAW_URL).replace(/\/+$/, '');
export const SUPABASE_ANON_KEY = clean(RAW_ANON_KEY);

// Supabase project ref hamesha 20 chhote letters/digits hota hai
const URL_OK = /^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(SUPABASE_URL);
const KEY_OK = SUPABASE_ANON_KEY.length > 20 && !SUPABASE_ANON_KEY.includes('PASTE_');

export const CONFIG_ERROR: string | null = !URL_OK
  ? 'Supabase URL galat hai (20 akshar ka project ref chahiye). lib/config.ts mein dashboard se dobara copy karo.'
  : !KEY_OK
  ? 'Supabase key set nahi hai. lib/config.ts mein anon/publishable key daalo.'
  : null;

export const BACKEND_READY = CONFIG_ERROR === null;
export const AI_URL = BACKEND_READY ? SUPABASE_URL + '/functions/v1/ai' : '';
