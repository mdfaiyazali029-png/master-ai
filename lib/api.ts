// master-ai/lib/api.ts
// Edge function ka safe client: kabhi throw nahi karta, timeout + retry + saaf message.
import { AI_URL, CONFIG_ERROR, SUPABASE_ANON_KEY } from './config';

export type ApiResult<T = any> =
  | { ok: true; data: T }
  | { ok: false; error: string; code: 'config' | 'network' | 'timeout' | 'limit' | 'server' | 'bad' };

type Opts = { timeoutMs?: number; retries?: number };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function callAi<T = any>(
  action: string,
  payload: Record<string, any> = {},
  opts: Opts = {},
): Promise<ApiResult<T>> {
  if (CONFIG_ERROR) return { ok: false, code: 'config', error: CONFIG_ERROR };

  const timeoutMs = opts.timeoutMs ?? 90000;
  const retries = opts.retries ?? 2;
  let last: ApiResult<T> = { ok: false, code: 'network', error: 'Kuch gadbad hui.' };

  for (let attempt = 0; attempt <= retries; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(AI_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + SUPABASE_ANON_KEY,
          apikey: SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({ action, ...payload }),
        signal: ctrl.signal,
      });
      clearTimeout(timer);

      const body: any = await res.json().catch(() => ({}));
      if (res.ok) return { ok: true, data: body as T };

      const msg = String(body?.error ?? body?.message ?? 'Server error ' + res.status);
      if (res.status === 429) {
        return { ok: false, code: 'limit', error: 'AI ki free limit abhi khatam hai. Thodi der baad try karo.' };
      }
      if (res.status >= 500) {
        last = { ok: false, code: 'server', error: msg };
        if (attempt < retries) { await sleep(1000 * (attempt + 1)); continue; }
        return last;
      }
      return { ok: false, code: 'bad', error: msg };
    } catch (e: any) {
      clearTimeout(timer);
      if (e?.name === 'AbortError') {
        last = { ok: false, code: 'timeout', error: 'Jawab aane mein bahut der lag gayi. Dobara try karo.' };
      } else {
        last = {
          ok: false,
          code: 'network',
          error: 'Server tak pahunch nahi paaye. Internet check karo (agar internet theek hai to config mein URL galat ho sakta hai).',
        };
      }
      if (attempt < retries) { await sleep(1000 * (attempt + 1)); continue; }
      return last;
    }
  }
  return last;
}
