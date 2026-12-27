// Yahan sirf PUBLIC cheezein rakho. Gemini jaisi secret key kabhi yahan mat daalo.
// Supabase dashboard -> Project Settings -> API se dono copy karo.
export const SUPABASE_URL = 'https:// tieizdmvaqbknazpelzd.supabase.co'; // jaise: 'https://teizdmwaqbknazpelzd.supabase.co'.trim();
export const SUPABASE_ANON_KEY = 'sb_publishable_fLXQRAWxnKkjFm Q4S00ZIQ_xLQ2b70I'; // "anon public" key (yeh public hoti hai)

export const AI_URL = SUPABASE_URL ? SUPABASE_URL.replace(/\/$/, '') + '/functions/v1/ai' : '';
export const BACKEND_READY = !!(SUPABASE_URL && SUPABASE_ANON_KEY);
