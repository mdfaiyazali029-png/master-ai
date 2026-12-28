// Yahan sirf PUBLIC cheezein rakho. Gemini jaisi secret key kabhi yahan mat daalo.
// Supabase dashboard -> Project Settings -> API se dono copy karo.
export const SUPABASE_URL = 'https://teizdmwaqbknazpelzd.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_fLXQRAWxnKkjFmQ4S0O2IQ_xLQ2b70I';

export const AI_URL = SUPABASE_URL ? SUPABASE_URL.replace(/\/$/, '') + '/functions/v1/ai' : '';
export const BACKEND_READY = !!(SUPABASE_URL && SUPABASE_ANON_KEY);
