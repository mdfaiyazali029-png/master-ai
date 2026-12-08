// Yahan sirf PUBLIC cheezein rakho. Gemini jaisi secret key kabhi yahan mat daalo.
// Supabase dashboard -> Project Settings -> API se dono copy karo.
export const SUPABASE_URL = ''; // jaise: https://abcdxyz.supabase.co
export const SUPABASE_ANON_KEY = ''; // "anon public" key (yeh public hoti hai)

export const AI_URL = SUPABASE_URL ? SUPABASE_URL.replace(/\/$/, '') + '/functions/v1/ai' : '';
export const BACKEND_READY = !!(SUPABASE_URL && SUPABASE_ANON_KEY);
