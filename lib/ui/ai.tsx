// Master AI ke "staff" tak sab kuch ek hi backend se jaata hai (Supabase Edge Function "ai").
// Secret keys sirf wahan rehti hain, app mein nahi.
import { AI_URL, BACKEND_READY, SUPABASE_ANON_KEY } from './config';

export const CHAT_KEY = 'masterai_chat';
export type Msg = { role: 'user' | 'assistant'; content: string };
export type Pic = { uri: string; tool: string };

async function call(action: string, body: object, ms = 90000): Promise<any> {
  if (!BACKEND_READY) {
    throw new Error('Backend set nahi hai. lib/config.ts mein SUPABASE_URL aur SUPABASE_ANON_KEY daalo.');
  }
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try {
    const r = await fetch(AI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
        Authorization: 'Bearer ' + SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({ action, ...body }),
      signal: c.signal,
    });
    const txt = await r.text();
    let d: any = {};
    try { d = JSON.parse(txt); } catch {}
    if (!r.ok) throw new Error(d?.error || 'Server ' + r.status + ': ' + txt.slice(0, 160));
    return d;
  } catch (e: any) {
    if (e?.name === 'AbortError') throw new Error('Bahut der lagi (timeout). Dobara koshish karo.');
    throw e;
  } finally {
    clearTimeout(t);
  }
}

export async function askAI(messages: Msg[], system?: string): Promise<string> {
  const d = await call('chat', { messages, system });
  const t = String(d.reply ?? '').trim();
  if (!t) throw new Error('AI ne khaali jawab diya.');
  return t;
}

// n image options (2-3). Har option ek data: uri hai.
export async function generateImages(prompt: string, n = 3): Promise<Pic[]> {
  const d = await call('image', { prompt, n });
  const pics: Pic[] = (d.images ?? []).map((x: any) => ({
    uri: `data:${x.mime || 'image/png'};base64,${x.b64}`,
    tool: String(d.tool ?? 'Image staff'),
  }));
  if (!pics.length) throw new Error('Koi image nahi mili.');
  return pics;
}

// Photo + hukum -> nayi/edit hui photo
export async function editPhoto(b64: string, mime: string, prompt: string): Promise<Pic> {
  const d = await call('edit', { image: b64, mime, prompt });
  const x = d.images?.[0];
  if (!x) throw new Error('Edit hui image nahi mili.');
  return { uri: `data:${x.mime || 'image/png'};base64,${x.b64}`, tool: String(d.tool ?? 'Photo staff') };
}
