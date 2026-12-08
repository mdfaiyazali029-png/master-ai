// Supabase Edge Function "ai": Master AI ke staff (Gemini) tak ka rasta.
// Secret: GEMINI_API_KEY (Supabase -> Edge Functions -> Secrets mein daalo).
// Optional: GEMINI_TEXT_MODEL, GEMINI_IMAGE_MODEL (model naam badalne ho to).
const KEY = Deno.env.get('GEMINI_API_KEY') ?? '';
const TEXT_MODEL = Deno.env.get('GEMINI_TEXT_MODEL') ?? 'gemini-2.5-flash';
const IMAGE_MODEL = Deno.env.get('GEMINI_IMAGE_MODEL') ?? 'gemini-2.5-flash-image';
const BASE = 'https://generativelanguage.googleapis.com/v1beta/models/';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

async function gemini(model: string, body: unknown) {
  const r = await fetch(`${BASE}${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
    body: JSON.stringify(body),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Gemini ${r.status}: ${d?.error?.message ?? 'error'}`);
  return d;
}

async function oneImage(parts: unknown[]) {
  const d = await gemini(IMAGE_MODEL, {
    contents: [{ parts }],
    generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
  });
  const ps = d?.candidates?.[0]?.content?.parts ?? [];
  const img = ps.find((p: any) => p.inlineData || p.inline_data);
  const id = img?.inlineData ?? img?.inline_data;
  if (!id?.data) throw new Error('Model ne image nahi di: ' + (ps.map((p: any) => p.text).filter(Boolean).join(' ') || 'khaali jawab'));
  return { b64: id.data as string, mime: (id.mimeType ?? id.mime_type ?? 'image/png') as string };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    if (!KEY) return json({ error: 'Server par GEMINI_API_KEY secret set nahi hai.' }, 500);
    const b = await req.json();

    if (b.action === 'chat') {
      const msgs = (b.messages ?? []).slice(-12);
      const d = await gemini(TEXT_MODEL, {
        systemInstruction: b.system ? { parts: [{ text: String(b.system) }] } : undefined,
        contents: msgs.map((m: any) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: String(m.content).slice(0, 4000) }],
        })),
      });
      const reply = (d?.candidates?.[0]?.content?.parts ?? []).map((p: any) => p.text ?? '').join('').trim();
      return json({ reply, tool: 'Chat staff (Gemini)' });
    }

    if (b.action === 'image') {
      const n = Math.min(Math.max(Number(b.n) || 3, 1), 3);
      const prompt = String(b.prompt ?? '').slice(0, 1000);
      const res = await Promise.allSettled(
        Array.from({ length: n }, (_, i) => oneImage([{ text: `${prompt}\n(Variation ${i + 1} of ${n}, make it distinct.)` }])),
      );
      const images = res.filter((x) => x.status === 'fulfilled').map((x: any) => x.value);
      if (!images.length) {
        const why = (res[0] as PromiseRejectedResult).reason?.message ?? 'unknown';
        return json({ error: 'Image nahi bani. ' + why }, 502);
      }
      return json({ images, tool: 'Image staff (Gemini)' });
    }

    if (b.action === 'edit') {
      const image = await oneImage([
        { text: String(b.prompt ?? '').slice(0, 1000) },
        { inlineData: { mimeType: b.mime || 'image/jpeg', data: b.image } },
      ]);
      return json({ images: [image], tool: 'Photo staff (Gemini)' });
    }

    if (b.action === 'video') {
      return json({ error: 'Video generation ke liye alag provider (paid) jodna hoga. Abhi set nahi hai.' }, 501);
    }

    return json({ error: 'Unknown action' }, 400);
  } catch (e) {
    return json({ error: String((e as Error)?.message ?? e) }, 500);
  }
});
