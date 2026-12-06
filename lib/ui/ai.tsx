// AI se baat. Abhi muft Pollinations service use hoti hai (key nahi chahiye).
// Apna backend ho (jaise Gemini wala) to CHAT_API_URL mein uska link daalo.
// Backend ko {messages, system} POST par milega aur {reply: "..."} wapas dena hoga.
export const CHAT_API_URL = '';

// Chat history phone mein is naam se rakhi jaati hai
export const CHAT_KEY = 'masterai_chat';

export type Msg = { role: 'user' | 'assistant'; content: string };

async function timed(url: string, init: RequestInit = {}, ms = 45000) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: c.signal });
  } finally {
    clearTimeout(t);
  }
}

export async function askAI(messages: Msg[], system?: string): Promise<string> {
  if (CHAT_API_URL) {
    const r = await timed(CHAT_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, system }),
    });
    if (!r.ok) throw new Error('Server ' + r.status);
    const d = await r.json();
    return String(d.reply ?? d.text ?? '').trim();
  }

  const all = system ? [{ role: 'system', content: system }, ...messages] : messages;
  try {
    const r = await timed('https://text.pollinations.ai/openai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'openai', messages: all }),
    });
    if (r.ok) {
      const d = await r.json();
      const t = d?.choices?.[0]?.message?.content;
      if (t) return String(t).trim();
    }
  } catch {}

  // Doosra rasta: seedha link
  const prompt =
    (system ? system + '\n\n' : '') +
    messages.map((m) => (m.role === 'user' ? 'User: ' : 'AI: ') + m.content).join('\n') +
    '\nAI:';
  const r2 = await timed('https://text.pollinations.ai/' + encodeURIComponent(prompt.slice(-1500)));
  if (!r2.ok) throw new Error('AI service ' + r2.status);
  return (await r2.text()).trim();
}

export function imageUrl(prompt: string): string {
  return (
    'https://image.pollinations.ai/prompt/' +
    encodeURIComponent(prompt) +
    '?width=768&height=768&nologo=true&seed=' +
    Date.now()
  );
}
